#!/usr/bin/env bash
# Installs ast-grep (MIT, https://github.com/ast-grep/ast-grep) into tools/bin/ast-grep/ without touching package.json (AGENTTOOLS1, 2026-12-14).
# The 58 MB binary is not committed (tools/bin/ast-grep/ is in .gitignore); run this once per fresh checkout or container.
set -e
D="$(cd "$(dirname "$0")" && pwd)/ast-grep"
[ -x "$D/ast-grep" ] && { "$D/ast-grep" --version; exit 0; }
T=$(mktemp -d); cd "$T"; npm init -y >/dev/null; npm i --no-audit --no-fund @ast-grep/cli >/dev/null
mkdir -p "$D"; P=$(ls -d node_modules/@ast-grep/cli-linux-*-gnu | head -1)
cp "$P/ast-grep" "$D/ast-grep"; cp node_modules/@ast-grep/cli/package.json "$D/cli-package.json"
echo "ast-grep MIT licence: https://github.com/ast-grep/ast-grep/blob/main/LICENSE (npm @ast-grep/cli, license field MIT)" > "$D/LICENCE.txt"
cd /; rm -rf "$T"; "$D/ast-grep" --version
