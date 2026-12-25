#!/usr/bin/env node
// 2026-12-02 (package SKDESIGN1, owner 12-02 20:27: "design first, issue to skirmishes first, rebalance later - in a sense flavour first, before
// balance"): every built fight on Maps 0-40 (main and side maps; not the tutorial, the endless floors or reserved maps) gets a CPU deck chosen
// for flavour: the fight's name, the map's own animals, the run's focus skills (MAP_FOCUS_SKILLS) and its fields (canonical/map-fields.json).
// The design is docs/design/skdesign1-2026-12-02.json (per fight: theme, leaders, showcase, deck, mechanics); this tool checks it against the
// deck rules and writes it into the fight data. Deck sizes and fight levels are kept (balance comes later).
//   node tools/skdesign1_apply_2026_12_02.js check   every rule below, per fight and per map (exit 1 on a break)
//   node tools/skdesign1_apply_2026_12_02.js doc     writes docs/design/skdesign1-2026-12-02.md from the design
//   node tools/skdesign1_apply_2026_12_02.js apply   writes decks, leaders and showcases into arena_app.js (dated comments); rebuild after
// Rules (tests/skir1-2026-11-11.js's deck rules, the owner's leader and boss rules):
//   - size kept; 5-6 different cards a skirmish, 5-7 an elite or boss (fewer only when the pool or the size cannot hold more);
//   - every card from the fight's own pool (its map's list + SPECIAL, its own reward cards, its first-clear cards), within the road's rarity cap;
//     copies within min(4, the rarity's cap); K14 (cards not unique to the map 1 copy each, side maps 2, 6 in all; Map 0 exempt);
//     no Stone card before Map 21; first-clear cards and the content tests' copy floors kept; a challenge boon stays on;
//   - per map: a card in at most max(2, half the fights) besides the fights that keep it; two cards of a two-card family never share a fight;
//     the mix (cost / no cost, Wait / no Wait, Lumber makers, plain animals, a status card) as tests/skir1 counts it;
//   - leaders: none on Map 0-1 skirmishes; from Map 2 every skirmish names one leader that is not also in its deck (owner 12-01 22:43, SKLEAD1);
//     an elite or boss leads with its named unit, which also sits in its deck when it can be dealt (LEAD; the boss's copies take BOSSLVL1's
//     level step); a named unit out of play (on no list) leads from reserve only;
//   - the boss unit (the map's boss fight's leader) is in none of the map's other fights (owner 12-01 00:13).
'use strict';
require('./lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const L = require('./skir1/lib_fight_2026_11_11.js'), G = L.G, D = L.D, M = L.M;
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const DES_F = 'docs/design/skdesign1-2026-12-02.json', DOC_F = 'docs/design/skdesign1-2026-12-02.md', APP_F = 'arena_app.js';
const STAMP = '2026-12-02 (SKDESIGN1, owner 12-02 20:27 flavour first)';
const CMD = process.argv[2] || 'check';
const DES = J(DES_F), MF = J('canonical/map-fields.json').maps;
const OUT = new Set(['mtut', 'mtut12', 'mm', 'muc', 'mlb']);
const maps = G.CONQUEST_MAPS.filter(m => !m.reserved && !m.tower && !m.endless && !OUT.has(m.id) && G.mapNumberOf(m.id) != null && L.unlockOf(m) <= 40 && L.fightsOf(m).length);
const elite = n => G.LEADER_KINDS.includes(G.baseKind(n.kind || 'skirmish'));
const UT = {}; J('canonical/unit-themes.json').units.forEach(u => { UT[u.id] = u; }); const AT = {}; J('canonical/animal-tags.json').cards.forEach(t => { AT[t.id] = t; });
const family = id => (UT[id] || {}).animalGroup || (AT[id] || {}).group || (D[id] || {}).animal || id;
const name = id => (D[id] || {}).name || id;

// 0. the fights as they stand, then the design laid over the game's map data (so map-unique cards, K14 and the leaders read the new state)
const orig = {}, fights = [];
maps.forEach(m => L.fightsOf(m).forEach(n => { orig[n.key] = { deck: Object.assign({}, n.deck), leaders: (() => { try { return G.skirmishLeadersOf(n, m.id) || []; } catch (e) { return []; } })(), showcase: n.showcase || null }; fights.push({ m, n }); }));
const desOf = code => { for (const mm of Object.values(DES.maps || {})) if ((mm.fights || {})[code]) return mm.fights[code]; return null; };
fights.forEach(({ n }) => { const d = desOf(n.key); if (!d) return; n.deck = Object.assign({}, d.deck); n.leaders = (d.leaders || []).slice(); if (d.show) n.showcase = d.show; else delete n.showcase; });

function check() {
  const probs = [], warn = []; let designed = 0;
  const strictOf = {}, nowOf = {};
  fights.forEach(({ m, n }) => {
    const o = orig[n.key], clone = Object.assign({}, n, { deck: o.deck, leaders: [] }); delete clone.showcase;
    strictOf[n.key] = L.fight(m, clone); nowOf[n.key] = L.fight(m, n);
  });
  const byMap = {};
  fights.forEach(({ m, n }) => {
    const code = n.key, d = desOf(code), o = orig[code], s = strictOf[code], f = nowOf[code], no = G.mapNumberOf(m.id);
    (byMap[m.id] = byMap[m.id] || []).push({ m, n, f, d });
    if (!d) { probs.push(`${code}: not in the design`); return; }
    designed++;
    const deck = d.deck, ids = Object.keys(deck), sz = L.size(deck), lead = d.leaders || [], P = x => probs.push(`${code} (${m.id}): ${x}`);
    if (sz !== L.size(o.deck)) P(`size ${sz}, was ${L.size(o.deck)}`);
    const avail = s.pool.length, lo = Math.min(5, sz, avail, Object.keys(o.deck).length), hi = elite(n) ? Math.max(7, Math.min(Object.keys(o.deck).length, 8)) : 6;
    if (ids.length < lo || ids.length > hi) P(`${ids.length} different cards (${lo}-${hi})`);
    ids.forEach(id => {
      if (!D[id]) return P(`${id}: no such card`);
      if (!(deck[id] >= 1)) P(`${id} x${deck[id]}`);
      const ok = s.pool.includes(id) || (elite(n) && lead.includes(id));
      if (!ok || !f.pool.includes(id)) P(`${id} is not in the fight's pool`);
      if (deck[id] > f.cap(id)) P(`${id} x${deck[id]} over its cap ${f.cap(id)}`);
      if (f.unlock < 21 && M.stone(D[id])) P(`${id} costs or makes Stone before Map 21`);
    });
    s.keep.forEach((k, id) => { if ((deck[id] || 0) < k) P(`first-clear / kept card ${id} x${deck[id] || 0} (needs ${k})`); });
    const k14 = f.k14(deck); if (k14.length) P('K14: ' + k14.join('; '));
    const boonOff = (fx, d0) => fx.problems(d0).some(x => /challenge boon/.test(x)); // a boon the old deck already left off is reported, not required
    if (n.rules && n.rules.boon && boonOff(f, deck)) (boonOff(s, o.deck) || !L.maps().some(x => x.id === m.id) ? warn : probs).push(`${code} (${m.id}): the challenge boon ${n.rules.boon} is off${boonOff(s, o.deck) ? ' (it was off before too)' : ''}`);
    lead.forEach(id => { if (!D[id]) P(`leader ${id}: no such card`); else if (D[id].pool) P(`leader ${id} is a pool card`); });
    if (!elite(n) && no < 2) { if (lead.length) P('a Map 0-1 skirmish has no leader'); }
    else if (!elite(n)) { if (lead.length !== 1) P('a skirmish names one leader'); else if (deck[lead[0]]) P(`its leader ${lead[0]} also sits in its deck (SKLEAD1)`); }
    // an elite's or boss's named unit sits in its deck when it can be dealt; a card out of play (on no list: LISTFIX1) leads from reserve only
    else { if (!lead.length) P('an elite or boss names its leader'); lead.forEach(id => { const dealable = D[id] && !f.cutOut(id); if (dealable && !deck[id]) P(`its leader ${id} is not in its deck (LEAD / BOSSLVL1)`); if (!dealable && deck[id]) P(`its leader ${id} is out of play and cannot sit in its deck`); }); }
    if (d.show && !deck[d.show]) P(`its showcase ${d.show} is not in its deck`);
    if (!d.theme || !d.mech) P('theme and mechanics are written');
  });
  // per map
  const MIN = { cost1: 4, cost0: 3, wait1: 4, wait0: 3, lumber: 2, plain: 2, status: 2 }, inTest = new Set(L.maps().map(m => m.id));
  Object.entries(byMap).forEach(([mid, fl]) => {
    const m = fl[0].m, P = x => (inTest.has(mid) ? probs : warn).push(`${mid}: ${x}`);
    const ucap = L.ucapOf(m) + (((() => { try { return J('docs/balance/skir3/slack-2026-11-12.json').maps || {}; } catch (e) { return {}; } })()[mid] || {}).extra || 0), use = {};
    fl.forEach(x => Object.keys(x.n.deck).forEach(id => { if (!x.f.keep.has(id)) (use[id] = use[id] || []).push(x.n.key); }));
    Object.entries(use).filter(([, k]) => k.length > ucap).forEach(([id, k]) => P(`${id} in ${k.length} fights (${k.join(', ')}), at most ${ucap}`));
    const avail = [...new Set([].concat(...fl.map(x => strictOf[x.n.key].pool)))], shown = new Set([].concat(...fl.map(x => Object.keys(x.n.deck))));
    // the families count the pools as tests/skir1 reads them (the new state: an elite's leader card is in its pool)
    const fam = {}; [...new Set([].concat(...fl.map(x => x.f.pool)))].forEach(id => { fam[family(id)] = (fam[family(id)] || 0) + 1; });
    fl.forEach(x => { const by = {}; Object.keys(x.n.deck).filter(id => fam[family(id)] === 2).forEach(id => { (by[family(id)] = by[family(id)] || []).push(id); });
      Object.values(by).filter(p => p.length > 1 && !p.every(id => x.f.keep.has(id))).forEach(p => P(`${x.n.key}: two cards of a two-card family (${p.join(', ')})`)); });
    Object.keys(MIN).forEach(k => { const a = avail.filter(id => M.kinds(D[id])[k]).length, s = [...shown].filter(id => M.kinds(D[id])[k]).length; if (s < Math.min(MIN[k], a)) P(`its decks show ${s} ${k} card(s) (pools hold ${a}, minimum ${MIN[k]})`); });
    // the boss unit in no other fight of the map
    if (!m.sub) { const boss = fl.find(x => { try { return !!G.bosslvl1Boss(x.n); } catch (e) { return false; } });
      if (boss) { const units = G.bosslvl1Boss(boss.n).ids; fl.filter(x => x !== boss).forEach(x => units.forEach(u => { if (x.n.deck[u] || (x.n.leaders || []).includes(u)) P(`${x.n.key}: the boss unit ${u} (${boss.n.key}) appears here`); })); } }
  });
  probs.forEach(x => console.log('  x ' + x)); warn.forEach(x => console.log('  ~ ' + x + ' (Maps 21-40: reported, the test covers 0-20)'));
  console.log(`skdesign1 check: ${designed} of ${fights.length} fights designed, ${probs.length} problems, ${warn.length} notes`);
  return probs.length;
}

function doc() {
  const fieldsOf = (mid, key) => (((MF[mid] || {}).fights || {})[key] || {});
  const deckTxt = d => Object.entries(d).sort((a, b) => b[1] - a[1]).map(([id, k]) => `${name(id)} ×${k}`).join(', ');
  const out = [DES.intro.trim(), ''];
  maps.forEach(m => { const mm = DES.maps[m.id]; if (!mm) return;
    out.push(`## Map ${G.mapNumberOf(m.id)}${m.sub ? ' side map' : ''}: ${m.name} (${m.id})`, '', mm.note, '',
      '| Fight | Theme | Leader | Deck | Mechanics shown | Fields |', '|---|---|---|---|---|---|');
    L.fightsOf(m).forEach(n => { const d = mm.fights[n.key]; if (!d) return; const fx = fieldsOf(m.id, n.key);
      out.push(`| ${n.key} ${n.name || ''} | ${d.theme} | ${(d.leaders || []).map(name).join(' + ') || '(none)'} | ${deckTxt(d.deck)} | ${d.mech} | ${(fx.fields || []).join(' + ') || '(none)'}${fx.tuned ? ' (tuned: ' + fx.tuned.join(', ') + ')' : ''} |`); });
    out.push(''); });
  if (DES.outro) out.push(DES.outro.trim(), '');
  fs.writeFileSync(path.join(ROOT, DOC_F), out.join('\n'));
  console.log('wrote ' + DOC_F);
}

function apply() {
  let app = fs.readFileSync(path.join(ROOT, APP_F), 'utf8'); let done = 0;
  fights.forEach(({ m, n }) => { const d = desOf(n.key); if (!d) return;
    const re = new RegExp(`^(\\s*\\{ ?key:\\s*"${n.key.replace(/-/g, '\\-')}",.*)$`, 'm'), mm = app.match(re); if (!mm) throw new Error('no line for ' + n.key);
    const o = orig[n.key]; let line = mm[1];
    const sameDeck = L.keyOf(o.deck) === L.keyOf(d.deck), was = [];
    if (!sameDeck) was.push(`deck (was ${JSON.stringify(o.deck)})`);
    if (JSON.stringify(o.leaders) !== JSON.stringify(d.leaders || [])) was.push(`leader ${(d.leaders || []).join(' + ') || 'none'} (was ${o.leaders.join(' + ') || 'none'})`);
    if ((o.showcase || null) !== (d.show || null)) was.push(`showcase ${d.show || 'none'} (was ${o.showcase || 'none'})`);
    if (!was.length) return;
    line = line.replace(/deck:\{[^}]*\}/, 'deck:' + JSON.stringify(d.deck) + ` /* ${STAMP}: ${d.theme.replace(/\*\//g, '')}; shows ${d.mech.replace(/\*\//g, '')}; ${was.join('; ')} */`);
    // leaders: an explicit list (Map 2+ skirmishes, every elite and boss), none on a Map 0-1 skirmish
    const L1 = (d.leaders || []).length ? `leaders:${JSON.stringify(d.leaders)}` : '';
    if (/leaders:\[[^\]]*\],?\s*/.test(line)) line = line.replace(/leaders:\[[^\]]*\](,?\s*)/, L1 ? L1 + '$1' : '');
    else if (L1) line = line.replace(/(\s)deck:\{/, `$1${L1}, deck:{`);
    // showcase: the fight's signature card (in its deck), the card its map panel shows
    // (eight lines carry the key twice or three times from earlier tools; the last one wins in JS, so every copy is set)
    if (/showcase:"[^"]*"/.test(line)) line = d.show ? line.replace(/showcase:"[^"]*"/g, `showcase:"${d.show}"`) : line.replace(/showcase:"[^"]*"(\s*\/\*[^*]*\*\/)?,?\s*/g, '');
    else if (d.show) line = line.replace(/(\s)deck:\{/, `$1showcase:"${d.show}", deck:{`);
    app = app.replace(mm[1], line); done++; });
  fs.writeFileSync(path.join(ROOT, APP_F), app);
  console.log(`skdesign1 apply: ${done} fights written into ${APP_F}`);
}

if (CMD === 'check') process.exit(check() ? 1 : 0);
else if (CMD === 'doc') doc();
else if (CMD === 'apply') { if (check()) { console.log('fix the design first'); process.exit(1); } apply(); }
else { console.log('usage: check | doc | apply'); process.exit(2); }
