#!/usr/bin/env node
// 2026-12-05 (package UI1205, owner 01:43 and 00:52): small cards carry no name and their pips sit in tight stacks; the first maps' small old emoji bees are gone and the good (Clovermead ambience) bees are smaller.
//   1. small card outside a match (even forced 110px wide): no visible .nm; the two Lumber pips overlap by more than half; the cost pill hugs its pips; context badges overlap
//   2. a Full card keeps its name and its looser pips; a card in the hand strip keeps its name rule
//   3. bees: the meadow biome has no emoji mover (n 0), the default map-cleared critters hold no bee, the Clovermead bees are drawn at most .035 of the map height (was .05-.06)
'use strict';
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };
(async()=>{
  const { chromium } = require('playwright');
  const srv = http.createServer((q, r)=>{ const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); } else { r.writeHead(200); r.end(d); } }); }).listen(0);
  const exe = '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  const b = await chromium.launch(fs.existsSync(exe) ? {executablePath: exe} : {});
  try{
    const pg = await b.newPage({viewport: {width: 390, height: 844}});
    await pg.addInitScript("localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');");
    await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await pg.waitForTimeout(1500);
    const r = await pg.evaluate(async()=>{
      const d = getCardDefs()['rodent-king'] || Object.values(getCardDefs()).find(x=> x.cost >= 2 && !x.test);
      const h = document.createElement('div'); h.id = 'uit'; h.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;display:flex;gap:20px;padding:20px';
      h.innerHTML = `<span class="cnp-rw-card" id="u-s">${cardTileHTML(d, {inPlay:true, size:'compact'})}</span><span id="u-w" style="width:110px;display:block">${cardTileHTML(d, {inPlay:true, size:'compact'})}</span><span id="u-f" style="width:120px;display:block">${cardTileHTML(d, {inPlay:true, size:'full'})}</span>`;
      document.body.appendChild(h); h.querySelector('#u-w .card-tile').style.setProperty('width', '110px', 'important'); await new Promise(r=> setTimeout(r, 600));
      const pips = t=>{ const i = t.querySelectorAll('.costbadge .pips i'); if(i.length < 2) return null; const a = i[0].getBoundingClientRect(), c = i[1].getBoundingClientRect(); return (a.right - c.left) / a.width; };
      const nmShown = t=>{ const e = t.querySelector('.nm'); return !!e && getComputedStyle(e).display !== 'none'; };
      const S = h.querySelector('#u-s .card-tile'), W = h.querySelector('#u-w .card-tile'), F = h.querySelector('#u-f .card-tile');
      const cb = t=>{ const e = t.querySelector('.costbadge'); return e ? parseFloat(getComputedStyle(e).paddingLeft) : 99; };
      const bd = t=>{ const a = t.querySelectorAll('.badges .abadge'); return a.length > 1 ? parseFloat(getComputedStyle(a[1]).marginLeft) : null; };
      const e = FX.E.AMB.clover.parts.find(p=> p.kind === 'emoji');
      return {sNm: nmShown(S), wNm: nmShown(W), fNm: nmShown(F), sOv: pips(S), wOv: pips(W), fOv: pips(F), sPad: cb(S), fPad: cb(F), sBd: bd(S), fBd: bd(F),
        meadowN: MAP_BIOMES.meadow.mover.n, meadowEmoji: MAP_BIOMES.meadow.mover.emoji, beeMax: Math.max(...e.s), beeIsBee: e.t === '🐝'};
    });
    ok(!r.sNm && !r.wNm, `a small card shows no name, at 64 px or forced 110 px (${r.sNm}, ${r.wNm})`);
    ok(r.sOv > .4 && r.wOv > .4, `the two Lumber pips overlap by about half (${r.sOv && r.sOv.toFixed(2)}, ${r.wOv && r.wOv.toFixed(2)})`);
    ok(r.sPad <= 3.5, `the small card's cost pill hugs its pips: padding ${r.sPad}px`);
    ok(r.sBd == null || r.sBd <= -3, `context pips overlap on a small card (margin ${r.sBd})`);
    ok(r.fNm, 'a Full card keeps its name');
    ok(r.fOv < r.sOv, `a Full card keeps its looser pips (${r.fOv && r.fOv.toFixed(2)} < ${r.sOv && r.sOv.toFixed(2)})`);
    ok(r.meadowN === 0 && r.meadowEmoji !== '🐝', 'the meadow biome (Tutorial, Map 0 movers) has no emoji bee mover');
    ok(r.beeIsBee && r.beeMax <= .035, `the Clovermead bees are the good ones, drawn at most .035 of the map height (${r.beeMax})`);
    const src = fs.readFileSync(path.join(ROOT, 'bramblewood-fx-e.js'), 'utf8');
    ok(!/opts\.critters \|\| \['🐝'/.test(src), 'the map-cleared critters no longer open with an emoji bee');
    // the map screens on Maps 0-2 hold no old emoji bee element
    const m = await pg.evaluate(async()=>{ const out = {}; for(const id of ['m1', 'mf', 'mq']){ playSubTab = 'conquest'; conquestSelectedMap = id; conquestSelectedNodeKey = null; switchTab('play'); await new Promise(r=> setTimeout(r, 2500));
      out[id] = [...document.querySelectorAll('.map-mover img, .map-mover')].filter(e=> (e.alt || e.textContent) === '🐝').length; } return out; });
    ok(Object.values(m).every(v=> v === 0), 'Maps 0-2 draw no old emoji bee on the map screen (' + JSON.stringify(m) + ')');
  } finally { await b.close(); srv.close(); }
  console.log(`ui1205: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('ui1205 crashed:', e && e.message); process.exit(1); });
