// RANK2:BEGIN (2026-12-25, package RANK2, release gate G6; docs/design/rank2-2026-12-25.md; tests/rank2-2026-12-25.js evaluates this block)
// The ranks on screen: bramblewood-rank.js works them out, this keeps them and draws them. One ladder, a rank each for the Arena's stranger
// fights ('collection'; Standard PvP shares it) and the Expedition ('expedition'). Without the server's functions (supabase/proposed/20261225_rank2.sql)
// or an account the rank is this device's; with both, the server works it out (rank_start / rank_report / rank_home) and this shows its answer.
const RANK_KEY = 'bramblewood_rank_v1', RANK_KINDS = ['collection', 'expedition'];
const RANK_PLACES = ['mq', 'm1', 'mtg', 'msf', 'my', 'mdd', 'mfj', 'mbk', 'mn', 'mz']; // a painted map a tier, Acorn to Starwood (UISWARM1-RANKING's six kept)
const rankNum = v=> Number.isFinite(Number(v)) && v != null ? Number(v) : null;
const rankMonth = ()=> new Date().toISOString().slice(0, 7); // UTC, as the server
// The save: {collection: state, expedition: state, last: {kind: out}, open: {kind: {ref, how}}, wait: {kind: {ref, outcome}}, srv: 1 once the server has answered}
function rankParse(raw){
  let o = null; try{ o = JSON.parse(raw || 'null'); }catch(e){} const isO = x=> !!x && typeof x === 'object' && !Array.isArray(x), out = {last: {}, open: {}, wait: {}, srv: isO(o) && o.srv ? 1 : 0};
  if(!isO(o)) return out;
  RANK_KINDS.forEach(k=>{ const st = o[k]; // a cloud copy may carry anything
    if(isO(st) && st.kind === k && /^\d{4}-\d{2}$/.test(st.season || '') && (rankNum(st.pts) != null ? st.pts >= 0 : isO(st.placement) && Array.isArray(st.placement.games) && st.placement.games.length < 5 && st.placement.games.every(isO) && isO(st.placement.prior))) out[k] = st;
    if(isO(o.last) && isO(o.last[k])) out.last[k] = o.last[k]; ['open', 'wait'].forEach(f=>{ if(isO(o[f]) && isO(o[f][k])) out[f][k] = o[f][k]; }); });
  return out;
}
function rankLoad(){ let raw = null; try{ raw = localStorage.getItem(RANK_KEY); }catch(e){} return rankParse(raw); }
function rankSave(s){ try{ localStorage.setItem(RANK_KEY, JSON.stringify(s)); }catch(e){} }
// two devices' copies: per kind the later month, then the one with more games
function rankMerge(a, b){
  const A = rankParse(a), B = rankParse(b), n = st=> !st ? -1 : (st.games | 0) + (st.pts != null ? 9 : st.placement.games.length);
  RANK_KINDS.forEach(k=>{ const x = A[k], y = B[k]; if(y && (!x || y.season > x.season || y.season === x.season && n(y) > n(x))){ A[k] = y; if(B.last[k]) A.last[k] = B.last[k]; } });
  A.srv = A.srv || B.srv; return JSON.stringify(A);
}
PROGRESS_KEYS.push(RANK_KEY); PROGRESS_MERGE_KEYS[RANK_KEY] = rankMerge;
// A new state starts from the old Elo, where there is one: 1050 (Sapling's old floor) to 1950 (Starwood's) over the 1000 points.
const rankFromRating = r=> (r - 1050) / .9, rankToRating = p=> Math.round(1050 + p * .9);
function rankState(kind, s){
  s = s || rankLoad(); const RK = BramblewoodRank; if(s[kind]) return RK.ensureSeason(s[kind], rankMonth());
  const st = RK.newState(kind, rankMonth()); if(kind === 'collection' && myRating !== RANK_MEAN) st.placement.prior = {mu: Math.max(50, Math.min(600, rankFromRating(myRating))), sd: RK.config().placement.returnSd};
  return st;
}
// What a rank reads as, from the module's shown() or the server's {lv, tier, step, soft, top}.
function rankText(sh, place){
  const L = BramblewoodRank.config().ladder;
  if(!sh || sh.placement || sh.lv === 0) return '?';
  if(sh.top) return _t(L.top.name) + (place ? ' #' + place : '');
  return _t(L.names[sh.tier - 1]) + (sh.step ? ' ' + sh.step : '');
}
const rankLv = sh=> !sh || sh.placement ? 0 : sh.lv != null ? sh.lv : sh.top ? 11 : sh.tier;
function rankLabel(kind){ return rankText(BramblewoodRank.shown(rankState(kind))); }
function rankPtsLabel(pts){ return rankText(BramblewoodRank.rankOf(Math.max(0, pts))); }
// the Elo scale the stranger pool is sorted by, at your rank (or your placement's next opponent)
function rankSeek(kind){ const st = rankState(kind); return st.pts != null ? st.pts : BramblewoodRank.placementNext(st).pts; }
function rankPoolRating(){ return rankToRating(rankSeek('collection')); }
function rankAtLeastName(r){ const i = BramblewoodRank.config().ladder.names.findIndex(n=> n.toLowerCase() === String(r || '').toLowerCase()), st = rankState('collection'); return i >= 0 && Math.max(st.best | 0, rankLv(BramblewoodRank.shown(st))) > i; }

// ---- The server, when it is there ----
let rankMissing = false, rankHome = {}, rankHomeAt = {}, rankHomeErr = {};
const rankRef = id=> String(id || '').replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 64);
const rankOnline = ()=> !rankMissing && !!sbClient && isSignedIn();
async function rankCall(fn, args){
  try{ const {data, error} = await sbClient.rpc(fn, args); if(!error) return data || {}; if(rpcMissing(error)) rankMissing = true; return {err: error}; }
  catch(e){ return {err: e}; }
}
async function rankFlush(kind){ // a result the network lost, sent before anything new
  const w = rankLoad().wait[kind]; if(!w || !rankOnline()) return; const d = await rankCall('rank_report', {p_kind: kind, p_ref: w.ref, p_outcome: w.outcome});
  if(!d.err){ const s = rankLoad(); delete s.wait[kind]; rankTake(kind, s, d); rankSave(s); }
}
// the server's answer to a report, into the save; returns what to show
function rankTake(kind, s, d){
  const out = d.state && !d.lapsed && !d.draw && !d.refused && d.status !== 'lapsed' ? rankOut(kind, rankState(kind, s), d.state, d) : {note: d.draw ? 'draw' : d.refused ? 'fast' : 'lapsed'};
  if(d.state) s[kind] = d.state; s.last[kind] = out; delete rankHomeAt[kind]; return out;
}
// A rated fight or run begins (called again for the same one: no harm). how: 'open' on the server, 'local' = this device's rank, 'fail' = the
// server has this rank but did not answer: the fight does not count.
async function rankOpen(kind, id, opponent){
  const ref = rankRef(id), s = rankLoad(), was = s.open[kind]; if(!ref || was && was.ref === ref && was.how === 'open') return;
  const put = (how, st)=>{ const s2 = rankLoad(); s2.open[kind] = {ref, how}; if(how === 'open') s2.srv = 1; if(st) s2[kind] = st; rankSave(s2); }; // st: the server's rank is what this fight starts from (a device rank gives way here)
  put(s.srv && isSignedIn() && !rankMissing ? 'fail' : 'local'); if(!rankOnline()) return;
  await rankFlush(kind);
  const d = await rankCall('rank_start', {p_kind: kind, p_ref: ref, p_opponent: /^[0-9a-f-]{36}$/i.test(opponent || '') ? opponent : null});
  if(!d.err) put('open', d.state); else if(rankMissing) put('local');
}
// A finished one. outcome: 1 / 0 / -1, or the run's wins. Returns what to show now; done(out) follows when the server answers.
function rankFinish(kind, id, outcome, oppPts, done){
  const ref = rankRef(id), s = rankLoad(), st = rankState(kind, s), o = s.open[kind], how = o && o.ref === ref ? o.how : 'local', say = note=>{ const out = {note}; s.last[kind] = out; rankSave(s); return out; };
  delete s.open[kind];
  if(how === 'open'){
    s.wait[kind] = {ref, outcome}; if(!rankOnline()) return say('wait'); // kept until the server has it: a closed page loses nothing
    const out = say('counting');
    rankCall('rank_report', {p_kind: kind, p_ref: ref, p_outcome: outcome}).then(d=>{ const s2 = rankLoad(); let a = {note: 'wait'}; if(d.err) s2.last[kind] = a; else { delete s2.wait[kind]; a = rankTake(kind, s2, d); } rankSave(s2); if(a.a) rankMoment(a); done(a); });
    return out;
  }
  if(how === 'fail') return say('offline'); if(kind === 'collection' && !outcome) return say('draw');
  const me = rankSeek(kind), opp = Math.max(me - 200, Math.min(me + 200, oppPts == null ? me : oppPts));
  const r = BramblewoodRank.applyResult(st, kind === 'expedition' ? {wentOutAt: outcome, opponents: [{pts: opp}]} : {wins: outcome > 0 ? 1 : 0, losses: outcome < 0 ? 1 : 0, opponents: [{pts: opp}]});
  const out = rankOut(kind, st, r.state, r); s[kind] = r.state; s.last[kind] = out; rankSave(s); rankMoment(out); return out;
}
// what a result did, small enough to save: b / a = the rank before and after, d = points, why = [[reason, points]] adding up to d
function rankOut(kind, st0, st1, r){
  const RK = BramblewoodRank, small = sh=>{ const lv = rankLv(sh); return lv ? {lv, tier: sh.tier, step: sh.step || null, soft: !!sh.soft, top: !!sh.top} : {lv: 0, n: sh.count, max: sh.need, final: !!sh.final}; };
  const out = {b: small(RK.shown(st0)), a: small(RK.shown(st1)), best: st0.best | 0}; if(r.delta == null || !out.b.lv || !out.a.lv) return out;
  const n = v=> Math.round(Number(v) || 0), d = n(st1.pts) - n(st0.pts), climb = n(r.drift), bonus = n(r.bonus), guard = n(r.delta - (r.elo + r.drift + r.bonus)), res = d - climb - bonus - guard; // the result takes the rounding
  out.d = d; out.why = [[kind === 'expedition' ? 'run' : r.elo >= 0 ? 'win' : 'loss', res], [climb >= 0 ? 'climb' : 'high', climb], ['bonus', bonus], ['guard', guard]].filter((x, i)=> i === 0 || x[1]);
  return out;
}
const RANK_WHY = {win: 'ui.rank2-win', loss: 'ui.rank2-loss', run: 'ui.rank2-run', climb: 'ui.rank2-climb', high: 'ui.rank2-high', bonus: 'ui.rank2-bonus', guard: 'ui.rank2-guard'};
const RANK_NOTE = {wait: 'ui.rank2-wait', counting: 'ui.rank2-counting', offline: 'ui.rank2-offline', draw: 'ui.rank2-draw', fast: 'ui.rank2-fast', lapsed: 'ui.rank2-lapsed'};
const rankPips = (n, max)=> `<span class="rank2-pips" aria-hidden="true">${Array.from({length: max || 3}, (_, i)=> `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const rankDot = tier=> `<i class="uwr-dot map-theme-${RANK_PLACES[Math.max(0, Math.min(9, (tier || 1) - 1))]}" aria-hidden="true"></i>`;
// One line for a result: the rank, the points up or down, and why. Used by the results, the Ranking page and the Expedition's end.
function rankOutHTML(o){
  if(!o) return ''; if(RANK_NOTE[o.note]) return `<span class="rank2-out" role="status">${escapeHtml(TX(RANK_NOTE[o.note]))}</span>`;
  const a = o.a; if(!a) return '';
  if(!a.lv) return `<span class="rank2-out"><b>${escapeHtml(TX(a.final ? 'ui.rank2-final' : 'ui.rank2-place', {n: a.n | 0, max: a.max | 0}))}</b>${rankPips(a.n, a.max)}</span>`;
  const d = rankNum(o.d), sg = v=> (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
  return `<span class="rank2-out">${rankDot(a.tier)}<b>${escapeHtml(rankText(a))}</b>${d == null ? '' : `<span class="rank2-d ${d >= 0 ? 'raid-rating-up' : 'raid-rating-down'}" aria-label="${escapeAttr(TX('ui.rank2-pts', {n: sg(d)}))}">${d >= 0 ? '▲' : '▼'} <b>${Math.abs(d)}</b></span>`}</span>${
    Array.isArray(o.why) && o.why.length > 1 ? `<span class="rank2-why">${o.why.filter(w=> RANK_WHY[w[0]]).map(w=> `<span>${escapeHtml(TX(RANK_WHY[w[0]]))} ${sg(Number(w[1]) || 0)}</span>`).join('')}</span>` : ''}`;
}
// a climb's moment (DOPA1): a step is the small card, a tier reached for the first time (or placement done) the big one
function rankMoment(o){
  const a = o && o.a, b = o && o.b; if(!a || !a.lv) return; const step = x=> x.lv * 20 + (x.step || 0); if(b.lv && step(a) <= step(b)) return;
  const as = x=> ({tierIndex: Math.max(0, x.lv - 1), sub: x.step || 0, subs: 10, tier: x.lv ? rankText(x).replace(/ \d+$/, '') : '?', label: rankText(x)});
  dopaRankNote(as(b), as(a), a.lv > Math.max(o.best, b.lv));
}

// ---- The Ranking page (the owner's podium and tier ladder, UISWARM1-RANKING) ----
let rankTab = 'group';
async function rankHomeLoad(kind){
  if(!sbClient || rankHomeAt[kind] === 'busy') return; rankHomeAt[kind] = 'busy'; if(isSignedIn()) await rankFlush(kind); const d = await rankCall('rank_home', {p_kind: kind}); rankHomeAt[kind] = Date.now(); rankHomeErr[kind] = !!d.err && !rankMissing;
  if(!d.err){ rankHome[kind] = d; const s = rankLoad(); s.srv = 1; if(d.me && d.me.state && isSignedIn()) s[kind] = d.me.state; rankSave(s); }
  if(currentTab === 'ranking') renderRanking();
}
function rankRowsHTML(rows){
  if(!rows.length) return `<div class="empty-hint">${escapeHtml(TX('ui.rank2-empty'))}</div>`;
  const li = p=>{ const sh = p.shown || {}, t = rankText(sh, sh.top ? p.n : 0); return `<li class="${p.me ? 'is-me' : ''}"><em>${p.n <= 3 ? ['🥇','🥈','🥉'][p.n - 1] : p.n}</em><i class="uwr-dot map-theme-${RANK_PLACES[(sh.tier || 1) - 1]}" role="img" title="${escapeAttr(t)}" aria-label="${escapeAttr(t)}"></i><span translate="no">${escapeHtml(p.name || 'Woodland Warrior')}</span><b>${Number(p.pts) || 0}</b></li>`; };
  return `<ol class="uwr-podium">${rows.slice(0, 3).map(li).join('')}</ol><ol class="uwr-list" start="4">${rows.slice(3).map(li).join('')}</ol>`;
}
function rankBoardHTML(kind, sh){
  const h = rankHome[kind], say = k=> `<div class="empty-hint">${escapeHtml(TX(k))}</div>`;
  if(rankMissing) return say('ui.rank2-soon');
  if(rankHomeErr[kind] || (!h && typeof navigator !== 'undefined' && navigator.onLine === false)) return netErrorHTML(TX('net.leaderboard-failed'), 'leaderboard', ()=>{ rankHomeErr[kind] = false; delete rankHomeAt[kind]; renderRanking(); });
  if(!h) return say('ui.rank2-loading');
  if(rankTab === 'world') return rankRowsHTML(h.world || []);
  if(!isSignedIn()) return say('ui.uiswarm1-rank-guest');
  return h.group ? rankRowsHTML(h.group.rows || []) : say(sh.placement ? 'ui.rank2-g-place' : 'ui.rank2-g-soft');
}
function renderRanking(){
  const kind = 'collection', RK = BramblewoodRank, L = RK.config().ladder, root = document.getElementById('view-ranking'), save = rankLoad(), st = rankState(kind, save), h = rankMissing ? null : rankHome[kind];
  const place = h && h.me && h.me.place, sh = RK.shown(st, {place: h && place <= h.top ? place : 0}), lv = rankLv(sh), tier = lv ? sh.tier : 0, pts = lv && !sh.soft ? Math.floor(st.pts) : null;
  const nextAt = lv && !sh.soft && !sh.top ? tier * 100 : null, next = nextAt == null ? '' : tier < 10 ? L.names[tier] : L.top.name, now = new Date();
  const days = Math.ceil((Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1) - now) / 864e5), last = save.last[kind];
  const you = !lv ? `<h2>?</h2><b>${escapeHtml(TX(sh.final ? 'ui.rank2-final' : 'ui.rank2-place', {n: sh.count, max: sh.need}))}</b>${rankPips(sh.count, sh.need)}<span>${escapeHtml(TX('ui.rank2-place-d', {n: sh.need}))}</span>`
    : `<h2>${escapeHtml(rankText(sh, sh.place))}</h2>${pts == null ? '' : `<b>${escapeHtml(TX('ui.rank2-pts', {n: pts}))}</b>`}${next ? `<span class="uwr-bar" aria-hidden="true"><i style="width:${Math.max(4, Math.min(100, pts - (tier - 1) * 100))}%"></i></span><span>${escapeHtml(TX('ui.uiswarm1-rank-next', {n: Math.max(1, Math.ceil(nextAt - st.pts)), tier: _t(next)}))}</span>` : sh.top ? `<span>${escapeHtml(TX('ui.uiswarm1-rank-top'))}</span>` : ''}`;
  root.innerHTML = `<div class="uwr">
    <div class="uwr-side">
      <section class="uwr-you map-theme-${RANK_PLACES[lv ? tier - 1 : 0]}">${you}
        ${last ? `<div class="rank2-last">${rankOutHTML(last.a && !last.a.lv ? null : last)}</div>` : ''}
        <button type="button" class="btn primary" id="uwrPlay">⚔️ ${escapeHtml(TX('ui.uiswarm1-rank-play'))}</button>
        <small><span>⏳ ${escapeHtml(TX('ui.ex5-days', {n: days, s: days === 1 ? '' : 's'}))}</span> <span>${escapeHtml(TX('ui.rank2-no-reward'))}</span></small>
      </section>
      <div class="uwr-me"><p><em>${place ? '#' + place : '–'}</em><span>${escapeHtml(TX('ui.uiswarm1-rank-you'))}</span><b>${pts == null ? '' : pts}</b></p>${isSignedIn() ? '' : `<p class="uwr-guest">${escapeHtml(TX('ui.uiswarm1-rank-guest'))} <button type="button" class="btn small" id="uwrSignIn">${escapeHtml(TX('ui.uiswarm1-rank-signin'))}</button></p>`}</div>
      <ol class="uwr-ladder" aria-label="${escapeAttr(TX('ui.uiswarm1-rank-ladder'))}">${L.names.concat(L.top.name).map((t, k)=>{ const me = lv === k + 1; return `<li class="map-theme-${RANK_PLACES[Math.min(9, k)]}${me ? ' is-me' : k + 1 < lv ? ' is-past' : ''}"${me ? ' aria-current="true"' : ''}><b>${escapeHtml(_t(t))}</b><small>${k * 100}+</small></li>`; }).reverse().join('')}</ol>
    </div>
    <section class="uwr-board">
      <div class="rank2-tabs" role="group" aria-label="${escapeAttr(_t('Ranking'))}">${[['group', '👥', 'ui.rank2-group'], ['world', '🌍', 'ui.rank2-world']].map(([k, i, t])=> `<button type="button" class="btn${rankTab === k ? ' primary' : ''}" data-rank2-tab="${k}" aria-pressed="${rankTab === k}">${i} ${escapeHtml(TX(t))}</button>`).join('')}</div>
      <div id="leaderboardBody">${rankBoardHTML(kind, sh)}</div>
    </section>
  </div>`;
  document.getElementById('uwrPlay').onclick = ()=>{ pl2ArenaPane = 'modes'; playSubTab = 'arena'; switchTab('play'); };
  root.querySelectorAll('[data-rank2-tab]').forEach(b=> b.onclick = ()=>{ rankTab = b.dataset.rank2Tab; renderRanking(); const f = root.querySelector(`[data-rank2-tab="${rankTab}"]`); if(f) f.focus({preventScroll: true}); });
  const si = document.getElementById('uwrSignIn'); if(si) si.onclick = async ()=>{ try{ await cloudSignInWithGoogle(); }catch(err){ showToast(authErrorText(err), 'warn'); } };
  if(!rankMissing && !rankHomeErr[kind] && (!rankHomeAt[kind] || rankHomeAt[kind] !== 'busy' && Date.now() - rankHomeAt[kind] > 30000)){ if(sbClient) rankHomeLoad(kind); else setTimeout(()=>{ if(currentTab === 'ranking' && !rankHome[kind]) renderRanking(); }, 1500); }
}
// The Expedition's own profile: its rank under the player card (expProfileHTML), and a run's change on its end screen (run.rank, expV4EndHTML)
function rankExpHTML(){
  const st = rankState('expedition'), sh = BramblewoodRank.shown(st), lv = rankLv(sh);
  return `<div class="rank2-ex" aria-label="${escapeAttr(TX('ui.rank2-ex'))}">${lv ? rankDot(sh.tier) : ''}<span><b>${escapeHtml(lv ? rankText(sh) : TX(sh.final ? 'ui.rank2-final-ex' : 'ui.rank2-place', {n: sh.count, max: sh.need}))}</b><small>${escapeHtml(lv ? (sh.soft ? TX('ui.rank2-ex') : TX('ui.rank2-ex') + ' · ' + TX('ui.rank2-pts', {n: Math.floor(st.pts)})) : TX('ui.rank2-place-d-ex', {n: sh.need}))}</small></span>${lv ? '' : rankPips(sh.count, sh.need)}</div>`;
}
// a counted run (expeditionCount): its wins, once. A run left before its first fight moves nothing.
function rankRunDone(run){
  if(!run || !(run.fights > 0) || run.rank) return; const id = run.id;
  run.rank = rankFinish('expedition', id, Math.max(0, Math.min(10, run.wins | 0)), null, out=>{ expeditionUpdate(s=>{ if(!s.run || s.run.id !== id) return false; s.run.rank = out; return true; }); try{ expeditionOnSaveChanged(); }catch(e){} });
}
// a run whose answer came after its page was closed: the save's last result stands in
function rankRunOut(run){ const o = run && run.rank; return o && (o.note === 'counting' || o.note === 'wait') ? rankLoad().last.expedition || o : o; }
if(typeof window !== 'undefined') setTimeout(()=> RANK_KINDS.forEach(k=> rankFlush(k)), 20000); // a result a closed page left behind
// RANK2:END
