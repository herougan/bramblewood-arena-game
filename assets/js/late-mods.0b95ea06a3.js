if(!__bwLateIn.mods){
window.BramblewoodRogue=void 0;window.__EXPROGRESS__=void 0;window.BramblewoodExProgress=void 0;window.BramblewoodDeckCheck=void 0;window.StoryUI=void 0;
(function(root){
'use strict';
let gh = null, bud = null, integ = null;
function Gh(){ return gh || (gh = root && root.BramblewoodGhosts || (typeof require === 'function' ? require('./bramblewood-ghosts.js') : null)); }
function Bud(){ return bud || (bud = root && root.BramblewoodBudget || (typeof require === 'function' ? require('./bramblewood-budget.js') : null)); }
function Integ(){ return integ || (integ = root && root.BramblewoodIntegrity || (typeof require === 'function' ? require('./bramblewood-integrity.js') : null)); }
const KEY = 'bramblewood_expedition_v1';
const EX = {ACTS:3, ROWS:4, LANES:3, FLOOR:16, MIN_FLOOR:12, HP:50, REST:0.3, PICKS:3, SKIP_SHELLS:10, TRAIN:2,
  SHELLS:{fight:[10,20], rival:[10,20], elite:[25,35], boss:[40,60]}, PRICE:{card:[40,55,70,90], boon:70, trim:50},
  SCORE:{act:1000, stop:100, win:1000, goal:300, mission:200, heart:100}, ACT_MAPS:[[1,6],[7,13],[14,20]], LAST_BOSS:[18,20], RIVAL_STAGE:[1,3,5], DAILY_KEEP:30,
  FOE:{fight:[0.8, 0.8, 0.84], elite:[0.72, 0.77, 0.8], boss:[0.78, 0.74, 0.78], rival:0.75},
  TIER_ODDS:[[62, 28, 9, 1, 0], [30, 40, 22, 7, 1], [10, 28, 35, 21, 6], [0, 15, 35, 35, 15]], ART_PRICE:[80, 110, 150, 200, 260],
  ACT_N:{lab:2, forge:3, altar:2, temple:3, camp:2, moon:2}, SHOP:{more:0.4, lean:0.35, leanPrice:60}, ARM_CAP:3, FOE_HP_CAP:40, FOE_HAND_CAP:2, PRICE_CAP:50,
  ACT:{distil:40, strip:25, tithe:60, reagent:4, bloodPrice:6, drain:9, essence:8, plating:8, cook:3, catalyst:3, grace:0.5, whet:1, drill:1, reinforce:3, anoint:3, tales:0, lupusDebt:8, lupusGaunt:1},
  RD:{ACT:5, SHELLS:12, HP:[14, 40], ROAD:[6, 13, 20, 20], ACTS:{shop:3, forge:2, lab:2, altar:2, camp:2, temple:1}, FEATURE:2, MERGE_MAX:3, STOP:100, REST:10,
    BAG:true},
  HEARTS:3, WIN:10, HEAL_AT:3, HEAL_EVERY:0,
  BOSS:{AFTER:5, MAPS:[8, 13], GOALS:3, COUNTS:false},
  MISSION:{EVERY:2, MAX:3, SHELLS:30},
  START:{CHARS:4, BASE:9, OFFER:6, PICK:3, OWN:3},
  L5:{INCOME:[3, 3, 4, 4], CASH:1, CARD:[2, 2, 3, 4, 5], ART:[4, 5, 7, 9, 12], BOON:{hearty:5, flying:3, thorns:3, armor:3, poison:2}, TRIM:1, REROLL:1, OFF_CAP:4, WAYS:2, MISSION:5, HOARD:10, ACT:{distil:2, strip:2, cook:8, drill:3, reinforce:5, anoint:2, tales:3}, REST:20,
    HP:{'wandering-traveller':-4, 'wandering-mage':7, 'yeti-chieftain':-3, 'wolfsbane-alpha':-6, 'legate-of-rivergate':4, 'gold-throat-elder':4}, BOSS:[24, 30, 34, 36, 37, 38, 39], BOSS_UP:0, HEAL:[3], START_SPAN:2, FLOOR:[10, 8], BOTS:6, EARLY:3, LONE:2, FOES:[[0, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 1], [1, 2, 0, 2, 1, 0], [3, 3, 3, 2, 3, 3]], RECORD:[0.5, 0.7],
    FX:{mossyStone:{winHeal:0, hp:5}, herbPouch:{winHeal:0, hp:8}, hearthstone:{winHeal:0, hp:13, rest:10}, barkCup:{heal:0, hp:5, rest:5}, dewdrop:{heal:0, winHeal:0, hp:5, rest:5}, kettle:{hp:3, rest:10}, everspring:{winHeal:0, hp:35},
      worldSeed:{winHeal:0}, acorn:{shells:20, hp:4}, seedPouch:{hp:10}, glowJar:{hp:5}, windVane:{hp:5}, moonstone:{hp:8}, sunstone:{hp:8}, waxSeal:{hp:4}, scoutsCompass:{hp:5}, royalCharter:{shells:30}, twinFigurine:{hp:9}, oldMap:{hp:2}, oakHeart:{hp:8}, pinecone:{hp:3}, copperBell:{hp:3}, antlerCrown:{hp:9}, cartographerSet:{hp:9}, hornbeam:{hp:4}, riverPearl:{hp:5}, twine:{hp:5}, sling:{hp:4}, bleedingMoss:{hp:6}, venomGland:{hp:4}, pricklyBur:{hp:4}, tortoiseComb:{hp:7}, mirrorShard:{hp:12}, heraldHorn:{hp:9}, briarMoat:{hp:5}, amberHeart:{hp:15}, elderBark:{hp:12}},
    POWER:'any', WON:0, AID:{on:null, hp:10, atk:6},
    CH:{sky:1, road:3, wild:{card:4, relic:3, sale:3}, off:1, moon:1, boast:3, guess:6  },
    ACT_N:{lab:3, altar:3}, ART_OUT:['t2', 't5', 't6', 'b4', 'b5', 'b6', 'r3', 'r5', 't3', 'r2'],
    BANDS:[[[0, 2], [0, 2], [1, 3]], [[0, 2], [2, 3], [2, 4]], [[2, 3], [2, 4], [3, 5]], [[2, 4], [3, 5], [3, 6]]]}};
const ROUND_V = 4, LOOP_V = 5;
const isLoop = run=> !!run && run.loop === LOOP_V;
const MODES = {rivals: {track: 'rounds', hearts: EX.HEARTS, win: EX.WIN, hp: 'fresh', ranked: true, day: true}, wilds: {track: 'map', hearts: 1, win: 0, hp: 'carried', ranked: false, day: false}};
const modeOf = run=> run && run.mode === 'wilds' ? 'wilds' : 'rivals', isWilds = run=> isLoop(run) && run.mode === 'wilds';
const W = {ROWS: [['fight', 'fight', 'event'], ['elite', 'event', 'fight'], ['fight', 'fight', 'event'], ['elite', 'peddler', 'event'], ['camp', 'peddler', 'event']],
  HP: {fight: [20, 31, 41], elite: [26, 38, 50], boss: [39, 50, 62]}, ROW: 1, UP: {fight: [[0, 1], [1, 1], [2, 3]], elite: [[0, 2], [1, 3], [2, 5]], boss: [[0, 4], [1, 3], [2, 7]]},
  START: -14, SHELLS: {fight: 6, elite: 9, boss: 12}, REST: 0.3, BOSS_HEAL: 0.4, MORE: 1, MERGE: 5,
  LEAD: {'gold-throat-elder': 6, 'legate-of-rivergate': 7, 'wolfsbane-alpha': 8, 'wandering-traveller': -7, 'wandering-mage': -4},
  GIFT: {'gold-throat-elder': 'whetstone', 'legate-of-rivergate': 'warBanner', 'wolfsbane-alpha': 'vineWhip', 'yeti-chieftain': 'oakHeart', 'wandering-mage': 'shellNecklace', 'wandering-traveller': 'pebble'},
  FX: {twinFigurine: {hp: 0}, worldSeed: {hp: 12, winHeal: 3}}, ART_OUT: ['frostCharm', 'eclipseStone']};
const STEPS = [{foeHp: 10}, {elite: [0, 2]}, {price: 1}, {boss: [0, 1]}, {rest: -0.1}, {foe: [0, 1]}, {hp: -8}, {bossArt: 1}];
const stepSum = (run, k)=> STEPS.slice(0, run.step | 0).reduce((t, s)=> t + (Number(s[k]) || 0), 0), stepUp = (run, k)=> STEPS.slice(0, run.step | 0).reduce((t, s)=> s[k] ? [t[0] + s[k][0], t[1] + s[k][1]] : t, [0, 0]);
const ROW_STOPS = [['fight','fight','event'], ['elite','event','fight'], ['camp','peddler','event']];
const SLOTS = ['event', 'lab', 'forge', 'altar', 'temple'], SLOTS6 = SLOTS.concat(['moon']);
function makeMap(seed, v, stops0, slots){ return [1, 2, 3].map(act=>{ const rows = (stops0 || ROW_STOPS).map((stops, i)=> shuffle(stops, rngFor(seed, act, i + 1, 'map')));
  if(v === 1) return rows; const slot = shuffle(slots || SLOTS, rngFor(seed, act, 'slots')); let k = 0;
  return rows.map(row=> row.map(s=> s === 'event' ? slot[k++] : s)); }); }
const STARTERS = [
  {id:'riverbank', icon:'🦦', deck:{'water-vole':3, 'muskrat-reedgatherer':2, 'beaver-builder':2, 'limpet-clinger':2, 'conch-crawler':2, 'raft-spider':2, 'lotus-frog':1  , 'lodge-engineer':1, 'river-dolphin':1}},
  {id:'skyward', icon:'🪶', deck:{'kittiwake-flock':3, 'shell-drop-gull':2, 'cormorant':2, 'gannet-nestweaver':2, 'skylark':2, 'razorbill':3, 'eagle-sharpshooter':2}},
  {id:'bogland', icon:'🐸', deck:{'springtail-hopper':3, 'cricket-drummer':2, 'muskrat-reedgatherer':2  , 'mudpuppy':2, 'bog-leech':2, 'fire-ant-raft':2, 'soldier-ant':1, 'cottonmouth-matriarch':1, 'lotus-frog':1}},
];
function starters(meta){ const u = (meta && meta.unlocks) || []; return STARTERS.filter(s=> !s.unlock || u.includes(s.unlock)); }
function starterArmy(id){ const s = STARTERS.find(x=> x.id === id); return s ? Object.assign({}, s.deck) : null; }
const PERK_TOP = {r1:3, r2:1, r3:1, r4:2, r5:1, r6:1, r7:1, t1:2, t2:1, t3:1, t4:2, t5:1, t6:1, t7:1, b1:2, b2:1, b4:1, b5:2, b6:1, b7:1};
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
const RELICS = ART_ROWS.map(a=> a[0]);
const LEVEL_ONLY = new Set(RELICS.filter(id=>{ const k = Object.keys(ARTS[id].fx); return k.length && k.every(x=> x === 'lvAll' || x === 'lvRand'); }));
const NO_LEVEL = ['train', 'catalyst', 'anneal', 'tithe'];
const V4_OUT = ['coldWelcome', 'fletch'];
const LOOP_OUT = ['clearSky', 'stillAir', 'seaSpray', 'culture', 'strip', 'kindle', 'whet', 'refit', 'compress', 'vow'  ];
const TARGETS = ['deck', 'bramble', 'cards', 'player', 'field'];
const FK = {mend:{me:1, on:'round', heal:1}, hardy:{me:1, on:'spawn', hp:1}, armour:{me:1, on:'aura', armor:1}, tithe:{me:1, on:'round', every:3, lumber:1},
  guards:{me:1, on:'aura', match:{keyword:['guardian']}, armor:1}, raptors:{me:1, on:'aura', match:{keyword:['flying']}, atk:1},
  chill:{me:0, on:'spawn', wait:1}, sting:{me:0, on:'round', every:2, dmg:1}, wetFoe:{me:0, on:'spawn', status:{wet:1}}};
const fkId = k=> 'ex' + k[0].toUpperCase() + k.slice(1);
const TEMPLE = {sunlit:{c:'terrain', i:'☀️', fx:{phase:'day', sh:10}}, moonlit:{c:'terrain', i:'🌙', fx:{phase:'night', sh:11}}, clearSky:{c:'terrain', i:'🌤️', fx:{clear:1}}, stillAir:{c:'terrain', i:'🍃', fx:{calm:1}},
  highWater:{c:'env', i:'🌊', fx:{tide:1, sh:8}}, mendingGround:{c:'env', i:'💚', fx:{fk:'mend'}}, seaSpray:{c:'env', i:'💧', fx:{fk:'wetFoe'}},
  hardyGround:{c:'buff', i:'🌱', fx:{fk:'hardy'}}, raptorRoost:{c:'buff', i:'🦅', fx:{fk:'raptors'}}, bulwarks:{c:'buff', i:'🛡️', fx:{fk:'guards', sh:5}},
  coldWelcome:{c:'hazard', i:'🥶', fx:{fk:'chill'}}, nettles:{c:'hazard', i:'🌿', fx:{fk:'sting'}}, moat:{c:'hazard', i:'🏰', fx:{foeHp:30, sh:3}},
  vanguard:{c:'deploy', i:'🚩', fx:{draw:2, sh:9}}, supplyCache:{c:'deploy', i:'🪵', fx:{lumber:2, sh:3}}, ambushGround:{c:'deploy', i:'🎯', fx:{foeHand:1}}, warChest:{c:'deploy', i:'💰', fx:{fk:'tithe', lumber:2}}};
const TECH = {barkPlate:{armor:2}, briarCoil:{thorns:3}, spyglass:{reach:true}, gliderWings:{flying:true}, venomNeedle:{poison:2}, sawEdge:{bleed:2},
  clockHeart:{endurance:true}, mirrorCloak:{evasive:true}, twinGears:{twinStrike:true}};
const MUTATE = {armor:1, thorns:3, evasive:true, poison:2, bleed:2, regen:2, reach:true, guardian:true};
const ENHANCE = {armor:1, thorns:2, poison:2, bleed:2, regen:2, shield:3};
const BR_UP = {hp:6, sh:4, arm:1, mend:2};
const WHET = '{"army":{"f":"cheap","atk":1}}';
const BOONS = {hearty:{atk:2, hp:2}, armor:{key:'armor', v:2}, thorns:{key:'thorns', v:2}, flying:{key:'flying', v:true}, poison:{key:'poison', v:2}};
const EVENTS = [{id:'toll', a:{shells:-30}, b:{hp:-6}}, {id:'rival', a:{fight:'rival'}, b:{}}, {id:'spring', a:{hp:8}, b:{shells:25}}];
function rngFor(...parts){ return Gh().mulberry32(Gh().hashStr(parts.join('|'))); }
function shuffle(a, r){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const own = (o, k)=> !!o && typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const item = (list, i)=> Number.isInteger(i) && i >= 0 && i < list.length ? list[i] : undefined;
const mapOf = run=> isWilds(run) ? makeMap(run.seed, 2, W.ROWS, run.ch && EX.L5.CH.moon ? SLOTS6 : SLOTS) : makeMap(run.seed, run.v), rowsOf = run=> isWilds(run) ? W.ROWS.length + 1 : EX.ROWS;
const here = run=> isWilds(run) ? ['w', run.act, run.row, run.lane] : isLoop(run) ? ['b', run.fights] : run.v === ROUND_V ? ['r', run.round] : [run.act, run.row, run.lane];
const has = (run, relic)=> run.relics.includes(relic);
const rk = (ctx, id)=> Bud().rankOf((ctx.defs[id] && ctx.defs[id].rarity) || 'common');
const KIND_OF = {skirmish:'fight', elite:'elite', boss:'boss', miniboss:'boss', subboss:'boss', finalboss:'boss', worldboss:'boss'};
function roadFrom(mainMaps, poolOf){
  return mainMaps.map(m=>{ const nodes = {fight:[], elite:[], boss:[]};
    (m.nodes || []).forEach(n=>{ const k = KIND_OF[n.kind]; if(k) nodes[k].push(n.key); });
    return {id: m.id, nodes, cards: (poolOf(m.id) || []).slice().sort()}; });
}
function foeFor(ctx, run, kind, row, lane){
  const [lo, hi] = EX.ACT_MAPS[run.act - 1], span = hi - lo + 1;
  const range = kind === 'boss' ? (run.act === EX.ACTS ? EX.LAST_BOSS : [lo + Math.floor(span / 2), hi]) : [lo + Math.floor(span * (row - 1) / 3), lo + Math.floor(span * row / 3) - 1];
  const list = ([a, b])=>{ const out = []; for(let n = a; n <= b; n++){ const m = ctx.road[n]; if(m) (m.nodes[kind] || []).forEach(node=> out.push({map: n, id: m.id, node})); } return out; };
  const opts = list(range).length ? list(range) : list([lo, hi]);
  return opts.length ? opts[Math.floor(rngFor(run.seed, run.act, row, lane, 'foe')() * opts.length)] : null;
}
const offerable = d=> !!d && !d.token && !d.test && !d.hallOfFame && !d.pool && !d.easterEgg && !d.hero && !d.raid && !d.hidden && !(d.effects || {}).leader;
const POOLS_OF = new WeakMap();
function cardPool(ctx, act, run){
  const a = Math.min(act, EX.ACT_MAPS.length), memo = POOLS_OF.get(ctx) || {}, U = run && run.unlocked && run.unlocked.cards; POOLS_OF.set(ctx, memo);
  if(!memo[a]){ const [lo, hi] = EX.ACT_MAPS[a - 1], out = new Set(); for(let n = lo; n <= hi; n++) ((ctx.road[n] || {}).cards || []).forEach(id=>{ if(offerable(ctx.defs[id])) out.add(id); }); memo[a] = [...out].sort(); }
  return U ? memo[a].filter(id=> U.includes(id)) : memo[a].slice();
}
function canAdd(ctx, run, id){ const G = Gh(), d = ctx.defs[id]; return !!d && (run.army[id] || 0) < G.capOf(d) && !G.rankBlocks(ctx.defs, run.army, id, run.leader ? [run.leader] : []); }
const BAND = {fight:[0,2], rival:[0,2], shop:[0,2], elite:[3,99], boss:[3,6], lose:[0,2], win:[2,3]};
function cardOffers(ctx, run, kind, n, bands, skip){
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
const pickOf = (a, r)=> a[Math.floor(r() * a.length)];
const cardsOf = run=> Object.keys(run.army).sort();
const minFloor = run=> isLoop(run) ? EX.L5.FLOOR[1] : EX.MIN_FLOOR;
const above = run=> armySize(run) > run.floor;
function fxList(run){ const out = [];
  (run.relics || []).forEach(id=>{ if(own(ARTS, id)) out.push(ARTS[id].fx); });
  (Array.isArray(run.field) ? run.field : []).forEach(id=>{ if(own(TEMPLE, id)) out.push(TEMPLE[id].fx); });
  (Array.isArray(run.fx) ? run.fx : []).forEach(f=>{ if(isObj(f)) out.push(f); });
  if(own(TWISTS, run.twist)) out.push(TWISTS[run.twist]);
  return isLoop(run) ? out.map(f=> fxOf(run, f)) : out; }
const ART_OF = new Map(RELICS.map(id=> [ARTS[id].fx, id]));
function fxOf(run, f){ const f0 = f, o5 = isLoop(run) && own(EX.L5.FX, ART_OF.get(f)) ? EX.L5.FX[ART_OF.get(f)] : null;
  if(o5 && !(isWilds(run) && (o5.winHeal === 0 || o5.heal === 0))) f = Object.assign({}, f, o5);
  if(isWilds(run) && own(W.FX, ART_OF.get(f0))) f = Object.assign({}, f, W.FX[ART_OF.get(f0)]);
  if(!isLoop(run) || !(f.shells || f.winShells || f.skip || f.price)) return f;
  const o = Object.assign({}, f), few = (v, by)=> Math.max(1, Math.round(v / by));
  if(f.shells) o.shells = few(f.shells, 10); if(f.winShells) o.winShells = few(f.winShells, 6); if(f.skip) o.skip = few(f.skip, 10);
  if(f.price){ o.off = few(f.price, 10); delete o.price; } return o; }
const actNum = (run, k)=> isLoop(run) && own(EX.L5.ACT, k) ? EX.L5.ACT[k] : EX.ACT[k];
const shellsFor = run=> isWilds(run) ? W.SHELLS[(run.pending || {}).kind] || W.SHELLS.fight : isLoop(run) ? EX.L5.INCOME[Math.min(EX.L5.INCOME.length, run.act) - 1] : EX.RD.SHELLS + run.round;
const restFor = run=> (isLoop(run) ? EX.L5.REST : EX.RD.REST) + fxSum(run, 'rest');
const cashOut = run=> (isLoop(run) ? EX.L5.CASH : EX.SKIP_SHELLS) + fxSum(run, 'skip');
const missionOf = (run, id)=> !own(MISSIONS, id) ? null : isLoop(run) && MISSIONS[id].state === 'shells' ? Object.assign({}, MISSIONS[id], {n: EX.L5.HOARD}) : MISSIONS[id];
function fxSum(run, k){ return fxList(run).reduce((a, f)=> a + (Number(f[k]) || 0), 0); }
const brOf = run=> Object.assign({arm:0, sh:0, mend:0}, isObj(run.br) ? run.br : {});
function artRoll(run, r, src, skip, tier){
  const odds = EX.TIER_ODDS[Math.min(EX.TIER_ODDS.length - 1, run.act - 1 + (src === 'boss' ? 1 : 0))], free = id=> !has(run, id) && !(skip || []).includes(id) && !(run.v === ROUND_V && LEVEL_ONLY.has(id)) && !(isLoop(run) && EX.L5.ART_OUT.includes(id)) && !(isWilds(run) && W.ART_OUT.includes(id));
  let t = tier; if(!t){ let x = r() * odds.reduce((a, b)=> a + b, 0); t = 1; for(let i = 0; i < odds.length; i++){ x -= odds[i]; if(x < 0){ t = i + 1; break; } } }
  for(let d = 0; d < 5; d++) for(const tt of [t + d, t - d]){ const ids = RELICS.filter(id=> ARTS[id].t === tt && free(id)); if(ids.length) return pickOf(ids, r); }
  return null;
}
function artOffers(run, n, src, tag, skip){ const r = rngFor(run.seed, ...here(run), tag || 'art:' + src), out = [];
  for(let i = 0; i < n; i++){ const id = artRoll(run, r, src, (skip || []).concat(out), isLoop(run) && i ? ARTS[out[0]].t : undefined); if(!id) break; out.push(id); } return out; }
const relicOffers = (run, n, tag)=> artOffers(run, n, 'boss', tag);
function artPrice(run, id){ return priceOf(run, EX.ART_PRICE[(ARTS[id] ? ARTS[id].t : 1) - 1]); }
function priceOf(run, base){ return Math.max(1, Math.round(base * (1 - Math.min(EX.PRICE_CAP, fxSum(run, 'price')) / 100))); }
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
  if(f.twin && isLoop(run)){ run.twin = (run.twin | 0) + f.twin; twinLeft(ctx, run); }
  else for(let i = 0; i < (f.twin | 0); i++){ const ok = cardsOf(run).filter(k=> canAdd(ctx, run, k)); if(ok.length) run.army[pickOf(ok, r)]++; }
  for(let i = 0; i < (f.addCard | 0); i++){ const ok = cardPool(ctx, run.act, run).filter(k=> rk(ctx, k) <= 2 && canAdd(ctx, run, k)); if(ok.length) addCard(run, pickOf(ok, r)); }
}
function shopNow(run, f){ const q = run.pending, p = q && (q.k === 'shop' ? q : q.next); if(!isLoop(run) || !p || p.k !== 'shop') return;
  if(f.off) p.off = Math.min(EX.L5.OFF_CAP, (p.off || 0) + f.off); if(f.scout) p.path = pathFor(run); }
const twinIds = (ctx, run)=> cardsOf(run).filter(id=> canAdd(ctx, run, id));
const twinLeft = (ctx, run)=>{ if(run.twin && !twinIds(ctx, run).length) run.twin = 0; };
function effOf(defs, run, id){ const d = defs[id] || {}, p = (run.patches || {})[id] || {}; return Object.assign({}, d.effects || {}, p.add || {}, p.enh || {}, own(TECH, p.tech) ? TECH[p.tech] : {}); }
function fits(defs, run, id, f){ const d = defs[id] || {}, cost = Number(d.cost) || 0; if(f === 'all') return true; if(f === 'cheap') return cost <= 0; if(f === 'big') return cost >= 2; const e = effOf(defs, run, id);
  return (f === 'fly' && !!e.flying) || (f === 'ground' && !e.flying) || (/^skill:/.test(f || '') && !!e[f.slice(6)]); }
function cardMods(defs, run, id, L){
  const p = (run.patches || {})[id] || {}, out = {atk: 0, hp: 0, add: {}, trig: []};
  const put = add=> Object.keys(add || {}).forEach(k=>{ const v = add[k]; out.add[k] = typeof v === 'number' ? (Number(out.add[k]) || 0) + v : v; });
  (L || fxList(run)).forEach(f=>{ const m = f.army; if(!m || !fits(defs, run, id, m.f)) return; out.atk += m.atk || 0; out.hp += m.hp || 0; put(m.add); });
  out.atk += p.drill | 0; out.hp += p.drill | 0;
  put(isObj(p.enh) ? p.enh : null); if(own(TECH, p.tech)) put(TECH[p.tech]);
  if(Array.isArray(p.trig)) out.trig = p.trig.filter(isObj);
  return out;
}
function mergeEffects(eff, m){
  const out = Object.assign({}, eff || {});
  Object.keys(m.add || {}).forEach(k=>{ const v = m.add[k], cur = out[k];
    if(cur == null || cur === false) out[k] = v; else if(typeof v === 'number' && typeof cur === 'number') out[k] = cur + v; });
  if((m.trig || []).length) out.triggers = (Array.isArray(out.triggers) ? out.triggers : []).concat(m.trig.map(t=> Object.assign({}, t)));
  return out;
}
function fightMods(run, L){ const br = brOf(run); L = L || fxList(run); const sum = k=> L.reduce((a, f)=> a + (Number(f[k]) || 0), 0);
  return {arm: Math.min(EX.ARM_CAP, sum('arm') + br.arm), sh: sum('sh') + br.sh, lumber: sum('lumber'), draw: sum('draw'),
    foeHp: Math.min(EX.FOE_HP_CAP, sum('foeHp')), foeHand: Math.min(EX.FOE_HAND_CAP, sum('foeHand')),
    ...(isWilds(run) ? {hp: run.hp - EX.HP} : run.v === ROUND_V ? {hp: Math.max(EX.RD.HP[0] - fightHp(run.round), run.hp - EX.HP + (run.rest | 0))} : {})}; }
const fightHp = r=> Math.min(EX.RD.HP[1], EX.RD.HP[0] + r);
const fightRound = run=> run.pending && run.pending.k === 'fight' ? run.pending.r : run.pending && run.pending.k === 'event' && run.pending.next && run.pending.next.k === 'fight' ? run.pending.next.r : run.round === EX.BOSS.AFTER && !run.boss ? run.round : run.round + 1;
const payable = (run, n)=> isWilds(run) ? run.hp > n : !isLoop(run) || fightHp(fightRound(run)) + run.hp - EX.HP + (run.rest | 0) - n >= EX.RD.HP[0];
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
  devour:{c:'consume', need:2, ok:(ctx, run)=> above(run) && cardsOf(run).length >= 2,
    go:(ctx, run, o, [a, b])=>{ const d = run.v === ROUND_V ? shown(ctx, run, a) : ctx.defs[a] || {}; if(a === b || !removeCard(run, a) || !own(run.army, b)) return false;
      const half = v=> (run.v === ROUND_V ? Math.floor : Math.ceil)((Number(v) || 0) / 2);   return statUp(half(d.attack), half(d.health))(ctx, run, o, [b]); }},
  drain:{c:'consume', need:1, ok:(ctx, run)=> run.hp > EX.ACT.drain && payable(run, EX.ACT.drain), go:(ctx, run, o, ids)=>{ run.hp -= EX.ACT.drain; return statUp(3, 0)(ctx, run, o, ids); }},
  essence:{c:'consume', need:1, ok:(ctx, run)=> above(run), go:(ctx, run, o, [id])=>{ if(!removeCard(run, id)) return false; run.maxHp += EX.ACT.essence; run.hp += EX.ACT.essence; return true; }},
  meltdown:{c:'consume', need:0, roll:(ctx, run, r)=>{ const held = run.relics.filter(id=> ARTS[id] && ARTS[id].t < 5).sort(); if(!held.length) return {lose: null, art: null};
      const lose = pickOf(held, r); return {lose, art: artRoll(run, r, 'act', [], ARTS[lose].t + 1)}; },
    ok:(ctx, run, o)=> !!o.lose && has(run, o.lose) && !!o.art && !has(run, o.art), go:(ctx, run, o)=>{ run.relics = run.relics.filter(x=> x !== o.lose); return gainArt(ctx, run, o.art); }},
  lupusDebt:{need:1, can:(ctx, run, o, id)=> canBite(ctx, run, id), go:(ctx, run, o, [id])=> gives('lupus', actNum(run, 'lupusDebt'))(run, id)},
  lupusGaunt:{need:1, can:(ctx, run, o, id)=> canBite(ctx, run, id), go:(ctx, run, o, [id])=> statUp(-actNum(run, 'lupusGaunt'), -actNum(run, 'lupusGaunt'))(ctx, run, o, [id]) && gives('lupus', true)(run, id)},
  lupusPrey:{need:2, ok:(ctx, run)=> above(run) && cardsOf(run).length >= 2, can:(ctx, run, o, id, i)=> i === 0 || canBite(ctx, run, id),
    go:(ctx, run, o, [a, b])=> a !== b && removeCard(run, a) && own(run.army, b) && gives('lupus', true)(run, b)},
  train:{need:2, go:(ctx, run, o, ids)=>{ ids.forEach(id=> run.levels[id]++); return true; }},
  cook:{need:0, go:(ctx, run)=>{ const n = actNum(run, 'cook'); run.maxHp += n; run.hp += n; return true; }},
  kindle:{need:1, ok:(ctx, run)=> above(run), go:(ctx, run, o, [id])=> removeCard(run, id)},
  drill:{need:1, ok:(ctx, run)=> run.v === ROUND_V, can:(ctx, run, o, id)=>{ const d = ctx.defs[id] || {}; return d.attack != null || d.health != null; },
    go:(ctx, run, o, ids)=>{ ids.forEach(id=>{ const p = patchOf(run, id); p.drill = (p.drill | 0) + actNum(run, 'drill'); }); return true; }},
  tales:{need:0, ok:(ctx, run)=> run.v === ROUND_V && (run.missions || []).some(m=> own(MISSIONS, m.id) && !MISSIONS[m.id].p),
    go:(ctx, run)=>{ const old = run.missions.filter(m=> !MISSIONS[m.id].p).map(m=> m.id); run.missions = run.missions.filter(m=> MISSIONS[m.id].p);
      old.forEach(()=>{ const held = run.missions.map(m=> m.id), ids = Object.keys(MISSIONS).filter(id=> !MISSIONS[id].p && !held.includes(id) && !old.includes(id));
        if(ids.length) run.missions.push({id: pickOf(ids, rngFor(run.seed, 'mission', run.given++)), got: 0}); });
      run.shells += actNum(run, 'tales'); return true; }},
};
function shown(ctx, run, id){ const b = ctx.defs[id] || {}, L = (ctx.lv10 && ctx.lv10(id)) || b, p = run.patches[id] || {}, m = cardMods(ctx.defs, run, id);
  return {attack: b.attack == null ? null : Math.max(0, (Number(L.attack) || 0) + (p.atk || 0) + m.atk), health: b.health == null ? null : Math.max(1, (Number(L.health) || 0) + (p.hp || 0) + m.hp)}; }
const POOLS = {lab:['mutate', 'transmute', 'clone', 'splice', 'distil', 'catalyst', 'stimulant', 'compress', 'culture', 'reagent', 'stabilise'],
  forge:['temper', 'hone', 'reinforce', 'sharpen', 'tech', 'refit', 'strip', 'enhance', 'anneal', 'plating', 'fletch', 'whet'],
  altar:['blessing', 'anoint', 'vigil', 'grace', 'bloodPrice', 'offering', 'tithe', 'vow', 'devour', 'drain', 'essence', 'meltdown'], camp:['train', 'cook', 'kindle', 'drill', 'tales'], temple: Object.keys(TEMPLE), moon:['lupusDebt', 'lupusGaunt', 'lupusPrey']};
const V4_ONLY = ['drill', 'tales'];
const optOk = (ctx, run, o)=> !isObj(o) ? false : own(TEMPLE, o.id) ? !(run.field || []).includes(o.id) : own(OPT, o.id) && (!OPT[o.id].ok || OPT[o.id].ok(ctx, run, o)) && (!OPT[o.id].need || cardsOf(run).some(id=> optCan(ctx, run, o, id, 0)));
const optCan = (ctx, run, o, id, i)=> own(run.army, id) && (!OPT[o.id].can || OPT[o.id].can(ctx, run, o, id, i));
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
function optTargets(ctx, run, o, i){ return isObj(o) && own(OPT, o.id) ? cardsOf(run).filter(id=> optCan(ctx, run, o, id, i | 0)) : []; }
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
function addCard(run, id){ run.army[id] = (run.army[id] || 0) + 1; if(run.v !== ROUND_V) run.levels[id] = Math.max(run.levels[id] || 0, armyLevel(run)); }
function removeCard(run, id){ if(!own(run.army, id) || armySize(run) <= run.floor) return false; if(!--run.army[id]){ delete run.army[id]; delete run.levels[id]; delete run.patches[id]; } return true; }
function armySize(run){ return Object.values(run.army).reduce((a, b)=> a + b, 0); }
function armyLevel(run){ return 1 + run.bosses; }
function relicRanks(run){ const out = {}; run.relics.forEach(id=>{ if(PERK_TOP[id]) out[id] = PERK_TOP[id]; }); return out; }
function score(run){ const S = EX.SCORE; return run.v === ROUND_V && !isWilds(run) ? S.win * run.wins + S.goal * (run.boss ? run.boss.met.length : 0) + S.mission * run.mdone + S.heart * run.hearts
  : S.act * run.bosses + S.stop * run.done + Math.max(0, run.hp); }
function newRun(seed, starter, now, v, day, opts){
  const loop = v === LOOP_V, round = loop || v === ROUND_V, wild = loop && !!opts && opts.mode === 'wilds', army = round ? {} : starterArmy(starter); if(!army) return null;
  const levels = {}; Object.keys(army).forEach(id=> levels[id] = 1);
  const run = {v: round ? ROUND_V : 2, id: String(seed) + '@' + (Number(now) || 0), seed: String(seed), starter: round ? null : starter, army, floor: loop ? EX.L5.FLOOR[0] : round ? EX.MIN_FLOOR : EX.FLOOR, levels, patches:{}, boons:[], leader:null, relics:[], field:[], fx:[], br:{arm:0, sh:0, mend:0}, shells:0, hp: EX.HP, maxHp: EX.HP,
    act:1, row:0, lane:-1, path:'', bosses:0, done:0, pending:null, over:null, daily:null, counted:false, updatedAt: Number(now) || 0};
  if(round){ day = Number(day) || 0; const d = dayOf(wild ? 'wilds:' + seed : day), U = unlockedOf(opts && opts.unlocked), lead = U && U.leaders ? d.order.filter(id=> U.leaders.includes(id)).slice(0, EX.START.CHARS) : d.leaders;
    Object.assign(run, {day, twist: d.twist, unlocked: U, ranked: !!(opts && opts.ranked), opps: [], round: 1, wins: 0, losses: 0, draws: 0, hearts: EX.HEARTS, fights: 0, missions: [], given: 0, mdone: 0, owed: 0, rest: 0, boss: null, log: []}, loop ? {loop: LOOP_V, nums: NUMS, ch: 2  , sys: wild ? SYSTEMS[0]   : systemsFor(day, 1, EX.L5.CH.moon ? SYSTEMS : SYSTEMS.slice(0, 5))[0], held: null, mode: wild ? 'wilds' : 'rivals'} : {});
    if(wild) Object.assign(run, {step: Math.max(0, Math.min(STEPS.length, Number(opts.step) | 0)), hearts: MODES.wilds.hearts, ranked: false}); else { giveMission(run, true); giveMission(run, false); } run.pending = {k:'leader', o: lead.length ? lead : d.leaders}; }
  return run;
}
function touch(run, now){ run.updatedAt = Math.max(Number(now) || 0, (run.updatedAt || 0) + 1); return true; }
function reachable(run){
  if(run.over || (isWilds(run) ? !run.pending || run.pending.k !== 'map' : run.pending || run.v === ROUND_V)) return [];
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
function openStop(ctx, run, kind){
  if(kind === 'camp') return run.v === 1 ? {k:'camp'} : {k:'camp', o: actOffers(ctx, run, 'camp')};
  if(isWilds(run) && ['fight', 'elite', 'boss'].includes(kind)) return wildFight(run, kind);
  if(kind === 'event') return isWilds(run) ? {k:'event', id: pickOf(WILD_EVENTS, rngFor(run.seed, ...here(run), 'event')).id} : {k:'event', id: EVENTS[Math.floor(rngFor(run.seed, ...here(run), 'event')() * EVENTS.length)].id};
  if(POOLS[kind]) return {k:'act', a: kind, o: actOffers(ctx, run, kind)};
  if(isLoop(run) && (kind === 'shop' || kind === 'peddler')) return openShop(ctx, run);
  if(kind !== 'peddler' && kind !== 'shop') return fightPending(ctx, run, kind);
  const svc = rngFor(run.seed, ...here(run), 'shop:svc'), more = svc() < EX.SHOP.more, lean = svc() < EX.SHOP.lean && run.floor > EX.MIN_FLOOR;
  const stock = cardOffers(ctx, run, 'shop', more ? 6 : 3).map(id=> ({t:'card', id, price: priceOf(run, EX.PRICE.card[Math.min(3, Math.max(0, rk(ctx, id) - 1))])}));
  boonOffers(ctx, run, 1, 'shopboon').forEach(o=> stock.push({t:'boon', o, price: priceOf(run, EX.PRICE.boon)}));
  artOffers(run, 1, 'act', 'relic').forEach(id=> stock.push({t:'relic', id, price: artPrice(run, id)}));
  if(lean) stock.push({t:'lean', price: priceOf(run, EX.SHOP.leanPrice)});
  return {k:'shop', stock: stock.concat([{t:'trim', price: priceOf(run, EX.PRICE.trim)}]), sold:[]};
}
const LEADERS = {'legate-of-rivergate': 'riverbank', 'wandering-traveller': 'riverbank', 'gold-throat-elder': 'skyward', 'yeti-chieftain': 'skyward',
  'wolfsbane-alpha': 'bogland', 'wandering-mage': 'bogland'};
const LEADER_BASE = {
  'gold-throat-elder': {'kittiwake-flock': 1, 'limpet-clinger': 2, 'conch-crawler': 2, 'raft-spider': 2, 'water-vole': 2},
  'wolfsbane-alpha': {'springtail-hopper': 2, 'cricket-drummer': 2, 'red-backed-salamander': 2, 'bramble-sprout': 2, 'mole-cricket-megaphone': 1},
  'wandering-traveller': {'cave-pseudoscorpion': 2, 'feral-tomcat': 2, 'gale-swift': 2, 'kittiwake-flock': 2, 'krill-swarm': 1},
  'yeti-chieftain': {'kittiwake-flock': 2, 'cormorant': 2, 'water-vole': 2, 'raft-spider': 1, 'limpet-clinger': 1, 'conch-crawler': 1},
  'wandering-mage': {'kittiwake-flock': 2, 'cormorant': 2, 'gannet-nestweaver': 1, 'skylark': 1, 'shell-drop-gull': 2, 'gale-swift': 1}};
const LEADER_HP = {'wandering-traveller': 6, 'wolfsbane-alpha': -10};
function unlockedOf(u){ if(!isObj(u)) return null; const out = {}, ids = a=> Array.isArray(a) ? [...new Set(a.filter(x=> typeof x === 'string'))].sort() : null;
  ['leaders', 'cards'].forEach(k=>{ const v = ids(u[k]); if(v) out[k] = v; }); return Object.keys(out).length ? out : null; }
const TWISTS = {sunlit:{phase:'day'}, moonlit:{phase:'night'}, highWater:{tide:1}, mendingGround:{fk:'mend'}, raptorRoost:{fk:'raptors'}, nettles:{fk:'sting'},
  bounty:{winShells:8}, plenty:{picks:1}, bargains:{price:20}, vanguard:{draw:1}};
const SKIES = {clear:{}, rain:{fk:'mend'}, hail:{fk:'sting'}, sun:{phase:'day'}, moon:{phase:'night'}, tide:{tide:1}, spring:{fk:'hardy'}, frost:{fk:'chill'}};
function skyOf(day, r){ const ks = Object.keys(SKIES); let out = 'clear'; for(let k = 2; k <= r; k++) out = pickOf(ks.filter(x=> x !== out), rngFor('expedition-day', day, 'sky', k)); return out; }
function skyRules(r, k){ const f = own(SKIES, k) ? SKIES[k] : {}; if(f.phase && !r.crushingDepths) r.phase = f.phase; if(f.tide) r.permaTide = true;
  if(f.fk){ const e = Object.assign({id: 'sky' + k[0].toUpperCase() + k.slice(1)}, FK[f.fk]); delete e.me; r.fieldKinds = [].concat(r.fieldKinds || [], e); } return r; }
const skyAt = (run, r)=> isLoop(run) && !isWilds(run) && run.ch && EX.L5.CH.sky ? skyOf(run.day, r) : null;
const GOALS = {keep3:{k:'alive', min:3}, noLoss:{k:'lost', max:0}, firstBlood:{k:'firstKill', min:1, max:2}, slayer:{k:'kills', min:5}, wall:{k:'hqLost', max:10},
  hold:{k:'turns', min:8}, swift:{k:'turns', max:8, win:true}};
const MISSIONS = {wins3:{p:1, sum:'won', n:3}, kills12:{p:1, sum:'kills', n:12}, played20:{p:1, sum:'played', n:20}, arts4:{p:1, state:'arts', n:4}, army16:{p:1, state:'army', n:16},
  flawless:{fight:{k:'lost', max:0, win:true}}, crowd:{fight:{k:'alive', min:4}}, quick:{fight:{k:'turns', max:6, win:true}}, firstStrike:{fight:{k:'firstKill', min:1, max:1}},
  bulwark:{fight:{k:'hqLost', max:5, win:true}}, hoard:{state:'shells', n:100}};
const FACTS = ['turns', 'alive', 'lost', 'kills', 'firstKill', 'hqLost', 'played'];
function factsOf(x){ if(!isObj(x)) return null; const f = {}; FACTS.forEach(k=> f[k] = Math.max(0, Math.min(999, Math.floor(Number(x[k]) || 0)))); return f; }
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
function dayOf(day){ const r = rngFor('expedition-day', day), tw = Object.keys(TWISTS);
  const twist = tw[Math.floor(r() * tw.length)], order = shuffle(Object.keys(LEADERS), r);
  return {twist, order, leaders: order.slice(0, EX.START.CHARS), feature: pickOf(Object.keys(EX.RD.ACTS), r),
    goals: shuffle(Object.keys(GOALS), r).slice(0, EX.BOSS.GOALS)}; }
function bossFor(ctx, day, loop){ const out = [], [lo, hi] = EX.BOSS.MAPS, maps = loop ? EX.L5.BOSS : Array.from({length: hi - lo + 1}, (_, i)=> lo + i);
  for(const n of maps){ const m = ctx.road[n]; if(m) (m.nodes.boss || []).forEach(node=> out.push({map: n, id: m.id, node})); }
  return out.length ? out[Math.floor(rngFor('expedition-day', day, 'boss')() * out.length)] : null; }
function activityFor(day, r){
  if(EX.RD.BAG) return bagFor(day, r);
  const W = Object.assign({}, EX.RD.ACTS); W[dayOf(day).feature] *= EX.RD.FEATURE; let temple = false, out = null;
  for(let k = (Math.ceil(r / EX.RD.ACT) - 1) * EX.RD.ACT + 1; k <= r; k++){ const w = Object.assign({}, W); if(temple) delete w.temple;
    out = pickW(w, rngFor('expedition-day', day, 'act', k)); temple = temple || out === 'temple'; }
  return out;
}
function bagFor(day, r){
  const kinds = Object.keys(EX.RD.ACTS).concat([dayOf(day).feature]); let left = [], prev = null, refills = 0;
  for(let k = 1; k <= r; k++){ let i = left.findIndex(x=> x !== prev);
    if(i < 0){ left = left.concat(shuffle(kinds, rngFor('expedition-day', day, 'bag', refills++))); i = left.findIndex(x=> x !== prev); }
    prev = left.splice(i, 1)[0]; }
  return prev; }
const SYSTEMS = ['lab', 'forge', 'altar', 'camp', 'temple', 'moon'], sysOf = run=> run.ch && EX.L5.CH.moon ? SYSTEMS : SYSTEMS.slice(0, 5);
function systemsFor(day, b, all){ const SYSTEMS5 = all || SYSTEMS;
  const f = dayOf(day).feature, kinds = SYSTEMS5.concat([own(POOLS, f) ? f : pickOf(SYSTEMS5, rngFor('expedition-day', day, 'feature5'))]); let left = [], prev = [], refills = 0;
  for(let k = 1; k <= b; k++){ const pair = [];
    while(pair.length < 2){ const i = left.findIndex(x=> !prev.includes(x) && !pair.includes(x));
      if(i < 0) left = left.concat(shuffle(kinds, rngFor('expedition-day', day, 'pairs', refills++))); else pair.push(left.splice(i, 1)[0]); }
    prev = pair; }
  return prev; }
function waysAt(run, b){ const pair = systemsFor(run.day, b, sysOf(run));
  return pair.concat(shuffle(sysOf(run), rngFor('expedition-day', run.day, 'way', b)).filter(x=> !pair.includes(x))).slice(0, EX.L5.WAYS + (fxSum(run, 'scout') ? 1 : 0)); }
function mapView(run, ahead){ if(!isLoop(run)) return null; const p = run.pending || {}, now = p.k === 'way' || p.k === 'shop' ? p : p.next && p.next.k === 'shop' ? p.next : null, from = run.fights + 1;
  return Array.from({length: ahead + 1}, (_, i)=> ({b: from + i, boss: !i && now ? !!now.next : from + i === EX.BOSS.AFTER + 1, sky: (!i && now ? !!now.next : from + i === EX.BOSS.AFTER + 1) ? null : skyAt(run, from + i - (from + i > EX.BOSS.AFTER ? 1 : 0)), now: !i && !!now, ways: i || !(now || p.k === 'fight') ? waysAt(run, from + i) : now ? now.path.slice() : [run.sys]})); }
function chooseWay(run, p, c){ const to = c.leave ? item(p.path, c.path) : null; if(!to) return false; run.sys = to; run.pending = roundFight(run); return true; }
function pathFor(run){ return isWilds(run) ? [] : waysAt(run, run.fights + 1); }
function swapTargets(ctx, run, id){ if(canAdd(ctx, run, id)) return cardsOf(run).filter(out=> out !== id);   return cardsOf(run).filter(out=>{ if(out === id) return false; const army = Object.assign({}, run.army); if(!--army[out]) delete army[out]; return canAdd(ctx, Object.assign({}, run, {army}), id); }); }
function takeCard(ctx, run, id, out){ if(out == null){ if(!canAdd(ctx, run, id)) return false; } else if(!swapTargets(ctx, run, id).includes(out)) return false; else dropOne(run, out); addCard(run, id); return true; }
const canTake = (ctx, run, id)=> canAdd(ctx, run, id) || swapTargets(ctx, run, id).length > 0;
const artTier = id=> own(ARTS, id) ? ARTS[id].t : 1;
const fullPrice = (ctx, it)=>{ const L = EX.L5; return it.t === 'card' ? L.CARD[Math.min(L.CARD.length, Math.max(1, rk(ctx, it.id))) - 1] : it.t === 'relic' ? L.ART[artTier(it.id) - 1] : it.t === 'boon' ? L.BOON[it.o.b] : L.TRIM; };
const askPrice = (ctx, run, it)=> fullPrice(ctx, it) + (isWilds(run) && it.t !== 'trim' ? stepSum(run, 'price') : 0);
const priceNow = (p, it)=> Math.max(1, it.price - (p.off || 0));
function goods(ctx, run, roll, skip){
  const tag = 'shop5:' + roll, bands = EX.L5.BANDS[Math.min(EX.L5.BANDS.length, run.act) - 1], put = it=> Object.assign(it, {price: askPrice(ctx, run, it)});
  const out = cardOffers(ctx, run, tag, bands.length, bands, skip).map(id=> put({t:'card', id})).concat(artOffers(run, 1, 'act', tag + ':art', skip).map(id=> put({t:'relic', id})),
    boonOffers(ctx, run, 1, tag + ':boon').map(o=> put({t:'boon', o}))); return out.concat(wildGood(ctx, run, tag, (skip || []).concat(out.map(it=> it.id).filter(Boolean)), put)); }
function wildGood(ctx, run, tag, skip, put){
  const C = EX.L5.CH; if(!run.ch || isWilds(run) || !C.wild) return []; const r = rngFor(run.seed, ...here(run), tag + ':wild'), k = pickW(C.wild, r), bands = EX.L5.BANDS, hi = bands[Math.min(bands.length, run.act + 1) - 1], t2 = tag + ':wild:' + k;
  const it = k === 'relic' ? artOffers(run, 1, 'boss', t2, skip).map(id=> ({t:'relic', id})) : k === 'card' ? cardOffers(ctx, run, t2, 1, [hi[hi.length - 1]], skip).map(id=> ({t:'card', id}))
    : r() < 0.5 ? cardOffers(ctx, run, t2, 1, [[1, 2]], skip).map(id=> ({t:'card', id})) : boonOffers(ctx, run, 1, t2).map(o=> ({t:'boon', o}));
  return it.map(x=>{ put(x).wild = 1; x.was = x.price; x.price = k === 'sale' ? 1 : Math.max(1, x.price - C.off); return x; }); }
const sameShelf = (a, b)=> a.wild ? !!b.wild : a.t === b.t && !b.wild;
function openShop(ctx, run){
  let stock = goods(ctx, run, 0, run.held ? [run.held.id] : []), held = null; const h = run.held; run.held = null;
  if(h && (h.t === 'card' ? canAdd(ctx, run, h.id) : h.t === 'relic' ? !has(run, h.id) : own(run.army, h.o.card))){
    held = stock.findIndex(x=> sameShelf(h, x)); if(held < 0) held = stock.push(h) - 1; else stock[held] = h; }
  const wild = isWilds(run), boss = !wild && run.round === EX.BOSS.AFTER && !run.boss;
  return {k:'shop', stock: stock.concat([{t:'trim', price: EX.L5.TRIM}]), sold: [], held, rolls: 0, off: Math.min(EX.L5.OFF_CAP, fxSum(run, 'off')), sys: wild ? null : run.sys, used: wild, path: pathFor(run), next: boss ? bossFight(ctx, run) : null}; }
function openPower(ctx, run){ const shop = openShop(ctx, run), last = [...run.log].reverse().map(e=> isObj(e) ? e.fight : e).find(Boolean); shop.used = true;
  if(EX.L5.POWER !== 'any' && last !== 'w') return shop;
  return Object.assign(openStop(ctx, run, run.sys), {next: shop}); }
function canBuy(ctx, run, p, i){ const it = item(p.stock, i); if(!it || p.sold.includes(i) || run.shells < priceNow(p, it)) return false;
  return it.t === 'card' ? canTake(ctx, run, it.id) : it.t === 'relic' ? !has(run, it.id) : it.t === 'boon' ? own(run.army, it.o.card) : above(run); }
function shopView(ctx, run){ const q = run && run.pending, p = !isLoop(run) || !q ? null : q.k === 'shop' ? q : q.next; if(!p || p.k !== 'shop') return null;
  return {shells: run.shells, items: p.stock.map((it, i)=> Object.assign({i}, it, {price: priceNow(p, it), full: it.was || it.price, sold: p.sold.includes(i), held: p.held === i, ok: canBuy(ctx, run, p, i)})),
    reroll: {price: EX.L5.REROLL, ok: canRoll(run, p)}, sys: p.sys, used: p.used, path: p.path.slice(), boss: !!p.next}; }
const canRoll = (run, p)=> run.shells >= EX.L5.REROLL && p.stock.some((it, i)=> it.t !== 'trim' && i !== p.held && !p.sold.includes(i));
function chooseLoopShop(ctx, run, p, c){
  if(c.leave){ const to = isWilds(run) ? run.sys : item(p.path, c.path); if(!to) return false;
    run.sys = to; run.held = p.held == null ? null : p.stock[p.held]; stopDone(run, ctx); return true; }
  if(c.enter){ if(p.used) return false; p.used = true; run.pending = Object.assign(openStop(ctx, run, p.sys), {next: p}); return true; }
  if(c.hold != null){ const it = item(p.stock, c.hold); if(!it || it.t === 'trim' || p.sold.includes(c.hold)) return false; p.held = p.held === c.hold ? null : c.hold; return true; }
  if(c.reroll){ if(!canRoll(run, p)) return false; run.shells -= EX.L5.REROLL; p.rolls++;
    const old = p.stock.filter((it, i)=> it.t !== 'trim' && (i === p.held || p.sold.includes(i))).map(it=> it.id).filter(Boolean), fresh = goods(ctx, run, p.rolls, old);
    p.stock = p.stock.map((it, i)=>{ if(it.t === 'trim' || i === p.held || p.sold.includes(i)) return it; const k = fresh.findIndex(x=> sameShelf(it, x)); return k < 0 ? it : fresh.splice(k, 1)[0]; }); return true; }
  if(!canBuy(ctx, run, p, c.buy)) return false; const it = p.stock[c.buy], price = priceNow(p, it);
  if(it.t === 'card'){ if(!takeCard(ctx, run, it.id, c.card)) return false; } else if(it.t === 'relic') gainArt(ctx, run, it.id); else if(it.t === 'boon'){ if(!applyBoon(ctx, run, it.o)) return false; } else if(!removeCard(run, c.card)) return false;
  run.shells -= price; p.off -= it.price - price; p.sold.push(c.buy); if(p.held === c.buy) p.held = null; return true;
}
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
const BOSS_ART = ['brambleBark', 'whetstone', 'dragonScale'];
const WILD_EVENTS = [{id:'toll', a:{shells:-3}, b:{hp:-6}}, {id:'rival', a:{fight:'elite'}, b:{}}, {id:'spring', a:{hp:12}, b:{shells:4}},
  {id:'bees', a:{hp:-9, art:1}, b:{}}, {id:'oak', a:{maxHp:8}, b:{hp:15}}, {id:'packman', a:{shells:-6, art:1}, b:{shells:2}}];
function wildFoeOf(run, act, kind, row){ const l = shuffle(FOE_ROWS.filter(f=> f[0] === act && f[1] === kind), rngFor(run.seed, act, 'foes', kind)); return l[(kind === 'elite' ? row >> 1 : row) % l.length]; }
const wildBoss = run=>{ const f = wildFoeOf(run, run.act, 'boss', 0); return {lead: f[2], rule: f[6]}; };
function wildFight(run, kind, event){
  const [, , lead, map, more, deck, own6] = wildFoeOf(run, run.act, kind, kind === 'boss' || event ? 0 : run.row), i = run.act - 1, boss = kind === 'boss', up = [W.UP[kind][i], stepUp(run, 'foe'), kind === 'fight' ? [0, 0] : stepUp(run, kind)].reduce((t, x)=> [t[0] + x[0], t[1] + x[1]], [0, 0]);
  const relics = kind === 'elite' ? [own6] : boss && stepSum(run, 'bossArt') ? [BOSS_ART[i]] : [];
  return {k:'fight', kind, r: run.fights + 1, seed: Gh().hashStr([run.seed, ...here(run), 'fight', kind].join('|')), hp: Math.round((W.HP[kind][i] + more + (boss ? 0 : W.ROW * (run.row - 1))) * (1 + stepSum(run, 'foeHp') / 100)), map,
    foe: {wild: lead, owner: 'wild:' + lead, leader: boss ? lead : null, army: Object.assign({}, deck), patches: {}, relics, field: [], fx: up[0] || up[1] ? [{army: {f: 'all', atk: up[0], hp: up[1]}}] : [], br: {}, hp: EX.HP, maxHp: EX.HP, rest: 0, twist: null, rule: boss ? own6 : null}};
}
const restHeal = run=> Math.round(run.maxHp * Math.max(0, W.REST + stepSum(run, 'rest'))) + fxSum(run, 'rest');
function wildDone(ctx, run, res, hp, now, facts){
  const p = run.pending, won = res === true && hp > 0, steps = [], boss = p.kind === 'boss', pay = shellsFor(run); hp = Math.max(0, Math.min(run.maxHp, Math.round(Number(hp) || 0))); facts = factsOf(facts);
  run.log.push(Object.assign({fight: won ? 'w' : res === 'draw' ? 'd' : 'l', hp}, facts ? {facts} : {})); run.fights++; run.round = run.fights + 1; run.rest = 0;
  Object.keys(run.patches).forEach(id=>{ delete run.patches[id].drill; });
  if(!won){ if(res === 'draw') run.draws++; else run.losses++; run.hp = 0; run.hearts = 0; run.fell = p.kind; run.pending = null; run.over = 'fell'; return touch(run, now); }
  run.wins++; run.hp = Math.min(run.maxHp, hp + fxSum(run, 'winHeal') + brOf(run).mend); run.shells += pay + fxSum(run, 'winShells');
  if(boss){ run.bosses++; if(run.act >= EX.ACTS){ run.done++; run.pending = null; run.over = 'cleared'; return touch(run, now); } run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * W.BOSS_HEAL)); }
  const o = cardOffers(ctx, run, p.kind === 'fight' ? 'win' : p.kind, EX.PICKS + fxSum(run, 'picks')); if(o.length) steps.push({t:'card', o});
  if(p.kind !== 'fight'){ const r = artOffers(run, 3, 'boss', 'won'), its = p.foe.relics[0];
    if(its && !has(run, its) && !r.includes(its)) r[0] = its; if(r.length) steps.push({t:'relic', o: r}); }
  if(boss){ const b = boonOffers(ctx, run, 3, 'boon'); if(b.length) steps.push({t:'boon', o: b}); }
  run.pending = {k:'steps', steps}; if(!steps.length) stopDone(run, ctx);
  return touch(run, now);
}
function baseOf(ctx, starter){ const deck = starterArmy(starter) || {}, ids = Object.keys(deck).filter(id=> ctx.defs[id] && (ctx.defs[id].rarity || 'common') === 'common'), out = {};
  for(let c = 1, n = 0; n < EX.START.BASE && ids.some(id=> deck[id] >= c); c++) ids.forEach(id=>{ if(n < EX.START.BASE && deck[id] >= c){ out[id] = c; n++; } });
  return out; }
function startOffers(ctx, run){ const r = rngFor(run.seed, 'start', run.leader), deck = starterArmy(run.starter), common = id=> rk(ctx, id) === 1 && canAdd(ctx, run, id);
  const mine = shuffle(Object.keys(deck).filter(id=> deck[id] > (run.army[id] || 0) && common(id)).sort(), r).slice(0, EX.START.OWN);
  if(isLoop(run)){ const w = {}, all = [...new Set(mine.concat(cardPool(ctx, 1, run)))].filter(id=> !own(run.army, id) && common(id)); all.forEach(id=>{ const x = lite(run); addCard(x, id); w[id] = worth(ctx, x); }); all.sort((a, b)=> w[b] - w[a] || (a < b ? -1 : 1));
    const n = Math.min(all.length, EX.START.OFFER + EX.L5.START_SPAN), from = Math.floor(r() * (all.length - n + 1)); return shuffle(all.slice(from, from + n), r).slice(0, EX.START.OFFER); }
  return mine.concat(shuffle(cardPool(ctx, 1, run).filter(id=> !own(run.army, id) && !mine.includes(id) && common(id)), r).slice(0, EX.START.OFFER - mine.length)); }
function chooseLeader(ctx, run, p, c){
  const id = item(p.o, c.pick); if(!own(LEADERS, id)) return false;
  const own5 = isLoop(run) && own(EX.L5.HP, id) ? EX.L5.HP : LEADER_HP, hp = EX.HP + (own(own5, id) ? own5[id] : 0) + (isWilds(run) ? W.START + (W.LEAD[id] | 0) + stepSum(run, 'hp') : 0);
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
function relicStep(run, steps, src, tag){ const o = artOffers(run, 3, src, tag, [].concat(...steps.filter(s=> s.t === 'relic').map(s=> s.o))); if(o.length) steps.push({t:'relic', o}); }
const newMission = run=> giveMission(run, !run.missions.some(m=> MISSIONS[m.id].p));
function owedIn(run){ for(; run.owed > 0; run.owed--) if(run.missions.length < EX.MISSION.MAX) newMission(run); }
function missionsAfter(run, F, facts, steps){
  run.missions = run.missions.filter(m=>{ const M = isObj(m) ? missionOf(run, m.id) : null; if(!M) return false;
    if(M.sum) m.got = (Number(m.got) || 0) + (F[M.sum] || 0);
    if(!(M.sum ? m.got >= M.n : M.state ? stateOf(run, M.state) >= M.n : !!facts && meets(M.fight, F))) return true;
    run.mdone++; run.owed++; if(M.p) relicStep(run, steps, 'act', 'mission:' + run.mdone); else run.shells += isLoop(run) ? EX.L5.MISSION : EX.MISSION.SHELLS; return false; });
  if(run.fights % EX.MISSION.EVERY === 0 && run.missions.length + run.owed < EX.MISSION.MAX) newMission(run);
}
const RES = {w: true, l: false, d: 'draw'};
const coinOf = p=> rngFor(p.seed, 'coin')() < 0.5 ? 1 : 2;
const aidFor = (foe, all)=> foe && (all || !foe.bot) && EX.L5.AID.on ? EX.L5.AID : null;
function aidIn(foe, all, hp, leaderDef){ const a = aidFor(foe, all); if(a && a.on === 'atk' && leaderDef) leaderDef.attack = Math.max(leaderDef.attack + 1, Math.round(leaderDef.attack * (1 + a.atk / 100))); return a && a.on === 'hp' ? Math.round(hp * (1 + a.hp / 100)) : hp; }
const onDay = (run, day)=> !!run && run.v === ROUND_V && run.day === day;
const bestDay = (a, b)=>{ const ok = x=> isObj(x) && Number.isFinite(x.d) && Number.isFinite(x.w); return !ok(a) ? ok(b) ? {d: b.d, w: b.w} : null : !ok(b) || a.d > b.d || (a.d === b.d && a.w >= b.w) ? {d: a.d, w: a.w} : {d: b.d, w: b.w}; };
const healsAt = (run, w)=> isLoop(run) ? EX.L5.HEAL.includes(w) : EX.HEAL_EVERY ? w % EX.HEAL_EVERY === 0 : w === EX.HEAL_AT;
const healsNext = run=> healsAt(run, run.wins + 1) && run.hearts < EX.HEARTS;
function roundDone(ctx, run, res, now, facts){
  const p = run.pending, won = res === true, draw = res === 'draw', boss = p.kind === 'boss', steps = [], c = won ? 'w' : draw ? 'd' : 'l';
  facts = factsOf(facts); const F = Object.assign({}, facts || {}, {won: won ? 1 : 0}), counts = !boss || EX.BOSS.COUNTS;
  run.log.push(facts ? {fight: c, facts} : c); run.fights++; run.rest = 0;
  Object.keys(run.patches).forEach(id=>{ delete run.patches[id].drill; });
  run.shells += shellsFor(run) + (won ? fxSum(run, 'winShells') + (isLoop(run) ? EX.L5.WON : 0) : 0);
  if(won) run.hp = Math.min(run.maxHp, run.hp + fxSum(run, 'winHeal') + brOf(run).mend);
  if(boss) bossDone(ctx, run, won, F, facts, steps);
  const hearts = run.hearts;
  if(counts){ if(won) run.wins++; else if(draw) run.draws++; else { run.losses++; run.hearts--; }
    if(won && healsAt(run, run.wins)) run.hearts = Math.min(EX.HEARTS, run.hearts + 1); }
  run.healed = run.hearts > hearts ? 1 : 0;
  if(!boss){ const o = cardOffers(ctx, run, won ? 'win' : 'lose', EX.PICKS + fxSum(run, 'picks')); if(o.length) steps.push({t:'card', o}); }
  missionsAfter(run, F, facts, steps);
  if(run.hearts <= 0){ run.hearts = 0; run.pending = null; run.over = run.wins >= EX.WIN ? 'cleared' : 'fell'; return touch(run, now); }
  const after = {k:'steps', steps, next: isLoop(run) ? {k:'open', a:'shop'} : !boss && p.r === EX.BOSS.AFTER && !run.boss ? bossFight(ctx, run) : {k:'open', a: activityFor(run.day, run.round)}};
  if(counts && won && run.wins === EX.WIN){ run.pending = {k:'end', after}; return touch(run, now); }
  run.pending = after; if(!steps.length) stopDone(run, ctx);
  return touch(run, now);
}
function bossDone(ctx, run, won, F, facts, steps){
  const met = facts ? dayOf(run.day).goals.filter(g=> meets(GOALS[g], F)) : [];
  run.boss = {won, met}; run.bosses++;
  met.forEach(g=> relicStep(run, steps, 'boss', 'goal:' + g));
  if(won){ const b = boonOffers(ctx, run, 3, 'boss:boon'); if(b.length) steps.push({t:'boon', o: b}); }
}
const ROAD = {packman: n=> ({a:{shells:-n(4, 7), art:1}, b:{shells:2}}), bees: n=> ({a:{maxHp:-n(3, 5), art:1}, b:{}}), oak: n=> ({a:{maxHp:n(3, 5)}, b:{rest:n(10, 16)}}), toll: n=> ({a:{shells:-n(2, 4)}, b:{rest:-n(5, 9)}}),
  spring: n=> ({a:{rest:n(8, 14)}, b:{shells:n(2, 4)}}), stray: n=> ({a:{card:1}, b:{shells:n(1, 3)}})};
function roadStop(ctx, run){ const N = EX.L5.CH.road, i = run.round - 2, b = Math.floor(i / N), ks = Object.keys(ROAD); if(!ctx || !run.ch || !N || !isLoop(run) || isWilds(run) || i < 0 || Math.floor(rngFor(run.seed, 'road', b)() * N) !== i % N) return null;
  const deal = shuffle(ks, rngFor(run.seed, 'road-deal', Math.floor(b / ks.length))), r = rngFor(run.seed, 'road-roll', b); let id, x;
  for(let j = 0; j < ks.length && !(x && eventOk(run, x.a)); j++) x = ROAD[id = deal[(b + j) % ks.length]]((lo, hi)=> lo + Math.floor(r() * (hi - lo + 1)));
  if(x.a.card){ const c = cardOffers(ctx, run, 'road', 1, [[2, 4]]); if(!c.length) return null; x.a.card = c[0]; }
  return Object.assign({k:'event', id, next: roundFight(run)}, x); }
function nextRound(run, ctx){
  if(run.round >= EX.RD.STOP){ run.over = run.wins >= EX.WIN ? 'cleared' : 'left'; return; }
  run.round++; run.act = actOf(run.round); run.pending = roadStop(ctx, run) || roundFight(run);
}
const LIES = {honest: 0.15, sly: 0.5, trick: 0.8}, TEMPER = {'legate-of-rivergate': 'honest', 'yeti-chieftain': 'honest', 'wandering-traveller': 'sly', 'wolfsbane-alpha': 'sly', 'wandering-mage': 'trick', 'gold-throat-elder': 'trick'};
const temperOf = p=> p.kind === 'boss' ? 'honest' : p.foe && own(TEMPER, p.foe.leader) ? TEMPER[p.foe.leader] : null;
function boastDue(run){ const N = EX.L5.CH.boast, p = run && run.pending; return !!(N && run.ch > 1 && isLoop(run) && !isWilds(run) && !run.over && p && p.k === 'fight' && p.foe && !p.live && !own(p, 'boast') && run.hearts > 1 && run.fights % N === Math.floor(rngFor(run.seed, 'boast')() * N) && temperOf(p)); }
function setBoast(run, hand, deck){ if(!boastDue(run)) return false; const p = run.pending, r = rngFor(run.seed, 'boast', run.fights), lie = r() < LIES[temperOf(p)], held = (hand || []).slice().sort(), rest = Object.keys(deck || {}).sort().filter(id=> !held.includes(id)).flatMap(id=> Array(deck[id] | 0).fill(id));
  const from = (lie ? rest : held).length ? (lie ? rest : held) : held.length ? held : rest; if(!from.length){ p.boast = null; return true; }
  const id = pickOf(from, r); p.boast = {id, t: held.includes(id) ? 1 : 0, say: Math.floor(r() * 2), a: null}; p.boast.show = p.boast.t || !held.length ? id : pickOf(held, r)  ; return true; }
function answerBoast(run, believe){ const p = run && run.pending, b = p && p.k === 'fight' && !p.live && p.boast; if(!b || b.a != null) return false; b.a = believe ? 1 : 0; return touch(run);   }
const boastSide = p=> p && p.boast && p.boast.a != null ? p.boast.a === p.boast.t ? 1 : 2 : 0;
const boastShield = (p, side)=> boastSide(p) === side ? EX.L5.CH.guess : 0;
function chooseEnd(ctx, run, p, c){
  if(c.pick === 'rest'){ run.pending = null; run.over = 'cleared'; return true; }
  if(c.pick !== 'endless' || !isObj(p.after) || !Array.isArray(p.after.steps)) return false;
  run.pending = p.after; if(!run.pending.steps.length) stopDone(run, ctx);
  return true;
}
const mergeMax = run=> isWilds(run) ? W.MERGE : EX.RD.MERGE_MAX;
function mergeCard(run, p, id){
  if(p.k === 'fight' || !own(run.army, id) || run.army[id] < 2 || armySize(run) <= run.floor) return false;
  const pt = patchOf(run, id); if((pt.merged | 0) >= mergeMax(run)) return false;
  run.army[id]--; pt.atk++; pt.hp++; pt.merged = (pt.merged | 0) + 1; return true;
}
const LOG_KEYS = ['twin', 'pick', 'card', 'cards', 'skip', 'leave', 'buy', 'merge', 'reroll', 'hold', 'enter', 'path', 'go'];
function logged(c){ const out = {}; LOG_KEYS.forEach(k=>{ const v = c[k];
  if(['string', 'number', 'boolean'].includes(typeof v) || (Array.isArray(v) && v.every(x=> typeof x === 'string'))) out[k] = Array.isArray(v) ? v.slice() : v; }); return out; }
function replay(ctx, seed, day, log, unlocked, v, opts){
  const run = newRun(seed, null, 0, v || ROUND_V, day, Object.assign({}, opts, {unlocked})); if(!Array.isArray(log)) return null;
  for(const e of log){ const f = typeof e === 'string' ? e : isObj(e) && typeof e.fight === 'string' ? e.fight : null;
    const ok = f != null ? own(RES, f) && fightDone(ctx, run, RES[f], isObj(e) ? e.hp : 0, 0, isObj(e) ? e.facts : null) : isObj(e) && choose(ctx, run, e, 0); if(!ok) return null; }
  return run;
}
const RV = 10  , RV4 = 6, SNAP = {MAX: 12000, POOL: 12, NEAR: 2, DAYS: 14, RECENCY: 0.8};
const rvOf = run=> isLoop(run) ? run.ch ? RV : 9 : RV4;
const SNAP_KEYS = ['round', 'wins', 'losses', 'draws', 'hearts', 'leader', 'army', 'patches', 'relics', 'field', 'fx', 'br', 'hp', 'maxHp', 'rest', 'twist'];
function snapshotOf(run){ const p = run && run.pending; if(!run || run.v !== ROUND_V || run.over || !p || p.k !== 'fight' || p.kind !== 'fight') return null;
  const s = {rv: rvOf(run), seed: run.seed, day: run.day, unlocked: run.unlocked || null, log: run.log}; SNAP_KEYS.forEach(k=> s[k] = run[k]); return JSON.parse(JSON.stringify(s)); }
const CHECKED = new WeakMap();
function checkSnap(ctx, s){
  if(!isObj(s)) return null; if(CHECKED.has(s)) return CHECKED.get(s);
  let run = null;
  try{ if((s.rv === RV || s.rv === RV4) && typeof s.seed === 'string' && Number.isFinite(s.day) && Array.isArray(s.log) && JSON.stringify(s).length <= SNAP.MAX
    && isObj(s.army) && Object.keys(s.army).every(id=> own(ctx.defs, id))){ const r = replay(ctx, s.seed, s.day, s.log, s.unlocked, s.rv === RV ? LOOP_V : ROUND_V), back = r && snapshotOf(r);
      const canon = Integ().stableStringify; if(back && SNAP_KEYS.every(k=> canon(back[k]) === canon(s[k]))) run = r; } }catch(e){ run = null; }
  CHECKED.set(s, run); return run;
}
function botAnswer(ctx, run, skill){
  const p = run.pending; if(run.over || !p || p.k === 'fight') return false;
  if(isLoop(run)) return loopAnswer(ctx, run, skill == null ? 3 : skill);
  const r = rngFor(run.seed, 'bot', run.log.length), pick = a=> a[Math.floor(r() * a.length)], ch = c=> choose(ctx, run, c, 0), idx = a=> shuffle(a.map((x, i)=> i), r);
  if(p.k === 'leader') return ch({pick: Math.floor(r() * p.o.length)});
  if(p.k === 'start') return ch({cards: shuffle(p.o, r).slice(0, EX.START.PICK)});
  if(p.k === 'end') return ch({pick: 'endless'});
  if(p.k === 'steps'){ const s = p.steps[0], order = s.t === 'card' ? idx(s.o).sort((a, b)=> rk(ctx, s.o[b]) - rk(ctx, s.o[a])) : idx(s.o);
    return order.some(i=> ch({pick: i})) || ch({skip: true}); }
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
const PERKS = Object.keys(PERK_TOP), BODY = ['atk', 'hp', 'body', 'cost', 'wait'];
const SKILLS = ['flying', 'armor', 'guardian', 'thorns', 'poison', 'bleed', 'regen', 'shield', 'evasive', 'reach', 'endurance', 'twinStrike', 'pierce', 'swarm', 'foraging', 'tide', 'nocturnal', 'diurnal',
  'pounce', 'speed', 'ambush', 'stealth', 'strangle', 'sweep', 'arrow', 'inspiring', 'intimidate', 'keenSense', 'parasite', 'sap', 'trig', 'lupus', 'other'];
const FORMS = new WeakMap();
function form10(ctx, id){
  const memo = FORMS.get(ctx) || new Map(); FORMS.set(ctx, memo); if(memo.has(id)) return memo.get(id);
  const d = ctx.defs[id] || {}, L = (ctx.lv10 && ctx.lv10(id)) || d, e = Object.assign({}, d.effects || {}), ls = d.levelSkills || {}, lb = Bud().levelBonusAt ? Bud().levelBonusAt(d, 10, 1) : null;
  Object.keys(ls).map(Number).sort((a, b)=> a - b).forEach(k=> Object.assign(e, ls[k])); if(lb) Object.assign(e, lb.skills);
  const f = {unit: d.attack != null || d.health != null, atk: Number(L.attack) || 0, hp: Number(L.health) || 0, cost: Number(d.cost) || 0, wait: Number(d.wait) || 0, e};
  memo.set(id, f); return f; }
const amount = v=> v == null || v === false ? 0 : typeof v === 'number' ? v : isObj(v) && typeof v.v === 'number' ? v.v : Array.isArray(v) ? v.length : 1;
function feats(ctx, run, L){
  L = L || fxList(run); const x = {}, put = (k, v)=>{ if(v) x[k] = (x[k] || 0) + v; }, LA = L.filter(f=> f.army), one = oneShare(run); let n = 0;
  Object.keys(run.army).forEach(id=>{ const c = run.army[id] | 0, f = form10(ctx, id), p = (run.patches || {})[id] || {}, m = cardMods(ctx.defs, run, id, LA); n += c;
    const e = mergeEffects(Object.assign({}, f.e, p.add || {}), m), dr = (1 - one) * (p.drill | 0)  , atk = f.unit ? Math.max(0, f.atk + (p.atk || 0) + m.atk - dr) : 0, hp = f.unit ? Math.max(1, f.hp + (p.hp || 0) + m.hp - dr) : 0;
    put('atk', c * atk); put('hp', c * hp); put('body', c * Math.sqrt(atk * hp)); put('cost', c * f.cost); put('wait', c * f.wait);
    Object.keys(e).forEach(k=> put(k === 'triggers' ? 'trig' : k === 'twinStrike' ? 'twinStrike' : SKILLS.includes(k) ? k : 'other', c * (k === 'twinStrike' ? (e[k] ? atk : 0) : k === 'lupus' ? 1 : amount(e[k])))); if(typeof e.lupus === 'number') put('lupusDebt', c * e.lupus); });
  Object.keys(x).forEach(k=> x[k] /= Math.max(1, n));
  ['atk', 'hp', 'cost', 'wait'].forEach(k=> put(k + '2', x[k] ? x[k] * x[k] / (k === 'hp' ? 10 : 1) : 0)); put('n2', n * n / 100);
  const fm = fightMods(run, L), ph = L.filter(f=> f.phase).map(f=> f.phase).pop(), kinds = new Set(); L.forEach(f=> [].concat(f.fk || []).forEach(k=> kinds.add(k)));
  put('n', n / 10); put('bHp', fm.hp / 10); ['arm', 'sh', 'lumber', 'draw', 'foeHand'].forEach(k=> put('b_' + k, fm[k])); put('b_foeHp', fm.foeHp / 10);
  kinds.forEach(k=> put('fk_' + k, k === 'guards' ? x.guardian || 0 : k === 'raptors' ? x.flying || 0 : 1));
  if(ph === 'day') put('ph_day', x.diurnal || 0); if(ph === 'night') put('ph_night', x.nocturnal || 0); if(L.some(f=> f.tide)) put('ph_tide', x.tide || 0);
  (run.relics || []).forEach(id=>{ if(own(PERK_TOP, id)) put('p_' + id, 1); }); if(run.leader) put('l_' + run.leader, 1);
  return x; }
const BOT = {W:  {"lupus":1.8,"lupusDebt":-0.1,"atk":1.38,"atk2":-0.09,"wait":-1.38,"bHp":0.35,"fk_chill":1.43,"flying":1.15,"thorns":0.45,"l_wandering-traveller":-0.57,"hp":0.18,"speed":1.77,"poison":0.4,"armor":0.6,"cost2":-1.4,"fk_raptors":1.05,"fk_mend":0.53,"body":0.21,"fk_sting":0.52,"cost":-0.81,"l_wolfsbane-alpha":0.48,"endurance":1.15,"evasive":1.21,"b_arm":0.37,"parasite":-1.77,"p_t1":0.63,"inspiring":0.73,"twinStrike":0.6,"b_foeHand":0.42,"fk_hardy":0.39,"l_yeti-chieftain":0.27,"l_legate-of-rivergate":0.31,"other":0.46,"shield":0.47,"l_wandering-mage":-0.27,"ambush":0.64,"b_sh":0.04,"p_r1":0.26,"b_lumber":0.14,"arrow":0.48,"bleed":0.58,"fk_tithe":0.1,"b_foeHp":0.09,"b_draw":0.02,"swarm":0.59,"pierce":-0.11,"n2":0.01,"fk_guards":0.68,"p_r4":0.27,"ph_day":0.84,"strangle":0.61,"fk_armour":0.3,"p_b2":0.19,"ph_tide":0.24,"n":-0.04,"pounce":0.32,"p_t4":0.19,"p_r6":0.19,"stealth":1.76,"trig":0.35,"sweep":1.06,"wait2":-0.08,"regen":0.5,"p_b1":0.16,"p_r2":0.12,"nocturnal":0.48,"tide":0.1,"p_r5":0.12,"p_t3":0.12,"sap":-1.09,"p_t7":0.31,"l_gold-throat-elder":0.05,"fk_wetFoe":-0.09,"diurnal":0.11,"p_b7":0.14,"p_b5":0.07,"reach":0.3} ,
  SH: 0.06, SH2: 0.03, SAVE: 8, ROLL: 2, KEEP: 2, HOLD: 0.1, MERGE: 0.02, NOISE: 0.12, RUN: {picks: 0.12, off: 0.15, options: 0.1, winShells: 0.25, skip: 0.15, scout: 0.1, winHeal: 0, rest: 0.005},
  LEAD: 1, LOOK: 2, PLAIN: 15,
  LEFT: 1, ONE: {1: 0.5, 2: 0.3, 3: 0.22}, MIS: {flawless: 0.09, crowd: 0.66, quick: 0.12, firstStrike: 0.02, bulwark: 0.28, hoard: 0.05}};
const left = run=> BOT.LEFT ? Math.max(0.3, Math.min(1.7, (13 - run.fights) / 7)) : 1;
const oneShare = run=> Math.min(0.9, BOT.ONE[Math.max(1, Math.min(3, run.hearts))] / left(run));
const misWorth = p=> 1 - Math.pow(1 - p, 4);
function misOf(run, fresh){ const ids = Object.keys(BOT.MIS), all = ids.reduce((a, k)=> a + misWorth(BOT.MIS[k]), 0) / ids.length, held = (run.missions || []).filter(m=> own(BOT.MIS, m.id));
  return BOT.SH * EX.L5.MISSION * held.reduce((a, m)=> a + (fresh ? all : misWorth(BOT.MIS[m.id])), 0); }
function worth(ctx, run){ const L = fxList(run), x = feats(ctx, run, L); let v = 0; Object.keys(x).forEach(k=>{ v += (BOT.W[k] || 0) * x[k]; });
  Object.keys(BOT.RUN).forEach(k=>{ v += BOT.RUN[k] * left(run) * L.reduce((a, f)=> a + (Number(f[k]) || 0), 0); });
  if(isWilds(run)) v += WAY.HEAL * left(run) * (fxSum(run, 'winHeal') + brOf(run).mend);
  if(run.rest) v -= (1 - oneShare(run)) * (BOT.W.bHp || 0) * run.rest / 10;
  return v + BOT.SH * Math.min(run.shells, BOT.SAVE) + BOT.SH2 * Math.max(0, run.shells - BOT.SAVE); }
function lite(run){ const p = run.pending, P = {}; Object.keys(run.patches).forEach(id=>{ const q = P[id] = Object.assign({}, run.patches[id]); q.add = Object.assign({}, q.add); if(q.enh) q.enh = Object.assign({}, q.enh);   });
  return Object.assign({}, run, {log: [], opps: [], army: Object.assign({}, run.army), levels: Object.assign({}, run.levels), patches: P, relics: run.relics.slice(), boons: run.boons.slice(), field: run.field.slice(), fx: run.fx.slice(), missions: run.missions.map(m=> Object.assign({}, m)),
    pending: p && Object.assign({}, p, p.steps ? {steps: p.steps.slice()} : p.stock ? {stock: p.stock.slice(), sold: p.sold.slice()} : p.next && p.next.k === 'shop' ? {next: Object.assign({}, p.next)}   : {})}); }
function answersOf(ctx, run){
  const p = run.pending, out = [];
  const opt = (o, key)=>{ if(!optOk(ctx, run, o)) return; const need = own(OPT, o.id) ? OPT[o.id].need : 0;
    if(!need) out.push({pick: key}); else if(need === 1) optTargets(ctx, run, o, 0).forEach(id=> out.push({pick: key, card: id}));
    else optTargets(ctx, run, o, 0).forEach(a=> optTargets(ctx, run, o, 1).filter(b=> b !== a).forEach(b=> out.push({pick: key, cards: [a, b]}))); };
  let weak = null;
  const card = (id, c)=>{ if(canAdd(ctx, run, id)) out.push(c); weak = weak || cardsOf(run).map(x=>{ const y = lite(run); dropOne(y, x); return [x, worth(ctx, y)]; }).sort((a, b)=> b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(x=> x[0]);
    const to = swapTargets(ctx, run, id); weak.filter(x=> to.includes(x)).slice(0, 2).forEach(x=> out.push(Object.assign({card: x}, c))); };
  if(p.k === 'leader') p.o.forEach((x, i)=> out.push({pick: i}));
  else if(p.k === 'steps'){ p.steps[0].o.forEach((x, i)=> p.steps[0].t === 'card' ? card(x, {pick: i}) : out.push({pick: i})); out.push({skip: true}); }
  else if(p.k === 'event'){ const a = p.a && p.a.card; if(a) card(a, {pick: 0}); [a ? 1 : 0, 1].filter((x, i, l)=> l.indexOf(x) === i).forEach(i=> out.push({pick: i})); }
  else if(p.k === 'camp'){ out.push({pick: 'rest'}); p.o.forEach(o=> opt(o, o.id)); }
  else if(p.k === 'act'){ p.o.forEach(opt); out.push({leave: true}); }
  else if(p.k === 'shop') p.stock.forEach((it, i)=>{ if(!canBuy(ctx, run, p, i)) return; if(it.t === 'trim') cardsOf(run).forEach(id=> out.push({buy: i, card: id})); else if(it.t === 'card') card(it.id, {buy: i}); else out.push({buy: i}); });
  return out; }
function gainOf(ctx, run, c, v0){ if(isWilds(run) && run.pending.k === 'event'){ const x = WILD_EVENTS.find(e=> e.id === run.pending.id); if(x && c.pick === 0 && x.a.fight) return stopWorth(run, 'elite', run.hp / run.maxHp); }
  if(c.pick === 'tales') return misOf(run, true) - misOf(run) + BOT.SH * actNum(run, 'tales'); const x = lite(run); if(!choose(ctx, x, c, 0)) return null; while(x.twin) choose(ctx, x, {twin: bestTwin(ctx, x, 3)}, 0); return worth(ctx, x) - v0; }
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
  const strong = skill > 2, v0 = worth(ctx, run), blur = strong ? (p.k === 'leader' ? ()=> BOT.LEAD * r() : null) : ()=> BOT.NOISE * (p.k === 'leader' ? 3 : 1) * (r() + r() - 1);
  if(p.k === 'start'){ const one = p.o.map(id=>{ const x = lite(run); addCard(x, id); return [id, worth(ctx, x) + (blur ? blur() : 0)]; }).sort((a, b)=> b[1] - a[1] || (a[0] < b[0] ? -1 : 1)); return ch({cards: one.slice(0, EX.START.PICK).map(x=> x[0])}); }
  if(strong && p.k !== 'leader'){ const m = bestOf(ctx, run, cardsOf(run).filter(id=> run.army[id] > 1).map(id=> ({merge: id})), v0); if(m && m.v > BOT.MERGE && ch(m.c)) return true; }
  if(p.k === 'way') return strong ? ch({leave: true, path: bestWay(ctx, run, p)}) : ch({leave: true, path: Math.floor(r() * p.path.length)});
  if(p.k !== 'shop'){ const b = bestOf(ctx, run, answersOf(ctx, run), v0, blur); return (b && ch(b.c)) || any(); }
  if(!p.used && ch({enter: true})) return true;
  const b = bestOf(ctx, run, answersOf(ctx, run), v0, blur); if(b && b.v > 0 && ch(b.c)) return true;
  if(!strong) return ch({leave: true, path: Math.floor(r() * p.path.length)});
  const x0 = lite(run), g = p.stock.map((it, i)=>{ if(it.t === 'trim' || p.sold.includes(i)) return null; x0.shells = 99; const w0 = worth(ctx, x0), vs = (it.t === 'card' ? answersOf(ctx, x0).filter(c=> c.buy === i) : [{buy: i}]).map(c=> gainOf(ctx, x0, c, w0)).filter(v=> v != null); const v = vs.length ? Math.max(...vs) : null; return v == null ? null : {i, v: v + BOT.SH2 * priceNow(p, it) - BOT.SH * priceNow(p, it)}; }).filter(Boolean).sort((a, z)=> z.v - a.v || a.i - z.i)[0];
  if(g && g.v > BOT.HOLD && p.held !== g.i && ch({hold: g.i})) return true;
  if(p.rolls < (isWilds(run) ? WAY.ROLL : BOT.ROLL) && run.shells >= BOT.KEEP + EX.L5.REROLL && (isWilds(run) || !(g && g.v > BOT.HOLD)) && ch({reroll: true})) return true;
  return ch({leave: true, path: bestWay(ctx, run, p)});
}
function bestWay(ctx, run, p){ if(!p.path.length) return 0;
  return p.path.map((s, i)=>{ let t = 0; for(let k = 0; k < BOT.LOOK; k++){ const y = lite(run); y.seed = run.seed + '|look' + k; y.pending = s === 'camp' ? {k:'camp', o: actOffers(ctx, y, s)} : {k:'act', a: s, o: actOffers(ctx, y, s)};
      const l = bestOf(ctx, y, answersOf(ctx, y), worth(ctx, y)); t += l ? Math.max(0, l.v) : 0; } return [t, i]; }).sort((a, z)=> z[0] - a[0] || a[1] - z[1])[0][1]; }
const STOP_W = {fight: 0.35, elite: 0.95, peddler: 0.3, lab: 0.35, forge: 0.5, altar: 0.4, temple: 0.45, moon: 0.45, event: 0.3, camp: 0.25, boss: 0}, HIT = {fight: 0.12, elite: 0.18, boss: 0.2};
const WAY = {PUSH: 0.15, HEAL: 0.03, ROLL: 8, GAIN: {fight: 0.3, elite: 0.9, peddler: 0, lab: 0.4, forge: 0.4, altar: 0.42, temple: 0.53, moon: 0.5, event: 0.2, camp: 0.15, boss: 0}, NEED: {fight: [2, 5.6, 9], elite: [3.3, 7.9, 10.7], boss: [5, 8.4, 12.6]}};
const stopWorth = (run, k, h)=> k === 'camp' ? Math.max(STOP_W.camp, 3 * Math.min(1 - h, W.REST)) : k === 'peddler' ? 0.05 * Math.min(12, run.shells) : (STOP_W[k] || 0) - (HIT[k] ? 2.4 * Math.max(0, 0.75 - h) : 0);
function wildWay(ctx, run, skill, r){ const o = reachable(run), h = run.hp / run.maxHp, any = ()=> o[Math.floor(r() * o.length)].lane; if(o.length < 2) return o[0].lane;
  if(skill < 1) return any(); if(skill < 2){ const c = h < 0.5 && o.find(x=> x.kind === 'camp'), safe = o.filter(x=> h > 0.6 || x.kind !== 'elite'); return c ? c.lane : safe.length ? safe[Math.floor(r() * safe.length)].lane : any(); }
  if(skill < 3) return o.map(x=> [stopWorth(run, x.kind, h), x.lane]).sort((a, b)=> b[0] - a[0] || a[1] - b[1])[0][1];
  const map = mapOf(run)[run.act - 1], wide = !!fxSum(run, 'scout'), w0 = worth(ctx, run) - 0.035 * (run.hp - run.maxHp), live = (k, w, hp)=> 1 / (1 + Math.exp(-(w - WAY.NEED[k][run.act - 1] + 4 * (hp - 0.8))));
  const walk = (row, lane, w, hp, p)=>{ const k = row > map.length ? 'boss' : map[row - 1][lane]; if(HIT[k]){ p *= live(k, w, hp); hp = Math.max(0.05, hp - HIT[k]); } if(k === 'boss') return p * Math.exp(WAY.PUSH * w);
    if(k === 'camp') hp = Math.min(1, hp + W.REST); w += k === 'peddler' ? 0.1 + 0.04 * Math.min(16, run.shells) : WAY.GAIN[k];   if(row === map.length) return walk(row + 1, 1, w, hp, p); return Math.max(...[0, 1, 2].filter(l=> wide || Math.abs(l - lane) < 2).map(l=> walk(row + 1, l, w, hp, p))); };
  return o.map(x=> [walk(x.row, x.lane, w0, h, 1), x.lane]).sort((a, b)=> b[0] - a[0] || a[1] - b[1])[0][1]; }
function botFacts(run, won){ const r = rngFor(run.seed, 'facts', run.fights), n = k=> Math.floor(r() * k);
  return {turns: 4 + n(8), alive: n(won ? 6 : 3), lost: n(4), kills: n(won ? 8 : 4), firstKill: n(4), hqLost: won ? n(14) : 14 + n(20), played: 3 + n(6)}; }
const BOTS = new WeakMap();
const foeSkills = (r, w)=>{ const F = EX.L5.FOES, R = EX.L5.RECORD, x = w / Math.max(1, r - 1); return r <= EX.L5.EARLY ? F[0] : x < R[0] ? F[1] : x < R[1] ? F[2] : F[3]; };
function botSnap(ctx, day, r, w, i, loop){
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
    if(loop){ const w = run.wins, o = ['bot', run.round, w, i].join(':'); if(w <= run.round - 1 + (EX.BOSS.COUNTS ? 1 : 0) && !met.has(o)) out.push({owner: o, bot: true, w, get snap(){ return botSnap(ctx, run.day, run.round, w, i, true); }}); continue; }
    const s = botSnap(ctx, run.day, run.round, run.wins, i), o = ['bot', run.round, run.wins, i].join(':'); if(s && !met.has(o)) out.push({owner: o, bot: true, snap: s}); }
  return out;
}
function pickFoe(run, pool){
  const d = x=> Math.abs((x.w == null ? x.snap.wins : x.w) - run.wins), list = (pool || []).filter(x=> isObj(x) && (x.w != null || isObj(x.snap))), r = rngFor(run.seed, 'foe', run.round); if(!list.length) return null;
  if(!run.ranked){ const real = list.filter(x=> !x.bot).sort((a, b)=> (b.at || 0) - (a.at || 0) || (a.owner < b.owner ? -1 : 1)), from = real.length ? real : list;
    const w = from.map((x, k)=> Math.pow(SNAP.RECENCY, k)); let t = r() * w.reduce((a, b)=> a + b, 0); return from.find((x, k)=> (t -= w[k]) < 0) || from[from.length - 1]; }
  const best = Math.min(...list.map(d)), group = list.filter(x=> d(x) === best), real = group.filter(x=> !x.bot), from = real.length ? real : group;
  return from[Math.floor(r() * from.length)];
}
function setFoe(run, x){ const p = run && run.pending; if(!p || p.k !== 'fight' || p.kind !== 'fight' || p.foe || !isObj(x) || !isObj(x.snap)) return false;
  const o = {owner: x.owner, snapshotId: x.id == null ? null : x.id, tier: Number.isFinite(x.tier) ? x.tier : null, step: Number.isFinite(x.step) ? x.step : null};
  const f = Object.assign({bot: !!x.bot}, o); SNAP_KEYS.forEach(k=> f[k] = x.snap[k]); p.foe = JSON.parse(JSON.stringify(f)); run.opps = (run.opps || []).concat([o]); return true; }
function fightDone(ctx, run, won, hp, now, facts){
  const p = run.pending; if(run.over || !p || p.k !== 'fight') return false;
  if(isWilds(run)) return wildDone(ctx, run, won, hp, now, facts);
  if(run.v === ROUND_V) return roundDone(ctx, run, won, now, facts);
  run.hp = Math.max(0, Math.min(run.maxHp, Math.round(Number(hp) || 0)));
  if(!won || !run.hp){ run.hp = 0; run.pending = null; run.over = 'fell'; return touch(run, now); }
  const [lo, hi] = EX.SHELLS[p.kind];
  run.shells += lo + Math.floor(rngFor(run.seed, ...here(run), 'shells')() * (hi - lo + 1)) + fxSum(run, 'winShells');
  run.hp = Math.min(run.maxHp, run.hp + fxSum(run, 'winHeal') + brOf(run).mend);
  if(p.kind === 'boss'){ run.bosses++; Object.keys(run.levels).forEach(id=> run.levels[id]++); }
  const steps = [], push = (t, o)=>{ if(o.length) steps.push({t, o}); };
  if(p.kind !== 'rival') push('card', cardOffers(ctx, run, p.kind, EX.PICKS + fxSum(run, 'picks')));
  if(p.kind === 'elite' || p.kind === 'rival') push('boon', boonOffers(ctx, run, 3, 'boon'));
  if(p.kind === 'boss'){ push('relic', relicOffers(run, 3, 'relic')); push('shape', shapeOffers(ctx, run)); }
  run.pending = {k:'steps', steps};
  if(!steps.length) stopDone(run, ctx);
  return touch(run, now);
}
function stopDone(run, ctx){
  const next = run.pending && run.pending.next; run.pending = null; run.done++;
  if(isWilds(run)){ if(run.row >= rowsOf(run)){ run.row = 0; run.lane = -1; if(run.act >= EX.ACTS){ run.over = 'cleared'; return; } run.act++; } run.pending = {k:'map'}; return; }
  if(run.v === ROUND_V){ run.pending = isObj(next) && next.k === 'open' ? (own(EX.RD.ACTS, next.a) ? isLoop(run) && next.a === 'shop' ? openPower(ctx, run) : openStop(ctx, run, next.a) : null) : next || null; if(!run.pending) nextRound(run, ctx);
    if(run.pending && run.pending.k === 'fight') owedIn(run); return; }
  if(run.row < EX.ROWS) return;
  run.row = 0; run.lane = -1;
  if(run.act >= EX.ACTS) run.over = 'cleared'; else run.act++;
}
function choose(ctx, run, c, now){
  const p = run.pending; if(run.over || !p || !c || typeof c !== 'object') return false;
  const rr = run.v === ROUND_V; if(rr) c = logged(c);
  if(run.twin && c.twin == null && c.merge == null) return false;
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
    p.steps.forEach(x=> x.t === 'boon' && x.o.forEach(q=>{ if(!own(run.army, q.card)) q.card = q.b === 'flying' && fx(ctx, run, o).flying ? Object.keys(run.army).sort().find(id=> !fx(ctx, run, id).flying) || o : o; })); }
  else if(s.t === 'boon'){ if(!applyBoon(ctx, run, o)) return false; }
  else if(s.t === 'relic'){ if(!gainArt(ctx, run, o)) return false; }
  else if(s.t === 'shape'){ if(!applyShape(ctx, run, o, c.card)) return false; }
  p.steps.shift(); if(!p.steps.length) stopDone(run, ctx);
  return true;
}
function chooseCamp(ctx, run, p, c){
  if(c.pick === 'rest'){ if(isWilds(run)) run.hp = Math.min(run.maxHp, run.hp + restHeal(run)); else if(run.v === ROUND_V) run.rest = restFor(run); else run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * EX.REST) + fxSum(run, 'rest')); }
  else { const o = (Array.isArray(p.o) ? p.o : [{id:'train'}]).find(x=> isObj(x) && x.id === c.pick);
    if(!o) return false;
    if(o.id === 'train'){ const ids = [...new Set(Array.isArray(c.cards) ? c.cards : [])].filter(id=> own(run.army, id));
      if(ids.length !== Math.min(EX.TRAIN, Object.keys(run.army).length) || ids.length !== (c.cards || []).length) return false; ids.forEach(id=> run.levels[id]++); }
    else if(!runOpt(ctx, run, o, c)) return false; }
  stopDone(run, ctx); return true;
}
function chooseAct(ctx, run, p, c){
  if(c.leave){ stopDone(run, ctx); return true; }
  const o = item(p.o, c.pick); if(!o || !runOpt(ctx, run, o, c)) return false;
  stopDone(run, ctx); return true;
}
const eventArt = run=> artRoll(run, rngFor(run.seed, ...here(run), 'event:art'), 'act', run.pending && run.pending.next ? RELICS.filter(id=> ARTS[id].fx.twin) : []);
const eventOf = run=> run.pending.a ? run.pending : (isWilds(run) ? WILD_EVENTS : EVENTS).find(x=> x.id === run.pending.id);
const eventOk = (run, o)=> run.shells + (o.shells || 0) >= 0 && !(o.maxHp < 0 && !payable(run, -o.maxHp));
function chooseEvent(ctx, run, c){
  const e = eventOf(run), o = e && (c.pick === 0 ? e.a : c.pick === 1 ? e.b : null);
  if(!o || !eventOk(run, o) || (o.card && !takeCard(ctx, run, o.card, c.card))) return false;
  if(o.fight){ run.pending = isWilds(run) ? wildFight(run, o.fight, true) : fightPending(ctx, run, o.fight); return true; }
  if(o.maxHp){ run.maxHp += o.maxHp; run.hp += o.maxHp; } if(o.floor) run.floor = Math.max(minFloor(run), run.floor + o.floor); if(o.art){ const id = eventArt(run); if(id) gainArt(ctx, run, id); }
  run.shells += o.shells || 0; if(o.rest) run.rest = (run.rest | 0) + o.rest;
  run.hp = Math.max(1, Math.min(run.maxHp, run.hp + (o.hp || 0)));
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
function abandon(run, now){ if(run.over) return false; run.over = run.v === ROUND_V && run.wins >= EX.WIN ? 'cleared' : 'left'; run.pending = null; return touch(run, now); }
function dailySeed(day){ return String(Gh().hashStr('expedition-daily:' + day)); }
function newDailyRun(day, now, v){ const seed = dailySeed(day), base = STARTERS.filter(s=> !s.unlock), run = newRun(seed, base[Number(seed) % base.length].id, now, v, day); run.daily = day; return run; }
const MILESTONES = [{id:'clear1', kind:'title', n:'clears', at:1}, {id:'clear5', kind:'card-back', n:'clears', at:5},
  {id:'relics12', kind:'board-frame', ledger:'relics', at:12}, {id:'boons5', kind:'title', ledger:'boons', at:5}];
function milestones(meta){ return MILESTONES.filter(m=> (m.n ? meta.n[m.n] : meta.ledger[m.ledger].length) >= m.at).map(m=> m.id); }
function weekOf(day){ return Math.floor((day + 3) / 7); }
function takePick(meta, i){ const p = meta.pick, id = p && item(p.o, i); if(!id) return null; meta.n.pickWeek = Math.max(meta.n.pickWeek, p.week); meta.pick = null; return id; }
const MASTERY = {MEDAL:3, LADDER:[[0, 'common'], [2, 'uncommon'], [5, 'rare'], [9, 'veryrare'], [14, 'superrare'], [20, 'epic'], [28, 'heroic'], [40, 'unique']]};
function mastery(meta, leader){ const L = (meta && meta.leaders && own(meta.leaders, leader) && meta.leaders[leader]) || {runs: 0, medals: 0}, pts = L.runs + MASTERY.MEDAL * L.medals;
  return {rarity: MASTERY.LADDER.filter(([at])=> pts >= at).pop()[1], pts, runs: L.runs, medals: L.medals}; }
function newMeta(){ return {v:1, unlocks:[], ledger:{boons:[], relics:[]}, n:{runs:0, clears:0, best:0, streak:0, lastDay:0, clearWeek:0, pickWeek:0, lastPlay:0, step:0}, daily:{}, pick:null, leaders:{}, best:null, modes:{}}; }
function runRecord(run, first){ return Object.assign(isWilds(run) ? {mode: 'wilds'} : {}, {kind:'expedition', ranked: !!run.ranked, wins: run.wins, losses: run.losses, opponents: (run.opps || []).map(o=> ({snapshotId: o.snapshotId, tier: o.tier, step: o.step})),
  wentOutAt: run.fights, leader: run.leader, firstPlayOfDay: !!first}); }
const DAY_MS = 864e5, STOP_KEY = /^(r\d{1,3}|a[1-3]-(fight|elite|boss|map))$/, countOf = (meta, m)=> (meta.modes = isObj(meta.modes) ? meta.modes : {})[m] = own(meta.modes, m) ? meta.modes[m] : {begun: 0, ended: 0, won: 0, again: 0, last: 0, at: {}};
function modeBegin(meta, run, now){ if(!isLoop(run)) return; const c = countOf(meta, modeOf(run)); c.begun++; if(c.last && now >= c.last && now - c.last < DAY_MS) c.again++; run.told = 1; }
const stopKey = run=> isWilds(run) ? 'a' + run.act + '-' + (run.fell || 'map') : 'r' + run.round;
function modeEnd(meta, run){ if(!isLoop(run) || !run.told) return; const c = countOf(meta, modeOf(run)); if(run.over !== 'left'){ c.ended++; c.last = Math.max(c.last, run.updatedAt || 0); } if(run.over === 'cleared') c.won++; else { const k = stopKey(run); c.at[k] = (c.at[k] || 0) + 1; } }
function normModes(x){ const out = {}, N = v=> Math.max(0, Math.floor(Number(v) || 0)); Object.keys(MODES).forEach(m=>{ if(!isObj(x) || !own(x, m) || !isObj(x[m])) return; const c = x[m], at = {};
    Object.keys(isObj(c.at) ? c.at : {}).forEach(k=>{ if(STOP_KEY.test(k) && N(c.at[k])) at[k] = N(c.at[k]); }); out[m] = {begun: N(c.begun), ended: N(c.ended), won: N(c.won), again: N(c.again), last: N(c.last), at}; }); return out; }
function mergeModes(a, b){ const out = {}; Object.keys(MODES).forEach(m=>{ const x = a[m], y = b[m]; if(!x || !y){ if(x || y) out[m] = x || y; return; } const z = out[m] = {at: {}}; ['begun', 'ended', 'won', 'again', 'last'].forEach(k=> z[k] = Math.max(x[k], y[k]));
    [...new Set(Object.keys(x.at).concat(Object.keys(y.at)))].sort().forEach(k=> z.at[k] = Math.max(x.at[k] || 0, y.at[k] || 0)); }); return out; }
function finishRun(meta, run, day){
  if(!run || !run.over || run.counted) return false;
  if(day == null) day = run.daily;
  run.counted = true; const n = meta.n, s = score(run), week = weekOf(Number(day) || 0), first = (Number(day) || 0) > n.lastPlay; n.lastPlay = Math.max(n.lastPlay, Number(day) || 0);
  n.runs++; n.best = Math.max(n.best, s); if(run.over === 'cleared') n.clears++;
  if(run.over === 'cleared' && day != null && week > n.clearWeek && !meta.pick){ n.clearWeek = week; meta.pick = {week, o: shuffle(Object.keys(run.army).sort(), rngFor(run.seed, 'keep', week)).slice(0, 3)}; }
  modeEnd(meta, run); if(isWilds(run) && run.over === 'cleared') n.step = Math.max(n.step, Math.min(STEPS.length, (run.step | 0) + 1));
  const reached = run.v === ROUND_V && !isWilds(run) ? [!!run.boss, run.wins >= EX.WIN / 2, run.wins >= EX.WIN].filter(Boolean).length : run.bosses;
  ['act1', 'act2', 'clear'].slice(0, reached).forEach(u=>{ if(!meta.unlocks.includes(u)) meta.unlocks.push(u); });
  run.boons.forEach(b=>{ if(!meta.ledger.boons.includes(b)) meta.ledger.boons.push(b); });
  run.relics.forEach(r=>{ if(!meta.ledger.relics.includes(r)) meta.ledger.relics.push(r); });
  if(run.v === ROUND_V && typeof run.leader === 'string' && /^[a-z0-9-]{1,60}$/.test(run.leader)){ const L = own(meta.leaders, run.leader) ? meta.leaders[run.leader] : (meta.leaders[run.leader] = {runs: 0, medals: 0}); L.runs++; if(run.over === 'cleared') L.medals++; }
  if(onDay(run, day) && MODES[modeOf(run)].ranked) meta.best = bestDay(meta.best, {d: day, w: run.wins});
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
    && (r.boss === null || (isObj(r.boss) && Array.isArray(r.boss.met))))); }
const NUMS = 2;
function upNums(run){ if(!isLoop(run) || run.nums >= NUMS) return run; run.nums = NUMS;
  const hp = [...new Set(run.relics)].filter(id=> own(ARTS, id) && own(EX.L5.FX, id)).reduce((t, id)=> t + Math.max(0, (EX.L5.FX[id].hp || 0) - (ARTS[id].fx.hp || 0)), 0); run.maxHp += hp; run.hp += hp; return run; }
function parseSave(x){ let o = null; try{ o = typeof x === 'string' ? JSON.parse(x) : x; }catch(e){} o = isObj(o) ? o : {};
  return {meta: normMeta(o.meta), run: okRun(o.run) ? upNums(o.run) : null}; }
function mergeSave(a, b){
  const A = parseSave(a), B = parseSave(b), m = newMeta(), u = (x, y)=> [...new Set(x.concat(y))].sort();
  m.unlocks = u(A.meta.unlocks, B.meta.unlocks); m.ledger.boons = u(A.meta.ledger.boons, B.meta.ledger.boons); m.ledger.relics = u(A.meta.ledger.relics, B.meta.ledger.relics);
  Object.keys(m.n).forEach(k=> m.n[k] = Math.max(A.meta.n[k], B.meta.n[k]));
  m.best = bestDay(A.meta.best, B.meta.best); m.modes = mergeModes(A.meta.modes, B.meta.modes); m.daily = Object.assign({}, B.meta.daily); Object.keys(A.meta.daily).forEach(d=>{ if(!m.daily[d] || A.meta.daily[d].at <= m.daily[d].at) m.daily[d] = A.meta.daily[d]; });
  u(Object.keys(A.meta.leaders), Object.keys(B.meta.leaders)).forEach(id=>{ const x = A.meta.leaders[id] || {runs: 0, medals: 0}, y = B.meta.leaders[id] || x;
    m.leaders[id] = {runs: Math.max(x.runs, y.runs), medals: Math.max(x.medals, y.medals)}; });
  m.pick = [A.meta.pick, B.meta.pick].filter(p=> p && p.week > m.n.pickWeek).sort((x, y)=> x.week - y.week)[0] || null;
  return JSON.stringify({meta: m, run: keepRun(A.run, B.run)});
}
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
Object.assign(api, {LEADER_BASE, LEADER_HP});
Object.assign(api, {V4_ONLY, shown});
Object.assign(api, {mapView, coinOf, aidIn, onDay, twinIds, fightRound, LOOP_V, isLoop, SYSTEMS, systemsFor, pathFor, shopView, fxOf, actNum, shellsFor, cashOut, restFor, LOOP_OUT, missionOf, swapTargets, BOT, feats, worth, answersOf, gainOf, form10, rvOf});
Object.assign(api, {bossFight, meets, healsNext, foeSkills});
Object.assign(api, {LIES, TEMPER, temperOf, boastDue, setBoast, answerBoast, boastSide, boastShield});
Object.assign(api, {SKIES, skyRules, skyOf, skyAt, ROAD, SLOTS6, sysOf, eventOf, eventOk, wildGood});
Object.assign(api, {MODES, WAY, WILDS: W, STEPS, FOE_ROWS, WILD_EVENTS, BOSS_ART, modeOf, isWilds, mapOf, rowsOf, wildFight, wildBoss, restHeal, eventArt, mergeMax, modeBegin, stopKey, askPrice});
Object.assign(api, {openStop, bagFor, V4_OUT});
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
(function(root){ root.__EXPROGRESS__ = {"version":1,"xp":{"finish":100,"win":50,"goal":25,"mission":15,"clear":200,"freshMult":2,"medal":{"1":100,"2":250,"3":500}},"fresh":{"name":"Fresh Tracks","line":"Your first finished run of the day earns double XP."},"quests":[{"id":"play","k":"matches","n":3,"xp":80},{"id":"win","k":"wins","n":3,"xp":120},{"id":"powers","k":"powers","n":3,"xp":100},{"id":"kills","k":"kills","n":15,"xp":100},{"id":"quick","k":"quick","n":1,"xp":120},{"id":"win5","k":"wins","n":5,"xp":200},{"id":"cards","k":"cards","n":25,"xp":80},{"id":"clean","k":"clean","n":1,"xp":150},{"id":"arts","k":"arts","n":2,"xp":100}],"curve":{"max":100,"early":{"to":19,"base":200,"step":50},"late":{"base":1150,"step":10}},"leaders":[{"id":"wandering-traveller","task":null,"line":"Knows every road, and a few that are not roads."},{"id":"gold-throat-elder","task":{"n":"finished","at":1},"line":"Sings the flock home, a little off-key."},{"id":"wolfsbane-alpha","task":{"n":"wins","at":12},"line":"Leads from the front; eats from the front too."},{"id":"wandering-mage","task":{"n":"finished","at":8},"line":"Claims the bog is a shortcut. It never is."},{"id":"legate-of-rivergate","task":{"n":"bestWins","at":7},"line":"Marches in step, even on stepping stones."},{"id":"yeti-chieftain","task":{"n":"clears","at":1},"line":"Comes down from the peaks for worthy company."}],"bundles":[{"id":"powder-puffs","name":"Powder Puffs","cards":["amber-cicada","garden-tiger-moth","fungus-gnat-cloud"],"task":{"n":"finished","at":2},"line":"Sneeze responsibly."},{"id":"now-you-see-me","name":"Now You See Me","cards":["fawn-scout","glasswing-butterfly","leafy-sea-dragon"],"task":{"n":"wins","at":6},"line":"They were here all along. Probably."},{"id":"sticky-fingers","name":"Sticky Fingers","cards":["gloom-gibbon","kinkajou-lurker","dune-packrat"],"task":{"n":"finished","at":4},"line":"Check your pockets after every round."},{"id":"tangled-up","name":"Tangled Up","cards":["bolas-spider","velvet-worm","barrow-leech-bat"],"task":{"n":"goals","at":3},"line":"Hold still. No, really, you have to."},{"id":"short-fuse","name":"Short Fuse","cards":["dust-hyena","sand-cat","frillneck-duelist"],"task":{"n":"wins","at":20},"line":"Nothing fights harder than a cornered cat."},{"id":"ink-and-echo","name":"Ink and Echo","cards":["drowned-matriarch","echo-screecher","blue-ringed-octopus"],"task":{"n":"bestWins","at":5},"line":"Heard in the dark, felt in the deep."},{"id":"brood-season","name":"Brood Season","cards":["wolf-spider-mother","royal-flush-sea-slug","coral-polyp-colony"],"task":{"n":"finished","at":12},"line":"One becomes several, quickly."},{"id":"bloom-and-glow","name":"Bloom and Glow","cards":["phoenix-mushrooms","puffball-bombardier","glowworm-cluster"],"task":{"n":"missions","at":10},"line":"Pretty, bright, and best not sniffed."},{"id":"siegeworks","name":"Siegeworks","cards":["siege-rhino","pistol-shrimp","nightjar-drifter"],"task":{"n":"wins","at":40},"line":"Walls are only suggestions."},{"id":"double-trouble","name":"Double Trouble","cards":["antler-skirmisher","stag-knight","grizzly-vanguard"],"task":{"n":"wins","at":60},"line":"Why hit once when twice is right there?"}],"achievements":[{"id":"ex-first-steps","icon":"🥾","name":"First Steps","desc":"Finish your first run.","tier":1,"rule":{"n":"finished","at":1}},{"id":"ex-runs-10","icon":"🎒","name":"Well-Worn Boots","desc":"Finish 10 runs.","tier":1,"rule":{"n":"finished","at":10}},{"id":"ex-runs-50","icon":"🗺️","name":"Old Hand","desc":"Finish 50 runs.","tier":2,"rule":{"n":"finished","at":50}},{"id":"ex-runs-200","icon":"🏕️","name":"Lives Out of a Knapsack","desc":"Finish 200 runs.","tier":3,"rule":{"n":"finished","at":200}},{"id":"ex-wins-25","icon":"🤝","name":"Twenty-Five Scuffles","desc":"Win 25 matches.","tier":1,"rule":{"n":"wins","at":25}},{"id":"ex-wins-100","icon":"💯","name":"A Hundred Scuffles","desc":"Win 100 matches.","tier":2,"rule":{"n":"wins","at":100}},{"id":"ex-wins-500","icon":"🏔️","name":"Five Hundred Scuffles","desc":"Win 500 matches.","tier":3,"rule":{"n":"wins","at":500}},{"id":"clear1","icon":"🏠","name":"Home by Dusk","desc":"Win a run (10 wins).","tier":2,"rule":{"n":"clears","at":1},"item":"title:homecomer"},{"id":"clear5","icon":"🏮","name":"Five Lanterns Lit","desc":"Win 5 runs.","tier":3,"rule":{"n":"clears","at":5},"item":"card-back:five-lanterns"},{"id":"ex-not-a-scratch","icon":"❤️","name":"Not a Scratch","desc":"Win a run with all 3 hearts.","tier":3,"rule":{"run":{"cleared":[1],"hearts":[3]}}},{"id":"ex-by-a-whisker","icon":"🐭","name":"By a Whisker","desc":"Win a run with 1 heart left.","tier":2,"rule":{"run":{"cleared":[1],"hearts":[1,1]}}},{"id":"ex-ten-for-ten","icon":"🌟","name":"Ten for Ten","desc":"Reach 10 wins before your first loss.","tier":3,"rule":{"run":{"opening":[10]}},"item":"name-effect:perfect-ten","announce":true},{"id":"ex-full-caravan","icon":"👥","name":"Full Caravan","desc":"Unlock every leader.","tier":2,"rule":{"n":"leaders","at":6},"item":"decor:caravan-in-miniature"},{"id":"ex-three-guides","icon":"🧭","name":"Three Guides Home","desc":"Win runs with 3 different leaders.","tier":3,"rule":{"n":"clearLeaders","at":3}},{"id":"ex-fond","icon":"💛","name":"Fond of Them","desc":"Raise a leader's mastery to Rare.","tier":1,"rule":{"mastery":"rare"}},{"id":"ex-wandering-one","icon":"✨","name":"The Wandering One","desc":"Raise a leader's mastery to Unique.","tier":3,"rule":{"mastery":"unique"},"item":"title:the-wandering-one","announce":true},{"id":"ex-hat-trick","icon":"🎯","name":"Hat Trick","desc":"Meet all 3 boss goals in one fight.","tier":3,"rule":{"run":{"goals":[3]}}},{"id":"ex-boss-toppler","icon":"👑","name":"Boss Toppler","desc":"Beat the boss.","tier":1,"rule":{"run":{"bossWon":[1]}}},{"id":"ex-goals-25","icon":"🥅","name":"Goal Getter","desc":"Meet 25 boss goals.","tier":2,"rule":{"n":"goals","at":25}},{"id":"ex-errands-10","icon":"📜","name":"Mission Runner","desc":"Complete 10 missions.","tier":1,"rule":{"n":"missions","at":10}},{"id":"ex-busy-day","icon":"📋","name":"Busy Day","desc":"Complete 6 missions in one run.","tier":2,"rule":{"run":{"missions":[6]}}},{"id":"relics12","icon":"🧿","name":"Magpie","desc":"Find 12 different artefacts.","tier":2,"rule":{"ledger":"relics","at":12},"item":"board-frame:curio-cabinet"},{"id":"boons5","icon":"🙏","name":"Blessed Five","desc":"Receive all 5 boons at least once.","tier":1,"rule":{"ledger":"boons","at":5},"item":"title:blessed-wanderer"},{"id":"ex-thrice-merged","icon":"🧬","name":"Thrice Merged","desc":"Merge one card 3 times in a run.","tier":1,"rule":{"run":{"mergeMax":[3]}}},{"id":"ex-overpacked","icon":"🧳","name":"Overpacked","desc":"Hold 6 artefacts in one run.","tier":2,"rule":{"run":{"artefacts":[6]}}},{"id":"ex-keep-walking","icon":"🚶","name":"Keep Walking","desc":"Reach 15 wins in one run.","tier":2,"rule":{"run":{"wins":[15]}}},{"id":"ex-last-signpost","icon":"🪧","name":"Past the Last Signpost","desc":"Reach 25 wins in one run.","tier":3,"rule":{"run":{"wins":[25]}},"item":"border:endless-road","announce":true},{"id":"ex-commoner","icon":"🌾","name":"Commoner's Crown","desc":"Win a run with an army of Commons only.","tier":3,"rule":{"run":{"cleared":[1],"commons":[1]}}},{"id":"ex-every-weather","icon":"🌦️","name":"Every Weather","desc":"Finish a run under each of the day's twists.","tier":3,"rule":{"n":"twists","at":10}},{"id":"ex-nothing-black","icon":"🔓","name":"Nothing Left Black","desc":"Unlock every card bundle.","tier":2,"rule":{"n":"bundles","at":10}},{"id":"ex-morning-person","icon":"🌅","name":"Morning Person","desc":"Earn Fresh Tracks on 30 days.","tier":2,"rule":{"n":"fresh","at":30}}],"history":{"keep":30},"tree":{"marks":{"win":1,"finish":2},"trunk":[{"at":6,"xp":100},{"at":15,"xp":100},{"at":27,"xp":150},{"at":42,"xp":150,"item":"trunk4"},{"at":60,"xp":150},{"at":80,"xp":200},{"at":105,"xp":200,"item":"trunk7"},{"at":135,"xp":200},{"at":170,"xp":250},{"at":210,"xp":300,"item":"trunk10"}],"branches":[{"opens":2},{"opens":4},{"opens":6}],"taskXp":200,"crown":{"trunk":10,"tasks":4,"xp":300},"tasks":[{"id":"tally-ho","name":"Tally Ho","desc":"Win 15 matches.","rule":{"sum":"wins","n":15}},{"id":"two-guides","name":"Two Guides","desc":"Finish runs with 2 different leaders.","rule":{"distinct":"leader","n":2}},{"id":"high-five","name":"High Five","desc":"Reach 5 wins in a run.","rule":{"runs":{"wins":[5]},"n":1}},{"id":"plain-folk","name":"Plain Folk","desc":"Win 3 matches in a run with Commons only.","rule":{"runs":{"commons":[1],"wins":[3]},"n":1}},{"id":"boss-botherer","name":"Boss Botherer","desc":"Meet 3 boss goals.","rule":{"sum":"goals","n":3}},{"id":"big-family","name":"Big Family","desc":"Finish a run with 18 or more cards.","rule":{"runs":{"finished":[1],"army":[18]},"n":1}},{"id":"early-bird","name":"Early Bird","desc":"Earn Fresh Tracks on 4 days.","rule":{"sum":"fresh","n":4}},{"id":"weather-watcher","name":"Weather Watcher","desc":"Finish runs under 3 different twists.","rule":{"distinct":"twist","n":3}},{"id":"errand-season","name":"Mission Season","desc":"Complete 6 missions.","rule":{"sum":"missions","n":6}},{"id":"travelling-light","name":"Travelling Light","desc":"Finish a run with 12 cards or fewer.","rule":{"runs":{"finished":[1],"army":[0,12]},"n":1}},{"id":"topple-the-boss","name":"Topple the Boss","desc":"Beat the boss.","rule":{"runs":{"bossWon":[1]},"n":1}},{"id":"spit-and-polish","name":"Spit and Polish","desc":"Merge 6 times.","rule":{"sum":"merges","n":6}},{"id":"hot-paws","name":"Hot Paws","desc":"Win 3 matches in a row.","rule":{"runs":{"streak":[3]},"n":1}},{"id":"pack-rat","name":"Pack Rat","desc":"End a run holding 4 or more artefacts.","rule":{"runs":{"artefacts":[4]},"n":1}}],"months":{"2026-12":{"theme":"Hearth and Holly","items":{"trunk4":"title:keeper-of-the-hearth","trunk7":"ex-heart:holly-berry-hearts","trunk10":"banner:snowed-in-hearth","crown":"decor:mug-of-cocoa"}},"2027-01":{"theme":"Hoarfrost Trail","items":{"trunk4":"title:frost-footed","trunk7":"ex-heart:snowflake-hearts","trunk10":"banner:hoarfrost-path","crown":"border:icicle-fringe"}},"2027-02":{"theme":"Thaw Season","items":{"trunk4":"title:mud-season-veteran","trunk7":"ex-heart:raindrop-hearts","trunk10":"banner:meltwater","crown":"decor:rubber-boots"}},"2027-03":{"theme":"Frog Chorus","items":{"trunk4":"title:chorus-croaker","trunk7":"ex-heart:lily-hearts","trunk10":"banner:spring-pond","crown":"emote:ribbit"}},"2027-04":{"theme":"Blossom Drift","items":{"trunk4":"title:petal-dusted","trunk7":"ex-heart:blossom-hearts","trunk10":"banner:orchard-lane","crown":"name-effect:petal-fall"}},"2027-05":{"theme":"Mayfly Dance","items":{"trunk4":"title:dances-with-mayflies","trunk7":"ex-heart:bee-hearts","trunk10":"banner:meadow-hum","crown":"pet:bumblebee"}},"2027-06":{"theme":"Long Light","items":{"trunk4":"title:midsummer-rambler","trunk7":"ex-heart:sunflower-hearts","trunk10":"banner:golden-hour","crown":"border:sunbeam"}},"2027-07":{"theme":"Firefly Nights","items":{"trunk4":"title:firefly-catcher","trunk7":"ex-heart:firefly-hearts","trunk10":"banner:firefly-meadow","crown":"decor:jar-of-fireflies"}},"2027-08":{"theme":"Dry Grass Wander","items":{"trunk4":"title:sun-baked","trunk7":"ex-heart:wheat-hearts","trunk10":"banner:dry-grass-sea","crown":"emote:phew"}},"2027-09":{"theme":"Conker Season","items":{"trunk4":"title:conker-champion","trunk7":"ex-heart:apple-hearts","trunk10":"banner:windfall-orchard","crown":"name-effect:harvest-gold"}},"2027-10":{"theme":"Lantern Fog","items":{"trunk4":"title:briefly-lost-in-fog","trunk7":"ex-heart:fallen-leaf-hearts","trunk10":"banner:lantern-fog","crown":"pet:fog-owlet"}},"2027-11":{"theme":"Goose Skein","items":{"trunk4":"title:follows-the-geese","trunk7":"ex-heart:feather-hearts","trunk10":"banner:skein-at-dusk","crown":"border:flight-feathers"}},"2027-12":{"theme":"Hearth and Holly","items":{"trunk4":"title:keeper-of-the-hearth","trunk7":"ex-heart:holly-berry-hearts","trunk10":"banner:snowed-in-hearth","crown":"decor:mug-of-cocoa"}}}},"items":[{"id":"card-back:folded-map","source":{"from":"level","level":25}},{"id":"card-back:caravan-canvas","source":{"from":"level","level":55}},{"id":"card-back:night-caravan","source":{"from":"level","level":75}},{"id":"card-back:five-lanterns","source":{"from":"achievement"}},{"id":"board-frame:curio-cabinet","source":{"from":"achievement"}},{"id":"avatar:road-rat","source":{"from":"level","level":5}},{"id":"avatar:badger-pathfinder","source":{"from":"level","level":24}},{"id":"avatar:snail-pilgrim","source":{"from":"level","level":52}},{"id":"avatar:raccoon-rummager","source":{"from":"level","level":74}},{"id":"title:day-tripper","source":{"from":"level","level":3}},{"id":"title:puddle-jumper","source":{"from":"level","level":7}},{"id":"title:map-crumpler","source":{"from":"level","level":11}},{"id":"title:snack-packer","source":{"from":"level","level":14}},{"id":"title:signpost-reader","source":{"from":"level","level":17}},{"id":"title:blister-survivor","source":{"from":"level","level":21}},{"id":"title:sock-optimist","source":{"from":"level","level":26}},{"id":"title:long-hauler","source":{"from":"level","level":31}},{"id":"title:campfire-storyteller","source":{"from":"level","level":36}},{"id":"title:trail-cartographer","source":{"from":"level","level":41}},{"id":"title:knows-a-shortcut","source":{"from":"level","level":45}},{"id":"title:halfway-home","source":{"from":"level","level":51}},{"id":"title:weatherproof","source":{"from":"level","level":56}},{"id":"title:road-folk-royalty","source":{"from":"level","level":61}},{"id":"title:never-unpacks","source":{"from":"level","level":66}},{"id":"title:seen-every-weather","source":{"from":"level","level":71}},{"id":"title:the-long-way-round","source":{"from":"level","level":76}},{"id":"title:trail-elder","source":{"from":"level","level":81}},{"id":"title:wanderer-of-wanderers","source":{"from":"level","level":85}},{"id":"title:has-walked-everywhere","source":{"from":"level","level":91}},{"id":"title:lantern-road-legend","source":{"from":"level","level":94}},{"id":"title:homecomer","source":{"from":"achievement"}},{"id":"title:the-wandering-one","source":{"from":"achievement"}},{"id":"title:blessed-wanderer","source":{"from":"achievement"}},{"id":"title:frost-footed","source":{"from":"tree"}},{"id":"title:mud-season-veteran","source":{"from":"tree"}},{"id":"title:chorus-croaker","source":{"from":"tree"}},{"id":"title:petal-dusted","source":{"from":"tree"}},{"id":"title:dances-with-mayflies","source":{"from":"tree"}},{"id":"title:midsummer-rambler","source":{"from":"tree"}},{"id":"title:firefly-catcher","source":{"from":"tree"}},{"id":"title:sun-baked","source":{"from":"tree"}},{"id":"title:conker-champion","source":{"from":"tree"}},{"id":"title:briefly-lost-in-fog","source":{"from":"tree"}},{"id":"title:follows-the-geese","source":{"from":"tree"}},{"id":"title:keeper-of-the-hearth","source":{"from":"tree"}},{"id":"name-effect:campfire-flicker","source":{"from":"level","level":22}},{"id":"name-effect:trail-dust","source":{"from":"level","level":53}},{"id":"name-effect:starlit-wander","source":{"from":"level","level":83}},{"id":"name-effect:perfect-ten","source":{"from":"achievement"}},{"id":"name-effect:petal-fall","source":{"from":"tree"}},{"id":"name-effect:harvest-gold","source":{"from":"tree"}},{"id":"banner:dirt-road","source":{"from":"level","level":8}},{"id":"banner:hedgerow-lane","source":{"from":"level","level":18}},{"id":"banner:caravan-dusk","source":{"from":"level","level":33}},{"id":"banner:starry-camp","source":{"from":"level","level":46}},{"id":"banner:mountain-pass","source":{"from":"level","level":64}},{"id":"banner:northern-ribbons","source":{"from":"level","level":78}},{"id":"banner:worlds-edge","source":{"from":"level","level":92}},{"id":"banner:hoarfrost-path","source":{"from":"tree"}},{"id":"banner:meltwater","source":{"from":"tree"}},{"id":"banner:spring-pond","source":{"from":"tree"}},{"id":"banner:orchard-lane","source":{"from":"tree"}},{"id":"banner:meadow-hum","source":{"from":"tree"}},{"id":"banner:golden-hour","source":{"from":"tree"}},{"id":"banner:firefly-meadow","source":{"from":"tree"}},{"id":"banner:dry-grass-sea","source":{"from":"tree"}},{"id":"banner:windfall-orchard","source":{"from":"tree"}},{"id":"banner:lantern-fog","source":{"from":"tree"}},{"id":"banner:skein-at-dusk","source":{"from":"tree"}},{"id":"banner:snowed-in-hearth","source":{"from":"tree"}},{"id":"border:rope","source":{"from":"level","level":28}},{"id":"border:patchwork","source":{"from":"level","level":42}},{"id":"border:wagon-wheel","source":{"from":"level","level":57}},{"id":"border:lantern-garland","source":{"from":"level","level":73}},{"id":"border:compass-rim","source":{"from":"level","level":93}},{"id":"border:endless-road","source":{"from":"achievement"}},{"id":"border:icicle-fringe","source":{"from":"tree"}},{"id":"border:sunbeam","source":{"from":"tree"}},{"id":"border:flight-feathers","source":{"from":"tree"}},{"id":"emote:tip-of-the-hat","source":{"from":"level","level":13}},{"id":"emote:upside-down-map","source":{"from":"level","level":35}},{"id":"emote:campfire-song","source":{"from":"level","level":63}},{"id":"emote:hat-toss","source":{"from":"level","level":84}},{"id":"emote:ribbit","source":{"from":"tree"}},{"id":"emote:phew","source":{"from":"tree"}},{"id":"victory-sting:tin-whistle","source":{"from":"level","level":37}},{"id":"victory-sting:squeezebox-reel","source":{"from":"level","level":67}},{"id":"victory-sting:caravan-chorus","source":{"from":"level","level":96}},{"id":"decor:brass-compass","source":{"from":"level","level":15}},{"id":"decor:knapsack","source":{"from":"level","level":32}},{"id":"decor:kettle-on-the-boil","source":{"from":"level","level":48}},{"id":"decor:signpost","source":{"from":"level","level":62}},{"id":"decor:brass-spyglass","source":{"from":"level","level":82}},{"id":"decor:travel-trunk","source":{"from":"level","level":87}},{"id":"decor:map-table","source":{"from":"level","level":98}},{"id":"decor:caravan-in-miniature","source":{"from":"achievement"}},{"id":"decor:rubber-boots","source":{"from":"tree"}},{"id":"decor:jar-of-fireflies","source":{"from":"tree"}},{"id":"decor:mug-of-cocoa","source":{"from":"tree"}},{"id":"pet:pack-beetle","source":{"from":"level","level":43}},{"id":"pet:lantern-moth","source":{"from":"level","level":72}},{"id":"pet:wandering-tortoise","source":{"from":"level","level":95}},{"id":"pet:bumblebee","source":{"from":"tree"}},{"id":"pet:fog-owlet","source":{"from":"tree"}},{"id":"ex-heart:acorn-hearts","source":{"from":"level","level":2}},{"id":"ex-heart:clover-hearts","source":{"from":"level","level":9}},{"id":"ex-heart:lantern-hearts","source":{"from":"level","level":19}},{"id":"ex-heart:shell-hearts","source":{"from":"level","level":29}},{"id":"ex-heart:mushroom-hearts","source":{"from":"level","level":39}},{"id":"ex-heart:pinecone-hearts","source":{"from":"level","level":49}},{"id":"ex-heart:daisy-hearts","source":{"from":"level","level":59}},{"id":"ex-heart:ember-hearts","source":{"from":"level","level":69}},{"id":"ex-heart:moon-hearts","source":{"from":"level","level":79}},{"id":"ex-heart:sun-hearts","source":{"from":"level","level":89}},{"id":"ex-heart:rainbow-hearts","source":{"from":"level","level":99}},{"id":"ex-heart:snowflake-hearts","source":{"from":"tree"}},{"id":"ex-heart:raindrop-hearts","source":{"from":"tree"}},{"id":"ex-heart:lily-hearts","source":{"from":"tree"}},{"id":"ex-heart:blossom-hearts","source":{"from":"tree"}},{"id":"ex-heart:bee-hearts","source":{"from":"tree"}},{"id":"ex-heart:sunflower-hearts","source":{"from":"tree"}},{"id":"ex-heart:firefly-hearts","source":{"from":"tree"}},{"id":"ex-heart:wheat-hearts","source":{"from":"tree"}},{"id":"ex-heart:apple-hearts","source":{"from":"tree"}},{"id":"ex-heart:fallen-leaf-hearts","source":{"from":"tree"}},{"id":"ex-heart:feather-hearts","source":{"from":"tree"}},{"id":"ex-heart:holly-berry-hearts","source":{"from":"tree"}},{"id":"ex-tally:pebble-tally","source":{"from":"level","level":4}},{"id":"ex-tally:notch-stick","source":{"from":"level","level":12}},{"id":"ex-tally:feather-tally","source":{"from":"level","level":23}},{"id":"ex-tally:pennant-tally","source":{"from":"level","level":34}},{"id":"ex-tally:candle-tally","source":{"from":"level","level":44}},{"id":"ex-tally:bell-tally","source":{"from":"level","level":54}},{"id":"ex-tally:star-tally","source":{"from":"level","level":65}},{"id":"ex-tally:crown-tally","source":{"from":"level","level":86}},{"id":"ex-stamp:muddy-boot","source":{"from":"level","level":6}},{"id":"ex-stamp:postmark","source":{"from":"level","level":16}},{"id":"ex-stamp:wax-seal","source":{"from":"level","level":27}},{"id":"ex-stamp:pawprint","source":{"from":"level","level":38}},{"id":"ex-stamp:caravan-crest","source":{"from":"level","level":47}},{"id":"ex-stamp:compass-rose","source":{"from":"level","level":58}},{"id":"ex-stamp:gilded-seal","source":{"from":"level","level":68}},{"id":"ex-stamp:moon-seal","source":{"from":"level","level":77}},{"id":"ex-stamp:comet-postmark","source":{"from":"level","level":88}},{"id":"ex-stamp:seal-of-the-long-road","source":{"from":"level","level":97}},{"id":"ex-badge-frame:reed","source":{"from":"level","level":10}},{"id":"ex-badge-frame:pine","source":{"from":"level","level":20}},{"id":"ex-badge-frame:copper","source":{"from":"level","level":30}},{"id":"ex-badge-frame:iron","source":{"from":"level","level":40}},{"id":"ex-badge-frame:silver","source":{"from":"level","level":50}},{"id":"ex-badge-frame:gold","source":{"from":"level","level":60}},{"id":"ex-badge-frame:moonstone","source":{"from":"level","level":70}},{"id":"ex-badge-frame:amber","source":{"from":"level","level":80}},{"id":"ex-badge-frame:aurora","source":{"from":"level","level":90}},{"id":"ex-badge-frame:wayfarers-crown","source":{"from":"level","level":100}}]}; })(window);
(function(root){
'use strict';
let bud = null;
function Bud(){ return bud || (bud = root && root.BramblewoodBudget || (typeof require === 'function' ? require('./bramblewood-budget.js') : null)); }
const D = typeof __EXPROGRESS__ !== 'undefined' ? __EXPROGRESS__
  : (typeof require === 'function' ? nodeData() : null);
function nodeData(){
  const at = f=> require(require('path').join(__dirname, 'canonical', f)), C = at('cosmetics.json').categories, ex = Object.keys(C).filter(c=> c.startsWith('ex-'));
  const items = Object.keys(C).reduce((a, c)=> a.concat(C[c].items.filter(it=> ex.includes(c) || it.source.kind === 'expedition').map(it=> Object.assign({category: c}, it))), []);
  return Object.assign({}, at('expedition-progress.json'), {categories: ex.reduce((o, c)=> (o[c] = C[c], o), {}), items});
}
const KEY = 'bramblewood_exprogress_v1', DONE_KEEP = 60;
const N_KEYS = ['runs', 'finished', 'left', 'wins', 'clears', 'goals', 'missions', 'fresh', 'bestWins'];
const REC_NUM = ['day', 'at', 'finished', 'cleared', 'wins', 'losses', 'draws', 'hearts', 'bossWon', 'goals', 'missions', 'artefacts', 'merges', 'mergeMax', 'army', 'commons', 'streak', 'opening', 'fresh', 'xp'];
const isObj = o=> !!o && typeof o === 'object' && !Array.isArray(o);
const own = (o, k)=> isObj(o) && typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const num = x=> Math.max(0, Math.floor(Number(x) || 0));
const str = (x, n)=> typeof x === 'string' && x.length <= (n || 80) ? x : null;
const strs = (a, n)=> (Array.isArray(a) ? a : []).filter(x=> str(x)).slice(0, n || 200);
const uniq = a=> [...new Set(a)];
function needOf(L){ const c = D.curve; return L <= c.early.to ? c.early.base + c.early.step * (L - 1) : c.late.base + c.late.step * (L - c.early.to - 1); }
function levelOf(xp){ xp = num(xp); let L = 1, at = 0;
  while(L < D.curve.max && xp >= at + needOf(L)){ at += needOf(L); L++; }
  return {level: L, into: xp - at, need: L < D.curve.max ? needOf(L) : 0, xp}; }
const LEVEL_ITEM = {}; D.items.forEach(it=>{ if(it.source.from === 'level') LEVEL_ITEM[it.source.level] = it.id; });
function recordOf(run, defs, opts){
  if(!isObj(run) || !run.over || !Number.isFinite(run.hearts)) return null;
  opts = opts || {}; const R = root && root.BramblewoodRogue, B = (R && R.EX && R.EX.BOSS) || {};
  const after = Number.isFinite(opts.bossAfter) ? opts.bossAfter : Number.isFinite(B.AFTER) ? B.AFTER : 5, counts = opts.bossCounts != null ? !!opts.bossCounts : !!B.COUNTS;
  const army = isObj(run.army) ? run.army : {}, ids = Object.keys(army), patches = isObj(run.patches) ? run.patches : {};
  const fights = (Array.isArray(run.log) ? run.log : []).map(e=> typeof e === 'string' ? e : isObj(e) ? e.fight : null).filter(r=> r === 'w' || r === 'l' || r === 'd');
  let streak = 0, best = 0, opening = 0, lost = false;
  fights.forEach((r, i)=>{ if(i === after && run.boss && !counts) return;
    if(r === 'w'){ best = Math.max(best, ++streak); if(!lost) opening++; } else if(r === 'l'){ streak = 0; lost = true; } });
  const wild = run.mode === 'wilds';
  const merged = ids.map(id=> num((patches[id] || {}).merged)), over = str(run.over, 12), done = over === 'fell' || over === 'cleared';
  return {id: String(run.id), mode: wild ? 'wilds' : null, day: num(run.day), at: num(run.updatedAt), leader: str(run.leader), twist: str(run.twist), over,
    finished: done ? 1 : 0, cleared: over === 'cleared' ? 1 : 0, wins: num(run.wins), losses: num(run.losses), draws: num(run.draws), hearts: wild ? 0 : num(run.hearts),
    bossWon: (isObj(run.boss) && run.boss.won) || (wild && num(run.bosses)) ? 1 : 0, goals: isObj(run.boss) && Array.isArray(run.boss.met) ? run.boss.met.length : 0, missions: num(run.mdone),
    artefacts: Array.isArray(run.relics) ? run.relics.length : 0, merges: merged.reduce((a, b)=> a + b, 0), mergeMax: Math.max(0, ...merged),
    army: ids.reduce((a, id)=> a + num(army[id]), 0), commons: defs && ids.length && ids.every(id=> defs[id] && Bud().rankOf(defs[id].rarity) <= 1) ? 1 : 0,
    streak: best, opening: wild ? 0 : opening};
}
function runXp(rec){ const X = D.xp, parts = {finish: rec.finished ? X.finish : 0, wins: num(rec.wins) * X.win, goals: num(rec.goals) * X.goal, missions: num(rec.missions) * X.mission, clear: rec.cleared ? X.clear : 0};
  const base = Object.keys(parts).reduce((a, k)=> a + parts[k], 0), mult = rec.fresh ? X.freshMult : 1; return {parts, base, mult, total: base * mult}; }
const inRange = (v, r)=> v >= (r[0] == null ? -Infinity : r[0]) && v <= (r[1] == null ? Infinity : r[1]);
const runMeets = (spec, rec)=> !!rec && Object.keys(spec).every(k=> inRange(num(rec[k]), spec[k]));
const DERIVED = {leaders: p=> leadersOpen(p).length, bundles: p=> bundlesOpen(p).length, twists: p=> p.twists.length,
  clearLeaders: p=> Object.keys(p.leaders).filter(id=> p.leaders[id].clears > 0).length};
function have(rule, p, ctx){ return rule.ledger ? num(((ctx || {}).ledger || {})[rule.ledger]) : own(DERIVED, rule.n) ? DERIVED[rule.n](p) : num(p.n[rule.n]); }
function meets(rule, p, rec, ctx){
  if(!rule) return true;
  if(rule.run) return runMeets(rule.run, rec);
  if(rule.mastery){ const m = isObj(ctx && ctx.mastery) ? ctx.mastery : {}, want = Bud().rankOf(rule.mastery); return Object.keys(m).some(id=> Bud().rankOf(m[id]) >= want); }
  return have(rule, p, ctx) >= rule.at;
}
const leadersOpen = p=> D.leaders.filter(l=> meets(l.task, p)).map(l=> l.id);
const bundlesOpen = p=> D.bundles.filter(b=> meets(b.task, p)).map(b=> b.id);
function leaderRoster(p){ return D.leaders.map(l=> ({id: l.id, unlocked: meets(l.task, p), task: l.task, have: l.task ? have(l.task, p) : 0, need: l.task ? l.task.at : 0})); }
function lockedCards(p){ const open = bundlesOpen(p); return D.bundles.filter(b=> !open.includes(b.id)).reduce((a, b)=> a.concat(b.cards), []).sort(); }
function filterPool(ids, locked){ const L = new Set(Array.isArray(locked) ? locked : []); return (ids || []).filter(id=> !L.has(id)); }
function unlockedFor(p, pool){ const out = {}, open = leadersOpen(p), locked = lockedCards(p);
  if(open.length < D.leaders.length) out.leaders = open.slice().sort();
  if(locked.length) out.cards = uniq(filterPool(pool, locked)).sort();
  return out; }
function bundlesView(p){ return D.bundles.map(b=> ({id: b.id, unlocked: meets(b.task, p), cards: b.cards.slice(), task: b.task, have: have(b.task, p), need: b.task.at})); }
function achievementsView(p, ctx){ return D.achievements.map(a=>{ const r = a.rule, counted = !!(r.n || r.ledger);
  return {id: a.id, icon: a.icon, name: a.name, desc: a.desc, tier: a.tier, item: a.item || null, done: own(p.ach, a.id), have: counted ? Math.min(r.at, have(r, p, ctx)) : own(p.ach, a.id) ? 1 : 0, need: counted ? r.at : 1}; }); }
function monthOf(day){ const d = new Date(num(day) * 864e5); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); }
function tasksOf(key){ const [y, mo] = key.split('-').map(Number), a = D.tree.tasks, k = 2 * D.tree.branches.length, at = ((y * 12 + mo - 1) * k) % a.length;
  return Array.from({length: k}, (_, i)=> a[(at + i) % a.length]); }
function monthDef(key){ const M = D.tree.months; return M[key] || M[Object.keys(M).filter(k=> k.slice(4) === key.slice(4)).sort().pop()] || {}; }
const nodeIds = key=> D.tree.trunk.map((t, i)=> 'trunk' + (i + 1)).concat(tasksOf(key).map(t=> 'task:' + t.id), ['crown']);
function treeAfter(p, rec, day){
  const T = D.tree, key = monthOf(day), out = {xp: 0, nodes: [], items: []};
  if(p.month && p.month.key > key) return out;
  if(!p.month || p.month.key !== key) p.month = {key, marks: 0, t: {}, d: {}, nodes: []};
  const m = p.month, tasks = tasksOf(key), items = monthDef(key).items || {};
  m.marks += num(rec.wins) * T.marks.win + (rec.finished ? T.marks.finish : 0);
  tasks.forEach(t=>{ const r = t.rule;
    if(r.sum) m.t[t.id] = num(m.t[t.id]) + num(rec[r.sum]);
    else if(r.runs) m.t[t.id] = num(m.t[t.id]) + (runMeets(r.runs, rec) ? 1 : 0);
    else if(r.distinct && rec.finished && str(rec[r.distinct])){ m.d[r.distinct] = uniq((m.d[r.distinct] || []).concat([rec[r.distinct]])); m.t[t.id] = m.d[r.distinct].length; } });
  const done = id=> m.nodes.includes(id), finish = (id, xp, item)=>{ m.nodes.push(id); out.nodes.push(id); out.xp += xp; if(item && items[item]){ out.items.push(items[item]); p.treeItems = uniq(p.treeItems.concat([items[item]])); } };
  T.trunk.forEach((n, i)=>{ if(!done('trunk' + (i + 1)) && m.marks >= n.at) finish('trunk' + (i + 1), n.xp, n.item); });
  tasks.forEach((t, i)=>{ const b = T.branches[Math.floor(i / 2)]; if(!done('task:' + t.id) && done('trunk' + b.opens) && num(m.t[t.id]) >= t.rule.n) finish('task:' + t.id, T.taskXp); });
  if(!done('crown') && done('trunk' + T.crown.trunk) && tasks.filter(t=> done('task:' + t.id)).length >= T.crown.tasks) finish('crown', T.crown.xp, 'crown');
  return out;
}
function treeView(p, day){ const key = monthOf(day), T = D.tree, m = p.month && p.month.key === key ? p.month : {marks: 0, t: {}, nodes: []}, M = monthDef(key);
  return {key, theme: M.theme || null, marks: m.marks, items: Object.assign({}, M.items || {}),
    trunk: T.trunk.map((n, i)=> ({id: 'trunk' + (i + 1), at: n.at, xp: n.xp, item: n.item ? (M.items || {})[n.item] || null : null, done: m.nodes.includes('trunk' + (i + 1))})),
    tasks: tasksOf(key).map((t, i)=> ({id: t.id, name: t.name, desc: t.desc, branch: Math.floor(i / 2), open: m.nodes.includes('trunk' + T.branches[Math.floor(i / 2)].opens),
      have: Math.min(t.rule.n, num(m.t[t.id])), need: t.rule.n, done: m.nodes.includes('task:' + t.id)})),
    crown: {item: (M.items || {}).crown || null, done: m.nodes.includes('crown')}}; }
const questsOf = day=> [0, 1, 2].map(i=> D.quests[(((day | 0) * 4 + i) % D.quests.length + D.quests.length) % D.quests.length]);
const questId = (day, id)=> (day | 0) + ':' + id;
function questDay(p, day){ const q = p.q; if(q && q.day >= day && q.day < day + 2) return q;
  if(q) questsOf(q.day).forEach(x=>{ const id = questId(q.day, x.id); if(num(q.n[x.k]) >= x.n && !q.paid.includes(id) && !q.owed.includes(id)) q.owed.push(id); });
  p.q = {day, n: {}, paid: q ? q.paid.slice(-QUEST_KEEP) : [], owed: q ? q.owed.slice(-QUEST_KEEP) : []}; return p.q; }
function questAdd(p, day, add){ const q = questDay(p, day), met = questsView(p, day).filter(x=> x.done).map(x=> x.key); Object.keys(add || {}).forEach(k=>{ if(num(add[k])) q.n[k] = num(q.n[k]) + num(add[k]); });
  return questsView(p, day).filter(x=> x.done && !met.includes(x.key)); }
function questsView(p, day){ const q = questDay(p, day), row = (d, x, old)=>{ const key = questId(d, x.id), have = old ? x.n : Math.min(x.n, num(q.n[x.k])); return {key, id: x.id, n: x.n, have, xp: x.xp, done: have >= x.n, paid: q.paid.includes(key), old}; };
  return questsOf(q.day).map(x=> row(q.day, x, false)).concat(q.owed.filter(id=> !q.paid.includes(id)).map(id=>{ const [d, k] = id.split(':'), x = D.quests.find(y=> y.id === k); return x ? row(Number(d), x, true) : null; }).filter(Boolean)); }
function questClaim(p, day, key){ const x = questsView(p, day).find(y=> y.key === key); if(!x || !x.done || x.paid) return null; p.q.paid.push(key); p.q.owed = p.q.owed.filter(id=> id !== key); return addXp(p, x.xp); }
const QUEST_KEEP = 30, QKEY = /^\d{1,6}:[a-z0-9-]{1,30}$/;
function cleanQuests(q){ if(!isObj(q) || !Number.isFinite(q.day)) return null; const n = {}, ids = a=> uniq(strs(a, 60).filter(x=> QKEY.test(x))); D.quests.forEach(x=>{ if(isObj(q.n) && num(q.n[x.k])) n[x.k] = num(q.n[x.k]); }); return {day: num(q.day), n, paid: ids(q.paid), owed: ids(q.owed)}; }
function mergeQuests(a, b){ if(!a || !b) return a || b; const [x, y] = a.day >= b.day ? [a, b] : [b, a]; if(y.day < x.day) questDay({q: y}, x.day); const z = {day: x.day, n: Object.assign({}, x.n), paid: uniq(x.paid.concat(y.paid)), owed: []};
  if(y.day === x.day) Object.keys(y.n).forEach(k=> z.n[k] = Math.max(num(z.n[k]), y.n[k])); z.owed = uniq(x.owed.concat(y.owed)).filter(id=> !z.paid.includes(id)); return z; }
function newProgress(){ const n = {}; N_KEYS.forEach(k=> n[k] = 0); return {v: 1, xp: 0, n, freshDay: -1, leaders: {}, twists: [], ach: {}, hist: [], done: [], month: null, treeItems: [], q: null}; }
const ID = /^[a-z0-9-]{1,60}$/;
function cleanRec(r){ if(!isObj(r) || !str(r.id, 120)) return null; const o = {id: r.id, mode: r.mode === 'wilds' ? 'wilds' : null, leader: ID.test(r.leader) ? r.leader : null, twist: str(r.twist), over: str(r.over, 12)}; REC_NUM.forEach(k=> o[k] = num(r[k])); return o; }
function normProgress(o){
  const z = newProgress(); if(!isObj(o)) return z;
  z.xp = num(o.xp); N_KEYS.forEach(k=> z.n[k] = num(o.n && o.n[k])); z.freshDay = Number.isFinite(o.freshDay) ? Math.max(-1, Math.floor(o.freshDay)) : -1;
  Object.keys(isObj(o.leaders) ? o.leaders : {}).forEach(id=>{ const e = o.leaders[id]; if(ID.test(id) && isObj(e)) z.leaders[id] = {runs: num(e.runs), clears: num(e.clears), best: num(e.best)}; });
  z.twists = uniq(strs(o.twists, 50)); z.treeItems = uniq(strs(o.treeItems, 400)); z.done = strs(o.done, DONE_KEEP);
  Object.keys(isObj(o.ach) ? o.ach : {}).forEach(id=>{ if(D.achievements.some(a=> a.id === id)) z.ach[id] = num(o.ach[id]) || 1; });
  z.hist = (Array.isArray(o.hist) ? o.hist : []).map(cleanRec).filter(Boolean).slice(0, D.history.keep);
  z.q = cleanQuests(o.q);
  const m = o.month; if(isObj(m) && /^\d{4}-\d{2}$/.test(m.key)){ const t = {}, d = {};
    const known = tasksOf(m.key).map(x=> x.id); Object.keys(isObj(m.t) ? m.t : {}).forEach(k=>{ if(known.includes(k)) t[k] = num(m.t[k]); });
    ['leader', 'twist'].forEach(k=>{ if(isObj(m.d) && Array.isArray(m.d[k])) d[k] = uniq(strs(m.d[k], 50)); });
    z.month = {key: m.key, marks: num(m.marks), t, d, nodes: uniq(strs(m.nodes, 40)).filter(id=> nodeIds(m.key).includes(id))}; }
  return z;
}
function parse(x){ let o = null; try{ o = typeof x === 'string' ? JSON.parse(x) : x; }catch(e){} return normProgress(o); }
function apply(p, rec, ctx){
  ctx = ctx || {}; rec = cleanRec(rec); if(!rec || p.done.includes(rec.id)) return null;
  const day = Number.isFinite(ctx.day) ? Math.floor(ctx.day) : rec.day, L0 = levelOf(p.xp).level, before = {leaders: leadersOpen(p), bundles: bundlesOpen(p)};
  rec.fresh = rec.finished && day > p.freshDay ? 1 : 0; if(rec.fresh) p.freshDay = day;
  const n = p.n, run = runXp(rec), out = {xp: run.total, run, fresh: !!rec.fresh, levelFrom: L0, items: [], ach: [], leaders: [], bundles: [], nodes: []};
  n.runs++; n.finished += rec.finished; n.left += rec.finished ? 0 : 1; n.wins += rec.wins; n.clears += rec.cleared; n.goals += rec.goals; n.missions += rec.missions; n.fresh += rec.fresh;
  if(!rec.mode) n.bestWins = Math.max(n.bestWins, rec.wins);
  if(rec.leader){ const L = own(p.leaders, rec.leader) ? p.leaders[rec.leader] : (p.leaders[rec.leader] = {runs: 0, clears: 0, best: 0}); L.runs += rec.finished; L.clears += rec.cleared; if(!rec.mode) L.best = Math.max(L.best, rec.wins); }
  if(rec.finished && rec.twist && !p.twists.includes(rec.twist)) p.twists.push(rec.twist);
  const t = treeAfter(p, rec, day); out.xp += t.xp; out.nodes = t.nodes; out.items.push(...t.items);
  D.achievements.forEach(a=>{ if(own(p.ach, a.id) || !meets(a.rule, p, rec, ctx)) return; p.ach[a.id] = rec.at || 1; out.ach.push(a.id); out.xp += D.xp.medal[a.tier]; if(a.item) out.items.push(a.item); });
  p.xp += out.xp; out.levelTo = levelOf(p.xp).level;
  for(let L = L0 + 1; L <= out.levelTo; L++) if(LEVEL_ITEM[L]) out.items.push(LEVEL_ITEM[L]);
  out.leaders = leadersOpen(p).filter(id=> !before.leaders.includes(id)); out.bundles = bundlesOpen(p).filter(id=> !before.bundles.includes(id));
  p.hist = [Object.assign({}, rec, {xp: out.xp})].concat(p.hist).slice(0, D.history.keep); p.done = [rec.id].concat(p.done).slice(0, DONE_KEEP);
  return out;
}
function addXp(p, xp){ const L0 = levelOf(p.xp).level, add = num(xp), items = []; p.xp += add; const L1 = levelOf(p.xp).level;
  for(let L = L0 + 1; L <= L1; L++) if(LEVEL_ITEM[L]) items.push(LEVEL_ITEM[L]);
  return {xp: add, levelFrom: L0, levelTo: L1, items}; }
function itemsEarned(p){ const L = levelOf(p.xp).level, out = [];
  for(let k = 2; k <= L; k++) if(LEVEL_ITEM[k]) out.push(LEVEL_ITEM[k]);
  D.achievements.forEach(a=>{ if(a.item && own(p.ach, a.id)) out.push(a.item); });
  return uniq(out.concat(p.treeItems.filter(id=> D.items.some(it=> it.id === id)))); }
function catchUp(p, meta){ const m = isObj(meta) && isObj(meta.n) ? meta.n : {}; p.n.runs = Math.max(p.n.runs, num(m.runs)); p.n.finished = Math.max(p.n.finished, num(m.runs)); p.n.clears = Math.max(p.n.clears, num(m.clears)); return p; }
function mergeProgress(a, b){
  const A = parse(a), B = parse(b), z = newProgress(), u = (x, y)=> uniq(x.concat(y));
  z.xp = Math.max(A.xp, B.xp); N_KEYS.forEach(k=> z.n[k] = Math.max(A.n[k], B.n[k])); z.freshDay = Math.max(A.freshDay, B.freshDay);
  u(Object.keys(A.leaders), Object.keys(B.leaders)).forEach(id=>{ const x = own(A.leaders, id) ? A.leaders[id] : {}, y = own(B.leaders, id) ? B.leaders[id] : {}; z.leaders[id] = {runs: Math.max(num(x.runs), num(y.runs)), clears: Math.max(num(x.clears), num(y.clears)), best: Math.max(num(x.best), num(y.best))}; });
  z.twists = u(A.twists, B.twists); z.treeItems = u(A.treeItems, B.treeItems); z.done = u(A.done, B.done).slice(0, DONE_KEEP);
  u(Object.keys(A.ach), Object.keys(B.ach)).forEach(id=> z.ach[id] = Math.min(A.ach[id] || Infinity, B.ach[id] || Infinity));
  const seen = new Set(); z.hist = A.hist.concat(B.hist).sort((x, y)=> y.at - x.at).filter(r=> !seen.has(r.id) && seen.add(r.id)).slice(0, D.history.keep);
  const ma = A.month, mb = B.month;
  if(ma && mb && ma.key === mb.key){ const t = {}, d = {}; u(Object.keys(ma.t), Object.keys(mb.t)).forEach(k=> t[k] = Math.max(num(ma.t[k]), num(mb.t[k])));
    u(Object.keys(ma.d), Object.keys(mb.d)).forEach(k=> d[k] = u(ma.d[k] || [], mb.d[k] || []));
    z.month = {key: ma.key, marks: Math.max(ma.marks, mb.marks), t, d, nodes: u(ma.nodes, mb.nodes)}; }
  else z.month = !ma || (mb && mb.key > ma.key) ? mb : ma;
  z.q = mergeQuests(A.q, B.q);
  return JSON.stringify(z);
}
const api = {KEY, DATA: D, needOf, levelOf, recordOf, runXp, meets, leaderRoster, lockedCards, filterPool, unlockedFor, bundlesView, achievementsView,
  monthOf, tasksOf, treeView, newProgress, normProgress, parse, apply, addXp, questsOf, questAdd, questsView, questClaim, itemsEarned, catchUp, mergeProgress, merge: {[KEY]: mergeProgress}};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodExProgress = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
(function(root){
'use strict';
function Gh(){ return root && root.BramblewoodGhosts || (typeof require === 'function' ? require('./bramblewood-ghosts.js') : null); }
function Bud(){ return root && root.BramblewoodBudget || (typeof require === 'function' ? require('./bramblewood-budget.js') : null); }
function Tax(){ return root && root.BramblewoodTaxonomy || (typeof require === 'function' ? require('./bramblewood-taxonomy.js') : null); }
function Deliv(){ return (root && root.__SKILL_DELIVERY__) || (typeof __SKILL_DELIVERY__ !== 'undefined' && __SKILL_DELIVERY__) || (typeof require === 'function' ? require('./canonical/skill-delivery.json') : {delivery: {}, swing: []}); }
const DC = {FLY_MIN: 2, EARLY_WAIT: 1, EARLY_SHARE: 0.5, LEVEL_GAP: 3, POWER_DRIFT: 3, TRIES: 1500, OUT_GIVEUP: 6, FIX_IDS: 6};
const CHECKS = ['caps', 'flying', 'slow', 'level'];
const on = v=> v != null && v !== false && v !== 0 && v !== '' && !(Number(v) < 0);
let FLY_KEYS = null;
function hitsFlyers(d){
  if(!FLY_KEYS){ const sd = Deliv(); FLY_KEYS = new Set(['flying', 'mach', 'reach', 'antiAir', 'antiAirOnly'].concat(sd.swing || [], Object.keys(sd.delivery || {}).filter(k=> sd.delivery[k] === 'ranged' && k.indexOf(':') < 0))); }
  const e = (d && d.effects) || {}; for(const k in e) if(FLY_KEYS.has(k) && on(e[k])) return true; return false;
}
const flies = d=>{ const e = (d && d.effects) || {}; return on(e.flying) || on(e.mach); };
function idsOf(pool){ return !pool ? [] : Array.isArray(pool) ? pool : pool instanceof Set ? [...pool] : Object.keys(pool).filter(k=> pool[k] > 0); }
function skipSet(skip){ const s = new Set(); (skip instanceof Set ? [...skip] : skip || []).forEach(x=> s.add(typeof x === 'string' ? x : x && (x.out + '>' + x.in))); return s; }
const eligibleOf = ctx=>{ if(typeof ctx.eligible !== 'function') throw new Error('BramblewoodDeckCheck: ctx.eligible (the app\'s swapEligibleDef) is required'); return ctx.eligible; };
const S_CACHE = new WeakMap();
function strengthFn(ctx){
  const f = ctx.strength; if(!f) return null; let m = S_CACHE.get(f); if(!m){ m = new WeakMap(); S_CACHE.set(f, m); }
  return d=>{ let v = m.get(d); if(v === undefined){ v = +f(d) || 0; m.set(d, v); } return v; };
}
function tally(deck, ctx){
  const defs = ctx.defs, t = {n: 0, fly: 0, early: 0, wait: 0, lvl: 0, ids: [], lv: new Map(), low: [], lowN: 0, floor: -Infinity};
  Object.keys(deck || {}).forEach(id=>{ const k = deck[id] | 0, d = defs[id]; if(k <= 0 || !d) return; t.ids.push(id); t.n += k;
    if(hitsFlyers(d)) t.fly += k; const w = +d.wait || 0; if(w <= DC.EARLY_WAIT) t.early += k; t.wait += w * k;
    if(ctx.levelOf){ const L = +ctx.levelOf(id) || 0; t.lv.set(id, L); t.lvl += L * k; } });
  if(ctx.levelOf && t.n){ t.floor = t.lvl / t.n - DC.LEVEL_GAP; t.ids.forEach(id=>{ if(t.lv.get(id) <= t.floor){ t.low.push(id); t.lowN += deck[id] | 0; } }); }
  return t;
}
function checks(deck, pool, ctx){
  deck = deck || {}; const defs = ctx.defs, t = tally(deck, ctx), S = strengthFn(ctx), ok = eligibleOf(ctx);
  const leaders = ctx.leaderId ? [ctx.leaderId] : [], B = Bud();
  const room = id=> !ctx.copyLimit || (deck[id] | 0) < ctx.copyLimit(id);
  const fixes = test=> idsOf(pool).filter(id=> id !== ctx.leaderId && ok(defs[id]) && room(id) && test(defs[id]))
    .sort((a, b)=> (S ? S(defs[b]) - S(defs[a]) : 0) || (a < b ? -1 : 1)).slice(0, DC.FIX_IDS);
  const over = B && B.deckRankOver ? B.deckRankOver(deck, defs, leaders) : [];
  const copies = ctx.copyLimit ? t.ids.filter(id=> deck[id] > ctx.copyLimit(id)).map(id=> ({id, n: deck[id], cap: ctx.copyLimit(id)})) : [];
  const foeFly = ctx.foe ? Object.keys(ctx.foe).reduce((s, id)=> s + (flies(defs[id]) ? (ctx.foe[id] | 0) : 0), 0) : null;
  const want = Math.ceil(t.n * DC.EARLY_SHARE), low = t.low;
  return [
    {key: 'caps', ok: !over.length && !copies.length, over, copies, fixIds: copies.map(c=> c.id)},
    {key: 'flying', ok: t.fly >= DC.FLY_MIN, have: t.fly, want: DC.FLY_MIN, foeFlyers: foeFly, fixIds: t.fly >= DC.FLY_MIN ? [] : fixes(hitsFlyers)},
    {key: 'slow', ok: t.early >= want, have: t.early, want, meanWait: t.n ? Math.round(t.wait / t.n * 100) / 100 : 0, fixIds: t.early >= want ? [] : fixes(d=> (+d.wait || 0) <= DC.EARLY_WAIT)},
    {key: 'level', ok: !low.length, ids: low, meanLevel: ctx.levelOf && t.n ? Math.round(t.lvl / t.n * 10) / 10 : null, fixIds: low, skipped: !ctx.levelOf},
  ];
}
function suggest(deck, pool, ctx, skip){
  deck = deck || {}; const defs = ctx.defs, seen = skipSet(skip), S = strengthFn(ctx), ok = eligibleOf(ctx), t = tally(deck, ctx);
  const lead = ctx.leaderId && defs[ctx.leaderId], Tx = Tax(), share = d=> !!(lead && d && (Tx && Tx.shares ? Tx.shares(d, lead) : (d.archetypes || []).some(a=> (lead.archetypes || []).includes(a))));
  const outs = t.ids.filter(id=> id !== ctx.leaderId && ok(defs[id]) && (!ctx.only || id === ctx.only));
  if(!outs.length) return {none: true, reason: 'none-better', tried: 0};
  const wOf = id=> +defs[id].wait || 0, bOf = ctx.costBracket ? id=> ctx.costBracket(defs[id]) : ()=> 0, sOf = id=> S ? S(defs[id]) : 0;
  const maxWait = Math.max(...outs.map(wOf)), maxB = Math.max(...outs.map(bOf)), minS = Math.min(...outs.map(sOf));
  const ins = [...new Set(idsOf(pool))].filter(id=> id !== ctx.leaderId && defs[id] && ok(defs[id]) && (!ctx.copyLimit || (deck[id] | 0) < ctx.copyLimit(id)) && wOf(id) <= maxWait && bOf(id) <= maxB && (!S || sOf(id) > minS));
  const want = Math.ceil(t.n * DC.EARLY_SHARE), before = {flying: t.fly >= DC.FLY_MIN, slow: t.early >= want, level: !t.lowN};
  const fx = new Map(), feat = id=>{ let f = fx.get(id); if(!f){ const d = defs[id]; f = {fly: hitsFlyers(d) ? 1 : 0, w: wOf(id), b: bOf(id), lead: share(d) ? 1 : 0, s: sOf(id), low: ctx.levelOf && (+ctx.levelOf(id) || 0) <= t.floor ? 1 : 0}; fx.set(id, f); } return f; };
  const KEYS = ['flying', 'slow', 'level'], pairs = [];
  outs.forEach(o=>{ const fo = feat(o); ins.forEach(i=>{ if(i === o) return; const fi = feat(i); if(fi.w > fo.w || fi.b > fo.b || (S && !(fi.s > fo.s))) return;
    const after = [t.fly - fo.fly + fi.fly >= DC.FLY_MIN, t.early - (fo.w <= DC.EARLY_WAIT) + (fi.w <= DC.EARLY_WAIT) >= want, t.lowN - fo.low + fi.low <= 0];
    let weak = 0; KEYS.forEach((k, j)=>{ if(after[j] !== before[k]) weak += after[j] ? 1 : -1; });
    pairs.push({out: o, in: i, after, weak, wait: fo.w - fi.w, lead: fi.lead - fo.lead, gain: fi.s - fo.s}); }); });
  pairs.sort((a, b)=> b.weak - a.weak || b.wait - a.wait || b.lead - a.lead || b.gain - a.gain || (a.out < b.out ? -1 : a.out > b.out ? 1 : a.in < b.in ? -1 : 1));
  const G = Gh(), dp = ctx.deckPower || (G && G.deckPower), p0 = dp ? dp(defs, deck) : 0, refused = new Map();
  let tries = 0, better = 0, shown = 0, capped = false;
  for(const p of pairs){
    const key = p.out + '>' + p.in; if(seen.has(key)){ shown++; continue; }
    const rk = p.out + '|' + (defs[p.in].rarity || 'common'); if((refused.get(rk) || 0) >= DC.OUT_GIVEUP) continue;
    if(++tries > DC.TRIES){ capped = true; break; }
    if(!ctx.swapClearlyBetter(defs[p.in], defs[p.out])) continue; better++;
    if(!ctx.swapOutAllowed(p.out, p.in)){ refused.set(rk, (refused.get(rk) || 0) + 1); continue; }
    const next = apply(deck, p), p1 = dp ? dp(defs, next) : 0; if(Math.abs(p1 - p0) > DC.POWER_DRIFT) continue;
    const t1 = tally(next, ctx), r2 = x=> Math.round(x * 100) / 100;
    const fixes = KEYS.filter((k, j)=> !before[k] && p.after[j]), opens = KEYS.filter((k, j)=> before[k] && !p.after[j]);
    const reason = fixes.length ? 'fix-' + fixes[0] : p.wait > 0 ? 'faster' : p.lead > 0 ? 'leader' : 'stronger';
    return {out: p.out, in: p.in, key, reason, fixes, opens, numbers: {
      strength: [r2(sOf(p.out)), r2(sOf(p.in))], wait: [+defs[p.out].wait || 0, +defs[p.in].wait || 0], power: [r2(p0), r2(p1)],
      meanWait: [t.n ? r2(t.wait / t.n) : 0, t1.n ? r2(t1.wait / t1.n) : 0], level: ctx.levelOf ? [+ctx.levelOf(p.out) || 0, +ctx.levelOf(p.in) || 0] : null}};
  }
  return {none: true, reason: shown || capped ? 'none-left' : better ? 'none-allowed' : 'none-better', tried: Math.min(tries, DC.TRIES), capped};
}
function apply(deck, s){ const d = Object.assign({}, deck); if(!s || s.none) return d; d[s.out] = (d[s.out] | 0) - 1; if(d[s.out] <= 0) delete d[s.out]; d[s.in] = (d[s.in] | 0) + 1; return d; }
function revert(deck, s){ return s && !s.none ? apply(deck, {out: s.in, in: s.out}) : Object.assign({}, deck); }
const api = {DC, CHECKS, hitsFlyers, checks, suggest, apply, revert};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodDeckCheck = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
(function(root){
'use strict';
if(typeof document === 'undefined') return;
const S = root.StoryUI = root.StoryUI || {};
const G = ()=> (typeof gsap !== 'undefined' ? gsap : null);
const LV = ['none', 'low', 'med', 'high'];
function rm(){ try{ if(typeof reducedMotion === 'function') return !!reducedMotion(); return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; } }
function level(){ if(S.forceLevel) return S.forceLevel; try{ if(typeof fxLevel === 'function') return fxLevel(); }catch(e){} return 'high'; }
function at(l){ return !rm() && LV.indexOf(level()) >= LV.indexOf(l); }
function inFight(){ try{ return typeof matchState !== 'undefined' && !!matchState && !matchState.over; }catch(e){ return false; } }
function speedMul(){ try{ if(typeof dialogueSpeedMul === 'function') return dialogueSpeedMul() || 1; }catch(e){} return 1; }
const call = fn=>{ try{ fn && fn(); }catch(e){} };
function sound(name, ...a){ try{ if(typeof SoundKit !== 'undefined' && SoundKit && typeof SoundKit[name] === 'function') SoundKit[name](...a); }catch(e){} }
const esc = s=> String(s == null ? '' : s).replace(/[&<>"]/g, c=> ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const PEOPLE = {shieldback:'legion', swiftpaw:'legion', silverstream:'river', otternarian:'river', aurelia:'sun', vesper:'tribes', whisper:'void',
  traveller:'road', mouse:'road', peddler:'ember', mole:'folk', hedgehog:'folk', heron:'river', beetle:'moss', frog:'moss', golem:'stone'};
const VOICE = {legion:'legion', river:'legion', sun:'tribes', tribes:'tribes', void:'tribes', road:'road', ember:'folk', folk:'folk', moss:'folk', stone:'deep', beast:'beast'};
const VOICE_OF = {beetle:'hive', golem:'deep'};
function peopleOf(who, sp){
  if(sp && sp.people && VOICE[sp.people]) return sp.people;
  const k = String(who || ''); if(PEOPLE[k]) return PEOPLE[k];
  let d = null; try{ d = sp && sp.card && typeof getCardDefs === 'function' ? getCardDefs()[sp.card] : null; }catch(e){}
  if(!d) return 'folk';
  const a = (d.archetypes || []).concat(d.tags || []), s = (d.species || []).join(' ');
  if(d.faction === 'hummingbirds' || a.includes('Hummingbird')) return 'tribes';
  if(d.faction === 'base' || a.includes('Otter')) return 'legion';
  if(/Rodent/.test(s)) return 'road';
  if(/Canid|Felid|Feline|Ursid|Hyaenid|Reptile|Dragon|Arachnid/.test(s)) return 'beast';
  if(/Insect|Myriapod|Amphibian/.test(s)) return 'moss';
  if(/Fish|Cetacean|Mollusc|Cnidarian|Crustacean|Echinoderm|Pinniped/.test(s)) return 'river';
  if(/Elemental|Structure/.test(s)) return 'stone';
  return 'folk';
}
const TOK = {legion:'#7b2f22', river:'#2b5e7e', sun:'#a0541a', tribes:'#9d1f40', void:'#4b2c6f', road:'#3f4a7b', ember:'#9b4511', folk:'#6b4a2c',
  moss:'#3f6a2f', stone:'#55585f', beast:'#5d3a1d', 'plate-ink':'#fff8e6', shade:'rgba(0,0,0,.3)', 'whisper-ink':'#6e5c4a', bar:'#0b0805',
  'bar-edge':'rgba(224,184,90,.7)', 'bar-edge-boss':'rgba(214,52,44,.9)', vig:'rgba(24,13,4,.38)', 'vig-boss':'rgba(72,8,6,.44)', 'vig-sad':'rgba(14,26,46,.42)',
  ff:'#fbffc4', 'ff-glow':'rgba(226,255,120,.6)', spark:'#ffb24e', 'spark-glow':'rgba(255,128,32,.6)', rain:'rgba(210,226,255,.5)', 'stg-night':'#1d140c', 'stg-gold':'#f0d690', 'stg-wood':'#6b4421', 'stg-ink':'#2b2117', 'stg-ink-2':'#5a4630', 'stg-ink-wash':'rgba(43,33,23,.08)', 'stg-ink-wash-2':'rgba(43,33,23,.15)'};
const TOK_DARK = {vig:'rgba(0,0,0,.46)', 'vig-sad':'rgba(4,12,30,.5)'};
const decl = o=> Object.keys(o).map(k=> `--sty-${k}:${o[k]};`).join(' ');
const CSS = () => `
:root{${decl(TOK)}}
@media (prefers-color-scheme: dark){ :root:not([data-theme="light"]){${decl(TOK_DARK)}} }
:root[data-theme="dark"]{${decl(TOK_DARK)}}
/* a line on the stage: the speaker's side, a nameplate in its people's colour, a ringed portrait standing a little proud of the bubble */
.sty-line{position:relative; --sty-c:var(--sty-folk);}
.dlg-line.sty-line.sty-l{transform-origin:0 50%;} .dlg-line.sty-line.sty-r{transform-origin:100% 50%;}
.dlg-line.sty-line .dlg-portrait{box-shadow:0 0 0 2px var(--sty-plate-ink), 0 0 0 4px var(--sty-c), 0 5px 10px var(--sty-shade); margin-top:-7px; transition:scale .3s ease;}
.sty-line .dlg-body{position:relative; flex:1 1 auto; padding-right:10px;}
.sty-line .dlg-name{display:inline-block; opacity:1; background:var(--sty-c); color:var(--sty-plate-ink); padding:1px 8px 0; margin:0 0 3px; border-radius:7px 7px 7px 2px;
  font-family:'Baloo 2',system-ui,sans-serif; font-size:10.5px; font-weight:800; line-height:1.55; letter-spacing:.06em; box-shadow:0 1px 0 var(--sty-shade);}
/* the other side answers from the right, in a bubble that hugs its words (text still reads left to right) */
.dlg-line.sty-line.sty-r:not(.dlg-mine){flex-direction:row-reverse; text-align:right; border-bottom-left-radius:14px; border-bottom-right-radius:4px; width:auto; max-width:94%; margin-left:auto;}
.sty-line.sty-r .dlg-text{text-align:left;}
.sty-line.sty-r .dlg-body{padding-right:0; padding-left:10px;}
/* the two speakers stand on a diagonal: the left one's portrait pokes up at the top left, the right one's down at the bottom right (clear of the dock's hide button) */
.dlg-line.sty-line.sty-r .dlg-portrait{align-self:flex-end; margin-top:0; margin-bottom:-9px;}
.sty-line.sty-r .dlg-name{border-radius:7px 7px 2px 7px;}
.sty-line.sty-r .dlg-replies{justify-content:flex-end;}
.dlg-line.sty-lit:not(.dlg-to-you){box-shadow:0 0 0 2px color-mix(in srgb, var(--sty-c) 50%, transparent), 0 10px 24px var(--sty-shade);}
.dlg-line.sty-dim{opacity:.56; scale:.97; transition:opacity .35s ease, scale .35s ease;}
.sty-still .dlg-line, .sty-still .dlg-portrait{transition:none !important;}
/* the other party, when their own line has left the dock (a phone shows one line), at their own corner of the diagonal */
.sty-listen{position:absolute; width:24px; height:24px; border-radius:50%; overflow:hidden; opacity:.6; pointer-events:none; background:var(--sty-plate-ink);
  box-shadow:0 0 0 2px var(--sty-plate-ink), 0 0 0 3.5px var(--sty-lc, var(--sty-folk));}
.sty-l .sty-listen{right:14px; bottom:-11px;} .sty-r .sty-listen{left:14px; top:-11px;}
.sty-listen .dlg-portrait{width:100% !important; height:100% !important; margin:0 !important; box-shadow:none !important; font-size:14px; transition:none;}
/* typing: every letter is there from the start (the box never grows), each fades in at its own delay */
/* 2026-11-13 (package PERF5): a letter holds at .999 until the line is done (is-done: 1): a letter's opacity reaching 1 dropped its paint layer, a layout pass
   each frame while a line typed (28 layouts in 1.5 s vs 8-10 for the old dock); now one at the end */
.sty-tw i{font-style:inherit; animation:styCh .13s linear var(--d, 0ms) both;}
.sty-tw.is-done i, .sty-tw.is-done .sty-em{animation:none;}
@keyframes styCh{from{opacity:0;} to{opacity:.999;}}
.sty-em{font-style:inherit; font-weight:800; color:var(--sty-c);}
.sty-em.is-pop{display:inline-block; animation:styEmPop .42s cubic-bezier(.3,1.7,.5,1) var(--d, 0ms) backwards;}
@keyframes styEmPop{from{transform:scale(1.4) translateY(-2px);}}
/* tap to go on: a small arrow in the speaker's colour once the line is written */
.sty-next{position:absolute; right:-1px; bottom:2px; width:0; height:0; border-left:5px solid transparent; border-right:5px solid transparent; border-top:6px solid var(--sty-c); opacity:.8; animation:styNext 1.1s ease-in-out infinite; pointer-events:none;}
.sty-r .sty-next{right:auto; left:-1px;}
.sty-next.is-still{animation:none;}
@keyframes styNext{50%{transform:translateY(3px);}}
/* moods */
.sty-whisper .dlg-text{font-style:italic; color:var(--sty-whisper-ink); font-size:.94em;}
.dlg-line.sty-whisper .dlg-portrait{opacity:.6; scale:.9;}
.sty-zing{position:absolute; width:24px; height:24px; color:var(--sty-c); pointer-events:none; overflow:visible; z-index:2;}
@media (max-width:560px){
  .sty-line .dlg-name{font-size:9.5px; padding:0 6px; margin-bottom:2px;}
  .dlg-line.sty-line .dlg-portrait{margin-top:-5px;} .dlg-line.sty-line.sty-r .dlg-portrait{margin-top:0; margin-bottom:-7px;}
  .sty-listen{width:20px; height:20px;} .sty-l .sty-listen{bottom:-9px;} .sty-r .sty-listen{top:-9px;}
}
/* the scene behind: vignette, a soft blur at the edges, letterbox bars, ambience. Never takes a tap. It sits over the map and the board but under
   the game's own controls (the map's button rows are z-index 60, the dock 1100), so the bars frame the world and never hide a button. */
.sty-scene{position:fixed; inset:0; pointer-events:none; z-index:58; opacity:0; transition:opacity .55s ease; overflow:hidden; --sty-bar-h:clamp(14px, 5.2vh, 46px);}
.sty-scene.is-hosted{position:absolute; z-index:5; border-radius:inherit; --sty-bar-h:9%;}
.sty-scene.sty-k-boss{--sty-bar-h:clamp(18px, 6.5vh, 56px);} .sty-scene.is-hosted.sty-k-boss{--sty-bar-h:11%;}
.sty-scene.in-fight{--sty-bar-h:3px;}
.sty-scene.in-fight .sty-bar{background:var(--sty-bar-edge); box-shadow:0 0 14px 3px var(--sty-bar-edge);} .sty-scene.in-fight .sty-bar i{display:none;}
.sty-scene.in-fight.sty-k-boss .sty-bar{background:var(--sty-bar-edge-boss); box-shadow:0 0 14px 3px var(--sty-bar-edge-boss);}
.sty-scene.is-on{opacity:1;} .sty-scene.is-away{opacity:0 !important;}
.sty-vig{position:absolute; inset:0; background:radial-gradient(ellipse 78% 72% at 50% 48%, transparent 50%, var(--sty-vig) 100%);}
.sty-k-boss .sty-vig{background:radial-gradient(ellipse 76% 70% at 50% 50%, transparent 50%, var(--sty-vig-boss) 100%);}
.sty-a-rain .sty-vig{background:radial-gradient(ellipse 80% 74% at 50% 46%, transparent 38%, var(--sty-vig-sad) 100%);}
.sty-k-boss.is-on .sty-vig{animation:styBossPulse 1.7s ease-out .25s both;}
@keyframes styBossPulse{0%{opacity:.35;} 28%{opacity:1;} 100%{opacity:.84;}}
.sty-blur{position:absolute; inset:0; -webkit-backdrop-filter:blur(2px); backdrop-filter:blur(2px);
  -webkit-mask-image:radial-gradient(ellipse 72% 66% at 50% 50%, transparent 52%, black 95%); mask-image:radial-gradient(ellipse 72% 66% at 50% 50%, transparent 52%, black 95%);}
.sty-bar{position:absolute; left:0; right:0; height:var(--sty-bar-h); background:var(--sty-bar); transform:scaleY(0); transition:transform .55s cubic-bezier(.2,.8,.2,1);}
.sty-bar.t{top:0; transform-origin:50% 0;} .sty-bar.b{bottom:0; transform-origin:50% 100%;}
.sty-scene.is-bars .sty-bar{transform:scaleY(1);}
.sty-bar i{position:absolute; left:0; right:0; height:2px; background:var(--sty-bar-edge); transform:scaleX(0); transition:transform .7s cubic-bezier(.3,.8,.3,1) .4s;}
.sty-k-boss .sty-bar i{background:var(--sty-bar-edge-boss);}
.sty-bar.t i{bottom:0;} .sty-bar.b i{top:0;}
.sty-scene.is-bars .sty-bar i{transform:scaleX(1);}
.sty-amb{position:absolute; inset:0;}
.sty-ff{position:absolute; width:6px; height:6px; margin:-3px; border-radius:50%; background:var(--sty-ff); box-shadow:0 0 10px 4px var(--sty-ff-glow);
  animation:styFfDrift var(--t, 7s) ease-in-out var(--dl, 0s) infinite alternate, styFfBlink var(--bl, 2.4s) ease-in-out var(--dl, 0s) infinite;}
@keyframes styFfDrift{to{transform:translate(var(--dx, 20px), var(--dy, -30px));}}
@keyframes styFfBlink{0%, 100%{opacity:.12;} 50%{opacity:1;}}
.sty-spark{position:absolute; bottom:-6px; width:5px; height:5px; border-radius:50%; background:var(--sty-spark); box-shadow:0 0 8px 3px var(--sty-spark-glow); opacity:0;
  animation:stySpark var(--t, 5s) linear var(--dl, 0s) infinite;}
@keyframes stySpark{0%{transform:translate(0, 0); opacity:0;} 12%{opacity:1;} 70%{opacity:.85;} 100%{transform:translate(var(--dx, 10px), var(--rise, -300px)); opacity:0;}}
.sty-rain{position:absolute; inset:-30% -25%; transform:rotate(12deg);}
.sty-rain i{position:absolute; left:0; right:0; top:-140px; bottom:0; opacity:.62; animation:styRain .42s linear infinite;
  background:repeating-linear-gradient(90deg, transparent 0 31px, var(--sty-rain) 31px 32px, transparent 32px 53px, var(--sty-rain) 53px 54px, transparent 54px 77px);
  -webkit-mask-image:repeating-linear-gradient(180deg, black 0 22px, transparent 22px 70px); mask-image:repeating-linear-gradient(180deg, black 0 22px, transparent 22px 70px);}
.sty-rain i.r2{left:-17px; opacity:.4; animation-duration:.6s;
  -webkit-mask-image:repeating-linear-gradient(180deg, transparent 0 34px, black 34px 50px, transparent 50px 70px); mask-image:repeating-linear-gradient(180deg, transparent 0 34px, black 34px 50px, transparent 50px 70px);}
@keyframes styRain{to{transform:translateY(70px);}}
/* battlefield bubbles: a squash-pop from the tail, the tail wiggles once */
.speech-bubble.sty-bub::after{transform-origin:50% 0; animation:styTail .62s ease-out .14s both;}
@keyframes styTail{0%{transform:translateX(-50%) rotate(0);} 25%{transform:translateX(-50%) rotate(16deg);} 55%{transform:translateX(-50%) rotate(-11deg);} 80%{transform:translateX(-50%) rotate(5deg);} 100%{transform:translateX(-50%) rotate(0);}}
@media (prefers-reduced-motion: reduce){
  .sty-tw i, .sty-em.is-pop, .sty-next, .sty-ff, .sty-spark, .sty-rain i, .sty-k-boss.is-on .sty-vig, .speech-bubble.sty-bub::after{animation:none !important;}
  .sty-scene, .sty-bar, .sty-bar i, .dlg-line.sty-dim, .dlg-line.sty-line .dlg-portrait{transition:none !important;}
}
/* STORY1STAGE:BEGIN 2026-12-17 (package STORY1-STAGE): the stage, a big-portrait scene over the live screen (docs/design/bigitems1-2026-12-17.md 1.3).
   Portraits stand on the box's top edge at a whole-number scale of the 128 px art (--sty-s), the box is 8 px from the sides on a phone and 720 px at most. */
.sty-stage{position:fixed; inset:0; z-index:1140; contain:layout paint style; cursor:pointer; transition:opacity .22s ease; -webkit-tap-highlight-color:transparent; outline:none;
  --sty-s:256px; --sty-w:min(calc(100% - 16px), 720px); --sty-c:var(--sty-folk);}
@media (min-width:900px) and (min-height:800px){ .sty-stage{--sty-s:384px;} }
@media (max-height:559px){ .sty-stage{--sty-s:128px;} }
.sty-stage.is-x1{--sty-s:128px;} .sty-stage.is-x2{--sty-s:256px;} .sty-stage.is-x3{--sty-s:384px;}
.sty-stage.is-hosted{position:absolute; z-index:7; overflow:hidden;}
.sty-stage.is-leaving{opacity:0;}
.sty-stage.is-still, .sty-stage.is-still *{transition:none !important; animation:none !important;}
.sty-stg-bg{position:absolute; inset:-5%; background:center/cover no-repeat; image-rendering:pixelated;} /* 2026-12-25 (STORY2): it fades in with the scene; 5% over the edge hides a picture's own frame */
.sty-staging .dialogue-dock{visibility:hidden;}
.sty-stg-foot{position:absolute; left:0; right:0; bottom:calc(10px + env(safe-area-inset-bottom, 0px)); z-index:60;}
.sty-stg-figs{position:relative; height:var(--sty-s); pointer-events:none;}
/* a figure sits on the box's end (desktop) or a sixth over the screen's edge (phone); --sty-drop: the empty rows under the feet in the 128 px art */
.sty-stg-fig{position:absolute; bottom:calc(var(--sty-s) / -128 * var(--sty-drop, 0)); width:var(--sty-s); height:var(--sty-s);
  --sty-edge:max(calc((100% - var(--sty-w)) / 2 - var(--sty-s) / 2), calc(var(--sty-s) / -6));}
.sty-stg-fig.is-framed{--sty-edge:max(calc((100% - var(--sty-w)) / 2 - var(--sty-s) / 2), calc(8px - var(--sty-s) / 8));} /* a window never runs off the screen */
.sty-stg-fig.is-l{left:var(--sty-edge);} .sty-stg-fig.is-r{right:var(--sty-edge);}
.sty-stg-fig.is-lit{z-index:2;} .sty-stg-fig.is-dim{z-index:1;}
.sty-stg-fig::before{content:''; position:absolute; left:22%; right:22%; height:18px; bottom:calc(var(--sty-s) / 128 * var(--sty-drop, 0) - 9px);
  border-radius:50%; background:radial-gradient(closest-side, rgba(0,0,0,.45), transparent);}
.sty-stg-fig img{display:block; image-rendering:pixelated; image-rendering:crisp-edges; -webkit-user-drag:none; user-select:none;}
.sty-stg-fig.is-cut img{position:absolute; inset:0; width:100%; height:100%;}
.sty-stg-fig.is-r.is-cut img, .sty-stg-fig.is-r .sty-stg-frame{transform:scaleX(-1);}
.sty-stg-dim{opacity:0; transition:opacity .25s ease;}
.sty-stg-fig.is-dim .sty-stg-dim{opacity:1;}
/* a speaker whose cut failed: its own art, background and all, in an arched window (the art stays at the whole-number scale, the window crops its edges) */
.sty-stg-frame{position:absolute; left:12.5%; right:12.5%; top:12.5%; bottom:0; overflow:hidden; border-radius:50% 50% 8px 8px / 30% 30% 8px 8px; background:var(--sty-stg-night);
  box-shadow:0 0 0 4px var(--sty-stg-gold), 0 0 0 7px var(--sty-stg-wood), 0 12px 24px rgba(0,0,0,.45);}
.sty-stg-frame img{position:absolute; bottom:0; left:50%; width:var(--sty-s); height:var(--sty-s); margin-left:calc(var(--sty-s) / -2);}
.sty-stg-init{position:absolute; inset:0; display:flex; align-items:center; justify-content:center; font:800 calc(var(--sty-s) / 2.4)/1 'Baloo 2',system-ui,sans-serif; color:var(--sty-c); text-shadow:0 3px 0 rgba(0,0,0,.4);} /* no portrait yet (the Mage): the speaker's initial in the window */
.sty-stg-frame .sty-stg-dim{position:absolute; inset:0; background:rgba(14,9,4,.5);}
/* the box hugs its text; the name plate rides its top edge on the speaker's side; Skip sits inside at the top right */
.sty-stg-box{position:relative; z-index:3; box-sizing:border-box; width:var(--sty-w); min-height:84px; margin:0 auto; display:grid; grid-template-columns:minmax(0, 1fr) auto; gap:6px;
  padding:18px 8px 14px 16px; border-radius:16px; background:var(--sty-plate-ink); color:var(--sty-stg-ink);
  box-shadow:0 0 0 2px color-mix(in srgb, var(--sty-c) 55%, transparent), 0 4px 0 rgba(43,33,23,.5), 0 14px 30px rgba(0,0,0,.42);}
.sty-stg-line{position:relative; min-width:0; padding-right:14px;}
.sty-stg-name{position:absolute; top:-18px; left:-2px; translate:0 -55%; max-width:100%; box-sizing:border-box; padding:3px 12px 2px; border-radius:9px;
  background:var(--sty-c); color:var(--sty-plate-ink); font:800 14px/1.3 'Baloo 2',system-ui,sans-serif; letter-spacing:.05em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
  box-shadow:0 2px 0 var(--sty-shade);}
.sty-stg-box.is-r .sty-stg-name{left:auto; right:0;}
.sty-stg-text{font:600 16px/1.42 Nunito,system-ui,sans-serif; min-height:2.84em;}
.sty-stg-text.sty-whisper{font-style:italic; color:var(--sty-whisper-ink);}
.sty-stg-skip{align-self:start; margin:-10px -2px 0 0; min-width:44px; min-height:44px; padding:0 10px; display:inline-flex; align-items:center; justify-content:center; gap:3px;
  border:0; border-radius:12px; background:var(--sty-stg-ink-wash); color:var(--sty-stg-ink-2); font:800 13px/1 'Baloo 2',system-ui,sans-serif; letter-spacing:.04em; cursor:pointer;}
.sty-stg-skip:hover{background:var(--sty-stg-ink-wash-2);}
.sty-stg-skip:focus-visible, .sty-stage:focus-visible .sty-stg-box{outline:3px solid var(--sty-c); outline-offset:2px;}
.sty-stg-skip svg{width:14px; height:14px; flex:0 0 auto;}
.sty-stg-next{position:absolute; right:14px; bottom:10px; width:0; height:0; border-left:6px solid transparent; border-right:6px solid transparent; border-top:7px solid var(--sty-c);}
@media (min-width:900px){ .sty-stg-text{font-size:18px;} .sty-stg-name{font-size:16px;} }
/* STORY1STAGE:END */
`;
function ensureCss(){
  if(document.getElementById('sty-style')) return;
  const s = document.createElement('style'); s.id = 'sty-style'; s.textContent = CSS(); (document.head || document.documentElement).appendChild(s);
}
const SEG = (()=>{ try{ return new Intl.Segmenter(undefined, {granularity:'grapheme'}); }catch(e){ return null; } })();
const graphemes = s=> SEG ? Array.from(SEG.segment(s), x=> x.segment) : Array.from(s);
const NOT_EM = new Set(['I', 'I\'m', 'I’m', 'I\'ll', 'I’ll', 'I\'ve', 'I’ve', 'I\'d', 'I’d', 'OK']);
function runsOf(s, auto){
  const pieces = String(s).split(/(\*[^*\n]+\*)/).filter(Boolean).map(p=> /^\*[^*]+\*$/.test(p) ? {s:p.slice(1, -1), em:true, mark:true} : {s:p});
  if(!auto || pieces.some(p=> p.mark)) return pieces;
  const out = []; let start = true;
  pieces.forEach(p=> p.s.split(/(\s+)/).forEach(w=>{
    if(!w) return;
    if(/^\s+$/.test(w)){ out.push({s:w}); return; }
    const m = w.match(/^([^\p{L}]*)([\p{L}’'-]*\p{L})?(.*)$/u) || ['', w, '', ''];
    const core = m[2] || '';
    if(core && !start && /^\p{Lu}[\p{Ll}’']/u.test(core) && !NOT_EM.has(core)){ if(m[1]) out.push({s:m[1]}); out.push({s:core, em:true}); if(m[3]) out.push({s:m[3]}); }
    else out.push({s:w});
    start = /[.!?…:—–]["”’')]*$/.test(w) || /^[—–]$/.test(w);
  }));
  return out;
}
const PAUSE = g=> /[.!?…]/.test(g) ? 9 : /[—–]/.test(g) ? 6 : /[,;:]/.test(g) ? 5 : 0;
function timeline(runs, step, cap){
  const items = []; let t = 0, pend = 0, word = null; const words = [];
  runs.forEach((r, ri)=> graphemes(r.s).forEach(g=>{
    if(/^\s+$/.test(g)){ items.push({g, ri, sp:true}); t += step; word = null; return; }
    if(pend){ t += pend * step; pend = 0; }
    if(!word){ word = {t, w:''}; words.push(word); }
    if(/\p{L}/u.test(g)) word.w += g;
    items.push({g, ri, t}); t += step;
    const p = PAUSE(g); if(p > pend) pend = p;
  }));
  const k = t > cap ? cap / t : 1;
  if(k < 1){ items.forEach(it=>{ if(it.t != null) it.t *= k; }); words.forEach(w=> w.t *= k); t = cap; }
  const bang = items.find(it=> it.g === '!');
  return {items, words, ms:Math.round(t + 130), bang:bang ? Math.round(bang.t) : null};
}
function render(runs, tl){
  const by = runs.map(()=> []);
  tl.items.forEach(it=> by[it.ri].push(it.sp ? esc(it.g) : `<i style="--d:${Math.round(it.t)}ms">${esc(it.g)}</i>`));
  return runs.map((r, i)=>{
    if(!r.em) return by[i].join('');
    const first = tl.items.find(it=> it.ri === i && it.t != null);
    return `<em class="sty-em${r.mark && !/\s/.test(r.s) ? ' is-pop' : ''}" style="--d:${first ? Math.round(first.t) : 0}ms">${by[i].join('')}</em>`;
  }).join('');
}
const STEP_MS = 27, CAP_MS = 4200;
function stepFor(mood, m){ return STEP_MS * (m || speedMul()) * (mood === 'whisper' ? 1.3 : 1); }
S.typeMs = (text, mood)=> timeline(runsOf(String(text || ''), true), stepFor(mood), CAP_MS * speedMul()).ms;
function moodOf(text){
  const s = String(text || '').trim();
  if(/\b(?:ha(?:ha)+|heh(?:eh)*|hah|hee+|ho ho)\b/i.test(s)) return 'laugh';
  if(/!/.test(s) || /\b[A-Z]{3,}\b/.test(s.replace(/\b(?:OK|HQ)\b/g, ''))) return 'shout';
  if(/(\.\.\.|…)$/.test(s)) return 'sad';
  if(/\?$/.test(s)) return 'ask';
  return '';
}
function zing(el, p, side){
  const r = el.getBoundingClientRect(), q = p.getBoundingClientRect(), z = document.createElement('span');
  z.className = 'sty-zing'; z.setAttribute('aria-hidden', 'true');
  const d = 'M12 3v5M4.5 6.5l3.6 3.4M19.5 6.5l-3.6 3.4';
  z.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke-linecap="round"><path d="${d}" stroke="currentColor" stroke-width="4.4"/><path d="${d}" style="stroke:var(--sty-plate-ink)" stroke-width="1.8"/></svg>`;
  z.style.left = (q.right - r.left - 4) + 'px'; z.style.top = (q.top - r.top - 18) + 'px';
  el.appendChild(z);
  const g = G(); if(!g){ setTimeout(()=> z.remove(), 600); return; }
  const rot = 35;
  g.timeline({onComplete:()=> z.remove()}).fromTo(z, {scale:.3, opacity:0, rotation:rot}, {scale:1.15, opacity:1, rotation:rot, duration:.14, ease:'back.out(3)'}).to(z, {opacity:0, scale:1.3, duration:.3, delay:.3});
}
const REACT = {
  shout:(p, el, side)=>{ const g = G(); zing(el, p, side); g.timeline({onComplete:()=> g.set(p, {clearProps:'transform'})})
    .to(p, {scale:1.14, duration:.08, ease:'power2.out'}).to(p, {x:3, duration:.035, yoyo:true, repeat:7, ease:'none'}, '<').to(p, {x:0, scale:1, duration:.16, ease:'power2.out'}); },
  laugh:(p)=>{ const g = G(); g.timeline({onComplete:()=> g.set(p, {clearProps:'transform'})}).to(p, {y:-5, rotation:-5, duration:.11, ease:'power1.out', yoyo:true, repeat:5, transformOrigin:'50% 100%'}); },
  ask:(p, el, side)=>{ const g = G(); g.timeline({onComplete:()=> g.set(p, {clearProps:'transform'})}).to(p, {rotation:side === 'R' ? 11 : -11, duration:.18, ease:'power1.out'}).to(p, {rotation:0, duration:.4, ease:'back.out(2)', delay:.45}); },
  sad:(p)=>{ const g = G(); g.timeline({onComplete:()=> g.set(p, {clearProps:'transform'})}).to(p, {y:3, rotation:5, duration:.35, ease:'power1.inOut'}).to(p, {y:0, rotation:0, duration:.45, delay:.6}); },
};
let scene = null, demoN = 0;
function newScene(id, script, host){
  if(scene) S.end(scene.id);
  const sc = {id, script:script || {}, host:host || null, alive:true, sides:{}, faces:{}, lastWho:null, otherWho:null, lastSide:null, timers:[], typing:null, layer:null, mo:null, first:true};
  sc.later = (fn, ms)=>{ const t = setTimeout(()=>{ const i = sc.timers.indexOf(t); if(i >= 0) sc.timers.splice(i, 1); if(sc.alive) call(fn); }, Math.max(0, ms | 0)); sc.timers.push(t); return t; };
  sc.later(()=> S.end(id), 120000);
  return sc;
}
function ambientHTML(k, hostH){
  const R = (a, b)=> (a + Math.random()*(b - a)).toFixed(2);
  if(k === 'fireflies') return '<div class="sty-amb">' + Array.from({length:11}, ()=>
    `<i class="sty-ff" style="left:${R(4, 96)}%; top:${R(28, 94)}%; --dx:${R(-44, 44)}px; --dy:${R(-56, 12)}px; --t:${R(5, 9)}s; --dl:-${R(0, 8)}s; --bl:${R(1.6, 3.2)}s"></i>`).join('') + '</div>';
  if(k === 'embers') return '<div class="sty-amb">' + Array.from({length:12}, ()=>
    `<i class="sty-spark" style="left:${R(3, 97)}%; --dx:${R(-50, 50)}px; --rise:-${Math.round(hostH * (0.35 + Math.random()*0.4))}px; --t:${R(4, 7.5)}s; --dl:-${R(0, 7)}s"></i>`).join('') + '</div>';
  if(k === 'rain') return '<div class="sty-amb sty-rain"><i></i><i class="r2"></i></div>';
  return '';
}
const STORY_SCENES = {boss_banter:{scene:'boss'}, outskirts_reveal:{scene:'story'}, scale_trail_finale:{scene:'story', ambient:'embers'},
  well_m1:{ambient:'fireflies'}, cur_m4_glowpool:{ambient:'fireflies'}, cur_m8_wisp:{ambient:'fireflies'}, cur_m3_ashcairn:{ambient:'rain'}};
S.scenes = STORY_SCENES;
function startLayer(sc, el, firstMs){
  const s = Object.assign({}, STORY_SCENES[String(sc.id).split('@')[0]] || {}, sc.script || {});
  const kind = s.scene === 'boss' || s.scene === 'story' ? s.scene : '', amb = /^(fireflies|rain|embers)$/.test(s.ambient || '') ? s.ambient : '';
  if((!kind && !amb) || !at('low')) return;
  const host = sc.host, fight = inFight();
  const h = document.createElement('div'); h.setAttribute('aria-hidden', 'true');
  h.className = 'sty-scene' + (kind ? ' sty-k-' + kind : '') + (amb ? ' sty-a-' + amb : '') + (host ? ' is-hosted' : '') + (fight ? ' in-fight' : '');
  let html = '<div class="sty-vig"></div>';
  if(kind === 'story' && at('high') && !fight) html = '<div class="sty-blur"></div>' + html;
  if(kind) html += '<div class="sty-bar t"><i></i></div><div class="sty-bar b"><i></i></div>';
  if(amb && at('med') && !fight) html += ambientHTML(amb, host ? host.clientHeight || 300 : (root.innerHeight || 800));
  h.innerHTML = html; (host || document.body).appendChild(h); sc.layer = h;
  void h.offsetWidth; h.classList.add('is-on'); if(kind) h.classList.add('is-bars');
  if(kind) sound('storyLetterbox', kind === 'boss');
  if(fight) sc.later(()=> h.classList.remove('is-on', 'is-bars'), Math.min(3200, firstMs + 1400));
  const dock = !host && el.closest ? el.closest('.dialogue-dock') : null;
  if(dock && typeof MutationObserver !== 'undefined'){ const sync = ()=> h.classList.toggle('is-away', dock.classList.contains('is-collapsed')); sync(); sc.mo = new MutationObserver(sync); sc.mo.observe(dock, {attributes:true, attributeFilter:['class']}); }
}
function addNext(el){
  if(!el || !el.isConnected || el.querySelector('.dlg-replies') || el.classList.contains('dlg-to-you')) return;
  const b = el.querySelector('.dlg-body'); if(!b || b.querySelector('.sty-next')) return;
  const n = document.createElement('span'); n.className = 'sty-next' + (at('low') ? '' : ' is-still'); n.setAttribute('aria-hidden', 'true'); b.appendChild(n);
}
function finishTyping(sc, early){
  const ty = sc.typing; if(!ty || ty.done) return; ty.done = true; sc.typing = null;
  ty.timers.forEach(t=>{ clearTimeout(t); const i = sc.timers.indexOf(t); if(i >= 0) sc.timers.splice(i, 1); });
  if(ty.tEl) ty.tEl.classList.add('is-done');
  if(early && ty.react && !ty.react.fired){ clearTimeout(ty.react.t); ty.react.fired = true; call(ty.react.fn); }
  addNext(ty.el);
}
function dimOthers(el){
  const lines = el.parentElement;
  if(lines) [...lines.children].forEach(c=>{ if(c !== el){ c.classList.remove('sty-lit'); c.classList.add('sty-dim'); const n = c.querySelector('.sty-next'); if(n) n.remove(); } });
  el.classList.add('sty-lit');
}
S.line = function(el, line, info){
  if(!el || S.off) return null;
  info = info || {}; line = line || {};
  ensureCss();
  const id = String(info.id || ''), who = String(line.who || info.who || ''), sp = info.sp || {};
  if(!scene || scene.id !== id || !scene.alive) scene = newScene(id, info.script, info.host);
  const sc = scene, lines = el.parentElement, g = G(), anim = !!g && at('low');
  const people = peopleOf(who, sp);
  el.classList.add('sty-line'); el.dataset.who = who; el.style.setProperty('--sty-c', 'var(--sty-' + people + ')');
  let side = sc.sides[who]; if(!side){ side = sc.lastSide === 'L' ? 'R' : 'L'; sc.sides[who] = side; }
  const changed = sc.lastWho !== who; if(changed && sc.lastWho) sc.otherWho = sc.lastWho;
  sc.lastWho = who; sc.lastSide = side;
  el.classList.add(side === 'R' ? 'sty-r' : 'sty-l');
  if(lines) lines.classList.toggle('sty-still', !anim);
  if(sc.typing) finishTyping(sc, true);
  dimOthers(el);
  const p = el.querySelector('.dlg-portrait');
  if(p) sc.faces[who] = {node:p.cloneNode(true), people};
  const of = sc.otherWho && sc.faces[sc.otherWho];
  if(of && !(lines && [...lines.children].some(c=> c !== el && c.dataset.who === sc.otherWho))){
    const chip = document.createElement('span'); chip.className = 'sty-listen'; chip.setAttribute('aria-hidden', 'true');
    chip.style.setProperty('--sty-lc', 'var(--sty-' + of.people + ')'); chip.appendChild(of.node.cloneNode(true)); el.appendChild(chip);
  }
  const text = String(line.text || ''), mood = /^(shout|laugh|whisper|ask|sad)$/.test(line.mood || '') ? line.mood : moodOf(text);
  if(mood === 'whisper') el.classList.add('sty-whisper');
  const tEl = el.querySelector('.dlg-text'), typing = anim && !info.instant && !!tEl && !!text;
  let tl = {ms:0, words:[], bang:null};
  if(tEl && text){
    let shown = text; try{ const tr = root.BramblewoodI18n && root.BramblewoodI18n.translate(text); if(tr) shown = tr; }catch(e){}
    const english = shown === text && /^en\b/i.test((document.documentElement && document.documentElement.lang) || 'en');
    const runs = runsOf(shown, english), m = (info.mul || 1) * speedMul();
    tl = timeline(runs, stepFor(mood, m), CAP_MS * m);
    tEl.setAttribute('translate', 'no'); tEl.classList.add('sty-tw'); if(!typing) tEl.classList.add('is-done');
    tEl.innerHTML = render(runs, tl);
  }
  const ms = typing ? tl.ms : 0;
  if(anim){
    g.killTweensOf(el);
    g.from(el, {x:side === 'R' ? 30 : -30, opacity:0, duration:.34, ease:'power3.out', clearProps:'transform,opacity'});
    if(p){
      g.killTweensOf(p);
      if(changed){
        const t = g.timeline({onComplete:()=> g.set(p, {clearProps:'transform,opacity'})})
          .fromTo(p, {y:16, scale:.5, rotation:side === 'R' ? 10 : -10, opacity:0}, {y:0, scale:1, rotation:0, opacity:1, duration:.46, ease:'back.out(2.2)', delay:.05});
        if(at('med')) t.to(p, {scaleY:.9, scaleX:1.07, duration:.08, ease:'power1.out', transformOrigin:'50% 100%'}).to(p, {scaleY:1, scaleX:1, duration:.16, ease:'back.out(3)'});
        sound('storyArrive');
      } else g.fromTo(p, {y:-3}, {y:0, duration:.3, ease:'bounce.out', clearProps:'transform'});
    }
  }
  if(sc.first){ sc.first = false; startLayer(sc, el, ms); }
  if(/^warn:/.test(id) && at('med')) try{ const F = root.FX && root.FX.F; if(F && F.factionWarning) F.factionWarning(el, {faction:typeof loadFactionChoice === 'function' ? loadFactionChoice() : null}); }catch(e){}
  if(typing){
    const ty = {el, tEl, done:false, timers:[], react:null}; sc.typing = ty;
    const voice = VOICE_OF[who] || VOICE[people] || 'folk', dock = el.closest ? el.closest('.dialogue-dock') : null;
    let lastT = -1e9;
    tl.words.forEach((w, i)=>{
      if(!w.w || (mood === 'whisper' && i % 2) || w.t - lastT < 75) return; lastT = w.t;
      ty.timers.push(sc.later(()=>{ if(document.hidden || (dock && dock.classList.contains('is-collapsed'))) return; sound('babble', voice, w.w.slice(0, 3)); }, w.t));
    });
    ty.timers.push(sc.later(()=> finishTyping(sc, false), ms));
  } else addNext(el);
  const fire = p && g && at('med') && REACT[mood];
  if(fire){
    const when = mood === 'shout' ? (tl.bang != null && typing ? tl.bang + 40 : 90) : mood === 'laugh' ? 160 : ms + 60;
    const r = {fired:false, fn:()=>{ if(p.isConnected) fire(p, el, side); }};
    r.t = sc.later(()=>{ if(!r.fired){ r.fired = true; r.fn(); } }, when);
    if(sc.typing) sc.typing.react = r;
  }
  return {ms, typing, side, people, mood};
};
S.mine = function(el){
  if(!el || S.off) return; ensureCss();
  if(scene && scene.typing) finishTyping(scene, true);
  dimOthers(el);
};
S.complete = function(){ const sc = scene; if(!sc || !sc.typing || sc.typing.done) return false; finishTyping(sc, true); return true; };
S.end = function(id){
  const sc = scene; if(!sc || (id != null && sc.id !== String(id))) return;
  scene = null; sc.alive = false; sc.timers.forEach(clearTimeout); sc.timers.length = 0; if(sc.typing) sc.typing.done = true; sc.typing = null;
  if(sc.mo) try{ sc.mo.disconnect(); }catch(e){}
  const h = sc.layer; sc.layer = null;
  if(h){ h.classList.remove('is-on', 'is-bars'); setTimeout(()=> h.remove(), rm() ? 0 : 650); }
};
S._state = ()=> scene ? {id:scene.id, timers:scene.timers.length, typing:!!scene.typing, layer:!!scene.layer} : null;
S.bubble = function(b, holdS){
  const g = G(); if(!b || !g || S.off || !at('low')) return false;
  ensureCss(); b.classList.add('sty-bub');
  const emote = b.classList.contains('is-emote');
  try{ Object.defineProperty(b, 'offsetParent', {value: document.body, configurable: true}); }catch(e){}
  g.set(b, {transformOrigin:'50% 100%'});
  g.timeline({onComplete:()=> b.remove()})
    .fromTo(b, {opacity:0, y:8, scaleX:.35, scaleY:.25}, {opacity:1, y:-2, scaleX:emote ? 1.2 : 1.1, scaleY:emote ? .86 : .92, duration:.15, ease:'power2.out'})
    .to(b, {y:0, scaleX:.96, scaleY:1.06, duration:.1, ease:'sine.inOut'})
    .to(b, {scaleX:1, scaleY:1, duration:.12, ease:'back.out(3)'})
    .to(b, {duration:holdS != null ? holdS : 1.4})
    .to(b, {opacity:0, y:-7, scaleX:.9, scaleY:.9, duration:.2, ease:'power1.in'});
  return true;
};
const CUT = {beetle:16, frog:23, golem:7, hedgehog:15, otternarian:17, shieldback:13, silverstream:35, swiftpaw:11, 'thistle-baron':24, traveller:7, vesper:13};
S.portrait = (who, src)=> CUT[who] != null ? {cut:true, src:'art/portraits/' + who + '.png', dim:'art/portraits/' + who + '-dim.png', drop:CUT[who]} : {cut:false, src:src || '', drop:0};
const decoded = new Map();
S.prefetch = lines=>{ ensureCss(); return Promise.all((lines || []).flatMap(l=>{ const a = l.art || S.portrait(String(l.who || ''), l.src);
  return [a.src, a.dim].filter(Boolean).map(u=>{ if(!decoded.has(u)){ const im = new Image(); im.src = u; decoded.set(u, (im.decode ? im.decode() : Promise.resolve()).catch(()=>{})); } return decoded.get(u); }); })); };
let stg = null;
S.staging = ()=> !!stg;
const SKIP_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3l6 5-6 5zM8 3l6 5-6 5z" fill="currentColor"/></svg>';
function figHTML(a, side, drop, label){
  const img = (u, c)=> `<img class="${c}" src="${esc(u)}" alt="" draggable="false">`;
  return a.cut ? `<div class="sty-stg-fig is-cut is-${side === 'R' ? 'r' : 'l'}" style="--sty-drop:${drop | 0}">${img(a.src, 'sty-stg-lit')}${a.dim ? img(a.dim, 'sty-stg-dim') : ''}</div>`
    : `<div class="sty-stg-fig is-framed is-${side === 'R' ? 'r' : 'l'}"><span class="sty-stg-frame">${a.src ? img(a.src, 'sty-stg-lit') : `<b class="sty-stg-init">${esc(String(label || '?').replace(/^(the|a|an)\s+/i, '').trim().charAt(0).toUpperCase() || '?')}</b>`}<i class="sty-stg-dim"></i></span></div>`;
}
S.stage = function(lines, opts){
  opts = opts || {}; lines = (lines || []).filter(l=> l && l.text);
  if(!lines.length) return Promise.resolve({shown:0, refused:'empty'});
  if(stg) return Promise.resolve({shown:0, refused:'busy'});
  if(!opts.host && inFight()) return Promise.resolve({shown:0, refused:'fight'});
  ensureCss(); S.prefetch(lines);
  const g = G(), anim = !!g && at('low'), host = opts.host || null, kind = opts.kind === 'boss' ? 'boss' : 'story', mul = opts.mul || speedMul();
  const el = document.createElement('div');
  el.className = 'sty-stage' + (host ? ' is-hosted' : '') + (anim ? '' : ' is-still') + (opts.scale ? ' is-x' + opts.scale : '') + (opts.fx ? ' sty-has-fx' : '');
  el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', opts.label || 'Story');
  el.innerHTML = `<div class="sty-scene sty-k-${kind}${host ? ' is-hosted' : ''}" aria-hidden="true">${opts.bg ? `<div class="sty-stg-bg" style="background-image:url('${esc(opts.bg)}')"></div>` : opts.fx ? '<div class="sty-stg-bg"></div>' : ''}<div class="sty-vig"></div><div class="sty-bar t"><i></i></div><div class="sty-bar b"><i></i></div></div>`
    + `<div class="sty-stg-foot"><div class="sty-stg-figs" aria-hidden="true"></div><div class="sty-stg-box"><div class="sty-stg-line"><b class="sty-stg-name"></b><div class="sty-stg-text" aria-live="polite"></div></div>`
    + `<button type="button" class="sty-stg-skip" aria-label="${esc(opts.skipLabel || 'Skip')}">${esc(opts.skipLabel || 'Skip')}${SKIP_SVG}</button><i class="sty-stg-next" aria-hidden="true" hidden></i></div></div>`;
  const q = s=> el.querySelector(s), scene = q('.sty-scene'), figs = q('.sty-stg-figs'), box = q('.sty-stg-box'), lineEl = q('.sty-stg-line'), nameEl = q('.sty-stg-name'), tEl = q('.sty-stg-text'), nextEl = q('.sty-stg-next');
  return new Promise(resolve=>{
    const st = stg = {done:false, timers:[], typing:null, advance:null, onVis:null, sides:{}, figs:{}, lastWho:null, lastSide:null, shown:0, boxH:0, prevFocus:document.activeElement};
    const later = (fn, ms)=>{ const t = setTimeout(()=>{ const i = st.timers.indexOf(t); if(i >= 0) st.timers.splice(i, 1); if(!st.done) call(fn); }, Math.max(0, ms | 0)); st.timers.push(t); return t; };
    const finish = ()=>{ const ty = st.typing; if(!ty || ty.done) return; ty.done = true; ty.timers.forEach(clearTimeout); tEl.classList.add('is-done'); nextEl.hidden = false;
      if(ty.react && !ty.react.fired){ clearTimeout(ty.react.t); ty.react.fired = true; call(ty.react.fn); } };
    const tap = ()=>{ if(st.done) return; if(st.typing && !st.typing.done){ finish(); return; } if(st.advance) st.advance(); };
    const onKey = e=>{ if(st.done) return;
      if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); end(true); }
      else if((e.key === 'Enter' || e.key === ' ') && !(e.target && e.target.closest && e.target.closest('.sty-stg-skip, .sfx-toy'))){ e.preventDefault(); e.stopPropagation(); tap(); }
      else if(e.key === 'Tab'){ e.preventDefault(); const ring = [el, q('.sty-stg-skip'), q('.sfx-toy:not(.is-off)')].filter(Boolean); ring[(ring.indexOf(document.activeElement) + 1) % ring.length].focus({preventScroll:true}); } };
    const onVis = ()=>{ if(st.onVis) st.onVis(); };
    function end(skipped, reason){
      if(st.done) return; st.done = true; stg = null;
      st.timers.forEach(clearTimeout); st.timers.length = 0; if(st.typing){ st.typing.done = true; st.typing.timers.forEach(clearTimeout); }
      document.removeEventListener('keydown', onKey, true); document.removeEventListener('visibilitychange', onVis);
      if(!host) document.body.classList.remove('sty-staging');
      if(g) g.killTweensOf(el.querySelectorAll('.sty-stg-fig, .sty-stg-line'));
      el.classList.add('is-leaving'); el.style.pointerEvents = anim ? '' : 'none';
      const gone = ()=>{ if(st.fx) st.fx.stop(); el.remove(); }; if(reason) gone(); else setTimeout(gone, anim ? 240 : 0);
      try{ const f = st.prevFocus; if(f && f.isConnected && f.focus) f.focus({preventScroll:true}); }catch(e){}
      if(st.advance) st.advance();
      resolve(reason ? {shown:st.shown, skipped:false, dismissed:reason} : {shown:st.shown, skipped:!!skipped});
    }
    st.end = end; st.host = host;
    const hold = ms=> new Promise(res=>{ let left = ms, t0 = 0, t = 0;
      const fin = tapped=>{ clearTimeout(t); st.onVis = null; st.advance = null; res(tapped); };
      const go = ()=>{ t0 = Date.now(); clearTimeout(t); t = setTimeout(()=> fin(false), Math.max(0, left)); };
      st.onVis = ()=>{ if(document.hidden){ clearTimeout(t); left -= Date.now() - t0; } else go(); };
      st.advance = ()=> fin(true); if(!document.hidden) go(); });
    const show = (l, i)=>{
      if(fx) fx.cue(l.n == null ? i : l.n, opts.fxLines || lines.length);
      const who = String(l.who || ''), people = peopleOf(who, {people:l.people, card:l.card}), a = l.art || S.portrait(who, l.src);
      let side = st.sides[who]; if(!side){ side = st.lastSide === 'L' ? 'R' : 'L'; st.sides[who] = side; }
      const changed = st.lastWho !== who; st.lastWho = who; st.lastSide = side;
      let fig = st.figs[who];
      if(!fig){
        Object.keys(st.figs).forEach(k=>{ if(st.sides[k] === side){ st.figs[k].remove(); delete st.figs[k]; } });
        figs.insertAdjacentHTML('beforeend', figHTML(a, side, a.drop, who)); fig = st.figs[who] = figs.lastElementChild;
        if(anim) g.fromTo(fig, {y:48, opacity:0}, {y:0, opacity:1, duration:.46, ease:'back.out(2.2)', clearProps:'transform,opacity'});
        sound('storyArrive');
      } else if(changed && anim) g.fromTo(fig, {y:-4}, {y:0, duration:.3, ease:'bounce.out', clearProps:'transform'});
      Object.keys(st.figs).forEach(k=>{ st.figs[k].classList.toggle('is-lit', k === who); st.figs[k].classList.toggle('is-dim', k !== who); });
      box.classList.toggle('is-r', side === 'R'); el.style.setProperty('--sty-c', 'var(--sty-' + people + ')');
      nameEl.textContent = l.name || who; nextEl.hidden = true;
      const text = String(l.text), mood = /^(shout|laugh|whisper|ask|sad)$/.test(l.mood || '') ? l.mood : moodOf(text);
      let shown = text; try{ const tr = root.BramblewoodI18n && root.BramblewoodI18n.translate(text); if(tr) shown = tr; }catch(e){}
      const english = shown === text && /^en\b/i.test((document.documentElement && document.documentElement.lang) || 'en');
      const runs = runsOf(shown, english), tl = timeline(runs, stepFor(mood, mul), CAP_MS * mul), typing = anim;
      tEl.setAttribute('translate', 'no'); tEl.className = 'sty-stg-text sty-tw' + (typing ? '' : ' is-done') + (mood === 'whisper' ? ' sty-whisper' : '');
      tEl.innerHTML = render(runs, tl);
      const h = box.offsetHeight; if(h > st.boxH){ st.boxH = h; box.style.minHeight = h + 'px'; }
      if(anim) g.fromTo(lineEl, {x:side === 'R' ? 30 : -30, opacity:0}, {x:0, opacity:1, duration:.34, ease:'power3.out', clearProps:'transform,opacity'});
      st.shown = i + 1;
      const ms = typing ? tl.ms : 0, ty = st.typing = {done:!typing, timers:[], react:null};
      if(typing){
        const voice = VOICE_OF[who] || VOICE[people] || 'folk'; let lastT = -1e9;
        tl.words.forEach((w, k)=>{ if(!w.w || (mood === 'whisper' && k % 2) || w.t - lastT < 75) return; lastT = w.t;
          ty.timers.push(later(()=>{ if(!document.hidden) sound('babble', voice, w.w.slice(0, 3)); }, w.t)); });
        ty.timers.push(later(finish, ms));
      } else nextEl.hidden = false;
      const fire = g && at('med') && REACT[mood];
      if(fire){ const when = mood === 'shout' ? (tl.bang != null && typing ? tl.bang + 40 : 90) : mood === 'laugh' ? 160 : ms + 60;
        const r = ty.react = {fired:false, fn:()=>{ if(fig.isConnected) fire(fig, el, side); }}; r.t = later(()=>{ if(!r.fired){ r.fired = true; r.fn(); } }, when); }
      return ms;
    };
    (host || document.body).appendChild(el);
    if(!host) document.body.classList.add('sty-staging');
    const fx = opts.fx && root.StoryFx ? root.StoryFx.mount(scene, opts.fx, {bg: q('.sty-stg-bg'), before: q('.sty-vig'), under: el, v: opts.fxV, pic: opts.fxPic, label: opts.fxLabel, onToy: opts.onToy, lines: opts.fxLines || lines.length}) : null; st.fx = fx;
    el.addEventListener('click', e=>{ if(!(e.target && e.target.closest && e.target.closest('.sty-stg-skip'))) tap(); });
    q('.sty-stg-skip').addEventListener('click', e=>{ e.stopPropagation(); end(true); });
    document.addEventListener('keydown', onKey, true); document.addEventListener('visibilitychange', onVis);
    requestAnimationFrame(()=>{ if(!st.done) scene.classList.add('is-on'); });
    later(()=>{ try{ el.focus({preventScroll:true}); }catch(e){} }, 60);
    let netLeft = 120000, netT0 = Date.now(); const net = ()=>{ if(!document.hidden) netLeft -= Math.min(Date.now() - netT0, 6000); netT0 = Date.now(); if(netLeft <= 0) end(false); else later(net, Math.min(netLeft, 5000)); };
    later(net, 5000);
    let seenMs = 0; const dog = ()=>{ if(!document.hidden) seenMs += 400; if(!host && inFight()) end(true, 'fight'); else if(!el.isConnected) end(true, 'gone'); else if(!st.shown && seenMs > 5000) end(true, 'stuck'); else later(dog, 400); };
    later(dog, 400);
    (async ()=>{ try{
      const frame = ()=> new Promise(r=> requestAnimationFrame(()=> r()));
      await frame(); await frame();
      if(!st.done){ scene.classList.add('is-bars'); later(()=>{ sound('storyLetterbox', kind === 'boss'); if(kind === 'boss') sound('bossRumble'); }, 90); }
      await frame();
      for(let i = 0; i < lines.length && !st.done; i++){
        const ms = show(lines[i], i), text = String(lines[i].text);
        const read = opts.readMs ? opts.readMs(text) : Math.round(Math.min(8000, Math.max(1800, 1000 + text.length * 55)) * mul);
        await hold(Math.max(read, ms + 1200 * mul));
      }
      end(false);
    } catch(e){ end(true, 'error'); } })();
  });
};
S.dismiss = reason=>{ const st = stg; if(st && !st.host && st.end){ st.end(true, reason || 'closed'); return true; } return false; };
S.demo = function(host, script, opts){
  opts = opts || {}; host = host || document.body; script = script || {lines:[]}; ensureCss();
  const id = 'demo:' + (++demoN), dock = document.createElement('div');
  dock.className = 'dialogue-dock has-lines sty-demo'; dock.style.cssText = 'position:absolute; left:4%; top:16%; z-index:6; width:min(360px, 88%);';
  dock.innerHTML = '<div class="dlg-lines"></div>'; host.appendChild(dock);
  const lines = dock.firstChild, max = opts.maxLines || ((host.clientWidth || 999) < 520 ? 1 : 2), wait = ms=> new Promise(r=> setTimeout(r, ms));
  return (async ()=>{
    for(const ln of script.lines || []){
      if(!dock.isConnected) break;
      const b = document.createElement('div'); b.className = 'dlg-line';
      b.innerHTML = `<span class="dlg-portrait dlg-portrait-ico">${esc(ln.icon || '💬')}</span><div class="dlg-body"><div class="dlg-name">${esc(ln.name || ln.who)}</div><div class="dlg-text">${esc(ln.text)}</div></div>`;
      lines.appendChild(b); while(lines.children.length > max) lines.firstElementChild.remove();
      const st = S.line(b, ln, {id, script, sp:{people:ln.people}, host, mul:opts.mul});
      await wait((st ? st.ms : 0) + (opts.hold != null ? opts.hold : 900));
    }
    await wait(opts.tail != null ? opts.tail : 500);
    S.end(id); dock.remove();
  })();
};
})(typeof window !== 'undefined' ? window : globalThis);
}
__bwLateIn.mods=1;
