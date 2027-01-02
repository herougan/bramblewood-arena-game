// 2027-01-02 (FRIENDUI1): frames of the six stickers on the real board, one every 120 ms of their own clock (the animations are paused and stepped).
//   bash tools/pipeline/locked.sh --class test node docs/design/friendui1/film.js && python3 docs/design/friendui1/film.py docs/design/friendui1/film.webp
'use strict';
(async()=>{
  const errs = [], P = await require('../../../tests/lib/two-players').start(errs), {b, base, open, until} = P;
  const c = await b.newContext({viewport: {width: 390, height: 844}}), pg = await open(c, base, 'Hazel');
  await pg.evaluate(()=>{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); switchTab('play'); startMatch('ai'); }); await until(pg, ()=> matchState && matchState.players[1].hand.length >= 3 && hqTileEl('A')); await pg.waitForTimeout(2500);
  let n = 0;
  for(const [id, side] of [['hello', 'A'], ['gg', 'B'], ['wow', 'A'], ['laugh', 'B'], ['think', 'A'], ['oops', 'B']]){
    await pg.evaluate(([id, side])=>{ document.querySelectorAll('.m1-em').forEach(x=> x.remove()); matchState._m1Foe = 99; castleEmoteShow(side, {e: id, who: side === 'A' ? 'frog' : 'hedgehog'}); document.getAnimations().filter(a=> /^m1/.test(a.animationName || '')).forEach(a=> a.pause()); }, [id, side]);
    for(const t of [0, 60, 120, 260, 380, 500, 620, 740, 900, 1200, 1900, 2040]){ await pg.evaluate(t=> document.getAnimations().filter(a=> /^m1/.test(a.animationName || '')).forEach(a=>{ a.currentTime = t; }), t); await pg.screenshot({path: `/tmp/fu1/film-${String(n++).padStart(3, '0')}.png`}); }
  }
  console.log(n, errs); await P.close(); process.exit(0);
})().catch(e=>{ console.error(e); process.exit(1); });
