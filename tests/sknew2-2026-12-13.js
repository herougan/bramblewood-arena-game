#!/usr/bin/env node
// Package SKNEW2 (2026-12-13, decision SKMAP2-1 a: the owner's Maps 0-40 table, docs/design/skmap2-2026-12-13.md on batch-1023e). Each rule does something
// on a seeded board:
//   1 Wet (its hits leave Wet: shock +1, fire dries it, Burn goes out)  2 Sweep (Cleave {form: wide}: every other enemy in the row)  3 Excavate (a Fossil
//   card from the deck, else a discard; the Fossil tag) and Unearth (MAPORDER1-E's rule, the mole rat's)  4 Counterattack (once a round, at the melee
//   attacker)  5 Blind N (sure; the old Blinding still rolls)  6 Fragile (Embrittle {when: hit})  7 Bludgeon, Immolation, Dry, Stampede, Recoil still act
//   8 the app (rows, texts in 12 packs, prices, delivery, counters) and, in a browser (admin), the Codex lists all thirteen under their names.
//   node tests/sknew2-2026-12-13.js
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const H = require('./lib/harness.js');
const E = H.Engine, ROOT = path.join(__dirname, '..'), SP = require('../bramblewood-skillparams.js');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name:id, attack:1, health:20, wait:0, cost:1, effects: effects || {}}, o || {});
const cards = JSON.parse(rd('canonical/cards.json'));
const defs = Object.assign({}, H.loadCardDefs(), {
  'k-wet': U('k-wet', {wet:true}, {attack:2}), 'k-tgt': U('k-tgt', {}, {attack:0, health:30}), 'k-shock': U('k-shock', {}, {attack:3, dmgType:'shock'}), 'k-fire': U('k-fire', {}, {attack:3, dmgType:'heat'}),
  'k-soakImm': U('k-soakImm', {immune:['status:soak']}, {attack:0, health:30}), 'k-burnt': U('k-burnt', {}, {attack:0, health:30}),
  'k-sw': U('k-sw', {sweepWide:1}, {attack:3}), 'k-sw2': U('k-sw2', SP.expand({sweep:{v:2, form:'wide'}}), {attack:3}), 'k-cl': U('k-cl', {sweep:1}, {attack:3}),
  'k-exc': U('k-exc', {excavate:1}, {attack:0}), 'k-exc2': U('k-exc2', {excavate:2}, {attack:0}), 'k-fos': U('k-fos', {}, {tags:['Fossil']}), 'k-fos2': U('k-fos2', {}, {tags:['fossil']}), 'k-plain': U('k-plain', {}),
  'k-ca': U('k-ca', {counterattack:true}, {attack:2, health:60}), 'k-twin': U('k-twin', {twinStrike:true}, {attack:1, health:60}), 'k-boom': U('k-boom', {boomerang:true}, {attack:1, health:60}),
  'k-bl': U('k-bl', {blind:1}, {attack:1}), 'k-bl2': U('k-bl2', {blind:2}, {attack:1}), 'k-blOld': U('k-blOld', {blind:{chance:0, duration:2}}, {attack:1}), 'k-keen': U('k-keen', {keenSense:true}, {attack:0, health:30}),
  'k-frag': U('k-frag', SP.expand({brittle:{v:2, when:'hit'}}), {attack:1}),
  'k-bludg': U('k-bludg', {bludgeon:true}, {attack:4}), 'k-armT': U('k-armT', {armor:1, thorns:1}, {attack:3, health:30}), 'k-imm': U('k-imm', {immolation:2}, {attack:0, health:30}),
  'k-dry': U('k-dry', {dry:true}, {attack:0, health:30}), 'k-stamp': U('k-stamp', {overwhelm:true}, {attack:8}), 'k-small': U('k-small', {}, {attack:0, health:2}), 'k-rec': U('k-rec', {recoil:1}, {attack:2, health:20}),
});
function mk(seed, rules){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 7), {recordEvents:true, battleMode:'open', rules: rules || {}});
  const P = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}; [1, 2].forEach(p=>{ P[p].hand = []; P[p].deck = []; P[p].lumber = 9; P[p].hq.hp = P[p].hq.maxHp = 400; }); return {e, P}; }
let huid = 80000; const give = (P, pid, id)=>{ const h = {uid: ++huid, defId: id}; P[pid].hand.push(h); return h.uid; };
const play = (e, P, pid, id, slot, ev)=>{ P[pid].playedThisTurn = false; return e.placeCard(P, so, pid, give(P, pid, id), slot == null ? 'left' : slot, {}, ev); };
const run = (A, B, nR, seed, rules)=> H.runBoard({defs, seed: seed || 3, rounds: nR || 1, hqHp:{A:400, B:400}, A, B, rules});
const fx = (ev, kind, att)=> ev.filter(x=> x.type === 'statusFx' && x.kind === kind && (!att || x.attDefId === att));
const hits = (ev, att)=> ev.filter(x=> x.type === 'hit' && x.attDefId === att);

// ================= 1. Wet =================
{ const r = run([{id:'k-wet'}], [{id:'k-tgt'}], 1), t = H.boardCards(r.players[2])[0], s = fx(r.events, 'en20Soak', 'k-wet');
  ok(t.water === 1 && s.length === 1 && s[0].wetSkill && s[0].targetUid === t.uid, '1. Wet: its hit leaves the target Wet (the soak event names the Wet unit)');
  const e2 = mk(3); const P = e2.P, ev = []; play(e2.e, P, 2, 'k-tgt', 'left', ev); play(e2.e, P, 1, 'k-shock', 'left', ev); const t2 = H.boardCards(P[2])[0];
  e2.e.resolveCombat(P, so, {}, ev, 1); const dry = hits(ev, 'k-shock').pop(); t2.water = 1; const ev2 = []; e2.e.resolveCombat(P, so, {}, ev2, 1); const wet = hits(ev2, 'k-shock').pop();
  ok(dry && wet && wet.dmg === dry.dmg + 1, `1. a Wet unit takes +1 from shock (${dry && dry.dmg} -> ${wet && wet.dmg})`);
  const e3 = mk(3); const ev3 = []; play(e3.e, e3.P, 2, 'k-tgt', 'left', ev3); play(e3.e, e3.P, 1, 'k-fire', 'left', ev3); const t3 = H.boardCards(e3.P[2])[0]; t3.water = 1;
  e3.e.resolveCombat(e3.P, so, {}, ev3, 1); ok(t3.water === 0 && !(t3.burn > 0) && hits(ev3, 'k-fire')[0].dmg === 3, '1. fire on a Wet unit dries it and lights no Burn; its damage lands in full (SKILLS3-7, not halved)');
  const e4 = mk(3); const ev4 = []; play(e4.e, e4.P, 2, 'k-burnt', 'left', ev4); play(e4.e, e4.P, 1, 'k-wet', 'left', ev4); const t4 = H.boardCards(e4.P[2])[0]; t4.burn = 3;
  e4.e.resolveCombat(e4.P, so, {}, ev4, 1); ok(t4.burn === 0 && t4.water === 1 && fx(ev4, 'en20Douse', 'k-wet').length === 1, '1. a Burning unit made Wet: its Burn goes out');
  const r5 = run([{id:'k-wet'}], [{id:'k-soakImm'}], 1); ok(!(H.boardCards(r5.players[2])[0].water > 0), '1. a unit Immune to Soak stays dry');
  ok(JSON.parse(rd('canonical/skill-delivery.json')).rides.wet === 'melee', '1. Wet rides every melee hit (skill-delivery rides)'); }
// ================= 2. Sweep =================
{ const B = [{id:'k-tgt'}, {id:'k-tgt', side:'left'}, {id:'k-tgt', side:'right'}, {id:'k-tgt', side:'right'}];
  const r = run([{id:'k-sw'}], B, 1), hp = H.boardCards(r.players[2]).map(c=> c.hp).sort((a, b)=> a - b), sw = r.events.filter(x=> x.type === 'hit' && x.sweepWide);
  ok(hp.join(',') === '27,29,29,29' && sw.length === 3 && sw.every(x=> x.quake && x.dmg === 1) && fx(r.events, 'sweepWide', 'k-sw').length === 1, `2. Sweep 1: the target takes the swing, each of the 3 others 1 (${hp})`);
  const rc = run([{id:'k-cl'}], B, 1), hc = H.boardCards(rc.players[2]).map(c=> c.hp).sort((a, b)=> a - b);
  ok(hc.join(',') === '27,29,29,30', `2. Cleave 1 is unchanged: only the two beside the target (${hc})`);
  const r2 = run([{id:'k-sw2'}], B, 1), h2 = H.boardCards(r2.players[2]).map(c=> c.hp).sort((a, b)=> a - b);
  ok(defs['k-sw2'].effects.sweepWide === 2 && h2.join(',') === '27,28,28,28', `2. Cleave {v: 2, form: wide} reads as Sweep 2 (${h2})`);
  const r3 = run([{id:'k-sw'}], [{id:'k-tgt'}], 1); ok(!fx(r3.events, 'sweepWide').length && !r3.events.some(x=> x.sweepWide), '2. no other enemy in the row: no sweep'); }
// ================= 3. Excavate, Unearth =================
{ { const {e, P} = mk(5); const ev = []; P[1].deck = ['k-plain', 'k-fos', 'k-plain']; play(e, P, 1, 'k-exc', 'left', ev);
    ok(P[1].hand.some(h=> h.defId === 'k-fos') && P[1].deck.join(',') === 'k-plain,k-plain' && fx(ev, 'excavate', 'k-exc')[0].from === 'deck' && ev.some(x=> x.type === 'draw' && x.excavate === 'deck'), '3. Excavate: the Fossil comes out of the deck into the hand'); }
  { const {e, P} = mk(5); const ev = []; P[1].deck = ['k-fos2', 'k-plain']; play(e, P, 1, 'k-exc', 'left', ev); ok(P[1].hand.some(h=> h.defId === 'k-fos2'), '3. the tag reads in any case ("fossil")'); }
  { const {e, P} = mk(5); const ev = []; P[1].deck = ['k-plain']; P[1].graveyard = [{defId:'k-tgt'}]; play(e, P, 1, 'k-exc', 'left', ev);
    ok(P[1].hand.some(h=> h.defId === 'k-tgt') && !P[1].graveyard.length && P[1].deck.length === 1 && fx(ev, 'excavate')[0].from === 'grave', '3. no Fossil in the deck: a card of the discard comes back to the hand'); }
  { const {e, P} = mk(5); const ev = []; play(e, P, 1, 'k-exc', 'left', ev); ok(fx(ev, 'excavate')[0].from === 'none' && !P[1].hand.length, '3. nothing to dig: nothing found'); }
  { const {e, P} = mk(5); const ev = []; P[1].deck = ['k-fos', 'k-fos']; play(e, P, 1, 'k-exc2', 'left', ev); ok(P[1].hand.filter(h=> h.defId === 'k-fos').length === 2, '3. Excavate 2: two digs'); }
  { const {e, P} = mk(5); const ev = []; P[1].deck = ['k-fos']; for(let i = 0; i < 5; i++) give(P, 1, 'k-plain'); const L0 = P[1].lumber;
    play(e, P, 1, 'k-exc', 'left', ev);
    ok(P[1].hand.length === 5 && !P[1].hand.some(h=> h.defId === 'k-fos') && P[1].graveyard.some(g=> g.defId === 'k-fos') && P[1].lumber === L0 - e.costOfCard('k-exc') + 1 && ev.some(x=> x.type === 'overdraw' && x.excavate === 'deck'), '3. a full hand: the dug Fossil is burnt for 1 Lumber'); }
  const mole = SP.expandDef(cards.find(c=> c.id === 'naked-mole-rat-digger'));
  ok(mole.effects.unearth === 2 && !mole.effects.excavate, '3. the Naked Mole-rat keeps its old rule, written out as Excavate {v: 2, kind: raise} = Unearth 2');
  { const {e, P} = mk(5); const ev = []; P[1].graveyard = [{defId:'k-tgt'}, {defId:'k-plain'}]; play(e, P, 1, 'naked-mole-rat-digger', 'left', ev);
    ok(ev.filter(x=> x.type === 'spawn' && x.kind === 'revive' && x.fossil).length === 2 && !ev.some(x=> x.type === 'statusFx' && x.kind === 'excavate'), '3. Unearth 2: two Fossils rise from the graveyard (MAPORDER1-E\'s rule, unchanged)'); }
  ok(JSON.stringify(SP.expand({excavate:{v:2, kind:'raise'}})) === '{"unearth":2}' && JSON.stringify(SP.fuse({unearth:2})) === '{"excavate":{"v":2,"kind":"raise"}}', '3. the kind round-trips'); }
// ================= 4. Counterattack =================
{ const r = run([{id:'k-twin'}], [{id:'k-ca'}], 2), c = r.events.filter(x=> x.type === 'hit' && x.counter);
  ok(hits(r.events, 'k-twin').length === 4 && c.length === 2 && c.every(x=> x.targetDefId === 'k-twin'), `4. Twin Strike swings twice a round: one counter a round, at the attacker (${c.length} in 2 rounds)`);
  const r2 = run([{id:'k-boom'}], [{id:'k-ca'}], 2); ok(hits(r2.events, 'k-boom').length >= 1 && !r2.events.some(x=> x.type === 'hit' && x.counter), '4. a ranged swing (Boomerang) is not countered');
  const r3 = run([{id:'k-tgt'}], [{id:'k-ca'}], 1); ok(!hits(r3.events, 'k-ca').length, '4. it still takes no swing of its own while an enemy faces it (SKN1)'); }
// ================= 5. Blind =================
{ let a = 0, o = 0; for(let s = 1; s <= 20; s++){ if(H.boardCards(run([{id:'k-bl'}], [{id:'k-tgt'}], 1, s).players[2])[0].blind > 0) a++; if(H.boardCards(run([{id:'k-blOld'}], [{id:'k-tgt'}], 1, s).players[2])[0].blind > 0) o++; }
  ok(a === 20 && o === 0, `5. Blind 1 lands every time (${a}/20); an old {chance: 0} Blinding never (${o}/20)`);
  ok(H.boardCards(run([{id:'k-bl2'}], [{id:'k-tgt'}], 1).players[2])[0].blind === 2, '5. Blind 2: 2 rounds');
  ok(!(H.boardCards(run([{id:'k-bl'}], [{id:'k-keen'}], 1).players[2])[0].blind > 0), '5. Keen Sense is never Blinded');
  ok(!SP.RETIRED.includes('blind') && JSON.stringify(SP.retire({blind: 1})) === '{"blind":1}', '5. Blind left the drop list (a card keeps it)'); }
// ================= 6. Fragile =================
{ const r = run([{id:'k-frag'}], [{id:'k-tgt'}], 1), t = H.boardCards(r.players[2])[0];
  ok(defs['k-frag'].effects.brittleHit === 2 && t.brittle >= 2 && fx(r.events, 'brittle', 'k-frag').length === 1, '6. Fragile (Embrittle {when: hit}): its hit leaves 2 Fragile'); }
// ================= 7. the listed rules that were there =================
{ const r = run([{id:'k-bludg'}], [{id:'k-armT'}], 1); ok(fx(r.events, 'bludgeon', 'k-bludg').length === 1, '7. Bludgeon: its hit breaks something');
  { const {e, P} = mk(5); const ev = []; play(e, P, 2, 'k-tgt', 'left', ev); play(e, P, 1, 'k-imm', 'left', ev); e.roundStart(P, 2, so, {}, ev);
    ok(ev.some(x=> x.type === 'fieldTick' && x.field === 'immolation' && x.srcDefId === 'k-imm'), '7. Immolation burns what is beside and facing it, each round start'); }
  const r3 = run([{id:'k-fire'}], [{id:'k-dry'}], 1), r3b = run([{id:'k-fire'}], [{id:'k-tgt'}], 1);
  ok(hits(r3.events, 'k-fire')[0].dmg < hits(r3b.events, 'k-fire')[0].dmg, '7. Dry: fire hurts it less (its Heat Resist)');
  const r4 = run([{id:'k-stamp'}], [{id:'k-small'}], 1); ok(r4.events.some(x=> x.type === 'overwhelmHQ' && x.attDefId === 'k-stamp'), '7. Stampede carries the rest into the bramble');
  const r5 = run([{id:'k-rec'}], [{id:'k-tgt'}], 1); ok(fx(r5.events, 'recoil', 'k-rec').length === 1, '7. Recoil hurts itself'); }
// ================= 8. the app =================
const LIST = ['wet', 'sweepWide', 'excavate', 'unearth', 'counterattack', 'blind', 'brittleHit', 'fragile', 'bludgeon', 'immolation', 'dry', 'overwhelm', 'recoil'];
const NAMES = {wet:'Wet', sweepWide:'Sweep', excavate:'Excavate', unearth:'Unearth', counterattack:'Counterattack', blind:'Blind', brittleHit:'Fragile', fragile:'Frail', bludgeon:'Bludgeon', immolation:'Immolation', dry:'Dry', overwhelm:'Stampede', recoil:'Recoil'};
{ const app = rd('arena_app.js'), texts = rd('bramblewood-texts.js'), costs = JSON.parse(rd('canonical/skill-costs.json')), D = JSON.parse(rd('canonical/skill-delivery.json')), C = JSON.parse(rd('canonical/skill-counters.json'));
  const SK = {}; costs.skills.forEach(s=> SK[s.id] = s);
  LIST.forEach(k=> ok(SK[k] && typeof SK[k].value === 'number', `8. skill-costs.json prices ${k}`));
  ['wet', 'sweepWide', 'unearth', 'excavate', 'counterattack', 'blind', 'brittleHit'].forEach(k=> ok(D.delivery[k] && (C.counters[k] || C.applies[k] || C.noCounter.includes(k)), `8. ${k}: a delivery and a counters row`));
  ok(SK.sweepWide.kindOf === 'sweep.form=wide' && SK.unearth.kindOf === 'excavate.kind=raise' && (SK.unearth.value === 2.5 || (SK.unearth.priceWas && SK.unearth.priceWas.value === 2.5 && /tools\/pipeline\/price\.js/.test(SK.unearth.priced || ''))) /* 2026-12-23 (SKMEASURE2): measured 2.5 -> 4.18 by the price tool; the old Excavate price is its priceWas */, '8. the kinds\' prices: Sweep (Cleave), Unearth keeps the old Excavate price until measured');
  ok(/function sknew2Vfx\(ev\)/.test(app) && /try\{ sknew2Vfx\(ev\); \}catch\(e\)\{\}/.test(app) && /const k = sknew2LogText\(ev, nm\)/.test(app), '8. the board looks and log lines are wired');
  ok(/'excavate', 'unearth' \/\* SKNEW2/.test(app) && /'counterattack' \/\* SKNEW2 \(2026-12-13\): it strikes back only while Ready/.test(app), '8. pips: Unearth on arrival, Counterattack Ready-only');
  ok(/sknew2Mine\(ev\) \? cardName\(ev\.drewDefId\)/.test(app) && /ui\.sknew2-log-excavate-foe/.test(app), '8. a foe\'s dug card stays hidden (float and log)');
  const LANGS = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'], packs = {}; LANGS.forEach(l=> packs[l] = JSON.parse(rd('lang/' + l + '.json')));
  const KEYS = ['ui.skn-wet', 'ui.sk-wet', 'ui.sk-wet-codex', 'ui.skn-sweep', 'ui.sk-sweep', 'ui.sk-sweep-codex', 'ui.skn-unearth', 'ui.sk-unearth', 'ui.sk-unearth-codex', 'ui.sk-excavate-1', 'ui.sk-excavate', 'ui.sk-excavate-codex',
    'ui.sk-counterattack', 'ui.skn-blind', 'ui.sk-blind-1', 'ui.sk-blind', 'ui.sk-blind-codex', 'ui.skn-fragile', 'ui.skn-frail', 'ui.sknew2-log-sweep', 'ui.sknew2-log-excavate', 'ui.sknew2-log-excavate-foe', 'ui.sknew2-log-excavate-none'];
  KEYS.forEach(k=>{ const m = texts.match(new RegExp('"' + k.replace(/[.]/g, '\\.') + '": "((?:[^"\\\\]|\\\\.)*)"')); ok(!!m, 'TX ' + k); if(!m) return; const en = JSON.parse('"' + m[1] + '"').replace(/^[^\w{(]+/u, '');
    LANGS.forEach(l=> ok(packs[l][en] && (packs[l][en] !== en || ['Sweep', 'Fragile'].includes(en)) && (en.match(/\{\w+\}/g) || []).filter(p=> p !== '{s}' /* SKTEXT1 (2026-12-24): an English plural {s} may be dropped (docs/guides/i18n.md) */).every(p=> packs[l][en].includes(p)), `8. ${l}: ${k}`)); });
  ok(/"ui\.sk-counterattack": "Once a round, hits back a melee attacker/.test(texts) && /"ui\.sk-excavate-1": "When played, draw a Fossil card/.test(texts), '8. Counterattack and Excavate read their new rules');
  ok(/## [^\n]*Package SKNEW2/.test(rd('docs/CHANGELOG.md')), '8. CHANGELOG entry'); }

// ================= 9. browser (admin): the Codex lists all thirteen under their names =================
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css'};
(async()=>{
  let b = null, srv = null;
  try{
    srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
    await new Promise(r=> srv.listen(0, r));
    b = await pw().chromium.launch({executablePath: process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'});
    const pg = await b.newPage({viewport: {width: 1366, height: 800}}), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 120)));
    await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1');");
    await pg.goto(`http://127.0.0.1:${srv.address().port}/`); await pg.waitForFunction(()=> typeof switchTab === 'function' && typeof skillBookEntries === 'function', null, {timeout: 120000});
    const r = await pg.evaluate(LIST=>{ adminModeEnabled = true; const sk = skillBookEntries().filter(e=> e.ch === 'sk' && !e.hint), strip = s=> String(s).replace(/<[^>]*>/g, '');
      const sd = k=> SKILL_DEFS.find(s=> s.key === k) || PASSIVE_DEFS.find(s=> s.key === k) || {};
      return {ent: LIST.map(k=>{ const e = sk.find(x=> x.key === k); return [k, e ? e.name.replace(/^[^\w]+/u, '') : null, e ? strip(e.html) : '']; }),
        retired: LIST.filter(k=> sd(k).retired || sd(k).hidden), blindKind: sd('blind').kind, choices: codexSkillChoices().map(c=> c.key),
        blindLine: skillText(sd('blind'), 2, {blind: 2}), excLine: skillText(sd('excavate'), 1, {excavate: 1})}; }, LIST);
    r.ent.forEach(([k, name, html])=> ok(name === NAMES[k] && html.length > 10, `9. Codex (admin) lists ${k} as ${NAMES[k]} (${name})`));
    ok(!r.retired.length, '9. none is retired or hidden ' + r.retired.join(','));
    ok(r.blindKind === 'number' && /Blind the target for 2 rounds/.test(r.blindLine), '9. the card editor: Blind takes N (rounds) ' + r.blindLine);
    ok(/draw a Fossil card from your deck/.test(r.excLine), '9. Excavate\'s line ' + r.excLine);
    ok(!errs.length, '9. no page errors ' + errs.join(';'));
  }catch(e){ ok(false, '9. browser part: ' + String(e).slice(0, 160)); }
  finally{ if(b) await b.close(); if(srv) srv.close(); }
  console.log(`sknew2: ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
})();
