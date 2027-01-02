
const IB_SVG = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
  sort: '<path d="M8 20V5M4 9l4-4 4 4M16 4v15M12 15l4 4 4-4"/>',
  filters: '<path d="M3 5h18l-7 8v6l-4-2v-4z"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'
};;
const TRANSFORM_ICON = {lycanthropy: '🐺', gilded: '🪙', championed: '🏆', veteran: '⭐', enraged: '💢', matured: '🌾'};;
const GI_HUNTER_WORD = {weaker: ()=> TX('ui.hunter-vs-weaker'), wounded: ()=> TX('ui.hunter-vs-wounded'), frozen: ()=> TX('ui.hunter-vs-frozen'), weak: ()=> TX('ui.hunter-vs-weak'), poison: ()=> TX('ui.hunter-vs-poison'), bleed: ()=> TX('ui.hunter-vs-bleed'), wet: ()=> TX('ui.hunter-vs-wet'), exposed: ()=> TX('ui.hunter-vs-exposed')};;
const EN7_TIP_ACTS = ['arrow', 'missile', 'damage'];;
const N1_PARAM_KEYS = new Set(['nursingWho', 'nursingBerries', 'injuredDeadly']);;
const CUSTOM_SPEECH_CHANCE = 1/3;;
const TAG_SUGGESTIONS = [
  'Insect','Mammal','Bird','Reptile','Amphibian','Fish','Arachnid','Crustacean','Mollusk','Mythical','Undead',
  'Deep Sea','Forest','Mountain','Desert','Arctic','Plains','Swamp','Cave','Sky','Ruins','River',
];;
const BAL2_FIRST_RARE_MAP = 5;;
const SKILL_COUNTERS = {
  changeling: ['keenEye'],
  flying: ['reach', 'boomerang'],
  armor: ['pierce', 'perforate', 'poison', 'puncture'],
  shell: ['pierce', 'perforate'],
  evasive: ['sweep', 'fork', 'fencing', 'keenSense'  ],
  stealth: ['guardian'],
  swarm: ['sweep', 'fork', 'defiance'],
  poison: ['cure'],
  bleed: ['regen', 'bloom', 'nursing'  ],
  guardian: ['stealth'],
  undead: ['exileAns'],
};;
const SKILL_COUNTER_EXTRA = {exileAns: '🌫 Exile'};;
const DMG_ELEMENT = {heat:'fire', cold:'ice', shock:'shock', water:'water', poison:'poison', acid:'acid', magic:'magic'};;
const skillNameHTML = (key, name)=> elMark(SKILL_ELEMENT[key], escapeHtml(name));;
const KW_RES_TIP = {Lumber:'ui.up1-gloss-lumber', Stone:'ui.up1-gloss-res', Metal:'ui.up1-gloss-res', Grace:'ui.up1-gloss-res', Prayer:'ui.up1-gloss-res', Darkness:'ui.up1-gloss-res', Echoes:'ui.up1-gloss-res', 'Elemental Energy':'ui.up1-gloss-res', Uranium:'ui.up1-gloss-res'};;
const _kwG = new Map();;
const LEGENDARY_GOLD = '#c99a22';;
const SKILL_DEFS_ONLY_LINES = ['freeze', 'sleep', 'paralyze', 'blind', 'tipsy', 'confuse', 'shock', 'stagger', 'chained', 'undead'  , 'thanatosis'  ];;
const SKILL_Q_TIP = "Something about this card you'll learn soon.";;
const SKILL_NEW_SKIP = new Set(['crepuscular', 'nocturnal']);;
const BT3_TRIGGER_KEY = /^(triggers|on(Death|Attacked|Spawn|Ready)\w*)$/;;
const bt3Foe = d=> d && Object.assign({}, d, {_foe: true});;
const CREATURE_RANK_TEXT = {1:'first of the great beasts', 2:'second only to Dragons', 3:'third, after Dragons, Leviathans and Dragon-Turtles'};;
const BASE_GAME_MAPS = 21;;
const CODEX_TIER_THEMES = ['The Wildwood', 'The Far Reaches', 'The Old Powers', 'The Edge of the Map'];;
const ENG28_ONE_SHOT = new Set(['onReadyDamage', 'rocket', 'fireball', 'meteor', 'chilli', 'converge', 'stockpile', 'delivery', 'missile', 'render', 'pearl']);;
const ANIMAL_GROUPS = __BW_J.ANIMAL_GROUPS;;
const ANIMAL_SUBTYPE_ICON = {ghost:'👻', spirit:'✨', elemental:'🔥', undead:'💀', construct:'🗿', structure:'🏗️', fiend:'😈', conjured:'🌀', plant:'🌿', fungus:'🍄',
  mythic:'🐉', changeling:'🎭', were:'🌕', mutant:'🧬', glitch:'▦'};;
const animalCap = s=> String(s || '').replace(/^\w/, c=> c.toUpperCase());;
const SUBFACTIONS = {
  'gnawed': {icon: '🐀', name: ()=> TX('ui.subfac-gnawed'), blurb: ()=> TX('ui.subfac-gnawed-blurb')},
  'tidefolk': {icon: '🌊', name: ()=> TX('ui.subfac-tidefolk'), blurb: ()=> TX('ui.subfac-tidefolk-blurb')},
  'thieves-guild': {icon: '🦝', name: ()=> TX('ui.subfac-thieves-guild'), blurb: ()=> TX('ui.subfac-thieves-guild-blurb')},
  'kindlers': {icon: '🔥', name: ()=> TX('ui.subfac-kindlers'), blurb: ()=> TX('ui.subfac-kindlers-blurb')},
  'lantern-athenaeum': {icon: '🏮', name: ()=> TX('ui.subfac-lantern-athenaeum'), blurb: ()=> TX('ui.subfac-lantern-athenaeum-blurb')},
  'hollow-tithe': {icon: '😈', name: ()=> TX('ui.subfac-hollow-tithe'), blurb: ()=> TX('ui.subfac-hollow-tithe-blurb')},
  'dune-chorus': {icon: '🦎', name: ()=> TX('ui.subfac-dune-chorus'), blurb: ()=> TX('ui.subfac-dune-chorus-blurb')},
};;
const ANIMAL_TYPE_ARCHETYPES = ['Cetacean','Insect','Arachnid','Reptile','Cephalopod','Ape','Fish'];;
const GEO_TYPE_ARCHETYPES = ['River','Ocean','Desert','Frost','Rainforest','Savanna','Tundra','Coral Reef','Mountain','Swamp','Volcanic','Taiga','Coastal','Mangrove','Cave'];;
const MECH_LINE_LABEL = {none:'None', grace:'Ecclesia', exile:'Scrapper', devilry:'Devilry', evolution:TX('ui.arch-evomax')};;
const CODEX_AHEAD_PX = 150;;
const codexTileCache = new Map();;
const CODEX_KINDS = [
  {key:'creature', icon:'🐾', label:()=> TX('ui.ux-kind-creature')},
  {key:'structure', icon:'🏯', label:()=> TX('ui.ux-kind-structure')},
  {key:'spell', icon:'📜', label:()=> TX('ui.ux-kind-spell')},
  {key:'equipment', icon:'🛡️', label:()=> TX('ui.ux-kind-equipment')},
  {key:'bramble', icon:'🌿', label:()=> TX('ui.ux-kind-bramble')},
];;
const U4_FILTER_SELECTS = ['cxArch', 'cxAnimal', 'cxPhylum', 'cxRarity', 'cxSeries', 'cxSub', 'cxMechLine', 'brFx', 'brOwn'];;
const codexFamilyName = id=> id === 'fireBolt' ? TX('ui.skn-bolt') : id === 'sleepPowder' ? TX('ui.skn-powder') : codexSkillName(id);;
const skillBareLabel = l=> String(l || '').replace(/\s*(\{.*|\(.*|\s[–—-]\s.*)$/, '').trim().toLowerCase();;
const SKILL_AGGREGATES = [
  {id:'lumber', icon:'🪵', label:()=> TX('ui.tx-agg-lumber'), re:/\blumber\b/i},
  {id:'stone', icon:'🪨', label:()=> TX('ui.tx-agg-stone'), re:/\bstone\b/i},
  {id:'metal', icon:'⚙️', label:()=> TX('ui.tx-agg-metal'), re:/\b(metal|ore)\b/i},
  {id:'resources', icon:'💰', label:()=> TX('ui.tx-agg-resources'), re:/\b(lumber|stone|metal|grace|prayer|dark points?|echo(es)?|elemental energy|uranium|gold|berr(y|ies)|resources?)\b/i},
  {id:'damage', icon:'💥', label:()=> TX('ui.tx-agg-damage'), re:/\b(deals?|dealt|deal damage|damage to|bonus damage|extra damage|more damage|double damage|damage back|strikes?|attacks? twice|pierc\w*|missile|barrage|arrows?)\b/i},
  {id:'heal', icon:'💚', label:()=> TX('ui.tx-agg-heal'), re:/\b(heal|heals|healed|healing|regenerat\w*|regen|mend\w*|lifesteal|leech\w*|restor\w*|cure[sd]?)\b/i},
  {id:'status', icon:'🌀', label:()=> TX('ui.tx-agg-status'), re:/\b(poison\w*|bleed\w*|bled|decay\w*|corrode\w*|freez\w*|frozen|sleep|asleep|paraly\w*|stun\w*|blind\w*|tipsy|confuse\w*|shock\w*|stagger\w*|expose\w*|bound|bind|web\w*|toxin|scar\w*|irradiat\w*|wet|brittle|silence\w*|exhaust\w*|petrif\w*|vulnerable|stench)\b/i},
  {id:'movement', icon:'↔️', label:()=> TX('ui.tx-agg-movement'), re:/\b(move[sd]?|moving|swap\w*|jump\w*|leap\w*|slides?|switch(es)? places|closes? its gaps|rides?|converge|teleport\w*|knock\w* back|pushe[sd]?(?! back)|pull(s|ed)? (it|them|the|an?|every|each))\b/i},
  {id:'summon', icon:'🥚', label:()=> TX('ui.tx-agg-summon'), re:/\b(summon\w*|spawn\w*|hatch\w*|duplicate\w*|sprouts?|calls? up)\b/i},
  {id:'defense', icon:'🛡️', label:()=> TX('ui.tx-agg-defense'), re:/\b(armou?r|shield\w*|guardian|evasive|evade\w*|dodge\w*|less damage|half damage|taunt|block\w*|immune|invincible|shell|bulwark|reflect\w*|protect\w*)\b/i},
  {id:'daynight', icon:'🌗', label:()=> TX('ui.tx-agg-daynight'), re:/\b(day|by day|night|twilight|dusk|dawn|moon|sun|diurnal|nocturnal|crepuscular)\b/i},
  {id:'tide', icon:'🌊', label:()=> TX('ui.tx-agg-tide'), re:/\b(tide|flood|ebb|wet|water|swim\w*|wave)\b/i},
  {id:'cards', icon:'🃏', label:()=> TX('ui.tx-agg-cards'), re:/\b(draws?|in (your|their) hand|from (your|their) hand|discard\w*|pitch(es|ed|ing)?|graveyard|exile[sd]?)\b/i},
];;
const cardAggMemo = typeof WeakMap !== 'undefined' ? new WeakMap() : null;;
const CODEX_TURN_MS = 760;;
const RAID_GROUND = {goliath:'mabyss', 'the-drowned-colossus':'mabyss', 'the-orca-vanguard-king':'mabyss', 'the-frost-yeti-king':'m6', 'the-glacial-ape-king':'mi',
  'the-avalanche-colossus':'m10', 'the-deep-troll-king':'m4', 'the-cave-warlord':'mn', 'the-savanna-warlord':'m5', 'wound-reavers-domain':'m8', 'the-phoenix-ember-king':'m11',
  'the-rootworm-hive-mind':'mo', 'the-hollow-oath':'m21', 'the-warhorse-sovereign':'m23'};;
const sceneCls = id => SCENE_OF_MAP[id] ? ' scene-' + SCENE_OF_MAP[id] : '';;
const ART19_REUSE = {mwg:'mp', mbb:'my', mjr:'mk', mif:'m6'};;
const SPAWN_ONLY_TOOLTIP = "Nest-born — hatched into play by another card, never drafted or bought on its own";;
const SHIELD_MARK = {up:'<path class="mk" d="M10 6.5v8M6 10.5h8"/>', down:'<path class="mk" d="M11.5 2 8 9.5l4 2.5-3 8.5"/>', magic:'<path class="mk fill" d="M10 5.5 14 10.5l-4 5-4-5z"/>'};;
const PIPS2_ARRIVAL = new Set(['gash', 'prepare', 'excavate', 'unearth'  , 'earthquake', 'rainmaker', 'offspring', 'brood', 'mimic', 'tiny'  ,
  'dart', 'poisonDart', 'iceDart', 'fireDart', 'serratedDart', 'injured'  ]);;
const PIPS2_READY_ONLY = new Set(['snipe', 'bola', 'poisonPowder', 'paralysisPowder', 'sleepPowder', 'counterattack'  ,
  'blast', 'fireBlast', 'waterBlast', 'poisonBlast', 'shockBlast', 'serratedArrow', 'poisonArrow', 'harden', 'embolden', 'enfeeble', 'brittle', 'haste'  ]);;
const PIPS3_SPENT = {pounce: c=> c.pounceSpent, remember: c=> c.rememberSpent, undead: c=> c.revivedOnce, helmet: c=> c.helmetGone, endurance: c=> c.enduranceUsed  , ink: c=> c.inkUsed  };;
const BASIC_SKILL_HINTS = ['flying', 'taunt', 'armor', 'shield', 'poison', 'bleed', 'thorns', 'stealth'];;
const PLANNED_SKILLS = [
  {id:'symbiosis', name:'Symbiosis {Type}', fav:1}, {id:'sentinel', name:'Sentinel', fav:1},
  {id:'autotomy', name:'Autotomy'}, {id:'brood', name:'Brood Parasite'}, {id:'migration', name:'Migration'}, {id:'mobbing', name:'Mobbing'}, {id:'imprint', name:'Imprint'},
  {id:'laststing', name:'Last Sting'}, {id:'deathroll', name:'Death Roll'}, {id:'baitball', name:'Bait Ball'},
  {id:'infest', name:'Infest', tbc:'n-infest'}, {id:'overwhelm', name:'Overwhelm', tbc:'n-overwhelm'},
  {id:'fightorflight', name:'Fight or Flight – {A} or {B}'}, {id:'sniffout', name:'Sniff Out N'},
  {id:'shoo', name:'Shoo'},
  {id:'burrowback', name:'Burrow Back'}, {id:'burrs', name:'Burrs N'}, {id:'trailblaze', name:'Trailblaze N'}, {id:'magpie', name:'Magpie'},
  {id:'hush', name:'Hush'}, {id:'cleankill', name:'Clean Kill'}, {id:'muffle', name:'Muffle'}
];;
const SKMAP_PAST = [
  ['Sketch 11-14', "0 Flying, Diurnal, Swarm, Slow | 1 Regenerate, Guardian, Forage, Pickpocket | 2 Tide, Shell, Crab Claws, Armor, Inspiring, Molting | 3 Arrow, Pounce, Reach, Swift, Evasive | 4 Bleed, Dive, Heal | 5 Bulwark, Ambush, Poison | 6 Harbinger, Cure, Leech, Constrict, Petrify, Rupture | 7 Poison Barbs, Paralysis, Sleep, Brood, Poison Gas, Web | 8 Keen Sense, Echolocate, Illuminate, Invisible, Darksight, Stealth | 9 Pressure, Tangleweed, Warcry, Volley | 10 Chain Lightning, Wave, Dive | 11 Daunt, Rend | 12 Thorns, Recoil, Stench, Amore, Dynamite, Rampart | 13 Predator, Carnage, Breach, Banana, Timbered, Cleave, Gash | 14 Prey, Stampede, Snipe, Mighty, Heat | 15 Trap, Bola, Blitz, Carrion, Lasso | 16 Hibernate, Frostbite, Frost Bolt, Lumberjack | 17 Pack, Pack Leader, Taunt, Cold, Momentum | 18 Acid, Brittle, Burrow, Shield, Fragile, Friction | 19 Smoke Screen, Immolation, Force of Nature | 20 Fireball, Earthquake, Fire Bolt, Meteor"],
  ['Map list 11-07', "1 Flying, Diurnal, Forage, Quick, Swarm | 2 Nocturnal, Tide, Crab Claws, Evasive, Armor | 3 Pounce, Arrow, Reach | 4 Venomous, Bloom, Regenerate | 5 Ambush, Bulwark, Bleed | 6 Leech, Weaken, Cure | 7 Sleep Powder, Paralysis Powder | 9 Taunt, Fork, Rampart"],
  ['THEME2 10-28', "0 Flying, Armor, Swarm, Quick | 1 Bounty, Keen Sense, Lumberjack | 2 Tide, Crab Claws, Shield, Shell | 3 Diurnal, Reload, Pounce, Mountain Climber | 4 Venomous, Bulwark, Cower | 6 Remember, Detonate, Invisible, Daunt | 7 Rage, Decay, Meiosis, Progeny | 8 Sonar, Leech, On ready damage, Purblind | 9 Acid Bolt, Diurnal | 10 Fork, Gash, Trident, Pierce | 11 Arrow, Fletcher, Avalanche, Frostbite | 12 Backstab, Predator, Confuse, Sprout | 13 Keen Eye, Fast Forward, Berserk, Perforate | 14 Night-blind, Executioner, Twin Shot, Drunk | 15 Bulldoze, Stampede, Converge, Speed | 16 Pack, Pack Leader | 17 Earthquake, King, Poison Bolt, Pack Howl | 18 Dry, Haste, Trap, Tornado | 19 Spitfire, Landslide, Volley, Scar | 20 Fire Arrow, Carrion"],
  ['Claude 11-15', "0 Flying, Diurnal, Swarm | 1 Regeneration, Guardian, Foraging, Twin Strike | 2 Tide, Armor, Crab Claws, Nocturnal | 3 Arrow, Pounce, Swift, Evasive | 4 Bleed, Bloom, Inspiring | 5 Ambush, Strangle/Constrict, Parasite, Helmet | 6 Harbinger, Leech, Weaken, Corrode | 7 Poison Barbs, Web, Meiosis, Broodkeeper | 8 Darksight, Keen Sense, Feeble | 9 Trident, Fork, Pierce, Herald | 10 Twin Shot, Octolash | 11 Fletcher, Scare | 12 Thorns, Recoil | 13 Cleave, Herbalist | 14 Stampede, Mighty | 15 Trap, Pitchfork | 16 Sturdy, Lone Wolf | 17 Pack, Momentum | 18 Shield, Acid | 19 Smoke Bomb, Last Stand | 20 Carrion, Siege"]
];;
const MAP_SPECIAL_SKILL_NAMES = {1: ['Esprit'], 2: ['Loyal'], 5: ['Fencing'], 6: ['Bulwark'], 7: ['Smoke Bomb'], 8: ['Broodmother'], 10: ['Dynamite'], 12: ['Carnage'], 14: ['Trident', 'Octolash'], 16: ['Fortify'], 17: ['Siege'], 22: ['Frost-Bite']  , 46: ['Fletcher']};;
const SKILL_DETAIL_CARDS = 12;;
const MCX_LAST_W1 = 40;;
const CARD_STATS_FIELDS = [
  {k:'mt', label:'Matches', icon:'🗓️'},
  {k:'p',  label:'Times played', icon:'🃏', stat:'played'},
  {k:'d',  label:'Times died', icon:'💀', stat:'deaths'},
  {k:'dd', label:'Damage dealt', icon:'⚔️', stat:'dealt'},
  {k:'dt', label:'Damage taken', icon:'🛡️', stat:'taken'},
  {k:'k',  label:'Kills', icon:'🎯', stat:'kills'},
  {k:'fd', label:'Bramble damage', icon:'🏰', stat:'faceDamage'},
  {k:'hl', label:'Health healed', icon:'💚'},
  {k:'lm', label:'Lumber generated', icon:'🪵', stat:'lumberGenerated'},
  {k:'gr', label:'Grace generated', icon:'🕊️', stat:'graceGenerated'},
  {k:'dv', label:'Devilry generated', icon:'😈', stat:'devilryGenerated'},
  {k:'pz', label:'Poison applied', icon:'☠️', stat:'poisonApplied'},
  {k:'tk', label:'Tokens summoned', icon:'✨', stat:'spawnedTokens'},
  {k:'th', label:'Thorns damage', icon:'🌵', stat:'thornsDealt'},
  {k:'rv', label:'Revives', icon:'🔁'},
  {k:'rd', label:'Times Ready', icon:'⏳'},
  {k:'sh', label:'Shots fired', icon:'🏹'},
  {k:'ht', label:'Times hatched', icon:'🐣', stat:'hatched'},
];;
const CARD_STATS_IX = Object.fromEntries(CARD_STATS_FIELDS.map((f, i)=> [f.k, i]));;
const myPlay = ev=> !!ev && ev.type === 'play' && (ev.side === 'A' || ev.side === 1);;
const MATCH_HISTORY_MODE_LABEL = {ai:'Quick Battle', pvp:'PvP', async:'Async Arena', gauntlet:'Gauntlet', raidOnline:'Online Raid', raidOffline:'Raid', liveRanked:'Ranked 1v1 (Live)'};;
const ui27AchvCardsPending = [];;
const UI36_CARDS_KEY = 'bramblewood_arena_achv_cards_v1';;
const ACHV_TIER = {1:'bronze', 2:'silver', 3:'gold', 4:'dragon'};;
const ACHV_CLAIM_ALL_MAP = 15;;
const DEVICE_SETTING_KEYS = /^(bw_(music|sfx|voice|master)Volume|bw_soundReduced|bramblewood_fx_level|bramblewood_deck_stackfx)$/;;
const SYNC2_SPEND_WAIT_MS = 2000;;
const GOOGLE_CLIENT_ID = '871693115882-bhdr13re9l3ejo9c6alsh81nms45uk68.apps.googleusercontent.com';;
const GSI_SRC = 'https://accounts.google.com/gsi/client';;
const GOOGLE_G_SVG = '<svg class="gsi-logo" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';;
const RANK_TIERS = ['Sprout','Sapling','Thicket','Heartwood','Elderwood','Starwood'];;
const RANK_Z_EDGES = [-1.5, -0.75, 0, 0.75, 1.5];;
const BRAMBLE_WIN_BLOSSOMS = {skirmish: 4, elite: 8, miniboss: 8, boss: 15, raidboss: 20, finalboss: 30};;
const FACILITY_UPGRADE_PLACES = [{place:'forge', icon:'🔨', get label(){ return TX('ui.place-forge'); }}, {place:'nest', icon:'🪺', get label(){ return TX('ui.place-nest'); }}, {place:'tavern', icon:'🍺', get label(){ return TX('ui.place-tavern'); }}];;
const todayKey = ()=>{ const d = new Date(); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; };;
const LEVEL_STEPS = {1:null, 2:'minor', 3:null, 4:'major', 5:null, 6:null, 7:'major', 8:null, 9:null, 10:'major', 11:'major'};;
const LEVEL_STEP_GAIN = {major:0.10, minor:0.05};;
const PP3_LEVEL1_BASE = new Set(['bee-knight', 'forager-ant']);;
const LUMBER_LESSON_FLAG = 'lesson:lumber';;
const LUMBER_NUDGE_KEY = 'bramblewood_lumber_nudges_v1';;
const RARITY_RING_WORD = {rare:'blue', veryrare:'light blue', superrare:'teal', epic:'purple', heroic:'orange', unique:'amber', legendary:'yellow', mythic:'red', ancient:'deep blue', divine:'white', void:'purple-grey', daemonic:'black'};;
const DISENCHANT_PCT = {starter:0.25, common:0.25, uncommon:0.55, rare:1.15, veryrare:1.75, superrare:2.4, epic:3.25, heroic:4.1, unique:5.0, legendary:6.2, mythic:7.3, ancient:8.5, divine:10};;
const FINISH_BONUS = {rainbow:2, pearl:1, nacre:1, cosmos:3, prism:2, hex:2, etched:2, ice:2, reverse:1, gold:3, lattice:2, starlight:1, aurora:3, galaxy:3, molten:3, frost:2, oilslick:2, sakura:2, sparkle:2, scanline:2, old:3};;
const BASE_CARD_LEVEL_CAP = 4;;
const FORGE_TIER_KEY = 'bramblewood_forge_tier_v1';;
const CASTLE_DROP_CHANCE = {skirmish:0.03, elite:0.06, boss:0.10, finalboss:0.10};;
const BRAMBLE_ORIGINS = [
  {key:'player', icon:'🏰', label:()=> TX('ui.ux2-br-player')},
  {key:'skirmish', icon:'⚔️', label:()=> TX('ui.ux2-br-skirmish')},
  {key:'boss', icon:'👑', label:()=> TX('ui.ux2-br-boss')},
  {key:'raid', icon:'🐙', label:()=> TX('ui.ux2-br-raid')},
  {key:'tower', icon:'🗼', label:()=> TX('ui.ux2-br-tower')},
];;
const BRAMBLE_FX = [
  {key:'startGold', icon:'🪵', label:()=> TX('ui.ux2-fx-start-lumber')},
  {key:'castleLumberEvery', icon:'🪵', label:()=> TX('ui.ux2-fx-lumber-time')},
  {key:'firstUnitAtkBonus', icon:'⚔️', label:()=> TX('ui.ux2-fx-first-atk')},
  {key:'leaderBoon', icon:'🚩', label:()=> TX('ui.eng26-fx-leader')},
  {key:'unitHpBonus', icon:'❤️', label:()=> TX('ui.ux2-fx-unit-hp')},
  {key:'unitAtkBonus', icon:'⚔️', label:()=> TX('ui.eng27-fx-unit-atk')},
  {key:'flyerAtkBonus', icon:'🪽', label:()=> TX('ui.ux2-fx-flyer-atk')},
  {key:'habitatBonus', icon:'🌴', label:()=> TX('ui.c18-fx-habitat')},
  {key:'castleRegen', icon:'💚', label:()=> TX('ui.ux2-fx-regen')},
  {key:'enemyWaitBonus', icon:'⏳', label:()=> TX('ui.ux2-fx-enemy-wait')},
  {key:'castleBolt', icon:'🏹', label:()=> TX('ui.ux2-fx-bolt')},
  {key:'aimedBolt', icon:'🎯', label:()=> TX('ui.eng23-bolt-name')}, {key:'feed', icon:'🍖', label:()=> TX('ui.eng23-feed-name')},
  {key:'castleThorns', icon:'🌵', label:()=> TX('ui.ux2-fx-thorns')},
  {key:'herbRefinery', icon:'🌿', label:()=> TX('ui.ux2-fx-herb')},
  {key:'castleSpawn', icon:'🐣', label:()=> TX('ui.ux2-fx-spawn')},
  {key:'smack', icon:'🦑', label:()=> TX('ui.ux2-fx-smack')},
  {key:'sweep', icon:'🌊', label:()=> TX('ui.ux2-fx-sweep')},
  {key:'none', icon:'▫️', label:()=> TX('ui.ux2-fx-none')},
];;
const DECK_SLOTS_KEY = 'bramblewood_deck_slots_v1';;
const DECK_SLOT_STEPS = [
  {slot:2, cost:{dust:150, gold:150}},
  {slot:3, cost:{dust:300, gold:250}},
  {slot:4, map:15, cost:{dust:600, gold:350, mats:{'river-pearl':1, 'tempering-stone':1}}},
  {slot:5, map:21, cost:{dust:900, gold:450, mats:{'ember-core':1}}},
  {slot:6, map:27, cost:{dust:1200, gold:600, mats:{'ember-core':2}}},
  {slot:7, map:33, cost:{dust:1500, gold:750, mats:{'strange-materia':1, 'ember-core':1}}},
];;
const HERO_SKILL_LEVELS = [5, 15, 30, 50, 75, 100];;
const HERO_COSTS = {atk: 5, hp: 1, speed: 25};;
const SOCKET_REMOVE_RETURNS = true;;
const GEM_FUSE_COST = {dust: 30, gold: 0};;
const DECK_CODE_PREFIX = 'BWD1:';;
const GAUNTLET_GOAL = 10;;
const LIVE_REPORT_RETRY_MS = 125000;;
const LIVE_GHOST_TTL_MS = 3*60*1000;;
const dlgMapNow = ()=> !matchState && currentTab === 'play' && playSubTab === 'conquest' ? conquestSelectedMap : null;;
const AFK_LINES = ['Looks like you\'re busy. I\'ll come back later.', 'No rush. I\'ll be around — find me when you\'re ready.', 'Another time, then. I\'ll wait here.'];;
const dialogueLastPlayed = {};;
const dlgTipKey = ()=>{ const s = document.querySelector('#playSubBody [data-screen]'); return [currentTab, playSubTab, s ? s.dataset.screen : '', !!matchState && !matchState.over].join(); };;
const UNCHARTED_LOCK = 'Unlocks beyond the charted maps';;
const EN5_LESSON_DIALOGUE = /^(lesson_|tut_|pitch_lesson|pitch_spent|training_wheels)/;;
const FIX3_AGAIN_MS = 20000;;
const AREA_SPRITE_OF = {arena:'arena', nest:'nest', forge:'forge', market:'market', raid:'raid', coop:'dungeon'};;
const UIP1_SKULL = '<svg viewBox="0 0 100 120" class="uip1-skull" aria-hidden="true"><path fill="#e9e2cf" d="M50 8C22 8 10 30 12 52c1 10 6 16 12 20v20q0 6 6 6h40q6 0 6-6V72c6-4 11-10 12-20C90 30 78 8 50 8z"/><circle cx="36" cy="55" r="11" fill="#05080b"/><circle cx="64" cy="55" r="11" fill="#05080b"/><path fill="#05080b" d="M50 66l-6 14h12z"/><path stroke="#05080b" stroke-width="2.5" d="M38 98V86M50 98V86M62 98V86"/></svg>';;
const UIP1_JUNGLE_MAPS = new Set(['my']);;
const WANDERER_DISCOUNT = 0.25;;
const CPU_SMART_KINDS = new Set(['elite','champion','miniboss','subboss','boss','dungeon','worldboss','raidboss','megaraid','finalboss']);;
const CPU_BRAMBLE_PASSIVE = {my:'canopy-bower'};;
const SIDE_MAP_AHEAD = 1;;
const ROAD_CURVE_BOSSY = new Set(['boss', 'miniboss', 'subboss', 'finalboss', 'worldboss']);;
const ROAD_CURVE_SIDE_DR = 0.19;;
const ROAD_CURVE_LINE = {from: 20, to: 50, floor: .05, first: [.90, .30], last: [.60, .20], miniboss: [.50, .18], boss: [.40, .12], bossBand: [.30, .49], map0Boss: .45};;
const ROAD_CURVE_SERIES = [{from: 41, to: 60, ref: '21-40', first: [.80, .75], last: [.55, .50], miniboss: [.45, .40], boss: [.35, .30]}];;
const NIGHT_MAPS = new Set(['m4', 'mg', 'm8', 'mt', 'mj', 'mjd']);;
const TIER_NUMERAL = ['', 'I', 'II', 'III'];;
const WINRATE_REF_DECKS = __BW_J.WINRATE_REF_DECKS;;
const LEVEL_STAT_STEPS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];;
const FORGE_MEAN_GAIN = [[0, 1], [0.025, 2], [0.026, 3], [0.184, 4], [0.184, 5], [0.192, 6], [0.391, 7], [0.392, 8], [0.402, 9], [0.607, 10], [0.71, 11]];;
const LEGACY_LEVEL_GAIN = [[0, 1], [0.10, 3], [0.20, 6], [0.30, 9], [0.35, 10], [0.45, 11]];;
const REF_PREPARED_SIGHT = {max: 2, cards: ['star-nosed-mole', 'cave-olm']};;
const MEDAL_ICONS = ['🥉','🥈','🥇','💠'];;
const QUEST_SHOWN_RANKS = new Set(['A','S','SS','SSS']);;
const QUEST_KIT_ITEMS = {daily:{A:1, S:1, SS:2, SSS:3}, weekly:[3, 2, 1]};;
const QUEST_RAID_TICKET_CHANCE = {S:0.4, SS:0.6, SSS:1};;
const QUEST_ICON = {energyConquest:'⚡', pvpTickets:'🎟️', unitsDefeated:'⚔️', wins:'🏆', conquestWins:'🗺️', pvpWins:'🥊', raidsJoined:'🐙'};;
const QUEST_SEEN_KEY = 'bramblewood_quest_seen_v1';;
const ECON3_NOTE_FALL_MS = 760;;
const _abPoolCache = {};;
const PVP_RECENT_KEY = 'bramblewood_pvp_recent_owners_v1';;
const RAID_PREVIEWS = [
  { id:'preview-tideclaw', icon:'🏖️', name:'Tideclaw, the Low-Tide King', blurb:'Something enormous drags itself up the sand at low tide. Nobody has stayed long enough to sketch it properly.' },
  { id:'preview-embermaw', icon:'🌋', name:'???', blurb:'Scouts report heat shimmer and a roar that carries for miles. They did not get closer.' },
  { id:'preview-nightwing', icon:'🌙', name:'???', blurb:'Something with wings that only hunts after the last torch goes out.' },
  { id:'preview-ironclad', icon:'⚙️', name:'???', blurb:'Fully armored, front to back. Rumor says there is no soft angle to try.' },
];;
const SSS_FAST_ROUND = 8;;
const mfxState = {last: 0, stamps: [], per: {}};;
const crystalSpots = {};;
const UI_FLAGS_KEY = 'bramblewood_ui_flags_v1';;
const UI_FLAG_DEFAULTS = {newSkillRibbon:false};;
const XREF_KEY_RE = /^\d+(?:-[A-Z])?-REF$/;;
const SKIRM_SPECIAL_ODDS = 0.25;;
const SKIRM_YOU_KEY = 'bramblewood_skirm_you_v2';;
const TUT_MAP_OPEN_KEY = 'bramblewood_tut_map_opened_v1';;
const DAILY_DUNGEON_PAY = {mm: {dust: 69, gold: 46}, muc: {blossoms: 63}};;
const DAILY_DUNGEON_WEEK = {keysPerDay: 3, mondayKeys: 1, dungeons: 2};;
const DUNGEON_KEY_CAP_STEPS = [
  {cap:4, cost:{gold:800, dust:400}, strange:1},
  {cap:5, cost:{gold:2000, dust:1000}, strange:1},
];;
const GD_LIVE_MAX_BEFORE_SQL = 2;;
const GD_PEER_KEY = 'bramblewood_gd_peer_v1';;
const GD_LOCAL_CODES_KEY = 'bramblewood_gd_local_codes';;
const GD_LEDGER_KEY = 'bramblewood_gd_ledger_v1';;
const DUNGEON1_PACE = {sameRow: 2, nextRow: 1.4, singleBeat: 900, singleBeatLow: 420};;
const CARD_REWARD_CLAIMED_KEY = 'bramblewood_card_rewards_claimed_v1';;
const CARD_REWARD_GOT_KEY = 'bramblewood_card_rewards_got_v1';;
const TEACH_KEYS = ['flying', 'swimmer', 'diurnal'];;
const MULTI_SWAP_FIRST_FLAG = 'swap:multiFirst';;
const MULTI_SWAP_AGAIN_MS = 800;;
const RAID_BOSSES = __BW_J.RAID_BOSSES;;
const raidInstanceAsked = {};;
const _raidNowCache = {};;
const RAID_CLAIM_CUR_WEIGHT = {gold:1, dust:2, metal:3, gems:3, kroon:3};;
const RAID_CLAIM_CARD_WEIGHT = {starter:2, common:2, uncommon:3, rare:3, veryrare:4, superrare:4, epic:4, heroic:5, legendary:5, mythic:5};;
const raidAllyCache = {};;
const raidBRCache = new Map();;
const RAID_BOSS_UNIT_NAMES = {'kraken-spawnling':'Kraken Brute', 'goliath-tentacle':'Crushing Tentacle', 'humpback-elder':'Leviathan Elder', 'orca-vanguard':'Orca Warlord',
  'goliath-broodmother':'Broodmother Ascendant', 'vampire-squid':'Vampyre Matriarch', 'coral-reef-shark':'Reef Tyrant', 'glass-octopus':'Mirror Octopus', 'abyss-lantern-squid':'Abyssal Beacon'};;
const RAID_BRAMBLES = {goliath: {nameTx: ()=> TX('ui.u3-goliath-bramble'), icon:'🪸', art:'assets/raids/krakens-reef.svg?v=4dd834f755',
  parts: {core: {nameTx: ()=> TX('ui.goliath-core-bramble'), icon:'🌊'}}}};;
const RAID_ROW_DECK_SIZE = 20;;
const RAID_COLUMN_STAGGER_MS = 250;;
const RAID_COLUMN_STAGGER_LOW_MS = 150;;
const RAID_SMACK_BACK_CHANCE = 2/3;;
const RAID_ATTEMPT_PAY = {goldPer: 24, dustPer: 95};;
const PG_STARTER_TOP_UP = ['pond-duck', 'acorn-chipmunk', 'cottontail', 'chipmunk-forager', 'river-carp', 'burrow-rabbit', 'meadow-rabbit', 'duckling', 'harvest-mouse', 'sheep', 'garden-snail', 'earthworm', 'guppy'];;
const TUTORIAL_COST1_IDS = { otters: ['lucky-hopper','chipmunk-cavalry','jackrabbit-sprinter'], hummingbirds: ['dominion-nestguard'] };;
const TUTORIAL_COMBO_IDS = { otters: ['monarch-wingblade','termite-mound','swarm-matriarch','migration-leader'], hummingbirds: ['dominion-nestguard'] };;
const TUTORIAL_WAIT_CONTRAST_IDS = { hummingbirds: ['sunthroat-courier','voidfeather-scout'] };;
const TUTORIAL_STAGE_META = [
  null,
  {title:TX('tutorial.tutorial'), teaches:TX('tutorial.the-basics'), lesson:TX('tutorial.play-cards-attack-and-chip-away')},
  {title:TX('tutorial.tutorial-part-2'), teaches:TX('tutorial.your-leader-the-sky-and-castle'), lesson:TX('tutorial.summon-your-leader-when-you-can')},
  {title:TX('tutorial.build-your-bench'), teaches:TX('tutorial.arranging-your-deck'), lesson:TX('tutorial.pick-your-own-lineup-from-this')},
  {title:TX('tutorial.patience-pays'), teaches:TX('tutorial.wait-1-monsters'), lesson:TX('tutorial.these-come-in-strong-but-need')},
  {title:TX('tutorial.spend-wisely'), teaches:TX('tutorial.cost-1-lumber-monsters'), lesson:TX('tutorial.bigger-bodies-but-you-have-to')},
  {title:TX('tutorial.best-of-both'), teaches:TX('tutorial.combining-wait-and-cost'), lesson:TX('tutorial.the-strongest-cards-ask-for-both')},
];;
const EGG_CHOICE_KEY = 'bramblewood_egg_choice_v1';;
const EGG_CHOICE_RARITY = ['common','uncommon','quest','rare','veryrare','superrare','epic','heroic','unique','questunique','legendary','mythic'];;
const fightTickets = {};;
const ENEMY_PACE_CACHE = new Map();;
const LEGACY_STEP = {1: 0.10, 3: 0.10, 6: 0.10, 9: 0.10, 10: 0.05, 11: 0.10};;
const RIVAL_TAUNTS = {
  skirmish: ['These woods are ours. Turn back.', 'You’re a long way from your castle, little one.', 'Another stray from the walls? Easy pickings.', 'We heard you coming three trees ago.', 'Hand over the acorns and nobody gets hurt.', 'Wrong path, traveller.'],
  elite: ['You beat the scouts. Now meet the real patrol.', 'Word travels fast. So will you — back home.', 'We’ve trained for someone like you.', 'Impressive, for an outsider. It ends here.'],
  boss: ['So you’re the one making all the noise.', 'The whole wood heard you coming. I’ve been waiting.', 'Everything you’ve beaten so far answers to me.', 'Bold. Foolish, but bold.'],
  raidboss: ['The deep remembers every challenger. None returned.'],
};;
const PEOPLE_OF_ARCHETYPE = {
  Otter:'legion', Fish:'legion', Beaver:'legion',
  Hummingbird:'tribes',
  Mouse:'road', Raccoon:'road', Traveller:'road',
  Wolf:'beast', Fox:'beast', Cat:'beast', Bear:'beast', Dog:'beast', Snake:'beast', Reptile:'beast', Arachnid:'beast', Dragon:'beast', Bat:'beast', Eagle:'beast', Owl:'beast',
  Insect:'hive', Ants:'hive', Bee:'hive', Worm:'hive',
  Cetacean:'deep', Cephalopod:'deep',
};;
const PEOPLES = {
  legion: {name:'Rivergate Legion', icon:'🛡️'},
  tribes: {name:'Sunfeather Tribes', icon:'🪶'},
  road:   {name:'Road-folk', icon:'🧳'},
  beast:  {name:'Wild beasts', icon:'🐾'},
  hive:   {name:'The Hive', icon:'🐝'},
  deep:   {name:'The Deep', icon:'🌊'},
  folk:   {name:'Woodland folk', icon:'🌾'},
};;
const PEOPLE_TAUNTS = {
  legion: {skirmish:['Shields up. Hold the line.', 'Halt. This road belongs to Rivergate.', 'Form ranks! Outsider on the bridge.', 'By order of the Marshal: turn back.'],
           elite:['Third century, advance on my mark.', 'You beat a patrol. This is a cohort.'], boss:['Rivergate does not break. Rivergate does not bend.', 'I have held this river for twenty winters. Try me.']},
  tribes: {skirmish:['The Bloom sings for us today!', 'Count our colours, stranger. Then run.', 'Too slow, ground-walker!', 'Our feathers are painted for war.'],
           elite:['The whole tribe is watching. Make it a good fall.', 'Our big friends are hungry. Shall we introduce you?'], boss:['Every tribe on the cliffs knows my song. Now you will too.', 'The sky is ours. The ground is borrowed.']},
  road:   {skirmish:['Toll’s three acorns, friend. Or everything you’re carrying.', 'Nice pack. Be a shame if it changed owners.', 'Everything’s for sale. Even your way past.', 'Nothing personal. Business is slow.'],
           elite:['The whole caravan’s in on this one, I’m afraid.'], boss:['Every road in Bramblewood pays the King. You’re overdue.']},
  beast:  {skirmish:['You smell like supper.', 'Mine. This ground is mine.', 'Run. It’s more fun when you run.', '*low growl*'],
           elite:['The pack has your scent now.'], boss:['I have eaten bigger heroes than you.', 'Talk all you like. I’m only listening for the crunch.']},
  hive:   {skirmish:['We see you. We are many.', 'We do not hate you. We simply need the ground.', 'We have counted you. You are not enough.'],
           elite:['We have sent more of us.'], boss:['We are the hill. The hill does not fall.']},
  deep:   {skirmish:['The water remembers you, little thing.', 'Down here, nothing is ever lost. Only kept.'],
           elite:['The current turns against you.'], boss:['The deep remembers every challenger. None returned.']},
  folk:   {skirmish:['Another army through the turnips? Not today.', 'We just want the war somewhere else.', 'Mind the crops. And our fists.'],
           elite:['The whole village turned out for you.'], boss:['This is our home. We’ll defend it ourselves.']},
};;
const PEOPLE_NAME_HINTS = [
  ['tribes', /hummingbird|crimson-wing|cobalt-talon|mosswing|gold-throat|violet-vane|voidfeather|sunthroat|sunfeather|sunspire/],
  ['legion', /otter/],
  ['road', /(^|-)(mouse|mice|rat|rats|raccoon|panda)(-|$)/],
  ['deep', /kraken|octopus|squid|cuttlefish|nautilus|whale|orca|narwhal|dolphin|humpback|moray|(^|-)eel(-|$)|leviathan/],
  ['hive', /(^|-)(ants?|bees?|wasps?|hornets?|termites?|hive|swarm|moth|beetle|locust|colony)(-|$)/],
  ['beast', /wolf|fox|(^|-)cat(-|$)|lynx|panther|jaguar|cheetah|lion|leopard|tiger|hyena|jackal|bear|grizzly|snake|adder|viper|constrictor|croc|alligator|gator|monitor|komodo|scorpion|spider|widow|shark|condor|eagle|hawk|vulture|owl|(^|-)bat(-|$)|wyrm|dragon|yeti|troll/],
];;
const TEXT_FX = ['dance', 'jiggle', 'flicker', 'gradient'];;
const BOSS_ART = new Map();;
const BOSS_GROUND = {water:'water', reef:'water', swamp:'swamp', beach:'sand', desert:'sand', savanna:'sand', tundra:'snow', alpine:'snow', frostfire:'snow', ash:'lava', volcano:'lava', forge:'lava', forest:'leaves', meadow:'leaves', mist:'leaves', fungal:'leaves', night:'leaves', cave:'rock', crystal:'rock', castle:'rock', warfield:'rock', dungeon:'rock'};;
const BOSS_SPLASH_KEY = 'bramblewood_boss_splash_v1';;
const rvTileEntries = new Map();;
const SKILL_RECS = __BW_J.SKILL_RECS;;
const UI35_MINOR_SKILLS = new Set(["flying","diurnal","tide","salt"]);;
const MAPUI2_TOP = 15;;
const MAPSK_DNI = {magic: 'ui.mapsk-dni-magic', magicArmor: 'ui.mapsk-dni-magic', spell: 'ui.mapsk-dni-magic', spellward: 'ui.mapsk-dni-magic', hex: 'ui.mapsk-dni-magic'};;
const MAPSK_AFF = {biome: {alpine: ['flying', 'arrow', 'dogfighter', 'mountainClimber', 'swift'], water: ['tide', 'swimmer', 'wave', 'wet', 'crabClaws', 'ink'], reef: ['tide', 'swimmer', 'wave', 'ink', 'poisonBarbs', 'evasive'], beach: ['tide', 'swimmer', 'crabClaws', 'armor', 'wet'], cave: ['darksight', 'illuminate', 'sonar', 'keenSense', 'nocturnal', 'stealth'], tundra: ['frostbite', 'pack', 'iceArrow', 'hibernate', 'guardian'], swamp: ['poison', 'ambush', 'strangle', 'parasite', 'bleed', 'cure'], forest: ['stealth', 'thorns', 'pounce', 'bloomCopy', 'web'],
    meadow: ['swarm', 'foraging', 'diurnal', 'nursing', 'inspiring', 'bloomCopy'], savanna: ['overwhelm', 'bulldoze', 'pounce', 'carnage', 'swift', 'diurnal'], desert: ['dry', 'fireBolt', 'poison', 'nocturnal', 'pierce'], paledesert: ['dry', 'fireBolt', 'poison', 'nocturnal'], ash: ['fireBolt', 'fireArrow', 'dry', 'rage', 'armor'], forge: ['fireBolt', 'dry', 'armor'], warfield: ['arrow', 'shield', 'guardian', 'armor', 'taunt', 'inspiring'], castle: ['shield', 'guardian', 'armor', 'arrow', 'dynamite'], frostfire: ['iceArrow', 'iceBolt', 'fireBolt', 'dry']},
  field: {wind: ['flying', 'arrow'], heavyWind: ['flying', 'arrow'], crosswind: ['flying', 'arrow'], dark: ['darksight'], misty: ['stealth', 'keenEye'], tide: ['tide', 'swimmer'], permaTide: ['tide', 'swimmer'], highTide: ['tide', 'swimmer'], rapids: ['swimmer'], thunderstorm: ['electricity'], frostbite: ['frostbite'], freezing: ['frostbite']}};;
const SKILL_COUNTER_TABLE = __BW_J.SKILL_COUNTER_TABLE;; const ui37Timers = {};; const ar1Timers = {};;
const UI29_OTHER = [['starter', '🌱'], ['base', '🧺'], ['otters', '🦦'], ['hummingbirds', '🐦'], ['shared', '🤝']];;
const CC_FILLER = ['warren-scout', 'fawn-scout', 'bee-sentry', 'mouse-sapper', 'poison-dart-croaker'];;
const DECO_KEY = 'bramblewood_decorator_v1';;
const DECO_PALETTES = {
  default:{label:'Finish default'},
  rainbow:{label:'Rainbow', stops:['hsl(0 95% 62%)','hsl(45 95% 60%)','hsl(120 85% 58%)','hsl(190 95% 60%)','hsl(260 90% 68%)','hsl(320 95% 65%)','hsl(360 95% 62%)']},
  ice:{label:'Ice', stops:['hsl(195 90% 82%)','hsl(205 85% 70%)','hsl(185 70% 88%)','hsl(220 60% 92%)','hsl(250 55% 84%)','hsl(200 90% 76%)','hsl(195 90% 82%)']},
  ember:{label:'Ember', stops:['hsl(8 95% 55%)','hsl(28 100% 58%)','hsl(45 100% 62%)','hsl(18 95% 50%)','hsl(350 85% 48%)','hsl(30 100% 60%)','hsl(8 95% 55%)']},
  verdant:{label:'Verdant', stops:['hsl(95 70% 52%)','hsl(140 65% 48%)','hsl(70 80% 58%)','hsl(165 60% 50%)','hsl(110 55% 62%)','hsl(85 75% 55%)','hsl(95 70% 52%)']},
  silver:{label:'Silver', stops:['hsl(220 10% 86%)','hsl(220 8% 62%)','hsl(0 0% 96%)','hsl(220 10% 70%)','hsl(220 12% 90%)','hsl(220 6% 58%)','hsl(220 10% 86%)']},
  dusk:{label:'Dusk', stops:['hsl(265 70% 62%)','hsl(310 70% 64%)','hsl(345 80% 66%)','hsl(25 90% 66%)','hsl(285 60% 58%)','hsl(240 60% 60%)','hsl(265 70% 62%)']},
};;
const DECO_FINISHES = ['none','rainbow','pearl','cosmos','prism','hex','etched','ice','reverse','gold','lattice','starlight'];;
const DECO_BIOMES = ['','biome-river','biome-forest','biome-steel','biome-frost','biome-volcanic','biome-desert'];;
const TESTKIT_CARD_ID = '__testkit_card__';;
const TESTKIT_DUMMY_ID = '__testkit_dummy__';;
const TESTKIT_SPEEDS = [1, 2, 3, 5];;
const TESTKIT_WALL = {id:'testkit-wall', name:'Practice Wall', icon:'🧱', rarity:'common', health:9999, effects:{}};;
const TESTKIT_STALL_ROUNDS = 3;;
const TESTKIT_ROUND_CAP = 40;;
const TESTKIT_PREFS_KEY = 'bramblewood_testkit_prefs';;
const TESTKIT_SKILL_KINDS = new Set(['boolean','number','twoNumber','selectNumber']);;
const TESTKIT_HOOKS = ()=> TRIGGER_DEFS.filter(t=> !t.retired && t.key !== 'onDiscard');;
const FXL_IDS = {subject:'__fxl_subject__', ally:'__fxl_ally__', ally2:'__fxl_ally2__', foe:'__fxl_foe__', foe2:'__fxl_foe2__', foe3:'__fxl_foe3__'};;
const FXL_TRIGGER_SETUPS = {
  onSpawn: {withhold:'subject'},
  onReady: {wait:{subject:1}, note:'The Specimen starts on Wait 1.'},
  onPlay: {fire:true, why:'It needs a card played from a hand.'},
  onDeath: {steps:[{kill:'subject'}]},
  onAttacked: {steps:[{attack:'foe'}], note:'The dummy in front swings at it once.'},
  onAttack: {steps:[{attack:'subject'}]},
  onKill: {steps:[{attack:'subject'}], foeDef:{health:3, name:'Frail Dummy'}, note:'The dummy in front has 3 Health.'},
  perTurn: {},
  onBramble: {foes:[], steps:[{attack:'subject'}], note:'Nothing stands in front, so the swing reaches the bramble.'},
  onAllyStruck: {steps:[{dmg:'ally', n:6}], note:'The ally beside it is hit; it answers at once.'},
  onLow: {status:{subject:{hp:12}}, steps:[{dmg:'subject', n:8}], note:'The Specimen falls below half its Health.'},
  onAfflict: {fire:true, why:'It needs a status source beside it.'},
  onAllySpawn: {fire:true, why:'It needs another ability to spawn an ally.'},
  onAllyPlayed: {withhold:'ally'},
  onEnemyPlayed: {withhold:'foe2'},
  onMove: {subjectFx:{restless:true}, foes:[{role:'foe', slot:2}, {role:'foe2', slot:3}], note:'The Specimen is Restless with no enemy in front, so it moves at the next round\'s start.'},
  onAllyDie: {steps:[{kill:'ally'}]},
  onHeal: {subjectFx:{regen:2}, steps:[{dmg:'subject', n:6}, 'round'], note:'The Specimen has Regen 2 and is wounded first.'},
  onHealed: {steps:[{dmg:'subject', n:6}, {heal:'subject', n:3}]},
  onAllyHealed: {steps:[{dmg:'ally', n:6}, {heal:'ally', n:3}]},
  onDiscard: {fire:true, why:'It happens from the hand, when the card is pitched.'},
  onPitch: {fire:true, why:'It happens when you pitch a card from your hand while the Specimen is on the field.'},
  onDeathKiller: {t:{on:'onDeath', do:'poison', amount:5, who:'killer'}, status:{subject:{hp:3}}, steps:[{attack:'foe'}], note:'The Specimen has 3 Health; the dummy in front kills it and is envenomed for it.'},
  onSacrifice: {fire:true, why:'It needs a Sacrifice, Devour or Offering.'},
};;
const FXL_ACTION_SETUPS = {
  damage: {t:{amount:3, dmgType:'physical', who:'enemy', sub:'adjacent'}},
  gain: {t:{resource:'lumber', amount:2}, note:'Watch the Lumber pill; nothing on the field changes.'},
  refine: {on:'perTurn', t:{amount:2}, lumber:2, steps:['round'], note:'Every Turn, with 2 Lumber to refine.'},
  drawCard: {t:{count:2}, decks:true, note:'Its owner draws into the hand below the field.'},
  exileGrave: {t:{count:1}, steps:[{kill:'ally'}, {spawn:'subject'}], note:'The Sparring Partner dies first, so the graveyard has a card.'},
  spawnCard: {t:{defId:FXL_IDS.ally2, count:2}},
  muster: {t:{}, decks:true, note:'A unit card of the hand below comes onto the field, unpaid.'},
  buff: {t:{who:'ally', sub:'adjacent', amount:2, amount2:2}},
  debuff: {t:{who:'enemy', sub:'adjacent', amount:2, amount2:2}},
  poison: {t:{amount:3, who:'enemy', sub:'adjacent'}}, bleed: {t:{amount:3, who:'enemy', sub:'adjacent'}}, expose: {t:{amount:3, who:'enemy', sub:'adjacent'}},
  stun: {t:{who:'enemy', sub:'adjacent'}},
  reduceWaitOfSpawned: {on:'onAllyPlayed', t:{amount:2}, withhold:'ally', wait:{ally:3}, note:'On Ally Played; the Sparring Partner arrives on Wait 3.'},
  missile: {t:{amount:3}},
  exile: {t:{who:'enemy', sub:'adjacent'}},
  swapPositions: {t:{}},
  heal: {t:{who:'ally', sub:'adjacent', amount:4}, steps:[{dmg:'ally', n:8}, {spawn:'subject'}], note:'The Sparring Partner is wounded first.'},
  mindControl: {t:{sub:'adjacent'}},
  stunPlayer: {t:{count:1}, note:'The enemy player skips a turn: it shows in the log only.'},
  cleanse: {t:{who:'ally', sub:'adjacent'}, status:{ally:{poison:3, bleed:2}}, note:'The Sparring Partner starts Envenomed and Bleeding.'},
  addWait: {t:{amount:2, who:'enemy', sub:'adjacent'}},
  shield: {t:{amount:4, who:'ally', sub:'all'}, steps:[{spawn:'subject'}, 'round'], note:'Every ally gets Shield 4, then a round of blows eats into it.'},
  rebuild: {t:{amount:4}, hqHurt:12, note:'Your bramble starts 12 Health down: the Specimen arrives and mends 4 of it.'},
  fireHit: {on:'onAttack', t:{amount:3, cost:'burnLumber'}, lumber:2, steps:['round', 'round', 'round'], note:'On Strike, Burn 1 Lumber: its hit deals 3 extra fire damage. You hold 2 Lumber, so the third round has nothing to burn.'},
};;
const FXL_NUMBER_DEFAULTS = {chainLightning:2, rebuild:2,   vanguard:1, web:2, carrion:2, hoard:1, venomMaster:1, fletcher:1, herbalist:1, shatter:2, ambush:3, penance:3, bloodTithe:2, fireball:15, meteor:20, bloodlust:1, venomous:2, toxin:1, weaken:1, wilting:1, bulldoze:1, tangle:1, strangle:2, invincible:1, invisible:2, poisonGas:2, spitfire:2, slashBurn:3, trap:5, predator:2, nova:3, crystallise:5, cure:2, molting:1, sweep:1};;
const FXL_LOG_SKIP = new Set(['uid', 'attUid', 'targetUid', 'uids', 'nearUid', 'dogUid', 'placements', 'slot', 'boardSide', 'side', 'targetSide', 'type', 'attDefId', 'targetDefId', 'defId', 'swapUid']);;
const ADMINU1_COLS = [
  {k:'name', t:'ui.adminu1-c-name', v:r=> (r.display_name||'').toLowerCase(), h:r=> escapeHtml(r.display_name || TX('ui.adminu1-no-name')) + (r.is_admin ? ' 🛠️' : '')},
  {k:'level', t:'ui.adminu1-c-level', v:r=> adminu1Level(r), h:r=>{ const l = adminu1Level(r); return l == null ? '—' : String(l); }},
  {k:'map', t:'ui.adminu1-c-map', v:r=> adminu1Map(r).idx, h:r=> escapeHtml(adminu1Map(r).label || '—')},
  {k:'cards', t:'ui.adminu1-c-cards', v:r=> Number(r.cards)||0, h:r=> String(Number(r.cards)||0)},
  {k:'fights', t:'ui.adminu1-c-fights', v:r=> Number(r.fights)||0, h:r=> String(Number(r.fights)||0)},
  {k:'seen', t:'ui.adminu1-c-seen', v:r=> r.last_seen_at ? Date.parse(r.last_seen_at) : null, h:r=> escapeHtml(adminu1Ago(r.last_seen_at))},
  {k:'created', t:'ui.adminu1-c-created', v:r=> r.created_at ? Date.parse(r.created_at) : null, h:r=> escapeHtml(r.created_at ? String(r.created_at).slice(0, 10) : '—')},
];;
const ARENA_RULESETS = [
  {id:'standard',  icon:'🌗', name:'Standard',     text:'Day and night alternate every 3 rounds, starting with day. Whoever plays second starts with +1 Shield on its bramble.'  , rules:{phase:'cycle'}, secondDraw:1},
  {id:'longnight', icon:'🌙', name:'The Long Night', text:'It is night all match.', rules:{phase:'night'}, secondDraw:1},
  {id:'midsummer', icon:'☀️', name:'Midsummer',     text:'It is day all match.', rules:{phase:'day'}, secondDraw:1},
  {id:'dusk',      icon:'🌆', name:'Dusk Start',    text:'The match starts at night; day comes after round 3.', rules:{phase:'nightFirst'}, secondDraw:1},
  {id:'timber',    icon:'🪵', name:'Timber Fair',   text:TX('ui.i2-lumber-every-n-fair', {n: 3}), rules:{phase:'cycle', lumberEvery:3}, secondDraw:1},
  {id:'frost',     icon:'❄️', name:'Frost Week',    text:'Frigid all match: each round one random card on each side gets +1 Wait.', rules:{phase:'cycle', field:'frozen'}, secondDraw:1},
  {id:'fogmoor',   icon:'🌫️', name:'Fog on the Moor', text:'Thick Fog all match: attacks miss 1 in 3, except from Flying units.', rules:{phase:'cycle', field:'fog'}, secondDraw:1},
];;
const PORTENT_HOLIDAYS = {
  '01-01': {name:'New Leaf',       icon:'🎆', fx:['daynight', 'timber', 'rain']},
  '02-14': {name:'Bloomtide',      icon:'🌸', fx:['midsummer', 'ground-meadow-2']},
  '03-20': {name:'The Thaw',       icon:'💧', fx:['restless', 'rain']},
  '06-21': {name:'Midsummer Fair', icon:'🌞', fx:['midsummer', 'heatwave']},
  '09-22': {name:'Harvest Home',   icon:'🌾', fx:['timber', 'ground-meadow-2']},
  '10-31': {name:"Hallow's Eve",   icon:'🎃', fx:['longnight', 'fog']},
  '12-21': {name:'Midwinter',      icon:'🕯️', fx:['longnight', 'frost']},
  '12-25': {name:'Winterfeast',    icon:'🎁', fx:['frost', 'timber', 'firstblood']},
};;
const PORTENT_GROUNDS = ['forest', 'meadow', 'water', 'beach', 'reef', 'swamp', 'cave', 'alpine', 'tundra', 'savanna', 'forge'];;
const U3_TURN_HOLD_MS = 1200;;
const MB2_RAID = {frontRows:2, reserveScale:.966, reserveRows:4, minH:{phone:58, pc:64}, maxH:{phone:150, pc:200},
  handMinH:{phone:81  , pc:92}, topScale:.75, topMinH:{phone:56, pc:80}};;
const RT1 = {m: null, seen: new Map(), lit: new Map(), rite: new Map()};;
const FROST_FLAKES_HTML = '<div class="frost-flakes" aria-hidden="true"><i>❄</i><i>❅</i><i>❆</i><i>❄</i><i>❅</i></div>';;
const HELD_STATUSES = ['pinDown', 'webbed', 'tangled', 'bound', 'lassoed'  ];;
const STATUS_CHIP_SLOTS = [2, 3, 4];;
const TR_SHEEN = '<span class="tf-sheen" aria-hidden="true"></span>';;
const DANGER_LADDER = ['uncommon','rare','veryrare','superrare','epic','heroic','unique','legendary','mythic','ancient'];;
const EN20_CANDLE_SVG = '<svg viewBox="0 0 40 72" width="100%" height="100%" aria-hidden="true"><ellipse cx="20" cy="68" rx="15" ry="3.4" fill="#7a5418"/><path d="M8 66 Q20 58 32 66 Z" fill="#c8932e" stroke="#7a5418" stroke-width="1"/><rect x="17.5" y="44" width="5" height="17" rx="1.5" fill="#d9a640" stroke="#7a5418" stroke-width="1"/><path d="M10 44 Q20 49 30 44 L28 41 L12 41 Z" fill="#c8932e" stroke="#7a5418" stroke-width="1"/><rect x="14" y="18" width="12" height="23" rx="2" fill="#f4ead2" stroke="#b9a57a" stroke-width="1"/><path d="M14 22 Q17 25 16 30" stroke="#e3d4ae" stroke-width="1.4" fill="none"/><line x1="20" y1="18" x2="20" y2="14" stroke="#3a2a14" stroke-width="1.2"/><g class="en20-flame"><path d="M20 2 C25 8 25 13 20 16 C15 13 15 8 20 2 Z" fill="#ffb238"/><path d="M20 6 C22.6 9.5 22.6 12.5 20 14.4 C17.4 12.5 17.4 9.5 20 6 Z" fill="#fff2b0"/></g></svg>';;
const RESOURCE_LABEL = {stone:'Stone', lumber:'Lumber', grace:'Grace', devilry:'Devilry', elementalenergy:'Elemental Energy'};;
const AUTO_TIERS = {auto:20, sweep:30, autoSweep:50, idleSweep:70};;
const AUTO_S_KEY = 'bramblewood_auto_s_v1';;
const ENG21_INSP_CSS = `.stats .atk.eng21-insp-still{color:#ffd56e;text-shadow:0 0 6px rgba(255,200,80,.85)}
.stats .atk.eng21-insp-gain{animation:eng21InspGain .75s ease-out}
.stats .atk.eng21-insp-gain::before{content:'📯';position:absolute;left:50%;top:-2px;font-size:.8em;pointer-events:none;animation:eng21InspRise .75s ease-out forwards}
.stats .atk.eng21-insp-spend{animation:eng21InspSpend .6s ease-in}
@keyframes eng21InspGain{0%{text-shadow:0 0 0 rgba(255,200,80,0);color:inherit}35%{text-shadow:0 0 10px #ffcf5a,0 0 18px rgba(255,200,80,.8);color:#ffe9a6}100%{text-shadow:0 0 0 rgba(255,200,80,0)}}
@keyframes eng21InspRise{0%{opacity:0;transform:translate(-50%,4px) scale(.6)}30%{opacity:1;transform:translate(-50%,-6px) scale(1.1)}100%{opacity:0;transform:translate(-50%,-20px) scale(.9)}}
@keyframes eng21InspSpend{0%{text-shadow:0 0 14px #fff2b0,0 0 22px #ffbf3a;color:#fff2b0}60%{text-shadow:0 0 6px #ffcf5a;color:#ffd56e}100%{text-shadow:none}}
.abadge.eng21-insp{background:rgba(120,80,10,.85);color:#ffe9a6}`;;
const DEATH_TONES = {bleed:'#b3121f', poison:'#4f8f1c', cold:'#5fb7e6'};;
const BIOME_PUFF = {0:['🍂','🍃','🍂','·','·','🍁'], 1:['💧','🍃','💧','·','·','💧'], 2:['·','•','·','🌫️','·','•'], 3:['•','·','🪨','·','•','·'], 4:['🌾','·','🌾','·','🍂','·'],
  5:['❄','·','❄','❅','·','❄'], 6:['🫧','💧','🫧','·','💧','🫧'], 7:['💧','🌿','·','🟤','·','💧'], 8:['✦','🔥','·','✦','·','✦'], 9:['🪶','·','🪶','·','🍃','·'], 10:['🪨','·','•','·','🪨','·'], 12:['·','🐚','·','•','·','·']};;
const WATER_KINDS = new Set([1, 6, 11]);;
const QUEST_COUNTING_MODES = new Set(['ai','conquest','gauntlet','dungeon','async','pvp','raidOffline','raidOnline','liveRanked','autobattle']);;
const SKY_CREEP_BV = {ms: 8500, peak: .1, tail: 2400};;
const TIDE_TIPS = {high: ['Tide goes in, Ebb goes out.'], flow: ['Tide goes in, Ebb goes out.'], ebb: ['Tide goes in, Ebb goes out.']};;
const TIDE_TIPS_HIDDEN = {high: ['The water is very high.'], flow: ['The water rises.'], ebb: ['The water falls back.']};;
const FIELD2_BIOME = {quicksand:'desert'  , quietContemplation:'alpine'  , psychicDampener:'cave', lumberEvery:'forest', firstBlood:'ash', actions:'alpine', collapse:'alpine', midsummer:'desert', dusk:'cave', restless:'cave', awash:'water', lavaSpout:'ash', crushingDepths:'water', hail:'tundra', slippery:'tundra', canopy:'forest', undergrowth:'forest', tallGrass:'forest', glassStorm:'desert', haunted:'cave', landslide:'alpine'};;
const FIELD_PIP = Object.fromEntries(['funkySpores', 'icefall'  , 'stalactites', 'timberfall', 'mudFlats', 'desertChill'  , 'sporeCloud', 'thunderstorm', 'tangledRoots', 'graspingBriars', 'quicksand', 'haunted', 'consternation', 'hail', 'glassStorm', 'landslide', 'crushingDepths', 'lavaSpout', 'mirage', 'sulphurFumes', 'ashRain', 'arrowSlits', 'awash', 'swampFever', 'frost', 'tideSpout', 'ashyAfter', 'leylines3', 'wildfire', 'eruption', 'lavaTide', 'petrify', 'lumberEvery', 'irradiated', 'immolation',
  'frostbite', 'tide', 'highTide', 'windfall', 'enemyOre'  ].map(k=> [k, '⏱']).concat([['psychicDampener', '⬆️'], ['freezing', '⬆️'], ['bossSurge', '⬆️']  ]));;
const TIDE_FLOOD_LIFT = 12;;
const ENEMY_BEHAVIOUR_MODES = new Set(['ai','gauntlet','conquest','dungeon','pvp','async']);;
const LOOP_UNITS = ['frog-imp','fly-imp'];;
const STATUS_TIPS = [
  {id:'st-poison', test:c=> c.poison>0, text:TX('coach.poisoned-this-card-takes-damage-equal')},
  {id:'st-bleed', test:c=> c.bleed>0, text:TX('coach.bleeding-this-card-takes-damage-every')},
  {id:'st-frozen', test:c=> c.frozen>0, text:TX('coach.frozen-this-card-can-t-act')},
  {id:'st-asleep', test:c=> c.asleep>0, text:TX('coach.asleep-can-t-act-until-it')},
  {id:'st-paralyzed', test:c=> c.paralyzed>0, text:TX('coach.paralyzed-each-round-there-s-a')},
  {id:'st-stunned', test:c=> c.stunned, text:TX('coach.stunned-skips-its-attack-this-round')},
  {id:'st-tipsy', test:c=> c.tipsy>0, text:TX('coach.tipsy-this-card-swings-left-ahead')},
  {id:'st-confused', test:c=> c.confused>0, text:TX('coach.confused-half-the-time-this-card')},
  {id:'st-blind', test:c=> c.blind>0, text:TX('coach.blind-this-card-s-swings-miss')},
  {id:'st-smoke', test:c=> c.smoke>0, text:TX('coach.smoke-attacks-at-this-card-miss')},
  {id:'st-chained', test:c=> c.chained, text:TX('coach.chained-can-t-attack-until-its')},
  {id:'st-daunted', test:c=> (c.daunts||[]).length > 0, text:TX('coach.daunted-this-card-has-less-attack')},
  {id:'st-wet', test:c=> c.water>0 && c.kind!=='hq', text:()=> statusTipText('💧', 'wet')},
  {id:'st-burning', test:c=> c.burn>0, text:'🔥 '+TX('ui.eng20-burn-tip', {n:1})},
  {id:'st-shocked', test:c=> c.shocked>0, text:()=> statusTipText('⚡', 'shock')},
  {id:'st-exposed', test:c=> c.exposed>0, text:()=> statusTipText('👁️', 'exposed')},
  {id:'st-fragile', test:c=> c.brittle>0, text:()=> statusTipText('🪟', 'brittle')},
];;
const MATCH_NO_KEY = 'bramblewood_matches_seen_v1';;
const PEEK_GATE = {id:'g-peek', action:true, gate:true, allow:['.coach-tip', '#rowEnemy', '#quitMatchBtn'],
  text:'🔎 That one looks tough. Rest your pointer on it (or press and hold) for a second to read what it does.',
  anchor:()=>{ const m = matchState; const c = m && firstUncommonEnemy(m); return c ? boardCardEl(c.uid) : null; },
  done:m=>{ if(lastPeekUid == null) return false; const r = m.players[2].row; return [...r.left, ...r.center, ...r.right].some(c=> c.uid === lastPeekUid); }};;
const PITCH_WAIT_TIP = {id:'pl-wait', text:TX('coach.okay-next-turn-you-ll-draw'), anchor:()=> document.getElementById('deckWidgetBottom') || document.getElementById('handStrip')};;
const PITCH_LESSON = [
  {id:'pl-need', gate:true,
    text:TX('coach.this-card-needs-lumber-get-lumber'),
    anchor:()=>{ const m = matchState; return m ? (document.querySelector('#handStrip .card-tile.unplayable[data-handuid]') || pitchLessonCostly(m) || document.getElementById('hudLumberPill') || document.getElementById('dropDiscard')) : null; },
    also:()=> document.getElementById('hudLumberPill')},
  {id:'pl-do', gate:true, action:true, allow:['.coach-tip', '#handStrip', '#dropDiscard', '#quitMatchBtn'],
    text:TX('coach.drag-a-card-you-don-t'),
    anchor:()=> document.getElementById('dropDiscard'),
    done:m=> !!pitchLessonMine(m).discardUsedThisTurn},
  {id:'pl-after', gate:true,
    text:TX('coach.your-lumber-once-a-turn-it'),
    anchor:()=> document.getElementById('hudLumberPill') || document.getElementById('fieldResMine')},
];;
const TRIGGER_LESSON = [
  {id:'tl-what', gate:true, pause:true, text:TX('coach.pl2-trigger'), anchor:()=> matchState ? triggerLessonChip(matchState) : null, alsoSeen:['tl-when', 'trig-off', 'trig-on']},
];;
const COS2_STAT_TX = {wins: 'ui.cos2-stat-wins', highestMap: 'ui.cos2-stat-highestMap', favouriteCard: 'ui.cos2-stat-favouriteCard', damageDone: 'ui.cos2-stat-damageDone', damageTaken: 'ui.cos2-stat-damageTaken',
  arenaRating: 'ui.cos2-stat-arenaRating', bestStreak: 'ui.cos2-stat-bestStreak', favouriteTribe: 'ui.cos2-stat-favouriteTribe', biggestHit: 'ui.cos2-stat-biggestHit', flawlessWins: 'ui.cos2-stat-flawlessWins'};;
const COS2_SLOT_OF = {avatar: 'avatar', title: 'title', 'name-effect': 'nameEffect', banner: 'banner', border: 'border', pet: 'pet1'};;
const COS2_UNCOUNTED = new Set(['pc', 'sandbox', 'tutorial', 'practice', 'rogue'  ]);;
const COS2_ART = {'board-frame': ['frame', 'curio-cabinet'], emote: ['emote', 'tip-of-the-hat', 'upside-down-map', 'campfire-song', 'hat-toss', 'ribbit', 'phew'],
  decor: ['decor', 'brass-compass', 'knapsack', 'kettle-on-the-boil', 'signpost', 'brass-spyglass', 'travel-trunk', 'map-table', 'caravan-in-miniature', 'rubber-boots', 'jar-of-fireflies', 'mug-of-cocoa'],
  pet: ['pet', 'pack-beetle', 'lantern-moth', 'wandering-tortoise', 'bumblebee', 'fog-owlet']};;
const econ4Laurels = ()=> Math.max(0, Math.floor(Number(myCurrencies && myCurrencies.laurels) || 0));;
const COS2_GRAD_PRESETS = [['#ffb347', '#ff5e62', '#c471f5'], ['#43e97b', '#38f9d7', '#4facfe'], ['#f093fb', '#f5576c', '#ffd56e'], ['#fff8dc', '#ffd56e', '#e08a1e']];;
const VS_OPPONENT_NAMES = ['Thistle Tess','Mossback Mo','Pip Underbough','Captain Reedwhistle','Old Burr','Sable Quill','Juniper Fen','Bramble Raider','Hazel Thornwick','Wren Puddlefoot'];;
const VS_DECK_STYLES = ['Rush','Wall','Swarm','Ambush','Bulwark','Gambit','Stampede','Hollow'];;
const SETTLE_BLOW_TYPES = new Set(['curseBurst'  , 'revenge'  , 'injury'  , 'hit', 'hitHQ', 'evaded', 'arrow', 'bolt', 'sweepWhiff', 'blindMiss', 'tipsySwing', 'pounce', 'ambush', 'boomerangReturn']);;
const FORK_LINE_TYPES = new Set(['hit', 'hitHQ', 'evaded', 'blindMiss']);;
const ANIM2_SWING_TYPES = new Set(['hit', 'hitHQ', 'evaded', 'blindMiss', 'sweepWhiff', 'tipsySwing']);;
const HINT1_CARDS = ['cave-pseudoscorpion', 'pike-lancer', 'newt-doctor', 'snail-mail', 'cone-cutter-squirrel', 'owl-fletcher', 'royal-flush-sea-slug', 'field-mouse', 'bee-drone', 'night-watchman', 'field-crow'];;
const HINT1_KEY = 'bramblewood_hint1_v1';;
const DEFEAT_QUOTES = [
  [TX('results.every-battle-is-won-before-it'), TX('results.sun-tzoo')],
  [TX('results.know-your-enemy-and-know-their'), TX('results.sun-tzoo')],
  [TX('results.i-came-i-saw-i-was'), TX('results.julius-cheetah')],
  [TX('results.defeat-is-only-the-first-draft'), TX('results.napoleon-bonapartridge')],
  [TX('results.never-interrupt-your-enemy-while-they'), TX('results.napoleon-bonapartridge')],
  [TX('results.an-army-at-rest-stays-at'), TX('results.isaac-newt')],
  [TX('results.for-every-attack-there-is-an'), TX('results.isaac-newt')],
  [TX('results.the-unexamined-deck-is-not-worth'), 'Sockrates'],
  [TX('results.i-know-that-i-know-nothing'), 'Sockrates'],
  [TX('results.lose-slowly-learn-quickly'), 'Confoxius'],
  [TX('results.the-river-that-carves-the-canyon'), 'Confoxius'],
  [TX('results.adapt-your-deck-or-be-adapted'), TX('results.charles-darwren')],
  [TX('results.imagination-is-more-important-than-attack'), TX('results.albert-pinestein')],
  [TX('results.insanity-is-playing-the-same-deck'), TX('results.albert-pinestein')],
  [TX('results.nothing-in-battle-is-to-be'), TX('results.marie-curlew')],
  [TX('results.four-score-and-seven-turns-ago'), TX('results.abraham-lynxcoln')],
  [TX('results.a-house-divided-against-itself-cannot'), TX('results.abraham-lynxcoln')],
  [TX('results.speak-softly-and-carry-a-big'), TX('results.theodore-moosevelt')],
  [TX('results.the-only-thing-we-have-to'), 'Franklin D. Roostervelt'],
  [TX('results.ask-not-what-your-deck-can'), 'John F. Kenneduck'],
  [TX('results.retreat-we-are-simply-advancing-toward'), TX('results.douglas-macotter')],
  [TX('results.i-cannot-tell-a-lie-that'), TX('results.george-washingtoad')],
  [TX('results.eureka-i-have-found-another-way'), 'Archimouse'],
  [TX('results.the-best-laid-plans-of-mice'), TX('results.robert-burrows')],
];;
const RANK_LESSONS = {
  E:{t:'Rank E', d:TX('results.a-win-by-a-thread-ranks')},
  A:{t:'Rank A!', d:TX('results.well-fought-keep-90-of-your'), cheer:true},
  S:{t:'Rank S!', d:TX('results.barely-a-scratch-on-your-castle'), cheer:true},
  SS:{t:TX('results.rank-ss'), d:TX('results.not-one-point-of-damage-on'), cheer:true},
  SSS:{t:TX('results.rank-sss'), d:TX('results.not-one-point-of-damage-and'), cheer:true},
};;
const CRIMSON_RESULT_KINDS = new Set(['boss', 'subboss', 'finalboss', 'worldboss', 'raidboss', 'megaraid']);;
const DECK_PROMPT_FLOORS = [
  {level:0,    floor:'starter'},
  {level:60,   floor:'uncommon'},
  {level:180,  floor:'rare'},
  {level:450,  floor:'veryrare'},
  {level:900,  floor:'epic'},
  {level:1600, floor:'heroic'},
  {level:2600, floor:null},
];;
const UXG_KEY = 'bramblewood_uxg_seen_v1';;
const CHEST1_CUR_RARITY = {gold: 'common', dust: 'uncommon', gems: 'rare', blossoms: 'uncommon', metal: 'uncommon', food: 'common'};;
const SK3_STATUS_FIELD = {silence:'silenced', stymie:'stymied', exhaust:'exhaust', petrify:'petrifyLeft', magnet:'grounded', stench:'stench', smokeScreen:'smoke', vulnerable:'shocked'};;
const UI32_LOG_FIELD = {tide: 'ui.ui32-log-tide-soak', drain: 'ui.ui32-log-drain'};;
const LOG_CHIP_KEYS = ['defId', 'attDefId', 'targetDefId', 'aDefId', 'bDefId', 'fromDefId', 'otherDefId'];;
const LOG_EL_WORDS = {'flaming arrow':'fire', 'icy arrow':'ice', 'fire bolt':'fire', 'acid bolt':'acid', 'ice bolt':'ice', 'shock bolt':'shock', 'water bolt':'water', 'spits venom':'poison'};;
const LOG_PLAY_TYPES = new Set(['play', 'spell', 'fieldSet']);;
const LOG_ATTACK_TYPES = new Set(['hit', 'hitHQ', 'evaded', 'blindMiss', 'tipsySwing', 'sweepWhiff']);;
const BATTLE_LOG_PIN_PX = 40;;
const LAYOUT_SPEEDS = [[0.5, 0.75], [1, 1], [1.5, 1.2], [2, 1.4], [3, 1.6], [4, 2], [5, 2.5]];;
const PLAY_GOTO_SPEED = 4;;
const PL2_CHIP_COLOURS = ['#6b5a44', '#8a7556', '#4e4234', '#a08a62'];;
const DN_CRIT_MARK = '💥';;
const FLOAT_ICON = {crit:DN_CRIT_MARK, bleed:'🩸', 'bleed-tick':'🩸', heat:'🔥', cold:'❄️', poison:'☠️', 'poison-tick':'☠️', heal:'➕',   blocked:'🛡', gold:'🪙'};;
const fix3GsapQueue = [];;
const dnFitQueue = [];;
const PITCH_PILL_IDS = {lumber:'hudLumberPill', stone:'hudStonePill', metal:'hudMetalPill', grace:'hudGracePill', devilry:'hudDevilryPill'};;
const MISS_STYLES = {
  evasive: {text:'Evaded!', icon:'🌀'},
  flying:  {text:'Evaded!', icon:'🪽'},
  swift:   {text:'Evaded!', icon:'💨'},
  whiff:   {text:'Whiff~', icon:'🪃'},
  smoke:   {text:'Evaded!', icon:'🌫️'},
  sandstorm: {text:'Miss', icon:'🏜️'},
};;
const DMG_NAME = {poison:'venomous'  , acid:'acid', heat:'fire', cold:'cold', decay:'decay', bleed:'bleed', shock:'lightning', magic:'magic', water:'water', stone:'stone', metal:'metal', psychic:'psychic'};;
const DN_MOD_GLYPH = {immune:'🚫', blocked:'⛨', fragile:'🦴', weak:'💢', reduced:'⛨'};;
const DN_REDUCED = ['armor', 'resist', 'sturdy', 'shield', 'stone', 'rage', 'scare', 'feeble'  ];;
const DMG_CRIT_BY_CLASS = {poison: {hue: 5, lighten: 0.16}};;
const DMG_CRIT_FIST_ON_ELEMENT = false;;
const DN_TICK_GLYPH = {curse:'🜏', chilli:'🌶️', strangle:'🪢'};;
const dnCritTintCache = {};;
const DN_MARK_CUE = {immune:'markImmune', blocked:'markBlocked', fragile:'markFragile', weak:'markWeak', shocked:'markShocked',
  feeble:'markFeeble', armor:'markArmor', shield:'markShield', shell:'markShell', sturdy:'markSturdy', stone:'markStone', resist:'markResist', rage:'markResist', scare:'markResist'};;
const DN_MARK_REDUCED_ORDER = ['armor', 'shield', 'shell', 'sturdy', 'stone', 'resist', 'rage', 'scare', 'feeble'];;
const dnMarkLast = {};;
const TRIGGER_GLYPH = {onDeath:'💀', onSpawn:'⬆️'  , onAttack:'⚔️', onAttacked:'🛡️', onKill:'🗡️', perTurn:'🕐',   onReady:'⚡', onExile:'🌀',
  onEnemyPlayed:'👁️', onEnemySpawn:'👁️', onEnemyReady:'👁️', onAllyPlayed:'🤝', onAllySpawn:'🤝', onAllyReady:'🤝', onAllyDie:'🕯️', onColumnSpawn:'👁️', onHeal:'💚', onHealed:'💚', onAllyHealed:'💚', onDiscard:'🍂', onMove:'↔️', onSacrifice:'🦷', onCharge:'⏲️', onPitch:'🃏'  , onBramble:'💢', onAfflict:'🧪', onLow:'💔'  , onAllyStruck:'🤕'  , onPlay:'🐾'  };;
const killMarks = new Map();;
const skillFxSeen = new Set();;
const castleShotKinds = new Map();;
const SCORCH_SWEEP_MS = 1600;;
const FIELD_GAP_MS = 250;;
const GROUND_BOIL_MS = 1250;;
const ENV_FIRE_BACK_MS = 260;;
const VFX5_LIVE = new Set(['freezing', 'quicksand', 'bossSurge', 'canopy', 'undergrowth', 'sandstorm', 'ashy', 'ashyAfter', 'tallGrass', 'rookRow', 'bishopPath']);;
const FUTURE_MAPS = [
  {id:'dragonic-spire', name:'Dragonic Spire', icon:'🐉', signature:['dragonLightning','wither'],
   blurb:'A broken tower of grey stone wound in old dragon bones, where red lightning never stops falling. Its wyrms strike with Dragon Lightning, and the black smoke of the Wither creeps down from the top.'},
];;
const POSITION_BEAM_AIM_MS = {centre: 620, side: 520, edge: 760};;
const STATUS_ORBIT = {stun:'★', stunOnHit:'★', stagger:'✦', tipsy:'🫧', bludgeon:'🔨'};;
const VIS3_PIP_OFF = new Map();;
const zoneSndAt = {};;
const ZONE_ST_FIELD = {wet:'water', confused:'confused', webbed:'webbed', stun:'stunned', stench:'stench'};;
const VIS3_UNIT_HPBAR = false;;
const ENG32_TILTS = [-5, -3, 3, 5];;
const W2_BROKE_NAME = {armor:'Armor', flying:'Flying', swimmer:'Swimmer', burrow:'Burrow', trigger:'a trigger'};;
const TF20_FIELDS = new Set(['gatorChannels', 'highBranches', 'mudFlats', 'stalactites', 'stalactiteHit', 'timberfall', 'timberfallHit', 'desertChill']);;
const EN2_CLAW_SVG = '<svg viewBox="0 0 64 48" width="100%" height="100%" style="display:block;overflow:visible"><g class="en2-jaw-top"><path d="M10 26 C 14 6, 40 0, 58 12 C 46 12, 34 16, 26 26 Z" fill="#e2552d" stroke="#7a1f0c" stroke-width="2.5" stroke-linejoin="round"/></g><g class="en2-jaw-bot"><path d="M10 26 C 18 40, 40 44, 54 34 C 42 32, 32 30, 26 26 Z" fill="#c43d1c" stroke="#7a1f0c" stroke-width="2.5" stroke-linejoin="round"/></g><circle cx="12" cy="26" r="7" fill="#e2552d" stroke="#7a1f0c" stroke-width="2.5"/></svg>';;
const FX1206_SEEN = new WeakSet();;
const VFX7_MAPS = {mq:'map2', mc:'map5', mo:'map11', m5:'map17', mpd:'map20', mt:'map21', mi:'map23', r18:'map24', mv:'map26', m22:'map28', m9:'map30', mwg:'map34', mbb:'map35', mjr:'map36'};;
const vfx7Q = {a:[]};;
const VR_FLASH = {heat:'#ffd98a', cold:'#dff4ff', water:'#d3ecff', shock:'#fff9b8', poison:'#dcffae', acid:'#f2ffb0', decay:'#e0c9a6', magic:'#efd6ff'};;
const cd1KickAt = {t:0, s:0};;
const CD1_TILE_LIVE = {deepWater:1, lava:1, spores:1, highGround:1, camouflage:1, stage:1};;
const vfxcLive = {a:[]};;
const vfxcAt = {a:[]};;
const vfxcK = n=> fxAtLeast('high') ? n : Math.max(1, Math.round(n*.6));;
const vfxcDef = id=> (typeof liveCards !== 'undefined' && liveCards[id]) || CARD_DEFS_BASELINE[id] || null;;
const VFXC_WORDS = [[/poison|envenom/i, '#7bd35a'], [/bleed/i, '#e0554f'], [/stun/i, '#e3a42a'], [/shield|bulwark|armou?r/i, '#6fb4ff'], [/burn|scorch|ablaze/i, '#ff8a3d'], [/freez|frozen|frost|chill/i, '#8fdcff'],
  [/evaded|dodge|\bmiss/i, '#d8dde6'], [/block/i, '#9aa7b8'], [/weaken|feeble|exposed|wither|curse/i, '#b98cff'], [/confus|tipsy|blind|dizz/i, '#e6a0e0']];;
const vfxcLanes = new Map();;
const VFXC_RISE = [[0, 0], [.103, 8], [.25, 22], [.402, 31], [.655, 40.6], [1, 54]];;
const VFXC_WASH = {dawn:['#f4a37a', '#7fb4e6'], day:['#f1d37a', '#6fb1e8'], dusk:['#e98a4f', '#7b5fc4'], night:['#3c4b9c', '#2f8f9a']};;
const VFXD_WAIT = {sea:[5000, 8000], bird:[7000, 9000], lizard:[11000, 17000], swamp:[9000, 14000]};;
const vfxdKinds = new Map();;
const vfxdT = {t:0};;
const VFXD_SEEN = new WeakSet();;
const vfxfFams = new Map();;
const AV1_CINE_SEEN_KEY = 'bramblewood_cine_seen_v1';;
const AV1_CINE_FIELD = {hail:'blizzard', thunderstorm:'lightning', landslide:'earthquake', wildfireSweep:'wildfire', ashRain:'eruption', eruption:'eruption', eruptionReset:'eruption'};;
const RECENT_OPP_MODE_LABEL = {ai:'Quick Battle', pvp:'PvP', conquest:'Conquest', gauntlet:'Gauntlet', dungeon:'Dungeon', raidOffline:'Raid', raidOnline:'Online Raid', async:'Async', autobattle:'Autobattler', liveRanked:'Ranked', pc:'Pass & Play'};;
const MATCH_LOG_PVP_MODES = new Set(['pvp', 'async', 'liveRanked', 'pc']);;
const PT_REFERENCE_ALLIES = ['otter-centurion','yeti'];;
const PT_REFERENCE_ENEMIES = ['dolphin-knight','bee-knight','caustic-scorpion'];;
const FORGE_PAGE_SIZE = 60;;
const FORGE_SORTS = [['cost','Cost'], ['wait','Wait'], ['attack','Attack'], ['health','Health'], ['rarity','Rarity'], ['level','Level'], ['name','Name']];;
const SCALE_TRAIL_FINALE_REWARD = {card:'egg-red-dragon'};;
const SCALE_TRAIL_DONE_FLAG = 'scaleTrail:rewarded';;
const SMITH_RECIPES = [
  {out:'tempering-stone', needs:{'iron-shard':3, 'river-pearl':1}, cost:{dust:200, gold:200}},
  {out:'bark-buckler', needs:{'iron-shard':2, 'bramble-sprout':1}, cost:{dust:100, gold:150}},
  {out:'netmender-harpoon', needs:{'iron-shard':2, 'otter-netmender':1}, cost:{dust:200, gold:300}},
  {out:'quill-spear', needs:{'iron-shard':2, 'river-pearl':1, 'quillguard':1}, cost:{dust:300, gold:400}},
  {out:'sunfeather-plume', needs:{'iron-shard':2, 'river-pearl':1, 'petal-fletcher':1}, cost:{dust:400, gold:500}},
  {out:'siege-hammer', needs:{'iron-shard':3, 'ember-core':1, 'badger-sapper':1}, cost:{dust:600, gold:750}},
  {out:'dragonscale-mail', needs:{'iron-shard':4, 'ember-core':1, 'dragon-scale':1}, cost:{dust:1500, gold:1500}},
  {out:'lava-waders', needs:{'iron-shard':2, 'ember-core':1, 'basalt-boar':1}, cost:{dust:300, gold:400}},
];;
const FUSE_COPIES = 3;;
const CRAFT_NEEDS_HELD_TIP = 'You need to have held this card once to craft it.';;
const FUSE_LADDER = ['common','uncommon','rare','veryrare','superrare','epic'];;
const SKIRMISH_DROP_RARITY = [[30, [['common', 0.70], ['uncommon', 0.25], ['rare', 0.05]]], [10, [['common', 0.80], ['uncommon', 0.20]]], [0, [['common', 1]]]];;
const DROP_PER_ENERGY_RW3 = 0.01;;
const DROP_SHIELD_BONUS = {elite:0.01, champion:0.01, miniboss:0.01, dungeon:0.01, subboss:0.02, boss:0.03, worldboss:0.04, raidboss:0.04, megaraid:0.04, finalboss:0.04};;
const SKIRMISH_OWN_DROP_MULT = 3;;
const SKIRMISH_OWN_REPEAT_DROP = 0.10;;
const SKIRMISH_OWN_DROP_BY_RARITY = [0.60, 0.50, 0.40, 0.25, 0.20, 0.10, 0.05, 0.04, 0.03, 0.02, 0.01];;
const FORGE_TEMPER_SPEED = {heat:3.5, hammer:2, quench:3.2, temper:2.2};;
const RENAME_TICKET = {icon:'🎫', name:'Rename Ticket', desc:'Spend one to rename your guild.'};;
const RAID_TICKET_ITEM_COST = {gold:400, gems:5};;
const ITEM_SOUND = {draught:'healTone', kindling:'woodKnock', scoutmap:'mapUnroll', firepot:'fireIgnite', honeycake:'healTone', whetstone:'buffUp', caltrops:'stunTone'};;
const WILDPATH_KEY = 'bramblewood_wildpaths_v1';;
const TAVERN_RECRUIT_RARITIES = ['common', 'uncommon', 'rare'];;
const TAVERN_RECRUIT_COST = {common:{dust:150, gold:150}, uncommon:{dust:300, gold:250}, rare:{dust:600, gold:300, mats:{'iron-shard':1}}};;
const WORLD1_FROM_MAP = 41;;
const PACK_SALE_MAP = {bronze:3, silver:7, gold:13, rimefire:21, gloomroot:32};;
const RES3_COLLECTOR_CARDS = 5;;
const ADMIN_CUR_TAP_STEP = 100;;
const PACK_TINT = {bronze:'#5f8f3e', silver:'#2f6f73', mystery:'#6b3fa0', gold:'#b8862b', rimefire:'#4a6f9c', gloomroot:'#2f5a48', world1:'#2f6fa0', hamper:'#9a6a2e', otter:'#8a2f2f', hummingbird:'#1f7a55',
  road:'#b4602a', beast:'#4a3a2a', hive:'#c08a1e', deep:'#1f5f86', folk:'#76863a', plain:'#8d744f'};;
const PACK_V = '32179e0a8b';;
const SHELF_PROPS = ['🫙','🍯','🕯️','🥐','🧴','🍞','🧪','🪴','🥖','🫖','🧺','🍪'];;
const SHOP_BREAD_KEY = 'bramblewood_shop_bread_v1';;
const SHOP_KIT_PRICE = {draught:90, kindling:70, scoutmap:100, firepot:140, honeycake:90, whetstone:110, caltrops:100};;
const PACK_QTY_TIERS = [[10, 8], [25, 14], [50, 19], [100, 29], [250, 44]];;
const nav4Page = (key, ico, name, tab, open)=> ({key, icon: ico, name, open: open || (()=> tabOpen(tab)), go: ()=> switchTab(tab), here: ()=> currentTab === tab});;
const SHOP_FOLK_PIX = {
  mouse: {pal:{E:'#8d7f74', p:'#e8a5a5', F:'#b3a597', f:'#968779', K:'#1d140c', w:'#ffffff', n:'#e07a8a', A:'#a8432f', a:'#7a2f22', B:'#5a3a1e'}, rows:[
    '..EE........EE..',
    '.EppE......EppE.',
    '.EppEE....EEppE.',
    '..EEFFFFFFFFEE..',
    '...FFFFFFFFFF...',
    '...FFwKFFwKFF...',
    '...FFKKFFKKFF...',
    '...fFFFnnFFFf...',
    '....fFFFFFFf....',
    '.....FFFFFF.....',
    '....AAAAAAAA....',
    '...FAAAAAAAAF...',
    '..FFAAAAAAAAFF..',
    '..FFAAaaaAAAFF..',
    '...fAAaaaAAAf...',
    '....AAAAAAAA....',
    '....FF....FF....',
    '...BBB....BBB...']},
  hedgehog: {pal:{S:'#5a3d24', s:'#8a6238', F:'#e8cfa0', f:'#c9ad7e', K:'#1d140c', w:'#ffffff', n:'#2a1a10', A:'#3d6a4a', a:'#2b4d35', B:'#5a3a1e'}, rows:[
    '................',
    '....SSSSSS......',
    '..SSsSSsSSSS....',
    '.SSSSsSSSsSSS...',
    'SSsSSSSSsSSSSS..',
    'SSSSSsSSSSSsSSS.',
    'SSSSSSSSSSFFFF..',
    'SSsSSSSSSFFFFFF.',
    'SSSSSSSSFFwKFFFn',
    'SSSSSsSSFFKKFFFn',
    '.SSSSSSSfFFFFFf.',
    '..SSSSSSSfFFFf..',
    '...AAAAAAAAAA...',
    '..fAAAAAAAAAAf..',
    '...AAAaaaAAAA...',
    '...AAAAAAAAAA...',
    '....FF....FF....',
    '...BBB...BBB....']},
};;
const NEST_LEGACY_MAPS = [3, 5, 10, 15, 20, 25, 30];;
const EGG_FIRST_CHANCE = {skirmish:0.02, elite:0.04, champion:0.04, dungeon:0.04, miniboss:0.06, subboss:0.06, boss:0.10, finalboss:0.10, worldboss:0.20};;
const EGG_REPEAT_MULT = {skirmish:0.5, elite:0.75, champion:0.75, dungeon:0.75, miniboss:1, subboss:1, boss:1.5, finalboss:1.5, worldboss:2.5};;
const KIBBLE_FIRST = {skirmish:1, elite:2, champion:2, dungeon:2, miniboss:2, subboss:2, boss:3, finalboss:3, worldboss:5};;
const NURTURE_COST_TEXT = ()=> `🦴${NURTURE_COST.kibble} ✨${NURTURE_COST.dust} 🍁${NURTURE_COST.gold}`;;
const HATCH_CRACKS = [
  ['M14,54 L26,47 L35,56 L45,46 L55,57 L65,47 L75,55 L86,49'],
  ['M45,46 L42,36 L50,29 L46,19', 'M26,47 L23,38 L29,31'],
  ['M55,57 L59,67 L52,75 L57,86', 'M75,55 L79,64 L74,72', 'M50,29 L58,24 L62,15'],
];;
const NEST_GROUNDS = {meadow:['mf', 'ui.uisw1-ground-meadow'], marsh:['mm', 'ui.uisw1-ground-marsh'], mountain:['m10', 'ui.uisw1-ground-mountain']};;
const packRecentPulls = {};;
const PACK_BUNDLES = [10, 25, 50, 100];;
const PACK_BUNDLE_DISCOUNT = {10:0.05, 25:0.06, 50:0.07, 100:0.075};;
const CLAN_SHARE = {common: 52, uncommon: 30, rare: 13, veryrare: 5};;
const CLAN_DROP = [[20, [.15, .30, .50]], [40, [.20, .35, .60]], [Infinity, [.20, .40, .75]]];;
const FACTION_PACK_REPEAT_CHANCE = 0.05;;
const FACTION_POOL_COPIES = {common:5, uncommon:4, rare:3, veryrare:2, superrare:2};;
const FACTION_TIER_AT = [10, 20, 30, 40];;
const FACTION_TIER_ODDS = [ {common:80, uncommon:20}, {common:60, uncommon:30, rare:10}, {common:50, uncommon:30, rare:20}, {common:40, uncommon:30, rare:20, high:10}, {common:30, uncommon:30, rare:25, high:15} ];;
const FACTION_RARITY_GATES = {
  common:   {map:0},
  uncommon: {map:0},
  rare:     {map:14},
  veryrare: {map:20, side:'mpd'},
  superrare:{map:22, side:'mpd'},
  epic:     {map:26, side:'mpd'},
  heroic:   {map:30, side:'mpd'},
  high:     {map:40},
};;
const FACTION_RARITY_WEIGHT = {common:100, uncommon:30, rare:10, veryrare:4, superrare:3, epic:2, heroic:1.5, high:1};;
const FACTION_NEW_CARD_WEIGHT = 3;;
const PLAIN_REWARDS_UPTO_MAP = 1;;
const FACTION_REWARD_TRACK = {
  everyWins: 8,
  milestone: 1,
  openingPack: 2,
  ambushGrowth: 1,
  achievements: {first_win:1, conquest_5:1, conquest_map:1, conquest_maps_5:2, wins_50:2, collector_100:1, conquest_road:3, world_boss:3},
};;
const JOURNEYS_HIDDEN = true;;
const BASE_GROWTH_PER_BOSS = 2;;
const HOLD_MS = 650;;
const GUILD_SKILLS_SHOW_SOON = true;;
const GUILD_SKILL_PREVIEW_KEY = 'bramblewood_guild_skill_preview_v1';;
const GUILD_SKILLS_STALE_MS = 5 * 60 * 1000;;
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];;
const collAt = lv=> COLL_FIRST + (lv - 1) * COLL_STEP;;
const chromaPrice = d=> CHROMA_UNIT * (Math.max(0, CHROMA_RANKS.indexOf(socketRankOf(d))) + 1);;
const TRAIL_NOTICE_PTS = {D:10, C:10, B:10, A:20, S:40, SS:60, SSS:100};;
const TRAIL_DAY_TIERS = [{notices:3, pts:20}, {notices:5, pts:10}, {notices:6, pts:10}];;
const TRAIL_WEEK_TIER_PTS = [100, 60, 40];;
const TRAIL_KIT_FALLBACK_GOLD = 40;;
const TRAIL_PREMIUM = ['🍂', '🎴', '📦', '🍂', '✨', '📦', '🍂', '😄', '📦', '🐚', '🍂', '📦', '🖼️', '🍂', '📦', '🎫', '🍂', '📦', '👤', '🐚',
  '🍂', '📦', '✨', '🍂', '📦', '🏔️', '🍂', '📦', '🍂', '🎴'];;
const RES4_VAN_SVG = `<svg class="tr-van-svg" viewBox="0 0 76 46" aria-hidden="true" focusable="false"><path class="tv-bag" d="M27 7c1-4 4-6 7-5 3-1 6 1 7 5z"/><rect class="tv-rack" x="17" y="6" width="36" height="3" rx="1.5"/><rect class="tv-low" x="4" y="9" width="66" height="27" rx="10"/><path class="tv-top" d="M4 23v-4c0-6 4-10 10-10h46c6 0 10 4 10 10v4z"/><rect class="tv-win" x="10" y="13" width="12" height="8" rx="2"/><rect class="tv-win" x="25" y="13" width="12" height="8" rx="2"/><rect class="tv-win" x="40" y="13" width="12" height="8" rx="2"/><path class="tv-win" d="M56 13h5c3 0 6 2 6 6v2H56z"/><rect class="tv-stripe" x="4" y="24" width="66" height="2.6"/><rect class="tv-door" x="40" y="26.6" width="12" height="8" rx="1.5"/><circle class="tv-light" cx="67.5" cy="29" r="1.7"/><g class="tv-wheel"><circle class="tv-tyre" cx="19" cy="37" r="6.5"/><circle class="tv-hub" cx="19" cy="37" r="2.6"/><rect class="tv-spoke" x="18.4" y="31.5" width="1.2" height="11"/></g><g class="tv-wheel"><circle class="tv-tyre" cx="55" cy="37" r="6.5"/><circle class="tv-hub" cx="55" cy="37" r="2.6"/><rect class="tv-spoke" x="54.4" y="31.5" width="1.2" height="11"/></g></svg>`;;
const RESET_KEEP = /^(bramblewood_arena_(adminmode|devmode|admin_infenergy|profile|card_overlay|shop_packs_override)|bramblewood_(dialogue_edits_v1|forge_tier_edits_v1|node_edits_v1|tutorial_cfg_v2|map_layout_v1|ui_flags_v1|card_txns_v1))$/;;
const UI17_RESET_KEEP = /^(bramblewood_arena_(adminmode|devmode|admin_infenergy|card_overlay|shop_packs_override)|bramblewood_(dialogue_edits_v1|forge_tier_edits_v1|node_edits_v1|tutorial_cfg_v2|map_layout_v1|ui_flags_v1|card_txns_v1|lang_v1|dialogue_speed_v1|story_scenes_v1|battle_music|calm_music|atmosphere_v1|shaders_v1|test_rules_v1|testkit_prefs|fxlib_prefs_v1)|bw_soundMuted)$/;;
const UI17_NEW_CURRENCIES = {gold:200, gems:20, dust:60, metal:0, raid_points:5};;
const NPC_FRIEND_PICKS = [
  {who:'traveller', blurb:'Always one step down the road', hi:['A friend on the road is worth two packs in the cart.', 'Still walking? Good. So am I.']},
  {who:'golem', blurb:'Keeps the Forge fire', hi:['Cobble. Friend. I keep the fire warm for you.', 'Hm. You came to say hello. Cobble is glad.']},
  {who:'swiftpaw', blurb:'Otter scout captain', hi:['Knew you had good taste. Race you to the next map!', 'Need a scout? I know every shortcut.']},
  {who:'aurelia', blurb:'Matriarch of the Sunspire', hi:['The Sunspire remembers its friends. Fly well.', 'You honour us. Visit when the light is gold.']},
  {who:'hedgehog', blurb:'Collects lost buttons', hi:['Oh! Nobody ever befriends the hedgehog. Thank you!', 'I found a blue button today. Want to see?']},
  {who:'mouse', blurb:'Courier of the wood', hi:['A friend! Now I have someone to write to.', 'Any letters? I run fast, I promise.']},
];;
const MARKET_FEE = 0.05;;
const marketV2Missing = {};;
const marketBackSeen = new Set();;
const caveFiresSeen = {};;
const CAVE_FIRES_MAX = 3;;
const UI13_TORCH = {map: 'm4', card: 'torch', flag: 'torch:m4'};;
const SPEECH_CHANCE = 0.28;;
const SPEECH_COOLDOWN_MS = 2600;;
const lastSpokeAt = new Map();;
const SPEECH_BANK_TO_CUSTOM_TRIGGER = {onSummon:'onSpawn', onAttack:'onAttack', onDeath:'onDeath'};;
const EMOTE_BANKS = {
  summon:  ['😤','💪','✨','🫡','😼','🙌'],
  attack:  ['😠','💢','⚔️','😤','👊','🔥'],
  hurt:    ['😣','💦','😖','🤕','😬'],
  hurtBig: ['😵','💥','😫','🤯'],
  lowHp:   ['😰','🥵','😨','🩹','🙏'],
  dodge:   ['😜','💨','😎','🤸'],
  blocked: ['🛡️','😏','💪'],
  healed:  ['😌','💚','🥰','✨'],
  frozen:  ['🥶','❄️'],
  poisoned:['🤢','🤮'],
  burning: ['🥵','🔥'],
  kill:    ['😎','🏆','😏','💀','🫡'],
  dazed:   ['😵‍💫','💫','🥴'],
  sleepy:  ['😴','💤','🥱'],
  blinded: ['🙈','😵','🫣'],
  shocked: ['⚡','😱','🫨'],
  rage:    ['😡','🤬','💢','👹'],
  pumped:  ['💪','😤','🔥','✊'],
  death:   ['😵','💫','👻','🪦'],
  idle:    ['🥱','🤔','👀','🎵','😴','🙂','🫣'],
  win:     ['🥳','🎉','😄','🙌','🤩','💃'],
  loss:    ['😭','😩','😞','🏳️'],
};;
const EMOTE_CHANCE = {dazed:.55, sleepy:.6, blinded:.5, shocked:.5, rage:.6, pumped:.4, summon:.35, attack:.22, hurt:.18, hurtBig:.5, lowHp:.45, dodge:.6, blocked:.4, healed:.4, frozen:.5, poisoned:.4, burning:.4, kill:.55, death:.35, idle:.25, win:1, loss:.7};;
const EMOTE_LAST_HIT = new Map();;
const CASTLE_EMOTES = [['hello', '👋', 'ui.multi1-hello'], ['gg', '👏', 'ui.multi1-gg'], ['wow', '🤩', 'ui.multi1-wow'], ['laugh', '😄', 'ui.multi1-laugh'], ['think', '🤔', 'ui.multi1-think'], ['oops', '🙈', 'ui.multi1-oops']];;
const castleEmoteOf = id=> CASTLE_EMOTES.find(e=> e[0] === id) || null;;
const CASTLE_CAST_OF = {'wandering-traveller':'traveller', rat:'traveller', badger:'thistle-baron', otter:'raider-otter', hummingbird:'vesper', frog:'frog', toad:'frog', beetle:'beetle', hedgehog:'hedgehog', raccoon:'smoke-raccoon', seal:'harp-seal-pup', stoat:'snow-ermine', weasel:'snow-ermine', mole:'prospector-mole', crab:'salvager-hermit-crab', pigeon:'courier-pigeon', bird:'courier-pigeon', mouse:'courier'};;
const CASTLE_TEMPERS = {warm:{hello:'hello', gg:'gg', wow:'laugh', laugh:'laugh', think:'think', oops:'gg'}, proud:{hello:'think', gg:'laugh', wow:'gg', laugh:'think', think:'laugh', oops:'laugh'},
  sly:{hello:'laugh', gg:'oops', wow:'laugh', laugh:'think', think:'hello', oops:'wow'}, shy:{hello:'hello', gg:'oops', wow:'oops', laugh:'oops', think:'think', oops:'oops'}};;
const DUEL_QUIET_MS = 30000;;
const FIVE_PAW = ['....##.##....', '....oo.oo....', '##..oo.oo..##', 'oo..##.##..oo', 'oo.#######.oo', '.###########.', '.###ooooo###.', '.##ooooooo##.', '.###ooooo###.', '..#########..', '...#######...', '...#######...', '...#######...'];;
const BARK_CHANCE = {play:1/3, kill:1/2, death:1/3, trigger:1/2, idle:1/2};;
const SPEECH_TO_BARK_KIND = {onSpawn:'play', onDeath:'death', onSkill:'trigger', idle:'idle'};;
const BARK_VOICES = {
  Rodent:{base:800, rate:17, wave:'square', spread:.22, formant:2.1, gain:.55, drop:.92}, Lagomorph:{base:720, rate:15, wave:'triangle', spread:.22, formant:2.2},
  Erinaceid:{base:680, rate:15, wave:'triangle', spread:.2, formant:2.2}, Bird:{base:880, rate:16, wave:'sine', spread:.32, formant:2.0, drop:1.05},
  Bat:{base:1150, rate:18, wave:'square', spread:.2, formant:1.8, gain:.45}, Insect:{base:1250, rate:20, wave:'sawtooth', spread:.1, formant:1.6, gain:.38},
  Arachnid:{base:980, rate:17, wave:'sawtooth', spread:.12, formant:1.7, gain:.4}, Myriapod:{base:900, rate:18, wave:'sawtooth', spread:.1, formant:1.7, gain:.4},
  Mustelid:{base:480, rate:13, wave:'triangle', spread:.2, formant:2.4}, Procyonid:{base:520, rate:14, wave:'triangle', spread:.26, formant:2.3},
  Herpestid:{base:560, rate:15, wave:'triangle', spread:.22, formant:2.3}, Canid:{base:330, rate:11, wave:'sawtooth', spread:.2, formant:2.6, gain:.5},
  Hyaenid:{base:360, rate:12, wave:'sawtooth', spread:.34, formant:2.5, gain:.5}, Felid:{base:410, rate:11, wave:'triangle', spread:.28, formant:2.3},
  Feline:{base:410, rate:11, wave:'triangle', spread:.28, formant:2.3}, Primate:{base:210, rate:9, wave:'sawtooth', spread:.22, formant:3.0, gain:.55},
  Ursid:{base:150, rate:7, wave:'sawtooth', spread:.14, formant:3.4, gain:.6, drop:.8}, Bovine:{base:145, rate:7, wave:'sawtooth', spread:.15, formant:3.2, gain:.55},
  Cervid:{base:300, rate:10, wave:'triangle', spread:.2, formant:2.6}, Equid:{base:260, rate:10, wave:'sawtooth', spread:.24, formant:2.8, gain:.5},
  Suid:{base:230, rate:10, wave:'square', spread:.2, formant:2.8, gain:.45}, Megafauna:{base:110, rate:6, wave:'sawtooth', spread:.12, formant:3.6, gain:.6, drop:.8},
  Xenarthran:{base:230, rate:6, wave:'triangle', spread:.14, formant:2.8, drop:.9}, Pinniped:{base:300, rate:10, wave:'sine', spread:.3, formant:2.6, vibrato:5},
  Reptile:{base:200, rate:8, wave:'triangle', spread:.12, formant:3.2, drop:.8}, Amphibian:{base:280, rate:10, wave:'square', spread:.18, formant:2.4, gain:.45},
  Dragon:{base:100, rate:6, wave:'sawtooth', spread:.12, formant:4.2, gain:.65, drop:.75}, Fish:{base:620, rate:12, wave:'sine', spread:.25, formant:2.0, vibrato:9},
  Mollusc:{base:240, rate:9, wave:'sine', spread:.2, formant:2.8, vibrato:6}, Echinoderm:{base:200, rate:7, wave:'sine', spread:.18, formant:3.0, vibrato:4}  , Crustacean:{base:520, rate:15, wave:'square', spread:.15, formant:2.0, gain:.4},
  Cnidarian:{base:700, rate:10, wave:'sine', spread:.3, formant:1.9, vibrato:7}, Cetacean:{base:150, rate:6, wave:'sine', spread:.32, formant:3.0, vibrato:4, drop:1.12},
  Annelid:{base:420, rate:9, wave:'sine', spread:.16, formant:2.2, vibrato:5}, Plant:{base:165, rate:6, wave:'sine', spread:.16, formant:3.2, drop:.92},
  Elemental:{base:240, rate:10, wave:'square', spread:.05, formant:2.6, gain:.45}, Undead:{base:170, rate:8, wave:'sawtooth', spread:.1, formant:2.2, vibrato:5, gain:.5},
  Mammal:{base:380, rate:12, wave:'triangle', spread:.2, formant:2.4},
};;
const BARK_VOICE_BY_ARCH = {Hummingbird:{base:1150, rate:21, wave:'sine', spread:.34, formant:1.9, drop:1.08}, Owl:{base:430, rate:9, wave:'sine', spread:.2, formant:2.6},
  Eagle:{base:700, rate:13, wave:'sine', spread:.28, formant:2.1}, Mouse:BARK_VOICES.Rodent, Bear:BARK_VOICES.Ursid, Elephant:BARK_VOICES.Megafauna, Structure:{base:200, rate:9, wave:'square', spread:.04, formant:2.6, gain:.4}};;
const barkState = {match:null, roundBy:new Map(), arrived:new Set(), killed:new Set()};; const barkQueue = [];;
const arriveCalls = {match: null, seen: new Set(), at: 0};;
const RANK_PLACES = ['mq', 'm1', 'mtg', 'msf', 'my', 'mdd', 'mfj', 'mbk', 'mn', 'mz'];;
const rankRef = id=> String(id || '').replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 64);;
const rankLast = (kind, s, out)=>{ out.m = rankMonth(); s.last[kind] = out; return out; };;
const rankLine = (kind, job)=> rankQ[kind] = (rankQ[kind] || Promise.resolve()).then(job, job);;
const RANK_WHY = {win: 'ui.rank2-win', loss: 'ui.rank2-loss', run: 'ui.rank2-run', climb: 'ui.rank2-climb', high: 'ui.rank2-high', bonus: 'ui.rank2-bonus', guard: 'ui.rank2-guard', cap: 'ui.rank2-cap'};;
const EXP_KW_N = new Set(['armor', 'thorns', 'poison', 'bleed', 'regen', 'shield']);;
const EXP_TWIST_ICON = {sunlit: '☀️', moonlit: '🌙', highWater: '🌊', mendingGround: '💚', raptorRoost: '🦅', nettles: '🌿', bounty: '💰', plenty: '🎴', bargains: '🏷️', vanguard: '🃏'};;
__bwLateIn.applc=1;
