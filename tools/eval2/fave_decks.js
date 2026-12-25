#!/usr/bin/env node
// 2026-12-18 (package EVAL2, owner 12-18 11:32: "Players DONT make optimised decks. They make decks they like to play with"): the Fave set,
// K = 8 decks a map built the way a player who plays for fun builds, no optimiser, no win-rate search (decision EVAL2-1; the rule in words:
// docs/evaluation-protocol.md section 2), and the field bite (EVAL2-3).
//   node tools/eval2/fave_decks.js build [--maps 0-40]    -> docs/balance/eval2/fave-decks.json (8 walks, about a minute)
//   node tools/eval2/fave_decks.js check                  every deck legal for its player, 20 cards, the leader out of the deck (exit 1 on a problem)
//   node tools/skirmish_pass.js measure 400 --ref=fave [--bite] ...   plays the set (measureFight), one row a fight
// THE RULE. Deck k (1..8) is player bal24-k's collection arriving at the map (tools/opt/ref5_prog.js walk, BAL24's players), cards they may
// deck (their own side's faction cards too since GUESTDECK4, 2026-12-25: the PG walk's Map 0 holds 14 other cards), each up to min(copies held, the rarity's copy cap). Its theme kind: tribe, keyword, biome, showy, then
// again. A theme qualifies with 10+ playable copies; each player has a fixed seeded liking for every theme (hash of player and theme) and
// takes the qualifying theme of its kind it likes most that no earlier deck of the map took (none qualifies: the one with most copies).
// Showy: the player's rarest card no earlier deck of the map shows (ties by liking) plus friends, the cards sharing a tribe with it. Fill: the theme's cards newest first
// (the map the player first held it, latest first), then most copies, each at all its playable copies, to 20; short of 20, the newest
// off-theme cards the same way. Leader: the best card that may lead among the theme's (ref5_prog chooseLeader; a showy card that may lead
// leads), else among all; kept out of the deck. Cards play at the Map reference's level (simulateReferenceFight with a deck).
// FIELD BITE. A counter group is a field a card can be built against (GROUPS: who the engine spares or resists, read from the card data) or a
// selfish boon (on for a side whose deck is half on its theme). Each deck's prepared variant raises its counter copies to half the deck (10)
// with the counter cards the player holds, newest first, dropping the lowest-scored other copies; the off variant plays the fight with that
// group's rules taken out. Bite = off - as built (decks under half); counterplay = (prepared - as built) - (prepared off - off).
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'docs', 'balance', 'eval2', 'fave-decks.json');
const K = 8, HALF = 10, SIZE = 20, KINDS = ['tribe', 'keyword', 'biome', 'showy'];
const KEYWORDS = ['flying', 'tide', 'poison', 'nocturnal', 'diurnal', 'pounce', 'arrow', 'guardian', 'armor', 'thorns', 'ambush', 'bleed', 'swarm',
  'stealth', 'evasive', 'pierce', 'regen', 'speed', 'sweep', 'keenSense', 'mountainClimber', 'dry', 'pack', 'twinStrike', 'blast', 'daunt', 'foraging', 'inspiring'];
const GENERIC = new Set(['Structure', 'Leader', 'Mammal']);
const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const tot = d => Object.values(d).reduce((t, k) => t + k, 0);
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// ---------------------------------------------------------------- counter groups (EVAL2-3)
const E = require(path.join(ROOT, 'bramblewood-engine.js'));
const res = (d, t) => [...(d.resist || []), ...((d.effects || {}).resist || []), ...((d.effects || {}).immune || [])].includes(t);
const fx = (d, k) => !!(d.effects || {})[k], struct = d => (d.archetypes || []).includes('Structure');
const GROUPS = {
  heat: { keys: ['heatLevel', 'eruption', 'ashyAfterEruption', 'wildfire', 'lavaSpout', 'volcano', 'lavaTideChance', 'petrifyChance', 'eruptionChance'], fields: ['heatwave'], ok: d => res(d, 'heat') || res(d, 'fire') || fx(d, 'dry') },
  fumes: { keys: ['sulphurFumes'], ok: d => res(d, 'heat') || res(d, 'fire') || fx(d, 'dry') || fx(d, 'flying') },
  cold: { keys: ['desertChill', 'hail', 'icefall', 'freezing', 'frostCount', 'frostWait', 'frostbite', 'frostResist'], fields: ['frozen'], ok: d => res(d, 'cold') || fx(d, 'mountainClimber') },
  poison: { keys: ['sporeCloud', 'swampFever', 'funkySpores'], ok: d => res(d, 'poison') || struct(d) || fx(d, 'immunity') },
  dark: { keys: ['dark'], ok: d => fx(d, 'darksight') || fx(d, 'nocturnal') || fx(d, 'keenSense') || fx(d, 'sonar') },
  ash: { keys: ['ashy'], ok: d => fx(d, 'darksight') || fx(d, 'keenSense') || fx(d, 'sonar') },
  falls: { keys: ['landslide', 'timberfall', 'stalactites'], ok: d => fx(d, 'flying') || fx(d, 'mountainClimber') },
  roots: { keys: ['tangledRoots', 'graspingBriars'], ok: d => fx(d, 'flying') || struct(d) },
  haunt: { keys: ['haunted'], ok: d => fx(d, 'ghost') || fx(d, 'atheist') },
  sand: { keys: ['sandstorm', 'glassStorm'], ok: d => fx(d, 'dry') || fx(d, 'keenSense') || fx(d, 'sonar') || fx(d, 'trueStrike') },
  depths: { keys: ['crushingDepths'], ok: d => fx(d, 'tide') || fx(d, 'swimmer') || fx(d, 'supremeTide') },
};
Object.keys(E.SELFISH_BOONS).forEach(b => { GROUPS['boon:' + b] = { boon: b, ok: d => E.selfishBoonThemeOf(d, E.SELFISH_BOONS[b]) }; });
const on = v => v != null && v !== false && v !== 'off' && v !== 0;
function groupsIn(rules) { return Object.keys(GROUPS).filter(g => { const G = GROUPS[g]; return G.boon ? rules.boon === G.boon : G.keys.some(k => on(rules[k])) || (G.fields || []).includes(rules.field); }); }
function strip(rules, g) { const r = Object.assign({}, rules), G = GROUPS[g]; if (G.boon) delete r.boon; else { G.keys.forEach(k => { delete r[k]; }); if ((G.fields || []).includes(r.field)) delete r.field; } return r; }

// ---------------------------------------------------------------- build
function build() {
  const O = require('../opt/deckopt.js'), R5 = require('../opt/ref5_prog.js'), B = require('../lib_bramble.js'), G = B.G;
  const gm = O.loadGame(ROOT), g5 = R5.game(), D = gm.D, bands = g5.P.RARITY_TIER_BANDS;
  const T = new Function(B.grab('TERRAIN_BIOMES') + '\n' + B.grab('GEO_TYPE_ARCHETYPES') + '\nreturn [TERRAIN_BIOMES, GEO_TYPE_ARCHETYPES];')();
  const BIOME = new Set(T[1].concat(...Object.values(T[0]).map(t => t.types)));
  const tags = {}, tagsOf = id => tags[id] || (tags[id] = (() => { const d = D[id], e = d.effects || {};
    return [...new Set((d.archetypes || []).concat(d.species || []))].filter(t => !GENERIC.has(t)).map(t => (BIOME.has(t) ? 'biome:' : 'tribe:') + t)
      .concat(KEYWORDS.filter(k => e[k]).map(k => 'keyword:' + k)); })());
  const legal = id => D[id] && O.deckable(gm, id); // GUESTDECK4 (decision GUESTDECK4-1): faction cards are the player's own; was && !O.isFactionCard (REF6's rule)
  const [lo, hi] = (arg('--maps', '0-40')).split('-').map(Number), maps = {}, present = new Set();
  G.CONQUEST_MAPS.forEach(m => (m.nodes || []).forEach(n => { if (n.deck) try { groupsIn(G.fightRules(m.id, n)).forEach(g => present.add(g)); } catch (e) { /* a node with no rules */ } }));
  const colls = [];
  for (let p = 1; p <= K; p++) { const at = {}, first = {}, t = Date.now();
    const st = R5.walk('bal24-' + p, hi, () => null, { /* 2026-12-25 (GUESTDECK4): the PG walk (GUESTDECK1-1: the cards a player really holds); was the pre-PG walk */ pg: true, arrive: (i, s) => { at[i] = Object.assign({}, s.owned); Object.keys(s.owned).forEach(id => { if (first[id] == null) first[id] = i; }); } });
    colls.push({ p, at, first, unl: new Set(st.unlimited) }); console.log(`walked bal24-${p} to Map ${hi} (${Math.round((Date.now() - t) / 1000)} s)`); }
  for (let N = lo; N <= hi; N++) {
    const used = new Set(), decks = [];
    colls.forEach((c, i) => {
      const own = c.at[N], ids = Object.keys(own).filter(legal).sort(), player = 'bal24-' + c.p;
      const cap = id => Math.min(G.maxCopiesForRarity(D[id].rarity), c.unl.has(id) ? Infinity : own[id]);
      const like = t => fnv('eval2|' + player + '|' + t), order = list => list.slice().sort((a, b) => c.first[b] - c.first[a] || cap(b) - cap(a) || like('card:' + a) - like('card:' + b));
      let kind = KINDS[i % KINDS.length], theme = null, members = [], fav = null;
      for (const k of [kind, 'tribe']) {
        if (k === 'showy') { const rk = id => bands.indexOf(D[id].rarity || 'common'), pool = ids.filter(id => !used.has('showy:' + id)), top = Math.max(...pool.map(rk));
          fav = pool.filter(id => rk(id) === top).sort((a, b) => like('card:' + a) - like('card:' + b))[0];
          const ft = tagsOf(fav).filter(t => t.startsWith('tribe:')), tg = ft.length ? ft : tagsOf(fav).filter(t => t.startsWith('biome:'));
          members = ids.filter(id => id === fav || tagsOf(id).some(t => tg.includes(t))); theme = 'showy:' + fav; kind = k; break; }
        const n = {}; ids.forEach(id => tagsOf(id).filter(t => t.startsWith(k + ':')).forEach(t => { n[t] = (n[t] || 0) + cap(id); }));
        const free = Object.keys(n).filter(t => !used.has(t)), q = free.filter(t => n[t] >= HALF).sort((a, b) => like(a) - like(b));
        theme = q[0] || free.sort((a, b) => n[b] - n[a] || (a < b ? -1 : 1))[0]; if (theme) { kind = k; members = ids.filter(id => tagsOf(id).includes(theme)); break; }
      }
      used.add(theme);
      let leader = fav ? R5.chooseLeader(g5, [fav], N, {}) : 'wandering-traveller';
      if (leader === 'wandering-traveller') leader = R5.chooseLeader(g5, members, N, {});
      if (leader === 'wandering-traveller') leader = R5.chooseLeader(g5, ids, N, {});
      const d = {}, fill = list => { for (const id of order(list)) { if (id === leader) continue; while (tot(d) < SIZE && (d[id] || 0) < cap(id)) d[id] = (d[id] || 0) + 1; if (tot(d) >= SIZE) break; } };
      fill(members); const onTheme = tot(d); fill(ids);
      if (tot(d) !== SIZE) throw new Error(`Map ${N} ${player}: ${tot(d)} cards`);
      const counts = {}; Object.keys(d).sort().forEach(id => { counts[id] = d[id]; });
      // the prepared variants: counter copies up to half the deck from what the player holds
      const score = id => G.skirmishCardScore(D[id]), prep = {};
      [...present].sort().forEach(g => { const ok = id => GROUPS[g].ok(D[id]), x = Object.assign({}, counts); let n = Object.keys(x).filter(ok).reduce((t, id) => t + x[id], 0);
        if (n >= HALF) { prep[g] = { ready: n }; return; }
        const add = {}, drop = {};
        for (const id of order(ids.filter(id => ok(id) && id !== leader))) { while (n < HALF && (x[id] || 0) < cap(id)) {
          const low = Object.keys(x).filter(y => !ok(y)).sort((a, b) => score(a) - score(b) || (a < b ? -1 : 1))[0]; if (!low) break;
          if (!--x[low]) delete x[low]; drop[low] = (drop[low] || 0) + 1; x[id] = (x[id] || 0) + 1; add[id] = (add[id] || 0) + 1; n++; } if (n >= HALF) break; }
        prep[g] = Object.keys(add).length ? { add, drop, n } : null; });
      decks.push({ k: i + 1, player, kind, theme, leader, onTheme, counts, prep });
    });
    maps[N] = { map: N, level: G.referencePlayerLevel(N), decks };
    console.log(`Map ${String(N).padStart(2)}: ` + decks.map(d => `${d.theme.replace(/^\w+:/, '')} (${d.onTheme})`).join(', '));
  }
  const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : null;
  write({ about: 'Package EVAL2: the Fave set, 8 decks a map built as a player who plays for fun builds (tools/eval2/fave_decks.js header; docs/evaluation-protocol.md section 2). Keyed by the map the player stands at (referenceDeckFor().mapNo). counts: card -> copies; leader kept out; onTheme: on-theme copies; prep: per counter group, the prepared variant (add / drop) or ready (already half) or null (the player holds no counter card).',
    tool: 'tools/eval2/fave_decks.js', built: new Date().toISOString().slice(0, 10), k: K, players: 'bal24-1 .. bal24-' + K, maps: Object.assign({}, prev && prev.maps, maps) });
  console.log('-> ' + path.relative(ROOT, OUT));
}
function write(out) {
  const head = Object.assign({}, out); delete head.maps;
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(head).slice(0, -1) + ',"maps":{\n' + Object.keys(out.maps).map(k => JSON.stringify(k) + ':' + JSON.stringify(out.maps[k])).join(',\n') + '\n}}\n');
}
let _set = null; const load = () => _set || (_set = JSON.parse(fs.readFileSync(OUT, 'utf8')));
const mapFor = (set, no) => set.maps[Object.keys(set.maps).map(Number).filter(n => n <= Math.max(0, no)).sort((a, b) => b - a)[0]];
const prepared = (counts, p) => { const x = Object.assign({}, counts); Object.entries(p.drop).forEach(([id, n]) => { if (!(x[id] -= n)) delete x[id]; }); Object.entries(p.add).forEach(([id, n]) => { x[id] = (x[id] || 0) + n; }); return x; };

// ---------------------------------------------------------------- check
function check() {
  const O = require('../opt/deckopt.js'), gm = O.loadGame(ROOT), set = load(), bad = [];
  Object.values(set.maps).forEach(M => { if (M.decks.length !== K) bad.push(`Map ${M.map}: ${M.decks.length} decks`);
    M.decks.forEach(d => { const w = `Map ${M.map} deck ${d.k}`; if (tot(d.counts) !== SIZE) bad.push(w + ': ' + tot(d.counts) + ' cards'); if (d.counts[d.leader]) bad.push(w + ': leader in the deck');
      Object.keys(d.counts).forEach(id => { if (!gm.D[id] || !O.deckable(gm, id)) bad.push(w + ': ' + id + ' not deckable'); else if (d.counts[id] > gm.G.maxCopiesForRarity(gm.D[id].rarity)) bad.push(w + ': ' + id + ' over its copy cap'); });
      Object.entries(d.prep).forEach(([g, p]) => { if (p && p.add && tot(prepared(d.counts, p)) !== SIZE) bad.push(w + ': prepared ' + g + ' not 20 cards'); }); }); });
  bad.slice(0, 30).forEach(x => console.log('  ' + x)); console.log(bad.length ? bad.length + ' problem(s)' : 'fave-decks.json: ok'); process.exit(bad.length ? 1 : 0);
}

// ---------------------------------------------------------------- one fight (tools/skirmish_pass.js measure --ref=fave [--bite])
// Each deck plays ceil(games / 8) games on seeds seed0 + 37g (every deck the same draws); win = the decks' mean. --bite: for every counter group
// of the fight, each deck with the group's rules taken out, its prepared variant, and that with the rules out, as many games:
// bite[g] = [[as built, off, prepared, prepared off], ...] ([as built, off, 'r']: already half counter cards; [.., null]: no counter card held).
// Field counterplay = (prepared - as built) - (prepared off - off): what preparing gains because of the field, not from the swap itself.
// 2026-12-18 (EVAL2 review): every deck as the Map reference plays it in Absolute darkness (none on the road 2026-12-18): G.refPreparedSight swaps in its sight carriers.
function measureFight(G, f, node, games, seed0, opt) {
  const no = G.referenceDeckFor(f.map, node).mapNo, M = mapFor(load(), no), per = Math.max(1, Math.ceil(games / M.decks.length)), pc = x => Math.round(x * 1000) / 10;
  const play = (deck, leader, rules) => { const sight = G.refPreparedSight(f.map, node, no, deck); if (sight) deck = sight.deck;
    const ctx = G.referenceFightSetup(f.map, node, { deck, leader, seed0 }); if (rules) ctx.rules = rules(ctx.rules);
    let w = 0, l = 0, wr = 0, lost = 0; for (let g = 0; g < per; g++) { const r = G.playReferenceGame(ctx, g); if (r.win) { w++; wr += r.rounds; lost += 1 - r.hpLeft; } else { if (r.loss) l++; lost += 1; } }
    return { win: w / per, loss: l / per, wr, w, lost: lost / per, ctx }; };
  const base = M.decks.map(d => play(d.counts, d.leader)), c0 = base[0].ctx, mean = a => a.reduce((t, x) => t + x, 0) / a.length;
  const out = { win: pc(mean(base.map(b => b.win))), loss: pc(mean(base.map(b => b.loss))), rounds: base.some(b => b.w) ? Math.round(base.reduce((t, b) => t + b.wr, 0) / base.reduce((t, b) => t + b.w, 0) * 10) / 10 : null,
    hpLost: pc(mean(base.map(b => b.lost))), cpu: c0.cpu, stage: 'fave ' + M.map, level: c0.ref.level, hp: c0.sc.hp, shield: c0.sc.shield, overridden: c0.sc.overridden, perDeck: per,
    fave: M.decks.map((d, i) => ({ k: d.k, theme: d.theme, win: pc(base[i].win) })) };
  if (opt && opt.bite) { const gs = groupsIn(c0.rules); if (gs.length) { out.bite = {};
    gs.forEach(g => { out.bite[g] = M.decks.map((d, i) => { const p = d.prep[g];
      const row = [pc(base[i].win), pc(play(d.counts, d.leader, r => strip(r, g)).win)]; if (p == null || p.ready) return row.concat(p == null ? null : 'r');
      const x = prepared(d.counts, p); return row.concat(pc(play(x, d.leader).win), pc(play(x, d.leader, r => strip(r, g)).win)); }); }); } }
  return out;
}

if (require.main === module) { if (argv[0] === 'check') check(); else if (argv[0] === 'build') build(); else { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 8).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(1); } }
module.exports = { GROUPS, groupsIn, strip, measureFight, load, mapFor, prepared, OUT, K, HALF };
