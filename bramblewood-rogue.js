// 2026-12-16 (package ROGUE3): the Expedition's run model, DOM-free (BramblewoodRogue; docs/design/rogue2-spec-2026-12-16.md stage 2).
// Offers are seeded by (seed, act, row, lane, what) and kept in run.pending; callers pass ctx = {defs, road: roadFrom(...)}.
// 2026-12-24 (package EXPASYNC2): a v 3 run is the async round track (docs/design/expedition-async-2026-12-24.md): rounds, not a map;
// newRun(..., ROUND_V) starts one, a v 1 / v 2 save keeps its map. Every v 3 answer and fight result goes into run.log (replay rebuilds the run).
// 2026-12-24 (package EXPASYNC2B, owner 12-24 16:08 and 16:17): the round track is v 4 (3 hearts, 10 match wins, a leader of 4 and 3 of 6 Commons,
// an activity a round, the CPU boss after round 5, missions, the day's twist; every card at its Level 10 form, so a v 4 run keeps no levels).
// A v 3 save (EXPASYNC2's, never shipped) loads as no run.
// 2026-12-25 (package EXLOOP1, owner 12-25 10:58; docs/design/exloop1-2026-12-25.md): a round run started with LOOP_V is v 4 with run.loop 5: a fight, take a
// card or cash out, the Shop after every fight, the round's system entered from it, two ways out (the system after the next fight). Without loop: v 4 as it was.
// 2026-12-30 (package EXLOOK2, owner 12-27 21:45 A7 and A10; docs/design/exlook2-2026-12-30.md): the loop walks a path map, which picks the
// power (the system) before every fight, round 1 too; it opens right after the fight, before the Shop (EX.L5.POWER); an artefact's copies are chosen (run.twin).
// 2027-01-01 (package EXMODES, owner 01-01 03:43 "a both async battle mode and a true roguelite mode ... using the same mechanics"; docs/design/exmodes-2027-01-01.md):
// a loop run has a mode (MODES): 'rivals' (the loop above; a run saved without one) or 'wilds' (ROGUE2's lanes map again, written foes, carried Health, one defeat).
// 2027-01-01 (package EXLUPUS1, owner 01-01 21:25 "Randomness is key ... Bramble's Expedition", "Curse of Lupus (Roguelite/Async) activity - creature turns into 5/10 wolf on death";
// docs/design/exlupus1-2027-01-01.md): a sixth power in both modes (moon), and chance in Rivals, always before a choice: each match's sky (SKIES), a meeting on the road (ROAD),
// one wild good on the Shop's shelf. A run started before it (no run.ch) walks on without.
(function(root){
'use strict';

// 2026-12-24 (EXPASYNC3): kept once found (a require on every rng draw made Node runs spend most of their time resolving the module)
let gh = null, bud = null, integ = null;
function Gh(){ return gh || (gh = root && root.BramblewoodGhosts || (typeof require === 'function' ? require('./bramblewood-ghosts.js') : null)); }
function Bud(){ return bud || (bud = root && root.BramblewoodBudget || (typeof require === 'function' ? require('./bramblewood-budget.js') : null)); }
function Integ(){ return integ || (integ = root && root.BramblewoodIntegrity || (typeof require === 'function' ? require('./bramblewood-integrity.js') : null)); }

const KEY = 'bramblewood_expedition_v1';
const EX = {ACTS:3, ROWS:4, LANES:3, FLOOR:16, MIN_FLOOR:12, HP:50, REST:0.3, PICKS:3, SKIP_SHELLS:10, TRAIN:2,
  SHELLS:{fight:[10,20], rival:[10,20], elite:[25,35], boss:[40,60]}, PRICE:{card:[40,55,70,90], boon:70, trim:50}, // ROGUE7: the Moss, the Purse and the relic price are artefact data (ART_ROWS, ART_PRICE)
  SCORE:{act:1000, stop:100, win:1000, goal:300, mission:200, heart:100}, ACT_MAPS:[[1,6],[7,13],[14,20]], LAST_BOSS:[18,20], RIVAL_STAGE:[1,3,5], DAILY_KEEP:30,
  FOE:{fight:[0.8, 0.8, 0.84], elite:[0.72, 0.77, 0.8], boss:[0.78, 0.74, 0.78], rival:0.75}, // ROGUE7-2 (2026-12-23): was fight .8, elite [.72 .75 .75], boss [.75 .7 .68]
  // ROGUE7 (2026-12-23): artefact tiers by act (weights T1..T5; a boss draws as the next act), prices by tier, the activities' offer sizes and numbers
  TIER_ODDS:[[62, 28, 9, 1, 0], [30, 40, 22, 7, 1], [10, 28, 35, 21, 6], [0, 15, 35, 35, 15]], ART_PRICE:[80, 110, 150, 200, 260],
  ACT_N:{lab:2, forge:3, altar:2, temple:3, camp:2, moon:2}, SHOP:{more:0.4, lean:0.35, leanPrice:60}, ARM_CAP:3, FOE_HP_CAP:40, FOE_HAND_CAP:2, PRICE_CAP:50,
  ACT:{distil:40, strip:25, tithe:60, reagent:4, bloodPrice:6, drain:9, essence:8, plating:8, cook:3, catalyst:3, grace:0.5, whet:1, drill:1, reinforce:3, anoint:3, tales:0, lupusDebt:8, lupusGaunt:1},
  // 2026-12-25 (LABDOD1-SIM, measured by tools/rogue/labdod.js): reagent 8 -> 4 (EXA-42) and cook 5 -> 3 (EXA-44), for every run; whet: the Whetstones a v 4
  // run may take (EXA-43). 2026-12-25 (EXRULES1, EXA-CAMP): drill, the +n/+n a Campfire's Drill gives a card for the next match.
  // EXPASYNC2 (2026-12-24, plan 1a-1e): rounds in blocks of ACT (the act sets the card lists, the artefact odds row and the CPU's road map ROAD); SHELLS + r
  // a fight, won or lost; both brambles start at HP[0] + r (cap HP[1]); a run stops at round STOP. First numbers: EXPASYNC4's sim tunes them.
  // EXPASYNC2B (2026-12-24, owner 12-24 16:08; EXA-10..19): one activity after every round by weight ACTS (the day's featured one FEATURE times);
  // Merge: a copy onto its twin, +1/+1, at most MERGE_MAX times a card.
  RD:{ACT:5, SHELLS:12, HP:[14, 40], ROAD:[6, 13, 20, 20], ACTS:{shop:3, forge:2, lab:2, altar:2, camp:2, temple:1}, FEATURE:2, MERGE_MAX:3, STOP:100, REST:10,
    // 2026-12-25 (LABDOD1-SIM, SPREAD1-EX; EXA-40): BAG deals the activity after each round from a bag of the six and the day's featured one, never the
    // same twice in a row (bagFor); false: ACTS' weights with the featured one FEATURE times.
    BAG:true},
  // HEARTS, a loss costs one, a draw nothing; WIN match wins win the run; a heart back on match win HEAL_AT, never above HEARTS (HEAL_EVERY n: every nth win instead).
  HEARTS:3, WIN:10, HEAL_AT:3, HEAL_EVERY:0,
  // The CPU boss after round AFTER: the day's road boss from MAPS with GOALS goals (an artefact pick each, won or lost). COUNTS false: goals only, no heart lost,
  // no win toward WIN; true: it counts as a match (owner call EXA-BOSS pending; EXA-13). A Campfire's Rest: RD.REST more Health for the next fight (EXA-18).
  // EXPASYNC4-SIM (2026-12-24, EXA-23): MAPS 5-8 -> 8-13: at Level 10 (tools/rogue/fight.js) the Maps 5-8 bosses were won 64% (E3: 35-55%); Maps 8-13 45-52%, a goal met in 83-88%.
  BOSS:{AFTER:5, MAPS:[8, 13], GOALS:3, COUNTS:false},
  // Missions: one primary and one secondary at the start, one more every EVERY fights up to MAX; a secondary pays SHELLS, a primary an artefact pick.
  MISSION:{EVERY:2, MAX:3, SHELLS:30},
  // The start: CHARS leaders offered, the starter's BASE Commons, then PICK of OFFER Commons (up to OWN of them the starter's own).
  START:{CHARS:4, BASE:9, OFFER:6, PICK:3, OWN:3},
  // EXLOOP1 (2026-12-25): loop 5's own numbers, in small whole Shells. INCOME a fight by act, won or lost; CASH for passing a card pick; CARD by rarity rank;
  // ART by tier; BANDS the Shop's three cards' rarity ranks by act; OFF_CAP the most Shells off a Shop; ACT, HOARD and MISSION in place of the old amounts.
  // EXBAL2 (2026-12-25, docs/balance/rogue/exbal2-results-2026-12-25.txt): BOSS the maps whose road boss strong bots beat 18-74% of the time, about half on
  // average (every road boss measured; Maps 9-23 were won 70-98%, Maps 8, 35 and one of 40 80-89% in the leagues); HEAL the match wins that give a heart back;
  // FOES the skills of a stage's bots (every foe of a live run is a bot today): the first list through round EARLY, then by the record both hold: under RECORD[0] of its
  // matches won, under RECORD[1], above; the bots of the first LONE rounds bring no leader;
  // START_SPAN how much wider than the six offered the window of alike starting cards is; BOON a price each; FLOOR [an army's floor at the start, the least]; FX what an artefact also does (or 0: no longer) in
  // a loop run, where no Health is lost between matches; ACT_N a system's options where not EX.ACT_N; ART_OUT never offered.
  // HOLD a held item's charge; BOTS the bots a stage's pool is filled to; WAYS the systems the next fight's exit offers.
  L5:{INCOME:[3, 3, 4, 4], CASH:1, CARD:[2, 2, 3, 4, 5], ART:[4, 5, 7, 9, 12], BOON:{hearty:5, flying:3, thorns:3, armor:3, poison:2}, TRIM:1, REROLL:1, OFF_CAP:4, WAYS:2, MISSION:5, HOARD:10, ACT:{distil:2, strip:2, cook:8, drill:3, reinforce:5, anoint:2, tales:3}, REST:20,
    HP:{'wandering-traveller':-4, 'wandering-mage':7, 'yeti-chieftain':-3, 'wolfsbane-alpha':-6, 'legate-of-rivergate':4, 'gold-throat-elder':4}, BOSS:[24, 30, 34, 36, 37, 38, 39], BOSS_UP:0, HEAL:[3], START_SPAN:2, FLOOR:[10, 8], BOTS:6, EARLY:3, LONE:2, FOES:[[0, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 1], [1, 2, 0, 2, 1, 0], [3, 3, 3, 2, 3, 3]], RECORD:[0.5, 0.7],
    FX:{mossyStone:{winHeal:0, hp:5}, herbPouch:{winHeal:0, hp:8}, hearthstone:{winHeal:0, hp:13, rest:10}, barkCup:{heal:0, hp:5, rest:5}, dewdrop:{heal:0, winHeal:0, hp:5, rest:5}, kettle:{hp:3, rest:10}, everspring:{winHeal:0, hp:35},
      worldSeed:{winHeal:0}, acorn:{shells:20, hp:4}, seedPouch:{hp:10}, glowJar:{hp:5}, windVane:{hp:5}, moonstone:{hp:8}, sunstone:{hp:8}, waxSeal:{hp:4}, scoutsCompass:{hp:5}, royalCharter:{shells:30}, twinFigurine:{hp:9}, oldMap:{hp:2}, oakHeart:{hp:8}, pinecone:{hp:3}, copperBell:{hp:3}, antlerCrown:{hp:9}, cartographerSet:{hp:9}, hornbeam:{hp:4}, riverPearl:{hp:5}, twine:{hp:5}, sling:{hp:4}, bleedingMoss:{hp:6}, venomGland:{hp:4}, pricklyBur:{hp:4}, tortoiseComb:{hp:7}, mirrorShard:{hp:12}, heraldHorn:{hp:9}, briarMoat:{hp:5}, amberHeart:{hp:15}, elderBark:{hp:12}},
    // EXLOOK2 (2026-12-30, owner 12-27 21:45 A7): POWER 'any': a fight pays its power won or lost, as EXBAL2 was balanced ('win': only
    // when won; the page's "win or lose" texts, ui.exl-choose-d and ui.ex-tut-way, go with it). WON: Shells more for a won fight, off.
    // AID, one small help for a player's deck in the CPU's hands ("choose between improving HP of leader by 10% or attack by 6%"), off until live decks are measured:
    // on 'hp' (its bramble's Health, hp %) or 'atk' (its leader's Attack, atk %, at least 1).
    POWER:'any', WON:0, AID:{on:null, hp:10, atk:6},
    // EXLUPUS1 (2027-01-01): CH what chance a Rivals run meets (0: off, for the measures): sky a match's sky, road a meeting in every ROAD-th round, wild the Shop's wild good
    // ([its kind's weights], WILD_OFF Shells off it); moon the Curse of Lupus among the powers (both modes)
    CH:{sky:1, road:3, wild:{card:4, relic:3, sale:3}, off:1, moon:1, boast:3, guess:6 /* BOAST1: a boast in one match of three; the Shield the better guesser's bramble starts with */},
    ACT_N:{lab:3, altar:3}, ART_OUT:['t2', 't5', 't6', 'b4', 'b5', 'b6', 'r3', 'r5', 't3', 'r2'],
    BANDS:[[[0, 2], [0, 2], [1, 3]], [[0, 2], [2, 3], [2, 4]], [[2, 3], [2, 4], [3, 5]], [[2, 4], [3, 5], [3, 6]]]}};
const ROUND_V = 4, LOOP_V = 5;
const isLoop = run=> !!run && run.loop === LOOP_V;
// EXMODES (2027-01-01): the two modes as data; everything not named here is shared. track: rounds (the path map, a rival a round) or map (acts of ROWS, a boss at each
// top); hearts: defeats a run survives; win: match wins that win it (0: the last boss does); hp: a bramble 'fresh' every match or 'carried'; ranked: it moves the
// Expedition rank and the day's best; day: its twist and leaders are the day's (else the seed's, so a seed alone deals the same run).
const MODES = {rivals: {track: 'rounds', hearts: EX.HEARTS, win: EX.WIN, hp: 'fresh', ranked: true, day: true}, wilds: {track: 'map', hearts: 1, win: 0, hp: 'carried', ranked: false, day: false}};
const modeOf = run=> run && run.mode === 'wilds' ? 'wilds' : 'rivals', isWilds = run=> isLoop(run) && run.mode === 'wilds';
// The Wilds' own numbers (EXMODES-3, tools/rogue/wilds.js). ROWS an act's stops by row (an 'event' place: one of SLOTS, as ROGUE7 deals them); HP a foe's bramble by act;
// ROW its Health more a row; START your bramble's Health against a Rivals run's 50; UP a foe's units' Attack / Health more by act; SHELLS a won fight's; REST and BOSS_HEAL the share of its top Health a bramble gets back at a Campfire,
// after a boss; MORE options more at a power; MERGE a card's Merges;
// LEAD a leader's Health more; GIFT the artefact a leader sets out with (the weaker the leader's nine cards, the better); FX what an artefact does here, ART_OUT those never offered (worth twice their tier's average, measured in 178 armies).
const W = {ROWS: [['fight', 'fight', 'event'], ['elite', 'event', 'fight'], ['fight', 'fight', 'event'], ['elite', 'peddler', 'event'], ['camp', 'peddler', 'event']],
  HP: {fight: [20, 31, 41], elite: [26, 38, 50], boss: [39, 50, 62]}, ROW: 1, UP: {fight: [[0, 1], [1, 1], [2, 3]], elite: [[0, 2], [1, 3], [2, 5]], boss: [[0, 4], [1, 3], [2, 7]]},
  START: -14, SHELLS: {fight: 6, elite: 9, boss: 12}, REST: 0.3, BOSS_HEAL: 0.4, MORE: 1, MERGE: 5,
  LEAD: {'gold-throat-elder': 6, 'legate-of-rivergate': 7, 'wolfsbane-alpha': 8, 'wandering-traveller': -7, 'wandering-mage': -4},
  GIFT: {'gold-throat-elder': 'whetstone', 'legate-of-rivergate': 'warBanner', 'wolfsbane-alpha': 'vineWhip', 'yeti-chieftain': 'oakHeart', 'wandering-mage': 'shellNecklace', 'wandering-traveller': 'pebble'},
  FX: {twinFigurine: {hp: 0}, worldSeed: {hp: 12, winHeal: 3}}, ART_OUT: ['frostCharm', 'eclipseStone']};
// The steps after a win, each a rule more (a run of step n plays with the first n): what a foe, a stop or you get. Never a reward: only the harder walk.
// EXMODES2 (2027-01-01): each rule alone was measured (240 strong runs): a foe unit's extra Attack halves the wins (elites +1/+1: 43% to 19%), its Health costs 7-10 points, the other rules next to
// nothing; so every second step bites, by Health alone.
const STEPS = [{foeHp: 10}, {elite: [0, 2]}, {price: 1}, {boss: [0, 1]}, {rest: -0.1}, {foe: [0, 1]}, {hp: -8}, {bossArt: 1}];
const stepSum = (run, k)=> STEPS.slice(0, run.step | 0).reduce((t, s)=> t + (Number(s[k]) || 0), 0), stepUp = (run, k)=> STEPS.slice(0, run.step | 0).reduce((t, s)=> s[k] ? [t[0] + s[k][0], t[1] + s[k][1]] : t, [0, 0]);
// ROGUE4-1 (2026-12-16): HP 50 and FOE (a foe's share of its road strength, by kind, a number or one per act) give a first run Act 1 66%, a full clear 26% (tools/rogue/sim.js).
// ROGUE7-2 (2026-12-23): the artefacts and activities made Acts 2-3 easy (1,350 runs: Act 1 67%, clear 33%; the Act 3 boss won 90%); FOE above: 900 runs on fresh seeds, Act 1 67%, clear 26%.

// ROGUE2-1 (Claude's pick): lanes; these rows walk a median of 7 battles (3-9) where the spec's table walked 8.
const ROW_STOPS = [['fight','fight','event'], ['elite','event','fight'], ['camp','peddler','event']];
// ROGUE7 (2026-12-23): an act's three 'event' places hold three different stops of SLOTS (the Laboratory, Forge, Altar and Temple join the event),
// so the battles a path walks stay as tuned; a run saved before (v 1) keeps its old map.
const SLOTS = ['event', 'lab', 'forge', 'altar', 'temple'], SLOTS6 = SLOTS.concat(['moon']); // EXLUPUS1: a Wilds act holds five of the six
function makeMap(seed, v, stops0, slots){ return [1, 2, 3].map(act=>{ const rows = (stops0 || ROW_STOPS).map((stops, i)=> shuffle(stops, rngFor(seed, act, i + 1, 'map')));
  if(v === 1) return rows; const slot = shuffle(slots || SLOTS, rngFor(seed, act, 'slots')); let k = 0;
  return rows.map(row=> row.map(s=> s === 'event' ? slot[k++] : s)); }); }

// ROGUE2-2 (Claude's pick): 16 cards each from the Maps 1-6 lists, Level 1, no Leader; stage 6 tunes them and adds three with `unlock`.
const STARTERS = [
  {id:'riverbank', icon:'🦦', deck:{'water-vole':3, 'muskrat-reedgatherer':2, 'beaver-builder':2, 'limpet-clinger':2, 'conch-crawler':2, 'raft-spider':2, 'lotus-frog':1 /* 2026-12-24 (TESTFIX1224): the next three swaps: MAPSK3 moved Grass Snake, Great Skua and Hawk Arrowkeeper off the Maps 1-6 lists */, 'lodge-engineer':1, 'river-dolphin':1}},
  {id:'skyward', icon:'🪶', deck:{'kittiwake-flock':3, 'shell-drop-gull':2, 'cormorant':2, 'gannet-nestweaver':2, 'skylark':2, 'razorbill':3, 'eagle-sharpshooter':2}},
  {id:'bogland', icon:'🐸', deck:{'springtail-hopper':3, 'cricket-drummer':2, 'muskrat-reedgatherer':2 /* 2026-12-19 (FIXB-DATA follow-up): was the Caiman Hatchling, back off Map 5's list (the owner's 11-01 cut); the Muskrat is the same common 0-cost bog card on Maps 5-6 */, 'mudpuppy':2, 'bog-leech':2, 'fire-ant-raft':2, 'soldier-ant':1, 'cottonmouth-matriarch':1, 'lotus-frog':1}},
];
function starters(meta){ const u = (meta && meta.unlocks) || []; return STARTERS.filter(s=> !s.unlock || u.includes(s.unlock)); }
function starterArmy(id){ const s = STARTERS.find(x=> x.id === id); return s ? Object.assign({}, s.deck) : null; }

// Relics: the Wildpaths perks at top rank (WILDPATH_TREES) less Prospector (Iron Shards) and the card marks, plus the run's own four.
const PERK_TOP = {r1:3, r2:1, r3:1, r4:2, r5:1, r6:1, r7:1, t1:2, t2:1, t3:1, t4:2, t5:1, t6:1, t7:1, b1:2, b2:1, b4:1, b5:2, b6:1, b7:1};

// ---- ROGUE7 (2026-12-23, package OWNER1223-ROGUE2; owner 12-23 07:37 "Roguelite — Basic System v0.2"; docs/design/rogue2-system-2026-12-23.md):
// artefacts in five tiers and six activities. The 24 relics are artefacts now (same ids, so saves and the Ledger keep them). A row is
// [id, tier, rarity, target, icon, fx]; a perk artefact (icon null) is its Wildpaths perk at PERK_TOP's rank. One effect language (fx) serves
// artefacts, Temple fields and activity gifts (run.fx):
//   once, on gaining it: hp heal shells floor lvRand lvAll addCard twin
//   the run: picks price winShells winHeal skip rest options scout
//   each fight: arm sh lumber draw foeHp foeHand phase clear calm tide fk (field kinds: the engine's FIELDKINDS1 hook, rules.fieldKinds)
//   cards: army {f, atk, hp, add} (f: all fly ground, cheap = costs 0, big = costs 2+, skill:<key>; most cards cost 0-1), baked into the army's run copies by the app (expeditionArmyDeck)
const ART_ROWS = [
  ['purse', 2, 'rare', 'player', '👛', {winShells:5}], ['acorn', 1, 'starter', 'player', '🌰', {shells:40}], ['twine', 1, 'starter', 'bramble', '🧶', {hp:4}],
  ['pebble', 1, 'starter', 'deck', '⚪', {skip:10}], ['kettle', 1, 'starter', 'bramble', '🫖', {rest:5}], ['seedPouch', 1, 'starter', 'deck', '🌱', {addCard:1}],
  ['oldMap', 1, 'common', 'player', '🗺️', {scout:1}], ['mossyStone', 1, 'common', 'bramble', '🪨', {winHeal:3}], ['r2', 1, 'common', 'cards', null, {}], ['t3', 1, 'common', 'cards', null, {}],
  ['wolfTooth', 1, 'common', 'cards', '🦷', {army:{f:'cheap', hp:1}}], ['featherCharm', 1, 'common', 'cards', '🪶', {army:{f:'fly', hp:1}}], ['barkCup', 1, 'common', 'bramble', '🍵', {heal:15}],
  ['warmEmber', 1, 'common', 'cards', '🔥', {lvRand:2}], ['shellNecklace', 1, 'common', 'player', '📿', {price:10}], ['rootStaff', 1, 'common', 'cards', '🪵', {army:{f:'ground', hp:1}}],
  ['pinecone', 1, 'common', 'bramble', '🌲', {sh:3}], ['dewdrop', 1, 'common', 'bramble', '💧', {heal:6, winHeal:2}], ['hornbeam', 1, 'common', 'cards', '🏏', {army:{f:'skill:guardian', hp:2}}],
  ['pricklyBur', 1, 'common', 'cards', '🦔', {army:{f:'skill:thorns', add:{thorns:1}}}],
  ['r1', 2, 'rare', 'bramble', null, {}], ['t2', 1, 'uncommon', 'cards', null, {}], ['t6', 1, 'uncommon', 'cards', null, {}], ['b5', 1, 'uncommon', 'cards', null, {}],
  ['satchel', 1, 'uncommon', 'deck', '🎒', {picks:1}], ['venomGland', 1, 'uncommon', 'cards', '🐍', {army:{f:'skill:poison', add:{poison:1}}}], ['sling', 1, 'uncommon', 'cards', '🏹', {army:{f:'skill:arrow', atk:2}}],
  ['ironShell', 1, 'uncommon', 'cards', '🐚', {army:{f:'skill:armor', add:{armor:1}}}], ['waxSeal', 1, 'uncommon', 'deck', '🕯️', {floor:-1}], ['honeycomb', 2, 'rare', 'bramble', '🍯', {hp:7}],
  ['glowJar', 1, 'uncommon', 'field', '🫙', {clear:1}], ['windVane', 1, 'uncommon', 'field', '🎐', {calm:1}], ['bleedingMoss', 1, 'uncommon', 'cards', '🩸', {army:{f:'skill:bleed', add:{bleed:2}}}],
  ['r3', 2, 'rare', 'bramble', null, {}], ['r4', 2, 'rare', 'cards', null, {}], ['r6', 2, 'rare', 'bramble', null, {}], ['b4', 2, 'rare', 'player', null, {}],
  ['copperBell', 2, 'rare', 'player', '🔔', {lumber:1}], ['oakHeart', 2, 'rare', 'bramble', '🌳', {hp:10}], ['tradersScale', 2, 'rare', 'player', '⚖️', {price:20}],
  ['brambleBark', 2, 'rare', 'bramble', '🛡️', {sh:6}], ['scoutsCompass', 2, 'rare', 'player', '🧭', {options:1}], ['herbPouch', 2, 'rare', 'bramble', '🌿', {winHeal:4}],
  ['r5', 2, 'veryrare', 'cards', null, {}], ['t5', 2, 'veryrare', 'cards', null, {}], ['whetstone', 3, 'epic', 'cards', '🔷', {army:{f:'cheap', atk:1}}],
  ['falconHood', 2, 'veryrare', 'cards', '🦅', {army:{f:'fly', atk:1}}], ['tortoiseComb', 2, 'veryrare', 'cards', '🐢', {army:{f:'big', atk:1, hp:4}}], ['sunstone', 2, 'veryrare', 'field', '☀️', {phase:'day'}],
  ['moonstone', 2, 'veryrare', 'field', '🌙', {phase:'night'}], ['riverPearl', 2, 'veryrare', 'field', '🦪', {tide:1}], ['goldenThread', 2, 'veryrare', 'cards', '🧵', {lvRand:4}],
  ['t4', 1, 'uncommon', 'cards', null, {}], ['b2', 2, 'superrare', 'player', null, {}], ['drumskin', 2, 'superrare', 'cards', '🥁', {army:{f:'all', hp:1}}],
  ['thornMail', 3, 'epic', 'cards', '🌹', {army:{f:'all', add:{thorns:1}}}], ['rainStick', 2, 'superrare', 'field', '🌧️', {fk:'mend'}], ['bountyLedger', 3, 'epic', 'player', '📜', {winShells:12}],
  ['briarMoat', 2, 'superrare', 'field', '🏰', {foeHp:10}], ['twinFigurine', 2, 'superrare', 'deck', '🪆', {twin:2}],
  ['t1', 4, 'legendary', 'cards', null, {}], ['b6', 3, 'epic', 'cards', null, {}], ['stoneSkin', 3, 'epic', 'bramble', '🗿', {arm:1}],
  ['mudBoots', 3, 'epic', 'cards', '🥾', {army:{f:'ground', add:{armor:1}}}], ['elderBark', 3, 'epic', 'bramble', '🪓', {hp:15, sh:3}], ['heraldHorn', 3, 'epic', 'field', '📯', {fk:'tithe'}],
  ['frostCharm', 4, 'legendary', 'field', '❄️', {fk:'chill'}], ['alchemistKit', 3, 'epic', 'cards', '⚗️', {lvAll:1}],
  ['b1', 1, 'uncommon', 'player', null, {}], ['serpentFang', 3, 'heroic', 'cards', '🧪', {army:{f:'all', add:{poison:1}}}], ['huntersMark', 3, 'heroic', 'field', '🎯', {foeHand:1}],
  ['ravenQuill', 3, 'heroic', 'deck', '✒️', {picks:1, skip:15}], ['hearthstone', 3, 'heroic', 'bramble', '🏮', {winHeal:6}], ['royalCharter', 3, 'heroic', 'player', '📃', {price:30, shells:50}],
  ['guardianIdol', 3, 'heroic', 'field', '⛩️', {fk:'guards', army:{f:'skill:guardian', hp:2}}],
  ['mirrorShard', 3, 'unique', 'deck', '🪞', {twin:2, lvRand:2}], ['stormGlass', 3, 'unique', 'field', '⛈️', {fk:'sting'}], ['antlerCrown', 3, 'unique', 'cards', '🦌', {army:{f:'big', atk:3, hp:2}}],
  ['swiftRibbon', 4, 'legendary', 'cards', '🎀', {army:{f:'fly', add:{evasive:true}}}], ['cartographerSet', 3, 'unique', 'player', '📐', {options:2}], ['amberHeart', 3, 'unique', 'bramble', '🧡', {hp:20}],
  ['vineWhip', 4, 'legendary', 'cards', '🍃', {army:{f:'cheap', atk:1, hp:1}}],
  ['r7', 4, 'legendary', 'bramble', null, {}], ['t7', 4, 'legendary', 'cards', null, {}], ['warBanner', 4, 'legendary', 'cards', '🚩', {army:{f:'all', atk:1}}],
  ['ironRoots', 4, 'legendary', 'bramble', '⚓', {arm:1, sh:8}], ['lionsMane', 4, 'legendary', 'player', '🦁', {draw:1, lumber:1}], ['ancientMap', 4, 'legendary', 'deck', '🧾', {floor:-2, picks:1}],
  ['spiritDrum', 4, 'legendary', 'field', '🪘', {fk:'armour'}], ['goldenAcorn', 4, 'legendary', 'cards', '🏆', {lvAll:2}], ['thunderHorn', 4, 'legendary', 'field', '🌩️', {foeHp:20}],
  ['queensJelly', 4, 'legendary', 'cards', '🐝', {army:{f:'all', hp:2}}],
  ['b7', 4, 'mythic', 'player', null, {}], ['dragonScale', 4, 'mythic', 'cards', '🐉', {army:{f:'all', add:{armor:1}}}], ['hydraBlood', 4, 'mythic', 'cards', '🐲', {army:{f:'all', add:{regen:1}}}],
  ['worldSeed', 4, 'mythic', 'bramble', '🫘', {hp:25, winHeal:5}], ['tricksterDice', 4, 'mythic', 'player', '🎲', {options:1, price:40, picks:1}], ['kingsRansom', 4, 'mythic', 'player', '💰', {shells:200}],
  ['eclipseStone', 4, 'mythic', 'field', '🌑', {foeHand:1, fk:'chill'}],
  ['firstOak', 5, 'ancient', 'bramble', '🏯', {hp:30, arm:1}], ['crownOfAges', 5, 'ancient', 'cards', '💠', {army:{f:'all', atk:1, hp:1}}], ['elderRune', 5, 'ancient', 'cards', '🔮', {lvAll:3}],
  ['wildHuntHorn', 5, 'ancient', 'cards', '🐺', {army:{f:'fly', add:{twinStrike:true}}}], ['crownOfTides', 5, 'ancient', 'field', '🌊', {tide:1, army:{f:'skill:tide', atk:1, hp:1}}],
  ['starMap', 5, 'ancient', 'deck', '🌌', {floor:-3, options:2, scout:1}], ['voidLantern', 5, 'ancient', 'field', '🪔', {foeHp:25, foeHand:1}], ['everspring', 5, 'ancient', 'bramble', '⛲', {winHeal:10, rest:20}],
  ['sunCrown', 5, 'divine', 'cards', '🌞', {army:{f:'all', atk:1, hp:2}}], ['worldTree', 5, 'divine', 'bramble', '🌄', {hp:40, lvAll:1}], ['aegisWood', 5, 'divine', 'bramble', '🔰', {arm:2, sh:10}],
  ['genesisSpark', 5, 'divine', 'field', '✴️', {fk:['hardy', 'armour'], draw:1}],
];
const ARTS = {}; ART_ROWS.forEach(([id, t, r, g, i, fx])=>{ ARTS[id] = {id, t, r, g, i, fx: Object.freeze(fx)}; });
const RELICS = ART_ROWS.map(a=> a[0]); // every artefact id, the Ledger's list (the name kept for saves and callers)
// EXPASYNC2B (owner 12-24 16:17: every Expedition card is its Level 10 form): a v 4 run is never offered what only raises levels.
const LEVEL_ONLY = new Set(RELICS.filter(id=>{ const k = Object.keys(ARTS[id].fx); return k.length && k.every(x=> x === 'lvAll' || x === 'lvRand'); }));
const NO_LEVEL = ['train', 'catalyst', 'anneal', 'tithe'];
// 2026-12-25 (LABDOD1-SIM): never offered in a v 4 run either: Cold Welcome (EXA-45; it stays on the Frost Charm and the Eclipse Stone, and a run that laid
// it keeps it) and Fletch (EXA-43).
const V4_OUT = ['coldWelcome', 'fletch'];
// EXLOOP1 (2026-12-25): nor in a loop 5 run: options strong bots took 0-4% of the time they were offered (Clear Sky, Still Air, Sea Spray, Culture, Strip; Kindle, which
// the swap and Trim do better) and the free Whetstone (taken 100%; it stays an artefact).
const LOOP_OUT = ['clearSky', 'stillAir', 'seaSpray', 'culture', 'strip', 'kindle', 'whet', 'refit', 'compress', 'vow' /* EXBAL2: 0-3% */];
const TARGETS = ['deck', 'bramble', 'cards', 'player', 'field'];
// The field kinds artefacts and the Temple lay (engine FIELD_KINDS entry shapes); me: 1 your side, 0 the foe's.
const FK = {mend:{me:1, on:'round', heal:1}, hardy:{me:1, on:'spawn', hp:1}, armour:{me:1, on:'aura', armor:1}, tithe:{me:1, on:'round', every:3, lumber:1},
  guards:{me:1, on:'aura', match:{keyword:['guardian']}, armor:1}, raptors:{me:1, on:'aura', match:{keyword:['flying']}, atk:1},
  chill:{me:0, on:'spawn', wait:1}, sting:{me:0, on:'round', every:2, dmg:1}, wetFoe:{me:0, on:'spawn', status:{wet:1}}};
const fkId = k=> 'ex' + k[0].toUpperCase() + k.slice(1);
// Temple (Field Enhancer): one field a visit for every fight to come, 3 of these from different groups (terrain, environment, field-wide buffs, hazards, deployment).
const TEMPLE = {sunlit:{c:'terrain', i:'☀️', fx:{phase:'day', sh:10}}, moonlit:{c:'terrain', i:'🌙', fx:{phase:'night', sh:11}}, clearSky:{c:'terrain', i:'🌤️', fx:{clear:1}}, stillAir:{c:'terrain', i:'🍃', fx:{calm:1}},
  highWater:{c:'env', i:'🌊', fx:{tide:1, sh:8}}, mendingGround:{c:'env', i:'💚', fx:{fk:'mend'}}, seaSpray:{c:'env', i:'💧', fx:{fk:'wetFoe'}},
  hardyGround:{c:'buff', i:'🌱', fx:{fk:'hardy'}}, raptorRoost:{c:'buff', i:'🦅', fx:{fk:'raptors'}}, bulwarks:{c:'buff', i:'🛡️', fx:{fk:'guards', sh:5}},
  coldWelcome:{c:'hazard', i:'🥶', fx:{fk:'chill'}}, nettles:{c:'hazard', i:'🌿', fx:{fk:'sting'}}, moat:{c:'hazard', i:'🏰', fx:{foeHp:30, sh:3}}, // EXBAL2: was 20; 2026-12-25 (LABDOD1-SIM, EXA-45): was 10 (every run)
  vanguard:{c:'deploy', i:'🚩', fx:{draw:2, sh:9}}, supplyCache:{c:'deploy', i:'🪵', fx:{lumber:2, sh:3}}, ambushGround:{c:'deploy', i:'🎯', fx:{foeHand:1}}, warChest:{c:'deploy', i:'💰', fx:{fk:'tithe', lumber:2}}};
// Card add-ons: Tech (one module a card, the Forge fits, swaps or strips it), the Laboratory's mutations and the Forge's enhancements (they stack).
const TECH = {barkPlate:{armor:2}, briarCoil:{thorns:3}, spyglass:{reach:true}, gliderWings:{flying:true}, venomNeedle:{poison:2}, sawEdge:{bleed:2},
  clockHeart:{endurance:true}, mirrorCloak:{evasive:true}, twinGears:{twinStrike:true}};
const MUTATE = {armor:1, thorns:3, evasive:true, poison:2, bleed:2, regen:2, reach:true, guardian:true};
const ENHANCE = {armor:1, thorns:2, poison:2, bleed:2, regen:2, shield:3}; // 2026-12-25 (LABDOD1-SIM, EXA-43): was thorns, poison, bleed, regen 1, shield 2 (every run)
const BR_UP = {hp:6, sh:4, arm:1, mend:2}; // Temper: one Bramble stat at random
const WHET = '{"army":{"f":"cheap","atk":1}}'; // the Whetstone's gift in run.fx (LABDOD1-SIM: counted for EX.ACT.whet)
// Boons (BOON1): run-only patches on a card id (all its copies). Hardened adds on top of what the card has. Awakening comes in stage 6.
const BOONS = {hearty:{atk:2, hp:2}, armor:{key:'armor', v:2}, thorns:{key:'thorns', v:2}, flying:{key:'flying', v:true}, poison:{key:'poison', v:2}}; // EXBAL2 (2026-12-25): Poison was 1 (every run), taken 0-3% of the time
// Events, two choices each: placeholders for every outcome kind the model runs; stage 6 writes the 8-10 with their speakers.
const EVENTS = [{id:'toll', a:{shells:-30}, b:{hp:-6}}, {id:'rival', a:{fight:'rival'}, b:{}}, {id:'spring', a:{hp:8}, b:{shells:25}}];

function rngFor(...parts){ return Gh().mulberry32(Gh().hashStr(parts.join('|'))); }
function shuffle(a, r){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const own = (o, k)=> !!o && typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const item = (list, i)=> Number.isInteger(i) && i >= 0 && i < list.length ? list[i] : undefined;
const mapOf = run=> isWilds(run) ? makeMap(run.seed, 2, W.ROWS, run.ch && EX.L5.CH.moon ? SLOTS6 : SLOTS) : makeMap(run.seed, run.v), rowsOf = run=> isWilds(run) ? W.ROWS.length + 1 : EX.ROWS; // EXMODES: rowsOf the boss's row
const here = run=> isWilds(run) ? ['w', run.act, run.row, run.lane] : isLoop(run) ? ['b', run.fights] : run.v === ROUND_V ? ['r', run.round] : [run.act, run.row, run.lane];
const has = (run, relic)=> run.relics.includes(relic);
const rk = (ctx, id)=> Bud().rankOf((ctx.defs[id] && ctx.defs[id].rarity) || 'common');

// The road by map number from mainConquestMaps() (kinds after applyRoadKinds) and mapPoolIds; the boss tier (ROAD_CURVE_BOSSY) are bosses.
const KIND_OF = {skirmish:'fight', elite:'elite', boss:'boss', miniboss:'boss', subboss:'boss', finalboss:'boss', worldboss:'boss'};
function roadFrom(mainMaps, poolOf){
  return mainMaps.map(m=>{ const nodes = {fight:[], elite:[], boss:[]};
    (m.nodes || []).forEach(n=>{ const k = KIND_OF[n.kind]; if(k) nodes[k].push(n.key); });
    return {id: m.id, nodes, cards: (poolOf(m.id) || []).slice().sort()}; });
}
// A fight stop's node: rows 1-3 by thirds of the act's maps, the boss from its top half (the last boss Maps 18-20), else any in the act.
function foeFor(ctx, run, kind, row, lane){
  const [lo, hi] = EX.ACT_MAPS[run.act - 1], span = hi - lo + 1;
  const range = kind === 'boss' ? (run.act === EX.ACTS ? EX.LAST_BOSS : [lo + Math.floor(span / 2), hi]) : [lo + Math.floor(span * (row - 1) / 3), lo + Math.floor(span * row / 3) - 1];
  const list = ([a, b])=>{ const out = []; for(let n = a; n <= b; n++){ const m = ctx.road[n]; if(m) (m.nodes[kind] || []).forEach(node=> out.push({map: n, id: m.id, node})); } return out; };
  const opts = list(range).length ? list(range) : list([lo, hi]);
  return opts.length ? opts[Math.floor(rngFor(run.seed, run.act, row, lane, 'foe')() * opts.length)] : null;
}
// Card offers come from the act's map lists: never tokens, test, Easter-egg, hero, raid or Leader cards, nor one over its copy or rank cap.
const offerable = d=> !!d && !d.token && !d.test && !d.hallOfFame && !d.pool && !d.easterEgg && !d.hero && !d.raid && !d.hidden && !(d.effects || {}).leader;
const POOLS_OF = new WeakMap(); // EXBAL2 (2026-12-25): an act's whole list once per ctx (a tenth of a bot's walk)
function cardPool(ctx, act, run){
  const a = Math.min(act, EX.ACT_MAPS.length), memo = POOLS_OF.get(ctx) || {}, U = run && run.unlocked && run.unlocked.cards; POOLS_OF.set(ctx, memo); // a round run's act 4 deals from Maps 14-20 (plan 1a)
  if(!memo[a]){ const [lo, hi] = EX.ACT_MAPS[a - 1], out = new Set(); for(let n = lo; n <= hi; n++) ((ctx.road[n] || {}).cards || []).forEach(id=>{ if(offerable(ctx.defs[id])) out.add(id); }); memo[a] = [...out].sort(); }
  return U ? memo[a].filter(id=> U.includes(id)) : memo[a].slice(); // EXPASYNC2B: only unlocked cards
}
function canAdd(ctx, run, id){ const G = Gh(), d = ctx.defs[id]; return !!d && (run.army[id] || 0) < G.capOf(d) && !G.rankBlocks(ctx.defs, run.army, id, run.leader ? [run.leader] : []); }
// Rarity by stop (spec 4a): fights Common / Uncommon, 10% a slot Rare; elites Rare+; bosses Rare to Epic; else the nearest rarity.
// EXPASYNC2 (EXA-4): a v 3 round picks after every fight, a win one band up (Uncommon / Rare).
const BAND = {fight:[0,2], rival:[0,2], shop:[0,2], elite:[3,99], boss:[3,6], lose:[0,2], win:[2,3]};
function cardOffers(ctx, run, kind, n, bands, skip){ // EXLOOP1: bands, a rarity band a slot (the loop 5 Shop); skip: ids not to deal
  const r = rngFor(run.seed, ...here(run), 'card:' + kind), ids = cardPool(ctx, run.act, run).filter(id=> canAdd(ctx, run, id) && !(skip && skip.includes(id))), out = [];
  for(let i = 0; i < n; i++){
    let [lo, hi] = bands ? bands[i % bands.length] : BAND[kind]; if(hi === 2 && r() < 0.1) lo = hi = 3;
    const left = ids.filter(id=> !out.includes(id)); if(!left.length) break;
    const gap = id=> Math.max(0, lo - rk(ctx, id), rk(ctx, id) - hi), best = Math.min(...left.map(gap)), band = left.filter(id=> gap(id) === best);
    out.push(band[Math.floor(r() * band.length)]);
  }
  return out;
}
const fx = (ctx, run, id)=> Object.assign({}, ctx.defs[id].effects || {}, (run.patches[id] || {}).add || {});
function boonOffers(ctx, run, n, tag){
  const r = rngFor(run.seed, ...here(run), tag), ids = Object.keys(run.army).sort();
  return ids.length ? shuffle(Object.keys(BOONS), r).slice(0, n).map(b=>{ const fit = ids.filter(id=> !(b === 'flying' && fx(ctx, run, id).flying)), pool = fit.length ? fit : ids;
    return {b, card: pool[Math.floor(r() * pool.length)]}; }) : [];
}
function applyBoon(ctx, run, o){
  const B = o && BOONS[o.b]; if(!B || !own(run.army, o.card)) return false;
  const p = run.patches[o.card] = run.patches[o.card] || {atk:0, hp:0, add:{}};
  if(B.atk){ p.atk += B.atk; p.hp += B.hp; } else p.add[B.key] = B.v === true ? true : (Number(fx(ctx, run, o.card)[B.key]) || 0) + B.v;
  if(!run.boons.includes(o.b)) run.boons.push(o.b);
  return true;
}
// ---- ROGUE7 (2026-12-23): artefacts and the effect language
const pickOf = (a, r)=> a[Math.floor(r() * a.length)];
const cardsOf = run=> Object.keys(run.army).sort();
const minFloor = run=> isLoop(run) ? EX.L5.FLOOR[1] : EX.MIN_FLOOR; // EXBAL2 (2026-12-25): a loop 5 army starts at floor FLOOR[0], never under FLOOR[1]
const above = run=> armySize(run) > run.floor;
// every fx the run holds: its artefacts, its Temple fields, the activities' gifts (run.fx)
function fxList(run){ const out = [];
  (run.relics || []).forEach(id=>{ if(own(ARTS, id)) out.push(ARTS[id].fx); }); // own(): a saved id is data, never a prototype key
  (Array.isArray(run.field) ? run.field : []).forEach(id=>{ if(own(TEMPLE, id)) out.push(TEMPLE[id].fx); });
  (Array.isArray(run.fx) ? run.fx : []).forEach(f=>{ if(isObj(f)) out.push(f); });
  if(own(TWISTS, run.twist)) out.push(TWISTS[run.twist]); // EXPASYNC2B: the day's twist
  return isLoop(run) ? out.map(f=> fxOf(run, f)) : out; }
// EXLOOP1 (2026-12-25): an fx as this run counts it: a loop 5 run's Shell amounts are small whole numbers, and a price cut is Shells off at every Shop (off).
const ART_OF = new Map(RELICS.map(id=> [ARTS[id].fx, id]));
function fxOf(run, f){ const f0 = f, o5 = isLoop(run) && own(EX.L5.FX, ART_OF.get(f)) ? EX.L5.FX[ART_OF.get(f)] : null;
  if(o5 && !(isWilds(run) && (o5.winHeal === 0 || o5.heal === 0))) f = Object.assign({}, f, o5); // EXBAL2; EXMODES: where Health is carried, what heals heals
  if(isWilds(run) && own(W.FX, ART_OF.get(f0))) f = Object.assign({}, f, W.FX[ART_OF.get(f0)]);
  if(!isLoop(run) || !(f.shells || f.winShells || f.skip || f.price)) return f;
  const o = Object.assign({}, f), few = (v, by)=> Math.max(1, Math.round(v / by));
  if(f.shells) o.shells = few(f.shells, 10); if(f.winShells) o.winShells = few(f.winShells, 6); if(f.skip) o.skip = few(f.skip, 10);
  if(f.price){ o.off = few(f.price, 10); delete o.price; } return o; }
const actNum = (run, k)=> isLoop(run) && own(EX.L5.ACT, k) ? EX.L5.ACT[k] : EX.ACT[k];
const shellsFor = run=> isWilds(run) ? W.SHELLS[(run.pending || {}).kind] || W.SHELLS.fight : isLoop(run) ? EX.L5.INCOME[Math.min(EX.L5.INCOME.length, run.act) - 1] : EX.RD.SHELLS + run.round; // a fight's Shells, won or lost
const restFor = run=> (isLoop(run) ? EX.L5.REST : EX.RD.REST) + fxSum(run, 'rest'); // a round run's Rest: more Health for the next fight
const cashOut = run=> (isLoop(run) ? EX.L5.CASH : EX.SKIP_SHELLS) + fxSum(run, 'skip');
const missionOf = (run, id)=> !own(MISSIONS, id) ? null : isLoop(run) && MISSIONS[id].state === 'shells' ? Object.assign({}, MISSIONS[id], {n: EX.L5.HOARD}) : MISSIONS[id];
function fxSum(run, k){ return fxList(run).reduce((a, f)=> a + (Number(f[k]) || 0), 0); }
const brOf = run=> Object.assign({arm:0, sh:0, mend:0}, isObj(run.br) ? run.br : {});
// One artefact of a tier drawn by the act's odds (src 'boss': the next act's), never one held or already in `skip`; the nearest tier when one runs dry.
function artRoll(run, r, src, skip, tier){
  const odds = EX.TIER_ODDS[Math.min(EX.TIER_ODDS.length - 1, run.act - 1 + (src === 'boss' ? 1 : 0))], free = id=> !has(run, id) && !(skip || []).includes(id) && !(run.v === ROUND_V && LEVEL_ONLY.has(id)) && !(isLoop(run) && EX.L5.ART_OUT.includes(id)) && !(isWilds(run) && W.ART_OUT.includes(id));
  let t = tier; if(!t){ let x = r() * odds.reduce((a, b)=> a + b, 0); t = 1; for(let i = 0; i < odds.length; i++){ x -= odds[i]; if(x < 0){ t = i + 1; break; } } }
  for(let d = 0; d < 5; d++) for(const tt of [t + d, t - d]){ const ids = RELICS.filter(id=> ARTS[id].t === tt && free(id)); if(ids.length) return pickOf(ids, r); }
  return null;
}
function artOffers(run, n, src, tag, skip){ const r = rngFor(run.seed, ...here(run), tag || 'art:' + src), out = [];
  for(let i = 0; i < n; i++){ const id = artRoll(run, r, src, (skip || []).concat(out), isLoop(run) && i ? ARTS[out[0]].t : undefined); if(!id) break; out.push(id); } return out; }
const relicOffers = (run, n, tag)=> artOffers(run, n, 'boss', tag); // the boss's pick (ROGUE3's name)
function artPrice(run, id){ return priceOf(run, EX.ART_PRICE[(ARTS[id] ? ARTS[id].t : 1) - 1]); }
function priceOf(run, base){ return Math.max(1, Math.round(base * (1 - Math.min(EX.PRICE_CAP, fxSum(run, 'price')) / 100))); }
// An artefact's once-effects land when it is gained, seeded by the stop and the artefact (no re-roll).
function gainArt(ctx, run, id){
  if(!own(ARTS, id) || has(run, id)) return false;
  const f = fxOf(run, ARTS[id].fx); run.relics.push(id); applyOnce(ctx, run, f, rngFor(run.seed, ...here(run), 'gain:' + id)); shopNow(run, f); return true;
}
function applyOnce(ctx, run, f, r){
  if(f.hp){ run.maxHp += f.hp; run.hp = Math.min(run.maxHp, run.hp + f.hp); }
  if(f.heal) run.hp = Math.min(run.maxHp, run.hp + f.heal);
  if(f.shells) run.shells += f.shells;
  if(f.floor) run.floor = Math.max(minFloor(run), run.floor + f.floor);
  if(f.lvAll) Object.keys(run.levels).forEach(k=> run.levels[k] += f.lvAll);
  if(f.lvRand && run.v !== ROUND_V) shuffle(cardsOf(run), r).slice(0, f.lvRand).forEach(k=> run.levels[k]++);
  // EXLOOK2 (2026-12-30, owner A10 "twin copies => show UI to choose 2 cards immediately"): a loop run owes the copies and takes nothing else until they are chosen
  if(f.twin && isLoop(run)){ run.twin = (run.twin | 0) + f.twin; twinLeft(ctx, run); }
  else for(let i = 0; i < (f.twin | 0); i++){ const ok = cardsOf(run).filter(k=> canAdd(ctx, run, k)); if(ok.length) run.army[pickOf(ok, r)]++; }
  for(let i = 0; i < (f.addCard | 0); i++){ const ok = cardPool(ctx, run.act, run).filter(k=> rk(ctx, k) <= 2 && canAdd(ctx, run, k)); if(ok.length) addCard(run, pickOf(ok, r)); }
}
// EXLOOK2 (2026-12-30): what an artefact says of the Shop holds in the Shop it is bought in: its Shells off and its extra way out.
function shopNow(run, f){ const q = run.pending, p = q && (q.k === 'shop' ? q : q.next); if(!isLoop(run) || !p || p.k !== 'shop') return;
  if(f.off) p.off = Math.min(EX.L5.OFF_CAP, (p.off || 0) + f.off); if(f.scout) p.path = pathFor(run); }
const twinIds = (ctx, run)=> cardsOf(run).filter(id=> canAdd(ctx, run, id));
const twinLeft = (ctx, run)=>{ if(run.twin && !twinIds(ctx, run).length) run.twin = 0; }; // nothing left to copy: the rest lapses
// A card's run add-ons beyond its boons (which stay in patches.atk / hp / add): army-wide fx, the Forge's enhancements (enh), its Tech, gained triggers.
function effOf(defs, run, id){ const d = defs[id] || {}, p = (run.patches || {})[id] || {}; return Object.assign({}, d.effects || {}, p.add || {}, p.enh || {}, own(TECH, p.tech) ? TECH[p.tech] : {}); }
function fits(defs, run, id, f){ const d = defs[id] || {}, cost = Number(d.cost) || 0; if(f === 'all') return true; if(f === 'cheap') return cost <= 0; if(f === 'big') return cost >= 2; const e = effOf(defs, run, id); // EXLOOP1: the skills are read only when asked
  return (f === 'fly' && !!e.flying) || (f === 'ground' && !e.flying) || (/^skill:/.test(f || '') && !!e[f.slice(6)]); }
function cardMods(defs, run, id, L){ // L: the run's fxList, when the caller has it
  const p = (run.patches || {})[id] || {}, out = {atk: 0, hp: 0, add: {}, trig: []};
  const put = add=> Object.keys(add || {}).forEach(k=>{ const v = add[k]; out.add[k] = typeof v === 'number' ? (Number(out.add[k]) || 0) + v : v; });
  (L || fxList(run)).forEach(f=>{ const m = f.army; if(!m || !fits(defs, run, id, m.f)) return; out.atk += m.atk || 0; out.hp += m.hp || 0; put(m.add); });
  out.atk += p.drill | 0; out.hp += p.drill | 0; // EXRULES1 (2026-12-25): a Campfire's Drill, for the next match only (roundDone clears it)
  put(isObj(p.enh) ? p.enh : null); if(own(TECH, p.tech)) put(TECH[p.tech]);
  if(Array.isArray(p.trig)) out.trig = p.trig.filter(isObj);
  return out;
}
// The add-ons on a card's effects: a number adds to a number, a skill the card has as an object keeps its own value, triggers join its own.
function mergeEffects(eff, m){
  const out = Object.assign({}, eff || {});
  Object.keys(m.add || {}).forEach(k=>{ const v = m.add[k], cur = out[k];
    if(cur == null || cur === false) out[k] = v; else if(typeof v === 'number' && typeof cur === 'number') out[k] = cur + v; });
  if((m.trig || []).length) out.triggers = (Array.isArray(out.triggers) ? out.triggers : []).concat(m.trig.map(t=> Object.assign({}, t)));
  return out;
}
// Each fight: your bramble's Armour and Shield, Lumber and opening cards, the foe's bramble and hand (capped), from the fx and the Forge's Bramble stats.
function fightMods(run, L){ const br = brOf(run); L = L || fxList(run); const sum = k=> L.reduce((a, f)=> a + (Number(f[k]) || 0), 0); // L: the run's fxList, when the caller has it (EXBAL2)
  return {arm: Math.min(EX.ARM_CAP, sum('arm') + br.arm), sh: sum('sh') + br.sh, lumber: sum('lumber'), draw: sum('draw'),
    foeHp: Math.min(EX.FOE_HP_CAP, sum('foeHp')), foeHand: Math.min(EX.FOE_HAND_CAP, sum('foeHand')),
    ...(isWilds(run) ? {hp: run.hp - EX.HP} : run.v === ROUND_V ? {hp: Math.max(EX.RD.HP[0] - fightHp(run.round), run.hp - EX.HP + (run.rest | 0))} : {})}; } // EXPASYNC2B (EXA-18): a v 4 bramble starts at fightHp + this
// (the run's Health gains, costs, heals and a Rest), never under EX.RD.HP[0] (review 12-24: Drain, Reagent and Blood Price were sized for the 50 Heart)
const fightHp = r=> Math.min(EX.RD.HP[1], EX.RD.HP[0] + r);
// 2026-12-25 (EXLOOP1 review): the next fight's round (the boss shares round BOSS.AFTER), and a Health price closes when the bramble's floor would eat part of it
const fightRound = run=> run.pending && run.pending.k === 'fight' ? run.pending.r : run.pending && run.pending.k === 'event' && run.pending.next && run.pending.next.k === 'fight' ? run.pending.next.r : run.round === EX.BOSS.AFTER && !run.boss ? run.round : run.round + 1;
const payable = (run, n)=> isWilds(run) ? run.hp > n : !isLoop(run) || fightHp(fightRound(run)) + run.hp - EX.HP + (run.rest | 0) - n >= EX.RD.HP[0];
// A fight's rules with the run's fields: day or night (the last taken wins), no mist or dark, no wind, the Tide in, and the field kinds on the right sides.
function fieldRules(rules, run){
  const r = Object.assign({}, rules || {}), L = fxList(run), ph = L.filter(f=> f.phase).map(f=> f.phase).pop();
  if(ph && !r.crushingDepths) r.phase = ph;
  if(L.some(f=> f.clear)){ delete r.dark; delete r.misty; delete r.darkCast; if(r.field === 'fog') delete r.field; }
  if(L.some(f=> f.calm)){ delete r.wind; delete r.heavyWind; delete r.crosswind; }
  if(L.some(f=> f.tide)) r.permaTide = true;
  const homeA = r.fieldKindsHome === 'A', kinds = [];
  L.forEach(f=> [].concat(f.fk || []).forEach(k=>{ if(FK[k] && !kinds.includes(k)) kinds.push(k); }));
  if(kinds.length) r.fieldKinds = [].concat(r.fieldKinds || [], kinds.map(k=>{ const e = Object.assign({id: fkId(k)}, FK[k]); delete e.me;
    e.side = (FK[k].me === 1) === homeA ? 'home' : 'away'; return e; }));
  return r;
}

// ---- ROGUE7 (2026-12-23): the activities. An option is {id, ...its roll}; OPT[id]: need (cards to pick), ok (offerable now), can (a card it
// may take; i is the pick's place), go (does it; false changes nothing). Rolls are made with the offer and saved in it, so a reload never re-rolls.
const patchOf = (run, id)=> run.patches[id] = run.patches[id] || {atk:0, hp:0, add:{}};
const statUp = (a, h)=> (ctx, run, o, [id])=>{ const p = patchOf(run, id); p.atk += a; p.hp += h; return true; };
const gives = (k, v)=> (run, id)=>{ const p = patchOf(run, id), e = p.enh = p.enh || {}; e[k] = v === true ? true : (Number(e[k]) || 0) + v; return true; };
const canBite = (ctx, run, id)=>{ const d = ctx.defs[id] || {}; return d.attack != null && d.health > 0 && lacks(ctx, run, id, 'lupus'); };
const lacks = (ctx, run, id, k)=> !effOf(ctx.defs, run, id)[k];
function transmuteTo(ctx, run, id, s){
  const want = rk(ctx, id) + 1, pool = cardPool(ctx, run.act, run).filter(k=> k !== id && canAdd(ctx, run, k)); if(!pool.length) return null;
  const gap = k=> Math.abs(rk(ctx, k) - want) + (rk(ctx, k) < want ? 0.5 : 0), best = Math.min(...pool.map(gap)), band = pool.filter(k=> gap(k) === best);
  return band[Math.floor(rngFor(run.seed, s, id)() * band.length)];
}
function dropOne(run, id){ if(!--run.army[id]){ delete run.army[id]; delete run.levels[id]; delete run.patches[id]; } }
const OPT = {
  // Laboratory: 2 of these
  mutate:{need:1, roll:(ctx, run, r)=>{ const k = pickOf(Object.keys(MUTATE), r); return {k, v: MUTATE[k]}; }, can:(ctx, run, o, id)=> o.v !== true || lacks(ctx, run, id, o.k), go:(ctx, run, o, [id])=> gives(o.k, o.v)(run, id)},
  transmute:{need:1, roll:(ctx, run, r)=> ({s: Math.floor(r() * 1e9)}), can:(ctx, run, o, id)=> !!transmuteTo(ctx, run, id, o.s),
    go:(ctx, run, o, [id])=>{ const to = transmuteTo(ctx, run, id, o.s); if(!to) return false; const L = run.levels[id]; dropOne(run, id); addCard(run, to); if(L) run.levels[to] = Math.max(run.levels[to], L); return true; }},
  clone:{need:1, can:(ctx, run, o, id)=> canAdd(ctx, run, id), go:(ctx, run, o, [id])=>{ run.army[id]++; return true; }},
  splice:{need:1, ok:(ctx, run)=> above(run), can:(ctx, run, o, id)=> run.army[id] >= 2, go:(ctx, run, o, [id])=>{ run.army[id]--; return statUp(2, 2)(ctx, run, o, [id]); }},
  distil:{need:1, ok:(ctx, run)=> above(run), go:(ctx, run, o, [id])=>{ if(!removeCard(run, id)) return false; run.shells += actNum(run, 'distil'); return true; }},
  catalyst:{need:0, roll:(ctx, run, r)=> ({s: Math.floor(r() * 1e9)}), go:(ctx, run, o)=>{ shuffle(cardsOf(run), rngFor(run.seed, o.s, 'catalyst')).slice(0, EX.ACT.catalyst).forEach(k=> run.levels[k]++); return true; }},
  stimulant:{need:1, go:statUp(2, -1)},
  compress:{need:0, ok:(ctx, run)=> run.floor > minFloor(run), go:(ctx, run)=>{ run.floor--; return true; }},
  culture:{need:0, roll:(ctx, run, r)=>{ const ok = cardPool(ctx, run.act, run).filter(k=> rk(ctx, k) <= 2 && canAdd(ctx, run, k)); return {card: ok.length ? pickOf(ok, r) : null}; },
    ok:(ctx, run, o)=> !!o.card && canAdd(ctx, run, o.card), go:(ctx, run, o)=>{ for(let i = 0; i < 2 && canAdd(ctx, run, o.card); i++) addCard(run, o.card); return true; }},
  reagent:{need:0, roll:(ctx, run, r)=> ({art: artRoll(run, r, 'act')}), ok:(ctx, run, o)=> !!o.art && !has(run, o.art) && run.hp > EX.ACT.reagent && payable(run, EX.ACT.reagent),
    go:(ctx, run, o)=>{ run.hp -= EX.ACT.reagent; return gainArt(ctx, run, o.art); }},
  stabilise:{need:1, can:(ctx, run, o, id)=> lacks(ctx, run, id, 'endurance'), go:(ctx, run, o, [id])=> gives('endurance', true)(run, id)},
  // Forge: 3 of these
  // 2026-12-25 (LABDOD1-SIM, EXA-43): a v 4 run's Health is full but after a cost, so Temper never rolls Mend there
  temper:{need:0, roll:(ctx, run, r)=> ({s: pickOf(Object.keys(BR_UP).filter(k=> (k !== 'arm' || brOf(run).arm < EX.ARM_CAP - 1) && (k !== 'mend' || run.v !== ROUND_V || isWilds(run))), r)}),
    go:(ctx, run, o)=>{ if(!BR_UP[o.s]) return false; if(o.s === 'hp'){ run.maxHp += BR_UP.hp; run.hp += BR_UP.hp; } else { const br = run.br = brOf(run); br[o.s] += BR_UP[o.s]; } return true; }},
  hone:{need:1, go:statUp(1, 1)}, reinforce:{need:1, go:(ctx, run, o, ids)=> statUp(0, actNum(run, 'reinforce'))(ctx, run, o, ids)}, sharpen:{need:1, go:statUp(2, 0)},
  tech:{need:1, roll:(ctx, run, r)=> ({t: pickOf(Object.keys(TECH), r)}), can:(ctx, run, o, id)=> !(run.patches[id] || {}).tech, go:(ctx, run, o, [id])=>{ patchOf(run, id).tech = o.t; return true; }},
  refit:{need:1, roll:(ctx, run, r)=> ({t: pickOf(Object.keys(TECH), r)}), ok:(ctx, run, o)=> cardsOf(run).some(id=> OPT.refit.can(ctx, run, o, id)),
    can:(ctx, run, o, id)=>{ const t = (run.patches[id] || {}).tech; return !!t && t !== o.t; }, go:(ctx, run, o, [id])=>{ run.patches[id].tech = o.t; return true; }},
  strip:{need:1, ok:(ctx, run)=> cardsOf(run).some(id=> (run.patches[id] || {}).tech), can:(ctx, run, o, id)=> !!(run.patches[id] || {}).tech,
    go:(ctx, run, o, [id])=>{ delete run.patches[id].tech; run.shells += actNum(run, 'strip'); return true; }},
  enhance:{need:1, roll:(ctx, run, r)=>{ const k = pickOf(Object.keys(ENHANCE), r); return {k, v: ENHANCE[k]}; }, go:(ctx, run, o, [id])=> gives(o.k, o.v)(run, id)},
  anneal:{need:1, go:(ctx, run, o, [id])=>{ run.levels[id]++; return true; }},
  plating:{need:0, go:(ctx, run)=>{ run.maxHp += EX.ACT.plating; run.hp += EX.ACT.plating; return true; }},
  fletch:{need:1, can:(ctx, run, o, id)=> lacks(ctx, run, id, 'reach'), go:(ctx, run, o, [id])=> gives('reach', true)(run, id)},
  whet:{need:0, ok:(ctx, run)=> run.v !== ROUND_V || (run.fx || []).filter(f=> JSON.stringify(f) === WHET).length < EX.ACT.whet, go:(ctx, run)=>{ run.fx = (run.fx || []).concat([JSON.parse(WHET)]); return true; }},
  // Altar: 2 of these, from different ways (Bestow, Sacrifice, Consume)
  blessing:{c:'bestow', need:0, roll:(ctx, run, r)=> ({art: artRoll(run, r, 'act')}), ok:(ctx, run, o)=> !!o.art && !has(run, o.art), go:(ctx, run, o)=> gainArt(ctx, run, o.art)},
  anoint:{c:'bestow', need:1, go:(ctx, run, o, [id])=> gives('shield', actNum(run, 'anoint'))(run, id)},
  vigil:{c:'bestow', need:1, can:(ctx, run, o, id)=> !((run.patches[id] || {}).trig || []).some(t=> t.on === 'onKill' && t.do === 'buff'),
    go:(ctx, run, o, [id])=>{ const p = patchOf(run, id); p.trig = (p.trig || []).concat([{on:'onKill', do:'buff', amount:1, amount2:1, who:'self'}]); return true; }},
  grace:{c:'bestow', need:0, ok:(ctx, run)=> run.hp < run.maxHp, go:(ctx, run)=>{ run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * EX.ACT.grace)); return true; }},
  bloodPrice:{c:'sacrifice', need:0, roll:(ctx, run, r)=> ({art: artRoll(run, r, 'boss')}), ok:(ctx, run, o)=> !!o.art && !has(run, o.art) && run.maxHp > 3 * EX.ACT.bloodPrice && payable(run, Math.max(0, run.hp - (run.maxHp - EX.ACT.bloodPrice))),
    go:(ctx, run, o)=>{ run.maxHp -= EX.ACT.bloodPrice; run.hp = Math.max(1, Math.min(run.hp, run.maxHp)); return gainArt(ctx, run, o.art); }},
  offering:{c:'sacrifice', need:1, roll:(ctx, run, r)=> ({art: artRoll(run, r, 'act')}), ok:(ctx, run, o)=> above(run) && !!o.art && !has(run, o.art),
    go:(ctx, run, o, [id])=> removeCard(run, id) && gainArt(ctx, run, o.art)},
  tithe:{c:'sacrifice', need:0, ok:(ctx, run)=> run.shells >= EX.ACT.tithe, go:(ctx, run)=>{ run.shells -= EX.ACT.tithe; Object.keys(run.levels).forEach(k=> run.levels[k]++); return true; }},
  vow:{c:'sacrifice', need:0, ok:(ctx, run)=> armySize(run) > run.floor, go:(ctx, run)=>{ run.floor++; run.fx = (run.fx || []).concat([{picks:1}]); return true; }},
  // 2026-12-25 (EXRULES1, from LABDOD1-SIM): a v 4 run halves the given-up card as its tile shows it (shown: Level 10 with its add-ons); was its Level 1 stats
  devour:{c:'consume', need:2, ok:(ctx, run)=> above(run) && cardsOf(run).length >= 2,
    go:(ctx, run, o, [a, b])=>{ const d = run.v === ROUND_V ? shown(ctx, run, a) : ctx.defs[a] || {}; if(a === b || !removeCard(run, a) || !own(run.army, b)) return false;
      const half = v=> (run.v === ROUND_V ? Math.floor : Math.ceil)((Number(v) || 0) / 2); /* 2026-12-25 (LABDOD1-SIM, EXA-44): a v 4 run rounds down */ return statUp(half(d.attack), half(d.health))(ctx, run, o, [b]); }},
  drain:{c:'consume', need:1, ok:(ctx, run)=> run.hp > EX.ACT.drain && payable(run, EX.ACT.drain), go:(ctx, run, o, ids)=>{ run.hp -= EX.ACT.drain; return statUp(3, 0)(ctx, run, o, ids); }},
  essence:{c:'consume', need:1, ok:(ctx, run)=> above(run), go:(ctx, run, o, [id])=>{ if(!removeCard(run, id)) return false; run.maxHp += EX.ACT.essence; run.hp += EX.ACT.essence; return true; }},
  meltdown:{c:'consume', need:0, roll:(ctx, run, r)=>{ const held = run.relics.filter(id=> ARTS[id] && ARTS[id].t < 5).sort(); if(!held.length) return {lose: null, art: null};
      const lose = pickOf(held, r); return {lose, art: artRoll(run, r, 'act', [], ARTS[lose].t + 1)}; },
    ok:(ctx, run, o)=> !!o.lose && has(run, o.lose) && !!o.art && !has(run, o.art), go:(ctx, run, o)=>{ run.relics = run.relics.filter(x=> x !== o.lose); return gainArt(ctx, run, o.art); }},
  // Campfire: Rest always, and 2 of these (a v 2 run: Train, Cook, Kindle; a v 4 run: Cook, Kindle, Drill, Tales)
  // EXLUPUS1: the Curse of Lupus: a creature (every copy) turns into a 5/10 wolf when it dies, once a match a copy (the engine's effects.lupus). The same gift at three prices, two rolled a
  // visit: a debt its wolf's death takes from your bramble, a gaunter body, or another card fed to the pack (Devour's order: the prey first)
  lupusDebt:{need:1, can:(ctx, run, o, id)=> canBite(ctx, run, id), go:(ctx, run, o, [id])=> gives('lupus', actNum(run, 'lupusDebt'))(run, id)},
  lupusGaunt:{need:1, can:(ctx, run, o, id)=> canBite(ctx, run, id), go:(ctx, run, o, [id])=> statUp(-actNum(run, 'lupusGaunt'), -actNum(run, 'lupusGaunt'))(ctx, run, o, [id]) && gives('lupus', true)(run, id)},
  lupusPrey:{need:2, ok:(ctx, run)=> above(run) && cardsOf(run).length >= 2, can:(ctx, run, o, id, i)=> i === 0 || canBite(ctx, run, id),
    go:(ctx, run, o, [a, b])=> a !== b && removeCard(run, a) && own(run.army, b) && gives('lupus', true)(run, b)},
  train:{need:2, go:(ctx, run, o, ids)=>{ ids.forEach(id=> run.levels[id]++); return true; }},
  cook:{need:0, go:(ctx, run)=>{ const n = actNum(run, 'cook'); run.maxHp += n; run.hp += n; return true; }},
  kindle:{need:1, ok:(ctx, run)=> above(run), go:(ctx, run, o, [id])=> removeCard(run, id)},
  // EXRULES1 (2026-12-25, EXA-CAMP; DESIGN5 Campfire boards): Drill, a unit +drill/+drill for the next match (labdod.js probe, 271 visits: -0.9 against Rest;
  // two cards were +4.6 and pushed Rest out); Tales, every secondary mission for a new one (never the one it was; the primary stays)
  drill:{need:1, ok:(ctx, run)=> run.v === ROUND_V, can:(ctx, run, o, id)=>{ const d = ctx.defs[id] || {}; return d.attack != null || d.health != null; },
    go:(ctx, run, o, ids)=>{ ids.forEach(id=>{ const p = patchOf(run, id); p.drill = (p.drill | 0) + actNum(run, 'drill'); }); return true; }},
  tales:{need:0, ok:(ctx, run)=> run.v === ROUND_V && (run.missions || []).some(m=> own(MISSIONS, m.id) && !MISSIONS[m.id].p),
    go:(ctx, run)=>{ const old = run.missions.filter(m=> !MISSIONS[m.id].p).map(m=> m.id); run.missions = run.missions.filter(m=> MISSIONS[m.id].p);
      old.forEach(()=>{ const held = run.missions.map(m=> m.id), ids = Object.keys(MISSIONS).filter(id=> !MISSIONS[id].p && !held.includes(id) && !old.includes(id));
        if(ids.length) run.missions.push({id: pickOf(ids, rngFor(run.seed, 'mission', run.given++)), got: 0}); });
      run.shells += actNum(run, 'tales'); return true; }}, // EXBAL2 (2026-12-25): and 3 Shells in a loop 5 run, where swapping missions alone was worth half a Cook
};
// EXRULES1 (2026-12-25): a card as its v 4 tile shows it and the fight deals it: its Level 10 stats (ctx.lv10(id) -> {attack, health}; the page's and the tools'
// ctx give it, from the page's statsBeyondLevel; a ctx without it, the printed stats) with its own patches and the run's add-ons (expeditionArmyDeck's sums).
function shown(ctx, run, id){ const b = ctx.defs[id] || {}, L = (ctx.lv10 && ctx.lv10(id)) || b, p = run.patches[id] || {}, m = cardMods(ctx.defs, run, id);
  return {attack: b.attack == null ? null : Math.max(0, (Number(L.attack) || 0) + (p.atk || 0) + m.atk), health: b.health == null ? null : Math.max(1, (Number(L.health) || 0) + (p.hp || 0) + m.hp)}; }
const POOLS = {lab:['mutate', 'transmute', 'clone', 'splice', 'distil', 'catalyst', 'stimulant', 'compress', 'culture', 'reagent', 'stabilise'],
  forge:['temper', 'hone', 'reinforce', 'sharpen', 'tech', 'refit', 'strip', 'enhance', 'anneal', 'plating', 'fletch', 'whet'],
  altar:['blessing', 'anoint', 'vigil', 'grace', 'bloodPrice', 'offering', 'tithe', 'vow', 'devour', 'drain', 'essence', 'meltdown'], camp:['train', 'cook', 'kindle', 'drill', 'tales'], temple: Object.keys(TEMPLE), moon:['lupusDebt', 'lupusGaunt', 'lupusPrey']};
const V4_ONLY = ['drill', 'tales']; // EXRULES1 (2026-12-25): a v 2 Campfire keeps Train, Cook and Kindle
const optOk = (ctx, run, o)=> !isObj(o) ? false : own(TEMPLE, o.id) ? !(run.field || []).includes(o.id) : own(OPT, o.id) && (!OPT[o.id].ok || OPT[o.id].ok(ctx, run, o)) && (!OPT[o.id].need || cardsOf(run).some(id=> optCan(ctx, run, o, id, 0)));
const optCan = (ctx, run, o, id, i)=> own(run.army, id) && (!OPT[o.id].can || OPT[o.id].can(ctx, run, o, id, i));
// A visit's options: n from the pool (more with the run's `options`), each rolled now; the Altar and the Temple first take one from each way / group.
// The Campfire's two are drawn as they come (one may be closed, as Kindle at the floor), the others only from what can be done now.
function actOffers(ctx, run, kind){
  const r = rngFor(run.seed, ...here(run), 'act:' + kind), n = (isLoop(run) && own(EX.L5.ACT_N, kind) ? EX.L5.ACT_N[kind] : EX.ACT_N[kind]) + (kind === 'camp' ? 0 : fxSum(run, 'options') + (isWilds(run) ? W.MORE : 0));
  const make = id=> Object.assign({id}, OPT[id] && OPT[id].roll ? OPT[id].roll(ctx, run, r) : {}), pool = POOLS[kind].filter(id=> run.v !== ROUND_V ? !V4_ONLY.includes(id) : !NO_LEVEL.includes(id) && !V4_OUT.includes(id) && !(isLoop(run) && LOOP_OUT.includes(id)) && !(isWilds(run) && id === 'tales'));
  if(kind === 'camp') return shuffle(pool, r).slice(0, n).map(make);
  const group = id=> kind === 'altar' ? OPT[id].c : kind === 'temple' ? TEMPLE[id].c : '', out = [];
  const cand = shuffle(pool, r).map(make).filter(o=> optOk(ctx, run, o));
  if(kind === 'altar' || kind === 'temple') cand.forEach(o=>{ if(out.length < n && !out.some(x=> group(x.id) === group(o.id))) out.push(o); });
  cand.forEach(o=>{ if(out.length < n && !out.includes(o)) out.push(o); });
  return out;
}
// The cards an option's i-th pick may take (the app's chooser).
function optTargets(ctx, run, o, i){ return isObj(o) && own(OPT, o.id) ? cardsOf(run).filter(id=> optCan(ctx, run, o, id, i | 0)) : []; }
// Run one option: its picks checked first, then done; false leaves the run as it was (the save is the caller's copy, so a half-done go is thrown away).
function runOpt(ctx, run, o, c){
  if(!isObj(o)) return false;
  if(own(TEMPLE, o.id)){ if((run.field = Array.isArray(run.field) ? run.field : []).includes(o.id)) return false; run.field.push(o.id); return true; }
  const spec = own(OPT, o.id) ? OPT[o.id] : null; if(!spec || !optOk(ctx, run, o)) return false;
  const ids = spec.need === 0 ? [] : spec.need === 1 ? [c.card] : Array.isArray(c.cards) ? c.cards.slice() : [];
  if(ids.length !== spec.need || new Set(ids).size !== ids.length || !ids.every((id, i)=> typeof id === 'string' && optCan(ctx, run, o, id, i))) return false;
  const before = JSON.stringify(run), ok = spec.go(ctx, run, o, ids);
  if(!ok){ const back = JSON.parse(before); Object.keys(run).forEach(k=> delete run[k]); Object.assign(run, back); }
  return !!ok;
}
// Deck shape after a boss (spec 4e); Recruit a Leader waits for the Leader pool (stage 8).
function shapeOffers(ctx, run){
  const ids = Object.keys(run.army), size = armySize(run);
  const ok = {lean: run.floor > EX.MIN_FLOOR, trim: size > run.floor, twin: ids.some(id=> canAdd(ctx, run, id)), prime: size > run.floor && ids.some(id=> run.army[id] >= 2)};
  return shuffle(Object.keys(ok).filter(k=> ok[k]), rngFor(run.seed, ...here(run), 'shape')).slice(0, 3);
}
function applyShape(ctx, run, kind, id){
  if(kind === 'lean'){ if(run.floor <= EX.MIN_FLOOR) return false; run.floor--; return true; }
  if(!own(run.army, id)) return false;
  if(kind === 'trim') return removeCard(run, id);
  if(kind === 'twin'){ if(!canAdd(ctx, run, id)) return false; run.army[id]++; return true; }
  if(kind === 'prime' && run.army[id] >= 2 && armySize(run) > run.floor){ run.army[id]--; run.levels[id]++; return true; }
  return false;
}
function addCard(run, id){ run.army[id] = (run.army[id] || 0) + 1; if(run.v !== ROUND_V) run.levels[id] = Math.max(run.levels[id] || 0, armyLevel(run)); } // a v 4 card has no level (Level 10)
function removeCard(run, id){ if(!own(run.army, id) || armySize(run) <= run.floor) return false; if(!--run.army[id]){ delete run.army[id]; delete run.levels[id]; delete run.patches[id]; } return true; }
function armySize(run){ return Object.values(run.army).reduce((a, b)=> a + b, 0); }
function armyLevel(run){ return 1 + run.bosses; }
function relicRanks(run){ const out = {}; run.relics.forEach(id=>{ if(PERK_TOP[id]) out[id] = PERK_TOP[id]; }); return out; }
function score(run){ const S = EX.SCORE; return run.v === ROUND_V && !isWilds(run) ? S.win * run.wins + S.goal * (run.boss ? run.boss.met.length : 0) + S.mission * run.mdone + S.heart * run.hearts // EXPASYNC2B
  : S.act * run.bosses + S.stop * run.done + Math.max(0, run.hp); }

// v: ROUND_V for the round track (day: the app's dungeonDayIndex; the leader pick waits at once, the starter comes with the leader); else a v 2 map run, as the app starts today.
// opts (EXMODES): mode 'wilds' (loop 5 only; else 'rivals'), step its difficulty step.
// opts (v 4, owner 17:09 for EXPUNLOCK1 / ranks): {unlocked: {leaders?, cards?} (lists of ids; a list left out: all of that kind), ranked: true | false}.
function newRun(seed, starter, now, v, day, opts){
  const loop = v === LOOP_V, round = loop || v === ROUND_V, wild = loop && !!opts && opts.mode === 'wilds', army = round ? {} : starterArmy(starter); if(!army) return null;
  const levels = {}; Object.keys(army).forEach(id=> levels[id] = 1);
  const run = {v: round ? ROUND_V : 2, id: String(seed) + '@' + (Number(now) || 0), seed: String(seed), starter: round ? null : starter, army, floor: loop ? EX.L5.FLOOR[0] : round ? EX.MIN_FLOOR : EX.FLOOR, levels, patches:{}, boons:[], leader:null, relics:[], field:[], fx:[], br:{arm:0, sh:0, mend:0}, shells:0, hp: EX.HP, maxHp: EX.HP,
    act:1, row:0, lane:-1, path:'', bosses:0, done:0, pending:null, over:null, daily:null, counted:false, updatedAt: Number(now) || 0};
  if(round){ day = Number(day) || 0; const d = dayOf(wild ? 'wilds:' + seed : day), U = unlockedOf(opts && opts.unlocked), lead = U && U.leaders ? d.order.filter(id=> U.leaders.includes(id)).slice(0, EX.START.CHARS) : d.leaders;
    Object.assign(run, {day, twist: d.twist, unlocked: U, ranked: !!(opts && opts.ranked), opps: [], round: 1, wins: 0, losses: 0, draws: 0, hearts: EX.HEARTS, fights: 0, missions: [], given: 0, mdone: 0, owed: 0, rest: 0, boss: null, log: []}, loop ? {loop: LOOP_V, nums: NUMS, ch: 2 /* BOAST1: runs begun before it have 1 and meet no boast */, sys: wild ? SYSTEMS[0] /* unused there */ : systemsFor(day, 1, EX.L5.CH.moon ? SYSTEMS : SYSTEMS.slice(0, 5))[0], held: null, mode: wild ? 'wilds' : 'rivals'} : {});
    if(wild) Object.assign(run, {step: Math.max(0, Math.min(STEPS.length, Number(opts.step) | 0)), hearts: MODES.wilds.hearts, ranked: false}); else { giveMission(run, true); giveMission(run, false); } run.pending = {k:'leader', o: lead.length ? lead : d.leaders}; } // the day's order among the unlocked leaders
  return run;
}
function touch(run, now){ run.updatedAt = Math.max(Number(now) || 0, (run.updatedAt || 0) + 1); return true; }
// The stops the next step may take: any lane on row 1, the same or a neighbouring one after, the boss alone on row 4.
function reachable(run){
  if(run.over || (isWilds(run) ? !run.pending || run.pending.k !== 'map' : run.pending || run.v === ROUND_V)) return []; // EXMODES: a Wilds run waits on its map
  const row = run.row + 1, map = mapOf(run)[run.act - 1];
  if(row === rowsOf(run)) return [{row, lane: 1, kind: 'boss'}];
  const lanes = row === 1 || (isWilds(run) && fxSum(run, 'scout')) ? [0, 1, 2] : [run.lane - 1, run.lane, run.lane + 1].filter(l=> l >= 0 && l < EX.LANES);
  return lanes.map(lane=> ({row, lane, kind: map[row - 1][lane]}));
}
function fightPending(ctx, run, kind){
  return {k:'fight', kind, seed: Gh().hashStr([run.seed, ...here(run), 'fight', kind].join('|')), foe: kind === 'rival' ? {ghost: EX.RIVAL_STAGE[run.act - 1]} : foeFor(ctx, run, kind, run.row, run.lane)};
}
function enter(ctx, run, lane, now){
  const s = reachable(run).find(x=> x.lane === lane); if(!s) return false;
  run.row = s.row; run.lane = lane; run.path += lane;
  run.pending = openStop(ctx, run, s.kind);
  return touch(run, now);
}
// A stop's offers, made once (a map step or a v 3 door).
function openStop(ctx, run, kind){
  if(kind === 'camp') return run.v === 1 ? {k:'camp'} : {k:'camp', o: actOffers(ctx, run, 'camp')}; // ROGUE7: Rest, and 2 of Train, Cook, Kindle (v 4: Cook, Kindle, Drill, Tales)
  if(isWilds(run) && ['fight', 'elite', 'boss'].includes(kind)) return wildFight(run, kind); // EXMODES
  if(kind === 'event') return isWilds(run) ? {k:'event', id: pickOf(WILD_EVENTS, rngFor(run.seed, ...here(run), 'event')).id} : {k:'event', id: EVENTS[Math.floor(rngFor(run.seed, ...here(run), 'event')() * EVENTS.length)].id};
  if(POOLS[kind]) return {k:'act', a: kind, o: actOffers(ctx, run, kind)}; // ROGUE7: the Laboratory, Forge, Altar and Temple
  if(isLoop(run) && (kind === 'shop' || kind === 'peddler')) return openShop(ctx, run);
  if(kind !== 'peddler' && kind !== 'shop') return fightPending(ctx, run, kind);
  // ROGUE7 (owner v0.2 Shop): 3 cards and Trim always, 3 more cards and Lean Army (the floor -1) at random, a boon and an artefact; the run's discounts
  const svc = rngFor(run.seed, ...here(run), 'shop:svc'), more = svc() < EX.SHOP.more, lean = svc() < EX.SHOP.lean && run.floor > EX.MIN_FLOOR;
  const stock = cardOffers(ctx, run, 'shop', more ? 6 : 3).map(id=> ({t:'card', id, price: priceOf(run, EX.PRICE.card[Math.min(3, Math.max(0, rk(ctx, id) - 1))])}));
  boonOffers(ctx, run, 1, 'shopboon').forEach(o=> stock.push({t:'boon', o, price: priceOf(run, EX.PRICE.boon)}));
  artOffers(run, 1, 'act', 'relic').forEach(id=> stock.push({t:'relic', id, price: artPrice(run, id)}));
  if(lean) stock.push({t:'lean', price: priceOf(run, EX.SHOP.leanPrice)});
  return {k:'shop', stock: stock.concat([{t:'trim', price: priceOf(run, EX.PRICE.trim)}]), sold:[]};
}

// ---- EXPASYNC2B (2026-12-24, owner 12-24 16:08 and 16:17; docs/design/expedition-async-2026-12-24.md section 6; EXA-10..19): the v 4 round track.
// Start: a leader of 4 (a Natural Leader, Rare to Super Rare; its starter's 9 Commons are the fixed base), then PICK of OFFER Commons. A round: its fight
// (3 hearts: a loss costs one, a draw nothing), Shells, a card pick (take one or pass), the missions, then one activity; the CPU boss after round 5;
// the run is won at WIN match wins (then Endless or Rest here) and lost at 0 hearts.
// The day (the app's dungeonDayIndex) fixes the structure for every run that day: the twist, the 4 leaders, the activity after each round, the boss and
// its goals. The run's seed draws what each pick shows: the starting cards, card picks, activity options, Shop stock, missions (owner 16:17, EXA-17).
// The leaders and the starter whose Commons are their base (a list, not a scan of the cards, so a card change never re-deals an old day).
const LEADERS = {'legate-of-rivergate': 'riverbank', 'wandering-traveller': 'riverbank', 'gold-throat-elder': 'skyward', 'yeti-chieftain': 'skyward',
  'wolfsbane-alpha': 'bogland', 'wandering-mage': 'bogland'};
// 2026-12-24 (EXPLEAD1, EXA-35): a leader's own 9 Commons where its starter's (baseOf) let the leader decide the run; the leader cards stay as they are
// (shared with the RPG). Mean wins on the starters' bases (tools/rogue/async.js --even, days 600-609, 120 runs each): Elder 6.4, Wolfsbane 5.0, Yeti 4.3, Legate 2.8, Mage 2.2, Traveller 0.8;
// the bird-kin Elder (Esprit) keeps one bird; Yeti half Riverbank, half Skyward; Wolfsbane the bog's smallest; the vanilla Traveller cheap Commons from farther
// roads; the Mage the Skyward's with a Gale Swift; Legate keeps the Riverbank's. After (same measure): 3.1-4.3 a leader, field 3.66; reach 10 3-8% (field 6%).
const LEADER_BASE = {
  'gold-throat-elder': {'kittiwake-flock': 1, 'limpet-clinger': 2, 'conch-crawler': 2, 'raft-spider': 2, 'water-vole': 2},
  'wolfsbane-alpha': {'springtail-hopper': 2, 'cricket-drummer': 2, 'red-backed-salamander': 2, 'bramble-sprout': 2, 'mole-cricket-megaphone': 1},
  'wandering-traveller': {'cave-pseudoscorpion': 2, 'feral-tomcat': 2, 'gale-swift': 2, 'kittiwake-flock': 2, 'krill-swarm': 1},
  'yeti-chieftain': {'kittiwake-flock': 2, 'cormorant': 2, 'water-vole': 2, 'raft-spider': 1, 'limpet-clinger': 1, 'conch-crawler': 1},
  'wandering-mage': {'kittiwake-flock': 2, 'cormorant': 2, 'gannet-nestweaver': 1, 'skylark': 1, 'shell-drop-gull': 2, 'gale-swift': 1}};
// EXPLEAD1 (EXA-36): a leader's extra bramble Health in every fight (its run starts at EX.HP + this: fightMods; never under 14), where no base evened it out:
// Wolfsbane stayed ahead on any base (59-67% of duels), the Traveller behind (17-50%).
const LEADER_HP = {'wandering-traveller': 6, 'wolfsbane-alpha': -10};
// EXPASYNC2B (owner 17:09, for EXPUNLOCK1): what a player has unlocked, as given ({leaders?, cards?}: sorted id lists), or null for everything.
function unlockedOf(u){ if(!isObj(u)) return null; const out = {}, ids = a=> Array.isArray(a) ? [...new Set(a.filter(x=> typeof x === 'string'))].sort() : null;
  ['leaders', 'cards'].forEach(k=>{ const v = ids(u[k]); if(v) out[k] = v; }); return Object.keys(out).length ? out : null; }
// The day's twist: a field or a rule tweak in the run's effect language (fx).
const TWISTS = {sunlit:{phase:'day'}, moonlit:{phase:'night'}, highWater:{tide:1}, mendingGround:{fk:'mend'}, raptorRoost:{fk:'raptors'}, nettles:{fk:'sting'},
  bounty:{winShells:8}, plenty:{picks:1}, bargains:{price:20}, vanguard:{draw:1}};
// EXLUPUS1: a match's sky, the same for both sides; told with the map, so what you buy can answer it. A function of (day, round): everyone that day, and both players of a pairing,
// meets the same. Round 1 is clear; never the same twice in a row.
const SKIES = {clear:{}, rain:{fk:'mend'}, hail:{fk:'sting'}, sun:{phase:'day'}, moon:{phase:'night'}, tide:{tide:1}, spring:{fk:'hardy'}, frost:{fk:'chill'}};
function skyOf(day, r){ const ks = Object.keys(SKIES); let out = 'clear'; for(let k = 2; k <= r; k++) out = pickOf(ks.filter(x=> x !== out), rngFor('expedition-day', day, 'sky', k)); return out; }
// its rule on the match, once for the whole field (the engine's own side 'both')
function skyRules(r, k){ const f = own(SKIES, k) ? SKIES[k] : {}; if(f.phase && !r.crushingDepths) r.phase = f.phase; if(f.tide) r.permaTide = true;
  if(f.fk){ const e = Object.assign({id: 'sky' + k[0].toUpperCase() + k.slice(1)}, FK[f.fk]); delete e.me; r.fieldKinds = [].concat(r.fieldKinds || [], e); } return r; }
const skyAt = (run, r)=> isLoop(run) && !isWilds(run) && run.ch && EX.L5.CH.sky ? skyOf(run.day, r) : null;
// A fight check: the fight's fact k (fightFacts) within [min, max], and won when win. The boss's goals (EX.BOSS.GOALS of these a day):
const GOALS = {keep3:{k:'alive', min:3}, noLoss:{k:'lost', max:0}, firstBlood:{k:'firstKill', min:1, max:2}, slayer:{k:'kills', min:5}, wall:{k:'hqLost', max:10},
  hold:{k:'turns', min:8}, swift:{k:'turns', max:8, win:true}};
// Missions. p: primary (an artefact pick), over fights (sum: a fact added up) or the run's state; else secondary (EX.MISSION.SHELLS): one fight's check or a state.
const MISSIONS = {wins3:{p:1, sum:'won', n:3}, kills12:{p:1, sum:'kills', n:12}, played20:{p:1, sum:'played', n:20}, arts4:{p:1, state:'arts', n:4}, army16:{p:1, state:'army', n:16},
  flawless:{fight:{k:'lost', max:0, win:true}}, crowd:{fight:{k:'alive', min:4}}, quick:{fight:{k:'turns', max:6, win:true}}, firstStrike:{fight:{k:'firstKill', min:1, max:1}},
  bulwark:{fight:{k:'hqLost', max:5, win:true}}, hoard:{state:'shells', n:100}};
const FACTS = ['turns', 'alive', 'lost', 'kills', 'firstKill', 'hqLost', 'played'];
function factsOf(x){ if(!isObj(x)) return null; const f = {}; FACTS.forEach(k=> f[k] = Math.max(0, Math.min(999, Math.floor(Number(x[k]) || 0)))); return f; }
// A fight's facts from the engine's events (roundStart, death, play; side 'A' or 'B') and end = {alive, hqLost}, the board as the fight ended.
function fightFacts(events, side, end){
  const f = {turns: 0, lost: 0, kills: 0, firstKill: 0, played: 0};
  (Array.isArray(events) ? events : []).forEach(e=>{ if(!isObj(e)) return;
    if(e.type === 'roundStart') f.turns = Math.max(f.turns, e.round | 0);
    else if(e.type === 'death' && !e.revives){ if(e.side === side) f.lost++; else { f.kills++; f.firstKill = f.firstKill || Math.max(1, f.turns); } }
    else if(e.type === 'play' && e.side === side) f.played++; });
  return factsOf(Object.assign(f, isObj(end) ? {alive: end.alive, hqLost: end.hqLost} : {}));
}
const meets = (g, F)=> isObj(g) && (!g.win || F.won === 1) && F[g.k] >= (g.min == null ? -Infinity : g.min) && F[g.k] <= (g.max == null ? Infinity : g.max);
const actOf = r=> Math.min(EX.TIER_ODDS.length, Math.ceil(r / EX.RD.ACT));
const pickW = (W, r)=>{ const ks = Object.keys(W); let x = r() * ks.reduce((t, k)=> t + W[k], 0); return ks.find(k=> (x -= W[k]) < 0) || ks[ks.length - 1]; };
// The day's structure: the twist, the leaders offered, the featured activity, the boss's goals.
function dayOf(day){ const r = rngFor('expedition-day', day), tw = Object.keys(TWISTS);
  const twist = tw[Math.floor(r() * tw.length)], order = shuffle(Object.keys(LEADERS), r);
  return {twist, order, leaders: order.slice(0, EX.START.CHARS), feature: pickOf(Object.keys(EX.RD.ACTS), r),
    goals: shuffle(Object.keys(GOALS), r).slice(0, EX.BOSS.GOALS)}; }
// The day's boss: a road boss node on Maps BOSS.MAPS.
function bossFor(ctx, day, loop){ const out = [], [lo, hi] = EX.BOSS.MAPS, maps = loop ? EX.L5.BOSS : Array.from({length: hi - lo + 1}, (_, i)=> lo + i);
  for(const n of maps){ const m = ctx.road[n]; if(m) (m.nodes.boss || []).forEach(node=> out.push({map: n, id: m.id, node})); }
  return out.length ? out[Math.floor(rngFor('expedition-day', day, 'boss')() * out.length)] : null; }
// The activity after round r: a function of (day, r) alone. The bag (EX.RD.BAG, EXA-40), else by weight with the Temple at most once in a block of ACT rounds.
function activityFor(day, r){
  if(EX.RD.BAG) return bagFor(day, r);
  const W = Object.assign({}, EX.RD.ACTS); W[dayOf(day).feature] *= EX.RD.FEATURE; let temple = false, out = null;
  for(let k = (Math.ceil(r / EX.RD.ACT) - 1) * EX.RD.ACT + 1; k <= r; k++){ const w = Object.assign({}, W); if(temple) delete w.temple;
    out = pickW(w, rngFor('expedition-day', day, 'act', k)); temple = temple || out === 'temple'; }
  return out;
}
// LABDOD1-SIM (2026-12-25, SPREAD1-EX): the bag. Each round takes the first activity left in the bag that is not the last one dealt; an empty bag (or one
// holding only that) takes a fresh shuffle of the six and the featured one. A function of (day, r) alone, as the weights were.
function bagFor(day, r){
  const kinds = Object.keys(EX.RD.ACTS).concat([dayOf(day).feature]); let left = [], prev = null, refills = 0;
  for(let k = 1; k <= r; k++){ let i = left.findIndex(x=> x !== prev);
    if(i < 0){ left = left.concat(shuffle(kinds, rngFor('expedition-day', day, 'bag', refills++))); i = left.findIndex(x=> x !== prev); }
    prev = left.splice(i, 1)[0]; }
  return prev; }
// ---- EXLOOP1 (2026-12-25, owner 12-25 10:58): loop 5's systems and Shop (docs/design/exloop1-2026-12-25.md).
const SYSTEMS = ['lab', 'forge', 'altar', 'camp', 'temple', 'moon'], sysOf = run=> run.ch && EX.L5.CH.moon ? SYSTEMS : SYSTEMS.slice(0, 5); // EXLUPUS1: + moon
// The two systems the day offers after fight b: dealt in pairs from a bag of the five and the day's featured one (the Shop's day features another), no two
// pairs in a row sharing one. A function of (day, b), so a day's routes are the same for everyone.
function systemsFor(day, b, all){ const SYSTEMS5 = all || SYSTEMS;
  const f = dayOf(day).feature, kinds = SYSTEMS5.concat([own(POOLS, f) ? f : pickOf(SYSTEMS5, rngFor('expedition-day', day, 'feature5'))]); let left = [], prev = [], refills = 0;
  for(let k = 1; k <= b; k++){ const pair = [];
    while(pair.length < 2){ const i = left.findIndex(x=> !prev.includes(x) && !pair.includes(x));
      if(i < 0) left = left.concat(shuffle(kinds, rngFor('expedition-day', day, 'pairs', refills++))); else pair.push(left.splice(i, 1)[0]); }
    prev = pair; }
  return prev; }
// The ways out of this Shop: the day's pair for after the next fight, never the system just here; one more with the run's scout.
// EXLOOK2: the ways after fight b, the same however it got there, so what the map shows ahead stays true.
function waysAt(run, b){ const pair = systemsFor(run.day, b, sysOf(run));
  return pair.concat(shuffle(sysOf(run), rngFor('expedition-day', run.day, 'way', b)).filter(x=> !pair.includes(x))).slice(0, EX.L5.WAYS + (fxSum(run, 'scout') ? 1 : 0)); }
// The path map's rows (the page draws them), from the fight to come (now: it can be chosen), then ahead more: [{b, boss, now, ways}].
function mapView(run, ahead){ if(!isLoop(run)) return null; const p = run.pending || {}, now = p.k === 'way' || p.k === 'shop' ? p : p.next && p.next.k === 'shop' ? p.next : null, from = run.fights + 1;
  return Array.from({length: ahead + 1}, (_, i)=> ({b: from + i, boss: !i && now ? !!now.next : from + i === EX.BOSS.AFTER + 1, sky: (!i && now ? !!now.next : from + i === EX.BOSS.AFTER + 1) ? null : skyAt(run, from + i - (from + i > EX.BOSS.AFTER ? 1 : 0)), now: !i && !!now, ways: i || !(now || p.k === 'fight') ? waysAt(run, from + i) : now ? now.path.slice() : [run.sys]})); }
function chooseWay(run, p, c){ const to = c.leave ? item(p.path, c.path) : null; if(!to) return false; run.sys = to; run.pending = roundFight(run); return true; }
function pathFor(run){ return isWilds(run) ? [] : waysAt(run, run.fights + 1); }
// A card taken or bought may take another's place (out: one copy leaves), so an army can grow better without growing (EXLOOP1-2: 40,000 bot fights, a new card
// added to 12 is worth 0.00 log odds on average, in the worst one's place 0.13-0.5; with adding alone the best of 3 gained nothing in 4 of 5 picks).
function swapTargets(ctx, run, id){ if(canAdd(ctx, run, id)) return cardsOf(run).filter(out=> out !== id); /* one leaving never closes a cap */ return cardsOf(run).filter(out=>{ if(out === id) return false; const army = Object.assign({}, run.army); if(!--army[out]) delete army[out]; return canAdd(ctx, Object.assign({}, run, {army}), id); }); }
function takeCard(ctx, run, id, out){ if(out == null){ if(!canAdd(ctx, run, id)) return false; } else if(!swapTargets(ctx, run, id).includes(out)) return false; else dropOne(run, out); addCard(run, id); return true; }
const canTake = (ctx, run, id)=> canAdd(ctx, run, id) || swapTargets(ctx, run, id).length > 0;
const artTier = id=> own(ARTS, id) ? ARTS[id].t : 1;
const fullPrice = (ctx, it)=>{ const L = EX.L5; return it.t === 'card' ? L.CARD[Math.min(L.CARD.length, Math.max(1, rk(ctx, it.id))) - 1] : it.t === 'relic' ? L.ART[artTier(it.id) - 1] : it.t === 'boon' ? L.BOON[it.o.b] : L.TRIM; };
const askPrice = (ctx, run, it)=> fullPrice(ctx, it) + (isWilds(run) && it.t !== 'trim' ? stepSum(run, 'price') : 0); // EXMODES: a step's dearer Shop
const priceNow = (p, it)=> Math.max(1, it.price - (p.off || 0));
// The goods of a roll: 3 cards (the act's bands), an artefact, a boon.
function goods(ctx, run, roll, skip){
  const tag = 'shop5:' + roll, bands = EX.L5.BANDS[Math.min(EX.L5.BANDS.length, run.act) - 1], put = it=> Object.assign(it, {price: askPrice(ctx, run, it)});
  const out = cardOffers(ctx, run, tag, bands.length, bands, skip).map(id=> put({t:'card', id})).concat(artOffers(run, 1, 'act', tag + ':art', skip).map(id=> put({t:'relic', id})),
    boonOffers(ctx, run, 1, tag + ':boon').map(o=> put({t:'boon', o}))); return out.concat(wildGood(ctx, run, tag, (skip || []).concat(out.map(it=> it.id).filter(Boolean)), put)); }
// EXLUPUS1: the shelf's last place holds anything (Rivals): a card two rarity bands up, an artefact as a boss's odds roll it (each a Shell or so off), or any common good for 1 Shell.
function wildGood(ctx, run, tag, skip, put){
  const C = EX.L5.CH; if(!run.ch || isWilds(run) || !C.wild) return []; const r = rngFor(run.seed, ...here(run), tag + ':wild'), k = pickW(C.wild, r), bands = EX.L5.BANDS, hi = bands[Math.min(bands.length, run.act + 1) - 1], t2 = tag + ':wild:' + k;
  const it = k === 'relic' ? artOffers(run, 1, 'boss', t2, skip).map(id=> ({t:'relic', id})) : k === 'card' ? cardOffers(ctx, run, t2, 1, [hi[hi.length - 1]], skip).map(id=> ({t:'card', id}))
    : r() < 0.5 ? cardOffers(ctx, run, t2, 1, [[1, 2]], skip).map(id=> ({t:'card', id})) : boonOffers(ctx, run, 1, t2).map(o=> ({t:'boon', o}));
  return it.map(x=>{ put(x).wild = 1; x.was = x.price; x.price = k === 'sale' ? 1 : Math.max(1, x.price - C.off); return x; }); } // was: the price struck out on the page
const sameShelf = (a, b)=> a.wild ? !!b.wild : a.t === b.t && !b.wild;
function openShop(ctx, run){
  let stock = goods(ctx, run, 0, run.held ? [run.held.id] : []), held = null; const h = run.held; run.held = null;
  if(h && (h.t === 'card' ? canAdd(ctx, run, h.id) : h.t === 'relic' ? !has(run, h.id) : own(run.army, h.o.card))){ // a held good comes back in its kind's first place, still held
    held = stock.findIndex(x=> sameShelf(h, x)); if(held < 0) held = stock.push(h) - 1; else stock[held] = h; }
  const wild = isWilds(run), boss = !wild && run.round === EX.BOSS.AFTER && !run.boss;
  return {k:'shop', stock: stock.concat([{t:'trim', price: EX.L5.TRIM}]), sold: [], held, rolls: 0, off: Math.min(EX.L5.OFF_CAP, fxSum(run, 'off')), sys: wild ? null : run.sys, used: wild, path: pathFor(run), next: boss ? bossFight(ctx, run) : null}; }
// EXLOOK2 (2026-12-30, owner A7 "pathways to different powers (activities), but every one triggers a fight"): the fight fought, its power opens
// before the Shop (every bot entered it first already).
function openPower(ctx, run){ const shop = openShop(ctx, run), last = [...run.log].reverse().map(e=> isObj(e) ? e.fight : e).find(Boolean); shop.used = true;
  if(EX.L5.POWER !== 'any' && last !== 'w') return shop;
  return Object.assign(openStop(ctx, run, run.sys), {next: shop}); }
function canBuy(ctx, run, p, i){ const it = item(p.stock, i); if(!it || p.sold.includes(i) || run.shells < priceNow(p, it)) return false;
  return it.t === 'card' ? canTake(ctx, run, it.id) : it.t === 'relic' ? !has(run, it.id) : it.t === 'boon' ? own(run.army, it.o.card) : above(run); }
// What the Shop screen draws (the Shop waiting, or the one behind the system being visited).
function shopView(ctx, run){ const q = run && run.pending, p = !isLoop(run) || !q ? null : q.k === 'shop' ? q : q.next; if(!p || p.k !== 'shop') return null;
  return {shells: run.shells, items: p.stock.map((it, i)=> Object.assign({i}, it, {price: priceNow(p, it), full: it.was || it.price, sold: p.sold.includes(i), held: p.held === i, ok: canBuy(ctx, run, p, i)})),
    reroll: {price: EX.L5.REROLL, ok: canRoll(run, p)}, sys: p.sys, used: p.used, path: p.path.slice(), boss: !!p.next}; }
const canRoll = (run, p)=> run.shells >= EX.L5.REROLL && p.stock.some((it, i)=> it.t !== 'trim' && i !== p.held && !p.sold.includes(i));
function chooseLoopShop(ctx, run, p, c){
  if(c.leave){ const to = isWilds(run) ? run.sys : item(p.path, c.path); if(!to) return false; // EXMODES: the Wilds' Peddler leads back to the map
    run.sys = to; run.held = p.held == null ? null : p.stock[p.held]; stopDone(run, ctx); return true; }
  if(c.enter){ if(p.used) return false; p.used = true; run.pending = Object.assign(openStop(ctx, run, p.sys), {next: p}); return true; } // back here when it is done (stopDone)
  if(c.hold != null){ const it = item(p.stock, c.hold); if(!it || it.t === 'trim' || p.sold.includes(c.hold)) return false; p.held = p.held === c.hold ? null : c.hold; return true; }
  if(c.reroll){ if(!canRoll(run, p)) return false; run.shells -= EX.L5.REROLL; p.rolls++;
    const old = p.stock.filter((it, i)=> it.t !== 'trim' && (i === p.held || p.sold.includes(i))).map(it=> it.id).filter(Boolean), fresh = goods(ctx, run, p.rolls, old);
    p.stock = p.stock.map((it, i)=>{ if(it.t === 'trim' || i === p.held || p.sold.includes(i)) return it; const k = fresh.findIndex(x=> sameShelf(it, x)); return k < 0 ? it : fresh.splice(k, 1)[0]; }); return true; }
  if(!canBuy(ctx, run, p, c.buy)) return false; const it = p.stock[c.buy], price = priceNow(p, it);
  if(it.t === 'card'){ if(!takeCard(ctx, run, it.id, c.card)) return false; } else if(it.t === 'relic') gainArt(ctx, run, it.id); else if(it.t === 'boon'){ if(!applyBoon(ctx, run, it.o)) return false; } else if(!removeCard(run, c.card)) return false;
  run.shells -= price; p.off -= it.price - price; p.sold.push(c.buy); if(p.held === c.buy) p.held = null; return true;
}
// ---- EXMODES (2027-01-01): the Wilds. Its foes are written for it: [act, kind, lead (names and pictures the foe; a boss's is its Leader), road map of its ground, its bramble's
// Health against the act's (so foes of a kind are alike), deck, the
// artefact an elite carries / the boss's rule (the engine's BOSS_GIMMICKS, as the road's bosses)].
const FOE_ROWS = [
  [1, 'fight', 'oystercatcher', 2, -2, {'oystercatcher':3, 'beachcomber-sanderling':3, 'kittiwake-flock':2, 'gull-thief':2, 'puffin-diver':1}],
  [1, 'fight', 'chipmunk-cavalry', 3, 0, {'chipmunk-cavalry':2, 'meadow-rabbit':3, 'hedgerow-shrew':3, 'land-tiller':2, 'jackrabbit-sprinter':2}],
  [1, 'fight', 'driftwood-crab', 2, 2, {'driftwood-crab':2, 'salvager-hermit-crab':2, 'conch-crawler':3, 'limpet-clinger':2, 'fiddler-crab-swarm':2}],
  [1, 'fight', 'raft-spider', 4, 0, {'raft-spider':3, 'springtail-hopper':3, 'cricket-drummer':2, 'mudpuppy':2, 'red-backed-salamander':2}],
  [1, 'fight', 'soldier-ant', 1, 2, {'soldier-ant':3, 'worker-ant':4, 'forager-ant':3, 'compost-grub':2}],
  [1, 'fight', 'muskrat-reedgatherer', 4, 3, {'muskrat-reedgatherer':3, 'beaver-builder':3, 'nutria-reedcutter':2, 'water-vole':3}],
  [1, 'elite', 'old-snapjaw', 6, 9, {'old-snapjaw':2, 'swamp-alligator':1, 'bog-leech':2, 'mudpuppy':3, 'lotus-frog':2, 'water-vole':2}, 'wolfTooth'],
  [1, 'elite', 'cottonmouth-matriarch', 6, 0, {'cottonmouth-matriarch':2, 'fire-ant-raft':3, 'bog-leech':3, 'constrictor-coil':1, 'soldier-ant':3}, 'venomGland'],
  [1, 'elite', 'millipede-hauler', 1, 0, {'millipede-hauler':3, 'pill-bug':3, 'honey-bee':3, 'spitfire-sawfly-grubs':2, 'springtail-hopper':2}, 'pinecone'],
  [1, 'boss', 'legate-of-rivergate', 4, -5, {'chipmunk-cavalry':3, 'terrier-pup':3, 'old-shell':1, 'pill-bug':3, 'beaver-builder':2, 'rodent-king':1}, 'shellUp'],
  [1, 'boss', 'wandering-mage', 3, 6, {'razorbill':2, 'skylark':2, 'cormorant':2, 'shell-drop-gull':2, 'lotus-frog':2, 'puddle-skimmer':2, 'gannet-nestweaver':2}, 'inkCloud'],
  [2, 'fight', 'cave-bat-swarm', 7, -5, {'cave-bat-swarm':3, 'echo-screecher':2, 'fruit-bat':2, 'cave-flitter':2, 'garden-tiger-moth':1, 'barrow-leech-bat':2}],
  [2, 'fight', 'proboscis-monkey', 13, 4, {'proboscis-monkey':2, 'mangrove-mudskipper':3, 'archerfish':2, 'mangrove-monitor':2, 'otter-ferryman':2, 'matamata':1}],
  [2, 'fight', 'quillguard', 10, 2, {'quillguard':2, 'hedgehog-scout':3, 'briarback-hedgehog':2, 'ladybird-guard':2, 'hawthorn-shieldbug':2, 'hazel-coppice':1}],
  [2, 'fight', 'pine-marten', 12, 0, {'pine-marten':2, 'fox-kit':3, 'cunning-vixen':2, 'roe-deer':2, 'sergeant-bramblefox':2, 'common-wasp':2}],
  [2, 'fight', 'puffball-bombardier', 8, -5, {'puffball-bombardier':3, 'fungus-gnat-cloud':2, 'phoenix-mushrooms':1, 'leopard-slug':2, 'banana-slug':2, 'corpse-flower-beetle':2}],
  [2, 'fight', 'stag-knight', 12, -6, {'stag-knight':2, 'antler-skirmisher':2, 'roosevelt-elk':1, 'roe-deer':2, 'badger-lumberjack':2, 'dormouse':2, 'bear-cub':2}],
  [2, 'elite', 'ironclaw-fiddler', 13, 18, {'ironclaw-fiddler':2, 'ghost-crayfish':2, 'horseshoe-crab':2, 'mangrove-manatee':1, 'alligator-gar':2, 'otter-netmender':3}, 'ironShell'],
  [2, 'elite', 'talon-archer', 11, -13, {'talon-archer':1, 'mangrove-kingfisher':1, 'raven-scout':2, 'monarch-wingblade':1, 'robin-redbreast':2, 'owl-nightwatch':2, 'hedgehog-scout':3}, 'falconHood'],
  [2, 'elite', 'echo-matriarch', 9, -8, {'echo-matriarch':1, 'cave-olm':2, 'glowworm-cluster':2, 'fire-salamander':2, 'cave-cricket':4, 'gallery-orb-weaver':2}, 'drumskin'],
  [2, 'boss', 'yeti-chieftain', 12, 6, {'bear-cub':3, 'grizzly-vanguard':2, 'bison-bulldozer':2, 'stalactite-golem':1, 'badger-lumberjack':2, 'sleepless-shrew':2}, 'coldSnap'],
  [2, 'boss', 'wolfsbane-alpha', 7, -6, {'giant-cave-huntsman':2, 'wolf-spider-mother':2, 'cunning-vixen':2, 'fishing-cat':2, 'barrow-leech-bat':2, 'sleepless-shrew':2, 'fawn-scout':2}, 'rootGrip'],
  [3, 'fight', 'savanna-cheetah', 17, 0, {'savanna-cheetah':2, 'tallgrass-serval':2, 'plains-zebra':3, 'springbok-pronker':2, 'dust-hyena':3}],
  [3, 'fight', 'blue-ringed-octopus', 15, -6, {'blue-ringed-octopus':2, 'lionfish':2, 'clownfish-scout':3, 'cone-snail':2, 'moray-ambusher':1, 'krill-swarm':2}],
  [3, 'fight', 'dust-devil-kestrel', 19, 0, {'dust-devil-kestrel':2, 'gale-swift':3, 'burrowing-owl':2, 'roadrunner-courier':2, 'skull-vulture':2}],
  [3, 'fight', 'jaguar-stalker', 18, 0, {'jaguar-stalker':2, 'gloom-gibbon':2, 'kinkajou-lurker':2, 'howler-monkey':2, 'grass-viper':3, 'velvet-worm':1}],
  [3, 'fight', 'caustic-scorpion', 20, 5, {'caustic-scorpion':2, 'sand-cat':2, 'dune-jackal-scout':2, 'antlion-pit':2, 'horned-lizard':2, 'barrel-cactus':2}],
  [3, 'fight', 'dolphin-knight', 15, 3, {'dolphin-knight':3, 'conger-eel':2, 'tidefolk-harpooner':2, 'duck-paddler':3, 'reef-shark':1}],
  [3, 'elite', 'siege-rhino', 16, 18, {'siege-rhino':3, 'marula-elephant':1, 'dhole-matriarch':2, 'border-collie':2, 'badger-lumberjack':1, 'feral-tomcat':2}, 'tortoiseComb'],
  [3, 'elite', 'reef-admiral', 15, -4, {'reef-admiral':2, 'drowned-matriarch':2, 'coral-current-eel':2, 'riptide-eel':2, 'collector-urchin':2, 'krill-swarm':2}, 'thornMail'],
  [3, 'elite', 'quicksand-queen', 19, 0, {'quicksand-queen':2, 'fennec-fox':2, 'sand-widow':1, 'pale-oryx':2, 'armadillo-guard':2, 'feral-tomcat':2, 'grass-viper':2}, 'serpentFang'],
  [3, 'boss', 'imperator-of-rivergate', 17, 11, {'dhole-matriarch':2, 'border-collie':2, 'armadillo-guard':2, 'hoopoe-herald':3, 'howdah-archers':2, 'stoat-cutthroat':2}, 'snapBack'],
  [3, 'boss', 'sunfeather-matriarch', 19, -14, {'dust-devil-kestrel':1, 'burrowing-owl':2, 'gale-swift':2, 'mallard-marauder':2, 'skull-vulture':1, 'roadrunner-courier':2, 'sand-cat':2}, 'gannetDive'],
];
const BOSS_ART = ['brambleBark', 'whetstone', 'dragonScale']; // the artefact a boss carries by act (the last step)
// Two choices each. a / b: shells, hp (never the run's end), maxHp, floor, art (an artefact of the act, eventArt), fight.
const WILD_EVENTS = [{id:'toll', a:{shells:-3}, b:{hp:-6}}, {id:'rival', a:{fight:'elite'}, b:{}}, {id:'spring', a:{hp:12}, b:{shells:4}},
  {id:'bees', a:{hp:-9, art:1}, b:{}}, {id:'oak', a:{maxHp:8}, b:{hp:15}}, {id:'packman', a:{shells:-6, art:1}, b:{shells:2}}];
// Which foe waits: a kind's list shuffled once a run and act, walked by the row (0 the boss and an event's elite), so no path meets one twice in an act.
function wildFoeOf(run, act, kind, row){ const l = shuffle(FOE_ROWS.filter(f=> f[0] === act && f[1] === kind), rngFor(run.seed, act, 'foes', kind)); return l[(kind === 'elite' ? row >> 1 : row) % l.length]; }
const wildBoss = run=>{ const f = wildFoeOf(run, run.act, 'boss', 0); return {lead: f[2], rule: f[6]}; }; // the act's boss, named on the map from the act's first stop
// A foe as a side of the fight (a rival's snapshot has the same shape, SNAP_KEYS): its deck, what it carries, its Leader, its units' extra as an army fx.
function wildFight(run, kind, event){
  const [, , lead, map, more, deck, own6] = wildFoeOf(run, run.act, kind, kind === 'boss' || event ? 0 : run.row), i = run.act - 1, boss = kind === 'boss', up = [W.UP[kind][i], stepUp(run, 'foe'), kind === 'fight' ? [0, 0] : stepUp(run, kind)].reduce((t, x)=> [t[0] + x[0], t[1] + x[1]], [0, 0]);
  const relics = kind === 'elite' ? [own6] : boss && stepSum(run, 'bossArt') ? [BOSS_ART[i]] : [];
  return {k:'fight', kind, r: run.fights + 1, seed: Gh().hashStr([run.seed, ...here(run), 'fight', kind].join('|')), hp: Math.round((W.HP[kind][i] + more + (boss ? 0 : W.ROW * (run.row - 1))) * (1 + stepSum(run, 'foeHp') / 100)), map,
    foe: {wild: lead, owner: 'wild:' + lead, leader: boss ? lead : null, army: Object.assign({}, deck), patches: {}, relics, field: [], fx: up[0] || up[1] ? [{army: {f: 'all', atk: up[0], hp: up[1]}}] : [], br: {}, hp: EX.HP, maxHp: EX.HP, rest: 0, twist: null, rule: boss ? own6 : null}};
}
const restHeal = run=> Math.round(run.maxHp * Math.max(0, W.REST + stepSum(run, 'rest'))) + fxSum(run, 'rest');
// A Wilds fight's end. hp: your bramble's Health as the fight left it, kept in the log, so the replay carries the same. Anything but a win ends the run.
function wildDone(ctx, run, res, hp, now, facts){
  const p = run.pending, won = res === true && hp > 0, steps = [], boss = p.kind === 'boss', pay = shellsFor(run); hp = Math.max(0, Math.min(run.maxHp, Math.round(Number(hp) || 0))); facts = factsOf(facts);
  run.log.push(Object.assign({fight: won ? 'w' : res === 'draw' ? 'd' : 'l', hp}, facts ? {facts} : {})); run.fights++; run.round = run.fights + 1; run.rest = 0;
  Object.keys(run.patches).forEach(id=>{ delete run.patches[id].drill; });
  if(!won){ if(res === 'draw') run.draws++; else run.losses++; run.hp = 0; run.hearts = 0; run.fell = p.kind; run.pending = null; run.over = 'fell'; return touch(run, now); }
  run.wins++; run.hp = Math.min(run.maxHp, hp + fxSum(run, 'winHeal') + brOf(run).mend); run.shells += pay + fxSum(run, 'winShells');
  if(boss){ run.bosses++; if(run.act >= EX.ACTS){ run.done++; run.pending = null; run.over = 'cleared'; return touch(run, now); } run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * W.BOSS_HEAL)); }
  const o = cardOffers(ctx, run, p.kind === 'fight' ? 'win' : p.kind, EX.PICKS + fxSum(run, 'picks')); if(o.length) steps.push({t:'card', o});
  if(p.kind !== 'fight'){ const r = artOffers(run, 3, 'boss', 'won'), its = p.foe.relics[0]; // a tier up, and the one the foe carried is one of the three
    if(its && !has(run, its) && !r.includes(its)) r[0] = its; if(r.length) steps.push({t:'relic', o: r}); }
  if(boss){ const b = boonOffers(ctx, run, 3, 'boon'); if(b.length) steps.push({t:'boon', o: b}); }
  run.pending = {k:'steps', steps}; if(!steps.length) stopDone(run, ctx);
  return touch(run, now);
}
// A starter's base: its Commons, one copy each, then second copies in its list's order, up to BASE.
function baseOf(ctx, starter){ const deck = starterArmy(starter) || {}, ids = Object.keys(deck).filter(id=> ctx.defs[id] && (ctx.defs[id].rarity || 'common') === 'common'), out = {};
  for(let c = 1, n = 0; n < EX.START.BASE && ids.some(id=> deck[id] >= c); c++) ids.forEach(id=>{ if(n < EX.START.BASE && deck[id] >= c){ out[id] = c; n++; } });
  return out; }
function startOffers(ctx, run){ const r = rngFor(run.seed, 'start', run.leader), deck = starterArmy(run.starter), common = id=> rk(ctx, id) === 1 && canAdd(ctx, run, id);
  const mine = shuffle(Object.keys(deck).filter(id=> deck[id] > (run.army[id] || 0) && common(id)).sort(), r).slice(0, EX.START.OWN);
  // EXBAL2 (2026-12-25): a loop 5 run's six are alike in strength (neighbours in the bots' order), so the pick is close: six at random made a third of the Commons sure picks.
  if(isLoop(run)){ const w = {}, all = [...new Set(mine.concat(cardPool(ctx, 1, run)))].filter(id=> !own(run.army, id) && common(id)); all.forEach(id=>{ const x = lite(run); addCard(x, id); w[id] = worth(ctx, x); }); all.sort((a, b)=> w[b] - w[a] || (a < b ? -1 : 1));
    const n = Math.min(all.length, EX.START.OFFER + EX.L5.START_SPAN), from = Math.floor(r() * (all.length - n + 1)); return shuffle(all.slice(from, from + n), r).slice(0, EX.START.OFFER); }
  return mine.concat(shuffle(cardPool(ctx, 1, run).filter(id=> !own(run.army, id) && !mine.includes(id) && common(id)), r).slice(0, EX.START.OFFER - mine.length)); } // EXPLEAD1: a leader's own base may leave a starter card out, so never offer it twice
function chooseLeader(ctx, run, p, c){
  const id = item(p.o, c.pick); if(!own(LEADERS, id)) return false;
  const own5 = isLoop(run) && own(EX.L5.HP, id) ? EX.L5.HP : LEADER_HP, hp = EX.HP + (own(own5, id) ? own5[id] : 0) + (isWilds(run) ? W.START + (W.LEAD[id] | 0) + stepSum(run, 'hp') : 0); // EXPLEAD1; EXLOOP1: loop 5's own (EX.L5.HP)
  Object.assign(run, {leader: id, starter: LEADERS[id], army: own(LEADER_BASE, id) ? Object.assign({}, LEADER_BASE[id]) : baseOf(ctx, LEADERS[id]), hp, maxHp: hp}); if(isWilds(run)) gainArt(ctx, run, W.GIFT[id]); run.pending = {k:'start', o: startOffers(ctx, run)}; return true;
}
function chooseStart(ctx, run, p, c){
  const ids = Array.isArray(c.cards) ? c.cards : [];
  if(ids.length !== EX.START.PICK || new Set(ids).size !== ids.length || !ids.every(id=> p.o.includes(id) && canAdd(ctx, run, id))) return false;
  ids.forEach(id=> addCard(run, id)); run.pending = isWilds(run) ? {k:'map'} : isLoop(run) ? {k:'way', path: waysAt(run, 1)} : roundFight(run); return true;
}
function roundFight(run){ const r = run.round;
  return {k:'fight', r, kind:'fight', seed: Gh().hashStr([run.seed, 'r', r, 'fight'].join('|')), hp: fightHp(r), map: EX.RD.ROAD[actOf(r) - 1], foe: null, ...(skyAt(run, r) ? {sky: skyAt(run, r)} : {})}; }
function bossFight(ctx, run){ const foe = bossFor(ctx, run.day, isLoop(run));
  return {k:'fight', r: run.round, kind:'boss', seed: Gh().hashStr([run.seed, 'boss', run.day].join('|')), hp: fightHp(run.round) + (isLoop(run) ? EX.L5.BOSS_UP : 0), map: foe ? foe.map : EX.RD.ROAD[0], foe, goals: dayOf(run.day).goals}; }
function giveMission(run, primary){
  const held = run.missions.map(m=> m.id), ids = Object.keys(MISSIONS).filter(id=> !!MISSIONS[id].p === primary && !held.includes(id));
  if(ids.length) run.missions.push({id: pickOf(ids, rngFor(run.seed, 'mission', run.given++)), got: 0});
}
const stateOf = (run, k)=> k === 'arts' ? run.relics.length : k === 'army' ? armySize(run) : k === 'shells' ? run.shells : 0;
// An artefact pick of 3 into steps, never one already offered there.
// EXBAL2 (2026-12-25): a loop 5 run's three are of one tier (rolled once), so the choice is between equals; mixed, the lowest tier was hardly ever taken.
function relicStep(run, steps, src, tag){ const o = artOffers(run, 3, src, tag, [].concat(...steps.filter(s=> s.t === 'relic').map(s=> s.o))); if(o.length) steps.push({t:'relic', o}); }
// Each fight's end: tallies grow; a mission met leaves and pays (a primary: an artefact pick; a secondary: Shells) and is replaced as the next fight starts
// (run.owed, owedIn); every EVERY fights a top-up fills a slot neither held nor owed, up to MAX. A new one is a primary when none is held.
// One fight's checks need the fight's facts; without them only the result counts.
const newMission = run=> giveMission(run, !run.missions.some(m=> MISSIONS[m.id].p));
function owedIn(run){ for(; run.owed > 0; run.owed--) if(run.missions.length < EX.MISSION.MAX) newMission(run); }
function missionsAfter(run, F, facts, steps){
  run.missions = run.missions.filter(m=>{ const M = isObj(m) ? missionOf(run, m.id) : null; if(!M) return false;
    if(M.sum) m.got = (Number(m.got) || 0) + (F[M.sum] || 0);
    if(!(M.sum ? m.got >= M.n : M.state ? stateOf(run, M.state) >= M.n : !!facts && meets(M.fight, F))) return true;
    run.mdone++; run.owed++; if(M.p) relicStep(run, steps, 'act', 'mission:' + run.mdone); else run.shells += isLoop(run) ? EX.L5.MISSION : EX.MISSION.SHELLS; return false; });
  if(run.fights % EX.MISSION.EVERY === 0 && run.missions.length + run.owed < EX.MISSION.MAX) newMission(run);
}
// A fight's end (res: true won, 'draw', else lost; facts: fightFacts). Logged with its facts, so the replay meets the same goals.
const RES = {w: true, l: false, d: 'draw'};
// EXLOOK2 (2026-12-30, owner A7 "Who's first depends on coin flip"): the seat that strikes first in a waiting fight's round 1 (then in turns): 1 you, 2 the foe.
const coinOf = p=> rngFor(p.seed, 'coin')() < 0.5 ? 1 : 2;
const aidFor = (foe, all)=> foe && (all || !foe.bot) && EX.L5.AID.on ? EX.L5.AID : null; // a player's deck only (all: a league's bots stand in for one)
function aidIn(foe, all, hp, leaderDef){ const a = aidFor(foe, all); if(a && a.on === 'atk' && leaderDef) leaderDef.attack = Math.max(leaderDef.attack + 1, Math.round(leaderDef.attack * (1 + a.atk / 100))); return a && a.on === 'hp' ? Math.round(hp * (1 + a.hp / 100)) : hp; } // the foe's bramble Health with it
const onDay = (run, day)=> !!run && run.v === ROUND_V && run.day === day; // A12: a run finished on another day than it began earns no place on that day's leaderboard
const bestDay = (a, b)=>{ const ok = x=> isObj(x) && Number.isFinite(x.d) && Number.isFinite(x.w); return !ok(a) ? ok(b) ? {d: b.d, w: b.w} : null : !ok(b) || a.d > b.d || (a.d === b.d && a.w >= b.w) ? {d: a.d, w: a.w} : {d: b.d, w: b.w}; }; // the later day's, then the larger
const healsAt = (run, w)=> isLoop(run) ? EX.L5.HEAL.includes(w) : EX.HEAL_EVERY ? w % EX.HEAL_EVERY === 0 : w === EX.HEAL_AT; // the match win that gives a heart back
const healsNext = run=> healsAt(run, run.wins + 1) && run.hearts < EX.HEARTS; // for the screens: the match ahead is one (EXBAL2)
function roundDone(ctx, run, res, now, facts){
  const p = run.pending, won = res === true, draw = res === 'draw', boss = p.kind === 'boss', steps = [], c = won ? 'w' : draw ? 'd' : 'l';
  facts = factsOf(facts); const F = Object.assign({}, facts || {}, {won: won ? 1 : 0}), counts = !boss || EX.BOSS.COUNTS;
  run.log.push(facts ? {fight: c, facts} : c); run.fights++; run.rest = 0; // a Rest lasts one fight
  Object.keys(run.patches).forEach(id=>{ delete run.patches[id].drill; }); // and a Drill (EXRULES1)
  run.shells += shellsFor(run) + (won ? fxSum(run, 'winShells') + (isLoop(run) ? EX.L5.WON : 0) : 0);
  if(won) run.hp = Math.min(run.maxHp, run.hp + fxSum(run, 'winHeal') + brOf(run).mend);
  if(boss) bossDone(ctx, run, won, F, facts, steps);
  const hearts = run.hearts; // healed: a heart came back with this match (the screens say so)
  if(counts){ if(won) run.wins++; else if(draw) run.draws++; else { run.losses++; run.hearts--; }
    if(won && healsAt(run, run.wins)) run.hearts = Math.min(EX.HEARTS, run.hearts + 1); }
  run.healed = run.hearts > hearts ? 1 : 0;
  if(!boss){ const o = cardOffers(ctx, run, won ? 'win' : 'lose', EX.PICKS + fxSum(run, 'picks')); if(o.length) steps.push({t:'card', o}); }
  missionsAfter(run, F, facts, steps);
  if(run.hearts <= 0){ run.hearts = 0; run.pending = null; run.over = run.wins >= EX.WIN ? 'cleared' : 'fell'; return touch(run, now); } // a fall after the win keeps the clear
  const after = {k:'steps', steps, next: isLoop(run) ? {k:'open', a:'shop'} : !boss && p.r === EX.BOSS.AFTER && !run.boss ? bossFight(ctx, run) : {k:'open', a: activityFor(run.day, run.round)}};
  if(counts && won && run.wins === EX.WIN){ run.pending = {k:'end', after}; return touch(run, now); }
  run.pending = after; if(!steps.length) stopDone(run, ctx);
  return touch(run, now);
}
// The boss: each goal met an artefact pick (the next act's odds), a win a boon. Not a match unless BOSS.COUNTS (roundDone).
function bossDone(ctx, run, won, F, facts, steps){
  const met = facts ? dayOf(run.day).goals.filter(g=> meets(GOALS[g], F)) : [];
  run.boss = {won, met}; run.bosses++;
  met.forEach(g=> relicStep(run, steps, 'boss', 'goal:' + g));
  if(won){ const b = boonOffers(ctx, run, 3, 'boss:boon'); if(b.length) steps.push({t:'boon', o: b}); }
}
// EXLUPUS1: a meeting on the road (Rivals): one in every CH.road rounds from round 2, which one and its numbers rolled before you see it, and everything each answer gives is named on it.
const ROAD = {packman: n=> ({a:{shells:-n(4, 7), art:1}, b:{shells:2}}), bees: n=> ({a:{maxHp:-n(3, 5), art:1}, b:{}}), oak: n=> ({a:{maxHp:n(3, 5)}, b:{rest:n(10, 16)}}), toll: n=> ({a:{shells:-n(2, 4)}, b:{rest:-n(5, 9)}}),
  spring: n=> ({a:{rest:n(8, 14)}, b:{shells:n(2, 4)}}), stray: n=> ({a:{card:1}, b:{shells:n(1, 3)}})};
function roadStop(ctx, run){ const N = EX.L5.CH.road, i = run.round - 2, b = Math.floor(i / N), ks = Object.keys(ROAD); if(!ctx || !run.ch || !N || !isLoop(run) || isWilds(run) || i < 0 || Math.floor(rngFor(run.seed, 'road', b)() * N) !== i % N) return null;
  const deal = shuffle(ks, rngFor(run.seed, 'road-deal', Math.floor(b / ks.length))), r = rngFor(run.seed, 'road-roll', b); let id, x;
  for(let j = 0; j < ks.length && !(x && eventOk(run, x.a)); j++) x = ROAD[id = deal[(b + j) % ks.length]]((lo, hi)=> lo + Math.floor(r() * (hi - lo + 1))); // one you can say yes to
  if(x.a.card){ const c = cardOffers(ctx, run, 'road', 1, [[2, 4]]); if(!c.length) return null; x.a.card = c[0]; }
  return Object.assign({k:'event', id, next: roundFight(run)}, x); }
function nextRound(run, ctx){
  if(run.round >= EX.RD.STOP){ run.over = run.wins >= EX.WIN ? 'cleared' : 'left'; return; }
  run.round++; run.act = actOf(run.round); run.pending = roadStop(ctx, run) || roundFight(run);
}
// BOAST1 (2027-01-02, owner 01-01 21:25 "Randomness is key"; docs/design/boast1-2027-01-02.md): before one match in three the rival names a card of his first hand. The hand is dealt by the match's own seed
// and only read here (the caller deals it: the page or tools/rogue/fight.js), so nothing about the match changes until you answer: believe him or call the lie. Whoever guessed better starts with a
// little Shield on the bramble. How often a rival lies is his temper: his Leader's, and every boss is honest. Never on the last heart, never where he brings no Leader (nobody to read).
const LIES = {honest: 0.15, sly: 0.5, trick: 0.8}, TEMPER = {'legate-of-rivergate': 'honest', 'yeti-chieftain': 'honest', 'wandering-traveller': 'sly', 'wolfsbane-alpha': 'sly', 'wandering-mage': 'trick', 'gold-throat-elder': 'trick'};
const temperOf = p=> p.kind === 'boss' ? 'honest' : p.foe && own(TEMPER, p.foe.leader) ? TEMPER[p.foe.leader] : null;
function boastDue(run){ const N = EX.L5.CH.boast, p = run && run.pending; return !!(N && run.ch > 1 && isLoop(run) && !isWilds(run) && !run.over && p && p.k === 'fight' && p.foe && !p.live && !own(p, 'boast') && run.hearts > 1 && run.fights % N === Math.floor(rngFor(run.seed, 'boast')() * N) && temperOf(p)); }
// hand: the card ids of his first hand as the match will deal them; deck: {id: copies} he draws from. A liar names a card he does not hold, by its copies, as an honest one names one he holds.
function setBoast(run, hand, deck){ if(!boastDue(run)) return false; const p = run.pending, r = rngFor(run.seed, 'boast', run.fights), lie = r() < LIES[temperOf(p)], held = (hand || []).slice().sort(), rest = Object.keys(deck || {}).sort().filter(id=> !held.includes(id)).flatMap(id=> Array(deck[id] | 0).fill(id));
  const from = (lie ? rest : held).length ? (lie ? rest : held) : held.length ? held : rest; if(!from.length){ p.boast = null; return true; }
  const id = pickOf(from, r); p.boast = {id, t: held.includes(id) ? 1 : 0, say: Math.floor(r() * 2), a: null}; p.boast.show = p.boast.t || !held.length ? id : pickOf(held, r) /* the card that lies open once you answered: the named one, or one he truly holds */; return true; }
function answerBoast(run, believe){ const p = run && run.pending, b = p && p.k === 'fight' && !p.live && p.boast; if(!b || b.a != null) return false; b.a = believe ? 1 : 0; return touch(run); /* newer than the copy on another device, which would ask again after the card was seen */ }
const boastSide = p=> p && p.boast && p.boast.a != null ? p.boast.a === p.boast.t ? 1 : 2 : 0; // who guessed better: 1 you, 2 the rival; 0 nobody was asked
const boastShield = (p, side)=> boastSide(p) === side ? EX.L5.CH.guess : 0;
// After the WINth win: 'rest' ends a won run; 'endless' takes the round's stops and walks on.
function chooseEnd(ctx, run, p, c){
  if(c.pick === 'rest'){ run.pending = null; run.over = 'cleared'; return true; }
  if(c.pick !== 'endless' || !isObj(p.after) || !Array.isArray(p.after.steps)) return false;
  run.pending = p.after; if(!run.pending.steps.length) stopDone(run, ctx);
  return true;
}
const mergeMax = run=> isWilds(run) ? W.MERGE : EX.RD.MERGE_MAX;
// Merge (at any stop): a copy leaves onto its twin, which gains +1/+1 (every copy), above the floor, up to MERGE_MAX times a card.
function mergeCard(run, p, id){
  if(p.k === 'fight' || !own(run.army, id) || run.army[id] < 2 || armySize(run) <= run.floor) return false;
  const pt = patchOf(run, id); if((pt.merged | 0) >= mergeMax(run)) return false;
  run.army[id]--; pt.atk++; pt.hp++; pt.merged = (pt.merged | 0) + 1; return true;
}
// A logged answer keeps only the answer's own keys and plain values, so a save never carries a caller's extras.
const LOG_KEYS = ['twin', 'pick', 'card', 'cards', 'skip', 'leave', 'buy', 'merge', 'reroll', 'hold', 'enter', 'path', 'go'];
function logged(c){ const out = {}; LOG_KEYS.forEach(k=>{ const v = c[k];
  if(['string', 'number', 'boolean'].includes(typeof v) || (Array.isArray(v) && v.every(x=> typeof x === 'string'))) out[k] = Array.isArray(v) ? v.slice() : v; }); return out; }
// The log played again from (seed, day, unlocked): the same run, or null at the first entry the model refuses (every offer is seeded).
function replay(ctx, seed, day, log, unlocked, v, opts){ // v: ROUND_V (none given) or LOOP_V; opts: {mode, step} (EXMODES)
  const run = newRun(seed, null, 0, v || ROUND_V, day, Object.assign({}, opts, {unlocked})); if(!Array.isArray(log)) return null;
  for(const e of log){ const f = typeof e === 'string' ? e : isObj(e) && typeof e.fight === 'string' ? e.fight : null;
    const ok = f != null ? own(RES, f) && fightDone(ctx, run, RES[f], isObj(e) ? e.hp : 0, 0, isObj(e) ? e.facts : null) : isObj(e) && choose(ctx, run, e, 0); if(!ok) return null; }
  return run;
}
// ---- EXPASYNC3 (2026-12-24, plan section 3; owner 12-24 16:17 "AI decks going through the whole loop (fighting each other - async battles like super auto pets,
// collection of pools of recent decks at that stage)"): snapshots, the log-replay check, bots, the stage's pool and the pick (the league of bot runs: tools/rogue/sim.js).
// A snapshot is what a v 4 run uploads as a round's match starts (stage = round): (seed, day, log) to replay, and its fighting state to read cheaply.
// RV: the rules version; any change that makes an old log replay differently bumps it, so old rows drop out of the pool.
const RV = 10 /* EXLUPUS1 (2027-01-01): the sixth power, the skies, the road, the wild good */, RV4 = 6, SNAP = {MAX: 12000, POOL: 12, NEAR: 2, DAYS: 14, RECENCY: 0.8}; // RV 9 (SKILLS2, 2026-12-30): triggers, Inspire and three cards changed; RV 2 (EXPLEAD1, 2026-12-24): leaders bring their own bases and Health; RV 3 (LABDOD1-SIM, 2026-12-25): the activity bag (EXA-40) and the activities' numbers
// RV 4 (EXRULES1, 2026-12-25): Devour halves the card as its tile shows it (Level 10); the Campfire's Drill and Tales (EXA-CAMP)
// RV 5 (EXLOOP1, 2026-12-25): loop 5; a run without a loop kept RV 4.
// EXBAL2 (2026-12-25): RV 7 a loop 5 run (EX.L5's numbers and starting cards), RV4 = 6 a run without a loop: what both share moved too (artefact tiers and effects,
// the Temple, Mutate, the Poison boon, Blood Price, Drain). A loop 5 run's starting offers are sorted by the bots' worth: a change of BOT.W or of a card's stats
// changes them, so it bumps RV as well.
// EXLOOK2 (2026-12-30): RV 8, the path map (round 1's power chosen, the power before the Shop, chosen copies).
const rvOf = run=> isLoop(run) ? run.ch ? RV : 9 : RV4;
const SNAP_KEYS = ['round', 'wins', 'losses', 'draws', 'hearts', 'leader', 'army', 'patches', 'relics', 'field', 'fx', 'br', 'hp', 'maxHp', 'rest', 'twist'];
function snapshotOf(run){ const p = run && run.pending; if(!run || run.v !== ROUND_V || run.over || !p || p.k !== 'fight' || p.kind !== 'fight') return null;
  const s = {rv: rvOf(run), seed: run.seed, day: run.day, unlocked: run.unlocked || null, log: run.log}; SNAP_KEYS.forEach(k=> s[k] = run[k]); return JSON.parse(JSON.stringify(s)); }
// A snapshot from anyone, checked: its size, rules version and cards, then its log replayed from (seed, day) to this very state (key order free, as a
// database may sort keys). Returns the rebuilt run, or null; an object checked once is remembered.
const CHECKED = new WeakMap();
function checkSnap(ctx, s){
  if(!isObj(s)) return null; if(CHECKED.has(s)) return CHECKED.get(s);
  let run = null;
  try{ if((s.rv === RV || s.rv === RV4) && typeof s.seed === 'string' && Number.isFinite(s.day) && Array.isArray(s.log) && JSON.stringify(s).length <= SNAP.MAX
    && isObj(s.army) && Object.keys(s.army).every(id=> own(ctx.defs, id))){ const r = replay(ctx, s.seed, s.day, s.log, s.unlocked, s.rv === RV ? LOOP_V : ROUND_V), back = r && snapshotOf(r);
      const canon = Integ().stableStringify; if(back && SNAP_KEYS.every(k=> canon(back[k]) === canon(s[k]))) run = r; } }catch(e){ run = null; }
  CHECKED.set(s, run); return run;
}
// A bot's answer to whatever its run waits on (one step), from its seed and log length: the best-ranked card, a random option it can take, the Shop's
// cheapest card or artefact it can pay for, Rest when hurt, Endless after the 10th win. Always answers (skip, leave or rest at worst).
function botAnswer(ctx, run, skill){
  const p = run.pending; if(run.over || !p || p.k === 'fight') return false;
  if(isLoop(run)) return loopAnswer(ctx, run, skill == null ? 3 : skill);
  const r = rngFor(run.seed, 'bot', run.log.length), pick = a=> a[Math.floor(r() * a.length)], ch = c=> choose(ctx, run, c, 0), idx = a=> shuffle(a.map((x, i)=> i), r);
  if(p.k === 'leader') return ch({pick: Math.floor(r() * p.o.length)});
  if(p.k === 'start') return ch({cards: shuffle(p.o, r).slice(0, EX.START.PICK)});
  if(p.k === 'end') return ch({pick: 'endless'});
  if(p.k === 'steps'){ const s = p.steps[0], order = s.t === 'card' ? idx(s.o).sort((a, b)=> rk(ctx, s.o[b]) - rk(ctx, s.o[a])) : idx(s.o);
    return order.some(i=> ch({pick: i})) || ch({skip: true}); }
  // EXRULES1 (2026-12-25): a camp option's cards as an activity's (Drill takes two)
  const tryOpt = (o, key)=>{ const need = own(OPT, o.id) ? OPT[o.id].need : 0, cards = [];
    for(let k = 0; k < need; k++){ const t = optTargets(ctx, run, o, k).filter(x=> !cards.includes(x)); if(t.length) cards.push(pick(t)); }
    return ch(need === 1 ? {pick: key, card: cards[0]} : need ? {pick: key, cards} : {pick: key}); };
  if(p.k === 'camp') return (r() < 0.5 && ch({pick: 'rest'})) || idx(p.o).some(i=> tryOpt(p.o[i], p.o[i].id)) || ch({pick: 'rest'});
  if(p.k === 'act'){ for(const i of idx(p.o)) if(tryOpt(p.o[i], i)) return true;
    return ch({leave: true}); }
  if(p.k === 'shop'){ const buy = p.stock.map((x, i)=> i).filter(i=> ['card', 'relic'].includes(p.stock[i].t) && !p.sold.includes(i) && p.stock[i].price <= run.shells).sort((a, b)=> p.stock[a].price - p.stock[b].price || a - b);
    return buy.some(i=> ch({buy: i})) || ch({leave: true}); }
  return false;
}
// ---- EXLOOP1 (2026-12-25, owner 12-25 10:58 "we need AIs that can play well and make good deck building decisions"): loop 5's bots, in four skills:
// 0 random; 1 plain (EXBAL2: a beginner, by rarity and the numbers on the tile); 2 good and 3 strong read every answer's worth:
// the run's feature vector (feats: the army's average card, the bramble, the field, the artefacts) times BOT.W, fitted on fights between bot armies
// (tools/rogue/loop5.js fit). 3 also plans: it holds and saves for a better good, rerolls spare Shells, thins and merges, and picks its way out by what
// each system is worth. No fights inside a choice; the same (seed, log, skill) always answers the same.
const PERKS = Object.keys(PERK_TOP), BODY = ['atk', 'hp', 'body', 'cost', 'wait'];
const SKILLS = ['flying', 'armor', 'guardian', 'thorns', 'poison', 'bleed', 'regen', 'shield', 'evasive', 'reach', 'endurance', 'twinStrike', 'pierce', 'swarm', 'foraging', 'tide', 'nocturnal', 'diurnal',
  'pounce', 'speed', 'ambush', 'stealth', 'strangle', 'sweep', 'arrow', 'inspiring', 'intimidate', 'keenSense', 'parasite', 'sap', 'trig', 'lupus', 'other'];
const FORMS = new WeakMap();
function form10(ctx, id){ // a card's Level 10 stats and skills, once per ctx
  const memo = FORMS.get(ctx) || new Map(); FORMS.set(ctx, memo); if(memo.has(id)) return memo.get(id);
  const d = ctx.defs[id] || {}, L = (ctx.lv10 && ctx.lv10(id)) || d, e = Object.assign({}, d.effects || {}), ls = d.levelSkills || {}, lb = Bud().levelBonusAt ? Bud().levelBonusAt(d, 10, 1) : null;
  Object.keys(ls).map(Number).sort((a, b)=> a - b).forEach(k=> Object.assign(e, ls[k])); if(lb) Object.assign(e, lb.skills);
  const f = {unit: d.attack != null || d.health != null, atk: Number(L.attack) || 0, hp: Number(L.health) || 0, cost: Number(d.cost) || 0, wait: Number(d.wait) || 0, e};
  memo.set(id, f); return f; }
const amount = v=> v == null || v === false ? 0 : typeof v === 'number' ? v : isObj(v) && typeof v.v === 'number' ? v.v : Array.isArray(v) ? v.length : 1;
// The run as numbers: the army's mean card with every add-on, then what the bramble, the field and the artefacts bring to each fight.
function feats(ctx, run, L){ // (oneShare and left are defined with BOT below)
  L = L || fxList(run); const x = {}, put = (k, v)=>{ if(v) x[k] = (x[k] || 0) + v; }, LA = L.filter(f=> f.army), one = oneShare(run); let n = 0;
  Object.keys(run.army).forEach(id=>{ const c = run.army[id] | 0, f = form10(ctx, id), p = (run.patches || {})[id] || {}, m = cardMods(ctx.defs, run, id, LA); n += c;
    const e = mergeEffects(Object.assign({}, f.e, p.add || {}), m), dr = (1 - one) * (p.drill | 0) /* one match only */, atk = f.unit ? Math.max(0, f.atk + (p.atk || 0) + m.atk - dr) : 0, hp = f.unit ? Math.max(1, f.hp + (p.hp || 0) + m.hp - dr) : 0;
    put('atk', c * atk); put('hp', c * hp); put('body', c * Math.sqrt(atk * hp)); put('cost', c * f.cost); put('wait', c * f.wait);
    Object.keys(e).forEach(k=> put(k === 'triggers' ? 'trig' : k === 'twinStrike' ? 'twinStrike' : SKILLS.includes(k) ? k : 'other', c * (k === 'twinStrike' ? (e[k] ? atk : 0) : k === 'lupus' ? 1 : amount(e[k])))); if(typeof e.lupus === 'number') put('lupusDebt', c * e.lupus); });
  Object.keys(x).forEach(k=> x[k] /= Math.max(1, n));
  ['atk', 'hp', 'cost', 'wait'].forEach(k=> put(k + '2', x[k] ? x[k] * x[k] / (k === 'hp' ? 10 : 1) : 0)); put('n2', n * n / 100); // the curve: what one more point is worth falls or rises with how much there is
  const fm = fightMods(run, L), ph = L.filter(f=> f.phase).map(f=> f.phase).pop(), kinds = new Set(); L.forEach(f=> [].concat(f.fk || []).forEach(k=> kinds.add(k)));
  put('n', n / 10); put('bHp', fm.hp / 10); ['arm', 'sh', 'lumber', 'draw', 'foeHand'].forEach(k=> put('b_' + k, fm[k])); put('b_foeHp', fm.foeHp / 10);
  kinds.forEach(k=> put('fk_' + k, k === 'guards' ? x.guardian || 0 : k === 'raptors' ? x.flying || 0 : 1));
  if(ph === 'day') put('ph_day', x.diurnal || 0); if(ph === 'night') put('ph_night', x.nocturnal || 0); if(L.some(f=> f.tide)) put('ph_tide', x.tide || 0);
  (run.relics || []).forEach(id=>{ if(own(PERK_TOP, id)) put('p_' + id, 1); }); if(run.leader) put('l_' + run.leader, 1);
  return x; }
// BOT.W: a feature's worth in log odds of a match; the rest are plain numbers (tuned by leagues, tools/rogue/loop5.js): SH a Shell now, SH2 one past SAVE,
// ROLL the most rerolls a Shop, KEEP the Shells kept back from a reroll, HOLD the least gain worth holding, MERGE the least a Merge must add,
// RUN what a run-long effect's unit is worth, LEAD the spread that keeps leaders mixed, LOOK the visits it imagines of each way out, NOISE a skill's misreading (skill 2).
const BOT = {W: /*BOT-W*/{"lupus":1.8,"lupusDebt":-0.1,"atk":1.38,"atk2":-0.09,"wait":-1.38,"bHp":0.35,"fk_chill":1.43,"flying":1.15,"thorns":0.45,"l_wandering-traveller":-0.57,"hp":0.18,"speed":1.77,"poison":0.4,"armor":0.6,"cost2":-1.4,"fk_raptors":1.05,"fk_mend":0.53,"body":0.21,"fk_sting":0.52,"cost":-0.81,"l_wolfsbane-alpha":0.48,"endurance":1.15,"evasive":1.21,"b_arm":0.37,"parasite":-1.77,"p_t1":0.63,"inspiring":0.73,"twinStrike":0.6,"b_foeHand":0.42,"fk_hardy":0.39,"l_yeti-chieftain":0.27,"l_legate-of-rivergate":0.31,"other":0.46,"shield":0.47,"l_wandering-mage":-0.27,"ambush":0.64,"b_sh":0.04,"p_r1":0.26,"b_lumber":0.14,"arrow":0.48,"bleed":0.58,"fk_tithe":0.1,"b_foeHp":0.09,"b_draw":0.02,"swarm":0.59,"pierce":-0.11,"n2":0.01,"fk_guards":0.68,"p_r4":0.27,"ph_day":0.84,"strangle":0.61,"fk_armour":0.3,"p_b2":0.19,"ph_tide":0.24,"n":-0.04,"pounce":0.32,"p_t4":0.19,"p_r6":0.19,"stealth":1.76,"trig":0.35,"sweep":1.06,"wait2":-0.08,"regen":0.5,"p_b1":0.16,"p_r2":0.12,"nocturnal":0.48,"tide":0.1,"p_r5":0.12,"p_t3":0.12,"sap":-1.09,"p_t7":0.31,"l_gold-throat-elder":0.05,"fk_wetFoe":-0.09,"diurnal":0.11,"p_b7":0.14,"p_b5":0.07,"reach":0.3}/*BOT-W*/,
  SH: 0.06, SH2: 0.03, SAVE: 8, ROLL: 2, KEEP: 2, HOLD: 0.1, MERGE: 0.02, NOISE: 0.12, RUN: {picks: 0.12, off: 0.15, options: 0.1, winShells: 0.25, skip: 0.15, scout: 0.1, winHeal: 0, rest: 0.005},
  LEAD: 1, LOOK: 2, PLAIN: 15,
  // EXBAL2: W's endurance, armor, poison, bleed, reach, regen, shield, thorns, twinStrike, Lumber, cards and foe Health set by what an option truly adds (loop5.js probe, 375 pairs).
  // (A worth a card beyond its numbers, fitted on 12,444 fights, played worse: strong -0.58, good -0.32 wins, se 0.49, 0.33: left out.)
  // EXBAL2 (2026-12-25): what the bots could not see. LEFT: a run-long effect counts for the matches still likely ahead (1 at a run's middle, more early, less late);
  // ONE: a one-match effect's share of a lasting one, by hearts left (a loss at the last heart ends the run); MIS: how often a mission is met a fight (measured), for Tales.
  LEFT: 1, ONE: {1: 0.5, 2: 0.3, 3: 0.22}, MIS: {flawless: 0.09, crowd: 0.66, quick: 0.12, firstStrike: 0.02, bulwark: 0.28, hoard: 0.05}};
const left = run=> BOT.LEFT ? Math.max(0.3, Math.min(1.7, (13 - run.fights) / 7)) : 1;
const oneShare = run=> Math.min(0.9, BOT.ONE[Math.max(1, Math.min(3, run.hearts))] / left(run));
const misWorth = p=> 1 - Math.pow(1 - p, 4); // met within the next four fights
function misOf(run, fresh){ const ids = Object.keys(BOT.MIS), all = ids.reduce((a, k)=> a + misWorth(BOT.MIS[k]), 0) / ids.length, held = (run.missions || []).filter(m=> own(BOT.MIS, m.id));
  return BOT.SH * EX.L5.MISSION * held.reduce((a, m)=> a + (fresh ? all : misWorth(BOT.MIS[m.id])), 0); } // fresh: missions not yet seen count as the average one (never a peek at the deal)
function worth(ctx, run){ const L = fxList(run), x = feats(ctx, run, L); let v = 0; Object.keys(x).forEach(k=>{ v += (BOT.W[k] || 0) * x[k]; });
  Object.keys(BOT.RUN).forEach(k=>{ v += BOT.RUN[k] * left(run) * L.reduce((a, f)=> a + (Number(f[k]) || 0), 0); });
  if(isWilds(run)) v += WAY.HEAL * left(run) * (fxSum(run, 'winHeal') + brOf(run).mend); // EXMODES: Health is carried there: what heals after each win counts a little (at 0.1 the strong bot won 10 points less)
  if(run.rest) v -= (1 - oneShare(run)) * (BOT.W.bHp || 0) * run.rest / 10; // a Rest is for one fight
  return v + BOT.SH * Math.min(run.shells, BOT.SAVE) + BOT.SH2 * Math.max(0, run.shells - BOT.SAVE); }
// A copy an answer may be tried on: what choose() writes is copied, the rest (rolled options, the goods, a kept Shop) shared.
function lite(run){ const p = run.pending, P = {}; Object.keys(run.patches).forEach(id=>{ const q = P[id] = Object.assign({}, run.patches[id]); q.add = Object.assign({}, q.add); if(q.enh) q.enh = Object.assign({}, q.enh); /* q.trig and q.tech are replaced, never written into */ });
  return Object.assign({}, run, {log: [], opps: [], army: Object.assign({}, run.army), levels: Object.assign({}, run.levels), patches: P, relics: run.relics.slice(), boons: run.boons.slice(), field: run.field.slice(), fx: run.fx.slice(), missions: run.missions.map(m=> Object.assign({}, m)),
    pending: p && Object.assign({}, p, p.steps ? {steps: p.steps.slice()} : p.stock ? {stock: p.stock.slice(), sold: p.sold.slice()} : p.next && p.next.k === 'shop' ? {next: Object.assign({}, p.next)} /* EXLUPUS1: a tried price cut lowered the real Shop behind the power */ : {})}); }
// Every answer the run may give now, Merges apart (the start apart too: 3 of 6 picked one at a time).
function answersOf(ctx, run){
  const p = run.pending, out = [];
  const opt = (o, key)=>{ if(!optOk(ctx, run, o)) return; const need = own(OPT, o.id) ? OPT[o.id].need : 0;
    if(!need) out.push({pick: key}); else if(need === 1) optTargets(ctx, run, o, 0).forEach(id=> out.push({pick: key, card: id}));
    else optTargets(ctx, run, o, 0).forEach(a=> optTargets(ctx, run, o, 1).filter(b=> b !== a).forEach(b=> out.push({pick: key, cards: [a, b]}))); };
  let weak = null; // a new card's place: as one more, or for one of the two least missed
  const card = (id, c)=>{ if(canAdd(ctx, run, id)) out.push(c); weak = weak || cardsOf(run).map(x=>{ const y = lite(run); dropOne(y, x); return [x, worth(ctx, y)]; }).sort((a, b)=> b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(x=> x[0]);
    const to = swapTargets(ctx, run, id); weak.filter(x=> to.includes(x)).slice(0, 2).forEach(x=> out.push(Object.assign({card: x}, c))); };
  if(p.k === 'leader') p.o.forEach((x, i)=> out.push({pick: i}));
  else if(p.k === 'steps'){ p.steps[0].o.forEach((x, i)=> p.steps[0].t === 'card' ? card(x, {pick: i}) : out.push({pick: i})); out.push({skip: true}); }
  else if(p.k === 'event'){ const a = p.a && p.a.card; if(a) card(a, {pick: 0}); [a ? 1 : 0, 1].filter((x, i, l)=> l.indexOf(x) === i).forEach(i=> out.push({pick: i})); } // EXMODES; EXLUPUS1: the stray, in a weak card's place or beside it
  else if(p.k === 'camp'){ out.push({pick: 'rest'}); p.o.forEach(o=> opt(o, o.id)); }
  else if(p.k === 'act'){ p.o.forEach(opt); out.push({leave: true}); }
  else if(p.k === 'shop') p.stock.forEach((it, i)=>{ if(!canBuy(ctx, run, p, i)) return; if(it.t === 'trim') cardsOf(run).forEach(id=> out.push({buy: i, card: id})); else if(it.t === 'card') card(it.id, {buy: i}); else out.push({buy: i}); });
  return out; }
// An answer's worth: the run after it, against the run now. null: the model refuses it.
function gainOf(ctx, run, c, v0){ if(isWilds(run) && run.pending.k === 'event'){ const x = WILD_EVENTS.find(e=> e.id === run.pending.id); if(x && c.pick === 0 && x.a.fight) return stopWorth(run, 'elite', run.hp / run.maxHp); }
  if(c.pick === 'tales') return misOf(run, true) - misOf(run) + BOT.SH * actNum(run, 'tales'); const x = lite(run); if(!choose(ctx, x, c, 0)) return null; while(x.twin) choose(ctx, x, {twin: bestTwin(ctx, x, 3)}, 0); return worth(ctx, x) - v0; }
// EXLOOK2: the copy an artefact owes: any card (0), the biggest on its tile (1), the one that helps most
function bestTwin(ctx, run, skill, r){ const ids = twinIds(ctx, run); if(skill < 1) return shuffle(ids, r)[0];
  const v = id=>{ if(skill < 2){ const f = form10(ctx, id); return f.unit ? f.atk + f.hp - 2 * f.cost - f.wait : 4; } const x = lite(run); x.army[id]++; return worth(ctx, x); };
  return ids.map(id=> [v(id), id]).sort((a, b)=> b[0] - a[0] || (a[1] < b[1] ? -1 : 1))[0][1]; }
function bestOf(ctx, run, list, v0, blur){ let best = null; list.forEach(c=>{ let v = gainOf(ctx, run, c, v0); if(v == null) return; if(blur) v += blur(); if(!best || v > best.v + 1e-9) best = {c, v}; }); return best; }
function loopAnswer(ctx, run, skill){
  const p = run.pending, r = rngFor(run.seed, 'bot5', skill, run.log.length), ch = c=> choose(ctx, run, c, 0), any = ()=> ch({skip: true}) || ch({leave: true, path: 0}) || ch({leave: true}) || ch({pick: 'rest'}) || ch({pick: 0});
  if(p.k === 'end') return ch({pick: 'endless'});
  if(run.twin) return ch({twin: bestTwin(ctx, run, skill, r)});
  if(p.k === 'map') return ch({go: wildWay(ctx, run, skill, r)});
  if(skill < 2){
    const way = ()=> ch({leave: true, path: Math.floor(r() * (p.path || []).length)});
    if(p.k === 'way') return way();
    if(skill < 1){ if(p.k === 'start') return ch({cards: shuffle(p.o, r).slice(0, EX.START.PICK)}); if(p.k === 'shop'){ const x = r(); if(!p.used && x < 0.5) return ch({enter: true}); if(x > 0.85 && p.rolls < 2 && ch({reroll: true})) return true; if(x > 0.6) return way(); }
      return shuffle(answersOf(ctx, run), r).some(ch) || (p.k === 'shop' ? way() : any()); }
    // EXBAL2 (2026-12-25): plain, a sensible beginner: goes by rarity and by the numbers on the tile, keeps the army near PLAIN cards, spends as it goes, puts a
    // gift on its biggest card and gives up its smallest, rests after a lost match. It reads no skills, never rerolls, holds or merges, and takes either way out.
    const eye = id=>{ const f = form10(ctx, id), q = (run.patches || {})[id] || {}; return f.unit ? f.atk + f.hp + (q.atk || 0) + (q.hp || 0) - 2 * f.cost - f.wait : 4; };
    const big = ids=> ids.slice().sort((x, y)=> eye(y) - eye(x) || (x < y ? -1 : 1)), rare = ids=> ids.slice().sort((x, y)=> rk(ctx, y) - rk(ctx, x) || eye(y) - eye(x) || (x < y ? -1 : 1));
    if(p.k === 'start') return ch({cards: big(p.o).slice(0, EX.START.PICK)});
    const card = (id, c)=>{ if(armySize(run) < BOT.PLAIN && ch(c)) return true; const out = big(swapTargets(ctx, run, id)).pop(); return !!out && eye(id) > eye(out) && ch(Object.assign({card: out}, c)); };
    if(p.k === 'steps' && p.steps[0].t === 'card'){ const o = p.steps[0].o; return rare(o).some(id=> card(id, {pick: o.indexOf(id)})) || any(); }
    if(p.k === 'steps' && p.steps[0].t === 'relic'){ const o = p.steps[0].o, i = shuffle(o.map((x, k)=> k), r).sort((x, y)=> artTier(o[y]) - artTier(o[x]))[0]; return ch({pick: i}) || any(); }
    if(p.k === 'shop') return (!p.used && ch({enter: true})) || ['relic', 'boon', 'card'].some(t=> p.stock.some((it, i)=> it.t === t && !p.sold.includes(i) && (t === 'card' ? canBuy(ctx, run, p, i) && card(it.id, {buy: i}) : ch({buy: i})))) || way();
    if(p.k === 'act' || p.k === 'camp'){ const last = run.log.filter(e=> typeof e === 'string' || (isObj(e) && e.fight)).pop(), lost = isWilds(run) ? run.hp < run.maxHp * 0.6 : (isObj(last) ? last.fight : last) === 'l'; if(p.k === 'camp' && lost) return ch({pick: 'rest'});
      return shuffle(p.o.map((o, i)=> i), r).some(i=>{ const o = p.o[i], key = p.k === 'camp' ? o.id : i, need = own(OPT, o.id) ? OPT[o.id].need : 0, t = big(optTargets(ctx, run, o, 0)), give = ['transmute', 'distil', 'essence', 'offering', 'devour'].includes(o.id);
        return !optOk(ctx, run, o) ? false : !need ? ch({pick: key}) : need === 1 ? t.length > 0 && ch({pick: key, card: give ? t.pop() : t[0]}) : t.length > 1 && ch({pick: key, cards: [t[t.length - 1], t[0]]}); }) || any(); }
    return shuffle(answersOf(ctx, run), r).some(ch) || any();
  }
  const strong = skill > 2, v0 = worth(ctx, run), blur = strong ? (p.k === 'leader' ? ()=> BOT.LEAD * r() : null) : ()=> BOT.NOISE * (p.k === 'leader' ? 3 : 1) * (r() + r() - 1); // the leaders of a day's bots stay mixed
  if(p.k === 'start'){ const one = p.o.map(id=>{ const x = lite(run); addCard(x, id); return [id, worth(ctx, x) + (blur ? blur() : 0)]; }).sort((a, b)=> b[1] - a[1] || (a[0] < b[0] ? -1 : 1)); return ch({cards: one.slice(0, EX.START.PICK).map(x=> x[0])}); }
  if(strong && p.k !== 'leader'){ const m = bestOf(ctx, run, cardsOf(run).filter(id=> run.army[id] > 1).map(id=> ({merge: id})), v0); if(m && m.v > BOT.MERGE && ch(m.c)) return true; }
  if(p.k === 'way') return strong ? ch({leave: true, path: bestWay(ctx, run, p)}) : ch({leave: true, path: Math.floor(r() * p.path.length)});
  if(p.k !== 'shop'){ const b = bestOf(ctx, run, answersOf(ctx, run), v0, blur); return (b && ch(b.c)) || any(); }
  if(!p.used && ch({enter: true})) return true;
  const b = bestOf(ctx, run, answersOf(ctx, run), v0, blur); if(b && b.v > 0 && ch(b.c)) return true;
  if(!strong) return ch({leave: true, path: Math.floor(r() * p.path.length)});
  // what it cannot pay for yet: the good it would gain most from, held (one Shop's income away) and saved for
  const x0 = lite(run), g = p.stock.map((it, i)=>{ if(it.t === 'trim' || p.sold.includes(i)) return null; x0.shells = 99; const w0 = worth(ctx, x0), vs = (it.t === 'card' ? answersOf(ctx, x0).filter(c=> c.buy === i) : [{buy: i}]).map(c=> gainOf(ctx, x0, c, w0)).filter(v=> v != null); const v = vs.length ? Math.max(...vs) : null; return v == null ? null : {i, v: v + BOT.SH2 * priceNow(p, it) - BOT.SH * priceNow(p, it)}; }).filter(Boolean).sort((a, z)=> z.v - a.v || a.i - z.i)[0];
  if(g && g.v > BOT.HOLD && p.held !== g.i && ch({hold: g.i})) return true;
  if(p.rolls < (isWilds(run) ? WAY.ROLL : BOT.ROLL) && run.shells >= BOT.KEEP + EX.L5.REROLL && (isWilds(run) || !(g && g.v > BOT.HOLD)) && ch({reroll: true})) return true; // EXMODES: a Peddler is rare there, so the Shells go now
  return ch({leave: true, path: bestWay(ctx, run, p)});
}
// The way out: LOOK visits imagined of each system (rolls of its own, never the run's), the better one on average
function bestWay(ctx, run, p){ if(!p.path.length) return 0; // EXMODES: the Wilds' Peddler
  return p.path.map((s, i)=>{ let t = 0; for(let k = 0; k < BOT.LOOK; k++){ const y = lite(run); y.seed = run.seed + '|look' + k; y.pending = s === 'camp' ? {k:'camp', o: actOffers(ctx, y, s)} : {k:'act', a: s, o: actOffers(ctx, y, s)};
      const l = bestOf(ctx, y, answersOf(ctx, y), worth(ctx, y)); t += l ? Math.max(0, l.v) : 0; } return [t, i]; }).sort((a, z)=> z[0] - a[0] || a[1] - z[1])[0][1]; }
// EXMODES: a bot on the Wilds' map. Random: any way; plain: the Campfire when hurt, no elite when hurt; good: the best next stop by STOP_W, warier when hurt; strong walks every way to
// the boss in its head: what each stop adds to its army's worth (GAIN) and Health, the chance to live through each fight (NEED: the worth at which one is won half the time;
// both measured, tools/rogue/wilds.js), PUSH how much a point of worth is worth beyond this act, HEAL a point of Health back after each win, ROLL its rerolls at a Peddler, and takes the first step of the best.
const STOP_W = {fight: 0.35, elite: 0.95, peddler: 0.3, lab: 0.35, forge: 0.5, altar: 0.4, temple: 0.45, moon: 0.45, event: 0.3, camp: 0.25, boss: 0}, HIT = {fight: 0.12, elite: 0.18, boss: 0.2};
const WAY = {PUSH: 0.15, HEAL: 0.03, ROLL: 8, GAIN: {fight: 0.3, elite: 0.9, peddler: 0, lab: 0.4, forge: 0.4, altar: 0.42, temple: 0.53, moon: 0.5, event: 0.2, camp: 0.15, boss: 0}, NEED: {fight: [2, 5.6, 9], elite: [3.3, 7.9, 10.7], boss: [5, 8.4, 12.6]}};
const stopWorth = (run, k, h)=> k === 'camp' ? Math.max(STOP_W.camp, 3 * Math.min(1 - h, W.REST)) : k === 'peddler' ? 0.05 * Math.min(12, run.shells) : (STOP_W[k] || 0) - (HIT[k] ? 2.4 * Math.max(0, 0.75 - h) : 0);
function wildWay(ctx, run, skill, r){ const o = reachable(run), h = run.hp / run.maxHp, any = ()=> o[Math.floor(r() * o.length)].lane; if(o.length < 2) return o[0].lane;
  if(skill < 1) return any(); if(skill < 2){ const c = h < 0.5 && o.find(x=> x.kind === 'camp'), safe = o.filter(x=> h > 0.6 || x.kind !== 'elite'); return c ? c.lane : safe.length ? safe[Math.floor(r() * safe.length)].lane : any(); }
  if(skill < 3) return o.map(x=> [stopWorth(run, x.kind, h), x.lane]).sort((a, b)=> b[0] - a[0] || a[1] - b[1])[0][1];
  const map = mapOf(run)[run.act - 1], wide = !!fxSum(run, 'scout'), w0 = worth(ctx, run) - 0.035 * (run.hp - run.maxHp), live = (k, w, hp)=> 1 / (1 + Math.exp(-(w - WAY.NEED[k][run.act - 1] + 4 * (hp - 0.8))));
  const walk = (row, lane, w, hp, p)=>{ const k = row > map.length ? 'boss' : map[row - 1][lane]; if(HIT[k]){ p *= live(k, w, hp); hp = Math.max(0.05, hp - HIT[k]); } if(k === 'boss') return p * Math.exp(WAY.PUSH * w);
    if(k === 'camp') hp = Math.min(1, hp + W.REST); w += k === 'peddler' ? 0.1 + 0.04 * Math.min(16, run.shells) : WAY.GAIN[k]; /* what waits to be spent */ if(row === map.length) return walk(row + 1, 1, w, hp, p); return Math.max(...[0, 1, 2].filter(l=> wide || Math.abs(l - lane) < 2).map(l=> walk(row + 1, l, w, hp, p))); };
  return o.map(x=> [walk(x.row, x.lane, w0, h, 1), x.lane]).sort((a, b)=> b[0] - a[0] || a[1] - b[1])[0][1]; }
// A bot's fight facts, seeded by its run and fight count (a bot meets some goals and missions as a player would).
function botFacts(run, won){ const r = rngFor(run.seed, 'facts', run.fights), n = k=> Math.floor(r() * k);
  return {turns: 4 + n(8), alive: n(won ? 6 : 3), lost: n(4), kills: n(won ? 8 : 4), firstKill: n(4), hqLost: won ? n(14) : 14 + n(20), played: 3 + n(6)}; }
// A bot's run up to round r's match with exactly w wins (the others draws past 2 losses, so it never falls), on the day's structure; null if no such record.
// Bots are seeded by (day, r, w, i): every player that day meets the same fill. Remembered per ctx.
const BOTS = new WeakMap();
// EXBAL2 (2026-12-25): the skills a run's foes are dealt from: beginners first, then bots as good as the record they share with the run
const foeSkills = (r, w)=>{ const F = EX.L5.FOES, R = EX.L5.RECORD, x = w / Math.max(1, r - 1); return r <= EX.L5.EARLY ? F[0] : x < R[0] ? F[1] : x < R[1] ? F[2] : F[3]; };
function botSnap(ctx, day, r, w, i, loop){ // EXLOOP1: loop, a loop 5 bot, of the skill its place in the pool gives it
  // EXRULES1 (2026-12-25): with BOSS.COUNTS the boss is a match, so past it a record may hold r wins at round r (the boss won); its result is planned first
  const cnt = EX.BOSS.COUNTS && r > EX.BOSS.AFTER; if(!(r >= 1) || !(w >= 0) || w > r - 1 + (cnt ? 1 : 0)) return null;
  const memo = BOTS.get(ctx) || new Map(), key = [day, r, w, i].join('|') + (loop ? '|5' : ''), skill = loop ? foeSkills(r, w)[i % EX.L5.BOTS] : 0, lone = loop && r <= EX.L5.LONE; BOTS.set(ctx, memo); if(memo.has(key)) return memo.get(key);
  const bw = cnt && (w > r - 1 || (w > 0 && rngFor('bot|' + key, 'boss')() < 0.45));
  const run = newRun('bot|' + key, null, 0, loop ? LOOP_V : ROUND_V, day), wins = new Set(shuffle(Array.from({length: r - 1}, (_, k)=> k + 1), rngFor('bot|' + key, 'plan')).slice(0, w - (bw ? 1 : 0)));
  let lost = 0, out = null;
  for(let g = 0; g < 3000 && !run.over && !out; g++){ const p = run.pending;
    if(p.k !== 'fight'){ if(!botAnswer(ctx, run, skill)) break; continue; }
    if(p.kind === 'fight' && p.r === r){ out = Object.assign(snapshotOf(run), {bot: true}, lone ? {leader: null} : {}); break; }
    const res = p.kind === 'boss' ? (cnt ? (bw ? true : lost < 2 ? (lost++, false) : 'draw') : rngFor('bot|' + key, 'boss')() < 0.45) : wins.has(p.r) ? true : lost < 2 ? (lost++, false) : 'draw';
    if(!fightDone(ctx, run, res, 0, 0, botFacts(run, res === true))) break; }
  memo.set(key, out); return out;
}
// The stage's pool for run: rows [{owner, at, snap, id?, tier?, step?}] (tier / step: the rank module's, at upload; the newest per owner, the last SNAP.DAYS days
// when now is given), at run's round, not me, not met this run, each checked; then bots at (day, round, wins) up to POOL. how = {tier, band}: a ranked run
// (run.ranked) keeps rows within NEAR wins and, when both tiers are known, within band (1) tiers of how.tier; a casual run keeps the whole stage.
function poolFor(ctx, run, rows, me, now, how){
  how = how || {}; const met = new Set((run.opps || []).map(o=> o.owner)), newest = {}, out = [], casual = !run.ranked, band = how.band == null ? 1 : how.band;
  const near = x=> casual || (Math.abs((Number(x.snap.wins) || 0) - run.wins) <= SNAP.NEAR && (!Number.isFinite(how.tier) || !Number.isFinite(x.tier) || Math.abs(x.tier - how.tier) <= band));
  (Array.isArray(rows) ? rows : []).forEach(x=>{ if(!isObj(x) || typeof x.owner !== 'string' || x.owner === me || met.has(x.owner) || !isObj(x.snap)) return;
    if(Number.isFinite(now) && !(x.at >= now - SNAP.DAYS * 864e5)) return;
    if(!newest[x.owner] || (x.at || 0) > (newest[x.owner].at || 0)) newest[x.owner] = x; });
  Object.keys(newest).sort().forEach(o=>{ const x = newest[o];
    if(x.snap.rv === rvOf(run) && x.snap.round === run.round && near(x) && checkSnap(ctx, x.snap)) out.push({owner: o, snap: x.snap, at: x.at || 0, id: x.id == null ? null : x.id, tier: Number.isFinite(x.tier) ? x.tier : null, step: Number.isFinite(x.step) ? x.step : null}); });
  const loop = isLoop(run), full = loop ? EX.L5.BOTS : SNAP.POOL;
  for(let i = 0; out.length < full && i < 2 * full; i++){
    // EXLOOP1: a loop 5 bot walks (a run of answers) only when it is the one met: its entry makes its snapshot when read
    if(loop){ const w = run.wins, o = ['bot', run.round, w, i].join(':'); if(w <= run.round - 1 + (EX.BOSS.COUNTS ? 1 : 0) && !met.has(o)) out.push({owner: o, bot: true, w, get snap(){ return botSnap(ctx, run.day, run.round, w, i, true); }}); continue; }
    const s = botSnap(ctx, run.day, run.round, run.wins, i), o = ['bot', run.round, run.wins, i].join(':'); if(s && !met.has(o)) out.push({owner: o, bot: true, snap: s}); }
  return out;
}
// The pick, seeded by (seed, round), so a reload picks the same. Ranked (run.ranked): the closest record, a player before a bot in that group. Casual (owner 17:09: "pick a
// random deck of this stage w/ bias for recency"): a player, the newest likeliest (weights RECENCY^k by age order), else a bot.
function pickFoe(run, pool){
  const d = x=> Math.abs((x.w == null ? x.snap.wins : x.w) - run.wins), list = (pool || []).filter(x=> isObj(x) && (x.w != null || isObj(x.snap))), r = rngFor(run.seed, 'foe', run.round); if(!list.length) return null;
  if(!run.ranked){ const real = list.filter(x=> !x.bot).sort((a, b)=> (b.at || 0) - (a.at || 0) || (a.owner < b.owner ? -1 : 1)), from = real.length ? real : list;
    const w = from.map((x, k)=> Math.pow(SNAP.RECENCY, k)); let t = r() * w.reduce((a, b)=> a + b, 0); return from.find((x, k)=> (t -= w[k]) < 0) || from[from.length - 1]; }
  const best = Math.min(...list.map(d)), group = list.filter(x=> d(x) === best), real = group.filter(x=> !x.bot), from = real.length ? real : group;
  return from[Math.floor(r() * from.length)];
}
// The foe kept in the waiting match (its fighting state, no log), once; it joins run.opps (owner, snapshot id, tier, step: the run record's opponents).
// Neither is game state the replay rebuilds.
function setFoe(run, x){ const p = run && run.pending; if(!p || p.k !== 'fight' || p.kind !== 'fight' || p.foe || !isObj(x) || !isObj(x.snap)) return false;
  const o = {owner: x.owner, snapshotId: x.id == null ? null : x.id, tier: Number.isFinite(x.tier) ? x.tier : null, step: Number.isFinite(x.step) ? x.step : null};
  const f = Object.assign({bot: !!x.bot}, o); SNAP_KEYS.forEach(k=> f[k] = x.snap[k]); p.foe = JSON.parse(JSON.stringify(f)); run.opps = (run.opps || []).concat([o]); return true; }
// A fight's end: Health as the fight left it; a win pays Shells and lines up the stop's picks (made now, all at once); a boss lifts the army.
// facts (v 4): fightFacts of the fight, for the boss's goals and the missions; hp is a v 4 fight's own Health, which never reaches the run (EXA-2).
function fightDone(ctx, run, won, hp, now, facts){
  const p = run.pending; if(run.over || !p || p.k !== 'fight') return false;
  if(isWilds(run)) return wildDone(ctx, run, won, hp, now, facts);
  if(run.v === ROUND_V) return roundDone(ctx, run, won, now, facts);
  run.hp = Math.max(0, Math.min(run.maxHp, Math.round(Number(hp) || 0)));
  if(!won || !run.hp){ run.hp = 0; run.pending = null; run.over = 'fell'; return touch(run, now); }
  const [lo, hi] = EX.SHELLS[p.kind];
  run.shells += lo + Math.floor(rngFor(run.seed, ...here(run), 'shells')() * (hi - lo + 1)) + fxSum(run, 'winShells'); // ROGUE7: the Purse is winShells 5, the Mossy Stone winHeal 3
  run.hp = Math.min(run.maxHp, run.hp + fxSum(run, 'winHeal') + brOf(run).mend);
  if(p.kind === 'boss'){ run.bosses++; Object.keys(run.levels).forEach(id=> run.levels[id]++); }
  const steps = [], push = (t, o)=>{ if(o.length) steps.push({t, o}); };
  if(p.kind !== 'rival') push('card', cardOffers(ctx, run, p.kind, EX.PICKS + fxSum(run, 'picks'))); // ROGUE7: the Satchel and the rest of the run's picks
  if(p.kind === 'elite' || p.kind === 'rival') push('boon', boonOffers(ctx, run, 3, 'boon'));
  if(p.kind === 'boss'){ push('relic', relicOffers(run, 3, 'relic')); push('shape', shapeOffers(ctx, run)); }
  run.pending = {k:'steps', steps};
  if(!steps.length) stopDone(run, ctx);
  return touch(run, now);
}
function stopDone(run, ctx){
  const next = run.pending && run.pending.next; run.pending = null; run.done++;
  if(isWilds(run)){ if(run.row >= rowsOf(run)){ run.row = 0; run.lane = -1; if(run.act >= EX.ACTS){ run.over = 'cleared'; return; } run.act++; } run.pending = {k:'map'}; return; } // EXMODES
  if(run.v === ROUND_V){ run.pending = isObj(next) && next.k === 'open' ? (own(EX.RD.ACTS, next.a) ? isLoop(run) && next.a === 'shop' ? openPower(ctx, run) : openStop(ctx, run, next.a) : null) : next || null; if(!run.pending) nextRound(run, ctx); // an activity opens once the picks are made
    if(run.pending && run.pending.k === 'fight') owedIn(run); return; } // a met mission is replaced as the next fight starts
  if(run.row < EX.ROWS) return;
  run.row = 0; run.lane = -1;
  if(run.act >= EX.ACTS) run.over = 'cleared'; else run.act++;
}
// Answers: {pick: i, card?}, {skip: true}, camp {pick: 'rest' | 'train' | 'cook' | 'kindle' | 'drill' | 'tales', card?, cards?}, event {pick: 0 | 1}, Peddler {buy: i, card?} or {leave: true},
// an activity (ROGUE7) {pick: i, card?, cards?} or {leave: true}; v 4 (EXPASYNC2B): the leader {pick: i}, the starting cards {cards: [3 ids]},
// after the WINth win {pick: 'rest' | 'endless'}, and at any stop {merge: id} (the stop stays open).
function choose(ctx, run, c, now){
  const p = run.pending; if(run.over || !p || !c || typeof c !== 'object') return false;
  const rr = run.v === ROUND_V; if(rr) c = logged(c); // a round run's answer acts as it is logged, so play and replay match by construction
  if(run.twin && c.twin == null && c.merge == null) return false; // EXLOOK2: the copies first
  const ok = rr && c.twin != null ? run.twin > 0 && twinIds(ctx, run).includes(c.twin) && (run.army[c.twin]++, run.twin--, twinLeft(ctx, run), true) : rr && c.merge != null ? mergeCard(run, p, c.merge) : p.k === 'map' ? enter(ctx, run, c.go, now) : p.k === 'way' ? chooseWay(run, p, c) : p.k === 'steps' ? chooseStep(ctx, run, p, c) : p.k === 'camp' ? chooseCamp(ctx, run, p, c) : p.k === 'event' ? chooseEvent(ctx, run, c)
    : p.k === 'shop' ? chooseShop(ctx, run, p, c) : p.k === 'act' ? chooseAct(ctx, run, p, c) : !rr ? false : p.k === 'leader' ? chooseLeader(ctx, run, p, c) : p.k === 'start' ? chooseStart(ctx, run, p, c) : p.k === 'end' ? chooseEnd(ctx, run, p, c) : false;
  if(ok && rr) run.log.push(c);
  return ok && touch(run, now);
}
function chooseStep(ctx, run, p, c){
  const s = p.steps[0], o = item(s.o, c.pick);
  if(c.skip){ if(s.t === 'card') run.shells += cashOut(run); }
  else if(o === undefined) return false;
  else if(s.t === 'card'){ if(isLoop(run) ? !takeCard(ctx, run, o, c.card) : !canAdd(ctx, run, o)) return false; if(!isLoop(run)) addCard(run, o);
    // 2027-01-02 (playrc): the card that left for this one may have a boon waiting behind it; a tap there said "That did not work.", and with all three on it the run stood still. The boon goes to the new card
    p.steps.forEach(x=> x.t === 'boon' && x.o.forEach(q=>{ if(!own(run.army, q.card)) q.card = q.b === 'flying' && fx(ctx, run, o).flying ? Object.keys(run.army).sort().find(id=> !fx(ctx, run, id).flying) || o : o; })); }
  else if(s.t === 'boon'){ if(!applyBoon(ctx, run, o)) return false; }
  else if(s.t === 'relic'){ if(!gainArt(ctx, run, o)) return false; }
  else if(s.t === 'shape'){ if(!applyShape(ctx, run, o, c.card)) return false; }
  p.steps.shift(); if(!p.steps.length) stopDone(run, ctx);
  return true;
}
// ROGUE7 (owner v0.2 Campfire): Rest is always there (heals 30%, more with the run's `rest`); the other two come from Train, Cook and Kindle
// (a camp saved before offers Train, as it did). EXRULES1 (2026-12-25, EXA-CAMP): a v 4 Campfire's two come from Cook, Kindle, Drill and Tales.
function chooseCamp(ctx, run, p, c){
  if(c.pick === 'rest'){ if(isWilds(run)) run.hp = Math.min(run.maxHp, run.hp + restHeal(run)); else if(run.v === ROUND_V) run.rest = restFor(run); else run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * EX.REST) + fxSum(run, 'rest')); } // v 4: the next fight's bramble
  else { const o = (Array.isArray(p.o) ? p.o : [{id:'train'}]).find(x=> isObj(x) && x.id === c.pick);
    if(!o) return false;
    if(o.id === 'train'){ const ids = [...new Set(Array.isArray(c.cards) ? c.cards : [])].filter(id=> own(run.army, id)); // a one-card army trains its one card
      if(ids.length !== Math.min(EX.TRAIN, Object.keys(run.army).length) || ids.length !== (c.cards || []).length) return false; ids.forEach(id=> run.levels[id]++); }
    else if(!runOpt(ctx, run, o, c)) return false; }
  stopDone(run, ctx); return true;
}
function chooseAct(ctx, run, p, c){
  if(c.leave){ stopDone(run, ctx); return true; }
  const o = item(p.o, c.pick); if(!o || !runOpt(ctx, run, o, c)) return false;
  stopDone(run, ctx); return true;
}
// EXMODES: an event's artefact, seeded by the stop, so what the choice names is what it gives
const eventArt = run=> artRoll(run, rngFor(run.seed, ...here(run), 'event:art'), 'act', run.pending && run.pending.next ? RELICS.filter(id=> ARTS[id].fx.twin) : []); // EXLUPUS1: none that owes copies just before a Rivals match
const eventOf = run=> run.pending.a ? run.pending : (isWilds(run) ? WILD_EVENTS : EVENTS).find(x=> x.id === run.pending.id); // EXLUPUS1: a Rivals meeting carries its own two answers
const eventOk = (run, o)=> run.shells + (o.shells || 0) >= 0 && !(o.maxHp < 0 && !payable(run, -o.maxHp));
function chooseEvent(ctx, run, c){
  const e = eventOf(run), o = e && (c.pick === 0 ? e.a : c.pick === 1 ? e.b : null);
  if(!o || !eventOk(run, o) || (o.card && !takeCard(ctx, run, o.card, c.card))) return false;
  if(o.fight){ run.pending = isWilds(run) ? wildFight(run, o.fight, true) : fightPending(ctx, run, o.fight); return true; }
  if(o.maxHp){ run.maxHp += o.maxHp; run.hp += o.maxHp; } if(o.floor) run.floor = Math.max(minFloor(run), run.floor + o.floor); if(o.art){ const id = eventArt(run); if(id) gainArt(ctx, run, id); }
  run.shells += o.shells || 0; if(o.rest) run.rest = (run.rest | 0) + o.rest;
  run.hp = Math.max(1, Math.min(run.maxHp, run.hp + (o.hp || 0))); // an event never ends the run
  stopDone(run, ctx); return true;
}
function chooseShop(ctx, run, p, c){
  if(isLoop(run)) return chooseLoopShop(ctx, run, p, c);
  if(c.leave){ stopDone(run, ctx); return true; }
  const it = item(p.stock, c.buy); if(!it || p.sold.includes(c.buy) || run.shells < it.price) return false;
  if(it.t === 'card'){ if(!canAdd(ctx, run, it.id)) return false; addCard(run, it.id); }
  else if(it.t === 'boon'){ if(!applyBoon(ctx, run, it.o)) return false; }
  else if(it.t === 'relic'){ if(!gainArt(ctx, run, it.id)) return false; }
  else if(it.t === 'trim'){ if(!removeCard(run, c.card)) return false; }
  else if(it.t === 'lean'){ if(run.floor <= EX.MIN_FLOOR) return false; run.floor--; }
  run.shells -= it.price; p.sold.push(c.buy); return true;
}
function abandon(run, now){ if(run.over) return false; run.over = run.v === ROUND_V && run.wins >= EX.WIN ? 'cleared' : 'left'; run.pending = null; return touch(run, now); } // leaving Endless keeps the clear

// The daily (spec 6): one seed a day for everyone from the app's dungeonDayIndex, the starter from that seed too.
function dailySeed(day){ return String(Gh().hashStr('expedition-daily:' + day)); }
function newDailyRun(day, now, v){ const seed = dailySeed(day), base = STARTERS.filter(s=> !s.unlock), run = newRun(seed, base[Number(seed) % base.length].id, now, v, day); run.daily = day; return run; }

// ECON2B-1 (owner 12-16 09:26): only a week's first full clear (1 of 3 army cards) and Ledger milestones (cosmetics) leave a run.
const MILESTONES = [{id:'clear1', kind:'title', n:'clears', at:1}, {id:'clear5', kind:'card-back', n:'clears', at:5},
  {id:'relics12', kind:'board-frame', ledger:'relics', at:12}, {id:'boons5', kind:'title', ledger:'boons', at:5}];
function milestones(meta){ return MILESTONES.filter(m=> (m.n ? meta.n[m.n] : meta.ledger[m.ledger].length) >= m.at).map(m=> m.id); }
function weekOf(day){ return Math.floor((day + 3) / 7); } // weeks from Monday (day 0 of dungeonDayIndex is a Thursday)
function takePick(meta, i){ const p = meta.pick, id = p && item(p.o, i); if(!id) return null; meta.n.pickWeek = Math.max(meta.n.pickWeek, p.week); meta.pick = null; return id; }
// EXPASYNC2B (owner 12-24 16:17, EXA-19): a leader's shown rarity is the player's mastery of it, not the card's: points = runs + MEDAL x medals (a medal:
// a run won with it), the rarity of the last step reached. The card plays as it is either way.
const MASTERY = {MEDAL:3, LADDER:[[0, 'common'], [2, 'uncommon'], [5, 'rare'], [9, 'veryrare'], [14, 'superrare'], [20, 'epic'], [28, 'heroic'], [40, 'unique']]};
function mastery(meta, leader){ const L = (meta && meta.leaders && own(meta.leaders, leader) && meta.leaders[leader]) || {runs: 0, medals: 0}, pts = L.runs + MASTERY.MEDAL * L.medals;
  return {rarity: MASTERY.LADDER.filter(([at])=> pts >= at).pop()[1], pts, runs: L.runs, medals: L.medals}; }

// The save (spec 7): {meta, run} under KEY, a guest's as well. meta.n are counters (the larger wins on a merge, lastDay and the weeks too).
function newMeta(){ return {v:1, unlocks:[], ledger:{boons:[], relics:[]}, n:{runs:0, clears:0, best:0, streak:0, lastDay:0, clearWeek:0, pickWeek:0, lastPlay:0, step:0}, daily:{}, pick:null, leaders:{}, best:null, modes:{}}; } // EXMODES: n.step the Wilds' highest open step, modes countOf's tallies
// EXPASYNC2B (owner 17:09, for the rank and progress modules): a finished v 4 run's record. wentOutAt: the fight it ended on; opponents as met (bots: tier null).
function runRecord(run, first){ return Object.assign(isWilds(run) ? {mode: 'wilds'} : {}, {kind:'expedition', ranked: !!run.ranked, wins: run.wins, losses: run.losses, opponents: (run.opps || []).map(o=> ({snapshotId: o.snapshotId, tier: o.tier, step: o.step})),
  wentOutAt: run.fights, leader: run.leader, firstPlayOfDay: !!first}); }
// EXMODES ("We can see whats more fun."): on this device, a mode at a time: runs begun, finished (won or fallen), won, begun again within a day of that mode's last
// finished run, and where they ended (Rivals by round, the Wilds by act and stop). Runs of the old act map and of before 2027-01-01 are not counted.
const DAY_MS = 864e5, STOP_KEY = /^(r\d{1,3}|a[1-3]-(fight|elite|boss|map))$/, countOf = (meta, m)=> (meta.modes = isObj(meta.modes) ? meta.modes : {})[m] = own(meta.modes, m) ? meta.modes[m] : {begun: 0, ended: 0, won: 0, again: 0, last: 0, at: {}};
function modeBegin(meta, run, now){ if(!isLoop(run)) return; const c = countOf(meta, modeOf(run)); c.begun++; if(c.last && now >= c.last && now - c.last < DAY_MS) c.again++; run.told = 1; }
const stopKey = run=> isWilds(run) ? 'a' + run.act + '-' + (run.fell || 'map') : 'r' + run.round;
function modeEnd(meta, run){ if(!isLoop(run) || !run.told) return; const c = countOf(meta, modeOf(run)); if(run.over !== 'left'){ c.ended++; c.last = Math.max(c.last, run.updatedAt || 0); } if(run.over === 'cleared') c.won++; else { const k = stopKey(run); c.at[k] = (c.at[k] || 0) + 1; } }
function normModes(x){ const out = {}, N = v=> Math.max(0, Math.floor(Number(v) || 0)); Object.keys(MODES).forEach(m=>{ if(!isObj(x) || !own(x, m) || !isObj(x[m])) return; const c = x[m], at = {};
    Object.keys(isObj(c.at) ? c.at : {}).forEach(k=>{ if(STOP_KEY.test(k) && N(c.at[k])) at[k] = N(c.at[k]); }); out[m] = {begun: N(c.begun), ended: N(c.ended), won: N(c.won), again: N(c.again), last: N(c.last), at}; }); return out; }
function mergeModes(a, b){ const out = {}; Object.keys(MODES).forEach(m=>{ const x = a[m], y = b[m]; if(!x || !y){ if(x || y) out[m] = x || y; return; } const z = out[m] = {at: {}}; ['begun', 'ended', 'won', 'again', 'last'].forEach(k=> z[k] = Math.max(x[k], y[k]));
    [...new Set(Object.keys(x.at).concat(Object.keys(y.at)))].sort().forEach(k=> z.at[k] = Math.max(x.at[k] || 0, y.at[k] || 0)); }); return out; }
// A run's end, counted once; day: dungeonDayIndex. One unclaimed pick at a time, the earliest (as mergeSave keeps). A v 4 run returns its record (runRecord).
function finishRun(meta, run, day){
  if(!run || !run.over || run.counted) return false;
  if(day == null) day = run.daily;
  run.counted = true; const n = meta.n, s = score(run), week = weekOf(Number(day) || 0), first = (Number(day) || 0) > n.lastPlay; n.lastPlay = Math.max(n.lastPlay, Number(day) || 0);
  n.runs++; n.best = Math.max(n.best, s); if(run.over === 'cleared') n.clears++;
  if(run.over === 'cleared' && day != null && week > n.clearWeek && !meta.pick){ n.clearWeek = week; meta.pick = {week, o: shuffle(Object.keys(run.army).sort(), rngFor(run.seed, 'keep', week)).slice(0, 3)}; }
  modeEnd(meta, run); if(isWilds(run) && run.over === 'cleared') n.step = Math.max(n.step, Math.min(STEPS.length, (run.step | 0) + 1)); // EXMODES: a win opens the next step
  const reached = run.v === ROUND_V && !isWilds(run) ? [!!run.boss, run.wins >= EX.WIN / 2, run.wins >= EX.WIN].filter(Boolean).length : run.bosses; // v 4: the boss fought, 5 wins, 10 wins
  ['act1', 'act2', 'clear'].slice(0, reached).forEach(u=>{ if(!meta.unlocks.includes(u)) meta.unlocks.push(u); });
  run.boons.forEach(b=>{ if(!meta.ledger.boons.includes(b)) meta.ledger.boons.push(b); });
  run.relics.forEach(r=>{ if(!meta.ledger.relics.includes(r)) meta.ledger.relics.push(r); });
  // 2026-12-24 (TESTFIX1224): the leader id is saved data: the id shape keeps out "__proto__", own() keeps "constructor" off the shared Object
  if(run.v === ROUND_V && typeof run.leader === 'string' && /^[a-z0-9-]{1,60}$/.test(run.leader)){ const L = own(meta.leaders, run.leader) ? meta.leaders[run.leader] : (meta.leaders[run.leader] = {runs: 0, medals: 0}); L.runs++; if(run.over === 'cleared') L.medals++; }
  if(onDay(run, day) && MODES[modeOf(run)].ranked) meta.best = bestDay(meta.best, {d: day, w: run.wins}); // EXLOOK2: the day's best, in match wins
  if(run.daily != null && !meta.daily[run.daily]){
    meta.daily[run.daily] = {s, at: run.updatedAt};
    n.streak = n.lastDay === run.daily - 1 ? n.streak + 1 : 1; n.lastDay = Math.max(n.lastDay, run.daily);
    Object.keys(meta.daily).map(Number).sort((a, b)=> b - a).slice(EX.DAILY_KEEP).forEach(d=> delete meta.daily[d]);
  }
  touch(run); return run.v === ROUND_V ? runRecord(run, first) : true;
}
function normMeta(m){
  const z = newMeta(), strs = a=> Array.isArray(a) ? a.filter(x=> typeof x === 'string') : [];
  if(!m || typeof m !== 'object') return z;
  z.best = bestDay(m.best); z.modes = normModes(m.modes); z.unlocks = strs(m.unlocks); z.ledger.boons = strs(m.ledger && m.ledger.boons); z.ledger.relics = strs(m.ledger && m.ledger.relics);
  Object.keys(z.n).forEach(k=> z.n[k] = Math.max(0, Number(m.n && m.n[k]) || 0));
  Object.keys((m.daily && typeof m.daily === 'object') ? m.daily : {}).forEach(d=>{ const e = m.daily[d]; if(/^\d+$/.test(d) && e && typeof e === 'object') z.daily[d] = {s: Number(e.s) || 0, at: Number(e.at) || 0}; });
  const p = m.pick; if(isObj(p) && Number.isFinite(p.week) && p.week > z.n.pickWeek && strs(p.o).length) z.pick = {week: p.week, o: strs(p.o).slice(0, 3)};
  Object.keys(isObj(m.leaders) ? m.leaders : {}).forEach(id=>{ const e = m.leaders[id]; if(/^[a-z0-9-]+$/.test(id) && isObj(e)) z.leaders[id] = {runs: Math.max(0, Number(e.runs) || 0), medals: Math.max(0, Number(e.medals) || 0)}; });
  return z;
}
const isObj = o=> !!o && typeof o === 'object' && !Array.isArray(o);
function okRun(r){ return isObj(r) && typeof r.id === 'string' && typeof r.seed === 'string' && typeof r.path === 'string' && [r.army, r.levels, r.patches].every(isObj) && [r.relics, r.boons].every(Array.isArray)
  && ['act', 'row', 'lane', 'hp', 'maxHp', 'shells', 'floor', 'bosses', 'done'].every(k=> Number.isFinite(r[k])) && (r.pending === null || isObj(r.pending))
  && r.v !== 3 && (r.loop === undefined || (isLoop(r) && r.v === ROUND_V && SYSTEMS.includes(r.sys) && (r.twin === undefined || Number.isInteger(r.twin)) && (r.mode === undefined || own(MODES, r.mode)) && (r.mode !== 'wilds' || Number.isInteger(r.step)))) && (r.v !== ROUND_V || (['round', 'wins', 'losses', 'draws', 'hearts', 'fights', 'given', 'mdone', 'owed', 'rest', 'day'].every(k=> Number.isFinite(r[k])) && [r.log, r.missions].every(Array.isArray)
    && (r.boss === null || (isObj(r.boss) && Array.isArray(r.boss.met))))); } // EXPASYNC2B: a v 3 save (never shipped) loads as no run
// EXBAL2 (2026-12-25): a loop 5 run saved before these numbers (no run.nums) holds artefacts that now also bring Health (EX.L5.FX): it gets that Health once, so what
// the artefact says is true. What it had more of (Amber Heart, Acorn) it keeps; its floor of 12 stays its own.
// EXLOOK2 (2026-12-30): a run started before the path map walks on with it; its open Shop keeps its system to enter.
const NUMS = 2;
function upNums(run){ if(!isLoop(run) || run.nums >= NUMS) return run; run.nums = NUMS;
  const hp = [...new Set(run.relics)].filter(id=> own(ARTS, id) && own(EX.L5.FX, id)).reduce((t, id)=> t + Math.max(0, (EX.L5.FX[id].hp || 0) - (ARTS[id].fx.hp || 0)), 0); run.maxHp += hp; run.hp += hp; return run; }
function parseSave(x){ let o = null; try{ o = typeof x === 'string' ? JSON.parse(x) : x; }catch(e){} o = isObj(o) ? o : {};
  return {meta: normMeta(o.meta), run: okRun(o.run) ? upNums(o.run) : null}; }
// PROGRESS_MERGE_KEYS: unions, counters the larger, a day's first daily, the earliest unclaimed pick, one run (see keepRun).
function mergeSave(a, b){
  const A = parseSave(a), B = parseSave(b), m = newMeta(), u = (x, y)=> [...new Set(x.concat(y))].sort();
  m.unlocks = u(A.meta.unlocks, B.meta.unlocks); m.ledger.boons = u(A.meta.ledger.boons, B.meta.ledger.boons); m.ledger.relics = u(A.meta.ledger.relics, B.meta.ledger.relics);
  Object.keys(m.n).forEach(k=> m.n[k] = Math.max(A.meta.n[k], B.meta.n[k]));
  m.best = bestDay(A.meta.best, B.meta.best); m.modes = mergeModes(A.meta.modes, B.meta.modes); m.daily = Object.assign({}, B.meta.daily); Object.keys(A.meta.daily).forEach(d=>{ if(!m.daily[d] || A.meta.daily[d].at <= m.daily[d].at) m.daily[d] = A.meta.daily[d]; });
  u(Object.keys(A.meta.leaders), Object.keys(B.meta.leaders)).forEach(id=>{ const x = A.meta.leaders[id] || {runs: 0, medals: 0}, y = B.meta.leaders[id] || x;
    m.leaders[id] = {runs: Math.max(x.runs, y.runs), medals: Math.max(x.medals, y.medals)}; }); // EXPASYNC2B: each leader's counters, the larger
  m.pick = [A.meta.pick, B.meta.pick].filter(p=> p && p.week > m.n.pickWeek).sort((x, y)=> x.week - y.week)[0] || null; // a week claimed on either device is gone
  return JSON.stringify({meta: m, run: keepRun(A.run, B.run)});
}
// Two copies of one run (same id): the counted, then the finished one, so a lost run never comes back; else the later, then the counted.
function keepRun(x, y){
  if(!x || !y) return x || y;
  const rank = r=> x.id !== y.id ? 0 : r.counted ? 2 : r.over ? 1 : 0, at = r=> r.updatedAt || 0;
  return rank(x) !== rank(y) ? (rank(y) > rank(x) ? y : x) : at(x) !== at(y) ? (at(y) > at(x) ? y : x) : (y.counted && !x.counted ? y : x);
}

const api = {KEY, EX, ROW_STOPS, SLOTS, STARTERS, PERK_TOP, RELICS, ARTS, TARGETS, FK, fkId, TEMPLE, TECH, MUTATE, ENHANCE, BR_UP, OPT, POOLS, BOONS, EVENTS, makeMap, starters, starterArmy, roadFrom, foeFor, cardPool, cardOffers, boonOffers,
  artRoll, artOffers, artPrice, gainArt, fxList, fxSum, brOf, cardMods, mergeEffects, fightMods, fieldRules, actOffers, optTargets, optOk,
  offerable, newRun, reachable, enter, fightDone, choose, abandon, ROUND_V, roundFight, replay, LEADERS, TWISTS, GOALS, MISSIONS, FACTS, LEVEL_ONLY, NO_LEVEL, MASTERY, mastery,
  fightFacts, dayOf, bossFor, activityFor, baseOf, unlockedOf, runRecord, RV, SNAP, SNAP_KEYS, snapshotOf, checkSnap, botAnswer, botFacts, botSnap, poolFor, pickFoe, setFoe, armySize, armyLevel, relicRanks, score, dailySeed, newDailyRun, newMeta, finishRun,
  MILESTONES, milestones, weekOf, takePick, parseSave, mergeSave, merge: {[KEY]: mergeSave}};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodRogue = api;
Object.assign(api, {LEADER_BASE, LEADER_HP}); // EXPLEAD1 (2026-12-24): the leaders' own bases and Health, apart from the list above (another package edits it)
Object.assign(api, {V4_ONLY, shown}); // EXRULES1 (2026-12-25): the v 4 Campfire's own options, a card as its v 4 tile shows it
Object.assign(api, {mapView, coinOf, aidIn, onDay, twinIds, fightRound, LOOP_V, isLoop, SYSTEMS, systemsFor, pathFor, shopView, fxOf, actNum, shellsFor, cashOut, restFor, LOOP_OUT, missionOf, swapTargets, BOT, feats, worth, answersOf, gainOf, form10, rvOf}); // EXLOOP1 (2026-12-25)
Object.assign(api, {bossFight, meets, healsNext, foeSkills}); // EXBAL2 (2026-12-25): tools/rogue/loop5.js's boss probe
Object.assign(api, {LIES, TEMPER, temperOf, boastDue, setBoast, answerBoast, boastSide, boastShield}); // BOAST1 (2027-01-02)
Object.assign(api, {SKIES, skyRules, skyOf, skyAt, ROAD, SLOTS6, sysOf, eventOf, eventOk, wildGood}); // EXLUPUS1 (2027-01-01)
Object.assign(api, {MODES, WAY, WILDS: W, STEPS, FOE_ROWS, WILD_EVENTS, BOSS_ART, modeOf, isWilds, mapOf, rowsOf, wildFight, wildBoss, restHeal, eventArt, mergeMax, modeBegin, stopKey, askPrice}); // EXMODES (2027-01-01)
Object.assign(api, {openStop, bagFor, V4_OUT}); // LABDOD1-SIM (2026-12-25): a stop's offers made at any state (tools/rogue/labdod.js opens a Shop there), the activity bag
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
