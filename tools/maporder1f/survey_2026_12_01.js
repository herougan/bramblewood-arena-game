#!/usr/bin/env node
// MAPORDER1-F step 2 (2026-12-01): the design check of the road fights of Maps 0-20 before any simulation tuning. For each fight: its code,
// kind, target, the --from road measure's win, the deck (size, different cards, leaders), cards off the map's list (canonical/map-pools.json:
// MAP + SPECIAL, a side map's SUBMAP too), the boss unit seen in an earlier fight of its map (BOSSLVL1 rule), an Enemy level override, the
// enemy level and the fight's fields. Reads the game through tools/lib_bramble.js (no copy of app logic).
//   node tools/maporder1f/survey_2026_12_01.js [--from=post1201a] [--json=out.json]
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..');
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = B.G, defs = B.CARD_DEFS_BASELINE;
const argv = process.argv.slice(2), opt = (k, d)=>{ const a = argv.find(x=> x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const rows = fs.readFileSync(path.join(ROOT, 'docs', 'balance', `skirmish-pass-${opt('from', 'post1201a')}.jsonl`), 'utf8').split('\n').filter(Boolean).map(l=> JSON.parse(l));
const POOLS = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'map-pools.json'), 'utf8')).maps || {}, NORM = require(path.join(ROOT, 'tools', 'lib_map_pools.js')).normalizeEntry;
const MAPS = G.CONQUEST_MAPS, out = [];
for(const r of rows){
  if(r.target == null || r.mapNo > 20) continue;
  const m = MAPS.find(x=> x.id === r.map), n = m.nodes.find(x=> x.key === r.key); G.NODE_MAP_HINT.set(n, m.id);
  const main = m.sub ? m.parent : m.id, e = NORM(POOLS[main] || {}), pool = new Set([...(e.cards || []), ...(e.special || []), ...(m.sub ? ((e.submaps || {})[m.id] || []) : [])]);
  let leaders = []; try{ leaders = G.skirmishLeadersOf(n, m.id) || []; }catch(err){}
  const deck = n.deck || {}, off = Object.keys(deck).filter(id=> !pool.has(id));
  let boss = null; try{ boss = G.bosslvl1Boss(n); }catch(err){}
  let earlierBoss = [];
  if(boss){ const fl = G.roadCurveFights(m); const i = fl.indexOf(n); fl.slice(0, i < 0 ? fl.length : i).forEach(x=>{ boss.ids.forEach(id=>{ if((x.deck || {})[id]) earlierBoss.push(x.key + ':' + id); }); }); }
  let lvl = null; try{ lvl = G.roadEnemyLevelExact(n); }catch(err){}
  let rules = {}; try{ rules = G.fightRules(m.id, n) || {}; }catch(err){}
  const fields = Object.entries(rules).filter(([k, v])=> v && v !== 'day' && typeof v !== 'object').map(([k, v])=> v === true ? k : k + '=' + v);
  out.push({code: r.code, map: r.map, key: r.key, kind: r.kind, name: r.name, win: r.win, target: r.target, gap: Math.round((r.win - r.target) * 10) / 10,
    size: Object.values(deck).reduce((a, b)=> a + b, 0), distinct: Object.keys(deck).length, leaders, showcase: n.showcase || null, off,
    boss: boss && {ids: boss.ids, level: boss.level}, earlierBoss, enemyLevel: n.enemyLevel != null && n.enemyLevel !== '' ? n.enemyLevel : null, level: lvl, fields, deck});
}
if(opt('json')) fs.writeFileSync(opt('json'), JSON.stringify(out, null, 1));
for(const x of out){ const flags = [];
  if(x.off.length) flags.push('OFF-LIST ' + x.off.join(','));
  if(x.earlierBoss.length) flags.push('BOSS-EARLIER ' + x.earlierBoss.join(','));
  if(x.enemyLevel != null) flags.push('ENEMYLVL ' + x.enemyLevel);
  if(/boss/.test(x.kind) && !x.leaders.length) flags.push('NO-LEADER');
  console.log(`${x.code.padEnd(7)} ${x.kind.padEnd(9)} ${String(x.win).padStart(5)} t${String(x.target).padStart(5)} gap ${String(x.gap).padStart(6)} lv ${x.level} n${x.size}/${x.distinct} L:${x.leaders.join('+') || '-'} ${flags.join(' | ')} [${x.fields.join(',')}]`); }
console.log(out.length, 'fights;', out.filter(x=> x.off.length).length, 'with off-list cards;', out.filter(x=> x.earlierBoss.length).length, 'boss fights whose boss unit is in an earlier fight;', out.filter(x=> x.enemyLevel != null).length, 'with an Enemy level override');
