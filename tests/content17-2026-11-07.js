#!/usr/bin/env node
// 2026-11-07 (package CONTENT17, owner 23:55: "More Claude recommendations per map (maybe up to 15 per map) ... I can't fit arrow-ers in Maps 0-20
// much ... where are the yeti hunters?"):
//   1  canonical/claude-new-cards.json content17: every map and submap of Maps 0-20 has 1-15 picks in 2+ theme groups, the first group the
//      map's current theme; every pick id is a card, labelled melee / ranged / none by canonical/skill-delivery.json, existing or new;
//      no pick is on its own map's lists; every map has a ranged pick; THEME5's and SKILLREC1's picks are kept
//   2  the new cards: in cards.json, awaitingSource + unattainable, on no list and in no pack's extras, two skills at most, inside the budget
//      at Level 1 with their proposed map's term (tools/skill_costs.js budget), unique numericIds, named and flavoured in the 12 packs, an
//      art prompt each (a background, no banned or weapon words); no existing card changed (only appended at the end)
//   3  the Map cards window: c17McGroups reads content17 inside the Claude New section, at most 15, small theme headings, ranged mark, the
//      build bakes content17 in (assemble_arena.py, index.html), the three TX keys with rows in the 12 packs
//   4  the design note for Maps 21+ (15-20 concepts) and the card-ideas rows (yeti hunters); a dry run of the tool reports no problem
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), R = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'), J = f=> JSON.parse(R(f));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
if(!process.argv.includes('--world=half')) process.argv.push('--world=half');
const C17 = require(path.join(ROOT, 'tools', 'content17_2026_11_07.js'));
const RD = require('./lib/redesign.js'), { redesigned, MADE_OBTAINABLE, listAdded } = RD;
const cards = J('canonical/cards.json'), by = Object.fromEntries(cards.map(c=> [c.id, require('../bramblewood-skillparams.js').expandDef(c)])); // ENG39 (2026-11-09): kinds read as their old keys (Ice Arrow is Arrow {type: ice})
// 2026-12-03 (TESTFIX24): BIOAUDIT1 (12-02, owner's standing order) put picks on lists by dated swaps in map-pools.json (Shell-drop Gull on mc,
// Marula Monkey on m5, Pinecone Crossbill on mt, Owl Fletcher on mv): such a card is listed and sourced on purpose
const BIO_SWAPS = J('canonical/map-pools.json')._changes.map(x=> x.match(/^2026-12-0\d BIOAUDIT1 (\S+) \(Map \d+\) \w+: \S+ -> (\S+)/)).filter(Boolean);
const bioSwap = (m, id)=> BIO_SWAPS.some(x=> x[1] === m && x[2] === id), placedByBio = id=> b2c(id) || (BIO_SWAPS.some(x=> x[2] === id) && !!(by[id] && by[id].source) && /\(BIOAUDIT1\): takes/.test(by[id].creatorNote || '')) || (!!(by[id] && by[id].source) && /2026-12-05 \(BIOME2-B\) \(owner BIOME2-1 a, 12-05 21:17\): placed on/.test(by[id].creatorNote || '')) /* 2026-12-05 (BIOME2-B): a card it placed on Maps 34-36 */;
const b2c = id => !!(by[id] && by[id].source) && /2026-12-06 \(BIOME2-C\): (placed on|moved|joins|Quiet Summit|Ice Hollow|Volcano|new card)/.test(by[id].creatorNote || ''); // 2026-12-06 (BIOME2-C): a card its moves / placements put on a list
// 2026-12-18 (TESTDEBT4): later packages placed CONTENT17's cards and listed several picks (MAPORDER1-D's CARDMAP1 12-01, BIOAUDIT1 12-02, SKMAP1-CARDS / SKMAP2-CARDS
// 12-12..13 owner 12-12 01:56, BALROAD14 / BALROAD15 12-17; card placement is Claude's since owner 12-14 22:14). Taken up = a dated placement: a map-pools _changes record
// (from 11-12, after the picks) that adds the card to that map, or the card's own dated "placed on the <map> list" / "placed from no list" / "takes ... place on" note.
// A card listed with no such record still fails (Yeti Tracker and Musk Ox Matriarch on m6: MAPS4060-DATA1's whole-list record, TESTDEBT4-B42)
const ADDS = []; J('canonical/map-pools.json')._changes.forEach(x=>{ const d = x.slice(0, 10); if(d < '2026-11-12') return;
  for(const m of x.matchAll(/(?:^|[;:] )([a-z][a-z0-9]*) \+([a-z0-9,-]+)/g)) m[2].split(',').filter(Boolean).forEach(id=> ADDS.push([m[1], id]));
  const a = x.match(/ add ([a-z0-9-]+) on ([a-z0-9]+)[ :]/); if(a) ADDS.push([a[2], a[1]]);
  const w = x.match(/\) [a-z0-9-]+ -> ([a-z0-9-]+) on ([a-z0-9]+)[ :]/); if(w) ADDS.push([w[2], w[1]]);
  const c = x.match(/ ([a-z][a-z0-9]*) \(Map \d+\) cards: [a-z0-9-]+ -> ([a-z0-9-]+)/); if(c) ADDS.push([c[1], c[2]]);
  const k = x.match(/ CARDMAP1 ([a-z][a-z0-9]*) \(Map \d+\): (.*)$/); if(k) for(const q of k[2].split(';')[0].matchAll(/ \+([a-z0-9-]+)/g)) ADDS.push([k[1], q[1]]); }); // MAPORDER1-D's CARDMAP1 lines: "<map> (Map N): ... +id +id -id; ..." 
const noteOn = (id, m)=> new RegExp(`2026-12-\\d\\d \\((SKMAP1-CARDS, owner 12-12 01:56|SKMAP2-CARDS, owner table 12-13)\\): [^.]*placed on the ${m} list`).test((by[id] || {}).creatorNote || '');
const famOf = m=> { const top = parent[m] || m; return [m, top].concat(Object.keys((POOLS[top] || {}).submaps || {})); };
const listedLater = (m, id)=> famOf(m).some(x=> ADDS.some(([am, aid])=> am === x && aid === id) || noteOn(id, x));
const placedNote = id=> /2026-12-\d\d \((SKMAP1-CARDS, owner 12-12 01:56|SKMAP2-CARDS, owner table 12-13|BIOAUDIT1)\)[^.]*(placed on the \w+ list|placed from no list|takes [^.]*place on)/.test((by[id] || {}).creatorNote || '');
const liveNow = id=> !!(by[id] && by[id].source && !by[id].awaitingSource && !by[id].unattainable && (by[id].source.kind === 'clan' /* 2027-01-01 (DATAFIX1): a clan booster's own card (SUBDROP1-2) */ || placedNote(id) || ADDS.some(([, aid])=> aid === id)));
const POOLS = J('canonical/map-pools.json').maps, DELIV = J('canonical/skill-delivery.json'), CN = J('canonical/claude-new-cards.json');
const LMP = require(path.join(ROOT, 'tools', 'lib_map_pools.js'));
const isRanged = c=> Object.keys(c.effects || {}).some(k=> DELIV.delivery[k] === 'ranged' || (DELIV.swing || []).includes(k));
const newIds = new Set(C17.NEW.map(s=> s.id));

// ---- 1. the picks ----------------------------------------------------------------------------------------------------------------
const c17 = CN.content17 || {};
ok(CN.theme5 && Object.keys(CN.theme5).length >= 29 && CN.skillrec && Object.keys(CN.skillrec).length >= 33, '1: THEME5 and SKILLREC1 picks kept');
const MAPS = ['m1', 'mtut', 'mf', 'mb', 'mc', 'm2', 'mw', 'm8', 'mp', 'mu', 'mg', 'm4', 'mz', 'mk', 'm7', 'm10', 'mj', 'mh', 'mq', 'mr', 'ms', 'm5', 'ml', 'mv', 'mt', 'mn', 'm6', 'md', 'my', 'm3', 'mpd', 'm11', 'me', 'mx'];
ok(MAPS.every(m=> C17.MAPS.some(x=> x[0] === m)) && C17.MAPS.length === MAPS.length, '1: the tool covers the 34 maps and submaps of Maps 0-20');
const parent = {}; Object.entries(POOLS).forEach(([k, e])=> Object.keys(e.submaps || {}).forEach(s=> parent[s] = k));
const ownLists = m=>{ const top = parent[m] || m, e = POOLS[top] || {}; return new Set([].concat(e.cards || [], e.special || [], ...Object.values(e.submaps || {}))); };
// 2026-11-11 (LISTFIX3): the 11-11 lists (SKIR1, owner 00:16: his Yes picks, Claude's admin adds and THEME8 suggestions) took up some of these
// picks; a pick on its map's list is fine when one of those three put it there (was: no pick on its own map's lists)
const appSrc = R('arena_app.js'), grabC = n=> JSON.parse((appSrc.match(new RegExp('const ' + n + ' = (\\{.*?\\});\\n')) || [0, '{}'])[1]);
const OWN1113 = new Set(Object.values(Object.assign({}, require('../docs/balance/list1/fold-2026-11-13.json').main, require('../docs/balance/list1/fold-2026-11-13.json').side)).flatMap(r=> r.ownerYes || [])); // 2026-11-13 TESTFIX3: LIST1's owner Yes picks; a card he picked that is still awaiting its source (placement) may be on a list
const PICKS = J('docs/design/map-picks-owner-2026-11-11.json').maps, ADMIN = grabC('UI47_ADMIN_ADD'), SUGGEST = grabC('UI47_SUGGEST');
// 2026-11-12 (TESTFIX1): SKIR3's lists are the owner's 11-12 picks (+ its own adds / top-ups, docs/balance/skir3/lists-2026-11-12.json): they took up more of these picks, so they count as a source too
const PICKS12 = J('docs/design/map-picks-owner-2026-11-12.json').maps, S3 = J('docs/balance/skir3/lists-2026-11-12.json'), s3adds = x=> Array.isArray(x) ? x : Object.keys(x || {});
// a side list also Carries cards of earlier maps (SKIR3 top-ups), so a card any map's 11-12 Yes picks hold counts as taken up
const SG11 = J('docs/design/map-suggestions-2026-11-11.json').submaps; // THEME8's side-map suggestions (the side lists' NEW! cards come from them)
const anyYes12 = id=> Object.values(PICKS12).some(e=> (e.yes || []).includes(id));
// 2026-12-01 (MAPORDER1-D): the CARDMAP1 lists (owner CARDMAP1-1 a / -3 a) take up picks too: a card they list on a map (or its side maps)
const CM1 = J('docs/design/cardmap1-2026-11-30.json'), CM1L = {}; for(let n = 0; n <= 40; n++){ const e = CM1[n]; CM1L[e.mapId] = [].concat(e.cards, e.carried, e.special); } Object.entries(CM1.sideMaps).forEach(([k, e])=>{ CM1L[k] = [].concat(e.cards || [], e.carried || []); });
const CM1ALL = new Set([].concat(...Object.values(CM1L)));
const tookUp = (m, id)=>{ const top = parent[m] || m, subs = Object.keys((POOLS[top] || {}).submaps || {}); return subs.concat(m, top).some(x=> (CM1L[x] || []).includes(id)) || anyYes12(id) || subs.concat(m).some(x=> ((SG11[x] || {}).suggest || []).concat((SG11[x] || {}).carried || []).includes(id)) || [(PICKS[top] || {}).yes, (PICKS12[top] || {}).yes, ...subs.map(s=> (PICKS12[s] || {}).yes), s3adds((S3.main[top] || {}).claudeAdds), ...subs.map(s=> s3adds((S3.side[s] || {}).claudeAdds)), ADMIN[top], SUGGEST[top], ...subs.map(s=> SUGGEST[s])].some(l=> (l || []).includes(id)); };
let total = 0, ranged = 0;
MAPS.forEach(m=>{
  const e = c17[m]; ok(!!(e && Array.isArray(e.groups)), `${m}: has content17 groups`); if(!e || !e.groups) return;
  const picks = e.groups.flatMap(g=> g.picks || []); total += picks.length;
  ok(picks.length >= 1 && picks.length <= 15, `${m}: 1-15 picks (${picks.length})`);
  ok(e.groups.length >= 2 && e.groups.every(g=> typeof g.theme === 'string' && g.theme.trim() && (g.picks || []).length), `${m}: 2+ named theme groups, none empty`);
  ok(e.groups[0].current === true && e.groups.filter(g=> g.current).length === 1, `${m}: the first group is the current theme, the others alternatives`);
  ok(new Set(picks.map(p=> p.id)).size === picks.length, `${m}: no card twice`);
  const lists = ownLists(m);
  picks.forEach(p=>{ const c = by[p.id]; ok(!!c, `${m}: ${p.id} is in cards.json`); if(!c) return;
    const want = isRanged(c) ? 'ranged' : (Number(c.attack) > 0 ? 'melee' : 'none');
    // FIX12 (2026-11-10): ENG40 (owner ENG34-1 b "reach counts as melee") made Reach melee again; CONTENT17 stored 'ranged' for its Reach
    // throwers, and the Map cards window reads the live delivery now (c17LiveDelivery), so that stored label is stale, not wrong
    const eng40Reach = p.delivery === 'ranged' && want === 'melee' && c.effects.reach === true;
    // 2026-11-18 (TESTFIX): the redesign (OWN-1117-3) re-set some picks' skills; the window shows the live delivery (c17LiveDelivery), so their stored label is stale, not wrong
    const redone = p.delivery !== want && redesigned(p.id); if(redone) p.delivery = want;
    ok(p.delivery === want || eng40Reach, `${m}: ${p.id} delivery ${p.delivery} (skill-delivery says ${want})`);
    if(eng40Reach) p.delivery = want; // the live label, for the ranged count below
    ok(p.source === (newIds.has(p.id) ? 'new' : 'existing'), `${m}: ${p.id} source ${p.source}`);
    ok(typeof p.why === 'string' && p.why.trim().length > 3, `${m}: ${p.id} has a why`);
    ok(!lists.has(p.id) || tookUp(m, p.id) || MADE_OBTAINABLE.has(p.id) || listAdded(parent[m] || m, p.id) /* 2026-11-18 (TESTFIX): FOLD6 listed it */ || bioSwap(m, p.id) /* 2026-12-03 (TESTFIX24) */ || b2c(p.id) /* 2026-12-06 (BIOME2-C) */ || (m === 'm6' && p.id === 'harp-seal-pup' && ((J('canonical/map-pools.json').maps.m6 || {}).submaps || {}).mif /* 2026-12-05 (BIOME2-B): the Ice Floes (a side map of m6) lists it */) || listedLater(m, p.id) /* 2026-12-18 (TESTDEBT4): a later dated placement took the pick up */, `${m}: ${p.id} is not already on this map's lists (or the 11-11 picks / adds / suggestions put it there)`); });
  const r = picks.filter(p=> p.delivery === 'ranged').length; ranged += r; ok(r >= 1, `${m}: at least one ranged pick`);
});
ok(total >= 34 * 8, `1: ${total} picks in all, ${ranged} ranged`);

// ---- 2. the new cards ------------------------------------------------------------------------------------------------------------
const SC = require(path.join(ROOT, 'tools', 'skill_costs.js')), T = SC.make(J('canonical/skill-costs.json'));
const listed = LMP.listedIds({maps: POOLS}), extras = J('canonical/pack-extras.json');
const mapN = Object.fromEntries(C17.MAPS.map(x=> [x[0], x[2]]));
ok(new Set(cards.map(c=> c.numericId)).size === cards.length, '2: numericIds are unique');
ok(C17.NEW.length >= 15, `2: ${C17.NEW.length} new cards`);
const prompts = R('docs/art-style-prompts.md'), BANNED = ['no clothes', 'spiked', 'studded', 'monitor', 'sperm', 'corpse', 'sword', 'spear', 'axe', 'dagger', 'bow and arrow', 'weapon', 'blade', 'trident', 'harpoon', 'sling', 'arrow', 'dart'];
const CODES = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'];
const packs = CODES.map(code=> ({code, cards: J(`lang/cards/${code}.json`), ui: J(`lang/ui/${code}.json`), main: J(`lang/${code}.json`)}));
// 2026-11-27 (package TESTFIX12): was a count of how many cards may follow ours (every later append broke it: NEWCARDS1's 14), and its
// second half was always true. Now: our cards are one block in C17.NEW order, every card before it numbered below it (none inserted or
// moved in), every card after it numbered above it (later appends only).
const blk = cards.map((c, i)=> newIds.has(c.id) ? i : -1).filter(i=> i >= 0), nids = blk.map(i=> cards[i].numericId);
ok(blk.length === C17.NEW.length && blk[blk.length - 1] - blk[0] + 1 === blk.length && blk.map(i=> cards[i].id).join() === C17.NEW.map(s=> s.id).join()
  && cards.slice(0, blk[0]).every(c=> c.numericId < Math.min(...nids)) && cards.slice(blk[blk.length - 1] + 1).every(c=> c.numericId > Math.max(...nids)), '2: the new cards are appended at the end');
C17.NEW.forEach(s=>{ const c = by[s.id]; ok(!!c, `${s.id}: in cards.json`); if(!c) return;
  // 2026-12-01 (MAPORDER1-D): PACKS2 (owner 12-01 07:48) placed some: a pack card, a pack-only extra or a skirmish card now, its note says so
  const ps2 = /\(MAPORDER1-D\): PACKS2/.test(c.creatorNote || '') || /\(MAPORDER1-D\): .*PACKS2/.test(c.creatorNote || '');
  ok(ps2 || placedByBio(s.id) || liveNow(s.id) /* 2026-12-18 (TESTDEBT4) */ ? !!c.source && !c.awaitingSource : (c.awaitingSource === true && c.unattainable === true && !c.source), `${s.id}: awaitingSource + unattainable, no source (or placed by PACKS2 / BIOAUDIT1)`);
  ok((!listed.has(s.id) || Object.values(SUGGEST).some(l=> l.includes(s.id)) || OWN1113.has(s.id) || CM1ALL.has(s.id) /* 2026-12-01 (MAPORDER1-D): placed by CARDMAP1-3 a */ || placedByBio(s.id) || liveNow(s.id) /* 2026-12-18 (TESTDEBT4) */) && (!JSON.stringify(extras).includes('"' + s.id + '"') || ps2) /* 2026-12-01 (MAPORDER1-D): a PACKS2 pack-only extra */, `${s.id}: on no list (or a THEME8 suggestion SKIR1 listed, still awaiting the owner's placement) and in no pack's extras`); // 2026-11-11 (LISTFIX3)
  // 2026-12-03 (TESTFIX24): counted as the two-skill rule counts (HB2-1: plain Flying, Tide, Diurnal, Nocturnal do not count)
  ok(Object.keys(c.effects || {}).filter(k=> !(['flying', 'tide', 'diurnal', 'nocturnal'].includes(k) && c.effects[k] === true)).length <= 2, `${s.id}: two skills at most (${Object.keys(c.effects || {}).join(', ')})`);
  const b = T.budget(Object.assign({}, c, {obtainMap: mapN[s.map]}), {level: 1});
  if(!(c.source && c.source.kind === 'map' && ['mwg', 'mbb', 'mjr'].includes(c.source.id)) && !liveNow(s.id) /* 2026-12-18 (TESTDEBT4): a placed card's budget is checked at its real map (budget2, card-pass) */) /* 2026-12-05 (BIOME2-B): placed on Maps 34-36 (budget3 re-fit there), not at its old suggested map */
  ok(b.ok && b.x1 <= b.N && !(b.missing && b.missing.length), `${s.id}: inside the budget at Level 1, Map ${mapN[s.map]} (${(+b.x1).toFixed(2)} / ${(+b.N).toFixed(2)})`);
  ok(/CONTENT17/.test(c.creatorNote || ''), `${s.id}: creatorNote names CONTENT17`);
  ok(Object.values(c17).some(e=> e.groups && e.groups.some(g=> g.picks.some(p=> p.id === s.id))), `${s.id}: a pick on at least one map`);
  packs.forEach(p=>{ ok(!!p.cards[c.name], `${s.id}: name in lang/cards/${p.code}`); ok(!!p.ui[c.flavor], `${s.id}: flavour in lang/ui/${p.code}`); });
  const sec = prompts.split(/\n### /).find(x=> [c.name, require('./lib/redesign.js').oldName(c)].includes(x.split('\n')[0].trim())); ok(!!sec, `${s.id}: an art prompt in docs/art-style-prompts.md`); // 2026-12-08 (TESTFIX39): the prompt keeps its pre-NAME1 heading (Pinecone Crossbill, now Red Crossbill)
  if(sec){ const body = sec.split('\n').slice(1).join('\n').toLowerCase(); ok(/background/.test(body), `${s.id}: the prompt has a background`);
    BANNED.forEach(w=> ok(!body.includes(w), `${s.id}: the prompt avoids "${w}"`)); }
});
['yeti-tracker', 'icefletch-fox', 'yeti-snarer'].forEach(id=> ok(by[id] && isRanged(by[id]), `2: yeti hunter ${id} is ranged`));
// FIX12 (2026-11-10): ENG40 (2026-11-09, owner ENG34-1 b "reach counts as melee"): Reach left skill-delivery.json's swing list; was "the Trident Caiman throws (Reach: its swing is ranged)"
// 2026-12-18 (TESTDEBT4): SKMAP1-CARDS (owner 12-12 01:56) made it the Nocturnal carrier of Map 7 ("Reach on no list"), recorded in its creatorNote
ok(by['trident-caiman'] && ((by['trident-caiman'].effects.reach === true && !isRanged(by['trident-caiman'])) || (!by['trident-caiman'].effects.reach && /SKMAP1-CARDS, owner 12-12 01:56\): Nocturnal carrier of Map 7[^.]*Reach on no list/.test(by['trident-caiman'].creatorNote || ''))), '2: the Trident Caiman keeps Reach, a melee swing since ENG40 (or SKMAP1-CARDS took it)');
ok(/function c17LiveDelivery\(/.test(R('arena_app.js')) && /delivery: c17LiveDelivery\(p, defs\[p\.id\]\)/.test(R('arena_app.js')), '3: the Map cards window marks a pick by its live delivery (FIX12, after ENG40)');
ok(by['icefletch-fox'] && Number(by['icefletch-fox'].effects.iceArrow) > 0, '2: an ice animal with Ice Arrow');
ok(['peat-smoke-shaman', 'mossmother-newt'].every(id=> by[id] && (by[id].effects.healing || by[id].effects.nursing)), '2: the bog healers heal'); // 2026-11-18 (TESTFIX): SKAUD1 merged Heal into Nursing

// ---- 3. the Map cards window -----------------------------------------------------------------------------------------------------
const app = R('arena_app.js'), tpl = R('arena_template.html'), asm = R('assemble_arena.py'), {TEXT} = require(path.join(ROOT, 'bramblewood-texts.js'));
const grab = name=>{ const i = app.indexOf('function ' + name + '('); if(i < 0) return ''; let d = 0, j = app.indexOf('{', i); for(let k = j; k < app.length; k++){ if(app[k] === '{') d++; else if(app[k] === '}'){ d--; if(!d) return app.slice(i, k + 1); } } return ''; };
const g = grab('c17McGroups'), h = grab('ui22McClaudeNewHTML');
const sMc = app.indexOf('// UI22_MC:START'), eMc = app.indexOf('// UI22_MC:END'), at = app.indexOf('function c17McGroups(');
ok(at > sMc && at < eMc, '3: c17McGroups lives inside the UI22 Map cards block (the Claude New section)');
ok(/CLAUDE_NEW\.content17/.test(g) && /left = 15/.test(g) && /onLists\.has\(p\.id\)/.test(g) && /seen\.has\(p\.id\)/.test(g), '3: reads content17, at most 15, skips cards on the lists or already shown');
ok(/c17McGroups\(/.test(h) && /c17-theme/.test(h) && /TX\('ui\.c17-ranged'\)/.test(h) && /TX\('ui\.c17-new-card'\)/.test(h) && /ui22McClaudeNew\(/.test(h), '3: the section shows THEME5 / SKILLREC1 picks, then theme headings, a ranged mark and a new-card pill');
ok(!/rv1-tile|data-rv-|mapPoolAdd|mpMutate/.test(g + h), '3: shown only (no review tile, no list function)');
ok(/\.c17-theme\{/.test(tpl) && /\.c17-rng\{/.test(tpl), '3: headings and the ranged mark are styled');
ok(/"content17"/.test(asm), '3: assemble_arena.py bakes content17 in');
const idx = fs.existsSync(path.join(ROOT, 'index.html')) ? R('index.html') : '';
ok(/const CLAUDE_NEW = \{[^\n]*"content17"/.test(idx) && /function c17McGroups\(/.test(idx), '3: the built index.html carries content17 and the new section code');
['ui.c17-ranged', 'ui.c17-melee', 'ui.c17-new-card'].forEach(k=>{ ok(!!TEXT[k], `3: TX key ${k}`); packs.forEach(p=> ok(!!p.main[TEXT[k]], `3: ${p.code} row for ${k}`)); });

// ---- 4. docs and the tool --------------------------------------------------------------------------------------------------------
const note = fs.existsSync(path.join(ROOT, 'docs/design/armed-creatures-2026-11-07.md')) ? R('docs/design/armed-creatures-2026-11-07.md') : '';
const rows = (note.split('## Concept cards')[1] || '').split('\n').filter(l=> /^\| \d+ \|/.test(l));
ok(rows.length >= 15 && rows.length <= 20, `4: the design note has 15-20 concept cards (${rows.length})`);
ok(/yeti hunters/i.test(note) && /ice arrow/i.test(note) && /temple/i.test(note) && /ranged becomes common/i.test(note), '4: the note covers yeti hunters, ice-arrow archers, temple crocodiles and how ranged becomes common');
ok(/[Yy]eti hunters/.test(R('docs/card-ideas.md')) && /yeti-tracker/.test(R('docs/card-ideas.md')), '4: docs/card-ideas.md has the yeti hunters (ideas and built)');
const run = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'content17_2026_11_07.js')], {encoding: 'utf8'});
// 2026-11-11 (LISTFIX3): the tool's "already on this map's lists" lines are the picks the 11-11 lists took up (section 1); any other problem fails
// 2026-12-01 (MAPORDER1-D): a card PACKS2 placed is live on purpose (its note says so), so the tool's "id taken by a live card" line for it is expected
const placedByPacks2 = id=> /\(MAPORDER1-D\): .*PACKS2/.test((by[id] || {}).creatorNote || '') || placedByBio(id) /* 2026-12-03 (TESTFIX24): or by BIOAUDIT1 */;
const runProbs = (run.stdout.split('PROBLEMS:')[1] || '').split('\n').map(l=> l.trim()).filter(Boolean).filter(l=> !((l.match(/^id taken by a live card: ([a-z0-9-]+)$/) || [])[1] && (placedByPacks2(l.match(/^id taken by a live card: ([a-z0-9-]+)$/)[1]) || b2c(l.match(/^id taken by a live card: ([a-z0-9-]+)$/)[1]) || liveNow(l.match(/^id taken by a live card: ([a-z0-9-]+)$/)[1]) /* 2026-12-18 (TESTDEBT4) */))).filter(l=>{ const m = l.match(/^(\w+): ([a-z0-9-]+) is already on this map's lists$/); return !(m && ((m[1] === 'm6' && m[2] === 'harp-seal-pup') /* 2026-12-05 (BIOME2-B): on the Ice Floes' list */ || tookUp(m[1], m[2]) || MADE_OBTAINABLE.has(m[2]) || listAdded(parent[m[1]] || m[1], m[2]) || bioSwap(m[1], m[2]) /* 2026-12-03 (TESTFIX24): BIOAUDIT1's dated swaps */ || b2c(m[2]) /* 2026-12-06 (BIOME2-C) */ || listedLater(m[1], m[2]) /* 2026-12-18 (TESTDEBT4): as section 1 */)); });
ok((run.status === 0 || /PROBLEMS:/.test(run.stdout)) && !runProbs.length, `4: a dry run of tools/content17_2026_11_07.js reports no problem but picks the 11-11 lists took up (${runProbs.slice(0, 3).join('; ')})`);
const dec = J('docs/decisions.json'), decs = JSON.stringify(dec);
ok(/CONTENT17-1/.test(decs), '4: decisions CONTENT17-* in docs/decisions.json');

console.log(fail ? `FAIL ${fail} of ${n}` : `ok ${n} checks`);
process.exit(fail ? 1 : 0);
