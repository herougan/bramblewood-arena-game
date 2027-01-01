#!/usr/bin/env node
// 2027-01-01 (package SUBDROP1): 1,000 players' first 20 maps with clan tokens, by dice: the game's own clanTokenChance / rollClanToken / clanRoll (cut out of arena_app.js) over the road's fights and
// their measured win rates (the road file tools/econ/sim.js reads). Prints tokens, boosters and cards, beside the pack cards tools/econ/sim.js gives the same free casual player.
//   node tools/econ/clan_tokens_2027_01_01.js [--players 1000] [--json]
'use strict';
require('../lib/gzfs.js');
const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.join(__dirname, '..', '..'), B = require(path.join(ROOT, 'tools/lib_bramble.js')), G = B.G, DEFS = B.CARD_DEFS_BASELINE;
const args = process.argv.slice(2), N = args.includes('--players') ? +args[args.indexOf('--players') + 1] : 1000;
function mulberry32(a){ return ()=>{ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const MAIN = G.CONQUEST_MAPS.filter(m=> !m.sub && !m.reserved);
const cost = new Function('CONQUEST_MAPS', 'mainConquestMaps', 'baseKind', B.grab('mapEnergyBase') + '\n' + B.grab('nodeEnergyCost') + '\nreturn nodeEnergyCost;')(G.CONQUEST_MAPS, ()=> MAIN, G.baseKind);
const block = B.src.slice(B.src.indexOf('// SUBDROP1:BEGIN'), B.src.indexOf('function clanTokenChipHTML')) + B.src.slice(B.src.indexOf('function clanShares('), B.src.indexOf('// what the wrapper'));
const CLAN_TOKENS = new Function('TX', B.grab('CLAN_TOKENS') + '\nreturn CLAN_TOKENS;')(k=> k), BANDS = new Function(B.grab('RARITY_DEFS') + '\n' + B.grab('RARITY_TIER_BANDS') + '\nreturn RARITY_TIER_BANDS;')();
const P = {tok: {}, own: {}, prog: {}, day: 0}; // the player at the table
const C = new Function('P', 'CLAN_TOKENS', 'getCardDefs', 'RARITY_TIER_BANDS', 'cardSourceOf', 'maxCopiesForRarity', 'baseKind', 'mapNumberOf', 'packRarityClass', `
  const raidShardsOf = k=> P.tok[k] || 0, grantRaidShards = (k, n)=>{ P.tok[k] = (P.tok[k] || 0) + n; }, copiesOwned = k=> P.own[k] || 0, loadConquestProgress = ()=> P.prog, saveConquestProgress = p=>{ P.prog = p; }, itemDay = ()=> P.day;
  ${block}
  const ids = {}; const all = clanCardIds; clanCardIds = k=> ids[k] = ids[k] || all(k); // the same lists for every player
  return {rollClanToken, clanRoll, clanPool, clanOfMap, clanCardIds: k=> clanCardIds(k), CLAN_COST, CLAN_REPEATS_A_DAY};`)(P, CLAN_TOKENS, ()=> DEFS, BANDS, G.cardSourceOf, G.maxCopiesForRarity, G.baseKind, G.mapNumberOf, r=> r === 'starter' || !r ? 'common' : r);
// the road: every fight of Maps 0-20 in order, its Energy and the reference player's win rate
const rows = fs.readFileSync(path.join(ROOT, 'docs/balance/skirmish-pass-skprem1-7.jsonl'), 'utf8').trim().split('\n').map(l=> JSON.parse(l)).filter(r=> !r.endless && !/^T-/.test(r.code) && !['mm', 'muc', 'mtut'].includes(r.map));
const at = {}; rows.forEach(r=>{ const n = r.side ? G.mapUnlockNumberOf(r.map) : r.mapNo, map = G.CONQUEST_MAPS.find(m=> m.id === r.map), node = B.byKey(r.map, r.key); if(!(n >= 0 && n <= 20) || !map || !node) return;
  (at[n] = at[n] || []).push({map: r.map, node, n, e: cost(map, node), p: Math.max(.15, r.win / 100)}); });
const ROAD = []; for(let n = 0; n <= 20; n++) (at[n] || []).forEach(f=> ROAD.push(f));
const CLANS = Object.keys(CLAN_TOKENS);
// share: the part of a day's Energy spent on replays of a known clan's home maps. Energy a day: the free casual player's of tools/econ/sim.js (2 sessions, the daily gift), +-25% a player
const PLAY = {road: ['Road only, no replays', 0], normal: ['Normal: 1 fight in 7 is a replay on a clan map', .15], hunter: ['Clan hunter: half the Energy', .5]};
function play(seed, share){
  const rnd = mulberry32(seed); Object.assign(P, {tok: {}, own: {}, prog: {}, day: 0});
  const skill = .9 + rnd() * .25, keen = .75 + rnd() * .5, out = {tokens: 0, first: null, boosters: 0, cards: 0, distinct: 0, by: {}, firstDay: {}, homeDay: {}}; let fi = 0, done = [];
  const win = f=> rnd() < Math.min(.98, f.p * skill), take = t=>{ if(!t) return; out.tokens++; const id = t.id; if(P.tok['clan-' + id] >= C.CLAN_COST){ const cards = C.clanRoll(id, rnd); if(!cards.length) return; P.tok['clan-' + id] -= C.CLAN_COST; cards.forEach(k=> P.own[k] = (P.own[k] || 0) + 1); out.boosters++; out.cards += cards.length; out.by[id] = (out.by[id] || 0) + 1; if(out.firstDay[id] == null) out.firstDay[id] = P.day; } };
  for(P.day = 1; P.day < 120 && fi < ROAD.length; P.day++){
    const cap = 20 + Math.min(30, 5 * Math.floor(P.day / 2)); let E = (2 * (cap + 6) + 20) * keen; const homes = done.filter(f=> C.clanOfMap(f.map) && C.clanPool(C.clanOfMap(f.map)).length);
    let R = homes.length ? E * share : 0; E -= R;
    while(R > 0){ const f = homes[Math.floor(rnd() * homes.length)]; R -= f.e; if(win(f)) take(C.rollClanToken(f.map, f.node, false, f.e, rnd)); }
    while(E > 0 && fi < ROAD.length){ const f = ROAD[fi]; E -= f.e; const id = C.clanOfMap(f.map); if(id && out.homeDay[id] == null) out.homeDay[id] = P.day; if(win(f)){ take(C.rollClanToken(f.map, f.node, true, f.e, rnd)); done.push(f); fi++; } }
  }
  out.days = P.day - 1; out.distinct = Object.keys(P.own).length; out.over = Object.keys(P.own).some(k=> P.own[k] > G.maxCopiesForRarity(DEFS[k].rarity)); out.full = CLANS.filter(c=> !C.clanPool(c).length).length; return out;
}
const q = (a, p)=>{ a = a.slice().sort((x, y)=> x - y); return a[Math.min(a.length - 1, Math.floor(p * a.length))]; }, mean = a=> a.reduce((t, x)=> t + x, 0) / (a.length || 1), r1 = x=> Math.round(x * 10) / 10;
const sets = CLANS.reduce((t, c)=> t + C.clanCardIds(c).length, 0), R = {};
Object.entries(PLAY).forEach(([k, [label, share]])=>{ const o = []; for(let i = 0; i < N; i++) o.push(play(1000 + i, share));
  const wait = []; o.forEach(x=> CLANS.forEach(c=>{ if(x.firstDay[c] != null) wait.push(x.firstDay[c] - x.homeDay[c]); }));
  R[k] = {label, days: q(o.map(x=> x.days), .5), tokens: r1(mean(o.map(x=> x.tokens))), boosters: r1(mean(o.map(x=> x.boosters))), b10: q(o.map(x=> x.boosters), .1), b90: q(o.map(x=> x.boosters), .9), cards: r1(mean(o.map(x=> x.cards))), distinct: r1(mean(o.map(x=> x.distinct))), none: Math.round(100 * o.filter(x=> !x.boosters).length / N), waitDays: q(wait, .5), reached: Math.round(100 * wait.length / (N * CLANS.length)), over: o.some(x=> x.over), full: r1(mean(o.map(x=> x.full)))}; });
const S = JSON.parse(cp.execFileSync('node', [path.join(__dirname, 'sim.js'), '--player', 'casual', '--days', '30', '--json'], {maxBuffer: 1 << 28})).runs['current:casual'], d20 = S.find(x=> x.map > 20) || S[S.length - 1];
const today = {day: d20.day, packs: Math.round(d20.packs), packCards: Math.round(d20.packCards)};
if(args.includes('--json')) console.log(JSON.stringify({players: N, today, sets, runs: R}));
else { console.log(`${N} players a row, Maps 0-20 (${ROAD.length} fights). Today: ${today.packs} packs, ${today.packCards} pack cards by day ${today.day}; no clan card. The three sets hold ${sets} cards.\n`);
  console.log('| Player | Days to clear Map 20 | Tokens | Boosters (10% - 90%) | Clan cards (different) | On top of today\'s pack cards | No booster at all | Clans opened | Days from a clan\'s first map to its first booster |\n|---|---|---|---|---|---|---|---|---|');
  Object.values(R).forEach(x=> console.log(`| ${x.label} | ${x.days} | ${x.tokens} | ${x.boosters} (${x.b10} - ${x.b90}) | ${x.cards} (${x.distinct} of ${sets}) | +${r1(100 * x.cards / today.packCards)}% | ${x.none}% | ${x.reached}% | ${x.waitDays} |`)); }
if(Object.values(R).some(x=> x.over)){ console.error('a copy past the deck limit'); process.exit(1); }
