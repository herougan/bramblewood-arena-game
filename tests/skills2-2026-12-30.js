#!/usr/bin/env node
// 2026-12-30 (package SKILLS2, owner 12-30 items 23, 24, C-5, C-6; docs/design/skills2-2026-12-30.md): the trigger and action pass.
//   1 old keys read by one table; no card carries one   2 On Strike knows the unit it hit   3 every N turns   4 Gain (itself) / Grant (others), one target rule
//   5 On Breakthrough, On Affliction, At Half Health   6 Inspire: the first hit only, no area hit   7 Flurry   8 what a player reads   9 prices
'use strict';
const fs = require('fs'), path = require('path'), H = require('./lib/harness.js'), SP = require('../bramblewood-skillparams.js'), SC = require('../tools/skill_costs.js');
const E = H.Engine, ROOT = H.ROOT, J = f=> JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name:id, attack:3, health:30, wait:0, cost:0, archetypes:['Misc'], effects: effects || {}}, o || {}), T = (...ts)=> ({triggers: ts});
const LIST = [
  U('wall', {}, {attack:0, health:500}), U('hit'), U('hit0', {}, {attack:0}),
  U('strike', T({on:'onAttack', do:'poison', amount:2, who:'enemy', sub:'subject'})), U('oldhit', T({on:'onHit', do:'poison', amount:2, who:'enemy', sub:'subject'})),
  U('eva', {evasive:true}, {attack:0, health:500}),
  U('t2', T({on:'perTurn', do:'gain', resource:'lumber', amount:1, every:2}), {attack:0}), U('t2old', T({on:'perTurn', do:'gainLumber', amount:1, turnOf:'self'}), {attack:0}), U('rs', T({on:'onRoundStart', do:'gainGold', amount:1}), {attack:0}),
  U('gain', T({on:'onSpawn', do:'shield', who:'self', amount:4}), {attack:0}), U('all', T({on:'onSpawn', do:'shield', who:'ally', sub:'all', amount:3}), {attack:0}), U('beside', T({on:'onSpawn', do:'shield', who:'ally', sub:'beside', amount:2}), {attack:0}),
  U('buffall', T({on:'onSpawn', do:'buff', who:'ally', sub:'all', amount:1, amount2:2}), {attack:0}), U('grantb', T({on:'onSpawn', do:'grant', who:'ally', sub:'beside', skill:'armor', armor:2}), {attack:0}), U('hardself', T({on:'onSpawn', do:'harden', who:'self', amount:2}), {attack:0}),
  U('brk', T({on:'onBramble', do:'gain', resource:'lumber', amount:1})), U('brkArrow', Object.assign({arrow:2}, T({on:'onBramble', do:'missile', amount:1, bramble:true})), {attack:0}), U('own', T({on:'onBramble', whose:'own', do:'shield', who:'self', amount:2}), {attack:0}),
  U('low', T({on:'onLow', do:'buff', who:'self', amount:3}), {attack:0, health:10}), U('low25', T({on:'onLow', at:25, do:'buff', who:'self', amount:3}), {attack:0, health:20}),
  U('aff', T({on:'onAfflict', do:'gain', resource:'lumber', amount:1}), {attack:0}), U('affBleed', T({on:'onAfflict', status:'bleed', do:'gain', resource:'stone', amount:1}), {attack:0}), U('venom', {poison:1}),
  U('twin', {twinStrike:true}), U('fork', {fork:true}), U('cleave', {sweep:1}), U('bow', {arrow:2, arrowCount:5}), U('statue', {arrow:{v:2, count:5, swings:'never'}}, {attack:4}), U('volley', {volley:2}),
  U('flurry', T({on:'onSpawn', do:'arrow', amount:2, times:5}), {attack:0}), U('flurryDmg', T({on:'onSpawn', do:'damage', amount:1, dmgType:'physical', who:'enemy', sub:'adjacent', times:3}), {attack:0}),
  U('volleyer', {volley:1}, {attack:0, health:500}), U('arch', {archer:3}, {attack:0, health:500}), U('wtick', T({on:'onRoundStart', do:'gain', resource:'lumber', amount:1, whileWaiting:true}, {on:'perTurn', do:'gain', resource:'stone', amount:1}), {attack:0, wait:5}),
  U('armored', {armor:1}, {attack:0, health:500}), U('disc', T({on:'onDiscard', do:'gain', resource:'stone', amount:2})),
];
const defs = Object.assign({}, H.loadCardDefs()); LIST.forEach(d=>{ defs[d.id] = d; });
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function mk(seed){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 5), {recordEvents:true, battleMode:'open'}); return {e, P:{1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}}; }
// a unit in a slot; the slots between it and the centre are filled with 0-Attack units first (a slot must touch the row)
const put = (e, P, pid, id, slot, ev)=>{ slot = slot || 0; for(let k = 0; k !== slot; k += Math.sign(slot)) if(!all(P[pid]).some(c=> c.slot === k)) e.debugSpawnCard(P, so, pid, 'hit0', k, {}, []);
  ['left', 'center', 'right'].forEach(k=>{ P[pid].row[k] = P[pid].row[k].filter(c=> !(c.slot === slot && c.defId === 'hit0')); }); // a filler gives way
  const had = new Set(all(P[pid]).map(c=> c.uid)); e.debugSpawnCard(P, so, pid, id, slot, {}, ev || []); return all(P[pid]).find(c=> c.defId === id && !had.has(c.uid)); };
const swing = (e, P, c)=>{ const ev = []; e.debugAttack(P, so, c.uid, {}, ev); return ev; };
const turns = new WeakMap(), round = (e, P, first)=>{ const ev = [], t = (turns.get(P) || 0) + 1; turns.set(P, t); e.roundStart(P, t, so, {}, ev); e.resolveCombat(P, so, {}, ev, first || 1); return ev; };

// ---- 1. one table of old keys
{ const old = [{on:'onRoundStart', do:'debuff', amount:1}, {on:'onHit', do:'poisonTick', who:'enemy', sub:'subject', amount:1}, {on:'onKillCreature', do:'buffHealth', amount:2}, {on:'onReady', do:'buffAll', amount:1}, {on:'onDeath', do:'exileSelf'}, {on:'onSpawn', do:'gainStone', amount:2}, {on:'onSpawn', do:'debuffAttack', target:'all', amount:1}, {on:'onSpawn', do:'grantShield', amount:1, adjacent:2, surrounding:3, allies:4}];
  const x = SP.expand({armor:1, triggers:old}).triggers;
  ok(JSON.stringify(x.map(t=> [t.on, t.do, t.who || '', t.sub || '', t.amount || 0, t.amount2 || 0])) === JSON.stringify([['perTurn', 'debuff', '', '', 1, 0], ['onAttack', 'pulse', 'enemy', 'subject', 1, 0], ['onKill', 'buff', 'self', '', 0, 2], ['onReady', 'buff', 'ally', 'all', 1, 0], ['onDeath', 'exile', 'self', '', 0, 0], ['onSpawn', 'gain', '', '', 2, 0], ['onSpawn', 'debuff', 'enemy', 'all', 1, 0], ['onSpawn', 'shield', 'self', '', 1, 0], ['onSpawn', 'shield', 'ally', 'beside', 2, 0], ['onSpawn', 'shield', 'ally', 'around', 3, 0], ['onSpawn', 'shield', 'ally', 'all', 4, 0]]), '1. every old key reads as its survivor: ' + JSON.stringify(x));
  const cards = J('canonical/cards.json'); let bad = []; const gone = new Set([...Object.keys(SP.ON_OLD), ...Object.keys(SP.DO_OLD)]);
  cards.forEach(c=> [c.effects, ...Object.values(c.levelSkills || {})].forEach(e=> ((e && e.triggers) || []).forEach(t=>{ if(gone.has(t.on) || gone.has(t.do) || t.turnOf !== undefined || !E.TRIGGER_KEYS.includes(t.on)) bad.push(c.id); })));
  ok(!bad.length, '1. no card in cards.json carries an old key: ' + bad.join(', '));
  ok([...gone].every(k=> !E.TRIGGER_KEYS.includes(k) && !E.ACTION_KEYS.includes(k)), '1. the engine lists none of them');
  const {e, P} = mk(); put(e, P, 1, 'rs'); const l0 = P[1].lumber; round(e, P); ok(P[1].lumber === l0 + 1, `1. an old On Round Start: gainGold card still pays (${P[1].lumber - l0})`);
  const d = mk(); const p = d.P[1], s0 = p.stone || 0; d.e.pitchCard(d.P, so, 1, {uid:9001, defId:'disc'}, {}, []);
  ok((p.stone || 0) - s0 === 2, `1. On Discard: Deliver pays (it read only the old gainX keys) (${(p.stone || 0) - s0})`); }
// ---- 2. On Strike
for(const id of ['strike', 'oldhit']){ const {e, P} = mk(); const a = put(e, P, 1, id), w = put(e, P, 2, 'wall'); swing(e, P, a); ok(w.poison === 2, `2. ${id}: the unit it hit gets 2 Poison (${w.poison})`); }
{ let miss = 0, wrong = 0; for(let s = 1; s <= 40; s++){ const {e, P} = mk(s); const a = put(e, P, 1, 'strike'), w = put(e, P, 2, 'eva'); const ev = swing(e, P, a); const m = ev.some(x=> x.type === 'evaded'); if(m){ miss++; if(w.poison) wrong++; } else if(w.poison !== 2) wrong++; } ok(miss > 5 && !wrong, `2. a dodged swing has no unit it hit (${miss} dodged, ${wrong} wrong)`); }
// ---- 3. every N turns, no whose turn
for(const id of ['t2', 't2old']){ const {e, P} = mk(); put(e, P, 1, id); const got = [1, 2, 1, 2].map(f=>{ const l = P[1].lumber; round(e, P, f); return P[1].lumber - l; }).join(''); ok(got === '1010', `3. ${id}: at once, then every 2nd turn, whoever strikes first (${got})`); }
// ---- 4. Gain is itself, Grant is others
{ const {e, P} = mk(); const a = put(e, P, 1, 'wall', -1), g = put(e, P, 1, 'gain', 0), far = put(e, P, 1, 'wall', 3); ok(g.shield === 4 && !a.shield && !far.shield, '4. Gain Shield 4: itself only');
  const b = put(e, P, 1, 'all', 1); ok(!b.shield && a.shield === 3 && far.shield === 3 && g.shield === 7, `4. Grant every ally Shield 3: not itself (${[b, a, far, g].map(c=> c.shield)})`); }
{ const {e, P} = mk(); const a = put(e, P, 1, 'wall', -1), far = put(e, P, 1, 'wall', 2), b = put(e, P, 1, 'beside', 0); ok(a.shield === 2 && !far.shield && !b.shield, `4. Grant each adjacent ally (${[a, far, b].map(c=> c.shield)})`); }
{ const {e, P} = mk(); const a = put(e, P, 1, 'wall', -1), b = put(e, P, 1, 'buffall', 0); ok(a.atk === 1 && a.maxHp === 502 && b.atk === 0, `4. Grant every ally +1/+2 (${a.atk}/${a.maxHp}, itself ${b.atk})`);
  const g = put(e, P, 1, 'grantb', 1); ok(b.eng27Granted && b.eng27Granted.armor === 2 && !a.eng27Granted && !g.eng27Granted, '4. Grant each adjacent ally Armor 2: a skill takes the same targets'); const h = put(e, P, 1, 'hardself', 4); ok(h.hardened === 2, '4. Gain Sturdy for 2 rounds'); }
// ---- 5. the new triggers
{ const {e, P} = mk(); const a = put(e, P, 1, 'brk'), l0 = P[1].lumber; swing(e, P, a); ok(P[1].lumber === l0 + 1, '5. On Breakthrough: the swing reached the bramble'); put(e, P, 2, 'wall'); const l1 = P[1].lumber; swing(e, P, a); ok(P[1].lumber === l1, '5. ... blocked: nothing'); }
{ const {e, P} = mk(); const a = put(e, P, 1, 'brkArrow'); const ev = swing(e, P, a); ok(ev.filter(x=> x.type === 'triggerFired' && x.hook === 'onBramble').length === 1, '5. a shot counts too, and its own missile at the bramble sets off no second'); }
{ const {e, P} = mk(); const o = put(e, P, 2, 'own', 0), a = put(e, P, 1, 'hit', 1); swing(e, P, a); ok(o.shield === 2, `5. On Bramble Struck (yours): Shield 2 (${o.shield})`); const b = put(e, P, 2, 'hit', -2), s0 = o.shield; swing(e, P, b); ok(o.shield === s0, '5. ... not when the enemy bramble is hurt'); }
{ const {e, P} = mk(); const c = put(e, P, 1, 'low'); put(e, P, 2, 'wall', 3); e.debugDamage(P, so, c.uid, 4, {}, []); round(e, P); ok(c.atk === 0, '5. At Half Health: 6 of 10 is not half'); e.debugDamage(P, so, c.uid, 2, {}, []); round(e, P); ok(c.atk === 3, `5. ... 4 of 10: once (${c.atk})`); c.hp = 9; round(e, P); c.hp = 3; round(e, P); ok(c.atk === 3, '5. ... once a fight'); }
{ const {e, P} = mk(); const c = put(e, P, 1, 'low25'); c.hp = 9; round(e, P); const a0 = c.atk; c.hp = 5; round(e, P); ok(a0 === 0 && c.atk === 3, `5. At 25% Health (${a0}, ${c.atk})`); }
{ const {e, P} = mk(); put(e, P, 1, 'aff', 3); put(e, P, 1, 'affBleed', 4); const v = put(e, P, 1, 'venom', 0), w = put(e, P, 2, 'wall', 0); round(e, P); const l0 = P[1].lumber, s0 = P[1].stone || 0; w.poison = 0; round(e, P); ok(P[1].lumber === l0 + 1 && (P[1].stone || 0) === s0, `5. On Affliction: a Poison on an enemy pays once, the Bleed one stays silent (${P[1].lumber - l0}, ${(P[1].stone || 0) - s0})`);
  v.hp = 0; w.poison = 0; w.bleed = 0; const e2 = mk(); }
{ const {e, P} = mk(); put(e, P, 1, 'aff', 3); const f = put(e, P, 1, 'wall', 2); round(e, P); const l0 = P[1].lumber; f.poison = 3; round(e, P); ok(P[1].lumber === l0, '5. ... an ally\'s status is not an enemy\'s'); }
// ---- 6. Inspire (C-5)
const insp = (id, k, foes)=>{ const {e, P} = mk(); const a = put(e, P, 1, id, 0); (foes || []).forEach(([f, s])=> put(e, P, 2, f, s)); a.inspTokens = k; a.inspired = k; const hq = P[2].hq.hp, ev = swing(e, P, a);
  return {dmg: hq - P[2].hq.hp, hits: ev.filter(x=> x.type === 'hit' || x.type === 'hitHQ').map(x=> x.dmg), left: a.inspTokens, spent: ev.filter(x=> x.kind === 'inspiredSpent')}; };
{ const t = insp('twin', 2), b = insp('bow', 2), f = insp('fork', 2, [['wall', -1], ['wall', 0], ['wall', 1]]), c = insp('cleave', 2, [['wall', -1], ['wall', 0], ['wall', 1]]), v = insp('volley', 2, [['wall', -1], ['wall', 0]]), s = insp('statue', 2);
  ok(t.hits.join() === '5,3' && t.left === 0 && t.spent.length === 1 && t.spent[0].amount === 2, `6. Twin Strike: the first swing only (${t.hits})`);
  ok(b.hits.join() === '5,2,2,2,2,2', `6. a swing, then five arrows: the swing only (${b.hits})`); ok(f.hits.filter(d=> d === 5).length === 1 && f.hits.filter(d=> d === 3).length === f.hits.length - 1 && f.hits.length > 1, `6. Fork: one prong only (${f.hits})`);
  ok(c.hits.filter(d=> d === 5).length === 1 && c.hits.filter(d=> d === 1).length === c.hits.length - 1 && c.hits.length > 1, `6. Cleave: the main hit, never its sides (${c.hits})`);
  ok(v.hits.join() === '5,2,2', `6. a swing, then a Volley (an area): the swing only (${v.hits})`); ok(s.hits.join() === '4,2,2,2,2', `6. the statue's Flurry: the first arrow (${s.hits})`); }
{ let kept = 0; for(let i = 1; i <= 30; i++){ const {e, P} = mk(i); const a = put(e, P, 1, 'hit'); put(e, P, 2, 'eva'); a.inspTokens = a.inspired = 2; const ev = swing(e, P, a); if(ev.some(x=> x.type === 'evaded') && a.inspTokens === 2) kept++; } ok(kept > 3, `6. a dodged swing keeps the tokens (${kept})`); }
// review, 2026-12-30: a Volley as a unit's last shot left the "area" mark on, so an Archer acting after it got nothing (its arrow read 3, not 6, every other round)
{ const got = []; const {e, P} = mk(); const v = put(e, P, 1, 'volleyer', 0), a = put(e, P, 1, 'arch', 1); put(e, P, 2, 'wall', 0); put(e, P, 2, 'wall', 1);
  for(let r = 0; r < 4; r++){ a.inspTokens = a.inspired = 3; const ev = round(e, P); got.push(ev.filter(x=> x.type === 'hit' && x.attUid === a.uid).map(x=> x.dmg).join('+')); } ok(got.join() === '6,6,6,6' && v.hp > 0, `6. an Archer after a Volley keeps its Inspiration, every round (${got})`); }
// ---- review: "also while Waiting" on Every Turn (an old On Round Start's), Carrion's old action
{ const {e, P} = mk(); put(e, P, 1, 'wtick'); const l0 = P[1].lumber, s0 = P[1].stone || 0; round(e, P); ok(P[1].lumber === l0 + 1 && (P[1].stone || 0) === s0, `3. "also while Waiting" goes off at Wait 5, its other line waits (${P[1].lumber - l0}, ${(P[1].stone || 0) - s0})`);
  ok(JSON.stringify(SP.expand({carrion:{do:{do:'buffHealth', amount:2}}})) === '{"carrion":true,"carrionDo":{"do":"buff","who":"self","amount2":2}}', '1. an old action inside Carrion {action} reads as its survivor'); }
// ---- 7. Flurry (C-6)
{ const {e, P} = mk(); const ev = []; put(e, P, 2, 'wall', 0); put(e, P, 1, 'flurry', 0, ev); ok(ev.filter(x=> x.type === 'hit').map(x=> x.dmg).join() === '2,2,2,2,2', '7. On Emerge: Flurry of Arrows 2 (x5) is five hits of 2: ' + ev.filter(x=> x.type === 'hit').map(x=> x.dmg)); ok(!ev.some(x=> x.type === 'triggerFired' && x.hook === 'onAttack'), '7. ... no swing, no On Strike'); }
{ const {e, P} = mk(); const w = put(e, P, 2, 'armored', 0), ev = []; put(e, P, 1, 'flurry', 0, ev); ok(500 - w.hp === 5, `7. Armor 1 meets every arrow (${500 - w.hp})`); }
{ const {e, P} = mk(); const w = put(e, P, 2, 'wall', 0); put(e, P, 1, 'flurryDmg', 0); ok(500 - w.hp === 3, `7. plain damage 1 (x3) (${500 - w.hp})`); }
{ const {e, P} = mk(); const s = put(e, P, 1, 'statue', 0), hq = P[2].hq.hp, ev = swing(e, P, s); ok(hq - P[2].hq.hp === 10 && !ev.some(x=> x.type === 'hitHQ' && !x.ranged), `7. the statue (Attack 4) never swings: five arrows of 2 (${hq - P[2].hq.hp})`); ok(JSON.stringify(SP.fuse({archer:2, arrowCount:5})) === '{"arrow":{"v":2,"swings":"never","count":5}}', '7. one arrow family'); }
// ---- 8. what a player reads
{ const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), {grab} = require('../tools/lib_bramble.js'), vm = require('vm');
  // the registry as the page builds it: the two tables and every push / patch on them
  const calls = re=>{ const out = []; let m; while((m = re.exec(app))){ let d = 0, k = app.indexOf('(', m.index), q = ''; for(; k < app.length; k++){ const c = app[k]; if(q){ if(c === '\\') k++; else if(c === q) q = ''; } else if(c === '/' && app[k + 1] === '/') k = app.indexOf('\n', k); else if(c === '/' && app[k + 1] === '*') k = app.indexOf('*/', k) + 1; else if("'\"`".includes(c)) q = c; else if(c === '(') d++; else if(c === ')' && --d === 0) break; } out.push(app.slice(m.index, k + 1) + ';'); } return out; };
  const src = ['GRANT_SUBS', 'GRANT_ACTS', 'whoOfAction', 'TRIGGER_DEFS', 'ACTION_DEFS', 'sk1Patch', 'FLURRY_ACTS_APP', 'TRIG_PARAMS', 'trigStatusName', 'triggerName', 'TRIGGER_ALWAYS_ON', 'eng50GrantText', 'triggerPreviewText'].map(grab)
    .concat(calls(/^(TRIGGER_DEFS|ACTION_DEFS)\.push\(/gm), calls(/^sk1Patch\(ACTION_DEFS/gm), calls(/^TRIGGER_ALWAYS_ON\.add\(/gm));
  const G = vm.runInNewContext(src.join('\n').replace(/^const (TRIG|ACTION|GRANT|FLURRY)/gm, 'var $1') + '\n({TRIGGER_DEFS, ACTION_DEFS, triggerPreviewText});', {TX: require('../bramblewood-texts.js').TX, PASSIVE_DEFS: [{key:'sturdy', label:'Sturdy', kind:'boolean'}], EN6_BRAMBLE_ACTS: [], dmgWord: t=> t + ' ', getCardDefs: ()=> ({}), console});
  const say = t=> G.triggerPreviewText(t);
  const want = [[{on:'onAttack', do:'gain', resource:'lumber', amount:1}, 'On Strike, deliver 1 lumber.'], [{on:'onAttack', do:'buff', who:'self', amount:2}, 'On Strike, gain +2 Attack.'], [{on:'onSpawn', do:'shield', who:'ally', sub:'all', amount:3}, 'On Emerge, grant every ally 3 Shield.'],
    [{on:'onSpawn', do:'shield', who:'ally', sub:'beside', amount:2}, 'On Emerge, grant each adjacent ally 2 Shield.'], [{on:'onReady', do:'buff', who:'ally', sub:'all', amount:1}, 'On Ready, grant every ally +1 Attack.'], [{on:'onReady', do:'arrow', amount:2, times:5}, 'On Ready, Flurry of Arrows 2 (x5).'],
    [{on:'perTurn', every:2, do:'drawCard', count:1}, 'Every 2 Turns (once Ready), draw 1 card.'], [{on:'onLow', do:'buff', who:'self', amount:3}, 'At Half Health, gain +3 Attack.'], [{on:'onLow', at:25, do:'drawCard', count:1}, 'At 25% Health, draw 1 card.'],
    [{on:'onBramble', whose:'own', do:'shield', who:'self', amount:2}, 'On Bramble Struck (once Ready), gain 2 Shield.'], [{on:'onAfflict', status:'poison', do:'heal', amount:2}, 'On Affliction (Poison) (once Ready),'], [{on:'onAttack', do:'poison', amount:2, who:'enemy', sub:'subject'}, 'On Strike, apply 2 poison to the unit it hit.']];
  want.forEach(([t, w])=> ok(say(t).startsWith(w), `8. "${w}" (${say(t)})`));
  const names = G.TRIGGER_DEFS.filter(t=> !t.retired).map(t=> t.label); ok(names.length === 24 && !names.some(x=> /On Hit|Round Start|On Attack|Column/.test(x)), `8. ${names.length} triggers to pick: ${names.join(', ')}`);
  ok(!G.ACTION_DEFS.some(a=> ['grantShield', 'buffAll', 'poisonTick'].includes(a.key)), '8. no doubled action in the registry');
  const TX = fs.readFileSync(path.join(ROOT, 'bramblewood-texts.js'), 'utf8'); ok(!/"[^"]*(on your turn,|each of your turns|opponent's turn)[^"]*"/i.test(TX.replace(/"ui\.(coop|raid)[^\n]*/g, '')), '8. no skill text sets your turn against theirs'); ok(!/On Hit/.test(TX), '8. "On Hit" is gone from the texts'); }
// ---- 9. prices
{ const K = SC.make(J('canonical/skill-costs.json')); ok(!J('canonical/cards.json').some(c=> K.cardS(c.effects || {}, c).missing.some(m=> /trigger|action/.test(m))), '9. every trigger and action on a card has a price');
  const a = K.cardS({arrow:2}).S; ok(Math.abs(K.cardS({arrow:2, arrowCount:5}).S - 5 * a) < 0.05, '9. Flurry of Arrows 2 (x5) costs Arrow 2, five times'); ok(['onBramble', 'onAfflict', 'onLow'].every(on=> !K.cardS(T({on, do:'drawCard', count:1})).missing.length), '9. the new triggers have a weight'); }
console.log(`skills2-2026-12-30: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
