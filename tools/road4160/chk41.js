// ROAD4160: skir1's deck rules on Maps 41-49 (tools/road50/skir1_rules.js with anyMap()) and SKSPREAD2's okDeck, every curve fight as it stands
// node tools/road4160/chk41.js   (on a checkout; prints each fight with a break and the count)
const S = require('../road50/skir1_rules.js'), B = require('../lib_bramble.js'), G = B.G, SKS = require('../skspread1_2026_12_06.js');
S.anyMap(); let n = 0, bad = 0;
for(const id of 'm23,m24,m6,mif,mi,m22,m10,mbb,mcm,mo'.split(',')){ const m = G.CONQUEST_MAPS.find(x=> x.id === id);
  for(const f of G.roadCurveFights(m)){ n++; const b = S.breaks(id, f.key, f.deck), k = SKS.okDeck(id, f.key, f.deck); if(b.length || !k){ bad++; console.log(id, f.key, b.join('; '), k ? '' : 'SKSPREAD2'); } } }
console.log(n, 'fights,', bad, 'with breaks');
