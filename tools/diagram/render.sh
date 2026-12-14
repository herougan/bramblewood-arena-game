#!/usr/bin/env bash
# 2026-12-14 (IMPROVE-4): render docs/architecture/*.mmd to SVG next to the source. No dependency in package.json: npx fetches mermaid-cli.
#   bash tools/diagram/render.sh [file.mmd ...]        (no args: every .mmd in docs/architecture)
# Needs a Chromium: set PUPPETEER_EXECUTABLE_PATH, else /usr/bin/google-chrome or Playwright's under ~/.cache/ms-playwright is used.
set -u
cd "$(dirname "$0")/../.."
files=("$@"); [ ${#files[@]} -eq 0 ] && files=(docs/architecture/*.mmd)
chrome="${PUPPETEER_EXECUTABLE_PATH:-}"
[ -z "$chrome" ] && for c in /usr/bin/google-chrome /usr/bin/chromium "$HOME"/.cache/ms-playwright/chromium-*/chrome-linux*/chrome; do [ -x "$c" ] && chrome="$c" && break; done
[ -z "$chrome" ] && { echo "no Chromium found: sources stay as .mmd (set PUPPETEER_EXECUTABLE_PATH)"; exit 2; }
cfg=$(mktemp); printf '{"executablePath":"%s","args":["--no-sandbox"]}' "$chrome" > "$cfg"
rc=0
for f in "${files[@]}"; do
  npx -y @mermaid-js/mermaid-cli -p "$cfg" -t neutral -b white -i "$f" -o "${f%.mmd}.svg" >/dev/null 2>&1 && echo "ok   ${f%.mmd}.svg" || { echo "FAIL $f"; rc=1; }
done
rm -f "$cfg"; exit $rc
