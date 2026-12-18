// ROAD4160: skir1's deck rules on Maps 41-49 (skir41.js: skir1_rules with any map) and SKSPREAD2's okDeck, every curve fight as it stands
const R = process.env.R || '/home/claude/wt-road4160-try';
const S = require('/home/claude/work/road4160/skir41.js'), B = require(R + '/tools/lib_bramble.js'), G = B.G, SKS = require(R + '/tools/skspread1_2026_12_06.js');
let n = 0, bad = 0;
for(const id of 'm23,m24,m6,mif,mi,m22,m10,mbb,mcm,mo'.split(',')){ const m = G.CONQUEST_MAPS.find(x=> x.id === id);
  for(const f of G.roadCurveFights(m)){ n++; const b = S.breaks(id, f.key, f.deck), k = SKS.okDeck(id, f.key, f.deck); if(b.length || !k){ bad++; console.log(id, f.key, b.join('; '), k ? '' : 'SKSPREAD2'); } } }
console.log(n, 'fights,', bad, 'with breaks');
