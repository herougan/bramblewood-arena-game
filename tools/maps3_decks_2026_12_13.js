'use strict';
// 2026-12-13 (MAPS3 follow-up): the placeholder fights of the twelve new maps copied decks from neighbours that hold cards obtainable only on later maps (bal13 / bal21:
// "no deck holds a late-priced card before its map"). Each fight now takes the deck of the first candidate fight (its own template, then earlier maps) whose cards
// are all obtainable by this map's number (canonical/card-obtain-maps.json). Run once: node tools/maps3_decks_2026_12_13.js
const fs = require('fs'); const G = require('./lib_bramble.js').G;
const OB = JSON.parse(fs.readFileSync('canonical/card-obtain-maps.json', 'utf8')).maps;
const TPL = {mfs: 'mt', mtp: 'mp', msr: 'mc', mcq: 'mbb', mbs: 'mrf', mpc: 'md', mdv: 'm3', mtr: 'mw', mbc: 'ml', mkf: 'mk', mbk: 'mcm', mfj: 'mi'};
const FALL = ['mt', 'ml', 'md', 'mk', 'mw', 'mp', 'mc', 'mu', 'm8', 'my', 'm5', 'mpd'];
const LATE = require('./bal13/decks_2026_11_02.js').LATE; // the BAL11 late-priced cards (priced for a later map)
const by = id => G.CONQUEST_MAPS.find(m => m.id === id);
const ok = (n, nd) => Object.keys(nd.deck).concat(nd.leaders || [], nd.showcase ? [nd.showcase] : []).every(c => (OB[c] || 0) <= n && !(LATE[c] != null && n < LATE[c]));
let t = fs.readFileSync('arena_app.js', 'utf8'); const q = JSON.stringify; let swapped = 0, kept = 0;
Object.entries(TPL).forEach(([id, tpl]) => { const m = by(id), n = G.mapNumberOf(id);
  m.nodes.forEach((nd, i) => { if (ok(n, nd)) { kept++; return; }
    const cand = [tpl].concat(FALL).map(x => by(x)).filter(x => x && x.nodes.length > i && G.mapNumberOf(x.id) <= n).map(x => x.nodes[i]);
    const src = cand.find(c => ok(n, c)); if (!src) throw new Error('no deck for ' + id + ' ' + nd.key);
    const re = new RegExp(`(\\{ key:"${nd.key}", kind:"[a-z]+", name:"[^"]*", icon:"[^"]*")[^\\n]*?(, requires:\\[[^\\]]*\\])( /\\* [^\\n]*?\\*/ \\},)`);
    const line = t.split('\n').find(l => l.includes(`{ key:"${nd.key}", `) && l.includes(`name:${q(nd.name)}`)); if (!line) throw new Error('line ' + nd.key);
    const parts = [`key:${q(nd.key)}`, `kind:${q(nd.kind)}`, `name:${q(nd.name)}`, `icon:${q(nd.icon)}`]; if (src.leaders) parts.push(`leaders:${q(src.leaders)}`); if (src.showcase) parts.push(`showcase:${q(src.showcase)}`);
    parts.push(`deck:${q(src.deck)}`); parts.push(`requires:${q(nd.requires)}`);
    const nl = `      { ${parts.join(', ')} /* 2026-12-13 (MAPS3): placeholder fight, deck taken from a fight whose cards are all obtainable by Map ${n} (${src === nd ? '' : 'was copied from ' + (by(TPL[id]).name)}) (to be filled by the next package) */ },`;
    t = t.replace(line, () => nl); swapped++; }); });
fs.writeFileSync('arena_app.js', t); console.log('kept', kept, 'swapped', swapped);
