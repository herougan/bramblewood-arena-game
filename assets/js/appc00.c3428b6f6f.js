
function migrateNodeEditSet(mapId, ed){
  if(!ed || typeof ed !== 'object') return ed;
  const fixReq = o=> (o && Array.isArray(o.requires)) ? Object.assign({}, o, {requires: o.requires.map(k=> migrateNodeKey(mapId, k))}) : o;
  const out = Object.assign({}, ed);
  if(ed.patches && typeof ed.patches === 'object'){ out.patches = {}; Object.keys(ed.patches).forEach(k=>{ out.patches[migrateNodeKey(mapId, k)] = fixReq(ed.patches[k]); }); }
  if(Array.isArray(ed.added)) out.added = ed.added.map(n=> fixReq(n && typeof n === 'object' ? Object.assign({}, n, {key: migrateNodeKey(mapId, n.key)}) : n));
  if(Array.isArray(ed.removed)) out.removed = ed.removed.map(k=> migrateNodeKey(mapId, k));
  return out;
}
function meiosisWarning(e){
  e = e || {}; if(!e.meiosis) return '';
  const others = Object.keys(e).filter(k=> k !== 'meiosis' && k !== 'triggers' && !/Hp$|N$|Grant$/.test(k) && e[k] !== false && e[k] != null).length + (Array.isArray(e.triggers) ? e.triggers.length : 0);
  return others > 2 ? `Meiosis is for simple units only: this card has ${others} other skills (2 at most).` : '';
}
function skillIconHTML(k){ return SKILL_ICON_HTML[k] || SKILL_ICON[k] || ''; }
function iconBarHTML(o){
  const lab = {search: TX('ui.uiux1b-search'), sort: TX('ui.uiux1b-sort'), filters: TX('ui.uiux1b-filters'), more: TX('ui.uiux1a-more')};
  const btn = (k, extra)=> `<button type="button" class="ib-btn" data-ib="${k}" ${k === 'filters' && o.filters.id ? `id="${o.filters.id}" ` : ''}aria-label="${escapeAttr(lab[k])}" title="${escapeAttr(lab[k])}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IB_SVG[k]}</svg>${extra || ''}</button>`;
  return `<div class="ib-bar${o.search && o.search.open ? ' ib-search-open' : ''}">${o.primary ? `<div class="ib-primary">${o.primary}</div>` : ''}<div class="ib-icons">${o.search ? `<span class="ib-search">${o.search.html}</span>${btn('search')}` : ''}${o.sort ? btn('sort') : ''}${o.filters ? btn('filters', o.filters.count ? `<b class="cx-fcount ib-badge">${o.filters.count}</b>` : '') : ''}${o.overflow ? btn('more') : ''}</div></div>`;
}
function filterSheet({title, sections, onClear, n}){
  bwSheetClose();
  const body = document.createElement('div'), homes = []; body.className = 'fs-body';
  (sections || []).forEach(s=>{ const sec = document.createElement('section'); sec.className = 'fs-sec codex-toolbar' + (s.cls ? ' ' + s.cls : '');
    (s.nodes || []).filter(Boolean).forEach(nd=>{ homes.push([nd, nd.parentNode]); sec.appendChild(nd); }); if(sec.childNodes.length) body.appendChild(sec); });
  const sh = bwSheet({title, body, actions: [{label: TX('ui.uiux1b-show', {n: n | 0}), primary: true}].concat(onClear ? [{label: TX('ui.uiux1b-clear'), ghost: true, keepOpen: true, onClick: onClear}] : []),
    onClose: ()=>{ homes.forEach(([nd, p])=>{ if(p && p.isConnected) p.appendChild(nd); }); filterSheetCur = null; } });
  filterSheetCur = {btn: sh.el.querySelector('.bws-actions [data-a="0"]'), n};
  return sh;
}
function bloom2Out(v){ const b = bloom2Value(v), w = [...new Set(b.when.filter(k=> BLOOM2_CONDS.includes(k)))]; if(!w.length) return null;
  const o = {when: w, mode: b.mode}; if(b.lumber > 0) o.lumber = b.lumber; return o; }
function bloomLabel(bw){ bw = bw || {}; const w = (Array.isArray(bw.when) ? bw.when : [bw.when]).filter(Boolean).map(k=> BLOOM_COND_NAMES[k] || k), gr = bw.grant && typeof bw.grant === 'object' && Object.keys(bw.grant).length ? bw.grant : null;
  const a = bw.atk != null ? Number(bw.atk)||0 : (gr ? 0 : 2), h = bw.hp != null ? Number(bw.hp)||0 : (gr ? 0 : 2);
  return `Bloom (${w.join(bw.mode === 'or' ? ' or ' : ' & ') || '?'})${a || h || !gr ? `: +${a}/+${h}` : ''}${gr ? ' ' + grantBraceText(gr) : ''}`;
}
function currentCardByUidSafe(u){ try{ return typeof currentCardByUid === 'function' ? currentCardByUid(u) : null; }catch(e){ return null; } }
function atSkillDefault(p, v){ const d = p && p.defaultValue; if(d == null || v == null) return false;
  if(Array.isArray(d)){ const a = phaseVals(v); return d.every((x, i)=> (Number(a[i])||0) === (Number(x)||0)); }
  return v === true || Number(v) === Number(d); }
function eng23CrepHead(v){ const [da, dh, na, nh] = eng23CrepVals(v);
  if(da === 0 && dh === 0 && na === 0 && nh === 1) return 'Crepuscular'; if(da === na && dh === nh) return `Crepuscular +${da}/+${dh}`;
  return TX('ui.eng23-crep-head', {day: `+${da}/+${dh}`, night: `+${na}/+${nh}`}); }
function en6SeasonName(k){ return TX('ui.en6-season-' + (EN6_SEASONS_APP.includes(k) ? k : 'winter')); }
function en7TipsOn(e, base){ return ['poison', 'bleed'].filter(st=> Object.keys(EN7_TIP_APP).some(k=> EN7_TIP_APP[k].base === base && EN7_TIP_APP[k].st === st && e && e[k])); }
function eng17MigrateHatchling(c, baseline){
  if(!c) return c; const baby = c.kind === 'baby' || (!('kind' in c) && baseline && baseline.kind === 'baby');
  const e = c.effects || {}, ls = c.levelSkills || null, l1 = ls && (ls[1] || ls['1']), l0 = ls && (ls[0] || ls['0']);
  const hasFodderKey = e.fodder != null || !!(l1 && l1.fodder != null) || !!(l0 && l0.fodder != null);
  const babyStem = baby && l1 && l1.stem === true && !l1.stemGrant;
  const babyOld1 = baby && l1 && (l1.hatchling || l1.fodder != null);
  const needs = hasFodderKey || babyStem || (baby && !!(l0 && (l0.hatchling || l0.fodder != null))) || (baby && !(l1 && l1.hatchling));
  if(!needs) return c;
  const out = Object.assign({}, c), ne = Object.assign({}, e);
  if(ne.fodder != null){ if(ne.fodder) ne.hatchling = true; delete ne.fodder; } out.effects = ne;
  const nls = Object.assign({}, ls || {});
  if(baby){ const n1 = Object.assign({}, l1 || {}), n0 = Object.assign({}, l0 || {}); delete nls['1']; delete nls['0'];
    delete n1.fodder; if(n1.stem === true && !n1.stemGrant) delete n1.stem; delete n0.fodder; delete n0.hatchling;
    n1.hatchling = true; nls[1] = n1; if(Object.keys(n0).length) nls[0] = n0; out.levelSkills = nls; }
  else if(l1 && l1.fodder != null){ const n1 = Object.assign({}, l1); delete nls['1']; delete n1.fodder; n1.hatchling = true; nls[1] = n1; out.levelSkills = nls; }
  return out;
}
function eng27UnfortifyParts(v){ const out = {}; if(v === true) return {vulnerable: 1}; if(!v) return out;
  if(typeof v === 'object'){ ['vulnerable', 'health'].forEach(k=>{ const n = Math.abs(Math.round(Number(v[k])||0)); if(n > 0) out[k] = n; }); return out; }
  String(v).split(/[,;&]/).forEach(x=>{ const t = x.trim().toLowerCase(); if(!t) return; const m = /([+-]?\d+)/.exec(t), n = m ? Math.abs(Number(m[1])) : 1;
    const k = /health|hp/.test(t) ? 'health' : /vulnerab/.test(t) ? 'vulnerable' : null; if(k && n > 0) out[k] = (out[k]||0) + n; }); return out; }
function eng27EncoreWhen(v){ const bc = v && typeof v === 'object' ? v : parseBloomCopyText(v); return bc && bc.when && bc.when.length ? bloomCopyToText(bc) : 'Kill'; }
function s3bAttuneHead(p, e){ const a = s3bAttune(null, e); return `${TX('ui.skn-attunement-' + a.el)} ${a.n}`; }
function bloom2IsTiny(defId){ const d = getCardDefs()[defId]; return !!(d && d.effects && (d.effects.tiny || d.effects.gorge  ) && !d.cardType && !d.field); }
function eng24BarmorN(v){ const n = Math.round(Number(v)); return v === true || !(n > 0) ? 1 : n; }
function eng30Carrier(c, defs){ const d = c && defs ? defs[c._condBase || c.defId] || defs[c.defId] : null, e = (d && d.effects) || {}; return !!(e.consecration || e.desecration); }
function resistOptionLabel(v){
  if(!v) return '…';
  if(typeof v === 'string' && v.indexOf('status:') === 0) return eng36StatusLabel(v.slice(7));
  if(DMG_LABEL[v]) return DMG_LABEL[v];
  if(ARCHETYPE_ICON[v]) return v;
  const spaced = v.replace(/([a-z])([A-Z])/g, '$1 $2');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}
function roadRarityCap(n, kind, mapId){
  if(n == null || n < 0) return null;
  const k = String(kind || 'skirmish').replace(/^champion$/, 'elite');
  if(k === 'tutorial' || k === 'raidboss') return null;
  let onSide = false; try{ const mm = mapId && typeof CONQUEST_MAPS !== 'undefined' && CONQUEST_MAPS.find(x=> x.id === mapId); onSide = !!(mm && mm.sub);
    if(mm && mm.capByUnlock && typeof mapUnlockNumberOf === 'function'){ const u = mapUnlockNumberOf(mapId); if(u != null && u > n) n = u; } }catch(e){}
  let up = (/boss/.test(k) || k === 'dungeon') ? 2 : k === 'elite' ? 1 : 0;
  if(n === BAL2_FIRST_RARE_MAP && k === 'elite') up = 0;
  let cap = roadStepCap(n, up, false);
  const side = mapId && SIDE_RARITY_INTRO[mapId];
  if(side && roadRarityStep(side) > roadRarityStep(cap)) cap = side;
  return cap;
}
function editionRootId(d){ return (d && d.hallOfFame && d.hallOfFame.baseId) || (d && d.id); }
function deckRankBlockFor(counts, id, defs, leaders){ try{ return BramblewoodBudget.deckRankBlock(counts, id, defs, leaders); }catch(e){ return null; } }
function abilityListHTML(lines, extra){
  const {lines: ls, gloss} = keywordizeLines(lines);
  const more = (extra || []).join('');
  return `<ul>${ls.map(l=>`<li>${l}</li>`).join('')}</ul>` + (gloss.length || more ? `<div class="kw-gloss" role="note">${gloss.map(kw=> `<div>${kw.c ? `<b class="kw" style="--kw:${kw.c}">${kw.name}</b>` : `<b class="kw kw-term">${kw.name}</b>`}: ${kw.text}</div>`).join('')}${more}</div>` : '');
}
function sknew1StatusBadges(c, badges){
  if(c.hastened > 0) badges.push(`<span class="abadge hastened" title="${escapeAttr(TX('ui.sknew1-hastened-tip', {n: c.hastened}))}">🥾${c.hastened}</span>`);
  if(c.tempered > 0) badges.push(`<span class="abadge tempered" title="${escapeAttr(TX('ui.sknew1-tempered-tip', {n: c.tempered}))}">🛡️${c.tempered}</span>`);
  if(c.sharp > 0) badges.push(`<span class="abadge sharp" title="${escapeAttr(TX('ui.sknew1-sharp-tip', {n: c.sharp}))}">⚔️${c.sharp}</span>`); }
function sknew2LogText(ev, nm){
  if(!ev || ev.type !== 'statusFx') return null;
  if(ev.kind === 'sweepWide') return {cls:'', text:TX('ui.sknew2-log-sweep', {name: nm(ev.attDefId)})};
  if(ev.kind === 'excavate') return {cls:'', text: ev.from === 'none' ? TX('ui.sknew2-log-excavate-none', {name: nm(ev.attDefId)}) : sknew2Mine(ev) ? TX('ui.sknew2-log-excavate', {name: nm(ev.attDefId), card: nm(ev.drewDefId)}) : TX('ui.sknew2-log-excavate-foe', {name: nm(ev.attDefId)})};
  return null; }
function skTextHas(k){ return typeof BW_TEXT !== 'undefined' && BW_TEXT[k] != null; }
function skillRevealSave(st){ try{ localStorage.setItem(SKILL_REVEAL_KEY, JSON.stringify(st)); }catch(e){} skillRevealMemo = null; }
function cheat2Flag(kind, detail){
  const st = cheat2State(), now = Date.now();
  if(st.flags.some(f=> f.k === kind && now - f.at < CHEAT2_REPEAT_MS)) return null;
  const f = {k: kind, d: detail || {}, at: now, b: cheat2Build()};
  st.flags.push(f); st.flags = st.flags.slice(-50); cheat2Put(st); cheat2SoonReport();
  return f;
}
function cheat2NoteGrant(kind, amount){ if(CHEAT2_GAIN_CAP[kind] != null && amount > 0) cheat2Mem.granted[kind] = (cheat2Mem.granted[kind] || 0) + amount; }
function bwCleanReload(){ let went = false; const go = ()=>{ if(!went){ went = true; location.reload(); } }; bwSwOff().then(go, go); setTimeout(go, 1500); }
function saveStandardDeck(c){ try{ localStorage.setItem(STANDARD_DECK_KEY, JSON.stringify(c)); }catch(e){} }
function openStandardDeckBuilder(onDone){
  let counts = loadStandardDeck(), q = '';
  const defs = buildStandardDefs(), pool = standardPoolIds().sort((a,b)=> (defs[a].name||a).localeCompare(defs[b].name||b));
  let ov = document.getElementById('stdDeckOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'stdDeckOverlay'; ov.className = 'modal-overlay std-deck-overlay'; document.body.appendChild(ov); }
  const cap = id=> maxCopiesForRarity(defs[id].rarity);
  const rankBlock = id=> deckRankBlockFor(counts, id, defs, deckLeaderIds());
  const row = id=>{ const d = defs[id], n = counts[id]||0, rb = rankBlock(id);
    return `<div class="std-row ${n?'is-in':''}"><span class="std-name">${escapeHtml(d.name||id)}</span><span class="std-meta">${escapeHtml(d.rarity||'common')} · ${d.attack!=null?d.attack:'–'}/${d.health!=null?d.health:'–'} · ⏳${d.wait!=null?d.wait:'?'}${d.cost?` · 🪵${d.cost}`:''}</span>
      <span class="std-ctl"><button type="button" class="btn small" data-std-dec="${id}" ${n?'':'disabled'} aria-label="Remove one">−</button><b>${n}</b><button type="button" class="btn small" data-std-inc="${id}" ${n>=cap(id) || rb?'disabled':''} ${rb ? `title="${escapeAttr(deckRankLimitText(rb))}"` : ''} aria-label="Add one">+</button>${rb && n < cap(id) ? `<small class="std-limit">${escapeHtml(deckRankLimitText(rb))}</small>` : ''}</span></div>`; };
  const draw = ()=>{
    const tot = deckTotal(counts), list = pool.filter(id=> !q || (defs[id].name||id).toLowerCase().includes(q));
    const inDeck = pool.filter(id=> counts[id]);
    ov.innerHTML = `<div class="modal std-deck-modal" role="dialog" aria-labelledby="stdTitle">
      <div class="modal-head-row"><h2 id="stdTitle">🃏 Standard deck</h2><button class="modal-close-btn" id="stdClose" aria-label="Close">✕</button></div>
      <p class="panel-sub">Every card, all at Level 1. No foils or shinies. <b class="${tot===DECK_SIZE?'std-ok':'std-bad'}">${tot} / ${DECK_SIZE}</b></p>
      <div class="std-in">${inDeck.length ? inDeck.map(row).join('') : '<p class="panel-sub">Empty. Add cards below.</p>'}</div>
      <input data-text-filter autocomplete="off" type="search" class="std-search" id="stdSearch" placeholder="Search all cards" value="${escapeHtml(q)}">
      <div class="std-pool">${list.filter(id=>!counts[id]).slice(0, 400).map(row).join('')}</div>
      <div class="auth-actions"><button type="button" class="btn" id="stdCopy">Copy my Collection deck</button><button type="button" class="btn primary" id="stdDone">Done</button></div></div>`;
    ov.hidden = false;
    const close = ()=>{ saveStandardDeck(counts); ov.hidden = true; ov.innerHTML = ''; if(onDone) onDone(); };
    ov.querySelector('#stdClose').onclick = close; ov.querySelector('#stdDone').onclick = close;
    ov.querySelector('#stdCopy').onclick = ()=>{ counts = {}; Object.keys(myDeckCounts||{}).forEach(id=>{ if(id!==HERO_ID && defs[id]) counts[id] = myDeckCounts[id]; }); draw(); };
    ov.querySelectorAll('[data-std-inc]').forEach(b=> b.onclick = ()=>{ const id = b.dataset.stdInc; if(deckTotal(counts)>=DECK_SIZE){ showToast(TX('toast.a-deck-is-exactly-cards', {DECK_SIZE}), 'warn'); return; } { const rb = rankBlock(id); if(rb){ showToast(deckRankLimitText(rb), 'warn'); return; } } counts[id] = Math.min(cap(id), (counts[id]||0)+1); draw(); });
    ov.querySelectorAll('[data-std-dec]').forEach(b=> b.onclick = ()=>{ const id = b.dataset.stdDec; counts[id] = (counts[id]||0)-1; if(counts[id]<=0) delete counts[id]; draw(); });
    const se = ov.querySelector('#stdSearch'); se.oninput = ()=>{ q = se.value.trim().toLowerCase(); const pos = se.selectionStart; draw(); const s2 = ov.querySelector('#stdSearch'); s2.focus(); try{ s2.setSelectionRange(pos,pos); }catch(e){} };
  };
  draw();
}
function rw3AllIds(){ return [...new Set(rw3Keys().flatMap(rw3List))]; }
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
function codexGrouped(){ return codexSeparate == null ? adminModeEnabled : codexSeparate; }
function packSectionOf(src, pre){ const t = Number(src.tier) || 1; const k = t === 99 || t === 98 ? t : (t >= 11 && t <= 13) ? 11 : (t >= 1 && t <= 10 && typeof packTierName === 'function' && packTierName(t)) ? t : 10;
  return Object.assign({key: pre + '-pk-' + k, order: k === 11 ? [-1, 0, 0, ''] : [2, k >= 98 ? k - 87 : k, 0, '']}, packPoolSection(k)); }
function antiqueCheck(d, defs){
  const hof = d.hallOfFame || {};
  if(!hof.improvement || !String(hof.improvement).trim()) return {ok:false, reason:'Antique needs an "improvement" note describing what was improved.'};
  if(maxCopiesForRarity(d.rarity) > 1) return {ok:false, reason:'Antique must use a 1-copy rarity (Unique/Legendary/Mythic/Ancient) so it can’t be stacked.'};
  const peers = Object.values(defs).filter(x=> x.id!==d.id && !x.test && !x.token && !isHofVariant(x) && (x.cost||0)===(d.cost||0)).map(cardPowerScore).sort((a,b)=>a-b);
  if(peers.length){
    const median = peers[Math.floor(peers.length/2)];
    const p = cardPowerScore(d);
    if(p > median) return {ok:false, reason:`Too strong for an Antique (power ${p.toFixed(1)} vs median ${median.toFixed(1)} at cost ${d.cost||0}). Antiques err on the lousy side.`};
  }
  return {ok:true};
}
async function saveCard(def){
  const before = rawCardDef(def.id) || getCardDefs()[def.id] || null;
  const action = before ? 'edited' : 'created';
  if(!dbHandle){
    const published = await cloudWriteCardOverride(def.id, {data:def, deleted:false, deleted_snapshot:null});
    if(published) showToast(TX('toast.published-live-for-every-player', {v1: def.name || def.id}), 'ok');
    liveCards[def.id]=def;
    delete liveDeletes[def.id]; delete liveTombstones[def.id];
    persistLocalCardOverlay();
    onCardsChanged();
    await logTxn({action, cardId:def.id, cardName:def.name, icon:def.icon, before, after:def});
    return published;
  }
  await dbHandle.collection('cards').doc(def.id).set(def);
  await logTxn({action, cardId:def.id, cardName:def.name, icon:def.icon, before, after:def});
  return true;
}
function setMusicLevel(key, v){ try{ localStorage.setItem(key, String(Math.max(0, Math.min(1, v)))); }catch(e){} }
function eng27Vfx(ev){
  if(!ev || !matchState) return; const m = matchState; const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  if(ev.type === 'fortify'){ (m.eng27Fort = m.eng27Fort || {})[ev.side] = ev.fort || null; eng27PaintFort(ev.side); fl(hqTileEl(ev.side), ev.neg ? `💔 ${eng27UnfortifyText(ev.parts)}` : `🏰 ${e22FortifyText(ev.parts)}`, ev.neg ? 'debuff' : 'buff'); return; }
  if(ev.type === 'brambleVulnerable'){ fl(hqTileEl(ev.side), `💔 +${ev.extra||1}`, 'debuff'); return; }
  if(ev.type === 'evaded' && ev.reason === 'mach'){ fl(boardCardEl(ev.targetUid), TX('ui.eng27-float-mach'), 'quick'); return; }
  if(ev.type === 'evaded' && ev.reason === 'antiAir'){ fl(boardCardEl(ev.attUid), TX('ui.eng27-float-antiair'), 'debuff'); return; }
  if(ev.type === 'frenzy' && ev.encore){ fl(boardCardEl(ev.attUid), `🔁 ${TX('ui.eng27-encore-name')}`, 'quick'); return; }
  if(ev.type === 'statusFx' && ev.kind === 'eng27Grant'){ (ev.targets || []).forEach(u=> fl(boardCardEl(u), `🎁 ${(ev.skills || []).map(k=> (PASSIVE_DEFS.find(p=> p.key === k) || {}).label || k).join(', ')}`, 'buff')); return; }
  if(ev.type === 'statusFx' && ev.kind === 'eng27Hype'){ fl(boardCardEl(ev.targetUid), `📣 ${TX('ui.eng27-hype-name')}`, 'quick'); return; }
}
function sk1Vfx(ev){
  if(!ev || !matchState) return; const m = matchState;
  const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const rcOf = u=> m.replayCards && u != null ? m.replayCards[u] : null;
  const refresh = u=>{ try{ updateCardStatusDisplay(u); }catch(e){} };
  if(ev.type === 'triggerFired' && ev.hook === 'onEnemyEnter'){ fl(boardCardEl(ev.uid), TX('ui.float-sentry'), 'quick'); snd('ambushTone'); return; }
  if(ev.type === 'feed'){ (ev.uids || []).forEach(u=>{ const r = rcOf(u); if(r) r.atk = (r.atk||0) + (ev.attack||0); fl(boardCardEl(u), `🍖 +${ev.attack||0}⚔`, 'buff'); refresh(u); }); try{ const h = hqTileEl(ev.side); if(h) floatText(h, `🍖 +${ev.repair||0}❤`, 'heal'); }catch(e){} snd('healTone'); return; }
  if(ev.type === 'fastForward'){ const r = rcOf(ev.uid); if(r) r.ffCounters = 0; refresh(ev.uid); return; }
  if(ev.type === 'statusEnd' && ['vulnerable'  , 'feeble', 'hardened', 'emboldened', 'scared'  , 'hastened'  ].includes(ev.status)){ const r = rcOf(ev.uid); if(r) r[ev.status] = 0; refresh(ev.uid); return; }
  if(ev.type !== 'statusFx') return;
  const rc = rcOf(ev.targetUid), el = boardCardEl(ev.targetUid);
  if(ev.kind === 'grantFastForward'){ if(rc) rc.ffCounters = (rc.ffCounters||0) + (ev.amount||1); fl(el, `⏩ +${ev.amount||1}`, 'quick'); refresh(ev.targetUid); return; }
  if(ev.kind === 'prepare'){ if(rc) rc.wait = ev.wait; fl(el, `⏳ -${ev.amount||1}`, 'quick'); snd('waitTickTone'); try{ updateCardWaitDisplay(ev.targetUid, ev.wait); }catch(e){} return; }
  if(ev.kind === 'miasma'){ if(rc && ev.totals) Object.keys(ev.totals).forEach(k=>{ rc[k] = ev.totals[k]; }); fl(el, `🤮 +${ev.amount||1}`, 'poison'); snd('poisonApply'); refresh(ev.targetUid); return; }
  if(ev.kind === 'skitter'){ fl(el, `🐾 ${TX('ui.eng23-skitter-name')}`, 'quick'); return; }
  if(ev.kind === 'aimedBolt'){ const from = hqTileEl(ev.side), to = ev.castle ? hqTileEl(ev.targetSide) : el; if(from && to) try{ spawnProjectile(from, to, '🏹'); }catch(e){} return; }
  if(ev.kind === 'exploit'){ if(rc) rc.exploit = (rc.exploit||0) + (ev.amount||1); fl(el, TX('ui.float-exploit'), 'debuff'); snd('exposeTone'); refresh(ev.targetUid); return; }
  if(ev.kind === 'exploitHit'){ if(rc) rc.exploit = ev.amount||0; fl(el, `🩻 +${ev.bonus||1}`, 'debuff'); refresh(ev.targetUid); return; }
  if(ev.kind === 'exploitFade'){ if(rc) rc.exploit = 0; refresh(ev.targetUid); return; }
  const tok3 = (f, n)=>{ if(rc) rc[f] = ev.total != null ? ev.total : Math.min(3, (rc[f]||0) + (n||1)); };
  if(ev.kind === 'rend'){ tok3('brittle', ev.amount); fl(el, TX('ui.float-brittle'), 'debuff'); snd('rendMarkTone'); refresh(ev.targetUid); return; }
  if(ev.kind === 'vulnHit'){ if(rc) rc.vulnerable = ev.amount||0; fl(el, '💔 ×2', 'debuff'); snd('vulnTick'); refresh(ev.targetUid); return; }
  if(ev.kind === 'enfeeble'){ tok3('feeble', ev.amount); fl(el, TX('ui.float-feeble'), 'debuff'); snd('enfeebleTone'); refresh(ev.targetUid); return; }
  if(ev.kind === 'harden' || ev.kind === 'embolden'){ tok3(ev.kind === 'harden' ? 'hardened' : 'emboldened', ev.amount); fl(el, TX('ui.focus2-float-' + ev.kind), 'buff'); snd(ev.kind === 'harden' ? 'shieldTone' : 'rallyTone'); refresh(ev.targetUid); return; }
  if(ev.kind === 'scared'){ if(rc) rc.scared = Math.max(rc.scared||0, ev.amount||1); fl(el, TX('ui.skin3-float-scared', {n: ev.amount||1}), 'debuff'); snd('enfeebleTone'); refresh(ev.targetUid); return; }
  if(ev.kind === 'feebleHit'){ if(rc) rc.feeble = ev.amount||0; fl(el, '🪶 ×½', 'debuff'); snd('feebleTick'); refresh(ev.targetUid); return; }
  if(ev.kind === 'grant'){ fl(el, `🎁 ${(ev.skills || []).map(k=> (PASSIVE_DEFS.find(p=> p.key === k) || {}).label || k).join(', ')}`, 'buff'); snd('rallyTone'); return; }
  if(ev.kind === 'punish'){ fl(el, TX('ui.float-punish'), 'debuff'); snd('ambushTone'); return; }
  if(ev.kind === 'spellward' || ev.kind === 'spellshield'){ const se = boardCardEl(ev.attUid); if(se){ fl(se, '🪬', 'buff'); try{ flashShield(se); }catch(e){} } return; }
  if(ev.kind === 'sk1Aura'){ if(rc){ rc.sk1Atk = ev.atk||0; if(ev.maxHpNow != null){ rc.maxHp = ev.maxHpNow; rc.hp = ev.hpNow; } }
    if(ev.dAtk) fl(el, ev.dAtk > 0 ? `${ev.atk > 0 ? '🔗' : '🏝️'} +${ev.dAtk}/+${ev.dHp}` : `${ev.atk >= 0 && !ev.isolation ? '🔗' : '🏝️'} ${ev.dAtk}/${ev.dHp}`, ev.dAtk > 0 ? 'buff' : 'debuff');
    refresh(ev.targetUid); return; }
}
function ui53StatusHTML(uid){ const c = currentCardByUid(uid); return c ? liveStatusGlossHTML(c) : ''; }
function cardPopTextHTML(d){
  let lines = []; try{ lines = describeEffects(d, null, {terse:true}); }catch(e){}
  return `<div class="cp-text">${lines.length ? abilityListHTML(lines) : ''}${d.flavor ? `<div class="flavor">${d.flavor}</div>` : ''}</div>`;
}
function fieldHoverHTML(){
  const m = matchState; if(!m || !m.engine || !m.engine.getField) return '';
  const f = m.engine.getField(); if(!f) return '';
  const node = m.conquestNode && (()=>{ try{ return findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node; }catch(e){ return null; } })(), r = (node && node.rules) || {};
  const extra = [];
  let rowsHTML = '';
  if(f.id === 'frozen' && (r.frostWait || r.frostCount || r.frostbite || (r.frostResist||[]).length)){ rowsHTML = `<ul class="fcr-list">${fieldRowsListHTML(fieldConditionRows(r).filter(x=> /^frost/.test(x.key)))}</ul>`; extra.push('Units that resist cold are never chilled.'); }
  else if(f.id === 'frozen'){
    { const n = Math.max(1, Number(r.frostCount)||1, Number(r.frostWait)||1); extra.push(`Each round ${n > 1 ? n + ' random units' : 'one random unit'} on each side ${n > 1 ? 'get' : 'gets'} +1 Wait. Units weak to cold also take 1 damage.`); }
    if(r.frostResist && r.frostResist.length) extra.push(`Their ${r.frostResist.join(', ')} units are used to the cold: the frost never touches them.`);
    if(r.frostbite) extra.push(`Frostbite: an enemy the frost chills gains +${r.frostbite}/+${r.frostbite}.`);
    extra.push('Units that resist cold are never chilled.');
  }
  const left = f.rounds != null ? `${f.rounds} ${f.rounds===1 ? 'round' : 'rounds'} left, then it clears.` : '';
  return `<div class="field-hover"><div class="fh-head"><span class="fh-ico" aria-hidden="true">${f.icon}</span><b>${escapeHtml(fieldGradeName(f.name, weatherGradeOf(f.id, matchFieldRules(m))))}</b></div><p>${keywordizeHTML(escapeHtml(f.text))}</p>${rowsHTML}${extra.map(t=> `<p>${keywordizeHTML(escapeHtml(t))}</p>`).join('')}${left ? `<p class="fh-left">${escapeHtml(left)}</p>` : ""}<p class="fh-note">A field card played by either side replaces it for a few rounds.</p></div>`;
}
function cardSeriesLabel(k){ return k === 'factions' ? TX('ui.packs4c-factions') : /^series\d+$/.test(k) ? TX('ui.packs4c-series-n', {n: k.slice(6)}) : ''; }
function setFxStyle(v){
  try{ localStorage.setItem(FX_STYLE_KEY, FX_STYLES.includes(v) ? v : 'classic'); }catch(e){}
  fxStyleCache = null; applyFxLevel(); applyFxStyle();
  try{ if(typeof battleWeather !== 'undefined' && battleWeather && !shadersEnabled()){ battleWeather.destroy(); battleWeather = null; } }catch(e){}
}
function codexPageTurn(dir){
  if(!fxAtLeast('low') || fxLevel()==='low') return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const body = document.getElementById('codexBody'); if(!body) return;
  body.classList.remove('page-turn-fwd', 'page-turn-back'); void body.offsetWidth;
  body.classList.add('page-turn-' + dir);
  try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(e){}
  setTimeout(()=> body.classList.remove('page-turn-' + dir), 560);
}
function renderCodex(){
  syncTextFilterPage();
  if(codexSubTab !== 'skills') cxSideClose(true);
  try{ if(phylaUnlocked() && !adminModeEnabled) setTimeout(()=>{ try{ playDialogue('unlock_phyla', {once:true}); }catch(e){} }, 600); }catch(e){}
  try{ if(!loadDialogueFlags()[RARITY_LESSON_FLAG]) setTimeout(()=>{ try{ maybeRarityLesson(); }catch(e){} }, 900); }catch(e){}
  if((codexSubTab==='deleted' || codexSubTab==='txns' || codexSubTab==='reference') && !adminModeEnabled){ codexSubTab = 'browse'; }
  if(codexSubTab==='forge' && !tabOpen('forge')) codexSubTab = 'browse';
  const root = document.getElementById('view-codex');
  root.classList.toggle('is-forge', codexSubTab === 'forge');
  root.innerHTML = codexShell();
  try{ refreshPageBar('codex'); }catch(e){}
  root.querySelectorAll('[data-codextab]').forEach(b=> b.addEventListener('click', ()=>{
    const order = [...root.querySelectorAll('[data-codextab]')].map(x=> x.getAttribute('data-codextab'));
    const next = b.getAttribute('data-codextab'), dir = order.indexOf(next) >= order.indexOf(codexSubTab) ? 'fwd' : 'back';
    if(next === codexSubTab) return;
    codexSubTab = next; renderCodex(); codexPageTurn(dir);
  }));
  const toDeckBtn = document.getElementById('codexToDeckBtn');
  if(toDeckBtn) toDeckBtn.addEventListener('click', ()=> switchTab('deck'));
  codexTurnFn = null; codexAlbumState = null;
  { const sc = document.getElementById('codexScore'); if(sc && codexSubTab === 'browse') setTimeout(()=>{ try{ if(!sc.isConnected) return; sc.innerHTML = collectionScoreBarHTML(); wireCollectionScoreBar(sc); }catch(e){} }, 60); }
  const body = document.getElementById('codexBody');
  body.classList.remove('nav2-railed');
  if(codexSubTab==='brambles'){ body.innerHTML = bramblesTabHTML(); wireCardTileFlourish(body); wireBramblesTab(body); return; }
  if(codexSubTab==='forge' && !tabOpen('forge')) codexSubTab = 'browse';
  if(codexSubTab==='forge'){ body.innerHTML = '<div id="view-forge"></div>'; renderForge(); return; }
  try{ if(Ambience.current()==='forge') Ambience.stop(); forgeEnteredAt = 0; }catch(e){}
  if(codexSubTab==='skills' && !tabOpen('skillcodex')) codexSubTab = 'browse';
  if(codexSubTab==='maps' && !tabOpen('mapcodex')) codexSubTab = 'browse';
  if(codexSubTab==='skills'){ renderSkillBook(body); return; }
  if(codexSubTab==='maps'){ body.innerHTML = mapCodexHTML(); wireMapCodex(body); storyTwoShelf(body);   return; }
  if(codexSubTab==='reference'){ body.innerHTML = referenceHTML(); return; }
  if(codexSubTab==='puzzles'){ pzCall('pzCodex', body).then(()=>{ if(codexSubTab === 'puzzles' && !body.firstChild) body.innerHTML = `<p class="panel-sub">${escapeHtml(TX('ui.pz-offline'))}</p>`; }); return; }
  if(codexSubTab==='halloffame'){
    body.innerHTML = hallOfFameTabHTML();
    body.querySelectorAll('.hof-tile .card-tile').forEach(t=> t.addEventListener('click', ()=> openCardDetail(t.getAttribute('data-defid'), {generic:true})));
    return;
  }
  if(codexSubTab==='deleted' && adminModeEnabled){ renderDeletedTab(body); return; }
  if(codexSubTab==='txns' && adminModeEnabled){ renderTxnsTab(body); return; }
  const defs = getCardDefs();
  const archetypes = [...new Set(Object.values(defs).flatMap(d=>archetypesOf(d)))].sort();
  body.classList.add('nav2-railed');
  body.innerHTML = `<div class="nav2-rail">${''  }
    ${iconBarHTML({primary: codexLadderHTML(defs), search: {open: !!codexFilter.q, html: `<input data-text-filter autocomplete="off" id="cxSearch" type="text" aria-label="${escapeAttr(TX('ui.uiux1b-search'))}" placeholder="Search card name…" value="${escapeAttr(codexFilter.q)}">`}, sort: true, filters: {count: codexFilterCount(), id: 'cxFiltersToggle'}, overflow: true})  }
    <div class="codex-toolbar cx-holder" id="codexToolbar" hidden>
      <select id="cxArch" aria-label="${escapeAttr(TX('ui.tx-type'))}">${txTypeOptionsHTML(defs, codexFilter.archetype)  }</select>
      <select id="cxAnimal" aria-label="${escapeAttr(TX('ui.codex-animal-filter'))}"><option value="">🐾 ${escapeHtml(TX('ui.codex-all-animals'))}</option>${codexAnimalOptionsHTML(defs)}</select>${''  }
      ${phylaUnlocked() ? `<select id="cxPhylum" aria-label="${escapeAttr(TX('ui.tx-phylum'))}"><option value="">🧬 ${escapeHtml(TX('ui.tx-all-phyla'))}</option>${[...new Set(Object.values(SPECIES_PHYLUM))].sort().map(ph=> `<option value="${ph}" ${codexFilter.phylum===ph?'selected':''}>${PHYLUM_ICON[ph]||'🧬'} ${ph}</option>`).join('')}</select>` : ''}
      <select id="cxRarity" aria-label="${escapeAttr(TX('ui.codex-all-rarities'))}"><option value="">${escapeHtml(TX('ui.codex-all-rarities'))}</option>${(()=>{ const have = new Set(Object.values(defs).map(d=> d.rarity || 'common')); return RARITY_DEFS.filter(r=> have.has(r.key)).map(r=> `<option value="${r.key}" ${codexFilter.rarity===r.key?'selected':''}>${escapeHtml(r.label)}</option>`).join(''); })()}</select>${''  }
      <select id="cxSeries" aria-label="${escapeAttr(TX('ui.packs4c-series'))}" title="${escapeAttr(TX('ui.packs4c-series-tip'))}">${[['', TX('ui.packs4c-all-series')], ['series0', TX('ui.packs4c-series-0')], ['factions', TX('ui.packs4c-factions')]].map(([k, l])=> `<option value="${k}" ${(codexFilter.series||'')===k?'selected':''}>${escapeHtml(l)}</option>`).join('')}</select>${''  }
      <select id="cxSub" aria-label="${escapeAttr(TX('ui.subfac-filter'))}" title="${escapeAttr(TX('ui.subfac-filter-tip'))}">${[['', TX('ui.subfac-all')]].concat(Object.keys(SUBFACTIONS).map(k=> [k, SUBFACTIONS[k].icon + ' ' + SUBFACTIONS[k].name()])).map(([k, l])=> `<option value="${k}" ${(codexFilter.sub||'')===k?'selected':''}>${escapeHtml(l)}</option>`).join('')}</select>${''  }
      <button type="button" class="btn small cx-skill-btn" id="cxSkillBtn" aria-expanded="false" aria-controls="cxSkillPanel">✨ ${escapeHtml(TX('ui.codex-skill-filter'))}<b class="cx-fcount" ${codexSkillsChosen().length ? '' : 'hidden'}>${codexSkillsChosen().length}</b></button>
      <div class="cx-skill-panel" id="cxSkillPanel" hidden></div>${''  }
      <select id="cxMechLine" title="Archetype (resource line) filter"><option value="">All archetypes</option>${Object.entries(MECH_LINE_LABEL).filter(([k])=>k!=='none').map(([k,label])=>`<option value="${k}" ${codexFilter.mechLine===k?'selected':''}>${label}</option>`).join('')}</select>
      <select id="cxSort" aria-label="${escapeAttr(TX('ui.tx-sort'))}">${cfSortOptionsHTML(codexFilter.sort, (phylaUnlocked() ? [['phylum', ()=> TX('ui.tx-sort-phylum')]] : []).concat([['advance', ()=> TX('ui.tx-sort-advance')]]))  }</select>
      <button type="button" class="btn small" id="cxSortDir">${escapeHtml(cfDirLabel(codexFilter.dir))}</button>
      ${codexSeparateAllowed() ? `<button type="button" class="btn small ${codexGrouped() ? 'primary' : ''}" id="cxSeparate" aria-pressed="${codexGrouped()}" title="Split the Codex by where cards come from">${codexGrouped() ? '🗂️ Separated' : '🗂️ All together'}</button>` : ''}
      <select id="cxGroupBy" title="Split the Codex by where cards come from" ${adminModeEnabled && codexGrouped() ? '' : 'hidden'}>
        <option value="advance" ${(codexFilter.groupBy||'advance')==='advance'?'selected':''}>View by: Advancement</option>
        <option value="tiers" ${codexFilter.groupBy==='tiers'?'selected':''}>View by: Tiers</option>
        <option value="skirmish" ${codexFilter.groupBy==='skirmish'?'selected':''}>View by: Skirmishes</option>
        <option value="pack" ${codexFilter.groupBy==='pack'?'selected':''}>View by: Card packs</option>
        <option value="event" ${codexFilter.groupBy==='event'?'selected':''}>View by: Events</option>
        ${adminModeEnabled ? `<option value="unassigned" ${codexFilter.groupBy==='unassigned'?'selected':''}>View by: Unassigned</option>` : ''}
      </select>
      ${adminModeEnabled ? `<label class="cx-test-toggle u4-switch ${codexShowUnseen ? 'is-on' : ''}" title="Admin: also show cards this account hasn't seen yet"><input type="checkbox" role="switch" id="cxShowUnseen" ${codexShowUnseen ? 'checked' : ''}> 👁 Show unseen</label>` : ''}
      <label class="cx-test-toggle u4-switch ${codexFlatById ? 'is-on' : ''}" title="One list of every card, by card number, 40 a page (no sections)"><input type="checkbox" role="switch" id="cxFlatById" ${codexFlatById ? 'checked' : ''}> 🔢 All by ID</label>
      <select id="cxViewMode" title="Grid display density">
        <option value="album" ${codexViewMode==='album'?'selected':''}>${escapeHtml(TX('ui.codex-view-album'))}</option>
        <option value="compressed" ${codexViewMode==='compressed'?'selected':''}>View: Compressed</option>
        <option value="full" ${codexViewMode==='full'?'selected':''}>View: Full Art</option>
      </select>
      ${devModeEnabled ? `<label class="cx-test-toggle u4-switch ${codexFilter.showTest ? 'is-on' : ''}" title="Show only test cards. They are hidden from the Codex by default."><input type="checkbox" role="switch" id="cxShowTest" ${codexFilter.showTest?'checked':''}> 🧪 Test cards</label>` : ''}
    </div>
    <div class="cx-holder" id="cxKindHolder" hidden>${codexKindRowHTML()  }</div></div>
    <div class="cx-skill-active" id="cxSkillActive" hidden></div>
    <span id="codexResultCount"></span>
    <div class="${codexViewMode==='album' ? 'al-host' : 'grid-view'} ${codexViewMode==='full'?'full-art':''}" id="codexGrid"></div>
    ${(codexStatsDefs = defs, codexStatsHTML(defs))}`;
  { let t = null; document.getElementById('cxSearch').addEventListener('input', e=>{ codexFilter.q = e.target.value; clearTimeout(t); t = setTimeout(renderCodexGrid, 120); }); }
  { const sep = document.getElementById('cxSeparate'); if(sep) sep.onclick = ()=>{ codexSeparate = !codexGrouped(); try{ localStorage.setItem('bramblewood_codex_separate', codexSeparate ? '1' : '0'); }catch(e){} sep.classList.toggle('primary', codexSeparate); sep.setAttribute('aria-pressed', codexSeparate); sep.textContent = codexSeparate ? '🗂️ Separated' : '🗂️ All together'; const gb = document.getElementById('cxGroupBy'); if(gb) gb.hidden = !(adminModeEnabled && codexSeparate); renderCodexGrid(); }; }
  wireCodexIconBar(body);
  document.getElementById('cxGroupBy').addEventListener('change', e=>{ codexFilter.groupBy = e.target.value; renderCodexGrid(); });
  { const su = document.getElementById('cxShowUnseen'); if(su) su.addEventListener('change', ()=>{ codexShowUnseen = su.checked; renderCodexGrid(); }); }
  { const fb = document.getElementById('cxFlatById'); if(fb) fb.addEventListener('change', ()=>{ codexFlatById = fb.checked; try{ localStorage.setItem('bramblewood_codex_flat_v1', codexFlatById ? '1' : '0'); }catch(e){} codexPage = 0; renderCodexGrid(); }); }
  u4WireToggles(document.getElementById('codexToolbar'));
  document.getElementById('cxArch').addEventListener('change', e=>{ codexFilter.archetype = e.target.value; renderCodexGrid(); });
  document.getElementById('cxMechLine').addEventListener('change', e=>{ codexFilter.mechLine = e.target.value; renderCodexGrid(); });
  { const ph = document.getElementById('cxPhylum'); if(ph) ph.addEventListener('change', e=>{ codexFilter.phylum = e.target.value; renderCodexGrid(); }); }
  { const an = document.getElementById('cxAnimal'); if(an) an.addEventListener('change', e=>{ codexFilter.animal = e.target.value; renderCodexGrid(); }); }
  document.getElementById('cxSort').addEventListener('change', e=>{ codexFilter.sort = e.target.value; renderCodexGrid(); });
  document.getElementById('cxSortDir').addEventListener('click', (e)=>{
    codexFilter.dir = codexFilter.dir==='desc'?'asc':'desc';
    e.currentTarget.textContent = cfDirLabel(codexFilter.dir);
    renderCodexGrid();
  });
  document.getElementById('cxViewMode').addEventListener('change', e=>{
    const was = codexViewMode; codexViewMode = e.target.value; uiStickySave('codexView', {mode: codexViewMode === 'compressed' ? 'grid' : codexViewMode});
    document.getElementById('codexGrid').classList.toggle('full-art', codexViewMode==='full');
    if((was === 'album') !== (codexViewMode === 'album')) renderCodexGrid();
  });
  { const su = document.getElementById('cxSub'); if(su) su.addEventListener('change', e=>{ codexFilter.sub = e.target.value; codexFilterBadge(); renderCodexGrid(); }); }
  { const se = document.getElementById('cxSeries'); if(se) se.addEventListener('change', e=>{ codexFilter.series = e.target.value; codexFilterBadge(); renderCodexGrid(); }); }
  { const ra = document.getElementById('cxRarity'); if(ra) ra.addEventListener('change', e=>{ codexFilter.rarity = e.target.value; codexFilterBadge(); renderCodexGrid(); }); }
  wireCodexSkillFilter();
  wireCodexKindRow();
  edCodexCreateBtn(body);
  const cxShowTest = document.getElementById('cxShowTest');
  if(cxShowTest) cxShowTest.addEventListener('change', e=>{ codexFilter.showTest = e.target.checked; renderCodexGrid(); });
  renderCodexGrid();
}
function refreshCodexStats(){ const box = document.getElementById('codexStatsBox'); if(box) box.outerHTML = codexStatsHTML(codexStatsDefs || getCardDefs()); }
function codexKindCounts(ids, defs, brambles){
  const out = {creature:0, structure:0, spell:0, equipment:0, bramble: brambles | 0};
  (ids || []).forEach(id=>{ const k = codexCardKind(defs[id]); out[k] = (out[k] || 0) + 1; });
  return out;
}
function codexDrawRest(gridEl, tok, parts, groupIds, perIdle){
  const marker = gridEl.querySelector('.cx-more'); if(!marker) return;
  perIdle = Math.max(1, perIdle || 1);
  let io = null, idleId = null, waitId = null, stopped = false;
  const live = ()=> !stopped && gridEl._cxTok === tok && gridEl.isConnected && marker.isConnected;
  const ric = window.requestIdleCallback ? (f=> window.requestIdleCallback(f, {timeout: 1000})) : (f=> setTimeout(()=> f(null), 200));
  const stop = ()=>{ stopped = true; try{ if(io) io.disconnect(); }catch(e){} try{ clearTimeout(waitId); if(idleId != null) (window.cancelIdleCallback || clearTimeout)(idleId); }catch(e){} };
  gridEl._cxMore = stop;
  const drawOne = ()=>{
    if(!live()) return false;
    const p = parts.shift(); if(p){ marker.insertAdjacentHTML('beforebegin', p()); wireCodexGrid(groupIds); }
    if(!parts.length){ stop(); try{ marker.remove(); }catch(e){} return false; }
    return true;
  };
  const onIdle = deadline=>{ idleId = null; if(!live()) return;
    if(deadline && !deadline.didTimeout && deadline.timeRemaining() < 10){ idleId = ric(onIdle); return; }
    let more = drawOne(); for(let i = 1; more && i < perIdle; i++) more = drawOne();
    if(more) idleId = ric(onIdle); };
  if(typeof IntersectionObserver === 'function'){
    io = new IntersectionObserver(ents=>{
      if(!live() || !ents.some(e=> e.isIntersecting)) return;
      if(drawOne()){ io.unobserve(marker); io.observe(marker); }
    }, {rootMargin: '0px 0px ' + CODEX_AHEAD_PX + 'px 0px'});
    io.observe(marker);
  }
  waitId = setTimeout(()=>{ if(live() && idleId == null) idleId = ric(onIdle); }, 900);
}
function cardHasSkill(d, key, p){
  const e = (d && d.effects) || {}; p = p === undefined ? skillDefOf(key) : p;
  try{ return p && p.get ? p.get(e) !== undefined : (e[key] != null && e[key] !== false); }catch(_){ return false; }
}
function ui18CardMatchesPick(d, pick){
  if(pick === UI18_MYSTERY) return ui18CardHasMystery(d);
  const m = maskHiddenSkills(d); if(cardMatchesSkillPick(m, pick)) return true;
  if(!d || !d.levelSkills || m._revealGated) return false;
  const fx = Object.assign({}, m.effects || {}); let any = false;
  Object.keys(d.levelSkills).forEach(L=>{ const o = d.levelSkills[L] || {}; Object.keys(o).forEach(k=>{ if(!UI18_NOT_SKILL.has(k) && !skillHiddenNow(k) && skillValOn(o[k]) && !(k in fx)){ fx[k] = o[k]; any = true; } }); });
  return any && cardMatchesSkillPick(Object.assign({}, m, {effects: fx}), pick);
}
function codexSkillPanelHTML(){
  const list = codexSkillChoices(), on = new Set(codexSkillsChosen());
  return `<div class="cx-skill-head"><small>${escapeHtml(TX('ui.codex-skill-hint'))}</small><button type="button" class="btn small ghost" data-cxskillclear ${on.size ? '' : 'disabled'}>${escapeHtml(TX('ui.codex-skill-clear'))}</button></div>`
    + skillPickerChipsHTML(list, on);
}
function skillFamilies(){
  if(skillFamMemo) return skillFamMemo;
  const all = PASSIVE_DEFS.concat(SKILL_DEFS.filter(s=> !PASSIVE_DEFS.some(p=> p.key === s.key))), byKey = new Map(), byLabel = new Map(), fam = new Map();
  const B = typeof BramblewoodBudget !== 'undefined' ? BramblewoodBudget : {}, shotFams = [B.ARROW_FAMILY, B.BOLT_FAMILY, B.POWDER_FAMILY  ];
  all.forEach(p=>{ if(!p || !p.key) return;
    const base = /^(.+?)(Grant|When|Count|Hp|N|Who)$/.exec(p.key), lab = skillBareLabel(p.label);
    let id = base && all.some(x=> x.key === base[1]) ? base[1] : (lab && byLabel.has(lab) ? byLabel.get(lab) : p.key);
    if(byKey.has(id)) id = byKey.get(id);
    const shotFam = shotFams.find(f=> f && f.includes(p.key)); if(shotFam) id = shotFam[0];
    byKey.set(p.key, id); if(lab && !byLabel.has(lab)) byLabel.set(lab, id);
    if(!fam.has(id)) fam.set(id, []); fam.get(id).push(p.key); });
  skillFamMemo = {byKey, fam}; return skillFamMemo;
}
function skillFamilyKeys(key){ const id = skillFamilyId(key); return skillFamilies().fam.get(id) || [id]; }
function cardMatchesSkillPick(d, pick){
  if(typeof pick !== 'string' || !d) return false;
  if(pick.startsWith('agg:')) return cardInSkillAggregate(d, pick.slice(4));
  return skillFamilyKeys(pick).some(k=> cardHasSkill(d, k));
}
function skillPickName(k){ if(k === UI18_MYSTERY) return TX('ui.codex-skill-mystery'); if(String(k).startsWith('agg:')){ const a = skillAggregateOf(k.slice(4)); return a ? a.label() : k; } return codexFamilyName(skillFamilyId(k)); }
function cardLevelForSort(id){ try{ return Number(getCardLevel(id)) || 0; }catch(e){ return 0; } }
function cfSortFn(sort, dir, defs){
  defs = defs || getCardDefs(); const sgn = dir === 'asc' ? 1 : -1, memo = new Map();
  const val = id=>{ let v = memo.get(id); if(v === undefined){ v = cfSortValue(sort, id, defs[id] || {}); memo.set(id, v); } return v; };
  return (a, b)=>{ const A = defs[a], B = defs[b]; if(!A || !B) return 0;
    if(sort === 'name') return -sgn * (A.name || '').localeCompare(B.name || '') || 0;
    return sgn * (val(a) - val(b)) || ((A.cost||0) - (B.cost||0)) || (A.name || '').localeCompare(B.name || ''); };
}
function albumPageHTML(p, i, side){
  if(!p) return `<section class="al-page pg-${side} is-blank" aria-hidden="true"></section>`;
  const S = codexAlbumState, per = S.L.cols * S.L.rows, parts = p.parts || [p], cols = S.L.cols;
  let rowsUsed = 0; parts.forEach((q, k)=>{ rowsUsed += Math.ceil(q.ids.length / cols) + (k ? .5 : 0); });
  const body = parts.map((q, k)=>{
    const sec = q.sec, owned = q.all.filter(id=> (myCardCopies[id]||[]).length).length, last = k === parts.length - 1;
    const editBtn = adminModeEnabled && sec.nodeKey ? `<button type="button" class="btn small ghost cx-edit-rewards" data-map="${escapeAttr(sec.mapId)}" data-node="${escapeAttr(sec.nodeKey)}">✏️ Edit rewards</button>` : '';
    const getAll = adminModeEnabled && q.all.length ? `<button type="button" class="btn small ghost cx-get-all" data-getall="${escapeAttr(sec.key)}" title="Admin: add one copy of every card in this section to your collection">🎁 Get all</button>` : '';
    const title = sec.bare ? TX('ui.codex-album-title') : sec.label + (q.cont ? ' ' + TX('ui.codex-cont') : '');
    const rowEnd = Math.ceil(q.ids.length / cols) * cols - q.ids.length;
    const fill = !last ? rowEnd : parts.length === 1 ? per - q.ids.length : rowEnd + Math.max(0, Math.floor(S.L.rows - rowsUsed)) * cols;
    const sleeves = q.ids.map(id=> `<div class="al-sleeve">${S.tileFor(id)}</div>`).join('') + '<div class="al-slot" aria-hidden="true"></div>'.repeat(Math.max(0, fill));
    return `<header class="al-head${k ? ' al-head-next' : ''}"><span class="al-sec"${sec.tip ? ' title="' + escapeAttr(sec.tip) + '"' : ''  }>${escapeHtml(title)}</span><span class="al-count">${escapeHtml(TX('ui.codex-section-seen', {n: q.all.length, count: owned}))}</span>${editBtn}${getAll}</header>
    <div class="al-grid" style="--al-cols:${cols}; --al-sar:${codexSleeveAR[S.L.key] || .66}">${sleeves}</div>`;
  }).join('');
  return `<section class="al-page pg-${side}" aria-label="${escapeAttr(TX('ui.codex-page-of', {n: i + 1, total: S.pages.length}))}">${body}<footer class="al-foot">${i + 1}</footer></section>`;
}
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
  try{ const sl = gridEl.querySelector('.al-sleeve'); if(sl){ const q = sl.getBoundingClientRect(); if(q.width > 20 && q.height > 20){ const ar = Math.round(q.width / q.height * 1000) / 1000; if(Math.abs((codexSleeveAR[L.key] || 0) - ar) > .004){ codexSleeveAR[L.key] = ar; try{ localStorage.setItem('bramblewood_sleeve_ar_v1', JSON.stringify(codexSleeveAR)); }catch(e){} gridEl.querySelectorAll('.al-grid').forEach(g=> g.style.setProperty('--al-sar', String(ar))); } } } }catch(e){}
  };
  if(!codexSleeveAR[L.key] && gridEl.querySelector('.al-slot')) measureAR(); else (window.requestAnimationFrame || (f=> setTimeout(f, 16)))(()=>{ if(codexAlbumState === S && gridEl.isConnected) measureAR(); });
  gridEl.querySelectorAll('[data-turn]').forEach(b=> b.addEventListener('click', ()=> albumTurn(b.dataset.turn)));
  { const j = gridEl.querySelector('[data-pgjump]'); if(j) j.addEventListener('change', ()=>{ if(j.value !== '') albumGo(+j.value); }); }
  wireCodexGrid(S.groupIds);
  codexTurnFn = albumTurn;
  const ahead = pages.slice(codexPage + L.pages, codexPage + 2 * L.pages), ric = window.requestIdleCallback || (f=> setTimeout(f, 200));
  if(ahead.length) ric(()=>{ if(codexAlbumState !== S) return; ahead.forEach(p=> p.ids.forEach(id=>{ try{ S.tileFor(id); }catch(e){} })); });
}
function albumGo(page){
  const S = codexAlbumState; if(!S) return; const to = page - (page % S.L.pages); if(to === codexPage){ albumDraw(); return; }
  codexLeafTurn(S.gridEl, to > codexPage ? 1 : -1, ()=>{ codexPage = to; albumDraw(); codexKeepInView(S.gridEl); });
}
function shinyHue(id){ let h = 0; for(const ch of String(id||'')) h = (h*31 + ch.charCodeAt(0)) >>> 0; return 90 + (h % 181); }
function cardChipEl(d, opts){ const t = document.createElement('template'); t.innerHTML = cardChipHTML(d, opts); return t.content.firstElementChild; }
function poisonTagHTML(d){
  const p = (d.effects||{}).poison;
  return p ? `<span class="poison-tag" title="Venomous: its hits add Poison">☠${p}</span>` : '';
}
function pips3Zeit(m){ try{ return !(m.engine && m.engine.zeitPhase) || !!m.engine.zeitPhase(); }catch(e){ return true; } }
function skmapRows(){
  const src = Object.assign({}, CARD_DEFS_BASELINE, liveCards); Object.keys(liveDeletes || {}).forEach(id=>{ delete src[id]; });
  const seen = new Set();
  return mainConquestMaps().slice(0, 21).map((m, n)=>{
    const ids = mpEntry(m.id).cards.filter(id=> src[id]), skills = {};
    ids.forEach(id=>{ const e = src[id].effects || {}; Object.keys(e).forEach(k=>{ if(k !== 'triggers' && skillValOn(e[k])) skills[k] = (skills[k] || 0) + 1; }); });
    const isNew = new Set(Object.keys(skills).filter(k=> !seen.has(k))); Object.keys(skills).forEach(k=> seen.add(k));
    return {n, id: m.id, name: m.name, cards: ids.length, skills, isNew};
  });
}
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
function bookGo(page){
  const S = codexBookState; if(!S || !S.pages) return; const per = S.L.pages, to = page - (page % per);
  if(to === skillBookPage) return; codexLeafTurn(document.getElementById('bkBook'), to > skillBookPage ? 1 : -1, ()=>{ skillBookPage = to; bookDraw(); });
}
function mcxCurrent(S){
  const ids = S.mains.map(m=> m.id); if(ids.includes(mcxAt)) return mcxAt;
  const open = S.mains.find(m=>{ const f = mcxFights(m, S.pr); return f.done < f.n; });
  return (mcxAt = adminModeEnabled && open ? open.id : ids[ids.length - 1] || null);
}
function txnRowHTML(t){
  const when = t.at ? new Date(t.at).toLocaleString() : '';
  const icon = {created:'🆕', edited:'✏️', deleted:'🗑', restored:'♻', reverted:'↺'}[t.action] || '•';
  const cls = {created:'gold', edited:'', deleted:'exile', restored:'grace'}[t.action] || '';
  let detail = '';
  if(t.action==='edited' && t.before && t.after) detail = ' — ' + diffSummary(t.before, t.after);
  return `<div class="log-row ${cls}">${icon} <b>${t.action}</b> ${t.icon||''} ${t.cardName||t.cardId} <span style="color:var(--ink-muted); font-size:11px;">(${t.source||'Codex'} · ${when})</span>${detail}</div>`;
}
function cardUsageStatsHTML(defId){
  const s = cardUsageStats(defId);
  if(!s.available){
    if(s.reason==='signedout') return document.querySelector('.fxv-chest, .fxf-rcs') ? ''   : `<button type="button" class="btn small" id="cdSignInStatsBtn">Sign in to view stats</button>`;
    const msg = s.reason==='loading' ? 'Loading your match history…' : 'Not played in a recorded match yet.';
    return `<p class="panel-sub cd-stat-note">${msg}</p>`;
  }
  if(!s.everPlayed){
    return `<p class="panel-sub cd-stat-note">Not played in any of your last ${s.matchesTotal} recorded matches yet.</p>`;
  }
  return `<div class="cd-stat-row">
      <div class="cd-stat"><div class="cd-stat-n">${s.timesPlayed}</div><div class="cd-stat-l">Times played</div></div>
      <div class="cd-stat"><div class="cd-stat-n">${s.winRate}%</div><div class="cd-stat-l">Win rate</div></div>
      <div class="cd-stat"><div class="cd-stat-n">${s.contribution!=null?s.contribution+'%':'—'}</div><div class="cd-stat-l">Contribution</div></div>
    </div>`;
}
function loadCardStats(){ try{ const o = JSON.parse(localStorage.getItem(CARD_STATS_KEY) || 'null'); if(o && typeof o === 'object' && !Array.isArray(o)) return o; }catch(e){} return {}; }
function cardStatsTrim(r){ const a = (Array.isArray(r) ? r : []).map(x=> Math.max(0, Math.round(Number(x)) || 0)); let n = a.length; while(n && !a[n-1]) n--; return a.slice(0, n); }
function cardSocketDetailHTML(defId, d, one){
  let ok = false; try{ ok = cardHasSocket(d); }catch(e){} if(!ok) return '';
  const a = one ? [] : (myCardCopies[defId] || []).filter(c=> c && c.uid); let parts = [];
  if(one && one.gem){ const k = socketKind(one.gem); parts.push(`<span class="h1-cd-gem mk-${escapeAttr(one.gem)}">${k ? k.icon : '💎'} ${escapeHtml(socketGemName(one.gem))} <small>${escapeHtml(socketGemFx(one.gem))}</small></span>`); }
  else if(a.length){ const n = {}; let empty = 0; a.forEach(c=>{ const g = socketGemOfCopy(defId, c); if(g) n[g] = (n[g] || 0) + 1; else empty++; });
    parts = Object.keys(n).map(g=>{ const k = socketKind(g); return `<span class="h1-cd-gem mk-${escapeAttr(g)}">${k ? k.icon : '💎'} ${escapeHtml(socketGemName(g))}${a.length > 1 ? ' ×' + n[g] : ''} <small>${escapeHtml(socketGemFx(g))}</small></span>`; });
    if(empty) parts.push(`<span class="h1-cd-empty">${escapeHtml(a.length > 1 ? TX('ui.h1-detail-empty-n', {n: empty}) : TX('ui.h1-socket-empty'))}</span>`); }
  else parts.push(`<span class="h1-cd-empty">${escapeHtml(TX('ui.h1-socket-empty'))}</span>`);
  return `<div class="cd-where cd-socket"${one ? '' : ` title="${escapeAttr(TX('ui.h1-detail-how'))}"`}><span class="cd-where-k">💎 ${escapeHtml(TX('ui.h1-detail-socket'))}</span> ${parts.join(' ')}</div>`;
}
function detailBarHTML(d, st, o){
  o = o || {};
  const finishes = adminModeEnabled ? [''].concat(CI_FINISHES) : [];
  const skins = st.skins || [];
  return `<div class="ci-bar dc-bar">
      ${o.name ? `<b class="ci-name">${escapeHtml(d.name || '')}</b>` : ''}
      <div class="ci-actions">${st.slow ? ''   : `<button type="button" class="btn small ci-spinbtn" data-dc-spin><span aria-hidden="true">↻</span> <span>${escapeHtml(_t('Spin'))}</span></button><button type="button" class="btn small ci-spinbtn" data-dc-flip><span aria-hidden="true">⇋</span> <span>${escapeHtml(TX('ui.csc-flip'))}</span></button>`}${skins.length ? '<button type="button" class="btn small ci-spinbtn ci-fxbtn">▶ Attack</button>' : ''}</div>
      ${finishes.length > 1 ? `<div class="ci-finishes" role="group" aria-label="${'Finish'}">${finishes.map(f=> `<button type="button" class="ci-fin${f === st.finish ? ' is-on' : ''}" data-fin="${f}">${escapeHtml(CI_FINISH_NAMES[f] || f)}</button>`).join('')}</div>` : ''}
      ${skins.length ? `<div class="ci-finishes ci-skins" role="group" aria-label="Skin"><button type="button" class="ci-fin ci-skin${!st.skin ? ' is-on' : ''}" data-skin="">Default</button>${skins.map(k=> `<button type="button" class="ci-fin ci-skin${k.id === st.skin ? ' is-on' : ''}" data-skin="${escapeAttr(k.id)}" title="${escapeAttr(k.blurb || '')}">${escapeHtml(k.icon || '')} ${escapeHtml(k.name)}${k.owned ? '' : ' 🔒'}</button>`).join('')}</div>` : ''}
      <small class="ci-hint ci-skin-msg" aria-live="polite">${st.slow ? '' : escapeHtml(TX('ui.csc-hint'))}</small>
    </div>`;
}
function neInspectFlyIn(ov, from){
  if(reducedMotion() || !from || !from.getBoundingClientRect) return;
  const st = ov.querySelector('.ci-stage'), fr = from.getBoundingClientRect(); if(!st || !fr.width) return;
  const tr = st.getBoundingClientRect(); if(!tr.width) return;
  const s = Math.max(.12, Math.min(1, fr.width / tr.width)), dx = (fr.left + fr.width / 2) - (tr.left + tr.width / 2), dy = (fr.top + fr.height / 2) - (tr.top + tr.height / 2);
  try{ st.animate([{transform:`translate(${dx}px, ${dy}px) scale(${s})`, opacity:.85}, {transform:'none', opacity:1}], {duration:460, easing:'cubic-bezier(.2,.8,.25,1)'}); }catch(e){}
  const dt = ov.querySelector('.ci-detail'); if(dt) try{ dt.animate([{transform:'translateX(28px)', opacity:0}, {transform:'translateX(28px)', opacity:0, offset:.45}, {transform:'none', opacity:1}], {duration:620, easing:'ease-out'}); }catch(e){}
  const bar = ov.querySelector('.ci-bar'); if(bar) try{ bar.animate([{opacity:0}, {opacity:0, offset:.5}, {opacity:1}], {duration:560, easing:'ease-out'}); }catch(e){}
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
function cardFirstMapHTML(c){
  if(!c || !c.id) return '';
  const all = cardMapListsOf(c), f = all[0], m = f ? mpMapById(f.loc) : null;
  if(!m) return `<span id="ceMapChips" class="ce-map-chips"><span class="ui52-first-map is-none">🗺️ ${escapeHtml(TX('ui.ui52-first-map-none'))}</span></span>`;
  const n = f.n;
  return `<span id="ceMapChips" class="ce-map-chips"><button type="button" class="btn small ghost ui52-first-map is-first" data-ui52-map="${escapeAttr(m.id)}" title="${escapeAttr(TX('ui.ui52-first-map-tip'))}">🗺️ ${escapeHtml(TX('ui.pg-map-n', {n}))} · ${escapeHtml((m.icon ? m.icon + ' ' : '') + m.name)}${f.kind ? ' (' + escapeHtml(TX(f.kind === 'side' ? 'ui.maplist1-side' : 'ui.maplist1-special')) + ')' : ''}</button>${cardOtherMapsHTML(all.slice(1))}</span>`;
}
function triggerRowHTML(t,i,withLv){
  const showFilter = FILTERABLE_TRIGGERS.includes(t.on);
  const filterHtml = showFilter ? `<span>filtered to</span><select data-t="filterArchetype" data-i="${i}" title="Only fires when the other card involved belongs to this Type/archetype. Leave on (any) for no filter.">
    <option value="" ${!t.filterArchetype?'selected':''}>(any)</option>
    ${cardTypeNames().map(a=>`<option value="${a}" ${t.filterArchetype===a?'selected':''}>${ARCHETYPE_ICON[a]||'🌰'} ${a}</option>`).join('')}
  </select>` : '';
  const family = familyOfTriggerKey(t.on);
  const familyVal = family ? family.familyKey : t.on;
  const topOptions = topLevelTriggerOptions(t.on);
  const onFamilyHtml = `<select data-t="onFamily" data-i="${i}" title="${escapeAttr(family ? family.desc : ((TRIGGER_DEFS.find(x=>x.key===t.on)||{}).desc||''))}">${[...topOptions].sort((a,b)=>a.label.localeCompare(b.label)).map(x=>`<option value="${x.value}" title="${escapeAttr(x.desc)}" ${familyVal===x.value?'selected':''}>${x.label}</option>`).join('')}</select>`;
  const trigParamHtml = Object.entries(TRIG_PARAMS[t.on] || {}).map(([f, opts])=> `<select data-t="${f}" data-i="${i}">${opts().map(([v, l])=> `<option value="${v}" ${String(t[f] == null ? '' : t[f]) === v ? 'selected' : ''}>${escapeHtml(l)}</option>`).join('')}</select>`).join('');
  const onSubHtml = family ? `<select data-t="onSub" data-i="${i}" title="${escapeAttr((TRIGGER_DEFS.find(x=>x.key===t.on)||{}).desc||'')}">${family.subs.map(s=>`<option value="${s.key}" title="${escapeAttr((TRIGGER_DEFS.find(x=>x.key===s.key)||{}).desc||'')}" ${t.on===s.key?'selected':''}>${s.sub}</option>`).join('')}</select>` : '';
  return `<div class="trigger-block">
  <div class="trigger-row">
    <span>On</span>${onFamilyHtml}${onSubHtml}${trigParamHtml}
    ${filterHtml}
    ${!TRIGGER_ALWAYS_ON.has(t.on) ? `<label class="trig-ready" title="Tick to let this trigger fire while the card is Waiting."><input type="checkbox" data-t="whileWaiting" data-i="${i}" ${t.whileWaiting?'checked':''}> also while Waiting</label>` : ''}
    <span>Pay</span><select data-t="cost" data-i="${i}" title="A cost paid first. With nothing to pay, the trigger doesn't go off."><option value="" ${!t.cost?'selected':''}>nothing</option><option value="burnLumber" ${t.cost==='burnLumber'?'selected':''}>Burn 1 Lumber</option></select>
    <span>Do</span><select data-t="do" data-i="${i}" title="${escapeAttr(GRANT_ACTS[t.do] ? TX(whoOfAction(t) === 'self' ? 'ui.act-gain-desc' : 'ui.act-grant-desc') : (ACTION_DEFS.find(x=>x.key===t.do)||{}).desc||'')}">${[{key:'@gain', label:TX('ui.act-gain'), desc:TX('ui.act-gain-desc')}, {key:'@grant', label:TX('ui.act-grant'), desc:TX('ui.act-grant-desc')}, ...ACTION_DEFS].filter(x=> !GRANT_ACTS[x.key] && (!x.retired || x.key === t.do)  ).sort((a,b)=>a.label.localeCompare(b.label)).map(x=>`<option value="${x.key}" title="${escapeAttr(x.desc)}" ${(GRANT_ACTS[t.do] ? (whoOfAction(t) === 'self' ? '@gain' : '@grant') : t.do)===x.key?'selected':''}>${x.label}</option>`).join('')}${t.do && !ACTION_DEFS.some(x=> x.key===t.do) ? `<option value="${escapeAttr(t.do)}" selected>${escapeHtml(t.do)}</option>`   : ''}</select>
    ${GRANT_ACTS[t.do] ? `<select data-t="doWhat" data-i="${i}">${Object.keys(GRANT_ACTS).map(k=> `<option value="${k}" title="${escapeAttr((ACTION_DEFS.find(x=> x.key === k) || {}).desc || '')}" ${t.do === k ? 'selected' : ''}>${escapeHtml(TX('ui.act-what-' + GRANT_ACTS[k]))}</option>`).join('')}</select>` : ''}
    ${actionFieldsHTML(t,i)}
    ${withLv ? `<span class="sk-lv" ${t.lv != null ? '' : 'hidden'} title="This skill arrives at this level"><span class="sk-lv-t">Lv</span> <select data-tlv="${i}" aria-label="Lv">${Array.from({length:12}, (_, k)=> k).filter(L=> L >= 1 || t.lv === 0).map(L=> `<option value="${L}" ${(t.lv != null ? t.lv : edit1DefaultLv())===L?'selected':''}>${L}</option>`).join('')}</select>${t.lv != null && t.lv > 0 ? `<button type="button" class="btn small ghost sk-rm-lv" data-tlvrm="${i}" aria-label="${escapeAttr(TX('ui.edit1-rm-lv'))}" title="${escapeAttr(TX('ui.edit1-rm-lv'))}">✕</button>` : ''}</span>${t.lv != null ? '' : `<button type="button" class="btn small ghost sk-add-lv" data-tlvadd="${i}" aria-label="${escapeAttr(TX('ui.edit1-add-lv'))}" title="${escapeAttr(TX('ui.edit1-add-lv'))}">${escapeHtml(TX('ui.ux8-lvl-btn'))}</button>`}` : ''}
    <button class="btn small danger rm" data-rm="${i}" aria-label="Remove this trigger" title="Remove this trigger">✕</button>
  </div>
  <div class="trigger-preview" data-preview-i="${i}">${escapeHtml(triggerPreviewText(t))}</div>
  </div>`;
}
function liveFirstSeat(round){ return round % 2 === 0 ? 1 : 2; }
function saveMatchStats(s){ try{ localStorage.setItem('bramblewood_arena_stats', JSON.stringify(s)); }catch(e){} }
function ui27RevealAchvCards(){
  const got = [...new Set(ui27AchvCardsPending.splice(0))].filter(id=>{ try{ return !!getCardDefs()[id]; }catch(e){ return false; } });
  if(!got.length) return Promise.resolve(0);
  const rich = fxAtLeast('low') && !reducedMotion() && hasGsap();
  const shown = rich ? playRewardReveal({rewardCardIds: got}).then(full=> full ? 0 : ui27StillCardsReveal(got))   : ui27StillCardsReveal(got);
  return Promise.resolve(shown).catch(()=>{}).then(()=>{ try{ showToast(TX('toast.card-added-to-your-collection', {n: got.length, s: got.length===1?'':'s'}), 'ok'); }catch(e){} return got.length; });
}
function ui27StillCardsReveal(ids){
  return new Promise(res=>{
    const defs = getCardDefs(), ov = document.createElement('div'); ov.className = 'pass-overlay ui27-cards-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    const title = TX(ids.length === 1 ? 'ui.ui27-new-card' : 'ui.ui27-new-cards'); ov.setAttribute('aria-label', title);
    ov.innerHTML = `<div class="pass-card ui27-cards-card"><h2>${escapeHtml(title)}</h2><div class="ui27-cards-row">${ids.map(id=> cardTileHTML(defs[id], {size:'full'})).join('')}</div><div class="winloss-actions"><button type="button" class="btn primary" data-ui27-ok>${escapeHtml(TX('ui.ui27-continue'))}</button></div></div>`;
    document.body.appendChild(ov);
    const close = ()=>{ ov.remove(); document.removeEventListener('keydown', onKey, true); res(); }, onKey = e=>{ if(e.key === 'Escape' || e.key === 'Enter'){ e.preventDefault(); close(); } };
    ov.querySelector('[data-ui27-ok]').addEventListener('click', close); document.addEventListener('keydown', onKey, true);
    try{ ov.querySelector('[data-ui27-ok]').focus(); }catch(e){}
  });
}
function wireAchievementsPanel(){
  const redraw = ()=>{ const panel = document.querySelector('.achievements-panel'); if(panel) panel.outerHTML = achievementsPanelHTML(); wireAchievementsPanel(); };
  document.querySelectorAll('[data-achv-filter]').forEach(b=> b.onclick = ()=>{ achvFilter = b.dataset.achvFilter; redraw(); });
  { const t = document.getElementById('achvTierSel'), w = document.getElementById('achvRewardSel'); if(t) t.onchange = ()=>{ achvTier = t.value; redraw(); }; if(w) w.onchange = ()=>{ achvReward = w.value; redraw(); }; }
  { const all = document.getElementById('achvClaimAll'); if(all) all.onclick = ()=>{ if(all.getAttribute('aria-disabled')){ denyShake(all); try{ SoundKit.deny(); }catch(e){} showToast(TX('ui.pg-map-n', {n: ACHV_CLAIM_ALL_MAP}), 'warn'); return; } let n = 0; const sum = {}, ids = []; ACHIEVEMENT_DEFS.forEach(d=>{ if(claimAchievement(d.id)){ n++; ids.push(d.id); Object.entries(d.reward||{}).forEach(([k, v])=> sum[k] = (sum[k]||0) + v); } }); if(!n) return;
    const r = all.getBoundingClientRect(), rush = ()=>{ rewardRush(r, sum, {big:true}); showToast(TX('toast.claimed-achievements', {n}), 'ok'); }, afterStamp = ()=>{ redraw(); ui27RevealAchvCards();   };
    if(!dopa2AchvStamp(ids, rush, afterStamp)){ rush(); afterStamp(); } }; }
  document.querySelectorAll('.achv-claim-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.getAttribute('data-achv');
      if(!claimAchievement(id)) return;
      const def = ACHIEVEMENT_DEFS.find(a=> a.id===id), r = btn.getBoundingClientRect(), rush = ()=> rewardRush(r, def ? def.reward : {});
      const afterStamp = ()=>{ const panel = document.querySelector('.achievements-panel'); if(panel) panel.outerHTML = achievementsPanelHTML(); wireAchievementsPanel();
        ui27RevealAchvCards(); };
      btn.disabled = true;
      if(dopa2AchvStamp([id], rush, afterStamp)) return;
      SoundKit.achievement();
      rush(); afterStamp();
    });
  });
}
function cloudAuthBusyAdd(d){ cloudAuthBusy = Math.max(0, cloudAuthBusy + d); if(d > 0) cloudAuthBusyAt = Date.now(); cloudPendingChanged(); }
function ui12ScheduleCloudRetry(uid){
  const wait = ui12CloudRetryN < 6 ? 15000 : 60000; ui12CloudRetryN++;
  setTimeout(()=>{ if(cloudUserId === uid && !cloudSyncSettled() && cloudSessionUser && cloudSessionUser.id === uid) applySessionIdentity(cloudSessionUser).then(()=>{ if(cloudSyncSettled()) fix3AfterSignIn(true); }); }, wait);
}
async function walletBooked(ask, did){ try{ cloudPushCurrencies(); await walletIdle(); }catch(e){} const r = await ask(); if(did(r)) await walletRead(); return r; }
function cloudBlossomsColumnMissing(error){ return !!error && /blossoms/i.test(error.message || ''); }
function deckSyncRetrySoon(){ if(deckSyncRetryTimer) return; deckSyncRetryTimer = setTimeout(()=>{ deckSyncRetryTimer = null; if(isSignedIn()) deckSyncPull('retry'); }, DECK_SYNC_RETRY_MS); }
function deckSyncOnWake(){
  if(!isSignedIn() || (typeof document !== 'undefined' && document.hidden)) return;
  const t = Date.now(); if(t - deckSyncLastWake < DECK_SYNC_WAKE_MS) return; deckSyncLastWake = t;
  if(typeof cloudLook === 'function') return cloudLook();
  deckSyncPull('wake');
}
function fix3RememberAuthReturn(){ try{ const sp = fix3AuthSpot(); if(sp) sessionStorage.setItem(FIX3_AUTH_RETURN_KEY, JSON.stringify(sp)); }catch(e){} }
function authFormHTML(prefix){
  const online = isHostedOnline();
  return `<div class="auth-form" id="${prefix}AuthForm">
    <p class="auth-lede">Signing in unlocks online play and syncs your data across devices.</p>
    <div class="gsi-host" id="${prefix}GsiHost" ${online ? '' : 'hidden'}></div>
    <button type="button" class="gsi-btn" id="${prefix}GoogleBtn" ${online?'':'disabled'} title="${online?'':'Google sign-in only works on the hosted site.'}">${GOOGLE_G_SVG}<span>Sign in with Google</span></button>
    <div class="auth-or"><span>or</span></div>
    <form class="auth-email-form" id="${prefix}EmailForm" autocomplete="on" novalidate>
      <input id="${prefix}Email" type="email" placeholder="Email" autocomplete="email" aria-label="Email">
      <input id="${prefix}Password" type="password" placeholder="Password (8+ characters for new accounts)" autocomplete="current-password" aria-label="Password">
      <div class="auth-actions">
        <button type="submit" class="btn primary" id="${prefix}LoginBtn">Login</button>
        <button type="button" class="btn" id="${prefix}CreateBtn">Create account</button>
      </div>
      <div class="cloud-link-msg" id="${prefix}Msg" role="status" hidden></div>
    </form>
  </div>`;
}
function updateRatingForRaid(rating, bossStrength, won){
  const oppRating = RANK_MEAN + ((bossStrength-7)/6) * (2*RANK_SD);
  const K = 24;
  const expected = 1/(1+Math.pow(10, (oppRating-rating)/400));
  const delta = Math.round(K * ((won?1:0) - expected));
  return {newRating: rating + delta, delta};
}
function grantCurrency(kind, amount){
  walletAdopt();
  if(!CURRENCY_META[kind] || !(amount>0)) return;
  if(kind === 'kroon' && KROONI_RETIRED) return;
  myCurrencies[kind] = (myCurrencies[kind]||0) + amount; walletGranted(kind, amount);
  try{ if(typeof cheat2NoteGrant === 'function') cheat2NoteGrant(kind, amount); }catch(e){}
  saveCurrencies();
}
function econPay(src, kind, n){
  n = Number(n) || 0; if(n <= 0) return 0; const m = econMult(src, kind); if(m === 1) return Math.round(n);
  let c = {}; try{ c = JSON.parse(localStorage.getItem(ECON_CARRY_KEY) || '{}') || {}; }catch(e){}
  const v = n * m + (Number(c[kind]) || 0), out = Math.floor(v + 1e-9); c[kind] = Math.max(0, Math.min(0.999, v - out));
  try{ localStorage.setItem(ECON_CARRY_KEY, JSON.stringify(c)); }catch(e){}
  return out;
}
function buyStamina(where){
  const P = STAMINA_PLACES[where]; if(!P) return 'none';
  const k = placeStamina(where); if(k >= P.costs.length) return 'full'; if(staminaLockedBy(where)) return 'locked';
  const c = P.costs[k]; if(!staminaAffordable(c)) return 'cost';
  myCurrencies.dust -= (c.dust||0); saveCurrencies(); Object.entries(c.mats||{}).forEach(([id, n])=> spendCopies(id, n));
  try{ localStorage.setItem(P.key, String(k + 1)); }catch(e){} return 'ok';
}
function energyMarksEarned(){ return Math.min(ENERGY_UPGRADE_MAX, Math.floor(energyClears() / 20)); }
function ui2EnergyPill(){ return ['energyPillPlay', 'energyPill'].map(k=> document.getElementById(k)).find(e=> e && e.offsetParent && e.getBoundingClientRect().width > 0) || null; }
function ui2EnergyZap(fromRect, count){
  const pill = ui2EnergyPill(); if(!pill) return 0;
  const calm = reducedMotion() || !fxAtLeast('med') || !document.body.animate;
  if(calm){ ui2EnergyPulse(pill); return 0; }
  const to = pill.getBoundingClientRect(), tx = to.left + to.width * 0.35, ty = to.top + to.height / 2;
  const fx = fromRect && fromRect.width ? fromRect.left + fromRect.width / 2 : innerWidth / 2, fy = fromRect && fromRect.height ? fromRect.top + fromRect.height / 2 : innerHeight / 2;
  const n = Math.max(3, Math.min(8, count || 5)); let landed = 0;
  for(let i = 0; i < n; i++){
    const s = document.createElement('span'); s.className = 'ui2-zap'; s.textContent = '⚡'; s.setAttribute('aria-hidden', 'true');
    s.style.left = fx + 'px'; s.style.top = fy + 'px'; document.body.appendChild(s);
    const ang = (i / n) * Math.PI * 2 + Math.random() * 0.6, r = 26 + Math.random() * 22, bx = Math.cos(ang) * r, by = Math.sin(ang) * r - 10;
    const dx = tx - fx, dy = ty - fy, mx = dx * 0.5 + bx * 1.4 + (Math.random() - 0.5) * 60, my = Math.min(dy * 0.5, dy * 0.5 - 70) + by;
    const a = s.animate([
      {transform:'translate(-50%,-50%) translate(0px,0px) scale(.4) rotate(0deg)', opacity:0},
      {transform:`translate(-50%,-50%) translate(${bx}px,${by}px) scale(1.25) rotate(${(i % 2 ? 1 : -1) * 18}deg)`, opacity:1, offset:.22},
      {transform:`translate(-50%,-50%) translate(${mx}px,${my}px) scale(1) rotate(0deg)`, opacity:1, offset:.6},
      {transform:`translate(-50%,-50%) translate(${dx}px,${dy}px) scale(.45) rotate(0deg)`, opacity:.9}
    ], {duration: 820 + i * 70, delay: i * 55, easing:'cubic-bezier(.45,.05,.4,1)', fill:'forwards'});
    const end = ()=>{ s.remove(); landed++; ui2EnergyPulse(pill); if(landed === 1){ try{ SoundKit.at ? SoundKit.at(pill, ()=> SoundKit.pickup && SoundKit.pickup()) : (SoundKit.pickup && SoundKit.pickup()); }catch(e){} } };
    a.onfinish = end; a.oncancel = ()=> s.remove();
    setTimeout(()=>{ if(s.isConnected){ s.remove(); } }, 2200);
  }
  return n;
}
function clockText(ms){ const sec = Math.max(0, Math.ceil((ms||0)/1000)), h = Math.floor(sec/3600), m = Math.floor(sec%3600/60), s = sec%60; return h ? `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}` : `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`; }
function levelStatMultiplier(level){
  const L = Math.max(0, Math.min(10, level||0));
  return 1 + 0.01*L + 0.0005*L*L;
}
function getCardPrestige(defId){ return Math.max(0, Math.min(PRESTIGE_TIERS.length, myCardPrestige[defId]||0)); }
function loadPitchHeld(){ try{ return JSON.parse(localStorage.getItem(PITCH_HELD_KEY) || '[]'); }catch(e){ return []; } }
function maybeLeaderRuleLesson(haveAny){
  if(loadDialogueFlags()[LEADER_RULE_FLAG]) return; setDialogueFlag(LEADER_RULE_FLAG, true);
  DIALOGUES.lesson_leader_rule = leaderRuleScript(haveAny);
  try{ playDialogue('lesson_leader_rule', {force:true}); }catch(e){}
}
function copyIsPlain(c){ return !(c && (c.foil || c.shiny || c.skin)) && !(c && c.uid && typeof socketGemByUid === 'function' && socketGemByUid(c.uid)); }
function setCopyLevel(id, uid, L){
  copyModelSync(id); const c = copyByUid(id, uid); if(!c) return false;
  const was = copyLevel(id, c);
  c.level = Math.max(0, Math.min(LIMIT_BREAK_LEVEL, L|0)); if(c.level > 0) delete c.hatch;
  if(c.level > was) try{ queueEggChoice(id, c.uid); }catch(e){}
  if(c.free && c.free > c.level) c.free = c.level;
  syncBestLevel(id); saveCardCopies(); saveCardLevels(); try{ invalidateCardDefs(); }catch(e){} return true;
}
function copyCreditOf(c){ const cr = (c && c.cr) || {}; return {dust: Math.max(0, cr.dust|0), gold: Math.max(0, cr.gold|0)}; }
function bestCopyClass(id, d){
  const copies = myCardCopies[id] || [];
  const foil = copies.find(c=> c && c.foil && c.finish) || copies.find(c=> c && c.foil);
  return [ownsShiny(id) ? 'is-shiny' : '', copyFinishClass(d, foil)].filter(Boolean).join(' ');
}
function disenchantAllExtras(){
  const sum = disenchantSummary(); if(!sum.copies) return sum;
  sum.per.forEach(({id})=>{ const drop = new Set(disenchantableCopies(id)); myCardCopies[id] = (myCardCopies[id]||[]).filter((c, i)=> !drop.has(i)); });
  saveCardCopies(); grantCurrency('dust', sum.dust); saveCurrencies();
  return sum;
}
function cardRarityTier(d){ if(!d) return 'common'; const r = d.rarity || 'common'; if(LEVEL_COST_MULT[r] != null && r !== 'starter') return r; const as = (RARITY_DEFS.find(x=> x.key===r) || {}).as; return as || (r === 'starter' ? 'common' : 'common'); }
function feedDuplicate(id, uid){
  const d = forgeBaseDef(id); if(!d || d.token || isFactionPoolDef(d)  ) return false;
  const i = spareCopyIndex(id, uid); if(i < 0) return false;
  const target = copyByUid(id, uid); if(!target || target === myCardCopies[id][i]) return false;
  const v = duplicateValue(id);
  myCardCopies[id].splice(i, 1);
  addForgeCredit(id, v); saveCardCopies();
  noteDuplicateFed(id);
  return Object.assign({}, v, {uid: target.uid, level: copyLevel(id, target)});
}
function levelGateNeed(toLevel){ if(adminModeEnabled) return 0; const need = levelGateMap(toLevel); return need && playerMapReach() < need ? need : 0; }
function strangeMateriaSourceText(){
  const nums = Object.keys(STRANGE_MATERIA_DROPS), known = nums.filter(n=> mapIsCharted(+n)), more = known.length < nums.length;
  const many = known.length > 1 || more, list = known.length > 1 ? known.slice(0, -1).join(', ') + ' and ' + known[known.length - 1] : known.join('');
  const who = [known.length ? `the boss${known.length > 1 ? 'es' : ''} of Map${known.length > 1 ? 's' : ''} ${list}` : '', more ? 'bosses beyond the charted maps' : ''].filter(Boolean).join(', and ');
  return `Strange Materia (${who} drop${many ? '' : 's'} it on the first clear)`;
}
function forgeTierInfo(t){ return FORGE_TIERS[(t || forgeTier()) - 1]; }
function canAffordLevelUp(currentLevel, defId, uid){
  if((currentLevel||0) >= playerLevelCap(defId)) return false;
  if(levelGateNeed((currentLevel||0) + 1)) return false;
  if(forgeTierFor(defId, (currentLevel||0) + 1)) return false;
  const cost = levelUpCost(currentLevel, defId, uid);
  return myCurrencies.dust>=cost.dust && myCurrencies.gold>=cost.gold && Object.entries(cost.mats||{}).every(([id, n])=> ownedCount(id) >= n);
}
function matchLeaderId(){ const defs = getCardDefs(); return myLeaderId && canLeadDef(defs[myLeaderId]) ? myLeaderId : null; }
function grantDropCastle(id){ const s = ownedDropCastles(); if(s.has(id)){ addCastleDuplicate(id, 1); return 'spare'; } s.add(id); try{ localStorage.setItem(CASTLES_OWNED_KEY, JSON.stringify([...s])); }catch(e){} return 'new'; }
function castleLevelMats(L){ const out = {}; if(L >= CASTLE_MAX_LEVEL){ out['ember-core'] = 1 + Math.floor((L - CASTLE_MAX_LEVEL) / 2); if(L === CASTLE_LIMIT_MAX - 1) out['dragon-scale'] = 1; } return out; }
function fuseCastleDuplicates(id){
  const n = castleDupsOf(id); if(!n) return null;
  const road = castleRoadCost(id), v = {n, blossoms: Math.round(road.blossoms/8)*n, dust: Math.round(road.dust/8)*n, gold: Math.round(road.gold/8)*n};
  const d = loadJSONKey(CASTLE_DUPS_KEY); d[id] = 0; try{ localStorage.setItem(CASTLE_DUPS_KEY, JSON.stringify(d)); }catch(e){}
  const c = castleCreditOf(id); castleCreditSave(id, {blossoms: c.blossoms + v.blossoms, dust: c.dust + v.dust, gold: c.gold + v.gold});
  return v;
}
function spareDuplicatesTotal(){ if(!copyModelOn()) return 0; let n = 0; const defs = getCardDefs(); Object.keys(myCardCopies||{}).forEach(id=>{ const d = defs[id]; if(!d || d.token) return; copyModelSync(id); n += fuseAllCountFor(id, maxCopiesForRarity(d.rarity)); }); return n; }
function fuseAllPlan(){
  const defs = getCardDefs(), per = []; let copies = 0, dust = 0, gold = 0;
  if(!copyModelOn()) return {copies, dust, gold, per};
  Object.keys(myCardCopies||{}).forEach(id=>{ const d = defs[id]; if(!d || d.token) return; copyModelSync(id);
    const n = fuseAllCountFor(id, maxCopiesForRarity(d.rarity)); if(!n) return;
    const v = duplicateValue(id), to = myCardCopies[id][bestCopyIdx(id)];
    per.push({id, n, dust: v.dust*n, gold: v.gold*n, to: copyLevel(id, to), toUid: to.uid}); copies += n; dust += v.dust*n; gold += v.gold*n; });
  per.sort((a, b)=> b.n - a.n || b.dust - a.dust);
  return {copies, dust, gold, per};
}
function forgeCastlesHTML(){ return forgeReinforceHTML(); }
function renderBrambleGrid(){
  const grid = document.getElementById('brGrid'), cnt = document.getElementById('brCount'); if(!grid) return;
  const all = brambleCodexEntries(), shown = brambleFilterList(all, brambleFilter);
  if(cnt) cnt.textContent = TX('ui.ux2-br-count', {n: shown.length, total: all.length});
  grid.innerHTML = shown.length ? shown.map(brambleCardHTML).join('')
    : `<div class="ux2-br-empty"><p>${escapeHtml(TX('ui.ux2-br-empty'))}</p><button type="button" class="btn small" id="brClear">${escapeHtml(TX('ui.ux2-br-clear'))}</button></div>`;
  const cl = document.getElementById('brClear'); if(cl) cl.onclick = ()=>{ brambleFilter = {q:'', origin:'', fx:'', own:'', sort:''}; uiStickySave('brambles', brambleFilter); renderCodex(); };
  try{ wireCardTileFlourish(grid); }catch(e){}
}
function switchActiveDeck(id){
  const d = myDecks.find(x=>x.id===id);
  if(!d) return;
  activeDeckId = id; saveActiveDeckId();
  myDeckCounts = Object.assign({}, d.counts||{}); myDeckLooks = d.looks ? JSON.parse(JSON.stringify(d.looks)) : legacyDeckLooks(myDeckCounts);
  myCharacterId = d.characterId || 'castle';
  myLeaderId = deckLeaderIdOf(d);
  deckGlobalsLoading = true;
  try{ saveMyDeck(); saveMyCharacter(); saveMyLeader(); } finally { deckGlobalsLoading = false; }
}
function deckSlotsOwned(){
  let n = 0; try{ n = parseInt(localStorage.getItem(DECK_SLOTS_KEY) || '0', 10) || 0; }catch(e){}
  const have = (typeof myDecks !== 'undefined' && myDecks) ? myDecks.length : 1;
  if(n < Math.max(1, have)){ n = Math.max(1, have); try{ localStorage.setItem(DECK_SLOTS_KEY, String(n)); }catch(e){} }
  return n;
}
function deckSlotAffordable(step){ const c = step && step.cost; return !!c && (myCurrencies.dust||0) >= (c.dust||0) && (myCurrencies.gold||0) >= (c.gold||0) && Object.entries(c.mats||{}).every(([id, n])=> ownedCount(id) >= n); }
function createNewDeck(){
  const n = myDecks.length + 1;
  const d = {id: genDeckId(), name: `Deck ${n}`, characterId: 'castle', leaderId: null, counts: {}};
  myDecks.push(d); saveMyDecks();
  switchActiveDeck(d.id);
  return d;
}
function heroPointsSpent(h){ return h.alloc.atk*HERO_COSTS.atk + h.alloc.hp*HERO_COSTS.hp + h.alloc.speed*HERO_COSTS.speed; }
function heroSkillOffer(h, atLevel){
  const pool = HERO_PEOPLES[h.people].skills.filter(k=> !Object.values(h.picks).includes(k) && heroSkillDef(k));
  let seed = (h.created||1) % 100000 + atLevel*7919; const rnd = ()=> (seed = (seed*16807) % 2147483647) / 2147483647;
  const a = pool.slice(); for(let i = a.length-1; i > 0; i--){ const j = Math.floor(rnd()*(i+1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, 3);
}
function heroGainXp(n, why, src){
  if(!myHero || !(n > 0)) return;
  heroXpMigrate(myHero);
  const before = heroLevelOf(myHero).level;
  myHero.xp += n; if(src === 'materia') myHero.xpM = (Number(myHero.xpM) || 0) + n; else myHero.xpB = (Number(myHero.xpB) || 0) + n; saveHero();
  const after = heroLevelOf(myHero).level;
  if(after > before){
    try{ SoundKit.heroLevel(); }catch(e){}
    heroLevelUpPending = after;
    const pts = heroPointsFree(myHero), skill = HERO_SKILL_LEVELS.some(l=> l > before && l <= after);
    setTimeout(()=> showToast(TX('toast.reached-level-deck-hero', {name: escapeHtml(myHero.name), after, v3: pts>0 ? ` ${pts} stat point${pts===1?'':'s'} to spend` : '', v4: skill ? ' · a new skill to pick' : ''}), 'ok'), 700);
  } else if(why) showToast(TX('toast.hero-xp', {n, why}), 'ok');
}
function heroAwardBattle(m){
  if(!myHero || !m || !(myDeckCounts && myDeckCounts[HERO_ID] > 0)) return;
  let inFight = !!(m.stats && m.stats[statKeyFor('A', HERO_ID)]);
  if(!inFight){ try{ inFight = /"hero"/.test(JSON.stringify(m.players && m.players[1] || {})); }catch(e){} }
  if(!inFight) return;
  const played = !!(m.stats && m.stats[statKeyFor('A', HERO_ID)] && m.stats[statKeyFor('A', HERO_ID)].played > 0);
  const won = m.winner === 1;
  myHero.battles = (myHero.battles||0) + 1; if(won) myHero.wins = (myHero.wins||0) + 1;
  heroGainXp((won ? 30 : 10) + (won && played ? 10 : 0), won ? 'victory' : 'experience', 'battle');
}
function heroHallLevelFlourish(body){
  if(!heroLevelUpPending) return; heroLevelUpPending = 0;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const card = body.querySelector('.hero-card-big'); if(!card) return;
  card.classList.remove('is-levelling'); void card.offsetWidth; card.classList.add('is-levelling');
  setTimeout(()=> card.classList.remove('is-levelling'), 1500);
}
function cardHasSocket(d){ return socketSlotsOf(d) > 0; }
function socketSlotsOf(d){ if(!d || d.token || d.hero || d.cardType   || d.field || (d.attack == null && d.health == null)) return 0;
  return (SOCKET_RANKS.includes(socketRankOf(d)) ? 1 : 0) + socketExtraOf(d); }
function gemParts(k){ return k ? String(k).split('+').filter(x=> x) : []; }
function socketGemOfBest(id){ socketsNormalize(id); const a = myCardCopies[id] || [], i = bestCopyIdx(id); return i >= 0 ? socketGemOfCopy(id, a[i]) : null; }
function socketedCopies(id){ socketsNormalize(id); const a = myCardCopies[id] || []; return copyOrder(id).map(i=> a[i]).filter(c=> socketGemOfCopy(id, c)); }
function socketPay(cost){ if(!canAffordCost(cost)) return false; myCurrencies.dust = (myCurrencies.dust||0) - (cost.dust||0); myCurrencies.gold = (myCurrencies.gold||0) - (cost.gold||0); saveCurrencies(); return true; }
function socketCopyOf(id, uid){ const a = myCardCopies[id] || []; return uid ? a.find(x=> x && x.uid === uid) || null : (a[bestCopyIdx(id)] || null); }
function socketApply(id, uid, kind){
  if(socketApplyProblem(id, uid, kind)) return null;
  const d = getCardDefs()[id], c = socketCopyOf(id, uid), cost = socketCost(d, 'apply');
  if(!socketPay(cost)) return null;
  const st = materiaStore(); st[kind]--; saveMateria();
  (myCardSockets[id] = myCardSockets[id] || {})[c.uid] = gemParts(copySocketGem(id, c.uid)).concat(kind).join('+'); saveCardSockets(); invalidateCardDefs();
  return {id, uid: c.uid, kind, cost};
}
function canAffordCost(c){ return (myCurrencies.dust||0) >= (c.dust||0) && (myCurrencies.gold||0) >= (c.gold||0) && (myCurrencies.gems||0) >= (c.gems||0); }
function craftMateria(){
  if((myCurrencies.dust||0) < MATERIA_DUST_COST){ showToast(TX('toast.need-magic-dust-to-craft-materia', {MATERIA_DUST_COST})); return false; }
  myCurrencies.dust -= MATERIA_DUST_COST; saveCurrencies();
  const k = MATERIA_KINDS[Math.floor(Math.random()*MATERIA_KINDS.length)];
  const st = materiaStore(); st[k.id] = (st[k.id]||0) + 1; saveMateria();
  if(myHero) heroGainXp(MATERIA_HERO_XP, `crafted ${k.icon} ${k.name} Materia`, 'materia');
  try{ SoundKit.materiaForm(); }catch(e){}
  try{ materiaBurstVfx(k); }catch(e){}
  return k;
}
function deckShowcaseHTML(d, opts){
  opts = opts || {};
  const defs = getCardDefs();
  const castle = CHARACTER_DEFS[d.characterId] || CHARACTER_DEFS.castle;
  const leader = d.leaderId && defs[d.leaderId];
  const sig = deckSignature(d);
  const total = deckTotal(d.counts||{});
  const castleTile = matchCastleTileHTML(castle, castle ? castle.health : 30, castle ? castle.health : 30, 'preview', '');
  const leaderTile = leader ? cardTileHTML(leader, {inPlay:true, size:'full'  }) : `<div class="ds-empty-leader">👑<small>No leader yet</small></div>`;
  return `<div class="deck-showcase ${opts.compact?'is-compact':''}">
    <div class="ds-pair">
      <figure class="ds-slot"><div class="ds-tile">${castleTile}</div><figcaption>🏰 ${escapeHtml(castle ? castle.name : 'Bramble')}</figcaption></figure>
      <figure class="ds-slot"><div class="ds-tile">${leaderTile}</div><figcaption>👑 ${leader ? escapeHtml(leader.name) : 'Leader'}</figcaption></figure>
    </div>
    <div class="ds-info">
      <div class="ds-arch">${sig.archetypes.length ? sig.archetypes.map(a=> `<span class="ds-arch-chip">${escapeHtml(a)}</span>`).join('') : '<span class="ds-arch-chip is-mixed">Mixed</span>'}</div>
      <div class="ds-stats">
        <span title="Average attack"><b>${sig.avgAtk}</b><small>⚔ avg atk</small></span>
        <span title="Average health"><b>${sig.avgHp}</b><small>❤ avg hp</small></span>
        <span title="Average cost (Lumber)"><b>${sig.avgCost}</b><small>🪵 avg cost</small></span>
      </div>
      <div class="ds-meta">${total===DECK_SIZE ? '' : `<span class="short" title="A deck needs exactly ${DECK_SIZE} cards to play">🃏 ${total}/${DECK_SIZE}</span>`}<span title="Battle rating: how strong this deck plays overall">⚔ ${mainDeckLevel(d.counts||{}, d.leaderId)}</span>${(()=>{ const t = Object.entries(d.counts||{}).reduce((a, [id, n])=>{ const c = defs[id]; if(c && n > 0){ a.atk += (c.attack||0) * n; a.hp += (c.health||0) * n; } return a; }, {atk:0, hp:0}); return `<span title="Total Attack of the cards in this deck">🗡️ ${t.atk}</span><span title="Total Health of the cards in this deck">❤️ ${t.hp}</span>`; })()}</div>
    </div>
  </div>`;
}
function enemyDeckLevel(node){
  if(!node || !node.deck) return 0;
  const defs = getCardDefs(); let road = 0;
  try{ road = roadEnemyLevel(edRealNode(node)); }catch(e){}
  const lv = id=>{ const set = node.cardLevels && node.cardLevels[id]; const b = cardBaseLevel(CARD_DEFS_BASELINE[id] || defs[id]); return set != null && set !== '' ? Number(set) : Math.max(b, road || b); };
  const n = Object.values(node.deck).reduce((a, b)=> a + (b||0), 0) || 1;
  const leaders = skirmishLeadersOf(node);
  const cap = node.levelCap || 11;
  const body = deckLevelFrom(node.deck, lv, [], cap) * (DECK_SIZE / n), lead = deckLevelFrom({}, lv, leaders, cap);
  return Math.round(body + lead);
}
function b64EncodeUnicode(str){ return btoa(unescape(encodeURIComponent(str))); }
function b64DecodeUnicode(str){ return decodeURIComponent(escape(atob(str))); }
function saveGauntletStreak(n){ try{ localStorage.setItem(GAUNTLET_STREAK_KEY, String(n)); }catch(e){} }
function saveGauntletBest(n){ try{ localStorage.setItem(GAUNTLET_BEST_KEY, String(n)); }catch(e){} }
function loadDungeonRun(){
  try{
    const raw = localStorage.getItem(DUNGEON_RUN_KEY);
    if(!raw) return null;
    const parsed = JSON.parse(raw);
    if(!parsed || typeof parsed.deckCounts!=='object' || !(parsed.stage>=1)) return null;
    return parsed;
  }catch(e){ return null; }
}
function cleanupLiveMatch(){
  if(liveMatchSub){ try{ sbClient.removeChannel(liveMatchSub); }catch(e){} liveMatchSub = null; }
}
function liveDisputeWatch(m){ setTimeout(()=> liveDisputeCheck(m), LIVE_DISPUTE_POLL_MS); }
function saveAsyncGhosts(list){ try{ localStorage.setItem(ASYNC_GHOSTS_KEY, JSON.stringify(list)); }catch(e){} }
function myGhostOwnerId(){ return cloudUserId || 'local-player'; }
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
function livePushRaidAttempt(a, onDone){
  if(!liveCanWrite()){ onDone && onDone(false); return; }
  sbClient.from('raid_week_attempts').insert({boss_id: a.bossId, cycle: a.cycle, owner_id: cloudUserId, display_name: a.name, avatar: a.avatar, deck: publicDeck(a.deck), damage: Math.max(0, Math.min(10000, a.damage|0)), won: !!a.won})
    .then(({error})=>{ if(liveTableMissing(error)) LiveData.available = false; onDone && onDone(!error); }, ()=> onDone && onDone(false));
}
function sf1ProgressDelta(k, snap){
  const set = {}; Object.keys(snap).forEach(n=>{ if(sf1Print(snap[n]) !== k[n]) set[n] = snap[n]; });
  return {set, unset: PROGRESS_KEYS.filter(n=> k[n] && !(n in snap))};
}
function questsJoin(a, b){
  let A = null, B = null; try{ A = JSON.parse(a); B = JSON.parse(b); }catch(e){} if(!A || !B || typeof A !== 'object' || typeof B !== 'object') return a;
  const o = Object.assign({}, B, A), both = (x, y)=> Array.from(new Set([].concat(x || [], y || []))), later = (x, y)=> String(x || '') > String(y || ''), take = l=> l.forEach(k=>{ o[k] = B[k]; });
  if(later(B.week, A.week)) take(['week', 'weekly', 'claimedWeekly']);
  else if(A.week && A.week === B.week){ o.claimedWeekly = both(A.claimedWeekly, B.claimedWeekly); o.weekly = Object.assign({}, A.weekly); Object.entries(B.weekly || {}).forEach(([k, v])=>{ if(!(o.weekly[k] >= v)) o.weekly[k] = v; }); }
  if(later(B.day, A.day)) take(['day', 'daily', 'claimedDaily', 'dailyList', 'swapUsed']);
  else if(A.day && A.day === B.day){ const n = (q, x)=> (q.daily || {})[x.counter] || 0, done = (q, x)=> Math.max(0, Math.min(x.goal, n(q, x) - (x.base || 0))), at = (x, p)=> Object.assign({}, x, {base: n(A, x) - p}), L = (A.dailyList || []).slice();
    (B.dailyList || []).forEach(y=>{ const i = L.findIndex(x=> x.slot === y.slot), x = L[i];
      if(!x) L.push(at(y, done(B, y))); else if(x.id === y.id) L[i] = at(x, Math.max(done(A, x), done(B, y))); else if(!(A.claimedDaily || []).includes(x.id) && ((B.claimedDaily || []).includes(y.id) || (B.swapUsed && !A.swapUsed))) L[i] = at(y, done(B, y)); });
    o.dailyList = L; o.claimedDaily = both(A.claimedDaily, B.claimedDaily); o.swapUsed = !!(A.swapUsed || B.swapUsed); }
  return JSON.stringify(o);
}
function dialogueSpeedMul(){ return DIALOGUE_SPEEDS[dialogueSpeed()] || 1; }
function dialogueMaxLines(){ return window.innerWidth < 700 ? 1 : 2; }
function expandDialogueDock(){ if(!dialogueDockCollapsed) return; dialogueDock(); const dock = document.getElementById('dialogueDock'); if(dock && dock._setCollapsed) dock._setCollapsed(false); else dialogueDockCollapsed = false; }
function performDialogueAct(act){
  if(!act || (typeof matchState !== 'undefined' && matchState && !matchState.over)) return;
  try{ fxHook('dialogueAct', act); }catch(e){}
  const [k, v] = String(act).split(':');
  try{
    if(k === 'tab') switchTab(v);
    else if(k === 'sub'){ playSubTab = v; switchTab('play'); }
    else if(k === 'quests'){ if(noticeBoardUnlocked()) openQuestsModal(v || undefined); else { try{ SoundKit.dullTap(); }catch(e){} showToast(TX('ui.map-locked-for-now'), 'warn'); } }
    else if(k === 'tavern') openTavern();
    else if(k === 'forge'){ codexSubTab = 'forge'; switchTab('codex'); }
    else if(k === 'codex'){ codexSubTab = v || 'browse'; switchTab('codex'); }
    else if(k === 'map'){
      const tm = CONQUEST_MAPS.find(m=> m.id === v); if(!tm) return;
      if(!isMapUnlocked(tm, loadConquestProgress()) && !adminModeEnabled){ showToast('🔒 ' + mapLockReason(tm), 'warn'); return; }
      playSubTab = 'conquest'; conquestSelectedMap = v; conquestSelectedNodeKey = null; switchTab('play'); }
    else if(k === 'spot'){ const sp = FEATURE_SPOTS.find(x=> x.key === v); if(sp && featureUnlocked(sp.key)) sp.go(); }
  }catch(e){}
}
function dlgTipPlace(on){ const d = document.getElementById('dialogueDock'); if(!d) return; d.classList.toggle('is-tip', on); if(on){ d.style.removeProperty('top'); d.style.removeProperty('bottom'); } document.body.classList.toggle('dlg-tip', on);
  if(on && !d._ro){ d._ro = new ResizeObserver(()=> document.body.style.setProperty('--dlg-tip-h', Math.ceil(d.getBoundingClientRect().bottom) + 'px')); d._ro.observe(d); } }
function setStoryScenesMode(v){ try{ localStorage.setItem(STORY_SCENES_KEY, STORY_SCENES_MODES.includes(v) ? v : 'full'); }catch(e){} }
function storyBanterHere(mapId, node){ const m = CONQUEST_MAPS.find(x=> x.id === mapId), e = m && mapEnderNodeOf(mapId); return !!e && e.key === node.key && !storyTwoHere(mapId) && !S1L.some(r=> r[2] === 'end' && s1lAt(r, m)); }
function mapIsCharted(n){ try{ const m = mainConquestMaps()[n]; return !!(m && !m.reserved && m.nodes && m.nodes.length); }catch(e){ return false; } }
function waySpriteHTML(key, fallback){ const u = wayArtUrl(key);
  return u ? `<img class="way-sprite" src="${u}" alt="" loading="lazy" decoding="async" data-fb="${escapeAttr(fallback || '')}" onerror="this.replaceWith(document.createTextNode(this.dataset.fb))">` : fallback; }
function mapOnlyZoom(lay, from, to, ox, oy, ms, ease, hold){
  const list = lay.querySelector(':scope > .conquest-maps'), N = 18, ks = [], lk = [];
  const lo = list ? {x: list.offsetLeft, y: list.offsetTop} : null;
  for(let k = 0; k <= N; k++){ const t = k / N, sc = from + (to - from) * ease(t);
    ks.push({transform:`scale(${sc})`, transformOrigin:`${ox}px ${oy}px`, offset:t});
    if(list) lk.push({transform:`scale(${1/sc})`, transformOrigin:`${ox - lo.x}px ${oy - lo.y}px`, offset:t}); }
  const o = {duration:ms, easing:'linear', fill: hold ? 'forwards' : 'none'};
  const a = lay.animate(ks, o);
  if(list){ list.style.zIndex = '3'; if(Math.min(from, to) < 1) lay.style.overflow = 'visible'; const b = list.animate(lk, o); const done = ()=>{ list.style.zIndex = ''; lay.style.overflow = ''; };
    a.addEventListener('finish', ()=> setTimeout(()=>{ try{ b.cancel(); }catch(e){} done(); }, 0)); a.addEventListener('cancel', ()=>{ try{ b.cancel(); }catch(e){} done(); }); }
  return a;
}
function leaveSubMap(sm, body){
  const mainEl = document.getElementById('conquestMain');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = ()=>{ conquestSelectedMap = (sm.entry && sm.entry.host) || sm.parent; conquestSelectedNodeKey = null; conquestSubZoom = reduce ? null : 'out'; renderConquestSubTab(body); };
  if(!mainEl || reduce || !mainEl.animate) return go();
  const a = mainEl.animate([{transform:'none', opacity:1}, {transform:'scale(.6)', opacity:0}], {duration:220, easing:'ease-in', fill:'forwards'});
  a.onfinish = go;
}
function curioArt(c){ const f = loadDialogueFlags(); return c.paint && c.paint[f['cur:' + c.key]] || f['seen:' + c.dialogue] && c.then || c.key; }
function wandererState(){ const day = localDayKey(); try{ const w = JSON.parse(localStorage.getItem(WANDERER_KEY)||'{}'); return w && w.day === day ? w : {day}; }catch(e){ return {day}; } }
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
function shieldRuleMult(kind){ const k = kind || 'skirmish'; return SHIELD_RULE_MULT[k] != null ? SHIELD_RULE_MULT[k] : (SHIELD_RULE_MULT[baseKind(k)] != null ? SHIELD_RULE_MULT[baseKind(k)] : 1); }
function armourLayersOf(node, total){
  const raw = Array.isArray(node && node.armourLayers) ? node.armourLayers.map(n=> Math.max(0, Math.round(Number(n)||0))) : null;
  if(raw && raw.length){ const out = []; for(const n of raw.slice(0, ARMOUR_LAYER_MAX)){ if(!(n > 0)) break; out.push(n); } return out; }
  return total > 0 ? [total] : [];
}
function castleLineText(node){ const sc = skirmishCastle(node); return `🏰 ${sc.hp} HP${sc.shield ? ` · 🔷 ${sc.shield} ${_t('Armour')}` : ''}`; }
function castleLineHTML(node, adminEdit){ const sc = skirmishCastle(node), L = sc.layers || [], k = L.length - 1;
  const gem = k >= 0 ? `<b class="cl-num">${L[k]}</b><i class="armour-gem" style="--g1:${ARMOUR_LAYER_COLOURS[k][0]}; --g2:${ARMOUR_LAYER_COLOURS[k][1]}" title="${escapeAttr(k > 0 ? `Armour layer ${k+1} (${sc.shield} in all)` : 'Armour')}" aria-label="Armour"></i>` : '';
  if(adminEdit) return `<button type="button" class="castle-line is-admin-edit" data-bramble-edit="1" title="Admin: edit this bramble's Health and effect" aria-label="Edit this bramble"><b class="cl-num">${sc.hp}</b><span class="cl-heart" aria-hidden="true">❤️</span>${gem}<span class="cl-pencil" aria-hidden="true">✏️</span></button>`;
  return `<span class="castle-line"><b class="cl-num">${sc.hp}</b><span class="cl-heart" title="Bramble Health" aria-label="Health">❤️</span>${gem}</span>`; }
function eruptionGeyserVfx(el, water){
  if(!el || reducedMotion() || !fxAtLeast('low')) return;
  const r = el.getBoundingClientRect(), g = document.createElement('div');
  g.className = 'lava-geyser' + (water ? ' is-water' : ''); g.setAttribute('aria-hidden', 'true');
  g.style.left = (r.left + r.width / 2) + 'px'; g.style.top = (r.bottom - 6) + 'px'; g.style.setProperty('--h', Math.round(r.height * 1.25) + 'px');
  g.innerHTML = '<i class="lg-col"></i>' + Array.from({length: 12}, (_, k)=> `<b style="--x:${Math.round((Math.random() - .5) * r.width * 1.2)}px; --y:${-Math.round(r.height * (.6 + Math.random() * .8))}px; --d:${(k * (water ? 0.02 : 0.04)).toFixed(2)}s"></b>`).join('');
  document.body.appendChild(g); setTimeout(()=> g.remove(), water ? 750 : 1300);
  if(water) return;
  const bf = document.getElementById('battlefieldEl'); if(bf){ bf.classList.remove('erupt-flash'); void bf.offsetWidth; bf.classList.add('erupt-flash'); setTimeout(()=> bf.classList.remove('erupt-flash'), 800); }
}
function volcanoEruptionHit(r){ const n = Number(r && r.eruption); return n > 0 ? Math.min(3, n) : 2; }
function fieldKindDefsOf(...counts){ const d = getCardDefs(); return [...new Set(counts.flatMap(c=> Object.keys(c || {})))].map(id=> d[id]).filter(Boolean); }
function revealGateTip(ra){ try{ if(!ra) return '';
  if(ra.mapNum != null) return Number(ra.mapNum) > 20 ? TX('ui.rel2-gate-later') : TX('ui.reveal-gate-mapnum', {n: Number(ra.mapNum)});
  if(ra.map){ const n = mapNumberOf(ra.map); return n != null && n > 20 ? TX('ui.rel2-gate-later') : TX('ui.reveal-gate-map', {n: n != null ? n : ra.map}); } }catch(e){} return ''; }
function skirmishFieldHTML(mapId, node){
  if(!node || node.virtual) return ''; let r = null; try{ r = fightRules(mapId, node); }catch(e){ return ''; }
  let fkDefs = null; try{ fkDefs = fieldKindDefsOf(node.deck, myDeckCounts); }catch(e){}
  const rows = fieldConditionRows(r, fkDefs); rows.forEach(row=>{ if(row.selfish) boonRowWithCount(row, boonCountOf(node.deck, row.selfish)); });
  const chal = node.challenge ? `<li class="cnp-fpill is-challenge" tabindex="0" aria-expanded="false"><span>${escapeHtml(TX('ui.df3-challenge'))}</span><span class="sr-only">: ${escapeHtml(TX('ui.df3-challenge-tip'))}</span><span class="tp-tip" role="tooltip">${pillTipHTML(TX('ui.df3-challenge'), [TX('ui.df3-challenge-tip')])}</span></li>` : '';
  if(!rows.length && !chal) return '';
  return `<ul class="cnp-field cnp-field-pills" role="note" aria-label="Field">${chal}${rows.map(row=>{ const hid = fieldRowHidden(row.key), st = hid ? 'unknown' : fieldRowState(row.key);
    const tip = hid ? TX('ui.uxh-field-q')   : (row.tip ? row.tip + ' ' : '') + (row.text || '');
    return `<li class="cnp-fpill ${hid ? 'is-unknown' : ''} ${st === 'new' ? 'is-new' : ''}${row.selfish ? ' is-selfish' : ''}" tabindex="0" aria-expanded="false"><span>${row.icon} ${escapeHtml(row.name)}</span>${hid ? '<b class="fcr-q" aria-hidden="true">?</b>' : ''}${res3FieldNewHTML(row.key)}<span class="sr-only">: ${escapeHtml(tip)}</span><span class="tp-tip" role="tooltip">${pillTipHTML(row.name, [tip])}</span></li>`; }).join('')}</ul>`;
}
function refPreparedSight(mapId, node, no, deck){
  let r = null; try{ r = fightRules(mapId, node); }catch(e){} if(!r || r.dark !== 'absolute') return null;
  const defs = referenceBaseDefs(), first = id=> { const f = cardFirstMapList(defs[id]); return f ? f.n : Infinity; };
  const add = REF_PREPARED_SIGHT.cards.filter(id=> defs[id] && !deck[id] && first(id) <= no).slice(0, REF_PREPARED_SIGHT.max); if(!add.length) return null;
  const out = Object.assign({}, deck), score = id=> skirmishCardScore(defs[id] || {});
  add.forEach(id=>{ const low = Object.keys(out).filter(x=> !add.includes(x)).sort((a, b)=> score(a) - score(b) || (a < b ? -1 : 1))[0]; if(!low) return; if(!--out[low]) delete out[low]; out[id] = 1; });
  return {deck: out, add};
}
function refSetIds(){ const sets = REF_DECK_SETS || {}, multi = Object.keys(sets).filter(id=> sets[id].perMap), one = Object.keys(sets).filter(id=> !sets[id].perMap);
  return [].concat(...multi.map(id=> [id].concat(Array.from({length: sets[id].n || 0}, (_, i)=> id + '-' + (i + 1))))).concat(['map'], one); }
function refMultiOf(setId){ const sets = REF_DECK_SETS || {}; if(sets[setId] && sets[setId].perMap) return {set: sets[setId], id: setId, pick: null};
  const m = /^(.+)-(\d+)$/.exec(String(setId || '')); if(m && sets[m[1]] && sets[m[1]].perMap && +m[2] >= 1 && +m[2] <= (sets[m[1]].n || 0)) return {set: sets[m[1]], id: m[1], pick: +m[2]}; return null; }
function refDeckName(name){ if(!name || !name.lead) return '';
  let lead = name.lead; try{ const d = getCardDefs()[name.lead]; if(d && d.name) lead = d.name; }catch(e){}
  const word = typeof TX === 'function' ? TX('ui.bal13-tactic-' + name.tactic) : name.tactic, roman = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'][(name.n || 1) - 1] || '';
  return (typeof TX === 'function' ? TX('ui.bal13-deck-name', {lead, tactic: word}) : lead + ' ' + word) + roman; }
function refSetCopyLevels(set, mapNo, base){
  base = base || referenceBaseDefs();
  const copies = []; Object.keys(set.counts || {}).forEach(id=>{ for(let i = 0; i < (set.counts[id] | 0); i++) copies.push({id, bump: 0}); });
  const sc = set.schedule || {}, from = sc.fromMap != null ? sc.fromMap : 1, per = sc.perMap != null ? sc.perMap : 5, n = Math.max(0, Math.floor(Number(mapNo) || 0));
  const capOf = id=>{ const b = base[id]; if(!b) return 0; return Math.max(0, (isBaseLevelCapped(b) ? BASE_CARD_LEVEL_CAP : cardMaxLevel(b)) - cardBaseLevel(b)); };
  for(let m = from; m <= n; m++){
    const rnd = seededRng(hashStr(String(sc.seed || set.id) + ':map' + m)), open = copies.map((c, i)=> i).filter(i=> copies[i].bump < capOf(copies[i].id));
    let k = 0; for(; k < per && open.length; k++){ const j = Math.floor(rnd() * open.length); copies[open[j]].bump++; open.splice(j, 1); }
    for(; k < per; k++){ const room = copies.map((c, i)=> i).filter(i=> copies[i].bump < capOf(copies[i].id)); if(!room.length) break; copies[room[Math.floor(rnd() * room.length)]].bump++; }
  }
  return copies;
}
function applyArtReview(card, rejected, reason, at){
  if(!card) return card;
  if(rejected) card.artReview = {status:'rejected', reason: String(reason || '').trim().slice(0, 300), at: at || new Date().toISOString(), art: artSig(card.art)};
  else delete card.artReview;
  return card;
}
function artReviewDetailHTML(d){
  const r = artReviewOf(d);
  return `<div class="cd-where ed-art-review"><span class="cd-where-k">${escapeHtml(TX('ui.ed-art-review'))}</span>${r ? `<span class="ed-art-reason">🚫 ${escapeHtml(TX('ui.ed-art-rejected'))}: ${escapeHtml(r.reason || '-')}</span>` : ''}
    <button type="button" class="btn small ghost" id="edArtReject">🚫 ${escapeHtml(r ? TX('ui.ed-art-change') : TX('ui.ed-art-reject-btn'))}</button>${r ? `<button type="button" class="btn small ghost" id="edArtClear">${escapeHtml(TX('ui.ed-art-clear-btn'))}</button>` : ''}</div>`;
}
function matchRewardSettled(m){ return !m || !m.resultDecided || !!m.rewardRecorded; }
function matchResultPending(m){ return !!(m && m.resultDecided && !matchRewardSettled(m) && !(m.resultDecidedAt && Date.now() - m.resultDecidedAt > 15000)); }
function persistMapPools(){ try{ localStorage.setItem(MAP_POOLS_KEY, JSON.stringify(mapPoolEdits)); }catch(e){} }
function res3RankEmblemFlight(node, rank){
  if(!rank) return Promise.resolve();
  let r = null; try{ r = node && node.getBoundingClientRect(); }catch(e){}
  if(!ui23Rect(r) || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return Promise.resolve();
  const size = 58, x = r.left + r.width / 2 - size / 2, y = r.top + r.height / 2 - size / 2, top = /^S/.test(rank), a = rank === 'A';
  const o = document.createElement('div'); o.className = 'res3-rank-fly' + (top ? ' ui23-rank-shine' : ''); o.setAttribute('aria-hidden', 'true');
  o.innerHTML = `<span class="rank-hex rank-${escapeAttr(rank)}"><i></i><b>${escapeHtml(rank)}</b></span>`; o.style.transform = `translate(${x}px, ${y}px)`; document.body.appendChild(o);
  try{ if(top) SoundKit.rareRise && SoundKit.rareRise(); else SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){}
  const T = (dy, sc)=> `translate(${x}px, ${y + dy}px) scale(${sc})`;
  const frames = reducedMotion() ? [{opacity:0}, {opacity:1, offset:.2}, {opacity:1, offset:.7}, {opacity:0}]
    : a ? [{opacity:0, transform:T(0, .4)}, {opacity:1, transform:T(-46, 1.15), offset:.16, easing:'ease-out'}, {transform:T(-34, 1), offset:.26, easing:'ease-in'}, {transform:T(-46, 1.06), offset:.36, easing:'ease-out'}, {transform:T(-38, 1), offset:.46}, {opacity:1, transform:T(-40, 1), offset:.84}, {opacity:0, transform:T(-56, .9)}]
    : top ? [{opacity:0, transform:T(0, .4)}, {opacity:1, transform:T(-48, 1.2), offset:.14, easing:'ease-out'}, {opacity:1, transform:T(-44, 1.08), offset:.3}, {opacity:1, transform:T(-50, 1.08), offset:.72}, {opacity:0, transform:T(-70, 1)}]
    : [{opacity:0, transform:T(0, .4)}, {opacity:1, transform:T(-40, 1.1), offset:.22, easing:'ease-out'}, {opacity:1, transform:T(-44, 1), offset:.6}, {opacity:0, transform:T(-60, .9)}];
  const ms = reducedMotion() ? 900 : a ? 2600 : top ? 3200 : 1500;
  return new Promise(res=>{ const fin = ()=>{ o.remove(); res(); };
    if(!o.animate){ setTimeout(fin, ms); return; } const an = o.animate(frames, {duration: ms, fill: 'forwards'}); an.onfinish = fin; an.oncancel = fin; });
}
function pl2QueueMapMoment(mapId, key, rank){ if(!mapId || !key) return; const l = pl2LoadMoments().filter(x=> !(x.map === mapId && x.key === key)); l.push({map: mapId, key, rank: rank || null, at: Date.now()}); pl2SaveMoments(l); }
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
function dopa2AchvStamp(ids, rush, done){
  if(!dopa2On('achvStamp')) return false;
  const level = dopaFxLevel(), sr = ids.map(id=> (ACHIEVEMENT_DEFS.find(d=> d.id === id) || {}).title || id).join(', ');
  return dopaQueue('claim', ()=>{ const rows = ids.map(id=>{ const t = document.querySelector(`.achv-tile[data-achv-tile="${CSS.escape(id)}"]`), d = ACHIEVEMENT_DEFS.find(a=> a.id === id);
      return t && d ? {el: t.querySelector('.achv-medal'), tile: t, icon: d.icon, tier: d.tier || 1} : null; }).filter(Boolean);
    return FX.V.achvStamp(rows, {level, sr, onImpact: rush, onDone: done}); });
}
function questDoneDrop(n){
  if(!(n > 0)) return;
  questDonePending += n; clearTimeout(questDoneTimer);
  const go = ()=>{ const k = questDonePending; questDonePending = 0; try{ const F = window.FX && window.FX.F; if(!F || !F.errandOffer || reducedMotion() || fxLevel() === 'none') return;
    const b = (currentTab === 'home' && document.getElementById('homeChipClaim')) || document.querySelector('.topbar-wrap'), on = b && b.offsetParent;
    F.errandOffer(on ? b : null, {text: k > 1 ? `${k} quests done!` : 'Quest done!'}); try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(e){} }catch(e){} };
  questDoneTimer = setTimeout(go, (typeof matchState !== 'undefined' && matchState) ? 2200 : 300);
}
function kitDropChance(energy){ return Math.max(0, Math.min(1, Math.round(KIT_DROP_PER_ENERGY * (Number(energy) || 0) * 10000) / 10000)); }
function syncDailyNotices(q){
  q.dailyList = Array.isArray(q.dailyList) ? q.dailyList : [];
  const hour = new Date().getHours();
  DAILY_QUEST_SLOTS.forEach((h, slot)=>{
    if(hour < h || q.dailyList.some(x=> x.slot === slot)) return;
    let qd = rollDailyQuest(q.day, slot, 0);
    for(let k = 1; k < 6 && q.dailyList.some(x=> x.counter === qd.counter && x.goal === qd.goal); k++) qd = rollDailyQuest(q.day, slot, 100 + k);
    qd.base = (q.daily||{})[qd.counter]||0; q.dailyList.push(qd);
  });
  return q;
}
function claimableQuestCount(){
  const q = loadQuestState(); let n = 0;
  q.dailyList.forEach(x=>{ if(!q.claimedDaily.includes(x.id) && dailyNoticeProgress(q, x) >= x.goal) n++; });
  visibleQuestTiers('weekly', q).forEach(t=> t.quests.forEach(x=>{ if(!q.claimedWeekly.includes(x.id) && (q.weekly[x.counter]||0) >= x.goal) n++; }));
  return n + claimableErrandCount();
}
function rewardRushTally(){
  if(_rrTally && _rrTally.isConnected) return _rrTally;
  _rrTally = document.createElement('div'); _rrTally.className = 'rr-tally'; _rrTally.setAttribute('aria-hidden', 'true');
  document.body.appendChild(_rrTally); requestAnimationFrame(()=> _rrTally && _rrTally.classList.add('is-in'));
  return _rrTally;
}
function loadErrands(){
  let e = null; try{ e = JSON.parse(localStorage.getItem(ERRANDS_KEY)||'null'); }catch(_){}
  e = e && typeof e === 'object' ? e : {};
  e.active = Array.isArray(e.active) ? e.active : []; e.offers = Array.isArray(e.offers) ? e.offers : []; e.done = e.done|0;
  const today = (typeof localDayKey === 'function') ? localDayKey() : new Date().toDateString();
  if(e.offerDay !== today){ e.offers = []; e.offerDay = today; }
  return e;
}
function errandsOpen(){ return featureUnlocked('questboard') || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function errandProgress(x){ const st = loadLifetimeStats(); return Math.max(0, Math.min(x.goal, (st[x.counter]||0) - (x.base||0))); }
function pickErrandTemplate(e){ const busy = new Set(e.active.map(x=> x.tid).concat(e.offers.map(x=> x.tid))); const pool = ERRAND_TEMPLATES.filter(t=> !busy.has(t.id)); return pool.length ? pool[Math.floor(Math.random()*pool.length)] : null; }
function errandScript(t){
  DIALOGUES['errand:' + t.id] = {lines:[
    {who:t.who, text:t.ask, options:[{label:'I’ll do it.', goto:'yes'}, {label:'Not now.', goto:'no'}], silent:'no'},
    {label:'yes', who:t.who, text:'Thank you! I’ll pin it on the Notices so you don’t forget.', goto:'__end'},
    {label:'no', who:t.who, text:'I’ll leave a note on the Quest Board, in case you change your mind.'},
  ]};
}
function questSeenSet(){ try{ const a = JSON.parse(localStorage.getItem(QUEST_SEEN_KEY) || '[]'); return new Set(Array.isArray(a) ? a : []); }catch(e){ return new Set(); } }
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
function medalsGridHTML(){
  const st = loadLifetimeStats();
  return STAT_MEDALS.map(m=>{ const v = st[m.counter]||0, t = medalTier(m.counter, v), next = m.steps[t+1];
    const pct = next!=null ? Math.round(Math.min(1, v/next)*100) : 100;
    return `<div class="qn-medal tier-${t}" title="${next!=null ? `Next: ${MEDAL_NAMES[t+1]} at ${next.toLocaleString()}` : 'Top medal reached'}">
      <span class="qn-medallion" style="--p:${pct}"><span>${t>=0 ? MEDAL_ICONS[t] : m.icon}</span></span>
      <span class="qn-medal-l">${escapeHtml(m.label)}</span><span class="qn-medal-v">${v.toLocaleString()}${next!=null ? `<small> / ${next.toLocaleString()}</small>` : ''}</span></div>`; }).join('');
}
function saveAbRun(run){ try{ if(run) localStorage.setItem(AB_RUN_KEY, JSON.stringify(run)); else localStorage.removeItem(AB_RUN_KEY); }catch(e){} }
function abHeartsHTML(run){ let h = ''; for(let i=0;i<AutoB.AB.START_HP;i++) h += i < run.hp ? '❤️' : '🖤'; return `<span class="ab-hearts" title="${run.hp} health left">${h}</span>`; }
function abStatusBarHTML(run){
  const goal = AutoB.AB.WIN_GOAL;
  return `<div class="ab-status">
    ${abHeartsHTML(run)}
    <span class="ab-stat" title="Wins this run">🏆 <b>${run.wins}</b>${run.endless ? ' · ♾️ Endless' : ` / ${goal}`}</span>
    <span class="ab-stat" title="Fights played">⚔️ Fight ${run.fights + (run.phase==='prep'?1:0)}</span>
    <span class="ab-stat ab-penalty" title="Health lost on a loss">Loss costs ${AutoB.lossPenalty(run.fights+1)} ❤️</span>
    ${run.leader ? `<span class="ab-stat" title="Deck level: card rarity × level; leaders count double.">📈 Deck Lv <b>${AutoB.runDeckLevel(getCardDefs(), run)}</b></span>` : ''}
  </div>`;
}
function openFightReplay(res, names){
  const steps = fightReplaySteps(res.frames || []); if(!steps.length) return;
  const defs = getCardDefs();
  let ov = document.getElementById('fightReplayOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'fightReplayOverlay'; ov.className = 'modal-overlay'; document.body.appendChild(ov); }
  let i = 0, playing = true, speed = 1, timer = null;
  const maxHp = res.maxHp;
  const tile = (c, st)=>{
    const d = defs[c.id] || {}, hp = st.kind==='hit' ? st.hpOf(c) : c.hp, lost = st.kind==='hit' ? c.hp - hp : 0, dead = st.kind==='hit' && st.dead(c);
    const art = d.art ? `<img src="${escapeAttr(d.art)}" alt="" loading="lazy">` : `<span>${escapeHtml(d.icon||'❔')}</span>`;
    return `<div class="rp-card${st.kind==='play' && st.isNew(c.uid) ? ' is-new' : ''}${dead ? ' is-dead' : ''}${lost>0 ? ' is-hit' : ''}" title="${escapeAttr(d.name||c.id)}">
      <span class="rp-art">${art}</span><b class="rp-atk">${c.atk}</b><b class="rp-hp${hp < c.maxHp ? ' hurt' : ''}">${Math.max(0,hp)}</b>${c.wait>0 && st.kind==='play' ? `<i class="rp-wait">⏳${c.wait}</i>` : ''}${lost>0 ? `<em class="rp-dmg">−${lost}</em>` : ''}</div>`;
  };
  const bar = (k, st)=>{ const hp = Math.max(0, st.hq[k]), was = st.hqBefore ? Math.max(0, st.hqBefore[k]) : hp;
    return `<div class="rp-castle ${k?'theirs':'mine'}"><span class="rp-name">${escapeHtml(k ? names.opp : names.me)}</span><div class="ab-castle-bar ${k?'theirs':'mine'}"><div class="ab-castle-fill" style="width:${Math.round(hp/maxHp[k]*100)}%"></div><span>${hp} / ${maxHp[k]}</span></div>${was>hp ? `<em class="rp-dmg rp-castle-dmg">−${was-hp}</em>` : ''}</div>`; };
  const draw = ()=>{
    const st = steps[i], cols = st.layout.sides.flat().map(c=> c.col), lo = Math.min(0, ...cols), hi = Math.max(0, ...cols);
    const row = k=> `<div class="rp-row" style="grid-template-columns:repeat(${hi-lo+1}, var(--rp-w))">${st.layout.sides[k].map(c=> `<div style="grid-column:${c.col-lo+1}">${tile(c, st)}</div>`).join('')}</div>`;
    const last = i===steps.length-1, outcome = res.winner===1 ? 'Victory!' : res.winner===2 ? 'Defeat' : 'Draw';
    ov.innerHTML = `<div class="modal fight-replay" role="dialog" aria-modal="true" aria-label="Fight replay">
      <div class="modal-head-row"><h2>▶ ${escapeHtml(names.me)} vs ${escapeHtml(names.opp)}</h2><button type="button" class="modal-close-btn" id="rpClose" aria-label="Close">✕</button></div>
      <div class="rp-stage">${bar(1, st)}${row(1)}<div class="rp-mid">${last ? `<b class="rp-outcome ${res.winner===1?'win':res.winner===2?'loss':''}">${outcome}</b>` : `Round ${st.round} · ${st.kind==='play' ? 'plays' : 'combat'}`}</div>${row(0)}${bar(0, st)}</div>
      <div class="rp-controls">
        <button type="button" class="btn small ghost" id="rpStart" aria-label="Back to the start">⏮</button>
        <button type="button" class="btn small ghost" id="rpPrev" aria-label="Step back">◀</button>
        <button type="button" class="btn small primary" id="rpPlay">${playing && !last ? '⏸ Pause' : '▶ Play'}</button>
        <button type="button" class="btn small ghost" id="rpNext" aria-label="Step forward">▶</button>
        <button type="button" class="btn small ghost" id="rpSpeed" title="Playback speed">${speed}×</button>
        <input type="range" id="rpScrub" min="0" max="${steps.length-1}" value="${i}" aria-label="Position in the fight">
        <span class="rp-count">Round ${st.round} / ${steps[steps.length-1].round}</span>
      </div></div>`;
    ov.hidden = false;
    if(st.kind==='hit') try{ fxHook('replayHits', ov); }catch(e){}
    if(st.kind==='hit' && (st.layout.sides.flat().some(c=> st.hpOf(c) < c.hp) || st.hq.some((h,k)=> h < st.hqBefore[k]))) try{ SoundKit.hit && SoundKit.hit(); }catch(e){}
    const go = n=>{ i = Math.max(0, Math.min(steps.length-1, n)); draw(); };
    document.getElementById('rpClose').onclick = close;
    document.getElementById('rpStart').onclick = ()=>{ playing = false; go(0); };
    document.getElementById('rpPrev').onclick = ()=>{ playing = false; go(i-1); };
    document.getElementById('rpNext').onclick = ()=>{ playing = false; go(i+1); };
    document.getElementById('rpPlay').onclick = ()=>{ if(last){ i = 0; } playing = !(playing && !last); draw(); };
    document.getElementById('rpSpeed').onclick = ()=>{ speed = speed===1 ? 2 : speed===2 ? 4 : 1; draw(); };
    document.getElementById('rpScrub').oninput = ev=>{ playing = false; go(+ev.target.value); };
    clearTimeout(timer);
    if(playing && !last) timer = setTimeout(()=> go(i+1), (st.kind==='hit' ? 950 : 650) / speed);
  };
  const close = ()=>{ clearTimeout(timer); ov.hidden = true; ov.innerHTML = ''; };
  ov.onclick = ev=>{ if(ev.target===ov) close(); };
  ov.onkeydown = ev=>{ if(ev.key==='Escape'){ ev.stopPropagation(); close(); } else if(ev.key===' '){ ev.preventDefault(); const b = document.getElementById('rpPlay'); if(b) b.click(); } else if(ev.key==='ArrowRight'){ const b = document.getElementById('rpNext'); if(b) b.click(); } else if(ev.key==='ArrowLeft'){ const b = document.getElementById('rpPrev'); if(b) b.click(); } };
  ov.tabIndex = -1;
  draw(); setTimeout(()=> ov.focus(), 30);
}
function pvpTileHTML(){
  const left = pvpTicketsLeft(), nx = msUntilNextPvpTicket();
  const mn = nx==null ? 0 : Math.ceil(nx/60000);
  return `<button class="btn primary big arena-mode-btn pvp-mode-btn" id="startPvpBtn" ${left?'':'disabled'}>
    ${pvpPortentHTML()}
    <span class="amb-ico">⚔️</span><span class="amb-lbl">PvP</span>
    <span class="amb-sub">A stranger's deck from your tier</span>
    <span class="async-run-line">🏅 ${escapeHtml(rankLabel('collection'))} · your deck Lv ${myPvpDeckLevel()}</span>
    <span class="async-run-line"><b>${left}/${PVP_TICKETS_PER_DAY}</b>🎟️${nx==null ? '' : ` ${clockText(nx)}`}</span>
  </button>`;
}
function saveAsyncMatchState(){
  if(!matchState || matchState.mode!=='async' || matchState.over || matchState.resultDecided) return;
  try{
    localStorage.setItem(ASYNC_MATCH_KEY, JSON.stringify({
      players: matchState.players, stats: matchState.stats, log: matchState.log, round: matchState.round,
      selectedUid: matchState.selectedUid, deckTotals: matchState.deckTotals,
      leaderDefId: matchState.leaderDefId, leaderUid: matchState.leaderUid,
      asyncGhost: matchState.asyncGhost || null, asyncStage: matchState.asyncStage, opponentName: matchState.opponentName,
    }));
  }catch(e){   }
}
function raidResumeEngineOpts(snap){ return Object.assign({recordEvents:true, suddenDeathCastles:false, rules: snap.raidFieldRules || undefined}, snap.raidFull ? {aiAim:true, battleMode:'open', reserveRows:2, reserveActs:true} : {}); }
function ambushDeck(foe){
  const defs = getCardDefs(), want = foe === 'hummingbirds' ? 'tribes' : '';
  { const fixed = AMBUSH_DECKS[foe === 'hummingbirds' ? 'hummingbirds' : 'otters']; if(fixed && Object.keys(fixed).every(id=> defs[id])) return Object.assign({}, fixed); }
  let ids = Object.keys(defs).filter(id=>{ const d = defs[id]; if(!d || d.token || d.test || d.hero) return false; const src = cardSourceOf(d) || {};
    return src.kind === 'pack' && (parseInt(src.tier, 10)||1) === 11 && (src.side||'') === want && ['common','uncommon','starter'].includes(d.rarity||'common'); });
  if(ids.length < 3){ try{ ids = Object.keys(tutorialDecksFor(1, foe).mine).filter(id=> defs[id]); }catch(e){} }
  const AMBUSH_DECK_SIZE = ambushDeckSize(), deck = {}, pick = ids.slice(0, 7); let n = 0; pick.forEach(id=>{ const k = Math.min(3, maxCopiesForRarity((defs[id] || {}).rarity), AMBUSH_DECK_SIZE.target - n); if(k > 0){ deck[id] = k; n += k; } });
  for(let pass = 0; pass < 5 && n < AMBUSH_DECK_SIZE.min; pass++) pick.forEach(id=>{ if(n < AMBUSH_DECK_SIZE.target && (deck[id] || 0) < maxCopiesForRarity((defs[id] || {}).rarity)){ deck[id] = (deck[id] || 0) + 1; n++; } });
  return deck;
}
function ambushPending(){ const st = ambushState(); return !!st.triggered && !(loadConquestProgress().completed || []).includes(conquestNodeId((ambushMap()||{}).id, 'ambush')); }
function ambushLinks(map){ const at = map && map.nodes.find(n=> !n.ambush && skirmishCode(map.id, n.key) === AMBUSH_AT); return at && Array.isArray(at.requires) ? at.requires.slice() : []; }
function ambushShouldTrigger(map, node){
  if(!map || !node || ambushState().triggered || !loadTutorialDone()) return false;
  const am = ambushMap(); return !!am && am.id === map.id && skirmishCode(map.id, node.key) === AMBUSH_AT;
}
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
function conquestRankFor(m, node){
  const hq = m.players[1].hq, frac = hq.maxHp > 0 ? Math.max(0, hq.hp)/hq.maxHp : 0;
  const base = rankForHqFraction(frac);
  const dg = node && node.kind === 'dungeon' ? (m.dungeon ? m.dungeon.cfg : dungeonConfig(node)) : null;
  const bossy = dg ? ['elite','boss'].includes(dg.tier) : /elite|boss/.test(baseKind((node && node.kind) || ''));
  if(base !== 'S' || !bossy || hq.hp < hq.maxHp) return base;
  let lost = 0; Object.values(m.stats||{}).forEach(st=>{ if(st && st.side==='A') lost += (st.deaths||0); });
  return lost === 0 ? 'SSS' : 'SS';
}
function deckLevelGapClass(enemy, mine){
  enemy = Math.max(0, +enemy||0); mine = Math.max(0, +mine||0);
  if(mine > 0 && enemy > 0){
    if(mine >= enemy*3) return 'lv-ltpink';
    if(mine >= enemy*2.5) return 'lv-pink';
    if(mine >= enemy*2) return 'lv-ltgreen';
  }
  const base = Math.max(mine, 0.0001);
  if(enemy > base*1.75) return 'lv-darkred';
  if(enemy > base*1.25) return 'lv-red';
  if(enemy > base*1.10) return 'lv-orange';
  return 'lv-green';
}
async function moverLoop(el, spots, kind, token, cur, posStore, idx, resumed){
  const alive = ()=> token===mapMoverToken && el.isConnected;
  const track = ()=>{ if(posStore) posStore[idx] = {x: cur.x, y: cur.y}; };
  await sleep(resumed ? 200 + Math.random()*600 : Math.random()*1500);
  while(alive()){
    const idle = Math.random()<0.35 || !spots.length;
    const tgt = idle ? {x: Math.max(3, Math.min(97, cur.x + (Math.random()*16-8))), y: Math.max(5, Math.min(95, cur.y + (Math.random()*12-6)))} : spots[Math.floor(Math.random()*spots.length)];
    const dist = Math.hypot(tgt.x-cur.x, tgt.y-cur.y);
    const speed = kind==='fish' ? 5 : kind==='bird' ? 14 : kind==='bat' ? 12 : kind==='firefly' ? 3 : 7;
    const dur = Math.max(1.2, dist/speed);
    gsap.set(el, {scaleX: emojiFacing(el.textContent, tgt.x < cur.x)});
    const wob = kind==='fish' ? 4 : kind==='firefly' ? 10 : 14;
    const cv = el.parentElement, cw = (cv && cv.clientWidth) || 0, ch = (cv && cv.clientHeight) || 0, dx = (tgt.x - cur.x)/100*cw, dy = (tgt.y - cur.y)/100*ch, from = cur, prog = {p:0};
    el.style.left = from.x+'%'; el.style.top = from.y+'%';
    const leg = gsap.to(prog, {p:1, duration: dur, ease:'sine.inOut', onUpdate: ()=>{ el.style.translate = (dx*prog.p).toFixed(1)+'px '+(dy*prog.p).toFixed(1)+'px'; if(posStore) posStore[idx] = {x: from.x + (tgt.x-from.x)*prog.p, y: from.y + (tgt.y-from.y)*prog.p}; }, onComplete: ()=>{ if(!alive()) return; el.style.left = tgt.x+'%'; el.style.top = tgt.y+'%'; el.style.translate = ''; }});
    gsap.to(el, {y: -wob, duration: .28, repeat: Math.max(1, Math.round(dur/.28)), yoyo:true, ease:'sine.inOut'});
    if(kind==='firefly') gsap.to(el, {opacity:.25, duration:.6, repeat: Math.round(dur/.6), yoyo:true});
    await leg;
    if(!alive()) return;
    gsap.to(el, {y:0, opacity:1, duration:.15});
    cur = tgt; track();
    if(kind==='butterfly') gsap.to(el, {scaleY:.7, duration:.18, repeat:5, yoyo:true});
    const rest = 1200 + Math.random()*3200;
    if((kind==='butterfly' || kind==='firefly') && fxAtLeast('low')){
      await sleep(950); if(!alive()) return;
      const loopMs = Math.max(600, rest - 950), dir = Math.random() < .5 ? -1 : 1, R = kind==='firefly' ? 7 : 11, a = R*0.32, k = 5, turns = Math.max(1, loopMs/2600);
      const o = {t:0};
      gsap.to(o, {t:1, duration: loopMs/1000, ease:'none', onUpdate: ()=>{
        if(!alive()) return;
        const th = dir * o.t * turns * Math.PI*2, env = Math.sin(Math.PI*o.t), r = env*(R + a*Math.sin(k*th));
        gsap.set(el, {x: r*Math.cos(th), y: r*Math.sin(th)*0.65 - env*6, scaleX: emojiFacing(el.textContent, Math.cos(th + dir*Math.PI/2) < 0)});
      }, onComplete: ()=>{ if(alive()) gsap.set(el, {x:0, y:0}); }});
      await sleep(loopMs);
    } else await sleep(rest);
  }
}
function fmtDropPct(p){ const v = p * 100; return (v >= 10 ? Math.round(v) : Math.round(v * 100) / 100) + '%'; }
function completeConquestNode(node, rank){
  if(node && c13NodeIsAdminTest(node.mapId)) return;
  const progress = loadConquestProgress();
  const id = conquestNodeId(node.mapId, node.nodeId);
  const cos2Was = {first: !progress.completed.includes(id), mapCleared: conquestMapCleared(node.mapId)};
  if(!progress.completed.includes(id) || (rank && !rankAtLeast(progress.ranks[id], rank))){ try{ if(!node.adminTest) pl2QueueMapMoment(node.mapId, node.nodeId, rank || progress.ranks[id] || null); }catch(e){} }
  if(!progress.completed.includes(id)) progress.completed.push(id);
  if(!progress.clearedAt) progress.clearedAt = {}; if(!progress.clearedAt[id]) progress.clearedAt[id] = Date.now();
  if(node.kind==='raidboss' && !progress.raidUnlocked.includes(id)) progress.raidUnlocked.push(id);
  if(rank && !rankAtLeast(progress.ranks[id], rank)) progress.ranks[id] = rank;
  try{ const map = CONQUEST_MAPS.find(m=> m.id===node.mapId); if(map){ progress.found = progress.found || [];
    map.nodes.filter(n=> n.chance > 0 && !progress.found.includes(conquestNodeId(map.id, n.key))).forEach(n=>{
      const rq = n.requires||[], ok = !rq.length || rq[nodeNeedsAllLinks(n) ? 'every' : 'some'](k=> progress.completed.includes(conquestNodeId(map.id, k)));
      if(ok && Math.random() < n.chance) progress.found.push(conquestNodeId(map.id, n.key)); }); } }catch(e){}
  saveConquestProgress(progress);
  steamCheckProgress();
  try{ cos2AfterClear(node, cos2Was); }catch(e){}
}
function setSkirmYou(v){ try{ localStorage.setItem(SKIRM_YOU_KEY, v || refDefaultSet()); }catch(e){} skirmDraw = null; }
function skirmRankHTML(r, of){ if(r == null) return '';
  const tip = TX('ui.ui12-deck-rank-tip', {r: skirmRankLabel(r), n: of || '?'});
  return `<span class="ui12-drank" data-rank="${r >= 5 ? '5' : r}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}"><i aria-hidden="true"></i><b>${escapeHtml(skirmRankLabel(r))}</b></span>`; }
function refPlayPrefs(){ let o = null; try{ o = JSON.parse(localStorage.getItem(REF_PLAY_KEY) || 'null'); }catch(e){} o = o || {}; const set = o.v === 2 ? o.set : null; return {on: !!o.on, set: refSetIds().includes(set) ? set : refDefaultSet()}; }
function adminCompleteNodes(mapId, keys, opts){
  if(!adminModeEnabled) return; try{ cardRewardsClaimed(); }catch(e){} const p = loadConquestProgress(); let n = 0;
  const firstTime = new Set(keys.filter(k=> !p.completed.includes(conquestNodeId(mapId, k))));
  keys.forEach(k=>{ const id = conquestNodeId(mapId, k); if(!p.completed.includes(id)){ p.completed.push(id); n++; } if(!p.ranks[id]) p.ranks[id] = 'S'; });
  saveConquestProgress(p); try{ maybeOpenPitching(); }catch(e){}
  let got = 0; keys.forEach(k=>{ const id = conquestNodeId(mapId, k); if(cardRewardsClaimed().has(id)) return; nodeFirstClearCardIds(mapId, k).forEach(cid=>{ try{ if(unlockCardForPlayer(cid, 'reward') !== false) got++; }catch(e){} }); markCardRewardsClaimed(id); });
  const pay = {gold:0, dust:0}; let packs = 0;
  if(opts && opts.allRewards){
    const map = CONQUEST_MAPS.find(mm=> mm.id === mapId);
    keys.forEach(k=>{ const node = map && map.nodes.find(nn=> nn.key === k); if(!node || node.kind === 'tutorial') return;
      const tier = nodeRewardTier(node, map), first = firstTime.has(k);
      if(tier){ [first ? tier.first : null, tier.repeat].forEach(t=>{ if(!t) return; pay.gold += t.gold || 0; pay.dust += t.dust || 0; }); }
      if(!first) return;
      try{ if(node.firstFactionPack){ const fid = FACTION_PACKS[node.firstFactionPack] ? node.firstFactionPack : myFactionPackId(); if(fid && (grantFactionPack(fid, 1) || []).length) packs++; } }catch(e){}
      try{ if(grantMapFreePack(mapId, k, true)) packs++; }catch(e){}
      try{ const dr = rollConquestPackDrops(node, true); got += (dr.cards || []).length; }catch(e){}
    });
    if(pay.gold > 0) grantCurrency('gold', pay.gold);
    if(pay.dust > 0) grantCurrency('dust', pay.dust);
  }
  const extra = [got ? `${got} card${got===1?'':'s'}` : '', pay.gold ? `${pay.gold} Maple Leaves` : '', pay.dust ? `${pay.dust} Dust` : '', packs ? `${packs} pack${packs===1?'':'s'}` : ''].filter(Boolean).join(', ');
  showToast(n || extra ? `✅ ${n} fight${n===1?'':'s'} marked cleared${extra ? `, won ${extra}` : ''}.` : 'Already cleared.', 'ok');
}
function dungeonNoKeys(btn){ try{ denyShake(btn); }catch(e){} try{ SoundKit.deny && SoundKit.deny(); }catch(e){} showToast('🗝️ ' + dungeonNoKeysText(), 'warn'); }
function fix9DungeonMembers(){ let n = 0; try{ if(dailyDungeonsOpen()) n += (DAILY_DUNGEONS || []).length; }catch(e){} try{ if(groupDungeonCardHTML()) n += 1; }catch(e){} return n; }
function gdLocalPeerId(){ try{ let id = sessionStorage.getItem(GD_PEER_KEY); if(!id){ id = 'tab-' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem(GD_PEER_KEY, id); } return id; }catch(e){ return 'tab-' + Math.random().toString(36).slice(2, 10); } }
function gdCastleHp(){ try{ const ch = brambleChar(CHARACTER_DEFS[myCharacterId] || CHARACTER_DEFS['castle']); return Math.max(1, Number(ch && ch.health) || 20); }catch(e){ return 20; } }
function gdPlayers(id){ return CoopM ? CoopM.playersOf(id || GD.typeId || 'hollow') : 2; }
function gdPartCount(id){ return gdType(id).floors.length; }
function gdPartyCastle(seats){
  const first = (seats || []).find(s=> s && !s.cpu && s.castle) || {};
  return mergeRaidCastles((seats || []).map(s=> brambleChar(CHARACTER_DEFS[(s && !s.cpu && s.castle) || first.castle || 'castle'] || CHARACTER_DEFS['castle'])));
}
function gdPeopleHTML(opt){ opt = opt || {}; const size = opt.size || gdPlayers(); let icons = '', label;
  if(opt.fixed){ icons = Array.from({length: size}, ()=> '<i class="gd-p is-on">👤</i>').join(''); label = TX('ui.coop2-players-n', {n: size}); }
  else { const humans = opt.humans || 0, cpu = opt.cpu || 0;
    for(let i = 0; i < size; i++) icons += i < humans ? '<i class="gd-p is-on">👤</i>' : i < humans + cpu ? '<i class="gd-p is-cpu">🤖</i>' : '<i class="gd-p is-free">👤</i>';
    label = TX('ui.en5-gd-players-in', {n: humans + cpu, size}); }
  return `<span class="gd-people" role="img" aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}">${icons}<small>${escapeHtml(opt.fixed ? label : `${(opt.humans || 0) + (opt.cpu || 0)} / ${size}`)}</small></span>`; }
async function gdCreate(solo, typeId, custom){
  if(!CoopM) return; if(GD.s) return gdShow();
  if(solo && expeditionGuardStart(()=> gdCreate(solo, typeId, custom))) return;
  GD.typeId = CoopM.DUNGEONS[typeId] ? typeId : 'hollow';
  if(!gdDeckOk() || !gdEnergyOk()) return;
  const code = custom || CoopM.newRoomCode(), key = gdRoomKey(code);
  let kind = solo ? 'solo' : gdWantLocal() ? 'local' : 'live';
  if(custom && kind === 'local' && gdLocalTaken(key)) return gdNote(TX('ui.up1-code-taken'));
  if(kind === 'live'){
    try{ if(custom) try{ await sbClient.rpc('free_coop_code', {p_code: key}); }catch(e0){}
      const { data, error } = await sbClient.from('coop_rooms').insert({code: key, casual: false, plan_seconds: 30}).select('id').maybeSingle(); if(error) throw error; GD.roomId = data && data.id; await gdProbeServer4p(); }
    catch(e){ if(custom && e && (e.code === '23505' || /duplicate|unique/i.test(String(e.message || '')))) return gdNote(TX('ui.up1-code-taken'));   console.warn('coop_rooms', e); kind = 'local'; showToast(TX('ui.ar3-live-off'), 'warn'); }
  }
  if(custom && kind === 'local') gdLocalTake(key);
  gdBegin(kind, code, true, {key});
}
async function gdJoin(code){
  if(!CoopM) return; if(GD.s) return gdShow();
  if(!/^[A-Z0-9]{4,6}$/.test(code)){ gdNote(TX('ui.up1-code-bad')); return; }
  const key = gdRoomKey(code);
  if(!gdDeckOk()) return;
  let kind = gdWantLocal() ? 'local' : 'live';
  if(kind === 'live'){
    let res; try{ res = await sbClient.rpc('join_coop_room_v2', {p_code: key}); if(res.error && rpcMissing(res.error)){ GD.server4p = false; res = await sbClient.rpc('join_coop_room', {p_code: key}); } else if(!res.error) GD.server4p = true; }catch(e){ res = {error: e}; }
    if(res && res.error){ const m = String(res.error.message || '');
      if(/friends only/i.test(m)) return gdNote(TX('ui.ar3-friends-only'));
      if(/full/i.test(m)) return gdNote(TX('ui.ar3-full'));
      if(/sign in/i.test(m)) return requireSignIn(TX('ui.ar-group-name'), ()=> gdJoin(code));
      if(/not found/i.test(m)) kind = 'local';
      else return showToast(TX('ui.ar3-live-off'), 'warn'); }
    else GD.roomId = res && res.data;
  }
  GD.typeId = 'hollow';
  gdBegin(kind, code, false, {key});
}
function dungeon2Clear(m){
  const a = m.coop.T.lastAdvance, list = (a && a.cleared) || []; if(!list.length) return Promise.resolve();
  list.forEach((c, i)=> setTimeout(()=>{ if(matchState === m) fightSafe(()=> deathVfx(c.uid), 'deathVfx'); }, i * 90));
  return sleep(animMs().death + list.length * 90 + 200);
}
function dungeon2Recycle(m){
  const a = m.coop.T.lastAdvance, r = a && (a.recycled || [])[m.coop.seat]; if(!r || !r.ids.length) return Promise.resolve();
  const exile = r.from === 'exile', from = document.getElementById(exile ? 'deckWidgetBottom' : 'dropDiscard'), to = document.getElementById(exile ? 'dropDiscard' : 'deckWidgetBottom');
  fightSafe(()=> battleToast(TX(exile ? 'ui.dungeon2-exile-back' : 'ui.dungeon2-deck-back', {n: r.ids.length}), 'ok', 'recycle'), 'battleToast');
  const fr = from && from.getBoundingClientRect(), tr = to && to.getBoundingClientRect();
  if(!fr || !tr || !(fr.width > 0) || !(tr.width > 0) || !document.body.animate || reducedMotion() || fxLevel() === 'none') return Promise.resolve();
  const dx = tr.left - fr.left + (tr.width - fr.width) / 2, dy = tr.top - fr.top + (tr.height - fr.height) / 2, k = 1 / Math.max(.25, Number(m.speedMult) || 1);
  return Promise.all(r.ids.map((id, i)=> new Promise(res=>{
    const c = document.createElement('div'); c.className = 'overdraw-fly ' + cardBackClass(id); c.innerHTML = '<span>🌰</span>'; c.setAttribute('aria-hidden', 'true');
    Object.assign(c.style, {left: (fr.left + fr.width / 2 - 28) + 'px', top: (fr.top + fr.height / 2 - 38) + 'px'}); document.body.appendChild(c);
    const an = c.animate([{transform: 'translate(0,0) scale(.85)', opacity: 0}, {transform: `translate(${dx / 2}px, ${dy / 2 - 70}px) scale(1)`, opacity: 1, offset: .45}, {transform: `translate(${dx}px, ${dy}px) scale(.8)`, opacity: .9}],
      {duration: Math.round(620 * k), delay: Math.round(i * 160 * k), easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'both'});
    const end = ()=>{ c.remove(); res(); }; an.onfinish = end; an.oncancel = end; })));
}
function dungeon1StrikeRow(ev){ return ev.type === 'fieldTick' ? (ev.fromSide || '') + ':' + (ev.row || 0) : (ev.side || '') + ':' + (ev.volley ? ev.row || 0 : 0); }
function gdClaimPlay(uid, side, dropPoint, popts){
  const m = matchState, S = GD.s; if(!m || !m.coop || !S || m.over || m.resolving) return;
  const T = m.coop.T, me = m.players[1], hc = me.hand.find(h=> h.uid === uid), d = hc && gdDefOf(hc.defId);
  const tile = document.querySelector(`.card-tile[data-handuid="${uid}"]`);
  if(!hc) return;
  if(CoopM.unsupportedCard(d)){ denyShake(tile); battleToast(TX('ui.coop2-unsupported'), 'warn'); return; }
  const row = popts && popts.reserve ? Number(popts.reserve) : 0;
  let act;
  if(CoopM.noSlotCard(d)) act = {kind: 'play', uid};
  else { let slot = typeof side === 'number' ? side : null;
    if(slot == null){ const legal = CoopM.rowLegalSlots(T, row, m.coop.seat)  , want = side === 'left' ? -1 : side === 'right' ? 1 : 0;
      const pick = legal.filter(sl=> !want || sl === 0 || Math.sign(sl) === want).sort((a, b)=> Math.abs(a) - Math.abs(b) || a - b); slot = pick.length ? pick[0] : (legal[0] != null ? legal[0] : null); }
    if(slot == null){ denyShake(tile); return; }
    act = {kind: 'play', uid, row, slot}; }
  const r = S.claim(act);
  if(!r || !r.ok){ denyShake(tile);
    const why = r && r.why; battleToast(why === 'cost' ? TX('ui.coop2-need-lumber') : why === 'done' || why === 'pending' ? TX('ui.coop2-one-play') : why === 'taken' || why === 'cell' ? TX('ui.coop2-taken-anon') : TX('ui.coop2-refused'), 'warn'); return; }
  if(tile){ const hr = tile.getBoundingClientRect(); m.coop.origins[uid] = dropPoint ? {x: dropPoint.x, y: dropPoint.y, kind: 'hand'} : {x: hr.left + hr.width / 2, y: hr.top + hr.height / 2, kind: 'hand', fromTile: true, w: hr.width}; }
  if(m.selectedUid === uid) m.selectedUid = null;
  lastBoardSig = {1: null, 2: null}; fightSafe(renderHand, 'renderHand'); fightSafe(renderBoard, 'renderBoard'); fightSafe(updateControlsDisabled); gdRenderCoopBar();
}
function gdClose(silent, keepRun){
  const S = GD.s;
  if(S && S.T && GD.phase === 'fight' && !keepRun && !S.T.over){ try{ S.leave(); }catch(e){} gdRunEnded('left'); }
  if(S && S.isHost && GD.kind === 'local' && GD.code) gdLocalFree(gdRoomKey(GD.code));
  const toArena = !silent && !!S && (GD.phase === 'end' || GD.phase === 'floorEnd' || GD.phase === 'fight');
  if(S){ try{ S.leave(); }catch(e){} if(GD.kind === 'live' && GD.roomId && GD.server4p) try{ sbClient.rpc('leave_coop_room', {p_room: GD.roomId}).then(()=>{}, ()=>{}); }catch(e){} if(GD.kind === 'live' && S.isHost && GD.roomId && S.room && S.room.status === 'lobby') try{ sbClient.from('coop_rooms').update({status: 'closed', updated_at: new Date().toISOString()}).eq('id', GD.roomId).then(()=>{}, ()=>{}); }catch(e){} }
  clearTimeout(GD.joinTimer); GD.s = null; GD.hub = null; GD.phase = 'closed'; GD.roomId = null; gdRewardsClose();
  gdHide(); const bar = document.getElementById('coopBar'); if(bar) bar.remove();
  if(matchState && matchState.coop) endMatch({coopKeep: true, keepResume: !!keepRun});
  try{ const body = document.getElementById('playSubBody'); if(body && currentTab === 'play' && playSubTab === 'dungeons' && !matchState) renderDungeonsSubTab(body); }catch(e){}
  if(toArena){ try{ const mid = gdMapId(GD.typeId); if(mid){ conquestSelectedMap = mid; conquestSelectedNodeKey = null; conquestWorldView = false; } playSubTab = 'conquest'; }catch(e){} try{ exitConquestImmersive(); }catch(e){} try{ if(currentTab !== 'play') switchTab('play'); else renderPlay(); }catch(e){} }
}
function gdHide(){ const ov = document.getElementById('gdOverlay'); if(ov){ ov.hidden = true; ov.innerHTML = ''; } document.body.classList.remove('gd-open'); }
function gdRender(){
  const ov = document.getElementById('gdOverlay'); if(!ov || ov.hidden) return;
  const S = GD.s;
  const html = !S ? '' : GD.phase === 'connecting' ? gdConnectingHTML() : GD.phase === 'lobby' ? gdLobbyHTML() : GD.phase === 'floorEnd' ? gdFloorEndHTML() : GD.phase === 'end' ? gdEndHTML() : '';
  ov.innerHTML = `<div class="gd-shell gd-phase-${GD.phase}">${html}</div>`;
}
function cardRewardGotIds(nid){ const a = cardRewardGotMap()[nid]; return Array.isArray(a) ? a : []; }
function teachingKeyOf(id){ const d = getCardDefs()[id] || {}; return TEACH_KEYS.find(k=> d.effects && d.effects[k] != null) || null; }
function swapOutAllowed(outId, newId, chosen){
  const defs = getCardDefs(), o = defs[outId], d = defs[newId]; if(!o || !d || outId === newId || o.isLeader || o.hero) return false;
  if(swapRarityIndex(o.rarity) > swapRarityIndex(d.rarity)) return false;
  { const after = Object.assign({}, myDeckCounts); after[outId] = (after[outId]||0) - 1; if(deckRankBlockFor(after, newId, defs, deckLeaderIds())) return false; }
  if((myDeckCounts[newId]||0) >= deckCopyLimit(newId, defs)) return false;
  return !!chosen || starterDeckCardIds().has(outId) || (o.attack||0) + (o.health||0) <= 3 || o.rarity === 'starter' || o.rarity === 'basic' || !!o.tutorial;
}
function swapOffersShown(){ try{ return +localStorage.getItem(SWAP_OFFERS_KEY) || 0; }catch(e){ return SWAP_OFFERS_MAX; } }
function swapTutorialDone(){ try{ return !!loadDialogueFlags()[SWAP_TUTORIAL_FLAG] || (featureUnlocked('deck') && (loadConquestProgress().completed||[]).some(id=> !/^mtut:/.test(id))); }catch(e){ return false; } }
function openDeckSwapSheet(outId){
  const el = document.createElement('div'); el.className = 'deck-swap'; const skip = [];
  const card = (id, cls, label)=> `<figure class="ds2-card ${cls}"><figcaption>${escapeHtml(label)}</figcaption>${cardTileHTML(getCardDefs()[id], {inPlay:true, size:'full'})}</figure>`;
  const pair = s=> `<div class="ds2-pair">${card(s.out, 'is-out', TX('ui.deck2-out'))}<span class="ds2-arrow" aria-hidden="true">→</span>${card(s.in, 'is-in', TX('ui.deck2-in'))}</div>`;
  const btn = (act, key, cls)=> `<button type="button" class="btn ${cls}" data-ds="${act}">${escapeHtml(TX(key))}</button>`;
  let cur = null, undo = null;
  const draw = ()=>{ cur = deckSwapSuggestion(outId, skip);
    el.innerHTML = cur.none ? `<p class="ds2-why">${escapeHtml(TX(skip.length ? 'ui.deck2-no-more' : 'ui.deck2-none'))}</p>`
      : pair(cur) + `<p class="ds2-why">${escapeHtml(TX('ui.deck2-why-' + cur.reason))}</p><div class="ds2-acts">${btn('swap', 'ui.deck2-swap', 'primary')}${btn('next', 'ui.deck2-next', '')}</div>`; };
  el.addEventListener('click', e=>{ const b = e.target.closest('[data-ds]'); if(!b) return; const act = b.dataset.ds;
    if(act === 'next'){ skip.push(cur.key); draw(); }
    else if(act === 'swap'){ undo = deckSwapApply(cur); el.innerHTML = pair(cur) + `<p class="ds2-why" role="status">✓ ${escapeHtml(TX('ui.deck2-swapped'))}</p><div class="ds2-acts">${btn('undo', 'ui.deck2-undo', '')}</div>`; }
    else if(act === 'undo'){ undo(); draw(); }
    const f = el.querySelector('[data-ds]'); if(f) f.focus(); });
  draw();
  return bwSheet({title: TX('ui.deck2-suggest'), body: el});
}
function queueDeckSwap(item){
  if(!item || !item.id) return; pendingDeckSwap = pendingDeckSwap || [];
  const had = pendingDeckSwap.find(x=> (typeof x === 'string' ? x : x.id) === item.id);
  if(had && typeof had === 'object'){ if(item.forced) Object.assign(had, item); return; }
  if(had) return;
  pendingDeckSwap.push(item);
}
function mapTitleHold(){ const shown = !!document.querySelector('.fxg-title-stage'); if(shown && mapTitleDue) mapTitleDue = 'shown'; else if(!shown && mapTitleDue === 'shown') mapTitleDue = false;
  const on = Date.now() < mapTitleHoldUntil || shown || !!document.querySelector('.map-gate.is-opening')   || (mapTitleDue === true && Date.now() < mapTitleHoldUntil + 2500);
  if(!on){ mapTitleHoldSince = 0; mapTitleDue = false; return false; } if(!mapTitleHoldSince) mapTitleHoldSince = Date.now(); if(Date.now() - mapTitleHoldSince > 9000){ mapTitleHoldUntil = 0; mapTitleDue = false; return false; } return true; }
function pl1SwappedOut(){ try{ return new Set(JSON.parse(localStorage.getItem(PL1_SWAPPED_OUT_KEY) || '[]')); }catch(e){ return new Set(); } }
function openSweepMenu(anchor, map, node, energyCost, body, how){
  document.getElementById('sweepMenu')?.remove();
  const dgKeys = isDailyDungeonMap(map) ? dungeonTicketsLeft() : null;
  const most = Math.max(0, Math.min(20, Math.floor(currentEnergy() / energyCost), dgKeys != null ? dgKeys : Infinity)), idle = idleSweepTarget(), idleHere = idle && idle.mapId === map.id && idle.nodeKey === node.key;
  const opts = [...new Set([1, 3, 5, 10, most].filter(n=> n >= 1 && n <= most))].sort((a, b)=> a - b);
  const m = document.createElement('div'); m.id = 'sweepMenu'; m.className = 'sweep-menu'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Auto-sweep');
  m.innerHTML = `<div class="sm-q">🧹 Auto-sweep how many times?</div><div class="sm-opts">${opts.length ? opts.map(n=> `<button type="button" class="btn small ${n === most ? 'primary' : ''}" data-sweepn="${n}">${n === most && n > 1 ? `All ${n}` : n + '×'}</button>`).join('') : dgKeys === 0 ? `<span class="panel-sub sm-nokeys">🗝️ ${escapeHtml(dungeonNoKeysText())}</span>` : `<span class="panel-sub">Needs ${energyCost}⚡ a run.</span>`}</div>
    <div class="sm-foot">${energyCost}⚡ a run${dgKeys != null ? ` · <span>${escapeHtml(TX('ui.sweep-key-a-run', {n: dgKeys}))}</span>` : ''  }${autoTier('idleSweep') && !(how && how.noIdle) ? ` · <label class="cnp-idle"><input type="checkbox" id="smIdle" ${idleHere ? 'checked' : ''}> Keep auto-sweeping here</label>` : ''}</div>`;
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect(); m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, r.left + r.width/2 - m.offsetWidth/2)) + 'px'; m.style.top = (r.bottom + 8) + 'px';
  const close = ()=>{ m.remove(); document.removeEventListener('pointerdown', away, true); };
  const away = e=>{ if(!m.contains(e.target) && e.target !== anchor) close(); };
  setTimeout(()=> document.addEventListener('pointerdown', away, true), 0);
  m.querySelectorAll('[data-sweepn]').forEach(b=> b.onclick = ()=>{ const n = +b.dataset.sweepn; close(); anchor.disabled = true; anchor.textContent = 'Auto-sweeping…';
    setTimeout(()=>{ const r2 = runSweep(map.id, node.key, n); if(how && how.after) how.after(); else renderConquestSubTab(body); if(r2) showSweepResults(r2, map.id, node.key); }, 30); });
  const ib = m.querySelector('#smIdle'); if(ib) ib.onchange = ()=>{ setIdleSweepTarget(ib.checked ? map.id : null, node.key); showToast(ib.checked ? TX('toast.keep-auto-sweeping-here-spare-energy') : TX('toast.stopped-auto-sweeping-here'), 'ok'); };
}
function raidRespawnHTML(def, state, cycleMs, cls){ const at = raidRespawnAt(def, state, cycleMs); let when = ''; try{ when = new Date(at).toLocaleString([], {weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}); }catch(e){ when = new Date(at).toString(); }
  return `<span class="${cls || 'r2-days'} r2-respawn" title="${escapeAttr(TX('ui.raid-respawn-title', {when}))}">${escapeHtml(TX('ui.raid-returns-in', {name: (def && def.name) || 'The raid', span: raidSpanText(at - Date.now())}))}</span>`; }
function activeRaidDef(){ const live = liveRaidDefs(); return live.find(d=> d.id === selectedRaidId) || live[0] || null; }
function raidTabLabel(){ const live = liveRaidDefs(); return live.length >= 2 ? 'Raids' : (live[0] && live[0].name) || 'Raid'; }
async function liveRefreshRaidParts(raidId, cycle){
  if(!sbClient || LiveData.available===false) return false;
  const key = raidId+':'+cycle, cur = liveRaidParts[key];
  if(cur && Date.now() - cur.at < 60*1000) return false;
  liveRaidParts[key] = Object.assign({}, cur || {}, {at: Date.now(), rows: cur ? cur.rows : []});
  try{
    const inst = myRaidInstance({id: raidId}, cycle), data = []; let error = null;
    const since = net1RaidSince(cur, inst, Date.now());
    for(let from = 0; from < RAID_LIVE_MAX_ROWS; from += RAID_LIVE_PAGE){
      let q = sbClient.from('raid_week_attempts').select('id, boss_id, owner_id, display_name, damage, fought_at').eq('cycle', cycle);
      q = inst > 1 ? q.like('boss_id', raidId + ':%@' + inst) : q.like('boss_id', raidId + ':%').not('boss_id', 'like', '%@%');
      if(since) q = q.gte('fought_at', since);
      const res = await q.order('fought_at', {ascending:true}).order('id', {ascending:true}).range(from, from + RAID_LIVE_PAGE - 1);
      if(res.error){ error = res.error; break; } (res.data || []).forEach(r=> data.push(r)); if(!res.data || res.data.length < RAID_LIVE_PAGE) break;
    }
    if(error && !data.length){ if(liveTableMissing(error)) LiveData.available = false; if(!cur || !cur.full){ liveRaidParts[key].failed = (Number(liveRaidParts[key].failed) || 0) + 1; return true; } return false; }
    LiveData.available = true;
    const got = (data||[]).map(r=>{ const k = RaidM.parsePartKey(r.boss_id); return {raidId, part: k.part, instance: k.instance, cycle, owner: r.owner_id, name: r.display_name, contribution: r.damage, at: Date.parse(r.fought_at)||0, live:true, sid: r.id}; });
    const rows = since ? net1RaidMerge(cur.rows, got) : got;
    liveRaidParts[key] = {at: Date.now(), rows, inst, full: since ? cur.full : Date.now(), maxAt: rows.reduce((m, r)=> r.sid && r.at > m ? r.at : m, 0)};
    try{ await Promise.all([liveRefreshRaidRestarts(raidId, cycle), liveRaidInstance({id: raidId}, cycle, false)]); }catch(e){}
    if(myRaidInstance({id: raidId}, cycle) !== inst) liveRaidParts[key].at = 0;
    return true;
  }catch(e){ if(!cur || !cur.full){ liveRaidParts[key].failed = (Number(liveRaidParts[key].failed) || 0) + 1; return true; } return false; }
}
function loadRaidLocalRestarts(){ try{ return JSON.parse(localStorage.getItem(RAID_RESTARTS_KEY) || '[]') || []; }catch(e){ return []; } }
function raidAutoOpen(def){ return !!(def && RaidM && RaidM.autoUnlocked(raidAutoDone(), def.id)); }
function currentRaidAttempts(def, cycle, inst){
  inst = inst || myRaidInstance(def, cycle);
  const live = (liveRaidParts[def.id+':'+cycle] || {}).rows || [];
  return live.concat(raidOwnAttempts(def, cycle).filter(a=> !a.pushed)).filter(a=> (a.instance || 1) === inst);
}
function raidShardIcon(def){ return (def && def.shardIcon) || '🏆'; }
function raidFightCardDrop(def, o){
  const chance = RaidM.raidFightDropChance ? RaidM.raidFightDropChance(o || {killed: true}) : 1;
  if(!(Math.random() < chance)) return null;
  const pools = raidRewardPools(def || {});
  if(pools.raid.length && Math.random() < RaidM.RAID_CARD_DROP_CHANCE){ const got = RaidM.rollRaidRewardCards({cards:0, raidCardChance:1}, pools); if(got.raid[0]){ unlockCardForPlayer(got.raid[0], 'cardDrop'); return got.raid[0]; } }
  const want = cardDropRarity('raidWin'), exact = pools.pack.filter(id=> pools.rarityOf(id) === want);
  const got = RaidM.rollRaidRewardCards({cards:1}, Object.assign({}, pools, {pack: exact.length ? exact : pools.pack}));
  const id = got.pack[0]; if(id){ unlockCardForPlayer(id, 'raidReward'); return id; }
  return null;
}
function raidClaimScreenReady(){ return !!(typeof document !== 'undefined' && document.body && window.FX && window.FX.F && typeof window.FX.F.raidClaimScreen === 'function'); }
function raidRewardCardInfo(id, from){
  const d = getCardDefs()[id]; if(!d) return null;
  const r = rarityDef(d.rarity || 'common') || {}, name = d.name || id, rarity = r.label || d.rarity || '', fromLabel = raidRewardFromLabel(from);
  return {d, name, rarity, color: r.color || '', fromLabel, aria: [name, rarity, fromLabel].filter(Boolean).join(' · '), tip: TX('results.rw3-card-open')};
}
function raidDropFrom(m, id){ try{ return m && m.raidDef && raidCardIds(m.raidDef).includes(id) ? 'raid' : 'pack'; }catch(e){ return 'pack'; } }
function wireRaidPanel(){
  const def = activeRaidDef(); if(!def) return;
  document.querySelectorAll('[data-raid-part]').forEach(b=> b.addEventListener('click', ()=>{ if(b.classList.contains('is-blocked')){ showToast(raidNoTicketsText(), 'error'); return; } startRaidPartMatch(def, b.dataset.raidPart); }));
  document.querySelectorAll('.raid2-panel [data-raid-hub]').forEach(b=> b.addEventListener('click', ()=>{ raidView = 'hub'; renderRaidSubTab(document.getElementById('playSubBody')); }));
  document.querySelectorAll('.raid2-panel [data-raid-restart]').forEach(b=> b.addEventListener('click', async ()=>{ if(await confirmAdminRestartRaid(def)) renderRaidSubTab(document.getElementById('playSubBody')); }));
  document.querySelectorAll('[data-raid-leader]').forEach(b=> b.addEventListener('click', ()=> openLoadoutPicker('leader', {raidDef: def})));
  const claims = raidClaimsFor(def);
  document.querySelectorAll('.raid2-panel [data-raid-claim]').forEach(b=> b.addEventListener('click', ()=>{ claimRaidReward(def, claims[+b.dataset.raidClaim]); renderRaidSubTab(document.getElementById('playSubBody')); }));
  const eb = document.getElementById('raidEditBtn'); if(eb) eb.addEventListener('click', ()=> openRaidEditor(def.id));
  document.querySelectorAll('[data-raid-admin-dmg]').forEach(b=> b.addEventListener('click', async ()=>{ if(!adminModeEnabled) return; b.disabled = true;
    try{ const r = await adminRaidDamage(def, Number(b.dataset.raidAdminDmg)); showToast(TX('toast.admin-raid-damage-dealt', {toLocaleString: r.dealt.toLocaleString(raidLocale()), v2: r.live ? ' (live)' : ' (this browser only)'}), 'ok'); }catch(e){ showToast((TX('toast.admin-damage-failed') + ' ') + ((e && e.message) || e), 'error'); }
    renderRaidSubTab(document.getElementById('playSubBody')); }));
  try{ fxHook('raidPanel', document.querySelector('.raid2-panel'), def); }catch(e){}
}
function openTrenchSetup(def, partId){
  const st = currentRaidStateFor(def);
  const f = RaidM.fightFor(def, st, partId);
  const cfg = TrenchM.trenchConfig(def, f.part, st.stage);
  cfg.wallHp = brambleHp(guildScaledBramble(cfg.wallHp, 0));
  if(cfg.castleHp) cfg.castleHp = brambleHp(cfg.castleHp);
  const seed = (Math.floor(Math.random()*0xFFFFFFFF))>>>0;
  let allies = trenchAllies(def, [], seed);
  let overlay = document.getElementById('trenchOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'trenchOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; };
  const cost = def.cost || {};
  const rules = [];
  cfg.attacks.forEach(a=> rules.push(trenchAttackText(a)));
  if(cfg.entities.length) rules.push(`${cfg.entities.map(e=> escapeHtml(e.name)).join(' / ')} guard it${cfg.shieldWhileEntities ? ' — its bramble can’t be hit until they fall' : ''}`);
  if(cfg.rules.waitDelta) rules.push(`Your units enter with +${cfg.rules.waitDelta} Wait`);
  if(cfg.rules.illusory) rules.push(`Its units dodge ${Math.round(cfg.rules.illusory*100)}% of attacks`);
  if(cfg.strip) rules.push('EXPOSED: it has lost every ability');
  const alliesHTML = ()=> `Fighting alongside: ${allies.map(a=> `<b>${escapeHtml(a.name)}</b> <span class="ts-lvl">deck Lv ${a.level}${a.real ? '' : ' · default deck'}</span>`).join(' and ')}`;
  overlay.innerHTML = `<div class="modal trench-setup" role="dialog" aria-label="Choose your trench">
    <div class="modal-head-row"><h2>${escapeHtml(f.part.icon||'')} ${escapeHtml(f.part.name)} — the trenches</h2><button class="modal-close-btn" id="tsClose" aria-label="Close">✕</button></div>
    <p class="panel-sub">You play your row; two raiders' decks hold the others. Boss hits land on the front row first and roll through gaps. ${cfg.rounds} turns · wall ${cfg.wallHp} HP.</p>
    <ul class="ts-rules">${rules.map(r=> `<li>${r}</li>`).join('')}${guildRaidBonusText() ? `<li class="gsk-raid">🌳 ${escapeHtml(guildRaidBonusText())}</li>` : ''  }</ul>
    <div class="ts-rows">${[0,1,2].map(i=> `<button type="button" class="ts-row" data-row="${i}">
      <span class="ts-row-name">${TrenchM.ROW_NAMES[i]}</span>
      <span class="ts-row-hint">${i===0 ? 'Takes the hits' : i===1 ? 'Hit through front gaps' : 'Safest'}</span>
      <span class="ts-row-cta">Take the ${TrenchM.ROW_NAMES[i].toLowerCase()}</span></button>`).join('')}</div>
    <p class="ts-allies" id="tsAllies">${alliesHTML()}</p>
    <p class="r2-rules">Costs ${RaidM.attemptCost(def, partId, st.stage).tickets}🎫 + ${RaidM.attemptCost(def, partId, st.stage).energy}⚡.</p>
  </div>`;
  overlay.hidden = false;
  liveFetchRaidAllies(def, st.cycle).then(rows=>{ if(!rows.length) return; allies = trenchAllies(def, rows, seed); const el = document.getElementById('tsAllies'); if(el) el.innerHTML = alliesHTML(); });
  overlay.querySelector('#tsClose').onclick = close;
  overlay.onclick = ev=>{ if(ev.target===overlay) close(); };
  overlay.querySelectorAll('[data-row]').forEach(b=> b.onclick = ()=>{
    if(!deckSizeOkOrWarn()) return;
    if(!payRaidAttempt(def, partId, st)) return;
    bumpQuestCounter('raidsJoined', 1);
    const myRow = +b.dataset.row;
    const me = {name: (myProfile && myProfile.name) || 'You', deck: Object.assign({}, myDeckCounts), mine:true};
    const order = [allies[0], allies[1]]; order.splice(myRow, 0, me);
    const T = TrenchM.createTrench({makeSimEngine, defs: getCardDefs(), seed, rows: order.map(o=> ({deck:o.deck, name:o.name, mine:!!o.mine})), cfg, bossName: f.part.name, myRow}).start();
    openTrenchMatch(def, partId, f.part, cfg, T, order, myRow, st.cycle);
  });
}
function leaderCostPoints(d){ return d ? Math.max(0, Number(d.cost) || 0) + 2 * Math.max(0, Number(d.stoneCost) || 0) + 3 * Math.max(0, Number(d.metalCost) || 0) : 0; }
function raidLeaderCapCheck(def, leaderId){
  const cap = raidLeaderCapOf(def), d = leaderId ? getCardDefs()[leaderId] : null, cost = leaderCostPoints(d);
  if(!cap || !d || cost <= cap) return {ok:true, cap, cost};
  return {ok:false, cap, cost, text: TX('ui.raid-leader-too-costly', {cost, cap})};
}
function raidPartBR(def, partId, st){
  if(!def || !def.trench || typeof TrenchM === 'undefined' || !TrenchM || !RaidM) return null;
  const f = RaidM.fightFor(def, st, partId, raidStageOpts()); if(!f || f.locked || f.defeated) return null;
  const key = [def.id, partId, st.cycle, f.stage || '', RaidM.bossHpBonus ? RaidM.bossHpBonus(def, st).bonus : 0, JSON.stringify(def.tuning || {})].join('|');
  if(raidBRCache.has(key)) return raidBRCache.get(key);
  let out = null;
  try{ const b = buildRaidFullFight(def, partId, f, st, {rng: seededRng(1), rand: seededRng(7), recordEvents:false, allies: [], myDeck: {}});
    const ds = (def.allyDecks || []).filter(d=> d.deck && Object.keys(d.deck).every(id=> getCardDefs()[id]));
    const ally = ds.length ? ds.reduce((t, d, i)=>{ const a = raidAllyOf({name: d.name, deck: d.deck}, i % 2); a.leaderId = raidAllyLeaderOf(a); return t + raidAllyBR(a); }, 0) / ds.length : 0;
    out = {boss: raidBossBR(def, f, b), allyAvg: Math.round(ally)}; }catch(e){ out = null; }
  if(raidBRCache.size > 40) raidBRCache.clear(); raidBRCache.set(key, out); return out;
}
function raidBossCommons(m, events){
  if(!m || !m.raidFull || m.over || !(m.raidCommonPool||[]).length || !RaidM || !RaidM.bossReinforce) return;
  const got = RaidM.bossReinforce(m.engine, m.players[2], m.raidCommonPool, m.raidRand || Math.random  , Object.assign({}, ((m.raidDef || {}).tuning || {}).reinforce || {}, {round: m.round}));
  if(!got.length) return;
  got.forEach(g=>{ g.card.bossCommon = true; });
  (events || []).push({type:'raidCommons', side:'B', defIds: got.map(g=> g.defId), rows: got.map(g=> g.row), uids: got.map(g=> g.card.uid)});
}
function raidStaggerMs(){ return Math.max(18, Math.round((raidLowFx() ? RAID_COLUMN_STAGGER_LOW_MS : RAID_COLUMN_STAGGER_MS) / raidSpeedOf())); }
function raidStrikeEv(ev){
  if(!ev) return false;
  if(ev.type === 'fieldTick') return ev.field === 'volleyHit' || ev.field === 'volleyCastle';
  if(ev.type !== 'hit' && ev.type !== 'hitHQ' && ev.type !== 'evaded') return false;
  return ev.attUid != null && !ev.ranged && !ev.sweep && !ev._cleave && ev.forkSwing == null && !ev.quake && !ev.pounce && !ev._bolt && !ev.source;
}
function raidStrikerOf(ev){ return String(ev && ev.type === 'fieldTick' ? ev.fromUid : ev && ev.attUid); }
function raidSmackKind(round, a){ const n = Math.floor((round|0) / Math.max(1, (a && a.every)|0 || 1)); return n % 2 === 1 ? 'column' : 'row'; }
function raidScrollToHand(m){
  if(!m || m._handScrolled) return; m._handScrolled = true;
  let userMoved = false; const evs = ['wheel', 'touchstart', 'keydown', 'mousedown'], onUser = ()=>{ userMoved = true; };
  const done = ()=> evs.forEach(t=> window.removeEventListener(t, onUser, true));
  evs.forEach(t=> window.addEventListener(t, onUser, {capture:true, passive:true}));
  const y0 = window.scrollY;
  setTimeout(()=>{
    const hand = document.getElementById('handStrip') || document.querySelector('.hand-area');
    if(!hand || matchState !== m || userMoved || Math.abs(window.scrollY - y0) > 4){ done(); return; }
    let sc = hand.parentElement; while(sc && sc !== document.body && !(sc.scrollHeight > sc.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
    const page = !sc || sc === document.body, el = page ? (document.scrollingElement || document.documentElement) : sc;
    const view = page ? {top:0, bottom: window.innerHeight} : sc.getBoundingClientRect(), r = hand.getBoundingClientRect();
    const need = r.bottom + 12 - view.bottom; if(need <= 1){ done(); return; }
    const from = el.scrollTop, to = Math.min(el.scrollHeight - el.clientHeight, from + Math.min(need, Math.max(0, r.top - view.top - 8)));
    if(to <= from + 1){ done(); return; }
    m._handScrollTo = to;
    if(reducedMotion()){ el.scrollTop = to; done(); return; }
    const t0 = performance.now(), D = 600, ease = t=> t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
    const step = now=>{ if(userMoved || matchState !== m){ done(); return; } const k = Math.min(1, (now - t0) / D); el.scrollTop = from + (to - from) * ease(k); if(k < 1) requestAnimationFrame(step); else done(); };
    requestAnimationFrame(step);
  }, 260);
}
function raidRankEmblemHTML(rank, won, size){
  if(!rank) return '';
  const tip = won ? TX('results.raid-rank-won-tip') : TX('results.raid-rank-tip'), big = ['S', 'SS', 'SSS'].includes(rank);
  const curls = [0, 45, 90, 135, 180, 225, 270, 315].map(a=> `<path transform="rotate(${a} 60 60)" d="M60 3 C67 7 68 15 62 19 C58 21 55 17 58 14"/>`).join('');
  return `${size === 'md' ? '' : '<div class="re-row">'}<span class="raid-emblem rank-${escapeAttr(rank)} re-${size === 'md' ? 'md' : 'lg'}${won ? ' is-won' : ''}${big ? ' is-high' : ''}" role="img" title="${escapeAttr(tip)}" aria-label="${escapeAttr(TX('results.raid-rank', {rank}))}">
    <i class="re-glow" aria-hidden="true"></i>${big ? '<i class="re-shock" aria-hidden="true"></i>' : ''}
    <svg class="re-ring" viewBox="0 0 120 120" aria-hidden="true"><circle class="re-ring-outer" cx="60" cy="60" r="50"/><circle class="re-ring-inner" cx="60" cy="60" r="43"/><circle class="re-ring-dots" cx="60" cy="60" r="46.5"/><g class="re-curls">${curls}</g></svg>
    <span class="rank-hex re-hex rank-${escapeAttr(rank)}" aria-hidden="true"><i></i><b>${escapeHtml(rank)}</b></span>
    ${won ? '<i class="re-crest" aria-hidden="true">✦</i>' : ''}
  </span>${size === 'md' ? '' : '</div>'}`;
}
function raidDamageCalcHTML(m){
  if(!m || m.raidBrambleDealt == null) return '';
  const n = Number(m.raidDamageDealt) || 0, fmt = v=> Math.round(Number(v) || 0).toLocaleString(raidLocale());
  let t, cap = '';
  if(m.raidOverwhelmed) t = TX('results.nv-raid-calc-win', {n: fmt(n)});
  else {
    const mult = m.raidRankMult || 1, raw = Math.round(Math.round(m.raidBrambleDealt * m.raidPerHp) * mult);
    t = mult !== 1 ? TX('results.nv-raid-calc-rank', {dealt: fmt(m.raidBrambleDealt), per: fmt(m.raidPerHp), mult: String(mult), rank: m.raidRank, n: fmt(n)})
      : TX('results.nv-raid-calc', {dealt: fmt(m.raidBrambleDealt), per: fmt(m.raidPerHp), n: fmt(n)});
    if(raw > n) cap = TX('results.nv-raid-capped', {cap: fmt(n)});
  }
  return `<span class="nv-raid-calc" title="${escapeAttr(TX('results.nv-raid-calc-tip'))}">${escapeHtml(t)}${cap ? ` <small class="nv-raid-cap">${escapeHtml(cap)}</small>` : ''}</span>`;
}
function renderRaidSubTab(body){
  try{ if(loadDialogueFlags()['raidgate_note']) setDialogueFlag('raidgate_note', false); }catch(e){}
  const wrapEl = document.getElementById('appWrap');
  if(wrapEl) wrapEl.classList.remove('wide-map');
  body.innerHTML = `
    ${(RaidM && activeRaidDef()) ? (raidView === 'raid' ? raidPanelHTML() : raidHubHTML()) : offlineRaidPanelHTML()  }
    ${ONLINE_RAID_VISIBLE ? `<details class="online-raid-details"><summary>🌐 Online Raid (needs sign-in)</summary><div id="onlineRaidBody"></div></details>` : ''}
    <section class="rh-later"><h3>${escapeHtml(TX('ui.uiswarm1-raid-later'))}</h3>
      <ul>${RAID_PREVIEWS.map(p=> `<li title="${escapeAttr(p.blurb)}"><i aria-hidden="true">${p.icon}</i><span>${p.name}</span></li>`).join('')}</ul>
    </section>`; 
  const onlineBody = document.getElementById('onlineRaidBody');
  if(onlineBody) renderOnlineRaidPanel(onlineBody);
  const orBtn = document.getElementById('offlineRaidFightBtn');
  if(orBtn) orBtn.addEventListener('click', startOfflineRaidMatch);
  if(raidView === 'raid') wireRaidPanel(); else wireRaidHub(body);
}
function starterTopUpList(cfg){ const t = cfg && Array.isArray(cfg.starterTopUp) ? cfg.starterTopUp : null;
  return !t || JSON.stringify(t) === JSON.stringify(PG_STARTER_TOP_UP) ? STARTER_CFG_DEFAULT.starterTopUp : t; }
function applyCloudTutorialCfg(r){
  if(r.deleted || !r.data || !r.data.cfg) tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT);
  else tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT, r.data.cfg);
  saveTutorialCfg();
}
function tutorialLeaderJoin(m){
  if(!m || matchState !== m || m.over || !m.pendingLeaderId) return;
  const id = m.pendingLeaderId, d = getCardDefs()[id] || {name:TX('tutorial.your-leader'), icon:'👑'};
  let ov = document.getElementById('npcPromptOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'npcPromptOverlay'; ov.className = 'modal-overlay npc-prompt-overlay'; document.body.appendChild(ov); }
  ov.innerHTML = `<div class="npc-prompt" role="dialog" aria-modal="true" aria-label="${escapeAttr(d.name)}">
    <div class="npc-face">${d.art ? `<img src="${d.art}" alt="">` : `<span>${d.icon||'👑'}</span>`}</div>
    <div class="npc-body"><b class="npc-name">${escapeHtml(d.name)}</b>
      <p>${TX('tutorial.you-look-like-you-need-help')}</p>
      <button type="button" class="btn primary" id="npcPromptOk">${TX('tutorial.okay')}</button></div></div>`;
  ov.hidden = false;
  try{ SoundKit.unlock && SoundKit.unlock(); }catch(e){}
  const ok = document.getElementById('npcPromptOk'); setTimeout(()=>{ try{ ok.focus(); }catch(e){} }, 30);
  ov.onkeydown = ev=>{ if(ev.key === 'Escape'){ ev.preventDefault(); ev.stopPropagation(); } };
  ok.onclick = ()=>{
    ov.hidden = true; ov.innerHTML = '';
    if(matchState !== m || m.over) return;
    m.leaderDefId = id; m.pendingLeaderId = null;
    const wrap = document.getElementById('leaderWidgetWrap');
    if(wrap){ wrap.innerHTML = leaderWidgetHTML(m); try{ wireLeaderWidget(); }catch(e){} wrap.classList.remove('is-new-slot'); void wrap.offsetWidth; wrap.classList.add('is-new-slot'); setTimeout(()=> wrap.classList.remove('is-new-slot'), 2400); }
    try{ SoundKit.leaderFanfare && SoundKit.leaderFanfare(); }catch(e){}
    setTimeout(()=>{ if(matchState !== m) return; const w = document.getElementById('leaderWidget'); if(!w) return;
      try{ markCoachSeen('leader'); }catch(e){}
      if(m.mode === 'tutorial'){ maybeShowCoachTip(); return; }
      showCoachTip({id:'leader-slot', text:TX('coach.your-leader-goes-here-you-always')}, w); }, 1500);
  };
}
function ssFlyTile(t, br, vars){
  const r = t.getBoundingClientRect();
  const fly = t.cloneNode(true); fly.classList.add('ss-fly'); fly.setAttribute('aria-hidden', 'true');
  Object.assign(fly.style, {position:'fixed', left:r.left+'px', top:r.top+'px', width:r.width+'px', height:r.height+'px', margin:'0', zIndex:'10050', pointerEvents:'none'});
  document.body.appendChild(fly);
  gsap.set(t, {opacity:0});
  const done = vars.onComplete;
  gsap.to(fly, Object.assign({}, vars, {x: br.left + br.width/2 - (r.left + r.width/2), y: br.top + br.height/2 - (r.top + r.height/2),
    onComplete:()=>{ fly.remove(); done && done(); }}));
}
function tutorialMarkLevel0(id, c){
  if(typeof tutorialCopyKeepsLevel === 'function' && tutorialCopyKeepsLevel(id)) return;
  const d = copyBaseDef(id); if(!d || !c) return;
  c.level = 0; c.tut = 1; if(cardBaseLevel(d) > 0) c.hatch = 1;
}
function isFactionPoolDef(d){ const s = d && cardSourceOf(d); return !!(s && s.kind === 'pack' && (parseInt(s.tier, 10) || 1) === 11); }
function factionCopyLevel0(id){
  try{ if(!FACTION_COPY_LEVEL0 || !copyModelOn()) return; const d = copyBaseDef(id); if(!isFactionLevel0Def(d)) return;
    const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    if(a.slice(0, -1).some(x=> x && copyLevel(id, x) > 0) || (myCardLevels[id] | 0) > cardBaseLevel(d)) return;
    c.level = 0; c.lv0 = 1; if(cardBaseLevel(d) > 0) c.hatch = 1;
    tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
}
function isEggChoiceDef(d){ return !!(isBabyLevelDef(d) && d.hatchInto); }
function lossTitle(m){
  try{ const h = m.players[2].hq; if(h.hp / h.maxHp <= 0.25) return TX('results.better-luck-next-time'); }catch(e){}
  return 'Defeat!';
}
function pickGladiatorLeader(deckCounts, preferredId, targetPower){
  const defs = getCardDefs();
  if(preferredId && defs[preferredId]) return {defId:preferredId, fromDeck:false};
  let best = null, bestScore = -Infinity;
  const target = targetPower ? targetPower*1.15 : null;
  Object.keys(deckCounts||{}).forEach(id=>{
    const d = defs[id]; if(!d || !(!d.cardType || d.cardType === 'unit') || !(deckCounts[id]>0)) return;
    const p = gladiatorPower(d);
    const score = target==null ? p + (d.attack||0)/100 : -Math.abs(p - target) + p/1000;
    if(score>bestScore){ bestScore = score; best = id; }
  });
  return best ? {defId:best, fromDeck:true} : null;
}
function takeFightTicket(mode, nodeKey){
  try{ if(typeof cheat2FightStart === 'function') cheat2FightStart(typeof myDeckCounts !== 'undefined' ? myDeckCounts : null); }catch(e){}
  const key = mode + '|' + (nodeKey||''); const t = fightTickets[key];
  if(!t || t.pending || !t.id) return null;
  delete fightTickets[key];
  forcedNextSeed = t.seed;
  return t.id;
}
function fightPayTake(id){ const v = fightPayRead(); if(!v[id]) return false; delete v[id]; fightPayPut(v); return !fightPayRead()[id]; }
function dungeonChipHTML(m){ const d = m && m.dungeon; if(!d) return ''; return `🗝️ ${_t('Bramble')} ${d.wave + 1}/${d.waves.length}${d.wave < d.waves.length - 1 ? ` · ${Math.max(0, d.cfg.roundLimit - (m.round - d.startRound))} ${_t('rounds left')}` : ''}`; }
function dungeonWaveVfx(m){
  const d = m.dungeon; if(!d) return;
  try{ battleToast(`🗝️ ${_t('A new bramble rises')}: ${d.wave + 1}/${d.waves.length}${d.lastCarry ? ` (+${d.lastCarry} ${_t('Health carried over')})` : ''}`, 'ok', 'wave'); }catch(e){}
  try{ SoundKit.bossRumble && SoundKit.bossRumble(); }catch(e){}
  const castle = document.querySelector('[data-hq="B"]'); if(castle){ castle.classList.remove('castle-pop'); void castle.offsetWidth; castle.classList.add('castle-pop'); }
  (d.justSpawned||[]).forEach((uid, i)=>{ const el = boardCardEl(uid); if(!el || typeof gsap === 'undefined' || reducedMotion()) return;
    gsap.fromTo(el, {y: -260, opacity: 0, rotation: (i % 2 ? 6 : -6)}, {y: 0, opacity: 1, rotation: 0, duration: .9, delay: .15 + i*.18, ease: 'power3.out', clearProps: 'transform,opacity'}); });
  d.justSpawned = null;
}
function bosslvl1LevelOf(e){ let l = 0; while(l < 10 && e >= bosslvl1StepDust(l)){ e -= bosslvl1StepDust(l); l++; } return l >= 10 ? 10 : Math.round((l + e / bosslvl1StepDust(l)) * 100) / 100; }
function expeditionFoeNode(run){
  const R = BramblewoodRogue, p = run.pending, f = p && p.foe; if(!f) return null;
  if(f.ghost != null){ const [lo, hi] = R.EX.ACT_MAPS[run.act - 1], m = mainConquestMaps()[lo + Math.floor((hi - lo + 1) * (Math.max(1, run.row) - 1) / 3)]; if(!m) return null;
    const node = {key: 'rival', kind: 'skirmish', name: TX('ui.ex-rival'), deck: BramblewoodGhosts.generateGhostDeck(referenceBaseDefs(), f.ghost, p.seed >>> 0), enemyLevel: R.armyLevel(run)};
    NODE_MAP_HINT.set(node, m.id); return {mapId: m.id, node}; }
  const find = g=>{ const m = g && CONQUEST_MAPS.find(x=> x.id === g.id), node = m && (m.nodes || []).find(n=> n.key === g.node); return node ? {mapId: m.id, node} : null; };
  return find(f) || find(R.foeFor({road: R.roadFrom(mainConquestMaps(), ()=> [])}, run, p.kind, run.row, run.lane));
}
function expeditionV4Deal(engine, f, stats, events){
  const P = {1: engine.newPlayer(1, f.A.deck, f.castle(f.hpA)), 2: engine.newPlayer(2, f.B.deck, f.castle(f.hpB))}, side = id=> id === 1 ? 'A' : 'B';
  if(f.boss){ Object.assign(P[2].hq, f.hqB); if(f.hqB.shieldLayers) P[2].hq.shieldLayers = f.hqB.shieldLayers.slice(); if(f.B.openingExtra) P[2].openingExtra = f.B.openingExtra; P[2].loopCards = []; }
  if(f.B.leader){ P[2].reserveLeaders = [f.B.leader]; P[2].leaderPlan = true; } else if(f.B.reserve && f.B.reserve.length) P[2].reserveLeaders = f.B.reserve.slice();
  [[1, f.fmA, f.fmB, f.me], [2, f.fmB, f.fmA, f.foe]].forEach(([id, fm, other, s])=>{ const pl = P[id];
    if(fm.arm) pl.hqArmor = (pl.hqArmor || 0) + fm.arm; if(fm.sh){ pl.hq.shield = (pl.hq.shield || 0) + fm.sh; pl.hq.maxShield = Math.max(pl.hq.maxShield || 0, pl.hq.shield); }
    if(fm.lumber) pl.lumber = (pl.lumber || 0) + fm.lumber;
    engine.draw(pl, Math.max(1, 3 + (fm.draw || 0) - (other.foeHand || 0)), side(id), stats, events);
    if(s) applyPerkRanks(BramblewoodRogue.relicRanks(s), engine, pl, stats); });
  if(f.boss && f.node.rules && f.node.rules.actions > 1 && engine.applySecondPlayerBonus) engine.applySecondPlayerBonus(P[2], 'B', stats, events);
  return P;
}
function peopleOfDeck(deck){
  const defs = getCardDefs(), tally = {};
  let otters = 0;
  Object.entries(deck||{}).forEach(([id, n])=>{ const d = defs[id]; if(d && (d.archetypes||[]).includes('Otter')) otters += n; });
  Object.entries(deck||{}).forEach(([id, n])=>{
    const d = defs[id]; if(!d) return;
    peopleOfCard(d).forEach(p=>{
      if(p==='legion' && !(d.archetypes||[]).includes('Otter') && !otters) p = 'deep';
      tally[p] = (tally[p]||0) + n;
    });
  });
  const best = Object.entries(tally).sort((a,b)=> b[1]-a[1])[0];
  return best ? best[0] : 'folk';
}
function rv2Update(ov){
  ov.querySelectorAll('.pk1-mc-sec.has-rv1').forEach(sec=>{
    let x = 0, y = 0, xu = 0, yu = 0, un = 0;
    sec.querySelectorAll('.rv1-tile').forEach(t=>{ if(t.dataset.rvKind === 'added' || t.dataset.rvKind === 'egg' || t.dataset.rvBaby === '1') return;
      const want = t.dataset.rvKind === 'chosen' ? !t.classList.contains('is-flipped') : t.classList.contains('is-flipped'); if(!want) return;
      const c = t.dataset.rvCarried === '1'; if(c) y++; else x++; if(t.dataset.rvUnlikely === '1'){ un++; return; } if(c) yu++; else xu++; });
    const tg = sec.dataset.rvN ? {n: +sec.dataset.rvN, m: +sec.dataset.rvM} : null, txt = rv2CountText(x, y, tg) + (un ? ' · ' + TX('ui.ui13-count-wo-unlikely', {counts: rv2CountText(xu, yu, tg)}) : '');
    ov.querySelectorAll(`[data-rv2-count="${sec.dataset.rvI}"] .rv2-ct`).forEach(el=>{ el.textContent = txt; });
  });
}
function ui32FxMap(fx){ const m = {}; if(typeof eng35Expand === 'function') fx = eng35Expand(fx); Object.keys(fx || {}).forEach(k=>{ if(k === 'triggers' || k === 'hatchling') return;   const v = fx[k]; if(v === false || v == null || v === 0) return; m[k] = v === true ? 1 : (Number(v) || 1); }); return m; }
function ui32SkillText(m){ const ks = Object.keys(m); if(!ks.length) return TX('ui.ui32-no-skills'); return ks.map(k=>{ const p = skillDefOf(k); return (p && p.label ? p.label : k) + (m[k] > 1 ? ' ' + m[k] : ''); }).join(', '); }
function ui24McRecs(mapId, defs){
  const m = mpMapById(mapId); if(!m) return [];
  const out = [];
  SKILL_RECS.forEach(r=>{ if(r.mapName !== m.name || !r.fx) return; const d = defs[r.card];
    const have = new Set(d ? ui18CardSkillKeys(d).map(x=> x.key) : []);
    Object.keys(r.fx).forEach(k=>{ const p = skillDefOf(k); if(!p || have.has(k)) return; out.push({key: k, p, card: d ? (d.name || r.cardName) : r.cardName, why: r.why, fx: r.fx}); }); });
  return out;
}
function ui28SugPillHTML(tip, isNew){ const t = isNew ? TX('ui.fp1-sug-new-tip') + ' · ' + tip : tip;
  return ` <i class="ui28-sug${isNew ? ' is-sug-new' : ''}" title="${escapeAttr(t)}" aria-label="${escapeAttr(t)}">${escapeHtml(TX(isNew ? 'ui.fp1-sug-new' : 'ui.ui28-suggested'))}</i>`; }
function ui30SuggTilesHTML(sugg, shown, early, arr){
  if(!sugg || !sugg.size) return ''; let h = '';
  sugg.forEach((why, key)=>{ if(shown.has(key)) return; const p = skillDefOf(key); if(!p) return; let text = ''; try{ text = ui19McSkillText({key, fx: {[key]: true}}); }catch(e){}
    const ctx = TX('ui.ui30-sugg-missing') + (why ? ' (' + why + ')' : '');
    h += `<li class="ui19-sk ui30-sugg-tile${early && !early.has(key) ? ' is-sug-new' : ''}" data-ui19-skill="${escapeAttr(key)}" data-ui30-sugg="1" ${typeof eng35TileAttrs === 'function' ? eng35TileAttrs(key, p.label, text, ctx) : `title="${escapeAttr(p.label + (text ? ': ' + text : '') + (why ? ' (' + why + ')' : ''))}"`}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml((typeof SKILL_ICON !== 'undefined' && SKILL_ICON[key]) || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(p.label)}</b>${ui30SuggPillHTML(key, sugg, early)}</span></li>`;
    if(arr) arr.push({key, html: h.slice(h.lastIndexOf('<li'))}); });
  return h;
}
function skaud1RetireDef(d){ const L = eng35Lib(); return L && L.retireDef && d ? L.retireDef(d) : d; }
function mapui2Range(mapId){
  try{ const n = mapNumberOf(mapId); if(n == null || n < 0) return null; const lv = [referencePlayerLevel(n)], e = EARLY_ENEMY_LEVEL[n];
    if(e) lv.push(...e); else if(n >= ROAD_LEVEL_CURVE.enemySchedule.firstMap) lv.push(roadEnemyScheduleLevel(n, 0), roadEnemyScheduleLevel(n, 1));
    return {lo: Math.floor(Math.min(...lv)), hi: Math.min(MAPUI2_TOP, Math.ceil(Math.max(...lv)))};
  }catch(e){ return null; }
}
function mapskAff(top){
  const score = new Map(), rules = new Set(), fm = typeof MAP_FIELDS_BASE !== 'undefined' && MAP_FIELDS_BASE.maps && MAP_FIELDS_BASE.maps[top];
  if(fm) Object.values(fm.fights || {}).forEach(f=> Object.keys(f.rules || {}).forEach(k=>{ if(f.rules[k]) rules.add(k); }));
  [MAPSK_AFF.biome[MAP_BIOME_OF[top]] || []].concat([...rules].map(r=> MAPSK_AFF.field[r] || [])).forEach(l=> l.forEach((k, i)=> score.set(k, (score.get(k) || 0) + 20 - i)));
  return score;
}
function mapskDecorate(html, cls, pills){ return html.replace('class="ui19-sk', 'class="ui19-sk ' + cls).replace(/<\/span><\/li>$/, (pills || '') + '</span></li>'); }
function ui34CountersOf(key){
  const T = (typeof SKILL_COUNTER_TABLE !== 'undefined' && SKILL_COUNTER_TABLE) || {}, out = [], c = (T.counters || {})[key], st = (T.applies || {})[key];
  if(c) (c.counters || []).forEach(x=> out.push({skill: x.skill, why: x.why, unc: !!x.uncertain}));
  if(st){ const sc = (T.statuses || {})[st]; if(sc) (sc.counters || []).forEach(x=> out.push({skill: x.skill, why: x.why, unc: !!x.uncertain}));
    out.push({skill: 'status:' + st, why: TX('ui.ui34-resist-why', {name: TX('ui.eng36-st-' + st)}), unc: false}); }
  return out;
}
function ui22McMaps(mapId){ const top = mpTopOf(mapId); return mpIsSub(mapId) ? [mpMapById(mapId)] : [mpMapById(top)].concat(mpSubsOf(top)); }
function applyCloudReward3(r){
  const localAt = rw3State.localAt || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) rw3Publish(); }, 4000); return; }
  const d = (!r.deleted && r.data) || {}, o = x=> (x && typeof x === 'object' && !Array.isArray(x)) ? x : {}, lists = x=>{ const out = {}; Object.entries(o(x)).forEach(([k, l])=>{ if(Array.isArray(l)) out[k] = l.filter(i=> typeof i === 'string' && i); }); return out; };
  rw3State = {r: lists(d.r), f: lists(d.f), node: o(d.node), n: o(d.n), localAt: 0};
  try{ localStorage.setItem(RW3_KEY, JSON.stringify(rw3State)); }catch(e){} rw3Refresh();
}
function rw3Commit(){ rw3State.localAt = Date.now(); try{ localStorage.setItem(RW3_KEY, JSON.stringify(rw3State)); }catch(e){} rw3Publish(); rw3Refresh(); }
function rw3FreeRows(defs){ const fi = rw3FightIndex(); return rw3FreeIds(defs).map(id=> ({id, src: rw3FreeSource(id, defs[id], fi)})); }
function ui37Ent(top){ const e = ui37Picks[top] || {}; return {yes: ui37Arr(e.yes), no: ui37Arr(e.no), t: (e.t && typeof e.t === 'object') ? e.t : {}, after: typeof e.after === 'string' ? e.after : ''  , localAt: e.localAt || 0}; }
function mc3Flag(top, id){ return ui37FlagOf(top, id) || (mapNumberOf(top) === 0 && mc3TutSet().has(id) ? 'yes' : ''); }
function mc3Go(v){ if(v === 'T') mc3OpenTutorial(); else pk1OpenMapCards(v); }
function mc3OpenTutorial(){
  const ov = document.getElementById('pk1MapCardsOverlay'); if(!ov || !adminModeEnabled) return;
  const defs = getCardDefs(), decks = mc3DeckCards(), ids = mc3TutList().filter(id=> defs[id] && !defs[id].token && !defs[id].test);
  ids.sort((a, b)=> roadRarityStep(defs[a].rarity) - roadRarityStep(defs[b].rarity) || String(defs[a].name).localeCompare(String(defs[b].name)));
  ui38Css(); ui47Css(); ui37Live = null; mapui2Show = null; ov._ui32Skills = null; ov.oncontextmenu = null;
  const tile = id=> `<div class="ui37-tile ui39-tile" data-ui37-id="${escapeAttr(id)}">${ui39PlainTileHTML(id, defs, '')}<span class="ui37-pills">${[...(decks.get(id) || [])].filter(l=> l.startsWith('T-')).map(l=> `<b class="ui37-from">${l}</b>`).join('')}</span></div>`;
  ov.innerHTML = `<div class="modal pk1-mc-modal" data-ui39="1" role="dialog" aria-modal="true" aria-labelledby="pk1McTitle"><div class="modal-head-row"><h2 id="pk1McTitle">${escapeHtml(TX('ui.pk1-map-cards-title', {name: 'T · ' + TX('tutorial.tutorial')}))}</h2><button type="button" class="modal-close-btn" id="pk1McClose" aria-label="Close">✕</button></div>`
    + `<div class="ui37-head">${mc3MapSelectHTML('T')}</div><p class="mc3-line">${escapeHtml(TX('ui.mc3-tut-line'))}</p><section class="pk1-mc-sec ui39-list"><div class="vis4-mc-row rv1-row ui37-row">${ids.map(tile).join('')}</div></section></div>`;
  ov.hidden = false;
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; };
  ov.onchange = e=>{ if(e.target.matches('[data-mc3-map]')) mc3Go(e.target.value); };
  ov.onclick = e=>{ if(e.target === ov || e.target.closest('#pk1McClose')) return close(); const c = e.target.closest('.rv1-tile .vis4-mc-card'); if(c){ e.stopPropagation(); ui13EditFromGallery(ov, c.closest('.rv1-tile')); } };
  try{ wireRewardZoom(ov); }catch(e){}
}
function ui37MapsData(){
  return mainConquestMaps().filter(m=> !m.reserved).map(m=>{ const e = ui37Ent(m.id); let list = []; try{ list = mpEntry(m.id).cards; }catch(x){} return {id: m.id, n: mapNumberOf(m.id), name: m.name, icon: m.icon || '', list, yes: ui47YesList(m.id)  , no: e.no}; }).filter(x=> x.n != null);
}
function ui39PlainTileHTML(id, defs, why, x){
  const dd = defs[id], pt = dd ? basicPackTierOf(dd) : 0; x = x || {};
  const pack = pt && !(!adminModeEnabled && isCardHiddenForPlayer(dd)) ? `<b class="rv2-pill is-pack" title="${escapeAttr(packTierName(pt) || TX('ui.rw5-where-pack-later'))}">📦 ${escapeHtml(TX('ui.pk1-in-pack', {n: pt}))}</b>` : '';
  return `<span class="rv1-tile is-ui39${x.cls ? ' ' + x.cls : ''}" data-rv-id="${escapeAttr(id)}" data-rv-sec="ui39" data-rv-kind="ui39"${x.attrs || ''}${x.title ? ` title="${escapeAttr(x.title)}"` : ''}>${x.mark || ''}${vis4MapCardTilesHTML([id], defs, {packs: true, large: true, power: true, why})}<span class="rv2-pills">${ui13IsBaby(id, defs) ? `<b class="rv2-pill is-baby" title="${escapeAttr(TX('ui.ui13-tip-baby'))}">${escapeHtml(TX('ui.ui13-tag-baby'))}</b>` : ''}${ux8IsStarter(id, defs) ? `<b class="rv2-pill is-starter" title="${escapeAttr(TX('ui.ux8-tip-starter'))}">${escapeHtml(TX('ui.ux8-tag-starter'))}</b>` : ''}${pack}${rw3PillHTML(id, dd)}${x.pills || ''}</span></span>`;
}
function ar1Save(){ try{ localStorage.setItem(AR1_KEY, JSON.stringify(ar1Local)); }catch(e){} }
function ar1Publish(mapId){
  clearTimeout(ar1Timers[mapId]);
  ar1Timers[mapId] = setTimeout(async ()=>{ try{ if(typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) await cloudWriteCardOverride('__cfg:card-wants:' + mapId, {data: {kind: 'card-wants', mapId, mapNo: mapNumberOf(mapId), wants: ar1WantsOf(mapId)}, deleted: false, deleted_snapshot: null}); }catch(e){} }, 500);
}
function ui44ProsSubs(){ return (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).filter(m=> ui44IsSub(m.id)); }
function ui29Ok(defs){ return id=>{ const d = defs[id]; return !!d && !d.token && !d.test && !d.derivedFrom && !/@(lv|p)\d/.test(id) && (adminModeEnabled || !isEasterEgg(d)); }; }
function ui29LiveIndex(){
  const defs = getCardDefs(), out = {};
  ui29Lists().forEach(x=>{ if(x.adv || !(x.kind === 'shop' || x.kind === 'unsold') || !(x.pool >= 1 && x.pool <= 10)) return; ui29ListCards(x, defs).forEach(id=>{ if(!out[id]) out[id] = x.plan; }); });
  return out;
}
function packfac1Outside(defs){
  const ok = ui29Ok(defs), out = [];
  Object.keys(defs).forEach(id=>{ if(!ok(id)) return; const s = cardSourceOf(defs[id]); if(s.kind === 'pack' && Number(s.tier) === 11) return; out.push(id); });
  return out;
}
function packfac1SkillsHTML(l, live, defs){
  const rows = ui19McSkillRows(live, defs).filter(r=> skillDefOf(r.key)), outRows = new Map(ui19McSkillRows(packfac1Outside(defs), defs).map(r=> [r.key, r.ids.length]));
  if(!rows.length) return '';
  const lab = r=> String(skillDefOf(r.key).label), tile = r=>{ const n = outRows.get(r.key) || 0, p = skillDefOf(r.key);
    const pill = n ? ` <i class="ui35-pill is-faction-also" data-packfac1-also="${n}" title="${escapeAttr(TX('ui.packfac1-also-tip', {n}))}">${escapeHtml(TX('ui.packfac1-also', {n, s: n === 1 ? '' : 's'}))}</i>` : '';
    return `<li class="ui19-sk ${n ? 'is-carried' : 'is-new'}" data-ui19-skill="${escapeAttr(r.key)}" data-packfac1="${n ? 'carried' : 'only'}" ${eng35TileAttrs(r.key, p.label, ui19McSkillText(r), TX('ui.ui19-mc-count', {n: r.ids.length, total: live.length}))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[r.key] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(p.label)}</b>${pill}</span></li>`; };
  const un = r=> outRows.get(r.key) ? 0 : 1;
  rows.sort((a, b)=> un(b) - un(a) || b.ids.length - a.ids.length || lab(a).localeCompare(lab(b))); const only = rows.filter(r=> !outRows.get(r.key)).length;
  return `<section class="pk1-mc-sec rv2-panel ui29-sec ui19-mc-skills" data-ui29-sec="skills" data-packfac1-only="${only}"><h3>${escapeHtml(TX('ui.ui19-mc-skills'))} <small>${rows.length}</small> <small>${escapeHtml(TX('ui.packfac1-only-n', {n: only}))}</small></h3><p class="uiq2-legend"><span class="is-new">${escapeHtml(TX('ui.packfac1-leg-only'))}</span><span class="is-carried">${escapeHtml(TX('ui.packfac1-leg-also'))}</span></p><ul class="ui19-sk-list">${rows.map(tile).join('')}</ul></section>`;
}
function ui29Draw(ov, key, keepPicker){
  const L = ui29Lists(), l = L.find(x=> x.key === key) || L[0]; if(!l) return;
  ov.dataset.ui29Cur = l.key;
  const nav = ov.querySelector('#ui29Nav'), main = ov.querySelector('#ui29Main'); if(!nav || !main) return;
  nav.innerHTML = ui29NavHTML(l.key);
  const keep = main.scrollTop; main.innerHTML = ui29MainHTML(l); if(keepPicker) main.scrollTop = keep;
  if(!keepPicker) ov.querySelectorAll('.ff9-picker').forEach(e=> e.remove());
  const ad = main.querySelector('#ui29Add'); if(ad) ad.onclick = ()=> ui29OpenPicker(ov, l);
  try{ wireRewardZoom(main); }catch(e){}
  try{ const on = nav.querySelector('.is-on'); if(on && on.scrollIntoView && nav.scrollWidth > nav.clientWidth) on.scrollIntoView({block: 'nearest', inline: 'center'}); }catch(e){}
}
function flairLairNodeHTML(){ return '<span class="fl1-node-ring" aria-hidden="true"></span><span class="fl1-node-crown" aria-hidden="true">👑<i>🔥</i></span>'; }
function flairLairEntranceHTML(){ return '<span class="fl1-entry-ring" aria-hidden="true"></span><span class="fl1-entry-crown" aria-hidden="true">👑</span>'; }
function flairLairBannerHTML(){ return `<div class="fl1-banner" aria-hidden="true"><span class="fl1-kicker">${escapeHtml(TX('ui.fl1-kicker'))}</span><b class="fl1-title">${escapeHtml(TX('ui.fl1-title'))}</b><span class="fl1-sub">${escapeHtml(TX('ui.fl1-sub'))}</span></div>`; }
function ccLevel1(d){ if(cardBaseLevel(d) >= 1) return d; const s = statsAtLevel(d, 1); return Object.assign({}, d, {attack: s.attack, health: s.health}); }
function decoDefaults(){ return {card:'', finish:'ice', frame:'default', rarity:'', biome:'auto', palette:'default', op:0.45, hue:0, sat:1, lines:0.9, angle:115, glare:1}; }
function decoLoad(){ try{ return Object.assign(decoDefaults(), JSON.parse(localStorage.getItem(DECO_KEY)||'{}')); }catch(e){ return decoDefaults(); } }
function decoGradient(st){
  const pal = DECO_PALETTES[st.palette]; if(!pal || !pal.stops) return '';
  const n = pal.stops.length - 1; return `repeating-linear-gradient(${st.angle}deg, ${pal.stops.map((c, i)=> `${c} ${Math.round(i*36/n)}%`).join(', ')})`;
}
function sandboxResolveRound(){
  const m = matchState; if(!m || m.mode!=='sandbox' || m.resolving || m.over) return;
  resolveRound();
}
function testKitSavePrefs(){
  if(!testKit) return;
  try{ localStorage.setItem(TESTKIT_PREFS_KEY, JSON.stringify({sel:testKit.sel, attack:testKit.attack, health:testKit.health, dmgType:testKit.dmgType, skills:testKit.skills, extraEffects:testKit.extraEffects, triggers:testKit.triggers, others:testKit.others, speed:testKit.speed})); }catch(e){}
}
function testKitSkillDefs(){ return Registry.skills().filter(sd=> TESTKIT_SKILL_KINDS.has(sd.kind) && !sd.retired); }
function testKitStatusHTML(){
  const m = matchState;
  const pending = testKit.pendingReset ? `<div class="tk-pending">↻ Applying after this round…</div>` : '';
  const tally = Object.keys(testKit.counts).map(k=>`${escapeHtml(k)} ×${testKit.counts[k]}`).join(' · ');
  const subj = getCardDefs()[testKit.sel];
  return `<div class="tk-status-main"><b>Field #${testKit.fieldNo}</b> · ${subj?escapeHtml(subj.name):''} <span class="tk-subject-key">(gold ring)</span></div>
    <div class="tk-status-sub">Round ${testKit.round}${testKit.stall?` · idle ${testKit.stall}/${TESTKIT_STALL_ROUNDS}`:''}${testKit.running?'':' · ⏸ paused'}</div>
    ${testKit.lastReason?`<div class="tk-status-sub">Last reset: ${escapeHtml(testKit.lastReason)}</div>`:''}
    ${tally?`<div class="tk-status-sub">${tally}</div>`:''}${pending}`;
}
function testKitPanelHTML(){
  const isTest = testKit.sel===TESTKIT_CARD_ID;
  return `<aside class="testkit-panel" id="testKitPanel" aria-label="Test Kit controls">
    <div class="tk-head"><h2>🧪 Test Kit</h2></div>
    <div class="tk-transport" id="tkTransport">${testKitTransportHTML()}</div>
    <div class="tk-status" id="tkStatus" aria-live="polite">${testKitStatusHTML()}</div>
    ${testKitManualHTML()}
    <section class="tk-section">
      <h3>Card under test</h3>
      <div class="tk-combo">
        <input data-text-filter autocomplete="off" type="search" id="tkSearch" placeholder="Filter cards…" value="${escapeAttr(testKit.search)}" role="combobox" aria-controls="tkOptions" aria-expanded="true">
        <div class="tk-options" id="tkOptions" role="listbox" aria-label="Cards">${testKitPickerRowsHTML()}</div>
      </div>
      <div id="tkSummary">${isTest ? '' : testKitSelectedSummaryHTML()}</div>
      ${isTest ? '' : `<button type="button" class="btn small" id="tkCloneBtn" title="Copy this card's stats and skills into the Test Card so you can tweak them">✏️ Tweak as Test Card</button>`}
    </section>
    ${isTest ? `<section class="tk-section" id="tkTestEditor">
      <h3>Test Card</h3>
      <div class="tk-stat-row">
        <label>⚔ Attack <input type="number" id="tkAtk" min="0" value="${testKit.attack}"></label>
        <label>❤ Health <input type="number" id="tkHp" min="1" value="${testKit.health}"></label>
        <label>Damage <select id="tkDmg">${Registry.damageTypes().map(t=>`<option value="${t}" ${testKit.dmgType===t?'selected':''}>${t}</option>`).join('')}</select></label>
      </div>
      ${Object.keys(testKit.extraEffects||{}).length ? `<div class="tk-extra">+ copied extras: ${Object.keys(testKit.extraEffects).map(escapeHtml).join(', ')} <button type="button" class="tk-link" id="tkClearExtra">clear</button></div>` : ''}
      <div class="tk-skill-head"><span>Skills <small id="tkSkillCount">(${Object.keys(testKit.skills).length} on)</small></span>${Object.keys(testKit.skills).length?'<button type="button" class="tk-link" id="tkClearSkills">clear all</button>':''}</div>
      ${testKitTourHTML()}
      <input data-text-filter autocomplete="off" type="search" id="tkSkillSearch" placeholder="Filter skills…" value="${escapeAttr(testKit.skillSearch)}">
      <div class="tk-skills" id="tkSkills">${testKitSkillListHTML()}</div>
      ${testKitTriggersHTML()}
    </section>` : ''}
    <section class="tk-section">
      <h3>Everyone else</h3>
      <div class="tk-seg" role="radiogroup" aria-label="Other cards">
        <button type="button" class="tk-speed-btn ${testKit.others==='random'?'is-on':''}" role="radio" aria-checked="${testKit.others==='random'}" data-tkothers="random">🎲 Random cards</button>
        <button type="button" class="tk-speed-btn ${testKit.others==='dummy'?'is-on':''}" role="radio" aria-checked="${testKit.others==='dummy'}" data-tkothers="dummy">🎯 Training dummies</button>
      </div>
      <p class="tk-hint">1 ally + 3 enemies around your card. Brambles are practice walls (they never fall). The field resets when your card dies, everything else dies, nothing changes for ${TESTKIT_STALL_ROUNDS} rounds, or after ${TESTKIT_ROUND_CAP} rounds.</p>
    </section>
  </aside>`;
}
function scrollKeyOf(el, root){ if(el.id) return '#' + el.id; const cls = (el.className && typeof el.className === 'string') ? el.className.trim().split(/\s+/)[0] : el.tagName; const all = [...root.querySelectorAll(el.id ? '#' + el.id : '.' + cls)]; return '.' + cls + ':' + all.indexOf(el); }
function testKitRerenderPanel(focusId){
  const old = document.getElementById('testKitPanel'); if(!old) return;
  const saved = captureScrolls(old);
  const sel = focusId && document.getElementById(focusId); const caret = sel && sel.selectionStart;
  const tmp = document.createElement('div'); tmp.innerHTML = testKitPanelHTML();
  old.replaceWith(tmp.firstElementChild);
  wireTestKitPanel();
  const panel = document.getElementById('testKitPanel'); restoreScrolls(panel, saved);
  if(focusId){ const f = document.getElementById(focusId); if(f){ f.focus({preventScroll:true}); try{ if(caret!=null) f.setSelectionRange(caret, caret); }catch(e){} } }
}
function testKitTourHTML(){
  const all = testKitSkillDefs(), i = testKit.tour, cur = i >= 0 && all[i];
  return `<div class="tk-tour"><span class="tk-tour-label">One at a time</span><button type="button" class="btn small" id="tkTourPrev" aria-label="Previous skill">◀</button><span class="tk-tour-name">${cur ? `${i+1}/${all.length} · ${escapeHtml(cur.label)}` : `${all.length} skills`}</span><button type="button" class="btn small" id="tkTourNext" aria-label="Next skill">▶</button></div>`;
}
function closeEffectsLibrary(){
  if(!fxLib) return;
  if(fxLib.busy){ fxLib.pending = closeEffectsLibrary; fxLib.token++; return; }
  fxlSweep(); fxLib.token++;
  matchDefsOverlay = {}; invalidateCardDefs();
  if(matchState && matchState.fxLib){ matchState = null; }
  try{ if(battleWeather){ battleWeather.destroy(); battleWeather = null; } }catch(e){}
  const root = document.getElementById('view-play'); if(root) root.classList.remove('fxlib-mode');
  fxLib = null;
  switchTab('admin');
}
function packsetRecompute(){
  const st = packsetState, defs = getCardDefs(); st.tiers = {};
  if(!(st.cuts && Object.keys(st.cuts).length) && !(st.yes || []).length) return;
  Object.keys(PACKSET_PANELS).forEach(pk=>{ const m = packsetModel(pk), starts = packsetStarts(pk, m.seq), P = PACKSET_PANELS[pk];
    m.seq.forEach((x, i)=>{ let j = 0; while(j + 1 < starts.length && i >= starts[j + 1]) j++; const d = defs[x.id]; if(d && (basicPackTier0(d) || (st.yes || []).includes(x.id))) st.tiers[x.id] = P.tiers[j]; }); });
}
function ui17OverviewSince(now){
  const d = new Date(now); d.setHours(0, 0, 0, 0);
  return {online: new Date(now - UI17_ONLINE_MIN * 60000).toISOString(), hour: new Date(now - 3600e3).toISOString(),
    day: new Date(now - 86400e3).toISOString(), week: new Date(now - 7 * 86400e3).toISOString(), today: d.toISOString()};
}
function ui17NeedsSql(err){ const t = String((err && (err.code + ' ' + err.message)) || err || ''); return /PGRST202|42883|does not exist|not find the function|schema cache/i.test(t); }
async function ui17LoadOverview(client){
  const now = Date.now(), since = ui17OverviewSince(now), d = {at: now, net: Object.assign({}, ui17Net())};
  d.build = (typeof BUILD_ID !== 'undefined' && !String(BUILD_ID).startsWith('__')) ? BUILD_ID : 'dev';
  try{ d.presence = (typeof Social !== 'undefined' && Social.presence && Social.online) ? Social.online.size : null; }catch(e){ d.presence = null; }
  const site = (async ()=>{ const t0 = performance.now();
    try{ const r = await fetch('version.json?t=' + now, {cache: 'no-store'}); d.site = r.ok ? Math.round(performance.now() - t0) : -1;
      const id = r.headers && r.headers.get('x-vercel-id'); if(id) d.edge = String(id).split('::')[0];
      if(r.ok){ try{ const j = await r.json(); d.liveBuild = j && j.build; }catch(e){} } }catch(e){ d.site = -1; } })();
  if(!client){ await site; return d; }
  const count = async (key, table, col, gte)=>{ try{ let q = client.from(table).select('id', {count: 'exact', head: true}); if(col) q = q.gte(col, gte);
    const r = await q; d[key] = r.error ? 'err' : (r.count ?? 0); }catch(e){ d[key] = 'err'; } };
  const ping = (async ()=>{ const t0 = performance.now(); try{ const r = await client.from('profiles').select('id').limit(1); d.ping = r.error ? -1 : Math.round(performance.now() - t0); }catch(e){ d.ping = -1; } })();
  const server = (async ()=>{ try{ const r = await client.rpc('admin_overview'); d.server = r.error ? (ui17NeedsSql(r.error) ? 'sql' : 'err') : ((Array.isArray(r.data) ? r.data[0] : r.data) || {}); }catch(e){ d.server = 'err'; } })();
  await Promise.all([site, ping, server,
    count('online', 'profiles', 'last_seen_at', since.online), count('hour', 'profiles', 'last_seen_at', since.hour),
    count('day', 'profiles', 'last_seen_at', since.day), count('week', 'profiles', 'last_seen_at', since.week),
    count('total', 'profiles'), count('today', 'profiles', 'created_at', since.today),
    count('raids', 'raid_week_attempts', 'fought_at', since.hour)]);
  d.net = Object.assign({}, ui17Net());
  return d;
}
function renderOnlineRaidFeed(){
  const el = document.getElementById('onlineRaidFeed');
  if(!el) return;
  const rows = cloudRecentRaidAttempts;
  el.innerHTML = (rows===null) ? `<div class="empty-hint">Loading recent attempts…</div>`
    : (rows.length ? rows.map(raidAttemptRowHTML).join('') : `<div class="empty-hint">No attempts logged yet — be the first!</div>`);
  if(rows && rows.length) try{ fxHook('raidFeed', el); }catch(e){}
}
function renderOnlineRaidPanel(body){
  const rp = currentRaidPoints();
  const rpNextMs = msUntilNextRaidPointTick();
  const rpLine = rpNextMs===null ? `${rp}/${RAID_POINTS_MAX}` : `${rp}/${RAID_POINTS_MAX} ${clockText(rpNextMs)}`;
  body.innerHTML = `
    <div class="panel online-raid-panel">
      <h2>🌐 Online Raid</h2>
      <p class="panel-sub">Fixed-strength Raid Bosses, open to everyone right away — your rank: <b>${escapeHtml(rankLabel('collection'))}</b>. Each attempt costs ${RAID_POINTS_COST}🎫 Raid Point and ${ENERGY_COST.onlineRaid}⚡ Energy.</p>
      <div class="energy-pill raid-points-pill ${rp<RAID_POINTS_COST?'energy-low':''}" title="Raid Points: needed for Online Raid attempts. Refills 1 every 6 hours.">${rpLine.replace(/^(\d+\/\d+)/, '$1🎫')}</div>
      ${cloudRaidBosses===null ? `<div class="empty-hint">Loading raid bosses…</div>`
        : (cloudRaidBosses.length ? `<div class="conquest-nodes" id="onlineRaidNodeList">${cloudRaidBosses.map(onlineRaidBossCardHTML).join('')}</div>`
          : `<div class="empty-hint">${cloudRaidBossesError ? 'Couldn’t reach the raid server right now — try again shortly.' : 'No raid is open right now. The next one is on its way — see “Coming Up” below.'}</div>`)}
    </div>
    <div class="panel online-raid-feed-panel"><h2>📜 Recent Attempts</h2>
      <div id="onlineRaidFeed" class="raid-attempts-feed"><div class="empty-hint">Loading recent attempts…</div></div>
    </div>`;
  document.querySelectorAll('#onlineRaidNodeList .cn-fight').forEach(btn=>{
    const bossId = btn.getAttribute('data-bossid');
    btn.addEventListener('click', ()=> requireSignIn('to fight in Online Raid', ()=> startRaidMatch(bossId)));
  });
  setCloudPill(cloudReady, cloudReady ? (isSignedIn()?'Cloud sync active':'Playing as guest — sign in to sync and fight') : '');
  loadRecentRaidAttempts();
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
function ownedForDeck(id){
  const d = getCardDefs()[id]; if(!d) return false; if(id === HERO_ID || id === 'wandering-traveller') return true;
  if((myDeckCounts||{})[id] > 0) return true;
  return (myCardCopies[id]||[]).length > 0 || !!(myUnlockedCardIds && myUnlockedCardIds.has(id));
}
function clampDeckToLimits(counts, leaderId){
  const defs = getCardDefs(), out = {}, cut = [];
  Object.keys(counts || {}).forEach(id=>{ const n = Math.max(0, Math.round(Number(counts[id]) || 0)); if(!n || !defs[id]) return;
    const lim = id === leaderId ? 0 : deckCopyLimit(id, defs); const k = Math.min(n, lim); if(k < n) cut.push({id, from: n, to: k}); if(k > 0) out[id] = k; });
  return {counts: out, cut};
}
function deckCopyProblem(counts){
  const defs = getCardDefs();
  for(const id of Object.keys(counts || {})){ const n = counts[id] | 0, d = defs[id]; if(!d || n <= 0 || id === HERO_ID) continue;
    const cap = maxCopiesForRarity(d.rarity), owned = ownedCopiesOf(id);
    if(n > cap || n > owned) return {id, n, cap, owned}; }
  return null;
}
function neDeckUsed(id){ return (myDeckCounts[id] | 0) + (id && id === myLeaderId ? 1 : 0); }
function neDeckFull(id, defs){
  defs = defs || getCardDefs(); const d = defs[id]; if(!d || id === HERO_ID) return false;
  if(id === myLeaderId) return true;
  const owned = ownedCopiesOf(id); if(owned !== Infinity && (myDeckCounts[id] | 0) >= owned) return true;
  try{ if(editionCapReached(myDeckCounts, id, defs)) return true; }catch(e){}
  try{ if(deckRankBlockFor(myDeckCounts, id, defs, deckLeaderIds())) return true; }catch(e){}
  return false;
}
function neDeckPoolStackHTML(id, defs){
  const d = defs[id], owned = ownedCopiesOf(id), used = neDeckUsed(id), left = owned === Infinity ? Infinity : Math.max(0, owned - used), full = neDeckFull(id, defs);
  const fan = neFanCopies(id).length > 1 || neFanSkins(id).length > 0;
  const tile = cardTileHTML(d, {magnetic:true, size:'full'  , extraClass: owned ? p3TileCls(id, 'tile') : ''  });
  const st = stackHTML(tile, owned === Infinity ? 3 : owned, owned === Infinity ? '' : `${left}/${owned}`, (full ? 'is-spent ne-full' : '') + (fan ? ' ne-fan-host' : ''), deckLimitChipHTML(id, used));
  return fan ? st.replace('<div class="pool-stack', `<div data-ne-fan="${escapeAttr(id)}" class="pool-stack`) : st;
}
function neShiftHintHTML(){ return `<button type="button" class="btn small ghost ne-shift-hint ${neShowLimits ? 'is-on' : ''}" id="neShiftHint" aria-pressed="${neShowLimits}" title="${escapeAttr(TX('ui.ne-shift-tip'))}">${REL2_TOUCH ? escapeHtml(TX('ui.editor-show-limits')) : '<kbd>⇧</kbd> ' + escapeHtml(TX('ui.ne-shift-hint'))}</button>`; }
function deckSizeOkOrWarn(){
  if(typeof restoreMainDeck==='function' && currentTab!=='deck') restoreMainDeck();
  if(deckTotal(myDeckCounts)===DECK_SIZE){ const cp = deckCopyProblem(myDeckCounts); if(cp){ showToast(deckCopyProblemText(cp), 'warn'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return false; }
    return deckRankOkOrWarn(myDeckCounts, deckLeaderIds()); }
  showToast(TX('toast.your-main-deck-has-cards-it-3', {v1: deckTotal(myDeckCounts), DECK_SIZE}), 'warn');
  return false;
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
function arenaRuleCardsHTML(rs){
  const rows = arenaAllRows(rs); if(!rows.length) return '<p class="panel-sub">Classic rules today.</p>';
  return rows.map((row, i)=> `<figure class="ar2-rule">${envCardHTML(row, i, row.art || fieldArtKeyOfRow(row, (rs && rs.rules) || {}))}<figcaption><b>${row.icon} ${escapeHtml(row.name)}</b><span>${keywordizeHTML(escapeHtml(row.text))}</span></figcaption></figure>`).join('');
}
function arenaRulesetPillHTML(rs){
  if(!rs) return '';
  return `<div class="arena-rules-pill" title="${escapeAttr(rs.name + ': ' + rs.text)}"><span aria-hidden="true">${rs.icon}</span><b>${escapeHtml(rs.name)}</b><small>${escapeHtml(rs.text)}</small></div>`;
}
function restoreMatchReturnSpot(){
  const s = matchReturnSpot; if(!s) return;
  const apply = ()=>{ if(matchState) return;
    matchReturnSpot = null;
    if(currentTab !== s.tab || playSubTab !== s.sub || (s.map && conquestSelectedMap !== s.map)) return;
    const main = document.querySelector('#view-play .conquest-main'), sub = document.querySelector('#playSubBody');
    if(main && s.mainTop != null){ main.scrollTop = s.mainTop; main.scrollLeft = s.mainLeft || 0; }
    if(sub && s.subTop != null) sub.scrollTop = s.subTop;
    window.scrollTo(0, s.y); };
  setTimeout(()=> requestAnimationFrame(apply), 30);
}
async function waitForBoardEntrances(max){
  const t0 = performance.now();
  await sleep(60);
  while(performance.now() - t0 < (max||1400)){
    const busy = !!document.querySelector('.hand-flight-proxy') || [...document.querySelectorAll('#rowEnemy .board-card, #rowMine .board-card')].some(el=> el.classList.contains('is-entering') || el.classList.contains('landing-impact') || (hasGsap() && el.style.position==='absolute' && gsap.isTweening(el)) || (hasGsap() && el.querySelector('.card-tile') && gsap.isTweening(el.querySelector('.card-tile'))));
    if(!busy) return;
    await sleep(50);
  }
}
async function attemptSummonLeader(preferredLane){
  const m = matchState; if(!m||m.resolving) return;
  if(m.awaitingPass) return;
  recordFightAction(m, {a:'leader', lane: preferredLane||null});
  if(m.mode==='liveRanked'){
    if(m.liveRole==='peer'){
      if(activePlayerId(m)!==m.liveMySeat) return;
      sendLiveIntent({type:'summonLeader', fromSeat:m.liveMySeat, preferredLane});
      return;
    }
    if(!m.liveReplaying && activePlayerId(m)!==m.liveMySeat) return;
  }
  const widgetEl = document.getElementById('leaderWidget');
  if(!m.leaderDefId || m.leaderUid!=null){ denyShake(widgetEl); return; }
  if(m.caged){ denyShake(widgetEl); battleToast(TX('toast.your-leader-is-caged-on-the'), 'warn'); return; }
  const activePid = activePlayerId(m);
  const me = m.players[activePid];
  const openLanes = me.row.center.length===0 ? ['center'] : ['left','right'];
  let lane;
  if(isSlotMatch(m)){
    const legal = m.engine.legalSlots(me);
    if(!legal.length){ denyShake(widgetEl); battleToast(TX('ui.fh1-row-full'), 'warn', 'drop'); return; }
    lane = (preferredLane!=null && preferredLane!=='') ? preferredLane : legal[Math.floor(Math.random()*legal.length)];
  } else if(preferredLane){
    const effectiveLane = me.row.center.length===0 ? 'center' : preferredLane;
    if(!openLanes.includes(effectiveLane)){ denyShake(widgetEl); return; }
    lane = effectiveLane;
  } else {
    lane = openLanes[Math.floor(Math.random()*openLanes.length)];
  }
  const events = [];
  let leaderOrigin = null;
  try{ const ld = window.__bwLastDrop, gc = window.__bwDropCenter || (ld && performance.now() - ld.t < 60 && (ld.x || ld.y) ? ld : null), face = widgetEl && (widgetEl.querySelector('.card-tile') || widgetEl), fr = face && face.getBoundingClientRect();
    if(gc) leaderOrigin = {x:gc.x, y:gc.y, kind:'hand', leader:true, rotate: window.__bwDropTilt != null ? window.__bwDropTilt : undefined, w: window.__bwDropW || (fr && fr.width) || null};
    else if(fr && fr.width) leaderOrigin = {x:fr.left + fr.width/2, y:fr.top + fr.height/2, kind:'hand', leader:true, fromTile:true, w:fr.width}; }catch(e){}
  const ok = m.engine.summonLeader(m.players, m.sideOf, activePid, m.leaderDefId, lane, m.stats, events);
  if(!ok){ denyShake(widgetEl); battleToast(unplayableReason(me, getCardDefs()[m.leaderDefId]), 'warn', 'drop');   return; }
  const playEv = events.find(ev=>ev.type==='play' && ev.leader);
  if(playEv) m.leaderUid = playEv.uid;
  if(playEv && leaderOrigin) pendingEntranceOrigins.set(String(playEv.uid), leaderOrigin);
  SoundKit.play();
  events.forEach(ev=>{ pushLog(ev); renderVfxForEvent(ev); });
  const wrap = document.getElementById('leaderWidgetWrap');
  if(wrap){ wrap.innerHTML = leaderWidgetHTML(m); wireLeaderWidget(); }
  if(m.leaderUid != null){ const lu = m.leaderUid;
    const fromHand = !!leaderOrigin && hasGsap() && !reducedMotion(), at = fromHand ? Math.round(handFlightSec(true)*1000) : Math.round(animMs().strike || 380);
    noteMatchFx(at + LEADER_THRONE_WAIT_MS, m);
    setTimeout(()=> leaderThroneVfx(lu, {defId: m.leaderDefId, fromHand}), at); }
  setTimeout(()=> settleStrayBoardCards(), 1600); setTimeout(()=> settleStrayBoardCards(), 3000);
  await afterPlayerAction(activePid);
}
function ribEaseMs(points){ const d = Math.abs(Number(points) || 0); const ms = d >= 10 ? 700 : d >= 5 ? 400 : 250; return (typeof fxLevel === 'function' && fxLevel() === 'low') ? Math.round(ms * 0.6) : ms; }
function noteCastleGone(side){ try{ const m = matchState; if(!m) return; (m._castleGone = m._castleGone || {})[side] = true; const t = hqTileEl(side); if(t) t.classList.add('castle-fallen'); }catch(e){} }
function autoplayBtnInner(on){ return on ? '⏸<span class="trc-lbl"> Auto-play on</span>' : '🤖<span class="trc-lbl"> Auto-play</span>'; }
function nearestSlotTarget(rowEl, clientX){
  let best = null, bestD = Infinity;
  rowEl.querySelectorAll('.slot-target').forEach(el=>{
    const r = el.getBoundingClientRect(); const d = Math.abs((r.left + r.width/2) - clientX);
    if(d < bestD){ bestD = d; best = el; }
  });
  return best;
}
function highlightSlotTarget(rowEl, el){
  rowEl.querySelectorAll('.slot-target.slot-hover').forEach(x=>{ if(x!==el) x.classList.remove('slot-hover'); });
  if(el) el.classList.add('slot-hover');
}
function boardDropWhy(m, d, onBoard, foeHalf){
  if(onBoard && eqIsHazardDef(d)) return TX('toast.eq-hz-no');
  return onBoard && foeHalf && m.engine.isParasiteDef && m.engine.isParasiteDef(d) ? TX('toast.eq2-para-no') : null;
}
function dragToRow(row, type, e){ const ev = new Event(type, {bubbles: true, cancelable: true}); ev.dataTransfer = e.dataTransfer; ev.clientX = e.clientX; ev.clientY = e.clientY; ev.relatedTarget = e.relatedTarget; if(!row.dispatchEvent(ev)) e.preventDefault(); }
function speedFallback(keep, steps){ return steps.includes(keep) ? keep : Math.max(1, ...steps.filter(x=> x <= keep)); }
function rzOutView(g){ return g.lo === 1 ? {z: 1, tx: 0, ty: 0} : rzFocus(g, g.lo); }
function rt1RiteMarkup(conds, o){ o = o || {}; const n = conds.length, pts = rt1Corners(n), T = 1000 + 250 * (n - 1), f = v=> v.toFixed(1);
  const shape = n >= 3 ? `<polygon points="${pts.map(p=> f(p[0]) + ',' + f(p[1])).join(' ')}"/>` : n === 2 ? `<line x1="${f(pts[0][0])}" y1="${f(pts[0][1])}" x2="${f(pts[1][0])}" y2="${f(pts[1][1])}"/>` : '';
  const candles = conds.map((q, i)=>{ const le = (o.litEl || [])[i]; return `<i class="rt1-candle${q.met ? ' is-lit' : ''}${q.met && le != null ? ' rt1-catch' : ''}" data-k="${q.k}" style="left:${f(pts[i][0])}%; top:${f(pts[i][1])}%; --i:${i}${q.met && le != null ? `; --rt1-lit-el:${-Math.round(le)}ms` : ''}">${EN20_CANDLE_SVG}<b class="rt1-flame"></b></i>`; }).join('');
  return `<div class="rt1-rite${o.enterEl != null ? ' rt1-enter' : ''}" data-sig="${conds.map(q=> q.met ? 1 : 0).join('')}" style="--rt1-n:${n}; --rt1-t:${T}ms; --rt1-el:${-Math.round(o.enterEl || 0)}ms" aria-hidden="true"><i class="rt1-veil"></i><svg class="rt1-shape" viewBox="0 0 100 100" preserveAspectRatio="none">${shape}</svg>${candles}</div>`; }
function liveEngineCardByUid(uid){ const m = matchState; if(!m || !m.players) return null; for(const pid of [1,2]){ const pl = m.players[pid]; if(!pl || !pl.row) continue; const c = [...pl.row.left, ...pl.row.center, ...pl.row.right].find(x=> x && x.uid === uid); if(c) return c; } return null; }
function fb2PermafrostChip(c){ const t = TX('ui.fb2-permafrost-tip', {n: c.permafrost}); return `<span class="abadge permafrost" title="${escapeAttr(t)}" aria-label="${escapeAttr(t)}">🧊${c.permafrost}</span>`; }
function ui11ShieldChip(tile){ return tile ? tile.querySelector('.badges .ab-unit-shield.is-live:not(.vis4-shield-out)') : null; }
function ui11ShieldSet(chip, n){ chip.dataset.shield = String(n); const b = chip.querySelector('.shield-n'); if(b) b.textContent = String(n); chip.classList.toggle('is-one', n === 1); chip.title = chip.title.replace(/\d+/, String(n)); }
function ui30BleedChip(c){ const t = escapeAttr(TX('ui.ui30-bleed-tip', {n: c.bleed})); return `<span class="abadge bleed${ui30TickCls(c.uid, 'bleed')}" title="${t}" aria-label="${t}">🩸${c.bleed}</span>`; }
function ui30TickOn(){ try{ if(typeof reducedMotion === 'function' && reducedMotion()) return false; return !(typeof fxLevel === 'function' && fxLevel() === 'none'); }catch(e){ return true; } }
function ui30StackGo(uid, kind, left){
  if(!(left > 0) && ui30TickOn()){ try{ if(kind === 'bleed') bleedFadeDropVfx(uid); else { const el = boardCardEl(uid); if(el && window.FX && FX.D && FX.D.poisonDrop) FX.D.poisonDrop(el, {pip: true}); } }catch(e){} }
  try{ updateCardStatusDisplay(uid); }catch(e){}
  if(left > 0) ui30StackTick(uid, kind); }
function evoLegalBaseUids(m, defId){ try{ const pl = m.players[viewerHandPid(m)]; return (m.engine.evoBasesFor ? m.engine.evoBasesFor(pl, defId) : []).map(c=> c.uid); }catch(e){ return []; } }
function evoStackHTML(c, defs){
  const st = c && c.evoStack; if(!st || !st.length) return '';
  const nm = id=> (defs[id] || {}).name || id, names = st.map(nm).concat([nm(c.defId)]);
  const tip = TX('ui.evo-stack', {n: names.length, cards: names.join(' → ')});
  return `<span class="evo-stack" aria-hidden="true">${'<i></i>'.repeat(Math.min(3, st.length))}</span><span class="evo-stack-badge" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">×${names.length}</span>`;
}
function boardIsLeader(c){ return !!c && !!(c.isLeader || c.gladiatorLeader || (matchState && matchState.leaderUid != null && String(c.uid) === String(matchState.leaderUid))); }
function trCrownVfx(ev){
  const calm = reducedMotion() || !fxAtLeast('low'), fromEl = ev.fromUid != null ? boardCardEl(ev.fromUid) : null, toEl = ev.uid != null ? boardCardEl(ev.uid) : null;
  if(ev.kind === 'drop'){
    const src = toEl || fromEl; if(src) trSetCrown(Number(src.getAttribute('data-uid')), false);
    try{ SoundKit.itemDrop(); }catch(e){}
    if(!src || calm) return; const r = src.getBoundingClientRect(), sp = trCrownSprite(r); sp.classList.add('is-dropping');
    if(hasGsap()) gsap.timeline({onComplete:()=> sp.remove()}).to(sp, {y: r.height * 0.55, rotation: 70, duration: .38, ease: 'power2.in'}).to(sp, {y: r.height * 0.42, rotation: 95, duration: .14, ease: 'power1.out'})
      .to(sp, {y: r.height * 0.55, rotation: 100, duration: .16, ease: 'bounce.out'}).to(sp, {opacity: 0, duration: .45, delay: .5});
    else setTimeout(()=> sp.remove(), 1400);
    return; }
  if(ev.kind === 'fade'){ if(fromEl) trSetCrown(ev.fromUid, false);
    const pill = document.getElementById(trGoldPillId(ev.side)), at = fromEl || pill;
    if(at && !calm){ const r = at.getBoundingClientRect(), sp = trCrownSprite(r); sp.classList.add('is-fading');
      if(hasGsap()) gsap.to(sp, {y: -24, scale: 1.4, opacity: 0, filter: 'blur(3px)', duration: .9, ease: 'power1.out', onComplete:()=> sp.remove()}); else setTimeout(()=> sp.remove(), 900); }
    if(ev.gold > 0) setTimeout(()=>{ const p = document.getElementById(trGoldPillId(ev.side)); if(p){ p.classList.remove('bing'); void p.offsetWidth; p.classList.add('bing'); setTimeout(()=> p.classList.remove('bing'), 400); floatText(p, `+${ev.gold}`, 'gold'); } else if(at) floatText(at, `+${ev.gold} 🪙`, 'gold'); }, 420);
    try{ SoundKit.gold(); }catch(e){}
    return; }
  if(fromEl && fromEl !== toEl) trSetCrown(ev.fromUid, false);
  const land = ()=>{ const el = trSetCrown(ev.uid, true); if(!el) return; const b = el.querySelector(':scope > .crown-badge');
    if(b && !calm && hasGsap()) gsap.fromTo(b, {scale: 2.2, y: -18, opacity: 0}, {scale: 1, y: 0, opacity: 1, duration: .5, ease: 'back.out(2.4)'});
    if(b){ b.classList.remove('crown-shine'); void b.offsetWidth; b.classList.add('crown-shine'); }
    try{ floatText(el, ev.kind === 'steal' ? TX('ui.crown-stolen') : TX('ui.crown-crowned'), 'gold'); }catch(e){} };
  try{ SoundKit.unlockChime(); }catch(e){}
  if(fromEl && toEl && fromEl !== toEl && !calm && hasGsap()){ const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect(), sp = trCrownSprite(a);
    gsap.timeline({onComplete:()=>{ sp.remove(); land(); }}).to(sp, {y: -30, scale: 1.3, duration: .22, ease: 'power2.out'})
      .to(sp, {x: (b.left + b.width / 2) - (a.left + a.width / 2), y: b.top - a.top - 6, scale: 1, duration: .55, ease: 'power2.inOut'}); }
  else land();
}
function dangerFrom(){ return 'uncommon'; }
function dangerQuota(step){ return step + 2; }
function saveDangerState(st){ try{ localStorage.setItem(DANGER_STATE_KEY, JSON.stringify(st)); }catch(e){} }
function dangerLevel(){ return dangerState().step; }
function maybeDangerWarn(defId){
  if(dangerFrom() === 'off') return; const defs = getCardDefs(); const d = defs[defId]; if(!d || d.token) return;
  const base = d.derivedFrom || defId; if(beatenCards().has(base)) return;
  const m = matchState, node = m && m.conquestNode ? ((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || null) : null;
  const named = !!(node && (node.dangerCards||[]).includes(base));
  const st = dangerState(), step = rarityStep(d.rarity);
  if(!named){ if(step < 0 || step < st.step) return; if(step === st.step){ st.used += 1; if(st.used >= dangerQuota(st.step)){ st.step = Math.min(DANGER_LADDER.length - 1, st.step + 1); st.used = 0; } saveDangerState(st); } }
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const rl = (RARITY_DEFS.find(r=> r.key === d.rarity) || {}).label || d.rarity;
  vis5DangerPlate(bf, d.name, rl);
}
function fix9WetShown(){ try{ return document.documentElement.classList.contains('fix9-show-wet'); }catch(e){ return false; } }
function clearArrivalHold(m){ if(m){ m._arrivalHold = null; m._arrivalCollapse = null; m._arrivalShown = null  ; } }
function pitchValueStatDisplay(c){
  const {resource, amount} = editorPitchYieldOf(c);
  const meta = PITCH_RESOURCE_META[resource] || PITCH_RESOURCE_META.lumber;
  let out = `+${amount} ${meta.glyph}`;
  const coreEvilBonus = (c.effects && c.effects.coreEvil) ? 1 : 0;
  const devilryBonus = inferMechanicLine(c)==='devilry' ? 1 : 0;
  const bonus = coreEvilBonus + devilryBonus;
  if(bonus>0) out += ` +${bonus} ${PITCH_RESOURCE_META.devilry.glyph}`;
  return out;
}
async function eng23AfterAct(m, pid){
  const me = m.players[pid], foe = m.players[pid === 1 ? 2 : 1];
  if((foe && foe.hq.hp <= 0) || (me.hand.length === 0 && !leaderSummonableNow(m, me))){ await afterPlayerAction(pid); return; }
  fightSafe(renderHand, 'renderHand'); fightSafe(renderBoard, 'renderBoard'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
  try{ updateHqHpDisplay(); }catch(e){}
  if(m.mode !== 'sandbox') maybeAutoSkip();
}
function autoSNodes(){ try{ return new Set(JSON.parse(localStorage.getItem(AUTO_S_KEY) || '[]')); }catch(e){ return new Set(); } }
function autoplayLeaderOn(m, me){
  if(!m || !me || !m.leaderDefId || m.leaderUid != null || m.caged || me.reserveLeaders) return null;
  return dealPlayerLeader(me, m.leaderDefId, getCardDefs()) ? m.leaderDefId : null;
}
function dbgLoad(){ try{ const a = JSON.parse(localStorage.getItem(DBGJ_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function dbgSideCards(p){ if(p && p.deckCounts) return Object.assign({}, p.deckCounts); const out = {}, seen = new Set(); try{ JSON.stringify(p, (k, v)=>{ if(v && typeof v === 'object' && v.defId && v.uid != null && !seen.has(v.uid)){ seen.add(v.uid); out[v.defId] = (out[v.defId] || 0) + 1; } return v; }); }catch(e){} return out; }
function pfxCastleCracks(tile, hp, maxHp, grow){
  try{ const F = window.ProcFX; if(!F || !tile || !(maxHp > 0)) return false;
    const m = matchState, side = tile.closest('[data-hq]') ? tile.closest('[data-hq]').dataset.hq : (tile.closest('#hqA, .hq-a') ? 'A' : 'B');
    if(!tile.dataset.pfxSeed) tile.dataset.pfxSeed = 'castle:' + side + ':' + ((m && m.startedAt) || 0);
    F.castleDamage(tile, Math.max(0, hp)/maxHp, {grow: !!grow && !reducedMotion()}); tile.classList.add('has-pfx-cracks'); return true;
  }catch(e){ return false; }
}
function hqFillEndX(rib, bar){
  const fill = rib && rib.querySelector('.bf-hp-fill');
  let pct = fill ? parseFloat(fill.style.width) : NaN;
  if(!Number.isFinite(pct) && fill && fill.getClientRects().length) pct = fill.getBoundingClientRect().width / Math.max(1, bar.width) * 100;
  if(!Number.isFinite(pct)) return bar.left + bar.width/2;
  pct = Math.max(0, Math.min(100, pct)) / 100;
  let fromRight = false;
  try{ if(fill && fill.getClientRects().length){ const fr = fill.getBoundingClientRect(); fromRight = fr.width > 1 && Math.abs(fr.right - bar.right) < 1.5 && Math.abs(fr.left - bar.left) > 1.5; } }catch(e){}
  return fromRight ? bar.right - bar.width*pct : bar.left + bar.width*pct;
}
function ui31FrostSync(el, now){
  const was = el.classList.contains('is-frozen') && !el.classList.contains('frost-thaw');
  if(now === was) return;
  const quiet = ui27Away() || (typeof fxLevel === 'function' && fxLevel() === 'none');
  clearTimeout(el._ui31FrostT); el.classList.remove('frost-in', 'frost-thaw', 'frost-refresh');
  if(now){ el.classList.add('is-frozen'); if(!quiet){ void el.offsetWidth; el.classList.add('frost-in'); el._ui31FrostT = setTimeout(()=> el.classList.remove('frost-in'), 950); } return; }
  if(quiet){ el.classList.remove('is-frozen'); return; }
  void el.offsetWidth; el.classList.add('frost-thaw');
  el._ui31FrostT = setTimeout(()=>{ el.classList.remove('frost-thaw', 'is-frozen'); }, 950);
}
function ui31WasFrozen(ev, rc, el){ if(ev._ui31Was == null) ev._ui31Was = rc ? (rc.frozen|0) > 0 : !!(el && el.classList.contains('is-frozen')); return ev._ui31Was; }
function eng16DauntPips(c, badges){
  const dn = (c.daunts||[]).reduce((t, x)=> t + (x.n||0), 0); if(dn > 0) badges.push(`<span class="abadge daunt" title="Daunted: −${dn} Attack until the end of next round">😨${dn}</span>`);
  if(c.dauntN > 0) badges.push(`<span class="abadge daunt en8-daunt" title="${escapeAttr(TX('ui.en8-daunt-badge', {n: c.dauntN}))}">😨${c.dauntN}</span>`);
}
function updateCardStatusDisplay(uid){
  const c = currentCardByUid(uid); if(!c) return;
  const el = boardCardEl(uid); if(!el) return;
  if(el.classList.contains('is-fogged')){ fogScrubCard(el); return; }
  const tile = el.querySelector('.card-tile'); if(!tile) return;
  el.classList.toggle('is-poisoned', c.poison>0); el.classList.toggle('pl1-lethal', pl1PoisonLethal(c));
  el.classList.toggle('is-bled', c.bleed>0);
  el.classList.toggle('is-stunned', !!c.stunned);
  el.classList.toggle('is-chained', !!c.chained); el.classList.toggle('is-ritual', rc1InRitual(c)); rc1SyncChainPips(el, c); rt1Sync(el, c);
  el.classList.toggle('is-permafrost', c.frozen > 0 && c.permafrost > 0);
  ui31FrostSync(el, c.frozen > 0);
  el.classList.toggle('is-asleep', c.asleep>0); fx9ZzzSync(tile, c.asleep>0);
  el.classList.toggle('is-paralyzed', c.paralyzed>0);
  el.classList.toggle('is-blind', c.blind>0); el.classList.toggle('is-tipsy', c.tipsy>0); el.classList.toggle('is-confused', c.confused>0);
  el.classList.toggle('is-shocked', c.shocked>0);
  paintArmorRow(tile, armorRowOf(getCardDefs()[c.defId] || {}, liveArmorOf(c)));
  updateCardHpDisplay(uid);
  el.classList.toggle('is-held', ui7IsHeld(c));
  vis3ShieldRefresh(el, c);
  el.classList.toggle('is-corroded', c.corrode>0);
  el.classList.toggle('is-staggered', c.staggered>0);
  el.classList.toggle('is-bound', c.bound>0); el.classList.toggle('is-invisible', c.invisible>0); el.classList.toggle('is-invincible', c.invincible>0); el.classList.toggle('is-toxic', c.toxin>0);
  el.classList.toggle('is-gpoisoned', c.gpoison>0);
  eng32DiveToggle(el, c.diveAloft != null, c.diveMode, c.uid);
  el.classList.toggle('is-playing-dead', c.playingDead != null && c.playingDead !== false);
  const badges = [];
  if(c.playingDead != null && c.playingDead !== false) badges.push(eng33PlayingDeadChip());
  if(c.poison>0) badges.push(ui7PoisonChip(c));
  if(c.bleed>0) badges.push(ui30BleedChip(c));
  if(c.scar>0) badges.push(`<span class="abadge scar">🗡${c.scar}</span>`);
  if(c.exposed>0) badges.push(`<span class="abadge exposed" title="${escapeAttr(exposedTip(c.exposed))}">🎯${c.exposed}</span>`);
  if(c.creativity>0) badges.push(`<span class="abadge creativity" title="${escapeAttr(creativityTip(c.creativity))}">🎨${c.creativity}</span>`);
  if(c.prayerTokens>0) badges.push(`<span class="abadge prayer" title="${escapeAttr(prayerTokenTip(c.prayerTokens))}">📿${c.prayerTokens}</span>`);
  if(c.inspTokens>0) badges.push(eng21InspPip(c));
  if(c.frozen>0 && c.permafrost>0) badges.push(fb2PermafrostChip(c));
  if(c.asleep>0) badges.push(`<span class="abadge sleep">💤${c.asleep}</span>`);
  if(c.paralyzed>0) badges.push(`<span class="abadge paralyze">⚡${c.paralyzed}</span>`);
  if(c.blind>0) badges.push(`<span class="abadge blind" title="${escapeAttr(TX('ui.blind-pill', {n: c.blind}))}">${iconHTML('blind-now', '🕶️')}${c.blind}</span>`);
  else { const db = ui23DarkBlindPip(c); if(db) badges.push(db); }
  if(c.smoke>0) badges.push(`<span class="abadge smoke" title="Smoke: attacks at it miss 1 in 2">🌫️</span>`);
  if(c.tipsy>0) badges.push(`<span class="abadge tipsy" title="Tipsy">🍺</span>`);
  if(c.confused>0) badges.push(`<span class="abadge confused" title="Confused">❓</span>`);
  if(c.shocked>0) badges.push(`<span class="abadge shock">🌩${c.shocked}</span>`);
  if(c.corrode>0) badges.push(`<span class="abadge corrode">🧪${c.corrode}</span>`); w2StatusBadges(c, badges); en20StatusBadges(c, badges);
  eng16DauntPips(c, badges);
  if(c.staggered>0) badges.push(`<span class="abadge stagger">💢${c.staggered}</span>`);
  if(c.irradiation>0) badges.push(`<span class="abadge irradiation" title="Irradiated: ${c.irradiation} token${c.irradiation===1?'':'s'}">☢️${c.irradiation}</span>`);
  if(c.thornsBonus > 0) badges.push(`<span class="abadge durian-thorns" title="Durian: Thorns +${c.thornsBonus} from the durians it ate">🌵+${c.thornsBonus}</span>`);
  let badgesEl = tile.querySelector('.badges-bottom');
  if(badges.length){
    const wrap = document.createElement('div'); wrap.innerHTML = statusChipsHTML(badges); const fresh = wrap.firstElementChild;
    if(badgesEl){ badgesEl.className = fresh.className; badgesEl.innerHTML = fresh.innerHTML; } else tile.appendChild(fresh);
  } else if(badgesEl){
    badgesEl.remove();
  }
  let stunEl = tile.querySelector('.stun-overlay');
  if(c.stunned){
    if(!stunEl){ stunEl = document.createElement('div'); stunEl.className = 'status-overlay stun-overlay stun-halo'; stunEl.innerHTML = STUN_HALO_INNER; tile.insertBefore(stunEl, tile.firstChild); }
  } else if(stunEl){
    stunEl.remove();
  }
  syncFrostDisplay(tile, c);
  let blindEl = tile.querySelector('.blind-overlay');
  if(c.blind>0){
    if(!blindEl){ blindEl = document.createElement('div'); blindEl.className = 'status-overlay blind-overlay'; blindEl.textContent = '👁'; tile.insertBefore(blindEl, tile.firstChild); }
  } else if(blindEl){
    blindEl.remove();
  }
  let smokeEl = tile.querySelector(':scope > .smoke-overlay:not(.is-lifting)');
  if(c.smoke>0){ if(!smokeEl){ smokeEl = document.createElement('div'); smokeEl.className = 'status-overlay smoke-overlay is-new'; smokeEl.setAttribute('aria-hidden', 'true'); smokeEl.innerHTML = SMOKE_BILLOWS_HTML; tile.insertBefore(smokeEl, tile.firstChild); const se = smokeEl; setTimeout(()=> se.classList.remove('is-new'), 900); } }
  else if(smokeEl){ const se = smokeEl; se.classList.add('is-lifting'); setTimeout(()=> se.remove(), 750); }
  let shockEl = tile.querySelector('.shock-overlay');
  if(c.shocked>0){
    if(!shockEl){ shockEl = document.createElement('div'); shockEl.className = 'status-overlay shock-overlay'; shockEl.textContent = '🌩'; tile.insertBefore(shockEl, tile.firstChild); }
  } else if(shockEl){
    shockEl.remove();
  }
  let staggerEl = tile.querySelector('.stagger-overlay');
  if(c.staggered>0){
    if(!staggerEl){ staggerEl = document.createElement('div'); staggerEl.className = 'status-overlay stagger-overlay'; staggerEl.textContent = '💢'; tile.insertBefore(staggerEl, tile.firstChild); }
  } else if(staggerEl){
    staggerEl.remove();
  }
  fx9GuardSync(el, c);
  fxHook('cardStatusShown', el, c);
}
function isFireDef(d){ return !!(d && !isMagicDef(d) && (d.dmgType === 'heat' || d.dmgType === 'fire')); }
function updateCardAtkDisplay(uid){
  const el = boardCardEl(uid); const c = currentCardByUid(uid); if(!el || !c) return;
  const a = el.querySelector('.stats .atk'); if(!a) return;
  const d = getCardDefs()[c.defId] || {}; let tot = (c.atk||0) + (c.rallyBonus||0) + (c.worshipBonus||0) + (c.phaseAtk||0) + (c.sk1Atk||0) + (c.inspired||0) + ((d.effects||{}).swarm ? liveSwarmBonus(c.uid != null ? c : Object.assign({}, c, {uid})) : 0) + pl1AuraAtk(c)  ;
  const tideNow = (isTideDefApp(d) && !((d.effects||{}).tideGrant && !(d.effects||{}).supremeTide) && matchState && matchState.engine && matchState.engine.getTide && matchHasTide(matchState)) ? matchState.engine.getTide() : null;
  tot += tideNow === 'flow' ? 1 : tideNow === 'high' ? 2 : 0;
  if((d.effects||{}).rage && c.maxHp > 0 && c.hp / c.maxHp < 0.5) tot *= 2;
  pl2SetStat(a, atkLabelHTML(tot, d.attack, d), {any:true});
  a.classList.toggle('is-atk-zero', (Number(d.attack)||0) <= 0 && tot <= 0);
}
function eng21InspNumFx(uid, kind){
  try{ if(typeof fxAtLeast === 'function' && !fxAtLeast('low')) return; const el = boardCardEl(uid), a = el && el.querySelector('.stats .atk'); if(!a) return;
    if(!document.getElementById('eng21InspCss')){ const st = document.createElement('style'); st.id = 'eng21InspCss'; st.textContent = ENG21_INSP_CSS; (document.head || document.documentElement).appendChild(st); }
    const cls = reducedMotion() ? 'eng21-insp-still' : kind === 'spend' ? 'eng21-insp-spend' : 'eng21-insp-gain';
    a.classList.remove('eng21-insp-gain', 'eng21-insp-spend', 'eng21-insp-still'); void a.offsetWidth; a.classList.add(cls);
    setTimeout(()=>{ try{ a.classList.remove(cls); }catch(e){} }, cls === 'eng21-insp-still' ? 700 : 800);
  }catch(e){}
}
function fallDeathVfx(el, ms){
  if(!el || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return false;
  const t = el.querySelector('.card-tile') || el;
  if(el.classList.contains('is-flying')) return flyerFallVfx(el, t, ms);
  const oe0 = el.querySelector(':scope > .owner-edge'), oe = oe0 && oe0.getClientRects().length ? oe0 : null, parts = [t, oe].filter(Boolean);
  if(hasGsap()) fix3GsapPrime(parts);
  el.classList.add('falling'); el.style.setProperty('--fall-ms', ms + 'ms');
  if(hasGsap()){
    const fall = ms*1.25/1000;
    parts.forEach(x=>{ x.style.filter = 'grayscale(0) brightness(1)'; x.style.opacity = '1'; });
    const hinge = (i, target)=>{ if(target === t) return '50% 100%'; const tr = t.getBoundingClientRect(), r = target.getBoundingClientRect(), k = (target.offsetHeight && r.height) ? r.height / target.offsetHeight : 1;
      return `50% ${Math.round((tr.bottom - r.top) / (k || 1))}px`; };
    gsap.timeline()
      .fromTo([t, oe].filter(Boolean), {rotationX:0, y:0, filter:'grayscale(0) brightness(1)'},
        {rotationX:86, y:10, filter:'grayscale(.8) brightness(.75)', transformPerspective:560, transformOrigin:hinge, duration:fall, ease:'power2.in'})
      .fromTo([t, oe].filter(Boolean), {opacity:1}, {opacity:0, duration:fall, ease:'power4.in'}, 0)
      .add(()=>{ biomePuff(el); impactDust(el); try{ SoundKit.knockOut(); }catch(e){} }, fall*.94);
  }
  return true;
}
function flyerFallVfx(el, t, ms){
  if(!hasGsap()) return false;
  el.classList.add('falling', 'fly-falling');
  t.style.animation = 'none';
  const shadow = el.querySelector('.fly-shadow');
  const side = Math.random() < 0.5 ? -1 : 1, fall = Math.max(0.32, ms*0.55/1000);
  gsap.timeline()
    .to(t, {y:12, x:side*(8 + Math.random()*8), rotation:side*(2.5 + Math.random()*2), filter:'grayscale(.6) brightness(.85)', duration:fall, ease:'power2.in'})
    .add(()=>{
      biomePuff(el); biomePuff(el); impactDust(el);
      try{ featherBurst(el); }catch(e){}
      try{ SoundKit.knockOut(); }catch(e){}
    })
    .to(t, {scale:.82, opacity:0, duration:.16, ease:'power2.out'});
  if(shadow) gsap.to(shadow, {scaleX:1.25, opacity:1, duration:fall, ease:'power2.in', onComplete:()=> gsap.to(shadow, {opacity:0, duration:.2})});
  return true;
}
function fxShown(e){ try{ Object.defineProperty(e, 'offsetParent', {value: document.body, configurable: true}); }catch(err){} return e; }
function biomePuff(el){
  let glyphs = null;
  try{ const m = matchState, mid = m && m.conquestNode && m.conquestNode.mapId; const k = mid && typeof ShaderM !== 'undefined' && ShaderM.MAP_KIND ? ShaderM.MAP_KIND[mid] : null; if(k != null) glyphs = BIOME_PUFF[k]; }catch(e){}
  if(!glyphs && matchState && fieldEffectOf(matchState)==='frozen') glyphs = BIOME_PUFF[5];
  leafPuff(el, glyphs);
}
function vis5LeaderSlam(def, enemy, host){
  try{
    const bf = host || document.querySelector('.battlefield'); if(!bf) return;
    document.querySelectorAll('.leader-callout, .vis5-lead').forEach(x=> x.remove());
    const q = bf.getBoundingClientRect(), full = fxAtLeast('med') && !reducedMotion(), none = !fxAtLeast('low');
    const w = document.createElement('div'); w.className = 'vis5-lead' + (enemy ? ' is-enemy' : ' is-mine') + (full ? '' : ' is-calm') + (none ? ' is-bare' : ''); w.setAttribute('aria-hidden', 'true');
    w.style.left = q.left + 'px'; w.style.width = q.width + 'px'; w.style.top = (enemy ? q.top + q.height * 0.27 : q.bottom - q.height * 0.27) + 'px'; w.style.setProperty('--lead-ms', LEADER_CALLOUT_MS + 'ms');
    w.innerHTML = `<i class="vis5-lead-shock"></i>`;
    const b = document.createElement('div'); b.className = 'enemy-leader-banner leader-callout sr-only' + (enemy ? '' : ' is-mine'); b.setAttribute('role', 'status'); b.setAttribute('aria-hidden', 'false');
    b.textContent = `👑 ${def.name || (enemy ? 'Their leader' : 'Your leader')} joins the fight!`; b.style.animationDuration = LEADER_CALLOUT_MS + 'ms'; w.appendChild(b); document.body.appendChild(w); setTimeout(()=> w.remove(), LEADER_CALLOUT_MS);
    if(full) setTimeout(()=>{ try{ battlefieldShake(enemy ? 0.4 : 0.32); }catch(e){} }, Math.round(LEADER_CALLOUT_MS * 0.17));
  }catch(e){}
}
function pixelShatterVfx(el, ms){
  if(!fxAtLeast('med')) return false;
  if(!el || !hasGsap() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return false;
  const t = el.querySelector('.card-tile'); if(!t) return false;
  const r = t.getBoundingClientRect(); if(!r.width) return false;
  const COLS = 4, ROWS = 5, w = r.width/COLS, h = r.height/ROWS;
  const img = t.querySelector('.ico img'), cs = getComputedStyle(t);
  const ca = (cs.getPropertyValue('--rarity-a') || '#8a7a5a').trim(), cb = (cs.getPropertyValue('--rarity-b') || '#4a3f2c').trim();
  const frag = document.createDocumentFragment(), bits = [];
  for(let row = 0; row < ROWS; row++) for(let col = 0; col < COLS; col++){
    const bit = document.createElement('div'); bit.className = 'shatter-bit'; bit.setAttribute('aria-hidden','true');
    const bg = img && img.src ? `url("${img.src}") ${(-col*w).toFixed(1)}px ${(-row*h).toFixed(1)}px / ${r.width.toFixed(1)}px ${r.height.toFixed(1)}px no-repeat, ${ca}`
      : `linear-gradient(160deg, ${ca}, ${cb}) ${(-col*w).toFixed(1)}px ${(-row*h).toFixed(1)}px / ${r.width.toFixed(1)}px ${r.height.toFixed(1)}px`;
    bit.style.cssText = `left:${r.left + col*w}px; top:${r.top + row*h}px; width:${Math.ceil(w)}px; height:${Math.ceil(h)}px; background:${bg};`;
    frag.appendChild(bit); bits.push([bit, row, col]);
  }
  document.body.appendChild(frag);
  for(const [bit, row, col] of bits){
    const dx = (col - (COLS-1)/2) * (18 + Math.random()*26), dy = (row - (ROWS-1)/2) * (10 + Math.random()*16) + 30;
    gsap.to(bit, {x:dx, y:dy, rotation:(Math.random()*2 - 1)*60, scale:.5, opacity:0, duration:(ms/1000)*(0.7 + Math.random()*0.4), delay:Math.random()*0.08, ease:'power2.out', onComplete:()=> bit.remove()});
  }
  gsap.set(el, {opacity:0});
  return true;
}
function skyStepApply(sky, cls, elapsed){
  const d = SKY_STEP_MS + 'ms steps(24)';
  sky.style.transition = `background-color ${d}, box-shadow ${d}`; sky.style.transitionDelay = elapsed > 0 ? `-${Math.round(elapsed)}ms` : '0ms';
  sky.className = cls;
  setTimeout(()=>{ if(sky.className === cls){ sky.style.transition = ''; sky.style.transitionDelay = ''; } if(skyStepEase && skyStepEase.to === cls && performance.now() - skyStepEase.t0 >= SKY_STEP_MS) skyStepEase = null; }, Math.max(0, SKY_STEP_MS - (elapsed||0)) + 120);
}
function phaseTipLines(phase, m){
  if(phase === 'night') return [skillHiddenNow('nocturnal') ? 'Night falls over the field.' : 'Nocturnal units get stronger at night.'];
  if(phase === 'twilight') return [skillHiddenNow('nocturnal') || skillHiddenNow('diurnal') ? 'Neither day nor night.' : 'Nocturnal and Diurnal units are both strong.'];
  if(phase === 'dawn') return ['Both sides draw a card.'];
  return [skillHiddenNow('diurnal') ? 'The sun is up.' : 'Diurnal units get stronger in the Day.'];
}
function syncWindBadges(){
  try{ const bf = document.getElementById('battlefieldEl'); if(!bf) return; const defs = getCardDefs();
    bf.querySelectorAll('.board-card[data-uid][data-defid]').forEach(el=>{ const e0 = (defs[el.dataset.defid] || {}).effects || {}; if(!e0.flying) return;
      const u = el.dataset.uid, e = quickLiveFx(e0, currentCardByUidSafe(/^\d+$/.test(u) ? +u : u));
      const wing = el.querySelector('.badges .ab-wing'); if(!wing) return;
      const pid = el.closest('#rowMine, [data-respid="1"]') ? 1 : el.closest('#rowEnemy, [data-respid="2"]') ? 2 : null, lw = liveWindState(pid);
      const slot = wing.closest('.abadge, .bc-item'); if(!slot) return;
      const nx = slot.nextElementSibling; if(nx && nx.classList.contains('abadge') && nx.querySelector(':scope > .ab-quick')) nx.remove();
      const pips = flyerWindPips(e, lw);
      if(slot.classList.contains('bc-item')){ slot.innerHTML = pips.join(''); return; }
      slot.innerHTML = pips[0] || '';
      if(pips[1]) slot.insertAdjacentHTML('afterend', `<span class="abadge">${pips[1]}</span>`); });
  }catch(err){}
}
function liveTideState(e){
  const s = liveTideState0(e); if(!s) return s;
  try{ if(tideEvadeLive(matchState) && !/Evasive/.test(s.bonus || '')) return Object.assign({}, s, {bonus: (s.bonus ? s.bonus + ', ' : '') + 'Evasive vs non-Tide (test)'}); }catch(err){}
  return s;
}
function fieldArtKeyOfRow(row, fr){
  fr = fr || {}; const k = row && row.key;
  if(row && row.as) return (FIELD_AS[row.as] || {}).art || null;
  if(k === 'dark') return fr.dark === 'absolute' ? 'absolute' : fr.dark === 'pitch' ? 'pitch' : 'darkness';
  if(k === 'permaTide') return fr.rapids ? 'rapids' : 'permatide';
  if(k === 'boon' && row.selfish) return String(row.selfish).toLowerCase();
  if(k === 'lumberEvery' && /every 2 rounds/.test(row.text || '')) return 'lumberrush';
  const map = {gale:'gale', wind:'wind', cloudy:'cloudy', misty:'misty', night:'night', twilight:'twilight', highTide:'hightide', tideSpout:'tidespout',
    swampFever:'swampfever', freezing:'freezing', frost:'frost', frostbite:'frostbite', sandstorm:'sandstorm', heatwave:'scorching', scorching:'scorching',
    eruption:'eruption', lavaTide:'lavatide', petrify:'petrify', bossSurge:'surge', enemyOre:'mines', ashyAfter:'ashy', volcanoGlow:'volcanoglow', awash:'awash',
    lumberEvery:'timber', midsummer:'midsummer', dusk:'dusk', restless:'restless', firstBlood:'firstblood', actions:'doubletime', collapse:'collapse'};
  if(FIELD2[k]) return FIELD2[k].editor;
  if(k === 'eruption'){ let v = false; try{ v = volcanoRulesOn(fr); }catch(e){} if(!v) return 'scorched'; }
  return map[k] || null;
}
function fieldCondHoverHTML(key){
  const m = matchState; if(!m) return '';
  const fr = matchFieldRules(m) || {}, rows = matchFieldCondRows(m, fr).filter(r=> !key || r.key === key);
  if(!rows.length) return '';
  const head = rows.length === 1 ? `${rows[0].icon} ${rows[0].name}` : 'Environment';
  const r0 = rows[0], card1 = rows.length === 1 ? `<div class="env-hover-card">${matchFieldTileHTML({id:'__fieldcond', name: r0.name.replace(/ · .*$/, ''), icon: r0.icon, art: fieldArtOf(fieldArtKeyOfRow(r0, fr)), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: ''}}, `field-cond env-card biome-${fieldEnvBiome(r0.key)}`, 'aria-hidden="true"', `<div class="env-ribbon" aria-hidden="true">Environment</div>`)}</div>` : '';
  return `<div class="field-hover env-hover">${card1}<div class="fh-head"><span class="fh-ico" aria-hidden="true">🌿</span><b>${escapeHtml(head.trim())}</b></div><ul class="fcr-list">${fieldRowsListHTML(rows)}</ul></div>`;
}
function frostLevelOf(m){
  try{ const node = m && m.conquestNode && findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node; const w = Number(node && node.rules && node.rules.frostWait) || 1; return Math.max(1, Math.min(3, w)); }catch(e){ return 1; }
}
function animateOverdraw(ev){
  const mine = ev.side==='A';
  const from = document.getElementById(mine ? 'deckWidgetBottom' : 'deckWidgetTop');
  if(!from) return;
  const to = mine ? document.getElementById('dropDiscard') : null;
  const fr = from.getBoundingClientRect();
  if(mine && matchState && to){ ui16PitchToGrave(matchState, null, {defId: ev.defId, gains: [{amount: ev.lumber||1, glyph: PITCH_RESOURCE_META.lumber.glyph, pillId: PITCH_RESOURCE_META.lumber.pillId}], at: {x: fr.left + fr.width/2, y: fr.top + fr.height/2}}); return; }
  const card = document.createElement('div');
  card.className = 'overdraw-fly ' + cardBackClass(ev.defId, mine ? 1 : 2);
  card.innerHTML = '<span>🌰</span>';
  Object.assign(card.style, {left:(fr.left + fr.width/2 - 28)+'px', top:(fr.top + fr.height/2 - 38)+'px'});
  document.body.appendChild(card);
  let dx, dy;
  if(to){ const tr = to.getBoundingClientRect(); dx = (tr.left + tr.width/2) - (fr.left + fr.width/2); dy = (tr.top + tr.height/2) - (fr.top + fr.height/2); }
  else { dx = 60; dy = -40; }
  const pop = ()=>{
    const r = card.getBoundingClientRect();
    const t = document.createElement('div');
    t.className = 'overdraw-gain'; t.textContent = `+${ev.lumber||1} 🪵`;
    Object.assign(t.style, {left:(r.left + r.width/2)+'px', top:(r.top)+'px'});
    document.body.appendChild(t);
    setTimeout(()=> t.remove(), 1200);
    card.remove();
  };
  if(hasGsap()){
    gsap.timeline({onComplete:pop})
      .fromTo(card, {scale:.6, opacity:0, rotation:0}, {scale:1, opacity:1, duration:.15})
      .to(card, {x:dx, y:dy, rotation:mine?-200:160, duration:.7, ease:'power2.inOut'})
      .to(card, {opacity:0, scale:.5, duration:.15});
  } else {
    card.style.transition = 'transform .7s ease-in-out, opacity .2s .6s';
    requestAnimationFrame(()=>{ card.style.transform = `translate(${dx}px,${dy}px) rotate(-200deg)`; card.style.opacity = '0'; });
    setTimeout(pop, 800);
  }
}
function coachBoardEl(pred, pid){
  const m = matchState; if(!m) return null; const defs = getCardDefs();
  for(const p of (pid ? [pid] : [1,2])){ const r = m.players[p].row; const c = [...r.left, ...r.center, ...r.right].find(c=> c.hp>0 && defs[c.defId] && pred(defs[c.defId], c)); if(c) return boardCardEl(c.uid); }
  return null;
}
function tutLessonBoard(m){
  if(!m || m.mode !== 'tutorial' || (m.tutorialStage||1) >= 2 || m._aiActedRound !== m.round) return false;
  const mine = allCardsOnBoard(m.players[1]).filter(c=> c.hp > 0 && !c.gap); if(mine.length < 2) return false;
  let faced = 0, open = 0; mine.forEach(c=>{ const f = facingOf(m, c.uid); if(f && f.foes.length) faced++; else open++; });
  return faced >= 1 && open >= 1;
}
function pitchLessonMine(m){ return m.players[viewerHandPid(m)]; }
function peekGateTip(m){
  if(coachSeen.has(PEEK_GATE.id) || m.mode==='tutorial' || m.adminTest) return null;
  return firstUncommonEnemy(m) ? PEEK_GATE : null;
}
function ui16NameHTML(av, name){
  av = av || {}; const p = ui16LookOf('prefix', av.prefix), s = ui16LookOf('suffix', av.suffix);
  return `${p.id !== 'none' ? `<span class="ui16-pre">${escapeHtml(TX('ui.ui16-prefix-' + p.id))}</span> ` : ''}<span class="ui16-nm">${cos2NameFxHTML(av, name || '')  }</span>${s.id !== 'none' ? ` <span class="ui16-suf">${escapeHtml(TX('ui.ui16-suffix-' + s.id))}</span>` : ''}`;
}
function cos2NameFxHTML(av, name){
  const it = av && typeof av.nameFx === 'string' ? COS.item('name-effect:' + av.nameFx) : null, fx = it && it.fx;
  if(!fx) return escapeHtml(name);
  let c = fx.colors || [];
  if(fx.kind === 'gradient' && Array.isArray(av.nameGrad)){ const g = av.nameGrad.filter(x=> typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x)).slice(0, 3); if(g.length > 1) c = g; }
  const cc = c.length === 2 ? [c[0], c[1], c[0]] : c;
  const vars = cc.length === 1 ? `color:${cc[0]}` : cc.map((x, i)=> `--tfx-g${i + 1}:${x}`).join(';');
  return vars ? `<span class="cos2-nfx" style="${vars}">${textFxHTML(name, fx.kind)}</span>` : textFxHTML(name, fx.kind);
}
function cos2WardrobeClick(e){
  const ov = cos2Host(); if(ov && ov.id === 'cos2Overlay' && e.target === ov){ cos2CloseWardrobe(); return; }
  const b = e.target.closest('button'); if(!b || b.disabled) return;
  if(b.hasAttribute('data-cos2-close')){ cos2CloseWardrobe(); return; }
  if(b.hasAttribute('data-cos2-editor')){ cos2CloseWardrobe(); openCharacterEditor(); return; }
  if(b.dataset.cos2Tab){ cos2Tab = b.dataset.cos2Tab; cos2Sel = null; cos2RenderWardrobe(); const t = ov.querySelector('.cos2-tab.is-on'); if(t){ try{ t.scrollIntoView({block: 'nearest', inline: 'nearest'}); }catch(e){} t.focus({preventScroll: true}); } return; }
  if(b.dataset.cos2Gpre){ cos2SetGrad(COS2_GRAD_PRESETS[+b.dataset.cos2Gpre].slice()); cos2RenderWardrobe(); return; }
  if(b.hasAttribute('data-cos2-greset')){ cos2SetGrad(null); cos2RenderWardrobe(); return; }
  if(b.dataset.cos2Slot){ cos2DecorSlot = b.dataset.cos2Slot; cos2RenderWardrobe(); return; }
  if(b.dataset.cos2Badge || b.dataset.cos2Stat){ const prof = COS.profile(), k = b.dataset.cos2Badge ? 'badges' : 'statLines', id = b.dataset.cos2Badge || b.dataset.cos2Stat;
    COS.setProfile({[k]: prof[k].includes(id) ? prof[k].filter(x=> x !== id) : prof[k].concat(id)}); try{ livePushProgress(false); }catch(e){} cos2RenderWardrobe(); return; }
  const id = b.dataset.cosId; if(!id) return;
  const it = COS.item(id); cos2Sel = id;
  if(it && COS.isOwned(id)){ const slot = it.category === 'decor' ? cos2DecorSlot : it.category === 'card-skin' ? COS.skinSlot(it.card) : (COS2_SLOT_OF[it.category] || it.category), canOff = ['decor', 'pet', 'card-skin', 'foil'].includes(it.category);
    if(canOff && (it.category === 'foil' ? COS.load().worn.foil : COS.worn(slot)) === id) COS.wear(slot, null); else COS.wear(slot, id);
    cos2SyncAvatar(); try{ livePushProgress(false); }catch(e){} }
  cos2RenderWardrobe();
  const t = ov.querySelector(`.cos2-tile[data-cos-id="${CSS.escape(id)}"]`); if(t) t.focus({preventScroll: true});
  if(t && it && COS.isOwned(id)) p3Preview(t, it);
}
function cos2WardrobeChange(e){
  const el = e.target;
  if(el.matches('[data-cos2-coll]')) COS.setProfile({showCollectionLevel: !!el.checked});
  else if(el.matches('[data-cos2-gstop],[data-cos2-gthree]')){ const ov = document.getElementById('cos2Overlay'), vals = [...ov.querySelectorAll('[data-cos2-gstop]')].map(x=> x.value), three = ov.querySelector('[data-cos2-gthree]').checked;
    cos2SetGrad(three ? vals : vals.slice(0, 2)); cos2RenderWardrobe(); return; }
  else if(el.matches('[data-cos2-showcase]')) COS.setProfile({showcaseCard: el.value || null});
  else return;
  try{ livePushProgress(false); }catch(err){}
}
function p3TileCls(id, where, pid, m){
  const mineL = COS.myLook(), L = where === 'board' ? p3LookOf(pid, m) : mineL, sk = L.skins[id], f = L === mineL && where !== 'detail' ? p3TileFinish(id) : '';
  if(where === 'board') return (sk || f ? ' p3-rim' : '') + (sk ? ' p3-skin p3s-' + sk.fx : '') + (f ? ' p3f-' + f : '');
  const move = !!sk && where === 'detail' && sk.tier !== 'S1' && fxAtLeast('med') && !reducedMotion();
  return (sk ? ' p3s p3s-' + sk.fx + (move ? ' p3s-move' : '') : '') + (f ? ' p3-sheen holo-' + f : ''); }
function p3SideLook(el){ const pid = el.closest('#rowMine') ? 1 : el.closest('#rowEnemy') ? 2 : 0; return pid && lookModeOk(matchState) ? p3LookOf(pid) : null; }
function p3FxOpts(){ return {level: fxAtLeast('med') ? '' : 'low', speed: (matchState && matchState.speedMult) || 1}; }
function p3RivalLookIn(p){
  const m = matchState; if(!m || m.mode !== 'liveRanked' || !p || typeof p !== 'object') return;
  m.rivalLook = p; m._p3Rival = null; if(!p.reply) p3SendLook(liveMatchSub, true);
  try{ if(!m.resolving && !m.over) renderMatchUI(); }catch(e){} }
function p3Preview(el, it){ if(!el || !it || !fxAtLeast('low') || reducedMotion() || !window.FX || !FX.V || !FX.V.cardArrival) return;
  if(it.category === 'arrival') FX.V.cardArrival(el, p3Slug(it)); else if(it.category === 'farewell') FX.V.cardFarewell(el, p3Slug(it)); }
function randomOpponentAvatar(rnd){
  const r = rnd || Math.random; const chars = AVATAR_CHARACTERS.slice(0,3);
  return {character: chars[Math.floor(r()*chars.length)].id, color: AVATAR_COLORS[Math.floor(r()*AVATAR_COLORS.length)].id, title: AVATAR_TITLES[Math.floor(r()*3)].id};
}
function victoryParade(rowId, upOverride){
  if(!fxAtLeast('low') || reducedMotion()) return 0;
  const row = typeof rowId === 'string' ? document.getElementById(rowId) : rowId; if(!row) return 0;
  const cards = [...row.querySelectorAll(':scope .board-card')].filter(c=> c.querySelector('.card-tile') && !c.classList.contains('falling') && !c.classList.contains('burning') && !c.classList.contains('bleeding'))
    .sort((a, b)=> a.getBoundingClientRect().left - b.getBoundingClientRect().left);
  const n = cards.length;
  if(!n) return 0;
  cards.forEach((c, i)=>{
    const t = c.querySelector('.card-tile'); if(!t.animate) return;
    const h = c.getBoundingClientRect().height || 120;
    const lift = -(0.32 + Math.random()*0.18) * h;
    const away = (i - (n - 1)/2) * 6 + (Math.random()*10 - 5);
    const spin = (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random()*14);
    const knock = (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random()*8);
    const px = v=> v.toFixed(1) + 'px', dg = v=> v.toFixed(1) + 'deg';
    try{
      t.animate([
        {translate:'0px 0px', rotate:'0deg', scale:'1 1', offset:0},
        {translate:`0px ${px(h*0.04)}`, rotate:'0deg', scale:'1.06 .9', offset:0.08},
        {translate:`${px(away*0.6)} ${px(lift)}`, rotate:dg(spin), scale:'.96 1.06', offset:0.3},
        {translate:`${px(away + knock)} ${px(lift*0.7)}`, rotate:dg(-spin*0.6), scale:'1 1', offset:0.42},
        {translate:`${px(away*0.4)} 0px`, rotate:dg(spin*0.25), scale:'1.08 .88', offset:0.58},
        {translate:`${px(away*0.2)} ${px(lift*0.28)}`, rotate:dg(-spin*0.2), scale:'.98 1.03', offset:0.72},
        {translate:'0px 0px', rotate:'0deg', scale:'1.03 .96', offset:0.86},
        {translate:'0px 0px', rotate:'0deg', scale:'1 1', offset:1},
      ], {duration:1250, delay:250 + i*110, easing:'cubic-bezier(.25,.7,.35,1)', composite:'add'});
    }catch(e){}
    if(i === 0 || Math.random() < 0.5) setTimeout(()=>{ try{ SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){} }, 250 + i*110 + 720);
    if(i % 2 === 0 && typeof maybeEmote === 'function') setTimeout(()=>{ try{ maybeEmote(c.getAttribute('data-uid') || ('toss' + i), 'win', {force:true, el:c}); }catch(e){} }, 250 + i*110 + 1150);
  });
  return 250 + (n - 1)*110 + 1250;
}
function settleDeathsEarly(events){
  if(!Array.isArray(events)) return events;
  for(let d = 0; d < events.length; d++){
    const ev = events[d]; if(!ev || ev.type !== 'death' || ev.uid == null) continue;
    const u = String(ev.uid); let h = -1;
    for(let j = d - 1; j >= Math.max(0, d - 80); j--){ const e = events[j]; if(evNamesUid(e, u) || (e && (SETTLE_BLOW_TYPES.has(e.type) || e.type === 'death'))){ h = j; break; } }
    if(h >= 0 && h < d - 1){ events.splice(d, 1); events.splice(h + 1, 0, ev); }
  }
  return events;
}
function sideLabel(side){
  const isPc = matchState && matchState.mode==='pc';
  if(isPc) return side==='A' ? 'Player 1' : 'Player 2';
  return side==='A' ? 'You' : 'Enemy';
}
function computeMatchStatsFromLog(log){
  const totals = {A:{dealt:0, taken:0, biggestHit:0}, B:{dealt:0, taken:0, biggestHit:0}}, perUnitRound = {};
  (log||[]).forEach(ev=>{ if(ev && (ev.type==='hit' || ev.type==='hitHQ')) addMatchStatHit(totals, perUnitRound, ev); });
  return {totals, perUnitRound};
}
function addMatchStatHit(totals, perUnitRound, ev){
  {
    const side = ev.side, other = side==='A' ? 'B' : 'A';
    if(!totals[side]) return;
    const dmg = ev.dmg||0;
    totals[side].dealt += dmg;
    totals[other].taken += dmg;
    const who = ev.attUid != null ? ev.attUid : (ev.uid != null ? ev.uid : null);
    const k = who != null ? side + ':' + who + ':' + (ev._round != null ? ev._round : '?') : null;
    const tot = k ? (perUnitRound[k] = (perUnitRound[k] || 0) + dmg) : dmg;
    if(tot > totals[side].biggestHit) totals[side].biggestHit = tot;
  }
}
function lossTipHTML(m){
  const enemy = m.players[2].hq, mine = m.players[1].hq;
  const enemyLeft = enemy.maxHp ? enemy.hp / enemy.maxHp : 1;
  let tip; const canDeck = eng24DefeatAdviceOk();
  if(!canDeck) tip = TX((m.round||0) <= 6 ? 'results.fh1-early' : enemyLeft < 0.25 ? 'results.fh1-close' : 'results.fh1-far');
  else if(enemyLeft > 0.7) tip = TX('results.your-cards-barely-reached-their-castle');
  else if((m.round||0) <= 6) tip = TX('results.you-were-overrun-early-cheaper-cards');
  else if(enemyLeft < 0.25) tip = TX('results.so-close-swap-your-two-or');
  else tip = TX('results.try-building-a-new-deck-around');
  return `<div class="loss-tip"><span class="loss-tip-ico" aria-hidden="true">💡</span><div class="loss-tip-body"><div>${tip}</div>${canDeck ? ('<button type="button" class="btn small" id="wlReworkDeckBtn">' + TX('results.rework-my-deck') + '</button>') : ''}</div></div>`;
}
function isBossResults(m){ return !!(m && m.winner === 1 && !m.raidFull && m.mode !== 'pc' && m.mode !== 'tutorial' && m.conquestNode && CRIMSON_RESULT_KINDS.has(m.conquestNode.kind) && !towerResultsFloor(m)); }
function isTowerResults(m){ return !!(m && m.winner === 1 && !m.towerReplay && !m.raidFull && m.mode === 'conquest' && towerResultsFloor(m) > 0); }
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
  const packRow = (packInfos.length || heldInfo) ? `<div class="rw-pack-row">${packGroups.map(({pi, n})=> `<div class="rw-pack-art${n > 1 ? ' ui23-pack-stack' : ''}" style="--n:${Math.min(3, n - 1)}" data-n="${Math.min(3, n - 1)}" data-tip="${escapeAttr(TX('ui.ui23-pack-tip', {name: pi.name.replace(/^Free /, '')}))}">${rewardPackBoosterHTML(pi)}<b>${escapeHtml(pi.name.replace(/^Free /, '') + (n > 1 ? ` (${n})` : ''))}</b></div>`).join('')}${heldInfo ? `<div class="rw-pack-art is-held" data-tip="${escapeAttr(TX('results.packs-open-once-the-armoury-camp'))}">${TX('results.opens-with-the-armoury', {v1: rewardPackBoosterHTML(heldInfo), name: escapeHtml(heldInfo.name)})}</div>` : ''}</div>` : '';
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
function matchStatsHTML(m){
  const totals = computeMatchStats(m);
  const rows = [
    {label:TX('results.total-damage-dealt'), key:'dealt', higherIsBetter:true},
    {label:TX('results.total-damage-taken'), key:'taken', higherIsBetter:false},
    {label:TX('results.biggest-hit'), key:'biggestHit', higherIsBetter:true},
  ];
  const cellCls = (r)=>{
    const a = totals.A[r.key], b = totals.B[r.key];
    if(a===b) return {A:'', B:''};
    const aWins = r.higherIsBetter ? a>b : a<b;
    return {A: aWins?'wls-best':'', B: aWins?'':'wls-best'};
  };
  const reward = m.conquestRewardEarned;
  const rewardsHTML = m.conquestRankEarned ? `<div class="winloss-conquest-rewards">
      <span class="conquest-rank-badge rank-${m.conquestRankEarned}" title="${escapeAttr(rankExplain(m.conquestRankEarned, m))}">${TX('results.rank', {conquestRankEarned: m.conquestRankEarned})}</span>
      ${reward && reward.isFirstClear ? `<span class="conquest-firstclear-badge" title="${escapeAttr(TX('results.first-time-clearing-this-node-a'))}">${TX('results.first-clear-2')}</span>` : ''}
      ${reward && reward.gold>0 ? `<span class="hud-pill forge-cur-gold" title="${reward.isFirstClear?TX('results.first-clear-bonus-2'):TX('results.repeat-clear-payout-2')}">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(reward.gold)})}</span>` : ''}
      ${reward && reward.dust>0 ? `<span class="hud-pill forge-cur-dust" title="${reward.isFirstClear?TX('results.first-clear-bonus-2'):TX('results.repeat-clear-payout-2')}">${TX('results.dust', {v1: rewardCountSpan(reward.dust)})}</span>` : ''}
      ${''  }
      ${m.conquestMetalEarned ? `<span class="hud-pill forge-cur-metal" title="${escapeAttr(TX('results.defeating-a-named-conquest-leader-boss'))}">${TX('results.metal', {v1: rewardCountSpan(m.conquestMetalEarned)})}</span>` : ''}
      ${m.conquestFoodEarned ? `<span class="hud-pill" title="${escapeAttr(TX('results.food-tokens-buy-sunfeather-packs-in'))}">${TX('results.food', {conquestFoodEarned: m.conquestFoodEarned})}</span>` : ''}
      ${m.conquestPackEarned && FACTION_PACKS[m.conquestPackEarned] ? `<span class="hud-pill rank-bonus-pill" title="${escapeAttr(TX('results.opened-its-cards-are-already-in'))}">${FACTION_PACKS[m.conquestPackEarned].icon} ${escapeHtml(FACTION_PACKS[m.conquestPackEarned].name)}${m.conquestSubCollected ? (' ' + TX('results.new-subfaction')) : ''}</span>` : ''}
      ${(m.conquestCardsEarned||[]).map(id=>{ const cd = getCardDefs()[id]; return cd ? `<span class="hud-pill" title="${escapeAttr(TX('results.new-card-unlocked'))}">🃏 ${escapeHtml(cd.name)}</span>` : ''; }).join('')}
    </div>` : '';
  const raidReward = m.raidRewardEarned;
  const raidHTML = (m.mode==='raidOnline' && m.raidRankAfter) ? `<div class="winloss-conquest-rewards">
      <span class="conquest-rank-badge" title="${escapeAttr(TX('results.your-ranked-tier-after-this-fight'))}">${m.raidRankAfter.label}</span>
      <span class="hud-pill ${m.raidRatingDelta>=0?'raid-rating-up':'raid-rating-down'}" title="${escapeAttr(TX('results.rating-change-from-this-fight'))}">${TX('results.rating', {v1: m.raidRatingDelta>=0?'▲':'▼', raidRatingDelta: Math.abs(m.raidRatingDelta)})}</span>
      ${raidReward && raidReward.gold>0 ? `<span class="hud-pill forge-cur-gold" title="${escapeAttr(TX('results.raid-win-payout'))}">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(raidReward.gold)})}</span>` : ''}
      ${raidReward && raidReward.dust>0 ? `<span class="hud-pill forge-cur-dust" title="${escapeAttr(TX('results.raid-win-payout'))}">${TX('results.dust', {v1: rewardCountSpan(raidReward.dust)})}</span>` : ''}
      ${raidReward && raidReward.metal>0 ? `<span class="hud-pill forge-cur-metal" title="${escapeAttr(TX('results.raid-win-payout'))}">${TX('results.metal', {v1: rewardCountSpan(raidReward.metal)})}</span>` : ''}
    </div>` : '';
  const pReward = m.pvpRewardEarned;
  const pvpHTML = (m.mode==='pvp' && pReward) ? `<div class="winloss-conquest-rewards">
      <div class="rank2-res">${rankOutHTML(m.rankOut)}</div>
      <span class="hud-pill forge-cur-gold">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(pReward.gold)})}</span>
      ${pReward.laurels ? `<span class="hud-pill cur-laurels" title="${escapeAttr(TX('results.laurels-earned-only-in-arena-fights'))}">${TX('results.laurels', {v1: rewardCountSpan(pReward.laurels)})}</span>` : ''}
      ${pReward.dust ? `<span class="hud-pill forge-cur-dust">${TX('results.dust', {v1: rewardCountSpan(pReward.dust)})}</span>` : ''}
      <span class="hud-pill ticket-pill">${TX('results.tickets-left', {pvpTicketsLeft: pvpTicketsLeft(), PVP_TICKETS_PER_DAY})}</span>
    </div>` : '';
  const aReward = m.asyncRewardEarned;
  const asyncHTML = (m.mode==='async' && m.asyncRunAfter) ? `<div class="winloss-conquest-rewards">
      ${m.asyncRunComplete ? `<span class="conquest-rank-badge">${m.asyncRunAfter.wins>=Ghosts.ASYNC.MAX_WINS ? TX('results.perfect-run') : TX('results.run-over')} · ${m.asyncRunAfter.wins}W–${m.asyncRunAfter.losses}L</span>` : `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.this-async-arena-run'))}">${TX('results.run-w-l', {wins: m.asyncRunAfter.wins, losses: m.asyncRunAfter.losses})}</span>`}
      ${aReward && aReward.gold>0 ? `<span class="hud-pill forge-cur-gold">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(aReward.gold)})}</span>` : ''}
      ${aReward && aReward.dust>0 ? `<span class="hud-pill forge-cur-dust">${TX('results.dust', {v1: rewardCountSpan(aReward.dust)})}</span>` : ''}
      ${aReward && aReward.metal>0 ? `<span class="hud-pill forge-cur-metal">${TX('results.metal', {v1: rewardCountSpan(aReward.metal)})}</span>` : ''}
    </div>` : '';
  const orReward = m.raidRewardEarned;
  const raidOfflineHTML = (m.mode==='raidOffline' && m.raidDamageDealt!=null) ? `<div class="winloss-conquest-rewards raid-results">
      ${raidRankEmblemHTML(m.raidRank, m.raidOverwhelmed, 'lg')  }<span class="conquest-rank-badge raid-dmg-pill">${m.raidAdminTest ? TX('results.nv-raid-admin-damage', {n: raidNum(m.raidDamageDealt), name: escapeHtml(m.raidBoss.name)}) : m.raidOverwhelmed ? TX('results.nv-raid-overwhelm', {n: raidNum(m.raidDamageDealt), name: escapeHtml(m.raidBoss.name)}) : TX('results.nv-raid-damage', {n: raidNum(m.raidDamageDealt), name: escapeHtml(m.raidBoss.name)})}</span>${m.raidTotalAfter != null ? raidTotalRankBadgeHTML(m.raidTotalAfter, {none: true}) : ''  }
      ${adminModeEnabled ? raidDamageCalcHTML(m) : ''  }${m.raidAdminTest ? `<span class="hud-pill nv-admin-test">${escapeHtml(TX('results.nv-admin-win'))}</span>` : ''}
      <span class="hud-pill" title="${escapeAttr(TX('results.shared-raid-hp-left-this-week'))}">${TX('results.hp-left', {raidRemainingAfter: raidNum(m.raidRemainingAfter), v2: m.raidRemainingAfter<=0?' — defeated!':''})  }</span>
      ${m.raidInk ? `<span class="hud-pill" title="${escapeAttr(TX('results.raid-materia-everyone-who-joins-brings'))}">${TX('results.abyssal-ink', {raidInk: m.raidInk})}</span>` : ''}${m.raidEggDrop ? `<span class="hud-pill rank-bonus-pill" title="${escapeAttr(TX('results.an-egg-found-after-the-raid'))}">${TX('results.an-egg-2', {v1: (EGG_KINDS[m.raidEggDrop]||{}).icon || '🥚'})}</span>` : ''}${''  }${m.raidBelow ? `<span class="hud-pill" title="${escapeAttr(TX('results.nv-full-reward-tip', {min: m.raidMinDamage}))}">${escapeHtml(TX('results.nv-full-reward-from', {min: m.raidMinDamage, dealt: m.raidBrambleDealt != null ? m.raidBrambleDealt : 0}))}</span>` : ''}
      ${orReward && orReward.gold>0 ? `<span class="hud-pill forge-cur-gold">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(orReward.gold)})}</span>` : ''}
      ${orReward && orReward.dust>0 ? `<span class="hud-pill forge-cur-dust">${TX('results.dust', {v1: rewardCountSpan(orReward.dust)})}</span>` : ''}
      ${m.raidCardDrop && getCardDefs()[m.raidCardDrop] ? `<div class="rw3-drop" title="${escapeAttr((m.winner === 1 ? TX('results.a-card-dropped-for-winning-the') : TX('results.rw2-raid-card-survived'))  )}"><div class="rw-head">${TX('results.cards-won')}</div>${raidRewardCardHTML(m.raidCardDrop, raidDropFrom(m, m.raidCardDrop))}</div>` : ''  }
    </div>` : '';
  const gReward = m.gauntletRewardEarned;
  const gauntletHTML = (m.mode==='gauntlet' && m.gauntletStreakAfter!=null) ? `<div class="winloss-conquest-rewards">
      ${m.gauntletRunComplete ? `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.you-won-in-a-row', {GAUNTLET_GOAL}))}">${TX('results.run-complete')}</span>` : `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.current-gauntlet-win-streak'))}">${TX('results.streak', {gauntletStreakAfter: m.gauntletStreakAfter, GAUNTLET_GOAL})}</span>`}
      <span class="hud-pill" title="${escapeAttr(TX('results.best-gauntlet-streak-so-far'))}">${TX('results.best', {gauntletBestAfter: m.gauntletBestAfter})}</span>
      ${gReward && gReward.gold>0 ? `<span class="hud-pill forge-cur-gold" title="${escapeAttr(TX('results.gauntlet-win-payout'))}">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(gReward.gold)})}</span>` : ''}
      ${gReward && gReward.dust>0 ? `<span class="hud-pill forge-cur-dust" title="${escapeAttr(TX('results.gauntlet-win-payout'))}">${TX('results.dust', {v1: rewardCountSpan(gReward.dust)})}</span>` : ''}
      ${gReward && gReward.metal>0 ? `<span class="hud-pill forge-cur-metal" title="${escapeAttr(TX('results.run-complete-bonus'))}">${TX('results.metal', {v1: rewardCountSpan(gReward.metal)})}</span>` : ''}
    </div>` : '';
  const liveHTML = liveResultHTML(m);
  const dReward = m.dungeonRewardEarned;
  const dungeonHTML = (m.mode==='dungeon') ? `<div class="winloss-conquest-rewards">
      ${m.dungeonRunComplete ? `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.you-cleared-all-dungeon-fights', {DUNGEON_STAGE_COUNT}))}">${TX('results.dungeon-cleared')}</span>`
        : m.dungeonRunFailed ? `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.the-run-ends-here'))}">${TX('results.run-failed-stage', {dungeonStageReached: m.dungeonStageReached, DUNGEON_STAGE_COUNT})}</span>`
        : `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.on-to-the-next-dungeon-fight'))}">${TX('results.stage-next', {dungeonStageAfter: m.dungeonStageAfter, DUNGEON_STAGE_COUNT})}</span>`}
      ${!m.dungeonRunFailed && !m.dungeonRunComplete ? `<span class="hud-pill" title="${escapeAttr(TX('results.cards-remaining-in-this-run-s'))}">${TX('results.cards-left', {dungeonDeckLeft: m.dungeonDeckLeft})}</span>` : ''}
      ${dReward && dReward.gold>0 ? `<span class="hud-pill forge-cur-gold" title="${escapeAttr(TX('results.full-clear-payout'))}">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(dReward.gold)})}</span>` : ''}
      ${dReward && dReward.dust>0 ? `<span class="hud-pill forge-cur-dust" title="${escapeAttr(TX('results.full-clear-payout'))}">${TX('results.dust', {v1: rewardCountSpan(dReward.dust)})}</span>` : ''}
      ${dReward && dReward.metal>0 ? `<span class="hud-pill forge-cur-metal" title="${escapeAttr(TX('results.full-clear-payout'))}">${TX('results.metal', {v1: rewardCountSpan(dReward.metal)})}</span>` : ''}
    </div>` : '';
  return `<div class="winloss-stats">
    ${(m.mode==='conquest' || m.mode==='tutorial') ? rewardsPanelHTML(m) : rewardsHTML}${raidHTML}${raidOfflineHTML}${pvpHTML}${asyncHTML}${gauntletHTML}${liveHTML}${dungeonHTML}${newAchievementsChipHTML(m)}
    <div class="wls-compact" aria-label="${escapeAttr(TX('results.fight-stats'))}">
      <span role="button" tabindex="0" title="${escapeAttr(m.mode==='raidOffline' ? TX('results.nv-dealt-side-tip', {dealt: totals.B.dealt}) : TX('results.damage-you-dealt-enemy', {dealt: totals.B.dealt}))}">${TX('results.dealt', {dealt: totals.A.dealt})}</span>${m.mode==='raidOffline' && m.raidBrambleDealt != null ? `<span role="button" tabindex="0" title="${escapeAttr(TX('results.nv-bramble-dealt-tip'))}">${TX('results.nv-bramble-dealt', {n: m.raidBrambleDealt})}</span>` : ''  }
      <span role="button" tabindex="0" title="${escapeAttr(TX('results.damage-you-took-enemy-took', {taken: totals.B.taken}))}">${TX('results.taken', {taken: totals.A.taken})}</span>
      <span role="button" tabindex="0" title="${escapeAttr(TX('results.your-biggest-single-hit-enemy', {biggestHit: totals.B.biggestHit}))}">${TX('results.best-hit', {biggestHit: totals.A.biggestHit})}</span>
    </div>${uxgLegendHTML()}
  </div>`;
}
function baseDustBurst(){
  const countEl = document.querySelector('.winloss-conquest-rewards .reward-count[data-bonus]'); if(!countEl || countEl.dataset.bursted) return;
  countEl.dataset.bursted = '1';
  const base = parseInt(countEl.getAttribute('data-target'), 10) || 0, cards = [...document.querySelectorAll('.winloss-conquest-rewards .rw-dust-card')];
  let total = base; const pill = countEl.closest('.rw-cur') || countEl;
  const rich = hasGsap() && fxAtLeast('low') && !reducedMotion();
  const add = n=>{ total += n; countEl.textContent = '+' + total; countEl.classList.add('is-counted'); if(rich){ gsap.fromTo(pill, {scale:1.14}, {scale:1, duration:.35, ease:'back.out(3)'}); } try{ SoundKit.waitTickTone && SoundKit.waitTickTone(); }catch(e){} };
  if(!rich || !cards.length){ cards.forEach(c=> c.classList.add('is-dusted')); add(parseInt(countEl.dataset.bonus, 10) || 0); return; }
  cards.forEach((card, i)=> setTimeout(()=>{
    card.classList.add('is-dusted'); try{ SoundKit.gold && SoundKit.gold(); }catch(e){}
    const a = card.getBoundingClientRect(), b = pill.getBoundingClientRect(), share = parseInt(card.dataset.dust, 10) || 0, N = 12;
    let landed = 0;
    for(let k = 0; k < N; k++){
      const p = document.createElement('span'); p.className = 'rw-dust-mote'; p.textContent = k % 3 ? '✦' : '✨'; p.setAttribute('aria-hidden', 'true'); document.body.appendChild(p);
      const sx = a.left + a.width*(0.2 + Math.random()*0.6), sy = a.top + a.height*(0.2 + Math.random()*0.6), ex = b.left + 18 + Math.random()*10, ey = b.top + b.height/2;
      gsap.set(p, {x:sx, y:sy, opacity:0, scale:.6});
      gsap.timeline({delay:k*0.03, onComplete:()=>{ p.remove(); if(++landed === N) add(share); }})
        .to(p, {opacity:1, scale:1.2, x:sx + (Math.random()*40 - 20), y:sy - 12 - Math.random()*22, duration:.22, ease:'power2.out'})
        .to(p, {x:ex, y:ey, scale:.5, duration:.45, ease:'power2.in'})
        .to(p, {opacity:0, duration:.08});
    }
  }, i*420));
}
function prayerTokenTip(n){ return TX('ui.prayer-token-tip', {n}); }
function exposedTip(n){ return TX('ui.exposed-tip', {n, s: n === 1 ? '' : 's'}); }
function sk3StatusBadges(c, badges){
  if(c.silenced > 0) badges.push(`<span class="abadge sk3-silenced" title="${escapeAttr(TX('ui.sk3-tip-silenced', {n: c.silenced}))}">🚫${c.silenced}</span>`);
  if(c.stymied > 0) badges.push(`<span class="abadge sk3-stymied" title="${escapeAttr(TX('ui.sk3-tip-stymied', {n: c.stymied}))}">⏸️${c.stymied}</span>`);
  if(c.exhaust > 0) badges.push(`<span class="abadge sk3-exhaust" title="${escapeAttr(TX('ui.sk3-tip-exhaust', {n: c.exhaust}))}">😫${c.exhaust}</span>`);
  if(c.petrifyLeft > 0) badges.push(`<span class="abadge sk3-petrify" title="${escapeAttr(TX('ui.sk3-tip-petrified', {n: c.petrifyLeft}))}">🪨${c.petrifyLeft}</span>`);
  if(c.grounded > 0) badges.push(`<span class="abadge sk3-grounded" title="${escapeAttr(TX('ui.sk3-tip-grounded', {n: c.grounded}))}">🧲${c.grounded}</span>`);
  if(c.stench > 0) badges.push(`<span class="abadge sk3-stench" style="color:#4d7c0f;text-decoration:underline wavy #65a30d" title="${escapeAttr(TX('ui.sk3-tip-stench', {n: Math.min(3, c.stench)}))}">🦨${c.stench}</span>`);
}
function layoutSec(sec){ return sec / layoutSpeedFor(matchState && matchState.speedMult); }
function playGoTo(){ return ((matchState && matchState.speedMult) || 1) >= PLAY_GOTO_SPEED; }
function reserveSlotPut(m, pid, row, slot){
  if(!m || typeof document === 'undefined') return null;
  const rowEl = document.querySelector(`#battlefieldInner .reserve-row[data-respid="${pid}"][data-resrow="${row}"]`); if(!rowEl) return null;
  const range = m._slotRange || 0, cells = rowEl.querySelectorAll(':scope > .board-card'), i = slot + range;
  if(!range || cells.length !== 2 * range + 1 || i < 0 || i >= cells.length) return null;
  const pl = m.players[pid], c = pl && pl.reserve && pl.reserve[row - 1] && pl.reserve[row - 1][slot]; if(!c) return null;
  const tmp = document.createElement('div'); tmp.innerHTML = boardCardHTML(c, getCardDefs(), {pid, extraClass:'is-reserve'});
  const el = tmp.firstElementChild; if(!el) return null;
  cells[i].replaceWith(el); try{ knownBoardUids.add(String(c.uid)); }catch(e){}
  try{ applySkinClasses(el); }catch(e){}
  return el;
}
function pl2BrambleMendFx(el){
  const tile = pl2BrambleTile(el); if(!tile || reducedMotion()) return;
  pl2BrambleChips(tile, {n: 5, dir: 'in'});
  tile.classList.remove('pl2-hq-mend'); void tile.offsetWidth; tile.classList.add('pl2-hq-mend'); setTimeout(()=> tile.classList.remove('pl2-hq-mend'), 760);
}
function bleedFadeDropVfx(uid){
  if(typeof fxLevel === 'function' && fxLevel() === 'none') return null;
  const el = boardCardEl(uid); if(!el) return null;
  const pip0 = el.querySelector('.abadge.bleed'), pip = pip0 && ui23Rect(pip0.getBoundingClientRect()) ? pip0 : null, r = (pip || el).getBoundingClientRect(), cr = el.getBoundingClientRect(); if(!ui23Rect(cr)) return null;
  const d = document.createElement('span'); d.className = 'bleed-drop'; d.textContent = '🩸'; d.setAttribute('aria-hidden', 'true');
  const fs = pip ? Math.max(17, Math.min(24, r.height * 1.15)) : 18, x0 = pip ? r.left + 1 : r.left + r.width / 2 - fs / 2, y0 = pip ? r.top : r.top + r.height * 0.3;
  d.style.cssText = `position:fixed; left:${x0}px; top:${y0}px; font-size:${fs}px; line-height:1; filter:grayscale(1) brightness(1.05) drop-shadow(0 1px 2px rgba(0,0,0,.55)); opacity:.95; pointer-events:none; z-index:71;`;
  document.body.appendChild(d);
  const fall = Math.max(20, cr.bottom - y0 + 6), dx = (pip && r.left > cr.left + cr.width / 2 ? 1 : -1) * Math.max(6, fs * 0.6);
  if(reducedMotion() || !d.animate){ d.style.transition = 'opacity .5s'; requestAnimationFrame(()=> d.style.opacity = '0'); setTimeout(()=> d.remove(), 600); return d; }
  const a = d.animate([
    {transform: 'translate(0, 0) rotate(0deg)', opacity: .9},
    {transform: `translate(${dx * .7}px, ${fall}px) rotate(${dx > 0 ? 30 : -30}deg)`, opacity: .85, offset: .62},
    {transform: `translate(${dx * .9}px, ${fall - fs * .45}px) rotate(${dx > 0 ? 38 : -38}deg)`, opacity: .8, offset: .76},
    {transform: `translate(${dx}px, ${fall}px) rotate(${dx > 0 ? 44 : -44}deg) scaleY(.75)`, opacity: .7, offset: .88},
    {transform: `translate(${dx}px, ${fall + 2}px) rotate(${dx > 0 ? 44 : -44}deg) scaleY(.4)`, opacity: 0}], {duration: 1100, easing: 'cubic-bezier(.5,0,.85,.55)', fill: 'forwards'});
  a.onfinish = ()=> d.remove(); setTimeout(()=> d.remove(), 1600); return d; }
function rabidFrothVfx(el){ fx7Run(el, 1100, (add, r)=>{ add('rim', '--c:#d6402a;', [{opacity:0}, {opacity:.9, offset:.25}, {opacity:.35, offset:.5}, {opacity:.8, offset:.7}, {opacity:0}], {still:true, ms:850, peak:.7});
  for(let i = 0; i < 7; i++){ const w = 8 + (i % 3)*4, x = r.width*(.2 + ((i*37) % 60)/100);
    add('foam', `left:${x}px; top:${r.height*.55}px; width:${w}px; height:${w}px;`, [FX7_C(0, 0, .3, 0), Object.assign(FX7_C((i % 2 ? 6 : -6), -r.height*.12, 1, .95), {offset:.55}), FX7_C((i % 2 ? 10 : -10), -r.height*.24, 1.6, 0)], {ms:700, delay:i*60}); } }); }
function fx9CardHost(el, ms, cls){
  const card = el && el.closest ? (el.closest('.board-card') || el) : null; if(!card || !card.isConnected) return null;
  const h = document.createElement('div'); h.className = 'fx9-host' + (cls ? ' ' + cls : ''); h.setAttribute('aria-hidden', 'true');
  card.appendChild(h); setTimeout(()=> h.remove(), ms || 1200); return h;
}
function fx9GuardMem(c, up){ const m = typeof matchState !== 'undefined' ? matchState : null; if(!m || !c || c.uid == null) return up;
  const mem = m._fx9Guard || (m._fx9Guard = new Map()), k = String(c.uid), was = mem.has(k) ? mem.get(k) : up; mem.set(k, up); return was; }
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
function bnNext(){
  clearTimeout(BN.t); BN.cur = null;
  const n = BN.q.shift(); if(!n) return;
  const h = bnHost(); if(!h) return;
  const el = document.createElement('div'); el.className = 'bn-pill bn-' + (n.kind || 'info'); el.innerHTML = n.html;
  h.textContent = ''; h.appendChild(el); BN.cur = {el, key: n.key};
  const k = Math.max(0.5, (typeof matchState !== 'undefined' && matchState && matchState.speedMult) || 1), ms = Math.max(800, Math.round((n.ms || 1400) / Math.sqrt(k)));
  BN.t = setTimeout(()=>{ el.classList.add('bn-out'); BN.t = setTimeout(()=>{ el.remove(); bnNext(); }, 200); }, ms);
}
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
function flashDodge(el, reason){
  if(!el) return;
  SoundKit.dodge();
  if(el.dataset && el.dataset.sfxDodge){ delete el.dataset.sfxDodge; return; }
  el.classList.add('dodge');
  setTimeout(()=> el.classList.remove('dodge'), 400);
  missCallout(el, reason);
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
function hitStop(ms){
  if(!hasGsap() || reducedMotion()) return;
  if(matchState && (matchState.speedMult||1) > 1) return;
  if(typeof fxStyle === 'function' && fxStyle() === 'minimal') return;
  const now = performance.now(); if(now < hitStopUntil) return;
  hitStopUntil = now + ms + 120;
  gsap.globalTimeline.timeScale(0.06); const tok = ++hitStopTok;
  setTimeout(()=>{ if(tok === hitStopTok) gsap.globalTimeline.timeScale(1); }, ms);
}
function dmgLogText(dmg, dmgType, ev){ const di = DMG_ICON[dmgType], w = DMG_NAME[dmgType], n = ev ? dnLogNum(dmg, ev) : dmg; return di && w ? `${n} ${di[0]} ${w} damage` : String(n); }
function keywordCuesForHit(ev, attEl, targetEl){
  const defs = getCardDefs();
  const attDef = defs[ev.attDefId] || {};
  const targetDef = ev.targetDefId ? (defs[ev.targetDefId]||{}) : null;
  const ae = attDef.effects||{}, te = (targetDef&&targetDef.effects)||{};
  if(ae.quick && attEl){ SoundKit.quick(); floatText(attEl, '⚡ Speed 2!', 'quick'); }
  if(ae.swift && attEl){ (SoundKit.swiftZip || SoundKit.quick)(); floatText(attEl, '💨 Swift!', 'quick'); }
  if(ae.rage && attEl && attEl.classList.contains('raging')) SoundKit.growl();
  if(ev.type==='hitHQ' && ae.stealth && targetEl){ SoundKit.stealthTone(); floatText(targetEl, '👻 Stealth!', 'debuff'); }
  if(ae.reload && attEl){ setTimeout(()=> { SoundKit.reloadTone(); floatText(attEl, '🔄 Reloading', ''); }, animMs().strike+40); }
  if(ev.ambush && attEl){ setTimeout(()=> { SoundKit.ambushTone(); floatText(attEl, '🗡 Ambush!', 'quick'); try{ ambushEcho(attEl); }catch(e){} }, animMs().windup-40); }
  if(ev.type==='hitHQ' && ev.siege && targetEl){ setTimeout(()=> { SoundKit.siegeTone(); floatText(targetEl, '🏰 Siege!', 'debuff'); }, 60); }
  if(ev.type==='hitHQ' && ev.bulwark>0 && targetEl){ setTimeout(()=> { SoundKit.bulwarkTone(); floatText(targetEl, '🛡 -'+ev.bulwark+' blocked', ''); }, 140); }
  if(ev.crit && !ev.ambush && (targetEl||attEl)){ setTimeout(()=> { SoundKit.critTone(); }, Math.max(0, animMs().windup-20)); }
  if(ev.pierced && targetEl){ setTimeout(()=> { SoundKit.rendTone(); floatText(targetEl, '🗡 Pierced!', 'debuff'); }, 100); }
  if(ev.festerBonus>0 && targetEl){ setTimeout(()=> { SoundKit.festerBite(); floatText(targetEl, '+'+ev.festerBonus+'☠ Fester', 'poison'); }, 170); }
  if(ev.ruptureBonus>0 && targetEl){ setTimeout(()=> { SoundKit.ruptureBite(); floatText(targetEl, '+'+ev.ruptureBonus+'🩸 Rupture', 'bleed'); }, 170); }
  if((ev.type==='hit' || ev.type==='hitHQ') && (ev.fork || ev.swipe || ev.sweep) && targetEl && !ev._cleave && ev.forkSwing == null){
    const label = ev.sweep ? '🪓 Cleave!' : ev.prong==='octolash' ? '🐙 Lash!' : ev.prong==='bulldoze' ? '🚜 Bulldoze!'   : ev.prong==='trident' ? '🔱 Trident!' : ev.prong==='pitchfork' ? '🔱 Pitchfork!' : '⇔ Fork!';
    const am = animMs(), at = ev.ranged ? am.windup + am.projectile : am.windup + am.impactPad;
    setTimeout(()=> { (ev.sweep ? SoundKit.sweepTone() : SoundKit.swipeTone()); floatText(targetEl, label, 'quick'); }, Math.max(0, at - 100));
  }
}
function cleaveIsSide(ev){ return !!ev && (ev.type==='sweepWhiff' || ((ev.type==='hit' || ev.type==='evaded') && !!ev.sweep)); }
function quickImpactMs(ev){
  try{ if(!ev || !['hit', 'hitHQ', 'evaded', 'blindMiss'].includes(ev.type) || ev.ranged || ev._cleave || ev.sweep || ev.fork || ev.swipe || ev.pounce || ev.source) return null;
    if(ev.type === 'blindMiss' && ev.targetKind && ev.targetKind !== 'card' && ev.targetKind !== 'hq') return null;
    if(!window.SkillFX || !SkillFX.quickStrike || reducedMotion() || !fxAtLeast('med')) return null;
    const d = getCardDefs()[ev.attDefId]; if(!d || !(d.effects||{}).quick) return null;
    return 150;
  }catch(e){ return null; } }
function bossGimmickRowKey(id){ return 'boss-' + id; }
function vfx5TideSame(m, ev){ const was = m._vfx5Tide; m._vfx5Tide = ev.tide; return was === ev.tide; }
function showUpkeepChip(){
  hideUpkeepChip();
  const host = document.getElementById('battlefieldEl'); if(!host) return;
  const c = document.createElement('div'); c.className = 'upkeep-chip'; c.id = 'upkeepChip'; c.setAttribute('role', 'status');
  c.textContent = '⏳ Upkeep'; host.appendChild(c);
}
function shakeStrengthForArrival(hp){ hp = Number(hp)||0; return hp > 20 ? Math.min(1, (hp - 20) / 180) : 0; }
function shakeStrengthForHit(dmg){ dmg = Number(dmg)||0; return dmg > 15 ? Math.min(1, (dmg - 15) / 85) : 0; }
function sixthPassVfx(ev){
  if(!ev || !matchState) return;
  const F = window.SkillFX || null, rcs = matchState.replayCards || {};
  const sfx = name=>{ try{ SoundKit[name] && SoundKit[name](); }catch(e){} };
  if(ev.type==='fireball'){
    const a = boardCardEl(ev.attUid), t = ev.castle ? hqTileEl(ev.targetSide) : boardCardEl(ev.targetUid), sides = (ev.uids||[]).filter(u=> u !== ev.targetUid).map(boardCardEl).filter(Boolean);
    if(F && F.fireball && a && t) F.fireball(a, t, {sides}); else if(t) try{ floatText(t, '🟠 Fireball!', 'dmg'); }catch(e){}
    sfx('burnAway');
  }
  if(ev.type==='meteor'){
    const t = ev.castle ? hqTileEl(ev.targetSide) : boardCardEl(ev.targetUid), sides = (ev.sideUids||[]).map(boardCardEl).filter(Boolean);
    if(F && F.meteor && t) F.meteor(t, {sides, host:null}); else if(t) try{ floatText(t, '☄️ Meteor!', 'dmg'); }catch(e){}
    try{ battlefieldShake(Math.min(1, 0.35 + (ev.n||20)/60)); }catch(e){}
    if(t && !ev.castle){ t.classList.add('meteor-crater'); matchState.meteorCraters = Object.assign(matchState.meteorCraters || {}, {[ev.targetUid]: true}); }
    sfx('knockOut');
  }
  if(ev.type==='meteorBurn'){
    const el = ev.uid != null ? boardCardEl(ev.uid) : null;
    if(el){ try{ dnFloat(el, ev.dmg, {type:'heat', mods: ev.mods}); }catch(e){}   if(F && F.scorch && fxAtLeast('low') && !ui27Away())   try{ F.scorch(el, {}); }catch(e){} }
    if(!ev.left){ const c = boardCardEl(ev.craterUid); if(c) c.classList.remove('meteor-crater'); if(el) el.classList.remove('meteor-crater'); if(matchState.meteorCraters) delete matchState.meteorCraters[ev.craterUid]; }
  }
  if(ev.type==='banana'){
    const me = boardCardEl(ev.uid);
    if(ev.action === 'eat'){ if(F && F.munch && me) F.munch(me, {glyph:'🍌'}); if(me) try{ floatText(me, ev.bananarang ? '🍌🪃 Munch!' : '🍌 Munch!', 'heal'); }catch(e){} }
    else { const t = ev.castle ? hqTileEl(ev.targetSide) : boardCardEl(ev.targetUid); if(F && F.bananaThrow && me && t) F.bananaThrow(me, t, {}); sfx('boomerangWhirr'); }
  }
  if(ev.type==='durian'){
    const rc = rcs[ev.uid]; if(rc) rc.thornsBonus = ev.bonus; try{ updateCardStatusDisplay(ev.uid); }catch(e){}
    const el = boardCardEl(ev.uid); if(el){ if(F && F.munch) F.munch(el, {glyph:'<i class="ico-durian big"></i>'}); try{ floatText(el, '🌵 Thorns +1', 'buff'); }catch(e){} }
  }
  if(ev.type==='psychic'){
    const t = boardCardEl(ev.targetUid);
    if(t){ if(F && F.mindWave) try{ F.mindWave(boardCardEl(ev.attUid), t, {immune:!!ev.immune}); }catch(e){} try{ dnFloat(t, ev.immune ? 0 : ev.dmg, {type:'psychic', mods: ev.immune ? ['immune'] : ev.dampened ? ['resist'] : null}); }catch(e){} }
    if(!ev.immune){ const rc = rcs[ev.targetUid]; if(rc) rc.hp = Math.max(0, (rc.hp||0) - (ev.dmg||0)); try{ updateCardHpDisplay(ev.targetUid); }catch(e){} }
  }
  if(ev.type==='smokeBomb'){
    const me = boardCardEl(ev.uid), t = boardCardEl(ev.targetUid), rc = rcs[ev.targetUid];
    if(rc){ if(ev.effect === 'smoke') rc.smoke = 1; else if(ev.effect === 'blind') rc.blind = Math.max(rc.blind||0, 1); }
    const land = ()=>{ try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} if(t) try{ floatText(t, ev.effect === 'smoke' ? '🌫️ Smoke' : ev.effect === 'blind' ? '👁 Blinded' : '👃 Sniffs it off', ev.effect === 'blind' ? 'debuff' : 'buff'); }catch(e){} };
    const C = window.FX && FX.C;
    if(C && C.smokeBomb && me && t && fxAtLeast('med') && !reducedMotion()) C.smokeBomb(me, t, {onImpact: land, effect: ev.effect});
    else if(F && F.smokeBomb && me && t) F.smokeBomb(me, t, {onImpact: land}); else land();
    sfx('boomerangWhirr');
  }
  if(ev.type==='statusFx' && ev.kind==='unitShield'){
    const rc = rcs[ev.targetUid]; if(rc) rc.shield = ev.total; try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} try{ SoundKit.shieldTone(); }catch(e){}
    const el = boardCardEl(ev.targetUid); if(el){ try{ floatText(el, '💠 +' + ev.amount, 'buff'); }catch(e){} if(F && F.shieldUp) try{ F.shieldUp(el, {}); }catch(e){} }
  }
  if(ev.type==='shieldSoak'){
    vis4PatchShieldFx(); const am = animMs(), at = matchState.resolving ? am.windup + am.impactPad : 0;
    const rc = rcs[ev.uid]; if(rc) rc.shield = ev.left;
    setTimeout(()=>{ try{ updateCardStatusDisplay(ev.uid); }catch(e){}
      const el = boardCardEl(ev.uid); if(el) try{ floatText(el, ev.left ? '💠 -' + ev.soaked : '💠 Shield breaks', 'debuff'); }catch(e){}
      try{ ev.left ? SoundKit.shield() : SoundKit.iceShatter(); }catch(e){} }, at);
  }
  if(ev.type==='electricity'){
    matchState.pendingElectric = {attUid: ev.attUid, targetUid: ev.targetUid};
    if(ev.arcUid == null) sfx('shockTone');
  }
}
function electricityImpactMs(ev){ const n = Math.max(1, electricChain(ev).length - 1); return (n - 1)*152 + 70; }
function vis3PipOffset(img){
  const e = /emoji-(\S+) emo e-(\S+)/.exec(img.className), key = e ? e[0] : img.complete && img.naturalWidth ? img.currentSrc || img.src : undefined;
  if(key === undefined || VIS3_PIP_OFF.has(key)) return VIS3_PIP_OFF.get(key);
  let off = null; const far = (fx, fy)=> Math.abs(fx) >= .04 || Math.abs(fy) >= .04 ? [fx, fy] : null;
  if(e){ const t = EMOJI_ATLAS && EMOJI_ATLAS[e[1]], q = t && t.off && t.off[e[2]]; if(q) off = far(-q[0], -q[1]); }
  else try{ const N = 48, cv = document.createElement('canvas'); cv.width = N; cv.height = N; const g = cv.getContext('2d', {willReadFrequently: true}); g.drawImage(img, 0, 0, N, N);
    const d = g.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for(let y = 0; y < N; y++) for(let x = 0; x < N; x++) if(d[(y * N + x) * 4 + 3] > 60){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; }
    if(x1 >= 0) off = far((x0 + x1 + 1) / 2 / N - .5, (y0 + y1 + 1) / 2 / N - .5); }catch(err){}
  VIS3_PIP_OFF.set(key, off); return off;
}
function vis3TrapRingHTML(){ let s = ''; for(let i = 0; i < 8; i++) s += `<i style="--a:${i * 45}deg; --d:${(i * 0.21).toFixed(2)}s"></i><b style="--a:${i * 45}deg; --d:${(i * 0.21 + 0.1).toFixed(2)}s"></b>`; return `<span class="vis3-trap-ring" aria-hidden="true">${s}</span>`; }
function vis5HzArm(ev){
  try{ const m = matchState; if(!m || !ev || !(ev.n > 0) || (ev.hidden && tiles1Hidden(ev.bySide === 'B' ? 2 : 1))) return;
    const e = m.vis5Hz[k] || (m.vis5Hz[k] = {h: {}, t: 0}); e.h[ev.kind] = ev.n; e.t = Date.now();
    const cell = w2CellEl(ev.pid, ev.slot);
    if(cell && !cell.querySelector('.w2-hazard-mark.' + ev.kind)){ cell.insertAdjacentHTML('beforeend', w2HazardMark({[ev.kind]: ev.n})); cell.classList.add('w2-hazard'); if(ev.kind === 'scorch') cell.classList.add('w2-scorch'); cell.removeAttribute('aria-hidden'); }
  }catch(e){}
}
function eqGrantText(grant){ return grant ? Object.entries(grant).map(([k, v])=>{ const rs = eqResistText(k, v); if(rs) return rs; const pd = PASSIVE_DEFS.find(p=> p.key === k); return (pd ? pd.label : k) + valSuffix(v); }).join(', ') : ''; }
function eqResistText(k, v){ if(k !== 'resist' || !Array.isArray(v)) return ''; return v.map(t=> t === 'heat' || t === 'fire' ? TX('ui.fx4-fire-resistance') : TX('ui.fx4-resist-x', {x: t})).join(', '); }
function eqDetailLine(liveCard){
  const m = matchState, u = liveCard ? (eqLiveUnit(m, liveCard.uid) || liveCard) : null; if(!u || !u.equipment) return null;
  const d = getCardDefs()[u.equipment] || {}, g = eqGrantText((d.equip || {}).grant);
  return u.equipOn ? TX('ui.eq-equipped', {name: d.name || u.equipment, a: d.attack || 0, h: d.health || 0, grant: g ? ', ' + g : ''}) : TX('ui.eq-equipping', {name: d.name || u.equipment});
}
function eqPlayHazardAt(uid, cell, dropPoint){
  const m = matchState; if(!m || uid == null || !cell) return false;
  const [tp, sl] = String(cell.getAttribute('data-hzcell')).split(':').map(Number);
  const ok = (m.engine.hazardTargets(m.players, activePlayerId(m), (m.players[activePlayerId(m)].hand.find(h=> h.uid === uid) || {}).defId) || []).some(t=> t.pid === tp && t.slot === sl);
  if(!ok){ battleToast(TX('toast.eq-hz-no'), 'warn'); return true; }
  playCardByUid(uid, sl, dropPoint, {hazardPid: tp}); return true;
}
function eq2DurMax(defId){ const d = getCardDefs()[defId] || {}; try{ if(typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.equipDurOf) return BramblewoodBudget.equipDurOf(d); }catch(e){} return 3; }
function eq2PipsHTML(n, max){ let s = ''; for(let i = 0; i < max; i++) s += `<i class="eq2-pip${i < n ? ' on' : ''}"></i>`; return `<span class="eq2-pips" aria-hidden="true">${s}</span>`; }
function eq2MarksHTML(pid, c){
  if(!c || c.uid == null) return ''; const defs = getCardDefs(), d = defs[c.defId] || {}; let out = '';
  if(c.equipment){ const e = defs[c.equipment] || {}, max = eq2DurMax(c.equipment), dur = c.equipDur != null ? c.equipDur : max, g = eqGrantText((e.equip || {}).grant);
    const tip = (c.equipOn ? TX('ui.eq-equipped', {name: e.name || c.equipment, a: e.attack || 0, h: e.health || 0, grant: g ? ', ' + g : ''}) : TX('ui.eq-equipping', {name: e.name || c.equipment})) + ' ' + TX('ui.eq2-dur', {n: dur, max});
    const lmax = eqHardyOf(e), lv = c.equipLives != null ? c.equipLives : lmax;
    const rings = lmax > 1 ? `<span class="e10-rings" aria-hidden="true" style="display:block; line-height:1; font-size:7px; color:#ffd56a; letter-spacing:-1px;">${'◯'.repeat(Math.max(0, lv))}</span>` : '';
    out += `<span class="eq-under${c.equipOn ? '' : ' is-equipping'}${dur <= 1 ? ' is-worn' : ''}" title="${escapeAttr(tip + (lmax > 1 ? ' ' + TX('ui.e10-hardy-left', {n: lv, max: lmax}) : ''))}">${rings}${e.icon || '⚒️'}${eq2PipsHTML(dur, max)}</span>`; }
  out += eq2HpBarHTML(c, d);
  if(c.diveAloft != null) out += en7DiveMarksHTML(c);
  if(c.parasite){ const pd = defs[c.parasite.defId] || {};
    out += `<span class="eq2-para" title="${escapeAttr(TX('ui.eq2-para-tip', {name: pd.name || c.parasite.defId, a: c.parasite.atk, h: c.parasite.hp}))}">${pd.icon || '🪱'}<small>${c.parasite.atk}</small></span>`; }
  const m = matchState; if(m && pid != null && pid !== viewerHandPid(m)) out += `<span class="eq2-para-drop" data-parauid="${c.uid}" title="${escapeAttr(TX('ui.eq2-para-target'))}" aria-hidden="true"></span>`;
  return `<span class="eq2-marks" data-eq2pid="${pid}">${out}</span>`;
}
function eq2Shatter(el, icon){
  if(!el || (typeof fxAtLeast === 'function' && !fxAtLeast('low'))) return;
  const s = document.createElement('span'); s.className = 'eq2-shatter'; s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<b>${icon || '⚒️'}</b>` + [0, 1, 2, 3, 4].map(i=> `<i style="--a:${i * 72 + 20}deg"></i>`).join('');
  el.appendChild(s); setTimeout(()=> s.remove(), 900);
}
function en7DiveMarksHTML(c){
  if(c.diveMode === 'ground'){ const tg = TX('ui.eng32-tip-ground'); return `<span class="en7-shadow eng32-gshadow" aria-hidden="true"></span><span class="en7-dive-tag" title="${escapeAttr(tg)}" aria-label="${escapeAttr(tg)}">⤵️</span>`; }
  const under = c.diveMode === 'tide', tip = TX(under ? 'ui.en7-tip-under' : 'ui.en7-tip-aloft');
  return under ? `<span class="en7-water" aria-hidden="true"><i></i><i></i></span><span class="en7-dive-tag" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">🌊</span>`
    : `<span class="en7-shadow" aria-hidden="true"></span><span class="en7-dive-tag" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">☁️</span>`;
}
function eng32DiveCls(c){ const m = c && c.diveMode; return m === 'tide' ? 'en7-under' : m === 'ground' ? 'eng32-ground eng32-t' + eng32Tilt(c.uid) : 'en7-aloft'; }
function eng32DiveToggle(el, on, mode, uid){ if(!el) return; const t = eng32Tilt(uid);
  el.classList.toggle('en7-aloft', !!on && mode !== 'tide' && mode !== 'ground'); el.classList.toggle('en7-under', !!on && mode === 'tide'); el.classList.toggle('eng32-ground', !!on && mode === 'ground');
  ENG32_TILTS.forEach((x, i)=> el.classList.toggle('eng32-t' + i, !!on && mode === 'ground' && i === t)); }
function en7Anim(t, frames, ms){ if(!t || reducedMotion() || !fxAtLeast('low')) return null; try{ return t.animate(frames, {duration: ms, easing: 'cubic-bezier(.3,.7,.4,1)'}); }catch(e){ return null; } }
function en7LogText(ev, nm){
  if(ev.type === 'diveRise') return {cls:'', text: TX(ev.mode === 'tide' ? 'ui.en7-log-under' : ev.mode === 'ground' ? 'ui.eng32-log-ground' : 'ui.en7-log-aloft', {unit: nm(ev.defId)})};
  if(ev.type === 'diveLand') return {cls:'', text: TX('ui.en7-log-land', {unit: nm(ev.defId)})};
  if(ev.type === 'dive' && ev.strike){ const b = ev.bonus > 0;
    return {cls:'', text: ev.targetDefId ? TX(b ? 'ui.eq2-log-dive' : 'ui.eng32-log-dive0', {unit: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.bonus}) : TX(b ? 'ui.en7-log-strike-none' : 'ui.eng32-log-dive0-bramble', {unit: nm(ev.attDefId), n: ev.bonus})}; }
  if(ev.type === 'evaded' && (ev.reason === 'aloft' || ev.reason === 'under')) return {cls:'', text: TX('ui.en7-log-miss', {att: nm(ev.attDefId), unit: nm(ev.targetDefId)})};
  if(ev.type === 'evaded' && ev.reason === 'ritual') return {cls:'', text: TX('ui.rc1-log-ritual', {att: nm(ev.attDefId), unit: nm(ev.targetDefId)})};
  return null;
}
function tf20Rings(ev, color, mud){
  if(!vfx7Draws()) return; const cols = ev.cols || [];
  cols.forEach((sl, i)=> [1, 2].forEach(pid=>{ const u = tiles1UnitAt(pid, sl), el = w2CellEl(pid, sl) || (u && boardCardEl(u.uid)); if(!el) return;
    if(mud){ if(!u) cd1MudSplat(el); return; }
    tf20Ring(el, color, 90*i + 40*(pid - 1)); }));
}
function sk2LogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'sk2'){ const name = nm(ev.defId);
    if(ev.kind === 'harvest') return {cls:'gold', text: ev.forced ? TX('ui.sk2-log-harvest-forced', {name, n: ev.amount}) : TX('ui.sk2-log-harvest', {name, n: ev.amount})};
    if(ev.kind === 'pickpocket') return {cls:'', text:TX('ui.sk2-log-pickpocket', {name, n: ev.amount, target: nm(ev.targetDefId)})};
    if(ev.kind === 'pickpocketRes') return {cls:'gold', text:TX('ui.sk2-log-pickpocket-res', {name, list: sk2ResList(ev.taken)})};
    if(ev.kind === 'sabotage') return {cls:'', text:TX('ui.sk2-log-sabotage', {name, list: sk2ResList(ev.lost)})};
    if(ev.kind === 'arson') return {cls:'', text:TX('ui.sk2-log-arson', {name, n: ev.amount})};
    if(ev.kind === 'plunder') return {cls:'gold', text:TX(ev.res === 'lumber' ? 'ui.econ-log-plunder-lumber' : 'ui.econ-log-plunder', {name, n: ev.amount})};
    if(ev.kind === 'fortify') return {cls:'', text:TX('ui.sk2-log-fortify', {name})};
    if(ev.kind === 'noRoom') return {cls:'', text:TX('ui.sk2-log-no-room', {name})};
    if(ev.kind === 'disarmFull') return {cls:'', text:TX('ui.sk2-log-disarm-full', {name})};
    if(ev.kind === 'disarm') return {cls:'gold', text: ev.lone ? TX('ui.sk2-log-disarm', {name, item: nm(ev.equipDefId)}) : TX('ui.sk2-log-disarm-from', {name, item: nm(ev.equipDefId), target: nm(ev.targetDefId)})};
    if(ev.kind === 'pay') return {cls:'', text:TX('ui.sk2-log-pay', {name, list: sk2ResList(ev.price)})};
    if(ev.kind === 'cantPay') return {cls:'', text:TX('ui.sk2-log-cant-pay', {name, list: sk2ResList(ev.price)})};
    return null; }
  if(ev.type === 'statusFx' && (ev.kind === 'sk2Scavenge' || ev.kind === 'sk2Salvage')){ const name = nm(ev.attDefId), stone = ev.kind === 'sk2Salvage';
    if(ev.gain > 0) return {cls:'gold', text: stone ? TX('ui.sk2-log-salvage-stone', {name, n: ev.gain}) : TX('ui.sk2-log-scavenge-lumber', {name, n: ev.gain})};
    return {cls:'', text: stone ? TX('ui.sk2-log-salvage', {name, total: ev.total}) : TX('ui.sk2-log-scavenge', {name, total: ev.total})}; }
  if(ev.type === 'equipLaid' && ev.forged) return {cls:'', text:TX('ui.sk2-log-forge', {name: nm(ev.byDefId), item: nm(ev.equipDefId)})};
  if(ev.type === 'statusFx' && ev.kind === 'transform') return {cls:'gold', text: ev.name && ev.name !== 'lycanthropy' && TRANSFORM_ICON[ev.name] ? TX('ui.log-tf-named', {name: nm(ev.attDefId), title: transformPresetName(ev.name)}) : TX('ui.log-transform', {name: nm(ev.attDefId)})};
  if(ev.type === 'crown'){ const who = ev.defId ? nm(ev.defId) : '', from = ev.fromDefId ? nm(ev.fromDefId) : '';
    if(ev.kind === 'take') return {cls:'gold', text:TX('ui.log-crown-take', {name: who})};
    if(ev.kind === 'drop') return {cls:'', text: who ? TX('ui.log-crown-drop', {name: who}) : TX('ui.log-crown-drop-gone')};
    if(ev.kind === 'pickup') return {cls:'gold', text:TX('ui.log-crown-pickup', {name: who})};
    if(ev.kind === 'liege') return {cls:'gold', text:TX('ui.log-crown-liege', {name: who})};
    if(ev.kind === 'steal') return {cls:'gold', text:TX('ui.log-crown-steal', {name: who, from})};
    if(ev.kind === 'fade') return {cls:'gold', text:TX('ui.log-crown-fade', {n: ev.gold || 0})};
    return null; }
  if(ev.type === 'gold') return ev.why === 'tribute' ? {cls:'gold', text:TX('ui.log-tribute', {name: nm(ev.defId), n: ev.amount})} : ev.defId ? {cls:'gold', text:TX('ui.log-econ-gold', {name: nm(ev.defId), n: ev.amount})} : null;
  if(ev.type === 'statusFx' && ev.kind === 'sk2Berry') return {cls:'', text:TX('ui.sk2-log-berry', {name: nm(ev.attDefId), total: ev.total})};
  if(ev.type === 'statusFx' && ev.kind === 'sk2BerryEat') return {cls:'', text:''};
  if(ev.type === 'heal' && ev.cause === 'repair') return {cls:'heal', text:TX('ui.sk2-log-repair', {name: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.amount})};
  if(ev.type === 'heal' && ev.cause === 'forage') return {cls:'heal', text:TX('ui.sk2-log-forage', {name: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.amount})};
  if(ev.type === 'rebuild' && ev.repair) return {cls:'heal', text:TX('ui.sk2-log-repair-bramble', {name: nm(ev.defId), n: ev.amount})};
  if(ev.type === 'skipTurn' && ev.reason === 'milling') return {cls:'', text:TX('ui.sk2-log-mill-holds', {name: nm(ev.defId)})};
  return null;
}
function rebuildVfx(ev){
  if(!ev || ev.type !== 'rebuild' || !matchState) return;
  const m = matchState, side = ev.side, amt = Math.max(0, Number(ev.amount)||0); if(!amt) return;
  const pl = m.players && m.players[side === 'A' ? 1 : 2];
  if(m.resolving && m.displayHqHp && m.displayHqHp[side] != null) m.displayHqHp[side] = Math.min((pl && pl.hq && pl.hq.maxHp) || Infinity, m.displayHqHp[side] + amt);
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  w2Later(m.resolving ? 0 : 420, ()=>{
    const castle = hqTileEl(side), src = ev.uid != null ? boardCardEl(ev.uid) : null, calm = reducedMotion() || fxLevel() === 'none';
    if(!calm && castle) floatGlyphs(src || castle, castle, src ? ['🪵', '🧱', '🪨', '🪵'] : ['🧱', '🪵'], {size:20, rise: src ? 46 : 24, rise2: src ? 4 : 30, ms:780});
    snd('woodKnock');
    setTimeout(()=>{
      try{ updateHqHpDisplay(side); }catch(e){}
      try{ floatText(hqRibbonFloatAnchor(side) || castle, '🔨 +' + amt, 'heal hq-big'); }catch(e){}
      const c2 = hqTileEl(side), tile = c2 && (c2.classList.contains('card-tile') ? c2 : (c2.querySelector('.card-tile') || c2));
      if(tile && !calm && tile.animate) try{ tile.animate([{transform:'scale(1)'}, {transform:'scale(1.045) translateY(-2px)', offset:.35}, {transform:'scale(.99) translateY(1px)', offset:.7}, {transform:'scale(1)'}], {duration:380, easing:'ease-out'}); }catch(e){}
      if(tile && !calm) pl2BrambleMendFx(tile);
      snd('woodKnock'); snd('healTone');
    }, calm ? 0 : 760);
  });
}
function devilPulse(el){
  if(!el || typeof el.getBoundingClientRect !== 'function' || reducedMotion() || fxLevel() === 'none') return;
  const r = el.getBoundingClientRect(); if(!(r.width > 0)) return;
  const d = document.createElement('div'); d.className = 'devil-pay-pulse'; d.setAttribute('aria-hidden', 'true'); d.textContent = '⛧';
  Object.assign(d.style, {position:'fixed', left:(r.left + r.width/2) + 'px', top:(r.top + r.height/2) + 'px', zIndex:9990, pointerEvents:'none', font:'900 46px/1 system-ui',
    color:'#b04fd0', textShadow:'0 0 10px #6b1f8a, 0 0 22px #3a0a52', transform:'translate(-50%,-50%)'});
  document.body.appendChild(d);
  const ring = document.createElement('div'); ring.setAttribute('aria-hidden', 'true');
  Object.assign(ring.style, {position:'fixed', left:(r.left + r.width/2) + 'px', top:(r.top + r.height/2) + 'px', width:Math.max(40, Math.min(r.width, 140)) + 'px', height:Math.max(40, Math.min(r.width, 140)) + 'px',
    borderRadius:'50%', border:'3px solid #8b3fbf', boxShadow:'0 0 14px #6b1f8a, inset 0 0 12px #6b1f8a', zIndex:9989, pointerEvents:'none', transform:'translate(-50%,-50%)'});
  document.body.appendChild(ring);
  const done = ()=>{ d.remove(); ring.remove(); };
  try{
    d.animate([{opacity:0, transform:'translate(-50%,-140%) scale(1.6) rotate(-40deg)'}, {opacity:1, transform:'translate(-50%,-50%) scale(1) rotate(0deg)', offset:.45}, {opacity:0, transform:'translate(-50%,-50%) scale(.4) rotate(30deg)'}], {duration:900, easing:'ease-in'});
    ring.animate([{opacity:0, transform:'translate(-50%,-50%) scale(1.5)'}, {opacity:.9, transform:'translate(-50%,-50%) scale(.9)', offset:.5}, {opacity:0, transform:'translate(-50%,-50%) scale(.3)'}], {duration:900, easing:'ease-in'});
    setTimeout(done, 950);
  }catch(e){ done(); }
}
function eggCrackVfx(x, y){
  if(fxLevel() === 'none') return;
  const mk = (txt, cls)=>{ const d = document.createElement('div'); d.className = 'egg-crack-bit ' + (cls||''); d.textContent = txt; d.setAttribute('aria-hidden', 'true'); Object.assign(d.style, {left:x + 'px', top:y + 'px'}); document.body.appendChild(d); return d; };
  const a = mk('🥚', 'half-l'), b = mk('🥚', 'half-r');
  if(!hasGsap() || reducedMotion()){ setTimeout(()=>{ a.remove(); b.remove(); }, 400); return; }
  gsap.to(a, {x:-34, y:-18, rotation:-60, opacity:0, duration:.6, ease:'power2.out', onComplete:()=> a.remove()});
  gsap.to(b, {x:34, y:-18, rotation:60, opacity:0, duration:.6, ease:'power2.out', onComplete:()=> b.remove()});
  for(let i = 0; i < 6; i++){ const c = mk('•', 'chip'); gsap.to(c, {x:(Math.random()*2 - 1)*50, y:-10 - Math.random()*40, opacity:0, duration:.5 + Math.random()*.3, ease:'power2.out', onComplete:()=> c.remove()}); }
}
function emptyHealEvent(ev){
  if(!ev) return false;
  const none = v=> !(Number(v) > 0);
  switch(ev.type){
    case 'heal': case 'sap': case 'rebuild': case 'castleRegen': return none(ev.amount);
    case 'fieldTick': return ev.field === 'rain' && none(ev.heal) && none(ev.dmg);
    case 'statusFx': return (ev.kind === 'herbHeal' || ev.kind === 'carrion' || ev.kind === 'stanch' || ev.kind === 'cure' || ev.kind === 'healPoison') && none(ev.amount);
  }
  return false;
}
function vis3BlockPulse(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const t = el.querySelector('.card-tile') || el, c = en2Ctr(t);
  try{ t.animate([{translate:'0 0'}, {translate:'-8px 0'}, {translate:'8px 0'}, {translate:'-7px 0'}, {translate:'7px 0'}, {translate:'-4px 0'}, {translate:'4px 0'}, {translate:'0 0'}], {duration:440, easing:'linear'}); }catch(e){}
  try{ t.animate([{filter:'brightness(1)'}, {filter:'brightness(1.5) saturate(1.2)'}, {filter:'brightness(1)'}], {duration:460, easing:'ease-out'}); }catch(e){}
  [0, .14].forEach((d, i)=>{ const a = en2Layer('', 'vis3-block-aura' + (i ? ' vis4-block-aura-2' : '')); gsap.set(a, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, width:c.w, height:c.h, opacity:0, scale:1});
    gsap.timeline({onComplete:()=> a.remove()}).to(a, {opacity:1, duration:.05}, d).to(a, {scale: i ? 1.62 : 1.42, opacity:0, duration:.66, ease:'power2.out'}, d + .05); });
  try{ SoundKit.markArmor ? SoundKit.markArmor() : SoundKit.clang(); }catch(e){}
}
function en2CrabClawHit(attEl, targetEl, impactMs){
  if(targetEl && !reducedMotion() && fxAtLeast('low') && window.FX && FX.H && FX.H.crabSnap) FX.H.crabSnap(targetEl, {from:attEl, impactMs, speed:(matchState && matchState.speedMult) || 1}); }
function en2Vfx(ev){
  if(!ev || !matchState) return; en2PatchInFlight();
  const defs = getCardDefs();
  if((ev.type === 'hit' || ev.type === 'hitHQ') && ev.liveAtk != null && ev.attUid != null && !ev.ranged){ const el = boardCardEl(ev.attUid), d = defs[ev.attDefId] || {};
    const a = el && el.querySelector('.stats .atk'); if(a && !(Number(d.attack) <= 0 && ev.liveAtk <= 0)) a.innerHTML = atkLabelHTML(ev.liveAtk, d.attack, d); }
  if((ev.type === 'hit' || ev.type === 'evaded'  ) && ev.guardianRedirect && ev.guardedUid != null) en2GuardStepIn(ev);
  if(ev.type === 'boomerangReturn' && ev.thrownBy == null){ if(matchState) matchState.boomerangBack = null; en2BoomOrphanFlight(ev); }
  if(ev.type === 'play' && !ev.reserve && ev.uid != null && ((defs[ev.defId] || {}).fx || {}).play === 'crabClack'){ const u = ev.uid; setTimeout(()=> en2CrabClack(boardCardEl(u)), 620); }
  if(ev.type === 'hit' && !ev.ranged && ((defs[ev.attDefId] || {}).fx || {}).attack === 'crabClaw'){ const am = animMs(); en2CrabClawHit(boardCardEl(ev.attUid), boardCardEl(ev.targetUid), am.windup + am.impactPad); }
}
function en4HemorrhageVfx(ev){
  const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.bleed = ev.total|0;
  setTimeout(()=>{ const el = boardCardEl(ev.targetUid); if(!el) return; try{ updateCardStatusDisplay(ev.targetUid); }catch(e){}
    try{ floatText(el, TX('ui.en4-float-hemorrhage'), 'bleed'); tintPulse(el, 'en4-hemo-pulse'); SoundKit.bleedApply && SoundKit.bleedApply(); }catch(e){}
    if(hasGsap() && !reducedMotion() && fxAtLeast('low')){ const c = en2Ctr(el);
      [-1, 1].forEach(dir=>{ const d = en2Layer('🩸', 'en4-hemo-drop'); gsap.set(d, {x:c.x, y:c.y - c.h*.1, xPercent:-50, yPercent:-50, scale:.6, opacity:0});
        gsap.timeline({onComplete:()=> d.remove()}).to(d, {opacity:1, scale:1, duration:.1}).to(d, {x:c.x + dir * c.w * .32, y:c.y + c.h * .18, rotation:dir * 25, duration:.36, ease:'power2.out'}).to(d, {opacity:0, y:'+=10', duration:.24}); }); } }, en4ImpactMs());
}
function en4GreaterPoisonVfx(ev){
  const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc){ rc.gpoison = ev.total|0; rc.poison = ev.poison|0; }
  setTimeout(()=>{ const el = boardCardEl(ev.targetUid); if(!el) return; try{ updateCardStatusDisplay(ev.targetUid); }catch(e){}
    try{ floatText(el, ev.converted > 0 ? TX('ui.en4-float-gp-conv', {n: ev.converted}) : TX('ui.en4-float-gp', {n: ev.amount||1}), 'poison'); tintPulse(el, 'en4-gp-pulse'); SoundKit.poisonApply && SoundKit.poisonApply(); }catch(e){}
    if(hasGsap() && !reducedMotion() && fxAtLeast('low')){ const c = en2Ctr(el), sk = en2Layer('💀', 'en4-gp-skull'); gsap.set(sk, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, scale:.3, opacity:0});
      gsap.timeline({onComplete:()=> sk.remove()}).to(sk, {scale:1.2, opacity:1, duration:.16, ease:'back.out(2.2)'}).to(sk, {scale:1, duration:.1}).to(sk, {opacity:0, y:'-=14', duration:.34, delay:.2}); } }, en4ImpactMs());
}
function en5LogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'breachHQ'){ const mine = ev.targetSide === 'B'; return {cls:'', text:TX(mine ? 'ui.en5-log-breach-foe' : 'ui.en5-log-breach-you', {att: nm(ev.attDefId), d: ev.dmg})}; }
  if(ev.type === 'evaded' && ev.reason === 'canopyCover') return {cls:'', text:TX('ui.en5-log-canopy', {name: nm(ev.targetDefId), att: nm(ev.attDefId)})};
  if(ev.type === 'statusFx' && ev.kind === 'stateSkill') return {cls: ev.on ? 'gold' : '', text:TX(ev.on ? 'ui.en5-log-state-on' : 'ui.en5-log-state-off', {name: nm(ev.targetDefId), skill: en5StateName(ev.name)})};
  return null;
}
function en6Vfx(ev){
  if(!ev || !matchState) return; const m = matchState;
  if(ev.type === 'statusFx' && ev.kind === 'hibernate'){ const rc = m.replayCards && m.replayCards[ev.targetUid]; if(rc){ rc.hibernating = !!ev.on; rc.asleep = ev.on ? Math.max(1, rc.asleep || 0) : 0; }
    try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} const el = boardCardEl(ev.targetUid); if(!el) return;
    try{ floatText(el, ev.on ? `🛌 ${TX('ui.en6-float-hib')}` : TX('ui.en6-float-wake'), ev.on ? 'buff' : 'faded'); }catch(e){}
    if(ev.on){ try{ tintPulse(el, 'en6-hib-pulse'); }catch(e){} } else el.classList.remove('en6-hib-pulse'); }
  if(ev.type === 'season'){ const bf = document.getElementById('battlefieldEl') || document.body; try{ floatText(bf, `${EN6_SEASON_ICO[ev.season] || '🍂'} ${en6SeasonName(ev.season)}`, 'buff', {big: true}); }catch(e){} }
  if(ev.type === 'brambleShot'){ setTimeout(()=>{ if(matchState !== m) return; const src = boardCardEl(ev.uid), hq = hqTileEl(ev.targetSide); if(!src || !hq || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
    const a = en2Ctr(src), b = en2Ctr(hq), ar = en2Layer('🏹', 'en6-bramble-arrow'); gsap.set(ar, {x:a.x, y:a.y, xPercent:-50, yPercent:-50, scale:.7, opacity:0, rotation:Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 45});
    gsap.timeline({onComplete:()=>{ ar.remove(); try{ en2Ring(b.x, b.y, 60); }catch(e){} }}).to(ar, {opacity:1, duration:.06}).to(ar, {x:b.x, y:b.y, duration:.3, ease:'power1.in'}).to(ar, {opacity:0, scale:1.2, duration:.1}); }, 60); }
}
function fx1206Ring(x, y, kind, s1, ms, delay, flat){ const f = flat ? .32 : 1, S = v=> `scale(${v}, ${(v*f).toFixed(2)})`;
  const e = fx1206Node('fx1206-ring', x, y, [{transform:S(.35), opacity:0}, {transform:S(.8), opacity:1, offset:.25}, {transform:S(s1), opacity:0}], ms, delay); e.style.setProperty('--c', FX1206[kind].c); return e; }
function vfx7Death(el){
  if(!el || !vfx7Draws()) return 0; const n = fxAtLeast('high') ? 3 : 1;
  vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.top + r.height/2, sp = vfx7Speed(), S = v=> `scale(${v}, ${(v*.32).toFixed(2)})`;
    fx1206Node('fx1206-ring', x, r.bottom - r.height*.06, [{transform:S(.4), opacity:0}, {transform:S(.9), opacity:.8, offset:.2}, {transform:S(2.6), opacity:0}], 420/sp, 0).style.setProperty('--c', '#cbb89a');
    for(let i = 0; i < n; i++){ const dx = (i - (n - 1)/2)*r.width*.22, up = r.height*(.5 + (i%3)*.15);
      fx1206Node('vfx7-mote', x + dx, y + r.height*.2, [{transform:'translateY(0) scale(.5)', opacity:0}, {transform:`translateY(${(-up*.4).toFixed(0)}px) scale(1)`, opacity:.9, offset:.3}, {transform:`translateY(${(-up).toFixed(0)}px) scale(.4)`, opacity:0}], (700 + i*80)/sp, i*40/sp, '', 'ease-out'); } });
  return n;
}
function cd1Calm(){ return !hasGsap() || reducedMotion() || fxStyle() === 'minimal' || ((matchState && matchState.speedMult) || 1) > 1; }
function cd1TileHTML(kind){ return CD1_TILE_LIVE[kind] ? `<span class="cd1-tile cd1-t-${kind}" aria-hidden="true"></span>` : ''; }
function vfxcN(cls, x, y, pts, ms, delay, o){
  vfxcLive.a = vfxcLive.a.filter(e=> e.isConnected); if(vfxcLive.a.length >= 28) return null;
  const n = pts.length, kf = pts.map((p, i)=>({transform:`translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px) rotate(${p[4] || 0}deg) scale(${p[2] == null ? 1 : p[2]})`, opacity:p[3] == null ? 1 : p[3], offset:i/(n - 1)}));
  const e = fx1206Node(cls, x, y, kf, ms, delay, o && o.text, 'ease-out'); if(o){ if(o.c) e.style.setProperty('--c', o.c); if(o.w) e.style.width = o.w + 'px'; if(o.h) e.style.height = o.h + 'px'; }
  vfxcLive.a.push(e); return e;
}
function vfxcWordColour(raw){ const t = String(raw || ''); if(t.length > 24 || !/[A-Za-z]{3}/.test(t)) return null; for(const [re, c] of VFXC_WORDS) if(re.test(t)) return c; return null; }
function vfxcTag(el, text, c, ms){
  if(!el || !fxAtLeast('low') || document.hidden || !document.body.animate) return null; const t = (el.querySelector && el.querySelector('.card-tile')) || el, r = t.getBoundingClientRect(); if(!r.width) return null;
  vfxcLive.a = vfxcLive.a.filter(x=> x.isConnected); if(vfxcLive.a.length >= 28) return null;
  const sp = vfx7Speed(), still = reducedMotion(), lane = vfxcLane(el, still), top0 = el.closest && el.closest('#rowEnemy, [data-row="enemy"]') ? .12 : .4;
  const kf = VFXC_RISE.map(([o, y], i)=> ({transform:`translateY(${still ? 0 : -y}px) scale(${i ? i === 1 ? 1.08 : 1 : .6})`, opacity:i && i < VFXC_RISE.length - 1 ? 1 : 0, offset:o}));
  const e = fx1206Node('vfxc-tag', r.left + r.width/2 + (lane % 2 ? 1 : -1)*Math.ceil(lane/2)*10, r.top + r.height*top0 + vfxcLaneY(el) + 10, kf, 870/sp, 0, text, 'linear');
  e.style.setProperty('--c', c); vfxcLive.a.push(e); return e;
}
function vfxcRoundTag(ev){
  const m = matchState; if(!ev || ev.type !== 'roundStart' || !m || m.testKit || m.over || !vfx7Draws()) return null;
  const bf = document.getElementById('battlefieldEl'), r = bf && bf.getBoundingClientRect(); if(!r || !r.width) return null;
  const w = VFXC_WASH[currentTimeOfDay()] || VFXC_WASH.day, sp = vfx7Speed();
  const e = vfxcN('vfxc-tag', r.left + r.width/2, r.top + 20, [[0, -8, .7, 0], [0, 0, 1.05, 1], [0, 0, 1, 1], [0, 4, 1, 0]], 1300/sp, 120/sp, {c:w[0], text:'Round ' + (ev.round | 0)});
  if(e){ e.style.background = `linear-gradient(90deg, ${w[0]}, ${w[1]})`; e.dataset.tod = currentTimeOfDay(); } return e;
}
function vfxfLook(fam, a, t, bonus, hit){
  const L = VFXF_LOOKS[fam]; if(!L || !a || !t || !vfx7Draws()) return 0;
  const n = vfxcK(Math.min(16, 4 + 2*Math.max(0, bonus || 0))), sp = vfx7Speed(), T = Math.min(520, Math.max(120, hit || 420)); let ra = null;
  vfx7Later(a, r=>{ ra = r; }); vfx7Later(t, rb=>{ if(ra) L(ra, rb, n, T, sp, Math.min(1.5, Math.max(1, rb.width/80))); });
  return n;
}
function av1CinePlay(ev, m){
  const name = av1CineOf(ev), none = {climax: Promise.resolve(), done: Promise.resolve(), on: false};
  if(!name || !av1CineFight(m) || (m._av1Played && m._av1Played.has(name))) return none;
  const plan = av1CinePlan(m, name), host = document.getElementById('battlefieldEl'); (m._av1Played || (m._av1Played = new Set())).add(name); BramblewoodCinematic.omenEnd(host);
  if(!plan || !host) return none;
  let hit; const climax = new Promise(r=> hit = r), reduced = reducedMotion();
  const p = BramblewoodCinematic[name](host, {cut: plan === 'cut', speed: Math.max(1, m.speedMult || 1), reduced, onImpact: hit, passive: !m.resolving});
  if(plan === 'full' && !reduced){ const s = av1CineSeen(); s.add(name); try{ localStorage.setItem(AV1_CINE_SEEN_KEY, JSON.stringify([...s])); }catch(e){} }
  m._rrBeat = performance.now();
  return {climax: Promise.race([climax, p, sleep(plan === 'cut' ? 2500 : 5000)]), done: Promise.race([p, sleep(8000)]), on: true, name, plan, p};
}
function av1CineArrivalIdx(events, m){ return (events || []).findIndex(e=> av1CinePlan(m, av1CineOf(e))); }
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
  if(ev.type==='spawn'){ if(ev.cause==='shieldCall'){ try{ SoundKit.shieldDrop(); }catch(e){} setTimeout(()=>{ const el = boardCardEl(ev.uids && ev.uids[0]); if(el){ try{ if(window.SkillFX && SkillFX.shieldDrop) SkillFX.shieldDrop(el); }catch(e){} try{ floatText(el, '🛡️ Shield Call', 'buff'); }catch(e){} } }, 60); } else if(ev.kind === 'bulwark') SoundKit.constructTone();   else if(ev.kind === 'brood') SoundKit.silkDrop();   else if(ev.kind === 'muster'){ SoundKit.play(); const el = ev.byUid != null && boardCardEl(ev.byUid); if(el) try{ floatText(el, '🎺 ' + TX('ui.act-muster'), 'buff'); }catch(e){} }   else SoundKit.buzz();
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
function recordRecentOpponent(entry){
  if(!entry || !entry.deck || !Object.keys(entry.deck).length) return;
  const list = loadRecentOpponents();
  list.unshift(Object.assign({at: Date.now()}, entry));
  try{ localStorage.setItem(RECENT_OPP_KEY, JSON.stringify(list.slice(0, 40))); }catch(e){}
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
function openRecentOpponentDeck(i){
  const o = loadRecentOpponents()[i]; if(!o) return;
  const defs = getCardDefs();
  let overlay = document.getElementById('roDeckOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'roDeckOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  const ids = Object.keys(o.deck).filter(id=> defs[id]).sort((a,b)=> (defs[a].cost||0)-(defs[b].cost||0) || defs[a].name.localeCompare(defs[b].name));
  overlay.innerHTML = `<div class="modal ro-deck-modal" role="dialog" aria-label="Opponent deck">
    <div class="modal-head-row"><h2>${escapeHtml(o.name||'Opponent')}</h2><button class="modal-close-btn" id="roClose" aria-label="Close">✕</button></div>
    <p class="panel-sub">${RECENT_OPP_MODE_LABEL[o.mode]||o.mode} · ${o.result==='win'?'you won':o.result==='loss'?'you lost':'draw'} · ${deckTotal(o.deck)} cards</p>
    <div class="pool-grid ro-deck-grid">${ids.map(id=> `<div class="ro-deck-card">${cardTileHTML(defs[id], {inPlay:true, size:'full'})}<span class="ro-x">×${o.deck[id]}</span></div>`).join('')}</div>
  </div>`;
  overlay.hidden = false;
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; };
  overlay.querySelector('#roClose').onclick = close;
  overlay.onclick = e=>{ if(e.target===overlay) close(); };
}
function renderSim(){
  const root = document.getElementById('view-sim');
  root.innerHTML = recentOpponentsPanelHTML() + `
    <div class="panel"><h2>Run the simulation</h2>
      <p class="panel-sub" id="simDeckSummary">Deck A: ${deckTotal(simDecks.A)} cards vs Deck B: ${deckTotal(simDecks.B)} cards</p>
      <div class="run-row">
        <label>Games: <input type="number" id="nInput" value="10000" min="1" max="2000000"></label>
        <button class="btn small" data-preset="1000" aria-label="1,000 games">1k</button>
        <button class="btn small" data-preset="10000" aria-label="10,000 games">10k</button>
        <button class="btn small" data-preset="100000" aria-label="100,000 games">100k</button>
        <button class="btn primary" id="runBtn">▶ Run</button>
      </div>
      <p class="run-error" id="simRunError" hidden></p>
      <progress id="runProgress" value="0" max="1" hidden></progress>
      <div id="resultsPanel" hidden>
        <div class="win-bar" id="winBar"></div>
        <p id="resultsSummary" style="font-size:13px; color:var(--ink-muted);"></p>
        <p class="hint-text">Win% Played / Influence are colored by how extreme they are — near-50% (or near-0 Influence) is normal; the further toward either 0% or 100% a card's number gets, the stronger the color, and a genuine outlier (≥90% or ≤10% Win% Played) goes rainbow. Click a column header to sort.</p>
        <div class="table-wrap"><table class="results" id="resultsTable"></table></div>
      </div>
    </div>
    <div class="panel"><h2>🥊 Solo Power Test</h2>
      <p class="panel-sub">Tests every card on a typical 3v3 board. <b>Effective Score</b> = combat impact (damage dealt + damage soaked, plus lethality/bramble-pressure/lumber bonuses) ÷ lumber cost — higher is better value.</p>
      <div class="run-row">
        <label>Rounds/trial: <input type="number" id="ptRounds" value="10" min="5" max="50" class="w-56"></label>
        <label>Trials/card: <input type="number" id="ptTrials" value="15" min="1" max="200" class="w-56"></label>
        <button class="btn primary" id="ptRunBtn">🥊 Run Power Test (all cards)</button>
      </div>
      <progress id="ptProgress" value="0" max="1" hidden></progress>
      <div id="ptResultsPanel" hidden>
        <div class="run-row" style="margin-top:4px;">
          <label>Type filter: <select id="ptFilterType"><option value="">All types</option>${cardTypeNames().map(a=>`<option value="${a}">${ARCHETYPE_ICON[a]||'🌰'} ${a}</option>`).join('')}</select></label>
          <label>Availability: <select id="ptFilterLock"><option value="">All cards</option><option value="locked">Locked only</option><option value="unlocked">Unlocked only</option></select></label>
        </div>
        <p class="hint-text">Effective Score color scale: pink below 25, green at 25, trending red toward 100, trending black toward 999. Click a column header to sort.</p>
        <div class="table-wrap"><table class="results" id="ptResultsTable"></table></div>
      </div>
    </div>
    <div class="panel"><h2>Deck builders</h2>
      <!-- 2026-09-16 follow-up: "Run Myriad Simulation" relabeled to "Set Myriad Deck" (all
           it actually does is POPULATE both decks with one of every draftable card — running
           the simulation itself is still the ▶ Run button above) and moved down here to sit
           with the deck editor, alongside each deck's own Reset button, since both are
           deck-CONTENT actions rather than simulation-RUN actions. -->
      <div class="run-row" style="margin-bottom:10px;">
        <button class="btn primary" id="myriadBtn">🌌 Set Myriad Deck</button>
        <!-- Item #1 (2026-09-18): "Set Myriad Deck should have a toggle 'unlocked' only or
             'all'" — a plain two-option select next to the button; getMyriadIds() reads
             myriadIncludeLocked, so re-clicking "Set Myriad Deck" after flipping this re-fills
             both decks against the new roster (it doesn't auto-refill on its own — same
             one-shot-action convention the button itself already has). -->
        <label style="font-size:12px;">Roster: <select id="myriadLockFilter">
          <option value="unlocked"${myriadIncludeLocked?'':' selected'}>Unlocked only</option>
          <option value="all"${myriadIncludeLocked?' selected':''}>All cards</option>
        </select></label>
        <span class="hint-text">Fills BOTH decks below with one copy of every ${myriadIncludeLocked?'':'unlocked '}draftable card, for a full-roster simulation run.</span>
      </div>
      <div class="deck-cols">
        ${simDeckColHTML('A','Deck A')}
        ${simDeckColHTML('B','Deck B')}
      </div>
    </div>`;
  document.getElementById('myriadBtn').addEventListener('click', ()=>{ applyMyriad(); updateSimDeckSummary(); });
  const myriadLockFilter = document.getElementById('myriadLockFilter');
  if(myriadLockFilter) myriadLockFilter.addEventListener('change', (e)=>{
    const wasMyriadActive = simMyriadActive();
    myriadIncludeLocked = e.target.value==='all';
    if(wasMyriadActive){ applyMyriad(); updateSimDeckSummary(); } else { renderSim(); }
  });
  document.querySelectorAll('[data-reset-deck]').forEach(b=> b.addEventListener('click', ()=>{
    const side = b.getAttribute('data-reset-deck');
    simDecks[side] = {};
    renderSimPools();
  }));
  document.querySelectorAll('[data-pvp-test-deck]').forEach(sel=> sel.addEventListener('change', ()=>{ const d = sel.value === '' ? null : PVP_TEST_DECKS[+sel.value]; if(!d) return; simDecks[sel.dataset.pvpTestDeck] = Object.assign({}, d.cards); renderSimPools(); updateSimDeckSummary(); }));
  document.querySelectorAll('[data-preset]').forEach(b=> b.addEventListener('click', ()=>{ document.getElementById('nInput').value = b.getAttribute('data-preset'); }));
  document.getElementById('runBtn').addEventListener('click', runSimulation);
  wireRecentOpponents();
  document.getElementById('ptRunBtn').addEventListener('click', runPowerTest);
  const ptFilterType = document.getElementById('ptFilterType'), ptFilterLock = document.getElementById('ptFilterLock');
  if(ptFilterType) ptFilterType.addEventListener('change', renderPowerResults);
  if(ptFilterLock) ptFilterLock.addEventListener('change', renderPowerResults);
  if(powerResults) renderPowerResults();
  renderSimPools();
}
function simDeckColHTML(side, label){
  return `<div class="deck-col">
    <h3 style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">${label} <span style="font-weight:400; font-size:12px; color:var(--ink-muted);" id="count${side}">${deckTotal(simDecks[side])} cards</span>
      <button class="btn small ghost" data-reset-deck="${side}" title="Clear this deck back to empty" style="margin-left:auto;">↺ Reset</button>
    </h3>
    ${PVP_TEST_DECKS.length ? `<select data-pvp-test-deck="${side}" aria-label="PvP test deck" style="width:100%; margin-bottom:8px;"><option value="">PvP test deck…</option>${PVP_TEST_DECKS.map((d, i)=> `<option value="${i}">${escapeHtml(d.id + ' · ' + d.name)}</option>`).join('')}</select>` : ''  }
    <div class="deck-list-mini" id="deckList${side}"></div>
    <input data-text-filter autocomplete="off" type="text" placeholder="Filter pool…" id="poolFilter${side}" style="width:100%; margin-bottom:8px; padding:6px 8px; border:1px solid var(--surface-border); border-radius:8px;">
    <div class="pool-grid" id="pool${side}"></div>
  </div>`;
}
function updateSimDeckSummary(){
  const el = document.getElementById('simDeckSummary');
  if(el) el.textContent = `Deck A: ${deckTotal(simDecks.A)} cards vs Deck B: ${deckTotal(simDecks.B)} cards`;
}
function showSimRunError(msg){
  const el = document.getElementById('simRunError'); if(!el) return;
  el.textContent = msg; el.hidden = false;
  shakeEl(el);
}
function statColorClassForInfluence(frac){
  const pp = frac*100;
  const a = Math.abs(pp);
  if(a>=20) return 'stat-rainbow';
  if(pp>=10) return 'stat-great';
  if(pp>=5) return 'stat-good';
  if(pp>=1.5) return 'stat-mild-good';
  if(pp>=-1.5) return 'stat-normal';
  if(pp>=-5) return 'stat-mild-bad';
  if(pp>=-10) return 'stat-bad';
  return 'stat-terrible';
}
function wireForgeCountBadges(root){
  if(!root) return;
  root.querySelectorAll('[data-ux-count]').forEach(b=>{ if(b._ux) return; b._ux = 1; let t = null;
    const show = ()=>{ try{ showSpeechBubble(b, b.getAttribute('aria-label'), 'ux-count-bubble', {hold: 2.4}); }catch(e){} };
    b.addEventListener('pointerdown', e=>{ if(e.pointerType === 'mouse') return; clearTimeout(t); t = setTimeout(()=>{ t = null; b._lp = Date.now(); show(); }, 420); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(k=> b.addEventListener(k, ()=>{ clearTimeout(t); t = null; }));
    b.addEventListener('contextmenu', e=> e.preventDefault());
    b.addEventListener('click', e=>{ e.stopPropagation(); if(Date.now() - (b._lp || 0) < 600) return; show(); });
    b.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); show(); } });
  });
}
function openForgeCopySheet(id){
  const defs = getCardDefs(), d = defs[id], a = myCardCopies[id] || []; if(!d || a.length < 2) return;
  const groups = forgeCopyGroups(id); if(!groups.length) return;
  document.querySelectorAll('.ux-fcs-ov').forEach(x=> x.remove());
  const cur = forgeAnvilCopyUid(id);
  let inDeck = 0; try{ inDeck = Math.max(0, ((myDecks||[]).find(x=> x.id === mainDeckId) || getActiveDeck() || {counts: myDeckCounts}).counts[id] | 0); }catch(e){ inDeck = (myDeckCounts||{})[id] | 0; }
  const deckUids = new Set(copyOrder(id).slice(0, inDeck).map(i=> a[i] && a[i].uid));
  const tile = g=>{ let td = null; try{ td = copyDefAt(id, g.level, socketGemOfCopy(id, g.copy)); }catch(e){ td = null; }
    const show = Object.assign({}, td || d, {id}), cls = [copyFinishClass(d, g.copy), g.copy.shiny ? 'is-shiny' : ''].filter(Boolean).join(' '), on = g.uids.includes(cur);
    return `<button type="button" class="ux-fcs-g ${on ? 'on' : ''}" data-fcs="${escapeAttr(g.key)}" aria-pressed="${on}">
      <span class="ux-fcs-tile">${cardTileHTML(show, {inPlay:true, extraClass: cls})}</span>
      <span class="ux-fcs-lbl"><b>${escapeHtml(TX('ui.nf-copy-level', {n: g.level}))}</b><small>${escapeHtml(g.label)}</small></span>
      ${g.uids.length > 1 ? `<b class="ux-fcs-n">×${g.uids.length}</b>` : ''}${g.uids.some(u=> deckUids.has(u)) ? `<em class="ux-fcs-deck" title="${escapeAttr(TX('ui.nf-copy-deck'))}">⭐</em>` : ''}</button>`; };
  const ov = document.createElement('div'); ov.className = 'modal-overlay bw-centre-dialog ux-fcs-ov';
  ov.innerHTML = `<div class="modal ux-fcs" role="dialog" aria-modal="true" aria-labelledby="uxFcsTitle">
    <div class="modal-head-row"><h2 id="uxFcsTitle">${escapeHtml(d.name)} <small class="ux-fcs-total">×${a.length}</small></h2><button type="button" class="modal-close-btn" data-x aria-label="${escapeAttr(TX('ui.ux-close'))}">✕</button></div>
    <p class="panel-sub ux-fcs-sub"><b>${escapeHtml(TX('ui.nf-copies-title'))}</b> · ${escapeHtml(TX('ui.fg-copies-help'))}</p>
    <div class="ux-fcs-grid">${groups.map(tile).join('')}</div></div>`;
  document.body.appendChild(ov);
  try{ decorateHolo(ov); }catch(e){}
  let closed = false;
  const close = ()=>{ if(closed) return; closed = true; document.removeEventListener('keydown', onKey, true); if(!reducedMotion()){ ov.classList.add('is-out'); setTimeout(()=> ov.remove(), 240); } else ov.remove(); };
  const onKey = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); } };
  document.addEventListener('keydown', onKey, true);
  ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = close);
  ov.onclick = e=>{ if(e.target === ov) close(); };
  ov.querySelectorAll('[data-fcs]').forEach(b=> b.onclick = ()=>{ const g = groups.find(x=> x.key === b.dataset.fcs); if(!g || forgeBusy) return;
    forgeCopyPick = {id, uid: g.uids.includes(cur) ? cur : g.pick}; forgeMeltArmed = null; try{ SoundKit.gadget && SoundKit.gadget(); }catch(e){}
    close(); renderForge(); });
  setTimeout(()=>{ const f = ov.querySelector('.ux-fcs-g.on') || ov.querySelector('.ux-fcs-g'); if(f) try{ f.focus({preventScroll:false}); f.scrollIntoView({block:'nearest'}); }catch(e){} }, 30);
}
function forgeStatsAt(id, level){
  const b = forgeBaseDef(id) || {}; const st = statsAtLevel(b, level);
  return {attack: b.attack!=null ? st.attack : null, health: b.health!=null ? st.health : null};
}
function forgeMateriaBenchHTML(){
  const n = MATERIA_KINDS.map(k=> fgTagHTML(k.icon, materiaStore()[k.id]||0, 'common', k.name)).join('');
  const heroLine = myHero ? ` and +${MATERIA_HERO_XP} XP for ${escapeHtml(myHero.name)}` : '';
  return `<div class="forge-materia-bench"><span class="fmb-icon">💎</span><div class="fmb-text"><b>Materia bench</b><small>${MATERIA_DUST_COST} ✨ → one random crystal${heroLine}</small><span class="fg-tags">${n}</span></div><button type="button" class="btn primary small" data-fmb="craft" ${(myCurrencies.dust||0) < MATERIA_DUST_COST ? 'disabled' : ''}>💎 Craft · ${MATERIA_DUST_COST} ✨</button></div>`;
}
function scaleTrailEggFx(el){
  const F = (typeof window !== 'undefined' && window.FX) ? window.FX.F : null, g = typeof gsap !== 'undefined' ? gsap : null;
  if(!F || !g || !el || !F.layer || !F.pt || reducedMotion() || fxLevel() === 'none') return Promise.resolve();
  const c = F.pt(el), h = F.layer('fxf-degg', ''), s = {a:0, r:120}, n = DRAGON_SCALE_NODES.length; h.style.zIndex = 10070;
  const sc = Array.from({length:n}, ()=>{ const e = document.createElement('i'); e.className = 'fxf-scale'; h.appendChild(e); return e; });
  return new Promise(res=> g.timeline({onComplete:()=>{ h.remove(); res(); }})
    .to(s, {a:Math.PI*3, r:6, duration:1.3, ease:'power2.in', onUpdate:()=> sc.forEach((e, i)=>{ const a = s.a + i/n*Math.PI*2; g.set(e, {x:c.x - 17 + Math.cos(a)*s.r, y:c.y - 21 + Math.sin(a)*s.r, scale:.6}); })})
    .add(()=>{ try{ if(F.vignette) F.vignette('rgba(160,20,0,.6)', {peak:.7}); if(F.ring) F.ring(c.x, c.y, {color:'#ff3b1a', size:160}); if(F.burst) F.burst(c.x, c.y, {n:16, colors:['#ff6a2a', '#ffcf6a'], dist:[40, 110], glow:true, size:5}); }catch(e){} }, 1.3)
    .to(sc, {opacity:0, duration:.1}, 1.3));
}
function spendableCount(id){ return spendableCopyIdx(id).length; }
function smithRecipeVisible(r){
  if(adminModeEnabled) return true;
  if(!Object.keys(r.needs).every(id=> myUnlockedCardIds.has(id) || ownedCount(id) > 0)) return false;
  return !craftNeedsHeld(r.out);
}
function recipeReady(r){ return canCraftCard(r.out) && Object.entries(r.needs).every(([id, n])=> spendableCount(id) >= n) && canAffordCost(r.cost); }
function fuseCandidates(){
  const defs = getCardDefs();
  return Object.keys(myCardCopies).filter(id=> defs[id] && ownedCount(id) > FUSE_COPIES && spendableCount(id) >= FUSE_COPIES   && cardSourceOf(defs[id]).kind !== 'base' && !isFactionPoolDef(defs[id])   && defs[id].cardType !== 'materia' && fuseTargetRarity(defs[id].rarity))
    .sort((a,b)=> ownedCount(b) - ownedCount(a));
}
function dropRankOk(node, mapId, id, opts){
  if(!opts || opts.rank === undefined) return true;
  const need = cardRewardRankFor(mapId, node, id); return !need || rankAtLeast(opts.rank, need);
}
function skirmishDropApplies(node, mapId){
  if(!node || node.tower || node.virtual || baseKind(node.kind || 'skirmish') !== 'skirmish') return false;
  if(nodeRewardCardIds(mapId, node.key).length) return false;
  if(cardRewardTokens(node).length) return false;
  if(nodeFirstClearPacks(mapId, node).length) return false;
  return true;
}
function fightCardDropChance(kind){ const e = fightDropEnergy(kind); if(!e) return 0; return Math.round((DROP_PER_ENERGY_RW3 * e + dropShieldBonus(kind)) * 10000) / 10000; }
function isTicketedDungeonFight(mapId){ try{ return isDailyDungeonMap(CONQUEST_MAPS.find(m=> m.id === mapId)); }catch(e){ return false; } }
function skirmishOwnDropIds(node, mapId){
  if(!node || node.tower || node.virtual || baseKind(node.kind || 'skirmish') !== 'skirmish') return [];
  try{ const defs = getCardDefs(); return nodeFirstClearCardIds(mapId, node.key).filter(id=> typeof rw3IsReward !== 'function' || !rw3IsReward(defs[id]) || copiesOwned(id) < rw3Want(defs[id])); }catch(e){ return []; }
}
function res3ForgeTabOpen(k, mapOverride){
  if((typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || (typeof devModeEnabled !== 'undefined' && devModeEnabled)) return true;
  const need = mapOverride != null ? mapOverride : RES3_FORGE_TAB_MAP[k]; if(need == null) return true;
  let reach = 999; try{ reach = playerMapReach(); }catch(e){} return reach >= need;
}
function socketGemName(k){ const p = gemParts(k); if(p.length > 1) return p.map(socketGemName).join(' + '); const m = socketKind(k); return m ? TX('ui.h1-gem-' + m.id) : String(k || ''); }
function fuseStageAnimation(n){
  return new Promise(resolve=>{
    const stage = document.getElementById('anvilStage'), target = stage && stage.querySelector('.forge-preview-wrap .card-tile');
    const chips = stage ? [...stage.querySelectorAll('.fg-fuse-chip')].reverse().slice(0, Math.max(1, Math.min(6, n | 0))) : [];
    if(!stage || !target || !chips.length || reducedMotion() || !target.animate){ resolve(); return; }
    stage.classList.add('is-fusing');
    const tr = target.getBoundingClientRect(), step = 170;
    chips.forEach((ch, k)=> setTimeout(()=>{
      const r = ch.getBoundingClientRect(), s = r.width / Math.max(1, ch.offsetWidth) || 1;
      const dx = ((tr.left + tr.width / 2) - (r.left + r.width / 2)) / s, dy = ((tr.top + tr.height / 2) - (r.top + r.height / 2)) / s;
      ch.animate([{transform:'translate(0,0) scale(1)', opacity:1}, {transform:`translate(${dx * .6}px, ${dy * .6 - 24}px) scale(.8)`, opacity:1, offset:.55}, {transform:`translate(${dx}px, ${dy}px) scale(.3)`, opacity:0}], {duration: 420, easing:'cubic-bezier(.5,0,.6,1)', fill:'forwards'})
        .onfinish = ()=>{ target.animate([{transform:'scale(1)', filter:'brightness(1)'}, {transform:'scale(1.07)', filter:'brightness(1.6)'}, {transform:'scale(1)', filter:'brightness(1)'}], {duration: 260, easing:'ease-out'}); try{ SoundKit.materiaForm && SoundKit.materiaForm(); }catch(e){} };
    }, k * step));
    setTimeout(()=>{ stage.classList.remove('is-fusing'); stage.classList.add('is-fused'); setTimeout(()=>{ stage.classList.remove('is-fused'); resolve(); }, 520); }, chips.length * step + 420);
  });
}
function reinforcePreview(id){
  const ch = CHARACTER_DEFS[id]; if(!ch) return null;
  const L = castleLevelOf(id), atMax = L >= CASTLE_LIMIT_MAX, breaking = !atMax && L >= CASTLE_MAX_LEVEL;
  const now = castleLeveled(ch, L), next = atMax ? now : castleLeveled(ch, L + 1);
  const cost = atMax ? null : castleNetCost(L, id), gate = !atMax && L >= 20 ? (levelGateNeed(LIMIT_BREAK_LEVEL) || 0) : 0, short = [];
  if(cost){
    if((myCurrencies.blossoms || 0) < (cost.blossoms || 0)) short.push({kind:'blossoms', need: cost.blossoms, have: myCurrencies.blossoms || 0});
    if((myCurrencies.dust || 0) < cost.dust) short.push({kind:'dust', need: cost.dust, have: myCurrencies.dust || 0});
    if((myCurrencies.gold || 0) < cost.gold) short.push({kind:'gold', need: cost.gold, have: myCurrencies.gold || 0});
    Object.entries(cost.mats || {}).forEach(([m, n])=>{ const h = ownedCount(m); if(h < n) short.push({kind: m, need: n, have: h}); });
  }
  return {id, L, cap: L >= CASTLE_MAX_LEVEL ? CASTLE_LIMIT_MAX : CASTLE_MAX_LEVEL, atMax, breaking, health: {now: now.health, next: next.health},
    cost, credit: cost ? cost.credit : {blossoms: 0, dust: 0, gold: 0}, gate, short, ok: !atMax && !gate && !short.length, dups: castleDupsOf(id)};
}
function promotionTargets(id){ const d = getCardDefs()[id], defs = getCardDefs(); return d && Array.isArray(d.promotesTo) ? d.promotesTo.filter(t=> defs[t]) : []; }
function forgePromotionHTML(id, sel, L){
  const targets = promotionTargets(id); if(!targets.length) return '';
  if(!PROMOTION_PAGE_LIVE) return `<div class="forge-promote is-soon"><div class="fp-head">⬆ ${escapeHtml(TX('ui.tu2-promo-title'))} <span class="tu2-soon-chip">${escapeHtml(TX('ui.tu2-coming-soon'))}</span></div><p class="forge-note">${escapeHtml(TX('ui.tu2-promo-forge-note'))}</p><button type="button" class="btn small" data-go-promotion>${escapeHtml(TX('ui.tu2-promo-open'))}</button></div>`;
  const defs = getCardDefs(), at = Math.max(1, Number(sel.promoteAt)||3);
  if(L < at) return `<div class="forge-promote is-locked"><div class="fp-head">⬆ ${escapeHtml(_t('Promotion at Lv {n}', {n:at}))}</div><p class="forge-note">${targets.map(t=> `${defs[t].icon||''} ${escapeHtml(defs[t].name)}`).join(' · ')}</p></div>`;
  if(!targets.includes(forgePromotePick)) forgePromotePick = null;
  const afford = myCurrencies.gold >= PROMOTE_COST.gold && myCurrencies.dust >= PROMOTE_COST.dust;
  const pick = forgePromotePick && defs[forgePromotePick];
  return `<div class="forge-promote">
    <div class="fp-head">⬆ ${escapeHtml(_t('Promote'))}</div>
    <p class="forge-note">${escapeHtml(_t('Pick what it becomes. Your decks get the new card; this one goes back to level 0.'))}</p>
    <div class="fp-choices">${targets.map(t=> `<button type="button" class="fp-choice ${t===forgePromotePick?'selected':''}" data-promote="${escapeAttr(t)}" aria-pressed="${t===forgePromotePick}">${cardTileHTML(defs[t], {inPlay:true})}${myUnlockedCardIds.has(t) ? '<span class="fp-owned">✓</span>' : ''}</button>`).join('')}</div>
    <button type="button" class="btn primary forge-act" id="forgePromoteBtn" ${pick && afford ? '' : 'aria-disabled="true"'}>⬆ ${pick ? escapeHtml(_t('Promote to {name}', {name:pick.name})) : escapeHtml(_t('Pick a promotion'))}${btnCostHTML(PROMOTE_COST)}</button>
  </div>`;
}
function adminReelOpen(){
  if(!adminModeEnabled) return Promise.resolve();
  return ensureGroup('vfxreel').then(()=>{ if(adminModeEnabled && window.BwVfxReel) BwVfxReel.open(); }).catch(()=> showToast('The effects reel did not load.', 'warn'));
}
function itemDay(t){ const d = new Date(t || Date.now()); return Math.floor((d.getTime() - d.getTimezoneOffset()*60000) / 86400000); }
function renameTickets(){ try{ return Math.max(0, Math.floor(Number(localStorage.getItem(RENAME_TICKET_KEY)) || 0)); }catch(e){ return 0; } }
function giftFounderRenameTicket(guild){
  if(!guild || !(Date.parse(guild.created_at) < RENAME_TICKET_GIFT_BEFORE)) return false;
  try{ if(localStorage.getItem(RENAME_TICKET_GIFT_KEY) === '1') return false; localStorage.setItem(RENAME_TICKET_GIFT_KEY, '1'); }catch(e){ return false; }
  addRenameTickets(1); return true;
}
function shopTicketOnShelf(){ return adminModeEnabled || (tabOpen('guild') && ownsGuild()); }
function shopTicketFull(){ return renameTickets() >= RENAME_TICKET_CAP; }
function shopRaidTicketInStockDay(day){ return shopRaidTicketDayRoll(day) < RAID_TICKET_SHOP_CHANCE; }
function shopRaidTicketOnShelf(){ if(adminModeEnabled) return true; if(!tabOpen('raid')) return false; return shopRaidTicketInStockDay(itemDay()); }
function kitUsesUsed(m){ return m ? (m.itemsUsed|0) : 0; }
function itemFlight(id, from, rects){
  if(!from || !rects.length || reducedMotion() || !fxAtLeast('low')) return 0;
  const d = ITEM_DEFS[id], sx = from.left + from.width/2, sy = from.top + from.height/2, dur = 440;
  rects.slice(0, 8).forEach((tr, i)=>{
    const ex = tr.left + tr.width/2, ey = tr.top + tr.height/2, lift = Math.min(160, 60 + Math.abs(ex - sx) * .25);
    const f = document.createElement('div'); f.className = 'item-fly'; f.setAttribute('aria-hidden', 'true'); f.textContent = d.icon;
    f.style.setProperty('--ik', ITEM_TINT[id] || '#ffd36a');
    document.body.appendChild(f);
    const mx = (sx + ex)/2, my = Math.min(sy, ey) - lift;
    const at = (x, y, s, rot)=> `translate(${(x - 18).toFixed(1)}px, ${(y - 18).toFixed(1)}px) scale(${s}) rotate(${rot}deg)`;
    try{ f.animate([{transform: at(sx, sy, .6, 0), opacity:.0}, {transform: at(sx, sy - 10, 1.15, -8), opacity:1, offset:.12}, {transform: at(mx, my, 1.35, 140), opacity:1, offset:.55}, {transform: at(ex, ey, .9, 330), opacity:1}],
      {duration: dur, delay: i * 55, easing: 'cubic-bezier(.35,.1,.45,1)', fill: 'both'}); }catch(e){}
    setTimeout(()=> f.remove(), dur + i * 55 + 30);
  });
  return dur + Math.min(rects.length, 8) * 55 - 55;
}
function itemCallout(id, text){
  const d = ITEM_DEFS[id]; if(!d) return;
  battleNotice(`<span class="ic-ico" aria-hidden="true">${d.icon}</span><span class="ic-txt"><b>${escapeHtml(d.name)}</b><small>${escapeHtml(text)}</small></span>`, {key:'item', kind:'ok', ms:1800});
}
function saveInvSeen(o){ try{ localStorage.setItem(INV_SEEN_KEY, JSON.stringify(o)); }catch(e){} }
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
function c18SpMarkName(n){ return TX('ui.c18-sp-mark-name', {name: c18SpCardName(n)}); }
function c18SpMarkDesc(n){ return TX('ui.c18-sp-mark-desc', {name: c18SpCardName(n)}); }
function tavernOffers(){ const st = tavernWeek(), defs = getCardDefs(); return st.ids.filter(id=> defs[id] && !(st.taken||[]).includes(id)); }
function tavernRecruitCost(id){ const d = getCardDefs()[id] || {}; return TAVERN_RECRUIT_COST[d.rarity || 'common'] || TAVERN_RECRUIT_COST.common; }
function renderStomp(){
  const root = document.getElementById('view-stomp'); if(!root) return;
  root.classList.add('stomp-scene', 'map-theme-marena');
  const title = TX('ui.stomp-title');
  root.dataset.sign = '🐾 ' + (window.i18 ? i18(title) : title);
  if(!root.querySelector(':scope > #stompBody')){
    root.innerHTML = `<div class="stomp-dust" aria-hidden="true">${Array.from({length:12}, (_, k)=> `<i style="left:${(k*37)%94 + 3}%; animation-delay:${-((k*1.3)%7).toFixed(1)}s; animation-duration:${7 + (k*0.9)%5}s"></i>`).join('')}</div>
      <header class="stomp-head"><h2 class="sr-only">🐾 ${escapeHtml(title)}</h2><p class="stomp-sub">${escapeHtml(TX('ui.stomp-sub'))}</p></header>
      <div id="stompBody"></div>`;
  }
  const body = document.getElementById('stompBody');
  if(!stompDataReady()){
    body.innerHTML = stompStateHTML(stompLoadTries < 20 ? 'loading' : 'error');
    if(stompLoadTries++ < 20) setTimeout(()=>{ if(typeof currentTab !== 'undefined' && currentTab === 'stomp') renderStomp(); }, 250);
    else { const rb = document.getElementById('stompRetryBtn'); if(rb) rb.onclick = ()=>{ stompLoadTries = 0; renderStomp(); }; }
    return;
  }
  stompLoadTries = 0;
  try{ renderHeroHall(body); }
  catch(e){
    try{ console.error('[Bramblewood] Stomping Grounds failed to draw:', e); }catch(_){}
    body.innerHTML = stompStateHTML('error');
    const rb = document.getElementById('stompRetryBtn'); if(rb) rb.onclick = ()=>{ root.innerHTML = ''; renderStomp(); };
  }
}
function heroPreviewDef(k){
  const P = HERO_PEOPLES[k], ad = CARD_DEFS_BASELINE[P.art] || {};
  return {id:HERO_ID, name:P.label, icon:P.icon, art:ad.art || '', hero:true, heroLevel:1, attack:P.base.attack, health:P.base.health,
    cost:1, wait:1, rarity:heroRarityForLevel(1), archetypes:P.archetypes.slice(), effects:{}, locked:false};
}
function dlFourCards(d, defs){
  const counts = d.counts || {}, lead = d.leaderId && defs[d.leaderId] ? d.leaderId : null;
  const rest = Object.keys(counts).filter(id=> counts[id] > 0 && defs[id] && id !== lead).sort((a, b)=> counts[b] - counts[a] || swapStrength(defs[b]) - swapStrength(defs[a]) || a.localeCompare(b));
  return (lead ? [lead] : []).concat(rest).slice(0, 3);
}
function packNumberOf(p){ if(!p) return null; const n = p.packNo != null ? +p.packNo : PACK_NUMBER_OF[p.baseId || p.id]; return n > 0 ? n : null; }
function canAffordPack(pack){ return (myCurrencies.gold||0)>=(pack.cost.gold||0) && (myCurrencies.gems||0)>=(pack.cost.gems||0); }
function shopKitToday(){
  if(!featureUnlockedSafe('fieldkit') && !adminModeEnabled) return null;
  const day = itemDay(), on = seededUnit('shopkit:' + day) < SHOP_KIT_CHANCE; if(!on && !adminModeEnabled) return null;
  const ids = Object.keys(ITEM_DEFS), id = ids[Math.floor(seededUnit('shopkit-item:' + day) * ids.length) % ids.length];
  return {id, day, def: ITEM_DEFS[id], price: SHOP_KIT_PRICE[id] || 100, adminOnly: !on};
}
function boosterHTML(p, cls){
  return `<span class="booster ${cls||''} ${p.advanced ? 'is-advanced' : ''}" style="--tint:${p.tint || PACK_TINT[p.baseId || p.id] || '#6b5a3a'}" aria-hidden="true"><span class="booster-crimp"></span><span class="booster-ico">${p.icon}</span><span class="booster-band">${escapeHtml(p.name)}</span><span class="booster-crimp is-b"></span></span>`;
}
function ensureMarketStreet(){
  if(document.getElementById('marketStreet')) return;
  const el = document.createElement('div'); el.id = 'marketStreet'; el.className = 'market-street'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = marketStreetHTML(); document.body.appendChild(el);
}
function cartDoodadsHTML(){
  return `<div class="cart-doodads" aria-hidden="true"><i class="cd-lantern is-l"></i><i class="cd-lantern is-r"></i>
    <div class="cd-floor"><i class="cd-crate"></i><i class="cd-sack"></i><span class="cd-folk">${pixelSpriteSVG('mouse')}</span><i class="cd-barrel"></i><i class="cd-crate is-r"></i></div></div>`;
}
function nav1ShopTabsHTML(){ const prem = shopMode === 'premium';
  return `<div class="nav1-shop-tabs" role="tablist" aria-label="${escapeAttr(TX('ui.nav1-shop-tabs'))}">${[['normal', '🛒', TX('ui.shop1-normal')], ['premium', '🍂', TX('ui.shop1-premium')]].map(([k, ico, name])=> { const on = prem === (k === 'premium');
    return `<button type="button" class="btn small ${on ? 'primary' : ''}" role="tab" data-nav1shop="${k}" aria-selected="${on}"><span aria-hidden="true">${ico}</span> ${escapeHtml(name)}</button>`; }).join('')}</div>`; }
function nestLegacyReached(num){ try{ const m = CONQUEST_MAPS.find(x=> x.id === mapIdAt(num)); return !!(m && isMapUnlocked(m, loadConquestProgress())); }catch(e){ return false; } }
function nestPoolFor(type){
  const t = NEST_TYPES[type] || NEST_TYPES.woodland, defs = getCardDefs();
  return Object.values(defs).filter(d=> d && !d.token && !d.test && !d.hero && !d.cardType && ['common','uncommon','rare'].includes(d.rarity || 'common') && ['map','pack'].includes(cardSourceOf(d).kind) && t.test(d));
}
function rollEggDrop(node, mapId, firstClear){
  const p = eggChanceFor(node, mapId, firstClear); if(!(p > 0) || Math.random() >= p) return null;
  const kind = eggKindForNode(node);
  grantEgg(kind, (node && node.key) || 'raid'); return kind;
}
function grantEgg(kind, from){ const n = nestState(); const k = EGG_KINDS[kind] ? kind : 'woodland'; const now = Date.now();
  n.eggs.push({id:'egg'+now.toString(36)+Math.floor(Math.random()*1e4), kind:k, laidAt:now, hatchAt:null, placed:false, from: from||''}); saveNestState(n);
  void k; }
function placeEggInNest(eggId, slot){ const n = nestState(), e = n.eggs.find(x=> x.id === eggId); if(!e || e.placed !== false) return false;
  const at = nestSlotFor(n, slot); if(!at.ok) return at.why;
  nestPinSlots(n); e.slot = at.slot;
  const now = Date.now(); e.placed = true; e.laidAt = now; e.hatchAt = now + Math.round((EGG_KINDS[e.kind] || EGG_KINDS.woodland).hatchHours*3600e3*nurseTimeFactor()); saveNestState(n);   if(e.kind !== 'baby') grantEggCardFor(e.kind); return true; }
function nestSpeciesOf(id){ const d = getCardDefs()[id]; return (d && (d.species||[])[0]) || id; }
function rescueBaby(type, from){ const n = nestState(); const t = babyRewardInfo(type).type; const now = Date.now();
  n.eggs.push({id:'baby'+now.toString(36)+Math.floor(Math.random()*1e4), kind:'baby', type:t, laidAt:now, hatchAt: now + Math.round(BABY_GROW_HOURS*3600e3*nurseTimeFactor()), from: from||''}); saveNestState(n);
  try{ const bi = babyRewardInfo(t); showToast(TX('toast.you-rescued-a-little-baby-it', {v1: bi.icon, v2: bi.name.toLowerCase()}), 'ok'); }catch(e){} }
function nestItemType(e){ return e.kind==='baby' ? (e.type || 'woodland') : ((EGG_KINDS[e.kind]||EGG_KINDS.woodland).type); }
function hatchEgg(eggId){
  const n = nestState(); const egg = n.eggs.find(e=> e.id===eggId); if(!egg || Date.now() < egg.hatchAt) return null;
  let pool = nestPoolFor(nestItemType(egg)); if(!pool.length) pool = nestPoolFor('woodland');
  if(!pool.length) return null;
  const w = d=> ({common:6, uncommon:3, rare:1})[d.rarity || 'common'] || 1, tot = pool.reduce((a, d)=> a + w(d), 0);
  let r = Math.random()*tot, d = pool[pool.length-1]; for(const x of pool){ r -= w(x); if(r <= 0){ d = x; break; } }
  n.eggs = n.eggs.filter(e=> e.id!==eggId); saveNestState(n);
  const isNew = !myUnlockedCardIds.has(d.id) && !(myCardCopies[d.id]||[]).length, wasLevelled = myCardLevels[d.id] > 0;
  unlockCardForPlayer(d.id, 'egg'); try{ noteNestSpecies(d.id); }catch(e){}
  if(isNew && cardBaseLevel(d) > 0 && !wasLevelled){ if(myCardLevels[d.id] === cardBaseLevel(d)) delete myCardLevels[d.id];
    try{ const a = myCardCopies[d.id] || [], c = a[a.length - 1]; if(c && copyModelOn()){ c.level = 0; c.hatch = 1; c.lv0 = 1; saveCardCopies(); } }catch(e){} }
  if(egg.kind === 'baby'){ myCurrencies.kibble = (myCurrencies.kibble||0) + 2; saveCurrencies(); }
  return d.id;
}
function rollPackFoils(pack, n){
  if(pack.advanced && pack.mainCards){ const main = Math.min(n, pack.mainCards); return rollPackFoils(Object.assign({}, pack, {advanced:false, foilChance: pack.mainFoilChance}), main).concat(rollPackFoils(Object.assign({}, pack, {advanced:false}), n - main)); }
  const out = Array.from({length:n}, ()=> Math.random() < (+pack.foilChance||0) ? pickFoilFinish(pack) : null);
  if(pack.foilGuaranteed && n && !out.some(Boolean)) out[Math.floor(Math.random()*n)] = pickFoilFinish(pack);
  return out;
}
function packCoverArt(pack, k){
  const ids = packCoverCandidates(pack); if(!ids.length) return '';
  const defs = getCardDefs();
  return defs[ids[(Math.abs(k|0)) % ids.length]].art;
}
function rollPackGlow(results, defs){
  const tierOf = id=> RARITY_TIER_BANDS.indexOf((defs[id] && defs[id].rarity) || 'common');
  const best = Math.max(0, ...results.map(r=> tierOf(r.id)));
  if(Math.random() >= PACK_GLOW_CHANCE) return null;
  const shifts = [[0, 50], [1, 18], [2, 8], [-1, 16], [-2, 8]];
  let r = Math.random()*100, sh = 0; for(const [k, w] of shifts){ r -= w; if(r <= 0){ sh = k; break; } }
  const g = Math.max(1, Math.min(RARITY_TIER_BANDS.length - 1, best + sh));
  return {tier:g, rarity:RARITY_TIER_BANDS[g]};
}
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
function saveFactionPacks(o){ try{ localStorage.setItem(FACTION_PACKS_KEY, JSON.stringify(o)); }catch(e){} }
function queuePackReveal(pack, o){ packRevealQueue.push({pack, o}); schedulePackReveals(); }
function packRevealReady(){
  const ov = document.getElementById('packOpenOverlay'); if(ov && !ov.hidden) return false;
  { const ag = document.getElementById('authGateOverlay'); if((ag && !ag.hidden) || document.querySelector('.bw-sheet-ov')) return false; }
  if(typeof matchState !== 'undefined' && matchState) return false;
  if(document.querySelector('.winloss-overlay')) return false;
  if(packHoldForReplay && Date.now() - packHoldForReplay < 6000) return false;
  try{ if(document.querySelector('.map-veil, .pl1-xp-float') || mapTitleHold() || (pl1XpPending && Date.now() - pl1XpPending.at < 15000 && !(typeof matchState !== 'undefined' && matchState))) return false; }catch(e){}
  return true;
}
function floatRewardPackUp(then){
  const f = rewardPackFloat; rewardPackFloat = null;
  if(!f || Date.now() - f.at > 10000 || reducedMotion() || !hasGsap()){ then(); return; }
  const fly = document.createElement('div'); fly.className = 'rw-pack-fly'; fly.setAttribute('aria-hidden', 'true'); fly.innerHTML = f.html;
  Object.assign(fly.style, {left: f.rect.left + 'px', top: f.rect.top + 'px', width: f.rect.width + 'px', height: f.rect.height + 'px'});
  document.body.appendChild(fly);
  const tx = innerWidth/2 - (f.rect.left + f.rect.width/2), ty = innerHeight*0.46 - (f.rect.top + f.rect.height/2), sc = Math.min(3.2, (Math.min(innerHeight*0.56*0.64, innerWidth*0.7, 300)) / Math.max(1, f.rect.width));
  try{ SoundKit.pickup && SoundKit.pickup(); }catch(e){}
  gsap.timeline({onComplete:()=>{ then(); setTimeout(()=> fly.remove(), 200); }})
    .to(fly, {y:-18, scale:1.06, duration:.45, ease:'sine.out'})
    .to(fly, {x:tx, y:ty, scale:sc * 0.8, rotation:-2, duration:1.05, ease:'sine.inOut'})
    .to(fly, {opacity:0, duration:.16, ease:'none'}, '-=.02');
}
function factionRarityOpen(rarity, ctx){
  if(roadNever(rarity)) return false;
  const g = FACTION_RARITY_GATES[factionRarityKey(rarity)]; if(!g) return false;
  const map = ctx && ctx.map != null ? ctx.map : trackMapReached();
  if(!(map >= g.map)) return false;
  if(!g.side) return true;
  if(ctx && Array.isArray(ctx.sides)) return ctx.sides.includes(g.side);
  try{ return typeof conquestMapCleared === 'function' && conquestMapCleared(g.side); }catch(e){ return false; }
}
function factionOpenRarities(ctx){ return Object.keys(FACTION_RARITY_GATES).filter(k=> factionRarityOpen(k, ctx)); }
function faction2Owed(st, r, choice){ const out = {}, defs = getCardDefs(); faction2TrackAhead(r || faction2Reached(st), choice).forEach(e=>{ out[e.id] = (out[e.id] || 0) + faction2Copies(defs[e.id]); }); return out; }
function factionCardsOfMine(){
  const defs = getCardDefs(), fp = FACTION_PACKS[myFactionPackId()]; if(!fp) return [];
  const want = fp.faction === 'hummingbirds' ? 'tribes' : '';
  return Object.keys(defs).filter(id=>{ const d = defs[id]; if(!d || d.token || d.test || isUnattainable(d)) return false; const src = cardSourceOf(d); if(src.kind !== 'pack' || (parseInt(src.tier, 10)||1) !== 11) return false; const side = src.side || ''; return side === want || side === 'shared'; });
}
function saveFactionPool(st){ try{ localStorage.setItem(FACTION_POOL_KEY, JSON.stringify(st)); }catch(e){} }
function factionTakeOut(st, id){ st.left[id] -= 1; st.collected = (st.collected|0) + 1; st.given = st.given || {}; st.given[id] = (st.given[id] || 0) + 1; noteFactionReceived(1, st); }
function grantRewardTokens(node){ const out = []; cardRewardTokens(node).forEach(t=>{ const id = REWARD_TOKENS[t].run(); if(id) out.push(id); }); return out; }
function saveNodeField(mapId, nodeKey, field, value){
  const e = nodePatchFor(mapId);
  if(isAddedNode(mapId, nodeKey)) e.added = e.added.map(n=> n.key === nodeKey ? Object.assign({}, n, {[field]: value}) : n);
  else e.patches[nodeKey] = Object.assign({}, e.patches[nodeKey] || {}, {[field]: value});
  nodeEdits[mapId]._localAt = Date.now(); persistNodeEdits(); applyNodeEdits(); try{ publishNodeEdits(mapId); }catch(e){}
}
function loadJourneys(){ try{ const o = JSON.parse(localStorage.getItem(JOURNEYS_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
function rewardPackBoosterHTML(info, cls){ return info ? boosterHTML({id:info.id, name:info.name.replace(/^Free /, ''), icon:info.icon, tint:info.tint}, cls) : ''; }
function grantMapFreePack(mapId, nodeKey, isFirstClear){
  if(!isFirstClear) return null;
  { const m0 = CONQUEST_MAPS.find(m=> m.id === mapId), n0 = m0 && m0.nodes.find(n=> n.key === nodeKey); if(n0 && n0.firstPack){
    if(!armouryOpen()){ holdPackForArmoury({kind:'free', id:n0.firstPack}); return {held:true, id:n0.firstPack}; }
    grantFreePack(n0.firstPack, 1); return n0.firstPack; } }
  const idx = mainConquestMaps().findIndex(m=> m.id === mapId); if(idx < 0) return null;
  const pid = MAP_FREE_PACKS[idx], map = mainConquestMaps()[idx];
  if(mapRewardNodeKey(map) === nodeKey) try{ lastMapEndPacks = grantMapEndPacks(idx); }catch(e){ lastMapEndPacks = null; }
  if(!pid || mapRewardNodeKey(map) !== nodeKey) return null;
  if(idx > 20) setDialogueFlag('boss:pack' + idx, true);
  grantFreePack(pid, 1);
  return pid;
}
function mapEndPackId(idx){ const t = packTierOfMapNumber(Math.max(0, idx)) || 1, ids = Object.keys(PACK_TIER_POOL).filter(id=> PACK_TIER_POOL[id] <= t).sort((a, b)=> PACK_TIER_POOL[b] - PACK_TIER_POOL[a]);
  let have = null; try{ have = new Set(getShopPacks().map(p=> p.id)); }catch(e){} return ids.find(id=> !have || have.has(id)) || 'bronze'; }
function grantMapEndPacks(idx){
  if(!MAP_END_PACKS) return null; const map = mainConquestMaps()[idx]; if(!map) return null;
  const refs = mapEndPackRefs(map.id, map.nodes.find(n=> n.key === mapRewardNodeKey(map)));
  if(!armouryOpen()){ refs.forEach(holdPackForArmoury); return refs; }
  refs.forEach(ref=>{ if(ref.kind === 'end') grantEndPack(ref.id); else grantFactionPack(myFactionPackId(), 1); });
  return refs;
}
function endPackOf(id){ const p = getShopPacks().find(x=> x.id === id); return p ? Object.assign({}, p, {cards: MAP_END_PACK_CARDS, metal:0, kroon:0, endReward:true, name: p.name  }) : null; }
function packPressFeedback(pack, faceK){
  let ov = document.getElementById('packOpenOverlay'); if(!ov){ ov = document.createElement('div'); ov.id = 'packOpenOverlay'; document.body.appendChild(ov); }
  document.documentElement.classList.add('po2-open');
  const a = packCoverArt(pack, faceK) || packCoverArt(pack);
  ov.className = 'pack-open-overlay po2'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Opening ' + pack.name);
  ov.innerHTML = `<div class="po2-top"><span class="po2-count">${escapeHtml(pack.name)}</span></div><div class="po2-stage"><div class="po2-pile-wrap"><div class="po2-pack is-pending" id="poPack"><span class="po2-shadow" aria-hidden="true"></span><div class="po2-body"><div class="po2-art" style="${a ? `background-image:url('${escapeAttr(a)}')` : ''}"></div><div class="po2-label"><span class="po2-ico">${pack.icon}</span><b>${escapeHtml(pack.name)}</b></div></div></div></div></div>`;
  ov.hidden = false; document.documentElement.classList.add('po2-open');
}
async function myGuildRead(cols){
  const { data, error } = await sbClient.from('guild_members').select(`guild:guilds(${cols}levels:guild_skill_levels(skill,level),seeds:guild_seeds(seeds))`).eq('profile_id', cloudUserId).maybeSingle();
  if(error) throw error; if(!data || !data.guild) return null;
  const { levels, seeds, ...guild } = data.guild, s = Array.isArray(seeds) ? seeds[0] : seeds;
  if(GuildM) guildSkills = {guildId: guild.id, status: 'live', levels: GuildM.normaliseLevels(levels || []), seeds: Math.max(0, Number(s && s.seeds) || 0), at: Date.now()};
  return guild;
}
async function loadMyGuild(){
  guildDataLoaded = false; guildLoadError = false;
  if(!sbClient || !cloudUserId){ myGuild=null; myGuildMembers=null; guildDataLoaded=true; if(currentTab==='guild') renderGuild(); return; }
  try{
    const guild = await myGuildRead('*,members:guild_members(profile_id,role,joined_at,profiles(display_name,rating)),');
    if(!guild){
      myGuild = null; myGuildMembers = null; noteGuildOwner(false);
      resetGuildSkills();
      loadGuildBrowseList();
    } else {
      const { members, ...g } = guild; myGuild = g;
      myGuildMembers = (members || []).sort((x, y)=> String(x.joined_at) < String(y.joined_at) ? -1 : 1);
      const me = myGuildMembers.find(m=> m.profile_id===cloudUserId);
      noteGuildOwner(!!(me && me.role === 'owner'));
      if(me && me.role==='owner' && giftFounderRenameTicket(g)) setTimeout(()=>{ try{ showToast(TX('toast.rename-ticket-gift'), 'ok'); }catch(e){} }, 600);
    }
  }catch(e){ myGuild=null; myGuildMembers=null; guildLoadError = true; }
  guildDataLoaded = true;
  if(currentTab==='guild') renderGuild();
}
async function joinGuild(guildId){
  if(!sbClient || !cloudUserId) return {error:'Not signed in.'};
  const g = (guildBrowseList||[]).find(x=> x.id===guildId);
  const role = g && g.created_by===cloudUserId ? 'owner' : 'member';
  const { error } = await sbClient.from('guild_members').insert({guild_id: guildId, profile_id: cloudUserId, role});
  if(error) return {error: /duplicate/i.test(error.message) ? 'You\'re already in a guild — leave it first.' : error.message};
  return {ok:true};
}
function guildNameProblem(raw, current){
  const name = String(raw == null ? '' : raw).trim().replace(/\s+/g, ' '), n = Array.from(name).length;
  if(n < GUILD_NAME_MIN || n > GUILD_NAME_MAX) return {name, err: TX('ui.guild-name-length', {min: GUILD_NAME_MIN, max: GUILD_NAME_MAX, n})};
  if(current != null && name === String(current)) return {name, err: TX('ui.guild-name-unchanged')};
  return {name, err: ''};
}
async function loadGuildSkills(guildId){
  if(!GuildM || !sbClient || !guildId){ guildSkills = {guildId: guildId || null, status: 'idle', levels: {}, seeds: 0, at: Date.now()}; return guildSkills; }
  guildSkills = Object.assign({}, guildSkills, {guildId, status: 'loading'});
  let next;
  try{
    const { data, error } = await sbClient.from('guild_skill_levels').select('skill, level').eq('guild_id', guildId);
    if(error) next = {guildId, status: GuildM.notAppliedError(error) ? 'missing' : 'error', levels: {}, seeds: 0};
    else {
      const s = await sbClient.from('guild_seeds').select('seeds').eq('guild_id', guildId).maybeSingle();
      next = {guildId, status: 'live', levels: GuildM.normaliseLevels(data || []), seeds: Math.max(0, Number(s && s.data && s.data.seeds) || 0)};
    }
  }catch(e){ next = {guildId, status: 'error', levels: {}, seeds: 0}; }
  guildSkills = Object.assign(next, {at: Date.now()});
  return guildSkills;
}
function guildRaidBonusText(){ const pct = guildBrambleHpPct(); if(!pct) return ''; return TX('ui.gskill-raid-bonus', {pct}) + (guildRaidLevels().preview ? ' ' + TX('ui.gskill-admin-tag') : ''); }
function renderGuild(){
  const root = document.getElementById('view-guild');
  if(!isSignedIn()){
    root.innerHTML = `
      <div class="panel"><h2>🛡️ Guilds</h2>
        <p class="panel-sub">${ONLINE_RAID_VISIBLE ? 'Sign in to create or join a guild — membership syncs across devices, same as Online Raid and the Shop.' : escapeHtml(TX('ui.guild-sign-in-syncs'))}</p>
        <button class="btn primary" id="guildSignInBtn">🔑 Sign in</button>
      </div>`;
    document.getElementById('guildSignInBtn').addEventListener('click', ()=> requireSignIn('to create or join a guild', ()=>{ refreshAuthGateUI(); loadMyGuild(); }));
    return;
  }
  if(!guildDataLoaded){
    root.innerHTML = `<div class="panel"><div class="empty-hint">Loading your guild…</div></div>`;
    loadMyGuild();
    return;
  }
  if(guildLoadError){
    root.innerHTML = `<div class="panel"><h2>🛡️ Guilds</h2>${netErrorHTML(TX('net.guild-failed'), 'guild', ()=>{ guildLoadError = false; guildDataLoaded = false; guildBrowseList = null; renderGuild(); })}</div>`;
    return;
  }
  root.innerHTML = `
    ${myGuild ? guildRosterPanelHTML(myGuild, myGuildMembers||[]) + guildSkillsPanelHTML(myGuild, myGuildMembers||[])   + guildShopPanelHTML()   : guildBrowseCreatePanelHTML()}`;
  if(myGuild){
    wireGuildShop(root);
    const renameBtn = document.getElementById('guildRenameBtn');
    wireGuildSkills(root);
    if(renameBtn) renameBtn.addEventListener('click', openGuildRenameDialog);
    const leaveBtn = document.getElementById('guildLeaveBtn');
    if(leaveBtn) leaveBtn.addEventListener('click', async ()=>{
      if(!(await bwAsk(TX('dialog.leave-you-can-rejoin-or-found', {name: myGuild.name})))) return;
      leaveBtn.disabled = true;
      const res = await leaveGuild();
      if(res.error){ leaveBtn.disabled = false; showToast(TX('toast.couldn-t-leave-the-guild', {err: res.error}), 'error'); return; }
      myGuild=null; myGuildMembers=null;
      loadMyGuild();
    });
  } else {
    const form = document.getElementById('guildCreateForm');
    if(form) form.addEventListener('submit', async (e)=>{
      e.preventDefault();
      const name = document.getElementById('guildNameInput').value.trim();
      const tag = document.getElementById('guildTagInput').value.trim().toUpperCase();
      const icon = document.getElementById('guildIconInput').value.trim() || '🛡️';
      const msgEl = document.getElementById('guildCreateMsg');
      msgEl.textContent = 'Creating…'; msgEl.classList.remove('is-err');
      let res;
      try{ res = await createGuild(name, tag, icon); }catch(err){ res = {error: netErrText(err)}; }
      if(res.error){
        msgEl.textContent = res.error; msgEl.classList.add('is-err');
        showToast(res.error, 'error');
        if(res.halfDone) loadGuildBrowseList();
        return;
      }
      myGuild=null; myGuildMembers=null;
      loadMyGuild();
    });
    if(guildBrowseList===null) loadGuildBrowseList();
    root.querySelectorAll('[data-joinguild]').forEach(b=> b.addEventListener('click', async ()=>{
      b.disabled = true; b.textContent = 'Joining…';
      let res;
      try{ res = await joinGuild(b.getAttribute('data-joinguild')); }catch(err){ res = {error: netErrText(err)}; }
      if(res.error){ showToast(res.error, 'error'); b.disabled=false; b.textContent='Join'; return; }
      myGuild=null; myGuildMembers=null;
      loadMyGuild();
    }));
  }
}
function savePersonal(p){ try{ localStorage.setItem(PERSONAL_KEY, JSON.stringify(p)); }catch(e){} try{ livePushProgress(true); }catch(e){} }
function aboutYouHTML(){
  const p = loadPersonal(); const [bm, bd] = (p.birthday || '').split('-').map(Number);
  return `<div class="ay-row"><span>🎂 Birthday</span><select id="ayBMonth" aria-label="Birthday month"><option value="">Month</option>${MONTHS.map((m, i)=> `<option value="${i+1}" ${bm===i+1?'selected':''}>${m}</option>`).join('')}</select>
      <select id="ayBDay" aria-label="Birthday day"><option value="">Day</option>${Array.from({length:31}, (_, i)=> `<option value="${i+1}" ${bd===i+1?'selected':''}>${i+1}</option>`).join('')}</select></div>`;
}
function collectionStats(){
  const defs = getCardDefs();
  const ids = Object.keys(defs).filter(id=> { const d = defs[id]; return d && !d.token && !d.test && !d.hero && d.cardType !== 'materia' && !isHofVariant(d) && !d.derivedFrom && !(SPELLS_SHELVED && d.cardType === 'spell'); });
  const owned = ids.filter(id=> (!defs[id].locked && !isCardHiddenForPlayer(defs[id])) || (myCardCopies[id]||[]).length);
  const levelSum = owned.reduce((t, id)=> t + getCardLevel(id), 0);
  const SKINS_PER_CARD = 2;
  const skins = owned.length + owned.filter(id=> (myCardCopies[id]||[]).some(c=> c && c.foil)).length;
  return {total: ids.length, owned: owned.length, levelSum, levelMax: ids.length*10, skins, skinTotal: ids.length*SKINS_PER_CARD};
}
function myFactionPackIdSafe(){ try{ const f = loadFactionChoice(); return f === 'hummingbirds' ? 'hummingbird' : 'otter'; }catch(e){ return 'otter'; } }
function res4TrailOnCounter(counter, q){
  const st = res4TrailState();
  if(counter === 'wins' && st.winDay !== st.day){ st.winDay = st.day; res4TrailEarn(st, TRAIL_FIRST_WIN, 'ui.res4-why-win'); }
  res4TrailPayChallenges(st, q);
}
function res4TrailNoteDeckWin(deckId){
  if(!deckId) return; const st = res4TrailState(); if(st.decks.includes(deckId)) return;
  st.decks.push(deckId); res4TrailSave(st); bumpQuestCounter('decksWon', 1);
}
function res4TrailRewardParts(r){
  const out = [], cur = k=> (CURRENCY_META[k] || {});
  ['gold', 'dust', 'kibble', 'metal'].forEach(k=>{ if(r[k]) out.push({k, icon: k === 'gold' ? '🍁' : cur(k).glyph || '', n: r[k], name: r[k] + ' ' + (window.i18 ? i18(cur(k).label || k) : (cur(k).label || k))}); });
  if(r.kit) out.push({k:'kit', icon:'🧰', n: r.kit, name: TX('ui.res4-rw-kit', {n: r.kit})});
  if(r.capsule) out.push({k:'capsule', icon:'🔋', n: 0, name: TX('ui.res4-rw-capsule', {n: ENERGY_CAPSULE_AMOUNT})});
  if(r.ticket) out.push({k:'ticket', icon:'🎫', n: 0, name: TX('ui.res4-rw-ticket')});
  if(r.pack){ const p = getShopPacks().find(x=> x.id === res4PackTierId()) || {}; out.push({k:'pack', icon: p.icon || '📦', n: 0, name: TX('ui.res4-rw-pack', {name: p.name || ''})}); }
  if(r.faction){ const f = FACTION_PACKS[myFactionPackIdSafe()] || {}; out.push({k:'faction', icon: f.icon || '🦦', n: 0, name: f.name || TX('ui.res3-lt-faction')}); }
  if(r.chest){ const p = getShopPacks().find(x=> x.id === 'silver') || {}; out.push({k:'chest', icon: p.icon || '🐚', n: 0, name: TX('ui.res4-rw-chest', {name: p.name || ''})}); }
  if(r.title) out.push({k:'title', icon:'🏷️', n: 0, name: TX('ui.res4-rw-title')});
  return out;
}
function res4TrailGrantPack(kind){
  if(!armouryOpen()){ holdPackForArmoury({kind:'res4trail', id: kind}); return; }
  if(kind === 'faction'){ grantFactionPack(myFactionPackId(), 1); return; }
  const base = getShopPacks().find(p=> p.id === (kind === 'chest' ? 'silver' : res4PackTierId())); if(!base) return;
  const name = kind === 'bonus' ? TX('ui.res4-trail-chest') : TX('ui.res4-tr-pack-name', {name: base.name});
  const pack = Object.assign({}, base, {cards: kind === 'chest' ? 5 : 3, metal:0, kroon:0, endReward:true, name});
  const o = purchasePackOnce(pack, true, {newFirst: true, gated: true}); if(!o) return;
  saveCurrencies(); if(o.leveledId) saveCardLevels(); try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  queuePackReveal(pack, o);
}
function res4TrailStopHTML(t, st, reached){
  const parts = res4TrailRewardParts(TRAIL_FREE[t - 1] || {}), got = st.claimed.includes(t), ready = t <= reached && !got;
  const label = parts.map(p=> p.name).join(' + '), state = got ? 'is-got' : ready ? 'is-ready' : t <= reached + 1 ? 'is-next' : 'is-ahead';
  const big = [5, 10, 15, 20, 25, 30].includes(t);
  return `<button type="button" class="tr-stop ${state}${big ? ' is-big' : ''}${res4TrailPick === t ? ' is-picked' : ''}" data-tr-tier="${t}" style="grid-column:${t + 1}" title="${escapeAttr(TX('ui.res4-tr-tier', {n: t}) + ': ' + label)}" aria-label="${escapeAttr(TX('ui.res4-tr-tier', {n: t}) + ': ' + label + (got ? ' · ' + TX('ui.res4-tr-got') : ready ? ' · ' + TX('ui.res4-tr-claim') : ''))}">
    <span class="tr-stop-ico" aria-hidden="true">${parts.map(p=> `<i>${p.icon}</i>`).join('')}</span>${parts[0] && parts[0].n ? `<b class="tr-stop-n" aria-hidden="true">${parts[0].n}</b>` : ''}${got ? '<span class="tr-tick" aria-hidden="true">✓</span>' : ''}</button>`;
}
function adminResetAll(){ adminWipeProgress(); location.reload(); }
function socialErrText(err){
  const raw = (err && (err.message || err.details)) || '';
  if(/relation .* does not exist|could not find the function|schema cache/i.test(raw)) return 'Friends & Market aren’t switched on yet — the database update still needs to be applied.';
  return raw || 'Something went wrong — try again.';
}
async function net1RefreshFriendsSeen(force){
  if(!sbClient || !Social.ready || (!force && Date.now() - (Social.seenAt || 0) < 60000)) return;
  Social.seenAt = Date.now();
  const ids = socialBuckets().friends.map(f=> f.other.id).filter(Boolean);
  try{
    for(let i = 0; i < ids.length; i += 100){
      const { data, error } = await sbClient.from('profiles').select('id, last_seen_at').in('id', ids.slice(i, i + 100));
      if(error) return;
      (data || []).forEach(p=>{ const c = Registry.users._cache.get(p.id); if(c) c.last_seen_at = p.last_seen_at; });
    }
  }catch(e){ return; }
  Social.online = net1OnlineFromSeen(ids.map(id=> Registry.users._cache.get(id)), Date.now());
  if(currentTab==='friends') renderFriendsListOnly();
}
function renderFriends(){
  const root = document.getElementById('view-friends'); if(!root) return;
  if(!isSignedIn()){
    root.innerHTML = `<div class="panel fr-panel"><h2>👥 Friends</h2><p class="panel-sub">Add friends, see who’s online, and invite them to private matches.</p><button type="button" class="btn primary" id="frSignInBtn">Sign in to use Friends</button>
      <div id="frExtras">${friendsExtrasHTML(0)}</div></div>`;
    document.getElementById('frSignInBtn').onclick = ()=> requireSignIn('to use Friends', ()=>{ switchTab('friends'); });
    wireFriendsExtras(root);
    return;
  }
  if(!Social.ready){
    const notReady = !Social.checked ? '<p class="panel-sub">Connecting…</p>'
      : Social.initError==='network' ? netErrorHTML(TX('net.friends-failed'), 'friends', ()=>{ Social.checked = false; Social.initError = null; renderFriends(); })
      : '<p class="panel-sub">Friends aren’t switched on yet — the database update still needs to be applied.</p>';
    root.innerHTML = `<div class="panel fr-panel"><h2>👥 Friends</h2>${notReady}<div id="frExtras">${friendsExtrasHTML(0)}</div></div>`;
    wireFriendsExtras(root);
    if(!Social.checked) socialInit().then(()=>{ if(currentTab==='friends') renderFriends(); });
    return;
  }
  socialLive(); cloudLook(10000);
  net1RefreshFriendsSeen();
  root.innerHTML = `<div class="panel fr-panel">
      <div class="fr-head"><h2>👥 Friends</h2>
        <div class="fr-code" title="Share this so friends can add you">Your code <b id="frMyCode">${escapeHtml(Social.myCode||'——')}</b> <button type="button" class="btn small ghost" id="frCopyCode">Copy</button></div></div>
      <form class="fr-search" id="frSearchForm" role="search">
        <input data-text-filter autocomplete="off" type="search" id="frSearchInput" placeholder="Friend code or player name" value="${escapeAttr(Social.searchTerm)}" aria-label="Friend code or player name">
        <button type="submit" class="btn primary">Search</button>
      </form>
      <div id="frSearchResults">${searchResultsHTML()}</div>
      <div id="frLists">${friendsListHTML()}</div>
      ${Social.outgoingInvite ? `<div class="fr-waiting" id="frWaiting">⏳ Waiting for <b>${escapeHtml(((Registry.users._cache.get(Social.outgoingInvite.to_id)||{}).display_name)||'your friend')}</b> to accept… <button type="button" class="btn small ghost" id="frCancelInvite">Cancel invite</button></div>` : ''}
      <div id="frExtras">${friendsExtrasHTML(socialBuckets().friends.length)}</div>
    </div>`;
  wireFriends();
  wireFriendsExtras(root);
}
async function onMyInviteUpdated(inv){
  if(!inv || !Social.outgoingInvite || inv.id!==Social.outgoingInvite.id || inv.status==='pending') return;
  Social.outgoingInvite = null; clearTimeout(myInvitePoll);
  const name = ((Registry.users._cache.get(inv.to_id)||{}).display_name) || 'Your friend';
  if(inv.status==='accepted' && inv.match_id){
    let row = null;
    for(let i = 0; i < 2 && !row; i++){ try{ ({ data: row } = await sbClient.from('live_matches').select('*').eq('id', inv.match_id).maybeSingle()); }catch(e){ row = null; } }
    if(row){ showToast(TX('toast.accepted-match-starting', {name}), 'ok'); switchTab('play'); await enterLiveMatch(row); return; }
    showToast(TX('toast.accepted-but-match-failed', {name}), 'error');
  }
  if(inv.status==='declined') showToast(TX('toast.declined-the-invite', {name}));
  if(inv.status==='expired') showToast(TX('toast.your-invite-expired'));
  if(currentTab==='friends') renderFriends();
}
async function cancelMyInvite(){
  const inv = Social.outgoingInvite; if(!inv) return;
  Social.outgoingInvite = null; clearTimeout(myInvitePoll);
  let err = null;
  try{ ({ error: err } = await sbClient.rpc('cancel_match_invite', {p_id: inv.id})); }catch(e){ err = e; }
  if(err){ Social.outgoingInvite = inv; pollMyInvite(); showToast(TX('toast.couldn-t-cancel-the-invite', {err: netErrText(err)}), 'error'); }
  if(currentTab==='friends') renderFriends();
}
function marketCurrencies(){ return Object.keys(CURRENCY_META).filter(k=> k==='gold' || k==='gems').map(k=> Object.assign({id:k}, CURRENCY_META[k])); }
function caveMapCleared(map){ try{ const p = loadConquestProgress(); const f = map.nodes.filter(n=> n.kind!=='tutorial'); return f.length > 0 && f.every(n=> p.completed.includes(conquestNodeId(map.id, n.key))); }catch(e){ return false; } }
function ui13MountTorch(canvas, map){
  canvas.querySelectorAll(':scope > .ui13-torch').forEach(e=> e.remove());
  if(!map || map.id !== UI13_TORCH.map || !getCardDefs()[UI13_TORCH.card]) return;
  const pits = [...canvas.querySelectorAll(':scope > .cave-fire')].filter(f=> isFinite(parseFloat(f.style.top))), pit = pits.sort((a, b)=> parseFloat(b.style.top) - parseFloat(a.style.top))[0]; if(!pit) return;
  const x = parseFloat(pit.style.left), y = parseFloat(pit.style.top); if(!isFinite(x) || !isFinite(y)) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ui13-torch';
  b.style.left = Math.max(3, Math.min(97, x + (x > 90 ? -3.2 : 3.2))).toFixed(2) + '%'; b.style.top = Math.max(6, y - 2.4).toFixed(2) + '%';
  b.dataset.pitNode = pit.dataset.fireNode || '';
  b.innerHTML = '<i class="ut-bracket" aria-hidden="true"></i><i class="ut-stick" aria-hidden="true">🔥</i>';
  canvas.appendChild(b);
  const sync = ()=>{
    if(!b.isConnected) return;
    const taken = ui13TorchTaken(), litNow = pit.classList.contains('is-lit') && !pit.classList.contains('is-out');
    b.classList.toggle('is-taken', taken); b.classList.toggle('is-lit', litNow && !taken);
    b.disabled = !litNow && !taken;
    const tip = taken ? TX('map.ui13-torch-taken') : litNow ? TX('map.ui13-torch-tip') : TX('map.ui13-torch-dark');
    b.title = tip; b.setAttribute('aria-label', tip);
  };
  sync();
  try{ new MutationObserver(sync).observe(pit, {attributes: true, attributeFilter: ['class']}); }catch(e){}
  b.addEventListener('click', e=>{
    e.stopPropagation(); sync(); if(b.disabled) return;
    if(!mapTapGate(b, 1600)) return;
    if(ui13TorchTaken()){ showSpeechBubble(b, TX('map.ui13-torch-taken')); return; }
    if(!(pit.classList.contains('is-lit') && !pit.classList.contains('is-out'))) return;
    setDialogueFlag(UI13_TORCH.flag, true);
    try{ unlockCardForPlayer(UI13_TORCH.card, 'secret'); }catch(err){}
    try{ invalidateCardDefs(); }catch(err){}
    try{ SoundKit.fireIgnite && SoundKit.fireIgnite(); SoundKit.unlock && SoundKit.unlock(); }catch(err){}
    try{ showToast(TX('toast.ui13-torch-got', {name: (getCardDefs()[UI13_TORCH.card] || {}).name || 'Torch'}), 'ok'); }catch(err){}
    sync();
  });
}
function rainAtRound(seed, mapId, season, round){
  const chance = rainChanceFor(mapId, season), roll = r=> seededRng(((seed >>> 0) ^ Math.imul(r + 1, 0x9e3779b1)) >>> 0)();
  let rain = roll(1) < chance;
  for(let r = 2; r <= round; r++){ const u = roll(r); rain = rain ? u >= .3 : u < chance * .4; }
  return rain;
}
function bubbleFollowStart(){
  if(bubbleFollowOn) return; bubbleFollowOn = true;
  if(hasGsap()) gsap.ticker.add(bubbleFollowTick, false, true); else requestAnimationFrame(bubbleFollowTick);
}
function rankText(sh, place){
  const L = BramblewoodRank.config().ladder;
  if(!sh || sh.placement || sh.lv === 0) return '?';
  if(sh.top) return _t(L.top.name) + (place ? ' #' + place : '');
  return _t(L.names[sh.tier - 1]) + (sh.step ? ' ' + sh.step : '');
}
function rankPtsLabel(pts){ return rankText(BramblewoodRank.rankOf(Math.max(0, pts))); }
function rankGone(kind, s, g){
  const out = g.free ? {note: 'gone-free', n: g.n | 0, max: g.max | 0} : g.delta == null ? {note: 'gone-place'} : {note: 'gone', d: Math.round(g.delta)}; rankLast(kind, s, out);
  try{ showToast(rankNoteText(out), g.free ? 'ok' : 'warn'); }catch(e){}
}
function expSkillText(k, v){ return EXP_KW_N.has(k) ? TX('ui.ex-kw-' + k, {n: v}) : TX('ui.ex-kw-' + k); }