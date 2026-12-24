#!/usr/bin/env node
// 2026-12-24 (package MAPRM2-ROAD): a joint pick per map over every trial row of tools/road4160c/trials.js (A seed). trials.js pick takes fights
// one at a time (greedy), so a card one fight wants can block another fight's better deck under the map's reuse line; this keeps the --beam best
// partial picks of the map (beam), each read whole by trials.js legalSet, and ranks them by fights out of band, then the sum of gaps.
// Fights in --fixed (applied fixes) keep their deck. Candidates: the 40 closest legal decks of each fight that close its gap 2+.
//   node docs/balance/maprm2road/joint.js --base A.jsonl --rows r1.jsonl,r2.jsonl --fixed fixes-1.jsonl --maps m23,m3 --out picks.json [--beam 300]
'use strict';
const path=require('path'),ROOT=path.resolve(__dirname,'..','..','..');process.chdir(ROOT);
const fs=require('fs');const a=process.argv.slice(2),arg=(k,d)=>{const i=a.indexOf('--'+k);return i>=0?a[i+1]:d};
const T=require(path.join(ROOT,'tools','road4160c','trials.js'));const G=require(path.join(ROOT,'tools','lib_bramble.js')).G;
const rd=f=>fs.readFileSync(f,'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
const base={};rd(arg('base')).forEach(r=>base[r.map+':'+r.key]=r);
const rows=[].concat(...arg('rows').split(',').map(rd)).filter(r=>r.games>=400&&r.deck);
const fixed=new Set((arg('fixed','')||'').split(',').filter(Boolean).map(rd).flat().map(x=>x.map+':'+x.key));
const BEAM=+arg('beam',300);const keyOf=d=>Object.keys(d).sort().map(id=>id+':'+d[id]).join(',');
const out={};
for(const mid of arg('maps').split(',')){
  const m=G.CONQUEST_MAPS.find(x=>x.id===mid);const orig={};for(const n of m.nodes)if(n.deck)orig[n.key]=Object.assign({},n.deck);
  const nodeOf=k=>m.nodes.find(n=>n.key===k);
  const fights=[...new Set(rows.filter(r=>r.map===mid&&!fixed.has(mid+':'+r.key)).map(r=>r.key))];
  const cands={};for(const k of fights){const b=base[mid+':'+k];const n=nodeOf(k);
    const seen=new Set();const list=[{none:true,win:b.win,deck:orig[k],shieldOverride:n.shieldOverride,hqHp:n.hqHp,why:'(as now)'}];
    rows.filter(r=>r.map===mid&&r.key===k&&!/~0$/.test(r.id)&&Math.abs(r.win-b.target)<=Math.abs(b.win-b.target)-2).sort((x,y)=>Math.abs(x.win-b.target)-Math.abs(y.win-b.target)).forEach(r=>{const s=keyOf(r.deck)+'|'+r.shieldOverride+'|'+r.hqHp;if(seen.has(s))return;seen.add(s);list.push(r)});
    cands[k]=list.filter(c=>{if(c.none)return true;const d={};for(const kk of Object.keys(orig))d[kk]=Object.assign({},orig[kk]);d[k]=c.deck;return !T.legalSet(mid,d,orig).bad;}).slice(0,40);}
  const order=fights.slice().sort((x,y)=>Math.abs(base[mid+':'+y].win-base[mid+':'+y].target)-Math.abs(base[mid+':'+x].win-base[mid+':'+x].target));
  const score=(st)=>{let o=0,s=0;for(const k of order){const b=base[mid+':'+k];const c=st.pick[k];const w=c?c.win:b.win;if(w<b.lo||w>b.hi)o++;s+=Math.abs(w-b.target)}return o*1000+s};
  let beam=[{pick:{}}];
  for(const k of order){const next=[];
    for(const st of beam)for(const c of cands[k]){const pick=Object.assign({},st.pick,{[k]:c});const decks={};for(const kk of Object.keys(orig))decks[kk]=Object.assign({},pick[kk]&&!pick[kk].none?pick[kk].deck:orig[kk]);
      if(!c.none){const lg=T.legalSet(mid,decks,orig);if(lg.bad)continue;}next.push({pick});}
    next.forEach(s=>s.sc=score(s));next.sort((x,y)=>x.sc-y.sc);beam=next.slice(0,BEAM);}
  const best=beam[0];
  for(const k of order){const b=base[mid+':'+k],c=best.pick[k];console.log(`${mid} ${b.code.padEnd(7)} t ${b.target.toFixed(1)} A ${b.win} -> ${c.win}${c.win>=b.lo&&c.win<=b.hi?' (in band)':''}  ${c.why.slice(0,160)}`);
    if(!c.none)out[mid+':'+k]={code:b.code,map:mid,key:k,deck:c.deck,shieldOverride:c.shieldOverride,hqHp:c.hqHp,why:c.why,a0:b.win,a:c.win,target:b.target,lo:b.lo,hi:b.hi,deck0:b.deck,start:c.start,id:c.id};}
}
if(arg('out'))fs.writeFileSync(arg('out'),JSON.stringify(out,null,1)+'\n');console.log(Object.keys(out).length,'picks');
