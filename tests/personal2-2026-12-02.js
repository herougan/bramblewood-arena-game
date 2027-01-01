#!/usr/bin/env node
// 2026-12-02 (package PERSONAL2): cosmetics. The catalogue (canonical/cosmetics.json: 23 categories, 259 items, each with exactly one source, rarity caps
// by map), ownership (grant twice = owned once), wearing (unowned refused, decor moves), cosmetic packs (Maps 3 ... 39, never empty, never an owned item
// or one past the map, Maps 0-20 at most Super Rare), the skirmish drop (under 1%), unlock gates (badge slots, stat lines, collection level), stats
// (damage counted, cloud merge takes the larger), the old avatar record migrated; in the browser: a first clear of Map 3 opens a pack, the Wardrobe
// equips and the pick survives a reload, a fight's damage is counted, the profile card draws.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

const mem = {}; const storage = {get: k=> (k in mem ? mem[k] : null), set: (k, v)=>{ mem[k] = v; }};
const reset = ()=> Object.keys(mem).forEach(k=> delete mem[k]);
const C = require(path.join(ROOT, 'bramblewood-cosmetics.js')); C.useStorage(storage);
const CAT = JSON.parse(rd('canonical/cosmetics.json'));
const items = C.items();
const seeded = s=> ()=>{ s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };

// ---- catalogue
ok(Object.keys(CAT.categories).length === 27, '27 categories (' + Object.keys(CAT.categories).length + ')');
ok(items.length === 428, '428 items (259 + the 6 Laurel shelf items, ECON4, + the 159 Expedition ones, EXPASYNC5L-2, + the raid title, RAIDPOLISH1, + the three big bosses\' card pictures, BIGBOSS1) (' + items.length + ')');
ok(new Set(items.map(i=> i.id)).size === items.length, 'item ids are unique');
const KINDS = Object.keys(CAT.sourceKinds);
ok(items.every(i=> i.source && typeof i.source.kind === 'string' && KINDS.includes(i.source.kind)), 'every item has exactly one source of a known kind');
ok(items.every(i=> i.id.startsWith(i.category + ':') && i.glyph), 'every item id names its category and has a placeholder glyph');
const RI = CAT.rarityIntroMap, RO = CAT.rarityOrder;
ok(items.every(i=> i.source.kind === 'default' || i.source.kind === 'expedition' || i.map >= RI[i.rarity]), 'no item comes before its rarity\'s map: ' + items.filter(i=> i.source.kind !== 'default' && i.source.kind !== 'expedition' && i.map < RI[i.rarity]).map(i=> i.id).join(', '));
ok(items.filter(i=> i.map <= 20).every(i=> RO.indexOf(i.rarity) <= RO.indexOf('superrare')), 'Maps 0-20 top out at Super Rare');
ok(items.filter(i=> i.map <= 20 && i.rarity === 'superrare').every(i=> i.map === 20), 'Super Rare on Maps 0-20 only on Map 20');
ok(items.filter(i=> i.map > 20 && i.map <= 40).every(i=> RO.indexOf(i.rarity) <= RO.indexOf('unique')), 'Maps 21-40 top out at Unique');
ok(!/"(cost|currency|gold|gems|sell|dismantle)"\s*:/i.test(rd('canonical/cosmetics.json')) && (rd('canonical/cosmetics.json').match(/"price"\s*:/g) || []).length === C.shelf().length /* ECON4: a price only on the Laurel shelf */, 'no price, currency or dismantle field in the catalogue');
ok(CAT.packs.bought === false && CAT.packs.dismantled === false, 'packs are never bought or dismantled');
ok(!/\b(sell|dismantle)\w*\s*[:(]|\b(buy|price)\w+\s*[:(]/i.test(rd('bramblewood-cosmetics.js').replace(/\/\/.*$/gm, '')), 'the module has no sell / dismantle function (buy: the Laurel shelf only, ECON4)');
ok(C.dropChance() > 0 && C.dropChance() < 0.01, 'skirmish drop chance is under 1% (' + C.dropChance() + ')');
const POOL = items.filter(i=> i.source.kind === 'pack');
ok(POOL.length === 26, 'the pack pool has 26 items (' + POOL.length + ')');
C.packMaps().forEach((m, k)=> ok(POOL.filter(i=> i.map <= m).length >= k + 3, 'pack of Map ' + m + ' has at least ' + (k + 3) + ' items to draw'));

// ---- grants and wearing
reset();
ok(C.isOwned('banner:meadow') && !C.isOwned('banner:tide'), 'defaults are owned, others not');
ok(C.wear('banner', 'banner:tide') === false, 'wearing an unowned item is refused');
ok(C.grant('banner:tide', 'mapClear') === true && C.grant('banner:tide', 'mapClear') === false && Object.keys(C.load().owned).length === 1, 'grant twice = owned once');
ok(C.wear('banner', 'banner:tide') && C.worn('banner') === 'banner:tide', 'an owned item is worn');
ok(C.wear('banner', 'border:vine') === false, 'an item only goes in its own category\'s slot');
C.grant('decor:acorn-pair', 'pack'); C.wear('decor1', 'decor:acorn-pair'); C.wear('decor2', 'decor:acorn-pair');
ok(C.worn('decor1') === null && C.worn('decor2') === 'decor:acorn-pair', 'a decor item worn in another slot moves there');
ok(C.wear('title', 'title:name-words') === false, 'the name words row is not a title to wear');
{ const g = C.grantEvent({kind: 'mapClear', map: 2}); ok(g.includes('banner:clover-field') && g.includes('name-effect:gradient-2-colours') && C.grantEvent({kind: 'mapClear', map: 2}).length === 0, 'a map first clear grants its items once'); }
{ const g = C.grantEvent({kind: 'skirmish', map: 4}); ok(g.length === 1 && C.grantEvent({kind: 'skirmish', map: 4}).length === 1, 'a skirmish first clear grants one of its map\'s skirmish items'); }
ok(C.grantEvent({kind: 'achievement', id: 'first_win'}).length === 4, 'First Victory grants its four named items');
ok(C.grantEvent({kind: 'achievement', id: 'night_shift'})[0] === 'pet:dormouse', 'a new achievement (Night Shift) grants the Dormouse');
ok(C.grantEvent({kind: 'level', level: 14}).length === 0 && C.grantEvent({kind: 'level', level: 15})[0] === 'border:silver', 'the Level track pays Silver at Level 15');

// ---- packs
reset();
{ const r = C.openPack(3, seeded(7)); ok(r && r.fresh && POOL.some(i=> i.id === r.id && i.map <= 3), 'a first clear of Map 3 opens a pack with a Map 0-3 pool item');
  const again = C.openPack(3, seeded(9)); ok(again && !again.fresh && again.id === r.id && Object.keys(C.load().owned).length === 1, 'the Map 3 pack pays once');
  ok(C.openPack(4) === null, 'Map 4 has no guaranteed pack'); }
reset();
{ let bad = 0, top = 0;
  for(let s = 1; s <= 60; s++){ reset(); const rng = seeded(s);
    C.packMaps().forEach(m=>{ const before = Object.keys(C.load().owned); const r = C.openPack(m, rng);
      if(!r || !r.fresh || before.includes(r.id) || C.item(r.id).map > m) bad++;
      if(m <= 20 && RO.indexOf(C.item(r.id).rarity) > RO.indexOf('superrare')) top++; }); }
  ok(bad === 0, 'every pack draws a fresh, unowned item at or before its map (60 runs x 13 packs; bad ' + bad + ')');
  ok(top === 0, 'packs on Maps 0-20 never pass Super Rare'); }
{ const fresh = C.weightOf(C.item('decor:coral-sprig'), 15), old = C.weightOf(C.item('decor:acorn-pair'), 15);
  ok(fresh === 16 * 3 && old === 40, 'weights: rarity x era (fresh items within 5 maps x3)'); }
reset();
{ let drops = 0; const rng = seeded(11); for(let i = 0; i < 4000; i++) if(C.skirmishDrop(20, rng)) drops++;
  ok(drops > 0 && drops < 40, 'skirmish drops about 0.5% a win (' + drops + ' in 4000)');
  ok(Object.values(C.load().owned).every(o=> o.kind === 'drop') && C.load().skirmishDrops === drops, 'drops are counted'); }
reset(); ok(C.skirmishDrop(20, ()=> 0.9) === null, 'a roll over the chance drops nothing');

// ---- unlocks
const ctx = (maps, extra)=> Object.assign({mapCleared: m=> m <= maps, achievement: ()=> false, rankAtLeast: ()=> false}, extra || {});
ok(C.badgeSlots(ctx(-1)) === 1 && C.badgeSlots(ctx(3)) === 2 && C.badgeSlots(ctx(20)) === 6 && C.badgeSlots(ctx(40)) === 7, 'badge slots 1 / 2 / 6 / 7 by map');
ok(C.badgeSlots(ctx(40, {achievement: id=> id === 'collector_200'})) === 8, 'the 8th badge slot comes from Complete the Codex');
ok(C.statLineSlots(ctx(1)) === 0 && C.statLineSlots(ctx(2)) === 1 && C.statLineSlots(ctx(8)) === 2 && C.statLineSlots(ctx(25)) === 4, 'stat lines 0 / 1 / 2 / 4 by map');
ok(!C.collectionLevelOpen(ctx(6)) && C.collectionLevelOpen(ctx(7)), 'collection level opens at Map 7');
ok(C.statsOpen(ctx(8)).map(s=> s.id).join() === 'wins,highestMap,favouriteCard,damageDone,damageTaken', 'stats open by map (Map 8: damage done / taken)');
ok(!C.slotOpen('decor2', ctx(9)) && C.slotOpen('decor2', ctx(10)) && C.slotOpen('decor3', ctx(20)) && C.slotOpen('decor1', ctx(-1)), 'Decor 2 at Map 10, Decor 3 at Map 20');

// ---- stats
reset();
C.fightEnd({won: true, damageDone: 37, damageTaken: 12, biggestHit: 9, flawless: true, cards: ['a', 'a', 'b'], tribes: ['frog']});
C.fightEnd({won: false, damageDone: 5, damageTaken: 40, biggestHit: 4, road: true, map: 20});
{ const s = C.stats(); ok(s.fights === 2 && s.wins === 1 && s.damageDone === 42 && s.damageTaken === 52 && s.biggestHit === 9 && s.flawlessWins === 1, 'stats count fights, wins, damage done / taken, biggest hit, flawless');
  ok(s.bestStreak === 1 && s.curStreak === 0 && s.cardUse.a === 2 && s.tribeWins.frog === 1 && s.mapLosses['20'] === 1, 'streaks, card use, tribe wins, road losses');
  ok(C.topOf(s.cardUse) === 'a', 'favourite card = most fights'); }

// ---- merge (cloud)
{ const A = JSON.stringify({owned: {'banner:tide': {at: 5}}, worn: {banner: 'banner:tide'}, wornAt: 10, packsOpened: {3: 'decor:acorn-pair'}});
  const B = JSON.stringify({owned: {'border:vine': {at: 7}}, worn: {banner: 'banner:dusk'}, wornAt: 20, packsOpened: {6: 'pet:ladybird'}});
  const m = JSON.parse(C.merge.cos(A, B));
  ok(m.owned['banner:tide'] && m.owned['border:vine'] && m.worn.banner === 'banner:dusk' && m.packsOpened['3'] && m.packsOpened['6'], 'merge: owned and packs union, worn from the newest wornAt');
  const s = JSON.parse(C.merge.stats(JSON.stringify({damageDone: 50, wins: 2}), JSON.stringify({damageDone: 30, wins: 4})));
  ok(s.damageDone === 50 && s.wins === 4, 'merge: counters take the larger');
  const bad = JSON.parse(C.merge.cos('{"owned":"x","worn":[1],"packsOpened":{"x":3}}', 'not json'));
  ok(bad.v === 1 && !Object.keys(bad.owned).length && !Object.keys(bad.packsOpened).length, 'merge drops malformed cloud data'); }

// ---- migration and catch-up
reset();
ok(C.migrateAvatar({character: 'fox', title: 'raider', bg: 'tide', border: 'gold'}) && C.worn('avatar') === 'avatar:fox' && C.worn('title') === 'title:raider' && C.worn('banner') === 'banner:tide' && C.worn('border') === 'border:gold', 'an old look becomes owned and worn ids');
ok(C.migrateAvatar({character: 'mouse'}) === false, 'migration runs once a slot');
ok(C.avatarPatch().character === 'fox' && C.avatarPatch().bg === 'tide', 'the worn ids write the avatar record');
reset();
{ const r = C.catchUp({mapCleared: m=> m <= 9, bossBeaten: m=> m <= 9, skirmishWins: m=> m === 4 ? 9 : 0, achievementClaimed: id=> id === 'first_win', level: 3}, seeded(3));
  ok(r.packs.length === 3 && C.load().packsOpened['9'], 'catch-up opens the missed packs of Maps 3, 6, 9');
  ok(C.isOwned('banner:clover-field') && C.isOwned('board-frame:feather') && C.isOwned('pet:hermit-crab') && C.isOwned('title:skirmisher'), 'catch-up grants cleared maps, bosses, skirmishes, achievements');
  ok(C.catchUp({mapCleared: m=> m <= 9}).granted.length === 0, 'catch-up twice grants nothing new'); }

// ---- wiring (static)
const app = rd('arena_app.js'), asm = rd('assemble_arena.py'), runAll = rd('tests/run-all.sh');
ok(/bramblewood-cosmetics\.js/.test(asm) && /canonical\/cosmetics\.json/.test(asm), 'assemble_arena.py bakes the module and the catalogue');
ok(/PROGRESS_KEYS\.push\([^)]*bramblewood_cosmetics/.test(app) || /'bramblewood_cosmetics'/.test(app.slice(app.indexOf('const PROGRESS_KEYS'), app.indexOf('const PROGRESS_KEYS') + 6000)), 'the three keys ride in the synced progress');
ok(/function cos2OpenWardrobe\(/.test(app) && /function cos2AfterClear\(/.test(app) && /function cos2FightEnd\(/.test(app), 'the Wardrobe, the clear hook and the fight hook exist');
ok(/personal2-2026-12-02\.js/.test(runAll), 'registered in tests/run-all.sh');

// ---- browser
async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ console.log('  (browser part skipped: no playwright)'); return; }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const URL = 'file://' + path.join(ROOT, 'index.html');
  const INIT = "if(!sessionStorage.getItem('p2init')){ sessionStorage.setItem('p2init','1'); localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); } sessionStorage.setItem('bramblewood_seen_splash','1');";
  const b = await pw.chromium.launch({executablePath: EXE}), errs = [];
  try{
    const c = await b.newContext({viewport: {width: 390, height: 844}}), pg = await c.newPage();
    pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(INIT); await pg.goto(URL, {waitUntil: 'domcontentloaded', timeout: 120000}); await pg.waitForTimeout(2500);
    ok(await pg.evaluate("typeof BramblewoodCosmetics === 'object' && BramblewoodCosmetics.items().length === 428"), 'the page loads the catalogue');
    // a first clear of Map 3 (its last fight) opens the pack and queues the reveal
    const pack = await pg.evaluate(`(()=>{ const map = CONQUEST_MAPS.find(m=> m.id === mapIdAt(3)); const fights = map.nodes.filter(n=> n.kind !== 'tutorial' && baseKind(n.kind||'') !== 'raidboss' && !(n.chance > 0) && !n.secret && !n.ambush);
      fights.slice(0, -1).forEach(n=> completeConquestNode({mapId: map.id, nodeId: n.key, kind: n.kind}, 'B'));
      const before = Object.keys(BramblewoodCosmetics.load().packsOpened).length; const last = fights[fights.length - 1];
      completeConquestNode({mapId: map.id, nodeId: last.key, kind: last.kind}, 'B');
      return {before, after: BramblewoodCosmetics.load().packsOpened['3'] || null, queued: cos2Pending.length}; })()`);
    ok(pack.before === 0 && !!pack.after && pack.queued > 0, 'a first clear of Map 3 opens a cosmetic pack and queues its reveal ' + JSON.stringify(pack));
    // a fight's damage
    const dmg = await pg.evaluate(`(()=>{ const s0 = BramblewoodCosmetics.stats(); cos2FightEnd({mode: 'conquest', winner: 1, players: {1: {hq: {hp: 30, maxHp: 30}}, 2: {hq: {hp: 0}}}, conquestNode: {mapId: mapIdAt(3), nodeId: 'x', kind: 'skirmish'},
      stats: {a: {side: 'A', defId: 'x1', dealt: 14}, b: {side: 'A', defId: 'x2', dealt: 6}, c: {side: 'B', defId: 'y1', dealt: 9}}, _csEv: [[{type: 'hit', side: 'A', dmg: 8}, {type: 'hit', side: 'B', dmg: 5}]]});
      const s = BramblewoodCosmetics.stats(); return {d: s.damageDone - s0.damageDone, t: s.damageTaken - s0.damageTaken, hit: s.biggestHit, w: s.wins - s0.wins}; })()`);
    ok(dmg.d === 20 && dmg.t === 9 && dmg.hit === 8 && dmg.w === 1, 'a fight counts damage done / taken and the biggest hit ' + JSON.stringify(dmg));
    ok(await pg.evaluate("(()=>{ const s0 = BramblewoodCosmetics.stats().fights; cos2FightEnd({mode: 'sandbox', winner: 1, stats: {}}); return BramblewoodCosmetics.stats().fights === s0; })()"), 'Sandbox fights are not counted');
    // the pack's reveal waits for a quiet screen, then shows the item once
    await pg.evaluate("switchTab('profile')");
    // (the reveal waits behind a card pack or level-up the same clears may open; the player closes those first, as here)
    let rv = null; for(let i = 0; i < 60 && !rv; i++){ await pg.waitForTimeout(400); rv = await pg.evaluate("(()=>{ const po = document.getElementById('packOpenOverlay'); if(po && !po.hidden) po.hidden = true; document.querySelectorAll('.fxf-bnhost').forEach(x=> x.remove()); const r = document.querySelector('.cos2-reveal'); return r ? r.textContent : null; })()"); }
    const packName = await pg.evaluate("BramblewoodCosmetics.item(BramblewoodCosmetics.load().packsOpened['3']).name");
    const why = rv ? '' : await pg.evaluate("JSON.stringify({pending: cos2Pending.length, ready: res3XpScreenReady(), xp: !!pl1XpPending, busy: [...document.querySelectorAll('.map-veil, .fxg-title-stage, .winloss-overlay, #deckSwapOverlay, .modal-overlay:not([hidden]) .modal')].map(e=> e.className || e.id)})");
    ok(!!rv && rv.includes(packName), 'the Map 3 pack is revealed on a quiet screen (' + packName + ') ' + why);
    for(let i = 0; i < 6 && await pg.$('.cos2-reveal [data-act="ok"]'); i++){ await pg.click('.cos2-reveal [data-act="ok"]'); await pg.waitForTimeout(300); } // 2027-01-02 (OPEN1): the map's other items follow the pack's in the same window
    ok(await pg.evaluate("!document.querySelector('.cos2-reveal')"), 'Continue closes the reveal');
    // the Wardrobe: wear a pack item, reload, still worn
    await pg.evaluate("switchTab('profile')"); await pg.waitForTimeout(600);
    ok(await pg.evaluate("!!document.querySelector('#view-profile .cos2-wardrobe-btn')"), 'Profile has the Wardrobe button');
    await pg.evaluate("cos2OpenWardrobe('banner')"); await pg.waitForTimeout(400);
    ok(await pg.evaluate("document.querySelectorAll('.cos2-tile').length >= 11 && !!document.querySelector('.cos2-tile.is-locked')"), 'the Wardrobe lists a category with owned and locked items');
    await pg.evaluate("BramblewoodCosmetics.grant('banner:swamp-fog', 'pack'); cos2OpenWardrobe('banner')"); await pg.waitForTimeout(300);
    await pg.click('.cos2-tile[data-cos-id="banner:swamp-fog"]'); await pg.waitForTimeout(300);
    ok(await pg.evaluate("BramblewoodCosmetics.worn('banner') === 'banner:swamp-fog' && loadAvatar().bg === 'swamp-fog'"), 'tapping an owned item wears it (and the avatar record follows)');
    await pg.reload({waitUntil: 'domcontentloaded'}); await pg.waitForTimeout(2500);
    ok(await pg.evaluate("BramblewoodCosmetics.worn('banner') === 'banner:swamp-fog'"), 'the pick survives a reload');
    await pg.evaluate("switchTab('profile')"); await pg.waitForTimeout(600);
    ok(await pg.evaluate("document.querySelector('.pf-hero').getAttribute('data-ui16-bg') === 'swamp-fog'"), 'the profile card draws the worn banner');
    ok(await pg.evaluate("!!document.querySelector('.pf-hero .cos2-strip')"), 'the profile card has its strip (badges, stats)');
    ok(await pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), 'no sideways scroll at 390');
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
  } finally { await b.close(); }
}
browser().catch(e=>{ fail++; console.log('  x browser part threw: ' + e.message); }).then(()=>{
  console.log((fail ? 'FAIL' : 'ok') + ' personal2-2026-12-02: ' + (n - fail) + '/' + n);
  process.exit(fail ? 1 : 0);
});
