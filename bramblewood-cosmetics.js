// 2026-12-02 (package PERSONAL2): cosmetics, DOM-free: the catalogue (canonical/cosmetics.json), ownership, wearing, cosmetic packs, skirmish drops,
// profile unlocks and the profile stats. Earned only (the Laurel shelf spends earned Laurels): nothing here sells, trades or dismantles an item. Saved in three progress keys (KEYS).
(function(root){
  'use strict';
  var CAT = typeof __COSMETICS__ !== 'undefined' ? __COSMETICS__
    : (typeof require === 'function' ? require(require('path').join(__dirname, 'canonical', 'cosmetics.json')) : {categories: {}});
  var KEYS = {cos: 'bramblewood_cosmetics', profile: 'bramblewood_profile', stats: 'bramblewood_stats'};
  var ITEMS = [], BY_ID = {}, RANK = {};
  Object.keys(CAT.categories || {}).forEach(function(cat){ (CAT.categories[cat].items || []).forEach(function(it){ it.category = cat; ITEMS.push(it); BY_ID[it.id] = it; }); });
  (CAT.rarityOrder || []).forEach(function(r, i){ RANK[r] = i; });
  var SLOTS = CAT.slots || [], PROFILE_SLOT = {};
  SLOTS.forEach(function(s){ PROFILE_SLOT[s.id] = s; });
  var STAT_NUM = ['wins', 'fights', 'damageDone', 'damageTaken', 'bestStreak', 'curStreak', 'biggestHit', 'flawlessWins'];
  var DEFAULT_LINES = ['wins', 'highestMap'];

  var mem = {};
  var store = {
    get: function(k){ try{ return root.localStorage ? root.localStorage.getItem(k) : (k in mem ? mem[k] : null); }catch(e){ return null; } },
    set: function(k, v){ try{ if(root.localStorage) root.localStorage.setItem(k, v); else mem[k] = v; }catch(e){} }
  };
  function now(){ return Date.now(); }
  function obj(x){ return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  function num(x){ x = Math.round(Number(x)); return isFinite(x) && x > 0 ? x : 0; }
  function hexes(a){ var h = (Array.isArray(a) ? a : []).filter(function(x){ return typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x); }).slice(0, 3); return h.length >= 2 ? h : null; }
  function strs(a, max){ return (Array.isArray(a) ? a : []).filter(function(x){ return typeof x === 'string' && x.length < 80; }).slice(0, max || 400); }
  // saves come from the cloud too: every field is checked and anything odd is dropped
  var norm = {
    cos: function(o){ o = obj(o); var owned = {}, worn = {}, packs = {};
      Object.keys(obj(o.owned)).forEach(function(id){ var r = obj(o.owned[id]); if(id.length < 80) owned[id] = {at: num(r.at), kind: String(r.kind || '').slice(0, 20), ref: String(r.ref || '').slice(0, 40)}; });
      Object.keys(obj(o.worn)).forEach(function(s){ var v = o.worn[s]; if(typeof v === 'string' && v.length < 80 && s.length < 50) worn[s] = v; else if(v === null) worn[s] = null; }); // 2026-12-02 (package PERSONAL3): 'skin:<card id>' slots
      Object.keys(obj(o.packsOpened)).forEach(function(m){ if(/^\d{1,3}$/.test(m) && typeof o.packsOpened[m] === 'string') packs[m] = o.packsOpened[m]; });
      return {v: 1, owned: owned, worn: worn, wornAt: num(o.wornAt), seen: strs(o.seen), packsOpened: packs, skirmishDrops: num(o.skirmishDrops)}; },
    profile: function(o){ o = obj(o);
      return {v: 1, badges: strs(o.badges, 8), showCollectionLevel: typeof o.showCollectionLevel === 'boolean' ? o.showCollectionLevel : true,
        statLines: Array.isArray(o.statLines) ? strs(o.statLines, 4) : DEFAULT_LINES.slice(), showcaseCard: typeof o.showcaseCard === 'string' ? o.showcaseCard.slice(0, 80) : null, nameGrad: hexes(o.nameGrad), at: num(o.at)}; }, // 2026-12-02 (package UIQUICK3): nameGrad = 2-3 picked #rrggbb stops for a gradient name effect
    stats: function(o){ o = obj(o); var s = {v: 1, since: num(o.since) || now()};
      STAT_NUM.forEach(function(k){ s[k] = num(o[k]); });
      ['cardUse', 'tribeWins', 'mapLosses'].forEach(function(k){ var m = {}; Object.keys(obj(o[k])).forEach(function(id){ if(id.length < 80) m[id] = num(o[k][id]); }); s[k] = m; });
      return s; }
  };
  function read(k){ var o = null; try{ o = JSON.parse(store.get(KEYS[k]) || 'null'); }catch(e){} return norm[k](o); }
  function write(k, o){ store.set(KEYS[k], JSON.stringify(o)); if(api.onChange) try{ api.onChange(k); }catch(e){} }

  // ---- catalogue ----
  function item(id){ return BY_ID[id] || null; }
  function categoryOf(slot){ var s = PROFILE_SLOT[slot]; if(/^skin:./.test(slot)) return 'card-skin'; return s ? s.category : (CAT.categories[slot] ? slot : null); } // 2026-12-02 (package PERSONAL3): one skin slot a card
  function skinSlot(cardId){ return 'skin:' + cardId; }
  function defaultOf(cat){ var c = CAT.categories[cat]; if(!c) return null; for(var i = 0; i < c.items.length; i++) if(c.items[i].source.kind === 'default') return c.items[i].id; return null; }
  function isOwned(id, cos){ var it = item(id); if(!it) return false; if(it.source.kind === 'default') return true; return !!(cos || read('cos')).owned[id]; }

  // ---- grants (idempotent: an item is owned once) ----
  function grant(id, kind, ref){ var it = item(id); if(!it || it.source.kind === 'default') return false;
    var c = read('cos'); if(c.owned[id]) return false;
    c.owned[id] = {at: now(), kind: kind || it.source.kind, ref: ref || ''}; write('cos', c); return true; }
  // ev: {kind:'mapClear'|'bossFirst', map} | {kind:'skirmish', map} (one item a first clear) | {kind:'achievement', id} | {kind:'level', level}
  function grantEvent(ev){ ev = ev || {}; var out = [], c = read('cos');
    var match = ITEMS.filter(function(it){ var s = it.source;
      if(ev.kind === 'mapClear' || ev.kind === 'bossFirst' || ev.kind === 'skirmish') return s.kind === ev.kind && it.map === ev.map;
      if(ev.kind === 'achievement') return s.kind === 'achievement' && !!s.achievement && s.achievement === ev.id;
      if(ev.kind === 'bossNode') return s.kind === 'bossNode' && s.node === ev.node; // 2027-01-02 (BIGBOSS1): one fight, by its id (a side map shares its parent's number)
      if(ev.kind === 'level') return s.kind === 'level' && num(ev.level) >= (s.level || 1e9);
      return false; }).filter(function(it){ return !c.owned[it.id]; });
    if(ev.kind === 'skirmish') match = match.slice(0, 1);
    match.forEach(function(it){ if(grant(it.id, ev.kind, ev.kind === 'achievement' ? 'ach:' + ev.id : 'map:' + (ev.map != null ? ev.map : ''))) out.push(it.id); });
    return out; }

  // ---- cosmetic packs ----
  function pool(maxMap, cos){ cos = cos || read('cos');
    return ITEMS.filter(function(it){ return it.source.kind === 'pack' && it.map <= maxMap && !cos.owned[it.id]; }); }
  function weightOf(it, packMap){ var P = CAT.packs || {}, rw = (P.rarityWeight || {})[it.rarity] || 1, ew = P.eraWeight || {};
    return rw * (packMap - it.map < (ew.freshWindowMaps || 6) ? (ew.freshMultiplier || 3) : 1); }
  function rollPack(maxMap, cos, rng){ var list = pool(maxMap, cos); if(!list.length) return null;
    var total = 0, w = list.map(function(it){ var x = weightOf(it, maxMap); total += x; return x; }), r = (rng || Math.random)() * total;
    for(var i = 0; i < list.length; i++){ r -= w[i]; if(r < 0) return list[i].id; }
    return list[list.length - 1].id; }
  function packMaps(){ return ((CAT.packs || {}).guaranteed || {}).maps || []; }
  // the guaranteed pack of a first clear of Map 3, 6 ... 39: drawn once, kept in packsOpened
  function openPack(map, rng){ if(packMaps().indexOf(map) < 0) return null;
    var c = read('cos'), had = c.packsOpened[String(map)]; if(had) return {id: had, fresh: false};
    var id = rollPack(map, c, rng); if(!id) return null;
    c.owned[id] = {at: now(), kind: 'pack', ref: 'map:' + map}; c.packsOpened[String(map)] = id; write('cos', c);
    return {id: id, fresh: true}; }
  function dropChance(){ return Number(((CAT.packs || {}).skirmishDrop || {}).chancePerWin) || 0; }
  // one roll a skirmish win, from pool items up to the highest cleared map
  function skirmishDrop(highestMap, rng){ rng = rng || Math.random; if(!(rng() < dropChance())) return null;
    var c = read('cos'), id = rollPack(highestMap, c, rng); if(!id) return null;
    c.owned[id] = {at: now(), kind: 'drop', ref: 'map:' + highestMap}; c.skirmishDrops += 1; write('cos', c); return id; }

  // ---- the Laurel shelf (2026-12-16, package ECON4, LAUREL1): items with source.kind 'laurels' and a price; Laurels are the wallet's, kept on this device ----
  function shelf(){ return ITEMS.filter(function(it){ return it.source.kind === 'laurels' && num(it.source.price) > 0; }); }
  // wallet: {have(): Laurels held, spend(n): true when taken}. Refuses an item not on the shelf, one already owned and a short purse; nothing is taken then
  function buy(id, wallet){ var it = item(id); if(!it || it.source.kind !== 'laurels' || !(num(it.source.price) > 0)) return {ok: false, reason: 'notForSale'};
    if(isOwned(id)) return {ok: false, reason: 'owned'};
    var price = num(it.source.price), have = num(wallet && wallet.have && wallet.have());
    if(have < price) return {ok: false, reason: 'short', need: price - have};
    if(!wallet.spend(price)) return {ok: false, reason: 'short', need: price};
    grant(id, 'laurels', 'shelf'); return {ok: true, price: price}; }

  // ---- wearing ----
  function worn(slot, cos){ cos = cos || read('cos'); var cat = categoryOf(slot); if(!cat) return null;
    var id = cos.worn[slot], it = id ? item(id) : null;
    if(it && it.category === cat && isOwned(id, cos)) return id;
    return defaultOf(cat); }
  // refuses an unowned item; a decor item worn elsewhere moves here; null takes a decor / pet off (other slots go back to the default)
  function wear(slot, id){ var cat = categoryOf(slot); if(!cat) return false; var c = read('cos');
    if(id != null){ var it = item(id); if(!it || it.category !== cat || !isOwned(id, c) || (cat === 'card-skin' && slot !== skinSlot(it.card))) return false;
      if(cat === 'decor') ['decor1', 'decor2', 'decor3'].forEach(function(s){ if(s !== slot && c.worn[s] === id) c.worn[s] = null; }); }
    c.worn[slot] = id == null ? null : id; c.wornAt = now(); write('cos', c); return true; }
  // the avatar-record fields a slot writes, so every place that draws a player's look (versus screen, ghosts, raids) shows it
  function avatarPatch(cos){ cos = cos || read('cos'); var p = {};
    ['avatar', 'title', 'banner', 'border', 'nameEffect'].forEach(function(s){ var cat = categoryOf(s), f = CAT.categories[cat].legacyField, id = cos.worn[s];
      if(id === undefined) return; var it = item(worn(s, cos)); if(it && it.legacy !== undefined && it.legacy !== null) p[f] = it.legacy; else if(it && f === 'nameFx') p[f] = null; });
    p.decor = ['decor1', 'decor2', 'decor3'].map(function(s){ var id = worn(s, cos); return id ? id.split(':')[1] : null; });
    var pet = worn('pet1', cos); p.pet = pet ? pet.split(':')[1] : null;
    var pub = publicLook(lookOf(cos)); Object.keys(pub).forEach(function(k){ p[k] = pub[k]; }); // 2026-12-02 (package PERSONAL3): rivals and ghosts see the card back, skins, arrival, farewell
    return p; }

  // ---- card looks (2026-12-02, package PERSONAL3): {back, arrival, farewell, finish, skins: {cardId: item}}; null = the game's own look ----
  function blankLook(){ return {back: null, arrival: null, farewell: null, finish: null, skins: {}}; }
  function lookOf(cos){ cos = cos || read('cos'); var L = blankLook();
    [['card-back', 'back'], ['arrival', 'arrival'], ['farewell', 'farewell']].forEach(function(p){ var it = item(worn(p[0], cos)); if(it && it.source.kind !== 'default') L[p[1]] = it; });
    var f = cos.worn.foil, fi = f ? item(f) : null; if(fi && fi.category === 'foil' && isOwned(f, cos)) L.finish = fi; // only a finish picked in the Wardrobe (no pick: each copy's own)
    Object.keys(cos.worn).forEach(function(s){ var id = categoryOf(s) === 'card-skin' ? worn(s, cos) : null, it = id ? item(id) : null; if(it) L.skins[it.card] = it; });
    return L; }
  var lookMemo = {raw: undefined, val: null};
  function myLook(){ var raw = store.get(KEYS.cos); if(raw !== lookMemo.raw || !lookMemo.val) lookMemo = {raw: raw, val: lookOf(read('cos'))}; return lookMemo.val; } // cards ask often: parsed once a save
  // what travels to rivals (the avatar record, the live match's 'look' message): item slugs only
  function publicLook(L){ L = L || myLook(); var s = function(it){ return it ? it.id.split(':')[1] : null; }, sk = Object.keys(L.skins).map(function(c){ return s(L.skins[c]); });
    return {cardBack: s(L.back), arrival: s(L.arrival), farewell: s(L.farewell), skins: sk.length ? sk.slice(0, 40) : null}; }
  // a rival's public look, checked: an unknown or default id draws the game's own look
  function cleanLook(x){ x = obj(x); var L = blankLook(), pick = function(cat, v){ var it = typeof v === 'string' && v.length < 60 ? item(cat + ':' + v) : null; return it && it.category === cat && it.source.kind !== 'default' ? it : null; };
    L.back = pick('card-back', x.cardBack); L.arrival = pick('arrival', x.arrival); L.farewell = pick('farewell', x.farewell);
    (Array.isArray(x.skins) ? x.skins : []).slice(0, 40).forEach(function(v){ var it = pick('card-skin', v); if(it) L.skins[it.card] = it; });
    return L; }
  // an old save's look (bramblewood_avatar) becomes owned and worn ids, once
  function migrateAvatar(av){ av = obj(av); var c = read('cos'), changed = false;
    ['avatar', 'title', 'banner', 'border'].forEach(function(s){ var cat = categoryOf(s), f = CAT.categories[cat].legacyField;
      if(c.worn[s] !== undefined || av[f] == null) return;
      var it = CAT.categories[cat].items.filter(function(x){ return x.legacy === av[f]; })[0]; if(!it) return;
      if(it.source.kind !== 'default' && !c.owned[it.id]) c.owned[it.id] = {at: now(), kind: 'migrated', ref: 'avatar'};
      c.worn[s] = it.id; changed = true; });
    if(changed) write('cos', c); return changed; }

  // ---- unlocks (ctx from the game: mapCleared(n), achievement(id), rankAtLeast(rank), level) ----
  function unlocked(spec, ctx){ spec = spec || {}; ctx = ctx || {};
    try{ switch(spec.kind){
      case undefined: case 'start': return true;
      case 'mapClear': return !!(ctx.mapCleared && ctx.mapCleared(spec.map));
      case 'achievement': return !!(spec.id && ctx.achievement && ctx.achievement(spec.id));
      case 'arena': return !!(ctx.rankAtLeast && ctx.rankAtLeast(spec.rank));
      case 'level': return num(ctx.level) >= (spec.level || 1e9);
    } }catch(e){} return false; }
  function slotOpen(slot, ctx){ var s = PROFILE_SLOT[slot]; return s ? unlocked(s.unlock, ctx) : !!categoryOf(slot); }
  function badgeSlots(ctx){ var n = 0; (CAT.badgeSlots || []).forEach(function(b){ if(unlocked(b.unlock, ctx)) n = Math.max(n, b.slots); }); return n; }
  function statLineSlots(ctx){ var n = 0; (((CAT.profileUnlocks || {}).statLineSlots) || []).forEach(function(b){ if(unlocked(b.unlock, ctx)) n = Math.max(n, b.lines); }); return n; }
  function statsOpen(ctx){ return (((CAT.profileUnlocks || {}).stats) || []).filter(function(s){ return unlocked(s.unlock, ctx); }); }
  function collectionLevelOpen(ctx){ return unlocked(((CAT.profileUnlocks || {}).collectionLevel || {}).unlock, ctx); }

  // ---- catch-up: what an existing save already earned (cleared maps, beaten bosses, won skirmishes, claimed achievements, level, missed packs) ----
  // ctx: mapCleared(n), bossBeaten(n), skirmishWins(n), achievementClaimed(id), level, highestMap
  function catchUp(ctx, rng){ ctx = ctx || {}; var got = [], packs = [], maps = {};
    ITEMS.forEach(function(it){ if(it.map != null) maps[it.map] = 1; });
    Object.keys(maps).map(Number).forEach(function(n){
      if(ctx.mapCleared && ctx.mapCleared(n)) got = got.concat(grantEvent({kind: 'mapClear', map: n}));
      if(ctx.bossBeaten && ctx.bossBeaten(n)) got = got.concat(grantEvent({kind: 'bossFirst', map: n}));
      var k = ctx.skirmishWins ? num(ctx.skirmishWins(n)) : 0; for(var i = 0; i < k; i++){ var g = grantEvent({kind: 'skirmish', map: n}); if(!g.length) break; got = got.concat(g); } });
    ITEMS.forEach(function(it){ var a = it.source.achievement; if(it.source.kind === 'achievement' && a && ctx.achievementClaimed && ctx.achievementClaimed(a)) got = got.concat(grantEvent({kind: 'achievement', id: a})); });
    if(ctx.nodeBeaten) ITEMS.forEach(function(it){ if(it.source.kind === 'bossNode' && ctx.nodeBeaten(it.source.node)) got = got.concat(grantEvent({kind: 'bossNode', node: it.source.node})); }); // BIGBOSS1: older winners
    if(ctx.level) got = got.concat(grantEvent({kind: 'level', level: ctx.level}));
    packMaps().forEach(function(m){ if(ctx.mapCleared && ctx.mapCleared(m)){ var r = openPack(m, rng); if(r && r.fresh) packs.push(r.id); } });
    return {granted: got, packs: packs}; }

  // ---- New dots ----
  function isNew(id, cos){ cos = cos || read('cos'); return !!cos.owned[id] && cos.seen.indexOf(id) < 0; }
  function markSeen(ids){ var c = read('cos'), add = (ids || []).filter(function(id){ return c.owned[id] && c.seen.indexOf(id) < 0; }); if(!add.length) return;
    c.seen = c.seen.concat(add); write('cos', c); }

  // ---- profile choices ----
  function profile(){ return read('profile'); }
  function setProfile(patch){ var p = read('profile'); Object.keys(obj(patch)).forEach(function(k){ p[k] = patch[k]; }); p.at = now(); p = norm.profile(p); p.at = now(); write('profile', p); return p; }

  // ---- stats, counted from this update on ----
  function stats(){ return read('stats'); }
  function statAdd(counter, n){ if(STAT_NUM.indexOf(counter) < 0) return; var s = read('stats'); s[counter] = num(s[counter] + num(n)); write('stats', s); }
  // one finished fight: o = {won, damageDone, damageTaken, biggestHit, flawless, cards:[cardId], tribes:[tribe with 3+ on your side], map, road}
  function fightEnd(o){ o = obj(o); var s = read('stats');
    s.fights += 1; s.damageDone += num(o.damageDone); s.damageTaken += num(o.damageTaken); s.biggestHit = Math.max(s.biggestHit, num(o.biggestHit));
    (Array.isArray(o.cards) ? o.cards : []).forEach(function(id){ if(typeof id === 'string' && id.length < 80) s.cardUse[id] = num(s.cardUse[id]) + 1; });
    if(o.won){ s.wins += 1; s.curStreak += 1; s.bestStreak = Math.max(s.bestStreak, s.curStreak); if(o.flawless) s.flawlessWins += 1;
      (Array.isArray(o.tribes) ? o.tribes : []).forEach(function(t){ if(typeof t === 'string' && t.length < 40) s.tribeWins[t] = num(s.tribeWins[t]) + 1; }); }
    else { s.curStreak = 0; if(o.road && o.map != null) s.mapLosses[String(o.map)] = num(s.mapLosses[String(o.map)]) + 1; }
    write('stats', s); return s; }
  function topOf(m){ var best = null, n = 0; Object.keys(obj(m)).forEach(function(k){ if(m[k] > n){ n = m[k]; best = k; } }); return best; }

  // ---- cloud merge (string in, string out): owned union, worn by the newest wornAt, counters the larger, profile the newest write ----
  function parse(x){ try{ return JSON.parse(x || 'null'); }catch(e){ return null; } }
  var merge = {
    cos: function(a, b){ var A = norm.cos(parse(a)), B = norm.cos(parse(b)), out = norm.cos(A.wornAt >= B.wornAt ? A : B);
      Object.keys(A.owned).concat(Object.keys(B.owned)).forEach(function(id){ var x = A.owned[id], y = B.owned[id]; out.owned[id] = !x ? y : (!y ? x : (x.at && (!y.at || x.at <= y.at) ? x : y)); });
      Object.keys(A.packsOpened).concat(Object.keys(B.packsOpened)).forEach(function(m){ out.packsOpened[m] = A.packsOpened[m] || B.packsOpened[m]; });
      out.seen = A.seen.concat(B.seen.filter(function(id){ return A.seen.indexOf(id) < 0; }));
      out.skirmishDrops = Math.max(A.skirmishDrops, B.skirmishDrops); return JSON.stringify(out); },
    profile: function(a, b){ var A = norm.profile(parse(a)), B = norm.profile(parse(b)); return JSON.stringify(A.at >= B.at ? A : B); },
    stats: function(a, b){ var A = norm.stats(parse(a)), B = norm.stats(parse(b)), out = norm.stats(A);
      STAT_NUM.forEach(function(k){ out[k] = Math.max(A[k], B[k]); });
      out.since = Math.min(A.since || now(), B.since || now());
      ['cardUse', 'tribeWins', 'mapLosses'].forEach(function(k){ Object.keys(B[k]).forEach(function(id){ out[k][id] = Math.max(num(A[k][id]), B[k][id]); }); });
      return JSON.stringify(out); }
  };
  merge[KEYS.cos] = merge.cos; merge[KEYS.profile] = merge.profile; merge[KEYS.stats] = merge.stats;

  var api = {
    KEYS: KEYS, catalogue: CAT, items: function(){ return ITEMS.slice(); }, item: item, categoryOf: categoryOf, defaultOf: defaultOf,
    rank: function(r){ return RANK[r] != null ? RANK[r] : -1; }, slots: function(){ return SLOTS.slice(); },
    load: function(){ return read('cos'); }, isOwned: isOwned, grant: grant, grantEvent: grantEvent,
    shelf: shelf, buy: buy, pool: pool, weightOf: weightOf, rollPack: rollPack, packMaps: packMaps, openPack: openPack, dropChance: dropChance, skirmishDrop: skirmishDrop,
    worn: worn, wear: wear, avatarPatch: avatarPatch, migrateAvatar: migrateAvatar,
    skinSlot: skinSlot, lookOf: lookOf, myLook: myLook, publicLook: publicLook, cleanLook: cleanLook,
    unlocked: unlocked, slotOpen: slotOpen, badgeSlots: badgeSlots, statLineSlots: statLineSlots, statsOpen: statsOpen, collectionLevelOpen: collectionLevelOpen,
    catchUp: catchUp, isNew: isNew, markSeen: markSeen, profile: profile, setProfile: setProfile,
    stats: stats, statAdd: statAdd, fightEnd: fightEnd, topOf: topOf, merge: merge, norm: norm,
    useStorage: function(s){ store = s; }, onChange: null
  };
  if(typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BramblewoodCosmetics = api;
})(typeof window !== 'undefined' ? window : globalThis);
