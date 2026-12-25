#!/usr/bin/env node
// 2026-12-24 (package MAPSK3, coordinator review: "Owner cards: don't change his skills - move the card instead"): Hawk Arrowkeeper and Old Shell
// (tools/pipeline/config.json refit.ownerCards) get his skills and numbers back from the batch head and move to where their skill premieres:
//   Hawk Arrowkeeper keeps Dogfighter and moves from Gannet Cliffs (Map 5) to The Frozen Crown (Map 38), a pack card there; Map 5's fights play
//   Eagle Sharpshooter (the 5-2 / 5-4 leader) and one more Cormorant (5-7) in its place, Razorbill is 5-7's first-clear pack card, and the PRO decks
//   of Map 5 swap it for Eagle Sharpshooter (Shell-drop Gull where that is held already).
//   Old Shell keeps Guardian and moves from Pebble Beach (Map 2) to Clovermead (Map 3, where Guardian premieres): "It came up the beach before the
//   castle was built". It is the boss's second first-clear card there (3-5, beside the Lucky Hopper) and fights in that deck; Pebble Beach's
//   2-5 "The Old Shell" is led by the Green Sea Turtle (an old turtle of the same beach, on its list) in its place.
// Idempotent. node tools/mapsk3/owner_cards_2026_12_24.js   (then rebuild, tools/forge_curve_2026_10_19.js maps, rebuild)
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), at = f => path.join(ROOT, f), read = f => fs.readFileSync(at(f), 'utf8'), J = f => JSON.parse(read(f));
const S = '2026-12-24 (MAPSK3 review)';
const ascii = o => JSON.stringify(o, null, 2).replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')) + '\n';
const base = JSON.parse(cp.execFileSync('git', ['show', '16de80f3f:canonical/cards.json'], { cwd: ROOT, maxBuffer: 1 << 28 }).toString());
const B = id => base.find(c => c.id === id);
// ---- cards: his skills, numbers and notes back; the source follows the move
const MOVE = {
  'hawk-arrowkeeper': { source: { kind: 'pack', tier: 5, map: 'm21' }, note: `${S}: his card keeps Dogfighter (owner 12-24 11:51 moved the skill, not the card's skills); it moves with it from Gannet Cliffs (Map 5, 3-7's first-clear card) to The Frozen Crown (Map 38), a pack card there.` },
  'old-shell': { source: { kind: 'map', id: 'mq', node: '1-A-5' }, note: `${S}: his card keeps Guardian; Pebble Beach is Map 2 and Guardian premieres a map later, so it moves from Pebble Beach (2-5's first-clear card) to Clovermead (Map 3), the boss's second first-clear card there (it came up the beach before the castle was built).` } };
const cards = J('canonical/cards.json'), log = [];
for (const [id, m] of Object.entries(MOVE)) { const i = cards.findIndex(c => c.id === id), c = cards[i]; if ((c.creatorNote || '').includes(S + ':')) continue;
  const b = JSON.parse(JSON.stringify(B(id))); b.source = m.source; b.creatorNote = ((b.creatorNote || '') + ' ' + m.note).trim(); cards[i] = b; log.push(id); }
// ---- lists (notes in the add / drop form tests/skir1 reads) and picks
const P = J('canonical/map-pools.json'), pools = P.maps, ch = [];
const drop = (mid, id, k, why) => { const l = pools[mid][k] || [], j = l.indexOf(id); if (j >= 0) { l.splice(j, 1); ch.push(`2026-12-24 (MAPSK3) drop ${id} off ${mid}${k === 'special' ? ' special' : ''}: ${why}`); } };
const add = (mid, id, why) => { if (!pools[mid].cards.includes(id)) { pools[mid].cards.push(id); ch.push(`2026-12-24 (MAPSK3) add ${id} on ${mid}: ${why}`); } };
const HW = 'the owner\'s Hawk Arrowkeeper keeps Dogfighter and moves with it to Map 38 (MAPSK3 review)', OW = 'the owner\'s Old Shell keeps Guardian and moves to Clovermead, Map 3, where Guardian premieres (MAPSK3 review)';
drop('mc', 'hawk-arrowkeeper', 'cards', HW); drop('mc', 'hawk-arrowkeeper', 'special', HW); add('m21', 'hawk-arrowkeeper', HW);
drop('mb', 'old-shell', 'special', OW); add('mq', 'old-shell', OW);
P._changes = (P._changes || []).concat(ch);
const picksTxt = read('canonical/map-picks.json'), K = JSON.parse(picksTxt); let lines = picksTxt.split('\n');
for (const m of ['mc', 'm21', 'mq']) { const e = K.maps[m]; if (!e) continue; const list = pools[m].cards, yes = [...e.yes.filter(x => list.includes(x)), ...list.filter(x => !e.yes.includes(x))], no = (e.no || []).filter(x => !list.includes(x));
  if (JSON.stringify(yes) === JSON.stringify(e.yes) && JSON.stringify(no) === JSON.stringify(e.no || [])) continue;
  const i = lines.findIndex(l => l.startsWith(`  "${m}": {`)); const q = a => '[' + a.map(x => JSON.stringify(x)).join(', ') + ']', rest = Object.keys(e).filter(k => k !== 'yes' && k !== 'no').map(k => `, ${JSON.stringify(k)}: ${JSON.stringify(e[k])}`).join('');
  lines[i] = `  "${m}": {"yes": ${q(yes)}, "no": ${q(no)}${rest}}` + (lines[i].endsWith(',') ? ',' : ''); }
// ---- the redesign record loses the two rows
const RF = at('docs/balance/mapsk3/redesigns.json'), RD = JSON.parse(fs.readFileSync(RF, 'utf8')).filter(x => !MOVE[x.id]);
// ---- PRO decks of Map 5: the hawk's copies to Eagle Sharpshooter (Shell-drop Gull where the deck holds the Sharpshooter); mapsk3: true (their DECK1 run is older)
const G = require(at('tools/lib_bramble.js')).G;
const PRO = J('canonical/pro-skirmishes.json');
// every live PRO / BPRO / WPRO deck MAPSK3 changed carries mapsk3: true (its DECK1 run is older than the swap; the rebake is MAPSK3-OPEN), tests/pro reads it
const SWAPPED = ['4-PRO-1', '4-PRO-2', '4-PRO-3', '4-PRO-4', '4-BPRO-1', '4-WPRO-2', '5-PRO-3', '5-BPRO-2', '5-BPRO-3', '5-BPRO-4', '12-WPRO-1', '12-WPRO-2', '14-PRO-3', '14-BPRO-3'];
for (const [mid, ent] of Object.entries(PRO.maps)) for (const list of ['pro', 'bpro', 'wpro']) for (const e of ent[list] || []) {
  if (mid === 'mc' && e.deck && e.deck['hawk-arrowkeeper']) { const to = e.deck['eagle-sharpshooter'] ? 'shell-drop-gull' : 'eagle-sharpshooter', out = {};
    for (const [k, n] of Object.entries(e.deck)) { const key = k === 'hawk-arrowkeeper' ? to : k; out[key] = (out[key] || 0) + n; } e.deck = out;
    if ((e.leaders || []).length) e.leaders = [G.nodeShowcaseId({ deck: out })]; e.mapsk3 = true; }
  if (SWAPPED.includes(e.id) && ent.map != null) e.mapsk3 = true; }
const pro = JSON.stringify(PRO, null, 1) + '\n';
// ---- road decks (live code only; the /* history */ keeps the old decks)
let app = read('arena_app.js').split('\n'); const done = [];
const one = pre => { const i = app.map((l, k) => l.startsWith(pre) ? k : -1).filter(k => k >= 0); if (i.length !== 1) throw new Error(pre + ' found ' + i.length); return i[0]; };
const edit = (key, f, why) => { const i = one(`      { key:"${key}",`), parts = app[i].split(/(\/\*.*?\*\/)/); let did = false, deckAt = -1, was = null;
  for (let p = 0; p < parts.length; p += 2) { const t = f(parts[p], d => { was = d; }); if (t !== parts[p]) { if (/\bdeck:\{/.test(parts[p])) deckAt = p; parts[p] = t; did = true; } }
  if (!did) return; const note = ` /* ${S}: ${why}${was ? '; deck (was ' + was + ')' : ''} */`, p = deckAt >= 0 ? deckAt : 0; parts[p] = parts[p].replace(/\bdeck:\{[^}]*\}/, m => m + note); app[i] = parts.join(''); done.push(key); };
const lead = (from, to) => s => s.replace(/\b(leaders:\[[^\]]*\]|showcase:"[^"]*")/g, x => x.split(`"${from}"`).join(`"${to}"`));
const deckSwap = (o, n, k) => (s, keep) => s.replace(/\bdeck:(\{[^}]*\})/, (all, d) => { const deck = JSON.parse(d); if (!deck[o]) return all; keep(d); const c = k == null ? deck[o] : k; deck[o] -= c; if (!deck[o]) delete deck[o]; deck[n] = (deck[n] || 0) + c; return 'deck:' + JSON.stringify(deck); });
edit('3-2', s => lead('hawk-arrowkeeper', 'eagle-sharpshooter')(s), 'the owner\'s Hawk Arrowkeeper moved to Map 38 with Dogfighter: the Eagle Sharpshooter (3 in the deck) leads');
edit('3-4', s => lead('hawk-arrowkeeper', 'eagle-sharpshooter')(s), 'the owner\'s Hawk Arrowkeeper moved to Map 38 with Dogfighter: the Eagle Sharpshooter (3 in the deck) leads');
edit('3-7', (s, keep) => deckSwap('hawk-arrowkeeper', 'cormorant')(s, keep), 'the owner\'s Hawk Arrowkeeper moved to Map 38 with Dogfighter: one more Cormorant (common for common)');
edit('2-5', (s, keep) => lead('old-shell', 'sea-turtle-elder')(deckSwap('old-shell', 'sea-turtle-elder')(s, keep)), 'the owner\'s Old Shell moved to Clovermead (Map 3) with Guardian: the Green Sea Turtle, an old turtle of this beach, leads "The Old Shell" (3 + leader)');
edit('1-A-5', (s, keep) => deckSwap('jay-pilferer', 'old-shell', 2)(s, keep), 'the owner\'s Old Shell is this boss\'s second first-clear card (it came up the beach): 2 for 2 Jay Pilferers');
if (!app.some(l => l.startsWith("  'mc:3-7': "))) { const i = one("  'mc:3-3': "); app.splice(i, 0, "  'mc:3-7': 'razorbill', // 2026-12-24 (MAPSK3 review): Map 5 Gannet Cliffs 3-7 The Gannet Queen: the Great Skua went to Map 38 with Dogfighter and the owner's Hawk Arrowkeeper with it, so the Razorbill, a pack card new on the list and in the deck, is the first-clear card (GD-5)"); done.push('first clear mc:3-7'); }
fs.writeFileSync(at('canonical/cards.json'), ascii(cards));
fs.writeFileSync(at('canonical/map-pools.json'), JSON.stringify(P, null, 1) + '\n');
{ const out = lines.join('\n'); JSON.parse(out); fs.writeFileSync(at('canonical/map-picks.json'), out); }
fs.writeFileSync(RF, JSON.stringify(RD, null, 1) + '\n');
fs.writeFileSync(at('canonical/pro-skirmishes.json'), pro);
fs.writeFileSync(at('arena_app.js'), app.join('\n'));
console.log('cards', log.join(', ') || 'none', '| lists', ch.length, '| decks', done.join(', '));
