#!/usr/bin/env node
// 2026-12-02 (package PERSONAL3): worn card looks. Node: skins dress their own card only (one slot a card), a finish counts once picked, a rival's look
// is checked (unknown / default ids dropped), the avatar record carries the public look, every look has its CSS / FX. Browser: a worn skin draws on the
// Detail card (moving S2 at Effects High, still at None and under reduced motion), still on a hand tile, a rim only on a board tile (pulse on landing);
// the finish needs a foil copy or Level 5+ and shows on hand tiles still; the arrival bursts at most 12 bits, nothing at Effects None; farewells queue
// one per 0.5 s; your back on your pile and the rival's (live PvP message, Async ghost) on theirs, the kind glyph kept; the Wardrobe wears and removes.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

const mem = {}; const reset = ()=> Object.keys(mem).forEach(k=> delete mem[k]);
const C = require(path.join(ROOT, 'bramblewood-cosmetics.js')); C.useStorage({get: k=> (k in mem ? mem[k] : null), set: (k, v)=>{ mem[k] = v; }});
const CARDS = (()=>{ const c = JSON.parse(rd('canonical/cards.json')), a = Array.isArray(c) ? c : (c.cards || c); return new Set(Array.isArray(a) ? a.map(x=> x.id) : Object.keys(a)); })();
const css = rd('arena_template.html'), app = rd('arena_app.js'), fxv = rd('bramblewood-fx-v.js'), cat = id=> C.items().filter(i=> i.category === id);

// ---- the catalogue's card looks have their card, CSS and FX
ok(cat('card-skin').length === 15 /* 12 + BIGBOSS1's three pictures (2027-01-02) */ && cat('card-skin').every(i=> CARDS.has(i.card)), 'every skin names a real card: ' + cat('card-skin').filter(i=> !CARDS.has(i.card)).map(i=> i.id).join(', '));
ok(new Set(cat('card-skin').filter(i=> !i.art).map(i=> i.card)).size === 12 && new Set(cat('card-skin').filter(i=> i.art).map(i=> i.card)).size === 3, 'one effect skin a card (12 cards), one picture a big boss (3)');
ok(cat('card-skin').every(i=> css.includes('.p3s-' + i.fx + ' .p3s-fx')), 'every skin look has its CSS: ' + cat('card-skin').filter(i=> !css.includes('.p3s-' + i.fx + ' .p3s-fx')).map(i=> i.fx).join(', '));
ok(cat('card-skin').filter(i=> i.tier !== 'S1').every(i=> css.includes('.p3s-move.p3s-' + i.fx)), 'every S2 / S3 look has its loop');
ok(cat('foil').every(i=> new RegExp('\\.card-tile\\.holo-' + i.finish + ' \\.holo-layer|\\.holo-layer\\{').test(css) && css.includes('.p3f-' + i.finish)), 'every finish has its holo layer and its board rim colour');
ok(cat('card-back').filter(i=> i.source.kind !== 'default').every(i=> css.includes('.p3b-' + i.id.split(':')[1] + '{--p3b:url(')), 'every card back has its CSS design');
ok(['structure', 'castle', 'field'].every(k=> css.includes('.bw-back.p3b.bk-' + k + '{--bk-img:var(--p3g-' + k + '), var(--p3b);}')), 'a worn back keeps the kind glyph (structure, bramble, field)');
const fxKinds = (re)=> { const m = fxv.match(re); return m ? [...m[1].matchAll(/'([a-z-]+)':\s*\[/g)].map(x=> x[1]) : []; };
const arr = fxKinds(/const P3_ARRIVE = \{([\s\S]*?)\};/), far = fxKinds(/const P3_FAREWELL = \{([\s\S]*?)\};/);
ok(cat('arrival').filter(i=> i.source.kind !== 'default').every(i=> arr.includes(i.id.split(':')[1])) && arr.length === 10, 'every arrival has its FX look (' + arr.length + ')');
ok(cat('farewell').filter(i=> i.source.kind !== 'default').every(i=> far.includes(i.id.split(':')[1])) && far.length === 9, 'every farewell has its FX look (' + far.length + ')');
ok(!/[^\w]filter\s*:\s*(?!none)/.test((css.match(/\/\* 2026-12-02 \(package PERSONAL3\): card skins[\s\S]*?\.card-tile\.holo-ember \.holo-layer/) || [''])[0].replace(/filter:none/g, '')), 'no filter in the skin / rim / sheen CSS');

// ---- wearing
reset();
ok(C.wear('skin:house-cat', 'card-skin:house-cat-hearth-glow') === false, 'an unowned skin is refused');
C.grant('card-skin:house-cat-hearth-glow', 'test'); C.grant('card-skin:old-snapjaw-swamp-mist', 'test');
ok(C.wear('skin:ent', 'card-skin:house-cat-hearth-glow') === false && C.wear('card-skin', 'card-skin:house-cat-hearth-glow') === false, 'a skin only goes in its own card\'s slot');
ok(C.wear('skin:house-cat', 'card-skin:house-cat-hearth-glow') && C.wear('skin:old-snapjaw', 'card-skin:old-snapjaw-swamp-mist'), 'two cards wear their skins at once');
ok(Object.keys(C.myLook().skins).sort().join() === 'house-cat,old-snapjaw', 'the look lists both skinned cards');
ok(C.wear('skin:house-cat', null) && !C.myLook().skins['house-cat'] && C.myLook().skins['old-snapjaw'], 'a skin comes off its card alone');
ok(C.myLook().finish === null && C.worn('foil') === 'foil:pearl', 'no finish picked: each copy\'s own (the default stays only a default)');
ok(C.wear('foil', 'foil:pearl') && C.myLook().finish.finish === 'pearl' && C.wear('foil', null) && C.myLook().finish === null, 'a picked finish counts; taking it off gives each copy its own back');
ok(C.wear('card-back', 'card-back:acorn-weave') && C.myLook().back === null, 'the default back draws the game\'s own backs');
C.grant('card-back:driftwood', 'test'); C.wear('card-back', 'card-back:driftwood'); C.grant('arrival:bubble-rise', 'test'); C.wear('arrival', 'arrival:bubble-rise');
// ---- the public look and a rival's
{ const pub = C.publicLook(); ok(pub.cardBack === 'driftwood' && pub.arrival === 'bubble-rise' && pub.farewell === null && pub.skins.join() === 'old-snapjaw-swamp-mist', 'the public look is slugs only ' + JSON.stringify(pub));
  const av = C.avatarPatch(); ok(av.cardBack === 'driftwood' && av.skins[0] === 'old-snapjaw-swamp-mist', 'the avatar record carries it (ghosts, raids, lobbies)');
  const r = C.cleanLook(JSON.parse(JSON.stringify(pub))); ok(r.back.id === 'card-back:driftwood' && r.arrival.id === 'arrival:bubble-rise' && r.skins['old-snapjaw'], 'a rival\'s look round-trips');
  const bad = C.cleanLook({cardBack: 'acorn-weave', arrival: '<img src=x>', farewell: 5, skins: ['nope', 'house-cat-hearth-glow', {}, 'x'.repeat(200)].concat(Array(60).fill('old-snapjaw-swamp-mist'))});
  ok(bad.back === null && bad.arrival === null && bad.farewell === null && Object.keys(bad.skins).join() === 'house-cat,old-snapjaw', 'a rival\'s unknown, default or malformed ids are dropped');
  ok(Object.keys(C.cleanLook('junk').skins).length === 0 && C.cleanLook(null).back === null, 'junk draws the game\'s own look'); }

// ---- wiring (static)
ok(/ch\.on\('broadcast', \{event:'look'\}/.test(app) && /p3SendLook\(ch, false\)/.test(app), 'the live match sends and hears the look');
// 2026-12-08 (TESTFIX38): VFX1207's landing dust line pushed the call past 900 characters; it must still sit inside the function (before its closing brace)
ok(/function playLandingImpact\(uid\)\{(?:(?!\n\})[\s\S])*?p3Landed\(el\)/.test(app) && /function deathVfx[\s\S]{0,900}p3Farewell\(el\)/.test(app), 'landing and death play the looks');
ok(/cardBackClass\('unit', 2\)/.test(app) && /cardBackClass\('unit', 1\)/.test(app) && /bwCardBackClass\(.*'rival'\)/.test(rd('bramblewood-fx-c.js')), 'the piles and the rival\'s flips draw their player\'s back');
ok(fs.existsSync(path.join(ROOT, 'tools/effects-lab/manifest/personal3.js')) && /PERSONAL3/.test(rd('docs/effects-catalogue.md')), 'Lab manifest and catalogue entry');
ok(/personal3-2026-12-02\.js/.test(rd('tests/run-all.sh')), 'registered in tests/run-all.sh');

// ---- browser
async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ console.log('  (browser part skipped: no playwright)'); return; }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const INIT = "if(!sessionStorage.getItem('p3init')){ sessionStorage.setItem('p3init','1'); localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); }";
  const WEAR = `(()=>{ const C = BramblewoodCosmetics; ['card-skin:house-cat-hearth-glow', 'card-skin:old-snapjaw-swamp-mist', 'foil:sakura', 'card-back:clover-patch', 'arrival:leaf-swirl', 'farewell:petal-scatter'].forEach(id=> C.grant(id, 'test'));
    C.wear('skin:house-cat', 'card-skin:house-cat-hearth-glow'); C.wear('skin:old-snapjaw', 'card-skin:old-snapjaw-swamp-mist'); C.wear('foil', 'foil:sakura'); C.wear('card-back', 'card-back:clover-patch'); C.wear('arrival', 'arrival:leaf-swirl'); C.wear('farewell', 'farewell:petal-scatter'); return 1; })()`;
  const b = await pw.chromium.launch({executablePath: EXE}), errs = [];
  try{
    const c = await b.newContext({viewport: {width: 390, height: 844}}), pg = await c.newPage();
    pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 120000}); await pg.waitForTimeout(2500);
    await pg.evaluate(WEAR);
    // the Detail card
    const det = await pg.evaluate(`(()=>{ const t = id=>{ openCardDetail(id); const e = document.querySelector('#cardDetailOverlay .dc-front .card-tile'); return e ? {cls: e.className, fx: !!e.querySelector(':scope > .p3s-fx')} : null; };
      const s2 = t('old-snapjaw'), s1 = t('house-cat'), plain = t('reef-admiral'); try{ closeCardDetail(); }catch(e){} document.getElementById('cardDetailOverlay').hidden = true; return {s2, s1, plain}; })()`);
    ok(det.s2 && /\bp3s-mist\b/.test(det.s2.cls) && /\bp3s-move\b/.test(det.s2.cls) && det.s2.fx, 'a worn S2 skin draws and moves on the Detail card (Effects High) ' + JSON.stringify(det.s2));
    ok(det.s1 && /\bp3s-glow\b/.test(det.s1.cls) && !/\bp3s-move\b/.test(det.s1.cls), 'an S1 skin draws still');
    ok(det.plain && !/\bp3s\b/.test(det.plain.cls), 'a card with no worn skin draws plain');
    // the finish: a foil copy or Level 5+, your owned copies only
    const fin = await pg.evaluate(`(()=>{ const id = 'reef-admiral', d = getCardDefs()[id], own = myCardCopies[id] = (myCardCopies[id] || []).filter(c=> c.uid !== 'p3f');
      const before = p3TileFinish(id), plainCopy = {uid: 'p3f', foil: false, level: 1}; own.push(plainCopy);
      const plain = copyFinishClass(d, plainCopy), lv5 = (plainCopy.level = 5, copyFinishClass(d, plainCopy)); plainCopy.level = 1; plainCopy.foil = true;
      return {before, plain, lv5, foil: copyFinishClass(d, plainCopy), tile: p3TileFinish(id), preview: copyFinishClass(d, {foil: true, finish: 'gold'}), detail: (p3WornFinish(d, null).match(/holo-[a-z]+/) || [''])[0]}; })()`);
    ok(fin.before === '' && fin.plain === '', 'a worn finish needs a foil copy or Level 5+ ' + JSON.stringify(fin));
    ok(/holo-sakura/.test(fin.lv5) && /holo-sakura/.test(fin.foil) && fin.tile === 'sakura' && fin.detail === 'holo-sakura', 'a Level 5+ copy or a foil copy wears it (tiles and the Detail card too)');
    ok(/holo-gold/.test(fin.preview), 'a pack pull or Forge preview keeps its own finish');
    // a fight: hand, board, piles
    await pg.evaluate("FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); playSubTab = 'arena'; switchTab('play'); startMatch('ai'); 1"); await pg.waitForTimeout(1500);
    await pg.evaluate("document.querySelectorAll('.vs-screen').forEach(e=> e.click()); 1"); await pg.waitForTimeout(1500);
    const hand = await pg.evaluate(`(()=>{ const me = matchState.players[1]; ['house-cat', 'reef-admiral'].forEach((id, i)=>{ if(me.hand[i]) me.hand[i].defId = id; }); renderHand();
      const t = id=> document.querySelector('#handStrip .card-tile[data-defid="' + id + '"]'), a = t('house-cat'), f = t('reef-admiral'), L = f && f.querySelector(':scope > .p3-sheen-layer'), cs = L && getComputedStyle(L);
      return {skin: a && a.className, skinFx: !!(a && a.querySelector('.p3s-fx')), foil: f && f.className, layer: !!L, filter: cs && cs.filter, anim: cs && cs.animationName, mask: cs && (cs.maskImage || cs.webkitMaskImage)}; })()`);
    ok(/\bp3s-glow\b/.test(hand.skin) && !/\bp3s-move\b/.test(hand.skin) && hand.skinFx, 'a skin shows still on a hand card ' + JSON.stringify(hand));
    ok(/\bp3-sheen\b/.test(hand.foil) && /\bholo-sakura\b/.test(hand.foil) && !/\bis-holo\b/.test(hand.foil) && hand.layer && hand.filter === 'none' && hand.anim === 'none', 'the finish shows still on a hand card (no filter, no animation, no holo drift) ' + JSON.stringify(hand));
    const board = await pg.evaluate(`(()=>{ const defs = getCardDefs(), u = (uid, defId)=> ({uid, defId, hp: 3, maxHp: 3, atk: 3, wait: 0});
      const row = document.getElementById('rowMine'); row.insertAdjacentHTML('beforeend', boardCardHTML(u(9901, 'house-cat'), defs, {pid: 1})); const el = row.querySelector('.board-card[data-uid="9901"]'), t = el && el.querySelector('.card-tile');
      const rival = boardCardHTML(u(9902, 'house-cat'), defs, {pid: 2});
      return {cls: t && t.className, fx: !!(t && t.querySelector('.p3s-fx')), outline: t && getComputedStyle(t).outlineStyle, rival: /p3-rim/.test(rival)}; })()`);
    ok(/\bp3-rim\b/.test(board.cls) && /\bp3-skin\b/.test(board.cls) && !board.fx && board.outline === 'solid', 'a board tile wears only a rim (no layer) ' + JSON.stringify(board));
    ok(!board.rival, 'the CPU\'s card draws no skin of yours');
    const land = await pg.evaluate(`(()=>{ document.querySelectorAll('.fxv-px').forEach(e=> e.remove()); const el = document.querySelector('#rowMine .board-card[data-uid="9901"]'); p3Landed(el);
      return {bits: document.querySelectorAll('.fxv-px').length, pulse: el.querySelector('.card-tile').classList.contains('p3-pulse')}; })()`);
    ok(land.bits > 0 && land.bits <= 12 && land.pulse, 'landing: the skin\'s rim pulses and the arrival bursts at most 12 bits ' + JSON.stringify(land));
    const queue = await pg.evaluate(`(()=>{ p3FarewellAt = 0; const el = document.querySelector('#rowMine .board-card[data-uid="9901"]'); return [p3Farewell(el), p3Farewell(el), p3Farewell(el)]; })()`);
    ok(queue[0] === 0 && Math.abs(queue[1] - 500) < 40 && Math.abs(queue[2] - 1000) < 60, 'farewells queue one per 0.5 s ' + JSON.stringify(queue));
    const piles = await pg.evaluate(`(()=>{ const t = document.getElementById('deckWidgetTop'), m = document.getElementById('deckWidgetBottom'), probe = cls=>{ const e = document.createElement('div'); e.className = cls; e.style.cssText = 'width:64px;height:90px;position:fixed;left:-200px'; document.body.appendChild(e); const bg = getComputedStyle(e).backgroundImage; e.remove(); return (bg.match(/url\\(/g) || []).length; };
      return {mine: m && m.className, theirs: t && t.className, unitLayers: probe(cardBackClass('unit')), structLayers: probe(cardBackClass('structure'))}; })()`);
    ok(/\bp3b-clover-patch\b/.test(piles.mine) && !/\bp3b\b/.test(piles.theirs || ''), 'your pile wears your back, the CPU\'s its own ' + JSON.stringify(piles));
    ok(piles.unitLayers === 1 && piles.structLayers === 2, 'a structure\'s back keeps its kind glyph over your design');
    // live PvP: the rival's look arrives on the match channel
    const pvp = await pg.evaluate(`(()=>{ const sent = []; liveMatchSub = {send: x=> sent.push(x)}; matchState.mode = 'liveRanked'; matchState.liveMySeat = 1; matchState.resolving = false;
      p3RivalLookIn({cardBack: 'bramble-knot', skins: ['house-cat-hearth-glow'], arrival: 'not-a-look'});
      const top = document.getElementById('deckWidgetTop'), rivalTile = boardCardHTML({uid: 9903, defId: 'house-cat', hp: 3, maxHp: 3, atk: 3, wait: 0}, getCardDefs(), {pid: 2});
      const r = {top: top && top.className, flip: cardBackClass('unit', 'rival'), rim: /p3-rim p3-skin/.test(rivalTile), arrival: p3Rival().arrival, reply: sent[0] && sent[0].event === 'look' && sent[0].payload.reply === true && sent[0].payload.cardBack === 'clover-patch'};
      p3RivalLookIn({cardBack: 'evil"><b>', reply: true}); r.junk = cardBackClass('unit', 'rival'); r.sentAfterReply = sent.length; return r; })()`);
    ok(/\bp3b-bramble-knot\b/.test(pvp.top || '') && /p3b-bramble-knot/.test(pvp.flip), 'PvP: the rival\'s back draws on their pile and flips ' + JSON.stringify(pvp));
    ok(pvp.rim && pvp.arrival === null, 'PvP: the rival\'s skin draws as a rim; an unknown arrival is dropped');
    ok(pvp.reply && pvp.sentAfterReply === 1, 'PvP: the first look is answered once with yours (a reply is not answered)');
    ok(!/p3b/.test(pvp.junk), 'PvP: a malformed back id draws the game\'s own');
    const ghost = await pg.evaluate("(()=>{ matchState.mode = 'async'; matchState.rivalLook = null; matchState._p3Rival = null; matchState.asyncGhost = {avatar: {cardBack: 'driftwood', farewell: 'ink-cloud'}}; const L = p3Rival(); return [L.back && L.back.id, L.farewell && L.farewell.id]; })()");
    ok(ghost[0] === 'card-back:driftwood' && ghost[1] === 'farewell:ink-cloud', 'Async: the ghost\'s avatar record gives its look');
    // Effects None and reduced motion strip the motion
    const none = await pg.evaluate(`(()=>{ localStorage.setItem('bramblewood_fx_level', 'none'); matchState.mode = 'ai'; document.querySelectorAll('.fxv-px').forEach(e=> e.remove());
      const el = document.querySelector('#rowMine .board-card[data-uid="9901"]'); el.querySelector('.card-tile').classList.remove('p3-pulse'); p3Landed(el); p3FarewellAt = 0;
      const r = {move: p3TileCls('old-snapjaw', 'detail'), bits: document.querySelectorAll('.fxv-px').length, pulse: el.querySelector('.card-tile').classList.contains('p3-pulse'), farewell: p3Farewell(el)};
      localStorage.setItem('bramblewood_fx_level', 'high'); return r; })()`);
    ok(!/p3s-move/.test(none.move) && /p3s-mist/.test(none.move) && none.bits === 0 && !none.pulse && none.farewell === -1, 'Effects None: skins still, no arrival, pulse or farewell ' + JSON.stringify(none));
    await pg.emulateMedia({reducedMotion: 'reduce'});
    const rm = await pg.evaluate("(()=>{ document.querySelectorAll('.fxv-px').forEach(e=> e.remove()); const el = document.querySelector('#rowMine .board-card[data-uid=\"9901\"]'); FX.V.cardArrival(el, 'leaf-swirl'); p3Landed(el); return {move: p3TileCls('old-snapjaw', 'detail'), bits: document.querySelectorAll('.fxv-px').length}; })()");
    ok(!/p3s-move/.test(rm.move) && rm.bits === 0, 'reduced motion: skins still, no bits ' + JSON.stringify(rm));
    await pg.emulateMedia({reducedMotion: 'no-preference'});
    // the Wardrobe
    const wr = await pg.evaluate(`(()=>{ cos2OpenWardrobe('card-skin'); const on = ()=> [...document.querySelectorAll('.cos2-tile.is-on')].map(t=> t.dataset.cosId).sort().join();
      const a = on(); document.querySelector('.cos2-tile[data-cos-id="card-skin:house-cat-hearth-glow"]').click(); const b = on(); document.querySelector('.cos2-tile[data-cos-id="card-skin:house-cat-hearth-glow"]').click(); const c = on();
      cos2OpenWardrobe('foil'); const note = !!document.querySelector('.cos2-body .cos2-note'), fOn = on(); document.querySelector('.cos2-tile[data-cos-id="foil:pearl"]').click(); const pearl = BramblewoodCosmetics.load().worn.foil;
      document.querySelector('.cos2-tile[data-cos-id="foil:pearl"]').click(); const off = BramblewoodCosmetics.load().worn.foil;
      cos2OpenWardrobe('card-back'); const swatches = document.querySelectorAll('.cos2-tile .cos2-back.bw-back').length; cos2CloseWardrobe(); return {a, b, c, note, fOn, pearl, off, swatches}; })()`);
    ok(wr.a === 'card-skin:house-cat-hearth-glow,card-skin:old-snapjaw-swamp-mist' && wr.b === 'card-skin:old-snapjaw-swamp-mist' && wr.c === wr.a, 'the Wardrobe shows each worn skin; a tap takes one off and puts it back ' + JSON.stringify(wr));
    ok(wr.note && wr.fOn === 'foil:sakura' && wr.pearl === 'foil:pearl' && wr.off === null, 'finishes: the rule note, one picked, a second tap gives each copy its own back');
    ok(wr.swatches === 15, 'card backs show as backs in the Wardrobe (15: 11 + the 4 Expedition ones)');
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
  } finally { await b.close(); }
}
browser().catch(e=>{ fail++; console.log('  x browser part threw: ' + e.message); }).then(()=>{
  console.log((fail ? 'FAIL' : 'ok') + ' personal3-2026-12-02: ' + (n - fail) + '/' + n);
  process.exit(fail ? 1 : 0);
});
