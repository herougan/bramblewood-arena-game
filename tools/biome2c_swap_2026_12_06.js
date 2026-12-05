// 2026-12-06 (BIOME2-C): swap n copies of one card for another in one fight's deck (arena_app.js), only when the SKIR1 fight rules still hold.
//   node tools/biome2c_swap_2026_12_06.js <mapId> <nodeKey> <from> <to> <n> [why]
'use strict';
const fs = require('fs'); process.chdir(require('path').join(__dirname, '..'));
const L = require('./skir1/lib_fight_2026_11_11.js'), G = L.G;
const [mid, key, from, to, n0, ...why] = process.argv.slice(2), n = +n0;
const m = G.CONQUEST_MAPS.find(x => x.id === mid), node = L.fightsOf(m).find(x => x.key === key), f = L.fight(m, node), deck = Object.assign({}, node.deck);
if ((deck[from] || 0) < n) throw new Error(`${from} x${deck[from] || 0} < ${n}`);
deck[from] -= n; if (!deck[from]) delete deck[from]; deck[to] = (deck[to] || 0) + n;
if (!f.legal(deck)) { console.log('ILLEGAL', f.problems(deck).join('; ')); process.exit(2); }
let app = fs.readFileSync('arena_app.js', 'utf8'); const bs = app.indexOf(`  { id:"${mid}"`), be = app.indexOf('\n  { id:"', bs + 5), blk = app.slice(bs, be < 0 ? app.length : be);
const re = new RegExp(`(\\{ ?key:\\s*"${key.replace(/-/g, '\\-')}",[^\\n]*?)deck:\\{[^}]*\\}`), mm = re.exec(blk); if (!mm) throw new Error('no node line');
const sorted = Object.fromEntries(Object.keys(deck).sort().map(x => [x, deck[x]]));
const nb = blk.replace(mm[0], () => mm[1] + 'deck:' + JSON.stringify(sorted) + ` /* 2026-12-06 (BIOME2-C): ${n} ${from} -> ${to}${why.length ? ' (' + why.join(' ') + ')' : ''}; deck (was ${JSON.stringify(node.deck).replace(/"/g, '')}) */`);
fs.writeFileSync('arena_app.js', app.slice(0, bs) + nb + app.slice(be < 0 ? app.length : be)); console.log('ok', mid, key, JSON.stringify(sorted));
