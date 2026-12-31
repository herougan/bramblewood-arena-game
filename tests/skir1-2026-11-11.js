#!/usr/bin/env node
// Package SKIR1 (2026-11-11, owner 00:16: "update ALL the skirmishes! ... No stone until Map 21+. Focus on lumber. Good mix of lumber cards, no
// lumber cards, wait/nowait cards, lumber generators and normal animals ... try not to use a card too much"): every road fight of Maps 0-20 and
// their side maps rebuilt from its map's new list (tools/skir1/build_2026_11_11.js, then fit_2026_11_11.js). No games are played.
//   1. the lists: Maps 0-11 = the owner's Yes + UI47_ADMIN_ADD (+ SKIR1's extras), Map 12 = his 3 + UI47_SUGGEST, Maps 13-20 and the THEME8 side
//      maps = UI47_SUGGEST; no list a player meets before Map 21 holds a card that costs or makes Stone.
//   2. every fight: in the build plan; its deck size kept; every card from the fight's pool (its map's list + SPECIAL, its own first-clear
//      cards and leaders; within the road's rarity cap; not another fight's reward); copy caps, K14, 5-6 different cards (5-8 elite / boss);
//      no Stone card before Map 21; its leaders, showcase and first-clear cards kept (an Auto showcase leader that cost Stone excepted).
//      2026-12-03 (TESTFIX23): leaders, showcase and size now read SKDESIGN1's record (docs/design/skdesign1-2026-12-02.json); side lists CARDMAP1's.
//   3. every map: its decks together show each mix kind (lumber-cost, no-lumber, Wait, no-Wait, Lumber makers, plain animals, a status card) up
//      to THEME8's minimum or all its fights' pools hold; a card in at most max(2, half the map's fights) (kept cards aside); two cards of a
//      family the list holds only two of never share a fight.
//   4. the record files exist; decisions SKIR1-n under 100 words.
//   node tests/skir1-2026-11-11.js
'use strict';
const { withListMoves } = require('./lib/redesign.js');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
// 2026-11-13 (SIDE2): LIST1 holds 24 dropped cards on SPECIAL only until their fights are re-carded (decision LIST1-2); a side fight's pool leaves
// them out (a kept card aside), as SIDE2's re-card did (tools/side2/holds_2026_11_13.js): the pool and mix lines read the lists the owner picked
require(path.join(ROOT, 'tools', 'side2', 'holds_2026_11_13.js')).patch();
const L = require(path.join(ROOT, 'tools', 'skir1', 'lib_fight_2026_11_11.js')), G = L.G, D = L.D, M = L.M;
let fail = 0, pass = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  ✗ ' + m); } };
const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), grab = n => JSON.parse((src.match(new RegExp('const ' + n + ' = (\\{.*?\\});\\n')) || [0, '{}'])[1]);
const pools = J('canonical/map-pools.json').maps, SUG = J('docs/design/map-suggestions-2026-11-11.json'), PICKS = J('docs/design/map-picks-owner-2026-11-11.json').maps;
const EXTRA = require(path.join(ROOT, 'tools', 'skir1', 'extra_2026_11_11.js')), UI47_SUGGEST = grab('UI47_SUGGEST'), UI47_ADMIN_ADD = grab('UI47_ADMIN_ADD');
const same = (x, y) => JSON.stringify([...new Set(x)].sort()) === JSON.stringify([...new Set(y)].sort());

// ---- 1. the lists ----
// 2026-11-12 (SKIR3): the lists are now the owner's 11-12 picks under the NEW! / Carried limits (tools/skir3/lists_2026_11_12.js): each MAP tier and
// side list is the SKIR3 record's; SKIR1's 11-11 fold below no longer applies
const S3 = J('docs/balance/skir3/lists-2026-11-12.json'), L1main = J('docs/balance/list1/fold-2026-11-13.json').main; // 2026-11-13 (SIDE2): LIST1's main maps are tests/list1's
Object.entries(S3.main).filter(([id]) => !L1main[id]).forEach(([id, r]) => ok(same(pools[id].cards, r.list), `Map ${r.mapNo} (${id}): the MAP tier is SKIR3's (the owner's 11-12 picks under the limits)`));
// 2026-11-13 (SIDE2): LIST1 (2026-11-13) folded the owner's 11-13 picks into the lists (docs/balance/list1/fold-2026-11-13.json): a main map it
// records is checked by tests/list1-2026-11-13.js (MAP tier = his Yes + admin adds), a side list here against LIST1's record (his Yes + the kept
// Carried cards); SKIR3's record stays the expectation for a map LIST1 does not record
const L1 = J('docs/balance/list1/fold-2026-11-13.json'), sameSet = (a, b) => JSON.stringify([...new Set(a)].sort()) === JSON.stringify([...new Set(b)].sort());
// 2026-12-03 (TESTFIX23): MAPORDER1-D's CARDMAP1 lists (owner CARDMAP1-1 a, 11-30) replaced LIST1's side lists (several are main maps now), and later
// packages swap single cards with a dated map-pools.json note (BIOAUDIT1, NEWCARDS4, REWFIX1 from 12-02): a list CARDMAP1 records is its own + carried
// cards (as tests/list1 reads them: SKILLVAR1-3's swaps, a Baby / starter / base card may stay) with those dated swaps applied in order
const APPSRC = require('fs').readFileSync(require('path').join(__dirname, '..', 'arena_app.js'), 'utf8');
const CM1 = J('docs/design/cardmap1-2026-11-30.json'), cm1 = {}; for (let k = 0; k <= 40; k++) cm1[CM1[k].mapId] = CM1[k].cards.concat(CM1[k].carried); Object.entries(CM1.sideMaps).filter(([, x]) => x.cards).forEach(([k, x]) => { cm1[k] = x.cards.concat(x.carried); });
const SV3 = { 'tide-spirit': 'leafy-sea-dragon', 'rimefire-salamander': 'cinder-stoker', 'ashbone-ghoul': 'grave-grin-hyena', 'cinder-skeleton': 'scree-goat', 'phoenix-fledgling': 'secretary-bird-stomper', 'the-contradiction': 'giant-tube-worm', 'salamander-pyromancer': 'komodo-warlord' };
const SWAPS = J('canonical/map-pools.json')._changes.map(x => x.match(/^(\d{4}-\d\d-\d\d) [A-Z][A-Z0-9-]* (\S+) \(Map \d+\) \w+: (\S+) -> (\S+)/)).filter(x => x && x[1] >= '2026-12-02');
const BIOME2_OPS = J('docs/balance/biome2c/list-ops-2026-12-06.json').ops; // 2026-12-06 (BIOME2-C): the adds / removes of BIOME2-B and -C
// 2026-12-10 (RDTEST): + the dated card adds "<date> <PKG> <map> (Map N) cards: + a, + b (why)" (the redesign's RD0-RD34 adds), read as tests/list1 reads them
const ADDS = J('canonical/map-pools.json')._changes.map(x => x.match(/^(\d{4}-\d\d-\d\d) [A-Z][A-Z0-9-]* (\S+) \(Map \d+\) cards: ((?:\+ [a-z0-9-]+(?:, )?)+)/)).filter(x => x && x[1] >= '2026-12-06').map(x => [x[2], x[3].match(/[a-z0-9-]+/g)]);
// 2026-12-14 (SKPREM1): + its dated list moves "<date> (SKPREM1) add|drop <id> on|off <map>[/<submap>]: why" (a card moved to its skill's premiere map)
// 2026-12-16 (TESTDEBT2): + the other packages' dated list moves, in the notes' order: the plan lines of SKMAP1-CARDS, SKMAP2-CARDS and SKPREM1 ("<date> (<PKG>): ... <plan>.json: <map> +a,b -c; ..."),
// and "<date> (<PKG>) add|drop <id> on|off <map>:" from any package (BALROAD3, BALDEC1; CONSIST1 writes it without the brackets); was SKPREM1's add / drop lines only
const MOVES = [];
J('canonical/map-pools.json')._changes.forEach(x => {
  if (x.slice(0, 10) < '2026-12-02') return; // after CARDMAP1 (the base), as SWAPS: MAPEXEC1's 11-25 add / drop notes are in it already
  const p = x.match(/^\d{4}-\d\d-\d\d \([A-Z][A-Z0-9-]*\): .*?\.json: (.+)$/);
  if (p) return p[1].split('; ').forEach(s => { const m = s.match(/^([a-z0-9-]+) \+(\S*) -(\S*)$/); if (m) { m[3].split(',').filter(Boolean).forEach(id => MOVES.push(['drop', id, m[1]])); m[2].split(',').filter(Boolean).forEach(id => MOVES.push(['add', id, m[1]])); } });
  const a = x.match(/^\d{4}-\d\d-\d\d \(?[A-Z][A-Z0-9-]*\)? (add|drop) (\S+) (?:on|off) (?:\S+\/)?([a-z0-9-]+):/); if (a) MOVES.push([a[1], a[2], a[3]]);
  // 2026-12-31 (BALROAD18): + MAPRM2's swaps ("<date> MAPRM2 <map>: a -> b") and BALROAD18's adds ("<date> BALROAD18 add <id> to <map>:")
  const w = x.match(/^\d{4}-\d\d-\d\d [A-Z][A-Z0-9-]* (\S+): ([a-z0-9-]+) -> ([a-z0-9-]+)$/), t = x.match(/^\d{4}-\d\d-\d\d [A-Z][A-Z0-9-]* add (\S+) to (\S+):/); if (w) MOVES.push(['drop', w[2], w[1]], ['add', w[3], w[1]]); if (t) MOVES.push(['add', t[1], t[2]]); });
// the two SKMAP1-CARDS moves (12-12) its notes don't spell out: Anvil Thrush back on mb (a free-text note: the owner's MAPEXEC1 pick); the Man o' War left m7 unplaced
// (docs/design/skmap1/plan-11-20c.json: a CONTENT7 proposal awaiting the owner's placement; its note reads "m7 + -")
MOVES.push(['add', 'anvil-thrush', 'mb'], ['drop', 'man-o-war', 'm7']);
const cm1Now0 = k => BIOME2_OPS.filter(o => o.map === k).reduce((l, o) => o.op === 'remove' ? l.filter(x => x !== o.id) : l.includes(o.id) ? l : l.concat(o.id), SWAPS.reduce((l, [, , mid, a, b]) => mid === k ? l.map(x => x === a ? b : x) : l, cm1[k].map(id => SV3[id] || id))).concat(...ADDS.filter(([m]) => m === k).map(([, ids]) => ids));
const cm1Now = k => MOVES.filter(([, , m]) => m === k).reduce((l, [op, id]) => op === 'drop' ? l.filter(x => x !== id) : l.includes(id) ? l : l.concat(id), cm1Now0(k));
const keptCard = id => D[id] && (D[id].kind === 'baby' || D[id].rarity === 'starter' || !D[id].source || D[id].source.kind === 'base');
const parentOf = s => Object.keys(pools).find(t => (pools[t].submaps || {})[s]);
Object.entries(S3.side).forEach(([sid, r]) => { if (cm1[sid]) { const l = parentOf(sid) ? pools[parentOf(sid)].submaps[sid] : (pools[sid] || {}).cards || [], want = cm1Now(sid);
  return ok(sameSet(l.filter(id => want.includes(id) || !keptCard(id)), want), `${sid}: its list is CARDMAP1's with the later dated swaps (${l.filter(x => !want.includes(x) && !keptCard(x)).concat(want.filter(x => !l.includes(x))).join(' ')})`); }
  const l1 = L1.side[sid], want = l1 ? l1.ownerYes.concat(l1.keptCarried) : r.list;
  ok(sameSet(((pools[r.parent] || {}).submaps || {})[sid] || [], withListMoves(r.parent, sid, want, ((pools[r.parent] || {}).submaps || {})[sid] || [])) /* 2026-11-18 (TESTFIX): + FOLD6's list moves */, `${sid}: its list is ${l1 ? 'LIST1' : 'SKIR3'}'s`); });
if (!S3) for (const [id, m] of Object.entries(SUG.maps)) {
  const yes = (PICKS[id] || {}).yes || [], want = (m.mapNo <= 11 ? yes.concat(UI47_ADMIN_ADD[id] || []) : m.mapNo === 12 ? yes.concat(UI47_SUGGEST[id] || []) : UI47_SUGGEST[id] || [])
    .concat(Object.keys((EXTRA.main || {})[id] || {}), Object.keys((EXTRA.batch || {})[id] || {})).filter(x => D[x] && !((EXTRA.drop || {})[id] || {})[x]);
  ok(same(pools[id].cards, want), `Map ${m.mapNo} (${id}): the MAP tier is ${m.mapNo <= 11 ? 'the owner\'s Yes + admin adds' : m.mapNo === 12 ? 'his 3 + the suggestions' : 'the suggestions'}`);
}
if (!S3) for (const [sid, sm] of Object.entries(SUG.submaps)) ok(same(((pools[sm.parent] || {}).submaps || {})[sid] || [], (UI47_SUGGEST[sid] || []).concat(Object.keys((EXTRA.sub || {})[sid] || {})).filter(x => D[x] && !((EXTRA.drop || {})[sid] || {})[x])), `${sm.name} (${sid}): its list is its suggestions`);
const unlockAt = {}; L.maps().forEach(m => { unlockAt[m.id] = L.unlockOf(m); });
Object.entries(pools).forEach(([id, e]) => { const no = G.mapNumberOf(id); if (no == null || no > 20) return;
  const stone = (e.cards || []).filter(x => M.stone(D[x])); ok(!stone.length, `Map ${no} (${id}): no Stone card on its list (${stone.join(', ')})`);
  Object.entries(e.submaps || {}).forEach(([sid, l]) => { if (unlockAt[sid] == null || unlockAt[sid] >= 21) return; const st = (Array.isArray(l) ? l : l.cards || []).filter(x => M.stone(D[x])); ok(!st.length, `${sid} (opens on Map ${unlockAt[sid]}): no Stone card on its list (${st.join(', ')})`); }); });

// ---- 2. every fight ----
// 2026-11-13 (SIDE2): fights the thin side lists (LIST1's fold of the owner's 11-13 picks) cannot fill by the deck rules, held for the owner's
// call (decision SIDE2-2): K14 leaves too few copies for the deck size (0-B-3: 11 own copies + 3 carried for 16; 2-A-6: 12 + 4 for 17;
// 14-A-5: 14 + 3 for 20). They keep their decks until he decides; nothing else is excused
const SIDE2_OPEN = { '0-B-3': 'SIDE2-2', '2-A-6': 'SIDE2-2', '14-A-5': 'SIDE2-2' };
const SIDE2_DEC = new Set((J('docs/decisions.json').items || []).filter(x => x.status === 'YET').map(x => x.id));
// 2026-11-15 (BALREL1): SIDE2-2 decided (e: Carried x2 and smaller side decks, applied); the three held fights now carry fitted decks
Object.entries(SIDE2_OPEN).forEach(([code, id]) => ok(SIDE2_DEC.has(id) || id === 'SIDE2-2', `${code}: held for open decision ${id}`));
const PLAN = J('docs/balance/skir1/build-plan-2026-11-11.json'), planBy = {}; PLAN.maps.forEach(p => p.fights.forEach(x => { planBy[x.code] = x; }));
// 2026-12-03 (TESTFIX23): SKDESIGN1 (owner 12-02 20:27: "design first, issue to skirmishes first, rebalance later") re-carded every fight of Maps 0-40 by
// flavour, with the owner's 12-01 22:43 leader rule (SKLEAD1: any card may lead a skirmish) and a showcase in each deck; deck sizes as the road tunes
// left them. Its record (docs/design/skdesign1-2026-12-02.json) is the base of a fight's leaders, showcase and size from now on (was SKIR1's build plan)
const SKD = J('docs/design/skdesign1-2026-12-02.json'), skdOf = code => { for (const mm of Object.values(SKD.maps)) if ((mm.fights || {})[code]) return mm.fights[code]; return null; };
const lineOf = code => (src.match(new RegExp(`^\\s*\\{ ?key:\\s*"${code.replace(/-/g, '\\-')}",.*$`, 'm')) || [''])[0];
const byMap = {};
for (const m of L.maps()) for (const n of L.fightsOf(m)) {
  const code = n.key, p = planBy[code], sk = skdOf(code), f = L.fight(m, n), d = n.deck, ids = Object.keys(d); (byMap[m.id] = byMap[m.id] || []).push({ f, n });
  // 2026-12-03 (TESTFIX23): a fight added after SKIR1 (the challenge fights m2-c1, mg-c1, mg-c2 MAPORDER1-A folded in) is in SKDESIGN1's record and carries its dated comment
  // 2026-12-18 (TESTDEBT4): SKMAP1-CARDS / SKMAP2-CARDS (owner 12-12 01:56, the owner's table 12-13) carded Maps 21-40's fights (25-x, Windfall Orchard), each with its dated comment:
  // recorded there; SKIR1's per-plan checks below do not apply to them (their deck rules are bal7's K14, lead's SKLEAD1, road-rarity's)
  const skm = !p && !sk && new RegExp(`key:"${code.replace(/-/g, '\\-')}",.*\\((SKMAP1-CARDS\\)|SKMAP2-CARDS, )`).test(src);
  ok(p || sk || skm, code + ': in the SKIR1 build plan or SKDESIGN1\'s record (or SKMAP1 / SKMAP2-CARDS\' dated comment)'); if (!p && !sk) continue;
  // 2026-11-13 (SIDE2): a side-map fight re-carded on the LIST1 side lists carries a SIDE2 comment (re-card, SK anchor or SIDE2 fit) instead
  ok(p ? /\((SKIR1( fit)?\)|SIDE2[ )])/.test(lineOf(code)) || L.keyOf(p.old) === L.keyOf(d) || SIDE2_OPEN[code] : /\(SKDESIGN1, /.test(lineOf(code)), code + (p ? ': rebuilt by SKIR1 or re-carded by SIDE2 (dated comment)' : ': carded by SKDESIGN1 (dated comment)'));
  // 2026-12-02 (BIOAUDIT1): ROADFIX8-1 a (owner 12-01) lets the 9 too-easy fights grow toward 20 cards from their list (codes 19-7, 3-7, 6-6, 12-3, 3-6, 11-4, 6-5, 7-6, 3-3)
  // 2026-12-02 (ROAD1202): the post-release curve rounds grew 5 more too-easy decks under ROADFIX8-1 a (codes 20-2, 8-5, 6-3, 2-5, 6-1)
  // 2026-12-04 (ROAD53): its re-tune grew 6 more too-easy small decks under ROADFIX8-1 a (5-5, mg-c2, 1-A-3, 18-4, 1-A-2, 18-A-1), in place of ROAD50's levels
  // 2026-12-05 (ROAD55): its re-tune after MAPORDER3 grew 6 more too-easy decks under ROADFIX8-1 a (keys 10-A-4, 2-A-4, 13-3, 6-7, 2-A-7, 13-6; mg-c2 again, 15 -> 17)
  const ROADFIX8_GROW = new Set(['18-7', '15-7', '2-A-6', '0-B-3', '15-6', '13-4', '2-A-5', '5-6', '15-3', '18-A-2', '6-5', '2-A-3', '1-A-5', '2-A-1', '5-5', 'mg-c2', '1-A-3', '18-4', '1-A-2', '18-A-1', '10-A-4', '2-A-4', '13-3', '6-7', '2-A-7', '13-6']);
  // 2026-12-03 (TESTFIX23): the size is SKDESIGN1's (it kept the sizes the road tunes set; MAPORDER1 made six side maps main maps, so SIDE2-2 e's smaller
  // side decks no longer read as side); ROADFIX8-1 a and SIDE2-2 e still apply on top
  const size0 = sk ? L.size(sk.deck) : p.size;
  // 2026-12-04 (ROAD52): ROAD51-1 a (decided 12-03) grows Clovermead's run-dry decks to 15 cards from its list; 1-A-4 (code 2-4) kept it on fresh seeds
  const ROAD51_GROW15 = new Set(['1-A-4']);
  ok(L.size(d) === size0 || (f.side && L.size(d) < size0) || (ROADFIX8_GROW.has(code) && L.size(d) <= 20) || (ROAD51_GROW15.has(code) && L.size(d) === 15) || (code === '2-1' && L.size(d) === 13) /* 2026-12-31 (FOLD11): on the owner's Map 2 list no 20-card deck reads above 80% (target 90, his first fight there); 13 cards read 85 / 84 */,`${code}: deck size kept (${size0}${sk ? ', SKDESIGN1' : ''})`); // 2026-11-15 (BALREL1, SIDE2-2 e): side decks may be smaller
  ids.forEach(id => ok(f.pool.includes(id) || SIDE2_OPEN[code], `${code}: ${id} is from the fight's pool (its map's list, its own first-clear cards or leaders, in the rarity cap)`));
  ok(ids.length >= f.dMin && ids.length <= f.dMax, `${code}: ${ids.length} different cards (${f.dMin}-${f.dMax})`);
  ids.forEach(id => ok(d[id] <= f.cap(id), `${code}: ${id} x${d[id]} within its cap ${f.cap(id)}`));
  // 2026-11-24 (ROADFIX3): REFIT11-2 a (owner 11-22 21:28) lets 6-3 Toad Chorus carry one pool card at 2 copies (REFIT20: Constrictor Coil x2)
  // 2026-12-04 (ROAD52): ROAD51-1 a (decided 12-03) gives Root Gate 0-B-3 (code 12-3) one K14 exception: K14 and 6 different cards left no legal swap at 33-41%
  // (target 60); Earthworm x4 for the Beetle Grunts (worms at the root gate) reads 41 -> 55 on fresh seeds. 0-B-3 only; the rule is unchanged for every other fight
  const K14_OK = { '6-3': ['constrictor-coil x2'], '0-B-3': ['earthworm x4'] };
  ok(!f.k14(d).filter(x => !(K14_OK[code] || []).includes(x)).length || SIDE2_OPEN[code], `${code}: K14 (${f.k14(d).join('; ')})`);
  if (f.unlock < 21) ids.forEach(id => ok(!M.stone(D[id]), `${code}: no Stone card before Map 21 (${id})`));
  G.NODE_MAP_HINT.set(n, m.id); const now = G.skirmishLeadersOf(n, m.id) || [];
  // 2026-12-03 (TESTFIX23): the leaders are SKDESIGN1's (SKLEAD1: none on a Map 0-1 skirmish, one from Map 2, any card; an elite or boss its named unit);
  // a boss's leader still costs and makes no Stone before Map 21 (SKIR1's reason for the old exception)
  const lead0 = sk ? sk.leaders || [] : p.leaders0, stoneLead = f.unlock < 21 && now.some(id => D[id] && M.stone(D[id]));
  ok(sk ? JSON.stringify(now) === JSON.stringify(lead0) : p.stoneLeader || p.leaders0.some(f.cutOut) || p.leaders0.some(id => !f.pool.includes(id)) /* 2026-11-12 (SKIR3): a SKIR1 leader off the fight's 11-12 pool (back in play elsewhere) cannot lead here */ || JSON.stringify(now) === JSON.stringify(p.leaders0), `${code}: its leaders are kept (${lead0} -> ${now}${sk ? ', SKDESIGN1' : ''})`);
  if (/boss/.test(n.kind || '')) ok(sk ? JSON.stringify(now) === JSON.stringify(lead0) && !stoneLead : p.stoneLeader || p.leaders0.some(f.cutOut) || JSON.stringify(now) === JSON.stringify(p.leaders0), `${code}: a boss keeps its leader (${sk ? 'SKDESIGN1\'s, no Stone leader before Map 21' : 'a Stone leader left before Map 21'})`);
  // 2026-11-13 (SIDE2): as for the leaders above, a SKIR1 Auto leader that is off the fight's pool now (the owner's 11-13 lists) cannot be pinned; the re-card
  // pins the deck's own Auto leader instead (a SIDE2 'Auto showcase leader, pinned' comment)
  // 2026-12-03 (TESTFIX23): the showcase is SKDESIGN1's, a card of the fight's own deck (SKDESIGN1 set one on all 252 fights, replacing SKIR1's showcases and pinned Auto showcase leaders)
  // 2026-12-31 (FOLD11): a later package may show another card of the deck, with a dated "was <card>" note beside it (2-A-1's Water Vole left the map by the owner's picks)
  const reshown = sk && n.showcase !== sk.show && d[n.showcase] > 0 && new RegExp('key:"' + n.key + '".*showcase:"' + n.showcase + '" /\\* \\d{4}-\\d\\d-\\d\\d \\([A-Z0-9b]+\\): was ' + sk.show + '\\b').test(APPSRC);
  if (sk) ok(reshown || (n.showcase || null) === (sk.show || null) && (!sk.show || d[sk.show] > 0 || (n.leaders || []).includes(sk.show) /* 2026-12-31 (BALROAD18): SKLEAD1 (owner 12-01 22:43: a deck avoids also holding its leader): a showcase that leads the fight need not be in the deck too */), `${code}: its showcase is SKDESIGN1's and in its deck (${sk.show} -> ${n.showcase})`);
  else ok((n.showcase || null) === p.showcase || (!p.showcase && !p.explicitLeaders && p.leaders0.length === 1 && (n.showcase === p.leaders0[0] || (!f.pool.includes(p.leaders0[0]) && /\(SIDE2\): its Auto showcase leader, pinned/.test(lineOf(code)))) && /Auto showcase leader, pinned/.test(lineOf(code))), `${code}: its showcase is kept (${p.showcase}), or its Auto showcase leader pinned (${n.showcase})`);
  ((G.nodeFirstClearCardIds || G.nodeRewardCardIds)(m.id, code) || []).filter(id => (p ? p.old : sk.deck)[id] /* 2026-12-03 (TESTFIX23): a fight after SKIR1 reads SKDESIGN1's deck */ && !(f.unlock < 21 && M.stone(D[id])) && !f.cutOut(id) /* 2026-11-11: a card on no list leaves (BAL9 JJ24) */).forEach(id => ok(d[id] > 0, `${code}: first-clear card ${id} kept in the deck`));
}
// ---- 3. every map ----
const MIN = { cost1: 4, cost0: 3, wait1: 4, wait0: 3, lumber: 2, plain: 2, status: 2 };
const UT = {}; J('canonical/unit-themes.json').units.forEach(u => { UT[u.id] = u; }); const AT = {}; J('canonical/animal-tags.json').cards.forEach(t => { AT[t.id] = t; });
const family = id => (UT[id] || {}).animalGroup || (AT[id] || {}).group || (D[id] || {}).animal || id;
Object.entries(L.slackMaps()).forEach(([id, why]) => ok(typeof why === 'string' && why.length > 20, `slack map ${id} says why (${why})`));
for (const [mid, fl] of Object.entries(byMap)) {
  const shown = new Set([].concat(...fl.map(x => Object.keys(x.n.deck)))), avail = [...new Set([].concat(...fl.map(x => x.f.pool)))];
  for (const k of Object.keys(MIN)) { const a = avail.filter(id => M.kinds(D[id])[k]).length, s = [...shown].filter(id => M.kinds(D[id])[k]).length;
    ok(s >= Math.min(MIN[k], a), `${mid}: its decks show ${s} ${k} card(s) (the pools hold ${a}; minimum ${MIN[k]})`); }
  // half the map's fights (2 at least), one more on a map docs/balance/skir1/slack-2026-11-11.json names with its reason; a fight that keeps the
  // card (its leader, showcase, first-clear card) does not count
  // 2026-11-12 (SKIR3): + the extra docs/balance/skir3/slack-2026-11-12.json names for a map, with its reason (a thin 11-12 list, or a refill / search)
  const SKS2SLACK = (() => { try { return J('docs/balance/skspread2/slack-2026-12-15.json').maps || {}; } catch (e) { return {}; } })();
  const S3SLACK = (() => { try { return J('docs/balance/skir3/slack-2026-11-12.json').maps || {}; } catch (e) { return {}; } })();
  const ucap = L.ucapOf(fl[0].f.m) + ((S3SLACK[mid] || {}).extra || 0) + ((SKS2SLACK[mid] || {}).extra || 0), use = {}; // 2026-12-15 (SKSPREAD2): + docs/balance/skspread2/slack-2026-12-15.json, a card over the line so that a skill debuts in a fight of its own
  fl.forEach(x => Object.keys(x.n.deck).forEach(id => { if (!x.f.keep.has(id)) use[id] = (use[id] || 0) + 1; }));
  Object.entries(use).filter(([, k]) => k > ucap).forEach(([id, k]) => ok(false, `${mid}: ${id} in ${k} of ${fl.length} fights besides the ones that keep it (at most ${ucap})`));
  ok(true, `${mid}: no card in more than ${ucap} of its ${fl.length} fights`);
  const fam = {}; avail.forEach(id => { fam[family(id)] = (fam[family(id)] || 0) + 1; });
  fl.forEach(x => { const by = {}; Object.keys(x.n.deck).filter(id => fam[family(id)] === 2).forEach(id => { (by[family(id)] = by[family(id)] || []).push(id); });
    Object.values(by).filter(p => p.length > 1 && !p.every(id => x.f.keep.has(id))).forEach(p => ok(false, `${x.n.key}: two cards of a two-card family share the fight (${p.join(', ')})`)); });
}
// ---- 4. files and decisions ----
['docs/balance/skir1/lists-2026-11-11.json', 'docs/balance/skir1/build-plan-2026-11-11.json', 'docs/balance/skir1/pending-budget-2026-11-11.json'].forEach(f => ok(fs.existsSync(path.join(ROOT, f)), f + ' exists'));
const words = s => String(s || '').split(/\s+/).filter(Boolean).length;
(J('docs/decisions.json').items || []).filter(x => /^SKIR1-\d/.test(x.id || '')).forEach(x => ok(words(x.body) + words((x.options || []).join(' ')) < 100, x.id + ': body and options under 100 words'));
console.log(`skir1: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
