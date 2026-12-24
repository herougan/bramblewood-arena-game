const s=JSON.parse(require('fs').readFileSync('/home/claude/wt-e2erpg/tests/e2e/rpg_flow_2026_12_24.guest-map1.json','utf8'));
const cc=JSON.parse(s.bramblewood_arena_card_copies), pr=JSON.parse(s.bramblewood_conquest_progress_v1);
const tp=JSON.parse(s.bramblewood_tutorial_progress_v1);
const ev=[['tut1 done',tp.doneAt]]; Object.entries(pr.clearedAt).forEach(([k,v])=>ev.push([k+' '+pr.ranks[k],v])); ev.sort((a,b)=>a[1]-b[1]);
const rows=[]; for(const [id,a] of Object.entries(cc)) a.forEach(c=>{ const t=parseInt(c.uid.slice(1,9),36); rows.push([t,id,c.level,c.tut?'tut':'']); });
rows.sort((a,b)=>a[0]-b[0]);
let ei=0; const t0=rows[0][0];
for(const r of rows){ while(ei<ev.length && ev[ei][1]<=r[0]){ console.log('   ---- event', ev[ei][0], ((ev[ei][1]-t0)/1000).toFixed(0)+'s'); ei++; } console.log(((r[0]-t0)/1000).toFixed(0)+'s', r[1], 'L'+r[2], r[3]); }
while(ei<ev.length){ console.log('   ---- event', ev[ei][0], ((ev[ei][1]-t0)/1000).toFixed(0)+'s'); ei++; }
console.log('deck', s.bramblewood_arena_deck); console.log('currencies', s.bramblewood_arena_currencies.slice(0,80)); console.log('lifetime', s.bramblewood_lifetime_stats_v1);
console.log('faction pool', s.bramblewood_faction_pool_v1 || s.bramblewood_faction2_pool_v1 || Object.keys(s).filter(k=>/faction/.test(k)));
