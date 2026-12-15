#!/usr/bin/env python3
"""One command for the scheduled check-in (2026-12-16, package AGENT2-S2): the state comes from files, so the check-in prompt
need not carry stale numbers. At most 25 lines.

  python3 tools/agent/checkin.py [--batch batch-1023e]

Prints: live main sha (git ls-remote origin main), the batch's merged packages not yet live (from merge commit titles), the queue,
open owner decisions (docs/decisions.json status YET), the newest road measure (the hub's road()), disk.
"""
import argparse, json, re, subprocess, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from agentlib import main_root, read_json  # noqa: E402


def git(root, *a, t=60):
    try:
        r = subprocess.run(['git', '-C', str(root), *a], capture_output=True, text=True, timeout=t)
        return r.stdout.strip() if r.returncode == 0 else None
    except (OSError, subprocess.SubprocessError):
        return None


def sh(*cmd):
    try:
        r = subprocess.run(list(cmd), capture_output=True, text=True, timeout=120)
        return [l for l in r.stdout.splitlines() if l.strip()]
    except (OSError, subprocess.SubprocessError):
        return []


def main(argv):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--batch', default='batch-1023e')
    o = ap.parse_args(argv)
    root, here = main_root(), Path(__file__).resolve().parents[2]
    out = []
    ls = git(root, 'ls-remote', 'origin', 'main')
    live = ls.split()[0] if ls else None
    out.append(f"live main: {live[:9] if live else 'unknown (git ls-remote failed)'}")
    tip = git(root, 'rev-parse', '--short', o.batch)
    if live and tip and git(root, 'cat-file', '-e', live + '^{commit}') is not None:
        titles = (git(root, 'log', '--merges', '--format=%s', f'{live}..{o.batch}') or '').splitlines()
        n = git(root, 'rev-list', '--count', f'{live}..{o.batch}')
        ids = [m.group(1) for t in titles for m in [re.match(r"Merge branch '([^']+)'", t)] if m]
        out.append(f"{o.batch} {tip}: {n} commits not live; merged packages: {', '.join(reversed(ids)) or 'none'}")
    else:
        out.append(f"{o.batch} {tip or 'missing'}: live sha not in the local repo (git fetch origin main), so what is not live is unknown")
    out.append('queue:')
    q = [l for l in sh(sys.executable, str(here / 'tools/agent/queue.py'), 'status')]
    out += ['  ' + l[:150] for l in q[:6]]
    items = read_json(here / 'docs/decisions.json', {'items': []})['items']
    yet = [i for i in items if i.get('status') == 'YET']
    out.append(f"owner decisions open (YET): {len(yet)}" + ''.join(f"\n  {i['id']}: {i.get('title', '')[:90]}" for i in yet[:6]))
    try:
        sys.path.insert(0, str(here / 'tools' / 'hub'))
        from hub5x_data import road
        rd = road(str(here))
        if rd:
            a = rd['t20']
            out.append(f"road {rd['tag']} ({rd['date']}): Maps 0-20 {a['band']} in band, {a['w10']} within 10, {a['b20']} beyond 20 of {a['n']}; worst "
                       + ', '.join(f'{n} {g:+d}' for n, _, g in rd['worst']))
        else:
            out.append('road: no measure found')
    except Exception as e:  # the check-in must still print
        out.append(f'road: could not read ({type(e).__name__}: {e})'[:150])
    d = sh(sys.executable, str(here / 'tools/agent/disk.py'))
    out.append('disk: ' + (d[0][:140] if d else 'disk.py printed nothing'))
    print('\n'.join(out[:25]))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
