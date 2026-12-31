#!/usr/bin/env node
// 2026-12-31 (package BALROAD18): card power (tools/card_balance.js) for a list of cards on GitHub's runners, behind gauntlet.yml's run / sum CLI.
//   variants file: {"variants": [{"id": "<card id>"}, ...]}; --games 100-300, --seed a number; one row a card
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.resolve(__dirname, '..', '..'), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
if (argv[0] === 'run') { const only = (arg('only', '') || '').split(',').filter(Boolean), ids = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg('variants')), 'utf8')).variants.map(v => v.id).filter(id => !only.length || only.includes(id)).filter((x, i) => i % +arg('of', 1) === +arg('shard', 0)), out = path.resolve(arg('out', 'part.jsonl')), P = path.join(ROOT, 'docs/balance/card-balance-partial.json');
  fs.appendFileSync(out, ''); if (ids.length) { cp.execFileSync(process.execPath, [path.join(ROOT, 'tools/card_balance.js'), arg('games', '100'), '--workers=' + arg('workers', '1'), '--only=' + ids.join(','), '--seed=' + (Number(arg('seed', 2211)) || 2211)], { cwd: ROOT, stdio: 'inherit' });
    JSON.parse(fs.readFileSync(P, 'utf8')).rows.filter(r => ids.includes(r.id)).forEach(r => fs.appendFileSync(out, JSON.stringify({ id: r.id, rarity: r.rarity, attack: r.attack, health: r.health, cost: r.cost, win: r.winRate, adv: r.advRate, band: r.band, verdict: r.verdict, played: r.played, games: +arg('games', 100) }) + '\n')); } }
else fs.readFileSync(argv[1], 'utf8').split('\n').filter(l => l[0] === '{').map(l => JSON.parse(l)).sort((a, b) => b.win - a.win).forEach(r => console.log(r.id.padEnd(26), r.rarity.padEnd(9), r.attack + '/' + r.health, 'win', r.win, 'adv', r.adv, 'band', JSON.stringify(r.band), r.verdict));
