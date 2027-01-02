// 2027-01-02 (VFXHUB1): the VFX hub's page. DATA.rows = [n, id, name, status, kind, date, words, source, variants [[key,label]], tile [sheet,row,moves] | 0]
// DATA.films = [n, file, title, words, kind, date, effect ids, animated, [w,h]]. Only tiles and films in view play. Notes are text to copy.
(function(){
'use strict';
const $ = id=> document.getElementById(id), esc = s=> String(s == null ? '' : s).replace(/[&<>"]/g, c=> ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[c]);
const rows = DATA.rows.map(r=> ({n:r[0], id:r[1], name:r[2], status:r[3], kind:r[4], date:r[5], words:r[6], src:r[7], v:r[8], t:r[9]}));
const films = DATA.films.map(f=> ({n:f[0], file:f[1], name:f[2], words:f[3], kind:f[4], date:f[5], ids:f[6], anim:f[7], wh:f[8], film:true}));
const STATUS = {existing:'In the game', proposed:'Proposed', previous:'Retired'}, PAGE = 60;
const fresh = e=> e.date !== 'unknown' && e.date >= DATA.week;
const filmsOf = id=> films.filter(f=> f.ids.includes(id));
const blank = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let motion = !reduce, shown = PAGE, list = rows, cur = null, curList = rows;

// ---------- only what is in view moves ----------
const seen = new IntersectionObserver(es=> es.forEach(x=>{ x.target._in = x.isIntersecting; live(x.target); }));
function live(el){
  const on = !!el._in, e = el._e, img = el.querySelector('img');
  el.classList.toggle('on', on && motion);
  if(e && e.t){ const th = el.querySelector('.th'); if(on && !th.style.backgroundImage) th.style.backgroundImage = `url(t/${e.t[0]}.webp)`; }
  if(img){ const want = on && (motion || !img.dataset.anim) ? img.dataset.src : blank; if(img.getAttribute('src') !== want) img.src = want; }
}

// ---------- tiles ----------
function tile(e){
  const b = document.createElement('button'); b.type = 'button'; b.className = 'tile'; b.dataset.n = e.n; b._e = e;
  const f = e.t ? null : filmsOf(e.id)[0];
  const th = e.t ? `<span class="th${e.t[2] ? ' move' : ''}" style="background-position:0% ${(e.t[1] / (DATA.per - 1) * 100).toFixed(3)}%"></span>`
    : f ? `<span class="th"><img alt="" src="${blank}" data-src="${f.file}"${f.anim ? ' data-anim="1"' : ''}></span>`
    : `<span class="th">${e.v.length ? 'Tap to play' : 'No picture yet'}</span>`;
  b.innerHTML = `${th}<b><span class="num">${e.n}</span>${esc(e.name)}</b><small>${esc(e.kind)}${e.status === 'existing' ? '' : ' · ' + STATUS[e.status]}</small>`;
  seen.observe(b); return b;
}
function match(e){
  const q = $('q').value.trim().toLowerCase(), k = $('kind').value, s = $('status').value, w = $('when').value;
  if(k && e.kind !== k) return false;
  if(s && e.status !== s) return false;
  if(w === 'week' && !fresh(e)) return false;
  if(w && w !== 'week' && !e.date.startsWith(w)) return false;
  if(!q) return true;
  return /^\d+$/.test(q) ? String(e.n) === q : q.split(/\s+/).every(p=> (e.name + ' ' + e.id + ' ' + e.words + ' ' + e.kind).toLowerCase().includes(p));
}
function draw(more){
  list = rows.filter(match); shown = more ? shown + PAGE : PAGE;
  seen.disconnect();
  const part = list.slice(0, shown), box = $('list'); box.textContent = '';
  const groups = [['New this week', part.filter(fresh)], ['Earlier', part.filter(e=> !fresh(e))]];
  groups.forEach(([title, g])=>{ if(!g.length) return;
    const h = document.createElement('h2'); h.className = 'sec'; h.textContent = title;
    const d = document.createElement('div'); d.className = 'grid'; g.forEach(e=> d.appendChild(tile(e))); box.append(h, d); });
  if(!list.length) box.innerHTML = '<p class="count">Nothing matches.</p>';
  $('count').textContent = `${list.length} of ${rows.length} effects`;
  $('more').hidden = list.length <= shown;
  document.querySelectorAll('#v-films .film').forEach(el=>{ const f = films.find(x=> x.n === +el.dataset.n); el.hidden = !match({...f, id:f.file, status:'existing'}); seen.observe(el); });
}

// ---------- films ----------
$('films').innerHTML = films.map(f=> `<figure class="film" data-n="${f.n}"><button type="button" class="pic" data-n="${f.n}" aria-label="Open ${esc(f.name)}"><img alt="${esc(f.name)}" width="${f.wh[0]}" height="${f.wh[1]}" src="${blank}" data-src="${f.file}"${f.anim ? ' data-anim="1"' : ''}></button><figcaption><b><span class="num">${f.n}</span>${esc(f.name)}</b><p>${esc(f.words)}</p></figcaption></figure>`).join('');

// ---------- filters ----------
function options(id, all, vals){ $(id).innerHTML = `<option value="">${all}</option>` + vals.map(([v, t])=> `<option value="${esc(v)}">${esc(t)}</option>`).join(''); }
options('kind', 'Any kind', [...new Set(rows.map(e=> e.kind))].sort().map(k=> [k, k]));
options('status', 'Any status', Object.entries(STATUS));
options('when', 'Any date', [['week', 'New this week'], ...[...new Set(rows.filter(e=> e.date !== 'unknown').map(e=> e.date.slice(0, 7)))].sort().reverse().map(m=> [m, m])]);
$('q').oninput = ()=> draw(); ['kind', 'status', 'when'].forEach(id=> $(id).onchange = ()=> draw());
$('more').onclick = ()=> draw(true);

// ---------- views ----------
function view(v){
  document.querySelectorAll('.views button').forEach(b=> b.setAttribute('aria-pressed', b.dataset.view === v));
  ['fx', 'films', 'lab', 'play'].forEach(x=> $('v-' + x).hidden = x !== v);
  const f = document.querySelector('#v-' + v + ' iframe'); if(f && !f.getAttribute('src')) f.src = f.dataset.src;
  document.body.classList.toggle('framed', !!f); $('bar').hidden = !!f;
}
document.querySelector('.views').onclick = e=>{ const b = e.target.closest('[data-view]'); if(b) view(b.dataset.view); };

// ---------- the big view ----------
const big = $('big'), solo = $('solo');
let ready = false, half = false, key = null;
function send(){ if(!cur || cur.film || !cur.v.length || !ready) return; solo.contentWindow.postMessage({vx:'play', id:cur.id, key, speed:half ? .5 : 1}, '*'); }
// the Lab draws the board by the window's size, so the stage is drawn at one fixed size and scaled to the room there is
let soloH = 0;
function fit(){ if(solo.hidden || !big.open) return; const room = $('stage').clientWidth, w = room < 600 ? 480 : 940, z = Math.min(1, room / w), h = soloH || 560;
  solo.style.width = w + 'px'; solo.style.height = '700px'; solo.style.transform = `scale(${z})`; solo.style.marginBottom = (Math.min(h, 700) * z - 700) + 'px'; }
addEventListener('resize', fit);
addEventListener('message', e=>{ if(e.source !== solo.contentWindow || !e.data) return; if(e.data.vx === 'ready'){ ready = true; send(); } if(e.data.vx === 'size' && e.data.h > 60){ soloH = e.data.h; fit(); } });
function showFilm(f){ const img = $('bigFilm'); solo.hidden = true; if(ready) solo.contentWindow.postMessage({vx:'stop'}, '*'); $('noPlay').hidden = true;
  img.hidden = false; img.alt = f.name; img.classList.toggle('wide', f.wh[0] > f.wh[1] * 2.5); img.src = f.file; }
function open(e, from){
  cur = e; curList = from; key = e.film || !e.v.length ? null : e.v[0][0];
  $('bigName').innerHTML = `<span class="num">${e.n}</span>${esc(e.name)}`;
  $('words').textContent = e.words;
  $('tags').textContent = e.film ? `${e.kind} · ${e.date}` : `${e.kind} · ${STATUS[e.status]} · ${e.date === 'unknown' ? 'date unknown' : e.date} · ${e.id}`;
  const play = !e.film && e.v.length > 0, own = e.film ? [e] : filmsOf(e.id);
  $('replay').hidden = $('half').hidden = !play;
  $('variants').innerHTML = play && e.v.length > 1 ? e.v.map(([k, l])=> `<button type="button" class="pill tog" data-k="${esc(k)}" aria-pressed="${k === key}">${esc(k + (l && l !== 'Play' ? ': ' + l : ''))}</button>`).join('') : '';
  $('bigFilms').innerHTML = e.film ? '' : own.map(f=> `<button type="button" class="pill" data-film="${f.n}">Film: ${esc(f.name)}</button>`).join('');
  $('bigFilm').hidden = true; $('noPlay').hidden = true; solo.hidden = !play;
  if(!play){
    if(own.length) showFilm(own[0]);
    else { $('noPlay').hidden = false; $('noPlay').innerHTML = e.src === 'lab' ? 'This idea plays in the Effects Lab, on its "Ideas" tabs.' : e.src === 'chip' ? 'A chip or card look: it stands still on the card.' : 'Not built yet, so there is nothing to play.'; }
  }
  $('sayText').value = ''; $('sayOut').textContent = '';
  if(!big.open) big.showModal();
  soloH = 0; fit();
  if(play){ if(!solo.getAttribute('src')) solo.src = 'effects.html'; else send(); }
}
function close(){ if(ready) solo.contentWindow.postMessage({vx:'stop'}, '*'); cur = null; }
big.addEventListener('close', close);
$('close').onclick = ()=> big.close();
const step = d=>{ const i = curList.indexOf(cur); if(i >= 0 && curList.length) open(curList[(i + d + curList.length) % curList.length], curList); };
$('prev').onclick = ()=> step(-1); $('next').onclick = ()=> step(1);
$('replay').onclick = send;
$('half').onclick = ()=>{ half = !half; $('half').setAttribute('aria-pressed', half); $('half').classList.toggle('pri', half); send(); };
$('variants').onclick = e=>{ const b = e.target.closest('[data-k]'); if(!b) return; key = b.dataset.k; $('variants').querySelectorAll('button').forEach(x=> x.setAttribute('aria-pressed', x === b)); send(); };
$('bigFilms').onclick = e=>{ const b = e.target.closest('[data-film]'); if(b){ showFilm(films.find(f=> f.n === +b.dataset.film)); $('replay').hidden = $('half').hidden = true; } };
$('list').onclick = e=>{ const t = e.target.closest('.tile'); if(t) open(t._e, list); };
$('films').onclick = e=>{ const b = e.target.closest('.pic'); if(b) open(films.find(f=> f.n === +b.dataset.n), films); };

// ---------- what he thinks: text to copy ----------
let notes = [];
try{ notes = JSON.parse(localStorage.getItem('vfx.notes') || '[]'); }catch(e){}
function keep(){ try{ localStorage.setItem('vfx.notes', JSON.stringify(notes)); }catch(e){} $('notesBtn').hidden = !notes.length; $('notesBtn').textContent = `Your notes (${notes.length})`; }
function copy(text){ try{ return navigator.clipboard.writeText(text).then(()=> true, ()=> false); }catch(e){ return Promise.resolve(false); } }
$('say').onsubmit = e=>{ e.preventDefault(); const t = $('sayText').value.trim(); if(!cur) return;
  const line = `Say: ${cur.n} (${cur.name})${key && cur.v.length > 1 ? ' variant ' + key : ''}: ${t || 'good'}`;
  notes = notes.filter(x=> !x.startsWith(`Say: ${cur.n} `)).concat(line); keep();
  $('sayOut').textContent = line; copy(line).then(ok=>{ $('sayOut').textContent = (ok ? 'Copied. ' : 'Select and copy: ') + line; }); };
$('notesBtn').onclick = ()=>{ $('notesText').value = notes.join('\n'); $('notes').showModal(); };
$('notesClose').onclick = ()=> $('notes').close();
$('notesCopy').onclick = ()=>{ copy($('notesText').value).then(ok=>{ if(!ok) $('notesText').select(); $('notesCopy').textContent = ok ? 'Copied' : 'Select and copy'; }); };
let armed = 0;
$('notesClear').onclick = ()=>{ if(Date.now() - armed < 3000){ notes = []; keep(); $('notes').close(); armed = 0; } else { armed = Date.now(); $('notesClear').textContent = 'Tap again to clear'; setTimeout(()=> $('notesClear').textContent = 'Tap twice to clear', 3000); } };

// ---------- motion and theme ----------
function motionBtn(){ $('motion').textContent = motion ? 'Motion on' : 'Motion off'; $('motion').setAttribute('aria-pressed', motion); }
$('motion').onclick = ()=>{ motion = !motion; motionBtn(); document.querySelectorAll('.tile, .film').forEach(live); };
$('theme').onclick = ()=>{ const d = document.documentElement, t = d.dataset.theme ? d.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; d.dataset.theme = t ? 'light' : 'dark'; try{ localStorage.setItem('hub.theme', d.dataset.theme); }catch(e){} };
motionBtn(); keep(); draw();
window.vfxhub = {rows, films, open:n=>{ const e = rows.find(x=> x.n === n); if(e) open(e, list); }};
})();
