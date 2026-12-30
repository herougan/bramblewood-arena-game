(function(root){
'use strict';
const ASYNC = {MAX_WINS:7, MAX_LOSSES:3, MIN_ACTIVE_PER_STAGE:12, ACTIVE_DAYS:14};
const RAID = {CYCLE_DAYS:7, POOL_MULT:8, MIN_RAIDERS:8, MAX_RAIDERS:16, SEED_SHARE:0.5};
const DAY = 24*3600*1000;
const RARITY_MAX_COPIES = {common:5, uncommon:4, rare:3, veryrare:2, superrare:1, epic:1, heroic:1, unique:1, legendary:1, mythic:1, ancient:1, divine:1, void:1, daemonic:1, starter:5, quest:4, questunique:1, special:3, devlegendary:1, devancient:1, eventlegendary:1, eventrare:3};
const DECK_SIZE = 20;
const GHOST_NAMES = ['Moss','Briony','Pip','Thistle','Rook','Fern','Juniper','Wren','Hazel','Sorrel','Bracken','Tansy','Nettle','Clover','Sedge','Rowan','Teasel','Willow','Aster','Quill','Hollis','Marlow','Pebble','Kestrel'];
const AVATAR_CHARS = ['otter','hummingbird','mouse'];
const AVATAR_COLORS = ['acorn','berry','river','moss','violet','sun','blossom','frost','night'];
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function hashStr(s){ let h = 2166136261; for(let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h>>>0; }
function Bud(){ return root && root.BramblewoodBudget || (typeof require === 'function' ? require('./bramblewood-budget.js') : null); }
function capOf(d){ const r = (d && d.rarity) || 'common'; if(RARITY_MAX_COPIES[r] != null) return RARITY_MAX_COPIES[r];
  const B = Bud(); return (B && RARITY_MAX_COPIES[B.LADDER[B.rankOf(r)]]) || RARITY_MAX_COPIES.common; }
function rankOverErrors(defs, deck, leaders){ const B = Bud(); if(!B) return [];
  return B.deckRankOver(deck, defs, leaders).map(o=> `${o.n} ${o.rank} cards, the deck limit is ${o.cap}`); }
function rankBlocks(defs, deck, id, leaders){ const B = Bud(); return B ? B.deckRankBlock(deck, id, defs, leaders) : null; }
const SUBFAC1_SKELETON = new Set(['raccoon-burglar', 'firehawk', 'owl-scholar', 'tithe-taker', 'barking-gecko-elder']);
function fieldable(defs){ return Object.keys(defs).filter(id=> defs[id] && !defs[id].token && !defs[id].test && !(defs[id].hallOfFame) && !defs[id].pool && !SUBFAC1_SKELETON.has(id)).sort(); }
function cardPower(d){
  const fx = Object.keys(d.effects||{}).length;
  return ((d.attack||0) + (d.health||0)*0.45 + fx*1.5) / (1 + 0.3*(d.wait||0)) - 0.6*(d.cost||0);
}
function validateDeck(defs, deck, leaders, live){
  const errs = [];
  let total = 0;
  Object.keys(deck||{}).forEach(id=>{
    const n = Number(deck[id]);
    if(!(n >= 0 && n % 1 === 0)){ errs.push(`${id} has a bad count`); return; }
    total += n;
    const d = Object.prototype.hasOwnProperty.call(defs, id) ? defs[id] : null;
    if(!d){ errs.push(`unknown card ${id}`); return; }
    if(d.token || d.test || (live && d.hero)) errs.push(`${id} can't be in a deck`);
    if(n > capOf(d)) errs.push(`${id} ×${n} is over its ${d.rarity||'common'} limit of ${capOf(d)}`);
  });
  if(total !== DECK_SIZE && !(live && total === DECK_SIZE - 1)) errs.push(`deck has ${total} cards, needs ${DECK_SIZE}`);
  rankOverErrors(defs, deck, leaders).forEach(e=> errs.push(e));
  return errs;
}
function generateGhostDeck(defs, stage, seed, maxStage){
  maxStage = maxStage || ASYNC.MAX_WINS - 1;
  const r = mulberry32(seed);
  const ids = fieldable(defs).sort((a,b)=> cardPower(defs[a]) - cardPower(defs[b]) || (a<b?-1:1));
  const t = Math.max(0, Math.min(1, stage / Math.max(1, maxStage)));
  const lo = Math.floor((0.05 + 0.6*t) * ids.length), hi = Math.min(ids.length, Math.ceil((0.35 + 0.6*t) * ids.length));
  const band = ids.slice(lo, hi);
  const cheap = band.filter(id=> !(defs[id].cost>0));
  const deck = {}; let total = 0, guard = 0;
  const add = id=>{ if((deck[id]||0) >= Math.min(3, capOf(defs[id]))) return false; if(rankBlocks(defs, deck, id)) return false;   deck[id] = (deck[id]||0)+1; total++; return true; };
  const core = 4 + Math.floor(r()*3);
  for(let i=0; i<core && total<DECK_SIZE && guard++<500; i++){
    const pool = (i < 2 && cheap.length) ? cheap : band;
    const id = pool[Math.floor(r()*pool.length)];
    const copies = 2 + Math.floor(r()*2);
    for(let c=0;c<copies && total<DECK_SIZE;c++) add(id);
  }
  while(total < DECK_SIZE && guard++ < 5000){
    const pool = (Object.keys(deck).filter(id=> !(defs[id].cost>0)).reduce((s,id)=> s+deck[id], 0) < 8 && cheap.length) ? cheap : band;
    add(pool[Math.floor(r()*pool.length)]);
  }
  if(total < DECK_SIZE){
    const mid = (lo + hi) / 2;
    const near = ids.map((id, k)=> [id, Math.abs(k - mid)]).sort((a,b)=> a[1]-b[1]).map(x=> x[0]);
    for(let pass=0; pass<3 && total<DECK_SIZE; pass++) for(const id of near){ if(total >= DECK_SIZE) break; add(id); }
  }
  return deck;
}
function themeOf(d){ const t = new Set(); if(d.animal) t.add('a:' + d.animal); (d.archetypes||[]).forEach(x=> t.add('t:' + x)); (d.species||[]).forEach(x=> t.add('s:' + x)); return t; }
function fitDeckToRankCaps(defs, deck, leaders){
  const B = Bud(), out = Object.assign({}, deck), swaps = [];
  if(!B) return {deck: out, swaps};
  const over = B.deckRankOver(out, defs, leaders);
  if(!over.length) return {deck: out, swaps};
  const legendaryAt = B.LADDER.indexOf('legendary'), rk = id=> B.rankOf(defs[id].rarity);
  const pool = fieldable(defs).filter(id=> { const d = defs[id]; return !d.hero && !d.easterEgg && !d.raid && !d.hidden && !d.awaitingSource && !d.darkSummon && rk(id) < legendaryAt; })
    .sort((a, b)=> rk(b) - rk(a) || cardPower(defs[b]) - cardPower(defs[a]) || (a < b ? -1 : 1));
  over.forEach(o=>{
    let extra = o.n - o.cap;
    const mine = Object.keys(out).filter(id=> defs[id] && !defs[id].token && (B.deckRankCapOf(defs[id].rarity)||{}).rank === o.rank)
      .sort((a, b)=> cardPower(defs[a]) - cardPower(defs[b]) || (a < b ? -1 : 1));
    for(const id of mine){
      while(extra > 0 && (out[id]||0) > 0){
        const th = themeOf(defs[id]), type = defs[id].cardType || '';
        const fits = pool.filter(c=> c !== id && (defs[c].cardType || '') === type && (out[c]||0) < Math.min(3, capOf(defs[c])));
        let best = null, bestOv = 0;
        for(const c of fits){ let ov = 0; themeOf(defs[c]).forEach(x=> { if(th.has(x)) ov++; });
          if(ov > 0 && (!best || rk(c) > rk(best) || (rk(c) === rk(best) && ov > bestOv))){ best = c; bestOv = ov; } }
        if(!best) best = fits[0] || null;
        out[id]--; if(out[id] <= 0) delete out[id]; extra--;
        if(best) out[best] = (out[best]||0) + 1;
        swaps.push({from: id, to: best});
      }
      if(extra <= 0) break;
    }
  });
  return {deck: out, swaps};
}
function ghostIdentity(seed){
  const r = mulberry32(seed ^ 0x9e3779b9);
  return {name: GHOST_NAMES[Math.floor(r()*GHOST_NAMES.length)] + ' ' + String.fromCharCode(65 + Math.floor(r()*26)) + '.',
          avatar: {character: AVATAR_CHARS[Math.floor(r()*AVATAR_CHARS.length)], color: AVATAR_COLORS[Math.floor(r()*AVATAR_COLORS.length)], title: 'newcomer'}};
}
const THEMED_GHOSTS = [
  {id:'beach-tide', name:"Brine the Beachcomber", stage:0, avatar:{character:'mouse', color:'river', title:'newcomer'}, theme:"Beach tide: gulls, crabs, seals and snails of the shingle",
   deck:{"garden-snail":3,"gull-thief":3,"fiddler-crab-swarm":3,"harbor-seal":2,"puffin-diver":2,"conch-crawler":2,"kittiwake-flock":3,"shell-cracker":2}},
  {id:'whimsy', name:"Fizz the Prankster", stage:0, avatar:{character:'mouse', color:'blossom', title:'newcomer'}, theme:"Whimsy parade: the strangest, silliest creatures in the game",
   deck:{"crossed-eyes":3,"trash-panda-trickster":3,"fleetfootd":3,"sheep":2,"wrong-way-salmon":2,"teatime-toad":2,"inside-out-hedgehog":2,"ferry-toll-frog":3}},
  {id:'cave-dwellers', name:"Echo Sedge", stage:1, avatar:{character:'mouse', color:'night', title:'newcomer'}, theme:"Cave dwellers: bats, moles and things that never see the sun",
   deck:{"star-nosed-mole":3,"echo-screecher":2,"barrow-leech-bat":3,"cave-olm":3,"sulfur-cinder-moth":2,"blind-cave-fish":3,"echo-matriarch":2,"anvil-thrush":2}},
  {id:'dune-raiders', name:"Dune Teasel", stage:1, avatar:{character:'mouse', color:'sun', title:'newcomer'}, theme:"Desert: jackals, scorpions and glass-dune hunters",
   deck:{"dust-hyena":3,"hoopoe-herald":3,"antlion-pit":2,"horned-lizard":2,"plains-zebra":3,"cricket-drummer":2,"roadrunner-courier":2,"dromedary":3}},
  {id:'gatorback-choir', name:"Fen Nettle", stage:1, avatar:{character:'otter', color:'moss', title:'newcomer'}, theme:"Swamp: gators, vipers and frogs of the bog",
   deck:{"caiman-hatchling":3,"snapper-hatchling":3,"grass-viper":3,"swamp-alligator":3,"mangrove-mudskipper":2,"booming-bittern":2,"constrictor-coil":2,"muskrat-lodgekeeper":2}},
  {id:'hummingbird-flyers', name:"Ruby Wren", stage:2, avatar:{character:'hummingbird', color:'berry', title:'newcomer'}, theme:"Hummingbird flyers: the nectar squadron",
   deck:{"crimson-wing-recruit":3,"cobalt-talon-fledgling":3,"nectar-sipper":3,"violet-vane-fletcher":3,"sunfeather-scout":2,"gold-throated-acolyte":2,"petal-fletcher":2,"hummingbird-needler":2}},
  {id:'otter-faction', name:"Rivergate Rowan", stage:2, avatar:{character:'otter', color:'river', title:'newcomer'}, theme:"Otter faction: the Rivergate guard and its river folk",
   deck:{"otter-kit":3,"otter-paddler":3,"otter-netmender":3,"otter-ferryman":2,"shellwright-apprentice":2,"otter-flag-bearer":2,"otter-angler":2,"beaver-feller":3}},
  {id:'talon-wing', name:"Kestrel Hollis", stage:3, avatar:{character:'hummingbird', color:'sun', title:'newcomer'}, theme:"Raptors: hawks, eagles and kestrels",
   deck:{"red-billed-chough":2,"peregrine-stooper":2,"hawk-arrowkeeper":2,"golden-eagle-diver":2,"cormorant":3,"battlement-heron":3,"caiman-hatchling":2,"farm-dog":2,"eagle-owl-quartermaster":2}},
  {id:'thorn-hedge', name:"Bramble Quill", stage:3, avatar:{character:'mouse', color:'moss', title:'newcomer'}, theme:"Thornbound hedge: hedgehogs, porcupines and the briar maze",
   deck:{"bramble-hoglet":3,"inside-out-hedgehog":2,"quillguard":2,"thorn-shrike":2,"mouse-sapper":3,"briarback-hedgehog":3,"quillback-elder":3,"sleepless-shrew":2}},
  {id:'ashfall-legion', name:"Cinder Marlow", stage:4, avatar:{character:'mouse', color:'berry', title:'newcomer'}, theme:"Volcano: salamanders, wyrms and ember hunters",
   deck:{"cinder-stoker":3,"cinder-gecko":3,"ashbone-ghoul":2,"fire-salamander":4,"magma-salamander":2,"ember-jackal":2,"rimefire-salamander":1,"phoenix-fledgling":1,"magma-titan":1,"battlement-heron":1}},
  {id:'deep-tide', name:"Abyssal Aster", stage:4, avatar:{character:'otter', color:'violet', title:'newcomer'}, theme:"Ocean: cephalopods, jellies and the deep reef",
   deck:{"krill-swarm":3,"tide-spirit":2,"blue-ringed-octopus":3,"octopus-tactician":2,"colossal-squid":1,"horseshoe-crab":3,"moon-jelly":2,"electric-ray":2,"ur-elk":2}},
  {id:'frost-pack', name:"Frostbite Fern", stage:5, avatar:{character:'otter', color:'frost', title:'newcomer'}, theme:"Frost pack: wolves, foxes and ermine of the tundra",
   deck:{"snow-ermine":3,"lemming-swarm":2,"snowshoe-hare":2,"mountain-hare":2,"lone-grey-wolf":1,"harp-seal-pup":2,"boreal-elk":2,"dhole-matriarch":2,"ice-crevasse-wolf":2,"ironmaw-warwolf":1,"greenland-shark":1}},
  {id:'redwood-charge', name:"Redwood Rook", stage:5, avatar:{character:'otter', color:'acorn', title:'newcomer'}, theme:"Redwood charge: bears, boars and stags",
   deck:{"bear-cub":3,"fox-kit":3,"fawn-scout":2,"grizzly-vanguard":2,"berserker-boar":2,"bramblewood-lynx":2,"elderhorn-monarch":1,"quill-thorn-boar":3,"boreal-elk":2}},
  {id:'ant-colony', name:"Marching Mags", stage:6, avatar:{character:'mouse', color:'acorn', title:'newcomer'}, theme:"Ants swarm: workers, scouts and soldiers in numbers",
   deck:{"worker-ant":3,"ant-scout":3,"forager-ant":3,"soldier-ant":2,"fire-ant-raft":2,"tunnel-ant":3,"pill-bug":2,"ant-hill":2}},
  {id:'goldfeather-guard', name:"Gilded Juniper", stage:6, avatar:{character:'hummingbird', color:'sun', title:'newcomer'}, theme:"Goldfeather guard: the Magnate's duck knights",
   deck:{"pond-duck":2,"duckling":3,"duckling-squadron":2,"tax-collector-teal":2,"mallard-halberdier":2,"mallard-marauder":1,"gilded-swan-knight":1,"iron-warden":1,"duck-paddler":2,"stoat-cutthroat":2,"pine-marten":2}},
  {id:'hive-swarm', name:"Honeycomb Hazel", stage:6, avatar:{character:'hummingbird', color:'sun', title:'newcomer'}, theme:"Hive swarm: bees, wasps and butterflies",
   deck:{"honey-bee":3,"bee-sentry":3,"bee-forager":3,"bee-knight":3,"apollo-butterfly":1,"fungus-gnat-cloud":3,"hercules-beetle":2,"antlion-pit":2}}
];
let PVP_DECKS = [];
function stageFromGauntlet(w){ return w < 60 ? 3 : w < 70 ? 4 : w < 80 ? 5 : 6; }
function registerPvpDecks(list){
  const used = new Set();
  PVP_DECKS = (list||[]).map(d=>{ let who = ghostIdentity(hashStr('pvp2:'+d.id));
    for(let k=1; used.has(who.name) && k<50; k++) who = ghostIdentity(hashStr('pvp2:'+d.id+':'+k));
    used.add(who.name);
    return {id:d.id, name: who.name, stage: stageFromGauntlet(d.gauntletWin), avatar: who.avatar, theme: d.name, deck: Object.assign({}, d.cards), leaders: d.leader ? [d.leader] : []}; });
}
function themedGhostsFor(defs, stage, epoch){
  const list = THEMED_GHOSTS.concat(PVP_DECKS).filter(g=> g.stage === stage && !validateDeck(defs, g.deck, g.leaders).length);
  if(list.length < 2) return list;
  const off = hashStr('themed:'+epoch+':'+stage) % list.length;
  return list.slice(off).concat(list.slice(0, off));
}
function deckPower(defs, deck){ let s = 0, n = 0; Object.keys(deck).forEach(id=>{ if(defs[id]){ s += cardPower(defs[id])*deck[id]; n += deck[id]; } }); return n ? s/n : 0; }
function seedGhosts(defs, stage, count, epoch, opts){
  const out = [];
  const themed = (opts && opts.themed) ? themedGhostsFor(defs, stage, epoch||0).slice(0, count) : [];
  themed.forEach(g=>{
    out.push({id:`themed:${g.id}`, owner:`themed-${g.id}`, name: g.name, avatar: Object.assign({}, g.avatar), deck: Object.assign({}, g.deck), leaders: (g.leaders||[]).slice(), stage, source:'seed', theme: g.theme});
  });
  for(let i=0;out.length<count;i++){
    const seed = hashStr(`ghost:${epoch||0}:${stage}:${i}`);
    const who = ghostIdentity(seed);
    out.push({id:`seed:${epoch||0}:${stage}:${i}`, owner:`seed-${stage}-${i}`, name: who.name, avatar: who.avatar, deck: generateGhostDeck(defs, stage, seed), stage, source:'seed'});
  }
  return out;
}
function buildStagePool(defs, stage, recorded, now, opts){
  opts = opts || {};
  const min = opts.min || ASYNC.MIN_ACTIVE_PER_STAGE;
  const cutoff = now - ASYNC.ACTIVE_DAYS*DAY;
  const latest = {};
  (recorded||[]).forEach(g=>{
    if(!g || g.stage!==stage || !(g.at>=cutoff) || validateDeck(defs, g.deck, g.leaders).length) return;
    if(!latest[g.owner] || latest[g.owner].at < g.at) latest[g.owner] = g;
  });
  const real = Object.values(latest).map(g=> Object.assign({source:'player'}, g));
  const epoch = Math.floor(now / (7*DAY));
  const seeded = real.length >= min ? [] : seedGhosts(defs, stage, min - real.length, epoch, {themed:true});
  const decks = real.concat(seeded);
  return {stage, decks, real: real.length, seeded: seeded.length, active: decks.length};
}
function pickOpponent(pool, seed, excludeOwners){
  const ex = new Set(excludeOwners||[]);
  const options = pool.decks.filter(g=> !ex.has(g.owner));
  const list = options.length ? options : pool.decks;
  return list[mulberry32(seed)() * list.length | 0] || null;
}
function newAsyncRun(now){ return {wins:0, losses:0, faced:[], startedAt: now}; }
function asyncRunOver(run){ return run.wins >= ASYNC.MAX_WINS || run.losses >= ASYNC.MAX_LOSSES; }
function recordAsyncGhost(recorded, entry, keep){
  const list = (recorded||[]).filter(g=> !(g.owner===entry.owner && g.stage===entry.stage));
  list.push(entry);
  return list.sort((a,b)=> b.at - a.at).slice(0, keep || 200);
}
function raidCycle(now){ return Math.floor(now / (RAID.CYCLE_DAYS*DAY)); }
function featuredRaidBoss(bosses, now){ return bosses.length ? bosses[raidCycle(now) % bosses.length] : null; }
function raidPoolMax(boss){ return (boss.hqHp||200) * RAID.POOL_MULT; }
function simulateRaidFight(Engine, defs, boss, deck, castleHp, seed){
  const rnd = mulberry32(seed);
  const engine = Engine.makeSimEngine(Object.assign({}, defs), rnd, {recordEvents:false, suddenDeathCastles:false});
  const sideOf = id=> id===1 ? 'A' : 'B';
  const players = {1: engine.newPlayer(1, deck), 2: engine.newPlayer(2, boss.deck, {id:'raid-'+boss.id, name:boss.name, health:castleHp, effects:{}})};
  const stats = {};
  engine.draw(players[1], 3, 'A', stats, null); engine.draw(players[2], 3, 'B', stats, null);
  let round = 1, over = false;
  for(; round<=60 && !over; round++){
    if(engine.setSuddenDeath) engine.setSuddenDeath(round >= 20);
    [1,2].forEach(p=>{ players[p].playedThisTurn = false; players[p].discardUsedThisTurn = false; });
    engine.aiTakeTurn(players, sideOf, 1, stats, null);
    engine.aiTakeTurn(players, sideOf, 2, stats, null);
    over = engine.resolveCombat(players, sideOf, stats, null, round%2===0 ? 1 : 2);
    if(!over){ engine.draw(players[1], 1, 'A', stats, null); engine.draw(players[2], 1, 'B', stats, null); }
  }
  const dealt = Math.max(0, castleHp - Math.max(0, players[2].hq.hp));
  return {damage: dealt, won: players[2].hq.hp<=0, rounds: round-1};
}
function raidState(Engine, defs, boss, attempts, now){
  const cycle = raidCycle(now);
  const max = raidPoolMax(boss);
  const mine = (attempts||[]).filter(a=> a && a.bossId===boss.id && a.cycle===cycle && !validateDeck(defs, a.deck).length).sort((a,b)=> a.at - b.at);
  const need = RAID.MIN_RAIDERS;
  const stage = Math.min(ASYNC.MAX_WINS-1, Math.floor((boss.strength||1)/2));
  const seeds = seedGhosts(defs, stage, need, `raid:${boss.id}:${cycle}`);
  let pool = max;
  const party = [];
  const seedFights = seeds.map((g,i)=> simulateRaidFight(Engine, defs, boss, g.deck, boss.hqHp, hashStr(`raidfight:${boss.id}:${cycle}:${i}`)));
  const seedTotal = seedFights.reduce((t,f)=> t + f.damage, 0);
  const scale = seedTotal > max*RAID.SEED_SHARE ? (max*RAID.SEED_SHARE) / seedTotal : 1;
  seeds.forEach((g,i)=>{
    const dmg = Math.floor(seedFights[i].damage * scale);
    pool -= dmg;
    party.push({owner:g.owner, name:g.name, avatar:g.avatar, deck:g.deck, damage:dmg, won:seedFights[i].won && scale===1, source:'seed'});
  });
  mine.forEach(a=>{
    const dmg = Math.max(0, Math.min(pool, a.damage|0));
    pool -= dmg;
    party.push({owner:a.owner, name:a.name, avatar:a.avatar, deck:a.deck, damage:dmg, won:!!a.won, source: a.source || 'player', at:a.at});
  });
  pool = Math.max(0, pool);
  return {boss, cycle, max, remaining: pool, defeated: pool<=0, party, nextCastleHp: Math.min(pool, boss.hqHp)};
}
function recordRaidAttempt(attempts, entry, keep){ return (attempts||[]).concat([entry]).slice(-(keep||300)); }
const PVP = {RANK_MEAN:1500, RANK_SD:300, Z_EDGES:[-1.5, -0.75, 0, 0.75, 1.5], MIN_TIER_POOL:6, LEVEL_PULL:0.6, K:24};
function tierIndexForRating(r){ const z = ((Number(r)||PVP.RANK_MEAN) - PVP.RANK_MEAN) / PVP.RANK_SD; const i = PVP.Z_EDGES.findIndex(e=> z < e); return i===-1 ? PVP.Z_EDGES.length : i; }
function tierMidRating(t){ const e = PVP.Z_EDGES; const lo = t===0 ? e[0]-0.75 : e[t-1], hi = t===e.length ? e[e.length-1]+0.75 : e[t]; return Math.round(PVP.RANK_MEAN + ((lo+hi)/2)*PVP.RANK_SD); }
function simpleDeckLevel(defs, deck){ const W = {starter:1, common:1, uncommon:2, quest:2, rare:3, veryrare:4, superrare:5, epic:6, heroic:7, unique:8, special:3, devlegendary:8, devancient:10, eventlegendary:8, eventrare:3, questunique:8, legendary:8, mythic:9, ancient:10}; let t = 0; Object.keys(deck||{}).forEach(id=>{ const d = defs[id]; if(d) t += (deck[id]|0) * (W[d.rarity||'common']||1); }); return t; }
function matchPvp(me, candidates, seed, excludeOwners){
  const myTier = tierIndexForRating(me.rating);
  const ex = new Set(excludeOwners||[]);
  const all = (candidates||[]).filter(c=> c && !ex.has(c.owner));
  let pool = [], widen = 0;
  for(; widen<=5; widen++){
    pool = all.filter(c=> Math.abs(tierIndexForRating(c.rating) - myTier) <= widen);
    if(pool.length >= PVP.MIN_TIER_POOL || pool.length===all.length) break;
  }
  if(!pool.length) return {opponent:null, pool, tierUsed: myTier, widened: widen};
  const myLvl = Math.max(1, me.deckLevel||1), scale = Math.max(8, myLvl*0.25);
  const weights = pool.map(c=> (1-PVP.LEVEL_PULL) + PVP.LEVEL_PULL * Math.exp(-Math.abs((c.deckLevel||myLvl) - myLvl) / scale));
  const total = weights.reduce((a,b)=> a+b, 0);
  let x = mulberry32(seed>>>0)() * total, k = 0;
  while(k < pool.length-1 && x >= weights[k]){ x -= weights[k]; k++; }
  return {opponent: pool[k], pool, tierUsed: myTier, widened: widen};
}
function eloUpdate(myRating, oppRating, won, draw){
  const exp = 1 / (1 + Math.pow(10, ((oppRating||PVP.RANK_MEAN) - myRating) / 400));
  const score = draw ? 0.5 : (won ? 1 : 0);
  const delta = Math.round(PVP.K * (score - exp));
  return {newRating: myRating + delta, delta};
}
function seedPvpStrangers(defs, tier, count, epoch){
  const stage = Math.round(tier * (ASYNC.MAX_WINS-1) / PVP.Z_EDGES.length);
  return seedGhosts(defs, stage, count, 'pvp:'+tier+':'+(epoch||0), {themed:true}).map((g,i)=> Object.assign(g, {owner:`pvpseed-${tier}-${i}`, rating: tierMidRating(tier) + ((i*37)%120) - 60, deckLevel: simpleDeckLevel(defs, g.deck)}));
}
const api = {THEMED_GHOSTS, themedGhostsFor, registerPvpDecks, stageFromGauntlet, PVP, tierIndexForRating, tierMidRating, simpleDeckLevel, matchPvp, eloUpdate, seedPvpStrangers, ASYNC, RAID, DECK_SIZE, RARITY_MAX_COPIES, mulberry32, hashStr, cardPower, deckPower, validateDeck, fitDeckToRankCaps, rankBlocks, capOf, fieldable, generateGhostDeck, ghostIdentity, seedGhosts,
  buildStagePool, pickOpponent, newAsyncRun, asyncRunOver, recordAsyncGhost, raidCycle, featuredRaidBoss, raidPoolMax, simulateRaidFight, raidState, recordRaidAttempt};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodGhosts = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
(function(root){
'use strict';
const AB = {
  START_HP:5, WIN_GOAL:10, HARD_STOP:100, EARLY_FIGHTS:3, EARLY_LOSS:1, LATE_LOSS:2,
  PICKS:10, COPIES_PER_PICK:1, DECK_SIZE:10, BENCH_SIZE:6, CASTLE_GROWTH:0.10, SUB_LEADER_ROUND:4, FIGHT_ROUND_CAP:60, SUDDEN_DEATH_ROUND:20,
  MIN_ACTIVE_PER_STAGE:12, ACTIVE_DAYS:14,
  BOON_PASSIVES: [
    {key:'armor', value:2, label:'Armor 2'}, {key:'thorns', value:2, label:'Thorns 2'},
    {key:'poison', value:1, label:'Poison 1'}, {key:'flying', value:true, label:'Flying'},
    {key:'regen', value:2, label:'Regeneration 2'}, {key:'bleed', value:1, label:'Bleed 1'},
    {key:'quick', value:true, label:'Speed 2'}, {key:'guardian', value:true, label:'Guardian'},
    {key:'crit', value:true, label:'Critical hits'}, {key:'rage', value:true, label:'Rage'},
  ],
};
const DAY = 24*3600*1000;
const RARITY_LEVEL_WEIGHT = {starter:1, common:1, uncommon:2, quest:2, rare:3, veryrare:4, superrare:5, epic:6, heroic:7, unique:8, questunique:8, legendary:8, mythic:9, ancient:10, special:3, devlegendary:8, devancient:10, eventlegendary:8, eventrare:3};
function rarityWeight(d){ return RARITY_LEVEL_WEIGHT[(d && d.rarity) || 'common'] || 1; }
function deckLevelOf(defs, counts, levelOf, leaders){
  let total = 0;
  Object.keys(counts||{}).forEach(id=>{ const d = defs[baseId(id)]; if(d) total += (counts[id]||0) * rarityWeight(d) * Math.max(1, levelOf(baseId(id))||1); });
  (leaders||[]).forEach(id=>{ const d = defs[baseId(id)]; if(d) total += 2 * rarityWeight(d) * Math.max(1, levelOf(baseId(id))||1); });
  return total;
}
function deckTotal(counts){ return Object.values(counts||{}).reduce((a,b)=> a+(b|0), 0); }
const NAMES = ['Moss','Briony','Pip','Thistle','Rook','Fern','Juniper','Wren','Hazel','Sorrel','Bracken','Tansy','Nettle','Clover','Sedge','Rowan','Teasel','Willow','Aster','Quill','Hollis','Marlow','Pebble','Kestrel'];
const AV_CHARS = ['otter','hummingbird','mouse'], AV_COLORS = ['acorn','berry','river','moss','violet','sun','blossom','frost','night'];
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function hashStr(s){ let h = 2166136261; for(let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h>>>0; }
function rngFor(...parts){ return mulberry32(hashStr(parts.join('|'))); }
function power(d){ const fx = Object.keys(d.effects||{}).length; return ((d.attack||0) + (d.health||0)*0.45 + fx*1.5) / (1 + 0.3*(d.wait||0)) - 0.6*(d.cost||0); }
function pool(defs){ const pw = {};   const ids = Object.keys(defs).filter(id=> defs[id] && !defs[id].token && !defs[id].test && !defs[id].hallOfFame && !defs[id].pool   &&!String(id).includes('~')); ids.forEach(id=> pw[id] = power(defs[id])); return ids.sort((a,b)=> pw[a]-pw[b] || (a<b?-1:1)); }
function pickN(r, arr, n, exclude){ const ex = new Set(exclude||[]); const out = []; let guard = 0; while(out.length<n && guard++<500){ const v = arr[Math.floor(r()*arr.length)]; if(!ex.has(v) && !out.includes(v)) out.push(v); } return out; }
function baseId(id){ return String(id).split('~')[0]; }
function Bud(){ return root && root.BramblewoodBudget || (typeof require === 'function' ? require('./bramblewood-budget.js') : null); }
function deckHeld(run){ const held = {}; Object.keys(run.deck||{}).forEach(id=>{ held[baseId(id)] = (held[baseId(id)]||0) + (run.deck[id]|0); }); return held; }
function rankBlocked(defs, run, id){ const B = Bud(); if(!B || !defs) return false; return !!B.deckRankBlock(deckHeld(run), baseId(id), defs, [run.leader, run.subLeader].filter(Boolean)); }
function rankBlockedIds(defs, run){ const B = Bud(); if(!B) return [];
  const held = deckHeld(run), leaders = [run.leader, run.subLeader].filter(Boolean);
  return Object.keys(defs).filter(id=> defs[id] && B.deckRankCapOf(defs[id].rarity) && B.deckRankBlock(held, id, defs, leaders)); }
function newRun(seed, now){
  return {id:'ab'+(seed>>>0).toString(36), seed:seed>>>0, startedAt:now||0, phase:'draft', step:0,
    hp:AB.START_HP, wins:0, losses:0, fights:0, castle:null, leader:null, subLeader:null,
    deck:{}, bench:{}, levels:{}, patches:{}, endless:false, over:false, overReason:null, subSwappedAt:-1, history:[], pendingBoons:null};
}
const DRAFT_STEPS = 3 + AB.PICKS;
function draftStepKind(step){ return step===0 ? 'castle' : step===1 ? 'leader' : step===2 ? 'subLeader' : 'card'; }
function draftOffers(defs, characters, run){
  const kind = draftStepKind(run.step);
  const r = rngFor(run.seed, 'draft', run.step);
  if(kind==='castle') return {kind, options: pickN(r, Object.keys(characters).sort(), Math.min(3, Object.keys(characters).length))};
  const ids = pool(defs);
  if(kind==='leader' || kind==='subLeader'){
    const top = ids.slice(Math.floor(ids.length*0.6));
    return {kind, options: pickN(r, top, 3, [run.leader].concat(rankBlockedIds(defs, run)))};
  }
  const i = run.step - 3, t = i / Math.max(1, AB.PICKS-1);
  const band = ids.slice(Math.floor(ids.length*(0.05 + 0.35*t)), Math.ceil(ids.length*(0.55 + 0.4*t)));
  return {kind, options: pickN(r, band, 3, [run.leader, run.subLeader].concat(rankBlockedIds(defs, run)))};
}
function applyDraftPick(run, choice){
  const kind = draftStepKind(run.step);
  if(kind==='castle') run.castle = choice;
  else if(kind==='leader') run.leader = choice;
  else if(kind==='subLeader') run.subLeader = choice;
  else { if(deckTotal(run.deck) < AB.DECK_SIZE) run.deck[choice] = (run.deck[choice]||0) + AB.COPIES_PER_PICK; else run.bench[choice] = (run.bench[choice]||0) + AB.COPIES_PER_PICK; }
  run.step++;
  if(run.step >= DRAFT_STEPS) run.phase = 'prep';
  return run;
}
function lossPenalty(fightNumber){ return fightNumber <= AB.EARLY_FIGHTS ? AB.EARLY_LOSS : AB.LATE_LOSS; }
function boonOffers(defs, run){
  const r = rngFor(run.seed, 'boon', run.fights);
  const cards = Object.keys(run.deck).concat(Object.keys(run.bench||{})).map(baseId).filter((v,i,a)=> a.indexOf(v)===i);
  const targets = cards.concat([run.leader, run.subLeader].filter(Boolean));
  const pickCard = ()=> targets[Math.floor(r()*targets.length)];
  const dupTarget = cards[Math.floor(r()*cards.length)];
  const passive = AB.BOON_PASSIVES[Math.floor(r()*AB.BOON_PASSIVES.length)];
  let passiveTarget = pickCard(), guard = 0;
  while(guard++<10 && defs[passiveTarget] && defs[passiveTarget].effects && defs[passiveTarget].effects[passive.key]!=null) passiveTarget = pickCard();
  return [
    {type:'dup', card: dupTarget, label:'Duplicate a card'},
    {type:'buff', card: pickCard(), atk:1, hp:1, label:'+1/+1'},
    {type:'passive', card: passiveTarget, key: passive.key, value: passive.value, label:'Add ' + passive.label},
  ];
}
function applyBoon(run, boon, defs){
  if(!boon) return run;
  const p = run.patches[boon.card] = run.patches[boon.card] || {atk:0, hp:0, add:{}};
  run.bench = run.bench || {}; run.levels = run.levels || {};
  if(boon.type==='dup'){
    if(deckTotal(run.deck) < AB.DECK_SIZE && !rankBlocked(defs, run, boon.card)) run.deck[boon.card] = (run.deck[boon.card]||0) + 1;
    else if(deckTotal(run.bench) < AB.BENCH_SIZE) run.bench[boon.card] = (run.bench[boon.card]||0) + 1;
  }
  else if(boon.type==='buff'){ p.atk += boon.atk; p.hp += boon.hp; run.levels[boon.card] = (run.levels[boon.card]||1) + 1; }
  else if(boon.type==='passive'){ p.add[boon.key] = boon.value; run.levels[boon.card] = (run.levels[boon.card]||1) + 1; }
  if(!p.atk && !p.hp && !Object.keys(p.add).length) delete run.patches[boon.card];
  run.pendingBoons = null;
  return run;
}
function moveToBench(run, id){ run.bench = run.bench||{}; if(!(run.deck[id]>0) || deckTotal(run.bench) >= AB.BENCH_SIZE) return false; run.deck[id]--; if(!run.deck[id]) delete run.deck[id]; run.bench[id] = (run.bench[id]||0) + 1; return true; }
function moveToDeck(run, id, defs){ run.bench = run.bench||{}; if(!(run.bench[id]>0) || deckTotal(run.deck) >= AB.DECK_SIZE || rankBlocked(defs, run, id)) return false; run.bench[id]--; if(!run.bench[id]) delete run.bench[id]; run.deck[id] = (run.deck[id]||0) + 1; return true; }
function runDeckLevel(defs, run){ return deckLevelOf(defs, run.deck, id=> (run.levels||{})[id]||1, [run.leader, run.subLeader].filter(Boolean)); }
function castleHealthFor(baseHealth, fightsPlayed){ return Math.round(baseHealth * (1 + AB.CASTLE_GROWTH * (fightsPlayed||0))); }
function subLeaderOffers(defs, run){
  const ids = pool(defs);
  const top = ids.slice(Math.floor(ids.length*0.55));
  return pickN(rngFor(run.seed, 'sub', run.fights), top, 2, [run.leader, run.subLeader]);
}
function canSwapSubLeader(run){ return run.phase==='prep' && run.subSwappedAt !== run.fights; }
function swapSubLeader(run, id){ if(!canSwapSubLeader(run)) return false; run.subLeader = id; run.subSwappedAt = run.fights; return true; }
function sideDefs(baseDefs, tag, patches){
  const extra = {}, map = {};
  Object.keys(patches||{}).forEach(b=>{
    const d = baseDefs[b]; if(!d) return;
    const p = patches[b], id = b + '~' + tag;
    extra[id] = Object.assign({}, d, {id, attack:(d.attack||0)+(p.atk||0), health:(d.health||0)+(p.hp||0),
      effects: Object.assign({}, d.effects||{}, p.add||{}), name: d.name + (p.atk||p.hp ? ` +${p.atk}/+${p.hp}` : '') + (Object.keys(p.add||{}).length ? ' ✦' : ''), token:false, abDerived:true});
    map[b] = id;
  });
  return {extra, idFor: b=> map[b] || b};
}
function snapshotSide(s){ return {castle:s.castle, leader:s.leader, subLeader:s.subLeader, deck:Object.assign({}, s.deck), bench:Object.assign({}, s.bench||{}), levels:Object.assign({}, s.levels||{}), fights: s.fights||0, patches: JSON.parse(JSON.stringify(s.patches||{}))}; }
function simulateFight(Engine, baseDefs, characters, me, opp, seed, engineOpts){
  const A = sideDefs(baseDefs, 'a', me.patches), B = sideDefs(baseDefs, 'b', opp.patches);
  const defs = Object.assign({}, baseDefs, A.extra, B.extra);
  const deckOf = (s, side)=>{ const out = {}; Object.keys(s.deck||{}).forEach(b=>{ out[side.idFor(baseId(b))] = (out[side.idFor(baseId(b))]||0) + s.deck[b]; }); return out; };
  const rnd = mulberry32(seed>>>0);
  const engine = Engine.makeSimEngine(defs, rnd, Object.assign({recordEvents:true}, engineOpts));
  const sideOf = id=> id===1 ? 'A' : 'B';
  const ch = (id, fights)=>{ const c = characters[id] || characters.castle || {id:'castle', health:30, effects:{}}; return Object.assign({}, c, {health: castleHealthFor(c.health||30, fights)}); };
  const players = {1: engine.newPlayer(1, deckOf(me, A), ch(me.castle, me.fights)), 2: engine.newPlayer(2, deckOf(opp, B), ch(opp.castle, opp.fights))};
  players[1].loopCards = []; players[2].loopCards = [];
  const stats = {}, events = [];
  const frames = [];
  const colsOf = pl=>{ const out = []; const put = (c, col)=> out.push(c.gap ? {col, gap:true} : {col, uid:c.uid, id:baseId(c.defId), hp:c.hp, maxHp:c.maxHp, atk:c.atk, wait:c.wait||0});
    pl.row.center.forEach(c=> put(c, 0)); pl.row.left.forEach((c,i)=> put(c, -(i+1))); pl.row.right.forEach((c,i)=> put(c, i+1)); return out.filter(x=> !x.gap); };
  const frame = (round, phase)=> frames.push({round, phase, hq:[players[1].hq.hp, players[2].hq.hp], sides:[colsOf(players[1]), colsOf(players[2])]});
  engine.draw(players[1], 3, 'A', stats, events); engine.draw(players[2], 3, 'B', stats, events);
  if(me.leader && defs[A.idFor(me.leader)]) engine.debugSpawnCard(players, sideOf, 1, A.idFor(me.leader), 'left', stats, events);
  if(opp.leader && defs[B.idFor(opp.leader)]) engine.debugSpawnCard(players, sideOf, 2, B.idFor(opp.leader), 'left', stats, events);
  let round = 1, over = false, lastSig = null, stalled = 0;
  for(; round<=AB.FIGHT_ROUND_CAP && !over; round++){
    if(engine.setSuddenDeath) engine.setSuddenDeath(round >= AB.SUDDEN_DEATH_ROUND);
    [1,2].forEach(p=>{ players[p].playedThisTurn = false; players[p].discardUsedThisTurn = false; });
    if(round===AB.SUB_LEADER_ROUND){
      if(me.subLeader && defs[A.idFor(me.subLeader)]) engine.debugSpawnCard(players, sideOf, 1, A.idFor(me.subLeader), 'right', stats, events);
      if(opp.subLeader && defs[B.idFor(opp.subLeader)]) engine.debugSpawnCard(players, sideOf, 2, B.idFor(opp.subLeader), 'right', stats, events);
    }
    events.push({type:'roundStart', round});
    engine.aiTakeTurn(players, sideOf, 1, stats, events);
    engine.aiTakeTurn(players, sideOf, 2, stats, events);
    frame(round, 'play');
    over = engine.resolveCombat(players, sideOf, stats, events, round%2===0 ? 1 : 2);
    frame(round, 'combat');
    if(over) break;
    if(Engine.boardSignature){ const sig = Engine.boardSignature(players); stalled = (sig===lastSig && Engine.noActionsLeft(players)) ? stalled+1 : 0; lastSig = sig; if(stalled>=2) break; }
    engine.draw(players[1], 1, 'A', stats, events); engine.draw(players[2], 1, 'B', stats, events);
  }
  const a = players[1].hq.hp<=0, b = players[2].hq.hp<=0;
  let winner = over ? (a&&b ? 0 : a ? 2 : 1) : 0;
  if(winner===0 && !(a&&b)){ const h1 = players[1].hq.hp/players[1].hq.maxHp, h2 = players[2].hq.hp/players[2].hq.maxHp; winner = h1===h2 ? 0 : (h1>h2 ? 1 : 2); }
  const dmgBy = {};
  events.forEach(e=>{ if((e.type==='hit' || e.type==='hitHQ') && e.side==='A' && e.attDefId){ const k = baseId(e.attDefId); dmgBy[k] = (dmgBy[k]||0) + (e.dmg||e.amount||0); } });
  const mvp = Object.keys(dmgBy).sort((x,y)=> dmgBy[y]-dmgBy[x])[0] || null;
  return {winner, rounds: Math.min(round, AB.FIGHT_ROUND_CAP), hp:[Math.max(0,players[1].hq.hp), Math.max(0,players[2].hq.hp)], maxHp:[players[1].hq.maxHp, players[2].hq.maxHp], mvp, mvpDamage: mvp ? dmgBy[mvp] : 0, events, frames, stats};
}
function afterFight(run, result, oppName){
  run.fights++;
  const won = result.winner===1;
  if(won) run.wins++; else if(result.winner===2){ run.losses++; run.hp -= lossPenalty(run.fights); }
  run.history.push({n: run.fights, won, draw: result.winner===0, opp: oppName||'', rounds: result.rounds});
  if(run.hp <= 0){ run.hp = 0; run.over = true; run.overReason = 'out-of-health'; run.phase = 'over'; }
  else if(run.fights >= AB.HARD_STOP){ run.over = true; run.overReason = 'hard-stop'; run.phase = 'over'; }
  else if(run.wins >= AB.WIN_GOAL && !run.endless){ run.phase = 'goal'; }
  else run.phase = 'boon';
  return run;
}
function goEndless(run){ run.endless = true; run.phase = 'boon'; return run; }
function cashOut(run){ run.over = true; run.overReason = 'cashed-out'; run.phase = 'over'; return run; }
function runRewards(run){
  const w = run.wins;
  return {gold: 8*w + (w>=AB.WIN_GOAL ? 120 : 0), dust: w + (w>=AB.WIN_GOAL ? 10 : 0), metal: w>=AB.WIN_GOAL ? 2 : 0};
}
function ghostIdentity(seed){ const r = mulberry32(seed ^ 0x51ed); return {name: NAMES[Math.floor(r()*NAMES.length)] + ' ' + String.fromCharCode(65+Math.floor(r()*26)) + '.', avatar:{character:AV_CHARS[Math.floor(r()*3)], color:AV_COLORS[Math.floor(r()*AV_COLORS.length)], title:'newcomer'}}; }
function snapshotOf(run, owner, name, avatar, now){ return Object.assign(snapshotSide(run), {owner, name, avatar, stage: run.wins, at: now||0, source:'player'}); }
function seedGhost(defs, characters, stage, i, epoch){
  const seed = hashStr(`abghost:${epoch}:${stage}:${i}`);
  const run = newRun(seed, 0);
  const r = mulberry32(seed ^ 0x777);
  while(run.phase==='draft'){
    const off = draftOffers(defs, characters, run);
    const greedy = r() < Math.min(0.9, 0.25 + stage*0.08);
    const choice = greedy && off.kind!=='castle' ? off.options.slice().sort((a,b)=> power(defs[b])-power(defs[a]))[0] : off.options[Math.floor(r()*off.options.length)];
    applyDraftPick(run, choice);
  }
  const boons = stage + Math.floor(stage/3);
  for(let k=0;k<boons;k++){ run.fights = k; const offs = boonOffers(defs, run); applyBoon(run, offs[Math.floor(r()*offs.length)], defs); }
  run.fights = boons;
  const who = ghostIdentity(seed);
  return Object.assign(snapshotSide(run), {owner:`abseed-${stage}-${i}`, name: who.name, avatar: who.avatar, stage, source:'seed'});
}
function validSnapshot(defs, characters, g){
  if(!g || !g.deck || !characters[g.castle] || !defs[g.leader] || !defs[g.subLeader]) return false;
  const ids = Object.keys(g.deck); if(!ids.length || deckTotal(g.deck) > AB.DECK_SIZE + 2) return false;
  { const B = Bud(); if(B && B.deckRankOver(deckHeld(g), defs, [g.leader, g.subLeader].filter(Boolean)).length) return false; }
  return ids.every(id=> defs[baseId(id)]) && Object.keys(g.patches||{}).every(id=> defs[id]);
}
function opponentPool(defs, characters, stage, recorded, now){
  const cutoff = now - AB.ACTIVE_DAYS*DAY, latest = {};
  (recorded||[]).forEach(g=>{ if(!g || g.stage!==stage || !(g.at>=cutoff) || !validSnapshot(defs, characters, g)) return; if(!latest[g.owner] || latest[g.owner].at < g.at) latest[g.owner] = g; });
  const real = Object.values(latest);
  const epoch = Math.floor(now / (7*DAY));
  const seeded = [];
  for(let i=0; real.length + seeded.length < AB.MIN_ACTIVE_PER_STAGE; i++) seeded.push(seedGhost(defs, characters, stage, i, epoch));
  return {stage, decks: real.concat(seeded), real: real.length, seeded: seeded.length};
}
function pickOpponent(poolObj, seed, excludeOwners){
  const ex = new Set(excludeOwners||[]);
  const list = poolObj.decks.filter(g=> !ex.has(g.owner));
  const from = list.length ? list : poolObj.decks;
  return from[Math.floor(mulberry32(seed>>>0)()*from.length)] || null;
}
function recordGhost(recorded, entry, keep){
  const list = (recorded||[]).filter(g=> !(g.owner===entry.owner && g.stage===entry.stage));
  list.push(entry);
  return list.sort((a,b)=> b.at - a.at).slice(0, keep || 300);
}
const api = {RARITY_LEVEL_WEIGHT, rarityWeight, deckLevelOf, deckTotal, moveToBench, moveToDeck, runDeckLevel, castleHealthFor, AB, DRAFT_STEPS, newRun, draftStepKind, draftOffers, applyDraftPick, lossPenalty, boonOffers, applyBoon, subLeaderOffers, canSwapSubLeader, swapSubLeader,
  sideDefs, simulateFight, afterFight, goEndless, cashOut, runRewards, snapshotOf, seedGhost, validSnapshot, opponentPool, pickOpponent, recordGhost, baseId, power, hashStr};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodAutobattle = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
(function(root){
'use strict';
const DAY = 24*3600*1000;
const CYCLE_MS = 7*DAY;
function cycleOf(now){ return Math.floor(now / CYCLE_MS); }
function partTotal(p){ return Math.max(1, (p.bars|0) * (p.barHp|0)); }
const SCORING_DEFAULTS = {perInFightHp: 1, cap: 1000, overwhelmCap: 1000};
function contributionFor(def, dealt, overwhelmed, part, rank){
  const sc = Object.assign({}, SCORING_DEFAULTS, def.scoring || {}, (part && part.scoring) || {}), mult = raidRankMult(rank);
  if(overwhelmed) return Math.max(0, Math.round((Number(sc.overwhelmCap) || SCORING_DEFAULTS.overwhelmCap) * mult));
  const base = Math.max(0, Math.min(Number(sc.cap) || SCORING_DEFAULTS.cap, Math.round((dealt||0) * (Number(sc.perInFightHp) || 1))));
  return Math.max(0, Math.round(base * mult));
}
const WEAKEN_FLOOR_DEFAULT = 0.6;
function weakenFloor(def){ const v = def && def.tuning && def.tuning.weakenFloor; return (typeof v === 'number' && isFinite(v)) ? Math.max(0.1, Math.min(1, v)) : WEAKEN_FLOOR_DEFAULT; }
function bossWeakening(def, share){ const f = weakenFloor(def), s = Math.max(0, Math.min(1, share == null || !isFinite(Number(share)) ? 1 : Number(share))); return f + (1 - f) * s; }
function weakenShare(state, partId){
  if(!state) return 1; const ps = state.byId && state.byId[partId], sh = (a, b)=> b > 0 ? Math.max(0, Math.min(1, a / b)) : 1;
  return Math.min(ps ? sh(ps.remaining, ps.total) : 1, state.total ? sh(state.remaining, state.total) : 1);
}
const RAID_SHIELD_DEFAULT = 50;
function raidShieldMax(def, partId){
  const p = ((def && def.parts) || []).find(x=> x.id === partId), ok = v=> v != null && v !== '' && isFinite(Number(v));
  const v = p && ok(p.shield) ? Number(p.shield) : (def && ok(def.shield) ? Number(def.shield) : RAID_SHIELD_DEFAULT);
  return Math.max(0, Math.min(999, Math.round(v)));
}
function raidShield(def, state, partId){
  const max = raidShieldMax(def, partId), share = weakenShare(state, partId);
  return {max, share, shield: Math.max(0, Math.round(max * share))};
}
function weakenCard(d, w){
  if(!d || !(w > 0) || w >= 1) return d; const a = Number(d.attack) || 0;
  return Object.assign({}, d, {attack: a > 0 ? Math.max(1, Math.round(a * w)) : 0, health: Math.max(1, Math.round((Number(d.health) || 1) * w))});
}
const RB_TIER_DAMAGE = {participant: 500, competent: 2000, leading: 12500};
const RAID_SCALE_V = 3, RAID_SCALE_HP = 1100000 / 1360000, RB_BRAMBLE_HP = 420, RB_ELDERS_MAX = 50;
function migrateRaidScale(e, shipped){
  if(!e || typeof e !== 'object' || Number(e.scaleV) >= RAID_SCALE_V) return e;
  if(Number(e.scaleV) >= 2) return migrateRb2(JSON.parse(JSON.stringify(e)), shipped);
  const out = JSON.parse(JSON.stringify(e)); out.scaleV = RAID_SCALE_V;
  if(shipped){
    ['scoring', 'bossHpBonusMax', 'instanceCap', 'participation'].forEach(k=>{ if(k in shipped) out[k] = JSON.parse(JSON.stringify(shipped[k])); else delete out[k]; });
    (out.parts || []).forEach(p=>{ const sp = (shipped.parts || []).find(x=> x.id === p.id); if(!sp) return; p.bars = sp.bars; p.barHp = sp.barHp;
      if(p.scoring && !sp.scoring){ delete p.scoring.perInFightHp; if(!Object.keys(p.scoring).length) delete p.scoring; } });
  } else {
    out.scoring = Object.assign({}, out.scoring || {}, SCORING_DEFAULTS);
    (out.parts || []).forEach(p=>{ const tot = Math.max(1, (p.bars | 0) * (p.barHp | 0)), want = Math.max(10000, Math.round(tot * RAID_SCALE_HP / 10000) * 10000), bars = Math.max(1, p.bars | 0);
      p.barHp = Math.max(1000, Math.round(want / bars)); if(p.scoring){ delete p.scoring.perInFightHp; if(!Object.keys(p.scoring).length) delete p.scoring; } });
    if(out.participation) out.participation = Object.assign({}, out.participation, {damage: PARTICIPATION_DEFAULTS.damage, strongDamage: PARTICIPATION_DEFAULTS.strongDamage, leadDamage: PARTICIPATION_DEFAULTS.leadDamage});
    if(out.bossHpBonusMax) out.bossHpBonusMax = Math.round(out.bossHpBonusMax / 2);
    if(out.instanceCap === 100) out.instanceCap = INSTANCE_CAP_DEFAULT;
  }
  return migrateRb2(out, shipped);
}
function migrateRb2(out, shipped){
  out.scaleV = RAID_SCALE_V;
  if(!shipped) return out;
  (out.parts || []).forEach(p=>{ const sp = (shipped.parts || []).find(x=> x.id === p.id), want = sp && sp.fight && sp.fight.castleHp;
    if(want && p.fight && Number(p.fight.castleHp) === RB_BRAMBLE_HP) p.fight.castleHp = want; });
  if(Number(out.bossHpBonusMax) === RB_ELDERS_MAX && shipped.bossHpBonusMax != null) out.bossHpBonusMax = shipped.bossHpBonusMax;
  return out;
}
function raidState(def, attempts, now, opts){
  opts = opts || {};
  const cycle = opts.cycle!=null ? opts.cycle : cycleOf(now);
  const cycleStart = cycle * CYCLE_MS;
  const daysIn = Math.max(0, Math.min(7, (now - (opts.since != null ? Number(opts.since) : cycleStart)) / DAY));
  const since = opts.since != null ? Number(opts.since) : null, until = opts.until != null ? Number(opts.until) : Infinity;
  const tOf = a=> a.at != null && isFinite(Number(a.at)) ? Number(a.at) : cycleStart;
  const mine = (attempts||[]).filter(a=> a && a.raidId===def.id && a.cycle===cycle && (since == null || (tOf(a) >= since && tOf(a) < until)));
  const parts = {};
  (def.parts||[]).forEach(p=>{ parts[p.id] = {id:p.id, def:p, total: partTotal(p), real:0, standIn:0, attempts:0}; });
  mine.forEach(a=>{ const s = parts[a.part]; if(s){ s.real += Math.max(0, a.contribution|0); s.attempts++; } });
  const isEmpty = id=> parts[id] && (parts[id].total - parts[id].real - parts[id].standIn) <= 0;
  const pct = ((def.standIns||{}).perDayPct || 0) / 100;
  let changed = true, guard = 0;
  const order = (def.parts||[]).slice();
  while(changed && guard++ < 10){
    changed = false;
    order.forEach(p=>{
      const s = parts[p.id];
      const open = (p.lockedUntil||[]).every(isEmpty);
      const want = open ? Math.min(Math.max(0, s.total - s.real), Math.floor(s.total * pct * daysIn)) : 0;
      if(want !== s.standIn){ s.standIn = want; changed = true; }
    });
  }
  let total = 0, left = 0;
  const list = order.map(p=>{
    const s = parts[p.id];
    s.remaining = Math.max(0, s.total - s.real - s.standIn);
    s.locked = !(p.lockedUntil||[]).every(isEmpty);
    s.defeated = s.remaining <= 0;
    s.barsLeft = s.remaining / Math.max(1, p.barHp|0);
    total += s.total; left += s.remaining;
    return s;
  });
  const fraction = total ? left / total : 0;
  const stages = (def.stages||[]).slice().sort((a,b)=> b.at - a.at);
  let stage = null; stages.forEach(st=>{ if(fraction < st.at) stage = st; });
  const owners = {}, fights = {};
  mine.forEach(a=>{ owners[a.owner] = (owners[a.owner]||0) + (a.contribution|0); fights[a.owner] = (fights[a.owner]||0) + 1; });
  return {raid:def, cycle, parts:list, byId:parts, fraction, remaining:left, total, stage, defeated: left<=0, contributors: owners, fightsBy: fights, daysIn, since};
}
function contributionTier(state, owner){
  const entries = Object.entries(state.contributors).sort((a,b)=> b[1]-a[1]);
  const i = entries.findIndex(([o])=> o===owner);
  if(i<0) return null;
  const pct = (i+1) / entries.length;
  return pct <= 0.01 ? 'top1' : pct <= 0.10 ? 'top10' : pct <= 0.50 ? 'top50' : 'participant';
}
function claimableReward(def, state, owner, now){
  const tier = contributionTier(state, owner);
  if(!tier) return null;
  const rw = def.rewards || {};
  const over = cycleOf(now) > state.cycle;
  let base = null, kind = null;
  if(state.defeated){ base = rw.kill || {}; kind = 'kill'; }
  else if(over){ const pct = (rw.compensationPct!=null ? rw.compensationPct : 40) / 100; base = {}; Object.entries(rw.kill||{}).forEach(([k,v])=>{ if(typeof v==='number') base[k] = Math.round(v*pct); }); kind = 'compensation'; }
  else return null;
  const extra = ((rw.tiers||{})[tier]) || {};
  return {kind, tier, base, extra};
}
const STAGE_NUM_KEYS = {bossAtk:[-20, 50], bossHp:[-50, 200], extraVolley:[0, 3], castleHpPct:[-90, 200]};
function stageFieldOf(v, resolve){
  if(!v) return {};
  if(Array.isArray(v)) return v.reduce((o, x)=> Object.assign(o, stageFieldOf(x, resolve)), {});
  if(typeof v === 'string') return String(v).split(/[\s,]+/).filter(Boolean).reduce((o, k)=>{ const r = resolve ? resolve(k) : null; if(r && typeof r === 'object') Object.assign(o, r); else o[k] = true; return o; }, {});
  if(typeof v === 'object') return Object.assign({}, v);
  return {};
}
function stageRules(stage, opts){
  const raw = stage && stage.rules, list = Array.isArray(raw) ? raw : (raw && typeof raw === 'object') ? [raw] : [];
  const out = {}, resolve = opts && opts.fieldRules;
  list.forEach(r=>{ if(!r || typeof r !== 'object') return;
    if(r.stripAbilities) out.stripAbilities = true;
    Object.keys(STAGE_NUM_KEYS).forEach(k=>{ const n = Number(r[k]); if(r[k] == null || !isFinite(n) || !n) return; const [lo, hi] = STAGE_NUM_KEYS[k]; out[k] = Math.max(lo, Math.min(hi, Math.round((out[k] || 0) + n))); });
    if(r.field){ const f = stageFieldOf(r.field, resolve); if(Object.keys(f).length) out.field = Object.assign(out.field || {}, f); }
  });
  Object.keys(out).forEach(k=>{ if(out[k] === 0) delete out[k]; });
  return out;
}
function setStageRules(stage, vals){
  if(!stage) return stage; vals = vals || {};
  const raw = stage.rules, list = Array.isArray(raw) ? raw : (raw && typeof raw === 'object') ? [raw] : [];
  const merged = Object.assign({}, ...list.filter(r=> r && typeof r === 'object'));
  Object.keys(vals).forEach(k=>{ const v = vals[k];
    if(k === 'stripAbilities'){ delete merged[k]; if(v) merged[k] = true; }
    else if(k === 'field'){ delete merged[k]; if(v && (typeof v !== 'object' || Object.keys(v).length)) merged[k] = v; }
    else if(STAGE_NUM_KEYS[k]){ delete merged[k]; const n = Number(v), [lo, hi] = STAGE_NUM_KEYS[k]; if(v !== '' && v != null && isFinite(n) && Math.round(n)) merged[k] = Math.max(lo, Math.min(hi, Math.round(n))); }
  });
  stage.rules = Object.keys(merged).length ? [merged] : [];
  return stage;
}
function describeStage(stage, opts){
  const r = stageRules(stage, opts), bits = [], sg = n=> (n > 0 ? '+' : '') + n;
  const nm = (opts && opts.fieldName) || (k=> String(k).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, c=> c.toUpperCase()));
  if(r.stripAbilities) bits.push('the boss’s cards lose every ability');
  if(r.bossAtk && r.bossHp) bits.push(`every boss card ${sg(r.bossAtk)} Attack, ${sg(r.bossHp)} Health`);
  else if(r.bossAtk) bits.push(`every boss card ${sg(r.bossAtk)} Attack`);
  else if(r.bossHp) bits.push(`every boss card ${sg(r.bossHp)} Health`);
  if(r.extraVolley) bits.push(r.extraVolley === 1 ? 'its back two rows strike an extra time as each round starts' : `its back two rows strike ${r.extraVolley} extra times as each round starts`);
  if(r.field){ const names = [...new Set(Object.keys(r.field).filter(k=> r.field[k] !== false).map(k=> nm(k)).filter(Boolean))]; if(names.length) bits.push(names.join(' and ') + ' on the field'); }
  if(r.castleHpPct) bits.push(`your bramble ${r.castleHpPct > 0 ? '+' : '−'}${Math.abs(r.castleHpPct)}% Health`);
  if(!bits.length) return '';
  const s = bits.join('; '); return s.charAt(0).toUpperCase() + s.slice(1) + '.';
}
function fieldRulesFor(def, part, sr){
  const r = Object.assign({}, (def && def.fieldRules) || {}, (part && part.fieldRules) || {}, (sr && sr.field) || {});
  Object.keys(r).forEach(k=>{ if(r[k] === false || r[k] == null) delete r[k]; });
  return r;
}
function fightFor(def, state, partId, opts){
  const p = (def.parts||[]).find(x=> x.id===partId); if(!p) return null;
  const s = state.byId[partId] || {};
  const sr = stageRules(state.stage, opts);
  const out = {part:p, deck: Object.assign({}, (p.fight||{}).deck||{}), castleHp: (p.fight||{}).castleHp || 200, rounds: fightRounds(def, p), stripAbilities: !!sr.stripAbilities, locked: s.locked, defeated: s.defeated,
    stage: state.stage ? (state.stage.name || '') : null, stageRules: sr, bossAtk: sr.bossAtk || 0, bossHp: sr.bossHp || 0, extraVolley: sr.extraVolley || 0, castleHpPct: sr.castleHpPct || 0,
    fieldRules: fieldRulesFor(def, p, sr)};
  if(opts && opts.myCastleHp != null) out.myCastleHp = scaleCastle(opts.myCastleHp, out.castleHpPct);
  return out;
}
function scaleCastle(hp, pct){ hp = Number(hp) || 0; return pct ? Math.max(1, Math.round(hp * (1 + pct / 100))) : hp; }
function stageCard(d, f){ if(!d || !f || !(f.bossAtk || f.bossHp)) return d; return Object.assign({}, d, {attack: Math.max(0, (Number(d.attack) || 0) + (f.bossAtk || 0)), health: Math.max(1, (Number(d.health) || 1) + (f.bossHp || 0))}); }
const FIGHT_ROUNDS_DEFAULT = 20;
function fightRounds(def, p){ return Math.max(3, ((p && p.fight && p.fight.rounds) || (def && def.fightRounds) || FIGHT_ROUNDS_DEFAULT) | 0); }
function bossHpBonus(def, state, basic){
  const max = Math.max(0, Math.min(1000, Math.round(Number(def && def.bossHpBonusMax) || 0)));
  const fraction = state && state.total > 0 ? Math.max(0, Math.min(1, (Number(state.remaining) || 0) / state.total)) : 1;
  const b = Math.max(0, Math.round(Number(basic) || 0));
  return {bonus: Math.round(Math.max(0, max - b) * fraction), fraction, max, basic: b, health: b + Math.round(Math.max(0, max - b) * fraction)};
}
function validateRaid(def, defs){
  const errs = [];
  if(!def || !def.id) errs.push('missing id');
  if(!(def.parts||[]).length) errs.push('no parts');
  const ids = new Set((def.parts||[]).map(p=> p.id));
  (def.parts||[]).forEach(p=>{
    if(!(p.bars>0) || !(p.barHp>0)) errs.push(`${p.id}: bars and bar HP must be > 0`);
    (p.lockedUntil||[]).forEach(l=>{ if(!ids.has(l)) errs.push(`${p.id}: waits on unknown part ${l}`); if(l===p.id) errs.push(`${p.id}: waits on itself`); });
    const deck = (p.fight||{}).deck||{};
    if(!Object.keys(deck).length) errs.push(`${p.id}: empty fight deck`);
    if(defs) Object.keys(deck).forEach(id=>{ if(!defs[id]) errs.push(`${p.id}: unknown card ${id}`); });
  });
  const visiting = {}, done = {};
  const dfs = id=>{ if(done[id]) return false; if(visiting[id]) return true; visiting[id] = true; const p = def.parts.find(x=> x.id===id); const cyc = (p.lockedUntil||[]).some(dfs); done[id] = true; return cyc; };
  if((def.parts||[]).some(p=> dfs(p.id))) errs.push('parts wait on each other in a loop');
  return errs;
}
const RESPAWN_HOURS_DEFAULT = 24;
function respawnMs(def){ const h = Number(def && def.respawnHours); return Math.round((isFinite(h) && h > 0 ? Math.max(1, Math.min(168, h)) : RESPAWN_HOURS_DEFAULT) * 3600 * 1000); }
function killTimeOf(def, attempts, cycle, since, until){
  const dead = t=> raidState(def, attempts, t, {cycle, since, until: t + 1}).remaining <= 0;
  if(!(until > since) || !dead(until - 1)) return null;
  const times = (attempts || []).filter(a=> a && a.raidId === def.id && a.cycle === cycle).map(a=> Number(a.at) || 0).filter(t=> t >= since && t < until).sort((a, b)=> a - b);
  let lo = since, hi = until - 1, a = 0, b = times.length - 1, first = -1;
  while(a <= b){ const m = (a + b) >> 1; if(dead(times[m])){ first = m; b = m - 1; } else a = m + 1; }
  if(first >= 0){ hi = times[first]; if(first > 0) lo = times[first - 1]; } else if(times.length) lo = times[times.length - 1];
  if(lo > since && dead(lo)) hi = lo;
  while(hi - lo > 60 * 1000){ const mid = Math.floor((lo + hi) / 2); if(dead(mid)) hi = mid; else lo = mid; }
  return hi;
}
function raidGenerations(def, attempts, now, opts){
  opts = opts || {};
  const cycle = opts.cycle != null ? opts.cycle : cycleOf(now), cStart = cycle * CYCLE_MS, cEnd = cStart + CYCLE_MS, upto = Math.min(now, cEnd);
  const rs = (opts.restarts || []).map(Number).filter(t=> isFinite(t) && t > cStart && t < cEnd).sort((a, b)=> a - b);
  const gens = []; let start = cStart;
  for(let guard = 0; guard < 64; guard++){
    const nextR = rs.find(t=> t > start), until = Math.min(upto, nextR != null ? nextR : Infinity);
    const killAt = killTimeOf(def, attempts, cycle, start, Math.max(start, until));
    const g = {gen: gens.length, start, end: cEnd, killAt, respawnAt: null, restartAt: null, over: false};
    gens.push(g);
    if(killAt != null){
      g.respawnAt = Math.min(cEnd, killAt + respawnMs(def));
      const r = rs.find(t=> t > killAt && t < g.respawnAt); if(r != null){ g.respawnAt = r; g.restartAt = r; }
      g.end = g.respawnAt; g.over = true;
      if(g.respawnAt >= cEnd || g.respawnAt > now) break;
      start = g.respawnAt; continue;
    }
    if(nextR != null && nextR <= upto){ g.end = nextR; g.restartAt = nextR; g.over = true; start = nextR; continue; }
    g.over = now >= cEnd; break;
  }
  return gens;
}
function raidNow(def, attempts, now, opts){
  opts = opts || {};
  const cycle = opts.cycle != null ? opts.cycle : cycleOf(now), gens = raidGenerations(def, attempts, now, Object.assign({}, opts, {cycle}));
  const g = gens[gens.length - 1];
  const st = raidState(def, attempts, g.killAt != null ? Math.min(now, g.killAt) : now, Object.assign({}, opts, {cycle, since: g.start, until: g.end}));
  return Object.assign(st, {gen: g.gen, genStart: g.start, genEnd: g.end, killAt: g.killAt, respawnAt: g.killAt != null ? g.respawnAt : null, gens});
}
function generationState(def, attempts, g, cycle, now){
  const at = Math.min(now, g.killAt != null ? g.killAt : g.end - 1);
  return Object.assign(raidState(def, attempts, at, {cycle, since: g.start, until: g.end}), {gen: g.gen, genStart: g.start, killAt: g.killAt, respawnAt: g.respawnAt});
}
const PARTICIPATION_DEFAULTS = {fights:3, damage:RB_TIER_DAMAGE.participant, strongFights:4, strongDamage:RB_TIER_DAMAGE.competent, strongPct:20, leadFights:4, leadDamage:RB_TIER_DAMAGE.leading, leadPct:40, leadCards:1};
function participationRules(def){
  const p = (def && def.participation) || {}, D = PARTICIPATION_DEFAULTS;
  const n = (v, d, lo, hi)=>{ const x = Number(v); return (v !== '' && v != null && isFinite(x)) ? Math.max(lo, Math.min(hi, Math.round(x))) : d; };
  return {fights: n(p.fights, D.fights, 0, 99), damage: n(p.damage, D.damage, 0, 1e7), strongFights: n(p.strongFights, D.strongFights, 0, 99),
    strongDamage: n(p.strongDamage, D.strongDamage, 0, 1e7), strongPct: n(p.strongPct, D.strongPct, 0, 200),
    leadFights: n(p.leadFights, D.leadFights, 0, 99), leadDamage: n(p.leadDamage, D.leadDamage, 0, 1e8), leadPct: n(p.leadPct, D.leadPct, 0, 300), leadCards: n(p.leadCards, D.leadCards, 0, 5)};
}
function participationOf(def, state, owner){
  const r = participationRules(def), fights = ((state && state.fightsBy) || {})[owner] || 0, damage = ((state && state.contributors) || {})[owner] || 0;
  const participant = fights >= r.fights && damage >= r.damage, strong = participant && fights >= r.strongFights && damage >= r.strongDamage;
  const leading = strong && fights >= r.leadFights && damage >= r.leadDamage;
  const level = leading ? 'leading' : strong ? 'competent' : participant ? 'participant' : null;
  return {fights, damage, participant, strong, leading, level, rules: r, needFights: Math.max(0, r.fights - fights), needDamage: Math.max(0, r.damage - damage)};
}
const RAID_RANK_MULT = {B:1.01, A:1.1, S:1.2, SS:1.5, SSS:2.0};
function raidRankMult(rank){ return RAID_RANK_MULT[rank] || 1; }
const RAID_TOTAL_RANKS = [
  {rank:'F', min:800}, {rank:'E', min:1500}, {rank:'D', min:3000}, {rank:'C', min:5000}, {rank:'B', min:7000}, {rank:'A', min:9000},
  {rank:'S', min:15000}, {rank:'SS', min:20000}, {rank:'SSS', min:25000}, {rank:'U', min:30000},
];
const RAID_TICKET_GRANT_RANK = 'A', RAID_TICKET_GRANT = 1;
function raidTotalRank(total){ const t = Number(total) || 0; let out = null; RAID_TOTAL_RANKS.forEach(r=>{ if(t >= r.min) out = r.rank; }); return out; }
function raidTotalRankNext(total){ const t = Number(total) || 0, r = RAID_TOTAL_RANKS.find(x=> t < x.min); return r ? {rank: r.rank, min: r.min, need: r.min - Math.max(0, Math.round(t))} : null; }
function raidTotalRankAtLeast(a, b){ const i = RAID_TOTAL_RANKS.findIndex(x=> x.rank === a), j = RAID_TOTAL_RANKS.findIndex(x=> x.rank === b); return i >= 0 && j >= 0 && i >= j; }
function raidReward(def, state, owner, opts){
  opts = opts || {};
  const p = participationOf(def, state, owner); if(!p.participant) return null;
  const kill = !!state.defeated; if(!kill && !opts.over) return null;
  const rw = (def && def.rewards) || {}, tier = contributionTier(state, owner) || 'participant';
  const failPct = rw.failPct != null ? Number(rw.failPct) : 50, specMax = rw.failSpecialMaxPct != null ? Number(rw.failSpecialMaxPct) : 10;
  const taken = Math.max(0, Math.min(1, 1 - (Number(state.fraction) || 0)));
  const genMult = kill ? 1 : Math.max(0, failPct) / 100, specMult = kill ? 1 : Math.max(0, specMax) / 100 * taken, boost = p.leading ? 1 + p.rules.leadPct / 100 : p.strong ? 1 + p.rules.strongPct / 100 : 1;
  const base = {}; Object.entries(rw.kill || {}).forEach(([k, v])=>{ if(typeof v === 'number' && v > 0){ const n = Math.round(v * genMult * boost); if(n > 0) base[k] = n; } });
  const extra = {}; Object.entries((rw.tiers || {})[tier] || {}).forEach(([k, v])=>{
    if(typeof v === 'number' && v > 0){ const n = kill ? Math.round(v * boost) : Math.floor(v * specMult * boost); if(n > 0) extra[k] = n; }
    else if(k === 'title' && v && kill) extra.title = v; });
  const xp = Math.round((rw.xp != null ? Number(rw.xp) : 500) * genMult * boost);
  const cardsBase = Math.max(0, Math.round(rw.cards != null ? Number(rw.cards) : 1)) + (/^top(1|10)$/.test(tier) ? 1 : 0);
  const cards = kill ? cardsBase + (p.leading ? p.rules.leadCards : 0) : 0, cardChance = kill ? (p.leading ? 0 : p.strong ? p.rules.strongPct / 100 : 0) : Math.min(1, specMult * boost * cardsBase);
  const row = RAID_REWARD_TABLE[p.level] || RAID_REWARD_TABLE.participant;
  const shardBase = rw.shards != null && isFinite(Number(rw.shards)) ? Math.max(0, Number(rw.shards)) : row.shards;
  const fullShards = Math.round(Math.max(shardBase, (p.fights || 0) * RAID_SHARDS_PER_FIGHT) * (row.shardMult || 1)) + (RAID_TIER_SHARDS[tier] || 0);
  const shards = kill ? fullShards : Math.floor(fullShards * genMult * taken);
  return {kind: kill ? 'kill' : 'compensation', tier, strong: p.strong, leading: !!p.leading, level: p.level, participation: p, base, extra, xp, cards, cardChance, taken, genMult, specMult, boost,
    packFloor: row.packFloor, factionChance: row.factionChance, shards, raidCardChance: kill ? RAID_CARD_DROP_CHANCE : 0};
}
const RAID_CARD_DROP_CHANCE = 0.015;
const RAID_FIGHT_CARD_DROP = {survive: 0.01, kill: 0.12, killS: 0.25};
function raidFightDropChance(o){
  o = o || {};
  if(o.killed){ const S = ['S', 'SS', 'SSS', 'U']; return S.includes(o.rank) ? RAID_FIGHT_CARD_DROP.killS : RAID_FIGHT_CARD_DROP.kill; }
  return o.survived ? RAID_FIGHT_CARD_DROP.survive : 0;
}
const RAID_SHARDS_PER_FIGHT = 1;
const RAID_REWARD_TABLE = {
  participant: {packFloor:'common',   factionChance:0.10, shards:6, shardMult:1},
  competent:   {packFloor:'uncommon', factionChance:0.15, shards:6, shardMult:2},
  leading:     {packFloor:'rare',     factionChance:0.25, shards:6, shardMult:5},
};
const RAID_TIER_SHARDS = {top1:4, top10:2, top50:1, participant:0};
const RAID_RARITY_ORDER = ['starter', 'common', 'uncommon', 'quest', 'rare', 'veryrare', 'superrare', 'epic', 'heroic', 'unique', 'questunique', 'legendary', 'mythic', 'ancient'];
const RAID_CARD_WEIGHT = {common:8, uncommon:5, rare:3, epic:1.5, legendary:0.6};
function raidRarityRank(r){ const i = RAID_RARITY_ORDER.indexOf(r || 'common'); return i < 0 ? 1 : i; }
function rollRaidRewardCards(reward, pools, rnd){
  rnd = rnd || Math.random; pools = pools || {}; const out = {pack:[], faction:[], raid:[]}; if(!reward) return out;
  const rar = id=> (pools.rarityOf ? pools.rarityOf(id) : 'common') || 'common';
  const pick = (list, w)=>{ if(!list.length) return null; const tot = list.reduce((t, id)=> t + Math.max(0, w(id)), 0); if(!(tot > 0)) return list[Math.floor(rnd() * list.length)];
    let r = rnd() * tot; for(const id of list){ r -= Math.max(0, w(id)); if(r <= 0) return id; } return list[list.length - 1]; };
  const floor = raidRarityRank(reward.packFloor || 'common'), atFloor = list=>{ const f = (list || []).filter(id=> raidRarityRank(rar(id)) >= floor); return f.length ? f : (list || []); };
  const packW = id=> pools.weight ? pools.weight(id) : 1;
  let n = Math.max(0, reward.cards | 0); if(reward.cardChance > 0 && rnd() < reward.cardChance) n++;
  for(let i = 0; i < n; i++){
    const fac = (pools.faction || []).length > 0 && rnd() < (reward.factionChance || 0);
    const id = pick(atFloor(fac ? pools.faction : pools.pack), packW); if(id) out[fac ? 'faction' : 'pack'].push(id);
  }
  if(reward.raidCardChance > 0 && (pools.raid || []).length && rnd() < reward.raidCardChance){ const id = pick(pools.raid, id=> RAID_CARD_WEIGHT[rar(id)] || 1); if(id) out.raid.push(id); }
  return out;
}
const RAID_RECIPE_COST = {
  starter:{shards:8, dust:40, gold:80}, common:{shards:8, dust:40, gold:80}, uncommon:{shards:16, dust:90, gold:180}, quest:{shards:16, dust:90, gold:180},
  rare:{shards:30, dust:180, gold:360}, veryrare:{shards:45, dust:270, gold:540}, superrare:{shards:60, dust:360, gold:720}, epic:{shards:80, dust:480, gold:960},
  heroic:{shards:110, dust:640, gold:1280}, unique:{shards:130, dust:760, gold:1520}, questunique:{shards:130, dust:760, gold:1520}, legendary:{shards:160, dust:960, gold:1920},
  mythic:{shards:220, dust:1300, gold:2600}, ancient:{shards:300, dust:1800, gold:3600},
};
function raidRecipeFor(raid, cardId, rarity){
  const r = raid || {}, own = (r.recipes || {})[cardId], byR = (r.recipeCost || {})[rarity || 'common'], base = RAID_RECIPE_COST[rarity] || RAID_RECIPE_COST.common;
  const src = Object.assign({}, base, byR || {}, own || {}), n = v=> Math.max(0, Math.round(Number(v) || 0));
  return {shards: n(src.shards), dust: n(src.dust), gold: n(src.gold)};
}
function raidRecipeShort(wallet, raidId, cost){
  const w = wallet || {}, have = {shards: Number(((w.raidShards || {})[raidId])) || 0, dust: Number(w.dust) || 0, gold: Number(w.gold) || 0};
  return ['shards', 'dust', 'gold'].filter(k=> (cost[k] || 0) > have[k]).map(k=> ({kind:k, need:cost[k], have:have[k]}));
}
function payRaidRecipe(wallet, raidId, cost){
  if(!wallet || !raidId || raidRecipeShort(wallet, raidId, cost).length) return false;
  wallet.raidShards = Object.assign({}, wallet.raidShards || {}); wallet.raidShards[raidId] = (Number(wallet.raidShards[raidId]) || 0) - (cost.shards || 0);
  wallet.dust = (Number(wallet.dust) || 0) - (cost.dust || 0); wallet.gold = (Number(wallet.gold) || 0) - (cost.gold || 0);
  return true;
}
const TICKETS = {cap:10, regenMs: DAY};
function settleTickets(t, now, rules){
  const r = Object.assign({}, TICKETS, rules || {}); t = t || {};
  let n = Number(t.n); if(t.n == null || !isFinite(n)) n = r.cap;
  let at = Number(t.at); if(!(at > 0)) at = now;
  let cycle = t.cycle != null && isFinite(Number(t.cycle)) ? Number(t.cycle) : null;
  const cyc = cycleOf(now);
  if(cycle == null || cyc > cycle){ if(n < r.cap) n = r.cap; at = now; cycle = cyc; }
  if(n >= r.cap) return {n, at: now, cycle};
  const ticks = Math.floor(Math.max(0, now - at) / r.regenMs);
  if(ticks > 0){ n = Math.min(r.cap, n + ticks); at = n >= r.cap ? now : at + ticks * r.regenMs; }
  return {n, at, cycle};
}
function spendTickets(t, k, now, rules){ const cap = Object.assign({}, TICKETS, rules || {}).cap, s = settleTickets(t, now, rules); if(s.n < k) return null;
  return {n: s.n - k, at: s.n >= cap ? now : s.at, cycle: s.cycle}; }
function nextTicketIn(t, now, rules){ const r = Object.assign({}, TICKETS, rules || {}), s = settleTickets(t, now, r); if(s.n >= r.cap) return null;
  return Math.max(0, Math.min(r.regenMs - (now - s.at), (s.cycle + 1) * CYCLE_MS - now)); }
function attemptCost(def, partId, stage){
  const c = (def && def.cost) || {}, p = ((def && def.parts) || []).find(x=> x.id === partId) || {};
  const pe = p.cost && p.cost.energy != null ? Number(p.cost.energy) : (c.energy != null ? Number(c.energy) : 4);
  const energy = Math.max(1, Math.min(6, Math.round((isFinite(pe) ? pe : 4) + (Number(stage && stage.energyAdd) || 0))));
  const tickets = Math.max(0, Math.round(c.raidPoints != null ? Number(c.raidPoints) : 1));
  return {tickets, energy};
}
function autoUnlocked(done, raidId){ return !!(done && raidId && done[raidId]); }
const INSTANCE_CAP_DEFAULT = 250;
function instanceCap(def){ const n = Math.round(Number(def && def.instanceCap) || INSTANCE_CAP_DEFAULT); return Math.max(10, Math.min(1000, n)); }
function assignInstance(members, owner, opts){
  opts = opts || {}; const cap = Math.max(1, Math.round(opts.cap || INSTANCE_CAP_DEFAULT)), list = (members || []).filter(Boolean);
  const mine = list.find(m=> m.owner === owner); if(mine) return Math.max(1, mine.instance | 0);
  const count = {}; list.forEach(m=>{ count[m.instance | 0] = (count[m.instance | 0] || 0) + 1; });
  const room = i=> (count[i] || 0) < cap;
  if(opts.guild){ const g = [...new Set(list.filter(m=> m.guild && m.guild === opts.guild).map(m=> m.instance | 0))].sort((a, b)=> a - b).find(room); if(g) return g; }
  let i = 1; while(!room(i) && i < 100000) i++; return i;
}
function partKey(raidId, partId, instance){ return raidId + ':' + partId + ((instance | 0) > 1 ? '@' + (instance | 0) : ''); }
function parsePartKey(bossId){ const s = String(bossId || ''), i = s.indexOf(':'); if(i < 0) return {raidId: s, part: '', instance: 1};
  const rest = s.slice(i + 1), m = rest.match(/^(.*)@(\d+)$/); return {raidId: s.slice(0, i), part: m ? m[1] : rest, instance: m ? Math.max(1, +m[2]) : 1}; }
const BOARD_COLS = [-3, -2, -1, 0, 1, 2, 3];
const byCentre = (a, b)=> Math.abs(a) - Math.abs(b) || a - b;
function allySlot(E, pl, row, cols){
  if(!pl || !pl.reserve || !pl.reserve[row - 1]) return null;
  const legal = E.legalReserveSlots(pl, row).slice().sort(byCentre); if(legal.length) return legal[0];
  const r = pl.reserve[row - 1], free = (cols || BOARD_COLS).filter(sl=> !r[sl]).sort(byCentre);
  return free.length ? free[0] : null;
}
function raidCommonPool(def, part, defs){
  const ok = id=>{ const d = defs && defs[id]; return !!(d && !/~/.test(id) && (d.rarity || 'common') === 'common' && !d.token && !d.test && !d.basic); };
  const own = ((part && part.commonPool) || (def && def.commonPool) || []).filter(ok);
  if(own.length) return own;
  const tags = new Set(); Object.keys(((part || {}).fight || {}).deck || {}).forEach(id=>{ const d = defs[id]; if(d) (d.species || []).concat(d.archetypes || []).forEach(t=>{ if(t !== 'Structure') tags.add(t); }); });
  return Object.keys(defs || {}).filter(id=> ok(id) && (Number(defs[id].cost) || 0) <= 2 && (defs[id].species || []).concat(defs[id].archetypes || []).some(t=> tags.has(t))).sort();
}
const REINFORCE = {perRow:1, max:2, cap:6, from:2, every:1};
function bossReinforce(E, pl, pool, rnd, opts){
  opts = Object.assign({}, REINFORCE, opts || {}); const out = [];
  if(!pl || !pl.reserve || !(pool || []).length || (opts.round != null && opts.round < opts.from)) return out;
  if(opts.every > 1 && opts.round != null && (opts.round - opts.from) % Math.round(opts.every) !== 0) return out;
  const held = ()=> pl.reserve.reduce((t, r)=> t + Object.keys(r).length, 0);
  for(let row = 1; row <= Math.min(2, pl.reserve.length); row++){
    for(let k = 0; k < opts.perRow; k++){
      if(out.length >= opts.max || held() >= opts.cap) return out;
      const slots = E.legalReserveSlots(pl, row).slice().sort(byCentre); if(!slots.length) break;
      const pick = pool[Math.floor((rnd ? rnd() : Math.random()) * pool.length)], id = opts.toId ? opts.toId(pick) : pick;
      const card = E.fillReserve(pl, row, slots[0], id); if(!card) break;
      out.push({row, slot:slots[0], defId:id, card});
    }
  }
  return out;
}
const api = {DAY, RESPAWN_HOURS_DEFAULT, respawnMs, killTimeOf, raidGenerations, raidNow, generationState, PARTICIPATION_DEFAULTS, participationRules, participationOf, raidReward,
  RAID_CARD_DROP_CHANCE, RAID_REWARD_TABLE, RAID_SHARDS_PER_FIGHT, RAID_TIER_SHARDS, RAID_CARD_WEIGHT, raidRarityRank, rollRaidRewardCards, RAID_RECIPE_COST, raidRecipeFor, raidRecipeShort, payRaidRecipe,
  RAID_FIGHT_CARD_DROP, raidFightDropChance,
  TICKETS, settleTickets, spendTickets, nextTicketIn, attemptCost, autoUnlocked, instanceCap, assignInstance, partKey, parsePartKey,
  CYCLE_MS, cycleOf, partTotal, SCORING_DEFAULTS, RAID_SCALE_V, RAID_SCALE_HP, migrateRaidScale, WEAKEN_FLOOR_DEFAULT, weakenFloor, bossWeakening, weakenShare, weakenCard, RAID_SHIELD_DEFAULT, raidShieldMax, raidShield,   RB_TIER_DAMAGE, INSTANCE_CAP_DEFAULT,
   RAID_TOTAL_RANKS, RAID_TICKET_GRANT_RANK, RAID_TICKET_GRANT, raidTotalRank, raidTotalRankNext, raidTotalRankAtLeast,
   fightRounds, FIGHT_ROUNDS_DEFAULT, bossHpBonus, contributionFor, RAID_RANK_MULT, raidRankMult, raidState, contributionTier, claimableReward, fightFor, stageRules, setStageRules, describeStage, fieldRulesFor, scaleCastle, stageCard, validateRaid, allySlot, raidCommonPool, bossReinforce, REINFORCE};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodRaid = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
(function(root){
'use strict';
const ROW_NAMES = ['Front', 'Middle', 'Back'];
const DEFAULTS = {wallHp: 45, rounds: 12};
function mulberry32(seed){ let a = seed >>> 0; return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function trenchConfig(def, part, stage){
  const base = Object.assign({}, DEFAULTS, def.trench || {});
  const own = (part && part.trench) || {};
  const cfg = Object.assign({}, base, own);
  cfg.attacks = (own.attacks || base.attacks || []).map(a=> Object.assign({}, a));
  cfg.entities = (own.entities || []).map(e=> Object.assign({}, e));
  cfg.rules = Object.assign({}, base.rules || {}, own.rules || {});
  cfg.rounds = (part && part.fight && part.fight.rounds) || def.fightRounds || cfg.rounds;
  cfg.castleHp = own.castleHp || (part && part.fight && part.fight.castleHp) || 200;
  cfg.deck = Object.assign({}, (part && part.fight && part.fight.deck) || {});
  cfg.strip = !!(stage && (stage.rules||[]).some(r=> r.stripAbilities));
  if(cfg.strip){ cfg.rules = {}; cfg.entities.forEach(e=>{ e.aura = 0; }); cfg.shieldWhileEntities = false; }
  return cfg;
}
function createTrench(opts){
  const cfg = opts.cfg, rnd = mulberry32(opts.seed >>> 0);
  const defs = Object.assign({}, opts.defs);
  const illusory = cfg.rules.illusory || 0, waitDelta = cfg.rules.waitDelta || 0;
  const myRow = opts.myRow != null ? opts.myRow : -1;
  const bossDeck = {};
  Object.keys(cfg.deck).forEach(id=>{
    if(!defs[id]) return;
    if(!cfg.strip && !illusory){ bossDeck[id] = cfg.deck[id]; return; }
    const nid = id + (cfg.strip ? '~exposed' : '~illusory');
    const fx = cfg.strip ? {} : Object.assign({}, defs[id].effects || {}, {illusory});
    defs[nid] = Object.assign({}, defs[id], {id:nid, effects:fx});
    bossDeck[nid] = cfg.deck[id];
  });
  const entIds = cfg.entities.map((e,i)=>{
    const id = 'trench-ent-' + (e.id || i);
    const fx = {armor: e.armor || 0}; if(illusory) fx.illusory = illusory;
    defs[id] = {id, name: e.name || 'Entity', icon: e.icon || '🦑', attack: e.attack || 0, health: e.health || 20, wait: 0, cost: 0, token: true, effects: fx, rarity: 'common'};
    return id;
  });
  const engine = opts.makeSimEngine(defs, rnd, {recordEvents:false, battleMode:'open', suddenDeathCastles:false});
  const sideOf = id=> id===2 ? 'B' : 'A';
  const stats = {};
  const rows = opts.rows.map(r=>{ const pl = engine.newPlayer(1, r.deck, {id:'trench', name: r.name, health: cfg.wallHp, effects:{}}); pl.loopCards = []; return pl; });
  rows.forEach(pl=>{ pl.hq = rows[0].hq; });
  const wall = rows[0].hq;
  const boss = engine.newPlayer(2, bossDeck, {id:'raid-part', name: opts.bossName || 'Boss', health: cfg.castleHp, effects:{}});
  boss.loopCards = [];
  const pair = i=> ({1: rows[i], 2: boss});
  const log = [];
  let roundNotes = [];
  const order = [0, -1, 1, -2, 2, -3, 3];
  entIds.forEach((id, i)=> engine.debugSpawnCard(pair(0), sideOf, 2, id, order[i], stats, null));
  const entityAlive = ()=> engine.allBoardCards(boss).some(c=> c.hp>0 && entIds.includes(c.defId));
  if(cfg.shieldWhileEntities && entIds.length) boss.onHqHit = ()=> entityAlive() ? 0 : undefined;
  rows[0].onHqHit = (amount, att)=>{
    if(!att || att.slot==null) return undefined;
    for(let i=1;i<rows.length;i++){
      const c = engine.allBoardCards(rows[i]).find(x=> x.hp>0 && x.slot===att.slot);
      if(c){ const r = engine.damageCard(c, amount, (defs[att.defId]||{}).dmgType || 'physical', att); roundNotes.push({kind:'roll', row:i, slot:att.slot, dmg:r.dmg, defId:c.defId}); return r.dmg; }
    }
    return undefined;
  };
  [...rows, boss].forEach(pl=> engine.draw(pl, 3, pl===boss?'B':'A', stats, null));
  const cardView = c=> ({uid:c.uid, defId:c.defId, slot:c.slot, hp:Math.max(0,c.hp), maxHp:c.maxHp, atk:c.atk, wait:c.wait, entity: entIds.includes(c.defId)});
  const pending = {};
  const pickColumn = ()=>{
    const occ = new Set(); rows.forEach(pl=> engine.allBoardCards(pl).forEach(c=>{ if(c.hp>0) occ.add(c.slot); }));
    const cols = occ.size ? Array.from(occ) : [-1, 0, 1];
    return cols[Math.floor(rnd()*cols.length)];
  };
  const removeDead = ()=> rows.forEach((pl,i)=> engine.removeDeadCards(pair(i), sideOf, {}, stats, null));
  const T = {cfg, defs, entityIds: entIds, rows, boss, wall, round: 1, over: false, overwhelmed: false, phase: 'play', myRow};
  T.telegraphCols = ()=> cfg.attacks.filter(a=> a.pattern==='column' && T.round % Math.max(1, a.every||1) === 0 && pending[a.id]!=null).map(a=> pending[a.id]);
  T.frontRowHit = ()=> cfg.attacks.some(a=> a.pattern==='frontRow' && T.round % Math.max(1, a.every||1) === 0);
  T.view = (phase)=> ({round: T.round, phase: phase || T.phase, telegraph: T.telegraphCols()[0] != null ? T.telegraphCols()[0] : null, telegraphCols: T.telegraphCols(), frontRowHit: T.frontRowHit(),
    wall:{hp:wall.hp, max:wall.maxHp}, castle:{hp:boss.hq.hp, max:boss.hq.maxHp},
    rows: rows.map(pl=> engine.allBoardCards(pl).filter(c=> c.hp>0).map(cardView)),
    boss: engine.allBoardCards(boss).filter(c=> c.hp>0).map(cardView), notes: roundNotes.slice(),
    hand: myRow>=0 ? rows[myRow].hand.map(h=> ({uid:h.uid, defId:h.defId})) : [], lumber: myRow>=0 ? (rows[myRow].lumber||0) : 0, played: myRow>=0 ? !!rows[myRow].playedThisTurn : false});
  const withWaitDelta = (pl, fn)=>{ const before = new Set(engine.allBoardCards(pl).map(c=> c.uid)); fn(); if(waitDelta) engine.allBoardCards(pl).forEach(c=>{ if(!before.has(c.uid)) c.wait = (c.wait||0) + waitDelta; }); };
  function startTurn(){
    roundNotes = [];
    engine.setSuddenDeath(false);
    [...rows, boss].forEach(pl=>{ pl.playedThisTurn = false; pl.discardUsedThisTurn = false; });
    rows.forEach((pl, i)=>{ if(i===myRow) return; withWaitDelta(pl, ()=> engine.aiTakeTurn(pair(i), sideOf, 1, stats, null)); });
    engine.aiTakeTurn(pair(0), sideOf, 2, stats, null);
    cfg.attacks.forEach(a=>{ if(a.pattern==='column' && T.round % Math.max(1, a.every||1) === 0 && pending[a.id]==null) pending[a.id] = pickColumn(); });
    T.phase = 'play';
  }
  T.myHand = ()=> myRow>=0 ? rows[myRow].hand.slice() : [];
  T.canPlayMine = uid=>{ if(myRow<0) return false; const pl = rows[myRow]; const h = pl.hand.find(x=> x.uid===uid); return !!h && !pl.playedThisTurn && engine.canPlay(pl, h.defId, h.uid); };
  T.myLegalSlots = ()=> myRow>=0 ? engine.legalSlots(rows[myRow]) : [];
  T.playMine = (uid, slot)=>{
    if(!T.canPlayMine(uid)) return false;
    const pl = rows[myRow]; let ok = false;
    withWaitDelta(pl, ()=>{ ok = engine.placeCard(pair(myRow), sideOf, 1, uid, slot, stats, null) !== false; });
    return ok;
  };
  T.discardMine = uid=>{
    if(myRow<0) return false; const pl = rows[myRow];
    if(pl.discardUsedThisTurn) return false;
    const idx = pl.hand.findIndex(x=> x.uid===uid); if(idx<0) return false;
    const [dc] = pl.hand.splice(idx, 1); pl.graveyard.push({defId: dc.defId}); pl.lumber = (pl.lumber||0) + 1; pl.discardUsedThisTurn = true;
    return true;
  };
  T.endTurn = ()=>{
    if(T.over) return [];
    const out = [];
    const round = T.round;
    cfg.attacks.forEach(a0=>{
      const a = a0.trenchDmg != null ? Object.assign({}, a0, {dmg: a0.trenchDmg}) : a0;
      const every = Math.max(1, a.every||1);
      if(round % every !== 0) return;
      if(a.pattern === 'column'){
        const col = pending[a.id] != null ? pending[a.id] : pickColumn();
        let hitAny = false;
        rows.forEach((pl, i)=>{ engine.allBoardCards(pl).forEach(c=>{ if(c.hp>0 && c.slot===col){ engine.damageCardFlat(c, a.dmg||0, 'physical', null); hitAny = true; roundNotes.push({kind:'smack', attack:a.name, row:i, slot:col, dmg:a.dmg, defId:c.defId}); } }); });
        if(!hitAny){ wall.hp = Math.max(0, wall.hp - (a.dmg||0)); roundNotes.push({kind:'smack', attack:a.name, row:-1, slot:col, dmg:a.dmg}); }
        delete pending[a.id];
      } else if(a.pattern === 'frontRow'){
        engine.allBoardCards(rows[0]).forEach(c=>{ if(c.hp>0){ engine.damageCardFlat(c, a.dmg||0, 'physical', null); roundNotes.push({kind:'sweep', attack:a.name, row:0, slot:c.slot, dmg:a.dmg, defId:c.defId}); } });
      }
    });
    removeDead();
    out.push(T.view('specials'));
    if(entIds.length){
      const alive = engine.allBoardCards(boss).filter(c=> c.hp>0 && entIds.includes(c.defId)).length;
      cfg.entities.forEach((e,i)=>{ defs[entIds[i]].effects.armor = (e.armor||0) + (e.aura||0) * Math.max(0, alive-1); });
    }
    const castleBefore = boss.hq.hp, wallBefore = wall.hp;
    engine.resolveCombat(pair(0), sideOf, stats, null, round%2===0 ? 1 : 2);
    removeDead();
    for(let i=1;i<rows.length;i++) engine.resolveCombat(pair(i), sideOf, stats, null, 1, {upkeepIds:[1], attackerIds:[1]});
    roundNotes.push({kind:'round', castleDmg: castleBefore - boss.hq.hp, wallDmg: wallBefore - wall.hp});
    cfg.attacks.forEach(a=>{ if(a.pattern==='column' && (round+1) % Math.max(1, a.every||1) === 0) pending[a.id] = pickColumn(); });
    T.phase = 'combat';
    out.push(T.view('combat'));
    log.push({round, castle: boss.hq.hp, wall: wall.hp});
    if(boss.hq.hp <= 0){ T.overwhelmed = true; T.over = true; }
    else if(wall.hp <= 0 || round >= cfg.rounds){ T.over = true; }
    if(!T.over){
      rows.forEach(pl=> engine.draw(pl, 1, 'A', stats, null));
      engine.draw(boss, 1, 'B', stats, null);
      T.round = round + 1;
      startTurn();
    }
    return out;
  };
  T.result = ()=>{
    const entHp = {}; engine.allBoardCards(boss).forEach(c=>{ if(entIds.includes(c.defId)) entHp[c.defId] = Math.max(0, c.hp); });
    const entityDealt = entIds.reduce((t,id)=> t + (defs[id].health - (entHp[id]!=null ? entHp[id] : 0)), 0);
    const castleDealt = Math.max(0, cfg.castleHp - Math.max(0, boss.hq.hp));
    return {dealt: castleDealt + entityDealt, castleDealt, entityDealt, overwhelmed: T.overwhelmed, wallBroken: wall.hp <= 0, rounds: Math.min(T.round, cfg.rounds), log, entityIds: entIds, defs};
  };
  T.start = ()=>{ T.startSnap = T.view('start'); startTurn(); return T; };
  return T;
}
function runTrench(opts){
  const T = createTrench(Object.assign({}, opts, {myRow: -1})).start();
  const snapshots = [T.startSnap];
  let guard = 0;
  while(!T.over && guard++ < 200) T.endTurn().forEach(s=>{ if(s.phase==='combat') snapshots.push(s); });
  return Object.assign({snapshots}, T.result());
}
const api = {ROW_NAMES, DEFAULTS, trenchConfig, createTrench, runTrench};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodTrench = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
(function(root){
'use strict';
const PARTS_MIN = 3, PARTS_MAX = 5;
const DUNGEONS = {
  hollow: {id: 'hollow', nameKey: 'ui.ar3-dungeon-name', icon: '🌊', players: 2, layout: 'rows', roundCap: 20, poolFloor: 3,
    blurbKey: 'ui.dungeon1-blurb-hollow', art: 'crushingdepths', tint: ['#123a52', '#0b1f2e'], mapNumber: 16,
    transit: 'lanterns',
    healthScale: [1, 1.7, 2.3, 2.8],
    floors: [
      {key: 'roost', nameKey: 'ui.ar3-floor-roost', icon: '🦇', castle: 62, turns: 12,
        deck: {'baby-bat': 4, 'cave-swiftlet': 3, 'vampire-bat': 3, 'cave-flitter': 3, 'upside-down-bat': 3, 'voltwing-bat': 2, 'fruit-bat-familiar': 2}},
      {key: 'galleries', nameKey: 'ui.ar3-floor-galleries', icon: '⛏️', castle: 68, turns: 8,
        deck: {'quarry-mole': 4, 'star-nosed-mole': 3, 'ore-smelter-mole': 3, 'cave-cricket': 3, 'cave-centipede': 3, 'tiny-cave-dweller': 2, 'deep-cave-troll': 2}},
      {key: 'pools', nameKey: 'ui.ar3-floor-pools', icon: '🦎', castle: 55, turns: 7,
        deck: {'cave-olm': 3, 'alpine-salamander': 3, 'fire-salamander': 3, 'glimmer-spider': 3, 'glowworm-cluster': 2, 'whip-spider': 2, 'velvet-worm': 2, 'magma-salamander': 2}},
      {key: 'stair', nameKey: 'ui.dungeon1-part-stair', icon: '🐟', castle: 65, turns: 7,
        deck: {'conger-eel': 3, 'riptide-eel': 3, 'bog-lungfish': 3, 'cave-olm': 3, 'glimmer-spider': 2, 'whip-spider': 2, 'coral-current-eel': 2, 'voltaic-eel': 2}},
      {key: 'matriarch', nameKey: 'ui.ar3-floor-matriarch', icon: '👑', castle: 73, turns: 8, boss: {base: 'cave-warlord', nameKey: 'ui.ar3-boss-name', hpMult: 1.25, atkAdd: 0},
        deck: {'giant-cave-huntsman': 2, 'wolf-spider-mother': 2, 'trapdoor-spider': 2, 'deep-cave-troll': 2, 'glowing-gecko': 3, 'hollow-oath-keeper': 3, 'cave-bat-swarm': 2, 'arc-bat': 2, 'irradiated-glow-wyrm': 2}},
    ],
    scoring: [{perInFightHp: 50, cap: 2000, overwhelmCap: 2500}, {perInFightHp: 50, cap: 2200, overwhelmCap: 3000},
      {perInFightHp: 50, cap: 2400, overwhelmCap: 3500}, {perInFightHp: 50, cap: 2600, overwhelmCap: 4000}, {perInFightHp: 50, cap: 3000, overwhelmCap: 5000}]},
  mire: {id: 'mire', nameKey: 'ui.dungeon1-mire', icon: '🐀', players: 2, layout: 'rows', roundCap: 20, poolFloor: 2, preview: true,
    blurbKey: 'ui.dungeon1-blurb-mire', art: 'swampfever', tint: ['#2f3a1a', '#161c0c'], mapNumber: null,
    healthScale: [1, 1.7, 2.3, 2.8],
    floors: [
      {key: 'reeds', nameKey: 'ui.dungeon1-mire-p1', icon: '🐸', castle: 22,
        deck: {'meadow-frog': 4, 'marsh-gas-toad': 4, 'bog-shrew': 4, 'water-shrew': 4, 'camouflage-frog': 2, 'poison-dart-frog': 2}},
      {key: 'tunnels', nameKey: 'ui.dungeon1-mire-p2', icon: '🕳️', castle: 25,
        deck: {'mire-rat': 4, 'bog-leech': 4, 'pack-rat-looter': 3, 'clinging-leech': 3, 'hollow-belly-rat': 3, 'gangrenous-leech': 3}},
      {key: 'nest', nameKey: 'ui.dungeon1-mire-p3', icon: '👑', castle: 27, boss: {base: 'gnawed-matriarch', nameKey: 'ui.dungeon1-mire-boss', hpMult: 1.25, atkAdd: 0},
        deck: {'mire-rat': 4, 'hollow-belly-rat': 3, 'bog-revenant': 2, 'swamp-alligator': 3, 'cane-toad': 3, 'mire-witch-heron': 3, 'bog-behemoth': 2}},
    ],
    scoring: [{perInFightHp: 50, cap: 2000, overwhelmCap: 2500}, {perInFightHp: 50, cap: 2400, overwhelmCap: 3200}, {perInFightHp: 50, cap: 3000, overwhelmCap: 5000}]},
};
const FREE_TURNS = [3, 5], ARRIVAL_WAIT_MIN = 1;
const RUN_PAY_BANDS = [
  {all: true, mult: 1},
  {maxWon: 3, mult: 0.25},
  {mult: 0.5},
];
const ENERGY_COST = 5;
const COLS = [-3, -2, -1, 0, 1, 2, 3];
const SEAT_KEYS = ['deck', 'hand', 'lumber', 'stone', 'metal', 'uranium', 'pearls', 'grace', 'devilry', 'gold', 'elementalEnergy', 'playedThisTurn',
  'discardUsedThisTurn', 'playsTurn', 'playsThisTurn', 'darkUsed', 'fieldTurn', 'cardsPlayedEver', 'drawnTotal', '_openingDealt',
  'prayerTokens', 'prayerOfferTurn', 'firstUnitBonusUsed'];
const TURN_FLAGS = {playedThisTurn: false, discardUsedThisTurn: false, playsThisTurn: 0, darkUsed: 0};
function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function mixSeed(){ let h = 0x811C9DC5; for(let i = 0; i < arguments.length; i++){ h ^= (Number(arguments[i]) >>> 0); h = Math.imul(h, 0x01000193) >>> 0; h ^= h >>> 13; } return h >>> 0; }
function hashStr(s){ let h = 2166136261; s = String(s); for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
function clone(o){ return o == null ? o : JSON.parse(JSON.stringify(o)); }
const sideOf = id=> id === 1 ? 'A' : 'B';
const byCentre = (a, b)=> Math.abs(a) - Math.abs(b) || a - b;
function typeOf(id){ return DUNGEONS[id] || DUNGEONS.hollow; }
function playersOf(id){ return typeOf(id).players; }
function rowOfSeat(typeId, seat){ return seat; }
function seatOfRow(typeId, row){ const n = playersOf(typeId); return row >= 0 && row < n ? row : null; }
function noSlotCard(d){ return !!(d && (d.field || d.cardType === 'spell')); }
function unsupportedCard(d){ const e = (d && d.effects) || {}; return !!(d && (d.cardType === 'equipment' || d.cardType === 'hazard' || e.evolute || e.evoluteAlpha || e.evoluteOmega || e.parasite || d.cardType === 'materia' || e.prayer)); }
function floorDef(typeId, idx){ return typeOf(typeId).floors[idx]; }
function floorOverlay(typeId, idx, defs){
  const f = floorDef(typeId, idx), out = {}, t = typeOf(typeId);
  if(f && f.boss && defs[f.boss.base]){ const src = defs[f.boss.base], id = f.boss.base + '~gdboss', sc = t.healthScale[Math.max(0, Math.min(3, t.players - 1))];
    out[id] = Object.assign({}, src, {id, nameKey: f.boss.nameKey, name: f.boss.name || 'The Tidewarden', attack: (src.attack || 0) + (f.boss.atkAdd || 0),
      health: Math.max(1, Math.round((src.health || 1) * (f.boss.hpMult || 2) * sc)), cost: 0, wait: 0, rarity: 'epic', gdBoss: true}); }
  return out;
}
function bossIdOf(typeId, idx){ const f = floorDef(typeId, idx); return f && f.boss ? f.boss.base + '~gdboss' : null; }
function allOverlays(typeId, defs){ const out = {}; typeOf(typeId).floors.forEach((f, i)=> Object.assign(out, floorOverlay(typeId, i, defs))); return out; }
function partTurns(typeId, idx){ const t = typeOf(typeId), f = t.floors[idx] || {}; return f.turns || t.roundCap; }
function partsOf(typeId){ return typeOf(typeId).floors.length; }
function hasNextPart(T){ return !!(T && T.floorIdx < partsOf(T.typeId) - 1); }
function partyLost(T){ let n = 0; Object.keys(T.stats || {}).sort().forEach(k=>{ const st = T.stats[k]; if(st && st.side === 'A') n += (st.deaths || 0); }); return n; }
function partRecord(T, won){
  const P = T.players, hq = P[1].hq, lost = partyLost(T) - (T.lostAt || 0), dealt = Math.max(0, (T.partHp || P[2].hq.maxHp) - Math.max(0, P[2].hq.hp));
  const rec = {idx: T.floorIdx, won: !!won, hp: Math.max(0, hq.hp), maxHp: hq.maxHp, lost, dealt, round: T.round, rank: won ? rankFor(Math.max(0, hq.hp), hq.maxHp, lost > 0) : null};
  T.partLog = (T.partLog || []).filter(r=> r.idx !== rec.idx).concat([rec]); return rec;
}
function shuffledDeck(counts, rnd){ const ids = []; Object.keys(counts || {}).sort().forEach(id=>{ for(let i = 0; i < (counts[id] | 0); i++) ids.push(id); });
  for(let i = ids.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); const x = ids[i]; ids[i] = ids[j]; ids[j] = x; } return ids; }
function freeCellsOf(T, row){
  const E = T.E, P2 = T.players[2];
  const taken = row ? new Set(Object.keys((P2.reserve || [])[row - 1] || {}).filter(k=> P2.reserve[row - 1][k]).map(Number)) : new Set(E.allBoardCards(P2).filter(c=> c && !c.gap && c.hp > 0).map(c=> c.slot));
  return COLS.filter(sl=> !taken.has(sl)).sort(byCentre);
}
function advancePart(T){
  if(!hasNextPart(T)) return null;
  const P = T.players, E = T.E, P2 = P[2]; if(!(P[1].hq.hp > 0) || P2.hq.hp > 0) return null;
  const prev = partRecord(T, true), t = typeOf(T.typeId), idx = T.floorIdx + 1, f = t.floors[idx];
  const rnd = mulberry32(mixSeed(T.seed, idx + 1, 0xD1A9));
  T.floorIdx = idx; T.floorKey = f.key; T.over = null; T.reason = null;
  const cleared = clearEnemies(T);
  const hp = Math.max(10, Math.round(T.bh(f.castle) * T.scale));
  P2.hq.hp = P2.hq.maxHp = hp; P2.hq.shield = 0; if(P2.hq.maxShield != null) P2.hq.maxShield = 0;
  P2.character = Object.assign({}, P2.character || {}, {id: 'gd-' + f.key, name: f.key, health: hp});
  P2.graveyard = (P2.graveyard || []).concat(P2.hand.map(h=> ({defId: h.defId}))); P2.hand = [];
  P2.deck = shuffledDeck(f.deck, rnd); P2.deckCounts = Object.assign({}, f.deck);
  const freeTurns = FREE_TURNS[0] + Math.floor(rnd() * (FREE_TURNS[1] - FREE_TURNS[0] + 1)), ids = [];
  const boss = bossIdOf(t.id, idx); if(boss && T.defs[boss]) ids.push(boss);
  for(let i = P2.deck.length - 1; i >= 0 && ids.length < freeTurns + (boss ? 1 : 0); i--){ const d = T.defs[P2.deck[i]];
    if(d && !noSlotCard(d) && !unsupportedCard(d) && d.attack != null){ ids.push(P2.deck[i]); P2.deck.splice(i, 1); } }
  const arrivals = [];
  ids.forEach((id, i)=>{
    const want = boss && i === 0 ? 0 : (i - (boss ? 1 : 0)) % 2 === 0 ? 0 : 1, rows = P2.reserve && P2.reserve.length ? (want ? [1, 0] : [0, 1]) : [0];
    let c = null, row = 0, slot = null;
    for(const r of rows){ const cells = freeCellsOf(T, r); if(!cells.length) continue; row = r; slot = cells[0]; break; }
    if(slot == null) return;
    if(row){ c = E.fillReserve(P2, row, slot, id); if(c) c._rowArrived = true; }
    else { c = E.makeBoardCard(id); c.slot = slot; P2.row[slot === 0 ? 'center' : slot < 0 ? 'left' : 'right'].push(c); E.syncSlots(P2); }
    if(!c) return;
    c.wait = Math.max(ARRIVAL_WAIT_MIN, c.wait || 0);
    arrivals.push({uid: c.uid, defId: id, row, slot: c.slot, wait: c.wait});
  });
  E.draw(P2, 3, 'B', T.stats, []);
  const recycled = []; [...Array(T.n).keys()].sort((a, b)=> ecclesiaDeck(T, a) - ecclesiaDeck(T, b)).forEach(s=>{ recycled[s] = recycleSeat(T, s, rnd); });
  T.cap = T.round + (partTurns(T.typeId, idx));   T.partStart = T.round + 1; T.partHp = hp; T.lostAt = partyLost(T);
  T.lastAdvance = {idx, freeTurns, arrivals, prev, cleared, recycled};
  return T.lastAdvance;
}
function clearEnemies(T){
  const P2 = T.players[2], out = [], gone = (c, row)=>{ out.push({uid: c.uid, defId: c.defId, row, slot: c.slot}); if(!c.token && !c.bloomCopy) P2.graveyard.push({defId: c.defId}); };
  ['left', 'center', 'right'].forEach(k=>{ P2.row[k] = P2.row[k].filter(c=>{ if(!c || c.gap || !(c.hp > 0) || c.cageOf) return true; gone(c, 0); return false; }); });
  (P2.reserve || []).forEach((rw, r)=> Object.keys(rw).forEach(sl=>{ const c = rw[sl]; if(c && c.hp > 0 && !c.cageOf){ gone(c, r + 1); delete rw[sl]; } }));
  T.E.syncSlots(P2); return out;
}
const STAGE_RECYCLE = 3;
function ecclesiaDeck(T, s){ const d = T.seats[s].deck; let n = 0, e = 0; Object.keys(d).forEach(id=>{ n += d[id]; if(T.E.isEcclesiaDef(id)) e += d[id]; }); return n > 0 && e * 2 >= n; }
function recycleSeat(T, s, rnd){
  const P1 = T.players[1], own = Object.assign({}, T.seats[s].deck);
  const take = list=>{ const out = []; for(let i = list.length - 1; i >= 0 && out.length < STAGE_RECYCLE; i--){ const id = list[i] && list[i].defId; if(own[id] > 0){ own[id]--; out.push(list.splice(i, 1)[0].defId); } } return out; };
  if(ecclesiaDeck(T, s)){ const ids = take(P1.exile); if(ids.length){ ids.forEach(id=> P1.graveyard.push({defId: id})); return {seat: s, from: 'exile', ids}; } }
  const ids = take(P1.graveyard);
  withSeat(T, s, pl=> ids.forEach(id=> pl.deck.splice(Math.floor(rnd() * (pl.deck.length + 1)), 0, id)));
  return {seat: s, from: 'graveyard', ids};
}
function runFactor(won, total){
  total = Math.max(1, total | 0); won = Math.max(0, Math.min(total, won | 0)); if(!won) return 0;
  const f = won / total, b = RUN_PAY_BANDS.find(x=> x.all ? won === total : x.maxWon == null || won <= x.maxWon) || {mult: 0};
  return b.all ? b.mult : f * b.mult;
}
function runPay(typeId, partLog){
  const t = typeOf(typeId), total = t.floors.length, log = partLog || [], won = log.filter(r=> r && r.won).length, factor = runFactor(won, total);
  const rankAt = i=>{ const r = log.find(x=> x && x.idx === i && x.won); return r ? r.rank : null; };
  let full = 0; for(let i = 0; i < total; i++) full += floorPay(typeId, i, {won: true, rank: rankAt(i)}).contribution;
  const contribution = Math.round(full * factor);
  return {won, total, factor, full, contribution, gold: Math.round(contribution / PAY.goldPer), dust: 3 * Math.round(contribution / PAY.dustPer), cleared: won === total};
}
function saveSeat(T){ const s = T.loaded; if(s == null) return; const pl = T.players[1], ctx = T.ctx[s]; SEAT_KEYS.forEach(k=>{ ctx[k] = pl[k]; }); T.loaded = null; }
function loadSeat(T, s){ const pl = T.players[1], ctx = T.ctx[s]; SEAT_KEYS.forEach(k=>{ pl[k] = ctx[k]; }); T.loaded = s; }
function withSeat(T, s, fn){
  if(T.loaded === s) return fn(T.players[1]);
  const was = T.loaded; saveSeat(T); loadSeat(T, s);
  try{ return fn(T.players[1]); } finally { saveSeat(T); if(was != null) loadSeat(T, was); }
}
function seatData(T, s){ return T.loaded === s ? T.players[1] : T.ctx[s]; }
function leadSeat(T){ return (Math.max(1, T.round) - 1) % T.n; }
function coopEngine(T){
  const E = T.E, W = Object.create(E);
  const asLead = fn=> function(){ const a = arguments; return withSeat(T, leadSeat(T), ()=> fn.apply(E, a)); };
  W.aiTakeTurn = asLead(E.aiTakeTurn); W.resolveCombat = asLead(E.resolveCombat);
  W.roundStart = function(players, round, sOf, stats, events){
    T.round = round; T.passed = {};
    for(let s = 0; s < T.n; s++) withSeat(T, s, pl=> Object.assign(pl, TURN_FLAGS));
    return withSeat(T, leadSeat(T), ()=> E.roundStart(players, round, sOf, stats, events));
  };
  W.draw = function(pl, n, side, stats, events){
    if(pl !== T.players[1]) return E.draw(pl, n, side, stats, events);
    for(let s = 0; s < T.n; s++) withSeat(T, s, p=> E.draw(p, n, side, stats, events));
  };
  return W;
}
function createTable(opts){
  const t = typeOf(opts.typeId), n = t.players, idx = opts.floorIdx | 0, f = t.floors[idx]; if(!f) throw new Error('no floor ' + idx);
  const given = (opts.seats || []).slice(0, n);
  const firstSeat = given.find(s=> s && !s.cpu && s.deck && Object.keys(s.deck).length) || given.find(s=> s && s.deck && Object.keys(s.deck).length) || {}, firstDeck = firstSeat.deck || {};
  const seats = []; for(let i = 0; i < n; i++){ const s = given[i] || {cpu: true}, own = Object.keys(s.deck || {}).length > 0;
    seats.push({seat: i, name: s.name || '', cpu: !!s.cpu, deck: ((d, o)=>{ Object.keys(d).forEach(id=>{ const k = Math.min(20, Math.floor(Number(d[id]) || 0)); if(k > 0 && Object.prototype.hasOwnProperty.call(opts.defs || {}, id)) o[id] = k; }); return o; })(own ? s.deck : firstDeck, {})  , leader: s.leader || (s.cpu && !own ? firstSeat.leader || null : null), castleHp: Math.max(1, Number(s.castleHp) || 20)}); }
  const seed = (Number(opts.seed) >>> 0) || 1, bh = opts.brambleHp || (x=> x);
  const defs = Object.assign({}, opts.defs, allOverlays(opts.typeId, opts.defs));
  const rnd = mulberry32(mixSeed(seed, idx + 1, 0xF100));
  const E = opts.makeSimEngine(defs, rnd, {recordEvents: opts.recordEvents !== false, aiAim: true, aiLevel: opts.aiLevel != null ? opts.aiLevel : 1, battleMode: 'open',
    musterFrom: (pl, src, r)=>{ if(pl.id !== 1) return null; const s = src ? ownerOf(T, src, r) : T.loaded;
      return s == null ? {hand: null} : {hand: s === T.loaded ? pl.hand : pl === T.players[1] ? T.ctx[s].hand : null, row: rowOfSeat(T.typeId, s), seat: s}; },
    reserveRows: Math.max(1, n - 1)  , reserveActs: true, suddenDeathCastles: false, slotCols: COLS, rules: f.rules || {}});
  const scale = t.healthScale[Math.max(0, Math.min(3, n - 1))];
  const pc = opts.partyCastle || {}, partyHp = Math.max(10, Number(pc.health) || seats.reduce((a, s)=> a + s.castleHp, 0));
  const players = {1: E.newPlayer(1, {}, Object.assign({}, pc, {id: pc.id || 'gd-party', name: pc.name || 'Party', health: partyHp, effects: pc.effects || {}})),
    2: E.newPlayer(2, f.deck, {id: 'gd-' + f.key, name: f.key, health: Math.max(10, Math.round(bh(f.castle) * scale)), effects: {}})};
  const T = {v: 2, typeId: t.id, seed, floorIdx: idx, floorKey: f.key, n, seats, E, defs, players, stats: {}, ctx: {}, loaded: null, round: 1, passed: {},
    over: null, reason: null, cap: partTurns(t.id, idx), aiLevel: opts.aiLevel != null ? opts.aiLevel : 1,
    bh, scale, partStart: 1, partHp: 0, lostAt: 0, partLog: [], lastAdvance: null};
  seats.forEach(s=>{ const tmp = E.newPlayer(1, s.deck), ctx = {}; SEAT_KEYS.forEach(k=>{ ctx[k] = tmp[k]; }); ctx.hand = []; T.ctx[s.seat] = ctx; });
  seats.forEach(s=> withSeat(T, s.seat, pl=> E.draw(pl, 3, 'A', T.stats, [])));
  E.draw(players[2], 3, 'B', T.stats, []);
  const boss = bossIdOf(t.id, idx); if(boss) E.debugSpawnCard(players, sideOf, 2, boss, 0, T.stats, []);
  T.leaderUids = {};
  seats.forEach(s=>{ const id = s.leader; if(!id || !defs[id]) return; let c = null;
    if(s.seat === 0){ E.debugSpawnCard(players, sideOf, 1, id, 0, T.stats, []); c = E.allBoardCards(players[1]).find(x=> x.defId === id && x.slot === 0) || null; }
    else c = E.fillReserve(players[1], rowOfSeat(t.id, s.seat), 0, id);
    if(c){ c.isLeader = true; c.coopSeat = s.seat; if(s.seat > 0) c.holdRow = true; T.leaderUids[s.seat] = c.uid; } });
  T.W = coopEngine(T); T.partHp = players[2].hq.maxHp;
  loadSeat(T, opts.rest != null ? opts.rest : 0);
  return T;
}
function unitAt(T, row, slot){
  const pl = T.players[1]; if(!row) return T.E.allBoardCards(pl).find(c=> c && !c.gap && c.hp > 0 && c.slot === slot) || null;
  const rw = pl.reserve && pl.reserve[row - 1]; return rw && rw[slot] && rw[slot].hp > 0 ? rw[slot] : null;
}
function ownerOf(T, c, row){ return c && c.coopSeat != null ? c.coopSeat : seatOfRow(T.typeId, row); }
function rowLegalSlots(T, row, seat, defId){
  if(seat != null && T.E.ownedCells){ const home = rowOfSeat(T.typeId, seat);
    return T.E.ownedCells(T.players[1], (c, r)=> ownerOf(T, c, r) === seat, home, undefined, defId).filter(x=> x.row === row && COLS.includes(x.slot)).map(x=> x.slot); }
  if(!row) return T.E.legalSlots(T.players[1], defId).filter(sl=> COLS.includes(sl));
  const rw = (T.players[1].reserve || [])[row - 1]; if(!rw) return [];
  const occ = new Set(Object.keys(rw).map(Number).filter(sl=> rw[sl] && rw[sl].hp > 0)), out = new Set();
  if(!occ.has(0)) out.add(0);
  occ.forEach(sl=> [sl - 1, sl + 1].forEach(x=>{ if(!occ.has(x) && !rw[x]) out.add(x); }));
  return [...out].filter(sl=> COLS.includes(sl) && !rw[sl]).sort((a, b)=> a - b);
}
function allCells(T, seat, defId){ const out = []; for(let r = 0; r < T.n; r++) rowLegalSlots(T, r, seat, defId).forEach(slot=> out.push({row: r, slot, owner: seatOfRow(T.typeId, r)})); return out; }
function seatDone(T, s){ return !!(T.passed[s] || seatData(T, s).playedThisTurn); }
function checkAct(T, act){
  if(!act || T.over) return {ok: false, why: 'over'};
  const s = act.seat; if(!(s >= 0 && s < T.n)) return {ok: false, why: 'seat'};
  if(act.kind === 'pass') return seatDone(T, s) ? {ok: false, why: 'done'} : {ok: true};
  return withSeat(T, s, pl=>{
    const h = pl.hand.find(x=> x.uid === act.uid); if(!h) return {ok: false, why: 'card'};
    if(act.kind === 'pitch') return pl.discardUsedThisTurn || T.passed[s] ? {ok: false, why: 'pitched'} : {ok: true};
    if(act.kind !== 'play') return {ok: false, why: 'kind'};
    const d = T.defs[h.defId] || {};
    if(unsupportedCard(d)) return {ok: false, why: 'unsupported'};
    if(T.passed[s] || (pl.playedThisTurn && !d.field)) return {ok: false, why: 'done'};
    if(!T.E.canPlay(pl, h.defId, h.uid)) return {ok: false, why: 'cost'};
    if(noSlotCard(d)) return {ok: true, noCell: true};
    if(!(act.row >= 0 && act.row < T.n) || !rowLegalSlots(T, act.row, s, h.defId).includes(act.slot)) return {ok: false, why: unitAt(T, act.row, act.slot) ? 'taken' : 'cell'};
    return {ok: true};
  });
}
function applyAct(T, act, events){
  events = events || [];
  const r = checkAct(T, act); if(!r.ok) return {ok: false, why: r.why, events};
  const s = act.seat;
  if(act.kind === 'pass'){ T.passed[s] = true; return {ok: true, events}; }
  return withSeat(T, s, pl=>{
    const E = T.E, h = pl.hand.find(x=> x.uid === act.uid);
    if(act.kind === 'pitch'){ const pr = E.pitchCard(T.players, sideOf, 1, h, T.stats, events); return {ok: !!pr, events, defId: h.defId, pitch: pr}; }
    const d = T.defs[h.defId] || {}, noCell = noSlotCard(d);
    const ok = E.placeCard(T.players, sideOf, 1, act.uid, noCell ? 'center' : act.slot, T.stats, events, noCell ? undefined : (act.row ? {reserve: act.row, freeSlot: true} : {freeSlot: true}));
    if(!ok) return {ok: false, why: 'engine', events};
    const ev = [...events].reverse().find(e=> e.type === 'play' && e.side === 'A' && e.defId === h.defId);
    const c = ev && ev.uid != null ? (unitAt(T, act.row | 0, act.slot) || null) : null;
    if(c && c.uid === ev.uid){ c.coopSeat = s; if(act.row > 0) c.holdRow = true; }
    return {ok: true, events, uid: ev ? ev.uid : null, defId: h.defId, noCell};
  });
}
function cpuChoice(T, s){
  if(T.over || seatDone(T, s)) return null;
  const defs = T.defs, row = rowOfSeat(T.typeId, s);
  return withSeat(T, s, pl=>{
    const score = h=>{ const d = defs[h.defId] || {}; return (d.attack || 0) + (d.health || 0) * 0.6 - (d.wait || 0) * 0.5; };
    const hand = pl.hand.filter(h=>{ const d = defs[h.defId] || {}; return !unsupportedCard(d) && !noSlotCard(d) && T.E.canPlay(pl, h.defId, h.uid); }).sort((a, b)=> score(b) - score(a) || a.uid - b.uid);
    const cells = allCells(T, s, hand.length ? hand[0].defId : undefined).sort(  (a, b)=> (a.row !== row) - (b.row !== row) || byCentre(a.slot, b.slot));
    if(hand.length && cells.length) return {kind: 'play', seat: s, uid: hand[0].uid, row: cells[0].row, slot: cells[0].slot};
    if(!pl.discardUsedThisTurn && pl.hand.length && cells.length){ const d0 = pl.hand.slice().sort((a, b)=> ((defs[b.defId] || {}).cost || 0) - ((defs[a.defId] || {}).cost || 0) || a.uid - b.uid)[0]; return {kind: 'pitch', seat: s, uid: d0.uid}; }
    return {kind: 'pass', seat: s};
  });
}
function cpuActs(T, s, apply){
  apply = apply || (a=> applyAct(T, a)); const out = [];
  for(let k = 0; k < 6; k++){ const a = cpuChoice(T, s); if(!a) break; out.push(a); const r = apply(a); if(!r || r.ok === false){ if(a.kind !== 'pass'){ const p = {kind: 'pass', seat: s}; out.push(p); apply(p); } break; } }
  return out;
}
function headlessRound(T, events){
  events = events || []; const W = T.W, P = T.players;
  if(W.setAiLevel) W.setAiLevel(T.aiLevel);
  W.aiTakeTurn(P, sideOf, 2, T.stats, events);
  if(W.setSuddenDeath) W.setSuddenDeath(false, T.round >= 25 ? 2 : 1);
  let over = W.resolveCombat(P, sideOf, T.stats, events, T.round % 2 === 0 ? 1 : 2), forced = null;
  if(over && P[1].hq.hp > 0 && P[2].hq.hp <= 0 && advancePart(T)) over = false;
  if(!over && T.round >= T.cap){ over = true; forced = 0; }
  return finishRound(T, over, forced, events);
}
function finishRound(T, over, forced, events){
  const P = T.players;
  if(over){ const d1 = P[1].hq.hp <= 0, d2 = P[2].hq.hp <= 0; const winner = forced != null ? forced : (d1 && d2) ? 0 : d1 ? 2 : 1;
    T.over = winner === 1 ? 'won' : 'lost'; T.reason = forced === 0 ? 'time' : winner === 1 ? 'castle' : 'party'; partRecord(T, winner === 1); return {over: T.over, winner, reason: T.reason}; }
  [1, 2].forEach(p=>{ P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; });
  T.W.roundStart(P, T.round + 1, sideOf, T.stats, events);
  T.W.draw(P[1], 1, 'A', T.stats, events); T.W.draw(P[2], 1, 'B', T.stats, events);
  return {over: null};
}
function noteRoundEnd(T, m){ if(!m || !m.over) return; T.over = m.winner === 1 ? 'won' : 'lost'; T.reason = m.reason || (m.winner === 1 ? 'castle' : m.winner === 2 ? 'party' : 'time'); partRecord(T, m.winner === 1); }
const UNIT_KEYS = ['uid', 'defId', 'hp', 'atk', 'slot', 'wait', 'shield'];
function tableHash(T){
  if(!T) return ''; const P = T.players, E = T.E, u = c=> UNIT_KEYS.map(k=> c[k] == null ? '' : c[k]).join(':');
  const side = p=> E.allBoardCards(P[p]).filter(c=> c && !c.gap && c.hp > 0).map(u).sort().join('|') + '#' + (P[p].reserve || []).map(rw=> Object.keys(rw).sort().map(k=> rw[k] && rw[k].hp > 0 ? u(rw[k]) : '').join(',')).join('/');
  const seats = []; for(let s = 0; s < T.n; s++){ const d = seatData(T, s); seats.push([s, d.hand.map(h=> h.uid + h.defId).join(','), d.deck.length, d.lumber || 0, d.playedThisTurn ? 1 : 0, T.passed[s] ? 1 : 0].join('/')); }
  return hashStr(JSON.stringify({f: T.floorIdx, r: T.round, o: T.over, hp: [P[1].hq.hp, P[2].hq.hp, P[1].hq.shield || 0, P[2].hq.shield || 0], b: [side(1), side(2)], s: seats, e: [P[2].hand.length, P[2].deck.length]}));
}
const RANK_MULT = {B: 1.01, A: 1.1, S: 1.2, SS: 1.5, SSS: 2.0}, PAY = {goldPer: 48, dustPer: 190};
function rankFor(hp, maxHp, lost){
  if(!(hp > 0)) return null; const f = maxHp > 0 ? hp / maxHp : 0;
  const base = f >= 0.9 ? 'S' : f >= 0.7 ? 'A' : f >= 0.5 ? 'B' : f >= 0.3 ? 'C' : f >= 0.1 ? 'D' : 'E';
  if(base !== 'S' || hp < maxHp) return base; return lost ? 'SS' : 'SSS';
}
function floorPay(typeId, idx, o){
  const sc = typeOf(typeId).scoring[idx] || typeOf(typeId).scoring[0], mult = RANK_MULT[o.rank] || 1;
  const contribution = o.won ? Math.round(sc.overwhelmCap * mult) : Math.round(Math.max(0, Math.min(sc.cap, Math.round((o.dealt || 0) * sc.perInFightHp))) * mult);
  return {contribution, gold: Math.round(contribution / PAY.goldPer), dust: 3 * Math.round(contribution / PAY.dustPer), rank: o.rank || null};
}
function cardPool(dungeonId, defs){
  const dg = typeOf(dungeonId), ids = new Set();
  dg.floors.slice(Math.max(0, dg.poolFloor - 1)).forEach(f=> Object.keys(f.deck).forEach(id=> ids.add(id)));
  return [...ids].filter(id=> defs[id] && !defs[id].token && !defs[id].test).sort();
}
const TEXT_KEYS = [].concat(...Object.keys(DUNGEONS).map(k=>{ const d = DUNGEONS[k]; return [d.nameKey, d.blurbKey].concat(...d.floors.map(f=> [f.nameKey].concat(f.boss ? [f.boss.nameKey] : []))); })).filter(Boolean);
function createHub(opts){
  opts = opts || {}; const peers = new Map(), dropped = new Set(), q = [];
  const defer = opts.defer || (fn=> setTimeout(fn, 0));
  let pumping = false;
  function pump(){ if(pumping) return; pumping = true; defer(()=>{ pumping = false; const batch = q.splice(0); batch.forEach(({to, msg})=>{ const p = peers.get(to); if(p && !dropped.has(to)) p.fns.forEach(fn=>{ try{ fn(clone(msg)); }catch(e){ if(opts.onError) opts.onError(e); else throw e; } }); }); if(q.length) pump(); }); }
  return {
    connect(id){ const me = {fns: []}; peers.set(id, me); dropped.delete(id);
      return {kind: 'hub', send(msg){ if(dropped.has(id)) return; peers.forEach((p, pid)=>{ if(pid !== id) q.push({to: pid, msg}); }); pump(); },
        onMessage(fn){ me.fns.push(fn); }, close(){ peers.delete(id); }}; },
    drop(id){ dropped.add(id); }, restore(id){ dropped.delete(id); }, peers(){ return [...peers.keys()].filter(id=> !dropped.has(id)); },
    flush(){ return new Promise(res=>{ const step = ()=> q.length || pumping ? defer(step) : res(); step(); }); },
  };
}
function broadcastChannelTransport(name, BC){
  BC = BC || (typeof BroadcastChannel !== 'undefined' ? BroadcastChannel : null); if(!BC) return null;
  const ch = new BC('bw-coop-' + name), fns = [];
  ch.onmessage = e=> fns.forEach(fn=>{ try{ fn(e.data); }catch(err){ console.error('coop', err); } });
  return {kind: 'local', send(msg){ try{ ch.postMessage(clone(msg)); }catch(e){} }, onMessage(fn){ fns.push(fn); }, close(){ try{ ch.close(); }catch(e){} }};
}
function supabaseTransport(sb, room, opts){
  if(!sb || !sb.channel) return null;
  const clean = (opts && typeof opts.clean === 'function') ? opts.clean : (x=> x);
  const fns = [], ch = sb.channel('coop-room-' + room, {config: Object.assign({broadcast: {self: false}}, opts && opts.private ? {private: true} : {})});
  ch.on('broadcast', {event: 'coop'}, ({payload})=>{ const msg = clean(payload); fns.forEach(fn=>{ try{ fn(msg); }catch(err){ console.error('coop', err); } }); });
  ch.subscribe();
  return {kind: 'live', send(msg){ try{ const r = ch.send({type: 'broadcast', event: 'coop', payload: msg}); if(r && r.catch) r.catch(()=>{}); }catch(e){} }, onMessage(fn){ fns.push(fn); }, close(){ try{ sb.removeChannel(ch); }catch(e){} }};
}
const PING_MS = 2000, DROP_MS = 8000, BATCH_MS = 120;
function tableFor(start, idx, deps, rest){
  return createTable({makeSimEngine: deps.makeSimEngine, defs: deps.defs, seed: start.seed, typeId: start.typeId, floorIdx: idx, seats: start.seats, rest,
    partyCastle: deps.partyCastle ? deps.partyCastle(start.seats) : null, brambleHp: deps.brambleHp, recordEvents: deps.recordEvents});
}
function applyHeadless(T, act){
  if(act.kind === 'round') return headlessRound(T);
  return applyAct(T, act);
}
function createSession(opts){
  const clock = opts.clock || {now: ()=> Date.now(), setTimeout: (f, ms)=> setTimeout(f, ms), clearTimeout: id=> clearTimeout(id), setInterval: (f, ms)=> setInterval(f, ms), clearInterval: id=> clearInterval(id)};
  const T0 = opts.transport, me = Object.assign({}, opts.me); let typeId = (DUNGEONS[opts.typeId] ? opts.typeId : 'hollow'), N = playersOf(typeId);
  const emit = (k, d)=>{ try{ opts.onEvent && opts.onEvent(k, d); }catch(e){ console.error('coop event', e); } };
  const batchMs = opts.batchMs != null ? opts.batchMs : BATCH_MS;
  const S = {me, code: opts.code, typeId, players: N, isHost: !!opts.host, room: null, T: null, startMsg: null, closed: false, epoch: 0,
    seq: 0, log: [], queue: [], busy: false, inbox: [], batchTimer: null, pending: {}, cidSeq: 0, lastSeen: {}, timers: {}, floorIdx: -1, results: [], ended: null,
    maxHumans: Math.min(N, opts.maxHumans || N), desyncs: 0, rejected: [], cpuT: {}, cpuKey: null};
  function send(t, body){ if(S.closed) return; const msg = Object.assign({t, from: me.peerId, epoch: S.epoch}, body || {}); T0.send(msg); return msg; }
  function mySeat(){ if(!S.room) return null; const i = S.room.seats.findIndex(x=> x && x.peerId === me.peerId); return i >= 0 ? i : null; }
  function humans(room){ return (room || S.room).seats.map((x, i)=> x && !x.cpu ? i : -1).filter(i=> i >= 0); }
  function seatOf(p, connected){ return {peerId: p.peerId, name: p.name || '', deck: p.deck || {}, leader: p.leader || null, castle: p.castle || null, castleHp: p.castleHp || 20, avatar: avatarOf(p), ready: false, cpu: false, connected: connected !== false}; }
  function avatarOf(p){ const a = p && p.avatar; if(!a || typeof a !== 'object') return null; try{ const j = JSON.stringify(a); return j.length <= 2000 ? JSON.parse(j) : null; }catch(e){ return null; } }
  function newRoom(){ const seats = Array(N).fill(null); seats[0] = seatOf(me, true); return {code: S.code, hostId: me.peerId, typeId, players: N, status: 'lobby', seats, epoch: S.epoch}; }
  function broadcastRoster(){ if(!S.isHost) return; S.room.epoch = S.epoch; send('roster', {room: S.room}); emit('roster', S.room); }
  function seenNow(id){ S.lastSeen[id] = clock.now(); }
  function connected(i){ const x = S.room && S.room.seats[i]; return !!(x && !x.cpu && (x.connected !== false)); }
  function addHuman(p){
    const room = S.room, at = room.seats.findIndex(x=> x && x.peerId === p.peerId);
    if(at >= 0){ Object.assign(room.seats[at], {name: p.name || room.seats[at].name, deck: p.deck || room.seats[at].deck, leader: p.leader || room.seats[at].leader, castle: p.castle || room.seats[at].castle, castleHp: p.castleHp || room.seats[at].castleHp, avatar: avatarOf(p) || room.seats[at].avatar || null, connected: true}); return at; }
    if(humans(room).length >= S.maxHumans) return null;
    const free = room.seats.findIndex((x, i)=> i > 0 && (!x || x.cpu)); if(free < 0) return null;
    room.seats[free] = seatOf(p, true); return free;
  }
  function canStart(){ const r = S.room; if(!S.isHost || !r || r.status !== 'lobby') return false; return humans(r).filter(i=> r.seats[i].peerId !== me.peerId).every(i=> r.seats[i].ready && r.seats[i].connected); }
  function start(){
    if(!canStart()) return false;
    const r = S.room; r.status = 'playing';
    const seats = r.seats.map((x, i)=> x && !x.cpu ? {seat: i, name: x.name, deck: x.deck, leader: x.leader, castle: x.castle, castleHp: x.castleHp, cpu: false} : {seat: i, cpu: true, name: '', deck: null, leader: null, castle: null, castleHp: 20});
    r.seats = r.seats.map((x, i)=> x && !x.cpu ? x : {peerId: 'cpu-' + i, name: '', cpu: true, ready: true, connected: true});
    const seed = (opts.seed != null ? opts.seed : Math.floor(Math.random() * 4294967295)) >>> 0;
    S.startMsg = {seed, typeId, seats, defsHash: (opts.deps && opts.deps.defsHash) || ''};
    broadcastRoster(); send('start', {start: S.startMsg}); emit('start', S.startMsg);
    hostAct({kind: 'floor', idx: 0}); return true;
  }
  function hostAct(a){ const act = Object.assign({}, a, {seq: ++S.seq}); if(act.kind === 'round') act.hash = S.T ? tableHash(S.T) : ''; send('act', {act}); enqueue(act); return act; }
  function enqueue(act){ S.queue.push(act); S.queue.sort((x, y)=> x.seq - y.seq); pump(); }
  async function pump(){
    if(S.busy || S.closed) return; S.busy = true;
    try{
      while(S.queue.length && !S.closed && !S.syncing){
        const want = S.log.length ? S.log[S.log.length - 1].seq + 1 : 1, act = S.queue[0];
        if(act.seq < want){ S.queue.shift(); continue; }
        if(act.seq > want){ if(!S.isHost) requestSync('gap'); break; }
        S.queue.shift(); if(await applyOne(act) === 'stop') break; S.log.push(act);
      }
    } finally { S.busy = false; }
    if(S.isHost && !S.closed){ if(S.inbox.length && !S.batchTimer) S.batchTimer = clock.setTimeout(flush, 0); maybeRound(); }
  }
  async function applyOne(act){
    if(act.kind === 'floor'){ S.floorIdx = act.idx; S.pending = {}; S.T = null;
      if(S.startMsg && opts.deps && S.defsOk !== false){ try{ S.T = tableFor(S.startMsg, act.idx, opts.deps, mySeat() != null ? mySeat() : 0); }catch(e){ console.error('coop floor', e); } }
      emit('floor', {idx: act.idx, T: S.T}); maybeAutoPlay(); scheduleCpu(); return; }
    if(act.kind === 'end'){ S.ended = act.how; if(S.room) S.room.status = 'done'; emit('end', {how: act.how, results: S.results.slice()}); return; }
    const T = S.T; if(!T) return;
    if(act.kind === 'round'){
      if(act.hash && act.hash !== tableHash(T) && !S.isHost){ S.desyncs++; emit('desync', {mine: tableHash(T), host: act.hash}); S.syncing = true; S.syncAsked = 0; requestSync('hash'); return 'stop'; }
      const was = T.floorIdx, res = await (opts.apply ? opts.apply(act, T, S) : applyHeadless(T, act));
      if(res && res.over && !T.over) noteRoundEnd(T, res);
      if(T.floorIdx !== was){ for(let i = was; i < T.floorIdx; i++) S.results[i] = 'won'; S.floorIdx = T.floorIdx; emit('part', {idx: T.floorIdx, from: was, T, advance: T.lastAdvance}); }
      emit('round', {act, res, T});
      if(T.over){ S.results[T.floorIdx] = T.over; emit('floorEnd', {idx: T.floorIdx, result: T.over, reason: T.reason, T, last: T.floorIdx >= typeOf(typeId).floors.length - 1}); hostAfterFloor(); }
      else { maybeAutoPlay(); scheduleCpu(); }
      return;
    }
    landAct(act);
  }
  function landAct(act){
    const T = S.T, mine = act.cid && S.pending[act.cid]; if(mine) delete S.pending[act.cid];
    const res = opts.apply ? opts.apply(act, T, S) : applyHeadless(T, act);
    if(!res || res.ok === false){ S.desyncs++; emit('desync', {act, why: res && res.why}); }
    emit('act', {act, res, mine: !!mine});
    maybeAutoPlay();
    return res;
  }
  function clearCpu(){ Object.keys(S.cpuT).forEach(k=> clock.clearTimeout(S.cpuT[k])); S.cpuT = {}; }
  function scheduleCpu(){
    const T = S.T; if(!opts.cpuDelay || !S.isHost || S.closed || !T || T.over || !S.room) return;
    const key = T.floorIdx + ':' + T.round; if(S.cpuKey === key) return;
    clearCpu(); S.cpuKey = key;
    S.room.seats.forEach((x, i)=>{ if(!x || !x.cpu || seatDone(T, i)) return; let ms = 0; try{ ms = Math.max(0, Number(opts.cpuDelay(T, i)) || 0); }catch(e){}
      S.cpuT[i] = clock.setTimeout(()=> cpuTurn(i, key), ms); });
  }
  function cpuTurn(i, key){
    const T = S.T; if(S.closed || !S.isHost || !T || T.over || S.cpuKey !== key){ delete S.cpuT[i]; return; }
    if(S.busy || S.queue.length || S.inbox.length || S.batchTimer){ S.cpuT[i] = clock.setTimeout(()=> cpuTurn(i, key), 60); return; }
    delete S.cpuT[i];
    if(!seatDone(T, i)){ S.busy = true; try{ cpuActs(T, i, a=> hostLand(a)); } finally { S.busy = false; } }
    maybeRound();
  }
  function maybeRound(){
    const T = S.T; if(!S.isHost || !T || T.over || S.busy || S.queue.length || S.inbox.length || S.batchTimer) return;
    if(Object.keys(S.cpuT).length) return;
    if(!humans().filter(connected).every(i=> seatDone(T, i))) return;
    S.busy = true;
    try{ for(let i = 0; i < N; i++){ if(!seatDone(T, i)) cpuActs(T, i, a=> hostLand(a)); } }
    finally { S.busy = false; }
    hostAct({kind: 'round'});
  }
  function hostLand(a){ const act = Object.assign({}, a, {seq: ++S.seq}); send('act', {act}); const r = landAct(act); S.log.push(act); return r; }
  function hostAfterFloor(){
    if(!S.isHost) return; const T = S.T, last = T.floorIdx >= typeOf(typeId).floors.length - 1;
    if(T.over !== 'won' || last) hostAct({kind: 'end', how: T.over === 'won' ? 'cleared' : 'lost'});
  }
  function nextFloor(){
    const T = S.T; if(!S.isHost || !T || T.over !== 'won' || T.floorIdx >= typeOf(typeId).floors.length - 1) return false;
    hostAct({kind: 'floor', idx: T.floorIdx + 1}); return true;
  }
  function claim(c){
    const seat = mySeat(); if(seat == null || !S.T || S.T.over) return {ok: false, why: 'seat'};
    const act = Object.assign({}, c, {seat});
    const pend = Object.values(S.pending);
    if(act.kind === 'play' && pend.some(p=> p.kind === 'play' && p.row === act.row && p.slot === act.slot)) return {ok: false, why: 'taken'};
    if(pend.some(p=> p.uid != null && p.uid === act.uid) || (act.kind === 'pass' && pend.some(p=> p.kind === 'pass'))) return {ok: false, why: 'pending'};
    if(act.kind === 'play' && pend.some(p=> p.kind === 'play' && !p.field)) return {ok: false, why: 'done'};
    const ok = checkAct(S.T, act); if(!ok.ok) return ok;
    const cid = me.peerId + ':' + (++S.cidSeq); S.pending[cid] = Object.assign({cid}, act);
    if(S.isHost) hostInbox({seat, c: act, cid}); else send('claim', {seat, floor: S.floorIdx, c: act, cid});
    emit('pending', {cid, act}); return {ok: true, cid};
  }
  function hostInbox(item){ item.at = clock.now(); item.n = S.inbox.length; S.inbox.push(item); if(!S.batchTimer) S.batchTimer = clock.setTimeout(flush, batchMs); }
  function flush(){
    S.batchTimer = null; if(!S.isHost || S.closed) return;
    if(S.busy || S.queue.length){ S.batchTimer = clock.setTimeout(flush, 30); return; }
    const batch = S.inbox.splice(0).sort((a, b)=> a.seat - b.seat || a.n - b.n);
    S.busy = true;
    try{
      batch.forEach(it=>{
        const T = S.T, act = Object.assign({}, it.c, {seat: it.seat, cid: it.cid});
        const r = T ? checkAct(T, act) : {ok: false, why: 'over'};
        if(!r.ok){ const u = T && act.kind === 'play' ? unitAt(T, act.row | 0, act.slot) : null, by = u && u.coopSeat != null ? u.coopSeat : null;
          send('reject', {to: it.seat, cid: it.cid, why: r.why, by}); onReject({cid: it.cid, why: r.why, by, seat: it.seat}); return; }
        hostLand(act); });
    } finally { S.busy = false; }
    maybeRound();
  }
  function onReject(m){
    if(m.seat !== mySeat() || !S.pending[m.cid]) return; const p = S.pending[m.cid]; delete S.pending[m.cid];
    S.rejected.push({cid: m.cid, why: m.why, by: m.by}); emit('reject', {cid: m.cid, why: m.why, by: m.by, act: p || null}); maybeAutoPlay();
  }
  function restore(start, log){
    if(!S.isHost || !start) return;
    S.room.status = 'playing'; S.room.seats = start.seats.map((x, i)=> i === 0 ? Object.assign(seatOf(me, true), {ready: true}) : {peerId: 'cpu-' + i, name: '', cpu: true, ready: true, connected: true});
    catchUp(start, (log || []).slice()); S.cpuKey = null; scheduleCpu(); maybeAutoPlay(); maybeRound();
  }
  function requestSync(why){ if(S.syncAsked && clock.now() - S.syncAsked < 1500) return; S.syncAsked = clock.now(); send('sync', {why, have: S.log.length ? S.log[S.log.length - 1].seq : 0}); }
  function sameDefs(start){ return !(opts.deps && opts.deps.defsHash && start.defsHash && opts.deps.defsHash !== start.defsHash); }
  function catchUp(start, log){
    S.startMsg = start; S.queue = []; S.log = []; S.T = null;
    if(!(S.defsOk = sameDefs(start))){ S.pending = {}; S.syncing = false; emit('caughtUp', {T: null, ended: null, refused: true}); return; }
    log = log || []; let T = null; const floorAt = [...log].reverse().find(a=> a.kind === 'floor') || {seq: Infinity};
    log.forEach(a=>{ if(a.kind === 'floor' && a === floorAt){ S.floorIdx = a.idx; T = tableFor(start, a.idx, opts.deps, mySeat() != null ? mySeat() : 0); S.T = T; }
      else if(T && a.seq > floorAt.seq && a.kind !== 'end') { const was = T.floorIdx, r = applyHeadless(T, a); for(let i = was; i < T.floorIdx; i++) S.results[i] = 'won'; S.floorIdx = T.floorIdx; if(a.kind === 'round' && T.over) S.results[T.floorIdx] = T.over; void r; }
      if(a.kind === 'end'){ S.ended = a.how; }
      S.log.push(a); });
    S.seq = S.log.length ? S.log[S.log.length - 1].seq : 0; S.pending = {}; S.syncing = false;
    emit('caughtUp', {T: S.T, ended: S.ended});
  }
  function onMsg(msg){
    if(S.closed || !msg || msg.from === me.peerId) return;
    seenNow(msg.from);
    switch(msg.t){
      case 'hello': if(S.isHost) onHello(msg); break;
      case 'roster':
        if(msg.room && (msg.epoch || 0) >= S.epoch && !(S.isHost && (msg.epoch || 0) === S.epoch)){ const wasHost = S.isHost; S.epoch = msg.epoch || 0; S.room = msg.room; S.isHost = msg.room.hostId === me.peerId;
          if(DUNGEONS[msg.room.typeId] && msg.room.typeId !== typeId){ typeId = S.typeId = msg.room.typeId; N = S.players = playersOf(typeId); S.maxHumans = Math.min(N, opts.maxHumans || N); }
          emit('roster', S.room);
          if(wasHost && !S.isHost) clearBatch();
          if(S.pendingReady && mySeat() != null){ const p = S.pendingReady; S.pendingReady = null; setReady(p.on, p.deck); }
          resendPending(); } break;
      case 'full': if(msg.to === me.peerId) emit('full', msg); break;
      case 'ready': if(S.isHost && S.room && S.room.status === 'lobby'){ const i = S.room.seats.findIndex(x=> x && x.peerId === msg.from); if(i >= 0){ S.room.seats[i].ready = !!msg.ready; if(msg.deck) S.room.seats[i].deck = msg.deck; if(msg.leader !== undefined) S.room.seats[i].leader = msg.leader; broadcastRoster(); } } break;
      case 'leave': onLeave(msg.from, !!msg.host); break;
      case 'start': if(!S.isHost){ S.startMsg = msg.start; S.defsOk = sameDefs(msg.start); emit('start', msg.start); } break;
      case 'act': if(!S.isHost || msg.epoch > S.epoch){ enqueue(msg.act); } break;
      case 'claim': if(S.isHost && msg.floor === S.floorIdx && !S.inbox.some(it=> it.cid === msg.cid) && !S.log.some(a=> a.cid === msg.cid)){ const i = S.room.seats.findIndex(x=> x && x.peerId === msg.from); if(i >= 0 && i === msg.seat) hostInbox({seat: i, c: msg.c, cid: msg.cid}); } break;
      case 'reject': if(msg.to === mySeat()) onReject({cid: msg.cid, why: msg.why, by: msg.by, seat: msg.to}); break;
      case 'sync': if(S.isHost && S.startMsg) send('state', {to: msg.from, start: S.startMsg, room: S.room, log: S.log}); break;
      case 'state': if(!S.isHost && msg.to === me.peerId){ if(msg.room) S.room = msg.room; catchUp(msg.start, msg.log || []); } break;
      case 'ping':
        if(S.isHost && msg.host && S.room && S.room.status !== 'done'){
          const seatOfP = id=> { const i = S.room.seats.findIndex(x=> x && x.peerId === id); return i < 0 ? 99 : i; };
          const theirs = msg.seq || 0, mine = S.seq, te = msg.epoch || 0;
          if(theirs > mine || (theirs === mine && (te > S.epoch || (te === S.epoch && seatOfP(msg.from) < seatOfP(me.peerId))))){ S.isHost = false; S.epoch = Math.max(S.epoch, te); S.room.hostId = msg.from; clearBatch(); emit('hostChanged', {hostId: msg.from}); rejoinHello(); }
          else if(te >= S.epoch){ S.epoch = te + 1; broadcastRoster(); } }
        break;
    }
  }
  function clearBatch(){ if(S.batchTimer){ clock.clearTimeout(S.batchTimer); S.batchTimer = null; } S.inbox = []; }
  function resendPending(){ if(S.isHost || !S.room || S.room.status !== 'playing') return; Object.values(S.pending).forEach(p=>{ send('claim', {seat: p.seat, floor: S.floorIdx, c: p, cid: p.cid}); }); }
  function onHello(msg){
    const room = S.room, p = msg.peer || {};
    if(room.status === 'lobby'){ const s = addHuman(Object.assign({}, p, {peerId: msg.from})); if(s == null){ send('full', {to: msg.from}); return; } broadcastRoster(); return; }
    const i = room.seats.findIndex(x=> x && x.peerId === msg.from); if(i < 0){ send('full', {to: msg.from}); return; }
    room.seats[i].connected = true; broadcastRoster(); send('state', {to: msg.from, start: S.startMsg, room, log: S.log});
  }
  function onLeave(peerId, wasHost){
    if(!S.room) return; const i = S.room.seats.findIndex(x=> x && x.peerId === peerId); if(i < 0) return;
    if(S.isHost){ if(S.room.status === 'lobby') S.room.seats[i] = null; else S.room.seats[i].connected = false; broadcastRoster(); maybeRound(); return; }
    if(wasHost || S.room.hostId === peerId){ S.room.seats[i].connected = false; migrate(peerId); }
  }
  function migrate(oldHost){
    const room = S.room; if(!room) return;
    const cand = room.seats.findIndex(x=> x && !x.cpu && x.peerId !== oldHost && (x.peerId === me.peerId || clock.now() - (S.lastSeen[x.peerId] || 0) < DROP_MS));
    const x = cand >= 0 ? room.seats[cand] : null; if(!x || x.peerId !== me.peerId){ emit('hostLost', {waitingFor: x ? x.peerId : null}); return; }
    const others = room.seats.filter(y=> y && !y.cpu && y.peerId !== me.peerId && y.peerId !== oldHost);
    if(others.length && !others.some(y=> clock.now() - (S.lastSeen[y.peerId] || 0) < DROP_MS)){ emit('hostLost', {cutOff: true}); return; }
    S.isHost = true; S.epoch += 1; room.hostId = me.peerId; room.epoch = S.epoch; S.seq = S.log.length ? S.log[S.log.length - 1].seq : 0;
    room.seats.forEach((y, k)=>{ if(y && y.peerId === oldHost){ if(room.status === 'lobby') room.seats[k] = null; else y.connected = false; } });
    broadcastRoster(); emit('hostChanged', {hostId: me.peerId});
    Object.values(S.pending).forEach(p=> hostInbox({seat: p.seat, c: p, cid: p.cid}));
    if(room.status === 'playing') pump().then(()=>{ S.cpuKey = null; scheduleCpu(); maybeRound(); });
  }
  T0.onMessage(onMsg);
  function tick(){
    if(S.closed) return; send('ping', {host: S.isHost, seq: S.seq}); const now = clock.now();
    if(!S.room) return;
    resendPending();
    if(S.isHost){ let changed = false;
      S.room.seats.forEach((x, k)=>{ if(!x || x.cpu || x.peerId === me.peerId) return; const gone = now - (S.lastSeen[x.peerId] || 0) > DROP_MS;
        if(gone && x.connected){ if(S.room.status === 'lobby') S.room.seats[k] = null; else x.connected = false; changed = true; } });
      if(changed){ broadcastRoster(); maybeRound(); }
    } else if(S.room.hostId && S.room.status !== 'done' && now - (S.lastSeen[S.room.hostId] || now) > DROP_MS){ migrate(S.room.hostId); }
  }
  S.timers.ping = clock.setInterval(tick, PING_MS);
  function maybeAutoPlay(){ if(!opts.autoPlay) return; const seat = mySeat(), T = S.T; if(seat == null || !T || T.over || seatDone(T, seat) || Object.keys(S.pending).length) return;
    const go = ()=>{ const T2 = S.T; if(!T2 || T2.over || seatDone(T2, seat) || Object.keys(S.pending).length) return;
      const a = cpuChoice(T2, seat); if(!a) return; const r = claim(a.kind === 'play' ? {kind: 'play', uid: a.uid, row: a.row, slot: a.slot} : a.kind === 'pitch' ? {kind: 'pitch', uid: a.uid} : {kind: 'pass'});
      if(r && r.ok === false && a.kind !== 'pass') claim({kind: 'pass'}); };
    clock.setTimeout(go, typeof opts.autoPlay === 'number' ? opts.autoPlay : 0); }
  if(S.isHost){ S.room = newRoom(); emit('roster', S.room); }
  else { send('hello', {peer: {name: me.name, deck: me.deck, leader: me.leader, castle: me.castle, castleHp: me.castleHp, avatar: me.avatar || null}}); }
  function setReady(on, deck, leader){ const seat = mySeat(); if(seat == null){ S.pendingReady = {on: !!on, deck: deck || null}; return; } if(deck) me.deck = deck;
    if(S.isHost){ S.room.seats[seat].ready = !!on; if(deck) S.room.seats[seat].deck = deck; if(leader !== undefined) S.room.seats[seat].leader = leader; broadcastRoster(); } else send('ready', {ready: !!on, deck: deck || null, leader}); }
  function setType(id){
    if(!S.isHost || !S.room || S.room.status !== 'lobby' || !DUNGEONS[id]) return false;
    const n = playersOf(id); if(S.room.seats.some((x, i)=> x && !x.cpu && i >= n)) return false;
    typeId = S.typeId = id; N = S.players = n; S.maxHumans = Math.min(N, opts.maxHumans || N);
    S.room.seats = Array.from({length: N}, (_, i)=> S.room.seats[i] || null); S.room.typeId = id; S.room.players = N;
    S.room.seats.forEach(x=>{ if(x && x.peerId !== me.peerId) x.ready = false; });
    broadcastRoster(); return true;
  }
  function leave(){ if(S.closed) return; send('leave', {host: S.isHost}); close(); }
  function close(){ S.closed = true; clearBatch(); clearCpu(); if(S.timers.ping) clock.clearInterval(S.timers.ping); try{ T0.close(); }catch(e){} }
  function rejoinHello(){ S.lastSeen = {}; send('hello', {peer: {name: me.name, deck: me.deck, leader: me.leader, castle: me.castle, castleHp: me.castleHp, avatar: me.avatar || null}}); }
  Object.assign(S, {mySeat, setReady, canStart, start, claim, nextFloor, setType  , restore  , leave, close, rejoinHello, tick, flush, _onMsg: onMsg, humansIn: ()=> S.room ? humans() : [],
    myAutoPlay: maybeAutoPlay, seatDone: i=> S.T ? seatDone(S.T, i) : false});
  return S;
}
function newRoomCode(rnd){ rnd = rnd || Math.random; const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for(let i = 0; i < 6; i++) s += A[Math.floor(rnd() * A.length)]; return s; }
function defsHash(defs, ids){ const list = [...new Set(ids)].sort().map(id=>{ const d = defs[id] || {}; return [id, d.attack, d.health, d.cost, d.wait, JSON.stringify(d.effects || {})].join(';'); }); return hashStr(list.join('|') + JSON.stringify(DUNGEONS)); }
function roomCardIds(decks){ const ids = new Set(); Object.values(DUNGEONS).forEach(dg=> dg.floors.forEach(f=>{ Object.keys(f.deck).forEach(id=> ids.add(id)); if(f.boss) ids.add(f.boss.base); })); (decks || []).forEach(d=> Object.keys(d || {}).forEach(id=> ids.add(id))); return [...ids]; }
const api = {DUNGEONS, ENERGY_COST, COLS, SEAT_KEYS, TEXT_KEYS, PING_MS, DROP_MS, BATCH_MS, RANK_MULT, PAY,
  PARTS_MIN, PARTS_MAX, FREE_TURNS, ARRIVAL_WAIT_MIN, RUN_PAY_BANDS, partsOf, allOverlays, hasNextPart, advancePart, partRecord, partyLost, runFactor, runPay, partTurns,   STAGE_RECYCLE, clearEnemies, recycleSeat, ecclesiaDeck,
  typeOf, playersOf, rowOfSeat, seatOfRow, floorDef, floorOverlay, bossIdOf, createTable, coopEngine, withSeat, seatData, leadSeat, unitAt, ownerOf, rowLegalSlots, allCells,
  seatDone, checkAct, applyAct, cpuChoice, cpuActs, headlessRound, finishRound, noteRoundEnd, tableHash, applyHeadless, tableFor, unsupportedCard, noSlotCard,
  rankFor, floorPay, cardPool, createHub, broadcastChannelTransport, supabaseTransport, createSession, newRoomCode, defsHash, roomCardIds, mulberry32, mixSeed};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodCoop = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
(function(root){
'use strict';
const COSMETIC = new Set(['flavor', 'art', 'arts', 'icon', 'uuid', 'numericId', 'locked', 'source', 'lore', 'credit', 'artCredit', 'level', 'barks', 'creatorNote']);
function stableStringify(v){
  if(v === null || typeof v !== 'object') return JSON.stringify(v === undefined ? null : v);
  if(Array.isArray(v)) return '[' + v.map(stableStringify).join(',') + ']';
  return '{' + Object.keys(v).filter(k=> v[k] !== undefined).sort().map(k=> JSON.stringify(k) + ':' + stableStringify(v[k])).join(',') + '}';
}
const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
const KI = new Int32Array(K);
function sha256(str){
  const enc = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(str) : Uint8Array.from(unescape(encodeURIComponent(str)), c=> c.charCodeAt(0));
  const n = enc.length, total = ((n + 9 + 63) >> 6) << 6, bytes = new Uint8Array(total);
  bytes.set(enc); bytes[n] = 0x80;
  const hi = Math.floor(n / 0x20000000), lo = (n << 3) >>> 0;
  bytes[total-8] = hi >>> 24; bytes[total-7] = (hi >>> 16) & 255; bytes[total-6] = (hi >>> 8) & 255; bytes[total-5] = hi & 255;
  bytes[total-4] = lo >>> 24; bytes[total-3] = (lo >>> 16) & 255; bytes[total-2] = (lo >>> 8) & 255; bytes[total-1] = lo & 255;
  const H = new Int32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
  const W = new Int32Array(64), Kt = KI;
  for(let off = 0; off < total; off += 64){
    for(let t = 0, o = off; t < 16; t++, o += 4) W[t] = (bytes[o] << 24) | (bytes[o+1] << 16) | (bytes[o+2] << 8) | bytes[o+3];
    for(let t = 16; t < 64; t++){
      const x = W[t-15], y = W[t-2];
      W[t] = (W[t-16] + (((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3)) + W[t-7] + (((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10))) | 0;
    }
    let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for(let t = 0; t < 64; t++){
      const t1 = (h + (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) + ((e & f) ^ (~e & g)) + Kt[t] + W[t]) | 0;
      const t2 = ((((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  return Array.from(H, x=> (x >>> 0).toString(16).padStart(8, '0')).join('');
}
function gameplayView(def){
  const out = {};
  Object.keys(def || {}).forEach(k=>{ if(!COSMETIC.has(k)) out[k] = def[k]; });
  return out;
}
function cardRows(defs){
  const list = Array.isArray(defs) ? defs : Object.keys(defs || {}).map(id=> Object.assign({id}, defs[id]));
  const SPL = (typeof BramblewoodSkillParams !== 'undefined' && BramblewoodSkillParams) || (()=>{ try{ return typeof require === 'function' ? require('./bramblewood-skillparams.js') : null; }catch(e){ return null; } })();
  const rows = list.filter(d=> d && !d.pool).map(d=> SPL ? SPL.expandDef(d) : d).map(gameplayView).sort((a,b)=> String(a.id) < String(b.id) ? -1 : String(a.id) > String(b.id) ? 1 : 0);
  return rows;
}
function cardDataHash(defs){ return sha256(stableStringify(cardRows(defs))); }
async function cardDataHashAsync(defs){
  const text = stableStringify(cardRows(defs));
  try{ if(typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined'){
    const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)); return Array.from(new Uint8Array(d), b=> b.toString(16).padStart(2, '0')).join(''); } }catch(e){}
  return sha256(text);
}
const api = {stableStringify, sha256, gameplayView, cardDataHash, cardDataHashAsync, COSMETIC};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodIntegrity = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
(function(root){
'use strict';
if(typeof window === 'undefined' || typeof document === 'undefined'){ if(typeof module!=='undefined' && module.exports) module.exports = {}; return; }
const COMMON = `
precision mediump float;
uniform vec2 u_res; uniform float u_time; uniform vec2 u_mouse; uniform float u_int;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for(int i = 0; i < 4; i++){ v += a*noise(p); p = p*2.03 + 1.7; a *= 0.5; } return v; }
// glowing points, one chance per grid cell, drifting with the cell grid; q is aspect-correct
float sparks(vec2 q, float scale, float t, vec2 drift, float size, float density){
  vec2 p = q*scale + drift*t; vec2 id = floor(p); vec2 f = fract(p) - 0.5;
  float h = hash(id);
  vec2 o = (vec2(hash(id+3.1), hash(id+7.7)) - 0.5)*0.6 + 0.15*vec2(sin(t*1.3 + h*6.28), cos(t*1.1 + h*12.0));
  float d = length(f - o); float tw = 0.55 + 0.45*sin(t*(1.5 + h*3.0) + h*40.0);
  return step(1.0 - density, h) * smoothstep(size, 0.0, d) * tw;
}
// diagonal god rays from the top-left; uv is 0..1 with y down
float shafts(vec2 uv, float t){
  vec2 dir = normalize(vec2(0.8, 1.0)); float x = dot(uv, vec2(dir.y, -dir.x));
  float r = noise(vec2(x*7.0, t*0.12)) * noise(vec2(x*19.0 + 3.0, t*0.2));
  return r * smoothstep(1.3, 0.0, dot(uv, dir));
}
float caustic(vec2 uv, float t){
  vec2 p = mod(uv*6.2831, 6.2831) - 250.0; vec2 i = p; float c = 1.0; float inten = 0.005;
  for(int n = 0; n < 4; n++){ float tt = t*(1.0 - (3.5/float(n+1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0/length(vec2(p.x/(sin(i.x+tt)/inten), p.y/(cos(i.y+tt)/inten))); }
  c /= 4.0; c = 1.17 - pow(c, 1.4); return pow(abs(c), 8.0);
}
`;
const VERT = `attribute vec2 a_pos; void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }`;
const SCENE_FRAG = COMMON + `
uniform sampler2D u_tex; uniform vec2 u_texSize; uniform vec2 u_focus; uniform sampler2D u_depthTex; uniform float u_hasDepth;
vec2 coverUV(vec2 uv){ float ca = u_res.x/u_res.y, ia = u_texSize.x/u_texSize.y;
  vec2 s = ca > ia ? vec2(1.0, ia/ca) : vec2(ca/ia, 1.0);
  vec2 f = u_focus + u_mouse*0.012; return f + (uv - u_focus)*s; }
void main(){
  vec2 uv = vec2(gl_FragCoord.x/u_res.x, 1.0 - gl_FragCoord.y/u_res.y);
  vec2 q = gl_FragCoord.xy/u_res.y;
  float t = u_time;
  vec2 iu = coverUV(uv);
  // Depth parallax (effects experiment #2): near pixels (white in the depth map) shift with the
  // camera, far ones barely move. Three refinement steps keep the shift stable at depth edges.
  if(u_hasDepth > 0.5){
    vec2 cam = u_mouse + 0.35*vec2(sin(t*0.21), cos(t*0.17));
    vec2 p = iu;
    for(int k = 0; k < 3; k++){ float d = texture2D(u_depthTex, p).r; p = iu - (d - 0.4) * cam * vec2(0.026, 0.016) * u_int; }
    iu = clamp(p, vec2(0.001), vec2(0.999));
  }
  vec3 c0 = texture2D(u_tex, iu).rgb;
  float green = smoothstep(0.02, 0.14, c0.g - max(c0.r, c0.b));
  // blue in the lower part of the picture is water; blue up top is sky and stays still
  float water = smoothstep(0.03, 0.16, c0.b - max(c0.r, c0.g*0.92)) * smoothstep(0.38, 0.55, iu.y);
  // a painted scene with a depth map also carries a water mask in its green channel: use that
  // instead of the colour guess, so blue birds and flowers stay still and only the river moves
  if(u_hasDepth > 0.5) water = texture2D(u_depthTex, iu).g;
  vec2 px = 1.0/u_texSize;
  // wind: foliage sways in gusts, more near the top of the picture
  float gust = 0.6 + 0.4*sin(t*0.35) * noise(vec2(t*0.2, 1.0));
  vec2 off = vec2(sin(t*1.7 + iu.y*28.0 + noise(iu*7.0 + t*0.25)*5.0), 0.0) * px * 1.6 * green * gust * u_int;
  // water: ripples
  off += water * vec2(sin(iu.y*150.0 + t*2.4), cos(iu.x*80.0 + t*1.6)) * px * 1.2 * u_int;
  vec3 col = texture2D(u_tex, iu + off).rgb;
  // glints on water
  float gli = pow(noise(iu*vec2(60.0, 260.0) + vec2(t*0.6, t*1.2)), 10.0) * water;
  col += vec3(0.9, 0.97, 1.0) * gli * 1.6 * u_int;
  // bloom-lite: bright neighbours bleed light
  vec3 b = vec3(0.0);
  for(int k = 0; k < 4; k++){ float a = float(k)*1.5708 + 0.785; vec3 s = texture2D(u_tex, iu + vec2(cos(a), sin(a))*px*3.0).rgb;
    b += max(s - 0.72, 0.0); }
  col += b * 0.55 * u_int;
  // light shafts and fireflies
  col += vec3(1.0, 0.9, 0.65) * shafts(uv, t) * 0.32 * u_int;
  float ff = sparks(q, 7.0, t, vec2(0.05, -0.08), 0.12, 0.22) + sparks(q, 12.0, t, vec2(-0.04, -0.05), 0.1, 0.15)*0.6;
  col += vec3(0.85, 1.0, 0.45) * ff * smoothstep(0.15, 0.6, uv.y) * u_int;
  // slow breathing light + vignette
  col *= 0.96 + 0.04*sin(t*0.5);
  col *= mix(1.0, smoothstep(1.25, 0.35, length((uv - vec2(0.5, 0.45))*vec2(1.2, 1.0))), 0.55);
  gl_FragColor = vec4(col, 1.0);
}`;
const MAP_FRAG = COMMON + `
uniform float u_kind; uniform vec3 u_tint;
// Lighting (2026-10-05): up to 4 short-lived point lights (x, y in 0..1 with y down, radius in
// screen heights, strength) and an optional lit cloth texture for the battlefield felt.
uniform vec4 u_lights[4]; uniform vec3 u_lightCol[4]; uniform float u_felt;
// Shockwave (2026-10-05): x, y (0..1, y down), age 0..1, strength. A bright crest with a dark trough
// behind it rolls out across the felt — castle hits and the heaviest blows.
uniform vec4 u_wave; uniform vec3 u_waveCol;
// Card shadows (2026-10-05): up to 12 card rectangles (x, y, w, h in 0..1, y down) cast soft
// shadows on the felt, pushed away from the lamp.
uniform vec4 u_cards[12]; uniform float u_ncards;
float boxSdf(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
vec4 add(vec4 acc, vec3 c, float a){ a = clamp(a, 0.0, 1.0); return acc + vec4(c*a, a)*(1.0 - acc.a); }
void main(){
  vec2 uv = vec2(gl_FragCoord.x/u_res.x, 1.0 - gl_FragCoord.y/u_res.y);
  vec2 q = gl_FragCoord.xy/u_res.y;
  float t = u_time; vec4 o = vec4(0.0); int k = int(u_kind + 0.5);
  vec2 m = vec2(u_mouse.x*0.5 + 0.5, u_mouse.y*0.5 + 0.5); // pointer in uv
  float aspect = u_res.x/u_res.y;
  if(k == 0){ // forest: canopy dapple, light shafts, fireflies
    float d = fbm(uv*vec2(3.2, 4.0)*vec2(aspect, 1.0)*0.6 + vec2(t*0.045, t*0.02) + 0.3*vec2(sin(t*0.4), 0.0));
    o = add(o, vec3(1.0, 0.95, 0.7), smoothstep(0.58, 0.78, d)*0.28);
    o = add(o, vec3(0.0, 0.05, 0.0), smoothstep(0.42, 0.22, d)*0.30);
    o = add(o, vec3(1.0, 0.92, 0.6), shafts(uv, t)*0.34);
    o = add(o, vec3(0.8, 1.0, 0.4), sparks(q, 9.0, t, vec2(0.05, -0.06), 0.14, 0.18));
  } else if(k == 1 || k == 6){ // water / coral: caustics, glints, bubbles
    // 2026-10-08: two caustic patterns at different scales and speeds fade into each other, a little softer.
    float cA = caustic(uv*vec2(aspect, 1.0)*0.9 + vec2(t*0.01, 0.0), t*0.45);
    float cB = caustic(uv*vec2(aspect, 1.0)*1.25 + vec2(-t*0.012, t*0.006) + 3.7, t*0.38 + 11.0);
    float c = mix(cA, cB, smoothstep(0.15, 0.85, 0.5 + 0.5*sin(t*0.35)));
    o = add(o, vec3(0.75, 0.95, 1.0), c*0.14); // 2026-10-10 (user: water still too strong): caustics about half as bright
    o = add(o, vec3(0.0, 0.1, 0.2), smoothstep(0.4, 1.0, uv.y)*0.18);
    if(k == 6){ vec2 bq = q*10.0 + vec2(0.0, t*0.9); vec2 id = floor(bq); vec2 f = fract(bq) - 0.5; float h = hash(id);
      float r = length(f - (vec2(hash(id+2.0), 0.0) - 0.5)*0.5 - vec2(sin(t*2.0 + h*9.0)*0.08, 0.0));
      o = add(o, vec3(0.85, 1.0, 1.0), step(0.86, h) * smoothstep(0.03, 0.0, abs(r - 0.12)) * 0.5); }
    else o = add(o, vec3(1.0), sparks(q, 18.0, t, vec2(0.15, 0.0), 0.06, 0.12)*0.4);
  } else if(k == 2 || k == 8 || k == 10){ // fire / foundry / storm: lava glow, smoke, rising embers
    float g = fbm(vec2(uv.x*aspect*2.0, uv.y*3.0 - t*0.25));
    float glow = smoothstep(0.45, 1.0, uv.y) * (0.55 + 0.45*sin(t*1.3 + g*6.0));
    o = add(o, vec3(1.0, 0.45, 0.1), glow*g*(k == 8 ? 0.55 : 0.38));
    o = add(o, vec3(0.08, 0.05, 0.05), smoothstep(0.5, 0.0, uv.y) * fbm(uv*vec2(aspect*2.0, 2.0) + vec2(t*0.03, t*0.06)) * 0.45);
    float e = sparks(q, 11.0, t, vec2(0.12, 0.55), 0.09, 0.28) + sparks(q, 20.0, t, vec2(-0.1, 0.8), 0.07, 0.2);
    o = add(o, vec3(1.0, 0.6, 0.2), e);
    // Foundry lava dust (2026-10-10, user: "embers like lava dust in Terraria, with bright shaders, not as strong as lens
    // flares"): tiny bright embers rising and wobbling, each with a soft orange glow around it.
    if(k == 8){
      vec2 wq = q + vec2(sin(q.y*9.0 + t*1.7)*0.012, 0.0);
      float core = sparks(wq, 30.0, t, vec2(0.06, 0.42), 0.07, 0.22) + sparks(wq + 1.7, 44.0, t, vec2(-0.05, 0.6), 0.06, 0.18);
      float halo = sparks(wq, 30.0, t, vec2(0.06, 0.42), 0.34, 0.22)*0.32 + sparks(wq + 1.7, 44.0, t, vec2(-0.05, 0.6), 0.3, 0.18)*0.26;
      o = add(o, vec3(1.0, 0.93, 0.6), core*1.1);
      o = add(o, vec3(1.0, 0.48, 0.12), halo);
    }
    if(k == 10){ float slot = floor(t*1.5); float fl = step(0.94, hash(vec2(slot, 3.0))) * exp(-fract(t*1.5)*7.0);
      o = add(o, vec3(0.85, 0.9, 1.0), fl*0.45); }
  } else if(k == 3){ // caves: fog, spores, and a lantern that follows the pointer
    float f = fbm(uv*vec2(aspect*1.6, 2.2) + vec2(t*0.035, -t*0.01));
    o = add(o, vec3(0.6, 0.55, 0.75), smoothstep(0.45, 0.85, f)*0.32);
    float lamp = smoothstep(0.38, 0.0, length((uv - m)*vec2(aspect, 1.0)));
    o = add(o, vec3(0.0, 0.0, 0.02), (1.0 - lamp)*0.2); // the deep dark now comes from the page's .cave-dark layer, which also covers the skirmishes and trail (2026-10-10)
    o = add(o, vec3(1.0, 0.8, 0.45), lamp*0.18);
    o = add(o, vec3(0.5, 1.0, 0.95), sparks(q, 10.0, t, vec2(0.03, -0.05), 0.1, 0.16));
  } else if(k == 4){ // savanna: heat shimmer, dust, sun shafts
    float s = sin(uv.y*70.0 - t*3.0 + fbm(uv*vec2(4.0, 2.0) + t*0.2)*6.0);
    o = add(o, vec3(1.0, 0.85, 0.55), smoothstep(0.85, 1.0, s) * smoothstep(0.3, 0.9, uv.y) * 0.16);
    o = add(o, vec3(1.0, 0.9, 0.65), shafts(uv, t)*0.3);
    o = add(o, vec3(1.0, 0.92, 0.75), sparks(q, 14.0, t, vec2(0.35, -0.05), 0.07, 0.2)*0.7);
  } else if(k == 5){ // tundra: aurora and snowfall
    float band = sin(uv.x*aspect*2.5 + fbm(vec2(uv.x*3.0, t*0.1))*4.0 + t*0.25);
    float aur = smoothstep(0.55, 0.0, uv.y) * smoothstep(0.2, 1.0, band) * (0.5 + 0.5*fbm(vec2(uv.x*8.0, t*0.3)));
    o = add(o, mix(vec3(0.3, 1.0, 0.7), vec3(0.6, 0.5, 1.0), uv.x), aur*0.35);
    float sn = sparks(q, 9.0, t, vec2(0.12, -0.55), 0.09, 0.4) + sparks(q, 16.0, t, vec2(0.2, -0.9), 0.07, 0.35)*0.8 + sparks(q, 28.0, t, vec2(0.3, -1.3), 0.06, 0.3)*0.6;
    o = add(o, vec3(1.0), sn*0.9);
  } else if(k == 7){ // swamp: low fog, murk, green fireflies
    float f = fbm(uv*vec2(aspect*1.4, 3.0) + vec2(t*0.05, 0.0));
    o = add(o, vec3(0.65, 0.75, 0.6), smoothstep(0.35, 1.0, uv.y) * smoothstep(0.4, 0.8, f) * 0.38);
    o = add(o, vec3(0.6, 1.0, 0.3), sparks(q, 8.0, t, vec2(0.04, -0.04), 0.14, 0.22));
  } else if(k == 12){ // beach (2026-10-10): warm sun, glints dancing on the shallows, foam lines washing in, drifting spray
    o = add(o, vec3(1.0, 0.93, 0.72), shafts(uv, t)*0.24);
    float w = fbm(uv*vec2(aspect*2.0, 3.0) + vec2(t*0.04, -t*0.02));
    float wash = sin(uv.y*22.0 - t*0.9 + w*5.0 + uv.x*aspect*1.5);
    o = add(o, vec3(1.0, 1.0, 0.95), smoothstep(0.93, 1.0, wash) * smoothstep(0.35, 0.75, w) * 0.10);
    o = add(o, vec3(1.0, 0.98, 0.85), sparks(q, 22.0, t, vec2(0.05, 0.0), 0.05, 0.10)*0.55);
    o = add(o, vec3(1.0), sparks(q + 3.1, 10.0, t, vec2(0.28, 0.04), 0.08, 0.16)*0.35);
    o = add(o, vec3(1.0, 0.75, 0.45), smoothstep(0.55, 0.0, uv.y)*0.05);
  } else if(k == 11){ // rain on the battlefield: slanted streaks and splash rings on the felt
    vec2 rq = vec2(q.x + q.y*0.18, q.y);
    float col = floor(rq.x*90.0); float h = hash(vec2(col, 7.0));
    float y = fract(rq.y*0.8 + t*(1.6 + h*0.8) + h*10.0);
    float streak = step(0.93, h + 0.0*y) * smoothstep(0.0, 0.08, y) * smoothstep(0.2, 0.08, y) * smoothstep(0.5, 0.0, abs(fract(rq.x*90.0) - 0.5));
    o = add(o, vec3(0.8, 0.88, 1.0), streak*0.5);
    vec2 sp = q*6.0; vec2 id = floor(sp); vec2 f = fract(sp) - 0.5; float hh = hash(id);
    float ph = fract(t*0.7 + hh*7.0); float r = length(f - (vec2(hash(id+1.3), hash(id+2.7)) - 0.5)*0.6);
    float ring = smoothstep(0.03, 0.0, abs(r - ph*0.35)) * (1.0 - ph) * step(0.7, hh);
    o = add(o, vec3(0.85, 0.92, 1.0), ring*0.55);
    o = add(o, vec3(0.05, 0.08, 0.12), 0.12);
  } else { // 9 sky: drifting clouds, wind streaks
    float c = fbm(uv*vec2(aspect*1.2, 2.5) + vec2(t*0.04, 0.0));
    o = add(o, vec3(1.0), smoothstep(0.55, 0.85, c)*0.38);
    float row = floor(uv.y*28.0); float rf = fract(uv.y*28.0);
    float st = smoothstep(0.9, 1.0, sin((uv.x*aspect - t*(0.5 + hash(vec2(row, 4.0))*0.5))*2.2 + row*1.7)) * step(0.8, hash(vec2(row, 1.0))) * smoothstep(0.1, 0.0, abs(rf - 0.5));
    o = add(o, vec3(1.0), st*0.45);
    o = add(o, vec3(1.0, 0.95, 0.8), shafts(uv, t)*0.22);
  }
  vec4 outc = o * u_int;
  if(u_felt > 0.5){
    // Felt: a fine woven height field (two crossed threads plus grain), turned into a surface
    // normal and lit by a warm lamp that drifts slowly and leans toward the pointer. Shadows are
    // alpha-only darkening, highlights are additive, so the cloth reads on any table colour.
    vec2 px = gl_FragCoord.xy;
    float f = 1.15;
    float h0 = sin(px.x*f)*sin(px.y*f*0.97) + 0.6*fbm(px*0.035) + 0.25*noise(px*0.6);
    float hx = sin((px.x+1.0)*f)*sin(px.y*f*0.97) + 0.6*fbm((px+vec2(1.0,0.0))*0.035) + 0.25*noise((px+vec2(1.0,0.0))*0.6);
    float hy = sin(px.x*f)*sin((px.y+1.0)*f*0.97) + 0.6*fbm((px+vec2(0.0,1.0))*0.035) + 0.25*noise((px+vec2(0.0,1.0))*0.6);
    vec3 n = normalize(vec3(h0 - hx, h0 - hy, 2.2));
    vec2 lampUv = vec2(0.32 + 0.22*m.x + 0.05*sin(t*0.13), 0.18 + 0.12*m.y + 0.04*cos(t*0.11));
    vec3 L = normalize(vec3((lampUv - uv)*vec2(aspect, -1.0), 0.75));
    float diff = dot(n, L);
    float pool = smoothstep(1.25, 0.0, length((uv - lampUv)*vec2(aspect, 1.0)));
    float shade = (diff - 0.82) * 1.6 * (u_felt < 1.5 ? 1.0 : 0.0);   // 2 = light only (terrain floor, no cloth)
    outc.a += clamp(-shade, 0.0, 1.0) * 0.16 + (1.0 - pool) * 0.10;     // cloth shadow + falloff
    outc.rgb += vec3(1.0, 0.86, 0.6) * (clamp(shade, 0.0, 1.0)*0.10 + pool*0.07);
    // Ground material per map (2026-10-05, effects rec. G3) — only on terrain floors (u_felt 2).
    if(u_felt > 1.5){
      vec2 gq = q * 7.0;
      if(k == 1 || k == 6 || k == 7 || k == 12){ // wet: slow-moving specular glints toward the lamp
        // 2026-10-08 (user: "weaken the water shine ... make it more dynamic ... overlay two patterns and let them
        // fade into each other"): two glint layers drifting in different directions and scales cross-fade on a
        // slow cycle, softer (lower exponent) and at about 40% of the old strength.
        vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
        vec2 fa = gq*0.8 + vec2(t*0.08, t*0.05), fb = gq*1.15 + vec2(-t*0.06, t*0.075) + 7.3;
        float a1 = fbm(fa), a2 = fbm(fa + vec2(0.01, 0.0)), a3 = fbm(fa + vec2(0.0, 0.01));
        float b1 = fbm(fb), b2 = fbm(fb + vec2(0.01, 0.0)), b3 = fbm(fb + vec2(0.0, 0.01));
        float sa = pow(max(dot(normalize(vec3((a1 - a2)*34.0, (a1 - a3)*34.0, 1.0)), H), 0.0), 36.0);
        float sb = pow(max(dot(normalize(vec3((b1 - b2)*34.0, (b1 - b3)*34.0, 1.0)), H), 0.0), 36.0);
        float mixAB = 0.5 + 0.5*sin(t*0.42);
        float spec = mix(sa, sb, smoothstep(0.15, 0.85, mixAB)) * (0.4 + 0.6*pool);
        outc.rgb += vec3(0.85, 0.95, 1.0) * spec * 0.08; // 2026-10-10: softer still
        outc.a += 0.05;                            // a damp darkening
      } else if(k == 2 || k == 8 || k == 10){    // ash: glowing cracks that breathe
        float c = abs(fbm(gq*0.9) - 0.5);
        float crack = smoothstep(0.028, 0.0, c) * smoothstep(0.3, 0.75, fbm(gq*0.35 + 3.0));
        float pulse = 0.6 + 0.4*sin(t*1.4 + fbm(gq*0.5)*6.0);
        outc.rgb += vec3(1.0, 0.42, 0.08) * crack * pulse * 0.55;
        outc.a += 0.06;
      } else if(k == 5){                          // frost: cold bloom and glittering crystals
        float fr = smoothstep(0.45, 0.8, fbm(gq*0.6));
        outc.rgb += vec3(0.85, 0.93, 1.0) * fr * 0.10;
        vec2 cid = floor(gq*4.0); float hz = hash(cid);
        outc.rgb += vec3(1.0) * step(0.985, hz) * (0.5 + 0.5*sin(t*3.0 + hz*40.0)) * 0.6 * fr;
      } else if(k == 4){                          // sand: wind ripples catching the light
        float rip = sin((uv.x*aspect + uv.y*0.35 + fbm(gq*0.25)*0.25) * 70.0);
        outc.rgb += vec3(1.0, 0.9, 0.7) * smoothstep(0.82, 1.0, rip) * 0.035;
        outc.a += smoothstep(0.82, 1.0, -rip) * 0.025;
      }
    }
  }
  if(u_felt > 0.5 && u_ncards > 0.5){
    vec2 lampS = vec2(0.32 + 0.22*m.x + 0.05*sin(t*0.13), 0.18 + 0.12*m.y + 0.04*cos(t*0.11));
    float sh = 0.0;
    for(int i = 0; i < 12; i++){
      if(float(i) >= u_ncards) break;
      vec4 C = u_cards[i];
      vec2 c = C.xy + C.zw*0.5;
      vec2 dir = (c - lampS) * vec2(aspect, 1.0);
      // 2026-10-18 (package U, user: "Reduce the size of card shadows by 10%."): the throw (0.026 / 0.016) and the soft edge
      // (0.05 .. -0.01) are both x0.9, so the shadow reaches 10% less far past the card.
      vec2 off = normalize(dir + vec2(0.0001)) * 0.0234 + vec2(0.0, 0.0144);
      vec2 p = (uv - c) * vec2(aspect, 1.0) - off;
      float d = boxSdf(p, C.zw*0.5*vec2(aspect, 1.0), 0.012);
      sh = max(sh, smoothstep(0.045, -0.009, d));
    }
    outc.a += sh * 0.55 * (1.0 - outc.a);
  }
  for(int i = 0; i < 4; i++){
    vec4 L4 = u_lights[i];
    if(L4.w <= 0.001) continue;
    float d = length((uv - L4.xy) * vec2(aspect, 1.0));
    float a = L4.w * pow(smoothstep(L4.z, 0.0, d), 1.6);
    outc.rgb += u_lightCol[i] * a;   // additive: light, not paint
  }
  if(u_wave.w > 0.001){
    float wd = length((uv - u_wave.xy) * vec2(aspect, 1.0));
    float R = 0.04 + u_wave.z * 0.55;                       // ring radius in screen heights
    float fade = u_wave.w * (1.0 - u_wave.z) * (1.0 - u_wave.z);
    float crest = smoothstep(0.035, 0.0, abs(wd - R));
    float trough = smoothstep(0.07, 0.0, abs(wd - (R - 0.05))) * step(wd, R);
    outc.rgb += u_waveCol * crest * fade * 0.55;
    outc.a += trough * fade * 0.22;
  }
  gl_FragColor = outc;
}`;
const FOIL_FRAG = COMMON + `
uniform sampler2D u_tex; uniform vec2 u_texSize; uniform vec2 u_grid; uniform vec2 u_focus;
vec3 hue(float h){ return clamp(abs(mod(h*6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
void main(){
  vec2 uv = vec2(gl_FragCoord.x/u_res.x, 1.0 - gl_FragCoord.y/u_res.y);
  float ca = u_res.x/u_res.y, ia = u_texSize.x/u_texSize.y;
  vec2 s = ca > ia ? vec2(1.0, ia/ca) : vec2(ca/ia, 1.0);
  vec2 iu = u_focus*(1.0 - s) + uv*s;                       // object-fit: cover at the art's object-position
  vec2 id = floor(iu*u_grid), cell = (id + 0.5)/u_grid;
  vec4 art = texture2D(u_tex, cell); float lum = dot(art.rgb, vec3(0.299, 0.587, 0.114));
  float t = u_time;
  // the band: a diagonal stripe the pointer slides across (and turns a little); drifts slowly by itself
  vec2 dir = normalize(vec2(0.75 + 0.35*u_mouse.y, 0.6));
  float x = dot(cell - 0.5, dir) - 0.42*u_mouse.x - 0.12*sin(t*0.35);
  float band = floor(clamp(1.0 - abs(x)/0.34, 0.0, 1.0)*4.0)/4.0;   // four steps, no smooth gradient
  vec3 rb = hue(floor(fract(x*1.6 + 0.5*u_mouse.y + 0.3)*6.0)/6.0);  // six hue steps
  float a = band*(0.24 + 0.40*lum)*u_int;
  vec3 col = mix(rb, vec3(1.0), 0.25)*a;
  // sparkles: a few bright art cells blink, as a one-cell plus
  float sp = 0.0;
  for(int k = 0; k < 5; k++){
    vec2 o = k == 0 ? vec2(0.0) : k == 1 ? vec2(1.0, 0.0) : k == 2 ? vec2(-1.0, 0.0) : k == 3 ? vec2(0.0, 1.0) : vec2(0.0, -1.0);
    vec2 c = id + o; float h = hash(c);
    float on = step(1.0 - 0.02*u_int, h) * step(0.55, dot(texture2D(u_tex, (c + 0.5)/u_grid).rgb, vec3(0.299, 0.587, 0.114)));
    float tw = pow(max(0.0, sin(t*1.7 + h*60.0)), 8.0);
    sp = max(sp, on*tw*(k == 0 ? 1.0 : 0.55));
  }
  sp = floor(sp*3.0 + 0.5)/3.0;
  col += vec3(sp); a = max(a, sp*0.9);
  gl_FragColor = vec4(col, a)*art.a;
}`;
const MAP_KIND = {mtut:4, m21:9, mj:6, mf:0, mb:12, mg:3, mu:0, mp:1, mc:12, mw:7, mk:6, mh:4, mr:0, ml:4, mt:5, md:4, mpd:4  , my:0, m1:4, m2:1, m3:2, m4:3, m5:4, m6:5, m7:6, m8:7, m9:8, m10:9, m11:10, me:10, m12:3, m13:4, m14:10, m22:5, m23:4, m24:4};
const layers = new Set();
let raf = null, t0 = performance.now();
function compile(gl, type, src){
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)){ const e = gl.getShaderInfoLog(s); gl.deleteShader(s); throw new Error('shader: ' + e); }
  return s;
}
function program(gl, frag){
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERT)); gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, frag));
  gl.bindAttribLocation(p, 0, 'a_pos'); gl.linkProgram(p);
  if(!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(p));
  return p;
}
let supported = null;
function isSupported(){
  if(supported !== null) return supported;
  try{ const c = document.createElement('canvas'); const g = c.getContext('webgl'); supported = !!g; const lc = g && g.getExtension('WEBGL_lose_context'); if(lc) lc.loseContext(); }
  catch(e){ supported = false; }
  return supported;
}
let pointer = [0, 0];
let pointerClient = null, fingerClient = null;
window.addEventListener('pointermove', e=>{ pointer = [(e.clientX/innerWidth)*2 - 1, (e.clientY/innerHeight)*2 - 1]; pointerClient = fingerClient = [e.clientX, e.clientY]; }, {passive:true, capture:true});
window.addEventListener('deviceorientation', e=>{ if(e.gamma == null) return; pointer = [Math.max(-1, Math.min(1, e.gamma/30)), Math.max(-1, Math.min(1, (e.beta-40)/30))]; pointerClient = null; }, {passive:true});
function mount(host, opts){
  opts = opts || {};
  if(!host || !isSupported()) return null;
  const scene = opts.preset === 'scene', isFoil = opts.preset === 'foil', poolKey = scene ? 's' : isFoil ? 'f' : 'm';
  const parked = takeParked(poolKey), cv = parked ? parked.cv : document.createElement('canvas');
  cv.className = 'bw-shader ' + (opts.className || '');
  cv.setAttribute('aria-hidden', 'true'); if(parked) cv.removeAttribute('style');
  const gl = parked ? parked.gl : cv.getContext('webgl', {premultipliedAlpha: true, alpha: !scene, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'low-power'});
  if(!gl) return null;
  let prog, buf;
  if(parked){ prog = parked.prog; buf = parked.buf; gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
  else {
    try{ prog = program(gl, scene ? SCENE_FRAG : isFoil ? FOIL_FRAG : MAP_FRAG); }catch(e){ console.warn('[shaders]', e.message); return null; }
    gl.useProgram(prog);
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }
  const U = n=> gl.getUniformLocation(prog, n);
  const u = {res: U('u_res'), time: U('u_time'), mouse: U('u_mouse'), int: U('u_int'), kind: U('u_kind'), tint: U('u_tint'), tex: U('u_tex'), texSize: U('u_texSize'), focus: U('u_focus'), grid: U('u_grid'), depthTex: U('u_depthTex'), hasDepth: U('u_hasDepth'),
    lights: U('u_lights'), lightCol: U('u_lightCol'), felt: U('u_felt'), wave: U('u_wave'), waveCol: U('u_waveCol'), cards: U('u_cards'), ncards: U('u_ncards')};
  if(!scene){ gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1f(u.kind, opts.kind || 0); gl.uniform1f(u.felt, opts.felt ? Number(opts.felt) : 0); }
  const layer = {shadowSel: opts.shadows || null, host, cv, gl, u, scene, foil: isFoil, ready: !scene && !isFoil, scale: opts.scale || (scene ? 0.75 : 0.5), intensity: opts.intensity == null ? 1 : opts.intensity, w: 0, h: 0, mouse: [0,0], lights: [], texs: [], poolKey, prog, buf};
  layer.flash = (x, y, color, strength, radius, life)=>{
    layer.lights.push({x, y, c: color || [1, 0.85, 0.6], s: strength == null ? 0.6 : strength, r: radius || 0.35, life: life || 520, t0: performance.now()});
    if(layer.lights.length > 4) layer.lights.shift();
  };
  layer.wave = (x, y, color, strength, life)=>{ layer.waveState = {x, y, c: color || [1, 0.9, 0.7], s: strength == null ? 0.8 : strength, life: life || 700, t0: performance.now()}; };
  if(scene){
    const img = new Image();
    img.onload = ()=>{
      if(!layers.has(layer)) return;
      const tex = gl.createTexture(); layer.texs.push(tex); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.uniform1i(u.tex, 0); gl.uniform2f(u.texSize, img.naturalWidth, img.naturalHeight);
      const f = opts.focus || [0.5, 0.4]; gl.uniform2f(u.focus, f[0], f[1]);
      gl.uniform1f(u.hasDepth, 0);
      layer.ready = true; host.classList.add('has-shader');
      if(opts.depth){
        const dimg = new Image();
        dimg.onload = ()=>{
          if(!layers.has(layer)) return;
          gl.activeTexture(gl.TEXTURE1);
          const dt = gl.createTexture(); layer.texs.push(dt); gl.bindTexture(gl.TEXTURE_2D, dt);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, dimg);
          gl.activeTexture(gl.TEXTURE0);
          gl.uniform1i(u.depthTex, 1); gl.uniform1f(u.hasDepth, 1);
        };
        dimg.src = opts.depth;
      }
    };
    img.src = opts.image;
  } else host.classList.add('has-shader');
  cv.onwebglcontextlost = e=>{ e.preventDefault(); destroy(layer, true); };
  if(opts.prepend) host.insertBefore(cv, host.firstChild); else host.appendChild(cv);
  layers.add(layer);
  layer.destroy = ()=> destroy(layer);
  if(!raf) raf = requestAnimationFrame(loop);
  return layer;
}
const lateGl = []; let lateT = 0;
function freeContextLater(gl){ lateGl.push(gl); if(lateT) return; lateT = setTimeout(function drain(){ lateT = 0; const g = lateGl.shift(); try{ const lc = g && g.getExtension('WEBGL_lose_context'); if(lc) lc.loseContext(); }catch(e){} if(lateGl.length) lateT = setTimeout(drain, 250); }, 600); }
const parkedGl = [], PARK_MAX = 2;
function takeParked(key){ for(let i = parkedGl.length - 1; i >= 0; i--){ const e = parkedGl[i]; if(e.key !== key) continue; parkedGl.splice(i, 1); e.cv.onwebglcontextlost = null; if(!e.gl.isContextLost()) return e; } return null; }
function destroy(layer, lost){
  if(!layers.has(layer)) return;
  layers.delete(layer);
  const gl = layer.gl, cv = layer.cv;
  if(cv.parentNode) cv.parentNode.removeChild(cv);
  if(layer.host && layer.host.classList) layer.host.classList.remove('has-shader');
  let keep = !lost && parkedGl.filter(e=> e.key === layer.poolKey).length < PARK_MAX;
  try{ if(keep && gl.isContextLost()) keep = false; if(keep){ layer.texs.forEach(t=> gl.deleteTexture(t)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null); } }catch(e){ keep = false; }
  if(keep){ const e = {key: layer.poolKey, cv, gl, prog: layer.prog, buf: layer.buf}; parkedGl.push(e); cv.onwebglcontextlost = ()=>{ const i = parkedGl.indexOf(e); if(i >= 0) parkedGl.splice(i, 1); }; }
  else if(!lost) freeContextLater(gl);
}
let frameNo = 0;
function loop(now){
  raf = null;
  if(!layers.size) return;
  const t = (now - t0) / 1000;
  frameNo++;
  layers.forEach(l=>{
    const busyFx = (l.lights && l.lights.length) || l.waveState;
    if(!busyFx && (frameNo & (l.foil ? 3 : 1)) && l.ready && l.w) return;
    if(!l.host.isConnected || !l.cv.isConnected){ destroy(l); return; }
    if(document.hidden || !l.ready) return;
    const r = l.host.getBoundingClientRect();
    if(r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(r.width * dpr * l.scale)), h = Math.max(1, Math.round(r.height * dpr * l.scale));
    if(w !== l.w || h !== l.h){ l.cv.width = w; l.cv.height = h; l.w = w; l.h = h; l.gl.viewport(0, 0, w, h); }
    const pc = l.foil ? fingerClient : pointerClient;
    const pt = pc ? [Math.max(-2, Math.min(2, (pc[0] - r.left) / r.width * 2 - 1)), Math.max(-2, Math.min(2, (pc[1] - r.top) / r.height * 2 - 1))] : l.foil ? [0, 0] : pointer;
    const ease = l.foil ? 0.3 : 0.08; l.mouse[0] += (pt[0] - l.mouse[0]) * ease; l.mouse[1] += (pt[1] - l.mouse[1]) * ease;
    const gl = l.gl, u = l.u;
    gl.uniform2f(u.res, w, h); gl.uniform1f(u.time, t); gl.uniform2f(u.mouse, l.mouse[0], l.mouse[1]); gl.uniform1f(u.int, l.intensity);
    if(!l.scene){
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if(u.lights){
        const nowMs = performance.now();
        l.lights = l.lights.filter(L=> nowMs - L.t0 < L.life);
        const pos = new Float32Array(16), col = new Float32Array(12);
        l.lights.forEach((L, i)=>{
          const age = nowMs - L.t0, k = age < 60 ? age/60 : Math.pow(1 - (age - 60)/(L.life - 60), 2);
          pos.set([L.x, L.y, L.r, L.s * Math.max(0, k)], i*4); col.set(L.c, i*3);
        });
        gl.uniform4fv(u.lights, pos); gl.uniform3fv(u.lightCol, col);
      }
      if(u.cards){
        let n = 0;
        if(l.shadowSel && !l.noShadows && (frameNo % 3 === 0 || !l.shadowArr)){
          const arr = new Float32Array(48);
          const els = l.host.querySelectorAll(l.shadowSel);
          for(let i = 0; i < els.length && n < 12; i++){
            const c = els[i].getBoundingClientRect(); if(c.width < 4) continue;
            arr.set([(c.left - r.left)/r.width, (c.top - r.top)/r.height, c.width/r.width, c.height/r.height], n*4); n++;
          }
          l.shadowArr = arr; l.shadowN = n;
        }
        n = l.shadowN || 0;
        if(n && l.shadowArr) gl.uniform4fv(u.cards, l.shadowArr);
        gl.uniform1f(u.ncards, n);
      }
      if(u.wave){
        const W = l.waveState, age = W ? (performance.now() - W.t0)/W.life : 2;
        if(W && age < 1){ gl.uniform4f(u.wave, W.x, W.y, age, W.s); gl.uniform3f(u.waveCol, W.c[0], W.c[1], W.c[2]); }
        else { if(W) l.waveState = null; gl.uniform4f(u.wave, 0, 0, 0, 0); }
      }
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if(!l.drawn){ l.drawn = true; if(l.onFirstFrame){ const f = l.onFirstFrame; l.onFirstFrame = null; setTimeout(()=>{ try{ f(); }catch(e){} }, 0); } }
  });
  if(layers.size) raf = requestAnimationFrame(loop);
}
function destroyAll(){ [...layers].forEach(l=> destroy(l)); parkedGl.splice(0).forEach(e=>{ e.cv.onwebglcontextlost = null; freeContextLater(e.gl); }); }
function reattach(layer, host, prepend){
  if(!layer || !layers.has(layer) || !host) return false;
  if(layer.host !== host){ if(layer.host && layer.host.classList) layer.host.classList.remove('has-shader'); layer.host = host; host.classList.add('has-shader'); }
  if(layer.cv.parentNode !== host){ if(prepend) host.insertBefore(layer.cv, host.firstChild); else host.appendChild(layer.cv); }
  if(!raf) raf = requestAnimationFrame(loop);
  return true;
}
function precompile(){
  return new Promise(resolve=>{
    if(!isSupported()) return resolve(false);
    let gl = null;
    try{ const c = document.createElement('canvas'); c.width = c.height = 1; gl = c.getContext('webgl', {antialias:false, depth:false, stencil:false}); }catch(e){}
    if(!gl) return resolve(false);
    const ext = gl.getExtension('KHR_parallel_shader_compile');
    const progs = [];
    const build = frag=>{ const p = gl.createProgram();
      const vs = gl.createShader(gl.VERTEX_SHADER); gl.shaderSource(vs, VERT); gl.compileShader(vs);
      const fs = gl.createShader(gl.FRAGMENT_SHADER); gl.shaderSource(fs, frag); gl.compileShader(fs);
      gl.attachShader(p, vs); gl.attachShader(p, fs); gl.bindAttribLocation(p, 0, 'a_pos'); gl.linkProgram(p); progs.push(p); };
    try{ build(MAP_FRAG); build(SCENE_FRAG); }catch(e){ return resolve(false); }
    const finish = ()=>{ progs.forEach(p=>{ try{ gl.getProgramParameter(p, gl.LINK_STATUS); }catch(e){} }); const lc = gl.getExtension('WEBGL_lose_context'); if(lc) lc.loseContext(); resolve(true); };
    if(!ext) return setTimeout(finish, 0);
    const poll = ()=> progs.every(p=> gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) ? finish() : setTimeout(poll, 30);
    poll();
  });
}
const FOIL_NONE = ['starter', 'common', 'uncommon', 'quest'], FOIL_LIGHT = ['rare', 'veryrare', 'superrare'];
function foilStrength(tier, shiny){ return shiny ? 1 : FOIL_NONE.includes(tier || 'common') ? 0 : FOIL_LIGHT.includes(tier) ? 0.5 : 1; }
let foilLayer = null;
function foilOff(){ if(foilLayer) destroy(foilLayer); foilLayer = null; }
function foil(host, opts){
  opts = opts || {}; const img = host && host.querySelector('img'), k = foilStrength(opts.tier, opts.shiny);
  if(!img || !k) return foilOff(), null;
  let l = foilLayer && layers.has(foilLayer) ? foilLayer : null;
  if(l) reattach(l, host); else if(!(l = foilLayer = mount(host, {preset: 'foil', className: 'vfxe-foil', scale: 0.5}))) return null;
  l.intensity = k; l.ready = false;
  const go = ()=>{
    if(foilLayer !== l || !layers.has(l) || !img.naturalWidth) return;
    const gl = l.gl; l.tex = l.tex || (l.texs.push(gl.createTexture()), l.texs[l.texs.length - 1]); gl.bindTexture(gl.TEXTURE_2D, l.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    try{ gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); }catch(e){ return foilOff(); }
    const w = img.naturalWidth, h = img.naturalHeight, m = Math.ceil(Math.max(w, h) / 96), apy = parseFloat(img.style.getPropertyValue('--apy'));
    gl.uniform1i(l.u.tex, 0); gl.uniform2f(l.u.texSize, w, h); gl.uniform2f(l.u.grid, w / m, h / m); gl.uniform2f(l.u.focus, 0.5, isFinite(apy) ? apy / 100 : 0.5);
    l.ready = true;
  };
  if(img.complete) go(); else img.addEventListener('load', go, {once: true});
  return l;
}
const api = {mount, destroyAll, reattach, isSupported, precompile, foil, foilOff, foilStrength, MAP_KIND, _layers: layers};
if(root) root.BramblewoodShaders = api;
if(typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
