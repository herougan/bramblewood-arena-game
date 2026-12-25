require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
// 2026-12-04 (package PRICE3): which cards carry each theoretical skill of canonical/skill-costs.json, and the first map a player meets each card
// (cardObtainMap, a fight deck of G.CONQUEST_MAPS); counts on Maps 0-20 and 0-40, most-carried first.  node tools/price3/carriers_2026_12_04.js
const path=require('path'), ROOT=path.join(__dirname,'..','..');
process.chdir(ROOT);
const LB=require(ROOT+'/tools/lib_bramble.js'), G=LB.G, D=LB.CARD_DEFS_BASELINE, LMP=require(ROOT+'/tools/lib_map_pools.js');
const table=require(ROOT+'/canonical/skill-costs.json'), cards=require(ROOT+'/canonical/cards.json');
const th=table.skills.filter(s=>s.theoretical===true);
// fight-deck and reward appearances
const met={}; const note=(id,no,how)=>{ if(no==null) return; const m=met[id]=met[id]||{}; if(m[how]==null||no<m[how]) m[how]=no; };
for(const m of G.CONQUEST_MAPS){ if(m.reserved||m.tower) continue; const no=G.mapNumberOf(m.id); if(no==null) continue;
  for(const n of m.nodes){ let sm=no; try{ const x=G.nodeMapNumber(n); if(x!=null) sm=x; }catch(e){}
    Object.keys(n.deck||{}).forEach(id=>note(id,sm,'deck'));
    let r=[]; try{ r=G.nodeRewardCardIds(n)||[]; }catch(e){} r.forEach(id=>note(id,sm,'reward')); } }
const rows={};
for(const c of cards){ const d=D[c.id]; if(!d || c.test || /^test-/.test(c.id)) continue; /* test cards are no player's */ const e=c.effects||{};
  const inPlay=!LMP.isOutOfPlay(G,d); let om=null; try{ om=inPlay?G.cardObtainMap(d):null; }catch(e){}
  const m=met[c.id]||{}; const firsts=[om,m.deck,m.reward].filter(v=>v!=null); const first=firsts.length?Math.min(...firsts):null;
  const keys=Object.keys(e);
  for(const s of th){ let base=s.id, cond=null;
    if(s.kindOf){ const [b,rest]=s.kindOf.split('.'); base=b; cond=rest; }
    if(s.paramOf){ const [b,p]=s.paramOf.split('.'); base=b; }
    if(!keys.includes(base)) continue;
    const v=e[base];
    if(cond){ const kv=cond.split(','); const ok=kv.every(p=>{const [k,val]=p.split('='); return v&&typeof v==='object'&&String(v[k])===val;}); if(!ok) continue; }
    if(s.paramOf){ const p=s.paramOf.split('.')[1]; if(!(v&&typeof v==='object'&&v[p]!=null)) continue; }
    (rows[s.id]=rows[s.id]||[]).push({id:c.id,v:JSON.stringify(v).slice(0,60),inPlay,om,deck:m.deck,reward:m.reward,first,token:!!c.token,pool:!!c.pool,lumber:c.cost||c.lumber,wait:c.wait});
  }
}
const out=th.map(s=>{ const r=rows[s.id]||[]; const m20=r.filter(x=>x.first!=null&&x.first<=20).length, m40=r.filter(x=>x.first!=null&&x.first<=40).length;
  return {id:s.id,value:s.value,scale:s.scale,kindOf:s.kindOf,paramOf:s.paramOf,owner:!!s.ownerSet,all:r.length,m20,m40,cards:r}; }).sort((a,b)=>b.m20-a.m20||b.m40-a.m40||b.all-a.all);
require('fs').writeFileSync(path.join(ROOT,'docs/balance/price3/carriers.json'),JSON.stringify(out,null,1));
out.forEach(o=>console.log(o.id.padEnd(16),'m20',o.m20,'m40',o.m40,'all',o.all, o.cards.filter(x=>x.first!=null&&x.first<=40).map(x=>x.id+'@'+x.first+(x.om==null?'(nolist)':'')+' '+x.v).slice(0,6).join(' | ')));
