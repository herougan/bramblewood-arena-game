#!/usr/bin/env node
// 2026-12-14 (package SKPREM1): SKDESIGN1's record (docs/design/skdesign1-2026-12-02.json, tests/skir1's base of a fight's leaders and showcase)
// follows the fights whose leader or showcase SKPREM1 changed (the card moved to its skill's premiere map, or a skir1 repair), with a dated note per
// fight, as CONSIST1 did. Only the fights named in the given plans (fights.<mapId:key>) are touched.
//   node tools/skprem1/skdesign_repoint_2026_12_14.js <plan.json> [<plan.json> ...] [--dry]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), REC = path.join(ROOT, 'docs/design/skdesign1-2026-12-02.json');
const B = require('../lib_bramble.js'), DRY = process.argv.includes('--dry');
const plans = process.argv.slice(2).filter(a => !a.startsWith('--')).map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
const keys = new Set([].concat(...plans.map(p => Object.keys(p.fights || {}))));
const rec = JSON.parse(fs.readFileSync(REC, 'utf8')); let n = 0;
for (const k of keys) { const [mid, key] = k.split(':'), m = B.MAPS.find(x => x.id === mid), node = m && (m.nodes || []).find(x => x.key === key);
  let r = null; for (const mm of Object.values(rec.maps)) if ((mm.fights || {})[key] && (!r)) { if (mm === rec.maps[mid] || !rec.maps[mid]) r = mm.fights[key]; }
  r = (rec.maps[mid] && (rec.maps[mid].fights || {})[key]) || r; if (!node || !r) continue;
  const lead = node.leaders || [], show = node.showcase || null, was = `${(r.leaders || []).join('+') || 'none'} / ${r.show || 'none'}`;
  if (JSON.stringify(lead) === JSON.stringify(r.leaders || []) && show === (r.show || null)) continue;
  r.leaders = lead; r.show = show; r.skprem1 = `2026-12-14 (SKPREM1): leaders / show follow the fight now (was ${was}): a card moved to the premiere map of its skill, or a tests/skir1 repair (docs/design/skprem1/)`;
  n++; console.log(k, was, '->', `${lead.join('+') || 'none'} / ${show || 'none'}`); }
if (!DRY && n) fs.writeFileSync(REC, JSON.stringify(rec, null, 1) + '\n');
console.log(n, 'fights re-pointed' + (DRY ? ' (dry)' : ''));
