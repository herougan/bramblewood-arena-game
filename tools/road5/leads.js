#!/usr/bin/env node
// 2027-01-02 (package ROAD5): one knob at a time on a fight: every card a player has met by its map as the leader (deck and Shield as they are), the same deck with no
// leader, and the Shield at 1.25 / 1.5 / 2 times its rule. Play the list with tools/road4160c/trials.js run (gauntlet.yml).
//   node tools/road5/leads.js out.json 31-7 39-7 30-3 [--shield-only | --leaders a,b,c]
'use strict';
const fs = require('fs'), path = require('path'), T = require('../road4160c/trials.js'), R = T.rules(), G = R.G, D = R.D, O = require('../opt/deckopt.js'), gm = O.loadGame(path.resolve(__dirname, '..', '..'));
const at = JSON.parse(fs.readFileSync(path.join(__dirname, '../../canonical/card-obtain-maps.json'), 'utf8')).maps, a = process.argv.slice(3), so = a.includes('--shield-only'), li = a.indexOf('--leaders'), named = li >= 0 ? a[li + 1].split(',') : null, V = [];
a.filter((x, i) => /^\d+-\d+$/.test(x) && (li < 0 || i !== li + 1)).forEach(code => { const [no, i] = code.split('-').map(Number), m = G.CONQUEST_MAPS.find(x => !x.sub && G.mapNumberOf(x.id) === no), n = m.nodes.filter(x => x.deck && /^(skirmish|elite|miniboss|boss)?$/.test(x.kind || ''))[i - 1];
  const t = G.roadCurveTarget(m.id, n), com = { map: m.id, key: n.key, code, target: Math.round(t.t * 1000) / 10, deck: n.deck }; V.push(Object.assign({ id: code + '~0', why: 'start' }, com));
  const bare = Object.assign({}, n); delete bare.shieldOverride; G.NODE_MAP_HINT.set(bare, m.id); const rule = G.ruleShieldOf(bare); console.log(code, n.name, 'leader', n.leaders, 'Shield rule', rule, 'now', n.shieldOverride == null ? 'rule' : n.shieldOverride);
  if (!named) [1, 1.25, 1.5, 2].forEach(x => { const s = Math.floor(rule * x); if (s !== (n.shieldOverride == null ? rule : n.shieldOverride)) V.push(Object.assign({ id: `${code}~s${x}`, why: `shield ${x}x = ${s}`, shieldOverride: s }, com)); });
  if (so) return; if (!named) V.push(Object.assign({ id: code + '~none', why: 'no leader', leaders: [] }, com));
  (named || Object.keys(D).filter(id => O.deckable(gm, id) && !D[id].unattainable && at[id] != null && at[id] <= no)).forEach(id => { if ((n.leaders || [])[0] !== id) V.push(Object.assign({ id: `${code}~L:${id}`, why: 'lead ' + id, leaders: [id] }, com)); }); });
fs.writeFileSync(process.argv[2], JSON.stringify({ about: 'ROAD5 leader and Shield trials (tools/road5/leads.js)', variants: V }) + '\n'); console.log(V.length, 'variants');
