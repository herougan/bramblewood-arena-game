#!/usr/bin/env python3
"""2026-12-25 (package VFXREEL1): the Admin effects reel's script (assets/js/grp-vfxreel.<hash>.js), loaded only when an admin opens it.

It carries no effect of its own: the Effects Lab's list (docs/effects-inventory-2026-10-15.json), stages (fixtures.json, fxlab-core.js) and
demos (manifest/*.js), bound to the running game's own FX / SkillFX / ProcFX functions, then the player (bramblewood-vfxreel.js).
A new effect registered in the lab is in the reel at the next build. assemble_arena.py calls bundle(); run it alone to print the size."""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LAB = os.path.join(ROOT, 'tools', 'effects-lab')
KEYS = ('id', 'area', 'name', 'status', 'priority', 'future')


def _read(*p):
    with open(os.path.join(*p), encoding='utf-8') as f:
        return f.read()


def stage_css():
    """The lab's own stage rules (.fxl-stage ... .fxl-layer), read from its page so the two can't drift apart."""
    css = _read(LAB, 'build.py')
    a, b = css.index('\n.fxl-stage{'), css.index('\n.fxl-layer{')
    return css[a:css.index('\n', b + 1)].strip()


def bundle():
    inv = [{k: e[k] for k in KEYS if e.get(k) not in (None, False)} for e in json.loads(_read(ROOT, 'docs', 'effects-inventory-2026-10-15.json'))]
    js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    out = ['window.FXLAB_INVENTORY=' + js(inv) + ';', 'window.FXLAB_FIXTURES=' + js(json.loads(_read(LAB, 'fixtures.json'))) + ';',
           'window.BWREEL_CSS=' + js(stage_css()) + ';', _read(LAB, 'fxlab-core.js')]
    # the story stage's speakers: the lab page inlines them, the game has the files
    out.append('window.STORY_STAGE_ART=' + js({**{k: {'cut': True, 'src': f'art/portraits/{k}.png', 'dim': f'art/portraits/{k}-dim.png'} for k in ('shieldback', 'traveller')}, 'heron': {'cut': False, 'src': 'art/npc/heron.png'}}) + ';')
    # The demos were written for the lab page: some keep a stand-in wallet or switch the Effects level in storage. Here those two names are
    # private copies, so no demo can reach the admin's own Leaves or settings.
    out.append('(function(localStorage, myCurrencies){')
    for f in sorted(os.listdir(os.path.join(LAB, 'manifest'))):
        if f.endswith('.js'):
            out.append('try{ (function(){\n' + _read(LAB, 'manifest', f) + '\n})(); }catch(e){ (window.BWREEL_BAD=window.BWREEL_BAD||[]).push(' + js(f) + '+": "+e.message); }')
    out.append('})({getItem:function(){return null;}, setItem:function(){}, removeItem:function(){}}, {gold:1200, dust:300});')
    out.append(_read(ROOT, 'bramblewood-vfxreel.js'))
    return '\n'.join(out) + '\n'


if __name__ == '__main__':
    print(len(bundle().encode('utf-8')) // 1024, 'KB before comments are stripped')
