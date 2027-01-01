#!/usr/bin/env node
// Skill costs (S) for the stat budget v3 — one implementation for the balance tools and the master hub (2026-10-18, owner
// 19:54: "Your bramble master hub should let me edit N values of all skills, triggers and actions. Triggers and actions are
// costed by How often x How strong. OnDeath is = 1. OnPlay(Ally) = 2.5, OnPlay(Any) = 5 for example. Then if the action is
// worth 2, the total cost is 5*2=10 - really expensive. Bounty is worth 0.5.").
// The numbers live in canonical/skill-costs.json; tools/card_balance.js and the hub's 🧮 Skill costs tab (build_hub.py inlines
// this file) both call SkillCosts.make(table). Node: require('./skill_costs.js'); browser: window.SkillCosts.
//   keyword skill   scale fixed: value; scale n: value × max(1, its number) (a payment saved as true counts payDefault);
//                   scale half: value × (1 + floor(N/2) for N > 1) — the old default rule for skills with no set cost.
//   trigger entry   {on, do, ...} in effects.triggers: trigger weight × action value. Weight: the trigger's value, × every2
//                   for Every 2nd Turn, at most onceCap with `once` (not for On Spawn / Death / Ready, which fire once anyway). Action value: Σ over the
//                   action's entries (damage, buff + buff.amount2, …) of value × its `per` field (missing: 1, or 0 when a sibling
//                   field is set), × min(8, targets), × subAll for sub 'all'. Exile on Self = Exile self.
//   shorthand       a keyword that is a trigger and an action: Bounty N = Bounty weight × Gain × N.
//                   `both` (2026-10-19): the number fills both fields (Kin Rally N = On Ally Played × Buff +N/+N).
//   CLI             node tools/skill_costs.js --diff [table.json]  cards whose S moved more than 2 from the 2026-10-18 model,
//                   and every card whose budget pass/fail flips.
// 2026-10-19 (package BF): N comes from bramblewood-budget.js (budget v5 since 13:52: "(Base + L/3) * (1 + L/30)", L/5 here), the one copy of the
// formula the game, these tools and the hub share; the hub inlines that file ahead of this one (window.BramblewoodBudget).
// 2026-10-19 (BF2, owner 15:25): Base's map term needs the map where each card becomes obtainable: canonical/card-obtain-maps.json
// (node tools/forge_curve_2026_10_19.js maps, from the game's cardObtainMap); the hub inlines it as SC_OBTAIN_MAPS. A card's own
// obtainMap field wins.
// 2026-10-21 (package CX5): the game's card editor budget panel and Test Lab call this file too (assemble_arena.py inlines it after
// bramblewood-budget.js, and canonical/skill-costs.json as SKILL_COSTS_TABLE), so the game prices S with this one implementation.
// make(table, opts): opts.fallback(id, value) may price a keyword skill missing from the table (the game's SB_DEFAULT_SKILLS); a
// number it returns replaces the 1 + floor(N/2) default. The missing list now also carries what is missing inside a context skill's braces.
(function(root, factory){ if(typeof module === 'object' && module.exports){ let om = {}; try{ om = require('../canonical/card-obtain-maps.json').maps || {}; }catch(e){} module.exports = factory(require('../bramblewood-budget.js'), om); }
  else root.SkillCosts = factory(root.BramblewoodBudget, typeof SC_OBTAIN_MAPS !== 'undefined' ? SC_OBTAIN_MAPS : (root.SC_OBTAIN_MAPS || {})); })(typeof self !== 'undefined' ? self : this, function(BB, OBTAIN){
  'use strict';
  const LADDER = BB.LADDER;
  // SKILLS2 (2026-12-30): Shield and stats to a whole group are the actions shield / buff with a sub now; their measured prices keep their own rows
  // (grantShield.allies / .adjacent / .surrounding, buffAll), read by the old shape
  const SHIELD_ROW = {all: 'allies', beside: 'adjacent', around: 'surrounding'};
  function groupPriced(t){ if(!t || t.who !== 'ally') return t;
    if(t.do === 'shield' && SHIELD_ROW[t.sub]) return {on: t.on, do: 'grantShield', [SHIELD_ROW[t.sub]]: t.amount, once: t.once};
    if(t.do === 'buff' && t.sub === 'all') return Object.assign({}, t, {do: 'buffAll', sub: undefined});
    return t; }
  const r2 = v=> Math.round(v * 100) / 100;
  const COWER_ARMOR_UPTIME = 0.4; // Cower N's Armor (2026-10-31, package ENG15): see skillCost
  const ONE_SHOT = ['onSpawn', 'onDeath', 'onReady', 'onPlay' /* SKILLS3 */]; // 2026-10-19 (package TC): triggers that fire at most once anyway; `once` changes nothing
  const numOf = v=> typeof v === 'number' ? v : (Array.isArray(v) ? v.reduce((a, b)=> a + (+b || 0), 0) : 0);
  // The level the budget uses (card_balance.js since 2026-10-18): rewards 1, Base / Starter / tutorial / quest cards 0.
  function levelOf(d){ const k = d.source && d.source.kind, qs = k === 'quest' || k === 'errand' || k === 'base';
    return (d.faction || d.id === 'wandering-traveller') ? 1 : ((d.basic || d.rarity === 'starter' || d.tutorial || d.quest || qs) ? 0 : 1); }
  function rankOf(d){ return BB.rankOf(d && d.rarity); }
  const ritualPts = BB.ritualPts;

  function make(table, opts){
    const by = kind=>{ const m = {}; (table[kind] || []).forEach(x=> m[x.id] = x); return m; };
    const SK = by('skills'), TR = by('triggers'), AC = by('actions'), MO = by('modifiers');
    const ALIAS = table.aliases || {}, SH = table.shorthands || {}, B = table.budget || {}, HALF = table.halfMiss || [];
    const ZL = table.zoneLife || null; // ZONES3 (2027-01-01)
    const ZH = table.zeitHome || {}; // BAL11 (2026-11-02): per card {night, day} shares on its home maps
    const LH = table.lumberHome || {}; // BAL12 (2026-11-02): per Lumber maker the mean Lumber cost of its home lists' pools (bramblewood-budget.js lumberHomeMult)
    // 2026-11-06 (package CONTENT12, decision DELIV-1 a: "give Delivery the home price again"): the skill keys priced x lumberHomeMult besides
    // bramblewood-budget.js LUMBER_MAKER_KEYS (onReadyGold): table.lumberHomeKeys (Delivery, Delivery every turn), only while they deliver Lumber
    // (no deliveryRes, or 'lumber'; Stone / Metal / Uranium deliveries keep the flat price)
    const LHK = new Set([...(BB.LUMBER_MAKER_KEYS || []), ...((table.lumberHomeKeys && table.lumberHomeKeys.keys) || [])]);
    const mod = (id, d)=> MO[id] && typeof MO[id].value === 'number' ? MO[id].value : d;
    const actEntries = {}; (table.actions || []).forEach(a=>{ const base = a.id.split('.')[0]; (actEntries[base] = actEntries[base] || []).push(a); });
    function skillCost(id, v){
      const e = SK[id]; if(!e) return null;
      const n = numOf(v), val = +e.value || 0;
      // ENG12 (2026-10-28): priced by the 4-round rule in bramblewood-budget.js (e.logic). Without the card: the time of day at its uptime
      // (value) x 2 per Attack point (the flag; true = +1) or 1 per Health point (the Hp key); Shock at Attack 0; Shock Bolt N: Arrow N + its Shock.
      if(e.logic === 'zeit') return r2(val * (/Hp$/.test(id) ? n : g('attackWeight', (BB.DEFAULTS && BB.DEFAULTS.attackWeight) || 2) * (v === true ? 1 : n))); // BUDGET2 (2026-10-31): x the Attack weight (3; was 2)
      if(e.logic === 'shock') return id === 'shockBolt' ? r2((skillCost('arrow', v) || 0) + BB.shockBoltShockS(0) + (Number(e.arc) || 0) /* RULES2 (2026-12-15): the lightning's arc, measured */) : BB.shockS(v, 0);
      // Cower N (2026-10-31, package ENG15, owner FF6): the number is Armor while it cowers, not a size: Cower's own price (the lost swing,
      // measured on 'shell') + Armor N's at COWER_ARMOR_UPTIME (the rounds it cowers: about 4 in 10 of a front unit's rounds after a hit).
      // 'shell' / 'flee' (a string) keep the plain price. By logic, not measured.
      if(id === 'cower' && typeof v === 'number' && v > 0) return r2(val + (skillCost('armor', v) || 0) * COWER_ARMOR_UPTIME);
      // 2026-10-24 (package EN5, owner BP-1: "price it according to your simulation. Note that bigger numbers make them stronger"): an 'n'
      // skill with `pow` costs value × N^pow (Bleed, Poison: fitted to the robust skill test's worth at N 1-3), not value × N.
      if(e.perN != null && typeof v === 'number' && v > 0) return r2(+e.perN * v); // ENG35 (2026-11-07): a skill whose plain flag and number differ in kind (Leech: the damage dealt / heal N a hit), canonical/skill-costs.json perN
      if(e.scale === 'n'){ const N = Math.max(1, v === true && e.payDefault ? e.payDefault : n); return e.pow != null ? r2(val * Math.pow(N, +e.pow)) : val * N; }
      if(e.scale === 'half') return val * (1 + (n > 1 ? Math.floor(n / 2) : 0));
      if(e.scale === 'mult') return 0; // TUT2 (2026-10-30): Slow is a multiplier on the card's S (cardS, bramblewood-budget.js slowSMultOf), no price of its own
      // EN5 (2026-10-24): `plus` names a skill its number buys on top (Hemorrhage N: the doubling's fixed price + Bleed N's)
      if(e.plus && v !== true && n > 0){ const x = skillCost(e.plus, n); return val + (x || 0); }
      return val;
    }
    // One action's value for a trigger entry t (or a shorthand's number). Returns {value, missing}.
    function actionValue(t, card){
      t = groupPriced(t); let id = ALIAS[t.do] || t.do; if(id === 'exile' && (!t.who || t.who === 'self')) id = 'exileSelf';
      const list = actEntries[id]; if(!list) return {value:1, missing:'action:' + t.do};
      const fields = list.map(a=> a.per).filter(Boolean), has = f=> t[f] != null && t[f] !== '';
      let v = 0;
      list.forEach(a=>{ let x = 1;
        if(a.per){ const raw = t[a.per]; x = raw === 'attack' ? (card && card.attack || 0) : has(a.per) ? (+raw || 0) : (fields.some(f=> f !== a.per && has(f)) ? 0 : 1); }
        v += (+a.value || 0) * x; });
      if(t.who && t.who !== 'self' && t.sub !== 'all' && (t.targets | 0) > 1) v *= Math.min(8, t.targets | 0);
      if(id === 'spawnCard' && t.defId) v *= tokenGrowth(t.defId, card && card.formLevel); // LVL11 (2026-11-19): the token at the card's level
      if(id === 'muster') v *= (t.who === 'enemy' ? mod('musterFoe', -0.42) : 1) * Math.pow(mod('musterFit', 0.65), Object.values(t.fit || {}).filter(x=> !/^>=/.test(x)).length); // SKILLS3 (2026-12-30): priced by the best card that fits: Any is the dearest, "at least" is no cheaper
      if(t.sub === 'all') v *= mod('subAll', 2);
      if(['arrow', 'missile', 'damage'].includes(id) && t.times > 1) v *= Math.min(8, t.times | 0); // SKILLS2 (2026-12-30): Flurry, the hit N times
      if(t.everyone) v *= mod('everyone', 1); // 2026-11-22 (package SKMPRICE, SKM4-1 b): a trigger that hits everyone, its own side too (Granite Ox Golem's Stun reads -0.78): x the table's 'everyone' modifier
      // EN6 (2026-10-24): – bramble on Arrow, Missile and Deal damage (one opponent): x the table's 'bramble' modifier (bramblewood-budget.js EN6_BRAMBLE_MULT)
      if(t.bramble && (BB.EN6_BRAMBLE_ACTIONS || []).includes(id) && t.sub !== 'all') v *= mod('bramble', BB.EN6_BRAMBLE_MULT || 0.9);
      // EN7 (2026-10-24): – poison / – bleed on Arrow, Missile and Deal damage (one opponent): + the tip x the Poison (Bleed) action's value at the
      // card's own N (at least 1) (bramblewood-budget.js EN7_TIP_MULT)
      if((t.withPoison || t.withBleed) && (BB.EN7_TIP_ACTIONS || []).includes(id) && t.sub !== 'all'){ const ce = (card && card.effects) || {}, tip = mod('tip', BB.EN7_TIP_MULT || 0.9);
        if(t.withPoison && actEntries.poison) v += tip * (+actEntries.poison[0].value || 0) * Math.max(1, numOf(ce.poison));
        if(t.withBleed && actEntries.bleed) v += tip * (+actEntries.bleed[0].value || 0) * Math.max(1, numOf(ce.bleed)); }
      return {value:v, missing:null};
    }
    // LVL11 (2026-11-19, owner 11-18 21:31 "Tokens should also grow in strength"): a summoned token comes out at its summoner's level and grows by its
    // own levelBonus (bramblewood-engine.js eng36StatsAt), so a Spawn / On Death Spawn at level L (formAt's formLevel) costs x the token's stat points
    // (3A + H) at L / at its base level. Token defs: opts.tokenDef(id) (the game's card editor), else canonical/cards.json under Node; none: x1.
    let tokDefs = null;
    function tokenDefOf(id){ if(opts && opts.tokenDef) return opts.tokenDef(id) || null;
      if(tokDefs == null){ tokDefs = {}; try{ if(typeof require === 'function') require('../canonical/cards.json').forEach(d=>{ if(d && d.levelBonus) tokDefs[d.id] = d; }); }catch(e){} }
      return tokDefs[id] || null; }
    function tokenGrowth(id, L){ const d = L > 1 && tokenDefOf(id); if(!d || !d.levelBonus || d.attack == null) return 1;
      const b = BB.levelBonusAt(d, Math.min(10, L), d.baseLevel != null ? +d.baseLevel : 1 /* tokens start at Level 1 */), aw = g('attackWeight', 3), p0 = aw * (+d.attack || 0) + (+d.health || 0);
      return b && p0 > 0 ? r2((p0 + aw * b.attack + b.health) / p0) : 1; }
    function triggerWeight(t){
      const e = TR[t.on]; if(!e) return {w:1, missing:'trigger:' + t.on};
      let w = +e.value || 0;
      if(t.on === 'perTurn' && t.every > 1) w *= t.every == 2 ? mod('every2', 0.5) : 1 / t.every; // SKILLS2 (2026-12-30): every 2nd / 3rd turn (was: one side's turns)
      // 2026-10-19 (package TC): onceCap is 0.66 since the measured worth was applied (below On Spawn's 1), so `once` on a trigger
      // that fires once anyway (On Spawn, On Death, On Ready) would have made the same card cheaper; it only caps repeating triggers.
      if(t.once && !ONE_SHOT.includes(t.on)) w = Math.min(w, mod('onceCap', 1));
      return {w, missing:null};
    }
    // SKILL2 (2026-10-31): table.pairs["on>do"].mult, a measured trigger-and-action pair's own factor (its worth / weight x action), so a pair
    // re-priced from its measure moves no other pair sharing its trigger or its action
    const PAIRS = table.pairs || {};
    function pairMult(t){ t = groupPriced(t); const p = PAIRS[t.on + '>' + (ALIAS[t.do] || t.do)]; return p && typeof p.mult === 'number' ? p.mult : 1; }
    function triggerCost(t, card){ const a = triggerWeight(t), b = actionValue(t, card), pm = pairMult(t);
      return {cost:r2(a.w * b.value * pm), weight:r2(a.w * pm), value:r2(b.value), missing:[a.missing, b.missing].filter(Boolean)}; }
    // S of a card's effects: {S, parts:[[kind, id, cost, detail]], missing:[ids with no entry]}.
    function cardS(effects, card){
      const own = !!card && effects === card.effects; // PRICE6 (2026-12-15): the card's own effects (not a skill's braces): its damage type is priced once, here
      if(BB.XP) effects = BB.XP(effects); // ENG35 (2026-11-07): fused skill parameters read as their flat keys (bramblewood-budget.js XP), prices unchanged
      const parts = [], missing = []; let S = 0;
      // BAL11 (2026-11-02): the card's time-of-day share on its home maps (table.zeitHome, tools/bal9/zeit_home_2026_11_02.js) for zeitS, the
      // Nocturnal / Diurnal braces and the Nightblind / Sunshy drawbacks (bramblewood-budget.js ZEIT_HOME_WEIGHT)
      const home = card && card.id && ZH[String(card.id).split('@')[0]] || null;
      // BAL12 (2026-11-02, owner BAL11-4 a): a Lumber maker's skill x lumberHomeMult(its home lists' mean Lumber cost)
      const lm = BB.lumberHomeMult && card && card.id ? BB.lumberHomeMult(LH[String(card.id).split('@')[0]]) : 1;
      Object.entries(effects || {}).forEach(([k, v])=>{
        if(k === 'triggers'){ (Array.isArray(v) ? v : []).forEach(t=>{ if(!t) return; const c = triggerCost(t, card); missing.push(...c.missing); const lg = BB.lumberGainS ? BB.lumberGainS(skillCost('onReadyGold', 1), t) : null /* BAL12 (2026-11-02): priced from On Ready +1 Lumber */, c0 = lg != null ? lg : c.cost; const x = lm !== 1 && BB.isLumberTrigger && BB.isLumberTrigger(t) ? r2(c0 * lm) : c0; S += x; parts.push(['trigger', t.on + ' → ' + t.do, x, (lg != null ? 'onReadyGold x ' + (Math.max(1, +t.amount || 1)) + '^' + BB.LUMBER_GAIN_POW : c.weight + ' × ' + c.value) + (x !== c0 ? ' x' + lm + ' at home (BAL12)' : '')]); }); return; }
        // SKILLS2 (2026-12-30, owner C-6): Flurry of Arrows N (x K) = its arrow's price K times (was a flat 6 / 12 whatever the arrow)
        if(k === 'arrowCount'){ const one = effects.arrow != null ? {arrow: effects.arrow} : effects.archer != null ? {archer: effects.archer} : null, c = one ? r2(cardS(one, null).S * (Math.min(8, Math.max(1, Math.round(+v || 1))) - 1)) : 0;
          S += c; parts.push(['skill', k, c, 'its arrow, once more each']); return; }
        // HASTENUI (2026-12-09): Carrion {action} (carrionDo, ENGSK1208) runs its action On Any Death instead of the heal: On Any Death's weight x the
        // action's value (triggerCost) x its measured pair factor, else a measured shorthand's on the same trigger and action (Harbinger's for Empower,
        // so Carrion {Empower self +N/+N} = Harbinger N, the same play); the plain carrion flag beside the braces costs nothing.
        if(k === 'carrion' && effects.carrionDo && typeof effects.carrionDo === 'object'){ parts.push(['skill', k, 0, 'its braces carry the cost']); return; }
        if(k === 'carrionDo' && v && typeof v === 'object'){ const t = Object.assign({}, v, {on: 'onAnyDeath'}), act = ALIAS[t.do] || t.do, w = triggerWeight(t), a = actionValue(t, card);
          const sh = PAIRS['onAnyDeath>' + act] ? null : Object.values(SH).find(s=> s.trigger === 'onAnyDeath' && s.action === act && typeof s.mult === 'number'), m = sh ? sh.mult : pairMult(t), c = r2(w.w * a.value * m);
          if(w.missing) missing.push(w.missing); if(a.missing) missing.push(a.missing); S += c; parts.push(['trigger', k, c, 'On Any Death ' + w.w + ' × ' + r2(a.value) + (m !== 1 ? ' × ' + m : '')]); return; }
        // Context skills (2026-10-21, package CX2): CONTEXT_MULT (0.4) x the S of the skills in their braces, across all their phases
        // (bramblewood-budget.js contextS); the plain flag beside the braces (tide next to tideGrant ...) costs nothing then.
        // ENG10 (2026-10-26, PROP1-4): the threshold skills, braces x the measured share at their N (bramblewood-budget.js thrS)
        // ENG24 (2026-11-04): Meld { X }, X's S x the measured MELD_MULT (bramblewood-budget.js meldS)
        { const ml = BB.meldS ? BB.meldS(k, v, inner=>{ const r = cardS(inner, card); missing.push(...r.missing); return r.S; }) : null;
          if(ml){ S += ml.S; parts.push(['context', k, ml.S, ml.mult + ' × ' + ml.inner]); return; } }
        { const th = BB.thrS ? BB.thrS(k, v, effects, inner=>{ const r = cardS(inner, card); missing.push(...r.missing); return r.S; }) : null;
          if(th){ S += th.S; parts.push(['context', k, th.S, th.mult + ' × ' + th.inner]); return; } }
        // ENG12 (2026-10-28, owner L11): Nocturnal / Diurnal / Crepuscular (+A/+H) at their measured uptime x (2A + H) (bramblewood-budget.js zeitS);
        // a Nocturnal unit's dark-sight (ENG11) adds Darksight's price x the share of rounds in a dark fight, once (not beside Darksight)
        { const zs = BB.zeitS ? BB.zeitS(k, effects, home) : null;
          if(zs){ let c = zs.S; const sightKey = k === 'nocturnal' || (k === 'nocturnalHp' && !effects.nocturnal);
            if(sightKey && !effects.darksight && BB.ZEIT_DARK_SHARE) c = r2(c + BB.ZEIT_DARK_SHARE * (skillCost('darksight', true) || 0));
            S += c; parts.push(['context', k, c, zs.mult ? zs.mult + ' × ' + zs.inner + (c !== zs.S ? ' + dark sight' : '') : (c ? 'dark sight' : 'beside its flag or braces')]); return; } }
        // ENG12 (2026-10-28, owner L5): Shock and Shock Bolt by the 4-round rule, with the card's own Attack (bramblewood-budget.js shockS)
        if(k === 'shock' && SK.shock && SK.shock.logic === 'shock'){ const c = BB.shockS(v, card && card.attack); S += c; parts.push(['skill', k, c, '4-round rule']); return; }
        if(k === 'shockBolt' && SK.shockBolt && SK.shockBolt.logic === 'shock'){ const c = r2((skillCost('arrow', v) || 0) + BB.shockBoltShockS(card && card.attack) + (Number(SK.shockBolt.arc) || 0) /* RULES2 (2026-12-15): + the arc, measured */); S += c; parts.push(['skill', k, c, 'Arrow ' + numOf(v) + ' + Shock' + (SK.shockBolt.arc ? ' + arc' : '')]); return; }
        if(BB.contextFlagCovered && BB.contextFlagCovered(k, effects)){ parts.push(['skill', k, 0, 'its braces carry the cost']); return; }
        { const cx = BB.contextS ? BB.contextS(k, v, inner=>{ const r = cardS(inner, card); missing.push(...r.missing); return r.S; }, BB.zeitGrantMult ? BB.zeitGrantMult(k, home) : undefined /* BAL11 */) : null; // CX5: inner misses reported
          if(cx){ S += cx.S; parts.push(['context', k, cx.S, cx.mult + ' × ' + cx.inner]); return; } }
        // SKILL2 (2026-10-31): x the shorthand's own `mult` (its measured worth / trigger x action), so the shared trigger weight and action value stay
        if(SH[k]){ const sh = SH[k], N = numOf(v) || 1, w = triggerWeight({on:sh.trigger}), a = actionValue(sh.both ? {do:sh.action, amount:N, amount2:N} : sh.field ? {do:sh.action, [sh.field]:N} : {do:sh.action, amount:N}, card) /* field (2026-10-19, SK1): Spoils is Health only */, c = r2(w.w * a.value * (typeof sh.mult === 'number' ? sh.mult : 1)); // both (2026-10-19, package GI): +N/+N, Kin Rally
          if(w.missing) missing.push(w.missing); if(a.missing) missing.push(a.missing); S += c; parts.push(['shorthand', k, c, w.w + ' × ' + r2(a.value)]); return; }
        // EN6 (2026-10-24): Arrow / Fire Arrow / Fire Bolt – bramble: (bramble - 1) x the shot's own price (nothing without the shot)
        if(BB.EN6_BRAMBLE_SHOTS && BB.EN6_BRAMBLE_SHOTS[k]){ const base = BB.EN6_BRAMBLE_SHOTS[k], sc = v && effects[base] ? (skillCost(base, effects[base]) || 0) : 0, c = r2((mod('bramble', BB.EN6_BRAMBLE_MULT || 0.9) - 1) * sc); S += c; parts.push(['skill', k, c, 'x' + mod('bramble', 0.9) + ' of ' + base]); return; }
        // EN7 (2026-10-24): Arrow / Fire Arrow / Fire Bolt – poison / – bleed: tip x the price of Poison (Bleed) at the unit's own N (at least 1),
        // nothing without the shot; Dive's extra uses (effects.diveUses N): (N - 1) x Dive's price
        if(BB.EN7_TIP_SHOTS && BB.EN7_TIP_SHOTS[k]){ const [base, st] = BB.EN7_TIP_SHOTS[k], c = v && effects[base] ? r2(mod('tip', BB.EN7_TIP_MULT || 0.9) * (skillCost(st, Math.max(1, numOf(effects[st]))) || 0)) : 0; S += c; parts.push(['skill', k, c, 'x' + mod('tip', 0.9) + ' of ' + st]); return; }
        // ENG36 (2026-11-08): a status Resist / Weakness / Immune entry ('status:<key>') costs its canonical/skill-costs.json statusResist
        // price (by reasoning: tools/eng36_status_prices_2026_11_08.js); the list's other entries keep the price the list had (a list of
        // statuses only has no base price), so every card priced before is priced the same.
        if((k === 'resist' || k === 'weakness' || k === 'immune') && Array.isArray(v) && v.some(x=> typeof x === 'string' && x.indexOf('status:') === 0)){
          const STR = table.statusResist || {}, col = k === 'immune' ? 'immune' : k === 'resist' ? 'resist' : 'weak';
          const st = v.filter(x=> typeof x === 'string' && x.indexOf('status:') === 0), rest = v.filter(x=> !st.includes(x));
          let c = 0; st.forEach(x=>{ const row = STR[x.slice(7)]; if(row && typeof row[col] === 'number') c += row[col]; else missing.push('status:' + x.slice(7)); });
          if(rest.length){ let b = skillCost(k, rest); if(b == null){ const f = opts && opts.fallback ? opts.fallback(k, rest) : null; b = typeof f === 'number' ? f : 1; } c += b; }
          c = r2(c); S += c; parts.push(['skill', k, c, st.length + ' status entr' + (st.length === 1 ? 'y' : 'ies') + ' (ENG36)']); return; }
        // ENG37 (2026-11-08, owner 11:03): Armoured Shield (shield.armor, effects.shieldArmor M): Armor M's price x the share of a 4-round life the
        // unit's own Shield N lasts (rounds = N / max(1, 3 - M), share = min(1, rounds / 4)); nothing without a Shield. By reasoning (skill-costs.json).
        if(k === 'shieldArmor'){ const M = Math.max(0, numOf(v)), N = effects.shield ? (effects.shield === true ? 1 : Math.max(0, numOf(effects.shield))) : 0;
          const share = N > 0 && M > 0 ? Math.min(1, N / Math.max(1, 3 - M) / 4) : 0, c = r2(share * (skillCost('armor', M) || 0)); S += c; parts.push(['skill', k, c, 'Armor ' + M + ' x ' + r2(share) + ' (while its Shield lasts)']); return; }
        // ENG37 (2026-11-08, owner 11:03): Shell (after attacking) (shell.when 'afterAttack', effects.shellWhen): afterAttackMult x Shell N's own price on
        // top (measured, skill-costs.json shellWhen); any other value costs nothing (the default rule); nothing without a Shell.
        if(k === 'shellWhen'){ const m = SK.shellWhen && +SK.shellWhen.afterAttackMult || 0, c = v === 'afterAttack' && effects.shell ? r2(m * (skillCost('shell', effects.shell) || 0)) : 0; S += c; parts.push(['skill', k, c, v === 'afterAttack' ? 'x' + m + ' of shell (after attacking)' : 'default']); return; }
        // ROAD2 (2027-01-01): Swarm with a number (swarmN, or n in the skill itself) costs N^nPow x Swarm's price (it cost the same at 1 and 3); nPow measured, skill-costs.json swarm.nPow
        if((k === 'swarmN' && effects.swarm) || (k === 'swarm' && v && v.n > 1)){ const N = Math.max(1, k === 'swarmN' ? numOf(v) : +v.n), one = skillCost('swarm', true) || 0, c = r2(one * (Math.pow(N, (SK.swarm && +SK.swarm.nPow) || 1) - (k === 'swarmN' ? 1 : 0))); S += c; parts.push(['skill', k, c, 'Swarm x ' + N]); return; }
        // ZONES3 (2027-01-01): how long a zone lies (zone<Kind>Life): x the zone's own price, which is for 3 rounds (the table's zoneLife {once, fight}, measured;
        // N rounds: N / 3, at most fight); nothing without the zone
        if(ZL && /^zone[A-Z]\w*Life$/.test(k)){ const z = k.slice(0, -4), m = v === 'once' ? ZL.once : v === 'fight' ? ZL.fight : Math.min(ZL.fight, (numOf(v) || 3) / 3), c = effects[z] ? r2((m - 1) * (skillCost(z, effects[z]) || 0)) : 0;
          S += c; parts.push(['skill', k, c, 'x' + r2(m) + ' of ' + z]); return; }
        if(k === 'diveUses'){ const c = effects.dive ? r2(Math.max(0, numOf(v) - 1) * (skillCost('dive', effects.dive) || 0)) : 0; S += c; parts.push(['skill', k, c, 'extra dives']); return; }
        // ENG40 (2026-11-09): Esprit {v: 0, hp: N} costs only its Health part (bramblewood-budget.js zeroFree); Hoard N by its resource
        // (every 3 Lumber / 2 Stone / 1 Metal: the table's hoard price x bramblewood-budget.js HOARD_RES_MULT)
        if(BB.zeroFree && BB.zeroFree(k, v)){ parts.push(['skill', k, 0, 'v 0: its parameters carry it (ENG40)']); return; }
        { const hs = BB.hoardS && SK.hoard ? BB.hoardS(k, v, effects, skillCost('hoard', 1)) : null; if(hs){ S += hs.S; parts.push(['skill', k, hs.S, 'x' + hs.mult + ' (' + hs.res + ', ENG40)']); return; } }
        if(k === 'onDeathSpawn' && v && v.defId && card && card.formLevel > 1){ const gr = tokenGrowth(v.defId, card.formLevel), c0 = skillCost(k, v); if(gr !== 1 && c0 != null){ const c = r2(c0 * gr); S += c; parts.push(['skill', k, c, 'x' + gr + ' (the token at Level ' + card.formLevel + ', LVL11)']); return; } }
        if(SK[k] && SK[k].byValue && SK[k].byValue[v] != null){ const c = +SK[k].byValue[v]; S += c; parts.push(['skill', k, c, String(v)]); return; } // NOTES1 (2027-01-01): a parameter priced by its value (Delivery {Berries})
        let c = skillCost(k, v); if(c == null && BB.SPL && BB.SPL.aliasOf && BB.SPL.aliasOf(k)) c = 0; // 2026-11-19 (TESTFIX6): a family's parameter with no row of its own (plunderRes) is priced in its skill
        if(c == null){ missing.push('skill:' + k); const f = opts && opts.fallback ? opts.fallback(k, v) : null; c = typeof f === 'number' ? f : 1 + (numOf(v) > 1 ? Math.floor(numOf(v) / 2) : 0); } // CX5: the caller's fallback
        if(lm !== 1 && LHK.has(k) && (!effects.deliveryRes || effects.deliveryRes === 'lumber' || (BB.LUMBER_MAKER_KEYS || []).includes(k))){ c = r2(c * lm); S += c; parts.push(['skill', k, c, 'x' + lm + ' at home (BAL12)']); return; } // BAL12 (2026-11-02): On Ready Lumber at its lists' mean cost
        { const zm = BB.zeitDrawbackMult ? BB.zeitDrawbackMult(k, home) : 1; if(zm !== 1){ c = r2(c * zm); S += c; parts.push(['skill', k, c, 'x' + zm + ' at home (BAL11)']); return; } } // BAL11 (2026-11-02): Nightblind / Sunshy at their home share
        S += c; parts.push(['skill', k, c, '']);
      });
      // EN7 (2026-10-24, owner 13:12 #5): Poison / Bleed now ride on Pounce and Ambush too: a share of their price on top (bramblewood-budget.js EN7_EXTRA_HIT)
      if(BB.EN7_EXTRA_HIT){ Object.keys(BB.EN7_EXTRA_HIT).forEach(x=>{ if(!effects || !effects[x]) return; let st = 0;
        (BB.EN7_EXTRA_HIT_KEYS || []).forEach(q=>{ if(effects[q]) st += skillCost(q, effects[q]) || 0; });
        if(st > 0){ const c = r2(BB.EN7_EXTRA_HIT[x] * st); S += c; parts.push(['combo', x + '+status', c, BB.EN7_EXTRA_HIT[x] + ' x ' + r2(st)]); } }); }
      // PRICE6 (2026-12-15): a unit whose hits deal shock (the arc, the Wet chain) pays the measured damage-type term (bramblewood-budget.js dmgTypeS)
      if(own && BB.dmgTypeS){ const c = BB.dmgTypeS(card); if(c){ S += c; parts.push(['damage', card.dmgType, c, 'its hits deal ' + card.dmgType]); } }
      // TUT2 (2026-10-30, owner ENG13-2 "The price should be *0.85 instead"): Slow multiplies the rest of a positive S (bramblewood-budget.js slowSMultOf)
      if(effects && effects.slow && S > 0 && BB.slowSMultOf){ const sm = BB.slowSMultOf(effects, SK.slow); if(sm !== 1){ const c = r2(S * sm - S); S += c; parts.push(['modifier', 'slow', c, 'x' + sm + ' of ' + r2(S - c)]); } }
      return {S:r2(S), parts, missing};
    }
    const g = (k, d)=> B[k] == null ? d : B[k];
    // N at the level the card starts at (or `lv`): budget v5 (2026-10-19 13:52, BF2), N = (Base + L/5) x (1 + L/30), Level 0 Base - 1
    // (bramblewood-budget.js); B (the table's budget numbers) feeds Base. budgetV3N (Base + 2L) and budgetV4N ((Base - 1 + L)(1 + L/20))
    // are the old ones, for comparisons.
    const withMap = d=> d && d.obtainMap == null && OBTAIN && OBTAIN[d.id] != null ? Object.assign({}, d, {obtainMap: OBTAIN[d.id]}) : d;
    function budgetBase(d){ return BB.baseOf(withMap(d), B); }
    // 2026-10-21 (BF5): x the card's N multiplier (no abilities x plainBonus, only light ones x lightBonus; the parameters of other skills
    // are the table's "a parameter of another skill" entries). Fragile is fragileUse on the caps' left sides since 2026-10-22 (BF7), not on N.
    const PARAMS = [...new Set((table.skills || []).filter(s=> /parameter of/.test((s.note || '') + ' ' + (s.measuredWhy || ''))).map(s=> s.id).concat(BB.PARAMS || []))];
    // 2026-11-19 (package SKFIN): the multiplier reads the card with its Level 0 / 1 skills laid on (BB.budgetDef, at lv, default 1), as budget()
    // and the card editor (ceBudgetRefresh) do since ENG52: a card whose skills arrive at Level 1 is no longer "plain" (plainBonus) here only
    function budgetMult(d, lv){ if(BB.budgetDef && d) d = BB.budgetDef(d, lv == null ? 1 : lv); return BB.nMultOf ? BB.nMultOf((d && d.effects) || {}, B, PARAMS.length ? PARAMS : null) : 1; }
    function budgetN(d, lv){ return r2(BB.nAt(budgetBase(d), lv == null ? levelOf(d) : lv, B) * budgetMult(d, lv)); }
    // v3 / v4 comparisons use the Base they had (no map term)
    function budgetV3N(d, lv){ return r2(BB.baseOf(d, Object.assign({}, B, {perMap: 0})) + g('perLevel', 2) * (lv == null ? levelOf(d) : lv)); }
    function budgetV4N(d, lv){ return BB.nV4(BB.baseOf(d, Object.assign({}, B, {perMap: 0})), lv == null ? levelOf(d) : lv); }
    function obtainMapOf(d){ const x = withMap(d); return +(x && x.obtainMap) || 0; }
    // The budget rules for a card as printed: {N, S, x1, x2, N2, ok, wellUnder, m, parts, missing}; opts.N stands in for N (v3 checks).
    function budget(d, opts){
      if(BB.SPL && d) d = BB.SPL.expandDef(d); // ENG35 (2026-11-07)
      if(BB.budgetDef && d) d = BB.budgetDef(d, opts && opts.level != null ? opts.level : 1); // ENG52 (2026-11-18): + its Level 0 / 1 skills (levelSkills), the card at Level 1 (or the level asked for)
      const e = d.effects || {}, N = opts && opts.N != null ? opts.N : budgetN(d, opts && opts.level), s = cardS(e, d); let m = 1; HALF.forEach(h=>{ if(e[h]) m *= (BB.missMultFor ? BB.missMultFor(h, Object.assign({missMult: g('missMult', 1.5)}, B)) : g('missMult', 1.5)); }); /* 2026-10-31 (coordinator, SPEED1 finding 1): per-skill half-miss from bramblewood-budget.js MISS_MULT_BY, as the game's sbCheck does; was a flat 1.5 */
      if(BB.canopyMultOf) m *= BB.canopyMultOf(e, B); // Canopy Cover (EN5, 2026-10-24): Evasive's multiplier x its uptime under the trees
      // 2026-10-21 (package BX): an Archer never swings (Archer N: its arrow instead), so its Attack is not part of its strength
      // EN6 (2026-10-24): a Hibernate unit's Attack counts only for the rounds it is awake (bramblewood-budget.js EN6_HIBERNATE_UPTIME)
      const A = (e.archer && !(Number(e.archer) < 0)) ? 0 : (d.attack || 0) * (e.hibernate && BB.EN6_HIBERNATE_UPTIME ? 1 - BB.EN6_HIBERNATE_UPTIME : 1), H = d.health || 0, N2 = r2((BB.cap2Limit ? BB.cap2Limit(N, B) : (N / 3) * (N / 3) * 2) * (BB.tempoCap2Mult ? BB.tempoCap2Mult(d, B) : 1)); /* BAL12 (2026-11-02): x the tempo cap of a 0-Lumber Rare */ /* BF11 (2026-10-23): 2×(N/3)² */
      // 2026-10-19 (BF3, owner 16:22: "it's fine to be = to budget"): both rules inclusive, 2A+H+S <= N and A*H+S <= (N/3)^2
      // 2026-10-21 (BF6, owner 15:15: "for the cap-2, it should be AxH+SxS instead"): cap 2 is A*H + S*|S| <= (N/3)^2 (the helper's productScore)
      // 2026-10-22 (BF7, owner, pass III): the helper's capScores: m on the stat terms only, f x the whole left side for Fragile (0.7)
      const sc = BB.capScores(A, H, s.S, e, B, {m}), x1 = sc.x1, x2 = sc.x2;
      return {N, S:s.S, x1, x2, N2, ok: x1 <= N && x2 <= N2, wellUnder: x1 <= N && x2 <= N2 && x1 <= N * 0.6, m, f: sc.f, parts:s.parts, missing:s.missing};
    }
    // 2026-11-18 (package LVL10): the card as it is at level L (`from` its base level, default levelOf): stats from its levelBonus (else the
    // Forge curve; below its base the x0.85 hatchling), skills from bramblewood-budget.js levelEffectsAt; budgetAt prices it at N(L).
    function formAt(d, L, from){ from = from == null ? levelOf(d) : from; let A = d.attack, H = d.health;
      if(L > from && (A != null || H != null)){ const row = BB.forgeCurve(withMap(d), from, L).rows[L]; if(row){ A = row.attack; H = row.health; } }
      else if(L < from){ const r = v=> v == null ? v : Math.max(v > 0 ? 1 : 0, Math.round(v * 0.85)); A = r(A); H = r(H); }
      return Object.assign({}, d, {attack: A, health: H, effects: BB.levelEffectsAt(d, L, null, from), levelSkills: undefined, levelBonus: undefined, formLevel: L /* LVL11: its tokens' level */}); }
    function budgetAt(d, L, from){ return budget(formAt(d, L, from), {level: L}); }
    return {skillCost, actionValue, triggerWeight, triggerCost, cardS, budgetBase, budgetN, budgetMult, budgetV3N, budgetV4N, obtainMapOf, budget, formAt, budgetAt};
  }
  // Frozen copy of the 2026-10-18 model (SB_SKILLS in card_balance.js before this change; the Test Lab's SB_DEFAULT_SKILLS), for
  // comparisons only: every trigger list costs 1 in all, Bounty 0, a skill with no set cost 1 + floor(N/2).
  const LEGACY = {penance:'-v', bloodTithe:'-v', flying:0, evasive:0, swift:0, shadow:0, blind:0, bounty:0, quick:2, helmet:2, darksight:1, swimmer:1, diurnal:1, nocturnal:1, crepuscular:1, tide:1, molting:1, dynamite:0, leader:0, armor:'v', poison:'v', thorns:'v', heal:'v', regen:'v', rebuild:'v', creative:0, bleed:'v', snipe:'v', arrows:'v', crabClaws:0, relic:2}; // + Relic (2026-10-19, package E)
  const LEGACY_PAY = {penance:3, bloodTithe:2};
  function legacyS(effects){ let S = 0; Object.entries(effects || {}).forEach(([k, v])=>{ const rule = LEGACY[k], num = numOf(v);
    if(rule === 'v') S += Math.max(1, num); else if(rule === '-v') S -= Math.max(1, v === true ? (LEGACY_PAY[k] || 1) : num); else if(typeof rule === 'number') S += rule; else S += 1 + (num > 1 ? Math.floor(num / 2) : 0); });
    return S; }
  // The cards the balance tools measure (card_balance.js's fieldable list).
  const measured = c=> !c.token && !c.test && !c.hallOfFame && !c.baseId && !c.field;
  return {make, groupPriced, legacyS, levelOf, rankOf, ritualPts, measured, LADDER};
});

if(typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module){
  const fs = require('fs'), path = require('path'), SC = module.exports, ROOT = path.join(__dirname, '..');
  const args = process.argv.slice(2), file = args.find(a=> !a.startsWith('--')) || path.join(ROOT, 'canonical', 'skill-costs.json');
  const T = SC.make(JSON.parse(fs.readFileSync(file, 'utf8'))), cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'cards.json'), 'utf8')).filter(SC.measured);
  if(args.includes('--diff')){
    const rows = cards.map(c=>{ const b = T.budget(c), oldS = SC.legacyS(c.effects), r2 = v=> Math.round(v * 100) / 100;
      let m = 1; ['evasive','swift','flying','shadow'].forEach(h=>{ if((c.effects || {})[h]) m *= ({flying: 1.39, evasive: 1.37, shadow: 1.1}[h] || 1.5); }); /* BF10 / BF12 (2026-10-23): per-skill half-miss */
      const A = c.attack || 0, H = c.health || 0, oldOk = r2((2*A + H + oldS)*m) < b.N && r2((A*H + oldS)*m) < b.N2;
      return {id:c.id, name:c.name, oldS, S:b.S, d:r2(b.S - oldS), oldOk, ok:b.ok, missing:b.missing, parts:b.parts}; });
    const big = rows.filter(r=> Math.abs(r.d) > 2).sort((a, b)=> b.d - a.d), flip = rows.filter(r=> r.oldOk !== r.ok), miss = [...new Set(rows.flatMap(r=> r.missing))];
    console.log(`S moved more than 2 (${big.length}):`); big.forEach(r=> console.log(`  ${r.name} (${r.id}): ${r.oldS} -> ${r.S} (${r.d > 0 ? '+' : ''}${r.d})  ${r.parts.filter(p=> p[0] !== 'skill').map(p=> p[1] + ' ' + p[2] + ' [' + p[3] + ']').join('; ')}`));
    console.log(`Budget pass/fail flips (${flip.length}):`); flip.forEach(r=> console.log(`  ${r.name} (${r.id}): ${r.oldOk ? 'pass' : 'over'} -> ${r.ok ? 'pass' : 'over'} (S ${r.oldS} -> ${r.S})`));
    if(miss.length) console.log('No entry in the table:', miss.join(', '));
  } else console.log('usage: node tools/skill_costs.js --diff [table.json]');
}
