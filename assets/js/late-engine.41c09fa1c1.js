function makeSimEngine(CARD_DEFS, rnd, opts){
  if(SKILL_PARAMS_LIB && CARD_DEFS) SKILL_PARAMS_LIB.expandDefsInPlace(CARD_DEFS);
  rnd = rnd || Math.random;
  opts = opts || {};
  const recordEvents = !!opts.recordEvents;
  const SKNEW1 = {hibernateRounds: 2, hibernateGain: 1, blastEvery: 2, dartN: {dart: 2, poisonDart: 3, iceDart: 2, fireDart: 5, serratedDart: 3}};
  const PERMAFROST_ROUNDS = 1, PERMAFROST_REST = 2;
  function eng38Pick(list){ return !list || !list.length ? null : list.length === 1 ? list[0] : list[Math.floor(rnd() * list.length)]; }
  function eng38Best(list, cmp){ if(!list || !list.length) return null; let top = [list[0]];
    for(let i = 1; i < list.length; i++){ const c = cmp(list[i], top[0]); if(c < 0) top = [list[i]]; else if(c === 0) top.push(list[i]); }
    return eng38Pick(top); }
  function eng38TopN(list, cmp, n, setOnly){ if(!list || !list.length) return []; let s = list.slice().sort(cmp); const m = Math.min(n, s.length);
    let tie = false; for(let i = setOnly ? m - 1 : 0; i < m && i + 1 < s.length; i++) if(cmp(s[i], s[i + 1]) === 0){ tie = true; break; }
    if(tie) s = shuffle(list, rnd).sort(cmp);
    return s.slice(0, n); }
  const battleMode = opts.battleMode || 'gravity';
  const slotMode = battleMode==='open' || battleMode==='gladiator';
  const aiAim = opts.aiAim != null ? !!opts.aiAim : recordEvents;
  let aiLevel = opts.aiLevel != null ? aiLevelOf(opts.aiLevel) : 1;
  const aiSmart = ()=> aiAim && aiLevel >= 1, aiSmartest = ()=> aiAim && aiLevel >= 2, aiSim = ()=> aiAim && aiLevel === AI_LEVEL_SIM;
  const isGladiator = battleMode==='gladiator';
  const RESERVE_ROWS = slotMode ? Math.max(0, Math.min(2, Math.round(Number(opts.reserveRows)||0))) : 0;
  const RESERVE_ACTS = RESERVE_ROWS > 0 && !!opts.reserveActs;
  const SLOT_COLS = slotMode && Array.isArray(opts.slotCols) && opts.slotCols.length ? new Set(opts.slotCols.map(Number)) : null;
  const inSlotCols = sl=> !SLOT_COLS || SLOT_COLS.has(sl);
  const GAP = Object.freeze({hp:0, uid:null, gap:true});
  let suddenDeath = false;
  const suddenDeathCastles = opts.suddenDeathCastles !== false;
  let suddenDeathStage = 0;
  function setSuddenDeath(on, stage){ suddenDeath = !!on; suddenDeathStage = on ? (stage || 1) : 0; }
  let passUpkeepIds = null, passAttackerIds = null, currentAttacker = null;
  let currentCritOn = false;
  let curInitiative = 2;
  function coinFirst(players){ return curInitiative === 1 ? [players[1], players[2]] : [players[2], players[1]]; }
  function coinIds(){ return curInitiative === 1 ? [1, 2] : [2, 1]; }
  let passOnlyUid = null;
  function inUpkeep(pl){ return !passUpkeepIds || passUpkeepIds.includes(pl.id); }
  function isSuddenDeath(){ return suddenDeath; }
  function allBoardCards(pl){ return [...pl.row.left, ...pl.row.center, ...pl.row.right]; }
  function hugeTailOf(c){ return slotMode && c && c.hugeDir && Number.isInteger(c.slot) ? c.slot + c.hugeDir : null; }
  function unitSlots(c){ const t = hugeTailOf(c); return t == null ? [c.slot] : [c.slot, t]; }
  const hugeRoom = (pl, s, occ)=> !occ.has(s) && inSlotCols(s) && !eqRubbleBlocks(pl, s);
  function syncSlots(pl){
    if(!slotMode) return;
    const used = new Set(allBoardCards(pl).map(hugeTailOf).filter(t=> t != null));
    const fixC = used.has(0) ? pl.row.center.splice(0) : [];
    pl.row.center.forEach(c=>{ c.slot = 0; used.add(0); });
    [['left',-1],['right',1]].forEach(([side,sign], si)=>{
      const keep = [], fix = si ? [] : fixC.map(c=>{ c.slot = null; return c; });
      pl.row[side].forEach(c=>{
        if(Number.isInteger(c.slot) && Math.sign(c.slot)===sign && !used.has(c.slot)){ used.add(c.slot); keep.push(c); }
        else fix.push(c);
      });
      let edge = keep.reduce((m,c)=> Math.max(m, Math.abs(c.slot)), 0);
      fix.forEach(c=>{ edge += 1; while(used.has(sign*edge)) edge += 1; c.slot = sign*edge; used.add(c.slot); keep.push(c); });
      keep.sort((a,b)=> Math.abs(a.slot)-Math.abs(b.slot));
      pl.row[side] = keep;
    });
  }
  function convergeBoard(players, sideOf, srcPid, srcCard, which, events){
    const pids = which === 'both' ? [srcPid, otherId(srcPid)] : which === 'ally' ? [srcPid] : [otherId(srcPid)];
    pids.forEach(pid=>{
      const pl = players[pid]; if(!pl) return;
      const live = allBoardCards(pl).filter(c=> c.hp>0);
      if(live.length < 2 && !(live.length === 1 && slotMode && live[0].slot !== 0)) return;
      if(live.filter(c=> anchorHeld(c, sideOf(pid), 'pull', events)).length || live.some(c=> c.pinned)) return;
      if(!slotMode){ return; }
      syncSlots(pl);
      const order = live.slice().sort((a, b)=> a.slot - b.slot), n = order.length;
      let best = null, bestCost = Infinity;
      for(let start = -(n-1); start <= 0; start++){ const cost = order.reduce((t, c, i)=> t + Math.abs(c.slot - (start + i)), 0); if(cost < bestCost){ bestCost = cost; best = start; } }
      if(!bestCost) return;
      const moves = order.map((c, i)=> ({uid:c.uid, from:c.slot, to:best + i})).filter(mv=> mv.from !== mv.to);
      order.forEach((c, i)=>{ c.slot = best + i; });
      const dead = allBoardCards(pl).filter(c=> c.hp<=0);
      pl.row.center = order.filter(c=> c.slot===0);
      pl.row.left = order.filter(c=> c.slot<0).sort((a, b)=> Math.abs(a.slot)-Math.abs(b.slot));
      pl.row.right = order.filter(c=> c.slot>0).sort((a, b)=> a.slot-b.slot);
      dead.forEach(c=>{ (c.slot===0 ? pl.row.center : c.slot<0 ? pl.row.left : pl.row.right).push(c); });
      if(recordEvents && events) events.push({type:'converge', side:sideOf(srcPid), defId:srcCard.defId, uid:srcCard.uid, targetSide:sideOf(pid), moves});
    });
  }
  function occupiedSlots(pl){ syncSlots(pl); const set = new Set(); allBoardCards(pl).forEach(c=>{ if(c.hp>0) unitSlots(c).forEach(sl=> set.add(sl)); }); return set; }
  function legalSlots(pl, defId){
    if(!slotMode) return [];
    const occ = occupiedSlots(pl);
    if(defId && ((CARD_DEFS[defId] || {}).effects || {}).huge) return legalSlots(pl).filter(sl=> hugeRoom(pl, sl - 1, occ) || hugeRoom(pl, sl + 1, occ));
    const own = new Set(); allBoardCards(pl).forEach(c=>{ if(c.hp>0 && !c.cageOf) unitSlots(c).forEach(sl=> own.add(sl)); });
    if(own.size===0){ const free = sl=> !occ.has(sl) && !eqRubbleBlocks(pl, sl) && inSlotCols(sl);
      const c0 = (occ.has(0) ? [-1, 1].filter(n=> !occ.has(n)) : [0]).filter(sl=> !eqRubbleBlocks(pl, sl) && inSlotCols(sl));
      for(let d = 1; !c0.length && d <= 6; d++) [-d, d].forEach(sl=>{ if(free(sl)) c0.push(sl); });
      return c0; }
    const out = new Set();
    own.forEach(sl=>{ [sl-1, sl+1].forEach(n=>{ if(!occ.has(n)) out.add(n); }); });
    if(!occ.has(0)) out.add(0);
    return [...out].filter(sl=> !eqRubbleBlocks(pl, sl) && inSlotCols(sl)).sort((a,b)=>a-b);
  }
  function resolvePlacementSlot(pl, side, defId){
    const legal = legalSlots(pl, defId);
    if(!legal.length) return null;
    if(typeof side==='number') return legal.includes(side) ? side : null;
    const want = side==='left' ? -1 : (side==='right' ? 1 : 0);
    const byDist = (a,b)=> Math.abs(a)-Math.abs(b) || (a-b);
    const same = legal.filter(sl=> want===0 || sl===0 || Math.sign(sl)===want).sort(byDist);
    return (same.length ? same : legal.slice().sort(byDist))[0];
  }
  function frontCardAt(pl, slot){ return allBoardCards(pl).find(c=> c.hp > 0 && (c.slot === slot || hugeTailOf(c) === slot)) || null; }
  function legalReserveSlots(pl, r){
    if(!pl || !pl.reserve || !(r >= 1 && r <= pl.reserve.length)) return [];
    const ahead = r === 1 ? new Set(allBoardCards(pl).filter(c=> c.hp > 0 && Number.isInteger(c.slot)).map(c=> c.slot)) : new Set(Object.keys(pl.reserve[r-2]).map(Number));
    return [...ahead].filter(sl=> !pl.reserve[r-1][sl] && inSlotCols(sl)).sort((a,b)=> a-b);
  }
  function ownedCells(pl, mine, homeRow, otherHomes, defId){
    if(!slotMode || !pl) return [];
    const nRows = 1 + (pl.reserve ? pl.reserve.length : 0), occ0 = occupiedSlots(pl);
    const others = new Set(homeRow == null ? (otherHomes || []) : (otherHomes || Array.from({length: nRows}, (_, r)=> r)).filter(r=> r !== homeRow));
    const free = (r, sl)=> inSlotCols(sl) && (r === 0 ? !occ0.has(sl) && !eqRubbleBlocks(pl, sl) : !!pl.reserve[r-1] && !pl.reserve[r-1][sl]);
    const out = new Map(), add = (r, sl)=>{ if(r >= 0 && r < nRows && Number.isInteger(sl) && free(r, sl) && !(sl === 0 && others.has(r))) out.set(r + ':' + sl, {row: r, slot: sl}); };
    const units = r=> r === 0 ? allBoardCards(pl).filter(c=> c.hp > 0 && Number.isInteger(c.slot) && !c.cageOf)
      : Object.keys(pl.reserve[r-1] || {}).map(k=> pl.reserve[r-1][k]).filter(c=> c && c.hp > 0 && Number.isInteger(c.slot));
    let own = 0;
    for(let r = 0; r < nRows; r++) units(r).forEach(c=>{ if(!mine(c, r)) return; own++; (r ? [c.slot] : unitSlots(c)).forEach(sl=>{ add(r, sl - 1); add(r, sl + 1); add(r - 1, sl); add(r + 1, sl); }); });
    if(homeRow != null){ add(homeRow, 0);
      if(!own && !free(homeRow, 0)){ add(homeRow, -1); add(homeRow, 1); } }
    const huge = defId && ((CARD_DEFS[defId] || {}).effects || {}).huge;
    return [...out.values()].filter(x=> !huge || x.row || hugeRoom(pl, x.slot - 1, occ0) || hugeRoom(pl, x.slot + 1, occ0)).sort((a, b)=> a.row - b.row || a.slot - b.slot);
  }
  function freeCellOk(pl, r, sl){
    if(!slotMode || !Number.isInteger(sl) || !inSlotCols(sl)) return false;
    if(!r) return !occupiedSlots(pl).has(sl) && !eqRubbleBlocks(pl, sl);
    return !!(pl.reserve && pl.reserve[r-1] && !pl.reserve[r-1][sl]);
  }
  function fillReserve(pl, r, slot, defId){
    if(!pl || !pl.reserve || !pl.reserve[r-1] || pl.reserve[r-1][slot]) return null;
    const c = makeBoardCard(defId); c.slot = slot; pl.reserve[r-1][slot] = c; return c;
  }
  function rowArrivals(players, sideOf, stats, events){
    let any = false;
    [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl || !pl.reserve) return;
      reserveUnitsOf(pl).forEach(c=>{ if(!c || c._rowArrived || !(c.hp > 0) || c.cageOf) return; c._rowArrived = true; any = true;
        applyOnSpawnEffects(players, sideOf, pid, c, stats, events); fireSpawnFamilyTriggers(players, sideOf, pid, c, stats, events, 'played'); }); });
    if(any && [1,2].some(pid=> players[pid] && rowsUnitsOf(players[pid]).some(c=> c && !c.gap && c.hp <= 0))) removeDeadCards(players, sideOf, {}, stats || {}, events);
  }
  function advanceReserves(players, sideOf, stats, events){
    [1,2].forEach(pid=>{
      const pl = players[pid]; if(!pl || !pl.reserve) return;
      for(let r = 0; r < pl.reserve.length; r++){
        Object.keys(pl.reserve[r]).map(Number).sort((a,b)=> Math.abs(a)-Math.abs(b)).forEach(sl=>{
          const c = pl.reserve[r][sl]; if(!c) return;
          if(c.holdRow) return;
          if(r === 0){
            if(frontCardAt(pl, sl)) return;
            delete pl.reserve[0][sl];
            putInSlot(pl, c, sl);
            if(recordEvents && events) events.push({type:'advance', side:sideOf(pid), uid:c.uid, defId:c.defId, slot:sl, from:1, to:0});
            if(!c._rowArrived){ applyOnSpawnEffects(players, sideOf, pid, c, stats, events); fireSpawnFamilyTriggers(players, sideOf, pid, c, stats, events, 'played'); }
          } else {
            if(pl.reserve[r-1][sl]) return;
            delete pl.reserve[r][sl]; pl.reserve[r-1][sl] = c;
            if(recordEvents && events) events.push({type:'advance', side:sideOf(pid), uid:c.uid, defId:c.defId, slot:sl, from:r+1, to:r});
          }
        });
      }
    });
  }
  function reserveVolley(players, sideOf, pid, stats, events){
    const pl = players[pid], foe = players[otherId(pid)]; if(!pl || !pl.reserve || !foe) return 0;
    let shots = 0; const t0 = rowStrikeTally;
    for(let r = 0; r < pl.reserve.length; r++){
      Object.keys(pl.reserve[r]).map(Number).sort((a, b)=> Math.abs(a) - Math.abs(b) || a - b).forEach(sl=>{
        const c = pl.reserve[r][sl]; if(!c || !(c.hp > 0) || players[1].hq.hp <= 0 || players[2].hq.hp <= 0) return;
        const n0 = events ? events.length : 0, k0 = rowStrikeTally;
        resolveCombat(players, sideOf, stats, events, pid, {upkeepIds:[], onlyUid:c.uid});
        if(rowStrikeTally !== k0 || (events && events.slice(n0).some(x=> x.field === 'volleyHit' || x.field === 'volleyCastle' || (x.type === 'evaded' && x.volley)))){
          if(!shots && recordEvents && events) events.splice(n0, 0, {type:'fieldTick', field:'volley', side:sideOf(pid)}); shots++; }
      });
    }
    return rowStrikeTally - t0;
  }
  let rowStrikeTally = 0;
  function reserveUnitsOf(pl){ const out = []; if(pl && pl.reserve) pl.reserve.forEach(rw=> Object.keys(rw).map(Number).sort((a, b)=> a - b).forEach(sl=>{ const c = rw[sl]; if(c) out.push(c); })); return out; }
  function rowsUnitsOf(pl){ return pl ? allBoardCards(pl).concat(reserveUnitsOf(pl)) : []; }
  function reserveRowOf(pl, card){ if(!pl || !pl.reserve || !card) return 0; for(let r = 0; r < pl.reserve.length; r++) if(pl.reserve[r][card.slot] === card) return r + 1; return 0; }
  function rowColsOf(pl, r){ if(!r) return combatColumnsOf(pl); const map = {}, rw = pl && pl.reserve && pl.reserve[r - 1];
    if(rw) Object.keys(rw).forEach(sl=>{ const c = rw[sl]; if(c) map[Number(sl)] = {kind:'card', card:c, dir:0, reserveRow:r}; }); return map; }
  const ROW_SWING_SHARE = 0.5;
  const INSPIRE_TOKEN_ATK = 1;
  let inspMover = null, inspArea = false;
  function inspMark(c){ if(!c || !((c.inspired||0) > 0 || (c.inspTokens||0) > 0)) return;
    const s = c._inspSpend || (c._inspSpend = {tok: 0, atk: 0}); s.tok += c.inspTokens||0; s.atk += c.inspired||0; c.inspTokens = 0; c.inspired = 0; }
  function inspSpendPass(players, sideOf, events){
    [1, 2].forEach(pid=>{ const pl = players[pid]; if(pl) rowsUnitsOf(pl).forEach(c=>{ const s = c && c._inspSpend; if(!s) return; c._inspSpend = null;
      if(recordEvents && events) events.push({type:'statusFx', kind:'inspiredSpent', side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetUid:c.uid, targetDefId:c.defId, amount:s.atk, tokens:s.tok, left: c.inspTokens || undefined}); }); });
  }
  function rowShareOf(n){ return n > 0 ? n * ROW_SWING_SHARE : n; }
  function rowFreeSlotNear(pl, r, s0, selfOk){ const rw = pl && pl.reserve && pl.reserve[r - 1]; if(!rw) return null; s0 = Number.isInteger(s0) ? s0 : 0;
    const free = sl=> !rw[sl];
    if(selfOk && free(s0)) return s0;
    for(let d = 1; d < 16; d++){ const a = free(s0 - d), b = free(s0 + d); if(a && b) return rnd() < .5 ? s0 - d : s0 + d; if(a) return s0 - d; if(b) return s0 + d; }
    return null; }
  function rowPut(pl, r, sl, nc, src){ const rw = pl.reserve[r - 1]; nc.slot = sl; rw[sl] = nc; if(src && src.holdRow){ nc.holdRow = true; if(src.allyOf){ nc.allyOf = src.allyOf; nc.allyRow = src.allyRow; } } nc._rowArrived = true; return nc; }
  function upkeepUnitsOf(pl){ return RESERVE_ACTS ? rowsUnitsOf(pl) : allBoardCards(pl); }
  function rowSwingTarget(foe, sl, viewer){ const rt = rowTargetAt(foe, sl, viewer); return rt ? {kind:'card', card:rt.card, col:sl, reserveRow: rt.row || undefined} : {kind:'hq'}; }
  function rowTargetAt(foe, sl, viewer){
    if(!foe) return null;
    const hittable = c=> !!(c && !c.gap && c.hp > 0 && !c.cageOf && !isInvisible(c, viewer));
    const f = allBoardCards(foe).find(c=> unitSlots(c).includes(sl) && hittable(c)); if(f) return {card:f, row:0};
    for(let r = 0; r < (foe.reserve || []).length; r++){ const c = foe.reserve[r][sl]; if(hittable(c)) return {card:c, row:r + 1}; }
    return null;
  }
  function sweepDeadReserves(players, sideOf, killCredit, stats, events, kills){
    [players[1], players[2]].forEach(pl=>{ if(!pl || !pl.reserve) return;
      pl.reserve.forEach(rw=> Object.keys(rw).forEach(sl=>{ const card = rw[sl]; if(!card || card.hp > 0) return;
        delete rw[sl];
        const mySide = sideOf(pl.id);
        ensureStat(stats, mySide, card.defId).deaths += 1;
        let credit = killCredit[card.uid] || killerCreditOf(players, sideOf, pl, card);
        if(recordEvents && events) events.push({type:'death', side:mySide, defId:card.defId, uid:card.uid, reserve:true});
        if(credit) credit.forEach(key=>{ if(kills) kills.add(key); const parts = key.split('|'); ensureStat(stats, parts[0], parts[1]).kills += 1; });
        delete killCredit[card.uid];
        if(!card.token && !card.bloomCopy && !card.fossil && pl.graveyard) pl.graveyard.push(card.rememberSpent ? {defId:card.defId, rememberSpent:true} : {defId:card.defId});
        if(card.evoStack && pl.graveyard) evoStackToZone(pl, card, pl.graveyard);
      })); });
  }
  function putInSlot(pl, card, slot){
    if(slotMode && effectsOf(card).huge){ const occ = occupiedSlots(pl), out = Math.sign(slot) || 1; card.hugeDir = [out, -out].find(d=> hugeRoom(pl, slot + d, occ)) || 0; }
    card.slot = slot;
    const side = slot===0 ? 'center' : (slot<0 ? 'left' : 'right');
    pl.row[side].push(card);
    syncSlots(pl);
    return side;
  }
  function gladiatorLeaderOf(pl){
    if(!isGladiator || pl.gladiatorLeaderUid==null) return null;
    return allBoardCards(pl).find(c=>c.uid===pl.gladiatorLeaderUid) || null;
  }
  function syncGladiatorHq(pl){
    if(!isGladiator || pl.gladiatorLeaderUid==null) return;
    const ld = gladiatorLeaderOf(pl);
    if(ld) pl.hq.maxHp = ld.maxHp;
    pl.hq.hp = ld ? Math.max(0, ld.hp) : 0;
  }
  function placeGladiatorLeader(players, sideOf, playerId, defId, stats, events){
    const pl = players[playerId];
    if(!isGladiator || !CARD_DEFS[defId]) return null;
    const c = makeBoardCard(defId);
    c.hp *= 10; c.maxHp *= 10; c.atk *= 2; c.baseAtk *= 2;
    c.pinned = true; c.gladiatorLeader = true;
    pl.row.center = [];
    putInSlot(pl, c, 0);
    pl.gladiatorLeaderUid = c.uid;
    syncGladiatorHq(pl);
    ensureStat(stats, sideOf(playerId), defId).played++;
    if(recordEvents && events) events.push({type:'play', side:sideOf(playerId), defId, uid:c.uid, boardSide:'center', slot:0, leader:true, gladiator:true});
    return c;
  }
  function costOfCard(defId){ return isGorgeDef(CARD_DEFS[defId]) ? 0   : (CARD_DEFS[defId].cost || 0); }
  function graceCostOfCard(defId){ return CARD_DEFS[defId].graceCost || 0; }
  function devilryCostOfCard(defId){ return CARD_DEFS[defId].devilryCost || 0; }
  function exileCostOfCard(defId){ return CARD_DEFS[defId].exileCost || null; }
  function newPlayer(id, cardCounts, character){
    const chEffects = (character && character.effects) || {};
    const hqHp = (character && (character.health!=null ? character.health : character.hp)) || HQ_MAX_HP;
    return {
      reserve: RESERVE_ROWS ? Array.from({length:RESERVE_ROWS}, ()=> ({})) : null,
      id, hq:{hp:hqHp, maxHp:hqHp}, acorns:0, gold:0  , grace:0, devilry:0, stone:0, metal:0, uranium:0, pearls:0  , lumber:(chEffects.startGold||0), elementalEnergy:0,
      deck:buildDeckIdsFrom(cardCounts, rnd), deckCounts: Object.assign({}, cardCounts || {})  , hand:[], row:{left:[], center:[], right:[]},
      graveyard:[], exile:[], echoes:0, castle:null,
      playedThisTurn:false, discardUsedThisTurn:false, prayerTokens:0  ,
      character: character || null,
      firstUnitAtkBonus: (chEffects.firstUnitAtkBonus||0), firstUnitBonusUsed:false,
      unitHpBonus: (chEffects.unitHpBonus||0), flyerAtkBonus: (chEffects.flyerAtkBonus||0), castleRegen: (chEffects.castleRegen||0),
      habitatBonus: c18HabitatCfg(chEffects.habitatBonus)  ,
      unitAtkBonus: (chEffects.unitAtkBonus||0)  ,
      leaderBoon: eng26LeaderBoonOf(chEffects.leaderBoon)  ,
      enemyWaitBonus: (chEffects.enemyWaitBonus||0), castleBolt: (chEffects.castleBolt||0), castleLumberEvery: (chEffects.castleLumberEvery||0), castleLumberAmount: Math.max(1, Math.round(Number(chEffects.castleLumberAmount)||1))  ,
      castleThorns: (chEffects.castleThorns||0), herbRefinery: eng24HerbCfg(chEffects.herbRefinery)  , castleSpawn: chEffects.castleSpawn || null,
      feed: eng23FeedCfg(chEffects.feed), aimedBolt: Math.max(0, Number(chEffects.aimedBolt)||0), aimedBoltUsed: false,
    };
  }
  function setCastle(pl, defId){ pl.castle = makeBoardCard(defId); return pl.castle; }
  let uidCounter = 1;
  function resumeAt(players, round, tiles){
    Object.keys(tiles || {}).forEach(k=>{ if(!TILE_KINDS[(tiles[k] || {}).kind]) return; const f = floors[k] = Object.assign({}, tiles[k]), sl = Number(k.split(':s')[1]), cols = f.field ? (f20Cols[f.field] || (f20Cols[f.field] = [])) : null;
      if(cols && !cols.includes(sl)) cols.push(sl); });
    (JSON.stringify(players || {}).match(/"uid":\d+/g) || []).forEach(x=>{ uidCounter = Math.max(uidCounter, Number(x.slice(6)) + 1); });
    if(!(round > 1)) return;
    turnNo = Math.max(turnNo, round - 1); curPlayers = players;
    if(dayNight && !phaseFixed && !phaseOff) phase = phaseAt(round - 1, players);
  }
  const MAX_HAND = 5;
  function draw(player, n, side, stats, events){
    const opening = !player._openingDealt && !(player.drawnTotal > 0) && n > 0; if(n > 0) player._openingDealt = true;
    if(opening && player.openingExtra > 0) n += Math.round(Number(player.openingExtra)) || 0;
    for(let i=0;i<n;i++){
      if(player.deck.length===0) return;
      const defId = player.deck.pop();
      player.drawnTotal = (player.drawnTotal||0) + 1;
      if(!opening) player.drawnAfterOpening = (player.drawnAfterOpening||0) + 1;
      if(player.hand.length >= MAX_HAND){
        player.graveyard.push({defId});
        player.lumber += 1;
        if(recordEvents && events) events.push({type:'overdraw', side, defId, lumber:1});
        continue;
      }
      const hc = {uid:uidCounter++, defId}; player.hand.push(hc);
      ensureStat(stats, side, defId).drawn++;
      if(recordEvents && events) events.push({type:'draw', side, defId, uid:hc.uid});
    }
    if(opening) vanguardOpening(player, side, stats, events);
    if(opening) eng28Mulligan(player, side, stats, events);
  }
  function eng28Mulligan(pl, side, stats, events){
    if(!pl || !pl.hand) return;
    const isMul = id=> !!(CARD_DEFS[id] && CARD_DEFS[id].effects && CARD_DEFS[id].effects.mulligan);
    pl.hand.filter(h=> isMul(h.defId)).forEach(h=>{
      const i = pl.hand.indexOf(h); if(i < 0) return; pl.hand.splice(i, 1);
      const at = Math.floor(rnd() * (pl.deck.length + 1)); pl.deck.splice(at, 0, h.defId);
      const drew = pl.deck.pop(); const hc = {uid:uidCounter++, defId:drew}; pl.hand.push(hc); ensureStat(stats, side, drew).drawn++;
      if(recordEvents && events) events.push({type:'mulligan', side, defId:h.defId, drewDefId:drew, uid:hc.uid});
    });
  }
  function selfInflict(c){ const e = (CARD_DEFS[c.defId] || {}).effects || {}; if(e.drunk && !(c.tipsy>0)) c.tipsy = 1; if(e.purblind && !e.keenSense && !e.sonar && !(c.blind>0)) c.blind = 1; if(e.scatterbrained && !(c.confused>0)) c.confused = 1; }
  function isFrenzied(c){
    const d = c && CARD_DEFS[c.defId]; if(!d || !d.effects || !d.effects.frenzy) return false;
    return (c.poison>0 || c.bleed>0 || c.decay>0 || c.scar>0 || c.exposed>0 || c.exploit>0   || c.vulnerable>0 || c.feeble>0   || c.corrode>0 || c.frozen>0 || c.asleep>0 || c.paralyzed>0 ||
      c.blind>0 || c.tipsy>0 || c.confused>0 || c.shocked>0 || c.staggered>0 || !!c.stunned || c.bound>0 || c.tangled>0   || c.toxin>0 || c.webbed>0 || c.gpoison>0);
  }
  function applyArrivalPerks(pl, c){
    if(pl && c && rules.boon) boonMark(pl, c);
    const k = pl && pl.perks; if(!k || !c) return; const d = CARD_DEFS[c.defId] || {}, e = d.effects || {};
    if(k.floorPct > 0){ const f = 1 + k.floorPct; const a = Math.round((c.atk||0) * f), h = Math.round((c.hp||0) * f); c.baseAtk += a - c.atk; c.atk = a; c.maxHp += h - c.hp; c.hp = h; }
    if(k.briars && (c.atk|0) <= 3 && (c.atk|0) > 0){ c.atk += k.briars; c.baseAtk += k.briars; }
    if(k.oldGrowth && (d.wait|0) >= 2){ c.atk += 1; c.baseAtk += 1; c.hp += 2; c.maxHp += 2; }
    if(k.hedgeWall && e.guardian){ c.hp += 2*k.hedgeWall; c.maxHp += 2*k.hedgeWall; }
    if(k.lightFeet && e.quick){ k.lightFeet = false; c.wait = 0; }
    if(k.barkSkin){ k.barkSkin = false; deriveDef(c, {armor: (Number(e.armor)||0) + 1}); }
  }
  function boonId(){ return rules.boon && SELFISH_BOONS[rules.boon] ? rules.boon : null; }
  function boonPid(){ return rules.boonSide === 'A' ? 1 : 2; }
  function boonStateOf(pl){ const id = boonId(); if(!id || !pl || pl.id !== boonPid()) return null;
    if(!pl._boonState) pl._boonState = selfishBoonCount(CARD_DEFS, pl.deckCounts || {}, id); return pl._boonState; }
  function boonMark(pl, c){ const st = boonStateOf(pl); if(!st || !st.on || !c) return false; const b = SELFISH_BOONS[st.id], d = CARD_DEFS[c.defId];
    if(!selfishBoonWho(d, b)) return false; c.boon = st.id;
    const g = Object.assign({}, b.grant || {}); (b.double || []).forEach(k=>{ const v = d.effects && d.effects[k]; if(typeof v === 'number' && v > 0) g[k] = v * 2; });
    if(Object.keys(g).length) deriveDef(c, g); return true; }
  const boonFired = new Set();
  function boonFire(card, what, evs){ const id = boonId(); evs = evs || shieldEvents; if(!id || !recordEvents || !evs || !card) return;
    const key = turnNo + ':' + card.uid + ':' + what; if(boonFired.has(key)) return; boonFired.add(key);
    const pid = boonPid(); evs.push({type:'boonFire', boon:id, what, side: pid === 1 ? 'A' : 'B', uid:card.uid, defId:card.defId}); }
  function boonSwingFactor(att){ if(!att || att.boon !== 'blindFury') return 1;
    const blind = (Number(att.blind) || 0) > 0 || sightMiss(att, ownerPidOfCard(att)) > 0; if(!blind) return 1; boonFire(att, 'blind'); return 2; }
  function boonHitNote(att){ const b = att && att.boon; if(!b) return;
    if(b === 'hiveChorus' && swarmBonus(att) > 0) boonFire(att, 'swarm');
    else if(b === 'wildRage' && isRaging(att) && att.maxHp > 0 && att.hp / att.maxHp >= 0.5) boonFire(att, 'rage');
    else if(b === 'risingTide' && tideRising()) boonFire(att, 'quick');
    else if(b === 'skyAmbush') boonFire(att, 'quick'); }
  function perksOfSide(side){ const pl = curPlayers && curPlayers[side==='A' ? 1 : 2]; return (pl && pl.perks) || null; }
  function makeBoardCard(defId){
    const def = CARD_DEFS[defId];
    thrNote(def);
    const board = {uid:uidCounter++, defId, hp:def.health, maxHp:def.health, atk:def.attack, baseAtk:def.attack, wait:def.wait, fuse: Number(def.effects && def.effects.dynamite) || 0, poison:0, decay:0, bleed:0, exposed:0, exploit:0, vulnerable:0, feeble:0  , scar:0, firedOnce:{},
      ffCounters: Math.max(0, Number(def.effects && def.effects.fastForward) || 0),
      reloadRemaining:0, _reloadJustSet:false, stunned:false, _stunnedJustSet:false, shellArmor:0, shellSkip:false, shellNext:0, tempHp:0, shellUntil:null, inspired:0, inspTokens:0  , _frenziedThisRound:false,
      critUsed:0, rallyBonus:0, tempHpR:0, baseHp:def.health,
      frozen:0, _frozenJustSet:false,
      asleep:0, _asleepJustSet:false,
      paralyzed:0, _paralyzedJustSet:false,
      brittle:0, _brittleJustSet:false,
      smoke:0, _smokeJustSet:false,
      blind:0, _blindJustSet:false,
      tipsy:0, _tipsyJustSet:false,
      confused:0, _confusedJustSet:false,
      shocked:0, _shockedJustSet:false,
      corrode:0, _corrodeJustSet:false,
      staggered:0, _staggeredJustSet:false,
      ambushUsed:false};
    if(def.terrainNative && terrain){ const ta = Number(terrain.atk)||0, th = Number(terrain.hp)||0; board.atk += ta; board.baseAtk += ta; board.hp += th; board.maxHp += th; board.terrain = true; }
    if(def.effects && def.effects.explode){ board.explodeRemaining = def.effects.explode.time; board.explodeFired = false; }
    if(def.effects && def.effects.chained){ board.chained = true; board.chains = chainsOfCond(def.effects.chained); }
    if(chargeOf(def) && !(board.wait > 0)) board.chargeLeft = chargeOf(def).n;
    board.bound = 0; board._boundJustSet = false; board.boundDmg = 0; board.tangled = 0; board._tangledJustSet = false;   board.toxin = 0; board.gpoison = 0;
    if(def.effects && def.effects.nursingBerries) board.sk2Berries = numN(def.effects.nursingBerries, N1.berries);
    if(def.effects && def.effects.invincible) board.invincible = w2N(def, 'invincible');
    if(def.effects && def.effects.invisible) board.invisible = w2N(def, 'invisible');
    if(def.effects && def.effects.hibernate) board.hibernateLeft = SKNEW1.hibernateRounds;
    selfInflict(board);
    return board;
  }
  function chainsOfCond(cond){ return !cond ? 0 : cond.breakOn === 'enemySpawn' ? 1 : Math.max(1, Math.floor(Number(cond.amount) || 1)); }
  function chainArmorOf(c){ if(!c || !c.chained) return 0; if(c.chains != null) return Math.max(0, c.chains); const d = CARD_DEFS[c.defId]; return chainsOfCond(d && d.effects && d.effects.chained); }
  function maybeBreakChain(players, sideOf, ownerId, card, stats, events, context){
    if(!card.chained) return;
    const def = CARD_DEFS[card.defId];
    const cond = def.effects && def.effects.chained;
    if(!cond) { card.chained = false; card.chains = 0; return; }
    let breaks = false;
    if(cond.breakOn==='damage' && context.kind==='damage'){ card.chainDmg = (card.chainDmg||0) + Math.max(0, Number(context.amount)||0); breaks = card.chainDmg >= (Number(cond.amount)||1);
      if(!breaks) card.chains = Math.max(1, chainsOfCond(cond) - Math.floor(card.chainDmg + DMG_EPS)); }
    else if(cond.breakOn==='enemySpawn' && context.kind==='enemySpawn') breaks = true;
    if(!breaks) return;
    card.chained = false; card.chains = 0;
    if(recordEvents && events) events.push({type:'chainBreak', side:sideOf(ownerId), defId:card.defId, uid:card.uid, cause:context.kind});
    runCustomTriggers(players, sideOf, ownerId, card, def, 'onChainBreak', stats, events);
  }
  function resistFactor(defId, dmgType, attDef){
    const def = CARD_DEFS[defId];
    if(def && def.effects && def.effects.ghost && (dmgType === 'physical' || dmgType == null)) return 0;
    const immuneList = (def && def.effects && def.effects.immune) || [];
    if(immuneList.length && immuneList.some(r=> matchesResistKey(r, dmgType, attDef))) return 0;
    const resistList = [...((def && def.resist) || []), ...((def && def.effects && def.effects.resist) || []), ...((def && def.effects && def.effects.dry) ? ['heat'] : [])];
    if(!resistList.length) return 1;
    const hit = resistList.some(r=> matchesResistKey(r, dmgType, attDef));
    return hit ? 0.5 : 1;
  }
  function matchesResistKey(r, dmgType, attDef){
    if(dmgType && dmgType!=='physical' && r===dmgType) return true;
    if(attDef && typeof r === 'string' && /^[A-Z]/.test(r) && txIsA(attDef, r)) return true;
    if(attDef && attDef.effects && attDef.effects[r]) return true;
    return false;
  }
  function weaknessFactor(defId, dmgType, attDef){
    const def = CARD_DEFS[defId];
    let weaknessList = (def && def.effects && def.effects.weakness) || [];
    if(def && def.effects && def.effects.rabid) weaknessList = weaknessList.concat(['swimmer', 'water']);
    if(!weaknessList.length) return 1;
    const hit = weaknessList.some(r=> matchesResistKey(r, dmgType, attDef));
    return hit ? 2 : 1;
  }
  function attackerDamageFactor(attDef, card){
    const e = (attDef && attDef.effects) || {};
    let f = 1;
    if(e.feeble || (card && card.kind !== 'hq' && card.feeble > 0)) f *= 0.5;
    if((e.mighty || (card && card.emboldened > 0)) && !quietOn()) f *= 2;
    return f;
  }
  function defenderDamageFactor(defId, card){
    const def = CARD_DEFS[defId], e = (def && def.effects) || {};
    let f = 1;
    if(fragileNow(e, card)) f *= 2;
    if(e.sturdy || (card && card.hardened > 0)) f *= 0.5;
    return f;
  }
  const FIELDS = {
    frozen:   {name:'Frigid', icon:'❄️', text:'At the start of every round, one random unit on each side gets +1 Wait (more at higher levels). Units weak to cold also take 1 damage.'},
    heatwave: {name:'Scorching', icon:'🔥', text:'At the start of every Day round (every round where there is no day or night), two random units on each side take 1 fire damage (more units at higher levels, still 1 each). Heat-resistant units are spared; units weak to heat take double.'},
    rain:     {name:'Spring Rain', icon:'🌧️', text:'At the start of every round, every unit heals 2.'},
    fog:      {name:'Thick Fog', icon:'🌫️', text:'Every attack has a 1-in-3 chance to miss (Flying units see over it).'},
    moon:     {name:'Full Moon', icon:'🌕', text:'The moon is full while it is up: at night, Moonborn units get their whole bonus. It does not bring the night.'},
    dangersign: {name:'Danger Sign', icon:'⚠️', sign:true, text:'Every Leader on the board has +1 Attack and +2 Health. A side without one gets nothing.'},
    clawmarks:  {name:'Claw Marks', icon:'🐾', sign:true, text:'Every Leader on the board has +1 Attack and +2 Health. A side without one gets nothing.'},
    bellbuoy:   {name:'Bell Buoy', icon:'🔔', sign:true, text:'Every Leader on the board has +1 Attack and +2 Health. A side without one gets nothing.'},
  };
  let field = opts.field && FIELDS[opts.field] ? {id: opts.field, rounds: null} : null;
  const dayNight = opts.dayNight !== false;
  const rules = opts.rules || {};
  const FK = fieldKindEntries(rules.fieldKinds), FK_ON = {spawn: [], round: [], hit: [], aura: []}; FK.forEach(e=> FK_ON[e.on].push(e));
  const fkMatchMemo = new Map();
  function fkSideOk(e, pid){ return e.side === 'both' || (e.side === 'home') === (pid === (rules.fieldKindsHome === 'A' ? 1 : 2)); }
  function fkWhen(e){ if(!e.when) return true; const w = String(e.when), not = w[0] === '!', k = not ? w.slice(1) : w;
    const v = k === 'storm' ? !!rules.thunderstorm : bloomCond(k); return not ? !v : v; }
  function fkFits(e, c){ const k = e.ix + '|' + c.defId; let v = fkMatchMemo.get(k); if(v === undefined){ v = fieldKindMatch(CARD_DEFS[c.defId], e.match); fkMatchMemo.set(k, v); } return v; }
  function fkApplies(e, c, pid){ return !!(c && pid && !c.gap && c.kind !== 'hq' && !c.cageOf && !relictOf(c) && fkSideOk(e, pid) && fkFits(e, c) && fkWhen(e)); }
  function fkAuraN(c, pid, stat){ let n = 0; for(const e of FK_ON.aura) if(e[stat] && fkApplies(e, c, pid)) n += Number(e[stat]) || 0; return n; }
  function fkArmorOf(c){ return FK_ON.aura.length && c && c.kind !== 'hq' ? fkAuraN(c, pidOfLive(c), 'armor') : 0; }
  function fkHitAdj(att, tgt){ let n = 0;
    for(const e of FK_ON.hit){ const me = e.as === 'target' ? tgt : att; if(fkApplies(e, me, pidOfLive(me))) n += Number(e.dmg) || 0; }
    return n; }
  function fkStatus(c, st){ const n = Math.max(1, Math.round(Number((st || {}).wet) || 0)); return (st || {}).wet && tileStatus(c, 'wet', n) ? {wet: n} : {}; }
  function fkUnitAct(e, c, pid, sideOf, events, hook){ const o = {};
    if(e.dmg && hook === 'round'){ const hp0 = c.hp; damageCardFlat(c, Number(e.dmg) || 0, e.dmgType || 'physical'); o.dmg = Math.max(0, hp0 - c.hp); o.dmgType = e.dmgType || 'physical'; }
    if(e.heal){ const h = applyHeal(c, Number(e.heal) || 0, sideOf(pid), events); if(h > 0) o.heal = h; }
    if(e.atk){ const a = Number(e.atk) || 0; c.atk = Math.max(0, c.atk + a); c.baseAtk = Math.max(0, c.baseAtk + a); o.atk = a; }
    if(e.hp){ const h = Number(e.hp) || 0; c.maxHp = Math.max(1, c.maxHp + h); c.hp = h > 0 ? c.hp + h : Math.max(1, Math.min(c.hp, c.maxHp)); o.hp = h; }
    if(e.wait){ const w = Number(e.wait) || 0; c.wait = Math.max(0, (c.wait || 0) + w); o.wait = w; }
    if(e.grant && typeof e.grant === 'object'){ const own = effectsOf(c), g = {}; Object.keys(e.grant).forEach(k=>{ const v = e.grant[k]; g[k] = typeof v === 'number' && typeof own[k] === 'number' ? own[k] + v : v; });
      patchUnitDef(c, g); o.grant = Object.keys(g); }
    if(e.status){ const s = fkStatus(c, e.status); if(Object.keys(s).length) o.status = s; }
    if(Object.keys(o).length && recordEvents && events) events.push(Object.assign({type:'fieldTick', field:'fieldKind', fk:e.id, hook, side:sideOf(pid), uid:c.uid, defId:c.defId}, o));
    return o; }
  function fkResource(e, pl, pid, sideOf, events, c){ const n = Number(e.lumber) || 0; if(!(n > 0)) return; const got = addLumber(pl, n);
    if(recordEvents && events) events.push({type:'lumber', side:sideOf(pid), defId: c ? c.defId : null, uid: c ? c.uid : undefined, amount:got, rule:true, fieldKind:e.id}); }
  function fkSpawn(players, sideOf, pid, c, kind, events){ if(!c || c._fkIn) return; c._fkIn = true;
    for(const e of FK_ON.spawn){ if((e.from === 'played' && kind !== 'played') || !fkApplies(e, c, pid)) continue; fkResource(e, players[pid], pid, sideOf, events, c); fkUnitAct(e, c, pid, sideOf, events, 'spawn'); } }
  function fkRoundTick(players, round, sideOf, stats, events){ let hurt = false;
    for(const e of FK_ON.round){ if((e.every > 1 && round % e.every !== 0) || !fkWhen(e)) continue;
      [1, 2].forEach(pid=>{ const pl = players[pid]; if(!pl || !fkSideOk(e, pid)) return; const units = liveUnits(pl).filter(c=> fkApplies(e, c, pid));
        if(e.lumber && (units.length || !Object.keys(e.match).length)) fkResource(e, pl, pid, sideOf, events, null);
        units.forEach(c=>{ const o = fkUnitAct(e, c, pid, sideOf, events, 'round'); if(o.dmg){ hurt = true; ensureStat(stats, sideOf(pid), c.defId).taken += o.dmg; } }); }); }
    if(hurt) removeDeadCards(players, sideOf, {}, stats, events); }
  const permaTide = !!(rules.permaTide || rules.rapids);
  function tideEvadeOn(){
    if(rules.tideEvade || opts.tideEvade) return true;
    try{ const g = (typeof globalThis !== 'undefined') ? globalThis.BramblewoodTestRules : null; return !!(g && g.tideEvade); }catch(e){ return false; }
  }
  const fxN = (v, dflt)=> v === true ? dflt : (Number(v) > 0 ? Number(v) : (v ? dflt : 0));
  function landslideOdds(){ return Math.min(100, fxN(rules.landslide, 25)) / 100; }
  function consternationN(){ return fxN(rules.consternation, 1); }
  const FIELD_DMG_DEFAULT = 1;
  const HAZARD_HIT_MAX = 5, LANDSLIDE_DMG = 3, VOLCANO_HIT = 1;
  function hazardHit(v, dflt){ const n = Number(v) > 0 ? Number(v) : dflt; return Math.min(HAZARD_HIT_MAX, n); }
  const VOLCANO_EVERY = 1, VOLCANO_SINGLE = 2, VOLCANO_RARE_MAX = 3;
  function volcanoSingleHit(v){ const n = Number(v) > 0 ? Number(v) : VOLCANO_SINGLE; return Math.min(VOLCANO_RARE_MAX, n); }
  function crushingN(){ return fxN(rules.crushingDepths, FIELD_DMG_DEFAULT); }
  function canopyMode(){ return rules.canopy ? 'canopy' : rules.undergrowth ? 'undergrowth' : null; }
  function canopySwift(e){ return !!(canopyMode() && e && (e.swift || e.quick)); }
  function canopyPounceBonus(){ return canopyMode() ? 2 : 0; }
  function slipOdds(){ return Math.min(100, fxN(rules.slippery, 50)) / 100; }
  function slips(){ return !!rules.slippery && rnd() < slipOdds(); }
  function confusedFumbles(c, side, events, what){
    if(c && c.exhaust > 0 && what !== 'attack' && !ACTION_KEYS.includes(what) && !SK3_ACTIONS.includes(what) && sk3ExhaustSpends(c, side, events, what)) return true;
    if(!(c && (c.confused > 0 || c.tangled > 0)) || rnd() >= 0.5) return false;
    if(recordEvents && events) events.push({type:'confusedWhiff', side, defId:c.defId, uid:c.uid, what, tangled: !(c.confused > 0) || undefined});
    return true;
  }
  function quietOn(){ return !!rules.quietContemplation; }
  function quietStills(c, side, events, what){
    if(!quietOn()) return false;
    if(recordEvents && events) events.push({type:'quiet', side, defId:c ? c.defId : null, uid:c ? c.uid : null, what});
    return true;
  }
  function sandstormOn(){ return !!(rules.sandstorm || rules.glassStorm); }
  function windMode(){ return rules.wind || (sandstormOn() ? 'windy' : null); }
  const leyZeit = !!rules.leylines1;
  function isAtheist(c){ const d = c && CARD_DEFS[c.defId]; return !!(d && d.effects && d.effects.atheist); }
  function atheistHalves(card, dmgType, attDef){
    if(!isAtheist(card)) return false;
    if(dmgType === 'magic' || dmgType === 'dark' || dmgType === 'holy') return true;
    return txIsAny(attDef, ['Devilry', 'Ecclesia']);
  }
  function chokeOf(card){ return ((card && rules.sulphurFumes && card.chokeRound === turnNo) ? (card.chokeN || 1) : 0) + majestyCut(card) + scaredOf(card); }
  function scaredOf(card){ return card && card.scared > 0 && card.scaredUntil >= combatNo ? card.scared : 0; }
  function scareAttacker(att, n, by){ const was = scaredOf(att); att.scared = Math.max(was, n); att.scaredUntil = combatNo + 1;
    if(was < n && recordEvents && shieldEvents){ const pid = ownerPidOfCard(att), sd = shieldSideOf ? shieldSideOf(pid) : (pid === 1 ? 'A' : 'B');
      shieldEvents.push({type:'statusFx', kind:'scared', side:sd, attUid:by.uid, attDefId:by.defId, targetSide:sd, targetUid:att.uid, targetDefId:att.defId, amount:att.scared}); } }
  const MAJESTY_DEF = 1, MAJESTY_REACH = 1;
  function majestyCut(card){
    if(!card || !curPlayers) return 0;
    let pid = 0; for(const p of [1,2]){ const pl = curPlayers[p]; if(pl && pl.row && allBoardCards(pl).includes(card)){ pid = p; break; } } if(!pid) return 0;
    const foe = curPlayers[otherId(pid)]; if(!foe || !foe.row) return 0;
    const kings = allBoardCards(foe).filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf && ((effectsOf(c).majesty && !(c.wait > 0)) || effectsOf(c).intimidate)); if(!kings.length) return 0;
    const myCol = columnOfCard(curPlayers[pid], card.uid); if(myCol == null) return 0;
    let n = 0; kings.forEach(k=>{ const kc = columnOfCard(foe, k.uid); if(kc == null) return; const e = effectsOf(k), d = Math.abs(kc - myCol);
      if(e.majesty && !(k.wait > 0) && d <= MAJESTY_REACH) n = Math.max(n, numN(e.majesty, MAJESTY_DEF));
      if(e.intimidate && d === 0) n = Math.max(n, numN(e.intimidate, 1)); });
    return n; }
  let ashyUntil = -1;
  function ashyNow(){ return !!(rules.ashy || (ashyUntil >= 0 && turnNo <= ashyUntil)); }
  function dimSun(){ return !!(rules.cloudy || rules.ashRain); }
  let lastLaneKind = null;
  let forkSwingSeq = 0;
  function laneBonusOf(myCols, enemyCols, myCol, targetCol){
    lastLaneKind = null;
    if(!(rules.rookRow || rules.bishopPath) || targetCol == null) return 0;
    let d; try{ d = prongLanes(myCols, enemyCols, myCol).dist(targetCol); }catch(e){ return 0; }
    if(!(d < 50)) return 0;
    if(d === 0){ if(!rules.rookRow) return 0; lastLaneKind = 'rook'; return fxN(rules.rookRow, 2); }
    if(!(rules.bishopPath && d <= 1)) return 0; lastLaneKind = 'bishop'; return fxN(rules.bishopPath, 2);
  }
  const terrain = null;
  if(terrain){
    const types = new Set(terrain.types), out = Object.assign({}, CARD_DEFS);
    Object.keys(CARD_DEFS).forEach(id=>{ const d = CARD_DEFS[id]; if(!d || !Array.isArray(d.archetypes) || !d.archetypes.some(a=> types.has(a))) return;
      out[id] = Object.assign({}, d, {terrainNative: true, effects: terrain.grant ? Object.assign({}, terrain.grant, d.effects || {}) : d.effects}); });
    CARD_DEFS = out;
  }
  const phaseMode = rules.crushingDepths ? 'off' : (rules.phase || 'day');
  const phaseOff = phaseMode==='off';
  const phaseFixed = phaseMode==='day' || phaseMode==='night' || phaseMode==='realtime';
  function realtimePhase(){ const d = rules.clock != null ? new Date(rules.clock) : new Date(), h = d.getHours(), m = d.getMinutes();
    if((h === 7 || h === 19) && m === 0) return 'twilight';
    return (h >= 7 && h < 19) ? 'night' : 'day'; }
  let phase = phaseMode==='realtime' ? realtimePhase() : (phaseMode==='night' || phaseMode==='nightFirst' ? 'night' : 'day');
  if(!field && rules.field && FIELDS[rules.field]) field = {id: rules.field, rounds: null};
  function signOf(v){ if(v && typeof v === 'object') return {atk: Math.max(0, Math.round(Number(v.atk) || 0)), hp: Math.max(0, Math.round(Number(v.hp) || 0))}; const n = Math.max(1, Math.round(Number(v) || 1)); return {atk: n, hp: 2 * n}; }
  function signNow(){ return field && FIELDS[field.id].sign ? signOf(field.sign != null ? field.sign : field.rounds == null ? rules.sign : 1) : null; }
  function signText(g){ return `Every Leader on the board has +${g.atk} Attack and +${g.hp} Health. A side without one gets nothing.`; }
  function getField(){ const g = signNow(); return field ? Object.assign({}, field, FIELDS[field.id], g ? {atk: g.atk, hp: g.hp, text: signText(g)} : null) : null; }
  let turnNo = 0;
  let baseField = null;
  function setField(id, rounds, by, sign){
    if(field && field.rounds == null && rounds) baseField = field;
    field = FIELDS[id] ? {id, rounds: rounds || null, by: by || null} : null; if(field && FIELDS[id].sign && sign != null) field.sign = sign;
    if(id === 'rain' && curPlayers) [1,2].forEach(pid=> curPlayers[pid] && upkeepUnitsOf(curPlayers[pid]).forEach(c=>{ if(c && !c.gap) wetOnArrive(c); }));
  }
  function fieldState(){ return field ? {field: Object.assign({}, field), base: baseField ? Object.assign({}, baseField) : null} : {field: null, base: null}; }
  function setFieldState(st){ const one = f=>{ if(!f || typeof f !== 'object' || !Object.prototype.hasOwnProperty.call(FIELDS, f.id)) return null; const r = Number(f.rounds), o = {id: f.id, rounds: r > 0 ? Math.min(99, Math.round(r)) : null, by: f.by === 'A' || f.by === 'B' || f.by === 'map' ? f.by : null};
      if(FIELDS[f.id].sign && f.sign != null){ const g = signOf(f.sign); o.sign = {atk: Math.min(99, g.atk), hp: Math.min(99, g.hp)}; } return o; };
    if(!st || typeof st !== 'object' || !('field' in st)) return; field = one(st.field); baseField = field ? one(st.base) : null; }
  function getPhase(){ return zoneSky || (phaseOff ? null : phase); }
  function phaseLens(){ const PL = Math.max(1, Number(rules.phaseLen)||3);
    const D = Number(rules.phaseDay) > 0 ? Math.max(1, Math.round(Number(rules.phaseDay))) : PL, N = Number(rules.phaseNight) > 0 ? Math.max(1, Math.round(Number(rules.phaseNight))) : PL;
    return {D, N, PL}; }
  function cycleStep(rr){ const {D, N} = phaseLens(), first = phaseMode==='nightFirst' ? N : D, total = D + N, pos = ((rr % total) + total) % total;
    return pos < first ? {first:true, idx: pos + 1, len: first} : {first:false, idx: pos - first + 1, len: total - first}; }
  function phaseStepInfo(round){ const r = Number(round)||1, rr = zeitStart !== null ? r - zeitStart : r - 1; const s = cycleStep(Math.max(0, rr)), L = phaseLens();
    return {idx: s.idx, len: s.len, day: L.D, night: L.N, uneven: L.D !== L.N}; }
  function twilightOn(players){ if(rules.twilight) return true; if(!players) return false;
    return [1,2].some(pid=> players[pid] && [...(players[pid].deck||[]).map(x=> x && (x.defId || x)), ...(players[pid].hand||[]).map(h=> h.defId), ...rowsUnitsOf(players[pid]).map(c=> c.defId)].some(id=>{ const e = (CARD_DEFS[id]||{}).effects; return !!(e && (e.crepuscular || e.crepuscularHp)); })  ); }
  function phaseActive(){ return !!(zoneSky || (turnNo && !phaseOff) || phaseFixed); }
  function coffeeN(c){ const v = ((CARD_DEFS[c.defId]||{}).effects||{}).coffee; return !v ? 0 : v === true ? 2 : Math.max(1, Math.round(Number(v)) || 2); }
  function coffeeRound(c, side, events){
    const n = c ? coffeeN(c) : 0; if(!n) return false;
    if(c._coffeeCheck !== combatNo){ c._coffeeCheck = combatNo; c.coffeeTurns = (c.coffeeTurns||0) + 1;
      if(c.coffeeTurns % n === 0){ c.coffeeNow = combatNo; if(recordEvents && events) events.push({type:'statusFx', kind:'coffee', twice:true, side, attDefId:c.defId, attUid:c.uid, targetSide:side, targetDefId:c.defId, targetUid:c.uid, amount:n}); } }
    return c.coffeeNow === combatNo;
  }
  function coffeeStill(c, side, events){ if(!quietStills(c, side, events, 'coffee')) return false; c.coffeeNow = null; return true; }
  function zeitPhase(){ if(rules.dark && !zoneSky) return 'night'; return phaseActive() ? getPhase() : null; }
  function nocturnalE(e){ return !!(e && (e.nocturnal || e.nocturnalHp || (e.nocturnalGrant && typeof e.nocturnalGrant === 'object'))); }
  function scorchingOn(){ const ph = phaseActive() ? getPhase() : null; return !ph || ph === 'day' || ph === 'twilight'; }
  function crepuscularParts(e){
    const none = {day:[0, 0], night:[0, 0]}; if(!e || !(e.crepuscular || e.crepuscularHp || e.crepuscularDay || e.crepuscularNight)) return none;
    if(e.crepuscularGrant && typeof e.crepuscularGrant === 'object') return none;
    const two = v=> Array.isArray(v) ? [Math.max(0, Number(v[0])||0), Math.max(0, Number(v[1])||0)] : (v && typeof v === 'object') ? [Math.max(0, Number(v.attack)||0), Math.max(0, Number(v.health)||0)] : [0, 0];
    let day, night;
    if(e.crepuscularDay != null || e.crepuscularNight != null){ day = two(e.crepuscularDay); night = two(e.crepuscularNight); }
    else if(e.crepuscular === true && !e.crepuscularHp){ day = [1, 0]; night = [0, 1]; }
    else { const both = [e.crepuscular === true ? 1 : Math.max(0, Number(e.crepuscular)||0), Math.max(0, Number(e.crepuscularHp)||0)]; day = both.slice(); night = both.slice(); }
    if(leyZeit){ const up = p=> (p[0] || p[1]) ? [p[0] + 2, p[1] + 2] : p; day = up(day); night = up(night); }
    return {day, night};
  }
  function phaseStatsOf(e, ph){
    const pick0 = k=>{ if(e[k+'Grant'] && typeof e[k+'Grant'] === 'object') return [0, 0]; const v = e[k]; return [v===true ? 1 : (Number(v)||0), Number(e[k+'Hp'])||0]; };
    const pick = k=>{ const r = pick0(k); if(!leyZeit || (e[k+'Grant'] && typeof e[k+'Grant'] === 'object') || !(e[k] || e[k+'Hp'])) return r; return e[k] === true && !e[k+'Hp'] ? [3, 3] : [r[0] + 2, r[1] + 2]; };
    const crp = crepuscularParts(e), crD = crp.day, crN = crp.night;
    if(ph==='twilight'){ const n = (e.nocturnal || e.nocturnalHp) ? pick('nocturnal') : [0,0], d = (e.diurnal || e.diurnalHp) ? pick('diurnal') : [0,0]; return [n[0] + d[0] + crD[0] + crN[0], n[1] + d[1] + crD[1] + crN[1]]; }
    if(ph==='night'){ const n = (e.nocturnal || e.nocturnalHp) ? pick('nocturnal') : [0,0]; return [n[0] + crN[0], n[1] + crN[1]]; }
    if(ph==='day'){ const d = (e.diurnal || e.diurnalHp) ? (dimSun() ? pick('diurnal').map(x=> Math.floor(x / 2)) : pick('diurnal')) : [0,0]; return [d[0] + crD[0], d[1] + crD[1]]; }
    return [0, 0];
  }
  function syncPhaseStats(players, sideOf, events){
    { const fm = isFullMoon(); if(fm && !fullMoonWas && recordEvents && events && players && anyMoonborn(players)) events.push({type:'fullMoonRise', moonField: !!(field && field.id === 'moon')}); fullMoonWas = fm; }
    [1,2].forEach(pid=>{ const pl = players && players[pid]; if(!pl || !pl.row) return;
      const units = [...pl.row.left, ...pl.row.center, ...pl.row.right];
      const packs = packChainsOf(pl);
      const sg = signNow(); if(pl.reserve) reserveUnitsOf(pl).forEach(c=>{ if(c && !c.gap && c.hp > 0) signSync(c, sg, sideOf ? sideOf(pid) : (pid===1?'A':'B'), events, true); });
      units.forEach(c=> underTileSky(c, pid, ()=>{
        if(!c || c.gap || c.hp <= 0) return;
        const phReal = phaseActive() ? getPhase() : null, ph = zeitPhase();
        { const pk = packs.get(c); c.packChain = pk ? pk.n : 0; c.packChainBonus = pk ? pk.bonus : 0; }
        const e = (CARD_DEFS[c._condBase || c.defId] && CARD_DEFS[c._condBase || c.defId].effects) || {};
        if(e.transform && typeof e.transform === 'object' && !c.transformed && transformOn(e.transform, c, pid, players)){ c.transformed = true; const tf = e.transform, moon = transformConds(tf).includes('fullmoon'), gn = transformGainOf(tf);
          if(recordEvents && events) events.push({type:'statusFx', kind: moon ? 'fullMoon' : 'transform', name: tf.name || null, side:sideOf ? sideOf(pid) : (pid===1?'A':'B'), attUid:c.uid, attDefId:c.defId, targetUid:c.uid, targetDefId:c.defId, amount:0, grant: Object.keys(gn).filter(k=> k !== 'attack' && k !== 'health'), atk: Number(gn.attack)||0, hp: Number(gn.health)||0, stem: isMaturedTf(tf) || undefined}); }
        if((e.fullMoon || e.fullMoonGrant) && !c.fullMoonRisen && ((phReal === 'night' && moonPhase() === 4) || (field && field.id === 'moon'))){ c.fullMoonRisen = true;
          if(recordEvents && events) events.push({type:'statusFx', kind:'fullMoon', side:sideOf ? sideOf(pid) : (pid===1?'A':'B'), attUid:c.uid, attDefId:c.defId, targetUid:c.uid, targetDefId:c.defId, amount: e.fullMoonGrant ? 0 : (e.fullMoon === true ? 3 : (Number(e.fullMoon)||3)) + (leyZeit ? 2 : 0), grant: e.fullMoonGrant ? Object.keys(e.fullMoonGrant) : null}); }
        let [a, h] = ph ? phaseStatsOf(e, ph) : [0, 0]; const pa = c.phaseAtk||0, ph0 = c.phaseHp||0;
        a += c.packChainBonus; h += c.packChainBonus;
        { const [wa, wh] = eqSituational(c, pid, players); a += wa; h += wh; }
        if(FK_ON.aura.length){ a += fkAuraN(c, pid, 'atk'); h += fkAuraN(c, pid, 'hp'); }
        try{ en6HibernateSync(c, e, sideOf ? sideOf(pid) : (pid===1?'A':'B'), events); }catch(err){}
        { const was5 = c._en5On || '', wasCtx = c._ctxOn || ''; const [ca, ch, grant] = condStatsOf(c, e, pid, players); a += ca; h += ch;
          if((c._ctxOn || '') !== wasCtx && recordEvents && events) events.push({type:'statusFx', kind:'ctxSkill', ctxOn:c._ctxOn || '', side:sideOf ? sideOf(pid) : (pid===1?'A':'B'), attUid:c.uid, attDefId:c._condBase || c.defId, targetUid:c.uid, targetDefId:c._condBase || c.defId});
          if((c._en5On || '') !== was5 && recordEvents && events){ const now = (c._en5On || '').split(',').filter(Boolean), old = was5.split(',').filter(Boolean);
            now.filter(k=> !old.includes(k)).concat(old.filter(k=> !now.includes(k))).forEach(k=> events.push({type:'statusFx', kind:'stateSkill', name:k, on: now.includes(k), side:sideOf ? sideOf(pid) : (pid===1?'A':'B'), attUid:c.uid, attDefId:c._condBase || c.defId, targetUid:c.uid, targetDefId:c._condBase || c.defId})); }
          const key = grant ? JSON.stringify(grant) : '';
          if((c._condKey||'') !== key){ if(c._condBase){ c.defId = c._condBase; c._condBase = null; } if(key){ c._condBase = c.defId; deriveDef(c, grant); } c._condKey = key; } }
        { const f = tileUnder(pid, c), z = f && TILE_KINDS[f.kind].atk; if(z) a += z > 0 ? f.n : -Math.min(f.n, Math.max(0, (c.atk || 0) + a - 1)); }
        const sd = signSync(c, sg, sideOf ? sideOf(pid) : (pid===1?'A':'B'), events); a += c.signAtk || 0; h += c.signHp || 0;
        if(a === pa && h === ph0) return;
        c.phaseAtk = a;
        if(h !== ph0){ const d = h - ph0; c.maxHp = Math.max(1, c.maxHp + d); c.hp = d > 0 ? c.hp + d : Math.max(1, Math.min(c.hp, c.maxHp)); c.phaseHp = h; }
        if(recordEvents && events) events.push({type:'statusFx', kind: (a > pa || h > ph0) ? 'phaseGrow' : 'phaseFade', side:sideOf ? sideOf(pid) : (pid===1?'A':'B'), attUid:c.uid, attDefId:c.defId, targetUid:c.uid, targetDefId:c.defId, amount:a - pa, hp:h - ph0, phase:ph, sign: (sd && sd[0] === a - pa && sd[1] === h - ph0) || undefined  });
      }));
      if(isGladiator && (sg || pl._signed)){ pl._signed = !!sg; syncGladiatorHq(pl); }
    });
    computeSpeeds(players);
  }
  function signSync(c, sg, side, events, own){
    const g = sg && !c.cageOf && !relictOf(c) && en20IsLeader(c, CARD_DEFS[c._condBase || c.defId]) ? sg : null, a = g ? g.atk : 0, h = g ? g.hp : 0, da = a - (c.signAtk || 0), dh = h - (c.signHp || 0), id = g ? field.id : null;
    if(!da && !dh && (c.signId || null) === id) return null;
    c.signAtk = a; c.signHp = h; c.signId = id;
    if(own && (da || dh)){ c.phaseAtk = (c.phaseAtk || 0) + da; c.phaseHp = (c.phaseHp || 0) + dh; c.maxHp = Math.max(1, c.maxHp + dh); c.hp = dh > 0 ? c.hp + dh : Math.max(1, Math.min(c.hp, c.maxHp)); }
    if(recordEvents && events){ const o = {side, attUid:c.uid, attDefId:c.defId, targetSide:side, targetUid:c.uid, targetDefId:c.defId}; events.push(Object.assign({type:'statusFx', kind:'leaderSign', on: !!g, field: field ? field.id : null, now: g ? {atk:a, hp:h} : null, atk:da, hp:dh}, o));
      if(own && (da || dh)) events.push(Object.assign({type:'statusFx', kind: da > 0 || dh > 0 ? 'phaseGrow' : 'phaseFade', amount:da, hp:dh, sign:true}, o)); }
    return [da, dh]; }
  function phaseBonus(card){ return (card && card.phaseAtk) || 0; }
  function packNOf(e){ const v = e && e.pack; return v === true ? 2 : Math.max(0, Number(v)||0); }
  function packChainsOf(pl){
    const out = new Map(); if(!pl || !pl.row) return out;
    const order = physicalRowOrder(pl);
    const live = c=> !!(c && !c.gap && c.hp > 0 && !c.cageOf);
    const typesOf = c=> ((CARD_DEFS[c.defId]||{}).archetypes) || [];
    const isT = (c, T)=> txIsA(CARD_DEFS[c.defId], T);
    const isLeader = c=> live(c) && !!effectsOf(c).packLeader;
    const isMember = c=> live(c) && !isLeader(c) && packNOf(effectsOf(c)) > 0;
    const chains = [], leaders = order.filter(isLeader), led = new Set();
    leaders.forEach(L=> typesOf(L).forEach(t=> led.add(t)));
    led.forEach(T=>{ const ms = order.filter(c=> isMember(c) && isT(c, T)); if(!ms.length) return;
      const ls = leaders.filter(L=> isT(L, T));
      chains.push({members: [...ls, ...ms], sum: ms.reduce((t, c)=> t + packNOf(effectsOf(c)), 0) + ls.reduce((t, L)=> t + Math.max(2, packNOf(effectsOf(L))) + 2, 0)}); });
    const free = new Set(); order.forEach(c=>{ if(isMember(c)) typesOf(c).forEach(t=>{ if(!led.has(t)) free.add(t); }); });
    free.forEach(T=>{ let run = [];
      const close = ()=>{ if(run.length >= 2) chains.push({members: run, sum: run.reduce((t, c)=> t + packNOf(effectsOf(c)), 0)}); run = []; };
      order.forEach(c=>{ if(isMember(c) && isT(c, T)) run.push(c); else close(); }); close(); });
    const seen = new Set();
    chains.forEach(ch=>{ const key = ch.members.map(c=> c.uid).sort().join(','); if(seen.has(key)) return; seen.add(key);
      ch.members.forEach(c=>{ const o = out.get(c) || {n:0, bonus:0}; o.n = Math.max(o.n, ch.members.length); o.bonus += ch.sum; out.set(c, o); }); });
    return out;
  }
  function packPlacementFor(pl, defId){
    const d = CARD_DEFS[defId] || {}, e = d.effects || {}; if(!(packNOf(e) > 0 || e.packLeader) || !pl) return null;
    const mine = new Set(d.archetypes || []); if(!mine.size && !txChangeling(d)) return null;
    const kin = c=>{ const ce = effectsOf(c); return c && !c.gap && c.hp > 0 && !c.cageOf && (packNOf(ce) > 0 || ce.packLeader) && txShares(d, CARD_DEFS[c.defId]); };
    if(slotMode){ const legal = legalSlots(pl); const near = new Set(); allBoardCards(pl).forEach(c=>{ if(kin(c)){ near.add(c.slot - 1); near.add(c.slot + 1); } });
      const ok = legal.filter(sl=> near.has(sl)).sort((a, b)=> Math.abs(a) - Math.abs(b) || a - b); return ok.length ? ok[0] : null; }
    const L = pl.row.left, R = pl.row.right;
    if(L.length && kin(L[L.length - 1])) return 'left'; if(R.length && kin(R[R.length - 1])) return 'right';
    if(!L.length && !R.length && pl.row.center.length && kin(pl.row.center[0])) return 'left';
    return null;
  }
  let lunar = Math.floor(rnd()*8);
  function moonPhase(){ return (field && field.id === 'moon') ? 4 : lunar; }
  let fullMoonWas = false;
  function isFullMoon(){ return !!((field && field.id === 'moon') || (phaseActive() && getPhase() === 'night' && lunar === 4)); }
  function moonFullness(){ const p = moonPhase(); return [0, 0.25, 0.5, 0.75, 1, 0.75, 0.5, 0.25][p]; }
  function anyMoonborn(players){ return [1,2].some(pid=> players[pid] && [...(players[pid].deck||[]), ...(players[pid].hand||[]).map(h=> h.defId), ...rowsUnitsOf(players[pid]).map(c=> c.defId)]  .some(id=>{ const d = CARD_DEFS[id && (id.defId || id)]; return !!(d && d.effects && (d.effects.moonborn || d.effects.fullMoon || d.effects.fullMoonGrant)); })); }
  let tideStart = rules.highTide ? 0 : (rules.tide ? 1 : null);
  function isTideDef(def){ const e = def && def.effects; return !!(e && (e.tide || e.swimmer || e.supremeTide)); }
  function noteTideCard(def){ noteZeitgeber(def); }
  function tideInNow(){ if(permaTide) return false; const t = getTide(); if(t === 'flow' || t === 'high') return false; tideStart = turnNo - (rules.highTide ? 2 : 1); return true; }
  let zeitStart = null;
  function noteZeitgeber(def){   }
  function getTide(){ if(permaTide) return 'flow'; if(tideStart === null || !(turnNo > tideStart)) return null; const d = turnNo - tideStart; if(rules.highTide){ const k = d % 4; return k === 0 ? 'high' : k === 2 ? 'flow' : 'ebb'; } return d % 2 === 1 ? 'flow' : 'ebb'; }
  function tideRising(){ const t = getTide(); return t === 'flow' || t === 'high'; }
  function supremeTideOf(card){ const e = card && (CARD_DEFS[card.defId]||{}).effects; return !!(e && e.supremeTide) && !quietOn(); }
  function tideNOf(card){ const v = effectsOf(card).tide; return (v === true || !v) ? 1 : Math.max(1, Math.floor(Number(v)) || 1); }
  function moonpullAuraOn(card){ const pid = pidOfLive(card); if(!pid) return false; const pl = curPlayers[pid]; return !!pl && rowsUnitsOf(pl).some(u=> u && !u.gap && u.hp > 0 && effectsOf(u).moonpull); }
  function tideMultOf(card){ return tideNOf(card) * (moonpullAuraOn(card) ? 2 : 1); }
  function tideScaleGrant(g, n){ if(!g || typeof g !== 'object' || !(n > 1)) return g; const o = {}; Object.keys(g).forEach(k=>{ const v = g[k]; o[k] = typeof v === 'number' ? v * n : v; }); return o; }
  function tideAtk(card){ if(!isTide(card)) return 0; if(supremeTideOf(card)) return (leyZeit ? 3 : 2) * tideMultOf(card); if(hasTideGrant(effectsOf(card))) return 0; const t = getTide(); return (t === 'high' ? (leyZeit ? 3 : 2) : t === 'flow' ? (leyZeit ? 3 : 1) : 0) * (t ? tideMultOf(card) : 1); }
  function tideArmor(card){ if(!isTide(card)) return 0; if(supremeTideOf(card)) return (leyZeit ? 3 : 2) * tideMultOf(card); if(hasTideGrant(effectsOf(card))) return 0; const t = getTide(); return (t === 'high' ? (leyZeit ? 3 : 2) : t === 'ebb' ? (leyZeit ? 3 : 1) : 0) * (t ? tideMultOf(card) : 1); }
  function isTide(card){ return isTideDef(card && CARD_DEFS[card.defId]); }
  function tideEvades(defCard, attDef){
    if(!defCard || !attDef || !tideEvadeOn() || getTide() === null || !isTide(defCard)) return false;
    if(defCard.diveExposed === combatNo) return false;
    if(attDef.spell || attDef.cardType === 'spell' || attDef.cardType === 'equipment' || attDef.cardType === 'materia') return false;
    return !isTideDef(attDef);
  }
  let windNow = false, windFrom = 0, windGusts = 0, windRound = -1;
  function rollWind(players, sideOf, events){
    const mode = windMode(); windNow = false; windFrom = 0; windKind = 'normal';
    if(rules.tunnelWind){ windNow = true; windGusts += 1; windFrom = 2;
      if(windRound !== turnNo){ windRound = turnNo; if(recordEvents && events) events.push({type:'wind', windy:true, from: sideOf ? sideOf(2) : 'B', round: turnNo, tunnel:true}); } return; }
    if(mode !== 'windy' && mode !== 'gale') return;
    const calm = mode === 'windy' && rnd() < 1/3;
    if(calm){ if(recordEvents && events && windRound !== turnNo){ windRound = turnNo; events.push({type:'wind', windy:false, round: turnNo}); } return; }
    windNow = true; windGusts += 1; windFrom = rnd() < 0.5 ? 1 : 2;
    en20WindRoll();
    if(windRound !== turnNo){ windRound = turnNo; if(recordEvents && events) events.push({type:'wind', windy:true, from: sideOf ? sideOf(windFrom) : (windFrom===1?'A':'B'), round: turnNo, kind: windKind !== 'normal' ? windKind : undefined}); }
  }
  function forecast(){
    const r = turnNo + 1, out = {round:r};
    let ph = getPhase();
    if(dayNight && r > 1 && ((!phaseFixed && !phaseOff) || (zeitStart !== null && r > zeitStart))){
      const PL = Math.max(1, Number(rules.phaseLen)||3), rr = zeitStart !== null ? r - zeitStart : r - 1, first = cycleStep(rr).first;
      ph = phaseMode==='nightFirst' ? (first ? 'night' : 'day') : (first ? 'day' : 'night');
      if(twilightOn(curPlayers)){ const k = Math.floor(rr / PL) % 5; ph = k === 4 ? 'twilight' : ((k % 2 === 0) !== (phaseMode==='nightFirst')) ? 'day' : 'night'; }
    }
    out.phase = ph; out.phaseChanges = !!(ph && ph !== getPhase());
    if(permaTide) out.tide = 'flow';
    else if(tideStart !== null && r > tideStart){ const d = r - tideStart; out.tide = rules.highTide ? ({0:'high', 2:'flow'}[d % 4] || 'ebb') : (d % 2 === 1 ? 'flow' : 'ebb'); }
    const wm = windMode(); if(rules.tunnelWind) out.wind = {random:false, mode:'tunnel'};   else if(wm === 'gale' || wm === 'windy') out.wind = {random:true, mode:wm};
    if(field){ out.field = field.id; out.fieldLeft = field.rounds; }
    const vc = r >= 2 ? volcanoChances(r) : null;
    if(rules.tideSpout && r >= 2) out.tideSpout = true;
    if(rules.lavaSpout && r >= 2) out.lavaSpout = true;
    if(cometRounds > 0) out.comets = cometRounds;
    if(vc){ out.volcano = vc; const lv = volcanoLevelAt(r); if(lv) out.volcanoLevel = lv; }
    else if(Number(rules.eruption) > 0 && r >= 2 && !rules.wildfire){ out.eruption = VOLCANO_EVERY; out.scorched = true; }
    if(rules.wildfire && r >= 2) out.wildfire = VOLCANO_EVERY;
    return out;
  }
  function isWindy(){ return windNow; }
  function windSideOf(pid){ return !windNow ? null : isCrosswind() ? 'cross'   : (pid === windFrom ? 'tail' : 'head'); }
  function isFlyingCard(c){ const e = c && (CARD_DEFS[c.defId]||{}).effects; return !!(e && e.flying); }
  function headwindTwice(){ return false; }
  const HEADWIND_HOOKS = new Set(['onAction']);
  function darkCasterLive(players){ const P = players || curPlayers; if(!P) return false;
    return [1, 2].some(pid=> P[pid] && P[pid].row && allBoardCards(P[pid]).some(c=> c && !c.gap && c.hp > 0 && ((CARD_DEFS[c.defId]||{}).effects||{}).castDarkness)); }
  function darkRule(players){ return rules.dark || (darkCasterLive(players) ? 'dark' : null); }
  let darkCastShown = false;
  function noteDarkCast(players, sideOf, events, card, pid){
    const up = !rules.dark && darkCasterLive(players);
    if(up === darkCastShown) return; darkCastShown = up;
    if(recordEvents && events) events.push(Object.assign({type:'darkCast', on:up}, card && pid ? {side:sideOf(pid), defId:card.defId, uid:card.uid} : {}));
  }
  function trueStrikes(card){ return !!(card && (((CARD_DEFS[card.defId]||{}).effects||{}).trueStrike || sk3Spotted(card))); }
  function sightMiss(card, ownerId, darkOnly){
    if(!card) return 0;
    if(trueStrikes(card)) return 0;
    const e = (CARD_DEFS[card.defId]||{}).effects || {};
    const pl = curPlayers && curPlayers[ownerId];
    const lit = ()=> !!(pl && upkeepUnitsOf(pl).some(c=> c.hp > 0 && illuminates(CARD_DEFS[c.defId])));
    let miss = 0; const dk = darkRule();
    const ph = underTileSky(card, ownerId, ()=> phaseActive() ? getPhase() : null);
    if(dk && !e.darksight && !nocturnalE(e) && !e.relict  ){ miss = (lit() || litByFoe()) ? 0 : dk === 'absolute' ? 1 : dk === 'pitch' ? 0.5 : 0.25; }
    if(darkOnly) return (e.keenSense || e.sonar) ? 0 : miss;
    if(ph === 'day' && e.sunshy) miss = Math.max(miss, 0.5);
    function litByFoe(){ try{ const foe = curPlayers && curPlayers[otherId(ownerId)]; if(!pl || !foe) return false; const col = columnOfCard(pl, card.uid); if(col == null) return false;
      const f = combatColumnsOf(foe)[col]; return !!(f && f.kind === 'card' && f.card && f.card.hp > 0 && illuminates(CARD_DEFS[f.card.defId])); }catch(err){ return false; } }
    if(ph === 'night' && e.nightblind && !lit() && !litByFoe()) miss = Math.max(miss, 0.5);
    if(sandBlinds(e) && !e.relict  ) miss = Math.max(miss, 0.5);
    return miss;
  }
  function sandBlinds(e){ return rules.sandstorm === 'blind' && !(e && (e.dry || e.keenSense || e.sonar || e.trueStrike)); }
  function sightBlind(card, ownerId){ return sightMiss(card, ownerId) > 0; }
  function nightDim(card, ownerId){ return sightBlind(card, ownerId); }
  function allLive(pl){ return [...pl.row.left, ...pl.row.center, ...pl.row.right].filter(c=> c && !c.gap && c.hp > 0); }
  function castleRoundActions(players, pid, round, sideOf, stats, events){
    const pl = players[pid], foe = players[otherId(pid)], side = sideOf(pid);
    const foes = ()=> allLive(foe).filter(c=> !c.cageOf);
    if(pl.castleLumberEvery > 0 && (round - 1) % pl.castleLumberEvery === 0){ const ln = pl.castleLumberAmount || 1; pl.lumber = (pl.lumber||0) + ln; if(recordEvents && events) events.push({type:'lumber', side, defId:null, amount:ln, castle:true}); }
    if(pl.castleBolt > 0){ const f = foes(); if(f.length){ const t = f[Math.floor(rnd()*f.length)];
      if(recordEvents && events) events.push({type:'statusFx', kind:'castleBolt', side, targetSide:sideOf(otherId(pid)), targetDefId:t.defId, targetUid:t.uid, amount:pl.castleBolt});
      if(!helmetDeflects({kind:'card', card:t}, sideOf(otherId(pid)), events)) fireDamageAction(players, sideOf, pid, 'castle', pl.castleBolt, 'physical', {kind:'card', card:t}, stats, events, null, null, true); } }
    if(pl.herbRefinery){ const roll = Math.floor(rnd()*3), hb = pl.herbRefinery === true ? eng24HerbCfg(true) : pl.herbRefinery;
      if(roll === 0){ const ht = eng38Best(allLive(pl).filter(c=> c.hp < c.maxHp), (x,y)=> (x.hp/x.maxHp) - (y.hp/y.maxHp));
        if(ht){ const h = applyHeal(ht, hb.heal, side, events); if(h > 0 && recordEvents && events) events.push({type:'statusFx', kind:'herbHeal', side, targetSide:side, targetDefId:ht.defId, targetUid:ht.uid, amount:h}); } }
      else if(roll === 1){ const f = foes(); if(f.length){ const t = f[Math.floor(rnd()*f.length)]; if(recordEvents && events) events.push({type:'statusFx', kind:'herbBane', side, targetSide:sideOf(otherId(pid)), targetDefId:t.defId, targetUid:t.uid, amount:hb.damage});
        fireDamageAction(players, sideOf, pid, 'castle', hb.damage, 'poison', {kind:'card', card:t}, stats, events, null, null); } }
      else { pl.lumber = (pl.lumber||0) + hb.lumber; if(recordEvents && events) events.push({type:'lumber', side, defId:null, amount:hb.lumber, castle:true}); } }
    const sp = pl.castleSpawn; if(sp && sp.defId && CARD_DEFS[sp.defId]){ const first = sp.first || 2, every = sp.every || 0;
      if(round === first || (every > 0 && round > first && (round - first) % every === 0)){
        for(let k = 0; k < (sp.count||1); k++){ if(!debugSpawnCard(players, sideOf, pid, sp.defId, rnd() < .5 ? 'left' : 'right', stats, events)) break; }
        if(recordEvents && events) events.push({type:'statusFx', kind:'castleSpawn', side, targetSide:side, targetDefId:sp.defId, amount:sp.count||1}); } }
  }
  function phaseAt(rr, pls){
    if(twilightOn(pls)){ const k = Math.floor(rr / Math.max(1, Number(rules.phaseLen)||3)) % 5; return k === 4 ? 'twilight' : ((k % 2 === 0) !== (phaseMode==='nightFirst')) ? 'day' : 'night'; }
    return cycleStep(rr).first !== (phaseMode==='nightFirst') ? 'day' : 'night'; }
  function roundStart(players, round, sideOf, stats, events){ const r = roundStartInner(players, round, sideOf, stats, events);
    settleFalls(players, sideOf, stats, events);
    try{ watchScan(players, sideOf, stats, events); }catch(e){} return r; }
  function roundStartInner(players, round, sideOf, stats, events){
    curPlayers = players; turnNo += 1;
    hugeLockTurn(players, sideOf, events);
    thrRoundMark(players);
    rollWind(players, sideOf, events);
    en20CrossSync(players, sideOf, events);
    if(RESERVE_ROWS) advanceReserves(players, sideOf, stats, events);
    if(phaseMode === 'realtime' && rules.clock == null){ const was = phase; phase = realtimePhase(); if(phase !== was && recordEvents && events) events.push({type:'phase', phase, round, realtime:true}); }
    if(round > 1) [1,2].forEach(pid=>{ const pl = players[pid], k = pl && pl.perks; if(!k || pl.hq.hp <= 0) return;
      const heal = n=>{ const h = Math.min(n, pl.hq.maxHp - pl.hq.hp); if(h > 0){ pl.hq.hp += h; if(recordEvents && events) events.push({type:'castleRegen', side:sideOf(pid), amount:h, perk:true}); } };
      if(k.sapMending && (round - 1) % 3 === 0) heal(1);
      if(k.heartwood && pl._hqHitTurn !== turnNo - 1) heal(1);
      if(k.everbloom && (round - 1) % 5 === 0){ pl.lumber = (pl.lumber||0) + 1; if(recordEvents && events) events.push({type:'lumber', side:sideOf(pid), defId:null, amount:1, perk:true}); draw(pl, 1, sideOf(pid), stats, events); } });
    if(round > 1) [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl || !(pl.castleRegen > 0) || pl.hq.hp <= 0) return;
      const hurt = upkeepUnitsOf(pl).filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf && c.hp < c.maxHp && !isStructureCard(c) && !noHeal(c)); if(!hurt.length) return;
      const t = hurt.length === 1 ? hurt[0] : hurt[Math.floor(rnd() * hurt.length)], h = applyHeal(t, pl.castleRegen, sideOf(pid), events);
      if(h > 0 && recordEvents && events) events.push({type:'heal', cause:'brambleMend', side:sideOf(pid), castle:true, targetSide:sideOf(pid), targetUid:t.uid, targetDefId:t.defId, amount:h}); });
    if(round > 1) [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl || pl.hq.hp <= 0) return; castleRoundActions(players, pid, round, sideOf, stats, events); });
    en8RoundStart(players, sideOf, round, events);
    if(round > 1){ const blasts = [];
      [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl) return; upkeepUnitsOf(pl).forEach(c=>{ if(c.fuse > 0 && c.hp > 0){   c.fuse -= 1; if(recordEvents && events) events.push({type:'fuse', side:sideOf(pid), uid:c.uid, defId:c.defId, left:c.fuse}); if(c.fuse === 0) blasts.push([pid, c]); } }); });
      blasts.forEach(([pid, c])=>{ if(c.hp > 0) fireDynamite(players, sideOf, pid, c, stats, events); });
      if(blasts.length) removeDeadCards(players, sideOf, {}, stats, events); }
    restlessMoves(players, sideOf, stats, events);
    eqRoundStart(players, round, sideOf, stats, events);
    if(rules.lumberEvery > 0 && round > 1 && (round - 1) % rules.lumberEvery === 0){
      [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl) return; pl.lumber = (pl.lumber||0) + 1;
        if(recordEvents && events) events.push({type:'lumber', side:sideOf(pid), defId:null, amount:1, rule:true}); });
    }
    if(dayNight && round > 1 && ((!phaseFixed && !phaseOff) || (zeitStart !== null && round > zeitStart))){
      const before = phase, rr = zeitStart !== null ? round - zeitStart : round - 1;   phase = phaseAt(rr, curPlayers);
      if(phase === 'night' && before !== 'night'){ lunar = (lunar + 1) % 8; if(recordEvents && events && anyMoonborn(players)) events.push({type:'moon', phase: lunar, round}); }
      if(phase !== before && recordEvents && events) events.push({type:'phase', phase, round});
      if(phase === 'day' && before === 'night'){
        if(recordEvents && events) events.push({type:'dawn', round});
        draw(players[1], 1, sideOf(1), stats, events); draw(players[2], 1, sideOf(2), stats, events);
      }
    }
    if(round > 1) [1,2].forEach(pid=> players[pid] && rowsUnitsOf(players[pid]).forEach(c=>{ if(c && !c.gap && c.hp > 0) c.roundsSurvived = (c.roundsSurvived||0) + 1; }));
    syncPhaseStats(players, sideOf, events);
    en6RoundStart(players, sideOf, events);
    [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl || !pl.exile.length) return;
      for(let i=0; i<pl.exile.length; i++){
        const d = CARD_DEFS[pl.exile[i].defId], n = d && d.effects && Number(d.effects.remember);
        if(!(n > 0) || (pl.echoes||0) < n || pl.exile[i].rememberSpent) continue;
        if(!debugSpawnCard(players, sideOf, pid, d.id, rnd() < .5 ? 'left' : 'right', stats, events)) break;
        pl.exile.splice(i, 1); pl.echoes -= n;
        const back = allLive(pl).reduce((a, c)=> (!a || c.uid > a.uid) && c.defId===d.id ? c : a, null);
        if(back){ back.atk += n; back.baseAtk += n; back.hp += n; back.maxHp += n; back.rememberSpent = true;   }
        if(recordEvents && events) events.push({type:'remember', side:sideOf(pid), defId:d.id, spent:n, uid: back ? back.uid : null});
        break;
      }
    });
    const fPause = round > 1 && fieldPaused();
    if(fPause && recordEvents && events){ const hz = fieldHazardRules(); if(hz.length) events.push({type:'fieldPaused', round, left: fieldBreakUntil - turnNo, rules: hz}); }
    if(rules.tideSpout && round > 1 && !fPause) tideSpoutTick(players, round, sideOf, stats, events);
    if(tideRising()){
      if(recordEvents && events) events.push({type:'tide', tide:getTide(), round});
    } else if(getTide() === 'ebb' && recordEvents && events) events.push({type:'tide', tide:'ebb', round});
    en20DryWeather(players, sideOf, events);
    en20TideWater(players, sideOf, events);
    fieldTilesTick(players, round, sideOf, stats, events, fPause);
    { const stV = statusSnap(players); volcanoTick(players, round, sideOf, stats, events, fPause); pushStatusEnds(stV, players, sideOf, events); }
    if(rules.swampFever && round > 1 && !fPause) swampFeverTick(players, sideOf, events);
    if(rules.bossGimmick && round > 1) bossGimmickTick(players, round, sideOf, stats, events);
    if(round > 1){ proliferateTick(players, sideOf, events); miasmaTick(players, sideOf, events); }
    if(round > 1 && !fPause) fieldEffects2Tick(players, round, sideOf, stats, events);
    if(FK_ON.round.length && round > 1 && !fPause) fkRoundTick(players, round, sideOf, stats, events);
    if(rules.desertChill && round > 1 && !fPause && getPhase() === 'night') frostTick(players, sideOf, stats, events, 'desertChill');
    if(!field) return;
    const f = field.id;
    if(f === 'frozen'){
      frostTick(players, sideOf, stats, events, f);
    } else if(f === 'heatwave' && scorchingOn()){
      const L = Math.max(1, Math.min(3, Number(rules.heatLevel)||1));
      coinIds().forEach(pid=>{ const cards = allLive(players[pid]).filter(c=> resistFactor(c.defId, 'heat') >= 1 && !climbsPast(c, sideOf(pid), f, events));
        for(let k = 0; k <= L && cards.length; k++){ const c = cards.splice(Math.floor(rnd()*cards.length), 1)[0]; if(!(c.hp > 0)){ k--; continue; }   const hp0 = c.hp;
          damageCardFlat(c, VOLCANO_EVERY, 'heat'); const dmg = Math.max(0, hp0 - c.hp);
          if(recordEvents && events) events.push({type:'fieldTick', field:f, side:sideOf(pid), uid:c.uid, defId:c.defId, dmg, mods:dnModsFor(c.uid)}); settleFalls(players, sideOf, stats, events);   } });
      removeDeadCards(players, sideOf, {}, stats, events);
    } else if(f === 'rain'){
      [1,2].forEach(pid=> allLive(players[pid]).forEach(c=>{ if(relictOf(c)) return;   const h = applyHeal(c, 2, sideOf(pid), events); if(h > 0){
        if(recordEvents && events) events.push({type:'fieldTick', field:f, side:sideOf(pid), uid:c.uid, defId:c.defId, heal:h}); } }));
    }
    if(field && field.rounds != null){ field.rounds -= 1; if(field.rounds <= 0){ if(recordEvents && events) events.push({type:'fieldEnd', field:f, back: baseField ? baseField.id : null}); field = baseField; baseField = null;
      if(FIELDS[f].sign || signNow()) syncPhaseStats(players, sideOf, events); } }
  }
  function bossGimmickId(){ return rules.bossGimmick && BOSS_GIMMICKS[rules.bossGimmick] ? rules.bossGimmick : null; }
  function bossGimmickPid(){ return rules.bossSide === 'A' ? 1 : 2; }
  function bgSlotOf(pl, c){ if(Number.isInteger(c.slot)) return c.slot; const i = pl.row.left.indexOf(c); if(i >= 0) return -(i + 1); const j = pl.row.right.indexOf(c); return j >= 0 ? j + 1 : 0; }
  function bossGimmickTick(players, round, sideOf, stats, events){
    const id = bossGimmickId(); if(!id || round < 2) return; const g = BOSS_GIMMICKS[id];
    const bp = bossGimmickPid(), fp = otherId(bp), boss = players[bp], foe = players[fp]; if(!boss || !foe || boss.hq.hp <= 0) return;
    if(g.every && round % g.every !== 0) return;
    const ev = o=>{ if(recordEvents && events) events.push(Object.assign({type:'bossGimmick', gimmick:id, side:sideOf(bp), round}, o)); };
    const on = (c, pid, o)=> ev(Object.assign({uid:c.uid, defId:c.defId, targetSide:sideOf(pid)}, o || {}));
    const foeLive = allLive(foe), mostOf = (list, f)=> eng38Best(list, (a, c)=> f(c) - f(a));
    if(id === 'coldSnap'){
      [bp, fp].forEach(pid=>{ const c = mostOf(allLive(players[pid]).filter(x=> resistFactor(x.defId, 'cold') >= 1), x=> x.uid); if(!c) return;
        if(!eng36Lands(c, 'freeze')) return;   c.frozen = (c.frozen||0) + 1; on(c, pid, {freeze:1}); });
    } else if(id === 'thistlePrick'){
      const c = mostOf(foeLive, x=> x.hp|0); if(!c) return; const hp0 = c.hp; damageCardFlat(c, g.dmg, 'physical'); on(c, fp, {dmg: Math.max(0, hp0 - c.hp)});
      removeDeadCards(players, sideOf, {}, stats, events);
    } else if(id === 'shellUp'){
      if(boss._bgHitTurn === turnNo - 1 && (boss._bgHits|0) >= g.hits){ boss.hq.shield = (boss.hq.shield||0) + g.shield; ev({hq:true, shield:g.shield, hits:boss._bgHits}); }
    } else if(id === 'gannetDive'){
      if(!foeLive.length) return; const right = (round / g.every) % 2 === 0, c = mostOf(foeLive, x=> right ? bgSlotOf(foe, x) : -bgSlotOf(foe, x));
      const hp0 = c.hp; damageCardFlat(c, g.dmg, 'physical'); on(c, fp, {dmg: Math.max(0, hp0 - c.hp), end: right ? 'right' : 'left'});
      removeDeadCards(players, sideOf, {}, stats, events);
    } else if(id === 'undertow'){
      const c = mostOf(foeLive, x=> x.atk|0); if(!c || !eng36Lands(c, 'stun')  ) return; c.stunned = Math.max(c.stunned|0, 1); on(c, fp, {stun:1});
    } else if(id === 'snapBack'){
      const uid = boss._bgLastHitter; boss._bgLastHitter = null;
      const c = uid == null ? null : rowsUnitsOf(foe).find(x=> x && !x.gap && x.hp > 0 && x.uid === uid); if(!c) return;
      const hp0 = c.hp; damageCardFlat(c, g.dmg, 'physical'); on(c, fp, {dmg: Math.max(0, hp0 - c.hp)}); removeDeadCards(players, sideOf, {}, stats, events);
    } else if(id === 'hareNap'){
      const list = allLive(boss); list.forEach(c=>{ c.asleep = Math.max(c.asleep||0, 1); }); if(list.length) ev({nap:list.length, uids:list.map(c=> c.uid)});
    } else if(id === 'lodgeMend'){
      const c = mostOf(allLive(boss).filter(x=> x.hp < x.maxHp), x=> x.maxHp - x.hp); if(!c) return; const h = applyHeal(c, g.heal, sideOf(bp), events); if(h > 0) on(c, bp, {heal:h});
    } else if(id === 'inkCloud'){
      (g.both ? [fp, bp] : [fp]).forEach(pid=>{ const list = allLive(players[pid]).filter(c=>{ const e = effectsOf(c); return !(e.keenSense || e.sonar || e.trueStrike); });
        for(let k = 0; k < g.count && list.length; k++){ const c = list.splice(Math.floor(rnd() * list.length), 1)[0]; if(!eng36Lands(c, 'blind')) continue;   c.blind = Math.max(c.blind||0, 1); on(c, pid, {blind:1}); } });
    } else if(id === 'rootGrip'){
      (g.both ? [fp, bp] : [fp]).forEach(pid=>{ const c = mostOf(allLive(players[pid]), x=> x.hp|0); if(!c) return; c.tangled = Math.max(c.tangled||0, 1); on(c, pid, {tangled:1}); });
    } else if(id === 'crackingBark'){
      const s = boss.hq.shield|0, n = Math.floor(s * g.frac); if(n > 0){ boss.hq.shield = s - n; ev({hq:true, shieldLost:n}); }
    }
  }
  function swampFeverOdds(){ const v = rules.swampFever; return v === true ? 0.5 : Math.max(0, Math.min(1, (Number(v)||0) / 100)); }
  function swampFeverTick(players, sideOf, events){
    const p = swampFeverOdds(); if(!(p > 0)) return;
    [1,2].forEach(pid=> allLive(players[pid]).filter(c=> !c.cageOf && !relictOf(c)  ).forEach(c=>{ if(poisonProof(c) || rnd() >= p) return; addPoison(c, 1);
      if(recordEvents && events) events.push({type:'fieldTick', field:'swampFever', side:sideOf(pid), uid:c.uid, defId:c.defId, poison:1, total:c.poison}); }));
  }
  function illusionDefOf(defId){ const base = CARD_DEFS[defId], root = base.derivedFrom || base.id, id = root + '~illusion';
    if(!CARD_DEFS[id]){ const pe = base.effects || {}, eff = {}; ['flying', 'tide', 'swimmer', 'haste', 'hasteAura'  , 'speed'].forEach(k=>{ if(pe[k]) eff[k] = pe[k]; });
      const src = CARD_DEFS[root] || base;
      CARD_DEFS[id] = derivedDefs[id] = Object.assign({}, src, {id, name: (src.name || root) + ' Illusion', attack:1, health:1, wait:1, cost:0, stoneCost:0, metalCost:0, uraniumCost:0, graceCost:0, devilryCost:0,
        derivedFrom: root, token:true, illusionOf: root, effects: eff}); }
    return id; }
  function mirageOwnerKey(c){ if(c && c.coopSeat > 0) return 'seat' + c.coopSeat; if(c && c.allyOf) return 'ally:' + c.allyOf; return 'main'; }
  function liveUnits(pl){ return pl ? allLive(pl).filter(c=> !c.cageOf) : []; }
  function columnBurst(players){ const cols = {1: combatColumnsOf(players[1]), 2: combatColumnsOf(players[2])};
    const keys = [...new Set([...Object.keys(cols[1]), ...Object.keys(cols[2])].map(Number))].sort((x, y)=> x - y);
    return keys.length ? {cols, col: keys[Math.floor(rnd()*keys.length)]} : null; }
  function fieldUnits(pl){ return liveUnits(pl).filter(c=> !relictOf(c)); }
  function frostTick(players, sideOf, stats, events, f){
      const fc = Math.max(1, Number(rules.frostCount)||1, Number(rules.frostWait)||1), immune = new Set(rules.frostResist||[]);
      let iced = false;
      coinIds().forEach(pid=>{   let cards = allLive(players[pid]).filter(c=>{ const d = CARD_DEFS[c.defId] || {}; if(resistFactor(c.defId, 'cold') < 1 || climbsPast(c, sideOf(pid), f, events)) return false;   if(pid === 2 && immune.size && txIsAny(d, immune)) return false;   return true; });
        for(let k = 0; k < fc && cards.length; k++){ const i = Math.floor(rnd()*cards.length), c = cards.splice(i, 1)[0]; if(!(c.hp > 0)){ k--; continue; }   if(!eng36Lands(c, 'freeze')) continue;   c.frozen = (c.frozen||0) + 1;
          const weak = weaknessFactor(c.defId, 'cold') > 1; if(weak){ damageCardFlat(c, 1, 'cold'); iced = true; }
          if(recordEvents && events) events.push({type:'fieldTick', field:f, side:sideOf(pid), uid:c.uid, defId:c.defId, wait:1, freeze:1, dmg: weak ? 1 : 0});
          const fb = pid === 2 ? (Number(rules.frostbite)||0) : 0;
          if(fb > 0 && c.hp > 0  ){ c.atk += fb; c.baseAtk += fb; c.hp += fb; c.maxHp += fb; if(recordEvents && events) events.push({type:'statusFx', kind:'frostbite', side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetUid:c.uid, targetDefId:c.defId, amount:fb}); }
          if(weak) settleFalls(players, sideOf, stats, events);   } });
      if(iced) removeDeadCards(players, sideOf, {}, stats, events);
  }
  const F20_DEF = {cols:2, span:2, odds:25, stalactite:2, timber:4};
  const f20Cols = {};
  function f20N(v){ return Math.max(1, Math.min(2 * F20_DEF.span + 1, Math.round(fxN(v, F20_DEF.cols)) || F20_DEF.cols)); }
  function f20ColsOf(key){ if(f20Cols[key]) return f20Cols[key]; const pool = [], out = [];
    for(let s = -F20_DEF.span; s <= F20_DEF.span; s++) if(inSlotCols(s)) pool.push(s);
    for(let k = 0, n = f20N(rules[key]); k < n && pool.length; k++) out.push(pool.splice(Math.floor(rnd()*pool.length), 1)[0]);
    return (f20Cols[key] = out.sort((a, b)=> a - b)); }
  function f20Lay(players, sideOf, stats, events, field, kind, cols, rounds){
    let grant = false, died = false;
    cols.forEach(slot=> [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl || !layTile(pid, slot, kind, null, null, sideOf, events, {by:pid, rounds, field})) return;
      const c = allLive(pl).find(x=> x.slot === slot && !x.cageOf); if(!c) return; if((TILE_KINDS[kind] || {}).grant) grant = true;
      floorTrigs(players, sideOf, pid, floorAt(pid, slot), c, 'onEnterSlot', stats, events); if(!(c.hp > 0)) died = true; }));
    if(died) removeDeadCards(players, sideOf, {}, stats, events);
    if(grant){ try{ syncPhaseStats(players, sideOf, events); }catch(e){} } }
  function fieldTilesTick(players, round, sideOf, stats, events, paused){
    if(!slotMode) return;
    const lay = (key, kind, rounds)=>{ const cols = f20ColsOf(key); if(!cols.length) return; if(recordEvents && events) events.push({type:'fieldTick', field:key, round, kind, cols:cols.slice()}); f20Lay(players, sideOf, stats, events, key, kind, cols, rounds); };
    if(rules.gatorChannels && !f20Cols.gatorChannels) lay('gatorChannels', 'deepWater', null);
    if(rules.highBranches && !f20Cols.highBranches) lay('highBranches', 'highGround', null);
    if(rules.mudFlats && !paused && getTide() === 'ebb') lay('mudFlats', 'mud', 1);
  }
  function fieldEffects2Tick(players, round, sideOf, stats, events){
    const ev = o=>{ if(recordEvents && events) events.push(o); };
    let hurt = false;
    const hit = (pid, c, n, type, field, extra)=>{ if(!c || !(c.hp > 0) || !(n > 0) || relictOf(c)  ) return 0; const hp0 = c.hp; damageCardFlat(c, n, type); const dmg = Math.max(0, hp0 - c.hp); hurt = true;
      ensureStat(stats, sideOf(pid), c.defId).taken += dmg; ev(Object.assign({type:'fieldTick', field, side:sideOf(pid), uid:c.uid, defId:c.defId, dmg, dmgType:type, mods:dnModsFor(c.uid)}, extra || {})); settleFalls(players, sideOf, stats, events);   return dmg; };
    if(rules.leylines2 || rules.leylines3) [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl) return;
      const l = (rules.leylines2 ? 1 : 0) + (rules.leylines3 ? 1 : 0); const got = addLumber(pl, l); ev({type:'lumber', side:sideOf(pid), defId:null, amount:got, rule:true, leylines:true});
      if(rules.leylines3){ const st = addOre(pl, 'stone', 1); ev({type:'stone', side:sideOf(pid), defId:null, amount:st, bonus:(st - 1) || undefined, rule:true, leylines:true}); } });
    if(rules.leylines3){ const ly = FIELD_DMG_DEFAULT; ev({type:'fieldTick', field:'leylines', round, amount:ly});
      coinIds().forEach(pid=>{ const pl = players[pid]; if(!pl) return;
        fieldUnits(pl).forEach(c=>{ if(isAtheist(c)){ ev({type:'fieldTick', field:'leylinesHit', side:sideOf(pid), uid:c.uid, defId:c.defId, dmg:0, atheist:true}); return; } hit(pid, c, ly, 'magic', 'leylinesHit'); });
        if(pl.hq && pl.hq.hp > 1){ const d = Math.min(ly, pl.hq.hp - 1); pl.hq.hp -= d; ev({type:'fieldTick', field:'leylinesCastle', side:sideOf(pid), dmg:d}); } }); }
    if(rules.sulphurFumes){ const n = fxN(rules.sulphurFumes, 1); let k = 0;
      [1,2].forEach(pid=> fieldUnits(players[pid]).forEach(c=>{ const e = effectsOf(c), rs = (CARD_DEFS[c.defId]||{}).resist || []; if(e.flying || e.dry || rs.includes('heat') || rs.includes('fire') || resistFactor(c.defId, 'heat') < 1 || isStructureCard(c)) return;
        c.chokeRound = turnNo; c.chokeN = n; k++; ev({type:'statusFx', kind:'choking', side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId, amount:n}); }));
      ev({type:'fieldTick', field:'sulphurFumes', round, amount:n, count:k}); }
    if(rules.ashRain){ const n = Math.min(VOLCANO_EVERY, fxN(rules.ashRain, 1));   ev({type:'fieldTick', field:'ashRain', round, amount:n});
      [1,2].forEach(pid=>{ const pl = players[pid]; if(pl && pl.hq && pl.hq.hp > 1){ const d = Math.min(n, pl.hq.hp - 1); pl.hq.hp -= d; ev({type:'fieldTick', field:'ashRainCastle', side:sideOf(pid), dmg:d}); } }); }
    if(rules.arrowSlits){ const n = fxN(rules.arrowSlits, FIELD_DMG_DEFAULT),   pool = fieldUnits(players[1]);
      if(pool.length){ const c = pool[Math.floor(rnd()*pool.length)]; ev({type:'fieldTick', field:'arrowSlits', round, amount:n, side:sideOf(1), uid:c.uid, defId:c.defId});
        if(!helmetDeflects({kind:'card', card:c}, sideOf(1), events)) hit(1, c, n, 'physical', 'arrowSlitHit'); }
      else ev({type:'fieldTick', field:'arrowSlits', round, amount:n, none:true}); }
    if(rules.landslide && rnd() < landslideOdds()){ const n = hazardHit(rules.landslideDmg, LANDSLIDE_DMG); const cb = columnBurst(players);
      if(cb){ const cs = [cb.col - 1, cb.col, cb.col + 1], victims = [];
        coinIds().forEach(pid=> cs.forEach(col=>{ const en = cb.cols[pid][col]; if(!en || en.kind !== 'card' || !en.card || !(en.card.hp > 0) || en.card.cageOf) return; const c = en.card; if(effectsOf(c).flying || climbsPast(c, sideOf(pid), 'landslide', events) || victims.some(v=> v[1] === c)  ) return; victims.push([pid, c]); }));
        ev({type:'fieldTick', field:'landslide', round, amount:n, col:cb.col, cols:cs, uids:victims.map(v=> v[1].uid)});
        victims.forEach(([pid, c])=> hit(pid, c, n, 'physical', 'landslideHit')); } }
    if(rules.icefall && rnd() < Math.min(100, fxN(rules.icefall, 25)) / 100){ const n = LANDSLIDE_DMG, cb = columnBurst(players);
      if(cb){ const cs = [cb.col - 1, cb.col, cb.col + 1], victims = [];
        coinIds().forEach(pid=> cs.forEach(col=>{ const en = cb.cols[pid][col]; if(!en || en.kind !== 'card' || !en.card || !(en.card.hp > 0) || en.card.cageOf) return; const c = en.card; if(effectsOf(c).flying || climbsPast(c, sideOf(pid), 'icefall', events) || victims.some(v=> v[1] === c)  ) return; victims.push([pid, c]); }));
        ev({type:'fieldTick', field:'icefall', round, amount:n, col:cb.col, cols:cs, uids:victims.map(v=> v[1].uid)});
        victims.forEach(([pid, c])=> hit(pid, c, n, 'cold', 'icefallHit')); } }
    const f20Unit = (cb, pid)=>{ const en = cb.cols[pid] && cb.cols[pid][cb.col]; return en && en.kind === 'card' && en.card && en.card.hp > 0 && !en.card.cageOf ? en.card : null; };
    const f20Rubble = (pid, col, key)=>{ if(players[pid]) layTile(pid, col, 'rubble', null, null, sideOf, events, {by:pid, rounds:EQ_DEF.hazardRounds, field:key}); };
    if(rules.stalactites && rnd() < Math.min(100, fxN(rules.stalactites, F20_DEF.odds)) / 100){ const cb = columnBurst(players);
      const sides = cb ? [1,2].filter(pid=> f20Unit(cb, pid)) : [];
      if(sides.length){ const pid = sides.length > 1 ? sides[Math.floor(rnd()*sides.length)] : sides[0], c = f20Unit(cb, pid);
        const clear = effectsOf(c).flying || climbsPast(c, sideOf(pid), 'stalactites', events);
        ev({type:'fieldTick', field:'stalactites', round, amount:F20_DEF.stalactite, side:sideOf(pid), col:cb.col, uid:c.uid, defId:c.defId, clear: clear || undefined});
        if(!clear) hit(pid, c, F20_DEF.stalactite, 'physical', 'stalactiteHit', {col:cb.col});
        f20Rubble(pid, cb.col, 'stalactites'); } }
    if(rules.timberfall && rnd() < Math.min(100, fxN(rules.timberfall, F20_DEF.odds)) / 100){ const cb = columnBurst(players);
      if(cb){ const victims = [];
        coinIds().forEach(pid=>{ const c = f20Unit(cb, pid); if(c && !effectsOf(c).flying && !climbsPast(c, sideOf(pid), 'timberfall', events)) victims.push([pid, c]); });
        ev({type:'fieldTick', field:'timberfall', round, amount:F20_DEF.timber, col:cb.col, uids:victims.map(v=> v[1].uid)});
        victims.forEach(([pid, c])=> hit(pid, c, F20_DEF.timber, 'physical', 'timberfallHit', {col:cb.col}));
        [1,2].forEach(pid=> f20Rubble(pid, cb.col, 'timberfall')); } }
    if(rules.crushingDepths){ const n = crushingN(); ev({type:'fieldTick', field:'crushingDepths', round, amount:n});
      coinIds().forEach(pid=> fieldUnits(players[pid]).forEach(c=>{ const tide = isTide(c), both = tide && resistFactor(c.defId, 'water') < 1;
        const d = tide ? n / 2 : n;
        hit(pid, c, d, 'water', 'crushingHit', tide ? {swimmer: true, resisted: both || undefined} : undefined); })); }
    if(rules.hail){ const n = fxN(rules.hail, FIELD_DMG_DEFAULT); ev({type:'fieldTick', field:'hail', round, amount:n}); coinIds().forEach(pid=> fieldUnits(players[pid]).forEach(c=> hit(pid, c, n, 'cold', 'hailHit'))); }
    if(rules.glassStorm){ const top = Math.max(1, Math.round(fxN(rules.glassStorm, FIELD_DMG_DEFAULT))); ev({type:'fieldTick', field:'glassStorm', round, amount:top});
      coinIds().forEach(pid=> fieldUnits(players[pid]).forEach(c=>{ const r = top > 1 ? 1 + Math.floor(rnd()*top) : 1; hit(pid, c, r, 'physical', 'glassHit', top > 1 ? {roll:r} : undefined); })); }
    if(rules.lavaSpout){ const b = columnBurst(players); if(b){ const n = Math.min(VOLCANO_EVERY, fxN(rules.lavaSpout, FIELD_DMG_DEFAULT));   ev({type:'fieldTick', field:'lavaSpout', col:b.col, round, amount:n});
      coinIds().forEach(pid=>{ const en = b.cols[pid][b.col], c = en && en.kind === 'card' ? en.card : null; if(c && !c.gap && !c.cageOf) hit(pid, c, n, 'heat', 'lavaSpoutHit', {col:b.col}); }); } }
    if(rules.consternation){ const n = consternationN(); [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl || !pl.hand.length) return; let k = 0;
      pl.hand.forEach(h=>{ const d = CARD_DEFS[h.defId]; if(!d || d.field || ['spell', 'equipment', 'materia'].includes(d.cardType)) return; h.consterned = (h.consterned||0) + n; k++; });
      if(k) ev({type:'fieldTick', field:'consternation', side:sideOf(pid), count:k, amount:n}); }); }
    if(hurt) removeDeadCards(players, sideOf, {}, stats, events);
    if(rules.awash){ const cap = Math.max(1, Math.min(3, Math.round(fxN(rules.awash, 3)))), pool = [1,2].flatMap(pid=> fieldUnits(players[pid]).filter(c=> !stuckFast(c)).map(c=> [pid, c]));
      if(pool.length){ for(let k = 0, want = f3Count('awash'); k < want && pool.length; k++){ const [pid, c] = pool.splice(Math.floor(rnd()*pool.length), 1)[0], n = 1 + Math.floor(rnd()*cap); if(!(c.hp > 0)) continue;
        ev({type:'fieldTick', field:'awash', round, side:sideOf(pid), uid:c.uid, defId:c.defId, n});
        washPush(players, sideOf, pid, c, n, 0, {type:'wave', awash:true, side:sideOf(pid), attUid:null, attDefId:null, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId, moves:[], blocked:false, slotMode}, events, stats); } }
      else ev({type:'fieldTick', field:'awash', round, none:true}); }
    if(rules.mirage){ [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl) return;
      const units = (RESERVE_ROWS > 0 ? rowsUnitsOf(pl) : allBoardCards(pl)).filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf && !(CARD_DEFS[c.defId]||{}).illusionOf);
      const groups = new Map(); units.forEach(c=>{ const k = mirageOwnerKey(c); if(!groups.has(k)) groups.set(k, []); groups.get(k).push(c); });
      [...groups.keys()].sort().forEach(k=>{ const pool = groups.get(k), src = pool[Math.floor(rnd()*pool.length)], iid = illusionDefOf(src.defId); let nc = null;
        const r = RESERVE_ROWS > 0 ? reserveRowOf(pl, src) : 0;
        if(r > 0){ const sl = rowFreeSlotNear(pl, r, src.slot, false); if(sl !== null && inSlotCols(sl)){ nc = makeBoardCard(iid); rowPut(pl, r, sl, nc, src); } }
        else if(slotMode){ const sl = nearestFreeSlot(pl, src.slot, false);
          if(sl !== null){ nc = makeBoardCard(iid); putInSlot(pl, nc, sl); } }
        else { nc = makeBoardCard(iid); pl.row[flankOrShorter(pl, findCardSide(pl, src.uid) || 'left')].push(nc); }
        if(nc){ if(src.coopSeat != null) nc.coopSeat = src.coopSeat; if(src.allyOf && !nc.allyOf){ nc.allyOf = src.allyOf; nc.allyRow = src.allyRow; } }
        ev({type:'fieldTick', field:'mirage', side:sideOf(pid), uid:src.uid, defId:src.defId, illusionUid: nc ? nc.uid : null, none: !nc || undefined, row: r || undefined});
        if(nc){ ev({type:'spawn', side:sideOf(pid), defId:iid, count:1, cause:'triggerSpawn', kind:'mirage', uids:[nc.uid], lane: r > 0 ? undefined : findCardSide(pl, nc.uid), nearUid:src.uid});
          fireSpawnFamilyTriggers(players, sideOf, pid, nc, stats, events, 'spawned'); } });
      }); try{ syncPhaseStats(players, sideOf, events); }catch(e){} }
    const giPick = (pid, ok, key)=>{ const cs = fieldUnits(players[pid]).filter(ok), out = [];
      for(let k = 0, n = f3Count(key); k < n && cs.length; k++) out.push(cs.splice(Math.floor(rnd()*cs.length), 1)[0]); return out; };
    if(rules.sporeCloud){ ev({type:'fieldTick', field:'sporeCloud', round});
      [1,2].forEach(pid=> giPick(pid, x=> !poisonProof(x) && !effectsOf(x).wakeful  , 'sporeCloud').forEach(c=>{ if(!eng36Lands(c, 'sleep')  ) return; const had = c.asleep||0; c.asleep = Math.max(had, Math.min(had + 1, 2));
        ev({type:'statusFx', kind:'sleep', field:'sporeCloud', side:sideOf(pid), attUid:null, attDefId:null, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId, left:c.asleep}); })); }
    if(rules.funkySpores && round % Math.max(1, Number(rules.funkySporesEvery) || 2) === 0){ const n = Math.max(1, Math.round(fxN(rules.funkySpores, 1)));
      ev({type:'fieldTick', field:'funkySpores', round, n});
      [1,2].forEach(pid=>{ const cs = fieldUnits(players[pid]).filter(x=> !poisonProof(x));
        for(let k = 0; k < n && cs.length; k++){ const c = cs.splice(Math.floor(rnd()*cs.length), 1)[0], colour = FUNKY_SPORES[Math.floor(rnd()*FUNKY_SPORES.length)];
          const base = {field:'funkySpores', colour, side:sideOf(pid), attUid:null, attDefId:null, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId};
          if(colour === 'green'){ const got = addPoison(c, 1); ev(Object.assign({type:'fieldTick', uid:c.uid, defId:c.defId, poison:got, total:c.poison||0}, base)); continue; }
          if(colour === 'blue'){ if(effectsOf(c).wakeful){ ev(Object.assign({type:'statusFx', kind:'wakeful'}, base)); continue; } if(!eng36Lands(c, 'sleep')) continue;
            const had = c.asleep||0; c.asleep = Math.max(had, Math.min(had + 1, 2)); ev(Object.assign({type:'statusFx', kind:'sleep', left:c.asleep}, base)); continue; }
          if(!eng36Lands(c, 'confuse')) continue; c.confused = Math.max(c.confused||0, 1); ev(Object.assign({type:'statusFx', kind:'confuse'}, base)); } }); }
    if(rules.thunderstorm){ const n = fxN(rules.thunderstorm, FIELD_DMG_DEFAULT);   ev({type:'fieldTick', field:'thunderstorm', round, amount:n});
      let struck = false; coinIds().forEach(pid=> giPick(pid, ()=> true, 'thunderstorm').forEach(c=>{ hit(pid, c, n, 'shock', 'thunderHit', {wet: wetCountOf(c) || undefined}); struck = true; }));
      if(struck) removeDeadCards(players, sideOf, {}, stats, events); }
    if(rules.tangledRoots){ ev({type:'fieldTick', field:'tangledRoots', round});
      [1,2].forEach(pid=> giPick(pid, x=> !effectsOf(x).flying && !isStructureCard(x), 'tangledRoots').forEach(c=>{ c.webbed = Math.max(c.webbed||0, 1);
        ev({type:'statusFx', kind:'webbed', field:'tangledRoots', side:sideOf(pid), attUid:null, attDefId:null, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId, amount:c.webbed}); })); }
    if(rules.graspingBriars){ ev({type:'fieldTick', field:'graspingBriars', round});
      [1,2].forEach(pid=> giPick(pid, x=> !effectsOf(x).flying && !isStructureCard(x), 'graspingBriars').forEach(c=>{ c.tangled = Math.max(c.tangled||0, 1);
        ev({type:'statusFx', kind:'tangled', field:'graspingBriars', side:sideOf(pid), attUid:null, attDefId:null, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId, amount:c.tangled}); })); }
    if(rules.haunted){ ev({type:'fieldTick', field:'haunted', round});
      [1,2].forEach(pid=> giPick(pid, c=> !isGhost(c) && !isAtheist(c), 'haunted').forEach(c=>{ c.frightRound = turnNo;
        ev({type:'statusFx', kind:'frightened', side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId}); })); }
  }
  function f3Count(key){ const n = Math.round(Number(rules[key + 'Count']) || 1); return Math.max(1, Math.min(3, n)); }
  const FUNKY_SPORES = ['blue', 'pink', 'green'];
  const VOLCANO_LEVELS = {verylow:[1,2,3], low:[10,12,14], medium:[20,22,24], even:[45,50,55], high:[60,65,70]};
  const LAVA_TIDE_FACTOR = 0.5;
  let volcanoRiseFrom = 2, cometRounds = 0;
  const VOLCANO_ORDER = ['verylow', 'low', 'medium', 'even', 'high'];
  let volcanoResetAt = null;
  function volcanoLevelAt(round){
    const top = rules.volcano; if(!VOLCANO_LEVELS[top] || volcanoResetAt == null) return top;
    const ti = VOLCANO_ORDER.indexOf(top), steps = Math.max(0, (Number(round)||0) - volcanoResetAt - 1);
    return ti < 0 ? top : VOLCANO_ORDER[Math.min(ti, steps)];
  }
  function volcanoOn(){ return !!(VOLCANO_LEVELS[rules.volcano] || rules.lavaTideChance != null || rules.petrifyChance != null || rules.eruptionChance != null); }
  function volcanoChances(round){
    if(!volcanoOn()) return null;
    const lv = volcanoLevelAt(round), t = VOLCANO_LEVELS[lv] || [0, 0, 0], up = lv === 'even' && rules.volcano === 'even' ? 2 * Math.max(0, (Number(round)||0) - volcanoRiseFrom) : 0;
    const pick = (ov, base, f)=> Math.max(0, Math.min(100, (ov != null && ov !== '') ? (Number(ov)||0) : (base ? (base + up) * (f || 1) : 0)));
    return {lavaTide: pick(rules.lavaTideChance, t[0], LAVA_TIDE_FACTOR), petrify: pick(rules.petrifyChance, t[1]), eruption: pick(rules.eruptionChance, t[2])};
  }
  function tideSpoutTick(players, round, sideOf, stats, events){
    const cols = {1: combatColumnsOf(players[1]), 2: combatColumnsOf(players[2])};
    const keys = [...new Set([...Object.keys(cols[1]), ...Object.keys(cols[2])].map(Number))].sort((x, y)=> x - y);
    if(!keys.length) return;
    const col = keys[Math.floor(rnd()*keys.length)];
    const tideIn = false;
    if(recordEvents && events) events.push({type:'fieldTick', field:'tideSpout', col, round, tideIn});
    let hurt = false;
    coinIds().forEach(pid=>{ const en = cols[pid][col], c = en && en.kind === 'card' ? en.card : null;
      if(!c || c.gap || !(c.hp > 0) || c.cageOf) return;
      c.wait = (c.wait||0) + 1; let dmg = 0;
      let mods; if(!isTide(c)){ const hp0 = c.hp; damageCardFlat(c, 1, 'water'); dmg = Math.max(0, hp0 - c.hp); hurt = true; mods = dnModsFor(c.uid); }
      if(recordEvents && events) events.push({type:'wash', spout:true, side:sideOf(pid), targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId, dmg, col, mods}); settleFalls(players, sideOf, stats, events);   });
    if(hurt) removeDeadCards(players, sideOf, {}, stats, events);
  }
  function volcanoTick(players, round, sideOf, stats, events, paused){
    const o = rules.enemyOre; const P2 = players[2];
    if(o && P2){ if(o.stone) addOre(P2, 'stone', o.stone); if(o.metal && round % Math.max(1, o.metalEvery||2) === 0) addOre(P2, 'metal', o.metal); }
    const heatProof = c=>{ const d = CARD_DEFS[c.defId] || {}, er = (d.effects && d.effects.resist) || []; return (d.resist||[]).includes('heat') || (d.resist||[]).includes('fire') || er.includes('heat') || er.includes('fire'); };
    const groundProof = (c, pid, hz)=> heatProof(c) || climbsPast(c, sideOf(pid), hz, events);
    let burnt = false;
    [1,2].forEach(pid=>{ const pl = players[pid]; if(pl) allBoardCards(pl).forEach(c=>{ if(c && c.petrified && !(c.petrifyLeft > 0)) c.petrified = false; }); });
    if(paused) return;
    const erupt = (n, ground)=> coinIds().forEach(pid=>{ const cs = allLive(players[pid]).filter(c=> !groundProof(c, pid, ground ? 'scorched' : 'eruption')); if(!cs.length) return;
      const c = cs[Math.floor(rnd()*cs.length)]; const hp0 = c.hp; damageCardFlat(c, n, 'heat'); burnt = true;
      if(recordEvents && events) events.push({type:'fieldTick', field: ground ? 'scorched' : 'eruption', side:sideOf(pid), uid:c.uid, defId:c.defId, dmg:Math.max(0, hp0 - c.hp), mods:dnModsFor(c.uid)});
      settleFalls(players, sideOf, stats, events);   });
    const scorchSweep = ()=>{ const cols = {1: combatColumnsOf(players[1]), 2: combatColumnsOf(players[2])};
      const keys = [...new Set([...Object.keys(cols[1]), ...Object.keys(cols[2])].map(Number))].sort((x, y)=> x - y);
      if(recordEvents && events) events.push({type:'fieldTick', field:'wildfireSweep', round, cols: keys, dmg: VOLCANO_EVERY});
      const seen = new Set();
      keys.forEach(col=> coinIds().forEach(pid=>{ const en = cols[pid][col], c = en && en.kind === 'card' ? en.card : null;
        if(!c || c.gap || !(c.hp > 0) || c.cageOf || groundProof(c, pid, 'wildfire') || seen.has(c)) return; seen.add(c);
        const hp0 = c.hp; damageCardFlat(c, VOLCANO_EVERY, 'heat'); burnt = true;
        if(recordEvents && events) events.push({type:'fieldTick', field:'wildfire', side:sideOf(pid), uid:c.uid, defId:c.defId, dmg:Math.max(0, hp0 - c.hp), col, mods:dnModsFor(c.uid)}); settleFalls(players, sideOf, stats, events);   })); };
    if(cometRounds > 0 && round > 1){
      cometRounds -= 1;
      if(recordEvents && events) events.push({type:'fieldTick', field:'cometRain', round, left: cometRounds});
      coinIds().forEach(pid=> allLive(players[pid]).filter(c=> !c.cageOf && !climbsPast(c, sideOf(pid), 'comet', events)).forEach(c=>{ if(!(c.hp > 0)) return;   const n = VOLCANO_HIT, hp0 = c.hp; damageCardFlat(c, n, 'heat'); burnt = true;
        if(recordEvents && events) events.push({type:'fieldTick', field:'comet', side:sideOf(pid), uid:c.uid, defId:c.defId, roll:n, dmg:Math.max(0, hp0 - c.hp), mods:dnModsFor(c.uid)}); settleFalls(players, sideOf, stats, events);   }));
    }
    const vc = round > 1 ? volcanoChances(round) : null;
    if(vc){
      const roll = p=> p >= 100 || (p > 0 && rnd()*100 < p);
      const lava = roll(vc.lavaTide), stone = roll(vc.petrify), boom = roll(vc.eruption);
      if(lava){ const cols = {1: combatColumnsOf(players[1]), 2: combatColumnsOf(players[2])};
        const keys = [...new Set([...Object.keys(cols[1]), ...Object.keys(cols[2])].map(Number))].sort((x, y)=> x - y);
        if(keys.length){ const col = keys[Math.floor(rnd()*keys.length)];
          coinIds().forEach(pid=>{ const en = cols[pid][col], c = en && en.kind === 'card' ? en.card : null;
            if(!c || c.gap || !(c.hp > 0) || c.cageOf || isFlyingCard(c) || climbsPast(c, sideOf(pid), 'lavaTide', events)) return;
            const hp0 = c.hp; damageCardFlat(c, VOLCANO_SINGLE, 'heat'); burnt = true;
            if(recordEvents && events) events.push({type:'fieldTick', field:'lavaTide', side:sideOf(pid), uid:c.uid, defId:c.defId, dmg:Math.max(0, hp0 - c.hp), col, mods:dnModsFor(c.uid)}); settleFalls(players, sideOf, stats, events);   }); } }
      if(stone) [1,2].forEach(pid=>{ const cs = allLive(players[pid]).filter(c=> !c.cageOf && !climbsPast(c, sideOf(pid), 'petrify', events)); if(!cs.length) return;
        const c = cs[Math.floor(rnd()*cs.length)]; c.petrified = true;
        if(recordEvents && events) events.push({type:'fieldTick', field:'petrify', side:sideOf(pid), uid:c.uid, defId:c.defId}); });
      if(boom){ erupt(volcanoSingleHit(rules.eruption));
        volcanoRiseFrom = round + 1; cometRounds = 3;
        if(VOLCANO_LEVELS[rules.volcano]){ volcanoResetAt = round; volcanoRiseFrom = round + 1 + Math.max(0, VOLCANO_ORDER.indexOf(rules.volcano)); }
        if(recordEvents && events) events.push({type:'fieldTick', field:'eruptionReset', round, comets:3});
        if(rules.ashyAfterEruption){ ashyUntil = turnNo + 3; if(recordEvents && events) events.push({type:'fieldTick', field:'ashy', round, until: ashyUntil, rounds:4}); } }
    } else {
      if(Number(rules.eruption) > 0 && round > 1 && !volcanoOn() && !rules.wildfire) erupt(VOLCANO_EVERY, true);
    }
    if(rules.wildfire && round > 1) scorchSweep();
    coinIds().forEach(pid=>{ const pl = players[pid]; if(!pl) return;
      liveRowsOf(pl).forEach(src=>{ const k = Number(((CARD_DEFS[src.defId]||{}).effects||{}).immolation)||0; if(!(k > 0) || !(src.hp > 0)) return;
        const order = rowOrderOf(pl, src), i = order.indexOf(src), hits = [];
        adjacentOf(pl, src).forEach(c=>{ if(c && c.hp > 0) hits.push([pid, c]); });
        const opp = opposingCardOf(players, pid, src); if(opp && opp.card && opp.card.hp > 0) hits.push([otherId(pid), opp.card]);
        hits.forEach(([tp, c])=>{ if(heatProof(c) || !(c.hp > 0) || !(src.hp > 0)  ) return; damageCardFlat(c, k, 'heat'); burnt = true;
          if(recordEvents && events) events.push({type:'fieldTick', field:'immolation', side:sideOf(tp), uid:c.uid, defId:c.defId, dmg:k, srcUid:src.uid, srcDefId:src.defId, mods:dnModsFor(c.uid)}); settleFalls(players, sideOf, stats, events);   }); }); });
    [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl) return;
      liveRowsOf(pl).forEach(src=>{ const k = Number(effectsOf(src).irradiated)||0; if(!(k > 0) || !(src.hp > 0)) return;
        const order = rowOrderOf(pl, src), i = order.indexOf(src), hits = [];
        adjacentOf(pl, src).forEach(c=>{ if(c && !c.gap && c.hp > 0) hits.push([pid, c, k]); });
        const opp = opposingCardOf(players, pid, src); if(opp && opp.card && !opp.card.gap && opp.card.hp > 0) hits.push([otherId(pid), opp.card, k]);
        hits.push([pid, src, 1]);
        hits.forEach(([tp, c, n])=>{ const got = irradiate(c, n); if(!got) return;
          if(recordEvents && events) events.push({type:'fieldTick', field:'irradiated', side:sideOf(tp), uid:c.uid, defId:c.defId, tokens:got, total:c.irradiation, srcUid:src.uid, srcDefId:src.defId, self: c === src}); }); }); });
    if(irradiationTick(players, sideOf, events, stats)) burnt = true;
    if(burnt) removeDeadCards(players, sideOf, {}, stats, events);
  }
  function fogMiss(attCard, defCard){
    const fog = !!field && field.id === 'fog'; if(!attCard || !(fog || zoneN(defCard, 'mist'))) return false;
    const d = CARD_DEFS[attCard.defId]; if(d && d.effects && d.effects.flying) return false;
    if(tileN(ownerPidOfCard(attCard), attCard, 'highGround')) return false;
    return rnd() < (fog && Number(rules.fogOdds) > 0 ? Math.min(100, Number(rules.fogOdds)) / 100 : 1/3);
  }
  let curPlayers = null;
  const curses = {};
  function cellKeyOf(players, pid, c){
    const pl = players && players[pid]; if(!pl || !c) return null;
    if(slotMode && c.slot != null) return pid + ':s' + c.slot;
    for(const lane of ['left','center','right']){ const i = pl.row[lane].indexOf(c); if(i >= 0) return pid + ':' + lane + i; }
    return null;
  }
  function curseCell(players, pid, c, n, events){
    const k = cellKeyOf(players, pid, c); if(!k || !(n > 0)) return;
    curses[k] = (curses[k]||0) + n;
    if(recordEvents && events) events.push({type:'curse', cell:k, total:curses[k], targetUid:c.uid, targetDefId:c.defId, slot:c.slot, pid});
  }
  function getCurses(){ return Object.assign({}, curses); }
  const ENG30_KEYS = ['consecration', 'desecration'];
  function eng30N(c, k){ const v = effectsOf(c)[k]; if(!v) return 0; const n = Math.round(Number(v)); return v === true || !(n > 0) ? 1 : n; }
  function eng30SideN(pl, k){ let n = 0; if(pl && pl.row) allBoardCards(pl).forEach(c=>{ if(c && !c.gap && c.hp > 0 && !c.cageOf && c.kind !== 'hq') n = Math.max(n, eng30N(c, k)); }); return n; }
  function eng30Ground(players){
    players = players || curPlayers; const out = {exalted:{1:0, 2:0}, cursed:{1:0, 2:0}, cancelled:false, consecration:{1:0, 2:0}, desecration:{1:0, 2:0}};
    if(!players) return out;
    [1, 2].forEach(pid=>{ out.consecration[pid] = eng30SideN(players[pid], 'consecration'); out.desecration[pid] = eng30SideN(players[pid], 'desecration'); });
    const con = out.consecration[1] || out.consecration[2], des = out.desecration[1] || out.desecration[2];
    if(con && des){ out.cancelled = true; return out; }
    out.exalted[1] = out.consecration[1]; out.exalted[2] = out.consecration[2];
    out.cursed[2] = out.desecration[1]; out.cursed[1] = out.desecration[2];
    return out;
  }
  function eng30ExaltTick(players, sideOf, stats, events){
    const g = eng30Ground(players); if(!g.exalted[1] && !g.exalted[2]) return;
    let hurt = false;
    [1, 2].forEach(pid=>{ const pl = players[pid], n = g.exalted[pid]; if(!pl || !(n > 0) || !inUpkeep(pl)) return;
      allBoardCards(pl).forEach(c=>{ if(!c || c.gap || !(c.hp > 0) || c.kind === 'hq' || c.cageOf || relictOf(c)) return;
        const h = applyHeal(c, n, sideOf(pid), events); if(!(c.hp > 0)) hurt = true;
        if(h > 0 && recordEvents && events) events.push({type:'exaltTick', side:sideOf(pid), uid:c.uid, defId:c.defId, heal:h}); }); });
    if(hurt) removeDeadCards(players, sideOf, {}, stats, events);
  }
  let perishedTotal = 0;
  function darkPerTurn(pl){ return 1 + (pl.darkBonus||0); }
  function ritualProgress(pl, card){
    const def = CARD_DEFS[card.defId], r = def && def.effects && def.effects.ritual; if(!r || !card.ritualBase) return null;
    const b = card.ritualBase;
    return {perished:[Math.max(0, perishedTotal - b.p), r.perished||0], drawn:[Math.max(0, (pl.drawnTotal||0) - b.d), r.drawn||0], castleDamage:[Math.max(0, (pl.castleDealt||0) - b.c), r.castleDamage||0]};
  }
  function ritualMet(pl, card){
    if(card.ritualDone) return true; const pr = ritualProgress(pl, card); if(!pr) return true;
    const met = Object.values(pr).every(([have, need])=> have >= need); if(met) card.ritualDone = true; return met;
  }
  function inRitual(c, players){ if(!c || !c.ritualBase || c.ritualDone || !(c.hp > 0)) return false;
    const ps = players || curPlayers, pl = ps && [ps[1], ps[2]].find(p=> p && rowsUnitsOf(p).includes(c)); return pl ? !ritualMet(pl, c) : true; }
  function ritualOut(cols){ if(!cols || !Object.keys(cols).some(k=> cols[k] && inRitual(cols[k].card))) return cols;
    const m = {}; Object.getOwnPropertyNames(cols).forEach(k=>{ if(!(cols[k] && inRitual(cols[k].card))) Object.defineProperty(m, k, Object.getOwnPropertyDescriptor(cols, k)); }); return m; }
  const derivedDefs = {}; let derivedSeq = 0;
  const BLUDGEON_BREAKS = [
    {key:'armor', has:(c, e)=> Math.max(0, (Number(e.armor)||0) - (c.armorLoss||0)) > 0, br:(c, e)=>{ c.armorLoss = Number(e.armor)||0; }},
    {key:'flying', has:(c, e)=> !!e.flying, br:c=> deriveDef(c, {flying:false})},
    {key:'swimmer', has:(c, e)=> !!e.swimmer, br:c=> deriveDef(c, {swimmer:false})},
    {key:'burrow', has:(c, e)=> !!e.burrow, br:c=> deriveDef(c, {burrow:false})},
  ];
  const BLUDGEON_KEEP = new Set(['tide', 'tideGrant', 'diurnal', 'nocturnal', 'crepuscular', 'crepuscularGrant'  , 'leader', 'token', 'structure', 'growth', 'ghost', 'supreme']);
  function bludgeonHit(att, c, side, targetSide, events){
    const e = (CARD_DEFS[c.defId] || {}).effects || {};
    const lost = Math.min(1, Math.max(0, c.atk||0)); if(lost){ c.atk -= lost; c.baseAtk = Math.max(0, (c.baseAtk||0) - lost); }
    const defs = BLUDGEON_BREAKS.filter(b=> b.has(c, e)).map(b=> ({key:b.key, br:()=> b.br(c, e)}));
    const other = irrAbilities(c).filter(ab=> !BLUDGEON_KEEP.has(ab.key) && !BLUDGEON_BREAKS.some(b=> b.key === ab.key) && ab.key !== 'resist' && ab.key !== 'weakness')
      .map(ab=> ({key: ab.key === 'triggers' ? 'trigger' : ab.key, br:()=>{ const patch = {};
        if(ab.key === 'triggers'){ patch.triggers = (Array.isArray(e.triggers) ? e.triggers : []).filter((t, i)=> i !== ab.i); }
        else { patch[ab.key] = false; (IRR_COMPANION[ab.key] || []).forEach(k=> patch[k] = false); }
        patchUnitDef(c, patch); }}));
    const can = defs.concat(other);
    const b = can.length ? can[Math.floor(rnd()*can.length)] : null; if(b) b.br();
    if(!b && !lost) return;
    if(recordEvents && events) events.push({type:'statusFx', kind:'bludgeon', broke: b ? b.key : null, atkLost: lost, side, attDefId:att.defId, attUid:att.uid, targetSide, targetDefId:c.defId, targetUid:c.uid});
  }
  function relayoutRow(pl){
    const all = allBoardCards(pl);
    pl.row.center = all.filter(c=> c.slot === 0);
    pl.row.left = all.filter(c=> c.slot < 0).sort((a, b)=> Math.abs(a.slot) - Math.abs(b.slot));
    pl.row.right = all.filter(c=> c.slot > 0).sort((a, b)=> a.slot - b.slot);
  }
  function waveNOf(e){ const v = e && e.wave; return Math.max(1, Math.round(Number(e && e.waveN) || (typeof v === 'number' ? v : 1) || 1)); }
  function waveHit(players, sideOf, attPid, att, t, events, stats, killCredit){
    const tpid = otherId(attPid), pl = players[tpid], fx = effectsOf(att), v = fx.wave;
    if(!pl || !t || !(t.hp > 0) || stuckFast(t, sideOf(tpid), 'push', events) || t.cageOf || !v) return null;
    let dir = v === 'left' ? -1 : v === 'right' ? 1 : 0;
    if(v === 'alternate'){ att.waveFlip = !att.waveFlip; dir = att.waveFlip ? -1 : 1; }
    const ev = {type:'wave', side:sideOf(attPid), attUid:att.uid, attDefId:att.defId, targetSide:sideOf(tpid), targetUid:t.uid, targetDefId:t.defId, moves:[], blocked:false, slotMode};
    return washPush(players, sideOf, tpid, t, waveNOf(fx), dir, ev, events, stats, killCredit);
  }
  const WASH_INWARD = 0.55;
  function washDir(pos, mid){ if(pos === mid) return rnd() < .5 ? -1 : 1; const inward = pos > mid ? -1 : 1; return rnd() < WASH_INWARD ? inward : -inward; }
  function washPush(players, sideOf, tpid, t, n, dir, ev, events, stats, killCredit){
    const pl = players[tpid]; n = Math.max(1, Math.round(Number(n) || 1)); ev.n = n;
    sk3Wash(t, n, sideOf(tpid), events);
    let crashInto = null;
    const live = c=> !!(c && c.hp > 0 && !c.gap);
    const tRow = slotMode ? reserveRowOf(pl, t) : 0, rowMap = tRow ? pl.reserve[tRow - 1] : null;
    if(slotMode){
      syncSlots(players[1]); syncSlots(players[2]);
      const edge = Math.max(1, ...[1,2].flatMap(pid=> players[pid] ? (tRow ? rowsUnitsOf(players[pid]) : allBoardCards(players[pid])).filter(c=> c.hp > 0 && !c.gap).map(c=> Math.abs(c.slot)) : []));
      const s0 = t.slot, occ = new Map((tRow ? Object.values(rowMap).filter(c=> c && !c.gap)   : allBoardCards(pl).filter(live)).filter(c=> c !== t).flatMap(c=> unitSlots(c).map(sl=> [sl, c])));
      const frontier = edge + 1;
      const ride = w=>{ let s = s0; for(let k = 0; k < n; k++){ const d = s + w; if(Math.abs(d) > frontier) return {to:s, hit:null}; const o = occ.get(d); if(o) return {to:s, hit:o}; s = d; } return {to:s, hit:null}; };
      const first = dir || washDir(s0, 0); let way = first, r = ride(way);
      if(!dir && r.to === s0 && !r.hit){ way = -first; r = ride(way); if(r.to !== s0 || r.hit) ev.bounced = true; else way = first; }
      ev.dir = way < 0 ? 'left' : 'right';
      if(r.hit){ crashInto = r.hit; ev.crashUid = r.hit.uid; }
      if(r.to !== s0){ t.slot = r.to; ev.moves.push({uid:t.uid, from:s0, to:r.to}); ev.cols = Math.abs(r.to - s0); if(tRow){ delete rowMap[s0]; rowMap[r.to] = t; ev.row = tRow; } else relayoutRow(pl); }
      else if(crashInto) ev.cols = 0;
      else { ev.blocked = true; if(!dir){ ev.bob = true; ev.touchUids = [s0 - 1, s0 + 1].map(s=> occ.get(s)).filter(Boolean).map(c=> c.uid); } }
    } else {
      const order = physicalRowOrder(pl), i = order.indexOf(t);
      const first = dir || (i < 0 ? 1 : washDir(i, (order.length - 1) / 2)); let way = first, nb = i < 0 ? null : order[i + way];
      if(!dir && i >= 0 && !live(nb)){ way = -first; nb = order[i + way]; if(live(nb)) ev.bounced = true; else way = first; }
      ev.dir = way < 0 ? 'left' : 'right';
      if(live(nb)){ crashInto = nb; ev.crashUid = nb.uid; ev.cols = 0; }
      else { ev.blocked = true; if(!dir){ ev.bob = true; ev.touchUids = []; } }
    }
    if(recordEvents && events) events.push(ev);
    if(crashInto && t.hp > 0 && crashInto.hp > 0){
      const sd = sideOf(tpid), h1 = t.hp, h2 = crashInto.hp, d1 = damageCardFlat(t, n, 'impact'), m1 = dnModsFor(t.uid), d2 = damageCardFlat(crashInto, n, 'impact'), m2 = dnModsFor(crashInto.uid);
      ensureStat(stats || {}, sd, t.defId).taken += d1; ensureStat(stats || {}, sd, crashInto.defId).taken += d2;
      if(recordEvents && events) events.push({type:'washCrash', side:sd, uid:t.uid, defId:t.defId, otherUid:crashInto.uid, otherDefId:crashInto.defId, n, dmg:d1, otherDmg:d2, mods:m1, otherMods:m2});
      const book = killCredit || {};
      if(ev.attUid != null && ev.attDefId) [[t, h1], [crashInto, h2]].forEach(([c, h0])=>{ if(h0 > 0 && c.hp <= 0){
        noteKiller(c, ev.attUid, ev.attDefId); (book[c.uid] = book[c.uid] || new Set()).add(statKey(ev.side, ev.attDefId)); } });
      if(!killCredit) removeDeadCards(players, sideOf, book, stats || {}, events); }
    if(ev.cols > 0 && t.hp > 0) runCustomTriggers(players, sideOf, tpid, t, CARD_DEFS[t.defId], 'onMove', stats || {}, events, {movedCard: t});
    return ev;
  }
  function deriveDef(card, grant){
    const base = CARD_DEFS[card.defId]; const id = (base.derivedFrom || base.id) + '~dv' + (++derivedSeq);
    const eff = Object.assign({}, base.effects||{}, grant);
    ['resist', 'immune'].forEach(k=>{ if(Array.isArray(grant && grant[k]) && Array.isArray(base.effects && base.effects[k])) eff[k] = [...new Set([...base.effects[k], ...grant[k]])]; });
    CARD_DEFS[id] = derivedDefs[id] = Object.assign({}, base, {id, derivedFrom: base.derivedFrom || base.id, printedFrom: base.printedFrom || base.id, effects: eff});
    card.defId = id; return id;
  }
  const ACTIONS = rules.quietContemplation ? 1 : Math.max(1, Math.round(Number(rules.actions)||1));
  function markPlayed(pl){
    if(pl.playsTurn !== turnNo){ pl.playsTurn = turnNo; pl.playsThisTurn = 0; }
    pl.playsThisTurn += 1;
    pl.playedThisTurn = pl.playsThisTurn >= ACTIONS;
  }
  function isTinyDef(d){ return !!(d && d.effects && d.effects.tiny && !d.cardType && !d.field); }
  function isHugePlayDef(d){ return !!(d && d.effects && d.effects.huge && !isTinyDef(d)); }
  function hugeLockTurn(players, sideOf, events){
    [1, 2].forEach(pid=>{ const pl = players[pid]; if(!pl) return; pl.hugeLock = false;
      const k = Math.max(0, Math.round(Number(pl.hugeOwed) || 0)); if(!k) return;
      const gorge = !!pl.gorgeOwed; pl.gorgeOwed = false;
      pl.hugeOwed = 0; pl.playsTurn = turnNo; pl.playsThisTurn = Math.min(ACTIONS, k); pl.playedThisTurn = pl.playsThisTurn >= ACTIONS; pl.hugeLock = true;
      const h = pl.hugeOwedUid != null ? allBoardCards(pl).find(c=> c && c.uid === pl.hugeOwedUid) : null, did = h ? h.defId : (pl.hugeOwedDefId || null);
      if(recordEvents && events) events.push({type:'statusFx', kind:'hugeLock', side:sideOf(pid), attUid: h ? h.uid : null, attDefId: did, targetSide:sideOf(pid), targetUid: h ? h.uid : null, targetDefId: did, amount: pl.playsThisTurn, left: Math.max(0, ACTIONS - pl.playsThisTurn), gorge: gorge || undefined}); }); }
  const SECOND_PLAYER_SHIELD = 1;
  function secondPlayerBonus(n){ return {cards:0, life:0, lumber:0, shield:SECOND_PLAYER_SHIELD}; }
  function applySecondPlayerBonus(pl, side, stats, events){
    const b = secondPlayerBonus(ACTIONS);
    if(pl && pl.hq && b.shield > 0) pl.hq.shield = (pl.hq.shield || 0) + b.shield;
    return b;
  }
  function aiDevourPlan(ai, cardValue){
    if(!ai || ai.playedThisTurn || !(ai.hand && ai.hand.length > 1)) return null;
    const dvs = allLive(ai).filter(c=> !c.devoured && !c.cageOf && c.hp > 2 && CARD_DEFS[c.defId] && CARD_DEFS[c.defId].effects && CARD_DEFS[c.defId].effects.devour);
    if(!dvs.length) return null;
    const dv = dvs.sort((a, b)=> (b.hp - a.hp) || ((b.atk||0) - (a.atk||0)) || (a.uid - b.uid))[0], g = CARD_DEFS[dv.defId].effects.devour || {};
    const gain = (g.attack||0) + (g.health||0) * 0.45 + ((g.grant && typeof g.grant === 'object') ? Object.keys(g.grant).length * 1.5 : 0);
    if(!(gain > 0)) return null;
    const can = h=> { try{ return canPlay(ai, h.defId, h.uid); }catch(e){ return false; } };
    const isLead = h=> { const d = CARD_DEFS[h.defId] || {}; return !!(d.effects && d.effects.leader) || !!(ai.reserveLeaders && ai.reserveLeaders.includes(h.defId)); };
    const pool = ai.hand.filter(h=> CARD_DEFS[h.defId] && !isLead(h)); if(!pool.length) return null;
    const food = pool.slice().sort((a, b)=> (can(a) - can(b)) || (cardValue(a.defId) - cardValue(b.defId)) || (a.uid - b.uid))[0];
    const playable = ai.hand.filter(h=> h !== food && can(h)), best = playable.reduce((m, h)=> Math.max(m, cardValue(h.defId)), 0);
    const go = !playable.length || gain >= best || (ai.hand.length >= 4 && gain >= best * 0.5);
    return go ? {dv, food, gain, best} : null;
  }
  function devour(players, sideOf, pid, targetUid, handUid, stats, events){
    const pl = players[pid]; if(!pl || pl.playedThisTurn || (pl.skipTurns||0) > 0) return false;
    const tgt = allLive(pl).find(c=> c.uid===targetUid); const dv = tgt && CARD_DEFS[tgt.defId].effects && CARD_DEFS[tgt.defId].effects.devour;
    if(!dv || tgt.devoured) return false;
    const idx = pl.hand.findIndex(h=> h.uid===handUid); if(idx < 0) return false;
    const [h] = pl.hand.splice(idx, 1); pl.graveyard.push({defId:h.defId}); markPlayed(pl);
    fireOnSacrifice(players, sideOf, pid, null, h.defId, stats, events, 'devour');
    const a = dv.attack||0, hp = dv.health||0;
    tgt.atk += a; tgt.baseAtk += a; tgt.hp += hp; tgt.maxHp += hp; tgt.devoured = true;
    if(dv.grant && typeof dv.grant==='object') deriveDef(tgt, dv.grant);
    ensureStat(stats, sideOf(pid), h.defId).played++;
    if(recordEvents && events) events.push({type:'devour', side:sideOf(pid), uid:tgt.uid, defId:tgt.defId, eatenDefId:h.defId, attack:a, health:hp, grant: dv.grant || null});
    eng33Envenom({defId:h.defId, uid:h.uid}, tgt, eng33PoisonousN(CARD_DEFS[h.defId]), sideOf(pid), sideOf(pid), events);
    return true;
  }
  function canEquip(pl, handUid, targetUid){
    if(!pl || pl.playedThisTurn || (pl.skipTurns||0) > 0) return false;
    const h = pl.hand.find(x=> x.uid===handUid); const eq = h && CARD_DEFS[h.defId]; if(!eq || eq.cardType !== 'equipment') return false;
    const tgt = allLive(pl).find(c=> c.uid===targetUid); if(!eqCarrier(tgt)) return false;
    return costOfCard(h.defId) <= pl.lumber;
  }
  function equip(players, sideOf, pid, targetUid, handUid, stats, events){
    const pl = players[pid]; if(!canEquip(pl, handUid, targetUid)) return false;
    const idx = pl.hand.findIndex(h=> h.uid===handUid); const [h] = pl.hand.splice(idx, 1);
    const tgt = allLive(pl).find(c=> c.uid===targetUid);
    pl.lumber -= costOfCard(h.defId); pearlSettle(pl); markPlayed(pl); pl.cardsPlayedEver = (pl.cardsPlayedEver||0) + 1;
    eqMeet(players, sideOf, pid, tgt, h.defId, events, 'onto');
    ensureStat(stats, sideOf(pid), h.defId).played++;
    return true;
  }
  function sacrificeSummon(players, sideOf, pid, handUid, fodderUid, stats, events){
    const pl = players[pid]; const h = pl.hand.find(x=> x.uid===handUid); const def = h && CARD_DEFS[h.defId];
    if(!def || !def.darkSummon) return false;
    const fod = allLive(pl).find(c=> c.uid===fodderUid); const n = fod && Number((CARD_DEFS[fod.defId].effects||{}).sacrifice);
    if(!(n > 0) || !canPlay(pl, h.defId, handUid, n)) return false;
    const slot = fod.slot, lane = ['left','center','right'].find(l=> pl.row[l].includes(fod));
    fod.hp = 0; fod.sacrificed = true;
    if(recordEvents && events) events.push({type:'sacrifice', side:sideOf(pid), uid:fod.uid, defId:fod.defId, forDefId:h.defId, discount:n});
    fireOnSacrifice(players, sideOf, pid, fod, fod.defId, stats, events, 'sacrifice');
    removeDeadCards(players, sideOf, {}, stats, events);
    return placeCard(players, sideOf, pid, handUid, slotMode && slot != null ? slot : (lane==='center' ? 'left' : lane), stats, events, {discount:n});
  }
  function fireOnSacrifice(players, sideOf, pid, card, defId, stats, events, how){
    const def = CARD_DEFS[defId]; if(!def || !def.effects || !Array.isArray(def.effects.triggers) || !def.effects.triggers.some(t=> t.on==='onSacrifice')) return false;
    const src = card || Object.assign(makeBoardCard(defId), {phantom:true});
    if(recordEvents && events) events.push({type:'statusFx', kind:'sacrificed', how, side:sideOf(pid), attUid:src.uid, attDefId:defId, targetUid:src.uid, targetDefId:defId, fromHand:!card});
    runCustomTriggers(players, sideOf, pid, src, def, 'onSacrifice', stats || {}, events);
    return true;
  }
  function cageHpForLevel(lv){ const L = Math.max(0, Math.min(10, Math.round(lv||0))); return L===0 ? 5 : L===10 ? 25 : 4 + 2*L; }
  function placeCage(players, sideOf, hostPid, ownerPid, slot, leaderDefId, hp, events){
    if(!slotMode || !CARD_DEFS[leaderDefId]) return null;
    if(!CARD_DEFS.__cage) CARD_DEFS.__cage = derivedDefs.__cage = {id:'__cage', name:'Cage', icon:'⛓️', attack:0, health:hp, wait:0, cost:0, token:true, effects:{}};
    const host = players[hostPid]; const c = makeBoardCard('__cage');
    c.hp = c.maxHp = hp; c.atk = c.baseAtk = 0; c.wait = 0; c.cageOf = leaderDefId; c.cageOwner = ownerPid;
    putInSlot(host, c, slot);
    if(recordEvents && events) events.push({type:'cage', side:sideOf(hostPid), uid:c.uid, owner:sideOf(ownerPid), leaderDefId, hp, slot});
    return c;
  }
  function canCastFromExile(pl, defId){ const d = CARD_DEFS[defId]; const b = d && d.effects && Number(d.effects.beware); return b > 0 && (pl.devilry||0) >= b && canPlay(pl, defId, null); }
  function castFromExile(players, sideOf, pid, exileIndex, side, stats, events){
    const pl = players[pid]; const e = pl.exile[exileIndex]; if(!e || !canCastFromExile(pl, e.defId)) return false;
    const h = {uid:uidCounter++, defId:e.defId}; pl.exile.splice(exileIndex, 1); pl.hand.push(h);
    if(recordEvents && events) events.push({type:'beware', side:sideOf(pid), defId:e.defId, darkness:pl.devilry});
    if(placeCard(players, sideOf, pid, h.uid, side, stats, events)) return true;
    pl.hand.splice(pl.hand.indexOf(h), 1); pl.exile.splice(exileIndex, 0, e); return false;
  }
  function swarmTypeKeys(d){ const key = t=> TAXONOMY ? TAXONOMY.key(t) : String(t).trim().toLowerCase(), out = new Set();
    ((d && d.archetypes) || []).forEach(t=>{ if(TAXONOMY) TAXONOMY.ancestors(t).forEach(x=> out.add(x)); else out.add(key(t)); }); return out; }
  function swarmTypeIsAny(d, list){ const key = t=> TAXONOMY ? TAXONOMY.key(t) : String(t).trim().toLowerCase(); const s = swarmTypeKeys(d), e = (d && d.effects) || {};
    return [...list].some(T=>{ const k = String(T).startsWith('skill:') ? T.slice(6) : ''; return k ? !!(e[k] || e[k + 'Grant']) : s.has(key(T)); }); }
  function swarmTypeShares(a, b){ const key = t=> TAXONOMY ? TAXONOMY.key(t) : String(t).trim().toLowerCase();
    const sa = swarmTypeKeys(a), sb = swarmTypeKeys(b); return ((a && a.archetypes) || []).some(t=> sb.has(key(t))) || ((b && b.archetypes) || []).some(t=> sa.has(key(t))); }
  function swarmBonus(card){
    const def = card && CARD_DEFS[card.defId];
    if(!(def && def.effects && def.effects.swarm) || !curPlayers) return 0;
    const picked = Array.isArray(def.effects.swarm) && def.effects.swarm.length ? new Set(def.effects.swarm) : null;
    const per = typeof def.effects.swarm === 'number' ? Math.max(0, def.effects.swarm) : Math.max(1, Number(def.effects.swarmN) || 1);
    const mine = picked || new Set(def.archetypes || []), mimic = txChangeling(def); if(!mine.size && !mimic && !(curPlayers && [1,2].some(pid=> curPlayers[pid] && upkeepUnitsOf(curPlayers[pid]).some(c=> c!==card && c.hp>0 && ((CARD_DEFS[c.defId]||{}).effects||{}).growth)))) return 0;
    const spOf = d=> new Set(((d && d.species) || []).map(x=> String(x).toLowerCase())), mySp = def.effects.swarmSpecies && !picked ? spOf(CARD_DEFS[def.broodOf || def.derivedFrom] || def) : null;
    if(mySp && !mySp.size && !mimic) return 0;
    const bySkill = !!picked && [...picked].every(t=> String(t).startsWith('skill:'));
    const shares = c=>{ const d = CARD_DEFS[c.defId] || {}; return (!picked && mimic) || !!(d.effects && ((!bySkill && d.effects.changeling) || d.effects.growth)) || (!bySkill && txChangeling(d))   || (mySp ? [...spOf(CARD_DEFS[d.broodOf] || d)].some(x=> mySp.has(x)) || [...spOf(d)].some(x=> mySp.has(x)) : picked ? swarmTypeIsAny(d, picked) : swarmTypeShares(def, d)); };
    for(const pid of [1,2]){ const pl = curPlayers[pid]; if(!pl) continue; const all = [...pl.row.left, ...pl.row.center, ...pl.row.right];
      if(all.includes(card)) return all.filter(c=> c!==card && c.hp>0 && !c.cageOf && shares(c)).length * per * (card.boon === 'hiveChorus' ? 2 : 1); }
    return 0;
  }
  function swarmBonusFromAllies(card, allies){
    const def = card && CARD_DEFS[card.defId]; if(!(def && def.effects && def.effects.swarm)) return 0;
    const fake = {}; const cur0 = curPlayers; const pl = {row:{left: [], center: [], right: (allies || []).map(a=> Object.assign({hp: 1}, a)).filter(a=> a.uid !== card.uid).concat([card])}};
    fake[1] = pl; fake[2] = {row:{left:[], center:[], right:[]}}; curPlayers = fake;
    try{ return swarmBonus(card); } finally { curPlayers = cur0; } }
  function defianceBonus(card){
    const def = card && CARD_DEFS[card.defId]; const dv = def && def.effects && def.effects.defiance;
    if(!dv || !curPlayers) return 0;
    const types = new Set(Array.isArray(dv) ? dv : String(dv).split(',').map(x=> x.trim()).filter(Boolean)); if(!types.size) return 0;
    const per = Math.max(1, Number(def.effects.defianceN) || 1);
    for(const pid of [1,2]){ const pl = curPlayers[pid]; if(!pl) continue;
      if(rowsUnitsOf(pl).includes(card)){ const foe = curPlayers[otherId(pid)]; if(!foe) return 0;
        return allBoardCards(foe).filter(c=> c.hp>0 && !c.cageOf && txIsAny(CARD_DEFS[c.defId], types)).length * per; } }
    return 0;
  }
  function rageAtOf(e){ const r = Number(e && e.rageAt); return r > 0 && r < 1 ? r : 0.5; }
  function isRaging(card){
    const def = CARD_DEFS[card.defId];
    return !!(def.effects && def.effects.rage) && card.maxHp>0 && ((card.hp / card.maxHp) < (card.boon === 'wildRage' ? Math.max(0.75, rageAtOf(def.effects)) : rageAtOf(def.effects)) || !!card._rageOn);
  }
  function desperadoOn(card){ return !!(card && card.hp > 0 && card.maxHp > 0 && effectsOf(card).desperado && card.hp / card.maxHp <= 0.25); }
  function fragileNow(e, card){ return !!(e.fragile || (card && (card.brittle > 0 || desperadoOn(card)))); }
  const BACKSTAB_STATUSES = ['blind', 'frozen', 'asleep', 'confused', 'tipsy', 'staggered', 'paralyzed', 'bound', 'webbed'];
  function backstabEdge(att, attPid, t, tPid){
    if(!t || t.gap || !(t.hp > 0)) return false;
    if(t.stunned || t.petrified || BACKSTAB_STATUSES.some(k=> (Number(t[k]) || 0) > 0)) return 'status';
    if((Number(t.wait) || 0) > 0 || (Number(t.shocked) || 0) > 0 || (Number(t.exposed) || 0) > 0) return 'status';
    try{ if(sightMiss(t, tPid) > 0 && !(sightMiss(att, attPid) > 0)) return 'sight'; }catch(e){}
    return false;
  }
  function assaultOf(card){ const e = card && (CARD_DEFS[card.defId] || {}).effects; const v = e && e.assault; return v ? (v === true ? 2 : Math.max(0, Number(v) || 0)) : 0; }
  const LIEGE_DEFAULT = {assault: 2};
  function liegeOf(e){ return (e && e.liegeGrant && typeof e.liegeGrant === 'object' && Object.keys(e.liegeGrant).length) ? e.liegeGrant : LIEGE_DEFAULT; }
  function rageGrantFlips(players){ for(const pid of [1,2]){ const pl = players && players[pid]; if(!pl) continue;
    for(const c of upkeepUnitsOf(pl)){ if(!c || c.gap || !(c.hp > 0)) continue; const e = (CARD_DEFS[c._condBase || c.defId] || {}).effects || {};
      if(!(e.rage && e.rageGrant && typeof e.rageGrant === 'object')) continue; const gh = c._rageOn ? (grantStats(e.rageGrant)[1] || 0) : 0;
      if((c.maxHp > 0 && ((c.hp - gh) / Math.max(1, c.maxHp - gh)) < 0.5) !== !!c._rageOn) return true; } } return false; }
  function kingOnSide(pl, except){ return !!pl && upkeepUnitsOf(pl).some(c=> c && c !== except && !c.gap && c.hp > 0 && !c.cageOf && ((CARD_DEFS[c._condBase || c.defId] || {}).effects || {}).king); }
  function countEff(pl, key){ return pl ? upkeepUnitsOf(pl).filter(  c=> c && c.hp>0 && !c.cageOf && CARD_DEFS[c.defId] && CARD_DEFS[c.defId].effects && CARD_DEFS[c.defId].effects[key]).length : 0; }
  function addLumber(pl, n){ n = Number(n)||0; if(!pl || n <= 0) return n; const got = n + countEff(pl, 'lumberjack'); pl.lumber = (pl.lumber||0) + got; return got; }
  function addOre(pl, kind, n){ n = Number(n)||0; if(!pl || n <= 0) return n; const got = n + countEff(pl, 'heavyMetal'); pl[kind] = (pl[kind]||0) + got; return got; }
  function ownerPidOfCard(card){ if(!curPlayers) return 1; for(const pid of [1,2]){ const pl = curPlayers[pid]; if(pl && rowsUnitsOf(pl).includes(card)) return pid; } return 1; }
  function leaderOnBoard(pl, except){ return !!pl && allBoardCards(pl).some(c=> c && c !== except && c.hp > 0 && !c.cageOf && (c.isLeader || c.gladiatorLeader || (((CARD_DEFS[c.defId]||{}).effects)||{}).leader)); }
  function castleSwingAmt(att, base){ let n = Math.max(0, base + swarmBonus(att) + defianceBonus(att) + phaseBonus(att) + (att.inspired||0) + tideAtk(att) + firstBloodBonus(att) + (att.curse||0)   - chokeOf(att)); if(isRaging(att) && !quietOn()) n *= 2; if(att && att.boon){ n *= boonSwingFactor(att); boonHitNote(att); }   return n; }
  let firstBloodTaken = false, firstBloodEvents = null;
  function firstBloodBonus(att){
    const n = Number(rules.firstBlood)||0; if(!(n > 0) || firstBloodTaken || !att) return 0;
    const d = CARD_DEFS[att.defId]; if(!(d && d.effects && d.effects.quick)) return 0;
    firstBloodTaken = true;
    if(recordEvents && shieldEvents){ const pid = ownerPidOfCard(att); shieldEvents.push({type:'statusFx', kind:'firstBlood', side: shieldSideOf ? shieldSideOf(pid) : (pid===1?'A':'B'), attUid:att.uid, attDefId:att.defId, targetUid:att.uid, targetDefId:att.defId, amount:n}); }
    return n;
  }
  function eng37ShellAfter(card){ const d = CARD_DEFS[card && card.defId]; return !!(d && d.effects && d.effects.shellWhen === 'afterAttack'); }
  function eng37ShellAfterAttack(card){ if(card && eng37ShellAfter(card)) shellUp(card, true); }
  function eng37ShieldArmorOf(c){ if(!c || !(c.shield > 0)) return 0; const d = CARD_DEFS[c.defId], n = Number(d && d.effects && d.effects.shieldArmor) || 0; return n > 0 ? Math.round(n) : 0; }
  function shellUp(card, afterAttack){
    const d = CARD_DEFS[card.defId]; const n = Number(d && d.effects && d.effects.shell) || 0;
    if(!(n > 0) || !(card.hp > 0) || card.shellUntil != null) return false;
    if(!!afterAttack !== eng37ShellAfter(card)) return false;
    card.shellArmor = n; card.shellUntil = combatNo + (combatDepth > 0 ? 0 : 1);
    if(recordEvents && shieldEvents){ const pid = ownerPidOfCard(card); shieldEvents.push({type:'statusFx', kind:'shellUp', side: shieldSideOf ? shieldSideOf(pid) : (pid===1 ? 'A' : 'B'), attUid:card.uid, attDefId:card.defId, targetUid:card.uid, targetDefId:card.defId, amount:n, armorOnly:true  }); }
    return true;
  }
  function spendTempHp(card, dmg){
    if(card.tempHpR > 0 && dmg > 0){ const s1 = Math.min(card.tempHpR, dmg); card.tempHpR -= s1; dmg -= s1;
      if(recordEvents && shieldEvents) shieldEvents.push({type:'tempSoak', uid:card.uid, defId:card.defId, soaked:s1, left:card.tempHpR}); }
    if(card.tempHp > 0 && dmg > 0){ const s2 = Math.min(card.tempHp, dmg); card.tempHp -= s2; dmg -= s2;
      if(recordEvents && shieldEvents) shieldEvents.push({type:'tempSoak', pool:'shell', uid:card.uid, defId:card.defId, soaked:s2, left:card.tempHp}); }
    if(card.shield > 0 && dmg > 0){ const s3 = Math.min(card.shield, dmg); card.shield -= s3; dmg -= s3;
      if(recordEvents && shieldEvents) shieldEvents.push({type:'shieldSoak', uid:card.uid, defId:card.defId, soaked:s3, left:card.shield}); }
    return dmg; }
  function effectsOf(c){ return ((c && CARD_DEFS[c.defId]) || {}).effects || {}; }
  function computeSpeeds(players){
    [1,2].forEach(pid=>{ const pl = players && players[pid]; if(!pl || !pl.row) return;
      const cards = upkeepUnitsOf(pl), quick = new Set();
      if(cards.some(c=> c && !c.gap && c.hp > 0 && !c.cageOf && effectsOf(c).hasteAura)){
        cards.forEach(c=>{ if(!c || c.gap || !(c.hp > 0) || c.cageOf || !effectsOf(c).hasteAura) return; quick.add(c);
          adjacentOf(pl, c).forEach(n=>{ if(n && !n.gap && n.hp > 0) quick.add(n); }); });
      }
      cards.forEach(c=>{ if(!c || c.gap) return; const e = effectsOf(c);
        const v = (Number(e.speed)||0) + (FK_ON.aura.length ? fkAuraN(c, pid, 'speed') : 0);
        if(v || c.speed) c.speed = v;
        if(quick.has(c)) c._hasteQuick = true; else if(c._hasteQuick) c._hasteQuick = false; });
    });
  }
  const SHOT_SPEED = 2;
  const BLITZ_SPEED = 10;
  function swingSpeedOf(c){ const e = effectsOf(c); const quickNow = quickNowOf(c, e, combatNo);   const sp = Number(c && c.speed)||0; return e.blitz ? sp + BLITZ_SPEED : quickNow ? Math.max(sp, 2) : sp; }
  const POWDER_SPEED = -1;
  function shotSpeedOf(c, fam){ const e = effectsOf(c); return e.blitz ? BLITZ_SPEED : fam === 'powder' ? POWDER_SPEED : (fam === 'bolt' || (fam !== 'arrow' && BOLT_SHOT_KEYS.some(k=> e[k]))) ? SHOT_SPEED : 0; }
  const NOT_A_HIT = new Set(['poison', 'bleed', 'decay', 'curse', 'recoil']);
  function noteHit(card, dmg, dmgType){ if(card && dmg > 0 && !NOT_A_HIT.has(dmgType)) card.lastHitRound = combatNo + (combatDepth > 0 ? 0 : 1); }
  function cowerMode(c){ const v = effectsOf(c).cower; return !v ? null : (v === 'flee' ? 'flee' : (typeof v === 'number' && v > 0) ? 'armor' : 'shell'); }
  function cowerArmorOf(c){ if(!c || c.cowerRound !== combatNo || cowerMode(c) !== 'armor') return 0; return Math.max(0, Math.round(Number(effectsOf(c).cower) || 0)); }
  function shelledByCower(c){ return !!c && c.cowerRound === combatNo && cowerMode(c) === 'shell'; }
  function startCower(players, sideOf, events){
    [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl) return;
      upkeepUnitsOf(pl).forEach(c=>{ if(!c || c.gap || !(c.hp > 0) || c.cageOf) return; const m = cowerMode(c);
        if(!m || c.lastHitRound !== combatNo - 1) return;
        c.cowerRound = combatNo; c.cowering = true; let healed = 0;
        if(m === 'flee') healed = applyHeal(c, 2, sideOf(pid), events);
        if(recordEvents && events) events.push(Object.assign({type:'statusFx', kind:'cower', mode:m, side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetUid:c.uid, targetDefId:c.defId, amount:healed}, m === 'armor' ? {armor: cowerArmorOf(c)} : {})); }); });
  }
  function isGhost(c){ return !!effectsOf(c).ghost; }
  const PRONG_SPECS = [{key:'pitchfork', n:4, range:2}, {key:'trident', n:3, range:1}, {key:'fork', n:2, range:1}];
  function prongSpecOf(def){ const e = (def && def.effects) || {}; if(e.stealth) return null;
    for(const p of PRONG_SPECS){ if(e[p.key] || (p.key === 'fork' && e.swipe === true)) return {kind:p.key, n:p.n, range:p.range}; }
    return null; }
  function attackDmgType(attDef){ const e = (attDef && attDef.effects) || {}, t = (e.magic || e.supreme) ? 'magic' : ((attDef && attDef.dmgType) || 'physical'); return (t === 'physical' && e.frostbite && en6Cold()) ? 'cold' : t; }
  function darkNow(){ const ph = phaseActive() ? getPhase() : null; return ph === 'night' || !!darkRule(); }
  function spiritHalves(card, dmgType, fromAttack){
    const e = effectsOf(card); let n = 0; const magic = dmgType === 'magic'; if(dmgType === 'true') return 0;
    if(e.ghost && !magic && dmgType && dmgType !== 'physical' && dmgType !== 'bleed') n++;
    if(e.supreme && !magic) n++;
    if(e.shade && !magic && fromAttack && darkNow()) n++;
    return n;
  }
  function halveTimes(amt, n){ for(let i = 0; i < n; i++) amt = amt / 2; return amt; }
  function ghostBleedClamp(c){ if(!c || !(c.bleed > 0)) { if(c && c.ichorBleed) c.ichorBleed = 0; return; }
    if(isGhost(c)) c.bleed = Math.min(c.bleed, Math.max(0, c.ichorBleed||0));
    if(c.ichorBleed > c.bleed) c.ichorBleed = c.bleed; }
  function poisonOn(attDef){ const e = (attDef && attDef.effects) || {}; return (Number(e.poison)||0) + (!e.poison && e.venomous ? (e.venomous === true ? 2 : Math.max(0, Number(e.venomous)||0)) : 0)   + (e.rabid ? (e.rabid === true ? 2 : Math.max(0, Number(e.rabid)||0)) : 0); }
  function illuminates(def){ const e = (def && def.effects) || {}; return !!(e.illuminate || e.lantern); }
  function illumRevealed(c){
    const pid = pidOfLive(c); if(!pid) return false; const pl = curPlayers[pid], foe = curPlayers[otherId(pid)]; if(!pl || !foe) return false;
    const col = columnOfCard(pl, c.uid); if(col == null) return false; const fc = combatColumnsOf(foe);
    for(let d = -1; d <= 1; d++){ const f = fc[col + d]; if(f && f.kind === 'card' && f.card && f.card.hp > 0 && illuminates(CARD_DEFS[f.card.defId])) return true; }
    return false; }
  function echoHears(c){
    const pid = pidOfLive(c); if(!pid) return false; const pl = curPlayers[pid], foe = curPlayers[otherId(pid)]; if(!pl || !foe) return false;
    const col = columnOfCard(pl, c.uid); if(col == null) return false; const f = combatColumnsOf(foe)[col];
    return !!(f && f.kind === 'card' && f.card && f.card.hp > 0 && effectsOf(f.card).sonar); }
  function bountyOf(def){ const e = (def && def.effects) || {}; const n = Math.max(0, Number(e.bounty)||0); return n > 0 && canopyMode() === 'canopy' ? n + 1 : n; }
  function isStructureCard(c){ const d = c && CARD_DEFS[c.defId]; return !!(d && ((Array.isArray(d.archetypes) && d.archetypes.includes('Structure')) || d.type === 'Structure' || d.cardType === 'structure')); }
  function poisonProof(c){ return !c || isStructureCard(c) || resistFactor(c.defId, 'poison') === 0 || immunityOf(c); }
  const ENG24_DISEASE = ['poison', 'gpoison', 'toxin', 'decay'];
  function immunityOf(c){ return !!(c && c.kind !== 'hq' && effectsOf(c).immunity); }
  function eng24Cleanse(c){ if(!immunityOf(c)) return; ENG24_DISEASE.forEach(k=>{ if(c[k] > 0) c[k] = 0; }); }
  function addPoison(c, n){ if(!(n > 0) || poisonProof(c)) return 0; if(eng36Rel(c, 'venom') === 'immune'){ eng36Ev(c, 'venom', 'immune'); return 0; }   c.poison = (c.poison||0) + n; return n; }
  const GP_PER_STACK = 1;
  function en4GreaterPoison(att, attDef, t, prePoison, landed, side, tSide, events){
    const e = (attDef && attDef.effects) || {}; if(!e.greaterPoison || !landed || !t || !(t.hp > 0) || poisonProof(t)) return 0;
    const n = numN(e.greaterPoison, 1), conv = Math.max(0, Math.min(prePoison|0, t.poison|0));
    t.poison = (t.poison|0) - conv; t.gpoison = (t.gpoison|0) + conv + n;
    if(recordEvents && events) events.push({type:'statusFx', kind:'greaterPoison', side, attDefId:att.defId, attUid:att.uid, targetSide:tSide, targetDefId:t.defId, targetUid:t.uid, converted:conv, amount:n, total:t.gpoison, poison:t.poison|0});
    return conv + n;
  }
  const EN7_TIP_SHOTS = ['arrow', 'fireArrow', 'fireBolt'];
  function en7HitStatuses(att, t, side, tSide, events, via, tip){
    if(!att || !t || !(t.hp > 0)) return 0; const ad = {effects: effectsOf(att)}, e = ad.effects, pid = ownerPidOfCard(att); let got = 0;
    const fx = (k, n)=>{ if(recordEvents && events) events.push({type:'statusFx', kind:k, side, attDefId:att.defId, attUid:att.uid, targetSide:tSide, targetDefId:t.defId, targetUid:t.uid, amount:n, via}); };
    const pre = t.poison|0, pz0 = poisonOn(ad), pz = tip ? (tip.poison ? (tip.n > 0 ? tip.n : Math.max(1, pz0)) : 0) : pz0;
    if(pz > 0){ const n = addPoison(t, pz + venomBoost(pid)); if(n){ got += n; fx('poison', n); } }
    if(!tip) got += en4GreaterPoison(att, ad, t, pre, true, side, tSide, events);
    const bN = Number(e.bleed) || 0, bl = tip ? (tip.bleed ? (tip.n > 0 ? tip.n : Math.max(1, bN)) : 0) : bN + en5HemoN(ad) + (bN > 0 && (perksOfSide(side)||{}).thornbite ? 1 : 0);
    if(bl > 0 && !isGhost(t) && t.hp > 0){ const hw = tip ? 0 : en4Hemorrhage(ad, t); const n = bl + venomBoost(pid); t.bleed = (t.bleed||0) + n; got += n; fx('bleed', n); if(hw) en4HemorrhageEv(att, t, hw, side, tSide, events); }
    return got;
  }
  const ENG34_PRONG_SKIP = new Set(['poison', 'greaterPoison', 'bleed', 'hemorrhage', 'decay', 'web', 'brittle', 'scar', 'freeze', 'sleep', 'paralyze', 'stunOnHit', 'sap', 'psychic', 'ichor', 'spiteful']);
  const ENG34_FEED_SKIP = new Set(['sap']);
  const ENG34_SPITE_DONE = new Set(['spiteful']);
  function eng34MeleeHit(players, sideOf, attPid, att, t, dmg, events, killCredit, via, skip, opts){
    if(!att || !t || t.kind === 'hq' || !players) return; opts = opts || {}; skip = skip || null;
    const ok = k=> skillRidesOn(k) === 'melee' && !(skip && skip.has(k));
    const e = effectsOf(att), ad = {effects: e}, side = sideOf(attPid), tPid = otherId(attPid), tSide = sideOf(tPid), aStat = ensureStat(opts.stats || {}, side, att.defId);
    const landed = dmg > 0 || !!opts.elemental, alive = ()=> t.hp > 0;
    const fx = (kind, amount, extra)=>{ if(recordEvents && events) events.push(Object.assign({type:'statusFx', kind, side, attDefId:att.defId, attUid:att.uid, targetSide:tSide, targetDefId:t.defId, targetUid:t.uid, amount, via, eng34:true}, extra || {})); };
    { const pre = t.poison | 0;
      if(ok('poison') && landed && alive()){ const pz = poisonOn(ad); if(pz > 0){ const n = addPoison(t, pz + venomBoost(attPid)); if(n){ aStat.poisonApplied = (aStat.poisonApplied || 0) + n; fx('poison', n); } } }
      if(ok('greaterPoison')) en4GreaterPoison(att, ad, t, pre, landed, side, tSide, events); }
    if(ok('bleed') && alive() && !isGhost(t)){ const hw = ok('hemorrhage') ? en4Hemorrhage(ad, t) : 0, bN = Number(e.bleed) || 0;
      const bl = bN + en5HemoN(ad) + (Number(e.perforate) || 0) + (isFrenzied(att) ? 1 : 0) + (bN > 0 && (perksOfSide(side) || {}).thornbite ? 1 : 0);
      if(bl > 0){ const n = bl + venomBoost(attPid); t.bleed = (t.bleed || 0) + n; fx('bleed', n); } if(hw) en4HemorrhageEv(att, t, hw, side, tSide, events); }
    if(ok('decay') && e.decay && alive() && !immunityOf(t)) t.decay = (t.decay || 0) + (Number(e.decay) || 0);
    if(ok('corrode') && e.corrode && alive()) sknew1Corrode(att, numN(e.corrode, 1), t, side, tSide, events);
    if(ok('daunt') && Number(e.daunt) > 0 && alive() && eng36Lands(t, 'daunt')  ){ (t.daunts = t.daunts || []).push({n: Number(e.daunt), until: combatNo + 1}); fx('daunt', Number(e.daunt)); }
    if(ok('scar') && e.scar && alive() && eng36Lands(t, 'scar')  ){ t.scar = (t.scar || 0) + e.scar; fx('scar', e.scar); }
    if(ok('perforate') && Number(e.perforate) > 0){ const pN = Number(e.perforate);
      if(alive()){ const d0 = CARD_DEFS[t.defId], base = (d0 && d0.effects && d0.effects.armor) || 0; if(base - (t.armorLoss || 0) > 0){ t.armorLoss = Math.min(base, (t.armorLoss || 0) + pN); fx('armorShred', pN); } }
      const pd = players[tPid] && players[tPid].hq && players[tPid].hq.hp > 0 ? damageHQ(players[tPid], pN) : 0;
      if(pd > 0 && recordEvents && events) events.push({type:'pierceHQ', side, attDefId:att.defId, attUid:att.uid, targetSide:tSide, dmg:pd, via, eng34:true}); }
    if(ok('breach')) en5Breach(players, att, ad, tPid, side, tSide, events);
    if(ok('pry')) eqPryHit(ad, att, t, side, tSide, events);
    if(ok('pulverise')) pulveriseHit(players, ad, att, t, side, tSide, events, sideOf);
    if(ok('desecrate') && e.desecrate) curseCell(players, tPid, t, Number(e.desecrate), events);
    if(ok('bludgeon') && e.bludgeon && alive()) bludgeonHit(att, t, side, tSide, events);
    if(ok('toxin')) w2OnHit(att, ad, t, dmg, side, tSide, events, aStat);
    if(ok('web') && e.web && alive()) webUnit(att, t, numN(e.web, S17_DEF.web), side, tSide, events);
    if(ok('brittle') && e.brittleHit && alive()) brittleUnit(att, t, numN(e.brittleHit, 1), side, tSide, events);
    if(ok('wet') && e.wet && alive()) sknew2Wet(att, t, side, tSide, events);
    if(ok('wither') && e.wither && alive()) applyWither(attPid, att, t, numN(e.wither, 1), sideOf, events);
    if(ok('wound') && e.wound && alive()) applyWound(attPid, att, t, numN(e.wound, 1), sideOf, events);
    ['freeze', 'sleep', 'paralyze', 'stunOnHit', 'blind', 'tipsy', 'confuse', 'shock', 'stagger'].forEach(k=>{ if(ok(k) && e[k] && alive()) rollStatusOnHit(k === 'confuse' ? 'confuse' : k, e[k], t, side, att, sideOf, tPid, events); });
    if(ok('psychic') && e.psychic && alive()) psychicHit(attPid, att, t, sideOf, opts.stats || {}, events);
    if(ok('sequestration') && !isNullifier(att) && alive() && e.sequestration) eng24Sequester(att, t, side, tSide, events);
    if(ok('expose')){ if(alive()) sk1OnHit(players, sideOf, attPid, att, CARD_DEFS[att.defId], t, opts.stats || {}, events); else if(e.skitter) eng23SkitterMark(att, attPid, sideOf, events); }
    if(ok('sap') && e.sap && dmg > 0 && att.hp > 0){ const healed = Math.min(att.maxHp - att.hp, sapHealOf(e, dmg)  ); if(healed > 0){ att.hp += healed; if(recordEvents && events) events.push({type:'sap', side, attDefId:att.defId, attUid:att.uid, amount:healed, via, eng34:true}); } }
    if(opts.noReact || isNullifier(att)) return;
    const vs = k=> ((SKILL_DELIVERY.against || {})[k] === 'melee' || (SKILL_DELIVERY.against || {})[k] === 'any') && !(skip && skip.has(k));
    const de = (CARD_DEFS[t.defId] || {}).effects || {};
    const th = vs('thorns') ? (Number(de.thorns) || 0) + (t.thornsBonus || 0) : 0;
    if(th > 0 && att.hp > 0){ applyDamage(att, th, {raw: true}); ensureStat(opts.stats || {}, tSide, t.defId).thornsDealt += th; aStat.taken += th;
      if(recordEvents && events) events.push({type:'thorns', side:tSide, fromDefId:t.defId, fromUid:t.uid, targetSide:side, targetDefId:att.defId, targetUid:att.uid, dmg:th, via, eng34:true});
      if(att.hp <= 0 && killCredit){ killCredit[att.uid] = killCredit[att.uid] || new Set(); killCredit[att.uid].add(statKey(tSide, t.defId)); } }
    const pb = vs('poisonBarbs') ? (Number(de.poisonBarbs) || (de.poisonBarbs === true ? 1 : 0)) : 0;
    if(pb > 0 && att.hp > 0){ const got = addPoison(att, pb); if(got && recordEvents && events) events.push({type:'statusFx', kind:'poison', side:tSide, attDefId:t.defId, attUid:t.uid, targetSide:side, targetDefId:att.defId, targetUid:att.uid, amount:got, via:'barbs', eng34:true}); }
    if(vs('ichor')) ichorSplash(players, sideOf, tPid, t, att, opts.stats || {}, events, killCredit);
    if(vs('spiteful')) applySpite(players, sideOf, tPid, t, att, dmg, opts.stats || {}, events, killCredit);
  }
  let eng40ArrowNow = false;
  function eng40ArrowShot(fn){ const was = eng40ArrowNow; eng40ArrowNow = true; try{ return fn(); } finally{ eng40ArrowNow = was; } }
  function eng34FletchOf(pl){ if(!pl) return 0; return (skillRidesOn('fletcher') === 'ranged' ? auraN(pl, 'fletcher') : 0) + (skillRidesOn('weaponMaster') === 'ranged' ? eqArrowBonus(pl) : 0); }
  function en7StatusOnly(tip, amount, target){ if(!tip || !(Number(amount) > 0) || !target || target.kind !== 'card') return [amount, tip]; return [0, Object.assign({}, tip, {n: Math.round(Number(amount))})]; }
  function en7TrigTip(t){ return t && (t.withPoison || t.withBleed) ? {poison: !!t.withPoison, bleed: !!t.withBleed} : null; }
  function en7ShotTip(fx, key){ return fx && (fx[key + 'Poison'] || fx[key + 'Bleed']) ? {poison: !!fx[key + 'Poison'], bleed: !!fx[key + 'Bleed']} : null; }
  function en4Hemorrhage(attDef, t){ const e = (attDef && attDef.effects) || {}; if(!e.hemorrhage || !t || !(t.hp > 0) || isGhost(t) || !(t.bleed > 0)) return 0; const was = t.bleed; t.bleed = was * 2; return was; }
  function en4HemorrhageEv(att, t, was, side, tSide, events){ if(was > 0 && recordEvents && events) events.push({type:'statusFx', kind:'hemorrhage', side, attDefId:att.defId, attUid:att.uid, targetSide:tSide, targetDefId:t.defId, targetUid:t.uid, from:was, total:t.bleed|0}); }
  function en5HemoN(attDef){ const v = attDef && attDef.effects && attDef.effects.hemorrhage; return v === true ? 0 : Math.max(0, Number(v) || 0); }
  function en5Breach(players, att, attDef, enemyId, mySide, tSide, events){ const fx = (attDef && attDef.effects) || {}; const n = Math.max(0, (Number(fx.breach) || 0) + (fx.breach ? 0 : Number(fx.puncture) || 0));
    if(!(n > 0) || !players[enemyId] || !(players[enemyId].hq && players[enemyId].hq.hp > 0)) return 0;
    const d = damageHQ(players[enemyId], n);
    if(d > 0 && recordEvents && events) events.push({type:'breachHQ', side:mySide, attDefId:att.defId, attUid:att.uid, targetSide:tSide, dmg:d, n});
    return d; }
  function en5Woods(){ return !!(rules.woods || rules.canopy || rules.undergrowth || (rules.terrain && rules.terrain.biome === 'forest')); }
  function en5CanopyCover(c){ if(!c || !en5Woods()) return false; const e = effectsOf(c); return !!e.canopyCover && (!e.flying || ashyNow()); }
  function en5FromAbove(ad){ return !!(ad && (ad.flying || rangedSwingOf(ad))); }
  function eng40MeleeSwing(att, attDef){ return !(rangedSwingOf(att ? effectsOf(att) : null) || rangedSwingOf(attDef && attDef.effects)); }
  const EN5_STATES = {
    timbered:  {grant:'timberedGrant',  dflt:{health: 2}, on: pl=> (pl.lumber||0) >= 3},
    bedrock:   {grant:'bedrockGrant',   dflt:{armor: 1},  on: pl=> (pl.stone||0) >= 2},
    forged:    {grant:'forgedGrant',    dflt:{attack: 1}, on: pl=> (pl.metal||0) >= 1},
    lastStand: {grant:'lastStandGrant', dflt:{attack: 1, health: 1}, on: pl=> !!(pl.hq && pl.hq.maxHp > 0 && pl.hq.hp > 0 && pl.hq.hp * 3 <= pl.hq.maxHp)}
  };
  function en5StateGrant(k, e){ const s = EN5_STATES[k], g = e && e[s.grant]; return g && typeof g === 'object' && Object.keys(g).length ? g : s.dflt; }
  function en5StatesOn(e, pl){ const out = []; if(!e || !pl) return out; Object.keys(EN5_STATES).forEach(k=>{ if((e[k] || e[EN5_STATES[k].grant]) && EN5_STATES[k].on(pl)) out.push(k); }); return out; }
  const EN6_SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  const EN6_BRAMBLE_SHOTS = ['arrow', 'fireArrow', 'fireBolt'];
  function en6SeasonLen(){ const v = rules.seasons; return !v ? 0 : (v === true ? 6 : Math.max(1, Math.round(Number(v) || 6))); }
  function en6Season(){ const L = en6SeasonLen(); if(!L) return null; const s0 = Math.max(0, EN6_SEASONS.indexOf(String(rules.seasonStart || 'spring').toLowerCase()));
    return EN6_SEASONS[(s0 + Math.floor(Math.max(0, turnNo - 1) / L)) % 4]; }
  function en6Hot(){ const f = field && field.id; return f === 'heatwave' || !!rules.hotMap || !!rules.wildfire || !!rules.lavaSpout || Number(rules.eruption) > 0 || !!rules.volcano || !!rules.ashRain || en6Season() === 'summer'; }
  function en6ColdField(){ const f = field && field.id; return f === 'frozen' || !!rules.hail || !!rules.freezing || !!rules.frostbite || !!rules.frostWait || !!rules.frostCount || en6Season() === 'winter'; }
  function en6Cold(){ return en6ColdField() || !!rules.coldMap; }
  function en6Rain(){ return !!((field && field.id === 'rain') || rules.thunderstorm); }
  function en6Storm(){ return !!(rules.thunderstorm || isWindy() || sandstormOn()); }
  function en6Fog(){ return !!((field && field.id === 'fog') || rules.misty || rules.fog); }
  function en6Salt(){ return !!rules.saltMap && !permaTide && getTide() === 'ebb'; }
  let en6RainWas = null, en6DryRun = 0, en6RainSeen = false, en6SeasonWas = null;
  function en6WeatherMap(){ return !!(rules.weatherMap || windMode() || rules.thunderstorm || rules.misty || rules.hail || rules.seasons || en6RainSeen || (field && (field.id === 'rain' || field.id === 'fog'))); }
  function en6Drought(){ return en6WeatherMap() && !rules.wet && !permaTide && !rules.dark && !rules.crushingDepths && !en6Rain() && en6DryRun >= 3; }
  function en6HibernateCond(){ const ph = phaseActive() ? getPhase() : null; return en6ColdField() || (!!rules.coldMap && (ph === 'night' || ph === 'twilight')); }
  const handN = pl=> (pl && Array.isArray(pl.hand)) ? pl.hand.length : 0;
  const EN6_STATES = {
    plenty:      {grant:'plentyGrant',      dflt:{attack: 1, health: 1}, on: (pl)=> handN(pl) >= 4},
    scarcity:    {grant:'scarcityGrant',    dflt:{attack: 1},            on: (pl)=> !!pl && handN(pl) <= 1},
    foePlenty:   {grant:'foePlentyGrant',   dflt:{health: 2},            on: (pl, foe)=> handN(foe) >= 4},
    foeScarcity: {grant:'foeScarcityGrant', dflt:{attack: 1},            on: (pl, foe)=> !!foe && handN(foe) <= 1},
    heat:        {grant:'heatGrant',        dflt:{attack: 1},            on: ()=> en6Hot()},
    frost:       {grant:'frostGrant',       dflt:{health: 2},            on: ()=> en6Cold()},
    rain:        {grant:'rainGrant',        dflt:{attack: 1, health: 1}, on: ()=> en6Rain()},
    storm:       {grant:'stormGrant',       dflt:{attack: 2},            on: ()=> en6Storm()},
    fog:         {grant:'fogGrant',         dflt:{evasive: true},        on: ()=> en6Fog()},
    salt:        {grant:'saltGrant',        dflt:{armor: 1},             on: ()=> en6Salt()},
    drought:     {grant:'droughtGrant',     dflt:{attack: 1},            on: ()=> en6Drought()},
    season:      {grant:'seasonGrant',      dflt:{attack: 1, health: 1}, on: (pl, foe, e)=> { const s = en6Season(); return !!s && s === en6SeasonOf(e); }}
  };
  const PIPS4_FIELD = {heat: en6Hot, frost: en6Cold, rain: en6Rain, storm: en6Storm, fog: en6Fog, salt: en6Salt, drought: en6Drought, sandstorm: sandstormOn,
    scorching: ()=> !!(field && field.id === 'heatwave' && scorchingOn()), frozen: ()=> !!(field && field.id === 'frozen'), dry: ()=> en6Hot() || sandstormOn() || !!rules.sulphurFumes};
  function fieldActive(kind){ const f = PIPS4_FIELD[kind]; return !!(f && f()); }
  const PIPS4_FIRE = ['fireArrow', 'fireBolt', 'spitfire', 'fireball', 'meteor', 'rocket', 'dynamite', 'immolation', 'slashBurn', 'chilli'];
  function fireOnBoard(players){ return [1, 2].some(pid=> rowsUnitsOf(players && players[pid]).some(c=>{ if(!c || c.gap || !(c.hp > 0) || c.cageOf) return false;
    const d = CARD_DEFS[c.defId] || {}, e = d.effects || {}; return attackDmgType(d) === 'heat' || c.chilli > 0 || PIPS4_FIRE.some(k=> e[k]) || trigsOf(d).some(t=> t.dmgType === 'heat' || t.do === 'fireHit'); })); }
  const PIPS4_MAKE = {stone: ['quarrying'], metal: ['mining'], gold: ['prospecting', 'tribute', 'king'], pearl: []};
  const PIPS4_READ = {stone: ['bedrock', 'bedrockGrant', 'rockSolid'], metal: ['forged', 'forgedGrant', 'ironWill'], gold: ['barter'], pearl: []};
  function resourceInFight(players, pid, res){
    const pl = players && players[pid], out = {have: false, use: res === 'pearl'}; if(!pl || !PIPS4_MAKE[res]) return out;
    if((pl[res === 'pearl' ? 'pearls' : res] || 0) > 0 || (res === 'stone' && rules.leylines3) || (pid === 2 && rules.enemyOre && rules.enemyOre[res] > 0)) out.have = true;
    const ids = rowsUnitsOf(pl).filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf).map(c=> c.defId).concat((pl.hand || []).map(h=> h && h.defId), pl.deck || []);
    ids.forEach(id=>{ const d = CARD_DEFS[id]; if(!d) return; const e = d.effects || {}, ts = trigsOf(d);
      if(PIPS4_MAKE[res].some(k=> e[k]) || (e.deliveryEvery && deliveryResOf(e) === res) || (e.plunder && (PLUNDER_RES.includes(e.plunderRes) ? e.plunderRes : 'gold') === res)
        || ts.some(t=> (t.do === 'gain' && t.resource === res) )) out.have = true;
      if(Number(d[res + 'Cost']) > 0 || PIPS4_READ[res].some(k=> e[k]) || (e.hoard && hoardResOf(e) === res) || ts.some(t=> t.pay && t.pay[res] > 0)
        || (res !== 'pearl' && e.transform && typeof e.transform === 'object' && transformConds(e.transform).includes('rich'))) out.use = true; });
    return out;
  }
  const THR_DEFAULT_N = {requiem: 5, dirge: 3, carnage: 3, muster: 6, beset: 6, throng: 10, tally: 3, almanac: 4, riled: 3};
  function thrRoundMark(players){ [1, 2].forEach(pid=>{ const pl = players && players[pid]; if(!pl) return;
    rowsUnitsOf(pl).forEach(c=>{ if(c && !c.gap) c._riledLast = c._dmgTurn === turnNo - 1 ? (c._dmgAmt||0) : 0; }); }); }
  function thrSeeDeath(players, deadPl){ const foe = players && deadPl && players[otherId(deadPl.id)]; if(!foe) return;
    upkeepUnitsOf(foe).forEach(c=>{ if(c && !c.gap && c.hp > 0 && !c.cageOf && effectsOf(c).carnage) c.carnageSeen = (c.carnageSeen||0) + 1; }); }
  function thrN(e, k){ const v = e && e[k]; return (v === true || v == null || !(Number(v) > 0)) ? THR_DEFAULT_N[k] : Math.round(Number(v)); }
  function thrUnits(pl){ return pl ? upkeepUnitsOf(pl).filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf && !isStructureCard(c)).length : 0; }
  const thrDied = pl=> (pl && pl.diedThisFight) || 0;
  Object.assign(EN6_STATES, {
    requiem: {grant:'requiemGrant', dflt:{attack: 2, health: 2}, on: (pl, foe, e)=> thrDied(pl) + thrDied(foe) >= thrN(e, 'requiem')},
    dirge:   {grant:'dirgeGrant',   dflt:{attack: 2, health: 2}, on: (pl, foe, e)=> thrDied(pl) >= thrN(e, 'dirge')},
    carnage: {grant:'carnageGrant', dflt:{attack: 2, health: 2}, on: (pl, foe, e, c)=> ((c && c.carnageSeen) || 0) >= thrN(e, 'carnage')},
    tally:   {grant:'tallyGrant',   dflt:{attack: 2, health: 2}, on: (pl, foe, e)=> thrDied(foe) >= thrN(e, 'tally')},
    almanac: {grant:'almanacGrant', dflt:{attack: 2, health: 2}, on: (pl, foe, e)=> ((pl && pl.drawnAfterOpening) || 0) >= thrN(e, 'almanac')},
    riled:   {grant:'riledGrant',   dflt:{attack: 2, health: 2}, on: (pl, foe, e, c)=> ((c && c._riledLast) || 0) >= thrN(e, 'riled')},
    muster:  {grant:'musterGrant',  dflt:{attack: 2, health: 2}, on: (pl, foe, e)=> thrUnits(pl) >= thrN(e, 'muster')},
    beset:   {grant:'besetGrant',   dflt:{attack: 2, health: 2}, on: (pl, foe, e)=> thrUnits(foe) >= thrN(e, 'beset')},
    throng:  {grant:'throngGrant',  dflt:{attack: 2, health: 2}, on: (pl, foe, e)=> thrUnits(pl) + thrUnits(foe) >= thrN(e, 'throng')}
  });
  const THR_KEYS = Object.keys(THR_DEFAULT_N);
  let thrInPlay = false;
  function thrNote(def){ const e = def && def.effects; if(e && !thrInPlay && THR_KEYS.some(k=> e[k] || e[k + 'Grant'])) thrInPlay = true; }
  function en6SeasonOf(e){ const v = e && e.season; const s = typeof v === 'string' ? v.toLowerCase() : 'winter'; return EN6_SEASONS.includes(s) ? s : 'winter'; }
  function en6StateGrant(k, e){ const s = EN6_STATES[k], g = e && e[s.grant]; return g && typeof g === 'object' && Object.keys(g).length ? g : s.dflt; }
  function en6StatesOn(e, pl, foe, c){ const out = []; if(!e || !pl) return out; Object.keys(EN6_STATES).forEach(k=>{ if((e[k] || e[EN6_STATES[k].grant]) && EN6_STATES[k].on(pl, foe, e, c)) out.push(k); }); return out; }
  const CP1_NEED = {timbered: 3, bedrock: 2, forged: 1, plenty: 4, foePlenty: 4, scarcity: 1, foeScarcity: 1};
  const CP1_ANY = ['timbered', 'bedrock', 'forged', 'lastStand', 'plenty', 'scarcity', 'foePlenty', 'foeScarcity', 'rage', 'desperado', 'diurnal', 'nocturnal'].concat(THR_KEYS);
  function pipProgress(players, pid, c){
    const out = [], pl = players && players[pid], foe = players && players[otherId(pid)], e = effectsOf(c); if(!pl || !c || !CP1_ANY.some(k=> e[k] || e[k + 'Grant'] || e[k + 'Hp'])) return out;
    const hq = pl.hq, num = {timbered: pl.lumber||0, bedrock: pl.stone||0, forged: pl.metal||0, plenty: handN(pl), scarcity: handN(pl), foePlenty: handN(foe), foeScarcity: handN(foe),
      lastStand: hq ? hq.hp : 0, requiem: thrDied(pl) + thrDied(foe), dirge: thrDied(pl), carnage: c.carnageSeen||0, tally: thrDied(foe), almanac: pl.drawnAfterOpening||0, riled: c._riledLast||0,
      muster: thrUnits(pl), beset: thrUnits(foe), throng: thrUnits(pl) + thrUnits(foe)};
    const add = (k, st)=>{ if(!(e[k] || e[st.grant])) return; const need = k === 'lastStand' ? Math.floor(((hq && hq.maxHp)||0) / 3) : CP1_NEED[k] != null ? CP1_NEED[k] : thrN(e, k), have = num[k], on = !!st.on(pl, foe, e, c);
      const down = k === 'scarcity' || k === 'foeScarcity' || k === 'lastStand'; out.push({key: k, have, need, left: on ? 0 : Math.max(0, down ? have - need : need - have), on}); };
    if(e.rage && c.maxHp > 0){ const on = isRaging(c), line = Math.ceil((c.boon === 'wildRage' ? Math.max(0.75, rageAtOf(e)) : rageAtOf(e)) * c.maxHp) - 1;   out.push({key: 'rage', have: c.hp, need: line, left: on ? 0 : Math.max(1, c.hp - line), on}); }
    if(e.desperado && c.maxHp > 0){ const on = desperadoOn(c), line = Math.floor(0.25 * c.maxHp); out.push({key: 'desperado', have: c.hp, need: line, left: on ? 0 : Math.max(1, c.hp - line), on}); }
    if(phaseActive() && !phaseFixed && turnNo > 0 && !rules.dark){ const ph = zeitPhase(), st = phaseStepInfo(turnNo);
      [['diurnal', 'day'], ['nocturnal', 'night']].forEach(([k, want])=>{ if(!(e[k] || e[k + 'Hp'] || e[k + 'Grant'])) return; const on = ph === want || ph === 'twilight';
        out.push({key: k, have: st.idx, need: st.len, left: on ? 0 : st.len - st.idx + 1, on}); }); }
    Object.keys(EN5_STATES).forEach(k=> add(k, EN5_STATES[k])); Object.keys(EN6_STATES).forEach(k=> { if(num[k] != null) add(k, EN6_STATES[k]); });
    return out;
  }
  function en6HandAtk(e, pl, foe){ if(!e) return 0; const n = k=> Math.max(0, Number(e[k] === true ? 1 : e[k]) || 0); let a = 0;
    if(e.fullHand) a += n('fullHand') * handN(pl); if(e.lean && pl) a += n('lean') * Math.max(0, MAX_HAND - handN(pl));
    if(e.foeFullHand) a += n('foeFullHand') * handN(foe); if(e.foeLean && foe) a += n('foeLean') * Math.max(0, MAX_HAND - handN(foe)); return a; }
  function en6HibernateN(e){ return e && e.hibernate ? SKNEW1.hibernateRounds : 0; }
  function en6HibernateSync(c, e, side, events){ if(!c || !(c.hp > 0)) return;
    if(c.hibernateLeft > 0){ if(!c.hibernating){ c.hibernating = true; if(recordEvents && events) events.push({type:'statusFx', kind:'hibernate', on:true, side, attUid:c.uid, attDefId:c.defId, targetSide:side, targetUid:c.uid, targetDefId:c.defId}); }
      c.asleep = Math.max(c.asleep || 0, 1); c._asleepJustSet = false; }
    else if(c.hibernating){ c.hibernating = false; c.asleep = 0; } }
  function sknew1HibernateTick(c, pid, sideOf, events){
    if(!c || c.gap || !(c.hibernateLeft > 0) || !(c.hp > 0)) return; c.hibernateLeft -= 1; if(c.hibernateLeft > 0) return;
    const g = SKNEW1.hibernateGain; c.hibernating = false; c.asleep = 0; c._wokeRound = null; c.atk += g; c.baseAtk = (c.baseAtk || 0) + g; c.maxHp += g; const h = Math.max(0, c.maxHp - c.hp); c.hp = c.maxHp;
    if(recordEvents && events) events.push({type:'statusFx', kind:'hibernateWake', side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId, amount:g, healed:h, hp:c.hp, atk:c.atk, maxHp:c.maxHp}); }
  function en6RoundStart(players, sideOf, events){
    const wet = en6Rain(), prev = en6RainWas === null ? wet : en6RainWas;   if(prev) en6DryRun = 0; else en6DryRun += 1; en6RainWas = wet; if(wet){ en6RainSeen = true; en6DryRun = 0; }
    const s = en6Season(); if(s && s !== en6SeasonWas){ if(en6SeasonWas !== null && recordEvents && events) events.push({type:'season', season:s, round: turnNo + 1}); en6SeasonWas = s; }
  }
  function isMindless(c){ const d = (c && CARD_DEFS[c.defId]) || {};
    if(txChangeling(d)) return false;
    return txIsAny(d, ['Elemental', 'Plant', 'Flora']); }
  function psychicHit(pid, att, c, sideOf, stats, events){
    const n = Number(effectsOf(att).psychic)||0; if(!(n > 0) || !c || !(c.hp > 0)) return 0;
    const damp = !!rules.psychicDampener, n2 = damp ? n / 2 : n;
    const tpid = otherId(pid), mindless = isMindless(c), x = (mindless || c.invincible > 0) ? 0 : n2;
    const dmg = x > 0 ? applyDamage(c, x, {raw: true, wake: true, killerUid: att.uid, killerDefId: att.defId}).dmg : 0;
    if(dmg > 0){ ensureStat(stats, sideOf(pid), att.defId).dealt += dmg; ensureStat(stats, sideOf(tpid), c.defId).taken += dmg; }
    if(recordEvents && events) events.push({type:'psychic', side:sideOf(pid), attUid:att.uid, attDefId:att.defId, targetSide:sideOf(tpid), targetUid:c.uid, targetDefId:c.defId, dmg, n, immune:mindless || undefined, dampened: (damp && n2 < n) || undefined});
    return dmg;
  }
  function ichorSplash(players, sideOf, defOwnerId, defCard, att, stats, events, killCredit){
    const n = Number(effectsOf(defCard).ichor)||0; if(!(n > 0) || !att || !(att.hp > 0)) return;
    const dmg = damageCardFlat(att, n, 'acid', defCard.defId);
    const base = Number(effectsOf(att).armor)||0; let lost = 0;
    if(base - (att.armorLoss||0) > 0){ att.armorLoss = (att.armorLoss||0) + 1; lost = 1; }
    if(att.hp > 0){ att.bleed = (att.bleed||0) + 1; att.ichorBleed = (att.ichorBleed||0) + 1; }
    ensureStat(stats, sideOf(otherId(defOwnerId)), att.defId).taken += dmg;
    if(recordEvents && events) events.push({type:'statusFx', kind:'ichor', side:sideOf(defOwnerId), attUid:defCard.uid, attDefId:defCard.defId, targetSide:sideOf(otherId(defOwnerId)), targetUid:att.uid, targetDefId:att.defId, amount:dmg, mods:dnModsFor(att.uid)  , armor:lost, bleed:1});
    if(att.hp <= 0 && killCredit){ if(!killCredit[att.uid]) killCredit[att.uid] = new Set(); killCredit[att.uid].add(statKey(sideOf(defOwnerId), defCard.defId)); }
  }
  function radiationDose(c, n){ const f = resistFactor(c.defId, 'radiation') * weaknessFactor(c.defId, 'radiation'); return f === 0 ? 0 : f !== 1 ? Math.max(1, Math.floor(n*f)) : n; }
  function irradiate(c, n){ n = radiationDose(c, n); if(n > 0) c.irradiation = (c.irradiation||0) + n; return n; }
  function patchUnitDef(c, patch){
    if(c._condBase){ let g = null; try{ g = c._condKey ? JSON.parse(c._condKey) : null; }catch(e){} c.defId = c._condBase; deriveDef(c, patch); c._condBase = c.defId; if(g) deriveDef(c, g); }
    else deriveDef(c, patch);
  }
  const IRR_NOT_SKILLS = new Set(['archerStyle'  , 'resist', 'weakness', 'immune', 'swarmN', 'defianceN', 'nocturnalHp', 'diurnalHp', 'crepuscularHp', 'crepuscularDay', 'crepuscularNight'  , 'espritHp', 'espritWho', 'loyalGrant', 'usurperGrant', 'swimmerGrant', 'diurnalGrant', 'nocturnalGrant', 'tideGrant', 'fullMoonGrant', 'crepuscularGrant', 'rainrunnerGrant'  , 'kinglyGrant'  , 'timberedGrant', 'bedrockGrant', 'forgedGrant', 'lastStandGrant'  , 'plentyGrant', 'scarcityGrant', 'foePlentyGrant', 'foeScarcityGrant', 'heatGrant', 'frostGrant', 'rainGrant', 'stormGrant', 'fogGrant', 'saltGrant', 'droughtGrant', 'seasonGrant', 'requiemGrant', 'dirgeGrant', 'carnageGrant', 'musterGrant', 'besetGrant', 'throngGrant'  , 'tallyGrant', 'almanacGrant', 'riledGrant', 'deliveryRes'  , 'tribeDeliveryRes'  , 'hoardRes'  , 'arrowBramble', 'fireArrowBramble', 'fireBoltBramble'  , 'arrowPoison', 'arrowBleed', 'fireArrowPoison', 'fireArrowBleed', 'fireBoltPoison', 'fireBoltBleed', 'diveUses'  , 'hardenWho', 'emboldenWho', 'enfeebleWho', 'brittleWho', 'hasteWho'  , 'triggers', 'level', 'baseLevel']);
  const IRR_COMPANION = {nocturnal:['nocturnalHp', 'nocturnalGrant'], diurnal:['diurnalHp', 'diurnalGrant'], tide:['tideGrant'], fullMoon:['fullMoonGrant'], crepuscular:['crepuscularHp', 'crepuscularGrant', 'crepuscularDay', 'crepuscularNight'  ], rainrunner:['rainrunnerGrant']  , king:['kinglyGrant']  , esprit:['espritHp', 'espritWho'], loyal:['loyalGrant'], usurper:['usurperGrant'], swimmer:['swimmerGrant'], swarm:['swarmN'], defiance:['defianceN'], timbered:['timberedGrant'], bedrock:['bedrockGrant'], forged:['forgedGrant'], lastStand:['lastStandGrant']  , plenty:['plentyGrant'], scarcity:['scarcityGrant'], foePlenty:['foePlentyGrant'], foeScarcity:['foeScarcityGrant'], heat:['heatGrant'], frost:['frostGrant'], rain:['rainGrant'], storm:['stormGrant'], fog:['fogGrant'], salt:['saltGrant'], drought:['droughtGrant'], season:['seasonGrant'], requiem:['requiemGrant'], dirge:['dirgeGrant'], carnage:['carnageGrant'], muster:['musterGrant'], beset:['besetGrant'], throng:['throngGrant']  , tally:['tallyGrant'], almanac:['almanacGrant'], riled:['riledGrant'], delivery:['deliveryRes'], tribeDelivery:['tribeDeliveryRes']  , hoard:['hoardRes']  , deliveryEvery:['deliveryRes']  , arrow:['arrowBramble', 'arrowPoison', 'arrowBleed'], fireArrow:['fireArrowBramble', 'fireArrowPoison', 'fireArrowBleed'], fireBolt:['fireBoltBramble', 'fireBoltPoison', 'fireBoltBleed']  , dive:['diveUses']  };
  function irrAbilities(c){
    const e = effectsOf(c), out = [];
    Object.keys(e).forEach(k=>{ if(IRR_NOT_SKILLS.has(k)) return; const v = e[k]; if(v === false || v == null || v === 0 || v === '' || (Array.isArray(v) && !v.length)) return; out.push({key:k}); });
    (Array.isArray(e.triggers) ? e.triggers : []).forEach((t, i)=> out.push({key:'triggers', i}));
    return out;
  }
  function trigLabel(t){ return (t.on || '') + ':' + (t.do || ''); }
  function irrNote(c, key, from, to){ const m = c.irrSkills || (c.irrSkills = {}); if(!m[key]) m[key] = {from}; m[key].to = to; }
  function irrDegrade(c, ab){
    const e = effectsOf(c), k = ab.key;
    if(k === 'triggers'){
      const ts = e.triggers.map(t=> Object.assign({}, t)), t = ts[ab.i], lbl = trigLabel(e.triggers[ab.i]); let what;
      const wide = t.sub === 'all' || t.sub === 'random' || t.sub === 'furthest' || (t.who && t.who !== 'self' && !t.sub);
      if((t.who === 'ally' || t.who === 'kin') && wide){ t.sub = 'adjacent'; what = 'narrowed'; }
      else if((t.who === 'ally' || t.who === 'kin') && t.sub === 'adjacent'){ t.who = 'self'; delete t.sub; what = 'narrowed'; }
      else if(t.who === 'enemy' && wide){ t.sub = 'adjacent'; what = 'narrowed'; }
      else if(Number(t.count) > 1){ t.count = Number(t.count) - 1; what = 'count'; }
      else if(Number(t.amount) > 1){ t.amount = Number(t.amount) - 1; what = 'value'; }
      else if(Number(t.amount2) > 1){ t.amount2 = Number(t.amount2) - 1; what = 'value'; }
      else { ts.splice(ab.i, 1); what = 'removed'; }
      patchUnitDef(c, {triggers: ts}); irrNote(c, 'trigger ' + lbl, e.triggers[ab.i], what === 'removed' ? null : t);
      return {key:'trigger', label:lbl, what};
    }
    const v = e[k], off = {};
    const gone = ()=>{ off[k] = typeof v === 'number' ? 0 : false; (IRR_COMPANION[k]||[]).forEach(x=>{ if(x in e) off[x] = typeof e[x] === 'number' ? 0 : /Grant$/.test(x) ? null : false; }); patchUnitDef(c, off); irrNote(c, k, v, null); if(c.irrPartial) delete c.irrPartial[k]; return {key:k, what:'removed', from:v}; };
    if(k === 'pack'){ const n = packNOf(e), to = n - 2; if(to > 0){ patchUnitDef(c, {pack: to}); irrNote(c, k, v, to); return {key:k, what:'value', from:v, to}; } off[k] = 0; patchUnitDef(c, off); irrNote(c, k, v, null); return {key:k, what:'removed', from:v}; }
    if(typeof v === 'number'){ if(v > 1){ patchUnitDef(c, {[k]: v - 1}); irrNote(c, k, v, v - 1); return {key:k, what:'value', from:v, to:v - 1}; } return gone(); }
    if(v && typeof v === 'object' && !Array.isArray(v)){
      const nk = ['count', 'amount', 'duration', 'n'].find(x=> Number(v[x]) > 1);
      if(nk){ const nv = Object.assign({}, v, {[nk]: Number(v[nk]) - 1}); patchUnitDef(c, {[k]: nv}); irrNote(c, k, v, nv); return {key:k, what:'value', field:nk}; }
      return gone();
    }
    const p = c.irrPartial || (c.irrPartial = {});
    if(!p[k]){ p[k] = 1; irrNote(c, k, v, v); return {key:k, what:'weakened'}; }
    return gone();
  }
  function debugIrradiatePoint(c, pick){
    if(pick === 'hp'){ c.maxHp = Math.max(0, c.maxHp - 1); if(c.hp > c.maxHp) c.hp = c.maxHp; c.irrHp = (c.irrHp||0) + 1; return {kind:'hp'}; }
    if(pick === 'atk'){ c.atk = Math.max(0, c.atk - 1); if(c.baseAtk != null) c.baseAtk = Math.max(0, c.baseAtk - 1); c.irrAtk = (c.irrAtk||0) + 1; return {kind:'atk'}; }
    return Object.assign({kind:'skill'}, irrDegrade(c, typeof pick === 'string' ? {key:pick} : pick));
  }
  function irradiationTick(players, sideOf, events, stats){
    let died = false;
    coinIds().forEach(pid=>{ const pl = players[pid]; if(!pl) return;
      liveRowsOf(pl).forEach(c=>{
        const n = c.irradiation|0; if(n <= 0 || !(c.hp > 0)  ) return;
        const points = [];
        for(let k = 0; k < n && c.hp > 0; k++){
          const opts = [{w:3, kind:'hp'}]; if(c.atk > 0) opts.push({w:2, kind:'atk'}); irrAbilities(c).forEach(a=> opts.push({w:1, kind:'skill', a}));
          let r = rnd() * opts.reduce((t, o)=> t + o.w, 0), pick = opts[opts.length - 1];
          for(const o of opts){ if(r < o.w){ pick = o; break; } r -= o.w; }
          if(pick.kind === 'hp'){ c.maxHp = Math.max(0, c.maxHp - 1); if(c.hp > c.maxHp) c.hp = c.maxHp; c.irrHp = (c.irrHp||0) + 1; points.push({kind:'hp'}); }
          else if(pick.kind === 'atk'){ c.atk = Math.max(0, c.atk - 1); if(c.baseAtk != null) c.baseAtk = Math.max(0, c.baseAtk - 1); c.irrAtk = (c.irrAtk||0) + 1; points.push({kind:'atk'}); }
          else points.push(Object.assign({kind:'skill'}, irrDegrade(c, pick.a)));
        }
        c.irradiation = n - 1;
        if(c.hp <= 0) died = true;
        if(recordEvents && events) events.push({type:'irradiation', side:sideOf(pid), uid:c.uid, defId:c.defId, points, left:c.irradiation});
        if(c.hp <= 0) settleFalls(players, sideOf, stats, events);
      }); });
    return died;
  }
  function pairOf(v){ if(Array.isArray(v)) return [Number(v[0])||0, Number(v[1])||0]; if(v && typeof v === 'object') return [Number(v.attack)||0, Number(v.health)||0]; const n = v === true ? 1 : (Number(v)||0); return [n, n]; }
  function grantStats(g){ if(!g || typeof g !== 'object') return [0, 0, null]; const rest = Object.assign({}, g); const x = Number(rest.attack)||0, y = Number(rest.health)||0; delete rest.attack; delete rest.health; return [x, y, Object.keys(rest).length ? rest : null]; }
  const ANAD_FRY = 'anadromous-fry';
  function fightHasTide(){ return !!(rules.tide || rules.highTide || permaTide || tideStart !== null); }
  function anadromousOf(e){ return (e && e.anadromous) ? (!fightHasTide() ? 'dry' : rules.saltMap ? 'sea' : 'fresh') : null; }
  function hasTideGrant(e){ return !!(e && e.tideGrant && typeof e.tideGrant === 'object'); }
  function condStatsOf(c, e, pid, players){
    const pl = players[pid], foe = players[otherId(pid)]; let a = 0, h = 0, grant = null;
    const add = (v, g)=>{ const [x, y] = pairOf(v); a += x; h += y; if(g && typeof g === 'object') grant = Object.assign(grant || {}, g); };
    const addGrant = g=>{ const [x, y, r] = grantStats(g); a += x; h += y; if(r) grant = Object.assign(grant || {}, r); };
    { const ph = zeitPhase();
      if(e.diurnalGrant && typeof e.diurnalGrant === 'object' && (ph === 'day' || ph === 'twilight')) addGrant(e.diurnalGrant);
      if(e.nocturnalGrant && typeof e.nocturnalGrant === 'object' && (ph === 'night' || ph === 'twilight')) addGrant(e.nocturnalGrant);
      if(e.crepuscularGrant && typeof e.crepuscularGrant === 'object'){ if(ph === 'day' || ph === 'twilight') addGrant(e.crepuscularGrant.day); if(ph === 'night' || ph === 'twilight') addGrant(e.crepuscularGrant.night); } }
    if(hasTideGrant(e)){ const t = getTide();
      const tm = (t === 'flow' || t === 'high' || t === 'ebb') ? tideMultOf(c) : 1;
      if(t === 'flow' || t === 'high') addGrant(tideScaleGrant(e.tideGrant.flood, tm)); if(t === 'ebb' || t === 'high') addGrant(tideScaleGrant(e.tideGrant.ebb, tm)); }
    if(c.fullMoonRisen){ if(e.fullMoonGrant && typeof e.fullMoonGrant === 'object') addGrant(e.fullMoonGrant); else if(e.fullMoon){ const n = (e.fullMoon === true ? 3 : (Number(e.fullMoon)||3)) + (leyZeit ? 2 : 0); a += n; h += n; } }
    if(c.transformed && e.transform && typeof e.transform === 'object' && !isMaturedTf(e.transform)) addGrant(transformGainOf(e.transform));
    if(c.crowned){ const [x, y, r] = grantStats(kinglyOf(e)); a += x; h += y;
      if(r){ grant = grant || {}; Object.keys(r).forEach(k=>{ const v = r[k], base = grant[k] != null ? grant[k] : e[k];
        grant[k] = (typeof v === 'number' && (typeof base === 'number' || base === true)) ? (base === true ? 1 : base) + v : v; }); } }
    const ctx25 = [];
    if((e.liege || e.liegeGrant) && kingOnSide(pl, c)){ addGrant(liegeOf(e)); ctx25.push('liege'); }
    { const on = en5StatesOn(e, pl); on.forEach(k=> addGrant(en5StateGrant(k, e)));
      const on6 = en6StatesOn(e, pl, foe, c); on6.forEach(k=> addGrant(en6StateGrant(k, e)));
      const anad = anadromousOf(e); if(anad){ if(anad === 'sea'){ a += 1; h += 1; if(!e.tide) grant = Object.assign(grant || {}, {tide: true}); } else if(anad === 'dry') h += 1; on6.push(anad === 'sea' ? 'anadromousSea' : anad === 'fresh' ? 'anadromousRiver' : 'anadromousDry'); }
      const all = on.concat(on6); c._en5On = all.length ? all.join(',') : ''; }
    if(e.skitter && eng23SkitterOn(c)) grant = Object.assign(grant || {}, {hasteAura: true, evasive: true});
    if(c.eng27Granted) addGrant(c.eng27Granted);
    if(e.meld && pl) eng24MeldFrom(c, pl).forEach(g=> addGrant(g));
    a += en6HandAtk(e, pl, foe);
    if(e.rage && e.rageGrant && typeof e.rageGrant === 'object'){ const gh = c._rageOn ? (grantStats(e.rageGrant)[1] || 0) : 0;
      c._rageOn = c.maxHp > 0 && ((c.hp - gh) / Math.max(1, c.maxHp - gh)) < rageAtOf(e); if(c._rageOn) addGrant(e.rageGrant); }
    if((e.loyal || e.loyalGrant) && leaderOnBoard(pl, c)){ add(e.loyal || 0); addGrant(e.loyalGrant); ctx25.push('loyal'); }
    if((e.usurper || e.usurperGrant) && leaderOnBoard(foe)){ add(e.usurper || 0); addGrant(e.usurperGrant); ctx25.push('usurper'); }
    c._ctxOn = ctx25.join(',');
    if(e.timber){ const n = Math.max(0, pl.lumber||0); a += n; h += n; }
    if(e.hoard){ const n = hoardStatsOf(e, pl); a += n; h += n; }
    if(e.swimmer && tideRising()){ const sw = e.swimmer === true ? 'extraAttack' : e.swimmer;
      if(sw === 'extraAttack') a += 1; else if(sw === 'evade') add(0, {evasive:true}); }
    if(e.swimmerGrant && typeof e.swimmerGrant === 'object' && tideRising()) add(0, e.swimmerGrant);
    if(e.rainrunner && field && field.id === 'rain'){ if(e.rainrunnerGrant && typeof e.rainrunnerGrant === 'object') addGrant(e.rainrunnerGrant); else { const n = Number(e.rainrunner)||1; a += n; h += n; } }
    if(e.moonborn && getPhase() === 'night'){ const n = Math.round(((Number(e.moonborn)||1) + (leyZeit ? 2 : 0)) * moonFullness()); a += n; h += n; }
    if(e.rockSolid){ const n = Math.max(0, pl.stone||0) * 2; a += n; h += n; }
    if(e.ironWill){ const n = Math.max(0, pl.metal||0) * 3; a += n; h += n; }
    c.inBloom = false;
    if(e.bloomWhen && typeof e.bloomWhen === 'object'){ const b = bloomStateOf(e.bloomWhen); if(b.on){ c.inBloom = true; a += b.atk; h += b.hp; if(b.grant) addGrant(b.grant); } }
    if(c.boon === 'risingTide' && tideRising()){ addGrant({quick:true}); a += 1; }
    { const tg = tileGrantOf(c, pid); if(tg){ const g = {}; Object.keys(tg).forEach(k=>{ if(tg[k] || e[k] || (grant && grant[k])) g[k] = tg[k]; }); if(Object.keys(g).length) grant = Object.assign(grant || {}, g); }
      const f = tileUnder(pid, c), plus = f && TILE_KINDS[f.kind].plus;
      if(plus) plus.forEach(k=>{ const b = grant && grant[k] != null ? grant[k] : e[k]; if(k === 'armor' || b) grant = Object.assign(grant || {}, {[k]: numN(b, k === 'chainLightning' ? 2 : 1) + f.n}); }); }
    return [a, h, grant];
  }
  const BLOOM_CONDS = ['tide', 'ebb', 'night', 'day', 'twilight', 'wind', 'wet', 'dark', 'heat', 'frost', 'fullmoon', 'rain', 'sunny'];
  function bloomCond(k){
    const ph = phaseActive() ? getPhase() : null, f = field && field.id;
    switch(String(k||'').toLowerCase()){
      case 'tide': return tideRising();
      case 'ebb': return getTide() === 'ebb';
      case 'night': return ph === 'night' || ph === 'twilight';
      case 'day': return ph === 'day' || ph === 'twilight';
      case 'twilight': return ph === 'twilight';
      case 'wind': return isWindy();
      case 'wet': return f === 'rain' || tideRising() || !!rules.wet;
      case 'dark': return !!darkRule() || ph === 'night';
      case 'heat': return f === 'heatwave';
      case 'frost': return f === 'frozen';
      case 'fullmoon': case 'full moon': return isFullMoon();
      case 'rain': return f === 'rain';
      case 'sunny': return (ph === 'day' || ph === 'twilight') && f !== 'rain' && f !== 'fog' && !darkRule();
    }
    return false;
  }
  const BLOOM_UNIT_CONDS = ['kill', 'poisonkill', 'death'];
  function notePoisonDeath(card){ const pid = curPlayers && [1, 2].find(p=> curPlayers[p] && rowsUnitsOf(curPlayers[p]).includes(card)); if(!pid) return;
    rowsUnitsOf(curPlayers[otherId(pid)]).forEach(c=>{ if(c && c.hp > 0) c.bloomPoisonKill = true; }); }
  function bloomSeeDeath(players, dead){ [1, 2].forEach(pid=> players[pid] && upkeepUnitsOf(players[pid]).forEach(c=>{ if(c && c !== dead && !c.gap && c.hp > 0 && !c.cageOf) c.bloomDeath = true; })); }
  function eng27EncoreOn(v, c){ const w = (v && typeof v === 'object') ? bloomCopyConds(v) : []; const conds = w.length ? w : ['kill'];
    const one = k=> k === 'kill' ? c._eng27Kill === combatNo : bloomCond(k); return (v && v.mode === 'or') ? conds.some(one) : conds.every(one); }
  function bloomCopyConds(bc){ const w = bc && bc.when; return (Array.isArray(w) ? w : [w]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, '')); }
  function bloomCopyLumber(bc){ return Math.max(0, Math.round(Number(bc && bc.lumber) || 0)); }
  function bloomCopyOn(bc, c, pl){ if(!bc || typeof bc !== 'object' || !c) return false; const w = bloomCopyConds(bc);
    const one = k=> k === 'kill' ? !!c.bloomKill : k === 'poisonkill' ? !!c.bloomPoisonKill : k === 'death' ? !!c.bloomDeath   : bloomCond(k);
    if(!w.length || !underTileSky(c, pl ? pl.id : 0, ()=> bc.mode === 'or' ? w.some(one) : w.every(one))) return false;
    return !pl || (pl.lumber||0) >= bloomCopyLumber(bc); }
  function bloomSlotOf(pl, c){
    if(!slotMode) return {lane: flankOrShorter(pl, findCardSide(pl, c.uid) || 'left')};
    const rows = (pl.reserve && pl.reserve.length) || 0, r = reserveRowOf(pl, c), opts = [];
    syncSlots(pl); const used = new Set(allBoardCards(pl).map(x=> x.slot));
    const freeFront = sl=> !used.has(sl) && inSlotCols(sl) && !eqRubbleBlocks(pl, sl);
    const freeRow = (row, sl)=>{ const rw = pl.reserve && pl.reserve[row - 1]; return !!rw && !rw[sl] && inSlotCols(sl); };
    const add = (row, sl)=>{ if(row === 0 ? freeFront(sl) : freeRow(row, sl)) opts.push(row ? {row, slot: sl} : {slot: sl}); };
    add(r, c.slot - 1); add(r, c.slot + 1);
    if(rows){ if(r > 0) add(r - 1, c.slot); if(r < rows) add(r + 1, c.slot); }
    if(!opts.length) return null;
    return opts.length === 1 ? opts[0] : opts[Math.floor(rnd() * opts.length) % opts.length]; }
  function bloomFail(pl, c, sideOf, events){
    c.bloomed = true; c.atk = (c.atk||0) + 1; if(c.baseAtk != null) c.baseAtk += 1; c.maxHp = (c.maxHp||0) + 1; c.hp += 1;
    if(recordEvents && events) events.push({type:'bloom', side:sideOf(pl.id), uid:c.uid, defId:c.defId, failed:true, atk:1, hp:1, copyAtk:0, copyHp:0, lumber:0, slot:c.slot});
  }
  const BLOOM2_AURA_HP = ['phaseHp', 'natureHp', 'kinHp', 'packHp', 'sk1Hp', '_sk3Hp', '_windHp'];
  function bloomCloneStats(c, nc){ const aura = BLOOM2_AURA_HP.reduce((t, k)=> t + (Number(c[k]) || 0), 0), mx = Math.max(1, (c.maxHp || 0) - aura);
    nc.atk = c.atk || 0; nc.baseAtk = c.baseAtk != null ? c.baseAtk : nc.atk; nc.maxHp = mx; nc.hp = Math.max(1, Math.min(mx, (c.hp || 0) - aura)); return nc; }
  function bloomParentWait(c){ const d = CARD_DEFS[c._condBase || c.defId] || CARD_DEFS[c.defId] || {}; return Math.max(0, Number(d.wait) || 0); }
  function bloomCopyPass(players, sideOf, stats, events){
    let any = false;
    [players[1], players[2]].filter(pl=> pl && inUpkeep(pl)).forEach(pl=>{
      upkeepUnitsOf(pl).slice().forEach(c=>{
        if(!c || c.gap || !(c.hp > 0) || c.bloomCopy || c.cageOf || c.stunned) return;
        if(c.wait > 0 || c.frozen > 0 || dozing(c)) return;
        const bc = effectsOf(c).bloomCopy; if(!bloomCopyOn(bc, c, pl)) return;
        if(isParasiteDef(CARD_DEFS[c.defId])){ if(en7ParasiteBloom(players, sideOf, pl, c, bc, stats, events)) any = true; return; }
        const where = bloomSlotOf(pl, c); if(!where) return;
        const L = bloomCopyLumber(bc); if(L) pl.lumber = Math.max(0, (pl.lumber||0) - L);
        const nc = bloomCloneStats(c, makeBoardCard(c._condBase || c.defId));
        nc.bloomCopy = true; nc.token = true; nc.bloomOf = c.uid; nc.wait = bloomParentWait(c); applyArrivalPerks(pl, nc);
        c.bloomDeath = false;
        let lane = null;
        if(where.row){ rowPut(pl, where.row, where.slot, nc, c); }
        else if(where.lane){ lane = where.lane; pl.row[lane].push(nc); }
        else lane = putInSlot(pl, nc, where.slot);
        { const st = ensureStat(stats, sideOf(pl.id), c.defId); st.spawnedTokens = (st.spawnedTokens||0) + 1; }
        if(recordEvents && events){
          events.push({type:'bloom', side:sideOf(pl.id), uid:c.uid, defId:c.defId, copyUid:nc.uid, atk:0, hp:0, copyAtk:0, copyHp:0, clone:true  , lumber:L, slot: nc.slot, row: where.row || 0});
          events.push(Object.assign({type:'spawn', side:sideOf(pl.id), defId:nc.defId, count:1, cause:'triggerSpawn', kind:'bloom', uids:[nc.uid], lane, nearUid:c.uid}, where.row ? {row: where.row, slot: nc.slot} : {})); }
        fireSpawnFamilyTriggers(players, sideOf, pl.id, nc, stats, events, 'spawned');
        any = true;
      }); });
    [1, 2].forEach(pid=>{ const pl = players[pid], foe = players[otherId(pid)]; if(!pl || !foe || !inUpkeep(pl)) return;
      allLive(foe).forEach(h=>{ const c = h.parasite; if(!c || c.parasitePid !== pid || !(c.hp > 0) || c.bloomCopy || c.stunned) return;
        const bc = effectsOf(c).bloomCopy; if(!bloomCopyOn(bc, c, pl)) return;
        if(en7ParasiteBloom(players, sideOf, pl, c, bc, stats, events, h)) any = true; }); });
    if(any){ try{ syncPhaseStats(players, sideOf, events); }catch(e){} }
    return any;
  }
  function en7ParasiteBloomHosts(players, pid, c, host){
    const foe = players[otherId(pid)]; if(!foe) return [];
    if(host) return adjacentOf(foe, host).filter(x=> x !== host && parasiteHostOk(x));
    if(!Number.isInteger(c.slot)) return [];
    return allLive(foe).filter(x=> parasiteHostOk(x) && Number.isInteger(x.slot) && Math.abs(x.slot - c.slot) <= 1);
  }
  function en7ParasiteBloom(players, sideOf, pl, c, bc, stats, events, host){
    if(!slotMode) return false; const pid = pl.id, opts = en7ParasiteBloomHosts(players, pid, c, host); if(!opts.length) return false;
    const to = opts.length === 1 ? opts[0] : opts[Math.floor(rnd() * opts.length) % opts.length];
    const L = bloomCopyLumber(bc); if(L) pl.lumber = Math.max(0, (pl.lumber||0) - L);
    const nc = bloomCloneStats(c, makeBoardCard(c._condBase || c.defId));
    nc.bloomCopy = true; nc.token = true; nc.wait = bloomParentWait(c); nc.bloomOf = c.uid; nc.parasiteOf = to.uid; nc.parasitePid = pid; nc.slot = to.slot; to.parasite = nc;
    c.bloomDeath = false;
    { const st = ensureStat(stats || {}, sideOf(pid), c.defId); st.spawnedTokens = (st.spawnedTokens||0) + 1; }
    if(recordEvents && events){
      events.push({type:'bloom', side:sideOf(pid), uid:c.uid, defId:c.defId, copyUid:nc.uid, atk:0, hp:0, copyAtk:0, copyHp:0, clone:true  , lumber:L, parasite:true, targetUid:to.uid, targetDefId:to.defId, targetSide:sideOf(otherId(pid))});
      events.push({type:'parasiteAttach', side:sideOf(pid), uid:nc.uid, defId:nc.defId, atk:nc.atk, hp:nc.hp, maxHp:nc.maxHp, wait:nc.wait || 0, targetSide:sideOf(otherId(pid)), targetUid:to.uid, targetDefId:to.defId, slot:to.slot, bloom:true, fromUid: host ? host.uid : c.uid}); }
    return true;
  }
  const TRANSFORM_PRESETS = {lycanthropy: ['fullmoon'], gilded: ['rich'], championed: ['duel'], veteran: ['rounds3'], matured: ['rounds']};
  const TRANSFORM_GAIN = {gilded: {attack: 5, health: 10}, championed: {attack: 3, health: 3}, veteran: {attack: 2, health: 4}, matured: {attack: 2, health: 4}};
  const TRANSFORM_UNIT_CONDS = ['rich', 'duel', 'rounds3', 'rage', 'rounds'];
  const GILDED_OVER = 25, VETERAN_ROUNDS = 3, MATURED_ROUNDS = 2;
  function transformGainOf(tf){ const g = tf && tf.gain; return (g && typeof g === 'object' && Object.keys(g).length) ? g : ((tf && TRANSFORM_GAIN[tf.name]) || {}); }
  function isMaturedTf(tf){ return !!tf && tf.name === 'matured'; }
  function resourceWorthOf(pl){ return pl ? (pl.lumber||0) + 2 * (pl.stone||0) + 3 * (pl.metal||0) + 5 * (pl.gold||0) : 0; }
  function unitCond(k, c, pid, players, tf){ if(!c) return false;
    switch(k){
      case 'rich': return resourceWorthOf(players && players[pid]) > GILDED_OVER;
      case 'duel': return !!c.duelWon;
      case 'rounds3': return (c.roundsSurvived||0) >= VETERAN_ROUNDS;
      case 'rounds': return (c.roundsSurvived||0) >= Math.max(1, Math.round(Number(tf && tf.rounds) || MATURED_ROUNDS));
      case 'rage': return isRaging(c);
    } return false; }
  function transformConds(tf){ const w = tf && (tf.when != null ? tf.when : TRANSFORM_PRESETS[tf.name]); return (Array.isArray(w) ? w : [w]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, '')); }
  function transformOn(tf, c, pid, players){ const w = transformConds(tf), one = k=> TRANSFORM_UNIT_CONDS.includes(k) ? unitCond(k, c, pid, players, tf) : bloomCond(k); return w.length > 0 && (tf.mode === 'or' ? w.some(one) : w.every(one)); }
  function bloomStateOf(bw){
    const when = (Array.isArray(bw.when) ? bw.when : [bw.when]).filter(Boolean);
    const or = bw.mode === 'or', on = when.length > 0 && (or ? when.some(bloomCond) : when.every(bloomCond));
    const grant = bw.grant && typeof bw.grant === 'object' && Object.keys(bw.grant).length ? bw.grant : null;
    return {on, atk: bw.atk != null ? Number(bw.atk)||0 : (grant ? 0 : 2), hp: bw.hp != null ? Number(bw.hp)||0 : (grant ? 0 : 2), grant};
  }
  function perksOfCard(card){ if(!card || !curPlayers) return null; for(const pid of [1,2]){ const pl = curPlayers[pid]; if(pl && pl.perks && ['left','center','right'].some(l=> (pl.row[l]||[]).includes(card))) return pl.perks; } return null; }
  function magicArmorOf(c){ const v = effectsOf(c).magicArmor; return Math.max(0, (v === true ? 1 : Math.max(0, Number(v)||0)) - ((c && c.magicArmorLoss) || 0)); }
  function nominalArmorOf(c, u){ u = u || c; const e = (CARD_DEFS[c.defId] || {}).effects || {};
    return Math.max(0, (Number(e.armor) || 0) - (c.armorLoss || 0)) + (c.shellArmor || 0) + tideArmor(u) + prayerWardOf(u) + (sk3ArmorOf0(u) + ((c.kind !== 'hq' && c.tempered) || 0)) + cowerArmorOf(u) + eng37ShieldArmorOf(c) + chainArmorOf(c) + fkArmorOf(u); }
  const MAGIC_DMG = new Set(['magic', 'dark', 'holy']);
  function isMagicDmg(t){ return MAGIC_DMG.has(t); }
  function computeHitDamage(attCard, rawAmount, dmgType, targetCard){
    let amt = rawAmount;
    if(attCard && targetCard && targetCard.hp > 0 && targetCard.hp < targetCard.maxHp / 2){ const k = perksOfCard(attCard); if(k && k.weakSpots) amt += k.weakSpots; }
    const attDef = attCard ? CARD_DEFS[attCard.defId] : null;
    let kingSlayerBonus = 0;
    if(attDef && attDef.effects && attDef.effects.kingSlayer){
      const tdefKS = CARD_DEFS[targetCard.defId];
      if(tdefKS && (isRoyalTarget(targetCard, tdefKS) || en20IsLeader(targetCard, tdefKS))){
        kingSlayerBonus = attDef.effects.kingSlayer;
        amt += kingSlayerBonus;
      }
    }
    if(attDef && attDef.effects && attDef.effects.predator && attCard && targetCard.hp > 0 && effAtk(targetCard) < effAtk(attCard)) amt += w2N(attDef, 'predator');
    if(attDef && attDef.effects && attDef.effects.hunter && attDef.effects.hunterVs === 'weaker' && attCard && targetCard.hp > 0 && targetCard.kind !== 'hq' && effAtk(targetCard) < effAtk(attCard)) amt += numN(attDef.effects.hunter, 1);
    amt += shatterBonus(attDef, targetCard);
    amt += giHitBonus(attDef, targetCard, dmgType) + detonateBonus(attDef, targetCard, dmgType);
    crackShield(attDef, targetCard, dmgType);
    if(targetCard.kind !== 'hq') amt += attuneBonus(attCard, dmgType);
    amt += wetShockBonus(targetCard, dmgType);
    { const sgN = sk1SiegeN(attDef); if(sgN > 0){ const tdD = CARD_DEFS[targetCard.defId]; if(tdD && txIsA(tdD, 'Structure')) amt += sgN; } }
    const supremeAtt = !!(attDef && attDef.effects && attDef.effects.supreme);
    const mods = [];
    { const sc = Number(effectsOf(targetCard).scare); if(attCard && sc > 0 && !supremeAtt) scareAttacker(attCard, sc, targetCard); if(scaredOf(attCard) > 0) mods.push('scare'); }
    let exposedCrit = false;
    amt += sk1ExploitUse(targetCard);
    if(targetCard.scar>0) amt += targetCard.scar;
    if(attCard){ const sb = swarmBonus(attCard) + defianceBonus(attCard) + phaseBonus(attCard) + (attCard.inspired||0) + tideAtk(attCard) + firstBloodBonus(attCard) - chokeOf(attCard); if(sb) amt = Math.max(0, amt + sb); }
    if(FK_ON.hit.length && attCard && targetCard.kind !== 'hq'){ const fa = fkHitAdj(attCard, targetCard); if(fa) amt = Math.max(0, amt + fa); }
    if(attCard && isRaging(attCard) && !quietOn()) amt = amt * 2;
    if(attCard && attCard.boon){ amt = amt * boonSwingFactor(attCard); boonHitNote(attCard); }
    if(attCard && attCard.bound > 0 && amt > 0){ amt = amt / 2; mods.push('bound'); }
    if(attCard && attCard.feeble > 0) mods.push('feeble');
    const atkFactor = attackerDamageFactor(attDef, attCard);
    if(atkFactor!==1) amt = amt * atkFactor;
    const rfH = resistFactor(targetCard.defId, dmgType, attDef), wfH = weaknessFactor(targetCard.defId, dmgType, attDef);
    const vulnF = eng50VulnUse(targetCard); if(vulnF !== 1) mods.push('vulnerable');
    const factor = rfH * wfH * defenderDamageFactor(targetCard.defId, targetCard) * vulnF;
    dnFactorMods(mods, targetCard.defId, rfH, wfH, targetCard);
    if(factor===0) amt = 0; else if(factor!==1) amt = amt * factor;
    { const hv = spiritHalves(targetCard, supremeAtt ? 'magic' : dmgType, !!attCard); if(hv){ amt = halveTimes(amt, hv); mods.push('resist'); } }
    if(amt > 0 && atheistHalves(targetCard, supremeAtt ? 'magic' : dmgType, attDef)){ amt = amt / 2; mods.push('resist'); }
    if(targetCard.shocked>0){ amt = amt * 1.5; mods.push('shocked'); }
    if(attDef && attDef.effects && attDef.effects.pulverise && isStructureCard(targetCard)){ amt = amt * 2; mods.push('pulverise'); }
    if(targetCard && isRaging(targetCard)){ amt = amt / 2; mods.push('rage'); }
    const ae = (attDef && attDef.effects) || {};
    const pierceN = (ae.pierce === true || ae.supreme || ae.pulverise  ) ? Infinity :   (Number(ae.pierce)||0) + (Number(ae.perforate)||0);
    const nominalArmor = nominalArmorOf(targetCard);
    const physicalHit = !isMagicDmg(dmgType) && dmgType !== 'true';
    const armor = physicalHit ? Math.max(0, nominalArmor - pierceN) : 0;
    const rend = pierceN > 0;
    const rendBypass = rend && nominalArmor>0;
    let armorBlocked = false, armorSoaked = 0;
    if(armor>0){
      const before = amt;
      amt = Math.max(0, amt - armor);
      armorSoaked = Math.max(0, before - amt);
      if(roundDmg(amt)===0 && roundDmg(before)>0) armorBlocked = true;
      if(armorSoaked > 0) mods.push('armor');
    } else {
      amt = Math.max(0, amt);
    }
    { const ma = magicArmorOf(targetCard); if(ma > 0 && isMagicDmg(supremeAtt ? 'magic' : dmgType) && !supremeAtt && amt > 0){   const before = amt; amt = Math.max(0, amt - ma); armorSoaked += before - amt;
        if(roundDmg(amt) === 0 && roundDmg(before) > 0) armorBlocked = true; mods.push('magicArmor'); } }
    let elementalConvert = null;
    let elementalAmount = 0;
    if(dmgType==='poison' && amt>0){
      const pn = roundDmg(amt);
      if(pn > 0){ const got = addPoison(targetCard, pn);
        elementalConvert = 'poison';
        elementalAmount = got; }
      amt = 0;
    } else if(dmgType==='decay' && roundDmg(amt)>0 && !immunityOf(targetCard)  ){
      const dn = roundDmg(amt);
      targetCard.atk = Math.max(0, targetCard.atk - dn);
      if(targetCard.baseAtk!=null) targetCard.baseAtk = Math.max(0, targetCard.baseAtk - dn);
      elementalConvert = 'decay';
      elementalAmount = dn;
    }
    return {dmg: amt, armorBlocked, armorSoaked, rendBypass, kingSlayerBonus, elementalConvert, elementalAmount, exposedCrit, mods};
  }
  function dnFactorMods(mods, defId, rf, wf, card){
    const e = (CARD_DEFS[defId] && CARD_DEFS[defId].effects) || {};
    if(rf === 0) mods.push('immune'); else if(rf < 1) mods.push('resist');
    if(wf > 1) mods.push('weak');
    if(fragileNow(e, card)  ) mods.push('fragile');
    if(e.sturdy || (card && card.hardened > 0)  ) mods.push('sturdy');
  }
  let lastHitMods = null;
  function dnModsFor(uid){ const l = lastHitMods; return l && l.uid === uid && l.mods.length ? l.mods.slice() : undefined; }
  function isNullifier(att){ return !!(att && effectsOf(att).nullify); }
  function nullifyKill(card){ card.nullified = true; card.forceExileZone = true; }
  function noteKiller(card, attUid, attDefId){
    card.killedBy = attUid; card.killedByDef = attDefId || null; card.killedByPid = null;
    if(curPlayers && attUid != null) for(const pid of [1,2]){ const pl = curPlayers[pid]; if(pl && rowsUnitsOf(pl).some(x=> x && x.uid === attUid)){ card.killedByPid = pid; if(!card.killedByDef){ const k = rowsUnitsOf(pl).find(x=> x && x.uid === attUid); card.killedByDef = k ? k.defId : null; } break; } }
  }
  const DMG_EPS = 1e-9;
  function roundDmg(x){ x = Number(x); if(!(x + DMG_EPS >= 0.5)) return 0; return Math.floor(x + 0.5 + DMG_EPS); }
  function applyDamage(card, x, o){
    o = o || {};
    const y = roundDmg(x), wasWet = o.dmgType === 'shock' && !wetChainNow && isWetUnit(card);
    const dmg = (o.raw || o.crush || o.poisonTick) ? y : spendTempHp(card, y), tempSoak = y - dmg;
    if(o.mods && tempSoak > 0) o.mods.push('shield');
    lastHitMods = {uid: card.uid, mods: o.mods || (tempSoak > 0 ? ['shield'] : [])};
    if(o.punishBy !== undefined) sk1NotePunish(card, o.punishBy);
    if(o.noteHit) noteHit(card, dmg, o.dmgType);
    const hp0 = card.hp;
    card.hp = Math.max(0, card.hp - dmg);
    if(dmg > 0){ if(card._dmgTurn !== turnNo) card._dmgAmt = 0; card._dmgAmt = (card._dmgAmt||0) + dmg; card._dmgTurn = turnNo; }
    if(o.suddenDeath && o.suddenDeath(dmg)) card.hp = 0;
    if(card.hp <= 0 && card.kind !== 'hq') card.fell = true;
    if(o.killerUid != null && hp0 > 0 && card.hp <= 0) noteKiller(card, o.killerUid, o.killerDefId);
    if(o.wake && dmg > 0 && card.asleep > 0 && !card.hibernating  ){ if(o.wokeBy !== undefined) card._wokeBy = o.wokeBy ? Object.assign({uid: o.wokeBy.uid, n: card.asleep, t: o.wokeBy.t}) : null; card.asleep = 0; card._wokeRound = turnNo  ; noteWoke(card); }
    if(o.shell) shellUp(card);
    if(o.nul && card.hp <= 0) nullifyKill(card);
    if(o.dmgType === 'heat' || o.dmgType === 'water') en20Elements(card, y, o.dmgType, !!o.ignite);
    if(o.dmgType === 'shock' && y > 0){ const chained = wasWet ? wetChainFrom(card, o.killerUid, o.killerDefId) : null;
      if(o.ignite) shockArcFrom(card, chained, o.killerUid, o.killerDefId); }
    if(o.dmgType === 'cold') eng28Chill(card, y, !!o.ignite);
    return {dmg, tempSoak};
  }
  function damageCard(card, amount, dmgType, attCard){
    if(inRitual(card)) return {dmg:0, armorBlocked:false, armorSoaked:0, rendBypass:false, kingSlayerBonus:0, elementalConvert:null, elementalAmount:0, tempSoak:0, exposedCrit:false, mods:[]};
    const r0 = computeHitDamage(attCard, amount, dmgType, card); const {armorBlocked, rendBypass, kingSlayerBonus, elementalConvert, elementalAmount, exposedCrit} = r0;
    const crush = !!(attCard && effectsOf(attCard).supreme);
    const mods = r0.mods || [];
    let x = r0.dmg;
    if(shelledByCower(card) && !crush){ if(roundDmg(x) > 0) mods.push('immune'); x = 0; }
    if(card.invincible > 0){ if(roundDmg(x) > 0) mods.push('immune'); x = 0; }
    if(card.petrified && !crush){ const d0 = x; x = x * sk3StoneFactor(card, attCard ? CARD_DEFS[attCard.defId] : null); if(x < d0) mods.push('stone'); else if(x > d0) mods.push('weak'); }
    const nul = isNullifier(attCard);
    const sd = suddenDeath ? (d=> d>0 || (amount > 0 && resistFactor(card.defId, dmgType, attCard ? CARD_DEFS[attCard.defId] : null) !== 0)) : null;
    const {dmg, tempSoak} = applyDamage(card, x, {dmgType, crush, mods, punishBy: attCard ? attCard.uid : undefined, noteHit: !nul, suddenDeath: sd,
      killerUid: attCard ? attCard.uid : null, killerDefId: attCard ? attCard.defId : null,
      wake: true, wokeBy: attCard ? {uid: attCard.uid, t: turnNo} : null,
      shell: !nul, nul, ignite: true  });
    if(card.equipment && amount > 0) eq2Wear(card, dmgType === 'acid' ? EQ2_DEF.acidWear : EQ2_DEF.hitWear, dmgType === 'acid' ? 'acid' : 'hit');
    return {dmg, armorBlocked, armorSoaked:r0.armorSoaked||0, rendBypass, kingSlayerBonus, elementalConvert, elementalAmount, tempSoak, exposedCrit, mods};
  }
  const EXPOSE_TICKS = new Set(['poison', 'bleed', 'decay', 'curse', 'chilli', 'recoil', 'strangle']);
  let lastFlatArmorSoak = 0;
  let eng28FlatPoison = null;
  function damageCardFlat(card, amount, dmgType, attDefId, attUid, fo){
    lastFlatArmorSoak = 0; if(inRitual(card)) return 0;
    const giB = attDefId ? giHitBonus(CARD_DEFS[attDefId], card, dmgType) : 0;
    const en20Tick = !!(fo && fo.tick);
    let flatAtt = null;
    if(attUid != null && !EXPOSE_TICKS.has(dmgType) && !en20Tick && curPlayers){ const ac = [1,2].map(p=> curPlayers[p] && allBoardCards(curPlayers[p]).find(x=> x && x.uid === attUid)).find(Boolean); flatAtt = ac || null; if(ac && ac.dauntN > 0) amount = Math.max(0, amount - ac.dauntN); }
    if(!EXPOSE_TICKS.has(dmgType) && !en20Tick) amount += sk1ExploitUse(card);
    const attDef = attDefId ? CARD_DEFS[attDefId] : null;
    if(attDef && attDef.effects && attDef.effects.kingSlayer){
      const tdefKS = CARD_DEFS[card.defId];
      if(tdefKS && (isRoyalTarget(card, tdefKS) || en20IsLeader(card, tdefKS))){
        amount += attDef.effects.kingSlayer;
      }
    }
    amount += shatterBonus(attDef, card);
    amount += giB + detonateBonus(attDef, card, dmgType);
    if(!en20Tick) crackShield(attDef, card, dmgType);
    if(card.kind !== 'hq') amount += attuneBonus(flatAtt, dmgType);
    amount += wetShockBonus(card, dmgType);
    if(FK_ON.hit.length && flatAtt && card.kind !== 'hq'){ const fa = fkHitAdj(flatAtt, card); if(fa) amount = Math.max(0, amount + fa); }
    const atkFactor = attackerDamageFactor(attDef, flatAtt);
    if(atkFactor!==1) amount = amount * atkFactor;
    const crush = !!(attDef && attDef.effects && attDef.effects.supreme); if(crush) dmgType = 'magic';
    const rfH = resistFactor(card.defId, dmgType, attDef), wfH = weaknessFactor(card.defId, dmgType, attDef);
    const vulnF = (EXPOSE_TICKS.has(dmgType) || en20Tick) ? 1 : eng50VulnUse(card);
    const factor = rfH * wfH * defenderDamageFactor(card.defId, card) * vulnF;
    const mods = []; dnFactorMods(mods, card.defId, rfH, wfH, card); if(vulnF !== 1) mods.push('vulnerable');
    let dmg = factor===0 ? 0 : factor!==1 ? amount*factor : amount;
    { const hv = spiritHalves(card, dmgType, !!attDef); if(hv){ dmg = halveTimes(dmg, hv); mods.push('resist'); } }
    if(dmg > 0 && atheistHalves(card, dmgType, attDef)){ dmg = dmg / 2; mods.push('resist'); }
    if(card.shocked>0){ dmg = dmg * 1.5; mods.push('shocked'); }
    if(fo && fo.armor && dmg > 0 && !isMagicDmg(dmgType) && dmgType !== 'true' && !crush){ const ae = (attDef && attDef.effects) || {};
      const pierceN = (ae.pierce === true || ae.supreme || ae.pulverise) ? Infinity : (Number(ae.pierce)||0) + (Number(ae.perforate)||0);
      const nom = nominalArmorOf(card)  , ar = Math.max(0, nom - pierceN);
      if(ar > 0){ const d0 = dmg; dmg = Math.max(0, dmg - ar); if(dmg < d0) mods.push('armor'); lastFlatArmorSoak = d0 - dmg; } }
    { const ma = magicArmorOf(card); if(ma > 0 && dmg > 0 && isMagicDmg(dmgType) && !crush){ dmg = Math.max(0, dmg - ma); mods.push('magicArmor'); } }
    if((dmgType === 'physical' || dmgType === 'magic') && shelledByCower(card) && !crush){ if(roundDmg(dmg) > 0) mods.push('immune'); dmg = 0; }
    if(card.petrified && !crush){ const d0 = dmg; dmg = dmg * sk3StoneFactor(card, attDef); if(dmg < d0) mods.push('stone'); else if(dmg > d0) mods.push('weak'); }
    if(card.invincible > 0){ if(roundDmg(dmg) > 0) mods.push('immune'); dmg = 0; }
    const tick = EXPOSE_TICKS.has(dmgType) || en20Tick;
    eng28FlatPoison = null;
    if(dmgType === 'poison' && attDefId && !en20Tick && dmg > 0){ const pn = roundDmg(dmg); const got = pn > 0 ? addPoison(card, pn) : 0; if(got > 0) eng28FlatPoison = {uid: card.uid, n: got}; dmg = 0; }
    const sd = suddenDeath ? (d=> d>0 || (amount > 0 && factor !== 0 && !tick)) : null, hpWas = card.hp;
    const out = applyDamage(card, dmg, {dmgType, crush, poisonTick: (dmgType === 'poison' || dmgType === 'bleed') && !attDefId  , mods, noteHit: true, punishBy: tick ? undefined : attUid, suddenDeath: sd,
      killerUid: attUid, killerDefId: attDefId, wake: true  , shell: !en20Tick  , ignite: !!attDefId && !tick  }).dmg;
    if(card.equipment && !tick && amount > 0) eq2Wear(card, dmgType === 'acid' ? EQ2_DEF.acidWear : EQ2_DEF.hitWear, dmgType === 'acid' ? 'acid' : 'hit');
    if(dmgType === 'poison' && hpWas > 0 && !(card.hp > 0)) notePoisonDeath(card);
    return out;
  }
  function bulwarkReductionFor(pl){ return 0; }
  const BULWARK_WALL_ID = 'bulwark-wall';
  function bulwarkShieldDefOf(n){
    const id = BULWARK_WALL_ID, hp = ENG33_DEF.bulwarkWallHp; void n;
    const levelStats = {}; for(let L = 1; L <= 15; L++) levelStats[L] = {attack: 0, health: hp + Math.floor((L - 1) / 3)};
    if(!CARD_DEFS[id]) CARD_DEFS[id] = derivedDefs[id] = {id, name:'Log Wall', icon:'🪵', attack:0, health:hp, wait:0, cost:0, rarity:'common', token:true, levelStats,
      bulwarkShield:true, bulwarkWall:true, archetypes:['Structure'], species:[], subtype:'structure', effects:{guardian:true}};
    return id;
  }
  const ENG40_SUMMON_GROWTH = 0.5;
  let eng36BBc = null;
  function eng36BB(){ if(eng36BBc) return eng36BBc; eng36BBc = (typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget) || (()=>{ try{ return typeof require === 'function' ? require('./bramblewood-budget.js') : null; }catch(e){ return null; } })(); return eng36BBc; }
  function eng36BaseLevel(d){
    if(!d) return 1; if(d.baseLevel != null && Number.isFinite(Number(d.baseLevel))) return Number(d.baseLevel);
    if(d.kind === 'baby' && !d.token) return 0; const qs = d.source && (d.source.kind === 'quest' || d.source.kind === 'errand' || d.source.kind === 'base');
    if(d.faction || d.id === 'wandering-traveller') return 1; return (d.basic || d.rarity === 'starter' || d.tutorial || d.quest || qs) ? 0 : 1; }
  function eng36SummonLevelOf(src){ const sd = src && CARD_DEFS[src._sk3Base || src.defId]; const L = sd ? Number(sd.level) : NaN; return Number.isFinite(L) ? Math.max(0, Math.round(L)) : null; }
  function eng36StatsAt(td, L){
    const base = eng36BaseLevel(td), A0 = td.attack, H0 = td.health;
    const ov = td.levelStats && (td.levelStats[L] || td.levelStats[String(L)]); if(ov) return {attack: ov.attack != null ? ov.attack : A0, health: ov.health != null ? ov.health : H0};
    if(L === base) return {attack: A0, health: H0};
    if(L < base){ const r = v=> v == null ? v : Math.max(v > 0 ? 1 : 0, Math.round(v * 0.85)); return {attack: r(A0), health: r(H0)}; }
    const BB = eng36BB(); if(!BB || !BB.forgeCurve) return {attack: A0, health: H0};
    const row = BB.forgeCurve(Object.assign({}, td, {obtainMap: td.obtainMap || 0}), base, L).rows[L];
    if(row && td.levelBonus) return {attack: row.attack, health: row.health};
    const g = (v0, v)=> (v0 == null || v == null) ? v : v0 + Math.max(0, Math.floor((v - v0) * ENG40_SUMMON_GROWTH + 1e-9));
    return {attack: row ? g(A0, row.attack) : A0, health: row ? g(H0, row.health) : H0};
  }
  function eng36SummonDefId(defId, src){
    const td = CARD_DEFS[defId], L = eng36SummonLevelOf(src); if(!td || L == null || (td.level != null && Number(td.level) !== eng36BaseLevel(td))) return defId;
    const srcRoot = (CARD_DEFS[src._sk3Base || src.defId] || {}).derivedFrom || src.defId; if(defId === srcRoot || td.derivedFrom === srcRoot) return defId;
    if(L === eng36BaseLevel(td)) return defId;
    const id = defId + '~lv' + L; if(CARD_DEFS[id]) return id;
    const st = eng36StatsAt(td, L);
    CARD_DEFS[id] = derivedDefs[id] = Object.assign({}, td, {id, derivedFrom: td.derivedFrom || defId, attack: st.attack, health: st.health, level: L, baseLevel: eng36BaseLevel(td), summonLevel: L});
    return id;
  }
  function bulwarkRaise(players, sideOf, pid, src, stats, events){
    const pl = players[pid], n = Math.max(0, Math.min(5, Math.round(numN(effectsOf(src).bulwark, 1)))); if(!pl || !src || !(n > 0)) return [];
    const defId = eng36SummonDefId(bulwarkShieldDefOf(n), src)  , out = [];
    for(let k = 0; k < n; k++){
      const nc = makeBoardCard(defId); let lane = null;
      if(slotMode){ const sl = nearestFreeSlot(pl, Number.isInteger(src.slot) ? src.slot : 0, false); if(sl === null) break; lane = putInSlot(pl, nc, sl); }
      else { lane = flankOrShorter(pl, findCardSide(pl, src.uid) || 'left'); pl.row[lane].push(nc); }
      out.push(nc);
      if(recordEvents && events) events.push({type:'spawn', side:sideOf(pid), defId, count:1, cause:'triggerSpawn', kind:'bulwark', uids:[nc.uid], lane, nearUid:src.uid});
      fireSpawnFamilyTriggers(players, sideOf, pid, nc, stats, events, 'spawned');
    }
    if(out.length){ ensureStat(stats, sideOf(pid), src.defId).spawnedTokens = (ensureStat(stats, sideOf(pid), src.defId).spawnedTokens||0) + out.length;
      if(recordEvents && events) events.push({type:'statusFx', kind:'bulwark', side:sideOf(pid), attUid:src.uid, attDefId:src.defId, targetSide:sideOf(pid), targetUid:src.uid, targetDefId:src.defId, amount:out.length, hp: CARD_DEFS[defId].health}); }
    return out;
  }
  function isRampartUnit(c){ return !!(c && !c.gap && c.hp > 0 && !c.cageOf && effectsOf(c).rampart && blockerReady(c)  ); }
  function rampartShare(pl, amount){
    if(!(amount > 0) || !pl) return amount;
    if(currentAttacker && effectsOf(currentAttacker).supreme) return amount;
    const ac = currentAttacker && Number.isInteger(currentAttacker.slot) ? currentAttacker.slot : null; if(ac == null) return amount;
    const rs = rowsUnitsOf(pl).filter(c=> isRampartUnit(c) && Number.isInteger(c.slot) && Math.abs(c.slot - ac) <= 1); if(!rs.length) return amount;
    const r = eng38Best(rs, (x, y)=> Math.abs(x.slot - ac) - Math.abs(y.slot - ac));
    const share = Math.ceil(amount / 2), dmg = applyDamage(r, share, {wake: true}).dmg;
    if(recordEvents && shieldEvents) shieldEvents.push({type:'rampart', side: shieldSideOf ? shieldSideOf(pl.id) : undefined, uid:r.uid, defId:r.defId, dmg, share, bramble: amount - share, mods:dnModsFor(r.uid)});
    return amount - share;
  }
  function brambleArmorCut(pl, amount, crush){
    if(!(amount > 0) || !pl || crush) return amount;
    const u = rowsUnitsOf(pl).find(c=> c && !c.gap && c.hp > 0 && !c.cageOf && effectsOf(c).brambleArmor); if(!u) return amount;
    if(recordEvents && shieldEvents) shieldEvents.push({type:'brambleArmor', side: shieldSideOf ? shieldSideOf(pl.id) : undefined, uid:u.uid, defId:u.defId, blocked:1});
    return amount - 1;
  }
  function damageHQ(pl, amount){
    amount = roundDmg(amount);
    if(typeof pl.onHqHit === 'function'){ const r = pl.onHqHit(amount, currentAttacker); if(typeof r === 'number') return r; }
    const crush = !!(currentAttacker && effectsOf(currentAttacker).supreme);
    if(pl.perks && pl.perks.ward && amount > 0 && !crush){ pl.perks.ward = false; return 0; }
    amount = rampartShare(pl, amount);
    amount = brambleArmorCut(pl, amount, crush);
    if(amount > 0 && !crush && pl.hqArmor > 0){ const cut = Math.min(amount, pl.hqArmor); amount -= cut; if(recordEvents && shieldEvents) shieldEvents.push({type:'brambleArmor', side: shieldSideOf ? shieldSideOf(pl.id) : undefined, fortify:true, blocked:cut}); }
    if(amount > 0 && pl.hqVulnerable > 0){ amount += pl.hqVulnerable; if(recordEvents && shieldEvents) shieldEvents.push({type:'brambleVulnerable', side: shieldSideOf ? shieldSideOf(pl.id) : undefined, extra:pl.hqVulnerable}); }
    const reduced = Math.max(0, amount - (crush ? 0 : bulwarkReductionFor(pl)));
    if(reduced > 0) pl._hqHitTurn = turnNo;
    if(reduced > 0 && rules.bossGimmick){ if(pl._bgHitTurn !== turnNo){ pl._bgHitTurn = turnNo; pl._bgHits = 0; } pl._bgHits += 1; if(currentAttacker && currentAttacker.uid != null) pl._bgLastHitter = currentAttacker.uid; }
    if(isGladiator && pl.gladiatorLeaderUid!=null){
      const ld = gladiatorLeaderOf(pl);
      if(ld) ld.hp -= (suddenDeath && suddenDeathCastles && suddenDeathStage >= 2 && reduced>0) ? ld.hp : reduced;
      syncGladiatorHq(pl);
      tallyCastleDealt(pl, reduced);
      return reduced;
    }
    let toHp = reduced;
    if(pl.hq.shield > 0 && toHp > 0){ const soak = Math.min(pl.hq.shield, toHp); pl.hq.shield -= soak; toHp -= soak; }
    pl.hq.hp = Math.max(0, pl.hq.hp - toHp);
    if(suddenDeath && suddenDeathCastles && suddenDeathStage >= 2 && reduced>0){ pl.hq.hp = 0; pl.hq.shield = 0; }
    tallyCastleDealt(pl, reduced);
    return reduced;
  }
  function tallyCastleDealt(defPl, n){ const ap = curPlayers && curPlayers[defPl.id===1 ? 2 : 1]; if(ap && n > 0) ap.castleDealt = (ap.castleDealt||0) + n; }
  function pickRandomEnemyTarget(enemyPl, viewer){
    const cards = []; eng36RandUid = null;
    ['left','center','right'].forEach(side=> enemyPl.row[side].forEach(c=>{ if(c.hp>0 && (!isInvisible(c, viewer) || eng36LyingOnly(c, viewer)) && !(targetExclude && targetExclude.has(c.uid))) cards.push(c); }));
    const pool = [...cards.map(c=>({kind:'card', card:c})), {kind:'hq'}];
    const pick = pool[Math.floor(rnd()*pool.length)];
    if(pick.kind==='card' && pick.card.playingDead != null) eng36RandUid = pick.card.uid;
    if(targetExclude && pick.kind==='card') targetExclude.add(pick.card.uid);
    if(pick.kind==='card'){ const sh = shieldCall(enemyPl, pick.card); if(sh) return {kind:'card', card:sh}; }
    return pick;
  }
  const SHIELD_TOKEN = 'summoned-shield';
  let shieldEvents = null, shieldSideOf = null;
  function shieldCall(ownerPl, card){
    { const ss = spellwardFor(ownerPl, card); if(ss) return ss; }
    if(!ownerPl || !card || card.hp<=0 || card.defId===SHIELD_TOKEN || !CARD_DEFS[SHIELD_TOKEN] || sk1Anchored(card)) return null;
    const dog = upkeepUnitsOf(ownerPl).find(c=> c.hp>0 && !c.shieldCallUsed   && CARD_DEFS[c.defId] && CARD_DEFS[c.defId].effects && CARD_DEFS[c.defId].effects.shieldCall);
    if(!dog) return null;
    dog.shieldCallUsed = true;
    const shield = makeBoardCard(SHIELD_TOKEN);
    const dd = CARD_DEFS[dog.defId], lvl = Math.max(0, (Number(dd.level)||0) - (Number(dd.baseLevel)||0)); if(lvl){ shield.hp += lvl; shield.maxHp += lvl; }
    const side = ['left','center','right'].find(sd=> ownerPl.row[sd].includes(card));
    if(!side) return null;
    let toLane = side; const fromSlot = card.slot;
    if(slotMode){
      const occ = occupiedSlots(ownerPl), from = card.slot;
      let to = null; for(let d=1; d<12 && to===null; d++){ for(const sg of [1,-1]){ const sl = from + sg*d; if(!occ.has(sl)){ to = sl; break; } } }
      if(to===null) return null;
      ownerPl.row[side].splice(ownerPl.row[side].indexOf(card), 1);
      toLane = to===0 ? 'center' : (to<0 ? 'left' : 'right');
      card.slot = to; ownerPl.row[toLane].push(card);
      shield.slot = from; ownerPl.row[side].push(shield);
      syncSlots(ownerPl);
    } else {
      const arr = ownerPl.row[side];
      if(side==='center'){ arr.splice(arr.indexOf(card), 1); arr.push(shield); ownerPl.row.left.unshift(card); toLane = 'left'; }
      else arr.splice(arr.indexOf(card), 0, shield);
    }
    if(recordEvents && shieldEvents){
      const sd = shieldSideOf ? shieldSideOf(ownerPl.id) : null;
      shieldEvents.push({type:'statusFx', kind:'shieldCall', side:sd, attDefId:dog.defId, attUid:dog.uid, targetSide:sd, targetDefId:card.defId, targetUid:card.uid, shieldUid:shield.uid});
      shieldEvents.push({type:'spawn', side:sd, defId:SHIELD_TOKEN, count:1, cause:'shieldCall', uids:[shield.uid], nearUid:card.uid, lane:side, toLane, fromSlot, toSlot:card.slot, dogUid:dog.uid});
    }
    return shield;
  }
  let targetExclude = null;
  function anySide(players, playerId, boardCard){
    const live = p=> ['left','center','right'].reduce((n, s)=> n + p.row[s].filter(c=> c.hp>0 && c.uid!==boardCard.uid).length, 0);
    const a = live(players[playerId]), e = live(players[otherId(playerId)]);
    if(!a && !e) return 'enemy';
    return rnd() * (a + e) < a ? 'ally' : 'enemy';
  }
  function sharesType(a, b){ const da = a && CARD_DEFS[a.defId], db = b && CARD_DEFS[b.defId]; if(!da || !db) return false; return txShares(da, db); }
  function isKinOf(src, c){ return !!(src && c && c !== src && c.uid !== src.uid && sharesType(src, c)); }
  let kinSrc = null;
  function kinOk(src, c){ return !kinSrc || src !== kinSrc || isKinOf(src, c); }
  function resolveGeneralTarget(players, playerId, boardCard, who, sub){
    const r = resolveGeneralTarget0(players, playerId, boardCard, who === 'any' ? anySide(players, playerId, boardCard) : who, sub);
    if(targetExclude && r && r.card) targetExclude.add(r.card.uid);
    return r;
  }
  function grantees(players, playerId, boardCard, who, sub){
    const pl = players[playerId], ok = c=> c && !c.gap && c.hp > 0 && !c.cageOf; let list;
    if(who === 'self') list = [boardCard];
    else if(who !== 'enemy' && sub === 'all') list = rowsUnitsOf(pl).filter(c=> c !== boardCard && kinOk(boardCard, c));
    else if(who !== 'enemy' && (sub === 'beside' || sub === 'around')) list = (sub === 'around' && slotMode && Number.isInteger(boardCard.slot) ? surroundingOwnOf(pl, boardCard) : adjacentOf(pl, boardCard)).filter(c=> c !== boardCard && kinOk(boardCard, c));
    else { const tg = resolveGeneralTarget(players, playerId, boardCard, who, sub); list = tg ? [tg.card] : []; }
    return list.filter((c, i)=> ok(c) && list.indexOf(c) === i);
  }
  let forcedTarget = null;
  function resolveGeneralTarget0(players, playerId, boardCard, who, sub){
    const pl = players[playerId], enemy = players[otherId(playerId)];
    if(sub === 'killer') return forcedTarget && forcedTarget.hp > 0 ? {pl: who === 'ally' ? pl : enemy, card: forcedTarget} : null;
    if(sub === 'subject' || sub === 'subjectFacing'){ const sj = trigSubject; if(!sj || sj.gap || !(sj.hp > 0)) return null;
      const sPid = rowsUnitsOf(pl).includes(sj) ? playerId : (rowsUnitsOf(enemy).includes(sj) ? otherId(playerId) : 0); if(!sPid) return null;
      if(sub === 'subject') return (who === 'ally') === (sPid === playerId) ? {pl: players[sPid], card: sj} : null;
      const opp = opposingCardOf(players, sPid, sj); if(!opp || !(opp.card.hp > 0) || (who === 'ally') !== (otherId(sPid) === playerId)) return null;
      { const sh = opp.pl === enemy ? shieldCall(enemy, opp.card) : null; if(sh) return {pl:enemy, card:sh}; }
      return {pl: opp.pl, card: opp.card}; }
    if(who==='self') return {pl, card:boardCard};
    const isAlly = who==='ally';
    const sidePl = isAlly ? pl : enemy;
    const order = (isAlly && RESERVE_ACTS ? rowsUnitsOf(sidePl).filter(c=> c && !c.gap) : physicalRowOrder(sidePl)).filter(c=>c.hp>0);
    const pool = (isAlly ? order.filter(c=>c.uid!==boardCard.uid && kinOk(boardCard, c)) : order).filter(c=> !(targetExclude && targetExclude.has(c.uid)));
    if(!pool.length) return null;
    if(sub==='furthest'){
      if(isAlly){
        const fullOrder = rowOrderOf(sidePl, boardCard);
        const idx = fullOrder.findIndex(c=>c.uid===boardCard.uid);
        const far = pool.map(c=> [c, fullOrder.findIndex(x=>x.uid===c.uid)]).filter(x=> x[1] >= 0  );
        const best = eng38Best(far, (x, y)=> Math.abs(y[1]-idx) - Math.abs(x[1]-idx));
        return best ? {pl:sidePl, card:best[0]} : null;
      }
      const mySide = findCardSide(pl, boardCard.uid) || 'center';
      const farSide = mySide==='left' ? 'right' : (mySide==='right' ? 'left' : (rnd()<0.5?'left':'right'));
      const farPool = enemy.row[farSide].filter(c=>c.hp>0 && !(targetExclude && targetExclude.has(c.uid)));
      const finalPool = farPool.length ? farPool : pool;
      const pickF = finalPool[Math.floor(rnd()*finalPool.length)];
      { const sh = shieldCall(enemy, pickF); if(sh) return {pl:sidePl, card:sh}; }
      return {pl:sidePl, card: pickF};
    }
    if(sub==='adjacent'){
      if(isAlly){
        const fullOrder = rowOrderOf(sidePl, boardCard);
        const idx = fullOrder.findIndex(c=>c.uid===boardCard.uid);
        const cands = idx < 0 ? [] : [fullOrder[idx-1], fullOrder[idx+1]].concat(frontBehindOf(sidePl, boardCard)).filter(c=>c && c.hp>0 && kinOk(boardCard, c) && !(targetExclude && targetExclude.has(c.uid)));
        if(!cands.length) return null;
        return {pl:sidePl, card: cands[Math.floor(rnd()*cands.length)]};
      }
      const opp = opposingCardOf(players, playerId, boardCard);
      if(!opp) return null;
      if(targetExclude && targetExclude.has(opp.card.uid)) return null;
      { const sh = shieldCall(enemy, opp.card); if(sh) return {pl:enemy, card:sh}; }
      return {pl:enemy, card:opp.card};
    }
    const pickR = pool[Math.floor(rnd()*pool.length)];
    eng36RandUid = !isAlly && pickR && pickR.playingDead != null ? pickR.uid : null;
    if(!isAlly){ const sh = shieldCall(enemy, pickR); if(sh) return {pl:enemy, card:sh}; }
    return {pl:sidePl, card: pickR};
  }
  function applyTargetedStatus(players, sideOf, playerId, boardCard, who, sub, amount, stats, events, mySide, statusKind, mutateFn){
    const pl = players[playerId], enemy = players[otherId(playerId)];
    if(!sk1OnHitNow && bleedTick(sideOf, playerId, boardCard, stats, events, 'skill')) return;
    const targetPid = who==='enemy' ? otherId(playerId) : playerId;
    const apply = c=>{
      if(who!=='self' && ENG36_ACT_KEY[statusKind] && !eng36Lands(c, ENG36_ACT_KEY[statusKind])) return;
      mutateFn(c);
      const ev = {type:'statusFx', kind:statusKind, side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:sideOf(targetPid), targetDefId:c.defId, targetUid:c.uid};
      if(amount!=null) ev.amount = amount;
      if(recordEvents && events) events.push(ev);
      if(who!=='self' && c.hp>0 && !sk1OnHitNow){ bleedTick(sideOf, targetPid, c, stats, events, 'defend'); runCustomTriggers(players, sideOf, targetPid, c, CARD_DEFS[c.defId], 'onAttacked', stats, events); }
    };
    const dodge = c=>{ if(recordEvents && events) events.push({type:'evaded', reason:lastMissReason, side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:sideOf(targetPid), targetDefId:c.defId, targetUid:c.uid}); };
    const gated = c=>{ if(who==='self' || sub==='killer' || sk1OnHitNow || dodgeCheck(c)) apply(c); else dodge(c); };
    if(sub==='all' && who!=='self'){
      const sidePl = who==='ally' ? pl : enemy;
      if(who==='ally' && RESERVE_ACTS){ rowsUnitsOf(sidePl).forEach(c=>{ if(c && !c.gap && c.hp>0 && kinOk(boardCard, c)) apply(c); }); return; }
      ['left','center','right'].forEach(side=> sidePl.row[side].forEach(c=>{ if(c.hp>0 && kinOk(boardCard, c)) apply(c); }));
      return;
    }
    const target = resolveGeneralTarget(players, playerId, boardCard, who, sub);
    if(target && target.card) gated(target.card);
  }
  function findCardSide(pl, uid){
    if(pl.row.center.some(c=>c.uid===uid)) return 'center';
    if(pl.row.left.some(c=>c.uid===uid)) return 'left';
    if(pl.row.right.some(c=>c.uid===uid)) return 'right';
    return null;
  }
  function flankOrShorter(pl, side){
    if(side!=='center') return side;
    return pl.row.left.length <= pl.row.right.length ? 'left' : 'right';
  }
  function physicalRowOrder(pl){
    if(slotMode){
      syncSlots(pl);
      const cards = allBoardCards(pl);
      if(!cards.length) return [];
      const bySlot = new Map(cards.map(c=>[c.slot,c]));
      const lo = Math.min(...bySlot.keys()), hi = Math.max(...bySlot.keys());
      const out = [];
      for(let sl=lo; sl<=hi; sl++) out.push(bySlot.get(sl) || GAP);
      return out;
    }
    return [...pl.row.left].reverse().concat(pl.row.center, pl.row.right);
  }
  function rowOrderOf(pl, card){
    const r = slotMode ? reserveRowOf(pl, card) : 0; if(!r) return physicalRowOrder(pl);
    const rw = pl.reserve[r - 1], keys = Object.keys(rw).map(Number); if(!keys.length) return [];
    const lo = Math.min(...keys), hi = Math.max(...keys), out = []; for(let sl = lo; sl <= hi; sl++) out.push(rw[sl] || GAP); return out;
  }
  function liveRowsOf(pl){ return pl ? (RESERVE_ACTS ? rowsUnitsOf(pl).filter(c=> c && !c.gap && c.hp > 0) : allLive(pl)) : []; }
  function columnNeighboursOf(pl, card, r){
    if(!RESERVE_ACTS || !slotMode || !pl || !pl.reserve || !card || !Number.isInteger(card.slot)) return [];
    const at = rr=> rr === 0 ? allBoardCards(pl).find(c=> c.slot === card.slot) : (pl.reserve[rr - 1] || {})[card.slot];
    return [r > 0 ? at(r - 1) : null, r < pl.reserve.length ? at(r + 1) : null];
  }
  function frontBehindOf(pl, card){
    if(!RESERVE_ACTS || !slotMode || !pl || !card || !Number.isInteger(card.slot)) return [];
    const r = reserveRowOf(pl, card); if(!r && !allBoardCards(pl).includes(card)) return [];
    return columnNeighboursOf(pl, card, r).filter(c=> c && !c.gap && c !== card);
  }
  function surroundingOwnOf(pl, card){
    if(!pl || !card || !slotMode || !Number.isInteger(card.slot)) return [];
    const s0 = card.slot, r0 = reserveRowOf(pl, card), rowAt = r=> r === 0 ? allBoardCards(pl) : Object.values((pl.reserve || [])[r - 1] || {});
    const rows = [r0].concat(RESERVE_ACTS && pl.reserve ? [r0 - 1, r0 + 1].filter(r=> r >= 0 && r <= pl.reserve.length) : []);
    const out = []; rows.forEach(r=> rowAt(r).forEach(c=>{ if(c && c !== card && !c.gap && c.hp > 0 && Number.isInteger(c.slot) && Math.abs(c.slot - s0) <= 1) out.push(c); }));
    return out;
  }
  function adjacentOf(pl, card){
    if(!pl || !card) return [];
    const order = rowOrderOf(pl, card), i = order.indexOf(card);
    return (i < 0 ? [] : [order[i-1], order[i+1]]).filter(c=> c && !c.gap).concat(frontBehindOf(pl, card));
  }
  function blockerReady(n){ return !!n && !inRitual(n)   && !(n.wait > 0) && !n.stunned && !(n.frozen > 0) && !dozing(n) && !n.petrified && !(n.bound > 0) && !n.chained; }
  function isLiveGuardian(n){ return !!(n && !n.gap && n.hp > 0 && !n.hibernating   && n.diveAloft == null   && blockerReady(n)   && ((CARD_DEFS[n.defId]||{}).effects||{}).guardian); }
  function hasThornsNow(c){ return !!c && ((Number(effectsOf(c).thorns)||0) > 0 || (c.thornsBonus||0) > 0 || !!effectsOf(c).poisonBarbs  ); }
  function redirectToGuardian(enemyPl, card){
    if(!enemyPl || !card) return card;
    if(hasThornsNow(card)) return card;
    const gs = adjacentOf(enemyPl, card).filter(n=> n !== card && isLiveGuardian(n)); if(!gs.length) return card;
    return gs.length === 1 ? gs[0] : gs[Math.floor(rnd()*gs.length)];
  }
  let lastShotPull = null;
  function shotRedirect(players, sideOf, pid, shooter, t, events){
    lastShotPull = null; const enemy = players && players[otherId(pid)]; if(!enemy || !t || !(t.hp > 0) || t.cageOf) return t;
    if(wcShy(shooter, t)){ const alt = physicalRowOrder(enemy).filter(c=> c && c.hp > 0 && c !== t && !c.cageOf && !wcShy(shooter, c) && !isInvisible(c));
      if(alt.length){ const to = alt[Math.floor(rnd() * alt.length)]; wcAvoidEv(events, sideOf, pid, shooter, t, to); t = to; } }
    if(shooter && !effectsOf(shooter).stealth){ const myCols = combatColumnsOf(players[pid]); let myCol = null;
      Object.keys(myCols).forEach(k=>{ const en = myCols[k]; if(en && en.kind === 'card' && en.card && en.card.uid === shooter.uid) myCol = Number(k); });
      if(myCol !== null){ const tt = tauntTargetOf(myCols, ritualOut(combatColumnsOf(enemy))  , myCol);
        if(tt && tt.card){ if(tt.card !== t){ lastShotPull = 'taunt';
          if(recordEvents && events) events.push({type:'statusFx', kind:'taunted', side:sideOf(otherId(pid)), attDefId:tt.card.defId, attUid:tt.card.uid, targetSide:sideOf(pid), targetDefId:shooter.defId, targetUid:shooter.uid, shot:true}); }
          return tt.card; } } }
    const g = redirectToGuardian(enemy, t); if(g !== t) lastShotPull = 'guardian';
    return g;
  }
  function isLiveSpellward(n){ const e = n && ((CARD_DEFS[n.defId]||{}).effects||{}); return !!(n && !n.gap && n.hp > 0 && !n.cageOf && (e.spellward || e.spellshield)); }
  function spellwardFor(ownerPl, card){
    if(!ownerPl || !card || !(card.hp > 0)) return null;
    const ss = adjacentOf(ownerPl, card).filter(n=> n !== card && isLiveSpellward(n));
    if(!ss.length) return null;
    const s = ss.length === 1 ? ss[0] : ss[Math.floor(rnd()*ss.length)];
    if(recordEvents && shieldEvents) shieldEvents.push({type:'statusFx', kind:'spellward', side: shieldSideOf ? shieldSideOf(ownerPl.id) : undefined, attUid:s.uid, attDefId:s.defId, targetSide: shieldSideOf ? shieldSideOf(ownerPl.id) : undefined, targetUid:card.uid, targetDefId:card.defId});
    return s;
  }
  function evasiveGate(card){
    const def = CARD_DEFS[card.defId];
    if(!(def.effects && def.effects.evasive)) return true;
    return rnd() >= 0.5;
  }
  let lastMissReason = 'evasive';
  const LEGENDARY_DODGES = {};
  function legendaryDodge(reason, val){ return !!LEGENDARY_DODGES[reason] || !!(val && typeof val === 'object' && val.legendary); }
  const dodgeChance = v=> v && typeof v === 'object' ? Number(v.chance) || 0 : Number(v) || 0;
  function dodgeCheck(card, attDefId){
    lastMissReason = 'evasive';
    if(inRitual(card)){ lastMissReason = 'ritual'; return false; }
    if(card && card.diveAloft != null && card.hp > 0){ lastMissReason = card.diveMode === 'tide' ? 'under' : 'aloft'; return false; }
    if(card && card.playingDead != null && card.hp > 0){ if(eng36RandUid === card.uid){ eng36RandUid = null; return true; }   lastMissReason = 'playingDead'; return false; }
    const spot = sk3SpottedAgainst(card);
    if(isInvisible(card, attDefId) && !spot){ lastMissReason = 'invisible'; return false; }
    const ts = spot || (attDefId != null && !!((CARD_DEFS[attDefId]||{}).effects||{}).trueStrike), dfx = (card && CARD_DEFS[card.defId] && CARD_DEFS[card.defId].effects) || {};
    const L = r=> (!ts || legendaryDodge(r, dfx[r])) && !sk1Unhidden(card, r);
    if(attDefId != null && !ts && zoneN(card, 'mist')){ const ae = (CARD_DEFS[attDefId] || {}).effects || {}; if(!ae.flying && !ae.relict && !dfx.relict && !keenNoseVs(ae, dfx) && rnd() < 1/3){ lastMissReason = 'fog'; return false; } }
    if(card && card.webbed > 0) return true;
    if(dfx.mach && L('mach') && !heldFast(card) && !(card.bound > 0) && !(attDefId != null && ((CARD_DEFS[attDefId]||{}).effects||{}).antiAirOnly) && rnd() < 0.5){ lastMissReason = 'mach'; return false; }
    if(L('prey') && preyAlert(card) && rnd() < 0.5) return false;
    if(L('tide') && attDefId != null && !(CARD_DEFS[card.defId] && CARD_DEFS[card.defId].effects && CARD_DEFS[card.defId].effects.evasive) && tideEvades(card, CARD_DEFS[attDefId])) return rnd() >= 0.5;
    if(!dfx.evasive && dfx.canopyCover && L('canopyCover') && en5CanopyCover(card)){ lastMissReason = 'canopyCover'; return rnd() >= 0.5; }
    return L('evasive') && !heldFast(card)   && !(attDefId != null && keenNoseVs((CARD_DEFS[attDefId]||{}).effects, dfx, true))   ? evasiveGate(card) : true;
  }
  function keenNoseVs(ad, dd, evasive){ return (!!(ad && ad.keenSense) && !(dd && dd.flying)) || (!evasive && !!(ad && ad.sonar)); }
  function flyLevelOf(e){ return e ? ((e.mach || e.antiAirOnly) ? 2 : e.flying ? 1 : 0) : 0; }
  function attFlyLevelOf(e){ return Math.max(flyLevelOf(e), (e && e.reach && !(Number(e.reach) < 0)) ? 1 : 0); }
  const hitL = (ad, dd, defCard, spot)=> r=> (!(ad.trueStrike || spot) || legendaryDodge(r, dd[r])) && !sk1Unhidden(defCard, r);
  function flyDodgeOf(ad, dd, defCard, L){
    const aFly = attFlyLevelOf(ad), grounded = defCard.webbed > 0 || heldFast(defCard) || defCard.bound > 0 || defCard.diveExposed === combatNo || canopyMode() === 'canopy' || ashyNow();
    if(ad.antiAirOnly && !(flyLevelOf(dd) > 0 && !grounded)) return {why:'antiAir', sure:true};
    if(dd.mach && !grounded && !ad.antiAirOnly) return (!aFly && !rangedSwingOf(ad)) ? {why:'mach', sure:true} : L('mach') ? {why:'mach'} : null;
    return (dd.flying && L('flying') && !grounded && !aFly && !rangedSwingOf(ad)) ? {why:'flying'} : null;
  }
  function combatHitLands(attCard, defCard, singleTarget){
    const ad = (CARD_DEFS[attCard.defId] && CARD_DEFS[attCard.defId].effects) || {};
    const dd = (CARD_DEFS[defCard.defId] && CARD_DEFS[defCard.defId].effects) || {};
    if(inRitual(defCard)){ lastMissReason = 'ritual'; return false; }
    if(defCard.diveAloft != null && defCard.hp > 0){ lastMissReason = defCard.diveMode === 'tide' ? 'under' : 'aloft'; return false; }
    if(defCard.playingDead != null && defCard.hp > 0){ lastMissReason = 'playingDead'; return false; }
    const spot = sk3Spotted(attCard);
    if(isInvisible(defCard, attCard) && !spot){ lastMissReason = 'invisible'; return false; }
    const L = hitL(ad, dd, defCard, spot);
    const webbed = defCard.webbed > 0;
    const held = heldFast(defCard);
    const cc5 = !!dd.canopyCover && L('canopyCover') && en5CanopyCover(defCard) && en5FromAbove(ad);
    if(singleTarget && !webbed && ((dd.evasive && L('evasive') && !held && !keenNoseVs(ad, dd, true)  ) || (L('prey') && preyAlert(defCard)) || (L('tide') && tideEvades(defCard, CARD_DEFS[attCard.defId])) || (L('canopy') && canopySwift(dd)) || cc5) && !ad.fencing && rnd() < (dd.evasive && defCard.boon === 'snowVeil' ? 2/3 : 0.5)){ lastMissReason = dd.evasive ? 'evasive' : canopySwift(dd) ? 'canopy' : cc5 ? 'canopyCover' : 'evasive'; if(dd.evasive && defCard.boon === 'snowVeil') boonFire(defCard, 'dodge'); return false; }
    if(dd.swift && L('swift') && !webbed && !ad.swift && !ad.fencing && rnd() < 0.5){ lastMissReason = 'swift'; return false; }
    { const fd = flyDodgeOf(ad, dd, defCard, L); if(fd && (fd.sure || rnd() < 0.5)){ lastMissReason = fd.why; return false; } }
    if(L('slippery') && slips()){ lastMissReason = 'slippery'; return false; }
    if(defCard.smoke > 0 && L('smoke') && !ad.sonar && rnd() < 0.5){ lastMissReason = 'smoke'; return false; }
    if(dd.illusory && L('illusory') && rnd() < dodgeChance(dd.illusory)){ lastMissReason = 'illusory'; return false; }
    const keenNose = keenNoseVs(ad, dd);
    const relictSwing = !!(ad.relict || dd.relict);
    if(!relictSwing && !keenNose && L('fog') && fogMiss(attCard, defCard)){ lastMissReason = 'fog'; return false; }
    if(!relictSwing && ashyNow() && L('ashy') && !ad.darksight && !keenNose && rnd() < 0.2){ lastMissReason = 'ashy'; return false; }
    if(!relictSwing && sandstormOn() && rules.sandstorm !== 'blind'   && L('sandstorm') && !ad.dry && !keenNose && rnd() < (defCard.boon === 'sandVeil' ? 0.5 : 0.25)){ lastMissReason = 'sandstorm'; if(defCard.boon === 'sandVeil') boonFire(defCard, 'dodge'); return false; }
    if(!keenNose && dd.shadow && L('shadow') && darkNow() && attackDmgType(CARD_DEFS[attCard.defId]) !== 'magic' && rnd() < 0.5){ lastMissReason = 'shadow'; return false; }
    return true;
  }
  function rallyNow(c){ const g = c && c.rallyGrants; if(!g || !g.length) return 0; let t = 0; for(const x of g) if(combatNo <= x.until) t += x.n; return t; }
  function rallyUp(players, pid, src, n){ const pl = players[pid]; if(!pl || !(n > 0)) return [];
    const until = combatNo + (combatDepth > 0 ? 1 : 2), got = [];
    upkeepUnitsOf(pl).forEach(c=>{ if(!c || !(c.hp > 0) || c.gap) return; (c.rallyGrants || (c.rallyGrants = [])).push({n, until}); c.rallyBonus = rallyNow(c); got.push(c.uid); });
    return got; }
  function rallyTick(c){ if(c && c.rallyGrants && c.rallyGrants.length){ c.rallyGrants = c.rallyGrants.filter(x=> combatNo < x.until); c.rallyBonus = rallyNow(c); } }
  function computeRallyBonuses(players){
    [players[1], players[2]].forEach(pl=>{
      const units = upkeepUnitsOf(pl);
      units.forEach(c=>{ c.rallyBonus = rallyNow(c); });
      let nf = 0; units.forEach(c=>{ if(c.hp<=0) return; const d = CARD_DEFS[c.defId]; if(d && d.effects && d.effects.natureForce) nf += (d.effects.natureForce === true ? 1 : Number(d.effects.natureForce)||0); });
      units.forEach(c=>{ if(c.hp<=0) return; const d = CARD_DEFS[c.defId] || {};
        const elem = txIsA(d, 'Elemental'); const want = elem ? nf : 0;
        c.natureBonus = want; const had = c.natureHp || 0, delta = want - had; if(delta){ c.maxHp = Math.max(1, (c.maxHp||c.hp) + delta); c.hp = en20HpAfter(c.hp, c.maxHp, had, want);   c.natureHp = want; } });
      { const kin = {}; units.forEach(c=>{ if(c.hp<=0) return; const k = ((CARD_DEFS[c.defId]||{}).effects||{}).kinship;
          if(k && k.type){ const t = kin[k.type] || (kin[k.type] = [0,0]); t[0] += Number(k.atk)||0; t[1] += Number(k.hp)||0; } });
        units.forEach(c=>{ if(c.hp<=0) return; const d = CARD_DEFS[c.defId] || {};
          let a = 0, h = 0; Object.keys(kin).forEach(t=>{ if(txIsA(d, t)){ a += kin[t][0]; h += kin[t][1]; } });
          c.kinBonus = a; const had = c.kinHp || 0, dl = h - had; if(dl){ c.maxHp = Math.max(1, (c.maxHp||c.hp) + dl); c.hp = en20HpAfter(c.hp, c.maxHp, had, h);   c.kinHp = h; } }); }
      const rowGroups = [['left','center','right'].flatMap(side=> pl.row[side])].concat(RESERVE_ACTS && slotMode && pl.reserve ? pl.reserve.map(rw=> Object.values(rw)) : []);
      rowGroups.forEach(group=>{ const live = group.filter(c=> c && c.hp > 0 && !c.gap);
        let posOf;
        if(slotMode){ syncSlots(pl); posOf = c=> c.slot; } else { const order = physicalRowOrder(pl); posOf = c=> order.indexOf(c); }
        const taken = new Set(live.flatMap(c=> slotMode ? unitSlots(c) : [posOf(c)]));
        live.forEach(c=>{ const e = (CARD_DEFS[c.defId]||{}).effects || {};
          const pv = v=> Array.isArray(v) ? [Number(v[0])||0, Number(v[1])||0] : (v === true ? [1,1] : [Number(v)||0, Number(v)||0]);
          let a = 0, h = 0; const p = posOf(c), near = [p-2, p-1, p+1, p+2];
          if(e.loneWolf){ const [x, y] = pv(e.loneWolf); const n = near.filter(q=> !taken.has(q)).length, steps = n + (n === 4 ? 1 : 0); a += x*steps; h += y*steps; }
          if(e.sociable){ const [x, y] = pv(e.sociable); const n = near.filter(q=> taken.has(q)).length, steps = n + (n === 4 ? 1 : 0); a += x*steps; h += y*steps; }
          c.packBonus = a; const had = c.packHp || 0, d = h - had; if(d){ c.maxHp = Math.max(1, (c.maxHp||c.hp) + d); c.hp = en20HpAfter(c.hp, c.maxHp, had, h);   c.packHp = h; } }); });
      const pr = prayerOf(pl);
      units.forEach(c=>{ const d = CARD_DEFS[c.defId]; c.worshipBonus = (d && d.effects && d.effects.worship) ? Math.floor(pr / 3) : 0; });
    });
    sk3Sync(players);
  }
  function corrodeOn(t, n){ t.corrode = Math.max(t.corrode || 0, Number(n) || 0); t._corrodeJustSet = true; return t.corrode; }
  function dauntOf(card){ const c0 = Math.max(0, (card && card.dauntN)||0); const d = card && card.daunts; if(!d || !d.length) return c0; let t = c0; for(const x of d) if(x.until >= combatNo) t += x.n; return t; }
  function en8DauntUse(card, events, sideOf, pid, why){ if(!card || !(card.dauntN > 0)) return; card.dauntN -= 1; if(recordEvents && events) events.push({type:'statusFx', kind:'dauntFade', side:sideOf ? sideOf(pid) : undefined, targetUid:card.uid, targetDefId:card.defId, left:card.dauntN, why}); }
  function effAtk(card){
    const base = Math.max(0, (card.atk||0) + (card.rallyBonus||0) + (card.worshipBonus||0) + (card.natureBonus||0) + (card.packBonus||0) + (card.kinBonus||0) + (card.sk1Atk||0)   + hoardBonus(card) - (card.corrode||0) - dauntOf(card) - sk3StenchOf(card));
    return (card.staggered>0) ? base*0.5 : base;
  }
  let healWork = 0;
  function applyHeal(card, amount, side, events, hopts){
    let n = Math.max(0, amount|0); if(!card || card.hp<=0 || !n) return 0;
    if(isStructureCard(card)) return 0;
    if(noHeal(card)) return 0;
    { const hp = pidOfLive(card); if(hp) n += auraN(curPlayers[hp], 'herbalist'); }
    if(eng26IsUndead(card) && !(hopts && hopts.ownRegen)) return eng26UndeadHeal(card, n, side, events);
    const stanch = 0;
    if(stanch > 0){ healWork++; card.bleed -= stanch; n -= stanch; if(recordEvents && events) events.push({type:'statusFx', kind:'stanch', side, attDefId:card.defId, attUid:card.uid, targetSide:side, targetDefId:card.defId, targetUid:card.uid, amount:stanch}); }
    const healed = Math.min(card.maxHp - card.hp, n); if(healed > 0){ healWork++; card.hp += healed; }
    return healed;
  }
  function eng26IsUndead(c){ const d = c && CARD_DEFS[c._condBase || c.defId]; return !!(d && ((d.species || []).includes('Undead') || d.subtype === 'undead' || c.undeadToken || (d.effects && d.effects.undead)  )) && !isStructureCard(c); }
  let eng33Pass = 0;
  function eng33CanPlayDead(c){ return !!(c && !c.gap && c.hp <= 0 && !c.thanatosisUsed && !c.nullified && !c.cageOf && !isStructureCard(c) && effectsOf(c).thanatosis); }
  function eng33PlayDead(players, sideOf, killCredit, events){ let n = 0;
    [1,2].forEach(pid=> players[pid] && (RESERVE_ACTS ? rowsUnitsOf(players[pid]) : allBoardCards(players[pid])).forEach(c=>{ if(!eng33CanPlayDead(c)) return;
      c.thanatosisUsed = true; c.playingDead = eng33Pass; c.hp = 1; c.fell = false;   c.maxHp = Math.max(1, c.maxHp || 0);   n++;
      if(killCredit) delete killCredit[c.uid]; c.killedBy = null; c.killedByDef = null; c.killedByPid = null;
      c.poison = 0; c.gpoison = 0; c.toxin = 0; c.decay = 0; c.bleed = 0; c.exposed = 0; c.exploit = 0; c.vulnerable = 0; c.feeble = 0;   c.scar = 0; c.stunned = false; c.frozen = 0; c.paralyzed = 0; c.brittle = 0; c.curse = 0;
      if(recordEvents && events) events.push({type:'statusFx', kind:'thanatosis', side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId}); }));
    return n; }
  function eng33Wake(players, sideOf, events){
    [1,2].forEach(pid=> players[pid] && upkeepUnitsOf(players[pid]).forEach(c=>{ if(!c || c.playingDead == null || c.playingDead === eng33Pass  ) return;
      c.playingDead = null; if(c.hp > 0){ c.hp = Math.max(1, Math.min(c.hp, c.maxHp || 1)); if(c.boon === 'restlessDead'){ c.hp = Math.max(1, c.maxHp); boonFire(c, 'revive', events); } }
      if(recordEvents && events) events.push({type:'statusFx', kind:'thanatosisWake', side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId, hp:c.hp}); })); }
  const ENG33_DEF = {poisonous: 2, bulwarkWallHp: 5};
  function eng33PoisonousN(def){ const v = def && def.effects && def.effects.poisonous; return !v ? 0 : v === true ? ENG33_DEF.poisonous : Math.max(0, Math.round(Number(v) || 0)); }
  function eng33Envenom(src, t, n, side, tSide, events){
    if(!(n > 0) || !t || !(t.hp > 0) || t.cageOf || isStructureCard(t) || resistFactor(t.defId, 'poison', CARD_DEFS[src.defId]) === 0 || immunityOf(t)) return 0;
    t.poison = (t.poison||0) + n;
    if(recordEvents && events) events.push({type:'statusFx', kind:'poisonous', side, attDefId:src.defId, attUid:src.uid, targetSide:tSide, targetDefId:t.defId, targetUid:t.uid, amount:n, total:t.poison});
    return n; }
  function eng33PoisonousDeath(players, sideOf, pl, card, events){
    const n = eng33PoisonousN(CARD_DEFS[card.defId]); if(!(n > 0) || card.killedBy == null || card.nullified) return 0;
    const foe = players[otherId(pl.id)]; const k = foe && rowsUnitsOf(foe).find(x=> x && x.uid === card.killedBy); if(!k) return 0;
    return eng33Envenom(card, k, n, sideOf(pl.id), sideOf(foe.id), events); }
  function wcN(def){ const v = def && def.effects && def.effects.warningColours; return !v ? 0 : v === true ? 1 : Math.max(0, Math.round(Number(v) || 0)); }
  function wcDeath(players, sideOf, pl, card, events){
    const n = wcN(CARD_DEFS[card.defId]), foe = players[otherId(pl.id)]; if(!(n > 0) || card.nullified || !foe) return;
    const k = card.killedBy != null ? rowsUnitsOf(foe).find(x=> x && x.uid === card.killedBy) : null; if(k) eng33Envenom(card, k, n, sideOf(pl.id), sideOf(foe.id), events);
    const saw = upkeepUnitsOf(foe).filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf); saw.forEach(c=>{ c.wcWarned = Math.max(c.wcWarned || 0, turnNo + 1); });
    if(saw.length && recordEvents && events) events.push({type:'statusFx', kind:'warningColours', side:sideOf(pl.id), attUid:card.uid, attDefId:card.defId, targetSide:sideOf(foe.id), targetUid:saw[0].uid, targetDefId:saw[0].defId, uids:saw.map(c=> c.uid), amount:n}); }
  const wcShy = (att, c)=> !!(att && c && att.wcWarned >= turnNo && wcN(CARD_DEFS[c.defId]) > 0);
  function wcAvoidEv(events, sideOf, attPid, att, from, to){ if(recordEvents && events) events.push({type:'statusFx', kind:'wcAvoid', side:sideOf(attPid), attUid:att.uid, attDefId:att.defId, targetSide:sideOf(otherId(attPid)), targetUid:to.uid, targetDefId:to.defId, fromUid:from.uid}); }
  function eng26UndeadHeal(card, n, side, events){
    if(!(n > 0)) return 0; healWork++;
    const dmg = damageCardFlat(card, n, 'true', null, null, {tick: true});
    if(recordEvents && events) events.push({type:'undeadHeal', side, uid:card.uid, defId:card.defId, targetSide:side, targetUid:card.uid, targetDefId:card.defId, amount:n, dmg});
    return 0;
  }
  function eng26Cleansable(players, pid, c){ if(!c) return false; const cell = players ? cellKeyOf(players, pid, c) : null;
    return SK1_CLEANSE.some(k=> c[k] > 0) || !!(c.daunts && c.daunts.length) || c.dauntN > 0 || !!(cell && curses[cell] > 0); }
  function eng26UndeadCure(c, n, side, events, by, kind){
    const b = Number.isFinite(n) && n > 0 ? Math.round(n) : 1; c.bleed = (c.bleed||0) + b; ghostBleedClamp(c);
    if(recordEvents && events) events.push({type:'undeadCure', side, kind, attDefId: by ? by.defId : null, attUid: by ? by.uid : null, uid:c.uid, defId:c.defId, targetSide:side, targetUid:c.uid, targetDefId:c.defId, bleed:b});
    return b;
  }
  function cleanseCounters(players, pid, c, budget){
    let n = budget === Infinity ? Infinity : budget|0, removed = 0;
    const take = (k)=>{ if(n<=0 || !(c[k]>0)) return; const d = Math.min(n, c[k]|0); c[k] -= d; n -= d; removed += d; };
    const cell = cellKeyOf(players, pid, c);
    if(cell && curses[cell] > 0 && n > 0){ const d = Math.min(n, curses[cell]); curses[cell] -= d; n -= d; removed += d; if(!curses[cell]) delete curses[cell]; }
    return removed + sk1CleanseUnit(c, n);
  }
  function bleedTick(sideOf, ownerId, card, stats, events, cause){
    ghostBleedClamp(card);
    if(!card || card.hp<=0 || !(card.bleed>0)) return;
    if((cause==='skill' || cause==='attack') && (card.wait||0) > 0) return;
    if(cause==='defend') return;
    if(eng36Rel(card, 'bleed') === 'immune'){ card.bleed = 0; return; }
    const dmg = damageCardFlat(card, eng36Dot(card, 'bleed', card.bleed)  , 'bleed');
    card._bledOn = combatNo;
    ensureStat(stats, sideOf(ownerId), card.defId).taken += dmg;
    if(recordEvents && events) events.push({type:'bleedTick', side:sideOf(ownerId), defId:card.defId, uid:card.uid, dmg, cause, decay:false, mods:dnModsFor(card.uid)});
    if(card.hp <= 0){ card._bledOut = true; return true; } return false;
  }
  function statusDecayHeld(){
    const P = curPlayers; if(!P) return false;
    return [1,2].some(pid=> P[pid] && P[pid].row && upkeepUnitsOf(P[pid]).some(c=> c && !c.gap && c.hp > 0 && CARD_DEFS[c.defId] && CARD_DEFS[c.defId].effects && CARD_DEFS[c.defId].effects.festering));
  }
  function stunRoundsOf(v){ const n = v === true ? 1 : Number(v) || 0; return n > 5 ? 1 : Math.max(1, Math.round(n)); }
  const ENG36_PREFIX = 'status:';
  const ENG36_ACT_KEY = {stun:'stun', rend:'brittle'  , enfeeble:'feeble'  , brittle:'brittle'  };
  const ENG36_SK3_KEY = {silence:'silence', stymie:'stymie', exhaust:'exhaust', petrify:'petrify', vulnerable:'shock', stench:'stench'};
  const ENG36_HIT_KEY = {freeze:'freeze', sleep:'sleep', paralyze:'paralyze', stunOnHit:'stun', blind:'blind', tipsy:'tipsy', confuse:'confuse', shock:'shock', stagger:'stagger'};
  function eng36Rel(c, key){
    if(!c || c.kind === 'hq' || c.gap) return null; const d = CARD_DEFS[c.defId]; if(!d) return null;
    const k = ENG36_PREFIX + key, e = d.effects || {}, has = l=> Array.isArray(l) && l.includes(k);
    if(has(e.immune)) return 'immune';
    const r = has(e.resist) || has(d.resist), w = has(e.weakness);
    return r && w ? null : r ? 'resist' : w ? 'weak' : null;
  }
  function eng36Ev(c, key, rel){ if(rel === 'immune' || rel === 'resist') en20Ev(c, 'eng36Resist', {status: key, immune: rel === 'immune' || undefined}); }
  function eng36Dot(c, key, n){ const rel = eng36Rel(c, key); if(!rel || !(n > 0)) return n; if(rel === 'immune') return 0; return rel === 'resist' ? Math.floor(n / 2) : n * 2; }
  function eng36Chance(c, key, pct){ const rel = eng36Rel(c, key); if(!rel) return pct; if(rel === 'immune') return 0; return rel === 'resist' ? Math.max(0, pct - 50) : Math.min(100, pct + 50); }
  function eng36Lands(c, key){ const rel = eng36Rel(c, key); if(!rel || rel === 'weak') return true; const ok = rel === 'resist' && rnd() < 0.5; if(!ok) eng36Ev(c, key, rel); return ok; }
  function rollStatusOnHit(kind, cfg, defCard, mySide, attCard, sideOfFn, enemyId, events){
    if(!cfg || !defCard || defCard.hp<=0) return;
    if(confusedFumbles(attCard, mySide, events, kind)) return;
    if(attCard && slips()){ if(recordEvents && events) events.push({type:'slipFizzle', side:mySide, defId:attCard.defId, uid:attCard.uid, what:kind}); return; }
    let chance = (typeof cfg==='object') ? Number(cfg.chance)||0 : Number(cfg)||0;
    let duration = (typeof cfg==='object') ? Math.max(1, Number(cfg.duration)||1) : 1;
    if(kind==='stunOnHit'){ chance = 100/3; duration = stunRoundsOf(cfg); }
    if(kind==='blind' && typeof cfg !== 'object'){ chance = 100; duration = Math.max(1, numN(cfg, 1)); }
    let eng36Rolled = false;
    { const sk = ENG36_HIT_KEY[kind], rel = sk && chance > 0 ? eng36Rel(defCard, sk) : null;
      if(rel){ const adj = eng36Chance(defCard, sk, chance); if(adj <= 0){ eng36Ev(defCard, sk, rel); return; }
        const roll = rnd(); if(roll >= adj / 100){ if(rel === 'resist' && roll < chance / 100) eng36Ev(defCard, sk, rel); return; }
        eng36Rolled = true; } }
    if(!eng36Rolled && (chance<=0 || rnd()>=(chance/100))) return;
    if(kind==='freeze'){ defCard.frozen = Math.max(defCard.frozen||0, duration); defCard._frozenJustSet = true; }
    else if(kind==='sleep' && effectsOf(defCard).wakeful){ defCard._wokeBy = null; if(recordEvents && events) events.push({type:'statusFx', kind:'wakeful', side:mySide, attDefId:attCard.defId, attUid:attCard.uid, targetSide:sideOfFn(enemyId), targetDefId:defCard.defId, targetUid:defCard.uid}); return; }
    else if(kind==='sleep'){ const wb = defCard._wokeBy, carried = wb && attCard && wb.uid === attCard.uid && wb.t === turnNo ? (wb.n || 0) : 0; defCard._wokeBy = null;
      const had = Math.max(0, defCard.asleep||0, carried); defCard.asleep = Math.max(had, Math.min(had + duration, duration + 1)); defCard._asleepJustSet = true; }
    else if(kind==='paralyze'){ defCard.paralyzed = Math.max(defCard.paralyzed||0, duration); defCard._paralyzedJustSet = true; }
    else if(kind==='stunOnHit'){ defCard.stunned = Math.max(defCard.stunned|0, duration); defCard._stunnedJustSet = true; }
    else if(kind==='blind'){ if(effectsOf(defCard).keenSense || effectsOf(defCard).sonar || effectsOf(defCard).trueStrike) return;   defCard.blind = Math.max(defCard.blind||0, duration); defCard._blindJustSet = true; }
    else if(kind==='tipsy'){ defCard.tipsy = Math.max(defCard.tipsy||0, duration); defCard._tipsyJustSet = true; }
    else if(kind==='confuse'){
      if(rules.psychicDampener){ duration -= 1; if(recordEvents && events) events.push({type:'dampened', side:mySide, defId:attCard && attCard.defId, uid:attCard && attCard.uid, targetUid:defCard.uid, what:'confuse', left:duration}); if(duration <= 0) return; }
      defCard.confused = Math.max(defCard.confused||0, duration); defCard._confusedJustSet = true; }
    else if(kind==='shock'){ defCard.shocked = Math.max(defCard.shocked||0, duration); defCard._shockedJustSet = true; }
    else if(kind==='stagger'){ defCard.staggered = Math.max(defCard.staggered||0, duration); defCard._staggeredJustSet = true; }
    else return;
    if(recordEvents && events) events.push({type:'statusFx', kind, side:mySide, attDefId:attCard.defId, attUid:attCard.uid, targetSide:sideOfFn(enemyId), targetDefId:defCard.defId, targetUid:defCard.uid, left: kind === 'sleep' ? defCard.asleep : undefined});
  }
  function combatColumnsOf(pl){
    const map = {};
    if(slotMode){
      syncSlots(pl);
      allBoardCards(pl).forEach(c=>{ map[c.slot] = {kind:'card', card:c, dir: c.slot<0 ? 1 : (c.slot>0 ? -1 : 0)}; });
      allBoardCards(pl).forEach(c=>{ const t = hugeTailOf(c); if(t != null && !map[t]) Object.defineProperty(map, t, {value:{kind:'card', card:c, dir: t<0 ? 1 : (t>0 ? -1 : 0), tail:true}, enumerable:false}); });
      return map;
    }
    if(pl.row.center.length>1) throw new Error('combatColumnsOf: row.center held '+pl.row.center.length+' cards — it must never hold more than 1 (see placeCard\'s auto-center-if-empty rule and the collapse-in refill guard)');
    pl.row.center.forEach(c=>{ map[0] = {kind:'card', card:c, dir:0}; });
    pl.row.left.forEach((c,i)=>{ map[-(i+1)] = {kind:'card', card:c, dir:1}; });
    pl.row.right.forEach((c,i)=>{ map[(i+1)] = {kind:'card', card:c, dir:-1}; });
    return map;
  }
  function resolveLiveTarget(myCols, enemyCols, myCol){
    if(slotMode){
      const e = enemyCols[myCol];
      if(e && e.kind==='card' && e.card.hp>0 && e.card.diveAloft == null   && !inRitual(e.card)   && e.card.playingDead == null  ){ e.col = myCol; return e; }
      const me = myCols && myCols[myCol], tail = me && !me.tail ? hugeTailOf(me.card) : null;
      if(tail != null) return resolveLiveTarget(null, enemyCols, tail);
      return {kind:'hq'};
    }
    const myKeys = Object.keys(myCols).map(Number).sort((a,b)=>a-b);
    const enemyKeys = Object.keys(enemyCols).map(Number).sort((a,b)=>a-b);
    const i = myKeys.indexOf(myCol) + 1;
    const nS = myKeys.length, nE = enemyKeys.length;
    if(i<=0 || nE===0) return {kind:'hq'};
    const jf = i + (nE - nS) / 2;
    function slotAt(j){
      if(j<1 || j>nE) return null;
      const col = enemyKeys[j-1];
      const entry = enemyCols[col];
      if(entry && entry.kind==='card' && entry.card.hp>0 && entry.card.diveAloft == null   && entry.card.playingDead == null   && !inRitual(entry.card)  ){ entry.col = col; return entry; }
      return null;
    }
    if(Number.isInteger(jf)) return slotAt(jf) || {kind:'hq'};
    const lo = slotAt(Math.floor(jf)), hi = slotAt(Math.ceil(jf));
    if(lo && hi) return rnd()<0.5 ? lo : hi;
    if(lo || hi) return lo || hi;
    return {kind:'hq'};
  }
  function prongLanes(myCols, enemyCols, myCol){
    if(slotMode) return {integer:true, left:myCol - 1, right:myCol + 1, near:[myCol - 1, myCol + 1], dist:c=> Math.abs(c - myCol), at:o=> myCol + o, shift:(c, o)=> c + o};
    const myKeys = Object.keys(myCols).map(Number).sort((a,b)=>a-b);
    const enemyKeys = Object.keys(enemyCols).map(Number).sort((a,b)=>a-b);
    const i = myKeys.indexOf(myCol) + 1, nS = myKeys.length, nE = enemyKeys.length;
    const jf = i + (nE - nS) / 2;
    const colAt = j=> (j >= 1 && j <= nE) ? enemyKeys[j-1] : null;
    const dist = c=> { const j = enemyKeys.indexOf(c) + 1; return j > 0 ? Math.abs(j - jf) : 99; };
    const shift = (c, o)=>{ const j = enemyKeys.indexOf(c) + 1; return j > 0 ? colAt(j + o) : null; };
    if(Number.isInteger(jf)) return {integer:true, left:colAt(jf - 1), right:colAt(jf + 1), near:[colAt(jf - 1), colAt(jf + 1)], dist, at:o=> colAt(jf + o), shift};
    return {integer:false, left:colAt(Math.floor(jf)), right:colAt(Math.ceil(jf)), near:[colAt(Math.floor(jf)), colAt(Math.ceil(jf))], dist, at:()=> null, shift};
  }
  function liveColOf(pl, uid){
    const cols = combatColumnsOf(pl);
    for(const colStr of Object.keys(cols)){
      const entry = cols[colStr];
      if(entry.kind==='card' && entry.card.uid===uid) return {col:Number(colStr), dir:entry.dir};
    }
    return null;
  }
  function liveSharedPos(pl, uid){
    if(slotMode){ syncSlots(pl); const c = allBoardCards(pl).find(x=>x.uid===uid); return c ? c.slot : null; }
    const cols = combatColumnsOf(pl);
    const keys = Object.keys(cols).map(Number).sort((a,b)=>a-b);
    let col = null;
    for(const k of keys){ if(cols[k].kind==='card' && cols[k].card.uid===uid){ col = k; break; } }
    if(col===null) return null;
    const i = keys.indexOf(col) + 1, n = keys.length;
    return i - n/2;
  }
  function directFrontOf(myCols, enemyCols, myCol){
    if(slotMode){ const e = enemyCols[myCol]; return (e && e.kind==='card' && e.card.hp>0) ? e.card : null; }
    const myKeys = Object.keys(myCols).map(Number).sort((a,b)=>a-b), enemyKeys = Object.keys(enemyCols).map(Number).sort((a,b)=>a-b);
    const i = myKeys.indexOf(myCol) + 1, jf = i + (enemyKeys.length - myKeys.length)/2;
    if(i<=0 || !Number.isInteger(jf) || jf<1 || jf>enemyKeys.length) return null;
    const e = enemyCols[enemyKeys[jf-1]]; return (e && e.kind==='card' && e.card.hp>0) ? e.card : null;
  }
  function nearestEnemyCard(players, myId, card, myCols, enemyCols, myCol){
    const front = directFrontOf(myCols, enemyCols, myCol);
    const colOf = c=>{ for(const k of Object.keys(enemyCols)){ const e = enemyCols[k]; if(e.kind==='card' && e.card===c){ e.col = Number(k); return e; } } return null; };
    if(front){ const e = colOf(front); if(e) return {entry:e, direct:true}; }
    const enemyId = otherId(myId), me = slotMode ? myCol : liveSharedPos(players[myId], card.uid);
    if(me===null || me===undefined) return null;
    let best = [], bestD = Infinity;
    Object.keys(enemyCols).forEach(k=>{ const e = enemyCols[k]; if(e.kind!=='card' || e.card.hp<=0 || inRitual(e.card)  ) return;
      const p = slotMode ? Number(k) : liveSharedPos(players[enemyId], e.card.uid); if(p===null) return; const d = Math.abs(p - me);
      if(d < bestD - 1e-9){ bestD = d; best = [k]; } else if(Math.abs(d - bestD) < 1e-9) best.push(k); });
    if(!best.length) return null;
    const k = best[Math.floor(rnd()*best.length)], e = enemyCols[k]; e.col = Number(k);
    return {entry:e, direct:false};
  }
  function findNextLiveCardBeyond(enemyCols, fromCol, dir){
    const cols = Object.keys(enemyCols).map(Number).filter(c => dir===0 ? c!==fromCol : (dir<0 ? c<fromCol : c>fromCol));
    cols.sort((a,b)=> Math.abs(a-fromCol)-Math.abs(b-fromCol));
    for(const c of cols){
      const entry = enemyCols[c];
      if(entry.kind==='card' && entry.card.hp>0 && !inRitual(entry.card)  ){ entry.col = c; return entry; }
    }
    return null;
  }
  function applySpite(players, sideOf, victimOwnerId, victim, src, dmg, stats, events, killCredit){
    if(!victim || !src || src === victim || !(dmg > 0) || !(src.hp > 0)) return;
    const vd = CARD_DEFS[victim.defId], n = vd && vd.effects && Number(vd.effects.spiteful);
    if(!(n > 0)) return;
    const d = damageCardFlat(src, n, 'physical', victim.defId);
    if(stats){ ensureStat(stats, sideOf(victimOwnerId), victim.defId).dealt += d; }
    if(recordEvents && events) events.push({type:'statusFx', kind:'spite', side:sideOf(victimOwnerId), attDefId:victim.defId, attUid:victim.uid, targetSide:sideOf(otherId(victimOwnerId)), targetDefId:src.defId, targetUid:src.uid, amount:d});
    if(src.hp <= 0 && killCredit){ killCredit[src.uid] = killCredit[src.uid] || new Set(); killCredit[src.uid].add(statKey(sideOf(victimOwnerId), victim.defId)); }
  }
  const N1 = {struckCap: 2, berries: 3, berryBoost: 2};
  function revengeStrike(players, sideOf, pid, card, killer, stats, events, killCredit){
    const amt = effAtk(card), fid = otherId(pid); if(!effectsOf(card).revenge || !(amt > 0) || !players[fid]) return;
    let t = killer && killer.hp > 0 && !killer.gap && !killer.cageOf && !inRitual(killer) && rowsUnitsOf(players[fid]).includes(killer) ? killer : null;
    if(!t){ const o = opposingCardOf(players, pid, card); t = o && o.card && !o.card.cageOf && o.card.hp > 0 ? o.card : null; }
    if(!t) return;
    const cd = CARD_DEFS[card.defId], type = cd.dmgType || 'physical', r = damageCard(t, amt, type, card);
    ensureStat(stats, sideOf(pid), card.defId).dealt += r.dmg; ensureStat(stats, sideOf(fid), t.defId).taken += r.dmg;
    if(recordEvents && events) events.push({type:'revenge', side:sideOf(pid), attDefId:card.defId, attUid:card.uid, targetSide:sideOf(fid), targetDefId:t.defId, targetUid:t.uid, dmg:r.dmg, dmgType:type, mods:dnModsFor(t.uid)});
    eng34MeleeHit(players, sideOf, pid, card, t, r.dmg, events, killCredit, 'revenge', null, {stats, elemental: r.elementalAmount > 0, noReact: true});
    if(t.hp <= 0 && killCredit) (killCredit[t.uid] = killCredit[t.uid] || new Set()).add(statKey(sideOf(pid), card.defId));
  }
  function n1AllyStruck(players, sideOf, pid, hit, stats, events){
    if(!hit || hit.kind === 'hq' || !(hit.hp > 0) || !players[pid]) return;
    upkeepUnitsOf(players[pid]).forEach(c=>{ if(c && c !== hit && !c.gap && c.hp > 0 && !c.cageOf && s2Has(c, 'onAllyStruck')) runCustomTriggers(players, sideOf, pid, c, CARD_DEFS[c.defId], 'onAllyStruck', stats, events, {subjectCard: hit}); });
  }
  const n1Hurt = (pl, self)=> upkeepUnitsOf(pl).filter(o=> o && !o.gap && o.hp > 0 && !o.cageOf && o !== self && o.hp < o.maxHp && !isStructureCard(o));
  function n1Nurse(players, sideOf, pl, c, n, stats, events){
    const e = effectsOf(c), list = e.nursingWho === 'all' ? n1Hurt(pl, c) : [nurseTargetOf(pl, c)].filter(Boolean); if(!list.length) return;
    if(e.nursingBerries && c.sk2Berries > 0){ c.sk2Berries--; n += N1.berryBoost;
      if(recordEvents && events) events.push({type:'statusFx', kind:'n1Berry', side:sideOf(pl.id), attDefId:c.defId, attUid:c.uid, targetSide:sideOf(pl.id), targetDefId:list[0].defId, targetUid:list[0].uid, amount:1, total:c.sk2Berries}); }
    list.forEach(t=>{ if(!(t.hp > 0)) return; const h = applyHeal(t, n, sideOf(pl.id), events); if(h > 0) fireHealTriggers(players, sideOf, pl.id, c, t, h, stats, events, 'nursing'); });
  }
  function n1HandBerries(players, sideOf, pl, c, stats, events){
    const n = c.sk2Berries || 0, side = sideOf(pl.id); if(!(n > 0)){ c.n1Parcel = false; return; }
    const t = eng38Best(n1Hurt(pl, c), (x, y)=> (y.maxHp - y.hp) - (x.maxHp - x.hp)); if(!t) return;
    c.sk2Berries = 0; c.n1Parcel = false;
    if(recordEvents && events) events.push({type:'statusFx', kind:'n1Parcel', side, attDefId:c.defId, attUid:c.uid, targetSide:side, targetDefId:t.defId, targetUid:t.uid, amount:n, total:0});
    const h = applyHeal(t, n, side, events); if(h > 0) fireHealTriggers(players, sideOf, pl.id, c, t, h, stats, events, 'forage');
  }
  const n1DiesOnPlay = d=> !!(d && d.effects && d.effects.injuredDeadly && injuryOf(d, Number(d.health) || 0, true) >= (Number(d.health) || 0) && !d.effects.endurance && !d.effects.thanatosis);
  function n1SkillCount(d){ const e = d.effects || {}; return Object.keys(e).length - (e.revenge ? 1 : 0); }
  function n1HitWorth(c, n){ return !c ? 0 : Math.min(n, c.hp) * 0.45 + (n >= c.hp ? (c.atk || 0) + 1 : 0); }
  function n1DeathWorth(players, aiId, d){ const e = d.effects || {}, ai = players[aiId], foes = aiFoes(allLive(players[otherId(aiId)])), sum = n=> foes.reduce((t, c)=> t + n1HitWorth(c, n), 0), top = n=> Math.max(0, ...foes.map(c=> n1HitWorth(c, n)));
    let v = (e.nova ? sum(w2N(d, 'nova')) : 0) + (e.revenge ? top(Number(d.attack) || 0) : 0);
    if(e.onDeathSpawn){ const k = CARD_DEFS[e.onDeathSpawn.defId] || {}; v += (e.onDeathSpawn.count || 1) * ((k.attack || 0) + (k.health || 0) * 0.45); }
    trigsOf(d).forEach(t=>{ if(t.on !== 'onDeath') return; const n = Number(t.amount) || 1;
      v += t.do === 'damage' ? (t.sub === 'all' ? sum(n) : top(n)) : t.do === 'heal' ? Math.min(n, Math.max(0, ...n1Hurt(ai, null).map(c=> c.maxHp - c.hp))) * 0.45 : t.do === 'drawCard' ? 1.5 * (t.count || 1) : t.do === 'gain' ? n : t.who === 'killer' ? 0 : 0.75; });
    return v; }
  function n1Worth(players, aiId, id, body){ const d = CARD_DEFS[id] || {}, e = d.effects || {}, ai = players[aiId]; let v = 0;
    if(n1DiesOnPlay(d)){ const w = n1DeathWorth(players, aiId, d); return w < 1.5 ? -99 : w - body; }
    const others = allLive(ai).length, hurt = n1Hurt(ai, null).length;
    if(e.nursingWho === 'all') v += Math.min(4, Math.max(hurt, others * 0.5)) * numN(e.nursing, 2) * 0.5;
    if(e.nursingBerries) v += others ? 1 : 0;
    if(e.deliveryRes === 'berry') v += hurt ? numN(e.delivery, 1) * 0.4 : -0.5;
    if(trigsOf(d).some(t=> t.on === 'onAllyStruck')) v += Math.min(3, others) * 0.6;
    return v; }
  function counterStrike(players, sideOf, ownerId, card, stats, events, killCredit, attacker){
    const cd = CARD_DEFS[card.defId];
    if(!cd || !cd.effects || !cd.effects.counterattack || card.hp <= 0 || card.wait > 0 || card.stunned || card.frozen > 0 || dozing(card)) return;
    if(!attacker || attacker.gap || !(attacker.hp > 0) || inRitual(attacker) || card.counterRound === combatNo) return;
    let opp = {card: attacker};
    const amt = effAtk(card); if(!(amt > 0)) return;
    card.counterRound = combatNo;
    if(confusedFumbles(card, sideOf(ownerId), events, 'counter')) return;
    let guardedUid = null; { const g = redirectToGuardian(players[otherId(ownerId)], opp.card); if(g && g !== opp.card){ guardedUid = opp.card.uid; opp = {card: g}; } }
    const r = damageCard(opp.card, amt, cd.dmgType || 'physical', card);
    ensureStat(stats, sideOf(ownerId), card.defId).dealt += r.dmg; ensureStat(stats, sideOf(otherId(ownerId)), opp.card.defId).taken += r.dmg;
    if(recordEvents && events){ events.push({type:'hit', side:sideOf(ownerId), attDefId:card.defId, attUid:card.uid, targetSide:sideOf(otherId(ownerId)), targetDefId:opp.card.defId, targetUid:opp.card.uid, mods:dnModsFor(opp.card.uid), dmg:r.dmg, dmgType:cd.dmgType || 'physical', armorBlocked:r.armorBlocked, armorSoaked:r.armorSoaked||0, counter:true, guardianRedirect: guardedUid != null || undefined, guardedUid: guardedUid != null ? guardedUid : undefined});
      events.push({type:'statusFx', kind:'counter', side:sideOf(ownerId), attDefId:card.defId, attUid:card.uid, targetSide:sideOf(otherId(ownerId)), targetDefId:opp.card.defId, targetUid:opp.card.uid, amount:r.dmg}); }
    eng34MeleeHit(players, sideOf, ownerId, card, opp.card, r.dmg, events, killCredit, 'counter', null, {stats, elemental: r.elementalAmount > 0});
    if(opp.card.hp <= 0 && killCredit){ killCredit[opp.card.uid] = killCredit[opp.card.uid] || new Set(); killCredit[opp.card.uid].add(statKey(sideOf(ownerId), card.defId)); }
    if(opp.card.hp <= 0 && !card.duelWon){ card.duelWon = true; trDirty = true; }
  }
  function counterHolds(players, ownerId, card){
    const opp = opposingCardOf(players, ownerId, card); if(opp && opp.card && opp.card.hp > 0) return true;
    return !!(RESERVE_ACTS && slotMode && rowTargetAt(players[otherId(ownerId)], card.slot));
  }
  function opposingCardOf(players, ownerId, boardCard){
    if(slotMode){
      syncSlots(players[ownerId]);
      const enemy = players[otherId(ownerId)];
      const e = combatColumnsOf(enemy)[boardCard.slot];
      return (e && e.card.hp>0 && !inRitual(e.card)  ) ? {pl:enemy, card:e.card} : null;
    }
    const ownerSideKey = findCardSide(players[ownerId], boardCard.uid);
    if(!ownerSideKey) return null;
    const ownCols = combatColumnsOf(players[ownerId]);
    const ownKeys = Object.keys(ownCols).map(Number).sort((a,b)=>a-b);
    let myCol = null;
    Object.keys(ownCols).forEach(cStr=>{ const e = ownCols[cStr]; if(e.kind==='card' && e.card.uid===boardCard.uid) myCol = Number(cStr); });
    if(myCol===null) return null;
    const i = ownKeys.indexOf(myCol) + 1, nS = ownKeys.length;
    const enemy = players[otherId(ownerId)];
    const enemyCols = combatColumnsOf(enemy);
    const enemyKeys = Object.keys(enemyCols).map(Number).sort((a,b)=>a-b);
    const nE = enemyKeys.length;
    if(i<=0 || nE===0) return null;
    const jf = i + (nE - nS) / 2;
    const candidates = Number.isInteger(jf) ? [jf] : [Math.floor(jf), Math.ceil(jf)];
    for(const j of candidates){
      if(j<1 || j>nE) continue;
      const col = enemyKeys[j-1];
      const direct = enemyCols[col];
      if(direct && direct.kind==='card' && direct.card.hp>0 && !inRitual(direct.card)  ) return {pl:enemy, card:direct.card};
    }
    return null;
  }
  function canAffordExile(pl, exileCost, excludeUid){
    if(!exileCost || !exileCost.count) return true;
    const zoneArr = exileCost.zone==='graveyard' ? pl.graveyard : pl.hand.filter(h=>h.uid!==excludeUid);
    return zoneArr.length >= exileCost.count;
  }
  function handGain(pl, t){ const amount = Math.max(0, Number(t.amount)||0), resource = t.resource || 'lumber', k = resource === 'pearl' ? 'pearls' : resource; if(!amount) return null;
    pl[k] = (pl[k]||0) + amount; return {resource, amount}; }
  function fireOnExile(players, sideOf, playerId, defId, stats, events){
    const def = CARD_DEFS[defId];
    if(!def || !def.effects || !Array.isArray(def.effects.triggers)) return;
    if(!def.effects.triggers.some(t=>t.on==='onExile')) return;
    const pl = players[playerId], mySide = sideOf(playerId);
    def.effects.triggers.filter(t=>t.on==='onExile').forEach(t=>{
      if(t.do==='gain'){ const g = handGain(pl, t); if(g && recordEvents && events) events.push({type:g.resource, side:mySide, defId, amount:g.amount}); }
      else if(t.do==='drawCard'){ draw(pl, t.count||1, mySide, stats, events); }
    });
  }
  function payExileCost(players, sideOf, playerId, exileCost, excludeUid, stats, events){
    const pl = players[playerId], sideOfPl = sideOf(playerId);
    if(!exileCost || !exileCost.count) return;
    for(let i=0;i<exileCost.count;i++){
      if(exileCost.zone==='graveyard'){
        if(!pl.graveyard.length) break;
        const idx = Math.floor(rnd()*pl.graveyard.length);
        const [g] = pl.graveyard.splice(idx,1);
        pl.exile.push(g); pl.echoes = (pl.echoes||0) + 1;
        ensureStat(stats, sideOfPl, g.defId).exiled++;
        if(recordEvents && events) events.push({type:'exile', side:sideOfPl, defId:g.defId, zone:'graveyard'});
        fireOnExile(players, sideOf, playerId, g.defId, stats, events);
      } else {
        const pool = pl.hand.filter(h=>h.uid!==excludeUid);
        if(!pool.length) break;
        const pick = pool[Math.floor(rnd()*pool.length)];
        const idx = pl.hand.findIndex(h=>h.uid===pick.uid);
        const [h] = pl.hand.splice(idx,1);
        pl.exile.push({defId:h.defId}); pl.echoes = (pl.echoes||0) + 1;
        ensureStat(stats, sideOfPl, h.defId).exiled++;
        if(recordEvents && events) events.push({type:'exile', side:sideOfPl, defId:h.defId, zone:'hand'});
        fireOnExile(players, sideOf, playerId, h.defId, stats, events);
        fireOnSacrifice(players, sideOf, playerId, null, h.defId, stats, events, 'offering');
      }
    }
  }
  function prayerTokensOf(c){ return (c && c.hp > 0 && !c.gap) ? (Number(c.prayerTokens)||0) : 0; }
  function prayerOf(pl){
    if(!pl) return 0;
    let n = Number(pl.prayerTokens)||0;
    upkeepUnitsOf(pl).forEach(c=>{ n += prayerTokensOf(c); });
    return n;
  }
  function removePrayerTokens(pl, n){
    if(!pl) return 0; let left = Math.max(0, Math.floor(Number(n)||0)); const want = left;
    upkeepUnitsOf(pl).filter(c=> prayerTokensOf(c) > 0).sort((a, b)=> a.prayerTokens - b.prayerTokens || a.uid - b.uid).forEach(c=>{
      const k = Math.min(left, c.prayerTokens); c.prayerTokens -= k; left -= k; });
    if(left > 0){ const k = Math.min(left, Number(pl.prayerTokens)||0); pl.prayerTokens = (Number(pl.prayerTokens)||0) - k; left -= k; }
    return want - left;
  }
  function prayerNOf(c){ const v = effectsOf(c).prayer; return v === true ? 1 : Math.max(0, Math.floor(Number(v)||0)); }
  function prayerRateOf(pl){ return pl ? upkeepUnitsOf(pl).filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf).reduce((t, c)=> t + prayerNOf(c), 0) : 0; }
  function prayerTick(players, sideOf, events){
    [players[1], players[2]].filter(pl=> pl && inUpkeep(pl)).forEach(pl=> upkeepUnitsOf(pl).forEach(c=>{
      if(!c || c.gap || !(c.hp > 0) || c.cageOf) return; const n = prayerNOf(c); if(!(n > 0)) return;
      c.prayerTokens = (Number(c.prayerTokens)||0) + n;
      if(recordEvents && events) events.push({type:'statusFx', kind:'prayer', side:sideOf(pl.id), attDefId:c.defId, attUid:c.uid, targetSide:sideOf(pl.id), targetDefId:c.defId, targetUid:c.uid, amount:n, total:c.prayerTokens}); }));
  }
  const RELIC_KEEPS = ['flying', 'swimmer', 'guardian', 'pierce', 'reach', 'evasive', 'swift', 'shadow', 'stealth', 'nocturnal', 'diurnal', 'crepuscular',
    'darksight', 'dry', 'tide', 'quick', 'keenEye', 'keenSense', 'mountainClimber', 'sunshy', 'nightblind', 'changeling'];
  function relicDefOf(defId){ const base = CARD_DEFS[defId], root = base.derivedFrom || base.id, id = root + '~relic';
    if(!CARD_DEFS[id]){ const pe = base.effects || {}, eff = {};
      RELIC_KEEPS.forEach(k=>{ const v = pe[k]; if(!v) return; eff[k] = (k === 'pierce' && typeof v === 'number') ? v : true; });
      const src = CARD_DEFS[root] || base, nm = src.name || root;
      CARD_DEFS[id] = derivedDefs[id] = Object.assign({}, src, {id, name: nm + ' Relic'  , attack:1, health:1, wait:0, cost:0,
        stoneCost:0, metalCost:0, uraniumCost:0, graceCost:0, devilryCost:0, prayerReq:0, exileCost:null, darkSummon:false, levelStats:undefined,
        derivedFrom: root, token:true, relicOf: root, effects: eff}); }
    return id; }
  function prayerReqOf(defId){ const d = CARD_DEFS[defId]; return (d && Number(d.prayerReq)) || 0; }
  function isEcclesiaDef(defId){ const d = CARD_DEFS[defId]; return !!(d && (d.prayerReq > 0 || d.mechanicLine==='grace' || (d.archetypes||[]).includes('Ecclesia'))); }
  function prayerOfferReady(pl){ return !!pl && pl.prayerOfferTurn !== turnNo && !pl.discardUsedThisTurn; }
  function canOfferPrayer(pl, defId, offerUid){ return isEcclesiaDef(defId) && prayerOfferReady(pl) && pl.hand.some(h=> h.uid===offerUid); }
  function castSpell(players, sideOf, pid, def, stats, events){
    if(sk3CastSpell(players, sideOf, pid, def, stats, events)) return;
    const sp = def.spell || {}, n = Math.max(0, Number(sp.amount)||0), mine = allLive(players[pid]), foes = allLive(players[otherId(pid)]), hit = [];
    if(sp.do === 'hasten' || sp.do === 'tailwind') mine.forEach(c=>{ if(c.wait > 0){ const w = c.wait; c.wait = Math.max(0, c.wait - n); hit.push({uid:c.uid, amount:w - c.wait}); } });
    if(sp.do === 'tailwind') mine.forEach(c=>{ const e = (CARD_DEFS[c.defId]||{}).effects || {}; if(e.flying && quietStills(c, sideOf(pid), events, 'tailwind')) return;   if(e.flying){ c.ffCounters = (c.ffCounters||0) + 1; if(recordEvents && events) events.push({type:'statusFx', kind:'tailwind', side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetUid:c.uid, targetDefId:c.defId, amount:1}); } });
    else if(sp.do === 'mend') mine.forEach(c=>{ if(isStructureCard(c)) return;   const h = Math.min(n, c.maxHp - c.hp); if(h > 0){ c.hp += h; hit.push({uid:c.uid, amount:h}); } });
    else if(sp.do === 'sap') foes.forEach(c=>{ const a = Math.min(n, c.atk); if(a > 0){ c.atk -= a; c.baseAtk = Math.max(0, (c.baseAtk||0) - a); hit.push({uid:c.uid, amount:a}); } });
    if(recordEvents && events) events.push({type:'spell', side:sideOf(pid), defId:def.id, action:sp.do, amount:n, targets:hit});
  }
  function payOreCosts(pl, defId){ const od = CARD_DEFS[defId] || {}; pl.stone = (pl.stone||0) - (od.stoneCost||0); pl.metal = (pl.metal||0) - (od.metalCost||0); pl.uranium = (pl.uranium||0) - (od.uraniumCost||0); pearlSettle(pl); }
  function canPlay(pl, defId, excludeUid, discount, prayerBonus){
    { const ct = CARD_DEFS[defId] && CARD_DEFS[defId].cardType; if(ct === 'materia') return false;
      if(ct === 'equipment' && !eqHasTarget(pl)) return false; if(isHazardDef(CARD_DEFS[defId]) && !slotMode) return false; }
    if(isEvoluteDef(defId) && !evoBasesFor(pl, defId).length) return false;
    let cost = costOfCard(defId), pCost = graceCostOfCard(defId), dCost = devilryCostOfCard(defId); const exCost = exileCostOfCard(defId);
    if(discount > 0){ const fromDark = Math.min(dCost, discount); dCost -= fromDark; cost = Math.max(0, cost - (discount - fromDark)); }
    if((pl.skipTurns||0) > 0) return false;
    const isField = CARD_DEFS[defId] && CARD_DEFS[defId].field;
    const isDark = CARD_DEFS[defId] && CARD_DEFS[defId].darkSummon;
    if(isDark ? (pl.darkUsed||0) >= darkPerTurn(pl) : isField ? pl.fieldTurn === turnNo : noPlayDef(CARD_DEFS[defId]) ? false   : pl.playedThisTurn) return false;
    { const od = CARD_DEFS[defId] || {}; if(!canAfford(pl, cost, od.stoneCost||0, od.metalCost||0) || (od.uraniumCost||0) > (pl.uranium||0)) return false; }
    if(pCost > pl.grace) return false;
    if(dCost > pl.devilry) return false;
    if(!canAffordExile(pl, exCost, excludeUid)) return false;
    { const req = prayerReqOf(defId); if(req > 0 && prayerOf(pl) + (prayerBonus||0) < req) return false; }
    return true;
  }
  function arrivalBoardCard(players, sideOf, playerId, hc, fdef, firstCardEver, events){
    const pl = players[playerId];
    const boardCard = makeBoardCard(hc.defId);
    if(hc && hc.boonBack) boardCard.boonBack = true;
    if(firstCardEver && fdef && fdef.effects && fdef.effects.vanguard){ const vn = s17N(fdef, 'vanguard');
      boardCard.atk += vn; boardCard.baseAtk += vn; boardCard.hp += vn; boardCard.maxHp += vn; boardCard.vanguardUp = vn; }
    if(hc.consterned > 0){ const n = hc.consterned|0, a0 = boardCard.atk|0, h0 = boardCard.maxHp|0;
      boardCard.atk = Math.max(0, a0 - n); boardCard.baseAtk = Math.max(0, (boardCard.baseAtk|0) - n); boardCard.maxHp = Math.max(1, h0 - n); boardCard.hp = Math.min(boardCard.hp, boardCard.maxHp); boardCard.consterned = n; }
    if(pl.unitHpBonus){ boardCard.hp += pl.unitHpBonus; boardCard.maxHp += pl.unitHpBonus; }
    if(pl.unitAtkBonus){ boardCard.atk += pl.unitAtkBonus; boardCard.baseAtk += pl.unitAtkBonus; }
    applyArrivalPerks(pl, boardCard);
    if(boardCard.boon && SELFISH_BOONS[boardCard.boon] && (SELFISH_BOONS[boardCard.boon].grant || SELFISH_BOONS[boardCard.boon].double)) boonFire(boardCard, 'arrive', events);
    { const foeP = players[otherId(playerId)]; if(foeP && foeP.enemyWaitBonus > 0 && (foeP._logjamLeft == null ? (foeP._logjamLeft = 3) : foeP._logjamLeft) > 0){ foeP._logjamLeft--; boardCard.wait = (boardCard.wait||0) + foeP.enemyWaitBonus; if(recordEvents && events) events.push({type:'statusFx', kind:'logjam', side:sideOf(playerId), targetSide:sideOf(playerId), targetDefId:boardCard.defId, targetUid:boardCard.uid, amount:foeP.enemyWaitBonus}); } }
    if(pl.flyerAtkBonus && CARD_DEFS[boardCard.defId] && CARD_DEFS[boardCard.defId].effects && CARD_DEFS[boardCard.defId].effects.flying){ boardCard.atk += pl.flyerAtkBonus; boardCard.baseAtk += pl.flyerAtkBonus; }
    c18HabitatBonus(pl, boardCard);
    if(pl.firstUnitAtkBonus && !pl.firstUnitBonusUsed){
      boardCard.atk += pl.firstUnitAtkBonus;
      boardCard.baseAtk += pl.firstUnitAtkBonus;
      pl.firstUnitBonusUsed = true;
    }
    if(fdef && fdef.effects && fdef.effects.leader) eng26ApplyLeaderBoon(pl, boardCard);
    return boardCard;
  }
  function injuryOf(d, hp, mayDie){ const v = d && d.effects && d.effects.injured; return !v ? 0 : Math.max(0, Math.min(v === true ? 1 : Math.floor(Number(v) || 0), mayDie && d.effects.injuredDeadly ? hp : hp - 1)); }
  function injurySelf(sideOf, pid, c, stats, events, mayDie){
    const n = injuryOf(CARD_DEFS[c.defId], c.hp, mayDie); if(!(n > 0)) return;
    const dmg = applyDamage(c, n, {dmgType:'true', raw:true, noteHit:true, shell:true}).dmg; ensureStat(stats, sideOf(pid), c.defId).taken += dmg;
    if(recordEvents && events) events.push({type:'injury', side:sideOf(pid), uid:c.uid, defId:c.defId, dmg, hp:c.hp, deadly: !(c.hp > 0) || undefined}); }
  function previewPlayStats(players, playerId, handUid){
    const pl0 = players && players[playerId]; const hc0 = pl0 && (pl0.hand || []).find(h=> h.uid === handUid); if(!hc0) return null;
    const fdef = CARD_DEFS[hc0.defId];
    if(!fdef || fdef.field || fdef.cardType === 'spell' || isEquipDef(fdef) || isHazardDef(fdef) || isEvoluteDef(hc0.defId) || typeof fdef.attack !== 'number' || !(fdef.health > 0)) return null;
    const u0 = uidCounter, cur0 = curPlayers, fm0 = fullMoonWas, ds0 = derivedSeq;
    try{
      const clone = JSON.parse(JSON.stringify(players)), pl = clone[playerId], hc = pl.hand.find(h=> h.uid === handUid);
      const sideOf = pid=> pid === 1 ? 'A' : 'B';
      const c = arrivalBoardCard(clone, sideOf, playerId, hc, fdef, !pl.cardsPlayedEver, null);
      if(slotMode){ const t = resolvePlacementSlot(pl, 'right'); if(t === null) return null; putInSlot(pl, c, t); }
      else pl.row[pl.row.center.length === 0 ? 'center' : 'right'].push(c);
      curPlayers = clone;
      computeRallyBonuses(clone);
      sk1SyncAuras(clone, sideOf, null);
      syncPhaseStats(clone, sideOf, null);
      let atk = Math.max(0, effAtk(c) + swarmBonus(c) + defianceBonus(c) + phaseBonus(c) + (c.inspired||0) + tideAtk(c) - chokeOf(c));
      if(isRaging(c) && !quietOn()) atk *= 2;
      return {atk: Math.round(atk), hp: c.hp - injuryOf(fdef, c.hp, true), maxHp: c.maxHp, wait: c.wait};
    }catch(e){ return null; }
    finally{
      uidCounter = u0; curPlayers = cur0; fullMoonWas = fm0;
      if(derivedSeq !== ds0){ Object.keys(derivedDefs).forEach(id=>{ const n = Number(String(id).split('~dv').pop()); if(n > ds0){ delete derivedDefs[id]; delete CARD_DEFS[id]; } }); derivedSeq = ds0; }
    }
  }
  function placeCard(players, sideOf, playerId, uid, side, stats, events, popts){
    const pl = players[playerId];
    const idx = pl.hand.findIndex(h=>h.uid===uid);
    if(idx===-1) return false;
    const hc = pl.hand[idx];
    const discount = (popts && popts.discount) || 0;
    const offerUid = (popts && popts.prayerOffer != null && popts.prayerOffer !== uid && canOfferPrayer(pl, hc.defId, popts.prayerOffer)) ? popts.prayerOffer : null;
    if(!canPlay(pl, hc.defId, uid, discount, offerUid != null ? 1 : 0)) return false;
    { const ed = CARD_DEFS[hc.defId]; if(isEquipDef(ed)) return placeEquipment(players, sideOf, playerId, uid, side, stats, events);
      if(isHazardDef(ed)) return placeHazard(players, sideOf, playerId, uid, popts && popts.hazardPid != null ? popts.hazardPid : null, side, stats, events); }
    let evoBase = null;
    if(isEvoluteDef(hc.defId)){
      const ontoUid = popts && popts.onto != null ? popts.onto : null;
      evoBase = ontoUid != null ? (allLive(pl).find(c=> c.uid === ontoUid) || null) : (typeof side === 'number' ? frontCardAt(pl, side) : null);
      if(!evoBase || (popts && popts.reserve) || !evoLegalBase(pl, hc.defId, evoBase)) return false;
    }
    let paraHost = null;
    if(popts && popts.parasiteOn != null){ if(!isParasiteDef(CARD_DEFS[hc.defId]) || popts.reserve || evoBase) return false;
      paraHost = parasiteTargets(players, playerId).find(c=> c.uid === popts.parasiteOn) || null; if(!paraHost) return false; }
    const freeFront = !!(popts && popts.freeSlot && !popts.reserve && !evoBase && typeof side === 'number' && freeCellOk(pl, 0, side) && (!((CARD_DEFS[hc.defId] || {}).effects || {}).huge || [side - 1, side + 1].some(n=> hugeRoom(pl, n, occupiedSlots(pl)))));
    const targetSlot = slotMode && !evoBase ? (freeFront ? side : resolvePlacementSlot(pl, side, hc.defId)) : null;
    const fdef = CARD_DEFS[hc.defId];
    const firstCardEver = !pl.cardsPlayedEver;
    if(fdef && fdef.field && FIELDS[fdef.field.id]){ pl.cardsPlayedEver = (pl.cardsPlayedEver||0) + 1;
      pl.hand.splice(idx,1);
      pl.lumber -= costOfCard(hc.defId); pearlSettle(pl);
      pl.fieldTurn = turnNo;
      pl.graveyard.push({defId: hc.defId});
      const sgWas = signNow(); setField(fdef.field.id, fdef.field.rounds || 3, sideOf(playerId), fdef.field.sign);
      draw(pl, 1, sideOf(playerId), stats, events);
      ensureStat(stats, sideOf(playerId), hc.defId).played++;
      if(recordEvents && events) events.push({type:'fieldSet', side: sideOf(playerId), defId: hc.defId, field: fdef.field.id, rounds: fdef.field.rounds || 3, sign: signNow() || undefined});
      if(sgWas || signNow()) syncPhaseStats(players, sideOf, events);
      return true;
    }
    if(fdef && fdef.cardType === 'spell'){ pl.cardsPlayedEver = (pl.cardsPlayedEver||0) + 1;
      pl.hand.splice(idx,1);
      pl.lumber -= costOfCard(hc.defId); pearlSettle(pl); markPlayed(pl);
      pl.graveyard.push({defId: hc.defId});
      ensureStat(stats, sideOf(playerId), hc.defId).played++;
      castSpell(players, sideOf, playerId, fdef, stats, events);
      watchScan(players, sideOf, stats, events);
      return true;
    }
    const resRow = (popts && popts.reserve) ? (popts.reserve|0) : 0;
    if(resRow){ if(!pl.reserve || typeof side !== 'number' || !(legalReserveSlots(pl, resRow).includes(side) || (popts.freeSlot && freeCellOk(pl, resRow, side)))) return false; }
    else if(slotMode && targetSlot===null && !evoBase && !paraHost) return false;
    if(offerUid != null){
      const oi = pl.hand.findIndex(h=> h.uid===offerUid), off = pl.hand.splice(oi, 1)[0];
      pl.exile.push({defId: off.defId}); pl.echoes = (pl.echoes||0) + 1; pl.prayerOfferTurn = turnNo;
      pl.discardUsedThisTurn = true; pl.prayerTokens = (Number(pl.prayerTokens)||0) + 1;
      if(recordEvents && events) events.push({type:'exile', side:sideOf(playerId), defId:off.defId, zone:'hand', prayer:true});
      if(recordEvents && events) events.push({type:'statusFx', kind:'prayer', offering:true, player:true, side:sideOf(playerId), attDefId:hc.defId, targetSide:sideOf(playerId), targetDefId:hc.defId, amount:1, total:pl.prayerTokens});
      fireOnSacrifice(players, sideOf, playerId, null, off.defId, stats, events, 'offering');
    }
    pl.hand.splice(pl.hand.findIndex(h=> h.uid===uid), 1);
    { let dC = devilryCostOfCard(hc.defId), lC = costOfCard(hc.defId); if(discount > 0){ const fd = Math.min(dC, discount); dC -= fd; lC = Math.max(0, lC - (discount - fd)); }
      pl.lumber -= lC; pl.devilry -= dC; }
    pl.grace -= graceCostOfCard(hc.defId);
    payOreCosts(pl, hc.defId);
    payExileCost(players, sideOf, playerId, exileCostOfCard(hc.defId), uid, stats, events);
    if(fdef && fdef.darkSummon) pl.darkUsed = (pl.darkUsed||0) + 1;
    else if(isTinyDef(fdef)) pl.tinyPlays = (pl.tinyPlays||0) + 1;
    else if(isGorgeDef(fdef)){ pl.tinyPlays = (pl.tinyPlays||0) + 1; pl.hugeOwed = (pl.hugeOwed||0) + 1; pl.hugeOwedDefId = hc.defId; pl.gorgeOwed = true; }
    else { markPlayed(pl); if(isHugePlayDef(fdef)){ pl.hugeOwed = (pl.hugeOwed||0) + 1; pl.hugeOwedDefId = hc.defId; } }
    pl.cardsPlayedEver = (pl.cardsPlayedEver||0) + 1;
    const boardCard = arrivalBoardCard(players, sideOf, playerId, hc, fdef, firstCardEver, events);
    boardCard.fromHand = true;
    pl.lastPlayedUid = boardCard.uid;
    if(pl.hugeOwed && pl.hugeOwedDefId === hc.defId) pl.hugeOwedUid = boardCard.uid;
    if(evoBase) return evoluteMerge(players, sideOf, playerId, boardCard, evoBase, stats, events);
    if(paraHost) return eq2Attach(players, sideOf, playerId, boardCard, paraHost, stats, events);
    if(resRow){
      boardCard.slot = side; pl.reserve[resRow-1][side] = boardCard;
      ensureStat(stats, sideOf(playerId), hc.defId).played++;
      if(recordEvents && events) events.push({type:'play', side:sideOf(playerId), defId:hc.defId, uid:boardCard.uid, reserve:resRow, slot:side}); eng26LeaderBoonEvent(boardCard, sideOf(playerId), events);
      injurySelf(sideOf, playerId, boardCard, stats, events, true);
      if(!(boardCard.hp > 0)) settleFalls(players, sideOf, stats, events);
      return true;
    }
    let actualSide;
    if(slotMode){ actualSide = putInSlot(pl, boardCard, targetSlot); }
    else { actualSide = pl.row.center.length===0 ? 'center' : side; pl.row[actualSide].push(boardCard); }
    ensureStat(stats, sideOf(playerId), hc.defId).played++;
    if(recordEvents && events) events.push({type:'play', side:sideOf(playerId), defId:hc.defId, uid:boardCard.uid, boardSide:actualSide, slot:boardCard.slot, consterned: boardCard.consterned || undefined}); eng26LeaderBoonEvent(boardCard, sideOf(playerId), events);
    if(boardCard.vanguardUp && recordEvents && events) events.push({type:'statusFx', kind:'vanguard', side:sideOf(playerId), attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:sideOf(playerId), targetDefId:boardCard.defId, targetUid:boardCard.uid, amount:boardCard.vanguardUp});
    { const f = slotMode && floorAt(playerId, boardCard.slot); if(f && f.zone && tileStands(f)) syncPhaseStats(players, sideOf, events); }
    injurySelf(sideOf, playerId, boardCard, stats, events, true);
    boardCard._readyAtPlay = true;
    arriveWithCoin(players, sideOf, playerId, boardCard, stats, events);
    const opponent = players[otherId(playerId)];
    ['left','center','right'].forEach(s=> opponent.row[s].forEach(c=>{
      if(c.hp>0 && c.chained) maybeBreakChain(players, sideOf, otherId(playerId), c, stats, events, {kind:'enemySpawn'});
    }));
    springAmbush(players, sideOf, playerId, boardCard, stats, events);
    settleArrivalDeaths(players, sideOf, stats, events);
    readyOnArrival(players, sideOf, playerId, boardCard, stats, events);
    try{ syncPhaseStats(players, sideOf, events); }catch(e){}
    return true;
  }
  function arriveWithCoin(players, sideOf, playerId, boardCard, stats, events){
    const watched = curInitiative !== playerId && upkeepUnitsOf(players[otherId(playerId)]).some(a=> a && a.hp > 0 && (effectsOf(a).ambush || trigsOf(CARD_DEFS[a.defId]).some(t=> t.on === 'onEnemyEnter')));
    if(watched) springAmbush(players, sideOf, playerId, boardCard, stats, events);
    if(boardCard.hp > 0) applyOnSpawnEffects(players, sideOf, playerId, boardCard, stats, events);
    fireSpawnFamilyTriggers(players, sideOf, playerId, boardCard, stats, events, 'played');
  }
  function debugSpawnCard(players, sideOf, playerId, defId, side, stats, events){
    if(!CARD_DEFS[defId]) return false;
    const pl = players[playerId];
    const boardCard = makeBoardCard(defId);
    applyArrivalPerks(pl, boardCard);
    let actualSide;
    if(slotMode){ const sl = resolvePlacementSlot(pl, side, defId); if(sl===null) return false; actualSide = putInSlot(pl, boardCard, sl); }
    else { actualSide = pl.row.center.length===0 ? 'center' : side; pl.row[actualSide].push(boardCard); }
    ensureStat(stats, sideOf(playerId), defId).played++;
    if(recordEvents && events) events.push({type:'play', side:sideOf(playerId), defId, uid:boardCard.uid, boardSide:actualSide, slot:boardCard.slot});
    boardCard._readyAtPlay = true;
    arriveWithCoin(players, sideOf, playerId, boardCard, stats, events);
    const opponent = players[otherId(playerId)];
    ['left','center','right'].forEach(s=> opponent.row[s].forEach(c=>{
      if(c.hp>0 && c.chained) maybeBreakChain(players, sideOf, otherId(playerId), c, stats, events, {kind:'enemySpawn'});
    }));
    springAmbush(players, sideOf, playerId, boardCard, stats, events);
    settleArrivalDeaths(players, sideOf, stats, events);
    readyOnArrival(players, sideOf, playerId, boardCard, stats, events);
    try{ syncPhaseStats(players, sideOf, events); }catch(e){}
    return true;
  }
  const GROWTH_TOKEN = 'growth-sprout';
  function nearestFreeSlot(pl, s0, selfOk){ syncSlots(pl); const used = new Set(allBoardCards(pl).flatMap(unitSlots)),   free = sl=> !used.has(sl); s0 = Number.isInteger(s0) ? s0 : 0;
    if(selfOk && free(s0)) return s0;
    for(let d = 1; d < 16; d++){ const a = free(s0 - d), b = free(s0 + d); if(a && b) return rnd() < .5 ? s0 - d : s0 + d; if(a) return s0 - d; if(b) return s0 + d; }
    return null; }
  function spawnBeside(players, sideOf, pid, src, defId, stats, events, kind){
    const pl = players[pid]; if(!pl || !CARD_DEFS[defId]) return null;
    if(kind === 'sprout') defId = eng36SummonDefId(defId, src);
    const nc = makeBoardCard(defId); let lane;
    const srcRow = slotMode ? reserveRowOf(pl, src) : 0;
    if(srcRow){ const sl = rowFreeSlotNear(pl, srcRow, src.slot, false); if(sl === null) return null; rowPut(pl, srcRow, sl, nc, src); lane = null; }
    else if(slotMode){ const sl = nearestFreeSlot(pl, src.slot, false); if(sl === null) return null; lane = putInSlot(pl, nc, sl); }
    else { lane = flankOrShorter(pl, findCardSide(pl, src.uid) || 'left'); pl.row[lane].push(nc); }
    ensureStat(stats, sideOf(pid), src.defId).spawnedTokens = (ensureStat(stats, sideOf(pid), src.defId).spawnedTokens||0) + 1;
    if(recordEvents && events) events.push(Object.assign({type:'spawn', side:sideOf(pid), defId, count:1, cause:'triggerSpawn', kind, uids:[nc.uid], lane, nearUid:src.uid}, srcRow ? {row:srcRow, slot:nc.slot} : {}));
    fireSpawnFamilyTriggers(players, sideOf, pid, nc, stats, events, 'spawned');
    return nc;
  }
  function restlessMoves(players, sideOf, stats, events){
    if(!slotMode) return;
    [1,2].forEach(pid=>{ const pl = players[pid], foe = players[otherId(pid)]; if(!pl || !foe) return;
      allBoardCards(pl).filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf && !stuckFast(c) && effectsOf(c).restless).forEach(c=>{
        syncSlots(pl); syncSlots(foe);
        const foes = allBoardCards(foe).filter(x=> x && !x.gap && x.hp > 0 && !x.cageOf && Number.isInteger(x.slot)); if(!foes.length) return;
        const s0 = c.slot, fs = foes.flatMap(unitSlots); if(fs.includes(s0)) return;
        const best = Math.min(...fs.map(sl=> Math.abs(sl - s0))); const near = fs.filter(sl=> Math.abs(sl - s0) === best);
        const dirs = [...new Set(near.map(sl=> Math.sign(sl - s0)))]; const dir = dirs.length > 1 ? (rnd() < .5 ? -1 : 1) : dirs[0];
        const d = s0 + dir, other = allBoardCards(pl).find(x=> x !== c && (x.slot === d || hugeTailOf(x) === d) && !x.gap) || null;
        if(other && other.hp > 0 && (stuckFast(other, sideOf(pid), 'swap', events) || other.cageOf)) return;
        c.slot = d; if(other) other.slot = s0; relayoutRow(pl);
        if(recordEvents && events) events.push({type:'restless', side:sideOf(pid), uid:c.uid, defId:c.defId, from:s0, to:d, swapUid: other ? other.uid : null});
        runCustomTriggers(players, sideOf, pid, c, CARD_DEFS[c.defId], 'onMove', stats || {}, events, {movedCard: c});
        if(other && other.hp > 0) runCustomTriggers(players, sideOf, pid, other, CARD_DEFS[other.defId], 'onMove', stats || {}, events, {movedCard: c}); }); });
    if(RESERVE_ACTS) [1,2].forEach(pid=>{ const pl = players[pid], foe = players[otherId(pid)]; if(!pl || !foe || !pl.reserve) return;
      pl.reserve.forEach((rw, i)=> Object.values(rw).filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf && !stuckFast(c) && effectsOf(c).restless).forEach(c=>{
        if(rw[c.slot] !== c || rowTargetAt(foe, c.slot)) return;
        const foes = rowsUnitsOf(foe).filter(x=> x && !x.gap && x.hp > 0 && !x.cageOf && Number.isInteger(x.slot)); if(!foes.length) return;
        const s0 = c.slot, best = Math.min(...foes.map(x=> Math.abs(x.slot - s0))), near = foes.filter(x=> Math.abs(x.slot - s0) === best);
        const dirs = [...new Set(near.map(x=> Math.sign(x.slot - s0)))]; const dir = dirs.length > 1 ? (rnd() < .5 ? -1 : 1) : dirs[0];
        const d = s0 + dir, other = rw[d] || null;
        if(other && other.hp > 0 && (stuckFast(other, sideOf(pid), 'swap', events) || other.cageOf)) return;
        delete rw[s0]; c.slot = d; rw[d] = c; if(other){ other.slot = s0; rw[s0] = other; }
        if(recordEvents && events) events.push({type:'restless', side:sideOf(pid), uid:c.uid, defId:c.defId, from:s0, to:d, swapUid: other ? other.uid : null, row:i + 1});
        runCustomTriggers(players, sideOf, pid, c, CARD_DEFS[c.defId], 'onMove', stats || {}, events, {movedCard: c});
        if(other && other.hp > 0) runCustomTriggers(players, sideOf, pid, other, CARD_DEFS[other.defId], 'onMove', stats || {}, events, {movedCard: c}); })); });
  }
  function meiosisOf(d){ const v = d && d.effects && d.effects.meiosis; return v === true ? 1 : Math.max(0, Math.floor(Number(v)||0)); }
  function meiosisDefOf(defId){ const base = CARD_DEFS[defId], id = base.id + '~half';
    if(!CARD_DEFS[id]){ const eff = {};
      Object.entries(base.effects||{}).forEach(([k, v])=>{ if(k === 'meiosis'){ const n = meiosisOf(base) - 1; if(n > 0) eff.meiosis = n; return; }
        if(typeof v === 'number'){ const h = Math.floor(v / 2); if(h > 0) eff[k] = h; return; }
        eff[k] = v; });
      CARD_DEFS[id] = derivedDefs[id] = Object.assign({}, base, {id, attack: Math.max(1, Math.ceil((Number(base.attack)||0) / 2)), health: Math.max(1, Math.ceil((Number(base.health)||0) / 2)),
        derivedFrom: base.derivedFrom || base.id, token:true, halfOf: base.derivedFrom || base.id, effects: eff}); }
    return id; }
  function meiosisSplit(players, sideOf, sp, stats, events){
    const pl = sp.pl, hid = meiosisDefOf(sp.card.defId), made = [];
    if(sp.res && slotMode && pl.reserve){
      for(let i = 0; i < 2; i++){ const sl = rowFreeSlotNear(pl, sp.res, sp.slot, i === 0); if(sl === null) break; made.push(rowPut(pl, sp.res, sl, makeBoardCard(hid), sp.card)); }
    } else if(slotMode){ syncSlots(pl); const used = new Set(allBoardCards(pl).map(c=> c.slot)); const s0 = Number.isInteger(sp.slot) ? sp.slot : 0;
      const free = []; if(!used.has(s0)) free.push(s0);
      for(let d = 1; d < 16 && free.length < 2; d++){ const a = !used.has(s0 - d), b = !used.has(s0 + d);
        if(a && b) free.push(...(rnd() < .5 ? [s0 - d, s0 + d] : [s0 + d, s0 - d])); else if(a) free.push(s0 - d); else if(b) free.push(s0 + d); }
      free.slice(0, 2).forEach(sl=>{ const nc = makeBoardCard(hid); putInSlot(pl, nc, sl); made.push(nc); });
    } else {
      for(let i = 0; i < 2; i++){ const nc = makeBoardCard(hid); const lane = (i === 0 && (sp.side !== 'center' || !pl.row.center.length)) ? sp.side : flankOrShorter(pl, sp.side === 'center' ? 'left' : sp.side);
        pl.row[lane].push(nc); made.push(nc); }
    }
    if(!made.length) return [];
    ensureStat(stats, sideOf(pl.id), sp.card.defId).spawnedTokens = (ensureStat(stats, sideOf(pl.id), sp.card.defId).spawnedTokens||0) + made.length;
    if(recordEvents && events) events.push({type:'spawn', side:sideOf(pl.id), defId:hid, count:made.length, cause:'onDeathSpawn', kind:'meiosis', uids:made.map(c=> c.uid), placements:made.map(c=> ({uid:c.uid, lane: findCardSide(pl, c.uid)})), fromUid:sp.card.uid, nearUid:sp.card.uid});
    made.forEach(nc=> fireSpawnFamilyTriggers(players, sideOf, pl.id, nc, stats, events, 'spawned'));
    return made;
  }
  function immortalDefOf(defId){ const base = CARD_DEFS[defId]; if(!base) return defId; if(base.token) return defId;
    const root = base.derivedFrom || base.id, id = root + '~immortal';
    if(!CARD_DEFS[id]) CARD_DEFS[id] = derivedDefs[id] = Object.assign({}, base, {id, derivedFrom: root, token: true, immortalOf: root});
    return id; }
  function hydraDefOf(defId){ const base = CARD_DEFS[defId]; if(!base) return null; const root = base.hydraOf || base.derivedFrom || base.id, depth = (base.hydraDepth || 0) + 1, id = root + '~hydra' + depth;
    if(!CARD_DEFS[id]){ const A = Math.max(0, Number(base.attack) || 0), H = Math.max(0, Number(base.health) || 0);
      CARD_DEFS[id] = derivedDefs[id] = Object.assign({}, base, {id, derivedFrom: root, token: true, hydraOf: root, hydraDepth: depth,
        attack: A <= 1 ? 0 : Math.ceil(A / 2), health: Math.max(1, Math.ceil(H / 2)), effects: Object.assign({}, base.effects || {})}); }
    return id; }
  function eng25Place(pl, sp, hid, selfOk){ let nc = null;
    if(sp.res && slotMode && pl.reserve){ const sl = rowFreeSlotNear(pl, sp.res, sp.slot, selfOk); if(sl === null) return null; nc = rowPut(pl, sp.res, sl, makeBoardCard(hid), sp.card); }
    else if(slotMode){ const sl = nearestFreeSlot(pl, Number.isInteger(sp.slot) ? sp.slot : 0, selfOk); if(sl === null) return null; nc = makeBoardCard(hid); putInSlot(pl, nc, sl); }
    else { nc = makeBoardCard(hid); const lane = (selfOk && (sp.side !== 'center' || !pl.row.center.length)) ? sp.side : flankOrShorter(pl, sp.side === 'center' ? 'left' : sp.side); pl.row[lane].push(nc); }
    return nc; }
  function eng25Spawned(players, sideOf, pl, sp, hid, made, kind, stats, events){
    if(!made.length) return made;
    ensureStat(stats, sideOf(pl.id), sp.card.defId).spawnedTokens = (ensureStat(stats, sideOf(pl.id), sp.card.defId).spawnedTokens||0) + made.length;
    if(recordEvents && events) events.push({type:'spawn', side:sideOf(pl.id), defId:hid, count:made.length, cause:'onDeathSpawn', kind, uids:made.map(c=> c.uid), placements:made.map(c=> ({uid:c.uid, lane: findCardSide(pl, c.uid)})), fromUid:sp.card.uid, nearUid:sp.card.uid});
    made.forEach(nc=> fireSpawnFamilyTriggers(players, sideOf, pl.id, nc, stats, events, 'spawned'));
    return made; }
  function immortalRespawn(players, sideOf, sp, stats, events){ const pl = sp.pl, hid = immortalDefOf(sp.defId || sp.card.defId), nc = eng25Place(pl, sp, hid, true);
    if(!nc) return [];
    nc.wait = Math.max(2, Number(nc.wait) || 0); nc.immortalRound = turnNo;
    return eng25Spawned(players, sideOf, pl, sp, hid, [nc], 'immortal', stats, events); }
  function hydraSplit(players, sideOf, sp, stats, events){ const pl = sp.pl, hid = hydraDefOf(sp.defId || sp.card.defId); if(!hid) return [];
    const made = []; for(let i = 0; i < 2; i++){ const nc = eng25Place(pl, sp, hid, false); if(!nc) break; made.push(nc); }
    return eng25Spawned(players, sideOf, pl, sp, hid, made, 'hydra', stats, events); }
  const ENG32_BROOD_SKIP = ['brood', 'leader', 'structure', 'token'];
  function broodDefOf(defId){ const base = CARD_DEFS[defId], root = base.derivedFrom || base.id, id = root + '~brood';
    if(!CARD_DEFS[id]){ const src = CARD_DEFS[root] || base, eff = Object.assign({}, src.effects || {}); ENG32_BROOD_SKIP.forEach(k=> delete eff[k]);
      CARD_DEFS[id] = derivedDefs[id] = Object.assign({}, src, {id, name: (src.name || root) + ' Brood', attack:1, health:1, wait:1, cost:0, stoneCost:0, metalCost:0, uraniumCost:0, graceCost:0, devilryCost:0,
        derivedFrom: root, token:true, broodOf: root, effects: eff}); }
    return id; }
  function offspringDefOf(defId){ const base = CARD_DEFS[defId]; if(!base) return null; const root = base.derivedFrom || base.id;
    const A = Math.max(0, Math.floor((Number(base.attack) || 0) / 2)), Hh = Math.max(1, Math.floor((Number(base.health) || 0) / 2)), id = root + '~offspring~' + A + '~' + Hh;
    if(!CARD_DEFS[id]){ const eff = Object.assign({}, base.effects || {}); delete eff.offspring; const src = CARD_DEFS[root] || base;
      CARD_DEFS[id] = derivedDefs[id] = Object.assign({}, base, {id, name: (src.name || root) + ' Offspring', attack: A, health: Hh, wait: 1, cost: 0, stoneCost: 0, metalCost: 0, uraniumCost: 0, graceCost: 0, devilryCost: 0,
        derivedFrom: root, token: true, offspringOf: root, effects: eff}); }
    return id; }
  function twinDefOf(defId){ const base = CARD_DEFS[defId]; const id = base.id + '~twin';
    if(!CARD_DEFS[id]) CARD_DEFS[id] = derivedDefs[id] = Object.assign({}, base, {id, derivedFrom: base.derivedFrom || base.id, token:true, twinOf: base.derivedFrom || base.id, effects: Object.assign({}, base.effects||{}, {twin:false})});
    return id; }
  const MIMIC_SKIP = ['mimic', 'leader', 'token', 'structure'];
  function mimicDefOf(defId, allyDefId){ const base = CARD_DEFS[defId], ally = CARD_DEFS[allyDefId], id = (base.derivedFrom || base.id) + '~mimic~' + ally.id;
    if(!CARD_DEFS[id]){ const eff = Object.assign({}, ally.effects || {}); MIMIC_SKIP.forEach(k=> delete eff[k]);
      CARD_DEFS[id] = derivedDefs[id] = Object.assign({}, base, {id, derivedFrom: base.derivedFrom || base.id, mimicOf: ally.derivedFrom || ally.id,
        attack: Math.max(Number(base.attack) || 0, Number(ally.attack) || 0), health: Math.max(Number(base.health) || 0, Number(ally.health) || 0), effects: eff}); }
    return id; }
  function mimicOnArrive(players, sideOf, playerId, boardCard, events){
    const base = CARD_DEFS[boardCard.defId]; boardCard.mimicked = true;
    const pool = allBoardCards(players[playerId]).filter(c=> c !== boardCard && c.hp > 0 && !c.cageOf && c.defId !== '__cage' && CARD_DEFS[c.defId]);
    if(!pool.length) return;
    const ally = pool[Math.floor(rnd() * pool.length)], id = mimicDefOf(boardCard.defId, ally.defId), nd = CARD_DEFS[id], e = nd.effects;
    const dA = Math.max(0, nd.attack - (Number(base.attack) || 0)), dH = Math.max(0, nd.health - (Number(base.health) || 0));
    boardCard.defId = id; boardCard.atk += dA; boardCard.baseAtk += dA; boardCard.hp += dH; boardCard.maxHp += dH;
    if(e.dynamite) boardCard.fuse = Number(e.dynamite) || 0;
    if(e.fastForward) boardCard.ffCounters = Math.max(0, Number(e.fastForward) || 0);
    if(e.explode){ boardCard.explodeRemaining = e.explode.time; boardCard.explodeFired = false; }
    if(e.chained){ boardCard.chained = true; boardCard.chains = chainsOfCond(e.chained); }
    if(chargeOf(nd) && !(boardCard.wait > 0)) boardCard.chargeLeft = chargeOf(nd).n;
    if(e.invincible) boardCard.invincible = w2N(nd, 'invincible');
    if(e.invisible) boardCard.invisible = w2N(nd, 'invisible');
    selfInflict(boardCard);
    if(recordEvents && events) events.push({type:'mimic', side:sideOf(playerId), uid:boardCard.uid, defId:id, fromDefId:base.id, allyUid:ally.uid, allyDefId:ally.defId,
      atk:boardCard.atk, hp:boardCard.hp, maxHp:boardCard.maxHp});
  }
  const EVO_STAGES = ['evolute', 'evoluteAlpha', 'evoluteOmega'];
  function evoStageOf(d){ const e = (d && d.effects) || {}; return e.evoluteOmega ? 3 : e.evoluteAlpha ? 2 : e.evolute ? 1 : 0; }
  function isEvoluteDef(defId){ return evoStageOf(CARD_DEFS[defId]) > 0; }
  function isStemDef(d){ const e = (d && d.effects) || {}; return !!(e.stem || e.chrysalis || e.hatchling || e.fodder || (e.stemGrant && typeof e.stemGrant === 'object')); }
  function evoShares(a, b){
    if(!a || !b) return false;
    if(TAXONOMY){ if(TAXONOMY.isChangeling(a) || TAXONOMY.isChangeling(b)) return true;
      const sa = TAXONOMY.typeSet(a), sb = TAXONOMY.typeSet(b); for(const t of sa) if(sb.has(t)) return true;
      const pa = TAXONOMY.phylaOf(a), pb = new Set(TAXONOMY.phylaOf(b)); return pa.some(p=> pb.has(p)); }
    return txShares(a, b);
  }
  function evoBaseDef(c){ return CARD_DEFS[c._condBase || c.defId] || {}; }
  function evoLegalBase(pl, defId, c){
    const d = CARD_DEFS[defId], st = evoStageOf(d); if(!st || !c || c.gap || !(c.hp > 0) || c.cageOf || c.defId === '__cage' || c.pinned || c.gladiatorLeader) return false;
    if(isStructureCard(c)) return false;
    const bd = evoBaseDef(c), bs = evoStageOf(bd), be = bd.effects || {};
    if(st === 1 && bs > 0) return false;
    if(st === 2 && !(bs === 1 || be.chrysalis)) return false;
    if(st === 3 && bs !== 2) return false;
    return evoShares(d, bd);
  }
  function evoBasesFor(pl, defId){ if(!pl || !isEvoluteDef(defId)) return []; return allLive(pl).filter(c=> evoLegalBase(pl, defId, c)); }
  function evoStackId(defId){ const d = CARD_DEFS[defId] || {}; return d.token ? d.id : (d.derivedFrom || d.id || defId); }
  function evoStackToZone(pl, card, zone){ (card && card.evoStack || []).forEach(id=>{ const d = CARD_DEFS[id]; if(d && !d.token && zone) zone.push({defId:id, evoStacked:true}); }); }
  function evoGrantedOf(c){
    const cur = evoBaseDef(c), root = CARD_DEFS[cur.derivedFrom || cur.id] || cur; if(cur === root) return {};
    const ce = cur.effects || {}, re = root.effects || {}, out = {};
    Object.keys(ce).forEach(k=>{ const v = ce[k], r = re[k];
      if(k === 'triggers'){ const have = new Set((Array.isArray(r) ? r : []).map(t=> JSON.stringify(t))); const extra = (Array.isArray(v) ? v : []).filter(t=> !have.has(JSON.stringify(t))); if(extra.length) out.triggers = extra; return; }
      if(r == null || r === false){ if(v != null && v !== false) out[k] = v; return; }
      if(typeof v === 'number' && typeof r === 'number' && v > r) out[k] = v - r; });
    return out;
  }
  function evoMergeEffects(base, add){
    const out = Object.assign({}, base || {});
    Object.keys(add || {}).forEach(k=>{ const v = add[k], o = out[k];
      if(k === 'triggers'){ out.triggers = (Array.isArray(o) ? o : []).concat(Array.isArray(v) ? v : []); return; }
      if(typeof v === 'number' && (typeof o === 'number' || o === true)) out[k] = (o === true ? 1 : o) + v;
      else if(o == null || o === false) out[k] = v; });
    return out;
  }
  function evoDefOf(defId, add){
    const base = CARD_DEFS[defId], root = base.derivedFrom || base.id;
    if(!add || !Object.keys(add).length) return defId;
    const id = root + '~evo' + (++derivedSeq);
    CARD_DEFS[id] = derivedDefs[id] = Object.assign({}, base, {id, derivedFrom: root, effects: evoMergeEffects(base.effects, add)});
    return id;
  }
  function evoluteMerge(players, sideOf, playerId, fresh, base, stats, events){
    const pl = players[playerId];
    if(base._condBase){ base.defId = base._condBase; base._condBase = null; base._condKey = ''; }
    const fromDefId = base.defId, bd = CARD_DEFS[fromDefId] || {}, be = bd.effects || {};
    const add = evoGrantedOf(base); let sa = 0, sh = 0, stem = null;
    if(isStemDef(bd)){
      if(be.stemGrant && typeof be.stemGrant === 'object'){ const [x, y, rest] = grantStats(be.stemGrant); sa = x; sh = y; stem = rest || {}; Object.assign(add, evoMergeEffects(add, rest || {})); }
      else { sa = 1; sh = 2; stem = {}; } }
    if(base.transformed && be.transform && isMaturedTf(be.transform)){ const [x, y, rest] = grantStats(transformGainOf(be.transform)); sa += x; sh += y;
      stem = Object.assign(stem || {}, rest || {}); if(rest) Object.assign(add, evoMergeEffects(add, rest)); }
    const newId = evoDefOf(fresh.defId, add);
    base.evoStack = (base.evoStack || []).concat([evoStackId(fromDefId)]);
    base.defId = newId;
    base.atk += fresh.atk + sa; base.baseAtk += fresh.baseAtk + sa; base.maxHp += fresh.maxHp + sh; base.hp += fresh.hp + sh;
    base.wait = Math.max(0, fresh.wait || 0) + Math.max(0, base.wait || 0); base.firedOnce = {}; base.critUsed = 0; base.ambushUsed = false;
    base.fuse = fresh.fuse; base.ffCounters = fresh.ffCounters; base.explodeRemaining = fresh.explodeRemaining; base.explodeFired = fresh.explodeFired;
    base.chargeLeft = fresh.chargeLeft; base.chained = !!fresh.chained; base.chains = fresh.chains || 0;
    base.invincible = (base.invincible || 0) + (fresh.invincible || 0); base.invisible = (base.invisible || 0) + (fresh.invisible || 0);
    ['mimicked', 'transformed', 'fullMoonRisen', 'devoured', 'revivedOnce', 'hasRemovalCounter', 'readyDone'  ].forEach(k=>{ if(base[k]) base[k] = false; });
    base.fromHand = true;
    if(fresh.vanguardUp) base.vanguardUp = fresh.vanguardUp;
    if(fresh.consterned) base.consterned = (base.consterned || 0) + fresh.consterned;
    base.evolvedTurn = turnNo;
    selfInflict(base);
    ensureStat(stats, sideOf(playerId), CARD_DEFS[newId].derivedFrom || newId).played++;
    const slot = base.slot, lane = findCardSide(pl, base.uid);
    if(recordEvents && events) events.push({type:'evolve', side:sideOf(playerId), uid:base.uid, defId:newId, cardId: evoStackId(newId), fromDefId, stage: evoStageOf(CARD_DEFS[newId]),
      stack: base.evoStack.slice(), atk:base.atk, hp:base.hp, maxHp:base.maxHp, wait:base.wait, slot, boardSide: lane, stem: stem ? {attack:sa, health:sh, skills:Object.keys(stem)} : null});
    injurySelf(sideOf, playerId, base, stats, events);
    applyOnSpawnEffects(players, sideOf, playerId, base, stats, events);
    fireSpawnFamilyTriggers(players, sideOf, playerId, base, stats, events, 'played');
    const opponent = players[otherId(playerId)];
    ['left','center','right'].forEach(s=> opponent.row[s].forEach(c=>{ if(c.hp>0 && c.chained) maybeBreakChain(players, sideOf, otherId(playerId), c, stats, events, {kind:'enemySpawn'}); }));
    springAmbush(players, sideOf, playerId, base, stats, events);
    settleArrivalDeaths(players, sideOf, stats, events);
    try{ syncPhaseStats(players, sideOf, events); }catch(e){}
    return true;
  }
  function aiEvoluteBase(pl, defId){
    const d = CARD_DEFS[defId] || {}, own = (d.health | 0), wait = (d.wait | 0); let best = null, bestV = -Infinity;
    evoBasesFor(pl, defId).forEach(c=>{
      const doom = (c.poison | 0) + GP_PER_STACK * (c.gpoison | 0)   + (c.bleed | 0) + (c.toxin | 0) + (c.chilli > 0 ? 1 : 0) + (c.bound > 0 ? (c.boundDmg | 0) : 0);
      const hp = (c.hp | 0) + own + (isStemDef(evoBaseDef(c)) ? 2 : 0);
      if(hp - doom <= 1) return;
      const v = 2 * Math.max(0, c.atk | 0) + Math.max(0, c.hp | 0) - doom * 1.5 + (c.evoStack ? c.evoStack.length : 0) + (isStemDef(evoBaseDef(c)) ? 2 : 0) - (!(c.wait > 0) ? wait * 0.75 : 0) - Math.max(0, c.wait | 0) * 0.75;
      if(v > bestV){ bestV = v; best = c; } });
    return best ? {card: best, value: bestV} : null;
  }
  let trDirty = false;
  function addGold(pl, n){ n = Math.max(0, Math.round(Number(n)||0)); if(!pl || !n) return 0; pl.gold = (pl.gold||0) + n; return n; }
  function isKingDef(d){ return !!(d && d.effects && d.effects.king); }
  function c18HabitatCfg(v){ if(!v || typeof v !== 'object') return null; const kin = (Array.isArray(v.kin) ? v.kin : [v.kin]).filter(x=> typeof x === 'string' && x);
    if(!kin.length) return null; return {kin, atk: Math.max(0, Math.round(+v.atk || 0)), hp: Math.max(0, Math.round(+v.hp || 0))}; }
  function c18HabitatBonus(pl, boardCard){ const hb = pl && pl.habitatBonus, d = boardCard && CARD_DEFS[boardCard.defId]; if(!hb || !d) return false;
    const arch = d.archetypes || []; if(!hb.kin.some(k=> arch.includes(k))) return false;
    boardCard.atk += hb.atk; boardCard.baseAtk += hb.atk; boardCard.hp += hb.hp; boardCard.maxHp += hb.hp; boardCard.habitat = true; return true; }
  function eng26LeaderBoonOf(v){ if(!v) return null; if(v === true) return {atk:2, hp:3}; if(typeof v === 'object') return {atk: Math.max(0, Math.round(+v.atk || 0)), hp: Math.max(0, Math.round(+v.hp || 0))}; return null; }
  function eng26ApplyLeaderBoon(pl, c, side, events){
    const b = pl && pl.leaderBoon; if(!b || !c || !(b.atk || b.hp)) return;
    c.atk += b.atk; c.baseAtk = (c.baseAtk||0) + b.atk; c.hp += b.hp; c.maxHp += b.hp; c.eng26LeaderBoon = {atk:b.atk, hp:b.hp};
  }
  function eng26LeaderBoonEvent(c, side, events){ const b = c && c.eng26LeaderBoon; if(!b || c._eng26BoonSaid) return; c._eng26BoonSaid = true;
    if(recordEvents && events) events.push({type:'statusFx', kind:'leaderBoon', side, attUid:c.uid, attDefId:c.defId, targetSide:side, targetUid:c.uid, targetDefId:c.defId, atk:b.atk, hp:b.hp}); }
  function en20IsLeader(c, d){ return !!(c && (c.isLeader || c.gladiatorLeader || (d && d.effects && d.effects.leader))); }
  function isRoyalTarget(c, d){ return !!((c && c.crowned) || isKingDef(d) || txIsA(d, 'King') || txIsA(d, 'Royalty')); }
  function isKingUnit(c){ return !!c && !c.gap && c.hp > 0 && !c.cageOf && isKingDef(CARD_DEFS[c._condBase || c.defId]); }
  function kinglyOf(e){ return (e && e.kinglyGrant && typeof e.kinglyGrant === 'object' && Object.keys(e.kinglyGrant).length) ? e.kinglyGrant : {tribute: 1, armor: 2}; }
  function crownGoneOf(players){ return !!(players && ((players[1] && players[1].crownGone) || (players[2] && players[2].crownGone))); }
  function crownHolderOf(players){ for(const pid of [1,2]){ const c = players && players[pid] && rowsUnitsOf(players[pid]).find(x=> x && x.crowned && x.hp > 0); if(c) return {card: c, pid}; } return null; }
  function liveKingsOf(pl, except){ return pl ? rowsUnitsOf(pl).filter(c=> c && c !== except && isKingUnit(c)) : []; }
  function canStealCrown(c){ const e = (CARD_DEFS[c._condBase || c.defId] || {}).effects || {}; return !!(e.usurper || e.usurperGrant) && !isKingDef(CARD_DEFS[c._condBase || c.defId]); }
  function crownEv(sideOf, pid, kind, c, from, extra){ return Object.assign({type:'crown', kind, side: sideOf ? sideOf(pid) : (pid === 1 ? 'A' : 'B'), uid: c ? c.uid : null, defId: c ? c.defId : null,
    fromUid: from ? from.uid : null, fromDefId: from ? from.defId : null}, extra || {}); }
  function crownTake(players, sideOf, pid, c, kind, from, events){
    [1,2].forEach(q=> players[q] && rowsUnitsOf(players[q]).forEach(x=>{ if(x && x !== c) x.crowned = false; }));
    c.crowned = true; [1,2].forEach(q=>{ if(players[q]) players[q].crownPid = q === pid ? pid : null; }); trDirty = true; if(recordEvents && events) events.push(crownEv(sideOf, pid, kind, c, from)); }
  function crownFade(players, sideOf, pid, from, events){
    [1,2].forEach(q=>{ if(players[q]){ players[q].crownGone = true; players[q].crownPid = null; } }); trDirty = true;
    const g = addGold(players[pid], 1); if(recordEvents && events) events.push(crownEv(sideOf, pid, 'fade', null, from, {gold: g})); }
  function crownOnArrive(players, sideOf, pid, c, events){
    if(!players || !isKingUnit(c) || c.crowned || crownGoneOf(players) || crownHolderOf(players)) return;
    crownTake(players, sideOf, pid, c, 'take', null, events); }
  function crownOnDeath(players, sideOf, pid, card, killCredit, events){
    if(!card || !card.crowned) return; card.crowned = false;
    let kpid = null, killer = null;
    if(card.killedBy != null) for(const q of [1,2]){ const k = players[q] && rowsUnitsOf(players[q]).find(x=> x && x.uid === card.killedBy); if(k){ kpid = q; killer = k; break; } }
    if(kpid == null && card.killedByPid) kpid = card.killedByPid;
    if(kpid == null && killCredit && killCredit[card.uid] && sideOf){ for(const key of killCredit[card.uid]){ const sd = String(key).split('|')[0], q = [1,2].find(p=> sideOf(p) === sd); if(q && q !== pid){ kpid = q; break; } } }
    if(kpid != null && kpid !== pid){
      if(killer && killer.hp > 0 && canStealCrown(killer)) return crownTake(players, sideOf, kpid, killer, 'steal', card, events);
      const ks = liveKingsOf(players[kpid], card); if(ks.length) return crownTake(players, sideOf, kpid, ks[Math.floor(rnd() * ks.length)], 'liege', card, events);
      return crownFade(players, sideOf, kpid, card, events); }
    if(recordEvents && events) events.push(crownEv(sideOf, pid, 'drop', card, null));
    const ks = liveKingsOf(players[pid], card); if(ks.length) return crownTake(players, sideOf, pid, ks[Math.floor(rnd() * ks.length)], 'pickup', card, events);
    crownFade(players, sideOf, pid, card, events); }
  function crownSweep(players, sideOf, events){
    if(!players || crownGoneOf(players) || crownHolderOf(players)) return;
    const pid = [1,2].find(q=> players[q] && players[q].crownPid === q); if(!pid) return;
    players[pid].crownPid = null; if(recordEvents && events) events.push(crownEv(sideOf, pid, 'drop', null, null));
    const ks = liveKingsOf(players[pid]); if(ks.length) return crownTake(players, sideOf, pid, ks[Math.floor(rnd() * ks.length)], 'pickup', null, events);
    crownFade(players, sideOf, pid, null, events); }
  function tributeTick(players, sideOf, pl, c, stats, events){
    const n = Math.max(0, Math.round(Number(effectsOf(c).tribute) || 0)); if(!n || !(c.hp > 0) || c.cageOf) return;
    const g = addGold(pl, n); const st = ensureStat(stats, sideOf(pl.id), c.defId); st.goldGenerated = (st.goldGenerated || 0) + g;
    if(recordEvents && events) events.push({type:'gold', side:sideOf(pl.id), defId:c.defId, uid:c.uid, amount:g, why:'tribute'}); }
  function summonLeader(players, sideOf, playerId, defId, side, stats, events){
    const pl = players[playerId];
    if(!CARD_DEFS[defId]) return false;
    if(!canPlay(pl, defId, null)) return false;
    const leaderSlot = slotMode ? resolvePlacementSlot(pl, side, defId) : null;
    if(slotMode && leaderSlot===null) return false;
    pl.lumber -= costOfCard(defId);
    pl.grace -= graceCostOfCard(defId); payOreCosts(pl, defId);
    pl.devilry -= devilryCostOfCard(defId);
    payExileCost(players, sideOf, playerId, exileCostOfCard(defId), null, stats, events);
    markPlayed(pl);
    const boardCard = makeBoardCard(defId); boardCard.isLeader = true;
    if(playerId === 2 && rules.bossSurge){ const g = rules.bossSurge; boardCard.atk += g.atk||0; boardCard.baseAtk += g.atk||0; boardCard.hp += g.hp||0; boardCard.maxHp += g.hp||0; boardCard.surged = true; }
    if(pl.unitHpBonus){ boardCard.hp += pl.unitHpBonus; boardCard.maxHp += pl.unitHpBonus; }
    if(pl.unitAtkBonus){ boardCard.atk += pl.unitAtkBonus; boardCard.baseAtk += pl.unitAtkBonus; }
    { const foeP = players[otherId(playerId)]; if(foeP && foeP.enemyWaitBonus > 0 && (foeP._logjamLeft == null ? (foeP._logjamLeft = 3) : foeP._logjamLeft) > 0){ foeP._logjamLeft--; boardCard.wait = (boardCard.wait||0) + foeP.enemyWaitBonus; if(recordEvents && events) events.push({type:'statusFx', kind:'logjam', side:sideOf(playerId), targetSide:sideOf(playerId), targetDefId:boardCard.defId, targetUid:boardCard.uid, amount:foeP.enemyWaitBonus}); } }
    if(pl.flyerAtkBonus && CARD_DEFS[boardCard.defId] && CARD_DEFS[boardCard.defId].effects && CARD_DEFS[boardCard.defId].effects.flying){ boardCard.atk += pl.flyerAtkBonus; boardCard.baseAtk += pl.flyerAtkBonus; }
    c18HabitatBonus(pl, boardCard);
    if(pl.firstUnitAtkBonus && !pl.firstUnitBonusUsed){
      boardCard.atk += pl.firstUnitAtkBonus;
      boardCard.baseAtk += pl.firstUnitAtkBonus;
      pl.firstUnitBonusUsed = true;
    }
    eng26ApplyLeaderBoon(pl, boardCard);
    let actualSide;
    if(slotMode){ actualSide = putInSlot(pl, boardCard, leaderSlot); }
    else { actualSide = pl.row.center.length===0 ? 'center' : side; pl.row[actualSide].push(boardCard); }
    ensureStat(stats, sideOf(playerId), defId).played++;
    if(recordEvents && events) events.push({type:'play', side:sideOf(playerId), defId, uid:boardCard.uid, boardSide:actualSide, slot:boardCard.slot, leader:true});
    eng26LeaderBoonEvent(boardCard, sideOf(playerId), events);
    if(boardCard.surged && recordEvents && events) events.push({type:'statusFx', kind:'surge', side:sideOf(playerId), attUid:boardCard.uid, attDefId:defId, targetSide:sideOf(playerId), targetUid:boardCard.uid, targetDefId:defId, atk:rules.bossSurge.atk||0, hp:rules.bossSurge.hp||0});
    boardCard._readyAtPlay = true;
    arriveWithCoin(players, sideOf, playerId, boardCard, stats, events);
    const opp = players[otherId(playerId)];
    ['left','center','right'].forEach(s=> opp.row[s].forEach(c=>{
      if(c.hp>0 && c.chained) maybeBreakChain(players, sideOf, otherId(playerId), c, stats, events, {kind:'enemySpawn'});
    }));
    springAmbush(players, sideOf, playerId, boardCard, stats, events);
    settleArrivalDeaths(players, sideOf, stats, events);
    readyOnArrival(players, sideOf, playerId, boardCard, stats, events);
    try{ syncPhaseStats(players, sideOf, events); }catch(e){}
    return true;
  }
  function fireDamageAction(players, sideOf, ownerId, attDefId, amount, dmgType, target, stats, events, killCredit, attUid, shot, armored){
    const e40Arrow = eng40ArrowNow; eng40ArrowNow = false;
    if(shot && e40Arrow && attUid != null && typeof amount === 'number' && amount > 0) amount += eng34FletchOf(players[ownerId]);
    if(shot && attUid != null && typeof amount === 'number' && amount > 0 && players[ownerId]){ const hg = allBoardCards(players[ownerId]).find(x=> x && x.uid === attUid); if(hg) amount += tileN(ownerId, hg, 'highGround'); }
    const inspA = (shot && inspMover && !inspArea && attUid != null && attUid === inspMover.uid && typeof amount === 'number' && amount > 0) ? (inspMover.inspired||0) : 0; if(inspA > 0) amount += inspA;
    if(shot && target && target.kind === 'card' && target.card){ const rf = reflectShotOf(players, sideOf, ownerId, target.card, events);
      if(rf) return fireDamageAction(players, sideOf, rf.pid, rf.src.defId, amount, dmgType, rf.target, stats, events, killCredit, rf.src.uid, false, armored); }
    const owner = players[ownerId], enemy = players[otherId(ownerId)];
    const aStat = ensureStat(stats, sideOf(ownerId), attDefId);
    let realAmount = (amount==='attack') ? 0 : amount;
    { const src = attUid != null && owner ? allBoardCards(owner).find(x=> x && x.uid === attUid) : null; if(src){ src._dauntDmg = true; if(src.bound > 0 && realAmount > 0) realAmount = realAmount / 2; } }
    if(target.kind==='card'){
      if(!dodgeCheck(target.card, attDefId)){
        if(recordEvents && events) events.push({type:'evaded', reason:lastMissReason, side:sideOf(ownerId), attDefId, attUid, targetSide:sideOf(otherId(ownerId)), targetDefId:target.card.defId, targetUid:target.card.uid, ranged:true});
        return null;
      }
      const c = target.card;
      const guardianRedirect = false;
      if(inspA > 0) inspMark(inspMover);
      const dmg = damageCardFlat(c, realAmount, dmgType, attDefId, attUid, armored ? {armor: true} : null), chainBlow = dmg + lastFlatArmorSoak;
      aStat.dealt += dmg;
      if(attUid != null){ const src = allBoardCards(owner).find(x=> x.uid === attUid); if(src) applySpite(players, sideOf, otherId(ownerId), c, src, dmg, stats, events, killCredit);
        if(src && shot) eqSunderHit(players, sideOf, src, c, events); }
      ensureStat(stats, sideOf(otherId(ownerId)), c.defId).taken += dmg;
      if(recordEvents && events) events.push({type:'hit', side:sideOf(ownerId), attDefId, attUid, targetSide:sideOf(otherId(ownerId)), targetDefId:c.defId, targetUid:c.uid, mods:dnModsFor(c.uid), dmg, dmgType, ranged:true, guardianRedirect});
      { const fp = eng28FlatPoison; eng28FlatPoison = null;
        if(fp && fp.uid === c.uid){ aStat.poisonApplied = (aStat.poisonApplied||0) + fp.n; if(recordEvents && events) events.push({type:'statusFx', kind:'poison', side:sideOf(ownerId), attDefId, attUid, targetSide:sideOf(otherId(ownerId)), targetDefId:c.defId, targetUid:c.uid, amount:fp.n, eng28:true}); } }
      maybeBreakChain(players, sideOf, otherId(ownerId), c, stats, events, {kind:'damage', amount:chainBlow});
      if(c.hp<=0 && killCredit){
        if(!killCredit[c.uid]) killCredit[c.uid] = new Set();
        killCredit[c.uid].add(statKey(sideOf(ownerId), attDefId));
      } else if(c.hp>0){
        bleedTick(sideOf, otherId(ownerId), c, stats, events, 'defend');
        runCustomTriggers(players, sideOf, otherId(ownerId), c, CARD_DEFS[c.defId], 'onAttacked', stats, events);
        wiltOnHit(c, sideOf(otherId(ownerId)), events);
        inkOnHit(c, sideOf(otherId(ownerId)), events);
      }
      return c;
    } else {
      const bulwarkBlocked = bulwarkReductionFor(enemy);
      if(inspA > 0) inspMark(inspMover);
      const dmg = damageHQ(enemy, realAmount);
      aStat.dealt += dmg; aStat.faceDamage += dmg;
      if(recordEvents && events) events.push({type:'hitHQ', side:sideOf(ownerId), attDefId, attUid, targetSide:sideOf(otherId(ownerId)), dmg, ranged:true, bulwark:Math.min(bulwarkBlocked, realAmount)});
      if(attUid != null) s2BrambleHurt(players, sideOf, otherId(ownerId), allBoardCards(owner).find(x=> x && x.uid === attUid), dmg, stats, events);
    }
  }
  const numN = (v, d)=> v === true ? (d||1) : Math.max(0, Number(v)||0);
  const liveFoesOf = pl=> allBoardCards(pl).filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf && !inRitual(c)  );
  const W2_DEF = {venomous:2, toxin:1, weaken:1, wilting:1, bulldoze:1, predator:1, tangle:1, strangle:2, constrict:2  , invincible:1, invisible:2, poisonGas:2, spitfire:2, slashBurn:3, trap:5, nova:3, crystallise:5, cure:1  , molting:1};
  const w2N = (src, k)=> numN((src && src.effects ? src.effects : effectsOf(src))[k], W2_DEF[k]);
  function climbs(c){ const e = c ? effectsOf(c) : null; return !!(e && (e.mountainClimber || e.relict)); }
  function climbsPast(c, side, hazard, events){ const y = climbs(c); if(y && recordEvents && events && effectsOf(c).mountainClimber) events.push({type:'climb', side, uid:c.uid, defId:c.defId, hazard}); return y; }
  function relictOf(c){ return !!(c && c.kind !== 'hq' && effectsOf(c).relict); }
  let eng36RandUid = null;
  function eng36LyingOnly(c, viewer){ if(!c || c.playingDead == null) return false; const was = c.playingDead; c.playingDead = null; const inv = isInvisible(c, viewer); c.playingDead = was; return !inv; }
  function isInvisible(c, viewer){ return !!(c && c.hp > 0 && (inRitual(c)   || c.playingDead != null   || c.diveAloft != null   || (c.invisible > 0 && !(c.exposed > 0) && !trueSightOf(viewer) && !illumRevealed(c)  ))); }
  function trueSightOf(viewer){ if(!viewer) return false; const d = typeof viewer === 'string' ? CARD_DEFS[viewer] : CARD_DEFS[viewer.defId]; return !!(d && d.effects && d.effects.keenEye); }
  function preyAlert(c){ if(!c || !effectsOf(c).prey || !curPlayers) return false; const foe = curPlayers[otherId(ownerPidOfCard(c))];
    return !!foe && allBoardCards(foe).some(x=> x && !x.gap && x.hp > 0 && effectsOf(x).predator); }
  function getHazards(){ const o = {}; Object.keys(floors).forEach(k=>{ const f = floors[k]; if(!f.once || !TILE_KINDS[f.kind].once) return; const h = o[k] || (o[k] = {}); h[f.kind] = f.n; if(f.hidden) h.hiddenBy = f.by; }); return o; }
  const EQ_DEF = {equipTurns:1, weaponMaster:1, weaponMasterStats:1, pry:1, hazardRounds:3, ice:1, lava:2, poison:1, gas:1, rubble:1, iceEdge:6, iceChain:6,
    trap:W2_DEF.trap, scorch:W2_DEF.slashBurn, deepWater:1, mud:1, highGround:1, spores:1, camouflage:1, stage:1  ,
    healing:2, cleansing:1, armoured:1, sharpening:1, fragile:1, weak:1, spikes:1, acidSlime:1, web:1, powder:1, putrid:1, bounty:1, mist:1, sun:1, shade:1, puddle:1, teleport:1, power:1, curse:1  , teleportSpan:2};
  const TILE_KINDS = {
    ice: {}, rubble: {target:'enemyEmpty'}, lava: {trigs:[{on:'onRoundStart', do:'damage', dmgType:'heat'}]},
    poison: {trigs:[{on:'onEnterSlot', do:'poison'}, {on:'onRoundStart', do:'poison'}]}, gas: {flyers:true, trigs:[{on:'onRoundStart', do:'poison'}]},
    trap: {once:true, flyers:true, trigs:[{on:'onEnterSlot', do:'damage', dmgType:'physical'}]}, scorch: {once:true, flyers:true, trigs:[{on:'onEnterSlot', do:'damage', dmgType:'heat'}]},
    deepWater: {trigs:[{on:'onEnterSlot', do:'status', status:'wet'}, {on:'onRoundStart', do:'damage', dmgType:'water', notTide:true}]},
    mud: {trigs:[{on:'onEnterSlot', do:'wait'}], grant:{quick:false, swift:false, pounce:false}},
    highGround: {flyers:true}, spores: {flyers:true, wind:true, trigs:[{on:'onEnterSlot', do:'status', status:'confused'}, {on:'onRoundStart', do:'status', status:'confused'}]},
    camouflage: {flyers:true, grant:{stealth:true}}, stage: {flyers:true, grant:{encore:true}}};
  const ZAP_KEYS = ['electricity', 'chainLightning', 'shockBolt', 'shockBlast', 'lightning'];
  const eachRound = t=> [Object.assign({on:'onEnterSlot'}, t), Object.assign({on:'onRoundStart'}, t)];
  Object.assign(TILE_KINDS, {
    healing: {flyers:true, w:.2, trigs:[{on:'onRoundStart', do:'heal'}]}, cleansing: {flyers:true, w:.15, trigs:[{on:'onRoundStart', do:'cleanse'}]},
    armoured: {flyers:true, w:.3, plus:['armor']}, sharpening: {flyers:true, w:.35, atk:1}, power: {flyers:true, w:.35, plus:ZAP_KEYS},
    fragile: {w:-.3}, weak: {flyers:true, w:-.35, atk:-1},
    spikes: {w:-.35, trigs:eachRound({do:'bleed'})}, acidSlime: {w:-.3, trigs:eachRound({do:'status', status:'corrode'})}, web: {w:-.15, trigs:eachRound({do:'status', status:'webbed'})},
    powder: {flyers:true, wind:true, w:-.4, trigs:[{on:'onEnterSlot', do:'status', status:'stun'}]}  ,
    putrid: {flyers:true, w:-.3, trigs:eachRound({do:'status', status:'stench'})},
    bounty: {flyers:true, w:-.2}, mist: {flyers:true, w:.3}, curse: {flyers:true, w:-.15, trigs:[{on:'onRoundStart', do:'curse'}]},
    sun: {flyers:true, w:0, sky:'day'}, shade: {flyers:true, w:0, sky:'night'}, puddle: {w:0, sky:'rain', trigs:eachRound({do:'status', status:'wet'})},
    teleport: {flyers:true, w:0, pair:true}});
  Object.keys(TILE_KINDS).forEach(k=>{ TILE_KINDS[k].zone = TILE_KINDS[k].w != null; });
  { const w = {ice:-.1, rubble:-.3, lava:-.35, poison:-.4, gas:-.4, trap:-.3, scorch:-.3, deepWater:-.25, mud:-.4, spores:-.5, highGround:.15, camouflage:.2, stage:.1}; Object.keys(w).forEach(k=>{ TILE_KINDS[k].w = w[k]; }); }
  const ZONE_SKILLS = {zoneHealing:['healing', 'own'], zoneCleansing:['cleansing', 'own'], zoneArmoured:['armoured', 'own'], zoneSharpening:['sharpening', 'own'], zoneFragile:['fragile', 'foe'], zoneWeak:['weak', 'foe'],
    zoneSpikes:['spikes', 'foe'], zoneSlime:['acidSlime', 'hit'], zoneWeb:['web', 'foe'], zonePowder:['powder', 'foe'], zonePutrid:['putrid', 'death'], zonePoison:['poison', 'foe'], zoneFire:['lava', 'hit'], zoneMud:['mud', 'foe'],
    zoneSpores:['spores', 'death'], zoneWater:['deepWater', 'foe'], zoneBounty:['bounty', 'foe'], zoneMist:['mist', 'own'], zoneSun:['sun', 'own'], zoneShade:['shade', 'own'], zonePuddle:['puddle', 'own'], zoneTeleport:['teleport', 'own'],
    zonePower:['power', 'own'], zoneCurse:['curse', 'foe']};
  Object.keys(ZONE_SKILLS).forEach(k=>{ IRR_NOT_SKILLS.add(k + 'Life'); IRR_COMPANION[k] = [k + 'Life']; });
  const ZONE_WHERE = {own:{on:'onSpawn', who:'self'}, foe:{on:'onSpawn', who:'enemy'}, hit:{on:'onHit', who:'enemy', sub:'subject'}, death:{on:'onDeath', who:'enemy'}};
  const TILE_ALIAS = {hotCoal:'lava', poisonPool:'poison', confusionSpores:'spores'};
  const tileKind = k=> TILE_ALIAS[k] || k;
  const EQ_KINDS = Object.keys(TILE_KINDS);
  const eqN = (v, d)=> v === true || v == null ? d : Math.max(0, Number(v) || 0);
  const floors = {};
  function getFloors(){ const o = {}; Object.keys(floors).forEach(k=> o[k] = Object.assign({}, floors[k])); return o; }
  function floorAt(pid, slot){ return floors[pid + ':s' + slot] || null; }
  function isEquipDef(d){ return !!(d && d.cardType === 'equipment'); }
  function isHazardDef(d){ return !!(d && (d.cardType === 'hazard' || (d.cardType === 'spell' && d.hazard))); }
  function hazardOf(d){ const h = (d && d.hazard) || {}, k0 = tileKind(h.kind), kind = TILE_KINDS[k0] ? k0 : 'rubble', row = TILE_KINDS[kind], n = eqN(h.n, EQ_DEF[kind]);
    const trigs = Array.isArray(h.triggers) ? h.triggers.filter(t=> t && t.on && t.do).map(t=> Object.assign({who:'self'}, t, {amount: eqN(t.amount, n)})) : (row.trigs || []).map(t=> Object.assign({who:'self', amount:n}, t));
    return {kind, n, rounds: h.rounds === 'once' || h.rounds === 'fight' ? h.rounds : h.rounds == null && row.once ? 'once' : Math.max(1, Math.round(eqN(h.rounds, EQ_DEF.hazardRounds)) || 1), target: h.target || row.target || 'any', triggers: trigs, flyers: h.flyers != null ? !!h.flyers : !!row.flyers}; }
  function layTile(pid, slot, kind, n, src, sideOf, events, o){
    o = o || {}; kind = tileKind(kind); const row = TILE_KINDS[kind];
    if(!slotMode || !row || !Number.isInteger(slot) || !(pid === 1 || pid === 2)) return false;
    if(row.pair && !(Number.isInteger(o.pair) && o.pair !== slot && inSlotCols(o.pair))) return false;
    if((floors[pid + ':s' + slot] || {}).pair) endFloor(pid + ':s' + slot, 'replaced', sideOf, events);
    n = eqN(n, EQ_DEF[kind]); if(!(n > 0)) return false;
    const by = o.by != null ? o.by : src ? ownerPidOfCard(src) : otherId(pid), k = pid + ':s' + slot, old = floors[k];
    const life = o.rounds === undefined && row.once ? 'once' : o.rounds; let once = life === 'once';
    let rounds = once || life === null || life === 'fight' ? null : Math.max(1, Math.round(eqN(life, EQ_DEF.hazardRounds)) || 1);
    if(old && old.kind === kind){ n = Math.max(old.n, n);
      if(once){ once = !!old.once; rounds = old.rounds; } else if(!old.once) rounds = old.rounds == null || rounds == null ? null : Math.max(old.rounds, rounds); }
    const f = floors[k] = {kind, n, rounds, by, defId: o.defId || (src ? src.defId : null)};
    if(o.triggers) f.triggers = o.triggers; f.flyers = o.flyers != null ? !!o.flyers : !!row.flyers; if(once) f.once = true; if(o.hidden) f.hidden = true; if(o.field) f.field = o.field;
    if(!row.once && (src || row.zone)) f.zone = true;
    if(row.atk || row.plus || row.sky) trDirty = true;
    if(row.pair) f.pair = pid + ':s' + o.pair;
    if(recordEvents && events) events.push(once && row.once ? {type:'hazardSet', kind, n, pid, slot, side:sideOf(pid), bySide:sideOf(by), srcUid: src ? src.uid : null, srcDefId: src ? src.defId : null, hidden: f.hidden || undefined}
      : {type:'floorSet', kind, n, rounds, once: once || undefined, side:sideOf(by), targetSide:sideOf(pid), pid, slot, defId:f.defId, srcUid: src ? src.uid : undefined, hidden: f.hidden || undefined, field: o.field || undefined  , pairSlot: row.pair ? o.pair : undefined});
    if(row.pair && !o.end) layTile(pid, o.pair, kind, n, src, sideOf, events, Object.assign({}, o, {pair:slot, end:true}));
    return true;
  }
  function endFloor(k, why, sideOf, events, by){ const f = floors[k]; if(!f) return; delete floors[k];
    const pid = Number(k.split(':')[0]), slot = Number(k.split(':s')[1]);
    if(recordEvents && events) events.push({type:'floorEnd', kind:f.kind, side:sideOf(pid), pid, slot, why: why || undefined, field: f.field || undefined  , byUid: by ? by.uid : undefined, byDefId: by ? by.defId : undefined});
    if(f.pair && (floors[f.pair] || {}).pair === k) endFloor(f.pair, why, sideOf, events, by);
    const row = TILE_KINDS[f.kind] || {}; if(row.atk || row.plus || row.sky) trDirty = true; }
  function defuseList(pid, slot, n){ const here = pid + ':s' + slot, out = [];
    Object.keys(floors).filter(k=> floors[k].by !== pid ? k === here || !floors[k].field : k === here && TILE_KINDS[floors[k].kind].w < 0)
      .map(k=> [k, k === here ? -1 : Math.abs(Number(k.split(':s')[1]) - slot), k.startsWith(pid + ':') ? 0 : 1, Number(k.split(':s')[1])]).sort((a, b)=> a[1] - b[1] || a[2] - b[2] || a[3] - b[3])
      .forEach(([k])=>{ if(out.length < n && !out.includes(floors[k].pair)) out.push(k); });
    return out; }
  const tileHolds = f=> tileStands(f) || !TILE_KINDS[f.kind].trigs;
  function tileSpent(k, acted, sideOf, events){ const f = floors[k]; if(!acted || !f || !f.once || tileHolds(f)) return false; endFloor(k, 'spent', sideOf, events); return true; }
  function tilesHeld(players, sideOf, events){ for(const k in floors){ const f = floors[k]; if(!f.once || f.pair || !tileHolds(f)) continue;
      const c = allLive(players[Number(k.split(':')[0])]).find(x=> x.slot === Number(k.split(':s')[1]) && !floorImmune(x, f));
      if(f.held == null){ if(c) f.held = c.uid; } else if(!c || c.uid !== f.held) endFloor(k, 'spent', sideOf, events); } }
  function tileUnder(pid, c){ if(!slotMode || !c || !Number.isInteger(c.slot)) return null; const f = floorAt(pid, c.slot); return f && !floorImmune(c, f) ? f : null; }
  function tileGrantOf(c, pid){ const f = tileUnder(pid, c), g = f && TILE_KINDS[f.kind] && TILE_KINDS[f.kind].grant; return g && !(f.kind === 'camouflage' && c._camoSpent) ? g : null; }
  function tileN(pid, c, kind){ const f = tileUnder(pid, c); return f && f.kind === kind ? f.n : 0; }
  function zoneN(c, kind){ let any = false; for(const k in floors){ any = floors[k].kind === kind; if(any) break; } if(!any || !c || c.kind === 'hq') return 0;
    const pid = pidOfLive(c); return pid && allBoardCards(curPlayers[pid]).includes(c) ? tileN(pid, c, kind) : 0; }
  function hitTakenBonus(c){ return zoneN(c, 'fragile') + (c.curse || 0); }
  const tileStands = f=>{ const r = f && TILE_KINDS[f.kind]; return !!(r && (r.grant || r.plus || r.atk || r.sky)); };
  let zoneSky = null;
  function underTileSky(c, pid, fn){ const f = tileUnder(pid, c), sky = f && TILE_KINDS[f.kind].sky; if(!sky) return fn();
    const sky0 = zoneSky, field0 = field; if(sky === 'rain') field = {id:'rain'}; else zoneSky = sky;
    try{ return fn(); } finally{ zoneSky = sky0; field = field0; } }
  const ZONE_BAD = ['stunned', 'frozen', 'asleep', 'paralyzed', 'webbed', 'bound', 'tangled', 'pinDown', 'confused', 'blind', 'tipsy', 'poison', 'gpoison', 'toxin', 'burn', 'bleed', 'curse', 'brittle', 'vulnerable', 'feeble', 'shocked', 'staggered',
    'exploit', 'exposed', 'scar', 'wound', 'corrode', 'stench', 'armorLoss'];
  function zoneCleanse(c, n){ const off = []; for(const k of ZONE_BAD){ if(off.length >= n) break; if(!c[k] || (k === 'asleep' && c.hibernating)) continue; c[k] = k === 'stunned' ? false : 0; off.push(k); } return off; }
  function tileStatus(c, st, n){
    if(st === 'wet'){ if(c.water > 0 || c.cageOf || relictOf(c) || !eng36Lands(c, 'soak')) return false; c.water = 1; if(c.burn > 0) c.burn = 0; return true; }
    if(st === 'confused'){ if(!eng36Lands(c, 'confuse')) return false; c.confused = Math.max(c.confused || 0, n); return true; }
    if(st === 'corrode') return sknew1Corrode({}, n, c, null, null, null) > 0;
    if(st === 'webbed'){ if(isStructureCard(c) || !eng36Lands(c, 'web')) return false; c.webbed = Math.max(c.webbed || 0, n); return true; }
    if(st === 'stun'){ if(c.stunned || c.cageOf || !eng36Lands(c, 'stun')) return false; c.stunned = n; return true; }
    if(st === 'stench') return !!eng36Lands(c, 'stench') && SK3_STATUS.stench(c, n) > 0;
    return false; }
  function eqTamperProof(defId){ const d = CARD_DEFS[defId]; return !!(d && d.equip && d.equip.tamperProof); }
  function equipTurnsOf(d){ const e = (d && d.equip) || {}; return Math.max(0, Math.round(eqN(e.turns, EQ_DEF.equipTurns))); }
  function eqSlotsOf(pl){ return pl ? (pl.eqSlots || (pl.eqSlots = {})) : {}; }
  function loneEquipAt(pl, slot){ return (pl && pl.eqSlots && pl.eqSlots[slot]) || null; }
  function eqRubbleBlocks(pl, slot){ const f = pl && floorAt(pl.id, slot); return !!(f && f.kind === 'rubble'); }
  function eqCarrier(c){ return !!(c && !c.gap && c.hp > 0 && !c.equipment && !c.cageOf && c.defId !== '__cage' && !isStructureCard(c)); }
  function eqHasTarget(pl){ if(!pl) return false; if(allLive(pl).some(eqCarrier)) return true; return slotMode && eqFreeSlots(pl).length > 0; }
  function eqFreeSlots(pl){ return legalSlots(pl).filter(sl=> !loneEquipAt(pl, sl)); }
  function equipSlotsFor(pl){ if(!slotMode || !pl) return []; syncSlots(pl); const out = new Set(eqFreeSlots(pl)); allLive(pl).forEach(c=>{ if(eqCarrier(c) && Number.isInteger(c.slot)) out.add(c.slot); }); return [...out].sort((a, b)=> a - b); }
  function eqApply(players, sideOf, pid, c, events){
    const eq = CARD_DEFS[c.equipment]; if(!eq || c.equipOn) return;
    const a = eq.attack || 0, hp = eq.health || 0;
    c.atk += a; c.baseAtk = (c.baseAtk || 0) + a; c.hp += hp; c.maxHp += hp; c.equipping = 0; c.equipOn = true;
    const grant = eq.equip && eq.equip.grant;
    if(grant && typeof grant === 'object' && Object.keys(grant).length) deriveDef(c, grant);
    if(recordEvents && events) events.push({type:'equipReady', side:sideOf(pid), uid:c.uid, defId:c.defId, equipDefId:eq.id, attack:a, health:hp, grant: grant || null});
  }
  function eqMeet(players, sideOf, pid, c, equipDefId, events, how, dur, lives){
    c.equipment = equipDefId; c.equipOn = false; c.equipping = equipTurnsOf(CARD_DEFS[equipDefId]);
    c.equipDur = dur != null && Number(dur) > 0 ? Math.min(eqDurMaxOf(equipDefId), Math.round(Number(dur))) : eqDurMaxOf(equipDefId);
    c.equipLives = lives != null && Number(lives) > 0 ? Math.min(eqLivesMaxOf(equipDefId), Math.round(Number(lives))) : eqLivesMaxOf(equipDefId);
    if(recordEvents && events) events.push({type:'equip', side:sideOf(pid), uid:c.uid, defId:c.defId, equipDefId, slot:c.slot, pending: c.equipping > 0, turns:c.equipping, how: how || 'onto', dur:c.equipDur, durMax:eqDurMaxOf(equipDefId), lives:c.equipLives, livesMax:eqLivesMaxOf(equipDefId)  ,
      attack:(CARD_DEFS[equipDefId] || {}).attack || 0, health:(CARD_DEFS[equipDefId] || {}).health || 0, grant:((CARD_DEFS[equipDefId] || {}).equip || {}).grant || null});
    if(!(c.equipping > 0)) eqApply(players, sideOf, pid, c, events);
  }
  function placeEquipment(players, sideOf, pid, handUid, slot, stats, events){
    const pl = players[pid]; if(!pl || !slotMode) return false;
    const h = pl.hand.find(x=> x.uid === handUid), d = h && CARD_DEFS[h.defId]; if(!isEquipDef(d) || !canPlay(pl, h.defId, handUid)) return false;
    syncSlots(pl);
    const sl = typeof slot === 'number' ? slot : resolvePlacementSlot(pl, slot);
    const unit = Number.isInteger(sl) ? allLive(pl).find(c=> c.slot === sl) : null;
    if(unit) return eqCarrier(unit) ? equip(players, sideOf, pid, unit.uid, handUid, stats, events) : false;
    if(!Number.isInteger(sl) || !eqFreeSlots(pl).includes(sl)) return false;
    pl.hand.splice(pl.hand.findIndex(x=> x.uid === handUid), 1);
    pl.lumber -= costOfCard(h.defId); pearlSettle(pl); markPlayed(pl); pl.cardsPlayedEver = (pl.cardsPlayedEver || 0) + 1;
    eqSlotsOf(pl)[sl] = {defId: h.defId};
    ensureStat(stats, sideOf(pid), h.defId).played++;
    if(recordEvents && events) events.push({type:'equipLaid', side:sideOf(pid), pid, slot:sl, equipDefId:h.defId});
    return true;
  }
  function eqDrop(pl, card, sideOf, events){
    if(!card || !card.equipment) return;
    const eqId = card.equipment, d = CARD_DEFS[eqId] || {}; let dur = card.equipDur, lives = card.equipLives != null ? card.equipLives : eqLivesMaxOf(eqId); card.equipment = null; card.equipOn = false; card.equipping = 0; card.equipDur = null; card.equipLives = null;
    if(dur != null && !(dur > 0)){ if(lives > 1){ lives -= 1; dur = eqDurMaxOf(eqId); if(recordEvents && events) events.push({type:'equipCrack', side:sideOf(pl.id), uid:card.uid, defId:card.defId, equipDefId:eqId, why:'worn', lives, livesMax:eqLivesMaxOf(eqId), dur, dropped:true}); }
      else { pl.graveyard.push({defId:eqId}); if(recordEvents && events) events.push({type:'equipBreak', side:sideOf(pl.id), uid:card.uid, defId:card.defId, equipDefId:eqId, why:'worn', dropped:true}); return; } }
    if(!slotMode || !Number.isInteger(card.slot) || (d.equip && d.equip.breaks) || loneEquipAt(pl, card.slot)){ pl.graveyard.push({defId:eqId}); return; }
    eqSlotsOf(pl)[card.slot] = {defId:eqId, dur: dur != null ? dur : eqDurMaxOf(eqId), lives};
    if(recordEvents && events) events.push({type:'equipDrop', side:sideOf(pl.id), pid:pl.id, slot:card.slot, equipDefId:eqId, fromUid:card.uid, fromDefId:card.defId});
  }
  function slotEntries(players, key){
    if(!slotMode || !players || !players[1] || !players[2]) return [];
    syncSlots(players[1]); syncSlots(players[2]);
    const out = []; let total = 0, unseen = 0;
    for(const pid of [1,2]) for(const c of allBoardCards(players[pid])){ if(!c || c.gap || !(c.hp > 0) || !Number.isInteger(c.slot)) continue; total++;
      const m = c[key];
      if(m === undefined || m === null){ unseen++; out.push({pid, card:c, from:null, to:c.slot, fresh:true}); }
      else if(m !== c.slot) out.push({pid, card:c, from:m, to:c.slot, fresh:false});
      c[key] = c.slot; }
    if(total > 1 && unseen === total) return [];
    return out;
  }
  const floorImmune = (c, f)=> f && f.flyers ? false : (isFlyingCard(c) || climbs(c));
  function floorTrigs(players, sideOf, pid, f, c, hook, stats, events){
    if(!f || !c || !(c.hp > 0) || floorImmune(c, f)) return false; let acted = false;
    (f.triggers || (TILE_KINDS[f.kind] || {}).trigs || []).filter(t=> t.on === hook).forEach(t=>{ if(!(c.hp > 0) || (t.notTide && isTide(c))) return; const n = eqN(t.amount, f.n); if(!(n > 0)) return;
      const ev = {type:'floorTick', kind:f.kind, hook, side:sideOf(pid), pid, slot:c.slot, uid:c.uid, defId:c.defId, action:t.do};
      if(t.do === 'damage'){ ev.dmg = damageCardFlat(c, n, t.dmgType || 'physical'); ev.dmgType = t.dmgType || 'physical'; ev.mods = dnModsFor(c.uid);   ensureStat(stats, sideOf(pid), c.defId).taken += ev.dmg; }
      else if(t.do === 'poison'){ ev.poison = addPoison(c, n); if(!(ev.poison > 0)) return; }
      else if(t.do === 'bleed'){ if(isGhost(c)) return; c.bleed = (c.bleed || 0) + n; ev.bleed = n; }
      else if(t.do === 'status'){ if(!tileStatus(c, t.status, n)) return; ev.status = t.status; ev.n = n; }
      else if(t.do === 'wait'){ c.wait = (c.wait || 0) + n; ev.wait = n; }
      else if(t.do === 'heal'){ ev.heal = applyHeal(c, n, sideOf(pid), events); if(!(ev.heal > 0)) return; }
      else if(t.do === 'cleanse'){ ev.off = zoneCleanse(c, n); if(!ev.off.length) return; }
      else if(t.do === 'curse'){ if(c.cageOf) return; c.curse = (c.curse || 0) + n; ev.curse = n; ev.total = c.curse; }
      else return;
      acted = true; if(recordEvents && events) events.push(f.once && TILE_KINDS[f.kind].once ? Object.assign({}, ev, {type:'hazardSprung', mods: dnModsFor(c.uid)}) : ev); }); return acted;
  }
  function floorScan(players, sideOf, stats, events){
    if(slotMode && players && players[1] && players[2]) tilesHeld(players, sideOf, events);
    let list = slotEntries(players, '_eqAt'), grants = false, died = false;
    for(let pass = 0; pass < EQ_DEF.iceChain && list.length; pass++){
      const next = [];
      for(const en of list){ const c = en.card, pl = players[en.pid]; if(!(c.hp > 0) || c.slot !== en.to) continue;
        runCustomTriggers(players, sideOf, en.pid, c, CARD_DEFS[c.defId], 'onEnterSlot', stats || {}, events, {movedCard: c, enteredSlot: en.to, fresh: en.fresh});
        const lone = loneEquipAt(pl, en.to);
        if(lone && eqCarrier(c)){ delete pl.eqSlots[en.to]; eqMeet(players, sideOf, en.pid, c, lone.defId, events, 'pickup', lone.dur, lone.lives); }
        c._camoSpent = false;
        if(!grants && [en.from, en.to].some(s=> Number.isInteger(s) && tileStands(floorAt(en.pid, s)))) grants = true;
        const f = floorAt(en.pid, en.to); if(!f) continue;
        const acted = floorTrigs(players, sideOf, en.pid, f, c, 'onEnterSlot', stats, events); if(!(c.hp > 0)) died = true;
        if(f.once && floors[en.pid + ':s' + en.to] === f){ if(TILE_KINDS[f.kind].once) delete floors[en.pid + ':s' + en.to];   else tileSpent(en.pid + ':s' + en.to, acted, sideOf, events); }
        if(f.kind === 'ice' && c.hp > 0 && !floorImmune(c, f) && !stuckFast(c, sideOf(en.pid), 'slide', events) && !c.cageOf){
          const live = new Set(allBoardCards(pl).filter(x=> x && x !== c && !x.gap && x.hp > 0).flatMap(unitSlots));
          const free = d=> Math.abs(en.to + d) <= EQ_DEF.iceEdge && !live.has(en.to + d);
          let dir = en.fresh || en.from === en.to ? (rnd() < .5 ? -1 : 1) : Math.sign(en.to - en.from);
          if(!free(dir) && (en.fresh || en.from === en.to)) dir = -dir;
          if(free(dir)){ const s0 = c.slot; c.slot = s0 + dir; c._eqAt = c.slot; relayoutRow(pl);
            if(recordEvents && events) events.push({type:'floorSlide', side:sideOf(en.pid), pid:en.pid, uid:c.uid, defId:c.defId, from:s0, to:c.slot});
            runCustomTriggers(players, sideOf, en.pid, c, CARD_DEFS[c.defId], 'onMove', stats || {}, events, {movedCard: c});
            next.push({pid:en.pid, card:c, from:s0, to:c.slot, fresh:false}); } } }
      list = next;
    }
    if(died) removeDeadCards(players, sideOf, {}, stats || {}, events);
    if(grants){ try{ syncPhaseStats(players, sideOf, events); }catch(e){} }
  }
  function eqRoundStart(players, round, sideOf, stats, events){
    [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl) return;
      allLive(pl).forEach(c=>{ if(c.equipment && !c.equipOn){ c.equipping = Math.max(0, (c.equipping || 0) - 1); if(!(c.equipping > 0)) eqApply(players, sideOf, pid, c, events); } }); });
    if(!slotMode) return;
    let hurt = false;
    Object.keys(floors).forEach(k=>{ const f = floors[k], pid = Number(k.split(':')[0]), slot = Number(k.split(':s')[1]), pl = players[pid]; if(!f || !pl) return;
      if(windNow && (TILE_KINDS[f.kind] || {}).wind) return endFloor(k, 'wind', sideOf, events);
      const c = allLive(pl).find(x=> x.slot === slot);
      if(c){ const acted = floorTrigs(players, sideOf, pid, f, c, 'onRoundStart', stats, events); hurt = hurt || !(c.hp > 0); if(tileSpent(k, acted, sideOf, events)) return; }
      if(f.rounds == null) return;
      f.rounds -= 1;
      if(f.rounds <= 0) endFloor(k, null, sideOf, events); });
    if(hurt) removeDeadCards(players, sideOf, {}, stats, events);
  }
  function teleportTick(players, sideOf, stats, events){
    if(!slotMode) return; let went = false;
    [1, 2].forEach(pid=>{ const pl = players[pid]; if(!pl || !inUpkeep(pl)) return; syncSlots(pl);
      Object.keys(floors).forEach(k=>{ const f = floors[k]; if(!f || !f.pair || !k.startsWith(pid + ':')) return; const a = Number(k.split(':s')[1]), b = Number(f.pair.split(':s')[1]); if(a > b) return;
        const us = [a, b].map(sl=> allLive(pl).find(c=> unitSlots(c).includes(sl))); if(!us[0] && !us[1]) return;
        if(us.some(c=> c && (c.cageOf || c.bound > 0 || stuckFast(c, sideOf(pid), 'swap', events)))) return;
        const moves = us.map((c, i)=> c && {uid:c.uid, defId:c.defId, from:i ? b : a, to:i ? a : b}).filter(Boolean); went = true;
        us.forEach((c, i)=>{ if(c) c.slot = i ? a : b; }); relayoutRow(pl);
        if(recordEvents && events) events.push({type:'teleport', side:sideOf(pid), pid, slots:[a, b], moves});
        us.forEach(c=>{ if(c && c.hp > 0) runCustomTriggers(players, sideOf, pid, c, CARD_DEFS[c.defId], 'onMove', stats || {}, events, {movedCard: c}); });
        if(f.once && floors[k] === f) endFloor(k, 'spent', sideOf, events); }); });
    if(went) watchScan(players, sideOf, stats, events); }
  function teleportEnd(s){ const d = s ? -Math.sign(s) : rnd() < .5 ? -1 : 1, n = EQ_DEF.teleportSpan; return [s + d * n, s - d * n, s + d, s - d].find(inSlotCols); }
  function hazardTargets(players, pid, defId){
    if(!slotMode || !players || !players[1] || !players[2]) return [];
    const hz = hazardOf(CARD_DEFS[defId]); syncSlots(players[1]); syncSlots(players[2]);
    const edge = Math.max(1, ...[1,2].flatMap(p=> allBoardCards(players[p]).filter(c=> c && !c.gap && c.hp > 0 && Number.isInteger(c.slot)).map(c=> Math.abs(c.slot))), ...[1,2].flatMap(p=> legalSlots(players[p]).map(Math.abs))) + (hz.kind === 'rubble' ? 1 : 0);
    const out = [];
    [1,2].forEach(tp=>{ if(hz.target === 'enemyEmpty' && tp === pid) return;
      for(let s = -edge; s <= edge; s++){ const occ = allLive(players[tp]).some(c=> c.slot === s);
        if((hz.target === 'empty' || hz.target === 'enemyEmpty') && occ) continue; out.push({pid:tp, slot:s}); } });
    return out;
  }
  function placeHazard(players, sideOf, pid, handUid, tpid, slot, stats, events){
    const pl = players[pid]; if(!pl || !slotMode) return false;
    const h = pl.hand.find(x=> x.uid === handUid), d = h && CARD_DEFS[h.defId]; if(!isHazardDef(d) || !canPlay(pl, h.defId, handUid)) return false;
    if(tpid == null || typeof slot !== 'number'){ const pick = aiHazardPick(players, pid, h.defId); if(!pick) return false; tpid = pick.pid; slot = pick.slot; }
    if(!hazardTargets(players, pid, h.defId).some(t=> t.pid === tpid && t.slot === slot)) return false;
    const hz = hazardOf(d);
    pl.hand.splice(pl.hand.findIndex(x=> x.uid === handUid), 1);
    pl.lumber -= costOfCard(h.defId); payOreCosts(pl, h.defId); markPlayed(pl); pl.cardsPlayedEver = (pl.cardsPlayedEver || 0) + 1;
    pl.graveyard.push({defId:h.defId}); ensureStat(stats, sideOf(pid), h.defId).played++;
    layTile(tpid, slot, hz.kind, hz.n, null, sideOf, events, {by:pid, rounds:hz.rounds, triggers:hz.triggers, flyers:hz.flyers, defId:h.defId});
    return true;
  }
  function eqArrowBonus(pl){ if(!pl) return 0; let n = 0; allLive(pl).forEach(c=>{ const e = effectsOf(c); if(e.weaponMaster && !c.cageOf) n += eqN(e.weaponMaster, EQ_DEF.weaponMaster); }); return n; }
  function eqSituational(c, pid, players){ if(!c || !c.equipOn || !players || !players[pid]) return [0, 0];
    const wm = allLive(players[pid]).some(x=> effectsOf(x).weaponMaster && !x.cageOf); const k = wm ? EQ_DEF.weaponMasterStats : 0; return [k, k]; }
  function pulveriseHit(players, attDef, att, defCard, mySide, targetSide, events, sideOf){
    const e = (attDef && attDef.effects) || {}; if(!e.pulverise || !defCard || defCard.kind === 'hq') return;
    const d0 = CARD_DEFS[defCard.defId] || {}, fx = d0.effects || {}, arm = Number(fx.armor) || 0, ma = magicArmorOf(defCard) + (defCard.magicArmorLoss || 0);
    const broke = [];
    if(arm - (defCard.armorLoss || 0) > 0){ defCard.armorLoss = arm; broke.push('armor'); }
    if(ma - (defCard.magicArmorLoss || 0) > 0){ defCard.magicArmorLoss = ma; broke.push('magicArmor'); }
    if(defCard.equipment){ const r = eqBreakLife(players, sideOf || (p=> p === 1 ? 'A' : 'B'), defCard, 'pulverise', events); if(r) broke.push(r === 'crack' ? 'equipmentLife' : 'equipment'); }
    if(broke.length && recordEvents && events) events.push({type:'statusFx', kind:'pulverise', side:mySide, attDefId:att.defId, attUid:att.uid, targetSide, targetDefId:defCard.defId, targetUid:defCard.uid, broke});
  }
  function eqPryHit(attDef, att, defCard, mySide, targetSide, events){
    const e = (attDef && attDef.effects) || {}; if(!e.pry || !defCard || !(defCard.hp > 0)) return;
    const n = eqN(e.pry, EQ_DEF.pry), d0 = CARD_DEFS[defCard.defId], base = (d0 && d0.effects && Number(d0.effects.armor)) || 0;
    if(!(n > 0) || !(base - (defCard.armorLoss || 0) > 0)) return;
    const was = defCard.armorLoss || 0; defCard.armorLoss = Math.min(base, was + n);
    if(recordEvents && events) events.push({type:'statusFx', kind:'armorShred', pry:true, side:mySide, attDefId:att.defId, attUid:att.uid, targetSide, targetDefId:defCard.defId, targetUid:defCard.uid, amount:defCard.armorLoss - was});
  }
  function aiEquipWorth(ai, defId){ const d = CARD_DEFS[defId] || {}; if(!allLive(ai).some(eqCarrier)) return -99;
    return 2 + (d.attack || 0) * 1.2 + (d.health || 0) * 0.5 + Object.keys((d.equip || {}).grant || {}).length * 1.5; }
  function aiEquipPlay(players, sideOf, aiId, hc, stats, events){ const ai = players[aiId];
    const tgt = allLive(ai).filter(eqCarrier).sort((a, b)=> (effAtk(b) + b.hp) - (effAtk(a) + a.hp))[0]; if(!tgt) return false;
    return equip(players, sideOf, aiId, tgt.uid, hc.uid, stats, events); }
  function aiTileWorth(f, defId){ const row = f && TILE_KINDS[f.kind], d = CARD_DEFS[defId] || {}, e = d.effects || {}; if(!row || !row.w || (!f.flyers && (e.flying || e.mountainClimber))) return 0;
    if((f.kind === 'deepWater' && isTideDef(d)) || ((f.kind === 'poison' || f.kind === 'gas') && resistFactor(defId, 'poison') === 0) || (f.kind === 'lava' && resistFactor(defId, 'heat') === 0) || (f.kind === 'power' && !ZAP_KEYS.some(k=> e[k]))) return 0;
    return row.w * f.n * (f.once ? 1 : Math.min(4, f.rounds == null ? 4 : f.rounds)); }
  function aiStandWorth(aiId, defId, sl){ const f = floorAt(aiId, sl), v = f && f.zone && !(f.hidden && f.by !== aiId) ? aiTileWorth(f, defId) : 0; return v < 0 && effectsOf({defId}).defuse ? 0 : v; }
  function aiLayWorth(players, aiId, defId, sl){ const d = CARD_DEFS[defId], foe = players[otherId(aiId)]; let v = 0;
    trigsOf(d).forEach(t=>{
      if(t.do === 'layTile'){ const kind = tileKind(t.kind || t.tile), row = TILE_KINDS[kind], mine = t.who === 'self' || t.who === 'ally'; if(!row) return;
        const f = {kind, n: eqN(t.amount, EQ_DEF[kind]), flyers: row.flyers, once: t.rounds === 'once', rounds: t.rounds === 'fight' ? null : Number(t.rounds) || EQ_DEF.hazardRounds}, u = !mine && sl != null ? aiFront(foe, sl) : null;
        v += mine ? aiTileWorth(f, defId) : u ? -aiTileWorth(f, u.defId) : -0.4 * row.w * f.n; }
      else if(t.do === 'defuse') v += defuseList(aiId, sl || 0, t.amount || 1).filter(k=> !(floors[k].hidden && floors[k].by !== aiId)).reduce((a, k)=> a + Math.abs(aiTileWorth(floors[k], defId)) + 0.2, 0); });
    return v; }
  function aiHazardPick(players, aiId, defId){
    const hz = hazardOf(CARD_DEFS[defId]), foeId = otherId(aiId), foe = players[foeId], ai = players[aiId]; if(!foe || !ai || !slotMode) return null;
    const ok = hazardTargets(players, aiId, defId), can = (p, s)=> ok.some(t=> t.pid === p && t.slot === s);
    if(TILE_KINDS[hz.kind].zone){ const w = TILE_KINDS[hz.kind].w, tp = w < 0 ? foeId : aiId, pick = (w < 0 ? aiFoes(allLive(foe)) : allLive(ai)).filter(c=> can(tp, c.slot) && !floorAt(tp, c.slot) && aiTileWorth(hz, c.defId))
        .sort((a, b)=> (effAtk(b) + b.hp * 0.5) - (effAtk(a) + a.hp * 0.5))[0];
      return pick ? {pid:tp, slot:pick.slot, score: 1 + Math.abs(aiTileWorth(hz, pick.defId)) + effAtk(pick) * 0.2} : null; }
    if(hz.kind === 'lava' || hz.kind === 'poison' || hz.kind === 'gas'){
      const pick = aiFoes(allLive(foe)).filter(c=> !floorImmune(c, hz) && !(hz.kind !== 'lava' && poisonProof(c)) && can(foeId, c.slot) && !((floorAt(foeId, c.slot) || {}).kind === hz.kind))
        .sort((a, b)=> (effAtk(b) + b.hp * 0.5) - (effAtk(a) + a.hp * 0.5))[0];
      if(!pick) return null; const per = hz.kind === 'lava' ? 1 : 0.8;
      return {pid:foeId, slot:pick.slot, score: 1 + hz.n * Math.min(hz.rounds, Math.ceil(pick.hp / Math.max(1, hz.n))) * per + effAtk(pick) * 0.2}; }
    const open = legalSlots(foe).filter(s=> can(foeId, s) && !floorAt(foeId, s)).sort((a, b)=> Math.abs(a) - Math.abs(b) || a - b);
    if(!open.length) return null;
    if(hz.kind === 'rubble'){ const best = allLive(ai).sort((a, b)=> effAtk(b) - effAtk(a))[0]; const sl = best && open.includes(best.slot) ? best.slot : open[0];
      return {pid:foeId, slot:sl, score: 3 + (best && sl === best.slot ? effAtk(best) * 0.3 : 0)}; }
    return {pid:foeId, slot:open[0], score: 2.5};
  }
  function aiHazardWorth(players, aiId, defId){ const p = aiHazardPick(players, aiId, defId); return p ? p.score : -99; }
  const EQ_API = {layTile, TILE_KINDS, TILE_ALIAS, tileGrantOf  , getFloors, floorAt, equipSlotsFor, placeEquipment, hazardTargets, placeHazard, hazardOf, slotEntries, floorScan, aiTileWorth, aiLayWorth, defuseList, ZONE_SKILLS  , eqArrowBonus, aiHazardPick, EQ_DEF, loneEquipAt,
    get EQ2_DEF(){ return EQ2_DEF; }, eqDurMaxOf, eq2Wear, parasiteTargets, parasiteReach, isParasiteDef, eq2ParasitePick, eq2DivePick  };
  const EQ2_DEF = {durByRarity:{common:3, uncommon:3, quest:3, rare:4, veryrare:4, superrare:4, epic:5, heroic:5, unique:5, questunique:5, legendary:5, mythic:5},
    durDefault:5, hitWear:1, acidWear:2, corrodeWear:2, dive:1, bolster:2, breakChance:0.5  };
  function eqDurMaxOf(defId){ const d = CARD_DEFS[defId] || {}, v = d.equip && d.equip.durability;
    if(v != null && Number(v) > 0) return Math.max(1, Math.round(Number(v))); return EQ2_DEF.durByRarity[d.rarity || 'common'] || EQ2_DEF.durDefault; }
  function eqLivesMaxOf(defId){ const e = (CARD_DEFS[defId] || {}).equip || {}, v = e.hardy != null ? e.hardy : e.lives; return v != null && Number(v) > 0 ? Math.max(1, Math.min(9, Math.round(Number(v)))) : 1; }
  function eqBreakLife(players, sideOf, c, why, events, loose){
    if(loose){ const {pl, slot} = loose, lp = pl && pl.eqSlots && pl.eqSlots[slot]; if(!lp) return null; const lv = (lp.lives != null ? lp.lives : eqLivesMaxOf(lp.defId)) - 1;
      if(lv > 0){ lp.lives = lv; if(recordEvents && events) events.push({type:'equipCrack', side:sideOf(pl.id), pid:pl.id, slot, equipDefId:lp.defId, why, lives:lv, livesMax:eqLivesMaxOf(lp.defId), loose:true}); return 'crack'; }
      delete pl.eqSlots[slot]; pl.graveyard.push({defId:lp.defId}); if(recordEvents && events) events.push({type:'equipBreak', side:sideOf(pl.id), pid:pl.id, slot, equipDefId:lp.defId, why, loose:true}); return 'break'; }
    if(!c || !c.equipment) return null; const pid = ownerPidOfCard(c), pl = players && players[pid], lv = (c.equipLives != null ? c.equipLives : eqLivesMaxOf(c.equipment)) - 1;
    if(lv > 0){ c.equipLives = lv; if(recordEvents && events) events.push({type:'equipCrack', side:sideOf(pid), uid:c.uid, defId:c.defId, equipDefId:c.equipment, why, lives:lv, livesMax:eqLivesMaxOf(c.equipment), dur:c.equipDur}); return 'crack'; }
    const eqId = sk2Unequip(c); c.equipDur = null; c.equipLives = null; if(!eqId) return null; if(pl) pl.graveyard.push({defId:eqId});
    if(recordEvents && events) events.push({type:'equipBreak', side:sideOf(pid), uid:c.uid, defId:c.defId, equipDefId:eqId, why, atk:c.atk, hp:c.hp, maxHp:c.maxHp}); return 'break'; }
  function eqSunderHit(players, sideOf, att, defCard, events){
    if(!att || !defCard || !defCard.equipment || defCard.kind === 'hq' || !effectsOf(att).sunder) return;
    if(rnd() < EQ2_DEF.breakChance){ if(recordEvents && events) events.push({type:'statusFx', kind:'sunder', side:sideOf(ownerPidOfCard(att)), attUid:att.uid, attDefId:att.defId, targetSide:sideOf(ownerPidOfCard(defCard)), targetUid:defCard.uid, targetDefId:defCard.defId});
      eqBreakLife(players, sideOf, defCard, 'sunder', events); } }
  function eqDismantle(players, sideOf, pid, c, events){
    if(!c || !effectsOf(c).dismantle) return; const foeId = otherId(pid), foe = players[foeId]; if(!foe) return;
    const opp = opposingCardOf(players, pid, c), facing = opp && opp.card && opp.card.hp > 0 && opp.card.equipment ? opp.card : null;
    let loose = null; if(!facing && slotMode && foe.eqSlots){ const sl = eng38Pick(Object.keys(foe.eqSlots).map(Number).filter(x=> foe.eqSlots[x]).sort((a, b)=> a - b)); if(sl != null) loose = {pl: foe, slot: sl}; }
    if(!facing && !loose) return; const ok = rnd() < EQ2_DEF.breakChance;
    if(recordEvents && events) events.push({type:'statusFx', kind:'dismantle', side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetSide:sideOf(foeId), targetUid: facing ? facing.uid : null, targetDefId: facing ? facing.defId : null, slot: loose ? loose.slot : undefined, ok});
    if(ok) eqBreakLife(players, sideOf, facing, 'dismantle', events, facing ? null : loose); }
  function eq2Wear(card, n, why){
    if(!card || !card.equipment || !(n > 0)) return;
    const max = eqDurMaxOf(card.equipment); if(card.equipDur == null) card.equipDur = max;
    card.equipDur = Math.max(0, card.equipDur - n);
    const pid = ownerPidOfCard(card), side = shieldSideOf ? shieldSideOf(pid) : (pid === 1 ? 'A' : 'B');
    if(recordEvents && shieldEvents) shieldEvents.push({type:'equipWear', side, uid:card.uid, defId:card.defId, equipDefId:card.equipment, dur:card.equipDur, max, n, why});
    if(card.equipDur <= 0 && card.hp > 0 && (card.equipLives || 1) > 1){ card.equipLives = (card.equipLives || 1) - 1; card.equipDur = max;
      if(recordEvents && shieldEvents) shieldEvents.push({type:'equipCrack', side, uid:card.uid, defId:card.defId, equipDefId:card.equipment, why, lives:card.equipLives, livesMax:eqLivesMaxOf(card.equipment), dur:card.equipDur}); return; }
    if(card.equipDur <= 0 && card.hp > 0){ const pl = curPlayers && curPlayers[pid], eqId = sk2Unequip(card); card.equipDur = null; card.equipLives = null; if(!eqId) return;
      if(pl && pl.graveyard) pl.graveyard.push({defId:eqId});
      if(recordEvents && shieldEvents) shieldEvents.push({type:'equipBreak', side, uid:card.uid, defId:card.defId, equipDefId:eqId, why, atk:card.atk, hp:card.hp, maxHp:card.maxHp}); }
  }
  function eq2Bolster(players, sideOf, events){
    [1,2].forEach(pid=>{ const pl = players && players[pid]; if(!pl) return;
      upkeepUnitsOf(pl).forEach(c=>{ if(!c || c.gap || !(c.hp > 0)) return; const e = effectsOf(c), n = e.bolster && !c.cageOf ? numN(e.bolster, EQ2_DEF.bolster) : 0;
        if(!(n > 0)){ c.tempHpR = 0; return; }
        c.tempHpR = n; if(recordEvents && events) events.push({type:'statusFx', kind:'bolster', side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId, amount:n}); }); });
  }
  function eq2DivePick(liveEnemyCols, col0){
    let best = null;
    Object.keys(liveEnemyCols || {}).forEach(k=>{ const en = liveEnemyCols[k], c = en && en.kind === 'card' ? en.card : null; if(!c || !(c.hp > 0) || c.gap || isInvisible(c)) return;
      const col = Number(k), d = Math.abs(col - (Number(col0) || 0));
      if(!best || c.hp < best.c.hp || (c.hp === best.c.hp && (d < best.d || (d === best.d && col < best.col)))) best = {en, c, col, d}; });
    if(!best) return null; best.en.col = best.col; return best.en;
  }
  function en7DiveUses(c){ const n = Number(effectsOf(c).diveUses); return n > 0 ? Math.round(n) : 1; }
  function en7DiveMode(c){ const e = effectsOf(c); return e.flying ? 'fly' : e.tide ? 'tide' : 'ground'; }
  function eng32DiveBonus(c){ const v = effectsOf(c).dive; if(!v || v === true) return 0; const n = Number(v); return n > 0 ? Math.round(n) : 0; }
  function eng32DiveOpposite(players, a, col){ const t = resolveLiveTarget(combatColumnsOf(players[a.attId]), combatColumnsOf(players[a.enemyId]), col); return t && t.kind === 'card' ? t : null; }
  function en7DiveRise(players, sideOf, a, events){
    const c = a && a.att; if(!c || a.reserve || a.shot || !(c.hp > 0) || c.diveAloft != null) return false;
    const e = effectsOf(c); if(!e.dive || e.stealth || e.octolash || !diveEligible(c) || (c.dived || 0) >= en7DiveUses(c)) return false;
    if(c.bound > 0) return false;
    const me = liveColOf(players[a.attId], c.uid); if(!me) return false;
    if(!eng32DiveOpposite(players, a, me.col)) return false;
    c.diveAloft = combatNo; c.diveMode = en7DiveMode(c); c.dived = (c.dived || 0) + 1;
    if(recordEvents && events) events.push({type:'diveRise', side:sideOf(a.attId), uid:c.uid, defId:c.defId, mode:c.diveMode, n:eng32DiveBonus(c)});
    return true;
  }
  function isParasiteDef(d){ return !!(d && d.effects && d.effects.parasite && !d.cardType && !d.field); }
  function parasiteReach(pl){ const s = new Set([0]); if(!pl) return s;
    allLive(pl).forEach(c=>{ if(c.cageOf || !Number.isInteger(c.slot)) return; s.add(c.slot - 1); s.add(c.slot); s.add(c.slot + 1); }); return s; }
  function parasiteHostOk(c){ return !!(c && !c.gap && c.hp > 0 && !c.parasite && !c.cageOf && c.defId !== '__cage' && !isStructureCard(c)); }
  function parasiteTargets(players, pid){
    if(!slotMode || !players) return []; const pl = players[pid], foe = players[otherId(pid)]; if(!pl || !foe) return [];
    syncSlots(pl); syncSlots(foe); const reach = parasiteReach(pl);
    return allLive(foe).filter(c=> parasiteHostOk(c) && Number.isInteger(c.slot) && reach.has(c.slot)).sort((a, b)=> a.slot - b.slot);
  }
  function eq2Attach(players, sideOf, pid, nc, host, stats, events){
    nc.parasiteOf = host.uid; nc.parasitePid = pid; nc.slot = host.slot; host.parasite = nc;
    ensureStat(stats, sideOf(pid), nc.defId).played++;
    if(recordEvents && events) events.push({type:'parasiteAttach', side:sideOf(pid), uid:nc.uid, defId:nc.defId, atk:nc.atk, hp:nc.hp, maxHp:nc.maxHp, wait:nc.wait || 0,
      targetSide:sideOf(otherId(pid)), targetUid:host.uid, targetDefId:host.defId, slot:host.slot});
    injurySelf(sideOf, pid, nc, stats, events);
    return true;
  }
  function eq2ParasiteTick(players, sideOf, stats, events, gorge){
    let hurt = false;
    [1,2].forEach(hpid=>{ const hpl = players && players[hpid]; if(!hpl) return;
      allLive(hpl).forEach(host=>{ const p = host.parasite; if(!p || !(host.hp > 0)) return;
        if(gorge){ if(!effectsOf(p).fester || (p.wait || 0) > 0 || !(p.hp > 0)) return; if(quietStills(p, sideOf(otherId(hpid)), events, 'gorge')) return; }
        else if((p.wait || 0) > 0){ p.wait -= 1; return; }
        const n = gorge ? Math.ceil(Math.max(0, p.atk || 0) / 2) : Math.max(0, p.atk || 0); if(!(n > 0)) return;
        const pid = otherId(hpid), dmg = damageCardFlat(host, n, 'physical', p.defId, p.uid), healed = Math.max(0, Math.min((p.maxHp || 0) - (p.hp || 0), dmg)); p.hp += healed;
        ensureStat(stats || {}, sideOf(pid), p.defId).dealt += dmg; ensureStat(stats || {}, sideOf(hpid), host.defId).taken += dmg;
        if(recordEvents && events) events.push({type:'parasiteDrain', side:sideOf(pid), uid:p.uid, defId:p.defId, targetSide:sideOf(hpid), targetUid:host.uid, targetDefId:host.defId, dmg, healed, hp:p.hp, mods:dnModsFor(host.uid), gorge: gorge || undefined});
        eng34MeleeHit(players, sideOf, pid, p, host, dmg, events, null, gorge ? 'gorge' : 'feed', ENG34_FEED_SKIP, {stats: stats || {}, noReact: true});
        if(!(host.hp > 0)) hurt = true; }); });
    if(hurt) removeDeadCards(players, sideOf, {}, stats || {}, events);
    return !!(players && ((players[1] && players[1].hq.hp <= 0) || (players[2] && players[2].hq.hp <= 0)));
  }
  const eq2DropQ = [];
  function eq2Drops(players, sideOf, stats, events){
    const q = eq2DropQ.splice(0, eq2DropQ.length);
    q.forEach(({nc, slot, hostUid})=>{ const pid = nc.parasitePid, pl = players && players[pid]; if(!pl) return;
      nc.parasiteOf = null; nc._eqAt = null;
      const free = slotMode && Number.isInteger(slot) && inSlotCols(slot) && !allBoardCards(pl).some(c=> c && !c.gap && c.hp > 0 && unitSlots(c).includes(slot));
      if(free && nc.hp > 0){ const lane = putInSlot(pl, nc, slot); relayoutRow(pl);
        if(recordEvents && events){ events.push({type:'parasiteDrop', side:sideOf(pid), uid:nc.uid, defId:nc.defId, slot, placed:true, hostUid, atk:nc.atk, hp:nc.hp, maxHp:nc.maxHp});
          events.push({type:'spawn', side:sideOf(pid), defId:nc.defId, count:1, cause:'parasite', uids:[nc.uid], lane, slot}); } }
      else { if(!nc.token) pl.graveyard.push({defId:nc.defId}); if(recordEvents && events) events.push({type:'parasiteDrop', side:sideOf(pid), uid:nc.uid, defId:nc.defId, slot, placed:false, hostUid}); } });
  }
  function eq2ParasitePick(players, aiId, defId){
    const d = CARD_DEFS[defId]; if(!isParasiteDef(d) || !((d.attack || 0) > 0)) return null;
    return parasiteTargets(players, aiId).sort((a, b)=> (effAtk(b) + b.hp * 0.3) - (effAtk(a) + a.hp * 0.3) || a.slot - b.slot)[0] || null;
  }
  function eq2AiParasite(players, sideOf, aiId, hc, stats, events){
    const host = hc && eq2ParasitePick(players, aiId, hc.defId); if(!host) return false;
    return placeCard(players, sideOf, aiId, hc.uid, host.slot, stats, events, {parasiteOn: host.uid});
  }
  const AMBUSH_DEF = 3;
  function settleArrivalDeaths(players, sideOf, stats, events){
    if([1,2].some(pid=> players[pid] && allBoardCards(players[pid]).some(c=> c && !c.gap && c.hp <= 0))) removeDeadCards(players, sideOf, {}, stats || {}, events);
  }
  function springAmbush(players, sideOf, pid, card, stats, events){ watchScan(players, sideOf, stats, events); }
  function ambushCanAct(a){ return !!(a && !a.stunned && !(a.frozen > 0) && !dozing(a) && !a.chained && !a.petrified && !inRitual(a)  ); }
  function sentryCanAct(a){ return !!(a && a.hp > 0 && !(a.wait > 0) && !a.stunned && !(a.frozen > 0) && !dozing(a) && !(a.bound > 0) && !a.chained && !a.petrified && !inRitual(a)   && a._sentryRound !== turnNo); }
  function sentryWatches(players, pid, a, x){
    if(slotMode) return Number.isInteger(a.slot) && Number.isInteger(x.slot) && Math.abs(x.slot - a.slot) <= 1;
    let opp = null; try{ opp = opposingCardOf(players, pid, a); }catch(e){ opp = null; } if(!opp || !opp.card) return false;
    return opp.card === x || besideOf(players[otherId(pid)], opp.card).includes(x);
  }
  const S2_AFFLICT = {poison: c=> (c.poison|0) + (c.gpoison|0), bleed: c=> c.bleed|0, burn: c=> c.burn|0, decay: c=> c.decay|0, freeze: c=> c.frozen|0, sleep: c=> c.asleep|0, paralyze: c=> c.paralyzed|0,
    stun: c=> c.stunned|0, blind: c=> c.blind|0, confuse: c=> c.confused|0, shock: c=> c.shocked|0, fragile: c=> c.brittle|0, feeble: c=> c.feeble|0};
  const S2_SOURCES = ['poison', 'greaterPoison', 'bleed', 'poisonPowder', 'sleepPowder', 'paralysisPowder', 'fireArrow', 'iceArrow', 'poisonArrow', 'serratedArrow', 'fireBolt', 'iceBolt', 'poisonBolt', 'shockBolt', 'freeze', 'stunOnHit', 'shock', 'decay', 'confuse', 'blind', 'rend', 'enfeeble', 'brittle', 'miasma'];
  const s2Hooks = new WeakMap(), S2_LOW_AT = 50; let s2InBramble = false, s2ScanNo = 0;
  function s2Has(c, hook){ const d = c && CARD_DEFS[c.defId]; if(!d) return false; let m = s2Hooks.get(d); if(!m) s2Hooks.set(d, m = {}); return m[hook] === undefined ? (m[hook] = trigsOf(d).some(t=> t.on === hook)) : m[hook]; }
  function s2BrambleHurt(players, sideOf, pid, src, dmg, stats, events){
    if(!(dmg > 0) || s2InBramble || !players[pid]) return; s2InBramble = true;
    const fire = (owner, c, whose)=>{ if(c && c.hp > 0 && !c.gap && s2Has(c, 'onBramble')) runCustomTriggers(players, sideOf, owner, c, CARD_DEFS[c.defId], 'onBramble', stats, events, {whose}); };
    try{ fire(otherId(pid), src, 'enemy'); if(src) upkeepUnitsOf(players[pid]).forEach(c=> fire(pid, c, 'own')); } finally{ s2InBramble = false; } }
  function s2Scan(players, sideOf, stats, events){ s2ScanNo++;
    const live = pid=> upkeepUnitsOf(players[pid]).filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf); let went = false;
    [1, 2].forEach(pid=> live(pid).forEach(c=>{ if(!s2Has(c, 'onLow')) return; const pct = 100 * c.hp / Math.max(1, c.maxHp || c.hp), was = c._lowAt === undefined ? 101 : c._lowAt;
      if(pct < was && pct <= 99){ c._lowAt = pct; went = true; runCustomTriggers(players, sideOf, pid, c, CARD_DEFS[c.defId], 'onLow', stats, events, {low:[pct, was]}); } }));
    [1, 2].forEach(pid=>{ const hs = live(pid).filter(c=> s2Has(c, 'onAfflict')); if(!hs.length) return;
      live(otherId(pid)).forEach(v=>{ const now = {}; Object.keys(S2_AFFLICT).forEach(k=>{ const x = S2_AFFLICT[k](v); if(x > 0) now[k] = x; });
        const was = v._aff && v._aff.at === s2ScanNo - 1 ? v._aff.on : null; v._aff = {at: s2ScanNo, on: now};
        const got = was ? Object.keys(now).filter(k=> now[k] > (was[k] || 0)) : []; if(!got.length) return; went = true;
        hs.forEach(h=>{ if(h.hp > 0) runCustomTriggers(players, sideOf, pid, h, CARD_DEFS[h.defId], 'onAfflict', stats, events, {subjectCard:v, afflicted:got}); }); }); });
    return went; }
  function s2Skips(boardCard, hook, t, i, extra){ const x = extra || {};
    if(hook === 'perTurn') return !!x.notReady && !t.whileWaiting;
    if(hook === 'onBramble') return (t.whose === 'own' ? 'own' : 'enemy') !== x.whose;
    if(hook === 'onAllyStruck') return t.do === 'heal' && !(x.subjectCard && x.subjectCard.hp < x.subjectCard.maxHp);
    if(hook === 'onLow'){ const at = Number(t.at) || S2_LOW_AT; return !(x.low && x.low[0] <= at && x.low[1] > at); }
    if(hook === 'onAfflict'){ if(t.status && !(x.afflicted || []).includes(t.status)) return true; const v = x.subjectCard, m = v._affBy && v._affBy.r === turnNo ? v._affBy : (v._affBy = {r: turnNo}), k = boardCard.uid + ':' + i; if(m[k]) return true; m[k] = 1; }
    return false; }
  function watchScan(players, sideOf, stats, events){
    if(!players || !players[1] || !players[2]) return;
    floorScan(players, sideOf, stats, events);
    if(s2Scan(players, sideOf, stats, events) && [1,2].some(pid=> allBoardCards(players[pid]).some(c=> c && !c.gap && c.hp <= 0))) removeDeadCards(players, sideOf, {}, stats, events);
    const live = pid=> allBoardCards(players[pid]).filter(c=> c && !c.gap && c.hp > 0);
    if(slotMode){ syncSlots(players[1]); syncSlots(players[2]); }
    const posOf = c=> slotMode ? c.slot : 0;
    const entered = {1:[], 2:[]}, moved = new Set(), fresh = new Set(); let unseen = 0, total = 0;
    for(const pid of [1,2]) for(const c of live(pid)){ total++;
      if(c._seenAt === undefined || c._seenAt === null){ unseen++; entered[pid].push(c); moved.add(c); fresh.add(c); }
      else if(slotMode && c._seenAt !== posOf(c)){ entered[pid].push(c); moved.add(c); } }
    for(const pid of [1,2]) for(const c of live(pid)) c._seenAt = posOf(c);
    if(total > 1 && unseen === total){ sk1SyncAuras(players, sideOf, events); return; }
    let anyHit = false;
    for(const pid of [1,2]){ const foeId = otherId(pid);
      for(const x of entered[pid]){
        if(!(x.hp > 0) || isInvisible(x) || x.cageOf) continue;
        for(const a of upkeepUnitsOf(players[foeId])){
          if(!(x.hp > 0)) break;
          if(!a || a.gap || !(a.hp > 0) || a.cageOf || moved.has(a)) continue;
          const e = effectsOf(a);
          if(e.ambush && ambushCanAct(a)){ let opp = null; try{ opp = opposingCardOf(players, foeId, a); }catch(err){ opp = null; }
            const n = numN(e.ambush, AMBUSH_DEF);
            if(opp && opp.card === x && n > 0 && !confusedFumbles(a, sideOf(foeId), events, 'ambush')){ anyHit = true;
              if(recordEvents && events) events.push({type:'ambush', side:sideOf(foeId), uid:a.uid, defId:a.defId, targetSide:sideOf(pid), targetUid:x.uid, targetDefId:x.defId, amount:n, moved: !fresh.has(x) || undefined});
              const dmg = damageCardFlat(x, n, 'physical', a.defId, a.uid);
              ensureStat(stats, sideOf(foeId), a.defId).dealt += dmg; ensureStat(stats, sideOf(pid), x.defId).taken += dmg;
              if(recordEvents && events) events.push({type:'hit', side:sideOf(foeId), attDefId:a.defId, attUid:a.uid, targetSide:sideOf(pid), targetDefId:x.defId, targetUid:x.uid, mods:dnModsFor(x.uid), dmg, dmgType:'physical', ambush:true, ranged:false});
              eng34MeleeHit(players, sideOf, foeId, a, x, dmg, events, null, 'ambush', null, {stats});
              if(x.hp > 0){ bleedTick(sideOf, pid, x, stats, events, 'defend'); runCustomTriggers(players, sideOf, pid, x, CARD_DEFS[x.defId], 'onAttacked', stats, events); wiltOnHit(x, sideOf(pid), events); inkOnHit(x, sideOf(pid), events)  ; } } }
          if(x.hp > 0 && sentryWatches(players, foeId, a, x) && sk1EnemyEnters(players, sideOf, foeId, a, x, !fresh.has(x), stats, events)) anyHit = true;
        } } }
    if(anyHit && [1,2].some(pid=> allBoardCards(players[pid]).some(c=> c && !c.gap && c.hp <= 0))) removeDeadCards(players, sideOf, {}, stats, events);
    sk1SyncAuras(players, sideOf, events);
  }
  const SK1_DEF = Object.assign({sentry:2, formation:1, formationMax:2, isolationRange:2, isolationTable:[4, 3, 2, 1, 0], expose:2, exploit:2,
    exploitBonus:1, punish:2, siege:2, spoils:2, venomPulse:1}, (opts && opts.sk1) || {});
  const SK1_PUNISH_ON = !!((opts && opts.flags && opts.flags.punish) || rules.punishSkill);
  const SK1_HIDING = new Set(['invisible', 'evasive', 'prey', 'tide', 'canopy', 'canopyCover'  , 'smoke', 'shadow', 'stealth', 'camouflage', 'hidden']);
  const sk1N = (src, k)=> numN((src && src.effects ? src.effects : effectsOf(src))[k], SK1_DEF[k]);
  const sk1Ev = (events, ev)=>{ if(recordEvents && events) events.push(ev); };
  function sk1Anchored(c){ return !!(c && (effectsOf(c).anchor || hugeTailOf(c) != null)); }
  function anchorHeld(c, side, how, events){ const a = sk1Anchored(c); if(a && how) sk1Ev(events, {type:'anchorHold', side, uid:c.uid, defId:c.defId, how}); return a; }
  function sk1Unhidden(c, reason){ return !!(c && c.exposed > 0 && SK1_HIDING.has(reason)); }
  const sk1UnhideCache = new Map();
  const dec20UnstealthCache = new Map();
  function sk1Unhide(att, def){
    if(att && !(att.exposed > 0) && def && def.effects && def.effects.stealth && (illumRevealed(att) || echoHears(att)  )){
      let d = dec20UnstealthCache.get(def); if(!d){ const e = Object.assign({}, def.effects); delete e.stealth; d = Object.assign({}, def, {effects:e}); dec20UnstealthCache.set(def, d); } return d; }
    if(!att || !(att.exposed > 0) || !def || !def.effects || ![...SK1_HIDING].some(k=> def.effects[k])) return def;
    let d = sk1UnhideCache.get(def); if(!d){ const e = Object.assign({}, def.effects); SK1_HIDING.forEach(k=>{ delete e[k]; }); d = Object.assign({}, def, {effects:e}); sk1UnhideCache.set(def, d); }
    return d;
  }
  function sk1UpkeepTick(c){ if(c && c.exposed > 0){ if(c._exposedJustSet) c._exposedJustSet = false; else c.exposed -= 1; } }
  function sk1ExploitUse(card){
    const z = card ? hitTakenBonus(card) : 0; if(!card || !(card.exploit > 0)) return z;
    card.exploit -= 1;
    if(recordEvents && shieldEvents){ const pid = ownerPidOfCard(card), sd = shieldSideOf ? shieldSideOf(pid) : (pid===1 ? 'A' : 'B'); shieldEvents.push({type:'statusFx', kind:'exploitHit', side:sd, targetSide:sd, targetUid:card.uid, targetDefId:card.defId, amount:card.exploit, bonus:SK1_DEF.exploitBonus}); }
    return z + Math.max(0, Number(SK1_DEF.exploitBonus) || 0);
  }
  const TOKEN_CAP = 3;
  function addTokens(c, fld, n){ c[fld] = Math.min(TOKEN_CAP, (c[fld] || 0) + Math.max(0, Number(n) || 0)); c['_' + fld + 'JustSet'] = true; return c[fld]; }
  function eng50VulnUse(card){ if(!card || !(card.vulnerable > 0)) return 1; const e = (CARD_DEFS[card.defId] || {}).effects || {}; return fragileNow(e, card) ? 1 : 2; }
  const SK3B_FORMS = {rendPlay:['onSpawn', 'rend', 'enemy', 'adjacent'], rendDeath:['onDeath', 'rend', 'killer'], rendAround:['onDeath', 'rend', 'any', 'around'],
    enfeeblePlay:['onSpawn', 'enfeeble', 'enemy', 'adjacent'], enfeebleDeath:['onDeath', 'enfeeble', 'killer'], hardenPlay:['onSpawn', 'harden', 'ally', 'beside'],
    hardenDeath:['onDeath', 'harden', 'ally', 'beside'], emboldenPlay:['onSpawn', 'embolden', 'ally', 'beside'], emboldenDeath:['onDeath', 'embolden', 'ally', 'beside']};
  const SK3B_KEYS = Object.keys(SK3B_FORMS);
  const sk1TrigMemo = new WeakMap();
  const zoneMemo = new WeakMap();
  function zoneTrigs(e, list){ let ks = null; for(const k in e) if(e[k] && (k === 'defuse' || ZONE_SKILLS[k])) (ks || (ks = [])).push(k); if(!ks) return list;
    const key = ks.map(k=> k + e[k] + '/' + e[k + 'Life']).join('|'), m = zoneMemo.get(e); if(m && m.src === list && m.key === key) return m.out;
    const out = list.concat(ks.map(k=>{ const z = ZONE_SKILLS[k]; return z ? Object.assign({do:'layTile', kind:z[0], amount:e[k], rounds:e[k + 'Life'], keyword:k}, ZONE_WHERE[z[1]]) : {on:'onSpawn', do:'defuse', amount:numN(e[k], 1), keyword:k}; }));
    zoneMemo.set(e, {src:list, key, out}); return out; }
  function sk1Trigs(e, list){
    list = zoneTrigs(e, list);
    if(!e || !(e.sentry || e.expose || e.exploit || e.venomPulse || e.spoils || e.rend || e.enfeeble || e.harden || e.embolden || SK3B_KEYS.some(k=> e[k]) || SKNEW1_TRIG_KEYS.some(k=> e[k]))) return list;
    const m = sk1TrigMemo.get(e), key = [e.sentry, e.expose, e.exploit, e.venomPulse, e.spoils, e.rend, e.enfeeble, e.harden, e.embolden].concat(SK3B_KEYS.map(k=> e[k]), SKNEW1_TRIG_KEYS.map(k=> JSON.stringify(e[k]))).join('|');
    if(m && m.src === list && m.key === key) return m.out;
    const out = list.slice(), N = k=> numN(e[k], SK1_DEF[k]);
    if(e.sentry) out.push({on:'onEnemyEnter', do:'damage', who:'enemy', sub:'subject', amount:N('sentry'), keyword:'sentry'});
    if(e.expose) out.push({on:'onHit', do:'expose', who:'enemy', sub:'subject', amount:N('expose'), keyword:'expose'});
    if(e.exploit) out.push({on:'onHit', do:'exploit', who:'enemy', sub:'subject', amount:N('exploit'), keyword:'exploit'});
    if(e.venomPulse) out.push({on:'onHit', do:'pulse', who:'enemy', sub:'subject', amount:N('venomPulse'), keyword:'venomPulse'});
    if(e.spoils) out.push({on:'onKillCreature', do:'buff', who:'self', amount2:N('spoils'), keyword:'spoils'});
    if(e.rend) out.push({on:'onHit', do:'rend', who:'enemy', sub:'subject', amount:numN(e.rend, 1), keyword:'rend'});
    if(e.enfeebleHit) out.push({on:'onHit', do:'enfeeble', who:'enemy', sub:'subject', amount:numN(e.enfeebleHit, 1), keyword:'enfeebleHit'});
    ['harden', 'embolden'].forEach(k=>{ if(e[k + 'Hit']) out.push({on:'onHit', do:k, who:'ally', sub:'adjacent', amount:numN(e[k + 'Hit'], 1), keyword:k + 'Hit'}); });
    SKNEW1_TOK_KEYS.forEach(k=>{ if(e[k]) out.push(sknew1TokTrig(k, e)); });
    ['temper', 'sharpen'].forEach(k=>{ if(e[k]) out.push({on:'onReady', do:k, who:'ally', sub:'adjacent', amount:numN(e[k], 1), keyword:k}); });
    SKNEW1_DART_KEYS.forEach(k=>{ if(e[k]) out.push({on:'onSpawn', do:'dart', kind:k, amount:numN(e[k], SKNEW1.dartN[k]), keyword:k}); });
    SK3B_KEYS.forEach(k=>{ if(!e[k]) return; const f = SK3B_FORMS[k], t = {on:f[0], do:f[1], who:f[2], amount:numN(e[k], 1), keyword:k}; if(f[3]) t.sub = f[3]; out.push(t); });
    sk1TrigMemo.set(e, {src:list, key, out}); return out;
  }
  const SKNEW1_TOK_KEYS = ['harden', 'embolden', 'haste', 'enfeeble', 'brittle'], SKNEW1_TOK_BUFF = new Set(['harden', 'embolden', 'haste']);
  const SKNEW1_WHO = {ally:['ally', 'adjacent'], beside:['ally', 'beside'], self:['self'], allies:['ally', 'all'], foe:['enemy', 'adjacent'], foes:['enemy', 'all']};
  function sknew1TokTrig(k, e){ const buff = SKNEW1_TOK_BUFF.has(k), w = String(e[k + 'Who'] || (buff ? 'ally' : 'foe'));
    const m = w === 'random' ? [buff ? 'ally' : 'enemy', 'random'] : (SKNEW1_WHO[w] || SKNEW1_WHO[buff ? 'ally' : 'foe']);
    const t = {on:'perTurn', do:k, who:m[0], amount:numN(e[k], 1), keyword:k}; if(m[1]) t.sub = m[1]; return t; }
  const SKNEW1_DART = {dart:'sleep', poisonDart:'poison', iceDart:'ice', fireDart:'fire', serratedDart:'serrated'}, SKNEW1_DART_KEYS = Object.keys(SKNEW1_DART);
  const SKNEW1_TRIG_KEYS = ['hardenHit', 'emboldenHit', 'enfeebleHit', 'temper', 'sharpen'].concat(SKNEW1_TOK_KEYS, SKNEW1_TOK_KEYS.map(k=> k + 'Who'), SKNEW1_DART_KEYS);
  function sknew1Dart(players, sideOf, pid, c, key, n, stats, events){
    const enemy = players[otherId(pid)], side = sideOf(pid), tSide = sideOf(otherId(pid)), el = SKNEW1_DART[key]; if(!enemy || !c || !(c.hp > 0) || !el || !(n > 0)) return;
    const opp = opposingCardOf(players, pid, c), near0 = (opp && opp.card && opp.card.hp > 0) ? opp.card : arrowTargetOf(players, pid, c); if(!near0) return;
    const near = shotRedirect(players, sideOf, pid, c, near0, events), pulled = lastShotPull; lastShotPull = null; const t0 = shieldCall(enemy, near) || near, target = {kind:'card', card:t0};
    if(recordEvents && events) events.push({type:'arrow', dart:el, key, side, defId:c.defId, uid:c.uid, targetSide:tSide, targetUid:t0.uid, targetDefId:t0.defId, amount:n, guardianRedirect: pulled === 'guardian' || undefined, taunted: pulled === 'taunt' || undefined});
    if(eng28DarkShotMiss(c, pid, target)){ if(recordEvents && events) events.push({type:'blindMiss', side, attDefId:c.defId, attUid:c.uid, targetKind:'card', targetUid:t0.uid, night:true, ranged:true, eng28:true}); return; }
    if(helmetDeflects(target, tSide, events)) return;
    let hit = null, hs = tSide; const rf = reflectShotOf(players, sideOf, pid, t0, events);
    if(rf){ if(rf.target.kind === 'card' && dodgeCheck(rf.target.card, rf.src.defId)){ hit = rf.target.card; hs = side; } }
    else if(!dodgeCheck(t0, c.defId)){ if(recordEvents && events) events.push({type:'evaded', reason:lastMissReason, side, attDefId:c.defId, attUid:c.uid, targetSide:tSide, targetDefId:t0.defId, targetUid:t0.uid, ranged:true}); }
    else hit = t0;
    if(!hit || !(hit.hp > 0)) return;
    const fx = (kind, amount, extra)=>{ if(recordEvents && events) events.push(Object.assign({type:'statusFx', kind, side, attDefId:c.defId, attUid:c.uid, targetSide:hs, targetDefId:hit.defId, targetUid:hit.uid, amount, dart:el}, extra || {})); };
    if(el === 'sleep') applyShotStatus('sleep', n, hit, c, side, hs, events);
    else if(el === 'poison') applyShotStatus('poison', n + venomBoost(pid), hit, c, side, hs, events, ensureStat(stats || {}, side, c.defId));
    else if(el === 'serrated'){ if(!isGhost(hit)){ hit.bleed = (hit.bleed || 0) + n; fx('bleed', n, {total: hit.bleed}); } }
    else if(el === 'ice'){ if(!(hit.frozen > 0) && resistFactor(hit.defId, 'cold') >= 1 && !relictOf(hit) && eng36Lands(hit, 'freeze')){ hit.frozen = n; fx('freeze', n); } }
    else if(el === 'fire'){ if(hit.water > 0){ hit.water = 0; fx('en20Dry', 1, {total: 0}); } else if(resistFactor(hit.defId, 'heat') >= 1 && eng36Lands(hit, 'burn')){ hit.burn = (hit.burn || 0) + n; fx('en20Ignite', n, {total: hit.burn}); } }
  }
  function sknew1Temper(players, sideOf, playerId, boardCard, t, events){
    const pl = players[playerId], n = numN(t.amount, 1), fld = t.do === 'temper' ? 'tempered' : 'sharp', mySide = sideOf(playerId), got = [];
    const give = c=>{ if(!c || c.gap || !(c.hp > 0) || c.cageOf || got.some(g=> g[0] === c)) return; const was = c[fld] || 0, up = Math.max(0, n - was);
      if(up > 0){ c[fld] = n; if(fld === 'sharp'){ c.atk += up; c.baseAtk = (c.baseAtk || 0) + up; } } got.push([c, up]); };
    if(t.who === 'self') give(boardCard);
    else if(t.sub === 'all') rowsUnitsOf(pl).forEach(c=>{ if(c && c !== boardCard && kinOk(boardCard, c)) give(c); });
    else if(t.sub === 'beside') adjacentOf(pl, boardCard).forEach(give);
    else { const tg = resolveGeneralTarget(players, playerId, boardCard, 'ally', t.sub || 'adjacent'); if(tg) give(tg.card); }
    if(recordEvents && events) got.forEach(g=> events.push({type:'statusFx', kind:t.do, side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:mySide, targetDefId:g[0].defId, targetUid:g[0].uid, amount:g[1], total:g[0][fld]}));
  }
  function sknew1Endure(players, sideOf, killCredit, events){
    [1,2].forEach(pid=> players[pid] && (RESERVE_ACTS ? rowsUnitsOf(players[pid]) : allBoardCards(players[pid])).forEach(c=>{
      if(!c || c.gap || !(c.hp <= 0) || c.enduranceUsed || c.nullified || c.cageOf || isStructureCard(c) || !effectsOf(c).endurance) return;
      c.enduranceUsed = true; c.hp = 1; c.fell = false;   c.maxHp = Math.max(1, c.maxHp || 0);   if(killCredit) delete killCredit[c.uid]; c.killedBy = null; c.killedByDef = null; c.killedByPid = null;
      if(recordEvents && events) events.push({type:'statusFx', kind:'endurance', side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId, hp:1}); })); }
  function sknew1Corrode(att, n, t, side, tSide, events){
    if(!t || !(t.hp > 0) || !(n > 0) || !eng36Lands(t, 'corrode')) return 0;
    const d0 = CARD_DEFS[t.defId], base = (d0 && d0.effects && Number(d0.effects.armor)) || 0, was = t.armorLoss || 0, a = Math.min(n, Math.max(0, base - was));
    if(a > 0) t.armorLoss = was + a; const b = Math.min(n - a, t.tempered || 0); if(b > 0) t.tempered -= b;
    if(a + b > 0 && recordEvents && events) events.push({type:'statusFx', kind:'armorShred', corrode:true, side, attDefId:att.defId, attUid:att.uid, targetSide:tSide, targetDefId:t.defId, targetUid:t.uid, amount:a + b, tempered: b || undefined  });
    if(t.equipment) eq2Wear(t, EQ2_DEF.corrodeWear, 'corrode'); return a + b; }
  function isGorgeDef(d){ return !!(d && d.effects && d.effects.gorge && !d.cardType && !d.field); }
  function noPlayDef(d){ return isTinyDef(d) || isGorgeDef(d); }
  function isFossilDef(d){ return !!(d && Array.isArray(d.tags) && d.tags.some(t=> /^fossil$/i.test(String(t)))); }
  function sknew2Wet(att, t, side, tSide, events){
    if(!att || !t || !(t.hp > 0) || t.kind === 'hq' || t.gap || t.cageOf || relictOf(t) || t.water > 0 || !eng36Lands(t, 'soak')) return false;
    const ev = (kind, amount, extra)=>{ if(recordEvents && events) events.push(Object.assign({type:'statusFx', kind, side, attDefId:att.defId, attUid:att.uid, targetSide:tSide, targetDefId:t.defId, targetUid:t.uid, amount, wetSkill:true}, extra || {})); };
    if(t.burn > 0){ t.burn = 0; ev('en20Douse', 1); } t.water = 1; ev('en20Soak', 1, {total: 1}); return true; }
  function sknew2Excavate(players, sideOf, pid, src, n, stats, events){
    const pl = players[pid], side = sideOf(pid); if(!pl || !src) return 0; let got = 0;
    const fx = (from, defId)=>{ if(recordEvents && events) events.push({type:'statusFx', kind:'excavate', side, attDefId:src.defId, attUid:src.uid, targetSide:side, targetDefId:src.defId, targetUid:src.uid, from, drewDefId:defId || undefined}); };
    for(let k = 0; k < n; k++){
      const fos = (pl.deck || []).map((id, i)=> ({id, i})).filter(x=> isFossilDef(CARD_DEFS[x.id]));
      if(fos.length){ const p = eng38Pick(fos); pl.deck.splice(p.i, 1); fx('deck', p.id);
        if(pl.hand.length >= MAX_HAND){ pl.graveyard.push({defId:p.id}); pl.lumber += 1; if(recordEvents && events) events.push({type:'overdraw', side, defId:p.id, lumber:1, excavate:'deck'}); got++; continue; }
        const hc = {uid:uidCounter++, defId:p.id}; pl.hand.push(hc); ensureStat(stats || {}, side, p.id).drawn++; got++;
        if(recordEvents && events) events.push({type:'draw', side, defId:p.id, uid:hc.uid, excavate:'deck'}); continue; }
      if(!(pl.graveyard || []).length || pl.hand.length >= MAX_HAND){ fx('none'); break; }
      const i = Math.floor(rnd() * pl.graveyard.length), g = pl.graveyard.splice(i, 1)[0]; fx('grave', g.defId);
      const hc = {uid:uidCounter++, defId:g.defId}; pl.hand.push(hc); ensureStat(stats || {}, side, g.defId).drawn++; got++;
      if(recordEvents && events) events.push({type:'draw', side, defId:g.defId, uid:hc.uid, excavate:'grave'}); }
    return got; }
  const sk1HasHook = (c, hook)=> !!(c && trigsOf(CARD_DEFS[c.defId]).some(t=> t.on === hook));
  let sk1OnHitNow = false;
  function sk1OnHit(players, sideOf, attPid, att, attDef, t, stats, events){
    if(att && effectsOf(att).skitter) eng23SkitterMark(att, attPid, sideOf, events);
    if(!t || !(t.hp > 0) || !att || !sk1HasHook(att, 'onHit')) return;
    const was = sk1OnHitNow; sk1OnHitNow = true;
    try{ runCustomTriggers(players, sideOf, attPid, att, CARD_DEFS[att.defId], 'onHit', stats, events, {subjectCard:t}); } finally{ sk1OnHitNow = was; }
  }
  function sk1PoisonPulse(att, t, n, side, tSide, stats, events){
    if(t) ghostBleedClamp(t);
    const has = ()=> t.hp > 0 && (((t.poison > 0 || t.gpoison > 0) && !isStructureCard(t)) || t.bleed > 0);
    if(!t || !has()) return 0; let total = 0;
    const note = (hp0, dmg)=>{ total += dmg; if(hp0 > 0 && t.hp <= 0 && att) noteKiller(t, att.uid, att.defId); if(att) ensureStat(stats, side, att.defId).dealt += dmg; ensureStat(stats, tSide, t.defId).taken += dmg; };
    for(let i = 0; i < n && has(); i++){
      if((t.poison > 0 || t.gpoison > 0) && !isStructureCard(t)){ const hp0 = t.hp, dmg = damageCardFlat(t, (t.poison|0) + GP_PER_STACK * (t.gpoison|0), 'poison'); note(hp0, dmg);
        sk1Ev(events, {type:'poisonTick', side:tSide, defId:t.defId, uid:t.uid, dmg, mods:dnModsFor(t.uid)  , decay:false, pulse:true, attUid: att ? att.uid : null, attDefId: att ? att.defId : null}); }
      if(t.hp > 0 && t.bleed > 0){ const hp0 = t.hp, dmg = damageCardFlat(t, eng36Dot(t, 'bleed', t.bleed)  , 'bleed'); note(hp0, dmg);
        sk1Ev(events, {type:'bleedTick', side:tSide, defId:t.defId, uid:t.uid, dmg, cause:'pulse', decay:false, mods:dnModsFor(t.uid), pulse:true, attUid: att ? att.uid : null, attDefId: att ? att.defId : null}); }
    }
    return total;
  }
  function sk1EnemyEnters(players, sideOf, foeId, a, x, moved, stats, events){
    if(!sk1HasHook(a, 'onEnemyEnter') || !(x.hp > 0)) return false;
    runCustomTriggers(players, sideOf, foeId, a, CARD_DEFS[a.defId], 'onEnemyEnter', stats, events, {subjectCard:x, moved: !!moved});
    return true;
  }
  function sk1SyncAuras(players, sideOf, events){
    if(!players) return;
    [1, 2].forEach(pid=>{ const pl = players[pid]; if(!pl || !pl.row) return;
      const front = allBoardCards(pl).filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf);
      let colOf; if(slotMode){ syncSlots(pl); colOf = c=> c.slot; } else { const order = physicalRowOrder(pl); colOf = c=> order.indexOf(c); }
      const units = front.map(c=> ({c, row:0, col:colOf(c)}));
      if(pl.reserve) pl.reserve.forEach((rw, r)=> Object.keys(rw).forEach(sl=>{ const c = rw[sl]; if(c && !c.gap && c.hp > 0 && !c.cageOf) units.push({c, row:r + 1, col:Number(sl)}); }));
      units.forEach(u=>{ const e = effectsOf(u.c); let a = 0, h = 0, form = 0, iso = null;
        if(e.formation){ const n = sk1N(u.c, 'formation');
          form = Math.min(Math.max(0, Number(SK1_DEF.formationMax) || 0), units.filter(o=> o !== u && ((o.row === u.row && Math.abs(o.col - u.col) === 1) || (RESERVE_ACTS && o.col === u.col && Math.abs(o.row - u.row) === 1))).length);
          a += n * form; h += n * form; }
        if(e.isolation){ const tbl = Array.isArray(e.isolation) ? e.isolation : SK1_DEF.isolationTable, rng = Math.max(0, Number(SK1_DEF.isolationRange) || 0);
          const k = units.filter(o=> o !== u && Math.abs(o.col - u.col) <= rng).length; iso = Math.max(0, Number(tbl[Math.min(k, tbl.length - 1)]) || 0); a -= iso; h -= iso; }
        const pa = u.c.sk1Atk || 0, ph = u.c.sk1Hp || 0; if(a === pa && h === ph) return;
        u.c.sk1Atk = a;
        if(h !== ph){ const d = h - ph; u.c.maxHp = Math.max(1, (u.c.maxHp || u.c.hp) + d); u.c.hp = en20HpAfter(u.c.hp, u.c.maxHp, ph, h);   u.c.sk1Hp = h; }
        sk1Ev(events, {type:'statusFx', kind:'sk1Aura', side:sideOf(pid), attUid:u.c.uid, attDefId:u.c.defId, targetSide:sideOf(pid), targetUid:u.c.uid, targetDefId:u.c.defId, atk:a, hp:h, dAtk:a - pa, dHp:h - ph, formation:form || undefined, isolation:iso, maxHpNow:u.c.maxHp, hpNow:u.c.hp}); }); });
  }
  function sk1SiegeN(def){ const e = (def && def.effects) || {}; const s = e.siege ? numN(e.siege, SK1_DEF.siege) : 0, d = e.demolisher ? numN(e.demolisher, SK1_DEF.siege) : 0; return Math.max(s, d); }
  function sk1KillCreature(players, sideOf, dead, stats, events){
    if(!dead || dead.killedBy == null || dead.cageOf || dead.defId === SHIELD_TOKEN || isStructureCard(dead)) return;
    for(const pid of [1, 2]){ const pl = players[pid]; if(!pl) continue; const k = rowsUnitsOf(pl).find(x=> x && x.uid === dead.killedBy); if(!k) continue;
      if(!(k.hp > 0) || rowsUnitsOf(pl).includes(dead) || !sk1HasHook(k, 'onKillCreature')) return;
      runCustomTriggers(players, sideOf, pid, k, CARD_DEFS[k.defId], 'onKillCreature', stats || {}, events, {subjectCard:dead}); return; }
  }
  function sk1NotePunish(card, attUid){ if(!SK1_PUNISH_ON || attUid == null || !card || !effectsOf(card).punish) return; (card._punishBy || (card._punishBy = new Set())).add(attUid); }
  function sk1PunishTick(players, sideOf, stats, events){
    if(!SK1_PUNISH_ON || !players) return; let hurt = false;
    [1, 2].forEach(pid=> rowsUnitsOf(players[pid]).forEach(c=>{ if(!c || !c._punishBy) return; const by = c._punishBy; c._punishBy = null;
      if(!(c.hp > 0) || !effectsOf(c).punish) return; const n = sk1N(c, 'punish'); if(!(n > 0)) return;
      rowsUnitsOf(players[otherId(pid)]).forEach(x=>{ if(!x || !(x.hp > 0) || !by.has(x.uid)) return;
        const dmg = damageCardFlat(x, n, 'physical', c.defId, c.uid); hurt = true;
        ensureStat(stats, sideOf(pid), c.defId).dealt += dmg; ensureStat(stats, sideOf(otherId(pid)), x.defId).taken += dmg;
        sk1Ev(events, {type:'statusFx', kind:'punish', side:sideOf(pid), attDefId:c.defId, attUid:c.uid, targetSide:sideOf(otherId(pid)), targetDefId:x.defId, targetUid:x.uid, amount:n, dmg}); }); }));
    if(hurt) removeDeadCards(players, sideOf, {}, stats, events);
  }
  const SK1_CLEANSE = ['bleed', 'scar', 'corrode', 'brittle', 'exposed', 'exploit', 'vulnerable', 'feeble'  , 'shocked', 'staggered', 'armorLoss', 'burn', 'permafrost'  ];
  function sk1CleanseUnit(c, n){
    if(!c) return 0; let left = n == null ? Infinity : n, removed = 0;
    for(const k of SK1_CLEANSE){ if(left <= 0) break; if(!(c[k] > 0)) continue; const d = Math.min(left, c[k]); c[k] -= d; left -= d; removed += d; }
    if(left > 0 && c.daunts && c.daunts.length){ const d = Math.min(left, c.daunts.length); c.daunts.splice(0, d); left -= d; removed += d; }
    if(left > 0 && c.dauntN > 0){ const d = Math.min(left, c.dauntN); c.dauntN -= d; left -= d; removed += d; }
    return removed;
  }
  const S17_DEF = {vanguard:1, web:1, carrion:1  , hoard:2, venomMaster:1, fletcher:1, herbalist:1, shatter:2};
  const s17N = (src, k)=> numN((src && src.effects ? src.effects : effectsOf(src))[k], S17_DEF[k]);
  let shotBounced = false;
  function reflectRoll(t){ const v = t && t.hp > 0 && !t.cageOf ? effectsOf(t).reflect : null; if(!v) return false;
    const pct = v === true ? 100 : Math.max(0, Number(v) || 0); return pct >= 100 || (pct > 0 && rnd() < pct / 100); }
  function reflectShotOf(players, sideOf, shooterPid, t, events){
    if(!t || !(t.hp > 0) || t.cageOf || !players || !players[shooterPid]) return null;
    if(!reflectRoll(t)) return null;
    const foes = liveFoesOf(players[shooterPid]).filter(c=> !isInvisible(c));
    const nt = foes.length ? (foes.length === 1 ? foes[0] : foes[Math.floor(rnd()*foes.length)]) : null;
    const refPid = otherId(shooterPid); shotBounced = true;
    if(recordEvents && events) events.push({type:'reflectShot', side:sideOf(refPid), uid:t.uid, defId:t.defId, targetSide:sideOf(shooterPid), targetUid: nt ? nt.uid : null, targetDefId: nt ? nt.defId : null, castle: !nt});
    return {pid:refPid, src:t, target: nt ? {kind:'card', card: shieldCall(players[shooterPid], nt) || nt} : {kind:'hq'}};
  }
  function webUnit(att, t, rounds, side, tSide, events){
    if(!t || !(t.hp > 0) || !(rounds > 0) || isStructureCard(t)) return;
    if(!eng36Lands(t, 'web')) return;
    t.webbed = Math.max(t.webbed||0, rounds); t._webbedJustSet = true;
    if(recordEvents && events) events.push({type:'statusFx', kind:'webbed', side, attDefId:att.defId, attUid:att.uid, targetSide:tSide, targetDefId:t.defId, targetUid:t.uid, amount:rounds});
  }
  function stuckFast(c, side, how, events){ return !!(c && (c.pinned || c.webbed > 0 || c.pinDown > 0   || lassoHeld(c) || lassoHolding(c)   || anchorHeld(c, side, how, events)  )); }
  function bloodlustLeap(players, sideOf, pid, c, stats, events){
    if(!slotMode || !c || !(c.hp > 0) || c.cageOf || stuckFast(c) || !effectsOf(c).bloodlust) return false;
    const me = players[pid], foe = players[otherId(pid)]; if(!me || !foe) return false;
    syncSlots(me); syncSlots(foe);
    const myRow = reserveRowOf(me, c);
    if(myRow){ if(rowTargetAt(foe, c.slot)) return false; const rw = me.reserve[myRow - 1];
      const prey = rowsUnitsOf(foe).filter(x=> x && !x.gap && x.hp > 0 && !x.cageOf && !isStructureCard(x) && !isInvisible(x) && Number.isInteger(x.slot) && !(rw[x.slot] && rw[x.slot] !== c));
      if(!prey.length) return false;
      const s0 = c.slot, best = Math.min(...prey.map(x=> Math.abs(x.slot - s0))), near = prey.filter(x=> Math.abs(x.slot - s0) === best);
      const t = near.length > 1 ? near[Math.floor(rnd()*near.length)] : near[0];
      delete rw[s0]; c.slot = t.slot; rw[c.slot] = c;
      if(recordEvents && events) events.push({type:'bloodlustLeap', side:sideOf(pid), uid:c.uid, defId:c.defId, from:s0, to:c.slot, row:myRow, targetSide:sideOf(otherId(pid)), targetUid:t.uid, targetDefId:t.defId});
      runCustomTriggers(players, sideOf, pid, c, CARD_DEFS[c.defId], 'onMove', stats || {}, events, {movedCard: c});
      return true; }
    if(frontCardAt(foe, c.slot)) return false;
    const mine = new Set(allBoardCards(me).filter(x=> x && !x.gap && x.hp > 0 && x !== c).flatMap(unitSlots));
    const prey = allBoardCards(foe).filter(x=> x && !x.gap && x.hp > 0 && !x.cageOf && !isStructureCard(x) && !isInvisible(x) && Number.isInteger(x.slot) && !mine.has(x.slot));
    if(!prey.length) return false;
    const s0 = c.slot, best = Math.min(...prey.map(x=> Math.abs(x.slot - s0))), near = prey.filter(x=> Math.abs(x.slot - s0) === best);
    const t = near.length > 1 ? near[Math.floor(rnd()*near.length)] : near[0];
    c.slot = t.slot; relayoutRow(me); syncSlots(me);
    if(recordEvents && events) events.push({type:'bloodlustLeap', side:sideOf(pid), uid:c.uid, defId:c.defId, from:s0, to:c.slot, targetSide:sideOf(otherId(pid)), targetUid:t.uid, targetDefId:t.defId});
    runCustomTriggers(players, sideOf, pid, c, CARD_DEFS[c.defId], 'onMove', stats || {}, events, {movedCard: c});
    return true;
  }
  function bloodlustHalves(att, target){ return !!(att && effectsOf(att).bloodlust && (!target || isStructureCard(target))); }
  function carrionAct(e){ const a = e && e.carrion && e.carrionDo; return a && typeof a === 'object' && a.do ? a : null; }
  function carrionFeed(players, sideOf, dead, events){
    for(const pid of [1,2]){ const pl = players[pid]; if(!pl) continue;
      for(const c of upkeepUnitsOf(pl)){ if(!c || c.gap || c === dead || !(c.hp > 0) || c.cageOf || !effectsOf(c).carrion || carrionAct(effectsOf(c))) continue;
        const healed = applyHeal(c, s17N(c, 'carrion'), sideOf(pid), events);
        if(healed > 0 && recordEvents && events) events.push({type:'statusFx', kind:'carrion', side:sideOf(pid), attDefId:c.defId, attUid:c.uid, targetSide:sideOf(pid), targetDefId:c.defId, targetUid:c.uid, amount:healed, fromUid:dead.uid}); } }
    sk2ScavengeFeed(players, sideOf, dead, events);
  }
  function pidOfLive(c){ if(!curPlayers || !c) return 0; for(const pid of [1,2]){ const pl = curPlayers[pid]; if(pl && rowsUnitsOf(pl).includes(c)) return pid; } return 0; }
  function auraN(pl, k){ if(!pl) return 0; let n = 0; upkeepUnitsOf(pl).forEach(  c=>{ if(c && !c.gap && c.hp > 0 && !c.cageOf && effectsOf(c)[k]) n += s17N(c, k); }); return n; }
  const HOARD_PER = {lumber: 3, stone: 2, metal: 1};
  function hoardN(e){ const v = e && e.hoard; if(!v) return 0; return v === true ? 1 : Math.max(0, Number(v) || 0); }
  function hoardResOf(e){ const r = e && e.hoardRes; return (r === 'stone' || r === 'metal') ? r : 'lumber'; }
  function hoardStatsOf(e, pl){ const n = hoardN(e); if(!(n > 0) || !pl) return 0; const r = hoardResOf(e); return Math.floor(n * Math.floor(Math.max(0, pl[r] || 0) / HOARD_PER[r]) + 1e-9); }
  function hoardBonus(card){ return 0; }
  function venomBoost(pid){ return curPlayers ? auraN(curPlayers[pid], 'venomMaster') : 0; }
  const ATTUNE_ELS = ['heat', 'cold', 'acid', 'water', 'shock'];
  function attuneElOf(e){ return ATTUNE_ELS.includes(e && e.attunementEl) ? e.attunementEl : 'heat'; }
  function attuneBonus(attCard, dmgType){ let n = (attCard && attCard.curse) || 0;   if(!attCard || !curPlayers || !ATTUNE_ELS.includes(dmgType)) return n; const pl = curPlayers[ownerPidOfCard(attCard)]; if(!pl) return n;
    upkeepUnitsOf(pl).forEach(c=>{ const e = c && !c.gap && c.hp > 0 && !c.cageOf ? effectsOf(c) : null; if(e && e.attunement && attuneElOf(e) === dmgType) n += numN(e.attunement, 1); }); return n; }
  function shatterBonus(attDef, target){ const e = (attDef && attDef.effects) || {}; return (e.shatter && target && (target.frozen > 0 || sk3ShatterMore(target))) ? numN(e.shatter, S17_DEF.shatter) : 0; }
  const GI_HUNTER_VS = ['weak', 'poison', 'bleed', 'wet', 'exposed', 'weaker', 'wounded', 'frozen'];
  function hunterVsOf(e){ const v = e && e.hunterVs; return GI_HUNTER_VS.includes(v) ? v : 'weak'; }
  function hunterMarked(t, vs){ if(!t || t.kind === 'hq') return false; if(vs === 'weaker') return false; if(vs === 'wounded') return sk3ExecLow(t); if(vs === 'frozen') return t.frozen > 0 || sk3ShatterMore(t);
    return vs === 'weak' ? sk3Weak(t) : vs === 'bleed' ? t.bleed > 0 : vs === 'wet' ? wetCountOf(t) > 0 : vs === 'exposed' ? t.exposed > 0 : (t.poison > 0 || t.gpoison > 0); }
  function crackShield(attDef, t, dmgType){
    const n = numN(attDef && attDef.effects && attDef.effects.crack, 1); if(!(n > 0) || !t || t.kind === 'hq' || !(t.shield > 0) || EXPOSE_TICKS.has(dmgType)) return 0;
    const s = Math.min(t.shield, n); t.shield -= s;
    if(recordEvents && shieldEvents) shieldEvents.push({type:'shieldSoak', uid:t.uid, defId:t.defId, soaked:s, left:t.shield, crack:true, attDefId:attDef.id});
    return s; }
  function giHitBonus(attDef, t, dmgType){
    const e = (attDef && attDef.effects) || {}; if(!t || t.kind === 'hq' || !(t.hp > 0) || EXPOSE_TICKS.has(dmgType)) return 0; let b = 0;
    if(e.hunter && hunterMarked(t, hunterVsOf(e))) b += numN(e.hunter, 1);
    if(e.dogfighter && flyLevelOf(effectsOf(t)) >= 1) b += numN(e.dogfighter, 1);
    if(e.executioner && sk3ExecLow(t)) b += numN(e.executioner, 1);
    return b; }
  const DETONATE_DEF = 1;
  function detonateWorth(p, n){ let s = 0; p = Math.max(0, p | 0); for(let i = 0; i < Math.max(1, Math.round(n)) && p > 0; i++, p--) s += p; return s; }
  function detonateBonus(attDef, t, dmgType){
    const e = (attDef && attDef.effects) || {}; if(!e.detonate || !t || !(t.poison > 0) || !(t.hp > 0) || EXPOSE_TICKS.has(dmgType) || isStructureCard(t)) return 0;
    const n = Math.max(1, Math.round(numN(e.detonate, DETONATE_DEF))), ticks = [];
    for(let i = 0; i < n && t.poison > 0 && t.hp > 0; i++){ const dmg = damageCardFlat(t, eng36Dot(t, 'venom', t.poison)  , 'poison'); ticks.push(dmg); t.poison -= 1; }
    if(recordEvents && shieldEvents){ const pid = ownerPidOfCard(t), sd = shieldSideOf ? shieldSideOf(pid) : (pid===1 ? 'A' : 'B'), od = shieldSideOf ? shieldSideOf(otherId(pid)) : (pid===1 ? 'B' : 'A');
      shieldEvents.push({type:'statusFx', kind:'detonate', side:od, attDefId:attDef.id, targetSide:sd, targetUid:t.uid, targetDefId:t.defId, amount:ticks.reduce((a, b)=> a + b, 0), ticks, left:t.poison}); }
    return 0; }
  function brittleUnit(att, t, rounds, side, tSide, events){
    if(!t || !(t.hp > 0) || !(rounds > 0) || isStructureCard(t)) return;
    if(!eng36Lands(t, 'brittle')) return;
    t.brittle = Math.max(t.brittle||0, rounds); t._brittleJustSet = true;
    if(recordEvents && events) events.push({type:'statusFx', kind:'brittle', side, attDefId:att.defId, attUid:att.uid, targetSide:tSide, targetDefId:t.defId, targetUid:t.uid, amount:t.brittle});
  }
  function prayerWardOf(c){ const e = effectsOf(c); return e.prayerWard && prayerTokensOf(c) > 0 ? numN(e.prayerWard, 1) : 0; }
  function proliferateTick(players, sideOf, events){
    [1,2].forEach(pid=>{ const me = players[pid], foe = players[otherId(pid)]; if(!me || !foe) return;
      liveRowsOf(me).filter(c=> !c.cageOf && effectsOf(c).proliferate).forEach(src=>{
        let pool = liveUnits(foe).filter(c=> c.poison > 0), n = numN(effectsOf(src).proliferate, 1);
        while(n-- > 0 && pool.length){ const carrier = pool.splice(Math.floor(rnd()*pool.length), 1)[0];
          const nb = adjacentOf(foe, carrier).filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf && !poisonProof(c));
          if(!nb.length) continue; const t = nb.length > 1 ? nb[Math.floor(rnd()*nb.length)] : nb[0]; addPoison(t, 1);
          if(recordEvents && events) events.push({type:'statusFx', kind:'proliferate', side:sideOf(pid), attDefId:src.defId, attUid:src.uid, fromUid:carrier.uid, fromDefId:carrier.defId, targetSide:sideOf(otherId(pid)), targetDefId:t.defId, targetUid:t.uid, amount:1, total:t.poison}); } }); });
  }
  const MIASMA_KEYS = ['poison', 'bleed', 'burn', 'decay', 'corrode', 'frozen', 'exploit', 'brittle'  , 'feeble'];
  function miasmaTick(players, sideOf, events){
    [1,2].forEach(pid=>{ const me = players[pid], foe = players[otherId(pid)]; if(!me || !foe) return;
      liveRowsOf(me).filter(c=> !c.cageOf && effectsOf(c).miasma).forEach(src=>{ const n = numN(effectsOf(src).miasma, 1);
        liveUnits(foe).forEach(t=>{ const keys = MIASMA_KEYS.filter(k=> (Number(t[k]) || 0) > 0); if(!keys.length) return; const totals = {};
          keys.forEach(k=>{ t[k] = (k === 'brittle' || k === 'feeble') ? Math.min(TOKEN_CAP, t[k] + n) : t[k] + n; totals[k] = t[k]; });
          if(recordEvents && events) events.push({type:'statusFx', kind:'miasma', side:sideOf(pid), attDefId:src.defId, attUid:src.uid, targetSide:sideOf(otherId(pid)), targetDefId:t.defId, targetUid:t.uid, amount:n, totals}); }); }); });
  }
  let fieldBreakUntil = -1;
  function fieldPaused(){ return fieldBreakUntil >= 0 && turnNo <= fieldBreakUntil; }
  function fieldBreak(sideOf, pid, card, n, events){ fieldBreakUntil = Math.max(fieldBreakUntil, turnNo + n);
    if(recordEvents && events) events.push({type:'fieldBreak', side:sideOf(pid), defId:card.defId, uid:card.uid, rounds:n, until:fieldBreakUntil}); }
  function fieldHazardRules(){ return ['swampFever', 'tideSpout', 'leylines2', 'leylines3', 'sulphurFumes', 'ashRain', 'arrowSlits', 'landslide', 'crushingDepths', 'hail', 'glassStorm', 'lavaSpout', 'consternation', 'awash', 'mirage', 'haunted', 'sporeCloud', 'thunderstorm', 'tangledRoots', 'graspingBriars'  , 'wildfire'  , 'quicksand'  , 'stalactites', 'timberfall', 'mudFlats', 'desertChill'  , 'funkySpores', 'icefall'  ].filter(k=> rules[k]).concat(volcanoOn() || rules.eruption ? ['volcano'] : []); }
  const giTrigMemo = new WeakMap();
  function trigsOf(def){
    const e = def && def.effects; if(!e) return []; const base = Array.isArray(e.triggers) ? e.triggers : [];
    const s3 = sk3Sig(e);
    if(!e.kinRally && !e.packHowl && !e.milling && !e.quarry && !e.smelter && !e.refining && !e.masonry && !e.disarm && !e.pickpocket   && !e.armourer   && !e.weaponsmith   && !s3) return en8Trigs(e, bxTrigs(e, sk1Trigs(e, base)), def);
    const m = giTrigMemo.get(e); if(m && m.base === base && m.kr === e.kinRally && m.ph === e.packHowl && m.ml === e.milling && m.qu === e.quarry && m.sm === econSig(e) && m.dz === (e.disarm || e.pickpocket) && m.ar === e.armourer && m.ws === e.weaponsmith && m.s3 === s3) return en8Trigs(e, bxTrigs(e, sk1Trigs(e, m.list)), def);
    const list = base.slice(); if(s3) sk3Trigs(e, list);
    if(e.kinRally){ const n = numN(e.kinRally, 1); list.push({on:'onAllyPlayed', do:'buff', who:'ally', sub:'subject', amount:n, amount2:n, filterKin:true, keyword:'kinRally'}); }
    if(e.armourer) list.push({on:'perTurn', do:'buff', who:'ally', sub:'random', amount2:numN(e.armourer, 1), keyword:'armourer'});
    if(e.weaponsmith) list.push({on:'perTurn', do:'buff', who:'ally', sub:'random', amount:numN(e.weaponsmith, 1), keyword:'weaponsmith'});
    if(e.packHowl) list.push({on:'onAllyPlayed', do:'bleed', who:'enemy', sub:'subjectFacing', amount:numN(e.packHowl, 1), filterArchetype:'Wolf', keyword:'packHowl'});
    if(e.milling) list.push({on:'perTurn', do:'gain', resource:'lumber', amount:numN(e.milling, SK2.millingN), keyword:'milling'});
    sk2EconomyTrigs(e, list);
    giTrigMemo.set(e, {base, kr:e.kinRally, ph:e.packHowl, ml:e.milling, qu:e.quarry, sm:econSig(e), dz:(e.disarm || e.pickpocket), ar:e.armourer, ws:e.weaponsmith, s3, list}); return en8Trigs(e, bxTrigs(e, sk1Trigs(e, list)), def);
  }
  const EN8_DEF = {stonecutterN:1, stonecutterEvery:2, prospectorN:1, fellingN:1, pearlBedN:1, pearlN:1  , salvageN:1, salvageMult:2, scavengeN:1, coppiceN:1, driftwoodN:1, windfallLumber:1};
  let en8TrigMemo = null;
  function en8Trigs(e, list, def){
    if(!e || !(e.stonecutter || e.prospector || e.felling || e.midas || e.pearlBed || e.pearl || e.stockpile || e.revive || e.excavate || e.unearth   || e.delivery || e.tribeDelivery)) return list;
    const waits = !!(def && Number(def.wait) > 0);
    if(!en8TrigMemo) en8TrigMemo = new WeakMap(); const key = [e.stonecutter, e.prospector, e.felling, e.pearlBed, e.pearl, e.stockpile, e.revive, e.excavate, e.unearth, waits, e.delivery, e.deliveryRes, e.midas, e.tribeDelivery, e.tribeDeliveryRes].join('|'), m = en8TrigMemo.get(e);
    if(m && m.src === list && m.key === key) return m.out;
    const out = list.slice(), N = (k, d)=> numN(e[k], d);
    if(e.stonecutter) out.push({on:'perTurn', do:'gain', resource:'stone', amount:N('stonecutter', EN8_DEF.stonecutterN), every:EN8_DEF.stonecutterEvery, keyword:'stonecutter'});
    if(e.prospector) out.push({on:'onKill', do:'gain', resource:'metal', amount:N('prospector', EN8_DEF.prospectorN), keyword:'prospector'});
    if(e.felling || e.midas) out.push({on:'onKill', do:'gain', resource:'lumber', amount: e.felling ? N('felling', EN8_DEF.fellingN) : N('midas', EN8_DEF.fellingN), keyword:'felling'});
    if(e.tribeDelivery){ const tr = typeof e.tribeDelivery === 'string' && e.tribeDelivery.trim() ? e.tribeDelivery.trim() : 'Bee';
      out.push({on:'onAllyPlayed', do:'gain', resource:deliveryResOf({deliveryRes: e.tribeDeliveryRes}), amount:1, filterArchetype:tr, keyword:'tribeDelivery'}); }
    if(e.pearl) out.push({on: waits ? 'onReady' : 'onSpawn', do:'gain', resource:'pearl', amount:N('pearl', EN8_DEF.pearlN), keyword:'pearl'});
    if(e.pearlBed) out.push({on:'perTurn', do:'gain', resource:'pearl', amount:N('pearlBed', EN8_DEF.pearlBedN), keyword:'pearlBed'});
    if(e.revive) out.push({on:'onSpawn', do:'revive', count:N('revive', 1), keyword:'revive'});
    if(e.excavate) out.push({on:'onSpawn', do:'excavate', count:N('excavate', 1), keyword:'excavate'});
    if(e.unearth) out.push({on:'onSpawn', do:'revive', count:N('unearth', 1), fossil:true, keyword:'unearth'});
    if(e.stockpile) out.push({on:'onReady', do:'gain', resource:'lumber', amount:N('stockpile', 1), keyword:'stockpile'});
    if(e.delivery) out.push({on:'onReady', do:'gain', resource:deliveryResOf(e), amount:N('delivery', 1), keyword:'delivery'});
    en8TrigMemo.set(e, {src:list, key, out}); return out;
  }
  const DELIVERY_RES = ['lumber', 'stone', 'metal', 'uranium', 'pearl', 'grace', 'gold', 'berry'  ];
  function deliveryResOf(e){ const r = e && typeof e.deliveryRes === 'string' ? e.deliveryRes.toLowerCase().replace(/s$/, '') : 'lumber'; return DELIVERY_RES.includes(r) ? r : 'lumber'; }
  const ECON_EVERY = [['forestry', 'lumber'], ['quarrying', 'stone'], ['mining', 'metal'], ['prospecting', 'gold']];
  function deliveryEveryTick(pl, c, def, stats, sideOf, events){
    const e = def && def.effects; if(!e) return;
    if(e.deliveryEvery) econGain(pl, c, deliveryResOf(e), numN(e.deliveryEvery, 1), 'delivery', stats, sideOf, events);
    ECON_EVERY.forEach(([k, res])=>{ if(e[k]) econGain(pl, c, res, numN(e[k], 1), k, stats, sideOf, events); });
  }
  function econGain(pl, c, res, n, cause, stats, sideOf, events){
    if(!(n > 0)) return; const side = sideOf(pl.id);
    if(res === 'gold'){ const g = addGold(pl, n); if(g && recordEvents && events) events.push({type:'gold', side, defId:c.defId, uid:c.uid, amount:g, why:cause}); return; }
    if(res === 'lumber'){ addLumber(pl, n); ensureStat(stats, side, c.defId).lumberGenerated += n; if(recordEvents && events) events.push({type:'lumber', side, defId:c.defId, uid:c.uid, amount:n, cause}); return; }
    if(res === 'stone' || res === 'metal'){ const got = addOre(pl, res, n); if(recordEvents && events) events.push({type:res, side, defId:c.defId, uid:c.uid, amount: res === 'metal' ? got : n, bonus:(got - n) || undefined, cause}); return; }
    if(res === 'uranium'){ pl.uranium = (pl.uranium||0) + n; if(recordEvents && events) events.push({type:'uranium', side, defId:c.defId, uid:c.uid, amount:n, cause}); return; }
    if(res === 'pearl'){ pl.pearls = (pl.pearls||0) + n; if(recordEvents && events) events.push({type:'pearl', side, defId:c.defId, uid:c.uid, amount:n, cause}); return; }
    if(res === 'grace'){ pl.grace = (pl.grace||0) + n; ensureStat(stats, side, c.defId).graceGenerated += n; if(recordEvents && events) events.push({type:'grace', side, defId:c.defId, uid:c.uid, amount:n, cause}); }
  }
  const BARTER_GOLD = {lumber: 1, stone: 2, metal: 4};
  function hasBarter(pl){ return !!pl && rowsUnitsOf(pl).some(c=> c && !c.gap && c.hp > 0 && !c.cageOf && effectsOf(c).barter); }
  function payGap(pl, l, s, m){
    const sl = Math.max(0, l - (pl.lumber||0)), ss = Math.max(0, s - (pl.stone||0)), sm = Math.max(0, m - (pl.metal||0));
    let p = Math.max(0, pl.pearls||0); const ps = Math.min(p, ss); p -= ps; const pL = Math.min(p, sl);
    return {pearls: ps + pL, lumber: sl - pL, stone: ss - ps, metal: sm};
  }
  const barterGold = g=> g.lumber * BARTER_GOLD.lumber + g.stone * BARTER_GOLD.stone + g.metal * BARTER_GOLD.metal;
  function canAfford(pl, l, s, m){ const g = payGap(pl, l, s, m); return !(g.lumber + g.stone + g.metal) || (hasBarter(pl) && barterGold(g) <= (pl.gold||0)); }
  function pearlSettle(pl){
    if(!pl) return; const oL = Math.max(0, -(pl.lumber||0)), oS = Math.max(0, -(pl.stone||0)), oM = Math.max(0, -(pl.metal||0)); if(!(oL + oS + oM > 0)) return;
    let p = Math.max(0, pl.pearls||0); const ps = Math.min(p, oS); p -= ps; const pL = Math.min(p, oL); p -= pL;
    pl.pearls = p; if(ps + pL) pl.pearlsSpent = (pl.pearlsSpent||0) + ps + pL;
    const gold = barterGold({lumber: oL - pL, stone: oS - ps, metal: oM});
    if(gold > 0 && hasBarter(pl)){ pl.gold = Math.max(0, (pl.gold||0) - gold); pl.goldSpent = (pl.goldSpent||0) + gold; }
    if((pl.lumber||0) < 0) pl.lumber = 0; if((pl.stone||0) < 0) pl.stone = 0; if((pl.metal||0) < 0) pl.metal = 0;
  }
  function pearlGap(pl, defId, lumberCost){ const od = CARD_DEFS[defId] || {}; return Math.max(0, lumberCost - (pl.lumber||0)) + Math.max(0, (od.stoneCost||0) - (pl.stone||0)); }
  Object.assign(EQ_API, {payGap, canAfford, hasBarter, BARTER_GOLD});
  function en8DeathFeed(players, sideOf, dead, pid, events){
    const pl = players && players[pid]; if(!dead || !pl || dead.cageOf) return; const struct = isStructureCard(dead);
    rowsUnitsOf(pl).forEach(c=>{ if(!c || c === dead || c.gap || !(c.hp > 0) || c.cageOf) return; const e = effectsOf(c);
      if(e.scavenge){ const got = addLumber(pl, numN(e.scavenge, EN8_DEF.scavengeN)); if(got > 0 && recordEvents && events) events.push({type:'lumber', side:sideOf(pid), defId:c.defId, uid:c.uid, amount:got, cause:'scavenge'}); }
      if(e.salvage && struct){ const got = addLumber(pl, numN(e.salvage, EN8_DEF.salvageN) * EN8_DEF.salvageMult); if(got > 0 && recordEvents && events) events.push({type:'lumber', side:sideOf(pid), defId:c.defId, uid:c.uid, amount:got, cause:'salvage'}); } });
  }
  function en8RoundStart(players, sideOf, round, events){
    if(!(round > 1)) return;
    const ebbBeach = !!rules.beachMap && getTide() === 'ebb';
    [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl) return;
      rowsUnitsOf(pl).forEach(c=>{ if(!c || c.gap || !(c.hp > 0) || c.cageOf) return; const e = effectsOf(c);
        if(e.coppice){ if(c._coppiceArmed && c._dmgTurn !== turnNo - 1){ const got = addLumber(pl, numN(e.coppice, EN8_DEF.coppiceN)); if(got > 0 && recordEvents && events) events.push({type:'lumber', side:sideOf(pid), defId:c.defId, uid:c.uid, amount:got, cause:'coppice'}); }
          c._coppiceArmed = true; }
        if(e.driftwood && ebbBeach){ const got = addLumber(pl, numN(e.driftwood, EN8_DEF.driftwoodN)); if(got > 0 && recordEvents && events) events.push({type:'lumber', side:sideOf(pid), defId:c.defId, uid:c.uid, amount:got, cause:'driftwood'}); } }); });
    if(rules.windfall && en8StormLast){ [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl) return; const got = addLumber(pl, EN8_DEF.windfallLumber);
      if(got > 0 && recordEvents && events) events.push({type:'lumber', side:sideOf(pid), defId:null, amount:got, cause:'windfall', field:true}); }); }
    en8StormLast = en6Storm();
  }
  let en8StormLast = false;
  const SK3_DEF = Object.assign({harbingerCap:3, executionerPct:25, cullAtk:2, cullHp:4, shatterArmor:3, shatterStoneMult:2, ampCap:2,
    stenchPer:1, stenchCap:3, stenchTideWash:1, illusionHp:1, illusionDodge:0.667, graveCallCap:10, smokeRounds:2, magnetRounds:2,
    banner:1, herald:2, shieldwall:1, broodkeeper:1, corpsefeeder:1, harbinger:1, warcry:1, amplifier:1, stench:1, silence:2, stymie:2, exhaust:2, petrify:1},
    (rules && rules.sk3) || {});
  const SK3_AMP_KEYS = (rules && rules.sk3 && Array.isArray(rules.sk3.ampKeys)) ? rules.sk3.ampKeys : ['poison', 'bleed', 'thorns', 'armor', 'regen', 'rebuild', 'shatter',
    'executioner', 'hunter', 'venomous', 'toxin', 'arrow', 'fireArrow', 'iceArrow', 'fireBolt', 'iceBolt', 'acidBolt', 'poisonBolt', 'shockBolt', 'waterBolt'  , 'snipe', 'healing',
    'nursing', 'cure', 'kingSlayer', 'demolisher', 'predator', 'brittle', 'web', 'prayerWard', 'shieldwall', 'banner', 'herald', 'harbinger', 'corpsefeeder', 'stench',
    'proliferate', 'carrion', 'venomMaster', 'fletcher', 'herbalist', 'spiteful', 'retribution'];
  const SK3_ACTIONS = ['duplicate', 'devourGrave', 'stench', 'silence', 'stymie', 'exhaust', 'petrify', 'vulnerable', 'barrage', 'smokeScreen', 'magnet', 'graveCall'];
  const SK3_KW = ['spawner', 'harbinger', 'corpsefeeder', 'warcry', 'stench', 'silence', 'stymie', 'exhaust', 'petrify', 'prepare'  , 'carrionDo'  ];
  const sk3N = (e, k)=> numN(e && e[k], SK3_DEF[k]);
  function sk3Sig(e){ let s = ''; for(const k of SK3_KW) if(e[k]) s += k + ':' + JSON.stringify(e[k]) + ';'; return s; }
  function sk3Trigs(e, list){
    if(e.spawner){ const sp = typeof e.spawner === 'string' ? {defId: e.spawner} : e.spawner; if(sp && sp.defId) list.push({on:'perTurn', do:'spawnCard', defId: sp.defId, count: Math.max(1, Number(sp.count)||1), near:true, keyword:'spawner'}); }
    if(e.harbinger){ const n = sk3N(e, 'harbinger'); list.push({on:'onAnyDeath', do:'buff', who:'self', amount:n, amount2:n, capPerRound: SK3_DEF.harbingerCap, keyword:'harbinger'}); }
    { const ca = carrionAct(e); if(ca) list.push(Object.assign({}, ca, {on:'onAnyDeath', keyword:'carrion'})); }
    if(e.corpsefeeder){ const n = sk3N(e, 'corpsefeeder'); list.push({on:'perTurn', do:'devourGrave', amount:n, amount2:n, keyword:'corpsefeeder'}); }
    if(e.warcry){ const n = sk3N(e, 'warcry'); list.push({on:'onSpawn', do:'buff', who:'ally', sub:'all', amount:n, amount2:n, keyword:'warcry'}); }
    if(e.stench) list.push({on:'onSpawn', do:'stench', who:'enemy', sub:'area', amount: sk3N(e, 'stench'), keyword:'stench'});
    if(e.prepare) list.push({on:'onSpawn', do:'prepare', amount: numN(e.prepare, 1), keyword:'prepare'});
    ['silence', 'stymie', 'exhaust', 'petrify'].forEach(k=>{ if(e[k]) list.push({on:'onAttack', do:k, who:'enemy', sub:'adjacent', amount: sk3N(e, k), keyword:k}); });
    return list;
  }
  function sk3TrigGate(c, hook, t, i, side, events){
    if(!c || c.kind === 'hq') return false;
    if(c.petrified && !ALWAYS_ON_HOOKS.has(hook) && !t.whileWaiting) return true;
    const cap = t.capPerRound > 0 ? t.capPerRound : hook === 'onAllyStruck' ? N1.struckCap : 0;
    if(cap > 0){ const m = c._sk3Cap || (c._sk3Cap = {}), k = hook + ':' + i; if(!m[k] || m[k].r !== turnNo) m[k] = {r: turnNo, n: 0}; if(m[k].n >= cap) return true; m[k].n++; }
    if(sk3ExhaustSpends(c, side, events, t.do || hook)) return true;
    return false;
  }
  function sk3ExhaustSpends(c, side, events, what){
    if(!(c && c.exhaust > 0) || what === 'attack') return false;
    c.exhaust -= 1;
    if(recordEvents && events) events.push({type:'statusFx', kind:'exhaustSpent', side, attDefId:c.defId, attUid:c.uid, targetSide:side, targetDefId:c.defId, targetUid:c.uid, amount:1, total:c.exhaust, what});
    return true;
  }
  const SK3_KEEP = new Set(['resist', 'weakness', 'immune', 'level', 'baseLevel']);
  function sk3Apply(c){
    if(!c || c.kind === 'hq' || !CARD_DEFS[c.defId]) return;
    const s = c.silenced > 0 || c.constricted > 0  , g = c.grounded > 0, a = c._sk3Amp || 0, key = (s ? 's' : '') + (g ? 'g' : '') + (a ? 'a' + a : '');
    if((c._sk3Key || '') === key) return;
    if(c._sk3Base && CARD_DEFS[c._sk3Base]){ c.defId = c._sk3Base; } c._sk3Base = null; c._sk3Key = key; if(!key) return;
    const base = CARD_DEFS[c.defId], id = base.id + '~sk3' + key;
    if(!CARD_DEFS[id]){ const src = base.effects || {}; let eff = {};
      if(s) Object.keys(src).forEach(k=>{ if(SK3_KEEP.has(k)) eff[k] = src[k]; });
      else { eff = Object.assign({}, src); if(g) delete eff.flying;
        if(a) SK3_AMP_KEYS.forEach(k=>{ if(typeof eff[k] === 'number' && eff[k] > 0) eff[k] += a; }); }
      CARD_DEFS[id] = derivedDefs[id] = Object.assign({}, base, {id, derivedFrom: base.derivedFrom || base.id, sk3Of: base.id, effects: eff}); }
    c._sk3Base = c.defId; c.defId = id;
  }
  const sk3BaseFx = c=> ((CARD_DEFS[(c && c._sk3Base) || (c && c.defId)] || {}).effects) || {};
  const sk3Live = c=> !!(c && !c.gap && c.hp > 0 && !c.cageOf);
  function sk3Beside(pl, c){
    if(!pl || !c) return [];
    if(slotMode && Number.isInteger(c.slot)){ syncSlots(pl); const r = RESERVE_ACTS ? reserveRowOf(pl, c) : 0;
      const lr = r ? [pl.reserve[r - 1][c.slot - 1], pl.reserve[r - 1][c.slot + 1]].filter(sk3Live)
        : allBoardCards(pl).filter(x=> x !== c && sk3Live(x) && Number.isInteger(x.slot) && Math.abs(x.slot - c.slot) === 1);
      return lr.concat(frontBehindOf(pl, c).filter(sk3Live)); }
    const o = physicalRowOrder(pl), i = o.indexOf(c); return i < 0 ? [] : [o[i-1], o[i+1]].filter(sk3Live);
  }
  function sk3Sync(players){
    [1,2].forEach(pid=>{ const pl = players && players[pid]; if(!pl || !pl.row) return;
      const fx = c=> effectsOf(c), liveAll = upkeepUnitsOf(pl).filter(sk3Live)  , live = liveAll;
      let bannerSum = 0; live.forEach(c=>{ if(fx(c).banner) bannerSum += sk3N(fx(c), 'banner'); });
      const amp = new Map(); liveAll.forEach(c=>{ const e = fx(c); if(!e.amplifier) return; const n = sk3N(sk3BaseFx(c), 'amplifier'); sk3Beside(pl, c).forEach(x=> amp.set(x, (amp.get(x)||0) + n)); });
      liveAll.forEach(c=>{ const want = Math.min(SK3_DEF.ampCap, amp.get(c) || 0); if((c._sk3Amp||0) !== want){ c._sk3Amp = want; sk3Apply(c); } });
      const guardHp = new Map(); liveAll.forEach(g=>{ const e = fx(g); if(!e.guard) return; const n = numN(e.guard, 1); sk3Beside(pl, g).forEach(x=> guardHp.set(x, (guardHp.get(x)||0) + n)); });
      live.forEach(c=>{ const e = fx(c); const ban = bannerSum - (e.banner ? sk3N(e, 'banner') : 0); let her = 0;
        if(c.isLeader || c.gladiatorLeader || e.leader) live.forEach(h=>{ if(h !== c && fx(h).herald) her += sk3N(fx(h), 'herald'); });
        const b = ban + her, hpAura = her + (guardHp.get(c) || 0);
        const da = b - (c._sk3Atk || 0); if(da){ c.atk = Math.max(0, (c.atk||0) + da); c.baseAtk = Math.max(0, (c.baseAtk||0) + da); c._sk3Atk = b; }
        const dh = hpAura - (c._sk3Hp || 0); if(dh){ c.maxHp = Math.max(1, (c.maxHp||c.hp) + dh); c.hp = en20HpAfter(c.hp, c.maxHp, c._sk3Hp || 0, hpAura);   c._sk3Hp = hpAura; } });
    });
  }
  function sk3ArmorOf(c){ return sk3ArmorOf0(c) + ((c && c.kind !== 'hq' && c.tempered) || 0); }
  function sk3ArmorOf0(c){ if(!c || c.kind === 'hq' || !curPlayers) return 0; const pid = pidOfLive(c); if(!pid) return 0; let n = 0;
    sk3Beside(curPlayers[pid], c).forEach(x=>{ const e = effectsOf(x); if(e.shieldwall) n += sk3N(e, 'shieldwall'); if(e.guard) n += numN(e.guard, 1);   }); return n; }
  function sk3SideSpots(pid){ const pl = curPlayers && curPlayers[pid]; return !!(pl && allBoardCards(pl).some(x=> sk3Live(x) && effectsOf(x).spotter)); }
  function sk3Spotted(att){ const pid = att ? pidOfLive(att) : 0; return !!pid && sk3SideSpots(pid); }
  function sk3SpottedAgainst(target){ const pid = target ? pidOfLive(target) : 0; return !!pid && sk3SideSpots(otherId(pid)); }
  function sk3StenchOf(c){ return c && c.stench > 0 ? Math.min(SK3_DEF.stenchCap, c.stench * SK3_DEF.stenchPer) : 0; }
  function sk3Wash(t, n, side, events){ if(!(t && t.stench > 0) || !(n > 0)) return; const w = Math.min(t.stench, n); t.stench -= w;
    if(recordEvents && events) events.push({type:'statusFx', kind:'stenchWash', side, targetSide:side, targetUid:t.uid, targetDefId:t.defId, amount:w, total:t.stench}); }
  function sk3ExecLow(t){ return t.hp < (t.maxHp || 0) * SK3_DEF.executionerPct / 100; }
  function sk3Weak(t){ return effAtk(t) <= SK3_DEF.cullAtk && t.hp <= SK3_DEF.cullHp; }
  function sk3ShatterMore(t){ if(!t || t.kind === 'hq') return false; const d = CARD_DEFS[t.defId] || {};
    return !!t.petrified || Math.max(0, (Number((d.effects||{}).armor)||0) - (t.armorLoss||0)) + sk3ArmorOf(t) + chainArmorOf(t)   >= SK3_DEF.shatterArmor; }
  function sk3StoneFactor(card, attDef){ return attDef && attDef.effects && attDef.effects.shatter ? SK3_DEF.shatterStoneMult : 0.5; }
  function sk3UpkeepTick(c, pl, sideOf, events){
    const held = c.stymied > 0, just = c._sk3Just || {}, side = sideOf(pl.id);
    const tick = k=>{ if(!(c[k] > 0)) return false; if(just[k]){ just[k] = false; return false; } c[k] -= 1; return c[k] === 0; };
    if(tick('silenced')) sk3Apply(c);
    if(tick('constricted')) sk3Apply(c);
    if(tick('grounded')) sk3Apply(c);
    tick('stymied');
    if(tick('petrifyLeft')) c.petrified = false;
    { const td = getTide(); if(c.stench > 0 && (td === 'flow' || td === 'high') && !effectsOf(c).flying) sk3Wash(c, SK3_DEF.stenchTideWash, side, events); }
    return held;
  }
  const SK3_STATUS = {
    silence:  (c, n)=>{ c.silenced = Math.max(c.silenced||0, n); sk3Apply(c); return c.silenced; },
    stymie:   (c, n)=>{ c.stymied = Math.max(c.stymied||0, n); if(!(c.wait > 0)) c.wait = 1; return c.stymied; },
    exhaust:  (c, n)=>{ c.exhaust = (c.exhaust||0) + n; return c.exhaust; },
    petrify:  (c, n)=>{ c.petrified = true; c.petrifyLeft = Math.max(c.petrifyLeft||0, n); return c.petrifyLeft; },
    vulnerable:(c, n)=>{ c.shocked = Math.max(c.shocked||0, n); c._shockedJustSet = true; return c.shocked; },
    smokeScreen:(c, n)=>{ c.smoke = Math.max(c.smoke||0, n); c._smokeJustSet = true; return c.smoke; },
    magnet:   (c, n)=>{ if(!effectsOf(c).flying && !(c.grounded > 0)) return 0; c.grounded = Math.max(c.grounded||0, n); sk3Apply(c); return c.grounded; },
    stench:   (c, n)=>{ if(effectsOf(c).flying) return 0; c.stench = (c.stench||0) + n; return c.stench; },
  };
  const SK3_FIELD = {silence:'silenced', stymie:'stymied', petrify:'petrifyLeft', magnet:'grounded'};
  function sk3Mark(c, kind){ const f = SK3_FIELD[kind]; if(f){ (c._sk3Just || (c._sk3Just = {}))[f] = true; } }
  function sk3Targets(players, pid, src, t){
    const who = t.who || 'enemy', sub = t.sub || 'all', foe = otherId(pid);
    if(who === 'self') return [{pid, c: src, single:false}];
    if(sub === 'all'){ const sides = who === 'both' ? [pid, foe] : who === 'ally' ? [pid] : [foe];
      return sides.flatMap(p=> allBoardCards(players[p]).filter(c=> sk3Live(c) && !(p === pid && c === src)).map(c=> ({pid:p, c, single:false}))); }
    if(sub === 'area'){ const opp = src && src.uid >= 0 ? opposingCardOf(players, pid, src) : null; if(!opp || !opp.card) return [];
      return [opp.card].concat(sk3Beside(players[foe], opp.card)).filter(sk3Live).map(c=> ({pid:foe, c, single:false})); }
    const r = resolveGeneralTarget(players, pid, src, who, sub); return r && r.card ? [{pid: who === 'ally' || who === 'kin' ? pid : foe, c: r.card, single:true}] : [];
  }
  const MUSTER_FITS = {wait: d=> d.wait || 0, cost: (d, id)=> costOfCard(id) + ['stoneCost', 'metalCost', 'uraniumCost', 'graceCost', 'devilryCost'].reduce((a, k)=> a + (Number(d[k]) || 0), 0), attack: d=> d.attack || 0, health: d=> d.health || 0, armor: d=> Number((d.effects || {}).armor) || 0};
  function musterFits(id, fit){ const d = CARD_DEFS[id], f = fit || {}; if(!d || d.cardType || d.field || isEquipDef(d) || isHazardDef(d) || isEvoluteDef(id) || isParasiteDef(d)) return false;
    if(f.type && !txIsA(d, f.type)) return false; if(f.skill && !(d.effects && d.effects[f.skill])) return false;
    return Object.keys(MUSTER_FITS).every(k=>{ const m = /^(<=|>=|==)(\d+)$/.exec(f[k] || ''); if(!m) return true; const x = MUSTER_FITS[k](d, id), n = +m[2]; return m[1] === '<=' ? x <= n : m[1] === '>=' ? x >= n : x === n; }); }
  function musterOne(players, sideOf, byPid, pid, src, fit, stats, events){
    const pl = players[pid]; if(!pl) return null; const mine = byPid === pid ? src : null, sr = mine && slotMode ? reserveRowOf(pl, mine) : 0,
      from = (opts.musterFrom && opts.musterFrom(pl, mine, sr)) || {hand: mine && mine.allyOf ? null : pl.hand, row: sr}, r = from.row || 0, own = mine && Number.isInteger(mine.slot) ? mine.slot : 0;
    const legal = id=> !slotMode ? [0] : r ? Array.from({length: 31}, (_, i)=> own - 15 + i).filter(sl=> freeCellOk(pl, r, sl)) : legalSlots(pl, id);
    const hc = eng38Pick((from.hand || []).filter(h=> musterFits(h.defId, fit) && legal(h.defId).length)); if(!hc) return null;
    from.hand.splice(from.hand.indexOf(hc), 1);
    const nc = arrivalBoardCard(players, sideOf, pid, hc, CARD_DEFS[hc.defId], false, events),
      sl = eng38Best(legal(hc.defId), (a, b)=> Math.abs(a - own) - Math.abs(b - own)), lane = r ? null : slotMode ? putInSlot(pl, nc, sl) : flankOrShorter(pl, (mine && findCardSide(pl, mine.uid)) || 'left');
    if(r) rowPut(pl, r, sl, nc, mine); else if(!slotMode) pl.row[lane].push(nc);
    if(from.seat != null){ nc.coopSeat = from.seat; if(r) nc.holdRow = true; }
    { const st = ensureStat(stats, sideOf(pid), hc.defId); st.mustered = (st.mustered || 0) + 1; }
    if(recordEvents && events) events.push({type:'spawn', side:sideOf(pid), defId:hc.defId, count:1, cause:'triggerSpawn', kind:'muster', uids:[nc.uid], handUid:hc.uid, lane, row: r || undefined, slot:nc.slot, nearUid: mine ? mine.uid : null, byUid: src ? src.uid : null, byDefId: src ? src.defId : null});
    nc._readyAtPlay = true; applyOnSpawnEffects(players, sideOf, pid, nc, stats, events); delete nc._readyAtPlay;
    if(nc.hp > 0) fireSpawnFamilyTriggers(players, sideOf, pid, nc, stats, events, 'spawned');
    return nc; }
  function sk3SpawnAdjacent(players, sideOf, pid, src, defId, stats, events, kind, prep){
    const pl = players[pid]; if(!pl || !CARD_DEFS[defId]) return null; let lane, sl = null;
    const srcRow = slotMode ? reserveRowOf(pl, src) : 0;
    if(srcRow){ sl = rowFreeSlotNear(pl, srcRow, src.slot, false); if(sl === null) return null; }
    else if(slotMode){ sl = nearestFreeSlot(pl, src.slot, false); if(sl === null) return null; }
    if(kind !== 'duplicate') defId = eng36SummonDefId(defId, src);
    const nc = makeBoardCard(defId); if(prep) prep(nc);
    if(srcRow){ rowPut(pl, srcRow, sl, nc, src); lane = null; }
    else if(slotMode) lane = putInSlot(pl, nc, sl); else { lane = flankOrShorter(pl, findCardSide(pl, src.uid) || 'left'); pl.row[lane].push(nc); }
    { const st = ensureStat(stats, sideOf(pid), src.defId); st.spawnedTokens = (st.spawnedTokens||0) + 1; }
    if(recordEvents && events) events.push(Object.assign({type:'spawn', side:sideOf(pid), defId, count:1, cause:'triggerSpawn', kind, uids:[nc.uid], lane, nearUid:src.uid}, srcRow ? {row:srcRow, slot:nc.slot} : {}));
    fireSpawnFamilyTriggers(players, sideOf, pid, nc, stats, events, 'spawned');
    return nc;
  }
  function sk3DupDefOf(defId){ const base = CARD_DEFS[defId], root = base.sk3Of ? (CARD_DEFS[base.sk3Of].derivedFrom || base.sk3Of) : (base.derivedFrom || base.id), id = root + '~dup';
    if(!CARD_DEFS[id]){ const src = CARD_DEFS[root] || base, eff = Object.assign({}, src.effects || {});
      if(Array.isArray(eff.triggers)) eff.triggers = eff.triggers.filter(t=> t.do !== 'duplicate'); delete eff.twin; eff.illusory = SK3_DEF.illusionDodge;
      CARD_DEFS[id] = derivedDefs[id] = Object.assign({}, src, {id, name: (src.name || root) + ' Illusion', cost:0, stoneCost:0, metalCost:0, uraniumCost:0, graceCost:0, devilryCost:0,
        derivedFrom: root, token:true, illusionOf: root, duplicateOf: root, effects: eff}); }
    return id; }
  function sk3AnyDeath(players, sideOf, dead, stats, events){
    for(const pid of [1,2]){ const pl = players[pid]; if(!pl) continue;
      allBoardCards(pl).filter(c=> c !== dead && sk3Live(c)).forEach(c=> runCustomTriggers(players, sideOf, pid, c, CARD_DEFS[c.defId], 'onAnyDeath', stats, events, {diedCard: dead})); }
  }
  function sk3TokenBoost(players, sideOf, pid, nc, events){
    const pl = players[pid]; if(!pl || !nc) return; let n = 0, by = null;
    allBoardCards(pl).forEach(c=>{ if(c !== nc && sk3Live(c) && effectsOf(c).broodkeeper){ n += sk3N(effectsOf(c), 'broodkeeper'); by = by || c; } });
    if(!(n > 0)) return; nc.atk += n; nc.baseAtk += n; nc.hp += n; nc.maxHp += n;
    if(recordEvents && events) events.push({type:'namedBuff', side:sideOf(pid), attDefId:by.defId, attUid:by.uid, targetDefId:nc.defId, targetUid:nc.uid, amount:n, amount2:n, broodkeeper:true});
  }
  function sk3RunAction(players, sideOf, pid, src, t, stats, events, extra){
    if(!SK3_ACTIONS.includes(t.do)) return false;
    const pl = players[pid], side = sideOf(pid), n = Math.max(0, Number(t.amount)||0), ev = o=>{ if(recordEvents && events) events.push(o); };
    if(t.do === 'duplicate'){
      const tg = t.who && t.who !== 'self' ? sk3Targets(players, pid, src, Object.assign({sub:'random'}, t))[0] : {pid, c: src};
      if(!tg || !sk3Live(tg.c) || tg.c.uid < 0) return true; const o = tg.c, did = sk3DupDefOf(o.defId);
      const nc = sk3SpawnAdjacent(players, sideOf, tg.pid, o, did, stats, events, 'duplicate', x=>{ x.atk = o.atk; x.baseAtk = o.atk; x.hp = x.maxHp = Math.max(1, SK3_DEF.illusionHp); x.wait = o.wait||0; });
      if(nc) ev({type:'statusFx', kind:'duplicate', side, attDefId:src.defId, attUid:src.uid, targetSide:sideOf(tg.pid), targetDefId:o.defId, targetUid:o.uid, copyUid:nc.uid});
      return true; }
    if(t.do === 'devourGrave'){
      if(!pl.graveyard.length || !sk3Live(src)) return true;
      const [g] = pl.graveyard.splice(0, 1); pl.exile.push(g); pl.echoes = (pl.echoes||0) + 1; ensureStat(stats, side, g.defId).exiled++;
      ev({type:'exile', side, defId:g.defId, zone:'graveyard'}); fireOnExile(players, sideOf, pid, g.defId, stats, events);
      const a = n, h = Math.max(0, Number(t.amount2)||0); src.atk += a; src.baseAtk += a; src.hp += h; src.maxHp += h;
      ev({type:'statusFx', kind:'corpsefeed', side, attDefId:src.defId, attUid:src.uid, targetSide:side, targetDefId:src.defId, targetUid:src.uid, amount:a, amount2:h, eatenDefId:g.defId});
      return true; }
    if(t.do === 'barrage'){ const dt = t.dmgType || 'physical', plus = 0;
      ev({type:'statusFx', kind:'barrage', side, attDefId:src.defId, attUid:src.uid, targetSide:sideOf(otherId(pid)), amount:n, dmgType:dt});
      inspArea = true; allBoardCards(players[otherId(pid)]).filter(sk3Live).forEach(c=>{ const fd = ()=> fireDamageAction(players, sideOf, pid, src.defId, n + plus, dt, {kind:'card', card:c}, stats, events, null, src.uid, true); if(dt === 'physical') eng40ArrowShot(fd); else fd(); }); inspArea = false;
      return true; }
    if(t.do === 'graveCall'){ return sk3GraveCall(players, sideOf, pid, src, t, stats, events), true; }
    const kind = t.do, setter = SK3_STATUS[kind]; if(!setter) return true;
    const rounds = n || SK3_DEF[kind] || (kind === 'smokeScreen' ? SK3_DEF.smokeRounds : kind === 'magnet' ? SK3_DEF.magnetRounds : 1);
    const t2 = Object.assign({}, t, kind === 'smokeScreen' ? {who:'ally', sub: t.sub || 'all'} : kind === 'magnet' ? {who: t.who || 'enemy', sub: t.sub || 'all'} : {});
    if(src.uid >= 0 && src.hp > 0 && bleedTick(sideOf, pid, src, stats, events, 'skill')) return true;
    sk3Targets(players, pid, src, t2).forEach(({pid: tp, c, single})=>{
      if(single && tp !== pid && !dodgeCheck(c, src.defId)){ ev({type:'evaded', reason:lastMissReason, side, attDefId:src.defId, attUid:src.uid, targetSide:sideOf(tp), targetDefId:c.defId, targetUid:c.uid}); return; }
      if(tp !== pid && ENG36_SK3_KEY[kind] && !eng36Lands(c, ENG36_SK3_KEY[kind])) return;
      const total = setter(c, rounds); if(!total) return; sk3Mark(c, kind);
      ev({type:'statusFx', kind, side, attDefId:src.defId, attUid:src.uid, targetSide:sideOf(tp), targetDefId:c.defId, targetUid:c.uid, amount:rounds, total});
      if(tp !== pid && c.hp > 0){ bleedTick(sideOf, tp, c, stats, events, 'defend'); runCustomTriggers(players, sideOf, tp, c, CARD_DEFS[c.defId], 'onAttacked', stats, events); } });
    return true;
  }
  function fossilDefOf(defId){ const base = CARD_DEFS[defId], root = base.derivedFrom || base.id, id = base.id + '~fossil';
    if(!CARD_DEFS[id]){ const src = base;
      CARD_DEFS[id] = derivedDefs[id] = Object.assign({}, src, {id, name: (src.name || root) + ' Fossil'  , attack: Math.ceil((src.attack || 0) / 2), health: Math.max(1, Math.ceil((src.health || 0) / 2)),
        wait:1, cost:0, stoneCost:0, metalCost:0, uraniumCost:0, graceCost:0, devilryCost:0, prayerReq:0, exileCost:null, darkSummon:false, levelStats:undefined, levelBonus:undefined, levelSkills:undefined,
        derivedFrom: root, token:true, fossilOf: root, effects: {}}); }
    derivedDefs[id] = CARD_DEFS[id];
    return id; }
  function reviveFromGrave(players, sideOf, pid, src, n, stats, events, fossil){
    const pl = players[pid]; if(!pl) return 0; const isUnit = d=> d && !d.cardType && !d.field && !d.spell && !d.token && !(d.health <= 0) && !d.hatchInto;
    let got = 0;
    for(let k = 0; k < n; k++){
      const pool = pl.graveyard.map((g, i)=> ({g, i})).filter(x=> isUnit(CARD_DEFS[x.g.defId])); if(!pool.length) break;
      const pick = pool[Math.floor(rnd()*pool.length)];
      let slot = null; if(slotMode){ slot = nearestFreeSlot(pl, src && Number.isInteger(src.slot) ? src.slot : 0, false); if(slot === null) break; }
      pl.graveyard.splice(pick.i, 1);
      const nc = makeBoardCard(fossil ? fossilDefOf(pick.g.defId) : pick.g.defId); if(fossil) nc.fossil = true; let lane; if(slotMode) lane = putInSlot(pl, nc, slot); else { lane = pl.row.center.length ? (rnd() < .5 ? 'left' : 'right') : 'center'; pl.row[lane].push(nc); }
      if(recordEvents && events){ events.push({type:'spawn', side:sideOf(pid), defId:nc.defId, count:1, cause:'triggerSpawn', kind:'revive', uids:[nc.uid], lane, nearUid: src ? src.uid : undefined, fossil: fossil || undefined});
        events.push({type:'reviveGrave', side:sideOf(pid), defId:nc.defId, uid:nc.uid, fromGrave:true, srcUid: src ? src.uid : undefined, fossil: fossil || undefined}); }
      fireSpawnFamilyTriggers(players, sideOf, pid, nc, stats, events, 'spawned'); got++;
    }
    if(got){ try{ syncPhaseStats(players, sideOf, events); }catch(e){} }
    return got;
  }
  function sk3GraveCall(players, sideOf, pid, src, t, stats, events){
    const pl = players[pid]; const isUnit = d=> d && !d.cardType && !d.field && !d.spell && !d.token && !(d.health <= 0);
    const pool = pl.graveyard.map((g, i)=> ({g, i})).filter(x=> isUnit(CARD_DEFS[x.g.defId])); if(!pool.length) return false;
    const pick = pool[Math.floor(rnd()*pool.length)];
    let slot = null; if(slotMode){ slot = resolvePlacementSlot(pl, rnd() < .5 ? 'left' : 'right'); if(slot === null) return false; }
    pl.graveyard.splice(pick.i, 1);
    const nc = makeBoardCard(pick.g.defId); let lane; if(slotMode) lane = putInSlot(pl, nc, slot); else { lane = pl.row.center.length ? (rnd() < .5 ? 'left' : 'right') : 'center'; pl.row[lane].push(nc); }
    const x = Math.min(Math.max(0, Number(t.cap) || SK3_DEF.graveCallCap), pl.graveyard.length * Math.max(0, Number(t.per) || 1));
    nc.atk += x; nc.baseAtk += x; nc.hp += x; nc.maxHp += x;
    if(recordEvents && events){ events.push({type:'spawn', side:sideOf(pid), defId:nc.defId, count:1, cause:'triggerSpawn', kind:'graveCall', uids:[nc.uid], lane});
      events.push({type:'statusFx', kind:'graveCall', side:sideOf(pid), attDefId:src.defId, targetSide:sideOf(pid), targetDefId:nc.defId, targetUid:nc.uid, amount:x, amount2:x}); }
    fireSpawnFamilyTriggers(players, sideOf, pid, nc, stats, events, 'spawned');
    try{ syncPhaseStats(players, sideOf, events); }catch(e){}
    return true;
  }
  function sk3CastSpell(players, sideOf, pid, def, stats, events){
    const sp = def.spell || {}; if(!['graveCall', 'smokeScreen', 'magnet'].includes(sp.do)) return false;
    const src = {uid:-1, defId:def.id, hp:1, bleed:0, firedOnce:{}};
    sk3RunAction(players, sideOf, pid, src, Object.assign({}, sp), stats, events, null);
    if(recordEvents && events) events.push({type:'spell', side:sideOf(pid), defId:def.id, action:sp.do, amount:Number(sp.amount)||0, targets:[]});
    return true;
  }
  function sk3SnapOf(c){ const o = {}; ['silenced', 'stymied', 'exhaust', 'petrifyLeft', 'grounded', 'stench'].forEach(k=>{ if(c && c[k] > 0) o[k] = c[k]; }); return o; }
  let trigSubject = null;
  function vanguardOpening(pl, side, stats, events){
    const isVan = id=> !!(CARD_DEFS[id] && CARD_DEFS[id].effects && CARD_DEFS[id].effects.vanguard);
    if(!pl || pl.hand.some(h=> isVan(h.defId))) return;
    let di = -1; for(let i = pl.deck.length - 1; i >= 0; i--){ if(isVan(pl.deck[i])){ di = i; break; } }
    if(di < 0) return;
    const defId = pl.deck.splice(di, 1)[0], others = pl.hand.slice();
    let gone = null;
    if(others.length){ const j = others.length === 1 ? 0 : Math.floor(rnd()*others.length); gone = others[j]; pl.hand.splice(pl.hand.indexOf(gone), 1); pl.graveyard.push({defId: gone.defId}); }
    pl.hand.push({uid:uidCounter++, defId}); ensureStat(stats, side, defId).drawn++;
    if(recordEvents && events) events.push({type:'vanguard', side, defId, discardDefId: gone ? gone.defId : null});
  }
  const AMORE_REGEN = 3, AMORE_HP = 3;
  function amoreTypes(c){ const d = c && CARD_DEFS[c.defId]; return ((d && d.archetypes) || []).filter(a=> a && a !== 'Misc'); }
  function amoreStateOf(c){ return !c ? null : c.amoreBroken ? 'broken' : c.amoreWith != null ? 'love' : (effectsOf(c).amore ? 'single' : null); }
  function amoreOnArrive(players, sideOf, pid, card, events){
    if(!card || !(card.hp > 0) || card.amoreUsed || !effectsOf(card).amore) return;
    const types = amoreTypes(card); if(!types.length) return;
    const pl = players[pid]; if(!pl) return;
    const pos = c=> Number.isInteger(c.slot) ? c.slot : 0;
    const cands = upkeepUnitsOf(pl).filter(o=> o && o !== card && !o.gap && o.hp > 0 && !o.cageOf && !o.amoreUsed && effectsOf(o).amore && (amoreTypes(card).some(t=> txIsA(CARD_DEFS[o.defId], t)) || amoreTypes(o).some(t=> txIsA(CARD_DEFS[card.defId], t))))
      .sort((a, b)=> pos(a) - pos(b) || a.uid - b.uid);
    const mate = eng38Pick(cands); if(!mate) return;
    [[card, mate], [mate, card]].forEach(([c, o])=>{ c.amoreUsed = true; c.amoreWith = o.uid; c.amoreRegen = AMORE_REGEN; c.maxHp += AMORE_HP; c.hp += AMORE_HP; });
    const shared = amoreTypes(mate).filter(t=> types.includes(t));
    if(recordEvents && events) events.push({type:'amore', side:sideOf(pid), uid:card.uid, defId:card.defId, mateUid:mate.uid, mateDefId:mate.defId, regen:AMORE_REGEN, hp:AMORE_HP, type2:shared[0] || null});
  }
  function amoreBreak(players, sideOf, dead, events){
    if(!dead || dead.amoreWith == null) return;
    for(const pid of [1, 2]){ const pl = players[pid]; if(!pl) continue;
      const mate = upkeepUnitsOf(pl).find(o=> o && o.uid === dead.amoreWith && o.hp > 0 && o.amoreWith === dead.uid);
      if(mate && !mate.amoreBroken){ mate.amoreBroken = true; mate.amoreRegen = 0;
        if(recordEvents && events) events.push({type:'amoreBroken', side:sideOf(pid), uid:mate.uid, defId:mate.defId, deadUid:dead.uid, deadDefId:dead.defId}); } }
  }
  function fireHitLands(att, target, side, tSide, foe, aStat, stats, events){
    if(att) sk2SwingHit = {att, target: target || 'hq'};
    const n = att ? (att._fireHit||0) : 0; if(!(n > 0)) return; att._fireHit = 0;
    if(target){ if(!(target.hp > 0)) return; const d = damageCardFlat(target, n, 'heat', att.defId, att.uid); if(aStat) aStat.dealt += d; ensureStat(stats, tSide, target.defId).taken += d;
      if(recordEvents && events) events.push({type:'fireHit', side, attUid:att.uid, attDefId:att.defId, targetSide:tSide, targetUid:target.uid, targetDefId:target.defId, dmg:d, n, mods:dnModsFor(target.uid)}); return; }
    if(!foe) return; const d = damageHQ(foe, n); if(aStat){ aStat.dealt += d; aStat.faceDamage += d; }
    if(recordEvents && events) events.push({type:'fireHit', side, attUid:att.uid, attDefId:att.defId, targetSide:tSide, castle:true, dmg:d, n});
  }
  function firePitchTriggers(players, sideOf, pid, pitchedDefId, stats, events){
    const pl = players && players[pid]; if(!pl) return;
    curPlayers = curPlayers || players;
    upkeepUnitsOf(pl).filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf).forEach(c=>{ const d = CARD_DEFS[c.defId];
      if(d && d.effects && Array.isArray(d.effects.triggers) && d.effects.triggers.some(t=> t && t.on === 'onPitch')) runCustomTriggers(players, sideOf, pid, c, d, 'onPitch', stats || {}, events, {pitchedDefId}); });
    removeDeadCards(players, sideOf, {}, stats || {}, events);
  }
  const PITCH_RESOURCES = {stone:1, lumber:1, grace:1, devilry:1};
  function pitchYieldOfDef(def){
    if(def && def.pitchYield && PITCH_RESOURCES[def.pitchYield.resource]) return {resource:def.pitchYield.resource, amount:Math.max(0, Number(def.pitchYield.amount)||0)};
    return {resource:'lumber', amount:1};
  }
  function isDevilryLine(def){ if(!def) return false; if(def.mechanicLine) return def.mechanicLine === 'devilry'; return !(def.graceCost || def.prayerReq) && !def.exileCost && !!def.devilryCost; }
  function pitchCard(players, sideOf, pid, card, stats, events){
    const pl = players && players[pid]; if(!pl || !card) return null;
    const ix = pl.hand.findIndex(h=> h === card || (card.uid != null && h.uid === card.uid)); if(ix >= 0) pl.hand.splice(ix, 1);
    pl.graveyard.push({defId:card.defId});
    const def = CARD_DEFS[card.defId] || null, y = pitchYieldOfDef(def);
    const gained = y.resource === 'lumber' ? addLumber(pl, y.amount) : (pl[y.resource] = (pl[y.resource]||0) + y.amount, y.amount);
    const darkPoints = (isDevilryLine(def) ? 1 : 0) + ((def && def.effects && def.effects.coreEvil) ? 1 : 0);
    if(darkPoints) pl.devilry = (pl.devilry||0) + darkPoints;
    const discardGains = [], rebuild = [];
    if(def && def.effects && Array.isArray(def.effects.triggers)) def.effects.triggers.filter(t=> t && t.on === 'onDiscard').forEach(t=>{
      const amt = t.amount||0; if(amt <= 0) return;
      if(t.do === 'gain'){ const g = handGain(pl, t); if(g) discardGains.push(g); }
      else if(t.do === 'rebuild' && pl.hq && pl.hq.hp > 0){ const h = Math.min(Math.max(0, Math.floor(Number(amt)||0)), pl.hq.maxHp - pl.hq.hp);
        if(h > 0){ pl.hq.hp += h; rebuild.push({type:'rebuild', side:sideOf(pid), defId:card.defId, uid:null, amount:h, n:Math.floor(Number(amt)||0), trigger:true, hp:pl.hq.hp, maxHp:pl.hq.maxHp}); } }
    });
    if(pl.perks && pl.perks.secondPitch && !quietStills(null, sideOf(pid), events, 'secondPitch')) pl.perks.secondPitch = false;
    else pl.discardUsedThisTurn = true;
    try{ firePitchTriggers(players, sideOf, pid, card.defId, stats, events); }catch(e){}
    try{ watchScan(players, sideOf, stats, events); }catch(e){}
    return {defId:card.defId, resource:y.resource, amount:y.amount, gained, darkPoints, discardGains, rebuild};
  }
  const PAY_DEF = {penance:3, bloodTithe:2};
  function payFromCastle(pl, n){
    if(!pl || !(n > 0)) return 0;
    if(isGladiator && pl.gladiatorLeaderUid != null){ const ld = gladiatorLeaderOf(pl); if(!ld) return 0; const t = Math.max(0, Math.min(n, (ld.hp||0) - 1)); ld.hp -= t; syncGladiatorHq(pl); return t; }
    const t = Math.max(0, Math.min(n, (pl.hq.hp||0) - 1)); pl.hq.hp -= t; return t;
  }
  function devilryPayments(players, sideOf, pid, card, stats, events){
    const e = effectsOf(card), pl = players[pid], side = sideOf(pid); if(!pl) return;
    if(e.penance){ const n = numN(e.penance, PAY_DEF.penance), paid = payFromCastle(pl, n);
      if(recordEvents && events) events.push({type:'penance', side, uid:card.uid, defId:card.defId, amount:n, dmg:paid}); }
    if(e.bloodTithe){ const n = numN(e.bloodTithe, PAY_DEF.bloodTithe);
      const pool = upkeepUnitsOf(pl).filter(c=> c && c !== card && !c.gap && c.hp > 0 && !c.cageOf);
      if(!pool.length){ const paid = payFromCastle(pl, n); if(recordEvents && events) events.push({type:'bloodTithe', side, uid:card.uid, defId:card.defId, amount:n, castle:true, dmg:paid}); }
      else { const t = pool[Math.floor(rnd() * pool.length)], dmg = damageCardFlat(t, n, 'curse');
        ensureStat(stats, side, t.defId).taken += dmg;
        if(recordEvents && events) events.push({type:'bloodTithe', side, uid:card.uid, defId:card.defId, amount:n, targetSide:side, targetUid:t.uid, targetDefId:t.defId, dmg, mods:dnModsFor(t.uid)});
        if(!(t.hp > 0)) removeDeadCards(players, sideOf, {}, stats, events); } }
  }
  function tangleUnit(att, t, rounds, side, tSide, events){
    if(!t || !(t.hp > 0) || !(rounds > 0)) return;
    if(!eng36Lands(t, 'tangle')) return;
    t.tangled = Math.max(t.tangled||0, rounds); t._tangledJustSet = true;
    if(recordEvents && events) events.push({type:'statusFx', kind:'tangled', side, attDefId:att.defId, attUid:att.uid, targetSide:tSide, targetDefId:t.defId, targetUid:t.uid, amount:rounds});
  }
  function bindUnit(att, t, rounds, dmg, side, tSide, events){
    if(!t || !(t.hp > 0) || !(rounds > 0)) return;
    if(!eng36Lands(t, 'bound')) return;
    t.bound = Math.max(t.bound||0, rounds); t._boundJustSet = true; if(dmg > 0) t.boundDmg = Math.max(t.boundDmg||0, dmg);
    if(recordEvents && events) events.push({type:'statusFx', kind:'bound', side, attDefId:att.defId, attUid:att.uid, targetSide:tSide, targetDefId:t.defId, targetUid:t.uid, amount:rounds, strangle:dmg || 0});
  }
  function constrictUnit(att, t, rounds, dmg, side, tSide, events){
    if(!t || !(t.hp > 0) || !(rounds > 0) || t.cageOf || isStructureCard(t)) return false;
    if(!eng36Lands(t, 'constrict')) return false;
    t.constricted = Math.max(t.constricted||0, rounds); (t._sk3Just || (t._sk3Just = {})).constricted = true; sk3Apply(t);
    t.bound = Math.max(t.bound||0, rounds); t._boundJustSet = true; if(dmg > 0) t.boundDmg = Math.max(t.boundDmg||0, dmg);
    if(recordEvents && events) events.push({type:'statusFx', kind:'constrict', side, attDefId:att.defId, attUid:att.uid, targetSide:tSide, targetDefId:t.defId, targetUid:t.uid, amount:rounds, strangle:dmg || 0});
    return true;
  }
  function eng36HoldAction(players, sideOf, pid, src, t, stats, events){
    const kind = t.do, n = Math.max(0, Math.round(Number(t.amount) || 0)) || W2_DEF[kind] || 2, side = sideOf(pid);
    const tt = Object.assign({who: 'enemy', sub: 'adjacent'}, t); if(tt.who === 'self') tt.who = 'enemy';
    if(src.uid >= 0 && src.hp > 0 && bleedTick(sideOf, pid, src, stats, events, 'skill')) return;
    sk3Targets(players, pid, src, tt).forEach(({pid: tp, c, single})=>{
      if(tp === pid) return;
      if(single && !dodgeCheck(c, src.defId)){ if(recordEvents && events) events.push({type:'evaded', reason:lastMissReason, side, attDefId:src.defId, attUid:src.uid, targetSide:sideOf(tp), targetDefId:c.defId, targetUid:c.uid}); return; }
      const ok = kind === 'constrict' ? constrictUnit(src, c, 1, n, side, sideOf(tp), events) : (bindUnit(src, c, 1, n, side, sideOf(tp), events), c.bound > 0);
      if(ok && c.hp > 0){ bleedTick(sideOf, tp, c, stats, events, 'defend'); runCustomTriggers(players, sideOf, tp, c, CARD_DEFS[c.defId], 'onAttacked', stats, events); } });
  }
  function wiltOnHit(c, side, events){
    const e = effectsOf(c); if(!e.wilting || !c || !(c.hp > 0)) return; const n = w2N(c, 'wilting'); const lose = Math.min(n, Math.max(0, c.atk||0)); if(!lose) return;
    c.atk -= lose; c.baseAtk = Math.max(0, (c.baseAtk||0) - lose);
    if(recordEvents && events) events.push({type:'statusFx', kind:'wilting', side, attDefId:c.defId, attUid:c.uid, targetSide:side, targetDefId:c.defId, targetUid:c.uid, amount:lose});
  }
  function inkOnHit(c, side, events){
    if(!c || !(c.hp > 0) || c.inkUsed || !effectsOf(c).ink) return; c.inkUsed = true;
    const pid = pidOfLive(c), pl = pid && curPlayers ? curPlayers[pid] : null;
    [c].concat(pl ? besideOf(pl, c) : []).forEach(x=>{ if(!((x.smoke||0) > 1)){ x.smoke = 1; x._smokeJustSet = true; }
      if(recordEvents && events) events.push({type:'statusFx', kind:'smokeScreen', ink:true, side, attDefId:c.defId, attUid:c.uid, targetSide:side, targetDefId:x.defId, targetUid:x.uid, amount:1, total:x.smoke}); });
  }
  function weakenTake(c, n){ const k = Math.min(Math.max(0, n||0), Math.max(0, (c.atk||0) - 1)); if(k > 0){ c.atk -= k; c.baseAtk = Math.max(0, (c.baseAtk||0) - k); } return k; }
  function w2OnHit(att, attDef, t, dmg, side, tSide, events, aStat){
    const e = (attDef && attDef.effects) || {};
    if(t && t.hp > 0 && e.toxin && resistFactor(t.defId, 'poison', attDef) !== 0 && !immunityOf(t)  ){ const n = w2N(attDef, 'toxin'); t.toxin = (t.toxin||0) + n;
      if(recordEvents && events) events.push({type:'statusFx', kind:'toxin', side, attDefId:att.defId, attUid:att.uid, targetSide:tSide, targetDefId:t.defId, targetUid:t.uid, amount:n, total:t.toxin}); }
    if(t && t.hp > 0 && e.weaken){ const n = weakenTake(t, w2N(attDef, 'weaken')); if(n > 0){
      if(recordEvents && events) events.push({type:'statusFx', kind:'weaken', side, attDefId:att.defId, attUid:att.uid, targetSide:tSide, targetDefId:t.defId, targetUid:t.uid, amount:n}); } }
    if(t && t.hp > 0 && e.tangle) tangleUnit(att, t, w2N(attDef, 'tangle'), side, tSide, events);
    if(t && t.hp > 0 && e.strangle) bindUnit(att, t, 1, w2N(attDef, 'strangle'), side, tSide, events);
    if(t && t.hp > 0 && e.constrict) constrictUnit(att, t, 1, w2N(attDef, 'constrict'), side, tSide, events);
    void dmg;
  }
  function crystalDefOf(defId, n){ const base = CARD_DEFS[defId], root = base.derivedFrom || base.id, id = root + '~crystal' + n;
    if(!CARD_DEFS[id]) CARD_DEFS[id] = derivedDefs[id] = Object.assign({}, base, {id, name: (CARD_DEFS[root] || base).name + ' Crystal', attack:0, health:n, wait:0, cost:0,
      derivedFrom: root, crystalOf: root, token:true, archetypes:['Structure'], species:[], effects:{}});
    return id; }
  const LUPUS = {atk:5, hp:10, look:'lone-grey-wolf'};
  function lupusDefOf(v){ const debt = v === true ? 0 : Math.max(0, Number(v) || 0), id = 'lupus-wolf' + (debt ? '~' + debt : '');
    if(!CARD_DEFS[id]) CARD_DEFS[id] = Object.assign({}, CARD_DEFS[LUPUS.look] || {}, {id, name:'Lupus', attack:LUPUS.atk, health:LUPUS.hp, wait:0, cost:0, stoneCost:0, metalCost:0, uraniumCost:0, graceCost:0, devilryCost:0, rarity:'rare',
      levelStats:undefined, levelBonus:undefined, levelSkills:undefined, derivedFrom:undefined, token:true, lupusOf:true, lupusDebt:debt, effects:{}});
    derivedDefs[id] = CARD_DEFS[id]; return id; }
  function lupusDebtPaid(pl, side, card, cdef, stats, events){ const n = cdef.lupusDebt, paid = n > 0 ? payFromCastle(pl, n) : 0;
    if(n > 0 && recordEvents && events) events.push({type:'penance', lupus:true, side, uid:card.uid, defId:card.defId, amount:n, dmg:paid}); }
  function novaBurst(players, sideOf, pid, card, n, stats, events){
    const foes = liveFoesOf(players[otherId(pid)]).filter(c=> !relictOf(c));
    if(recordEvents && events) events.push({type:'nova', side:sideOf(pid), uid:card.uid, defId:card.defId, n, hits:foes.map(c=> c.uid)});
    foes.forEach(c=> skillAreaHit(players, sideOf, pid, card, c, n, 'magic', stats, events, {nova:true}));
  }
  function curseBurst(players, sideOf, pid, card, stats, events){
    const n = card.curse, hits = []; card.curse = 0;
    [1, 2].forEach(q=> rowsUnitsOf(players[q]).filter(c=> c && c !== card && !c.gap && c.hp > 0 && !c.cageOf).forEach(c=>{ const dmg = damageCardFlat(c, n, 'curse');
      ensureStat(stats, sideOf(q), c.defId).taken += dmg; if(!(c.hp > 0) && q !== pid) noteKiller(c, card.uid, card.defId); hits.push({side:sideOf(q), uid:c.uid, defId:c.defId, dmg, mods:dnModsFor(c.uid)}); }));
    if(recordEvents && events) events.push({type:'curseBurst', side:sideOf(pid), uid:card.uid, defId:card.defId, n, hits}); }
  function w2OnArrive(players, sideOf, pid, card, stats, events){
    const e = effectsOf(card), tpid = otherId(pid), foe = players[tpid]; if(!foe) return;
    if(e.poisonGas){ const n = w2N(card, 'poisonGas'), hit = liveFoesOf(foe).filter(c=> resistFactor(c.defId, 'poison') !== 0 && !relictOf(c) && !immunityOf(c)  );
      hit.forEach(c=>{ c.poison = (c.poison||0) + n; }); ensureStat(stats, sideOf(pid), card.defId).poisonApplied += n * hit.length;
      if(recordEvents && events) events.push({type:'poisonGas', side:sideOf(pid), uid:card.uid, defId:card.defId, targetSide:sideOf(tpid), n, hits:hit.map(c=> c.uid)}); }
    if(e.absoluteZero){ const hit = liveFoesOf(foe).filter(c=> resistFactor(c.defId, 'cold') !== 0 && !relictOf(c)  );
      if(recordEvents && events) events.push({type:'absoluteZero', side:sideOf(pid), uid:card.uid, defId:card.defId, targetSide:sideOf(tpid), hits:hit.map(c=> c.uid)});
      hit.forEach(c=>{ if(!eng36Lands(c, 'freeze')) return;   c.frozen = Math.max(c.frozen||0, 1);
        if(recordEvents && events) events.push({type:'statusFx', kind:'freeze', side:sideOf(pid), attDefId:card.defId, attUid:card.uid, targetSide:sideOf(tpid), targetDefId:c.defId, targetUid:c.uid, absoluteZero:true}); }); }
    if(e.trap && slotMode && Number.isInteger(card.slot) && !frontCardAt(foe, card.slot)) layTile(tpid, card.slot, 'trap', w2N(card, 'trap'), card, sideOf, events, {by:pid});
  }
  function tauntTargetOf(myCols, enemyCols, myCol){
    const L = prongLanes(myCols, enemyCols, myCol);
    const pool = Object.keys(enemyCols).map(Number).filter(c=>{ const en = enemyCols[c]; return en && en.kind === 'card' && en.card && en.card.hp > 0 && effectsOf(en.card).taunt && !en.card.hibernating   && !isInvisible(en.card) && L.dist(c) <= 1.5; })
      .map(c=> [c, L.dist(c) + rnd()*0.1]).sort((x, y)=> x[1] - y[1]);
    if(!pool.length) return null; const col = pool[0][0], en = enemyCols[col]; en.col = col; return en;
  }
  function eng37ReachPick(myCols, enemyCols, myCol, att, peek){
    const e = att ? effectsOf(att) : {}; if(!e.reach || Number(e.reach) < 0) return null;
    const L = prongLanes(myCols, enemyCols, myCol);
    const ok = col=>{ const en = col != null ? enemyCols[col] : null; const c = en && en.kind === 'card' ? en.card : null;
      return !!(c && c.hp > 0 && !c.gap && c.diveAloft == null && c.playingDead == null && !isInvisible(c, att)); };
    const cols = [L.left, L.right].filter(ok); if(!cols.length) return null;
    if(peek) return enemyCols[cols[0]];
    let col = cols[0];
    if(cols.length === 2) col = rnd() < 0.5 ? cols[0] : cols[1];
    const en = enemyCols[col]; en.col = col; return en;
  }
  function tornadoStrike(players, sideOf, pid, src, n, stats, events){
    const tpid = otherId(pid), pl = players[tpid]; if(!pl) return null;
    const pool = liveFoesOf(pl).filter(c=> !stuckFast(c, sideOf(tpid), 'swap', events) && !relictOf(c)  ); const picks = [];
    while(picks.length < n && pool.length) picks.push(pool.splice(Math.floor(rnd()*pool.length), 1)[0]);
    const ev = {type:'tornado', side:sideOf(pid), attUid:src.uid, attDefId:src.defId, targetSide:sideOf(tpid), slotMode, moves:[], swaps:[], hits:picks.map(c=> c.uid)};
    picks.forEach(t=>{
      if(slotMode){
        syncSlots(players[1]); syncSlots(players[2]);
        const edge = Math.max(1, ...[1,2].flatMap(p=> players[p] ? allBoardCards(players[p]).filter(c=> c.hp > 0 && !c.gap).map(c=> Math.abs(c.slot)) : []));
        const opts = []; for(let s = -edge; s <= edge; s++){ if(s === t.slot) continue; const o = allBoardCards(pl).find(c=> c !== t && (c.slot === s || hugeTailOf(c) === s) && c.hp > 0 && !c.gap); if(o && (stuckFast(o) || o.cageOf)) continue;   opts.push(s); }
        if(!opts.length) return;
        const s0 = t.slot, d = opts[Math.floor(rnd()*opts.length)], o = allBoardCards(pl).find(c=> c !== t && c.slot === d) || null;
        t.slot = d; ev.moves.push({uid:t.uid, from:s0, to:d}); if(o){ o.slot = s0; ev.moves.push({uid:o.uid, from:d, to:s0}); } relayoutRow(pl);
      } else {
        const order = physicalRowOrder(pl), i = order.indexOf(t); if(i < 0) return;
        const js = order.map((c, j)=> j).filter(j=> j !== i && order[j] && !stuckFast(order[j]) && !order[j].cageOf); if(!js.length) return;
        const j = js[Math.floor(rnd()*js.length)], o = order[j], L = pl.row.left.length, C = pl.row.center.length;
        order[i] = o; order[j] = t; pl.row.left = order.slice(0, L).reverse(); pl.row.center = order.slice(L, L + C); pl.row.right = order.slice(L + C);
        ev.swaps.push([t.uid, o.uid]);
      }
    });
    if(recordEvents && events) events.push(ev);
    picks.forEach(t=>{ if(t.hp > 0) fireDamageAction(players, sideOf, pid, src.defId, effectsOf(t).flying ? 2 : 1, 'physical', {kind:'card', card:t}, stats, events, {}, src.uid); });
    return ev;
  }
  function avalancheStrike(players, sideOf, pid, src, n, stats, events){
    const tpid = otherId(pid), pl = players[tpid]; if(!pl) return;
    const hit = liveFoesOf(pl).filter(c=> !effectsOf(c).flying && !climbsPast(c, sideOf(tpid), 'avalanche', events));
    if(recordEvents && events) events.push({type:'avalanche', side:sideOf(pid), attUid:src.uid, attDefId:src.defId, targetSide:sideOf(tpid), n, hits:hit.map(c=> c.uid)});
    hit.forEach(c=>{ c.wait = (c.wait||0) + 1; if(recordEvents && events) events.push({type:'statusFx', kind:'avalancheWait', side:sideOf(pid), attDefId:src.defId, attUid:src.uid, targetSide:sideOf(tpid), targetDefId:c.defId, targetUid:c.uid, amount:1});
      fireDamageAction(players, sideOf, pid, src.defId, n, 'cold', {kind:'card', card:c}, stats, events, {}, src.uid); });
  }
  function tsunamiStrike(players, sideOf, pid, src, n, stats, events){
    const tpid = otherId(pid), pl = players[tpid]; if(!pl) return;
    const all = liveFoesOf(pl).filter(c=> !relictOf(c)  ), wet = all.filter(c=> !isTide(c)); let tideStarted = false;
    if(tideStart === null && !permaTide){ tideStart = turnNo; tideStarted = true; }
    if(recordEvents && events) events.push({type:'tsunami', side:sideOf(pid), attUid:src.uid, attDefId:src.defId, targetSide:sideOf(tpid), n, pushed:all.map(c=> c.uid), hits:wet.map(c=> c.uid), tideStarted});
    all.forEach(c=>{ c.wait = (c.wait||0) + 1; if(recordEvents && events) events.push({type:'wash', tsunami:true, side:sideOf(pid), uid:src.uid, defId:src.defId, targetUid:c.uid, targetDefId:c.defId}); });
    wet.forEach(c=> fireDamageAction(players, sideOf, pid, src.defId, n, 'water', {kind:'card', card:c}, stats, events, {}, src.uid));
  }
  function dragonLightningStrike(players, sideOf, pid, att, target, n, stats, events, killCredit){
    const tpid = otherId(pid), pl = players[tpid]; if(!pl || !target || !(n > 0)) return;
    const side = adjacentOf(pl, target).filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf);
    const struck = [target].concat(side.length ? [side[Math.floor(rnd()*side.length)]] : []).filter(c=> c.hp > 0);
    if(recordEvents && events) events.push({type:'dragonLightning', side:sideOf(pid), attUid:att.uid, attDefId:att.defId, targetSide:sideOf(tpid), targetUid:target.uid, uids:struck.map(c=> c.uid), n});
    struck.forEach((c, i)=>{ const dmg = damageCardFlat(c, n, 'magic', att.defId, att.uid);
      ensureStat(stats, sideOf(pid), att.defId).dealt += dmg; ensureStat(stats, sideOf(tpid), c.defId).taken += dmg;
      if(recordEvents && events) events.push({type:'hit', side:sideOf(pid), attDefId:att.defId, attUid:att.uid, targetSide:sideOf(tpid), targetDefId:c.defId, targetUid:c.uid, mods:dnModsFor(c.uid), dmg, dmgType:'magic', ranged:true, dragonLightning:true, jump:i, viaUid: i ? target.uid : undefined});
      if(c.hp <= 0 && killCredit){ if(!killCredit[c.uid]) killCredit[c.uid] = new Set(); killCredit[c.uid].add(statKey(sideOf(pid), att.defId)); } });
  }
  function applyWither(pid, att, t, n, sideOf, events){
    if(!t || !(t.hp > 0) || !(n > 0)) return;
    if(eng36Rel(t, 'wither') === 'immune'){ eng36Ev(t, 'wither', 'immune'); return; }
    t.wither = Math.max(t.wither||0, n); t.witherLeft = 3;
    if(recordEvents && events) events.push({type:'statusFx', kind:'wither', side:sideOf(pid), attDefId:att.defId, attUid:att.uid, targetSide:sideOf(otherId(pid)), targetDefId:t.defId, targetUid:t.uid, amount:n});
  }
  function applyWound(pid, att, t, n, sideOf, events){
    if(!t || !(t.hp > 0) || !(n > 0) || isStructureCard(t)) return;
    t.wound = Math.max(t.wound||0, n); t._woundJustSet = true;
    if(recordEvents && events) events.push({type:'statusFx', kind:'wound', side:sideOf(pid), attDefId:att.defId, attUid:att.uid, targetSide:sideOf(otherId(pid)), targetDefId:t.defId, targetUid:t.uid, amount:t.wound});
  }
  function noHeal(c){ return !!c && (c.wither > 0 || c.wound > 0 || c.decay > 0  ); }
  function applyWitherTicks(players, sideOf, stats, events){
    let any = false;
    coinFirst(players).filter(inUpkeep).forEach(pl=>   upkeepUnitsOf(pl).forEach(c=>{
      if(!(c.wither > 0) || !(c.hp > 0)) return; any = true; const n = eng36Dot(c, 'wither', c.wither);
      c.maxHp = Math.max(0, (c.maxHp||0) - n); c.hp = Math.max(0, Math.min(c.maxHp, c.hp - n)); if(c.hp <= 0) c.fell = true;
      c.witherLeft = Math.max(0, (c.witherLeft||1) - 1); if(!c.witherLeft) c.wither = 0;
      ensureStat(stats, sideOf(pl.id), c.defId).taken += n;
      if(recordEvents && events) events.push({type:'witherTick', side:sideOf(pl.id), defId:c.defId, uid:c.uid, n, left:c.witherLeft});
      settleFalls(players, sideOf, stats, events);
    }));
    if(any) removeDeadCards(players, sideOf, {}, stats, events);
  }
  const EGG_RARITY_ORDER = ['common','uncommon','quest','rare','veryrare','superrare','epic','heroic','unique','questunique','legendary','mythic'];
  function eggPoolFor(def){
    if(def.hatchInto && def.hatchInto.defId) return CARD_DEFS[def.hatchInto.defId] ? [CARD_DEFS[def.hatchInto.defId]] : [];
    const h = def.hatchInto || {}, cap = Math.max(EGG_RARITY_ORDER.indexOf('uncommon'), EGG_RARITY_ORDER.indexOf(def.rarity||'common'));
    const sp = h.species || [], ar = h.archetypes || [];
    return Object.keys(CARD_DEFS).sort().map(k=> CARD_DEFS[k]).filter(d=> d && !d.token && !d.test && !d.pool
      && !d.easterEgg && !(d.source && d.source.kind === 'easteregg')   && !d.hidden && !d.hero &&!d.cardType && !d.field && !d.equip && !d.raid && !d.worldBoss
      && !d.derivedFrom && !d.hatchInto && !(d.effects && d.effects.leader) && (d.attack|0) > 0
      && EGG_RARITY_ORDER.indexOf(d.rarity) >= 0 && EGG_RARITY_ORDER.indexOf(d.rarity) <= cap
      && (h.any || txIsAny(d, sp.concat(ar))));
  }
  function hatchEggCard(players, sideOf, pid, card, stats, events){
    const def = CARD_DEFS[card.defId]; const pool = eggPoolFor(def); if(!pool.length) return null;
    const into = pool[Math.floor(rnd()*pool.length)], from = card.defId;
    card.defId = into.id; card.hp = card.maxHp = into.health; card.atk = card.baseAtk = into.attack; card.wait = 0;
    card.fuse = Number(into.effects && into.effects.dynamite) || 0; card.ffCounters = Math.max(0, Number(into.effects && into.effects.fastForward) || 0);
    card.hatchedFrom = from;
    ensureStat(stats, sideOf(pid), from).hatched = (ensureStat(stats, sideOf(pid), from).hatched||0) + 1;
    if(recordEvents && events) events.push({type:'hatch', side:sideOf(pid), uid:card.uid, fromDefId:from, defId:into.id, hp:card.hp, atk:card.atk});
    applyOnSpawnEffects(players, sideOf, pid, card, stats, events);
    fireSpawnFamilyTriggers(players, sideOf, pid, card, stats, events, 'spawned');
    try{ syncPhaseStats(players, sideOf, events); }catch(e){}
    return into.id;
  }
  function besideOf(pl, t){
    if(!pl || !t) return [];
    if(slotMode && Number.isInteger(t.slot)){ const r = reserveRowOf(pl, t);
      if(r) return [pl.reserve[r - 1][t.slot - 1], pl.reserve[r - 1][t.slot + 1]].filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf);
      return liveFoesOf(pl).filter(c=> c !== t && Number.isInteger(c.slot) && unitSlots(c).some(u=> unitSlots(t).some(v=> Math.abs(u - v) === 1))); }
    const order = physicalRowOrder(pl), i = order.indexOf(t); if(i < 0) return [];
    return [order[i-1], order[i+1]].filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf);
  }
  function adjacentFoesOf(pl, t){ return besideOf(pl, t).concat(frontBehindOf(pl, t).filter(c=> c.hp > 0 && !c.cageOf)); }
  function skillAreaHit(players, sideOf, pid, att, c, n, dmgType, stats, events, tag){
    if(!c || !(c.hp > 0) || !(n > 0) || inRitual(c)) return 0;
    const tpid = otherId(pid), dmg = damageCardFlat(c, n, dmgType, att.defId, att.uid);
    ensureStat(stats, sideOf(pid), att.defId).dealt += dmg; ensureStat(stats, sideOf(tpid), c.defId).taken += dmg;
    if(recordEvents && events) events.push(Object.assign({type:'hit', side:sideOf(pid), attDefId:att.defId, attUid:att.uid, targetSide:sideOf(tpid), targetDefId:c.defId, targetUid:c.uid, mods:dnModsFor(c.uid), dmg, dmgType, ranged:true}, tag || {}));
    if(c.hp > 0){ bleedTick(sideOf, tpid, c, stats, events, 'defend'); runCustomTriggers(players, sideOf, tpid, c, CARD_DEFS[c.defId], 'onAttacked', stats, events); }
    return dmg;
  }
  function fireFireball(players, sideOf, pid, src, n, stats, events, bounced){
    const tpid = otherId(pid), pl = players[tpid]; if(!pl || !src || !(src.hp > 0) || !(n > 0)) return;
    const foes = liveFoesOf(pl);
    if(!foes.length){ if(recordEvents && events) events.push({type:'fireball', side:sideOf(pid), attUid:src.uid, attDefId:src.defId, targetSide:sideOf(tpid), castle:true, uids:[], n, bounced: bounced || undefined});
      fireDamageAction(players, sideOf, pid, src.defId, n, 'heat', {kind:'hq'}, stats, events, null, src.uid); return; }
    const t = foes[Math.floor(rnd()*foes.length)];
    if(!bounced && reflectRoll(t)){
      if(recordEvents && events){ events.push({type:'fireball', side:sideOf(pid), attUid:src.uid, attDefId:src.defId, targetSide:sideOf(tpid), targetUid:t.uid, uids:[], n, reflected:true});
        events.push({type:'reflectShot', side:sideOf(tpid), uid:t.uid, defId:t.defId, targetSide:sideOf(pid), fireball:true}); }
      fireFireball(players, sideOf, tpid, t, n, stats, events, true); return; }
    const hit = [t].concat(besideOf(pl, t));
    if(recordEvents && events) events.push({type:'fireball', side:sideOf(pid), attUid:src.uid, attDefId:src.defId, targetSide:sideOf(tpid), targetUid:t.uid, uids:hit.map(c=> c.uid), n});
    hit.forEach(c=> skillAreaHit(players, sideOf, pid, src, c, n, 'heat', stats, events, {fireball:true}));
  }
  const meteorBurns = [];
  function fireMeteor(players, sideOf, pid, src, n, stats, events){
    const tpid = otherId(pid), pl = players[tpid]; if(!pl || !src || !(src.hp > 0) || !(n > 0)) return;
    const foes = liveFoesOf(pl);
    if(!foes.length){ if(recordEvents && events) events.push({type:'meteor', side:sideOf(pid), attUid:src.uid, attDefId:src.defId, targetSide:sideOf(tpid), castle:true, sideUids:[], n, sideN:0});
      fireDamageAction(players, sideOf, pid, src.defId, n, 'heat', {kind:'hq'}, stats, events, null, src.uid); return; }
    const t = foes[Math.floor(rnd()*foes.length)], side = besideOf(pl, t), sideN = Math.floor(n / 4);
    const burn = {pid:tpid, slot: (slotMode && Number.isInteger(t.slot)) ? t.slot : null, cell: cellKeyOf(players, tpid, t), left:2, side:sideOf(pid), srcDefId:src.defId, srcUid:src.uid, uid:t.uid};
    meteorBurns.push(burn);
    if(recordEvents && events) events.push({type:'meteor', side:sideOf(pid), attUid:src.uid, attDefId:src.defId, targetSide:sideOf(tpid), targetUid:t.uid, sideUids:side.map(c=> c.uid), n, sideN, burn:2, slot:burn.slot});
    skillAreaHit(players, sideOf, pid, src, t, n, 'heat', stats, events, {meteor:true});
    side.forEach(c=> skillAreaHit(players, sideOf, pid, src, c, sideN, 'heat', stats, events, {meteor:true, splash:true}));
  }
  function applyMeteorBurns(players, sideOf, stats, events){
    if(!meteorBurns.length) return; let any = false;
    for(let i = meteorBurns.length - 1; i >= 0; i--){
      const b = meteorBurns[i], pl = players[b.pid]; if(!pl){ meteorBurns.splice(i, 1); continue; } if(!inUpkeep(pl)) continue;
      const c = liveFoesOf(pl).find(x=> b.slot != null ? x.slot === b.slot : cellKeyOf(players, b.pid, x) === b.cell) || null;
      b.left -= 1; let dmg = 0;
      if(c){ dmg = damageCardFlat(c, 2, 'heat', b.srcDefId); ensureStat(stats, sideOf(b.pid), c.defId).taken += dmg; ensureStat(stats, b.side, b.srcDefId).dealt += dmg; any = true; }
      if(recordEvents && events) events.push({type:'meteorBurn', side:b.side, attDefId:b.srcDefId, attUid:b.srcUid, targetSide:sideOf(b.pid), uid: c ? c.uid : null, defId: c ? c.defId : null, dmg, left:b.left, craterUid:b.uid, slot:b.slot, mods: c ? dnModsFor(c.uid) : undefined});
      if(b.left <= 0) meteorBurns.splice(i, 1);
    }
    if(any) removeDeadCards(players, sideOf, {}, stats, events);
  }
  function snackTime(players, sideOf, stats, events, firstAttackerSide){
    const first = firstAttackerSide || 2;
    for(const pid of [first, otherId(first)]){
      const pl = players[pid]; if(!pl || !inUpkeep(pl)) continue;
      for(const c of physicalRowOrder(pl).slice()){
        if(!c || c.gap || !(c.hp > 0) || c.cageOf || (c.wait||0) > 0) continue;
        if(dozing(c) || c.stunned || c.frozen > 0 || c.petrified) continue;
        if(players[1].hq.hp <= 0 || players[2].hq.hp <= 0) return;
        const e = effectsOf(c);
        if(e.banana){ const n = numN(e.banana, 3), hurt = c.hp < c.maxHp && !noHeal(c);
          if(hurt && rnd() < 0.5){ const healed = applyHeal(c, n, sideOf(pid), events);
            if(recordEvents && events) events.push({type:'banana', action:'eat', side:sideOf(pid), uid:c.uid, defId:c.defId, amount:healed, n});
            if(healed > 0) fireHealTriggers(players, sideOf, pid, c, c, healed, stats, events); }
          else { const foes = liveFoesOf(players[otherId(pid)]), t = foes.length ? foes[Math.floor(rnd()*foes.length)] : null;
            if(recordEvents && events) events.push({type:'banana', action:'throw', side:sideOf(pid), uid:c.uid, defId:c.defId, attUid:c.uid, attDefId:c.defId, targetSide:sideOf(otherId(pid)), targetUid: t ? t.uid : null, targetDefId: t ? t.defId : null, castle:!t, n});
            fireDamageAction(players, sideOf, pid, c.defId, n, 'physical', t ? {kind:'card', card:t} : {kind:'hq'}, stats, events, null, c.uid, true);
            removeDeadCards(players, sideOf, {}, stats, events); } }
        if(e.durian && c.hp > 0 && rnd() < 0.5){ c.thornsBonus = (c.thornsBonus||0) + (e.durian === true ? 1 : Math.max(1, Number(e.durian)||1));
          if(recordEvents && events) events.push({type:'durian', side:sideOf(pid), uid:c.uid, defId:c.defId, thorns:(Number(e.thorns)||0) + c.thornsBonus, bonus:c.thornsBonus}); }
        if(e.smokeBomb && c.hp > 0 && rnd() < 0.5) throwSmokeBomb(players, sideOf, pid, c, events);
      }
    }
  }
  function throwSmokeBomb(players, sideOf, pid, c, events){
    const live = p=> physicalRowOrder(players[p]).filter(x=> x && !x.gap && x.hp > 0 && !x.cageOf);
    const allies = live(pid).filter(x=> x.uid !== c.uid), foes = live(otherId(pid)), pool = allies.concat(foes);
    if(!pool.length) return null;
    const t = pool[Math.floor(rnd()*pool.length)], ally = allies.includes(t), tpid = ally ? pid : otherId(pid);
    let effect = 'smoke';
    if(ally){ t.smoke = Math.max(t.smoke||0, 1); t._smokeJustSet = true; }
    else if(effectsOf(t).keenSense || effectsOf(t).sonar) effect = 'none';
    else { effect = 'blind'; t.blind = Math.max(t.blind||0, 1); t._blindJustSet = true; }
    if(recordEvents && events) events.push({type:'smokeBomb', side:sideOf(pid), uid:c.uid, defId:c.defId, attUid:c.uid, attDefId:c.defId, targetSide:sideOf(tpid), targetUid:t.uid, targetDefId:t.defId, ally, effect});
    return t;
  }
  function grantShield(pid, src, c, n, sideOf, events){
    if(!c || !(c.hp > 0) || !(n > 0)) return 0;
    c.shield = (c.shield||0) + n;
    if(recordEvents && events) events.push({type:'statusFx', kind:'unitShield', side:sideOf(pid), attDefId:src ? src.defId : c.defId, attUid:src ? src.uid : c.uid, targetSide:sideOf(pid), targetDefId:c.defId, targetUid:c.uid, amount:n, total:c.shield});
    return n;
  }
  const EN20 = Object.assign({burnRounds:2, burnPerHit:1  , burnDmg:1, rollWait:1, crossHp:2, heavyCrossHp:5, lumberFeastN:3}  , (opts && opts.eng20) || {});
  function en20Ev(card, kind, extra){ if(!recordEvents || !shieldEvents || !card) return; const pid = ownerPidOfCard(card), side = shieldSideOf ? shieldSideOf(pid) : (pid===1 ? 'A' : 'B');
    shieldEvents.push(Object.assign({type:'statusFx', kind, side, attUid:card.uid, attDefId:card.defId, targetSide:side, targetUid:card.uid, targetDefId:card.defId}, extra || {})); }
  function en20Elements(card, y, dmgType, ignite){
    if(!card || card.kind === 'hq' || card.gap || !(y > 0)) return;
    if(dmgType === 'water'){
      if(card.burn > 0){ card.burn = 0; en20Ev(card, 'en20Douse'); }
      if(!(card.hp > 0)) return;
      if(!eng36Lands(card, 'soak')) return;
      if(!(card.water > 0)){ card.water = 1; en20Ev(card, 'en20Soak', {amount: 1, total: 1}); }
      return; }
    if(dmgType !== 'heat') return;
    if(card.frozen > 0 && card.hp > 0){ card.frozen = 0; card._frozenJustSet = false; card.permafrost = 0; en20Ev(card, 'en20Thaw'); }
    if(card.water > 0){ card.water = 0; en20Ev(card, 'en20Dry', {amount: 1, total: 0}); return; }
    if(!ignite || !(card.hp > 0) || resistFactor(card.defId, 'heat') < 1) return;
    if(effectsOf(card).dropRoll){ card.burn = 0; card.wait = (card.wait || 0) + EN20.rollWait; en20Ev(card, 'en20Roll', {amount: EN20.rollWait}); return; }
    const b0 = card.burn || 0; card.burn = b0 + EN20.burnPerHit; en20Ev(card, 'en20Ignite', {amount: EN20.burnPerHit, total: card.burn, fresh: !(b0 > 0) || undefined});
  }
  function eng28Chill(card, y, fromUnit){
    if(!card || card.kind === 'hq' || card.gap || !(y > 0) || !fromUnit || !(card.hp > 0) || card.cageOf) return;
    if(card.burn > 0){ card.burn = 0; en20Ev(card, 'en20Douse'); }
    if(!(card.water > 0) && eng36Lands(card, 'soak')){ card.water = 1; en20Ev(card, 'en20Soak', {amount: 1, total: 1}); }
    if(resistFactor(card.defId, 'cold') < 1 || relictOf(card) || card.frozen > 0) return;
    if(!eng36Lands(card, 'freeze')) return;
    card.frozen = 1; en20Ev(card, 'freeze', {amount: 1, eng28: true});
  }
  function en20BurnTicks(players, sideOf, stats, events){ let any = false;
    coinFirst(players).filter(p=> p && inUpkeep(p)).forEach(pl=>   upkeepUnitsOf(pl).forEach(c=>{
      if(!c || c.gap || !(c.burn > 0) || !(c.hp > 0)) return; any = true;
      if(eng36Rel(c, 'burn') === 'immune'){ c.burn = 0; return; }
      const hp0 = c.hp; damageCardFlat(c, eng36Dot(c, 'burn', EN20.burnDmg)  , 'heat', null, null, {tick: true}); const dmg = Math.max(0, hp0 - c.hp); c.burn = Math.max(0, c.burn - 1);
      ensureStat(stats, sideOf(pl.id), c.defId).taken += dmg;
      if(recordEvents && events) events.push({type:'burnTick', side:sideOf(pl.id), defId:c.defId, uid:c.uid, dmg, left:c.burn, mods:dnModsFor(c.uid)}); settleFalls(players, sideOf, stats, events);   }));
    if(any) removeDeadCards(players, sideOf, {}, stats, events); }
  function dryWeatherNow(){ return !!((field && field.id === 'heatwave' && scorchingOn()) || ashyNow() || sandstormOn()); }
  function en20DryWeather(players, sideOf, events){ if(!dryWeatherNow()) return;
    [1,2].forEach(pid=> players[pid] && upkeepUnitsOf(players[pid]).forEach(c=>{
      if(!c || c.gap || !(c.hp > 0) || !(c.water > 0)) return; c.water = 0;
      if(recordEvents && events) events.push({type:'statusFx', kind:'en20Dry', drain:true, side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId, amount:1, total:0}); })); }
  function rainWets(c){ return !!(field && field.id === 'rain') && !relictOf(c); }
  function wetOnArrive(c){ if(c && c.hp > 0 && !(c.water > 0) && !c.cageOf && !relictOf(c) && (inTheWater(c) || rainWets(c)) && eng36Lands(c, 'soak')) c.water = 1; }
  function en20TideWater(players, sideOf, events){
    const t = getTide();
    [1,2].forEach(pid=> players[pid] && upkeepUnitsOf(players[pid]).forEach(c=>{
      if(!c || c.gap || !(c.hp > 0) || c.cageOf || c.water > 0 || relictOf(c)  ) return;
      const inW = inTheWater(c); if(!inW && !rainWets(c)) return;
      if(!eng36Lands(c, 'soak')) return;
      c.water = 1; if(inW && t != null && c.burn > 0) c.burn = 0;
      if(inW && t != null && recordEvents && events) events.push({type:'statusFx', kind:'en20Soak', tide:t, side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId, amount:1, total:1}); })); }
  function en20HpAfter(hp, maxHpNew, had, now){
    const d = now - had; if(d >= 0) return Math.max(1, Math.min(maxHpNew, hp + d));
    const lost = Math.max(0, had) - Math.max(0, now), debuff = -d - lost;
    return Math.max(1, Math.min(maxHpNew, hp - debuff)); }
  function en20Glean(players, sideOf, pl, c, events){
    let got = 0; const from = [];
    [1,2].forEach(pid=> players[pid] && rowsUnitsOf(players[pid]).forEach(o=>{ if(!o || o === c || o.gap || !(o.sk2Berries > 0)) return; got += o.sk2Berries; from.push({uid:o.uid, n:o.sk2Berries}); o.sk2Berries = 0; }));
    if(!(got > 0)) return 0;
    if(recordEvents && events) events.push({type:'statusFx', kind:'en20Glean', side:sideOf(pl.id), attUid:c.uid, attDefId:c.defId, targetSide:sideOf(pl.id), targetUid:c.uid, targetDefId:c.defId, amount:got, from});
    grantShield(pl.id, c, c, got, sideOf, events); return got; }
  function en20LumberFeast(pl, c, mySide, events){
    const e = effectsOf(c), cap = e.lumberFeast === true ? EN20.lumberFeastN : Math.max(0, Math.round(Number(e.lumberFeast) || 0)), n = Math.min(cap, Math.max(0, Math.floor(pl.lumber || 0)));
    if(!(n > 0)) return 0;
    pl.lumber -= n; c.atk += n; c.baseAtk += n; c.hp += n; c.maxHp += n;
    if(recordEvents && events) events.push({type:'statusFx', kind:'en20LumberFeast', side:mySide, attUid:c.uid, attDefId:c.defId, targetSide:mySide, targetUid:c.uid, targetDefId:c.defId, amount:n, lumber:pl.lumber});
    return n; }
  let windKind = 'normal';
  function en20WindRoll(){ windKind = 'normal'; if(!windNow) return; const cx = Number(rules.crosswind) || 0, hv = Number(rules.heavyWind) || 0;
    const cross = cx > 0 && rnd() < cx, heavy = hv > 0 && rnd() < hv; windKind = cross ? (heavy ? 'heavyCross' : 'cross') : heavy ? 'heavy' : 'normal'; }
  function isCrosswind(){ return windNow && (windKind === 'cross' || windKind === 'heavyCross'); }
  function isHeavyWind(){ return windNow && (windKind === 'heavy' || windKind === 'heavyCross'); }
  function en20CrossSync(players, sideOf, events){
    const want = isCrosswind() ? (windKind === 'heavyCross' ? EN20.heavyCrossHp : EN20.crossHp) : 0;
    [1,2].forEach(pid=> players[pid] && rowsUnitsOf(players[pid]).forEach(c=>{ if(!c || c.gap || !(c.hp > 0)) return;
      const had = c._windHp || 0, now = (want > 0 && isFlyingCard(c) && !ashyNow() && !relictOf(c)  ) ? want : 0; if(had === now) return;
      c.maxHp = Math.max(1, (c.maxHp || c.hp) + now - had); c.hp = en20HpAfter(c.hp, c.maxHp, had, now); c._windHp = now;
      if(now > 0 && recordEvents && events) events.push({type:'statusFx', kind:'crosswind', heavy: windKind === 'heavyCross' || undefined, side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId, amount:now}); })); }
  const WET_SHOCK_PER = 1;
  function inTheWater(c){ if(isTide(c)) return true; return tideRising() && !(isFlyingCard(c) && !ashyNow()); }
  function wetCountOf(c){ return c && c.kind !== 'hq' && c.water > 0 ? 1 : 0; }
  function wetShockBonus(c, dmgType){ return dmgType === 'shock' && !wetChainNow ? wetCountOf(c) * WET_SHOCK_PER : 0; }
  function isWetUnit(c){ return wetCountOf(c) > 0; }
  let wetChainNow = false;
  function wetChainFrom(card, attUid, attDefId){
    if(wetChainNow || !curPlayers) return; const pid = ownerPidOfCard(card), pl = curPlayers[pid]; if(!pl) return;
    const seen = new Set([card]), hits = [], queue = [card];
    while(queue.length){ const at = queue.shift(); adjacentOf(pl, at).forEach(c=>{ if(!c || seen.has(c) || c.gap || !(c.hp > 0) || c.cageOf || !isWetUnit(c)) return; seen.add(c); hits.push(c); queue.push(c); }); }
    if(!hits.length) return hits; wetChainNow = true; const dmgs = [];
    try{ hits.forEach(c=>{ const hp0 = c.hp; damageCardFlat(c, 1, 'shock', attDefId || null, attUid != null ? attUid : null, {wetChain: true}); dmgs.push(Math.max(0, hp0 - c.hp)); }); }
    finally{ wetChainNow = false; }
    if(recordEvents && shieldEvents){ const sd = shieldSideOf ? shieldSideOf(pid) : (pid === 1 ? 'A' : 'B'), od = shieldSideOf ? shieldSideOf(otherId(pid)) : (pid === 1 ? 'B' : 'A');
      shieldEvents.push({type:'statusFx', kind:'wetChain', side:od, attUid: attUid != null ? attUid : null, attDefId: attDefId || null, targetSide:sd, targetUid:card.uid, targetDefId:card.defId, fromUid:card.uid, uids:hits.map(c=> c.uid), dmgs, amount:dmgs.reduce((a, b)=> a + b, 0)}); }
    return hits;
  }
  const SHOCK_ARC = 1; let shockArcNow = false;
  function noShockArc(fn){ const was = shockArcNow; shockArcNow = true; try{ return fn(); } finally{ shockArcNow = was; } }
  function shockArcFrom(card, skip, attUid, attDefId){
    if(shockArcNow || wetChainNow || !curPlayers || !card || card.kind === 'hq') return; const pid = ownerPidOfCard(card), pl = curPlayers[pid]; if(!pl) return;
    const near = adjacentOf(pl, card).filter(c=> c && c !== card && !c.gap && c.hp > 0 && !c.cageOf && !(skip && skip.includes(c))); if(!near.length) return;
    const arc = near[Math.floor(rnd() * near.length)], hp0 = arc.hp, wet = isWetUnit(arc);
    const ev = recordEvents && shieldEvents ? {type:'statusFx', kind:'wetChain', arc:true, wet: wet || undefined, side: shieldSideOf ? shieldSideOf(otherId(pid)) : (pid === 1 ? 'B' : 'A'), attUid: attUid != null ? attUid : null, attDefId: attDefId || null,
      targetSide: shieldSideOf ? shieldSideOf(pid) : (pid === 1 ? 'A' : 'B'), targetUid:card.uid, targetDefId:card.defId, fromUid:card.uid, uids:[arc.uid], dmgs:[0], amount:0} : null;
    if(ev) shieldEvents.push(ev);
    noShockArc(()=> damageCardFlat(arc, SHOCK_ARC, 'shock', attDefId || null, attUid != null ? attUid : null, {shockArc: true}));
    if(ev){ const d = Math.max(0, hp0 - arc.hp); ev.dmgs = [d]; ev.amount = d; }
  }
  function electricityArc(players, sideOf, pid, att, target, n, stats, events, killCredit){
    const tpid = otherId(pid), pl = players[tpid]; if(!pl || !target || !(n > 0)) return;
    const side = adjacentFoesOf(pl, target), arc = side.length ? side[Math.floor(rnd()*side.length)] : null;
    const wetA = arc ? wetCountOf(arc) : 0;
    if(recordEvents && events) events.push({type:'electricity', side:sideOf(pid), attUid:att.uid, attDefId:att.defId, targetSide:sideOf(tpid), targetUid:target.uid, arcUid: arc ? arc.uid : null, n, wetArc:wetA || undefined});
    const credit = c=>{ if(c.hp <= 0 && killCredit){ if(!killCredit[c.uid]) killCredit[c.uid] = new Set(); killCredit[c.uid].add(statKey(sideOf(pid), att.defId)); } };
    if(arc){ noShockArc(()=> skillAreaHit(players, sideOf, pid, att, arc, n, 'shock', stats, events, {electricity:true, arc:true, viaUid:target.uid, wet:wetA || undefined})); credit(arc); }
  }
  function chainLightningStrike(players, sideOf, pid, att, target, n, stats, events, killCredit){
    const tpid = otherId(pid), pl = players[tpid]; if(!pl || !target || !(n > 0)) return;
    const struck = [target], jumps = [];
    for(let k = 0; k < 2; k++){
      const cand = []; struck.forEach(s=> adjacentFoesOf(pl, s).forEach(c=>{ if(!struck.includes(c) && !cand.includes(c)) cand.push(c); }));
      if(!cand.length) break;
      const c = cand[Math.floor(rnd()*cand.length)], via = struck.slice().reverse().find(s=> adjacentFoesOf(pl, s).includes(c)) || target;
      struck.push(c); jumps.push({c, via, wet: wetCountOf(c)});
    }
    if(recordEvents && events) events.push({type:'chainLightning', side:sideOf(pid), attUid:att.uid, attDefId:att.defId, targetSide:sideOf(tpid), targetUid:target.uid, uids:jumps.map(j=> j.c.uid), n});
    jumps.forEach((j, i)=>{ noShockArc(()=> skillAreaHit(players, sideOf, pid, att, j.c, n, 'shock', stats, events, {chainLightning:true, jump:i, viaUid:j.via.uid, wet:j.wet || undefined}));
      if(j.c.hp <= 0 && killCredit){ if(!killCredit[j.c.uid]) killCredit[j.c.uid] = new Set(); killCredit[j.c.uid].add(statKey(sideOf(pid), att.defId)); } });
  }
  function applyOnSpawnEffects(players, sideOf, playerId, boardCard, stats, events){
    if(events){ shieldEvents = events; shieldSideOf = sideOf; }
    { const rdef = CARD_DEFS[boardCard.defId]; if(rdef && rdef.effects && rdef.effects.ritual && !boardCard.ritualBase){ const rp = players[playerId]; boardCard.ritualBase = {p: perishedTotal, d: rp.drawnTotal||0, c: rp.castleDealt||0}; } }
    { const mdef = CARD_DEFS[boardCard.defId]; if(mdef && mdef.effects && mdef.effects.mimic && !boardCard.mimicked) mimicOnArrive(players, sideOf, playerId, boardCard, events); }
    crownOnArrive(players, sideOf, playerId, boardCard, events);
    const def = CARD_DEFS[boardCard.defId];
    if(def && def.effects && def.effects.castDarkness) noteDarkCast(players, sideOf, events, boardCard, playerId);
    if(rules.freezing && boardCard.hp > 0 && !(boardCard.frozen > 0) && resistFactor(boardCard.defId, 'cold') >= 1 && !relictOf(boardCard)   && eng36Lands(boardCard, 'freeze')  ){ boardCard.frozen = 1;
      if(recordEvents && events) events.push({type:'fieldTick', field:'freezing', side:sideOf(playerId), uid:boardCard.uid, defId:boardCard.defId, freeze:1}); }
    wetOnArrive(boardCard);
    if(!def.effects) return;
    const pl = players[playerId];
    const mySide = sideOf(playerId);
    if(def.effects.lumberFeast) en20LumberFeast(pl, boardCard, mySide, events);
    if(def.effects.penance || def.effects.bloodTithe) devilryPayments(players, sideOf, playerId, boardCard, stats, events);
    if(def.effects.amore) amoreOnArrive(players, sideOf, playerId, boardCard, events);
    if(def.effects.dismantle) eqDismantle(players, sideOf, playerId, boardCard, events);
    if(def.effects.lightning){
      const foes = allBoardCards(players[otherId(playerId)]).filter(c=> c.hp>0 && !c.cageOf);
      const amt = (Number(def.effects.lightning)||0) + Math.floor(prayerOf(pl) / 4);
      const target = foes.length ? {kind:'card', card: foes[Math.floor(rnd()*foes.length)]} : {kind:'hq'};
      if(recordEvents && events) events.push({type:'statusFx', kind:'lightning', side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, amount:amt, targetSide:sideOf(otherId(playerId)), targetUid: target.kind === 'card' ? target.card.uid : null, targetDefId: target.kind === 'card' ? target.card.defId : null});
      const ev0 = events ? events.length : 0;
      fireDamageAction(players, sideOf, playerId, boardCard.defId, amt, 'shock', target, stats, events, {}, boardCard.uid);
      if(recordEvents && events) for(let i = ev0; i < events.length; i++){ const e = events[i]; if(e && (e.type === 'hit' || e.type === 'hitHQ' || e.type === 'evaded') && e.attUid === boardCard.uid){ e.skyBolt = true; if(!e.dmgType) e.dmgType = 'shock'; break; } }
    }
    if(def.effects.poisonGas || def.effects.absoluteZero || def.effects.trap) w2OnArrive(players, sideOf, playerId, boardCard, stats, events);
    if(def.effects.tornado) tornadoStrike(players, sideOf, playerId, boardCard, Math.min(8, numN(def.effects.tornado, 1)), stats, events);
    if(def.effects.avalanche) avalancheStrike(players, sideOf, playerId, boardCard, numN(def.effects.avalanche, 1), stats, events);
    if(def.effects.tsunami) tsunamiStrike(players, sideOf, playerId, boardCard, numN(def.effects.tsunami, 1), stats, events);
    if(def.effects.fieldBreaker) fieldBreak(sideOf, playerId, boardCard, Math.max(1, numN(def.effects.fieldBreaker, 2)), events);
    if(def.effects.rainmaker){ const rr = Math.max(1, Number(def.effects.rainmaker)||3); setField('rain', rr, mySide); if(recordEvents && events) events.push({type:'fieldSet', side:mySide, defId:boardCard.defId, field:'rain', rounds:rr, rainmaker:true}); }
    if(def.effects.fortification) sk2Fortify(players, sideOf, playerId, boardCard, stats, events);
    if(def.effects.fortify) fortifyBramble(players, sideOf, playerId, boardCard, events);
    if(def.effects.unfortify) fortifyBramble(players, sideOf, playerId, boardCard, events, true);
    if(def.effects.grantSkill) eng27Grant(players, sideOf, playerId, boardCard, events);
    if(def.effects.hype) eng27Hype(players, sideOf, playerId, boardCard, stats, events);
    if(def.effects.bulwark) bulwarkRaise(players, sideOf, playerId, boardCard, stats, events);
    { const bn = bountyOf(def); if(bn > 0){ const got = addLumber(pl, bn);
      ensureStat(stats, mySide, boardCard.defId).lumberGenerated += got;
      if(recordEvents && events) events.push({type:'lumber', side:mySide, defId:boardCard.defId, uid:boardCard.uid, amount:got, cause:'bounty'}); } }
    if(def.effects.onSpawnGold){
      addLumber(pl, def.effects.onSpawnGold);
      ensureStat(stats, mySide, boardCard.defId).lumberGenerated += def.effects.onSpawnGold;
      if(recordEvents && events) events.push({type:'lumber', side:mySide, defId:boardCard.defId, uid:boardCard.uid, amount:def.effects.onSpawnGold});
    }
    if(def.effects.onSpawnGrace){
      pl.grace += def.effects.onSpawnGrace;
      ensureStat(stats, mySide, boardCard.defId).graceGenerated += def.effects.onSpawnGrace;
      if(recordEvents && events) events.push({type:'grace', side:mySide, defId:boardCard.defId, uid:boardCard.uid, amount:def.effects.onSpawnGrace});
    }
    if(def.effects.onSpawnDevilry){
      pl.devilry += def.effects.onSpawnDevilry;
      ensureStat(stats, mySide, boardCard.defId).devilryGenerated += def.effects.onSpawnDevilry;
      if(recordEvents && events) events.push({type:'devilry', side:mySide, defId:boardCard.defId, uid:boardCard.uid, amount:def.effects.onSpawnDevilry});
    }
    if(def.effects.converge && !(boardCard.wait > 0)) convergeBoard(players, sideOf, playerId, boardCard, def.effects.converge === true ? 'enemy' : def.effects.converge, events);
    if(def.effects.missile && def.effects.missile.trigger==='onSpawn'){
      fireMissile(players, sideOf, playerId, boardCard, def.effects.missile, stats, events);
    }
    if(def.effects.render && def.effects.render.trigger==='onSpawn'){
      fireRender(players, sideOf, playerId, boardCard, def.effects.render, stats, events);
    }
    if(def.effects.gash){
      fireGash(players, sideOf, playerId, boardCard, def.effects.gash, stats, events);
    }
    if(def.effects.rally){
      const rn = def.effects.rally === true ? 1 : Math.max(0, Number(def.effects.rally) || 0), got = rallyUp(players, playerId, boardCard, rn);
      if(recordEvents && events) events.push({type:'rally', side:mySide, defId:boardCard.defId, uid:boardCard.uid, amount:rn, uids:got});
    }
    if(def.effects.earthquake){
      fireEarthquake(players, sideOf, playerId, boardCard, def.effects.earthquake, stats, events);
    }
    if(def.effects.skyfall){
      fireMissile(players, sideOf, playerId, boardCard, {amount:def.effects.skyfall, dmgType:'physical'}, stats, events, true);
    }
    if(def.effects.pounce && !((tileGrantOf(boardCard, playerId) || {}).pounce === false)){
      const pScale = def.effects.pounce === 'attack' || def.effects.pounce === 'health' ? def.effects.pounce : null;
      let pAmt = pScale === 'attack' ? Math.max(0, effAtk(boardCard)) : pScale === 'health' ? Math.max(0, boardCard.hp|0) : (Number(def.effects.pounce)||0);
      if(pAmt > 0 || canopyPounceBonus()){ pAmt += canopyPounceBonus(); if(rules.tallGrass && !quietOn()) pAmt *= 2; }
      boardCard.pounceN = pAmt;
      boardCard.pounceSpent = true;
      const pev = {type:'pounce', side:sideOf(playerId), defId:boardCard.defId, uid:boardCard.uid, amount:pAmt, scale:pScale, targetSide:sideOf(otherId(playerId))};
      if(recordEvents && events) events.push(pev);
      const foes = allBoardCards(players[otherId(playerId)]).filter(c=> c.hp>0 && !c.cageOf);
      let near = null; try{ near = arrowTargetOf(players, playerId, boardCard); }catch(e){ near = null; }
      if(near && (near.cageOf || !(near.hp > 0))) near = null;
      let target = foes.length ? {kind:'card', card: near || foes[Math.floor(rnd()*foes.length)]} : {kind:'hq'};
      if(slotMode && Number.isInteger(boardCard.slot) && !reserveRowOf(players[playerId], boardCard)){ const foePl = players[otherId(playerId)], sl = boardCard.slot;
        const at = k=>{ const x = frontCardAt(foePl, k); return x && !x.cageOf && x.hp > 0 && !x.gap ? x : null; };
        const mid = at(sl), side = [at(sl - 1), at(sl + 1)].filter(Boolean);
        const pick = mid || (side.length === 2 ? side[Math.floor(rnd() * 2) % 2] : side[0] || null);
        target = pick ? {kind:'card', card: pick} : {kind:'hq'}; }
      if(target.kind==='card'){ const sh = shieldCall(players[otherId(playerId)], target.card); if(sh) target = {kind:'card', card:sh}; }
      if(target.kind==='card'){ pev.targetUid = target.card.uid; pev.targetDefId = target.card.defId; }
      bleedTick(sideOf, playerId, boardCard, stats, events, 'skill');
      const pn0 = events ? events.length : 0;
      const pDealt0 = ensureStat(stats, sideOf(playerId), boardCard.defId).dealt;
      const pHit = fireDamageAction(players, sideOf, playerId, boardCard.defId, pAmt, 'physical', target, stats, events, null, boardCard.uid);
      if(pHit && pAmt > 0) eng34MeleeHit(players, sideOf, playerId, boardCard, pHit, ensureStat(stats, sideOf(playerId), boardCard.defId).dealt - pDealt0, events, null, 'pounce', ENG34_SPITE_DONE, {stats});
      if(events) for(let i = pn0; i < events.length; i++){ const t = events[i].type; if((t==='hit' || t==='hitHQ' || t==='evaded') && events[i].attUid===boardCard.uid){ events[i].pounce = true; events[i].ranged = false; break; } }
    }
    noteTideCard(def);
    if(def.effects.twin && !boardCard.isTwin && !quietStills(boardCard, sideOf(playerId), events, 'twin')){ const t = spawnBeside(players, sideOf, playerId, boardCard, twinDefOf(boardCard.defId), stats, events, 'twin');
      if(t){ t.isTwin = true; t.atk = boardCard.atk; t.baseAtk = boardCard.baseAtk; t.hp = boardCard.hp; t.maxHp = boardCard.maxHp; t.wait = boardCard.wait; } }
    if(Number(def.effects.sprout) > 0 || def.effects.sprout === true){ const n = def.effects.sprout === true ? 1 : Math.min(6, Number(def.effects.sprout)||0);
      for(let k = 0; k < n; k++){ if(!spawnBeside(players, sideOf, playerId, boardCard, GROWTH_TOKEN, stats, events, 'sprout')) break; } }
    if(Number(def.effects.brood) > 0 || def.effects.brood === true){ const n = def.effects.brood === true ? 1 : Math.min(6, Number(def.effects.brood)||0), bid = broodDefOf(boardCard.defId);
      for(let k = 0; k < n; k++){ if(!spawnBeside(players, sideOf, playerId, boardCard, bid, stats, events, 'brood')) break; } }
    if(Number(def.effects.offspring) > 0 || def.effects.offspring === true){ const n = def.effects.offspring === true ? 1 : Math.min(6, Number(def.effects.offspring)||0), oid = offspringDefOf(boardCard.defId);
      if(oid && (pl.lumber || 0) >= 1){ pl.lumber -= 1; for(let k = 0; k < n; k++){ if(!spawnBeside(players, sideOf, playerId, boardCard, oid, stats, events, 'offspring')) break; } } }
    if(def.effects.moonpull && tideInNow() && recordEvents && events) events.push({type:'tide', tide:getTide(), round:turnNo, moonpull:true, side:mySide, defId:boardCard.defId, uid:boardCard.uid});
    if(def.effects.rocket && !(boardCard.wait > 0) && !boardCard._readyAtPlay) fireRocket(players, sideOf, playerId, boardCard, Number(def.effects.rocket === true ? 1 : def.effects.rocket)||1, stats, events);
    if(def.effects.shield) grantShield(playerId, boardCard, boardCard, numN(def.effects.shield, 1), sideOf, events);
    if(def.effects.fireball && !(boardCard.wait > 0) && !boardCard._readyAtPlay) fireFireball(players, sideOf, playerId, boardCard, numN(def.effects.fireball, 15), stats, events);
    if(def.effects.meteor && !(boardCard.wait > 0) && !boardCard._readyAtPlay) fireMeteor(players, sideOf, playerId, boardCard, numN(def.effects.meteor, 20), stats, events);
    if(def.effects.chilli && !(boardCard.wait > 0) && !boardCard._readyAtPlay) eatChilli(sideOf, playerId, boardCard, numN(def.effects.chilli, 2), events);
    runCustomTriggers(players, sideOf, playerId, boardCard, def, 'onSpawn', stats, events);
    if(boardCard.fromHand){ delete boardCard.fromHand; if(boardCard.hp > 0) runCustomTriggers(players, sideOf, playerId, boardCard, def, 'onPlay', stats, events); }
  }
  function helmetDeflects(target, side, events){
    const c = target && target.kind === 'card' ? target.card : null; if(!c || !(c.hp > 0)) return false;
    const e = (CARD_DEFS[c.defId]||{}).effects || {}; if(!e.helmet || c.helmetGone || rnd() >= 0.5) return false;
    c.helmetGone = true;
    if(recordEvents && events) events.push({type:'deflect', side, uid:c.uid, defId:c.defId, helmetGone:true});
    return true;
  }
  function fireDynamite(players, sideOf, ownerId, card, stats, events){
    const pl = players[ownerId], enemy = players[otherId(ownerId)], dmg = Number(((CARD_DEFS[card.defId]||{}).effects||{}).dynamiteDmg) || 5;
    let mine = [], theirs = [];
    if(slotMode){ const s0 = card.slot; mine = surroundingOwnOf(pl, card);   theirs = allBoardCards(enemy).filter(c=> c.hp > 0 && Number.isInteger(c.slot) && Math.abs(-c.slot - s0) <= 1); }
    else { const order = physicalRowOrder(pl), i = order.indexOf(card); mine = [order[i-1], order[i+1]].filter(c=> c && c.hp > 0);
      const opp = opposingCardOf(players, ownerId, card); if(opp){ const eo = physicalRowOrder(enemy), j = eo.indexOf(opp.card); theirs = [eo[j-1], opp.card, eo[j+1]].filter(c=> c && c.hp > 0); } }
    if(recordEvents && events) events.push({type:'dynamite', side:sideOf(ownerId), defId:card.defId, uid:card.uid, amount:dmg, hits: mine.length + theirs.length});
    theirs.concat(mine).forEach(c=> fireDamageAction(players, sideOf, ownerId, card.defId, dmg, 'heat', {kind:'card', card:c}, stats, events, null, card.uid));
  }
  function eatChilli(sideOf, ownerId, card, n, events){
    if(!card || card._chilliEaten || !(card.hp > 0) || !(n > 0)) return; card._chilliEaten = true;
    card.chilli = n; card.atk += n; card.baseAtk = (card.baseAtk||0) + n;
    if(recordEvents && events) events.push({type:'statusFx', kind:'chilli', side:sideOf(ownerId), attDefId:card.defId, attUid:card.uid, targetSide:sideOf(ownerId), targetDefId:card.defId, targetUid:card.uid, amount:n});
  }
  function fireRocket(players, sideOf, ownerId, card, amount, stats, events){
    if(card._rocketFired) return; card._rocketFired = true;
    const enemy = players[otherId(ownerId)];
    const live = allBoardCards(enemy).filter(c=> c.hp > 0 && !c.cageOf);
    if(recordEvents && events) events.push({type:'statusFx', kind:'rocket', side:sideOf(ownerId), attDefId:card.defId, attUid:card.uid, targetSide:sideOf(otherId(ownerId)), amount});
    if(!live.length){ fireDamageAction(players, sideOf, ownerId, card.defId, amount, 'heat', {kind:'hq'}, stats, events, null, card.uid); return; }
    const top = Math.max(...live.map(c=> effAtk(c))), best = live.filter(c=> effAtk(c) === top), t = best[Math.floor(rnd()*best.length)];
    let side = [];
    if(slotMode){ side = live.filter(c=> c !== t && Number.isInteger(c.slot) && Math.abs(c.slot - t.slot) === 1); }
    else { const order = physicalRowOrder(enemy), i = order.indexOf(t); side = [order[i-1], order[i+1]].filter(c=> c && c.hp > 0); }
    shotBounced = false;
    fireDamageAction(players, sideOf, ownerId, card.defId, amount, 'heat', {kind:'card', card:t}, stats, events, null, card.uid, true);
    if(shotBounced){ shotBounced = false; return; }
    side.forEach(c=>{ if(c.hp > 0) fireDamageAction(players, sideOf, ownerId, card.defId, 1, 'heat', {kind:'card', card:c}, stats, events, null, card.uid); });
  }
  function fireLandslide(players, sideOf, ownerId, card, amount, stats, events){
    const enemy = players[otherId(ownerId)];
    let cols = [];
    if(slotMode){ const s0 = card.slot; cols = allBoardCards(enemy).filter(c=> c.hp > 0 && Number.isInteger(c.slot) && Math.abs(c.slot - s0) <= 1); }
    else { const opp = opposingCardOf(players, ownerId, card); if(opp){ const order = physicalRowOrder(enemy), i = order.indexOf(opp.card); cols = [order[i-1], opp.card, order[i+1]].filter(c=> c && c.hp > 0); } }
    if(recordEvents && events) events.push({type:'earthquake', side:sideOf(ownerId), defId:card.defId, uid:card.uid, amount, landslide:true});
    cols.forEach(c=>{ const d = CARD_DEFS[c.defId]; if((d && d.effects && d.effects.flying) || climbsPast(c, sideOf(otherId(ownerId)), 'landslide', events)) return;
      fireDamageAction(players, sideOf, ownerId, card.defId, amount, 'physical', {kind:'card', card:c}, stats, events, null, card.uid); });
  }
  function fireEarthquake(players, sideOf, ownerId, attCard, amount, stats, events){
    const enemy = players[otherId(ownerId)];
    if(bleedTick(sideOf, ownerId, attCard, stats, events, 'skill')) return;
    if(recordEvents && events) events.push({type:'earthquake', side:sideOf(ownerId), defId:attCard.defId, uid:attCard.uid, amount});
    const grounded = (c, pid)=>{ const cDef = CARD_DEFS[c.defId]; return c.hp > 0 && !(cDef && cDef.effects && cDef.effects.flying) && !climbsPast(c, sideOf(pid), 'earthquake', events); };
    ['left','center','right'].forEach(side=> enemy.row[side].slice().forEach(c=>{
      if(!grounded(c, otherId(ownerId))) return;
      const before = events ? events.length : 0;
      fireDamageAction(players, sideOf, ownerId, attCard.defId, amount, 'physical', {kind:'card', card:c}, stats, events, null, attCard.uid);
      if(recordEvents && events) for(let i = before; i < events.length; i++) if(events[i].type==='hit' || events[i].type==='evaded') events[i].quake = true;
    }));
    const own = players[ownerId];
    ['left','center','right'].forEach(side=> own.row[side].slice().forEach(c=>{
      if(c === attCard || !grounded(c, ownerId)) return;
      const r = damageCard(c, amount, 'physical', null);
      ensureStat(stats, sideOf(ownerId), c.defId).taken += r.dmg;
      if(recordEvents && events) events.push({type:'hit', side:sideOf(ownerId), attDefId:attCard.defId, attUid:attCard.uid, targetSide:sideOf(ownerId), targetDefId:c.defId, targetUid:c.uid, mods:dnModsFor(c.uid), dmg:r.dmg, dmgType:'physical', armorBlocked:r.armorBlocked, armorSoaked:r.armorSoaked||0, friendly:true, quake:true});
    }));
  }
  const BOLT_ELEMENTS = {
    fireBolt:   {element:'fire',   dmgType:'heat'},
    acidBolt:   {element:'acid',   dmgType:'acid',     pierce:true, structMult:2},
    poisonBolt: {element:'poison', dmgType:'poison',   status:'poison', noDamage:true},
    iceBolt:    {element:'ice',    dmgType:'cold',     status:'freezeCounter'},
    shockBolt:  {element:'shock',  dmgType:'shock',    status:'shock'},
    waterBolt:  {element:'water',  dmgType:'water'},
  };
  const POWDERS = {
    sleepPowder:  {element:'sleep',  status:'sleep'},
    poisonPowder: {element:'poison', status:'poison', dmgType:'poison'},
    paralysisPowder: {element:'paralysis', status:'stun'},
  };
  const POWDER_KEYS = Object.keys(POWDERS);
  function powderFront3(players, pid, c){
    const myCols = combatColumnsOf(players[pid]), enemyCols = ritualOut(combatColumnsOf(players[otherId(pid)]));
    let myCol = null; Object.keys(myCols).forEach(k=>{ const e = myCols[k]; if(e.kind === 'card' && e.card.uid === c.uid) myCol = Number(k); });
    if(myCol === null && slotMode && Number.isInteger(c.slot) && reserveRowOf(players[pid], c)) myCol = c.slot;
    if(myCol === null) return [];
    const L = prongLanes(myCols, enemyCols, myCol), out = [];
    (L.integer ? [L.at(0), L.left, L.right] : [L.left, L.right]).forEach(col=>{ const en = col != null ? enemyCols[col] : null, u = en && en.kind === 'card' ? en.card : null;
      if(u && u.hp > 0 && !u.gap && !u.cageOf && !out.includes(u)) out.push(u); });
    return out;
  }
  const SKNEW1_BLAST = {blast:'iceBolt', fireBlast:'fireBolt', waterBlast:'waterBolt', poisonBlast:'poisonBolt', shockBlast:'shockBolt'}, SKNEW1_BLAST_KEYS = Object.keys(SKNEW1_BLAST);
  function applyShotStatus(kind, n, c, src, side, tSide, events, aStat){
    if(!c || !(c.hp > 0)) return;
    const fx = (k, amount, total)=>{ if(recordEvents && events) events.push({type:'statusFx', kind:k, side, attDefId:src.defId, attUid:src.uid, targetSide:tSide, targetDefId:c.defId, targetUid:c.uid, amount, total}); };
    if(kind === 'corrode'){ if(!eng36Lands(c, 'corrode')) return;   fx('corrode', 1, corrodeOn(c, 1))  ; if(c.equipment) eq2Wear(c, EQ2_DEF.corrodeWear, 'corrode'); }
    else if(kind === 'sleep'){ if(dozing(c)) return;
      if(effectsOf(c).wakeful){ fx('wakeful'); return; } if(!eng36Lands(c, 'sleep')) return;
      c.asleep = n; c._asleepJustSet = true; if(recordEvents && events) events.push({type:'statusFx', kind:'sleep', side, attDefId:src.defId, attUid:src.uid, targetSide:tSide, targetDefId:c.defId, targetUid:c.uid, amount:n, left:c.asleep, powder:true}); }
    else if(kind === 'stun'){ if(c.stunned) return; if(!eng36Lands(c, 'stun')) return;
      c.stunned = n; c._stunnedJustSet = true; if(recordEvents && events) events.push({type:'statusFx', kind:'stunOnHit', side, attDefId:src.defId, attUid:src.uid, targetSide:tSide, targetDefId:c.defId, targetUid:c.uid, amount:n, powder:true}); }
    else if(kind === 'bleed'){ if(isGhost(c)) return; c.bleed = (c.bleed||0) + n; fx('bleed', n, c.bleed); }
    else if(kind === 'poison'){ if(poisonProof(c)) return; c.poison = (c.poison||0) + n;   if(aStat) aStat.poisonApplied = (aStat.poisonApplied||0) + n; fx('poison', n); }
    else if(kind === 'freezeCounter'){ if(c.frozen > 0 || resistFactor(c.defId, 'cold') === 0 || rnd() >= 0.5 || !eng36Lands(c, 'freeze')  ) return; c.frozen = 1; fx('freeze', 1); }
    else if(kind === 'shock'){ if(!eng36Lands(c, 'shock')) return;   c.shocked = Math.max(c.shocked||0, 1); c._shockedJustSet = true; fx('shock', 1); }
    else if(kind === 'pin'){ if(!bolaPinnable(c)) return; c.pinDown = 1; c._pinDownJustSet = true; fx('pinDown', 1); }
    else if(kind === 'lasso'){ if(!lassoable(c) || lassoHolding(src)) return; c.lassoed = 1; c.lassoBy = src.uid; src.lassoing = c.uid; fx('lasso', 1); }
  }
  function lassoable(c){ return !!c && c.hp > 0 && !(c.lassoed > 0) && !c.cageOf && !isStructureCard(c); }
  function liveByUid(uid){ if(uid == null || !curPlayers) return null; for(const pid of [1, 2]){ const pl = curPlayers[pid]; if(!pl) continue; const f = upkeepUnitsOf(pl).find(x=> x && x.uid === uid && x.hp > 0 && !x.gap); if(f) return f; } return null; }
  function lassoHeld(c){ if(!(c && c.lassoed > 0)) return false; const by = liveByUid(c.lassoBy); return !!(by && by.lassoing === c.uid); }
  function lassoHolding(c){ if(!(c && c.lassoing != null)) return false; const t = liveByUid(c.lassoing); return !!(t && t.lassoed > 0 && t.lassoBy === c.uid); }
  function heldFast(c){ return !!c && (c.pinDown > 0 || lassoHeld(c)); }
  function lassoSweep(players, sideOf, events){ const prev = curPlayers; curPlayers = players || curPlayers;
    try{ [1, 2].forEach(pid=>{ const pl = players && players[pid]; if(!pl) return; upkeepUnitsOf(pl).forEach(c=>{ if(!c) return;
      if(c.lassoed > 0 && !lassoHeld(c)){ c.lassoed = 0; c.lassoBy = null; if(recordEvents && events) events.push({type:'statusEnd', status:'lassoed', side:sideOf(pid), uid:c.uid, defId:c.defId}); }
      if(c.lassoing != null && !lassoHolding(c)) c.lassoing = null; }); }); } finally { curPlayers = prev; } }
  function bolaPinnable(c){ return !!c && c.hp > 0 && !(c.pinDown > 0) && !c.cageOf && !isStructureCard(c) && !(c.pinFreed != null && c.pinFreed >= turnNo - 1); }
  function bolaPinSpend(c){ if(!(c && c.pinDown > 0)) return false; c.pinDown = 0; c._pinDownJustSet = false; c.pinFreed = turnNo; return true; }
  const SHOT_KEYS = ['arrow', 'fireArrow', 'iceArrow', 'twinShot', 'volley', 'spitfire', 'snipe', 'bola'  , 'lasso'  , 'serratedArrow', 'poisonArrow'  ].concat(Object.keys(BOLT_ELEMENTS), POWDER_KEYS  , SKNEW1_BLAST_KEYS  );
  const BOLT_SHOT_KEYS = Object.keys(BOLT_ELEMENTS).concat('spitfire', SKNEW1_BLAST_KEYS);
  const shotKeysOf = fam=> fam === 'bolt' ? BOLT_SHOT_KEYS : fam === 'powder' ? POWDER_KEYS : fam === 'arrow' ? SHOT_KEYS.filter(k=> !BOLT_SHOT_KEYS.includes(k) && !POWDER_KEYS.includes(k)) : SHOT_KEYS;
  function hasShotSkill(c, fam){ const fx = effectsOf(c); return shotKeysOf(fam).some(k=> fx[k] && !(Number(fx[k]) < 0) && !(k === 'lasso' && c && c.lassoUsed)); }
  function fireArrowVolley(players, sideOf, stats, events){
    let fired = false; const kc = {};
    [1,2].forEach(pid=>{
      if(passAttackerIds && !passAttackerIds.includes(pid)) return;
      const pl = players[pid]; if(!pl) return;
      [...pl.row.left, ...pl.row.center, ...pl.row.right].forEach(c=>{ if(fireShotsOf(players, sideOf, pid, c, stats, events, kc)) fired = true; });
    });
    if(fired) removeDeadCards(players, sideOf, kc, stats, events);
  }
  function fireShotsOf(players, sideOf, pid, c, stats, events, killCredit, fam){
    killCredit = killCredit || {}; const wantA = !fam || fam === 'arrow', wantB = !fam || fam === 'bolt', wantP = !fam || fam === 'powder';
    let fired = false;
    {
      const pl = players[pid]; if(!pl) return false;
      const enemy = players[otherId(pid)]; if(!enemy) return false;
      {
        if(!c || c.hp<=0 || c.wait>0 || c.stunned || c.frozen>0 || dozing(c) || c.cageOf) return false;
        if(passOnlyUid && c.uid !== passOnlyUid) return false;
        const def = CARD_DEFS[c.defId]; const fx = def && def.effects; if(!fx) return false;
        if(hasShotSkill(c, fam) && confusedFumbles(c, sideOf(pid), events, 'shot')) return false;
        const shots = [];
        const fletch = (pl.perks && pl.perks.fletcher) ? 1 : 0;
        const eng40IsArrow = sh=> !sh.bolt && !sh.bola && !sh.lasso && !sh.spitfire && !sh.powder  ;
        const fl17 = eng34FletchOf(pl);
        if(wantA && fx.arrow > 0){ const nA = flurryN(fx.arrowCount)  ; for(let k = 0; k < nA; k++) shots.push({amount: fx.arrow + fletch, dmgType: 'physical', fire: false, nth: k || undefined, at: fx.arrowBramble ? 'hq' : undefined  , tip: en7ShotTip(fx, 'arrow')  }); }
        if(wantA && fx.fireArrow > 0) shots.push({amount: fx.fireArrow, dmgType: 'heat', fire: true, at: fx.fireArrowBramble ? 'hq' : undefined  , tip: en7ShotTip(fx, 'fireArrow')  });
        if(wantA && Number(fx.iceArrow) > 0) shots.push({amount: Number(fx.iceArrow), dmgType: 'cold', ice: true, status: 'freezeCounter'});
        if(wantA && Number(fx.serratedArrow) > 0) shots.push({amount: Number(fx.serratedArrow), n: 1, dmgType: 'physical', serrated: true, status: 'bleed'});
        if(wantA && Number(fx.poisonArrow) > 0) shots.push({amount: Number(fx.poisonArrow), dmgType: 'poison', poisonArrow: true});
        if(wantA && Number(fx.bola) > 0) shots.push({amount: Number(fx.bola), dmgType: 'physical', bola: true, status: 'pin'});
        if(wantA && Number(fx.lasso) > 0 && !c.lassoUsed){ c.lassoUsed = true; shots.push({amount: Number(fx.lasso), dmgType: 'physical', lasso: true, status: 'lasso'}); }
        if(wantA && Number(fx.twinShot) > 0){ const foes = liveFoesOf(enemy); const pool = foes.slice(), picks = [];
          while(picks.length < 2 && pool.length) picks.push(pool.splice(Math.floor(rnd()*pool.length), 1)[0]);
          if(picks.length === 1) picks.push(picks[0]);
          const nTw = quietStills(c, sideOf(pid), events, 'twinShot') ? 1 : 2;
          for(let k = 0; k < nTw; k++) shots.push({amount: Number(fx.twinShot), dmgType: 'physical', twin: true, at: picks[k] || 'hq'}); }
        if(wantA && Number(fx.volley) > 0){ c.volleyClock = (c.volleyClock||0) + 1;
          if(c.volleyClock % 2 === 1){ const foes = liveFoesOf(enemy);
            (foes.length ? foes : ['hq']).forEach(t=> shots.push({amount: Number(fx.volley), dmgType: 'physical', volley: true, at: t})); } }
        Object.keys(BOLT_ELEMENTS).forEach(k=>{ const n = Number(fx[k]) || (fx[k] === true ? 1 : 0); if(!wantB || !(n > 0)) return; const B = BOLT_ELEMENTS[k];
          shots.push({amount: B.noDamage ? 0 : n, n, dmgType: B.dmgType, bolt: B.element, status: B.status, boltKey: k, pierce: B.pierce, structMult: B.structMult  , at: (k === 'fireBolt' && fx.fireBoltBramble) ? 'hq' : undefined  , tip: k === 'fireBolt' ? en7ShotTip(fx, 'fireBolt') : null  }); });
        if(wantB) SKNEW1_BLAST_KEYS.forEach(k=>{ const n = Number(fx[k]) || (fx[k] === true ? 1 : 0); if(!(n > 0)) return; c.blastClock = c.blastClock || {};
          c.blastClock[k] = (c.blastClock[k] || 0) + 1; if(c.blastClock[k] % SKNEW1.blastEvery !== 0) return; const B = BOLT_ELEMENTS[SKNEW1_BLAST[k]];
          const base = {amount: B.noDamage ? 0 : n, n, dmgType: B.dmgType, bolt: B.element, status: B.status, boltKey: k, blast: true};
          const opp = opposingCardOf(players, pid, c), aim = (opp && opp.card && opp.card.hp > 0) ? opp.card : arrowTargetOf(players, pid, c);
          if(!aim){ shots.push(Object.assign({}, base, {at: 'hq'})); return; }
          shots.push(Object.assign({}, base, {at: aim})); besideOf(enemy, aim).filter(x=> x && x.hp > 0 && !x.cageOf).forEach(x=> shots.push(Object.assign({}, base, {at: x, noPull: true}))); });
        if(wantB && fx.spitfire){ const foes = liveFoesOf(enemy).filter(x=> !isInvisible(x, c)), n = w2N(def, 'spitfire');
          shots.push({amount:n, n, dmgType:'heat', bolt:'fire', boltKey:'spitfire', spitfire:true, at: foes.length ? foes[Math.floor(rnd()*foes.length)] : 'hq'}); }
        if(wantP && liveFoesOf(enemy).length && POWDER_KEYS.some(k=> Number(fx[k]) > 0 || fx[k] === true)){ const f3 = powderFront3(players, pid, c); POWDER_KEYS.forEach(k=>{ const n = Number(fx[k]) || (fx[k] === true ? 1 : 0); if(!(n > 0)) return;
          const puff = {amount: 0, n, dmgType: POWDERS[k].dmgType || 'poison', powder: POWDERS[k].element, powderKey: k, status: POWDERS[k].status};
          if(f3.length) f3.forEach((u, i)=> shots.push(Object.assign({}, puff, {at: u, noPull: true, front3: i, front3n: f3.length}))); else shots.push(puff); }); }
        if(shots.length && c.invisible > 0){ c.invisible = 0; if(recordEvents && events) events.push({type:'statusEnd', status:'invisible', side:sideOf(pid), uid:c.uid, defId:c.defId, attacked:true}); }
        let hw2 = null; const hwTwice = ()=> hw2 == null ? (hw2 = headwindTwice(c, pid, sideOf(pid), events)) : hw2;
        if(wantA && fx.snipe){ const opp0 = opposingCardOf(players, pid, c); if(!(opp0 && opp0.card && opp0.card.hp>0)){
          for(let sr = 0, sn = 1; sr < sn && c.hp > 0; sr++){ const foes = allBoardCards(enemy).filter(x=> x.hp>0 && !x.cageOf);
          if(foes.length){ const t = shotRedirect(players, sideOf, pid, c, foes[Math.floor(rnd()*foes.length)], events); const amt = Number(fx.snipe === true ? 1 : fx.snipe)||1;
            if(recordEvents && events) events.push({type:'arrow', snipe:true, side: sideOf(pid), defId: c.defId, uid: c.uid, targetSide: sideOf(otherId(pid)), targetUid: t.uid, targetDefId: t.defId, amount: amt, headwind: sr > 0 || undefined});
            fired = true; { const tg = {kind:'card', card: shieldCall(enemy, t) || t}; if(eng28DarkShotMiss(c, pid, tg)){ if(recordEvents && events) events.push({type:'blindMiss', side:sideOf(pid), attDefId:c.defId, attUid:c.uid, targetKind:'card', targetUid:tg.card.uid, night:true, ranged:true, eng28:true}); } else if(!helmetDeflects(tg, sideOf(otherId(pid)), events)) fireDamageAction(players, sideOf, pid, c.defId, amt, 'physical', tg, stats, events, killCredit, c.uid, true, true); }
            if(sr === 0 && hwTwice()) sn = 2; } } } }
        shots.forEach(sh=>{ if(sh.tip && sh.amount > 0 && sh.at !== 'hq'){ sh.n = sh.amount + (eng40IsArrow(sh) ? fl17 : 0);   sh.tip = Object.assign({}, sh.tip, {n: Math.round(sh.amount)}); sh.amount = 0; sh.statusOnly = true; } });
        if(shots.length && hwTwice()) shots.push(...shots.map(x=> Object.assign({}, x)));
        if(shots.length && fx.doubleTime && !quietStills(c, sideOf(pid), events, 'doubleTime')) shots.push(...shots.map(x=> Object.assign({}, x)));
        if(shots.length && fx.coffee && c._coffeeShot !== combatNo && coffeeRound(c, sideOf(pid), events)){ c._coffeeShot = combatNo; if(!coffeeStill(c, sideOf(pid), events)) shots.push(...shots.map(x=> Object.assign({}, x))); }
        shots.forEach((shot, si)=>{ inspArea = !!(shot.volley || shot.blast || shot.powder);
          if(!(c.hp > 0)) return;
          let target;
          if(shot.at === 'hq') target = {kind:'hq'};
          else if(shot.at){ if(!(shot.at.hp > 0)) return; const at = (shot.volley || shot.noPull) ? shot.at : shotRedirect(players, sideOf, pid, c, shot.at, events); target = {kind:'card', card: (shot.noPull ? null : shieldCall(enemy, at)) || at}; }
          else { const opp = opposingCardOf(players, pid, c);
            const near0 = (opp && opp.card && opp.card.hp>0) ? opp.card : arrowTargetOf(players, pid, c), near = near0 ? shotRedirect(players, sideOf, pid, c, near0, events) : near0;
            target = near ? {kind:'card', card: shieldCall(enemy, near) || near} : {kind:'hq'}; }
          if(shot.powder && target.kind !== 'card') return;
          const pulled = (shot.volley || shot.noPull) ? null : lastShotPull; lastShotPull = null;
          const tEv = {side: sideOf(pid), defId: c.defId, uid: c.uid, targetSide: sideOf(otherId(pid)), targetUid: target.kind==='card' ? target.card.uid : null, targetDefId: target.kind==='card' ? target.card.defId : null, amount: (shot.bolt || shot.powder) ? shot.n : shot.amount, guardianRedirect: pulled === 'guardian' || undefined, taunted: pulled === 'taunt' || undefined};
          if(recordEvents && events && !shot._evOut) events.push(shot.powder ? Object.assign({type:'powder', element: shot.powder, key: shot.powderKey, front3: shot.front3, front3n: shot.front3n  }, tEv)   : shot.bolt ? Object.assign({type:'bolt', element: shot.bolt, key: shot.boltKey, blast: shot.blast || undefined  }, tEv)
            : Object.assign({type:'arrow', fire: !!shot.fire, ice: shot.ice || undefined, twin: shot.twin || undefined, volley: shot.volley || undefined, bola: shot.bola || undefined  , lasso: shot.lasso || undefined  , serrated: shot.serrated || undefined, poison: shot.poisonArrow || undefined  }, tEv));
          if(recordEvents && events && shot.powder && shot.front3 === 0) for(let j = si + 1; j < shots.length && shots[j].front3 > 0 && shots[j].powderKey === shot.powderKey; j++){ const sh = shots[j], u = sh.at; if(!(u && u.hp > 0)) continue; sh._evOut = true;
            events.push(Object.assign({type:'powder', element: sh.powder, key: sh.powderKey, front3: sh.front3, front3n: sh.front3n}, tEv, {targetUid: u.uid, targetDefId: u.defId, amount: sh.n, guardianRedirect: undefined, taunted: undefined})); }
          fired = true;
          if(eng28DarkShotMiss(c, pid, target)){ if(recordEvents && events) events.push({type:'blindMiss', side:sideOf(pid), attDefId:c.defId, attUid:c.uid, targetKind:target.kind, targetUid: target.kind === 'card' && target.card ? target.card.uid : undefined, night:true, ranged:true, eng28:true}); return; }
          if(helmetDeflects(target, sideOf(otherId(pid)), events)) return;
          let hitCard = null; shotBounced = false;
          const frozenBefore = (shot.boltKey === 'blast' && !shot.noPull) ? new Set(liveFoesOf(enemy).filter(u=> u.frozen > 0).map(u=> u.uid)) : null;
          if(shot.amount > 0 || target.kind !== 'card'){ const a0 = shot.amount > 0 ? shot.amount : shot.n, amt = (shot.structMult && target.kind === 'card' && isStructureCard(target.card)) ? a0 * shot.structMult : a0;
            const fd = ()=> fireDamageAction(players, sideOf, pid, c.defId, amt, shot.dmgType, target, stats, events, killCredit, c.uid, true, !shot.pierce  ); hitCard = eng40IsArrow(shot) ? eng40ArrowShot(fd) : (shot.blast && shot.noPull) ? noShockArc(fd)   : fd(); }
          else {
            const rf = reflectShotOf(players, sideOf, pid, target.card, events);
            if(rf){ if(rf.target.kind === 'hq'){ if(shot.status !== 'sleep' && shot.status !== 'stun')   fireDamageAction(players, sideOf, rf.pid, rf.src.defId, shot.n, shot.dmgType, rf.target, stats, events, killCredit, rf.src.uid); }
              else if(dodgeCheck(rf.target.card, rf.src.defId)) hitCard = rf.target.card;
              else if(recordEvents && events) events.push({type:'evaded', reason:lastMissReason, side:sideOf(rf.pid), attDefId:rf.src.defId, attUid:rf.src.uid, targetSide:sideOf(pid), targetDefId:rf.target.card.defId, targetUid:rf.target.card.uid, ranged:true}); }
            else if(!dodgeCheck(target.card, c.defId)){ if(recordEvents && events) events.push({type:'evaded', reason:lastMissReason, side:sideOf(pid), attDefId:c.defId, attUid:c.uid, targetSide:sideOf(otherId(pid)), targetDefId:target.card.defId, targetUid:target.card.uid, ranged:true}); }
            else hitCard = target.card; }
          const bounced = shotBounced; shotBounced = false;
          if(hitCard && shot.status) applyShotStatus(shot.status, (shot.n || 1) + (shot.status === 'poison' ? venomBoost(bounced ? otherId(pid) : pid) : 0), hitCard, c, sideOf(pid), sideOf(otherId(pid)), events, ensureStat(stats, sideOf(pid), c.defId));
          if(hitCard && shot.tip && !bounced) en7HitStatuses(c, hitCard, sideOf(pid), sideOf(otherId(pid)), events, 'shot', shot.tip);
          if(hitCard && frozenBefore && !frozenBefore.has(hitCard.uid) && !bounced && hitCard.frozen > 0 && hitCard.hp > 0 && !(hitCard.permafrostAfter > combatNo)){ hitCard.permafrost = PERMAFROST_ROUNDS; if(recordEvents && events) events.push({type:'statusFx', kind:'permafrost', side:sideOf(pid), attDefId:c.defId, attUid:c.uid, targetSide:sideOf(otherId(pid)), targetDefId:hitCard.defId, targetUid:hitCard.uid, amount:PERMAFROST_ROUNDS, left:PERMAFROST_ROUNDS}); }
          if(hitCard && shot.spitfire && !bounced && rnd() < 0.5){ const by = adjacentFoesOf(enemy, hitCard); if(by.length) skillAreaHit(players, sideOf, pid, c, by[Math.floor(rnd()*by.length)], 1, 'heat', stats, events, {spitfireSplash:true}); }
          settleFalls(players, sideOf, stats, events, killCredit);
        });
        if(fired) en8DauntUse(c, events, sideOf, pid, 'shot');
      }
    }
    return fired;
  }
  function eng28DarkShotMiss(c, pid, target){
    if(!c || !darkRule()) return false;
    if(target && target.kind === 'card' && target.card && target.card.exposed > 0) return false;
    const m = sightMiss(c, pid, true); if(!(m > 0)) return false;
    return m >= 1 || rnd() < m;
  }
  function arrowTargetOf(players, ownerId, boardCard){
    const myCols = combatColumnsOf(players[ownerId]), enemyCols = ritualOut(combatColumnsOf(players[otherId(ownerId)]));
    let myCol = null; Object.keys(myCols).forEach(k=>{ const e = myCols[k]; if(e.kind==='card' && e.card.uid===boardCard.uid) myCol = Number(k); });
    if(myCol === null && slotMode && Number.isInteger(boardCard.slot) && reserveRowOf(players[ownerId], boardCard)) myCol = boardCard.slot;
    if(myCol === null) return null;
    const r = nearestEnemyCard(players, ownerId, boardCard, myCols, enemyCols, myCol);
    return r && r.entry ? r.entry.card : null;
  }
  function fireMissile(players, sideOf, ownerId, attCard, eff, stats, events, fromSky){
    const enemy = players[otherId(ownerId)];
    if(bleedTick(sideOf, ownerId, attCard, stats, events, 'skill')) return;
    const amount = (eff.amount==='attack') ? attCard.atk : eff.amount;
    if(eff.target==='all'){
      ['left','center','right'].forEach(side=> enemy.row[side].slice().forEach(c=>{
        if(c.hp<=0) return;
        fireDamageAction(players, sideOf, ownerId, attCard.defId, amount, eff.dmgType, {kind:'card', card:c}, stats, events, null, attCard.uid);
      }));
      return;
    }
    const target = pickRandomEnemyTarget(enemy, attCard);
    if(!helmetDeflects(target, sideOf(otherId(ownerId)), events)){ const [mAmt, mTip] = en7StatusOnly(eff.tip, amount, target);   const mh = fireDamageAction(players, sideOf, ownerId, attCard.defId, mAmt, eff.dmgType, target, stats, events, null, attCard.uid, !fromSky);
      if(mh && mTip && ownerPidOfCard(mh) !== ownerId) en7HitStatuses(attCard, mh, sideOf(ownerId), sideOf(otherId(ownerId)), events, 'shot', mTip); }
  }
  function fireGash(players, sideOf, ownerId, attCard, amount, stats, events){
    const opp = opposingCardOf(players, ownerId, attCard);
    if(bleedTick(sideOf, ownerId, attCard, stats, events, 'skill')) return;
    if(!opp) return;
    if(!dodgeCheck(opp.card)){
      if(recordEvents && events) events.push({type:'evaded', reason:lastMissReason, side:sideOf(ownerId), attDefId:attCard.defId, attUid:attCard.uid, targetSide:sideOf(otherId(ownerId)), targetDefId:opp.card.defId, targetUid:opp.card.uid});
      return;
    }
    opp.card.bleed = (opp.card.bleed||0) + amount;
    if(recordEvents && events) events.push({type:'gash', side:sideOf(ownerId), attDefId:attCard.defId, attUid:attCard.uid, targetSide:sideOf(otherId(ownerId)), targetDefId:opp.card.defId, targetUid:opp.card.uid, amount});
  }
  function fireRender(players, sideOf, ownerId, attCard, eff, stats, events){
    const opp = opposingCardOf(players, ownerId, attCard);
    if(bleedTick(sideOf, ownerId, attCard, stats, events, 'skill')) return;
    if(!opp) return;
    if(!dodgeCheck(opp.card)){
      if(recordEvents && events) events.push({type:'evaded', reason:lastMissReason, side:sideOf(ownerId), attDefId:attCard.defId, attUid:attCard.uid, targetSide:sideOf(otherId(ownerId)), targetDefId:opp.card.defId, targetUid:opp.card.uid});
      return;
    }
    const n = Math.max(0, Number(eff.amount)||0); opp.card.dauntN = (opp.card.dauntN||0) + n;
    if(recordEvents && events) events.push({type:'render', side:sideOf(ownerId), attDefId:attCard.defId, attUid:attCard.uid, targetDefId:opp.card.defId, targetUid:opp.card.uid, amount:n, daunt:true, total:opp.card.dauntN});
    if(opp.card.hp>0){
      bleedTick(sideOf, otherId(ownerId), opp.card, stats, events, 'defend');
      runCustomTriggers(players, sideOf, otherId(ownerId), opp.card, CARD_DEFS[opp.card.defId], 'onAttacked', stats, events);
    }
  }
  let trigLayer = 0;
  function en4ShoreUp(players, sideOf, boardCard, events){
    if(!boardCard || boardCard.gap || !(boardCard.hp > 0) || boardCard.cageOf || !effectsOf(boardCard).shoreUp) return;
    const pid = ownerPidOfCard(boardCard), pl = players && players[pid]; if(!pl) return;
    const order = rowOrderOf(pl, boardCard), i = order.indexOf(boardCard); if(i < 0) return;
    const nb = [order[i - 1], order[i + 1]].filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf); if(!nb.length) return;
    if(recordEvents && events) events.push({type:'shoreUp', side:sideOf(pid), uid:boardCard.uid, defId:boardCard.defId, targets:nb.map(c=> c.uid)});
    nb.forEach(c=> grantShield(pid, boardCard, c, 1, sideOf, events));
  }
  let onAttackPhase = null;
  const ON_ATTACK_SELF = [  'buff', 'shield', 'grant', 'harden', 'embolden', 'cleanse', 'forage'  ];
  function onAttackGoes(t){ const pre = t.do === 'fireHit'; if(onAttackPhase === 'pre') return pre; if(pre) return false;
    if(onAttackPhase === 'postDead') return !(ON_ATTACK_SELF.includes(t.do) && (t.who || (['grant', 'harden', 'embolden'].includes(t.do) ? 'ally' : 'self')) === 'self');
    return true; }
  function runOnAttackPost(players, sideOf, a, attDef, stats, events){
    eng37ShellAfterAttack(a.att);
    const prev = onAttackPhase; onAttackPhase = a.att.hp > 0 ? 'post' : 'postDead';
    try{ runCustomTriggers(players, sideOf, a.attId, a.att, attDef, 'onAttack', stats, events, a.struck ? {subjectCard: a.struck} : undefined); } finally { onAttackPhase = prev; a.struck = null; }
    onslaughtAfterAllyAttack(players, sideOf, a, events); }
  function onslaughtAfterAllyAttack(players, sideOf, a, events){ const pl = players[a.attId]; if(!pl || isStructureCard(a.att)) return;
    allBoardCards(pl).forEach(c=>{ if(!c || c === a.att || c.gap || !(c.hp > 0)) return; const n = numN(effectsOf(c).onslaught, 1); if(!(n > 0)) return;
      if(c.wait > 0 || c.stunned || c.frozen > 0 || dozing(c)) return;
      c.atk += n; if(recordEvents && events) events.push({type:'namedBuff', side:sideOf(a.attId), attDefId:a.att.defId, attUid:a.att.uid, targetDefId:c.defId, targetUid:c.uid, amount:n, amount2:0, keyword:'onslaught'}); }); }
  function runCustomTriggers(players, sideOf, playerId, boardCard, def, hook, stats, events, extra){
    if(hook === 'onAttacked'){ en4ShoreUp(players, sideOf, boardCard, events);   n1AllyStruck(players, sideOf, playerId, boardCard, stats, events);   }
    const trigs = trigsOf(def); if(!trigs.length) return;
    if(trigLayer >= TRIGGER_LAYER_CAP){
      if(recordEvents && events && trigs.some(t=> t.on === hook)) events.push({type:'triggerCapped', side:sideOf(playerId), defId:boardCard ? boardCard.defId : null, uid:boardCard ? boardCard.uid : null, hook, layer:trigLayer + 1});
      return;
    }
    trigLayer++; const subj0 = trigSubject; trigSubject = extra ? (extra.spawnedCard || extra.diedCard || extra.healedCard || extra.healerCard || extra.readyCard || extra.movedCard || extra.subjectCard || null) : null;
    const acted0 = boardCard ? boardCard._en8Acted : false; if(boardCard) boardCard._en8Acted = false;
    const dmg0 = boardCard ? boardCard._dauntDmg : false; if(boardCard) boardCard._dauntDmg = false;
    try{ runCustomTriggersAt(players, sideOf, playerId, boardCard, def, hook, stats, events, extra); } finally{ trigLayer--; trigSubject = subj0;
      if(boardCard){ if(boardCard._en8Acted && boardCard._dauntDmg && hook !== 'onAction' && hook !== 'onAttack') en8DauntUse(boardCard, events, sideOf, playerId, 'skill'); boardCard._en8Acted = acted0; boardCard._dauntDmg = dmg0 || boardCard._dauntDmg; } }
  }
  function runCustomTriggersAt(players, sideOf, playerId, boardCard, def, hook, stats, events, extra){
    const trigs = trigsOf(def); if(!trigs.length) return;
    if(events){ shieldEvents = events; shieldSideOf = sideOf; }
    const pl = players[playerId], enemy = players[otherId(playerId)];
    const mySide = sideOf(playerId);
    const reps0 = (HEADWIND_HOOKS.has(hook) && trigs.some(t=> t.on===hook) && headwindTwice(boardCard, playerId, mySide, events)) ? 2 : 1;
    for(let rep0 = 0; rep0 < reps0; rep0++) trigs.filter(t=>t.on===hook).forEach((t, i)=>{
      if(boardCard && boardCard._bledOut && hook !== 'onDeath' && hook !== 'onExile') return;
      if(hook === 'onAttack' && onAttackPhase && !onAttackGoes(t)) return;
      if(s2Skips(boardCard, hook, t, i, extra)) return;
      if(boardCard && !ALWAYS_ON_HOOKS.has(hook) && !t.whileWaiting && !(def.effects && def.effects.primed) && (boardCard.wait>0 || boardCard.stunned || boardCard.frozen>0 || dozing(boardCard))) return;
      if(hook==='perTurn' && Number(t.every) > 1 && boardCard){ const ek = 'every:' + (t.keyword || i); boardCard._every = boardCard._every || {}; boardCard._every[ek] = (boardCard._every[ek]||0) + 1; if((boardCard._every[ek] - (t.keyword ? 0 : 1)) % Math.round(Number(t.every)) !== 0) return; }
      if(t.keyword !== 'archer'   && confusedFumbles(boardCard, mySide, events, t.do)) return;
      if(boardCard && slips()){ if(recordEvents && events) events.push({type:'slipFizzle', side:mySide, defId:boardCard.defId, uid:boardCard.uid, what:t.do}); return; }
      if(t.cost === 'burnLumber'){ if(t.once && boardCard && boardCard.firedOnce['once:'+hook+':'+i]) return; if(!pl || !((pl.lumber||0) >= 1)) return; pl.lumber -= 1;
        if(recordEvents && events) events.push({type:'lumberBurn', side:mySide, defId:boardCard ? boardCard.defId : null, uid:boardCard ? boardCard.uid : null, amount:1, left:pl.lumber, action:t.do}); }
      if(t.once){
        const key = 'once:'+hook+':'+i;
        if(boardCard.firedOnce[key]) return;
        boardCard.firedOnce[key] = true;
      }
      if(t.filterArchetype){
        const subject = extra && (extra.spawnedCard || extra.diedCard || extra.healedCard || extra.healerCard || extra.readyCard || extra.movedCard || extra.subjectCard);
        const subjDef = subject ? CARD_DEFS[subject.defId] : null;
        if(!txIsA(subjDef, t.filterArchetype)) return;
      }
      if(t.filterKin){ const sj = trigSubject, sd = sj ? CARD_DEFS[sj.defId] : null; if(!sj || !(isKinOf(boardCard, sj) || (sd && sd.effects && sd.effects.changeling))) return; }
      if(sk3TrigGate(boardCard, hook, t, i, mySide, events)) return;
      if(t.pay && !sk2PayFor(pl, boardCard, t, mySide, events)){ if(t.once && boardCard && boardCard.firedOnce) delete boardCard.firedOnce['once:'+hook+':'+i]; return; }
      const tfEv = {type:'triggerFired', side:mySide, defId:boardCard.defId, uid:boardCard.uid, hook, action:t.do, self: (t.do === 'exile' && (t.who || 'self') === 'self') || undefined};
      if(recordEvents && events) events.push(tfEv);
      const healLike = (t.do === 'heal' || t.do === 'rebuild') && !t.cost, work0 = healWork, onceKey = 'once:'+hook+':'+i;
      const healNoop = ()=>{ if(!healLike || healWork !== work0) return;
        if(recordEvents && events){ const k = events.lastIndexOf(tfEv); if(k >= 0) events.splice(k, 1); }
        if(t.once && boardCard && boardCard.firedOnce) delete boardCard.firedOnce[onceKey]; };
      const runAction = t=>{ if(boardCard) boardCard._en8Acted = true;   switch(t.do){
        case 'gain': {
          const amt = t.amount||0;
          if(t.resource==='grace'){ pl.grace += amt; ensureStat(stats,mySide,boardCard.defId).graceGenerated += amt; if(recordEvents&&events) events.push({type:'grace', side:mySide, defId:boardCard.defId, uid:boardCard.uid, amount:amt}); }
          else if(t.resource==='metal' || t.resource==='uranium'){ const got = t.resource==='metal' ? addOre(pl, 'metal', amt) : (pl.uranium = (pl.uranium||0) + amt, amt); if(recordEvents&&events) events.push({type:t.resource, side:mySide, defId:boardCard.defId, uid:boardCard.uid, amount:got, bonus:(got - amt) || undefined}); }
          else if(t.resource==='stone'){ const got = addOre(pl, 'stone', amt); if(recordEvents&&events) events.push({type:'stone', side:mySide, defId:boardCard.defId, uid:boardCard.uid, amount:amt, bonus:(got - amt) || undefined}); }
          else if(t.resource==='pearl'){ pl.pearls = (pl.pearls||0) + amt; if(recordEvents&&events) events.push({type:'pearl', side:mySide, defId:boardCard.defId, uid:boardCard.uid, amount:amt}); }
          else if(t.resource==='berry'){ boardCard.sk2Berries = (boardCard.sk2Berries || 0) + amt; boardCard.n1Parcel = true; n1HandBerries(players, sideOf, pl, boardCard, stats, events); }
          else if(t.resource==='gold'){ const g = addGold(pl, amt); if(g && recordEvents&&events) events.push({type:'gold', side:mySide, defId:boardCard.defId, uid:boardCard.uid, amount:g, why:'delivery'}); }
          else if(t.resource==='devilry'){ pl.devilry += amt; ensureStat(stats,mySide,boardCard.defId).devilryGenerated += amt; if(recordEvents&&events) events.push({type:'devilry', side:mySide, defId:boardCard.defId, uid:boardCard.uid, amount:amt}); }
          else if(t.keyword === 'milling'){
            const k = Math.min(amt, Math.max(0, Math.floor(pl.lumber||0))); if(k > 0){ pl.lumber -= k; const got = addLumber(pl, 2*k); if(recordEvents&&events) events.push({type:'lumber', side:mySide, defId:boardCard.defId, uid:boardCard.uid, amount:got - k, mill:k}); } }
          else { addLumber(pl, amt); if(recordEvents&&events) events.push({type:'lumber', side:mySide, defId:boardCard.defId, uid:boardCard.uid, amount:amt}); }
          break;
        }
        case 'refine': {
          if((pl.lumber||0) >= 1){
            pl.lumber -= 1;
            pl.elementalEnergy = (pl.elementalEnergy||0) + (t.amount||0);
            if(recordEvents&&events) events.push({type:'elementalEnergy', side:mySide, defId:boardCard.defId, uid:boardCard.uid, amount:t.amount||0});
          }
          break;
        }
        case 'drawCard': draw(pl, t.count||1, mySide, stats, events); break;
        case 'revive': reviveFromGrave(players, sideOf, playerId, boardCard, Math.max(1, Math.round(Number(t.count || t.amount) || 1)), stats, events, !!t.fossil); break;
        case 'excavate': sknew2Excavate(players, sideOf, playerId, boardCard, Math.max(1, Math.round(Number(t.count || t.amount) || 1)), stats, events); break;
        case 'exileGrave': {
          for(let k=0; k<(t.count||1) && pl.graveyard.length; k++){
            const [g] = pl.graveyard.splice(Math.floor(rnd()*pl.graveyard.length), 1);
            pl.exile.push(g); pl.echoes = (pl.echoes||0) + 1; ensureStat(stats, mySide, g.defId).exiled++;
            if(recordEvents && events) events.push({type:'exile', side:mySide, defId:g.defId, zone:'graveyard'});
            fireOnExile(players, sideOf, playerId, g.defId, stats, events);
          }
          break;
        }
        case 'damage': {
          if(bleedTick(sideOf, playerId, boardCard, stats, events, 'skill')) break;
          const who = t.who || 'enemy';
          const sub = t.sub || (t.target==='all' ? 'all' : t.target==='random' ? 'random' : 'adjacent');
          const amount = (t.amount==='attack') ? boardCard.atk : (t.amount==='health') ? boardCard.hp : (t.amount||0);
          if(t.bramble && who==='enemy' && sub!=='all'){ fireDamageAction(players, sideOf, playerId, boardCard.defId, amount, t.dmgType, {kind:'hq'}, stats, events, null, boardCard.uid); if(recordEvents && events) events.push({type:'brambleShot', side:mySide, defId:boardCard.defId, uid:boardCard.uid, targetSide:sideOf(otherId(playerId)), amount, act:'damage'}); break; }
          if(sub==='all' && who!=='self'){
            const sidePl = who==='ally' ? pl : enemy;
            ['left','center','right'].forEach(side=> sidePl.row[side].slice().forEach(c=>{
              if(c.hp<=0 || !kinOk(boardCard, c)) return;
              fireDamageAction(players, sideOf, playerId, boardCard.defId, amount, t.dmgType, {kind:'card', card:c}, stats, events, null, boardCard.uid);
            }));
            break;
          }
          if(who==='enemy' && sub==='random'){
            const r = pickRandomEnemyTarget(enemy, boardCard);
            if(r.kind==='card'){ const [dA, dT] = en7StatusOnly(en7TrigTip(t), amount, r);   const dh = fireDamageAction(players, sideOf, playerId, boardCard.defId, dA, t.dmgType, {kind:'card', card:r.card}, stats, events, null, boardCard.uid, true); if(dh && dT && ownerPidOfCard(dh) !== playerId) en7HitStatuses(boardCard, dh, mySide, sideOf(otherId(playerId)), events, 'shot', dT); }
            else { fireDamageAction(players, sideOf, playerId, boardCard.defId, amount, t.dmgType, {kind:'hq'}, stats, events, null, boardCard.uid); }
            break;
          }
          const target = resolveGeneralTarget(players, playerId, boardCard, who, sub);
          if(target && target.card){ const [dA, dT] = who === 'enemy' ? en7StatusOnly(en7TrigTip(t), amount, {kind:'card'}) : [amount, null];   const dh = fireDamageAction(players, sideOf, playerId, boardCard.defId, dA, t.dmgType, {kind:'card', card:target.card}, stats, events, null, boardCard.uid); if(dh && who === 'enemy' && dT && ownerPidOfCard(dh) !== playerId) en7HitStatuses(boardCard, dh, mySide, sideOf(otherId(playerId)), events, 'shot', dT); }
          break;
        }
        case 'missile': if(t.bramble){ fireDamageAction(players, sideOf, playerId, boardCard.defId, t.amount||0, 'physical', {kind:'hq'}, stats, events, null, boardCard.uid); if(recordEvents && events) events.push({type:'brambleShot', side:mySide, defId:boardCard.defId, uid:boardCard.uid, targetSide:sideOf(otherId(playerId)), amount:t.amount||0, act:'missile'}); break; }
          fireMissile(players, sideOf, playerId, boardCard, {amount:t.amount||0, dmgType:'physical', tip: en7TrigTip(t)  }, stats, events); break;
        case 'positionBeam': firePositionBeam(players, sideOf, playerId, boardCard, t.amount, t.dmgType, stats, events); break;
        case 'fireHit': if(boardCard && (Number(t.amount)||0) > 0){ boardCard._fireHit = (boardCard._fireHit||0) + (Number(t.amount)||0);
          if(recordEvents && events) events.push({type:'statusFx', kind:'fireHitReady', side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:mySide, targetDefId:boardCard.defId, targetUid:boardCard.uid, amount:Number(t.amount)||0}); } break;
        case 'buff': {
          const who = t.who || 'self', atkAmt = t.amount||0, hpAmt = t.amount2||0;
          grantees(players, playerId, boardCard, who, t.sub).forEach(c=>{
            if(atkAmt){ c.atk += atkAmt; c.baseAtk += atkAmt; }
            if(hpAmt){ c.hp += hpAmt; c.maxHp += hpAmt; }
            if(recordEvents && events) events.push({type:'namedBuff', side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetDefId:c.defId, targetUid:c.uid, amount:atkAmt, amount2:hpAmt, warcry: t.sub === 'all' || undefined}); });
          break;
        }
        case 'debuff': {
          const who = t.who || 'enemy';
          if(t.sub === 'all' && who === 'enemy'){ liveFoesOf(enemy).forEach(c=>{ forcedTarget = c; try{ runAction(Object.assign({}, t, {sub:'killer', area:true})); } finally{ forcedTarget = null; } }); break; }
          const target = resolveGeneralTarget(players, playerId, boardCard, who, t.sub);
          if(!target || !target.card) break;
          const c = target.card;
          if(who!=='self'){
            if(bleedTick(sideOf, playerId, boardCard, stats, events, 'skill')) break;
            if(!t.area && !dodgeCheck(c)){ if(recordEvents&&events) events.push({type:'evaded', reason:lastMissReason, side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:sideOf(who==='ally'?playerId:otherId(playerId)), targetDefId:c.defId, targetUid:c.uid}); break; }
          }
          const atkAmt = t.amount||0, hpAmt = t.amount2||0;
          if(atkAmt){ c.atk = Math.max(0, c.atk-atkAmt); c.baseAtk = Math.max(0, c.baseAtk-atkAmt); }
          if(hpAmt){ const reduced = Math.min(hpAmt, Math.max(0, c.hp-1)); if(reduced>0){ c.hp -= reduced; c.maxHp = Math.max(1, c.maxHp-hpAmt); } }
          if(recordEvents && events) events.push({type:'statusFx', kind:'debuffAttack', side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:sideOf(who==='ally'?playerId:otherId(playerId)), targetDefId:c.defId, targetUid:c.uid, amount:atkAmt});
          if(who!=='self' && c.hp>0){ bleedTick(sideOf, who==='ally'?playerId:otherId(playerId), c, stats, events, 'defend'); runCustomTriggers(players, sideOf, who==='ally'?playerId:otherId(playerId), c, CARD_DEFS[c.defId], 'onAttacked', stats, events); }
          break;
        }
        case 'shield': {
          const n = (t.amount==='attack') ? boardCard.atk : (t.amount==='health') ? boardCard.hp : Math.max(0, Number(t.amount)||0);
          grantees(players, playerId, boardCard, t.who === 'allies' ? 'ally' : (t.who || 'self'), t.who === 'allies' ? 'all' : (t.sub || 'random')).forEach(c=> grantShield(playerId, boardCard, c, n, sideOf, events));
          break;
        }
        case 'forage': { if(boardCard && boardCard.kind !== 'hq' && pl) sk2BerryGather(players, sideOf, pl, boardCard, Math.max(1, Math.round(Number(t.amount) || 1)), stats, events); break; }
        case 'rebuild': { const n = (t.amount==='attack') ? (boardCard ? boardCard.atk : 0) : (t.amount==='health') ? (boardCard ? boardCard.hp : 0) : (Number(t.amount)||0);
          rebuildCastle(players, sideOf, playerId, boardCard, n, stats, events, 'trigger'); break; }
        case 'heal': {
          const healAmount = (t.amount==='attack') ? boardCard.atk : (t.amount==='health') ? boardCard.hp : (t.amount||0);
          const tgt = hook === 'onAllyStruck' ? trigSubject : nurseTargetOf(players[playerId], boardCard);
          if(!tgt) break;
          const healed = applyHeal(tgt, healAmount, mySide, events);
          if(healed>0) fireHealTriggers(players, sideOf, playerId, boardCard, tgt, healed, stats, events, 'nurse');
          break;
        }
        case 'poison': {
          const who = t.who || 'enemy', sub = t.sub || (t.target==='all'?'all':t.target==='random'?'random':'adjacent');
          applyTargetedStatus(players, sideOf, playerId, boardCard, who, sub, t.amount||0, stats, events, mySide, 'poison', c=>{ addPoison(c, t.amount||0); });
          break;
        }
        case 'bleed': {
          const who = t.who || 'enemy', sub = t.sub || (t.target==='all'?'all':t.target==='random'?'random':'adjacent');
          applyTargetedStatus(players, sideOf, playerId, boardCard, who, sub, t.amount||0, stats, events, mySide, 'bleed', c=>{ c.bleed = (c.bleed||0)+(t.amount||0); });
          break;
        }
        case 'expose': {
          const who = t.who || 'enemy', sub = t.sub || (t.target==='all'?'all':t.target==='random'?'random':'adjacent');
          applyTargetedStatus(players, sideOf, playerId, boardCard, who, sub, t.amount||0, stats, events, mySide, 'expose', c=>{ c.exposed = Math.max(c.exposed||0, t.amount||0); c._exposedJustSet = true; });
          break;
        }
        case 'exploit': {
          const who = t.who || 'enemy', sub = t.sub || (t.target==='all'?'all':t.target==='random'?'random':'adjacent'), xn = numN(t.amount, SK1_DEF.exploit);
          applyTargetedStatus(players, sideOf, playerId, boardCard, who, sub, xn, stats, events, mySide, 'exploit', c=>{ c.exploit = (c.exploit||0) + xn; });
          break;
        }
        case 'rend': case 'enfeeble': {
          const who = t.who || 'enemy', sub = t.sub || (t.target==='all'?'all':t.target==='random'?'random':'adjacent'), tn = numN(t.amount, 1), fld = t.do === 'rend' ? 'brittle' : 'feeble';
          if(sub === 'around'){ const opp = opposingCardOf(players, playerId, boardCard), got = adjacentOf(pl, boardCard).concat(opp && opp.card ? [opp.card] : []);
            got.forEach(c=>{ if(!c || c.gap || !(c.hp > 0) || c.cageOf || !eng36Lands(c, fld)) return; addTokens(c, fld, tn);
              if(recordEvents && events) events.push({type:'statusFx', kind:t.do, side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide: rowsUnitsOf(pl).includes(c) ? mySide : sideOf(otherId(playerId)), targetDefId:c.defId, targetUid:c.uid, amount:tn, total:c[fld]}); });
            break; }
          applyTargetedStatus(players, sideOf, playerId, boardCard, who, sub, tn, stats, events, mySide, t.do, c=>{ addTokens(c, fld, tn); });
          break;
        }
        case 'harden': case 'embolden': case 'haste': {
          const fld = t.do === 'harden' ? 'hardened' : t.do === 'haste' ? 'hastened' : 'emboldened', n = numN(t.amount, 1), who = t.who || 'ally', got = [];
          grantees(players, playerId, boardCard, who, t.sub || 'adjacent').forEach(c=>{ if(isStructureCard(c)) return; addTokens(c, fld, n); got.push(c); });
          if(recordEvents && events) got.forEach(c=> events.push({type:'statusFx', kind:t.do, side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:mySide, targetDefId:c.defId, targetUid:c.uid, amount:n, total:c[fld]}));
          break;
        }
        case 'brittle': { const who = t.who || 'enemy', sub = t.sub || 'adjacent', bn = numN(t.amount, 1);
          applyTargetedStatus(players, sideOf, playerId, boardCard, who, sub, bn, stats, events, mySide, 'brittle', c=>{ addTokens(c, 'brittle', bn); }); break; }
        case 'temper': case 'sharpen': sknew1Temper(players, sideOf, playerId, boardCard, t, events); break;
        case 'dart': sknew1Dart(players, sideOf, playerId, boardCard, t.kind || 'dart', numN(t.amount, SKNEW1.dartN[t.kind || 'dart'] || 1), stats, events); break;
        case 'weaken': {
          const who = t.who || 'enemy', sub = t.sub || (t.target==='all'?'all':t.target==='random'?'random':'adjacent'), wn = numN(t.amount, 1);
          applyTargetedStatus(players, sideOf, playerId, boardCard, who, sub, wn, stats, events, mySide, 'weaken', c=>{ weakenTake(c, wn); });
          break;
        }
        case 'grant': {
          const g = eng50GrantOf(t); if(!g) break;
          const got = grantees(players, playerId, boardCard, t.who || 'ally', t.sub || 'adjacent'); if(!got.length) break;
          got.forEach(c=>{ c.eng27Granted = Object.assign(c.eng27Granted || {}, g); });
          syncPhaseStats(players, sideOf, events);
          if(recordEvents && events) got.forEach(c=> events.push({type:'statusFx', kind:'grant', side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:mySide, targetDefId:c.defId, targetUid:c.uid, skills:Object.keys(g), amount:g[t.skill] === true ? 1 : g[t.skill]}));
          break;
        }
        case 'pulse': {
          const who = t.who || 'enemy', sub = t.sub || (t.target==='all'?'all':t.target==='random'?'random':'adjacent'), pn = numN(t.amount, SK1_DEF.venomPulse);
          const tpid = who==='enemy' ? otherId(playerId) : playerId;
          applyTargetedStatus(players, sideOf, playerId, boardCard, who, sub, pn, stats, events, mySide, 'poisonPulse', c=>{ sk1PoisonPulse(boardCard, c, pn, mySide, sideOf(tpid), stats, events); });
          break;
        }
        case 'strangle': case 'constrict': eng36HoldAction(players, sideOf, playerId, boardCard, t, stats, events); break;
        case 'stun': {
          if(t.everyone){ const foeP = players[otherId(playerId)], spare = foeP && foeP.lastPlayedUid;
            [playerId, otherId(playerId)].forEach(pid=>{ const p2 = players[pid]; if(!p2) return; allLive(p2).forEach(c=>{ if(c === boardCard || c.uid === spare || c.cageOf) return;
              if(!eng36Lands(c, 'stun')) return;
              c.stunned = (c.stunned|0) + (t.count||1); c._stunnedJustSet = true;
              if(recordEvents && events) events.push({type:'statusFx', kind:'stun', side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:sideOf(pid), targetDefId:c.defId, targetUid:c.uid, everyone:true}); }); });
            break; }
          const who = t.who || 'enemy', sub = t.sub || (t.target==='all'?'all':t.target==='random'?'random':'adjacent');
          applyTargetedStatus(players, sideOf, playerId, boardCard, who, sub, null, stats, events, mySide, 'stun', c=>{ c.stunned = (c.stunned|0) + (t.count||1); c._stunnedJustSet = true; });
          break;
        }
        case 'prepare': {
          const w = eng38Pick(upkeepUnitsOf(pl).filter(c=> c && !c.gap && !c.cageOf && c.hp > 0 && c.wait > 0 && c.uid !== boardCard.uid));
          if(w){ const n = Math.min(w.wait, Math.max(1, Math.round(Number(t.amount) || 1))); w.wait -= n;
            if(recordEvents && events) events.push({type:'statusFx', kind:'prepare', side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:mySide, targetDefId:w.defId, targetUid:w.uid, amount:n, wait:w.wait}); }
          break;
        }
        case 'grantFastForward': {
          const who = t.who || 'self', sub = t.sub || 'adjacent', n = Math.max(1, Math.round(Number(t.amount)||1));
          if(who === 'self'){ if(eng23GrantFF(boardCard, n) && recordEvents && events) events.push({type:'statusFx', kind:'grantFastForward', side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:mySide, targetDefId:boardCard.defId, targetUid:boardCard.uid, amount:n}); }
          else applyTargetedStatus(players, sideOf, playerId, boardCard, who === 'enemy' ? 'ally' : who, sub, n, stats, events, mySide, 'grantFastForward', c=>{ eng23GrantFF(c, n); });
          break;
        }
        case 'defuse': if(boardCard && Number.isInteger(boardCard.slot)) defuseList(playerId, boardCard.slot, t.amount || 1).forEach(k=> endFloor(k, 'disarm', sideOf, events, boardCard)); break;
        case 'layTile': {
          const subj = t.sub === 'subject' && trigSubject && Number.isInteger(trigSubject.slot) ? trigSubject : null;
          const tp = subj ? ownerPidOfCard(subj) : (t.who === 'self' || t.who === 'ally') ? playerId : otherId(playerId), s0 = subj ? subj.slot : boardCard && boardCard.slot;
          if(!Number.isInteger(s0)) break;
          const rowN = Math.max(1, Math.min(3, Math.round(Number(t.row) || 1)));
          [s0, s0 + 1, s0 - 1].slice(0, rowN).forEach(s=>{ if(t.empty && frontCardAt(players[tp], s)) return;
            const kd = tileKind(t.kind || t.tile); layTile(tp, s, kd, t.amount, boardCard, sideOf, events, {by:playerId, rounds:t.rounds, pair:(TILE_KINDS[kd] || {}).pair ? teleportEnd(s) : undefined}); });
          break;
        }
        case 'addWait': {
          const who = t.who || 'enemy', sub = t.sub || (t.target==='all'?'all':t.target==='random'?'random':'adjacent');
          applyTargetedStatus(players, sideOf, playerId, boardCard, who, sub, t.amount||0, stats, events, mySide, 'addWait', c=>{ c.wait = (c.wait||0)+(t.amount||0); });
          break;
        }
        case 'muster': for(let k = 0; k < Math.max(1, t.count|0); k++) if(!musterOne(players, sideOf, playerId, t.who === 'enemy' ? otherId(playerId) : playerId, boardCard, t.fit, stats, events)) break; break;
        case 'reduceWaitOfSpawned': { if(extra && extra.spawnedCard && extra.spawnedCard.wait>0){ extra.spawnedCard.wait = Math.max(0, extra.spawnedCard.wait-(t.amount||1)); } break; }
        case 'spawnCard': {
          if(t.near){ for(let i = 0; i < (t.count||1); i++){ if(!sk3SpawnAdjacent(players, sideOf, playerId, boardCard, t.defId, stats, events, t.keyword || 'spawner')) break; } break; }
          const side = flankOrShorter(pl, findCardSide(pl, boardCard.uid) || 'left');
          const newUids = [];
          const newCards = [];
          const echoN = (pl.perks && pl.perks.echo && !quietStills(boardCard, mySide, events, 'echo')) ? (pl.perks.echo = false, 1) : 0;
          const spRow = slotMode ? reserveRowOf(pl, boardCard) : 0;
          const spId = CARD_DEFS[t.defId] ? eng36SummonDefId(t.defId, boardCard) : t.defId;
          if(spRow){ for(let i=0;i<(t.count||1)+echoN;i++){ const sl = rowFreeSlotNear(pl, spRow, boardCard.slot, false); if(sl === null) break; const nc = rowPut(pl, spRow, sl, makeBoardCard(spId), boardCard); newUids.push(nc.uid); newCards.push(nc); } }
          else if(slotMode){ for(let i=0;i<(t.count||1)+echoN;i++){ const sl = nearestFreeSlot(pl, boardCard.slot, false); if(sl === null) break; const nc = makeBoardCard(spId); putInSlot(pl, nc, sl); newUids.push(nc.uid); newCards.push(nc); } }
          else for(let i=0;i<(t.count||1)+echoN;i++){ const nc = makeBoardCard(spId); pl.row[side].push(nc); newUids.push(nc.uid); newCards.push(nc); }
          if(recordEvents && events && newUids.length) events.push(Object.assign({type:'spawn', side:mySide, defId:spId, count:newUids.length, cause:'triggerSpawn', uids:newUids, lane: spRow ? null : side, nearUid:boardCard.uid}, spRow ? {row:spRow} : {}));
          newCards.forEach(nc=> fireSpawnFamilyTriggers(players, sideOf, playerId, nc, stats, events, 'spawned'));
          break;
        }
        case 'exile': {
          if(!t.who || t.who==='self') break;
          if(bleedTick(sideOf, playerId, boardCard, stats, events, 'skill')) break;
          const target = resolveGeneralTarget(players, playerId, boardCard, t.who, t.sub);
          if(!target || !target.card) break;
          const c = target.card;
          const targetPid = t.who==='ally' ? playerId : otherId(playerId);
          if(!dodgeCheck(c)){ if(recordEvents&&events) events.push({type:'evaded', reason:lastMissReason, side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:sideOf(targetPid), targetDefId:c.defId, targetUid:c.uid}); break; }
          c.forceExileZone = true;
          c.hp = 0;
          if(recordEvents && events) events.push({type:'statusFx', kind:'exile', side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:sideOf(targetPid), targetDefId:c.defId, targetUid:c.uid});
          break;
        }
        case 'mindControl': {
          const target = resolveGeneralTarget(players, playerId, boardCard, 'enemy', t.sub || 'random');
          if(!target || !target.card || target.card.hp<=0 || anchorHeld(target.card, sideOf(otherId(playerId)), 'pull', events)) break;
          const c = target.card, foe = players[otherId(playerId)];
          let mySlot = null; if(slotMode){ mySlot = resolvePlacementSlot(pl, rnd() < .5 ? 'left' : 'right'); if(mySlot===null) break; }
          for(const lane of ['left','center','right']){ const k = foe.row[lane].indexOf(c); if(k >= 0){ foe.row[lane].splice(k, 1); break; } }
          if(slotMode){ syncSlots(foe); putInSlot(pl, c, mySlot); } else { (pl.row.center.length ? pl.row[rnd() < .5 ? 'left' : 'right'] : pl.row.center).push(c); }
          if(recordEvents && events) events.push({type:'mindControl', side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetDefId:c.defId, targetUid:c.uid, slot:c.slot});
          break;
        }
        case 'stunPlayer': {
          const foe = players[otherId(playerId)]; foe.skipTurns = (foe.skipTurns||0) + (t.count||1);
          if(recordEvents && events) events.push({type:'stunPlayer', side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, turns: t.count||1});
          break;
        }
        case 'cleanse': {
          if(t.who && t.who!=='self'){
            const tg = resolveGeneralTarget(players, playerId, boardCard, t.who, t.sub || 'random'); if(!tg || !tg.card) break;
            const tpid = t.who==='enemy' ? otherId(playerId) : playerId, c = tg.card;
            if(eng26IsUndead(c)){ if(eng26Cleansable(players, tpid, c)) eng26UndeadCure(c, t.amount, sideOf(tpid), events, boardCard, 'cleanse'); break; }
            const n = cleanseCounters(players, tpid, c, t.amount || Infinity);
            if(n > 0 && recordEvents && events) events.push({type:'statusFx', kind:'cleanse', side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:sideOf(tpid), targetDefId:c.defId, targetUid:c.uid, amount:n});
            break;
          }
          if(eng26IsUndead(boardCard)){ if(eng26Cleansable(players, playerId, boardCard)) eng26UndeadCure(boardCard, t.amount, mySide, events, boardCard, 'cleanse'); break; }
          if(t.amount){ const n = cleanseCounters(players, playerId, boardCard, t.amount);
            if(n > 0 && recordEvents && events) events.push({type:'statusFx', kind:'cleanse', side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:mySide, targetDefId:boardCard.defId, targetUid:boardCard.uid, amount:n});
            break; }
          const hadAny = sk1CleanseUnit(boardCard, Infinity) > 0;
          if(hadAny && recordEvents && events) events.push({type:'statusFx', kind:'cleanse', side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:mySide, targetDefId:boardCard.defId, targetUid:boardCard.uid});
          break;
        }
        case 'swapPositions': {
          const liveCards = [];
          ['left','center','right'].forEach(side=> enemy.row[side].forEach((c,idx)=>{ if(c.hp>0 && !c.pinned && !anchorHeld(c, sideOf(otherId(playerId)), 'swap', events)) liveCards.push({side, idx, card:c}); }));
          if(liveCards.length>=2){
            let iA = Math.floor(rnd()*liveCards.length), iB = Math.floor(rnd()*liveCards.length);
            while(iB===iA) iB = Math.floor(rnd()*liveCards.length);
            const A = liveCards[iA], B = liveCards[iB];
            enemy.row[A.side][A.idx] = B.card;
            enemy.row[B.side][B.idx] = A.card;
            if(slotMode){ const t = A.card.slot; A.card.slot = B.card.slot; B.card.slot = t; syncSlots(enemy); }
            if(recordEvents && events) events.push({type:'swapPositions', side:mySide, attDefId:boardCard.defId, attUid:boardCard.uid, targetSide:sideOf(otherId(playerId)), aDefId:A.card.defId, aUid:A.card.uid, bDefId:B.card.defId, bUid:B.card.uid});
            const enemyPlayerId = otherId(playerId);
            if(A.card.hp>0) runCustomTriggers(players, sideOf, enemyPlayerId, A.card, CARD_DEFS[A.card.defId], 'onMove', stats, events, {movedCard:B.card});
            if(B.card.hp>0) runCustomTriggers(players, sideOf, enemyPlayerId, B.card, CARD_DEFS[B.card.defId], 'onMove', stats, events, {movedCard:A.card});
          }
          break;
        }
        case 'arrow': bxArrowShot(players, sideOf, playerId, boardCard, numN(t.amount, 1), stats, events, t.keyword === 'archer' ? 'archer' : 'action', !!t.bramble, en7TrigTip(t)  ); break;
        default: if(!sk3RunAction(players, sideOf, playerId, boardCard, t, stats, events, extra)) sk2RunAction(players, sideOf, playerId, boardCard, t, stats, events); break;
      } };
      if(t.who === 'killer'){ const k = extra && extra.killerCard; if(!k || !(k.hp > 0)) return;
        const kpid = rowsUnitsOf(pl).includes(k) ? playerId : otherId(playerId);
        forcedTarget = k; try{ runAction(Object.assign({}, t, {who: kpid === playerId ? 'ally' : 'enemy', sub:'killer', targets:1})); } finally{ forcedTarget = null; }
        healNoop(); return; }
      const reps = (t.who && t.who!=='self' && t.sub!=='all' && (t.targets|0) > 1) ? Math.min(8, t.targets|0) : 1;
      targetExclude = reps > 1 ? new Set() : null;
      const kinT = t.who === 'kin', kinPrev = kinSrc; kinSrc = kinT ? boardCard : null;
      const flurry = FLURRY_ACTS.includes(t.do) ? flurryN(t.times) : 1;
      try{ for(let k=0; k<reps * flurry; k++){ if(k && flurry > 1 && !(boardCard && boardCard.hp > 0)) break; runAction(t.who==='any' ? Object.assign({}, t, {who: anySide(players, playerId, boardCard)}) : kinT ? Object.assign({}, t, {who:'ally'}) : t); } }
      finally{ targetExclude = null; kinSrc = kinPrev; }
      healNoop();
    });
  }
  function espritFrom(sideOf, playerId, src, newCard, events){
    const def = src && CARD_DEFS[src.defId], nd = newCard && CARD_DEFS[newCard.defId];
    if(!def || !nd || src === newCard || !(src.hp > 0) || !def.effects || !(def.effects.esprit || def.effects.espritHp)) return false;
    if(def.effects.espritWho !== 'any' && !sharesType(src, newCard)) return false;
    const ea = def.effects.esprit || 0, eh = def.effects.espritHp || 0;
    src.atk += ea; src.baseAtk += ea;
    if(eh){ src.hp += eh; if(typeof src.maxHp === 'number') src.maxHp += eh; }
    if(recordEvents && events) events.push({type:'statusFx', kind:'esprit', side:sideOf(playerId), attDefId:src.defId, attUid:src.uid, amount:ea, hp:eh});
    return true;
  }
  function espritForArrival(players, sideOf, playerId, newCard, events){ const pl = players[playerId]; if(!pl) return; upkeepUnitsOf(pl).forEach(src=> espritFrom(sideOf, playerId, src, newCard, events)); }
  function fireSpawnFamilyTriggers(players, sideOf, playerId, newlyPlacedCard, stats, events, kind){
    if(kind==='spawned') sk3TokenBoost(players, sideOf, playerId, newlyPlacedCard, events);
    if(FK_ON.spawn.length) fkSpawn(players, sideOf, playerId, newlyPlacedCard, kind, events);
    const allyHook = kind==='spawned' ? 'onAllySpawn' : 'onAllyPlayed';
    const enemyHook = kind==='spawned' ? 'onEnemySpawn' : 'onEnemyPlayed';
    const pl = players[playerId];
    const sources = upkeepUnitsOf(pl).filter(c=>c.uid!==newlyPlacedCard.uid);
    if(pl.castle) sources.push(pl.castle);
    const newDef = CARD_DEFS[newlyPlacedCard.defId];
    const newArchetypes = (newDef && newDef.archetypes) || [];
    sources.forEach(src=>{
      const def = CARD_DEFS[src.defId];
      runCustomTriggers(players, sideOf, playerId, src, def, allyHook, stats, events, {spawnedCard:newlyPlacedCard});
      espritFrom(sideOf, playerId, src, newlyPlacedCard, events);
    });
    const enemy = players[otherId(playerId)];
    if(enemy){
      const enemySources = upkeepUnitsOf(enemy);
      enemySources.forEach(src=>{
        runCustomTriggers(players, sideOf, otherId(playerId), src, CARD_DEFS[src.defId], enemyHook, stats, events, {spawnedCard:newlyPlacedCard});
      });
    }
    const newCol = columnOfCard(pl, newlyPlacedCard.uid);
    if(newCol!==null){
      [players[1], players[2]].forEach(p2=>{
        const cols = combatColumnsOf(p2);
        Object.entries(cols).forEach(([colStr, entry])=>{
          if(entry.kind!=='card' || Number(colStr)!==newCol || entry.card.uid===newlyPlacedCard.uid) return;
          runCustomTriggers(players, sideOf, p2.id, entry.card, CARD_DEFS[entry.card.defId], 'onColumnSpawn', stats, events, {spawnedCard:newlyPlacedCard});
        });
      });
    }
  }
  function columnOfCard(pl, uid){
    const cols = combatColumnsOf(pl);
    for(const [colStr, entry] of Object.entries(cols)){
      if(entry.kind==='card' && entry.card.uid===uid) return Number(colStr);
    }
    return null;
  }
  function aiChooseSlot(players, aiId, defId){
    if(!slotMode || !aiAim) return null;
    const d = CARD_DEFS[defId] || {}; if(d.field || d.cardType === 'spell' || d.cardType === 'equipment') return null;
    const ai = players[aiId], foe = players[otherId(aiId)]; let legal = legalSlots(ai, defId); if(!legal.length) return null;
    const atk = Number(d.attack) || 0, hp = Number(d.health) || 0, ready = !(Number(d.wait) > 0);
    const across = sl=> aiFront(foe, sl);
    const prayN = prayerNOf({defId});
    if(prayN > 0 && !aiSmartest()){ const safe = legal.filter(sl=>{ const f = across(sl); return !f || !aiCanSwing(f) || (f.atk || 0) < hp; }); if(safe.length) legal = safe; }
    { const bad = sl=>{ const f = floorAt(aiId, sl); if(f && f.zone && !f.field) return aiStandWorth(aiId, defId, sl) < 0; if(!f || !f.field || (d.effects || {}).flying) return false; return f.kind === 'mud' || (f.kind === 'deepWater' && !isTideDef(d)); };
      const dry = legal.filter(sl=> !bad(sl)); if(dry.length && dry.length < legal.length) legal = dry; }
    const open = legal.filter(sl=> !across(sl));
    if(foe.hq && open.length){
      const already = allLive(ai).filter(c=> !(c.wait > 0) && !c.stunned && !across(c.slot)).reduce((t, c)=> t + Math.max(0, c.atk || 0), 0);
      if((ready ? atk : 0) + already >= Math.max(1, (foe.hq.hp || 0) + (foe.hq.shield || 0))){
        const far = Math.max(...open.map(Math.abs)), ends = open.filter(sl=> Math.abs(sl) === far);
        return ends[Math.floor(rnd() * ends.length)];
      }
    }
    if(aiSmartest()) return aiChooseSlotSmartest(players, aiId, defId, legal);
    if(!aiSmart()){ if(rnd() < 0.75){
      const fights = legal.map(sl=>{ const f = across(sl); if(!f) return null;
        const kills = atk > 0 && atk + aiBonusVs(d, f) >= (f.hp || 0), lives = hp > (f.atk || 0);
        return (kills || lives) ? {sl, score: (kills ? 2 : 0) + (lives ? 1 : 0) + rnd() * 0.5} : null; }).filter(Boolean);
      if(fights.length) return fights.reduce((a, b)=> b.score > a.score ? b : a).sl; }
      { const good = legal.filter(sl=> aiStandWorth(aiId, defId, sl) > 0); if(good.length) legal = good; }
      return aiLanePick(foe, legal); }
    if(rnd() < 0.75){
      const myTide = isTideDef(d), tideOn = tideEvadeOn() && getTide() !== null;
      const fights = legal.map(sl=>{ const f = across(sl); if(!f) return null;
        let hit = 1 - aiSightMissAt(defId, aiId, f); if(tideOn && isTide(f) && !myTide && (!(d.effects||{}).trueStrike || legendaryDodge('tide'))) hit *= 0.5;
        const kills = atk > 0 && atk + aiBonusVs(d, f) >= (f.hp || 0) && hit > 0.5, lives = hp > (f.atk || 0) || (tideOn && myTide && !isTide(f) && hp * 2 > (f.atk || 0));
        const pw = aiPowderVs(d, f);
        return (kills || lives || pw > 0) ? {sl, score: (kills ? 2 * hit : 0) + (lives ? 1 : 0) + pw + rnd() * 0.5} : null; }).filter(Boolean);
      if(fights.length) return fights.reduce((a, b)=> b.score > a.score ? b : a).sl;
    }
    return aiLanePick(foe, legal);
  }
  const AI_LANE_CONTEST = 1, AI_LANE_NEAR = 1, AI_LANE_MID = [1, 1, 0.5];
  function aiLaneWeight(foe, sl){ const a = Math.abs(sl), f = aiFront(foe, sl);
    const near = !f && (aiFront(foe, sl - 1) || aiFront(foe, sl + 1));
    return 1 + (f ? AI_LANE_CONTEST : near ? AI_LANE_NEAR : 0) + (AI_LANE_MID[a] || 0); }
  function aiLanePick(foe, legal){
    if(!legal.length) return null; const w = legal.map(sl=> aiLaneWeight(foe, sl)), tot = w.reduce((s, x)=> s + x, 0);
    let r = rnd() * tot; for(let i = 0; i < legal.length; i++){ r -= w[i]; if(r < 0) return legal[i]; }
    return legal[legal.length - 1]; }
  function aiLaneBonus(sl){ const a = Math.abs(sl); return a <= 1 ? 0.25 : a === 2 ? 0.1 : 0; }
  function aiLaneTie(foe, a, b){ const lean = allLive(foe).filter(c=> Number.isInteger(c.slot) && aiSees(c)).reduce((t, c)=> t + Math.sign(c.slot), 0);
    if(lean) return Math.sign(a) === Math.sign(lean) ? a : b; return rnd() < 0.5 ? a : b; }
  function aiPowderVs(d, f){ const e = (d && d.effects) || {}; if(!f || !(f.hp > 0) || !(e.sleepPowder || e.poisonPowder || e.paralysisPowder)) return 0; let v = 0;
    if(e.paralysisPowder && (f.atk || 0) > 0 && !f.stunned && eng36Rel(f, 'stun') !== 'immune') v += 0.5 + Math.min(f.atk || 0, 8) * 0.15;
    if(e.sleepPowder && (f.atk || 0) > 0 && !dozing(f) && !effectsOf(f).wakeful && eng36Rel(f, 'sleep') !== 'immune') v += 0.5 + Math.min(f.atk || 0, 8) * 0.15;
    if(e.poisonPowder && !poisonProof(f)) v += 0.3 + Math.min(numN(e.poisonPowder, 1), 4) * 0.15;
    return v; }
  function aiBonusVs(d, f){ if(!d || !f || !(f.hp > 0)) return 0; const e = d.effects || {};
    return giHitBonus(d, f, 'physical') + (e.detonate ? detonateWorth(f.poison || 0, numN(e.detonate, DETONATE_DEF)) : 0); }
  function aiGiWorth(players, aiId, defId){
    const d = CARD_DEFS[defId] || {}, e = d.effects || {}, ai = players[aiId], foe = players[otherId(aiId)]; if(!ai || !foe || d.cardType || d.field) return 0;
    const mine = liveUnits(ai), foes = aiFoes(liveUnits(foe))  , probe = {defId}, ready = c=> !(c.wait > 0) && !c.stunned && !(c.frozen > 0) && !dozing(c);
    const isWolf = id=> txIsA(CARD_DEFS[id], 'Wolf');
    let v = 0;
    if(e.kinRally){ const n = numN(e.kinRally, 1); v += ai.hand.filter(h=> h.defId !== defId && sharesType(probe, {defId:h.defId})).length * n * 1.0; }
    if(e.packHowl){ const n = numN(e.packHowl, 1); v += ai.hand.filter(h=> isWolf(h.defId)).length * n * 0.8; }
    { const arm = (e.armourer ? numN(e.armourer, 1) * 0.5 : 0) + (e.weaponsmith ? numN(e.weaponsmith, 1) : 0); if(arm) v += arm * 2 * (mine.length ? 1 : 0.25); }
    if(e.guard) v += Math.min(2, mine.length) * numN(e.guard, 1) * 0.75;
    mine.forEach(c=>{ const ce = effectsOf(c); if(!ready(c)) return;
      if(ce.kinRally && sharesType(c, probe)) v += numN(ce.kinRally, 1) * 1.5;
      if(ce.packHowl && isWolf(defId)) v += numN(ce.packHowl, 1); });
    if(e.proliferate) v += Math.min(numN(e.proliferate, 1), foes.filter(c=> c.poison > 0).length) * 0.75;
    if(e.prayerWard && prayerNOf(probe) > 0) v += numN(e.prayerWard, 1);
    if(e.hunter){ const vs = hunterVsOf(e); v += foes.filter(c=> hunterMarked(c, vs)).length * numN(e.hunter, 1) * 0.5; }
    if(e.executioner) v += foes.filter(sk3ExecLow  ).length * numN(e.executioner, 1) * 0.5;
    if(e.detonate) v += foes.reduce((t, c)=> t + detonateWorth(c.poison || 0, numN(e.detonate, DETONATE_DEF)), 0) * 0.3;
    if(e.fieldBreaker){ const hz = fieldHazardRules(); v += hz.length && !fieldPaused() ? 1.5 + (mine.length - foes.length) * 0.25 + (rules.arrowSlits && aiId === 1 ? 2 : 0) : -0.5; }
    if((rules.sporeCloud || rules.funkySpores) && resistFactor(defId, 'poison') === 0) v += 1;
    if(rules.thunderstorm && resistFactor(defId, 'shock') < 1) v += 1;
    if(rules.tangledRoots && e.flying) v += 0.5;
    if(rules.graspingBriars && e.flying) v += 0.5;
    if(rules.quicksand && e.flying) v += 0.5;
    if(e.sonar) v += foes.filter(c=>{ const fe = effectsOf(c); return c.smoke > 0 || fe.stealth || fe.shadow; }).length * 0.75 + (field && field.id === 'fog' && !e.flying ? 1 : 0);
    if(e.ink) v += Math.min(3, foes.filter(ready).length) * 0.4;
    if(e.wet) v += Math.min(3, mine.filter(c=>{ const ce = effectsOf(c); return CARD_DEFS[c.defId] && (CARD_DEFS[c.defId].dmgType === 'shock' || ce.shockBolt || ce.shockBlast || ce.electricity || ce.chainLightning); }).length) * 0.5;
    if(e.sweepWide) v += Math.min(4, Math.max(0, foes.length - 1)) * 0.3 * numN(e.sweepWide, 1);
    if(e.excavate) v += (ai.deck.some(id=> isFossilDef(CARD_DEFS[id])) ? 1 : (ai.graveyard || []).length ? 0.6 : -0.5) * numN(e.excavate, 1);
    if(e.counterattack) v += Math.min(3, foes.filter(c=> (c.atk || 0) > 0 && !rangedSwingOf(effectsOf(c))).length) * 0.3;
    if(typeof e.blind === 'number' || e.blind === true) v += Math.min(8, foes.reduce((m, c)=> Math.max(m, c.atk || 0), 0)) * 0.1;
    if(Array.isArray(e.triggers)) e.triggers.forEach(t=>{
      if(t.on === 'onBramble') v += t.whose === 'own' ? (ai.hq && ai.hq.hp < ai.hq.maxHp / 2 ? 1.5 : 0.5) : foes.length < mine.length ? 1.5 : e.flying || e.stealth || e.arrowBramble ? 1 : 0.25;
      if(t.on === 'onAfflict') v += Math.min(3, mine.filter(c=> S2_SOURCES.some(k=> effectsOf(c)[k])).length + (S2_SOURCES.some(k=> e[k]) ? 1 : 0)) * 0.6;
      if(t.on === 'onLow') v += Math.min(1, (d.health || 0) / 12);
      if(t.do === 'muster'){ if(t.who === 'enemy') v -= (foe.hand || []).length ? 2 : 0; else { const fits = ai.hand.filter(h=> h.defId !== defId && musterFits(h.defId, t.fit)); if(fits.length && t.on !== 'onDeath') v += 1 + 0.15 * Math.max(...fits.map(h=>{ const x = CARD_DEFS[h.defId]; return (x.attack || 0) * 2 + (x.health || 0) * 0.5; })); } }
      if(FLURRY_ACTS.includes(t.do) && t.times > 1) v += (flurryN(t.times) - 1) * (Number(t.amount) || 1) * 0.4; });
    if(e.arrowCount > 1) v += (flurryN(e.arrowCount) - 1) * numN(e.arrow || e.archer, 1) * 0.4;
    return v + aiLayWorth(players, aiId, defId, null); }
  function aiCanSwing(c){ return !!c && (c.atk || 0) > 0 && !(c.wait > 0) && !c.chained && !inRitual(c)   && !c.stunned && !(c.frozen > 0) && !dozing(c) && !(c.paralyzed > 0) && !c.cageOf; }
  function aiSwingOdds(c){ return aiCanSwing(c) ? (c.confused > 0 ? 0.5 : 1) : 0; }
  function aiChooseSlotSmartest(players, aiId, defId, legal){
    const foe = players[otherId(aiId)], score = aiSlotScorerSmartest(players, aiId, defId);
    let best = null;
    legal.forEach(sl=>{ const s = score(sl) + aiLaneBonus(sl);
      if(!best || s > best.s + 1e-9 || (Math.abs(s - best.s) <= 1e-9 && (Math.abs(sl) < Math.abs(best.sl) || (Math.abs(sl) === Math.abs(best.sl) && aiLaneTie(foe, sl, best.sl) === sl)))) best = {sl, s}; });
    return best ? best.sl : null;
  }
  function aiSlotScorerSmartest(players, aiId, defId){
    const d = CARD_DEFS[defId] || {}, ai = players[aiId], foe = players[otherId(aiId)];
    const atk = Number(d.attack) || 0, hp = Number(d.health) || 0, ready = !(Number(d.wait) > 0);
    const myTide = isTideDef(d), tideOn = tideEvadeOn() && getTide() !== null, quick = !!((d.effects||{}).quick);
    const myHq = ai.hq ? ai.hq.hp / Math.max(1, ai.hq.maxHp) : 1, blockW = myHq < 0.5 ? 0.6 : 0.3;
    const score = sl=>{ const f = aiFront(foe, sl);
      if(n1DiesOnPlay(d)) return (d.effects || {}).revenge && f ? n1HitWorth(f, atk) * 0.5 : 0;
      if(!f) return ready ? 0.8 + Math.min(atk, 8) * 0.1 : 0.4;
      let hit = 1 - aiSightMissAt(defId, aiId, f); if(tideOn && isTide(f) && !myTide && (!(d.effects||{}).trueStrike || legendaryDodge('tide'))) hit *= 0.5;
      const kills = atk + aiBonusVs(d, f) >= (f.hp || 0) && atk > 0 && hit > 0.5, killNow = kills && ready;
      const odds = aiSwingOdds(f), theyHit = odds > 0, fAtk = Math.max(0, f.atk || 0) * (tideOn && myTide && !isTide(f) ? 0.5 : 1);
      const dies = theyHit && fAtk >= hp && !(killNow && quick);
      let s = killNow ? 3 + ((f.atk || 0) + (f.hp || 0) * 0.45) * 0.1 : kills ? 1.5 : 0;
      if(theyHit) s += Math.min(fAtk, 8) * blockW * odds;
      if(dies) s += -(2.5 + prayerNOf({defId}) * 2) * odds + 0.5 * (1 - odds); else s += 0.5;
      s += aiPowderVs(d, f);
      if((d.effects||{}).sonar && effectsOf(f).stealth) s += 1 + Math.min(Math.max(0, f.atk || 0), 8) * blockW;
      return s; };
    const lay0 = aiLayWorth(players, aiId, defId, null);
    return sl=> score(sl) + aiStandWorth(aiId, defId, sl) + aiLayWorth(players, aiId, defId, sl) - lay0;
  }
  const AI_BLOOM_W = 0.6;
  function aiBloomOdds(bc, pl){
    if(!bc || typeof bc !== 'object') return 0; const w = bloomCopyConds(bc); if(!w.length) return 0;
    const cyc = phaseActive(), tidal = getTide() !== null;
    const p = k=> k === 'kill' || k === 'poisonkill'   || k === 'death'   ? 0.4 : bloomCond(k) ? 1 : (cyc && ['night', 'day', 'twilight', 'sunny', 'dark'].includes(k)) || (tidal && ['tide', 'ebb', 'wet'].includes(k)) ? 0.45 : 0.05;
    const ps = w.map(p); let o = bc.mode === 'or' ? 1 - ps.reduce((t, x)=> t * (1 - x), 1) : ps.reduce((t, x)=> t * x, 1);
    if(pl && (pl.lumber||0) < bloomCopyLumber(bc)) o *= 0.6;
    return o;
  }
  function aiBloomSlotTerm(players, aiId, defId, sl){
    const ai = players[aiId], d = CARD_DEFS[defId] || {}, occ = occupiedSlots(ai);
    const free = n=> inSlotCols(n) && !occ.has(n) && n !== sl && !eqRubbleBlocks(ai, n);
    const copyOf = (a, h)=> a + h * 0.45 + 1.5;
    let v = 0; const bc = (d.effects || {}).bloomCopy;
    if(bc && !isParasiteDef(d)){ const o = aiBloomOdds(bc, ai); if(o > 0) v += o * AI_BLOOM_W * (free(sl - 1) || free(sl + 1) ? copyOf(Number(d.attack)||0, Number(d.health)||0) : 0); }
    allLive(ai).forEach(c=>{ if(!Number.isInteger(c.slot) || c.bloomCopy || c.cageOf || Math.abs(c.slot - sl) !== 1) return;
      const cb = effectsOf(c).bloomCopy; if(!cb || isParasiteDef(CARD_DEFS[c.defId])) return;
      if(free(c.slot + (c.slot - sl))) return;
      const o = aiBloomOdds(cb, ai); if(o > 0) v -= o * AI_BLOOM_W * copyOf(c.atk||0, c.maxHp||0); });
    return v;
  }
  function aiWinEnds(players, aiId, defId, legal){
    const d = CARD_DEFS[defId] || {}, ai = players[aiId], foe = players[otherId(aiId)]; if(!foe.hq) return null;
    const open = legal.filter(sl=> !aiFront(foe, sl)); if(!open.length) return null;
    const atk = Number(d.attack) || 0, ready = !(Number(d.wait) > 0) && !n1DiesOnPlay(d);
    const already = allLive(ai).filter(c=> !(c.wait > 0) && !c.stunned && !aiFront(foe, c.slot)).reduce((t, c)=> t + Math.max(0, c.atk || 0), 0);
    if((ready ? atk : 0) + already < Math.max(1, (foe.hq.hp || 0) + (foe.hq.shield || 0))) return null;
    const far = Math.max(...open.map(Math.abs)); return open.filter(sl=> Math.abs(sl) === far);
  }
  function aiDeckAvgCost(pl){
    if(pl._aiAvgCost != null) return pl._aiAvgCost;
    let n = 0, t = 0; const dc = pl.deckCounts || {};
    Object.keys(dc).forEach(id=>{ const k = Number(dc[id]) || 0; if(!CARD_DEFS[id] || !(k > 0)) return; n += k; t += k * costOfCard(id); });
    if(!n) (pl.deck || []).concat((pl.hand || []).map(h=> h.defId)).forEach(id=>{ if(CARD_DEFS[id]){ n++; t += costOfCard(id); } });
    return (pl._aiAvgCost = n ? t / n : 0);
  }
  function aiReserveOf(pl){ return Math.max(0, aiDeckAvgCost(pl) - 1); }
  const AI_PLAN_NEUTRAL = 0.6, AI_PLAN_WIN = 50;
  function aiPlanPlay(players, aiId, scored){
    const ai = players[aiId], foe = players[otherId(aiId)], smartest = aiSmartest(), sim = aiSim(), opts2 = []; let best = null;
    const better = (s, sl)=> !best || s > best.s + 1e-9 || (Math.abs(s - best.s) <= 1e-9 && sl != null && best.sl != null && (Math.abs(sl) < Math.abs(best.sl) || (Math.abs(sl) === Math.abs(best.sl) && aiLaneTie(foe, sl, best.sl) === sl)));
    const legalAll0 = legalSlots(ai);
    scored.forEach(([hc, worth])=>{ if(!(worth > -50)) return; const d = CARD_DEFS[hc.defId] || {};
      const slotted = !d.cardType && !d.field && !isEvoluteDef(hc.defId) && !isParasiteDef(d);
      const legalAll = (d.effects || {}).huge ? legalSlots(ai, hc.defId) : legalAll0;
      if(!slotted || !legalAll.length){ const s = worth + AI_PLAN_NEUTRAL; if(better(s, null)) best = {hc, sl: null, s}; return; }
      const pk = packPlacementFor(ai, hc.defId), legal = pk != null && legalAll.includes(pk) ? [pk] : legalAll;
      const score = aiSlotScorerSmartest(players, aiId, hc.defId);
      const wins = aiWinEnds(players, aiId, hc.defId, legal);
      legal.forEach(sl=>{ const s = worth + score(sl) + (smartest ? aiLaneBonus(sl) : rnd() * 0.4) + aiBloomSlotTerm(players, aiId, hc.defId, sl) + (wins && wins.includes(sl) ? AI_PLAN_WIN : 0);
        if(sim) opts2.push({hc, sl, s});
        if(better(s, sl)) best = {hc, sl, s}; }); });
    if(sim && opts2.length > 1){ const top = aiSimLook(players, aiId, opts2, best); if(top) return top; }
    return best;
  }
  const AI_SIM = {K: 2, R: 1, PH: 1, gate: 2, W: 0.5, WIN: 40, L2: 1, looks: 0, playouts: 0, fails: 0};
  let aiSimEng = null, aiSimDefs = null, aiSimR = null;
  function aiSimSwing(c){ let a = Math.max(0, effAtk(c) + swarmBonus(c) + defianceBonus(c) + phaseBonus(c) + (c.inspired||0) + tideAtk(c) - chokeOf(c)); if(isRaging(c) && !quietOn()) a *= 2; return a * (c.confused > 0 ? 0.5 : 1); }
  function aiSimProject(players, aiId, H){
    const foeId = otherId(aiId), us = [], mk = (c, mine)=> ({mine, slot: c.slot, tail: hugeTailOf(c), atk: (c.atk || 0) > 0 ? aiSimSwing(c) : 0, hp: (c.hp || 0) + (c.tempHp || 0), arm: nominalArmorOf(c), wait: Math.max(0, (c.wait || 0) - 1)});
    allLive(players[aiId]).forEach(c=>{ if(Number.isInteger(c.slot) && !c.cageOf) us.push(mk(c, true)); });
    aiFoes(allLive(players[foeId])).forEach(c=>{ if(Number.isInteger(c.slot) && !c.cageOf) us.push(mk(c, false)); });
    const hq = pl=> Math.max(0, pl.hq.hp || 0) + Math.max(0, pl.hq.shield || 0); let me = hq(players[aiId]), them = hq(players[foeId]);
    for(let r = 0; r < H && me > 0 && them > 0; r++){
      const front = (mine, sl)=> us.find(u=> u.mine === mine && u.hp > 0 && (u.slot === sl || u.tail === sl)), dmg = new Map(); let toMe = 0, toThem = 0;
      us.forEach(u=>{ if(!(u.hp > 0) || !(u.atk > 0) || u.wait > r) return; const t = front(!u.mine, u.slot);
        if(t) dmg.set(t, (dmg.get(t) || 0) + Math.max(0, u.atk - t.arm)); else if(u.mine) toThem += u.atk; else toMe += u.atk; });
      dmg.forEach((d, u)=>{ u.hp -= d; }); me -= toMe; them -= toThem; }
    const board = mine=> us.reduce((t, u)=> t + (u.mine === mine && u.hp > 0 ? (u.atk + u.hp) / 2 : 0), 0);
    return Math.max(0, me) - Math.max(0, them) + AI_SIM.W * (board(true) - board(false)) + (them <= 0 && me > 0 ? AI_SIM.WIN : me <= 0 && them > 0 ? -AI_SIM.WIN : 0); }
  function aiSimState(){ const fl = {}; Object.keys(floors).forEach(k=>{ fl[k] = Object.assign({}, floors[k]); });
    return {turnNo, phase, field: field && Object.assign({}, field), baseField: baseField && Object.assign({}, baseField), tideStart, zeitStart, windNow, windFrom, windGusts, windRound, windKind, suddenDeath, suddenDeathStage,
      curInitiative, lunar, fullMoonWas, ashyUntil, fieldBreakUntil, combatNo, eng33Pass, firstBloodTaken, perishedTotal, uidCounter, derivedSeq, volcanoRiseFrom, cometRounds, volcanoResetAt,
      en6RainWas, en6DryRun, en6RainSeen, en6SeasonWas, curses: Object.assign({}, curses), floors: fl}; }
  function aiSimLoad(st){ ({turnNo, phase, field, baseField, tideStart, zeitStart, windNow, windFrom, windGusts, windRound, windKind, suddenDeath, suddenDeathStage, curInitiative, lunar, fullMoonWas, ashyUntil,
      fieldBreakUntil, combatNo, eng33Pass, firstBloodTaken, perishedTotal, uidCounter, derivedSeq, volcanoRiseFrom, cometRounds, volcanoResetAt, en6RainWas, en6DryRun, en6RainSeen, en6SeasonWas} = st);
    Object.keys(curses).forEach(k=>{ delete curses[k]; }); Object.assign(curses, st.curses); Object.keys(floors).forEach(k=>{ delete floors[k]; }); Object.assign(floors, st.floors); }
  function aiSimPos(P, aiId){ const hq = pl=> Math.max(0, pl.hq.hp || 0) + Math.max(0, pl.hq.shield || 0), me = hq(P[aiId]), them = hq(P[otherId(aiId)]);
    const board = pl=> allLive(pl).reduce((t, c)=> t + (c.cageOf ? 0 : (Math.max(0, c.atk || 0) + (c.hp || 0)) / 2), 0);
    return me - them + AI_SIM.W * (board(P[aiId]) - board(P[otherId(aiId)])) + (P[otherId(aiId)].hq.hp <= 0 && P[aiId].hq.hp > 0 ? AI_SIM.WIN : P[aiId].hq.hp <= 0 && P[otherId(aiId)].hq.hp > 0 ? -AI_SIM.WIN : 0); }
  function aiSimPlayOut(players, aiId, o, st0, js){
    if(!aiSimEng){ aiSimDefs = Object.assign({}, CARD_DEFS); aiSimR = mulberry32(1); aiSimEng = makeSimEngine(aiSimDefs, ()=> aiSimR(), Object.assign({}, opts, {recordEvents: false, aiAim: true, aiLevel: 2})); }
    Object.assign(aiSimDefs, derivedDefs); aiSimEng.aiSimLoad(st0 || aiSimState()); aiSimR = mulberry32((turnNo * 7919 + aiId * 104729 + 1) >>> 0); AI_SIM.playouts++;
    const P = JSON.parse(js || JSON.stringify(players)), sideOf = id=> id === 1 ? 'A' : 'B', st = {}, foeId = otherId(aiId);
    try{ if(o && o.uid != null && !(/^leader:/.test(o.uid) ? aiSimEng.summonLeader(P, sideOf, aiId, o.uid.slice(7), o.sl == null ? 'left' : o.sl, st, null)   : aiSimEng.placeCard(P, sideOf, aiId, o.uid, o.sl == null ? 'left' : o.sl, st, null))) return null;
      if(!P[foeId].playedThisTurn && (P[foeId].hand || []).length){
        if(!aiSimDefs['ai-sim-wall']) aiSimDefs['ai-sim-wall'] = {id: 'ai-sim-wall', name: 'Wall', attack: 0, health: 30, wait: 0, cost: 0, rarity: 'common', token: true, effects: {}};
        const f = P[foeId], held = new Set([...f.row.left, ...f.row.center, ...f.row.right].filter(x=> x && !x.gap && x.hp > 0).map(x=> x.slot)); let hit = null;
        allLive(P[aiId]).forEach(c=>{ if(Number.isInteger(c.slot) && !((c.wait || 0) > 0) && (c.atk || 0) > 0 && !held.has(c.slot) && (!hit || c.atk > hit.atk)) hit = c; });
        if(hit) aiSimEng.debugSpawnCard(P, sideOf, foeId, 'ai-sim-wall', hit.slot, st, null); }
      let over = aiSimEng.resolveCombat(P, sideOf, st, null, (turnNo + 1) % 2 === 0 ? 1 : 2);
      for(let r = 1; r < AI_SIM.R && !over; r++){
        [1, 2].forEach(pid=>{ P[pid].playedThisTurn = false; P[pid].discardUsedThisTurn = false; });
        aiSimEng.roundStart(P, turnNo + 1 + r, sideOf, st, null); over = aiSimEng.resolveCombat(P, sideOf, st, null, (turnNo + 1 + r) % 2 === 0 ? 1 : 2); }
      if(!over && AI_SIM.PH > 0) return aiSimEng.aiSimProjectOn(P, aiId, AI_SIM.PH);
    }catch(e){ AI_SIM.fails++; return null; }
    return aiSimPos(P, aiId); }
  function aiSimLook(players, aiId, opts2, best){
    if(aiFog && aiFog.size) return null;
    const foe = players[otherId(aiId)]; if(AI_SIM.gate === 2 && (turnNo < 2 || allLive(foe).length < 2)) return null;
    opts2.sort((a, b)=> b.s - a.s || Math.abs(a.sl) - Math.abs(b.sl) || a.sl - b.sl);
    const sig = o=> o.hc.defId + '|' + ((aiFront(foe, o.sl) || {}).uid || 'open'), seen = new Set(), pick = [];
    for(const o of opts2){ if(pick.length >= AI_SIM.K) break; const k = sig(o); if(seen.has(k)) continue; seen.add(k); pick.push(o); }
    if(pick.length < 2) return null;
    AI_SIM.looks++; const st0 = aiSimState(), js = JSON.stringify(players), vals = pick.map(o=> aiSimPlayOut(players, aiId, {uid: o.hc.uid, sl: o.sl}, st0, js)), got = vals.filter(v=> v != null);
    if(!got.length) return null;
    const floor = Math.min(...got); let top = null;
    opts2.forEach(o=>{ const i = pick.indexOf(o), s = o.s + AI_SIM.L2 * ((i >= 0 && vals[i] != null ? vals[i] : floor) - floor); if(!top || s > top.s + 1e-9) top = {hc: o.hc, sl: o.sl, s}; });
    return best.sl == null && best.s > top.s ? best : top; }
  const AI_HIGH_VALUE = 1.5;
  const AI_SAVE_REACH = 2;
  const AI_PLAN_REACH = 3, AI_PLAN_TURNS = 2, AI_PLAN_VALUE = 1.5;
  function aiLosingBadly(players, aiId){
    const ai = players[aiId], foe = players[otherId(aiId)]; if(!ai || !foe || !ai.hq) return false;
    const left = Math.max(0, ai.hq.hp||0) + Math.max(0, ai.hq.shield||0); if(ai.hq.maxHp > 0 && (ai.hq.hp||0) / ai.hq.maxHp < 0.4) return true;
    if(slotMode && aiIncomingOnBramble(players, aiId, null) * 2 >= left) return true;
    const mine = allLive(ai).filter(c=> !c.cageOf), theirs = aiFoes(allLive(foe).filter(c=> !c.cageOf)), atk = l=> l.reduce((t, c)=> t + Math.max(0, c.atk||0), 0);
    return theirs.length >= mine.length + 2 && atk(theirs) >= atk(mine) + 4;
  }
  function aiSavePlan(players, aiId, playable, cardValue){
    const ai = players[aiId]; if(!ai || aiLosingBadly(players, aiId)) return null;
    const paying = playable.filter(hc=> !aiFreeCard(hc.defId)); if(!paying.length) return null;
    const bestNow = paying.reduce((a, b)=> cardValue(b.defId) > cardValue(a.defId) ? b : a), bar = AI_PLAN_VALUE * cardValue(bestNow.defId);
    const cands = ai.hand.filter(hc=>{ const d = CARD_DEFS[hc.defId]; if(!d || d.field || d.darkSummon || playable.includes(hc) || !aiShortOfResources(ai, hc.defId)) return false;
      if(ai._aiSave && ai._aiSave.uid === hc.uid && ai._aiSave.turns >= AI_PLAN_TURNS && ai._aiSave.last !== turnNo) return false;
      if(d.cardType === 'spell' && !isHazardDef(d)) return false;
      return aiResourceGap(ai, hc.defId) <= AI_PLAN_REACH - 1 && cardValue(hc.defId) >= bar; });
    if(!cands.length) return null;
    return cands.reduce((a, b)=> (aiResourceGap(ai, b.defId) < aiResourceGap(ai, a.defId) || (aiResourceGap(ai, b.defId) === aiResourceGap(ai, a.defId) && cardValue(b.defId) > cardValue(a.defId))) ? b : a);
  }
  function aiLeaderToGather(players, aiId){
    const ai = players[aiId]; if(!ai || !ai.leaderPlan || ai.playedThisTurn || !(ai.reserveLeaders && ai.reserveLeaders.length)) return null;
    return ai.reserveLeaders.find(id=> CARD_DEFS[id] && !canPlay(ai, id, null) && aiShortOfResources(ai, id) && aiResourceGap(ai, id) <= 1 && !aiLosingBadly(players, aiId)) || null;
  }
  function aiFreeCard(defId){ const d = CARD_DEFS[defId] || {}; return !(costOfCard(defId) > 0) && !(Number(d.stoneCost) > 0) && !(Number(d.metalCost) > 0); }
  function aiBestKillNow(players, aiId, defId){
    if(!slotMode) return 0; const d = CARD_DEFS[defId] || {}, atk = Number(d.attack) || 0; if(d.cardType || Number(d.wait) > 0 || atk <= 0) return 0;
    const foe = players[otherId(aiId)]; let best = 0;
    legalSlots(players[aiId], defId).forEach(sl=>{ const f = aiFront(foe, sl);
      if(f && atk + aiBonusVs(d, f) >= (f.hp || 0) && aiSightMissAt(defId, aiId, f) < 0.5){ const v = (f.atk || 0) + (f.hp || 0) * 0.45; if(v > best) best = v; } });
    return best;
  }
  function aiDoomed(players, aiId, c){
    if(!slotMode || !c) return false; const f = aiFront(players[otherId(aiId)], c.slot);
    return aiSwingOdds(f) >= 1 && (f.atk || 0) >= (c.hp || 0) + (c.tempHp || 0);
  }
  function aiSacrificePick(ai, cardValue, players){
    const dark = ai.hand.filter(hc=> CARD_DEFS[hc.defId] && CARD_DEFS[hc.defId].darkSummon); if(!dark.length) return null;
    const fodder = allLive(ai).filter(c=> !c.cageOf && !c.isLeader && Number((CARD_DEFS[c.defId].effects||{}).sacrifice) > 0); if(!fodder.length) return null;
    const doomedToo = !!(players && aiSmartest());
    const expendable = (f, newVal)=>{ const fd = CARD_DEFS[f.defId] || {}, hp = f.hp || 0;
      const acts = !((f.wait||0) > 0) && !f.stunned && !(f.frozen > 0) && !dozing(f);
      if((f.prayerTokens||0) >= 2 && !(doomedToo && aiDoomed(players, ai.id, f))) return false;
      return !!fd.token || hp <= 2 || hp <= (f.maxHp || hp) / 3 || ((f.poison||0) + (acts ? (f.bleed||0) : 0)) >= hp || cardValue(f.defId) <= newVal * 0.6 || (doomedToo && aiDoomed(players, ai.id, f)); };
    let best = null;
    dark.forEach(hc=>{ const nv = cardValue(hc.defId), free = canPlay(ai, hc.defId, hc.uid);
      fodder.forEach(f=>{ const n = Number(CARD_DEFS[f.defId].effects.sacrifice);
        if(!canPlay(ai, hc.defId, hc.uid, n)) return;
        const fv = cardValue(f.defId) + (f.prayerTokens||0) * 1.5;
        if(free ? !expendable(f, nv) : !(expendable(f, nv) || fv < nv)) return;
        const key = [fv - (expendable(f, nv) ? 100 : 0), -nv, f.uid];
        if(!best || key[0] < best.key[0] || (key[0] === best.key[0] && (key[1] < best.key[1] || (key[1] === best.key[1] && key[2] < best.key[2])))) best = {hc, fod: f, key}; }); });
    return best;
  }
  function aiFieldWorth(players, aiId, defId){
    const fid = ((CARD_DEFS[defId]||{}).field || {}).id; if(!fid || (field && field.id === fid)) return 0;
    const me = allLive(players[aiId]).filter(c=> !c.cageOf), foe = aiFoes(allLive(players[otherId(aiId)]).filter(c=> !c.cageOf));
    const sum = (arr, f)=> arr.reduce((t, c)=> t + (f(c) || 0), 0), flies = c=> !!effectsOf(c).flying;
    if(FIELDS[fid] && FIELDS[fid].sign){ const g = signOf(CARD_DEFS[defId].field.sign), was = signNow() || {atk:0, hp:0}, n = (g.atk - was.atk) + (g.hp - was.hp) * 0.45, ai = players[aiId];
      const lead = c=> en20IsLeader(c, CARD_DEFS[c._condBase || c.defId]) && !relictOf(c) ? (c.wait > 1 ? 0.5 : 1) : 0;
      const soon = (ai.reserveLeaders || []).concat(ai.hand.map(h=> h.defId).filter(id=> ((CARD_DEFS[id] || {}).effects || {}).leader)).some(id=> CARD_DEFS[id] && aiResourceGap(ai, id) <= 1);
      return n * (sum(me, lead) + (soon ? 0.5 : 0) - sum(foe, lead)); }
    if(fid === 'frozen'){ const hurt = c=> resistFactor(c.defId, 'cold') < 1 || climbs(c) ? 0 : (weaknessFactor(c.defId, 'cold') > 1 ? 2 : 1) * (c.wait > 0 ? 0.5 : 1);
      return (foe.length ? sum(foe, hurt) / foe.length : 0) - (me.length ? sum(me, hurt) / me.length : 0); }
    if(fid === 'heatwave'){ const hurt = c=> resistFactor(c.defId, 'heat') < 1 || climbs(c) ? 0 : (weaknessFactor(c.defId, 'heat') > 1 ? 2 : 1) + (c.hp <= 2 ? 1 : 0);
      return sum(foe, hurt) - sum(me, hurt); }
    if(fid === 'rain'){ const gain = c=> Math.min(2, (c.maxHp||0) - (c.hp||0)) + 0.5; return sum(me, gain) - sum(foe, gain); }
    if(fid === 'fog'){ const swing = c=> flies(c) ? 0 : Math.max(0, c.atk||0);
      return (sum(foe, swing) - sum(me, swing)) / 3; }
    if(fid === 'moon'){ const moon = c=>{ const e = effectsOf(c); return (e.moonborn || e.fullMoon || e.fullMoonGrant) ? 1 : 0; };
      return sum(me, moon) + 0.5 * players[aiId].hand.filter(h=> moon({defId:h.defId})).length - sum(foe, moon); }
    return 0;
  }
  function aiDarkCastWorth(players, aiId, defId){
    const e = (CARD_DEFS[defId]||{}).effects || {}; if(!e.castDarkness || darkRule(players)) return 0;
    const lose = pid=>{ const pl = players[pid]; if(!pl) return 0; const live = allLive(pl).filter(c=> !c.cageOf); if(live.some(c=> illuminates(CARD_DEFS[c.defId]))) return 0;
      return live.reduce((t, c)=>{ const ce = effectsOf(c); return t + (ce.darksight || ce.trueStrike || nocturnalE(ce)   ? 0 : Math.max(0, c.atk || 0)); }, 0) * 0.25; };
    return lose(otherId(aiId)) - lose(aiId);
  }
  function aiSightMissAt(defId, aiId, f){
    const e = (CARD_DEFS[defId]||{}).effects || {}, pl = curPlayers && curPlayers[aiId];
    const lit = illuminates(CARD_DEFS[defId]) || !!(pl && allLive(pl).some(c=> illuminates(CARD_DEFS[c.defId]))) || !!(f && illuminates(CARD_DEFS[f.defId]));
    const ph = phaseActive() ? getPhase() : null, dk = darkRule(); let m = 0;
    if(e.trueStrike) return 0;
    if(dk && !e.darksight && !nocturnalE(e) && !lit) m = dk === 'absolute' ? 1 : dk === 'pitch' ? 0.5 : 0.25;
    if(ph === 'day' && e.sunshy) m = Math.max(m, 0.5);
    if(ph === 'night' && e.nightblind && !lit) m = Math.max(m, 0.5);
    if(sandBlinds(e)) m = Math.max(m, 0.5);
    return m;
  }
  function aiPitch(players, sideOf, aiId, hc, stats, events){
    const y = pitchYieldOfDef(CARD_DEFS[hc.defId]);
    if(recordEvents && events) events.push({type:'discard', side:sideOf(aiId), defId:hc.defId, resource:y.resource, amount:y.amount});
    const onPitch = (recordEvents && events) ? [] : null;
    const r = pitchCard(players, sideOf, aiId, hc, stats, onPitch);
    if(r && onPitch){
      if(r.darkPoints > 0) events.push({type:'devilry', side:sideOf(aiId), defId:hc.defId, amount:r.darkPoints, pitch:true});
      onPitch.forEach(ev=> events.push(ev)); r.rebuild.forEach(ev=> events.push(ev)); }
    return r;
  }
  const SAVE_REACH = 2;
  function aiSpellGainNow(players, aiId, d){
    const sp = (d && d.spell) || {}, n = Number(sp.amount)||0, mine = allLive(players[aiId]), foes = aiFoes(allLive(players[otherId(aiId)]));
    return (sp.do==='hasten' || sp.do==='tailwind') ? mine.reduce((t, c)=> t + Math.min(n, c.wait||0), 0) * 3 + (sp.do==='tailwind' ? mine.filter(c=> ((CARD_DEFS[c.defId]||{}).effects||{}).flying).length * 4 : 0)
      : sp.do==='mend' ? mine.reduce((t, c)=> t + Math.min(n, (c.maxHp||0) - (c.hp||0)), 0) * 0.8
      : sp.do==='sap' ? foes.reduce((t, c)=> t + Math.min(n, c.atk||0), 0) * 2 : 0;
  }
  function aiUsefulNow(players, aiId, hc){
    const ai = players[aiId], d = CARD_DEFS[hc.defId]; if(!d || !canPlay(ai, hc.defId, hc.uid)) return false;
    if(d.field || d.darkSummon) return false;
    if(d.cardType === 'spell' && !isHazardDef(d)) return aiSpellGainNow(players, aiId, d) > 0;
    if(isEvoluteDef(hc.defId)) return !!aiEvoluteBase(ai, hc.defId);
    if(n1DiesOnPlay(d)) return n1Worth(players, aiId, hc.defId, 0) > 0;
    return true;
  }
  function aiResourceGap(pl, defId){
    const d = CARD_DEFS[defId] || {}, g = payGap(pl, costOfCard(defId), d.stoneCost||0, d.metalCost||0);
    let gold = hasBarter(pl) ? Math.max(0, pl.gold||0) : 0, left = 0;
    ['lumber', 'stone', 'metal'].forEach(r=>{ const k = Math.min(g[r], Math.floor(gold / BARTER_GOLD[r])); gold -= k * BARTER_GOLD[r]; left += g[r] - k; });
    return left;
  }
  function aiIncomingOnBramble(players, aiId, extra){
    const ai = players[aiId], foe = players[otherId(aiId)]; let t = 0;
    aiFoes(allLive(foe)).forEach(c=>{ if(!Number.isInteger(c.slot) || c.cageOf) return; const odds = aiSwingOdds(c); if(!(odds > 0)) return;
      if(frontCardAt(ai, c.slot) || (extra != null && extra === c.slot)) return;
      if(effectsOf(c).reach && (frontCardAt(ai, c.slot - 1) || frontCardAt(ai, c.slot + 1) || (extra != null && Math.abs(extra - c.slot) === 1))) return;
      t += Math.max(0, c.atk||0) * odds; });
    return t;
  }
  function aiLethalBlock(players, aiId, playable){
    if(!slotMode) return null; const ai = players[aiId], foe = players[otherId(aiId)]; if(!ai || !foe || !ai.hq || !foe.hq) return null;
    const hpLeft = Math.max(0, ai.hq.hp||0) + Math.max(0, ai.hq.shield||0), incoming = aiIncomingOnBramble(players, aiId, null);
    if(!(incoming >= hpLeft) || !(hpLeft > 0)) return null;
    const units = (playable||[]).filter(hc=>{ const d = CARD_DEFS[hc.defId]; return d && !d.cardType && !d.field && !d.darkSummon && !n1DiesOnPlay(d)   && !isEvoluteDef(hc.defId) && canPlay(ai, hc.defId, hc.uid); });
    if(!units.length) return null;
    const legal = legalSlots(ai);
    {
      const mine = allLive(ai).filter(c=> aiCanSwing(c) && Number.isInteger(c.slot) && !aiFront(foe, c.slot)).reduce((t, c)=> t + Math.max(0, c.atk||0), 0);
      const openLegal = legal.some(sl=> !aiFront(foe, sl));
      const add = openLegal ? Math.max(0, ...units.map(hc=>{ const d = CARD_DEFS[hc.defId]; return Number(d.wait) > 0 ? 0 : Number(d.attack)||0; })) : 0;
      if(mine + add >= Math.max(1, (foe.hq.hp||0) + (foe.hq.shield||0))) return null; }
    let best = null;
    legal.forEach(sl=>{ const a = aiFront(foe, sl); if(!a || frontCardAt(ai, sl)) return; const odds = aiSwingOdds(a); if(!(odds > 0)) return;
      const after = aiIncomingOnBramble(players, aiId, sl);
      units.forEach(hc=>{ const d = CARD_DEFS[hc.defId], key = [incoming - after, Number(d.health)||0, -Math.abs(sl)]; if((d.effects || {}).huge && !legalSlots(ai, hc.defId).includes(sl)) return;
        if(!best || key[0] > best.key[0] || (key[0] === best.key[0] && (key[1] > best.key[1] || (key[1] === best.key[1] && key[2] > best.key[2])))) best = {hc, slot: sl, before: incoming, after, key}; }); });
    return best && best.key[0] > 0 ? best : null;
  }
  function aiShortOfResources(pl, defId){ const d = CARD_DEFS[defId] || {}; if(d.cardType === 'materia' || d.field) return false; return aiResourceGap(pl, defId) > 0; }
  let aiFog = null;
  function aiFogFor(players, aiId){
    if(!(rules && rules.fogOfWar) || !slotMode) return null;
    const ai = players[aiId], foe = players[otherId(aiId)]; if(!ai || !foe) return null;
    const flat = pl=> allBoardCards(pl).filter(c=> c && !c.gap && Number.isInteger(c.slot)).map(c=> ({uid:c.uid, slot:c.slot, defId:c.defId, hp:c.hp, cageOf:c.cageOf}));
    if(!ai._fogSeen) ai._fogSeen = new Set();
    return fogOfWarView(flat(ai), flat(foe).filter(f=> !f.cageOf), CARD_DEFS, ai._fogSeen, {openSlots: legalSlots(ai)}).fogged;
  }
  function aiSees(c){ return !!c && !(aiFog && aiFog.has(c.uid)); }
  function aiFront(pl, slot){ const f = frontCardAt(pl, slot); return aiSees(f) && !inRitual(f)   ? f : null; }
  function aiFoes(list){ list = list.filter(c=> !inRitual(c));   return aiFog ? list.filter(aiSees) : list; }
  function aiHugeLoss(ai, id, cardValue){ const left = (ai.lumber || 0) - costOfCard(id) + 1; let skip = false, best = 0;
    (ai.hand || []).forEach(hc=>{ if(!skip && hc.defId === id){ skip = true; return; } const d = CARD_DEFS[hc.defId] || {}; if(noPlayDef(d) || d.field || d.darkSummon) return;
      if(costOfCard(hc.defId) <= left) best = Math.max(best, cardValue(hc.defId)); });
    return best * 0.5; }
  function aiTakeTurn(players, sideOf, aiId, stats, events){
    aiFog = aiFogFor(players, aiId);
    try{ aiTakeTurnInner(players, sideOf, aiId, stats, events); } finally { aiFog = null; }
  }
  function aiTakeTurnInner(players, sideOf, aiId, stats, events){
    const t0 = Number(players[aiId].tinyPlays) || 0;
    aiTakeTurnOnce(players, sideOf, aiId, stats, events);
    for(let k = 1; k < ACTIONS; k++){
      const ai = players[aiId]; if(ai.playedThisTurn || (ai.skipTurns||0) > 0) break;
      const before = ai.playsThisTurn || 0; aiTakeTurnOnce(players, sideOf, aiId, stats, events);
      if((ai.playsThisTurn || 0) === before) break;
    }
    { const ai = players[aiId];
      for(let k = 0; k < MAX_HAND + 4; k++){ if((ai.skipTurns||0) > 0) break;
        const tinyLeft = ai.hand.some(hc=> noPlayDef(CARD_DEFS[hc.defId]) && canPlay(ai, hc.defId, hc.uid) && !(isGorgeDef(CARD_DEFS[hc.defId]) && ai.hugeOwed > 0));
        const playLeft = !ai.playedThisTurn && (Number(ai.tinyPlays) || 0) > t0 && ai.hand.some(hc=> canPlay(ai, hc.defId, hc.uid));
        if(!tinyLeft && !playLeft) break;
        const h0 = ai.hand.length, p0 = Number(ai.tinyPlays) || 0, d0 = ai.playedThisTurn; aiTakeTurnOnce(players, sideOf, aiId, stats, events);
        if(ai.hand.length >= h0 && (Number(ai.tinyPlays) || 0) === p0 && ai.playedThisTurn === d0) break; } }
    { const ai = players[aiId]; if(ai && (ai.feed || ai.aimedBolt > 0)) try{ eng23AiBramble(players, sideOf, aiId, stats, events); }catch(e){} }
  }
  function aiTakeTurnOnce(players, sideOf, aiId, stats, events){
    const ai = players[aiId];
    const affordable = ai.hand.filter(hc => canPlay(ai, hc.defId, hc.uid));
    const fieldCard = ai.hand.find(hc=> CARD_DEFS[hc.defId] && CARD_DEFS[hc.defId].field && canPlay(ai, hc.defId, hc.uid));
    if(fieldCard && (aiSmart() ? aiFieldWorth(players, aiId, fieldCard.defId) > (aiSmartest() ? 0.5 : 0) : rnd() < 0.5)) placeCard(players, sideOf, aiId, fieldCard.uid, 'left', stats, events);
    if(!ai.leaderPlan && ai.reserveLeaders && ai.reserveLeaders.length && !ai.playedThisTurn){
      const ready = ai.reserveLeaders.filter(id=> CARD_DEFS[id] && canPlay(ai, id, null));
      if(ready.length && (!affordable.length || rules.bossSurge || rnd() < 0.35)){
        const id = ready[Math.floor(rnd()*ready.length)];
        if(summonLeader(players, sideOf, aiId, id, rnd() < 0.5 ? 'left' : 'right', stats, events)){ ai.reserveLeaders = ai.reserveLeaders.filter(x=> x!==id); return; }
      }
    }
    const cardValue = id=>{ const d = CARD_DEFS[id] || {}; return (d.attack||0) + (d.health||0)*0.45 + n1SkillCount(d)*1.5 + costOfCard(id)*2; };
    const useOf = hc=>{ const d = CARD_DEFS[hc.defId] || {}, e = d.effects || {}; let u = cardValue(hc.defId);
      if(d.field) u += aiFieldWorth(players, aiId, hc.defId) > 0 ? 6 : 3;
      else if(!d.cardType){ u -= aiSightMissAt(hc.defId, aiId, null) * 3; if(getTide() !== null && isTideDef(d)) u += 1.5; if(e.flying && (windMode() || rules.landslide)) u += 1; }
      return u; };
    const pitchPick = list=> aiSmartest() ? list.reduce((a, b)=> useOf(b) < useOf(a) ? b : a) : list.reduce((a, b)=> cardValue(b.defId) < cardValue(a.defId) ? b : a);
    if(!ai.playedThisTurn && ai.hand.length > 1 && !((ai.skipTurns||0) > 0)){ const plan = aiDevourPlan(ai, cardValue); if(plan && !(plan.best > 0)) devour(players, sideOf, aiId, plan.dv.uid, plan.food.uid, stats, events); }
    if(!ai.discardUsedThisTurn && ai.hand.length && !((ai.skipTurns||0) > 0)){
      const useful = ai.hand.filter(hc=> aiUsefulNow(players, aiId, hc));
      const short = ai.hand.filter(hc=> !useful.includes(hc) && aiShortOfResources(ai, hc.defId));
      const need = hc=> aiResourceGap(ai, hc.defId);
      const bestNow = useful.length ? useful.reduce((a, b)=> cardValue(b.defId) > cardValue(a.defId) ? b : a) : null;
      const big = short.filter(hc=> !bestNow ? true : (need(hc) <= (aiAim ? AI_PLAN_REACH : AI_SAVE_REACH)   && cardValue(hc.defId) >= (aiAim ? AI_PLAN_VALUE : AI_HIGH_VALUE) * cardValue(bestNow.defId) && !(ai._aiSave && ai._aiSave.uid === hc.uid && ai._aiSave.turns >= AI_PLAN_TURNS)));
      let target = big.length ? big.reduce((a, b)=> (need(b) < need(a) || (need(b) === need(a) && cardValue(b.defId) > cardValue(a.defId))) ? b : a) : null;
      { const lid = aiLeaderToGather(players, aiId); if(lid) target = {uid: 'leader:' + lid, defId: lid, leader: true}; }
      if(aiAim && target){ const near = target, up = big.filter(hc=> hc !== near && need(hc) <= AI_PLAN_REACH && cardValue(hc.defId) >= AI_PLAN_VALUE * cardValue(near.defId)
          && !(ai._aiSave && ai._aiSave.uid === hc.uid && ai._aiSave.turns >= AI_PLAN_TURNS) && !aiLosingBadly(players, aiId));
        if(up.length) target = up.reduce((a, b)=> cardValue(b.defId) > cardValue(a.defId) ? b : a); }
      const endLumber = (ai.lumber||0) - (bestNow ? costOfCard(bestNow.defId) : 0), reserve = aiReserveOf(ai);
      const why = target && (ai.hand.length >= 2 || target.leader) ? 'gather'
        : endLumber < reserve && ai.hand.length >= (useful.length ? 3 : 2) ? 'reserve'
        : !useful.length && ai.hand.length >= MAX_HAND ? 'full' : null;
      if(why){
        let pool = ai.hand.filter(hc=> hc !== target && hc !== bestNow);
        if(!pool.length && aiAim && why === 'gather' && need(target) <= 1 && bestNow && target !== bestNow && cardValue(target.defId) >= AI_PLAN_VALUE * cardValue(bestNow.defId) && !aiLosingBadly(players, aiId)) pool = [bestNow];
        if(!pool.length && why === 'gather' && target.leader && need(target) <= 1 && bestNow) pool = [bestNow];
        if(pool.length) aiPitch(players, sideOf, aiId, pitchPick(pool), stats, events);
      }
    }
    if(!ai.playedThisTurn){ const ix = ai.exile.findIndex(e=> canCastFromExile(ai, e.defId)); if(ix >= 0 && rnd() < 0.7) castFromExile(players, sideOf, aiId, ix, rnd() < .5 ? 'left' : 'right', stats, events); }
    if(!ai.playedThisTurn && ai.hand.length > 1){ const plan = aiDevourPlan(ai, cardValue); if(plan) devour(players, sideOf, aiId, plan.dv.uid, plan.food.uid, stats, events); }
    if(!ai.playedThisTurn && ai.hand.length > 1 && prayerOfferReady(ai)){
      const near = ai.hand.find(hc=> prayerReqOf(hc.defId) > 0 && !canPlay(ai, hc.defId, hc.uid) && canPlay(ai, hc.defId, hc.uid, 0, 1));
      if(near && rnd() < 0.8){ const others = ai.hand.filter(h=> h !== near); const food = others.reduce((a, b)=> cardValue(b.defId) < cardValue(a.defId) ? b : a);
        if(placeCard(players, sideOf, aiId, near.uid, rnd() < 0.5 ? 'left' : 'right', stats, events, {prayerOffer: food.uid})) return; }
    }
    let playable = ai.hand.filter(hc => canPlay(ai, hc.defId, hc.uid) && !(CARD_DEFS[hc.defId] && CARD_DEFS[hc.defId].darkSummon) && !(aiSmart() && CARD_DEFS[hc.defId] && CARD_DEFS[hc.defId].field));
    if(ai.leaderPlan && !ai.playedThisTurn) playable = playable.concat((ai.reserveLeaders || []).filter(id=> CARD_DEFS[id] && canPlay(ai, id, null)).map(id=> ({uid:'leader:' + id, defId:id, leader:true})));
    const bringLeader = (id, side)=>{ if(summonLeader(players, sideOf, aiId, id, side, stats, events)) ai.reserveLeaders = ai.reserveLeaders.filter(x=> x !== id); };
    if(aiAim && !ai.playedThisTurn && playable.length){
      const save = aiSavePlan(players, aiId, playable, cardValue);
      if(save){ const s0 = ai._aiSave; if(!s0 || s0.uid !== save.uid) ai._aiSave = {uid: save.uid, turns: 0, last: null};
        if(ai._aiSave.last !== turnNo){ ai._aiSave.turns += 1; ai._aiSave.last = turnNo; }
        playable = playable.filter(hc=> aiFreeCard(hc.defId)); }
      else if(ai._aiSave && !ai.hand.some(h=> h.uid === ai._aiSave.uid)) ai._aiSave = null; }
    { const sac = aiSacrificePick(ai, cardValue, players);
      if(!(sac && sacrificeSummon(players, sideOf, aiId, sac.hc.uid, sac.fod.uid, stats, events))){
        const darkPick = ai.hand.find(hc=> CARD_DEFS[hc.defId] && CARD_DEFS[hc.defId].darkSummon && canPlay(ai, hc.defId, hc.uid));
        if(darkPick){ let side = rnd() < 0.5 ? 'left' : 'right';
          if(aiSmartest()){ const aim = aiChooseSlot(players, aiId, darkPick.defId); if(aim != null) side = aim; }
          placeCard(players, sideOf, aiId, darkPick.uid, side, stats, events); } } }
    if(!ai.playedThisTurn && aiAim && rules && rules.aiGuardLethal){ const g = aiLethalBlock(players, aiId, playable);
      if(g){ if(g.hc.leader) bringLeader(g.hc.defId, g.slot); else placeCard(players, sideOf, aiId, g.hc.uid, g.slot, stats, events); } }
    if(ai.playedThisTurn) playable = playable.filter(hc=> noPlayDef(CARD_DEFS[hc.defId]));
    const hadPlay = playable.length > 0 && (!ai.playedThisTurn || playable.every(hc=> noPlayDef(CARD_DEFS[hc.defId])));
    if(hadPlay){
      const foe = players[otherId(aiId)], foes = aiFoes(allLive(foe))  , mine = allLive(ai);
      const foeAtk = foes.reduce((t, c)=> t + (c.atk||0), 0), foeFliers = foes.filter(c=> CARD_DEFS[c.defId] && CARD_DEFS[c.defId].effects && CARD_DEFS[c.defId].effects.flying).length;
      const myHq = ai.hq ? ai.hq.hp / Math.max(1, ai.hq.maxHp) : 1, foeHq = foe.hq ? foe.hq.hp / Math.max(1, foe.hq.maxHp) : 1;
      const prayShort = Math.max(0, ...ai.hand.map(hc=> prayerReqOf(hc.defId) - prayerOf(ai)));
      const planOn = aiSmart() && slotMode;
      const situational = id=>{
        const d = CARD_DEFS[id] || {}, e = d.effects || {}; let v = cardValue(id);
        if(prayShort > 0){ const pn = prayerNOf({defId:id}); if(pn > 0) v += Math.min(pn, prayShort) * 2.5 + 1.5; }
        if(myHq < 0.4 || foeAtk > (mine.length+1)*4) v += (d.health||0)*0.5 + ((Number(e.armor)||0) + chainsOfCond(e.chained)  )*2 + (e.bulwark||0)*3;
        if(foeHq < 0.35) v += (d.attack||0)*1.2 + (e.quick ? 4 : 0) + ((e.puncture||0) + (e.perforate||0))*2 + (e.overwhelm ? 3 : 0);
        if(foeFliers) v += (e.flying ? 2 : 0) + (e.reach ? 3 : 0) + ((e.antiAir || e.boomerang || e.bananarang) ? 3 + 2*foeFliers : 0);
        if(d.wait) v -= d.wait * (foeHq < 0.35 || myHq < 0.4 ? 2.5 : 1);
        if((e.huge && !e.tiny) || e.gorge) v -= aiHugeLoss(ai, id, cardValue);
        if(aiSmart() && !d.cardType){ if(getTide() !== null && isTideDef(d)) v += 1.5;
          if(e.flying && (windMode() || rules.landslide)) v += 1;
          v -= aiSightMissAt(id, aiId, null) * 3;
          v += aiDarkCastWorth(players, aiId, id);
          v += aiGiWorth(players, aiId, id);
          if(e.trueStrike) v += foes.filter(c=>{ const fe = effectsOf(c); const pl = k=> fe[k] && !legendaryDodge(k, fe[k]); return pl('evasive') || pl('swift') || pl('flying') || pl('shadow') || (c.smoke > 0 && !legendaryDodge('smoke')); }).length * 0.75;
          if(rules.arrowSlits && aiId === 1 && (d.health||0) <= fxN(rules.arrowSlits, 2)) v -= 1; }
        if(d.cardType === 'spell'){ const sp = d.spell || {}, n = Number(sp.amount)||0;
          const gain = (sp.do==='hasten' || sp.do==='tailwind') ? mine.reduce((t, c)=> t + Math.min(n, c.wait||0), 0) * 3 + (sp.do==='tailwind' ? mine.filter(c=> ((CARD_DEFS[c.defId]||{}).effects||{}).flying).length * 4 : 0)
            : sp.do==='mend' ? mine.reduce((t, c)=> t + Math.min(n, (c.maxHp||0) - (c.hp||0)), 0) * 0.8
            : sp.do==='sap' ? foes.reduce((t, c)=> t + Math.min(n, c.atk||0), 0) * 2 : 0;
          v = gain > 0 ? gain : -99; }
        if(isEquipDef(d)) v = aiEquipWorth(ai, id); else if(isHazardDef(d)) v = aiHazardWorth(players, aiId, id);
        if(isEvoluteDef(id)){ const pick = aiEvoluteBase(ai, id); v = pick ? v + pick.value * 0.6 : -99; }
        if(aiSmartest() && !d.cardType && !planOn){ const kv = aiBestKillNow(players, aiId, id); if(kv > 0) v += 1.5 + kv * 0.1; }
        if(!d.cardType) v += n1Worth(players, aiId, id, v);
        return v + rnd()*(aiSmartest() ? 0.5 : 1.5);
      };
      const scored = playable.map(hc=> [hc, situational(hc.defId)]);
      let best = scored.reduce((a, b)=> b[1] > a[1] ? b : a), planSlot = null;
      if(planOn){ const pick = aiPlanPlay(players, aiId, scored); if(pick){ best = [pick.hc, pick.s]; planSlot = pick.sl; } }
      if(best[1] > -50 && isEquipDef(CARD_DEFS[best[0].defId])) aiEquipPlay(players, sideOf, aiId, best[0], stats, events);
      else if(best[1] > -50 && isHazardDef(CARD_DEFS[best[0].defId])) placeHazard(players, sideOf, aiId, best[0].uid, null, null, stats, events);
      else if(best[1] > -50 && isEvoluteDef(best[0].defId)){ const pick = aiEvoluteBase(ai, best[0].defId);
        if(pick) placeCard(players, sideOf, aiId, best[0].uid, Number.isInteger(pick.card.slot) ? pick.card.slot : 'left', stats, events, {onto: pick.card.uid}); }
      else if(best[1] > -50 && eq2AiParasite(players, sideOf, aiId, best[0], stats, events)){   }
      else if(best[1] > -50 && planSlot != null){ if(best[0].leader) bringLeader(best[0].defId, planSlot); else placeCard(players, sideOf, aiId, best[0].uid, planSlot, stats, events); }
      else if(best[1] > -50){ let side = rnd() < 0.5 ? 'left' : 'right';
        { const aim = aiChooseSlot(players, aiId, best[0].defId); if(aim != null) side = aim; }
        { const pk = packPlacementFor(ai, best[0].defId); if(pk != null) side = pk; }
        if(best[0].leader) bringLeader(best[0].defId, side); else placeCard(players, sideOf, aiId, best[0].uid, side, stats, events); }
    }
    if(!ai.playedThisTurn){ const eq = ai.hand.find(hc=> CARD_DEFS[hc.defId] && CARD_DEFS[hc.defId].cardType === 'equipment');
      if(eq){ const tgt = allLive(ai).filter(c=> canEquip(ai, eq.uid, c.uid)).sort((a, b)=> (b.atk + b.hp) - (a.atk + a.hp))[0]; if(tgt) equip(players, sideOf, aiId, tgt.uid, eq.uid, stats, events); } }
    if(ai.playedThisTurn || (hadPlay && ai.discardUsedThisTurn)){
    } else if(!ai.discardUsedThisTurn && ai.hand.length && (ai.hand.some(hc=> aiShortOfResources(ai, hc.defId)) || (ai.lumber||0) < aiReserveOf(ai) || ai.hand.length >= MAX_HAND)){
      const need = hc=> costOfCard(hc.defId) - (ai.lumber||0);
      const saved = aiAim && ai._aiSave && ai._aiSave.last === turnNo ? ai.hand.find(h=> h.uid === ai._aiSave.uid) : null;
      const target = saved || (ai.hand.length > 1 ? ai.hand.reduce((a, b)=> (need(b) < need(a) || (need(b) === need(a) && cardValue(b.defId) > cardValue(a.defId))) ? b : a) : null);
      const pool = ai.hand.filter(hc=> hc !== target);
      if(pool.length) aiPitch(players, sideOf, aiId, pitchPick(pool), stats, events);
    } else if(!ai.hand.length){
      const loop = Array.isArray(ai.loopCards) ? ai.loopCards.filter(id=> CARD_DEFS[id]) : ['bee-tank'];
      if(loop.length){
        const side = rnd() < 0.5 ? 'left' : 'right';
        debugSpawnCard(players, sideOf, aiId, loop.length===1 ? loop[0] : loop[Math.floor(rnd()*loop.length)], side, stats, events);
      }
    }
  }
  function applyPoisonTicks(players, sideOf, stats, events){
    const [p1, p2] = coinFirst(players);
    const poisoned = [];
    [p1,p2].filter(inUpkeep).forEach(pl=> upkeepUnitsOf(pl).forEach(c=>{ if(c && !c.gap && c.hp > 0 && c.bleed > 0) c._bleedFrom = combatNo; }));
    [p1,p2].filter(inUpkeep).forEach(pl=> upkeepUnitsOf(pl).forEach(c=>{ eng24Cleanse(c);   if(c.poison>0 && isStructureCard(c)) c.poison = 0;   if((c.poison>0 || c.gpoison>0) && eng36Rel(c, 'venom') === 'immune'){ c.poison = 0; c.gpoison = 0; }   if(c.poison>0) poisoned.push({pl,card:c}); }));
    const greater = []; [p1,p2].filter(inUpkeep).forEach(pl=> upkeepUnitsOf(pl).forEach(c=>{ if(c && c.gpoison>0 && isStructureCard(c)) c.gpoison = 0; if(c && !c.gap && c.gpoison>0) greater.push({pl,card:c}); }));
    const cursed = [];
    const g30 = eng30Ground(players);
    if(Object.keys(curses).length || g30.cursed[1] || g30.cursed[2]) [p1,p2].filter(inUpkeep).forEach(pl=> ['left','center','right'].forEach(side=> pl.row[side].forEach(c=>{ const k = cellKeyOf(players, pl.id, c);
      const gn = (c && c.kind !== 'hq' && !c.gap && !c.cageOf && !relictOf(c)) ? (g30.cursed[pl.id] || 0) : 0, n = ((k && curses[k] > 0) ? curses[k] : 0) + gn;
      if(n > 0) cursed.push({pl, card:c, n, ground: gn > 0}); })));
    const hot = []; [p1,p2].filter(inUpkeep).forEach(pl=> upkeepUnitsOf(pl).forEach(c=>{ if(c.chilli > 0 && c.hp > 0) hot.push({pl, card:c}); }));
    for(const {pl,card} of hot){ if(card.hp<=0) continue; const dmg = damageCardFlat(card, 1, 'chilli'); ensureStat(stats, sideOf(pl.id), card.defId).taken += dmg;
      if(recordEvents && events) events.push({type:'statusFx', kind:'chilliBurn', side:sideOf(pl.id), attDefId:card.defId, attUid:card.uid, targetSide:sideOf(pl.id), targetDefId:card.defId, targetUid:card.uid, amount:dmg, mods:dnModsFor(card.uid)}); settleFalls(players, sideOf, stats, events);   }
    { let w2Hurt = false;
      [p1,p2].filter(inUpkeep).forEach(pl=> upkeepUnitsOf(pl).forEach(c=>{ if(!c || c.gap || !(c.hp > 0)) return;
        if(c.toxin > 0 && eng36Rel(c, 'toxin') === 'immune') c.toxin = 0;
        if(c.toxin > 0){ const dmg = damageCardFlat(c, eng36Dot(c, 'toxin', c.toxin)  , 'poison'); w2Hurt = true; ensureStat(stats, sideOf(pl.id), c.defId).taken += dmg;
          if(recordEvents && events) events.push({type:'toxinTick', side:sideOf(pl.id), defId:c.defId, uid:c.uid, dmg, stack:c.toxin, mods:dnModsFor(c.uid)}); settleFalls(players, sideOf, stats, events);   }
        if(c.hp > 0 && c.bound > 0 && c.boundDmg > 0){ const dmg = damageCardFlat(c, eng36Dot(c, 'strangle', c.boundDmg)  , 'strangle'); w2Hurt = true; ensureStat(stats, sideOf(pl.id), c.defId).taken += dmg;
          if(recordEvents && events) events.push({type:'strangleTick', side:sideOf(pl.id), defId:c.defId, uid:c.uid, dmg, mods:dnModsFor(c.uid)}); settleFalls(players, sideOf, stats, events);   } }));
      if(w2Hurt && !poisoned.length && !cursed.length && !greater.length){ removeDeadCards(players, sideOf, {}, stats, events); return; } }
    if(!poisoned.length && !cursed.length && !greater.length){ if(hot.length) removeDeadCards(players, sideOf, {}, stats, events); return; }
    for(const {pl,card} of poisoned){
      if(card.hp<=0 || !(card.poison>0)) continue;
      const dmg = damageCardFlat(card, eng36Dot(card, 'venom', card.poison)  , 'poison');
      ensureStat(stats, sideOf(pl.id), card.defId).taken += dmg;
      const decay = !statusDecayHeld() && card.poison > 0;
      if(decay) card.poison -= 1;
      if(recordEvents && events) events.push({type:'poisonTick', side:sideOf(pl.id), defId:card.defId, uid:card.uid, dmg, decay, mods:dnModsFor(card.uid)});
      settleFalls(players, sideOf, stats, events);
    }
    for(const {pl,card} of greater){
      if(card.hp<=0 || !(card.gpoison>0)) continue;
      const stack = card.gpoison, dmg = damageCardFlat(card, eng36Dot(card, 'venom', GP_PER_STACK * stack)  , 'poison');
      ensureStat(stats, sideOf(pl.id), card.defId).taken += dmg;
      const decay = false;
      if(recordEvents && events) events.push({type:'greaterPoisonTick', side:sideOf(pl.id), defId:card.defId, uid:card.uid, dmg, stack, decay, mods:dnModsFor(card.uid)});
      settleFalls(players, sideOf, stats, events);
    }
    for(const {pl,card,n,ground} of cursed){
      if(card.hp<=0) continue;
      const dmg = damageCardFlat(card, n, 'curse');
      ensureStat(stats, sideOf(pl.id), card.defId).taken += dmg;
      if(recordEvents && events) events.push({type:'curseTick', side:sideOf(pl.id), defId:card.defId, uid:card.uid, dmg, mods:dnModsFor(card.uid), ground: ground || undefined});
      settleFalls(players, sideOf, stats, events);
    }
    removeDeadCards(players, sideOf, {}, stats, events);
  }
  function applyDecayTicks(players, sideOf, stats, events){
    const [p1, p2] = coinFirst(players);
    const decayed = [];
    [p1,p2].filter(inUpkeep).forEach(pl=> upkeepUnitsOf(pl).forEach(c=>{ eng24Cleanse(c);   if(c.decay>0 && eng36Rel(c, 'decay') === 'immune') c.decay = 0;   if(c.decay>0) decayed.push({pl,card:c}); }));
    if(!decayed.length) return;
    for(const {pl,card} of decayed){
      if(card.hp<=0 || !(card.decay>0)) continue;
      const amt = eng36Dot(card, 'decay', card.decay);
      card.atk = Math.max(0, card.atk - amt);
      if(card.baseAtk!=null) card.baseAtk = Math.max(0, card.baseAtk - amt);
      const dmg = damageCardFlat(card, amt, 'decay');
      ensureStat(stats, sideOf(pl.id), card.defId).taken += dmg;
      if(recordEvents && events) events.push({type:'decayTick', side:sideOf(pl.id), defId:card.defId, uid:card.uid, dmg, atk:amt, mods:dnModsFor(card.uid)});
      settleFalls(players, sideOf, stats, events);
    }
    removeDeadCards(players, sideOf, {}, stats, events);
  }
  function fireRoundStartTriggers(players, sideOf, stats, events){
    coinFirst(players).filter(inUpkeep).forEach(pl=>{
      const each = fn=> RESERVE_ACTS ? upkeepUnitsOf(pl).forEach(fn) : ['left','center','right'].forEach(side=> pl.row[side].forEach(fn));
      each(c=>{
        const def = CARD_DEFS[c.defId];
        if(c.hp>0 && def.effects && def.effects.renewal){
          if(eng26IsUndead(c)){ if(eng26Cleansable(null, pl.id, c)) eng26UndeadCure(c, null, sideOf(pl.id), events, c, 'renewal'); } else {
          const hadAny = sk1CleanseUnit(c, Infinity) > 0;
          if(hadAny && recordEvents && events) events.push({type:'statusFx', kind:'cleanse', side:sideOf(pl.id), attDefId:c.defId, attUid:c.uid, targetSide:sideOf(pl.id), targetDefId:c.defId, targetUid:c.uid}); }
        }
        const regenN = ((def.effects && def.effects.regen) ? (def.effects.regen === true ? 1 : Number(def.effects.regen)||0) : 0) + (c.amoreRegen||0);
        if(c.hp>0 && c.hp < c.maxHp && regenN > 0){
          const healed = applyHeal(c, regenN, sideOf(pl.id), events, {ownRegen: true});
          if(healed>0){ fireHealTriggers(players, sideOf, pl.id, c, c, healed, stats, events); }
        }
        if(c.hp>0 && def.effects && def.effects.bloom && !c.stunned){
          const others = upkeepUnitsOf(pl).filter(o=> o.hp>0 && o.uid!==c.uid && o.hp<o.maxHp);
          if(others.length){
            const bloomTarget = others[Math.floor(rnd()*others.length)];
            const bloomHealed = applyHeal(bloomTarget, def.effects.bloom + ((pl.perks && pl.perks.pollen) || 0), sideOf(pl.id), events);
            if(bloomHealed>0){ fireHealTriggers(players, sideOf, pl.id, c, bloomTarget, bloomHealed, stats, events); }
          }
        }
        { const nv = def.effects && (def.effects.nursing || def.effects.healing || def.effects.heal);
          if(c.hp>0 && nv && !c.stunned){
            const n = (nv === true ? 2 : typeof nv === 'object' ? (Number(nv.v)||1)   : (Number(nv)||0)) + ((pl.perks && pl.perks.pollen) || 0);
            if(n > 0) n1Nurse(players, sideOf, pl, c, n, stats, events); } }
        if(c.hp>0 && def.effects && def.effects.cure && !c.stunned){
          const sick = [eng38Best(upkeepUnitsOf(pl).filter(o=> o && !o.gap && o.hp>0 && ((o.poison||0) + (o.gpoison||0)) > 0), (a,b)=> ((b.poison||0) + (b.gpoison||0)) - ((a.poison||0) + (a.gpoison||0)))].filter(Boolean);
          const cn = Math.min(1, w2N(def, 'cure'));
          if(sick.length && eng26IsUndead(sick[0])) eng26UndeadCure(sick[0], cn, sideOf(pl.id), events, c, 'cure');
          else if(sick.length){ const t = sick[0]; const p0 = Math.min(cn, t.poison||0); t.poison -= p0; const g0 = Math.min(cn - p0, t.gpoison||0); if(g0 > 0) t.gpoison -= g0;
            if(p0 + g0 > 0 && recordEvents && events) events.push({type:'statusFx', kind:'cure', side:sideOf(pl.id), attDefId:c.defId, attUid:c.uid, targetSide:sideOf(pl.id), targetDefId:t.defId, targetUid:t.uid, amount:p0 + g0, poison:p0, gpoison:g0 || undefined, bleed:0}); }
          else { const w = eng38Best(upkeepUnitsOf(pl).filter(o=> o && !o.gap && o.hp>0 && o.wound > 0), (a,b)=> b.wound - a.wound);
            if(w){ w.wound = 0; if(recordEvents && events) events.push({type:'statusFx', kind:'cure', side:sideOf(pl.id), attDefId:c.defId, attUid:c.uid, targetSide:sideOf(pl.id), targetDefId:w.defId, targetUid:w.uid, amount:1, poison:0, wound:1, bleed:0}); } }
        }
        if(c.hp>0 && def.effects && def.effects.satiety && c.hp >= c.maxHp){
          const n = Number(def.effects.satiety)||0; c.maxHp += n; c.hp += n;
          if(recordEvents && events) events.push({type:'statusFx', kind:'satiety', side:sideOf(pl.id), attDefId:c.defId, attUid:c.uid, amount:n});
        }
        const readyNow = c.wait===0 && !c.stunned && !(c.frozen>0) && !dozing(c) && !(c.paralyzed>0);
        if(readyNow || trigsOf(def).some(t=> t.on === 'perTurn' && t.whileWaiting)) runCustomTriggers(players, sideOf, pl.id, c, def, 'perTurn', stats, events, readyNow ? undefined : {notReady: true});
      });
    });
    bloomCopyPass(players, sideOf, stats, events);
  }
  function nurseTargetOf(pl, self){ if(!pl) return null; return eng38Pick(upkeepUnitsOf(pl).filter(o=> o && !o.gap && o.hp>0 && (!self || o.uid!==self.uid) && o.hp<o.maxHp)); }
  function fireHealTriggers(players, sideOf, ownerId, healerCard, targetCard, amount, stats, events, cause){
    if(!(amount>0)) return;
    if(recordEvents && events) events.push({type:'heal', side:sideOf(ownerId), attDefId:healerCard.defId, attUid:healerCard.uid, targetDefId:targetCard.defId, targetUid:targetCard.uid, amount, cause: cause || undefined});
    runCustomTriggers(players, sideOf, ownerId, healerCard, CARD_DEFS[healerCard.defId], 'onHeal', stats, events, {healedCard:targetCard, amount});
    runCustomTriggers(players, sideOf, ownerId, targetCard, CARD_DEFS[targetCard.defId], 'onHealed', stats, events, {healerCard, amount});
    const pl = players[ownerId];
    const others = upkeepUnitsOf(pl).filter(c=>c.hp>0 && c.uid!==targetCard.uid);
    others.forEach(oc=> runCustomTriggers(players, sideOf, ownerId, oc, CARD_DEFS[oc.defId], 'onAllyHealed', stats, events, {healedCard:targetCard, healerCard, amount}));
  }
  const STATUS_END_KEYS = ['poison','bleed','decay','frozen','asleep','paralyzed','stunned','staggered','blind','tipsy','confused','shocked','corrode','exposed','wither','irradiation','smoke','scar','petrified','bound','invincible','invisible','webbed','brittle','silenced','stymied','exhaust','grounded','stench'];
  STATUS_END_KEYS.push('exploit', 'tangled', 'pinDown'  , 'feeble', 'hardened', 'emboldened'  , 'hastened'  , 'wound'  , 'vulnerable'  , 'scared'  );
  const statusOn = (c, k)=> k === 'daunt' ? !!(c.daunts && c.daunts.length) : (c[k] === true || c[k] > 0);
  function statusSnap(players){
    if(!recordEvents) return null;
    const snap = new Map();
    [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl) return; upkeepUnitsOf(pl).forEach(c=>{ if(!c || c.gap || !(c.hp > 0)) return;
      const on = STATUS_END_KEYS.concat('daunt').filter(k=> statusOn(c, k)); if(on.length) snap.set(c, {pid, on}); }); });
    return snap;
  }
  function pushStatusEnds(snap, players, sideOf, events){
    if(!snap || !snap.size || !(recordEvents && events)) return;
    const live = new Set(); [1,2].forEach(pid=>{ const pl = players[pid]; if(pl) upkeepUnitsOf(pl).forEach(c=>{ if(c && c.hp > 0) live.add(c); }); });
    snap.forEach(({pid, on}, c)=>{ if(!live.has(c)) return;
      on.forEach(k=>{ if(!statusOn(c, k)) events.push({type:'statusEnd', status:k, side:sideOf(pid), uid:c.uid, defId:c.defId}); }); });
  }
  function useExposed(card, crit){
    card.exposed = Math.max(0, (card.exposed||0) - 1);
    if(recordEvents && shieldEvents && card){ const pid = ownerPidOfCard(card), sd = shieldSideOf ? shieldSideOf(pid) : (pid===1 ? 'A' : 'B'); shieldEvents.push({type:'statusFx', kind:'exposedHit', side:sd, targetSide:sd, targetUid:card.uid, targetDefId:card.defId, amount:card.exposed, crit: crit !== false}); }
    return 1;
  }
  function dozing(c){ return !!c && (c.asleep > 0 || (c._wokeRound != null && c._wokeRound === turnNo) || c.playingDead != null  ); }
  function noteWoke(card){
    if(!(recordEvents && shieldEvents) || !card || !(card.hp > 0)) return;
    const pid = ownerPidOfCard(card); shieldEvents.push({type:'statusEnd', status:'asleep', woke:true, side: shieldSideOf ? shieldSideOf(pid) : (pid===1 ? 'A' : 'B'), uid:card.uid, defId:card.defId});
  }
  const REBUILD_DEF = 2;
  function rebuildCastle(players, sideOf, pid, src, n, stats, events, how){
    const pl = players && players[pid]; if(!pl || !pl.hq || !(pl.hq.hp > 0)) return 0;
    const h = Math.min(Math.max(0, Math.floor(Number(n)||0)), Math.max(0, pl.hq.maxHp - pl.hq.hp)); if(!(h > 0)) return 0;
    pl.hq.hp += h; healWork++;
    if(src && src.defId && stats){ const st = ensureStat(stats, sideOf(pid), src.defId); st.castleRebuilt = (st.castleRebuilt||0) + h; }
    if(recordEvents && events) events.push({type:'rebuild', side:sideOf(pid), defId: src ? src.defId : null, uid: src ? src.uid : null, amount:h, n:Math.floor(Number(n)||0), trigger: how === 'trigger', hp:pl.hq.hp, maxHp:pl.hq.maxHp});
    return h;
  }
  const SK2 = Object.assign({}, SK2_DEFAULTS, (opts && opts.sk2) || {});
  const SK2_RES_RANK = ['lumber', 'stone', 'metal', 'uranium'];
  const SK2_STEALABLE = ['prayerTokens', 'sk2Berries', 'sk2Scavenge', 'sk2Salvage', 'creativity'];
  let sk2SwingHit = null;
  const sk2N = (c, k, d)=> numN(effectsOf(c)[k], d);
  function sk2PosOf(players, c){
    for(const pid of [1,2]){ const pl = players && players[pid]; if(!pl || !c) continue;
      if(allBoardCards(pl).includes(c)){ const x = slotMode ? c.slot : liveSharedPos(pl, c.uid); return x == null ? null : {pid, y: pid === 1 ? 0 : 1, x}; }
      if(pl.reserve) for(let i = 0; i < pl.reserve.length; i++){ const rw = pl.reserve[i]; for(const sl of Object.keys(rw)) if(rw[sl] === c) return {pid, y: pid === 1 ? -(i + 1) : 2 + i, x: Number(sl)}; } }
    return null;
  }
  const sk2Near = (a, b, r)=> !!(a && b && Math.abs(a.y - b.y) <= 1 && Math.abs(a.x - b.x) <= r);
  function sk2TakeRes(pl, n){
    const out = []; let left = Math.max(0, Math.floor(Number(n)||0)); if(!pl) return out;
    for(const r of SK2_RES_RANK){ if(left <= 0) break; const have = Math.max(0, Math.floor(Number(pl[r])||0)), k = Math.min(have, left);
      if(k > 0){ pl[r] = have - k; left -= k; out.push({res:r, n:k}); } }
    return out;
  }
  function sk2HasOpposing(players, a){
    const e = effectsOf(a.att), foe = players[a.enemyId]; if(!foe) return false;
    if(e.stealth || (e.rainrunner && field && field.id === 'rain')) return false;
    if(a.reserve) return rowSwingTarget(foe, a.slot).kind === 'card';
    const me = liveColOf(players[a.attId], a.att.uid); if(!me) return false;
    const ec = combatColumnsOf(foe), live = en=> !!(en && en.kind === 'card' && en.card && en.card.hp > 0 && !inRitual(en.card)  );
    if(slotMode){ if(live(ec[me.col])) return true; }
    else { const mk = Object.keys(combatColumnsOf(players[a.attId])).map(Number).sort((x, y)=> x - y), ek = Object.keys(ec).map(Number).sort((x, y)=> x - y);
      const i = mk.indexOf(me.col) + 1, jf = i + (ek.length - mk.length) / 2, at = j=> j >= 1 && j <= ek.length && live(ec[ek[j - 1]]);
      if(i > 0 && (Number.isInteger(jf) ? at(jf) : (at(Math.floor(jf)) || at(Math.ceil(jf))))) return true; }
    if(RESERVE_ACTS){ const rt = rowTargetAt(foe, me.col); if(rt && rt.row > 0) return true; }
    if(e.reach && !e.crabClaws && !(Number(e.backstab) > 0) && eng37ReachPick(combatColumnsOf(players[a.attId]), ec, me.col, a.att, true)) return true;
    return false;
  }
  function sk2SwingReplaced(players, sideOf, a, stats, events){
    sk2SwingHit = null;
    const e = effectsOf(a.att), side = sideOf(a.attId);
    if(e.milling && SK2.millingAttacks === false){ if(recordEvents && events) events.push({type:'skipTurn', reason:'milling', side, defId:a.att.defId, uid:a.att.uid}); return true; }
    if(!e.harvest) return false;
    const forced = !sk2HasOpposing(players, a);
    if(!forced && !(rnd() < SK2.harvestChance)) return false;
    const got = addLumber(players[a.attId], numN(e.harvest, SK2.harvestLumber));
    ensureStat(stats || {}, side, a.att.defId).lumberGenerated += got;
    if(recordEvents && events) events.push({type:'sk2', kind:'harvest', side, uid:a.att.uid, defId:a.att.defId, amount:got, forced: forced || undefined});
    return true;
  }
  function bxIsArcher(c){ const e = c && effectsOf(c); return !!(e && e.archer && !(Number(e.archer) < 0)); }
  var bxTrigMemo = null;
  function bxTrigs(e, list){
    if(!e || !e.archer || Number(e.archer) < 0) return list;
    if(!bxTrigMemo) bxTrigMemo = new WeakMap(); const m = bxTrigMemo.get(e), n = e.archer + 'x' + flurryN(e.arrowCount); if(m && m.src === list && m.n === n) return m.out;
    const out = list.concat([{on:'onAction', do:'arrow', amount:numN(e.archer, 1), times:flurryN(e.arrowCount), keyword:'archer'}]);
    bxTrigMemo.set(e, {src:list, n, out}); return out;
  }
  var bxBook = null;
  function bxArrowShot(players, sideOf, pid, c, n, stats, events, how, bramble, tip){
    const pl = players[pid], enemy = players[otherId(pid)]; if(!pl || !enemy || !c || !(c.hp > 0)) return false;
    if(bleedTick(sideOf, pid, c, stats, events, 'skill')) return false;
    const amount = Math.max(0, Math.round(Number(n) || 0)) + ((pl.perks && pl.perks.fletcher) ? 1 : 0);
    const opp = opposingCardOf(players, pid, c), near0 = (opp && opp.card && opp.card.hp > 0) ? opp.card : arrowTargetOf(players, pid, c);
    const near = (near0 && !bramble) ? shotRedirect(players, sideOf, pid, c, near0, events) : near0, pulled = lastShotPull; lastShotPull = null;
    const target = (near && !bramble) ? {kind:'card', card: shieldCall(enemy, near) || near} : {kind:'hq'};
    if(c.invisible > 0){ c.invisible = 0; if(recordEvents && events) events.push({type:'statusEnd', status:'invisible', side:sideOf(pid), uid:c.uid, defId:c.defId, attacked:true}); }
    if(recordEvents && events) events.push({type:'arrow', side:sideOf(pid), defId:c.defId, uid:c.uid, targetSide:sideOf(otherId(pid)), targetUid: target.kind === 'card' ? target.card.uid : null, targetDefId: target.kind === 'card' ? target.card.defId : null,
      amount, archer: how === 'archer' || undefined, style: (effectsOf(c).archerStyle || undefined), guardianRedirect: pulled === 'guardian' || undefined, taunted: pulled === 'taunt' || undefined});
    if(helmetDeflects(target, sideOf(otherId(pid)), events)) return true;
    const [amt2, tip2] = en7StatusOnly(tip, amount, target);
    const hit = eng40ArrowShot(()=> fireDamageAction(players, sideOf, pid, c.defId, amt2, 'physical', target, stats, events, bxBook, c.uid, true, true));
    if(hit && tip2 && ownerPidOfCard(hit) !== pid) en7HitStatuses(c, hit, sideOf(pid), sideOf(otherId(pid)), events, 'shot', tip2);
    return true;
  }
  function bxArcherTurn(players, sideOf, a, stats, events, killCredit){
    if(!bxIsArcher(a.att)) return false;
    const book0 = bxBook; bxBook = killCredit || {};
    try{ runCustomTriggers(players, sideOf, a.attId, a.att, CARD_DEFS[a.att.defId], 'onAction', stats, events); } finally{ bxBook = book0; }
    return true;
  }
  function isSprinterDef(def){ return !!(def && Array.isArray(def.tags) && def.tags.includes('Sprinter')); }
  function diveEligible(defOrCard){ const def = defOrCard && defOrCard.defId ? CARD_DEFS[defOrCard.defId] : defOrCard; if(!def) return false;
    const e = def.effects || {}; return !!(e.flying || e.tide || e.quick || isSprinterDef(def)); }
  const PLUNDER_RES = ['gold', 'lumber', 'stone', 'metal'];
  function sk2AfterSwing(players, sideOf, a, stats, events){
    const hit = sk2SwingHit; sk2SwingHit = null; if(!hit || hit.att !== a.att) return;
    const e = effectsOf(a.att); if(!(e.sabotage || e.arson || e.plunder)) return;
    const me = players[a.attId], foe = players[a.enemyId], side = sideOf(a.attId), tSide = sideOf(a.enemyId), ev = recordEvents && events;
    const base = {type:'sk2', side, uid:a.att.uid, defId:a.att.defId, targetSide:tSide};
    if(e.plunder){ const res = PLUNDER_RES.includes(e.plunderRes) ? e.plunderRes : 'gold';
      const k = Math.min(Math.max(0, Math.floor(Number(foe[res])||0)), Math.max(1, Math.round(numN(e.plunder, 1))));
      if(k > 0){ foe[res] -= k; me[res] = (me[res]||0) + k; if(ev) events.push(Object.assign({}, base, {kind:'plunder', amount:k, res})); } }
    if(e.sabotage){ const lost = sk2TakeRes(foe, sk2N(a.att, 'sabotage', SK2.sabotageN));
      if(lost.length && ev) events.push(Object.assign({}, base, {kind:'sabotage', lost, amount:lost.reduce((s, t)=> s + t.n, 0)})); }
    if(e.arson){ const have = Math.max(0, Math.floor(Number(foe.lumber)||0)), k = Math.min(have, sk2N(a.att, 'arson', SK2.arsonN));
      if(k > 0){ foe.lumber = have - k; if(ev) events.push(Object.assign({}, base, {kind:'arson', amount:k})); } }
  }
  const SK2_SCAV = [];
  function sk2ScavengeFeed(players, sideOf, dead, events){
    if(!dead || !players) return; let dp = null; const deadStruct = isStructureCard(dead);
    for(const pid of [1,2]){ const pl = players[pid]; if(!pl) continue;
      for(const c of rowsUnitsOf(pl)){ if(!c || c === dead || c.gap || !(c.hp > 0) || c.cageOf) continue; const e = effectsOf(c);
        for(const K of SK2_SCAV){ if(!e[K.k] || (K.structuresOnly && !deadStruct)) continue;
          if(!dp){ dp = sk2PosOf(players, dead); if(!dp) return; }
          if(!sk2Near(sk2PosOf(players, c), dp, SK2[K.range])) continue;
          const n = sk2N(c, K.k, SK2[K.N]), mv = Number(e[K.M]), m = mv >= 1 ? Math.round(mv) : Math.max(1, Math.round(SK2[K.M])); if(!(n > 0)) continue;
          c[K.fld] = (c[K.fld]||0) + n; let got = 0;
          while(c[K.fld] >= m){ c[K.fld] -= m; got += K.res === 'lumber' ? addLumber(pl, SK2[K.pay]) : addOre(pl, K.res, SK2[K.pay]); }
          if(recordEvents && events) events.push({type:'statusFx', kind:K.fx, side:sideOf(pid), attDefId:c.defId, attUid:c.uid, targetSide:sideOf(pid), targetDefId:c.defId, targetUid:c.uid, amount:n, total:c[K.fld], gain:got || undefined, res:K.res, lumber:(K.res === 'lumber' && got) || undefined, fromUid:dead.uid}); } } }
  }
  function sk2Repair(players, sideOf, pl, c, n, stats, events){
    if(!(n > 0)) return 0; const me = sk2PosOf(players, c);
    const hurt = rowsUnitsOf(pl).filter(s=> s && s !== c && !s.gap && s.hp > 0 && !s.cageOf && s.hp < s.maxHp && isStructureCard(s) && sk2Near(sk2PosOf(players, s), me, SK2.repairRange));
    if(hurt.length){
      const t = eng38Best(hurt, (x, y)=> (y.maxHp - y.hp) - (x.maxHp - x.hp)), h = Math.min(Math.floor(n), t.maxHp - t.hp); if(!(h > 0)) return 0; t.hp += h; healWork++;
      if(recordEvents && events) events.push({type:'heal', side:sideOf(pl.id), attDefId:c.defId, attUid:c.uid, targetDefId:t.defId, targetUid:t.uid, amount:h, cause:'repair'});
      return h; }
    const i0 = events ? events.length : 0, got = rebuildCastle(players, sideOf, pl.id, c, Math.max(1, Math.floor(n * SK2.repairBrambleRate)), stats, events, 'repair');
    if(got > 0 && events && events[i0] && events[i0].type === 'rebuild') events[i0].repair = true;
    return got;
  }
  function sk2BerryGather(players, sideOf, pl, c, n, stats, events){
    if(!c || !pl || !(n > 0)) return; const side = sideOf(pl.id), need = Math.max(1, Math.round(SK2.foragingBerries)), b0 = c.sk2Berries || 0;
    c.sk2Berries = Math.max(b0, Math.min(need, b0 + Math.max(0, Math.round(n))));
    if(c.sk2Berries > b0 && recordEvents && events) events.push({type:'statusFx', kind:'sk2Berry', side, attDefId:c.defId, attUid:c.uid, targetSide:side, targetDefId:c.defId, targetUid:c.uid, amount:c.sk2Berries - b0, total:c.sk2Berries});
    if(c.sk2Berries < need || effectsOf(c).nursingBerries  ) return;
    const hurt = rowsUnitsOf(pl).filter(o=> o && o !== c && !o.gap && o.hp > 0 && !o.cageOf && (o.hp < o.maxHp || o.bleed > 0)); if(!hurt.length) return;
    const t = eng38Best(hurt, (x, y)=> (y.maxHp - y.hp) - (x.maxHp - x.hp)); c.sk2Berries -= need;
    if(recordEvents && events) events.push({type:'statusFx', kind:'sk2BerryEat', side, attDefId:c.defId, attUid:c.uid, targetSide:side, targetDefId:t.defId, targetUid:t.uid, amount:need, total:c.sk2Berries});
    const h = applyHeal(t, Math.max(0, Math.round(SK2.berryHeal)), side, events);
    if(h > 0){ const i0 = events ? events.length : 0; fireHealTriggers(players, sideOf, pl.id, c, t, h, stats, events); if(events && events[i0] && events[i0].type === 'heal') events[i0].cause = 'forage'; }
  }
  function sk2Forage(players, sideOf, pl, c, stats, events){ sk2BerryGather(players, sideOf, pl, c, sk2N(c, 'foraging', SK2.foragingN), stats, events); }
  function buildSizeOf(v){ let a = Number(SK2.fortifyAtk)||0, h = Number(SK2.fortifyHp)||1;
    if(v && typeof v === 'object'){ if(v.attack != null) a = Number(v.attack)||0; if(v.health != null) h = Number(v.health)||1; }
    else if(typeof v === 'string'){ const m = /(\d+)\s*\/\s*(\d+)/.exec(v); if(m){ a = Number(m[1]); h = Number(m[2]); } }
    return {atk: Math.max(0, Math.round(a)), hp: Math.max(1, Math.round(h))}; }
  function sk2PalisadeDefOf(v){
    const sz = buildSizeOf(v), atk = sz.atk, hp = sz.hp, id = 'sk2-palisade~' + atk + 'x' + hp;
    if(!CARD_DEFS[id]){ const look = CARD_DEFS[SK2.fortifyFrom] || {};
      CARD_DEFS[id] = derivedDefs[id] = {id, name:'Palisade'  , icon: look.icon || '🪵', art: look.art, attack:atk, health:hp, wait:0, cost:0,
        rarity:'common', token:true, sk2Palisade:true, archetypes:['Structure'], species:[], effects: Object.assign({}, SK2.fortifyEffects || {})}; }
    return id;
  }
  const FORTIFY_ARMOR_MAX = 2;
  const FORTIFY_PARTS = ['health', 'thorns', 'regen', 'bolt', 'shield', 'armor'], UNFORTIFY_PARTS = ['vulnerable', 'health'];
  function fortifyParts(v, neg){ const out = {}, keys = neg ? UNFORTIFY_PARTS : FORTIFY_PARTS; if(v === true && neg) return {vulnerable: 1}; if(!v) return out;
    if(typeof v === 'object'){ keys.forEach(k=>{ const n = Math.abs(Math.round(Number(v[k])||0)); if(n > 0) out[k] = n; }); return out; }
    String(v).split(/[,;&]/).forEach(s=>{ const t = s.trim().toLowerCase(); if(!t) return; const m = /([+-]?\d+)/.exec(t), n = m ? Math.abs(Number(m[1])) : 1;
      const k = /health|hp/.test(t) ? 'health' : neg ? (/vulnerab/.test(t) ? 'vulnerable' : null) : /thorn/.test(t) ? 'thorns' : /regen/.test(t) ? 'regen' : /bolt/.test(t) ? 'bolt' : /shield/.test(t) ? 'shield' : /armou?r/.test(t) ? 'armor' : null;
      if(k && n > 0) out[k] = (out[k]||0) + n; }); return out; }
  function eng27Grant(players, sideOf, pid, src, events){
    const g = effectsOf(src).grantSkill, sk = g && g.skills && typeof g.skills === 'object' ? g.skills : null; if(!sk || !Object.keys(sk).length) return [];
    const n = Math.max(1, Math.round(Number(g.n) || 2)), s0 = Number.isInteger(src.slot) ? src.slot : 0;
    const allies = eng38TopN(rowsUnitsOf(players[pid]).filter(c=> c && c !== src && !c.gap && c.hp > 0 && !c.cageOf), (a, b)=> Math.abs((a.slot||0) - s0) - Math.abs((b.slot||0) - s0), n, true);
    allies.forEach(c=>{ c.eng27Granted = Object.assign(c.eng27Granted || {}, sk); });
    if(allies.length){ syncPhaseStats(players, sideOf, events); if(recordEvents && events) events.push({type:'statusFx', kind:'eng27Grant', side:sideOf(pid), attUid:src.uid, attDefId:src.defId, targets: allies.map(c=> c.uid), skills: Object.keys(sk), amount:allies.length}); }
    return allies;
  }
  const ENG50_NO_GRANT = new Set(['triggers', 'grantSkill', 'levelStats']);
  function eng50GrantOf(t){ const k = t && typeof t.skill === 'string' ? t.skill.trim() : ''; if(!/^[a-z][A-Za-z0-9]*$/.test(k) || ENG50_NO_GRANT.has(k) || /Grant$/.test(k)) return null;
    const v = t[k]; return {[k]: v == null || v === '' ? true : v}; }
  function eng27Hype(players, sideOf, pid, src, stats, events){
    const n = Math.max(1, Math.round(Number(effectsOf(src).hype) || 1)), s0 = Number.isInteger(src.slot) ? src.slot : 0, side = sideOf(pid);
    const ready = c=> c && c !== src && !c.gap && c.hp > 0 && !c.cageOf && !(c.wait > 0) && !c.stunned && !(c.frozen > 0) && !dozing(c) && !c.chained && !c.petrified;
    const picks = eng38TopN(rowsUnitsOf(players[pid]).filter(ready), (a, b)=> effAtk(b) - effAtk(a), n);
    picks.forEach(c=>{ if(!(c.hp > 0) || players[1].hq.hp <= 0 || players[2].hq.hp <= 0) return;
      if(recordEvents && events) events.push({type:'statusFx', kind:'eng27Hype', side, attUid:src.uid, attDefId:src.defId, targetSide:side, targetUid:c.uid, targetDefId:c.defId, amount:1, ff: combatDepth > 0 || undefined});
      if(combatDepth > 0){ c.ffCounters = (c.ffCounters||0) + 1; return; }
      resolveCombat(players, sideOf, stats || {}, events, pid, {upkeepIds:[], onlyUid:c.uid}); });
    return picks;
  }
  function fortifyBramble(players, sideOf, pid, src, events, neg){
    const pl = players && players[pid]; if(!pl || !pl.hq || !src) return null; const p = fortifyParts(neg ? effectsOf(src).unfortify : effectsOf(src).fortify, neg); if(!Object.keys(p).length) return null;
    if(neg){ if(p.health){ const d = Math.min(p.health, Math.max(0, (pl.hq.maxHp||1) - 1)); pl.hq.maxHp -= d; pl.hq.hp = Math.max(1, Math.min(pl.hq.hp, pl.hq.maxHp)); }
      if(p.vulnerable) pl.hqVulnerable = (pl.hqVulnerable||0) + p.vulnerable; }
    else {
      if(p.health){ pl.hq.maxHp = (pl.hq.maxHp||0) + p.health; pl.hq.hp = (pl.hq.hp||0) + p.health; }
      if(p.thorns) pl.castleThorns = (pl.castleThorns||0) + p.thorns;
      if(p.regen) pl.castleRegen = (pl.castleRegen||0) + p.regen;
      if(p.bolt) pl.castleBolt = (pl.castleBolt||0) + p.bolt;
      if(p.shield) pl.hq.shield = (pl.hq.shield||0) + p.shield;
      if(p.armor){ p.armor = Math.max(0, Math.min(p.armor, FORTIFY_ARMOR_MAX - ((pl.eng27Fort || {}).armor || 0)));
        if(p.armor) pl.hqArmor = (pl.hqArmor||0) + p.armor; else delete p.armor; }
      if(!Object.keys(p).length) return p; }
    { const f = pl.eng27Fort = pl.eng27Fort || {}; Object.keys(p).forEach(k=>{ const kk = neg && k === 'health' ? 'minusHealth' : k; f[kk] = (f[kk]||0) + p[k]; }); }
    if(recordEvents && events) events.push({type:'fortify', side:sideOf(pid), uid:src.uid, defId:src.defId, parts:p, neg: neg || undefined, fort: Object.assign({}, pl.eng27Fort), hp:pl.hq.hp, maxHp:pl.hq.maxHp, shield:pl.hq.shield||0});
    return p;
  }
  function sk2Fortify(players, sideOf, pid, src, stats, events){
    const pl = players && players[pid]; if(!pl || !src || !(src.hp > 0) || !allBoardCards(pl).includes(src)) return null;
    if(slotMode){ syncSlots(pl); const used = new Set(allBoardCards(pl).map(x=> x.slot)), s0 = Number.isInteger(src.slot) ? src.slot : 0;
      if(used.has(s0 - 1) && used.has(s0 + 1)) return null; }
    const tok = spawnBeside(players, sideOf, pid, src, sk2PalisadeDefOf(effectsOf(src).fortification), stats, events, 'sk2Fortify');
    if(tok && recordEvents && events) events.push({type:'sk2', kind:'fortify', side:sideOf(pid), uid:src.uid, defId:src.defId, tokenUid:tok.uid, tokenDefId:tok.defId, slot:tok.slot});
    return tok;
  }
  function sk2ReadyUpkeep(players, sideOf, pl, c, stats, events){
    if(c && c.n1Parcel && !(c.wait > 0) && c.hp > 0 && !c.cageOf && !c.stunned && !(c.frozen > 0) && !dozing(c)) n1HandBerries(players, sideOf, pl, c, stats, events);
    const e = effectsOf(c); if(!(e.repair || e.foraging || e.glean   || (e.fortification && SK2.fortifyEvery > 0))) return;
    if(!c || c.gap || !(c.hp > 0) || c.cageOf || c.wait > 0 || c.stunned || c.frozen > 0 || dozing(c)) return;
    const side = sideOf(pl.id);
    if(e.repair) sk2Repair(players, sideOf, pl, c, sk2N(c, 'repair', SK2.repairN), stats, events);
    if(e.foraging) sk2Forage(players, sideOf, pl, c, stats, events);
    if(e.glean) en20Glean(players, sideOf, pl, c, events);
    if(e.fortification && SK2.fortifyEvery > 0){ c.sk2FortAge = (c.sk2FortAge||0) + 1; if(c.sk2FortAge % Math.round(SK2.fortifyEvery) === 0) sk2Fortify(players, sideOf, pl.id, c, stats, events); }
  }
  function sk2EconomyTrigs(e, list){
    if(e.quarry) list.push({on:'perTurn', do:'gain', resource:'stone', amount:numN(e.quarry, SK2.quarryN), pay:{lumber:SK2.quarryLumber}, keyword:'quarry'});
    const ref = e.refining || e.smelter, timesOf = v=> Math.max(1, Math.min(8, Math.round(numN(v, SK2.smelterN))));
    if(ref){ for(let k = 0, n = timesOf(ref); k < n; k++) list.push({on:'perTurn', do:'gain', resource:'metal', amount:SK2.smelterMetal, pay:{lumber:SK2.smelterLumber, stone:SK2.smelterStone}, keyword:'refining'}); }
    if(e.masonry){ for(let k = 0, n = timesOf(e.masonry); k < n; k++) list.push({on:'perTurn', do:'gain', resource:'stone', amount:1, pay:{lumber:2}, keyword:'masonry'}); }
    if(e.disarm || e.pickpocket){ const kw = e.pickpocket ? 'pickpocket' : 'disarm'; list.push({on:'onSpawn', do:'disarm', lone:true, keyword:kw}); list.push({on:'onHit', do:'disarm', who:'enemy', sub:'subject', keyword:kw}); }
  }
  function econSig(e){ return [e.smelter, e.refining, e.masonry].join('|'); }
  function sk2Price(pay){ return SK2_RES_RANK.map(r=> ({res:r, n:Math.max(0, Math.floor(Number(pay && pay[r])||0))})).filter(x=> x.n > 0); }
  function sk2PayFor(pl, c, t, side, events){
    const price = sk2Price(t.pay), base = {type:'sk2', side, uid: c ? c.uid : null, defId: c ? c.defId : null, price, action:t.do, keyword:t.keyword};
    if(t.do === 'forgeWeapon' && sk2ForgeSlot(pl, c) == null){ if(recordEvents && events) events.push(Object.assign(base, {kind:'noRoom'})); return false; }
    if(!pl || price.some(x=> (Number(pl[x.res])||0) < x.n)){ if(recordEvents && events) events.push(Object.assign(base, {kind:'cantPay'})); return false; }
    price.forEach(x=>{ pl[x.res] = (Number(pl[x.res])||0) - x.n; });
    if(recordEvents && events && price.length) events.push(Object.assign(base, {kind:'pay'}));
    return true;
  }
  function sk2ForgedDefOf(atk, hp){
    atk = Math.max(0, Math.round(Number(atk)||0)); hp = Math.max(0, Math.round(Number(hp)||0)); const id = 'sk2-forged~' + atk + 'x' + hp;
    if(!CARD_DEFS[id]){ const look = CARD_DEFS['quill-spear'] || {};
      CARD_DEFS[id] = derivedDefs[id] = {id, name:'Forged Blade'  , icon:'🗡️', art: look.art, cardType:'equipment', attack:atk, health:hp, cost:0,
        rarity:'common', token:true, sk2Forged:true, archetypes:[], species:[], effects:{}, equip:{grant:{}}}; }
    return id;
  }
  function sk2ForgeSlot(pl, c){
    if(!slotMode || !pl || !c) return null; syncSlots(pl); const s0 = Number.isInteger(c.slot) ? c.slot : 0;
    const free = eqFreeSlots(pl).filter(sl=> !allBoardCards(pl).some(x=> x && x.hp > 0 && x.slot === sl)).sort((a, b)=> Math.abs(a - s0) - Math.abs(b - s0) || Math.abs(a) - Math.abs(b) || a - b);
    return free.length ? free[0] : null;
  }
  function sk2Unequip(c){
    const eqId = c && c.equipment; if(!eqId) return null; const eq = CARD_DEFS[eqId] || {};
    if(c.equipOn){ const a = eq.attack || 0, hp = eq.health || 0;
      c.atk = Math.max(0, c.atk - a); c.baseAtk = Math.max(0, (c.baseAtk || 0) - a); c.maxHp = Math.max(1, c.maxHp - hp); c.hp = Math.max(1, Math.min(c.hp, c.maxHp));
      const keys = Object.keys((eq.equip && eq.equip.grant) || {});
      if(keys.length){ const cur = CARD_DEFS[c.defId], root = CARD_DEFS[(cur && cur.derivedFrom) || c.defId] || cur, eff = Object.assign({}, (cur && cur.effects) || {});
        keys.forEach(k=>{ if(root && root.effects && k in root.effects) eff[k] = root.effects[k]; else delete eff[k]; });
        deriveDef(c, {}); CARD_DEFS[c.defId].effects = eff; } }
    c.equipment = null; c.equipOn = false; c.equipping = 0; return eqId;
  }
  function sk2RunAction(players, sideOf, pid, src, t, stats, events){
    const pl = players && players[pid], side = sideOf(pid); if(!pl || !src) return false;
    if(t.do === 'forgeWeapon'){ const sl = sk2ForgeSlot(pl, src); if(sl == null) return true;
      const did = sk2ForgedDefOf(t.amount != null ? t.amount : SK2.forgeAtk, SK2.forgeHp); eqSlotsOf(pl)[sl] = {defId:did};
      if(recordEvents && events) events.push({type:'equipLaid', side, pid, slot:sl, equipDefId:did, forged:true, byUid:src.uid, byDefId:src.defId});
      floorScan(players, sideOf, stats, events); return true; }
    if(t.do === 'disarm'){
      if(!eqCarrier(src)){ if(recordEvents && events) events.push({type:'sk2', kind:'disarmFull', side, uid:src.uid, defId:src.defId}); return true; }
      const foeId = otherId(pid), foe = players[foeId];
      if(t.lone){ if(!slotMode || !foe || !foe.eqSlots) return true; const s0 = Number.isInteger(src.slot) ? src.slot : 0;
        const sl = eng38Best(Object.keys(foe.eqSlots).map(Number).filter(x=> foe.eqSlots[x] && !eqTamperProof(foe.eqSlots[x].defId)  ).sort((a, b)=> a - b), (a, b)=> Math.abs(a - s0) - Math.abs(b - s0));
        if(sl == null) return true; const got = foe.eqSlots[sl].defId, gotDur = foe.eqSlots[sl].dur, gotLives = foe.eqSlots[sl].lives; delete foe.eqSlots[sl];
        if(recordEvents && events) events.push({type:'sk2', kind:'disarm', side, uid:src.uid, defId:src.defId, targetSide:sideOf(foeId), slot:sl, equipDefId:got, lone:true});
        eqMeet(players, sideOf, pid, src, got, events, 'disarm', gotDur, gotLives); return true; }
      const v = trigSubject; if(!v || !v.equipment || v === src) return true;
      if(eqTamperProof(v.equipment)){ if(recordEvents && events) events.push({type:'sk2', kind:'disarmBlocked', side, uid:src.uid, defId:src.defId, targetSide:sideOf(foeId), targetUid:v.uid, targetDefId:v.defId, equipDefId:v.equipment}); return true; }
      const was = v.equipOn, vDur = v.equipDur, vLives = v.equipLives, got = sk2Unequip(v); v.equipDur = null; v.equipLives = null;
      if(recordEvents && events) events.push({type:'sk2', kind:'disarm', side, uid:src.uid, defId:src.defId, targetSide:sideOf(foeId), targetUid:v.uid, targetDefId:v.defId, equipDefId:got, wasOn:was, atk:v.atk, hp:v.hp, maxHp:v.maxHp});
      eqMeet(players, sideOf, pid, src, got, events, 'disarm', vDur, vLives); return true; }
    return false;
  }
  function bleedFadeAtEnd(players, sideOf, events){
    if(statusDecayHeld()) return;
    [players[1], players[2]].filter(Boolean).filter(inUpkeep).forEach(pl=> upkeepUnitsOf(pl).forEach(c=>{
      if(!c || c.gap || !(c.hp > 0) || !(c.bleed > 0)) return;
      if(c._bleedFrom !== combatNo && c._bledOn !== combatNo) return;
      c.bleed -= 1; if(c.ichorBleed > c.bleed) c.ichorBleed = c.bleed;
      if(recordEvents && events) events.push({type:'bleedFade', side:sideOf(pl.id), defId:c.defId, uid:c.uid, left:c.bleed, atEnd:true}); }));
  }
  function readyOnArrival(players, sideOf, pid, card, stats, events){
    const pl = players[pid]; if(!pl || !card || !(card.hp > 0) || card.wait !== 0 || card.frozen > 0 || card.readyDone || card.cageOf || card.gap) return;
    if(!['left','center','right'].some(k=> (pl.row[k] || []).includes(card))) return;
    const kc = {}; fireReadyFor(players, sideOf, pl, card, stats, events, kc); removeDeadCards(players, sideOf, kc, stats, events);
  }
  function fireReadyFor(players, sideOf, pl, card, stats, events, killCredit){
    if(card.readyDone) return; card.readyDone = true;
    const def = CARD_DEFS[card.defId];
    if(recordEvents && events) events.push({type:'ready', side:sideOf(pl.id), defId:card.defId, uid:card.uid});
    if(def.hatchInto && card.hp > 0){ hatchEggCard(players, sideOf, pl.id, card, stats, events); return; }
    if(!def.effects) return;
    const enemy = players[otherId(pl.id)];
    const triggers = [];
    if(def.effects.onReadyDamage) triggers.push(def.effects.onReadyDamage);
    if(def.effects.missile && def.effects.missile.trigger==='onReady') triggers.push(def.effects.missile);
    for(const eff of triggers){
      const target = pickRandomEnemyTarget(enemy, card);
      const amount = (eff.amount==='attack') ? card.atk : eff.amount;
      fireDamageAction(players, sideOf, pl.id, card.defId, amount, eff.dmgType, target, stats, events, killCredit, card.uid, true);
    }
    if(def.effects.render && def.effects.render.trigger==='onReady'){
      fireRender(players, sideOf, pl.id, card, def.effects.render, stats, events);
    }
    if(def.effects.rocket) fireRocket(players, sideOf, pl.id, card, Number(def.effects.rocket === true ? 1 : def.effects.rocket)||1, stats, events);
    if(def.effects.fireball && card.hp > 0) fireFireball(players, sideOf, pl.id, card, numN(def.effects.fireball, 15), stats, events);
    if(def.effects.meteor && card.hp > 0) fireMeteor(players, sideOf, pl.id, card, numN(def.effects.meteor, 20), stats, events);
    if(def.effects.chilli && card.hp > 0) eatChilli(sideOf, pl.id, card, numN(def.effects.chilli, 2), events);
    runCustomTriggers(players, sideOf, pl.id, card, def, 'onReady', stats, events);
    if(def.effects.converge) convergeBoard(players, sideOf, pl.id, card, def.effects.converge === true ? 'enemy' : def.effects.converge, events);
    if(card.hp > 0) spendOnReady(card, sideOf(pl.id), events);
    const readyEnemy = players[otherId(pl.id)];
    upkeepUnitsOf(pl).filter(c=>c.uid!==card.uid).forEach(src=>{
      runCustomTriggers(players, sideOf, pl.id, src, CARD_DEFS[src.defId], 'onAllyReady', stats, events, {readyCard:card});
    });
    if(readyEnemy){
      upkeepUnitsOf(readyEnemy).forEach(src=>{
        runCustomTriggers(players, sideOf, otherId(pl.id), src, CARD_DEFS[src.defId], 'onEnemyReady', stats, events, {readyCard:card});
      });
    }
  }
  function endOfRoundUpkeep(players, sideOf, stats, events){
    const [p1, p2] = coinFirst(players);
    sk1PunishTick(players, sideOf, stats, events);
    try{ eq2ParasiteTick(players, sideOf, stats, events, true); }catch(e){}
    bleedFadeAtEnd(players, sideOf, events);
    eng24SeqExpire(players, sideOf, events);
    lassoSweep(players, sideOf, events);
    const resUnits = new Set(RESERVE_ACTS ? [p1,p2].filter(Boolean).flatMap(reserveUnitsOf) : []);
    [p1,p2].filter(inUpkeep).forEach(pl=> upkeepUnitsOf(pl).forEach(c=>{
      if(c.shellSkip){ c.shellSkip = false; } c.shellNext = 0;
      rallyTick(c);
      if(c.shellUntil != null && combatNo >= c.shellUntil){ c.shellArmor = 0; c.tempHp = 0  ; c.shellUntil = null; if(recordEvents && events) events.push({type:'statusFx', kind:'shellDown', side:sideOf(pl.id), attUid:c.uid, attDefId:c.defId, targetUid:c.uid, targetDefId:c.defId}); }
    }));
    [p1,p2].filter(inUpkeep).forEach(pl=> upkeepUnitsOf(pl).forEach(c=>{
      c.critUsed = 0;
      if(c.cowerRound === combatNo){ c.cowerRound = null; c.cowering = false; }
      if(c.bleed > 0 || c.ichorBleed) ghostBleedClamp(c);
      c._frenziedThisRound = false;
    }));
    const killCredit = {};
    const eachRow = (pl, fn)=> RESERVE_ACTS ? upkeepUnitsOf(pl).forEach(fn) : ['left','center','right'].forEach(side=> pl.row[side].forEach(fn));
    [p1,p2].filter(inUpkeep).forEach(pl=> eachRow(pl, c=>{
      if(c.hp<=0 || c.explodeFired || c.explodeRemaining===undefined) return;
      const def = CARD_DEFS[c.defId];
      if(!def.effects || !def.effects.explode) return;
      if(c.explodeRemaining>0) c.explodeRemaining -= 1;
      if(c.explodeRemaining<=0){
        c.explodeFired = true;
        const dmg = def.effects.explode.damage;
        const opp = resUnits.has(c) ? (rt=> rt ? {card:rt.card} : null)(rowTargetAt(players[otherId(pl.id)], c.slot)) : opposingCardOf(players, pl.id, c);
        const target = opp ? {kind:'card', card:opp.card} : {kind:'hq'};
        if(recordEvents && events) events.push({type:'explode', side:sideOf(pl.id), defId:c.defId, uid:c.uid,
          targetSide:sideOf(otherId(pl.id)), targetDefId: opp?opp.card.defId:null, targetUid: opp?opp.card.uid:null, dmg});
        fireDamageAction(players, sideOf, pl.id, c.defId, dmg, 'physical', target, stats, events, killCredit, c.uid);
      }
    }));
    const readyNow = [];
    [p1,p2].filter(inUpkeep).forEach(pl=> upkeepUnitsOf(pl).forEach(c=>{
      if(c.reloadRemaining>0){ if(c._reloadJustSet){ c._reloadJustSet = false; } else { c.reloadRemaining -= 1; } }
      let frostTick = false, permaHold = false;
      if(c.permafrost > 0 && !(c.frozen > 0)) c.permafrost = 0;
      if(c.frozen>0){ if(c._frozenJustSet) c._frozenJustSet=false; else if(c.permafrost > 0){ c.permafrost -= 1; permaHold = true; if(!c.permafrost) c.permafrostAfter = combatNo + 2 + PERMAFROST_REST; } else { c.frozen -= 1; frostTick = true; } }
      if(frostTick && c.frozen === 0 && c._readyAfterThaw){ c._readyAfterThaw = false; if(c.wait === 0) readyNow.push({pl, card:c}); }
      if(c.asleep>0 && !c.hibernating){ if(c._asleepJustSet) c._asleepJustSet=false; else c.asleep -= 1; }
      if(c.paralyzed>0){ if(c._paralyzedJustSet) c._paralyzedJustSet=false; else c.paralyzed -= 1; }
      if(c.blind>0){ if(c._blindJustSet) c._blindJustSet=false; else c.blind -= 1; }
      if(c.smoke>0){ if(c._smokeJustSet) c._smokeJustSet=false; else c.smoke -= 1; }
      if(c.bound>0){ if(c._boundJustSet) c._boundJustSet=false; else { c.bound -= 1; if(!c.bound) c.boundDmg = 0; } }
      if(c.tangled>0){ if(c._tangledJustSet) c._tangledJustSet=false; else c.tangled -= 1; }
      if(c.webbed>0){ if(c._webbedJustSet) c._webbedJustSet=false; else c.webbed -= 1; }
      if(c.pinDown>0){ if(c._pinDownJustSet) c._pinDownJustSet=false; else { c.pinDown = 0; c.pinFreed = turnNo; } }
      if(c.brittle>0){ if(c._brittleJustSet) c._brittleJustSet=false; else c.brittle -= 1; }
      if(c.wound>0){ if(c._woundJustSet) c._woundJustSet=false; else c.wound -= 1; }
      sknew1HibernateTick(c, pl.id, sideOf, events);
      ['vulnerable', 'feeble', 'hardened', 'emboldened', 'hastened'  ].forEach(k=>{ if(c[k] > 0){ const j = '_' + k + 'JustSet'; if(c[j]) c[j] = false; else c[k] -= 1; } });
      sk1UpkeepTick(c);
      const sk3Hold = sk3UpkeepTick(c, pl, sideOf, events);
      if(c.invincible>0) c.invincible -= 1;
      if(c.invisible>0) c.invisible -= 1;
      if(c.diveAloft != null && combatNo > c.diveAloft){ c.diveAloft = null; if(recordEvents && events) events.push({type:'diveLand', side:sideOf(pl.id), uid:c.uid, defId:c.defId, mode:c.diveMode}); }
      let moltedNow = false;
      { const shN = Number(((CARD_DEFS[c.defId]||{}).effects||{}).shedding === true ? 3 : ((CARD_DEFS[c.defId]||{}).effects||{}).shedding) || 0;
        if(shN > 0 && c.hp > 0){ c.shedAge = (c.shedAge||0) + 1; if(c.shedAge % shN === 0){ c.atk += 1; c.baseAtk = (c.baseAtk||0) + 1; c.maxHp += 1; c.hp += 1; c.poison = 0; c.gpoison = 0;   c.bleed = 0; c.corrode = 0; c.scar = 0; c.exposed = 0; c.exploit = 0;
          if(recordEvents && events) events.push({type:'statusFx', kind:'shed', side:sideOf(pl.id), attDefId:c.defId, attUid:c.uid, targetSide:sideOf(pl.id), targetDefId:c.defId, targetUid:c.uid, amount:1}); } } }
      { const mN = w2N(c, 'molting');
        if(mN > 0 && c.hp > 0){ c.moltAge = (c.moltAge||0) + 1; if(c.moltAge % 2 === 0){ c.atk += mN; c.baseAtk = (c.baseAtk||0) + mN; c.maxHp += mN; c.hp += mN; c.wait = (c.wait||0) + 1; moltedNow = true;
          if(recordEvents && events) events.push({type:'statusFx', kind:'shed', side:sideOf(pl.id), attDefId:c.defId, attUid:c.uid, targetSide:sideOf(pl.id), targetDefId:c.defId, targetUid:c.uid, amount:mN, molt:true, wait:1}); } } }
      if(c.coffeeNow != null && c.coffeeNow === combatNo && c._coffeeCrashed !== combatNo && c.hp > 0){ c._coffeeCrashed = combatNo; c.stunned = (c.stunned|0) + 1; c._stunnedJustSet = true;
        if(recordEvents && events) events.push({type:'statusFx', kind:'coffeeCrash', side:sideOf(pl.id), attDefId:c.defId, attUid:c.uid, targetSide:sideOf(pl.id), targetDefId:c.defId, targetUid:c.uid}); }
      if(c.coffeeCrash > 0){ c.coffeeCrash -= 1;   if(c.coffeeCrash === 0){ c.stunned = (c.stunned|0) + 1; c._stunnedJustSet = true; if(recordEvents && events) events.push({type:'statusFx', kind:'coffeeCrash', side:sideOf(pl.id), attDefId:c.defId, attUid:c.uid, targetSide:sideOf(pl.id), targetDefId:c.defId, targetUid:c.uid}); } }
      if(c.tipsy>0){ if(c._tipsyJustSet) c._tipsyJustSet=false; else c.tipsy -= 1; }
      if(c.confused>0){ if(c._confusedJustSet) c._confusedJustSet=false; else c.confused -= 1; }
      selfInflict(c);
      if(c.shocked>0){ if(c._shockedJustSet) c._shockedJustSet=false; else c.shocked -= 1; }
      if(c.corrode>0){ if(c._corrodeJustSet) c._corrodeJustSet=false; else c.corrode -= 1; }
      if(c.daunts && c.daunts.length) c.daunts = c.daunts.filter(x=> x.until > combatNo);
      if(c.scared > 0 && !(c.scaredUntil > combatNo)) c.scared = 0;
      if(c.staggered>0){ if(c._staggeredJustSet) c._staggeredJustSet=false; else c.staggered -= 1; }
      if(c.stunned){ if(c._stunnedJustSet) c._stunnedJustSet = false; else c.stunned = Math.max(0, (c.stunned|0) - 1); return; }
      if(permaHold){ if(recordEvents && events) events.push({type:'statusFx', kind:'permafrost', side:sideOf(pl.id), attUid:c.uid, attDefId:c.defId, targetSide:sideOf(pl.id), targetUid:c.uid, targetDefId:c.defId, left:c.permafrost, held:true}); return; }
      if(frostTick){
        if(recordEvents && events) events.push({type:'statusFx', kind:'thaw', side:sideOf(pl.id), attUid:c.uid, attDefId:c.defId, targetSide:sideOf(pl.id), targetUid:c.uid, targetDefId:c.defId, left:c.frozen});
        return; }
      if(c.asleep>0 && !c.hibernating) return;
      if(resUnits.has(c)){ if(c._rowReadyNow){ c._rowReadyNow = false; if(c.wait === 0 && c.hp > 0) readyNow.push({pl, card:c}); } return; }
      if(sk3Hold) return;
      if(c.wait>0 && !moltedNow){
        c.wait -= 1;
        if(c.wait===0 && c.frozen>0) c._readyAfterThaw = true;
        else if(c.wait===0) readyNow.push({pl,card:c});
        else if(recordEvents && events) events.push({type:'waitTick', side:sideOf(pl.id), defId:c.defId, uid:c.uid, waitRemaining:c.wait});
      }
    }));
    { const inNow = new Set(readyNow.map(r=> r.card));
      [p1,p2].filter(inUpkeep).forEach(pl=> ['left','center','right'].forEach(k=> (pl.row[k]||[]).forEach(c=>{
        if(c && !c.gap && c.hp > 0 && !c.cageOf && c.wait === 0 && !(c.frozen > 0) && !c.readyDone && !inNow.has(c)){ readyNow.push({pl, card:c}); inNow.add(c); } }))); }
    for(const {pl,card} of readyNow) fireReadyFor(players, sideOf, pl, card, stats, events, killCredit);
    [p1,p2].filter(inUpkeep).forEach(pl=> eachRow(pl, c=>{
      if(c.wait===0){
        const def = CARD_DEFS[c.defId];
        if(def.effects && def.effects.onReadyGold){
          addLumber(pl, def.effects.onReadyGold);
          ensureStat(stats, sideOf(pl.id), c.defId).lumberGenerated += def.effects.onReadyGold;
          if(recordEvents && events) events.push({type:'lumber', side:sideOf(pl.id), defId:c.defId, uid:c.uid, amount:def.effects.onReadyGold});
        }
        if(def.effects) deliveryEveryTick(pl, c, def, stats, sideOf, events);
        tributeTick(players, sideOf, pl, c, stats, events);
        if(def.effects && def.effects.rebuild && c.hp > 0 && !c.cageOf) rebuildCastle(players, sideOf, pl.id, c, numN(def.effects.rebuild, REBUILD_DEF), stats, events, 'ready');
        sk2ReadyUpkeep(players, sideOf, pl, c, stats, events);
        if(def.effects && def.effects.creative && c.hp > 0 && !c.cageOf){
          const mates = upkeepUnitsOf(pl).filter(x=> x && x.uid !== c.uid && x.hp > 0 && !x.gap && !x.cageOf && !isStructureCard(x));
          if(mates.length){ const t = mates[Math.floor(rnd()*mates.length)], n = numN(def.effects.creative, 1); t.creativity = (t.creativity||0) + n;
            if(recordEvents && events) events.push({type:'statusFx', kind:'creativity', side:sideOf(pl.id), attDefId:c.defId, attUid:c.uid, targetSide:sideOf(pl.id), targetDefId:t.defId, targetUid:t.uid, amount:n, total:t.creativity}); }
        }
        if(def.effects && def.effects.onReadyGrace){
          pl.grace += def.effects.onReadyGrace;
          ensureStat(stats, sideOf(pl.id), c.defId).graceGenerated += def.effects.onReadyGrace;
          if(recordEvents && events) events.push({type:'grace', side:sideOf(pl.id), defId:c.defId, uid:c.uid, amount:def.effects.onReadyGrace});
        }
        if(def.effects && def.effects.onReadyDevilry){
          pl.devilry += def.effects.onReadyDevilry;
          ensureStat(stats, sideOf(pl.id), c.defId).devilryGenerated += def.effects.onReadyDevilry;
          if(recordEvents && events) events.push({type:'devilry', side:sideOf(pl.id), defId:c.defId, uid:c.uid, amount:def.effects.onReadyDevilry});
        }
        if(def.effects && def.effects.inherentDarkness){
          pl.devilry += def.effects.inherentDarkness;
          ensureStat(stats, sideOf(pl.id), c.defId).devilryGenerated += def.effects.inherentDarkness;
          if(recordEvents && events) events.push({type:'devilry', side:sideOf(pl.id), defId:c.defId, uid:c.uid, amount:def.effects.inherentDarkness});
        }
      }
    }));
    chargeTick(players, sideOf, stats, events, inUpkeep);
    quicksandTick(players, sideOf, events);
    removeDeadCards(players, sideOf, killCredit, stats, events);
    prayerTick(players, sideOf, events);
    teleportTick(players, sideOf, stats, events);
  }
  const QUICKSAND_N = 2;
  function quicksandN(){ return fxN(rules.quicksand, QUICKSAND_N); }
  function quicksandTick(players, sideOf, events){
    if(!rules.quicksand || turnNo < 2 || fieldPaused()) return;
    if([1,2].some(pid=> players[pid] && players[pid].hq && players[pid].hq.hp <= 0)) return;
    const n = quicksandN(), sunk = [];
    [1,2].forEach(pid=>{ liveUnits(players[pid]).forEach(c=>{ if(c.gap || !(c.hp > 0) || c.hp >= n || effectsOf(c).flying || isStructureCard(c)) return; sunk.push([pid, c]); }); });
    if(!sunk.length) return;
    if(recordEvents && events) events.push({type:'fieldTick', field:'quicksand', round:turnNo, n, count:sunk.length});
    sunk.forEach(([pid, c])=>{ const hp = c.hp; c.hp = 0; if(recordEvents && events) events.push({type:'fieldTick', field:'quicksandSink', side:sideOf(pid), uid:c.uid, defId:c.defId, hp}); });
  }
  const ONE_SHOT_READY = ['onReadyDamage', 'rocket', 'fireball', 'meteor', 'chilli', 'converge', 'stockpile', 'delivery'  ];
  function spendOnReady(c, side, events){
    const e = effectsOf(c), patch = {}, keys = [];
    const off = k=>{ const v = e[k]; patch[k] = typeof v === 'number' ? 0 : (v && typeof v === 'object') ? null : false; keys.push(k); };
    ONE_SHOT_READY.forEach(k=>{ if(e[k]) off(k); });
    ['missile', 'render'].forEach(k=>{ if(e[k] && typeof e[k] === 'object' && e[k].trigger === 'onReady') off(k); });
    if(e.pearl && (CARD_DEFS[c.defId]||{}).wait > 0) off('pearl');
    if(Array.isArray(e.triggers) && e.triggers.some(t=> t && t.on === 'onReady')){ patch.triggers = e.triggers.filter(t=> !(t && t.on === 'onReady')); keys.push('triggers:onReady'); }
    if(!keys.length) return;
    patchUnitDef(c, patch);
    if(recordEvents && events) events.push({type:'skillSpent', side, uid:c.uid, defId:c.defId, keys});
  }
  function chargeOf(d){ const e = d && d.effects; let c = e && e.charge; if(!c || typeof c !== 'object') c = e && Array.isArray(e.triggers) ? e.triggers.find(t=> t && t.on === 'onCharge') : null; if(!c || typeof c !== 'object') return null; const n = Math.max(1, Math.floor(Number(c.n)||1)); const act = c.do && typeof c.do === 'object' ? c.do : c; return act && act.do ? {n, act} : null; }
  function chargeTick(players, sideOf, stats, events, inUp){
    [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl || (inUp && !inUp(pl))) return;
      upkeepUnitsOf(pl).slice().forEach(c=>{ const def = CARD_DEFS[c.defId], ch = chargeOf(def); if(!ch || !(c.hp > 0) || c.cageOf) return;
        if(c.wait > 0 || c.frozen > 0) return;
        if(c.chargeLeft == null){ c.chargeLeft = ch.n; if(recordEvents && events) events.push({type:'charge', side:sideOf(pid), uid:c.uid, defId:c.defId, left:c.chargeLeft, start:true}); return; }
        if(c.stunned || dozing(c)) return;
        if(c.bound > 0) return;
        c.chargeLeft -= 1;
        const fire = c.chargeLeft <= 0; if(fire) c.chargeLeft = ch.n;
        if(recordEvents && events) events.push({type:'charge', side:sideOf(pid), uid:c.uid, defId:c.defId, left:c.chargeLeft, fired:fire});
        if(fire) runCustomTriggers(players, sideOf, pid, c, {effects:{triggers:[Object.assign({}, ch.act, {on:'onCharge'})]}}, 'onCharge', stats || {}, events); }); });
  }
  const BEAM_EDGE = 5;
  function positionBeamPlan(players, ownerId, card){
    const myCols = combatColumnsOf(players[ownerId]);
    let col = null; Object.keys(myCols).forEach(k=>{ const e = myCols[k]; if(e.kind==='card' && e.card.uid===card.uid) col = Number(k); });
    if(col === null) return null;
    if(col === 0){ const o = opposingCardOf(players, ownerId, card); const t = o && o.card && o.card.hp > 0 && !o.card.cageOf ? [o.card] : []; return {lane:'centre', col, cards:t, hq:true}; }
    const enemyId = otherId(ownerId), foes = allBoardCards(players[enemyId]).filter(c=> c && !c.gap && c.hp > 0 && !c.cageOf);
    const me = liveSharedPos(players[ownerId], card.uid), s = Math.sign(col), out = Math.abs(col), edge = out >= BEAM_EDGE;
    const cards = foes.map(c=> ({c, d: s * (me - liveSharedPos(players[enemyId], c.uid))})).filter(x=> x.d > 1e-9 && (edge || x.d <= out + 1e-9))
      .sort((a, b)=> a.d - b.d).map(x=> x.c);
    return {lane: edge ? 'edge' : 'side', col, cards, hq: !cards.length};
  }
  function firePositionBeam(players, sideOf, ownerId, card, amount, dmgType, stats, events){
    const plan = positionBeamPlan(players, ownerId, card); if(!plan) return null;
    if(bleedTick(sideOf, ownerId, card, stats, events, 'skill')) return null;
    const amt = amount === 'attack' ? Math.max(0, effAtk(card)) : Math.max(0, Number(amount)||0), dt = dmgType || 'magic';
    if(recordEvents && events) events.push({type:'positionBeam', side:sideOf(ownerId), defId:card.defId, uid:card.uid, lane:plan.lane, col:plan.col, amount:amt,
      targetSide:sideOf(otherId(ownerId)), targetUids:plan.cards.map(c=> c.uid), hq:plan.hq});
    const tag = n0=>{ if(events) for(let i = n0; i < events.length; i++){ const e = events[i]; if((e.type==='hit' || e.type==='hitHQ' || e.type==='evaded') && e.attUid===card.uid) e.positionBeam = plan.lane; } };
    plan.cards.forEach(c=>{ if(!(c.hp > 0)) return; const n0 = events ? events.length : 0; fireDamageAction(players, sideOf, ownerId, card.defId, amt, dt, {kind:'card', card:c}, stats, events, null, card.uid); tag(n0); });
    if(plan.hq){ const n0 = events ? events.length : 0; fireDamageAction(players, sideOf, ownerId, card.defId, amt, dt, {kind:'hq'}, stats, events, null, card.uid); tag(n0); }
    return plan;
  }
  function removeDeadCards(players, sideOf, killCredit, stats, events){
    const kills = new Set(), book = killCredit || {}, layer0 = trigLayer;
    for(let guard=0; guard<TRIGGER_LAYER_CAP + 1; guard++){
      trigLayer = layer0 + guard;
      try{ removeDeadCardsPass(players, sideOf, book, stats, events, kills); } finally{ trigLayer = layer0; }
      if(![players[1], players[2]].some(pl=> pl && (RESERVE_ACTS ? rowsUnitsOf(pl) : allBoardCards(pl)).some(c=> c.hp<=0 || c.fell))) break;
    }
    if(RESERVE_ROWS) sweepDeadReserves(players, sideOf, book, stats, events, kills);
    exposeLonely(players, sideOf, events);
    noteDarkCast(players, sideOf, events);
    if(kills.size) fireOnKillTriggers(players, sideOf, kills, stats, events);
    if(eq2DropQ.length) eq2Drops(players, sideOf, stats, events);
    crownSweep(players, sideOf, events);
    if(!trDirty && rageGrantFlips(players)) trDirty = true;
    if(trDirty){ trDirty = false; try{ syncPhaseStats(players, sideOf, events); }catch(e){} }
    else if([1,2].some(pid=> players[pid] && upkeepUnitsOf(players[pid]).some(c=> c && c._hasteQuick))) computeSpeeds(players);
    return kills;
  }
  function fireOnKillTriggers(players, sideOf, keys, stats, events){
    [players[1], players[2]].forEach(pl=> pl && rowsUnitsOf(pl).forEach(c=>{
      if(!c || !(c.hp > 0)) return;
      if(keys.has(statKey(sideOf(pl.id), c.defId))){ c.bloomKill = true;   runCustomTriggers(players, sideOf, pl.id, c, CARD_DEFS[c.defId], 'onKill', stats || {}, events); }
    }));
  }
  function killerCreditOf(players, sideOf, pl, card){
    if(card.killedBy == null) return null;
    let pid = null, defId = card.killedByDef || null;
    for(const q of [1,2]){ const k = players[q] && rowsUnitsOf(players[q]).find(x=> x && x.uid === card.killedBy); if(k){ pid = q; defId = defId || k.defId; break; } }
    if(pid == null) pid = card.killedByPid;
    if(pid == null || pid === pl.id || !defId) return null;
    return new Set([statKey(sideOf(pid), defId)]);
  }
  function exposeLonely(players, sideOf, events){
    [1, 2].forEach(pid=>{ const me = players[pid], foe = players[otherId(pid)]; if(!me || !foe || allLive(foe).length) return;
      allLive(me).forEach(c=>{ if(!(c.exploit > 0)) return; const had = c.exploit; c.exploit = 0;
        if(recordEvents && events){ const sd = sideOf ? sideOf(pid) : (pid===1 ? 'A' : 'B'); events.push({type:'statusFx', kind:'exploitFade', side:sd, targetSide:sd, targetUid:c.uid, targetDefId:c.defId, amount:had}); } }); });
  }
  function isFallen(c){ return !!(c && !c.gap && (c.hp <= 0 || c.fell)); }
  function settleFalls(players, sideOf, stats, events, book){ if([1, 2].some(pid=> players[pid] && rowsUnitsOf(players[pid]).some(isFallen))) removeDeadCards(players, sideOf, book || {}, stats || {}, events); }
  function removeDeadCardsPass(players, sideOf, killCredit, stats, events, kills){
    const [p1, p2] = coinFirst(players);
    const deadEntries = [];
    [p1, p2].forEach(pl=> pl && rowsUnitsOf(pl).forEach(c=>{ if(c && c.fell && c.hp > 0) c.hp = 0; }));
    sknew1Endure(players, sideOf, killCredit, events);
    eng33PlayDead(players, sideOf, killCredit, events);
    [p1,p2].forEach(pl=>{
      ['left','center','right'].forEach(side=>{
        pl.row[side].forEach(c=>{ if(c.hp<=0) deadEntries.push({pl, side, card:c}); });
      });
    });
    if(RESERVE_ACTS) [p1,p2].forEach(pl=>{ if(pl && pl.reserve) pl.reserve.forEach((rw, i)=> Object.keys(rw).forEach(sl=>{ const c = rw[sl]; if(c && c.hp <= 0) deadEntries.push({pl, side:null, card:c, res:i + 1}); })); });
    if(!deadEntries.length) return;
    const deadCards = new Set(deadEntries.map(d=> d.card));
    function reviveReturn(rv){ const {pl, card} = rv, mySide = sideOf(pl.id);
      for(const z of [pl.graveyard, pl.exile]){ const k = z.indexOf(rv.entry); if(k >= 0){ z.splice(k, 1); break; } }
      delete killCredit[card.uid];
      card.revivedOnce = true; card.hasRemovalCounter = true; card.undeadToken = true; card.token = true;
      card.hp = 1; card.fell = false;   card.maxHp = Math.max(1, card.maxHp || 0);   card.killedBy = null; card.killedByDef = null; card.killedByPid = null;
      card.poison = 0; card.gpoison = 0;   card.decay = 0; card.exposed = 0; card.exploit = 0;   card.vulnerable = 0; card.feeble = 0;   card.scar = 0; card.stunned = false;
      card.frozen = 0; card.asleep = 0; card._wokeRound = null;   card.paralyzed = 0; card.bleed = 0; card.prayerTokens = 0; card.brittle = 0;   card.curse = 0;
      card.shellArmor = 0; card.shellSkip = false; card.shellNext = 0; card.tempHp = 0; card.shellUntil = null; card.shellQuiet = null;
      if(slotMode && Number.isInteger(rv.slot)) card.slot = rv.slot;
      if(card.boon === 'restlessDead'){ card.hp = Math.max(1, card.maxHp); boonFire(card, 'revive', events); }
      if(recordEvents && events) events.push({type:'revive', side:mySide, defId:card.defId, uid:card.uid, undead:true, token:true, ...(card.hp > 1 ? {hp: card.hp} : {})  }); }
    const spawns = [], freed = [], retributions = [], splits = [], relics = [], revives = [];
    const eng25Deaths = [];
    deadEntries.forEach(({pl, side, card, res})=>{
      const mySide = sideOf(pl.id);
      if(card.cageOf){ freed.push({owner: card.cageOwner, leaderDefId: card.cageOf, slot: card.slot, hostSide: mySide, uid: card.uid}); return; }
      const cdef = CARD_DEFS[card.defId];
      if(card.crowned) crownOnDeath(players, sideOf, pl.id, card, killCredit, events);
      const reviving = !!(cdef.effects && cdef.effects.undead && !card.revivedOnce && !card.nullified);
      const rv = reviving ? {pl, side, card, slot: card.slot, entry: null} : null; if(rv) revives.push(rv);
      ensureStat(stats, mySide, card.defId).deaths += 1;
      if(effectsOf(card).meld) trDirty = true;
      if(card.isLeader || card.gladiatorLeader || (cdef.effects && cdef.effects.leader)) trDirty = true;
      if(!isStructureCard(card)){ pl.diedThisFight = (pl.diedThisFight || 0) + 1; if(thrInPlay){ trDirty = true; thrSeeDeath(players, pl); } bloomSeeDeath(players, card); }
      if(!cdef.relicOf){ perishedTotal += 1; if((pl.devilry||0) < 10) pl.devilry = (pl.devilry||0) + 1; }
      let credit = killCredit[card.uid];
      if(!credit){ credit = killerCreditOf(players, sideOf, pl, card); if(credit) killCredit[card.uid] = credit; }
      const bounty = cdef.relicOf ? 0 : bountyOf(cdef);
      const deathEv = {type:'death', side:mySide, defId:card.defId, uid:card.uid}; if(res) deathEv.reserve = true;   if(card.nullified) deathEv.nullified = true; if(rv) deathEv.revives = true;
      if(recordEvents && events) events.push(deathEv);
      eng33PoisonousDeath(players, sideOf, pl, card, events);
      wcDeath(players, sideOf, pl, card, events);
      amoreBreak(players, sideOf, card, events);
      carrionFeed(players, sideOf, card, events);
      en8DeathFeed(players, sideOf, card, pl.id, events);
      sk1KillCreature(players, sideOf, card, stats, events);
      sk3AnyDeath(players, sideOf, card, stats, events);
      if(credit){
        const sidesCredited = new Set();
        credit.forEach(key=>{
          const parts = key.split('|');
          if(kills) kills.add(key);
          ensureStat(stats, parts[0], parts[1]).kills += 1;
          sidesCredited.add(parts[0]);
          { const kp = players[parts[0]==='A' ? 1 : 2]; if(kp && kp.perks && kp.perks.crown){
              const killer = rowsUnitsOf(kp).find(x=> x.hp > 0 && (x.defId === parts[1] || (CARD_DEFS[x.defId]||{}).derivedFrom === parts[1]));
              if(killer){ killer.atk += 1; killer.baseAtk += 1; if(recordEvents && events) events.push({type:'statusFx', kind:'grit', side:parts[0], attDefId:killer.defId, attUid:killer.uid, amount:1}); } } }
          const kd = CARD_DEFS[parts[1]], midas = kd && kd.effects && Number(kd.effects.midas);
          if(midas > 0 && false){   }
        });
      }
      const nulled = !!card.nullified;
      const turned = !!(cdef.effects && cdef.effects.lupus && !nulled && !rv && !card.cageOf);
      if(turned){ spawns.push({pl, side, res, slot:card.slot, near:card.slot, fromUid:card.uid, defId:lupusDefOf(cdef.effects.lupus), count:1, kind:'lupus'}); ensureStat(stats, mySide, card.defId).spawnedTokens += 1; }
      if(cdef.lupusDebt && !nulled) lupusDebtPaid(pl, mySide, card, cdef, stats, events);
      { const f = res ? null : floorAt(pl.id, card.slot), fs = sideOf(otherId(pl.id)); if(f && f.kind === 'bounty' && credit && !cdef.relicOf && [...credit].some(k=> k.split('|')[0] === fs)){
          const kp = players[otherId(pl.id)], gold = resourceInFight(players, kp.id, 'gold').use, n = gold ? addGold(kp, f.n) : addLumber(kp, f.n);
          if(recordEvents && events) events.push(gold ? {type:'gold', side:fs, amount:n, why:'bounty', fromUid:card.uid, fromDefId:card.defId, pid:pl.id, slot:card.slot} : {type:'bounty', side:fs, amount:n, fromDefId:card.defId, uid:card.uid, zone:true}); } }
      if(bounty > 0 && !nulled){
        const foe = players[otherId(pl.id)], side2 = sideOf(foe.id);
        addLumber(foe, bounty);
        if(recordEvents && events) events.push({type:'bounty', side:side2, amount:bounty, fromDefId:card.defId, uid:card.uid});
      }
      if(cdef.effects && anadromousOf(cdef.effects) === 'fresh' && !nulled && CARD_DEFS[ANAD_FRY]){
        spawns.push({pl, side, res, src:card, slot: rv ? null : card.slot, near: card.slot, beside: !!rv, fromUid:card.uid, defId:ANAD_FRY, count:1});
        ensureStat(stats, mySide, card.defId).spawnedTokens += 1;
      }
      if(cdef.effects && cdef.effects.onDeathSpawn && !nulled){
        spawns.push({pl, side, res, src:card, slot: rv ? null : card.slot, near: card.slot, beside: !!rv  , fromUid:card.uid, defId:cdef.effects.onDeathSpawn.defId, count:cdef.effects.onDeathSpawn.count||1});
        ensureStat(stats, mySide, card.defId).spawnedTokens += (cdef.effects.onDeathSpawn.count||1);
      }
      const hasExileOnDeath = cdef.effects && Array.isArray(cdef.effects.triggers) && cdef.effects.triggers.some(t=>t.on==='onDeath' && t.do==='exile' && (!t.who || t.who==='self'));
      const zoneEntry = {defId: card.evoStack ? evoStackId(card.defId) : card.defId}; if(card.rememberSpent) zoneEntry.rememberSpent = true;   if(rv) rv.entry = zoneEntry;
      if(turned || (card.undeadToken && !rv)){ deathEv.token = true; if(turned) deathEv.turned = true; }
      else if(hasExileOnDeath || card.hasRemovalCounter || card.forceExileZone){
        pl.exile.push(zoneEntry); pl.echoes = (pl.echoes||0) + 1;
        if(!rv) deathEv.exiled = true;
        ensureStat(stats, mySide, card.defId).exiled++;
        if(recordEvents && events) events.push({type:'exile', side:mySide, defId:card.defId, zone:'board'});
      } else if(!card.bloomCopy && !card.fossil){
        pl.graveyard.push(zoneEntry);
        if(card.boon === 'secondBurrow' && !card.boonBack && !rv && !nulled && !card.token && !card.cageOf && pl.hand.length < MAX_HAND){
          const zi = pl.graveyard.lastIndexOf(zoneEntry); if(zi >= 0) pl.graveyard.splice(zi, 1);
          pl.hand.push({uid:uidCounter++, defId: (CARD_DEFS[zoneEntry.defId] && CARD_DEFS[zoneEntry.defId].derivedFrom) || zoneEntry.defId, boonBack:true}); deathEv.burrowed = true; boonFire(card, 'burrow', events); }
      }
      if(card.evoStack && !rv && !card.undeadToken && !turned) evoStackToZone(pl, card, (hasExileOnDeath || card.hasRemovalCounter || card.forceExileZone) ? pl.exile : pl.graveyard);
      if(card.parasite && !rv){ eq2DropQ.push({nc: card.parasite, slot: card.slot, hostUid: card.uid}); card.parasite = null; }
      if(card.equipment && !rv) eqDrop(pl, card, sideOf, events);
      if(cdef.effects && cdef.effects.landslide && !nulled) fireLandslide(players, sideOf, pl.id, card, Number(cdef.effects.landslide === true ? 1 : cdef.effects.landslide)||1, stats, events);
      if(cdef.effects && cdef.effects.nova && !nulled) novaBurst(players, sideOf, pl.id, card, w2N(cdef, 'nova'), stats, events);
      if(cdef.effects && cdef.effects.crystallise && !nulled && !card.cageOf && !rv && !turned){ const cn = w2N(cdef, 'crystallise'); if(cn > 0) spawns.push({pl, side, res, src:card, slot:card.slot, near:card.slot, fromUid:card.uid, defId:crystalDefOf(card.defId, cn), count:1, kind:'crystal'}); }
      if(card.curse > 0 && !nulled) curseBurst(players, sideOf, pl.id, card, stats, events);
      if(cdef.effects && cdef.effects.relic && !nulled && !card.cageOf && !card.sacrificed && !rv && !turned) relics.push({pl, side, res, src:card, slot:card.slot, fromUid:card.uid, defId:relicDefOf(card.defId)});
      const killerCard = card.killedBy != null ? [p1, p2].map(p=> rowsUnitsOf(p).find(x=> x.uid === card.killedBy && x.hp > 0)).find(Boolean) || null : null;
      if(!nulled) runCustomTriggers(players, sideOf, pl.id, card, cdef, 'onDeath', stats, events, {killerCard});
      if(!nulled) revengeStrike(players, sideOf, pl.id, card, killerCard, stats, events, killCredit);
      if(!nulled && meiosisOf(cdef) > 0 && !card.cageOf && !rv && !turned) splits.push({pl, side, slot:card.slot, card, res});
      if(!nulled && !card.cageOf && !rv && !turned && !card.sacrificed && cdef.effects){ const bid = card._condBase || card.defId;
        if(cdef.effects.immortal && card.immortalRound !== turnNo) eng25Deaths.push({kind:'immortal', pl, side, slot:card.slot, card, res, defId: bid});
        if(cdef.effects.hydra && (Number((CARD_DEFS[bid] || cdef).health) || 0) > 1) eng25Deaths.push({kind:'hydra', pl, side, slot:card.slot, card, res, defId: bid}); }
      const survivors = (RESERVE_ACTS ? rowsUnitsOf(pl) : [...pl.row.left, ...pl.row.center, ...pl.row.right]).filter(sc=>sc.hp>0 && sc.uid!==card.uid);
      survivors.forEach(sc=>{
        const scDef = CARD_DEFS[sc.defId];
        if(scDef.effects && scDef.effects.berserk){
          const berserkAmt = scDef.effects.berserk;
          sc.atk += berserkAmt; sc.baseAtk += berserkAmt;
          if(recordEvents && events) events.push({type:'statusFx', kind:'berserk', side:sideOf(pl.id), attDefId:sc.defId, attUid:sc.uid, amount:berserkAmt});
        }
        runCustomTriggers(players, sideOf, pl.id, sc, scDef, 'onAllyDie', stats, events, {diedCard:card});
        if(scDef.effects && scDef.effects.retribution) retributions.push({pid: pl.id, card: sc, n: Number(scDef.effects.retribution)||0});
      });
      if(cdef.effects && cdef.effects.hiveMind && !nulled){
        const heirs = survivors.filter(sc=> CARD_DEFS[sc.defId] && CARD_DEFS[sc.defId].effects && CARD_DEFS[sc.defId].effects.swarm);
        if(heirs.length){ const h = heirs.reduce((a, b)=> b.uid > a.uid ? b : a);
          h.atk += 1; h.baseAtk += 1; h.hp += 1; h.maxHp += 1;
          if(recordEvents && events) events.push({type:'statusFx', kind:'berserk', side:sideOf(pl.id), attDefId:h.defId, attUid:h.uid, amount:1, hiveMind:true}); }
      }
    });
    revives.forEach(reviveReturn);
    [p1,p2].forEach(pl=>{
      ['left','center','right'].forEach(side=>{ pl.row[side] = pl.row[side].filter(c=>c.hp>0 || !deadCards.has(c)); });
    });
    deadEntries.forEach(d=>{ if(!d.res) return; const rw = d.pl.reserve && d.pl.reserve[d.res - 1]; if(rw && rw[d.card.slot] === d.card && d.card.hp <= 0) delete rw[d.card.slot]; });
    freed.forEach(f=>{
      const owner = players[f.owner]; if(!owner) return;
      const legal = slotMode ? legalSlots(owner) : [];
      const want = Number.isInteger(f.slot) ? f.slot : 0;
      const slot = legal.length ? legal.slice().sort((a,b)=> Math.abs(a-want) - Math.abs(b-want))[0] : null;
      if(recordEvents && events) events.push({type:'cageBroken', side:f.hostSide, uid:f.uid, owner:sideOf(f.owner), leaderDefId:f.leaderDefId});
      if(slot!=null || !slotMode) debugSpawnCard(players, sideOf, f.owner, f.leaderDefId, slot!=null ? slot : 'right', stats, events);
      owner.leaderFreed = true;
    });
    if(retributions.length){
      retributions.forEach(r=>{
        if(r.card.hp<=0 || r.n<=0) return;
        const foes = allBoardCards(players[otherId(r.pid)]).filter(c=> c.hp>0 && !c.cageOf); if(!foes.length) return;
        const t = foes[Math.floor(rnd()*foes.length)], dmg = damageCardFlat(t, r.n, 'physical', r.card.defId);
        if(recordEvents && events) events.push({type:'hit', side:sideOf(r.pid), attDefId:r.card.defId, attUid:r.card.uid, targetSide:sideOf(otherId(r.pid)), targetDefId:t.defId, targetUid:t.uid, mods:dnModsFor(t.uid), dmg, dmgType:'physical', ranged:true, retribution:true});
        if(t.hp<=0){ killCredit[t.uid] = killCredit[t.uid] || new Set(); killCredit[t.uid].add(statKey(sideOf(r.pid), r.card.defId)); }
      });
    }
    relics.forEach(r=>{ const tok = makeBoardCard(r.defId); tok.relicLeftover = true;
      if(r.res){ const sl = rowFreeSlotNear(r.pl, r.res, r.slot, true); if(sl === null) return; rowPut(r.pl, r.res, sl, tok, r.src); tok._seenAt = sl;
        if(recordEvents && events) events.push({type:'spawn', side:sideOf(r.pl.id), defId:r.defId, count:1, cause:'onDeathSpawn', kind:'relic', relic:true, placements:[{uid:tok.uid, lane:null, row:r.res, slot:sl}], fromUid:r.fromUid}); return; }
      let lane = r.side; if(slotMode){ const sl = nearestFreeSlot(r.pl, r.slot, true); if(sl === null) return; lane = putInSlot(r.pl, tok, sl); }
      else r.pl.row[lane].push(tok); syncSlots(r.pl); tok._seenAt = slotMode ? tok.slot : 0;
      if(recordEvents && events) events.push({type:'spawn', side:sideOf(r.pl.id), defId:r.defId, count:1, cause:'onDeathSpawn'  , kind:'relic', relic:true, placements:[{uid:tok.uid, lane: findCardSide(r.pl, tok.uid) || lane}], fromUid:r.fromUid}); });
    spawns.forEach(s=>{
      const placements = [];
      const spawnedTokens = [];
      const echoN = (!s.kind && s.pl.perks && s.pl.perks.echo && !quietStills(null, sideOf(s.pl.id), events, 'echo')) ? (s.pl.perks.echo = false, 1) : 0;
      if(s.src && CARD_DEFS[s.defId]) s.defId = eng36SummonDefId(s.defId, s.src);
      if(s.res){
        for(let i=0;i<s.count+echoN;i++){ const sl = rowFreeSlotNear(s.pl, s.res, s.near, i === 0 && !s.beside); if(sl === null) break;
          const tok = rowPut(s.pl, s.res, sl, makeBoardCard(s.defId), s.src); placements.push({uid:tok.uid, lane:null, row:s.res, slot:sl}); spawnedTokens.push(tok); }
        if(recordEvents && events && spawnedTokens.length) events.push(Object.assign({type:'spawn', side:sideOf(s.pl.id), defId:s.defId, count:spawnedTokens.length, cause:'onDeathSpawn', placements, fromUid:s.fromUid, row:s.res}, s.kind ? {kind:s.kind} : {}));
        spawnedTokens.forEach(tok=> fireSpawnFamilyTriggers(players, sideOf, s.pl.id, tok, stats, events, 'spawned'));
        return; }
      for(let i=0;i<s.count+echoN;i++){
        let side = (i===0 && !s.beside) ? s.side : flankOrShorter(s.pl, s.side);
        const tok = makeBoardCard(s.defId);
        if(slotMode){ const sl = nearestFreeSlot(s.pl, s.slot, i === 0 && !s.beside); if(sl === null) break; side = putInSlot(s.pl, tok, sl); }
        else s.pl.row[side].push(tok);
        syncSlots(s.pl);
        placements.push({uid:tok.uid, lane:side});
        spawnedTokens.push(tok);
      }
      if(recordEvents && events) events.push(Object.assign({type:'spawn', side:sideOf(s.pl.id), defId:s.defId, count:s.count, cause:'onDeathSpawn', placements, fromUid:s.fromUid}, s.kind ? {kind:s.kind} : {}));
      spawnedTokens.forEach(tok=> fireSpawnFamilyTriggers(players, sideOf, s.pl.id, tok, stats, events, 'spawned'));
    });
    splits.forEach(sp=> meiosisSplit(players, sideOf, sp, stats, events));
    eng25Deaths.forEach(sp=> sp.kind === 'immortal' ? immortalRespawn(players, sideOf, sp, stats, events) : hydraSplit(players, sideOf, sp, stats, events));
    if(slotMode){ [p1,p2].forEach(pl=>{ syncSlots(pl); syncGladiatorHq(pl); }); return; }
    const centerDiedFor = new Set();
    deadEntries.forEach(({pl, side})=>{ if(side==='center') centerDiedFor.add(pl); });
    centerDiedFor.forEach(pl=>{
      if(pl.row.center.length>0) return;
      const leftHas = pl.row.left.length>0, rightHas = pl.row.right.length>0;
      if(!leftHas && !rightHas) return;
      const fromSide = (leftHas && rightHas) ? (rnd()<0.5 ? 'left' : 'right') : (leftHas ? 'left' : 'right');
      const moved = pl.row[fromSide].shift();
      pl.row.center.push(moved);
      if(recordEvents && events) events.push({type:'collapseIn', side:sideOf(pl.id), defId:moved.defId, uid:moved.uid, fromSide});
    });
  }
  function eng23Round(){ return combatNo + (combatDepth > 0 ? 0 : 1); }
  function eng23SkitterOn(c){ return !!(c && c._skitterFor != null && c._skitterFor === eng23Round()); }
  function eng23SkitterMark(c, pid, sideOf, events){ if(!c) return; const was = c._skitterFor; c._skitterFor = eng23Round() + 1;
    if(was !== c._skitterFor && recordEvents && events) events.push({type:'statusFx', kind:'skitter', side: sideOf ? sideOf(pid) : (pid === 1 ? 'A' : 'B'), attUid:c.uid, attDefId:c.defId, targetUid:c.uid, targetDefId:c.defId, amount:1}); }
  function eng23GrantFF(c, n){ if(!c || c.gap || !(c.hp > 0)) return 0; const k = Math.max(0, Math.round(Number(n)||0)); if(k) c.ffCounters = (c.ffCounters||0) + k; return k; }
  const ENG23_FEED_DEF = {feeds: 3, repair: 3, attack: 1};
  function eng24HerbCfg(v){ if(!v) return null; const o = (v && typeof v === 'object') ? v : {}, n = (k, d)=> o[k] != null && Number.isFinite(Number(o[k])) ? Math.max(0, Math.round(Number(o[k]))) : d;
    return {heal: n('heal', 3), damage: n('damage', 2), lumber: n('lumber', 1)}; }
  function eng24MeldFrom(c, pl){ const out = []; if(!pl) return out;
    allLive(pl).forEach(o=>{ if(o === c || o.cageOf) return; const d = CARD_DEFS[o._condBase || o.defId], g = d && d.effects && d.effects.meld; if(g && typeof g === 'object' && Object.keys(g).length) out.push(g); });
    return out; }
  const ENG24_SEQ_KEYS = ['poison', 'rabid', 'venomous', 'toxin', 'greaterPoison', 'bleed', 'hemorrhage', 'decay', 'corrode', 'scar', 'expose', 'exploit', 'venomPulse',
    'freeze', 'sleep', 'paralyze', 'stunOnHit', 'blind', 'tipsy', 'confuse', 'shock', 'stagger', 'weaken', 'tangle', 'strangle', 'web', 'brittle', 'wither', 'daunt'];
  function eng24SeqKeysOf(c){ const e = effectsOf(c); return ENG24_SEQ_KEYS.filter(k=>{ const v = e[k]; return v != null && v !== false && v !== 0 && v !== ''; }); }
  function eng24Off(v){ return typeof v === 'number' ? 0 : false; }
  function eng24Sequester(att, t, side, tSide, events){
    if(!att || !t || !(t.hp > 0) || !(att.hp > 0) || att.seqLoot || t.seqLost) return null;
    const keys = eng24SeqKeysOf(t); if(!keys.length) return null;
    const te = effectsOf(t), ae = effectsOf(att), took = {}, mine = {}, off = {}, give = {};
    keys.forEach(k=>{ took[k] = te[k]; off[k] = eng24Off(te[k]); mine[k] = k in ae ? ae[k] : null;
      give[k] = (typeof te[k] === 'number' && typeof ae[k] === 'number') ? ae[k] + te[k] : te[k]; });
    patchUnitDef(t, off); patchUnitDef(att, give);
    const until = turnNo + 1; att.seqLoot = {fromUid: t.uid, keys: mine, until}; t.seqLost = {byUid: att.uid, keys: took, until};
    if(recordEvents && events) events.push({type:'statusFx', kind:'sequester', side, attDefId:att.defId, attUid:att.uid, targetSide:tSide, targetDefId:t.defId, targetUid:t.uid, skills:keys, until});
    return keys; }
  function eng24SeqExpire(players, sideOf, events){
    [1,2].forEach(pid=> players[pid] && rowsUnitsOf(players[pid]).forEach(c=>{ if(!c || c.gap) return;
      if(c.seqLoot && turnNo > c.seqLoot.until){ const back = {}; Object.keys(c.seqLoot.keys).forEach(k=>{ const v = c.seqLoot.keys[k]; back[k] = v == null ? eng24Off(effectsOf(c)[k]) : v; });
        c.seqLoot = null; if(c.hp > 0) patchUnitDef(c, back); if(recordEvents && events) events.push({type:'statusFx', kind:'sequesterEnd', side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId, skills:Object.keys(back)}); }
      if(c.seqLost && turnNo > c.seqLost.until){ const back = c.seqLost.keys; c.seqLost = null; if(c.hp > 0) patchUnitDef(c, back);
        if(recordEvents && events) events.push({type:'statusFx', kind:'sequesterBack', side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetSide:sideOf(pid), targetUid:c.uid, targetDefId:c.defId, skills:Object.keys(back)}); } })); }
  function eng23FeedCfg(v){ if(!v) return null; const o = (v && typeof v === 'object') ? v : (v === true ? {} : {feeds: Number(v)});
    const n = k=> o[k] != null && Number.isFinite(Number(o[k])) ? Math.max(0, Math.round(Number(o[k]))) : ENG23_FEED_DEF[k];
    const feeds = n('feeds'); return {feeds, left: feeds, repair: n('repair'), attack: n('attack')}; }
  function eng23CanFeed(pl){ return !!(pl && pl.feed && pl.feed.left > 0 && !pl.discardUsedThisTurn && !((pl.skipTurns||0) > 0) && pl.hq && pl.hq.hp > 0); }
  function feedBramble(players, sideOf, pid, card, stats, events){
    const pl = players && players[pid]; if(!eng23CanFeed(pl) || !card) return null;
    const ix = pl.hand.findIndex(h=> h === card || (card.uid != null && h.uid === card.uid)); if(ix < 0) return null;
    const [h] = pl.hand.splice(ix, 1); pl.graveyard.push({defId: h.defId}); pl.discardUsedThisTurn = true; pl.feed.left -= 1;
    const before = pl.hq.hp; pl.hq.hp = Math.min(pl.hq.maxHp, pl.hq.hp + pl.feed.repair); const healed = pl.hq.hp - before;
    const fed = []; upkeepUnitsOf(pl).forEach(c=>{ if(!c || c.gap || !(c.hp > 0) || c.cageOf || !pl.feed.attack) return; c.atk += pl.feed.attack; c.baseAtk = (c.baseAtk||0) + pl.feed.attack; fed.push(c.uid); });
    if(recordEvents && events) events.push({type:'feed', side: sideOf(pid), eatenDefId: h.defId, repair: healed, attack: pl.feed.attack, uids: fed, left: pl.feed.left, hp: pl.hq.hp, maxHp: pl.hq.maxHp});
    try{ fireOnSacrifice(players, sideOf, pid, null, h.defId, stats || {}, events, 'devour'); }catch(e){}
    return {defId: h.defId, repair: healed, attack: pl.feed.attack, units: fed.length, left: pl.feed.left};
  }
  function eng23CanAim(pl){ return !!(pl && pl.aimedBolt > 0 && !pl.aimedBoltUsed && pl.hq && pl.hq.hp > 0); }
  function aimedBolt(players, sideOf, pid, slot, stats, events){
    const pl = players && players[pid], foe = players && players[otherId(pid)]; if(!eng23CanAim(pl) || !foe) return null;
    const t = allLive(foe).find(c=> c.slot === Number(slot) && !inRitual(c)  ) || null; pl.aimedBoltUsed = true; const n = pl.aimedBolt;
    if(recordEvents && events) events.push({type:'statusFx', kind:'aimedBolt', side: sideOf(pid), targetSide: sideOf(otherId(pid)), targetDefId: t ? t.defId : null, targetUid: t ? t.uid : null, castle: !t, slot: Number(slot), amount: n});
    if(t){ if(!helmetDeflects({kind:'card', card:t}, sideOf(otherId(pid)), events)) fireDamageAction(players, sideOf, pid, 'castle', n, 'physical', {kind:'card', card:t}, stats || {}, events, null, null, true); }
    else fireDamageAction(players, sideOf, pid, 'castle', n, 'physical', {kind:'hq'}, stats || {}, events, null, null, true);
    try{ removeDeadCards(players, sideOf, {}, stats || {}, events); }catch(e){}
    return {slot: Number(slot), uid: t ? t.uid : null, castle: !t, amount: n};
  }
  function eng23AiBramble(players, sideOf, aiId, stats, events){
    const ai = players[aiId], foe = players[otherId(aiId)]; if(!ai || !foe) return;
    const value = id=>{ const d = CARD_DEFS[id] || {}; return (d.attack||0) + (d.health||0)*0.45 + n1SkillCount(d)*1.5 + costOfCard(id)*2; };
    if(eng23CanAim(ai)){ const n = ai.aimedBolt, foes = aiFoes(allLive(foe)), byAtk = (a, b)=> (b.atk||0) - (a.atk||0) || (a.uid - b.uid);
      const kill = foes.filter(c=> c.hp <= n).sort(byAtk)[0];
      if(kill) aimedBolt(players, sideOf, aiId, kill.slot, stats, events);
      else if(foe.hq.hp <= n){ const used = new Set(allLive(foe).map(c=> c.slot)), open = [0, -1, 1, -2, 2].find(s=> !used.has(s)); if(open != null) aimedBolt(players, sideOf, aiId, open, stats, events); }
      else if(turnNo >= 6 && foes.length) aimedBolt(players, sideOf, aiId, foes.slice().sort(byAtk)[0].slot, stats, events); }
    if(eng23CanFeed(ai) && ai.hand.length >= 2){ const mine = allLive(ai).length, down = ai.hq.maxHp - ai.hq.hp;
      if(mine >= 2 || down >= ai.feed.repair){ const can = h=> { try{ return canPlay(ai, h.defId, h.uid); }catch(e){ return false; } };
        const food = ai.hand.slice().sort((a, b)=> (can(a) - can(b)) || (value(a.defId) - value(b.defId)) || (a.uid - b.uid))[0];
        if(food && !(can(food) && ai.hand.length < 4)) feedBramble(players, sideOf, aiId, food, stats, events); } }
  }
  function fastForwardPass(players, sideOf, stats, events, firstAttackerSide){
    const first = firstAttackerSide || 2, order = [first, otherId(first)];
    if(quietOn()){ for(const pid of order){ const pl = players[pid]; if(!pl) continue;
        upkeepUnitsOf(pl).forEach(c=>{ if(!c || !(c.ffCounters > 0)) return; if(c.hp > 0) quietStills(c, sideOf(pid), events, 'fastForward'); c.ffCounters = 0; }); }
      return false; }
    for(const pid of order){
      const pl = players[pid]; if(!pl) continue;
      for(const c of upkeepUnitsOf(pl).slice()){
        if(!c || c.hp <= 0 || !(c.ffCounters > 0)) continue;
        if(c.stunned || c.frozen > 0 || dozing(c) || c.cageOf){ c.ffCounters = 0; continue; }
        if(recordEvents && events) events.push({type:'fastForward', side:sideOf(pid), defId:c.defId, uid:c.uid, n:c.ffCounters});
        while(c.ffCounters > 0 && c.hp > 0){
          c.ffCounters -= 1;
          if(c.wait > 0){
            c.wait -= 1;
            if(c.wait > 0){ if(recordEvents && events) events.push({type:'waitTick', side:sideOf(pid), defId:c.defId, uid:c.uid, waitRemaining:c.wait, fastForward:true}); }
            else { c.readyDone = true;   if(recordEvents && events) events.push({type:'ready', side:sideOf(pid), defId:c.defId, uid:c.uid, fastForward:true}); try{ runCustomTriggers(players, sideOf, pid, c, CARD_DEFS[c.defId], 'onReady', stats, events); const cd = CARD_DEFS[c.defId]; if(cd && cd.effects && cd.effects.converge) convergeBoard(players, sideOf, pid, c, cd.effects.converge === true ? 'enemy' : cd.effects.converge, events); }catch(e){} }
          } else {
            resolveCombat(players, sideOf, stats, events, pid, {upkeepIds:[], onlyUid:c.uid});
          }
          if(players[1].hq.hp <= 0 || players[2].hq.hp <= 0) return true;
        }
      }
    }
    return false;
  }
  let combatNo = 0, combatDepth = 0;
  function isBoomerangDef(d){ return !!(d && d.effects && (d.effects.boomerang || d.effects.bananarang || Number(d.effects.antiAir) > 0)); }
  function boomCastleLaneUnit(pl, foe, lane, thrower, b){
    if(slotMode){ const f = frontCardAt(foe, lane); return f && !f.cageOf && !inRitual(f)   ? f : null; }
    if(thrower && !b.row){ const lc = liveColOf(pl, thrower.uid); if(lc){ const t = resolveLiveTarget(combatColumnsOf(pl), combatColumnsOf(foe), lc.col); return t && t.kind === 'card' && t.card && t.card.hp > 0 ? t.card : null; } }
    const e = combatColumnsOf(foe)[lane]; return e && e.kind === 'card' && e.card && e.card.hp > 0 && !inRitual(e.card)   ? e.card : null;
  }
  function boomerangReturnPass(players, sideOf, stats, events, firstAttackerSide, minSpeed){
    const first = firstAttackerSide || 2, go = [];
    for(const pid of [first, otherId(first)]){
      const pl = players[pid]; if(!pl || !Array.isArray(pl.boomerangs) || !pl.boomerangs.length) continue;
      const keep = [];
      pl.boomerangs.forEach(b=>{ const thrower = rowsUnitsOf(pl).find(c=> c && c.uid === b.uid && c.hp > 0); const spd = Math.max(0, thrower ? (thrower.atk||0) : (b.dmg||0));
        if(minSpeed == null || spd > minSpeed) go.push({pid, b, spd}); else keep.push(b); });
      pl.boomerangs = keep;
    }
    go.sort((x, y)=> y.spd - x.spd);
    for(const {pid, b} of go){
      const pl = players[pid], foeId = otherId(pid), foe = players[foeId]; if(!foe) continue;
      const thrower = rowsUnitsOf(pl).find(c=> c && c.uid === b.uid && c.hp > 0) || null;
      const dmg0 = Math.max(0, thrower ? (thrower.atk||0) : (b.dmg||0)), dmg = b.row ? rowShareOf(dmg0) : dmg0, dmgType = b.dmgType || 'physical';
      let lane = b.col; if(thrower){ const lc = liveColOf(pl, thrower.uid); if(lc) lane = lc.col; else if(b.row && Number.isInteger(thrower.slot)) lane = thrower.slot; }
      const homeCols0 = thrower ? null : (b.row ? rowColsOf(pl, b.row) : combatColumnsOf(pl)), home0 = homeCols0 && homeCols0[lane] && homeCols0[lane].kind === 'card' && homeCols0[lane].card && homeCols0[lane].card.hp > 0 ? homeCols0[lane].card : null;
      if(recordEvents && events) events.push({type:'boomerangReturn', side:sideOf(pid), defId:b.defId, uid:b.uid, thrownBy: thrower ? thrower.uid : null, speed: dmg, homeUid: home0 ? home0.uid : undefined, homeCastle: !thrower && !home0 ? true : undefined, lane, hitCastle: !!b.hitCastle || undefined, farUid: !b.hitCastle && b.targetUid != null ? b.targetUid : undefined});
      if(b.hitCastle){
        const across = boomCastleLaneUnit(pl, foe, lane, thrower, b);
        const d = damageHQ(foe, dmg);
        if(recordEvents && events) events.push({type:'hitHQ', side:sideOf(pid), attDefId:b.defId, attUid:b.uid, targetSide:sideOf(foeId), dmg:d, boomerang:true, thenUid: across && foe.hq.hp > 0 ? across.uid : undefined});
        if(across && foe.hq.hp > 0 && across.hp > 0){
          const r = damageCard(across, dmg, dmgType, null);
          ensureStat(stats, sideOf(foeId), across.defId).taken += r.dmg; ensureStat(stats, sideOf(pid), b.defId).dealt += r.dmg;
          if(recordEvents && events) events.push({type:'hit', side:sideOf(pid), attDefId:b.defId, attUid:b.uid, targetSide:sideOf(foeId), targetDefId:across.defId, targetUid:across.uid, mods:dnModsFor(across.uid), dmg:r.dmg, dmgType, armorBlocked:r.armorBlocked, armorSoaked:r.armorSoaked||0, boomerang:true, viaCastle:true});
        }
      } else {
        const tgt = b.targetUid != null ? rowsUnitsOf(foe).find(c=> c && c.uid === b.targetUid && c.hp > 0) : null;
        if(tgt){
          const r = damageCard(tgt, dmg, dmgType, null);
          ensureStat(stats, sideOf(foeId), tgt.defId).taken += r.dmg; ensureStat(stats, sideOf(pid), b.defId).dealt += r.dmg;
          if(recordEvents && events) events.push({type:'hit', side:sideOf(pid), attDefId:b.defId, attUid:b.uid, targetSide:sideOf(foeId), targetDefId:tgt.defId, targetUid:tgt.uid, mods:dnModsFor(tgt.uid), dmg:r.dmg, dmgType, armorBlocked:r.armorBlocked, armorSoaked:r.armorSoaked||0, boomerang:true});
        } else if(recordEvents && events) events.push({type:'boomerangWhiff', side:sideOf(pid), defId:b.defId, uid:b.uid});
      }
      removeDeadCards(players, sideOf, {}, stats, events);
      if(foe.hq.hp <= 0) return true;
      const stillThere = thrower && thrower.hp > 0 && rowsUnitsOf(pl).includes(thrower);
      if(stillThere){
        thrower._boomerangCombat = combatNo; thrower.boomerangOut = false;
        if(recordEvents && events) events.push({type:'boomerangCaught', side:sideOf(pid), uid:thrower.uid, defId:thrower.defId});
        const br = effectsOf(thrower).bananarang;
        if(br && thrower.hp < thrower.maxHp && !noHeal(thrower) && rnd() < 0.5){ const healed = applyHeal(thrower, numN(br, 3), sideOf(pid), events);
          if(recordEvents && events) events.push({type:'banana', action:'eat', bananarang:true, side:sideOf(pid), uid:thrower.uid, defId:thrower.defId, amount:healed, n:numN(br, 3)});
          if(healed > 0) fireHealTriggers(players, sideOf, pid, thrower, thrower, healed, stats, events); }
      } else {
        const myCols = b.row ? rowColsOf(pl, b.row) : combatColumnsOf(pl), home = myCols[lane] && myCols[lane].kind === 'card' ? myCols[lane].card : null;
        if(home && home.hp > 0){
          if(isBoomerangDef(CARD_DEFS[home.defId])){ if(recordEvents && events) events.push({type:'boomerangCaught', side:sideOf(pid), uid:home.uid, defId:home.defId}); }
          else {
            const r = damageCard(home, dmg, dmgType, null);
            ensureStat(stats, sideOf(pid), home.defId).taken += r.dmg;
            if(recordEvents && events) events.push({type:'hit', side:sideOf(pid), attDefId:b.defId, attUid:b.uid, targetSide:sideOf(pid), targetDefId:home.defId, targetUid:home.uid, mods:dnModsFor(home.uid), dmg:r.dmg, dmgType, armorBlocked:r.armorBlocked, armorSoaked:r.armorSoaked||0, boomerang:true, friendly:true});
          }
        } else {
          const d = damageHQ(pl, dmg);
          if(recordEvents && events) events.push({type:'hitHQ', side:sideOf(pid), attDefId:b.defId, attUid:b.uid, targetSide:sideOf(pid), dmg:d, boomerang:true, friendly:true});
        }
        removeDeadCards(players, sideOf, {}, stats, events);
      }
      if(players[1].hq.hp <= 0 || players[2].hq.hp <= 0) return true;
    }
    return false;
  }
  function swingAim(players, sideOf, a, attDef, liveSelf, liveOwnCols, events, peek){
    const rowSwing = a.reserve || 0;
    let rowAim = 0; if(rowSwing){ const rt0 = rowTargetAt(players[a.enemyId], a.slot, a.att); rowAim = rt0 ? rt0.row : 0; }
    let liveEnemyCols = ritualOut(rowAim ? rowColsOf(players[a.enemyId], rowAim) : combatColumnsOf(players[a.enemyId]));
    const unblock = !!(attDef.effects && (attDef.effects.stealth || (attDef.effects.rainrunner && field && field.id === 'rain')));
    let target = unblock ? {kind:'hq'} : rowSwing ? rowSwingTarget(players[a.enemyId], a.slot, a.att) : resolveLiveTarget(liveOwnCols, liveEnemyCols, liveSelf.col);
    let why = unblock ? 'stealth' : null;
    const octoAtk = !!(attDef.effects && attDef.effects.octolash && !attDef.effects.stealth);
    let backstabBonus = 0;
    if(attDef.effects && Number(attDef.effects.backstab) > 0 && !attDef.effects.stealth){
      let near = nearestEnemyCard(players, a.attId, a.att, liveOwnCols, liveEnemyCols, liveSelf.col);
      if(!near && RESERVE_ACTS && slotMode) for(let r = 0; r <= RESERVE_ROWS && !near; r++){ if(r === rowAim) continue; const cols = ritualOut(rowColsOf(players[a.enemyId], r))  ;
        const nr = nearestEnemyCard(players, a.attId, a.att, liveOwnCols, cols, liveSelf.col); if(nr){ near = nr; liveEnemyCols = cols; rowAim = r; } }
      target = near ? near.entry : null; why = 'backstab';
      const bt = near && near.entry && near.entry.card; if(bt && backstabEdge(a.att, a.attId, bt, a.enemyId)) backstabBonus = Number(attDef.effects.backstab);
    }
    if(attDef.effects && attDef.effects.crabClaws && !attDef.effects.stealth && !(Number(attDef.effects.backstab) > 0)){
      const lanesC = prongLanes(liveOwnCols, liveEnemyCols, liveSelf.col);
      const has = col=>{ const en = col != null ? liveEnemyCols[col] : null; return !!(en && en.kind==='card' && en.card && en.card.hp > 0); };
      const sides = ['left','right'].filter(sd=> has(lanesC[sd]));
      const flip = sides.length ? (rnd() < 0.5 ? 'left' : 'right') : null;
      const pick = flip ? (has(lanesC[flip]) ? flip : (flip === 'left' ? 'right' : 'left')) : null;
      why = 'claws'; if(pick){ const col = lanesC[pick], en = liveEnemyCols[col]; en.col = col; target = en;
        if(recordEvents && events) events.push({type:'crabClaw', side:sideOf(a.attId), attUid:a.att.uid, attDefId:a.att.defId, dir:pick, targetUid:en.card.uid}); }
      else { target = {kind:'hq'}; if(recordEvents && events) events.push({type:'crabClaw', side:sideOf(a.attId), attUid:a.att.uid, attDefId:a.att.defId, dir:'castle'}); }
    }
    if(target && target.kind === 'hq' && !rowSwing && !octoAtk && attDef.effects && attDef.effects.reach && !attDef.effects.stealth && !attDef.effects.crabClaws && !(Number(attDef.effects.backstab) > 0) && !(attDef.effects.rainrunner && field && field.id === 'rain')){
      const behind = RESERVE_ACTS ? rowTargetAt(players[a.enemyId], liveSelf.col, a.att) : null;
      const rp = (behind && behind.row > 0) ? null : eng37ReachPick(liveOwnCols, liveEnemyCols, liveSelf.col, a.att);
      if(rp){ target = rp; why = 'reach'; if(recordEvents && events) events.push({type:'statusFx', kind:'reachAim', side:sideOf(a.attId), attUid:a.att.uid, attDefId:a.att.defId, targetSide:sideOf(a.enemyId), targetUid:rp.card.uid, targetDefId:rp.card.defId}); }
    }
    if(target && target.kind === 'card' && !octoAtk && wcShy(a.att, target.card)){ const L = prongLanes(liveOwnCols, liveEnemyCols, liveSelf.col);
      const alt = Object.keys(liveEnemyCols).map(Number).filter(c=>{ const en = liveEnemyCols[c]; return en && en.kind === 'card' && en.card && en.card.hp > 0 && en.card !== target.card && !wcShy(a.att, en.card) && !isInvisible(en.card) && L.dist(c) <= 1.5; });
      if(alt.length){ const col = alt[Math.floor(rnd() * alt.length)], en = liveEnemyCols[col]; en.col = col; wcAvoidEv(events, sideOf, a.attId, a.att, target.card, en.card); target = en; why = 'warned'; } }
    let tauntDrew = null;
    if(target && !(attDef.effects && attDef.effects.stealth) && !octoAtk){
      const tt = tauntTargetOf(liveOwnCols, liveEnemyCols, liveSelf.col);
      if(tt && !(target.kind === 'card' && target.card && target.card.uid === tt.card.uid)){ target = tt; tauntDrew = tt; why = 'taunt';
        if(recordEvents && events) events.push({type:'statusFx', kind:'taunted', side:sideOf(a.enemyId), attDefId:tt.card.defId, attUid:tt.card.uid, targetSide:sideOf(a.attId), targetDefId:a.att.defId, targetUid:a.att.uid}); }
    }
    let diveBonus = 0;
    if(a.att.diveAloft != null && a.att.diveAloft < combatNo && !rowSwing){
      const mode = a.att.diveMode || 'fly'; if(!peek){ a.att.diveAloft = null; a.att.diveExposed = combatNo; } diveBonus = eng32DiveBonus(a.att); why = 'dive';
      const dv = (target && !octoAtk) ? resolveLiveTarget(liveOwnCols, liveEnemyCols, liveSelf.col) : null;
      if(dv && dv.kind === 'card'){ target = dv; tauntDrew = null; } else if(target && !octoAtk){ target = {kind:'hq'}; tauntDrew = null; }
      if(recordEvents && events) events.push({type:'dive', side:sideOf(a.attId), attUid:a.att.uid, attDefId:a.att.defId, targetSide:sideOf(a.enemyId), targetUid: dv && dv.card ? dv.card.uid : null, targetDefId: dv && dv.card ? dv.card.defId : null, bonus:diveBonus, col: dv && dv.card ? dv.col : null, mode, strike:true, bramble: !(dv && dv.card) || undefined  }); }
    const prongSpec = (target && !(attDef.effects && attDef.effects.crabClaws) && !(Number((attDef.effects||{}).backstab) > 0)) ? prongSpecOf(attDef) : null;
    let prongCols = [], forkPlan = null;
    if(prongSpec){
      const lanesP = prongLanes(liveOwnCols, liveEnemyCols, liveSelf.col);
      const liveAt = c=>{ const en = c != null ? liveEnemyCols[c] : null; return !!(en && en.kind === 'card' && en.card && en.card.hp > 0); };
      const anchor = (!lanesP.integer && target.kind === 'card' && target.col != null) ? target.col : null;
      const lineCol = o=> lanesP.integer ? lanesP.at(o) : (anchor == null ? null : lanesP.shift(anchor, o));
      const lines = []; let aim = null, visProng = null;
      if(prongSpec.kind === 'fork'){
        const Lc = lanesP.integer ? lineCol(-1) : lanesP.left, Rc = lanesP.integer ? lineCol(1) : lanesP.right, Cc = lanesP.integer ? lineCol(0) : null;
        const lL = liveAt(Lc), lC = liveAt(Cc), lR = liveAt(Rc), coin = ()=> rnd() < 0.5;
        const tc = tauntDrew ? tauntDrew.col : null;
        let pick;
        if(tc != null && tc === Lc) pick = lC ? [[0, Cc], [-1, Lc]] : [[-1, Lc]];
        else if(tc != null && tc === Rc) pick = lC ? [[0, Cc], [1, Rc]] : [[1, Rc]];
        else if(lC) pick = (lL && lR) ? (coin() ? [[0, Cc], [-1, Lc]] : [[0, Cc], [1, Rc]]) : lL ? [[0, Cc], [-1, Lc]] : lR ? [[0, Cc], [1, Rc]] : [[0, Cc]];
        else if(lL || lR) pick = (lL && lR) ? (!lanesP.integer ? [[-1, Lc], [1, Rc]]   : coin() ? [[-1, Lc]] : [[1, Rc]]) : lL ? [[-1, Lc]] : [[1, Rc]];
        else pick = [[0, Cc]];
        pick.forEach(([o, c])=> lines.push({off:o, col:c, half:false}));
        if(pick.length === 1 && pick[0][0] === 0){ const lE = !lL, rE = !lR; visProng = (lE && !rE) ? 'right' : (rE && !lE) ? 'left' : (rnd() < 0.5 ? 'left' : 'right'); }
      } else {
        const offs = prongSpec.kind === 'trident' ? [-1, 0, 1] : ((aim = rnd() < 0.5 ? 'left' : 'right') === 'left' ? [-2, -1, 0, 1] : [-1, 0, 1, 2]);
        offs.forEach(o=> lines.push({off:o, col:lineCol(o), half: prongSpec.kind === 'pitchfork' || o !== 0}));
      }
      let mainLine = prongSpec.kind === 'fork' ? lines[0] : lines.find(l=> l.off === 0);
      if(!liveAt(mainLine.col) && prongSpec.kind !== 'fork'){ const alt = eng38Best(lines.filter(l=> liveAt(l.col)), (x, y)=> Math.abs(x.off) - Math.abs(y.off)); if(alt) mainLine = alt; }
      if(liveAt(mainLine.col)){ if(!(target.kind === 'card' && target.col === mainLine.col)){ const en = liveEnemyCols[mainLine.col]; en.col = mainLine.col; target = en; } }
      else target = {kind:'hq'};
      prongCols = lines.filter(l=> l !== mainLine && liveAt(l.col));
      forkPlan = {kind:prongSpec.kind, aim, lines, main:mainLine, id: peek ? 0 : ++forkSwingSeq}; why = prongSpec.kind;
      if(recordEvents && events) events.push({type:'forkSwing', side:sideOf(a.attId), attUid:a.att.uid, attDefId:a.att.defId, kind:prongSpec.kind, swing:forkPlan.id, aim, prong:visProng,
        lines: lines.map(l=> ({off:l.off, targetUid: liveAt(l.col) ? liveEnemyCols[l.col].card.uid : null, castle: l === mainLine && !liveAt(l.col), half:l.half, main: l === mainLine}))});
    }
    let tipsyMiss = false;
    if(target && a.att.tipsy>0 && !prongSpec && !(attDef.effects && attDef.effects.stealth)){
      const d = [-1, 0, 1][Math.floor(rnd()*3)]; why = 'tipsy';
      if(d){ const baseCol = (target.kind==='card' && target.col!=null) ? target.col : liveSelf.col, col = baseCol + d, e = liveEnemyCols[col];
        if(e && e.kind==='card' && e.card.hp>0){ e.col = col; target = e; } else tipsyMiss = true;
        if(recordEvents && events) events.push({type:'tipsySwing', side:sideOf(a.attId), attDefId:a.att.defId, attUid:a.att.uid, drift:d, miss:tipsyMiss}); }
    }
    let resTarget = !!(target && target.reserveRow);
    if(RESERVE_ACTS && target && target.kind === 'hq' && !tipsyMiss && !(attDef.effects && (attDef.effects.stealth || attDef.effects.crabClaws || (attDef.effects.rainrunner && field && field.id === 'rain')))){
      const rt = rowTargetAt(players[a.enemyId], liveSelf.col, a.att);
      if(rt && rt.row > 0){ target = {kind:'card', card:rt.card, col:liveSelf.col, reserveRow:rt.row}; resTarget = true; why = 'row';
        if(!octoAtk && !tauntDrew){ const tc = ritualOut(rowColsOf(players[a.enemyId], rt.row))  , tt = tauntTargetOf(liveOwnCols, tc, liveSelf.col);
          if(tt && tt.card.uid !== rt.card.uid){ target = {kind:'card', card:tt.card, col:tt.col, reserveRow:rt.row}; tauntDrew = tt; why = 'taunt';
            if(recordEvents && events) events.push({type:'statusFx', kind:'taunted', side:sideOf(a.enemyId), attDefId:tt.card.defId, attUid:tt.card.uid, targetSide:sideOf(a.attId), targetDefId:a.att.defId, targetUid:a.att.uid}); } } }
    }
    if(!why) why = !target ? 'none' : target.kind === 'hq' ? 'castle' : 'across';
    return {target, why, liveEnemyCols, octoAtk, backstabBonus, diveBonus, prongSpec, prongCols, forkPlan, tipsyMiss, resTarget};
  }
  function swingExtras(players, a, attDef, aim, liveOwnCols, liveSelf, part){
    const e = attDef.effects || {}, t = aim.target, cols = aim.liveEnemyCols, out = []; if(!t || t.kind !== 'card') return out;
    const at = (map, c)=>{ const en = map[c]; return en && en.kind === 'card' && en.card && en.card.hp > 0 ? en.card : null; };
    if(part !== 'after' && Number(e.sweep) > 0){ const sc = t.reserveRow ? ritualOut(rowColsOf(players[a.enemyId], t.reserveRow))   : cols;
      out.push({why:'cleave', col:t.col - 1, card:at(sc, t.col - 1)}, {why:'cleave', col:t.col + 1, card:at(sc, t.col + 1)}); }
    if(part === 'cleave') return out;
    if(aim.octoAtk){ const lanesO = prongLanes(liveOwnCols, cols, liveSelf.col), byDist = (x, y)=> lanesO.dist(x) - lanesO.dist(y);
      const cand = Object.keys(cols).map(Number).filter(c=> c !== t.col && at(cols, c)).sort((x, y)=> x - y);
      (part === 'peek' ? cand.filter(c=> cand.filter(d=> byDist(d, c) < 0).length < 7) : eng38TopN(cand, byDist, 7, true)).forEach(c=> out.push({why:'octolash', col:c, card:at(cols, c)})); }
    if(e.bulldoze && Number(t.col) && !t.reserveRow){ const st = t.col > 0 ? -1 : 1;
      for(let c = t.col + st; st > 0 ? c <= 0 : c >= 0; c += st) out.push({why:'bulldoze', col:c, card:at(cols, c)}); }
    return out;
  }
  const AIM_GRID = [0.125, 0.375, 0.625, 0.875];
  function swingTargets(players, pid, slot, defId){
    const pl = players && players[pid], foe = players && players[otherId(pid)]; if(!slotMode || !pl || !foe) return null;
    const d = defId ? CARD_DEFS[defId] : null; if(defId && (!d || !Number.isInteger(slot) || allBoardCards(pl).some(c=> unitSlots(c).includes(slot)))) return null;
    const att = d ? {uid:'swingTargets', defId, slot, hp:d.health, maxHp:d.health, atk:d.attack, baseAtk:d.attack, wait:0} : allBoardCards(pl).find(c=> c.slot === slot && c.hp > 0 && !c.gap);
    if(!att) return null;
    const row0 = pl.row, rnd0 = rnd, cur0 = curPlayers, outs = new Map(), ad = effectsOf(att);
    const dodgeOf = c=>{ const dd = effectsOf(c), fd = flyDodgeOf(ad, dd, c, hitL(ad, dd, c, sk3Spotted(att))); return fd ? {why: fd.why, sure: !!fd.sure} : undefined; };
    const cardT = (c, half)=> ({kind:'card', uid:c.uid, defId:c.defId, slot:c.slot, row:reserveRowOf(foe, c), half: half || undefined, dodge: dodgeOf(c)});
    if(d){ pl.row = Object.assign({}, row0, {left: row0.left.slice(), center: row0.center.slice(), right: row0.right.slice()}); pl.row[slot < 0 ? 'left' : slot > 0 ? 'right' : 'center'].push(att); }
    try{ curPlayers = players;
      const self = liveColOf(pl, att.uid), a = {att, attId:pid, enemyId:otherId(pid)}, attDef = sk1Unhide(att, CARD_DEFS[att.defId]), sideOf = p=> p === 1 ? 'A' : 'B', stack = [[]];
      for(let runs = 0; self && stack.length && runs < 256; runs++){ const pre = stack.pop(); let i = 0;
        rnd = ()=>{ if(i >= pre.length){ for(let k = 1; k < AIM_GRID.length; k++) stack.push(pre.slice(0, i).concat(k)); pre.push(0); } return AIM_GRID[pre[i++]]; };
        const own = combatColumnsOf(pl), m = swingAim(players, sideOf, a, attDef, self, own, null, true), t = m.target;
        const ts = m.tipsyMiss ? [{kind:'miss'}] : !t ? [] : [t.kind === 'hq' ? {kind:'hq'} : cardT(t.card, m.forkPlan && m.forkPlan.main.half)].concat(m.prongCols.map(l=> cardT(m.liveEnemyCols[l.col].card, l.half)));
        const xs = new Set(ts.map(x=> x.uid)), ex = [];
        if(!m.tipsyMiss) swingExtras(players, a, attDef, m, own, self, 'peek').forEach(x=>{ if(x.card && !xs.has(x.card.uid)){ xs.add(x.card.uid); ex.push(Object.assign(cardT(x.card), {why:x.why})); } });
        const key = m.why + ':' + ts.map(x=> x.uid != null ? x.uid : x.kind).join(',');
        if(!outs.has(key)) outs.set(key, {reason:m.why, targets:ts, extras:ex}); }
    } finally { rnd = rnd0; curPlayers = cur0; pl.row = row0; }
    const options = [...outs.values()], seen = new Set(), targets = [], extras = []; if(!options.length) return null;
    options.forEach(o=> o.targets.forEach(x=>{ const k = x.uid != null ? x.uid : x.kind; if(!seen.has(k)){ seen.add(k); targets.push(x); } }));
    options.forEach(o=> o.extras.forEach(x=>{ if(!seen.has(x.uid)){ seen.add(x.uid); extras.push(x); } }));
    return {reason: options.every(o=> o.reason === options[0].reason) ? options[0].reason : 'random', random: options.length > 1, targets, extras, options};
  }
  function resolveCombat(players, sideOf, stats, events, firstAttackerSide, pass){
    try{ syncPhaseStats(players, sideOf, events); }catch(e){}
    curPlayers = players;
    if(events){ shieldEvents = events; shieldSideOf = sideOf; }
    if(!pass){ combatNo++;
      if(RESERVE_ACTS) rowArrivals(players, sideOf, stats, events);
      startCower(players, sideOf, events);
      const hasBoom = ()=> [1,2].some(pid=> players[pid] && Array.isArray(players[pid].boomerangs) && players[pid].boomerangs.length);
      if(hasBoom()){
        let ffMax = 0; for(const pid of [1,2]){ const pl = players[pid]; if(pl) upkeepUnitsOf(pl).forEach(c=>{ if(c && c.hp > 0 && (c.ffCounters||0) > ffMax) ffMax = c.ffCounters; }); }
        if(boomerangReturnPass(players, sideOf, stats, events, firstAttackerSide, ffMax)) return true; }
      curPlayers = players; if(events){ shieldEvents = events; shieldSideOf = sideOf; }
      eq2Bolster(players, sideOf, events);
      if(eq2ParasiteTick(players, sideOf, stats, events)) return true; }
    if(!pass) firstBloodTaken = false;
    if(!pass){ const flow = tideRising(), wind = isWindy();
      if(flow || wind) for(const pid of [1,2]){ const pl = players[pid]; if(!pl) continue;
        for(const c of upkeepUnitsOf(pl)){ if(!c || !(c.hp > 0) || c._speedCombat === combatNo) continue; const e = (CARD_DEFS[c.defId]||{}).effects || {};
          const why = (flow && e.swimmer && (e.swimmer === 'quickAttack' || (e.swimmerGrant && e.swimmerGrant.fastForward))) ? 'swimmer' : (wind && e.flying && !e.relict   && !ashyNow() && windSideOf(pid) === 'tail') ? 'tailwind' : null; if(!why) continue;
          if(why === 'tailwind'){ c._windQuick = combatNo; c._speedCombat = combatNo;
            const hv = isHeavyWind() && !quietStills(c, sideOf(pid), events, 'tailwind'); if(hv) c.ffCounters = (c.ffCounters||0) + 1;
            if(recordEvents && events) events.push({type:'statusFx', kind:'tailwind', quick:true, heavy: hv || undefined, side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetUid:c.uid, targetDefId:c.defId, amount:1}); continue; }
          if(quietStills(c, sideOf(pid), events, why)){ c._speedCombat = combatNo; continue; }
          c.ffCounters = (c.ffCounters||0) + 1; c._speedCombat = combatNo;
          if(recordEvents && events) events.push({type:'statusFx', kind:why, side:sideOf(pid), attUid:c.uid, attDefId:c.defId, targetUid:c.uid, targetDefId:c.defId, amount:1}); } } }
    if(!pass){ let anyFF = false; for(const pid of [1,2]){ const pl = players[pid]; if(pl && upkeepUnitsOf(pl).some(c=> c && c.ffCounters > 0 && c.hp > 0)) anyFF = true; }
      if(anyFF && fastForwardPass(players, sideOf, stats, events, firstAttackerSide)) return true;
      if([1,2].some(pid=> players[pid] && Array.isArray(players[pid].boomerangs) && players[pid].boomerangs.length) && boomerangReturnPass(players, sideOf, stats, events, firstAttackerSide)) return true;
      curPlayers = players; if(events){ shieldEvents = events; shieldSideOf = sideOf; } }
    if(!(pass && pass.onlyUid)) [1,2].forEach(pid=>{ const pl = players[pid]; if(!pl) return; pl.darkUsed = 0; if(pl.skipTurns > 0) pl.skipTurns -= 1; });
    passUpkeepIds = (pass && pass.upkeepIds) || null;
    passAttackerIds = (pass && pass.attackerIds) || null;
    passOnlyUid = (pass && pass.onlyUid) || null;
    combatDepth++; const coin0 = curInitiative;
    try { return resolveCombatInner(players, sideOf, stats, events, firstAttackerSide); }
    finally { combatDepth--; passUpkeepIds = null; passAttackerIds = null; passOnlyUid = null; currentAttacker = null; currentCritOn = false;
      curInitiative = pass ? coin0 : otherId(firstAttackerSide || 2); }
  }
  function resolveCombatInner(players, sideOf, stats, events, firstAttackerSide){
    curInitiative = firstAttackerSide || 2;
    inspMover = null; inspArea = false;
    const stBefore = statusSnap(players);
    if(!passOnlyUid){ eng33Pass += 1; eng33Wake(players, sideOf, events); }
    applyPoisonTicks(players, sideOf, stats, events);
    eng30ExaltTick(players, sideOf, stats, events);
    applyDecayTicks(players, sideOf, stats, events);
    applyWitherTicks(players, sideOf, stats, events);
    en20BurnTicks(players, sideOf, stats, events);
    if(!passOnlyUid) applyMeteorBurns(players, sideOf, stats, events);
    pushStatusEnds(stBefore, players, sideOf, events); const stRound = statusSnap(players);
    fireRoundStartTriggers(players, sideOf, stats, events);
    const p1 = players[1], p2 = players[2];
    computeRallyBonuses(players);
    watchScan(players, sideOf, stats, events);
    const shotPool = new Map();
    const poolShots = (c, ownId, row)=> ['bolt', 'arrow', 'powder'  ].forEach(fam=>{ if(hasShotSkill(c, fam)) shotPool.set(c.uid + ':' + fam, Object.assign({att:c, attId:ownId, fam}, row ? {row} : {})); });
    [[p1,1],[p2,2]].forEach(([pl, ownId])=>{ if(!pl || (passAttackerIds && !passAttackerIds.includes(ownId))) return;
      allBoardCards(pl).forEach(c=>{ if(c && c.hp > 0 && !(c.wait > 0) && (!passOnlyUid || c.uid === passOnlyUid)) poolShots(c, ownId); });
      if(RESERVE_ACTS && pl.reserve) pl.reserve.forEach((rw, i)=> Object.keys(rw).forEach(sl=>{ const c = rw[sl]; if(c && c.hp > 0 && !(c.wait > 0) && (!passOnlyUid || c.uid === passOnlyUid)) poolShots(c, ownId, i + 1); })); });
    const reservePool = new Map();
    if(RESERVE_ROWS && (RESERVE_ACTS ? true : !!passOnlyUid)) [[p1,1],[p2,2]].forEach(([pl, ownId])=>{ if(!pl || !pl.reserve || (passAttackerIds && !passAttackerIds.includes(ownId))) return;
      pl.reserve.forEach((rw, i)=> Object.keys(rw).forEach(sl=>{ const c = rw[sl]; if(c && c.hp > 0 && (!passOnlyUid || c.uid === passOnlyUid)) reservePool.set(c.uid, {att:c, attId:ownId, row:i + 1, slot:Number(sl)}); })); });
    function skipTurn(reason, card, ownId){
      if(recordEvents && events) events.push({type:'skipTurn', reason, side:sideOf(ownId), defId:card.defId, uid:card.uid});
    }
    const handledUids = new Set();
    const zeroNoted = new Set();
    const frozeNoted = new Set();
    const swingAtkNow = card=> Math.max(0, effAtk(card) + swarmBonus(card) + defianceBonus(card) + phaseBonus(card) + (card.inspired||0) + tideAtk(card) - chokeOf(card));
    const poolMeta = new Map();
    function discoverEligibleAttackers(){
      [[p1,1,2],[p2,2,1]].forEach(([pl,ownId,enemyId])=>{
        if(passAttackerIds && !passAttackerIds.includes(ownId)) return;
        ['left','center','right'].forEach(sideKey=>{
          pl.row[sideKey].forEach(card=>{
            const uid = card.uid;
            if(handledUids.has(uid) || poolMeta.has(uid)) return;
            if(passOnlyUid && uid !== passOnlyUid) return;
            if(card.hp<=0 || card.wait!==0) return;
            { const cd = CARD_DEFS[card.defId]; if(cd && cd.effects && cd.effects.counterattack && counterHolds(players, ownId, card)){ handledUids.add(uid); return; } }
            if(card._boomerangCombat === combatNo && !passOnlyUid){ handledUids.add(uid); return; }
            if(card.reloadRemaining>0){ skipTurn('reload', card, ownId); handledUids.add(uid); return; }
            if(card.stunned){ skipTurn('stunned', card, ownId); handledUids.add(uid); return; }
            if(card.constricted > 0){ skipTurn('constricted', card, ownId); handledUids.add(uid); return; }
            if(card.frozen>0){ if(!frozeNoted.has(uid)){ frozeNoted.add(uid); skipTurn('frozen', card, ownId); } card._frozenJustSet = false; handledUids.add(uid); return; }
            if(dozing(card)){ skipTurn(card.playingDead != null ? 'playingDead'   : 'asleep', card, ownId); handledUids.add(uid); return; }
            if(card.paralyzed>0 && rnd()<0.5){ skipTurn('paralyzed', card, ownId); handledUids.add(uid); return; }
            if(card.chained){ skipTurn('chained', card, ownId); handledUids.add(uid); return; }
            if(bolaPinSpend(card)){ skipTurn('pinned', card, ownId); handledUids.add(uid); return; }
            if(lassoHeld(card) || lassoHolding(card)){ skipTurn('lassoed', card, ownId); handledUids.add(uid); return; }
            if(card.cageOf){ handledUids.add(uid); return; }
            if(card.ritualBase && !ritualMet(players[ownId], card)){ skipTurn('ritual', card, ownId); handledUids.add(uid); return; }
            if(card.shellSkip || (card.shellQuiet != null && combatNo <= card.shellQuiet)){ skipTurn('shell', card, ownId); handledUids.add(uid); return; }
            if(card.cowerRound === combatNo){ skipTurn('cower', card, ownId); handledUids.add(uid); return; }
            if(card.petrified){ skipTurn('petrified', card, ownId); handledUids.add(uid); return; }
            if(card.frightRound != null && card.frightRound === turnNo){ skipTurn('frightened', card, ownId); handledUids.add(uid); return; }
            if(swingAtkNow(card) <= 0 && !bxIsArcher(card)  ){ if(!zeroNoted.has(uid)){ zeroNoted.add(uid); skipTurn('zeroAttack', card, ownId); } return; }
            poolMeta.set(uid, {att:card, attId:ownId, enemyId});
          });
        });
      });
    }
    function rowSwingReady(c, ownId){
      if(!c || !(c.hp > 0) || c.cageOf) return false;
      if(((CARD_DEFS[c.defId]||{}).effects||{}).counterattack && counterHolds(players, ownId, c)) return false;
      if(c.stunned){ skipTurn('stunned', c, ownId); return false; }
      if(c.constricted > 0){ skipTurn('constricted', c, ownId); return false; }
      if(c.frozen>0){ if(!frozeNoted.has(c.uid)){ frozeNoted.add(c.uid); skipTurn('frozen', c, ownId); } c._frozenJustSet = false; return false; }
      if(dozing(c)){ skipTurn(c.playingDead != null ? 'playingDead'   : 'asleep', c, ownId); return false; }
      if(c.wait > 0){ c.wait -= 1; if(c.wait === 0) c._rowReadyNow = true; return false; }
      if(c._boomerangCombat === combatNo && !passOnlyUid) return false;
      if(c.reloadRemaining>0){ skipTurn('reload', c, ownId); return false; }
      if(c.paralyzed>0 && rnd()<0.5){ skipTurn('paralyzed', c, ownId); return false; }
      if(c.chained){ skipTurn('chained', c, ownId); return false; }
      if(bolaPinSpend(c)){ skipTurn('pinned', c, ownId); return false; }
      if(lassoHeld(c) || lassoHolding(c)){ skipTurn('lassoed', c, ownId); return false; }
      if(c.ritualBase && !ritualMet(players[ownId], c)){ skipTurn('ritual', c, ownId); return false; }
      if(c.shellSkip || (c.shellQuiet != null && combatNo <= c.shellQuiet)){ skipTurn('shell', c, ownId); return false; }
      if(c.cowerRound === combatNo){ skipTurn('cower', c, ownId); return false; }
      if(c.petrified){ skipTurn('petrified', c, ownId); return false; }
      if(c.frightRound != null && c.frightRound === turnNo){ skipTurn('frightened', c, ownId); return false; }
      return swingAtkNow(c) > 0 || bxIsArcher(c);
    }
    const actSpeedOf = c=> bxIsArcher(c) ? shotSpeedOf(c, 'arrow') : swingSpeedOf(c);
    function pickNextAttacker(){
      discoverEligibleAttackers();
      poolMeta.forEach((meta, uid)=>{ const c = meta.att; if(!c || !(c.hp > 0)) return;
        const why = c.playingDead != null ? 'playingDead'   : dozing(c) ? 'asleep' : c.stunned ? 'stunned' : c.constricted > 0 ? 'constricted'   : c.frozen > 0 ? 'frozen' : c.chained ? 'chained' : c.petrified ? 'petrified' : c.pinDown > 0 ? 'pinned' : (lassoHeld(c) || lassoHolding(c)) ? 'lassoed' : null;
        if(!why) return; poolMeta.delete(uid); handledUids.add(uid); if(why === 'pinned') bolaPinSpend(c);
        if(why === 'frozen'){ if(!frozeNoted.has(uid)){ frozeNoted.add(uid); skipTurn('frozen', c, meta.attId); } c._frozenJustSet = false; } else skipTurn(why, c, meta.attId); });
      const candidates = [];
      poolMeta.forEach((meta, uid)=>{
        const pos = liveSharedPos(players[meta.attId], uid);
        if(pos===null) return;
        candidates.push({uid, att:meta.att, attId:meta.attId, enemyId:meta.enemyId, pos, spd: actSpeedOf(meta.att), archer: bxIsArcher(meta.att) || undefined});
      });
      shotPool.forEach((meta, key)=>{
        if(!(meta.att.hp > 0)){ shotPool.delete(key); return; } const uid = meta.att.uid;
        const pos = meta.row ? (reserveRowOf(players[meta.attId], meta.att) === meta.row ? meta.att.slot : null) : liveSharedPos(players[meta.attId], uid); if(pos===null){ shotPool.delete(key); return; }
        candidates.push({uid, key, fam:meta.fam, att:meta.att, attId:meta.attId, enemyId:otherId(meta.attId), pos, spd: shotSpeedOf(meta.att, meta.fam), shot:true, shotRow: meta.row || 0});
      });
      reservePool.forEach((meta, uid)=>{
        const rw = players[meta.attId].reserve[meta.row - 1]; if(!rw || rw[meta.slot] !== meta.att || !(meta.att.hp > 0)){ reservePool.delete(uid); return; }
        candidates.push({uid, att:meta.att, attId:meta.attId, enemyId:otherId(meta.attId), pos:meta.slot, spd: actSpeedOf(meta.att), archer: bxIsArcher(meta.att) || undefined, reserve:meta.row, slot:meta.slot});
      });
      if(!candidates.length) return null;
      const slowRank = c=> (((CARD_DEFS[c.att.defId] || {}).effects || {}).slow || ((c.shot || c.archer) && c.spd === 0)) ? 1 : 0;
      const speedRank = c=>{ if(c.shot) return 1; const e = CARD_DEFS[c.att.defId].effects || {}; return e.swift ? 0 : 1; };
      const grassFirst = c=> !c.shot && rules.tallGrass && (CARD_DEFS[c.att.defId].effects || {}).stealth ? 0 : 1;
      candidates.sort((a,b)=>{
        if(grassFirst(a) !== grassFirst(b)) return grassFirst(a) - grassFirst(b);
        if(a.spd!==b.spd) return b.spd-a.spd;
        const sa = slowRank(a), sb = slowRank(b);
        if(sa!==sb) return sa-sb;
        const ra = speedRank(a), rb = speedRank(b);
        if(ra!==rb) return ra-rb;
        if(a.pos!==b.pos) return a.pos-b.pos;
        if((a.reserve||a.shotRow||0) !== (b.reserve||b.shotRow||0)) return (a.reserve||a.shotRow||0) - (b.reserve||b.shotRow||0);
        if(a.uid===b.uid) return a.shot && b.shot ? ((a.fam === 'bolt' || (a.fam === 'arrow' && b.fam === 'powder')) ? -1 : 1) : a.shot ? -1 : 1;
        const winsTies = firstAttackerSide || 2;
        return a.attId===winsTies ? -1 : 1;
      });
      const chosen = candidates[0];
      if(chosen.shot){ shotPool.delete(chosen.key); return chosen; }
      if(chosen.reserve){ reservePool.delete(chosen.uid); return chosen; }
      poolMeta.delete(chosen.uid);
      handledUids.add(chosen.uid);
      return chosen;
    }
    const killCredit = {};
    function reflowAfterKills(beforeKeys){
      removeDeadCards(players, sideOf, killCredit, stats, events);
    }
    let pending = pickNextAttacker();
    while(pending){
      const a = pending;
      pending = null;
      if(a.att.hp<=0){ pending = pickNextAttacker(); continue; }
      if(!a.reserve && a.att.frozen > 0){
        if(!frozeNoted.has(a.uid)){ frozeNoted.add(a.uid); skipTurn('frozen', a.att, a.attId); }
        a.att._frozenJustSet = false;
        pending = (p1.hq.hp<=0 || p2.hq.hp<=0) ? null : pickNextAttacker(); continue; }
      if(a.shot){
        inspMover = a.att; const shotFired = fireShotsOf(players, sideOf, a.attId, a.att, stats, events, killCredit, a.fam); inspMover = null; inspArea = false;
        if(shotFired) reflowAfterKills(null);
        pending = (p1.hq.hp<=0 || p2.hq.hp<=0) ? null : pickNextAttacker(); continue; }
      if(a.reserve && !rowSwingReady(a.att, a.attId)){ pending = (p1.hq.hp<=0 || p2.hq.hp<=0) ? null : pickNextAttacker(); continue; }
      if(confusedFumbles(a.att, sideOf(a.attId), events, 'attack')){ pending = (p1.hq.hp<=0 || p2.hq.hp<=0) ? null : pickNextAttacker(); continue; }
      if(sk2SwingReplaced(players, sideOf, a, stats, events)){ pending = (p1.hq.hp<=0 || p2.hq.hp<=0) ? null : pickNextAttacker(); continue; }
      if(en7DiveRise(players, sideOf, a, events)){ pending = (p1.hq.hp<=0 || p2.hq.hp<=0) ? null : pickNextAttacker(); continue; }
      inspMover = a.att; const archerTurn = bxArcherTurn(players, sideOf, a, stats, events, killCredit); inspMover = null;
      if(archerTurn){ reflowAfterKills(null); watchScan(players, sideOf, stats, events); pending = (p1.hq.hp<=0 || p2.hq.hp<=0) ? null : pickNextAttacker(); continue; }
      const killCreditKeysAtTurnStart = new Set(Object.keys(killCredit));
      currentAttacker = a.att;
      const attDef = sk1Unhide(a.att, CARD_DEFS[a.att.defId]);
      let atkThisRound = effAtk(a.att);
      const shownAtk = Math.max(0, atkThisRound + swarmBonus(a.att) + defianceBonus(a.att) + phaseBonus(a.att) + (a.att.inspired||0) + tideAtk(a.att) - chokeOf(a.att)) * (isRaging(a.att) ? 2 : 1);
      if(atkThisRound > 0) atkThisRound += assaultOf(a.att);
      let critLanded = false;
      if(attDef.effects && attDef.effects.crit && !quietOn()){
        a.att.critUsed = a.att.critUsed || 0;
        if(a.att.critUsed < 1 && rnd() < 0.5){ a.att.critUsed = 1; critLanded = true; atkThisRound = atkThisRound * 2; }
      }
      currentCritOn = critLanded;
      const festerBonus = 0;
      const ruptureBonus = (attDef.effects && attDef.effects.rupture) ? (a.att.bleed||0) : 0;
      atkThisRound += festerBonus + ruptureBonus;
      a.att._fireHit = 0;
      if(bleedTick(sideOf, a.attId, a.att, stats, events, 'attack')){ reflowAfterKills(killCreditKeysAtTurnStart); watchScan(players, sideOf, stats, events); pending = pickNextAttacker(); continue; }
      runCustomTriggers(players, sideOf, a.attId, a.att, attDef, 'onAction', stats, events);
      { const prev = onAttackPhase; onAttackPhase = 'pre'; try{ runCustomTriggers(players, sideOf, a.attId, a.att, attDef, 'onAttack', stats, events); } finally { onAttackPhase = prev; } }
      en8DauntUse(a.att, events, sideOf, a.attId, 'act');
      const rowSwing = a.reserve || 0;
      const rowHalf = n=> rowSwing ? rowShareOf(n) : n;
      const rowEv = o=>{ if(!rowSwing || !o) return o;
        const tr = (target && target.reserveRow) || 0;
        if(o.type === 'evaded') return Object.assign(o, {volley:true, row:rowSwing, targetRow:tr});
        if(o.type === 'hit') return Object.assign({}, o, {type:'fieldTick', field:'volleyHit', side:o.targetSide, uid:o.targetUid, defId:o.targetDefId, fromUid:o.attUid, fromDefId:o.attDefId, fromSide:o.side, row:rowSwing, slot:a.slot, targetRow:tr});
        if(o.type === 'hitHQ') return {type:'fieldTick', field:'volleyCastle', side:o.targetSide, dmg:o.dmg, fromUid:o.attUid, fromDefId:o.attDefId, fromSide:o.side, row:rowSwing, slot:a.slot, crit:o.crit || undefined, shielded:o.shielded};
        return o; };
      const liveSelf = rowSwing ? {col:a.slot, dir:0} : liveColOf(players[a.attId], a.att.uid);
      if(!liveSelf){ pending = pickNextAttacker(); continue; }
      const liveOwnCols = rowSwing ? rowColsOf(players[a.attId], rowSwing) : combatColumnsOf(players[a.attId]);
      const aim = swingAim(players, sideOf, a, attDef, liveSelf, liveOwnCols, events, false);
      const target = aim.target, {liveEnemyCols, backstabBonus, diveBonus, prongSpec, prongCols, forkPlan, tipsyMiss, resTarget} = aim;
      const tallGrassStab = !!(rules.tallGrass && backstabBonus > 0) && !quietOn();
      const halfAtk = n=> n > 0 ? n / 2 : 0;
      const mainHalf = !!(forkPlan && forkPlan.main.half);
      const fkTag = o=> forkPlan ? Object.assign(o, {fork:true, prong:forkPlan.kind, forkSwing:forkPlan.id, forkLine:forkPlan.main.off, half: mainHalf || undefined}) : o;
      if(!target || tipsyMiss){ runOnAttackPost(players, sideOf, a, attDef, stats, events);   pending = pickNextAttacker(); continue; }
      if(!a.att._camoSpent && tileGrantOf(a.att, a.attId) && tileUnder(a.attId, a.att).kind === 'camouflage'){ a.att._camoSpent = 1; }
      if(a.att.invisible > 0){ a.att.invisible = 0; if(recordEvents && events) events.push({type:'statusEnd', status:'invisible', side:sideOf(a.attId), uid:a.att.uid, defId:a.att.defId, attacked:true}); }
      const dmgType = (a.att.chilli > 0 && attackDmgType(attDef) !== 'magic') ? 'heat' : attackDmgType(attDef);
      const mySide = sideOf(a.attId);
      const aStat = ensureStat(stats, mySide, a.att.defId);
      { const ie = attDef.effects || {}, insp = Number(ie.inspiring)||0, fric = Number(ie.friction)||0;
        if(insp > 0 || fric > 0) [liveSelf.col - 1, liveSelf.col + 1].map(col=> liveOwnCols[col]).concat(frontBehindOf(players[a.attId], a.att).map(card=> ({kind:'card', card}))).forEach(en=>{ if(!en || en.kind!=='card' || !en.card || !(en.card.hp > 0) || en.card === a.att  ) return; const ally = en.card;
          if(insp > 0){ ally.inspTokens = (ally.inspTokens||0) + insp; ally.inspired = (ally.inspired||0) + insp * INSPIRE_TOKEN_ATK; if(recordEvents && events) events.push({type:'statusFx', kind:'inspired', side:mySide, attUid:a.att.uid, attDefId:a.att.defId, targetUid:ally.uid, targetDefId:ally.defId, amount:insp * INSPIRE_TOKEN_ATK, tokens:insp, total:ally.inspTokens}); }
          if(fric > 0){ const fd = damageCardFlat(ally, fric, 'physical', a.att.defId); if(recordEvents && events) events.push({type:'friction', side:mySide, attUid:a.att.uid, attDefId:a.att.defId, targetSide:mySide, targetUid:ally.uid, targetDefId:ally.defId, dmg:fd, mods:dnModsFor(ally.uid)}); }
        }); }
      if(attDef.effects && attDef.effects.grit && target.kind==='card' && effAtk(target.card) > effAtk(a.att)){
        const gritAmt = attDef.effects.grit;
        a.att.atk += gritAmt; a.att.baseAtk += gritAmt;
        if(recordEvents && events) events.push({type:'statusFx', kind:'grit', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, amount:gritAmt});
      }
      let swingLanded = false;
      const sweepN = (attDef.effects && Number(attDef.effects.sweep) > 0 && target.kind==='card') ? Number(attDef.effects.sweep) + (((perksOfSide(mySide)||{}).brambleStorm) ? 1 : 0) : 0;
      const sweepCols = (sweepN && target.reserveRow) ? ritualOut(rowColsOf(players[a.enemyId], target.reserveRow))   : liveEnemyCols;
      const sweepNear = sweepN ? target.card : null, cleave = swingExtras(players, a, attDef, aim, liveOwnCols, liveSelf, 'cleave');
      const struck = new Set(target && target.kind === 'card' && target.card ? [target.card] : []);
      const sweepStrike = (col, dir)=>{
        const entry = sweepCols[col];
        if(entry && entry.card && hugeTailOf(entry.card) != null){ if(struck.has(entry.card)) return; struck.add(entry.card); }
        if(!entry || entry.kind!=='card' || !entry.card || entry.card.hp<=0){
          if(recordEvents && events) events.push({type:'sweepWhiff', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), nearUid:sweepNear.uid, dir});
          return;
        }
        const side = entry.card;
        if(extraHitBlind(side)){ if(recordEvents && events) events.push({type:'blindMiss', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetKind:'sweep', targetUid:side.uid, sweepDir:dir}); return; }
        if(!combatHitLands(a.att, side, true)){
          if(recordEvents && events) events.push({type:'evaded', reason:lastMissReason, side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), targetDefId:side.defId, targetUid:side.uid, sweep:true});
          return;
        }
        const r2 = damageCard(side, sweepN, dmgType, null);
        aStat.dealt += r2.dmg;
        ensureStat(stats, sideOf(a.enemyId), side.defId).taken += r2.dmg;
        if(recordEvents && events) events.push({type:'hit', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), targetDefId:side.defId, targetUid:side.uid, mods:dnModsFor(side.uid), dmg:r2.dmg, dmgType, armorBlocked:r2.armorBlocked, armorSoaked:r2.armorSoaked||0, sweep:true, sweepDir:dir});
        maybeBreakChain(players, sideOf, a.enemyId, side, stats, events, {kind:'damage', amount:r2.dmg + (r2.armorSoaked||0)});
        eng34MeleeHit(players, sideOf, otherId(a.enemyId), a.att, side, r2.dmg, events, killCredit, 'cleave', null, {stats, elemental: r2.elementalAmount > 0});
        if(!killCredit[side.uid]) killCredit[side.uid] = new Set();
        killCredit[side.uid].add(statKey(mySide, a.att.defId));
      };
      const forkStrike = (flankCol, castleOk, prong, line)=>{ if(castleOk === undefined) castleOk = false;
            const lineTag = o=> (line && forkPlan) ? Object.assign(o, {forkSwing:forkPlan.id, forkLine:line.off, half: line.half || undefined}) : o;
            const strikeAtk = (line && line.half) ? halfAtk(atkThisRound) : atkThisRound;
            const flankEntry = liveEnemyCols[flankCol];
            if(flankEntry && flankEntry.card && hugeTailOf(flankEntry.card) != null){ if(struck.has(flankEntry.card)) return; struck.add(flankEntry.card); }
            if(flankEntry && flankEntry.kind==='card' && flankEntry.card.hp>0){
              const c2raw = flankEntry.card;
              const c2 = redirectToGuardian(players[a.enemyId], c2raw);
              if(!combatHitLands(a.att, c2, true)){
                const g29 = c2 !== c2raw;
                if(recordEvents && events) events.push(lineTag({type:'evaded', reason:lastMissReason, side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), targetDefId:c2.defId, targetUid:c2.uid, fork:true, prong: prong || null, guardianRedirect: g29 || undefined, guardedUid: g29 ? c2raw.uid : undefined}));
                return;
              }
              const c2GuardianRedirect = c2.uid !== c2raw.uid;
              const r3 = damageCard(c2, rowHalf(strikeAtk + (relictOf(a.att) ? 0 : laneBonusOf(liveOwnCols, liveEnemyCols, liveSelf.col, flankCol))), dmgType, a.att);
              aStat.dealt += r3.dmg; if(rowSwing) rowStrikeTally += r3.dmg;
              ensureStat(stats, sideOf(a.enemyId), c2.defId).taken += r3.dmg;
              const lb3 = relictOf(a.att) ? 0 : laneBonusOf(liveOwnCols, liveEnemyCols, liveSelf.col, flankCol), lk3 = relictOf(a.att) ? null : lastLaneKind;
              inspMark(a.att); if(recordEvents && events) events.push(lineTag({type:'hit', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), targetDefId:c2.defId, targetUid:c2.uid, mods:dnModsFor(c2.uid), dmg:r3.dmg, dmgType, armorBlocked:r3.armorBlocked, armorSoaked:r3.armorSoaked||0, fork:true, prong: prong || null, laneBonus: lb3 || undefined, lane: lb3 ? lk3 : undefined, guardianRedirect:c2GuardianRedirect, guardedUid: c2GuardianRedirect ? c2raw.uid : undefined  , crit:critLanded || !!r3.exposedCrit, exposedCrit:!!r3.exposedCrit, pierced:r3.rendBypass, festerBonus, ruptureBonus, elementalConvert:r3.elementalConvert, elementalAmount:r3.elementalAmount}));
              if(r3.kingSlayerBonus>0 && recordEvents && events) events.push({type:'kingSlayer', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), targetDefId:c2.defId, targetUid:c2.uid, amount:r3.kingSlayerBonus});
              maybeBreakChain(players, sideOf, a.enemyId, c2, stats, events, {kind:'damage', amount:r3.dmg + (r3.armorSoaked||0)});
              psychicHit(otherId(a.enemyId), a.att, c2, sideOf, stats, events);
              const nullF = isNullifier(a.att);
              if(!nullF) applySpite(players, sideOf, a.enemyId, c2, a.att, r3.dmg, stats, events, killCredit);
              { const pre = c2.poison|0; const pz0 = poisonOn(attDef), pz = pz0 > 0 ? pz0 + venomBoost(a.attId) : 0; if(pz && c2.hp>0 && (r3.dmg > 0 || r3.elementalAmount > 0)){ aStat.poisonApplied += addPoison(c2, pz); }
                en4GreaterPoison(a.att, attDef, c2, pre, (r3.dmg > 0 || r3.elementalAmount > 0), mySide, sideOf(a.enemyId), events); }
              if(attDef.effects.decay && c2.hp>0 && !immunityOf(c2)  ){ c2.decay = (c2.decay||0) + attDef.effects.decay; }
              { const hw = en4Hemorrhage(attDef, c2);   const bl = (Number(attDef.effects.bleed)||0) + en5HemoN(attDef)   + (Number(attDef.effects.perforate)||0) + (isFrenzied(a.att) ? 1 : 0) + ((Number(attDef.effects.bleed)||0) > 0 && (perksOfSide(mySide)||{}).thornbite ? 1 : 0); if(bl > 0 && c2.hp>0 && !isGhost(c2)){ c2.bleed = (c2.bleed||0) + bl + venomBoost(a.attId); } en4HemorrhageEv(a.att, c2, hw, mySide, sideOf(a.enemyId), events); }
              if(attDef.effects.web && c2.hp > 0) webUnit(a.att, c2, numN(attDef.effects.web, S17_DEF.web), mySide, sideOf(a.enemyId), events);
              if(attDef.effects.brittleHit && c2.hp > 0) brittleUnit(a.att, c2, numN(attDef.effects.brittleHit, 1), mySide, sideOf(a.enemyId), events);
              if(!nullF) ichorSplash(players, sideOf, a.enemyId, c2, a.att, stats, events, killCredit);
              if(attDef.effects.scar && c2.hp>0 && eng36Lands(c2, 'scar')  ){ c2.scar = (c2.scar||0) + attDef.effects.scar; if(recordEvents && events) events.push({type:'statusFx', kind:'scar', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), targetDefId:c2.defId, targetUid:c2.uid, amount:attDef.effects.scar}); }
              rollStatusOnHit('freeze', attDef.effects.freeze, c2, mySide, a.att, sideOf, a.enemyId, events);
              rollStatusOnHit('sleep', attDef.effects.sleep, c2, mySide, a.att, sideOf, a.enemyId, events);
              rollStatusOnHit('paralyze', attDef.effects.paralyze, c2, mySide, a.att, sideOf, a.enemyId, events);
              rollStatusOnHit('stunOnHit', attDef.effects.stunOnHit, c2, mySide, a.att, sideOf, a.enemyId, events);
              if(attDef.effects.sap && r3.dmg>0 && a.att.hp > 0  ){ const healed3 = Math.min(a.att.maxHp - a.att.hp, sapHealOf(attDef.effects, r3.dmg)  ); if(healed3>0){ a.att.hp += healed3; if(recordEvents && events) events.push({type:'sap', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, amount:healed3}); } }
              eng34MeleeHit(players, sideOf, otherId(a.enemyId), a.att, c2, r3.dmg, events, killCredit, 'prong', ENG34_PRONG_SKIP, {stats, elemental: r3.elementalAmount > 0});
              if(c2.hp<=0){ if(!killCredit[c2.uid]) killCredit[c2.uid] = new Set(); killCredit[c2.uid].add(statKey(mySide, a.att.defId)); }
              else if(!nullF){
                bleedTick(sideOf, a.enemyId, c2, stats, events, 'defend');
                runCustomTriggers(players, sideOf, a.enemyId, c2, CARD_DEFS[c2.defId], 'onAttacked', stats, events);
              }
            } else {
              if(!castleOk) return;
              const flankDmg = damageHQ(players[a.enemyId], castleSwingAmt(a.att, atkThisRound));
              aStat.dealt += flankDmg; aStat.faceDamage += flankDmg;
              inspMark(a.att); if(recordEvents && events) events.push({type:'hitHQ', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), dmg:flankDmg, fork:true, prong: prong || null, festerBonus, ruptureBonus});
              if(attDef.effects.sap && flankDmg>0 && a.att.hp > 0  ){
                const healedFlank = Math.min(a.att.maxHp - a.att.hp, sapHealOf(attDef.effects, flankDmg)  );
                if(healedFlank>0){ a.att.hp += healedFlank; if(recordEvents && events) events.push({type:'sap', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, amount:healedFlank}); }
              }
            }
      };
      const keenSense = (!!(attDef.effects && attDef.effects.keenSense) && !(target && target.kind === 'card' && target.card && effectsOf(target.card).flying)) || !!(attDef.effects && attDef.effects.sonar);
      const atExposed = !!(target && target.kind === 'card' && target.card && target.card.exposed > 0);
      const sMiss = (a.att.blind>0 || keenSense) ? 0 : sightMiss(a.att, otherId(a.enemyId)); const nightMiss = !atExposed && sMiss > 0 && (sMiss >= 1 || rnd() < sMiss);
      const blindNow = (!atExposed && a.att.blind>0 && !keenSense && !trueStrikes(a.att) && rnd() < 0.5) || nightMiss;
      let eng29Def = null;
      let boomMiss = !!blindNow;
      const extraHitBlind = card=>{ if(!card || card.exposed > 0 || trueStrikes(a.att)) return false;
        if(a.att.blind > 0) return rnd() < 0.5; const sm = sightMiss(a.att, otherId(a.enemyId)); return sm > 0 && (sm >= 1 || rnd() < sm); };
      if(sweepN) sweepStrike(cleave[0].col, 'left');
      if(blindNow){
        if(recordEvents && events) events.push(fkTag({type:'blindMiss', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetKind:target.kind, targetUid: target.kind === 'card' && target.card ? target.card.uid : undefined, night: nightMiss || undefined}));
      } else
      if(target.kind==='card' && (eng29Def = redirectToGuardian(players[a.enemyId], target.card), !combatHitLands(a.att, eng29Def, true))){
        const g29 = eng29Def !== target.card;
        if(recordEvents && events) events.push(rowEv(fkTag({type:'evaded', reason:lastMissReason, side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), targetDefId:eng29Def.defId, targetUid:eng29Def.uid, guardianRedirect: g29 || undefined, guardedUid: g29 ? target.card.uid : undefined})));
        boomMiss = true;
      } else if(target.kind==='card'){
        const defCard = eng29Def;
        const guardianRedirect = defCard.uid !== target.card.uid;
        const hpBeforeHit = defCard.hp;
        const laneBonus = relictOf(a.att) ? (lastLaneKind = null, 0) : laneBonusOf(liveOwnCols, liveEnemyCols, liveSelf.col, target.col);
        const swingAmt0 = ((mainHalf ? halfAtk(atkThisRound) : atkThisRound) + backstabBonus + laneBonus + diveBonus  ) * (tallGrassStab ? 2 : 1);
        const swingAmt = rowHalf(bloodlustHalves(a.att, defCard) ? swingAmt0 / 2 : swingAmt0);
        const {dmg, armorBlocked, armorSoaked, rendBypass, kingSlayerBonus, elementalConvert, elementalAmount, exposedCrit} = damageCard(defCard, swingAmt, dmgType, a.att);
        swingLanded = true; a.struck = defCard;
        aStat.dealt += dmg;
        ensureStat(stats, sideOf(a.enemyId), defCard.defId).taken += dmg;
        if(rowSwing) rowStrikeTally += dmg;
        inspMark(a.att); if(recordEvents && events) events.push(rowEv(fkTag({type:'hit', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), targetDefId:defCard.defId, targetUid:defCard.uid, mods:dnModsFor(defCard.uid), dmg, dmgType, armorBlocked, armorSoaked, guardianRedirect, guardedUid: guardianRedirect ? target.card.uid : undefined  , liveAtk: shownAtk, crit:critLanded || !!exposedCrit, exposedCrit:!!exposedCrit, pierced:rendBypass, festerBonus, ruptureBonus, elementalConvert, elementalAmount, backstab:backstabBonus||0, laneBonus: laneBonus || undefined, lane: laneBonus ? lastLaneKind : undefined, tallGrass: tallGrassStab || undefined, dive: diveBonus ? diveBonus : undefined})));
        if(kingSlayerBonus>0 && recordEvents && events) events.push({type:'kingSlayer', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), targetDefId:defCard.defId, targetUid:defCard.uid, amount:kingSlayerBonus});
        fireHitLands(a.att, defCard, mySide, sideOf(a.enemyId), players[a.enemyId], aStat, stats, events);
        const e40M = eng40MeleeSwing(a.att, attDef);
        if(e40M) psychicHit(otherId(a.enemyId), a.att, defCard, sideOf, stats, events);
        const punctureN = attDef.effects ? (Number(attDef.effects.perforate)||0) : 0;
        if(e40M && punctureN > 0){
          const pierceDmg = damageHQ(players[a.enemyId], punctureN);
          if(pierceDmg>0 && recordEvents && events) events.push({type:'pierceHQ', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), dmg:pierceDmg});
        }
        if(e40M) en5Breach(players, a.att, attDef, a.enemyId, mySide, sideOf(a.enemyId), events);
        maybeBreakChain(players, sideOf, a.enemyId, defCard, stats, events, {kind:'damage', amount:dmg + (armorSoaked||0)});
        const nullHit = isNullifier(a.att);
        if(nullHit && recordEvents && events) events.push({type:'statusFx', kind:'nullify', side:mySide, attUid:a.att.uid, attDefId:a.att.defId, targetSide:sideOf(a.enemyId), targetUid:defCard.uid, targetDefId:defCard.defId, killed: defCard.hp <= 0});
        const defDefEarly = nullHit ? {effects:{}} : CARD_DEFS[defCard.defId];
        const durianThorns = nullHit ? 0 : (defCard.thornsBonus||0);
        if((defDefEarly.effects && defDefEarly.effects.thorns) || durianThorns > 0){
          const thornsDmg = (Number(defDefEarly.effects && defDefEarly.effects.thorns)||0) + durianThorns;
          applyDamage(a.att, thornsDmg, {raw: true});
          ensureStat(stats, sideOf(a.enemyId), defCard.defId).thornsDealt += thornsDmg;
          ensureStat(stats, mySide, a.att.defId).taken += thornsDmg;
          if(recordEvents && events) events.push({type:'thorns', side:sideOf(a.enemyId), fromDefId:defCard.defId, fromUid:defCard.uid, targetSide:mySide, targetDefId:a.att.defId, targetUid:a.att.uid, dmg:thornsDmg});
          if(a.att.hp<=0){
            if(!killCredit[a.att.uid]) killCredit[a.att.uid] = new Set();
            killCredit[a.att.uid].add(statKey(sideOf(a.enemyId), defCard.defId));
          }
        }
        { const pb = nullHit ? 0 : Number((defDefEarly.effects||{}).poisonBarbs) || ((defDefEarly.effects||{}).poisonBarbs === true ? 1 : 0);
          if(pb > 0 && a.att.hp > 0){ const got = addPoison(a.att, pb); if(got && recordEvents && events) events.push({type:'statusFx', kind:'poison', side:sideOf(a.enemyId), attDefId:defCard.defId, attUid:defCard.uid, targetSide:mySide, targetDefId:a.att.defId, targetUid:a.att.uid, amount:got, via:'barbs'}); } }
        if(!nullHit){
        ichorSplash(players, sideOf, a.enemyId, defCard, a.att, stats, events, killCredit);
        applySpite(players, sideOf, a.enemyId, defCard, a.att, dmg, stats, events, killCredit);
        counterStrike(players, sideOf, a.enemyId, defCard, stats, events, killCredit, eng40MeleeSwing(a.att, attDef) ? a.att : null);
        }
        if(e40M) { const pre = defCard.poison|0; const pz0 = poisonOn(attDef), pz = pz0 > 0 ? pz0 + venomBoost(a.attId) : 0; if(pz && defCard.hp>0 && (dmg > 0 || elementalAmount > 0)){
          aStat.poisonApplied += addPoison(defCard, pz);
        }
          en4GreaterPoison(a.att, attDef, defCard, pre, (dmg > 0 || elementalAmount > 0), mySide, sideOf(a.enemyId), events); }
        if(e40M && attDef.effects && attDef.effects.desecrate) curseCell(players, a.enemyId, defCard, Number(attDef.effects.desecrate), events);
        if(e40M && attDef.effects && attDef.effects.decay && defCard.hp>0 && !immunityOf(defCard)  ){
          defCard.decay = (defCard.decay||0) + attDef.effects.decay;
        }
        if(e40M && attDef.effects && Number(attDef.effects.daunt) > 0 && defCard.hp>0 && eng36Lands(defCard, 'daunt')  ){
          (defCard.daunts = defCard.daunts || []).push({n: Number(attDef.effects.daunt), until: combatNo + 1});
          if(recordEvents && events) events.push({type:'statusFx', kind:'daunt', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), targetDefId:defCard.defId, targetUid:defCard.uid, amount:Number(attDef.effects.daunt)});
        }
        if(e40M) { const hw = en4Hemorrhage(attDef, defCard);
          const bl = attDef.effects ? (Number(attDef.effects.bleed)||0) + en5HemoN(attDef)   + (Number(attDef.effects.perforate)||0) + (isFrenzied(a.att) ? 1 : 0) + ((Number(attDef.effects.bleed)||0) > 0 && (perksOfSide(mySide)||{}).thornbite ? 1 : 0) : 0;
          if(bl > 0 && defCard.hp>0 && !isGhost(defCard)) defCard.bleed = (defCard.bleed||0) + bl + venomBoost(a.attId);
          en4HemorrhageEv(a.att, defCard, hw, mySide, sideOf(a.enemyId), events); }
        if(e40M && attDef.effects && attDef.effects.perforate > 0 && defCard.hp>0){ const d0 = CARD_DEFS[defCard.defId]; const base = (d0 && d0.effects && d0.effects.armor) || 0;
          if(base - (defCard.armorLoss||0) > 0){ defCard.armorLoss = Math.min(base, (defCard.armorLoss||0) + attDef.effects.perforate); if(recordEvents && events) events.push({type:'statusFx', kind:'armorShred', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), targetDefId:defCard.defId, targetUid:defCard.uid, amount:attDef.effects.perforate}); } }
        if(e40M) eqPryHit(attDef, a.att, defCard, mySide, sideOf(a.enemyId), events);
        if(e40M) pulveriseHit(players, attDef, a.att, defCard, mySide, sideOf(a.enemyId), events, sideOf);
        eqSunderHit(players, sideOf, a.att, defCard, events);
        if(e40M && attDef.effects && attDef.effects.corrode && defCard.hp>0) sknew1Corrode(a.att, numN(attDef.effects.corrode, 1), defCard, mySide, sideOf(a.enemyId), events);
        if(e40M && defCard.hp>0) sk1OnHit(players, sideOf, otherId(a.enemyId), a.att, attDef, defCard, stats, events);
        else if(e40M && a.att && effectsOf(a.att).skitter) eng23SkitterMark(a.att, otherId(a.enemyId), sideOf, events);
        if(e40M && attDef.effects && attDef.effects.scar && defCard.hp>0 && eng36Lands(defCard, 'scar')  ){
          defCard.scar = (defCard.scar||0) + attDef.effects.scar;
          if(recordEvents && events) events.push({type:'statusFx', kind:'scar', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), targetDefId:defCard.defId, targetUid:defCard.uid, amount:attDef.effects.scar});
        }
        if(e40M && attDef.effects && attDef.effects.bludgeon && defCard.hp>0) bludgeonHit(a.att, defCard, mySide, sideOf(a.enemyId), events);
        if(e40M) w2OnHit(a.att, attDef, defCard, dmg, mySide, sideOf(a.enemyId), events, aStat);
        if(e40M && attDef.effects && attDef.effects.web && defCard.hp > 0) webUnit(a.att, defCard, numN(attDef.effects.web, S17_DEF.web), mySide, sideOf(a.enemyId), events);
        if(e40M && attDef.effects && attDef.effects.brittleHit && defCard.hp > 0) brittleUnit(a.att, defCard, numN(attDef.effects.brittleHit, 1), mySide, sideOf(a.enemyId), events);
        if(e40M && attDef.effects && attDef.effects.wet && defCard.hp > 0) sknew2Wet(a.att, defCard, mySide, sideOf(a.enemyId), events);
        if(!nullHit){ wiltOnHit(defCard, sideOf(a.enemyId), events); inkOnHit(defCard, sideOf(a.enemyId), events); }
        if(attDef.effects && attDef.effects.wave && defCard.hp>0) waveHit(players, sideOf, otherId(a.enemyId), a.att, defCard, events, stats, killCredit);
        if(e40M && attDef.effects && attDef.effects.wither && defCard.hp>0) applyWither(otherId(a.enemyId), a.att, defCard, numN(attDef.effects.wither, 1), sideOf, events);
        if(e40M && attDef.effects && attDef.effects.wound && defCard.hp>0) applyWound(otherId(a.enemyId), a.att, defCard, numN(attDef.effects.wound, 1), sideOf, events);
        if(attDef.effects && attDef.effects.dragonLightning) dragonLightningStrike(players, sideOf, otherId(a.enemyId), a.att, defCard, numN(attDef.effects.dragonLightning, 1), stats, events, killCredit);
        if(attDef.effects && attDef.effects.electricity) electricityArc(players, sideOf, otherId(a.enemyId), a.att, defCard, numN(attDef.effects.electricity, 1), stats, events, killCredit);
        if(attDef.effects && attDef.effects.chainLightning) chainLightningStrike(players, sideOf, otherId(a.enemyId), a.att, defCard, numN(attDef.effects.chainLightning, 2), stats, events, killCredit);
        if(e40M && attDef.effects){
          rollStatusOnHit('freeze', attDef.effects.freeze, defCard, mySide, a.att, sideOf, a.enemyId, events);
          rollStatusOnHit('sleep', attDef.effects.sleep, defCard, mySide, a.att, sideOf, a.enemyId, events);
          rollStatusOnHit('paralyze', attDef.effects.paralyze, defCard, mySide, a.att, sideOf, a.enemyId, events);
          rollStatusOnHit('stunOnHit', attDef.effects.stunOnHit, defCard, mySide, a.att, sideOf, a.enemyId, events);
          rollStatusOnHit('blind', attDef.effects.blind, defCard, mySide, a.att, sideOf, a.enemyId, events);
          rollStatusOnHit('tipsy', attDef.effects.tipsy, defCard, mySide, a.att, sideOf, a.enemyId, events);
          rollStatusOnHit('confuse', attDef.effects.confuse, defCard, mySide, a.att, sideOf, a.enemyId, events);
          rollStatusOnHit('shock', attDef.effects.shock, defCard, mySide, a.att, sideOf, a.enemyId, events);
          rollStatusOnHit('stagger', attDef.effects.stagger, defCard, mySide, a.att, sideOf, a.enemyId, events);
        }
        if(e40M && !nullHit && defCard.hp > 0 && effectsOf(a.att).sequestration) eng24Sequester(a.att, defCard, mySide, sideOf(a.enemyId), events);
        if(e40M && attDef.effects && attDef.effects.sap && dmg>0 && a.att.hp > 0  ){
          const healed = Math.min(a.att.maxHp - a.att.hp, sapHealOf(attDef.effects, dmg)  );
          if(healed>0){
            a.att.hp += healed;
            if(recordEvents && events) events.push({type:'sap', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, amount:healed});
          }
        }
        if(defCard.hp<=0){
          if(!killCredit[defCard.uid]) killCredit[defCard.uid] = new Set();
          killCredit[defCard.uid].add(statKey(mySide, a.att.defId));
          a.att._eng27Kill = combatNo;
          if(!a.att.duelWon){ a.att.duelWon = true; trDirty = true; }
          if(attDef.effects && attDef.effects.bloodlust && slotMode && (rowSwing || !resTarget) && defCard.slot === a.att.slot) a.att._bloodlustKill = true;
          if(attDef.effects && attDef.effects.slashBurn) layTile(a.enemyId, defCard.slot, 'scorch', w2N(attDef, 'slashBurn'), a.att, sideOf, events, {by:a.attId});
          if(attDef.effects && attDef.effects.overwhelm){
            const overkill = dmg - hpBeforeHit;
            if(overkill>0){
              const spillDmg = damageHQ(players[a.enemyId], overkill);
              if(spillDmg>0 && recordEvents && events) events.push({type:'overwhelmHQ', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), dmg:spillDmg});
            }
          }
          if(attDef.effects && attDef.effects.momentum){
            const momAmt = attDef.effects.momentum;
            a.att.atk += momAmt; a.att.baseAtk += momAmt; a.att.momentumKills = (a.att.momentumKills||0) + 1;
            if(recordEvents && events) events.push({type:'statusFx', kind:'momentum', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, amount:momAmt});
          }
        } else if(!nullHit){
          const defDef = CARD_DEFS[defCard.defId];
          if(defDef.effects && defDef.effects.onAttackedSpawn){
            const side0 = findCardSide(players[a.enemyId], defCard.uid);
            const side = side0 ? flankOrShorter(players[a.enemyId], side0) : null;
            if(side){
              const spawnId = CARD_DEFS[defDef.effects.onAttackedSpawn.defId] ? eng36SummonDefId(defDef.effects.onAttackedSpawn.defId, defCard) : defDef.effects.onAttackedSpawn.defId;
              const count = defDef.effects.onAttackedSpawn.count || 1;
              const laneArr = players[a.enemyId].row[side];
              const droneIdx = side===side0 ? laneArr.indexOf(defCard) : -1;
              const insertAt = droneIdx===-1 ? laneArr.length : droneIdx+1;
              const newUids = [];
              for(let i=0;i<count;i++){ const tok = makeBoardCard(spawnId);
                if(slotMode){ const sl = nearestFreeSlot(players[a.enemyId], defCard.slot, false); if(sl === null) break; putInSlot(players[a.enemyId], tok, sl); }
                else laneArr.splice(insertAt+i, 0, tok); newUids.push(tok.uid); }
              ensureStat(stats, sideOf(a.enemyId), defCard.defId).spawnedTokens += count;
              if(recordEvents && events) events.push({type:'spawn', side:sideOf(a.enemyId), defId:spawnId, count, cause:'onAttackedSpawn', uids:newUids, lane:side, nearUid:defCard.uid});
              newUids.forEach(u=>{ const tok = laneArr.find(c=> c.uid === u); if(tok) espritForArrival(players, sideOf, a.enemyId, tok, events); });
            }
          }
          bleedTick(sideOf, a.enemyId, defCard, stats, events, 'defend');
          runCustomTriggers(players, sideOf, a.enemyId, defCard, defDef, 'onAttacked', stats, events);
        }
      } else if(a.att._boomerangReturning && a.att._boomerangNoCastle){
        if(recordEvents && events) events.push({type:'boomerangWhiff', side:mySide, defId:a.att.defId, uid:a.att.uid});
      } else {
        const siegeBonus = sk1SiegeN(attDef);
        const bulwarkBlocked = bulwarkReductionFor(players[a.enemyId]);
        const castleAmt0 = (mainHalf ? halfAtk(castleSwingAmt(a.att, atkThisRound)) : castleSwingAmt(a.att, atkThisRound)) + siegeBonus + diveBonus  ;
        const castleAmt = rowHalf(bloodlustHalves(a.att, null) ? castleAmt0 / 2 : castleAmt0);
        const dmg = damageHQ(players[a.enemyId], castleAmt);
        swingLanded = true;
        aStat.dealt += dmg; aStat.faceDamage += dmg;
        if(rowSwing) rowStrikeTally += dmg;
        inspMark(a.att); if(recordEvents && events) events.push(rowEv(fkTag({type:'hitHQ', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), dmg, crit:critLanded, siege:siegeBonus>0, bulwark:Math.min(bulwarkBlocked, atkThisRound+siegeBonus), festerBonus, ruptureBonus, shielded: (rowSwing && dmg < castleAmt) || undefined})));
        fireHitLands(a.att, null, mySide, sideOf(a.enemyId), players[a.enemyId], aStat, stats, events);
        if(dmg > 0 && attDef.effects && attDef.effects.skitter) eng23SkitterMark(a.att, a.attId, sideOf, events);
        s2BrambleHurt(players, sideOf, a.enemyId, a.att, dmg, stats, events);
        { const th = players[a.enemyId].castleThorns; if(th > 0 && dmg > 0 && a.att.hp > 0){ const td = damageCardFlat(a.att, th, 'thorns'); aStat.taken = (aStat.taken||0) + td;
          if(recordEvents && events) events.push({type:'statusFx', kind:'castleThorns', side:sideOf(a.enemyId), targetSide:mySide, targetDefId:a.att.defId, targetUid:a.att.uid, amount:td}); } }
        if(attDef.effects && attDef.effects.sap && dmg>0 && a.att.hp > 0  ){
          const healedHq = Math.min(a.att.maxHp - a.att.hp, sapHealOf(attDef.effects, dmg)  );
          if(healedHq>0){ a.att.hp += healedHq; if(recordEvents && events) events.push({type:'sap', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, amount:healedHq}); }
        }
      }
      if(sweepN) sweepStrike(cleave[1].col, 'right');
      { const swV = attDef.effects && attDef.effects.sweepWide, swN = swV && target && target.kind === 'card' ? numN(swV, 1) : 0;
        if(swN > 0){ const rowC = target.reserveRow ? ritualOut(rowColsOf(players[a.enemyId], target.reserveRow)) : liveEnemyCols, tSide = sideOf(a.enemyId);
          const list = Object.keys(rowC).map(Number).filter(c=> c !== target.col).sort((x, y)=> x - y).map(c=> rowC[c])
            .filter(en=> en && en.kind === 'card' && en.card && en.card.hp > 0 && !en.card.gap && en.card !== target.card);
          if(list.length && recordEvents && events) events.push({type:'statusFx', kind:'sweepWide', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:mySide, targetDefId:a.att.defId, targetUid:a.att.uid, amount:swN});
          const tag = o=> Object.assign(o, {sweepWide:true, quake:true});
          list.forEach(en=>{ const c = en.card; if(!(c.hp > 0)) return; if(hugeTailOf(c) != null){ if(struck.has(c)) return; struck.add(c); }
            if(extraHitBlind(c)){ if(recordEvents && events) events.push({type:'blindMiss', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetKind:'sweep', targetUid:c.uid, sweepDir:'wide', sweepWide:true}); return; }
            if(!combatHitLands(a.att, c, true)){ if(recordEvents && events) events.push(tag({type:'evaded', reason:lastMissReason, side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:tSide, targetDefId:c.defId, targetUid:c.uid})); return; }
            const r2 = damageCard(c, swN, dmgType, null); aStat.dealt += r2.dmg; ensureStat(stats, tSide, c.defId).taken += r2.dmg;
            if(recordEvents && events) events.push(tag({type:'hit', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:tSide, targetDefId:c.defId, targetUid:c.uid, mods:dnModsFor(c.uid), dmg:r2.dmg, dmgType, armorBlocked:r2.armorBlocked, armorSoaked:r2.armorSoaked||0}));
            maybeBreakChain(players, sideOf, a.enemyId, c, stats, events, {kind:'damage', amount:r2.dmg + (r2.armorSoaked||0)});
            eng34MeleeHit(players, sideOf, otherId(a.enemyId), a.att, c, r2.dmg, events, killCredit, 'sweep', null, {stats, elemental: r2.elementalAmount > 0});
            if(!killCredit[c.uid]) killCredit[c.uid] = new Set(); killCredit[c.uid].add(statKey(mySide, a.att.defId)); }); } }
      const late = swingExtras(players, a, attDef, aim, liveOwnCols, liveSelf, 'after'), lashes = late.filter(x=> x.why === 'octolash');
      if(lashes.length && recordEvents && events) events.push({type:'statusFx', kind:'octolash', side:mySide, attUid:a.att.uid, attDefId:a.att.defId, targetUid:a.att.uid, targetDefId:a.att.defId, amount:lashes.length + 1});
      lashes.forEach(({col:c})=>{ const lt = liveEnemyCols[c]; if(extraHitBlind(lt && lt.card)){ if(recordEvents && events) events.push({type:'blindMiss', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetKind:'fork', prong:'octolash', targetUid: lt && lt.card ? lt.card.uid : null}); return; } forkStrike(c, false, 'octolash'); swingLanded = true; });
      late.forEach(({why, col:c})=>{ const lt = liveEnemyCols[c]; if(why !== 'bulldoze' || !(lt && lt.kind === 'card' && lt.card && lt.card.hp > 0)) return;
        if(extraHitBlind(lt.card)){ if(recordEvents && events) events.push({type:'blindMiss', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetKind:'fork', prong:'bulldoze', targetUid:lt.card.uid}); return; }
        forkStrike(c, false, 'bulldoze'); swingLanded = true; });
      if(prongCols.length){
        prongCols.forEach(ln=>{ const c = ln.col;
          const pT = liveEnemyCols[c];
          const pMiss = extraHitBlind(pT && pT.card);
          if(pMiss){ if(recordEvents && events) events.push({type:'blindMiss', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetKind:'fork', prong:prongSpec.kind, targetUid: pT && pT.card ? pT.card.uid : null, fork:true, forkSwing:forkPlan.id, forkLine:ln.off}); return; }
          forkStrike(c, false, prongSpec.kind, ln); swingLanded = true;
        });
      }
      if(isBoomerangDef(attDef) && !a.att._boomerangReturning){
        const pl = players[a.attId]; if(!Array.isArray(pl.boomerangs)) pl.boomerangs = [];
        pl.boomerangs.push({uid:a.att.uid, defId:a.att.defId, col:liveSelf.col, dmg:atkThisRound, dmgType, hitCastle:!!(target && target.kind === 'hq'), targetUid: target && target.kind === 'card' && target.card ? target.card.uid : null, row: rowSwing || undefined, missed: boomMiss || undefined});
        a.att.boomerangOut = true;
        if(boomMiss && recordEvents && events) events.push({type:'boomerangThrow', miss:true, side:mySide, uid:a.att.uid, defId:a.att.defId, targetSide:sideOf(a.enemyId), targetUid: target && target.kind === 'card' && target.card ? target.card.uid : undefined, castle: target && target.kind === 'hq' ? true : undefined});
      }
      sk2AfterSwing(players, sideOf, a, stats, events);
      if(attDef.effects && Number(attDef.effects.recoil) > 0 && a.att.hp > 0){
        const rd = damageCardFlat(a.att, Number(attDef.effects.recoil), 'recoil');
        ensureStat(stats, mySide, a.att.defId).taken += rd;
        if(recordEvents && events) events.push({type:'statusFx', kind:'recoil', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:mySide, targetDefId:a.att.defId, targetUid:a.att.uid, amount:rd, mods:dnModsFor(a.att.uid)});
      }
      { const sw = attDef.effects && attDef.effects.swipe; const swN = (sw === true) ? 0 : Number(sw) || 0;
        if(swN > 0 && swingLanded){ const foe = players[a.enemyId], me = players[a.attId]; const took = Math.min(swN, Math.max(0, foe.lumber||0));
          if(took > 0){ foe.lumber -= took; me.lumber = (me.lumber||0) + took;
            if(recordEvents && events) events.push({type:'swipeLumber', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, targetSide:sideOf(a.enemyId), amount:took}); } } }
      if(attDef.effects && attDef.effects.reload){ a.att.reloadRemaining = attDef.effects.reload; a.att._reloadJustSet = true; }
      let frenziedAgain = false;
      const frenzyNow = isFrenzied(a.att);
      const desperadoNow = desperadoOn(a.att);
      if(attDef.effects && (frenzyNow || attDef.effects.twinStrike || attDef.effects.doubleTime || desperadoNow) && a.att.hp>0 && !a.att._frenziedThisRound && !quietStills(a.att, mySide, events, frenzyNow ? 'frenzy' : attDef.effects.doubleTime && !attDef.effects.twinStrike ? 'doubleTime' : 'twinStrike')){
        a.att._frenziedThisRound = true;
        if(recordEvents && events) events.push({type:'frenzy', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, twin:!frenzyNow, desperado: (desperadoNow && !frenzyNow && !attDef.effects.twinStrike && !attDef.effects.doubleTime) || undefined});
        frenziedAgain = true;
      }
      if(!frenziedAgain && attDef.effects && attDef.effects.encore && a.att.hp>0 && a.att._encoreRound !== combatNo && eng27EncoreOn(attDef.effects.encore, a.att) && !quietStills(a.att, mySide, events, 'encore')){
        a.att._encoreRound = combatNo;
        if(recordEvents && events) events.push({type:'frenzy', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, twin:true, encore:true});
        frenziedAgain = true;
      }
      if(!frenziedAgain && attDef.effects && attDef.effects.coffee && a.att.hp>0 && a.att._coffeeSwung !== combatNo && coffeeRound(a.att, mySide, events) && !coffeeStill(a.att, mySide, events)){
        a.att._coffeeSwung = combatNo;
        if(recordEvents && events) events.push({type:'frenzy', side:mySide, attDefId:a.att.defId, attUid:a.att.uid, twin:true, coffee:true});
        frenziedAgain = true;
      }
      runOnAttackPost(players, sideOf, a, attDef, stats, events);
      if(a.att._camoSpent === 1){ a.att._camoSpent = true; try{ syncPhaseStats(players, sideOf, events); }catch(e){} }
      reflowAfterKills(killCreditKeysAtTurnStart);
      if(a.att._bloodlustKill){ a.att._bloodlustKill = false; if(a.att.hp > 0) bloodlustLeap(players, sideOf, a.attId, a.att, stats, events); if(a.reserve) a.slot = a.att.slot; }
      watchScan(players, sideOf, stats, events);
      currentAttacker = null; currentCritOn = false;
      pending = (p1.hq.hp<=0 || p2.hq.hp<=0) ? null : (frenziedAgain ? a : pickNextAttacker());
    }
    inspSpendPass(players, sideOf, events);
    if(!passOnlyUid && p1.hq.hp > 0 && p2.hq.hp > 0) snackTime(players, sideOf, stats, events, firstAttackerSide);
    endOfRoundUpkeep(players, sideOf, stats, events);
    exposeLonely(players, sideOf, events);
    watchScan(players, sideOf, stats, events);
    pushStatusEnds(stRound, players, sideOf, events);
    if(isGladiator){ syncGladiatorHq(p1); syncGladiatorHq(p2); }
    return p1.hq.hp<=0 || p2.hq.hp<=0;
  }
  function findBoardCard(players, uid){
    for(const pid of [1,2]){ const pl = players[pid]; if(!pl) continue; const c = allBoardCards(pl).find(x=> x.uid===uid); if(c) return {pl, pid, card:c}; }
    return null;
  }
  function debugAttack(players, sideOf, uid, stats, events){
    const f = findBoardCard(players, uid); if(!f || f.card.hp<=0) return false;
    const w = f.card.wait; f.card.wait = 0;
    resolveCombat(players, sideOf, stats, events, f.pid, {upkeepIds:[], onlyUid:uid});
    if(f.card.hp>0 && w>0) f.card.wait = w;
    return true;
  }
  function debugDamage(players, sideOf, uid, amount, stats, events){
    const f = findBoardCard(players, uid); if(!f || f.card.hp<=0) return 0;
    const c = f.card, dmg = damageCardFlat(c, Math.max(0, Number(amount)||0), 'true', null);
    if(recordEvents && events) events.push({type:'hit', side:sideOf(otherId(f.pid)), attDefId:c.defId, attUid:null, targetSide:sideOf(f.pid), targetDefId:c.defId, targetUid:c.uid, mods:dnModsFor(c.uid), dmg, dmgType:'true', ranged:true, source:'Tester'});
    if(c.hp>0){ bleedTick(sideOf, f.pid, c, stats, events, 'defend'); runCustomTriggers(players, sideOf, f.pid, c, CARD_DEFS[c.defId], 'onAttacked', stats, events); }
    removeDeadCards(players, sideOf, {}, stats, events);
    return dmg;
  }
  function debugHeal(players, sideOf, uid, amount, stats, events){
    const f = findBoardCard(players, uid); if(!f) return 0;
    const evStart = events ? events.length : 0;
    const n = applyHeal(f.card, amount, sideOf(f.pid), events);
    if(events) for(let i = evStart; i < events.length; i++) if(events[i].type==='heal') events[i].source = 'Tester';
    if(n > 0) fireHealTriggers(players, sideOf, f.pid, f.card, f.card, n, stats, events);
    return n;
  }
  function debugFireTrigger(players, sideOf, uid, hook, stats, events){
    hook = (SKILL_PARAMS_LIB && SKILL_PARAMS_LIB.ON_OLD[hook]) || hook;
    const f = findBoardCard(players, uid); if(!f) return false;
    runCustomTriggers(players, sideOf, f.pid, f.card, CARD_DEFS[f.card.defId], hook, stats, events);
    removeDeadCards(players, sideOf, {}, stats, events);
    return true;
  }
  function swarmBonusOf(players, card){ if(!card) return 0; let real = null; for(const pid of [1,2]){ const pl = players && players[pid]; if(!pl) continue; real = [...pl.row.left, ...pl.row.center, ...pl.row.right].find(x=> x.uid===card.uid); if(real) break; }
    if(!real) return 0; const prev = curPlayers; curPlayers = players; try{ return swarmBonus(real); } finally { curPlayers = prev; } }
  return { ...EQ_API  , resumeAt  , swingTargets  , c18HabitatBonus  , endOfRoundUpkeep, applyDecayTicks, swingSpeedOf, shotSpeedOf, flyLevelOf, isRaging, damageHQ  , isMagicDmg, blockerReady, reviveFromGrave, spendOnReady  , fortifyParts, buildSizeOf, deliveryResOf, shotRedirect  , boonState: players=> boonStateOf(players && players[boonPid()])  , redirectToGuardian  , adjacentOf, spellwardFor  , aiFogFor  , hitModsFor: dnModsFor  , tideEvadeOn, wetCountOf, darkCastNow: players=> !rules.dark && darkCasterLive(players), darkRule, trueStrikes, aiDarkCastWorth, legendaryDodge, LEGENDARY_DODGES  ,
      armorNow: (card, players)=>{ const prev = curPlayers; if(players) curPlayers = players; try{ const u = [1,2].flatMap(p=> rowsUnitsOf(curPlayers[p])).find(x=> x && String(x.uid) === String(card.uid)) || card;
      return {armor: nominalArmorOf(card, u)  , magic: magicArmorOf(card)}; }finally{ curPlayers = prev; } }, darkMissOf: (card, ownerId, players)=>{ const prev = curPlayers; if(players) curPlayers = players; try{ return sightMiss(card, ownerId, true); }catch(e){ return 0; } finally{ curPlayers = prev; } },   setAiLevel: n=>{ aiLevel = aiLevelOf(n); }  , aiSimParams: p=> Object.assign(AI_SIM, p || {})  , aiSimLoad  , aiSimState, aiSimPlayOut  , aiSimProjectOn: (P, aiId, H)=>{ curPlayers = P; return aiSimProject(P, aiId, H); }, getAiLevel: ()=> aiLevel, turnNo: ()=> turnNo, coinHolder: ()=> curInitiative, setCoin: pid=>{ curInitiative = pid === 1 ? 1 : 2; }  , illusionDefOf, laneBonusOf, aiSwingOdds  , firePitchTriggers, pitchCard, pitchYieldOfDef, amoreStateOf, isFullMoon, eggPoolFor, meiosisDefOf, chargeOf, fireOnSacrifice, restlessMoves, startTide: ()=>{ if(tideStart === null) tideStart = turnNo; }, packChainsOf, packPlacementFor, waveHit, bloomStateOf, BLOOM_CONDS, bloomCopyOn, bloomCopyConds, bloomSlotOf, bloomCopyPass, BLOOM_UNIT_CONDS  , transformOn, transformConds, TRANSFORM_PRESETS  , debugIrradiatePoint, irrAbilities, effectsOf, isTide, spawnBeside, isWindy, windSideOf, nightDim, sightMiss, reserveRows: RESERVE_ROWS, legalReserveSlots, ownedCells  , fillReserve, advanceReserves, reserveVolley, moonPhase, moonFullness, addLumber, addOre, syncPhaseStats, secondPlayerBonus, applySecondPlayerBonus, actionsPerTurn: ()=> ACTIONS, swarmBonusOf, swarmBonusFromAllies  , boomCastleLaneUnit, aiLaneWeight, aiLaneTie, aiChooseSlot  , previewPlayStats  , getPhaseLen: ()=> Math.max(1, Number(rules.phaseLen)||3), phaseStepInfo, isAshy: ashyNow, chokeOf, getPhaseMode: ()=> zeitStart !== null ? 'cycle' : phaseMode, forecast, getCometRounds: ()=> cometRounds, getZeitStart: ()=> zeitStart, prayerOf, prayerReqOf, prayerOfferReady, prayerTokensOf, prayerNOf, prayerRateOf, removePrayerTokens, relicDefOf, RELIC_KEEPS, volcanoChances, isEcclesiaDef, canOfferPrayer, canEquip, equip, debugAttack, debugDamage, debugHeal, debugFireTrigger, roundStart, getField, setField, fieldState, setFieldState, signOf  , getPhase, zeitPhase  , scorchingOn  , getTide, getCurses, FIELDS, devour, sacrificeSummon, placeCage, cageHpForLevel, canCastFromExile, castFromExile, ritualProgress, inRitual, chainArmorOf, chainsOfCond  , derivedDefs, darkPerTurn, damageCard, damageCardFlat, roundDmg, applyDamage  , removeDeadCards, allBoardCards, setSuddenDeath, isSuddenDeath, battleMode, legalSlots, placeGladiatorLeader, syncSlots, newPlayer, draw, placeCard, debugSpawnCard, summonLeader, aiTakeTurn, resolveCombat, canPlay, costOfCard, graceCostOfCard, devilryCostOfCard, exileCostOfCard, makeBoardCard, setCastle, getHazards, fieldPaused, getFieldBreakUntil: ()=> fieldBreakUntil, hunterVsOf, trigsOf, prayerWardOf, aiGiWorth, aiBonusVs  , SK3_DEF, sk3Sync, sk3Apply, sk3RunAction, sk3ArmorOf, sk3Spotted, sk3StenchOf, sk3Weak, sk3ExecLow, sk3SnapOf, sk3DupDefOf, sk3Trigs: e=> sk3Trigs(e, [])  , bxIsArcher, diveEligible, isSprinterDef  , en7DiveUses, en7DiveMode  , eng32DiveBonus  , isEvoluteDef, evoStageOf, isStemDef, evoShares, evoLegalBase, evoBasesFor, aiEvoluteBase  , isKingDef, crownHolderOf, crownGoneOf, kinglyOf, resourceWorthOf, addGold, transformGainOf, isMaturedTf, TRANSFORM_GAIN, TRANSFORM_UNIT_CONDS, canStealCrown  , en5Woods, en5CanopyCover, EN5_STATES, en5StatesOn, en5HemoN  , EN6_STATES, EN6_SEASONS, EN6_BRAMBLE_SHOTS, en6StatesOn, en6Season, en6Hot, en6Cold, en6ColdField, en6Rain, en6Storm, en6Fog, en6Salt, en6Drought, en6WeatherMap, en6HibernateCond, en6HandAtk, pipProgress  , en6DryRun: ()=> en6DryRun  , fieldActive, fireOnBoard, resourceInFight  , en7HitStatuses, EN7_TIP_SHOTS, en7ParasiteBloomHosts  , EN8_DEF, pearlSettle, pearlGap, aiUsefulNow, aiResourceGap, aiLethalBlock, aiLosingBadly, aiFreeCard, AI_PLAN: ()=> ({reach: AI_PLAN_REACH, turns: AI_PLAN_TURNS, value: AI_PLAN_VALUE})  , mirageOwnerKey, bolaPinnable  , aiIncomingOnBramble, hasThornsNow, magicArmorOf, redirectToGuardian  , EN20, en20HpAfter, en20IsLeader, getWindKind: ()=> windNow ? windKind : null, isCrosswind, isHeavyWind, aiDevourPlan  , crepuscularParts, eng23SkitterOn, eng23GrantFF, feedBramble, aimedBolt, eng23CanFeed, eng23CanAim, eng23FeedCfg, ENG23_FEED_DEF, eng23AiBramble  , relictOf, immunityOf, eng24MeldFrom, eng24Sequester, eng24SeqExpire, eng24SeqKeysOf, ENG24_SEQ_KEYS, eng24HerbCfg  , eng30Ground, ENG30_KEYS  , ENG33_DEF, eng33PoisonousN, eng33CanPlayDead, BULWARK_WALL_ID  , ENG36_STATUS, ENG36_PREFIX, eng36Rel, eng36Dot, eng36Chance, eng36SummonDefId, eng36StatsAt, eng36BaseLevel, constrictUnit, hoardN, hoardStatsOf  , HOARD_PER, hoardResOf, eng40MeleeSwing, eng40ArrowShot, ENG40_SUMMON_GROWTH  , eng38Pick, eng38Best, eng38TopN  , isTinyDef, aiHugeLoss  , isGorgeDef, noPlayDef, SKNEW1, sknew1TokTrig   };
}
__bwLateIn.engine=1;
