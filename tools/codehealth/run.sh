#!/usr/bin/env bash
# 2026-12-09 (package CODEAI1): classic code-health scanners, one at a time (a 2-core box; a card simulation may hold the other core). JSON goes to
# $CODEHEALTH_OUT (default /tmp/codehealth-<date>); summary.json there has the counts per tool. Read-only on the repo.
#   bash tools/codehealth/run.sh                 every step: deps unused eslint jscpd semgrep load summary
#   bash tools/codehealth/run.sh eslint summary  only these steps (eslint needs deps' globals.json first)
# Needs: npm install --prefix tools/codehealth (eslint, globals, jscpd); pip install semgrep --break-system-packages; the build (index.html, assets/js) for load.
set -u
cd "$(dirname "$0")/../.."
export CODEHEALTH_OUT=${CODEHEALTH_OUT:-/tmp/codehealth-$(date +%F)}; OUT=$CODEHEALTH_OUT; mkdir -p "$OUT"
BIN=tools/codehealth/node_modules/.bin
[ -x "$BIN/eslint" ] || npm install --prefix tools/codehealth --no-audit --no-fund >/dev/null
STEPS=" ${*:-deps unused eslint jscpd semgrep load summary} "
on(){ [[ "$STEPS" == *" $1 "* ]] && { echo "▶ $1"; SECONDS=0; }; }
took(){ echo "  $1 took ${SECONDS}s"; }
# the page's scripts in load order (deps.js PAGE) and the Effects Lab ones
PAGE_JS=$(node -e "console.log(require('./tools/codehealth/deps.js').PAGE.flatMap(b=> b.files).filter(f=> f.endsWith('.js')).join(' '))")
ALL_BW=$(ls bramblewood-*.js | tr '\n' ' ')

if on deps; then node tools/codehealth/deps.js "$OUT"; took deps; fi

# unused functions: AUDIT1's static pass (a name never read as an identifier, in a string, in arena_template.html or in a test); knip needs imports, the page has none
if on unused; then
  node -e "const S = require('./tools/audit/static.js'), r = S({noDupes: true}), fs = require('fs'), top = r._declared.filter(d=> !d.nested && d.refs <= 0 && d.strRefs === 0);
    const row = d=> ({where: d.file + ':' + d.line, name: d.name, bytes: d.bytes}), by = (a, b)=> b.bytes - a.bytes;
    fs.writeFileSync(process.argv[1], JSON.stringify({note: r.unreferenced.note, unreferenced: top.filter(d=> !d.testRefs).sort(by).map(row), test_only: top.filter(d=> d.testRefs).sort(by).map(row)}, null, 1));" "$OUT/unused.json"
  took unused; fi

if on eslint; then
  NODE_OPTIONS=--max-old-space-size=4096 "$BIN/eslint" -c tools/codehealth/eslint.config.mjs -f json -o "$OUT/eslint.json" $ALL_BW arena_app.js tools tests || true
  took eslint; fi

if on jscpd; then
  "$BIN/jscpd" --min-lines 12 --min-tokens 120 --mode weak --max-size 20mb --workers 1 --reporters json,silent --output "$OUT/jscpd" $ALL_BW arena_app.js tools/skill_costs.js >/dev/null 2>"$OUT/jscpd.err" || true
  took jscpd; fi

# Semgrep community rules for a browser game: the registry's p/javascript, else a clone of semgrep/semgrep-rules (its browser + lang sets; the other folders are
# frameworks the game does not use). arena_app.js goes in ~400 KB parts (chunks.js) and the findings are mapped back to its lines.
if on semgrep; then
  if timeout 60 semgrep scan --config p/javascript --metrics off --validate >/dev/null 2>&1; then CFG="--config p/javascript"; else
    [ -d "$OUT/semgrep-rules" ] || git clone -q --depth 1 https://github.com/semgrep/semgrep-rules "$OUT/semgrep-rules"
    CFG="--config $OUT/semgrep-rules/javascript/browser --config $OUT/semgrep-rules/javascript/lang"; fi
  CH="$OUT/semgrep-chunks"; rm -rf "$CH"; node tools/codehealth/chunks.js split arena_app.js "$CH"
  semgrep scan $CFG --metrics off --json -o "$OUT/semgrep.json" --max-target-bytes 0 --timeout 60 --timeout-threshold 3 -j 1 --quiet ${PAGE_JS/arena_app.js/} "$CH"/*.js || true
  [ -f "$OUT/semgrep.json" ] && node tools/codehealth/chunks.js remap "$OUT/semgrep.json" "$CH"
  took semgrep; fi

# load: tools/audit/measure.js (AUDIT1) at Lighthouse's 4x CPU, 3 cold + 3 warm loads of the built index.html
if on load; then
  node -e "require('./tools/audit/measure.js')(3, 4).then(r=> require('fs').writeFileSync(process.argv[1], JSON.stringify({...r, load_average: require('os').loadavg()}, null, 1)))" "$OUT/load.json" || echo "  load failed (built index.html and assets/js present?)"
  took load; fi

if on summary; then node tools/codehealth/summary.js "$OUT"; fi
echo "JSON in $OUT"
