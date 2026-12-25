#!/usr/bin/env node
// ECON2 (2026-12-16, owner 12-16 08:20: "You focus on EVERYTHING else, including economy design"): a free player's first 30 days, day by day,
// under the game as built ("current") and under docs/design/econ2-2026-12-16.md ("econ2"). Changes no game number; prints markdown.
//   node tools/econ/sim.js [--road docs/balance/skirmish-pass-skprem1-7.jsonl] [--player casual|light|guest|all] [--churn 8] [--set key=json] [--days 30] [--daily] [--json]
// Same model as tools/econ1_sim.js (expected values, not dice; a fight won with chance p costs 1/p tries; a pack adds its expected copies
// to every card of its pool), but stepped by day so a 30-day wallet, the income per source per week and the Energy pace show. Game tables
// are read out of arena_app.js through tools/lib_bramble.js (ECON1's halving applied as the source applies it). The ECON2 block and the
// PLAYERS block are the things to argue with. Not modelled (each adds income, so the free numbers are a floor): daily quest tiers, the
// level track, achievements, errands, card drops, capsules from first clears, Kibble / Beer / Materia.
// 2026-12-24 (package LOOT1): kill drops are (source 'kills'): the game's LOOT1 table x the enemy units a road fight kills (A.killsPerFight), on
// every try of a road fight, a repeat and a Murgle floor, won or lost.
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = B.G, DEFS = B.CARD_DEFS_BASELINE;
const args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf('--' + k); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d; };
const ROAD = path.resolve(ROOT, opt('road', 'docs/balance/skirmish-pass-skprem1-7.jsonl')), DAYS = +opt('days', 30);
const UC = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/upgrade-costs.json'), 'utf8'));
const PRO = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/pro-skirmishes.json'), 'utf8')).maps;

// ---------- the game's tables ----------
const econSrc = ['ECON_INCOME_MULT', 'ECON_HALVED_KINDS', 'econMult', 'econScale', 'econScaleTable'].map(B.grab).join('\n');
function ev(name){ const decl = B.grab(name), at = B.src.indexOf(decl) + decl.length, next = B.src.slice(at, at + 400).split('\n').find(l=> /^econScaleTable\(/.test(l.trim())) || '';
  return new Function('TX', 'mapleLeafIconHTML', econSrc + '\n' + decl + '\n' + (next.includes(name) ? next : '') + '\nreturn ' + name + ';')(k=> k, ()=> ''); }
const evLine = (first, names)=> new Function(B.grab(first) + '\nreturn {' + names.join(',') + '};')();
const N = {NODE: ev('CONQUEST_NODE_REWARDS'), STEP: ev('FIRST_CLEAR_MAP_STEP'), RANK_MULT: ev('RANK_MULT'), QRR: ev('QUEST_RANK_REWARD'), QRW: ev('QUEST_RANK_WEIGHT'), QT: ev('QUEST_TIERS'),
  SHOP: ev('SHOP_PACKS_DEFAULT'), FREE: ev('MAP_FREE_PACKS'), PCS: ev('PACK_COMMON_SHARE'), PUS: ev('PACK_UPPER_SHARE'), MAT: ev('PACK_MATERIA_PCT'), SALE: ev('PACK_SALE_MAP'),
  DDP: ev('DAILY_DUNGEON_PAY'), DDW: ev('DAILY_DUNGEON_WEEK'), STAMINA: ev('STAMINA_PLACES'), ENERGY_MAX_BASE: ev('ENERGY_MAX_BASE'), TIER_METAL: ev('FORGE_TIER_METAL'),
  TRAIL_FREE: ev('TRAIL_FREE'), TNP: ev('TRAIL_NOTICE_PTS'), TDT: ev('TRAIL_DAY_TIERS'), TWT: ev('TRAIL_WEEK_TIER_PTS'),
  ...evLine('TRAIL_TIER_COST', ['TRAIL_TIER_COST', 'TRAIL_TIERS', 'TRAIL_CH_POINTS', 'TRAIL_CH_PER_WEEK', 'TRAIL_FIRST_WIN']),
  ...evLine('MAP_END_PACKS', ['MAP_END_PACK_CARDS']), ...evLine('FACTION_PACK_OWN', ['FACTION_PACK_OWN', 'FACTION_PACK_GENERAL']), ...evLine('FREE_ENERGY_KEY', ['FREE_ENERGY_AMOUNT']), ...evLine('ENERGY_CAPSULE_KEY', ['ENERGY_CAPSULE_AMOUNT'])};
const econ = new Function(econSrc + '\nreturn {econScale};')();
// LOOT1 (2026-12-24): a fight's kill drops in Leaves: LOOT1.chance of each kill (at most LOOT1.max drops), 1 or 2 Leaves each (loot1Roll)
const LOOT1 = (()=>{ try{ return new Function(B.grab('LOOT1') + '\nreturn LOOT1;')(); }catch(e){ return {chance: 0, max: 0}; } })();
const MAIN = G.CONQUEST_MAPS.filter(m=> !m.sub && !m.reserved);
const nodeEnergyCost = new Function('CONQUEST_MAPS', 'mainConquestMaps', 'baseKind', B.grab('mapEnergyBase') + '\n' + B.grab('nodeEnergyCost') + '\nreturn nodeEnergyCost;')(G.CONQUEST_MAPS, ()=> MAIN, G.baseKind);
const gameTier = new Function('baseKind', 'mapUnlockNumberOf', 'mapOfNode', 'CONQUEST_MAPS', 'nodeEnergyCost', econSrc + '\n' + B.grab('CONQUEST_NODE_REWARDS') + '\n' + B.grab('FIRST_CLEAR_MAP_STEP') + '\n' + B.grab('nodeRewardTier') + '\nreturn nodeRewardTier;')(G.baseKind, G.mapUnlockNumberOf, G.mapOfNode, G.CONQUEST_MAPS, nodeEnergyCost);
const T2 = UC.forgeTiers[1], T3 = UC.forgeTiers[2];
const START = {gold: 200, gems: 20, dust: 60, metal: 0}; // loadCurrencies' first-run seed
const GATE_NOW = {5: 16, 6: 16, 7: 16, 8: 16}; // levelGateMap as built (owner 10-12: "Levels 5-8 only from map 16")

// ---------- ECON2 (docs/design/econ2-2026-12-16.md section 3; the build packages in its section 5) ----------
const ECON2 = {
  sale: {bronze: 3, silver: 7, gold: 13},       // ECON2-A: each pack on sale from the first map of its series (Pouch with Map 3's free Pouch, Chest with Map 7's free Chest)
  finishes: [{dust: 400, gold: 200}, {dust: 430, gold: 300}], finishesFrom: 11, // ECON2-D: Foil and Hex open with the Forge, priced in Dust (was Foil 220 + 550 Leaves, Hex 330 + 825, from Map 24);
                                                // the player spends half the Dust over the next 3 maps' bill on them at each map end, before packs
  chestMetal: 0,                                // ECON2-B: the Tidemire Chest pays no Metal (was 1 a Chest, the biggest Metal source; the Forge tiers ask 15 in all)
  // Tried, not picked (docs/design/econ2-2026-12-16.md section 6; --set to re-test one at a time):
  dupProtect: false,                            // a pack slot skips a card held at its copy cap (needs DV4 changed): +1 point of BPRO cover
  metalToShards: false,                         // wallet Metal kept as the Iron Shard material (same amounts)
  levelGate: {5: 16, 6: 16, 7: 16, 8: 16},      // levelGateMap as built; 7-8 from Map 21 tried: Dust alone lifts a Map 18 deck to ~5, so it never binds
  preForgeDust: 1,                              // first-clear Dust x this before the Forge opens (the cut paid as Leaves x2/3): x0.5 = -1.5k Dust at the Forge
};
(args.filter((a, i)=> args[i - 1] === '--set')).forEach(kv=>{ const [k, v] = kv.split('='); ECON2[k] = JSON.parse(v); }); // --set dupProtect=false (one change at a time)

// ---------- players (argue with these) ----------
const A = {killsPerFight: 1.85 /* LOOT1 measure 12-24: enemy units killed a road fight, Maps 0-20, all games (docs/design/chest4-log-2026-12-24.md) */, winFloor: 0.15, murgleWin: 0.70, pvpWin: 0.55, coopFull: 0.5, coopPart: 0.25, deck: [['common', 13], ['uncommon', 6], ['rare', 1]], newCopiesPerMap: +opt('churn', 8), trekChallengesPerWeek: 2}; // --churn 20: the player rebuilds to each map's best deck
const KILL_GOLD = Math.min(LOOT1.max, A.killsPerFight) * LOOT1.chance * 1.5; // Leaves a fight's kills drop (LOOT1)
const PLAYERS = {
  casual: {label: 'Free, casual: 2 sessions a day, 3 notices, weekly tiers 1-2, 3 PvP and Murgle from Map 11, a co-op run from Map 16', sessions: 2, notices: 3, pvp: 3, coop: 1, murgle: true},
  light: {label: 'Free, light: 1 session a day, 1 notice, no PvP, no Murgle, no co-op', sessions: 1, notices: 1, pvp: 0, coop: 0, murgle: false},
  guest: {label: 'Guest: as light, but cannot buy packs (Shop packs need a sign-in; PvP and the online raid too)', sessions: 1, notices: 1, pvp: 0, coop: 0, murgle: false, noShop: true},
};

// ---------- the road ----------
const rows = fs.readFileSync(ROAD, 'utf8').trim().split('\n').map(l=> JSON.parse(l)).filter(r=> !r.endless && !/^T-/.test(r.code) && !['mm', 'muc', 'mtut'].includes(r.map));
const fightsAt = {};
rows.forEach(r=>{ const n = r.side ? G.mapUnlockNumberOf(r.map) : r.mapNo; if(!(n >= 0 && n <= 20)) return;
  const map = G.CONQUEST_MAPS.find(m=> m.id === r.map), node = B.byKey(r.map, r.key); if(!map || !node) return;
  (fightsAt[n] = fightsAt[n] || []).push({r, node, map, n, e: nodeEnergyCost(map, node), p: Math.max(A.winFloor, r.win / 100)}); });
const ROAD_FIGHTS = []; for(let n = 0; n <= 20; n++) (fightsAt[n] || []).forEach(f=> ROAD_FIGHTS.push(f));

// ---------- packs ----------
const BONUS = {common: 0.05, starter: 0.05, uncommon: 0.04, rare: 0.03, veryrare: 0.02, superrare: 0.01};
const tierIds = {1: G.packTierCardIds(1), 2: G.packTierCardIds(2), 3: G.packTierCardIds(3)};
const cls = r=> (r === 'starter' || !r) ? 'common' : r;
function rarityShares(t){ const ids = tierIds[t], by = {}; ids.forEach(id=> (by[cls(DEFS[id].rarity)] = by[cls(DEFS[id].rarity)] || []).push(id));
  const cs = N.PCS[t], up = Object.keys(N.PUS).filter(k=> by[k]), upT = up.reduce((s, k)=> s + N.PUS[k], 0), out = {};
  if(by.common) out.common = {share: cs / 100, ids: by.common}; up.forEach(k=> out[k] = {share: (100 - cs) / 100 * N.PUS[k] / upT, ids: by[k]}); return out; }
const SHARES = {1: rarityShares(1), 2: rarityShares(2), 3: rarityShares(3)};
const TIER_OF = {bronze: 1, silver: 2, gold: 3};
const endPackId = n=> n <= 6 ? 'bronze' : n <= 12 ? 'silver' : 'gold'; // PACK_SCHEDULE: Pack 1 Maps 0-6, Pack 2 7-12, Pack 3 13-20
const pois = (lam, i)=>{ let p = Math.exp(-lam); for(let k = 1; k <= i; k++) p *= lam / k; return p; };
const pBelow = (lam, k)=>{ let s = 0; for(let i = 0; i < k; i++) s += pois(lam, i); return s; };
const poisMin = (lam, k)=>{ let s = 0; for(let i = 0; i < k; i++) s += i * pois(lam, i); return s + k * (1 - pBelow(lam, k)); }; // E[min(X, k)]
const cap = id=> G.maxCopiesForRarity(DEFS[id].rarity);
// ECON3 (FINISH11): the game as built reads its own finish ladder (REFINE_LADDER: Foil, Hex costs and the Map each opens on), so "current" shows the build.
const SRC_FIN = (()=>{ try{ const a = B.src.indexOf('const REFINE_LADDER = ['), b = B.src.indexOf('function copyRefineRank'); const L = new Function('adminModeEnabled', 'devModeEnabled', 'playerMapReach', B.src.slice(a, b) + '\nreturn REFINE_LADDER;')(false, false, ()=> 0); return {finishes: [L[1].cost, L[2].cost], finishesFrom: L[1].map != null ? L[1].map : 24}; }catch(e){ return {finishes: [{dust: 220, gold: 550}, {dust: 330, gold: 825}], finishesFrom: 24}; } })();
let CHEST_METAL = null; // ECON2-B in the econ2 run
const shopPack = id=>{ const p = N.SHOP.find(x=> x.id === id); return {cards: p.cards, cost: p.cost, metal: id === 'silver' && CHEST_METAL != null ? CHEST_METAL : (p.metal || 0), dust: econ.econScale('packDust', 'dust', UC.materiaUnit.dust * (N.MAT[id] || 0) / 100)}; };

// ---------- one player, day by day ----------
function run(PL, planName){
  const E2 = planName === 'econ2' ? ECON2 : null, FIN = E2 || SRC_FIN, sale = E2 ? E2.sale : N.SALE; CHEST_METAL = E2 ? E2.chestMetal : null;
  const W = Object.assign({}, START), lam = {}, deck = [], src = {}, days = [];
  A.deck.forEach(([r, k])=>{ for(let i = 0; i < k; i++) deck.push({r, lv: 1}); });
  const covers = []; let bought = 0, n = 0, fi = 0, left = null, capE = N.ENERGY_MAX_BASE, nest = 0, forgeSt = 0, forgeTier = 1, melted = 0, packs = 0, packCards = 0, trekPts = 0, trekTier = 0, cover = null, blockedDays = 0, forgeSpent = 0;
  const earn = (s, k, v)=>{ if(!v) return; W[k] = (W[k] || 0) + v; src[s] = src[s] || {}; src[s][k] = (src[s][k] || 0) + v; };
  const addPack = (t, cards, gatedTo)=>{ if(!SHARES[t]) return; packCards += cards;
    Object.values(SHARES[t]).forEach(({share, ids})=>{
      let pool = ids; if(gatedTo != null){ const g = ids.filter(id=>{ const f = G.cardFirstMapList(DEFS[id]); return !f || f.n <= gatedTo; }); if(g.length) pool = g; }
      let w = pool.map(id=> E2 && E2.dupProtect ? pBelow(lam[id] || 0, cap(id)) : 1), sw = w.reduce((s, x)=> s + x, 0); if(sw < 1e-9){ w = pool.map(()=> 1); sw = pool.length; }
      pool.forEach((id, i)=> lam[id] = (lam[id] || 0) + cards * share * w[i] / sw * (1 + (BONUS[cls(DEFS[id].rarity)] || 0))); }); };
  const mult = r=> UC.levelCostMult[r] || 1;
  const stepsTo = (n, dk, levelOf)=>{ const out = []; dk.forEach((c, i)=>{ const want = levelOf(i); for(let l = c.lv; l < want; l++){ const d = UC.forgeStepDust[Math.min(9, l)] * mult(c.r); out.push({i, to: l + 1, dust: d, gold: Math.round(d * 2 / 3)}); } }); return out.sort((a, b)=> a.to - b.to); };
  const refSteps = (n, dk)=>{ if(n < 11) return []; const mx = G.levelMix(G.referencePlayerLevel(n)), nHi = Math.round(dk.length * mx.frac); return stepsTo(n, dk, i=> i < nHi ? mx.hi : mx.lo); };
  const resetFor = (n, dk)=>{ if(n >= 12) for(let i = 0; i < A.newCopiesPerMap; i++) dk[((n - 12) * A.newCopiesPerMap + i) % dk.length].lv = 1; };
  const need = st=> st.reduce((o, x)=> ({dust: o.dust + x.dust, gold: o.gold + x.gold}), {dust: 0, gold: 0});
  const nextNeed = m=>{ if(m > 20) return {dust: 0, gold: 0}; const dk = deck.map(c=> Object.assign({}, c)); resetFor(m, dk); return need(refSteps(m, dk)); };
  const metalKey = E2 && E2.metalToShards ? 'shards' : 'metal';
  const payForge = ()=>{ // arrival on a map: the reference levels (Forge tier 2 first when a Level 4 step needs it); false = short, wait
    const st = refSteps(n, deck); if(st.some(x=> x.to >= 4) && forgeTier < 2){ if(W.dust >= T2.dust && W.gold >= T2.gold && (W[metalKey] || 0) >= N.TIER_METAL[2]){ W.dust -= T2.dust; W.gold -= T2.gold; W[metalKey] -= N.TIER_METAL[2]; forgeTier = 2; } else return false; }
    const nd = need(st); if(W.dust < nd.dust || W.gold < nd.gold) return false;
    st.forEach(x=>{ deck[x.i].lv = x.to; }); W.dust -= nd.dust; W.gold -= nd.gold; forgeSpent += nd.dust; return true; };
  const nAvg = k=> Object.keys(N.QRW).reduce((s, r)=> s + N.QRW[r] / 100 * ((N.QRR[r] || {})[k] || 0), 0);
  const trekNoticePts = Object.keys(N.QRW).reduce((s, r)=> s + N.QRW[r] / 100 * (N.TNP[r] || 0), 0);
  const repeatPay = ()=>{ const fs2 = (fightsAt[n] || []).filter(f=> G.baseKind(f.node.kind) === 'skirmish'); const e = fs2.length ? fs2.reduce((s, f)=> s + f.e, 0) / fs2.length : 1;
    const at = (fightsAt[Math.min(20, n)] || []).filter(f=> G.baseKind(f.node.kind) === 'skirmish'), ke = at.length ? at.reduce((s, f)=> s + f.e, 0) / at.length : e; // LOOT1: a repeat's Energy for its kill count (past Map 20: Map 20's skirmishes)
    return {ke, gold: econ.econScale('conquestRepeat', 'gold', N.NODE.skirmish.repeat.gold * e) * N.RANK_MULT.S / e, dust: econ.econScale('conquestRepeat', 'dust', Math.max(1, N.NODE.skirmish.repeat.dust) * e) * N.RANK_MULT.S / e}; };
  const firstPay = f=>{ const t = gameTier(f.node, G.mapOfNode(f.node)); let g = t.first.gold, d = t.first.dust;
    if(E2 && E2.preForgeDust < 1 && n <= 10){ const cut = d * (1 - E2.preForgeDust); d -= cut; g += cut * 2 / 3; } return {gold: g, dust: d}; };
  const coopRun = (()=>{ const full = [2500, 3000, 3500, 4000, 5000].reduce((s, x)=> s + x, 0) * 1.1, avg = full * (A.coopFull + (1 - A.coopFull) * A.coopPart * 0.5); return {gold: econ.econScale('coopDungeon', 'gold', avg / 48), dust: econ.econScale('coopDungeon', 'dust', 3 * avg / 190)}; })();
  const trekTierPay = t=>{ const r = N.TRAIL_FREE[t - 1] || {}; earn('trek', 'gold', r.gold); earn('trek', 'dust', r.dust); earn('trek', metalKey, r.metal);
    if(r.pack){ const id = endPackId(n); addPack(TIER_OF[id], shopPack(id).cards, n); packs++; } if(r.chest){ addPack(2, shopPack('silver').cards); packs++; }
    if(r.capsule) bonusE += N.ENERGY_CAPSULE_AMOUNT; };
  let bonusE = 0;
  const buyPacks = reserve=>{ // the newest series on sale first, with the Leaves above the reserve (the next map's Forge Leaves)
    if(PL.noShop) return;
    for(const id of ['gold', 'silver', 'bronze'].filter(id=> n >= sale[id])){ const s = shopPack(id); let guard = 0;
      while(guard++ < 3000 && W.gold - s.cost.gold >= reserve){ W.gold -= s.cost.gold; earn('packs', 'dust', s.dust); earn('packs', metalKey, s.metal); addPack(TIER_OF[id], s.cards); packs++; bought++; } } };
  let finishes = 0; // ECON2-D: Foil then Hex on the 20 deck cards (40 at most), with half the Dust over the next 3 maps' bill
  const buyFinishes = reserveGold=>{ const bill = [1, 2, 3].reduce((s, k)=> s + nextNeed(n + k).dust, 0); let budget = Math.max(0, W.dust - bill) / 2;
    while(finishes < 2 * deck.length){ const f = FIN.finishes[finishes < deck.length ? 0 : 1]; if(budget < f.dust || W.gold - f.gold < reserveGold) break; budget -= f.dust; W.dust -= f.dust; W.gold -= f.gold; finishes++; } };
  const meltAll = ()=>{ let dis = 0; Object.entries(lam).forEach(([id, l])=>{ dis += (l - poisMin(l, cap(id))) * (UC.disenchantDust[cls(DEFS[id].rarity)] || 5); }); earn('melt', 'dust', dis - melted); melted = dis; };
  const readCover = ()=>{ const nextMain = MAIN[n + 1], bp = nextMain && PRO[nextMain.id] && (PRO[nextMain.id].bpro || [])[0]; if(!bp) return;
    let needC = 0, have = 0; Object.entries(bp.deck).forEach(([id, k])=>{ if(!DEFS[id] || !G.basicPackTierOf(DEFS[id])) return; needC += k; have += poisMin(lam[id] || 0, k); });
    if(needC){ cover = have / needC; if(n >= 5 && n <= 19) covers.push(cover); } };
  const mapEnd = ()=>{ // end pack (new cards first), faction pack, the map's free pack, Max Energy, packs bought, extra copies melted, the next map's cover
    addPack(TIER_OF[endPackId(n)], N.MAP_END_PACK_CARDS, n); packs += 2; packCards += N.FACTION_PACK_OWN + N.FACTION_PACK_GENERAL;
    const fp = N.FREE[n]; if(fp && TIER_OF[fp]){ const s = shopPack(fp); addPack(TIER_OF[fp], s.cards); packs++; earn('packs', 'dust', s.dust); earn('packs', metalKey, s.metal); }
    const st = nest < 2 && n >= 3 ? N.STAMINA.nest.costs[nest] : (n >= 11 && forgeSt < 4 ? N.STAMINA.forge.costs[forgeSt] : null), nx = nextNeed(n + 1);
    if(st && W.dust - nx.dust > st.dust + 200){ W.dust -= st.dust; capE += 5; if(nest < 2) nest++; else forgeSt++; }
    if(FIN.finishes && n >= FIN.finishesFrom) buyFinishes(nx.gold);
    buyPacks(n + 1 >= 11 ? nx.gold : 0); meltAll(); readCover(); };
  // The surplus: Dust over the next 3 maps' reference bill, and how far that Dust alone would lift the deck, up to the highest level open at
  // the map reached (Level 4 needs Forge tier 2, Map 13; Levels 5+ the level gate and Forge tier 3, Map 16; tier costs left out).
  const gate = E2 ? E2.levelGate : GATE_NOW;
  const liftAt = ()=>{ const bill = [1, 2, 3].reduce((s, k)=> s + nextNeed(n + k).dust, 0), surplus = Math.max(0, W.dust - bill);
    let maxLv = n >= 13 ? 4 : 3; for(let L = 5; L <= 8; L++) if(n >= gate[L]) maxLv = L;
    let pot = surplus; const lift = deck.map(c=> c.lv); for(let lv = 1; lv < maxLv; lv++){ for(let i = 0; i < deck.length; i++){ if(lift[i] !== lv) continue; const c = UC.forgeStepDust[lv] * mult(deck[i].r); if(pot < c) continue; pot -= c; lift[i]++; } }
    return {surplus, maxLv, deckLevel: deck.reduce((s, c)=> s + c.lv, 0) / deck.length, liftLevel: lift.reduce((s, x)=> s + x, 0) / lift.length}; };
  const reads = {leavesPeakBeforeShop: 0, mostPacksOneDay: 0, dustAtForge: null, at18: null};
  let arrived = false;
  for(let d = 0; d < DAYS; d++){
    const day0 = JSON.parse(JSON.stringify(src)), bought0 = bought;
    let E = PL.sessions * (capE + 6) + N.FREE_ENERGY_AMOUNT + bonusE; bonusE = 0; let blocked = false;
    // the day's dailies
    if(n >= 4){ ['gold', 'dust', 'gems'].forEach(k=> earn('notices', k, PL.notices * nAvg(k))); earn('notices', metalKey, PL.notices * nAvg('metal')); }
    if(n >= 11 && PL.murgle){ const tries = (N.DDW.keysPerDay * 7 + N.DDW.mondayKeys) / 7, keys = tries * A.murgleWin; earn('murgle', 'gold', keys * N.DDP.mm.gold); earn('murgle', 'dust', keys * N.DDP.mm.dust); earn('kills', 'gold', tries * KILL_GOLD); }
    if(n >= 11 && PL.pvp) earn('pvp', 'gold', PL.pvp * econ.econScale('arena', 'gold', A.pvpWin * 4 + (1 - A.pvpWin) * 1));
    if(n >= 16 && PL.coop){ earn('coop', 'gold', coopRun.gold * PL.coop); earn('coop', 'dust', coopRun.dust * PL.coop); E -= 5 * PL.coop; }
    if(d % 7 === 6 && n >= 4){ const T = N.QT.weekly, q = [T[0].quests.length, T[1].quests.length, n >= 11 && PL.pvp ? 1 : 0]; ['gold', 'dust', 'metal'].forEach(k=> earn('weekly', k === 'metal' ? metalKey : k, q.reduce((s, c, i)=> s + c * (T[i].reward[k] || 0), 0)));
      trekPts += N.TWT[0] + N.TWT[1] + A.trekChallengesPerWeek * N.TRAIL_CH_POINTS; }
    trekPts += N.TRAIL_FIRST_WIN + (n >= 4 ? PL.notices * trekNoticePts + (PL.notices >= N.TDT[0].notices ? N.TDT[0].pts : 0) : 0);
    while(trekPts >= N.TRAIL_TIER_COST && trekTier < N.TRAIL_TIERS){ trekPts -= N.TRAIL_TIER_COST; trekTier++; trekTierPay(trekTier); }
    // the road: arrive (the Forge), then fights in order with today's Energy
    while(E > 1e-9 && fi < ROAD_FIGHTS.length){
      if(!arrived){ resetFor(n, deck); arrived = true; if(n === 11 && reads.dustAtForge == null) reads.dustAtForge = W.dust; if(n === 18 && !reads.at18) reads.at18 = Object.assign({day: d + 1}, liftAt()); }
      if(n >= 11 && !deck.__paid){ if(!payForge()){ blocked = true; break; } deck.__paid = true; }
      const f = ROAD_FIGHTS[fi]; if(left == null) left = f.e / f.p;
      const use = Math.min(E, left); E -= use; left -= use;
      if(left > 1e-9) break;
      const pay = firstPay(f); earn('firstClears', 'gold', pay.gold); earn('firstClears', 'dust', pay.dust); earn('kills', 'gold', KILL_GOLD / f.p); left = null; fi++; // LOOT1: 1/p tries, each drops
      if(fi >= ROAD_FIGHTS.length || ROAD_FIGHTS[fi].n !== n){ mapEnd(); n = fi < ROAD_FIGHTS.length ? ROAD_FIGHTS[fi].n : 21; arrived = false; delete deck.__paid; }
    }
    if(fi >= ROAD_FIGHTS.length){ if(FIN.finishes && FIN.finishesFrom <= 20) buyFinishes(0); buyPacks(0); meltAll(); } // Map 20 cleared: Maps 21+ are not in the road measure; the day's Energy goes to repeats and the Leaves to packs
    if(E > 1e-9){ const rp = repeatPay(); earn('repeats', 'gold', E * rp.gold); earn('repeats', 'dust', E * rp.dust); earn('kills', 'gold', E / rp.ke * KILL_GOLD); if(blocked) blockedDays++; }
    if(!bought) reads.leavesPeakBeforeShop = Math.max(reads.leavesPeakBeforeShop, W.gold); reads.mostPacksOneDay = Math.max(reads.mostPacksOneDay, bought - bought0);
    const inc = {}; Object.keys(src).forEach(s=>{ if(typeof src[s] !== 'object') return; inc[s] = {}; Object.keys(src[s]).forEach(k=> inc[s][k] = src[s][k] - ((day0[s] || {})[k] || 0)); });
    days.push({day: d + 1, map: n, fights: fi, wallet: {gold: W.gold, dust: W.dust, gems: W.gems, metal: W[metalKey] || 0}, packs, packCards, melted, cover, forgeSpent, capE, trekTier, blockedDays, inc,
      seen: [1, 2, 3].reduce((t, k)=> t + tierIds[k].reduce((u, id)=> u + 1 - Math.exp(-(lam[id] || 0)), 0), 0) / (tierIds[1].length + tierIds[2].length + tierIds[3].length)});
  }
  Object.assign(days[days.length - 1], liftAt(), {coverMean: covers.length ? covers.reduce((s, x)=> s + x, 0) / covers.length : null, bought, reads, finishes});
  return days;
}

// ---------- report ----------
const f0 = x=> x == null ? '-' : Math.round(x).toLocaleString('en-US'), pc = x=> x == null ? '-' : Math.round(100 * x) + '%', f1 = x=> x == null ? '-' : (Math.round(x * 10) / 10).toString();
const players = opt('player', 'all') === 'all' ? Object.keys(PLAYERS) : opt('player').split(',');
const R = {}; players.forEach(p=> ['current', 'econ2'].forEach(pl=> R[pl + ':' + p] = run(PLAYERS[p], pl)));
if(args.includes('--json')){ process.stdout.write(JSON.stringify({road: path.relative(ROOT, ROAD), assumptions: A, econ2: ECON2, runs: R}, null, 1) + '\n'); return; } // no process.exit: it cuts a piped write at 64 KB
console.log(`ECON2 sim (deck churn ${A.newCopiesPerMap} new copies a map from Map 12): road ${path.relative(ROOT, ROAD)} (${ROAD_FIGHTS.length} fights on Maps 0-20 incl. side maps, ${ROAD_FIGHTS.reduce((s, f)=> s + f.e / f.p, 0).toFixed(0)} Energy with retries); ${DAYS} days.`);
players.forEach(p=> console.log(`- ${p}: ${PLAYERS[p].label}`));
console.log('\n| Plan: player | Map reached (day 30) | Day Map 20 cleared | Wallet 🍁 / ✨ / 🍂 / 🔩 | Packs (bought) | Pack cards | Melted ✨ | Forge ✨ | Next-map BPRO copies held (mean Maps 6-20) | P1-P3 seen | ✨ over the next 3 maps\' bill | Deck level -> that ✨ lifts it to (cap) |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|');
Object.entries(R).forEach(([k, ds])=>{ const l = ds[ds.length - 1], m20 = ds.find(x=> x.map > 20), w = l.wallet;
  console.log(`| ${k} | ${l.map > 20 ? '20 cleared' : l.map} | ${m20 ? m20.day : '-'} | ${f0(w.gold)} / ${f0(w.dust)} / ${f0(w.gems)} / ${f0(w.metal)} | ${f0(l.packs)} (${f0(l.bought)}) | ${f0(l.packCards)} | ${f0(l.melted)} | ${f0(l.forgeSpent)} | ${pc(l.coverMean)} | ${pc(l.seen)} | ${f0(l.surplus)} | ${f1(l.deckLevel)} -> ${f1(l.liftLevel)} (${l.maxLv}) |`); });
console.log('\n| Plan: player | 🍁 banked before the first pack bought | Most packs bought in a day | ✨ held when the Forge opens (Map 11) | At Map 18 (day): ✨ over 3 maps\' bill; deck level -> lift (cap) | Finishes bought (day 30) |\n|---|---|---|---|---|---|');
Object.entries(R).forEach(([k, ds])=>{ const r = ds[ds.length - 1].reads, a = r.at18;
  console.log(`| ${k} | ${f0(r.leavesPeakBeforeShop)} | ${r.mostPacksOneDay} | ${f0(r.dustAtForge)} | ${a ? `(${a.day}) ${f0(a.surplus)}; ${f1(a.deckLevel)} -> ${f1(a.liftLevel)} (${a.maxLv})` : '-'} | ${ds[ds.length - 1].finishes} |`); });
const week = (ds, a, b)=>{ const o = {}; ds.slice(a - 1, b).forEach(x=> Object.entries(x.inc).forEach(([s, v])=> Object.entries(v).forEach(([k, n])=>{ o[s] = o[s] || {}; o[s][k] = (o[s][k] || 0) + n; }))); return o; };
players.forEach(p=> ['current', 'econ2'].forEach(pl=>{ const ds = R[pl + ':' + p];
  console.log(`\n### ${pl}: ${p}, income per source (week 1 = days 1-7; week 5 = days 24-30)\n| Source | Week 1 🍁 / ✨ / 🍂 | Week 5 🍁 / ✨ / 🍂 |\n|---|---|---|`);
  const w1 = week(ds, 1, 7), w5 = week(ds, 24, 30), keys = [...new Set([...Object.keys(w1), ...Object.keys(w5)])];
  const cell = o=> o ? `${f0(o.gold)} / ${f0(o.dust)} / ${f0(o.gems)}` : '-';
  keys.forEach(s=> console.log(`| ${s} | ${cell(w1[s])} | ${cell(w5[s])} |`));
  const tot = w=> Object.values(w).reduce((o, v)=> ({gold: o.gold + (v.gold || 0), dust: o.dust + (v.dust || 0), gems: o.gems + (v.gems || 0)}), {gold: 0, dust: 0, gems: 0});
  console.log(`| **all** | ${cell(tot(w1))} | ${cell(tot(w5))} |`);
  if(args.includes('--daily')){ console.log(`\n| Day | Map | 🍁 | ✨ | 🍂 | 🔩 | Packs | Max ⚡ | Trek tier | Cover |\n|---|---|---|---|---|---|---|---|---|---|`);
    ds.forEach(x=> console.log(`| ${x.day} | ${x.map} | ${f0(x.wallet.gold)} | ${f0(x.wallet.dust)} | ${f0(x.wallet.gems)} | ${f0(x.wallet.metal)} | ${x.packs} | ${x.capE} | ${x.trekTier} | ${pc(x.cover)} |`)); }
}));
