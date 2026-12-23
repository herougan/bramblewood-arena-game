#!/usr/bin/env node
// 2026-12-23 (package PRICESTEP1): tools/pipeline/price.js prices only the table entries a new reading names, from the table as it is now.
//   1. a reading that names one entry (Daunt 2, outside its interval) changes that entry's line and nothing else, along its own curve, labelled;
//   2. a reading inside its interval, a dry run with no new readings, and a run with no --since and no earlier price step change nothing;
//   3. a typed arrow, Daunt (lasting) and a parameter name their own entries (waterBolt with its Arrow held, weaken, espritHp), not Arrow / Daunt / Esprit;
//   4. a shorthand (Kin Rally) and a trigger pair (On Spawn > Magnet) write their mult on their one line each (priceWas, priced);
//   5. the default "since" is the last price step that wrote and judged every new reading: a --dry or --keys-file run does not count.
//   6. (SKMEASURE2 review, 2026-12-24) an entry is fitted on all its readings, not only the named one: an old reading and a new one both inside the
//      new price (Daunt 1 old, Daunt 2 new: a curve through both) or the move is refused (Kin Rally 1 old, 2 new: no mult holds both);
//   7. a reading the measure left wide (converged false) moves nothing and is flagged held.
// Works on a copy of canonical/skill-costs.json and its own measures (PRICE_TABLE, PIPELINE_OUT); loads the game once for the carriers' prices.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.join(__dirname, '..'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'pricestep1-'));
process.env.PIPELINE_OUT = TMP; process.env.PRICE_TABLE = path.join(TMP, 'skill-costs.json');
const P = require('../tools/pipeline/lib.js'), PR = require('../tools/pipeline/price.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const TABLE = fs.readFileSync(path.join(ROOT, 'canonical', 'skill-costs.json'), 'utf8'), SK = {}; JSON.parse(TABLE).skills.forEach(e => { SK[e.id] = e; });
const T = require('../tools/skill_costs.js').make(JSON.parse(TABLE)), x2 = eff => { const s = T.cardS(eff, { attack: 3, health: 8 }).S; return [2 * s, 1.9 * s, 2.1 * s]; }; // twice today's price: outside its interval
const reading = (key, eff, n, m, lo, hi) => ({ key, ctx: 'global', bramble: P.CONFIG.measure.bramble, id: Object.keys(eff)[0], class: 'keyword', kind: 'measure', n, nCards: 1, cards: [], fights: 400,
  placebo: {}, test: { effects: eff, worthRuler: { m, lo, hi } }, measuredAt: '2026-12-23T00:00:00.000Z' });
async function run(results, args) {
  fs.writeFileSync(process.env.PRICE_TABLE, TABLE); P.writeJson(path.join(TMP, 'measures.json'), { results });
  const S = P.newSummary('price', []); await PR.step(args, S); return { S, text: fs.readFileSync(process.env.PRICE_TABLE, 'utf8') };
}
const lineDiff = (a, b) => { const x = a.split('\n'), y = b.split('\n'); return x.length !== y.length ? [-1] : x.map((l, i) => l === y[i] ? null : i).filter(i => i != null); };
const since = '2026-12-22T00:00:00Z', D2 = x2({ daunt: 2 }), far = { 'global|daunt=2': reading('daunt=2', { daunt: 2 }, 2, ...D2) }, inside = { 'global|kinRally=1': reading('kinRally=1', { kinRally: 1 }, 1, 3, -50, 50) };
(async () => {
  try {
    { const { S, text } = await run(Object.assign({}, far, inside), { since, pkg: 'PRICESTEP1-test' }), d = lineDiff(TABLE, text), e = d.length === 1 && d[0] >= 0 ? JSON.parse(text.split('\n')[d[0]].trim().replace(/,$/, '')) : {}, e0 = SK.daunt;
      ok(d.length === 1 && e.id === 'daunt', `1. a reading naming Daunt changes one line of the table, Daunt's (${d.length} line(s) changed)`);
      ok(S.changed.length === 1 && S.changed[0].id === 'daunt', '1. the summary lists Daunt alone: ' + S.changed.map(c => `${c.id} ${c.old} -> ${c.new}`).join(', '));
      ok(e.scale === e0.scale && e.pow === e0.pow && Math.abs(e.value * Math.pow(2, e.pow) - D2[0]) < 0.02, `1. re-scaled along its own curve from today's price (${e0.value}^${e0.pow} -> ${e.value}^${e.pow}: Daunt 2 = ${P.r2(D2[0])})`);
      ok(/^20\d\d-\d\d-\d\d \(PRICESTEP1-test, tools\/pipeline\/price\.js/.test(e.priced || '') && e.priceWas && e.priceWas.value === e0.value && !/SKILL2/.test(e.priced) && e.appliedAt && e.priced.startsWith(e.appliedAt + ': '), '1. labelled with the date and the package (priced, appliedAt), the numbers before kept (priceWas)'); }
    { const a = await run(inside, { since }); ok(a.text === TABLE && !a.S.changed.length && a.S.counts.kept === 1, '2. a reading inside its interval at today\'s price: the table unchanged');
      const b = await run(far, { dry: true, since: '2026-12-24T00:00:00Z' }); ok(b.text === TABLE && !b.S.changed.length && b.S.counts['new readings'] === 0, '2. a dry run with no new readings changes nothing (zero drift)');
      const c = await run(far, {}); ok(c.text === TABLE && !c.S.changed.length && /no earlier price step/.test(c.S.notes.join(' ')), '2. no --since and no earlier price step: nothing is new, the table unchanged'); }
    { const WB = x2({ arrow: { v: 1, type: 'water', form: 'bolt' } }), { S, text } = await run({ 'global|wb': reading('arrow={"v":1,"type":"water","form":"bolt"}', { arrow: { v: 1, type: 'water', form: 'bolt' } }, { v: 1, type: 'water', form: 'bolt' }, ...WB),
        'global|dl': reading('daunt={"v":1,"lasts":"lasting"}', { daunt: { v: 1, lasts: 'lasting' } }, { v: 1, lasts: 'lasting' }, ...x2({ daunt: { v: 1, lasts: 'lasting' } })),
        'global|eh': reading('esprit={"v":0,"hp":1}', { esprit: { v: 0, hp: 1 } }, { v: 0, hp: 1 }, ...x2({ esprit: { v: 0, hp: 1 } })) }, { dry: true, since });
      const ids = S.changed.map(c => c.id).sort(), wb = S.changed.find(c => c.id === 'waterBolt') || {};
      ok(JSON.stringify(ids) === '["espritHp","waterBolt","weaken"]', '3. Water Bolt, Daunt (lasting) and Esprit\'s Health price waterBolt, weaken and espritHp: ' + ids.join(', '));
      ok(Math.abs(+wb.new - (WB[0] - SK.arrow.value)) < 0.02, `3. Water Bolt's own part = the reading less Arrow 1 (${SK.arrow.value}): ${wb.old} -> ${wb.new}`);
      ok(text === TABLE, '3. dry: the table file unchanged'); }
    { const trig = { triggers: [{ on: 'onSpawn', do: 'magnet', amount: 1, who: 'enemy', sub: 'all' }] }, KR = x2({ kinRally: 1 }), t0 = JSON.parse(TABLE);
      const { S, text } = await run({ 'global|kinRally=1': reading('kinRally=1', { kinRally: 1 }, 1, ...KR), 'global|T:mag': Object.assign(reading('T:mag', trig, 1, ...x2(trig)), { class: 'trigger' }) }, { since, pkg: 'PRICESTEP1-test' });
      const t1 = JSON.parse(text), d = lineDiff(TABLE, text).map(i => text.split('\n')[i].split(':')[0].trim()).sort(), kr = t1.shorthands.kinRally, pr = t1.pairs['onSpawn>magnet'] || {};
      ok(JSON.stringify(S.changed.map(c => c.id).sort()) === '["pair onSpawn>magnet","shorthand kinRally"]' && d.join(' ') === '"pairs" "shorthands"', '4. Kin Rally and On Spawn > Magnet change their mult, on the shorthands and pairs lines only: ' + S.changed.map(c => `${c.id} ${c.old} -> ${c.new}`).join(', '));
      ok(kr.priceWas.mult === t0.shorthands.kinRally.mult && Math.abs(kr.mult - P.r2(2 * kr.priceWas.mult)) < 0.011 && /PRICESTEP1-test/.test(kr.priced) && pr.priceWas && /PRICESTEP1-test/.test(pr.priced), `4. Kin Rally's mult doubles from today's (${kr.priceWas.mult} -> ${kr.mult}), each keeps priceWas and priced`); }
    { P.writeJson(path.join(TMP, 'price-2026-12-22-0900.json'), { status: 'ok', args: [], started: '2026-12-22T01:00:00.000Z' });
      P.writeJson(path.join(TMP, 'price-2026-12-24-0900.json'), { status: 'ok', args: ['--keys-file', 'k.json'], started: '2026-12-24T01:00:00.000Z' });
      P.writeJson(path.join(TMP, 'price-2026-12-24-1000.json'), { status: 'ok', args: ['--dry'], started: '2026-12-24T02:00:00.000Z' });
      const { S } = await run(far, { dry: true }); ok(S.inputs.since === '2026-12-22T01:00:00.000Z' && S.changed.length === 1 && S.changed[0].id === 'daunt', `5. a later --keys-file or --dry run is not the last write: the default run still sees the 12-23 reading (since ${S.inputs.since})`); }
    { const S1 = T.cardS({ daunt: 1 }, { attack: 3, health: 8 }).S, D = x2({ daunt: 2 }), K1 = T.cardS({ kinRally: 1 }, { attack: 3, health: 8 }).S, KR2 = x2({ kinRally: 2 }), kf = path.join(TMP, 'keys.json');
      fs.writeFileSync(kf, JSON.stringify(['global|daunt=2', 'global|kinRally=2']));
      const old = { 'global|daunt=1': reading('daunt=1', { daunt: 1 }, 1, S1, S1 - 0.1, S1 + 0.1), 'global|kinRally=1': reading('kinRally=1', { kinRally: 1 }, 1, K1, K1 - 0.1, K1 + 0.1) };
      const { S, text } = await run(Object.assign({ 'global|daunt=2': reading('daunt=2', { daunt: 2 }, 2, ...D), 'global|kinRally=2': reading('kinRally=2', { kinRally: 2 }, 2, ...KR2) }, old), { 'keys-file': kf, pkg: 'PRICESTEP1-test' });
      const T2 = require('../tools/skill_costs.js').make(JSON.parse(text)), d1 = T2.cardS({ daunt: 1 }, { attack: 3, health: 8 }).S, d2 = T2.cardS({ daunt: 2 }, { attack: 3, health: 8 }).S, t1 = JSON.parse(text);
      ok(S.changed.some(c => c.id === 'daunt') && Math.abs(d1 - S1) <= 0.1 && d2 >= D[1] - 0.01 && d2 <= D[2] + 0.01, `6. Daunt fitted on the old Daunt 1 reading and the new Daunt 2: both inside the new price (Daunt 1 ${P.r2(d1)} in ${P.r2(S1)} +/- 0.1, Daunt 2 ${P.r2(d2)} in [${P.r2(D[1])}, ${P.r2(D[2])}])`);
      ok(!S.changed.some(c => /kinRally/.test(c.id)) && t1.shorthands.kinRally.mult === JSON.parse(TABLE).shorthands.kinRally.mult && S.flagged.some(f => /kinRally/.test(f.id) && /no price on its curve holds every reading/.test(f.why)), '6. Kin Rally: no mult holds the old Kin Rally 1 and the new Kin Rally 2: the move is refused, listed, the table unchanged'); }
    { const { S, text } = await run({ 'global|daunt=2': Object.assign(reading('daunt=2', { daunt: 2 }, 2, ...D2), { converged: false }) }, { since, pkg: 'PRICESTEP1-test' });
      ok(text === TABLE && !S.changed.length && S.flagged.some(f => f.id === 'global|daunt=2' && /interval still wide/.test(f.why)), '7. a wide reading (converged false) moves nothing and is flagged held'); }
  } finally { fs.rmSync(TMP, { recursive: true, force: true }); }
  console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
