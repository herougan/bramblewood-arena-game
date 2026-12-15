#!/usr/bin/env python3
"""After a server restart (2026-12-15, package AGENT2): which queued packages stopped, and the message that resumes each.

  python3 tools/agent/resume.py            # stale rows + the SendMessage text for each; exit 1 when a running row has no log
  python3 tools/agent/resume.py --minutes 30

A row is stale when it is `running` in docs/queue.json, its log has not changed for --minutes (default 15) and no process works in
its worktree (cwd inside it or its path on the command line; not checked for rows in the main checkout, where every shell sits).
"""
import argparse, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from agentlib import read_json, queue_path, main_root, last_line, age_text, processes, users_of  # noqa: E402


def log_file(it):
    if not it.get('log'):
        return None
    p = Path(it['log'])
    return p if p.is_absolute() else Path(it.get('worktree') or main_root()) / p


def message(it, line):
    where = f"in {it.get('worktree')} on branch {it.get('branch')}"
    first = f"your log {it['log']} first (last line: \"{line[:140]}\")" if it.get('log') else 'your brief (you have no log yet: start one)'
    brief = f", then your brief {it['brief']}" if it.get('brief') else ''
    return (f"The server restarted and stopped you. Resume package {it['id']} {where}: read {first}{brief}; "
            f"continue from the log's last step. Do not redo finished steps; commit by path; never merge, release or write live data.")


def main(argv):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--minutes', type=float, default=15)
    o = ap.parse_args(argv)
    items = [it for it in read_json(queue_path(), {'items': []})['items'] if it.get('status') == 'running']
    procs, main = processes(), str(main_root().resolve())
    missing_log, stale, live = [], [], []
    for it in items:
        lf = log_file(it)
        wt = it.get('worktree') or main
        if not lf or not lf.exists():
            missing_log.append(it)
        if wt != main and not Path(wt).exists():
            print(f"{it['id']}: worktree {wt} is gone: mark it (queue.py done {it['id']} --status stopped) or add it again")
            continue
        age = time.time() - lf.stat().st_mtime if lf and lf.exists() else None
        busy = users_of(wt, procs) if wt != main else []
        if busy or (age is not None and age < o.minutes * 60):
            live.append((it, age, busy))
        else:
            stale.append((it, age))
    for it, age, busy in live:
        print(f"running  {it['id']:<14} log {age_text(age)} old" + (f", {len(busy)} process(es) in its worktree" if busy else ''))
    for it, age in stale:
        line = last_line(log_file(it)) if log_file(it) else ''
        to = it.get('agent') or '(no agent id recorded: start a new agent with this text and record it: queue.py start ' + it['id'] + ' --agent ID)'
        print(f"\nSTALE    {it['id']} (log {age_text(age)} old, no process in its worktree)\n  SendMessage to: {to}\n  {message(it, line)}")
    for it in missing_log:
        print(f"\nNO LOG   {it['id']}: every running package keeps a log (docs/design/<pkg>-log-<date>.md); ask its agent to start one")
    if not items:
        print('resume: no running rows in the queue')
    elif not stale and not missing_log:
        print('resume: nothing to resume')
    return 1 if missing_log else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
