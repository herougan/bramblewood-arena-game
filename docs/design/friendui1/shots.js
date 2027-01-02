// 2027-01-02 (FRIENDUI1): pictures of Play a friend and the castle emotes.  bash tools/pipeline/locked.sh --class test node docs/design/friendui1/shots.js OUT PREFIX [lang] [dark]
'use strict';
const path = require('path'), OUT = process.argv[2], PRE = process.argv[3] || 'before', LANG = process.argv[4] || 'en', DARK = process.argv[5] === 'dark';
(async()=>{
  const errs = [], P = await require('../../../tests/lib/two-players').start(errs), {b, base, open, until} = P;
  for(const [w, h] of [[390, 844], [1366, 768]]){
    const mk = async nm=>{ const c = await b.newContext({viewport: {width: w, height: h}, colorScheme: DARK ? 'dark' : 'light'}); if(LANG !== 'en') await c.addInitScript(l=> localStorage.setItem('bramblewood_lang_v1', l), LANG); const pg = await open(c, base, nm); await pg.evaluate(()=>{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); const D = {}; ['farm-dog', 'house-cat', 'cottontail', 'duck-paddler', 'pigeon-peon'].forEach(id=>{ D[id] = 4; for(let i = 0; i < 4; i++) unlockCardForPlayer(id, 'test'); }); myDeckCounts = D; }); return pg; };
    const shot = async(pg, n)=>{ await pg.waitForTimeout(700); await pg.screenshot({path: path.join(OUT, `${PRE}-${n}-${w}.png`)}); };
    const H = await mk('Hazel'), F = await mk('Fern'); await H.evaluate(()=> duelOpen()); await until(H, ()=> DUEL && DUEL.net); await shot(H, '1-ask');
    const code = await H.evaluate(()=> DUEL.code); await F.evaluate(c=> duelOpen({code: c, from: 'Hazel'}), code); await shot(F, '2-asked');
    await F.evaluate(()=> document.querySelector('[data-duel="fight"]').click()); await until(H, ()=> DUEL && DUEL.state === 'go', null, 8000); await H.waitForTimeout(100); await H.screenshot({path: path.join(OUT, `${PRE}-3-go-${w}.png`)});
    await until(H, ()=> matchState && matchState.players[1].hand.length >= 3); await until(F, ()=> matchState && matchState.players[1].hand.length >= 3); await H.waitForTimeout(2500); await shot(H, '4-fight');
    const say = async(pg, id)=> pg.evaluate(id=>{ castleEmoteBtnHTML.at = 0; if(matchState) matchState._m1In = {}; castleEmoteSend(id); }, id);
    await H.evaluate(()=> castleWheelOpen()); await shot(H, '5-wheel'); await H.evaluate(()=> castleWheelClose()); await say(H, 'hello'); await say(F, 'wow'); await H.waitForTimeout(100); await shot(H, '6-emote');
    await H.evaluate(()=> endMatch()); await F.evaluate(()=> endMatch()); await H.context().close(); await F.context().close();
  }
  console.log(errs); await P.close(); process.exit(0);
})().catch(e=>{ console.error(e); process.exit(1); });
