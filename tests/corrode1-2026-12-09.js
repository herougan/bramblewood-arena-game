#!/usr/bin/env node
// 2026-12-09 (package CORRODE1, owner 23:13: "1. Bounty is still a skill. Just that we might have to rethink it. Add it back. 2. Corrode: too similar
// to weak. Retire for now"). Static: Corrode is on no card (the test card aside), its three carriers have Weaken at the same levels and numbers, the
// Corrode row is retired and hidden, the Bounty row exists (hidden from "+ Add Skill"), its texts are in all 12 packs, the changelog entry.
// Engine: Acid (acidBolt) still applies Corrode (statusFx corrode, the target's Attack down) with no invariant error, and the test card's Corrode runs.
// Browser (admin on): the Codex's Skills chapter has Bounty (🏆, its line) and no Corrode; Corrode stays a status; Raccoon Bandit has one Bounty line;
// the editor makes no Bounty skill row; the road hero is not offered Corrode.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const H = require('./lib/harness.js');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
const app = rd('arena_app.js'), texts = rd('bramblewood-texts.js'), log = rd('docs/CHANGELOG.md'), cards = JSON.parse(rd('canonical/cards.json'));
const LANGS = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'];

// ---- static ----
ok(/## 2026-12-09 Package CORRODE1 - /.test(log), 'changelog entry');
const keysIn = c=>{ const ks = new Set(); const walk = o=>{ if(o && typeof o === 'object') Object.keys(o).forEach(k=>{ ks.add(k); walk(o[k]); }); }; walk({e: c.effects, s: c.levelSkills, b: c.levelBonus}); return ks; };
const carriers = cards.filter(c=> !c.test && keysIn(c).has('corrode')).map(c=> c.id);
// 2026-12-12 (SKMAP1-CARDS): SKNEW1 listed Corrode again with its own rule (its hits strip Armor for good, unlike Weaken; decision SKMAP1-1 a) and the owner's
// 0-40 plan features it on Ashen Spurn (Map 37, canonical/map-skills.json): its carriers are exactly that map's two (was: on no card, CORRODE1's retirement)
ok(carriers.slice().sort().join(',') === 'basalt-boar,grindstone-boar', 'Corrode is only on Ashen Spurn\'s two carriers (effects, levelSkills, levelBonus): ' + carriers.join(','));
ok(cards.some(c=> c.id === 'test-skill-corrode' && c.test && c.effects.corrode === 3), 'the test card keeps Corrode 3 (the engine path)');
const SP = require('../bramblewood-skillparams.js'), by = id=> SP.expandDef(cards.find(c=> c.id === id)); // Weaken is stored as its fused kind (daunt {v, lasts: 'lasting'}, ENG39)
{ const d = by('black-dragon'); ok(d.effects.weaken === 3 && !d.levelBonus['10'].skills && d.levelBonus['10'].health === 3, 'Black Dragon: Weaken 3, Level 10 +1 Health for the Corrode 4'); }
{ const d = by('glass-octopus'); ok(d.levelSkills['6'].weaken === 2 && d.levelBonus['7'].skills.weaken === 3, 'Glass Octopus: Weaken 2 from Level 6, 3 at Level 7'); }
// 2026-12-10 (RDTEST): the redesign (RD2, not an owner card) re-did the Scorpion around Venomous and dropped "the retired Corrode / Daunt line", the Weaken
// with it: Poison 1 (2 at Level 7), Pounce 2 from Level 7 (3 at Level 10); Corrode stays off it (the carriers check above and here)
{ const d = by('caustic-scorpion'); ok(!keysIn(d).has('corrode') && d.effects.poison === 1 && d.levelSkills['7'].pounce === 2 && d.levelBonus['7'].skills.poison === 2 && d.levelBonus['10'].skills.pounce === 3 && /2026-12-10 \(RD2, /.test(d.creatorNote), 'Scorpion (RD2): no Corrode; Poison 1 (2 at Level 7), Pounce 2 from Level 7 (3 at Level 10)'); }
['black-dragon', 'glass-octopus', 'caustic-scorpion'].forEach(id=> ok(/2026-12-09 \(CORRODE1, owner 23:13/.test(by(id).creatorNote), id + ' history note'));
{ const r = require('child_process').spawnSync('python3', ['tools/fold_skill_params_2026_11_07.py', '--check'], {cwd: ROOT, encoding: 'utf8'}); ok(!/caustic-scorpion|black-dragon|glass-octopus/.test(r.stdout || ''), 'the three cards carry the fused form (the fold tool has nothing to fold)'); }
ok(/\{key:'corrode', category:'passive', label:'Corrode'/.test(app) /* 2026-12-12 (SKNEW1, decision SKMAP1-1 a): Corrode is listed again with its own rule (strips Armor), so the row is no longer hidden or retired */, 'the Corrode row is listed again (SKNEW1; CORRODE1 retired it)');
ok(/\{key:'bounty', category:'passive', hidden:true, label:TX\('ui\.skn-bounty'\)/.test(app) && /bounty:'🏆'/.test(app), 'the Bounty row (hidden from "+ Add Skill") and its icon');
ok(!/skills:\[[^\]]*'corrode'/.test(app.slice(app.indexOf('const HERO_PEOPLES'), app.indexOf('function loadHero'))), 'no hero people offers Corrode');
const en = {}; ['ui.skn-bounty', 'ui.sk-bounty'].forEach(k=>{ const m = texts.match(new RegExp('"' + k.replace('.', '\\.') + '": "((?:[^"\\\\]|\\\\.)*)"')); ok(!!m, 'TX ' + k); if(m) en[k] = JSON.parse('"' + m[1] + '"'); });
LANGS.forEach(l=>{ const pk = JSON.parse(rd('lang/' + l + '.json')); Object.keys(en).forEach(k=> ok(pk[en[k]] && pk[en[k]] !== en[k] && (!/\{n\}/.test(en[k]) || /\{n\}/.test(pk[en[k]])), l + ' pack row ' + k)); });

// ---- engine: Acid and the test card's Corrode run. 2026-12-12 (SKNEW1, decision SKMAP1-1 a): Acid lands no Corrode now (it passes Armor, x2 to
// Structures) and Corrode strips Armor for good (armorShred {corrode}), so these checks read the new rules ----
{ const U = (id, effects, o)=> Object.assign({id, name:id, attack:1, health:400, wait:0, cost:0, effects}, o || {});
  const defs = Object.assign({}, H.loadCardDefs(), {'c1-acid': U('c1-acid', {acidBolt:2}, {attack:0}), 'c1-tgt': U('c1-tgt', {}, {attack:6, health:400}), 'c1-arm': U('c1-arm', {armor:4}, {attack:6, health:400})});
  let threw = null, res = null;
  try{ res = H.runBoard({defs, seed:7, rounds:4, hqHp:{A:300, B:300}, A:[{id:'c1-acid'}], B:[{id:'c1-tgt'}]}); }catch(e){ threw = e; }
  ok(!threw, 'Acid fight runs ' + (threw && threw.message));
  if(res){ const fx = res.events.filter(e=> e.type === 'statusFx' && e.kind === 'corrode' && e.attDefId === 'c1-acid');
    ok(!fx.length && res.events.some(e=> e.type === 'hit' && e.attDefId === 'c1-acid' && e.dmg === 2), 'Acid hits for 2 and lands no Corrode (SKNEW1) ' + fx.length);
    const t = H.boardCards(res.players[2]).find(c=> c.defId === 'c1-tgt'); ok(t && !(t.corrode > 0), 'the target carries no Corrode');
    ok(!res.invariantErrors.length, 'no invariant errors ' + res.invariantErrors.slice(0, 2).join('; ')); }
  let r2 = null; try{ r2 = H.runBoard({seed:9, rounds:3, hqHp:{A:300, B:300}, A:[{id:'test-skill-corrode'}], B:[{id:'c1-arm'}], defs}); }catch(e){ ok(false, 'test card fight runs ' + e.message); }
  if(r2) ok(r2.events.some(e=> e.type === 'statusFx' && e.kind === 'armorShred' && e.corrode && e.amount === 3), 'the test card\'s Corrode 3 strips 3 Armor (SKNEW1)'); }

// ---- browser ----
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css'};
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r));
  const b = await pw().chromium.launch({executablePath: process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'});
  const pg = await b.newPage({viewport: {width: 1366, height: 800}}), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 100)));
  await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1');");
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`); await pg.waitForFunction(()=> typeof switchTab === 'function' && typeof skillBookEntries === 'function', null, {timeout: 120000});
  const r = await pg.evaluate(async()=>{ adminModeEnabled = true; if(typeof ensureGroup === 'function') await ensureGroup('admin'); /* LOAD2: deriveSkillRows is in the editor's group */ const all = skillBookEntries(), sk = all.filter(e=> e.ch === 'sk' && !e.hint);
    const bo = sk.find(e=> e.key === 'bounty'), strip = s=> String(s).replace(/<[^>]*>/g, '');
    const lines = describeEffects(getCardDefs()['raccoon-bandit'], null, {terse: true}).map(strip).filter(l=> /Bounty/.test(l));
    const rows = deriveSkillRows({effects: {bounty: 2, nocturnal: true}}).map(x=> x.key);
    const sd = k=> SKILL_DEFS.find(s=> s.key === k) || {};
    return {bounty: bo ? {icon: bo.icon, name: bo.name, html: strip(bo.html)} : null, corrode: sk.some(e=> e.key === 'corrode'), status: all.some(e=> e.ch === 'st' && e.key === 'st-corrode'),
      choices: codexSkillChoices().map(c=> c.key), lines, rows, cor: {h: !!sd('corrode').hidden, r: !!sd('corrode').retired}, bou: {h: !!sd('bounty').hidden, r: !!sd('bounty').retired},
      reg: Registry.skills().filter(s=> !s.retired).map(s=> s.key).includes('corrode'), hero: HERO_PEOPLES.road.skills.slice()}; });
  ok(r.bounty && r.bounty.icon === '🏆' && r.bounty.name === 'Bounty', 'the Skills chapter lists Bounty with 🏆 ' + JSON.stringify(r.bounty));
  ok(r.bounty && r.bounty.html === 'When played, gain 1 Lumber. When it dies, the opponent gains 1 Lumber.', 'Bounty\'s Codex line ' + (r.bounty && r.bounty.html));
  ok(r.corrode && r.choices.includes('corrode') && r.choices.includes('bounty'), 'Corrode is in the Skills chapter and its filter again (SKNEW1); Bounty in the filter');
  ok(r.status, 'Corrode is still a status in the Codex');
  ok(r.lines.length === 1 && r.lines[0] === '🏆 Bounty 2 — When played, gain 2 Lumber. When it dies, the opponent gains 2 Lumber.', 'Raccoon Bandit: one Bounty line, as before ' + JSON.stringify(r.lines));
  ok(!r.rows.includes('bounty') && r.rows.includes('nocturnal'), 'the editor makes no Bounty skill row (the Reward box sets it) ' + r.rows.join(','));
  ok(!r.cor.h && !r.cor.r && r.bou.h && !r.bou.r && r.reg, 'SKILL_DEFS: Corrode listed (SKNEW1), Bounty hidden (not retired)');
  ok(!r.hero.includes('corrode') && r.hero.includes('weaken'), 'the road hero is offered Weaken, not Corrode');
  ok(!errs.length, 'no page errors ' + errs.join(';'));
  await b.close(); srv.close(); console.log(`corrode1: ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
})();
