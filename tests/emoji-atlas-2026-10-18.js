#!/usr/bin/env node
// 2026-10-18 (emoji speed): every emoji was its own little SVG document (about 8 per card) that the browser laid out, painted and
// re-rasterised; now each emoji set also ships as one sprite sheet (tools/emoji/build_atlas.py -> tools/emoji/atlas/<set>.webp +
// .json, put into the build by assemble_arena.py's emoji_atlases(), drawn by EmojiStyle in arena_app.js).
// Covers, without a browser:
//   - the built page: EMOJI_ATLAS has a sheet for every set, holding exactly the set's emoji, none missed, its geometry adds up,
//     and the sheet file it points at exists with those pixel sizes (read from the WebP header); the sheet is current (its hash
//     matches the set, so the next build won't redraw it);
//   - EmojiStyle run in a stub DOM: with a sheet, html() / htmlBlock() write <img class="... emo e-<key>" alt="<emoji>"> with the
//     shared 1x1 src (attributes and <svg> left alone, FE0F-only symbols only with FE0F), the stylesheet places every emoji so a
//     box of any size shows exactly its own cell, and System removes the stylesheet; with no sheet (or a sheet that fails to
//     load) the old SVG <img> path draws instead.
//   - the CSS rule for img.tw-emoji.emo is in the template.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };

// 2026-12-24 (TESTFIX1224): the app script is an external bundle (assets/js/app.<hash>.js); readBuilt() puts it back in the page, with or without run.js's preload
const html = require('./lib/built-page.js').readBuilt();
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
const tpl = fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8');
const grab = name=>{ const m = new RegExp('var ' + name + ' = (\\{.*?\\});\\n').exec(html); return m ? JSON.parse(m[1]) : null; };
const ATLAS = grab('EMOJI_ATLAS'), SETURLS = grab('EMOJI_SET_URLS');
ok(ATLAS && SETURLS, 'the built app carries EMOJI_ATLAS and EMOJI_SET_URLS (rebuild with assemble_arena.py)');

// ---- 1. the built sheets
const webpSize = buf=>{ // RIFF....WEBPVP8L / VP8X / VP8
  const fourcc = buf.toString('ascii', 12, 16);
  if(fourcc === 'VP8L'){ const b = buf.readUInt32LE(21); return [(b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1]; }
  if(fourcc === 'VP8X') return [buf.readUIntLE(24, 3) + 1, buf.readUIntLE(27, 3) + 1];
  if(fourcc === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
  return null;
};
for(const set of ['fluent', 'twemoji', 'noto']){
  const a = ATLAS && ATLAS[set];
  ok(!!a, `${set}: has a sprite sheet in the build`); if(!a) continue;
  const src = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/emoji/sets', set + '.json'), 'utf8'));
  const want = Object.keys(src.emoji).sort();
  const all = (a.parts || []).flatMap(p=> p.keys); // OPT3 (2026-12-31): the sheet comes in parts, the first screens' part first
  ok(JSON.stringify(all.slice().sort()) === JSON.stringify(want), `${set}: the parts hold exactly the set's ${want.length} emoji, each once`);
  ok(Array.isArray(a.miss) && a.miss.length === 0, `${set}: no emoji missed when drawing the sheet: ${a.miss}`);
  ok(JSON.stringify(a.vs) === JSON.stringify(src.vs || []), `${set}: the FE0F-only list is the set's`);
  ok(a.pitch === a.cell + 2 * a.pad && a.parts.every(p=> p.w === p.cols * a.pitch && p.h === Math.ceil(p.keys.length / p.cols) * a.pitch), `${set}: geometry adds up`);
  ok(a.cell >= 64, `${set}: cells are at least 64 px (2x of a 32 px emoji): ${a.cell}`);
  a.parts.forEach((p, n)=>{ const file = path.join(ROOT, String(p.url).split('?')[0]);
    ok(/^assets\/emoji\/[a-z]+-atlas-\d+-[0-9a-f]{8}\.webp\?v=/.test(p.url) && fs.existsSync(file), `${set}: part ${n} exists: ${p.url}`);
    if(fs.existsSync(file)){ const wh = webpSize(fs.readFileSync(file)); ok(wh && wh[0] === p.w && wh[1] === p.h, `${set}: part ${n} is ${p.w}x${p.h}: ${wh}`); if(n === 0 && set === 'fluent') ok(fs.statSync(file).size < 250000, `the first screens' part is small: ${fs.statSync(file).size} bytes (the whole sheet was 703,612)`); } });
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/emoji/atlas', set + '.json'), 'utf8'));
  let cur = null;
  try{ // the hash build_atlas.py's set_hash() gives the set now (what assemble_arena.py compares)
    cur = require('child_process').execFileSync('python3', ['-c', 'import sys, json, importlib.util as u; s = u.spec_from_file_location("ba", sys.argv[1]); m = u.module_from_spec(s); s.loader.exec_module(m); print(m.set_hash(json.load(open(sys.argv[2], encoding="utf-8"))))',
      path.join(ROOT, 'tools/emoji/build_atlas.py'), path.join(ROOT, 'tools/emoji/sets', set + '.json')], {encoding: 'utf8'}).trim();
  }catch(e){ console.log('  (python3 not available: sheet freshness not checked)'); }
  if(cur) ok(meta.hash === cur, `${set}: the sheet is current with its set (hash ${meta.hash} vs ${cur}); run tools/emoji/build_atlas.py`);
}

// ---- 2. EmojiStyle in a stub DOM
const start = app.indexOf('var EMOJI_ATLAS = '), end = app.indexOf("try{ if(EmojiStyle.get() !== 'system')");
ok(start > 0 && end > start, 'EmojiStyle source found in arena_app.js');
const src = app.slice(start, end).replace('__EMOJI_ATLAS__', JSON.stringify(ATLAS)).replace('__EMOJI_SET_URLS__', JSON.stringify(SETURLS)) + '\nthis.EmojiStyle = EmojiStyle; this.EMOJI_ATLAS = EMOJI_ATLAS;';
const fluentSvg = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/emoji/sets/fluent.json'), 'utf8'));
function makeCtx(opts){
  const els = {}, head = {children: [], appendChild(e){ this.children.push(e); if(e.id) els[e.id] = e; if(e.tag === 'script') setTimeout(()=>{ ctx.window.BW_EMOJI_SETS = {fluent: {vs: fluentSvg.vs, emoji: fluentSvg.emoji}}; e.onload && e.onload(); }, 0); }};
  const mk = tag=> ({tag, id: '', textContent: '', remove(){ delete els[this.id]; head.children = head.children.filter(x=> x !== this); }});
  const store = {};
  const ctx = {
    window: {}, console, setTimeout, clearTimeout, Promise, Blob: class { constructor(p){ this.p = p; } },
    URL: {createObjectURL: ()=> 'blob:svg-' + (++ctx.__n), revokeObjectURL(){}}, __n: 0,
    localStorage: {getItem: k=> (k in store ? store[k] : null), setItem: (k, v)=>{ store[k] = String(v); }},
    Image: class { set src(v){ this._s = v; setTimeout(()=> opts.sheetLoads && !(opts.fail && v.includes('-atlas-' + opts.fail + '-')) ? this.onload && this.onload() : this.onerror && this.onerror(), 0); } get src(){ return this._s; } decode(){ return Promise.resolve(); } },
    document: {documentElement: {dataset: {}}, head, body: null, getElementById: id=> els[id] || null, createElement: mk, querySelectorAll: q=> (q === 'img.emo' && opts.shown) || []},
    MutationObserver: undefined, NodeFilter: {SHOW_TEXT: 4},
  };
  ctx.window.BW_EMOJI_SETS = undefined;
  vm.createContext(ctx); vm.runInContext(src, ctx);
  return {ctx, els};
}
(async()=>{
  // with the sheet
  {
    const {ctx, els} = makeCtx({sheetLoads: true}), E = ctx.EmojiStyle;
    ok(E.get() === 'fluent', 'Fluent is the default set');
    const r = await E.apply();
    ok(r === true && E.usesSheet() && E.active() === 'fluent', 'Fluent applies from its sheet');
    const one = E.html('🦦');
    ok(/^<img class="emoji tw-emoji emoji-fluent emo e-1f9a6" alt="🦦" draggable="false" src="data:image\/gif;base64,[^"]+">$/.test(one), `html() writes a sheet picture: ${one}`);
    const blk = E.htmlBlock('<span title="🔥 hot">🔥3 ⚔️</span><svg><text>🔥</text></svg><b>↔ ↔️</b>');
    ok(blk.startsWith('<span title="🔥 hot"><img class="emoji tw-emoji emoji-fluent emo e-1f525" alt="🔥"'), `htmlBlock(): attributes left alone, text swapped: ${blk.slice(0, 120)}`);
    ok(blk.includes('alt="⚔️"') && blk.includes('e-2694'), 'htmlBlock(): ⚔️ (with FE0F) is keyed without the FE0F');
    ok(blk.includes('<svg><text>🔥</text></svg>'), 'htmlBlock(): nothing inside <svg>');
    ok(blk.includes('<b>↔ <img') && blk.includes('alt="↔️"'), 'htmlBlock(): ↔ alone stays text, ↔️ becomes a picture');
    ok((blk.match(/src="data:image\/gif/g) || []).length === 3, 'all sheet pictures share the same 1x1 src');
    const css = els.bwEmojiAtlas && els.bwEmojiAtlas.textContent;
    ok(!!css && css.startsWith('img.emo{background-image:url("assets/emoji/fluent-atlas-0-'), 'the sheet stylesheet is in <head>');
    // every emoji's cell lands exactly in the box, for any box size: offset = (B - Wr) * p, Wr = B * W / cell
    const a = ctx.EMOJI_ATLAS.fluent; let worst = 0, missing = 0;
    a.parts.forEach((p, n)=>{ const head = n ? p.keys.map(k=> 'img.e-' + k).join() : 'img.emo', at = css.indexOf(head + '{background-image:url("' + p.url + '")'), size = at < 0 ? null : /background-size:([\d.]+)% ([\d.]+)%/.exec(css.slice(at)); if(!size){ missing += p.keys.length; return; }
      p.keys.forEach((k, i)=>{
        const m = new RegExp('\\.e-' + k + '\\{background-position:([\\d.]+)% ([\\d.]+)%[^}]*\\}') /* 2026-11-18 (UI60): the rule may end with ;--ox/--oy */.exec(css); if(!m){ missing++; return; }
        for(const B of [12, 18, 41]){
          const Wr = B * parseFloat(size[1]) / 100, Hr = B * parseFloat(size[2]) / 100;
          const ox = (B - Wr) * parseFloat(m[1]) / 100, oy = (B - Hr) * parseFloat(m[2]) / 100;
          const x = (i % p.cols) * a.pitch + a.pad, y = Math.floor(i / p.cols) * a.pitch + a.pad;
          worst = Math.max(worst, Math.abs(ox + x * B / a.cell), Math.abs(oy + y * B / a.cell));
        } }); });
    ok(missing === 0, `every emoji has its position rule (${missing} missing)`);
    ok(worst < 0.02, `every emoji's cell lines up with its box to within 0.02 px at 12/18/41 px (worst ${worst.toFixed(4)})`);
    await E.set('system');
    ok(!E.usesSheet() && !els.bwEmojiAtlas && E.html('🦦') === '🦦', 'System: no sheet, no stylesheet, plain emoji');
  }
  // OPT3 (2026-12-31): a later part that cannot be had: its emoji come from the SVG file, the others stay on the sheet
  { const shown = [], {ctx} = makeCtx({sheetLoads: true, fail: 1, shown}), E = ctx.EmojiStyle; await E.apply(); const ch = k=> String.fromCodePoint(...k.split('-').map(h=> parseInt(h, 16))), P = ctx.EMOJI_ATLAS.fluent.parts, k1 = P[1].keys.find(k=> !k.includes('-')), k0 = P[0].keys.find(k=> !k.includes('-'));
    const a = E.html(ch(k1)); shown.push({className: 'emo e-' + k1, offsetWidth: 18}); await new Promise(r=> setTimeout(r, 1700)); /* 2026-12-31 (OPT19): a later sheet is asked for after 1.5 s, and only for a symbol on screen */ const b = E.html(ch(k1));
    ok(/ emo e-/.test(a) && !/ emo e-/.test(b) && /blob:svg/.test(b) && / emo e-/.test(E.html(ch(k0))), `part 1 fails: ${k1} is drawn from its SVG, ${k0} stays on the sheet`); }
  // no sheet in the build: the old SVG path
  for(const how of ['no sheet', 'sheet fails to load']){
    const {ctx} = makeCtx({sheetLoads: how !== 'sheet fails to load'}), E = ctx.EmojiStyle;
    if(how === 'no sheet') delete ctx.EMOJI_ATLAS.fluent;
    const r = await E.apply();
    const one = E.html('🦦');
    ok(r === true && !E.usesSheet() && /^<img class="emoji tw-emoji emoji-fluent" alt="🦦" draggable="false" decoding="sync" src="blob:svg-\d+">$/.test(one), `${how}: the SVG picture draws instead: ${one}`);
  }
  // ---- 2b. nothing the game uses is missing from the sets (2026-10-18, package F: the Dromedary's 🐪 and 8 more were in the
  // game but not in used.json / the sets, so they drew as the system emoji). Every card's emoji (icon, name, flavour, barks,
  // speeches: the card minus its art) and every emoji in the code, texts and lang packs must be in tools/emoji/used.json and in
  // each set. If this fails: node tools/emoji/scan_emoji.js > tools/emoji/used.json && python3 tools/emoji/build_sets.py
  // && python3 tools/emoji/build_atlas.py, then rebuild.
  {
    const keyOf = s=> [...s].map(ch=> ch.codePointAt(0).toString(16)).filter(h=> h !== 'fe0f').join('-');
    const RGI = /\p{RGI_Emoji}/gv, need = new Map();
    const add = (s, where)=>{ for(const m of String(s).matchAll(RGI)){ const k = keyOf(m[0]); if(!need.has(k)) need.set(k, m[0] + ' (' + where + ')'); } };
    const cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/cards.json'), 'utf8'));
    let iconsSeen = 0;
    for(const c of cards){ const o = Object.assign({}, c); delete o.art; delete o.artFull; delete o.artThumb;
      if(c.icon && RGI.test(c.icon)) iconsSeen++; RGI.lastIndex = 0;
      add(JSON.stringify(o, (k, v)=> typeof v === 'string' && v.startsWith('data:') ? '' : v), 'card ' + c.id); }
    ok(iconsSeen > 600, `card icons read from canonical/cards.json (${iconsSeen})`);
    const files = fs.readdirSync(ROOT).filter(f=> /^(arena_app\.js|arena_template\.html|bramblewood-.*\.js)$/.test(f)).map(f=> path.join(ROOT, f));
    for(const d of ['lang', 'lang/cards', 'lang/ui']) if(fs.existsSync(path.join(ROOT, d))) fs.readdirSync(path.join(ROOT, d)).filter(f=> f.endsWith('.json')).forEach(f=> files.push(path.join(ROOT, d, f)));
    for(const fp of files){
      const t = fs.readFileSync(fp, 'utf8').replace(/\\u\{([0-9a-fA-F]{4,6})\}/g, (m, h)=> String.fromCodePoint(parseInt(h, 16)))
        .replace(/\\u[dD][89abAB][0-9a-fA-F]{2}\\u[dD][c-fC-F][0-9a-fA-F]{2}|\\u(2[0-9a-fA-F]{3}|3[0-2][0-9a-fA-F]{2}|[fF][eE]0[fF])/g, m=>{ try{ return JSON.parse('"' + m + '"'); }catch(e){ return m; } });
      add(t, path.relative(ROOT, fp));
    }
    const used = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/emoji/used.json'), 'utf8')).map(e=> e.key));
    const notUsed = [...need].filter(([k])=> !used.has(k)).map(([, v])=> v);
    ok(notUsed.length === 0, `every emoji the game uses is in tools/emoji/used.json (rescan): ${notUsed.slice(0, 12).join(', ')}`);
    for(const set of ['fluent', 'twemoji', 'noto']){
      const sj = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/emoji/sets', set + '.json'), 'utf8'));
      const miss = [...need].filter(([k])=> !(k in sj.emoji)).map(([, v])=> v);
      ok(miss.length === 0, `${set}: every emoji the game uses is in the set (build_sets.py + build_atlas.py): ${miss.slice(0, 12).join(', ')}`);
      ok([...used].every(k=> k in sj.emoji), `${set}: holds every emoji in used.json`);
    }
  }
  // ---- 3. the CSS
  ok(/img\.tw-emoji\.emo\{[^}]*background-repeat:no-repeat/.test(tpl), 'arena_template.html styles img.tw-emoji.emo');
  ok(/def emoji_atlases\(\):/.test(fs.readFileSync(path.join(ROOT, 'assemble_arena.py'), 'utf8')), 'assemble_arena.py builds the sheets in emoji_atlases()');
  { // 2026-12-31 (OPT8): the first screens and the first fights have a sheet each; what the fight's bar shows is in one of them
    const o = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/emoji/order.json'), 'utf8')), first = new Set(o.start.concat(o.fight)); ok(o.start.length < 130 /* 111 since the village is the main menu (VILLAGE2) */ && o.fight.length < 100 && first.size === o.start.length + o.fight.length && !o.play.some(k=> first.has(k)), 'start, fight and play share no emoji, the first two stay small');
    const away = ['2694', '2764', '1fa99', '270b', '1f451', '1f392', '1f480', '26a1'].filter(k=> !first.has(k)); ok(!away.length, 'the fight bar draws from the first two sheets (tools/emoji/order.py): ' + away.join());
    const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), pre = app.slice(app.indexOf('function preloadFightAssets('), app.indexOf('function artPosOf(')); ok(/own\.has\(f\) && fieldArtOf\(k\)/.test(pre) && !/Object\.values\(FIELD_EFFECT_ART_KEY\)/.test(pre), 'a fight loads the weather cards it can meet, not all five'); }
  console.log(`emoji-atlas: ${n - fail}/${n} passed`);
  process.exit(fail ? 1 : 0);
})();
