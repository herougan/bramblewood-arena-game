#!/usr/bin/env bash
# 2026-12-15 (package AGENT2): make a package worktree only when the disk can hold it (a checkout is about 1.8 GB), and register it
# so `tools/agent/disk.py --clean` can remove it once it is merged, unchanged for 24 h and unused.
#   bash tools/agent/worktree.sh <path> <branch> [<start-point>]    # new branch from <start-point> (default HEAD), or the existing branch
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
WT="${1:?usage: worktree.sh <path> <branch> [<start-point>]}"; BR="${2:?usage: worktree.sh <path> <branch> [<start-point>]}"
python3 "$ROOT/tools/agent/disk.py" --need "${BW_DISK_MIN_GB:-3}" || exit 75
if git -C "$ROOT" rev-parse -q --verify "refs/heads/$BR" >/dev/null; then git -C "$ROOT" worktree add "$WT" "$BR"
else git -C "$ROOT" worktree add -b "$BR" "$WT" "${3:-HEAD}"; fi
python3 "$ROOT/tools/agent/disk.py" --register "$WT" --by "$BR" --kind worktree
python3 "$ROOT/tools/hooks/guard.py" --install >/dev/null || true
echo "worktree ready: $WT [$BR]. Queue it: python3 tools/agent/queue.py add <ID> --branch $BR --worktree $WT --brief <brief> --log <log>"
