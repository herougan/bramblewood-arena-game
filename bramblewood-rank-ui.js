// RANK2:BEGIN (2026-12-25, package RANK2, release gate G6; docs/design/rank2-2026-12-25.md; tests/rank2-2026-12-25.js evaluates this block)
// The ranks on screen: bramblewood-rank.js works them out, this keeps them and draws them. One ladder, a rank each for the Arena's stranger
// fights ('collection'; Standard PvP shares it) and the Expedition ('expedition'). Without the server's functions (supabase/proposed/20261225_rank2.sql)
// or an account the rank is this device's; with both, the server works it out (rank_start / rank_report / rank_home) and this shows its answer.
const RANK_KEY = 'bramblewood_rank_v1', RANK_KINDS = ['collection', 'expedition'];
const RANK_OPP_TOP = 950, RANK_PEER_TOP = 1200; // a stranger without / with a rank counts as this strong at most (limits.oppTop, peerTop in the SQL)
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
// two devices' copies: a copy the server has answered (srv) wins whole, whatever the other has played; else per kind the later month, then the one with more games
function rankMerge(a, b){
  const A = rankParse(a), B = rankParse(b), n = st=> !st ? -1 : (st.games | 0) + (st.pts != null ? 9 : st.placement.games.length);
  if(A.srv !== B.srv) return JSON.stringify(A.srv ? A : B); // 2026-12-25 (RANK2 review): an old device's 9 games once beat the server's rank
  RANK_KINDS.forEach(k=>{ const x = A[k], y = B[k]; if(y && (!x || y.season > x.season || y.season === x.season && n(y) > n(x))){ A[k] = y; if(B.last[k]) A.last[k] = B.last[k]; } });
  return JSON.stringify(A);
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
let rankMissing = false, rankHome = {}, rankHomeAt = {}, rankHomeErr = {}, rankWaitT = null, rankWaited = false;
const rankRef = id=> String(id || '').replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 64);
const rankOnline = ()=> !rankMissing && !!sbClient && isSignedIn();
async function rankCall(fn, args){
  try{ const {data, error} = await Promise.race([sbClient.rpc(fn, args), new Promise(r=> setTimeout(r, 15000, {error: {message: 'timeout'}}))]); if(!error) return data || {}; if(rpcMissing(error)) rankMissing = true; return {err: error}; }
  catch(e){ return {err: e}; }
}
async function rankFlush(kind){ // a result the network lost, sent before anything new
  if(!rankOnline()) return; const s0 = rankLoad(), o = s0.open[kind];
  if(!s0.wait[kind] && o && o.out != null && !rankStarts[o.ref]){ s0.wait[kind] = {ref: o.ref, outcome: o.out}; delete s0.open[kind]; rankSave(s0); } // finished while its start was on the way, then the page closed
  const w = s0.wait[kind]; if(!w) return; const d = await rankCall('rank_report', {p_kind: kind, p_ref: w.ref, p_outcome: w.outcome}); if(d.err) return;
  const s = rankLoad(); if(rankWaitDone(kind, s, w.ref)){ rankTake(kind, s, d); rankSave(s); }
}
// clears the waiting result only if it is this one (another send may have cleared it, or a newer one may wait)
const rankWaitDone = (kind, s, ref)=> !!s.wait[kind] && s.wait[kind].ref === ref && delete s.wait[kind];
// the server's answer to a report, into the save; returns what to show
function rankTake(kind, s, d){
  const note = d.status === 'unknown' ? 'offline' : d.draw ? 'draw' : d.refused === 'fast' ? 'fast' : d.refused || d.status === 'lapsed' ? 'lapsed' : null; // lapsed: finished too late, closed without points
  const out = note || !d.state ? {note: note || 'lapsed'} : rankOut(kind, rankState(kind, s), d.state, d);
  if(d.state) s[kind] = d.state; delete rankHomeAt[kind]; return rankLast(kind, s, out);
}
const rankLast = (kind, s, out)=>{ out.m = rankMonth(); s.last[kind] = out; return out; };
// A rated fight or run begins (called again for the same one: no harm; wins: a run already under way). how: 'open' on the server, 'local' = this
// device's rank, 'ask' = no answer came, so the server may or may not have opened it (the report asks), 'fail' = never sent: it does not count.
// One line a kind (rankQ): a start waits for that kind's start and report before it, so the server never sees a new fight while the last is open.
const rankStarts = {}, rankQ = {}, rankEnded = new Set(); // rankStarts: ref -> the start on its way, a fight that ends first waits for it; rankEnded: over before its start was sent, so it is not sent
function rankOpen(kind, id, opponent, wins){
  const ref = rankRef(id), was = rankLoad().open[kind]; if(!ref || was && was.ref === ref && was.how === 'open') return Promise.resolve();
  return rankStarts[ref] || (rankStarts[ref] = rankLine(kind, ()=> rankOpenNow(kind, ref, opponent, wins).catch(()=>{}).then(()=>{ delete rankStarts[ref]; rankEnded.delete(ref); })));
}
const rankLine = (kind, job)=> rankQ[kind] = (rankQ[kind] || Promise.resolve()).then(job, job);
async function rankOpenNow(kind, ref, opponent, wins){
  if(rankEnded.has(ref)) return;
  const put = (how, d)=>{ const s = rankLoad(), o = s.open[kind]; if(o && o.ref === ref) o.how = how; if(d){ s.srv = 1; if(d.state) s[kind] = d.state; if(d.gone) rankGone(kind, s, d.gone); } rankSave(s); }; // d.state: the server's rank is what this fight starts from (a device rank gives way here)
  await rankFlush(kind); // first: a finished one may still sit in open
  { const s = rankLoad(); s.open[kind] = {ref, how: isSignedIn() && !rankMissing ? 'ask' : 'local'}; rankSave(s); }
  if(!rankOnline()) return; if(rankLoad().wait[kind] || rankEnded.has(ref) || wins >= 10) return put(rankLoad().srv ? 'fail' : 'local'); // the one before is still unsent: starting now would turn it into a loss
  const d = await rankCall('rank_start', {p_kind: kind, p_ref: ref, p_opponent: /^[0-9a-f-]{36}$/i.test(opponent || '') ? opponent : null, p_wins: Math.max(0, wins | 0)});
  if(!d.err) put('open', d); else if(rankMissing) put('local');
}
// The fight before this one was left unfinished: say what the server did with it (3 a month are free, then each is a loss)
function rankGone(kind, s, g){
  const out = g.free ? {note: 'gone-free', n: g.n | 0, max: g.max | 0} : g.delta == null ? {note: 'gone-place'} : {note: 'gone', d: Math.round(g.delta)}; rankLast(kind, s, out);
  try{ showToast(rankNoteText(out), g.free ? 'ok' : 'warn'); }catch(e){}
}
// A finished one. outcome: 1 / 0 / -1, or the run's wins. Returns what to show now; done(out) follows when the server answers.
function rankFinish(kind, id, outcome, oppPts, done){
  const ref = rankRef(id), s = rankLoad(), o = s.open[kind], how = o && o.ref === ref ? o.how : s.srv ? 'fail' : 'local', keep = out=>{ rankLast(kind, s, out); rankSave(s); return out; };
  if(rankStarts[ref]){ // ended before the server answered its start: wait for that answer
    rankEnded.add(ref); if(o && o.ref === ref) o.out = outcome; const now = keep({note: 'counting'}), st = rankStarts[ref];
    rankLine(kind, ()=> st.then(()=> new Promise(res=>{ const end = a=>{ try{ if(done) done(a); }catch(e){} res(); }, a = rankFinish(kind, id, outcome, oppPts, end); if(a.note !== 'counting') end(a); }))); return now; }
  if(o && o.ref === ref) delete s.open[kind];
  const local = s=>{ // this device's own rank
    if(kind === 'collection' && !outcome){ rankLast(kind, s, {note: 'draw'}); rankSave(s); return s.last[kind]; }
    const st = rankState(kind, s), me = st.pts != null ? st.pts : BramblewoodRank.placementNext(st).pts, opp = Math.min(me + 200, oppPts == null ? Math.min(me, RANK_OPP_TOP) : Math.min(oppPts, RANK_PEER_TOP));
    const r = BramblewoodRank.applyResult(st, kind === 'expedition' ? {wentOutAt: outcome, opponents: [{pts: opp}]} : {wins: outcome > 0 ? 1 : 0, losses: outcome < 0 ? 1 : 0, opponents: [{pts: opp}]});
    const out = rankOut(kind, st, r.state, r); s[kind] = r.state; rankLast(kind, s, out); rankSave(s); rankMoment(out); return out; };
  if(how === 'local' || rankMissing) return local(s);
  if(how === 'fail' || s.wait[kind] && s.wait[kind].ref !== ref) return keep({note: 'offline'}); // an unsent result keeps its place
  if(!rankOnline() && !s.srv) return local(s);
  s.wait[kind] = {ref, outcome}; if(!rankOnline()) return keep({note: 'wait'}); const now = keep({note: 'counting'}); // kept until the server has it: a closed page loses nothing
  const sent = rankCall('rank_report', {p_kind: kind, p_ref: ref, p_outcome: outcome}).then(d=>{ const s2 = rankLoad(); let a;
    if(d.err && s2.srv && !rankMissing){ a = s2.wait[kind] && s2.wait[kind].ref === ref ? rankLast(kind, s2, {note: 'wait'}) : s2.last[kind]; rankSave(s2); return done(a); }
    if(!rankWaitDone(kind, s2, ref)) return done(s2.last[kind]); // sent by the flush meanwhile
    if(rankMissing || d.err || d.status === 'unknown' && !s2.srv) return done(local(s2)); // no server after all
    a = rankTake(kind, s2, d); rankSave(s2); if(a.a) rankMoment(a); done(a); }).catch(()=>{});
  rankQ[kind] = (rankQ[kind] || Promise.resolve()).then(()=> sent); // the next start waits for this report
  return now;
}
// what a result did, small enough to save: b / a = the rank before and after, d = points, why = [[reason, points]] adding up to d
function rankOut(kind, st0, st1, r){
  const RK = BramblewoodRank, small = sh=>{ const lv = rankLv(sh); return lv ? {lv, tier: sh.tier, step: sh.step || null, soft: !!sh.soft, top: !!sh.top} : {lv: 0, n: sh.count, max: sh.need, final: !!sh.final}; };
  const out = {b: small(RK.shown(st0)), a: small(RK.shown(st1)), best: st0.best | 0}; if(r.delta == null || !out.b.lv || !out.a.lv) return out;
  const n = v=> Math.round(Number(v) || 0), d = n(st1.pts) - n(st0.pts), climb = n(r.drift), bonus = n(r.bonus), guard = n(r.delta - (r.elo + r.drift + r.bonus)), res = d - climb - bonus - guard; // the result takes the rounding
  out.d = d; out.why = [[kind === 'expedition' ? 'run' : r.elo >= 0 ? 'win' : 'loss', res], [climb >= 0 ? 'climb' : 'high', climb], ['bonus', bonus], [guard < 0 ? 'cap' : 'guard', guard]].filter((x, i)=> i === 0 || x[1]);
  return out;
}
const RANK_WHY = {win: 'ui.rank2-win', loss: 'ui.rank2-loss', run: 'ui.rank2-run', climb: 'ui.rank2-climb', high: 'ui.rank2-high', bonus: 'ui.rank2-bonus', guard: 'ui.rank2-guard', cap: 'ui.rank2-cap'};
const RANK_NOTE = {wait: 'ui.rank2-wait', counting: 'ui.rank2-counting', offline: 'ui.rank2-offline', draw: 'ui.rank2-draw', fast: 'ui.rank2-fast', lapsed: 'ui.rank2-lapsed',
  'gone-free': 'ui.rank2-gone-free', 'gone-place': 'ui.rank2-gone-place', gone: 'ui.rank2-gone'};
const rankSg = v=> (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), rankNoteText = o=> TX(RANK_NOTE[o.note], {n: o.note === 'gone' ? rankSg(o.d | 0) : o.n | 0, max: o.max | 0});
const rankPips = (n, max)=> `<span class="rank2-pips" aria-hidden="true">${Array.from({length: max || 3}, (_, i)=> `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
// the tier's emblem: a hex (EXART1-4), its icon and colours from the rank-up moment's own table (FX.V.rankTiers), so both always match
function rankHex(lv, title){ const t = (((typeof window !== 'undefined' && window.FX || {}).V || {}).rankTiers || [])[Math.max(0, (lv || 1) - 1)] || {icon: '', c: '#d8b07a', d: '#6a4420'};
  return `<i class="rank2-hex" style="--c:${t.c};--d:${t.d}" ${title ? `role="img" title="${escapeAttr(title)}" aria-label="${escapeAttr(title)}"` : 'aria-hidden="true"'}><span>${t.icon}</span></i>`; }
// One line for a result: the rank, the points up or down, and why. Used by the results, the Ranking page and the Expedition's end.
function rankOutHTML(o){
  if(!o) return ''; if(RANK_NOTE[o.note]) return `<span class="rank2-out" role="status">${escapeHtml(rankNoteText(o))}</span>`;
  const a = o.a; if(!a) return '';
  if(!a.lv) return `<span class="rank2-out"><b>${escapeHtml(TX(a.final ? 'ui.rank2-final' : 'ui.rank2-place', {n: a.n | 0, max: a.max | 0}))}</b>${rankPips(a.n, a.max)}</span>`;
  const d = rankNum(o.d), sg = rankSg;
  return `<span class="rank2-out">${rankHex(a.lv)}<b>${escapeHtml(rankText(a))}</b>${d == null ? '' : `<span class="rank2-d ${d >= 0 ? 'raid-rating-up' : 'raid-rating-down'}" aria-label="${escapeAttr(TX('ui.rank2-pts', {n: sg(d)}))}">${d >= 0 ? '▲' : '▼'} <b>${Math.abs(d)}</b></span>`}</span>${
    Array.isArray(o.why) && o.why.length > 1 ? `<span class="rank2-why">${o.why.filter(w=> RANK_WHY[w[0]]).map(w=> `<span>${escapeHtml(_t(TX(RANK_WHY[w[0]]))) /* _t: a word with a number beside it is not a line the page translator knows */} ${sg(Number(w[1]) || 0)}</span>`).join('')}</span>` : ''}`;
}
// a climb's moment (DOPA1): a step is the small card, a tier reached for the first time (or placement done) the big one
function rankMoment(o){
  const a = o && o.a, b = o && o.b; if(!a || !a.lv) return; const step = x=> x.lv * 20 + (x.step || 0); if(b.lv && step(a) <= step(b)) return;
  const as = x=> ({tierIndex: Math.max(0, x.lv - 1), sub: x.step || 0, subs: 10, tier: x.lv ? rankText(x).replace(/ \d+$/, '') : '?', label: rankText(x)});
  dopaRankNote(as(b), as(a), a.lv > Math.max(o.best, b.lv));
}

// ---- The Ranking page (the owner's podium and tier ladder, UISWARM1-RANKING) ----
let rankTab = 'group';
async function rankHomeLoad(kind){ // a real account only: guests have no board (rank_home refuses them)
  if(!rankOnline() || rankHomeAt[kind] === 'busy') return; rankHomeAt[kind] = 'busy'; await rankFlush(kind); const d = await rankCall('rank_home', {p_kind: kind}); rankHomeAt[kind] = Date.now(); rankHomeErr[kind] = !!d.err && !rankMissing;
  if(!d.err){ rankHome[kind] = d; const s = rankLoad(); s.srv = 1; if(d.me && d.me.state) s[kind] = d.me.state; rankSave(s); }
  if(currentTab === 'ranking') renderRanking();
}
function rankRowsHTML(rows){
  if(!rows.length) return `<div class="empty-hint">${escapeHtml(TX('ui.rank2-empty'))}</div>`;
  const li = p=>{ const sh = p.shown || {}, t = rankText(sh, sh.top ? p.n : 0); return `<li class="${p.me ? 'is-me' : ''}"><em>${p.n <= 3 ? ['🥇','🥈','🥉'][p.n - 1] : p.n}</em>${rankHex(sh.lv, t)}<span translate="no">${escapeHtml(p.name || 'Woodland Warrior')}</span><b>${Number(p.pts) || 0}</b></li>`; };
  return `<ol class="uwr-podium">${rows.slice(0, 3).map(li).join('')}</ol><ol class="uwr-list" start="4">${rows.slice(3).map(li).join('')}</ol>`;
}
function rankBoardHTML(kind, sh){
  const h = rankHome[kind], say = k=> `<div class="empty-hint">${escapeHtml(TX(k))}</div>`;
  if(rankHomeErr[kind] || (!h && typeof navigator !== 'undefined' && navigator.onLine === false)) return netErrorHTML(TX('net.leaderboard-failed'), 'leaderboard', ()=>{ rankHomeErr[kind] = false; rankWaited = false; delete rankHomeAt[kind]; renderRanking(); });
  if(!h) return say('ui.rank2-loading');
  if(rankTab === 'world') return rankRowsHTML(h.world || []);
  return h.group ? rankRowsHTML(h.group.rows || []) : say(sh.placement ? 'ui.rank2-g-place' : 'ui.rank2-g-soft');
}
function renderRanking(){
  const kind = 'collection', RK = BramblewoodRank, L = RK.config().ladder, names = L.names.concat(L.top.name), root = document.getElementById('view-ranking'), save = rankLoad(), st = rankState(kind, save);
  const guest = !isSignedIn(), known = save.srv || rankHome[kind] || rankHomeErr[kind], board = !guest && !rankMissing && !!known, h = board ? rankHome[kind] : null; // no board (or the server has never answered here): the ladder takes its side
  const place = h && h.me && h.me.place, sh = RK.shown(st, {place: h && place <= h.top ? place : 0}), lv = rankLv(sh), tier = lv ? sh.tier : 0, pts = lv && !sh.soft ? Math.floor(st.pts) : null;
  const mine = rankTab === 'group' ? ((h && h.group && h.group.rows || []).find(r=> r.me) || {}).n : place; // "#4 You" is the open tab's own place
  const nextAt = lv && !sh.soft && !sh.top ? tier * 100 : null, next = nextAt == null ? '' : names[tier], now = new Date();
  const days = Math.ceil((Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1) - now) / 864e5), last = save.last[kind], lp = st.lastPeak, m = rankMonth();
  // the first look at a new month: where last month closed and where this one starts (until this month's first result)
  const fresh = lp && lp.end > 0 && !(last && last.m === m), turned = fresh ? TX(lv ? 'ui.rank2-month' : 'ui.rank2-month-place', {a: _t(names[lp.end - 1]), b: lv ? _t(names[lv - 1]) : ''}) : '';
  const you = !lv ? `<h2>?</h2><b>${escapeHtml(TX(sh.final ? 'ui.rank2-final' : 'ui.rank2-place', {n: sh.count, max: sh.need}))}</b>${rankPips(sh.count, sh.need)}<span>${escapeHtml(TX('ui.rank2-place-d', {n: sh.need}))}</span>`
    : `<h2>${rankHex(lv)}${escapeHtml(rankText(sh, sh.place))}</h2>${pts == null ? '' : `<b>${escapeHtml(TX('ui.rank2-pts', {n: pts}))}</b>`}${next ? `<span class="uwr-bar" aria-hidden="true"><i style="width:${Math.max(4, Math.min(100, pts - (tier - 1) * 100))}%"></i></span><span>${escapeHtml(TX('ui.uiswarm1-rank-next', {n: Math.max(1, Math.ceil(nextAt - st.pts)), tier: _t(next)}))}</span>` : sh.top ? `<span>${escapeHtml(TX('ui.uiswarm1-rank-top'))}</span>` : ''}`;
  const ladder = `<ol class="uwr-ladder" aria-label="${escapeAttr(TX('ui.uiswarm1-rank-ladder'))}">${names.map((t, k)=>{ const me = lv === k + 1; return `<li class="map-theme-${RANK_PLACES[Math.min(9, k)]}${me ? ' is-me' : k + 1 < lv ? ' is-past' : ''}"${me ? ' aria-current="true"' : ''}>${rankHex(k + 1)}<b>${escapeHtml(_t(t))}</b><small>${k * 100}+</small></li>`; }).reverse().join('')}</ol><p class="rank2-foot">${escapeHtml(TX('ui.rank2-no-reward'))}</p>`;
  root.innerHTML = `<div class="uwr${board ? '' : ' no-board'}">
    <div class="uwr-side">
      <section class="uwr-you map-theme-${RANK_PLACES[lv ? tier - 1 : 0]}">${you}
        ${turned ? `<div class="rank2-last"><span class="rank2-out" role="status">${escapeHtml(turned)}</span></div>` : last ? `<div class="rank2-last">${rankOutHTML(last.a && !last.a.lv ? null : last)}</div>` : ''}
        <button type="button" class="btn primary" id="uwrPlay">⚔️ ${escapeHtml(TX('ui.uiswarm1-rank-play'))}</button>
        <small><span>⏳ ${escapeHtml(TX('ui.ex5-days', {n: days, s: days === 1 ? '' : 's'}))}</span></small>
      </section>
      <div class="uwr-me">${board ? `<p><em>${mine ? '#' + mine : '–'}</em><span>${escapeHtml(TX('ui.uiswarm1-rank-you'))}</span><b>${pts == null ? '' : pts}</b></p>` : guest ? `<div class="uwr-guest">${escapeHtml(TX('ui.uiswarm1-rank-guest'))} <button type="button" class="btn small" id="uwrSignIn">${escapeHtml(TX('ui.uiswarm1-rank-signin'))}</button></div>` : rankMissing ? `<div class="uwr-guest">${escapeHtml(TX('ui.rank2-soon'))}</div>` : ''}</div>
      ${board ? ladder : ''}
    </div>
    <section class="uwr-board">${board ? `
      <div class="rank2-tabs" role="group" aria-label="${escapeAttr(_t('Ranking'))}">${[['group', '👥', 'ui.rank2-group'], ['world', '🌍', 'ui.rank2-world']].map(([k, i, t])=> `<button type="button" class="btn${rankTab === k ? ' primary' : ''}" data-rank2-tab="${k}" aria-pressed="${rankTab === k}">${i} ${escapeHtml(TX(t))}</button>`).join('')}</div>
      <div id="leaderboardBody">${rankBoardHTML(kind, sh)}</div>` : ladder}
    </section>
  </div>`;
  document.getElementById('uwrPlay').onclick = ()=>{ pl2ArenaPane = 'modes'; playSubTab = 'arena'; switchTab('play'); };
  root.querySelectorAll('[data-rank2-tab]').forEach(b=> b.onclick = ()=>{ rankTab = b.dataset.rank2Tab; renderRanking(); const f = root.querySelector(`[data-rank2-tab="${rankTab}"]`); if(f) f.focus({preventScroll: true}); });
  const si = document.getElementById('uwrSignIn'); if(si) si.onclick = async ()=>{ try{ await cloudSignInWithGoogle(); }catch(err){ showToast(authErrorText(err), 'warn'); } };
  const ask = !guest && !rankMissing;
  if(!cloudReady || ask && !sbClient) rankWaitOnce(kind); // still signing in: look once more, then say it could not load
  else if(ask && !rankHomeErr[kind] && (!rankHomeAt[kind] || rankHomeAt[kind] !== 'busy' && Date.now() - rankHomeAt[kind] > 30000)) rankHomeLoad(kind);
}
function rankWaitOnce(kind){
  if(rankWaitT || rankWaited) return;
  rankWaitT = setTimeout(()=>{ rankWaitT = null; rankWaited = true; if(!sbClient && isSignedIn()) rankHomeErr[kind] = true; if(currentTab === 'ranking') renderRanking(); }, 2500);
}
// The Expedition's own profile: its rank under the player card (expProfileHTML), and a run's change on its end screen (run.rank, expV4EndHTML)
function rankExpHTML(){
  const st = rankState('expedition'), sh = BramblewoodRank.shown(st), lv = rankLv(sh);
  return `<div class="rank2-ex" aria-label="${escapeAttr(TX('ui.rank2-ex'))}">${lv ? rankHex(lv) : ''}<span><b>${escapeHtml(lv ? rankText(sh) : TX(sh.final ? 'ui.rank2-final-ex' : 'ui.rank2-place', {n: sh.count, max: sh.need}))}</b><small>${escapeHtml(lv ? (sh.soft ? TX('ui.rank2-ex') : TX('ui.rank2-ex') + ' · ' + TX('ui.rank2-pts', {n: Math.floor(st.pts)})) : TX('ui.rank2-place-d-ex', {n: sh.need}))}</small></span>${lv ? '' : rankPips(sh.count, sh.need)}</div>`;
}
// a counted run (expeditionCount): its wins, once. A run left before its first fight moves nothing.
function rankRunDone(run){
  if(!run || !(run.fights > 0) || run.rank) return; const id = run.id;
  try{ run.rank = rankFinish('expedition', id, Math.max(0, Math.min(10, run.wins | 0)), null, out=>{ expeditionUpdate(s=>{ if(!s.run || s.run.id !== id) return false; s.run.rank = out; return true; }); try{ expeditionOnSaveChanged(); }catch(e){} }); }catch(e){ console.warn('rank', e); } // the run's rewards are saved after this: a rank error never stops them
}
// a run whose answer came after its page was closed: the save's last result stands in
function rankRunOut(run){ const o = run && run.rank; return o && (o.note === 'counting' || o.note === 'wait') ? rankLoad().last.expedition || o : o; }
if(typeof window !== 'undefined') setTimeout(()=> RANK_KINDS.forEach(k=> rankFlush(k)), 20000); // a result a closed page left behind
// RANK2:END
