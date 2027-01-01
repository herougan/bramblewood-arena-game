#!/usr/bin/env node
// 2027-01-02 (package ROAD4): trials written by hand as card deltas on a fight's deck today; each prints the rule it breaks, if any (read as road4160c/trials.js reads it).
//   node tools/road4/hand.js out.json "17-2: springbok-pronker -2, ant-hill +2" "17-2: ..."     ("lead war-panther" and "shield 93" too) play them with road4160c/trials.js run / gauntlet.yml
'use strict';
const fs = require('fs'), T = require('../road4160c/trials.js'), R = T.rules(), G = R.G, out = [], start = {};
const main = {}; G.CONQUEST_MAPS.forEach(m => { const no = G.mapNumberOf(m.id); if (m.sub || no == null || no > 40) return; let i = 0; m.nodes.forEach(n => { if (n.deck && /^(skirmish|elite|miniboss|boss)?$/.test(n.kind || '')) main[no + '-' + (++i)] = [m, n]; }); });
process.argv.slice(3).forEach((x, i) => { const [c, l] = x.split(/:\s*/), [m, n] = main[c] || []; if (!n) throw new Error('no fight ' + c);
  const from = T.mapDecks(G, m.id, {}), d = Object.assign({}, n.deck), t = G.roadCurveTarget ? G.roadCurveTarget(m.id, n) : null, com = { map: m.id, key: n.key, code: c, target: t && Math.round((t.t || t) * 1000) / 10 };
  if (!start[c]) { start[c] = 1; out.push(Object.assign({ id: c + '~0', why: 'start', deck: n.deck }, com)); }
  l.split(/,\s*/).forEach(y => { const [id, k] = y.split(' '); if (id === 'lead') { com.leaders = [k]; return; } if (id === 'shield') { com.shieldOverride = +k; return; } d[id] = (d[id] || 0) + Number(k); if (!R.D[id] || d[id] < 0) throw new Error(x); if (!d[id]) delete d[id]; });
  const now = R.spread(m.id, Object.assign({}, from, { [n.key]: d })), bad = T.legal(m.id, n.key, d, Object.assign({}, from, { [n.key]: d }), from, n.kind || 'skirmish').bad; console.log(c, n.name, '|', l, '|', bad || 'legal', bad === 'SKSPREAD2' ? 'new skills per fight ' + now : '');
  out.push(Object.assign({ id: c + '~h' + (i + 1), why: l, deck: d }, com)); });
fs.writeFileSync(process.argv[2], JSON.stringify({ about: 'ROAD4 hand trials (tools/road4/hand.js)', variants: out }) + '\n');
