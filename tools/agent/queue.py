#!/usr/bin/env python3
"""The work queue (2026-12-15, package AGENT2): docs/queue.json in the MAIN checkout, one row per package, so a restart or a new
coordinator chat knows what was running. Briefs stay outside the repo (it is public): the queue only names their paths.

  python3 tools/agent/queue.py add ID --branch B [--worktree DIR] [--brief FILE] [--log FILE] [--kind package] [--agent AGENT_ID]
  python3 tools/agent/queue.py start ID [--agent AGENT_ID]        # status running
  python3 tools/agent/queue.py done ID [--status done|failed|stopped]
  python3 tools/agent/queue.py review ID SHIP|FIX_FIRST|ASK_OWNER   # the package-reviewer's verdict (merge-and-test step 0)
  python3 tools/agent/queue.py status [--all]                     # open rows: status, log age, last log line
  python3 tools/agent/queue.py check-merge BRANCH                 # merge_pkg.sh: exit 8 when the branch's verdict is FIX_FIRST

A log path that is not absolute is read inside the row's worktree.
"""
import argparse, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from agentlib import locked_json, read_json, queue_path, main_root, now, last_line, age_text  # noqa: E402

STATUSES = ('queued', 'running', 'done', 'failed', 'stopped')
VERDICTS = ('SHIP', 'FIX_FIRST', 'ASK_OWNER')
EMPTY = {'_doc': 'AGENT2 work queue: edit with tools/agent/queue.py; resume with tools/agent/resume.py. Briefs stay outside the repo.',
         'items': []}


def log_file(it):
    p = Path(it.get('log') or '')
    if not it.get('log'):
        return None
    return p if p.is_absolute() else Path(it.get('worktree') or main_root()) / p


def find(data, id_):
    for it in data['items']:
        if it['id'] == id_:
            return it
    raise SystemExit(f'no queue row {id_!r} (queue.py status --all lists them)')


def touch(it):
    lf = log_file(it)
    it['last_log_line'] = last_line(lf) if lf else ''
    it['updated'] = now()


def main(argv):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    sub = ap.add_subparsers(dest='cmd', required=True)
    a = sub.add_parser('add'); a.add_argument('id'); a.add_argument('--branch', required=True)
    a.add_argument('--worktree', default=''); a.add_argument('--brief', default=''); a.add_argument('--log', default='')
    a.add_argument('--kind', default='package'); a.add_argument('--agent', default='')
    s = sub.add_parser('start'); s.add_argument('id'); s.add_argument('--agent')
    d = sub.add_parser('done'); d.add_argument('id'); d.add_argument('--status', default='done', choices=STATUSES[2:])
    r = sub.add_parser('review'); r.add_argument('id'); r.add_argument('verdict', type=str.upper, choices=VERDICTS)
    st = sub.add_parser('status'); st.add_argument('--all', action='store_true')
    cm = sub.add_parser('check-merge'); cm.add_argument('branch')
    o = ap.parse_args(argv)
    q = queue_path()

    if o.cmd == 'status':
        items = read_json(q, EMPTY)['items']
        rows = [it for it in items if o.all or it['status'] in ('queued', 'running')]
        if not rows:
            print(f'queue: nothing open ({len(items)} rows in {q})')
        for it in rows:
            lf = log_file(it)
            age = time.time() - lf.stat().st_mtime if lf and lf.exists() else None
            line = (last_line(lf) if lf else '') or it.get('last_log_line', '')
            print(f"{it['id']:<14} {it['status']:<8} {it.get('branch', ''):<22} log {age_text(age):>7}  "
                  f"{('review ' + it['review'] + '  ') if it.get('review') else ''}{line[:110]}")
        return 0

    if o.cmd == 'check-merge':
        rows = [it for it in read_json(q, EMPTY)['items'] if it.get('branch') == o.branch]
        v = rows[-1].get('review', '') if rows else ''
        if v == 'FIX_FIRST':
            print(f'queue: the reviewer said FIX FIRST for {o.branch} ({rows[-1]["id"]}); fix, review again '
                  f'(queue.py review {rows[-1]["id"]} SHIP), then merge')
            return 8
        if not v:
            print(f'queue: no review verdict recorded for {o.branch} (merge-and-test step 0: package-reviewer, then queue.py review)')
        return 0

    with locked_json(q, EMPTY) as data:
        if o.cmd == 'add':
            if any(it['id'] == o.id for it in data['items']):
                raise SystemExit(f'queue row {o.id} exists (use start / done)')
            it = {'id': o.id, 'kind': o.kind, 'branch': o.branch, 'worktree': o.worktree or str(main_root()), 'agent': o.agent,
                  'brief': o.brief, 'log': o.log, 'status': 'queued', 'started': '', 'updated': '', 'last_log_line': '', 'review': ''}
            data['items'].append(it)
        else:
            it = find(data, o.id)
            if o.cmd == 'start':
                it['status'] = 'running'; it['started'] = now()
                if o.agent:
                    it['agent'] = o.agent
            elif o.cmd == 'done':
                it['status'] = o.status
            elif o.cmd == 'review':
                it['review'] = o.verdict
        touch(it)
        print(f"queue: {it['id']} {it['status']}{(' review ' + it['review']) if it.get('review') else ''} ({q})")
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
