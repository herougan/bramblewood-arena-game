// 2027-01-02 (package PAGES4): forces each kind of fight end and measures the results card. node tools/ui/fight_ends.js [name-regex] [360x740,390x664]; OUT=<dir> for pictures.
'use strict';
const path=require('path'), ROOT=process.env.BW_ROOT||path.join(__dirname,'../..'), V=require(ROOT+'/docs/design/village2/shoot.js');
const only=new RegExp(process.argv[2]||'.'), sizes=(process.argv[3]||'360x740,390x664').split(','), OUT=process.env.OUT||'/tmp/fight_ends';
require('fs').mkdirSync(OUT,{recursive:true});
const START={
 firstwin:[{map:0}, `const m=mainConquestMaps()[0]; startConquestMatch(m.id, m.nodes.filter(x=>x.kind!=='tutorial')[0].key,{skipEnergyCost:true,noOpener:true})`, 1],
 win:[{map:12}, `const m=mainConquestMaps()[12]; startConquestMatch(m.id, m.nodes[0].key,{skipEnergyCost:true,noOpener:true})`, 1],
 boss:[{map:12}, `const m=mainConquestMaps()[12]; const n=m.nodes.find(x=>x.kind==='boss')||m.nodes[m.nodes.length-1]; startConquestMatch(m.id,n.key,{skipEnergyCost:true,noOpener:true})`, 1],
 maplast:[{map:12}, `const m=mainConquestMaps()[12]; const p=loadConquestProgress(); const main=m.nodes.filter(x=>x.kind!=='tutorial'); const last=main.find(x=>x.kind==='boss')||main[main.length-1]; main.forEach(x=>{ if(x!==last) p.completed.push(conquestNodeId(m.id,x.key)); }); saveConquestProgress(p); startConquestMatch(m.id,last.key,{skipEnergyCost:true,noOpener:true})`, 1],
 loss:[{map:12}, `const m=mainConquestMaps()[12]; startConquestMatch(m.id, m.nodes[0].key,{skipEnergyCost:true,noOpener:true})`, 2],
 draw:[{map:12}, `const m=mainConquestMaps()[12]; startConquestMatch(m.id, m.nodes[0].key,{skipEnergyCost:true,noOpener:true})`, 0],
 flee:[{map:12}, `const m=mainConquestMaps()[12]; startConquestMatch(m.id, m.nodes[0].key,{skipEnergyCost:true,noOpener:true})`, 'flee'],
 quickwin:[{map:12}, `startMatch('ai')`, 1],
 quickloss:[{map:12}, `startMatch('ai')`, 2],
 gauntlet:[{map:25}, `startMatch('gauntlet')`, 2],
 tutwin:[{map:0}, `startTutorialMatch(1)`, 1],
 tutloss:[{map:0}, `startTutorialMatch(1)`, 2],
 dungeonwin:[{map:25}, `startDungeonFight()`, 1],
 dungeonloss:[{map:25}, `startDungeonFight()`, 2],
 raid:[{map:25}, `const rd=liveRaidDefs()[0]; const st=currentRaidStateFor(rd); const ids=(rd.parts||[]).map(p=>p.id); for(const id of ids){ startRaidPartMatch(rd,id); if(matchState) break; }`, 2],
 raidwin:[{map:25}, `const rd=liveRaidDefs()[0]; const ids=(rd.parts||[]).map(p=>p.id); for(const id of ids){ startRaidPartMatch(rd,id); if(matchState) break; }`, 1],
 puzzlewin:[{map:25}, `await ensureGroup('puzzle'); pzFightStart(BramblewoodPuzzle.fights()[0].id)`, 'pzwon'],
 puzzleloss:[{map:25}, `await ensureGroup('puzzle'); pzFightStart(BramblewoodPuzzle.fights()[0].id)`, 'pzlost'],
};
(async()=>{ const b=await V.pw().chromium.launch({executablePath:V.EXE});
 for(const [name,[o,js,how]] of Object.entries(START)){ if(!only.test(name)) continue; for(const sz of sizes){ const [w,h]=sz.split('x').map(Number); let ctx;
  try{ const r0=await V.open(b,{...o,root:ROOT,dpr:1},w,h,{isMobile:true,hasTouch:true}); const pg=r0.pg; ctx=r0.ctx; await pg.waitForTimeout(700);
   await pg.evaluate(`(async()=>{ window.showCoachTip=window.maybeShowCoachTip=()=>{}; const d=getCardDefs(); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); switchTab('play'); ${js}; })()`);
   await pg.waitForFunction(()=>matchState&&matchState.players[1].hand.length,null,{timeout:30000}); await pg.waitForTimeout(2500);
   await pg.evaluate(async how=>{ const m=matchState; for(let i=0;i<50&&(m.resolving||m._committing);i++) await new Promise(r=>setTimeout(r,300)); document.querySelectorAll('#npcPromptOverlay, .vs-overlay').forEach(e=>e.remove());
     if(how==='pzwon'||how==='pzlost'){ m.puzzleEnd=how==='pzwon'?'won':'lost'; if(how==='pzwon') m.players[2].hq.hp=0; m.over=true; pzFightEnd(m); return; }
     if(how==='flee'){ m.forcedWinner=2; m.endReason='forfeit'; } else if(how===0){ m.forcedWinner=0; m.endReason='drawOffer'; } else { const q=m.players[how===1?2:1].hq; q.shield=0; q.hp=0; m.forcedWinner=how; m.endReason=null; if(m.dungeon) m.dungeon.wave=m.dungeon.waves.length-1; }
     resolveRound({manual:true,run:()=>true}); }, how);
   const sel = String(how).startsWith('pz') ? '.pz-fight, .pz-panel, .pz-card, [class*="pz-"] h2' : '.winloss-card';
   if(String(how).startsWith('pz')) await pg.waitForTimeout(5000); else { await pg.waitForSelector('.winloss-card',{timeout:45000}); await pg.waitForTimeout(name.startsWith("raid")?11000:5000); }
   await pg.evaluate(()=>{ document.querySelectorAll('#toastHost').forEach(e=>e.style.display='none'); });
   const res=await pg.evaluate(isPz=>{ let c=document.querySelector('.winloss-card'); if(isPz){ const h=[...document.querySelectorAll('h2')].reverse().find(e=>e.offsetHeight&&e.closest('[class*="pz"]')); c=h&&h.parentElement; }
     if(!c) return {none:[...document.querySelectorAll('body > div')].filter(e=>e.offsetHeight>200).map(e=>e.className).slice(-4)};
     const cr=c.getBoundingClientRect(); const btns=[...c.querySelectorAll('button, [role=button], a.btn')].filter(e=>e.offsetHeight&&getComputedStyle(e).visibility!=='hidden').map(e=>{ const r=e.getBoundingClientRect(); const t=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); return {id:e.id||e.getAttribute('aria-label')||e.textContent.trim().slice(0,20), y:Math.round(r.top), b:Math.round(r.bottom), x:Math.round(r.left), r:Math.round(r.right), w:Math.round(r.width), h:Math.round(r.height), seen:!!t&&(e===t||e.contains(t))}; });
     const small=[]; c.querySelectorAll('*').forEach(e=>{ if(!e.offsetHeight||e.closest('.card-tile, .rw-card, .rank-hex, .board-card')) return; const txt=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(''); if(txt.length>1){ const f=parseFloat(getComputedStyle(e).fontSize); if(f<12) small.push(e.className+':'+f+':'+txt.slice(0,20)); } });
     return {H:innerHeight,W:innerWidth,card:[Math.round(cr.top),Math.round(cr.bottom),Math.round(cr.left),Math.round(cr.right)],over:c.scrollHeight-c.clientHeight,ov:getComputedStyle(c).overflowY,sx:c.scrollWidth-c.clientWidth,btns,small:small.slice(0,6)}; }, String(how).startsWith('pz'));
   await pg.screenshot({path:`${OUT}/${name}-${w}.png`});
   const bad=(res.btns||[]).filter(x=>!x.seen||x.b>res.H+1||x.y<-1||x.r>res.W+1||x.x<-1), tiny=(res.btns||[]).filter(x=>x.h<44||x.w<44);
   console.log(name,sz,'over',res.over,res.ov,'sx',res.sx,'OFF',JSON.stringify(bad.map(x=>[x.id,x.y,x.b,x.seen])),'<44',JSON.stringify(tiny.map(x=>[x.id,x.w,x.h])),'n',(res.btns||[]).length, res.none?JSON.stringify(res.none):'', (res.small||[]).length?'small '+res.small.join('|'):'', pg.errs.slice(0,2).join(' | '));
  }catch(e){ console.log(name,sz,'ERR',String(e).slice(0,300)); } finally{ if(ctx) await ctx.close(); } } }
 await b.close(); })();
