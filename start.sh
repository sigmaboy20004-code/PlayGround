#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
DIST_DIR="$PROJECT_DIR/dist"
DEPLOYMENT_FILE="${RUNNER_TEMP:-/home/runner/work/_temp}/omgithub-web/deployment-output.json"

# Keep per-command timings visible in the startup log.
timed() { /usr/bin/time -p "$@"; }

timed mkdir -p "$DIST_DIR" "$(dirname "$DEPLOYMENT_FILE")"
if [[ -f package.json ]]; then
  if [[ -f package-lock.json ]]; then
    timed npm ci --no-audit --no-fund
  else
    timed npm install --no-audit --no-fund
  fi
  if node -e "const p=require('./package.json');process.exit(p.scripts&&p.scripts.build?0:1)"; then
    timed npm run build
    if [[ ! -f "$DIST_DIR/index.html" ]]; then
      echo "Build completed but $DIST_DIR/index.html is missing." >&2
      exit 1
    fi
  else
    echo "No build script; copying static project files into dist."
    timed cp index.html game.js "$DIST_DIR/"
  fi
else
  # This project is dependency-free at build time; Three.js is loaded by the browser from its CDN.
  timed cp index.html game.js "$DIST_DIR/"
fi

# Publish the static build location for the deployment controller.
timed node -e 'const fs=require("node:fs");fs.writeFileSync(process.argv[1],JSON.stringify({project:process.argv[2],directory:process.argv[3]}))' "$DEPLOYMENT_FILE" "$PROJECT_DIR" "$DIST_DIR"

if [[ ! -f "$DIST_DIR/index.html" ]]; then
  echo "Static build output is missing index.html: $DIST_DIR" >&2
  exit 1
fi
echo "Serving $DIST_DIR on 0.0.0.0:$PORT"
exec /usr/bin/time -p python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$DIST_DIR"
