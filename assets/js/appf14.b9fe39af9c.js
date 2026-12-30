
function migrateNodeEditSet(mapId, ed){
  if(!ed || typeof ed !== 'object') return ed;
  const fixReq = o=> (o && Array.isArray(o.requires)) ? Object.assign({}, o, {requires: o.requires.map(k=> migrateNodeKey(mapId, k))}) : o;
  const out = Object.assign({}, ed);
  if(ed.patches && typeof ed.patches === 'object'){ out.patches = {}; Object.keys(ed.patches).forEach(k=>{ out.patches[migrateNodeKey(mapId, k)] = fixReq(ed.patches[k]); }); }
  if(Array.isArray(ed.added)) out.added = ed.added.map(n=> fixReq(n && typeof n === 'object' ? Object.assign({}, n, {key: migrateNodeKey(mapId, n.key)}) : n));
  if(Array.isArray(ed.removed)) out.removed = ed.removed.map(k=> migrateNodeKey(mapId, k));
  return out;
}
function skillIconHTML(k){ return SKILL_ICON_HTML[k] || SKILL_ICON[k] || ''; }
function bloom2Out(v){ const b = bloom2Value(v), w = [...new Set(b.when.filter(k=> BLOOM2_CONDS.includes(k)))]; if(!w.length) return null;
  const o = {when: w, mode: b.mode}; if(b.lumber > 0) o.lumber = b.lumber; return o; }
function bloomToText(bw){ return bloomLabel(bw).replace(/^Bloom \(|\)/g, '').replace(':', ''); }
function atSkillDefault(p, v){ const d = p && p.defaultValue; if(d == null || v == null) return false;
  if(Array.isArray(d)){ const a = phaseVals(v); return d.every((x, i)=> (Number(a[i])||0) === (Number(x)||0)); }
  return v === true || Number(v) === Number(d); }
function trigStatusName(k){ return TX('ui.eng36-st-' + ({poison:'venom', fragile:'brittle'}[k] || k)); }
function e22Head(k, v, e){
  if(k === 'fortification'){ const z = e22BuildSize(v); return TX('ui.e22-build-head', {a: z.atk, h: z.hp}); }
  if(k === 'fortify') return TX('ui.e22-fortify-head', {x: e22FortifyText(v)});
  if(k === 'unfortify') return TX('ui.eng27-unfortify-head', {x: eng27UnfortifyText(v)});
  if(k === 'grantSkill') return TX('ui.eng27-grant-head', {x: grantText((v && v.skills) || {}) || TX('ui.cx-nothing'), n: eng27GrantN(v)});
  if(k === 'encore') return TX('ui.eng27-encore-head', {x: eng27EncoreWhen(v)});
  if(k === 'brambleArmor') return TX('ui.eng24-barmor-head', {n: eng24BarmorN(v)});
  if(k === 'meld') return TX('ui.eng24-meld-head', {x: grantText(v && typeof v === 'object' ? v : {}) || TX('ui.cx-nothing')});
  if(k === 'delivery') return TX('ui.e22-delivery-head', {res: e22ResName(e22ResOf(e)), n: numOr(Array.isArray(v) ? v[1] : v, 1)});
  if(k === 'deliveryEvery') return TX('ui.e22-delivery-every-head', {res: e22ResName(e22ResOf(e)), n: numOr(v, 1)});
  if(k === 'tribeDelivery') return TX('ui.eng25-tribe-delivery-head', {tribe: eng25TribeOf(v), res: e22ResName(e22ResOf({deliveryRes: e && e.tribeDeliveryRes}))});
  return null; }
function eng36StatusLabel(k){ const s = ENG36_STATUS_LIST[k] || {}; return (s.icon ? s.icon + ' ' : '') + TX('ui.eng36-status-of', {name: TX('ui.eng36-st-' + k)}); }
function deckRankLimitText(b){ return b.rank === 'legendary' ? TX('ui.dr-limit-legendary', {n: b.cap}) : b.rank === 'mythic' ? TX('ui.dr-limit-mythic', {n: b.cap}) : TX('ui.dr-limit-rank', {n: b.cap, rank: _t(deckRankLabel(b.rank))}); }
function sleepSkillText(v){ const c = Array.isArray(v) ? Number(v[0])||0 : 0, d = Array.isArray(v) ? Math.max(1, Number(v[1])||1) : 1, s = d === 1 ? '' : 's';
  return !c ? procSkillText('put the target to Sleep')(v) : c >= 100 ? TX('ui.sk-sleep-sure', {n: d, s, m: d + 1}) : TX('ui.sk-sleep-chance', {c, n: d, s, m: d + 1}); }
function skillHiddenNow(key){ try{ if((matchState && matchState.mode === 'rogue') || document.body.classList.contains('play-ex')  ) return false; }catch(e){}   if(key && !TUT12_SHOWN.has(key) && revealTut12()) return true;   return hiddenSkillSet().has(key); }
function skillOrderSort(items, keyOf){ return items.map((x, i)=> [x, i, skillOrderRank(keyOf(x))]).sort((a, b)=> a[2] - b[2] || a[1] - b[1]).map(a=> a[0]); }
function describeEffects(def, liveCard, opt){
  def = maskHiddenSkills(def);
  const terse = !!(opt && opt.terse);
  const lines = [];
  if(!terse){ const sl = speciesLine(def); if(sl) lines.push(sl); }
  const e = def.effects || {};
  if(def.field){
    const F = FIELD_TEXT;
    const f = F[def.field.id] || {};
    lines.push(`Field — ${f.name||def.field.id} for ${def.field.rounds||3} rounds: ${f.text||''}`); lines.push(TX('ui.de-field-replaces'));
    lines.push(`A free extra action (one field card a turn): it doesn't use your play, and you draw a card.`);
  }
  if(def.cardType==='spell'){ lines.push(`✨ Spell — ${spellText(def)}`); lines.push(def.hazard ? TX('ui.eq-hz-how') : TX('ui.de-spell')); }
  if(def.cardType==='materia') lines.push(`💠 Materia — a crafting material for the Blacksmith (Forge → Blacksmith). It can't go in a deck.`);
  if(def.cardType==='equipment'){ const g = def.equip && def.equip.grant ? Object.entries(def.equip.grant).map(([k, v])=>{ const rs = eqResistText(k, v); if(rs) return '🔥 ' + rs;   const pd = PASSIVE_DEFS.find(p=> p.key===k); return `${SKILL_ICON[k] ? SKILL_ICON[k] + ' ' : ''}${pd ? pd.label : k}${valSuffix(v)}`; }).join(', ') : '';
    lines.push(`⚒️ Equipment — ${g ? TX('ui.de-equip-grant', {a: def.attack||0, h: def.health||0, grant: g}) : TX('ui.de-equip', {a: def.attack||0, h: def.health||0})}`); lines.push(TX('ui.de-equip-note')); lines.push(TX('ui.eq2-dur-line', {n: eq2DurMax(def.id)}));
    lines.push('⚔️🛡️ ' + TX('ui.c3-equip-time', {n: equipTimeOf(def)})); if(def.equip && def.equip.tamperProof) lines.push('🔒 ' + TX('ui.c3-tamper')); if(eqHardyOf(def) > 1) lines.push('💍 ' + TX('ui.e10-hardy', {n: eqHardyOf(def)})); }
  { const q = eqDetailLine(liveCard); if(q) lines.push(q); }
  if(def.hatchInto && def.hatchInto.defId){ const into = getCardDefs()[def.hatchInto.defId]; lines.push(`🥚 Egg — ${TX('ui.de-egg-into', {name: into ? into.name : 'creature inside'})}`); lines.push(TX('ui.de-egg-note')); }
  else if(def.hatchInto){ lines.push(`🥚 Egg — ${['common','uncommon'].includes(def.rarity||'common') ? TX('ui.de-egg-random', {kind: eggKindLabel(def)}) : TX('ui.de-egg-random-up', {kind: eggKindLabel(def), rarity: def.rarity})}`); lines.push(TX('ui.de-egg-note')); }
  if(def.graceCost) lines.push(`Also costs ${def.graceCost} grace to play.`);
  if(def.prayerReq) lines.push(TX('ui.prayer-req', {n: def.prayerReq}));
  if(def.exileCost) lines.push(def.exileCost.zone==='hand' ? `Offering ${def.exileCost.count} — to play this, exile ${def.exileCost.count} random card${def.exileCost.count===1?'':'s'} from your hand.` : `Also requires exiling ${def.exileCost.count} card${def.exileCost.count===1?'':'s'} from your ${def.exileCost.zone} to play.`);
  if(def.devilryCost) lines.push(`Costs ${def.devilryCost} Darkness ★ to play. You gain 1 Darkness whenever one of your units perishes.`);
  if(def.darkSummon) lines.push(`Dark Summon ⛧ — uses your Dark Summon for the turn (1 a turn), not your normal play.`);
  if(e.devour){ const g = e.devour.grant ? Object.entries(e.devour.grant).map(([k, v])=> { const pd = PASSIVE_DEFS.find(p=> p.key===k); return `${pd ? pd.label : k}${valSuffix(v)}`; }).join(', ') : '';
    lines.push(`Devour — ${g ? TX('ui.de-devour-grant', {a: e.devour.attack||0, h: e.devour.health||0, grant: g}) : TX('ui.de-devour', {a: e.devour.attack||0, h: e.devour.health||0})}`); }
  if(e.beware) lines.push(`Beware ${e.beware} — while it's in your Removal Zone and you have ${e.beware}+ Darkness ★, you can cast it from there.`);
  if(def.wait && !terse) lines.push(`⏳ Wait ${def.wait} — Can't attack for ${def.wait} round${def.wait===1?'':'s'} after it's played.`);
  { const bn = bountyN(e); if(bn) lines.push(`🏆 ${TX('ui.skn-bounty')} ${bn} — ${TX('ui.sk-bounty', {n: bn})}`); }
  if(e.explode) lines.push(`💣 Explode ${e.explode.time} — ${SKILL_TEXT.explode([e.explode.time, e.explode.damage])}`);
  const ic = k=>{ const g = skillIconFor(k, def); return g ? g + ' ' : ''; };
  const uo1R = [];
  PASSIVE_DEFS.forEach(p=>{ const nL0 = lines.length; ((p)=>{ if(p.reserved) return;   if(p.key==='esprit'){ if(e.esprit || e.espritHp) lines.push(`${ic('esprit')}Esprit +${e.esprit||0}/+${e.espritHp||0}${e.espritWho === 'any' ? ' (Any)' : ''} — ${skillText(p, [e.esprit||0, e.espritHp||0, e.espritWho === 'any' ? 'any' : 'kin'], e)}`); return; }
    const v = p.get ? p.get(e) : e[p.key]; if(!v) return;
    if(skillNameOnlyNow(p.key)){ lines.push(`${ic(p.key)}${p.label} — ? <small>${escapeHtml(TX('ui.eng9-mystery-effect'))}</small>`); return; }
    if(en8Mystery(def, p.key)){ lines.push(`❓ ? — ${escapeHtml(TX('ui.en8-mystery'))}`); return; }
    if(p.key==='swimmerGrant' && e.swimmer) return;
    if(p.key==='bounty') return;
    if((p.key==='loyalGrant' && e.loyal) || (p.key==='usurperGrant' && e.usurper)) return;
    if(p.key==='stemGrant' && e.chrysalis) return;
    if(p.key==='rageGrant' && e.rage) return;
    if(p.key==='ritual'){ const r = e.ritual || {}, cs = RITUAL_CONDS.filter(c=> r[c.k]), pg = liveCard && typeof rc1InRitual === 'function' && rc1InRitual(liveCard) ? rt1Conds(liveCard) : null;
      lines.push(`<span class="ritual-line">${ic('ritual')}Ritual — ${escapeHtml(TX('ui.cx-ritual-short'))}${ritualShapeHTML(pg && pg.length === cs.length ? pg.map(q=> ({html: `<span class="rt1-tc${q.met ? ' is-lit' : ''}"><i class="rt1-tf" aria-hidden="true"></i>${q.ico}<b>${q.have}/${q.need}</b></span>`})) : cs.map(c=> ({html: `${c.ico}<b>${r[c.k]}</b>`})), {w: 124, h: 100, r: 40, cls: 'rs-card', label: TX('ui.de-ritual', {p: r.perished||0, d: r.drawn||0, c: r.castleDamage||0})})}</span>`); return; }
    if(p.key==='transform'){ const tf = e.transform, lc = liveCard ? (currentCardByUidSafe(liveCard.uid) || liveCard) : null;
      lines.push(`${ic('transform')}<span class="cx-head">${escapeHtml(transformHead(tf))}</span> — ${escapeHtml(TX('ui.sk-transform-short'))}${lc && lc.transformed ? ` <span class="atk-bonus">${escapeHtml(TX('ui.tf-done'))}</span>` : ''}`); return; }
    if(p.key==='crepuscularGrant'){ const g = e.crepuscularGrant || {}; lines.push(`${ic('crepuscular')}${escapeHtml(TX('ui.eng23-crep-head', {day: grantText(g.day) || '–', night: grantText(g.night) || '–'}))  } — ${escapeHtml(TX('ui.sk-crepuscular-grant', {day: grantText(g.day) || TX('ui.cx-nothing'), night: grantText(g.night) || TX('ui.cx-nothing')}))}`); return; }
    if(p.key==='seasonGrant' && e.season) return;
    if(/Grant$/.test(p.key) && THR_APP[p.key.slice(0, -5)] && e[p.key.slice(0, -5)]) return;
    if(THR_APP[p.key]){ const N = thrNApp(p.key, e); lines.push(`${ic(p.key)}${p.label} ${N} – {${escapeHtml(grantText(thrGrantApp(p.key, e)))}} — ${escapeHtml(THR_TX[p.key].line({n: N, skills: grantText(thrGrantApp(p.key, e))}))}`); return; }
    if(EN6_BRAMBLE_APP[p.key] && e[EN6_BRAMBLE_APP[p.key].base]) return;
    if(EN7_TIP_APP[p.key] && e[EN7_TIP_APP[p.key].base]) return;
    if((p.key === 'shieldArmor' && e.shield) || (p.key === 'shellWhen' && e.shell)) return;
    if(p.key === 'shield' && Number(e.shieldArmor) > 0){ lines.push(`${ic('shieldArmor')}${escapeHtml(TX('ui.skn-shield-armor'))}${valSuffix(v)} — ${skillText(p, v, e)}`); return; }
    if(p.key==='season'){ lines.push(`${ic('season')}${escapeHtml(TX('ui.skn-season'))} (${EN6_SEASON_ICO[en6SeasonOfApp(e)]} ${escapeHtml(en6SeasonName(en6SeasonOfApp(e)))}) — ${skillText(p, v, e)}`); return; }
    { const bk = Object.keys(EN6_BRAMBLE_APP).find(k=> EN6_BRAMBLE_APP[k].base === p.key), tips = en7TipsOn(e, p.key);
      if((bk && e[bk]) || tips.length){ const br = !!(bk && e[bk]);
        lines.push(`${ic(p.key)}${p.label}${valSuffix(v)}${br ? ` – ${escapeHtml(TX('ui.en6-bramble'))}` : ''}${tips.map(t=> ` – ${escapeHtml(TX('ui.en7-' + t))}`).join('')} — ${br ? escapeHtml(TX('ui.en6-shot-bramble-line', {n: numOr(v, 1)})) : skillText(p, v, e)}${tips.map(t=> ' ' + escapeHtml(TX('ui.en7-shot-' + t + '-line', {n: Math.max(1, numOr(e[t], 0))}))).join('')}`); return; } }
    if(p.key==='arrowCount') return;
    if(p.key==='devour') return;
    if((p.key==='arrow' || p.key==='archer') && Number(e.arrowCount) > 1){ const f = {n: numOr(v, 1), k: Math.min(8, Math.round(Number(e.arrowCount)))};
      lines.push(`${ic(p.key)}${escapeHtml(TX('ui.flurry-arrows', f))} — ${p.key === 'archer' ? escapeHtml(TX('ui.sk-flurry-archer', f)) : escapeHtml(TX('ui.sk-flurry', f))}`); return; }
    if(p.key==='diurnalGrant' || p.key==='nocturnalGrant' || p.key==='fullMoonGrant'){ const g = e[p.key]; const nmZ = p.key==='diurnalGrant' ? 'Diurnal' : p.key==='nocturnalGrant' ? 'Nocturnal' : 'Full Moon';
      const gl = escapeHtml(grantText(g) || 'nothing');
      lines.push(`${ic(p.key)}${nmZ} — ${p.key==='diurnalGrant' ? `By day (and in Twilight) it has ${gl}` : p.key==='nocturnalGrant' ? `At night (and in Twilight) it has ${gl}` : `The first full moon over it gives it ${gl} for the rest of the fight`}.`); return; }
    if(p.key==='tideGrant'){ const tg = e.tideGrant || {}, lt = liveCard ? liveTideState(e) : null;
      lines.push(lt ? `<span class="granted-skill tide-live tide-${lt.k}" title="The tide right now">${ic('tide')}${lt.name} – ${lt.bonus}</span>` : `${ic('tide')}Tide — On Flood it has ${escapeHtml(grantText(tg.flood) || 'nothing')}; on Ebb, ${escapeHtml(grantText(tg.ebb) || 'nothing')}; at High Tide, both.`); return;   }
    if(p.key==='tide' || p.key==='swimmer'){ if(p.key==='tide' && e.swimmer) return;
      const lt = liveCard ? liveTideState(e) : null;
      if(p.key==='swimmer'){ lines.push(lt ? `<span class="granted-skill tide-live tide-${lt.k}" title="The tide right now">${ic('swimmer')}Swimmer – ${lt.k === 'ebb' ? 'Ebb' : lt.k === 'high' ? 'High Tide' : 'On Tide'}, ${lt.bonus}</span>` : `${ic('swimmer')}${swimmerLine(e)}`); return; }
      lines.push(lt ? `<span class="granted-skill tide-live tide-${lt.k}" title="The tide right now">${ic('tide')}${v > 1 ? 'Tide' + valSuffix(v) + ' – ' : ''}${lt.name} – ${lt.bonus}</span>` : `${ic('tide')}Tide${skillValSuffix(p, v)} — ${skillText(p, v, e)}`); return; }
    if(p.key==='remember' && liveCard){ const lc = currentCardByUidSafe(liveCard.uid) || liveCard; if(lc && lc.rememberSpent){ lines.push(`<span class="sk-used" title="${escapeAttr(TX('ui.eng20-remember-used'))}">${ic('remember')}${p.label}${valSuffix(v)} — ${skillText(p, v, e)}</span> <b class="sk-used-tag">${escapeHtml(TX('ui.eng20-used'))}</b>`); return; } }
    if(p.key==='pounce' && liveCard){ const lc = currentCardByUidSafe(liveCard.uid) || liveCard; if(lc && lc.pounceSpent){ lines.push(`<span class="sk-used" title="${escapeAttr(TX('ui.eng21-pounce-used'))}">${ic('pounce')}Pounce${pounceMode(e.pounce) ? '' : valSuffix(numOr(e.pounce, 1))} — ${TX('ui.sk-pounce', {n: lc.pounceN != null ? lc.pounceN : pounceWords(e.pounce)})}</span> <b class="sk-used-tag">${escapeHtml(TX('ui.eng20-used'))}</b>`); return; } }
    if(p.key==='pounce' && !pounceMode(e.pounce)){ lines.push(`${ic('pounce')}Pounce${valSuffix(numOr(e.pounce, 1))} — ${SKILL_TEXT.pounce(e.pounce)}`); return; }
    if(p.key==='pounce'){ const lc = liveCard ? (currentCardByUidSafe(liveCard.uid) || liveCard) : null;
      const pm = pounceMode(e.pounce), now = lc ? (lc.pounceN != null ? lc.pounceN : pm === 'attack' ? (lc.atk||0) : (lc.hp||0)) : null;
      const amt = now != null ? `<b class="atk-bonus" title="Worked out from its ${pm === 'attack' ? 'Attack' : 'Health'} as it landed">${now}</b>` : (pm === 'attack' ? '&lt;Att&gt;' : '&lt;Hp&gt;');
      lines.push(`${ic('pounce')}Pounce ${amt} — ${TX('ui.sk-pounce', {n: amt})}`);   return; }
    if(p.key==='supremeTide'){ lines.push(`${ic('supremeTide')}<span class="sk-supreme" title="A Supreme skill">Supreme Tide</span>${legendaryTagHTML(p)} — ${skillText(p, v, e)}`); return; }
    if(p.key==='charge'){ const cp = chargeParts(e.charge) || {n:1}; lines.push(`${ic('charge')}${chargeLabel(e.charge)} — once it is Ready, every ${cp.n === 1 ? 'upkeep' : cp.n + ' upkeeps'}.`); return; }
    if(p.key==='meiosis'){ const w = meiosisWarning(e); lines.push(`${ic('meiosis')}Meiosis${valSuffix(v)} — ${skillText(p, v, e)}${w ? ` <small class="sk-warn">⚠ ${w}</small>` : ''}`); return; }
    if(p.key==='bloomCopy'){ const lc = liveCard ? (currentCardByUidSafe(liveCard.uid) || liveCard) : null;
      const tag = lc && lc.bloomCopy ? ` <b class="sk-used-tag bl-copy-tag">${escapeHtml(TX('ui.eng15-bl-copy-none'))}</b>` : '';
      const line = `${ic('bloomCopy')}${escapeHtml(bloomCopyLabel(e.bloomCopy))} — ${skillText(p, v, e)}`; lines.push(lc && lc.bloomCopy ? `<span class="sk-used">${line}</span>${tag}` : line + tag); return; }
    if(p.key==='bloomWhen'){ const on = !!(liveCard && (currentCardByUidSafe(liveCard.uid) || liveCard).inBloom); lines.push(`${ic('bloomWhen')}${bloomLabel(e.bloomWhen)} — ${skillText(p, v, e)}${on ? ' <span class="atk-bonus">🌸 In bloom now.</span>' : ''}`); return; }
    if(p.key==='pack' || p.key==='packLeader'){ const lc = liveCard ? (currentCardByUidSafe(liveCard.uid) || liveCard) : null; const pk = lc && lc.packChainBonus;
      const head0 = p.key==='pack' ? `${p.label}${skillValSuffix(p, v === true ? 2 : v)}` : p.label;   lines.push(`${ic(p.key)}${head0} — ${skillText(p, v, e)}${pk && (p.key==='pack' || !e.pack) ? ` <span class="atk-bonus" title="Live pack bonus">🐺×${lc.packChain}: +${pk}/+${pk} now</span>` : ''}`); return; }
    if(p.key==='deliveryRes' || p.key==='tribeDeliveryRes') return;
    { const h22 = e22Head(p.key, v, e); if(h22){ lines.push(`${ic(p.key)}${escapeHtml(h22)} — ${skillText(p, v, e)}`); return; } }
    const head = p.key==='hunter' ? giHunterHead(p, e)   : p.key==='attunement' ? s3bAttuneHead(p, e)   : p.key==='wave' ? `Wave${valSuffix(waveParts(v, e).n)}`   : p.kind==='number' && typeof v === 'number' ? `${p.label}${skillValSuffix(p, v)}`   : (p.key==='dynamite' && Array.isArray(v)) ? `${p.label} ${v[0]}`   : (p.key==='crepuscular' && Array.isArray(v)) ? eng23CrepHead(v)   : (p.kind==='twoNumber' && Array.isArray(v)) ? (atSkillDefault(p, v) ? p.label : `${p.label} +${v[0]}/+${v[1]}`)   : (p.key==='kinship' && v && v.type) ? `${p.label} ${v.type} +${v.atk||0}/+${v.hp||0}` : p.label;
    const ans = (SKILL_COUNTERS[p.key]||[]).map(k=>{ const pd = PASSIVE_DEFS.find(x=> x.key===k); return pd ? `${ic(k)}${pd.label}` : SKILL_COUNTER_EXTRA[k] || k; });
    const gr = Array.isArray(def.granted) && def.granted.includes(p.key);
    lines.push(`${gr ? '<span class="granted-skill" title="Given by this fight">' : ''}${ic(p.key)}${head}${legendaryTagHTML(p)  } — ${skillText(p, v, e)}${gr ? ' <small>(given by this fight)</small></span>' : ''}`); void ans; })(p); if(lines.length > nL0){ const tg = skillNewTagHTML(p.key); if(tg) lines[nL0] += tg; uo1R.push([p.key, lines.slice(nL0)]); lines.length = nL0; } });
  skillOrderSort(uo1R, r=> r[0]).forEach(r=> lines.push(...r[1]));
  SKILL_DEFS_ONLY_LINES.forEach(k=>{ const sd = SKILL_DEFS.find(s=> s.key === k); if(!sd || !SKILL_TEXT[k]) return; let v; try{ v = sd.get(e); }catch(_){ v = undefined; } if(v === undefined || v === false) return;
    if(k === 'thanatosis' && liveCard){ const lc = currentCardByUidSafe(liveCard.uid) || liveCard; if(lc && lc.thanatosisUsed){ lines.push(`<span class="sk-used" title="${escapeAttr(TX('ui.eng33-thanatosis-used'))}">${ic(k)}${sd.label} — ${SKILL_TEXT[k](v)}</span> <b class="sk-used-tag">used</b>`); return; } }
    if(k === 'undead' && liveCard){ const lc = currentCardByUidSafe(liveCard.uid) || liveCard; if(lc && lc.revivedOnce){ lines.push(`<span class="sk-used" title="Already used: it came back once">${ic(k)}${sd.label} — ${SKILL_TEXT[k](v)}</span> <b class="sk-used-tag">used</b>`); return; } }
    lines.push(`${ic(k)}${sd.label} — ${SKILL_TEXT[k](v)}`); });
  if(e.onSpawnGold) lines.push(`On Emerge: gain ${e.onSpawnGold} lumber.`);
  if(e.onSpawnGrace) lines.push(`On Emerge: gain ${e.onSpawnGrace} grace.`);
  if(e.onReadyGold) lines.push(`On Ready (every round awake): gain ${e.onReadyGold} lumber.`);
  if(e.onReadyGrace) lines.push(`On Ready (every round awake): gain ${e.onReadyGrace} grace.`);
  if(e.onSpawnDevilry) lines.push(`On Emerge: gain ${e.onSpawnDevilry} Dark Point${e.onSpawnDevilry===1?'':'s'} (★ Devilry).`);
  if(e.onReadyDevilry) lines.push(`On Ready (every round awake): generate ${e.onReadyDevilry} Dark Point${e.onReadyDevilry===1?'':'s'} (★ Devilry).`);
  if(e.onDeathSpawn) lines.push(`${ic('onDeathSpawn')}Progeny — ${SKILL_TEXT.onDeathSpawn([e.onDeathSpawn.defId, e.onDeathSpawn.count||1])}`);
  if(e.onAttackedSpawn) lines.push(`On Struck (and survives): spawns ${e.onAttackedSpawn.count||1}× ${cardName(e.onAttackedSpawn.defId)}.`);
  if(e.onReadyDamage) lines.push(`On Ready: deals ${e.onReadyDamage.amount} ${e.onReadyDamage.dmgType||'physical'} damage to a random enemy.`);
  if(e.missile){
    const liveVal = e.missile.amount==='attack' ? liveAmountValue('attack', liveCard) : null;
    const amt = liveVal!=null ? `<span class="live-stat-val">${liveVal}</span>` : (e.missile.amount==='attack' ? "its own Attack stat" : e.missile.amount);
    lines.push(`${e.missile.trigger==='onReady'?'On Ready':'On Emerge'}: hits a random enemy for ${amt} damage.`);
  }
  if(e.render) lines.push(e.render.trigger==='onReady' ? `On Ready: lowers the opposing creature's Attack by ${e.render.amount}.` : `${ic('render')}Render${valSuffix(e.render.amount)} — ${SKILL_TEXT.render(e.render.amount)}`);
  if(Array.isArray(e.triggers)) e.triggers.forEach(t=>{
    const tDef = TRIGGER_DEFS.find(x=>x.key===t.on), aDef = ACTION_DEFS.find(x=>x.key===t.do);
    if(!tDef||!aDef) return;
    const preview = triggerPreviewText(t);
    const commaIdx = preview.indexOf(', ');
    let detail = commaIdx>=0 ? preview.slice(commaIdx+2) : preview;
    detail = detail.charAt(0).toUpperCase() + detail.slice(1);
    if(t.do === 'positionBeam') detail = elMark(DMG_ELEMENT[t.dmgType], detail);
    if(liveCard){
      const atkVal = liveAmountValue('attack', liveCard), hpVal = liveAmountValue('health', liveCard);
      if(t.amount==='attack' && atkVal!=null) detail = detail.replace('its own Attack', `<span class="live-stat-val">${atkVal}</span>`);
      if(t.amount==='health' && hpVal!=null) detail = detail.replace('its own Health', `<span class="live-stat-val">${hpVal}</span>`);
    }
    if(t.count!=null && t.do!=='spawnCard' && t.do!=='drawCard' && !/×\d/.test(detail)) detail = detail.replace(/\.$/, '') + ` ×${t.count}.`;
    if(t.nameMatch) detail = detail.replace(/\.$/, '') + ` — only when the triggering card is named "${t.nameMatch}" (${t.matchMode==='exact'?'exact match':'contains'}).`;
    lines.push(t.on === 'onSacrifice' ? `🦷 Sacrifice - ${detail}` : t.on === 'onPitch' ? `🃏 Scavenge - ${detail}` : (t.on === 'onSpawn' || eng28DeathTrig(t)) ? `${trigLeadIcon(t)} ${triggerName(t)}: ${detail}` : `${triggerName(t)}: ${detail}`);
  });
  if(def.dmgType && def.dmgType!=='physical' && !terse) lines.push(`Its attacks deal ${dmgWord(def.dmgType)}damage.`);
  const resistCombined = [...new Set([...(def.resist||[]), ...(e.resist||[])])];
  const core = [];
  if(resistCombined.length) core.push(`<span class="core-line">🛡️ Resistance: ${resistCombined.map(resistOptionLabel).join(', ')}</span>`);
  if(e.weakness && e.weakness.length) core.push(`<span class="core-line">💢 Weakness: ${e.weakness.map(resistOptionLabel).join(', ')}</span>`);
  if(e.immune && e.immune.length) core.push(`<span class="core-line">✳️ Immune: ${e.immune.map(resistOptionLabel).join(', ')}</span>`);
  if(core.length){ const at = lines.length && /^🧬/.test(lines[0]) ? 1 : 0; lines.splice(at, 0, ...core); }
  if(def._hiddenSkills) lines.push(`<span class="skill-q-line">${skillQChipHTML()}<span class="uiq1-q-text">${escapeHtml(TX('ui.uiq1-locked'))}</span></span>`);
  if(def.token) lines.push(`Token card — spawn-only, never appears in the draftable pool.`);
  if(def.test) lines.push(`🧪 Dev-only`);
  { const dl = darkMissLine(liveCard); if(dl) lines.push(dl); }
  return lines;
}
function nextMatchRng(){
  currentMatchSeed = forcedNextSeed!=null ? forcedNextSeed : (Math.floor(Math.random()*0xFFFFFFFF)>>>0);
  forcedNextSeed = null;
  return seededRng(currentMatchSeed);
}
function cheat2Hash(s){ s = 'bw-cheat2|' + String(s); let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
function cheat2Boot(){
  try{ const ls = cheat2Ls(), raw = ls && ls.getItem(CHEAT2_SEALED[0]); if(raw) cheat2Rebase(JSON.parse(raw)); }catch(e){}
  cheat2SealCheck(); cheat2Clock(null);
}
function buildStandardDefs(){
  if(_stdDefsCache) return _stdDefsCache;
  const src = Object.assign({}, CARD_DEFS_BASELINE, liveCards); Object.keys(liveDeletes).forEach(id=>{ delete src[id]; });
  const out = {};
  Object.keys(src).forEach(id=>{
    const d = src[id]; if(!d) return;
    const o = Object.assign({}, d, {locked:false, hidden:false});
    ['prestigeTier','prestigeClass','prestigeIcon','prestigeLabel','enchant','hatchling'].forEach(k=>{ delete o[k]; });
    if(d.attack!=null || d.health!=null){ const st = statsAtLevel(d, 1); o.attack = st.attack; o.health = st.health; }
    o.level = 1; o.baseLevel = cardBaseLevel(d); out[id] = o;
  });
  return (_stdDefsCache = out);
}
function codexRevealedForPlayer(id, d){
  if(myUnlockedCardIds && myUnlockedCardIds.has(id)) return true;
  if((myCardCopies[id]||[]).length) return true;
  if(seenCardIds().has(id)) return true;
  try{ const pool = packPoolOf(d); if(pool === 99) return featureUnlocked('wanderer'); if(pool) return featureUnlocked('shop'); }catch(e){}
  return false;
}
function cardMapUsage(){
  if(_mapUsageCache) return _mapUsageCache;
  const use = {};
  (typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : []).forEach(map=> (map.nodes||[]).forEach(n=> Object.keys(n.deck||{}).forEach(id=>{ if(!use[id]) use[id] = map.id; })));
  return (_mapUsageCache = use);
}
function faction2MapOf(id){ return FACTION2_MAP[id] != null ? FACTION2_MAP[id] : OBTAIN_MAP_OF.pack; }
function cardWhereToGetText(d){
  if(isEasterEgg(d)) return easterEggsShown() ? TX('ui.ee-where') : 'Not obtainable yet';
  if(isUnattainable(d)) return 'Not obtainable yet';
  const src = cardSourceOf(d);
  if(src.kind==='base') return src.tutorialReward ? 'Reward for winning the tutorial' : 'Available from the start';
  if(src.kind==='map' && src.node){ const f = findConquestNode(src.id, src.node); return f ? `Win ${f.node.name} in ${f.map.name} (Conquest)` : 'A Conquest reward'; }
  if(src.kind==='pack' && d.faction === 'base') return TX('ui.codex-base-tip');
  if(src.kind==='pack' && Number(src.tier)===98) return TX('ui.packs4a-where-hamper');
  if(src.kind==='pack' && (Number(src.tier)===99 || Number(src.tier) >= 11)) return Number(src.tier)===99 ? 'The Mystery Booster (from the wandering trader)' : TX('ui.rp-where-faction')  ;
  if(typeof rw3IsReward === 'function' && rw3IsReward(d)) return TX('ui.rw3-elsewhere', {code: rw3CodeOf(d.derivedFrom || d.id)}); if(typeof rw3IsBaby === 'function' && rw3IsBaby(d)) return TX('ui.rw3-where-general');
  { const pt = basicPackTierOf(d); if(pt) return packTierName(pt) ? TX('ui.rw5-where-pack', {name: packTierName(pt)})   : TX('ui.rw5-where-pack-later'); }
  if(src.kind==='nest') return `The Nest: set ${({woodland:'a Woodland Egg', bird:'a Speckled Egg', otter:'a River Bundle', scaly:'a Leathery Egg', bug:'a Cocoon', water:'a Roe Pearl', beast:'a Den Bundle'})[src.egg] || 'an egg of this kind'} in a nest to get this egg card`;
  if(src.kind==='event') return `Event: ${(src.name||src.theme||'coming soon')}`;
  if(src.kind==='smith') return 'The Blacksmith: craft it at the Forge';
  if(src.kind==='secret') return 'A secret somewhere on the road';
  if(src.kind==='starpath') return TX('ui.c18-where-starpath', {path: c18StarPathName(src.path)});
  if(src.kind==='quest') return src.id === 'scale-trail' ? 'A hidden trail: follow the Dragon Scales' : 'A hidden quest on the road';
  if(src.kind==='raid'){ const r = (typeof allRaidDefs === 'function' ? allRaidDefs() : []).find(x=> x.id === src.id); return TX('ui.rc-source-raid', {name: r ? r.name : TX('ui.rc-a-raid'), shards: r ? raidShardName(r) : TX('ui.rc-trophy-shards')}); }
  if(typeof pzRewardOf === 'function' && pzRewardOf(d.id)) return TX('ui.pz-from');
  return 'Not obtainable yet';
}
function tutSideNodeGated(map, node){
  try{ if(!map || map.id !== 'mtut' || !node || TUT_SIDE_GATE[node.key] == null || (typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return false;
    return (mapsPassed() + 1) < TUT_SIDE_GATE[node.key];
  }catch(e){ return false; }
}
function hofBlocked(d, defs){
  if(!isHofVariant(d)) return false;
  if(d.hallOfFame.draft) return true;
  if(d.hallOfFame.variant==='antique') return !antiqueCheck(d, defs || getCardDefs()).ok;
  return false;
}
async function initUserAuth(){
  try{
    if(!window.claude || !window.claude.use) return;
    const user = await window.claude.use('user');
    if(!user) return;
    const pill = document.getElementById('userPill'), textEl = document.getElementById('userPillText');
    if(!pill || !textEl) return;
    const isOwner = (typeof user.isOwner==='function') && user.isOwner();
    let label = isOwner ? 'You (owner)' : 'Signed in';
    if(typeof user.id==='function' && typeof user.profiles==='function'){
      try{
        const myId = user.id();
        const profiles = await user.profiles([myId]);
        const name = profiles && profiles[myId] && profiles[myId].name;
        if(name) label = isOwner ? `${name} (owner)` : name;
      }catch(e){   }
    }
    textEl.textContent = label;
    pill.hidden = false;
    pill.title = isOwner
      ? "You're viewing this as its owner (Bramblewood Arena's real identity signal — not general-public Google sign-in; see the design notes)."
      : "Recognized via claude.ai's own per-organization identity, not a public Google account.";
  }catch(e){   }
}
async function pollCloudOverrides(){
  if(!sbClient || document.hidden || !cloudOverridesSince) return;
  if(!cloudCardAdmin && Date.now() - net1OvrPolledAt < NET1_OVR_POLL_PLAYER_MS) return;
  if(Date.now() - net1OvrPolledAt < SAVEFAST1_OVR_GAP_MS) return;
  net1OvrPolledAt = Date.now();
  try{
    let { data, error } = await sbClient.from('card_overrides').select(NET1_OVR_COLS).gt('updated_at', cloudOverridesSince);
    if(error || !Array.isArray(data) || !data.length) return;
    data = await net1OvrSnaps(data);
    net1OvrCacheWrite(data, 0, true);
    let cards = false, cfg = false;
    data.forEach(r=>{
      if(r.updated_at > cloudOverridesSince) cloudOverridesSince = r.updated_at;
      if(typeof r.id==='string' && r.id.startsWith('__cfg:')){ applyCloudCfgRow(r); cfg = true; return; }
      if(CARD_ID_RENAMED[r.id]) return;
      cloudOverrideIds.add(r.id); cards = true;
      if(r.deleted){ liveDeletes[r.id] = true; liveTombstones[r.id] = {id:r.id, __deleted:true, deletedSnapshot:r.deleted_snapshot, deletedAt:r.updated_at}; delete liveCards[r.id]; }
      else if(r.data && cloudCardData(r)){ liveCards[r.id] = cloudCardData(r); delete liveDeletes[r.id]; delete liveTombstones[r.id]; }
    });
    if(cards) onCardsChanged();
    if(cfg && currentTab==='play' && !matchState && playSubTab==='conquest' && !conquestLayoutEdit && !conquestLinkEdit){
      const body = document.getElementById('playSubBody'); if(body) renderConquestSubTab(body);
    }
  }catch(e){}
}
function mapLayoutOf(mapId){ return mapLayoutOverrides[mapId] || mapLayoutFileOf(mapId); }
function persistMapLayouts(){ try{ localStorage.setItem(MAP_LAYOUT_KEY, JSON.stringify(mapLayoutOverrides)); }catch(e){} }
function eng27FortPipsHTML(side){ const f = eng27FortOf(side); if(!f) return ''; const pips = ENG27_FORT_PIPS.filter(([k])=> f[k] > 0);
  return pips.length ? `<div class="eng27-fort" aria-label="${escapeAttr(TX('ui.eng27-fort-label'))}">${pips.map(([k, ic, tx])=> `<span class="abadge eng27-fp eng27-fp-${k}" title="${escapeAttr(TX(tx, {n: f[k]}))}">${ic}${f[k]}</span>`).join('')}</div>` : ''; }
function eng28LaterSkillsHTML(d){
  try{ const tip = TX('ui.lvl11-grows');
    const rows = lvl11LaterRows(d); if(!rows.length) return '';
    const say = TX('ui.bt3-learns-level', {n: Math.min(...rows.map(x=> x.lvl))}), t =   adminModeEnabled ? `${tip} (${rows.map(x=> `${(skillDefOf(x.key) || {}).label || x.key}, ${TX('ui.codex-skill-lvl', {n: x.lvl})}`).join('; ')})` : tip;
    return `<div class="eng28-later-row"><span class="skill-q eng28-later" title="${escapeAttr(t)}" aria-label="${escapeAttr(say)}">?</span><span class="uiq1-q-text">${escapeHtml(say)}</span></div>`;
  }catch(e){ return ''; }
}
function subfactionOf(d){ return d && d.subfaction && SUBFACTIONS[d.subfaction] ? d.subfaction : ''; }
function applyFxStyle(){
  const st = fxStyle();
  try{ document.documentElement.dataset.fxStyle = st; }catch(e){}
  try{
    let tag = document.getElementById('fxStylePixelCss');
    if(st === 'pixel' && !tag){ tag = document.createElement('style'); tag.id = 'fxStylePixelCss'; tag.textContent = FX_PIXEL_CSS; document.head.appendChild(tag); }
    else if(st !== 'pixel' && tag) tag.remove();
  }catch(e){}
}
function saveCodexFilters(){ const o = Object.assign({}, codexFilter); delete o.showTest; uiStickySave('codex', o); }
function cardHasSkill(d, key, p){
  const e = (d && d.effects) || {}; p = p === undefined ? skillDefOf(key) : p;
  try{ return p && p.get ? p.get(e) !== undefined : (e[key] != null && e[key] !== false); }catch(_){ return false; }
}
function ui18LateSkillFlags(id, d){
  try{ if(!d) return '';
    const b = copyBaseDef(id) || d, ls = b.levelSkills; if(!ls) return '';
    const seen = ui18SeenSkillKeys(), gated = (()=>{ const ra = cardRevealAfter(d); return !!(ra && !revealAfterMet(ra)); })(), rows = [];
    ui18CardSkillKeys({levelSkills: ls}).forEach(x=>{ if(x.lvl < 1) return; const known = adminModeEnabled || (!gated && seen.has(x.key) && !skillHiddenNow(x.key)); rows.push({lvl:x.lvl, name: known ? (skillDefOf(x.key).label) : '?', icon: known ? (SKILL_ICON[x.key] || '') : ''}); });
    if(!rows.length) return '';
    const txt = r=> `${r.icon ? r.icon + ' ' : ''}${r.name} ${TX('ui.codex-skill-lvl', {n: r.lvl})}`, tip = rows.map(r=> `${r.name}: ${TX('ui.codex-skill-lvl-tip', {n: r.lvl})}`).join('\n');
    return `<span class="cx-lvlsk" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">${rows.slice(0, 2).map(r=> `<i>${escapeHtml(txt(r))}</i>`).join('')}${rows.length > 2 ? '<i>+' + (rows.length - 2) + '</i>' : ''}</span>`;
  }catch(e){ return ''; }
}
function skillFamilyKeys(key){ const id = skillFamilyId(key); return skillFamilies().fam.get(id) || [id]; }
function albumDraw(){
  const S = codexAlbumState; if(!S || !S.gridEl.isConnected) return;
  const {pages, L, gridEl} = S;
  codexPage = Math.max(0, Math.min(codexPage, pages.length - 1)); codexPage -= codexPage % L.pages;
  if(!pages.length){ gridEl.innerHTML = `<div class="cx-view-hint">${escapeHtml(TX('ui.codex-no-cards'))}</div>`; codexTurnFn = null; return; }
  const sides = L.pages === 2 ? ['left', 'right'] : ['single'];
  const sections = []; pages.forEach((p, i)=> (p.parts || [p]).forEach(q=>{ if(!q.cont && !q.sec.bare && !sections.some(s=> s.key === q.sec.key)) sections.push({key:q.sec.key, label:q.sec.label, page:i}); }));
  gridEl.innerHTML = codexPagerNavHTML('album', codexPage, L.pages, pages.length, sections)
    + `<div class="al-album pg-book al-${sides.length === 2 ? 'two' : 'one'}">${sides.map((sd, k)=> albumPageHTML(pages[codexPage + k], codexPage + k, sd)).join(sides.length === 2 ? '<div class="al-spine" aria-hidden="true"></div>' : '')}${codexEdgeTabsHTML(codexPage, L.pages, pages.length)}</div>`;
  const measureAR = ()=>{
  try{ const sl = gridEl.querySelector('.al-sleeve'); if(sl){ const q = sl.getBoundingClientRect(); if(q.width > 20 && q.height > 20){ const ar = Math.round(q.width / q.height * 1000) / 1000; if(Math.abs((codexSleeveAR[L.key] || 0) - ar) > .004){ codexSleeveAR[L.key] = ar; gridEl.querySelectorAll('.al-grid').forEach(g=> g.style.setProperty('--al-sar', String(ar))); } } } }catch(e){}
  };
  if(gridEl.querySelector('.al-slot')) measureAR(); else (window.requestAnimationFrame || (f=> setTimeout(f, 16)))(()=>{ if(codexAlbumState === S && gridEl.isConnected) measureAR(); });
  gridEl.querySelectorAll('[data-turn]').forEach(b=> b.addEventListener('click', ()=> albumTurn(b.dataset.turn)));
  { const j = gridEl.querySelector('[data-pgjump]'); if(j) j.addEventListener('change', ()=>{ if(j.value !== '') albumGo(+j.value); }); }
  wireCodexGrid(S.groupIds);
  codexTurnFn = albumTurn;
  const ahead = pages.slice(codexPage + L.pages, codexPage + 2 * L.pages), ric = window.requestIdleCallback || (f=> setTimeout(f, 200));
  if(ahead.length) ric(()=>{ if(codexAlbumState !== S) return; ahead.forEach(p=> p.ids.forEach(id=>{ try{ S.tileFor(id); }catch(e){} })); });
}
function bwArtRetryAll(){
  if(document.hidden || navigator.onLine === false) return;
  bwArtRetry.forEach(img=>{ bwArtRetry.delete(img); const u = img.getAttribute('src'); if(!img.isConnected || !u) return;
    img.onload = ()=>{ img.onload = null; img.style.visibility = ''; const f = img.nextElementSibling; if(f) f.style.display = 'none'; };
    img.style.display = ''; img.style.visibility = 'hidden'; img.src = u; });
}
function syncSlotInk(bf){
  if(!bf || typeof getComputedStyle === 'undefined') return;
  const cs = getComputedStyle(bf), url = ((cs.backgroundImage || '').match(/url\(["']?([^"')]+)["']?\)/) || [])[1] || '';
  const key = (url ? url.slice(0, 64) + url.length : '') + '|' + cs.backgroundColor;
  const apply = lum=>{ if(!bf.isConnected) return; bf.dataset.slotTone = lum < .22 ? 'dark' : 'light'; };
  if(SLOT_TONE_CACHE.has(key)){ apply(SLOT_TONE_CACHE.get(key)); return; }
  const base = cssLum(cs.backgroundColor) ?? cssLum(getComputedStyle(document.body).backgroundColor) ?? .5;
  apply(base); if(!url){ SLOT_TONE_CACHE.set(key, base); return; }
  const shade = (cs.backgroundImage.split(/url\(/)[0].match(/[a-z-]*gradient\((?:[^()]|\([^()]*\))*\)/g) || []).reduce((k, gr)=>{
    const al = [...gr.matchAll(/rgba\(0, 0, 0, ([\d.]+)\)/g)].map(x=> +x[1]); return al.length ? k * (1 - al.reduce((a, b)=> a + b, 0) / al.length) : k; }, 1);
  const img = new Image(); img.decoding = 'async';
  img.onload = ()=>{ let lum = base; try{ const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d', {willReadFrequently:true});
      x.drawImage(img, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data; let t = 0, n = 0;
      for(let i = 0; i < d.length; i += 4){ if(d[i + 3] < 16) continue; t += cssLum(`rgb(${d[i]},${d[i + 1]},${d[i + 2]})`); n++; }
      if(n) lum = (t / n) * shade; }catch(e){}
    SLOT_TONE_CACHE.set(key, lum); apply(lum); };
  img.onerror = ()=> SLOT_TONE_CACHE.set(key, base);
  img.src = url;
}
function shinyHue(id){ let h = 0; for(const ch of String(id||'')) h = (h*31 + ch.charCodeAt(0)) >>> 0; return 90 + (h % 181); }
function armorN(v){ return v === true ? 1 : Math.max(0, Math.round(Number(v)||0)); }
function shieldSVG(cls, magic){ const mark = (cls === 'amend-up' ? SHIELD_MARK.up : cls === 'amend-down' ? SHIELD_MARK.down : '') || (magic ? SHIELD_MARK.magic : '');
  return `<svg class="sh${cls ? ' ' + cls : ''}" viewBox="0 0 20 22" aria-hidden="true"><path d="M10 1.2 18.8 3.6V11c0 4.9-3.7 8.2-8.8 10-5.1-1.8-8.8-5.1-8.8-10V3.6z"/><path class="half" d="M10 1.2 18.8 3.6V11c0 4.9-3.700 8.200-8.800 10z"/>${mark}</svg>`; }
function paintArmorRow(tile, html){ const st = tile && tile.querySelector(':scope > .stats'); if(!st) return; const old = st.querySelector('.armor-row'); if((old ? old.outerHTML : '') === html) return; if(old) old.remove(); if(html) st.insertAdjacentHTML('beforeend', html); }
function pips3Scale(){ let s = 1; try{ s = Math.max(1, Math.min(5, Number(matchState && matchState.speedMult) || 1)); }catch(e){} return s; }
function bookLayout(){ const host = document.getElementById('codexBody'), w = (host && host.clientWidth) || window.innerWidth || 1200; return w >= 900 ? {pages:2, key:'2'} : {pages:1, key:'1'}; }
function skmapParse(s, sep){ const o = {}; s.split(' | ').forEach(p=>{ const m = /^(\d+) ?(.*)$/.exec(p.trim()); if(m) o[m[1]] = m[2].split(sep).map(x=> x.trim()).filter(Boolean); }); return o; }
function cxSideRelayout(key){
  const wrap = document.getElementById('appWrap'); let done = false;
  const run = ()=>{ if(done) return; done = true; wrap.removeEventListener('transitionend', end);
    const B = codexBookState; if(!B || !B.pages || !document.getElementById('bkBook')) return;
    const want = cxSide ? cxSide.key : key;
    bookBuild(true);
    const i = B.pages.findIndex(pg=> (pg.items || []).some(n=> B.items[n].e && B.items[n].e.key === want));
    if(i >= 0){ skillBookPage = i; bookDraw(); }
    if(!cxSide && key){ const o = document.querySelector('#bkBook [data-bkopen="' + CSS.escape(key) + '"]'); if(o) o.focus({preventScroll: true}); } };
  const end = e=>{ if(e.target === wrap && e.propertyName === 'padding-right') run(); };
  if(cxSideStill()) setTimeout(run, 0); else { wrap.addEventListener('transitionend', end); setTimeout(run, 900); }
}
function bookStrip(S){
  const bar = document.getElementById('bkAz'); if(!bar) return;
  const ch = BOOK_CHAPTERS.filter(c=> S.chStart[c.ch] != null), go = (p, label, cls)=> `<button type="button" data-bkgo="${p}" aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}">${cls}</button>`;
  bar.innerHTML = (ch.length > 1 ? ch.map(c=> go(S.chStart[c.ch], c.title(), c.icon)).join('') : '') + Object.keys(S.az).sort().map(L=> go(S.az[L], L, escapeHtml(L))).join('');
  bar.querySelectorAll('[data-bkgo]').forEach(b=> b.addEventListener('click', ()=> bookGo(+b.dataset.bkgo)));
}
function mcxShow(panel, id, dir){
  const S = mcxMaps(); if(!S.mains.some(m=> m.id === id)) return;
  mcxAt = id; const host = panel.querySelector('.mx-one'); host.innerHTML = mcxOneHTML(S);
  mcxStripScroll(host);
  if(dir && panel.classList.contains('mx-anim')){ host.classList.remove('is-fwd', 'is-back'); void host.offsetWidth; host.classList.add(dir > 0 ? 'is-fwd' : 'is-back'); }
  try{ if(dir && typeof SoundKit !== 'undefined' && SoundKit.mapUnroll) SoundKit.mapUnroll(); }catch(e){}
}
function txnRowHTML(t){
  const when = t.at ? new Date(t.at).toLocaleString() : '';
  const icon = {created:'🆕', edited:'✏️', deleted:'🗑', restored:'♻', reverted:'↺'}[t.action] || '•';
  const cls = {created:'gold', edited:'', deleted:'exile', restored:'grace'}[t.action] || '';
  let detail = '';
  if(t.action==='edited' && t.before && t.after) detail = ' — ' + diffSummary(t.before, t.after);
  return `<div class="log-row ${cls}">${icon} <b>${t.action}</b> ${t.icon||''} ${t.cardName||t.cardId} <span style="color:var(--ink-muted); font-size:11px;">(${t.source||'Codex'} · ${when})</span>${detail}</div>`;
}
function detailStill(){ try{ return reducedMotion() || !fxAtLeast('med'); }catch(e){ return false; } }
function mountDetailView(host, d, st){
  const defId = d.id;
  st.skins = st.skins || (window.UnitFX ? UnitFX.skinsFor(defId) : []);
  if(st.skin === undefined) st.skin = window.UnitFX ? UnitFX.equippedSkin(defId) : null;
  const faceHTML = ()=>{ const skinCls = st.skin && window.UnitFX && UnitFX.SKINS[st.skin] ? ' has-skin ' + (UnitFX.SKINS[st.skin].tileClass || '') : '';
    return cardTileHTML(Object.assign({}, d, {locked:false}), {editable:false, size:'detail', extraClass:'ci-tile dc-tile' + (st.finish ? ' is-holo ' + st.finish + (st.finish === 'holo-cosmos' ? ' holo-starlight' : '') : '') + (st.shiny ? ' is-shiny' : '') + skinCls + (st.theirs ? '' : p3TileCls(defId, 'detail'))  }) + '<span class="ci-sheen" aria-hidden="true"></span>'; };
  host.querySelector('.dc-slot').innerHTML = detailCardHTML(d, {tile: faceHTML(), shadow: true, cls: 'dc-main', alias: {stage: 'ci-stage-in', spin: 'ci-spin', face: 'ci-face', front: 'ci-front', back: 'ci-back'}});
  const ctl = mountDetailCard(host.querySelector('.dc-slot'), {slow: st.slow});
  const front = host.querySelector('.dc-front');
  const redraw = ()=>{ ctl.setFront(faceHTML()); if(st.finish) try{ decorateHolo(front); }catch(e){} };
  if(st.finish) try{ decorateHolo(front); }catch(e){}
  host.querySelectorAll('[data-dc-spin]').forEach(b=> b.addEventListener('click', ()=> ctl.spinOnce()));
  host.querySelectorAll('[data-dc-flip]').forEach(b=> b.addEventListener('click', ()=> ctl.flip(1)));
  host.querySelectorAll('.ci-fin:not(.ci-skin)').forEach(b=> b.addEventListener('click', ()=>{ st.finish = b.dataset.fin || ''; host.querySelectorAll('.ci-fin:not(.ci-skin)').forEach(x=> x.classList.toggle('is-on', x === b)); ctl.show('front'); redraw(); }));
  host.querySelectorAll('.ci-skin').forEach(b=> b.addEventListener('click', ()=>{
    const id = b.dataset.skin || null, msg = host.querySelector('.ci-skin-msg'), k = id && st.skins.find(x=> x.id === id);
    if(k && !k.owned && adminModeEnabled){ UnitFX.grantSkin(id); k.owned = true; b.textContent = EmojiStyle.textOf(b).replace(/ 🔒️?/u, ''); }
    st.skin = id; host.querySelectorAll('.ci-skin').forEach(x=> x.classList.toggle('is-on', x === b)); ctl.show('front'); redraw();
    if(!k || k.owned){ UnitFX.equipSkin(defId, id); if(msg) msg.textContent = id ? `You own ${k.name}: it dresses one copy. Put that copy in your deck at the Camp.` : 'The default look.'; }
    else if(msg) msg.textContent = `Preview only: you don't own ${k.name} yet.`; }));
  const fxb = host.querySelector('.ci-fxbtn');
  if(fxb) fxb.addEventListener('click', ()=>{
    const fx = UnitFX.resolve(Object.assign({}, d), false), sk = st.skin && UnitFX.SKINS[st.skin], tile = front.querySelector('.card-tile');
    const kind = (sk && sk.fx && sk.fx.attack) || fx.attack, hit = (sk && sk.fx && sk.fx.hit) || fx.hit;
    const r = ctl.el.getBoundingClientRect(), tgt = document.createElement('div');
    tgt.style.cssText = `position:fixed; left:${Math.min(innerWidth - 60, r.right + 40)}px; top:${r.top + r.height * 0.3}px; width:40px; height:52px; pointer-events:none;`;
    document.body.appendChild(tgt); setTimeout(()=> tgt.remove(), 1200);
    ctl.show('front');
    if(kind){ UnitFX.attackFx(kind, tile, tgt, 600); if(SoundKit[kind]) SoundKit[kind](600); }
    else if(hit && hit !== 'blunt'){ UnitFX.hitMark(hit, tile); if(SoundKit[hit]) SoundKit[hit](); } });
  return ctl;
}
function codexPlacementHTML(d){
  const raw = rawCardDef(d.id) || d;
  const src = raw.source || {};
  const auto = cardSourceOf(Object.assign({}, raw, {source:null}));
  const autoLabel = auto.kind==='base' ? (auto.tutorialReward ? 'auto: Tutorial reward' : 'auto: Base') : 'not obtainable';
  const mapOpt = m=> `<option value="${escapeAttr(m.id)}" ${src.kind==='map'&&src.id===m.id?'selected':''}>Map ${mapNumberOf(m.id) ?? '?'}${m.sub ? ' (side)' : ''} · ${escapeHtml(m.name)}</option>`;
  const bySeason = {}; CONQUEST_MAPS.forEach(m=>{ const b = mapBandOf(mapNumberOf(m.id) ?? 999); (bySeason[b.label] = bySeason[b.label] || []).push(m); });
  const maps = Object.entries(bySeason).map(([lab, ms])=> `<optgroup label="${escapeAttr(lab)}">${ms.sort((a,b)=> (mapNumberOf(a.id)??999) - (mapNumberOf(b.id)??999)).map(mapOpt).join('')}</optgroup>`).join('');
  return `<div class="panel cd-placement" id="cdPlacement">
    <h4>📂 From <span class="panel-sub-inline">(admin · where players get this card)</span></h4>
    <div class="cdp-row">
      <select id="cdpKind" aria-label="Source type">
        <option value="" ${!src.kind?'selected':''}>Unassigned (${escapeHtml(autoLabel)})</option>
        <option value="base" ${src.kind==='base'?'selected':''}>Tutorial & Base</option>
        <option value="map" ${src.kind==='map'?'selected':''}>Skirmish reward</option>
        <option value="pack" ${src.kind==='pack'?'selected':''}>Pack (Shop)</option>
        <option value="event" ${src.kind==='event'?'selected':''}>Event</option>
        ${src.kind==='starpath' ? `<option value="starpath" selected>Star path (${escapeHtml(c18StarPathName(src.path))}, mark ${escapeHtml(src.node || '?')})</option>` : ''  }
      </select>
      <select id="cdpMap" aria-label="Map" ${src.kind==='map'?'':'hidden'}>${maps}</select>
      <select id="cdpNode" aria-label="Skirmish" ${src.kind==='map'?'':'hidden'}>${nodeOptionsHTML(src.kind==='map' ? src.id : CONQUEST_MAPS[0].id, src.node)}</select>
      <select id="cdpPackTier" aria-label="Which pack pool" ${src.kind==='pack'?'':'hidden'}>${packPoolOptionsHTML(src.kind==='pack' ? (parseInt(src.tier,10)||1) : 1)}</select>
      <input id="cdpEventTheme" type="text" aria-label="Event theme" placeholder="Theme (e.g. Christmas)" value="${src.kind==='event'?escapeAttr(src.theme||''):''}" ${src.kind==='event'?'':'hidden'}>
      <input id="cdpEventName" type="text" aria-label="Event name" placeholder="Event (e.g. Winter Lights 2026)" value="${src.kind==='event'?escapeAttr(src.name||''):''}" ${src.kind==='event'?'':'hidden'}>
    </div>
    <label class="field-checkbox-row"><input type="checkbox" id="cdpHidden" ${raw.hidden === false ? '' : 'checked'}> Hidden — players don’t know it exists until they first see it</label>
    <p class="cdp-obtain ${isUnattainable(d) ? 'is-no' : 'is-yes'}">${isUnattainable(d) ? escapeHtml(cdpNotObtainableText(d)) : `✅ Obtainable: ${escapeHtml(cardWhereToGetText(d))}`}</p>
    <div class="cdp-actions"><button type="button" class="btn small primary" id="cdpSave">Save placement</button><span class="cdp-msg" id="cdpMsg"></span></div>
  </div>`;
}
function wireCodexPlacement(defId){
  const kind = document.getElementById('cdpKind'); if(!kind) return;
  const show = ()=>{
    document.getElementById('cdpMap').hidden = kind.value!=='map';
    document.getElementById('cdpNode').hidden = kind.value!=='map';
    document.getElementById('cdpPackTier').hidden = kind.value!=='pack';
    document.getElementById('cdpEventTheme').hidden = kind.value!=='event';
    document.getElementById('cdpEventName').hidden = kind.value!=='event';
  };
  kind.addEventListener('change', show);
  document.getElementById('cdpMap').addEventListener('change', e=>{ document.getElementById('cdpNode').innerHTML = nodeOptionsHTML(e.target.value, null); });
  document.getElementById('cdpSave').addEventListener('click', async ()=>{
    const raw = rawCardDef(defId); if(!raw) return;
    const k = kind.value;
    if(!k) delete raw.source;
    else if(k==='base') raw.source = {kind:'base'};
    else if(k==='map'){
      const node = document.getElementById('cdpNode').value;
      if(!node){ document.getElementById('cdpMsg').textContent = 'Pick which skirmish rewards it.'; return; }
      const was = raw.source || {}; raw.source = {kind:'map', id: document.getElementById('cdpMap').value, node};
      if(was.challenge === true && was.kind === 'map' && was.id === raw.source.id && was.node === node) raw.source.challenge = true;
    }
    else if(k==='starpath'){ if(!(raw.source && raw.source.kind === 'starpath')) return; }
    else if(k==='pack') raw.source = {kind:'pack', tier: Math.max(1, parseInt(document.getElementById('cdpPackTier').value,10)||1)};
    else if(k==='event'){
      const theme = document.getElementById('cdpEventTheme').value.trim(), name = document.getElementById('cdpEventName').value.trim();
      if(!theme){ document.getElementById('cdpMsg').textContent = 'Give the event a theme first.'; return; }
      raw.source = {kind:'event', theme, name};
    }
    raw.hidden = document.getElementById('cdpHidden').checked;
    delete raw.unattainable;
    if(raw.hidden) delete raw.hidden;
    try{ if(typeof editingCard !== 'undefined' && editingCard && editingCard.id === defId){ if(raw.source) editingCard.source = JSON.parse(JSON.stringify(raw.source)); else delete editingCard.source; if(raw.hidden === false) editingCard.hidden = false; else delete editingCard.hidden; delete editingCard.unattainable; } }catch(e){}
    await saveCard(raw);
    const msg = document.getElementById('cdpMsg'); if(msg) msg.textContent = 'Saved ✓';
    const ob = document.querySelector('#cdPlacement .cdp-obtain'); if(ob){ const d2 = getCardDefs()[defId] || raw; ob.className = 'cdp-obtain ' + (isUnattainable(d2) ? 'is-no' : 'is-yes'); ob.textContent = isUnattainable(d2) ? cdpNotObtainableText(d2) : '✅ Obtainable: ' + cardWhereToGetText(d2); }
    if(currentTab==='codex') renderCodexGrid(true);
  });
}
function openCardEditor(){ return ensureGroup("admin").then(()=> openCardEditor.apply(this, arguments)); }
function triggerPreviewText(t){
  const FILL = '<<>>';
  const trig = TRIGGER_DEFS.find(x=>x.key===t.on);
  const trigLabel0 = trig ? triggerName(t) : FILL;
  const trigLabel = trigLabel0===FILL || TRIGGER_ALWAYS_ON.has(t.on) ? trigLabel0 : (t.whileWaiting ? trigLabel0+' (even while Waiting)' : trigLabel0+' (once Ready)');
  const aDef = ACTION_DEFS.find(x=>x.key===t.do);
  if(!aDef) return `${trigLabel}, ${FILL}.`;
  const amt = t.amount==='attack' ? 'its own Attack' : t.amount==='health' ? 'its own Health' : ((t.amount!=null && t.amount!=='' && !Number.isNaN(t.amount)) ? t.amount : FILL);
  const amt2 = (t.amount2!=null && t.amount2!=='' && !Number.isNaN(t.amount2)) ? t.amount2 : FILL;
  const count = (t.count!=null && t.count!=='') ? t.count : FILL;
  const name = t.nameMatch ? `"${t.nameMatch}"` : FILL;
  const defId = t.defId ? t.defId : FILL;
  const who = whoOfAction(t);
  const sub = t.sub || (t.target === 'all' ? 'all' : t.target === 'random' ? 'random' : ['buff', 'debuff', 'shield', 'cleanse', 'mindControl'].includes(t.do) ? t.sub : 'adjacent');
  const whoTarget = (()=>{ if(who==='self') return 'itself'; if(t.who==='killer') return 'the unit that killed it';
    if(sub === 'subject') return t.on === 'onAttack' ? 'the unit it hit' : 'it';
    if(sub === 'beside' || sub === 'around') return sub === 'beside' ? 'each adjacent ally' : 'each ally around it';
    if(sub === 'all' && GRANT_ACTS[t.do]) return who === 'kin' ? 'all your Kin' : 'every ally';
    const n = t.targets > 1 && sub !== 'all' ? t.targets : 1;
    const noun = {ally: n>1 ? 'allies' : 'ally', enemy: n>1 ? 'opponents' : 'opponent', kin: n>1 ? 'Kin units' : 'Kin unit', any: n>1 ? 'units' : 'unit'}[who];
    if(!noun) return FILL;
    if(sub === 'all') return {ally:'all allies', enemy:'all opponents', kin:'all your Kin', any:'every unit'}[who];
    const lead = n > 1 ? n + ' ' : (sub === 'furthest' ? 'the ' : (sub === 'adjacent' && who !== 'any') ? 'an ' : 'a ');
    const adj = {adjacent:'adjacent ', random: n>1 ? 'random ' : 'random ', furthest:'furthest '}[sub] || '';
    return (lead + adj + noun).replace(/^a (adjacent|opponent|ally)/, 'an $1'); })();
  const resourceLabel = {lumber:'lumber', grace:'grace', stone:'stone', devilry:'Dark Point'}[t.resource] || 'lumber';
  const dmgType = t.dmgType || FILL;
  const giveOf = what=> who === 'self' ? TX('ui.act-gain-text', {what}) : TX('ui.act-grant-text', {who: whoTarget, skill: what});
  let doText;
  switch(t.do){
    case 'damage': doText = `deal ${amt} ${dmgType===FILL ? FILL + ' ' : dmgWord(dmgType)}damage to ${whoTarget}`; break;
    case 'gain': doText = TX('ui.act-deliver-text', {n: amt, res: resourceLabel + (t.resource === 'devilry' && amt !== 1 ? 's' : '')}); break;
    case 'refine': doText = `consume 1 lumber (if any) to produce ${amt} Elemental Energy`; break;
    case 'drawCard': doText = `draw ${count} card${count===1?'':'s'}`; break;
    case 'exileGrave': doText = `exile ${count} card${count===1?'':'s'} from your graveyard (+${count} Echo${count===1?'':'es'})`; break;
    case 'spawnCard': { const sd = getCardDefs()[defId]; doText = `spawn ${count} ${sd ? sd.name : defId}`; break; }
    case 'buff': { const set = x=> x != null && x !== '' && !Number.isNaN(x), a = set(t.amount), h = set(t.amount2);
      doText = giveOf(a && h ? TX('ui.act-what-both', {a: amt, h: amt2}) : a ? TX('ui.act-what-atk', {n: amt}) : h ? TX('ui.act-what-hp', {n: amt2}) : FILL); break; }
    case 'debuff': {
      const parts = [];
      if(t.amount!=null && t.amount!=='' && !Number.isNaN(t.amount)) parts.push(`-${amt} Attack`);
      if(t.amount2!=null && t.amount2!=='' && !Number.isNaN(t.amount2)) parts.push(`-${amt2} Health`);
      doText = `${parts.length ? parts.join(' and ') : FILL} to ${whoTarget}`;
      break;
    }
    case 'poison': doText = `apply ${amt} poison to ${whoTarget}`; break;
    case 'bleed': doText = `apply ${amt} bleed to ${whoTarget}`; break;
    case 'expose': doText = `put ${amt} Expose counter${amt==1 ? '' : 's'} on ${whoTarget} (each later hit crits and removes 1)`; break;
    case 'stun': doText = `stun ${whoTarget}`; break;
    case 'rend': doText = TX('ui.act-rend-text', {n: amt, who: whoTarget}); break;
    case 'enfeeble': doText = TX('ui.act-enfeeble-text', {n: amt, who: whoTarget}); break;
    case 'harden': case 'embolden': doText = giveOf(TX('ui.act-what-rounds', {skill: TX('ui.act-what-' + GRANT_ACTS[t.do]), n: amt})); break;
    case 'weaken': doText = TX('ui.act-weaken-text', {n: amt, who: whoTarget}); break;
    case 'grant': doText = giveOf(eng50GrantText(t) || FILL); break;
    case 'reduceWaitOfSpawned': doText = `reduce the just-played ally's Wait by ${amt}`; break;
    case 'missile': doText = `deal ${amt} damage to a random enemy unit`; break;
    case 'positionBeam': doText = TX('ui.act-position-beam-desc', {n: amt}); break;
    case 'exile': doText = who==='self' ? `exile itself instead of going to the graveyard` : `instantly exile ${whoTarget} to the Removal Zone`; break;
    case 'swapPositions': doText = `swap two random enemy units' positions`; break;
    case 'heal': doText = TX('ui.eng52-act-nurse-text', {n: amt}); break;
    case 'shield': doText = giveOf(TX('ui.act-what-shield-n', {n: amt})); break;
    case 'mindControl': doText = `take control of a ${t.sub||'random'} enemy unit`; break;
    case 'stunPlayer': doText = `make the enemy player skip ${t.count>1 ? t.count + ' turns' : 'their turn'}`; break;
    case 'cleanse': { const w = t.who && t.who!=='self' ? whoTarget : 'itself'; doText = t.amount ? `cleanse ${t.amount} ailment${t.amount===1?'':'s'} from ${w} (curses first)` : `cleanse ${w} of every ailment`; break; }
    case 'addWait': doText = `delay ${whoTarget} by ${amt} Wait`; break;
    case 'grantFastForward': doText = giveOf(TX('ui.act-what-ff', {n: amt})); break;
    case 'arrow': doText = t.times > 1 ? TX('ui.flurry-arrows', {n: amt, k: t.times}) : `${aDef.label} ${amt}`; break;
    case 'fireHit': doText = `its hit also deals ${amt} fire damage`; break;
    case 'rebuild': doText = `restore ${amt} Health to your bramble`; break;
    default: doText = aDef.label.toLowerCase();
  }
  if(t.bramble && EN6_BRAMBLE_ACTS.includes(t.do)) doText = t.do === 'arrow' ? TX('ui.en6-trig-arrow-bramble', {n: amt}) : t.do === 'missile' ? TX('ui.en6-trig-missile-bramble', {n: amt}) : TX('ui.en6-trig-damage-bramble', {n: amt, type: dmgType === FILL ? '' : dmgWord(dmgType)});
  if(['arrow', 'missile', 'damage'].includes(t.do)){ if(t.withPoison) doText = TX('ui.en7-trig-poison', {text: doText}); if(t.withBleed) doText = TX('ui.en7-trig-bleed', {text: doText}); }
  if(t.times > 1 && FLURRY_ACTS_APP.includes(t.do) && (t.do !== 'arrow' || t.bramble)) doText = TX('ui.flurry-text', {text: doText, k: t.times});
  if(t.cost === 'burnLumber') doText = `burn 1 Lumber (if you have it), then ${doText}`;
  try{ doText = sk2TriggerText(t, doText); }catch(e){}
  return `${trigLabel}, ${doText}.`;
}
function readEditorFormIntoCard(){ return ensureGroup("admin").then(()=> readEditorFormIntoCard.apply(this, arguments)); }
function stoneOnEitherBoard(m){
  if(!m || !m.players) return false;
  const defs = getCardDefs();
  for(const pid of [1,2]){
    const pl = m.players[pid]; if(!pl || !pl.row) continue;
    const cards = [...pl.row.left, ...pl.row.center, ...pl.row.right];
    for(const c of cards){
      const def = defs[c.defId];
      if(def && def.effects && Array.isArray(def.effects.triggers) && def.effects.triggers.some(t=>t.do==='gainStone')) return true;
    }
  }
  return false;
}
function isSignedIn(){ return !!cloudUserId && !cloudIsAnonymous; }
async function cloudPullState(){
  if(!sbClient || !cloudUserId) return false;
  let ok = true;
  try{
    const { data: cur, error: curErr } = await sbClient.from('player_currencies').select('*').eq('profile_id', cloudUserId).maybeSingle();
    if(curErr) ok = false;
    if(cur){
      myCurrencies = {gold:Number(cur.gold)||0, gems:Number(cur.gems)||0, dust:Number(cur.dust)||0, metal:Number(cur.metal)||0,
        raidPoints: cur.raid_points!=null ? Number(cur.raid_points) : 3, raidPointsUpdatedAt: cur.raid_points_updated_at || null,
        kroon: Number((myCurrencies && myCurrencies.kroon) || 0), laurels: Number((myCurrencies && myCurrencies.laurels) || 0),
        kibble: Number((myCurrencies && myCurrencies.kibble) || 0), food: Number((myCurrencies && myCurrencies.food) || 0), beer: Number((myCurrencies && myCurrencies.beer) || 0),
        raidShards: cur.raid_shards && typeof cur.raid_shards === 'object' && Object.keys(cur.raid_shards).length ? raidShardsClean(cur.raid_shards) : raidShardsClean(myCurrencies && myCurrencies.raidShards),
        blossoms: cur.blossoms != null ? Math.max(0, Number(cur.blossoms)||0) : Math.max(0, Number((myCurrencies && myCurrencies.blossoms) || 0))};
      try{ if(typeof cheat2Rebase === 'function') cheat2Rebase(myCurrencies); }catch(e){}
      settleRaidPoints();
      saveCurrencies(true);
    }
    const uid = cloudUserId;
    let { data: unlocks, error: unlocksErr } = await sbClient.from('player_card_unlocks').select(cloudCopiesColumn === false ? 'card_id, level' : 'card_id, level, copies').eq('profile_id', uid);
    if(unlocksErr && cloudCopiesColumn !== false && cloudCopiesColumnMissing(unlocksErr)){ cloudCopiesColumn = false; ({ data: unlocks, error: unlocksErr } = await sbClient.from('player_card_unlocks').select('card_id, level').eq('profile_id', uid)); }
    if(uid !== cloudUserId) return false;
    const base = !unlocksErr && typeof sync2BaseRead === 'function' ? sync2BaseRead(uid) : null;
    if(unlocksErr) ok = false;
    else if(typeof net1CardSeed === 'function') net1CardSeed(unlocks);
    let merged = !unlocksErr && Array.isArray(unlocks) && !unlocks.length;
    if(unlocks && unlocks.length){
      myUnlockedCardIds = new Set(unlocks.map(row=>row.card_id));
      const byCopies = typeof copyModelOn === 'function' && copyModelOn();
      if(byCopies) try{ const stale = typeof copiesOtherTab === 'function' && copiesOtherTab(); cloudApplyCopyLevels(unlocks, base); merged = !stale; }catch(e){}
      myCardLevels = {};
      unlocks.forEach(row=>{ if(row.level > 0 && !(byCopies && Array.isArray(row.copies) && row.copies.some(x=> x && (x.l | 0) >= row.level))) myCardLevels[row.card_id] = row.level; });
      try{ copyModelSyncAll(); }catch(e){}
      saveUnlockedCardIds(true); saveCardLevels(true);
    }
    if(merged && typeof sync2BaseHold === 'function') sync2BaseHold(unlocks, true, uid);
  } catch(e){ ok = false;   }
  try{ await deckSyncPull('load'); }catch(e){}
  return ok;
}
function deckSyncSeed(decks){ deckSyncHashes = {}; (decks || []).forEach(d=>{ if(d && d.id) deckSyncHashes[d.id] = deckContentHash(d); }); }
function deckSyncOnWake(){
  if(!isSignedIn() || (typeof document !== 'undefined' && document.hidden)) return;
  const t = Date.now(); if(t - deckSyncLastWake < DECK_SYNC_WAKE_MS) return; deckSyncLastWake = t;
  deckSyncPull('wake');
}
function fix3SetSignupPending(uid){ try{ if(uid) localStorage.setItem(FIX3_SIGNUP_PENDING_KEY, String(uid)); else localStorage.removeItem(FIX3_SIGNUP_PENDING_KEY); }catch(e){} }
function requireSignIn(reason, onSuccess){
  if(isSignedIn()){ onSuccess(); return; }
  authGatePendingAction = onSuccess;
  openAuthGateModal(reason);
}
function grantCurrency(kind, amount){
  if(!CURRENCY_META[kind] || !(amount>0)) return;
  if(kind === 'kroon' && KROONI_RETIRED) return;
  myCurrencies[kind] = (myCurrencies[kind]||0) + amount;
  try{ if(typeof cheat2NoteGrant === 'function') cheat2NoteGrant(kind, amount); }catch(e){}
  saveCurrencies();
}
function econScale(src, kind, n){ n = Number(n) || 0; if(n <= 0) return 0; const m = econMult(src, kind); return m === 1 ? n : Math.max(1, Math.round(n * m)); }
function blossomWinPay(mapId, node){
  const k = node && node.kind, base = BRAMBLE_WIN_BLOSSOMS[k] || BRAMBLE_WIN_BLOSSOMS[typeof baseKind === 'function' ? baseKind(k) : k] || BRAMBLE_WIN_BLOSSOMS.skirmish;
  let n = 0; try{ n = mapNumberOf(mapId) || 0; }catch(e){}
  return Math.round(base * (1 + BRAMBLE_MAP_STEP * Math.max(0, n)));
}
function energyUpgradeCost(){ return UPGRADE_COSTS.energyUpgradeStep * (energyUpgradesBought() + 1); }
function raidTicketModel(){ return typeof BramblewoodRaid !== 'undefined' ? BramblewoodRaid : null; }
function forgeCurveOf(d){
  const from = cardBaseLevel(d), top = cardMaxLevel(d) === 10 ? 11 : cardMaxLevel(d), e = (d && d.effects) || {}, BB = BramblewoodBudget;
  let om = 0; try{ om = cardObtainMap(d.derivedFrom ? Object.assign({}, d, {id: d.derivedFrom}) : d); }catch(e){}
  const key = [d.id, d.attack, d.health, d.rarity, d.wait, d.cost, from, top, BB.HALF_MISS.map(k=> e[k] ? 1 : 0).join(''), BB.ritualPts(e), om, d.levelBonus ? JSON.stringify(d.levelBonus) : ''].join('|');
  let c = FORGE_CURVE_CACHE.get(key);
  if(!c){ if(FORGE_CURVE_CACHE.size > 6000) FORGE_CURVE_CACHE.clear(); c = BB.forgeCurve(Object.assign({}, d, {obtainMap: om}), from, top); FORGE_CURVE_CACHE.set(key, c); }
  return c;
}
function effectsAtLevel(b, L, fx0){
  const fx = Object.assign({}, fx0 || (b && b.effects) || {}), ls = b && b.levelSkills;
  if(ls){ const ks = Object.keys(ls).map(Number).sort((x, y)=> x - y);
    ks.filter(k=> k > L).forEach(k=> Object.keys(ls[k] || {}).forEach(x=>{ delete fx[x]; }));
    ks.filter(k=> k <= L).forEach(k=> Object.assign(fx, ls[k])); }
  if((Number(L) || 0) < 1) ['hatchling', 'regen'].forEach(k=>{ delete fx[k]; });
  if(b && b.levelBonus && typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.levelBonusAt){ const lb = BramblewoodBudget.levelBonusAt(b, L, typeof cardBaseLevel === 'function' ? cardBaseLevel(b) : 1); if(lb) Object.assign(fx, typeof eng35Expand === 'function' ? eng35Expand(lb.skills) : lb.skills); }
  return fx; }
function loadPitchHeld(){ try{ return JSON.parse(localStorage.getItem(PITCH_HELD_KEY) || '[]'); }catch(e){ return []; } }
function isUnlimitedCard(id){ return false; }
function copyModelSync(id){
  const a = myCardCopies[id]; if(!a || !a.length) return a || [];
  for(let i = 0; i < a.length; i++){ if(!a[i] || typeof a[i] !== 'object') a[i] = {foil:false}; const c = a[i]; if(!c.uid) c.uid = newCopyUid(); if(!Number.isFinite(c.level)) c.level = copyBaseLevelOf(id); }
  const want = Number(myCardLevels[id]) || 0, top = topCopyLevel(id);
  if(want > top){ const c = a[bestCopyIdx(id)]; c.level = Math.min(LIMIT_BREAK_LEVEL, want); if(c.level > 0) delete c.hatch; }
  else if(top > want && (top > 0 || myCardLevels[id] != null)) myCardLevels[id] = top;
  return a;
}
function syncBestLevel(id){ const top = topCopyLevel(id); if(top < 0) return; if(top > 0 || myCardLevels[id] != null) myCardLevels[id] = top; }
function copyDefAt(id, L, gem){
  const full = getCardDefs()[id], b = copyBaseDef(id); if(!full || !b || (b.attack == null && b.health == null)) return null;
  const fullGem = full.socketGem || null, want = gem === undefined ? fullGem : (gem || null), gemDiff = want !== fullGem;
  const fullL = Number.isFinite(full.level) ? full.level : cardBaseLevel(b); if(L === fullL && !gemDiff) return null;
  const now = statsAtLevel(b, fullL), at = statsAtLevel(b, L);
  const o = Object.assign({}, full, {id: id + '~cp' + L + (gemDiff ? 'g' + (want || 'x') : ''), derivedFrom: id, copyOf: id, level: L, baseLevel: cardBaseLevel(b), locked: false});
  if(full.attack != null && at.attack != null) o.attack = Math.max(0, full.attack - (now.attack || 0) + at.attack);
  if(full.health != null && at.health != null) o.health = Math.max(1, full.health - (now.health || 0) + at.health);
  if(gemDiff){ const e = fullGem && gemEnchant(fullGem);
    if(e){ if(o.attack != null) o.attack = Math.max(0, o.attack - (e.atk || 0)); if(o.health != null) o.health = Math.max(1, o.health - (e.hp || 0));
      if(e.fx && o.fx){ o.fx = Object.assign({}, o.fx); Object.keys(e.fx).forEach(k=> delete o.fx[k]); } }
    delete o.enchant; delete o.socketGem;
    if(want && gemValid(want) && cardHasSocket(o)) Object.assign(o, socketGemStats(o, want)); }
  if(L < cardBaseLevel(b)) o.hatchling = true; else delete o.hatchling;
  if((b.levelSkills || b.levelBonus || L < 1) && typeof effectsAtLevel === 'function') o.effects = effectsAtLevel(b, L, b.levelSkills ? null : o.effects);
  return o;
}
function isDevHost(){ try{ const h = location.hostname; return location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' || /\.local$/.test(h); }catch(e){ return false; } }
function syncAdminModeToAccount(){
  const was = adminModeEnabled;
  try{ adminModeEnabled = adminAllowed() && localStorage.getItem(ADMIN_MODE_KEY)==='1'; }catch(e){ adminModeEnabled = false; }
  syncTestRules();
  try{ c13SyncAdminSubMaps(); }catch(e){}
  bwAdminWarm();
  if(was !== adminModeEnabled){ try{ if(!adminModeEnabled) codexShowUnseen = false; }catch(e){}
    try{ if(matchState){ if(!matchState.resolving && !matchState.over) renderMatchUI(); } else if(currentTab) switchTab(currentTab); }catch(e){} }
}
function testRuleOn(k){ try{ return !!(adminModeEnabled && testRulesStored()[k]); }catch(e){ return false; } }
function playerLevelCap(defId){ const d = forgeBaseDef(defId); return (d && d.kind === 'baby') ? 10   : isBaseLevelCapped(d) ? BASE_CARD_LEVEL_CAP : 10; }
function levelCostMult(defId){
  const d = forgeBaseDef(defId); if(!d) return 1;
  let k = levelCostTierMult(defId);
  if(d.hero) k *= UPGRADE_COSTS.modifiers.hero; else if(isEventCard(d)) k *= UPGRADE_COSTS.modifiers.event; else if(isBaseLevelCapped(d)) k *= (UPGRADE_COSTS.modifiers.base != null ? UPGRADE_COSTS.modifiers.base : 1);   else if(isQuestOrBaseCard(d)) k *= UPGRADE_COSTS.modifiers.questBase;
  return k;
}
function saveForgeCredit(){ try{ localStorage.setItem(FORGE_CREDIT_KEY, JSON.stringify(myForgeCredit)); }catch(e){} }
function canUpgradeForge(){
  const next = FORGE_TIERS[forgeTier()]; if(!next) return {ok:false, why:'max'};
  if(!adminModeEnabled && playerMapReach() < next.map) return {ok:false, why:'map', next};
  if((myCurrencies.gold||0) < next.cost.gold || (myCurrencies.dust||0) < next.cost.dust || (myCurrencies.metal||0) < (next.metal||0)) return {ok:false, why:'cost', next};
  if(!adminModeEnabled && next.strange && ownedCount('strange-materia') < next.strange) return {ok:false, why:'strange', next};
  return {ok:true, next};
}
function upgradeForge(){
  const c = canUpgradeForge(); if(!c.ok) return false;
  myCurrencies.gold -= c.next.cost.gold; myCurrencies.dust -= c.next.cost.dust; myCurrencies.metal = Math.max(0, (myCurrencies.metal||0) - (c.next.metal||0)); try{ saveCurrencies(); }catch(e){}
  if(c.next.strange && !adminModeEnabled) try{ spendCopies('strange-materia', c.next.strange); }catch(e){}
  try{ localStorage.setItem(FORGE_TIER_KEY, String(c.next.tier)); }catch(e){}
  try{ logTxn({action:'forgeUpgrade', source:'Forge', before: c.next.tier - 1, after: c.next.tier}); }catch(e){}
  fxHook('forgeTierUp', c.next);
  return c.next;
}
function canLeadDef(d){
  if(!d || d.token || d.test || d.hero || !(!d.cardType || d.cardType === 'unit')) return false;
  if(d.effects && (d.effects.leader || d.effects.dictator)) return true;
  return RARITY_TIER_BANDS.indexOf(d.rarity || 'common') >= RARITY_TIER_BANDS.indexOf('heroic');
}
function myCastleDef(){ const base = CHARACTER_DEFS[myCharacterId] || CHARACTER_DEFS['castle']; return brambleChar(castleLeveled(base, castleLevelOf(base && base.id))); }
function loadJSONKey(k){ try{ return JSON.parse(localStorage.getItem(k)||'{}') || {}; }catch(e){ return {}; } }
function deckGlobalsFromActive(){
  const d = getActiveDeck(); if(!d) return;
  myCharacterId = d.characterId || 'castle';
  myLeaderId = deckLeaderIdOf(d);
  try{ localStorage.setItem('bramblewood_arena_character', myCharacterId); localStorage.setItem('bramblewood_arena_leader', myLeaderId); }catch(e){}
}
function deckSlotsOwned(){
  let n = 0; try{ n = parseInt(localStorage.getItem(DECK_SLOTS_KEY) || '0', 10) || 0; }catch(e){}
  const have = (typeof myDecks !== 'undefined' && myDecks) ? myDecks.length : 1;
  if(n < Math.max(1, have)){ n = Math.max(1, have); try{ localStorage.setItem(DECK_SLOTS_KEY, String(n)); }catch(e){} }
  return n;
}
function heroPointsSpent(h){ return h.alloc.atk*HERO_COSTS.atk + h.alloc.hp*HERO_COSTS.hp + h.alloc.speed*HERO_COSTS.speed; }
function gemParts(k){ return k ? String(k).split('+').filter(x=> x) : []; }
function gemValid(k){ const p = gemParts(k); return p.length > 0 && p.every(x=> ENCHANTS[x]); }
function socketKind(k){ const m = MATERIA_KINDS.find(x=> x.id === k); if(m) return m; const p = gemParts(k);
  if(p.length > 1) return socketKind(p[0]); const b = /^(\w+)2$/.exec(k || ''), bm = b && MATERIA_KINDS.find(x=> x.id === b[1]); return bm ? {id: k, icon: bm.icon, name: bm.name, greater: true, base: bm.id} : null; }
function socketGemStats(base, kind){ const e = gemEnchant(kind) || {};
  return {attack: base.attack != null ? base.attack + (e.atk||0) : base.attack, health: base.health != null ? base.health + (e.hp||0) : base.health,
    enchant: kind, socketGem: kind, fx: e.fx ? Object.assign({}, base.fx||{}, e.fx) : base.fx}; }
function __tieredHoverRefreshIfActive(){ if(__tieredHoverActiveRefresh) __tieredHoverActiveRefresh(); }
function deckBreakdownHTML(deckIds, defs){
  const counts = {};
  deckIds.forEach(id=>{ counts[id] = (counts[id]||0)+1; });
  const rows = Object.entries(counts).map(([id,n])=>{
    const d = defs[id];
    return { name: (d&&d.name)||id, icon: (d&&d.icon)||'❔', n };
  }).sort((a,b)=> b.n-a.n || a.name.localeCompare(b.name));
  if(!rows.length) return `<div class="dht-empty">Deck is empty.</div>`;
  return `<div class="dht-list">${rows.map(r=>`<div class="dht-row"><span class="dht-ico">${r.icon}</span><span class="dht-name">${escapeHtml(r.name)}</span><span class="dht-n">×${r.n}</span></div>`).join('')}</div>`;
}
function loadDungeonRun(){
  try{
    const raw = localStorage.getItem(DUNGEON_RUN_KEY);
    if(!raw) return null;
    const parsed = JSON.parse(raw);
    if(!parsed || typeof parsed.deckCounts!=='object' || !(parsed.stage>=1)) return null;
    return parsed;
  }catch(e){ return null; }
}
function liveCopyProblemText(counts){ const defs = getCardDefs(), cap = id=> Ghosts.capOf(defs[id]), id = Ghosts && Object.keys(counts || {}).find(k=> defs[k] && k !== HERO_ID && (counts[k] | 0) > cap(k));
  return id ? deckCopyProblemText({id, n: counts[id] | 0, cap: cap(id)}) : ''; }
async function replayLiveIntent(intent){
  const m = matchState;
  if(!m || m.mode!=='liveRanked' || m.liveRole!=='host' || !intent) return;
  if(activePlayerId(m) !== intent.fromSeat){ broadcastLiveState(); return; }
  m.liveReplaying = true;
  try{
    if(intent.type==='playCard') await playCardByUid(intent.uid, intent.side, intent.dropPoint, intent.onto != null ? {onto: intent.onto} : intent.parasiteOn != null ? {parasiteOn: intent.parasiteOn} : undefined);
    else if(intent.type==='discardCard') await discardCardByUid(intent.uid);
    else if(intent.type==='skipTurn') await skipTurn();
    else if(intent.type==='summonLeader') await attemptSummonLeader(intent.preferredLane);
  } finally { m.liveReplaying = false; }
  broadcastLiveState();
}
async function liveRefreshGhosts(mode, force){
  if(!sbClient || LiveData.available===false) return false;
  if(!force && LiveData.ghostsAt[mode] && Date.now() - LiveData.ghostsAt[mode] < LIVE_GHOST_TTL_MS) return false;
  LiveData.ghostsAt[mode] = Date.now();
  try{
    const since = new Date(Date.now() - 14*24*3600*1000).toISOString();
    const { data, error } = await sbClient.from('ghost_decks').select('owner_id, mode, stage, display_name, avatar, payload, recorded_at').eq('mode', mode).gte('recorded_at', since).order('recorded_at', {ascending:false}).limit(1500);
    if(error){ if(liveTableMissing(error)) LiveData.available = false; return false; }
    LiveData.available = true;
    LiveData.ghosts[mode] = (data||[]).map(r=> liveRowToGhost(mode, r));
    return true;
  }catch(e){ return false; }
}
async function liveRefreshRaid(bossId, cycle){
  if(!sbClient || LiveData.available===false) return false;
  const key = bossId+':'+cycle;
  const cur = LiveData.raid[key];
  if(cur && Date.now() - cur.at < 60*1000) return false;
  LiveData.raid[key] = {at: Date.now(), rows: cur ? cur.rows : []};
  try{
    const { data, error } = await sbClient.from('raid_week_attempts').select('owner_id, display_name, avatar, deck, damage, won, fought_at').eq('boss_id', bossId).eq('cycle', cycle).order('fought_at', {ascending:true}).limit(2000);
    if(error){ if(liveTableMissing(error)) LiveData.available = false; return false; }
    LiveData.available = true;
    LiveData.raid[key] = {at: Date.now(), rows: (data||[]).map(r=> ({bossId, cycle, owner: r.owner_id, name: r.display_name || 'Player', avatar: r.avatar, deck: r.deck, damage: r.damage, won: r.won, at: Date.parse(r.fought_at)||0, source:'player', live:true}))};
    return true;
  }catch(e){ return false; }
}
function expeditionRegisterSave(){ const R = typeof BramblewoodRogue !== 'undefined' ? BramblewoodRogue : null; if(!R) return false;
  if(!PROGRESS_KEYS.includes(R.KEY)) PROGRESS_KEYS.push(R.KEY); PROGRESS_MERGE_KEYS[R.KEY] = R.mergeSave;
  const P = typeof BramblewoodExProgress !== 'undefined' ? BramblewoodExProgress : null; if(P){ if(!PROGRESS_KEYS.includes(P.KEY)) PROGRESS_KEYS.push(P.KEY); PROGRESS_MERGE_KEYS[P.KEY] = P.mergeProgress; }
  return true; }
function sf1ProgressDelta(base, snap){
  if(!base || typeof base !== 'object') return null;
  const set = {}, unset = [];
  Object.keys(snap).forEach(k=>{ if(base[k] !== snap[k]) set[k] = snap[k]; });
  Object.keys(base).forEach(k=>{ if(!(k in snap)) unset.push(k); });
  return {set, unset};
}
function dialogueSpeed(){ try{ const v = localStorage.getItem(DIALOGUE_SPEED_KEY); return DIALOGUE_SPEEDS[v] ? v : 'medium'; }catch(e){ return 'medium'; } }
function stackPlace(el, inner){
  el.style.removeProperty('top'); el.style.removeProperty('bottom');
  const n = inner || el; if(!n.offsetHeight) return true;
  const rs = (el.id === 'toastHost' ? [...el.children] : [n]).map(c=> c.getBoundingClientRect())  , off = inner ? inner.offsetTop : 0, slide = el.id === 'toastHost' ? 10 : 0  , b = {left: Math.min(...rs.map(r=> r.left)), right: Math.max(...rs.map(r=> r.right)), top: el.offsetTop + off, height: n.offsetHeight + slide}, y = stackFree(el, b);
  if(y === null) return false;
  if(Math.abs(y - b.top) > 1){ el.style.setProperty('top', (y - off) + 'px', 'important'); el.style.setProperty('bottom', 'auto', 'important'); }
  return true;
}
function loadDialogueFlags(){ try{ return JSON.parse(localStorage.getItem(DIALOGUE_FLAGS_KEY)||'{}') || {}; }catch(e){ return {}; } }
function dlgTipPlace(on){ const d = document.getElementById('dialogueDock'); if(!d) return; d.classList.toggle('is-tip', on); if(on){ d.style.removeProperty('top'); d.style.removeProperty('bottom'); } document.body.classList.toggle('dlg-tip', on);
  if(on && !d._ro){ d._ro = new ResizeObserver(()=> document.body.style.setProperty('--dlg-tip-h', Math.ceil(d.getBoundingClientRect().bottom) + 'px')); d._ro.observe(d); } }
function storyTwoHere(mapId){ if(storyTwoDown) return ''; const m = CONQUEST_MAPS.find(x=> x.id === mapId), n = m && !m.sub ? mapNumberOf(mapId) : 0, k = loadDialogueFlags()['s2:' + n] === 'old' ? '' : storyTwoKind(n), mode = storyScenesMode(); return mode === 'full' || (mode === 'short' && k === 'big') ? k : ''; }
function loadUnlocks(){
  try{ const u = JSON.parse(localStorage.getItem(UNLOCKS_KEY)||'null'); if(u && u.unlocked) return u.sched1012 ? u : migrateSchedule20261012(u); }catch(e){}
  return migrateFeatureUnlocks();
}
function wandererMapHTML(map, positions){
  const w = wanderingMerchantToday(); if(!w || w.mapId !== map.id) return '';
  const r = seededRng(w.seed); let best = null;
  for(let i = 0; i < 12; i++){
    const c = {x: 10 + r()*80, y: 16 + r()*66};
    const d = Math.min(99, ...positions.map(p=> Math.hypot(p.x - c.x, (p.y - c.y)*0.8)));
    if(!best || d > best.d) best = Object.assign(c, {d});
  }
  const found = !!wandererState().found;
  return `<button type="button" class="map-wanderer ${found ? 'is-found' : ''}" id="mapWanderer" style="left:${best.x.toFixed(1)}%; top:${best.y.toFixed(1)}%;" title="${escapeAttr(found ? w.name + ' — open their stall' : 'Someone with a barrow…')}" aria-label="${escapeAttr(found ? w.name : 'A wandering merchant')}">
    <span class="mwd-ico" aria-hidden="true">${waySpriteHTML(w.id, w.icon)}</span>${found ? '' : '<span class="map-spot-new">!</span>'}</button>`;
}
function visitWanderer(el){
  const w = wanderingMerchantToday(); if(!w) return;
  const st = wandererState(), first = !st.found;
  if(first){ st.found = true; st.where = w.mapName; saveWandererState(st); try{ SoundKit.merchantBell(); }catch(e){} }
  const bang = el && el.querySelector('.map-spot-new'); if(bang) bang.remove();
  if(el) el.classList.add('is-found');
  showSpeechBubble(el, `${w.icon} ${w.line}`);
  setTimeout(()=> openWandererDeal(w), first ? 700 : 200);
}
function visitSmallCave(el){
  if(!mapTapGate(el, 2600)) return;
  pzCall('waySmallCave', el);
}
function cpuAiAutoLevel(mapId, node){
  if(!node) return 1;
  if(node.tower) return CPU_AI_MAX;
  const n = mapNumberOf(mapId); if(n == null) return 1;
  if(n >= CPU_SMARTEST_FROM_MAP) return 2;
  return n >= CPU_SMART_FROM_MAP && CPU_SMART_KINDS.has(node.kind || 'skirmish') ? 1 : 0;
}
function castleLineHTML(node, adminEdit){ const sc = skirmishCastle(node), L = sc.layers || [], k = L.length - 1;
  const gem = k >= 0 ? `<b class="cl-num">${L[k]}</b><i class="armour-gem" style="--g1:${ARMOUR_LAYER_COLOURS[k][0]}; --g2:${ARMOUR_LAYER_COLOURS[k][1]}" title="${escapeAttr(k > 0 ? `Armour layer ${k+1} (${sc.shield} in all)` : 'Armour')}" aria-label="Armour"></i>` : '';
  if(adminEdit) return `<button type="button" class="castle-line is-admin-edit" data-bramble-edit="1" title="Admin: edit this bramble's Health and effect" aria-label="Edit this bramble"><b class="cl-num">${sc.hp}</b><span class="cl-heart" aria-hidden="true">❤️</span>${gem}<span class="cl-pencil" aria-hidden="true">✏️</span></button>`;
  return `<span class="castle-line"><b class="cl-num">${sc.hp}</b><span class="cl-heart" title="Bramble Health" aria-label="Health">❤️</span>${gem}</span>`; }
function volcanoBand(p){ p = Number(p)||0; return p <= 5 ? 'Very low' : p <= 15 ? 'Low' : p <= 30 ? 'Medium' : p < 60 ? '1 in 2' : 'High'; }
function fkVfx(ev){
  if(!ev || ev.type !== 'fieldTick' || ev.field !== 'fieldKind' || !matchState) return; const m = matchState, el = boardCardEl(ev.uid), rc = m.replayCards && m.replayCards[ev.uid], ic = fkIcon(ev.fk);
  if(rc && ev.hook === 'round'){ if(ev.dmg) rc.hp = Math.max(0, (rc.hp || 0) - ev.dmg); if(ev.heal) rc.hp = Math.min(rc.maxHp || rc.hp + ev.heal, (rc.hp || 0) + ev.heal); }
  try{ updateCardHpDisplay(ev.uid); updateCardStatusDisplay(ev.uid); }catch(e){}
  if(!el) return;
  try{ if(ev.dmg){ dnFloat(el, ev.dmg, {type: ev.dmgType || 'shock'}); SoundKit.shockTone && SoundKit.shockTone(); }
    else if(ev.heal){ floatText(el, ic + ' +' + ev.heal, 'heal'); SoundKit.healTone && SoundKit.healTone(); }
    else if(ev.atk || ev.hp){ floatText(el, ic + ' ' + (ev.atk ? '+' + ev.atk + '/+' + (ev.hp || 0) : '+' + ev.hp + ' ❤️'), 'buff'); SoundKit.trigger && SoundKit.trigger(); }
    else if(ev.wait){ floatText(el, ic + ' +' + ev.wait + ' ⏳', 'debuff'); SoundKit.waitTickTone && SoundKit.waitTickTone(); }
    else if(ev.status && ev.status.wet){ floatText(el, ic + ' ' + TX('ui.skn-wet'), 'debuff'); SoundKit.drip && SoundKit.drip(); }
    else if((ev.grant || []).includes('quick')){ floatText(el, ic + ' ' + TX('ui.fk-float-quick'), 'quick'); SoundKit.quick && SoundKit.quick(); } }catch(e){}
  el.classList.add('boon-touched'); setTimeout(()=> el.classList.remove('boon-touched'), 900);
}
function bwDataApply(name){
  if(BW_DATA_LOADED[name]) return;
  const d = __BW_DATA[name];
  if(name === 'card-notes') bwCardNotesApply(d);
  else if(name === 'admin-data' || name === 'pro-fights'){ const t = name === 'pro-fights' ? {PRO_SKIRMISHES} : bwAdminTables(); Object.keys(d).forEach(k=> Object.assign(t[k], d[k])); }
  else Object.assign(name === 'ref-decks' ? REF_DECK_SETS : SKILL_COSTS_TABLE, d);
  BW_DATA_LOADED[name] = true;
  if(name === 'skill-costs') SB_SC = null;
  if(name === 'admin-data'){ Object.assign(UI38_CONCEPTS, ui38BuildConcepts()); Object.keys(MAP_PICKS_BASE.maps || {}).forEach(top=>{ if(!ui37Picks[top]) ui37Picks[top] = ui37FileEntry(top); }); }
}
function ensureGroup(name, retry){
  if(!BW_GROUP_URLS[name]) return Promise.resolve();
  if(name === 'admin' && !(bwDataReady('admin-data') && bwDataReady('pro-fights'))) return Promise.all(['admin-data', 'pro-fights'].map(bwData)).catch(()=>{}).then(()=> bwGroupScript(name, retry));
  return bwGroupScript(name, retry);
}
async function checkSkirmishCurve(mapId, nodes, o){
  o = o || {};
  const games = o.games || SKIRMISH_CURVE_SIMS, now = o.now || (()=> Date.now()), pause = o.pause || (()=> sleep(0));
  const budget = o.budgetMs != null ? o.budgetMs : SKIRMISH_CURVE_BUDGET_MS, fightMs = o.fightMs != null ? o.fightMs : SKIRMISH_CURVE_FIGHT_MS, gameMs = o.gameMs != null ? o.gameMs : SKIRMISH_CURVE_GAME_MS;
  const cancelled = ()=> !!(o.cancelled && o.cancelled()), t0 = now(), out = []; let lastYield = now();
  for(let i = 0; i < nodes.length && !cancelled(); i++){
    const n = nodes[i], res = {key: n.key, v: null, games: 0, mark: null, why: ''}; out.push(res);
    try{
      if(now() - t0 > budget){ res.mark = '⏱'; res.why = `Not checked: the check stops after ${Math.round(budget / 1000)} s so the editor never freezes. Click again to carry on (fights already checked are kept).`; }
      else {
        const sig = skirmishCurveSig(mapId, n, games), hit = skirmishCurveSimCache.get(sig);
        if(hit != null){ res.v = hit; res.games = games; res.cached = true; }
        else {
          if(o.onStart) o.onStart(i, nodes.length);
          await pause(); lastYield = now();
          const ctx = referenceFightSetup(mapId, n), tf = now(); let wins = 0, played = 0, slow = 0;
          for(let g = 0; g < games; g++){
            const r = playReferenceGame(ctx, g, gameMs); played++; if(r.win) wins++; if(r.timedOut) slow++;
            if(now() - lastYield > 40){ await pause(); lastYield = now(); if(cancelled()) break; }
            if(now() - tf > fightMs || now() - t0 > budget) break;
          }
          res.v = wins / Math.max(1, played); res.games = played;
          if(played < games){ res.partial = true; res.why = `${played} of ${games} games: this fight is slow, so the check moved on.`; }
          if(slow){ res.partial = true; res.why = (res.why ? res.why + ' ' : '') + `${slow} game${slow === 1 ? '' : 's'} ran past ${Math.round(gameMs / 1000)} s and counted as draws.`; }
          if(!res.partial) skirmishCurveSimCache.set(sig, res.v);
        }
      }
    }catch(e){ res.mark = '!'; res.v = null; res.why = skirmishCurveErrText(e); }
    if(o.onFight) try{ o.onFight(i, res); }catch(e){}
  }
  return out;
}
function artReviewDetailHTML(d){
  const r = artReviewOf(d);
  return `<div class="cd-where ed-art-review"><span class="cd-where-k">${escapeHtml(TX('ui.ed-art-review'))}</span>${r ? `<span class="ed-art-reason">🚫 ${escapeHtml(TX('ui.ed-art-rejected'))}: ${escapeHtml(r.reason || '-')}</span>` : ''}
    <button type="button" class="btn small ghost" id="edArtReject">🚫 ${escapeHtml(r ? TX('ui.ed-art-change') : TX('ui.ed-art-reject-btn'))}</button>${r ? `<button type="button" class="btn small ghost" id="edArtClear">${escapeHtml(TX('ui.ed-art-clear-btn'))}</button>` : ''}</div>`;
}
function artReviewEditorHTML(){ return ensureGroup("admin").then(()=> artReviewEditorHTML.apply(this, arguments)); }
function tentQuickCount(id, prev){
  if(deckCardView === 'compact') return false;
  const n = myDeckCounts[id] | 0; if((prev > 0) !== (n > 0)) return false;
  try{ if(Object.keys(deckLooksFor(id)).length) return false; const st = lookStock(id); if(st.shiny || Object.keys(st.skins || {}).length) return false; }catch(e){ return false; }
  const sel = (typeof CSS !== 'undefined' && CSS.escape) ? CSS.escape(id) : id;
  const chips = document.querySelectorAll(`#myDeckList .dchip[data-defid="${sel}"]:not([data-look])`); if(chips.length !== 1) return false;
  const tile = document.querySelector(`#myDeckPool .card-tile[data-defid="${sel}"]`), stack = tile && tile.closest('.pool-stack');
  const name = (getCardDefs()[id] || {}).name || id;
  edSetStackCount(chips[0], n, '×' + n); chips[0].title = `${name} ×${n}: click to add one, Shift+click to take one out`;
  if(stack){ const owned = ownedCopiesOf(id), used = neDeckUsed(id), full = neDeckFull(id); if(owned !== Infinity){ const left = Math.max(0, owned - used); edSetStackCount(stack, owned, `${left}/${owned}`); } stack.classList.toggle('is-spent', full); stack.classList.toggle('ne-full', full);
    const lc = stack.querySelector(':scope > .pg-limit'); if(lc){ const tmp = document.createElement('div'); tmp.innerHTML = deckLimitChipHTML(id, used); if(tmp.firstElementChild) lc.replaceWith(tmp.firstElementChild); } }
  try{ neFanRefresh(); }catch(e){}
  const badgeEl = document.getElementById('myDeckSizeBadge'); if(badgeEl) badgeEl.innerHTML = deckSizeBadgeHTML(myDeckCounts);
  clearTimeout(tentQuickCount._t); tentQuickCount._t = setTimeout(()=>{ try{ refreshDeckHeroBanner(); }catch(e){} }, 250);
  return true;
}
function matchResultPending(m){ return !!(m && m.resultDecided && !matchRewardSettled(m) && !(m.resultDecidedAt && Date.now() - m.resultDecidedAt > 15000)); }
function mpSubsOf(top){ return CONQUEST_MAPS.filter(m=> m.sub && m.parent === top && !m.reserved); }
function mapPoolMove(){ return ensureGroup("admin").then(()=> mapPoolMove.apply(this, arguments)); }
function awardXp(n, reason){
  if(!(n>0)) return;
  const x = loadXp(), before = levelFromXp(x.xp).level;
  x.xp += Math.round(n); saveXp(x);
  const after = levelFromXp(x.xp).level;
  if(rel3MomentOn()){ rel3Moment.xp += Math.round(n); if(after > before) rel3Moment.lvl = after; rel3PaintMoment(); refreshLevelBadge(); return; }
  if(rewardXpBarUp()){ try{ syncRewardXpBar(); }catch(e){} refreshLevelBadge(); return; }
  try{ fxHook('xpGain', Math.round(n), before, after); }catch(e){}
  if(after > before) dopaXpHookAt = performance.now();
  if(after > before) setTimeout(()=> showToast(TX('toast.level', {after, v2: reason ? ' — ' + reason : ''}), 'ok'), 400);
  refreshLevelBadge();
}
function ui23InstallSkyFx(){ try{ const B = window.FX && window.FX.B; if(B && B.dusk && !B.dusk.ui23){ B.dusk = ()=> Promise.resolve(); B.dusk.ui23 = true; } }catch(e){} }
function rewardXpBarHTML(m){
  if(!resultsShowXpBar(m) || pl1XpOnMap(m)) return '';
  const shown = m.xpShown != null ? m.xpShown : m.xpBefore, spec = xpBarSpec(m.xpBefore, shown);
  const at = xpBarSpec(shown, shown); at.gainText = spec.gainText; at.gainShown = m.xpShown != null;
  return `<div class="wl-xp">${window.FX.F.xpBarHTML(at)}</div>`;
}
function dopaQueue(kind, play, extra){
  if(kind === 'rank') dopaResultsAt = 0; if(dopaQ.length >= 6) return false;
  const j = Object.assign({kind, play}, extra);
  if(kind === 'claim'){ dopaQ.unshift(j); const st = window.FX && FX.V && FX.V.dopaState ? FX.V.dopaState() : null;
    if(st && st.open && !st.plan.modal){ const cut = dopaCurJob; if(cut && DOPA_AGAIN.has(cut.kind)) dopaQ.splice(1, 0, cut); FX.V.dopaStop(); } }
  else dopaQ.push(j);
  dopaPump(); return true;
}
function dopaItemGot(ids, delay){
  const level = dopaFxLevel(), items = ids.filter(id=> ITEM_DEFS[id]).map(id=> ({icon: ITEM_DEFS[id].icon, name: ITEM_DEFS[id].name, color: ITEM_TINT[id]}));
  const tap = dopaTap && performance.now() - dopaTap.t < 4000 ? {x: dopaTap.x, y: dopaTap.y} : null;
  setTimeout(()=>{ if(level === 'none'){ try{ showToast(TX('toast.field-kit', {v1: items.map(it=> it.icon + ' ' + it.name).join(', ')}), 'ok'); }catch(e){} return; }
    if(dopaItems){ dopaItems.push(...items); return; }
    dopaItems = items.slice();
    if(!dopaQueue('item', ()=>{ const list = dopaItems; dopaItems = null; return FX.V.itemGet(list, {at: tap, level}); })) dopaItems = null; }, delay);
}
function loadErrands(){
  let e = null; try{ e = JSON.parse(localStorage.getItem(ERRANDS_KEY)||'null'); }catch(_){}
  e = e && typeof e === 'object' ? e : {};
  e.active = Array.isArray(e.active) ? e.active : []; e.offers = Array.isArray(e.offers) ? e.offers : []; e.done = e.done|0;
  const today = (typeof localDayKey === 'function') ? localDayKey() : new Date().toDateString();
  if(e.offerDay !== today){ e.offers = []; e.offerDay = today; }
  return e;
}
function errandProgress(x){ const st = loadLifetimeStats(); return Math.max(0, Math.min(x.goal, (st[x.counter]||0) - (x.base||0))); }
function claimableErrandCount(){ try{ return loadErrands().active.filter(x=> errandProgress(x) >= x.goal).length; }catch(_){ return 0; } }
function questsModalHTML(){
  const q = loadQuestState(), st = loadLifetimeStats();
  const resetIn = (ms)=>{ const h = Math.floor(ms/3600000), d = Math.floor(h/24); return d ? `${d}d ${h%24}h` : `${h}h ${Math.floor((ms%3600000)/60000)}m`; };
  const now = new Date(), nextMon = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (7 - ((now.getDay()+6)%7)));
  const rewardChips = r=> Object.entries(r).map(([k,v])=> `<span class="qn-rw" title="${escapeAttr((CURRENCY_META[k]||{label:k}).label)}">${(CURRENCY_META[k]||{}).glyph||''} ${v}</span>`).join('');
  let noteN = 0; const seenQ = questSeenSet();
  const dailyBoard = ()=>{
    const nx = nextNoticeMs();
    const notes = q.dailyList.slice().sort((a,b)=> a.slot - b.slot).map(x=>{
      const v = dailyNoticeProgress(q, x), done = v >= x.goal, got = q.claimedDaily.includes(x.id), rot = ((noteN++ * 37) % 5) - 2;
      const rw = QUEST_RANK_REWARD[x.rank] || QUEST_RANK_REWARD.C, shown = QUEST_SHOWN_RANKS.has(x.rank);
      const canSwap = !q.swapUsed && !done && !got;
      return `<div class="qn-note ${got?'is-claimed':done?'is-ready':''} ${shown ? 'rank-' + x.rank : ''}" style="--rot:${rot*0.7}deg" data-qid="${escapeAttr('d:' + x.id)}" ${done && !got ? `data-claim-kind="daily" data-claim-id="${x.id}" role="button" tabindex="0" aria-label="Claim reward"` : ''}>
        <span class="qn-pin" aria-hidden="true"></span>${got ? '' : questNewTag('d:' + x.id, seenQ)}
        ${shown ? `<span class="qn-rank qn-rank-${x.rank}" title="${escapeAttr(TX('ui.rw-rare-notice'))}">${x.rank}</span>` : ''}
        <div class="qn-ico" aria-hidden="true">${QUEST_ICON[x.counter] || '📜'}</div>
        <div class="qn-label">${escapeHtml(x.label)}</div>
        <div class="qn-prog"><span class="qn-bar"><span style="width:${Math.round(v/x.goal*100)}%"></span></span><b>${v}/${x.goal}</b></div>
        <div class="qn-note-rw">${rewardChips(Object.fromEntries(Object.entries(rw).filter(([k])=> k !== 'xp')))}<span class="qn-rw" title="Experience">⭐ ${rw.xp}</span></div>
        <div class="qn-foot">${got ? '<span class="qn-stamp" aria-label="Claimed">Claimed</span>' : done ? '<span class="qn-claimhint" aria-hidden="true">🎁 Claim</span>' : ''}
          ${canSwap ? `<button type="button" class="qn-swap" data-swap-id="${x.id}" title="Swap this notice for another, free once a day">🔄 Swap</button>` : ''}</div>
      </div>`; }).join('');
    return `<section class="qn-board qn-daily">
      <div class="qn-sign"><b>Daily</b><span>${nx != null ? `next notice in ${resetIn(nx)}` : `new notices in ${resetIn(msUntilLocalMidnight())}`}${q.swapUsed ? ' · swap used' : ' · 1 free swap'}</span></div>
      <div class="qn-notes">${notes}</div>
    </section>`;
  };
  const section = (kind, title, ms)=>{
    const counts = q[kind], claimed = kind==='daily' ? q.claimedDaily : q.claimedWeekly;
    const tiers = visibleQuestTiers(kind, q);
    const hidden = QUEST_TIERS[kind].length - tiers.length;
    return `<section class="qn-board qn-${kind}">
      <div class="qn-sign"><b>${title}</b><span>resets in ${resetIn(ms)}</span></div>
      ${tiers.map((t,ti)=> `<div class="qn-tier"><div class="qn-tier-k">Tier ${ti+1}</div>
        <div class="qn-notes">${t.quests.map(x=>{ const v = Math.min(x.goal, counts[x.counter]||0), done = v>=x.goal, got = claimed.includes(x.id); const rot = ((noteN++ * 37) % 5) - 2;
          return `<div class="qn-note ${got?'is-claimed':done?'is-ready':''}" style="--rot:${rot*0.7}deg" data-qid="${escapeAttr('w:' + x.id)}" ${done && !got ? `data-claim-kind="${kind}" data-claim-id="${x.id}" role="button" tabindex="0" aria-label="Claim reward"` : ''}>
            <span class="qn-pin" aria-hidden="true"></span>${got ? '' : questNewTag('w:' + x.id, seenQ)}
            <div class="qn-ico" aria-hidden="true">${QUEST_ICON[x.counter] || '📜'}</div>
            <div class="qn-label">${escapeHtml(x.label)}</div>
            <div class="qn-prog"><span class="qn-bar"><span style="width:${Math.round(v/x.goal*100)}%"></span></span><b>${v}/${x.goal}</b></div>
            <div class="qn-note-rw">${rewardChips(t.reward)}${kind === 'weekly' ? `<span class="qn-rw-each" title="${escapeAttr(TX('ui.econ3-each-tip'))}">${escapeHtml(TX('ui.econ3-each'))}</span>` : ''  }</div>
            ${got ? '<span class="qn-stamp" aria-label="Claimed">Claimed</span>' : done ? '<span class="qn-claimhint" aria-hidden="true">🎁 Claim</span>' : ''}
          </div>`; }).join('')}</div>
      </div>`).join('')}
      ${hidden>0 ? `<div class="qn-more">🔒 ${hidden} more tier${hidden===1?'':'s'} pinned underneath, revealed when this one is done</div>` : ''}
    </section>`;
  };
  return questsModalShellHTML(dailyBoard, section, nextMon, now);
}
function usePvpTicket(){ const t = loadPvpTickets(); if(t.count <= 0) return false; if(t.count >= PVP_TICKETS_PER_DAY) t.at = Date.now(); t.count--; savePvpTickets(t); bumpQuestCounter('pvpTickets', 1); return true; }
function msUntilLocalMidnight(){ const n = new Date(); const m = new Date(n.getFullYear(), n.getMonth(), n.getDate()+1); return m - n; }
function pvpOpponentPool(){ return {decks: pvpCandidates()}; }
function applyPaleDesertTexts(){
  if(typeof TX !== 'function') return;
  const m = CONQUEST_MAPS.find(x=> x.id === 'mpd'); if(!m) return;
  m.name = TX('map.mpd-name'); m.blurb = TX('map.mpd-blurb'); if(m.entry) m.entry.label = TX('map.mpd-entry');
  const T = {
    '18-A-1': [TX('map.mpd-1-name'), TX('map.mpd-1-flavor')], '18-A-2': [TX('map.mpd-2-name'), TX('map.mpd-2-flavor')],
    '18-A-3': [TX('map.mpd-3-name'), TX('map.mpd-3-flavor')], '18-A-4': [TX('map.mpd-4-name'), TX('map.mpd-4-flavor')],
    '18-A-5': [TX('map.mpd-5-name'), TX('map.mpd-5-flavor')], '18-A-6': [TX('map.mpd-6-name'), TX('map.mpd-6-flavor')],
    '18-A-7': [TX('map.mpd-7-name'), TX('map.mpd-7-flavor')], '18-A-8': [TX('map.mpd-8-name'), TX('map.mpd-8-flavor')],
    '18-A-9': [TX('map.mpd-9-name'), TX('map.mpd-9-flavor')]};
  m.nodes.forEach(n=>{ const t = T[n.key]; if(t){ n.name = t[0]; n.flavor = t[1]; } });
}
function stripRuntimeNodeFields(o){ if(o && typeof o === 'object') Object.keys(o).forEach(k=>{ if(k.charAt(0) === '_') delete o[k]; }); return o; }
function ambushShouldTrigger(map, node){
  if(!map || !node || ambushState().triggered || !loadTutorialDone()) return false;
  const am = ambushMap(); return !!am && am.id === map.id && skirmishCode(map.id, node.key) === AMBUSH_AT;
}
function runAmbush(map, nodeKey){
  const foe = ambushFoe(), hb = foe === 'hummingbirds', positions = mapNodePositions(map), i = map.nodes.findIndex(n=> n.key === nodeKey), at = positions[i] || {x:50, y:50};
  const pos = {x: Math.max(6, Math.min(94, at.x + 7)), y: Math.max(8, Math.min(92, at.y + 15))};
  const st = {triggered: Date.now(), foe, pos, deck: ambushDeck(foe), justPopped: true}; saveAmbushState(st);
  const panel = document.getElementById('conquestNodePanel'); if(panel) panel.hidden = true; document.body.classList.remove('cq-node-focus');
  const cv = document.getElementById('conquestCanvas'), pawn = cv && cv.querySelector('.map-pawn');
  const pop = showAmbushPop(hb); try{ SoundKit.ambushTone && SoundKit.ambushTone(); }catch(e){}
  const go = ()=>{ applyAmbushNode(); conquestSelectedNodeKey = 'ambush';
    setTimeout(()=>{ try{ if(!matchState) startConquestMatch(map.id, 'ambush'); if(!matchState) renderPlay();   } finally { if(pop.isConnected){ pop.classList.add('is-out'); setTimeout(()=> pop.remove(), 300); } } }, reducedMotion() ? 600 : 250); };
  if(!cv || !pawn || !hasGsap() || reducedMotion()){ setTimeout(go, reducedMotion() ? 900 : 1400); return; }
  const foeEl = document.createElement('div'); foeEl.className = 'map-pawn map-foe ' + (hb ? 'foe-humming' : 'foe-otter'); foeEl.setAttribute('aria-hidden', 'true');
  foeEl.innerHTML = `<span class="mp-body">${hb ? '🐦' : '🦦'}</span><span class="mp-shadow"></span>`;
  const fx = Math.max(4, Math.min(96, at.x + 22)), fy = Math.max(6, at.y - 18);
  foeEl.style.left = fx + '%'; foeEl.style.top = fy + '%'; cv.appendChild(foeEl);
  const body = foeEl.querySelector('.mp-body'), pBody = pawn.querySelector('.mp-body');
  try{ SoundKit.siegeTone && SoundKit.siegeTone(); }catch(e){}
  const tl = gsap.timeline({onComplete: go});
  tl.fromTo(foeEl, {scale:0}, {scale:1, duration:.3, ease:'back.out(2)'})
    .to(foeEl, {left: at.x + '%', top: at.y + '%', duration:.6, ease:'none'})
    .fromTo(body, {y:0}, {y:-12, duration:.1, yoyo:true, repeat:5, ease:'power1.out'}, '<')
    .add(()=>{ try{ SoundKit.thud ? SoundKit.thud() : (SoundKit.pawnStep && SoundKit.pawnStep()); }catch(e){} })
    .to(pawn, {left: pos.x + '%', top: pos.y + '%', duration:.55, ease:'power2.out'})
    .fromTo(pBody, {y:0, rotation:0}, {y:-14, rotation:-18, duration:.14, yoyo:true, repeat:3, ease:'power1.out'}, '<')
    .to(pBody, {rotation:0, duration:.15})
    .to(body, {scale:1.25, duration:.18, yoyo:true, repeat:1}, '+=0.05');
}
function mapsk3OwedOf(p){ const done = new Set(p.completed || []), mq = CONQUEST_MAPS.find(m=> m.id === 'mq'), mb = CONQUEST_MAPS.find(m=> m.id === 'mb'), out = [];
  if(!mq || !mb) return out; const ran = (m, key)=> done.has(conquestNodeId(m.id, key));
  if(ran(mq, mapRewardNodeKey(mq)) && !ran(mb, mapRewardNodeKey(mb))) out.push('pack3');
  if(mq.nodes.some(n=> ran(mq, n.key)) && !mb.nodes.some(n=> ran(mb, n.key))) out.push('egg');
  return out; }
function rankExplain(rank, m){
  const hq = m && m.players && m.players[1] && m.players[1].hq, pct = hq && hq.maxHp ? Math.round(Math.max(0, hq.hp)/hq.maxHp*100) : null;
  const mult = RANK_MULT[rank] != null ? ` Repeat rewards ×${RANK_MULT[rank]}.` : '';
  if(rank === 'SSS') return `No damage taken, and none of your units fell.${mult}`;
  if(rank === 'SS') return `No damage taken.${mult}`;
  if(rank === 'FFF') return 'Lost; their bramble took 1 damage or less (Armour included).';
  if(rank === 'FF') return 'Lost; their bramble took 2 damage or less (Armour included).';
  if(rank === 'F') return 'Lost.';
  return pct != null ? `Won with ${pct}% of your bramble's Health left.${mult}` : `Graded on your bramble's Health left.${mult}`;
}
function conquestDeckNeed(node){ const r = node && node.revealDeck; return (r && r !== 'win' && rankAtLeast(r, 'B')) ? r : 'B'; }
function cnpRewardStripHTML(mapId, node, done, rank){
  const defs = getCardDefs();
  const isTutNode = !!(node && node.kind === 'tutorial');
  const ids = isTutNode ? (()=>{ try{ return node.stage === 2 ? tutorialRewards2(loadFactionChoice() || 'both', loadTutorialDone() ? undefined : 'peek'  ) : tutorialRewardIds(); }catch(e){ return []; } })() : nodeFirstClearCardIds(mapId, node.key);
  const tier = nodeRewardTier(node);
  const pay = tier ? tier.first : {gold:0, dust:0};
  const tokenChips = ((node && node.rewardTokens) || []).map(t=>{ const T = REWARD_TOKENS[t]; if(!T) return '';
    const lbl = _t(T.label), line = t === 'energyCapsule' ? TX('results.eb-capsule-tip', {n: ENERGY_CAPSULE_AMOUNT}) : t === 'raidTicket' ? TX('results.eb-ticket-tip') : T.item ? '' : TX('ui.rw4-tip-card-token'), tip = lbl + (line ? '|' + line : '');
    return T.item ? `<span class="cnp-rw-item ${done?'is-got':''}" role="img" tabindex="0" data-zoom-tip="${escapeAttr(tip)}" aria-label="${escapeAttr(lbl + (line ? ': ' + line : ''))}"><span class="res3-gv">${T.icon}</span>${done ? res3GotMark() : ''}</span>`
      : `<span class="cnp-rw-card cnp-rw-token ${done?'is-got':''}" role="img" tabindex="0" data-zoom-tip="${escapeAttr(tip)}" aria-label="${escapeAttr(lbl)}"><span class="cnp-rw-back">${T.icon}</span>${done ? res3GotMark() : ''}</span>`; }).join('');
  const nid0 = conquestNodeId(mapId, node.key), gotOf = id=> !!done && (isTutNode || cardRewardIsGot(nid0, id));
  const cards = ids.map(id=>{ const got = gotOf(id), needR = (got || isTutNode) ? null : cardRewardRankFor(mapId, node, id);
    const rankMark = needR ? `<span class="rank-hex rank-${needR} cnp-rw-rank" aria-hidden="true"><i></i><b>${needR}</b></span>` : '';
    const chal = !isTutNode && cardRewardIsChallenge(mapId, node, id), chalCls = chal ? ' is-challenge' : '';
    const chalMark = chal ? `<span class="cnp-rw-chal" aria-hidden="true">${escapeHtml(TX('ui.rw2-challenge'))}</span>` : '';
    const needLbl = (chal ? ', ' + TX('ui.rw2-challenge-card') : '') + (needR ? ', ' + TX('ui.rw-needs-rank', {rank: needR}) : '');
    const mysteryTip = TX('ui.ui25-mystery-title') + '|' + (needR ? TX('ui.ui25-mystery-rank') : TX('ui.ui25-mystery-first'));
    return isCardHiddenForPlayer(defs[id])
    ? `<span class="cnp-rw-card is-mystery ${got?'is-got':''}${chalCls}" role="img" tabindex="0" data-zoom-tip="${escapeAttr(mysteryTip)}" aria-label="${escapeAttr(TX('ui.ui25-mystery-title') + needLbl + '. ' + mysteryTip.split('|')[1])}"><span class="cnp-rw-back bw-back bk-unit">❓</span>${rankMark}${chalMark}${got ? res3GotMark() : ''}</span>`
    : `<span class="cnp-rw-card ${got?'is-got':''}${chalCls}" role="img" tabindex="0" data-zoom="${escapeAttr(id)}" aria-label="${escapeAttr(defs[id].name + (got ? ', already yours' : needLbl))}">${cardTileHTML(defs[id], {inPlay:true, size:'compact'  })}${rankMark}${chalMark}${got ? res3GotMark() : ''}</span>`; }).join('');
  const cur = [];
  if(pay.gold > 0) cur.push(`<span class="cnp-rw-cur ${done?'is-got':''}" tabindex="0" aria-label="${pay.gold} Maple Leaves" data-zoom-tip="${escapeAttr(TX('ui.rw4-tip-leaves-t') + '|' + TX('ui.rw4-tip-leaves', {n: pay.gold}))}"><span class="res3-gv">${mapleLeafIconHTML()} ${pay.gold}</span>${done ? res3GotMark() : ''}</span>`);
  if(pay.dust > 0) cur.push(`<span class="cnp-rw-cur ${done?'is-got':''}" tabindex="0" aria-label="${pay.dust} Magic Dust" data-zoom-tip="${escapeAttr(TX('ui.rw4-tip-dust-t') + '|' + TX('ui.rw4-tip-dust', {n: pay.dust}))}"><span class="res3-gv">✨ ${pay.dust}</span>${done ? res3GotMark() : ''}</span>`);
  if(tier && tier.dungeonPay && tier.repeat.blossoms > 0){ const bl = TX('ui.econ1-dungeon-every', {n: tier.repeat.blossoms}); cur.push(`<span class="cnp-rw-cur cnp-rw-blossoms" tabindex="0" aria-label="${escapeAttr(bl)}" data-zoom-tip="${escapeAttr(TX('ui.econ1-blossoms') + '|' + bl)}"><span class="res3-gv">${CURRENCY_META.blossoms.glyph} ${tier.repeat.blossoms}</span></span>`); }
  if(node.chest) cur.push(`<span class="cnp-rw-cur" tabindex="0" role="img" aria-label="${escapeAttr(TX('ui.ar3-chest'))}">🧰</span>`);
  { const gl = dungeonGoldLeavesPreview(mapId, node); if(gl) cur.push(`<span class="cnp-rw-cur cnp-rw-gems" aria-label="${escapeAttr(gl.label)}" data-zoom-tip="${escapeAttr('Gold Leaves|' + gl.label)}" tabindex="0">🍂 ${gl.n}</span>`); }
  const rankHTML = rank ? `<span class="rank-hex rank-${rank}" aria-label="Best rank ${rank}"><i aria-hidden="true"></i><b>${rank}</b></span>` : '';
  const packChips = nodeFirstClearPacks(mapId, node).map(rewardPackInfo).filter(Boolean).map(pi=> `<span class="cnp-rw-card cnp-rw-pack is-bare ${done?'is-got':''}" role="img" tabindex="0" data-zoom-tip="${escapeAttr(pi.name + '|' + (pi.kind === 'faction' ? 'Faction rewards!' : pi.cards + ' cards'))}" aria-label="${escapeAttr(pi.name + (pi.kind === 'faction' ? ': Faction rewards!' : '') + (done ? ', already won' : ''))}">${rewardPackBoosterHTML(pi)}${done ? res3GotMark() : ''}</span>`).join('');
  const cardsAll = packChips + cards + tokenChips;
  if(!cardsAll && !cur.length && !rankHTML) return '';
  const blocks = (cur.length ? 1 : 0) + (cardsAll ? 1 : 0) + (rankHTML ? 1 : 0);
  setTimeout(fitFirstClearLabels, 0); requestAnimationFrame(()=> fitFirstClearLabels());
  return `<div class="cnp-rw ${done?'is-done':''}" style="--rw-cols:${Math.max(1, blocks)}" aria-label="${done ? 'First clear rewards, already won' : 'First clear rewards'}"><span class="cnp-rw-label"><span class="cnp-rw-word">First Clear</span>${done ? ' <i class="cnp-rw-ok" aria-hidden="true">✓</i>' : ''}</span>${cur.length ? `<div class="cnp-rw-curs">${cur.join('')}</div>` : ''}${cardsAll ? `<div class="cnp-rw-items">${cardsAll}</div>` : ''}${rankHTML}</div>`;
}
function proMapEntries(){ return (PRO_SKIRMISHES && PRO_SKIRMISHES.maps) || {}; }
function refPlayPrefs(){ let o = null; try{ o = JSON.parse(localStorage.getItem(REF_PLAY_KEY) || 'null'); }catch(e){} o = o || {}; const set = o.v === 2 ? o.set : null; return {on: !!o.on, set: refSetIds().includes(set) ? set : refDefaultSet()}; }
function refPlayActive(){ return !!adminModeEnabled && refPlayPrefs().on; }
function xrefVsFor(entId){ const list = proEntriesOf(proMapEntries()[entId]); let v = null; try{ v = (JSON.parse(localStorage.getItem(XREF_VS_KEY) || '{}') || {})[entId]; }catch(e){}
  return list.some(e=> e.id === v) ? v : ((list[0] || {}).id || null); }
function adminUnclearMap(mapId){
  if(!adminModeEnabled) return; const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!map) return;
  const ids = new Set(map.nodes.filter(n=> n.kind !== 'tutorial').map(n=> conquestNodeId(mapId, n.key)));
  const p = loadConquestProgress(); const before = p.completed.length;
  p.completed = p.completed.filter(id=> !ids.has(id)); ids.forEach(id=>{ delete p.ranks[id]; }); saveConquestProgress(p);
  try{ const c = cardRewardsClaimed(); ids.forEach(id=> c.delete(id)); localStorage.setItem(CARD_REWARD_CLAIMED_KEY, JSON.stringify([...c])); }catch(e){}
  showToast(`↩ ${before - p.completed.length} fight${before - p.completed.length === 1 ? '' : 's'} on ${map.name} set back to not cleared.`, 'ok');
}
function canRaiseDungeonKeyCap(){
  const next = dungeonKeyCapNext(); if(!next) return {ok:false, why:'max'};
  if((myCurrencies.gold||0) < next.cost.gold || (myCurrencies.dust||0) < next.cost.dust) return {ok:false, why:'cost', next};
  if(!adminModeEnabled && next.strange && ownedCount('strange-materia') < next.strange) return {ok:false, why:'strange', next};
  return {ok:true, next};
}
function raiseDungeonKeyCap(){
  const c = canRaiseDungeonKeyCap(); if(!c.ok) return false;
  myCurrencies.gold -= c.next.cost.gold; myCurrencies.dust -= c.next.cost.dust; try{ saveCurrencies(); }catch(e){}
  if(c.next.strange && !adminModeEnabled) try{ spendCopies('strange-materia', c.next.strange); }catch(e){}
  try{ localStorage.setItem(DUNGEON_KEY_CAP_KEY, String(c.next.cap)); }catch(e){}
  try{ logTxn({action:'dungeonKeyCap', source:'Forge', before: c.next.cap - 1, after: c.next.cap}); }catch(e){}
  try{ livePushProgress(true); }catch(e){}
  return c.next;
}
function loadDungeonTickets(){
  let s = null; try{ s = JSON.parse(localStorage.getItem(DUNGEON_TICKETS_KEY) || 'null'); }catch(e){}
  const day = dungeonDayIndex(), wk = dungeonWeekIndex();
  if(!s || typeof s.n !== 'number'){ s = {n: dungeonKeyCap(), day, week: wk, best: {}}; saveDungeonTickets(s); return s; }
  let ch = false;
  if(s.runs && typeof s.runs === 'object'){ s.n += Object.keys(s.runs).length; delete s.runs; ch = true; }
  if(!s.best || typeof s.best !== 'object'){ s.best = {}; ch = true; }
  if(s.day < day){ s.n = Math.max(s.n, dungeonKeyCap()); s.day = day; ch = true; }
  if(s.week < wk){ s.n = Math.min(dungeonKeyCap() + 1, s.n + 1); s.week = wk; ch = true; }
  if(ch) saveDungeonTickets(s);
  return s;
}
function dungeonNoKeys(btn){ try{ denyShake(btn); }catch(e){} try{ SoundKit.deny && SoundKit.deny(); }catch(e){} showToast('🗝️ ' + dungeonNoKeysText(), 'warn'); }
function gdLocalTake(key){ try{ const o = gdLocalCodes(); o[key] = Date.now() + 30 * 60000; localStorage.setItem(GD_LOCAL_CODES_KEY, JSON.stringify(o)); }catch(e){} }
function gdResumeRun(snap){
  const g = snap.gd; if(!CoopM || GD.s || !g || !g.start || !CoopM.DUNGEONS[g.typeId]){ clearResumeSnapshot(); return false; }
  gdDefs();
  if(g.start.defsHash !== GD.defsHash){
    clearResumeSnapshot(); if(g.energyPaid > 0){ GD.energyPaid = g.energyPaid; GD.startSeed = g.start.seed >>> 0; gdEnergyBack(true); } showToast(TX('ui.rp1-run-stale'), 'warn'); return false; }
  GD.typeId = g.typeId; gdBegin('solo', g.code, true, {restore: true}); Object.assign(GD, {energyPaid: g.energyPaid | 0, startSeed: g.start.seed >>> 0});
  GD.s.restore(g.start, g.log); if(!matchState || !matchState.coop){ clearResumeSnapshot(); gdClose(true); return false; }
  matchState.matchUid = snap.matchUid; showToast(TX('toast.picking-up-your-unfinished-match-where', {n: snap.round})  ); return true;
}
function dungeon1Advance(m){
  const T = m && m.coop && m.coop.T; if(!T || !CoopM.hasNextPart(T)) return null;
  const adv = CoopM.advancePart(T); if(!adv) return null;
  m.raidRoundCap = T.cap; m.coopRoundOffset = T.partStart - 1; m.raidLastTurnShown = false; m._u3TurnSeen = null;
  m.opponentName = gdFloorName(T.floorIdx, T.typeId); try{ T.players[2].character.name = m.opponentName; }catch(e){}
  m.deckTotals = Object.assign({}, m.deckTotals, {2: T.players[2].deck.length + T.players[2].hand.length});
  T.dgStart = T.players[2].hq.maxHp;
  if(m.displayHqHp) m.displayHqHp.B = T.players[2].hq.hp;
  return adv;
}
function gdApply(act, T, S){
  const m = matchState;
  if(!m || !m.coop || m.coop.T !== T) return CoopM.applyHeadless(T, act);
  if(act.kind === 'round') return gdRoundOnPage(m);
  const mine = act.seat === m.coop.seat, events = [];
  try{ const st = S && S.room && S.room.seats[act.seat]; if(st && st.cpu && act.kind !== 'round') (GD.cpuLog = GD.cpuLog || []).push({seat: act.seat, kind: act.kind, round: T.round, ms: Math.round(performance.now() - (GD.turnAt || 0))}); }catch(e){}
  const res = CoopM.applyAct(T, act, events);
  if(!res.ok) return res;
  try{
    if(act.kind === 'play'){
      if(mine && res.uid != null && m.coop.origins[act.uid]){ pendingEntranceOrigins.set(String(res.uid), m.coop.origins[act.uid]); delete m.coop.origins[act.uid]; }
      if(mine && res.uid != null) try{ carryCardLook(m, act.uid, res.uid, res.defId); }catch(e){}
      fightSafe(()=> SoundKit.play());
    }
    events.forEach(ev=> fightSafe(()=>{ pushLog(ev); renderVfxForEvent(ev); }, 'coop event ' + ev.type));
    fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHand, 'renderHand'); fightSafe(renderHUD, 'renderHUD'); fightSafe(updateControlsDisabled);
    if(act.kind === 'play' && !mine && res.uid != null) fightSafe(()=> allyPlayFx(res.uid, {row: act.row || 0, mode: 'coop', name: gdSeatName(act.seat), defId: res.defId}), 'allyPlayFx');
    if(act.kind === 'play' && mine && res.uid != null) setTimeout(()=>{ fightSafe(()=> maybeEmote(res.uid, 'summon')); }, 400);
  }catch(e){ try{ console.error('[coop] apply look', e); }catch(_){} }
  gdRenderCoopBar();
  return res;
}
function gdPayMult(cleared, allHuman){
  const left = gdFullPaysLeft(), mult = (left > 0 ? 1 : GD_REPEAT_PAY_MULT) * (allHuman ? GD_DUO_PAY_MULT : 1);
  if(cleared && left > 0) try{ localStorage.setItem(GD_PAY_DAY_KEY, JSON.stringify({day: localDayKey(), n: GD_FULL_PAY_PER_DAY - left + 1})); }catch(e){}
  return mult;
}
function gdFriendsHTML(){
  let list = []; try{ list = socialBuckets().friends; }catch(e){}
  if(!list.length) return `<p class="gd-note">✉️ ${escapeHtml(TX('ui.ar3-no-friends'))}</p>`;
  return `<div class="gd-friends"><b>✉️ ${escapeHtml(TX('ui.ar3-invite'))}</b>${list.slice(0, 12).map(f=> `<span class="gd-friend">${Social.online.has(f.other.id) ? '🟢' : '⚪'} ${escapeHtml(f.other.display_name || 'Player')} <button type="button" class="btn small" data-gd-act="invite" data-id="${escapeAttr(f.other.id)}" data-name="${escapeAttr(f.other.display_name || 'Player')}">${escapeHtml(TX('ui.ar3-invite-btn'))}</button></span>`).join('')}</div>`;
}
function gdEndHTML(){
  const e = GD.endInfo || {}, cleared = e.cleared || 0, total = e.total || gdPartCount(GD.typeId), all = e.how === 'cleared';
  const sum = GD.paid.reduce((a, r)=> ({gold: a.gold + (r.gold || 0), dust: a.dust + (r.dust || 0)}), {gold: 0, dust: 0});
  const ranks = GD.paid.filter(p=> p.rank).map(p=> `<span class="rank-hex rw-mini rw-inline rank-${escapeAttr(p.rank)}" aria-label="${escapeAttr(TX('ui.coop2-rank-aria', {rank: p.rank}))}"><i></i><b>${escapeHtml(p.rank)}</b></span>`).join('');
  const cards = GD.paid.filter(p=> p.card).map(p=> `<p class="gd-note">🃏 ${escapeHtml(TX('ui.coop2-card-drop', {name: gdNameOf(gdDefOf(p.card))}))}</p>`).join('');
  return gdHeadHTML(`👥 ${escapeHtml(gdThemedName(GD.typeId))}`, gdKindLine()) + `<div class="gd-panel ${all ? 'is-won' : 'is-lost'}" role="status"><h3>${all ? '👑' : '🌊'} ${escapeHtml(all ? TX('ui.dungeon1-run-cleared', {name: gdThemedName(GD.typeId)}) : TX('ui.ar3-run-over'))}</h3>
    <p class="gd-panel-sub">${escapeHtml(TX('ui.ar3-floors-cleared', {n: cleared, total}))} ${ranks}</p>${dungeon1PayLineHTML(GD.paid[GD.paid.length - 1] || {})}
    ${sum.gold || sum.dust ? `<div class="gd-chest"><span>${escapeHtml(TX('ui.ar3-chests-total'))}</span><b>${CURRENCY_META.gold.glyph} ${sum.gold}</b><b>${CURRENCY_META.dust.glyph} ${sum.dust}</b></div>` : ''}${cards}
    <button type="button" class="btn primary" data-gd-act="close">${escapeHtml(TX('ui.ui3-back-arena'))}</button></div>`; 
}
function towerCostNoteHTML(map, node){
  if(!node || !node.tower || node.virtual) return '';
  if(towerFloorCleared(node)) return `<p class="cnp-tower-cost is-free">${escapeHtml(TX('ui.tower-cost-free'))}</p>`;
  return `<p class="cnp-tower-cost">${escapeHtml(TX('ui.tower-cost-refund', {n: nodeEnergyCost(map, node) || 1}))}</p>`;
}
function cardRewardIsGot(nid, id){ return cardRewardsClaimed().has(nid) || cardRewardGotIds(nid).includes(id); }
function swapOutAllowed(outId, newId, chosen){
  const defs = getCardDefs(), o = defs[outId], d = defs[newId]; if(!o || !d || outId === newId || o.isLeader || o.hero) return false;
  if(swapRarityIndex(o.rarity) > swapRarityIndex(d.rarity)) return false;
  { const after = Object.assign({}, myDeckCounts); after[outId] = (after[outId]||0) - 1; if(deckRankBlockFor(after, newId, defs, deckLeaderIds())) return false; }
  if((myDeckCounts[newId]||0) >= deckCopyLimit(newId, defs)) return false;
  return !!chosen || starterDeckCardIds().has(outId) || (o.attack||0) + (o.health||0) <= 3 || o.rarity === 'starter' || o.rarity === 'basic' || !!o.tutorial;
}
function mapBossMarkSeen(seen, id){ try{ seen[id] = 1; localStorage.setItem(MAP_BOSS_SEEN_KEY, JSON.stringify(seen)); }catch(e){} }
function renderConquestSubTab(body){
  if(body && !body.isConnected) return;
  try{ uxgMapHint(); }catch(_){}
  healTutorial2Flag(); rel2TellMurgle();
  try{ if(!matchState) resumeLastMap(); }catch(e){} rel2FirstMapHint();
  if(!loadTutorial2Done() && !(typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit) && conquestSelectedMap !== 'mtut') conquestSelectedMap = 'mtut';
  { const hid = CONQUEST_MAPS.find(m=> m.id === conquestSelectedMap); if(hid && dungeonHiddenFromPlayer(hid)) conquestSelectedMap = hid.parent || 'm1';
    if(!hid && c13IsAdminMap(conquestSelectedMap)) conquestSelectedMap = 'm1'; }
  if(loadTutorial2Done() && !matchState) healMapProgress();
  setTimeout(maybeOfferDeckSwap, 600);
  setTimeout(fix8AutoCamp, 900);
  setTimeout(raidgateOpen, 1000);
  grantClearedBossLeaders();
  if(!matchState) document.body.classList.add('conquest-full');
  document.querySelectorAll('.cnp-rw-zoom').forEach(z=> z.remove());
  const progress = ensureTutorialMarkersComplete(loadConquestProgress());
  { try{ refreshHiddenSkirmishes(); }catch(e){} try{ applyJumperSkirmishes(); }catch(e){}
    const selMap = CONQUEST_MAPS.find(m=> m.id === conquestSelectedMap);
    const pops = selMap && isMapUnlocked(selMap, progress) ? HIDDEN_SKIRMISHES.filter(h=> h.map === selMap.id && hiddenJustRevealed(h.node.key) && selMap.nodes.some(n=> n.key === h.node.key)) : [];
    pops.forEach(h=> hiddenPopNow.add(h.node.key));
    if(pops.length){ setTimeout(()=> hiddenPopNow.clear(), 2600); markHiddenPopped(pops.map(h=> h.node.key)); pops.forEach((h, i)=> setTimeout(()=>{ try{ showToast(TX('toast.hidden-skirmish-found', {v1: h.node.icon, v2: h.node.name, v3: h.node.code}), 'ok'); SoundKit.nodeUnlock(); }catch(e){} }, 700 + i*600)); } }
  const wrapEl = document.getElementById('appWrap');
  if(wrapEl) wrapEl.classList.remove('wide-map');
  const prevMain = body.querySelector('.conquest-main');
  const keepScroll = prevMain ? prevMain.scrollTop : null, keepPage = window.scrollY;
  const sameMapRerender = !!(prevMain && prevMain.dataset.mapId && prevMain.dataset.mapId === conquestSelectedMap);
  const loadTok = ++conquestMapLoadToken, loadAlive = ()=> loadTok === conquestMapLoadToken;
  setTimeout(()=>{ const nm = body.querySelector('.conquest-main'); if(nm && keepScroll != null) nm.scrollTop = keepScroll; if(Math.abs(window.scrollY - keepPage) > 2) window.scrollTo(0, keepPage); }, 0);
  const worldOpen = worldRevealed();
  if(worldOpen && !loadDialogueFlags()['world_revealed_toast'] && !adminModeEnabled){ setDialogueFlag('world_revealed_toast', true); setTimeout(()=>{ try{ showToast(window.matchMedia && matchMedia('(max-width:899px)').matches ? TX('toast.the-world-opens-up-phone') : TX('toast.the-world-opens-up-every-map'), 'ok');   SoundKit.mapOpen(); }catch(e){} }, 600); }
  document.body.classList.toggle('world-hidden', !worldOpen);
  document.body.classList.toggle('cq-opening', !loadTutorial2Done() && conquestSelectedMap==='m1' && !adminModeEnabled);
  body.innerHTML = `
    <div class="conquest-layout ${worldOpen ? '' : 'world-hidden'} ${(!loadTutorial2Done() && (conquestSelectedMap==='m1' || conquestSelectedMap==='mtut')) ? 'is-opening' : ''}" id="conquestLayout">
      <div class="conquest-maps" id="conquestMapList"></div>
      <div class="conquest-main" id="conquestMain"></div>
    </div>
    <div class="conquest-tooltip" id="conquestTooltip" hidden></div>
    <button type="button" class="conquest-fight-fab" id="conquestFightFab" hidden>⚔️ Fight</button>`;
  const listEl = document.getElementById('conquestMapList');
  const firstLocked = mainConquestMaps().find(m=> !isMapUnlocked(m, progress));
  const selMain = (CONQUEST_MAPS.find(m=> m.id===conquestSelectedMap)||{}).sub ? CONQUEST_MAPS.find(m=> m.id===conquestSelectedMap).parent : conquestSelectedMap;
  listEl.innerHTML = mainConquestMaps().filter(m=> isMapUnlocked(m, progress)).map(map=>{
    const fightable = map.nodes.filter(n=> n.kind!=='raidboss' && n.kind!=='tutorial');
    const doneN = fightable.filter(n=> progress.completed.includes(conquestNodeId(map.id, n.key))).length;
    const cleared = doneN===fightable.length;
    const num = mapNumberOf(map.id), tip = cleared ? TX('ui.u3-map-chip-tip-cleared', {n: num, name: map.name}) : TX('ui.u3-map-chip-tip', {n: num, name: map.name, done: doneN, total: fightable.length});
    const tn = tierNum(num);
    return `<div class="conquest-map-item tier-${tn} ${map.id===selMain?'selected':''}${cleared ? ' is-cleared' : ''}" data-mapid="${map.id}" role="button" tabindex="0" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" style="${mapBandStyle(num)}">
      <div class="cmi-num" aria-hidden="true">${num == null ? '' : num}</div><div class="cmi-ico">${map.icon}</div>${cleared ? '<i class="cmi-tick" aria-hidden="true">✓</i>' : ''}
      <div class="cmi-body"><div class="cmi-name">${map.name}</div><div class="cmi-sub">${cleared ? '✓ Cleared' : `${doneN}/${fightable.length} cleared`}</div></div>
    </div>`;
  }).join('') + (firstLocked ? (()=>{ const num = mapNumberOf(firstLocked.id), tip = (()=>{ try{ return mapLockReason(firstLocked, progress); }catch(e){ return TX('ui.u3-map-chip-tip-locked', {n: num, name: firstLocked.name}); } })();
    return `<div class="conquest-map-item locked next-locked" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}"><div class="cmi-num" aria-hidden="true">${num == null ? '' : num}</div><div class="cmi-ico">🔒</div><div class="cmi-body"><div class="cmi-name">Next: ${escapeHtml(firstLocked.name)}</div><div class="cmi-sub">Locked</div></div></div>`; })() : '');
  listEl.insertAdjacentHTML('afterbegin', `<div class="conquest-map-item world-chip ${conquestWorldView?'selected':''}" id="conquestWorldChip" role="button" tabindex="0" title="See every map at once" aria-label="${escapeAttr(TX('ui.u3-map-chip-world'))}" style="--band:#4f9fe0; --band-mix:30%;"><div class="cmi-ico">🧭</div><div class="cmi-body"><div class="cmi-name">World</div><div class="cmi-sub">All maps</div></div></div>`);
  { const wc = document.getElementById('conquestWorldChip'); const go = ()=> openConquestWorld(body);
    wc.addEventListener('click', go); wc.addEventListener('keydown', e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); go(); } }); }
  if(conquestWorldView) listEl.querySelectorAll('.conquest-map-item.selected:not(.world-chip)').forEach(el=> el.classList.remove('selected'));
  if(window.__cqListScroll){ listEl.scrollTop = window.__cqListScroll.top; if(window.__cqListScroll.left) listEl.scrollLeft = window.__cqListScroll.left; } listEl.addEventListener('scroll', ()=>{ window.__cqListScroll = {top: listEl.scrollTop, left: listEl.scrollLeft}; }, {passive:true});
  try{ u3FitMapStrip(); u3WireChipPeek(listEl); requestAnimationFrame(u3FitMapStrip); }catch(e){}
  listEl.querySelectorAll('[data-mapid]').forEach(el=>{
    const go = ()=>{ if(conquestWorldView){ conquestWorldView = false; conquestSelectedMap = el.getAttribute('data-mapid'); conquestSelectedNodeKey = null; renderConquestSubTab(body); return; } conquestPanTo(el.getAttribute('data-mapid'), body, progress); };
    el.addEventListener('click', go);
    el.addEventListener('keydown', e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); go(); } });
  });
  const mainEl = document.getElementById('conquestMain');
  const map = CONQUEST_MAPS.find(m=>m.id===conquestSelectedMap) || CONQUEST_MAPS[0];
  const layoutEl = document.getElementById('conquestLayout');
  if(layoutEl) layoutEl.className = mapStageClass(map.id);
  if(conquestWorldView){ document.body.classList.remove('cq-trail-on'); if(layoutEl) layoutEl.className = 'conquest-layout is-world'; renderConquestWorld(mainEl, body, progress); return; }
  conquestParallaxMount(layoutEl, map);
  if(!isMapUnlocked(map, progress) && !(adminModeEnabled && map.endless) && !(adminModeEnabled && pl2ProNodeOn(map, conquestSelectedNodeKey))){
    const backTo = mainConquestMaps().filter(m=> isMapUnlocked(m, progress)).pop() || CONQUEST_MAPS[0];
    mainEl.innerHTML = `<div class="empty-hint pg-locked-map"><p>🔒 ${escapeHtml(mapLockReason(map, progress))}</p><button type="button" class="btn small" id="pgLockedBack">${escapeHtml(TX('ui.pg-lock-back', {map: backTo.name}))}</button></div>`;
    { const b = document.getElementById('pgLockedBack'); if(b) b.onclick = ()=>{ conquestSelectedMap = backTo.id; conquestSelectedNodeKey = null; renderConquestSubTab(body); }; }
    cqMapPillMount(mainEl, `🗺️ ${map.name}`);
    return;
  }
  const trailOn = mapTrailOn(map);
  let positions = trailOn ? mapTrailPositions(map, mapNodePositions(map)) : mapNodePositions(map);
  const visibleFlags = map.nodes.map((n,i)=> isNodeVisible(map, n, i, progress));
  const fogBoss = mapBossNode(map), isDone = n=> progress.completed.includes(conquestNodeId(map.id, n.key));
  const fogAvail = new Set(trailOn ? map.nodes.filter((n,i)=> visibleFlags[i] && !isDone(n) && n.kind !== 'tutorial' && !n.secret && !(n.chance > 0)).map(n=> n.key) : []);
  const fogged = map.nodes.map((n,i)=> trailOn && !visibleFlags[i] && !isDone(n) && n !== fogBoss && !n.secret && !n.ambush && !(n.chance > 0) && n.kind !== 'tutorial' && !(Array.isArray(n.requires) && n.requires.some(k=> fogAvail.has(k))));
  const fogN = fogged.filter(Boolean).length;
  const gateNx = map.id === 'm1' && !loadTutorial2Done() ? null : mapGateNext(map), gateTo = gateNx && (!fogN || isMapUnlocked(gateNx, progress)) ? gateNx : null, gateFrom = gateTo ? Math.max(0, map.nodes.indexOf(mapEnderNodeOf(map.id))) : 0;
  if(gateTo) positions = positions.concat(mapGatePos(positions.concat(FEATURE_SPOTS.filter(x=> x.map === map.id).map(x=>{ const a = positions[map.nodes.findIndex(n=> n.key === spotAfter(x))]; return a && {x: a.x + 5, y: a.y - 27}; })).filter(Boolean), positions[gateFrom]));
  if(!conquestLayoutEdit && !map.endless && map.id !== 'mtut' && !(map.id === 'm1' && !loadTutorial2Done())) positions = mapCentred(positions, i=> !fogged[i] && !(trailOn && map.nodes[i] === fogBoss));
  if(!trailOn && !conquestLayoutEdit && !map.endless && innerWidth < 768) positions = mapSpread(positions, innerWidth - 36, Math.max(260, innerHeight - 340));
  const genDecor = generatedMapDecor(map, positions);
  const gateAt = gateTo ? positions.pop() : null, gateOpen = !!gateTo && isMapUnlocked(gateTo, progress);
  const gateFresh = gateOpen && !matchState && !reducedMotion() && fxLevel() !== 'none' && !loadDialogueFlags()['gate:' + gateTo.id] && !gateTo.nodes.some(n=> progress.completed.includes(conquestNodeId(gateTo.id, n.key))) && !(localStorage.getItem('bramblewood_maps_opened') || '').includes('"' + gateTo.id + '"');
  const nodeIndexByKey = {}; map.nodes.forEach((n,i)=>{ nodeIndexByKey[n.key]=i; });
  const edgeLines = [], trailGrads = [];
  const tutPhase = map.id === 'm1' && !loadTutorial2Done() && !conquestLayoutEdit;
  const tutIdx = map.nodes.findIndex(n=> n.key === 'tutorial2'), tutPos = tutIdx >= 0 ? positions[tutIdx] : null;
  const revealSet = (()=>{ try{ return new Set(JSON.parse(localStorage.getItem(MAP_REVEALED_KEY)||'[]')); }catch(e){ return new Set(); } })();
  if(!revealSet.size){ try{ const pr0 = progress; CONQUEST_MAPS.forEach(mm=>{ if(mm.id !== map.id && mm.nodes.some(nn=> pr0.completed.includes(conquestNodeId(mm.id, nn.key)))) revealSet.add(mm.id); }); }catch(e){} }
  const tutZoomOut = !tutPhase && !conquestLayoutEdit && !map.endless && !map.sub && !revealSet.has(map.id) && !revealSet.has('*') && !(typeof matchState !== 'undefined' && matchState && !matchState.over);
  if(tutZoomOut){ revealSet.add(map.id); try{ localStorage.setItem(MAP_REVEALED_KEY, JSON.stringify([...revealSet])); }catch(e){} }
  const zoomAt = tutPhase ? tutPos : (()=>{ const k = map.nodes.findIndex(nn=> nn.kind!=='tutorial' && !progress.completed.includes(conquestNodeId(map.id, nn.key))); return positions[k >= 0 ? k : 0] || tutPos; })();
  map.nodes.forEach((n,i)=>{
    if(tutPhase && n.kind!=='tutorial') return;
    if(n.kind==='tutorial' && n.stage===2 && !loadTutorialDone()) return;
    if(tutSideNodeHidden(map, n)) return;
    if(n.ambush) return;
    const reqs = Array.isArray(n.requires) ? n.requires : (i>0 ? [map.nodes[i-1].key] : []);
    reqs.forEach(reqKey=>{
      const j = nodeIndexByKey[reqKey];
      if(j===undefined || map.nodes[j].ambush) return;
      if(fogged[j] || fogged[i]) return;
      const A = positions[j], B = positions[i], geo = mapRoadGeom(map, positions, j, i), blocked = geo.blocked;
      let cls = nodeNeedsAllLinks(n) && reqs.length > 1 ? 'is-all' : '';
      const va = visibleFlags[j], vb = visibleFlags[i];
      let st = '';
      if(!va && !vb) cls += ' is-dark';
      else if(va !== vb){ const gid = `trl-${map.id}-${j}-${i}`, from = va ? A : B, to = va ? B : A;
        trailGrads.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}"><stop offset="0" class="trl-on"/><stop offset=".35" class="trl-on"/><stop offset="1" class="trl-off"/></linearGradient>`);
        st = ` style="stroke:url(#${gid})"`; cls += ' is-half'; }
      if(hiddenPopNow.has(n.key) || hiddenPopNow.has(map.nodes[j].key)) cls += ' trail-pop';
      cls = cls.trim();
      if(trailOn){ const my = ((A.y + B.y) / 2).toFixed(2); edgeLines.push(`<path ${cls ? `class="${cls}" ` : ''}${st} data-a="${map.nodes[j].key}" data-b="${n.key}" d="M ${A.x} ${A.y} C ${A.x} ${my}, ${B.x} ${my}, ${B.x} ${B.y}" />`); }
      else if(blocked){ const cx = geo.cx, cy = geo.cy;
        edgeLines.push(`<path class="${cls} is-curve"${st} data-a="${map.nodes[j].key}" data-b="${n.key}" d="M ${A.x} ${A.y} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${B.x} ${B.y}" />`); }
      else edgeLines.push(`<line ${cls ? `class="${cls}" ` : ''}${st} data-a="${map.nodes[j].key}" data-b="${n.key}" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" />`);
    });
  });
  if(gateTo){ const A = positions[gateFrom], my = ((A.y + gateAt.y) / 2).toFixed(2); edgeLines.push(`<path${gateOpen ? '' : ' class="is-dark"'} data-b="gate" d="M ${A.x} ${A.y} C ${A.x} ${my}, ${gateAt.x} ${my}, ${gateAt.x} ${gateAt.y}" />`); }
  mainEl.className = 'conquest-main' + (map.endless && map.axis === 'x' ? ' endless-x-main' : '') + (map.endless && map.axis !== 'x' ? ' endless-y-main' : '');
  mainEl.dataset.mapId = map.id;
  { const lay = mainEl.parentElement; if(lay){ lay.querySelectorAll(':scope > .season-veil').forEach(v=> v.remove()); lay.insertAdjacentHTML('beforeend', `<div class="season-veil season-${currentSeason()}" aria-hidden="true"></div>`); if(getComputedStyle(lay).position==='static') lay.style.position = 'relative'; } }
  const fogShown = map.nodes.map((n,i)=> ({n, i})).filter(o=> !fogged[o.i] && !isDone(o.n) && o.n.kind !== 'tutorial' && !o.n.secret && !(o.n.chance > 0) && o.n !== fogBoss);
  const fogEdge = fogN && fogShown.length ? Math.min(...map.nodes.map((n,i)=> !fogged[i] && n !== fogBoss && !n.secret && !(n.chance > 0) && n.kind !== 'tutorial' ? positions[i].y : 100)) - 8 : 0;
  const fogNext = fogShown.find(o=> visibleFlags[o.i]) || fogShown[0];
  if(conquestFogSeen[map.id] > fogN) conquestFogLift[map.id] = Date.now() + 900; conquestFogSeen[map.id] = fogN;
  const fogLift = (conquestFogLift[map.id] || 0) > Date.now();
  const fogHTML = fogEdge > 6 ? `<div class="map-fog${fogLift ? ' is-lifting' : ''}" id="mapFog" style="height:${fogEdge.toFixed(1)}%" aria-hidden="false"><span class="map-fog-tag">${escapeHtml(TX('ui.uiux1d2-fog', {name: fogNext ? fogNext.n.name : ''}))}</span></div>` : '';
  mainEl.innerHTML = `<button type="button" class="conquest-world-btn" id="conquestWorldBtn" aria-label="World map" title="World map — every map at once">🧭</button>${adminModeEnabled ? `<button type="button" class="conquest-admin-btn ${conquestAdminBarOpen ? 'is-on' : ''}" id="conquestAdminBtn" aria-pressed="${conquestAdminBarOpen}" title="Admin tools for this map">🚨</button>` : ''}${''  }<button type="button" class="conquest-home-btn" id="conquestHomeBtn" aria-label="${escapeAttr(TX('ui.back-to-home'))}" title="${escapeAttr(TX('ui.back-to-home'))}"><span class="tab-emoji" aria-hidden="true">🌰</span></button>${''  }<button type="button" class="conquest-fs-btn" id="conquestFsBtn" aria-label="${document.body.classList.contains('conquest-immersive') ? 'Exit full screen' : 'Full-screen map'}" title="${document.body.classList.contains('conquest-immersive') ? 'Exit full screen (Esc)' : 'Full-screen map'}">${document.body.classList.contains('conquest-immersive') ? '✕' : '⛶'}</button>${mapHeadlineHTML(map)  }
    ${adminModeEnabled && (conquestAdminBarOpen || conquestLayoutEdit || conquestLinkEdit) ? mapLayoutToolbarHTML(map) : ''}
    ${tutPhase || conquestLayoutEdit ? '' : mapBossHTML(map, progress, visibleFlags)  }
    <div class="conquest-map-canvas${trailOn ? ' trail-b1' : ''} ${conquestLayoutEdit&&adminModeEnabled?'layout-editing'+(mapLayoutGrid?' ml-grid':''):''} ${tutPhase || tutZoomOut ? 'tut-zoom' : ''} ${map.endless ? 'endless-map' + (map.axis === 'x' ? ' endless-x' : '') : ''}" id="conquestCanvas" style="${map.endless ? (map.axis === 'x' ? `width:${map.nodes.length * 96}px;` : `min-height:${map.nodes.length * 86}px; --endless-h:${map.nodes.length * 86}px;`) : ''}${conquestLayoutEdit&&adminModeEnabled&&mapLayoutGrid?`--grid-step:${mapLayoutGrid}%;`:''}${zoomAt && (tutPhase || tutZoomOut) ? `--tut-x:${zoomAt.x}%; --tut-y:${zoomAt.y}%;` : ''}">
      <svg class="map-trail-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${trailGrads.length ? `<defs>${trailGrads.join('')}</defs>` : ''}${edgeLines.join('')}</svg>
      ${mapDecorHTML(map.id)}
      ${tutPhase ? '' : mapSpotsHTML(map, positions, progress)}
      ${(map.id==='m1' && !loadTutorial2Done()) ? '' : `${map.id==='m1' ? mapWellHTML() : ''}${map.id==='m2' ? mapCaveHTML() : ''}${map.id==='mn' ? mapCampfireHTML() : ''}${map.id==='md' ? mapSkullHTML() : ''}${mapCuriositiesHTML(map)}`}${tutPhase ? '' : proMapNodesHTML(map, positions)}${tutPhase ? '' : `${freePackCourierHTML(map, positions)}${subMapEntrancesHTML(map, progress)}${subMapExitHTML(map, positions)}${wandererMapHTML(map, positions)}`}
      ${genDecor.map(d=> `<span class="map-decor map-decor-emoji ${d.cls}" style="left:${d.x.toFixed(1)}%; top:${d.y.toFixed(1)}%; font-size:${d.size}px;${d.rot?` transform:translate(-50%,-50%) rotate(${d.rot}deg);`:''}">${d.emoji}</span>`).join('')}
      ${map.nodes.map((node,i)=>{
        const id = conquestNodeId(map.id, node.key);
        const done = progress.completed.includes(id);
        const visible = visibleFlags[i];
        const pos = positions[i];
        const style = `left:${pos.x}%; top:${pos.y}%;`;
        if(fogged[i] || (trailOn && node === fogBoss)) return '';
        if(node.kind!=='tutorial' && tutPhase) return '';
        if(tutSideNodeHidden(map, node)) return '';
        if(node.kind==='tutorial'){
          const t2 = node.stage === 2, tDone = t2 ? loadTutorial2Done() : loadTutorialDone();
          if(t2 && !loadTutorialDone()) return '';
          return `<button type="button" data-lkey="${node.key}" aria-label="${escapeAttr(node.name + (tDone ? ', cleared' : ''))}" class="map-node kind-skirmish kind-base-skirmish kind-tutorial ${tDone?'done':'is-next'} ${node.key===conquestSelectedNodeKey?'selected':''}" style="${style}" data-nodekey="${node.key}" title="${escapeAttr(node.name)}">
            <span class="map-node-ico">${node.icon}</span><span class="map-node-code" aria-hidden="true">${skirmishCode(map.id, node.key)}</span></button>`;
        }
        if(false){
          return `<div class="map-node kind-tutorial done" style="${style}" title="${node.icon} ${node.name} — ${node.flavor||''}">
            <span class="map-node-ico">${node.icon}</span>
          </div>`;
        }
        if(!visible){
          const ambLock = ambushLocksNode(map, node);
          const gate = ambLock ? AMBUSH_AT : tutSideNodeGated(map, node) ? tutSideGateFightCode(node) : '', gateTxt = ambLock ? TX('ui.map-ambush-blocks') : gate ? `Defeat ${gate} to unlock this` : '';
          return `<div class="map-node map-node-hidden${ambLock ? ' is-ambush-locked' : ''}${node.secret ? ' is-secret' + (hiddenPopNow.has(node.key) ? ' secret-pop' : '') : ''}${gate ? ' is-gated' : ''}" data-lkey="${node.key}" role="img" aria-label="${escapeAttr(gateTxt || 'Locked skirmish')}" style="${style}" title="${escapeAttr(gateTxt || 'Locked — clear the previous skirmish on this trail first')}">
            <span class="map-node-ico map-node-ico-locked">${node.icon}</span><span class="map-node-lock">🔒</span>${gate ? `<span class="map-node-code" aria-hidden="true">${skirmishCode(map.id, node.key)}</span><span class="map-node-gate" aria-hidden="true">${escapeHtml(gateTxt)}</span>` : ''}
            ${trailOn ? `<span class="map-node-tag" aria-hidden="true">${escapeHtml(node.name || '')}</span>` : ''}
          </div>`;
        }
        return `<button type="button" data-lkey="${node.key}" aria-label="${escapeAttr(node.name+' — '+KIND_LABEL[node.kind]+(done?', cleared':''))}" class="map-node kind-${node.kind} kind-base-${baseKind(node.kind)} ${node.secret ? 'is-secret' + (hiddenPopNow.has(node.key) ? ' secret-pop' : '') : ''} ${node.ambush ? 'is-ambush is-floating foe-' + (node.faction === 'hummingbirds' ? 'humming' : 'otter') + (ambushState().justPopped ? ' ambush-pop' : '') : ''} ${node.jumper ? 'is-jumper jumper-' + (node.entrance || 'meteor') : ''} ${flairLairNode(map, node) ? 'is-lair-final' : ''} ${done?'done':''}${done && node.tower ? ' is-free-replay' : ''  } ${node.key===conquestSelectedNodeKey?'selected':''}" style="${style}" data-nodekey="${node.key}">
          ${mapStopFaceHTML(map, node, progress, done)  }${vis3NodeFrameHTML(node)  }${flairLairNode(map, node) ? flairLairNodeHTML()   : ''}${(()=>{ const sn = scaleNodeAt(map.id, node.key); if(!sn) return ''; const f = loadDialogueFlags(); if(f[scaleFlagKey(sn)]) return '<span class="map-node-scale is-found" title="You found the Dragon Scale here" aria-hidden="true">🐉</span>'; return scalesFound().length ? '<span class="map-node-scale" title="' + escapeAttr(TX('ui.rw-glint')) + '" aria-hidden="true"></span>' : ''; })()}${KIND_GLYPH[node.kind] ? `<span class="map-node-kind" title="${escapeAttr(KIND_LABEL[node.kind]||'')}" aria-hidden="true">${KIND_GLYPH[node.kind]}</span>` : ''}<span class="map-node-code" aria-hidden="true">${skirmishCode(map.id, node.key)}</span>${done && node.tower ? `<span class="map-node-free">${escapeHtml(TX('ui.tower-free-tag'))}</span>` : ''}${(()=>{   const br = done && !node.tower && progress.ranks && progress.ranks[conquestNodeId(map.id, node.key)]; return br ? `<span class="map-node-rankbg rank-${escapeAttr(br)}" title="${escapeAttr(br)}" aria-hidden="true"></span>` : ''; })()}
          ${trailOn ? `<span class="map-node-tag" aria-hidden="true">${escapeHtml(node.name || '')}</span>` : ''}
        </button>`;
      }).join('')}${gateTo ? mapGateHTML(gateTo, gateAt, gateOpen, gateFresh) : ''}
${fogHTML}
    </div>
    <div class="conquest-node-panel conquest-scrim" id="conquestNodePanel" hidden></div>`;
  if(map.endless && !sameMapRerender){
    setTimeout(()=>{ const cv = document.getElementById('conquestCanvas'); if(!cv || !loadAlive()) return; const next = (conquestSelectedNodeKey && map.nodes.find(n=> n.key === conquestSelectedNodeKey)) || map.nodes.find(n=> !progress.completed.includes(conquestNodeId(map.id, n.key))) || map.nodes[map.nodes.length-1];
      const el = cv.querySelector(`.map-node[data-lkey="${next.key}"]`), main = document.getElementById('conquestMain');
      if(el && main){ const er = el.getBoundingClientRect(), mr = main.getBoundingClientRect();
        if(er.top >= mr.top + 40 && er.bottom <= mr.bottom - 40 && er.left >= mr.left && er.right <= mr.right) return;
        if(map.axis === 'x'){ const left = el.offsetLeft - main.clientWidth / 2; main.scrollTo({left: Math.max(0, left), behavior: reducedMotion() ? 'auto' : 'smooth'}); return; }
        const top = el.offsetTop - main.clientHeight / 2; main.scrollTo({top: Math.max(0, top), behavior: reducedMotion() ? 'auto' : 'smooth'}); } }, 1200); }
  { const ast = ambushState(); if(ast.justPopped && map.id === (ambushMap()||{}).id){ delete ast.justPopped; saveAmbushState(ast); } }
  if(tutPhase) tutBgZoom(1.25, false); else if(!tutZoomOut) tutBgZoom(1, false, true);
  if(tutZoomOut){
    const cv = document.getElementById('conquestCanvas'); tutBgZoom(1.25, false);
    if(cv){ cv.querySelectorAll('.map-trail-svg, .map-spot, .map-decor').forEach(el=> el.classList.add('tut-reveal'));
      const nodes = [...cv.querySelectorAll('.map-node')].filter(el=> !(map.id === 'm1' && el.classList.contains('kind-tutorial')));
      const zx = zoomAt ? zoomAt.x : 50, zy = zoomAt ? zoomAt.y : 50, dist = el=> Math.hypot(parseFloat(el.style.left) - zx, parseFloat(el.style.top) - zy);
      nodes.sort((a, b)=> dist(a) - dist(b)).forEach((el, i)=>{ el.style.setProperty('--drop-i', i); el.classList.add('map-drop-wait'); });
      const begin = ()=>{ if(!loadAlive()) return; setTimeout(()=>{ if(!loadAlive()) return; cv.classList.add('tut-zoom-out'); cv.classList.remove('tut-zoom'); tutBgZoom(1, true); }, reducedMotion() ? 0 : 250);
        setTimeout(()=>{ nodes.forEach(el=>{ el.classList.remove('map-drop-wait'); el.classList.add('map-drop'); }); setTimeout(()=> nodes.forEach(el=> el.classList.remove('map-drop')), reducedMotion() ? 0 : 900 + nodes.length * 90); }, reducedMotion() ? 0 : 1500); };
      let tries = 0; const waitVeil = ()=>{ if(!loadAlive()) return; const lay = document.getElementById('conquestLayout'); if(lay && lay.querySelector(':scope > .map-veil') && tries++ < 40){ setTimeout(waitVeil, 120); return; } begin(); };
      setTimeout(waitVeil, 150); } }
  if(map.id === 'mtut' && !conquestLayoutEdit) tutMapOpenSlide(map, positions);
  const tooltipEl = document.getElementById('conquestTooltip');
  { const fb = document.getElementById('conquestFsBtn'); if(fb) fb.onclick = ()=> toggleConquestImmersive(body); }
  { const wb = document.getElementById('conquestWorldBtn'); if(wb) wb.onclick = ()=> openConquestWorld(body); }
  { const ab = document.getElementById('conquestAdminBtn'); if(ab) ab.onclick = ()=>{ conquestAdminBarOpen = !conquestAdminBarOpen; renderConquestSubTab(body); }; }
  { const hb = document.getElementById('conquestHomeBtn'); if(hb) hb.onclick = ()=>{ try{ SoundKit.woodKnock(); }catch(e){} exitConquestImmersive(); switchTab('home'); }; }
  mapGateWire(map, body, progress);
  placeConquestHud();
  if(conquestZoomIn){ mainEl.classList.add('world-zoom-in'); conquestZoomIn = false; }
  {
    const main = mainConquestMaps(), idx = main.indexOf(map), parentMap = map.sub ? CONQUEST_MAPS.find(m=> m.id===map.parent) : null;
    const prev = map.sub ? parentMap : main[idx-1], next = map.sub ? null : main[idx+1];
    const canvasEl = document.getElementById('conquestCanvas');
    const edgeNum = m=> m.sub ? '' : `<em class="we-n tier-${tierNum(mapNumberOf(m.id))}" aria-hidden="true">${mapNumberOf(m.id)}</em>`;
    const edge = (m, side)=>{ if(!m) return ''; const open = isMapUnlocked(m, progress), lbl = (map.sub ? 'Climb back out to ' : side==='left' ? 'Back to ' : 'On to ') + m.name + (open ? '' : ' (locked)');
      const editing = !!(conquestLayoutEdit || conquestLinkEdit);
      return `<button type="button" class="world-edge world-edge-${side} ${open?'':'is-locked'} ${editing?'is-editing':''}" ${open && !editing?`data-world-go="${m.id}"`:'disabled'} title="${escapeAttr(lbl)}" aria-label="${escapeAttr(lbl)}">${side==='left'?'<b aria-hidden="true">‹</b>':''}${edgeNum(m)}<span aria-hidden="true">${open?m.icon:'🔒'}</span>${side==='right'?'<b aria-hidden="true">›</b>':''}</button>`; };
    conquestKeyNav = {map, body, progress, prev, next};
    if(canvasEl){
      if(isMapUnlocked(main[21], progress)) canvasEl.insertAdjacentHTML('beforeend', edge(prev,'left') + edge(next,'right'));
      canvasEl.querySelectorAll('[data-world-go]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); if(map.sub) leaveSubMap(map, body); else conquestPanTo(b.dataset.worldGo, body, progress); }));
      let sx = null, sy = null, st = 0;
      canvasEl.addEventListener('pointerdown', e=>{ sx = null; if(conquestLayoutEdit || e.pointerType !== 'touch' || e.target.closest('button, [data-node], .map-node, .map-node-panel, a, input')) return; sx = e.clientX; sy = e.clientY; st = performance.now(); });
      ['pointercancel', 'pointerleave'].forEach(t=> canvasEl.addEventListener(t, ()=>{ sx = null; }));
      canvasEl.addEventListener('pointerup', e=>{
        if(sx==null) return; const dx = e.clientX - sx, dy = e.clientY - sy, dt = performance.now() - st; sx = null;
        if(dt < 600 && Math.abs(dx) > 90 && Math.abs(dy) < 50 && Math.abs(dx) > Math.abs(dy)*2.5){ const m = dx < 0 ? next : prev; if(m && isMapUnlocked(m, progress)){ if(map.sub) leaveSubMap(map, body); else conquestPanTo(m.id, body, progress); } }
      });
    }
    if(conquestPanDir){ mainEl.classList.add('world-in-' + conquestPanDir); conquestPanDir = null; }
    if(conquestPanAnim && mainEl.animate){
      const sx = conquestPanAnim.dir==='right' ? 18 : -18;
      mainEl.animate([{transform:`translateX(${sx}px)`, opacity:0}, {transform:'none', opacity:1}], {duration:conquestPanAnim.ms, easing:'ease-out'});
      conquestPanAnim = null;
    }
    const selChip = listEl.querySelector('.conquest-map-item.selected');
    if(selChip && listEl.scrollWidth > listEl.clientWidth) listEl.scrollTo({left: selChip.offsetLeft - (listEl.clientWidth - selChip.offsetWidth)/2, behavior:'smooth'});
  }
  { const cv = document.getElementById('conquestCanvas'); if(cv){ const n = cv.querySelectorAll('.map-node, .map-spot').length; cv.style.setProperty('--icon-scale', map.endless ? '1' : Math.pow(0.95, Math.max(0, n - 6)).toFixed(3)); } }
  startMapMovers(document.getElementById('conquestCanvas'), map, genDecor);
  try{ const cv = document.getElementById('conquestCanvas'); [1000, 2000].forEach(t=> setTimeout(()=>{ if(cv.isConnected){ cv.classList.add('spots-still'); spreadMapSpots(cv); mapLandmarksOffStops(cv); void cv.offsetWidth; cv.classList.remove('spots-still'); } }, t)); }catch(e){}
  try{ startMapAdornments(document.getElementById('conquestCanvas'), map); }catch(e){}
  try{ mountMapFx(document.getElementById('conquestCanvas'), map); }catch(e){}
  if(pendingSkirmishReopen && !matchState && adminModeEnabled){ const r = pendingSkirmishReopen; pendingSkirmishReopen = null; setTimeout(()=> openSkirmishEditor(r.mapId, r.key, r.draft), 60); }
  try{ placeMapPawn(document.getElementById('conquestCanvas'), map, positions, progress, visibleFlags); }catch(e){}
  try{ mountCaveDark(document.getElementById('conquestCanvas'), map); }catch(e){}
  try{ const lay = document.getElementById('conquestLayout'); if(lay) lay.classList.toggle('dark-cleared', !!((isDarkMap(map) || subMapIsDark(map)) && caveMapCleared(map))); }catch(e){}
  { let layer = null; try{ layer = mountMapShader(conquestShaderHost(), map.id); }catch(e){}
    const vh = conquestShaderHost();
    if(conquestVeiledMap !== map.id && vh && vh.getClientRects().length){
      conquestVeiledMap = map.id;
      let seen = []; try{ seen = JSON.parse(localStorage.getItem('bramblewood_maps_opened')||'[]'); }catch(e){}
      const firstEver = !seen.includes(map.id), firstThisSession = !mapVeilShownThisSession;
      if(firstEver){ seen.push(map.id); try{ localStorage.setItem('bramblewood_maps_opened', JSON.stringify(seen)); }catch(e){} }
      if(firstThisSession || firstEver){ mapVeilShownThisSession = true; try{ showMapVeil(vh, map, layer); }catch(e){} }
    } }
  if(map.id === 'm1' && loadTutorial2Done()){ try{ localStorage.setItem('bramblewood_tut_title_ok_v1', '1'); }catch(e){} }
  const tutTitleWait = map.id === 'mtut' && (!loadTutorial2Done() || (()=>{ try{ return localStorage.getItem('bramblewood_tut_title_ok_v1') !== '1'; }catch(e){ return false; } })());
  try{ if(!tutPhase && !conquestLayoutEdit && !tutTitleWait){ let seenT = []; try{ seenT = JSON.parse(sessionStorage.getItem('bw_fxg_map_titles') || '[]'); }catch(e){}
    if(!seenT.includes(map.id)){ mapTitleHoldUntil = Date.now() + ((document.querySelector('.map-veil') || tutZoomOut) ? 2100 : 300) + 700; mapTitleDue = fxAtLeast('med') && !reducedMotion(); } } }catch(e){}
  if(fogLift){ const cvf = document.getElementById('conquestCanvas'); if(cvf) cvf.classList.add('fog-lift'); }
  mainEl.classList.toggle('cq-trail', trailOn); document.body.classList.toggle('cq-trail-on', trailOn); cqMapPillMount(mainEl, `🗺️ ${map.name}`, isDailyDungeonMap(map) ? null : map);
  try{ mapDockMount(map, body, mainEl, trailOn, fogShown, visibleFlags); }catch(e){ console.error('[dock]', e); }
  try{ if(!tutPhase && !conquestLayoutEdit) mapBossWire(map, body, !sameMapRerender); }catch(e){}
  try{ if(mapTravel){ const t = mapTravel; mapTravel = null; if(t.to === map.id && !tutPhase && !conquestLayoutEdit) mapTravelPlay(t); } }catch(e){}
  try{ if(!tutPhase && !conquestLayoutEdit) mapsk3PayOwed(); }catch(e){}
  try{ if(!tutPhase && !conquestLayoutEdit) freePacksPayOwed(); }catch(e){}
  try{ if(armouryOpen() && pl1HeldPackCount() && !(typeof matchState !== 'undefined' && matchState)) releaseHeldPacks(); }catch(e){}
  const paid = matchState ? [] : mapPaidTake(map.id), paidCard = mapTitleDue === true;
  if(paid.length && !paidCard) showToast([map.name].concat(paid.map(x=> x.text)).join(' · '), 'ok');
  try{ if(!tutPhase && !conquestLayoutEdit && !tutTitleWait) fxHook('mapTitle', document.getElementById('conquestLayout'), {paid: paid.map(x=> x.html), id:map.id, name:map.name, icon:map.icon, biome:MAP_BIOME_OF[map.id] || MAP_BIOME_OF[map.parent], sub:isDailyDungeonMap(map) ? 'Daily dungeon' : map.sub ? 'Side map' : (mapNumberOf(map.id) != null ? 'Map ' + mapNumberOf(map.id) : ''), delay:(document.querySelector('.map-veil') || tutZoomOut) ? 2100 : 300}); }catch(e){}
  try{ if(!tutPhase && !conquestLayoutEdit && !tutTitleWait) storyGuideArrive(map); }catch(e){}
  try{ if(!tutPhase && !conquestLayoutEdit && !tutTitleWait && !map.sub) setTimeout(()=> vfxcTitle(mapNumberOf(map.id) | 0, 0), 300); }catch(e){}
  try{ const ak = BramblewoodShaders.MAP_KIND[map.id]; Ambience.play(ak == null ? 0 : ak, map.id, ambienceFx(map.id, {rain: worldRaining() && mapIsOutdoors(map.id)})); }catch(e){}
  fxHook('mapShown', conquestShaderHost(), map, document.getElementById('conquestCanvas'), progress);
  try{ if(window.BramblewoodWorld) BramblewoodWorld.arrive(map, conquestShaderHost(), document.getElementById('conquestCanvas')); }catch(e){}
  pl2MapViewed();
  try{ jumperArrivals(map, document.getElementById('conquestCanvas')); }catch(e){}
  if(adminModeEnabled) wireMapLayoutEditor(map, body);
  if(!tutPhase && !conquestLayoutEdit && map.id !== 'm1') pzCall('pzMapMount', map, mainEl.querySelector('#conquestCanvas'), body);
  mainEl.querySelectorAll('[data-spot]').forEach(b=> b.addEventListener('click', ()=>{ if(conquestLayoutEdit || conquestLinkEdit) return; if(fix3SpotAgain(b)) return; if(!mapTapGate(b, 1200)) return; if(mapTileBlocked(b, b.dataset.needs)) return; const sp = FEATURE_SPOTS.find(x=> x.key===b.dataset.spot); if(sp){ const first = !featureUnlocked(sp.key); fadeNewBang(b); b.classList.add('is-open'); let gifts = null; if(first && sp.gift) try{ gifts = sp.gift(); }catch(e){} activateSpot(sp, gifts); if(sp.vanish) setTimeout(()=> b.remove(), 600); } }));
  { const w = mainEl.querySelector('#mapWell'); if(w) w.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(w)) return; visitOldWell(w); }); }
  mainEl.querySelectorAll('[data-courier]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(b)) return;
pzCall('wayCourier', b.dataset.courier, map.id, b); }));
  mainEl.querySelectorAll('[data-curio]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(b)) return; visitCuriosity(b.dataset.curio, b); }));
  { const fit = ()=>{ const cv = mainEl.querySelector('#conquestCanvas'); if(!cv || !cv.offsetWidth) return; const r = cv.getBoundingClientRect(), k = r.width / cv.offsetWidth || 1, lo = (4 - r.left) / k, hi = (innerWidth - 4 - r.left) / k;
      const L = [...cv.querySelectorAll('.map-spot, .map-subcave')].map(b=>({n: b.querySelector('.map-spot-name, .msc-name'), c: b.offsetLeft, y: b.offsetTop})).filter(o=> o.n); L.forEach(o=>{ o.n.style.translate = ''; o.n.classList.remove('map-spot-name-wrap'); });
      const span = o=> [o.c - o.n.offsetWidth / 2, o.c + o.n.offsetWidth / 2];
      L.forEach(o=>{ const [a, b] = span(o); if(a < lo || b > hi || L.some(q=> q !== o && Math.abs(q.y - o.y) < 22 && span(q)[0] < b && span(q)[1] > a)) o.n.classList.add('map-spot-name-wrap'); });
      const rows = {}; L.forEach(o=>{ (rows[Math.round(o.y / 22)] = rows[Math.round(o.y / 22)] || []).push(o); });
      Object.values(rows).forEach(R=>{ R.sort((p, q)=> p.c - q.c); let x = lo; R.forEach(o=>{ o.x = Math.max(span(o)[0], x); x = o.x + o.n.offsetWidth + 3; }); x = hi;
        for(let i = R.length - 1; i >= 0; i--){ R[i].x = Math.min(R[i].x, x - R[i].n.offsetWidth); x = R[i].x - 3; }
        R.forEach(o=>{ o.n.style.translate = (o.x - span(o)[0]) + 'px 0'; }); }); };
    requestAnimationFrame(fit); setTimeout(fit, 900); }
  { const c = mainEl.querySelector('#mapCave'); if(c) c.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(c)) return; visitSmallCave(c); }); }
  { const x = mainEl.querySelector('#mapSubExit'); if(x) x.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return;
      if(map.id === 'mtut'){ healTutorial2Flag(); if(!loadTutorialDone()) saveTutorialDone(); if(!loadTutorial2Done()) saveTutorial2Done(); }
      leaveSubMap(map, body); }); }
  { const w = mainEl.querySelector('#mapWanderer'); if(w) w.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(w)) return; visitWanderer(w); }); }
  mainEl.querySelectorAll('.map-node.is-ambush-locked').forEach(el=> el.addEventListener('click', ()=>{ if(conquestLayoutEdit || conquestLinkEdit) return; if(!mapTapGate(el, 900)) return; lockedTileTap(el, null); showToast(TX('toast.the-ambush-still-blocks-the-way'), 'warn'); }));
  mainEl.querySelectorAll('[data-submap]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; enterSubMap(b.dataset.submap, b, body); }));
  if(conquestSubZoom === 'grow'){ conquestSubZoom = null;
    const lay = document.getElementById('conquestLayout') || mainEl, lr = lay.getBoundingClientRect(), mr = mainEl.getBoundingClientRect();
    const ox = mr.left + mr.width/2 - lr.left, oy = mr.top + mr.height/2 - lr.top;
    if(lay.animate){ const zo = mapOnlyZoom(lay, SUBMAP_GROW_FROM, 1, ox, oy, 520, t=> 1 - Math.pow(1 - t, 3), false);
      mainEl.animate([{opacity:0}, {opacity:1, offset:.45}, {opacity:1}], {duration:520, easing:'ease-out'});
      zo.onfinish = zo.oncancel = ()=> document.documentElement.classList.remove('submap-zooming'); }
    else document.documentElement.classList.remove('submap-zooming');
  }
  if(conquestSubZoom && mainEl.animate){ const z = conquestSubZoom; conquestSubZoom = null;
    mainEl.animate(z==='in' ? [{transform:'scale(.55)', opacity:0, filter:'brightness(0)'}, {transform:'scale(1.04)', opacity:1, filter:'brightness(.8)', offset:.7}, {transform:'none', opacity:1, filter:'none'}]
                            : [{transform:'scale(1.5)', opacity:0}, {transform:'none', opacity:1}], {duration: z==='in' ? 520 : 300, easing:'cubic-bezier(.2,.8,.3,1)'}); }
  function nodeTooltipHTML(node){
    const defs = getCardDefs();
    const squad = Object.entries((node.kind === 'tutorial' ? tutorialSummaryNode(node) : node).deck||{}).map(([id,n])=>{ const d=defs[id]; return d?`${d.icon} ${d.name} ×${n}`:null; }).filter(Boolean).join(', ');
    const towerFree = towerFloorCleared(node, progress), energyCost = towerFree || node.kind === 'tutorial' ? 0 : fightEnergyCost(map, node);
    return `<div class="ctt-title"><span class="sk-code">${skirmishCode(map.id, node.key)}</span> ${node.icon} ${node.name}</div>
      <div class="ctt-kind">${KIND_LABEL[node.kind]} · ${castleLineText(node.kind === 'tutorial' ? tutorialSummaryNode(node) : node)}${energyCost?` · ${energyCost}⚡`:''}${towerFree ? ` · ${escapeHtml(TX('ui.tower-free-tag'))}` : ''}</div>
      ${node.flavor?`<div class="ctt-flavor">${node.flavor}</div>`:''}
      <div class="ctt-squad">${squad}</div>`;
  }
  function positionTooltip(nodeEl){
    const nodeRect = nodeEl.getBoundingClientRect();
    tooltipEl.style.left = (nodeRect.left + nodeRect.width/2) + 'px';
    tooltipEl.style.top = Math.max(70, nodeRect.top) + 'px';
  }
  mainEl.querySelectorAll('.map-node[data-nodekey]').forEach(el=>{
    const node = map.nodes.find(n=>n.key===el.getAttribute('data-nodekey'));
    if(!node) return;
    el.addEventListener('mouseenter', ()=>{ if(conquestLayoutEdit && adminModeEnabled) return; tooltipEl.innerHTML = nodeTooltipHTML(node); tooltipEl.hidden = false; positionTooltip(el); });
    el.addEventListener('mouseleave', ()=>{ tooltipEl.hidden = true; });
    el.addEventListener('click', ()=>{
      if(conquestLayoutEdit && adminModeEnabled) return;
      if(conquestSelectedNodeKey === node.key && !mapUsesSheet(map, node)){ startConquestMatch(map.id, node.key, {stage:true}); return; }
      conquestDetailsKey = null; conquestSelectedNodeKey = node.key; rememberLastMap(map.id, node.key, true);   prefetchFightTicket('conquest', map.id + ':' + node.key); renderConquestSubTab(body);
      if(mapUsesSheet(map, node)){ if(!mapTrailOn(map)) openMapSheet(map, node, body); return; }
      if(innerWidth <= 820 || (map.endless && map.axis !== 'x')) setTimeout(()=> requestAnimationFrame(()=>{ const main = document.querySelector('.conquest-main'), sel = document.querySelector('.map-node.selected'), panel = document.querySelector('.conquest-main > .conquest-node-panel');
        if(!main || !sel || !panel) return; const nr = sel.getBoundingClientRect(), pr = panel.getBoundingClientRect();
        if(nr.bottom > pr.top - 12) main.scrollBy({top: nr.bottom - (pr.top - 24), behavior: reducedMotion() ? 'auto' : 'smooth'}); }), 20);
    });
  });
  const selectedNode = conquestSelectedNodeKey ? (map.nodes.find(n=>n.key===conquestSelectedNodeKey) || pl2ProNodeOn(map, conquestSelectedNodeKey)) : null;
  const panelEl = document.getElementById('conquestNodePanel');
  const fabEl = document.getElementById('conquestFightFab');
  if(selectedNode && mapUsesSheet(map, selectedNode)){ panelEl.hidden = true; document.body.classList.remove('cq-node-focus'); }
  else if(selectedNode){
    const nid = conquestNodeId(map.id, selectedNode.key);
    const done = selectedNode.kind === 'tutorial' ? (selectedNode.stage === 2 ? loadTutorial2Done() : loadTutorialDone()) : progress.completed.includes(nid);
    const defs = getCardDefs();
    const isTut = selectedNode.kind === 'tutorial', sumNode = isTut ? tutorialSummaryNode(selectedNode) : selectedNode;
    const earned = isTut || conquestDeckRevealed(map, selectedNode, progress);
    const revealed = earned;
    const squadChips = Object.entries(sumNode.deck||{}).filter(([id])=> defs[id]).sort((x, y)=> (defs[y[0]].cost||0) - (defs[x[0]].cost||0) || ((defs[y[0]].attack||0) + (defs[y[0]].health||0)) - ((defs[x[0]].attack||0) + (defs[x[0]].health||0)))
      .map(([id,n])=> `<span class="cnp-sq-wrap"><button type="button" class="cnp-sq-card" data-sqdef="${escapeAttr(id)}" data-defid="${escapeAttr(id)}" data-shown-level="${edShownLevel(sumNode, id)}" aria-label="${escapeAttr(defs[id].name + ' ×' + n)}">${cardTileHTML(edEnemyShownDef(sumNode, id), {inPlay:true, size:'compact'  })}<b class="cnp-sq-n">×${n}</b></button>${adminModeEnabled ? edEditCardBtnHTML(id) : ''}</span>`).join('');
    const reqText = `beat it with Rank ${conquestDeckNeed(selectedNode)} or better to see it`;
    const energyCost = (selectedNode.virtual || selectedNode.pro || c13NodeIsAdminTest(map.id)  ) ? 0 : fightEnergyCost(map, selectedNode), canAffordFight = currentEnergy() >= energyCost;
    const dgKeys = !selectedNode.virtual && isDailyDungeonMap(map) ? dungeonTicketsLeft() : null;
    panelEl.hidden = false; panelEl.classList.toggle('pl2-is-pro', !!selectedNode.pro); panelEl.classList.toggle('is-skirm', !!selectedNode.skirm);
    document.body.classList.add('cq-node-focus');
    { const ev0 = selectedNode.virtual ? 0 : enemyDeckLevel(sumNode), gap0 = selectedNode.virtual ? '' : deckLevelGapClass(ev0, mainDeckLevel(myDeckCounts, myLeaderId));
      panelEl.classList.toggle('is-cleared', !!done); panelEl.classList.toggle('is-outlevel', !done && (gap0==='lv-red' || gap0==='lv-darkred')); }
    if(revealed) noteSighted(Object.keys(sumNode.deck||{}));
    panelEl.innerHTML = `
      ${''  }
      ${done && progress.ranks[nid] ? `<span class="rank-hex rank-${progress.ranks[nid]} cnp-rank-corner" aria-label="Best rank ${progress.ranks[nid]}"><i aria-hidden="true"></i><b>${progress.ranks[nid]}</b></span>` : ''}
      ${selectedNode.virtual ? '' : (()=>{ const dgSweep = dungeonSweepableFloor(map, selectedNode), dgLocked = dgSweep && !isPremiumPlayer(); 
        const canSweep = dgSweep || (done && !selectedNode.tower && !isDailyDungeonMap(map) && sweepAllowed(map.id, selectedNode.key));
        const fightTip = selectedNode.tower ? (energyCost ? TX('ui.tower-cost-refund', {n: energyCost}) : TX('ui.tower-cost-free')) : `Costs ${energyCost}⚡`;
        return `<div class="cnp-fight-wrap ${canSweep ? 'has-sweep' : ''}"><button type="button" class="btn primary cnp-fight ${dgKeys === 0 ? 'is-nokeys' : ''}" id="cnpFightBtn" data-energy-cost="${energyCost}" ${dgKeys === 0 ? 'data-no-keys="1" ' : ''}${canAffordFight && dgKeys !== 0 ? '' : 'aria-disabled="true"'} title="${escapeAttr(dgKeys === 0 ? dungeonNoKeysText() : canAffordFight ? fightTip : `Needs ${energyCost}⚡ — you have ${currentEnergy()}⚡. Energy refills 1 every 5 minutes.`)}">${done ? 'Fight again' : 'Fight'} ⚔️</button>${canSweep ? (dgLocked ? `<button type="button" class="btn primary cnp-sweep-half is-locked" id="cnpSweepOpen" data-locked="1" aria-disabled="true" title="${escapeAttr(TX('ui.dungeon-sweep-locked'))}">${escapeHtml(TX('ui.dungeon-sweep'))} <span class="premium-badge">${escapeHtml(TX('ui.premium-badge'))}</span></button>`
          : `<button type="button" class="btn primary cnp-sweep-half" id="cnpSweepOpen" aria-haspopup="true" title="Auto-sweep: the CPU plays this fight. Costs ${energyCost}⚡ a run.">🧹 Auto-sweep</button>`) : ''}</div>`; })()}
      <div class="cnp-head">${(()=>{ const tileOf = sid=> `<span class="cnp-showcase" data-defid="${escapeAttr(sid)}" ${(sumNode.deck||{})[sid] ? `data-shown-level="${edShownLevel(sumNode, sid)}"` : ''} aria-label="${escapeAttr(defs[sid].name)}">${(()=>{ const tk = nodeTreatmentKind(selectedNode), sd = (sumNode.deck||{})[sid] ? edEnemyShownDef(sumNode, sid) : defs[sid];   return cardTileHTML(tk==='boss' && sd.art ? Object.assign({}, sd, {artExtended:true}) : sd, {inPlay:true, size:'compact'  , extraClass: tk==='elite' ? 'elite-polish' : ''}); })()}</span>`; const L = leadersShownFor(selectedNode, map.id); if(L.length > 1) return `<span class="cnp-pair" title="${escapeAttr(TX('ui.lead-vs-leaders', {a: defs[L[0]].name, b: defs[L[1]].name}))}">${L.slice(0, 2).map(tileOf).join('')}</span>`;   const sid = nodeShowcaseId(sumNode); return sid && defs[sid] ? tileOf(sid) : `<span class="cnp-ico">${selectedNode.icon}</span>`; })()}<div class="cnp-title"><div class="cnp-name"><span class="sk-code">${skirmishCode(map.id, selectedNode.key)}</span> ${selectedNode.name}</div><div class="cnp-kind">${castleLineHTML(sumNode, adminModeEnabled && !isTut && !selectedNode.virtual)}${selectedNode.virtual ? '' : (()=>{ const ev = enemyDeckLevel(sumNode), mine = mainDeckLevel(myDeckCounts, myLeaderId), cls = deckLevelGapClass(ev, mine);
          return `<span class="cnp-lvl-inline ${cls}" aria-label="${escapeAttr(_t('Battle rating {n}', {n:ev}))}" title="${escapeAttr(_t('Battle rating') + ' · ' + deckLevelGapTip(cls))}">⚔ ${ev}</span>`; })()}</div>${isTut ? '' : skirmishFieldHTML(map.id, selectedNode)  }</div>
        ${c13NodeIsAdminTest(map.id) ? `<p class="cnp-c13-note">${escapeHtml(TX('ui.c13-panel-note'))}</p>`   : cnpRewardStripHTML(map.id, selectedNode, done, null)}
      </div>
      ${cnpDropsLineHTML(map.id, selectedNode, done)  }
      ${faction2TrackLineHTML(map.id, selectedNode)  }
      ${newSkillRibbonHTML(selectedNode)}
      ${selectedNode.skirm ? xrefPanelHTML(map, selectedNode) : ''  }
      ${selectedNode.grantsItem && featureUnlockedSafe('fieldkit') ? `<p class="cnp-grants-item">${escapeHtml(TX('ui.node-grants-item', {max: KIT_USES_PER_FIGHT + 1}))}</p>` : ''  }
      ${towerCostNoteHTML(map, selectedNode, done)  }
      ${dgKeys != null ? `<p class="cnp-dungeon-keys ${dgKeys ? '' : 'is-empty'}"><span>${escapeHtml(TX('ui.dungeon-keys-left', {n: dgKeys}))}</span> · <span>${escapeHtml(dgKeys ? TX('ui.dungeon-fight-uses-key') : dungeonNoKeysText())}</span></p>` : ''  }
      ${(()=>{ try{ if(!journeysOpen()) return ''; const k = journeyStepFor(map.id, selectedNode.key); if(!k) return ''; const J = SUBFACTION_JOURNEYS[k], n = loadJourneys()[k]|0; return `<div class="cnp-journey" role="note">${journeysAdminOnly() ? '<small>🙈 Hidden from players (Admin only) · </small>' : ''}${J.icon} <b>${escapeHtml(J.name)}</b>, step ${n+1} of ${J.steps.length}: ${escapeHtml(J.steps[n][2])}</div>`; }catch(e){ return ''; } })()}
      ${earned ? `
        <div class="cnp-deck is-open"><div class="cnp-squad">${squadChips}</div></div>` : `<div class="cnp-deck-locked" role="img" aria-label="${escapeAttr(_t('Deck hidden') + ': ' + reqText)}"><span class="cdl-lock" aria-hidden="true">🔒</span></div>` }
      ${''  }
      ${ref6LabelHTML(map.id, selectedNode)  }
      ${adminModeEnabled ? `<div class="cnp-admin-side" role="group" aria-label="Admin"><button type="button" class="btn small ghost" id="cnpEditSkirmish">🛠️ Edit skirmish</button>${c13NodeIsAdminTest(map.id) ? ''   : `<button type="button" class="btn small ghost" id="cnpEditRewards">✏️ Edit rewards</button><button type="button" class="btn small ghost" id="cnpAdminClear" title="Admin: count this skirmish as cleared (S rank), no fight">✅ Mark cleared</button>`}<button type="button" class="btn small ghost" id="cnpMapCards" aria-haspopup="dialog">${escapeHtml(TX('ui.pk1-map-cards-btn'))  }</button><button type="button" class="btn small ghost" id="cnpPacks" aria-haspopup="dialog" title="${escapeAttr(TX('ui.ui29-btn-tip'))}">${escapeHtml(TX('ui.ui29-btn'))  }</button></div>` : ''}
      ${vis4MapCardsHTML(map, selectedNode)}
      `;
    wireRewardZoom(panelEl);
    if(adminModeEnabled) panelEl.querySelectorAll('.cnp-rw-card[data-zoom]').forEach(el=>{ el.classList.add('is-ed-clickable'); el.addEventListener('click', e=>{ e.stopPropagation(); edOpenCardEditor(el.dataset.zoom, null, ()=>{ if(currentTab === 'play' && !matchState) renderPlay(); }); }); });
    panelEl.querySelectorAll('[data-sqdef]').forEach(b=> b.addEventListener('click', ()=> openCardDetail(b.dataset.sqdef, {shownLevel: +b.dataset.shownLevel})));
    panelEl.querySelectorAll('[data-ed-edit]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); edOpenCardEditor(b.dataset.edEdit, null, ()=>{ if(currentTab === 'play' && !matchState) renderPlay(); }); }));
    const fb = document.getElementById('cnpFightBtn');
    if(fb) fb.addEventListener('click', ()=> selectedNode.pro ? startProFight(selectedNode.key) : startConquestMatch(map.id, selectedNode.key, {stage:true}));
    storyGuideEnder(map, selectedNode);
    if(fb && !selectedNode.pro) storyBossPrefetch(map.id, selectedNode);
    { const so = document.getElementById('cnpSweepOpen'); if(so) so.addEventListener('click', e=>{ e.stopPropagation(); if(so.dataset.locked) return dungeonSweepLocked(so); openSweepMenu(so, map, selectedNode, energyCost, body, isDailyDungeonMap(map) ? {noIdle:true} : undefined); }); }
    const seBtn = document.getElementById('cnpEditSkirmish');
    if(seBtn) seBtn.addEventListener('click', ()=> openSkirmishEditor(map.id, selectedNode.key));
    { const bb = panelEl.querySelector('[data-bramble-edit]'); if(bb) bb.addEventListener('click', e=>{ e.stopPropagation(); openBrambleEditor(map.id, selectedNode.key, bb.closest('.cnp-kind') || bb); }); }
    { const ac = document.getElementById('cnpAdminClear'); if(ac) ac.addEventListener('click', ()=>{ adminCompleteNodes(map.id, [selectedNode.key]); renderConquestSubTab(body); }); }
    { const mc = document.getElementById('cnpMapCards'); if(mc) mc.addEventListener('click', ()=> pk1OpenMapCards(map.id)); }
    { const pk = document.getElementById('cnpPacks'); if(pk) pk.addEventListener('click', ()=>{ if(typeof ui29OpenPackEditor === 'function') ui29OpenPackEditor(ui29KeyForMap(map.id)); }); }
    const nrBtn = document.getElementById('cnpEditRewards');
    if(nrBtn) nrBtn.addEventListener('click', ()=> openNodeRewardsEditor(map.id, selectedNode.key));
    panelEl.querySelectorAll('[data-battlemode]').forEach(b=> b.addEventListener('click', ()=>{
      conquestBattleModePick[nid] = b.getAttribute('data-battlemode');
      renderConquestSubTab(body);
    }));
  } else {
    panelEl.hidden = true; document.body.classList.remove('cq-node-focus'); panelEl.classList.remove('is-cleared', 'is-outlevel');
  }
  if(fabEl){
    fabEl.hidden = true; fabEl.onclick = null;
  }
}
function raidRespawnAt(def, state, cycleMs){ if(state && Number(state.respawnAt) > 0) return Number(state.respawnAt); const c = Number(state && state.cycle) || 0; return (c + 1) * (cycleMs || RaidM.CYCLE_MS); }
function raidSpanText(ms){ ms = Math.max(0, ms); const d = Math.floor(ms / 86400000), h = Math.floor(ms % 86400000 / 3600000), mi = Math.floor(ms % 3600000 / 60000);
  return d ? `${d}d ${h}h` : h ? `${h}h ${mi}m` : `${Math.max(1, mi)}m`; }
function activeRaidDef(){ const live = liveRaidDefs(); return live.find(d=> d.id === selectedRaidId) || live[0] || null; }
function currentRaidStateFor(def, now, opts){
  now = now || Date.now(); opts = opts || {};
  const cycle = opts.cycle != null ? opts.cycle : RaidM.cycleOf(now), inst = myRaidInstance(def, cycle);
  const attempts = currentRaidAttempts(def, cycle, inst).concat(opts.extra || []), restarts = raidRestartsFor(def, cycle, inst);
  const key = [cycle, inst, attempts.length, attempts.reduce((t, a)=> t + (a.contribution | 0), 0), restarts.join(','), Math.floor(now / 30000), JSON.stringify([def.parts, def.standIns, def.respawnHours, def.stages])].join('|');
  const c = _raidNowCache[def.id]; if(c && c.key === key) return c.st;
  const st = Object.assign(RaidM.raidNow(def, attempts, now, {cycle, restarts}), {instance: inst});
  _raidNowCache[def.id] = {key, st};
  return st;
}
function raidClaimScreenReady(){ return !!(typeof document !== 'undefined' && document.body && window.FX && window.FX.F && typeof window.FX.F.raidClaimScreen === 'function'); }
function raidTicketChipHTML(tickets, nextMs){
  return `<span class="r3-chip r3-tickets${tickets <= 0 ? ' is-empty' : ''}${tickets > RAID_POINTS_MAX ? ' is-over'   : ''}" title="${escapeAttr(TX('ui.raid-tickets-tip', {cap: RAID_POINTS_MAX}))}"><small>${escapeHtml(TX('ui.raid-tickets'))}</small><b>${tickets}/${RAID_POINTS_MAX} 🎫</b>${nextMs != null ? `<small class="r3-next">${escapeHtml(TX('ui.raid-ticket-next', {span: raidSpanText(nextMs)}))}</small>` : ''}</span>`;
}
function trenchTileHTML(c, defs, extra){
  const d = defs[c.defId] || {name:c.defId, icon:'❔'};
  const pct = Math.max(0, Math.min(100, Math.round(c.hp / Math.max(1, c.maxHp) * 100)));
  return `<div class="tr-card ${c.entity?'is-entity':''} ${extra||''}" data-uid="${c.uid}" title="${escapeAttr(d.name)} — ${c.atk}/${c.hp}${c.wait?` · Wait ${c.wait}`:''}">
    <div class="tr-ico">${cardIcoHTML(d)}</div><div class="tr-stats"><span class="tr-atk">${c.atk}</span><span class="tr-hp">${c.hp}</span></div>
    ${c.wait ? `<span class="tr-wait">${c.wait}</span>` : ''}<span class="tr-hpbar"><span style="width:${pct}%"></span></span></div>`;
}
function raidSideBR(mine, allies){ const each = (allies || []).map(raidAllyBR); return {total: Math.max(0, Math.round(mine || 0)) + each.reduce((a, c)=> a + c, 0), mine: Math.round(mine || 0), allies: each}; }
function raidBossUnit(m, events){
  if(!m || !m.raidFull || m.over || !RAID_BOSS_UNIT_ROUNDS.has(m.round)) return;
  const E = m.engine, P2 = m.players[2], defs = getCardDefs(), id = m.raidBossUnitId;
  if(!id || !defs[id]) return;
  const free = [0, -1, 1, -2, 2, -3, 3].find(sl=> !E.allBoardCards(P2).some(c=> c.slot === sl && c.hp > 0));
  if(free == null) return;
  const ev = []; E.debugSpawnCard(m.players, m.sideOf, 2, id, free, m.stats, ev);
  const c = E.allBoardCards(P2).filter(x=> x.defId === id).sort((a, b)=> b.uid - a.uid)[0]; if(!c) return;
  c.bossUnit = true;
  const bonus = Math.max(0, m.raidBossHpBonus | 0); if(bonus){ c.hp += bonus; c.maxHp = (c.maxHp || c.hp - bonus) + bonus; c.bossHpBonus = bonus; }
  (events || []).push(...ev, {type:'raidBossUnit', defId:id, uid:c.uid, hp:c.hp, bonus});
}
function raidBossCommons(m, events){
  if(!m || !m.raidFull || m.over || !(m.raidCommonPool||[]).length || !RaidM || !RaidM.bossReinforce) return;
  const got = RaidM.bossReinforce(m.engine, m.players[2], m.raidCommonPool, m.raidRand || Math.random  , Object.assign({}, ((m.raidDef || {}).tuning || {}).reinforce || {}, {round: m.round}));
  if(!got.length) return;
  got.forEach(g=>{ g.card.bossCommon = true; });
  (events || []).push({type:'raidCommons', side:'B', defIds: got.map(g=> g.defId), rows: got.map(g=> g.row), uids: got.map(g=> g.card.uid)});
}
function raidStrikerOf(ev){ return String(ev && ev.type === 'fieldTick' ? ev.fromUid : ev && ev.attUid); }
function raidAllyPlays(m, a, events){
  const pl = m.players[1], E = m.engine, defs = getCardDefs();
  if(!a || !Array.isArray(a.deck) || !a.deck.length) return;
  if(a.played >= a.deck.length){ const ids = a.deck.slice(), rnd = m.raidRand || Math.random  ; for(let k = ids.length - 1; k > 0; k--){ const j = Math.floor(rnd()*(k + 1)); [ids[k], ids[j]] = [ids[j], ids[k]]; } a.deck = ids; a.played = 0; a.cycles = (a.cycles || 0) + 1; }
  if(!defs[a.deck[a.played]]) { a.played++; return; }
  let sl = RaidM.allySlot ? RaidM.allySlot(E, pl, a.row) : null, swapped = null;
  if(sl == null && pl.reserve && pl.reserve[a.row - 1]){
    const defWorth = x=>{ const d = defs[x] || {}; return 3 * (Number(d.attack) || 0) + (Number(d.health) || 0); };
    const r = pl.reserve[a.row - 1], worth = c=> defWorth(c.defId) * Math.max(0, Math.min(1, (Number(c.hp) || 0) / Math.max(1, Number(c.maxHp) || Number(c.hp) || 1)));
    const weak = Object.keys(r).map(k=> r[k]).filter(c=> c && c.allyOf === a.name && !c.isLeader && Number.isInteger(c.slot)).sort((x, y)=> worth(x) - worth(y) || x.slot - y.slot)[0];
    let best = -1; for(let k = a.played; k < Math.min(a.deck.length, a.played + 3); k++) if(defs[a.deck[k]] && (best < 0 || defWorth(a.deck[k]) > defWorth(a.deck[best]))) best = k;
    if(weak && best >= 0 && worth(weak) < defWorth(a.deck[best])){ [a.deck[a.played], a.deck[best]] = [a.deck[best], a.deck[a.played]];
      delete r[weak.slot]; sl = weak.slot; swapped = {defId: weak.defId, uid: weak.uid}; } }
  const id = a.deck[a.played];
  const placed = sl == null ? null : E.fillReserve(pl, a.row, sl, id), where = a.row === 1 ? 'middle row' : 'back row';
  if(!placed) return;
  a.played++;
  if(swapped){ a.swaps = (a.swaps || 0) + 1; a.lastSwap = swapped; placed.fix9SwappedFor = swapped.defId; }
  placed.allyOf = a.name; placed.allyRow = a.row; placed.holdRow = true; m.raidAllyNew = placed.uid;
  const ev = {type:'raidAlly', name:a.name, defId:id, where, row:a.row, slot:sl};
  if(events) events.push(ev); else { pushLog(ev); try{ if(typeof document !== 'undefined' && !reserveSlotPut(m, 1, a.row, sl)) renderBoard(); }catch(e){} }
  allyPlayFx(placed.uid, {row: a.row, mode: 'raid', name: a.name, defId: id});
}
function starterTopUpList(cfg){ const t = cfg && Array.isArray(cfg.starterTopUp) ? cfg.starterTopUp : null;
  return !t || JSON.stringify(t) === JSON.stringify(PG_STARTER_TOP_UP) ? STARTER_CFG_DEFAULT.starterTopUp : t; }
function rivalOf(pick){ return pick==='otters' ? 'hummingbirds' : (pick==='hummingbirds' ? 'otters' : 'both'); }
function fadeInBattlefield(){ const v = document.getElementById('view-play'); if(!v || reducedMotion()) return; v.classList.remove('bf-fade-in'); void v.offsetWidth; v.classList.add('bf-fade-in'); setTimeout(()=> v.classList.remove('bf-fade-in'), 1200); }
function tutorialWinLossTitle(m){
  const stage = m.tutorialStage || 1;
  if(m.winner!==1) return TX('tutorial.not-this-time-try-again');
  return TX('tutorial.tutorial-complete');
}
function fitEnemyDeckRankCaps(node, deck){
  if(!deck || typeof Ghosts === 'undefined' || !Ghosts || !Ghosts.fitDeckToRankCaps) return deck;
  try{ const defs = Object.assign({}, CARD_DEFS_BASELINE, liveCards), leaders = skirmishLeadersOf(node).filter(Boolean);
    if(!BramblewoodBudget.deckRankOver(deck, defs, leaders).length) return deck;
    return Ghosts.fitDeckToRankCaps(defs, deck, leaders).deck;
  }catch(e){ return deck; }
}
function cd1BossMap(node){ try{ const all = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : [], mid = matchState && matchState.conquestNode && matchState.conquestNode.mapId;
  return all.find(m=> (m.nodes || []).includes(node)) || all.find(m=> mid && m.id === mid) || null; }catch(e){ return null; } }
function ui13RefreshTile(ov, tile){
  if(!tile || !tile.isConnected) return;
  const defs = getCardDefs(), id = tile.dataset.rvId, sec = tile.dataset.rvSec, kind = tile.dataset.rvKind, tmp = document.createElement('div');
  let fresh = null;
  if(kind === 'egg' || kind === 'added' || kind === 'ui39'){ const card = tile.querySelector('.vis4-mc-card'), why = card ? card.getAttribute('data-zoom-why') || '' : ''; if(!card || !defs[id]) return;
    tmp.innerHTML = vis4MapCardTilesHTML([id], defs, kind === 'egg' ? {large: true, why} : kind === 'ui39' ? {packs: true, large: true, power: true, why} : {packs: true, large: true}); fresh = tmp.firstElementChild; card.replaceWith(fresh); }
  else { const e = rvTileEntries.get(sec + '|' + id + '|' + kind); if(!e || !defs[id]) return; tmp.innerHTML = rv1TileHTML(e, kind, defs, sec); fresh = tmp.firstElementChild; tile.replaceWith(fresh); }
  rv2Update(ov); try{ if(fresh) wireRewardZoom(fresh.matches('[data-zoom]') ? fresh.parentNode : fresh); }catch(e){}
}
function ui32DefAtLevel(b0, measuredAt){
  if(!b0) return null;
  const k = b0.source && b0.source.kind, lv0 = !!(b0.basic || b0.rarity === 'starter' || b0.tutorial || b0.quest || k === 'quest' || k === 'errand' || k === 'base' || b0.id === 'wandering-traveller');
  let a = b0.attack, h = b0.health;
  if(lv0 && measuredAt !== 0){ const ov = b0.levelStats && (b0.levelStats[1] || b0.levelStats['1']), r = v=> v == null ? v : Math.max(v > 0 ? 1 : 0, Math.round(v * 1.10));
    a = ov && ov.attack != null ? ov.attack : r(a); h = ov && ov.health != null ? ov.health : r(h); }
  return {attack: a || 0, health: h || 0, effects: b0.effects || {}};
}
function eng35FamilyOf(k){ const L = eng35Lib(); return L ? L.familyOf(k) : null; }
function mapskAff(top){
  const score = new Map(), rules = new Set(), fm = typeof MAP_FIELDS_BASE !== 'undefined' && MAP_FIELDS_BASE.maps && MAP_FIELDS_BASE.maps[top];
  if(fm) Object.values(fm.fights || {}).forEach(f=> Object.keys(f.rules || {}).forEach(k=>{ if(f.rules[k]) rules.add(k); }));
  [MAPSK_AFF.biome[MAP_BIOME_OF[top]] || []].concat([...rules].map(r=> MAPSK_AFF.field[r] || [])).forEach(l=> l.forEach((k, i)=> score.set(k, (score.get(k) || 0) + 20 - i)));
  return score;
}
function rw3OnChange(e){
  const el = e && e.target, c = el && el.closest && el.closest('.rw3-ctl'); if(!c) return false; const id = c.dataset.rw3Id, key = c.dataset.rw3Key;
  if(el.matches('[data-rw3-t]')){ if(!rw3Toggle(key, id, el.checked, c.dataset.rw3Fr === '1')) el.checked = false; }
  else if(el.matches('[data-rw3-node]')) rw3SetNode(id, el.value); else if(el.matches('[data-rw3-n]')) rw3SetN(id, el.value);
  return true;
}
function mc3DeckCards(){
  const out = new Map(), add = (id, l)=>{ if(!out.has(id)) out.set(id, new Set()); out.get(id).add(l); };
  ['otters', 'hummingbirds', 'both'].forEach(f=>{ [1, 2].forEach(st=>{ try{ Object.keys(tutorialDecksFor(st, f).mine || {}).forEach(id=> add(id, 'T-' + st)); }catch(e){} }); try{ Object.keys(starterDeckParts(f).all).forEach(id=> add(id, TX('ui.ux8-tag-starter'))); }catch(e){} });
  return out;
}
function ui37MapsData(){
  return mainConquestMaps().filter(m=> !m.reserved).map(m=>{ const e = ui37Ent(m.id); let list = []; try{ list = mpEntry(m.id).cards; }catch(x){} return {id: m.id, n: mapNumberOf(m.id), name: m.name, icon: m.icon || '', list, yes: ui47YesList(m.id)  , no: e.no}; }).filter(x=> x.n != null);
}
function ui29KeyForMap(mapId){
  try{ const n = mapUnlockNumberOf(mapId), t = packTierOfMapNumber(n); const l = ui29Lists().find(x=> x.kind === 'shop' && !x.adv && x.pool === t) || ui29Lists().find(x=> x.pool === t); return l ? l.key : ''; }catch(e){ return ''; }
}
function decoDefaults(){ return {card:'', finish:'ice', frame:'default', rarity:'', biome:'auto', palette:'default', op:0.45, hue:0, sat:1, lines:0.9, angle:115, glare:1}; }
function scrollKeyOf(el, root){ if(el.id) return '#' + el.id; const cls = (el.className && typeof el.className === 'string') ? el.className.trim().split(/\s+/)[0] : el.tagName; const all = [...root.querySelectorAll(el.id ? '#' + el.id : '.' + cls)]; return '.' + cls + ':' + all.indexOf(el); }
function wireTestKitPanel(){
  wireTestKitTransport();
  wireTestKitExtras();
  const search = document.getElementById('tkSearch');
  const opts = document.getElementById('tkOptions');
  const choose = id=>{
    if(!id || id===testKit.sel) return;
    testKit.sel = id; testKitRerenderPanel(); testKitRequestReset(id===TESTKIT_CARD_ID ? 'Switched to Test Card' : 'New card selected');
  };
  if(opts) opts.addEventListener('click', e=>{ const row = e.target.closest('[data-tkid]'); if(row) choose(row.getAttribute('data-tkid')); });
  if(search){
    search.addEventListener('input', e=>{ testKit.search = e.target.value; if(opts) opts.innerHTML = testKitPickerRowsHTML(); });
    search.addEventListener('keydown', e=>{
      if(!opts) return;
      const rows = [...opts.querySelectorAll('[data-tkid]')];
      let i = rows.findIndex(r=> r.classList.contains('is-hl'));
      if(e.key==='ArrowDown' || e.key==='ArrowUp'){ e.preventDefault(); i = e.key==='ArrowDown' ? Math.min(rows.length-1, i+1) : Math.max(0, i-1); rows.forEach(r=>r.classList.remove('is-hl')); if(rows[i]){ rows[i].classList.add('is-hl'); rows[i].scrollIntoView({block:'nearest'}); } }
      if(e.key==='Enter'){ e.preventDefault(); const pick = rows[i] || rows[testKit.search ? 1 : 0] || rows[0]; if(pick) choose(pick.getAttribute('data-tkid')); }
    });
  }
  const clone = document.getElementById('tkCloneBtn');
  if(clone) clone.onclick = ()=>{
    const d = getCardDefs()[testKit.sel]; if(!d) return;
    testKit.attack = d.attack||0; testKit.health = Math.max(1, d.health||1); testKit.dmgType = d.dmgType||'physical';
    const eff = JSON.parse(JSON.stringify(d.effects||{})); const skills = {};
    testKitSkillDefs().forEach(sd=>{ const v = sd.get(eff); if(v!==undefined){ skills[sd.key] = v; } });
    const probe = {}; testKitSkillDefs().forEach(sd=>{ if(skills[sd.key]!==undefined) try{ sd.apply(probe, skills[sd.key]); }catch(e){} });
    Object.keys(probe).forEach(k=> delete eff[k]);
    testKit.triggers = Array.isArray(eff.triggers) ? eff.triggers : []; delete eff.triggers;
    testKit.skills = skills; testKit.extraEffects = eff; testKit.sel = TESTKIT_CARD_ID; testKit.tour = -1;
    testKitRerenderPanel(); testKitRequestReset(`Cloned ${d.name}`);
  };
  const num = (id, key, min)=>{ const el = document.getElementById(id); if(el) el.addEventListener('input', ()=>{ const v = Math.max(min, Math.floor(Number(el.value)||0)); testKit[key] = v; const row = document.querySelector('.tk-opt-test .tk-opt-stats'); if(row) row.textContent = `⚔${testKit.attack} ❤${testKit.health}`; testKitSkillsChanged(); }); };
  num('tkAtk','attack',0); num('tkHp','health',1);
  const dmg = document.getElementById('tkDmg'); if(dmg) dmg.onchange = ()=>{ testKit.dmgType = dmg.value; testKitSkillsChanged(); };
  const skills = document.getElementById('tkSkills');
  if(skills){
    skills.addEventListener('change', e=>{
      const t = e.target;
      if(t.matches('[data-tkskilltoggle]')){
        const key = t.getAttribute('data-tkskilltoggle'); const sd = testKitSkillDefs().find(s=>s.key===key);
        testKit.tour = -1; if(t.checked) testKit.skills[key] = testKitSkillDefault(sd); else delete testKit.skills[key];
        testKitRerenderPanel(); testKitSkillsChanged(); return;
      }
      if(t.matches('select[data-tkskill]')){ const key = t.getAttribute('data-tkskill'); const v = testKit.skills[key]; if(Array.isArray(v)){ v[0] = t.value; testKitSkillsChanged(); } }
    });
    skills.addEventListener('input', e=>{
      const t = e.target; if(!t.matches('input.tk-num[data-tkskill]')) return;
      const key = t.getAttribute('data-tkskill'), idx = Number(t.getAttribute('data-idx')); const n = Math.max(0, Number(t.value)||0);
      if(idx<0) testKit.skills[key] = n; else { const v = Array.isArray(testKit.skills[key]) ? testKit.skills[key] : []; v[idx] = n; testKit.skills[key] = v; }
      testKitSkillsChanged();
    });
  }
  const ss = document.getElementById('tkSkillSearch');
  if(ss) ss.addEventListener('input', e=>{ testKit.skillSearch = e.target.value; const list = document.getElementById('tkSkills'); if(list) list.innerHTML = testKitSkillListHTML(); });
  const clr = document.getElementById('tkClearSkills'); if(clr) clr.onclick = ()=>{ testKit.skills = {}; testKitRerenderPanel(); testKitSkillsChanged(); };
  const clx = document.getElementById('tkClearExtra'); if(clx) clx.onclick = ()=>{ testKit.extraEffects = {}; testKitRerenderPanel(); testKitSkillsChanged(); };
  document.querySelectorAll('[data-tkothers]').forEach(b=> b.onclick = ()=>{ testKit.others = b.getAttribute('data-tkothers'); testKitRerenderPanel(); testKitRequestReset(testKit.others==='dummy' ? 'Switched to dummies' : 'Switched to random cards'); });
}
function fxlStepSilent(E, P, so, stats, roles, step, round, events, sc){
  if(step === 'round'){ E.resolveCombat(P, so, stats, events, round % 2 === 0 ? 1 : 2); round++; E.roundStart(P, round, so, stats, events); }
  else if(step.spawn){ const u = [...sc.mine.map(x=> [1, x]), ...sc.foes.map(x=> [2, x])].find(([, x])=> x.role === step.spawn); const c = u && fxlPlace(E, P, so, u[0], step.spawn, u[1].slot, stats, events); if(c){ roles[step.spawn] = c.uid; c.wait = sc.wait[step.spawn] != null ? sc.wait[step.spawn] : 0; } }
  else if(step.kill) E.debugDamage(P, so, roles[step.kill], 99999, stats, events);
  else if(step.dmg) E.debugDamage(P, so, roles[step.dmg], step.n || 5, stats, events);
  else if(step.heal) E.debugHeal(P, so, roles[step.heal], step.n || 3, stats, events);
  else if(step.attack) E.debugAttack(P, so, roles[step.attack], stats, events);
  else if(step.fire) E.debugFireTrigger(P, so, roles.subject, step.fire, stats, events);
  fxlHqFill(P, sc);
  return round;
}
function packEditorExtrasEdit(){ return ensureGroup("admin").then(()=> packEditorExtrasEdit.apply(this, arguments)); }
function packsetRecompute(){
  const st = packsetState, defs = getCardDefs(); st.tiers = {};
  if(!(st.cuts && Object.keys(st.cuts).length) && !(st.yes || []).length) return;
  Object.keys(PACKSET_PANELS).forEach(pk=>{ const m = packsetModel(pk), starts = packsetStarts(pk, m.seq), P = PACKSET_PANELS[pk];
    m.seq.forEach((x, i)=>{ let j = 0; while(j + 1 < starts.length && i >= starts[j + 1]) j++; const d = defs[x.id]; if(d && (basicPackTier0(d) || (st.yes || []).includes(x.id))) st.tiers[x.id] = P.tiers[j]; }); });
}
function ui17Net(){ const w = typeof window !== 'undefined' ? window : globalThis; return w.__ui17Net || (w.__ui17Net = {req:0, err:0, last:null}); }
function ui17StartOverview(ov){
  const box = ov && ov.querySelector('.ui17-ov'); if(!box) return null;
  let busy = false, timer = null;
  const paint = d=>{ box.innerHTML = ui17OverviewHTML(d); const b = box.querySelector('[data-ov-refresh]'); if(b) b.onclick = load; };
  const load = async ()=>{ if(busy || !box.isConnected) return; busy = true;
    try{ paint(await ui17LoadOverview(typeof sbClient !== 'undefined' && sbClient && isSignedIn() ? sbClient : null)); }catch(e){ console.error('[Bramblewood] admin overview', e); }
    busy = false; };
  paint({net: ui17Net()});
  timer = setInterval(()=>{ if(!box.isConnected){ clearInterval(timer); return; } if(!document.hidden) load(); }, UI17_OV_REFRESH_MS);
  load();
  return {load, stop: ()=> clearInterval(timer)};
}
function logRaidAttempt(boss, won, rounds, damageDealt){
  if(!sbClient) return;
  const row = {
    boss_id: boss.id,
    profile_id: cloudUserId || null,
    placeholder_deck_id: null,
    deck_snapshot: myDeckCounts,
    result: won ? 'win' : 'loss',
    rounds: rounds || null,
    damage_dealt: damageDealt || 0,
    reward: won ? {gold:true, dust:true, metal:1} : {},
  };
  sbClient.from('raid_attempts').insert(row).then(()=>{}, ()=>{});
  if(damageDealt>0){
    sbClient.rpc('decrement_raid_boss_hp', {p_boss_id: boss.id, p_amount: damageDealt}).then(({data})=>{
      if(typeof data==='number' && Array.isArray(cloudRaidBosses)){
        const cached = cloudRaidBosses.find(b=>b.id===boss.id);
        if(cached) cached.current_hp = data;
        if(document.getElementById('onlineRaidNodeList') && playSubTab==='raid' && !matchState) renderRaidSubTab(document.getElementById('playSubBody'));
      }
    }, ()=>{});
  }
}
function wireCardTileFlourish(root){
  if(!root) return;
  const maxTilt = 7;
  root.querySelectorAll('.card-tile-magnetic').forEach(el=>{
    el.addEventListener('mousemove', (e)=>{
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      el.style.setProperty('--ctTiltY', (-nx * maxTilt).toFixed(2) + 'deg');
      el.style.setProperty('--ctTiltX', (ny * maxTilt).toFixed(2) + 'deg');
    });
    el.addEventListener('mouseleave', ()=>{
      el.style.setProperty('--ctTiltX', '0deg');
      el.style.setProperty('--ctTiltY', '0deg');
    });
  });
}
function dailyPortent(day){
  const dt = new Date(day * 86400000), mmdd = String(dt.getUTCMonth() + 1).padStart(2, '0') + '-' + String(dt.getUTCDate()).padStart(2, '0');
  const hol = PORTENT_HOLIDAYS[mmdd];
  if(hol) return {day, holiday: hol.name, holidayIcon: hol.icon, strange: false, effects: hol.fx.map(fieldEffectById).filter(Boolean)};
  const r = seededRng(hashStr('portent:' + day));
  const strange = r() < 1/7, maxWeird = strange ? 4 : 3;
  const x = r(); let slots = x < 0.2 ? 1 : x < 0.8 ? 2 : 3;
  const pool = FIELD_EFFECTS.filter(f=> !f.editorOnly && f.weird <= maxWeird)
    .concat(PORTENT_GROUNDS.map(b=> groundEffect(b, r() < 0.6 ? 1 : 2))).filter(Boolean);
  const picks = [], groups = new Set();
  const take = f=>{ picks.push(f); groups.add(f.group); slots -= f.cost; };
  if(strange){ const w4 = pool.filter(f=> f.weird === 4); take(w4[Math.floor(r() * w4.length)]); slots = Math.max(slots, 1); }
  for(let tries = 0; slots > 0 && tries < 40; tries++){
    const f = pool[Math.floor(r() * pool.length)];
    if(!f || groups.has(f.group) || f.cost > slots || (!strange && f.weird === 4)) continue;
    take(f);
  }
  if(!picks.length) take(fieldEffectById('daynight'));
  return {day, holiday: null, strange, effects: picks};
}
function hudSettingsWidgetHTML(){
  return `<div class="settings-wrap">
    <button class="settings-btn" id="settingsBtnHud" type="button" title="Settings" aria-label="Settings" aria-haspopup="true" aria-expanded="false">⚙️</button>
    <div class="settings-panel" id="settingsPanelHud" hidden>
      <div class="settings-panel-title"><span>Settings</span><button type="button" class="settings-close" aria-label="${escapeAttr(_t('Close'))}" title="${escapeAttr(_t('Close'))}">✕</button></div>
      ${(matchState && matchState.drawOffered && !matchState.over) ? `<div class="settings-row"><button type="button" class="btn small primary" id="acceptDrawHudBtn" style="width:100%">🤝 Accept the draw offer</button></div>` : ''}
      <div class="settings-row"><div class="settings-row-label"><span>🔈 ${escapeHtml(TX('ui.sfx1207-master'))}</span><span class="settings-row-val" id="masterVolumeValHud">100%</span></div><input type="range" id="masterVolumeSliderHud" min="0" max="100" step="1" aria-label="${escapeAttr(TX('ui.sfx1207-master'))}"></div>${''  }
      <div class="settings-row">
        <div class="settings-row-label"><span>🌿 Ambience</span><span class="settings-row-val" id="musicVolumeValHud">60%</span></div>
        <input type="range" id="musicVolumeSliderHud" min="0" max="100" step="1" aria-label="Music volume">
      </div>
      <div class="settings-row"><div class="settings-row-label"><span>🎼 Battle music</span><span class="settings-row-val" id="battleMusicValHud">60%</span></div><input type="range" id="battleMusicSliderHud" min="0" max="100" step="1" aria-label="Battle music volume"></div>
      <div class="settings-row"><div class="settings-row-label"><span>🎹 Menu music</span><span class="settings-row-val" id="menuMusicValHud">60%</span></div><input type="range" id="menuMusicSliderHud" min="0" max="100" step="1" aria-label="Menu music volume"></div>
      <div class="settings-row">
        <div class="settings-row-label"><span>🔊 Sound Effects</span><span class="settings-row-val" id="sfxVolumeValHud">100%</span></div>
        <input type="range" id="sfxVolumeSliderHud" min="0" max="100" step="1" aria-label="Sound effects volume">
      </div>
      <div class="settings-row">
        <div class="settings-row-label"><span>💬 Voice</span><span class="settings-row-val" id="voiceVolumeValHud">80%</span></div>
        <input type="range" id="voiceVolumeSliderHud" min="0" max="100" step="1" aria-label="Voice volume">
      </div>
      <div class="settings-row"><div class="settings-row-label"><span>🔉 ${escapeHtml(TX('ui.sfx1207-reduced'))}</span></div><select id="soundReducedSelectHud" aria-label="${escapeAttr(TX('ui.sfx1207-reduced'))}"></select></div>
      <div class="settings-row"><div class="settings-row-label"><span>🎆 ${escapeHtml(TX('ui.ui23-effects'))}</span></div><select id="fxSelectHud" aria-label="${escapeAttr(TX('ui.ui23-effects'))}"></select></div>${''  }
      <div class="settings-row"><div class="settings-row-label"><span>🗨️ Voice lines</span></div><select id="voiceLinesSelectHud" aria-label="Voice lines"></select></div>
      <div class="settings-row"><div class="settings-row-label"><span>💬 NPC dialogue speed</span></div><select id="dialogueSpeedSelectHud" aria-label="NPC dialogue speed"></select></div>
      <div class="settings-row">
        <div class="settings-row-label"><span>🖼️ Battlefield</span></div>
        <select id="battlefieldBgSelectHud" aria-label="Battlefield background"></select>
      </div>
            <div class="settings-row"><div class="settings-row-label"><span>🌐 Language</span></div><select class="lang-select" aria-label="Language"></select></div>
    </div>
  </div>`;
}
function ribLayerFractions(L, sh){ let below = 0; return L.map(n=>{ const rem = Math.max(0, Math.min(n, sh - below)); below += n; return n > 0 ? rem / n : 0; }); }
function allCardsOnBoard(pl){ return [...pl.row.left, ...pl.row.center, ...pl.row.right]; }
function highlightSlotTarget(rowEl, el){
  rowEl.querySelectorAll('.slot-target.slot-hover').forEach(x=>{ if(x!==el) x.classList.remove('slot-hover'); });
  if(el) el.classList.add('slot-hover');
}
function vis3ShieldHTML(c, amt){
  const n = amt != null ? amt : vis3ShieldAmount(c); if(!(n > 0)) return '';
  return `<span class="ab-unit-shield is-live${n === 1 ? ' is-one' : ''}" data-shield="${n}" title="Shield: ${n} temporary Health, spent before its Health">${iconHTML('shield', '💠')}<b class="shield-n">${n}</b></span>`;
}
function ui7PoisonChip(c){ const t = escapeAttr(TX('ui.ui7-poison-tip', {n: c.poison})); return `<span class="abadge poison${ui30TickCls(c.uid, 'poison')}" title="${t}" aria-label="${t}">☠${c.poison}</span>`; }
function ui30StackGo(uid, kind, left){
  if(!(left > 0) && ui30TickOn()){ try{ if(kind === 'bleed') bleedFadeDropVfx(uid); else { const el = boardCardEl(uid); if(el && window.FX && FX.D && FX.D.poisonDrop) FX.D.poisonDrop(el, {pip: true}); } }catch(e){} }
  try{ updateCardStatusDisplay(uid); }catch(e){}
  if(left > 0) ui30StackTick(uid, kind); }
function markLitFoes(bf){
  bf.querySelectorAll('.board-card.is-lit-by-foe').forEach(c=>{ c.classList.remove('is-lit-by-foe'); const sp = c.querySelector(':scope > .unit-light.ul-foelit'); if(sp) sp.remove(); });
  const rows = [bf.querySelector('#rowMine'), bf.querySelector('#rowEnemy')]; if(!rows[0] || !rows[1]) return;
  rows.forEach((row, i)=>{ const other = rows[1 - i];
    row.querySelectorAll('.board-card .unit-light.ul-aura').forEach(sp=>{ const card = sp.closest('.board-card'); if(!card || !row.contains(card)) return;
      const r = card.getBoundingClientRect(); if(!r.width) return; const cx = r.left + r.width/2; let best = null, bd = 1e9;
      other.querySelectorAll('.board-card').forEach(o=>{ const q = o.getBoundingClientRect(); if(!q.width) return; const d = Math.abs(q.left + q.width/2 - cx); if(d < bd){ bd = d; best = o; } });
      if(!best || bd > r.width*0.5) return; best.classList.add('is-lit-by-foe');
      if(!best.querySelector(':scope > .unit-light')){ const l = document.createElement('span'); l.className = 'unit-light ul-foelit ' + (i === 0 ? 'from-below' : 'from-above'); l.setAttribute('aria-hidden', 'true'); best.insertBefore(l, best.firstChild); } }); });
}
function holdFrameIn(){
  const inner = document.getElementById('battlefieldInner'), bf = document.getElementById('battlefieldEl'), row = ownRowEl(matchState); if(!inner || !bf || !row) return;
  const was = inner.style.transform, wasT = inner.style.transition; inner.style.transition = 'none'; inner.style.transform = '';
  const f = bf.getBoundingClientRect(), i = inner.getBoundingClientRect(), mid = i.left + i.width / 2, xs = [...row.querySelectorAll('.slot-target, .board-card[data-uid]')].map(e=> e.getBoundingClientRect());
  const pad = 6, a = Math.min(...xs.map(r=> r.left)) - mid, b = Math.max(...xs.map(r=> r.right)) - mid, lo = f.left + pad - mid, hi = f.right - pad - mid, S = battlefieldScale || 1, at = battlefieldLeanX + battlefieldPanX;
  const z = Math.min(S, (hi - lo) / (b - a)), x = Math.max(lo - a * z, Math.min(hi - b * z, at));
  inner.style.transform = was; void inner.offsetWidth; inner.style.transition = wasT;
  if(!xs.length || (Math.abs(z - S) < 0.002 && Math.abs(x - at) < 0.5)) return;
  battlefieldCenterY += inner.offsetHeight * (S - z) / 2; battlefieldScale = z; battlefieldLeanX = x; battlefieldPanX = 0; battlefieldPanLo = Math.min(battlefieldPanLo, x); battlefieldPanHi = Math.max(battlefieldPanHi, x);
  inner.style.transition = 'transform .16s ease-out'; applyBattlefieldTransform(); clearTimeout(holdFrameIn._t); holdFrameIn._t = setTimeout(()=>{ inner.style.transition = ''; }, 200);
}
function evoSyncTargets(){
  const m = matchState, h = m ? evoHandCard(m, evoHeldHandUid()) : null, d = h && getCardDefs()[h.defId];
  const on = !!(d && isEvoluteCardApp(d) && !m.awaitingPass); document.body.classList.toggle('bw-evo-holding', on);
  const want = new Set(on ? evoLegalBaseUids(m, h.defId).map(String) : []);
  document.querySelectorAll('.board-card.evo-target').forEach(el=>{ if(!want.has(el.getAttribute('data-uid'))) el.classList.remove('evo-target'); });
  want.forEach(u=>{ const el = boardCardEl(Number(u)); if(el) el.classList.add('evo-target'); });
}
function syncHandScroll(){ const st = document.getElementById('handStrip'); if(st) st.classList.toggle('hs-scroll', st.scrollWidth > st.clientWidth + 1); }
function fix9WetShown(){ try{ return document.documentElement.classList.contains('fix9-show-wet'); }catch(e){ return false; } }
async function playCardByUid(uid, side, dropPoint, popts){
  if(matchState && matchState.coop) return gdClaimPlay(uid, side, dropPoint, popts);
  { const m0 = matchState, pl0 = m0 && m0.players[activePlayerId(m0)], hc0 = pl0 && pl0.hand.find(h=> h.uid===uid);
    if(m0 && !m0.resolving && !m0.awaitingPass && m0.mode!=='liveRanked' && !(popts && popts.prayerOffer!=null) && hc0 && needsPrayerOffer(m0, pl0, hc0)){
      showPrayerOfferPicker(pl0, uid, off=> playCardByUid(uid, side, dropPoint, {prayerOffer: off})); return; } }
  const m = matchState; if(!m||m.resolving) return;
  if(m.awaitingPass) return;
  if(!(popts && popts.onto != null) && evolvePlayOnto(uid, null)) return;
  if(m._committing || m._upkeep || m._alliesOpening){ denyShake(document.querySelector(`.card-tile[data-handuid="${uid}"]`)); battleToast(TX('ui.fh1-drop-wait'), 'warn', 'drop');   return; }
  recordFightAction(m, {a:'play', uid, side: side||null});
  if(m.mode==='liveRanked'){
    if(m.liveRole==='peer'){
      if(activePlayerId(m)!==m.liveMySeat) return;
      sendLiveIntent(Object.assign({type:'playCard', fromSeat:m.liveMySeat, uid, side}, popts && popts.onto != null ? {onto: popts.onto} : {}, popts && popts.parasiteOn != null ? {parasiteOn: popts.parasiteOn} : {}));
      return;
    }
    if(!m.liveReplaying && activePlayerId(m)!==m.liveMySeat) return;
  }
  pendingEntranceOrigins.delete(String(uid));
  const handTileEl = document.querySelector(`.card-tile[data-handuid="${uid}"]`);
  let capturedHandOrigin = null;
  if(dropPoint){
    const gc = (typeof window!=='undefined' && window.__bwDropCenter) || null;
    capturedHandOrigin = {x: gc ? gc.x : dropPoint.x, y: gc ? gc.y : dropPoint.y, kind:'hand', rotate: (typeof window!=='undefined' && window.__bwDropTilt!=null) ? window.__bwDropTilt : undefined, w: (typeof window!=='undefined' && window.__bwDropW) || null};
  } else if(handTileEl){
    const hr = handTileEl.getBoundingClientRect();
    capturedHandOrigin = {x: hr.left + hr.width/2, y: hr.top + hr.height/2, kind:'hand', fromTile:true, w: hr.width};
  }
  const activePid = activePlayerId(m);
  const events = [];
  const prePos = boardPosSnapshot(m);
  if(m.raidFull && popts && popts.reserve) return false;
  if(matchPlayRows(m) === 'own' && popts && popts.reserve) return false;
  const ok = m.engine.placeCard(m.players, m.sideOf, activePid, uid, side, m.stats, events, (popts && (popts.prayerOffer!=null || popts.reserve || popts.hazardPid!=null || popts.onto!=null || popts.parasiteOn!=null)) ? Object.assign({}, popts.prayerOffer!=null ? {prayerOffer: popts.prayerOffer} : {}, popts.reserve ? {reserve: popts.reserve} : {}, popts.hazardPid!=null ? {hazardPid: popts.hazardPid} : {}, popts.onto!=null ? {onto: popts.onto} : {}, popts.parasiteOn!=null ? {parasiteOn: popts.parasiteOn} : {}) : undefined);
  if(!ok){
    denyShake(handTileEl || document.querySelector(`.card-tile[data-handuid="${uid}"]`));
    try{
      const pl = m.players[activePid], hc = (pl.hand||[]).find(c=> c.uid===uid), d = hc && getCardDefs()[hc.defId];
      if(pl.playedThisTurn && m._needsCommit && !m._committing && !m.resolving && m.mode!=='liveRanked' && m.mode!=='pc'){ afterPlayerAction(activePid); return; }
      const why = pl.playedThisTurn ? (pl.hugeLock ? TX('ui.bloom2-why-huge')   : 'One play per turn. Press Pass turn to fight.')
        : (d && (d.cost||0) > (pl.lumber||0)) ? `${d.name}: need ${d.cost - (pl.lumber||0)} more 🪵 Lumber. Drop a card on the Graveyard for +1.`
        : eqIsHazardDef(d) ? TX('toast.eq-hz-no') : d ? (isSlotMatch(m) && !m.engine.legalSlots(pl, hc.defId).length ? TX('ui.fh1-row-full') : unplayableReason(pl, d)) : null;
      if(why && Date.now() - (m._denyToastAt||0) > 2500){ m._denyToastAt = Date.now(); battleToast(why, 'warn'); }
    }catch(e){}
    return;
  }
  const isFieldPlay = events.some(ev=> ev.type==='fieldSet');
  { const gv = events.find(ev=> ev.type==='fieldSet' || ev.type==='spell'); if(gv && activePid === viewerHandPid(m)) fightSafe(()=> ui16PitchToGrave(m, handTileEl, {defId: gv.defId, gains: [], at: dropPoint && capturedHandOrigin ? {x: capturedHandOrigin.x, y: capturedHandOrigin.y} : null}), 'graveFlight'); }
  if(activePid === localPid(m)) try{ const pe = events.find(ev=> (ev.type==='play' && !ev.leader) || ev.type==='evolve'  ); if(pe) carryCardLook(m, uid, pe.uid, pe.defId); }catch(e){}
  if(!isFieldPlay && m.players[activePid] && m.players[activePid].playedThisTurn){ m._needsCommit = true; m._needsCommitAt = performance.now(); }
  fightSafe(()=> SoundKit.play());
  if(m.selectedUid===uid) m.selectedUid = null;
  let playEv = null;
  try{
  playEv = events.find(ev=>ev.type==='play');
  if(capturedHandOrigin && playEv) pendingEntranceOrigins.set(String(playEv.uid), capturedHandOrigin);
  fightSafe(()=> ui14NoteArrivalSpawns(events), 'ui14NoteArrivalSpawns');
  let pIdx = events.findIndex(ev=> ev.type==='pounce' || ev.type==='ambush');
  if(pIdx < 0 && events.some(ev=> ev.type==='death')) pIdx = events.findIndex(ev=> ev.type==='hit' || ev.type==='hitHQ' || ev.type==='evaded' || ev.type==='death' || ev.type==='statusFx');
  { const c = av1CineArrivalIdx(events, m); if(c >= 0 && (pIdx < 0 || c < pIdx)) pIdx = c; }
  if(pIdx >= 0 && m.mode!=='pc' && m.mode!=='liveRanked' && !events.some(ev=> ev.type==='fieldSet')){
    const keep = new Set(['play', 'lumber', 'pitch', 'draw', 'discard', 'converge']);
    const later = events.slice(pIdx).filter(ev=> !keep.has(ev.type));
    events.filter(ev=> !later.includes(ev)).forEach(ev=> fightSafe(()=>{ pushLog(ev); renderVfxForEvent(ev); }, 'play event ' + ev.type));
    m.playerArrivalEvents = (m.playerArrivalEvents || []).concat(later);
    fightSafe(()=> holdArrivalDead(m, prePos, later, events)  , 'holdArrivalDead');
  } else
  events.forEach(ev=> fightSafe(()=>{ pushLog(ev); renderVfxForEvent(ev); }, 'play event ' + ev.type));
  }catch(e){ try{ console.error('[fight] play presentation failed', e); }catch(_){} }
  if(isFieldPlay){ fightSafe(renderBoard); fightSafe(renderHand); fightSafe(updateControlsDisabled); fightSafe(renderHUD); fightSafe(renderMatchUI); return; }
  { const pe = events.find(ev=> ev.type === 'play'), pl = m.players[activePid]; if(pe && bloom2IsTiny(pe.defId) && pl && (!pl.playedThisTurn || bloom2TinyLeft(m, pl)) && m.mode !== 'liveRanked'){
    m._needsCommit = false; fightSafe(renderBoard); fightSafe(renderHand); fightSafe(updateControlsDisabled); fightSafe(renderHUD); fightSafe(renderMatchUI); return; } }
  await afterPlayerAction(activePid);
  if(playEv) fightSafe(()=> maybeEmote(playEv.uid, 'summon'));
  if(playEv) fightSafe(()=> maybeSpeak(playEv.uid, 'onSummon'));
}
function editorPitchYieldOf(c){
  if(c && c.pitchYield && PITCH_RESOURCE_META[c.pitchYield.resource]){
    return {resource:c.pitchYield.resource, amount:Math.max(0, Number(c.pitchYield.amount)||0)};
  }
  return {resource:'lumber', amount:1};
}
function autoTier(t){ return adminModeEnabled || mapsPassed() >= AUTO_TIERS[t]; }
function autoplayLeaderOff(m, me, lead, ev){
  if(!lead) return; delete me.reserveLeaders; delete me.leaderPlan;
  const pe = (ev || []).find(e=> e && e.type === 'play' && e.leader && e.side === m.sideOf(1)); if(!pe) return;
  m.leaderUid = pe.uid;
  try{ const wrap = document.getElementById('leaderWidgetWrap'); if(wrap){ wrap.innerHTML = leaderWidgetHTML(m); wireLeaderWidget(); } }catch(e){}
  try{ const lu = pe.uid, at = Math.round(animMs().strike || 380); noteMatchFx(at + LEADER_THRONE_WAIT_MS, m); setTimeout(()=> leaderThroneVfx(lu, {defId: m.leaderDefId}), at); }catch(e){}
}
function fightWatchdog(){
  const m = matchState; if(!m || m.over || m.fxLib || m.testKit || m.mode==='pc' || m.mode==='liveRanked') return;
  if(fightLockNet(m)) return;
  if(!m._needsCommit || m.resolving || m._committing || m._coachWait || m.awaitingPass){ m._stuckSince = 0; return; }
  const now = performance.now();
  if(!m._stuckSince){ m._stuckSince = now; return; }
  if(now - m._stuckSince < 2500) return;
  m._stuckSince = 0;
  try{ console.warn('[fight] a played turn never reached its round; starting the round'); }catch(e){}
  afterPlayerAction(activePlayerId(m));
}
function renderHUD(){
  const m = matchState; if(!m) return;
  try{ updateEnemyHandCount(m); }catch(e){}
  const me = m.players[viewerHandPid(m)];
  const el = document.querySelector('#view-play .hud');
  if(el) el.innerHTML = `
    ${m.mode==='pc'?`<span class="turn-banner">🎮 Player ${activePlayerId(m)}'s turn to plan</span>`:''}
    <!-- 2026-09-22: in-match Gold pill retired, mirrors the same removal in renderMatchUI's own
         template above — see that copy's comment for the full why. -->
    <!-- 2026-09-30: zero-value pills hidden entirely now, mirrors renderMatchUI's own copy above
         — see that copy's comment for the full why. -->
    ${itemsHudHTML(m)}
    ${bloom2HugePill(m, me)}
    ${(()=>{ const n = m && m.engine && m.engine.actionsPerTurn ? m.engine.actionsPerTurn() : 1; if(n <= 1) return ''; const used = me.playedThisTurn ? n : (me.playsTurn === (m.round||1) - 1 ? (me.playsThisTurn||0) : 0); return `<span class="hud-pill plays-pill" title="Actions per turn: you may play ${n} cards a turn">▶ ${Math.max(0, n - used)}/${n} plays</span>`; })()}
    ${eng23BrambleActsHTML(m)  }
    `;
  wireHudChrome();
  renderFieldResources(m);
  updateHqHpDisplay('A'); updateHqHpDisplay('B');
}
function u3ClampOnBar(anchor, f, big){
  try{ const ax = anchor.getBoundingClientRect().left, half = (f.offsetWidth || 0) * (big || 1) / 2 + 6, W = document.documentElement.clientWidth || innerWidth;
    const lo = half - ax, hi = W - half - ax; return Math.round(lo > hi ? lo : Math.min(hi, Math.max(lo, 0))); }catch(e){ return 0; }
}
function ui31WasFrozen(ev, rc, el){ if(ev._ui31Was == null) ev._ui31Was = rc ? (rc.frozen|0) > 0 : !!(el && el.classList.contains('is-frozen')); return ev._ui31Was; }
function eng16DauntPips(c, badges){
  const dn = (c.daunts||[]).reduce((t, x)=> t + (x.n||0), 0); if(dn > 0) badges.push(`<span class="abadge daunt" title="Daunted: −${dn} Attack until the end of next round">😨${dn}</span>`);
  if(c.dauntN > 0) badges.push(`<span class="abadge daunt en8-daunt" title="${escapeAttr(TX('ui.en8-daunt-badge', {n: c.dauntN}))}">😨${c.dauntN}</span>`);
}
function atkElementOf(d){ if(!d) return null; if(isMagicDef(d)) return 'magic'; const t = d.dmgType === 'fire' ? 'heat' : d.dmgType; return t && ATK_ELEM_GLYPH[t] ? t : null; }
function leaderThroneVfx(uid, opts){
  opts = opts || {};
  const landed = !!(opts.fromHand || opts.landed);
  const el = (uid && uid.nodeType) ? uid : boardCardEl(uid); if(!el) return;
  { const k = String((uid && uid.nodeType) ? uid.getAttribute('data-uid') : uid), now = performance.now(); leaderThroneVfx.seen = leaderThroneVfx.seen || {}; const live = leaderThroneVfx.live = leaderThroneVfx.live || {};
    if(now - (leaderThroneVfx.seen[k] || -1e9) < 3000 || (live[k] && live[k].isConnected)) return; leaderThroneVfx.seen[k] = now; }
  noteMatchFx(fxAtLeast('med') && hasGsap() && !reducedMotion() ? LEADER_THRONE_WAIT_MS : 500);
  const enemy = !!opts.enemy;
  const defs = getCardDefs(), defId = opts.defId || (el.getAttribute('data-defid') || ((el.querySelector('[data-defid]') || {}).getAttribute ? el.querySelector('[data-defid]').getAttribute('data-defid') : null)), def = defs[defId] || {};
  const uidKey0 = (uid && uid.nodeType) ? uid.getAttribute('data-uid') : uid, rc = matchState && matchState.replayCards && matchState.replayCards[uidKey0];
  const hp = (rc && rc.maxHp) || def.health || 0, big = hp >= 20 || RARITY_TIER_BANDS.indexOf(def.rarity || 'common') >= RARITY_TIER_BANDS.indexOf('legendary');
  try{ SoundKit.leaderSlam && SoundKit.leaderSlam(enemy); if(enemy){ SoundKit.castleCollapse && SoundKit.castleCollapse(); } else setTimeout(()=>{ try{ SoundKit.leaderFanfare(); }catch(e){} }, 160); }catch(e){}
  vis5LeaderSlam(def, enemy);
  try{ if(window.FX && FX.V && FX.V.leaderArrive) FX.V.leaderArrive(uidKey0, {defId, at: landed ? 60 : 480}); }catch(e){}
  if(!fxAtLeast('med') || !hasGsap() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const r = el.getBoundingClientRect();
  if(!landed){ const t0 = el.querySelector('.card-tile'); if(t0) gsap.fromTo(t0, {y: enemy ? -90 : -70, scale:1.25, opacity:.2}, {y:0, scale:1, opacity:1, duration:.42, ease:'power3.in', clearProps:'transform,opacity'}); }
  setTimeout(()=>{ try{ const cur = boardCardEl(uidKey0) || el; if(!cur || !cur.isConnected) return; const q0 = cur.getBoundingClientRect(); if(!q0.width) return;
    document.querySelectorAll('.leader-arrive-ribbon').forEach(x=>{ if(x.dataset.uid === String(uidKey0)) x.remove(); });
    const rb = document.createElement('div'); rb.className = 'leader-arrive-ribbon' + (enemy ? ' is-enemy' : ''); rb.dataset.uid = String(uidKey0); rb.setAttribute('aria-hidden', 'true'); rb.textContent = '👑 Leader';
    document.body.appendChild(rb);
    const at = ()=>{ const c2 = boardCardEl(uidKey0); if(!c2 || !c2.isConnected) return; const q = c2.getBoundingClientRect(); if(!q.width) return; rb.style.left = (q.left + q.width/2) + 'px'; rb.style.top = (q.bottom - 4) + 'px'; };
    at(); gsap.ticker.add(at);
    gsap.timeline({onComplete:()=>{ gsap.ticker.remove(at); rb.remove(); }})
      .fromTo(rb, {xPercent:-50, yPercent:-50, scale:.3, opacity:0}, {scale:1, opacity:1, duration:.26, ease:'back.out(2.6)'})
      .to(rb, {opacity:0, y:8, duration:.45, ease:'power1.in'}, '+=1.15'); }catch(e){} }, landed ? 60 : 420);
  setTimeout(()=>{ const cur = boardCardEl(uidKey0) || el; if(!cur || !cur.isConnected) return; const q = cur.getBoundingClientRect(); if(!q.width) return;
    const ring = document.createElement('div'); ring.className = 'leader-ring' + (enemy ? ' is-enemy' : ''); ring.setAttribute('aria-hidden', 'true');
    ring.style.cssText = `left:${q.left + q.width/2}px; top:${q.top + q.height/2}px; width:${q.width}px; height:${q.width}px;`;
    const ring2 = ring.cloneNode(); ring2.classList.add('is-late');
    const flash = document.createElement('div'); flash.className = 'leader-flash' + (enemy ? ' is-enemy' : ''); flash.setAttribute('aria-hidden', 'true');
    flash.style.cssText = `left:${q.left + q.width/2}px; top:${q.top + q.height/2}px; width:${q.width*1.8}px; height:${q.height*1.5}px;`;
    document.body.append(flash, ring, ring2); setTimeout(()=>{ ring.remove(); ring2.remove(); flash.remove(); }, 1300);
    try{ SoundKit.pitchChime && SoundKit.pitchChime(); }catch(e){}
    if(big || opts.fromHand) battlefieldShake(Math.max(big ? 0.35 : 0.22, shakeStrengthForArrival(hp)));
  }, landed ? 0 : 420);
  const rm = document.getElementById('rowMine'), re = document.getElementById('rowEnemy'), bfr = (document.querySelector('.battlefield')||el).getBoundingClientRect();
  const midY = (rm && re) ? (re.getBoundingClientRect().bottom + rm.getBoundingClientRect().top)/2 : bfr.top + bfr.height/2;
  const beam = document.createElement('div'); beam.className = 'throne-beam' + (enemy ? ' is-enemy' : ''); beam.setAttribute('aria-hidden','true');
  const reach = enemy ? Math.max(r.height*0.6, midY - Math.max(bfr.top, r.top - r.height*0.6)) : Math.max(r.height*0.6, (r.top + r.height) - midY);
  beam.style.cssText = enemy ? `left:${r.left + r.width/2}px; top:${Math.max(bfr.top, r.top - r.height*0.6)}px; width:${r.width*1.3}px;`
                             : `left:${r.left + r.width/2}px; top:${r.top + r.height}px; width:${r.width*1.3}px;`;
  const crown = document.createElement('div'); crown.className = 'throne-crown' + (enemy ? ' is-enemy' : ''); crown.textContent = '👑'; crown.setAttribute('aria-hidden','true');
  crown.style.cssText = `left:${r.left + r.width/2}px; top:${r.top}px;`;
  document.body.append(beam, crown); leaderThroneVfx.live[String(uidKey0)] = crown;
  const uidKey = (uid && uid.nodeType) ? uid.getAttribute('data-uid') : uid;
  const follow = ()=>{ const cur = (uidKey != null && boardCardEl(uidKey)) || el; if(!cur || !cur.isConnected) return; const q = cur.getBoundingClientRect(); if(!q.width) return;
    beam.style.left = (q.left + q.width/2) + 'px'; beam.style.top = (enemy ? Math.max(bfr.top, q.top - q.height*0.6) : q.top + q.height) + 'px'; crown.style.left = (q.left + q.width/2) + 'px'; crown.style.top = q.top + 'px'; };
  gsap.ticker.add(follow); setTimeout(()=> gsap.ticker.remove(follow), 2600);
  gsap.timeline({onComplete:()=> beam.remove()})
    .fromTo(beam, {height:0, opacity:0}, {height:reach, opacity:1, duration:.35, ease:'power2.out'})
    .to(beam, {opacity:0, duration:.6, delay:enemy ? .6 : .35, ease:'power1.in'});
  if(enemy){ try{ shakeEl(el); }catch(e){} }
  gsap.timeline({onComplete:()=> crown.remove()})
    .fromTo(crown, {y:-70, opacity:0, scale:1.6}, {y:-14, opacity:1, scale:1, duration:.45, delay:.2, ease:'bounce.out'})
    .to(crown, {y:-30, opacity:0, duration:.5, delay:.5, ease:'power1.in'});
}
function featherBurst(el){
  if(!fxAtLeast('med')) return;
  if(!el || !hasGsap() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const r = el.getBoundingClientRect();
  const ps = []; for(let i = 0; i < 5; i++){ const p = document.createElement('span'); p.className = 'feather-puff'; p.textContent = '🪶'; p.setAttribute('aria-hidden','true'); p.style.opacity = '1'; document.body.appendChild(p); ps.push(fxShown(p)); }
  fix3GsapPrime(ps);
  for(let i = 0; i < 5; i++){
    const p = ps[i];
    const x = r.left + r.width*(0.25 + Math.random()*0.5), y = r.top + r.height*(0.3 + Math.random()*0.3), dir = Math.random() < .5 ? -1 : 1;
    gsap.set(p, {x, y, opacity:1, rotation:Math.random()*360, scale:.7 + Math.random()*.4});
    gsap.to(p, {x:`+=${dir*(30 + Math.random()*40)}`, y:`-=${15 + Math.random()*25}`, rotation:`+=${dir*90}`, duration:.35, ease:'power2.out'});
    gsap.to(p, {x:`+=${-dir*(20 + Math.random()*20)}`, y:`+=${55 + Math.random()*35}`, rotation:`+=${-dir*140}`, opacity:0, duration:1.1, delay:.33, ease:'sine.inOut', onComplete:()=> p.remove()});
  }
}
function irrSkillName(p){ if(!p) return 'a skill'; if(p.key === 'trigger') return 'a trigger'; const pd = PASSIVE_DEFS.find(x=> x.key === p.key); return pd ? pd.label : p.key; }
function pillTipHTML(head, lines){ return `<b class="pt-h">${escapeHtml(head)}</b>${(lines||[]).filter(Boolean).map(t=> `<span class="pt-l">${keywordizeHTML(escapeHtml(t))}</span>`).join('')}`; }
function phasePillHTML(m){
  const phase = (dayNightOn(m) && matchPhaseMatters(m)) ? m.engine.getPhase() : null; if(!phase) return '';
  const PL = (m.engine && m.engine.getPhaseLen) ? m.engine.getPhaseLen() : 3;
  const zs = (m.engine && m.engine.getZeitStart) ? m.engine.getZeitStart() : null, rr0 = zs != null ? Math.max(0, (m.round||1) - zs) : Math.max(1, m.round||1) - 1;
  const si = (m.engine && m.engine.phaseStepInfo && phase !== 'twilight') ? m.engine.phaseStepInfo(m.round||1) : null;
  const roundInPhase = si ? si.idx : (rr0 % PL) + 1, phaseRounds = si ? si.len : PL;
  const pmode = (m.engine && m.engine.getPhaseMode) ? m.engine.getPhaseMode() : 'cycle', cycling = pmode==='cycle' || pmode==='nightFirst';
  const phName = phase==='night' ? _t('Night') : phase==='twilight' ? 'Twilight' : _t('Day');
  const moon = phase === 'night' && m.engine.moonPhase && matchHasMoonCards(m) ? (MOON_PHASES[m.engine.moonPhase()] || MOON_PHASES[0]) : null;
  const phIco = moon ? moon[0] : phase==='night' ? '🌙' : phase==='twilight' ? '🌆' : '☀️';
  const lines = [cycling ? (si && si.uneven ? VOLCANO_GLOW_TEXT(si.day, si.night) : `Night and Day alternate every ${PL} days.`) : pmode === 'realtime' ? 'Night and Day follow your clock.' : `${phName} all match.`].concat(moon ? [moon[1] + '.'] : [])
    .concat(phase === 'day' && cycling ? ['Draw +1 on Day.'] : []);
  return bfPillHTML('phase-' + phase, phIco, phName, cycling ? `${roundInPhase}/${phaseRounds}` : '', pillTipHTML(phName, lines), (cycling ? `${phName}, round ${roundInPhase} of ${phaseRounds}` : phName) + (moon ? ', ' + moon[1] : ''), phase === 'day' ? null : 'bf:' + phase, phase);
}
function suddenDeathPillHTML(m){
  if(!m || m.over || !suddenDeathSky(m)) return '';
  const st = m.round >= SUDDEN_DEATH_CASTLE_ROUND && !(m.mode==='raidOnline' || m.mode==='raidOffline') ? 2 : 1;
  const lines = [_t('Any hit on a unit kills it, even one Armor would stop.')].concat(st >= 2 ? [_t('Any damage to a bramble destroys it.')] : [`From round ${SUDDEN_DEATH_CASTLE_ROUND}, any damage to a bramble destroys it.`]);
  const name = st >= 2 ? _t('Sudden death II') : _t('Sudden death');
  return bfPillHTML('sd-pill sd-' + st, st >= 2 ? '☠️☠️' : '☠️', name, '', pillTipHTML(name, lines), name, 'bf:sd' + st);
}
function fieldCondHoverHTML(key){
  const m = matchState; if(!m) return '';
  const fr = matchFieldRules(m) || {}, rows = matchFieldCondRows(m, fr).filter(r=> !key || r.key === key);
  if(!rows.length) return '';
  const head = rows.length === 1 ? `${rows[0].icon} ${rows[0].name}` : 'Environment';
  const r0 = rows[0], card1 = rows.length === 1 ? `<div class="env-hover-card">${matchFieldTileHTML({id:'__fieldcond', name: r0.name.replace(/ · .*$/, ''), icon: r0.icon, art: fieldArtOf(fieldArtKeyOfRow(r0, fr)), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: ''}}, `field-cond env-card biome-${fieldEnvBiome(r0.key)}`, 'aria-hidden="true"', `<div class="env-ribbon" aria-hidden="true">Environment</div>`)}</div>` : '';
  return `<div class="field-hover env-hover">${card1}<div class="fh-head"><span class="fh-ico" aria-hidden="true">🌿</span><b>${escapeHtml(head.trim())}</b></div><ul class="fcr-list">${fieldRowsListHTML(rows)}</ul></div>`;
}
function coldWaveVfx(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || reducedMotion() || !fxAtLeast('low')) return 0;
  const w = document.createElement('div'); w.className = 'cold-wave frost-lv' + frostLevelOf(m); w.setAttribute('aria-hidden', 'true');
  bf.appendChild(w); setTimeout(()=> w.remove(), 900);
  try{ SoundKit.swipeTone && SoundKit.swipeTone(); }catch(e){}
  return 480;
}
function tutLessonBoard(m){
  if(!m || m.mode !== 'tutorial' || (m.tutorialStage||1) >= 2 || m._aiActedRound !== m.round) return false;
  const mine = allCardsOnBoard(m.players[1]).filter(c=> c.hp > 0 && !c.gap); if(mine.length < 2) return false;
  let faced = 0, open = 0; mine.forEach(c=>{ const f = facingOf(m, c.uid); if(f && f.foes.length) faced++; else open++; });
  return faced >= 1 && open >= 1;
}
function pitchLessonMine(m){ return m.players[viewerHandPid(m)]; }
function hideCoachTip(){
  dropCoachPhantom();
  tutorialLock = null;
  if(coachShield){ coachShield.remove(); coachShield = null; }
  if(!coachOpen) return;
  clearInterval(coachOpen.tick); coachOpen.el.remove();
  if(coachOpen.tip && coachOpen.tip.id === 'g-combat'){ tutCombatLinesSig = ''; try{ clearFacing(); }catch(e){} }
  if(coachOpen.spot) coachOpen.spot.remove(); if(coachOpen.pointer) coachOpen.pointer.remove();
  const a = coachOpen.anchorEl; if(a) a.classList.remove('coach-anchor','coach-locked');
  document.querySelectorAll('.coach-also').forEach(e=> e.classList.remove('coach-anchor', 'coach-also'));
  if(coachOpen.fadeT) clearTimeout(coachOpen.fadeT);
  document.querySelectorAll('.pitch-nudge').forEach(e=> e.remove());
  coachOpen = null; stackLater();
  coachLastClosedAt = Date.now();
  try{ if(matchState && matchState.mode === 'tutorial'){ const m = matchState; setTimeout(()=>{ if(matchState === m && !m.over && !coachOpen) maybeShowCoachTip(); }, COACH_TIMED_GAP_MS + 60); } }catch(e){}
}
function ui16LookOf(kind, id){ const L = UI16_LOOKS[kind] || []; return L.find(x=> x.id === id) || L[0]; }
function cos2Boot(){
  COS.migrateAvatar(loadAvatar());
  try{ expCosSync(); }catch(e){}
  const r = COS.catchUp(cos2Ctx()), n = r.granted.length + r.packs.length;
  cos2SyncAvatar();
  if(n && !cos2Toasted){ cos2Toasted = true; showToast(TX('ui.cos2-toast-catchup', {n}), 'ok'); }
}
function cos2OpenWardrobe(tab){
  if(tab && COS2_CAT_TX[tab]) cos2Tab = tab;
  let ov = document.getElementById('cos2Overlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'cos2Overlay'; ov.className = 'modal-overlay cos2-overlay'; document.body.appendChild(ov);
    ov.addEventListener('click', cos2WardrobeClick); ov.addEventListener('change', cos2WardrobeChange);
    ov.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); cos2CloseWardrobe(); } }); }
  ov.hidden = false; cos2RenderWardrobe();
  setTimeout(()=>{ const t = ov.querySelector('.cos2-tab.is-on'); if(t){ try{ t.scrollIntoView({block: 'nearest', inline: 'center'}); }catch(e){} t.focus({preventScroll: true}); } }, 30);
}
function randomOpponentAvatar(rnd){
  const r = rnd || Math.random; const chars = AVATAR_CHARACTERS.slice(0,3);
  return {character: chars[Math.floor(r()*chars.length)].id, color: AVATAR_COLORS[Math.floor(r()*AVATAR_COLORS.length)].id, title: AVATAR_TITLES[Math.floor(r()*3)].id};
}
function rankLessonHTML(m){
  return '';
  if(!m || m.mode !== 'conquest' || !m.conquestRankEarned || m.adminTest) return '';
  if(m._rankLesson === undefined){
    m._rankLesson = null;
    const r = m.conquestRankEarned, L = /^F+$/.test(r) ? null : RANK_LESSONS[r];
    const flags = loadDialogueFlags();
    if(L && !flags['rankLesson:' + r]){
      m._rankLesson = r;
      const ladder = ['A','S','SS','SSS'], at = ladder.indexOf(r);
      (at >= 0 ? ladder.slice(0, at + 1) : [r]).forEach(x=> setDialogueFlag('rankLesson:' + x, true));
    }
  }
  const r = m._rankLesson; if(!r) return '';
  const L = RANK_LESSONS[r];
  return `<div class="wl-rank-lesson ${L.cheer ? 'is-cheer' : ''}" role="status"><div><b>${L.cheer ? '🎉 ' : ''}${escapeHtml(L.t)}</b><p>${escapeHtml(L.d)}</p></div></div>`;
}
function towerResultsFloor(m){
  if(!m || !m.conquestNode) return 0;
  let r = null; try{ r = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId); }catch(e){}
  return r && r.node && r.node.tower ? (r.node.floor | 0) : 0;
}
function rewardsPanelHTML(m){
  const secs = [];
  const reward = m.conquestRewardEarned;
  const wonIds = m.rewardCardIds || m.conquestCardsEarned || [];
  const eggCards = wonIds.filter(id=> isEggRewardCard(getCardDefs()[id]));
  const cards = wonIds.filter(id=> !eggCards.includes(id));
  const baseCopyIds = ((m.conquestBaseGrowth && m.conquestBaseGrowth.copies) || []).filter(id=> getCardDefs()[id]);
  const firstSeen = m._ui23Seen ? new Set(wonIds.filter(id=> !m._ui23Seen.has(id))) : new Set(m.discoveredThisMatch || []);
  const firstGot = new Set(m._ui23Owned ? wonIds.filter(id=> !m._ui23Owned.has(id)) : []);
  const castles = rewardCastleDrops(m);
  const pl2Mat = Object.entries(m.conquestMateriaEarned || {}).filter(([id])=> getCardDefs()[id]);
  const res3EggId = m.conquestEggDrop ? res3EggCardId(m.conquestEggDrop) : null, res3Baby = m.conquestBabyEarned ? res3BabyCardDef(m.conquestBabyEarned) : null;
  if(cards.length || castles.length || baseCopyIds.length || eggCards.length || pl2Mat.length || res3EggId || res3Baby){
    const defs = getCardDefs();
    const deckable = cards.filter(id=> rewardWorthDeckPrompt(id));
    const rr = m.conquestRankEarned && /^[A-Z]+$/.test(m.conquestRankEarned) ? m.conquestRankEarned : 'S', rankWon = new Set([m.conquestRareFind, m.conquestCardDrop].filter(Boolean));
    const ribbon = `<span class="pl2-rr" aria-label="${escapeAttr(TX('ui.pl2-rank-reward', {rank: rr}))}"><span class="rank-hex rank-${rr}" aria-hidden="true"><i></i><b>${rr}</b></span><span aria-hidden="true">${escapeHtml(TX('ui.pl2-reward'))}</span></span>`;
    const tiles = [];
    const add = (key, d, html)=> tiles.push({key, name: d ? d.name : key, html, copy: d ? cardTileHTML(d, {inPlay:true, size:'full'}) : ''});
    cards.slice().sort((x, y)=> (rankWon.has(y) ? 1 : 0) - (rankWon.has(x) ? 1 : 0)).forEach(id=>{ if(!defs[id]) return; const special = rankWon.has(id);
      add(id, defs[id], `<div class="rw-card is-unlock${firstSeen.has(id) || firstGot.has(id) ? ' is-first-seen' : ''}${special ? ' pl2-rank-reward' : ''}" data-tip="${escapeAttr(TX('results.now-in-your-collection', {v1: escapeAttr(defs[id].name)}))}">${cardTileHTML(defs[id], {inPlay:true, size:'full'})}<span class="rw-lock" aria-hidden="true"><i class="l">🔒</i></span>${ui23CardTagsHTML(firstSeen.has(id), firstGot.has(id), 'rw-new')}${special ? ribbon : ''}</div>`); });
    baseCopyIds.forEach(id=> add(id, defs[id], `<div class="rw-card is-unlock rw-base-copy" data-tip="${escapeAttr(TX('results.now-in-your-collection', {v1: escapeAttr(defs[id].name)}))}">${cardTileHTML(defs[id], {inPlay:true, size:'full'})}</div>`));
    castles.forEach(c=> add('castle:' + c.id, CHARACTER_DEFS[c.id], rewardCastleCardHTML(c)));
    eggCards.forEach(id=>{ const d = defs[id]; if(d) add(id, d, `<div class="rw-card pl2-won rw-egg-card res3-nest-card is-egg" data-tip="${escapeAttr(eggCardRewardNote())}">${cardTileHTML(d, {inPlay:true, size:'full'})}</div>`); });
    if(res3EggId){ const d = defs[res3EggId]; add('egg:' + m.conquestEggDrop, d, `<div class="rw-card pl2-won res3-nest-card is-egg" data-tip="${escapeAttr(eggNeedsNestNote() || TX('results.it-s-in-your-pack-place'))}">${cardTileHTML(d, {inPlay:true, size:'full'})}</div>`); }
    if(res3Baby){ const bi = babyRewardInfo(m.conquestBabyEarned); add('baby:' + bi.type, res3Baby, `<div class="rw-card pl2-won res3-nest-card is-baby" data-baby-type="${escapeAttr(bi.type)}" data-tip="${escapeAttr(escapeHtml(bi.icon) + ' ' + TX('results.fix3-rescued-baby', {type: bi.name.toLowerCase()}) + '. ' + TX('results.it-s-safe-in-your-nest', {v1: bi.name}))}">${cardTileHTML(res3Baby, {inPlay:true, size:'full'})}</div>`); }
    pl2Mat.forEach(([id, n])=>{ for(let k = 0; k < Math.max(1, n|0); k++) add(id, defs[id], `<div class="rw-card pl2-won rw-materia-card" data-tip="${escapeAttr(TX('results.materia-for-the-blacksmith-forge'))}">${cardTileHTML(defs[id], {inPlay:true, size:'full'})}</div>`); });
    secs.push(`<div class="rw-sec rw-unlocks"><div class="rw-head">${TX('results.cards-won')}</div>${res3FanHTML(tiles, 'won')}
      ${tabOpen('deck') && deckable.length ? `<button type="button" class="btn small rw-to-deck" id="wlToDeckBtn" title="${escapeAttr(TX('results.open-your-deck-to-swap-in', {plural_them: deckable.length===1?'it':'them'}))}">${TX('results.put-in-my-deck', {plural_them: deckable.length===1?'it':'them'})}</button>` : ''}</div>`);
  }
  const seen = (m.discoveredThisMatch||[]).filter((id, i, a)=> a.indexOf(id)===i && !wonIds.includes(id));
  const openRows = [], newMaps = [];
  if(m.mode==='tutorial' && m.winner===1){
    const t2 = (m.tutorialStage||1) >= 2;
    openRows.push(`<span class="rw-act">${t2 ? TX('results.conquest-map') : TX('results.tutorial-part-2')}</span>`);
  } else (m.unlockedActivities||[]).forEach(a=>{ if(a.mapId){ newMaps.push(a.mapId); return; } openRows.push(`<span class="rw-act" tabindex="0" data-tip="${escapeAttr(a.tip)}">${a.icon} ${escapeHtml(a.label)}</span>`); });
  const mapBanners = newMaps.map(id=> res3MapBannerHTML(id, (m.unlockedFights||[]).filter(f=> f.mapId === id).length)).join('');
  const fightsShown = (m.unlockedFights||[]).filter(f=> !newMaps.includes(f.mapId));
  const fightRow = fightsShown.length && m.mode!=='tutorial' ? fightsShown.map(f=>{ const n = f.node; const e = n.kind === 'tutorial' ? 0 : fightEnergyCost(f.mapId, n);
      return `<span class="rw-node kind-${n.kind}" tabindex="0" data-tip="${escapeAttr(TX('results.hp', {name: n.name, v2: KIND_LABEL[n.kind]||n.kind, hqHp: skirmishCastle(n).total, v4: e?` · ${e}⚡`:'', v5: n.flavor?'. '+n.flavor:''}))}"><span>${n.icon}</span></span>`; }).join('') : '';
  if(seen.length){
    const defs = getCardDefs(), tiles = seen.filter(id=> defs[id]).map(id=> ({key:id, name:defs[id].name, copy:'', html:`<div class="rw-card is-seen" data-tip="${escapeAttr(TX('results.now-in-your-codex', {v1: escapeAttr(defs[id].name)}))}">${cardTileHTML(defs[id], {inPlay:true, size:'compact'  })}<span class="rw-new" aria-hidden="true">${TX('results.new')}</span></div>`}));
    if(tiles.length) secs.push(`<div class="rw-sec rw-seen-cards"><div class="rw-head">${TX('results.new-cards-seen')}</div>${res3FanHTML(tiles, 'seen')}</div>`);
  }
  if(openRows.length || fightRow || mapBanners){
    secs.push(`<div class="rw-sec rw-seen"><div class="rw-head">${TX('results.unlocked')}</div>${mapBanners}${openRows.length || fightRow ? `<div class="rw-row rw-open-row">${openRows.join('')}${fightRow}</div>` : ''}</div>`);
  }
  const packRefs = [];
  if(m.conquestFactionPack) packRefs.push({kind:'faction', id:m.conquestFactionPack});
  if(m.conquestPackEarned && FACTION_PACKS[m.conquestPackEarned]) packRefs.push({kind:'faction', id:m.conquestPackEarned});
  if(m.conquestFreePack) packRefs.push({kind:'free', id:m.conquestFreePack});
  (m.conquestEndPacks || []).forEach(r=> packRefs.push(r));
  const packInfos = packRefs.map(rewardPackInfo).filter(Boolean);
  const heldInfo = m.conquestPackHeld ? rewardPackInfo({kind:'free', id:m.conquestPackHeld}) : null;
  const packGroups = []; packInfos.forEach(pi=>{ const g = packGroups.find(x=> x.pi.id === pi.id && x.pi.name === pi.name); if(g) g.n++; else packGroups.push({pi, n: 1}); });
  const packRow = (packInfos.length || heldInfo) ? `<div class="rw-pack-row">${packGroups.map(({pi, n})=> `<div class="rw-pack-art${n > 1 ? ' ui23-pack-stack' : ''}" style="--n:${Math.min(3, n - 1)}" data-tip="${escapeAttr(TX('ui.ui23-pack-tip', {name: pi.name.replace(/^Free /, '')}))}">${rewardPackBoosterHTML(pi)}<b>${escapeHtml(pi.name.replace(/^Free /, '') + (n > 1 ? ` (${n})` : ''))}</b></div>`).join('')}${heldInfo ? `<div class="rw-pack-art is-held" data-tip="${escapeAttr(TX('results.packs-open-once-the-armoury-camp'))}">${TX('results.opens-with-the-armoury', {v1: rewardPackBoosterHTML(heldInfo), name: escapeHtml(heldInfo.name)})}</div>` : ''}</div>` : '';
  const cur = [];
  if(reward && reward.gold>0) cur.push(['gold', reward.gold]);
  if(reward && reward.dust>0) cur.push(['dust', reward.dust]);
  if(m.conquestGemsEarned) cur.push(['gems', m.conquestGemsEarned]);
  if(m.conquestMetalEarned) cur.push(['metal', m.conquestMetalEarned]);
  if(m.conquestBlossomsEarned) cur.push(['blossoms', m.conquestBlossomsEarned]);
  if(m.conquestFoodEarned) cur.push(['food', m.conquestFoodEarned]);
  const bg = m.conquestBaseGrowth, bgDust = (bg && bg.dust) || 0;
  if(bgDust && !cur.some(c=> c[0]==='dust')) cur.push(['dust', 0]);
  for(let i = cur.length - 1; i >= 0; i--) if(!(+cur[i][1] > 0) && !(cur[i][0] === 'dust' && bgDust)) cur.splice(i, 1);
  const acts = [];
  if(m.loot1 && m.loot1.paid && m.loot1.gold > 0) acts.push(`<span class="rw-act rw-loot1" role="img" aria-label="${escapeAttr(TX('results.loot1-tip') + ': ' + _t(CURRENCY_META.gold.label) + ' +' + m.loot1.gold)}" data-tip="${escapeAttr(TX('results.loot1-tip'))}"><span aria-hidden="true">🧲 ${CURRENCY_META.gold.glyph} +${m.loot1.gold}</span></span>`);
  if(m.conquestKibbleEarned) acts.push(`<span class="rw-act rw-kibble" data-tip="${escapeAttr(TX('results.res3-kibble-tip'))  }">${TX('results.kibble-2', {conquestKibbleEarned: m.conquestKibbleEarned})}</span>`);
  if(m.conquestKitItem && ITEM_DEFS[m.conquestKitItem.id]){ const kd = ITEM_DEFS[m.conquestKitItem.id];
    acts.push(`<span class="rw-act rw-kit rw-icon-only" role="img" aria-label="${escapeAttr(kd.name)}" data-tip="${escapeAttr(kd.name + ': ' + kd.desc)}"><span class="rw-kit-bag" aria-hidden="true"></span>${kd.icon}</span>`); }
  (m.conquestItemTokens || []).forEach(t=>{ const T = REWARD_TOKENS[t]; if(!T) return;
    { const nm = t === 'energyCapsule' ? TX('results.eb-capsule', {n: ENERGY_CAPSULE_AMOUNT}) : _t(T.label);
      acts.push(`<span class="rw-act rw-kit rw-token rw-icon-only" role="img" aria-label="${escapeAttr(nm)}" data-tip="${escapeAttr(nm + ': ' + (t === 'energyCapsule' ? TX('results.eb-capsule-tip', {n: ENERGY_CAPSULE_AMOUNT}) : TX('results.eb-ticket-tip')))}">${T.icon}</span>`); } });
  if(m.conquestBossKitItem && ITEM_DEFS[m.conquestBossKitItem.id]){ const kd = ITEM_DEFS[m.conquestBossKitItem.id];
    acts.push(`<span class="rw-act rw-kit rw-icon-only" role="img" aria-label="${escapeAttr(kd.name)}" data-tip="${escapeAttr(kd.name + ': ' + kd.desc)  }"><span class="rw-kit-bag" aria-hidden="true"></span>${kd.icon}</span>`); }
  if(m.conquestEggDrop && !res3EggId){ const ek = EGG_KINDS[m.conquestEggDrop] || {}, noNest = eggNeedsNestNote();
    acts.push(`<span class="rw-act rw-egg" data-tip="${escapeAttr(noNest || TX('results.it-s-in-your-pack-place'))}">${ek.icon || '🥚'} ${escapeHtml(TX('ui.rw4-got-egg'))}</span>`); }
  if(m.dungeonOutcome && m.dungeonOutcome.won) acts.push(`<span class="rw-act rw-dkey" data-tip="${escapeAttr(dungeonKeyRuleText())}">${escapeHtml(TX('ui.dungeon-keys-left', {n: dungeonTicketsLeft()}))}</span>`);
  const itemsHTML = `${bgDust ? `<span class="rw-dust-cards" data-tip="${escapeAttr(TX('results.your-base-cards-had-nothing-left'))}">${(bg.dustSlots && bg.dustSlots.length ? bg.dustSlots : [{id:null, dust:bgDust}]).map(s=>{ const d = s.id && getCardDefs()[s.id]; return `<span class="rw-dust-card" data-dust="${s.dust}">${d ? cardTileHTML(d, {inPlay:true}) : '<span class="rw-dust-back bw-back bk-unit" aria-hidden="true"></span>'}</span>`; }).join('')}</span>` : ''}${''  }${m.conquestScaleEarned ? `<span class="hud-pill rank-bonus-pill rw-scale" data-tip="${escapeAttr(m.conquestScaleEarned.line)}">${TX('results.dragon-scale', {index: m.conquestScaleEarned.index, total: m.conquestScaleEarned.total})}</span>` : ''}${m.conquestMateriaEarned ? Object.entries(m.conquestMateriaEarned).filter(([id])=> !getCardDefs()[id]  ).map(([id, n])=>{ const md = getCardDefs()[id] || {}; return `<span class="hud-pill rw-materia" data-tip="${escapeAttr(TX('results.materia-for-the-blacksmith-forge'))}">${md.icon||'💠'} ${n} ${escapeHtml(md.name||id)}</span>`; }).join('') : ''}${m.conquestBaseGrowth ? (()=>{ const g = m.conquestBaseGrowth, defs = getCardDefs(); return g.levels.map(x=> `<span class="hud-pill rw-base-grow" data-tip="${escapeAttr(TX('results.a-base-card-in-your-deck'))}">${TX('results.lv', {v1: escapeHtml((defs[x.id]||{}).name||x.id), to: x.to})}</span>`).join('')  ; })() : ''}`;
  const eggNote = eggCards.length ? eggCardRewardNote() : m.conquestEggDrop ? eggNeedsNestNote() : '';
  if(packRow) secs.push(`<div class="rw-sec rw-packs">${packRow}</div>`);
  if(cur.length || acts.length || itemsHTML){
    secs.push(`<div class="rw-sec rw-cheer rw-rewards"><div class="rw-head">${TX('results.rewards')}</div>${cur.length ? `<div class="rw-row rw-cur-row">${cur.map(([k,n])=>{ const meta = CURRENCY_META[k]||{}; return `<span class="hud-pill cur-pill rw-cur" data-cur="${escapeAttr(k)}" data-tip="${k === 'blossoms' ? escapeAttr(TX(m.conquestBlossomsLoss ? 'results.econ1-blossoms-loss' : 'results.econ1-blossoms-win'))   : escapeAttr(meta.label||k)}${reward&&k!=='metal'&&k!=='blossoms'?(reward.isFirstClear?(' ' + TX('results.first-clear-bonus')):(' ' + TX('results.repeat-clear-payout'))):''}">${meta.glyph||''} ${k==='dust' && bgDust ? `<span class="reward-count" data-target="${n}" data-bonus="${bgDust}">+${n}</span>` : rewardCountSpan(n)}<span class="cur-label">${escapeHtml(k === 'blossoms' ? TX('ui.econ1-blossoms') : (meta.label||k))}</span></span>`; }).join('')}</div>` : ''}${itemsHTML || acts.length ? `<div class="rw-row rw-item-row">${itemsHTML}${acts.join('')}</div>` : ''}${eggNote ? `<p class="panel-sub rw-egg-note">${escapeHtml(eggNote)}</p>` : ''}</div>`);
  }
  if(!secs.length) return '';
  const isCardSec = x=> x.startsWith('<div class="rw-sec rw-unlocks"') || x.startsWith('<div class="rw-sec rw-seen-cards"') || x.startsWith('<div class="rw-sec rw-packs"');
  const cardSecs = secs.filter(isCardSec), rest = secs.filter(x=> !isCardSec(x));
  if(cardSecs.length && rest.length){
    return `<div class="rw-panel winloss-conquest-rewards has-split"><div class="rw-half rw-half-cards res3-col">${cardSecs.join('')}</div><div class="rw-half rw-half-side">${rest.join('')}</div></div>`;
  }
  return `<div class="rw-panel winloss-conquest-rewards">${secs.join('')}</div>`;
}
function playEarthquake(tier){
  const el = document.querySelector('.battlefield');
  if(!el) return;
  el.classList.remove('earthquake', 'earthquake-big'); void el.offsetWidth;
  el.classList.add('earthquake'); if(tier >= 4) el.classList.add('earthquake-big');
  setTimeout(()=> el.classList.remove('earthquake', 'earthquake-big'), 500);
}
function FX7_C(x, y, sc, op){ return {transform:`translate(${x}px, ${y}px) scale(${sc})`, opacity:op}; }
function fx9CardHost(el, ms, cls){
  const card = el && el.closest ? (el.closest('.board-card') || el) : null; if(!card || !card.isConnected) return null;
  const h = document.createElement('div'); h.className = 'fx9-host' + (cls ? ' ' + cls : ''); h.setAttribute('aria-hidden', 'true');
  card.appendChild(h); setTimeout(()=> h.remove(), ms || 1200); return h;
}
function washPushVfx(ev){
  try{ SoundKit.splash && SoundKit.splash(); }catch(e){}
  afterSettle(ev.targetUid, (el, r, row0)=>{
    const host = fxHostAt(el || row0, 2000, r);
    try{ floatText(host, '⏪ +1 Wait', 'debuff wait-push'); }catch(e){}
    if(ev.dmg) setTimeout(()=>{ try{ dnFloat(host, ev.dmg, {type:'water', mods: ev.mods, fit:true}); }catch(e){} }, 260);
    if(ev.spout) eruptionGeyserVfx(host, true); else washSplashVfx(host);
    if(!el) return;
    el.classList.toggle('push-up', !!el.closest('#rowEnemy, [data-row="enemy"]'));
    el.classList.remove('wash-pushed'); void el.offsetWidth; el.classList.add('wash-pushed');
    const wb = el.querySelector('.waitbadge'); if(wb){ wb.classList.remove('wait-bump'); void wb.offsetWidth; wb.classList.add('wait-bump'); }
    setTimeout(()=>{ el.classList.remove('wash-pushed', 'push-up'); if(wb) wb.classList.remove('wait-bump'); }, 1000); });
}
function cometFall(ev, k, host, r){
  const delay = Math.min(1400, k * 110);
  const mult = (matchState && matchState.speedMult) || 1, d = Math.round(delay / Math.max(.5, mult));
  const impact = ()=>{ try{ dnFloat(host, ev.dmg, {type:'heat', mods: ev.mods, fit:true}); }catch(e){}
    const el = boardCardEl(ev.uid); if(el){ el.classList.remove('comet-hit'); void el.offsetWidth; el.classList.add('comet-hit'); setTimeout(()=> el.classList.remove('comet-hit'), 700); try{ shakeEl(el); }catch(e){} }
    try{ const F = window.SkillFX; if(F && F.burst) F.burst(r.left + r.width/2, r.top + r.height*.45, -90, 'fire', 8); }catch(e){}
    try{ SoundKit.hitAt ? SoundKit.hitAt(ev.dmg||2, false) : null; }catch(e){} };
  if(reducedMotion() || !fxAtLeast('low')){ setTimeout(impact, d); return; }
  const c = document.createElement('div'); c.className = 'bw-comet'; c.setAttribute('aria-hidden', 'true');
  const tx = r.left + r.width/2, ty = r.top + r.height*.45, dx = 150 + (k % 3) * 30, dy = 260;
  c.style.cssText = `left:${tx}px; top:${ty}px; --dx:${dx}px; --dy:${dy}px; animation-delay:${d}ms;`;
  document.body.appendChild(c);
  setTimeout(impact, d + 380); setTimeout(()=> c.remove(), d + 900);
}
function fix3GsapBatch(el, start){
  fix3GsapQueue.push([el, start]); if(fix3GsapQueue.length > 1) return;
  const flush = ()=>{ const q = fix3GsapQueue.splice(0); fix3GsapPrime(q.map(x=> x[0])); q.forEach(([e, fn])=>{ try{ if(e.isConnected) fn(e); }catch(err){} }); };
  if(typeof queueMicrotask === 'function') queueMicrotask(flush); else Promise.resolve().then(flush);
}
function floatText(el, text, cls, opts){
  if(!el) return;
  if(floatDetachDepth > 0 && el.closest && el.closest('.board-card[data-uid]')){ const uid = el.closest('.board-card[data-uid]').dataset.uid;
    afterSettle(uid, (e1, r, row0)=>{ try{ floatText(fxHostAt(e1 || row0, 1900, r), text, cls, opts); }catch(e){} }); return; }
  const o = opts || {};
  const f = document.createElement('div');
  let raw = String(text);
  const classes = String(cls || '').split(/\s+/).filter(Boolean);
  const pictoRe = /[\p{Extended_Pictographic}☀-➿️‍⌰]+/gu;
  const isNumber = /^[+-]?\d+$/.test(raw.trim());
  if(isNumber && !o.noIcon && !pictoRe.test(raw)){ const k = classes.find(c=> FLOAT_ICON[c]); if(k) raw = FLOAT_ICON[k] + ' ' + raw; }
  pictoRe.lastIndex = 0;
  const heavyHit = !!o.heavy || (/^-\d+$/.test(String(text)) && Math.abs(parseInt(text, 10)) >= 8 && !cls);
  f.className = 'dmg-float'+(cls?(' '+cls):'')+(heavyHit?' heavy':'');
  { const wc = /\d/.test(raw) ? null : vfxcWordColour(raw); if(wc){ f.classList.add('df-word'); f.style.setProperty('--vp', wc); } }
  const icon = (raw.match(pictoRe) || []).join('').replace(/️/g, '');
  const num = raw.replace(pictoRe, '').trim() || raw;
  const calm = reducedMotion() || !fxAtLeast('low');
  const burst = !calm && /\d/.test(num) && num.length <= 4;
  const gplus = icon === '➕' && window.SkillFX && SkillFX.GREEN_PLUS;
  const ct = o.critEl ? dnCritTint(o.critEl.cls) : null, cg = o.critEl && o.critEl.glyph ? o.critEl.glyph.replace(/\uFE0F/g, '') : '';
  const icoHTML = (o.critEl && cg && icon.endsWith(cg))
    ? (icon.length > cg.length ? `<span class="df-ico">${icon.slice(0, icon.length - cg.length)}</span>` : '') + `<span class="df-ico df-crit-g"${ct ? ` style="--dn-glow:${escapeAttr(ct.glow)}"` : ''}>${cg}</span>`
    : (icon ? `<span class="df-ico${gplus ? ' df-gplus' : ''}">${gplus ? SkillFX.GREEN_PLUS : icon}</span>` : '');
  if(o.critEl) f.style.setProperty('--dn-crit-scale', String(DMG_CRIT_GLYPH_SCALE));
  if(ct){ f.style.setProperty('--g1', ct.g1); f.style.setProperty('--g2', ct.g2); if(ct.edge) f.style.setProperty('--edge', ct.edge); f.classList.add('df-crit-el'); }
  f.innerHTML = (burst ? '<span class="df-burst" aria-hidden="true"></span>' : '') + icoHTML + `<span class="df-num" data-t="${escapeAttr(num)}">${escapeHtml(num)}</span>`
    + (o.post ? `<span class="df-ico df-mod${o.postKey ? ' df-mod-' + o.postKey : ''}">${escapeHtml(o.post)}</span>` : '');
  if(o.fit && typeof EmojiStyle !== 'undefined' && EmojiStyle && EmojiStyle.isActive && EmojiStyle.isActive()) f.querySelectorAll('.df-ico:not(.df-gplus)').forEach(s=>{ try{ s.innerHTML = EmojiStyle.html(s.textContent); }catch(e){} });
  f.dataset.t = raw + (o.post || '');
  const enemyRow = !!el.closest('#rowEnemy, [data-row="enemy"]'), mineRow = !!el.closest('#rowMine, [data-row="mine"]');
  const spread = mineRow ? 13.8 : 12;
  const onBar = !!(el.classList && el.classList.contains('hq-float-anchor'));
  const lane = vfxcLane(el);
  const dx = onBar ? 0 : Math.random()*spread*2 - spread + (lane ? (lane % 2 ? 1 : -1)*Math.ceil(lane/2)*10 : 0);
  const dy0 = vfxcLaneY(el);
  const top0 = o.top0 != null ? o.top0 : enemyRow ? 12 : 40;
  const travel = 1;
  let big = calm ? 1.1 : classes.includes('crit') ? 1.75 : heavyHit ? 1.6 : 1.45;
  { const amt = /^[-+]?\d+$/.test(String(text).trim()) ? Math.abs(parseInt(text, 10)) : 0; if(!calm && amt >= 14) big = Math.max(big, 1.9); else if(!calm && amt > 0 && amt <= 2 && !classes.includes('crit')) big = 1.3; }
  if(o.slam && !calm){ big = Math.max(big, o.slam === 'kill' ? 2.05 : 1.85); f.classList.add('df-slam'); }
  el.appendChild(f);
  if(o.fit) dnFitBatch(el, f, place); else place();
  function place(cw, fw){
  if(o.fit){ try{ if(cw == null){ cw = el.offsetWidth || el.getBoundingClientRect().width; fw = f.offsetWidth; }
    if(cw > 0 && fw > 0){ let fit = (cw * 0.96) / fw;
      if(fit < 1 && f.querySelector('.df-ico')){ f.classList.add('df-tight'); fw = f.offsetWidth || fw; fit = (cw * 0.96) / fw; }
      if(fit < 1){ const fs = parseFloat(getComputedStyle(f).fontSize) || 24; f.style.setProperty('font-size', (fs * fit).toFixed(1) + 'px', 'important'); f.classList.add('df-shrunk'); fw = f.offsetWidth || fw * fit; }
      big = Math.max(1, Math.min(big, cw / fw)); } }catch(e){} }
  const barShift = onBar ? u3ClampOnBar(el, f, big) : 0;
  if(hasGsap()){
    f.style.animation = 'none';
    const b = f.querySelector('.df-burst');
    if(f.animate){ f.style.position = 'absolute'; f.style.left = barShift ? `calc(50% + ${barShift}px)` : '50%'; f.style.top = `calc(${top0}% + ${dy0.toFixed(1)}px)`; f.style.opacity = '0';
      const T = (x, y, sc)=> `translate(-50%, 0) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sc})`, t = travel;
      const a = f.animate([
        {offset:0, opacity:0, transform:T(0, 0, .5), easing:'cubic-bezier(.17,.84,.44,1)'},
        {offset:.103, opacity:1, transform:T(dx*.3, -8*t, big), easing:'cubic-bezier(.2,.9,.3,1.35)'},
        {offset:.25, opacity:1, transform:T(dx*.62, -22*t, .93)},
        {offset:.402, opacity:1, transform:T(dx*.775, -31*t, 1)},
        {offset:.655, opacity:1, transform:T(dx*.97, -40.6*t, 1), easing:'cubic-bezier(.55,.085,.68,.53)'},
        {offset:1, opacity:0, transform:T(dx, -54*t, 1)}], {duration:870, fill:'forwards'});
      a.onfinish = ()=> f.remove(); a.oncancel = ()=> f.remove();
      if(b) b.animate([{transform:'scale(.3) rotate(0deg)', opacity:1, easing:'cubic-bezier(.17,.84,.44,1)'}, {offset:.29, transform:'scale(1.25) rotate(25deg)', opacity:1, easing:'cubic-bezier(.55,.085,.68,.53)'}, {transform:'scale(.9) rotate(40deg)', opacity:0}], {duration:310, fill:'forwards'});
      return; }
    fix3GsapBatch(f, ()=>{
    gsap.set(f, {position:'absolute', left: barShift ? `calc(50% + ${barShift}px)` : '50%', top:`calc(${top0}% + ${dy0.toFixed(1)}px)`, xPercent:-50, x:0, y:0, opacity:0, scale:.5});
    gsap.timeline({onComplete:()=> f.remove()})
      .to(f, {opacity:1, scale:big, y:-8*travel, x:dx*0.3, duration:.09, ease:'power3.out'})
      .to(f, {scale:1, duration:.26, ease:'back.out(3)'})
      .to(f, {y:-42*travel, x:dx, duration:.6, ease:'power1.out'}, '<')
      .to(f, {opacity:0, y:-54*travel, duration:.3, ease:'power1.in'}, '>-0.12');
    if(b){ fix3GsapPrime([b]); gsap.timeline().fromTo(b, {scale:.3, rotation:0, opacity:1}, {scale:1.25, rotation:25, duration:.09, ease:'power3.out'}).to(b, {scale:.9, rotation:40, opacity:0, duration:.22, ease:'power2.in'}); }
    });
  } else {
    f.style.top = enemyRow ? (top0 + dy0*0.5)+'%' : (-6+dy0)+'px';
    if(barShift) f.style.marginLeft = barShift + 'px';
    f.style.setProperty('--dx', dx.toFixed(1)+'px');
    setTimeout(()=> f.remove(), 1150);
  }
  }
}
function cleanseVfx(el){
  if(!el || reducedMotion() || !fxAtLeast('low')) return;
  const tile = el.querySelector('.card-tile') || el; const fx = document.createElement('span'); fx.className = 'cleanse-fx'; fx.setAttribute('aria-hidden','true');
  fx.innerHTML = Array.from({length:7}, (_, k)=> `<i style="left:${10 + k*12}%; animation-delay:${(k%3)*0.08}s"></i>`).join('');
  tile.appendChild(fx); setTimeout(()=> fx.remove(), 1100);
}
function battleToast(text, kind, key){ return battleNotice(escapeHtml(text), {kind, key, text}); }
function spawnArrowProjectile(fromEl, toEl, fire){
  if(!fromEl || !toEl) return;
  const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
  const sx = a.left + a.width/2, sy = a.top + a.height/2;
  const ex = b.left + b.width*(0.38 + Math.random()*0.24), ey = b.top + b.height*(0.36 + Math.random()*0.28);
  const ang = Math.atan2(ey - sy, ex - sx) * 180 / Math.PI;
  const el = document.createElement('div'); el.className = 'arrow-proj' + (fire ? ' is-fire' : ''); el.setAttribute('aria-hidden', 'true');
  const src = fire ? (FIRE_ARROW_PNG || ARROW_PNG) : ARROW_PNG;
  el.innerHTML = src ? `<img src="${src}" alt="">` : '<span class="arrow-fallback">➶</span>';
  document.body.appendChild(el);
  const ms = arrowFlightMs(), W = 53, H = 19;
  if(!hasGsap()){ setTimeout(()=> el.remove(), ms); return; }
  gsap.set(el, {x:sx - W/2, y:sy - H/2, rotation:ang, opacity:1, scaleX:.7});
  const tl = gsap.timeline({onComplete:()=> el.remove()});
  tl.to(el, {x:ex - W*0.85, y:ey - H/2, scaleX:1.12, duration:ms/1000, ease:'power2.in'})
    .set(el, {scaleX:1})
    .to(el, {rotation: ang + (Math.random()*10 - 5), duration:.06, ease:'power1.out'})
    .to(el, {opacity:0, duration:.32, delay:.22, ease:'power1.in'});
  if(fire){
    for(let i = 0; i < 6; i++){
      const e = document.createElement('span'); e.className = 'arrow-ember'; document.body.appendChild(e);
      const t = (i + 1) / 7;
      gsap.set(e, {x: sx + (ex - sx)*t - 3, y: sy + (ey - sy)*t - 3, opacity:0, scale:1});
      gsap.to(e, {opacity:1, duration:.05, delay: ms/1000*t});
      gsap.to(e, {y:`-=${14 + Math.random()*14}`, x:`+=${Math.random()*10 - 5}`, opacity:0, scale:.3, duration:.45, delay: ms/1000*t + .05, ease:'power1.out', onComplete:()=> e.remove()});
    }
  }
}
function impactSquash(el, dmg){
  if(!el || !hasGsap() || reducedMotion()) return;
  const uid = el.getAttribute && el.getAttribute('data-uid');
  if(uid && attackingUids.has(String(uid))) return;
  if(el.classList.contains('sfx-evhit')) return;
  const tile = el.querySelector('.card-tile'); if(!tile) return;
  const bf = document.getElementById('battlefieldEl'); const r = el.getBoundingClientRect(), b = bf ? bf.getBoundingClientRect() : null;
  const away = b ? ((r.top + r.height/2) < (b.top + b.height/2) ? -1 : 1) : 1;
  const k = Math.min(1, 0.45 + (dmg||1)/10);
  gsap.timeline()
    .to(tile, {scaleX:1 + 0.07*k, scaleY:1 - 0.09*k, y:away*6*k, duration:0.06, ease:'power2.out'})
    .to(tile, {scaleX:1, scaleY:1, y:0, duration:0.38, ease:'elastic.out(1, 0.45)', clearProps:'transform'});
}
function recoilEl(el, power){
  if(!el) return;
  const tile = el.querySelector('.card-tile') || el;
  if(reducedMotion() || !tile.animate){ shakeEl(el); return; }
  const dir = el.closest('#rowMine') ? 1 : -1, k = Math.max(0.6, Math.min(1.6, power || 1));
  const sx = (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random()*3) * k;
  try{
    tile.animate([
      {translate:'0px 0px', rotate:'0deg'},
      {translate:`${sx.toFixed(1)}px ${(dir*10*k).toFixed(1)}px`, rotate:`${(sx*0.6).toFixed(1)}deg`, offset:0.22},
      {translate:`${(-sx*0.2).toFixed(1)}px ${(-dir*1.5*k).toFixed(1)}px`, rotate:`${(-sx*0.12).toFixed(1)}deg`, offset:0.62},
      {translate:'0px 0px', rotate:'0deg'},
    ], {duration: Math.max(180, Math.min(320, animMs().impactPad*1.2 || 260)), easing:'cubic-bezier(.2,.75,.3,1)', composite:'add'});
  }catch(e){ shakeEl(el); }
}
function ui14BonusHitVfx(uid, bon){
  const wait = Math.round(240 / Math.min(2, (matchState && matchState.speedMult) || 1));
  setTimeout(()=>{ const el = boardCardEl(uid); if(!el) return;
    dnFloat(el, bon.n, {type: bon.type, fit: true, addCls: 'ui14-bonus-num', silent: true});
    try{ SoundKit.at(el, ()=> SoundKit.hitAt(bon.n, false)); }catch(e){}
    if(fxAtLeast('low') && !reducedMotion()){ el.classList.remove('ui14-bonus-flash'); void el.offsetWidth; el.classList.add('ui14-bonus-flash'); setTimeout(()=> el.classList.remove('ui14-bonus-flash'), 420);
      try{ recoilEl(el, 0.5); }catch(e){} }
    el.dataset.ui14Bonus = String(bon.n);
  }, wait);
}
function quickImpactMs(ev){
  try{ if(!ev || !['hit', 'hitHQ', 'evaded', 'blindMiss'].includes(ev.type) || ev.ranged || ev._cleave || ev.sweep || ev.fork || ev.swipe || ev.pounce || ev.source) return null;
    if(ev.type === 'blindMiss' && ev.targetKind && ev.targetKind !== 'card' && ev.targetKind !== 'hq') return null;
    if(!window.SkillFX || !SkillFX.quickStrike || reducedMotion() || !fxAtLeast('med')) return null;
    const d = getCardDefs()[ev.attDefId]; if(!d || !(d.effects||{}).quick) return null;
    return 150;
  }catch(e){ return null; } }
function showUpkeepChip(){
  hideUpkeepChip();
  const host = document.getElementById('battlefieldEl'); if(!host) return;
  const c = document.createElement('div'); c.className = 'upkeep-chip'; c.id = 'upkeepChip'; c.setAttribute('role', 'status');
  c.textContent = '⏳ Upkeep'; host.appendChild(c);
}
function vis3PipSource(img){
  if(!img.classList.contains('emo')) return (img.complete && img.naturalWidth) ? {key: img.currentSrc || img.src, im: img, sx: 0, sy: 0, sw: img.naturalWidth, sh: img.naturalHeight} : undefined;
  const cs = getComputedStyle(img), m = /url\("?([^")]+)"?\)/.exec(cs.backgroundImage || ''); if(!m) return null;
  const url = m[1], key = url + '|' + cs.backgroundPosition + '|' + cs.backgroundSize;
  let at = VIS3_ATLAS[url]; if(!at){ at = VIS3_ATLAS[url] = new Image(); at.decoding = 'async'; at.src = url; }
  if(!at.complete || !at.naturalWidth) return {wait: at};
  const pc = v=> parseFloat(v) / 100, sz = (cs.backgroundSize || '').split(/\s+/).map(pc), ps = (cs.backgroundPosition || '').split(/\s+/).map(pc);
  if(!(sz[0] > 0) || !(sz[1] > 0)) return null;
  const cw = at.naturalWidth / sz[0], ch = at.naturalHeight / sz[1];
  return {key, im: at, sx: (ps[0] || 0) * (sz[0] - 1) * cw, sy: (ps[1] || 0) * (sz[1] - 1) * ch, sw: cw, sh: ch};
}
function vis3TrapRingHTML(){ let s = ''; for(let i = 0; i < 8; i++) s += `<i style="--a:${i * 45}deg; --d:${(i * 0.21).toFixed(2)}s"></i><b style="--a:${i * 45}deg; --d:${(i * 0.21 + 0.1).toFixed(2)}s"></b>`; return `<span class="vis3-trap-ring" aria-hidden="true">${s}</span>`; }
function pl2SeatHpBars(root){ try{ (root || document).querySelectorAll('.board-card.is-flying, .board-card.is-floating').forEach(pl2SeatHpBar); }catch(e){} }
function en7Anim(t, frames, ms){ if(!t || reducedMotion() || !fxAtLeast('low')) return null; try{ return t.animate(frames, {duration: ms, easing: 'cubic-bezier(.3,.7,.4,1)'}); }catch(e){ return null; } }
function w2BrokeName(k){ if(!k) return ''; if(W2_BROKE_NAME[k]) return W2_BROKE_NAME[k]; const pd = PASSIVE_DEFS.find(p=> p.key === k); return pd ? pd.label : k; }
function sk2TriggerText(t, doText){
  let s = doText; if(t && t.do === 'forgeWeapon') s = TX('ui.sk2-act-forge-text', {n: t.amount != null ? t.amount : 1});
  if(t && t.pay && typeof t.pay === 'object'){ const list = sk2ResList(['lumber', 'stone', 'metal', 'uranium'].map(r=> ({res:r, n: Math.max(0, Math.floor(Number(t.pay[r])||0))})).filter(x=> x.n > 0)); if(list) s = TX('ui.sk2-act-pay-then', {list, what: s}); }
  return s;
}
function fx1206Vfx(ev){
  const m = matchState; if(!ev || !m || FX1206_SEEN.has(ev)) return;
  const T = ev.type, defs = getCardDefs(), fx = d=> (defs[d] && defs[d].effects) || {}, el = u=> u == null ? null : boardCardEl(u), n1 = v=> v === true ? 1 : Number(v) || 0;
  const s = m._fx1206 || (m._fx1206 = {sky:new Map(), ally:null});
  if(T === 'triggerFired'){ s.ally = ev.hook === 'onAllyPlayed' ? String(ev.uid) : null;
    if(ev.action === 'missile' && ev.uid != null && (fx(ev.defId).triggers || []).some(t=> t && t.do === 'missile' && t.on === ev.hook && !t.bramble)) s.sky.set(String(ev.uid), m.round); return; }
  if((T === 'play' || T === 'spawn') && fx(ev.defId).skyfall) (T === 'play' ? [ev.uid] : ev.uids || []).forEach(u=>{ if(u != null) s.sky.set(String(u), m.round); });
  let kind = null;
  if((T === 'hit' || T === 'hitHQ' || T === 'evaded') && ev.ranged && ev.attUid != null && s.sky.get(String(ev.attUid)) === m.round){ const pa = m.pendingArrow, pb = m.pendingBolt;
    if(ev._bolt || (pa && String(pa.uid) === String(ev.attUid)) || (pb && String(pb.uid) === String(ev.attUid))) return;
    s.sky.delete(String(ev.attUid)); kind = 'skyfall';
    if(fx1206Draws()){ const tag = m.pendingBolt = {uid:ev.attUid, element:'skyfall'}; Promise.resolve().then(()=>{ if(m.pendingBolt === tag) m.pendingBolt = null; }); } }
  else if(T === 'equipLaid' && ev.forged && ev.byUid != null) kind = 'forge';
  else if(T === 'spawn' && ev.kind === 'revive' && ev.fossil) kind = 'excavate';
  else if(T === 'namedBuff' && ev.attUid != null && ev.targetUid != null && String(ev.attUid) !== String(ev.targetUid)){ const f = fx(ev.attDefId);
    if(s.ally === String(ev.attUid) && f.kinRally && ev.amount > 0 && ev.amount === ev.amount2) kind = 'kinRally';
    else if((f.armourer && !(ev.amount > 0) && ev.amount2 > 0) || (f.weaponsmith && ev.amount > 0 && !(ev.amount2 > 0))) kind = 'armourer'; }
  else if(T === 'statusFx' && ev.kind === 'grant' && ev.attUid != null && ev.targetUid != null && String(ev.attUid) !== String(ev.targetUid)) kind = 'grant';
  else if(T === 'devilry' && ev.pitch && fx(ev.defId).coreEvil) kind = 'coreEvil';
  else if(T === 'devilry' && !ev.pitch && ev.uid != null && fx(ev.defId).inherentDarkness && Number(ev.amount) === n1(fx(ev.defId).inherentDarkness)) kind = 'darkness';
  else if((T === 'stone' || T === 'metal') && ev.bonus > 0) kind = 'heavyMetal';
  else if(T === 'climb' && ev.uid != null){ const seen = s.climb || (s.climb = new Set()), ck = ev.uid + ':' + m.round; if(seen.has(ck)) return; seen.add(ck); kind = 'climb'; }
  if(!kind) return;
  FX1206_SEEN.add(ev); if(fxLevel() === 'none' || document.hidden) return;
  const k = FX1206[kind], sp = Math.max(1, m.speedMult || 1), rm = reducedMotion(), o = {level:fxLevel(), speed:sp, toAlly: (kind === 'grant' && s.ally !== String(ev.attUid)) || kind === 'armourer'  };
  let cueAt = k.at/sp;
  if(kind === 'skyfall'){ o.impact = eighthHitAtMs(ev); cueAt = Math.max(0, o.impact - Math.max(160, Math.min(o.impact, 380/sp))); }
  fx1206Later(()=>{ if(matchState !== m) return; let a = null, b = null;
    if(kind === 'forge'){ a = el(ev.byUid); b = document.querySelector(`[data-w2cell="${ev.pid}:s${ev.slot}"]`); }
    else if(kind === 'skyfall'){ a = el(ev.attUid); b = T === 'hitHQ' ? hqTileEl(ev.targetSide) : el(ev.targetUid); }
    else if(kind === 'excavate'){ a = el(ev.nearUid); b = (ev.uids || []).map(el).filter(Boolean); }
    else if(kind === 'coreEvil') a = (ev.side === 'A' ? 1 : 2) === viewerHandPid(m) ? document.getElementById('dropDiscard') : fx1206FoeSlot();
    else if(kind === 'darkness' || kind === 'climb') a = el(ev.uid);
    else if(kind === 'heavyMetal'){ b = [...document.querySelectorAll((trSideMine(ev.side) ? '#rowMine' : '#rowEnemy') + ' .board-card[data-uid]')].filter(c=> fx(c.getAttribute('data-defid')).heavyMetal); a = b[0]; }
    else { a = el(ev.attUid); b = el(ev.targetUid); }
    const pt = a && a.isConnected === undefined;
    if(kind === 'excavate' ? !b.length : !(a && (a.isConnected || pt)) || (/^(kinRally|armourer|grant|skyfall)$/.test(kind) && !(b && b.isConnected))) return;
    fx1206Later(()=>{ fx1206Cue(k.cue, pt ? null : a || b[0]); if(rm) fx1206Flash(pt ? document.getElementById('fieldResEnemy') : a || b[0], kind); }, cueAt);
    if(rm) return;
    if(kind === 'excavate') b.forEach((f, i)=> fx1206Later(()=>{ if(f.isConnected) fx1206Look(kind, a, f, Object.assign({noPip: i > 0}, o)); }, i*90/sp));
    else if(kind === 'heavyMetal') b.forEach(c=> fx1206Look(kind, c, null, Object.assign({ore:T}, o)));
    else fx1206Look(kind, a, b, o); }, kind === 'excavate' ? 140/sp : 0);
}
function vfx7Burst(id, box, o){
  const parts = VFX7_LOOKS[id]; o = o || {}; if(!parts || !box || !(box.width > 0) || !document.body.animate) return 0;
  const sp = Math.max(1, o.speed || 1), hi = (o.level || fxLevel()) === 'high', rnd = seededRng(hashStr(id + ':' + (o.salt || 0))), W = box.width, H = box.height; let layer = document.querySelector('.vfx7-layer'), made = 0;
  if(!layer){ layer = document.createElement('div'); layer.className = 'vfx7-layer'; layer.setAttribute('aria-hidden', 'true'); (o.host || document.body).appendChild(layer); }
  layer.style.cssText = `left:${box.left.toFixed(1)}px; top:${box.top.toFixed(1)}px; width:${W.toFixed(1)}px; height:${H.toFixed(1)}px;`;
  const R = (a, d)=>{ a = a || d; return a[0] + (a[1] - a[0])*rnd(); };
  parts.forEach(p=>{ const n = hi ? p.n : Math.max(1, Math.ceil(p.n*.6));
    for(let i = 0; i < n && layer.childElementCount < 28; i++){
      const z = R(p.z), ms = R(p.ms, [1500, 2500])/sp, x0 = R(p.x, [.05, .95])*W, y0 = R(p.y, [.1, .9])*H, dx = R(p.dx, [0, 0])*W, dy = R(p.dy, [0, 0])*H, sw = p.w || 0, g = p.g || 1, op = p.o || .7, e = document.createElement('i');
      const wd = p.s === 'band' ? W*.55 : z, ht = p.s === 'band' ? z : z*(p.a || 1);
      e.className = 'vfx7-s vfx7-' + p.s; e.style.cssText = `left:${(x0 - wd/2).toFixed(1)}px; top:${(y0 - ht/2).toFixed(1)}px; width:${wd.toFixed(1)}px; height:${ht.toFixed(1)}px; --c:${p.c};`; layer.appendChild(e); made++;
      const T = [0, .15, .3, .5, .7, .85, 1], kf = T.map((t, k)=>{ const bx = dx*t + (sw ? Math.sin(t*Math.PI*2 + i*1.7)*sw*Math.sin(t*Math.PI) : 0), by = dy*t - (p.hop ? 4*p.hop*t*(1 - t) : 0), sc = 1 + (g - 1)*t;
        const oc = p.blink ? [0, op, op, .05, op, op, 0][k] : (t < .2 ? op*t/.2 : t > .7 ? op*(1 - t)/.3 : op);
        return {transform:`translate(${bx.toFixed(1)}px, ${by.toFixed(1)}px) rotate(${((p.r || 0) + (p.spin || 0)*t).toFixed(0)}deg) scale(${sc.toFixed(2)})`, opacity:+oc.toFixed(2), offset:t}; });
      try{ const a = e.animate(kf, {duration:Math.max(120, ms), delay:i*(p.st || 120)/sp, easing:'linear', fill:'both'}); a.onfinish = a.oncancel = ()=>{ e.remove(); if(!layer.childElementCount) layer.remove(); }; }catch(err){ e.remove(); }
    } });
  setTimeout(()=>{ if(layer.isConnected && !layer.childElementCount) layer.remove(); }, 12000/sp + 2000);
  return made;
}
function vfxcN(cls, x, y, pts, ms, delay, o){
  vfxcLive.a = vfxcLive.a.filter(e=> e.isConnected); if(vfxcLive.a.length >= 28) return null;
  const n = pts.length, kf = pts.map((p, i)=>({transform:`translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px) rotate(${p[4] || 0}deg) scale(${p[2] == null ? 1 : p[2]})`, opacity:p[3] == null ? 1 : p[3], offset:i/(n - 1)}));
  const e = fx1206Node(cls, x, y, kf, ms, delay, o && o.text, 'ease-out'); if(o){ if(o.c) e.style.setProperty('--c', o.c); if(o.w) e.style.width = o.w + 'px'; if(o.h) e.style.height = o.h + 'px'; }
  vfxcLive.a.push(e); return e;
}
function vfxcLane(el, still){ const now = performance.now(), key = vfxcLaneKey(el), step = vfxcSmall && vfxcSmall.matches ? 48 : 72;
  vfxcLanes.forEach((a, k)=>{ if(now - a[a.length - 1].t > 900) vfxcLanes.delete(k); });
  const a = (vfxcLanes.get(key) || []).filter(p=> now - p.t < 900), low = a.reduce((m, p)=> Math.max(m, p.y - p.k*vfxcRise(now - p.t)), -1e9);
  a.push({t:now, k:still ? 0 : 1, y:a.length ? Math.min(4*step, Math.max(0, low + step)) : 0}); vfxcLanes.set(key, a); return a.filter(p=> now - p.t < 450).length - 1; }
function av1CineFight(m){ return !!(m && m.players && !m.raidFull && !m.coop && !m.fxLib && !m.testKit && m.mode !== 'tutorial' && m.mode !== 'liveRanked' && typeof BramblewoodCinematic === 'object'); }
function renderVfxForEvent(ev){
  if(emptyHealEvent(ev)) return;
  if(ev && ev.type === 'forkSwing'){ try{ forkSwingVfx(ev); }catch(e){} return; }
  try{ lightningBoltOf(ev); }catch(e){}
  ANIM2_NOW = !!(ev && ev._anim2 === 'swing'); if(ANIM2_NOW) Promise.resolve().then(()=>{ ANIM2_NOW = false; });
  try{ en2Vfx(ev); }catch(e){}
  try{ en3Vfx(ev); }catch(e){}
  try{ en4Vfx(ev); }catch(e){}
  if(ev && ev.type === 'boonFire'){ try{ boonFireVfx(ev); }catch(e){} return; }
  if(ev && ev.type === 'bossGimmick'){ try{ bossGimmickVfx(ev); }catch(e){} return; }
  try{ en5Vfx(ev); }catch(e){}
  try{ en6Vfx(ev); }catch(e){}
  try{ en7Vfx(ev); }catch(e){}
  if(ev && (ev.type === 'fieldTick' || ev.field === 'funkySpores'  ) && ev._fxGap > 0 && !ev._fxGapDone && ev.field !== 'wildfire'){ ev._fxGapDone = true; setTimeout(()=>{ floatDetachDepth++; try{ renderVfxForEvent(ev); }catch(e){} finally { floatDetachDepth--; } }, ev._fxGap); return; }
  try{ noteCastleShot(ev); }catch(e){}
  try{ noteFieldEvent(ev); }catch(e){}
  try{ vfx5EnvLive(ev); }catch(e){}
  try{ if(typeof FxAutoLower !== 'undefined') FxAutoLower.poke(); }catch(e){}
  try{ bigBlowShake(ev); }catch(e){}
  try{ fifthPassVfx(ev); }catch(e){}
  try{ sixthPassVfx(ev); }catch(e){}
  try{ labSkillFx(ev); }catch(e){}
  try{ ninthPassVfx(ev); }catch(e){}
  try{ w2SkillVfx(ev); }catch(e){}
  try{ s17SkillVfx(ev); }catch(e){}
  try{ rebuildVfx(ev); }catch(e){}
  try{ sk3Vfx(ev); }catch(e){}
  try{ giVfx(ev); }catch(e){}
  try{ field3Vfx(ev); }catch(e){}
  try{ fkVfx(ev); }catch(e){}
  try{ tf20Vfx(ev); }catch(e){}
  try{ sk1Vfx(ev); }catch(e){}
  try{ sknew1Vfx(ev); }catch(e){}
  try{ sknew2Vfx(ev); }catch(e){}
  try{ eng27Vfx(ev); }catch(e){}
  try{ eqVfx(ev); }catch(e){}
  try{ eq2Vfx(ev); }catch(e){}
  try{ sk2Vfx(ev); }catch(e){}
  try{ field2Vfx(ev); }catch(e){}
  try{ eighthPassVfx(ev); }catch(e){}
  try{ fx1206Vfx(ev); }catch(e){}
  try{ vfx2MindControlRows(ev); }catch(e){}
  try{ fxBatchVfx(ev); }catch(e){}
  try{ fx10Vfx(ev); }catch(e){}
  try{ vfx1207Round(ev); }catch(e){}
  try{ vfxcSkillVfx(ev); }catch(e){}
  try{ vfxcChain(ev); vfxcRoundTag(ev); }catch(e){}
  try{ vfxdVfx(ev); }catch(e){}
  if(ev && ev.type==='statusFx' && ['esprit','berserk','grit','momentum','chilli','bloodlust'].includes(ev.kind)){
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.attUid];
    if(rc){ rc.atk = (rc.atk||0) + (ev.amount||0); if(ev.kind==='esprit' && ev.hp){ rc.hp += ev.hp; rc.maxHp += ev.hp; } if(ev.hiveMind){ rc.hp += 1; rc.maxHp += 1; } }
    try{ updateCardAtkDisplay(ev.attUid); }catch(e){}
    statPillPulse(ev.attUid, (ev.amount||0) >= 0 ? 'up' : 'down', 'atk'); if(ev.kind==='esprit' && ev.hp) statPillPulse(ev.attUid, 'up', 'hp');
  }
  if(!matchState) return;
  const isMine = ev.side==='A';
  if(ev.type==='roundStart'){
    const firstSide = firstPidOf(matchState || {}, ev.round) === 1 ? 'A' : 'B';
    flagFirstFieldFlash(firstSide);
  }
  if(ev.type==='triggerFired'){ triggerFiredVfx(ev); return; }
  if(ev.quake && (ev.type==='hit' || ev.type==='evaded')){
    const targetEl = boardCardEl(ev.targetUid);
    setTimeout(()=>{
      if(!targetEl) return;
      if(ev.type==='evaded'){ flashDodge(targetEl, ev.reason); return; }
      const tile = targetEl.querySelector('.card-tile') || targetEl;
      tile.classList.remove('quake-jolt'); void tile.offsetWidth; tile.classList.add('quake-jolt'); setTimeout(()=> tile.classList.remove('quake-jolt'), 420);
      SoundKit.at(targetEl, ()=> SoundKit.hitAt(ev.dmg||0, false));
      if(ev.armorBlocked) SoundKit.clang();
      flashDmg(ev.targetUid, ev.dmg, ev.armorBlocked, ev.dmgType, false, ev.mods);
      const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
      if(rc) rc.hp = Math.max(0, rc.hp - ev.dmg);
      updateCardHpDisplay(ev.targetUid); updateCardStatusDisplay(ev.targetUid);
    }, 40);
    return;
  }
  if(ev.type==='hit' || ev.type==='hitHQ' || ev.type==='evaded'){
    const attEl = boardCardEl(ev.attUid);
    const targetEl = ev.type==='hitHQ' ? hqTileEl(ev.targetSide) : boardCardEl(ev.targetUid);
    let leanX = 0;
    if(attEl && targetEl){
      if(ev.type==='hitHQ'){
        leanX = 0;
      } else {
        const attRect = attEl.getBoundingClientRect(), targetRect = targetEl.getBoundingClientRect();
        const dx = (targetRect.left+targetRect.width/2) - (attRect.left+attRect.width/2);
        leanX = Math.max(-16, Math.min(16, dx*0.12));
      }
    }
    const scaredOf = (()=>{ try{ const td = ev.targetDefId && getCardDefs()[ev.targetDefId]; return !!(td && td.effects && (td.effects.scare || td.effects.intimidate  )) && ev.type!=='hitHQ'; }catch(e){ return false; } })();
    if(ev._cleave === 'L') cleaveSwingStart(ev, isMine);
    else if(ev.pounce && !ev.ranged && attEl && targetEl && window.SkillFX && SkillFX.pounceOnto && hasGsap() && !reducedMotion() && fxAtLeast('low')){
      const am0 = animMs(); attackingUids.add(String(ev.attUid)); attEl.classList.add('is-attacking', 'is-pouncing');
      SkillFX.pounceOnto(attEl, targetEl, {impact: am0.windup + am0.impactPad, scale: attEl.closest('#battlefieldInner') && battlefieldScale > 0 ? bfEffScale() : 1});
      setTimeout(()=>{ attackingUids.delete(String(ev.attUid)); attEl.classList.remove('is-attacking', 'is-pouncing'); }, am0.windup + am0.impactPad + 700);
    }
    else if(!ev.ranged && !ev._cleave && quickImpactMs(ev) == null && !forkLaterLine(ev)) animateAttacker(ev.attUid, isMine, {leanX, sweep: !!ev.sweep, toCastle: ev.type==='hitHQ', scared: scaredOf, short: !!ev.ambush  });
    const {windup, projectile, impactPad} = animMs();
    const pa = matchState.pendingArrow;
    const arrowShot = !!(ev.ranged && pa && String(pa.uid)===String(ev.attUid));
    if(arrowShot){ matchState.pendingArrow = null; ev._arrowShot = true; }
    const pb = matchState.pendingBolt, boltShot = !!(ev.ranged && !arrowShot && pb && String(pb.uid)===String(ev.attUid));
    if(boltShot) matchState.pendingBolt = null;
    const arrowWind = Math.round(windup*0.6);
    const quickAt = quickImpactMs(ev);
    const castleAt = castleShotMs(ev);
    const bolt = lightningBoltOf(ev);
    const impactDelay = (ev.ambush && !ev.ranged && quickAt == null) ? Math.round(windup*0.5 + impactPad*0.5)   : quickAt != null ? quickAt : castleAt != null ? castleAt : ev._cleave ? windup : arrowShot ? arrowWind + arrowFlightMs() : bolt ? bolt.ms : windup + (ev.ranged ? projectile : impactPad);
    try{ const h = ev.type==='hit' && matchState._arrivalHold && matchState._arrivalHold.get(String(ev.targetUid)); if(h && h.card) h.card.hp = Math.max(0, (h.card.hp||0) - (ev.dmg||0)); }catch(e){}
    if(ev.type==='hit' && matchState._arrivalShown && ev.targetUid != null){ const s = matchState._arrivalShown.get(String(ev.targetUid)); if(s){ const live = s; setTimeout(()=>{ try{ live.hp = Math.max(0, (live.hp||0) - (ev.dmg||0)); }catch(e){} }, Math.max(0, impactDelay - 5)); } }
    if(ev.attDefId) keywordCuesForHit(ev, attEl, targetEl);
    const ufx = (window.UnitFX && ev.attDefId && ev.type==='hit') ? (()=>{ const o = UnitFX.resolve(getCardDefs()[ev.attDefId], false), look = isMine ? cardLookOf(matchState, ev.attUid, ev.attDefId) : '', sk = look && look.startsWith('skin:') ? UnitFX.SKINS[look.slice(5)] : null;
      if(sk){ Object.assign(o, sk.fx || {}); o.skin = look.slice(5); } return o; })() : null;
    if(ufx && ufx.attack && !ev.ranged && fxAtLeast('med') && !reducedMotion()){
      const atkEl = attEl || boardCardEl(ev.attUid);
      setTimeout(()=>{ try{ UnitFX.attackFx(ufx.attack, atkEl, targetEl, windup + impactPad); if(SoundKit[ufx.attack]) SoundKit.at(atkEl, ()=> SoundKit[ufx.attack](windup + impactPad)); }catch(e){} }, Math.round(windup*0.5));
    }
    else if(ufx && ufx.attack && !ev.ranged && SoundKit[ufx.attack]){ const atkEl = attEl || boardCardEl(ev.attUid);
      setTimeout(()=>{ try{ SoundKit.at(atkEl, ()=> SoundKit[ufx.attack](windup + impactPad)); }catch(e){} }, Math.round(windup*0.5)); }
    if(ev.ranged){
      if(!arrowShot && !boltShot && !bolt) SoundKit.launch();
      if(arrowShot){
        const shooter = boardCardEl(ev.attUid);
        try{ SoundKit.bowDraw(pa.fire, arrowWind); }catch(e){}
        setTimeout(()=>{ try{ SoundKit.arrowLoose(pa.fire); }catch(e){} }, arrowWind);
        setTimeout(()=>{ try{ if(ev.type!=='evaded') SoundKit.arrowThunk(pa.fire); }catch(e){} }, arrowWind + arrowFlightMs());
        if(pa.style === 'drop' && bxDropStone(shooter, targetEl, arrowWind, arrowFlightMs())){}
        else if(!pa.odd && window.FX && FX.H && FX.H.arrowShot && fxLevel() !== 'none' && FX.H.arrowShot(shooter || hqTileEl(ev.side), targetEl, {variant: FX.H.arrowVariant(pa, (getCardDefs()[ev.attDefId] || {}).effects), draw: arrowWind, flight: arrowFlightMs(),
          miss: ev.type === 'evaded', twin: pa.twin, plunge: pa.volley, archer: pa.archer, castle: ev.type === 'hitHQ'})){}
        else if(window.SkillFX){ SkillFX.setImages(ARROW_PNG, FIRE_ARROW_PNG); SkillFX.bowShot(shooter || hqTileEl(ev.side), targetEl, {fire: pa.fire, draw: arrowWind, flight: arrowFlightMs(),
          light: (x, y, rgb, big)=>{ try{ const bfEl = document.getElementById('battlefieldEl'); if(battleWeather && battleWeather.flash && bfEl){ const b = bfEl.getBoundingClientRect(); battleWeather.flash((x - b.left)/b.width, (y - b.top)/b.height, rgb, big ? 0.9 : 0.55, big ? 0.5 : 0.3, big ? 800 : 500); } }catch(e){} }}); }
        else setTimeout(()=> spawnArrowProjectile(shooter || hqTileEl(ev.side), targetEl, pa.fire), arrowWind);
      }
      else if(bolt) drawLightningBolt(ev);
      else if(boltShot){   }
      else if(castleAt != null){ const bane = castleShotKind(ev) === 'bane';
        if(!(fxAtLeast('med') && window.FX && FX.C && FX.C.castleHerbBane)) castleThrowVfx(hqTileEl(ev.side), targetEl, bane ? '🧪' : dmgGlyph(ev.dmgType), castleAt); }
      else setTimeout(()=> spawnProjectile(boardCardEl(ev.attUid) || hqTileEl(ev.side), targetEl, dmgGlyph(ev.dmgType)), windup);
    }
    setTimeout(()=>{
      if(ev.type==='evaded'){ flashDodge(targetEl, ev.reason); maybeEmote(ev.targetUid, 'dodge'); return; }
      try{ battleLightAt(targetEl, ev.dmgType, ev.type==='hitHQ' || (ev.dmg||0) >= 8); }catch(e){}
      SoundKit.at(targetEl, ()=> SoundKit.hitAt(ev.dmg||0, ev.type==='hitHQ' || (ev.dmg||0) >= 8));
      if(ufx && !ev.ranged && !ev.armorBlocked && ufx.hit && ufx.hit!=='blunt'){
        try{ if(!reducedMotion() && fxAtLeast('low')) UnitFX.hitMark(ufx.hit, targetEl); if(SoundKit[ufx.hit]) SoundKit.at(targetEl, ()=> SoundKit[ufx.hit]()); }catch(e){}
      }
      const cd1K = cd1Kill(ev), cd1S = cd1IsSlam(ev, cd1K);
      { const heavy = ev.type==='hitHQ' || (ev.dmg||0) >= 8;
        if(ev.type==='hit') impactSquash(targetEl, ev.dmg||0);
        const cd1 = ev.type==='hit' ? cd1Slam(ev, targetEl, cd1K) : cd1Finale(ev);
        if(heavy && !cd1) hitStop(70);
        if(heavy && cd1 !== 2) try{ Ambience.duck(0.45, 350); }catch(e){} }
      if(ev.type==='hit' || ev.type==='hitHQ') maybeEmote(ev.attUid, 'attack');
      if(ev.type==='hit' && ev.targetUid!=null) EMOTE_LAST_HIT.set(String(ev.targetUid), {by:ev.attUid, round:(matchState && matchState.round) || 0});
      if(ev.type==='hit') maybeSpeak(ev.attUid, 'onAttack');
      if(ev.type==='hit') maybeSpeak(ev.targetUid, null, 'onHit');
      if(ev.type==='hit'){ try{ const tc = currentCardByUid(ev.targetUid), td = tc && getCardDefs()[tc.defId], mx = (tc && (tc.maxHp || (td && td.health))) || 0;
        if(tc && tc.hp > 0) maybeEmote(ev.targetUid, ev.armorBlocked && !(ev.dmg>0) ? 'blocked' : (ev.dmgType==='heat' && Math.random()<0.5) ? 'burning' : (tc && mx && tc.hp > 0 && tc.hp <= mx*0.25) ? 'lowHp' : (ev.crit || (ev.dmg||0) >= 8) ? 'hurtBig' : 'hurt'); }catch(e){} }
      if(ev.armorBlocked) SoundKit.clang();
      if(ev.type==='hitHQ'){
        hqHitBigVfx(targetEl, ev.dmg);
        dnFloat(hqRibbonFloatAnchor(ev.targetSide) || targetEl, ev.dmg, {type: ev.dmgType, crit: ev.crit, mods: ev.bulwark > 0 ? ['armor'] : null, blocked: ev.bulwark > 0, addCls:'hq-big', fit:false});
        try{ vfx7Hit(targetEl, ev.dmg, {crit: ev.crit, blocked: ev.bulwark > 0 && !(ev.dmg > 0), type: ev.dmgType, hq: true}); }catch(e){}
        try{ vfxcImpact(ev); }catch(e){}
        const mm = matchState;
        displayHqDamage(mm, ev.targetSide, ev.dmg);
        if(typeof maybeSpeakHQ==='function' && (ev.dmg||0) >= 8) maybeSpeakHQ(ev.targetSide, 'castleOnHit');
      }
      else {
        { const bon = ev.type === 'hit' ? fightSafe(()=> ui14HitBonus(ev), 'ui14HitBonus') : null;
          const vn = ev.type === 'hit' ? fightSafe(()=> ui32VenomOnly(ev), 'ui32VenomOnly') : 0;
          if(vn > 0){ const tel = boardCardEl(ev.targetUid); if(tel){ try{ recoilEl(tel, 0.6); floatText(tel, TX('ui.en7-float-poison', {n: vn}), 'poison'); SoundKit.poisonApply(); }catch(e){} } }
          else flashDmg(ev.targetUid, bon ? ev.dmg - bon.n : ev.dmg, ev.armorBlocked, ev.dmgType, ev.crit && !ev.ambush, ev.mods, ev.attDefId, cd1S ? (cd1K ? 'kill' : 1) : 0);
          if(vn <= 0 && ev.type === 'hit' && Array.isArray(ev.mods) && ev.mods.includes('feeble')) try{ vfx7Feeble(boardCardEl(ev.attUid)); }catch(e){}
          if(vn <= 0) try{ vfx7Hit(boardCardEl(ev.targetUid), ev.dmg, {crit: ev.crit && !ev.ambush, blocked: ev.armorBlocked, type: ev.dmgType}); }catch(e){}
          if(vn <= 0) try{ vfxcImpact(ev); }catch(e){}
          if(vn <= 0 && ev.crit && !ev.ambush) try{ vfxcCaveEcho(boardCardEl(ev.targetUid), true); }catch(e){}
          if(bon) ui14BonusHitVfx(ev.targetUid, bon); }
        armorBadgeGlow(targetEl, ev);
        const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
        if(rc){
          rc.hp = Math.max(0, rc.hp - ev.dmg);
          if(rc.hp>0){
            const adf = (getCardDefs()[ev.attDefId]||{}).effects || {};
            const tdf = getCardDefs()[rc.defId || ev.targetDefId] || {};
            if(adf.poison && (ev.dmg > 0 || ev.elementalAmount > 0) && !ev.sweep && !(tdf.archetypes||[]).includes('Structure')) rc.poison = (rc.poison||0) + adf.poison;
            if(adf.bleed) rc.bleed = (rc.bleed||0) + adf.bleed;
          }
          else if(!ev.ranged && !ev.source && ev.attUid != null && killFeedOf(ev.attDefId)) fightSafe(()=> killMarkVfx(targetEl, ev.attUid), 'killMark');
        }
        updateCardHpDisplay(ev.targetUid); updateCardStatusDisplay(ev.targetUid);
      }
      if(ev.guardianRedirect) flashShield(targetEl);
    }, impactDelay);
    if(ev.type==='hit' && ev.targetUid!=null){ const pi = matchState._pendingImpacts || (matchState._pendingImpacts = {});
      let done; const pr = new Promise(res=> done = res); pr.landed = false; pi[String(ev.targetUid)] = pr;
      setTimeout(()=>{ pr.landed = true; done(); }, impactDelay + 20); }
  }
  if(ev.type==='render'){
    animateAttacker(ev.attUid, isMine);
    const oppEl = boardCardEl(ev.targetUid);
    SoundKit.curse();
    { const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc && ev.daunt) rc.dauntN = ev.total != null ? ev.total : (rc.dauntN||0) + ev.amount; }
    setTimeout(()=> floatText(oppEl, ev.daunt ? '😨 '+ev.amount : '-'+ev.amount+'⚔', 'debuff'), animMs().windup+60);
  }
  if(ev.type==='statusFx' && ev.kind==='dauntFade'){ const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.dauntN = ev.left; }
  if(ev.type==='positionBeam'){ const el = boardCardEl(ev.uid); if(el) floatText(el, `🌈 ${TX('ui.act-position-beam')} ${ev.amount}`, 'gold'); fightSafe(()=> positionBeamVfx(ev), 'positionBeam'); }
  if(ev.type==='pounce'){
    const el = boardCardEl(ev.uid);
    if(el){ floatText(el, `🐾 Pounce ${ev.amount}`, 'gold'); }
  }
  if(ev.type==='rally'){
    const el = boardCardEl(ev.uid);
    SoundKit.rallyTone();
    (ev.uids || []).forEach(u=>{ const rc = matchState && matchState.replayCards && matchState.replayCards[u]; if(rc){ rc.rallyBonus = (rc.rallyBonus || 0) + (ev.amount || 0); try{ updateCardAtkDisplay(u); }catch(e){} } });
    if(el){
      floatText(el, `🚩 Rally! +${ev.amount}/+0`, 'gold');
      el.classList.add('rally-pulse');
      setTimeout(()=> el.classList.remove('rally-pulse'), 700);
    }
  }
  if(ev.type==='arrow'){ matchState.pendingArrow = {uid: ev.uid, fire: !!ev.fire, style: ev.style || null, ice: !!ev.ice, twin: !!ev.twin, volley: !!ev.volley, archer: !!ev.archer, odd: !!(ev.bola || ev.lasso)}; }
  if(ev.type==='earthquake'){
    const el = boardCardEl(ev.uid);
    SoundKit.earthquakeTone();
    playEarthquake(4);
    if(el) floatText(el, '🌋 Earthquake!', 'debuff');
  }
  if(ev.type==='hit' && ev.backstab){ const el = boardCardEl(ev.targetUid), at = boardCardEl(ev.attUid); try{ SoundKit.backstabSlice(); }catch(e){} if(el) floatText(el, `🗡️ Backstab +${ev.backstab}`, 'debuff');
    try{ if(el && window.SkillFX && SkillFX.backstab){ const fromLeft = at ? at.getBoundingClientRect().left < el.getBoundingClientRect().left : true; SkillFX.backstab(el, fromLeft); } }catch(e){} }
  if(ev.type==='hit' && !ev.source){ try{ const defs = getCardDefs(), ad = defs[ev.attDefId], td = defs[ev.targetDefId];
    if(ad && td && ad.effects && (ad.effects.boomerang || ad.effects.bananarang || Number(ad.effects.antiAir) > 0) && window.SkillFX && SkillFX.boomerang){ const a = boardCardEl(ev.attUid), t = boardCardEl(ev.targetUid); if(a && t && !ev.viaCastle  ){ SoundKit.boomerangWhirr(); const key = String(ev.attUid); if((ev.boomerang && !ev.friendly) || (matchState && matchState.boomerangBack === key)){ if(matchState) matchState.boomerangBack = null; (SkillFX.boomerangReturn || SkillFX.boomerang)(a, t, {flight:420, key}); } else (SkillFX.boomerangThrow || SkillFX.boomerang)(a, t, {flight:420, key}); } } }catch(e){} }
  if(ev.type==='hitHQ' && !ev.source){ try{ const ad = getCardDefs()[ev.attDefId]; if(ad && ad.effects && (ad.effects.boomerang || ad.effects.bananarang || Number(ad.effects.antiAir) > 0) && window.SkillFX && SkillFX.boomerangCastle){ const a = boardCardEl(ev.attUid), c = hqTileEl(ev.targetSide || 'B'); if(a && c){ SoundKit.boomerangWhirr(); const key = String(ev.attUid); if(ev.boomerang || (matchState && matchState.boomerangBack === key)){ if(matchState) matchState.boomerangBack = null; en2BoomCastleReturn(a, c, ev.thenUid != null ? boardCardEl(ev.thenUid) : null, {flight:420, key, finale: ui14BoomLethal(ev)});   } else en2BoomCastleThrow(a, c, {flight:420, key}); }   } }catch(e){} }
  if(ev.type==='boomerangReturn'){ const el = boardCardEl(ev.uid); if(el) floatText(el, '🪃 Boomerang returns!', 'quick'); if(matchState) matchState.boomerangBack = String(ev.uid); }
  if(ev.type==='tide' && matchState && matchHasTide(matchState)) tideWaveVfx(ev.tide);
  if(ev.type==='tide' && matchState && matchHasTide(matchState)) setTimeout(()=>{ try{ if(matchState && !matchState.over) renderHand(); }catch(e){} }, 0);
  if(ev.type==='advance'){ clearTimeout(window.__bwAdvT); window.__bwAdvT = setTimeout(()=>{ try{ renderBoard(); }catch(e){} const el = boardCardEl(ev.uid); if(el) floatText(el, '⬆', 'quick'); }, 60); }
  if(ev.type==='boomerangWhiff'){ const el = boardCardEl(ev.uid); if(el) missCallout(el, 'whiff'); try{ SoundKit.boomerangWhirr && SoundKit.boomerangWhirr(); }catch(e){}
    try{ const key = String(ev.uid); if(el && matchState && matchState.boomerangBack === key && window.SkillFX && SkillFX.boomerangReturn){ matchState.boomerangBack = null; SkillFX.boomerangReturn(el, null, {flight:420, key, whiff:true}); } }catch(e){} }
  if(ev.type==='boomerangCaught'){ const el = boardCardEl(ev.uid); if(el) floatText(el, '🪃 Caught!', 'quick'); }
  if(ev.type==='kingSlayer'){
    const el = boardCardEl(ev.targetUid);
    SoundKit.kingSlayerTone();
    if(el) floatText(el, `🗡️ King Slayer! +${ev.amount}`, 'debuff');
  }
  if(ev.type==='frenzy'){
    const el = boardCardEl(ev.attUid);
    if(ev.desperado && SoundKit.lastStand) SoundKit.lastStand();   else if(ev.coffee){}
    else if(ev.twin && SoundKit.twinShing) SoundKit.twinShing(); else SoundKit.frenzyTone();
    if(el && !ev.coffee) floatText(el, ev.desperado ? `🤠 ${TX('ui.skn-desperado')}!` : ev.twin ? '⚔⚔ Twin Strike!' : '🔥 Frenzy!', 'quick');
  }
  if(ev.type==='sweepWhiff' && ev._cleave){
    if(ev._cleave === 'L') cleaveSwingStart(ev, ev.side==='A');
    const p = ev._cleaveSlot;
    if(p) setTimeout(()=>{ try{ const ft = document.createElement('div'); ft.className = 'sweep-whiff-label'; ft.textContent = 'whoosh';
      ft.style.cssText = `left:${p.x}px; top:${p.y - (p.w || 90)*0.3}px;`; document.body.appendChild(ft); setTimeout(()=> ft.remove(), 900); }catch(e){} }, animMs().windup);
  }
  else if(ev.type==='sweepWhiff'){
    const near = boardCardEl(ev.nearUid), att = boardCardEl(ev.attUid);
    if(near){
      const r = near.getBoundingClientRect(), gap = Math.max(8, r.width * 0.12), sign = ev.dir === 'left' ? -1 : 1;
      const x = r.left + r.width/2 + sign * (r.width + gap), y = r.top + r.height/2;
      animateAttacker(ev.attUid, ev.side==='A', {leanX: sign * 16, sweep:true});
      setTimeout(()=>{
        try{ SoundKit.sweepTone && SoundKit.sweepTone(); }catch(e){}
        const sl = document.createElement('div'); sl.className = 'sweep-whiff' + (sign < 0 ? ' is-left' : ''); sl.setAttribute('aria-hidden','true');
        sl.style.cssText = `left:${x}px; top:${y}px; --sw:${Math.round(r.width*0.9)}px; --sh:${Math.round(r.height*0.75)}px;`;
        document.body.appendChild(sl); setTimeout(()=> sl.remove(), 650);
        const ft = document.createElement('div'); ft.className = 'sweep-whiff-label'; ft.textContent = 'whoosh'; ft.style.cssText = `left:${x}px; top:${y - r.height*0.2}px;`;
        document.body.appendChild(ft); setTimeout(()=> ft.remove(), 900);
      }, animMs().windup);
    }
  }
  if(ev.type==='fastForward'){
    const el = boardCardEl(ev.uid);
    if(el){ floatText(el, `⏩ ×${ev.n}`, 'quick'); el.classList.remove('ff-blur'); void el.offsetWidth; el.classList.add('ff-blur'); setTimeout(()=> el.classList.remove('ff-blur'), 800); }
    try{ SoundKit.swipeTone && SoundKit.swipeTone(); setTimeout(()=>{ try{ SoundKit.swipeTone(); }catch(e){} }, 90); }catch(e){}
  }
  if(ev.type==='swipeLumber'){
    const from = hqTileEl(ev.targetSide), to = boardCardEl(ev.attUid);
    try{ SoundKit.coin && SoundKit.coin(); }catch(e){}
    if(from && to){ try{ spawnProjectile(from, to, '🪵'); }catch(e){} }
    if(to) setTimeout(()=> floatText(to, `🫳 +${ev.amount}🪵`, 'gold'), 380);
  }
  if(ev.type==='converge'){
    const pid = ev.targetSide==='A' ? 1 : 2, m = matchState, rr = m && m.replayRows && m.replayRows[pid];
    const src = boardCardEl(ev.uid); if(src) floatText(src, '🧲 Converge!', 'quick');
    try{ SoundKit.shift && SoundKit.shift(); }catch(e){}
    if(m && m.replayCards) (ev.moves||[]).forEach(mv=>{ if(m.replayCards[mv.uid]) m.replayCards[mv.uid].slot = mv.to; });
    if(rr){
      const all = ['left','center','right'].flatMap(ln=> rr[ln]);
      const slotOf = u=>{ const mv = (ev.moves||[]).find(x=> String(x.uid)===String(u)); if(mv) return mv.to; const rc = m.replayCards && m.replayCards[u]; return rc && rc.slot!=null ? rc.slot : 0; };
      rr.center = all.filter(u=> slotOf(u)===0); rr.left = all.filter(u=> slotOf(u)<0).sort((a,b)=> Math.abs(slotOf(a))-Math.abs(slotOf(b))); rr.right = all.filter(u=> slotOf(u)>0).sort((a,b)=> slotOf(a)-slotOf(b));
    }
    try{ renderBoard({}); }catch(e){}
  }
  if(ev.type==='statusFx'){
    try{ maybeBark(ev.attUid, 'trigger'); }catch(e){}
    maybeSpeak(ev.attUid, null, 'onSkill');
    { const ON_TARGET = {poison:'poisoned', freeze:'frozen', bleed:'hurt', expose:'hurt', stun:'dazed', stunOnHit:'dazed', stagger:'dazed', paralyze:'dazed', sleep:'sleepy', blind:'blinded', tipsy:'dazed', confuse:'dazed', shock:'shocked', cleanse:'healed', addWait:'sleepy'};
      const ON_SELF = {berserk:'rage', momentum:'pumped', grit:'pumped', esprit:'pumped'};
      if(ev.targetUid!=null && ON_TARGET[ev.kind]) maybeEmote(ev.targetUid, ON_TARGET[ev.kind]);
      else if(ON_SELF[ev.kind]) maybeEmote(ev.attUid, ON_SELF[ev.kind]); }
    const el = boardCardEl(ev.targetUid);
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
    en20StatusFx(ev, el, rc);
    if(ev.kind==='hugeLock') bloom2HugeLockFx(ev, el);
    if(ev.kind==='poison'){ if(ev.via === 'barbs' && SoundKit.barbsSting) SoundKit.barbsSting(); else SoundKit.poisonApply();   if(el) floatText(el, TX('ui.en7-float-poison', {n: ev.amount}), 'poison')  ; if(rc) rc.poison = (rc.poison||0) + ev.amount; }
    if(ev.kind==='thaw'){ try{ SoundKit.thawTone(); }catch(e){} if(rc){ rc.frozen = Math.max(0, ev.left|0); if(!ev.left) rc.permafrost = 0; } if(el && !ev.left) floatText(el, '❄ Thawed', 'heal'); updateCardStatusDisplay(ev.targetUid); }
    if(ev.kind==='permafrost'){ if(rc) rc.permafrost = Math.max(0, ev.left|0); if(el) floatText(el, TX('ui.fb2-permafrost-float'), 'debuff'); try{ SoundKit.freezeChime(); }catch(e){} updateCardStatusDisplay(ev.targetUid); }
    if(ev.kind==='nullify'){ try{ SoundKit.stunTone(); }catch(e){} if(el){ floatText(el, '🚫 Nullified', 'debuff'); el.classList.remove('nullify-flash'); void el.offsetWidth; el.classList.add('nullify-flash'); setTimeout(()=> el.classList.remove('nullify-flash'), 700); } }
    if(ev.kind==='sacrificed'){ const se = boardCardEl(ev.attUid); if(se){ floatText(se, '🦷 Sacrifice', 'debuff'); se.classList.add('sac-chomp'); setTimeout(()=> se.classList.remove('sac-chomp'), 700); } }
    if(ev.kind==='leaderBoon'){ setTimeout(()=>{ const e2 = boardCardEl(ev.targetUid); if(e2){ floatText(e2, `🚩 +${ev.atk}/+${ev.hp}`, 'heal slow'); e2.classList.add('surge-glow'); setTimeout(()=> e2.classList.remove('surge-glow'), 1400); } }, 450); }
    if(ev.kind==='surge'){ try{ SoundKit.rageRoar ? SoundKit.rageRoar() : SoundKit.swipeTone(); }catch(e){} if(el){ floatText(el, `🌋 +${ev.atk}/+${ev.hp}`, 'heal slow'); el.classList.add('surge-glow'); setTimeout(()=> el.classList.remove('surge-glow'), 1400); } }
    else if(ev.kind==='shellUp'){ if(rc){ rc.shellUntil = 1; rc.shellArmor = ev.amount; if(!ev.armorOnly) rc.tempHp = ev.amount;   } try{ updateCardStatusDisplay(ev.targetUid); }catch(e){}   try{ if(!ui27Away()) SoundKit.shellUp(); }catch(e){}   ui31ShellPop(el); if(el){ el.classList.remove('shell-sweep'); void el.offsetWidth; el.classList.add('shell-sweep'); setTimeout(()=> el.classList.remove('shell-sweep'), 900); setTimeout(()=> floatText(el, '🐢 Shell!', 'heal slow'), 450); } }
    else if(ev.kind==='shellDown'){ if(rc){ rc.shellUntil = null; rc.shellArmor = 0; rc.tempHp = 0; } try{ updateCardStatusDisplay(ev.targetUid); }catch(e){}   }
    else if(ev.kind==='swimmer'){ try{ SoundKit.splash ? SoundKit.splash() : SoundKit.swipeTone(); }catch(e){} if(el) floatText(el, '🏊 Quick!', 'quick'); }
    else if(ev.kind==='tailwind'){ try{ SoundKit.swipeTone(); }catch(e){} if(el) floatText(el, ev.heavy ? '🪁 ' + TX('ui.eng20-float-heavy-tail') : ev.quick ? '🪁 Tailwind: Speed 2!' : '🪁 Tailwind!', 'quick'); }
    else if(ev.kind==='bludgeon'){ const t = boardCardEl(ev.targetUid); if(t) shakeEl(t); if(t) floatText(t, '🔨 ' + [ev.atkLost ? '−1⚔' : '', ev.broke ? w2BrokeName(ev.broke) + ' broken' : ''].filter(Boolean).join(' · '), 'debuff'); if(ev.atkLost && rc && rc.atk != null){ rc.atk = Math.max(0, rc.atk - ev.atkLost); try{ updateCardAtkDisplay(ev.targetUid); }catch(e){} } }
    else if(ev.kind==='shed'){ try{ SoundKit.shedTone(); }catch(e){} if(el) floatText(el, ev.molt ? `🦀 +${ev.amount||1}/+${ev.amount||1} · ⏪ +1 Wait` : '🐍 +1/+1', 'heal'); if(ev.molt && rc){ rc.wait = (rc.wait||0) + 1; try{ updateCardWaitDisplay(ev.targetUid, rc.wait); }catch(e){} } }
    else if(ev.kind==='rocket'){ if(el) floatText(el, '🚀 Rocket!', 'quick'); }
    else if(ev.kind==='coffee'){ try{ SoundKit.coffeeTone(); }catch(e){} if(el) floatText(el, ev.twice ? '☕ ×2' : `☕ −${ev.amount} ⏳`, 'quick'); }
    else if(ev.kind==='chilli'){ try{ SoundKit.chilliTone(); }catch(e){} if(el) floatText(el, `🌶️ +${ev.amount}⚔ 🔥`, 'buff'); }
    else if(ev.kind==='chilliBurn'){ if(el) dnFloat(el, ev.amount, {type:'chilli', mods: ev.mods}); }
    else if(ev.kind==='coffeeCrash'){ if(el) floatText(el, '😴 Crash', 'stun'); }
    else if(ev.kind==='inspiredSpent'){ pl2InspireSpent(ev); }
    else if(ev.kind==='inspired'){ pl2InspireFx(ev, rc); }
    else if(ev.kind==='frostbite'){ if(el) floatText(el, `🥶 Frostbite +${ev.amount}/+${ev.amount}`, 'buff'); try{ SoundKit.freezeChime(); }catch(e){} }
    else if(ev.kind==='firstBlood'){ if(el) floatText(el, `🩸 First blood +${ev.amount}`, 'debuff'); try{ SoundKit.backstabSlice ? SoundKit.backstabSlice() : null; }catch(e){} }
    else if(ev.kind==='octolash'){ if(el) floatText(el, `🐙 Octolash ×${ev.amount}`, 'quick'); }
    else if(ev.kind==='creativity'){ if(el) floatText(el, `🎨 +${ev.amount||1}`, 'buff'); if(rc){ rc.creativity = ev.total != null ? ev.total : (rc.creativity||0) + (ev.amount||1); try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} } }
    else if(ev.kind==='prayer'){ try{ SoundKit.prayerTone(); }catch(e){} if(el) floatText(el, `📿 +${ev.amount||1}`, 'buff'); if(rc){ rc.prayerTokens = ev.total != null ? ev.total : (rc.prayerTokens||0) + (ev.amount||1); try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} } }
    else if(ev.kind==='expose'){ SoundKit.exposeTone(); if(el) floatText(el, '🎯 Exposed', 'debuff'); if(rc){ rc.exposed = Math.max(rc.exposed||0, ev.amount||1); try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} } }
    else if(ev.kind==='exposedHit'){ if(rc){ rc.exposed = ev.amount||0; try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} } }
    else if(ev.kind==='exposeFade'){ if(rc){ rc.exposed = 0; try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} } }
    else if(ev.kind==='stun'){ SoundKit.stunTone(); if(el){ shakeEl(el); floatText(el, '💫 Stunned!', 'debuff'); } if(rc) rc.stunned = true; }
    else if(ev.kind==='debuffAttack'){ SoundKit.curse(); statChangeVfx(ev.targetUid, -(ev.amount||0), -(ev.amount2||0)); }
    else if(ev.kind==='addWait'){ SoundKit.curse(); if(el) floatText(el, '+'+ev.amount+'⏳', 'debuff'); }
    else if(ev.kind==='daunt'){ try{ SoundKit.curse(); }catch(e){} if(el) floatText(el, '😨 −'+ev.amount+'⚔', 'debuff'); if(rc){ rc.daunts = (rc.daunts || []).concat({n:ev.amount}); } }
    else if(ev.kind==='recoil'){ try{ SoundKit.recoilTone(); }catch(e){} if(el){ dnFloat(el, ev.amount, {mods: ev.mods});   try{ recoilEl(el, 0.7); }catch(e){} } }
    else if(ev.kind==='ichor'){ if(el){ dnFloat(el, ev.amount, {type:'acid', mods: ev.mods}); if(ev.armor) floatText(el, '−1🛡', 'debuff');   try{ recoilEl(el, 0.6); }catch(e){} } if(rc){ rc.bleed = (rc.bleed||0) + 1; if(ev.armor) rc.armorLoss = (rc.armorLoss||0) + 1; } }
    else if(ev.kind==='cower'){ if(el) floatText(el, ev.mode === 'flee' ? `🫣 Backs off${ev.amount ? ' +' + ev.amount : ''}` : ev.mode === 'armor' ? `🫣 +${ev.armor||0}🛡` : '🫣 Hides', ev.mode === 'flee' && ev.amount ? 'heal' : 'debuff');
      if(rc){ rc.cowering = true; try{ const ce = boardCardEl(ev.targetUid); if(ce) ce.querySelectorAll('.ab-cower').forEach(x=> x.outerHTML = eng15CowerChip(getCardDefs()[rc.defId] && getCardDefs()[rc.defId].effects || {}, true)); }catch(e){} } }
    else if(ev.kind==='armorShred'){ try{ SoundKit.rendTone(); }catch(e){} if(el) floatText(el, '−'+ev.amount+'🛡 for good', 'debuff'); if(rc){ rc.armorLoss = (rc.armorLoss||0) + ev.amount - (ev.tempered||0); if(ev.tempered) rc.tempered = Math.max(0, (rc.tempered||0) - ev.tempered); } updateCardStatusDisplay(ev.targetUid);   }
    else if(ev.kind==='scar'){ SoundKit.scarMark(); if(el) floatText(el, '+'+ev.amount+'🗡', 'debuff'); if(rc) rc.scar = (rc.scar||0) + ev.amount; }
    else if(ev.kind==='cleanse'){ SoundKit.cleanseTone(); if(el){ floatText(el, ev.amount ? `✨ Cleansed ${ev.amount}` : '✨ Cleansed', 'heal'); cleanseVfx(el); } if(rc && !ev.amount){ rc.bleed=0; rc.scar=0; rc.exposed=0; rc.exploit=0; rc.vulnerable=0; rc.feeble=0;   rc.shocked=0; rc.corrode=0; rc.brittle=0; rc.staggered=0; rc.armorLoss=0; }   }
    else if(ev.kind==='stanch'){ try{ SoundKit.cleanseTone(); }catch(e){} if(el){ floatText(el, `🩹 -${ev.amount} 🩸`, 'heal'); cleanseVfx(el); } if(rc) rc.bleed = Math.max(0, (rc.bleed||0) - (ev.amount||0)); }
    else if(ev.kind==='grit'){ SoundKit.gritUp(); if(el) floatText(el, '+'+ev.amount+'⚔', 'gold'); }
    else if(ev.kind==='freeze'){
      if(ui31WasFrozen(ev, rc, el)) ui31FrostRefresh(el); else { SoundKit.freezeChime(); if(el){ shakeEl(el); floatText(el, '❄ Frozen', 'debuff'); } }
      if(rc) rc.frozen = (rc.frozen||0) + 1; }
    else if(ev.kind==='sleep'){ SoundKit.sleepTone(); if(el) floatText(el, '💤 Asleep', 'debuff'); if(rc) rc.asleep = ev.left != null ? ev.left : (rc.asleep||0) + 1; }
    else if(ev.kind==='paralyze'){ SoundKit.paralyzeBuzz(); if(el){ shakeEl(el); floatText(el, '⚡ Paralyzed', 'debuff'); } if(rc) rc.paralyzed = (rc.paralyzed||0) + 1; }
    else if(ev.kind==='stunOnHit'){ SoundKit.stunTone(); if(el){ shakeEl(el); floatText(el, '💫 Stunned!', 'debuff'); } if(rc) rc.stunned = true; }
    else if(ev.kind==='blind'){ SoundKit.blindTone(); if(el) floatText(el, '👁 Blinded', 'debuff'); if(rc) rc.blind = (rc.blind||0) + 1; }
    else if(ev.kind==='tipsy'){ SoundKit.blindTone(); if(el) floatText(el, '🍺 Tipsy', 'debuff'); if(rc) rc.tipsy = (rc.tipsy||0) + 1; }
    else if(ev.kind==='confuse'){ SoundKit.confuseWarble();   if(el) floatText(el, '❓ Confused', 'debuff'); if(rc) rc.confused = (rc.confused||0) + 1; }
    else if(ev.kind==='shock'){ SoundKit.shockTone(); if(el){ shakeEl(el); glitchVfx(el); floatText(el, '🌩 Shocked', 'debuff'); } if(rc) rc.shocked = (rc.shocked||0) + 1; }
    else if(ev.kind==='corrode'){ SoundKit.corrodeTone(); if(el) floatText(el, '-'+ev.amount+'⚔ 🧪', 'debuff'); if(rc) rc.corrode = ev.total != null ? ev.total : Math.max(rc.corrode||0, ev.amount||0); }
    else if(ev.kind==='stagger'){ SoundKit.staggerTone(); if(el){ shakeEl(el); floatText(el, '💢 Staggered', 'debuff'); } if(rc) rc.staggered = (rc.staggered||0) + 1; }
    else if(ev.kind==='berserk'){ const attEl = boardCardEl(ev.attUid); SoundKit.berserkTone(); if(attEl){ shakeEl(attEl); floatText(attEl, '😡 Berserk! +'+ev.amount+'⚔', 'gold'); } }
    else if(ev.kind==='momentum'){ const attEl = boardCardEl(ev.attUid); SoundKit.momentumTone(); if(attEl) floatText(attEl, '⌰ +'+ev.amount+'⚔', 'gold'); }
    else if(ev.kind==='bloodlust'){ const attEl = boardCardEl(ev.attUid); try{ SoundKit.bleedTick(); }catch(e){} if(attEl) floatText(attEl, `🩸 Bloodlust +${ev.amount}⚔`, 'debuff'); }
    else if(ev.kind==='pack'){ setTimeout(()=>{ try{ statChangeVfx(ev.attUid, 0, ev.amount); const el = boardCardEl(ev.attUid); if(el) floatText(el, '🐺 Pack!', 'quick'); SoundKit.momentumTone && SoundKit.momentumTone(); }catch(e){} }, 420); }
    else if(ev.kind==='bleed'){ SoundKit.bleedApply(); if(el) floatText(el, TX('ui.en7-float-bleed', {n: ev.amount}), 'bleed')  ; if(rc) rc.bleed = (rc.bleed||0) + ev.amount; }
    else if(ev.kind==='esprit'){ const attEl = boardCardEl(ev.attUid); SoundKit.espritTone(); if(attEl) floatText(attEl, '🤝 +'+(ev.amount||0)+'⚔'+(ev.hp ? ' +'+ev.hp+'❤' : ''), 'gold'); }
    if(ev.kind==='poison' || ev.kind==='stun' || ev.kind==='scar' || ev.kind==='cleanse' || ev.kind==='freeze' || ev.kind==='sleep' || ev.kind==='paralyze' || ev.kind==='stunOnHit' || ev.kind==='blind' || ev.kind==='shock' || ev.kind==='corrode' || ev.kind==='bleed' || ev.kind==='stagger' || ev.kind==='daunt'  ) updateCardStatusDisplay(ev.targetUid);
  }
  if(ev.type==='statusFx' && ev.kind==='healPoison'){
    const el = boardCardEl(ev.targetUid), rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid], n = ev.amount|0, end = Math.max(0, ev.left|0);
    const step = last=>{ if(rc) rc.poison = last ? end : Math.max(end, (rc.poison||0) - 1); try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} };
    try{ SoundKit.cleanseTone(); }catch(e){}
    if(el && n > 0 && window.SkillFX && SkillFX.poisonPop && fxAtLeast('low') && !reducedMotion()) SkillFX.poisonPop(el, n, {onEach:(i, last)=> step(last)});
    else step(true);
    if(el && n > 0) try{ floatText(el, `-${n} ☠`, 'heal'); }catch(e){}
  }
  if(ev.type==='heal'){
    const el = boardCardEl(ev.targetUid); maybeEmote(ev.targetUid, 'healed');
    const isBloom = ev.attUid !== ev.targetUid && (getCardDefs()[ev.attDefId]||{}).effects && (getCardDefs()[ev.attDefId]||{}).effects.bloom;
    if(isBloom){
      SoundKit.bloomTone();
      const srcEl = boardCardEl(ev.attUid);
      if(srcEl) floatText(srcEl, '🌸', 'heal');
    } else {
      SoundKit.healTone();
    }
    const regenSelf = !!(el && ev.attUid != null && String(ev.attUid) === String(ev.targetUid) && ((getCardDefs()[ev.attDefId]||{}).effects||{}).regen
      && window.SkillFX && SkillFX.regen && fxAtLeast('med') && !reducedMotion() && skillFxOnce('regen' + ev.targetUid));
    if(regenSelf){ const amt = ev.amount, uid = ev.targetUid; try{ SkillFX.regen(el, {onDone:()=>{ const e2 = boardCardEl(uid) || el; if(e2 && e2.isConnected) floatText(e2, '➕'+amt, 'heal'); }}); }catch(e){ floatText(el, '➕'+ev.amount, 'heal'); } }
    else if(el){ floatText(el, '➕'+ev.amount, 'heal'); try{ if(window.SkillFX && SkillFX.healPlus && fxAtLeast('low') && !reducedMotion()) SkillFX.healPlus(el); }catch(e){} }
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
    if(rc){ rc.hp = Math.min(rc.maxHp||(rc.hp+ev.amount), rc.hp + ev.amount); }
    updateCardHpDisplay(ev.targetUid);
  }
  if(ev.type==='sap'){
    const el = boardCardEl(ev.attUid);
    SoundKit.sapDrain();
    if(el) floatText(el, '➕'+ev.amount, 'heal');
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.attUid];
    if(rc){ rc.hp = Math.min(rc.maxHp||(rc.hp+ev.amount), rc.hp + ev.amount); }
    updateCardHpDisplay(ev.attUid);
  }
  if(ev.type==='explode'){
    const el = boardCardEl(ev.uid);
    SoundKit.boom();
    if(el){ shakeEl(el); floatText(el, '💣 Boom!', 'debuff'); }
  }
  if(ev.type==='namedBuff'){
    if(ev.broodkeeper && SoundKit.broodTend) SoundKit.broodTend(); else SoundKit.buffUp();
    statChangeVfx(ev.targetUid, ev.amount||0, ev.amount2||0);
  }
  if(ev.type==='thorns'){
    SoundKit.thornsTone(); flashDmg(ev.targetUid, ev.dmg, false);
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
    if(rc) rc.hp = Math.max(0, rc.hp - ev.dmg);
    updateCardHpDisplay(ev.targetUid);
  }
  if(ev.type==='reflect'){
    SoundKit.reflectTone(); flashDmg(ev.targetUid, ev.dmg, false);
    const el = boardCardEl(ev.targetUid); if(el) floatText(el, '🪞', 'quick');
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
    if(rc) rc.hp = Math.max(0, rc.hp - ev.dmg);
    updateCardHpDisplay(ev.targetUid);
  }
  if(ev.type==='pierceHQ'){
    const el = hqTileEl(ev.targetSide);
    SoundKit.pierceTone();
    if(el) flashHqDamage(el);
    { const at = hqRibbonFloatAnchor(ev.targetSide) || el; if(at) dnFloat(at, ev.dmg, {addCls:'hq-big', fit:false}); }
    const mm = matchState;
    displayHqDamage(mm, ev.targetSide, ev.dmg);
  }
  if(ev.type==='overwhelmHQ'){
    const el = hqTileEl(ev.targetSide);
    SoundKit.overwhelmTone();
    if(el){ shakeEl(el); flashHqDamage(el); }
    { const at = hqRibbonFloatAnchor(ev.targetSide) || el; if(at) dnFloat(at, ev.dmg, {addCls:'hq-big', fit:false}); }
    const mm = matchState;
    displayHqDamage(mm, ev.targetSide, ev.dmg);
  }
  if(ev.type==='wave'){
    const el = boardCardEl(ev.targetUid); try{ SoundKit.splash(); }catch(e){}
    const rideFx = !!(window.SkillFX && SkillFX.waveRide && hasGsap() && !reducedMotion() && fxAtLeast('low'));
    const sc = (()=>{ try{ const w = el && el.offsetWidth, r = w ? el.getBoundingClientRect().width / w : 1; return r > .05 && r < 20 ? r : 1; }catch(e){ return 1; } })();
    if(el) floatText(el, ev.blocked ? (ev.bob ? '〰️ Bob' : ev.awash ? '〰️ ' + TX('ui.fxaud2-float-currents') : '〰️ Wave!') : `〰️ ${ev.dir === 'left' ? '←' : '→'}${ev.cols > 1 ? ' ' + ev.cols : ''}`, 'quick');
    if(ev.blocked && el && rideFx && SkillFX.waveBob) SkillFX.waveBob(el, {dir:ev.dir, scale:sc, speed:(matchState && matchState.speedMult) || 1, touch:(ev.touchUids || []).map(u=> boardCardEl(u)).filter(Boolean)});
    const fromRect = el && !ev.blocked ? el.getBoundingClientRect() : null;
    if(!ev.blocked){ const m = matchState, pid = ev.targetSide==='A' ? 1 : 2, rr = m && m.replayRows && m.replayRows[pid];
      if(!ev.slotMode && rr && Array.isArray(ev.order)){ const L = rr.left.length, C = rr.center.length, o = ev.order;
        rr.left = o.slice(0, L).reverse(); rr.center = o.slice(L, L + C); rr.right = o.slice(L + C); }
      else if(ev.slotMode){
        if(m && m.replayCards) (ev.moves||[]).forEach(mv=>{ if(m.replayCards[mv.uid]) m.replayCards[mv.uid].slot = mv.to; });
        if(rr){ const all = ['left','center','right'].flatMap(ln=> rr[ln]);
          const slotOf = u=>{ const mv = (ev.moves||[]).find(x=> String(x.uid)===String(u)); if(mv) return mv.to; const rc = m.replayCards && m.replayCards[u]; return rc && rc.slot!=null ? rc.slot : 0; };
          rr.center = all.filter(u=> slotOf(u)===0); rr.left = all.filter(u=> slotOf(u)<0).sort((a,b)=> Math.abs(slotOf(a))-Math.abs(slotOf(b))); rr.right = all.filter(u=> slotOf(u)>0).sort((a,b)=> slotOf(a)-slotOf(b)); }
      } else if(rr && ev.aUid != null){ let aL=null, aI=-1, bL=null, bI=-1;
        ['left','center','right'].forEach(ln=>{ const ia = rr[ln].indexOf(ev.aUid); if(ia!==-1){ aL=ln; aI=ia; } const ib = rr[ln].indexOf(ev.bUid); if(ib!==-1){ bL=ln; bI=ib; } });
        if(aL && bL){ const t = rr[aL][aI]; rr[aL][aI] = rr[bL][bI]; rr[bL][bI] = t; } }
      try{ renderBoard({collapseLandingUids:[]}); }catch(e){}
      const e2 = boardCardEl(ev.targetUid);
      if(e2 && fromRect && rideFx) SkillFX.waveRide(e2, {from:fromRect, dir:ev.dir, scale:sc, speed:(matchState && matchState.speedMult) || 1, touch:[ev.swapUid, ev.crashUid].filter(u=> u != null).map(u=> boardCardEl(u)).filter(Boolean)}); }
  }
  if(ev.type==='charge'){ updateChargeBadge(ev.uid, ev.left, !!ev.fired); if(ev.fired){ const el = boardCardEl(ev.uid); if(el) floatText(el, '⏲️ Charge!', 'gold'); try{ SoundKit.gritUp(); }catch(e){} } }
  if(ev.type==='restless'){ const m = matchState, pid = ev.side==='A' ? 1 : 2, rr = m && m.replayRows && m.replayRows[pid];
    const moves = [{uid:ev.uid, to:ev.to}].concat(ev.swapUid != null ? [{uid:ev.swapUid, to:ev.from}] : []);
    if(m && m.replayCards) moves.forEach(mv=>{ if(m.replayCards[mv.uid]) m.replayCards[mv.uid].slot = mv.to; });
    if(rr){ const all = ['left','center','right'].flatMap(ln=> rr[ln]); const slotOf = u=>{ const mv = moves.find(x=> String(x.uid)===String(u)); if(mv) return mv.to; const rc = m.replayCards && m.replayCards[u]; return rc && rc.slot!=null ? rc.slot : 0; };
      rr.center = all.filter(u=> slotOf(u)===0); rr.left = all.filter(u=> slotOf(u)<0).sort((a,b)=> Math.abs(slotOf(a))-Math.abs(slotOf(b))); rr.right = all.filter(u=> slotOf(u)>0).sort((a,b)=> slotOf(a)-slotOf(b)); }
    try{ renderBoard({collapseLandingUids:[]}); }catch(e){}
    const el = boardCardEl(ev.uid); if(el) floatText(el, '👣', 'quick'); }
  if(ev.type==='swapPositions'){
    SoundKit.shift();
    const targetPid = ev.targetSide==='A' ? 1 : 2;
    const rr = matchState.replayRows && matchState.replayRows[targetPid];
    if(rr){
      let aLane=null, aIdx=-1, bLane=null, bIdx=-1;
      ['left','center','right'].forEach(lane=>{
        const ia = rr[lane].indexOf(ev.aUid); if(ia!==-1){ aLane=lane; aIdx=ia; }
        const ib = rr[lane].indexOf(ev.bUid); if(ib!==-1){ bLane=lane; bIdx=ib; }
      });
      if(aLane && bLane){
        const tmp = rr[aLane][aIdx];
        rr[aLane][aIdx] = rr[bLane][bIdx];
        rr[bLane][bIdx] = tmp;
      }
    }
    const elA = boardCardEl(ev.aUid), elB = boardCardEl(ev.bUid);
    if(elA) floatText(elA, '🔀 Scurry!', '');
    if(elB) floatText(elB, '🔀 Scurry!', '');
    renderBoard({collapseLandingUids:[]});
  }
  if(ev.type==='gash'){
    const el = boardCardEl(ev.targetUid);
    SoundKit.gashTone();
    if(el) floatText(el, TX('ui.en7-float-bleed', {n: ev.amount}), 'bleed');
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
    if(rc) rc.bleed = (rc.bleed||0) + ev.amount;
    updateCardStatusDisplay(ev.targetUid);
  }
  if(ev.type==='tipsySwing'){ const el = boardCardEl(ev.attUid); if(el){ el.classList.remove('tipsy-lurch'); void el.offsetWidth; el.style.setProperty('--lurch', (ev.drift<0 ? -1 : 1)*14 + 'px'); el.classList.add('tipsy-lurch'); setTimeout(()=> el.classList.remove('tipsy-lurch'), 700); if(ev.miss) setTimeout(()=> floatText(el, '🍺 Miss!', 'debuff'), animMs().windup); } }
  if(ev.type==='confusedWhiff'){ const el = boardCardEl(ev.uid); if(el){ floatText(el, '❓ Fizzle', 'debuff'); } }
  if(ev.type==='dynamite'){ const el = boardCardEl(ev.uid); const bf = document.getElementById('battlefieldEl');
    try{ SoundKit.siegeTone ? SoundKit.siegeTone() : (SoundKit.thud && SoundKit.thud()); }catch(e){}
    if(el && !reducedMotion()){ const r = el.getBoundingClientRect(), b = document.createElement('div'); b.className = 'dyn-blast'; b.setAttribute('aria-hidden', 'true'); b.style.left = (r.left + r.width/2) + 'px'; b.style.top = (r.top + r.height/2) + 'px'; document.body.appendChild(b); setTimeout(()=> b.remove(), 900); }
    if(bf && !reducedMotion()){ bf.classList.remove('dyn-shake'); void bf.offsetWidth; bf.classList.add('dyn-shake'); setTimeout(()=> bf.classList.remove('dyn-shake'), 600); } }
  if(ev.type==='deflect'){ const el = boardCardEl(ev.uid); if(el) try{ floatText(el, '🪖 Deflect!', 'buff'); }catch(e){} }
  if(ev.type==='fuse'){ const el = boardCardEl(ev.uid); const fb = el && el.querySelector('.fuse-badge'); if(fb){ fb.textContent = '🧨' + ev.left; fb.classList.toggle('is-last', ev.left === 1); if(!ev.left) fb.remove(); } }
  if(ev.type==='blindMiss'){
    const el = boardCardEl(ev.attUid), tgt = ev.targetUid != null ? boardCardEl(ev.targetUid) : (ev.night && ev.targetKind === 'hq' ? hqTileEl(ev.side === 'A' ? 'B' : 'A') : null);
    if(quickImpactMs(ev) == null && !forkLaterLine(ev) && !ev.ranged  ) animateAttacker(ev.attUid, ev.side==='A');
    setTimeout(()=>{ SoundKit.blindTone(); const on = (ev.night && tgt && tgt.isConnected ? tgt : null) || el; if(on) floatText(on, (ev.night && window.FX && FX.B && FX.B.missText && FX.B.missText(ev, matchState)) || (ev.night ? 'Miss!' : '👁 Miss!'), 'debuff'); }, quickImpactMs(ev) != null ? quickImpactMs(ev) : animMs().windup);
  }
  if(ev.type==='poisonTick'){
    SoundKit.bubble(); const el = boardCardEl(ev.uid); shakeEl(el); tintPulse(el, 'poison-tint-pulse');
    poisonBubbleBurstVfx(ev.uid);
    dnFloat(el, ev.dmg, {type:'poison', mods: ev.mods, cls:'poison-tick'});
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc) rc.hp = Math.max(0, rc.hp - ev.dmg);
    updateCardHpDisplay(ev.uid);
    if(ev.decay){ const u = ev.uid; setTimeout(()=>{
      const rc2 = matchState && matchState.replayCards && matchState.replayCards[u]; if(rc2) rc2.poison = Math.max(0, (rc2.poison||0) - 1);
      const left = rc2 ? rc2.poison : ((currentCardByUid(u) || {}).poison || 0);
      ui30StackGo(u, 'poison', left); }, EN3_STACK_DROP_MS()); }
  }
  if(ev.type==='undeadHeal'){
    try{ SoundKit.bleedTick(); }catch(e){} const el = boardCardEl(ev.uid); shakeEl(el); tintPulse(el, 'bleed-tint-pulse');
    if(el) floatText(el, TX('ui.eng26-float-undead-heal'), 'debuff slow');
    dnFloat(el, ev.dmg, {type:'true', cls:'bleed-tick'});
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc) rc.hp = Math.max(0, rc.hp - ev.dmg);
    updateCardHpDisplay(ev.uid);
  }
  if(ev.type==='undeadCure'){
    const el = boardCardEl(ev.uid); tintPulse(el, 'bleed-tint-pulse');
    if(el) floatText(el, TX('ui.eng26-float-undead-cure', {n: ev.bleed}), 'debuff');
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc) rc.bleed = (rc.bleed||0) + (ev.bleed||0);
    try{ updateCardStatusDisplay(ev.uid); }catch(e){}
  }
  if(ev.type==='bleedTick'){
    SoundKit.bleedTick(); const el = boardCardEl(ev.uid); shakeEl(el); tintPulse(el, 'bleed-tint-pulse');
    dnFloat(el, ev.dmg, {type:'bleed', mods: ev.mods, cls:'bleed-tick'});
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.hp = Math.max(0, rc.hp - ev.dmg); if(ev.decay) rc.bleed = Math.max(0, (rc.bleed||0) - 1); }
    updateCardHpDisplay(ev.uid);
    if(ev.decay) ui30StackGo(ev.uid, 'bleed', rc ? rc.bleed : ((currentCardByUid(ev.uid) || {}).bleed || 0));
    else { try{ updateCardStatusDisplay(ev.uid); }catch(e){} }
  }
  if(ev.type==='washCrash'){
    try{ SoundKit.thud ? SoundKit.thud() : (SoundKit.quick && SoundKit.quick()); }catch(e){}
    [[ev.uid, ev.dmg, ev.mods], [ev.otherUid, ev.otherDmg, ev.otherMods]].forEach(([u, d, md])=>{ const el = boardCardEl(u); if(el){ shakeEl(el); dnFloat(el, d, {mods: md, cls:'bleed-tick'}); }
      const rc = matchState && matchState.replayCards && matchState.replayCards[u]; if(rc) rc.hp = Math.max(0, rc.hp - (d|0)); updateCardHpDisplay(u); });
  }
  if(ev.type==='bleedFade'){
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc) rc.bleed = Math.max(0, ev.left|0);
    ui30StackGo(ev.uid, 'bleed', Math.max(0, ev.left|0));
  }
  if(ev.type==='bloom' && ev.failed){
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.atk = (rc.atk||0) + (ev.atk||0); rc.maxHp = (rc.maxHp||0) + (ev.hp||0); rc.hp = (rc.hp||0) + (ev.hp||0); rc.bloomed = true; }
    const el = boardCardEl(ev.uid); const done = ()=>{ try{ if(el) floatText(el, `🥀 +${ev.atk||1}/+${ev.hp||1}`, 'buff'); updateCardHpDisplay(ev.uid); updateCardAtkDisplay(ev.uid); }catch(e){} };
    try{ if(el && window.SkillFX && SkillFX.bloomFail) SkillFX.bloomFail(el, {onDone: done}); else done(); }catch(e){ done(); }
  }
  if(ev.type==='bloom' && !ev.parasite && !ev.failed){
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.atk = (rc.atk||0) + (ev.atk||0); rc.maxHp = (rc.maxHp||0) + (ev.hp||0); rc.hp = (rc.hp||0) + (ev.hp||0); }
    try{ SoundKit.bloomTone(); }catch(e){}
    setTimeout(()=> afterSettle(boardCardEl(ev.copyUid) ? ev.copyUid : ev.uid, (el, r, row0)=>{ try{ floatText(el || fxHostAt(row0, 1900, r), ev.clone ? '🌸' : `🌸 +${ev.copyAtk != null ? ev.copyAtk : 1}/+${ev.copyHp != null ? ev.copyHp : 1}`, 'buff');   }catch(e){} }), 90);
    try{ updateCardHpDisplay(ev.uid); updateCardAtkDisplay(ev.uid); }catch(e){}
  }
  if(ev.type==='decayTick'){
    SoundKit.corrodeTone(); const el = boardCardEl(ev.uid); shakeEl(el); tintPulse(el, 'bleed-tint-pulse');
    dnFloat(el, ev.dmg, {type:'decay', mods: ev.mods, cls:'bleed-tick'}); if(ev.atk) setTimeout(()=>{ try{ floatText(el, '−'+ev.atk+'⚔', 'debuff'); }catch(e){} }, 220);
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.hp = Math.max(0, rc.hp - ev.dmg); if(rc.atk!=null) rc.atk = Math.max(0, rc.atk - ev.atk); }
    updateCardHpDisplay(ev.uid); try{ updateCardAtkDisplay(ev.uid); }catch(e){}
  }
  if(ev.type==='revive'){
    SoundKit.buffUp(); const el = boardCardEl(ev.uid);
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.hp = 1; rc.poison = 0; rc.stunned = false; rc.revivedOnce = true; }
    if(el){ floatText(el, '✨ Revived!', 'gold'); el.classList.remove('has-wings', 'has-revive'); el.querySelectorAll('.angel-wings, .revive-mark').forEach(x=> x.classList.add('is-spending')); el.querySelectorAll('.ab-revive').forEach(x=> x.classList.add('is-used')); }
    updateCardHpDisplay(ev.uid); updateCardStatusDisplay(ev.uid);
  }
  if(ev.type==='death'){ SoundKit.at(boardCardEl(ev.uid), ()=>{ SoundKit.death(); if(!ev.revives) deathVfx(ev.uid); });   try{ maybeBark(ev.uid, 'death'); }catch(e){} maybeSpeak(ev.uid, 'onDeath'); maybeEmote(ev.uid, 'death');
    { const k = EMOTE_LAST_HIT.get(String(ev.uid)); EMOTE_LAST_HIT.delete(String(ev.uid));
      if(k && k.by!=null && k.round === ((matchState && matchState.round) || 0)) setTimeout(()=>{ let said = false; try{ said = maybeBark(k.by, 'kill'); }catch(e){} if(!said) maybeEmote(k.by, 'kill'); }, 350); } }
  if(ev.type==='collapseIn'){ SoundKit.shift(); }
  if(ev.type==='spawn' && ev.kind==='bloom'){ try{ bloomCopyVfx(ev.nearUid, ev.uids && ev.uids[0]); }catch(e){} }
  if(ev.type==='spawn'){ if(ev.cause==='shieldCall'){ try{ SoundKit.shieldDrop(); }catch(e){} setTimeout(()=>{ const el = boardCardEl(ev.uids && ev.uids[0]); if(el){ try{ if(window.SkillFX && SkillFX.shieldDrop) SkillFX.shieldDrop(el); }catch(e){} try{ floatText(el, '🛡️ Shield Call', 'buff'); }catch(e){} } }, 60); } else if(ev.kind === 'bulwark') SoundKit.constructTone();   else if(ev.kind === 'brood') SoundKit.silkDrop();   else SoundKit.buzz();
    if(ev.cause === 'onDeathSpawn' && ev.kind !== 'crystal' && ev.kind !== 'relic'){ const u0 = (ev.placements && ev.placements[0] && ev.placements[0].uid) != null ? ev.placements[0].uid : (ev.uids || [])[0];   if(u0 != null) setTimeout(()=>{ try{ bugCrawlVfx(boardCardEl(u0)); }catch(e){} }, 200); } }
  const RESOURCE_FLOAT_CLASS = {hudPearlPill:'pearl'  , hudGracePill:'grace', hudDevilryPill:'devilry', hudStonePill:'stone', hudLumberPill:'lumber', hudElementalEnergyPill:'elementalenergy'};
  function floatResourceGain(ev, glyph, pillId, sound){
    sound();
    const flavorCls = RESOURCE_FLOAT_CLASS[pillId] || 'lumber';
    const cardEl = (ev.uid!=null && ev.cause !== 'worthyDeath') ? boardCardEl(ev.uid) : null;
    if(cardEl) floatText(cardEl, `+${ev.amount}${glyph}`, flavorCls, {top0: ((cardEl.closest('.top-play-row') || cardEl.closest('#rowEnemy')) ? 3 : 14)});
    const pillEl = document.getElementById(pillId);
    if(pillEl){
      pillEl.classList.remove('bing'); void pillEl.offsetWidth;
      pillEl.classList.add('bing');
      setTimeout(()=> pillEl.classList.remove('bing'), 400);
      if(!cardEl) floatText(pillEl, `+${ev.amount}`, flavorCls);
    }
  }
  if(ev.type==='gold') floatResourceGain(ev, '🪙', trGoldPillId(ev.side), SoundKit.gold);
  if(ev.type==='crown'){ try{ trCrownVfx(ev); }catch(e){} }
  if(ev.type==='statusFx' && ev.kind==='transform'){ try{ trTransformVfx(ev); }catch(e){} }
  if(ev.type==='grace') floatResourceGain(ev, '🕊️', 'hudGracePill', SoundKit.grace);
  if(ev.type==='devilry') floatResourceGain(ev, '★', 'hudDevilryPill', SoundKit.devilryTone);
  if(ev.type==='stone') floatResourceGain(ev, '🪨', 'hudStonePill', SoundKit.gold);
  if(ev.type==='lumber') floatResourceGain(ev, '🪵', 'hudLumberPill', SoundKit.gold);
  if(ev.type==='metal') floatResourceGain(ev, '🔩', 'hudMetalPill', SoundKit.gold);
  if(ev.type==='pearl') floatResourceGain(ev, '⚪', 'hudPearlPill', SoundKit.gold);
  if(ev.type==='uranium') floatResourceGain(ev, '☢️', 'hudUraniumPill', SoundKit.gold);
  if(ev.type==='friction'){ const el = boardCardEl(ev.targetUid), rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
    if(rc) rc.hp = Math.max(0, (rc.hp||0) - (ev.dmg||0)); try{ updateCardHpDisplay(ev.targetUid); }catch(e){}
    if(el){ shakeEl(el); dnFloat(el, ev.dmg, {mods: ev.mods}); }   try{ SoundKit.hitAt(ev.dmg||1, false); }catch(e){} }
  if(ev.type==='fieldTick' && ev.field==='tideSpout'){ try{ SoundKit.splash(); }catch(e){} if(ev.tideIn) try{ tideWaveVfx('flow'); }catch(e){} }
  if(ev.type==='irradiation'){ const el = boardCardEl(ev.uid), rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if((ev.points||[]).length) try{ SoundKit.radSizzle((ev.points||[]).length); }catch(e){}
    const lost = {hp:0, atk:0, sk:0}; (ev.points||[]).forEach(p=>{ if(p.kind==='hp') lost.hp++; else if(p.kind==='atk') lost.atk++; else lost.sk++; });
    if(rc){ rc.irradiation = ev.left; rc.maxHp = Math.max(0, (rc.maxHp||0) - lost.hp); if(rc.hp > rc.maxHp) rc.hp = rc.maxHp; rc.atk = Math.max(0, (rc.atk||0) - lost.atk); }
    try{ updateCardStatusDisplay(ev.uid); updateCardHpDisplay(ev.uid); }catch(e){}
    if(el) try{ floatText(el, `☢️${lost.hp ? ' −' + lost.hp + '❤' : ''}${lost.atk ? ' −' + lost.atk + '⚔' : ''}${lost.sk ? ' −' + lost.sk + ' skill' : ''}`, 'debuff'); el.classList.add('irradiate-pulse'); setTimeout(()=> el.classList.remove('irradiate-pulse'), 900); }catch(e){} }
  if(ev.type==='fieldTick' && ev.field==='cometRain') cometRainVfx();
  if(ev.type==='fieldTick' && ev.field==='comet') cometStrikeVfx(ev);
  if(ev.type==='fieldTick' && ev.field==='eruptionReset'){ try{ battleToast(TX('toast.the-mountain-settles-and-comets-will'), 'warn', 'field'); }catch(e){} }
  if(ev.type==='fieldTick' && (ev.field==='swampFever' || ev.field==='freezing')){ const el = boardCardEl(ev.uid), rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(ev.field==='swampFever'){ if(rc) rc.poison = ev.total != null ? ev.total : (rc.poison||0) + 1; if(el) try{ floatText(el, TX('ui.en7-float-poison', {n: 1}), 'poison'); SoundKit.poisonApply(); }catch(e){} }
    else { if(rc) rc.frozen = Math.max(rc.frozen||0, 1); if(el) try{ floatText(el, '🧊 Frozen', 'debuff'); SoundKit.freezeChime && SoundKit.freezeChime(); }catch(e){} }
    try{ updateCardStatusDisplay(ev.uid); }catch(e){} }
  if(ev.type==='fieldTick' && (ev.field === 'scorchedSweep' || ev.field === 'wildfireSweep' || ev.field === 'wildfire')){ try{ scorchSweepVfx(ev); }catch(e){} }
  if(ev.type==='fieldTick' && ev.field === 'scorched'){ try{ groundBoilVfx(ev); }catch(e){} }
  if(ev.type==='fieldTick' && !['frozen', 'tideSpout', 'comet', 'cometRain', 'eruptionReset', 'swampFever', 'freezing', 'scorched', 'scorchedSweep', 'wildfire', 'wildfireSweep', 'fieldKind'  ].includes(ev.field) && !FIELD2_OWN_TICKS.has(ev.field)){ const el = boardCardEl(ev.uid);
    const fieldGlyph = {eruption:'🌋', lavaTide:'🌋', irradiated:'☢️', scorched:'🔥'}[ev.field] || '🔥';
    if(el) try{ ev.field === 'petrify' ? floatText(el, '🪨 Stone', 'debuff') : ev.field === 'irradiated' ? floatText(el, `☢️ +${ev.tokens||0}`, 'debuff') : (ev.dmg ? dnFloat(el, ev.dmg, {type: ev.dmgType || (ev.freeze ? 'cold' : 'heat'), mods: ev.mods}) : floatText(el, `🌧️+${ev.heal}`, 'heal')); }catch(e){}
    if(ev.field==='petrify' && el){ el.classList.add('is-petrified'); try{ SoundKit.thud ? SoundKit.thud() : null; }catch(e){} }
    if(ev.field==='lavaTide' && el){ el.classList.add('lava-tide-hit'); setTimeout(()=> el.classList.remove('lava-tide-hit'), 900); eruptionGeyserVfx(el); try{ SoundKit.boom ? SoundKit.boom() : null; }catch(e){} }
    if(ev.field==='irradiated'){ try{ (SoundKit.geigerSoft || SoundKit.geiger)(ev.tokens||1); }catch(e){} }
    if(ev.field==='irradiated'){ const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid]; if(rc) rc.irradiation = ev.total; try{ updateCardStatusDisplay(ev.uid); }catch(e){}
      const src = boardCardEl(ev.srcUid); if(src){ src.classList.add('irradiate-pulse'); setTimeout(()=> src.classList.remove('irradiate-pulse'), 900); } }
    if(ev.field==='scorched' && el){ el.classList.add('erupt-hit'); setTimeout(()=> el.classList.remove('erupt-hit'), 900); try{ const F = window.SkillFX; if(F && F.scorch && fxAtLeast('low')) F.scorch(el); }catch(e){} try{ SoundKit.boom ? SoundKit.boom() : null; }catch(e){} }
    if(ev.field==='eruption'){ try{ const bf = document.getElementById('battlefieldEl'); if(bf && fxAtLeast('low')){ bf.classList.remove('erupt-rumble'); void bf.offsetWidth; bf.classList.add('erupt-rumble'); setTimeout(()=> bf.classList.remove('erupt-rumble'), 700); } SoundKit.boom ? SoundKit.boom() : null; }catch(e){}
      if(el){ el.classList.add('erupt-hit'); setTimeout(()=> el.classList.remove('erupt-hit'), 900); eruptionGeyserVfx(el); } }
    if(ev.field==='immolation'){ const src = boardCardEl(ev.srcUid); if(src){ src.classList.add('immolate-pulse'); setTimeout(()=> src.classList.remove('immolate-pulse'), 900); } } }
  if(ev.type==='remember' && ev.uid != null){ const el = boardCardEl(ev.uid); const rcR = matchState && matchState.replayCards && matchState.replayCards[ev.uid]; if(rcR) rcR.rememberSpent = true;
    if(el){ try{ floatText(el, `🕯️ +${ev.spent}/+${ev.spent}`, 'gold'); }catch(e){} en20CandleVfx(el); } }
  if(ev.type==='cageBroken'){ try{ SoundKit.unlock && SoundKit.unlock(); }catch(e){} if(ev.owner==='A') battleToast(TX('toast.your-leader-is-free'), 'ok'); }
  if(ev.type==='curseTick'){ try{ SoundKit.curseTickTone(); }catch(e){} const el = boardCardEl(ev.uid); if(el) try{ dnFloat(el, ev.dmg, {type:'curse', mods: ev.mods}); }catch(e){} }
  if(ev.type==='exaltTick'){ const el = boardCardEl(ev.uid), rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid]; if(el) try{ floatText(el, `✨ +${ev.heal}`, 'heal'); }catch(e){}
    if(rc){ rc.hp = Math.min(rc.maxHp || (rc.hp + ev.heal), (rc.hp || 0) + ev.heal); } try{ updateCardHpDisplay(ev.uid); }catch(e){} }
  if(ev.type==='wash'){ try{ washPushVfx(ev); }catch(e){}
    if(ev.spout && ev.dmg){ const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.hp = Math.max(0, (rc.hp||0) - ev.dmg); try{ updateCardHpDisplay(ev.targetUid); }catch(e){} } }
  if(ev.type==='phase' && matchState && matchPhaseMatters(matchState)){ try{ syncNightVeil(matchState, ev.phase); }catch(e){} }
  if(ev.type==='phase' || ev.type==='moon' || (ev.type==='statusFx' && (ev.kind==='stateSkill' || ev.kind==='phaseGrow' || ev.kind==='phaseFade'))) pl1HandPreviewSoon();
  if(ev.type==='wind'){ try{ const mine = ev.from === (matchState && matchState.sideOf ? matchState.sideOf(1) : 'A'); if(matchState) matchState._windNow = {windy: !!ev.windy, mine, kind: ev.kind || null  };
      if(matchState && ev.windy && ev.kind !== 'cross' && ev.kind !== 'heavyCross') matchState._windLastMine = mine;
      const bf = document.getElementById('battlefieldEl'); if(bf){ bf.classList.toggle('is-windy', !!ev.windy); refreshBfPills(matchState); } syncWindField(matchState); syncWindBadges(); }catch(e){} }
  if(ev.type==='moon' && matchState && matchHasMoonCards(matchState)){ try{ const mp = MOON_PHASES[ev.phase] || MOON_PHASES[0]; battleToast(`${mp[0]} ${mp[1]} tonight.`, 'ok', 'world'); }catch(e){} }
  if(ev.type==='phase' && matchState && matchPhaseMatters(matchState)){ try{ battleToast(ev.phase==='night' ? TX('toast.night-falls') : ev.phase==='twilight' ? TX('toast.twilight-day-and-night-creatures-are') : TX('toast.day-breaks'), 'ok', 'world'); }catch(e){}
    try{ if(ev.phase==='night'){ SoundKit.nightSwell(); if(fullMoonFieldUp(matchState)){ SoundKit.moonHowl(); moonHowlVfx(); } else SoundKit.wolfHowl(); } else if(ev.phase==='twilight') SoundKit.nightSwell(); else SoundKit.dawnChime(); }catch(e){} }
  if(ev.type==='fieldSet' && ev.field==='moon' && matchState){ setTimeout(()=>{ try{ SoundKit.moonHowl(); moonHowlVfx(); }catch(e){} }, 700); }
  if(ev.type==='statusFx' && (ev.kind==='phaseGrow' || ev.kind==='phaseFade')){
    const grow = ev.kind==='phaseGrow';
    statChangeVfx(ev.attUid, ev.amount||0, ev.hp||0);
    try{ if(grow) SoundKit.growthSwell(); }catch(e){}
    const el = boardCardEl(ev.attUid);
    if(el){ el.classList.toggle('phase-aura', grow); el.classList.toggle('phase-night', ev.phase==='night'); if(grow){ el.classList.remove('phase-burst'); void el.offsetWidth; el.classList.add('phase-burst'); setTimeout(()=> el.classList.remove('phase-burst'), 1400); } }
  }
  if(ev.type==='spell'){
    try{ SoundKit.trigger(); }catch(e){}
    try{ battleToast(`✨ ${(getCardDefs()[ev.defId]||{}).name || 'Spell'}: ${spellText(getCardDefs()[ev.defId])}`, 'ok', 'spell'); }catch(e){}
    const lbl = (ev.action==='hasten' || ev.action==='tailwind') ? n=> '−'+n+' ⏳' : ev.action==='mend' ? n=> '+'+n+' ❤' : n=> '−'+n+' ⚔';
    (ev.targets||[]).forEach((t, i)=> setTimeout(()=>{ const el = boardCardEl(t.uid); if(el){ floatText(el, lbl(t.amount), ev.action==='sap' ? 'debuff' : 'heal'); } }, i*90));
    setTimeout(()=>{ try{ renderBoard(); }catch(e){} }, 300);
  }
  if(ev.type==='fieldSet'){ try{ const F = matchState && matchState.engine && matchState.engine.FIELDS && matchState.engine.FIELDS[ev.field]; if(F) battleToast(`${F.icon} ${F.name}: ${F.text}`, 'ok', 'field'); }catch(e){} }
  if(ev.type==='elementalEnergy') floatResourceGain(ev, '✨', 'hudElementalEnergyPill', SoundKit.grace);
  if(ev.type==='bounty'){ const src = ev.uid ? boardCardEl(ev.uid) : null; if(ev.uid) itemDropVfx(ev.uid, '🪵'); else SoundKit.gold();
    if(ev.amount > 0){ const pillId = 'hudLumberPill' + (matchState && ev.side === matchState.sideOf(viewerHandPid(matchState)) ? '' : 'Enemy');
      const from = src ? src.getBoundingClientRect() : null;
      setTimeout(()=>{ if(document.getElementById(pillId)) resourceGainVfx(from || document.getElementById(pillId).getBoundingClientRect(), [{amount:ev.amount, glyph:'🪵', pillId}]);
        else if(src && src.isConnected) floatText(src, `+${ev.amount} 🪵`, 'gold'); }, 380); } }
  if(ev.type==='exile') SoundKit.exile();
  if(ev.type==='draw'){ SoundKit.draw(); eng19DrawShown(ev); }
  if(ev.type==='overdraw'){ SoundKit.draw(); animateOverdraw(ev); }
  if(ev.type==='waitTick'){
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc) rc.wait = ev.waitRemaining;
    SoundKit.waitTickTone();
    updateCardWaitDisplay(ev.uid, ev.waitRemaining);
  }
  if(ev.type==='ready'){
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc) rc.wait = 0;
    SoundKit.readyChime();
    playReadyFlourish(ev.uid);
    try{ fx9GuardSync(boardCardEl(ev.uid), currentCardByUid(ev.uid)); }catch(e){}
    const readyEl = boardCardEl(ev.uid);
    if(readyEl){
      readyEl.classList.remove('ready-pulse'); void readyEl.offsetWidth;
      readyEl.classList.add('ready-pulse');
      setTimeout(()=>{ readyEl.classList.remove('ready-pulse'); settleRestPose(readyEl);   }, 460);
    }
    const readyDef = readyEl && getCardDefs()[readyEl.getAttribute('data-defid')];
    if(readyDef && ((readyDef.health||0)>20 || (readyDef.attack||0)>10)) playEarthquake();
  }
  if(ev.type==='chainBreak'){
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.chained = false; rc.chains = 0; }
    { const el0 = boardCardEl(ev.uid), pp = el0 && el0.querySelector('.chain-pips'); if(pp) pp.remove(); }
    SoundKit.chainBreak();
    const el = boardCardEl(ev.uid);
    if(el) floatText(el, '⛓ Chain broken!', 'gold');
    playChainBreakFlourish(ev.uid);
  }
  if((ev.type==='play'||ev.type==='discard') && ev.side==='B') SoundKit.play();
  if(ev.type==='discard') try{ enemyPitchVfx(ev); }catch(e){}
  if(ev.type==='play' && ev.leader && !ev.gladiator && ev.side !== (viewerHandPid(matchState)===1 ? 'A' : 'B')){ const at = enemyLeaderLandMs(); noteMatchFx(at + LEADER_THRONE_WAIT_MS); setTimeout(()=> leaderThroneVfx(ev.uid, {enemy:true, defId:ev.defId, landed:true}), at); }
  if(ev.type==='play' && !ev.reserve && ev.uid != null){ const u = ev.uid, dId = ev.defId, lead = !!ev.leader; setTimeout(()=>{ try{ maybeBark(u, 'play', {defId:dId, leader:lead}); }catch(e){} }, lead ? 380 + LEADER_THRONE_FX_MS + 200 : 650); }
}
function opponentDeckFromMatch(m){
  if(m.mode==='conquest' && m.conquestNode && m.conquestNode.deck) return Object.assign({}, m.conquestNode.deck);
  if((m.mode==='raidOffline' || m.mode==='raidOnline') && m.raidBoss) return Object.assign({}, m.raidBoss.deck || (m.raidBoss.stats||{}).deck || {});
  if(m.asyncGhost && m.asyncGhost.deck) return Object.assign({}, m.asyncGhost.deck);
  const defs = getCardDefs(), out = {}, add = id=>{ if(id && defs[id] && !defs[id].token) out[id] = (out[id]||0)+1; };
  const e = m.players[2];
  (e.deck||[]).forEach(c=> add(typeof c==='string' ? c : c.defId));
  (e.hand||[]).forEach(h=> add(h.defId));
  (e.graveyard||[]).forEach(g=> add(g.defId));
  ['left','center','right'].forEach(sd=> (e.row[sd]||[]).forEach(c=> c && !c.gap && add(c.defId)));
  return out;
}
function matchLogKind(o){ return MATCH_LOG_PVP_MODES.has(o && o.mode) ? 'pvp' : 'pve'; }
function openMatchDeckView(pid){
  const m = matchState; if(!m) return;
  const pl = m.players[pid], defs = getCardDefs(); if(!pl) return;
  const real = id=> defs[id] && !defs[id].token;
  const tally = list=>{ const t = {}; list.forEach(id=>{ if(real(id)) t[id] = (t[id]||0) + 1; }); return t; };
  const left = tally(pl.deck || []);
  const outIds = [].concat((pl.hand||[]).map(c=> c.defId), (allCardsOnBoard(pl)||[]).filter(c=> !c.isLeader && !c.leader).map(c=> c.defId), (pl.graveyard||[]).map(g=> g.defId), (pl.exile||[]).map(g=> g.defId))
    .filter(id=> id && id !== m.leaderDefId);
  const out = tally(outIds);
  const order = ids=> ids.sort((a,b)=> (defs[a].cost||0)-(defs[b].cost||0) || (defs[a].name||'').localeCompare(defs[b].name||''));
  const nLeft = (pl.deck||[]).length;
  const tile = (id, n, gone)=> `<div class="mdv-card ${gone?'is-gone':''}">${cardTileHTML(defs[id], {inPlay:true, size:'full'  })}${n>1?`<span class="ro-x">×${n}</span>`:''}</div>`;
  let overlay = document.getElementById('matchDeckOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'matchDeckOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  overlay.innerHTML = `<div class="modal ro-deck-modal mdv-modal" role="dialog" aria-label="Your deck">
    <div class="modal-head-row"><h2>🃏 Your deck</h2><button class="modal-close-btn" id="mdvClose" aria-label="Close">✕</button></div>
    <p class="panel-sub"><b>${nLeft}</b> card${nLeft===1?'':'s'} left, in no particular order. Cards you've already drawn are greyed out.</p>
    <div class="pool-grid ro-deck-grid">${order(Object.keys(left)).map(id=> tile(id, left[id], false)).join('')}${order(Object.keys(out)).map(id=> tile(id, out[id], true)).join('')}</div>
  </div>`;
  overlay.hidden = false;
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; document.removeEventListener('keydown', onKey, true); };
  const onKey = e=>{ if(e.key==='Escape'){ e.stopImmediatePropagation(); close(); } };
  document.addEventListener('keydown', onKey, true);
  overlay.querySelector('#mdvClose').onclick = close;
  overlay.onclick = e=>{ if(e.target===overlay) close(); };
}
function runOneTypicalTrial(engine, testId, rounds){
  const sideOf = id=> id===1?'A':'B';
  const players = {1: engine.newPlayer(1, {}), 2: engine.newPlayer(2, {})};
  const stats = {};
  const testCard = engine.makeBoardCard(testId);
  players[1].row.center.push(testCard);
  players[1].row.left.push(engine.makeBoardCard(PT_REFERENCE_ALLIES[0]));
  players[1].row.right.push(engine.makeBoardCard(PT_REFERENCE_ALLIES[1]));
  players[2].row.center.push(engine.makeBoardCard(PT_REFERENCE_ENEMIES[0]));
  players[2].row.left.push(engine.makeBoardCard(PT_REFERENCE_ENEMIES[1]));
  players[2].row.right.push(engine.makeBoardCard(PT_REFERENCE_ENEMIES[2]));
  const testUid = testCard.uid;
  let dmgDone=0, dmgTaken=0, hitsLanded=0, kills=0, castleDmgT5=0, lumberGen=0;
  for(let r=1; r<=rounds; r++){
    const stillOnBoard = [...players[1].row.left, ...players[1].row.center, ...players[1].row.right].some(c=>c.uid===testUid);
    if(!stillOnBoard) break;
    const roundEvents = [];
    engine.resolveCombat(players, sideOf, stats, roundEvents);
    const lastHitByUid = {};
    roundEvents.forEach(ev=>{
      if(ev.type==='hit'){
        lastHitByUid[ev.targetUid] = ev.attUid;
        if(ev.attUid===testUid){ dmgDone += ev.dmg; hitsLanded++; }
        if(ev.targetUid===testUid){ dmgTaken += ev.dmg; }
      } else if(ev.type==='hitHQ'){
        if(ev.attUid===testUid){ dmgDone += ev.dmg; hitsLanded++; if(r<=5) castleDmgT5 += ev.dmg; }
      } else if(ev.type==='thorns'){
        if(ev.fromUid===testUid) dmgDone += ev.dmg;
        if(ev.targetUid===testUid) dmgTaken += ev.dmg;
      } else if(ev.type==='poisonTick' || ev.type==='bleedTick' || ev.type==='decayTick'){
        if(ev.uid===testUid) dmgTaken += ev.dmg;
      } else if(ev.type==='lumber'){
        if(ev.defId===testId && ev.side==='A') lumberGen += ev.amount;
      } else if(ev.type==='death'){
        if(lastHitByUid[ev.uid]===testUid) kills++;
      }
    });
  }
  return {dmgDone, dmgTaken, hitsLanded, kills, castleDmgT5, lumberGen};
}
function claimScaleTrailFinale(){
  if(!scaleTrailClaimable()) return null;
  const r = SCALE_TRAIL_FINALE_REWARD || {}, out = {card:null, currencies:{}};
  if(r.card){ const before = copiesOwned(r.card); unlockCardForPlayer(r.card, 'scaleTrail');
    if(copiesOwned(r.card) <= before){ try{ console.warn('Scale Trail: could not give ' + r.card + ' (is it obtainable?)'); }catch(e){} return null; }
    out.card = r.card; }
  setDialogueFlag(SCALE_TRAIL_DONE_FLAG, Date.now());
  steamUnlock('SCALE_TRAIL_COMPLETE');
  Object.keys(r).forEach(k=>{ if(k !== 'card' && (r[k]|0) > 0 && typeof CURRENCY_META !== 'undefined' && CURRENCY_META[k]){ grantCurrency(k, r[k]|0); out.currencies[k] = r[k]|0; } });
  try{ refreshQuestBadge(); }catch(e){}
  return out;
}
function recipeReady(r){ return canCraftCard(r.out) && Object.entries(r.needs).every(([id, n])=> spendableCount(id) >= n) && canAffordCost(r.cost); }
function wireBlacksmith(root){
  root.querySelectorAll('[data-smith]').forEach(b=> b.onclick = ()=>{ smithSel = +b.dataset.smith; renderForge(); });
  const craft = document.getElementById('smithCraftBtn');
  if(craft) craft.onclick = async ()=>{
    const r = SMITH_RECIPES[smithSel]; if(!r || !smithRecipeVisible(r) || !recipeReady(r) || forgeBusy){ denyShake(craft); if(r && craftNeedsHeld(r.out)) showToast('🔒 ' + CRAFT_NEEDS_HELD_TIP, 'warn'); return; }
    forgeBusy = true;
    Object.entries(r.needs).forEach(([id, n])=> spendCopies(id, n));
    myCurrencies.dust -= r.cost.dust||0; myCurrencies.gold -= r.cost.gold||0; myCurrencies.gems -= r.cost.gems||0; saveCurrencies();
    try{ SoundKit.anvil ? SoundKit.anvil() : (SoundKit.gold && SoundKit.gold()); }catch(e){}
    const card = document.getElementById('smithCard');
    try{ if(card && card.animate && !reducedMotion()){ for(let k = 0; k < 3; k++){ await new Promise(res=> setTimeout(res, 230)); try{ SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){} card.animate([{transform:'translateY(0) scale(1)'}, {transform:'translateY(6px) scale(.97)', filter:'brightness(1.6)'}, {transform:'none'}], {duration:200}); smithBurst(); } } }catch(e){}
    try{ unlockCardForPlayer(r.out, 'smith'); }
    finally{ forgeBusy = false; }
    try{ if(window.starFallVfx) starFallVfx.celebrate(card, 4); }catch(e){}
    showToast(TX('toast.crafted', {v1: getCardDefs()[r.out].name, v2: getCardDefs()[r.out].cardType==='materia' ? "It's in your Inventory." : "It's in your collection."}), 'ok');
    renderForge();
  };
  root.querySelectorAll('[data-fuse]').forEach(b=> b.onclick = async ()=>{
    const id = b.dataset.fuse, defs = getCardDefs(), to = fuseTargetRarity(defs[id] && defs[id].rarity);
    if(!to || ownedCount(id) <= FUSE_COPIES || spendableCount(id) < FUSE_COPIES) return;
    const pool = Object.keys(defs).filter(x=> defs[x].rarity === to && !defs[x].token && !defs[x].test && defs[x].cardType !== 'materia' && !isEasterEgg(defs[x])   && ['pack','map'].includes(cardSourceOf(defs[x]).kind));
    if(!pool.length){ showToast(TX('toast.nothing-to-fuse-into-yet'), 'warn'); return; }
    const ok = await bwConfirm({title:TX('dialog.fuse'), body:TX('dialog.melt-copies-of-into-one-random', {FUSE_COPIES, v2: defs[id].name, v3: rarityDef(to).label}), okLabel:TX('dialog.fuse-2')});
    if(!ok || !spendCopies(id, FUSE_COPIES)) return;
    fxHook('forgeFuse', document.getElementById('smithAnvil') || b, defs[id]);
    const got = pool[Math.floor(Math.random()*pool.length)];
    unlockCardForPlayer(got, 'fuse');
    try{ SoundKit.gold && SoundKit.gold(); }catch(e){}
    showToast(TX('toast.fused-into', {v1: defs[got].icon||'', v2: defs[got].name}), 'ok');
    renderForge();
  });
}
function raidRecipeOf(raid, id){ const d = getCardDefs()[id] || {}; return RaidM.raidRecipeFor(raid, id, d.rarity || 'common'); }
function forgeCurveStripHTML(id, L){
  const b = forgeBaseDef(id) || {}; if(b.attack == null && b.health == null) return '';
  const from = cardBaseLevel(b), top = canLimitBreakDef(b) ? LIMIT_BREAK_LEVEL : 10, cells = []; let prev = statsAtLevel(b, from);
  for(let l = from + 1; l <= top; l++){
    const st = statsAtLevel(b, l), da = (st.attack || 0) - (prev.attack || 0), dh = (st.health || 0) - (prev.health || 0), k = LEVEL_STEPS[l]; prev = st;
    const tag = k === 'major' ? TX('ui.forge-curve-major') : k === 'minor' ? TX('ui.forge-curve-minor') : '';
    cells.push(`<li class="fc-lv${k ? ' is-' + k : ''}${l <= L ? ' done' : ''}${l === L + 1 ? ' next' : ''}" title="${escapeAttr('Lv ' + l + (tag ? ' · ' + tag : ''))}"><b>${l}</b><span>${da ? `<i class="atk">+${da}⚔</i>` : ''}${dh ? `<i class="hp">+${dh}❤</i>` : ''}${!da && !dh ? `<i class="none" aria-label="${escapeAttr(TX('ui.forge-curve-none'))}">·</i>` : ''}</span></li>`);
  }
  if(!cells.length) return '';
  return `<details class="forge-curve"><summary>${escapeHtml(TX('ui.forge-curve-title'))}</summary><p class="forge-note">${escapeHtml(TX('ui.forge-curve-help'))}</p><ol class="forge-curve-list" aria-label="${escapeAttr(TX('ui.forge-curve-aria', {from: from + 1, to: top}))}">${cells.join('')}</ol></details>`;
}
function fuseCreditText(c){ return `✨${c.dust} · 🍁${c.gold}`; }
function shopRaidTicketDayRoll(day){ let h = hashStr('shopraidticket:' + day); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function kitUsesUsed(m){ return m ? (m.itemsUsed|0) : 0; }
function itemCallout(id, text){
  const d = ITEM_DEFS[id]; if(!d) return;
  battleNotice(`<span class="ic-ico" aria-hidden="true">${d.icon}</span><span class="ic-txt"><b>${escapeHtml(d.name)}</b><small>${escapeHtml(text)}</small></span>`, {key:'item', kind:'ok', ms:1800});
}
function wildpathsLogoSVG(size){
  size = size || 40;
  return `<svg class="wp-logo" width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="Wildpaths">
    <defs><radialGradient id="wpLg" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#3b2f5c"/><stop offset="1" stop-color="#160f24"/></radialGradient></defs>
    <circle cx="32" cy="32" r="30" fill="url(#wpLg)" stroke="#d9b56a" stroke-width="2.5"/>
    <circle cx="32" cy="32" r="25.5" fill="none" stroke="#d9b56a" stroke-opacity=".35" stroke-width="1" stroke-dasharray="2 3"/>
    <path d="M14 46 C 22 44, 20 34, 28 32 S 38 26, 36 18 M28 32 C 36 34, 42 40, 50 38" fill="none" stroke="#f3dca0" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="1 0"/>
    <path d="M36 18 C 40 15, 44 16, 47 13" fill="none" stroke="#9fd07a" stroke-width="2" stroke-linecap="round"/>
    <path d="M47 13 c 3 -2, 6 -1, 6 2 c -3 1, -5 0, -6 -2z" fill="#9fd07a"/>
    <g fill="#fff3c8" stroke="#d9b56a" stroke-width="1"><circle cx="14" cy="46" r="3.2"/><circle cx="28" cy="32" r="3.6"/><circle cx="36" cy="18" r="3"/><circle cx="50" cy="38" r="3"/></g>
    <circle cx="28" cy="32" r="7" fill="none" stroke="#fff3c8" stroke-opacity=".5" stroke-width="1"/>
  </svg>`;
}
function c18StarPathGrant(n){ if(!n || !n.card) return false; let got = false; try{ got = unlockCardForPlayer(n.card, 'starpath'); }catch(e){}
  try{ ui27AchvCardsPending.push(n.card); ui27RevealAchvCards(); }catch(e){} return got; }
function applyPerkRanks(rk, engine, pl, stats){
  if(!pl || !rk || !Object.keys(rk).length) return;
  const r = id=> rk[id] || 0, perks = {};
  if(r('r1')){ pl.hq.hp += 2*r('r1'); pl.hq.maxHp += 2*r('r1'); }
  if(r('b1')) pl.lumber = (pl.lumber||0) + r('b1');
  if(r('b2')) engine.draw(pl, 1, 'A', stats, []);
  if(r('r3')) perks.sapMending = true;
  if(r('r6')) perks.ward = true;
  if(r('r7')) perks.heartwood = true;
  if(r('b7')) perks.everbloom = true;
  if(r('r2')) perks.barkSkin = true;
  if(r('r4')) perks.hedgeWall = r('r4');
  if(r('r5')) perks.oldGrowth = true;
  if(r('t1')) perks.briars = r('t1');
  if(r('t2')) perks.lightFeet = true;
  if(r('t5')) perks.fletcher = true;
  if(r('t6')) perks.brambleStorm = true;
  if(r('b5')) perks.pollen = r('b5');
  if(r('t3')) perks.thornbite = true;
  if(r('t4')) perks.weakSpots = r('t4');
  if(r('t7')) perks.crown = true;
  if(r('b4')) perks.secondPitch = true;
  if(r('b6')) perks.echo = true;
  if(Object.keys(perks).length) pl.perks = perks;
}
function tavernRecruitCost(id){ const d = getCardDefs()[id] || {}; return TAVERN_RECRUIT_COST[d.rarity || 'common'] || TAVERN_RECRUIT_COST.common; }
function endDeckDraft(){ deckDraftOn = false; deckDirty = false; document.getElementById('deckSaveBar')?.remove(); }
function renderHeroHall(body){
  if(!body) return;
  if(!myHero){
    body.innerHTML = `<section class="panel hero-hall hero-create stomp-stage">
      <div class="stomp-intro"><span class="si-ico" aria-hidden="true">🦸</span><div><h2>🦸 Raise a Hero</h2>
      <p class="panel-sub">Your own card. It levels up from battles and from crafting Materia in the Forge, to Level 100. You spend its stat points and pick its skills.</p></div></div>
      <h3 class="stomp-kicker">${escapeHtml(TX('ui.stomp-choose-people'))}</h3>
      <div class="hero-peoples" role="radiogroup" aria-label="${escapeAttr(TX('ui.stomp-choose-people'))}">${Object.entries(HERO_PEOPLES).map(([k, P])=> `<button type="button" class="hero-people ${k===heroCreatePeople?'on':''}" data-people="${k}" role="radio" aria-checked="${k===heroCreatePeople}">
        <span class="hp-card">${cardTileHTML(heroPreviewDef(k), {extraClass:'is-hero-card'})}</span>
        <span class="hp-text"><b>${P.icon} ${escapeHtml(P.label)}</b><small>${escapeHtml(P.blurb)}</small><small class="hp-base">Starts ⚔${P.base.attack} ❤${P.base.health}</small></span></button>`).join('')}</div>
      <div class="stomp-create-row"><label class="hero-name-row">Name <input id="heroNameInput" maxlength="24" placeholder="${escapeAttr(HERO_PEOPLES[heroCreatePeople].label)}"></label>
      <button type="button" class="btn primary big" id="heroCreateBtn">🦸 Raise my Hero</button></div>
    </section>`;
    body.querySelectorAll('[data-people]').forEach(b=> b.addEventListener('click', ()=>{ heroCreatePeople = b.dataset.people; renderHeroHall(body); }));
    document.getElementById('heroCreateBtn').addEventListener('click', ()=>{
      const name = (document.getElementById('heroNameInput').value || '').trim().slice(0, 24) || HERO_PEOPLES[heroCreatePeople].label;
      myHero = {people: heroCreatePeople, name, xp:0, xpv:2, lvBase:1, xpB:0, xpM:0  , alloc:{atk:0,hp:0,speed:0}, picks:{}, materia:{}, battles:0, wins:0, created: Date.now()};
      saveHero(); showToast(TX('toast.joins-your-cause-add-them-to', {name: escapeHtml(name)}), 'ok');
      heroHallRerender();
    });
    return;
  }
  const h = myHero, P = HERO_PEOPLES[h.people], lv = heroLevelOf(h), L = lv.level, d = heroDef();
  const free = heroPointsFree(h), inDeck = (myDeckCounts && myDeckCounts[HERO_ID] > 0);
  const statRow = (key, label, now, step, note, max)=> `<div class="hero-stat" data-stat="${key}"><span class="hs-label">${label}</span><b class="hs-val">${now}</b>
      <span class="hs-cost">${HERO_COSTS[key]} pts ${note}</span>
      <button type="button" class="btn small" data-hstat="${key}" data-dir="-1" ${h.alloc[key]<=0?'disabled':''} aria-label="Less ${escapeAttr(label)}">−</button>
      <button type="button" class="btn small primary" data-hstat="${key}" data-dir="1" ${free < HERO_COSTS[key] || (max!=null && h.alloc[key]>=max) ?'disabled':''} aria-label="More ${escapeAttr(label)}">+</button></div>`;
  const skIco = k=> `<span class="hk-ico" aria-hidden="true">${(k && skillIconHTML(k)) || '✦'}</span>`;
  const skills = HERO_SKILL_LEVELS.map(at=>{
    const picked = h.picks[at];
    if(picked){ const sd = heroSkillDef(picked); return `<div class="hero-skill is-picked">${skIco(picked)}<span class="hk-lv">Lv ${at}</span><b>${escapeHtml(sd ? sd.label : picked)}</b><small>${escapeHtml(sd && sd.desc ? sd.desc(heroSkillValue(L)) : '')}</small></div>`; }
    if(L < at) return `<div class="hero-skill is-locked"><span class="hk-ico" aria-hidden="true">🔒</span><span class="hk-lv">Lv ${at}</span><small>A new skill at Level ${at}</small></div>`;
    return `<div class="hero-skill is-choose"><span class="hk-ico" aria-hidden="true">✨</span><span class="hk-lv">Lv ${at}</span><b>Pick one</b><div class="hk-choices">${heroSkillOffer(h, at).map(k=>{ const sd = heroSkillDef(k); return `<button type="button" class="btn small" data-hpick="${at}" data-skill="${k}" title="${escapeAttr(sd.desc ? sd.desc(heroSkillValue(L)) : '')}"><span class="hkc-ico" aria-hidden="true">${skillIconHTML(k) || '✦'}</span> ${escapeHtml(sd.label)}</button>`; }).join('')}</div></div>`;
  }).join('');
  const noSkills = !Object.keys(h.picks || {}).length && L < HERO_SKILL_LEVELS[0];
  const mats = materiaStore(), noMats = !MATERIA_KINDS.some(k=> (mats[k.id]||0) > 0);
  body.innerHTML = `<section class="panel hero-hall stomp-stage">
    <div class="hero-top">
      <div class="stomp-plinth"><div class="hero-card-big has-dc">${detailCardHTML(d, {extraClass:'is-hero-card', tileOpts:{size:'detail'}})  }</div></div>
      <div class="hero-info">
        <h2>🦸 ${escapeHtml(d.name)} <small>${escapeHtml(P.label)}</small></h2>
        <div class="hero-level"><b>Level ${L}</b>${L < HERO_MAX_LEVEL ? heroXpBarHTML(h) : '<small>Max level</small>'}</div>
        ${(()=>{ const r = rarityDef(d.rarity), nx = heroNextRarity(L); return `<div class="hero-rarity"><span class="hr-now" style="--hr:${r.color||'#eab308'}">${escapeHtml(_t(r.label))}</span>${nx ? `<small>${escapeHtml(_t('{rarity} at Level {n}', {rarity:_t(rarityDef(nx.rarity).label), n:nx.level}))}</small>` : `<small>${escapeHtml(_t('Top rarity'))}</small>`}</div>`; })()}
        <div class="hero-facts"><span>🪵 Costs ${d.cost}</span><span>⏳ Wait ${d.wait}</span><span>⚔ ${h.battles||0} battles · ${h.wins||0} wins</span></div>
        <div class="hero-deck-row">${inDeck ? '<span class="hero-in-deck">✓ In your active deck</span><button type="button" class="btn small ghost" id="heroDeckBtn">Take out of deck</button>' : '<button type="button" class="btn primary" id="heroDeckBtn">🃏 Add to my deck</button>'}</div>
        <p class="panel-sub hero-howto">XP: win with your Hero in the deck <b>+30</b> (+10 if it took the field), lose or draw <b>+10</b>, craft Materia <b>+${MATERIA_HERO_XP}</b>. Live and online matches don't carry your Hero yet.</p>
        <p class="panel-sub hero-xp-rule">${escapeHtml(TX('ui.sx-xp-rule', {n: Math.round((1 - HERO_XP_EITHER_BATTLE) * 100)}))}</p>${''  }
      </div>
    </div>
  </section>
  <div class="hero-cols">
      <section class="panel hero-block"><h3><span class="hb-ico" aria-hidden="true">🏋️</span>Stat points <span class="hero-free ${free>0?'has':''}">${free} free</span></h3>
        ${statRow('atk', '⚔ Attack', d.attack, 1, '/ +1')}
        ${statRow('hp', '❤ Health', d.health, 1, '/ +1')}
        ${statRow('speed', '⏳ Swiftness', d.wait===0 ? 'Wait 0' : 'Wait 1', 1, '/ Wait −1', 1)}
        <button type="button" class="btn small ghost" id="heroRespecBtn" ${heroPointsSpent(h)?'':'disabled'}>↺ Reset points (free for now)</button>
      </section>
      <section class="panel hero-block"><h3><span class="hb-ico" aria-hidden="true">📘</span>Skills</h3>${noSkills ? `<p class="empty-hint stomp-empty">${escapeHtml(TX('ui.stomp-no-skills', {n: HERO_SKILL_LEVELS[0]}))}</p>` : ''}${skills}</section>
      <section class="panel hero-block"><h3><span class="hb-ico" aria-hidden="true">💎</span>Materia</h3>
        <p class="panel-sub">Craft a crystal from ${MATERIA_DUST_COST} ✨ Dust. Your Hero gains ${MATERIA_HERO_XP} XP each time. Crystals are kept for socketing, coming later.</p>
        <div class="hero-materia">${MATERIA_KINDS.map(k=> `<span class="mk-${k.id} ${(mats[k.id]||0) ? '' : 'is-none'}" title="${escapeAttr(k.name)}">${k.icon} ${mats[k.id]||0}</span>`).join('')}</div>
        ${noMats ? `<p class="empty-hint stomp-empty">${escapeHtml(TX('ui.stomp-no-materia'))}</p>` : ''}
        <button type="button" class="btn primary" id="heroCraftBtn" ${(myCurrencies.dust||0) < MATERIA_DUST_COST ? 'disabled' : ''}>💎 Craft Materia · ${MATERIA_DUST_COST} ✨</button>
        <small class="hero-dust">You have ${myCurrencies.dust||0} ✨</small>
      </section>
  </div>`;
  { const hc = body.querySelector('.hero-card-big.has-dc'); if(hc) mountDetailCard(hc, {}); }
  body.querySelectorAll('[data-hstat]').forEach(b=> b.addEventListener('click', ()=>{
    const k = b.dataset.hstat, dir = +b.dataset.dir;
    if(dir > 0 && heroPointsFree(myHero) < HERO_COSTS[k]) return;
    myHero.alloc[k] = Math.max(0, myHero.alloc[k] + dir); saveHero(); heroHallRerender();
    try{ fxHook('heroStat', k, dir); }catch(e){}
  }));
  body.querySelectorAll('[data-hpick]').forEach(b=> b.addEventListener('click', ()=>{ myHero.picks[b.dataset.hpick] = b.dataset.skill; saveHero(); showToast(TX('toast.learned', {v1: escapeHtml(heroSkillDef(b.dataset.skill).label)}), 'ok'); heroHallRerender(); }));
  body.querySelectorAll('[data-hpick]').forEach(b=> b.addEventListener('click', ()=>{ try{ fxHook('heroSkillPick', b.dataset.hpick); }catch(e){} }));
  const rs = document.getElementById('heroRespecBtn'); if(rs) rs.addEventListener('click', ()=>{ myHero.alloc = {atk:0,hp:0,speed:0}; saveHero(); heroHallRerender(); });
  document.getElementById('heroDeckBtn').addEventListener('click', ()=>{
    if(inDeck){ delete myDeckCounts[HERO_ID]; }
    else { myDeckCounts[HERO_ID] = 1; if(deckTotal(myDeckCounts) > DECK_SIZE){ deckHeroView = false; showToast(TX('toast.your-hero-takes-a-deck-slot', {DECK_SIZE})); } }
    try{ saveMyDeck(); }catch(e){}
    heroHallRerender();
  });
  document.getElementById('heroCraftBtn').addEventListener('click', ()=>{ if(craftMateria()) heroHallRerender(); });
  heroHallLevelFlourish(body);
}
function packMerchantLocked(p){ const sp = packMerchant(p); return !!(sp && !featureUnlocked(sp.key)); }
function canAffordPack(pack){ return (myCurrencies.gold||0)>=(pack.cost.gold||0) && (myCurrencies.gems||0)>=(pack.cost.gems||0); }
function shelfRows(){
  const prem = shopMode === 'premium';
  const packs = shopFeaturedFirst(shopPacksAll().filter(p=> adminModeEnabled || (packOnSale(p) && packPoolReady(p)))), onSale = packs.filter(p=> packOnSale(p) && shopBundlesOpen());
  const chunk = (items, n, kinds)=>{ const out = []; for(let i = 0; i < items.length; i += n) out.push({kind:kinds[(i/n) % kinds.length], items:items.slice(i, i + n)}); return out; };
  const narrow = window.matchMedia && matchMedia('(max-width:560px)').matches;
  return [
    ...chunk([...(prem ? [] : packs.map(p=> ({pack:p, qty:1}))), ...(!prem && shopKitToday() ? [{kit:shopKitToday(), qty:1}] : []), ...(prem && shopTicketOnShelf() ? [{ticket:true, qty:1}] : [])  , ...(prem && shopRaidTicketOnShelf() ? [{raidTicket:true, qty:1}] : [])  , ...(prem ? [] : [{bread:true, qty:1}])], narrow ? 3 : 5, ['straight', 'crooked-r']),
    ...(!prem && onSale.length === 1 ? [
      ...chunk(onSale.flatMap(p=> [10, 25].filter(q=> packQtyOptions(p).includes(q) || adminModeEnabled).map(q=> ({pack:p, qty:q}))), narrow ? 2 : 4, ['crooked', 'straight']),
      ...chunk(onSale.flatMap(p=> [50, 100].filter(q=> packQtyOptions(p).includes(q) || adminModeEnabled).map(q=> ({pack:p, qty:q}))), narrow ? 2 : 4, narrow ? ['straight', 'crooked-r'] : ['stepped'])] : []),
  ].filter(r=> r.items.length);
}
function shelfGoodsHTML(p, qty){
  if(qty >= 50) return `<span class="shelf-crate" aria-hidden="true">${boosterHTML(p, 'is-peek is-l')}${boosterHTML(p, 'is-peek')}${boosterHTML(p, 'is-peek is-r')}<span class="crate-front"><b>×${qty}</b></span></span>`;
  if(qty > 1) return `<span class="shelf-bundle" aria-hidden="true">${boosterHTML(p, 'is-fan is-l')}${boosterHTML(p, 'is-fan is-r')}${boosterHTML(p, 'is-fan')}<span class="bundle-twine pl1-ribbon"><i class="pl1-rib-band"><b>×${qty}</b></i></span></span>`;
  return boosterHTML(p);
}
function nav4Tier1Sync(tab){
  const nav = document.getElementById('nav4Tier1'); if(!nav) return;
  const sec = nav4Of(tab), key = document.getElementById('dungeonKeyBtnTop');
  NAV4_T1.forEach(x=>{ let b = nav.querySelector('[data-t1="' + x.key + '"]');
    if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'home-nav-btn ne-home-icon nav4-t1'; b.dataset.t1 = x.key; b.innerHTML = `<span class="tab-emoji" aria-hidden="true">${x.icon}</span>`; b.onclick = ()=>{ if(matchState && !matchState.over) return; try{ SoundKit.woodKnock(); }catch(e){} if(!b.classList.contains('is-here')) x.go(); }; nav.insertBefore(b, key); }
    let open = false; try{ open = x.open(); }catch(e){} const nm = x.name; b.hidden = !open; b.title = nm; b.setAttribute('aria-label', nm); b.classList.toggle('is-here', sec === x.key); b.toggleAttribute('aria-current', sec === x.key); });
  if(key) key.classList.toggle('is-here', sec === 'dungeons');
  requestAnimationFrame(()=>{ const cur = nav.querySelector('.is-here'); if(cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft += cur.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - cur.offsetWidth) / 2; });
}
function nav4Items(tab){ return (NAV4_T2[nav4Of(tab)] || []).filter(x=>{ try{ return x.open(); }catch(e){ return false; } }); }
function nextNestUnlock(n){
  const i = nestSlotsOpen(n); const u = NEST_UNLOCKS[i]; if(!u) return null;
  const reached = nestMapReached(u.map), c = u.cost || {};
  return {i, map:u.map, cost:c, reached, affordable: (myCurrencies.gold||0) >= (c.gold||0) && (myCurrencies.dust||0) >= (c.dust||0)};
}
function grantEgg(kind, from){ const n = nestState(); const k = EGG_KINDS[kind] ? kind : 'woodland'; const now = Date.now();
  n.eggs.push({id:'egg'+now.toString(36)+Math.floor(Math.random()*1e4), kind:k, laidAt:now, hatchAt:null, placed:false, from: from||''}); saveNestState(n);
  void k; }
function canAffordNurture(id){ const c = nurtureCostFor(id); return Object.keys(c).every(k=> (myCurrencies[k]||0) >= c[k]); }
function purchasePackOnce(pack, prepaid, opts){
  let pulls = rollPackCards(pack, opts);
  if(!pulls.length) return null;
  let jackpot = false;
  { const defs = getCardDefs(), pno = packNumberOf(pack), top = (pno && pno <= 3) ? []   : packCardPool(defs, pack.pool||1).filter(id=> RARITY_TIER_BANDS.indexOf(defs[id].rarity||'common') >= RARITY_TIER_BANDS.indexOf('legendary'));
    if(top.length && Math.random() < PACK_JACKPOT_CHANCE){ jackpot = true; pulls = pulls.map(()=> top[Math.floor(Math.random()*top.length)]); } }
  if(!prepaid){ myCurrencies.gold -= (pack.cost.gold||0); myCurrencies.gems -= (pack.cost.gems||0); }
  { const pct = PACK_MATERIA_PCT[pack.id] || 0; if(pct > 0) grantCurrency('dust', econPay('packDust', 'dust', MU(pct / 100))); }
  if(pack.metal) grantCurrency('metal', pack.metal);
  if(pack.kroon) grantCurrency('kroon', pack.kroon);
  const foils = rollPackFoils(pack, pulls.length);
  const eggAt = new Set();
  if((pack.baseId || pack.id) === MYSTERY_PACK_ID) pulls = pulls.map((id, i)=>{ if(Math.random() >= MYSTERY_EGG_CHANCE) return id; const e = mysteryEggPick(); if(!e) return id; eggAt.add(i); return e; });
  const results = pulls.map((id, i)=>{ const wasNew = !myUnlockedCardIds.has(id) && !(myCardCopies[id]||[]).length, seenNew = !seenCardIds().has(id)  ; const finish = foils[i]; unlockCardForPlayer(id, eggAt.has(i) ? 'mysteryEgg' : 'shopPack', finish ? {foil:true, finish} : null); return {id, isNew: wasNew, seenNew, shiny: lastGrantWasShiny, foil: !!finish, finish}; });
  results.forEach(r=> rollBonusCopy(r, 'shopPack'));
  let leveledId = null;
  if(Math.random() < (pack.levelChance||0)){
    leveledId = ui9PackLevelPick(); if(leveledId) myCardLevels[leveledId] = getCardLevel(leveledId)+1;
  }
  const glow = jackpot ? {tier:RARITY_TIER_BANDS.length - 1, rarity:RARITY_TIER_BANDS[RARITY_TIER_BANDS.length - 1], jackpot:true} : rollPackGlow(results, getCardDefs());
  return {results, leveledId, glow, jackpot};
}
function legendaryHeldBack(d){ try{ return !!d && roadRarityStep(d.rarity) >= roadRarityStep('legendary') && trackMapReached() < 21; }catch(e){ return false; } }
function saveFactionPacks(o){ try{ localStorage.setItem(FACTION_PACKS_KEY, JSON.stringify(o)); }catch(e){} }
function grantFactionPack(id, n, opts){ if(!FACTION_PACKS[id]) return []; const out = [];
  for(let i = 0; i < (n||1); i++){ const c = creditFactionPack(id); if(!c){ const o = loadFactionPacks(); o[id] = (o[id]||0) + 1; saveFactionPacks(o); continue; } out.push(c); if(!(opts && opts.silent)) queuePackReveal(c.pack, c.o); }
  return out; }
function grantFreePack(id, n, opts){ const out = [];
  for(let i = 0; i < (n||1); i++){ const c = creditFreePack(id); if(!c){ const o = loadFreePacks(); o[id] = (o[id]|0) + 1; saveFreePacks(o); continue; } out.push(c); if(!(opts && opts.silent)) queuePackReveal(c.pack, c.o); }
  return out; }
async function renameGuild(guildId, rawName, currentName){
  if(!sbClient || !cloudUserId) return {error: TX('net.guild-rename-sign-in')};
  const chk = guildNameProblem(rawName, currentName); if(chk.err) return {error: chk.err};
  if(renameTickets() < 1) return {error: TX('ui.guild-rename-no-ticket', {price: RENAME_TICKET_PRICE})};
  let res;
  try{ res = await sbClient.rpc('rename_guild', {p_guild: guildId, p_name: chk.name}); }catch(e){ return {error: TX('net.guild-rename-failed', {err: netErrText(e)})}; }
  const { data, error } = res || {};
  if(error){
    if(guildRenameRpcMissing(error)) return {error: TX('net.guild-rename-not-on'), notOn: true};
    const m = String(error.message || '');
    if(error.code === '23505' || /name_taken|duplicate|unique/i.test(m)) return {error: TX('net.guild-name-taken')};
    if(error.code === '42501' || /not_owner/i.test(m)) return {error: TX('net.guild-rename-not-owner')};
    if(/bad_length|guilds_name_len/i.test(m)) return {error: TX('ui.guild-name-length', {min: GUILD_NAME_MIN, max: GUILD_NAME_MAX, n: Array.from(chk.name).length})};
    return {error: TX('net.guild-rename-failed', {err: netErrText(error)})};
  }
  spendRenameTicket();
  return {ok: true, name: (typeof data === 'string' && data) ? data : chk.name};
}
function openGuildRenameDialog(){
  if(!myGuild || document.getElementById('guildRenameOverlay')) return;
  const g = myGuild, have = renameTickets();
  const ov = document.createElement('div'); ov.id = 'guildRenameOverlay'; ov.className = 'name-prompt-overlay';
  ov.innerHTML = `<form class="name-prompt" role="dialog" aria-modal="true" aria-labelledby="grTitle" autocomplete="off" novalidate>
    <div class="np-ico" aria-hidden="true">${escapeHtml(g.icon || '🛡️')}</div>
    <h2 id="grTitle">${escapeHtml(TX('ui.guild-rename-title'))}</h2>
    <p>${escapeHtml(TX('ui.guild-rename-rules', {min: GUILD_NAME_MIN, max: GUILD_NAME_MAX}))}</p>
    <input id="grInput" type="text" maxlength="${GUILD_NAME_MAX}" minlength="${GUILD_NAME_MIN}" value="${escapeAttr(g.name || '')}" aria-label="${escapeAttr(TX('ui.guild-rename-title'))}" aria-describedby="grMsg grCost">
    <p id="grCost">${escapeHtml(have ? TX('ui.guild-rename-cost', {n: have}) : TX('ui.guild-rename-no-ticket', {price: RENAME_TICKET_PRICE}))}</p>
    <p class="name-len-msg" id="grMsg" role="alert" aria-live="polite" hidden></p>
    <button type="submit" class="btn primary big" id="grOk" ${have ? '' : 'aria-disabled="true"'}>${escapeHtml(TX('ui.guild-rename-ok'))}</button>
    ${have ? '' : `<button type="button" class="btn" id="grShop">${escapeHtml(TX('ui.guild-rename-to-shop'))}</button>`}
    <button type="button" class="btn" id="grCancel">${escapeHtml(TX('ui.guild-rename-cancel'))}</button></form>`;
  document.body.appendChild(ov);
  const inp = ov.querySelector('#grInput'), msg = ov.querySelector('#grMsg'), okBtn = ov.querySelector('#grOk');
  const say = t=>{ msg.textContent = t; msg.hidden = !t; if(t) inp.setAttribute('aria-invalid', 'true'); else inp.removeAttribute('aria-invalid'); };
  const close = ()=>{ ov.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e=>{ if(e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  setTimeout(()=>{ inp.focus(); inp.select(); }, 50);
  inp.addEventListener('input', ()=> say(''));
  ov.querySelector('#grCancel').addEventListener('click', close);
  ov.addEventListener('pointerdown', e=>{ if(e.target === ov) close(); });
  const shopBtn = ov.querySelector('#grShop'); if(shopBtn) shopBtn.addEventListener('click', ()=>{ close(); shopMode = 'premium'; shopSelected = 'ticket:1'; switchTab('shop'); });
  ov.querySelector('form').addEventListener('submit', async e=>{
    e.preventDefault(); if(okBtn.disabled) return;
    if(renameTickets() < 1){ say(TX('ui.guild-rename-no-ticket', {price: RENAME_TICKET_PRICE})); denyShake(okBtn); return; }
    const chk = guildNameProblem(inp.value, g.name); if(chk.err){ say(chk.err); denyShake(inp); inp.focus(); return; }
    okBtn.disabled = true; say('');
    const res = await renameGuild(g.id, chk.name, g.name);
    okBtn.disabled = false;
    if(res.error){ say(res.error); if(!res.notOn){ denyShake(inp); inp.focus(); } return; }
    close();
    if(myGuild && myGuild.id === g.id) myGuild.name = res.name;
    guildBrowseList = null;
    try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e2){}
    showToast(TX('toast.guild-renamed', {name: res.name, n: renameTickets()}), 'ok');
    if(currentTab === 'guild') renderGuild();
  });
}
function res3LevelTrackHTML(){
  const L = playerLevelInfo(), pct = L.need ? Math.round(L.into / L.need * 100) : 0, steps = [];
  for(let n = L.level + 1; steps.length < 6 && n <= L.level + 12; n++){ const g = res3LevelRewardsAt(n); if(g.length || steps.length < 3) steps.push({n, g}); }
  return `<section class="res3-lt" aria-label="${escapeAttr(TX('ui.res3-lt-aria', {n: L.level, into: L.into, need: L.need}))}">
    <div class="res3-lt-now"><b class="res3-lt-lv">⭐ ${escapeHtml(TX('ui.res3-lt-level', {n: L.level}))}</b><span class="res3-lt-bar"><span style="width:${pct}%"></span></span><small>${escapeHtml(TX('ui.res3-lt-xp', {into: L.into, need: L.need}))}</small></div>
    <ol class="res3-lt-next">${steps.map((s, i)=> `<li class="res3-lt-step${i === 0 ? ' is-next' : ''}" tabindex="0" data-tip="${escapeAttr(s.g.length ? s.g.map(res3LevelRewardName).join(' + ') : TX('ui.res3-lt-none'))}"><span class="res3-lt-n">${escapeHtml(TX('ui.res3-lt-level', {n: s.n}))}</span><span class="res3-lt-gift" aria-hidden="true">${s.g.length ? s.g.map(res3LevelRewardIcon).join('') : '·'}</span><span class="sr-only">${escapeHtml(s.g.map(res3LevelRewardName).join(', '))}</span></li>`).join('')}</ol>
  </section>`;
}
function res4TrailNoteDeckWin(deckId){
  if(!deckId) return; const st = res4TrailState(); if(st.decks.includes(deckId)) return;
  st.decks.push(deckId); res4TrailSave(st); bumpQuestCounter('decksWon', 1);
}
function socialErrText(err){
  const raw = (err && (err.message || err.details)) || '';
  if(/relation .* does not exist|could not find the function|schema cache/i.test(raw)) return 'Friends & Market aren’t switched on yet — the database update still needs to be applied.';
  return raw || 'Something went wrong — try again.';
}
function friendRowHTML(item, kind){
  const p = item.other; const on = Social.online.has(p.id);
  const name = escapeHtml(p.display_name || 'Player');
  const status = kind==='friend' ? (on ? '<span class="fr-on">● Online</span>' : `<span class="fr-off">Last seen ${relTime(p.last_seen_at)}</span>`) : (p.rating ? `Rating ${Math.round(p.rating)}` : '');
  let actions = '';
  if(kind==='friend') actions = `<button type="button" class="btn small primary" data-fr-invite="${p.id}">⚔️ Invite</button><button type="button" class="btn small ghost" data-fr-menu="${p.id}" aria-label="More for ${name}">⋯</button>`;
  if(kind==='incoming') actions = `<button type="button" class="btn small primary" data-fr-accept="${item.row.id}">Accept</button><button type="button" class="btn small" data-fr-decline="${item.row.id}">Decline</button>`;
  if(kind==='outgoing') actions = `<span class="fr-pending">Pending</span><button type="button" class="btn small ghost" data-fr-remove="${p.id}">Cancel</button>`;
  if(kind==='blocked') actions = `<button type="button" class="btn small" data-fr-remove="${p.id}">Unblock</button>`;
  return `<div class="fr-row" data-fr-id="${p.id}">
    <div class="fr-avatar ${on?'is-on':''}" aria-hidden="true">${escapeHtml((p.display_name||'?').trim().charAt(0).toUpperCase())}</div>
    <div class="fr-main"><div class="fr-name">${name}</div><div class="fr-sub">${status}</div></div>
    <div class="fr-actions">${actions}</div>
  </div>`;
}
function ownedForSale(){
  return Object.keys(myCardCopies).filter(id=> (myCardCopies[id]||[]).length>1 && Registry.card(id) && marketSellIdx(id) >= 0).sort((a,b)=> Registry.card(a).name.localeCompare(Registry.card(b).name));
}
function tutorialGateBlocks(tab){
  if(loadTutorialDone() || TUTORIAL_FREE_TABS.has(tab)) return false;
  if(tab==='play' && matchState && matchState.mode==='tutorial') return false;
  if(adminModeEnabled || devModeEnabled) return false;
  return true;
}
function ui14SyncMapNav(tab){
  const b = document.getElementById('ui14MapNavBtn'); if(!b) return;
  let open = true; try{ open = !!loadTutorialDone(); }catch(e){}
  const t = TX('ui.ui14-map-nav'); b.title = t; b.setAttribute('aria-label', t);
  b.hidden = !open; b.classList.toggle('is-here', nav4Of(tab) === 'map');
}
function dressEntrance(splash){
  const title = document.getElementById('entranceLogoTitle');
  if(title && !title.dataset.dressed){
    title.dataset.dressed = '1';
    const text = title.textContent;
    title.setAttribute('aria-label', text);
    title.innerHTML = [...text].map((ch, i)=> ch===' ' ? '<span class="tl sp" aria-hidden="true"> </span>' : `<span class="tl" aria-hidden="true" style="--i:${i}">${escapeHtml(ch)}</span>`).join('');
    setTimeout(()=>{ title.textContent = text; title.classList.add('is-wordmark'); }, 150 + text.length*45 + 650);
  }
  const fan = document.getElementById('entranceFan');
  const defs = getCardDefs();
  const withArt = id=> defs[id] && defs[id].art && !defs[id].token && !defs[id].test && !defs[id].hero;
  const pool = Object.keys(defs).filter(withArt);
  const rare = pool.filter(id=> RARITY_TIER_BANDS.indexOf(defs[id].rarity||'common') >= RARITY_TIER_BANDS.indexOf('rare'));
  const pickFrom = (arr, not)=>{ const a = arr.filter(x=> !not.includes(x)); return a.length ? a[Math.floor(Math.random()*a.length)] : null; };
  const SLOTS = [{r:'-22deg', x:'-246px', y:'78px', d:'-0.9s', outer:true}, {r:'-12deg', x:'-128px', y:'26px', d:'0s'}, {r:'0deg', x:'0px', y:'-14px', d:'-1.8s'}, {r:'11deg', x:'128px', y:'28px', d:'-3.6s'}, {r:'21deg', x:'244px', y:'80px', d:'-2.7s', outer:true}];
  const ids = [null, withArt('otter-centurion') ? 'otter-centurion' : pickFrom(pool, []), null, withArt('dominion-nestguard') ? 'dominion-nestguard' : pickFrom(pool, []), null];
  ids[2] = pickFrom(rare.length ? rare : pool, ids);
  ids[0] = pickFrom(pool, ids); ids[4] = pickFrom(pool, ids);
  const tile = id=> { const d = defs[id]; return cardTileHTML(d, {inPlay:true, extraClass: RARITY_TIER_BANDS.indexOf(d.rarity||'common') >= 4 ? holoClass(d) : ''}); };
  const reduceFan = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const faces = id=> detailCardHTML(defs[id], {tile: tile(id), face: reduceFan ? 'front' : 'back', focus:false, alias:{spin:'ef-flip', front:'ef-front', back:'ef-back'}});
  if(fan && ids.every(Boolean)){
    fan.innerHTML = ids.map((id, k)=> `<div class="ef-card ${reduceFan ? '' : 'is-down'} ${SLOTS[k].outer ? 'is-outer' : ''}" style="--r:${SLOTS[k].r}; --x:${SLOTS[k].x}; --y:${SLOTS[k].y}; --d:${SLOTS[k].d}; z-index:${k===2?3:SLOTS[k].outer?0:1}">${faces(id)}</div>`).join('');
    try{ decorateHolo(fan); }catch(e){}
    if(!reduceFan) [0, 1, 2, 3, 4].forEach((k, i)=> setTimeout(()=>{ const el = fan.children[k]; if(!el) return; el.classList.remove('is-down'); dcSetFace(el, 'front'); try{ SoundKit.cardFlip && SoundKit.cardFlip(); }catch(e){} }, 900 + i * 380));
  }
  const tipEl = document.getElementById('entranceTip');
  const tips = (typeof GAME_TIPS!=='undefined' ? GAME_TIPS.slice() : []).sort(()=> Math.random()-.5);
  let tipI = 0, swapK = 0;
  const showTip = ()=>{ if(!tipEl || !tips.length) return; tipEl.classList.remove('on'); setTimeout(()=>{ const t = tips[tipI++ % tips.length]; tipEl.innerHTML = `<b>${escapeHtml(_t('Tip'))}</b>${escapeHtml(_t(typeof t==='string' ? t : (t && t.text) || ''))}`; tipEl.classList.add('on'); }, 600); };
  setTimeout(showTip, 1800);
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timer = setInterval(()=>{
    if(splash.hidden || splash.classList.contains('leaving')){ clearInterval(timer); return; }
    if(document.hidden) return;
    showTip();
    if(reduce || !fan) return;
    const k = [0, 2, 1][swapK++ % 3], el = fan.children[k]; if(!el) return;
    const current = [...fan.querySelectorAll('.card-tile')].map(t=> t.getAttribute('data-defid'));
    const next = pickFrom(k===1 && rare.length ? rare : pool, current); if(!next) return;
    el.classList.add('is-down', 'is-swapping'); dcSetFace(el, 'back');
    setTimeout(()=>{ const f = el.querySelector('.ef-front'); if(f){ f.innerHTML = tile(next); try{ decorateHolo(el); }catch(e){} } el.classList.remove('is-swapping');
      setTimeout(()=>{ el.classList.remove('is-down'); dcSetFace(el, 'front'); try{ SoundKit.cardFlip && SoundKit.cardFlip(); }catch(e){} }, 120); }, 700);
  }, 7000);
}
function isCaveMap(map){ try{ const k = (typeof ShaderM !== 'undefined' && ShaderM && ShaderM.MAP_KIND) ? ShaderM.MAP_KIND[map.id] : null; return k === 3 || map.id === 'm4' || map.id === 'mg'; }catch(e){ return false; } }
function caveMapCleared(map){ try{ const p = loadConquestProgress(); const f = map.nodes.filter(n=> n.kind!=='tutorial'); return f.length > 0 && f.every(n=> p.completed.includes(conquestNodeId(map.id, n.key))); }catch(e){ return false; } }
function setCaveMask(el, img, comp){ el.classList.add('is-masked'); el.style.webkitMaskImage = el.style.maskImage = img;
  el.style.webkitMaskComposite = comp ? comp.split(', ').map(c=> c === 'add' ? 'source-over' : 'source-in').join(', ') : 'source-in'; el.style.maskComposite = comp || 'intersect'; }
function caveScreenHole(cr, clip){
  const r = clip ? {left: Math.max(cr.left, clip.left), top: Math.max(cr.top, clip.top), right: Math.min(cr.right, clip.right), bottom: Math.min(cr.bottom, clip.bottom)} : cr;
  if(!r || !(r.right - r.left > 0) || !(r.bottom - r.top > 0)) return null;
  const px = v=> v.toFixed(1) + 'px';
  return {img: [`linear-gradient(to bottom, #000 ${px(r.top)}, transparent ${px(r.top)})`, `linear-gradient(to bottom, transparent ${px(r.bottom)}, #000 ${px(r.bottom)})`,
    `linear-gradient(to right, #000 ${px(r.left)}, transparent ${px(r.left)})`, `linear-gradient(to right, transparent ${px(r.right)}, #000 ${px(r.right)})`], comp: ['add', 'add', 'add', 'add']};
}
function showMapVeil(host, map, layer){
  if(!host || !map) return;
  host.querySelectorAll(':scope > .map-veil').forEach(v=> v.remove());
  const n = typeof mapNumberOf==='function' ? mapNumberOf(map.id) : null;
  const cave = mapBlotsOut(map);
  const v = document.createElement('div'); v.className = 'map-veil' + (cave ? ' is-cave' : ''); v.setAttribute('role', 'status');
  v.innerHTML = `<div class="mv-card"><span class="mv-ico" aria-hidden="true">${map.icon||'🗺️'}</span><b class="mv-name">${escapeHtml(map.name)}</b>${n!=null ? `<small class="mv-num">Map ${n}</small>` : ''}<span class="mv-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="sr-only">Loading the map…</span></div>`;
  host.appendChild(v); try{ SoundKit.mapOpen(); }catch(e){}
  const t0 = performance.now();
  let done = false;
  const lift = ()=>{ if(done) return; done = true; const wait = Math.max(0, 350 - (performance.now() - t0));
    setTimeout(()=>{ v.classList.add('is-lifting'); setTimeout(()=> v.remove(), 520); if(cave) caveLightSpread(document.getElementById('conquestCanvas')); }, wait); };
  const fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  const layerReady = new Promise(res=>{ if(!layer || layer.drawn) res(); else layer.onFirstFrame = res; });
  Promise.all([fontsReady, layerReady]).then(()=> requestAnimationFrame(()=> requestAnimationFrame(lift)));
  setTimeout(lift, 1800);
}
function rainAtRound(seed, mapId, season, round){
  const chance = rainChanceFor(mapId, season), roll = r=> seededRng(((seed >>> 0) ^ Math.imul(r + 1, 0x9e3779b1)) >>> 0)();
  let rain = roll(1) < chance;
  for(let r = 2; r <= round; r++){ const u = roll(r); rain = rain ? u >= .3 : u < chance * .4; }
  return rain;
}
function mountEntranceShaders(){ document.querySelectorAll('.splash .entrance-bg').forEach(el=> mountSceneShader(el)); }
function rankPtsLabel(pts){ return rankText(BramblewoodRank.rankOf(Math.max(0, pts))); }
function expSkillText(k, v){ return EXP_KW_N.has(k) ? TX('ui.ex-kw-' + k, {n: v}) : TX('ui.ex-kw-' + k); }