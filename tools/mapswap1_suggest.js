#!/usr/bin/env node
// 2026-11-22 (package MAPSWAP1, owner 23:08: "I look forward to your new card suggestions and swapping that meets our agreed criteria"):
// writes canonical/map-swap-suggestions.json (rerunnable: node tools/mapswap1_suggest.js; needs a fresh index.html). Like tools/hub/map_skill_table.js it reads the
// built game in Playwright: per main map 0-20 the table row's skills no list card carries ("To add") and the skills New! on the map that are not in its row nor its
// Special / Faction column ("To remove", the game's own is-focus-remove tiles). Then, in Node:
//   add     2-4 existing cards that carry the skill, fit the map's theme (habitat / animal family of its list, unit-themes.json) and its rarity cap (roadRevealedCap), and
//           would not make the skill appear earlier (not on an earlier main list); preferred: on no list, then a later map's list (moved earlier), then a side map's list.
//           None fits: one new-card concept (CONCEPTS below; name, animal, rarity, one-line idea, no stats).
//   remove  per carrier: "move X from Map A to Map B" (B's row has the skill, B >= A where B has one, the move shows no new unlisted skill there), or "drop X from Map A
//           (also on Map C)"; plus a same-theme replacement for A when the list would go under its target (ui37Targets). A skill no row has cannot be fixed by a move.
// Each suggestion carries `yes` / `no` = [mapId, cardId] pairs the Map cards window sends through ui37SetFlag. Never touches cards.json or map-pools.json.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'canonical', 'map-swap-suggestions.json');
const U = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'unit-themes.json'), 'utf8')), units = {}; U.units.forEach(u => { units[u.id] = u; });
const KIN = {}; U.vocab.biomes.forEach(b => { KIN[b.id] = b.kin || []; });
const biomeOfMap = {}; U.maps.forEach(m => { biomeOfMap[m.id] = m.biome; });
// new-card concepts where no existing card fits: "<map no>:<skill key>" -> {name, animal, family, element, rarity, role}
// 2026-12-05 (MAPORDER3): Pebble Beach 4 -> 3, Gatorback Swamp 7 -> 6, The Briar Maze 10 -> 9. 2026-12-01 (MAPORDER1-D): keys follow their map to its MAPORDER2 number (Pebble Beach 2 -> 4, Gatorback Swamp 5 -> 7, Wolfsbane Tundra 17 -> 22)
const CONCEPTS = {
  '3:shield': { name: 'Tideline Chiton', animal: 'chiton', family: 'mollusc', element: 'physical', rarity: 'common', role: 'A plated chiton clamped to a tide rock: a small body with Shield and no other skill (only the Armadillo Guard, a desert card from Map 18, carries Shield now).' },
  '6:poisonBarbs': { name: 'Spiny Bullhead', animal: 'bullhead catfish', family: 'fish', element: 'physical', rarity: 'common', role: 'A swamp catfish with venom-tipped fin spines: Poison Barbs, no other skill (2026-11-25, MAPEXEC1: the only Poison Barbs cards are sea creatures and the Rootworm Colony, a side-map reward).' },
  // 2026-12-12 (MAPS2, the Maps 0-40 order): the Briar Garden is Map 10 (was 9); three rows lost their card candidates when the Caves & Alcoves lists moved to Map 9, so they carry a concept
  '8:taunt': { name: 'Hollow Truffle Hog', animal: 'truffle hog', family: 'boar', element: 'physical', rarity: 'common', role: 'A squealing hog rooting under the oaks: a sturdy body with Taunt and no other skill, so the fungal hollow has its first cover-taker.' },
  '12:carrion': { name: 'Redwood Turkey Vulture', animal: 'turkey vulture', family: 'bird', element: 'physical', rarity: 'uncommon', role: 'A vulture riding the thermals over the redwood tops: Flying and Carrion, nothing else, to clean up after the big fights.' },
  '17:expose': { name: 'Savanna Oxpecker', animal: 'oxpecker', family: 'bird', element: 'physical', rarity: 'common', role: 'An oxpecker picking at a rhino: a small body whose hits strip the target\'s hiding (Expose), nothing else.' },
  '10:siege': { name: 'Briar Rhino Beetle', animal: 'rhinoceros beetle', family: 'insect', element: 'physical', rarity: 'common', role: 'A beetle that rams the hedge walls: Siege, no other skill (2026-12-01, MAPORDER1-D: the Siege carriers sit on later maps).' },
  '17:pack': { name: 'Savanna Wild Dog', animal: 'African wild dog', family: 'canid', element: 'physical', rarity: 'common', role: 'A savanna hunter that runs with its kin: Pack, no other skill (2026-12-01, MAPORDER1-D: the Pack carrier, Dhole Runner, opens on the Canopy, Map 18).' },
  // 2026-12-13 (MAPS3): the four 0-20 touch-up skills of the owner's table, now in MAP_FOCUS_SKILLS, have no card on their map yet
  '4:wet': { name: 'Dripping Pond Newt', animal: 'newt', family: 'amphibian', element: 'water', rarity: 'common', role: 'A newt hauling itself out of the lily pads: its hits leave Wet, no other skill.' },
  '13:sweepWide': { name: 'Mangrove Sweep Crab', animal: 'fiddler crab', family: 'crustacean', element: 'physical', rarity: 'uncommon', role: 'A mangrove crab with one huge swinging claw: Cleave in its wide form (Sweep), no other skill.' },
  '16:recoil': { name: 'Long Grass Kicker', animal: 'zebra', family: 'equid', element: 'physical', rarity: 'common', role: 'A grass-plain kicker whose hits throw it back: Recoil, no other skill.' },
  '17:overwhelm': { name: 'Savanna Stampede Calf', animal: 'wildebeest', family: 'bovid', element: 'physical', rarity: 'uncommon', role: 'A wildebeest in a running herd: Stampede, no other skill.' },
  '22:momentum': { name: 'Floe Wolverine', animal: 'wolverine', family: 'mustelid', element: 'physical', rarity: 'rare', role: 'A tundra scrapper that finishes what the cold started: Momentum, no other skill (no card carries Momentum yet).' } };
// 2026-11-25 (MAPEXEC1): To remove carriers that stay on purpose ("<mapId>:<cardId>" -> why): the row skill needs this card, or no list can take it (an owner call)
const KEEPS = {
  'm8:booming-bittern': 'Map 6\'s only Intimidate carrier (the DAUNT2 row skill); its Enfeeble tile stays To remove until a second Intimidate card exists',
  'm8:lamprey': 'one of Map 6\'s two Parasite carriers (a row skill needs 2+); its Leech tile stays To remove until a Leech card is placed on Map 5 (Bog Shrew awaits placement)',
  'mu:glowworm-cluster': 'Map 7\'s second Nocturnal carrier (a row skill needs 2+); its Prayer tile stays To remove until another fitting Nocturnal card exists',
  'mk:ironclaw-fiddler': 'no table row has Bludgeon and no other list fits it: kept, owner call (add Bludgeon to a row or drop the card)',
  'md:caustic-scorpion': 'no table row has Acid and no other list fits it: kept, owner call (add Acid to a row or drop the card)' };
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
(async () => {
  const pw = require('playwright'), b = await pw.chromium.launch(), p = await b.newPage();
  await p.goto('file://' + path.join(ROOT, 'index.html')); await p.waitForFunction(() => typeof MAP_FOCUS_SKILLS !== 'undefined' && typeof mpEntry === 'function', null, { timeout: 60000 });
  const G = await p.evaluate(async () => {
    await ensureGroup('admin'); // 2026-12-31 (OPT1): the admin tables and the Map cards window are files of their own
    const defs = getCardDefs(), all = mainConquestMaps(), carry = (d, k) => { const e = (d && d.effects) || {}; return e[k] != null && e[k] !== false && e[k] !== 0; };
    const lists = all.map((m, n) => ({ n, id: m.id, ids: (mpEntry(m.id).cards || []).filter(i => defs[i]), sub: [].concat(...Object.values(mpEntry(m.id).submaps || {}).map(l => l || [])) }));
    const cards = {}; Object.keys(defs).forEach(id => { const d = defs[id]; const bad = !!(d.token || d.test || d.pool || (d.unattainable && !d.awaitingSource) || d.hero || d.derivedFrom || d.cardType || (d.faction && d.faction !== 'base') || cardKindOf(d) === 'baby' || isEasterEgg(d));
      cards[id] = { bad, awaiting: !!d.awaitingSource, src: (d.source && d.source.kind) || '', tier: d.source && d.source.tier, name: d.name, rarity: d.rarity || 'common', step: roadRarityStep(d.rarity), keys: Object.keys(d.effects || {}).filter(k => k !== 'triggers' && carry(d, k)) }; });
    const maps = lists.slice(0, 21).map(r => { const row = (MAP_FOCUS_SKILLS[r.n] || []), tg = ui37Targets(r.id);
      const add = row.map(k => ({ k, have: r.ids.filter(i => carry(defs[i], k)).length })).filter(x => x.have < 2 && skillDefOf(x.k)).map(x => ({ key: x.k, name: codexSkillName(x.k), have: x.have })); // 2026-11-25 (MAPEXEC1): a row skill with 0 OR 1 carrier (the table wants 2+)
      pk1OpenMapCards(r.id); const rm = [...document.querySelectorAll('#ui19McSkills .is-focus-remove')].map(li => li.dataset.ui19Skill); const o = document.getElementById('pk1MapCardsOverlay'); if (o) o.remove();
      return { n: r.n, id: r.id, name: r.name = all[r.n].name, cap: roadRevealedCap(r.n), capStep: roadRarityStep(roadRevealedCap(r.n)), row, list: r.ids, target: tg.n || 0,
        add, rm: rm.map(k => ({ key: k, name: codexSkillName(k), carriers: r.ids.filter(i => carry(defs[i], k)) })) }; });
    const names = {}; Object.keys(defs).forEach(i => { names[i] = defs[i].name; });
    const skillNames = {}; [].concat(...maps.map(m => m.row)).concat(...maps.map(m => m.rm.map(x => x.key))).forEach(k => { skillNames[k] = codexSkillName(k); });
    return { maps, lists: lists.map(r => ({ n: r.n, id: r.id, capStep: roadRarityStep(roadRevealedCap(r.n)), ids: r.ids, sub: r.sub })), cards, skillNames, special: MAP_SPECIAL_SKILL_NAMES };
  });
  await b.close();
  const N = G.maps.length, nm = id => G.cards[id] ? G.cards[id].name : id, mapName = n => 'Map ' + n + ' ' + G.maps[n].name;
  const mainOf = {}; G.lists.forEach(l => l.ids.forEach(i => { (mainOf[i] = mainOf[i] || []).push(l.n); })); const sideOf = {}; G.lists.forEach(l => l.sub.forEach(i => { (sideOf[i] = sideOf[i] || []).push(l.n); }));
  const first = {}; G.lists.forEach(l => l.ids.forEach(i => ((G.cards[i] || {}).keys || []).forEach(k => { if (first[k] == null || l.n < first[k]) first[k] = l.n; })));
  const rowMaps = k => G.maps.filter(m => m.row.includes(k)).map(m => m.n);
  const fam = n => { const s = new Set(); G.lists[n].ids.forEach(i => { const u = units[i]; if (u) s.add(u.animalGroup || u.animal); }); return s; };
  // would the card, listed on Map n, show a skill that is New! there and in no row / Special column? (the skills it brings must be in n's row, shown earlier, or on n's list already)
  const clean = (id, n) => G.cards[id].keys.every(k => G.maps[n].row.includes(k) || (first[k] != null && first[k] < n) || G.lists[n].ids.some(i => i !== id && G.cards[i] && G.cards[i].keys.includes(k)));
  const theme = (id, n) => { const u = units[id] || {}, bio = u.biomes || [], mb = biomeOfMap[G.lists[n].id]; let s = 0; const why = [];
    if (bio.includes(mb)) { s += 6; why.push('a ' + String(mb).replace(/-/g, ' ') + ' creature'); } else if (bio.some(x => (KIN[mb] || []).includes(x) || (KIN[x] || []).includes(mb))) { s += 2; why.push('near ' + String(mb).replace(/-/g, ' ')); }
    const ag = u.animalGroup || u.animal; if (ag && fam(n).has(ag)) { s += 3; why.push('the ' + ag + ' family of the map\'s list'); } return { s, why: why.join(', ') }; };
  // 2026-11-25 (MAPEXEC1): also never a Starter, a skirmish / map-node reward (never a pack card), a faction-pool (tier 11 / 99) card, or one over its budget at the earlier map (an awaiting-placement card stays a suggestion: only a Yes places it; tools/mapexec1_2026_11_25.js applies placed cards only)
const SC = require('./skill_costs.js'), T = SC.make(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'skill-costs.json'), 'utf8'))), FULL = {}; JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'cards.json'), 'utf8')).forEach(c => { FULL[c.id] = c; });
const OBT = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'card-obtain-maps.json'), 'utf8')).maps || {}; } catch (e) { return {}; } })();
const budgetOk = (id, n) => { const c = FULL[id], cur = OBT[id], at = cur ? Math.min(cur, n) : n; if (!c) return false; const lv = SC.levelOf ? SC.levelOf(c) : 1; try { return T.budget(Object.assign({}, c, { obtainMap: at }), { level: lv }).ok || (cur != null && at === cur && !T.budget(c, { level: lv }).ok); } catch (e) { return false; } };
const usable = (id, n) => G.cards[id] && !G.cards[id].bad && G.cards[id].rarity !== 'starter' && G.cards[id].src !== 'map' && ![11, 99].includes(+G.cards[id].tier) && G.cards[id].step <= G.maps[n].capStep && id !== 'moonlit-hare' && budgetOk(id, n);
  // candidates for Map n that carry skill k
  const addCands = (n, k) => Object.keys(G.cards).filter(id => G.cards[id].keys.includes(k) && usable(id, n) && !(mainOf[id] || []).some(x => x < n) && !(mainOf[id] || []).includes(n)).map(id => { const t = theme(id, n), m = mainOf[id] || [], later = m.filter(x => x > n), side = sideOf[id] || [];
    const src = G.cards[id].awaiting ? 'new card awaiting placement' : m.length ? 'moves from Map ' + later[0] + ' (carried there)' : side.length ? 'from the side maps of Map ' + side[0] : 'on no list';
    const pri = G.cards[id].awaiting || !m.length && !side.length ? 3 : m.length ? 1 : 2, bad = clean(id, n) ? 0 : 1;
    return { id, s: t.s - bad * 8 + pri * 0.5 - Math.abs(G.cards[id].step - G.maps[n].capStep) * 0.3, t, src, bad, why: [t.why, G.cards[id].rarity, src].filter(Boolean).join(' · ') }; }).filter(x => x.t.s >= 2 && !x.bad).sort((a, b) => b.s - a.s || a.id.localeCompare(b.id));
  const replace = (n, gone) => { const k = new Set(gone), m = G.maps[n]; return Object.keys(G.cards).filter(id => usable(id, n) && !m.list.includes(id) && !(mainOf[id] || []).length && clean(id, n) && id !== 'moonlit-hare' && !(sideOf[id] || []).length)
    .map(id => ({ id, t: theme(id, n) })).filter(x => x.t.s >= 5).sort((a, b) => b.t.s - a.t.s || a.id.localeCompare(b.id)).slice(0, 2).map(x => ({ id: x.id, why: x.t.why + ' · ' + G.cards[x.id].rarity + ' · on no list' })); };
  const own = m => m.list.filter(i => Math.min(...mainOf[i]) === m.n && !(G.maps[m.n].rmGone || []).includes(i)).length, maps = [], out0 = n => maps[n], tot = { add: 0, addCards: 0, addConcept: 0, rm: 0, rmMove: 0, rmKeep: 0, rmDrop: 0, rmStuck: 0 };
  G.maps.forEach(m => {
    const out = { n: m.n, id: m.id, name: m.name, cap: m.cap, list: m.list.length, newHere: own(m), target: m.target, add: [], remove: [] };
    m.add.forEach(a => { tot.add++; const c = addCands(m.n, a.key).slice(0, a.have ? 2 : 4);
      if (c.length >= 1) { tot.addCards++; out.add.push({ key: a.key, skill: a.name, have: a.have, cards: c.map(x => ({ id: x.id, name: nm(x.id), rarity: G.cards[x.id].rarity, why: x.why })), yes: c.map(x => [m.id, x.id]), why: a.name + ' is in Map ' + m.n + '\'s table row and no card on the list carries it' }); }
      else if (a.have) { tot.add--; } else { const cc = CONCEPTS[m.n + ':' + a.key]; tot.addConcept++; out.add.push({ key: a.key, skill: a.name, cards: [], open: !cc /* 2026-11-25 (MAPEXEC1): no concept on purpose (Map 4 Fork: octopi only, CARDS1-1 is open) */, concept: cc ? Object.assign({ id: 'concept-' + slug(cc.name), mapId: m.id, mapNo: m.n, skill: a.key }, cc) : null, why: 'no existing card carries ' + a.name + ' and fits Map ' + m.n + '\'s theme and rarity cap' }); } });
    const left = new Set(); // cards leaving this map
    m.rm.forEach(r => { r.carriers.forEach(id => { tot.rm++; const rows = rowMaps(r.key), sc = G.cards[id].step;
      let B = rows.filter(x => x > m.n)[0]; if (B == null) B = rows.filter(x => x < m.n).pop();
      const other = (G.lists.filter(l => l.n !== m.n && l.ids.some(i => i !== id && G.cards[i] && G.cards[i].keys.includes(r.key))).map(l => l.n)), atB = B != null ? G.lists[B].ids.filter(i => G.cards[i] && G.cards[i].keys.includes(r.key)) : [];
      let kind, why, to = null, also = null, late = false, self = false;
      const bAdd = B != null && B < m.n && out0(B).add.some(a => a.key === r.key && !a.have && (a.cards.length || a.concept));
      if (bAdd) { kind = 'keep'; to = B; }
      else if ((mainOf[id] || []).some(x => x > m.n && (B != null ? x >= B : x > 20))) { kind = 'drop'; also = mainOf[id].find(x => x > m.n && (B != null ? x >= B : x > 20)); self = true; } // another list that is not itself a To remove (the row's map or later; no row: outside the table)
      else if (B != null && sc <= G.maps[B].capStep && clean(id, B) && theme(id, B).s >= 2) { kind = 'move'; to = B; }
      else { const L = G.lists.filter(l => l.n > 20 && biomeOfMap[l.id] && sc <= l.capStep && theme(id, l.n).s >= 2).sort((a, b) => theme(id, b.n).s - theme(id, a.n).s || a.n - b.n)[0]; if (L) { kind = 'move'; to = L.n; late = true; } else if (other.length) { kind = 'drop'; also = other.find(x => x > m.n) != null ? other.find(x => x > m.n) : other[0]; } else kind = 'stuck'; }
      if (kind === 'keep') { tot.rmKeep++; why = r.name + ' is New! here only because no card on Map ' + to + ' (whose row has it) carries it yet; the Map ' + to + ' add of ' + r.name + ' shows it first, so ' + nm(id) + ' stays'; }
      else if (kind === 'move') { tot.rmMove++; why = id && (nm(id) + ' carries ' + r.name + '; Map ' + to + '\'s table row has it, so it shows there as intended'); }
      else if (kind === 'drop') { tot.rmDrop++; why = self ? nm(id) + ' is already on Map ' + also + '\'s list, so it is not lost; ' + r.name + ' is not meant to be New! on Map ' + m.n : nm(id) + ' carries ' + r.name + ', which Map ' + also + '\'s list shows too; here it is New! outside the table row, so the card leaves the list (no later map fits it)'; }
      else { tot.rmStuck++; why = r.name + ' is in no map\'s table row and no other list shows it, so any list holding ' + nm(id) + ' marks it To remove; dropping it is the only fix from the cards'; }
      const kp = KEEPS[m.id + ':' + id]; if (kp) { if (kind === 'move') tot.rmMove--; else if (kind === 'drop') tot.rmDrop--; else if (kind === 'stuck') tot.rmStuck--; else if (kind === 'keep') tot.rmKeep--; kind = 'keep'; to = null; tot.rmKeep++; why = nm(id) + ': ' + kp; } // MAPEXEC1
      left.add(id);
      out.remove.push({ key: r.key, skill: r.name, card: id, cardName: nm(id), kind, to, also, text: kind === 'keep' ? 'keep ' + nm(id) + ' on Map ' + m.n + (to != null ? ' (Map ' + to + ' adds ' + r.name + ' first)' : '') : kind === 'move' ? 'move ' + nm(id) + ' from Map ' + m.n + ' to Map ' + to + ' (' + (rows.includes(to) ? 'its row has ' + r.name : 'a later map, outside the table, that fits ' + nm(id)) + ')' : kind === 'drop' ? 'drop ' + nm(id) + ' from Map ' + m.n + (self ? ' (also on Map ' + also + ')' : ' (Map ' + also + ' shows ' + r.name + ' too)') : 'drop ' + nm(id) + ' from Map ' + m.n + ' (no row has ' + r.name + ')', why,
        yes: kind === 'move' ? [[G.lists[to].id, id]] : [], no: kind === 'keep' ? [] : [[m.id, id]] }); }); });
    const seen = {}; out.remove = out.remove.filter(x => { const o = seen[x.card]; x.keys = [x.key]; if (!o) { seen[x.card] = x; return true; } o.keys.push(x.key); o.skill += ', ' + x.skill; return false; }); // one row per card; its skills joined
    const lost = new Set(out.remove.map(x => x.card)).size, rep = lost && own(m) - out.remove.filter(x => x.kind !== 'keep' && Math.min(...mainOf[x.card]) === m.n).length < m.target ? replace(m.n, [...left]) : [];
    if (rep.length) out.replace = { for: [...new Set(out.remove.map(x => x.card))], cards: rep.map(x => ({ id: x.id, name: nm(x.id), why: x.why })), yes: rep.map(x => [m.id, x.id]), why: 'Map ' + m.n + '\'s New! cards would fall below its target of ' + m.target + ' after the removals; same theme, no new unlisted skill' };
    maps.push(out); });
  const stuckCards = maps.flatMap(o => o.remove.filter(x => x.kind === 'stuck').map(x => ({ n: o.n, card: x.cardName, skill: x.skill })));
  const file = { _about: 'MAPSWAP1 (2026-11-22): Claude\'s suggestions to cover the To add tiles and resolve the To remove tiles of the Map cards window, Maps 0-20. Regenerate: node tools/mapswap1_suggest.js. yes / no = [mapId, cardId] pairs sent through ui37SetFlag when the owner clicks Yes.',
    generated: new Date().toISOString().slice(0, 10), totals: tot, stuck: stuckCards, maps };
  fs.writeFileSync(OUT, JSON.stringify(file, null, 1) + '\n'); console.log('->', path.relative(ROOT, OUT), tot);
})().catch(e => { console.error(e); process.exit(1); });
