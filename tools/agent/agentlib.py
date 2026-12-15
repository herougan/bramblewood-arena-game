"""Shared helpers for tools/agent/queue.py, resume.py and disk.py (2026-12-15, package AGENT2).

Machine state (the queue, the temp manifest) always lives in the MAIN checkout, so every worktree reads and writes one copy.
Env overrides for tests: BW_QUEUE (queue file), BW_TMP_MANIFEST (manifest file), BW_MAIN_ROOT (main checkout).
"""
import fcntl, json, os, subprocess, time
from contextlib import contextmanager
from pathlib import Path

HERE = Path(__file__).resolve().parent


def main_root():
    if os.environ.get('BW_MAIN_ROOT'):
        return Path(os.environ['BW_MAIN_ROOT'])
    try:
        common = subprocess.run(['git', '-C', str(HERE), 'rev-parse', '--path-format=absolute', '--git-common-dir'],
                                capture_output=True, text=True, timeout=5).stdout.strip()
        if common:
            return Path(common).parent
    except (OSError, subprocess.SubprocessError):
        pass
    return HERE.parents[1]


def queue_path():
    return Path(os.environ.get('BW_QUEUE') or main_root() / 'docs' / 'queue.json')


def manifest_path():
    return Path(os.environ.get('BW_TMP_MANIFEST') or main_root() / 'tools' / 'agent' / 'tmp-manifest.json')


@contextmanager
def locked_json(path, default):
    """Read-modify-write a JSON file under an flock on <path>.lock; yields the data, writes it back on exit."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(str(path) + '.lock', 'a') as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        try:
            data = json.loads(path.read_text()) if path.exists() and path.stat().st_size else default
        except ValueError:
            raise SystemExit(f'{path} is not valid JSON: fix it by hand first')
        yield data
        tmp = path.with_suffix(path.suffix + '.tmp')
        tmp.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
        os.replace(tmp, path)


def read_json(path, default):
    try:
        return json.loads(Path(path).read_text())
    except (OSError, ValueError):
        return default


def now():
    return time.strftime('%Y-%m-%dT%H:%M:%S')


def age_text(secs):
    if secs is None:
        return '-'
    m = int(secs // 60)
    return f'{m} min' if m < 120 else f'{m // 60} h' if m < 48 * 60 else f'{m // 1440} d'


def last_line(path):
    try:
        lines = [l.strip() for l in Path(path).read_text(errors='ignore').splitlines() if l.strip()]
        return lines[-1][:200] if lines else ''
    except OSError:
        return ''


def processes():
    """(pid, cwd, cmdline) of every process we can see, except this one."""
    out = []
    for d in os.listdir('/proc'):
        if not d.isdigit() or int(d) == os.getpid():
            continue
        try:
            cwd = os.readlink(f'/proc/{d}/cwd')
            cmd = Path(f'/proc/{d}/cmdline').read_bytes().replace(b'\0', b' ').decode(errors='ignore')
        except OSError:
            continue
        out.append((int(d), cwd, cmd))
    return out


def users_of(path, procs=None):
    """Pids whose working directory is inside path or whose command line names it."""
    p = str(Path(path).resolve())
    return [pid for pid, cwd, cmd in (procs if procs is not None else processes())
            if cwd == p or cwd.startswith(p + '/') or p in cmd]
