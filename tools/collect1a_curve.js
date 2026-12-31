#!/usr/bin/env node
// 2026-12-31 (package COLLECT1A): what the road gives the collection score, map by map, read out of the built page: distinct cards from each main map's
// first clears (plus the cards a new save owns already). Levels are left out: they come from the Forge and only speed the ladder up.
//   bash tools/pipeline/locked.sh --class test node tools/collect1a_curve.js
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const {chromium} = require('/opt/npm-tools/node_modules/playwright');
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html';
    fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css'}[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r));
  const b = await chromium.launch({executablePath: process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'}), pg = await b.newPage();
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
  await pg.waitForFunction(()=> typeof nodeFirstClearCardIds === 'function' && typeof mainConquestMaps === 'function' && window.FX, null, {timeout: 90000});
  await pg.waitForTimeout(1500);
  const out = await pg.evaluate(()=>{ const defs = getCardDefs(), have = new Set(collectionStats().owned ? Object.keys(defs).filter(id=>{ const d = defs[id]; return d && !d.token && !d.test && !d.hero && d.cardType !== 'materia' && !isHofVariant(d) && !d.derivedFrom && ((!d.locked && !isCardHiddenForPlayer(d)) || (myCardCopies[id] || []).length); }) : []);
    const rows = [{map: 'new save', cards: have.size}];
    mainConquestMaps().slice(0, 41).forEach((m, i)=>{ (m.nodes || []).forEach(n=>{ try{ nodeFirstClearCardIds(m.id, n.key).forEach(id=>{ const d = defs[id]; if(d && !d.token && d.cardType !== 'materia') have.add(id); }); }catch(e){} }); rows.push({map: i, cards: have.size}); });
    return rows; });
  out.forEach((r, i)=> console.log(`map ${r.map}: ${r.cards} cards, score ${r.cards * 10}${i ? ' (+' + (r.cards - out[i - 1].cards) * 10 + ')' : ''}`));
  const d = out.slice(2).map((r, i)=> (r.cards - out[i + 1].cards) * 10).sort((a, b2)=> a - b2);
  console.log('median gain a map (maps 1-40):', d[d.length >> 1]);
  await b.close(); srv.close();
})().catch(e=>{ console.log(e); process.exit(1); });
