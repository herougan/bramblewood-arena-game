#!/usr/bin/env node
// 2026-12-31 (VILLAGE2): the village in the built game, at a point of the road. Also the seed the test uses (exported).
//   bash tools/pipeline/locked.sh --class test node docs/design/village2/shoot.js [--out dir] [--only regex] [--sizes 390x844,1366x768] [--lang de] [--dpr 2] [--dark]
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../../..');
const pw = ()=>{ for(const p of ['playwright', '/opt/npm-tools/node_modules/playwright']) try{ return require(p); }catch(e){} throw new Error('no playwright'); };
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
// before the page: past the tutorial, the splash seen, a fixed hour
const INIT = o=> `if(!localStorage.getItem('bw_vl_seeded')){ localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); localStorage.setItem('bramblewood_map_revealed_v1','["*"]'); localStorage.setItem('bramblewood_lang_v1', ${JSON.stringify(o.lang || 'en')}); } sessionStorage.setItem('bramblewood_seen_splash','1'); sessionStorage.setItem('bw_signin_later','1'); Date.prototype.getHours = ()=> ${o.hour == null ? 12 : o.hour};`;
// in the page: Maps 0 to n-1 won (n = 0: \`wins\` fights of Map 0), everything they open opened, but \`shut\`
const SEED = o=>{ const mains = mainConquestMaps(), p = loadConquestProgress(), done = (m, x)=>{ const id = conquestNodeId(m.id, x.key); if(!p.completed.includes(id)) p.completed.push(id); };
  mains.slice(0, o.map).forEach(m=> m.nodes.forEach(x=> done(m, x))); mains[0].nodes.filter(x=> x.kind !== 'tutorial').slice(0, o.wins || 0).forEach(x=> done(mains[0], x)); saveConquestProgress(p);
  const u = {unlocked: {}, sched1012: 1, pack1012: 1}; FEATURE_SPOTS.forEach(sp=>{ if(spotAvailable(sp, p) && !(o.shut || []).includes(sp.key)) u.unlocked[sp.key] = true; }); saveUnlocks(u);
  const f = loadDialogueFlags(); FEATURE_SPOTS.forEach(sp=>{ if(u.unlocked[sp.key]) f['seen:' + sp.dialogue] = 1; }); ['rel2_murgle_told', 'raidgate_note'].forEach(k=>{ f[k] = 1; });
  // what the village has shown already: everything, but `news` (camp, market2, forge, age1 ...); fresh: it was never open
  Object.keys(f).filter(k=> k.startsWith('vl:')).forEach(k=>{ delete f[k]; }); // this page may have drawn the village already
  if(!o.fresh){ const G = {camp: 'nest', market: 'shop3', notice: 'questboard', library: 'mapcodex', arena: 'gauntlet'}, P = {camp: 'deck', market: 'shop', notice: 'quests', library: 'codex', arena: 'arena', tavern: 'tavern'}; ['on', 'forge', 'age1', 'age2', 'age3', 'age4', 'tavern2', ...Object.keys(P).filter(k=> u.unlocked[P[k]]), ...Object.keys(G).filter(k=> u.unlocked[G[k]]).map(k=> k + '2')].forEach(k=>{ if(!(o.news || []).includes(k)) f['vl:' + k] = 1; }); }
  localStorage.setItem(DIALOGUE_FLAGS_KEY, JSON.stringify(f)); localStorage.setItem('bw_vl_seeded', '1');
  if(o.egg) localStorage.setItem(NEST_KEY, JSON.stringify({eggs: [{species: 'bear', hatchAt: 1}], built: 1})); if(o.menu) localStorage.setItem('bramblewood_main_menu', o.menu); };
async function open(b, o, w, h, more = {}){ // the seed is made in one page and put into a fresh one before it loads: the first page's own late saves cannot write over it
  // hold: the late files never arrive; over http as in a real visit (from a file address the page reads them in line)
  const S = o.hold ? await require(path.join(ROOT, 'tools/audit/lib')).serve() : null, url = S ? `http://127.0.0.1:${S.port}/index.html` : 'file://' + path.join(o.root || ROOT, 'index.html'), page = async (init, hold)=>{ const ctx = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: o.dpr || (w < 700 ? 2 : 1), ...more}); await ctx.route('**/*', r=> /^(file|data|blob|http:\/\/127)/.test(r.request().url()) ? r.continue() : r.abort()); if(hold) await ctx.route(/assets\/js\/(late-|appl)/, r=>{ if(r.request().resourceType() !== 'script') r.continue(); });
    const pg = await ctx.newPage(); pg.errs = []; pg.on('pageerror', e=> pg.errs.push(String(e))); await pg.addInitScript(init); await pg.goto(url, {waitUntil: 'domcontentloaded', timeout: 90000});
    await pg.waitForFunction("typeof switchTab === 'function' && typeof FEATURE_SPOTS !== 'undefined' && !!document.getElementById('nav3Tabs')", null, {timeout: 90000}); return {pg, ctx}; };
  const one = await page(INIT(o)); await one.pg.evaluate(SEED, o); const save = await one.pg.evaluate(()=> JSON.stringify(Object.entries(localStorage))); await one.ctx.close();
  return page(`if(!localStorage.getItem('bw_vl_seeded')) for(const [k, v] of ${save}) localStorage.setItem(k, v);` + INIT(o) + (o.loud ? '' : QUIET), o.hold); }
// this save skipped the packs, levels and badges its fights would have paid: what would pay them now does nothing, and no toast lies over a picture
const QUIET = "{ const t = setInterval(()=>{ for(const f of ['freePacksPayOwed', 'mapsk3PayOwed', 'checkXpMilestones', 'pl2MapViewed', 'pzHome', 'pz5PayOwed']) if(typeof window[f] === 'function' && !window[f].off) (window[f] = ()=>{}).off = 1; }, 4); setTimeout(()=> clearInterval(t), 20000); addEventListener('DOMContentLoaded', ()=>{ const s = document.createElement('style'); s.textContent = '#toastHost, .toast-host, .fxv-dp-achv, .fxf-trh{display:none !important}'; document.head.appendChild(s); }); }";
const STATES = {new: {map: 0}, map5: {map: 5}, map12: {map: 12, egg: 1}, map31: {map: 31}, night: {map: 31, hour: 22, egg: 1}, won: {map: 4, shut: ['shop', 'quests']}, map9: {map: 9}, map21: {map: 21}};
module.exports = {pw, EXE, open, STATES};
if(require.main === module) (async()=>{
  const a = process.argv.slice(2), opt = (k, d)=>{ const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; }, out = path.resolve(opt('--out', '/tmp/v2shots')), only = new RegExp(opt('--only', '.')), lang = opt('--lang', 'en'); fs.mkdirSync(out, {recursive: true});
  const b = await pw().chromium.launch({executablePath: EXE});
  for(const [name, o] of Object.entries(STATES)){ if(!only.test(name)) continue;
    for(const sz of opt('--sizes', '390x844,1366x768').split(',')){ const [w, h] = sz.split('x').map(Number), {pg, ctx} = await open(b, {...o, lang, dpr: +opt('--dpr', 0) || undefined}, w, h, a.includes('--dark') ? {colorScheme: 'dark'} : {});
      await pg.waitForFunction("!!document.querySelector('.vl-world.is-in')", null, {timeout: 20000}).catch(()=> console.log('  no scene')); await pg.waitForTimeout(+opt('--wait', 1200)); if(opt('--js')) { await pg.evaluate(opt('--js')); await pg.waitForTimeout(700); }
      const f = `${out}/${opt('--name', name)}-${w}${lang === 'en' ? '' : '-' + lang}.png`; await pg.screenshot({path: f}); console.log(f, pg.errs.slice(0, 3).join(' | ')); await ctx.close(); } }
  await b.close(); })();
