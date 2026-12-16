const pw=require('playwright'),path=require('path');
(async()=>{const b=await pw.chromium.launch(process.env.BW_CHROMIUM?{executablePath:process.env.BW_CHROMIUM}:{}),p=await b.newPage({viewport:{width:390,height:800}});
await p.goto('file://' + path.join(__dirname, '..', '..', 'index.html'));await p.waitForFunction(()=>typeof mapskPremiere==='function'&&typeof CONQUEST_MAPS!=='undefined',null,{timeout:120000});
const h=await p.evaluate(()=>{const defs=getCardDefs(),ok=id=>!!defs[id],sec=mapPoolSections('mpd').find(s=>s.key==='cards');const html=ui19McSkillsHTML('mpd',sec.ids.filter(ok),defs,ok,'mpd',[]);
document.body.innerHTML='<div style="padding:8px;background:#efe6d0">'+html+'</div>';return html;});
const mainH=h.split('<details')[0]; console.log('SugNew tiles',(mainH.match(/Suggest New/g)||[]).length,'legend',(h.match(/uiq2-legend.*?<\/p>/)||[''])[0].replace(/<[^>]+>/g,'|'));
await p.screenshot({path:path.join(__dirname, '..', '..', 'tests', 'out', 'skalign1-map20-panel.png'),fullPage:true});await b.close();})();
