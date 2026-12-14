#!/usr/bin/env python3
"""Skill-file rules (2026-12-14, package HOOKS1; the rules of anthropics/skills' skill-creator validator, Apache 2.0, in our own code).

Every .claude/skills/<name>/SKILL.md opens with a frontmatter block (--- ... ---) holding a kebab-case `name` equal to its folder
(at most 64 characters) and a `description` of at most 1024 characters with no < or >; only known keys. Exit 1 on any problem.
  python3 tools/ci/check_skills.py [skills folder]
"""
import re, sys
from pathlib import Path

KNOWN = {'name', 'description', 'license', 'allowed-tools', 'metadata', 'compatibility', 'model', 'argument-hint', 'when_to_use',
         'disable-model-invocation', 'user-invocable', 'context', 'agent', 'hooks', 'version'}


def problems(skill_dir):
    f = skill_dir / 'SKILL.md'
    if not f.is_file():
        return ['no SKILL.md']
    m = re.match(r'---\n(.*?)\n---\n', f.read_text(encoding='utf-8'), re.S)
    if not m:
        return ['no frontmatter block (--- ... ---) at the top']
    keys, last = {}, None
    for line in m.group(1).split('\n'):
        k = re.match(r'^([\w-]+):\s*(.*)$', line)
        if k:
            last = k.group(1); keys[last] = k.group(2).strip()
        elif last and line.startswith((' ', '\t')):
            keys[last] += ' ' + line.strip()  # a folded or nested value
    out = [f'unknown key "{k}"' for k in keys if k not in KNOWN]
    name, desc = keys.get('name', ''), keys.get('description', '').strip('"\'')
    if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', name) or len(name) > 64:
        out.append(f'name "{name}" is not kebab-case (a-z, 0-9, single hyphens, at most 64)')
    elif name != skill_dir.name:
        out.append(f'name "{name}" differs from its folder "{skill_dir.name}"')
    if not desc:
        out.append('no description')
    if len(desc) > 1024:
        out.append(f'description is {len(desc)} characters (at most 1024)')
    if '<' in desc or '>' in desc:
        out.append('description contains < or >')
    return out


def main():
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2] / '.claude' / 'skills'
    bad = 0
    dirs = sorted(d for d in root.iterdir() if d.is_dir())
    for d in dirs:
        for p in problems(d):
            bad += 1
            print(f'  x {d.name}: {p}')
    print(f'check_skills: {len(dirs)} skills, {bad} problem(s)')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
