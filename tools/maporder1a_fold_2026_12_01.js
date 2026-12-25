#!/usr/bin/env node
// 2026-12-01 (package MAPORDER1-A, docs/design/maporder1-2026-11-30.md section 4): folds the live card_overrides rows
// `__cfg:map-layout:<map>`, `__cfg:map-nodes:<map>` and `__cfg:map-picks:<map>` into the repo, keyed by map id (MAPORDER1-B kept the ids).
// Input: docs/balance/server-overrides/map-cfg-dump-2026-12-01.json (read-only copy, checked against the live rows by md5 of each row).
//   layout -> canonical/map-layouts.json   every published layout as the row holds it, node keys translated to today's (migrateLayoutPositions,
//                                          idempotent), so the game reads it exactly as it reads the row (arena_app.js mapLayoutOf)
//   nodes  -> arena_app.js CONQUEST_MAPS   each link edit (`requires`) on its node line; the added fights are appended by hand in the same
//                                          map, the hidden 8-H and the two jumpers' `before` links in HIDDEN_SKIRMISHES / JUMPER_SKIRMISHES
//   picks  -> canonical/map-picks.json     the owner's Yes / No per map, with the later repo list changes laid over them (below)
// Which wins when the repo changed the same thing after the row was saved (the owner, 10-26 14:14: "if your change overwrites mine, go
// ahead. If you haven't re-balanced, keep mine"):
//   - nodes: the repo's `requires` of every patched node never changed since the history starts (10-25), so every link edit is folded;
//     the Sunken Hollow row's 4-2 / 4-5 decks (10-21) lose to the road re-tunes of 11-02 .. 11-19 (the file's decks stand); its 4-5
//     kind is the road rule's (applyRoadKinds) either way.
//   - picks: MAPEXEC1 (11-25) changed the picks on purpose (supabase/proposed/mapexec1-2026-11-25.sql): its edits are laid over as that SQL
//     would; any other list change made after the row (FOLD6, DATAFIX, BOLT2, DEC19-DATA, NOC7, CONTENT13, ...) wins for that card: a
//     card taken off the map's list after the row moves from Yes to No, a card put on a main map's list after the row becomes Yes
//     (a side map's list also holds what it carries, so an addition there is not a pick).
//   node tools/maporder1a_fold_2026_12_01.js [--dry]     writes the two canonical files, the node lines and
//                                                        docs/balance/server-overrides/maporder1a-fold-2026-12-01.json (record)
'use strict';
require('./lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DRY = process.argv.includes('--dry');
const DUMP = path.join(ROOT, 'docs/balance/server-overrides/map-cfg-dump-2026-12-01.json');
const APP = path.join(ROOT, 'arena_app.js'), REC = path.join(ROOT, 'docs/balance/server-overrides/maporder1a-fold-2026-12-01.json');
const B = require('./lib_bramble.js');
const M = new Function([B.grab('LEGACY_NODE_KEYS'), B.grab('migrateNodeKey'), B.grab('migrateLayoutPositions'), B.grab('migrateNodeEditSet'),
  'return {migrateLayoutPositions, migrateNodeEditSet};'].join('\n'))();
const rows = JSON.parse(fs.readFileSync(DUMP, 'utf8')).rows;
const kindOf = r=> r.id.split(':')[1], mapOf = r=> r.id.split(':').slice(2).join(':');
const at = s=> new Date(String(s).replace(' ', 'T').replace(/\+00$/, 'Z'));
const rec = {about: 'MAPORDER1-A fold record (tools/maporder1a_fold_2026_12_01.js). Input: ' + path.relative(ROOT, DUMP) + '.', layout: {}, nodes: {}, picks: {}, conflicts: []};

// ---- layouts
const layouts = {};
rows.filter(r=> kindOf(r) === 'map-layout' && !r.deleted && r.data && r.data.positions).forEach(r=>{
  layouts[mapOf(r)] = M.migrateLayoutPositions(mapOf(r), JSON.parse(JSON.stringify(r.data.positions)));
  rec.layout[mapOf(r)] = {row: r.updated_at, keys: Object.keys(r.data.positions).length};
});
const layoutDoc = {_about: 'Published map layouts (2026-12-01, package MAPORDER1-A): the admin-dragged positions {x, y} (canvas %) of each map\'s fights and tiles ' +
  '(keys starting "~": ~sub:<map> side-map entrances, ~spot:<feature>, ~cur:<curiosity>, ~well, ~cave, ~exit) and a tile\'s reveal gate (after: a fight key). ' +
  'Folded from the live card_overrides __cfg:map-layout:<map> rows, node keys as today. A map\'s own row (an admin edit) still wins over this file at load; ' +
  'arena_app.js mapLayoutOf reads the row, then this file, then the automatic trail.', maps: layouts};

// ---- node edits (the requires part; the rest is listed for the hand edits)
const appSrc = fs.readFileSync(APP, 'utf8'); let app = appSrc;
const DECK_REPO_WINS = {'m2:4-2': 'road re-tunes 11-02 .. 11-19 (last: c3a6e96e9 2026-11-19)', 'm2:4-5': 'road re-tunes 11-02 .. 11-19 (last: 465708c2d 2026-11-19)'};
function setRequires(mapId, key, req){
  const s = app.indexOf('const CONQUEST_MAPS = ['), e = app.indexOf('\n];', s);
  const head = new RegExp('\\n  \\{ id:"' + mapId + '"').exec(app.slice(s, e)); if(!head) return 'no map';
  const from = s + head.index + 1, next = app.slice(from + 1, e).search(/\n  \{ id:"/), to = next < 0 ? e : from + 1 + next;
  const block = app.slice(from, to), lm = new RegExp('\\n[^\\n]*\\{ key:"' + key.replace(/[-]/g, '\\-') + '"[^\\n]*').exec(block); if(!lm) return 'no node';
  const line = lm[0], rq = /requires:\[[^\]]*\]/.exec(line); if(!rq) return 'no requires';
  const want = 'requires:' + JSON.stringify(req);
  if(rq[0] === want) return 'same';
  const note = ' /* 2026-12-01 (MAPORDER1-A): the owner\'s live link edit (__cfg:map-nodes:' + mapId + '), folded; was ' + rq[0].slice(9) + ' */';
  const nl = line.replace(rq[0], want + note);
  app = app.slice(0, from + lm.index) + nl + app.slice(from + lm.index + line.length);
  return 'set';
}
const HAND = []; // edits made by hand (added fights, hidden / jumper links): checked here, not written
const SECRET = new Set(['8-H']); // a hidden skirmish's link (HIDDEN_SKIRMISHES entry `requires`)
const JUMPER_BEFORE = {'m3:19-3': '19-J', 'mr:13-5': '13-J'}; // a jumper's `before`: written as the design (JUMPER_SKIRMISHES linksAsWritten)
rows.filter(r=> kindOf(r) === 'map-nodes').forEach(r=>{
  const mid = mapOf(r), out = rec.nodes[mid] = {row: r.updated_at, deleted: !!r.deleted, folded: [], kept: []};
  if(r.deleted || !r.data) { out.note = 'tombstone (cleared 10-19 / 10-21): nothing to fold'; return; }
  const ed = M.migrateNodeEditSet(mid, JSON.parse(JSON.stringify(r.data.edits || {})));
  Object.entries(ed.patches || {}).forEach(([k, p])=>{
    Object.keys(p).forEach(f=>{
      if(f === 'requires'){
        if(SECRET.has(k)){ HAND.push({map: mid, key: k, what: 'HIDDEN_SKIRMISHES requires ' + JSON.stringify(p.requires)}); out.folded.push(k + ' requires ' + JSON.stringify(p.requires) + ' (hidden skirmish entry)'); return; }
        const res = setRequires(mid, k, p.requires);
        if(JUMPER_BEFORE[mid + ':' + k]) HAND.push({map: mid, key: k, what: 'jumper ' + JUMPER_BEFORE[mid + ':' + k] + ' linksAsWritten'});
        out.folded.push(k + ' requires ' + JSON.stringify(p.requires) + ' (' + res + ')');
      } else if(f === 'deck' && DECK_REPO_WINS[mid + ':' + k]){
        out.kept.push(k + ' deck: the file\'s (' + DECK_REPO_WINS[mid + ':' + k] + ')');
        rec.conflicts.push({kind: 'map-nodes', map: mid, node: k, field: 'deck', row: r.updated_at, wins: 'repo', why: DECK_REPO_WINS[mid + ':' + k]});
      } else if(f === 'kind'){
        out.kept.push(k + ' kind ' + p.kind + ': the road rule sets the ender\'s kind at load (applyRoadKinds), with or without the row');
      } else if(f === 'ender'){
        out.folded.push(k + ' ender (already in the file)');
      } else throw new Error('unhandled patch field ' + mid + ' ' + k + ' ' + f);
    });
  });
  (ed.added || []).forEach(a=>{ HAND.push({map: mid, key: a.key, what: 'added fight ' + a.name}); out.folded.push(a.key + ' "' + a.name + '" added (appended to the map\'s nodes, as the game appends it)'); });
  if(!Object.keys(ed.patches || {}).length && !(ed.added || []).length) out.note = 'empty edit set: nothing to fold';
});
// check the hand edits are in
const handOk = HAND.map(h=>{
  let ok;
  if(h.what.startsWith('added fight')) ok = new RegExp('\\{ key:"' + h.key + '"').test(app);
  else if(h.what.startsWith('HIDDEN')) ok = /\{map:'m4', near:'8-6', requires:\[\]/.test(app);
  else ok = new RegExp("\\{map:'" + h.map + "', after:'[^']+', before:'" + h.key + "', linksAsWritten:true").test(app);
  return Object.assign({}, h, {ok});
});

// ---- picks
const sh = c=> cp.execSync(c, {cwd: ROOT, maxBuffer: 1 << 30}).toString();
const commits = sh("git log --format='%H %cI %s' --since='2026-10-20' -- canonical/map-pools.json").trim().split('\n').map(l=>{ const [h, d, ...s] = l.split(' '); return {h, d: new Date(d), s: s.join(' ')}; }); // newest first
const docs = {}; const docAt = h=> docs[h] || (docs[h] = JSON.parse(sh(`git show ${h}:canonical/map-pools.json`)));
const listOf = (doc, id)=>{ const m = doc.maps || {}; if(m[id] && Array.isArray(m[id].cards)) return m[id].cards; for(const k of Object.keys(m)){ const s = (m[k].submaps || {})[id]; if(Array.isArray(s)) return s; } return []; };
const POOLS_NOW = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/map-pools.json'), 'utf8'));
// MAPEXEC1's picks edits, exactly as tools/mapexec1_2026_11_25.js wrote them into its SQL (last decision per card per map)
const MX_MAIN = ['m1', 'mf', 'mb', 'mc', 'm2', 'mw', 'm8', 'mu', 'm4', 'mk', 'm7', 'm10', 'mh', 'mr', 'm5', 'ml', 'mt', 'm6', 'md', 'm3', 'm11', 'm21', 'm22', 'm23', 'm24']; // its main maps (11-25)
const MX_OPS = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/design/mapexec1-ops-2026-11-25.json'), 'utf8'));
const mxBy = {}; MX_OPS.forEach(o=>{ const flag = (m, c, f)=> (mxBy[m] = mxBy[m] || {})[c] = f; if(o.kind === 'add') flag(o.map, o.card, 'yes'); else { flag(o.map, o.card, 'no'); if(o.kind === 'move') flag(o.to, o.card, 'yes'); } });
const mxCommit = commits.find(c=> /^MAPEXEC1 step 2/.test(c.s));
const picks = {};
rows.filter(r=> kindOf(r) === 'map-picks' && !r.deleted && r.data).forEach(r=>{
  const id = mapOf(r), t = at(r.updated_at), main = MX_MAIN.includes(id);
  let yes = r.data.yes.slice(), no = (r.data.no || []).slice(); const log = [];
  const set = (c, f, why)=>{ const was = yes.includes(c) ? 'yes' : no.includes(c) ? 'no' : ''; if(was === f) return; yes = yes.filter(x=> x !== c); no = no.filter(x=> x !== c); if(f === 'yes') yes.push(c); else if(f === 'no') no.push(c); log.push({card: c, from: was || 'unflagged', to: f, why}); };
  const mx = mxBy[id] || {};
  if(mxCommit && mxCommit.d > t) Object.entries(mx).forEach(([c, f])=> set(c, f, 'MAPEXEC1 2026-11-25 (its picks SQL)'));
  const base = commits.find(c=> c.d <= t), then = listOf(docAt(base.h), id), now = listOf(POOLS_NOW, id);
  const later = commits.filter(c=> c.d > t).reverse();
  const by = c=>{ let inn = then.includes(c), last = null; later.forEach(k=>{ const v = listOf(docAt(k.h), id).includes(c); if(v !== inn){ last = k; inn = v; } }); return last ? last.s.split(':')[0] + ' ' + last.d.toISOString().slice(0, 10) + ' ' + last.h.slice(0, 9) : '?'; };
  now.filter(c=> !then.includes(c) && !mx[c]).forEach(c=>{ if(main && !yes.includes(c)) set(c, 'yes', 'put on the list after the row: ' + by(c)); });
  then.filter(c=> !now.includes(c) && !mx[c]).forEach(c=>{ if(yes.includes(c)) set(c, 'no', 'taken off the list after the row: ' + by(c)); });
  picks[id] = {yes, no};
  rec.picks[id] = {row: r.updated_at, side: !main, yes: yes.length, no: no.length, changes: log};
  log.forEach(l=> rec.conflicts.push({kind: 'map-picks', map: id, card: l.card, row: r.updated_at, wins: 'repo', from: l.from, to: l.to, why: l.why}));
});
const picksDoc = {_about: 'The owner\'s Map cards picks (2026-12-01, package MAPORDER1-A): per map id (main or side), the cards flagged Yes and No in the Map cards window. ' +
  'Folded from the live card_overrides __cfg:map-picks:<map> rows, with MAPEXEC1 (11-25) and the later list moves laid over them ' +
  '(tools/maporder1a_fold_2026_12_01.js). A map\'s own row (a new edit) still wins at load; arena_app.js seeds ui37Picks from this file. Targets and side-map unlock picks: none were set.',
  maps: Object.fromEntries(Object.keys(picks).sort().map(k=> [k, picks[k]]))};

// ---- write
const fmtMaps = (doc, fn)=> '{\n "_about": ' + JSON.stringify(doc._about) + ',\n "maps": {\n' + Object.keys(doc.maps).map(k=> '  ' + JSON.stringify(k) + ': ' + fn(doc.maps[k])).join(',\n') + '\n }\n}\n';
const layoutTxt = fmtMaps(layoutDoc, v=> JSON.stringify(v));
const picksTxt = fmtMaps(picksDoc, v=> '{"yes": ' + JSON.stringify(v.yes) + ', "no": ' + JSON.stringify(v.no) + '}');
JSON.parse(layoutTxt); JSON.parse(picksTxt);
rec.hand = handOk;
const summary = {layout: Object.keys(layouts).length, nodesFolded: Object.values(rec.nodes).filter(n=> !n.deleted).length, nodeTombstones: Object.values(rec.nodes).filter(n=> n.deleted).length,
  picks: Object.keys(picks).length, conflicts: rec.conflicts.length, pickChanges: rec.conflicts.filter(c=> c.kind === 'map-picks').length, handMissing: handOk.filter(h=> !h.ok).map(h=> h.map + ':' + h.key)};
rec.summary = summary;
if(!DRY){
  fs.writeFileSync(path.join(ROOT, 'canonical/map-layouts.json'), layoutTxt);
  fs.writeFileSync(path.join(ROOT, 'canonical/map-picks.json'), picksTxt);
  if(app !== appSrc) fs.writeFileSync(APP, app);
  fs.writeFileSync(REC, JSON.stringify(rec, null, 1) + '\n');
}
console.log(JSON.stringify(summary));
