// Package DOPA1 (2026-12-23, owner 07:37: "we need to perfect dopamine cycles ... getting items ... achievements, and of course, ranking up"): the three
// reward moments built after the audit (docs/design/dopa1-audit-2026-12-23.md), bramblewood-fx-v.js section 10b (window.FX.V), key DP (labels start "DOPA1 ·").
// Each play closes itself (a short dwell for the big rank-up). Frame strips: tools/dopa1_frames_2026_12_23.js.
(function(){
const R = FXLAB.register, V = ()=> window.FX.V;
const rank = r=>{ const T = ['Sprout', 'Sapling', 'Thicket', 'Heartwood', 'Elderwood', 'Starwood'], z = (r - 1500)/300, E = [-1.5, -.75, 0, .75, 1.5];
  let i = E.findIndex(e=> z < e); if(i < 0) i = 5; const lo = i ? E[i - 1] : E[0] - .75, hi = i === 5 ? E[4] + .75 : E[i], sub = Math.min(5, Math.floor(Math.min(.999, Math.max(0, (z - lo)/(hi - lo)))*5) + 1);
  return {tier: T[i], tierIndex: i, sub, label: T[i] + ' ' + sub}; }; // as the game's rankForRating
const L = {title:'Rank up!', tierUp:'New tier!', skip:'Tap to skip'};
const items = ids=> ids.map(([icon, name, color])=> ({icon, name, color}));
R({id:'rank-up', stage:'screen', note:'DOPA1: a ranked tier reached for the first time: the screen dims, the old crest trembles while the new tier\'s light builds, cracks in two, the new crest slams down (a jolt, sparks, rays), its name, "New tier!" and its five pips, the reached one popping (rareRise, leaderSlam, heroLevel, unlockChime). A tap / Esc skips, again closes. A sub-rank (or a tier reached before): a card drops from the top, the label turns over, the new pip pops (unlockChime). Effects Low: no tremble, 6 sparks; reduced motion: a fade.',
  inGameHook:'dopaRankNote from saveRatingLocal, after a PvP / live ranked / online raid fight (arena_app.js DOPA1 block); over the results once they have shown for 2.2 s', variants:[
  {key:'DPR', label:'DOPA1 · New tier: Thicket 5 to Heartwood 1', play:()=> V().rankUp({from:rank(1480), to:rank(1520), big:true, level:'high', dwell:1500, labels:L})},
  {key:'DPS', label:'DOPA1 · New tier: Elderwood 5 to Starwood 1', play:()=> V().rankUp({from:rank(1940), to:rank(1960), big:true, level:'high', dwell:1500, labels:L})},
  {key:'DPm', label:'DOPA1 · A sub-rank: Heartwood 2 to 3', play:()=> V().rankUp({from:rank(1560), to:rank(1600), level:'high', labels:L})},
  {key:'DPL', label:'DOPA1 · Effects Low: new tier, no tremble', play:()=> V().rankUp({from:rank(1480), to:rank(1520), big:true, level:'low', dwell:1500, labels:L})},
  {key:'DPr', label:'DOPA1 · Reduced motion: new tier, a fade', play:()=> V().rankUp({from:rank(1480), to:rank(1520), big:true, level:'reduced', dwell:1500, labels:L})},
]});
R({id:'achv-pop', stage:'screen', note:'DOPA1: achievements became ready outside a fight: a card drops from the top, the medal (the achievement\'s icon; bronze, silver, gold, crystal by tier) swings in on its ribbon and shines, sparks (achievement cue). A tap on it opens Achievements; it never blocks the page. Several at once: the highest tier\'s medal and "+N". Reduced motion: a fade.',
  inGameHook:'dopaAchvCheck after the milestone check (soonCheckMilestones), outside a fight (a fight\'s own stay with its results chip)', variants:[
  {key:'DPA', label:'DOPA1 · Card Collector (bronze)', play:()=> V().achvPop([{icon:'🗂️', title:'Card Collector', tier:1}], {level:'high', labels:{head:'Achievement unlocked'}})},
  {key:'DPG', label:'DOPA1 · Three at once: Battle-Hardened (gold) +2', play:()=> V().achvPop([{icon:'🏆', title:'Battle-Hardened', tier:3}, {icon:'🗂️', title:'Card Collector', tier:1}, {icon:'⚔️', title:'Seasoned Warrior', tier:2}], {level:'high', labels:{head:'Achievement unlocked'}})},
  {key:'DPW', label:'DOPA1 · Wyrmslayer (crystal)', play:()=> V().achvPop([{icon:'🐉', title:'Wyrmslayer', tier:4}], {level:'high', labels:{head:'Achievement unlocked'}})},
  {key:'DPa', label:'DOPA1 · Reduced motion: a fade', play:()=> V().achvPop([{icon:'🗂️', title:'Card Collector', tier:1}], {level:'reduced', labels:{head:'Achievement unlocked'}})},
]});
R({id:'item-get', stage:'screen', note:'DOPA1: field-kit items found: the pack pops up where the claim was tapped, wobbles (shelfPick), each item springs out in its colour with its name (lootPop), then drops back in, the pack squashing on each (pickup). Never blocks: any tap ends it. Reduced motion: the pack and the items fade in place.',
  inGameHook:'dopaItemGot from grantKitItems (a notice, a weekly tier, the Trail); on the results, over each kit chip (FX.F.hooks.resultsShown)', variants:[
  {key:'DPI', label:'DOPA1 · One item: Healing Draught', play:()=> V().itemGet(items([['🧪', 'Healing Draught', '#5fd18a']]), {level:'high'})},
  {key:'DPJ', label:'DOPA1 · Three items', play:()=> V().itemGet(items([['🏺', 'Fire Pot', '#ff7a3a'], ['🍯', 'Honey Cake', '#f2c14e'], ['🗺️', 'Scout\'s Map', '#6fb6e8']]), {level:'high'})},
  {key:'DPi', label:'DOPA1 · Reduced motion: a fade', play:()=> V().itemGet(items([['🧪', 'Healing Draught', '#5fd18a'], ['🪵', 'Kindling Bundle', '#e0a050']]), {level:'reduced'})},
]});
})();
