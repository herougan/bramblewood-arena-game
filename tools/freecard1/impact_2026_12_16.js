// FREECARD1 (2026-12-16): copied from the work dir so the band counts can be re-read; ROOT is the worktree it was run in.
// FREECARD1: what a first-Lumber budget term would move on the in-play Maps 0-20 creatures (tools/budget3/lib's bands; nothing written)
//   node impact.js <k Base points> [--json out]
// options: lift  = flat +k Base for a card costing 1+ (emulated as obtainMap + k / perMap on those cards: baseOf is linear in both)
//          cut   = flat -k Base for a free card (obtainMap - k / perMap)
//          per   = perLumber + k (Lumber 2 gets 2k, Lumber 3 3k)
const ROOT=require('path').join(__dirname,'..','..'), L=require(ROOT+'/tools/budget3/lib_2026_12_03.js');
const k=+process.argv[2], jsonOut=process.argv.includes('--json')?process.argv[process.argv.indexOf('--json')+1]:null;
const cards=L.J('canonical/cards.json');
const base=L.load(), perMap=+(base.table.budget.perMap ?? base.BB.DEFAULTS.perMap);
const inScope=r=> r.scope==='m0-50' && r.map!=null && r.map<=20;
const rowsOf=(ctx, xs)=> Object.fromEntries(L.measure(ctx, xs).filter(inScope).map(r=>[r.id,r]));
const fill=r=> (r.rows.find(x=>x.L===1)||r.rows[0]).u1, inFill=u=> u>=0.85 && u<=1.0001;
const A=rowsOf(base, cards), ids=Object.keys(A), byId=Object.fromEntries(cards.map(c=>[c.id,c]));
const shift=(pred, d)=> cards.map(c=> A[c.id] && pred(c) ? Object.assign({}, c, {obtainMap: base.T.obtainMapOf(c) + d/perMap}) : c);
const tbl=JSON.parse(JSON.stringify(base.table)); tbl.budget.perLumber=(+tbl.budget.perLumber||base.BB.DEFAULTS.perLumber)+k;
const opts={lift: [base, shift(c=> (+c.cost||0)>=1, k)], cut: [base, shift(c=> !(+c.cost>0), -k)], per: [L.load(tbl), cards]};
const cnt=R=>{const o={band:0,over:0,under:0,fillIn:0,fillOver:0,fillUnder85:0}; Object.values(R).forEach(r=>{o[r.status]++; const f=fill(r); if(inFill(f)) o.fillIn++; else if(f>1.0001) o.fillOver++; else o.fillUnder85++;}); return o;};
const byCost=R=>{const o={}; Object.values(R).forEach(r=>{const c=Math.min(2,+byId[r.id].cost||0); const s=o['L'+c+(c===2?'+':'')]=o['L'+c+(c===2?'+':'')]||{n:0,band:0,over:0,under:0,fillIn:0}; s.n++; s[r.status]++; if(inFill(fill(r))) s.fillIn++;}); return o;};
const out={k, perMap, cards: ids.length, now: cnt(A), nowByCost: byCost(A), options:{}};
console.log(`Maps 0-20 in-play creatures ${ids.length}; now ${JSON.stringify(out.now)} ${JSON.stringify(out.nowByCost)}`);
for(const [nm,[ctx,xs]] of Object.entries(opts)){ const Bv=rowsOf(ctx, xs), leave=[], enter=[];
  ids.forEach(id=>{ const a=A[id], b=Bv[id]; if(!b) return; const row={id, cost:+byId[id].cost||0, map:a.map, owner:a.owner, fillBefore:Math.round(fill(a)*1000)/10, fillAfter:Math.round(fill(b)*1000)/10, before:a.status, after:b.status};
    if(a.status==='band'&&b.status!=='band') leave.push(row); else if(a.status!=='band'&&b.status==='band') enter.push(row); });
  const o=out.options[nm]={after:cnt(Bv), afterByCost:byCost(Bv), leave:leave.length, leaveOver:leave.filter(x=>x.after==='over').length, leaveUnder:leave.filter(x=>x.after==='under').length, leaveOwner:leave.filter(x=>x.owner).length, enter:enter.length, leaveList:leave, enterList:enter};
  console.log(`${nm.padEnd(4)} k ${k}: leave band ${o.leave} (over ${o.leaveOver}, under ${o.leaveUnder}, owner ${o.leaveOwner}), enter ${o.enter}; after ${JSON.stringify(o.after)}`);
  leave.sort((a,b)=> Math.abs(b.fillAfter-100)-Math.abs(a.fillAfter-100)).slice(0,8).forEach(x=> console.log(`   ${x.id} L${x.cost} map ${x.map}${x.owner?' owner':''}: fill ${x.fillBefore} -> ${x.fillAfter}, ${x.before} -> ${x.after}`)); }
if(jsonOut) require('fs').writeFileSync(jsonOut, JSON.stringify(out,null,1)+'\n');
