#!/usr/bin/env node
// 2026-12-19 (package PIPS5, owner 03:01): active pips share ONE gold pill in order, glyphs sit centred, Swarm is greyed (never faded) with no ally of its kind,
// a count sits under the glyph at about half size, the Skirmish Leader label is a skill pip not a pill on the art.
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness.js'); const ROOT = H.ROOT;
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');";
(async()=>{
  ok(/PIPS5/.test(fs.readFileSync(path.join(ROOT, 'docs/CHANGELOG.md'), 'utf8')), 'CHANGELOG has the PIPS5 entry');
  ok(!/sklead-tag/.test(fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8').replace(/\/\/[^\n]*/g, '')), 'no Skirmish Leader pill is built');
  const http = require('http');
  const srv = await new Promise(res=>{ const s = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p); if(!f.startsWith(ROOT)){ r.writeHead(403); r.end(); return; }
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); }); s.listen(0, '127.0.0.1', ()=> res(s)); });
  const b = await pw().chromium.launch({executablePath: fs.existsSync(EXE) ? EXE : undefined}); const errs = [];
  for(const W of [390, 1366]){
    const pg = await b.newPage({viewport: {width: W, height: 800}});
    pg.on('pageerror', e=> errs.push(String(e)));
    await pg.route(/^https?:\/\/(?!127\.0\.0\.1)/, r=> r.abort());
    await pg.addInitScript(SKIP);
    await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html', {waitUntil: 'domcontentloaded', timeout: 180000});
    await pg.waitForFunction("typeof abilityBadges === 'function' && typeof makeSimEngine === 'function' && typeof getCardDefs === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(1000);
    // 2027-01-01 (TESTDEBT19): the pips' code is in the late files (app_late.json): wait for them before the stand-ins below, or a late read puts the real functions back over them
    await pg.evaluate(()=> window.bwLateAll && window.bwLateAll());
    const st = await pg.evaluate(()=>{ const o = {};
      const eng = makeSimEngine(getCardDefs(), mulberry32(5), {rules: {}}); const m = {engine: eng, players: {1: eng.newPlayer(1, {}), 2: eng.newPlayer(2, {})}, speedMult: 1, over: false}; matchState = m;
      m.players[1].deck = []; m.players[2].deck = [];
      window.hiddenSkillsOf = ()=> []; let swarm = 0; eng.swarmBonusOf = ()=> swarm;
      let cur = {uid: 7, defId: 'pond-trout', hp: 10, maxHp: 10, wait: 0}; window.currentCardByUidSafe = ()=> cur;
      const host = document.createElement('div'); host.className = 'board-card'; host.style.cssText = 'position:fixed;left:10px;top:10px;width:160px;z-index:99999'; document.body.appendChild(host);
      const show = (eff, live)=>{ host.innerHTML = '<div class="card-tile" style="position:relative;height:90px">' + abilityBadges({id: 'x', name: 'X', attack: 1, health: 5, wait: 0, cost: 1, effects: eff}, {live: Object.assign({uid: 7, pid: 1, wait: 0}, live || {})}) + '</div>'; return host; };
      // swarm alone, no ally: greyed at full opacity; with allies: lit inside the pill with the count under the glyph
      swarm = 0; let h = show({swarm: true}); let p = h.querySelector('[data-p2="swarm"]'); const cs = p && getComputedStyle(p);
      o.swarmGrey = !!p && p.classList.contains('p2-grey') && cs.filter.indexOf('grayscale') >= 0 && +cs.opacity === 1 && !h.querySelector('.badge-pill');
      swarm = 2; h = show({swarm: true}); p = h.querySelector('[data-p2="swarm"]'); o.swarmOn = !!(p && p.closest('.badge-pill') && !p.classList.contains('p2-grey') && +getComputedStyle(p).opacity === 1);
      if(p){ const g = p.querySelector('img, i, span, .emo') || p, ga = g.getBoundingClientRect(), pa = p.getBoundingClientRect(), af = getComputedStyle(p, '::after'); o.cnt = {n: p.dataset.p2n, below: parseFloat(af.fontSize), glyph: parseFloat(getComputedStyle(p).fontSize), pos: af.position, pillH: pa.height, gH: ga.height}; }
      // a group: Swarm + Diurnal (by day) + a plain pip, in order inside one pill; the plain one outside
      const pills = h.querySelectorAll('.badge-pill'); o.onePill = pills.length === 1;
      // centring: each glyph within its slot (a lone active pip in a pill)
      cur = {uid: 7, defId: 'pond-trout', hp: 10, maxHp: 10, wait: 0}; swarm = 3; h = show({swarm: true, evasive: true});
      const pill = h.querySelector('.badge-pill'); o.pillHasOnlyActive = !!pill && !pill.querySelector('.abadge .ab-evasive') && !!h.querySelector('.abadge .ab-evasive');
      if(pill){ const a = pill.querySelector('.abadge').getBoundingClientRect(), pr = pill.getBoundingClientRect(); o.cx = Math.abs((a.left + a.width / 2) - (pr.left + pr.width / 2)); o.cy = Math.abs((a.top + a.height / 2) - (pr.top + pr.height / 2)); }
      // skirmish leader: a pip, not a label
      cur = {uid: 7, defId: 'pond-trout', hp: 10, maxHp: 10, wait: 0, isLeader: true}; h = show({}, {pid: 2}); o.sklead = h.querySelectorAll('.ab-sklead').length; o.leaderTag = !!h.querySelector('.sklead-tag');
      // two lit pips (Swarm + Diurnal by day): in card order inside the one pill
      matchState.engine.zeitPhase = ()=> 'day'; swarm = 2; h = show({swarm: true, diurnal: true, evasive: true});
      { const pl = h.querySelector('.badge-pill'), ks = pl ? [...pl.querySelectorAll(':scope > .abadge')].map(a=>{ const e = a.querySelector('[data-p2],[data-sk]'); return e ? (e.dataset.p2 || e.dataset.sk) : '?'; }) : []; o.order = ks.join(','); o.orderOk = !!pl && ks.join(',') === 'diurnal,swarm' /* the strip's order: zeitgebers first (UIORDER1) */ && pl.querySelectorAll('.abadge').length === 2 && h.querySelectorAll('.badge-pill').length === 1; }
      // more than 4 pips: the lit ones stay in one fixed pill beside the cycling strip
      cur = {uid: 7, defId: 'pond-trout', hp: 10, maxHp: 10, wait: 0}; swarm = 2; h = show({swarm: true, evasive: true, thorns: 2, rabid: 2, shell: 2, coffee: 1});
      o.cyc = !!h.querySelector('.has-cycle') && h.querySelectorAll('.badge-pill').length === 1 && !h.querySelector('.badge-cycle .badge-pill') && !!h.querySelector('.badge-pill [data-p2="swarm"]');
      o.dl = [fullCardHTML('pond-trout', null, {sklead: true}).length, fullCardHTML('pond-trout', null, {}).length, (fullCardHTML('pond-trout', null, {sklead: true}).match(/Skirmish.{0,40}/) || [''])[0]].join('|'); const sk = /Skirmish (<[^>]*>)?Leader/; o.detail = sk.test(fullCardHTML('pond-trout', null, {sklead: true})) && !sk.test(fullCardHTML('pond-trout', null, {}));
      return o; });
    ok(st.swarmGrey, W + ': Swarm with no ally of its kind is greyed at full opacity, outside the pill ' + JSON.stringify(st));
    ok(st.swarmOn && st.onePill, W + ': Swarm with allies is lit inside one pill');
    ok(st.cnt && st.cnt.n === '2' && st.cnt.pos === 'absolute' /* BATTLE3 (owner 12-30 #14): inside the pill, which keeps its height */ && st.cnt.below > 0 && Math.abs(st.cnt.below / st.cnt.glyph - 0.5) < 0.12, W + ': the count sits low on the glyph at about half size ' + JSON.stringify(st.cnt));
    ok(st.pillHasOnlyActive, W + ': the active pip is in the pill, the inactive one outside');
    ok(st.cx != null && st.cx <= 1 && st.cy <= 1.5, W + ': the glyph is centred in its pill (' + st.cx + ', ' + st.cy + ')');
    ok(st.orderOk, W + ': two lit pips sit in one pill in order (' + st.order + ')');
    ok(st.cyc, W + ': past 4 pips the lit ones sit in one fixed pill beside the cycling strip');
    ok(st.detail, W + ': the Skirmish Leader line is in the hover / detail skills list ' + st.dl);
    ok(st.leaderTag === false, W + ': no Skirmish Leader pill on the card');
    await pg.close();
  }
  ok(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 2)));
  await b.close(); srv.close();
  console.log(fail ? `pips5: ${fail} FAILED of ${n}` : `pips5: all ${n} passed`); process.exit(fail ? 1 : 0);
})();
