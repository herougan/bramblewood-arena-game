#!/usr/bin/env node
// 2026-12-24 (package GUESTDECK2, decision GUESTDECK1-1: "Shield / Health may drop where swaps can't close a 30+ gap"): Shield / Health trials for the
// too-hard fights still more than --gap (30) points under target after the swap rounds, each on the fight's picked deck (else its own), for
// tools/road4160c/trials.js run (gauntlet.yml). Levels, in the game's unscaled units (node.shieldOverride / node.hqHp; skirmishCastle scales them):
// Shield at half and at 0; Health at 85% / 70% / 55% of what the fight plays now, alone and with the Shield at half. The story floor: an elite,
// mini-boss or boss keeps at least the Health of its map's sturdiest skirmish and never under 55% of its own (a boss still a boss).
//   node tools/guestdeck2/hpvars.js --base <A rows.jsonl> [--picks picks.json] [--gap 30] [--maps 0-24] --out <variants.json>
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const G = require('../lib_bramble.js').G, gap = +arg('gap', 30), [lo, hi] = arg('maps', '0-24').split('-').map(Number);
const picks = arg('picks') ? JSON.parse(fs.readFileSync(path.resolve(ROOT, arg('picks')), 'utf8')) : {};
const rows = fs.readFileSync(path.resolve(ROOT, arg('base')), 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(r => r.curve && r.target != null && Math.max(r.mapNo, r.unlock || 0) >= lo && Math.max(r.mapNo, r.unlock || 0) <= hi);
const big = k => ['elite', 'miniboss', 'boss', 'champion', 'subboss', 'finalboss'].includes(k);
const castle = (m, n, over) => { const nn = Object.assign({}, n, over); G.NODE_MAP_HINT.set(nn, m.id); return G.skirmishCastle(nn); };
const vars = [];
for (const r of rows) {
  const k = r.map + ':' + r.key, p = picks[k], win = p ? p.a : r.win; if (!(r.target - win > gap)) continue;
  const m = G.CONQUEST_MAPS.find(x => x.id === r.map), n0 = m.nodes.find(x => x.key === r.key), deck = p && p.deck ? p.deck : n0.deck;
  const n = Object.assign({}, n0); if (p) ['shieldOverride', 'hqHp'].forEach(f => { if (p[f] === undefined) return; if (p[f] === null) delete n[f]; else n[f] = p[f]; }); // a pick's own Shield / Health is where this round starts
  const S = G.BRAMBLE_SCALE, now = castle(m, n, {}), bare = Object.assign({}, n); delete bare.hqHp; const own = castle(m, bare, {}).hp;
  const skMax = Math.max(0, ...m.nodes.filter(x => (x.kind || 'skirmish') === 'skirmish' && x.deck && Object.keys(x.deck).length).map(x => castle(m, x, {}).hp));
  const floor = Math.ceil(Math.max(own * 0.55, big(r.kind) ? skMax : 1));
  const common = { map: r.map, key: r.key, code: r.code, target: r.target, lo: r.lo, hi: r.hi, start: win, deck };
  const shNow = now.shield, out = [], seen = new Set();
  const add = (hp, sh, why) => { const o = {}; if (hp != null) o.hqHp = Math.round(hp / S); if (sh != null) o.shieldOverride = Math.round(sh / S); const c = castle(m, n, o), key = c.hp + '/' + c.shield;
    if (seen.has(key) || (c.hp === now.hp && c.shield === now.shield) || (c.hp < floor && c.hp < now.hp) || c.hp > now.hp || c.shield > now.shield) return; seen.add(key); out.push(Object.assign({ id: r.code + '~hp' + out.length, why: `${why}: Health ${now.hp} -> ${c.hp}, Shield ${now.shield} -> ${c.shield} (floor ${floor})` }, common, { shieldOverride: o.shieldOverride != null ? o.shieldOverride : (n.shieldOverride != null ? n.shieldOverride : undefined), hqHp: o.hqHp != null ? o.hqHp : (n.hqHp != null ? n.hqHp : undefined) })); };
  if (shNow > 0) { add(null, Math.floor(shNow / 2), 'Shield half'); add(null, 0, 'Shield 0'); }
  [0.85, 0.7, 0.55].forEach(f => { const h = Math.max(floor, Math.round(now.hp * f)); add(h, null, `Health ${Math.round(f * 100)}%`); if (shNow > 0) { add(h, Math.floor(shNow / 2), `Health ${Math.round(f * 100)}% + Shield half`); add(h, 0, `Health ${Math.round(f * 100)}% + Shield 0`); } });
  vars.push(Object.assign({ id: r.code + '~hp-start', why: 'start' }, common, { shieldOverride: n.shieldOverride, hqHp: n.hqHp }), ...out);
  console.log(`${r.code.padEnd(8)} ${r.kind.padEnd(8)} win ${win} t ${+r.target.toFixed(1)}: Health ${now.hp} (own ${own}, floor ${floor}) Shield ${now.shield}: ${out.length} trials`);
}
fs.writeFileSync(path.resolve(ROOT, arg('out')), JSON.stringify({ about: 'GUESTDECK2 Shield / Health trials (tools/guestdeck2/hpvars.js)', variants: vars }) + '\n'); console.log(vars.length, 'variants ->', arg('out'));
