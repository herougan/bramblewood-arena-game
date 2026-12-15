#!/usr/bin/env python3
"""Disk guard (2026-12-15, package AGENT2): free space, what fills the disk, and a clean that only removes what tools registered.

  python3 tools/agent/disk.py                      # free space, git objects, worktrees, the biggest scratch dirs (/tmp, beside the repo)
  python3 tools/agent/disk.py --need 3             # exit 75 below 3 GB free, with what to clean (locked.sh, worktree.sh)
  python3 tools/agent/disk.py --register DIR [--by PKG] [--kind dir|worktree]   # a tool or agent made a temp dir / worktree
  python3 tools/agent/disk.py --clean [--dry-run]  # remove registered entries unchanged for 24 h and unused
                                                   # (a worktree only when its HEAD is merged and it has no changes)

The manifest is tools/agent/tmp-manifest.json in the main checkout (gitignored, per machine). Nothing unregistered is ever deleted.
"""
import argparse, os, shutil, subprocess, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from agentlib import locked_json, read_json, manifest_path, main_root, now, age_text, processes, users_of  # noqa: E402

DAY = 24 * 3600
GB = 1e9


def git(cwd, *a):
    try:
        r = subprocess.run(['git', '-C', str(cwd), *a] if a[0] != '--no-optional-locks' else ['git', a[0], '-C', str(cwd), *a[1:]], capture_output=True, text=True, timeout=60)
        return r.stdout.strip() if r.returncode == 0 else None
    except (OSError, subprocess.SubprocessError):
        return None


def sizes(paths):
    """Bytes on disk of each path (one du call)."""
    paths = [str(p) for p in paths if Path(p).exists()]
    if not paths:
        return {}
    r = subprocess.run(['du', '-s', '-B1', '-x', *paths], capture_output=True, text=True)
    out = {}
    for line in r.stdout.splitlines():
        n, _, p = line.partition('\t')
        out[p] = int(n)
    return out


def changed(path):
    """Newest mtime of path and its direct children (cheap stand-in for 'last used')."""
    p = Path(path)
    try:
        t = p.lstat().st_mtime
        if p.is_dir() and not p.is_symlink():
            for c in os.scandir(p):
                try:
                    t = max(t, c.stat(follow_symlinks=False).st_mtime)
                except OSError:
                    pass
        return t
    except OSError:
        return None


def worktrees():
    out, cur = [], {}
    for line in (git(main_root(), 'worktree', 'list', '--porcelain') or '').splitlines() + ['']:
        if not line:
            if cur:
                out.append(cur)
            cur = {}
        else:
            k, _, v = line.partition(' ')
            cur[k] = v
    return out


def merged(sha):
    """True when sha is in the main checkout's HEAD or origin/main."""
    for ref in ('HEAD', 'origin/main'):
        r = subprocess.run(['git', '-C', str(main_root()), 'merge-base', '--is-ancestor', sha, ref], capture_output=True)
        if r.returncode == 0:
            return True
    return False


def wt_info(path, procs):
    idx = git(path, 'rev-parse', '--path-format=absolute', '--git-path', 'index')
    t = os.path.getmtime(idx) if idx and os.path.exists(idx) else changed(path)  # before status, which may rewrite the index
    head = git(path, 'rev-parse', 'HEAD')
    dirty = git(path, '--no-optional-locks', 'status', '--porcelain')
    return {'merged': bool(head) and merged(head), 'clean': dirty == '', 'users': users_of(path, procs), 'changed': t}


def free_bytes():
    return shutil.disk_usage(str(main_root())).free


def scratch_roots():
    env = os.environ.get('BW_SCAN_ROOTS')
    return [Path(p) for p in env.split(':')] if env else [Path('/tmp'), main_root().parent]


def report(top=12):
    procs, root = processes(), main_root()
    print(f'free: {free_bytes() / GB:.1f} GB on {root}')
    co = dict(l.split(': ', 1) for l in (git(root, 'count-objects', '-v') or '').splitlines() if ': ' in l)
    if co:
        loose, packed = int(co.get('size', 0)) * 1024, int(co.get('size-pack', 0)) * 1024
        print(f'git objects: {loose / GB:.1f} GB loose ({co.get("count")} files), {packed / GB:.1f} GB packed'
              + ('  -> `git gc` packs the loose ones (deltas: often 10x smaller); run it alone, under tools/pipeline/locked.sh'
                 if loose > 2 * GB else ''))
    wts = [w for w in worktrees() if Path(w['worktree']).resolve() != root.resolve()]
    sz = sizes([w['worktree'] for w in wts])
    print(f'\nworktrees ({len(wts)}, besides the main checkout):')
    for w in sorted(wts, key=lambda w: -sz.get(w['worktree'], 0)):
        i = wt_info(w['worktree'], procs)
        br = w.get('branch', '').replace('refs/heads/', '') or w.get('HEAD', '')[:9]
        tag = 'IN USE' if i['users'] else ('merged' if i['merged'] else 'unmerged') + ('' if i['clean'] else ', changes')
        idle = i['changed'] is not None and time.time() - i['changed'] > DAY
        hint = f"  remove: git worktree remove --force {w['worktree']}" if idle and not i['users'] and i['merged'] and i['clean'] else ''
        print(f"  {sz.get(w['worktree'], 0) / GB:5.2f} GB  {age_text(time.time() - i['changed']) if i['changed'] else '-':>6}  "
              f"{tag:<18} {w['worktree']} [{br}]{hint}")
    skip = {str(root.resolve())} | {str(Path(w['worktree']).resolve()) for w in wts}
    cands = [Path(r) / e for r in scratch_roots() if Path(r).is_dir() for e in os.listdir(r)]
    cands = [c for c in cands if str(c.resolve()) not in skip and c.name not in ('briefs', '.X11-unix')]
    sz = sizes(cands)
    reg = {e['path'] for e in read_json(manifest_path(), {'entries': []})['entries']}
    rows = sorted(((sz.get(str(c), 0), c) for c in cands), key=lambda x: -x[0])[:top]
    print(f'\nbiggest scratch entries in {", ".join(map(str, scratch_roots()))} (top {top}; registered = --clean may remove it):')
    for n, c in rows:
        t = changed(c)
        u = users_of(c, procs)
        print(f"  {n / GB:5.2f} GB  {age_text(time.time() - t) if t else '-':>6}  {'IN USE' if u else 'unused':<7} "
              f"{'registered' if str(c) in reg else '':<10} {c}")
    clean(dry=True, quiet_header=False)


def advice(need):
    print(f'disk guard: {free_bytes() / GB:.1f} GB free, below the {need:g} GB this needs. Free space first:')
    print('  python3 tools/agent/disk.py --clean        # registered temp dirs / merged worktrees unchanged for 24 h')
    print('  python3 tools/agent/disk.py                # the biggest worktrees and scratch dirs (remove your own by hand)')
    co = dict(l.split(': ', 1) for l in (git(main_root(), 'count-objects', '-v') or '').splitlines() if ': ' in l)
    if int(co.get('size', 0)) * 1024 > 2 * GB:
        print(f"  git gc                                     # {int(co['size']) * 1024 / GB:.1f} GB of loose git objects")


def register(path, by, kind):
    p = str(Path(path).resolve())
    with locked_json(manifest_path(), {'entries': []}) as m:
        m['entries'] = [e for e in m['entries'] if e['path'] != p]
        m['entries'].append({'path': p, 'kind': kind, 'by': by, 'created': now(), 'created_ts': time.time()})
    print(f'disk: registered {kind} {p} ({by})')


def clean(dry, quiet_header=True):
    procs, freed, keep, done = processes(), 0, [], []
    with locked_json(manifest_path(), {'entries': []}) as m:
        for e in m['entries']:
            p = Path(e['path'])
            if not p.exists():
                done.append(f"  gone     {p}")
                continue
            t = changed(p) or 0
            why = None
            if time.time() - max(t, e.get('created_ts', 0)) < DAY:
                why = f'changed {age_text(time.time() - t)} ago'
            elif users_of(p, procs):
                why = 'in use'
            elif e['kind'] == 'worktree':
                i = wt_info(p, procs)
                why = None if i['merged'] and i['clean'] else ('unmerged' if not i['merged'] else 'has changes')
            if why:
                keep.append(e)
                if not quiet_header or not dry:
                    done.append(f"  keep     {p} ({why})")
                continue
            n = sizes([p]).get(str(p), 0)
            if dry:
                done.append(f"  would rm {p} ({n / GB:.2f} GB, {e['kind']}, by {e.get('by', '?')})")
                keep.append(e)
                continue
            if e['kind'] == 'worktree':
                ok = subprocess.run(['git', '-C', str(main_root()), 'worktree', 'remove', '--force', str(p)], capture_output=True).returncode == 0
            else:
                shutil.rmtree(p, ignore_errors=True)
                ok = not p.exists()
            if ok:
                freed += n
                done.append(f"  removed  {p} ({n / GB:.2f} GB)")
            else:
                keep.append(e)
                done.append(f"  FAILED   {p}")
        if not dry:
            m['entries'] = keep
    print(f"\nmanifest {manifest_path()} ({len(keep)} kept){' - dry run' if dry else ''}:")
    print('\n'.join(done) if done else '  (no registered entries)')
    if not dry:
        print(f'freed {freed / GB:.2f} GB; free now {free_bytes() / GB:.1f} GB')


def main(argv):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--need', type=float, metavar='GB')
    ap.add_argument('--register', metavar='DIR'); ap.add_argument('--by', default='?')
    ap.add_argument('--kind', default='dir', choices=('dir', 'worktree'))
    ap.add_argument('--clean', action='store_true'); ap.add_argument('--dry-run', action='store_true')
    o = ap.parse_args(argv)
    if o.need is not None:
        if free_bytes() < o.need * GB:
            advice(o.need)
            return 75
        return 0
    if o.register:
        register(o.register, o.by, o.kind)
        return 0
    if o.clean:
        clean(dry=o.dry_run)
        return 0
    report()
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
