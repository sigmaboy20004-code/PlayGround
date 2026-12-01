#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"
: "${RUNTIME_DIR:?RUNTIME_DIR must point to the worker runtime}"
: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to an evidence directory outside the project}"

# Keep the complete browser-capture command timed in the worker log.
/usr/bin/time -p node --input-type=module <<'NODE'
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
const runtime = join(process.env.HOME, '.local/share/omgithub-playwright')
const require = createRequire(join(runtime, 'package.json'))
const { chromium } = require('playwright')
const config = JSON.parse(readFileSync(join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json'), 'utf8'))
if (process.platform === 'linux') process.env.DISPLAY ||= ':' + readFileSync(join(runtime, 'display'), 'utf8').trim()
const url = process.env.CAPTURE_URL
const output = resolve(process.env.CAPTURE_DIR)
const origin = new URL(url).origin
mkdirSync(output, { recursive: true })

let browser
let exitCode = 1
const transient = error => Object.assign(error instanceof Error ? error : new Error(String(error)), { exitCode: 75 })
try {
  browser = await chromium.launch({ ...config.browser.launchOptions, timeout: 30000 }).catch(error => { throw transient(error) })
  for (const [name, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: name === 'mobile' ? 1 : 1 }).catch(error => { throw transient(error) })
    page.setDefaultTimeout(45000)
    const scriptErrors = []
    const failedRequests = []
    let navigationResponse
    page.on('pageerror', error => scriptErrors.push(error.message))
    page.on('requestfailed', request => failedRequests.push(`${request.url()}: ${request.failure()?.errorText || 'request failed'}`))
    page.on('response', response => {
      if (response.status() >= 400 && new URL(response.url()).origin === origin) {
        scriptErrors.push(`HTTP ${response.status()} for ${response.url()}`)
      }
    })
    try {
      navigationResponse = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 })
    } catch (error) {
      throw transient(error)
    }
    if (!navigationResponse) throw transient(new Error(`Navigation returned no response for ${url}`))
    if (navigationResponse.status() >= 500 || [408, 429].includes(navigationResponse.status())) {
      throw transient(new Error(`Preview temporarily returned HTTP ${navigationResponse.status()}`))
    }
    if (!navigationResponse.ok()) throw new Error(`Preview returned HTTP ${navigationResponse.status()} for ${url}`)

    try {
      await page.waitForFunction(() => {
        const body = document.body
        const canvas = document.querySelector('#scene canvas')
        if (!body || !canvas) return false
        const bodyStyle = getComputedStyle(body)
        const rect = canvas.getBoundingClientRect()
        return bodyStyle.display !== 'none' && bodyStyle.visibility !== 'hidden' && rect.width > 0 && rect.height > 0
      }, { timeout: 45000 })
      await page.locator('#missionTitle').waitFor({ state: 'visible', timeout: 10000 })
      await page.waitForTimeout(1000)
    } catch (error) {
      if (failedRequests.length) throw transient(new Error(`Browser could not load required page resources: ${failedRequests.join('; ')}`))
      if (scriptErrors.length) throw new Error(`Application failed to render: ${scriptErrors.join('; ')}`)
      throw new Error(`Application did not render a visible 3D scene: ${error.message}`)
    }
    if (scriptErrors.length) throw new Error(`Application script/render errors: ${scriptErrors.join('; ')}`)

    // Start the game so evidence shows the rendered scene and in-game HUD, not only its title card.
    const started = await page.locator('#begin').evaluate(button => {
      if (!(button instanceof HTMLButtonElement) || button.disabled) return false
      button.click()
      return true
    })
    if (!started) throw new Error('Game start control was not usable')
    await page.waitForFunction(() => document.querySelector('#start')?.style.display === 'none', { timeout: 5000 })
    await page.waitForTimeout(700)
    await page.screenshot({ path: join(output, `final-${name}.png`), timeout: 30000 }).catch(error => {
      if (!browser.isConnected()) throw transient(error)
      throw error
    })
    await page.close()
    console.log(`Captured ${name} (${width}x${height}) to ${join(output, `final-${name}.png`)}`)
  }
  exitCode = 0
} catch (error) {
  console.error(error)
  if (error?.exitCode === 75) exitCode = 75
  else if (browser && !browser.isConnected()) exitCode = 75
  else exitCode = 1
} finally {
  if (browser) {
    try { await browser.close() }
    catch (error) {
      console.error(`Failed to close capture browser: ${error.message}`)
      if (exitCode === 0) exitCode = 75
    }
  }
}
process.exitCode = exitCode
NODE
