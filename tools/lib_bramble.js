// The game's own fight build, read out of arena_app.js for the balance tools (2026-10-18, package SKB). Since X3 the enemy bramble's
// Health is its own (hqHp only lowers it) and its Shield follows a rule (ruleShieldOf: map number x 1 / 1.5 / 2 / 3 by kind) or the
// node's shieldOverride, so a tool that moved hqHp as "Health + Shield" no longer moved anything. This module evaluates the real
// functions (skirmishCastle, ruleShieldOf, fightRules, levelledEnemyDeck, cpuAiLevelForNode, expectedPlayerDeck ...) over the real
// CONQUEST_MAPS (with the endless dungeons; the Babel Spire is left out), the way tests/shields-2026-10-18.js does, so the tools
// measure what the game builds without a copy of the rules to keep in step.
//   const B = require('./lib_bramble.js');  B.G.skirmishCastle(B.byKey('mc', '3-1'))  ->  {hp, shield, total, rule, overridden, ...}
//   B.retotal(node, total)  ->  the edit that gives a fight that bramble total under the rule: {shieldOverride} or {hqHp, shieldOverride:0}
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
try{ require(path.join(ROOT, 'tools', 'lib', 'gzfs.js')); }catch(e){} // 2026-12-25 (TESTDEBT7): most docs/balance measures are .gz
const E = require(path.join(ROOT, 'bramblewood-engine.js'));
const BramblewoodBudget = require(path.join(ROOT, 'bramblewood-budget.js')); // 2026-10-19 (BF): N(L) and the Forge curve (statsAtLevel)
const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
const cardsRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/cards.json'), 'utf8'));
const charsRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/characters.json'), 'utf8'));

// string / comment / template aware brace matching
function declEnd(s, i, isFn){
  const stack = []; let j = i, seenBody = false;
  for(; j < s.length; j++){
    const c = s[j], top = stack[stack.length - 1];
    if(top === '`'){ if(c === '\\'){ j++; continue; } if(c === '`'){ stack.pop(); continue; } if(c === '$' && s[j+1] === '{'){ stack.push('${'); j++; } continue; }
    if(top === "'" || top === '"'){ if(c === '\\'){ j++; continue; } if(c === top) stack.pop(); else if(c === '\n') stack.pop(); continue; }
    if(c === '/' && s[j+1] === '/'){ j = s.indexOf('\n', j); if(j < 0) j = s.length; j--; continue; }
    if(c === '/' && s[j+1] === '*'){ j = s.indexOf('*/', j) + 1; continue; }
    if(c === "'" || c === '"' || c === '`'){ stack.push(c); continue; }
    if(c === '(' || c === '[' || c === '{'){ stack.push(c); if(c === '{') seenBody = true; continue; }
    if(c === ')' || c === ']' || c === '}'){ const t = stack.pop(); if(t === '${') continue; if(!stack.length && isFn && c === '}' && seenBody) return j + 1; continue; }
    if(!stack.length && !isFn && (c === ';' || c === '\n')) return j + 1;
  }
  return j;
}
function grab(name){
  if(name === 'REF_DECK_SETS') return 'const REF_DECK_SETS = ' + require('./lib/ref-sets.js').text() + ';'; // 2027-01-01 (APPSIZE1): its own file
  let m = new RegExp(`^(?:async )?function ${name}\\(`, 'm').exec(src); // + async (2026-10-19, W2: checkSkirmishCurve)
  if(m) return src.slice(m.index, declEnd(src, m.index, true));
  m = new RegExp(`^(const|let|var) ${name} = `, 'm').exec(src);
  if(m) return src.slice(m.index, declEnd(src, m.index + m[0].length, false));
  throw new Error('arena_app.js: no declaration ' + name);
}
const NAMES = [/* 2026-10-22 (package SK): the skirmish leader rule and the battle rating the deck tools measure against */ 'RARITY_DEFS', 'RARITY_TIER_BANDS', 'RATING_WEIGHT', 'ratingWeightOf', 'ratingLevelFactor', 'deckLevelFrom', 'enemyDeckLevel', 'edRealNode', 'nodeShowcaseId', 'SKIRMISH_LEADER_FROM_MAP', /* 2026-10-23 (LEAD) */ 'LEADER_KINDS', 'skirmishLeadersOf',
  'RARITY_MAX_COPIES', 'maxCopiesForRarity', 'ROAD_RARITY_STEPS', 'ROAD_RARITY_ALIAS', 'roadRarityStep',
  /* 2026-10-22 (package DV): the rarity ladder */ 'RARITY_INTRO', 'SIDE_RARITY_INTRO', 'ROAD_MAIN_FROM', 'ROAD_EPIC_HEROIC_FROM', 'ROAD_NEVER', 'roadNever', 'rarityIntroMap', 'roadRevealedCap', /* BAL2 */ 'BAL2_FIRST_RARE_MAP', 'roadSkirmishCap', 'roadStepCap', 'roadBossCap', 'roadRarityCap', 'roadRarityOk',
  /* 2026-10-19 (EE): no source gives an Easter egg */ 'EASTER_EGG_IDS', 'isEasterEgg',
  'TUTORIAL_REWARD_IDS', /* 2027-01-01 (SUBDROP1) */ 'CLAN_TOKENS', 'clanFromMap', 'cardSourceOf', 'cardObtainableFrom', 'isUnattainable', 'isEquipmentDef', 'mapNumberOf', /* 2026-10-23 (RW5) */ 'mapUnlockNumberOf', 'mainConquestMaps', 'TUT_SIDE_GATE', 'nodeRewardCardIds', 'cardBaseLevel', 'LEVEL_STEPS', 'LEVEL_STEP_GAIN', 'RARITY_MAX_LEVEL',
  'cardMaxLevel', 'statsAtLevel', /* 2026-10-30 (coordinator, DECK1 report): TUT3's level skills, the sims could not build Ice Hollow / Volcano Lair */ 'effectsAtLevel', /* ENG52 */ 'eng52AtBaseLevel', 'statsBeyondLevel', 'LIMIT_BREAK_LEVEL', 'castleLeveled', 'DECK_SIZE', 'CPU_AI_KEYS', 'CPU_SMART_FROM_MAP', 'CPU_SMART_KINDS',
  'CPU_AI_MAX', 'cpuAiAutoLevel', 'cpuAiLevelForNode', 'MAP_CASTLE', /* 2026-11-09 (BAL33) */ 'CPU_BRAMBLE_PASSIVE', 'KIND_CASTLE_LEVEL', 'NODE_MAP_HINT', 'mapOfNode', /* BAL33 */ 'cpuBramblePassive', 'nodeCastleId', 'nodeCastleLevel', 'SHIELD_RULE_MULT',
  'nodeMapNumber', 'shieldRuleMult', 'shieldMapOf', 'ruleShieldOf', 'shieldOverrideOf', 'BRAMBLE_SCALE', 'brambleHp', 'brambleChar', /* BF5 */ 'BASE_BRAMBLE_HP', 'baseBrambleHp', 'ARMOUR_LAYER_MAX', 'skirmishCastle', /* 2026-10-23 (EB): your bramble's early lead */ 'EARLY_BRAMBLE_LEAD', 'earlyBrambleHp', 'earlyHomeBramble', 'prepareLeaderGrants', 'applySkirmishSetup',
  'skirmishCardScore', 'expectedPlayerDeck', 'MAP_DAYNIGHT', 'mapDayNight', 'TIDESPOUT_NODES', 'MISTY_MAPS', 'PERMATIDE_MAPS', 'RAPIDS_MAPS', 'wetMap', 'mapIdOfNode', 'mapFieldsOf', 'fightRules',
  'TERRAIN_BIOMES', 'TERRAIN_TIER_STATS', 'terrainTierFor', 'terrainFor', 'terrainObj', 'DARK_MAPS', 'WINDY_MAPS', 'VOLCANO_MAPS', 'VOLCANO_GLOW', 'MAP_MUSIC', 'MAP_BIOME_OF',
  /* 2026-10-31 (package BUDGET2, item 4): the EN6 biome tables fightRules reads inside a try. Without them the ReferenceError was swallowed and
     no sim fight ever had hotMap / coldMap / saltMap / weatherMap, so Heat / Frost / Salt / Drought {…}, Hibernate and Anadromous (sea half)
     never switched on in the tools (417 fights: 0 of each before; the game sets them from the map's biome) */ 'EN6_HOT_BIOMES', 'EN6_COLD_BIOMES', 'EN6_SALT_BIOMES', 'EN6_WEATHER_BIOMES',
  /* 2026-10-19 (LV): the level curves */ 'ROAD_LEVEL_CURVE', 'LEVEL_STAT_STEPS', 'levelForGain', 'levelMix', 'levelMixDeck', 'ENDLESS_FLOOR_CURVE', 'roadMapOfFight', /* 2026-10-21 (TT: ED's Enemy level, read first by roadEnemyLevelExact) */ 'nodeEnemyLevelOverride', /* 2026-10-23 (EB): the early road's enemy level */ 'EARLY_ENEMY_LEVEL', 'earlyEnemyLevel', 'roadEnemyLevelExact', 'roadEnemyLevel', /* MAPORDER1-E (BOSSLVL1) */ 'bosslvl1StepDust', 'bosslvl1Bonus', 'bosslvl1Exp', 'bosslvl1LevelOf', 'bosslvl1Boss', 'levelledEnemyDeck', 'hashStr', 'KIND_BASE', 'baseKind',
  // 2026-10-19 (W2): the map win-rate panel's reference player, so the tools play exactly what the skirmish editor's panel plays
  'seededRng', 'sleep', 'CONQUEST_DEFAULT_MODE', 'levelGateMap', 'WINRATE_REF_DECKS', 'referencePlayerLevel', 'referenceDeckFor', /* 2026-12-04 (ROAD52): the prepared player in Absolute darkness */ 'REF_PREPARED_SIGHT', 'refPreparedSight', 'referenceBaseDefs', /* BAL2 (DF-2) */ 'BASE_CARD_LEVEL_CAP', 'isBaseLevelCapped', 'referencePlayerDeck', /* 2026-10-25 (package PREF): the reference sets (Reference-2 ...) */ 'refPartsDeck', 'REF_DECK_SETS', 'refSetIds', /* 2026-10-30 (REF5): per-map sets */ 'refMultiOf', 'refMultiMapNo', 'refMultiLabel', 'refDeckName' /* 2026-11-02 (BAL13): a ladder deck's name */, 'refSetCopyLevels', 'refSetFor',
  'referenceFightSetup', /* FIX6 (2026-11-02): your seat's leader in the sims */ 'dealPlayerLeader', 'playReferenceGame', 'simulateReferenceFight', 'skirmishTargetWinRate', /* 2026-10-19 (R2): the road curve */ 'ROAD_CURVE_TOL', /* + _SKIP, _ENDER: one declaration */ 'ROAD_CURVE_BOSSY', /* 2026-12-03 (ROAD50): the map's line by map number */ 'ROAD_CURVE_LINE', /* 2026-12-18 (REF4160): the series lines from Map 41 */ 'ROAD_CURVE_SERIES', 'roadCurveSeries', 'roadCurveLine', 'roadCurveFights', 'roadCurveTarget', 'skirmishTargetBand', 'skirmishCurveCache', 'skirmishCurveNote', 'skirmishCurveChipHTML', 'SKIRMISH_CURVE_SIMS', 'skirmishCurveSimCache', 'SKIRMISH_CURVE_GAME_MS', /* + _FIGHT_MS, _BUDGET_MS: one declaration */ 'roadEnderKind', 'applyRoadKinds',
  'skirmishCurveSig', 'skirmishCurveErrText', 'checkSkirmishCurve',
  /* 2026-10-19 (BF): the budget Forge curve, its gain tables, side maps a map ahead */ 'FORGE_CURVE_CACHE', 'forgeCurveOf', 'FORGE_MEAN_GAIN', 'LEGACY_LEVEL_GAIN', 'gainTableAt', 'gainOfLevel', 'legacyGainOfLevel', 'forgeGainShift', 'ENEMY_PACE_CACHE', 'LEGACY_STEP', 'legacyCardGain', 'legacyStatsAt', 'deckStatGain', 'legacyLevelForGain', 'enemyLevelKeepingPace', 'SIDE_MAP_AHEAD', 'sideMapAhead', 'fightMapNumber', 'ROAD_CURVE_SIDE_DR', /* BAL2 */ 'roadLevelIntroSteps', 'roadFightHardness', 'roadEnemyScheduleLevel', /* BF2: Base's map term */ 'OBTAIN_MAP_OF', /* BAL2 */ 'PACK_TIER_FROM_MAP', /* FACTION2 (2026-12-01): the faction cards' release maps */ 'FACTION2_TRACK', 'FACTION2_GENERIC', 'FACTION2_MAP', 'faction2MapOf', 'cardObtainMap',
  /* 2026-10-28 (package PACK1): a basic pack's pool and a pack card's map come from the map lists (MAP_POOLS_BASE and PACK_EXTRAS_BASE are set in body) */ 'mpClean', 'mpEntry', 'PACK_SCHEDULE', 'packIdxCache', 'packIndexReset', 'packTierOfMapNumber', 'packMapRange', 'packListSkipped', 'packExtrasList', 'packIndex', 'packIndexBuild', 'cardFirstMapList', 'isBasicPackSource', 'basicPackTierOf', 'packTierCardIds', 'packViewSourceOf',
  /* 2026-12-16 (package ROGUE4): an Expedition stop's fight as the game builds it (tools/rogue/sim.js; the caller sets globalThis.BramblewoodRogue and BramblewoodGhosts) */ 'applyPerkRanks', 'expeditionArmyDeck', 'expeditionFoeNode', 'expeditionFightSetup', 'expeditionDeal'];
const ms = src.indexOf('const CONQUEST_MAPS = ['), me = src.indexOf('\n];', ms) + 3;
const dg = src.indexOf('function endlessDungeon(cfg){'), dgEnd = src.indexOf('\nconst TOWER_LEVEL_CAP', dg); // the endless dungeons; the Tower is left out
// 2026-10-19 (package AN): pool cards ("pool": true) are candidates, not live cards, so the deck tools never pick them (as in the game)
const CARD_DEFS_BASELINE = {}; cardsRaw.filter(c=> !c.pool).forEach(c=>{ const d = Object.assign({effects:{}}, c); delete d.art; CARD_DEFS_BASELINE[c.id] = d; });
const CHARACTER_DEFS = {}; (Array.isArray(charsRaw) ? charsRaw : Object.values(charsRaw)).forEach(c=> CHARACTER_DEFS[c.id] = c);
const body = [
  'let matchDefsOverlay = {}, matchLeaderGrantMap = null; const liveCards = {}, liveDeletes = {}; const AI_LEVEL_MAX = E.AI_LEVEL_MAX;',
  'const makeSimEngine = E.makeSimEngine, boardSignature = E.boardSignature, noActionsLeft = E.noActionsLeft, DRAW_ROUND_CAP = E.DRAW_ROUND_CAP, SUDDEN_DEATH_ROUND = E.SUDDEN_DEATH_ROUND, SUDDEN_DEATH_CASTLE_ROUND = E.SUDDEN_DEATH_CASTLE_ROUND, STALL_DRAW_FROM_ROUND = E.STALL_DRAW_FROM_ROUND;',
  // ENG52 (2026-11-18): each card at its base level with that level's skills (eng52AtBaseLevel), as the game's getCardDefs; was the raw def
  'let eng52Base = null; function invalidateCardDefs(){} function getCardDefs(){ if(!eng52Base) eng52Base = eng52AtBaseLevel(CARD_DEFS_BASELINE); return Object.assign({}, eng52Base, matchDefsOverlay); }',
  // 2026-10-19 (R2): the panel's chip HTML (skirmishCurveChipHTML) needs escapeAttr; its regex literal /"/ trips grab's string matching, so a copy
  // 2026-10-28 (package PACK1): the map lists and the pack extras the game inlines at build (assemble_arena.py __MAP_POOLS__, __PACK_EXTRAS__)
  'const MAP_POOLS_BASE = ' + fs.readFileSync(path.join(ROOT, 'canonical/map-pools.json'), 'utf8') + '; let mapPoolEdits = {};',
  'const MAP_FIELDS_BASE = ' + fs.readFileSync(path.join(ROOT, 'canonical/map-fields.json'), 'utf8') + ';', // FIELD3 (2026-12-01): each fight's fields, read by fightRules
  'const PACK_EXTRAS_BASE = ' + JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/pack-extras.json'), 'utf8'))).filter(([k])=> !k.startsWith('_')))) + ';',
  'const UPGRADE_COSTS = ' + fs.readFileSync(path.join(ROOT, 'canonical/upgrade-costs.json'), 'utf8') + ';', // BOSSLVL1 (MAPORDER1-E): the Forge's Dust curve the boss EXP reads
  'function escapeAttr(s){ return (s==null || s===false ? \'\' : String(s)).replace(/"/g,\'&quot;\'); }',
  src.slice(ms, me), src.slice(dg, dgEnd),
  ...NAMES.map(grab),
  // 2026-10-19 (W2): the game gives each main map's last fight its kind at load (applyNodeEdits -> applyRoadKinds: Map 0 a skirmish,
  // Maps 1-4 an elite, every 5th map a boss, the rest a mini-boss). The tools read the source's kinds before today, so every map ender
  // was measured with the wrong Shield multiplier, castle level, CPU level and boss enemy level (e.g. 1-5 as a boss; the game's is an elite).
  'applyRoadKinds();',
  'return {CONQUEST_MAPS, skirmishLeadersOf, LEADER_KINDS,nodeShowcaseId, enemyDeckLevel, ratingWeightOf, ratingLevelFactor, RATING_WEIGHT, SKIRMISH_LEADER_FROM_MAP, mapNumberOf, mapUnlockNumberOf /* RW5 */, nodeMapNumber, ruleShieldOf, skirmishCastle, BRAMBLE_SCALE, brambleHp /* 2026-12-04 (ROAD53): hqHp searches in the game scale */, prepareLeaderGrants, applySkirmishSetup, fightRules, levelledEnemyDeck, roadEnemyLevel, cpuAiLevelForNode,',
  '  expectedPlayerDeck, cardSourceOf, roadRarityOk, roadRarityCap, roadRarityStep, ROAD_RARITY_STEPS, RARITY_INTRO, SIDE_RARITY_INTRO, ROAD_MAIN_FROM, ROAD_NEVER, roadNever, rarityIntroMap, roadRevealedCap, /* DV 2026-10-22 */ statsAtLevel, cardBaseLevel, maxCopiesForRarity, skirmishCardScore, NODE_MAP_HINT, baseKind, nodeRewardCardIds,',
  '  roadEnderKind, roadCurveFights /* BAL2 */, WINRATE_REF_DECKS, referencePlayerLevel, referenceDeckFor, refPreparedSight /* 2026-12-18 (EVAL2 review): the Fave set\'s prepared player */, referenceFightSetup, dealPlayerLeader /* FIX6 */, playReferenceGame, simulateReferenceFight, skirmishTargetWinRate, roadCurveTarget, skirmishTargetBand, ROAD_CURVE_TOL, ROAD_CURVE_LINE, roadCurveLine /* ROAD50 */, ROAD_CURVE_SERIES, roadCurveSeries /* REF4160 */, skirmishCurveChipHTML, skirmishCurveCache, skirmishCurveNote, checkSkirmishCurve, skirmishCurveSimCache, SKIRMISH_CURVE_SIMS,',
  '  ROAD_LEVEL_CURVE, ENDLESS_FLOOR_CURVE, levelForGain, levelMix, levelMixDeck, roadEnemyLevelExact, roadMapOfFight, shieldMapOf,',
  '  bosslvl1Boss /* MAPORDER1-E */, roadEnemyScheduleLevel, roadFightHardness, roadLevelIntroSteps /* BAL2 */, cardObtainMap, OBTAIN_MAP_OF, FACTION2_TRACK, FACTION2_GENERIC, faction2MapOf /* FACTION2 */, /* PACK1 */ basicPackTierOf, cardFirstMapList, packTierCardIds, packTierOfMapNumber, packMapRange, packIndex, packViewSourceOf, cardObtainableFrom, isUnattainable, deckStatGain, enemyLevelKeepingPace, legacyLevelForGain, shieldRuleMult, forgeCurveOf, gainOfLevel, legacyGainOfLevel, forgeGainShift, FORGE_MEAN_GAIN, sideMapAhead, fightMapNumber, ROAD_CURVE_SIDE_DR, curveStatsAtLevel: typeof curveStatsAtLevel === "function" ? curveStatsAtLevel : null, cardMaxLevel, mapOfNode, earlyBrambleHp, earlyHomeBramble, EARLY_BRAMBLE_LEAD, earlyEnemyLevel, EARLY_ENEMY_LEVEL,',
  '  REF_DECK_SETS, refSetIds, refSetCopyLevels, refSetFor, refPartsDeck /* PREF */, referenceBaseDefs, overlay: ()=> matchDefsOverlay, resetOverlay: ()=>{ matchDefsOverlay = {}; matchLeaderGrantMap = null; }, setGrantMap: m=>{ matchLeaderGrantMap = m; }, getCardDefs,',
  '  applyPerkRanks, expeditionArmyDeck, expeditionFoeNode, expeditionFightSetup, expeditionDeal /* ROGUE4 */, statsBeyondLevel /* EXRULES1 (2026-12-25): the Expedition ctx\'s Level 10 stats */};',
].join('\n');
const G = new Function('E', 'CARD_DEFS_BASELINE', 'CHARACTER_DEFS', 'BramblewoodBudget', body)(E, CARD_DEFS_BASELINE, CHARACTER_DEFS, BramblewoodBudget);
const byKey = (mapId, key)=>{ const m = G.CONQUEST_MAPS.find(x=> x.id === mapId); return m && m.nodes.find(n=> n.key === key); };
// The bramble as the game builds it for a node from another tool's own eval of CONQUEST_MAPS (matched by map id and key, with that
// tool's edits to the deck / hqHp / shieldOverride carried over).
function brambleOf(mapId, node){ const real = byKey(mapId, node.key); const t = Object.assign({}, real || {}, node); G.NODE_MAP_HINT.set(t, mapId); return G.skirmishCastle(t); }
// The edit that gives a node a bramble total of `total` (Health + Shield) under the rule: the Shield moves first (shieldOverride, or
// none when the total lands on the rule's own value); below the bramble's own Health, hqHp lowers it and the Shield is 0.
function retotal(mapId, node, total){
  const t = Object.assign({}, byKey(mapId, node.key) || {}, node); delete t.shieldOverride; G.NODE_MAP_HINT.set(t, mapId);
  const sc = G.skirmishCastle(t), own = sc.hp; total = Math.max(1, Math.round(total));
  if(total >= own){ const s = total - own; return s === sc.rule ? {shieldOverride: null} : {shieldOverride: s}; }
  return {hqHp: total, shieldOverride: 0};
}
// Writes node edits into arena_app.js's CONQUEST_MAPS lines: [{key, deck?, hqHp?, shieldOverride?}] (shieldOverride null = back on
// the rule). Returns the number of nodes written; the file is only touched when `write` is true.
function writeNodeEdits(edits, write){
  const APP = path.join(ROOT, 'arena_app.js'); let s = fs.readFileSync(APP, 'utf8'), n = 0;
  for(const x of edits){
    const re = new RegExp(`(\\{ ?key:\\s*['"]${x.key.replace(/[-]/g, '\\-')}['"],[^\\n]*)`); const mm = s.match(re); if(!mm){ console.log('not found', x.key); continue; }
    let line = mm[1];
    if(x.deck) line = line.replace(/deck:\{[^}]*\}/, 'deck:' + JSON.stringify(x.deck));
    if(x.hqHp != null) line = /hqHp:\d+/.test(line) ? line.replace(/hqHp:\d+/, 'hqHp:' + x.hqHp) : line.replace(/deck:/, `hqHp:${x.hqHp}, deck:`);
    if('shieldOverride' in x){
      if(x.shieldOverride == null) line = line.replace(/,? ?shieldOverride:\d+/, '');
      else line = /shieldOverride:\d+/.test(line) ? line.replace(/shieldOverride:\d+/, 'shieldOverride:' + x.shieldOverride) : line.replace(/deck:/, `shieldOverride:${x.shieldOverride}, deck:`);
    }
    if(line !== mm[1]){ s = s.replace(mm[1], line); n++; }
  }
  if(write) fs.writeFileSync(APP, s);
  return n;
}
module.exports = {G, E, MAPS: G.CONQUEST_MAPS, CARD_DEFS_BASELINE, CHARACTER_DEFS, byKey, brambleOf, retotal, writeNodeEdits, src, grab}; // + grab (2026-10-19, package RX: tools/raid_full_sim.js)
