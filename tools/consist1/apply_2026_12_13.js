'use strict';
// 2026-12-13 (package CONSIST1, owner 12-13 22:34 "make sure to update everything"): applies a CONSIST1 plan (docs/design/consist1/plan-*.json):
//   source   {card: "mapId:node"}       the card becomes that fight's skirmish-exclusive first-clear card (cards.json source {kind:'map', id, node})
//   firstPack {"mapId:node": card|null} SKIRMISH_FIRST_PACK_CARDS rows (added, replaced, or removed with null)
//   freePack {"mapId:node": pack|null}  SKIRMISH_FIRST_PACKS rows; autoFree: an old source fight left paying nothing gets its season's pack (RW3 GD2-4)
//   lists    {mapId: {add, del, specialAdd, specialDel, sub: {submapId: {add, del}}, why}}   canonical/map-pools.json (a dated _changes line each)
//   pack     {card: mapId}                 (SKPREM1) the card becomes a basic-pack card of that map;  --stamp '<date> (<pkg>)' names another package
//   fights   {"mapId:key": {swap, deck, leaders, showcase, name, icon, why}}   the fight line in arena_app.js, scoped to its map, with a dated note
// Checks before writing (--dry prints only): a pack card paid once, on its map's pool, a pack source; the swaps find their cards.
//   node tools/consist1/apply_2026_12_13.js <plan.json> [--dry]
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const B = require('../lib_bramble.js'), G = B.G;
const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), DRY = process.argv.includes('--dry');
const STAMP = process.argv.includes('--stamp') ? process.argv[process.argv.indexOf('--stamp') + 1] : '2026-12-13 (CONSIST1)'; // 2026-12-14 (SKPREM1): --stamp '<date> (<pkg>)' for another package's plan
const cards = J('canonical/cards.json'), by = Object.fromEntries(cards.map(c => [c.id, c]));
const poolsFile = J('canonical/map-pools.json'), pools = poolsFile.maps;
let app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
const FPC = new Function(B.grab('SKIRMISH_FIRST_PACK_CARDS') + '; return SKIRMISH_FIRST_PACK_CARDS;')();
const FP = new Function(B.grab('SKIRMISH_FIRST_PACKS') + '; return SKIRMISH_FIRST_PACKS;')();
const mapOf = id => B.MAPS.find(m => m.id === id), nodeOf = (mid, key) => { const m = mapOf(mid); return m && (m.nodes || []).find(n => n.key === key); };
const label = (mid, key) => { const m = mapOf(mid), n = nodeOf(mid, key); return `Map ${G.mapNumberOf(mid)} ${m ? m.name : mid} ${key}${n ? ' ' + n.name : ''}`; };
const errs = [], log = [];
const SEASON = {1: 'bronze', 2: 'silver', 3: 'gold', 4: 'rimefire', 5: 'gloomroot'};
const seasonPack = mid => SEASON[Math.min(5, Math.max(1, G.packTierOfMapNumber(G.mapUnlockNumberOf(mid)) || 1))];
const poolList = mid => { const e = pools[mid]; if (e) return (e.cards || []).concat(e.special || []);
  for (const [top, x] of Object.entries(pools)) if (x.submaps && x.submaps[mid]) return x.submaps[mid].concat(x.special || []); return []; };

// ---- 1. sources
const oldSrc = {};
Object.entries(plan.source || {}).forEach(([id, at]) => { const c = by[id], [mid, key] = at.split(':');
  if (!c) return errs.push('source: no card ' + id); if (!nodeOf(mid, key)) return errs.push('source: no fight ' + at);
  const s = c.source || {}; oldSrc[id] = s; if (s.kind === 'map' && s.id === mid && s.node === key) return;
  c.source = {kind: 'map', id: mid, node: key};
  const was = s.kind === 'map' ? `the reward of ${label(s.id, s.node)}` : `a ${s.kind} card${s.tier != null ? ' (tier ' + s.tier + ')' : ''}`;
  c.creatorNote = (c.creatorNote || '').replace(/\s*$/, '') + ` ${STAMP}: the first-clear card of ${label(mid, key)} (was ${was}), so it is obtainable on the first Maps 0-40 map that lists it.`;
  log.push(`source ${id}: ${JSON.stringify(s)} -> ${at}`); });

// 2026-12-14 (SKPREM1): pack {card: mapId}: the card becomes a basic-pack card of that map (a first-clear card moved to a later map's list;
// its old fight is then left paying nothing unless the plan names a firstPack / freePack row, or autoFree)
Object.entries(plan.pack || {}).forEach(([id, mid]) => { const c = by[id]; if (!c) return errs.push('pack: no card ' + id); if (!pools[mid]) return errs.push('pack: no main map ' + mid);
  const s = c.source || {}; oldSrc[id] = s; const tier = G.packTierOfMapNumber(G.mapNumberOf(mid)) || 1;
  c.source = {kind: 'pack', tier, map: mid};
  c.creatorNote = (c.creatorNote || '').replace(/\s*$/, '') + ` ${STAMP}: a basic-pack card of ${label(mid, '')} (was ${s.kind === 'map' ? 'the reward of ' + label(s.id, s.node) : 'a ' + s.kind + ' card'}).`;
  log.push(`pack ${id}: ${JSON.stringify(s)} -> pack ${tier} ${mid}`); });

// ---- 2. first-clear pack cards
const fpc = Object.assign({}, FPC), fpcRows = {};
Object.entries(plan.firstPack || {}).forEach(([k, id]) => { fpcRows[k] = id; if (id == null) delete fpc[k]; else fpc[k] = id; });
const exclAt = {}; cards.forEach(c => { const s = c.source || {}; if (s.kind === 'map') (exclAt[s.id + ':' + s.node] = exclAt[s.id + ':' + s.node] || []).push(c.id); });
Object.entries(fpcRows).forEach(([k, id]) => { if (id == null) return; const [mid, key] = k.split(':'), c = by[id];
  if (!nodeOf(mid, key)) errs.push('firstPack: no fight ' + k);
  if (!c || (c.source || {}).kind !== 'pack') errs.push(`firstPack ${k}: ${id} is not a pack card`);
  if (!poolList(mid).includes(id)) errs.push(`firstPack ${k}: ${id} not on ${mid}'s pool`);
  if (Object.entries(fpc).some(([k2, v]) => v === id && k2 !== k)) errs.push(`firstPack ${k}: ${id} is paid by another fight too`);
  if (exclAt[k]) errs.push(`firstPack ${k}: the fight pays an exclusive card (${exclAt[k].join(', ')})`); });
// a pack card made an exclusive must not stay a first-clear pack card anywhere
Object.keys(plan.source || {}).forEach(id => Object.entries(fpc).forEach(([k, v]) => { if (v === id) errs.push(`source ${id}: still the first-clear pack card of ${k}`); }));

// ---- 3. free packs
const fp = Object.assign({}, FP), fpRows = {};
Object.entries(plan.freePack || {}).forEach(([k, v]) => { fpRows[k] = v; if (v == null) delete fp[k]; else fp[k] = {kind: 'free', id: v}; });
if (plan.autoFree) Object.entries(oldSrc).forEach(([id, s]) => { if (s.kind !== 'map') return; const k = s.id + ':' + s.node;
  if ((exclAt[k] || []).length || fpc[k] || fp[k]) return; const n = nodeOf(s.id, s.node); if (n && n.firstPack) return;
  fp[k] = {kind: 'free', id: seasonPack(s.id)}; fpRows[k] = {auto: true, pack: fp[k].id, gone: id}; });
// a fight that now pays a card keeps no free pack row that was only the fallback
Object.keys(fp).forEach(k => { if (((exclAt[k] || []).length || fpc[k]) && FP[k] && !(k in (plan.freePack || {}))) { /* kept as is: RW3 rows on fights with cards are the owner's */ } });

// ---- 4. lists
const listChanges = [];
Object.entries(plan.lists || {}).forEach(([mid, v]) => { const e = pools[mid]; if (!e) return errs.push('lists: no pool ' + mid);
  (v.add || []).forEach(id => { if (!by[id]) return errs.push('lists: no card ' + id); if (e.cards.includes(id)) return; e.cards.push(id); listChanges.push(`${STAMP} add ${id} on ${mid}: ${v.why}`); });
  (v.del || []).forEach(id => { const i = e.cards.indexOf(id); if (i < 0) return errs.push(`lists ${mid}: ${id} not on the list`); e.cards.splice(i, 1); listChanges.push(`${STAMP} drop ${id} off ${mid}: ${v.why}`); });
  (v.specialDel || []).forEach(id => { const i = (e.special || []).indexOf(id); if (i < 0) return errs.push(`lists ${mid}: ${id} not on special`); e.special.splice(i, 1); listChanges.push(`${STAMP} drop ${id} off ${mid} special: ${v.why}`); });
  Object.entries(v.sub || {}).forEach(([sm, w]) => { const l = (e.submaps || {})[sm]; if (!l) return errs.push(`lists ${mid}: no submap ${sm}`); // 2026-12-14 (SKPREM1): a submap's list
    (w.del || []).forEach(id => { const i = l.indexOf(id); if (i < 0) return errs.push(`lists ${mid}/${sm}: ${id} not on the list`); l.splice(i, 1); listChanges.push(`${STAMP} drop ${id} off ${mid}/${sm}: ${v.why}`); });
    (w.add || []).forEach(id => { if (!by[id]) return errs.push('lists: no card ' + id); if (!l.includes(id)) { l.push(id); listChanges.push(`${STAMP} add ${id} on ${mid}/${sm}: ${v.why}`); } }); });
  (v.specialAdd || []).forEach(id => { if (!by[id]) return errs.push('lists: no card ' + id); e.special = e.special || []; if (!e.special.includes(id)) e.special.push(id); listChanges.push(`${STAMP} add ${id} on ${mid} special: ${v.why}`); }); });

// ---- 5. fight lines
const fightEdits = [];
Object.entries(plan.fights || {}).forEach(([k, v]) => { const [mid, key] = k.split(':'), n = nodeOf(mid, key); if (!n) return errs.push('fights: no fight ' + k);
  let d = Object.assign({}, n.deck);
  if (v.deck) d = Object.assign({}, v.deck);
  Object.entries(v.swap || {}).forEach(([a, b]) => { if (!d[a]) return errs.push(`fights ${k}: no ${a} in the deck`); if (!by[b]) return errs.push('fights: no card ' + b); d[b] = (d[b] || 0) + d[a]; delete d[a]; });
  const size = o => Object.values(o).reduce((s, x) => s + x, 0); if (size(d) !== size(n.deck)) errs.push(`fights ${k}: size ${size(n.deck)} -> ${size(d)}`);
  [].concat(v.leaders || [], v.showcase ? [v.showcase] : []).forEach(id => { if (!by[id]) errs.push(`fights ${k}: no card ${id}`); });
  fightEdits.push({mid, key, n, deck: d, v}); });

if (errs.length) { console.log('ERRORS\n  ' + errs.join('\n  ')); process.exit(1); }
console.log(log.join('\n'));
console.log(`firstPack rows ${Object.keys(fpcRows).length}, free-pack rows ${Object.keys(fpRows).length} (${Object.values(fpRows).filter(x => x && x.auto).length} auto), list changes ${listChanges.length}, fights ${fightEdits.length}`);
Object.entries(fpRows).forEach(([k, v]) => console.log('  free', k, JSON.stringify(v)));
if (DRY) { console.log('dry run: nothing written'); process.exit(0); }

// ---- write arena_app.js tables
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function setRow(endMarker, k, valueSrc, comment){
  const end = app.indexOf(endMarker), start = app.lastIndexOf('{\n', end); const re = new RegExp(`\\n  '${esc(k)}': [^\\n]*`);
  const body = app.slice(start, end), m = body.match(re), row = valueSrc == null ? '' : `\n  '${k}': ${valueSrc}, // ${STAMP}: ${comment}`;
  if (m) app = app.slice(0, start) + body.replace(m[0], row) + app.slice(end);
  else { const close = app.lastIndexOf('\n};', end); app = app.slice(0, close) + row + app.slice(close); } }
Object.entries(fpcRows).forEach(([k, id]) => { const [mid, key] = k.split(':');
  setRow('/* GD5-TABLE-END */', k, id == null ? null : `'${id}'`, `${label(mid, key)}: a pack card new on the map's list (GD-5 house pattern of Maps 0-21)` + (FPC[k] && FPC[k] !== id ? ` (was ${FPC[k]}, first obtainable on a later map)` : '')); });
Object.entries(fpRows).forEach(([k, v]) => { const [mid, key] = k.split(':'), id = v && v.auto ? v.pack : v;
  setRow('/* RW3-PACKS-END */', k, id == null ? null : `{kind:'free', id:'${id}'}`, v && v.auto ? `${v.gone} is now the first-clear card of an earlier map (its reward went with it); the season's free pack in its place (RW3 GD2-4)` : `${label(mid, key)}: free pack`); });

// ---- write the fight lines (scoped to the map's block)
fightEdits.forEach(({mid, key, n, deck, v}) => {
  const at = app.indexOf(`{ id:"${mid}",`); if (at < 0) throw new Error('no map ' + mid);
  const re = new RegExp(`\\{ ?key:\\s*['"]${esc(key)}['"],[^\\n]*`, 'g'); re.lastIndex = at; const m = re.exec(app); if (!m) throw new Error('no line ' + key);
  let line = m[0]; const was = [];
  if (JSON.stringify(deck) !== JSON.stringify(n.deck)) { line = line.replace(/deck:\{[^}]*\}/, 'deck:' + JSON.stringify(deck)); was.push('deck (was ' + JSON.stringify(n.deck) + ')'); }
  if (v.leaders) { was.push(`leader ${v.leaders.join('+')} (was ${(n.leaders || []).join('+') || 'none'})`); line = /leaders:\[[^\]]*\]/.test(line) ? line.replace(/leaders:\[[^\]]*\]/, 'leaders:' + JSON.stringify(v.leaders)) : line.replace(/deck:/, 'leaders:' + JSON.stringify(v.leaders) + ', deck:'); }
  if (v.showcase) { was.push(`showcase ${v.showcase} (was ${n.showcase || 'none'})`); line = /showcase:"[^"]*"/.test(line) ? line.replace(/showcase:"[^"]*"/, 'showcase:' + JSON.stringify(v.showcase)) : line.replace(/deck:/, 'showcase:' + JSON.stringify(v.showcase) + ', deck:'); }
  if (v.name) { was.push(`name ${v.name} (was ${n.name})`); line = line.replace(/name:"[^"]*"/, 'name:' + JSON.stringify(v.name)); }
  if (v.icon) line = line.replace(/icon:"[^"]*"/, 'icon:' + JSON.stringify(v.icon));
  line = line.replace(/(deck:\{[^}]*\})/, `$1 /* ${STAMP}: ${v.why}; ${was.join('; ')} */`);
  app = app.slice(0, m.index) + line + app.slice(m.index + m[0].length); });
fs.writeFileSync(path.join(ROOT, 'arena_app.js'), app);

// ---- write cards.json (ASCII, indent 2) and map-pools.json (indent 1, UTF-8)
const asciiJson = o => JSON.stringify(o, null, 2).replace(/[\u0080-￿]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')) + '\n';
if (Object.keys(plan.source || {}).length || Object.keys(plan.pack || {}).length) fs.writeFileSync(path.join(ROOT, 'canonical/cards.json'), asciiJson(cards));
if (listChanges.length) { poolsFile._changes = (poolsFile._changes || []).concat(listChanges); fs.writeFileSync(path.join(ROOT, 'canonical/map-pools.json'), JSON.stringify(poolsFile, null, 1) + '\n'); }
console.log('written: arena_app.js' + (Object.keys(plan.source || {}).length || Object.keys(plan.pack || {}).length ? ', canonical/cards.json' : '') + (listChanges.length ? ', canonical/map-pools.json' : ''));
