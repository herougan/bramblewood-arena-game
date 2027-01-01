(function(root, factory){ if(typeof module === 'object' && module.exports) module.exports = factory(); else root.BramblewoodBudget = factory(); })(typeof self !== 'undefined' ? self : this, function(){
'use strict';
const DEFAULTS = {base:10, perRarity:1, perWait:3, perWait2:0.25, perLumber:2.5  , perLumber2:0.2, perRitual:0.5, perMap:0.2, levelLinDiv:15, levelDiv:30, zeroPenalty:1, missMult:1.5, cap2Mult:1.57  , scale:1.13  , plainBonus:1.05, lightBonus:1.02, fragileUse:0.7, shieldPerHealth:0.8  , attackWeight:3  };
const awNow = ()=> +DEFAULTS.attackWeight || 2;
const SPL = (typeof BramblewoodSkillParams !== 'undefined' && BramblewoodSkillParams) || (()=>{ try{ return typeof require === 'function' ? require('./bramblewood-skillparams.js') : null; }catch(e){ return null; } })();
const XP = e=> (SPL && e) ? SPL.expand(e) : e;
function shieldHealthOf(effects, cfg){ const v = effects && effects.shield; if(!v) return 0; const n = v === true ? 1 : Math.max(0, Number(v) || 0); return r2(num(cfg, 'shieldPerHealth') * n); }
const LADDER = ['starter','common','uncommon','rare','veryrare','superrare','epic','heroic','unique','legendary','mythic','ancient','divine','void','daemonic'];
const AS = {quest:'uncommon', questunique:'unique', special:'rare', devlegendary:'legendary', devancient:'ancient', eventlegendary:'legendary', eventrare:'rare'};
const HALF_MISS = ['evasive', 'swift', 'flying', 'shadow'];
const LIGHT = ['flying', 'diurnal', 'nocturnal', 'crepuscular', 'sunshy', 'nightblind'];
const PARAMS = ['swarmSpecies'  , 'shieldArmor', 'shellWhen'  , 'requiemGrant', 'dirgeGrant', 'carnageGrant', 'musterGrant', 'besetGrant', 'throngGrant'  , 'crepuscularHp', 'crepuscularGrant', 'rainrunnerGrant'  , 'crepuscularDay', 'crepuscularNight'  , 'defianceN', 'diurnalGrant', 'diurnalHp', 'espritHp', 'fullMoonGrant', 'loyalGrant', 'nocturnalGrant', 'nocturnalHp', 'swarmN', 'swimmerGrant', 'tideGrant', 'weakness', 'arrowCount', 'hunterVs', 'archerStyle'  , 'stemGrant'  , 'kinglyGrant'  , 'liegeGrant', 'rageGrant'  , 'timberedGrant', 'bedrockGrant', 'forgedGrant', 'lastStandGrant'  , 'plentyGrant', 'scarcityGrant', 'foePlentyGrant', 'foeScarcityGrant', 'heatGrant', 'frostGrant', 'rainGrant', 'stormGrant', 'fogGrant', 'saltGrant', 'droughtGrant', 'seasonGrant', 'arrowBramble', 'fireArrowBramble', 'fireBoltBramble'  , 'arrowPoison', 'arrowBleed', 'fireArrowPoison', 'fireArrowBleed', 'fireBoltPoison', 'fireBoltBleed', 'diveUses'  , 'hoardRes'  , 'deliveryRes', 'plunderRes'  , 'hardenWho', 'emboldenWho', 'enfeebleWho', 'brittleWho', 'hasteWho'  , 'nursingWho', 'nursingBerries', 'injuredDeadly'  ]
  .concat('Healing Cleansing Armoured Sharpening Fragile Weak Spikes Slime Web Powder Putrid Poison Fire Mud Spores Water Bounty Mist Sun Shade Puddle Teleport Power Curse'.split(' ').map(k=> 'zone' + k + 'Life'));
const CONTEXT_MULT = 0.4;
const r2 = v=> Math.round(v * 100) / 100;
const obj = x=> x && typeof x === 'object' && !Array.isArray(x) ? x : null;
const TRANSFORM_GAIN = {gilded: {attack: 5, health: 10}, championed: {attack: 3, health: 3}, veteran: {attack: 2, health: 4}, matured: {attack: 2, health: 4}};
const nonEmpty = x=> obj(x) && Object.keys(x).length ? x : null;
function transformGainOf(v){ return nonEmpty(v && v.gain) || (v && TRANSFORM_GAIN[v.name]) || null; }
const KINGLY_DEFAULT = {tribute: 1, armor: 2};
const CONTEXT = {
  tideGrant: v=> [obj(v && v.flood), obj(v && v.ebb)], crepuscularGrant: v=> [obj(v && v.day), obj(v && v.night)],
  diurnalGrant: v=> [obj(v)], nocturnalGrant: v=> [obj(v)], fullMoonGrant: v=> [obj(v)], rainrunnerGrant: v=> [obj(v)],
  loyalGrant: v=> [obj(v)], usurperGrant: v=> [obj(v)], swimmerGrant: v=> [obj(v)],
  transform: v=> [transformGainOf(v)],
  kinglyGrant: v=> [obj(v)],
  stemGrant: v=> [obj(v)],
  liegeGrant: v=> [obj(v)],
  rageGrant: v=> [obj(v)],
  bloomWhen: v=> obj(v && v.grant) ? [Object.assign({attack: +(v.atk || 0), health: +(v.hp || 0)}, v.grant)] : null,
  bloomCopy: v=> { const p = bloomChainOdds(v); return [{attack: p, health: p}]; },
  timberedGrant: v=> [obj(v)], bedrockGrant: v=> [obj(v)], forgedGrant: v=> [obj(v)], lastStandGrant: v=> [obj(v)],
  plentyGrant: v=> [obj(v)], scarcityGrant: v=> [obj(v)], foePlentyGrant: v=> [obj(v)], foeScarcityGrant: v=> [obj(v)], heatGrant: v=> [obj(v)], frostGrant: v=> [obj(v)], rainGrant: v=> [obj(v)], stormGrant: v=> [obj(v)], fogGrant: v=> [obj(v)], saltGrant: v=> [obj(v)], droughtGrant: v=> [obj(v)], seasonGrant: v=> [obj(v)]
};
const BLOOM_ODDS = {day: 0.85, sunny: 0.8, night: 0.8, twilight: 0.4, dark: 0.85, tide: 0.35, ebb: 0.3, wet: 0.4, rain: 0.15, wind: 0.25, heat: 0.1, frost: 0.1, fullmoon: 0.15, kill: 0.5, poisonkill: 0.5  ,
  death: 0.85  };
const BLOOM_ODDS_OTHER = 0.3, BLOOM_LIVE = 0.85, BLOOM_LUMBER = 0.85;
function bloomOdds(v){ if(!obj(v)) return 0; const w = (Array.isArray(v.when) ? v.when : [v.when]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, ''));
  if(!w.length) return 0; const o = w.map(k=> BLOOM_ODDS[k] != null ? BLOOM_ODDS[k] : BLOOM_ODDS_OTHER);
  const hit = v.mode === 'or' ? 1 - o.reduce((a, x)=> a * (1 - x), 1) : o.reduce((a, x)=> a * x, 1);
  return r2(hit * BLOOM_LIVE * Math.pow(BLOOM_LUMBER, Math.max(0, Math.round(+v.lumber || 0)))); }
const BLOOM_CHAIN_Q = 0.43;
function bloomChainOdds(v){ const p = bloomOdds(v), q = BLOOM_CHAIN_Q; return r2(p * (1 + q + q * q)); }
function bloomBodyMult(effects){ const e = XP(effects) || {}; return r2((e.bloomCopy ? 1 + bloomChainOdds(e.bloomCopy) : 1) * offspringBodyMult(e)); }
const OFFSPRING_COPY = 0.03;
function offspringBodyMult(effects){ const v = effects && effects.offspring; if(!v) return 1; const n = v === true ? 1 : Math.min(6, Math.max(0, Number(v) || 0)); return r2(1 + OFFSPRING_COPY * n); }
const ENG30_GROUND = (()=>{ const REGEN = 2.3, UNITS = 3, r1 = x=> Math.round(x * 10) / 10;
  return Object.freeze({regen: REGEN, units: UNITS, consecration: Object.freeze({share: 0.5, value: r1(REGEN * UNITS * 0.5)}), desecration: Object.freeze({share: 0.85, value: r1(REGEN * UNITS * 0.85)})}); })();
const EN5_UPTIME = {timberedGrant: 0.25, bedrockGrant: 0.2, forgedGrant: 0.5, lastStandGrant: 0.2};
const HOARD_RES_MULT = {lumber: 1, stone: Math.round(EN5_UPTIME.bedrockGrant / EN5_UPTIME.timberedGrant * 100) / 100, metal: 0.04  };
function hoardResOf(e){ const r = e && e.hoardRes; return (r === 'stone' || r === 'metal') ? r : 'lumber'; }
function hoardS(k, v, effects, perLumber){ if(k !== 'hoard' || !v) return null; const n = v === true ? 1 : Math.max(0, Number(v) || 0), res = hoardResOf(effects);
  return {S: Math.round(n * (+perLumber || 0) * HOARD_RES_MULT[res] * 100) / 100, res, mult: HOARD_RES_MULT[res]}; }
const ZERO_FREE = ['esprit'];
function zeroFree(k, v){ return ZERO_FREE.includes(k) && v === 0; }
const EN6_UPTIME = {plentyGrant: 0.15, scarcityGrant: 0.79, foePlentyGrant: 0.05, foeScarcityGrant: 0.77, heatGrant: 0.6, frostGrant: 0.56, rainGrant: 0.05, stormGrant: 0.45, fogGrant: 0.52, saltGrant: 0.25, droughtGrant: 0.5, seasonGrant: 0.25};
const EN6_HIBERNATE_UPTIME = 0;
const EN6_BRAMBLE_SHOTS = {arrowBramble: 'arrow', fireArrowBramble: 'fireArrow', fireBoltBramble: 'fireBolt'}, EN6_BRAMBLE_ACTIONS = ['arrow', 'missile', 'damage'], EN6_BRAMBLE_MULT = 0.9;
const EN7_EXTRA_HIT = {pounce: 0.33, ambush: 0.3, sweep: 0.6  }, EN7_EXTRA_HIT_KEYS = ['poison', 'bleed', 'rabid', 'greaterPoison'];
const EN7_TIP_SHOTS = {arrowPoison: ['arrow', 'poison'], arrowBleed: ['arrow', 'bleed'], fireArrowPoison: ['fireArrow', 'poison'], fireArrowBleed: ['fireArrow', 'bleed'], fireBoltPoison: ['fireBolt', 'poison'], fireBoltBleed: ['fireBolt', 'bleed']}, EN7_TIP_MULT = 0.9, EN7_TIP_ACTIONS = ['arrow', 'missile', 'damage'];
const CONTEXT_MULT_BY = Object.assign({liegeGrant: 0.3, rageGrant: 0.4, bloomCopy: 0  }, EN5_UPTIME, EN6_UPTIME);
const CONTEXT_FLAG = {tide: 'tideGrant', diurnal: 'diurnalGrant', nocturnal: 'nocturnalGrant', crepuscular: 'crepuscularGrant', fullMoon: 'fullMoonGrant', stem: 'stemGrant', chrysalis: 'stemGrant'  , king: 'kinglyGrant'  , liege: 'liegeGrant'  , timbered: 'timberedGrant', bedrock: 'bedrockGrant', forged: 'forgedGrant', lastStand: 'lastStandGrant'  , plenty: 'plentyGrant', scarcity: 'scarcityGrant', foePlenty: 'foePlentyGrant', foeScarcity: 'foeScarcityGrant', heat: 'heatGrant', frost: 'frostGrant', rain: 'rainGrant', storm: 'stormGrant', fog: 'fogGrant', salt: 'saltGrant', drought: 'droughtGrant', season: 'seasonGrant'  };
function contextS(k, v, costOf, mult){ const f = CONTEXT[k]; if(!f) return null; const sets = f(v); if(!sets) return null; let inner = 0;
  sets.forEach(g=>{ if(!g) return; const rest = Object.assign({}, g), A = +rest.attack || 0, H = (+rest.health || 0) + shieldHealthOf(rest)  ; delete rest.attack; delete rest.health;
    inner += awNow() * A + H + (Object.keys(rest).length ? (+costOf(rest) || 0) : 0); });
  const m = mult == null ? (CONTEXT_MULT_BY[k] != null ? CONTEXT_MULT_BY[k] : CONTEXT_MULT) : +mult; return {S: r2(m * inner), inner: r2(inner), mult: m}; }
function contextFlagCovered(k, e){ e = XP(e); const g = CONTEXT_FLAG[k]; return !!(g && e && e[g] && typeof e[g] === 'object'); }
function abilitiesOf(effects, params){ const e = XP(effects) || {}, P = params || PARAMS, out = [];
  Object.keys(e).forEach(k=>{ const v = e[k]; if(v == null || v === false || v === 0 || v === '' || (Array.isArray(v) && !v.length) || P.includes(k)) return;
    if(k === 'triggers'){ (Array.isArray(v) ? v : []).forEach(t=> out.push('trigger:' + ((t && t.on) || '?'))); return; } out.push(k); });
  return out; }
const TWO_SKILL_LIGHT = ['flying', 'tide', 'diurnal', 'nocturnal', 'crepuscular', 'sunshy', 'nightblind', 'purblind'];
function twoSkillLight(k, e){ return TWO_SKILL_LIGHT.includes(k) && !(e && e[k + 'Grant'] && typeof e[k + 'Grant'] === 'object'); }
const ARROW_FAMILY = ['arrow', 'fireArrow', 'iceArrow', 'twinShot', 'volley', 'archer', 'serratedArrow', 'poisonArrow'  ];
const BOLT_FAMILY = ['fireBolt', 'acidBolt', 'poisonBolt', 'iceBolt', 'shockBolt', 'spitfire', 'waterBolt'  ];
const POWDER_FAMILY = ['sleepPowder', 'poisonPowder', 'paralysisPowder'  ];
const DART_FAMILY = ['dart', 'poisonDart', 'iceDart', 'fireDart', 'serratedDart'], BLAST_FAMILY = ['blast', 'fireBlast', 'waterBlast', 'poisonBlast', 'shockBlast'];
const TWO_SKILL_TYPES = [['electricity', 'lightning', 'shockBolt', 'chainLightning', 'dragonLightning'], ['poison', 'poisonBolt', 'venomPulse', 'poisonPowder'], ARROW_FAMILY, BOLT_FAMILY, POWDER_FAMILY, DART_FAMILY, BLAST_FAMILY];
function skillCountParts(effects, params){ const e = XP(effects) || {}, parts = abilitiesOf(e, params).map(k=> ({k, w: twoSkillLight(k, e) ? 0.5 : 1}));
  const root = parts.map((p, i)=> i), find = i=> root[i] === i ? i : (root[i] = find(root[i]));
  TWO_SKILL_TYPES.forEach(g=>{ const ix = parts.map((p, i)=> g.includes(p.k) ? i : -1).filter(i=> i >= 0); ix.slice(1).forEach(i=>{ root[find(i)] = find(ix[0]); }); });
  const seen = new Set(); parts.forEach((p, i)=>{ const r = find(i); if(seen.has(r)) p.w = 0; else seen.add(r); });
  return parts; }
function skillCountOf(effects, params){ return skillCountParts(effects, params).reduce((t, p)=> t + p.w, 0); }
const CHAINED_PER_ROUND = 0.25, CHAINED_DMG_A_ROUND = 3, CHAINED_MAX_ROUNDS = 4, CHAINED_SPAWN_MULT = 1.1;
function chainedMult(effects){ effects = XP(effects); const c = effects && effects.chained; if(!c) return 1; if(typeof c === 'object' && c.breakOn === 'enemySpawn') return CHAINED_SPAWN_MULT;
  const n = Math.max(1, Number(c && c.amount) || 1); return r2(1 + CHAINED_PER_ROUND * Math.min(CHAINED_MAX_ROUNDS, n / CHAINED_DMG_A_ROUND)); }
const NO_EFFECT_OF_ITS_OWN = ['hatchling', 'fodder'];
function nMultOf(effects, cfg, params){ const a = abilitiesOf(effects, params || (cfg && cfg.params)).filter(x=> !NO_EFFECT_OF_ITS_OWN.includes(x)); let k = 1;
  if(!a.length) k *= num(cfg, 'plainBonus'); else if(a.every(x=> LIGHT.includes(x))) k *= num(cfg, 'lightBonus');
  k *= chainedMult(effects);
  return k; }
const MAJOR = [4, 7, 10], MINOR = [2], LIMIT = 11;
const SHARE = {major: 1, limit: 1, minor: 1, other: 1 / 3};
const cfgOf = cfg=> Object.assign({}, DEFAULTS, cfg || {});
const num = (cfg, k)=>{ const v = cfg && cfg[k]; return v == null || v === '' || !Number.isFinite(Number(v)) ? DEFAULTS[k] : Number(v); };
const RARITY_FLAGS = ['quest', 'event', 'dev', 'special'];
const RARITY_STORED = {quest: ['quest', 'uncommon'], questunique: ['quest', 'unique'], special: ['special', 'rare'], devlegendary: ['dev', 'legendary'], devancient: ['dev', 'ancient'], eventlegendary: ['event', 'legendary'], eventrare: ['event', 'rare']};
function rarityParts(r){ const k = String(r || 'common'); if(RARITY_STORED[k]) return {flag: RARITY_STORED[k][0], rank: RARITY_STORED[k][1]};
  for(const f of RARITY_FLAGS){ if(k.startsWith(f) && LADDER.includes(k.slice(f.length))) return {flag: f, rank: k.slice(f.length)}; }
  return {flag: null, rank: LADDER.includes(k) ? k : 'common'}; }
function rarityCompose(rank, flag){ rank = LADDER.includes(rank) ? rank : 'common'; if(!flag || !RARITY_FLAGS.includes(flag)) return rank;
  const hit = Object.keys(RARITY_STORED).find(k=> RARITY_STORED[k][0] === flag && RARITY_STORED[k][1] === rank); return hit || (flag + rank); }
function rankOf(rarity){ const k = rarity || 'common'; return Math.max(0, LADDER.indexOf(AS[k] || rarityParts(k).rank)); }
const DECK_RANK_CAPS = {legendary: 3, mythic: 2}, DECK_RANK_CAP_REST = 1;
function deckRankCapOf(rarity){ const i = rankOf(rarity); if(i < LADDER.indexOf('legendary')) return null; const rank = LADDER[i];
  return {rank, cap: DECK_RANK_CAPS[rank] || DECK_RANK_CAP_REST}; }
function deckRankUsage(counts, defs, leaders){ const out = {};
  const add = (id, n)=>{ const d = defs && defs[id]; if(!d || d.token || !(n > 0)) return; const c = deckRankCapOf(d.rarity); if(!c) return;
    const o = out[c.rank] || (out[c.rank] = {n: 0, cap: c.cap}); o.n += n; };
  Object.keys(counts || {}).forEach(id=> add(id, counts[id] | 0)); (leaders || []).forEach(id=> { if(id) add(id, 1); }); return out; }
function deckRankOver(counts, defs, leaders){ const u = deckRankUsage(counts, defs, leaders);
  return Object.keys(u).filter(r=> u[r].n > u[r].cap).map(r=> ({rank: r, n: u[r].n, cap: u[r].cap})); }
function deckRankBlock(counts, id, defs, leaders){ const d = defs && defs[id]; if(!d || d.token) return null; const c = deckRankCapOf(d.rarity); if(!c) return null;
  const u = deckRankUsage(counts, defs, leaders)[c.rank]; const n = u ? u.n : 0; return n >= c.cap ? {rank: c.rank, n, cap: c.cap} : null; }
function ritualPts(effects){ const r = effects && effects.ritual; return r && typeof r === 'object' ? Object.values(r).reduce((a, b)=> a + (+b || 0), 0) : 0; }
function budgetDef(d, L){ const ls = d && d.levelSkills; if(!ls || typeof ls !== 'object') return d; let fx = null; const top = L == null ? 1 : Math.min(1, Number(L) || 0);
  Object.keys(ls).map(Number).filter(k=> k <= top).sort((a, b)=> a - b).forEach(k=>{ const o = ls[k]; if(o && typeof o === 'object' && Object.keys(o).length) fx = lsAssign(fx || Object.assign({}, d.effects || {}), o); });
  return fx ? Object.assign({}, d, {effects: fx}) : d; }
function lsAssign(fx, o){ const root = k=> (SPL && SPL.rootOf) ? SPL.rootOf(k) : k, fams = new Set(Object.keys(o || {}).map(root));
  Object.keys(fx).forEach(k=>{ if(!(k in o) && fams.has(root(k))) delete fx[k]; }); return Object.assign(fx, o); }
function baseOf(d, cfg){ d = d || {}; const W = +d.wait || 0, C = +d.cost || 0, M = +(d.obtainMap != null ? d.obtainMap : (typeof d.map === 'number' ? d.map : 0)) || 0;
  return r2(num(cfg, 'base') + num(cfg, 'perRarity') * rankOf(d.rarity) + num(cfg, 'perWait') * W + num(cfg, 'perWait2') * W * W + num(cfg, 'perLumber') * C + num(cfg, 'perLumber2') * C * C + num(cfg, 'perRitual') * ritualPts(d.effects) + num(cfg, 'perMap') * M); }
function baseParts(d, cfg){ d = d || {}; const W = +d.wait || 0, C = +d.cost || 0, parts = [{k: 'base', v: num(cfg, 'base')}];
  const add = (k, v)=>{ v = r2(v); if(v) parts.push({k, v}); };
  add('rarity', num(cfg, 'perRarity') * rankOf(d.rarity)); add('wait', num(cfg, 'perWait') * W + num(cfg, 'perWait2') * W * W);
  add('lumber', num(cfg, 'perLumber') * C + num(cfg, 'perLumber2') * C * C); add('ritual', num(cfg, 'perRitual') * ritualPts(d.effects));
  const M = +(d.obtainMap != null ? d.obtainMap : (typeof d.map === 'number' ? d.map : 0)) || 0; if(M && num(cfg, 'perMap')) parts.push({k: 'map', v: r2(num(cfg, 'perMap') * M), map: M, coef: num(cfg, 'perMap')});
  return {total: baseOf(d, cfg), parts}; }
function nAt(base, L, cfg){ L = Math.max(0, Number(L) || 0); const k = num(cfg, 'scale'); if(L <= 0) return r2(k * (base - num(cfg, 'zeroPenalty'))); return r2(k * (base + L / num(cfg, 'levelLinDiv')) * (1 + L / num(cfg, 'levelDiv'))); }
function nV4(base, L){ L = Math.max(0, Number(L) || 0); return r2((base - 1 + L) * (1 + L / 20)); }
function formulaParts(cfg){ const g = k=> num(cfg, k), t = (k, label)=> (g(k) === 1 ? '' : g(k) + '×') + label;
  const k = g('scale'), pre = k === 1 ? '' : `${k} × `;
  return {cap1: `(${g('attackWeight')}A + H)×m + S ≤ N`  , cap2: `A·H×m + S·|S| ≤ ${g('cap2Mult')}×(N/3)²`  , n: `N = ${pre}(Base + Level/${g('levelLinDiv')}) × (1 + Level/${g('levelDiv')})`, zero: `Level 0: ${pre}(Base − ${g('zeroPenalty')})`, scale: k, plain: g('plainBonus'), light: g('lightBonus'), fragile: g('fragileUse'),
    miss: `m = ${g('missMult')} per half-miss skill (Evasive, Swift, Shadow; Flying ${MISS_MULT_BY.flying}), on the stats only, not on S`  ,
    fragileText: `Purblind: both left sides × ${g('fragileUse')} (more stats for a card that swings blind); Fragile is a priced skill (BALDEC1)`  ,
    context: `Context skills ({…}): ${CONTEXT_MULT} × S of the skills in their braces`  ,
    shield: `H counts a unit's own Shield as ${g('shieldPerHealth')} Health a point`  ,
    base: `Base = ${g('base')} + ${t('perRarity', 'Rarity')} + ${g('perWait')}×Wait + ${g('perWait2')}×Wait² + ${g('perLumber')}×Lumber + ${g('perLumber2')}×Lumber² + ${t('perRitual', 'Ritual')} + ${g('perMap')}×Map`}; }
function nOf(d, L, cfg){ return r2(nAt(baseOf(d, cfg), L, cfg) * nMultOf(d && d.effects, cfg)); }
function nV3(base, L){ return r2(base + 2 * Math.max(0, Number(L) || 0)); }
const CAP2_S_SCALE = 0.5;
function cap2SOf(S, cfg){ const k = cfg && cfg.cap2SScale != null ? +cfg.cap2SScale : CAP2_S_SCALE, v = (+S || 0) * k; return v * Math.abs(v); }
function productScore(A, H, S, cfg){ A = +A || 0; H = +H || 0; return A * H + cap2SOf(S, cfg); }
const MISS_MULT_BY = {flying: 1.38  , evasive: 1.18, shadow: 1.1, swift: 1.23  };
function cap2Limit(N, cfg){ const k = cfg && cfg.cap2Mult != null ? +cfg.cap2Mult : DEFAULTS.cap2Mult; return (N / 3) * (N / 3) * k; }
const TEMPO_CAP2_MULT = 0.85, TEMPO_CAP2_RANK = 'rare', TEMPO_CAP2_MAX_WAIT = 1;
function tempoCap2Mult(d, cfg){ if(!d) return 1; const k = cfg && cfg.tempoCap2Mult != null ? +cfg.tempoCap2Mult : TEMPO_CAP2_MULT;
  return rankOf(d.rarity) >= LADDER.indexOf(TEMPO_CAP2_RANK) && !(+d.cost > 0) && (+d.wait || 0) <= TEMPO_CAP2_MAX_WAIT ? k : 1; }
const LUMBER_HOME_TABLE = [[0.35, 0.39], [0.61, 1], [0.86, 1], [1.23, 1.02], [1.33, 1.14]], LUMBER_HOME_GLOBAL = 0.86;
function lumberHomeMult(meanCost){ if(meanCost == null || !Number.isFinite(+meanCost)) return 1; const c = +meanCost, T = LUMBER_HOME_TABLE;
  if(c <= T[0][0]) return T[0][1]; if(c >= T[T.length - 1][0]) return T[T.length - 1][1];
  for(let i = 1; i < T.length; i++) if(c <= T[i][0]) return r2(T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (c - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return 1; }
const LUMBER_MAKER_KEYS = ['onReadyGold'];
function isLumberTrigger(t){ return !!(t && t.do === 'gain' && t.resource === 'lumber'); }
const LUMBER_GAIN_POW = 0.71, LUMBER_GAIN_MULT = 0.39, LUMBER_GAIN_ON = ['onReady', 'onSpawn'];
function lumberGainS(onReadyGoldPrice, t){ if(!isLumberTrigger(t) || !LUMBER_GAIN_ON.includes(t.on)) return null; const n = Math.max(1, +t.amount || 1); return r2((+onReadyGoldPrice || 0) * LUMBER_GAIN_MULT * Math.pow(n, LUMBER_GAIN_POW)); }
function missMultFor(k, cfg){ const t = (cfg && cfg.missMultBy) || MISS_MULT_BY; return t[k] != null ? +t[k] : num(cfg, 'missMult'); }
const CANOPY_UPTIME = 0.4;
const CANOPY_SHARE = 0.19;
function canopyMultOf(e, cfg){ if(!e || !e.canopyCover || e.evasive || e.flying) return 1; const sh = cfg && cfg.canopyShare != null ? +cfg.canopyShare : CANOPY_SHARE; return 1 + (missMultFor('evasive', cfg) - 1) * CANOPY_UPTIME * sh; }
const SLOW_S_MULT = 0.85;
function slowSMultOf(effects, entry){ if(!effects || !effects.slow) return 1; return entry && entry.scale === 'mult' && typeof entry.value === 'number' ? entry.value : SLOW_S_MULT; }
function missMultOf(effects, cfg){ const e = XP(effects) || {}; let x = 1;   ((cfg && cfg.halfMiss) || HALF_MISS).forEach(k=>{ if(e[k]) x *= missMultFor(k, cfg); }); if(e.skitter && !e.evasive) x *= SKITTER_MISS_MULT; return x * canopyMultOf(e, cfg); }
const SKITTER_UPTIME = 0.56, SKITTER_MISS_MULT = 1.1;
function fragileUseOf(effects, cfg){ const e = effects || {}, f = num(cfg, 'fragileUse'); let x = 1; if(e.purblind) x *= f; return x; }
function capScores(A, H, S, effects, cfg, opts){ A = +A || 0; H = +H || 0; S = +S || 0;
  const m = opts && opts.m != null ? +opts.m : missMultOf(effects, cfg), f = opts && opts.f != null ? +opts.f : fragileUseOf(effects, cfg);
  const k = bloomBodyMult(effects);
  const sh = opts && opts.sh != null ? +opts.sh || 0 : shieldHealthOf(effects, cfg), He = H + sh;
  const aw = num(cfg, 'attackWeight');
  return {m, f, k, sh, x1: r2(f * ((aw * A + He) * m * k + S)), x2: r2(f * (A * He * m + cap2SOf(S, cfg)))}; }
function levelKind(L){ if(L === LIMIT) return 'limit'; if(MAJOR.includes(L) || (L > 10 && L % 3 === 1)) return 'major'; if(MINOR.includes(L)) return 'minor'; return 'other'; }
function levelBonusAt(d, L, from){ const lb = d && d.levelBonus; if(!lb || typeof lb !== 'object') return null; const out = {attack: 0, health: 0, skills: {}};
  Object.keys(lb).map(Number).filter(k=> k > (from || 0) && k <= L).sort((x, y)=> x - y).forEach(k=>{ const o = lb[k] || {}; out.attack += +o.attack || 0; out.health += +o.health || 0; if(o.skills && typeof o.skills === 'object') Object.assign(out.skills, o.skills); });
  return out; }
function levelEffectsAt(d, L, fx0, from){ const fx = Object.assign({}, XP(fx0 || (d && d.effects) || {}) || {}), ls = d && d.levelSkills;
  if(ls && typeof ls === 'object'){ const ks = Object.keys(ls).map(Number).sort((x, y)=> x - y);
    ks.filter(k=> k > L).forEach(k=> Object.keys(XP(ls[k] || {}) || {}).forEach(x=>{ delete fx[x]; }));
    ks.filter(k=> k <= L).forEach(k=> lsAssign(fx, XP(ls[k] || {}))); }
  if((Number(L) || 0) < 1) ['hatchling', 'regen'].forEach(k=>{ delete fx[k]; });
  const b = levelBonusAt(d, L, from); if(b) Object.assign(fx, XP(b.skills) || {});
  return fx; }
function forgeCurve(d, from, top, cfg){
  const c = forgeCurveBudget(d, from, top, cfg); if(!(d && d.levelBonus) ||   d.attack == null || d.health == null) return c;
  const aw = num(cfg, 'attackWeight'), rows = c.rows, old = Object.assign({}, rows);
  for(let L = c.from + 1; L <= c.top; L++){ const kind = rows[L].kind, N = rows[L].N;
    if(L <= 10){ const b = levelBonusAt(d, L, c.from); rows[L] = {attack: d.attack + b.attack, health: d.health + b.health, kind, N}; }
    else { const p = rows[L - 1], o = old[L], o0 = old[L - 1]; rows[L] = {attack: p.attack + o.attack - o0.attack, health: p.health + o.health - o0.health, kind, N}; }
    const p = rows[L - 1]; rows[L].points = aw * (rows[L].attack - p.attack) + rows[L].health - p.health; }
  return c; }
function forgeCurveBudget(d, from, top, cfg){
  d = d || {}; from = Math.max(0, from | 0); top = Math.max(from, top | 0);
  const base = baseOf(d, cfg), m = missMultOf(d.effects, cfg) * fragileUseOf(d.effects, cfg)  , A0 = d.attack, H0 = d.health, km = nMultOf(d.effects, cfg), NL = L=> r2(nAt(base, L, cfg) * km);
  const rows = {}; rows[from] = {attack: A0, health: H0, points: 0, kind: 'base', N: NL(from)};
  if(A0 == null && H0 == null){ for(let L = from + 1; L <= top; L++) rows[L] = {attack: A0, health: H0, points: 0, kind: levelKind(L), N: NL(L)}; return {base, from, top, m, rows}; }
  const aw = num(cfg, 'attackWeight')  , a0 = +A0 || 0, h0 = +H0 || 0, w0 = Math.max(1, aw * a0 + h0), sh = shieldHealthOf(d.effects, cfg)  , room0 = Math.pow(NL(from) / 3, 2) - m * a0 * (h0 + sh);
  let A = a0, H = h0, P = 0, bank = 0;
  for(let L = from + 1; L <= top; L++){
    const N = NL(L), kind = levelKind(L), room = h=> cap2Limit(N, cfg) - m * h.a * (h.h + sh);
    bank = r2(bank + (N - NL(L - 1)) / (m * bloomBodyMult(d.effects)));
    let p = Math.floor(bank * SHARE[kind] + 1e-9); if(kind === 'major' || kind === 'limit') p = Math.max(1, p);
    const split = (pp, prefer)=>{
      if(H0 == null) { const da = Math.floor(pp / aw); return {a: A + da, h: H, used: aw * da}; }
      if(A0 == null || a0 <= 0) return {a: A, h: H + pp, used: pp};
      let da = Math.max(0, Math.min(Math.floor(pp / aw), Math.round(a0 * (w0 + P + pp) / w0) - A));
      if(prefer === 'health') da = 0; else if(prefer === 'attack') da = Math.floor(pp / aw);
      return {a: A + da, h: H + pp - aw * da, used: pp};
    };
    let pick = null;
    for(let pp = p; pp >= (kind === 'major' || kind === 'limit' ? 1 : 0) && !pick; pp--){
      const tries = [split(pp), split(pp, 'health'), split(pp, 'attack')];
      pick = tries.find(t=> room(t) >= Math.min(room0, room({a: A, h: H})) - 1e-9) || null;
    }
    if(!pick) pick = split(kind === 'major' || kind === 'limit' ? 1 : 0);
    const used = pick.used;
    bank = r2(bank - used); P += used; A = pick.a; H = pick.h;
    rows[L] = {attack: A0 == null ? A0 : A, health: H0 == null ? H0 : H, points: used, kind, N};
  }
  return {base, from, top, m, rows};
}
const EQUIP_DUR_BY_RARITY = {common: 3, uncommon: 3, quest: 3, rare: 4, veryrare: 4, superrare: 4, epic: 5, heroic: 5, unique: 5, questunique: 5, legendary: 5, mythic: 5}, EQUIP_DUR_DEFAULT = 5, EQUIP_LIFE_ROUNDS = 4;
function equipDurOf(d){ const v = d && d.equip && d.equip.durability; if(v != null && +v > 0) return Math.max(1, Math.round(+v)); return EQUIP_DUR_BY_RARITY[(d && d.rarity) || 'common'] || EQUIP_DUR_DEFAULT; }
function equipLivesOf(d){ const e = (d && d.equip) || {}, v = e.hardy != null ? e.hardy : e.lives; return v != null && +v > 0 ? Math.max(1, Math.min(9, Math.round(+v))) : 1; }
function equipLifeMult(d){ const L = equipLivesOf(d); return r2(Math.min(equipDurOf(d) * L, EQUIP_LIFE_ROUNDS) / EQUIP_LIFE_ROUNDS + (L >= 2 ? 0.35 : 0) + (L >= 3 ? 0.2 : 0)); }
const THR_UPTIME = {
  requiem: [1, 0.811, 0.71, 0.613, 0.521, 0.433, 0.357, 0.289, 0.228, 0.185, 0.143, 0.107, 0.08],
  dirge:   [1, 0.692, 0.508, 0.363, 0.25, 0.165, 0.1, 0.061, 0.032, 0.018, 0.009, 0.005, 0.002],
  carnage: [1, 0.532, 0.335, 0.206, 0.126, 0.074, 0.042, 0.023, 0.011, 0.006, 0.003, 0.001, 0.001],
  muster:  [1, 1, 0.978, 0.914, 0.786, 0.596, 0.388, 0.201, 0.082, 0.026, 0.009, 0.002, 0],
  beset:   [1, 0.999, 0.973, 0.889, 0.72, 0.505, 0.304, 0.147, 0.059, 0.02, 0.006, 0.002, 0.001],
  throng:  [1, 1, 1, 0.981, 0.977, 0.939, 0.911, 0.845, 0.765, 0.661, 0.54, 0.401, 0.263]};
const THR_PUSH = {requiem: 0.1, dirge: 0.1, carnage: 0, muster: 0.1, beset: 0, throng: 0.1};
const THR_DEFAULT_N = {requiem: 5, dirge: 3, carnage: 3, muster: 6, beset: 6, throng: 10}, THR_DEFAULT_GRANT = {attack: 2, health: 2};
function thrN(k, v){ return (v === true || v == null || !(+v > 0)) ? THR_DEFAULT_N[k] : Math.round(+v); }
function thrUptime(k, N){ const t = THR_UPTIME[k]; if(!t) return 0; const n = Math.max(0, Math.round(N)); const u = n < t.length ? t[n] : 0; return r2(Math.min(1, u + (u > 0 ? THR_PUSH[k] || 0 : 0))); }
const MELD_MULT = 0.73;
function meldS(k, v, costOf){ if(k !== 'meld' || !obj(v) || !Object.keys(v).length || !costOf) return null; const inner = +costOf(v) || 0; return {S: r2(inner * MELD_MULT), inner: r2(inner), mult: MELD_MULT}; }
function thrS(k, v, effects, costOf){ const e = XP(effects) || {}; if(SPL && SPL.isFused(k, v)) v = e[k]; let key = k;
  if(/Grant$/.test(k) && THR_UPTIME[k.slice(0, -5)]){ key = k.slice(0, -5); if(e[key]) return {S: 0, inner: 0, mult: 0}; } else if(!THR_UPTIME[k]) return null;
  const g = obj(e[key + 'Grant']) && Object.keys(e[key + 'Grant']).length ? e[key + 'Grant'] : THR_DEFAULT_GRANT, rest = Object.assign({}, g), A = +rest.attack || 0, H = (+rest.health || 0) + shieldHealthOf(rest)  ; delete rest.attack; delete rest.health;
  const inner = awNow() * A + H + (Object.keys(rest).length && costOf ? (+costOf(rest) || 0) : 0), m = thrUptime(key, thrN(key, e[key]));
  return {S: r2(inner * m), inner: r2(inner), mult: m}; }
const ZEIT_UPTIME = {nocturnal: 0.53  , diurnal: 0.38  , crepuscular: 0.99  };
const ZEIT_GRANT_MULT = {nocturnalGrant: 0.53, diurnalGrant: 0.38, crepuscularGrant: 0.49  };
Object.assign(CONTEXT_MULT_BY, ZEIT_GRANT_MULT);
const ZEIT_DARK_SHARE = 0.1  ;
const ZEIT_KEYS = ['nocturnal', 'diurnal', 'crepuscular'];
const ZEIT_PRICE_MULT = {diurnal: 1.45};
const ZEIT_HOME_WEIGHT = 0.5;
const ZEIT_PHASE = {nocturnal: 'night', diurnal: 'day', nocturnalGrant: 'night', diurnalGrant: 'day', nightblind: 'night', sunshy: 'day'};
const ZEIT_ALL = {night: ZEIT_UPTIME.nocturnal, day: ZEIT_UPTIME.diurnal};
function zeitShare(phase, home){ const g = ZEIT_ALL[phase]; if(g == null) return null; const h = home && home[phase]; return h == null || !Number.isFinite(+h) ? g : r2((1 - ZEIT_HOME_WEIGHT) * g + ZEIT_HOME_WEIGHT * (+h)); }
function zeitGrantMult(k, home){ const p = ZEIT_PHASE[k]; return p && home ? zeitShare(p, home) : null; }
function zeitDrawbackMult(k, home){ const p = ZEIT_PHASE[k]; if(!p || !home || !/^(nightblind|sunshy)$/.test(k)) return 1; return r2(zeitShare(p, home) / ZEIT_ALL[p]); }
const CREP_SHARE = {day: 0.4  , night: 0.59  };
function crepPartsOf(e){ e = XP(e) || {}; const two = v=> Array.isArray(v) ? [Math.max(0, +v[0] || 0), Math.max(0, +v[1] || 0)] : obj(v) ? [Math.max(0, +v.attack || 0), Math.max(0, +v.health || 0)] : [0, 0];
  if(e.crepuscularDay != null || e.crepuscularNight != null) return {day: two(e.crepuscularDay), night: two(e.crepuscularNight)};
  if(e.crepuscular === true && !e.crepuscularHp) return {day: [0, 0], night: [0, 1]};
  const both = [e.crepuscular === true ? 1 : Math.max(0, Number(e.crepuscular) || 0), Math.max(0, Number(e.crepuscularHp) || 0)]; return {day: both.slice(), night: both.slice()}; }
function zeitS(k, effects, home){ const e = XP(effects) || {}, base = /Hp$/.test(k) ? k.slice(0, -2) : k; if(!ZEIT_KEYS.includes(base)) return null;
  if(k !== base && e[base]) return {S: 0, inner: 0, mult: 0};
  if(e[base + 'Grant'] && typeof e[base + 'Grant'] === 'object') return {S: 0, inner: 0, mult: 0};
  if(base === 'crepuscular'){ const p = crepPartsOf(e), iD = awNow() * p.day[0] + p.day[1], iN = awNow() * p.night[0] + p.night[1];
    return {S: r2(iD * CREP_SHARE.day + iN * CREP_SHARE.night), inner: r2(iD + iN), mult: iD + iN > 0 ? r2((iD * CREP_SHARE.day + iN * CREP_SHARE.night) / (iD + iN)) : 0}; }
  const v = e[base], A = v === true ? 1 : Math.max(0, Number(v) || 0), Hh = Math.max(0, Number(e[base + 'Hp']) || 0), inner = awNow() * A + Hh  ;
  const m = (ZEIT_PHASE[base] && home ? zeitShare(ZEIT_PHASE[base], home) : ZEIT_UPTIME[base]) * (ZEIT_PRICE_MULT[base] || 1);
  return {S: r2(inner * m), inner: r2(inner), mult: m}; }
const SHOCK = {mult: 0.5, land: 0.75, life: 4, other: 1.05, perDmg: 0.67, rest: 0.5, boltLand: 0.9, boltRest: 0.8, boltOwn: 0.5};
function shockParams(v){ const o = v && typeof v === 'object'; const p = Math.max(0, Math.min(100, o ? Number(v.chance) || 0 : Number(v) || 0)) / 100;
  const d = Math.max(1, o ? Number(v.duration) || 1 : 1); return {p, d}; }
function shockRounds(q, d, life){ let t = 0; for(let r = 2; r <= life; r++) t += 1 - Math.pow(1 - q, Math.min(d, r - 1)); return t; }
function shockS(v, attack){ const {p, d} = shockParams(v), A = Math.max(0, Number(attack) || 0), q = SHOCK.land * p;
  const extra = shockRounds(q, d, SHOCK.life) * (A + SHOCK.other) + SHOCK.life * q * SHOCK.rest * SHOCK.other;
  return r2(SHOCK.perDmg * SHOCK.mult * extra); }
function shockBoltShockS(attack){ const A = Math.max(0, Number(attack) || 0);
  return r2(SHOCK.perDmg * SHOCK.mult * SHOCK.life * SHOCK.boltLand * SHOCK.boltRest * (SHOCK.other + SHOCK.boltOwn * A)); }
const DMG_TYPE_S = {shock: 2.58};
function dmgTypeS(def){ const t = def && def.dmgType; return t && DMG_TYPE_S[t] ? DMG_TYPE_S[t] : 0; }
return {budgetDef  , HOARD_RES_MULT, hoardResOf, hoardS, ZERO_FREE, zeroFree  , XP, SPL  , ENG30_GROUND  , OFFSPRING_COPY, offspringBodyMult  , MELD_MULT, meldS  , CREP_SHARE, crepPartsOf, SKITTER_UPTIME, SKITTER_MISS_MULT  , ZEIT_UPTIME, ZEIT_GRANT_MULT, ZEIT_DARK_SHARE, ZEIT_KEYS, zeitS, ZEIT_HOME_WEIGHT, zeitShare, zeitGrantMult, zeitDrawbackMult  ,SHOCK, shockParams, shockRounds, shockS, shockBoltShockS  , DMG_TYPE_S, dmgTypeS  , EQUIP_DUR_BY_RARITY, EQUIP_DUR_DEFAULT, EQUIP_LIFE_ROUNDS, equipDurOf, equipLifeMult  , equipLivesOf, THR_UPTIME, THR_PUSH, THR_DEFAULT_N, thrN, thrUptime, thrS  , BLOOM_ODDS, BLOOM_LIVE, BLOOM_LUMBER, bloomOdds, bloomBodyMult  , BLOOM_CHAIN_Q, bloomChainOdds, EN5_UPTIME, CANOPY_UPTIME, canopyMultOf  , CANOPY_SHARE, SLOW_S_MULT, slowSMultOf  , TRANSFORM_GAIN, transformGainOf, KINGLY_DEFAULT  , CONTEXT_MULT, CONTEXT_MULT_BY  , EN6_UPTIME, EN6_HIBERNATE_UPTIME, EN6_BRAMBLE_SHOTS, EN6_BRAMBLE_ACTIONS, EN6_BRAMBLE_MULT  , EN7_EXTRA_HIT, EN7_EXTRA_HIT_KEYS, EN7_TIP_SHOTS, EN7_TIP_MULT, EN7_TIP_ACTIONS  , CONTEXT, CONTEXT_FLAG, contextS, contextFlagCovered, rarityParts, rarityCompose, RARITY_FLAGS  , DEFAULTS, LADDER, AS, HALF_MISS, LIGHT, PARAMS, MAJOR, MINOR, LIMIT, SHARE, rankOf, DECK_RANK_CAPS  , deckRankCapOf, deckRankUsage, deckRankOver, deckRankBlock, ritualPts, baseOf, baseParts, nAt, nOf, nV3, nV4, formulaParts, missMultOf, missMultFor, cap2Limit  , TEMPO_CAP2_MULT, tempoCap2Mult, LUMBER_HOME_TABLE, LUMBER_HOME_GLOBAL, lumberHomeMult, LUMBER_MAKER_KEYS, isLumberTrigger, LUMBER_GAIN_POW, LUMBER_GAIN_MULT  , LUMBER_GAIN_ON, lumberGainS  , MISS_MULT_BY  , CAP2_S_SCALE  , cap2SOf, fragileUseOf, capScores  , shieldHealthOf  , productScore, levelKind, forgeCurve, levelBonusAt, levelEffectsAt  , abilitiesOf, nMultOf, chainedMult, CHAINED_PER_ROUND  , skillCountOf  , skillCountParts, ARROW_FAMILY, BOLT_FAMILY  , POWDER_FAMILY  ,TWO_SKILL_LIGHT  };
});
var __SKILL_DELIVERY__ = {"delivery":{"absoluteZero":"none","acidBolt":"ranged","action:arrow":"ranged","action:barrage":"ranged","action:damage":"ranged","action:fireHit":"melee","action:missile":"ranged","action:poisonTick":"none","action:positionBeam":"ranged","action:pulse":"none","almanac":"none","ambush":"melee","amore":"none","amplifier":"none","anadromous":"none","anchor":"none","antiAirOnly":"melee","archer":"ranged","armor":"none","arrow":"ranged","arson":"none","assault":"melee","atheist":"none","attack":"melee","avalanche":"ranged","backstab":"melee","banana":"ranged","bananarang":"ranged","banner":"none","barter":"none","bedrock":"none","berserk":"none","beset":"none","bleed":"none","blind":"none","blitz":"none","bloodTithe":"none","bloodlust":"melee","bloom":"none","bloomCopy":"none","bloomWhen":"none","bludgeon":"none","bola":"ranged","bolster":"none","boomerang":"ranged","bounty":"none","brambleArmor":"none","breach":"none","brittle":"none","brood":"none","broodkeeper":"none","bulldoze":"none","bulwark":"none","canopyCover":"none","carnage":"none","carrion":"none","castDarkness":"none","chainLightning":"ranged","chained":"none","changeling":"none","charge":"none","chilli":"none","chrysalis":"none","coffee":"none","confuse":"none","consecration":"none","converge":"none","coppice":"none","coreEvil":"none","corpsefeeder":"none","corrode":"none","counterattack":"melee","cower":"none","crabClaws":"melee","creative":"none","crepuscular":"none","crit":"none","crystallise":"none","cure":"none","darksight":"none","daunt":"none","decay":"none","defiance":"none","delivery":"none","deliveryEvery":"none","demolisher":"none","desecrate":"none","desecration":"none","detonate":"none","devour":"none","dictator":"none","dirge":"none","disarm":"none","dismantle":"none","diurnal":"none","dive":"melee","doubleTime":"melee","dragonLightning":"ranged","driftwood":"none","dropRoll":"none","drought":"none","drunk":"none","dry":"none","durian":"none","dynamite":"none","earthquake":"ranged","electricity":"ranged","encore":"melee","esprit":"none","evasive":"none","evolute":"none","evoluteAlpha":"none","evoluteOmega":"none","executioner":"none","exhaust":"none","exploit":"none","enfeeble":"none","enfeeblePlay":"none","enfeebleDeath":"none","harden":"none","hardenPlay":"none","hardenDeath":"none","embolden":"none","emboldenPlay":"none","emboldenDeath":"none","expose":"none","fastForward":"none","feeble":"none","felling":"none","fencing":"none","fester":"melee","festering":"none","fieldBreaker":"none","fireArrow":"ranged","fireBolt":"ranged","fireball":"ranged","fletcher":"none","flying":"none","foeFullHand":"none","foeLean":"none","foePlenty":"none","foeScarcity":"none","fog":"none","foraging":"none","forestry":"none","forged":"none","fork":"melee","formation":"none","fortification":"none","fortify":"none","fragile":"none","freeze":"none","frenzy":"melee","friction":"none","frost":"none","frostbite":"none","fullHand":"none","fullMoon":"none","gash":"melee","ghost":"none","glean":"none","grantSkill":"none","greaterPoison":"none","growth":"none","guardian":"none","harbinger":"none","harvest":"melee","haste":"none","hatchling":"none","healing":"none","heat":"none","heavyMetal":"none","helmet":"none","hemorrhage":"none","herald":"none","herbalist":"none","hibernate":"none","hiveMind":"none","hoard":"none","hunter":"none","hydra":"none","hype":"none","iceArrow":"ranged","iceBolt":"ranged","ichor":"none","illuminate":"none","immolation":"none","immortal":"none","immunity":"none","inherentDarkness":"none","injured":"none","ink":"none","inspiring":"none","invincible":"none","invisible":"none","ironWill":"none","irradiated":"none","isolation":"none","keenEye":"none","keenSense":"none","kinRally":"none","armourer":"none","weaponsmith":"none","guard":"none","king":"none","kingSlayer":"none","kinship":"none","landslide":"ranged","lantern":"none","lasso":"ranged","lastStand":"none","leader":"none","lean":"none","liege":"none","lightning":"ranged","loneWolf":"none","loyal":"none","lumberFeast":"none","lumberjack":"none","mach":"none","magic":"none","magicArmor":"none","majesty":"none","intimidate":"none","masonry":"none","meiosis":"none","meld":"none","metallurgy":"none","meteor":"ranged","midas":"none","mighty":"none","milling":"none","mimic":"none","mining":"none","molting":"none","momentum":"none","moonborn":"none","moonpull":"none","mountainClimber":"none","mulligan":"none","muster":"none","natureForce":"none","nightblind":"none","nocturnal":"none","nova":"ranged","nullify":"none","nursing":"none","octolash":"melee","offspring":"none","onDeathSpawn":"none","lupus":"none","onslaught":"none","overwhelm":"none","pack":"none","packHowl":"none","packLeader":"none","paralyze":"none","parasite":"melee","pearl":"none","pearlBed":"none","penance":"none","perforate":"none","petrify":"none","pickpocket":"none","pierce":"none","pitchfork":"melee","plenty":"none","plunder":"none","poison":"none","poisonBarbs":"none","poisonBolt":"ranged","poisonPowder":"ranged","paralysisPowder":"ranged","poisonGas":"none","poisonous":"none","pounce":"melee","prayer":"none","prayerWard":"none","predator":"none","prey":"none","primed":"none","proliferate":"none","prospecting":"none","prospector":"none","pry":"none","psychic":"none","pulverise":"none","puncture":"none","punish":"none","purblind":"none","quarry":"none","quarrying":"none","quick":"none","rabid":"none","rage":"none","rageAt":"none","rain":"none","rainmaker":"none","rainrunner":"none","rally":"none","rampart":"none","reach":"melee","rebuild":"none","recoil":"none","refining":"none","reflect":"none","regen":"none","relic":"none","relict":"none","reload":"none","remember":"none","render":"melee","rend":"none","revenge":"melee","rendPlay":"none","rendDeath":"none","rendAround":"none","repair":"none","requiem":"none","restless":"none","retribution":"ranged","revive":"none","riled":"none","ritual":"none","rockSolid":"none","rocket":"ranged","rupture":"none","sabotage":"none","sacrifice":"none","salt":"none","salvage":"none","sap":"none","satiety":"none","scar":"none","scarcity":"none","scare":"none","scatterbrained":"none","scavenge":"none","season":"none","sentry":"ranged","sequestration":"none","shade":"none","shadow":"none","shapeshifter":"none","shatter":"none","shedding":"none","shell":"none","shield":"none","shieldCall":"none","shieldwall":"none","shock":"none","shockBolt":"ranged","shoreUp":"none","siege":"none","silence":"none","skitter":"none","skyfall":"ranged","slashBurn":"none","sleep":"none","sleepPowder":"ranged","slow":"none","smelter":"none","smokeBomb":"none","snipe":"ranged","sociable":"none","socket":"none","sonar":"none","spawner":"none","speed":"none","spellward":"none","spiteful":"none","spitfire":"ranged","spoils":"none","spotter":"none","sprout":"none","stagger":"none","stealth":"melee","stem":"none","stench":"none","stockpile":"none","stonecutter":"none","storm":"none","constrict":"none","strangle":"none","stunOnHit":"none","sturdy":"none","stymie":"none","sunder":"none","sunshy":"none","supreme":"none","supremeTide":"none","swarm":"none","sweep":"melee","swift":"none","swimmer":"none","swipe":"none","tally":"none","tangle":"none","taunt":"none","thanatosis":"none","thorns":"none","throng":"none","tide":"none","timber":"none","timbered":"none","tipsy":"none","tornado":"ranged","toxin":"none","transform":"none","trap":"none","tribeDelivery":"none","tribute":"none","trident":"melee","trueStrike":"none","tsunami":"ranged","twin":"none","twinShot":"ranged","twinStrike":"melee","undead":"none","unfortify":"none","usurper":"none","vanguard":"none","venomMaster":"none","venomPulse":"none","venomous":"none","volley":"ranged","wakeful":"none","warcry":"none","waterBolt":"ranged","wave":"none","weaken":"none","weaponMaster":"none","web":"none","wilting":"none","wither":"none","worship":"none","worthy":"none","attunement":"none","dogfighter":"none","warningColours":"none","wound":"none","crack":"none","excavate":"none","prepare":"none","huge":"none","tiny":"none","desperado":"none","miasma":"none","dart":"ranged","poisonDart":"ranged","iceDart":"ranged","fireDart":"ranged","serratedDart":"ranged","blast":"ranged","fireBlast":"ranged","waterBlast":"ranged","poisonBlast":"ranged","shockBlast":"ranged","serratedArrow":"ranged","poisonArrow":"ranged","endurance":"none","temper":"none","sharpen":"none","gorge":"none","hardenHit":"none","emboldenHit":"none","enfeebleHit":"none","brittleHit":"none","hasteAura":"none","wet":"none","sweepWide":"melee","unearth":"none","zoneHealing":"none","zoneCleansing":"none","zoneArmoured":"none","zoneSharpening":"none","zoneFragile":"none","zoneWeak":"none","zoneSpikes":"none","zoneSlime":"none","zoneWeb":"none","zonePowder":"none","zonePutrid":"none","zonePoison":"none","zoneFire":"none","zoneMud":"none","zoneSpores":"none","zoneWater":"none","zoneBounty":"none","zoneMist":"none","zoneSun":"none","zoneShade":"none","zonePuddle":"none","zoneTeleport":"none","zonePower":"none","zoneCurse":"none","defuse":"none"},"swing":["boomerang","bananarang","antiAir"],"rides":{"arson":"melee","bleed":"melee","blind":"melee","bludgeon":"melee","breach":"melee","brittle":"melee","bulldoze":"melee","chainLightning":"swing","confuse":"melee","corrode":"melee","crit":"any","daunt":"swing","decay":"melee","desecrate":"melee","detonate":"melee","disarm":"melee","dragonLightning":"swing","electricity":"swing","executioner":"any","exploit":"melee","rend":"melee","enfeeble":"melee","expose":"melee","feeble":"any","fletcher":"ranged","freeze":"melee","greaterPoison":"melee","hemorrhage":"melee","hunter":"any","kingSlayer":"any","mighty":"any","momentum":"swing","overwhelm":"swing","paralyze":"melee","perforate":"melee","pickpocket":"melee","poison":"melee","predator":"any","pry":"melee","psychic":"melee","pulverise":"melee","puncture":"melee","rabid":"melee","sabotage":"melee","sap":"melee","scar":"melee","sequestration":"melee","shatter":"any","shock":"melee","skitter":"melee","slashBurn":"swing","sleep":"melee","stagger":"melee","constrict":"melee","strangle":"melee","stunOnHit":"melee","sunder":"any","swipe":"swing","tangle":"melee","tipsy":"melee","toxin":"melee","venomPulse":"melee","venomous":"melee","wave":"swing","weaken":"melee","weaponMaster":"ranged","web":"melee","wither":"melee","dogfighter":"any","attunement":"any","wound":"melee","crack":"any","enfeebleHit":"melee","brittleHit":"melee","wet":"melee"},"against":{"armor":"any","canopyCover":"ranged","evasive":"any","flying":"any","guardian":"melee","helmet":"ranged","ichor":"melee","mach":"ranged","poisonBarbs":"melee","reflect":"ranged","shell":"any","shieldCall":"ranged","spellward":"ranged","spiteful":"any","thorns":"melee"}};
var __SKILL_PARAMS__ = {"version":1,"fields":{"v":"the plain value","deadly":"true = an Injury that may kill its own card (NOTES1)","berries":"the Berries a nurse arrives with (NOTES1)","gives":"the braces: skills and/or stats it has (Name - {...})","hp":"Health beside the Attack number","day":"[Attack, Health] by day","night":"[Attack, Health] at night","who":"which units count: kin / any (Esprit); ally (Harbinger); any / yours / foes (Carnage); yours / theirs (Throng); the token skills (TOKSK1): ally / beside / self / allies / foe / foes / random","n":"amount per counted unit","species":"a brood token's Swarm parameter","res":"the resource delivered or gained (Delivery: res; Felling: metal = Prospector); the resource Hoard counts (lumber default, stone, metal; ENG40)","bramble":"aims the shot at the enemy bramble","poison":"the shot carries the unit's Poison","bleed":"the shot carries the unit's Bleed","count":"shots a round","uses":"uses a fight","vs":"the status it hunts","style":"a look, no rules effect","armor":"Armor it has while its Shield lasts","when":"when it is raised (Shell: firstHit / afterAttack); when it goes off (Rend, Enfeeble, Harden, Embolden: play = ⬆️ On Play, death = 💀 On Death; SKILLS3-B); SKNEW1 (2026-12-12, TOKSK1): hit = On Hit, the five token skills' old rule (the plain key is every turn); aura = Hasten's always-on rule","kind":"a named version of the skill: its own rule and price (the old skill it replaces)","lasts":"how long it lasts: a round (default); lasting = for good; washed = until washed off","swings":"never = it never swings, it only shoots (Archer)","sees":"what it senses through: dark = darkness only (Darksight); default also Blind, Fog, Shadow","hold":"how it holds: full = the target does nothing (Constrict); bind = Bound only, no squeeze (Tangleweed)","shots":"true = its shots act twice too (Double Time)","stat":"the stat it grows: hp = Health (Spoils); atk = Attack (Weaponsmith)","range":"how far it counts allies: 2 = within 2 slots (Sociable); default adjacent","type":"the shot's damage type: fire, ice, acid, poison, shock (default: a plain arrow, physical)","form":"bolt = a bolt (Speed 1, before the rest swing); default an arrow (Speed 0, after the swings)","every":"round = it delivers every round it is Ready (Delivery every round); default once","el":"the element it attunes: heat (fire, the default), cold (ice), acid, water, shock (lightning) (Attunement, SKILLS3-B)","do":"the action in braces (Carrion {action}): a trigger action {do, who, amount ...}, run On Any Death instead of the heal (ENGSK1208)","life":"how long the tile lies (ZONES1): 'once' (spent by the first unit it acts on), a number of rounds (3 when left out), or 'fight'"},"families":{"diurnal":{"params":{"hp":"diurnalHp","gives":"diurnalGrant"},"default":"+1/+0 by day","number":null,"stat":{"v":1,"hp":2},"ability":{"gives":{"evasive":true,"thorns":1}},"about":"By day (and in Twilight). v = Attack, hp = Health; gives = skills or stats it has instead of the plain bonus."},"nocturnal":{"params":{"hp":"nocturnalHp","gives":"nocturnalGrant"},"default":"+1/+0 at night","number":null,"stat":{"v":2,"hp":1},"ability":{"gives":{"evasive":true,"regen":2}},"about":"At night (and in Twilight). v = Attack, hp = Health; gives = what it has instead of the plain bonus."},"crepuscular":{"params":{"hp":"crepuscularHp","day":"crepuscularDay","night":"crepuscularNight","gives":"crepuscularGrant"},"default":"+0/+1 at night (a bare flag in the engine; the editor writes a new row as day +1/+0, night +0/+1)","number":null,"stat":{"day":[1,0],"night":[0,2]},"ability":{"gives":{"day":{"evasive":true},"night":{"regen":2}}},"about":"Day and night parts: day / night = [Attack, Health] each (an old card's v + hp still read); gives = {day: {...}, night: {...}}."},"tide":{"params":{"gives":"tideGrant"},"default":"Flood +1 Attack, Ebb +1 Armor","number":null,"stat":{"gives":{"flood":{"attack":2,"health":2},"ebb":{"armor":2}}},"ability":{"gives":{"flood":{"fireArrow":4},"ebb":{"armor":2}}},"about":"gives = {flood: {...}, ebb: {...}}, what it has in each tide instead of the plain bonus."},"fullMoon":{"params":{"gives":"fullMoonGrant"},"default":"+3/+3 from the first full moon","number":3,"stat":{"v":2},"ability":{"gives":{"regen":2,"rage":true}},"about":"v = the +N/+N; gives = what it gains at the first full moon instead."},"rainrunner":{"params":{"gives":"rainrunnerGrant"},"default":"+N/+N and unblockable while it rains","number":null,"stat":{"v":2},"ability":{"gives":{"evasive":true}},"about":"v = the +N/+N; gives = what it has while it rains instead."},"swimmer":{"params":{"gives":"swimmerGrant"},"default":"On Tide a bonus, on Ebb +1 Armor (retired)","number":null,"stat":null,"ability":{"gives":{"attack":1}},"about":"Retired skill; old cards still read."},"loyal":{"params":{"gives":"loyalGrant"},"default":"+1/+0 while one of your leaders is on the field","number":null,"stat":{"v":[1,3]},"ability":{"v":[1,2],"gives":{"armor":1}},"about":"v = [Attack, Health]; gives = skills it has as well, while your leader stands."},"usurper":{"params":{"gives":"usurperGrant"},"default":"+1/+0 while the opposing leader is on the field","number":null,"stat":{"v":[2,0]},"ability":{"gives":{"pierce":1}},"about":"v = [Attack, Health]; gives = skills it has as well, while the enemy leader stands."},"king":{"params":{"gives":"kinglyGrant"},"default":"Crowned: Kingly {Tribute 1, Armor 2}","number":null,"stat":{"gives":{"attack":2,"health":2}},"ability":{"gives":{"tribute":1,"armor":3}},"about":"gives = what the Crown gives it instead of Kingly's default."},"liege":{"params":{"gives":"liegeGrant"},"default":"Liege {Assault 2} while a King is on its side","number":null,"stat":{"gives":{"attack":2}},"ability":{"gives":{"assault":2,"armor":1}},"about":"gives = what it has while a King is on its side."},"rage":{"params":{"gives":"rageGrant"},"default":"Below half Health: double Attack, half damage taken","number":null,"stat":{"gives":{"attack":2}},"ability":{"gives":{"pierce":2}},"about":"gives = what it gains on top while its Rage is on."},"stem":{"params":{"gives":"stemGrant"},"default":"Hands +1/+2 to the evolute placed over it","number":null,"stat":{"gives":{"attack":1,"health":3}},"ability":{"gives":{"armor":1}},"about":"gives = what it hands the evolute placed over it instead of +1/+2."},"chrysalis":{"params":{"gives":"stemGrant"},"default":"Hands its default to the evolute placed over it","number":null,"stat":{"gives":{"health":3}},"ability":{"gives":{"flying":true}},"about":"gives = what it hands the evolute placed over it."},"timbered":{"params":{"gives":"timberedGrant"},"default":"+0/+2 with 3+ Lumber","number":null,"stat":{"gives":{"attack":1,"health":1}},"ability":{"gives":{"armor":1}},"about":"State skill: the braces (gives) while the state holds, the default when the card prints the plain skill."},"bedrock":{"params":{"gives":"bedrockGrant"},"default":"Armor 1 with 2+ Stone","number":null,"stat":{"gives":{"health":3}},"ability":{"gives":{"armor":2}},"about":"State skill: the braces (gives) while the state holds, the default when the card prints the plain skill."},"forged":{"params":{"gives":"forgedGrant"},"default":"+1/+0 with 1+ Metal","number":null,"stat":{"gives":{"attack":2}},"ability":{"gives":{"pierce":1}},"about":"State skill: the braces (gives) while the state holds, the default when the card prints the plain skill."},"lastStand":{"params":{"gives":"lastStandGrant"},"default":"+1/+1 while your bramble is at a third of its Health or less","number":null,"stat":{"gives":{"attack":2,"health":2}},"ability":{"gives":{"rage":true}},"about":"State skill: the braces (gives) while the state holds, the default when the card prints the plain skill."},"plenty":{"params":{"gives":"plentyGrant"},"default":"+1/+1 while you hold 4+ cards","number":null,"stat":{"gives":{"attack":2}},"ability":{"gives":{"quick":true}},"about":"State skill: the braces (gives) while the state holds, the default when the card prints the plain skill."},"scarcity":{"params":{"gives":"scarcityGrant"},"default":"+1/+0 while you hold 1 card or none","number":null,"stat":{"gives":{"health":2}},"ability":{"gives":{"evasive":true}},"about":"State skill: the braces (gives) while the state holds, the default when the card prints the plain skill."},"foePlenty":{"params":{"gives":"foePlentyGrant"},"default":"+0/+2 while the opponent holds 4+ cards","number":null,"stat":{"gives":{"attack":1,"health":1}},"ability":{"gives":{"armor":1}},"about":"State skill: the braces (gives) while the state holds, the default when the card prints the plain skill."},"foeScarcity":{"params":{"gives":"foeScarcityGrant"},"default":"+1/+0 while the opponent holds 1 card or none","number":null,"stat":{"gives":{"attack":2}},"ability":{"gives":{"pierce":1}},"about":"State skill: the braces (gives) while the state holds, the default when the card prints the plain skill."},"heat":{"params":{"gives":"heatGrant"},"default":"+1/+0 while the field is hot","number":null,"stat":{"gives":{"attack":2}},"ability":{"gives":{"fireArrow":1}},"about":"State skill: the braces (gives) while the state holds, the default when the card prints the plain skill."},"frost":{"params":{"gives":"frostGrant"},"default":"+0/+2 while the field is cold","number":null,"stat":{"gives":{"health":3}},"ability":{"gives":{"armor":1}},"about":"State skill: the braces (gives) while the state holds, the default when the card prints the plain skill."},"rain":{"params":{"gives":"rainGrant"},"default":"+1/+1 while it rains","number":null,"stat":{"gives":{"attack":2}},"ability":{"gives":{"evasive":true}},"about":"State skill: the braces (gives) while the state holds, the default when the card prints the plain skill."},"storm":{"params":{"gives":"stormGrant"},"default":"+2/+0 in a storm or strong wind","number":null,"stat":{"gives":{"attack":1,"health":1}},"ability":{"gives":{"flying":true}},"about":"State skill: the braces (gives) while the state holds, the default when the card prints the plain skill."},"fog":{"params":{"gives":"fogGrant"},"default":"Evasive in fog or mist","number":null,"stat":{"gives":{"attack":1}},"ability":{"gives":{"stealth":true}},"about":"State skill: the braces (gives) while the state holds, the default when the card prints the plain skill."},"salt":{"params":{"gives":"saltGrant"},"default":"Armor 1 on a salt-water map while the tide is out","number":null,"stat":{"gives":{"health":2}},"ability":{"gives":{"armor":2}},"about":"State skill: the braces (gives) while the state holds, the default when the card prints the plain skill."},"drought":{"params":{"gives":"droughtGrant"},"default":"+1/+0 after 3 dry rounds on a weather map","number":null,"stat":{"gives":{"attack":2}},"ability":{"gives":{"thorns":1}},"about":"State skill: the braces (gives) while the state holds, the default when the card prints the plain skill."},"season":{"params":{"gives":"seasonGrant"},"default":"+1/+1 in its season (v names it; winter by default)","number":"winter","stat":{"v":"summer","gives":{"attack":2}},"ability":{"v":"spring","gives":{"regen":1}},"about":"State skill: the braces (gives) while the state holds, the default when the card prints the plain skill. v = the season."},"requiem":{"params":{"gives":"requiemGrant"},"default":"+2/+2 at 5+ units that died this fight, both sides","number":5,"stat":{"v":5,"gives":{"attack":3,"health":1}},"ability":{"v":5,"gives":{"evasive":true,"thorns":1}},"about":"Threshold skill: v = N (default 5); gives = the braces (default +2/+2) while the count is N or more."},"dirge":{"params":{"gives":"dirgeGrant"},"default":"+2/+2 at 3+ your units that died","number":3,"stat":{"v":3,"gives":{"attack":3,"health":1}},"ability":{"v":3,"gives":{"evasive":true,"thorns":1}},"about":"Threshold skill: v = N (default 3); gives = the braces (default +2/+2) while the count is N or more."},"carnage":{"params":{"gives":"carnageGrant"},"default":"+2/+2 at 3+ enemy deaths it saw","number":3,"stat":{"v":3,"gives":{"attack":3,"health":1}},"ability":{"v":3,"gives":{"evasive":true,"thorns":1}},"about":"Threshold skill: v = N (default 3); gives = the braces (default +2/+2) while the count is N or more. ENG39: who any = Requiem (any units died); who yours = Dirge (your units); who foes = Tally (enemy units); default: enemies it saw die.","kinds":{"who":{"any":"requiem","yours":"dirge","foes":"tally"}}},"muster":{"params":{"gives":"musterGrant"},"default":"+2/+2 at 6+ your units on the field","number":6,"stat":{"v":6,"gives":{"attack":3,"health":1}},"ability":{"v":6,"gives":{"evasive":true,"thorns":1}},"about":"Threshold skill: v = N (default 6); gives = the braces (default +2/+2) while the count is N or more."},"beset":{"params":{"gives":"besetGrant"},"default":"+2/+2 at 6+ enemy units on the field","number":6,"stat":{"v":6,"gives":{"attack":3,"health":1}},"ability":{"v":6,"gives":{"evasive":true,"thorns":1}},"about":"Threshold skill: v = N (default 6); gives = the braces (default +2/+2) while the count is N or more."},"throng":{"params":{"gives":"throngGrant"},"default":"+2/+2 at 10+ units on the field","number":10,"stat":{"v":10,"gives":{"attack":3,"health":1}},"ability":{"v":10,"gives":{"evasive":true,"thorns":1}},"about":"Threshold skill: v = N (default 10); gives = the braces (default +2/+2) while the count is N or more. ENG39: who yours = Muster (your side); who theirs = Beset (the enemy side); default: both sides.","kinds":{"who":{"yours":"muster","theirs":"beset"}}},"tally":{"params":{"gives":"tallyGrant"},"default":"+2/+2 at 3+ enemy units that died this fight","number":3,"stat":{"v":3,"gives":{"attack":3,"health":1}},"ability":{"v":3,"gives":{"evasive":true,"thorns":1}},"about":"Threshold skill: v = N (default 3); gives = the braces (default +2/+2) while the count is N or more."},"almanac":{"params":{"gives":"almanacGrant"},"default":"+2/+2 at 4+ cards you drew after your opening hand","number":4,"stat":{"v":4,"gives":{"attack":3,"health":1}},"ability":{"v":4,"gives":{"evasive":true,"thorns":1}},"about":"Threshold skill: v = N (default 4); gives = the braces (default +2/+2) while the count is N or more."},"riled":{"params":{"gives":"riledGrant"},"default":"+2/+2 at 3+ damage it took last round","number":3,"stat":{"v":3,"gives":{"attack":3,"health":1}},"ability":{"v":3,"gives":{"evasive":true,"thorns":1}},"about":"Threshold skill: v = N (default 3); gives = the braces (default +2/+2) while the count is N or more."},"esprit":{"params":{"hp":"espritHp","who":"espritWho"},"default":"+1/+0 whenever another Kin ally arrives","number":1,"stat":{"v":1,"hp":1},"ability":{"v":1,"who":"any"},"about":"v = Attack, hp = Health gained each time; who = kin (default) or any."},"swarm":{"params":{"n":"swarmN","species":"swarmSpecies"},"default":"+1 Attack per ally that shares a type","number":null,"stat":{"v":["Ants"],"n":2},"ability":null,"about":"v = the types counted (none: any shared type), or a skill as 'skill:<key>' (Swarm (Tide), EDITMAP1): the allies that have it; n = Attack per ally; species = a brood token's Swarm parameter."},"defiance":{"params":{"n":"defianceN"},"default":"+1 Attack per enemy of the picked type","number":null,"stat":{"v":["Snake"],"n":1},"ability":null,"about":"v = the enemy types counted; n = Attack per enemy."},"delivery":{"params":{"res":"deliveryRes"},"default":"Delivery {Lumber x1}, once on Ready","number":1,"stat":{"v":1,"res":"stone"},"ability":null,"about":"v = how many; res = the resource (lumber by default; stone, metal, gold (ECONSK1), uranium, pearl, grace; berry = the most hurt ally eats them, 1 Health each, NOTES1). ENG39: kind stockpile = Stockpile (Lumber once, its own price); kind pearl = Pearl (a Pearl once). ENG39: kind stockpile = Stockpile (Lumber once, its own price); kind pearl = Pearl (a Pearl once); every round = Delivery every round (owner 23:05 on ENG35-2; its res as before). SKFIN (2026-11-19, owner 11-18 23:55: \"Delivery is sufficient. The {Resource} is a parameter.\"): the card editor has one Delivery row, res picked beside N; the separate Delivery resource entry is gone from + Add Skill (deliveryRes still reads).","kinds":{"kind":{"stockpile":"stockpile","pearl":"pearl"},"every":{"round":"deliveryEvery"}}},"deliveryEvery":{"params":{"res":"deliveryRes"},"default":"Delivery {Lumber x1} every round","number":1,"stat":{"v":1,"res":"pearl"},"ability":null,"about":"v = how many a round; res = the resource (lumber by default)."},"tribeDelivery":{"params":{"res":"tribeDeliveryRes"},"default":"A delivery for each ally of its tribe","number":"Bee","stat":{"v":"Bee","res":"metal"},"ability":null,"about":"v = the tribe; res = the resource."},"arrow":{"params":{"bramble":"arrowBramble","poison":"arrowPoison","bleed":"arrowBleed","count":"arrowCount"},"default":"Arrow N: a shot each round at the enemy facing it","number":null,"stat":{"v":2,"count":2},"ability":{"v":2,"poison":true},"about":"v = damage; bramble = aim at the enemy bramble; poison / bleed = the shot carries the unit's own Poison / Bleed; count = shots a round. ENG39: swings never = Archer (Arrow N that never swings; its style part as before). ENG39: swings never = Archer (Arrow N that never swings; its style part as before). type fire / ice = Fire Arrow / Ice Arrow; type + form bolt = Fire / Ice / Acid / Poison / Shock Bolt (Speed 1). The bramble / poison / bleed riders sit beside type (owner on ENG35-4: \"Bramble can be a parameter\"). SKNEW1 (2026-12-12): type serrated = Serrated Arrow (N physical, a landed hit also leaves 1 Bleed); type poison = Poison Arrow (N poison damage: N Poison).","kinds":{"swings":{"never":"archer"},"type":{"fire":"fireArrow","ice":"iceArrow","serrated":"serratedArrow","poison":"poisonArrow"}},"kindSets":[{"match":{"type":"fire","form":"bolt"},"key":"fireBolt"},{"match":{"type":"ice","form":"bolt"},"key":"iceBolt"},{"match":{"type":"acid","form":"bolt"},"key":"acidBolt"},{"match":{"type":"poison","form":"bolt"},"key":"poisonBolt"},{"match":{"type":"shock","form":"bolt"},"key":"shockBolt"},{"match":{"type":"water","form":"bolt"},"key":"waterBolt"}]},"fireArrow":{"params":{"bramble":"fireArrowBramble","poison":"fireArrowPoison","bleed":"fireArrowBleed"},"default":"Fire Arrow N: a shot each round at the enemy facing it","number":null,"stat":{"v":3},"ability":{"v":2,"poison":true},"about":"v = damage; bramble = aim at the enemy bramble; poison / bleed = the shot carries the unit's own Poison / Bleed."},"fireBolt":{"params":{"bramble":"fireBoltBramble","poison":"fireBoltPoison","bleed":"fireBoltBleed"},"default":"Fire Bolt N: a shot each round at the enemy facing it","number":2,"stat":{"v":3},"ability":{"v":2,"poison":true},"about":"v = damage; bramble = aim at the enemy bramble; poison / bleed = the shot carries the unit's own Poison / Bleed."},"dive":{"params":{"uses":"diveUses"},"default":"Dive: one dive a fight, no bonus","number":1,"stat":{"v":2},"ability":{"v":1,"uses":2},"about":"v = the dive's bonus damage; uses = dives a fight (1 by default)."},"hunter":{"params":{"vs":"hunterVs"},"default":"+N damage against Weak foes","number":null,"stat":{"v":2,"vs":"poison"},"ability":null,"about":"v = the extra damage; vs = the status it hunts (weak, poison, bleed, wet, exposed)."},"archer":{"params":{"style":"archerStyle","count":"arrowCount"},"default":"Archer N: an arrow instead of a swing","number":null,"stat":{"v":3},"ability":{"v":3,"style":"drop"},"about":"v = the arrow's damage; style = its look (drop ...), no rules effect; count = arrows a turn (SKILLS2: Flurry of Arrows v (x count))."},"sap":{"params":{},"default":"Leech: each landed hit heals it for the damage dealt, up to its max Health","number":"blank (true) = the damage dealt; N = heal N a hit","stat":2,"ability":null,"about":"true or no number: heals the damage each hit deals (bramble hits too); a number N: heals N on each hit that lands. Capped at max Health; rides every melee hit (skill-delivery.json). Priced 2.3 plain, 1.15 x N numbered (skill-costs.json perN)."},"shield":{"params":{"armor":"shieldArmor"},"default":"Shield 1: arrives with 1 Shield","number":"N = the Shield it arrives with","stat":{"v":4,"armor":1},"ability":null,"about":"ENG37 (2026-11-08, owner 11:03, Armoured Shield): v = the Shield it arrives with; armor = +M Armor while any of its Shield remains (gone when the Shield breaks). Priced in tools/skill_costs.js (shieldArmor): Armor M's price x the rounds its Shield lasts by the 4-round rule. SKFIN (2026-11-19, owner 11-18 23:55): shown as Armoured Shield (two stacked shields), no longer Shield: Armor."},"shell":{"params":{"when":"shellWhen"},"default":"Shell 1: +1 Armor after it is first hit each round","number":"N = the Armor","stat":{"v":2,"when":"afterAttack"},"ability":null,"about":"ENG37 (2026-11-08, owner 11:03, Retreat into the shell): v = Armor N until the round ends; when = 'afterAttack': raised once its own swing is done (a foe that strikes first meets no Armor), else (default) by the first hit each round (FIX9)."},"keenSense":{"params":{},"kinds":{"sees":{"dark":"darksight"}},"default":"senses through Darkness, Pitch Black, Blind, Fog and Shadow","number":null,"stat":null,"ability":null,"about":"Keen Sense. sees dark = Darksight (darkness only). (ENG39, decision DES2-3)"},"speed":{"params":{},"kinds":{"kind":{"blitz":"blitz","swift":"swift"}},"default":"Speed 2","number":2,"stat":null,"ability":null,"about":"Speed N. kind blitz = Blitz (its swing and shots at Speed 10); kind swift = Swift (first and dodges; on no card). Quick stays its own skill (the Speed 2 name). (ENG39, decision DES2-3)"},"daunt":{"params":{},"kinds":{"lasts":{"lasting":"weaken","washed":"stench"}},"default":"-1 Attack for a round on each hit","number":1,"stat":null,"ability":null,"about":"Daunt N. lasts lasting = Weaken (for good); lasts washed = Stench (a token until washed off). (ENG39, decision DES2-3)"},"strangle":{"params":{},"kinds":{"hold":{"full":"constrict","bind":"tangle"}},"default":"Bound for a round and squeezed for 2","number":2,"stat":null,"ability":null,"about":"Strangle N. hold full = Constrict (does nothing, squeezed N); hold bind = Tangleweed (Bound N rounds, no squeeze). (ENG39, decision DES2-3)"},"exploit":{"params":{},"kinds":{"lasts":{"lasting":"scar"}},"default":"Vulnerable 2: two tokens, each later hit +1 and uses one","number":2,"stat":null,"ability":null,"about":"Vulnerable N (shown as Vulnerable since ENG39; key exploit). lasts lasting = Scar (+N for good). (ENG39, decision DES2-3)"},"carrion":{"params":{"do":"carrionDo"},"default":"On any death (another unit, either side): heal self 1","number":1,"stat":null,"ability":{"do":{"do":"buff","who":"self","amount":1,"amount2":1,"capPerRound":3}},"about":"Carrion N = On Any Death: heal self N (default 1). do = Carrion {action}: that action On Any Death instead (any trigger action: {do, who, sub, amount ...}); Harbinger N is Carrion {Empower self +N/+N, 3 a round}. (ENGSK1208, 2026-12-08, owner 23:16) SKNEW1 (2026-12-12): kind empower = Harbinger N (On Any Death: +N/+N on itself, 3 a round), a listed skill again.","kinds":{"kind":{"empower":"harbinger"}}},"harbinger":{"params":{},"kinds":{"who":{"ally":"berserk"}},"default":"+1/+1 when any unit dies","number":1,"stat":null,"ability":null,"about":"Harbinger N. who ally = Berserk (+N/+0 when an ally dies). (ENG39, decision DES2-3) Retired into Carrion {Empower self +N/+N, 3 a round} (ENGSK1208, 2026-12-08, owner 23:16: \"Carrion - takes over Harbinger's role\"); the key still plays."},"twinStrike":{"params":{},"kinds":{"shots":{"true":"doubleTime"}},"default":"swings twice","number":null,"stat":null,"ability":null,"about":"Twin Strike. shots true = Double Time (its shots twice too). (ENG39, decision DES2-3)"},"puncture":{"params":{},"kinds":{"kind":{"breach":"breach"}},"default":"1 to the enemy bramble on each landed melee hit","number":1,"stat":null,"ability":null,"about":"Puncture N. kind breach = Breach (the same rule under its own price entry). (ENG39, decision DES2-3)"},"momentum":{"params":{},"kinds":{"stat":{"hp":"spoils"}},"default":"+1/+0 on each kill","number":1,"stat":null,"ability":null,"about":"Momentum N. stat hp = Spoils (+0/+N on a creature kill). (ENG39, decision DES2-3)"},"armourer":{"params":{},"kinds":{"stat":{"atk":"weaponsmith"}},"default":"+0/+1 to a random ally every turn","number":1,"stat":null,"ability":null,"about":"Armourer N: every turn (while Ready) a random other ally gets +0/+N for good. stat atk = Weaponsmith (+N/+0). (BALDEC1 2026-12-15, the owner's rule, decision ARMOURER2-1)"},"felling":{"params":{},"kinds":{"kind":{"midas":"midas"},"res":{"metal":"prospector"}},"default":"1 Lumber on a kill","number":1,"stat":null,"ability":null,"about":"Felling N. kind midas = Midas Touch; res metal = Prospector (Metal on a kill). (ENG39, decision DES2-3)"},"hoard":{"params":{"res":"hoardRes"},"kinds":{"kind":{"timber":"timber"}},"default":"+1/+1 for every 3 Lumber you hold","number":1,"stat":{"v":2},"ability":null,"about":"Hoard N: +N/+N for every 3 Lumber you hold (ENG40, 2026-11-09, owner on ENG36-1: \"by default, Hoard N gives +N/+N per 3 lumber. For stone, per 2, for metal, per 1.\"); res stone = every 2 Stone, res metal = every Metal (rounded down). kind timber = Timber (+1/+1 a Lumber, its own price). (ENG39, decision DES2-3)"},"formation":{"params":{},"kinds":{"range":{"2":"sociable"}},"default":"+1/+0 for each adjacent ally","number":1,"stat":null,"ability":null,"about":"Formation N. range 2 = Sociable (+A/+H for each ally within 2 slots). (ENG39, decision DES2-3)"},"plunder":{"params":{"res":"plunderRes"},"default":"a landed swing steals up to N Gold","number":1,"stat":null,"ability":null,"about":"SKAUD1 (2026-11-18): v = how many it steals; res = the resource (gold by default; lumber = the old Swipe N, merged into Plunder)."},"rend":{"params":{},"kinds":{"when":{"play":"rendPlay","death":"rendDeath"}},"kindSets":[{"match":{"when":"death","who":"around"},"key":"rendAround"}],"default":"Rend 1: its hits give the target 1 Vulnerable (takes double)","number":1,"stat":null,"ability":null,"about":"Rend N (On Hit). SKILLS3-10 (2026-11-27): when play = ⬆️ the enemy facing it gets N Vulnerable (rendPlay); when death = 💀 its killer does (rendDeath); when death, who around = 💀 every unit beside or facing it, yours too (rendAround, owner 11-27 11:22)."},"enfeeble":{"params":{"who":"enfeebleWho"},"kinds":{"when":{"hit":"enfeebleHit","play":"enfeeblePlay","death":"enfeebleDeath"}},"default":"Enfeeble 1: every turn the enemy facing it gets 1 Feeble (deals half)","number":1,"stat":null,"ability":null,"about":"Enfeeble N (On Hit). SKILLS3-10 (2026-11-27): when play = ⬆️ the enemy facing it gets N Feeble (enfeeblePlay); when death = 💀 its killer does (enfeebleDeath). SKNEW1 (2026-12-12, TOKSK1, owner 12-12 01:24: \"Embrittle Harden Enfeeble Embolden Hasten: Default: Applies <1> token to <Ally> <Every Turn>\"): the plain key gives N tokens every turn (each round start while Ready) to who (ally = one ally beside it, beside, self, allies, foe = the enemy facing it, foes, random); when hit = the old On Hit rule (the cards that had it carry it explicitly)."},"nursing":{"params":{"who":"nursingWho","berries":"nursingBerries"},"default":"Nursing 2: every turn a random hurt ally heals 2","number":1,"stat":null,"ability":null,"about":"NOTES1 (2027-01-01, owner 21:25: \"Group nurse\", \"Nurse + Berries\"): v = the heal; who all = every hurt ally, not one; berries K = it arrives with K Berries, and each turn it heals it uses one to heal 2 more (Foraging brings more, and such a nurse never eats them itself)."},"injured":{"params":{"deadly":"injuredDeadly"},"default":"Injury 1: it takes 1 as you play it, never below 1 Health","number":2,"stat":null,"ability":null,"about":"NOTES1 (2027-01-01, owner 21:25: \"Injured card that kills itself on spawn\"): v = the damage; deadly true = no 1 Health floor, it may die as it lands: its play skills are lost, its On Death skills go off."},"harden":{"params":{"who":"hardenWho"},"kinds":{"when":{"hit":"hardenHit","play":"hardenPlay","death":"hardenDeath"}},"default":"Harden 1: every turn an ally beside it gets 1 Sturdy (takes half)","number":1,"stat":null,"ability":null,"about":"Harden N (On Hit). SKILLS3-10 (2026-11-27): when play = ⬆️ every ally beside it gets N Sturdy (hardenPlay); when death = 💀 the same as it dies (hardenDeath). SKNEW1 (2026-12-12, TOKSK1, owner 12-12 01:24: \"Embrittle Harden Enfeeble Embolden Hasten: Default: Applies <1> token to <Ally> <Every Turn>\"): the plain key gives N tokens every turn (each round start while Ready) to who (ally = one ally beside it, beside, self, allies, foe = the enemy facing it, foes, random); when hit = the old On Hit rule (the cards that had it carry it explicitly)."},"embolden":{"params":{"who":"emboldenWho"},"kinds":{"when":{"hit":"emboldenHit","play":"emboldenPlay","death":"emboldenDeath"}},"default":"Embolden 1: every turn an ally beside it gets 1 Mighty (deals double)","number":1,"stat":null,"ability":null,"about":"Embolden N (On Hit). SKILLS3-10 (2026-11-27): when play = ⬆️ every ally beside it gets N Mighty (emboldenPlay); when death = 💀 the same as it dies (emboldenDeath). SKNEW1 (2026-12-12, TOKSK1, owner 12-12 01:24: \"Embrittle Harden Enfeeble Embolden Hasten: Default: Applies <1> token to <Ally> <Every Turn>\"): the plain key gives N tokens every turn (each round start while Ready) to who (ally = one ally beside it, beside, self, allies, foe = the enemy facing it, foes, random); when hit = the old On Hit rule (the cards that had it carry it explicitly)."},"brittle":{"params":{"who":"brittleWho"},"kinds":{"when":{"hit":"brittleHit"}},"default":"Embrittle 1: every turn the enemy facing it gets 1 Fragile (takes double)","number":1,"stat":null,"ability":null,"about":"Embrittle N (key brittle; DEC20-SKILLS). SKNEW1 (2026-12-12, TOKSK1, owner 12-12 01:24: \"Embrittle Harden Enfeeble Embolden Hasten: Default: Applies <1> token to <Ally> <Every Turn>\"): the plain key gives N tokens every turn (each round start while Ready) to who (ally = one ally beside it, beside, self, allies, foe = the enemy facing it, foes, random); when hit = the old On Hit rule (the cards that had it carry it explicitly). Fragile tokens add up to 3, one off each upkeep."},"haste":{"params":{"who":"hasteWho"},"kinds":{"when":{"aura":"hasteAura"}},"default":"Hasten 1: every turn an ally beside it gets 1 Haste (Quick while it lasts)","number":1,"stat":null,"ability":null,"about":"Hasten N (key haste; ENGSK1208). SKNEW1 (2026-12-12, TOKSK1, owner 12-12 01:24: \"Embrittle Harden Enfeeble Embolden Hasten: Default: Applies <1> token to <Ally> <Every Turn>\"): the plain key gives N tokens every turn (each round start while Ready) to who (ally = one ally beside it, beside, self, allies, foe = the enemy facing it, foes, random); when hit = the old On Hit rule (the cards that had it carry it explicitly). when aura = the ENGSK1208 rule (it and the allies beside it are Quick while it lives: hasteAura)."},"attunement":{"params":{"el":"attunementEl"},"default":"Attunement 1 – Fire: while it is on the field, your units’ fire attacks deal 1 more","number":1,"stat":{"v":1,"el":"shock"},"ability":null,"about":"SKILLS3-11 (2026-11-27, package SKILLS3-B): v = N; el = the element (heat by default, cold, acid, water, shock). Your units’ swings, shots and skills of that element that land on a unit deal N more while it is on the field, Waiting too (Venom Master is poison’s)."},"stunOnHit":{"params":{},"kinds":{"kind":{"stone":"petrify"}},"default":"Stun: a landed attack stuns 1 in 3","number":1,"stat":null,"ability":null,"about":"Stun on Hit. SKNEW1 (2026-12-12): kind stone = Petrify N (On Strike: the enemy facing it turns to stone for N rounds; SK3), a listed skill again."},"dart":{"params":{},"kinds":{"type":{"poison":"poisonDart","ice":"iceDart","fire":"fireDart","serrated":"serratedDart"}},"default":"Sleep Dart 2: when played, one shot at the enemy facing it (else the nearest): Sleep 2","number":2,"stat":null,"ability":null,"about":"SKNEW1 (2026-12-12, decision SKMAP1-1 a): Dart N, Arrow's one-shot form. When played, one shot (no damage) that leaves N tokens of its kind: the plain key is Sleep Dart (Sleep N); type poison = N Poison, ice = Frozen N rounds, fire = N Burn, serrated = N Bleed. Defaults (engine SKNEW1.dartN): Sleep 2, Poison 3, Ice 2, Fire 5, Serrated 3."},"blast":{"params":{},"kinds":{"type":{"fire":"fireBlast","water":"waterBlast","poison":"poisonBlast","shock":"shockBlast"}},"default":"Ice Blast 1: every 2nd round while Ready, an Ice Bolt at the target and both units beside it","number":1,"stat":null,"ability":null,"about":"SKNEW1 (2026-12-12, decision SKMAP1-1 a): Blast N, Bolt's area form. Every 2nd round it is Ready, its bolt hits the target (the enemy facing it, else the nearest) and both units beside it, each with its Bolt kind's rule: the plain key is Ice Blast; type fire / water / poison / shock = Fire / Water / Poison / Electric Blast."},"sweep":{"params":{},"kinds":{"form":{"wide":"sweepWide"}},"default":"Cleave 1: its swing also hits the enemy units on the target's left and right for 1","number":1,"stat":null,"ability":null,"about":"Cleave N (key sweep; renamed from Sweep 2026-10-13, key kept). SKNEW2 (2026-12-13, decision SKMAP2-1 a, the owner's Maps 0-40 table: \"Cleave + Sweep\" on Map 13): form wide = Sweep N (key sweepWide), its swing also deals N (default 1) to every other enemy in the target's row."},"excavate":{"params":{},"kinds":{"kind":{"raise":"unearth"}},"default":"Excavate 1: when played, draw a Fossil card from your deck (if none, a random card from your discard)","number":1,"stat":null,"ability":null,"about":"SKNEW2 (2026-12-13, decision SKMAP2-1 a, the owner's Maps 0-40 table: Fossil and Excavate on Map 31): Excavate N, when played, N digs: a Fossil card (card tag \"Fossil\") from your deck, else a random card from your discard. kind raise = Unearth N (key unearth): MAPORDER1-E's Excavate, N graveyard creatures come back as Fossils (half stats, no skills, Wait 1, tokens)."},"zoneHealing":{"params":{"life":"zoneHealingLife"},"default":"When played, on its own slot: heals the unit on it 2 each round, for 3 rounds","number":2,"stat":{"v":3,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the healing tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneCleansing":{"params":{"life":"zoneCleansingLife"},"default":"When played, on its own slot: takes 1 bad status off the unit on it each round, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the cleansing tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneArmoured":{"params":{"life":"zoneArmouredLife"},"default":"When played, on its own slot: +1 Armor to the unit on it, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the armoured tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneSharpening":{"params":{"life":"zoneSharpeningLife"},"default":"When played, on its own slot: +1 Attack to the unit on it, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the sharpening tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneFragile":{"params":{"life":"zoneFragileLife"},"default":"When played, on the enemy slot facing it: the unit on it takes 1 more from each hit, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the fragile tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneWeak":{"params":{"life":"zoneWeakLife"},"default":"When played, on the enemy slot facing it: -1 Attack to the unit on it, never below 1, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the weak tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneSpikes":{"params":{"life":"zoneSpikesLife"},"default":"When played, on the enemy slot facing it: Bleed 1 on entering and each round, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the spikes tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneSlime":{"params":{"life":"zoneSlimeLife"},"default":"On Hit, under the unit it hits: Corrode 1 on entering and each round, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the acidSlime tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneWeb":{"params":{"life":"zoneWebLife"},"default":"When played, on the enemy slot facing it: Webbed while on it, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the web tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zonePowder":{"params":{"life":"zonePowderLife"},"default":"When played, on the enemy slot facing it: Stun 1 on entering, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the powder tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zonePutrid":{"params":{"life":"zonePutridLife"},"default":"On Death, on the enemy slot facing it: Stench 1 on entering and each round, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the putrid tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zonePoison":{"params":{"life":"zonePoisonLife"},"default":"When played, on the enemy slot facing it: Poison 1 on entering and each round, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the poison tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneFire":{"params":{"life":"zoneFireLife"},"default":"On Hit, under the unit it hits: 2 fire damage each round, for 3 rounds","number":2,"stat":{"v":3,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the lava tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneMud":{"params":{"life":"zoneMudLife"},"default":"When played, on the enemy slot facing it: Wait +1 on entering; no Quick, Swift or Pounce on it, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the mud tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneSpores":{"params":{"life":"zoneSporesLife"},"default":"On Death, on the enemy slot facing it: Confused on entering and each round, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the spores tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneWater":{"params":{"life":"zoneWaterLife"},"default":"When played, on the enemy slot facing it: Wet on entering, 1 water damage a round to units that are not Tide, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the deepWater tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneBounty":{"params":{"life":"zoneBountyLife"},"default":"When played, on the enemy slot facing it: whoever kills the unit on it: the killer's side gets 1 Gold, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the bounty tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneMist":{"params":{"life":"zoneMistLife"},"default":"When played, on its own slot: swings and shots at the unit on it miss 1 in 3, as in Thick Fog, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the mist tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneSun":{"params":{"life":"zoneSunLife"},"default":"When played, on its own slot: it is day for the unit on it, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the sun tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneShade":{"params":{"life":"zoneShadeLife"},"default":"When played, on its own slot: it is night for the unit on it, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the shade tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zonePuddle":{"params":{"life":"zonePuddleLife"},"default":"When played, on its own slot: it rains for the unit on it, and it is Wet, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the puddle tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneTeleport":{"params":{"life":"zoneTeleportLife"},"default":"When played, on its own slot: two ends of one row; the units on them change places as each round ends, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the teleport tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zonePower":{"params":{"life":"zonePowerLife"},"default":"When played, on its own slot: electrical skills of the unit on it +1, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the power tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."},"zoneCurse":{"params":{"life":"zoneCurseLife"},"default":"When played, on the enemy slot facing it: Curse +1 each round: it deals and takes that much more on each hit, and deals it to every other unit when it dies, for 3 rounds","number":1,"stat":{"v":2,"life":"fight"},"ability":null,"about":"ZONES1 (2027-01-01): lays the curse tile (engine ZONE_SKILLS, TILE_KINDS). v = N; life = how long it lies."}}};
(function(root, factory){
  if(typeof module === 'object' && module.exports){ let P = null; try{ P = require('./canonical/skill-params.json'); }catch(e){} module.exports = factory(P); }
  else root.BramblewoodSkillParams = factory(typeof __SKILL_PARAMS__ !== 'undefined' ? __SKILL_PARAMS__ : null);
})(typeof self !== 'undefined' ? self : this, function(P){
  'use strict';
  P = P && P.families ? P : {families: {}, fields: {}};
  const FAM = P.families, ALIAS = {};
  Object.keys(FAM).forEach(k=>{ const ps = FAM[k].params || {}; Object.keys(ps).forEach(f=>{ if(!ALIAS[ps[f]]) ALIAS[ps[f]] = [k, f]; }); });
  const has = (o, k)=> Object.prototype.hasOwnProperty.call(o, k);
  const plainObj = v=> !!v && typeof v === 'object' && !Array.isArray(v);
  const KIND = {}, FK = {}, SELS = {};
  Object.keys(FAM).forEach(k=>{ const ks = FAM[k].kinds || {}, list = [];
    Object.keys(ks).forEach(p=>{ Object.keys(ks[p]).forEach(val=> list.push({match: {[p]: val}, key: ks[p][val]})); });
    (FAM[k].kindSets || []).forEach(e=>{ const m = {}; Object.keys(e.match || {}).forEach(p=> m[p] = String(e.match[p])); list.push({match: m, key: e.key}); });
    if(!list.length) return; FK[k] = list; SELS[k] = new Set(); list.forEach(e=>{ Object.keys(e.match).forEach(p=> SELS[k].add(p)); if(!has(KIND, e.key)) KIND[e.key] = [k, e.match]; }); });
  const selVal = s=> s === 'true' ? true : s === 'false' ? false : (/^-?\d+(\.\d+)?$/.test(s) ? Number(s) : s);
  const typedMatch = m=>{ const o = {}; Object.keys(m).forEach(p=> o[p] = selVal(m[p])); return o; };
  function selOf(k, v){
    const S = has(SELS, k) ? SELS[k] : null; if(!S) return null;
    const used = Object.keys(v).filter(p=> S.has(p)); if(!used.length) return null;
    const e = FK[k].find(x=>{ const ms = Object.keys(x.match); return ms.length === used.length && ms.every(p=> has(v, p) && String(v[p]) === x.match[p]); });
    return e ? [used, e.key] : false;
  }
  function isFused(k, v){
    const f = has(FAM, k) ? FAM[k] : null; if(!f || !plainObj(v)) return false;
    const ks = Object.keys(v); if(!ks.length) return false;
    const s = selOf(k, v); if(s === false) return false;
    if(s){ const tf = has(FAM, s[1]) ? FAM[s[1]] : null; return ks.every(x=> x === 'v' || s[0].includes(x) || (tf && has(tf.params, x))); }
    return ks.every(x=> x === 'v' || has(f.params, x));
  }
  function expandOne(out, k, v){
    const s = selOf(k, v);
    if(s){ const rest = {}; Object.keys(v).forEach(x=>{ if(!s[0].includes(x)) rest[x] = v[x]; });
      if(has(FAM, s[1]) && Object.keys(rest).some(x=> x !== 'v')){ expandOne(out, s[1], rest); return; }
      if(!has(rest, 'v')) out[s[1]] = true; else if(rest.v !== null) out[s[1]] = rest.v; return; }
    if(!has(v, 'v')) out[k] = true; else if(v.v !== null) out[k] = v.v;
    const ps = FAM[k].params; Object.keys(ps).forEach(f=>{ if(has(v, f)) out[ps[f]] = v[f]; });
  }
  const ON_OLD = {onHit: 'onAttack', onRoundStart: 'perTurn', onKillCreature: 'onKill'};
  const gains = resource=> ()=> ({do: 'gain', resource});
  const DO_OLD = {
    gainGold: gains('lumber'), gainLumber: gains('lumber'), gainStone: gains('stone'), gainGrace: gains('grace'), gainDevilry: gains('devilry'),
    buffAttack: ()=> ({do: 'buff', who: 'self'}), buffHealth: t=> ({do: 'buff', who: 'self', amount: undefined, amount2: t.amount}),
    buffAlly: t=> ({do: 'buff', who: t.target === 'randomEnemy' ? 'enemy' : 'ally', sub: /^(left|right)$/.test(t.target) ? 'adjacent' : 'random', target: undefined}),
    buffAll: ()=> ({do: 'buff', who: 'ally', sub: 'all'}),
    debuffAttack: t=> ({do: 'debuff', who: 'enemy', sub: t.target === 'all' ? 'all' : 'adjacent', target: undefined}),
    exileSelf: ()=> ({do: 'exile', who: 'self'}), poisonTick: ()=> ({do: 'pulse'}),
    grantShield: t=> [['amount', 'self'], ['adjacent', 'ally', 'beside'], ['surrounding', 'ally', 'around'], ['allies', 'ally', 'all']].filter(g=> Number(t[g[0]]) > 0)
      .map(([f, who, sub])=> ({do: 'shield', who, sub, amount: Number(t[f]), adjacent: undefined, surrounding: undefined, allies: undefined}))
  };
  const isOldTrig = t=> !!t && (has(ON_OLD, t.on) || has(DO_OLD, t.do) || t.turnOf !== undefined);
  function trigNow(t){
    if(!isOldTrig(t)) return [t];
    const base = Object.assign({}, t, has(ON_OLD, t.on) ? {on: ON_OLD[t.on]} : null);
    if(base.turnOf && base.turnOf !== 'both') base.every = 2;
    delete base.turnOf;
    const to = has(DO_OLD, t.do) ? DO_OLD[t.do](t) : {};
    return (Array.isArray(to) ? to : [to]).map(x=>{ const o = Object.assign({}, base, x); Object.keys(o).forEach(k=>{ if(o[k] === undefined) delete o[k]; }); return o; });
  }
  const oldTrigs = e=> Array.isArray(e.triggers) && e.triggers.some(isOldTrig);
  function needsExpand(e){ if(!plainObj(e)) return false; if(oldTrigs(e) || isOldTrig(e.carrionDo)) return true; for(const k in e){ if(isFused(k, e[k])) return true; } return false; }
  function expand(e){
    if(!needsExpand(e)) return e;
    const out = {};
    Object.keys(e).forEach(k=>{ const v = e[k];
      if(k === 'triggers' && oldTrigs(e)){ out[k] = [].concat(...v.map(trigNow)); return; }
      if(!isFused(k, v)){ out[k] = v; return; }
      expandOne(out, k, v);
    });
    if(isOldTrig(out.carrionDo)) out.carrionDo = trigNow(out.carrionDo)[0] || out.carrionDo;
    return out;
  }
  function fuse(e0){
    if(!plainObj(e0)) return e0;
    const e = expand(e0), out = {}, used = new Set();
    const famObj = (k, base)=>{ const ps = FAM[k].params, o = {}; let any = false;
      if(base !== undefined && base !== true) o.v = base; if(base === undefined) o.v = null;
      Object.keys(ps).forEach(f=>{ const ok = ps[f]; if(has(e, ok) && !used.has(ok)){ o[f] = e[ok]; used.add(ok); any = true; } });
      return any ? o : null; };
    Object.keys(e).forEach(k=>{
      if(used.has(k)) return;
      if(has(FAM, k)){ used.add(k); const o = famObj(k, e[k]); out[k] = o || e[k]; return; }
      const a = has(ALIAS, k) ? ALIAS[k] : null;
      if(a){
        if(Object.keys(FAM).some(b=> has(e, b) && !used.has(b) && Object.values(FAM[b].params).includes(k))) return;
        const o = famObj(a[0], undefined); if(o){ used.add(a[0]); out[a[0]] = o; } return;
      }
      out[k] = e[k];
    });
    const present = new Set(Object.keys(out)), claimed = new Set(), res = {};
    Object.keys(out).forEach(k=>{
      const kd = has(KIND, k) ? KIND[k] : null, v = out[k];
      if(!kd || present.has(kd[0]) || claimed.has(kd[0])){ res[k] = v; return; }
      claimed.add(kd[0]); const o = {};
      if(plainObj(v) && has(FAM, k) && isFused(k, v)){ if(has(v, 'v')) o.v = v.v; Object.assign(o, typedMatch(kd[1])); Object.keys(v).forEach(x=>{ if(x !== 'v') o[x] = v[x]; }); }
      else { if(v !== true) o.v = v; Object.assign(o, typedMatch(kd[1])); }
      res[kd[0]] = o;
    });
    return res;
  }
  function expandDef(d){
    if(!d || typeof d !== 'object') return d;
    const fx = d.effects, ls = d.levelSkills;
    const eNeed = needsExpand(fx), lNeed = plainObj(ls) && Object.keys(ls).some(L=> needsExpand(ls[L]));
    if(!eNeed && !lNeed) return d;
    const out = Object.assign({}, d);
    if(eNeed) out.effects = expand(fx);
    if(lNeed){ out.levelSkills = {}; Object.keys(ls).forEach(L=>{ out.levelSkills[L] = expand(ls[L]); }); }
    return out;
  }
  function fuseDef(d){
    if(!d || typeof d !== 'object') return d;
    const out = Object.assign({}, d);
    if(plainObj(d.effects)) out.effects = fuse(d.effects);
    if(plainObj(d.levelSkills)){ out.levelSkills = {}; Object.keys(d.levelSkills).forEach(L=>{ out.levelSkills[L] = fuse(d.levelSkills[L]); }); }
    return out;
  }
  function expandDefsInPlace(defs){
    if(!defs || typeof defs !== 'object') return defs;
    Object.keys(defs).forEach(id=>{ const d = defs[id], x = expandDef(d); if(x !== d) defs[id] = x; });
    return defs;
  }
  const sn = (v, d)=> v === true || v == null ? d : (typeof v === 'object' && !Array.isArray(v) ? sn(v.v, d) : (Number(v) || d));
  const trg = (on, act)=> ({triggers: [Object.assign({on}, act)]});
  const DROP = ('poisonous crit silence stymie majesty scatterbrained drunk nightblind cower bolster shieldwall unfortify spellward mach ' +
    'atheist antiAirOnly hydra immortal corpsefeeder retribution harvest glean lumberFeast creative arson sabotage mulligan satiety shedding spotter ' +
    'skitter converge formation sociable isolation banana doubleTime spoils stench pearlBed onReadyGold drought frost salt season bedrock forged ' +
    'almanac riled scarcity fullHand lean foeFullHand foeLean foeScarcity grantSkill venomous bloom bloomWhen swimmer swimmerGrant hiveMind ' +
    'shieldCall lantern worthy fullMoonGrant arrowPoison fireArrowBleed fireArrowBramble fireArrowPoison fireBoltBleed fireBoltBramble fireBoltPoison ' +
    'blitz almanacGrant bedrockGrant droughtGrant foeScarcityGrant forgedGrant frostGrant riledGrant saltGrant scarcityGrant seasonGrant dirgeGrant').split(' ');
  const ECON_BY_RES = {lumber: 'forestry', stone: 'quarrying', metal: 'mining', gold: 'prospecting'};
  const RETIRE = {
    quick: ()=> ({swift: true}), speed: ()=> ({swift: true}),
    healing: v=> ({nursing: sn(v, 1)}), heal: v=> ({nursing: sn(v, 1)})  ,
    spiteful: v=> ({thorns: sn(v, 1)}), ichor: v=> ({thorns: sn(v, 1)}), punish: v=> ({thorns: sn(v, 1)}),
    prey: ()=> ({evasive: true}), canopyCover: ()=> ({evasive: true}),
    predator: v=> ({hunter: sn(v, 1), hunterVs: 'weaker'}), executioner: v=> ({hunter: sn(v, 1), hunterVs: 'wounded'}), shatter: v=> ({hunter: sn(v, 2), hunterVs: 'frozen'}),
    rockSolid: ()=> ({hoard: 1, hoardRes: 'stone'}), ironWill: ()=> ({hoard: 1, hoardRes: 'metal'}), timber: ()=> ({hoard: 1}),
    rain: v=> ({rainrunner: sn(v, 1)}), rainGrant: v=> ({rainrunnerGrant: v}), moonborn: v=> ({fullMoon: Math.max(1, sn(v, 2) - 1)}),
    brood: v=> ({offspring: sn(v, 1)}), twin: ()=> ({offspring: 1}),
    sprout: v=> trg('onSpawn', {do: 'spawnCard', defId: 'growth-sprout', count: sn(v, 1)}),
    quarry: v=> ({masonry: sn(v, 1)}), stonecutter: v=> ({masonry: sn(v, 1)}), milling: v=> ({forestry: sn(v, 1)}),
    deliveryEvery: (v, e)=> ({[ECON_BY_RES[String(e.deliveryRes || 'lumber').toLowerCase().replace(/s$/, '')] || 'forestry']: sn(v, 1)}),
    stockpile: v=> ({delivery: sn(v, 1)}), tribute: v=> ({prospecting: sn(v, 1)}), smelter: v=> ({refining: sn(v, 1)}),
    demolisher: v=> ({siege: sn(v, 2)}), breach: v=> ({puncture: sn(v, 1)}),
    swipe: v=> v === true ? undefined   : ({plunder: sn(v, 1), plunderRes: 'lumber'}),
    dismantle: ()=> ({sunder: true}), disarm: ()=> ({pickpocket: 1})  ,
    lasso: ()=> ({bola: 1}), rabid: ()=> ({poison: 2}), toxin: v=> ({poison: sn(v, 1)}), venomPulse: v=> ({detonate: sn(v, 1)}),
    perforate: v=> ({pierce: sn(v, 1)}), friction: v=> ({recoil: sn(v, 1)}), weaponMaster: v=> ({fletcher: sn(v, 1)}),
    sentry: v=> ({ambush: sn(v, 2)}), dragonLightning: v=> ({electricity: sn(v, 1)}), skyfall: v=> ({lightning: sn(v, 1)}),
    rocket: ()=> ({fireBolt: 1}), spitfire: v=> ({fireBolt: sn(v, 2)}), explode: v=> ({dynamite: v && v.damage >= 6 ? 3 : 2}),
    relict: ()=> ({mountainClimber: true}), shapeshifter: ()=> ({changeling: true}),
    natureForce: v=> ({kinship: {type: 'Elemental', atk: sn(v, 1), hp: sn(v, 1)}}), bananarang: ()=> ({boomerang: true}), dropRoll: ()=> ({dry: true}),
    fortification: ()=> ({bulwark: 1}), brambleArmor: ()=> ({fortify: {armor: 1}}), rally: v=> ({warcry: sn(v, 1)}), constrict: v=> ({strangle: sn(v, 2)}),
    berserk: v=> ({harbinger: Math.ceil(sn(v, 1) / 2)}), scar: v=> ({exploit: sn(v, 1)}), grit: v=> ({momentum: sn(v, 1)}),
    pry: v=> ({corrode: sn(v, 1)}),
    dirge: v=> ({carnage: sn(v, 3)}), tally: v=> ({carnage: sn(v, 3)}), requiem: v=> ({carnage: Math.max(1, sn(v, 5) - 2)}),
    tallyGrant: v=> ({carnageGrant: v}), requiemGrant: v=> ({carnageGrant: v}),
    muster: v=> ({throng: sn(v, 6) + 4}), beset: v=> ({throng: sn(v, 6) + 4}), musterGrant: v=> ({throngGrant: v}), besetGrant: v=> ({throngGrant: v}),
    felling: v=> trg('onKill', {do: 'gain', resource: 'lumber', amount: sn(v, 1)}), midas: v=> trg('onKill', {do: 'gain', resource: 'lumber', amount: sn(v, 1)}),
    prospector: v=> trg('onKill', {do: 'gain', resource: 'metal', amount: sn(v, 1)}),
    onReadyDamage: v=> trg('onReady', {do: 'damage', amount: v && typeof v === 'object' ? (v.amount || 1) : sn(v, 1), dmgType: (v && v.dmgType) || 'physical'}),
    onSpawnDevilry: v=> trg('onSpawn', {do: 'gain', resource: 'devilry', amount: sn(v, 1)}),
    charge: v=> v && typeof v === 'object' ? trg('onCharge', Object.assign({n: Math.max(1, Math.floor(Number(v.n) || 1))}, v.do && typeof v.do === 'object' ? v.do : (()=>{ const a = Object.assign({}, v); delete a.n; return a; })())) : null,
    sleep: ()=> ({sleepPowder: 1}), paralyze: ()=> ({paralysisPowder: 1})
  };
  DROP.forEach(k=>{ RETIRE[k] = ()=> null; });
  function retireMerge(out, patch){
    Object.keys(patch).forEach(k=>{ const v = patch[k], o = out[k];
      if(k === 'triggers'){ out.triggers = (Array.isArray(o) ? o : []).concat(v); return; }
      if(o === undefined || o === false || o === null || o === 0){ out[k] = v; return; }
      if(typeof o === 'number' && typeof v === 'number'){ out[k] = Math.max(o, v); return; }
      if(o === true && typeof v === 'number'){ out[k] = v; } });
  }
  function needsRetire(e){ if(!plainObj(e)) return false; for(const k in e){ if(has(RETIRE, k) && !(k === 'swipe' && e[k] === true)) return true; } return false; }
  function retire(e){
    if(!needsRetire(e)) return e;
    const out = {}, patches = [];
    Object.keys(e).forEach(k=>{ if(!has(RETIRE, k)){ out[k] = e[k]; return; } const p = RETIRE[k](e[k], e); if(p === undefined){ out[k] = e[k]; return; } if(p) patches.push(p); });
    patches.forEach(p=> retireMerge(out, p));
    if(out.deliveryRes && !out.delivery && !out.tribeDelivery) delete out.deliveryRes;
    return out;
  }
  function retireDef(d){
    if(!d || typeof d !== 'object') return d;
    const ls = d.levelSkills, eNeed = needsRetire(d.effects), lNeed = plainObj(ls) && Object.keys(ls).some(L=> needsRetire(ls[L]));
    if(!eNeed && !lNeed) return d;
    const out = Object.assign({}, d);
    if(eNeed) out.effects = retire(d.effects);
    if(lNeed){ out.levelSkills = {}; Object.keys(ls).forEach(L=>{ out.levelSkills[L] = retire(ls[L]); }); }
    return out;
  }
  const RETIRED = Object.keys(RETIRE);
  function aliasOf(k){ return has(ALIAS, k) ? ALIAS[k].slice() : null; }
  function familyOf(k){ if(has(FAM, k)) return Object.assign({key: k}, FAM[k]); const a = aliasOf(k); return a ? Object.assign({key: a[0]}, FAM[a[0]]) : null; }
  function fusedKey(k){ const a = aliasOf(k); return a ? a[0] : k; }
  function kindOf(k){ return has(KIND, k) ? [KIND[k][0], typedMatch(KIND[k][1])] : null; }
  function rootOf(k){ const b = fusedKey(k); return has(KIND, b) ? KIND[b][0] : b; }
  function kindsOf(k){ return (has(FK, k) ? FK[k] : []).map(e=> ({match: typedMatch(e.match), key: e.key})); }
  return {PARAMS: P, FAMILIES: FAM, ALIAS, KIND, isFused, needsExpand, expand, fuse, expandDef, fuseDef, expandDefsInPlace, aliasOf, familyOf, fusedKey, kindOf, rootOf, kindsOf, retire, retireDef, needsRetire, RETIRED, trigNow, ON_OLD, DO_OLD};
});
(function(root){
  'use strict';
  const PARENTS = {"adder":["snake"],"alligator":["crocodile"],"anaconda":["snake"],"anemone":["cnidaria"],"anhinga":["heron"],"ant":["insect"],"antelope":["bovine"],"antlion":["insect"],"ants":["ant"],"ape":["primate"],"arachnid":["arthropod"],"archerfish":["fish"],"arctic fox":["fox"],"arctic tern":["tern"],"armadillo":["xenarthran"],"assassin bug":["bug"],"axolotl":["salamander"],"aye-aye":["primate"],"badger":["mustelid"],"bark beetle":["beetle"],"barnacle":["crustacean"],"barracuda":["fish"],"bat":["mammal"],"bear":["ursid"],"beaver":["rodent"],"bee":["insect"],"beetle":["insect"],"beluga":["whale"],"big cat":["cat","felid"],"binturong":["civet"],"bison":["ox"],"bittern":["heron"],"blister beetle":["beetle"],"blobfish":["fish"],"blue-ringed octopus":["octopus"],"boar":["suid"],"bog turtle":["turtle"],"bolas spider":["spider"],"bombardier beetle":["beetle"],"bovine":["mammal"],"box turtle":["turtle"],"buffalo":["bovine"],"bug":["insect"],"bullet ant":["ant"],"bumblebee":["bee"],"burrowing owl":["owl"],"bushmaster":["reptile"],"butterfly":["insect"],"caiman":["crocodile"],"camel":["mammal"],"cane toad":["frog"],"canid":["mammal"],"cape buffalo":["buffalo"],"capybara":["rodent"],"caribou":["deer"],"carp":["fish"],"carrion beetle":["beetle"],"carrion fly":["fly"],"cassowary":["bird"],"cat":["felid"],"caterpillar":["insect"],"catfish":["fish"],"cave cricket":["cricket"],"cavefish":["fish"],"centipede":["myriapod"],"cephalopod":["mollusc","aquatic"],"cervid":["mammal"],"cetacean":["mammal","aquatic"],"chameleon":["lizard"],"chamois":["goat"],"cheetah":["big cat"],"chipmunk":["squirrel"],"chough":["crow"],"cicada":["insect"],"civet":["mammal"],"clam":["mollusc"],"clownfish":["fish"],"cnidaria":["aquatic"],"cobra":["snake"],"coelacanth":["fish"],"conch":["snail"],"condor":["vulture"],"cone snail":["snail"],"coral":["cnidaria"],"coral reef":["ocean"],"cormorant":["seabird"],"corvid":["songbird"],"cottonmouth":["snake"],"cow":["ox"],"crab":["crustacean"],"crane":["bird"],"crayfish":["lobster"],"cricket":["insect"],"crocodile":["reptile"],"crossbill":["songbird"],"crow":["corvid"],"crustacean":["arthropod"],"cuttlefish":["cephalopod"],"deer":["cervid"],"desman":["mole"],"dhole":["wolf"],"diving bell spider":["spider"],"dog":["canid"],"dolphin":["cetacean"],"donkey":["horse"],"dormouse":["mouse"],"dragon-turtle":["dragon","turtle"],"dragonfly":["insect"],"duck":["waterfowl"],"dung beetle":["beetle"],"eagle":["raptor"],"eagle owl":["owl"],"earthworm":["worm"],"echidna":["monotreme"],"echinoderm":["aquatic"],"eel":["fish"],"electric catfish":["catfish"],"electric eel":["eel"],"elephant":["megafauna"],"elephantnose fish":["fish"],"elk":["deer"],"equid":["mammal"],"erinaceid":["mammal"],"falcon":["raptor"],"felid":["mammal"],"fennec fox":["fox"],"fiddler crab":["crab"],"finch":["songbird"],"fire ant":["ant"],"firefly":["beetle"],"fish":["aquatic"],"fishing cat":["cat"],"flatworm":["worm"],"fly":["insect"],"fox":["canid"],"frilled lizard":["lizard"],"frog":["amphibian"],"fruit bat":["bat"],"fulmar":["seabird"],"fungus gnat":["gnat"],"gannet":["seabird"],"gar":["fish"],"gaur":["ox"],"gecko":["lizard"],"giant clam":["clam"],"giant tube worm":["worm"],"gibbon":["ape"],"gila monster":["lizard"],"giraffe":["megafauna"],"glass frog":["frog"],"glow-worm":["beetle"],"glowworm":["beetle"],"glyptodon":["armadillo"],"gnat":["fly","insect"],"goat":["bovine"],"goblin shark":["shark"],"godwit":["wader"],"goose":["duck"],"gorilla":["ape"],"grass snake":["snake"],"great horned owl":["owl"],"great skua":["seabird"],"grebe":["duck"],"greenland shark":["shark"],"grey seal":["seal"],"grub":["beetle"],"gull":["seabird"],"guppy":["fish"],"hagfish":["fish"],"hammerhead shark":["shark"],"hamster":["rodent"],"harbor seal":["seal"],"hare":["rabbit"],"harp seal":["seal"],"harpy eagle":["eagle"],"harrier":["hawk"],"hawk":["raptor"],"hedgehog":["erinaceid"],"hellbender":["salamander"],"hercules beetle":["beetle"],"hermit crab":["crab"],"heron":["bird"],"herpestid":["mammal"],"hoatzin":["bird"],"honey badger":["badger"],"honey bee":["bee"],"hooded pitohui":["pitohui"],"hoopoe":["bird"],"horned lizard":["lizard"],"hornet":["wasp"],"horse":["equid"],"horseshoe crab":["arachnid"],"howler monkey":["monkey"],"hummingbird":["bird"],"humpback whale":["whale"],"huntsman spider":["spider"],"hyaenid":["mammal"],"hyena":["hyaenid"],"ibex":["goat"],"icefish":["fish"],"insect":["arthropod"],"isopod":["woodlouse"],"jackal":["canid"],"jaguar":["big cat"],"jay":["crow"],"jellyfish":["cnidaria"],"jerboa":["mouse"],"kakapo":["parrot"],"kestrel":["falcon"],"kingfisher":["bird"],"kinkajou":["raccoon"],"kite":["hawk"],"kittiwake":["gull"],"komodo dragon":["lizard"],"krill":["shrimp"],"ladybird":["beetle"],"lagomorph":["mammal"],"lammergeier":["vulture"],"lamprey":["fish"],"langur":["monkey"],"leafcutter ant":["ant"],"leafy sea dragon":["seahorse"],"leech":["annelid"],"lemming":["vole"],"leopard":["felid"],"leopard seal":["seal"],"leopard slug":["slug"],"leviathan":["cetacean"],"limpet":["mollusc"],"lion":["big cat"],"lionfish":["fish"],"lizard":["reptile"],"lobster":["crustacean"],"lovebird":["bird"],"lungfish":["fish"],"lynx":["cat"],"lyrebird":["songbird"],"macaque":["monkey"],"maggot":["fly"],"magpie":["crow"],"mallard":["duck"],"mammoth":["elephant"],"manatee":["mammal"],"mandrill":["monkey"],"manta ray":["ray"],"mantis shrimp":["shrimp"],"margay":["cat"],"marine iguana":["lizard"],"marmot":["squirrel"],"marsupial":["mammal"],"marten":["mustelid"],"matamata turtle":["turtle"],"mayfly":["insect"],"meerkat":["mongoose"],"megafauna":["mammal"],"millipede":["myriapod"],"mink":["weasel"],"minnow":["fish"],"mole":["mammal"],"monarch butterfly":["butterfly"],"mongoose":["herpestid"],"monitor lizard":["lizard"],"monkey":["primate"],"monotreme":["mammal"],"moray eel":["eel"],"mosquito":["fly"],"moth":["insect"],"mountain goat":["goat"],"mouse":["rodent"],"mudpuppy":["salamander"],"mudskipper":["fish"],"mule":["horse"],"muntjac":["deer"],"musk ox":["ox"],"muskrat":["vole"],"mustelid":["mammal"],"myriapod":["arthropod"],"myxozoan":["cnidaria"],"narwhal":["whale"],"nautilus":["cephalopod"],"newt":["salamander"],"night monkey":["monkey"],"nightjar":["bird"],"nutria":["rodent"],"oarfish":["fish"],"ocean":["aquatic"],"ocean sunfish":["fish"],"octopus":["cephalopod"],"oilbird":["nightjar"],"okapi":["giraffe"],"olm":["salamander"],"opah":["fish"],"orb-weaver spider":["spider"],"orca":["dolphin"],"oryx":["antelope"],"otter":["mustelid"],"owl":["raptor"],"ox":["bovine"],"oyster":["mollusc"],"oystercatcher":["wader"],"pack rat":["rat"],"panda":["ursid"],"pangolin":["mammal"],"panther":["big cat"],"paper wasp":["wasp"],"parrot":["bird"],"parrotfish":["fish"],"pelican":["seabird"],"peregrine falcon":["falcon"],"petrel":["seabird"],"phoenix":["bird"],"pig":["boar"],"pigeon":["bird"],"pika":["rabbit"],"pike":["fish"],"pill bug":["woodlouse"],"pine marten":["marten"],"pinniped":["mammal"],"piranha":["fish"],"pistol shrimp":["shrimp"],"pitohui":["bird"],"platypus":["monotreme"],"polar bear":["bear"],"polecat":["mustelid"],"polypodium":["cnidaria"],"pond":["aquatic"],"pond skater":["water bug"],"porcupine":["rodent"],"primate":["mammal"],"proboscis monkey":["monkey"],"procyonid":["mammal"],"pronghorn":["antelope"],"pseudoscorpion":["arachnid"],"ptarmigan":["bird"],"pufferfish":["fish"],"puffin":["seabird"],"python":["snake"],"rabbit":["lagomorph"],"raccoon":["procyonid"],"raft spider":["spider"],"ram":["sheep"],"raptor":["bird"],"rat":["rodent"],"raven":["crow"],"ray":["fish"],"razorbill":["seabird"],"red panda":["mammal"],"red squirrel":["squirrel"],"rhino":["megafauna"],"ringed seal":["seal"],"river":["aquatic"],"roadrunner":["bird"],"robin":["songbird"],"rodent":["mammal"],"saiga":["antelope"],"salamander":["amphibian"],"salmon":["fish"],"salp":["tunicate"],"sand cat":["cat"],"sanderling":["wader"],"sandfish skink":["lizard"],"sawfish":["ray"],"scorpion":["arachnid"],"sea bass":["fish"],"sea cucumber":["echinoderm"],"sea krait":["snake"],"sea otter":["otter"],"sea slug":["slug"],"sea snake":["snake"],"sea turtle":["turtle"],"sea urchin":["urchin"],"seabird":["bird"],"seahorse":["fish"],"seal":["pinniped"],"serval":["felid"],"shark":["fish"],"sheep":["bovine"],"shieldbug":["insect"],"shoebill":["heron"],"shrew":["mammal"],"shrike":["songbird"],"shrimp":["crustacean"],"siren":["salamander"],"skunk":["mustelid"],"sloth":["xenarthran"],"slow loris":["primate"],"slow-worm":["lizard"],"slug":["mollusc"],"snail":["mollusc"],"snake":["reptile"],"snapping turtle":["turtle"],"snow bunting":["songbird"],"snow leopard":["leopard"],"snowy owl":["owl"],"songbird":["bird"],"sparrow":["songbird"],"sperm whale":["whale"],"spider":["arachnid"],"spitting spider":["spider"],"spoonbill":["heron"],"springbok":["antelope"],"springtail":["insect"],"squid":["cephalopod"],"squirrel":["rodent"],"stag beetle":["beetle"],"starfish":["echinoderm"],"stoat":["weasel"],"stork":["bird"],"strangler fig":["fig"],"sturgeon":["fish"],"suid":["mammal"],"sunbittern":["heron"],"swan":["duck"],"swift":["bird"],"swift fox":["fox"],"swiftlet":["swift"],"swordfish":["fish"],"taipan":["snake"],"tapir":["mammal"],"tarantula":["spider"],"tarantula hawk":["wasp"],"tarsier":["primate"],"tasmanian devil":["marsupial"],"teal":["duck"],"termite":["insect"],"tern":["seabird"],"tetra":["fish"],"thorny devil":["lizard"],"thrush":["songbird"],"tick":["arachnid"],"toad":["frog"],"tortoise":["turtle"],"toucan":["bird"],"trapdoor spider":["spider"],"trout":["fish"],"tunicate":["aquatic"],"turtle":["reptile"],"urchin":["echinoderm"],"ursid":["mammal"],"vampire bat":["bat"],"vampire squid":["squid"],"velvet worm":["worm"],"vervet monkey":["monkey"],"viper":["snake"],"vole":["rodent"],"vulture":["raptor"],"wader":["bird"],"wallcreeper":["songbird"],"walrus":["pinniped"],"wasp":["insect"],"water bug":["insect"],"water scorpion":["water bug"],"water vole":["vole"],"waterfowl":["bird"],"weasel":["mustelid"],"weaver bird":["songbird"],"whale":["cetacean"],"whale shark":["shark"],"whip spider":["arachnid"],"widow spider":["spider"],"wild dog":["dog"],"wolf":["canid"],"wolf spider":["spider"],"wolverine":["weasel"],"woodcock":["wader"],"woodlouse":["crustacean"],"woodpecker":["bird"],"worm":["annelid"],"wrasse":["fish"],"wren":["songbird"],"xenarthran":["mammal"],"yak":["ox"],"yeti":["ape"],"zebra":["horse"]};
  const NAMES = {"adder":"Adder","algae":"Algae","alligator":"Alligator","amphibian":"Amphibian","anaconda":"Anaconda","anemone":"Anemone","anhinga":"Anhinga","annelid":"Annelid","ant":"Ant","antelope":"Antelope","antlion":"Antlion","ants":"Ants","ape":"Ape","aquatic":"Aquatic","arachnid":"Arachnid","archerfish":"Archerfish","arctic fox":"Arctic Fox","arctic tern":"Arctic Tern","armadillo":"Armadillo","arthropod":"Arthropod","assassin bug":"Assassin Bug","axolotl":"Axolotl","aye-aye":"Aye-aye","badger":"Badger","bark beetle":"Bark Beetle","barnacle":"Barnacle","barracuda":"Barracuda","bat":"Bat","bear":"Bear","beaver":"Beaver","bee":"Bee","beetle":"Beetle","beluga":"Beluga","big cat":"Big Cat","binturong":"Binturong","bird":"Bird","bison":"Bison","bittern":"Bittern","blister beetle":"Blister Beetle","blobfish":"Blobfish","blue-ringed octopus":"Blue-ringed Octopus","boar":"Boar","bog turtle":"Bog Turtle","bolas spider":"Bolas Spider","bombardier beetle":"Bombardier Beetle","bovine":"Bovine","box turtle":"Box Turtle","buffalo":"Buffalo","bug":"Bug","bullet ant":"Bullet Ant","bumblebee":"Bumblebee","burrow":"Burrow","burrowing owl":"Burrowing Owl","bushmaster":"Bushmaster","butterfly":"Butterfly","cactus":"Cactus","caiman":"Caiman","camel":"Camel","cane toad":"Cane Toad","canid":"Canid","cape buffalo":"Cape Buffalo","capybara":"Capybara","caribou":"Caribou","carp":"Carp","carrion beetle":"Carrion Beetle","carrion fly":"Carrion Fly","cassowary":"Cassowary","cat":"Cat","caterpillar":"Caterpillar","catfish":"Catfish","cave":"Cave","cave cricket":"Cave Cricket","cavefish":"Cavefish","centipede":"Centipede","cephalopod":"Cephalopod","cervid":"Cervid","cetacean":"Cetacean","chameleon":"Chameleon","chamois":"Chamois","cheetah":"Cheetah","chipmunk":"Chipmunk","chough":"Chough","cicada":"Cicada","civet":"Civet","clam":"Clam","clownfish":"Clownfish","cnidaria":"Cnidaria","coast":"Coast","coastal":"Coastal","cobra":"Cobra","coelacanth":"Coelacanth","conch":"Conch","condor":"Condor","cone snail":"Cone Snail","coral":"Coral","coral reef":"Coral Reef","cormorant":"Cormorant","corvid":"Corvid","cottonmouth":"Cottonmouth","cow":"Cow","crab":"Crab","crane":"Crane","crayfish":"Crayfish","cricket":"Cricket","crocodile":"Crocodile","crossbill":"Crossbill","crow":"Crow","crustacean":"Crustacean","cuttlefish":"Cuttlefish","deer":"Deer","desert":"Desert","desman":"Desman","devil":"Devil","dhole":"Dhole","diving bell spider":"Diving Bell Spider","dog":"Dog","dolphin":"Dolphin","donkey":"Donkey","dormouse":"Dormouse","dragon":"Dragon","dragon-turtle":"Dragon-Turtle","dragonfly":"Dragonfly","duck":"Duck","dung beetle":"Dung Beetle","eagle":"Eagle","eagle owl":"Eagle Owl","earthworm":"Earthworm","ecclesia":"Ecclesia","echidna":"Echidna","echinoderm":"Echinoderm","eel":"Eel","electric catfish":"Electric Catfish","electric eel":"Electric Eel","elemental":"Elemental","elephant":"Elephant","elephantnose fish":"Elephantnose Fish","elk":"Elk","equid":"Equid","erinaceid":"Erinaceid","falcon":"Falcon","felid":"Felid","fennec fox":"Fennec Fox","fiddler crab":"Fiddler Crab","field":"Field","fiend":"Fiend","fig":"Fig","finch":"Finch","fire ant":"Fire Ant","firefly":"Firefly","fish":"Fish","fishing cat":"Fishing Cat","flatworm":"Flatworm","flora":"Flora","flower":"Flower","fly":"Fly","forest":"Forest","fossil":"Fossil","fox":"Fox","frilled lizard":"Frilled Lizard","frog":"Frog","frost":"Frost","fruit bat":"Fruit Bat","fulmar":"Fulmar","fungi":"Fungi","fungus gnat":"Fungus Gnat","gannet":"Gannet","gar":"Gar","gaur":"Gaur","gecko":"Gecko","giant clam":"Giant Clam","giant tube worm":"Giant Tube Worm","gibbon":"Gibbon","gila monster":"Gila Monster","giraffe":"Giraffe","glass frog":"Glass Frog","glow-worm":"Glow-worm","glowworm":"Glowworm","glyptodon":"Glyptodon","gnat":"Gnat","goat":"Goat","goblin shark":"Goblin Shark","godwit":"Godwit","goose":"Goose","gorilla":"Gorilla","grass snake":"Grass Snake","great horned owl":"Great Horned Owl","great skua":"Great Skua","grebe":"Grebe","greenland shark":"Greenland Shark","grey seal":"Grey Seal","grub":"Grub","gull":"Gull","guppy":"Guppy","hagfish":"Hagfish","hammerhead shark":"Hammerhead Shark","hamster":"Hamster","harbor seal":"Harbor Seal","hare":"Hare","harp seal":"Harp Seal","harpy eagle":"Harpy Eagle","harrier":"Harrier","hawk":"Hawk","hedgehog":"Hedgehog","hellbender":"Hellbender","hercules beetle":"Hercules Beetle","herd":"Herd","hermit crab":"Hermit Crab","heron":"Heron","herpestid":"Herpestid","hoatzin":"Hoatzin","honey badger":"Honey Badger","honey bee":"Honey Bee","hooded pitohui":"Hooded Pitohui","hoopoe":"Hoopoe","horned lizard":"Horned Lizard","hornet":"Hornet","horse":"Horse","horseshoe crab":"Horseshoe Crab","howler monkey":"Howler Monkey","hummingbird":"Hummingbird","humpback whale":"Humpback Whale","huntsman spider":"Huntsman Spider","hyaenid":"Hyaenid","hyena":"Hyena","ibex":"Ibex","icefish":"Icefish","imp":"Imp","insect":"Insect","isopod":"Isopod","jackal":"Jackal","jaguar":"Jaguar","jay":"Jay","jellyfish":"Jellyfish","jerboa":"Jerboa","jungle":"Jungle","kakapo":"Kakapo","kestrel":"Kestrel","king":"King","kingfisher":"Kingfisher","kinkajou":"Kinkajou","kite":"Kite","kittiwake":"Kittiwake","komodo dragon":"Komodo Dragon","krill":"Krill","ladybird":"Ladybird","lagomorph":"Lagomorph","lammergeier":"Lammergeier","lamprey":"Lamprey","langur":"Langur","leader":"Leader","leafcutter ant":"Leafcutter Ant","leafy sea dragon":"Leafy Sea Dragon","leech":"Leech","lemming":"Lemming","leopard":"Leopard","leopard seal":"Leopard Seal","leopard slug":"Leopard Slug","leviathan":"Leviathan","limpet":"Limpet","lion":"Lion","lionfish":"Lionfish","lizard":"Lizard","lobster":"Lobster","lovebird":"Lovebird","lungfish":"Lungfish","lynx":"Lynx","lyrebird":"Lyrebird","macaque":"Macaque","maggot":"Maggot","magpie":"Magpie","mallard":"Mallard","mammal":"Mammal","mammoth":"Mammoth","manatee":"Manatee","mandrill":"Mandrill","mangrove":"Mangrove","manta ray":"Manta Ray","mantis shrimp":"Mantis Shrimp","margay":"Margay","marine iguana":"Marine Iguana","marmot":"Marmot","marsupial":"Marsupial","marten":"Marten","matamata turtle":"Matamata Turtle","mayfly":"Mayfly","meadow":"Meadow","meerkat":"Meerkat","megafauna":"Megafauna","millipede":"Millipede","mink":"Mink","minnow":"Minnow","misc":"Misc","mole":"Mole","mollusc":"Mollusc","monarch butterfly":"Monarch Butterfly","mongoose":"Mongoose","monitor lizard":"Monitor Lizard","monkey":"Monkey","monotreme":"Monotreme","moray eel":"Moray Eel","mosquito":"Mosquito","moth":"Moth","mountain":"Mountain","mountain goat":"Mountain Goat","mouse":"Mouse","mudpuppy":"Mudpuppy","mudskipper":"Mudskipper","mule":"Mule","muntjac":"Muntjac","mushroom":"Mushroom","musk ox":"Musk Ox","muskrat":"Muskrat","mustelid":"Mustelid","myriapod":"Myriapod","mythic":"Mythic","myxozoan":"Myxozoan","narwhal":"Narwhal","nautilus":"Nautilus","newt":"Newt","night":"Night","night monkey":"Night Monkey","nightjar":"Nightjar","nutria":"Nutria","oarfish":"Oarfish","ocean":"Ocean","ocean sunfish":"Ocean Sunfish","octopus":"Octopus","oilbird":"Oilbird","okapi":"Okapi","olm":"Olm","opah":"Opah","orb-weaver spider":"Orb-weaver Spider","orca":"Orca","oryx":"Oryx","otter":"Otter","owl":"Owl","ox":"Ox","oyster":"Oyster","oystercatcher":"Oystercatcher","pack rat":"Pack Rat","panda":"Panda","pangolin":"Pangolin","panther":"Panther","paper wasp":"Paper Wasp","parrot":"Parrot","parrotfish":"Parrotfish","pelican":"Pelican","peregrine falcon":"Peregrine Falcon","petrel":"Petrel","phoenix":"Phoenix","pig":"Pig","pigeon":"Pigeon","pika":"Pika","pike":"Pike","pill bug":"Pill Bug","pine marten":"Pine Marten","pinniped":"Pinniped","piranha":"Piranha","pistol shrimp":"Pistol Shrimp","pitohui":"Pitohui","plant":"Plant","platform":"Platform","platypus":"Platypus","polar bear":"Polar Bear","polecat":"Polecat","polypodium":"Polypodium","pond":"Pond","pond skater":"Pond Skater","porcupine":"Porcupine","predator":"Predator","primate":"Primate","proboscis monkey":"Proboscis Monkey","procyonid":"Procyonid","pronghorn":"Pronghorn","pseudoscorpion":"Pseudoscorpion","ptarmigan":"Ptarmigan","pufferfish":"Pufferfish","puffin":"Puffin","python":"Python","rabbit":"Rabbit","raccoon":"Raccoon","raft spider":"Raft Spider","rainforest":"Rainforest","ram":"Ram","raptor":"Raptor","rat":"Rat","raven":"Raven","ray":"Ray","razorbill":"Razorbill","red panda":"Red Panda","red squirrel":"Red Squirrel","reptile":"Reptile","rhino":"Rhino","ringed seal":"Ringed Seal","river":"River","roadrunner":"Roadrunner","robin":"Robin","rodent":"Rodent","saiga":"Saiga","salamander":"Salamander","salmon":"Salmon","salp":"Salp","sand cat":"Sand Cat","sanderling":"Sanderling","sandfish skink":"Sandfish Skink","savanna":"Savanna","sawfish":"Sawfish","scorpion":"Scorpion","sea bass":"Sea Bass","sea cucumber":"Sea Cucumber","sea krait":"Sea Krait","sea otter":"Sea Otter","sea slug":"Sea Slug","sea snake":"Sea Snake","sea turtle":"Sea Turtle","sea urchin":"Sea Urchin","seabird":"Seabird","seahorse":"Seahorse","seal":"Seal","serval":"Serval","shadow":"Shadow","shark":"Shark","sheep":"Sheep","shellfish":"Shellfish","shieldbug":"Shieldbug","shoebill":"Shoebill","shrew":"Shrew","shrike":"Shrike","shrimp":"Shrimp","siren":"Siren","skunk":"Skunk","sloth":"Sloth","slow loris":"Slow Loris","slow-worm":"Slow-worm","slug":"Slug","snail":"Snail","snake":"Snake","snapping turtle":"Snapping Turtle","snow bunting":"Snow Bunting","snow leopard":"Snow Leopard","snowy owl":"Snowy Owl","songbird":"Songbird","sparrow":"Sparrow","sperm whale":"Sperm Whale","spider":"Spider","spitting spider":"Spitting Spider","spoonbill":"Spoonbill","springbok":"Springbok","springtail":"Springtail","squid":"Squid","squirrel":"Squirrel","stag beetle":"Stag Beetle","starfish":"Starfish","stoat":"Stoat","stork":"Stork","strangler fig":"Strangler Fig","structure":"Structure","sturgeon":"Sturgeon","suid":"Suid","sunbittern":"Sunbittern","swamp":"Swamp","swan":"Swan","swift":"Swift","swift fox":"Swift Fox","swiftlet":"Swiftlet","swordfish":"Swordfish","taiga":"Taiga","taipan":"Taipan","tapir":"Tapir","tarantula":"Tarantula","tarantula hawk":"Tarantula Hawk","tardigrade":"Tardigrade","tarsier":"Tarsier","tasmanian devil":"Tasmanian Devil","teal":"Teal","termite":"Termite","tern":"Tern","tetra":"Tetra","thorny devil":"Thorny Devil","thrush":"Thrush","tick":"Tick","toad":"Toad","tortoise":"Tortoise","toucan":"Toucan","trapdoor spider":"Trapdoor Spider","traveller":"Traveller","tree":"Tree","trout":"Trout","tundra":"Tundra","tunicate":"Tunicate","turtle":"Turtle","undead":"Undead","urchin":"Urchin","ursid":"Ursid","vampire bat":"Vampire Bat","vampire squid":"Vampire Squid","velvet worm":"Velvet Worm","vervet monkey":"Vervet Monkey","village":"Village","vine":"Vine","viper":"Viper","volcanic":"Volcanic","vole":"Vole","vulture":"Vulture","wader":"Wader","wallcreeper":"Wallcreeper","walrus":"Walrus","wasp":"Wasp","water bug":"Water Bug","water scorpion":"Water Scorpion","water vole":"Water Vole","waterfowl":"Waterfowl","weasel":"Weasel","weaver bird":"Weaver Bird","whale":"Whale","whale shark":"Whale Shark","whip spider":"Whip Spider","widow spider":"Widow Spider","wild dog":"Wild Dog","wolf":"Wolf","wolf spider":"Wolf Spider","wolverine":"Wolverine","woodcock":"Woodcock","woodlouse":"Woodlouse","woodpecker":"Woodpecker","worm":"Worm","wrasse":"Wrasse","wren":"Wren","xenarthran":"Xenarthran","yak":"Yak","yeti":"Yeti","zebra":"Zebra"};
  if(!NAMES.fungi) NAMES.fungi = 'Fungi';
  [['tree', 'Tree'], ['fruit', 'Fruit'], ['flower', 'Flower'], ['vine', 'Vine'], ['mushroom', 'Mushroom']].forEach(([k, n])=>{ if(!NAMES[k]) NAMES[k] = n; if(!PARENTS[k]) PARENTS[k] = ['flora']; });
  if(!PARENTS.fungi) PARENTS.fungi = ['flora']; if(!PARENTS.plant) PARENTS.plant = ['flora'];
  const ALIAS = {cnidarian:'cnidaria', feline:'felid', mollusk:'mollusc', ants:'ant', rodentia:'rodent'  };
  NAMES.rodent = 'Rodentia';
  const SPECIES_PHYLUM = {
    Canid:'Beast', Felid:'Beast', Bovine:'Beast', Mustelid:'Beast', Ursid:'Beast', Rodent:'Beast', Lagomorph:'Beast', Cervid:'Beast', Suid:'Beast',
    Equid:'Beast', Primate:'Beast', Procyonid:'Beast', Bat:'Beast', Xenarthran:'Beast', Erinaceid:'Beast', Herpestid:'Beast', Megafauna:'Beast', Hyaenid:'Beast',
    Cetacean:'Beast', Pinniped:'Beast', Mammal:'Beast',
    Bird:'Bird', Insect:'Arthropod', Arachnid:'Arthropod', Crustacean:'Arthropod', Myriapod:'Arthropod', Reptile:'Scaled', Dragon:'Scaled', Amphibian:'Scaled',
    Fish:'Fish', Cephalopod:'Cephalopod', Cnidaria:'Cnidaria', Echinoderm:'Echinoderm', Annelid:'Crawler', Mollusc:'Crawler', Elemental:'Elemental',
    Plant:'Flora', Fungi:'Flora'  };
  const PHYLUM_ICON = {Beast:'🐾', Bird:'🪶', Arthropod:'🐜', Scaled:'🦎', Fish:'🐟', Cephalopod:'🐙', Cnidaria:'🪼', Echinoderm:'⭐', Crawler:'🐌', Elemental:'🔥', Flora:'🌿', Fungi:'🍄'  };
  const HABITATS = ['Aquatic', 'River', 'Ocean', 'Pond', 'Coral Reef', 'Coastal', 'Mangrove', 'Swamp', 'Desert', 'Frost', 'Rainforest', 'Savanna', 'Tundra',
    'Mountain', 'Volcanic', 'Taiga', 'Cave', 'Forest', 'Field', 'Village'];
  function key(t){ if(t == null) return ''; const k = String(t).trim().toLowerCase(); return ALIAS[k] || k; }
  function name(t){ const k = key(t); return NAMES[k] || (t == null ? '' : String(t)); }
  const ancMemo = new Map();
  function ancestors(t){
    const k = key(t); if(!k) return new Set(); let s = ancMemo.get(k); if(s) return s;
    s = new Set([k]); const stack = [k];
    while(stack.length){ const x = stack.pop(); (PARENTS[x] || []).forEach(p=>{ if(!s.has(p)){ s.add(p); stack.push(p); } }); }
    ancMemo.set(k, s); return s;
  }
  function isChangeling(d){ return !!(d && ((d.effects && d.effects.changeling) || d.subtype === 'changeling')); }
  function isShapeshifter(d){ return !!(d && d.effects && d.effects.shapeshifter); }
  function isStructureDef(d){ return !!(d && (((d.archetypes || []).some(t=> key(t) === 'structure')) || d.subtype === 'structure' || d.type === 'Structure' || d.cardType === 'structure')); }
  function ownTypes(d){ return ((d && d.archetypes) || []).map(key).filter(Boolean); }
  const isMemo = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function typeSet(d){
    if(!d) return new Set();
    const sig = ((d.archetypes || []).join('|')) + '#' + ((d.species || []).join('|')) + '#' + (d.animal || '');
    if(isMemo){ const m = isMemo.get(d); if(m && m.sig === sig) return m.set; }
    const out = new Set();
    (d.archetypes || []).concat(d.species || [], d.animal ? [d.animal] : []).forEach(t=> ancestors(t).forEach(x=> out.add(x)));
    if(isMemo) isMemo.set(d, {sig, set: out});
    return out;
  }
  function isA(d, T){ if(!d || T == null || T === '') return false; if(isChangeling(d)) return true; if(isShapeshifter(d) && key(T) === 'structure') return true; return typeSet(d).has(key(T)); }
  function isAny(d, list){ if(!d) return false; const l = Array.isArray(list) ? list : (list instanceof Set ? [...list] : [list]); if(!l.length) return false;
    if(isChangeling(d)) return true; const s = typeSet(d); return l.some(T=> s.has(key(T)) || (key(T) === 'structure' && isShapeshifter(d))); }
  function shares(a, b){
    if(!a || !b) return false;
    if(isChangeling(a) || isChangeling(b)) return true;
    if((isShapeshifter(a) && isStructureDef(b)) || (isShapeshifter(b) && isStructureDef(a))) return true;
    const sa = typeSet(a), sb = typeSet(b);
    return ownTypes(a).some(t=> sb.has(t)) || ownTypes(b).some(t=> sa.has(t));
  }
  function sharedTypes(a, b){ if(!a || !b) return []; if(isChangeling(b)) return ownTypes(a); const sb = typeSet(b); return ownTypes(a).filter(t=> sb.has(t)); }
  function phylumOf(sp){ const k = key(sp); const n = NAMES[k] || sp; return SPECIES_PHYLUM[n] || n; }
  function phylaOf(d){ return [...new Set(((d && d.species) || []).map(phylumOf))]; }
  function isHabitat(T){ const k = key(T); return HABITATS.some(h=> key(h) === k); }
  function typeNames(d){ return [...typeSet(d)].map(k=> NAMES[k] || k); }
  function parentNodes(){ const s = new Set(); Object.values(PARENTS).forEach(ps=> ps.forEach(p=> s.add(p))); return [...s].map(k=> NAMES[k] || k).sort(); }
  const api = {PARENTS, NAMES, ALIAS, SPECIES_PHYLUM, PHYLUM_ICON, HABITATS, key, name, ancestors, isChangeling, isShapeshifter  , isStructureDef  , ownTypes, typeSet, isA, isAny, shares,
    sharedTypes, phylumOf, phylaOf, isHabitat, typeNames, parentNodes};
  if(typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BramblewoodTaxonomy = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
const CARD_DEFS_GLOBAL = (typeof __CARD_DEFS__ !== 'undefined') ? __CARD_DEFS__ : null;
const TAXONOMY = (typeof BramblewoodTaxonomy !== 'undefined' && BramblewoodTaxonomy) || (()=>{ try{ return typeof require === 'function' ? require('./bramblewood-taxonomy.js') : null; }catch(e){ return null; } })();
const SKILL_DELIVERY = (typeof __SKILL_DELIVERY__ !== 'undefined' && __SKILL_DELIVERY__) || (()=>{ try{ return typeof require === 'function' ? require('./canonical/skill-delivery.json') : null; }catch(e){ return null; } })() || {delivery:{}, swing:[], rides:{}, against:{}};
const SKILL_PARAMS_LIB = (typeof BramblewoodSkillParams !== 'undefined' && BramblewoodSkillParams) || (()=>{ try{ return typeof require === 'function' ? require('./bramblewood-skillparams.js') : null; }catch(e){ return null; } })();
function skillDeliveryOf(key){ const D = SKILL_DELIVERY.delivery || {}; if(D[key]) return D[key]; const a = SKILL_PARAMS_LIB && SKILL_PARAMS_LIB.aliasOf(key); if(a && D[a[0]]) return D[a[0]]; const r = SKILL_PARAMS_LIB && SKILL_PARAMS_LIB.rootOf ? SKILL_PARAMS_LIB.rootOf(key) : null; return (r && D[r]) || 'none'; }
function sapHealOf(e, dmg){ const v = e && e.sap; return (typeof v === 'number' && v > 0) ? Math.round(v) : dmg; }
function skillRidesOn(key){ return (SKILL_DELIVERY.rides || {})[key] || null; }
function rangedSwingOf(e){ return !!e && (SKILL_DELIVERY.swing || []).some(k=> !!e[k] && !(Number(e[k]) < 0)); }
function txChangeling(d){ return !!(d && ((d.effects && d.effects.changeling) || d.subtype === 'changeling')); }
function txIsA(d, T){ if(!d || T == null || T === '') return false; if(TAXONOMY) return TAXONOMY.isA(d, T); return txChangeling(d) || (d.archetypes || []).includes(T) || (d.species || []).includes(T); }
function txIsAny(d, list){ const l = list instanceof Set ? [...list] : (Array.isArray(list) ? list : [list]); return l.some(T=> txIsA(d, T)); }
function txShares(a, b){ if(!a || !b) return false; if(TAXONOMY) return TAXONOMY.shares(a, b); if(txChangeling(a) || txChangeling(b)) return true; const t = b.archetypes || []; return (a.archetypes || []).some(x=> t.includes(x)); }
const SK2_DEFAULTS = Object.freeze({
  harvestChance: 0.5, harvestLumber: 1,
  scavengeN: 1, scavengeEvery: 3, scavengeLumber: 1, scavengeRange: 1,
  salvageN: 1, salvageEvery: 3, salvageStone: 1, salvageRange: 1,
  repairN: 2, repairBrambleRate: 0.5, repairRange: 1,
  foragingN: 1, foragingBerries: 3, foragingGather: 1, berryHeal: 3,
  millingN: 1, millingAttacks: true,
  quarryN: 1, quarryLumber: 1,
  smelterN: 1, smelterLumber: 2, smelterStone: 2, smelterMetal: 1,
  forgeAtk: 1, forgeHp: 0,
  pickpocketN: 1, sabotageN: 1, arsonN: 1,
  fortifyAtk: 0, fortifyHp: 6, fortifyEvery: 0, fortifyFrom: 'thornwood-palisade', fortifyEffects: {},
});
const SELFISH_BURROWERS = ['Rodent', 'Hedgehog', 'Rabbit', 'Mole', 'Worm', 'Badger'];
const SELFISH_TIDE_TYPES = ['Aquatic', 'Coastal', 'Mangrove', 'Crab', 'Lobster', 'Shrimp', 'Barnacle', 'Pinniped', 'Sea Turtle', 'Snapping Turtle', 'Crocodile',
  'Otter', 'Beaver', 'Water Vole', 'Muskrat', 'Platypus'];
const SELFISH_RAGE_TYPES = ['Suid', 'Ursid', 'Wolverine', 'Honey Badger', 'Tasmanian Devil', 'Wolf', 'Hyaenid', 'Big Cat'];
const SELFISH_SIEGE_TYPES = ['Beaver', 'Termite', 'Badger', 'Mole', 'Structure', 'Elephant', 'Rhino', 'Ox', 'Equid'];
const SELFISH_SKY_TYPES = ['Bird', 'Bat', 'Butterfly', 'Moth', 'Bee', 'Wasp', 'Fly', 'Mayfly'];
const SELFISH_BOONS = Object.freeze({
  blindFury:    {icon:'🦇', theme:{types:['Cave']}, who:'all'},
  hiveChorus:   {icon:'🐜', theme:{types:['Insect']}, who:{skills:['swarm']}},
  risingTide:   {icon:'🌊', theme:{types:SELFISH_TIDE_TYPES}, who:{skills:['tide']}},
  secondBurrow: {icon:'🕳️', theme:{types:SELFISH_BURROWERS}, who:'theme'},
  wildRage:     {icon:'🐗', theme:{types:SELFISH_RAGE_TYPES}, who:{skills:['rage']}},
  snowVeil:     {icon:'🌨️', theme:{types:['Tundra', 'Taiga', 'Frost']}, who:{skills:['evasive']}},
  sandVeil:     {icon:'🏜️', theme:{types:['Desert']}, who:'theme'},
  restlessDead: {icon:'💀', theme:{types:['Undead']}, who:{skills:['undead']}  },
  emberBorn:    {icon:'🌋', theme:{types:['Volcanic']}, who:'theme', grant:{immune:['heat']}},
  siegeTrain:   {icon:'🏰', theme:{types:SELFISH_SIEGE_TYPES}, who:{skills:['siege']}, double:['siege']},
  venomGlands:  {icon:'🐍', theme:{types:['Reptile']}, who:{skills:['poison']}, double:['poison']},
  skyAmbush:    {icon:'🦅', theme:{types:SELFISH_SKY_TYPES}, who:{skills:['flying']}, grant:{quick:true}},
});
function selfishBoonThemeOf(def, b){ if(!def || !b) return false; const t = b.theme || {}, e = def.effects || {};
  return ((t.types || []).length && txIsAny(def, t.types)) || (t.skills || []).some(k=> !!e[k]); }
function selfishBoonWho(def, b){ if(!def || !b) return false; if(b.who === 'all') return true; if(b.who === 'theme') return selfishBoonThemeOf(def, b);
  const e = def.effects || {}; return ((b.who && b.who.skills) || []).some(k=> !!e[k]); }
function selfishBoonCount(defs, counts, id){ const b = SELFISH_BOONS[id]; if(!b) return null; let have = 0, total = 0;
  Object.keys(counts || {}).forEach(k=>{ const n = Math.max(0, Number(counts[k]) || 0); total += n; if(selfishBoonThemeOf(defs && defs[k], b)) have += n; });
  const need = Math.max(1, Math.ceil(total / 2)); return {id, have, total, need, on: total > 0 && have >= need}; }
const FIELD_KINDS = Object.freeze({
  beaverLumber:  {side:'both', on:'spawn', from:'played', match:{family:['Beaver']}, lumber:1},
  stormFlyers:   {side:'both', on:'round', when:'storm', match:{keyword:['flying']}, dmg:1, dmgType:'shock'},
  tideSwimmers:  {side:'both', on:'aura', when:'tide', match:{family:['Aquatic']}, speed:1},
  emberKin:      {side:'both', on:'aura', match:{biome:['Volcanic']}, atk:1},
  thickFur:      {side:'both', on:'spawn', match:{biome:['Tundra', 'Taiga', 'Frost']}, hp:2},
  desertHardy:   {side:'both', on:'round', when:'heat', match:{biome:['Desert']}, heal:1},
  caveArmor:     {side:'both', on:'aura', match:{biome:['Cave']}, armor:1},
  tunnelers:     {side:'both', on:'spawn', match:{family:SELFISH_BURROWERS}, atk:1, hp:1},
  frogChorus:    {side:'both', on:'round', when:'rain', match:{family:['Amphibian']}, heal:1},
  crabShell:     {side:'both', on:'aura', when:'ebb', match:{family:['Crab']}, armor:1},
  seabirdGust:   {side:'both', on:'aura', when:'wind', match:{family:['Seabird']}, atk:1},
  wolfMoon:      {side:'both', on:'aura', when:'night', match:{family:['Wolf']}, atk:1},
  tarStuck:      {side:'both', on:'spawn', match:{not:{keyword:['flying']}}, wait:1},
  rustRain:      {side:'both', on:'hit', as:'target', when:'rain', match:{keyword:['armor']}, dmg:1},
  kelpCover:     {side:'both', on:'hit', as:'target', when:'tide', match:{family:['Fish', 'Cephalopod']}, dmg:-1},
  nightFangs:    {side:'both', on:'hit', when:'night', match:{family:['Snake', 'Spider']}, dmg:1},
  meadowDash:    {side:'both', on:'spawn', match:{family:['Rabbit']}, grant:{quick:true}},
  homeArmor:     {side:'home', on:'aura', match:{}, armor:1},
  awayWet:       {side:'away', on:'spawn', match:{}, status:{wet:1}},
  homeGuardians: {side:'home', on:'aura', match:{keyword:['guardian']}, armor:1},
  homeHardy:     {side:'home', on:'spawn', match:{}, hp:1},
  homeNightRaid: {side:'home', on:'hit', when:'night', match:{}, dmg:1},
  homeTithe:     {side:'home', on:'round', every:3, match:{}, lumber:1},
  awayChill:     {side:'away', on:'spawn', match:{}, wait:1},
  homeMend:      {side:'home', on:'round', match:{}, heal:1},
  homeWalls:     {side:'home', on:'spawn', match:{structure:true}, hp:4},
  homeRaptors:   {side:'home', on:'aura', match:{keyword:['flying']}, atk:1},
  awayUndertow:  {side:'away', on:'hit', as:'target', when:'tide', match:{}, dmg:1},
  homeReef:      {side:'home', on:'aura', when:'tide', match:{family:['Aquatic']}, atk:1},
});
const FIELD_KIND_HOOKS = ['spawn', 'round', 'hit', 'aura'];
function fieldKindEntries(list){ const out = [];
  (Array.isArray(list) ? list : list ? [list] : []).forEach((x, i)=>{
    const id = typeof x === 'string' ? x : (x && x.id) || ('fieldKind' + i), base = FIELD_KINDS[id] || null;
    if(typeof x === 'string' ? !base : !(x && typeof x === 'object')) return;
    const e = Object.assign({}, base || {}, typeof x === 'object' ? x : {}); if(!FIELD_KIND_HOOKS.includes(e.on)) return;
    out.push(Object.freeze(Object.assign(e, {id, side: ['home', 'away'].includes(e.side) ? e.side : 'both', match: e.match || {}, ix: out.length}))); });
  return out; }
function fieldKindMatch(def, m){ if(!def) return false; m = m || {}; const e = def.effects || {}, any = (l, f)=> !(l || []).length || l.some(f);
  if(!any(m.family, t=> txIsA(def, t)) || !any(m.biome, t=> txIsA(def, t)) || !any(m.keyword, k=> !!e[k])) return false;
  if(m.structure != null && !!((def.archetypes || []).includes('Structure') || def.type === 'Structure' || def.cardType === 'structure') !== !!m.structure) return false;
  return !(m.not && Object.keys(m.not).length && fieldKindMatch(def, m.not)); }
function fieldKindCanHold(e, rules, defs){ const k = String((e && e.when) || ''), r = rules || {}; if(!k || k[0] === '!') return true;
  const has = f=> (defs || []).some(d=> d && f(d.effects || {}, (d.field && d.field.id) || null)), tide = !!(r.tide || r.highTide || has(x=> x.moonpull || x.tsunami));
  const v = k === 'storm' ? !!r.thunderstorm : k === 'night' ? !r.crushingDepths && !['day', 'off'].includes(r.phase || 'day')
    : k === 'wind' ? !!(r.wind || r.sandstorm || r.glassStorm || r.tunnelWind) : k === 'tide' ? !!(r.permaTide || r.rapids) || tide : k === 'ebb' ? !(r.permaTide || r.rapids) && tide
    : k === 'rain' ? r.field === 'rain' || has((x, f)=> x.rainmaker || f === 'rain') : k === 'heat' ? r.field === 'heatwave' || has((x, f)=> f === 'heatwave') : true;
  return v; }
const BOSS_GIMMICKS = Object.freeze({
  coldSnap:     {icon:'❄️', every:3, node:'0-4'},
  thistlePrick: {icon:'🌾', every:3, dmg:1, node:'1-5'},
  shellUp:      {icon:'🐢', hits:2, shield:3, node:'2-5'},
  gannetDive:   {icon:'🪶', every:3, dmg:3, node:'3-7'},
  undertow:     {icon:'🌀', every:2, node:'4-5'},
  snapBack:     {icon:'🐊', every:1, dmg:6, node:'5-7'},
  hareNap:      {icon:'💤', every:5, node:'1-A-5'},
  lodgeMend:    {icon:'🦫', every:2, heal:4, node:'2-A-7'},
  inkCloud:     {icon:'🐙', every:3, count:1, both:true, node:'2-B-4'},
  rootGrip:     {icon:'🌿', every:4, both:true, node:'5-A-4'},
  crackingBark: {icon:'🌳', every:3, frac:1/2, node:'0-B-4'},
});
function otherId(id){ return id===1?2:1; }
function quickNowOf(c, e, combatNo){ return !!((((e && e.quick) || (c && (c._hasteQuick || c.hastened > 0))) && !(c && c.diveAloft != null)) || (c && c._windQuick === combatNo && combatNo > 0)); }
function mulberry32(seed){
  return function(){
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(arr, rnd){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){ const j = Math.floor(rnd()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}
function buildDeckIdsFrom(cardCounts, rnd){
  let ids = [];
  Object.entries(cardCounts).forEach(([id,n])=>{ for(let i=0;i<n;i++) ids.push(id); });
  return shuffle(ids, rnd);
}
const AI_LEVEL_MAX = 2;
const AI_LEVEL_SIM = 3;
function aiLevelOf(n){ if(Number(n) === AI_LEVEL_SIM) return AI_LEVEL_SIM; const k = Math.round(Number(n)) || 0; return Math.max(0, Math.min(AI_LEVEL_MAX, k)); }
const HQ_MAX_HP = 100;
const SUDDEN_DEATH_ROUND = 20;
const SUDDEN_DEATH_CASTLE_ROUND = 25;
const DRAW_ROUND_CAP = 100;
const STALL_ROUNDS_FOR_DRAW = 2;
const STALL_DRAW_FROM_ROUND = SUDDEN_DEATH_CASTLE_ROUND;
function boardSignature(players){
  return [1,2].map(pid=>{ const pl = players[pid];
    return pl.hq.hp + ':' + ['left','center','right'].map(s=> pl.row[s].map(c=> (c.gap?'_':c.defId+'/'+c.hp+'/'+c.atk+'/'+(c.wait||0))).join(',')).join('|');
  }).join('#');
}
function noActionsLeft(players){ return [1,2].every(pid=> !players[pid].hand.length && !players[pid].deck.length); }
function statKey(side, defId){ return side+'|'+defId; }
function ensureStat(stats, side, defId){
  const k = statKey(side, defId);
  if(!stats[k]) stats[k] = {
    side, defId, drawn:0, played:0, dealt:0, taken:0, faceDamage:0,
    kills:0, deaths:0, lumberGenerated:0, graceGenerated:0, devilryGenerated:0, poisonApplied:0,
    spawnedTokens:0, thornsDealt:0, exiled:0,
  };
  return stats[k];
}
const TRIGGER_KEYS = ['onSpawn','onReady','onDeath','onAttacked','onAttack','onKill','onExile',
  'onAllySpawn','onEnemySpawn','onColumnSpawn','onAllyDie','onHeal','onHealed','onAllyHealed','onDiscard',
  'onAllyPlayed','onEnemyPlayed','onAllyReady','onEnemyReady','onMove',
  'onSacrifice',
  'onPitch',
  'onEnterSlot',
  'onAnyDeath'];
const ALWAYS_ON_HOOKS = new Set(['onSpawn','onReady','onDeath','onExile','onAttack','onKill','onDiscard','onSacrifice','onCharge','onEnterSlot'  ]);
TRIGGER_KEYS.push('onEnemyEnter', 'perTurn', 'onCharge');
TRIGGER_KEYS.push('onBramble', 'onAfflict', 'onLow'); ALWAYS_ON_HOOKS.add('onLow');
TRIGGER_KEYS.push('onPlay'); ALWAYS_ON_HOOKS.add('onPlay');
TRIGGER_KEYS.push('onAllyStruck');
ALWAYS_ON_HOOKS.add('onHit'); ALWAYS_ON_HOOKS.add('onKillCreature');
TRIGGER_KEYS.push('onAction'); ALWAYS_ON_HOOKS.add('onAction');
const TRIGGER_LAYER_CAP = 5;
const ACTION_KEYS = ['damage','gain','refine','drawCard','exileGrave','spawnCard','buff','debuff','poison','bleed','exile','expose','reduceWaitOfSpawned','stun','swapPositions','heal','cleanse','addWait','missile','mindControl','stunPlayer','shield','fireHit','rebuild','positionBeam','duplicate','devourGrave','stench','silence','stymie','exhaust','petrify','vulnerable','barrage','smokeScreen','magnet'];
ACTION_KEYS.push('forgeWeapon', 'disarm', 'revive'  );
ACTION_KEYS.push('muster');
ACTION_KEYS.push('exploit', 'pulse');
ACTION_KEYS.push('arrow');
ACTION_KEYS.push('strangle', 'constrict');
ACTION_KEYS.push('rend', 'enfeeble', 'weaken', 'grant');
ACTION_KEYS.push('harden', 'embolden');
const ENG36_STATUS = {
  venom: {dot: true, icon: '☠️'}, toxin: {dot: true, icon: '☣️'}, bleed: {dot: true, icon: '🩸'}, burn: {dot: true, icon: '🔥'}, decay: {dot: true, icon: '🦠'},
  strangle: {dot: true, icon: '🪢'}, wither: {dot: true, icon: '🥀'},
  freeze: {icon: '🧊'}, sleep: {icon: '💤'}, paralyze: {icon: '⚡'}, stun: {icon: '💫'}, blind: {icon: '🙈'}, tipsy: {icon: '🍺'}, confuse: {icon: '😵‍💫'},
  shock: {icon: '🎯'}, stagger: {icon: '🥴'}, silence: {icon: '🚫'}, stymie: {icon: '⏳'}, exhaust: {icon: '😫'}, petrify: {icon: '🗿'}, stench: {icon: '🦨'},
  web: {icon: '🕸️'}, brittle: {icon: '🪟'}  , daunt: {icon: '😨'}, scar: {icon: '🩹'}, corrode: {icon: '🧪'}, tangle: {icon: '🌿'}, bound: {icon: '🪢'},
  constrict: {icon: '🐍'}, soak: {icon: '💧'},
  feeble: {icon: '🪶'}
};
ACTION_KEYS.push('grantFastForward');
ACTION_KEYS.push('forage');
ACTION_KEYS.push('defuse');
ACTION_KEYS.push('layTile');
const FLURRY_ACTS = ['arrow', 'missile', 'damage'], FLURRY_MAX = 8;
function flurryN(v){ return Math.max(1, Math.min(FLURRY_MAX, Math.round(Number(v) || 1))); }
;
function simulateOneMatch(CARD_DEFS, deckCountsA, deckCountsB, opts){
  opts = opts || {};
  const rnd = opts.rnd || Math.random;
  const maxRounds = opts.maxRounds || 300;
  const recordEvents = !!opts.recordEvents;
  const engine = makeSimEngine(CARD_DEFS, rnd, {recordEvents, battleMode: opts.battleMode});
  const sideOf = (playerId)=> playerId===1 ? 'A' : 'B';
  const players = { 1: engine.newPlayer(1, deckCountsA, opts.characterA || undefined), 2: engine.newPlayer(2, deckCountsB, opts.characterB || undefined) };
  const stats = {};
  const events = recordEvents ? [] : null;
  if(opts.battleMode==='gladiator'){
    [1,2].forEach(pid=>{
      const counts = pid===1 ? deckCountsA : deckCountsB;
      const defId = (opts.leaders && opts.leaders[pid]) || Object.keys(counts)[0];
      engine.placeGladiatorLeader(players, sideOf, pid, defId, stats, events);
    });
  }
  engine.draw(players[1], 3, 'A', stats, events);
  engine.draw(players[2], 3, 'B', stats, events);
  let round = 1;
  let winner = 0;
  let lastSig = null, stalled = 0, drawn = false;
  while(round <= Math.min(maxRounds, DRAW_ROUND_CAP)){
    engine.setSuddenDeath(round >= SUDDEN_DEATH_ROUND, round >= SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1);
    players[1].playedThisTurn = false;
    players[2].playedThisTurn = false;
    players[1].discardUsedThisTurn = false;
    players[2].discardUsedThisTurn = false;
    if(recordEvents) events.push({type:'roundStart', round});
    if(round > 1) engine.roundStart(players, round, sideOf, stats, events);
    engine.aiTakeTurn(players, sideOf, 1, stats, events);
    engine.aiTakeTurn(players, sideOf, 2, stats, events);
    const over = engine.resolveCombat(players, sideOf, stats, events, round%2===0 ? 1 : 2);
    if(over){
      const p1dead = players[1].hq.hp<=0, p2dead = players[2].hq.hp<=0;
      winner = (p1dead && p2dead) ? 0 : (p1dead ? 2 : 1);
      break;
    }
    const sig = boardSignature(players);
    stalled = (sig===lastSig && noActionsLeft(players)) ? stalled+1 : 0;
    lastSig = sig;
    if(stalled >= STALL_ROUNDS_FOR_DRAW && round >= STALL_DRAW_FROM_ROUND){ drawn = true; winner = 0; break; }
    round += 1;
    engine.draw(players[1], 1, 'A', stats, events);
    engine.draw(players[2], 1, 'B', stats, events);
  }
  if(drawn) return {winner:0, rounds:round, stats, players, events, drawn:true};
  if(round > Math.min(maxRounds, DRAW_ROUND_CAP) && maxRounds >= DRAW_ROUND_CAP) return {winner:0, rounds:round, stats, players, events, drawn:true};
  if(round > maxRounds){
    const hp1 = players[1].hq.hp, hp2 = players[2].hq.hp;
    winner = hp1===hp2 ? 0 : (hp1>hp2 ? 1 : 2);
  }
  return {winner, rounds:round, stats, players, events};
}
const FOG_REVEAL_KEYS = ['darksight', 'keenEye', 'illuminate', 'lantern'];
const FOG_REVEAL_RADIUS = 1;
function fogRevealerOf(def){ const e = (def && def.effects) || {}; return FOG_REVEAL_KEYS.some(k=> !!e[k]); }
function fogOfWarView(mine, foes, defs, seen, opts){
  opts = opts || {}; seen = seen || new Set();
  const live = (mine || []).filter(c=> c && !c.gap && !c.cageOf && (c.hp == null || c.hp > 0) && Number.isInteger(c.slot));
  const reach = new Set(Array.isArray(opts.openSlots) ? opts.openSlots : []);
  live.forEach(c=>{ for(let d = -1; d <= 1; d++) reach.add(c.slot + d); });
  const cover = new Set();
  live.forEach(c=>{ if(fogRevealerOf(defs && defs[c.defId])) for(let d = -FOG_REVEAL_RADIUS; d <= FOG_REVEAL_RADIUS; d++) cover.add(c.slot + d); });
  const fogged = new Set(), newlySeen = [];
  (foes || []).forEach(f=>{
    if(!f || f.gap || !(f.hp == null || f.hp > 0) || !Number.isInteger(f.slot)) return;
    if(cover.has(f.slot) && !seen.has(f.uid)){ seen.add(f.uid); newlySeen.push(f.uid); }
    if(!seen.has(f.uid) && !reach.has(f.slot)) fogged.add(f.uid);
  });
  return {fogged, reach, newlySeen};
}
const FOG_PEEK_SKIP = ['leader', 'token', 'supreme', 'derivedFrom', 'triggers'];
function hashFogUid(uid){ let h = 2166136261; const s = 'fog:' + String(uid); for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function fogPeekRoll(seed, uid, def){
  const rnd = mulberry32((((Number(seed) || 1) >>> 0) ^ hashFogUid(uid)) >>> 0);
  if(rnd() >= 0.5) return null;
  const e = (def && def.effects) || {};
  const keys = Object.keys(e).filter(k=> e[k] && FOG_PEEK_SKIP.indexOf(k) < 0);
  const kinds = keys.length ? ['atk', 'hp', 'skill'] : ['atk', 'hp'], kind = kinds[Math.floor(rnd() * kinds.length)];
  return kind === 'skill' ? {kind, skill: keys[Math.floor(rnd() * keys.length)]} : {kind};
}
if(typeof module !== 'undefined' && module.exports){
  module.exports = { TRIGGER_LAYER_CAP  , makeSimEngine, simulateOneMatch, mulberry32, AI_LEVEL_MAX, AI_LEVEL_SIM  , TRIGGER_KEYS, ACTION_KEYS, ALWAYS_ON_HOOKS, SUDDEN_DEATH_ROUND, SUDDEN_DEATH_CASTLE_ROUND, DRAW_ROUND_CAP, STALL_ROUNDS_FOR_DRAW, STALL_DRAW_FROM_ROUND, boardSignature, noActionsLeft };
}
if(typeof module !== 'undefined' && module.exports) Object.assign(module.exports, {fogOfWarView, fogPeekRoll, FOG_REVEAL_KEYS});
if(typeof module !== 'undefined' && module.exports) module.exports.quickNowOf = quickNowOf;
if(typeof module !== 'undefined' && module.exports) module.exports.SK2_DEFAULTS = SK2_DEFAULTS;
if(typeof module !== 'undefined' && module.exports) Object.assign(module.exports, {SELFISH_BOONS, selfishBoonCount, selfishBoonThemeOf, selfishBoonWho, BOSS_GIMMICKS  });
if(typeof module !== 'undefined' && module.exports) Object.assign(module.exports, {FIELD_KINDS, fieldKindEntries, fieldKindMatch, fieldKindCanHold});
if(typeof module !== 'undefined' && module.exports) Object.assign(module.exports, {SKILL_DELIVERY, skillDeliveryOf, skillRidesOn, rangedSwingOf});
if(typeof module !== 'undefined' && module.exports) module.exports.SKILL_PARAMS_LIB = SKILL_PARAMS_LIB; if(typeof module !== 'undefined' && module.exports) module.exports.ENG36_STATUS = ENG36_STATUS;
