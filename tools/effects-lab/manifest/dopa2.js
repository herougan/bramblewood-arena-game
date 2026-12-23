// Package DOPA2 (2026-12-24, owner 12-23 07:37: "perfect dopamine cycles ... levelling up ... collecting quests/notices and achievements"): the four reward
// moments built after DOPA1 (docs/design/dopa1-audit-2026-12-23.md "After DOPA2"), bramblewood-fx-v.js section 10c (window.FX.V), key D2 (labels start "DOPA2 ·"; the Lab upper-cases keys, so each is distinct in capitals).
// Each play closes itself. The achievement stamp, the Forge count and the seal land on a stand-in medal / card / notice drawn here. Frame strips: tools/dopa2_frames_2026_12_24.js.
(function(){
const R = FXLAB.register, V = ()=> window.FX.V;
// a stand-in on the stage's page, removed after the play (the Lab clears <body> overlays between plays too)
const prop = (html, css)=>{ const e = document.createElement('div'); e.style.cssText = 'position:fixed; z-index:5; ' + css; e.innerHTML = html; document.body.appendChild(e); return e; };
const after = (p, els)=> Promise.resolve(p).then(r=>{ els.forEach(e=> e.remove()); return r; });
const medals = n=> [1, 2, 3].slice(0, n).map(i=> prop(['🥇', '⚔️', '🏆'][i - 1], `left:calc(50% + ${(i - 2)*80 - 26}px); top:40%; width:52px; height:52px; border-radius:50%; display:grid; place-items:center; font-size:24px; --m-a:${['#e7b384', '#eef1f5', '#ffe49a'][i - 1]}; --m-b:${['#8a5332', '#8c97a6', '#b8862a'][i - 1]}; background:radial-gradient(circle at 35% 30%, var(--m-a), var(--m-b));`));
const stamp = (n, level)=>{ const m = medals(n); return after(V().achvStamp(m.map((el, i)=> ({el, icon: el.textContent, tier: i + 1})), {level}), m); };
const card = ()=> prop('<div class="stats" style="position:absolute; left:0; right:0; bottom:6px; display:flex; justify-content:space-between; padding:0 10px; font:800 15px/1.4 sans-serif; color:#fff"><span class="atk">⚔4</span><span class="hp">❤10</span></div>',
  'left:calc(50% - 75px); top:28%; width:150px; height:210px; border-radius:12px; background:linear-gradient(160deg, #6a8f5a, #2d4a2a); box-shadow:0 0 0 3px #e8d9a8;');
const count = level=>{ const c = card(); return after(V().statCount(c, [{k:'atk', icon:'⚔', from:4, to:6}, {k:'hp', icon:'❤', from:10, to:13}], {level}), [c]); };
const note = ()=> prop('', 'left:calc(50% - 80px); top:30%; width:160px; height:190px; border-radius:3px; rotate:-1deg; background:linear-gradient(180deg,#fff8e6,#f3e4c2); box-shadow:0 6px 12px rgba(60,30,0,.35);');
const seal = (o)=>{ const n = note(); return after(V().sealCrack(n, Object.assign({paper:n}, o)), [n]); };
R({id:'level-gift', stage:'screen', note:'DOPA2: right after "Level N!", what the level gives: a card drops from the top, the star with N pops and turns, each gift pops in from its icon with sparks (lootPop); a look the level opens pops with unlockChime and a ›, and a tap on the card opens the character editor. Never blocks: with no place to go, any tap closes it. Low: no turn, no sparks; reduced motion: a fade.',
  inGameHook:'dopa2LevelGot from res3CheckLevelTrack (the level track paid): after FX.F\'s "Level N!" star (or the results\' / map\'s XP bar) and the packs the level gave (arena_app.js DOPA2 block)', variants:[
  {key:'D2L', label:'DOPA2 · Level 7: 100 Maple Leaves + 50 Dust', play:()=> V().levelGift({level:'high', n:7, gifts:[{icon:'🍁', name:'100 Maple Leaves + 50 Dust'}], labels:{head:'Level 7'}})},
  {key:'D2K', label:'DOPA2 · Level 10: a pack and a new look (tap: the editor)', play:()=> V().levelGift({level:'high', n:10, gifts:[{icon:'🌿', name:'Hedgerow Pouch'}], opens:[{icon:'🔤', name:'New look: Old Kingdom'}], onOpen:()=>{}, labels:{head:'Level 10'}})},
  {key:'D2C', label:'DOPA2 · Level 3: the card it gave', play:()=> V().levelGift({level:'high', n:3, gifts:[{icon:'🦔', name:'Hedge Scout'}], labels:{head:'Level 3'}})},
  {key:'D2Q', label:'DOPA2 · Reduced motion: a fade', play:()=> V().levelGift({level:'reduced', n:7, gifts:[{icon:'🍁', name:'100 Maple Leaves + 50 Dust'}], labels:{head:'Level 7'}})},
]});
R({id:'achv-stamp', stage:'screen', note:'DOPA2: an achievement claimed: its medal, big and tilted, slams down onto the row\'s medal (woodKnock), which squashes; a ring, sparks, the ✓ pops; the achievement chime; then the game\'s reward rush starts from it and the row redraws claimed. Claim all: the rows stamp one after another (110 ms apart), one rush. A tap skips to the stamp. Reduced motion: the medal and ✓ fade in.',
  inGameHook:'dopa2AchvStamp from the Achievements page\'s Claim and Claim all (wireAchievementsPanel); a claim goes first in the DOPA queue', variants:[
  {key:'D2A', label:'DOPA2 · One claim (bronze)', play:()=> stamp(1, 'high')},
  {key:'D2B', label:'DOPA2 · Claim all: three rows', play:()=> stamp(3, 'high')},
  {key:'D2X', label:'DOPA2 · Reduced motion: a fade', play:()=> stamp(1, 'reduced')},
]});
R({id:'stat-count', stage:'screen', note:'DOPA2: a card levelled in the Forge: as the temper ends, each stat that grew pops over its plate on the card and counts up, a tick a step (countTick), a green +N rising; the counted one steps back for the next; all shrink into the card. Fits the Forge\'s 0.9 s hold after the LEVEL burst (its length is unchanged). A tap skips to the end values. Reduced motion: the end values fade in.',
  inGameHook:'dopa2ForgeCount from forgeTemper, as forgeTemperAnimation resolves (not awaited)', variants:[
  {key:'D2S', label:'DOPA2 · Attack 4 to 6, Health 10 to 13', play:()=> count('high')},
  {key:'D2T', label:'DOPA2 · Reduced motion: the end values', play:()=> count('reduced')},
]});
R({id:'seal-crack', stage:'screen', note:'DOPA2: a notice claimed: a wax seal with the notice\'s rank hex (or the quest\'s icon) stamps onto the paper (woodKnock), trembles, cracks in two with wax bits (lockBreak); at the crack the game\'s "Rank A notice!" ribbon and reward rush start. A tap skips to the crack. Low: no tremble, no bits; reduced motion: a fade.',
  inGameHook:'dopa2NoticeSeal from the Notices board\'s claim (openQuestsModal, [data-claim-id]); a claim goes first in the DOPA queue', variants:[
  {key:'D2N', label:'DOPA2 · An S notice', play:()=> seal({level:'high', rank:'S'})},
  {key:'D2M', label:'DOPA2 · An A notice', play:()=> seal({level:'high', rank:'A'})},
  {key:'D2P', label:'DOPA2 · A plain notice (its icon)', play:()=> seal({level:'high', icon:'⚔️'})},
  {key:'D2O', label:'DOPA2 · Reduced motion: a fade', play:()=> seal({level:'reduced', rank:'S'})},
]});
})();
