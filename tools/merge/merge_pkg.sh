#!/usr/bin/env bash
# Merge a finished package branch into main with the standing merge rules (2026-10-21, workflow audit).
#   bash tools/merge/merge_pkg.sh <branch>        merge, auto-resolve the known files, rebuild, commit
#   MERGE_TITLE="package XX (what)" COMMIT_TRAILER="<attribution lines>" bash tools/merge/merge_pkg.sh <branch>
# Known files:
#   generated (take ours, the rebuild regenerates them): index.html, version.json, sw.js, assets/lang/*.js, docs/game-texts.xlsx, docs/dialogues-*.xlsx
#   regenerated (2026-11-11, TOOLS1): docs/code-map.md, docs/guides/arena-app-index.md, by `python3 tools/code_map.py` once the rest is merged
#   translation packs (3-way by key): lang/*.json, lang/ui/*.json
#   card data: canonical/cards.json, 3-way per card and per field (tools/merge/merge_cards.py)
#   decisions: docs/decisions.json, both sides' decisions (tools/merge/merge_decisions.py)
#   keep both sides: docs/CHANGELOG.md, tests/run-all.sh, and keys both sides appended to bramblewood-texts.js's TEXT table
# After the rebuild it checks the JSON files parse and that card ids and numericIds are unique (parallel packages have collided).
# Before merging (2026-12-15, AGENT2): tools/hooks/guard.py --branch (exit 9: a token / credentials file, or a .js that does not parse) and
# tools/agent/queue.py check-merge (exit 8: the package-reviewer said FIX FIRST for this branch).
# Anything else that conflicts (above all .js) is listed and the script stops with the merge still open: resolve it by hand,
# or `git merge --abort` and ask the package's agent to merge main itself. Never union .js files.
set -uo pipefail
cd "$(dirname "$0")/../.."
B="${1:?usage: merge_pkg.sh <branch>}"
if git rev-parse -q --verify MERGE_HEAD >/dev/null; then
  [ "$(git rev-parse MERGE_HEAD)" = "$(git rev-parse "$B")" ] || { echo "another merge is open: finish or abort it first"; exit 1; }
  echo "resuming the open merge of $B"; conflicted=1
else
  # 2026-12-15 (package AGENT2): the guard's rules without Claude Code hooks (no secrets, .js parses) and the reviewer's verdict (queue)
  python3 tools/hooks/guard.py --install >/dev/null 2>&1
  python3 tools/hooks/guard.py --branch "$B" || exit 9
  python3 tools/agent/queue.py check-merge "$B" || exit 8
  git merge --no-edit "$B" >/dev/null 2>&1; conflicted=$?
  if ((conflicted)) && ! git rev-parse -q --verify MERGE_HEAD >/dev/null; then echo "git merge failed before merging (untracked files in the way?):"; git merge --no-edit "$B" 2>&1 | head -5; exit 1; fi
fi
if ((conflicted)); then
  manual=(); regen=0
  while IFS= read -r f; do
    case "$f" in
      docs/code-map.md|docs/guides/arena-app-index.md) regen=1; continue ;; # both come from tools/code_map.py: rewritten below, after the sources are settled
      index.html|version.json|sw.js|tests/lib/built-order.json|assets/lang/*.js|docs/game-texts.xlsx|docs/dialogues-*.xlsx) git checkout --ours -- "$f" ;;
      assets/js/*.js|page[0-9]*.css) git rm -q --cached -- "$f" 2>/dev/null; rm -f -- "$f"; continue ;; # 2026-12-05 (coordinator, PERF1205d): content-hashed build output; the rebuild below writes the right one and `git add -A` stages it
      lang/*.json|lang/ui/*.json) python3 tools/merge/merge_lang.py "$f" >/dev/null ;;
      docs/CHANGELOG.md|tests/run-all.sh|docs/knowledge/README.md) python3 tools/merge/union.py "$f" >/dev/null ;;
      canonical/cards.json) python3 tools/merge/merge_cards.py || { manual+=("$f"); continue; } ;;
      bramblewood-texts.js) python3 tools/merge/union_texts.py >/dev/null && node -e "global.window=global;require('./bramblewood-texts.js')" || { manual+=("$f"); continue; } ;;
      docs/decisions.json) python3 tools/merge/merge_decisions.py || { manual+=("$f"); continue; } ;;
      *) manual+=("$f"); continue ;;
    esac
    git add -- "$f"
  done < <(git diff --name-only --diff-filter=U)
  if ((${#manual[@]})); then printf 'NEEDS HAND RESOLUTION:\n'; printf '  %s\n' "${manual[@]}"; exit 2; fi
  if ((regen)); then
    python3 tools/code_map.py >/dev/null && git add -- docs/code-map.md docs/guides/arena-app-index.md || { echo "code_map.py FAILED: fix the cause, then rerun this script to resume"; exit 7; }
  fi
fi
python3 tools/merge/merge_decisions.py && git add -- docs/decisions.json # a decision filed under "rules" moves to "items"
if [ "${MERGE_MORE:-}" = 1 ]; then # 2026-12-25 (UISWARM1): more branches follow, the last merge builds once for all of them
  if git rev-parse -q --verify MERGE_HEAD >/dev/null; then git commit -q -m "Merge ${MERGE_TITLE:-$B}${COMMIT_TRAILER:+

$COMMIT_TRAILER}"; fi
  echo "merged $B, NOT built: the next merge without MERGE_MORE builds"; exit 0
fi
# 2026-12-18 (SHRINK4): a branch cut before the flip can bring a data-URI art back; this turns it into art/cards/<id>.png (a no-op when none)
python3 tools/card_art.py --migrate || { echo "card_art --migrate FAILED"; exit 4; }
node tools/merge/prune_ui_lang.js
node tools/unit_themes.js >/dev/null # 2027-01-01: canonical/unit-themes.json follows the cards (stale after two merges today)
python3 assemble_arena.py >/dev/null && mv bramblewood-arena.html index.html || { echo "BUILD FAILED"; exit 3; }
for f in lang/*.json lang/ui/*.json canonical/*.json; do python3 -c "import json,sys; json.load(open(sys.argv[1]))" "$f" || { echo "BAD JSON $f"; exit 4; }; done
node -e "const c=require('./canonical/cards.json');const seen={},dup=[];for(const x of c){for(const k of ['id','numericId']){if(x[k]==null)continue;const key=k+':'+x[k];if(seen[key])dup.push(key);seen[key]=1}}if(dup.length){console.log('DUPLICATE card ids: '+dup.join(', '));process.exit(5)}" || exit 5
bash tools/merge/check_build_pair.sh || exit 6 # 2026-11-07 (UI27-1): never commit a mismatched version.json / index.html
git add -A
MSG="Merge ${MERGE_TITLE:-$B}${COMMIT_TRAILER:+

$COMMIT_TRAILER}"
if git rev-parse -q --verify MERGE_HEAD >/dev/null; then git commit -q -m "$(printf "$MSG")"; fi
git diff --quiet HEAD || git commit -qm "$(printf "Rebuild after merging $B${COMMIT_TRAILER:+

$COMMIT_TRAILER}")"
echo "merged $B → $(git log -1 --format='%h %s' | cut -c1-90)"
echo "next: node tests/run.js --smoke, then the package's own tests (node tests/run.js --only '<name>')"
