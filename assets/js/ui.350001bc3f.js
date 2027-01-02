(function(){
  const PAL = {
    O:'#2b170c', B:'#8a5a33', b:'#6e4526', L:'#e0bd92', N:'#1a0d06', E:'#120a05', W:'#ffffff',
    G:'#33a85e', D:'#1c6b3a', T:'#d8344a', K:'#2a2a2a', V:'#bfefff', v:'#7fd3f0', Y:'#f2c94c', R:'#c0262d',
  };
  const OTTER = [
    '....O....O......',
    '....OOOOOO......',
    '...OBBBBBBO.....',
    '...OBEBBEBO.....',
    '...OBBLLBBO.....',
    '...OBLNNLBO.....',
    '....OLLLLO......',
    '....OBBBBO......',
    '...OBBLLBBO.....',
    '...OBLLLLBO.....',
    '..OBBLLLLBBO....',
    '..OBBLLLLBBO....',
    '..OBBLLLLBBO....',
    '...OBBLLBBO.....',
    '...OBBBBBBO.OOO.',
    '...OBBOOBBOOBBO.',
    '...OBO..OBOBBO..',
    '..OBBO.OBBOOO...',
    '..OOOO.OOOO.....',
  ];
  const ARMS_UP = [[1,4,'O'],[2,4,'O'],[1,5,'B'],[2,5,'O'],[1,6,'O'],[2,6,'B'],[2,7,'O'],[3,7,'B'],
                   [12,4,'O'],[13,4,'O'],[12,5,'O'],[13,5,'B'],[12,6,'B'],[13,6,'O'],[11,7,'O'],[12,7,'B']];
  const ARMS_DOWN = [[1,9,'O'],[2,9,'B'],[1,10,'O'],[1,11,'B'],[1,12,'O'],
                     [12,9,'B'],[13,9,'O'],[13,10,'O'],[13,11,'B'],[13,12,'O']];
  const BROWS = [[4,2,'O'],[5,3,'O'],[9,2,'O'],[8,3,'O'],[4,3,'B'],[9,3,'B']];
  const BIRD = [
    '..................',
    '..................',
    '..................',
    '..................',
    '.....DDG..........',
    '....DGGGGD........',
    'KKKDGEGGGGD.......',
    '...DTTGGGGGD......',
    '....DTTGGGGGD.....',
    '.....DGGGGGGGD....',
    '......DDGGGDDDDD..',
    '........DDD..DDDD.',
    '.........O.O......',
  ];
  const fromArt = (rows, y0)=> rows.flatMap((r, y)=> r.split('').map((ch, x)=> ch === '.' ? null : [x, y0 + y, ch]).filter(Boolean));
  const WING_UP = fromArt(['..........VV', '.........VVvV', '........VVvVV', '.......VVvVV', '........VVV'], 0);
  const WING_DOWN = fromArt(['........VVVV', '.........VvVVV', '..........VvVV'], 6);
  const BIRD_BROWS = [[4,5,'O'],[5,5,'O'],[6,5,'E']];
  function sheet(grid, frames){
    const h = grid.length, w = grid[0].length;
    const c = document.createElement('canvas'); c.width = w*frames.length; c.height = h;
    const g = c.getContext('2d');
    frames.forEach((over, f)=>{
      const rows = grid.map(r=> r.split(''));
      over.forEach(([x, y, ch])=>{ if(rows[y] && x < w) rows[y][x] = ch; });
      rows.forEach((r, y)=> r.forEach((ch, x)=>{ if(PAL[ch]){ g.fillStyle = PAL[ch]; g.fillRect(f*w + x, y, 1, 1); } }));
    });
    return {url: c.toDataURL(), w, h, frames: frames.length};
  }
  function sprite(sh, cls, px){
    const el = document.createElement('span');
    el.className = 'ss-sprite ' + (cls||'');
    el.style.cssText = `width:${sh.w*px}px; height:${sh.h*px}px; background-image:url(${sh.url}); background-size:${sh.w*sh.frames*px}px ${sh.h*px}px;`;
    el.style.setProperty('--fw', (sh.w*px) + 'px');
    return el;
  }
  function build(splash){
    if(!splash || splash.querySelector('.splash-stage')) return;
    const still = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.getAttribute('data-fx') === 'none';
    const dancer = sheet(OTTER, [ARMS_UP, ARMS_DOWN]);
    const fighter = sheet(OTTER, [ARMS_DOWN.concat(BROWS), ARMS_DOWN.concat(BROWS)]);
    const bird = sheet(BIRD, [WING_UP.concat(BIRD_BROWS), WING_DOWN.concat(BIRD_BROWS)]);
    const stage = document.createElement('div');
    stage.className = 'splash-stage' + (still ? ' is-still' : '');
    stage.setAttribute('aria-hidden', 'true');
    const cam = document.createElement('div'); cam.className = 'ss-cam'; stage.appendChild(cam);
    const bands = [{n:9, px:4, y:60, depth:.35}, {n:7, px:6, y:72, depth:.7}, {n:5, px:9, y:88, depth:1}];
    let k = 0;
    bands.forEach((b, bi)=>{
      const band = document.createElement('div'); band.className = 'ss-band'; band.style.setProperty('--depth', b.depth); band.style.zIndex = 1 + bi;
      for(let i = 0; i < b.n; i++){
        const x = (i + 0.5) / b.n * 100 + ((k*37) % 7 - 3);
        const side = x < 50 ? -1 : 1;
        const o = sprite(dancer, 'ss-otter' + (i % 2 ? ' ss-flip' : ''), b.px);
        const holder = document.createElement('span'); holder.className = 'ss-dancer';
        holder.style.left = x + '%'; holder.style.top = (b.y + ((k*13) % 5) - 2) + '%';
        holder.style.setProperty('--out', (side * (10 + b.depth*20 + Math.abs(x - 50)*0.3)).toFixed(1) + 'vw');
        holder.style.setProperty('--hop', (0.42 + ((k*7) % 5)*0.04 - b.depth*0.06).toFixed(2) + 's');
        holder.style.setProperty('--delay', (-((k*0.13) % 0.5)).toFixed(2) + 's');
        holder.appendChild(o); band.appendChild(holder); k++;
      }
      cam.appendChild(band);
    });
    const duel = document.createElement('div'); duel.className = 'ss-duel';
    const otterSide = document.createElement('span'); otterSide.className = 'ss-fighter ss-otter-f';
    otterSide.appendChild(sprite(fighter, 'ss-shake', 6));
    const spear = document.createElement('span'); spear.className = 'ss-spear'; otterSide.appendChild(spear);
    const birdSide = document.createElement('span'); birdSide.className = 'ss-fighter ss-bird-f';
    birdSide.appendChild(sprite(bird, 'ss-hover', 7));
    const staff = document.createElement('span'); staff.className = 'ss-staff'; birdSide.appendChild(staff);
    duel.append(otterSide, birdSide);
    cam.appendChild(duel);
    const bg = splash.querySelector('.entrance-bg');
    if(bg && bg.nextSibling) splash.insertBefore(stage, bg.nextSibling); else splash.prepend(stage);
  }
  let wantPlay = false;
  function play(){
    wantPlay = true;
    const st = document.querySelector('#splashScreen .splash-stage');
    if(st && !st.classList.contains('is-still')) requestAnimationFrame(()=> requestAnimationFrame(()=> st.classList.add('is-playing')));
  }
  const RETIRED = true;
  function init(){
    if(RETIRED) return;
    const sp = document.getElementById('splashScreen');
    if(!sp || sp.hidden) return;
    build(sp);
    if(wantPlay || !document.getElementById('bwLoader')) play();
  }
  if(document.readyState === 'complete') setTimeout(init, 0); else window.addEventListener('load', ()=> setTimeout(init, 0), {once:true});
  window.SplashStage = {build, play};
})();
(function(root){
'use strict';
const LEAD = /^[\s \p{Extended_Pictographic}\p{So}\p{Sk}️‍↻→←▸▾•·★☆✓✕✗⚡]*/u;
const PH = /\{(\w+)\}/g;
const NUM_PH = new Set(('n max count copies cards index total step length floor best dust gold gems cap open played wins losses e v g of nth ' +
  'after to price net sellPrice dealt taken biggestHit rounds energyMax mvpDamage raidPoints currentRaidPoints currentEnergy hqHp ' +
  'pvpTicketsLeft raidRemainingAfter raidInk raidMinDamage raidRatingDelta pvpRatingDelta liveRatingDelta gauntletBestAfter ' +
  'gauntletStreakAfter dungeonStageReached dungeonStageAfter dungeonDeckLeft dungeonTicketsLeft conquestKibbleEarned ' +
  'conquestFoodEarned toLocaleString').split(' '));
function phKind(k){
  if(/^s\d?$|^plural_/.test(k)) return 'plural';
  if(/Rank/.test(k)) return 'rank';
  return NUM_PH.has(k) || /^[A-Z][A-Z0-9_]+$/.test(k) ? 'num' : 'any';
}
const PH_PAT = {num:'([+\\-−]?\\d(?:[\\d,.\'\\u00a0\\u202f]*\\d)?)', plural:'(\\p{L}{0,4})', rank:'([A-Z][A-Z+]{0,3})', any:'([^]*?)'};
const WORD = /\p{L}+/gu;
const reEsc = s=> s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
function compileTemplate(key, value){
  const parts = key.split(/(\{\w+\})/);
  const names = [], group = Object.create(null);
  let src = '^', lit = 0, anchor = '', glued = '';
  for(let i = 0; i < parts.length; i++){
    const p = parts[i];
    if(i % 2){
      const k = p.slice(1, -1);
      if(group[k]) src += '\\' + group[k];
      else { names.push(k); group[k] = names.length; src += '\u0000' + phKind(k) + '\u0001'; }
      continue;
    }
    if(!p) continue;
    const prevPh = i > 0, nextPh = i < parts.length - 1;
    src += p.split(/(\s+)/).map((t, j, a)=>{ if(j % 2 === 0) return reEsc(t);
      const lead = j === 1 && !a[0] && prevPh, trail = j === a.length - 2 && !a[a.length - 1] && nextPh;
      if(lead && trail) return '\\s*';
      if(lead) return a[2] ? '(?:\\s+|(?<![\\p{L}\\p{N}]))' : '\\s*';
      if(trail) return a[j - 1] ? '(?:\\s+|(?![\\p{L}\\p{N}]))' : '\\s*';
      return '\\s+'; }).join('');
    lit += p.replace(/\s+/g, '').length;
    let m; WORD.lastIndex = 0;
    while((m = WORD.exec(p))){
      const g = (m.index === 0 && prevPh) || (m.index + m[0].length === p.length && nextPh);
      if(g){ if(m[0].length > glued.length) glued = m[0]; }
      else if(m[0].length > anchor.length) anchor = m[0];
    }
  }
  anchor = anchor || glued;
  if(!anchor || !names.length) return null;
  src = src.replace(/\u0000(\w+)\u0001/g, (m, kind)=> kind === 'any' && lit < 6 ? '([^]{0,32}?)' : PH_PAT[kind]);
  try{ return {key, value, names, re: new RegExp(src + '$', 'u'), anchor, lit}; }catch(e){
    try{ return {key, value, names, re: new RegExp(src.split('(?:\\s+|(?<![\\p{L}\\p{N}]))').join('\\s*').split('(?:\\s+|(?![\\p{L}\\p{N}]))').join('\\s*') + '$', 'u'), anchor, lit}; }catch(e2){ return null; } }
}
function localNum(v, locale){
  if(!locale || typeof Intl === 'undefined') return v;
  const m = /^([+\-−]?)(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d+)$/.exec(v); if(!m) return v;
  const dec = (m[2].split('.')[1] || '').length;
  try{ return m[1] + new Intl.NumberFormat(locale, {maximumFractionDigits: dec, minimumFractionDigits: dec}).format(Number(m[2].replace(/,/g, ''))); }catch(e){ return v; }
}
function createTranslator(pack, onMiss, opts){
  const index = new Map(), cache = new Map(), locale = opts && opts.locale || null;
  let count = 0;
  for(const key in pack){
    if(key.indexOf('{') < 0 || typeof pack[key] !== 'string') continue;
    const t = compileTemplate(key, pack[key]); if(!t) continue;
    let arr = index.get(t.anchor); if(!arr) index.set(t.anchor, arr = []);
    arr.push(t); count++;
  }
  const get = k=>{ const v = pack[k]; return typeof v === 'string' ? v : null; };
  function piece(v, deep){
    if(!v || !/\p{L}/u.test(v)) return v;
    if(get(v)) return get(v);
    const lead = v.match(/^[\s \p{Extended_Pictographic}\p{So}\p{Sk}️‍·•—–,.:;+]*/u)[0];
    const core = v.slice(lead.length).replace(/\s+$/, '');
    if(core && get(core)) return lead + get(core) + v.slice(lead.length + core.length);
    const t = deep && core ? viaTemplates(core, false) : null;
    return t != null ? lead + t + v.slice(lead.length + core.length) : null;
  }
  function value(v, deep){
    const w = piece(v, deep); if(w != null) return w;
    const bits = v.split(/(\s[·—–\/]\s|[.!?,;:]\s)/);
    return bits.length > 1 ? bits.map((b, i)=> i % 2 ? b : (piece(b, deep) || b)).join('') : v;
  }
  function viaTemplates(str, deep){
    if(!count || str.length > 400) return null;
    const words = str.match(WORD); if(!words) return null;
    let best = null, bestM = null; const seen = new Set();
    for(const w of words){
      const arr = index.get(w); if(!arr) continue;
      for(const t of arr){
        if(seen.has(t)) continue; seen.add(t);
        if(best && (t.lit < best.lit || (t.lit === best.lit && t.names.length >= best.names.length))) continue;
        const m = t.re.exec(str); if(m){ best = t; bestM = m; }
      }
    }
    if(!best) return null;
    const vals = Object.create(null); best.names.forEach((k, i)=>{ vals[k] = bestM[i + 1]; });
    return best.value.replace(PH, (m, k)=> k in vals ? (phKind(k) === 'plural' ? vals[k] : phKind(k) === 'num' ? localNum(vals[k], locale)   : value(vals[k], deep)) : m).replace(/ {2,}/g, ' ').trim();
  }
  return function translate(s){
    if(!s) return null;
    const trimmed = s.trim(); if(!trimmed) return null;
    if(get(trimmed)) return s.replace(trimmed, get(trimmed));
    const lead = (trimmed.match(LEAD) || [''])[0];
    const core = trimmed.slice(lead.length).replace(/[\s:]+$/, '');
    if(core && get(core)) return s.replace(core, get(core));
    if(!core) return null;
    let out = cache.get(s);
    if(out === undefined){
      let t = viaTemplates(core, true), part = core;
      if(t == null && core !== trimmed){ t = viaTemplates(trimmed, true); part = trimmed; }
      out = t == null ? null : s.replace(part, ()=> t);
      if(cache.size > 5000) cache.clear();
      cache.set(s, out);
    }
    if(out == null && onMiss && /\p{L}{2}/u.test(core) && core.length < 120) onMiss(core);
    return out;
  };
}
if(typeof window === 'undefined' || typeof document === 'undefined'){
  const passthrough = (s, v)=> v ? String(s).replace(/\{(\w+)\}/g, (m, k)=> v[k] != null ? v[k] : m) : s;
  if(typeof module !== 'undefined' && module.exports) module.exports = {i18: passthrough, createTranslator, compileTemplate, phKind, localNum};
  return;
}
const LANGS = [
  {code:'en', name:'English', native:'English', flag:'🇬🇧'},
  {code:'fr', name:'French', native:'Français', flag:'🇫🇷'},
  {code:'de', name:'German', native:'Deutsch', flag:'🇩🇪'},
  {code:'es', name:'Spanish', native:'Español', flag:'🇪🇸'},
  {code:'it', name:'Italian', native:'Italiano', flag:'🇮🇹'},
  {code:'pt', name:'Portuguese', native:'Português', flag:'🇵🇹'},
  {code:'tl', name:'Tagalog', native:'Tagalog', flag:'🇵🇭'},
  {code:'ta', name:'Tamil', native:'தமிழ்', flag:'🇮🇳'},
  {code:'id', name:'Indonesian', native:'Bahasa Indonesia', flag:'🇮🇩'},
  {code:'zh-Hans', name:'Chinese (Simplified)', native:'简体中文', flag:'🇨🇳'},
  {code:'zh-Hant', name:'Chinese (Traditional)', native:'繁體中文', flag:'🇹🇼'},
  {code:'ja', name:'Japanese', native:'日本語', flag:'🇯🇵'},
  {code:'ko', name:'Korean', native:'한국어', flag:'🇰🇷'},
];
const FONTS = {
  'ta': {css:'https://fonts.googleapis.com/css2?family=Baloo+Thambi+2:wght@500;700;800&display=swap', stack:"'Baloo Thambi 2','Baloo 2','Noto Sans Tamil','Latha',system-ui,sans-serif"},
  'zh-Hans': {css:'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@500;700;800&display=swap', stack:"'Baloo 2','Noto Sans SC','PingFang SC','Microsoft YaHei',system-ui,sans-serif"},
  'zh-Hant': {css:'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@500;700;800&display=swap', stack:"'Baloo 2','Noto Sans TC','PingFang TC','Microsoft JhengHei',system-ui,sans-serif"},
  'ja': {css:'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@500;700;800&display=swap', stack:"'Baloo 2','Noto Sans JP','Hiragino Sans','Yu Gothic',system-ui,sans-serif"},
  'ko': {css:'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@500;700;800&display=swap', stack:"'Baloo 2','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif"},
};
if(window.BW_TARGET || location.protocol === 'app:' || /\bElectron\//.test(navigator.userAgent || '')){
  for(const c in FONTS){ FONTS[c].web = FONTS[c].css; FONTS[c].css = 'fonts/script/' + c + '.css'; }
  document.addEventListener('error', e=>{ const l = e.target, f = l && l.dataset && FONTS[l.dataset.langFont];
    if(!window.BW_TARGET && l.tagName === 'LINK' && f && l.href.indexOf(f.web) < 0) l.href = f.web; }, true);
}
const KEY = 'bramblewood_lang_v1';
const PACK_URLS = (()=>{ try{ return JSON.parse('{}'); }catch(e){ return {}; } })();
const packUrl = (code, part)=> ((window.__BW_LANG || {})[part] || (part === 'first' ? PACK_URLS : {}))[code];
window.BW_LANG_PACKS = window.BW_LANG_PACKS || {};
let lang = 'en', pack = null;
const misses = new Set();
const originals = new WeakMap();
const wroteAttr = new WeakMap();
const wrote = new WeakMap();
const FRESH = (()=>{ try{ return !Object.keys(localStorage).some(k=> /^bramblewood_/.test(k)); }catch(e){ return false; } })();
function browserLang(list){
  for(const t of list || []){ const x = String(t).toLowerCase(), c = /^zh/.test(x) ? (/hant|tw|hk|mo/.test(x) ? 'zh-Hant' : 'zh-Hans') : x.split('-')[0].replace(/^fil$/, 'tl').replace(/^in$/, 'id'); if(LANGS.some(l=> l.code === c)) return c; }
  return 'en';
}
function load(){ try{ const v = localStorage.getItem(KEY); return LANGS.some(l=> l.code===v) ? v : FRESH ? browserLang(navigator.languages || [navigator.language]) : 'en'; }catch(e){ return 'en'; } }
function fill(s, vars){ return vars ? String(s).replace(/\{(\w+)\}/g, (m, k)=> vars[k] != null ? vars[k] : m) : s; }
function i18(english, vars){
  if(lang !== 'en' && pack){
    const hit = pack[english];
    if(hit) return fill(hit, vars);
    misses.add(english);
  }
  return fill(english, vars);
}
let tr = null, trPack = null;
function translateText(s){
  if(!pack || !s) return null;
  if(trPack !== pack){ trPack = pack; tr = createTranslator(pack, c=> misses.add(c), {locale: lang}); }
  return tr(s);
}
const ATTRS = ['title', 'aria-label', 'placeholder', 'data-tip'];
function skip(el){ return !el || el.closest && el.closest('[translate="no"], input, textarea, script, style, .no-i18n'); }
function skipAttr(el){ return !el || el.closest && el.closest('[translate="no"], script, style, .no-i18n'); }
function walk(rootNode){
  if(!rootNode) return;
  const els = rootNode.nodeType === 1 ? [rootNode, ...rootNode.querySelectorAll('*')] : [];
  const tw = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT);
  let n; while((n = tw.nextNode())){
    if(skip(n.parentElement)) continue;
    let orig = originals.get(n);
    if(orig == null || (wrote.has(n) ? wrote.get(n) !== n.nodeValue : orig !== n.nodeValue && lang === 'en')){ orig = n.nodeValue; originals.set(n, orig); }
    const out = lang === 'en' ? orig : (translateText(orig) || orig);
    if(n.nodeValue !== out){ n.nodeValue = out; wrote.set(n, out); }
  }
  els.forEach(el=>{
    if(skipAttr(el)) return;
    ATTRS.forEach(a=>{
      if(!el.hasAttribute(a)) return;
      let o = originals.get(el); if(!o){ o = {}; originals.set(el, o); }
      let w = wroteAttr.get(el); if(!w){ w = {}; wroteAttr.set(el, w); }
      const now = el.getAttribute(a);
      if(!(a in o) || (a in w ? w[a] !== now : o[a] !== now)) o[a] = now;
      const out = lang === 'en' ? o[a] : (translateText(o[a]) || o[a]);
      if(now !== out){ el.setAttribute(a, out); w[a] = out; } else if(a in w) w[a] = now;
    });
  });
}
let observer = null, applying = false;
function observe(){
  if(observer) return;
  observer = new MutationObserver(muts=>{
    if(applying || lang === 'en') return;
    applying = true;
    try{
      muts.forEach(m=>{
        const fresh = nd=>{
          if(skip(nd.parentElement) || wrote.get(nd) === nd.nodeValue) return;
          originals.set(nd, nd.nodeValue); const o = translateText(nd.nodeValue); if(o){ nd.nodeValue = o; wrote.set(nd, o); }
        };
        if(m.type === 'childList') m.addedNodes.forEach(nd=>{ if(nd.nodeType === 1) walk(nd); else if(nd.nodeType === 3) fresh(nd); });
        else if(m.type === 'characterData' && m.target.nodeType === 3) fresh(m.target);
      });
    } finally { applying = false; }
  });
  observer.observe(document.body, {childList:true, subtree:true, characterData:true});
}
function setFont(code){
  const f = FONTS[code];
  let st = document.getElementById('bwLangFont');
  if(!f){ if(st) st.remove(); return; }
  if(!document.querySelector(`link[data-lang-font="${code}"]`)){
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = f.css; l.dataset.langFont = code; document.head.appendChild(l);
  }
  if(!st){ st = document.createElement('style'); st.id = 'bwLangFont'; document.head.appendChild(st); }
  st.textContent = `html[lang="${code}"] body, html[lang="${code}"] body *:not(.card-art-img){font-family:${f.stack} !important;}`;
}
function loadPack(code){
  return new Promise(res=>{
    if(code === 'en' || window.BW_LANG_PACKS[code]) return res(window.BW_LANG_PACKS[code] || null);
    const url = packUrl(code, 'first'); if(!url) return res(null);
    const s = document.createElement('script'); s.src = url; s.async = true;
    s.onload = ()=> res(window.BW_LANG_PACKS[code] || null); s.onerror = ()=> res(null);
    document.head.appendChild(s);
  });
}
const restIn = {};
const getRest = (code, q)=> restIn[code] || (restIn[code] = new Promise((res, rej)=>{ const s = document.createElement('script'); s.src = packUrl(code, 'rest') + (q || ''); s.async = true;
  s.onload = ()=>{ trPack = null; res(); }; s.onerror = ()=>{ s.remove(); restIn[code] = 0; rej(new Error('language: ' + code)); }; document.head.appendChild(s); }));
function loadRest(code, q){
  if(!packUrl(code, 'rest') || restIn[code] || lang !== code) return;
  (typeof window.bwLateAll === 'function' ? window.bwLateAll().catch(()=>{}) : Promise.resolve()).then(()=> getRest(code, q)).then(()=>{ if(lang !== code) return; applying = true; try{ walk(document.body); } finally { applying = false; } },
    ()=> setTimeout(()=> loadRest(code, '&r=' + Date.now()), 15000));
}
const listeners = [];
async function set(code){
  if(!LANGS.some(l=> l.code === code)) code = 'en';
  const p = await loadPack(code);
  if(p && packUrl(code, 'rest') && typeof window.bwLateIn === 'function' && window.bwLateIn()) await getRest(code).catch(()=>{});
  lang = (code === 'en' || p) ? code : 'en'; pack = lang === 'en' ? null : p;
  try{ localStorage.setItem(KEY, lang); }catch(e){}
  document.documentElement.lang = lang;
  setFont(lang);
  applying = true; try{ walk(document.body); } finally { applying = false; }
  if(lang !== 'en') observe();
  listeners.forEach(fn=>{ try{ fn(lang); }catch(e){} });
  loadRest(lang);
  return lang;
}
const api = {
  LANGS, i18, set, current: ()=> lang, onChange: fn=> listeners.push(fn),
  misses: ()=> [...misses].sort(), translateNow: ()=>{ applying = true; try{ walk(document.body); } finally { applying = false; } },
  translate: s=> lang === 'en' ? null : translateText(s),
  translateTextNode(n){
    if(lang === 'en' || !n || n.nodeType !== 3 || skip(n.parentElement) || wrote.get(n) === n.nodeValue) return;
    originals.set(n, n.nodeValue); const o = translateText(n.nodeValue); if(o){ n.nodeValue = o; wrote.set(n, o); }
  },
  whole: async ()=>{ const c = load(); for(let i = 0; i < 60 && c !== 'en' && lang !== c; i++) await new Promise(r=> setTimeout(r, 100)); if(lang === 'en' || !packUrl(lang, 'rest')) return; await getRest(lang).catch(()=>{}); api.translateNow(); },
  _boot(){ const c = load(); if(c !== 'en') set(c); else document.documentElement.lang = 'en'; },
};
root.BramblewoodI18n = api;
root.i18 = i18;
})(typeof window !== 'undefined' ? window : globalThis);
