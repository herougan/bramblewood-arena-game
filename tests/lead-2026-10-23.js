#!/usr/bin/env node
// 2026-10-23 (package LEAD, owner 01:03 #12: "Elites & above should have leaders. Normal skirmishes past Map 10 should have leaders. (While
// keeping BR roughly ...) Typically the 'boss unit' is the leader. For special bosses - e.g. twin-headed, they can have 2 leaders."):
//   1. every elite and above on Maps 0-24 (main and side maps; not the Tutorial, the endless floors or the Tower) has a leader, its showcase
//      card (the boss unit), and a paired boss two (node.leaders); skirmishes keep SK's rule (Map 2 on, the showcase); T-4 none;
//   2. the CPU gets both of a paired boss's leaders in reserve (the fight setup the game and the tools share);
//   3. the battle rating within 5% of the fight with no leader (docs/balance/lead-2026-10-23.json "before"; the named exceptions), PG's
//      copy ladder on every deck LEAD touched (tools/lead_2026_10_23.js check);
//   4. the tune ran for every changed fight (docs/balance/lead-2026-10-23-tune.jsonl);
//   5. an elite's / a boss's leader is shown (leadersShownFor: the VS opener; a paired boss's panel shows both); a skirmish's is not;
//   6. the new text is a TX key, translated in the 12 packs.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), tpl = fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8');
const {TEXT} = require(path.join(ROOT, 'bramblewood-texts.js'));
let fail = 0, checks = 0; const ok = (c, m)=>{ checks++; if(!c){ fail++; console.log('  ✗', m); } };
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = B.G;
const skd = key=> new RegExp(`key:"${key.replace(/-/g, '\\-')}",.*\\((SKDESIGN1, |SKMAP1-CARDS\\)|SKMAP2-CARDS, )`).test(src); // 2026-12-03 (TESTFIX24): a fight SKDESIGN1 re-carded; 2026-12-18 (TESTDEBT4): or SKMAP1-CARDS / SKMAP2-CARDS carded (owner 12-12 01:56, the owner's table 12-13: Maps 21-40's lists and fights)
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/balance/lead-2026-10-23.json'), 'utf8'));
const PAIRS = plan.pairs;

// --- 1. who leads
{ let elites = 0, skirmishes = 0;
  for(const m of G.CONQUEST_MAPS){ const no = G.mapNumberOf(m.id);
    for(const n of m.nodes || []){ if(!n.deck) continue; const bk = G.baseKind(n.kind || 'skirmish'), L = G.skirmishLeadersOf(n, m.id);
      if(m.endless || m.tower || m.reserved){ ok(Array.isArray(n.leaders) || !L.length, `${n.key}: an endless / Tower floor has no rule leader`); continue; }
      if(m.id === 'mtut'){ ok(!L.length, `${n.key}: the Tutorial's lessons have no leader`); continue; }
      if(G.LEADER_KINDS.includes(bk)){ elites++;
        ok(L.length >= 1, `${n.key} (${n.kind}) on Map ${no} has a leader`);
        // 2026-12-18 (TESTDEBT4): MAPS4060-3 (DONE 12-18): War Elephant and Lone Grey Wolf leave fights, and 23-8 / 11-5 take new second leaders (applied in MAPS4060-DATA1)
        const m4060 = PAIRS[n.key] && PAIRS[n.key].some(id=> ['war-elephant', 'lone-grey-wolf'].includes(id)) && (JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'decisions.json'), 'utf8')).items.find(x=> x.id === 'MAPS4060-3') || {}).status === 'DONE';
        if(PAIRS[n.key]) ok(L.length === 2 && (L.join() === PAIRS[n.key].join() || (m4060 && L[0] === PAIRS[n.key][0] && !L.some(id=> ['war-elephant', 'lone-grey-wolf'].includes(id)))), `${n.key}: the paired boss leads with ${PAIRS[n.key].join(' + ')} (got ${L.join(' + ')})`);
        else if(!Array.isArray(n.leaders)) ok(L[0] === G.nodeShowcaseId(n), `${n.key}: the leader is the showcase card`);
        const bossOf = k=> k === '7-5' && plan.boss[k] === 'hollow-oath-keeper' ? 'truffle-piglet' : plan.boss[k]; // 2026-10-26 (CONTENT3, G3): the Oath-Keeper left Map 7; 7-5's showcase is the card that took its place
        // 2026-11-06 TESTFIX2: BAL16 / BAL19 (BAL19-1 leaders lever) and CUT3 / CONTENT12 moved leaders and boss cards on purpose. A fight with an explicit `leaders` array is a tuning override (as in the elite branch above): its leaders must be cards of its deck.
        // A planned boss unit that has left the fight's deck (the 7-5 pattern, now also 17-8, 18-5, 20-10, 2-A-5: the card was cut or renamed) is replaced by the fight's showcase.
        // 2026-12-03 (TESTFIX24): SKLEAD1 (owner 12-01 22:43): any card may lead a skirmish and its deck avoids holding the leader; SKDESIGN1 named its fights' leaders so
        if(plan.boss[n.key] && Array.isArray(n.leaders)) ok(n.leaders.every(id=> n.deck[id] || (skd(n.key) && G.getCardDefs()[id])), `${n.key}: an explicit leaders override names cards of its deck (or real cards, SKLEAD1) (${n.leaders.join(' + ')})`);
        else if(plan.boss[n.key]) ok(L[0] === (n.deck[bossOf(n.key)] ? bossOf(n.key) : G.nodeShowcaseId(n)), `${n.key}: the boss unit ${bossOf(n.key)} leads (got ${L[0]})`);
      } else if(bk === 'skirmish'){ skirmishes++;
        // 2026-11-06 TESTFIX2: BAL16 / BAL19 (BAL19-1: leaders lever, never added) set explicit leaders on tuned skirmishes; those must be cards of the deck (19-A-4 has its leader taken off)
        // 2026-12-02 (SKDESIGN1): the owner's SKLEAD1 (12-01 22:43: "skirmishes may lead with any card ... a skirmish deck avoids also holding its
        // leader card (3 copies plus 1 as leader is fine now and then)") replaces BAL19-1's "from its deck": one named leader, not also in its deck
        // unless the deck holds 3 or more copies of it
        if(no >= 2 && Array.isArray(n.leaders)) ok(n.leaders.length === 1 && !(n.deck[n.leaders[0]] > 0 && n.deck[n.leaders[0]] < 3), `${n.key}: a Map ${no} skirmish names one leader, not also in its deck but as 3+ copies (SKLEAD1)`);
        else if(no >= 2) ok(L.length === 1 && L[0] === G.nodeShowcaseId(n), `${n.key}: a Map ${no} skirmish leads with its showcase (SK)`);
        else ok(!L.length, `${n.key}: a Map ${no} skirmish has no leader`);
      }
    } }
  ok(elites >= 110, `elite+ fights counted: ${elites}`); ok(skirmishes >= 140, `skirmishes counted: ${skirmishes}`); }

// --- 2. a paired boss's two leaders reach the CPU's reserve
for(const key of Object.keys(PAIRS)){
  const m = G.CONQUEST_MAPS.find(mm=> (mm.nodes || []).some(n=> n.key === key)), n = m.nodes.find(x=> x.key === key);
  const ctx = G.referenceFightSetup(m.id, n, {});
  ok(ctx.setup.reserveLeaders && ctx.setup.reserveLeaders.length === 2, `${key}: the fight setup puts 2 leaders in the CPU's reserve`);
}

// --- 3. BR and the copy ladder (the tool's own check)
{ const r = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools/lead_2026_10_23.js'), 'check'], {encoding: 'utf8'});
  // 2026-10-24 (package BAL3, owner BAL2-1 12:02: "use our agreed philosophy and schedule"): LEAD's Enemy levels are gone, so a leader's battle
  // rating is no longer held (the schedule sets the level); only the copy-ladder / other failures count. Was: the whole check (BR within 5%).
  // 2026-12-03 (TESTFIX24): a fight SKDESIGN1 re-carded (its dated comment) is tests/skir1's, not this tool's saved plan
  const other = (r.stdout || '').split('\n').filter(l=> /^FAIL /.test(l) && !/^FAIL \S+ BR /.test(l) && !((l.match(/^FAIL (\S+) not in the saved plan$/) || [])[1] && skd(l.match(/^FAIL (\S+) not in the saved plan$/)[1])));
  ok(r.status === 0 || !other.length, 'tools/lead_2026_10_23.js check passes (BR aside, BAL2-1):\n' + other.join('\n') + (r.stderr || ''));
  ok(Object.keys(plan.brExcept || {}).length <= 3, 'at most 3 named BR exceptions'); }

// --- 4. the tune ran for every changed fight
{ const log = fs.readFileSync(path.join(ROOT, 'docs/balance/lead-2026-10-23-tune.jsonl'), 'utf8').split('\n').filter(Boolean).map(l=> JSON.parse(l));
  const tuned = new Set(log.map(o=> o.mapId + ':' + o.key));
  plan.fights.filter(f=> !f.kept).forEach(f=> ok(tuned.has(f.mapId + ':' + f.key), `${f.key}: tuned`)); }

// --- 5. shown to the player: elites and bosses, not skirmishes
{ ok(/function leadersShownFor\(node, mapId\)/.test(src), 'leadersShownFor exists');
  const opener = src.slice(src.indexOf('function showVersusOpener('), src.indexOf('function showVersusOpener(') + 6000);
  // 2026-11-03 (release 11-03a): UI16 (owner 22:15 #9) shows the leader as its card art with a Leader label and its name (ui16VsArtStageHTML)
ok(/ui16VsArtStageHTML/.test(opener) && /leadersShownFor\(node, map && map\.id\)/.test(src) && /ui\.ui16-vs-leader/.test(src), 'the VS opener names the leader(s) (UI16: leader art with its name)');
  ok(/cnp-pair/.test(src) && /leadersShownFor\(selectedNode, map\.id\)/.test(src), 'the map panel shows a paired boss\'s two leaders');
  ok(/\.vs-leaders\{/.test(tpl) && /\.cnp-pair\{/.test(tpl), 'their styles are in the template');
  // evaluate leadersShownFor against the real data
  const fnSrc = name=>{ const a = src.indexOf('\nfunction ' + name + '('); let i = src.indexOf('{', a), d = 0; for(; i < src.length; i++){ if(src[i] === '{') d++; else if(src[i] === '}'){ d--; if(!d) break; } } return src.slice(a + 1, i + 1); };
  const shown = new Function('G', `const LEADER_KINDS = G.LEADER_KINDS, baseKind = G.baseKind, skirmishLeadersOf = G.skirmishLeadersOf, getCardDefs = G.getCardDefs; ${fnSrc('leadersShownFor')} return leadersShownFor;`)(G);
  const at = (mid, k)=> G.CONQUEST_MAPS.find(m=> m.id === mid).nodes.find(n=> n.key === k);
  ok(shown(at('m11', '20-9'), 'm11').length === 1, '20-9 (boss): its leader is shown');
  ok(shown(at('m24', '24-8'), 'm24').length === 2, '24-8 (paired): both leaders are shown');
  // 2026-12-03 (TESTFIX24): SKDESIGN1 gave 20-1 an explicit leader (SKLEAD1: any card may lead, marked "Skirmish Leader"), which is shown; an Auto showcase leader still is not
  { const n201 = at('m11', '20-1'); ok(shown(n201, 'm11').length === (Array.isArray(n201.leaders) && skd('20-1') ? n201.leaders.length : 0), '20-1 (skirmish): its showcase leader is not shown (SK; SKDESIGN1\'s explicit leader is)'); } }

// --- 6. texts
{ ok(TEXT['ui.lead-vs-leaders'] === '👑 Leaders: {a} and {b}', 'TX ui.lead-vs-leaders');
  for(const code of ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko']){
    const pack = JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', code + '.json'), 'utf8')); const t = pack['Leaders: {a} and {b}'];
    ok(t && /\{a\}/.test(t) && /\{b\}/.test(t), `lang/${code}.json translates "Leaders: {a} and {b}"`); } }

console.log(`lead-2026-10-23: ${checks - fail}/${checks} checks passed`);
process.exit(fail ? 1 : 0);
