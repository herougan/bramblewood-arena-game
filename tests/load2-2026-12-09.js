#!/usr/bin/env node
// 2026-12-09 (package LOAD2): whole screens a first visit never opens are deferred scripts (assets/js/grp-<name>.<hash>.js), loaded on first use by ensureGroup. Checks:
//   1. the boot app script holds none of the moved functions' bodies (only stubs that await ensureGroup); each group file holds them; the app names the files; check_build_pair knows them
//   2. cold boot over http fetches no group file and raises no page error
//   3. one entry point per group opens its screen after loading: the card editor (admin group, openCardEditor), the pack opening (pack group, openPackAnimation); the file is fetched once for two calls
//   4. the same from file:// (offline); Node tests get the groups appended to the app text (tests/lib/built-page.js)
'use strict';
const fs = require('fs'), path = require('path'), L = require('../tools/audit/lib');
const ROOT = L.ROOT, rd = f=> L.rawRead.call(fs, path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };
const js = fs.readdirSync(path.join(ROOT, 'assets/js')), one = re=> js.find(f=> re.test(f));
const appF = one(/^app\.[0-9a-f]+\.js$/), GROUPS = {admin: ['renderEditorInner', 'openSkirmishEditor', 'openRaidEditor', 'renderAdmin', 'readEditorFormIntoCard'], pack: ['openPackAnimation']};
const app = require('./lib/built-page.js').appText({raw: true}), cfg = JSON.parse(rd('tools/build/load_groups.json'));
for(const [g, names] of Object.entries(GROUPS)){
  const f = one(new RegExp('^grp-' + g + '\\.[0-9a-f]+\\.js$')); ok(!!f, g + ': group file exists');
  const body = f ? rd('assets/js/' + f) : '';
  ok(rd('index.html').includes('assets/js/' + f), g + ': the page names the group file');
  for(const nm of names){ ok(!new RegExp('function ' + nm + '\\([^)]*\\)\\{ *(?!return ensureGroup)').test(app.replace(/function [A-Za-z0-9_]+\(\)\{ return ensureGroup\([^)]*\)\.then\(\(\)=> [A-Za-z0-9_]+\.apply\(this, arguments\)\); \}/g, '')), g + ': ' + nm + ' has no body in the app script'); ok(new RegExp('function ' + nm + '\\(').test(body), g + ': ' + nm + ' is in the group file'); }
  ok(cfg.groups[g] && cfg.groups[g].length, g + ': listed in tools/build/load_groups.json');
}
ok(/function ensureGroup\(/.test(app) && /ensureGroup\("admin"\)/.test(app) && /ensureGroup\("pack"\)/.test(app), 'stubs await ensureGroup');
ok(/assets\/js\/\*\.js/.test(rd('tools/merge/check_build_pair.sh')), 'check_build_pair.sh checks every built script, the group files included');
ok(!/function renderEditorInner\(/.test(rd('index.html')), 'index.html holds no group body');
{ const built = require('./lib/built-page.js').readBuilt(); ok(/function renderEditorInner\(/.test(built) && /function openPackAnimation\(/.test(built), 'built-page.js puts the groups back for Node tests'); }
const PACK = "(()=>{ const d = getCardDefs(), id = Object.keys(d).find(i=> !d[i].token && d[i].rarity === 'epic'); openPackAnimation({id:'s', name:'T', icon:'x'}, [{results:[{id, isNew:true, seenNew:true}]}], {}); })()";
(async()=>{
  const S = await L.serve(), b = await L.launch();
  async function session(url, label){
    const ctx = await b.newContext({viewport: {width: 1000, height: 800}}), pg = await ctx.newPage(), reqs = [], errs = [];
    await pg.addInitScript(L.INIT); pg.on('pageerror', e=> errs.push(String(e).slice(0, 160))); pg.on('request', r=> reqs.push(r.url()));
    const grp = g=> reqs.filter(u=> new RegExp('/grp-' + g + '\\.[0-9a-f]+\\.js').test(u)).length;
    await pg.goto(url, {waitUntil: 'load'}); await pg.waitForFunction('typeof switchTab === "function"'); await pg.waitForTimeout(2500);
    ok(grp('admin') + grp('pack') === 0, label + ': cold boot fetches no group file'); ok(errs.length === 0, label + ': no page error at boot ' + errs.join('|'));
    ok(await pg.evaluate(()=> /ensureGroup/.test(String(openSkirmishEditor)) && /ensureGroup/.test(String(openPackAnimation))), label + ': the entry functions are stubs before the load');
    // admin group: the card editor
    await pg.evaluate(()=>{ const d = getCardDefs(); window.__id = Object.keys(d).find(i=> !d[i].token); openCardEditor(window.__id); });
    await pg.waitForSelector('#addSkill', {timeout: 15000}).catch(()=>{}); ok(await pg.$('#addSkill') !== null, label + ': openCardEditor shows the editor after loading');
    ok(grp('admin') === 1 && grp('pack') === 0, label + ': only the admin group was fetched (' + grp('admin') + ', pack ' + grp('pack') + ')');
    await pg.evaluate(()=>{ closeCardEditor(); openCardEditor(window.__id); }); await pg.waitForTimeout(800);
    ok(grp('admin') === 1, label + ': a second call does not fetch again'); ok(await pg.evaluate(()=> !/ensureGroup/.test(String(openSkirmishEditor)) && !/ensureGroup/.test(String(renderEditorInner))), label + ': the moved function is global now');
    // pack group
    await pg.evaluate(PACK); await pg.waitForSelector('#poStrip', {timeout: 15000}).catch(()=>{}); ok(await pg.$('#poStrip') !== null, label + ': openPackAnimation shows the pack after loading');
    ok(grp('pack') === 1, label + ': the pack group was fetched once (' + grp('pack') + ')'); ok(errs.length === 0, label + ': no page error ' + errs.join('|'));
    await ctx.close();
  }
  try{ await session('http://127.0.0.1:' + S.port + '/index.html', 'http'); await session('file://' + path.join(ROOT, 'index.html'), 'file'); }
  finally{ await b.close(); S.srv.close(); }
  console.log(fail ? 'FAIL ' + fail + '/' + n : 'ok ' + n + ' checks'); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('crashed: ' + e); process.exit(1); });
