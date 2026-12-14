#!/usr/bin/env node
// 2026-12-14 (package HUBDEC2, owner 23:12: "keep all context required to answer the card IN the card"): a decision with `images` shows them inside its card
// (own scrollable frame, loaded when the card opens); every `images` path resolves; the built pictures are separate files, not inline. Reads .hub/index.html.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const hub = fs.readFileSync(path.join(ROOT, '.hub', 'index.html'), 'utf8');
const items = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'decisions.json'), 'utf8')).items.filter(i=> i.images && i.images.length);
ok(items.length >= 10, `1. decisions with images (${items.length})`);
ok(items.some(i=> i.id === 'UILAYOUT1-1' && i.images.length === 6), '1. UILAYOUT1-1 carries its six layouts');
const skipped = [];
for(const i of items){
  for(const im of i.images){
    ok(fs.existsSync(path.join(ROOT, im.src)), `2. ${i.id}: ${im.src} exists`);
    ok(im.caption && im.caption.length > 3, `2. ${i.id}: a caption`);
  }
  // 3. the card holds the pictures: from this decision's <details class="dec-card"> (its id span) up to the next card
  const at = hub.indexOf(`<span class="dec-id">${i.id}</span>`);
  if(at < 0){ skipped.push(i.id); continue; }  // a decided card shows only inside a review row that links it
  const seg = hub.slice(at, hub.indexOf('</details>', at));
  ok((seg.match(/class="rv-frame/g) || []).length === i.images.length, `3. ${i.id}: ${i.images.length} framed pictures inside its card`);
  ok(/<img data-src="review\/dec\/[^"]+\.webp"/.test(seg), `3. ${i.id}: pictures load lazily from files`);
}
ok(items.filter(i=> !skipped.includes(i.id)).length >= 5 && !skipped.includes('UILAYOUT1-1'), `3. cards on the page carry pictures (not on the page: ${skipped.join(' ')})`);
const srcs = [...hub.matchAll(/<img data-src="(review\/dec\/[^"]+)"/g)].map(m=> m[1]);
ok(srcs.length && srcs.every(s=> fs.existsSync(path.join(ROOT, '.hub', s))), `4. every built picture file exists (${srcs.length})`);
ok(!/data:image/.test(hub.slice(hub.indexOf('id="arList"'), hub.indexOf('id="arList"') + 4000000)), '4. no picture inline');
console.log(`hubdec2: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
