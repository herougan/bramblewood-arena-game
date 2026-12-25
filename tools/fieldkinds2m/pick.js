#!/usr/bin/env node
// 2026-12-18 (package FIELDKINDS2-M): the revised placement, fight by fight, from the measures (Map reference, 400 games a fight):
//   Maps 0-20 (owner-tuned): a fight keeps the proposal's list (v1) unless it takes the fight out of band on a seed where it was in band, or
//     leaves it out of band (mean of the seeds) further from target by over a point; otherwise none there (the brief: "anything pushing a 0-20 fight out of band is dropped").
//   Maps 21-40: a fight in band before (seed A) keeps v1 if v1 keeps it in band on both seeds, else none; a fight out of band takes, of none, v1 and the
//     trial menus (r1..rN, seed A only: tune on 7300), the list nearest its target; within PREFER points of the nearest, the most map-true
//     (v1 first, then both-sides lists, then one entry, then two). Accepted on seed B by the re-measure (docs/evaluation-protocol.md section 4).
// Writes the placement (per map: the list most of its fights carry, byFight for the rest, a reason) to --out.
// --palette=<file>: per Map 21-40 the ids its fights may use (a list outside it is not an option) and the map's reason.
// --gentle=<EVAL2 line json> --fave=<placement>:<faveTagA>,<faveTagB>[;...] (variant B, 2026-12-18 review: "walls for decks built for fun"): a list with a
//   one-sided kind is an option only where the Fave set, measured with that very list on that fight (mean of the seeds), ends within GENTLE points of its line.
//   node tools/fieldkinds2m/pick.js --before=a,b --v1=a,b --v1-placement=<file> --trials=<tag>:<placement>,... [--palette=<file>] --out=<file>
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), DIR = path.join(ROOT, 'docs', 'balance');
const arg = k => { const a = process.argv.find(x => x.startsWith(k + '=')); return a ? a.slice(k.length + 1) : null; };
const read = tag => { const by = {}; fs.readFileSync(path.join(DIR, `skirmish-pass-${tag}.jsonl`), 'utf8').split('\n').filter(Boolean).forEach(l => { const r = JSON.parse(l); by[r.map + ':' + r.key] = r; }); return by; };
const listsOf = f => Object.fromEntries(JSON.parse(fs.readFileSync(f, 'utf8')).maps.map(m => [m.id, m.fieldKinds || []]));
const PREFER = 3, ONE_SIDED = /^(home|away)/;
const PAL = arg('--palette') ? JSON.parse(fs.readFileSync(arg('--palette'), 'utf8')).maps : {}, inPal = (n, l) => !PAL[n] || l.every(x => PAL[n].palette.includes(x));
const LISTED = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/map-fields.json'), 'utf8')).maps; // challenge fights (m2-c1, m3-c1) are not in the file: they get none
const fightLists = f => Object.fromEntries(JSON.parse(fs.readFileSync(f, 'utf8')).maps.map(m => [m.id, Object.fromEntries(Object.keys((LISTED[m.id] || { fights: {} }).fights).map(k => [k, (m.byFight || {})[k] || m.fieldKinds || []]))]));
// a trial's list per fight (its byFight over its map's list; 2026-12-18: the one-fight trials f1..f3 set only 28-4 / 30-4)
const trials = (arg('--trials') || '').split(',').filter(Boolean).map(x => { const [tag, file] = x.split(':'); return { name: tag, rows: read(tag), lists: fightLists(file) }; });
const GENTLE = 10, LINE = arg('--gentle') ? Object.fromEntries(JSON.parse(fs.readFileSync(arg('--gentle'), 'utf8')).fights.map(f => [f.map + ':' + f.code, f.target])) : null;
const FAVE = (arg('--fave') || '').split(';').filter(Boolean).map(x => { const [file, t] = x.split(':'); return { lists: fightLists(file), sets: t.split(',').map(read) }; });
const gentleOk = (r, k, l) => !LINE || !l.some(x => ONE_SIDED.test(x)) || FAVE.some(F => { const fl = (F.lists[r.map] || {})[r.key], w = F.sets.map(s => s[k] && s[k].win);
  return fl && JSON.stringify(fl) === JSON.stringify(l) && w.every(x => x != null) && Math.abs(w.reduce((a, b) => a + b, 0) / w.length - LINE[r.map + ':' + r.code]) <= GENTLE; });
const [BA, BB] = arg('--before').split(',').map(read), [VA, VB] = arg('--v1').split(',').map(read), V1 = listsOf(arg('--v1-placement'));

const at = r => Math.max(r.mapNo, r.unlock || 0), road = r => r.target != null && !r.endless && !['mtut', 'mm', 'muc'].includes(r.map) && r.curve !== false && at(r) <= 40 && !r.side;
const rank = (name, l) => name === 'none' ? 0 : name === 'v1' ? 1 : !l.some(x => ONE_SIDED.test(x)) ? 2 : l.length === 1 ? 3 : 4;
const pick = {}, log = [];
Object.entries(BA).filter(([, r]) => road(r) && LISTED[r.map] && LISTED[r.map].fights[r.key]).forEach(([k, r]) => {
  const inb = w => w != null && r.lo <= w && w <= r.hi, gap = w => Math.abs(w - r.target), v1 = V1[r.map] || [], n = at(r);
  let ch = 'none', list = [];
  if (n <= 20) {
    const mb = (BA[k].win + BB[k].win) / 2, mv = (VA[k].win + VB[k].win) / 2;
    const pushedOut = [[BA, VA], [BB, VB]].some(([b, v]) => inb(b[k].win) && !inb(v[k].win)), worse = !inb(mv) && gap(mv) > gap(mb) + 1;
    if (v1.length && gentleOk(r, k, v1) && !pushedOut && !worse) { ch = 'v1'; list = v1; }
    log.push([n, r.code, ch, Math.round(mb * 10) / 10, Math.round(mv * 10) / 10]);
  } else if (inb(BA[k].win)) {
    if (v1.length && inPal(n, v1) && gentleOk(r, k, v1) && inb(VA[k].win) && inb(VB[k].win)) { ch = 'v1'; list = v1; }
  } else {
    const opts = [{ name: 'none', l: [], w: BA[k].win }, { name: 'v1', l: v1, w: VA[k].win }].concat(trials.filter(t => t.rows[k]).map(t => ({ name: t.name, l: (t.lists[r.map] || {})[r.key] || [], w: t.rows[k].win })))
      .filter(o => o.name === 'none' || (o.l.length && inPal(n, o.l) && gentleOk(r, k, o.l)));
    const best = Math.min(...opts.map(o => gap(o.w))), near = opts.filter(o => gap(o.w) <= best + PREFER).sort((a, b) => rank(a.name, a.l) - rank(b.name, b.l) || gap(a.w) - gap(b.w));
    ch = near[0].name; list = near[0].l;
  }
  (pick[r.map] = pick[r.map] || { map: n, id: r.map, name: r.mapName, fights: {} }).fights[r.key] = { list, from: ch };
});
const maps = Object.values(pick).sort((a, b) => a.map - b.map).map(M => {
  const key = l => JSON.stringify(l), cnt = {}; Object.values(M.fights).forEach(f => { cnt[key(f.list)] = (cnt[key(f.list)] || 0) + 1; });
  const main = JSON.parse(Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || (b !== '[]') - (a !== '[]'))[0]);
  const byFight = Object.fromEntries(Object.entries(M.fights).filter(([, f]) => key(f.list) !== key(main)).map(([k, f]) => [k, f.list]));
  const ids = [...new Set(Object.values(M.fights).flatMap(f => f.list))];
  return { map: M.map, id: M.id, name: M.name, fieldKinds: main, fights: 'all', byFight, palette: ids, from: Object.fromEntries(Object.entries(M.fights).map(([k, f]) => [k, f.from])), reason: PAL[M.map] ? PAL[M.map].reason : '' };
});
const out = arg('--out'); if (out) fs.writeFileSync(out, JSON.stringify({ _meta: { about: 'FIELDKINDS2-M revised placement (tools/fieldkinds2m/pick.js header): per map the list most fights carry (fieldKinds), byFight for the rest; from = which measured option each fight took (none, v1 = the FIELDKINDS1 proposal, r1..r6 = the trial menus in trials/).', schema: '{maps:[{map, id, name, fieldKinds, fights:"all", byFight:{nodeKey:[ids]}, palette, from, reason}]}' }, maps }, null, 1) + '\n');
maps.forEach(m => console.log(`${String(m.map).padStart(2)} ${m.name.padEnd(22).slice(0, 22)} ${JSON.stringify(m.fieldKinds)} ${Object.keys(m.byFight).length ? JSON.stringify(m.byFight) : ''} | ${Object.entries(m.from).map(([k, f]) => k + ':' + f).join(' ')}`));
