const path='/home/claude/bramblewood-arena-game';
const R5=require(path+'/tools/opt/ref5_prog.js'); const gm=R5.game(); const G=gm.G, D=gm.D, P=gm.P;
const mains=R5.mainMaps(G);
for(let i=0;i<=5;i++){ const m=mains[i]; console.log('Map',i,m.id,m.name, m.nodes.filter(n=>n.deck && n.kind!=='tutorial').map(n=>n.key+'('+n.kind+')').join(' '));
  m.nodes.forEach(n=>{ const r=G.nodeRewardCardIds(m.id,n.key); const fp=P.SKIRMISH_FIRST_PACK_CARDS[m.id+':'+n.key]; if(r.length||fp||n.firstCard||n.firstPack) console.log('   ',n.key,'rewards',r.join(','),'firstPackCards',JSON.stringify(fp||null),'firstCard',JSON.stringify(n.firstCard||null),'firstPack',n.firstPack||'', n.ender?'ENDER':''); });
  console.log('   endPack', P.mapEndPackId(i), 'free', P.MAP_FREE_PACKS[i]||'-');
}
for(const id of ['crimson-wing-recruit','tunnel-ant','bee-drone','fleetfootd','burrow-rabbit','pond-trout','driftwood-crab']){
  const d=D[id]; let first=null; try{ first=G.cardFirstMapList(d);}catch(e){}
  console.log(id, d.rarity, 'src', JSON.stringify(G.cardSourceOf(d)), 'firstList', JSON.stringify(first&&{n:first.n,id:first.id}), 'obtainMap', G.cardObtainMap?G.cardObtainMap(d):'?', 'cap', G.maxCopiesForRarity(d.rarity));
}
