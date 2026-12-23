// ROAD4160: skir1's deck rules on Maps 41-49 (tools/road50/skir1_rules.js with anyMap()) and SKSPREAD2's okDeck, every curve fight as it stands
// node tools/road4160/chk41.js [from-to]   (on a checkout; prints each fight with a break and the count)
// 2026-12-19 (BALWALL1 review): an optional map range (e.g. 21-40: every map and side map whose number, or unlock number, is in it, as the
// road measure counts them); without it, Maps 41-49 as before
const S = require('../road50/skir1_rules.js'), B = require('../lib_bramble.js'), G = B.G, SKS = require('../skspread1_2026_12_06.js');
S.anyMap(); let n = 0, bad = 0;
const R = (process.argv[2] || '').match(/^(\d+)-(\d+)$/), at = m=> Math.max(G.mapNumberOf(m.id) || 0, (G.mapUnlockNumberOf && G.mapUnlockNumberOf(m.id)) || 0);
const ids = R ? G.CONQUEST_MAPS.filter(m=> at(m) >= +R[1] && at(m) <= +R[2]).map(m=> m.id) : 'm23,m24,m6,mif,mi,m22,m10,mbb,mcm,mo'.split(',');
// 2026-12-23 (ROAD4160-C review): okDeck reads the maps up to the range's end (49 by default; it read 40 before, so every 41-49 fight passed unread)
const CEIL = R ? Math.max(40, +R[2]) : 49;
for(const id of ids){ const m = G.CONQUEST_MAPS.find(x=> x.id === id); let fl = []; try{ fl = G.roadCurveFights(m); }catch(e){ continue; }
  for(const f of fl){ n++; const b = S.breaks(id, f.key, f.deck), k = SKS.okDeck(id, f.key, f.deck, CEIL); if(b.length || !k){ bad++; console.log(id, f.key, b.join('; '), k ? '' : 'SKSPREAD2'); } } }
console.log(n, 'fights,', bad, 'with breaks');
