// 2026-12-25 (package PLAYTEST1): what tools/playtest/play.js puts in the page before the game's own scripts: a faster clock (so an hour of
// play fits in a job) and window.__pt, a READ-ONLY look at the screen and the fight. Nothing in here plays, taps or changes the game.
module.exports = (S, V0, R0)=>{
  // ---- the clock: Date, timers and frames run S times as fast (CSS / WAAPI animations: play.js, CDP Animation.setPlaybackRate).
  // pt_skip = time the player was away (kept in localStorage, so a closed page comes back later in the day)
  const RD = Date, rn = performance.now.bind(performance), rST = window.setTimeout, rSI = window.setInterval, rAF = window.requestAnimationFrame;
  const skip = ()=> +(localStorage.getItem('pt_skip') || 0), now = ()=> Math.round(V0 + (RD.now() - R0) * S + skip());
  window.Date = class extends RD { constructor(...a){ if(a.length) super(...a); else super(now()); } static now(){ return now(); } };
  performance.now = ()=> rn() * S;
  window.setTimeout = (f, d, ...a)=> rST(f, d === 250 || d === 450 ? d : (d || 0) / S, ...a); // (250 / 450 = the touch-and-hold timers: a tap from here takes real time)
  window.setInterval = (f, d, ...a)=> rSI(f, (d || 0) / S, ...a);
  window.requestAnimationFrame = f=> rAF(()=> f(performance.now()));
  window.__bwRoundPause = window.__bwTransitions = true; // the game drops these two pauses for test browsers; a player has them
  const SEL = 'button, a[href], input, select, textarea, [role=button], [role=tab], .map-node, .map-spot, .po2-card.is-current, #leaderWidget.summonable, .leader-widget.summonable';
  const shown = e=>{ if(!e || !e.checkVisibility({checkOpacity: true, checkVisibilityCSS: true})) return null; const r = e.getBoundingClientRect(); return r.width > 5 && r.height > 5 ? r : null; };
  const all = s=> [...document.querySelectorAll(s)], one = s=> all(s).find(shown);
  const txt = e=> (e.getAttribute('aria-label') || e.innerText || e.title || e.value || '').replace(/\s+/g, ' ').trim();
  const key = e=> e.id ? '#' + e.id : Object.keys(e.dataset).filter(k=> !/^pt/.test(k)).slice(0, 2).map(k=> k + '=' + e.dataset[k]).join(',') || String(e.className).split(' ')[0] + ':' + txt(e).slice(0, 24);
  // the most saturated / brightest colour a control is painted with, x its size: what draws an eye that does not read
  const prom = (e, r)=>{ const c = getComputedStyle(e), m = ((c.backgroundImage || '') + ' ' + c.backgroundColor).match(/rgba?\([^)]+\)/g) || []; let v = 0.05;
    m.forEach(x=>{ const n = x.match(/[\d.]+/g).map(Number); if(n[3] === 0) return; const hi = Math.max(n[0], n[1], n[2]), lo = Math.min(n[0], n[1], n[2]); v = Math.max(v, (0.35 * hi + 0.65 * (hi - lo)) / 255); });
    return Math.round(v * Math.sqrt(Math.min(r.width * r.height, 60000)) * (c.animationName !== 'none' ? 1.3 : 1)); };
  const owner = (x, y)=>{ const t = document.elementFromPoint(x, y); return t && t.closest(SEL); };
  const DIALOGS = '.coach-tip, #npcPromptOverlay:not([hidden]) .npc-prompt, .dlg-lines, .modal-overlay:not([hidden]) > *, .bw-sheet, .bw-dialog, .starter-modal, .sty-stg-box, .toast';
  const DEF = id=>{ try{ return getCardDefs()[id] || {}; }catch(e){ return {}; } };
  const G = f=>{ try{ return f(); }catch(e){ return null; } };
  const screen = ()=>{ const o = [['#packOpenOverlay:not([hidden])', 'pack'], ['#deckSwapOverlay', 'swap'], ['.starter-modal', 'starter'], ['.winloss-overlay', 'results'], ['.vs-screen, .vs-opener', 'versus'], ['.sty-stg-box', 'story'], ['#npcPromptOverlay:not([hidden]) .npc-prompt', 'npc'],
      ['.modal-overlay:not([hidden]) > *', 'window'], ['.bw-sheet', 'sheet'], ['.bw-dialog', 'dialog'], ['#loginNameInput', 'title'], ['.faction-btn', 'faction']].find(([s])=> one(s));
    if(o) return o[1] === 'window' ? 'window:' + (one('.modal-overlay:not([hidden]) > *').closest('.modal-overlay').id || '') : o[1];
    return G(()=> matchState && !matchState.over && currentTab === 'play') ? 'fight' : G(()=> currentTab === 'play' ? 'play:' + playSubTab : currentTab) || 'loading'; };
  const fight = ()=> G(()=>{ const m = matchState; if(!m) return null; const me = m.players[1], foe = m.players[2], E = m.engine;
    const unit = c=>({name: DEF(c.defId).name, slot: c.slot, atk: c.atk | 0, hp: c.hp | 0, wait: c.wait | 0}), row = p=> ['left', 'center', 'right'].flatMap(s=> p.row[s] || []).filter(c=> c.hp > 0).map(unit);
    return {round: m.round, over: !!m.over, winner: m.winner, busy: !!(m.resolving || m._committing || m.awaitingPass), mode: m.mode, stage: m.tutorialStage, node: m.conquestNode && [m.conquestNode.mapId, m.conquestNode.nodeId, m.conquestNode.name].join(':'), sel: m.selectedUid,
      me: {hp: me.hq.hp, max: me.hq.maxHp, sh: me.hq.shield | 0, lumber: me.lumber | 0, played: !!me.playedThisTurn, pitched: !!me.discardUsedThisTurn, deck: me.deck.length}, foe: {hp: foe.hq.hp, max: foe.hq.maxHp, sh: foe.hq.shield | 0, deck: foe.deck.length}, mine: row(me), foes: row(foe),
      hand: me.hand.map(h=>{ const d = DEF(h.defId); return {uid: String(h.uid), id: h.defId, name: d.name, atk: d.attack | 0, hp: d.health | 0, wait: d.wait | 0, cost: d.cost | 0, type: d.cardType || (d.field ? 'field' : 'unit'), can: !!E.canPlay(me, h.defId, h.uid), slots: E.legalSlots(me, h.defId)}; }),
      leader: m.leaderDefId && m.leaderUid == null && E.canPlay(me, m.leaderDefId, null) ? {atk: DEF(m.leaderDefId).attack | 0, hp: DEF(m.leaderDefId).health | 0, wait: DEF(m.leaderDefId).wait | 0, slots: E.legalSlots(me, m.leaderDefId)} : null, leaderIs: m.leaderDefId || null}; });
  const save = ()=> G(()=>{ const p = loadConquestProgress(), nf = homeNextFight(), en = typeof currentEnergy === 'function' ? currentEnergy() : null;
    return {tut: loadTutorialDone() ? 2 : loadTutorialStage() - 1, passed: mapsPassed() + 1, won: p.completed.length, next: nf && {map: nf.map.id, no: mainConquestMaps().indexOf(nf.map), name: nf.map.name, node: nf.node.key, title: nf.node.name, kind: nf.node.kind || 'skirmish', cost: fightEnergyCost(nf.map.id, nf.node)},
      energy: en, gold: myCurrencies.gold | 0, deck: JSON.stringify(myDeckCounts), deckN: deckTotal(myDeckCounts), cards: Object.keys(myCardCopies || {}).length, open: ['deck', 'codex', 'shop', 'nest', 'arena', 'quests', 'forge'].filter(t=> tabOpen(t))}; });
  // the drag events the game itself got for the last card held (listening only): none at all = the game never took it as a drag
  let drops = []; ['dragstart', 'drop', 'dragend'].forEach(t=> window.addEventListener(t, e=>{ if(t === 'dragstart') drops = []; const k = t + (t === 'drop' ? ' on ' + (e.target && e.target.nodeType === 1 ? key(e.target.closest('[data-slot], [id]') || e.target) : '?') : ''), i = drops.push(k) - 1; if(t === 'drop') queueMicrotask(()=>{ drops[i] += e.defaultPrevented ? ' (taken)' : ' (refused)'; }); }, true));
  window.__pt = {drops: ()=>{ const d = drops.join(', ') || 'no drag'; drops = []; return d; }, now, shown, one, txt, key,
    // at: where a control is now (a tip moves, a row re-renders)
    at: k=>{ const e = one('[data-pti="' + k.i + '"]') || all(SEL).find(e=> shown(e) && key(e) === k.key), r = e && shown(e); return r && {x: (Math.max(r.left, 0) + Math.min(r.right, innerWidth)) / 2, y: (Math.max(r.top, 0) + Math.min(r.bottom, innerHeight)) / 2}; },
    owner: (x, y)=>{ const o = owner(x, y); return o ? key(o) : null; },
    read(){ const W = innerWidth, H = innerHeight, cs = []; all('[data-pti]').forEach(e=> delete e.dataset.pti);
      all(SEL).forEach((e, i)=>{ const r = shown(e); if(!r || e.closest('[aria-hidden=true]')) return; const x = (Math.max(r.left, 0) + Math.min(r.right, W)) / 2, y = (Math.max(r.top, 0) + Math.min(r.bottom, H)) / 2, off = r.bottom < 8 || r.top > H - 8 || r.right < 4 || r.left > W - 4;
        const o = off ? null : owner(x, y); if(!off && o !== e && !(o && e.contains(o))) return; e.dataset.pti = i;
        cs.push({i, key: key(e), label: txt(e).slice(0, 80), x, y, w: Math.round(r.width), h: Math.round(r.height), off: off ? (r.top > H - 8 ? 1 : -1) : 0, prom: prom(e, r), tag: e.tagName, dis: !!e.disabled || e.getAttribute('aria-disabled') === 'true', cls: String(e.className).slice(0, 60)}); });
      const tip = G(()=> coachOpen && coachOpen.tip), ok = one('.coach-tip .coach-ok');
      return {t: now(), screen: screen(), cs, pop: !!one('#cardPop'), lies: G(()=> NAV3_TABS.filter(t=> t.open && !nav3Locked(t) && one('#nav3Tabs [data-n3="' + t.k + '"].is-locked')).map(t=> t.k)) || [], f: fight(), s: save(), tip: tip ? {id: tip.id, action: !!tip.action, ok: !!ok, lock: !!(tip.block || (tip.action && (tip.gate || G(()=> !!tutorialLock))))} : null,
        dlg: all(DIALOGS).filter(shown).map(e=>({id: (e.classList.contains('coach-tip') ? 'tip' : e.classList.contains('toast') ? 'toast' : e.id || String(e.className).split(' ')[0]), timed: e.classList.contains('is-timed') || e.classList.contains('toast'), text: (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 400)})).filter(d=> d.text)}; },
    // changes when anything a player would call "it did something" happened
    sig(){ const f = fight(); return JSON.stringify([screen(), !!one('#cardPop'), G(()=> [currentTab, playSubTab, codexSubTab, conquestSelectedMap, conquestSelectedNodeKey]), f && [f.round, f.over, f.busy, f.sel, f.me, f.foe, f.mine.length, f.foes.length, f.hand.length], all(DIALOGS).filter(shown).map(e=> (e.innerText || '').slice(0, 60)),
      all(SEL).filter(shown).map(e=> key(e) + (e.className || '')).join().length, Math.round(scrollY / 20), G(()=> myCurrencies.gold), G(()=> JSON.stringify(myDeckCounts)), document.querySelectorAll('.po2-card').length]); },
    // text on screen that is still English: the pack has it in another wording, or it is plain English prose with no key at all
    foreign(lang){ const P = (window.BW_LANG_PACKS || {})[lang] || {}, out = new Set(), tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
      while((n = tw.nextNode())){ const s = n.nodeValue.replace(/\s+/g, ' ').trim(), e = n.parentElement; if(s.length < 3 || !/[A-Za-z]{3}/.test(s) || !e || e.closest('script, style, [data-ptname], select') || !shown(e)) continue;
        if(P[s] && P[s] !== s) out.add(s); else if(/^zh/.test(lang) ? /[A-Za-z]{3,}/.test(s) && !/[\u4e00-\u9fff]/.test(s) : / (the|of|your|and|you|to|with|for|is|an?) /i.test(' ' + s + ' ') && !Object.values(P).includes(s)) out.add((e.closest('[translate="no"]') ? '(marked translate=no) ' : '') + s.slice(0, 120)); }
      return [...out]; },
    en(lang){ const P = (window.BW_LANG_PACKS || {})[lang] || {}, r = {}; Object.keys(P).forEach(k=>{ if(k.length < 40 && !(P[k] in r)) r[P[k]] = k; }); return r; }};
};
