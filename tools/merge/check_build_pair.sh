#!/usr/bin/env bash
# 2026-11-07 (owner 08:54 #5, UI27-1): version.json's build must be index.html's BUILD_ID. A pushed pair that disagrees makes every
# page load ask to update, forever (8 of 30 deploys shipped that way: the build stamp was discarded after a rebuild). Exit 1 on a mismatch.
cd "$(dirname "$0")/../.." || exit 2
v=$(python3 -c "import json;print(json.load(open('version.json'))['build'])" 2>/dev/null)
# 2026-12-05 (PERF1205d): the id sits in assets/js/app.<hash>.js now (esbuild writes const BUILD_ID="..."), or in index.html for an inline build
h=$(grep -oh "const BUILD_ID *= *['\"][0-9a-f]*['\"]" index.html assets/js/app.*.js 2>/dev/null | head -1 | sed "s/.*['\"]\([0-9a-f]*\)['\"]/\1/")
if [ -z "$v" ] || [ "$v" != "$h" ]; then echo "BUILD PAIR MISMATCH: version.json $v, index.html $h (rebuild and commit both)"; exit 1; fi
echo "build pair ok ($v)"
# 2026-12-05 (package PERF1205d): the page loads its engine and app from assets/js/<name>.<hash>.js (named by content). Every script src in index.html must exist,
# and no assets/js file may be left that the page does not name (a stale one beside a new page would be a deploy that pairs wrongly).
miss=0; named=""
for f in $(grep -o 'src="assets/js/[^"]*"' index.html | sed 's/src="//;s/"$//'); do
  named="$named $f"; [ -f "$f" ] || { echo "BUILD PAIR MISMATCH: index.html names $f, which is not in the repo (rebuild and commit assets/js)"; miss=1; }
done
for f in assets/js/*.js; do [ -f "$f" ] || continue; case "$f" in assets/js/engine-text.*) continue;; assets/js/skill-costs.*|assets/js/ref-decks.*|assets/js/card-notes.*|assets/js/admin-data.*|assets/js/pro-fights.*|assets/js/grp-*) grep -qF "$f" assets/js/app.*.js || { echo "BUILD PAIR MISMATCH: $f is not named by the app script (stale; rebuild)"; miss=1; }; continue;; esac; # 2026-12-07 (AUDIT2, LOAD2: grp-* too): the lazy data files and screen groups are named by the app script, not index.html
   case " $named " in *" $f "*) ;; *) echo "BUILD PAIR MISMATCH: $f is not named by index.html (stale; rebuild)"; miss=1;; esac; done
[ -z "$named" ] && { echo "note: index.html names no assets/js script (inline build)"; }
[ $miss = 1 ] && exit 1
echo "scripts ok ($(echo $named | wc -w) external)"
