(function(){
  if(typeof window === 'undefined' || typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  if(window.BWA11y) return;
  const DIALOG_SEL = '[role=dialog], [role=alertdialog], .modal-overlay, .settings-panel';
  const SKIP_SEL = '[data-a11y-skip], .energy-panel, .sweep-menu, .pack-pop, .grave-peek, .ambush-pop, .draw-offer';
  const LIGHT_SEL = '.settings-panel';
  const NO_ESC_SEL = '[data-no-esc], #splashScreen, #factionScreen, #tutorialDeckPickerScreen, .vs-screen, .vs-opener, .rr-stage, '
    + '.starter-step, .tut-reward, .starter-modal, .hatch-ov, .po2, .pack-open-overlay';
  const NEVER_ESC_BTN = '.tr-leave-btn, [data-no-esc]';
  const FLOATING_SEL = '.bw-sel-menu, .toast, .coach-tip, ' + SKIP_SEL;
  const FOCUSABLE = 'a[href], area[href], button, input:not([type=hidden]), select, textarea, iframe, summary, [tabindex], [contenteditable=""], [contenteditable="true"]';
  const recs = new Map();
  let seq = 0, scanQueued = false;
  const history = [];
  const visible = el=> !!el && el.isConnected && !el.closest('[hidden]') && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const usable = el=> visible(el) && !el.disabled && !el.closest('[inert]') && el.getAttribute('aria-hidden') !== 'true';
  function focusables(root){
    return [...root.querySelectorAll(FOCUSABLE)].filter(el=> el.tabIndex >= 0 && usable(el));
  }
  const isTextEntry = el=> el.isContentEditable || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(checkbox|radio|range|button|submit|reset|color|file|image)$/i.test(el.type));
  function focusEl(el){ try{ el.focus({preventScroll: true}); }catch(e){ try{ el.focus(); }catch(e2){} } return document.activeElement === el; }
  function focusRoot(root){ if(!root.hasAttribute('tabindex')) root.setAttribute('tabindex', '-1'); focusEl(root); }
  function findOpen(){
    const out = new Map();
    document.querySelectorAll(DIALOG_SEL).forEach(el=>{
      if(el.matches(SKIP_SEL) || el.closest('[data-a11y-skip]')) return;
      let root = el;
      if(el.classList.contains('modal-overlay') && !/^(alert)?dialog$/.test(el.getAttribute('role') || '')){
        if(el.querySelector('[role=dialog], [role=alertdialog]')) return;
        if(!el.firstElementChild) return;
        root = el.querySelector(':scope > .modal') || el;
      }
      const outer = root.parentElement && root.parentElement.closest('[role=dialog], [role=alertdialog]');
      if(outer && !outer.matches(SKIP_SEL)) return;
      const host = (!root.matches(LIGHT_SEL) && root.closest('.modal-overlay')) || root;
      if(out.has(host) || !visible(root)) return;
      out.set(host, root);
    });
    return out;
  }
  function labelRoot(root){
    if(!/^(alert)?dialog$/.test(root.getAttribute('role') || '')) root.setAttribute('role', 'dialog');
    if(!root.hasAttribute('aria-label') && !root.hasAttribute('aria-labelledby')){
      const h = root.querySelector('h1, h2, h3, .settings-panel-title');
      if(h && h.textContent.trim()) root.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim().slice(0, 80));
    }
  }
  function top(){ let best = null; recs.forEach(r=>{ if(!best || r.seq > best.seq) best = r; }); return best; }
  function scan(){
    scanQueued = false;
    const open = findOpen();
    [...recs.values()].forEach(r=>{ if(!open.has(r.host)){ recs.delete(r.host); onClose(r); } });
    open.forEach((root, host)=>{
      let r = recs.get(host);
      if(!r){
        const light = root.matches(LIGHT_SEL);
        labelRoot(root);
        if(!light && !root.hasAttribute('aria-modal')) root.setAttribute('aria-modal', 'true');
        const a = document.activeElement;
        let opener = a && a !== document.body && !host.contains(a) ? a : null;
        if(!opener) for(let i = history.length - 1; i >= 0; i--){ const h = history[i]; if(h.isConnected && !host.contains(h)){ opener = h; break; } }
        r = {host, root, opener, seq: ++seq, light, openerKey: describe(opener)};
        recs.set(host, r);
        setTimeout(()=>{ if(recs.get(host) === r && top() === r) initialFocus(r); }, 60);
        setTimeout(()=>{ const a = document.activeElement; if(recs.get(host) === r && top() === r && (!a || a === document.body || a === r.opener)) initialFocus(r); }, 300);
      } else if(r.root !== root){
        const lostId = r.lastFocusId;
        labelRoot(root);
        if(!r.light && !root.hasAttribute('aria-modal')) root.setAttribute('aria-modal', 'true');
        r.root = root;
        const a = document.activeElement;
        if(top() === r && (!a || a === document.body || !a.isConnected)){
          const same = lostId && root.querySelector('#' + CSS.escape(lostId));
          if(!(same && usable(same) && focusEl(same))) initialFocus(r);
        }
      }
    });
  }
  function initialFocus(r){
    const a = document.activeElement;
    if(a && a !== document.body && r.root.contains(a)) return;
    if(a && a !== document.body && a.closest && a.closest('.bw-sel-menu')) return;
    const auto = r.root.querySelector('[autofocus]');
    const list = focusables(r.root);
    const first = (auto && usable(auto)) ? auto : list.find(el=> !isTextEntry(el));
    if(!(first && focusEl(first))) focusRoot(r.root);
  }
  function describe(el){
    if(!el || !el.getAttribute) return null;
    const d = ['data-id', 'data-uid', 'data-cid', 'data-card', 'data-key'].find(n=> el.getAttribute(n));
    return {tag: el.tagName, id: el.id || '', label: el.getAttribute('aria-label') || '', dn: d || '', dv: d ? el.getAttribute(d) : ''};
  }
  function refind(k){
    if(!k) return null;
    if(k.id){ const e = document.getElementById(k.id); if(e) return e; }
    const list = [...document.querySelectorAll(k.tag.toLowerCase() + (k.dn ? '[' + k.dn + '="' + CSS.escape(k.dv) + '"]' : ''))];
    return list.find(e=> usable(e) && (k.dn || (k.label && e.getAttribute('aria-label') === k.label))) || null;
  }
  function onClose(r){
    const a = document.activeElement;
    const lost = !a || a === document.body || !a.isConnected || r.host.contains(a) || !visible(a);
    if(!lost) return;
    const t = top();
    if(r.opener && usable(r.opener) && (!t || t.host.contains(r.opener)) && focusEl(r.opener)) return;
    const again = !t && r.opener && !r.opener.isConnected ? refind(r.openerKey) : null; if(again && usable(again) && focusEl(again)) return;
    if(t) initialFocus(t);
  }
  function queue(){ if(!scanQueued){ scanQueued = true; setTimeout(scan, 0); } }
  function relevant(n){
    if(!n || n.nodeType !== 1) return false;
    if(n.matches(DIALOG_SEL) || n.querySelector(DIALOG_SEL)) return true;
    for(const r of recs.values()) if(n.contains(r.host) || r.host.contains(n) && n.contains(r.root)) return true;
    return false;
  }
  const BOARD_SEL = '#battlefieldEl, #handStrip';
  const OVERLAY_HINT = /overlay|modal|screen|dialog|panel|popup|popover|sheet|splash|drawer/i;
  const holdsRec = n=>{ for(const r of recs.values()) if(n === r.host || n.contains(r.host)) return true; return false; };
  const recGone = t=>{ for(const r of recs.values()) if(!r.root.isConnected || r.host.contains(t)) return true; return false; };
  const isDialog = n=> !!(n && n.nodeType === 1 && n.matches(DIALOG_SEL));
  function couldOverlay(n){
    if(!n || n.nodeType !== 1) return false;
    if(isDialog(n) || holdsRec(n)) return true;
    const c = typeof n.className === 'string' ? n.className : (n.getAttribute('class') || '');
    return OVERLAY_HINT.test(c) || OVERLAY_HINT.test(n.id || '');
  }
  const mo = new MutationObserver(list=>{
    if(scanQueued) return;
    for(const m of list){
      const t = m.target && m.target.nodeType === 1 ? m.target : (m.target && m.target.parentElement);
      if(t && t.closest(BOARD_SEL)){
        if(m.type === 'childList'){
          for(const n of m.addedNodes) if(isDialog(n)) return queue();
          for(const n of m.removedNodes) if(isDialog(n) || (n.nodeType === 1 && holdsRec(n))) return queue();
          if(recGone(t)) return queue();
        } else if(isDialog(t) || holdsRec(t)) return queue();
        continue;
      }
      if(m.type === 'childList'){
        for(const n of m.addedNodes) if(relevant(n)) return queue();
        for(const n of m.removedNodes) if(relevant(n)) return queue();
        if(recGone(m.target)) return queue();
      } else if(m.attributeName === 'class'){ if(couldOverlay(t) && relevant(t)) return queue(); }
      else if(relevant(t)) return queue();
    }
  });
  mo.observe(document.documentElement, {subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class', 'role', 'inert', 'data-a11y-skip']});
  document.addEventListener('focusin', e=>{
    const t = e.target; if(!t || t === document.body) return;
    history.push(t); if(history.length > 8) history.shift();
    const r = top(); if(r && r.root.contains(t) && t.id) r.lastFocusId = t.id;
  }, true);
  document.addEventListener('keydown', e=>{
    if(e.key !== 'Tab' || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if(scanQueued) scan();
    const r = top(); if(!r) return;
    const a = document.activeElement;
    const inside = a && r.root.contains(a);
    if(!inside && a && a !== document.body && a.isConnected && a.closest(FLOATING_SEL)) return;
    const list = focusables(r.root);
    if(!list.length){ e.preventDefault(); focusRoot(r.root); return; }
    const first = list[0], last = list[list.length - 1];
    if(e.shiftKey){ if(!inside || a === first || a === r.root){ e.preventDefault(); focusEl(last); } }
    else if(!inside || a === last || a === r.root){ e.preventDefault(); focusEl(first); }
  }, true);
  function closeButton(root){
    const own = el=> usable(el) && !el.matches(NEVER_ESC_BTN) && (el.closest('[role=dialog], [role=alertdialog]') || root) === root;
    const pick = sel=> [...root.querySelectorAll(sel)].find(own);
    let b = pick('[data-a11y-close]') || pick('.modal-close-btn, .ci-x, button.close, .close-btn, [data-close], [data-x]');
    if(b) return b;
    b = [...root.querySelectorAll('button, [role=button]')].find(el=> own(el) && [...el.attributes].some(at=> /^data-[\w-]*-close$/.test(at.name)));
    if(b) return b;
    b = pick('button[id$="Close"], button[id$="Cancel"], button[id$="close"]');
    if(b) return b;
    return [...root.querySelectorAll('button, [role=button]')].find(el=> own(el) && (/^(close|cancel)$/i.test((el.getAttribute('aria-label') || '').trim()) || /^[✕✖×xX]$/.test(el.textContent.trim()) || /^(close|cancel)$/i.test(el.textContent.trim())));
  }
  const sig = r=> [r.host.isConnected, visible(r.root), r.host.className, r.root.className, r.root.innerHTML.length].join('|');
  window.addEventListener('keydown', e=>{
    if(e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return;
    if(scanQueued) scan();
    const r = top(); if(!r) return;
    if(r.root.closest(NO_ESC_SEL) || r.host.matches(NO_ESC_SEL) || r.root.querySelector('[data-no-esc]')) return;
    const btn = closeButton(r.root); if(!btn) return;
    const before = sig(r), root = r.root;
    setTimeout(()=>{ if(recs.get(r.host) === r && r.root === root && sig(r) === before && btn.isConnected && usable(btn)) btn.click(); }, 0);
  });
  function start(){ scan(); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);
  window.BWA11y = {scan, stack: ()=> [...recs.values()].sort((a, b)=> a.seq - b.seq).map(r=> r.root), closeButton};
})();
(function(root){
'use strict';
const SEEDS_PER_DAMAGE = 500;
const SEED_WEEK_CAP = 250;
const SKILLS = [
  {id:'rooted_walls', key:'rooted-walls', icon:'🌳', maxLevel:5, perLevel:4, costs:[30, 60, 100, 150, 220], effect:'raidBrambleHpPct'},
  {id:'sharp_thorns', key:'sharp-thorns', icon:'🌵', soon:true},
  {id:'second_wind',  key:'second-wind',  icon:'🍃', soon:true},
  {id:'sap_return',   key:'sap-return',   icon:'🍯', soon:true},
  {id:'guild_chest',  key:'guild-chest',  icon:'🧰', soon:true},
  {id:'ally_banners', key:'ally-banners', icon:'🚩', soon:true},
  {id:'seed_satchel', key:'seed-satchel', icon:'🌰', soon:true},
];
const byId = id=> SKILLS.find(s=> s.id === id) || null;
const clampLevel = (s, n)=> Math.max(0, Math.min(s && !s.soon ? s.maxLevel : 0, Math.floor(Number(n) || 0)));
function normaliseLevels(rows){
  const out = {};
  const put = (id, n)=>{ const s = byId(id); if(s && !s.soon){ const v = clampLevel(s, n); if(v) out[id] = v; } };
  if(Array.isArray(rows)) rows.forEach(r=>{ if(r) put(r.skill, r.level); });
  else if(rows && typeof rows === 'object') Object.keys(rows).forEach(id=> put(id, rows[id]));
  return out;
}
function nextCost(id, level){ const s = byId(id); if(!s || s.soon) return null; const l = clampLevel(s, level); return l >= s.maxLevel ? null : s.costs[l]; }
function totalCost(id){ const s = byId(id); return s && !s.soon ? s.costs.reduce((t, c)=> t + c, 0) : 0; }
function effectAt(id, level){ const s = byId(id); return s && !s.soon ? clampLevel(s, level) * s.perLevel : 0; }
function brambleHpPct(levels){ return effectAt('rooted_walls', (normaliseLevels(levels || {}))['rooted_walls'] || 0); }
function scaleBramble(hp, stagePct, guildPct){ hp = Number(hp) || 0; const pct = (Number(stagePct) || 0) + (Number(guildPct) || 0); return pct ? Math.max(1, Math.round(hp * (1 + pct / 100))) : hp; }
function seedsForDamage(damage){ return Math.floor(Math.max(0, Math.min(10000, Number(damage) || 0)) / SEEDS_PER_DAMAGE); }
function canUpgrade(guild, member, uid){ return !!(guild && member && uid && member.role === 'owner' && member.profile_id === uid && guild.created_by === uid); }
function notAppliedError(err){
  if(!err) return false;
  const c = String(err.code || ''), m = String(err.message || err.details || err.hint || '');
  return c === 'PGRST205' || c === 'PGRST202' || c === '42P01' || c === '42883' || /does not exist|schema cache|could not find the (table|function)/i.test(m);
}
const api = {SKILLS, SEEDS_PER_DAMAGE, SEED_WEEK_CAP, byId, normaliseLevels, nextCost, totalCost, effectAt, brambleHpPct, scaleBramble, seedsForDamage, canUpgrade, notAppliedError};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodGuild = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
var __COSMETICS__ = {"version":1,"rarityOrder":["common","uncommon","rare","veryrare","superrare","epic","heroic","unique"],"rarityIntroMap":{"common":0,"uncommon":0,"rare":5,"veryrare":10,"superrare":20,"epic":22,"heroic":25,"unique":30},"sourceKinds":{"default":"Everyone","mapClear":"Map first clear","bossFirst":"Boss first clear","skirmish":"Skirmish first clear","achievement":"Achievement","arena":"Arena placing","faction":"Faction track","milestone":"Card / tribe milestone","level":"Level track","pack":"Cosmetic pack / skirmish drop","laurels":"Laurel shelf (earned in the Arena)","expedition":"earned in the Expedition: its Level, achievements and monthly Trail Tree (EXPASYNC5L-2)","raid":"A raid that falls"},"slots":[{"id":"avatar","label":"Avatar","category":"avatar","unlock":{"kind":"start"}},{"id":"title","label":"Title","category":"title","unlock":{"kind":"start"}},{"id":"nameEffect","label":"Name effect","category":"name-effect","unlock":{"kind":"start"}},{"id":"banner","label":"Banner","category":"banner","unlock":{"kind":"start"}},{"id":"border","label":"Border","category":"border","unlock":{"kind":"start"}},{"id":"decor1","label":"Decor 1 (top left)","category":"decor","unlock":{"kind":"start"}},{"id":"decor2","label":"Decor 2 (top right)","category":"decor","unlock":{"kind":"mapClear","map":10}},{"id":"decor3","label":"Decor 3 (bottom left)","category":"decor","unlock":{"kind":"mapClear","map":20}},{"id":"pet1","label":"Pet 1 (bottom right, on the border)","category":"pet","unlock":{"kind":"start"}}],"proposedSlots":[{"id":"showcase","label":"Showcase card","category":null,"pick":"an owned card, drawn with its worn skin and foil","unlock":{"kind":"mapClear","map":3},"note":"no catalogue items; PERSONAL4 may build it"}],"slotRules":{"decorSharedPool":true,"sameDecorTwice":false,"petNaturalAnimalsUntilMap":40,"petAnimation":"2-frame sprite or CSS bob, one idle every 4-8 s, still under reduced motion and Effects Low","maxAnimatedOnProfile":4,"safeZones":"no decor over the name, title chip or badge row (390 px phone)"},"badgeSlots":[{"slots":1,"unlock":{"kind":"start"}},{"slots":2,"unlock":{"kind":"mapClear","map":3}},{"slots":3,"unlock":{"kind":"mapClear","map":6}},{"slots":4,"unlock":{"kind":"mapClear","map":10}},{"slots":5,"unlock":{"kind":"mapClear","map":15}},{"slots":6,"unlock":{"kind":"mapClear","map":20}},{"slots":7,"unlock":{"kind":"mapClear","map":30}},{"slots":8,"unlock":{"kind":"achievement","achievement":"Complete the Codex (own 200 cards)","id":"collector_200"}}],"profileUnlocks":{"collectionLevel":{"unlock":{"kind":"mapClear","map":7},"note":"the Codex pickup map; shows the CODEX3 collection level and a small bar"},"statLineSlots":[{"lines":1,"unlock":{"kind":"mapClear","map":2}},{"lines":2,"unlock":{"kind":"mapClear","map":8}},{"lines":3,"unlock":{"kind":"mapClear","map":15}},{"lines":4,"unlock":{"kind":"mapClear","map":25}}],"stats":[{"id":"wins","label":"Wins","unlock":{"kind":"mapClear","map":2},"counter":"wins","retroactive":true},{"id":"highestMap","label":"Highest map","unlock":{"kind":"mapClear","map":2},"counter":"derived from cleared maps","retroactive":true},{"id":"favouriteCard","label":"Favourite card","unlock":{"kind":"mapClear","map":5},"counter":"cardUse","retroactive":false},{"id":"damageDone","label":"Damage done","unlock":{"kind":"mapClear","map":8},"counter":"damageDone","retroactive":false},{"id":"damageTaken","label":"Damage taken","unlock":{"kind":"mapClear","map":8},"counter":"damageTaken","retroactive":false},{"id":"arenaRating","label":"Arena rating","unlock":{"kind":"arena","detail":"reach Sapling rank (Map 10)","rank":"sapling","map":10},"counter":"existing rating","retroactive":true},{"id":"bestStreak","label":"Best win streak","unlock":{"kind":"achievement","achievement":"Hot Streak (win 5 in a row)","id":"streak_5"},"counter":"bestStreak","retroactive":false},{"id":"favouriteTribe","label":"Favourite tribe","unlock":{"kind":"mapClear","map":15},"counter":"tribeWins","retroactive":false},{"id":"biggestHit","label":"Biggest hit","unlock":{"kind":"mapClear","map":18},"counter":"biggestHit","retroactive":false},{"id":"flawlessWins","label":"Flawless wins (bramble untouched)","unlock":{"kind":"mapClear","map":20},"counter":"flawlessWins","retroactive":false}],"countedIn":"road, skirmish, PvP, Arena, Async; not Practice or Sandbox","privacy":"each shown line is the player's pick; rivals see only picked lines; default picks: Wins, Highest map"},"categories":{"card-skin":{"group":"cards","title":"Card skins (S1-S3, one card each)","glyph":"🃏","legacyField":null,"items":[{"id":"card-skin:house-cat-hearth-glow","name":"House Cat: Hearth Glow","rarity":"common","source":{"kind":"mapClear","detail":""},"map":0,"mapName":"Bramblewood Outskirts","tier":"S1","glyph":"🃏","card":"house-cat","fx":"glow"},{"id":"card-skin:hedgehog-scout-dew-sparkle","name":"Hedgehog Scout: Dew Sparkle","rarity":"uncommon","source":{"kind":"skirmish","detail":"the fight that pays Hedgehog Scout"},"map":1,"mapName":"Thistlewood","tier":"S1","glyph":"🃏","card":"hedgehog-scout","fx":"dew"},{"id":"card-skin:peregrine-stooper-stoop-lines","name":"Peregrine Falcon: Stoop Lines","rarity":"uncommon","source":{"kind":"bossFirst","detail":""},"map":5,"mapName":"Gannet Cliffs","tier":"S1","glyph":"🃏","card":"peregrine-stooper","fx":"lines"},{"id":"card-skin:old-snapjaw-swamp-mist","name":"Old Snapjaw: Swamp Mist","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":7,"mapName":"Gatorback Swamp","tier":"S2","glyph":"🃏","card":"old-snapjaw","fx":"mist"},{"id":"card-skin:barn-owl-moonlit-hush","name":"Barn Owl: Moonlit Hush","rarity":"rare","source":{"kind":"skirmish","detail":"the fight that pays Barn Owl"},"map":12,"mapName":"The Old Bramble","tier":"S2","glyph":"🃏","card":"ent","fx":"moon"},{"id":"card-skin:reef-admiral-current","name":"Reef Admiral: Current","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":15,"mapName":"Coral Current","tier":"S2","glyph":"🃏","card":"reef-admiral","fx":"bubbles"},{"id":"card-skin:quicksand-queen-sandfall","name":"Quicksand Queen: Sandfall","rarity":"superrare","source":{"kind":"bossFirst","detail":"act 1 finale"},"map":20,"mapName":"The Pale Desert","tier":"S2","glyph":"🃏","card":"quicksand-queen","fx":"sand"},{"id":"card-skin:wolfsbane-alpha-howling-moon","name":"Wolfsbane Alpha: Howling Moon","rarity":"epic","source":{"kind":"bossFirst","detail":""},"map":22,"mapName":"Wolfsbane Tundra","tier":"S2","glyph":"🃏","card":"wolfsbane-alpha","fx":"moonrise"},{"id":"card-skin:golden-eagle-sky-sovereign","name":"Golden Eagle: Sky Sovereign","rarity":"heroic","source":{"kind":"bossFirst","detail":"the ART18 eagle; SKINS1-4"},"map":25,"mapName":"Eyrie Heights","tier":"S3","glyph":"🃏","card":"golden-eagle-diver","fx":"lines","artTodo":"PERSONAL6"},{"id":"card-skin:thunder-lizard-storm-scales","name":"Thunder Lizard: Storm Scales","rarity":"epic","source":{"kind":"skirmish","detail":"the fight that pays Thunder Lizard"},"map":31,"mapName":"Eye of the Volcano","tier":"S2","glyph":"🃏","card":"thunder-lizard","fx":"storm"},{"id":"card-skin:snow-leopard-whiteout","name":"Highland Snow Leopard: Whiteout","rarity":"heroic","source":{"kind":"milestone","detail":"win 25 fights with it in your deck"},"map":26,"mapName":"Edelweiss Meadow","tier":"S2","glyph":"🃏","card":"snow-leopard","fx":"snow"},{"id":"card-skin:the-bushmaster-jungle-shadow","name":"The Bushmaster: Jungle Shadow","rarity":"unique","source":{"kind":"bossFirst","detail":"after the eagle is measured (SKINS1-4)"},"map":40,"mapName":"Deep Jungle 4","tier":"S3","glyph":"🃏","card":"the-bushmaster","fx":"leaves","artTodo":"PERSONAL6"}]},"foil":{"group":"cards","title":"Foil finishes (any foil copy, or any copy at Level 5+)","glyph":"✨","legacyField":null,"items":[{"id":"foil:pearl","name":"Pearl","rarity":"common","source":{"kind":"default","detail":"the foil look of Rare-Super Rare cards today"},"map":0,"mapName":"Bramblewood Outskirts","glyph":"✨","finish":"pearl"},{"id":"foil:rainbow","name":"Rainbow","rarity":"common","source":{"kind":"default","detail":"the foil look of Epic and up today"},"map":0,"mapName":"Bramblewood Outskirts","glyph":"✨","finish":"rainbow"},{"id":"foil:sakura","name":"Sakura","rarity":"uncommon","source":{"kind":"mapClear","detail":""},"map":2,"mapName":"Clovermead","glyph":"✨","finish":"sakura"},{"id":"foil:cards-of-old","name":"Cards of Old","rarity":"uncommon","source":{"kind":"achievement","detail":"Card Collector (own 50 cards)","achievement":"collector_50"},"map":3,"mapName":"The Long Grass","glyph":"✨","finish":"old"},{"id":"foil:prism","name":"Prism","rarity":"rare","source":{"kind":"achievement","detail":"Hot Streak (win 5 in a row)","achievement":"streak_5"},"map":6,"mapName":"Lilypad Reach","glyph":"✨","finish":"prism"},{"id":"foil:etched","name":"Etched","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":10,"mapName":"Briar Garden","glyph":"✨","finish":"etched"},{"id":"foil:frostglass","name":"Frostglass","rarity":"veryrare","source":{"kind":"mapClear","detail":""},"map":16,"mapName":"The Open Blue","glyph":"✨","finish":"ice"},{"id":"foil:ember","name":"Ember","rarity":"superrare","source":{"kind":"achievement","detail":"clear Map 20 with no lost fight there","achievement":null},"map":20,"mapName":"The Pale Desert","glyph":"✨","finish":"ember"},{"id":"foil:aurora","name":"Aurora","rarity":"veryrare","source":{"kind":"mapClear","detail":""},"map":23,"mapName":"The Ice Hollow","glyph":"✨","finish":"aurora"},{"id":"foil:molten-gold","name":"Molten Gold","rarity":"heroic","source":{"kind":"bossFirst","detail":""},"map":30,"mapName":"The Basalt Steps","glyph":"✨","finish":"molten"},{"id":"foil:gilt","name":"Gilt","rarity":"superrare","source":{"kind":"milestone","detail":"your first card at Level 7"},"map":40,"mapName":"Deep Jungle 4","glyph":"✨","finish":"gold"},{"id":"foil:galaxy-moonlit","name":"Galaxy","rarity":"unique","source":{"kind":"achievement","detail":"Easter-egg chase: find 3 Easter eggs","achievement":null},"map":33,"mapName":"Caves & Alcoves","glyph":"✨","finish":"galaxy"}]},"arrival":{"group":"cards","title":"Arrival (your units' play animation)","glyph":"💫","legacyField":null,"items":[{"id":"arrival:plain-drop","name":"Plain Drop","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"💫"},{"id":"arrival:leaf-swirl","name":"Leaf Swirl","rarity":"common","source":{"kind":"pack","detail":""},"map":3,"mapName":"The Long Grass","naturalMap":1,"glyph":"💫"},{"id":"arrival:dust-puff","name":"Dust Puff","rarity":"uncommon","source":{"kind":"achievement","detail":"Into the Wilds (clear 5 fights)","achievement":"conquest_5"},"map":2,"mapName":"Clovermead","glyph":"💫"},{"id":"arrival:puddle-splash","name":"Puddle Splash","rarity":"uncommon","source":{"kind":"skirmish","detail":"a Pebble Beach fight"},"map":4,"mapName":"Pebble Beach","glyph":"💫"},{"id":"arrival:feather-drift","name":"Feather Drift","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":5,"mapName":"Gannet Cliffs","glyph":"💫"},{"id":"arrival:firefly-ring","name":"Firefly Ring","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":9,"mapName":"The Morel Hollow","glyph":"💫"},{"id":"arrival:bubble-rise","name":"Bubble Rise","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":15,"mapName":"Coral Current","glyph":"💫"},{"id":"arrival:sandburst","name":"Sandburst","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":19,"mapName":"The Singing Dunes","glyph":"💫"},{"id":"arrival:snow-flurry","name":"Snow Flurry","rarity":"veryrare","source":{"kind":"mapClear","detail":""},"map":23,"mapName":"The Ice Hollow","glyph":"💫"},{"id":"arrival:ember-rise","name":"Ember Rise","rarity":"epic","source":{"kind":"bossFirst","detail":""},"map":29,"mapName":"Ashen Spurn","glyph":"💫"},{"id":"arrival:crystal-chime","name":"Crystal Chime","rarity":"heroic","source":{"kind":"bossFirst","detail":""},"map":34,"mapName":"The Glimmer Depths","glyph":"💫"}]},"farewell":{"group":"cards","title":"Farewell (your units' death animation)","glyph":"🍂","legacyField":null,"items":[{"id":"farewell:fade","name":"Fade","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🍂"},{"id":"farewell:petal-scatter","name":"Petal Scatter","rarity":"common","source":{"kind":"mapClear","detail":""},"map":2,"mapName":"Clovermead","glyph":"🍂"},{"id":"farewell:leaf-fall","name":"Leaf Fall","rarity":"uncommon","source":{"kind":"achievement","detail":"First Victory","achievement":"first_win"},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🍂"},{"id":"farewell:feather-puff","name":"Feather Puff","rarity":"uncommon","source":{"kind":"skirmish","detail":"a Gannet Cliffs fight"},"map":5,"mapName":"Gannet Cliffs","glyph":"🍂"},{"id":"farewell:mud-sink","name":"Mud Sink","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":7,"mapName":"Gatorback Swamp","glyph":"🍂"},{"id":"farewell:spore-puff","name":"Spore Puff","rarity":"rare","source":{"kind":"skirmish","detail":"a Morel Hollow fight"},"map":9,"mapName":"The Morel Hollow","glyph":"🍂"},{"id":"farewell:ink-cloud","name":"Ink Cloud","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":14,"mapName":"The Sea Grotto","glyph":"🍂"},{"id":"farewell:frost-shatter","name":"Frost Shatter","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":24,"mapName":"Frostfen","glyph":"🍂"},{"id":"farewell:ash-drift","name":"Ash Drift","rarity":"epic","source":{"kind":"bossFirst","detail":""},"map":30,"mapName":"The Basalt Steps","glyph":"🍂"},{"id":"farewell:glow-moss-motes","name":"Glow-moss Motes","rarity":"heroic","source":{"kind":"bossFirst","detail":""},"map":38,"mapName":"Deep Jungle 2","glyph":"🍂"}]},"card-back":{"group":"cards","title":"Card backs","glyph":"🎴","legacyField":null,"items":[{"id":"card-back:acorn-weave","name":"Acorn Weave","rarity":"common","source":{"kind":"default","detail":"today's unit back"},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🎴"},{"id":"card-back:clover-patch","name":"Clover Patch","rarity":"common","source":{"kind":"pack","detail":""},"map":3,"mapName":"The Long Grass","naturalMap":2,"glyph":"🎴","artTodo":"PERSONAL6"},{"id":"card-back:driftwood","name":"Driftwood","rarity":"uncommon","source":{"kind":"pack","detail":""},"map":6,"mapName":"Lilypad Reach","naturalMap":4,"glyph":"🎴","artTodo":"PERSONAL6"},{"id":"card-back:feather-quilt","name":"Feather Quilt","rarity":"uncommon","source":{"kind":"skirmish","detail":"a Gannet Cliffs fight"},"map":5,"mapName":"Gannet Cliffs","glyph":"🎴","artTodo":"PERSONAL6"},{"id":"card-back:bramble-knot","name":"Bramble Knot","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":12,"mapName":"The Old Bramble","glyph":"🎴","artTodo":"PERSONAL6"},{"id":"card-back:faction-crest-otters-hummingbirds","name":"Faction Crest","rarity":"rare","source":{"kind":"faction","detail":"your side's track, Map 14 band end"},"map":14,"mapName":"The Sea Grotto","glyph":"🎴","artTodo":"PERSONAL6"},{"id":"card-back:coral-lace","name":"Coral Lace","rarity":"rare","source":{"kind":"pack","detail":""},"map":18,"mapName":"The Canopy","naturalMap":16,"glyph":"🎴","artTodo":"PERSONAL6"},{"id":"card-back:pale-sun-seal","name":"Pale Sun Seal","rarity":"superrare","source":{"kind":"achievement","detail":"clear every side map of Maps 0-20","achievement":null},"map":20,"mapName":"The Pale Desert","glyph":"🎴","artTodo":"PERSONAL6"},{"id":"card-back:aurora-pines","name":"Aurora Pines","rarity":"veryrare","source":{"kind":"pack","detail":""},"map":24,"mapName":"Frostfen","naturalMap":22,"glyph":"🎴","artTodo":"PERSONAL6"},{"id":"card-back:obsidian-seal","name":"Obsidian Seal","rarity":"heroic","source":{"kind":"bossFirst","detail":"the world boss"},"map":32,"mapName":"The Sundered Peak","glyph":"🎴","artTodo":"PERSONAL6"},{"id":"card-back:starwood-crest","name":"Starwood Crest","rarity":"unique","source":{"kind":"arena","detail":"reach Starwood rank (Map 30 cleared)"},"map":30,"mapName":"The Basalt Steps","glyph":"🎴","artTodo":"PERSONAL6"},{"id":"card-back:folded-map","name":"Folded Map","rarity":"rare","glyph":"🎴","source":{"kind":"expedition","from":"level","level":25,"detail":"Expedition Level 25"},"artTodo":true},{"id":"card-back:caravan-canvas","name":"Caravan Canvas","rarity":"veryrare","glyph":"🎴","source":{"kind":"expedition","from":"level","level":55,"detail":"Expedition Level 55"},"artTodo":true},{"id":"card-back:night-caravan","name":"Night Caravan","rarity":"epic","glyph":"🎴","source":{"kind":"expedition","from":"level","level":75,"detail":"Expedition Level 75"},"artTodo":true,"announce":true},{"id":"card-back:five-lanterns","name":"Five Lanterns","rarity":"epic","glyph":"🎴","source":{"kind":"expedition","from":"achievement","achievement":"clear5","detail":"Expedition achievement: Five Lanterns Lit"},"artTodo":true}]},"board-frame":{"group":"board","title":"Board frames (ART19 materials)","glyph":"🖼️","legacyField":null,"items":[{"id":"board-frame:wood","name":"Wood","rarity":"common","source":{"kind":"mapClear","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🖼️"},{"id":"board-frame:brick","name":"Brick","rarity":"common","source":{"kind":"mapClear","detail":""},"map":3,"mapName":"The Long Grass","glyph":"🖼️"},{"id":"board-frame:sandy-beach","name":"Sandy Beach","rarity":"common","source":{"kind":"mapClear","detail":""},"map":4,"mapName":"Pebble Beach","glyph":"🖼️"},{"id":"board-frame:feather","name":"Feather","rarity":"uncommon","source":{"kind":"mapClear","detail":""},"map":5,"mapName":"Gannet Cliffs","glyph":"🖼️"},{"id":"board-frame:thorn","name":"Thorn","rarity":"uncommon","source":{"kind":"mapClear","detail":""},"map":10,"mapName":"Briar Garden","glyph":"🖼️"},{"id":"board-frame:coral","name":"Coral","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":15,"mapName":"Coral Current","glyph":"🖼️"},{"id":"board-frame:bone","name":"Bone","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":20,"mapName":"The Pale Desert","glyph":"🖼️"},{"id":"board-frame:pine-bark","name":"Pine Bark","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":21,"mapName":"The Pinewood Taiga","glyph":"🖼️"},{"id":"board-frame:ice","name":"Ice","rarity":"veryrare","source":{"kind":"mapClear","detail":""},"map":23,"mapName":"The Ice Hollow","glyph":"🖼️"},{"id":"board-frame:obsidian","name":"Obsidian","rarity":"epic","source":{"kind":"bossFirst","detail":""},"map":31,"mapName":"Eye of the Volcano","glyph":"🖼️"},{"id":"board-frame:glow-moss","name":"Glow Moss","rarity":"heroic","source":{"kind":"bossFirst","detail":""},"map":36,"mapName":"The Deep Dark","glyph":"🖼️"},{"id":"board-frame:gold","name":"Gold","rarity":"unique","source":{"kind":"arena","detail":"1st place in an Arena 20 lobby (Map 30 cleared)"},"map":30,"mapName":"The Basalt Steps","glyph":"🖼️"},{"id":"board-frame:curio-cabinet","name":"Curio Cabinet","rarity":"rare","glyph":"🖼️","source":{"kind":"expedition","from":"achievement","achievement":"relics12","detail":"Expedition achievement: Magpie"},"artTodo":true}]},"battlefield":{"group":"board","title":"Battlefields (ART19 floors)","glyph":"🏞️","legacyField":null,"items":[{"id":"battlefield:outskirts-meadow","name":"Outskirts Meadow","rarity":"common","source":{"kind":"mapClear","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🏞️"},{"id":"battlefield:storm-clover","name":"Storm Clover","rarity":"uncommon","source":{"kind":"bossFirst","detail":""},"map":2,"mapName":"Clovermead","glyph":"🏞️"},{"id":"battlefield:rock-pool","name":"Rock Pool","rarity":"uncommon","source":{"kind":"bossFirst","detail":""},"map":4,"mapName":"Pebble Beach","glyph":"🏞️"},{"id":"battlefield:thorn-corridor","name":"Thorn Corridor","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":10,"mapName":"Briar Garden","glyph":"🏞️"},{"id":"battlefield:coral-shelf","name":"Coral Shelf","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":15,"mapName":"Coral Current","glyph":"🏞️"},{"id":"battlefield:glass-sand","name":"Glass Sand","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":19,"mapName":"The Singing Dunes","glyph":"🏞️"},{"id":"battlefield:pale-desert-at-dusk","name":"Pale Desert at Dusk","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":20,"mapName":"The Pale Desert","glyph":"🏞️"},{"id":"battlefield:wolfsbane-snowfield","name":"Wolfsbane Snowfield","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":22,"mapName":"Wolfsbane Tundra","glyph":"🏞️"},{"id":"battlefield:eyrie-ledge","name":"Eyrie Ledge","rarity":"veryrare","source":{"kind":"mapClear","detail":""},"map":25,"mapName":"Eyrie Heights","glyph":"🏞️"},{"id":"battlefield:eye-of-the-volcano","name":"Eye of the Volcano","rarity":"epic","source":{"kind":"bossFirst","detail":""},"map":31,"mapName":"Eye of the Volcano","glyph":"🏞️"},{"id":"battlefield:the-deep-dark","name":"The Deep Dark","rarity":"heroic","source":{"kind":"bossFirst","detail":""},"map":36,"mapName":"The Deep Dark","glyph":"🏞️"},{"id":"battlefield:temple-steps","name":"Temple Steps","rarity":"unique","source":{"kind":"bossFirst","detail":""},"map":40,"mapName":"Deep Jungle 4","glyph":"🏞️"}]},"bramble-look":{"group":"board","title":"Bramble looks (dressing on your bramble)","glyph":"🌿","legacyField":null,"items":[{"id":"bramble-look:bare-bramble","name":"Bare Bramble","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🌿"},{"id":"bramble-look:ivy-wrap","name":"Ivy Wrap","rarity":"common","source":{"kind":"mapClear","detail":""},"map":1,"mapName":"Thistlewood","glyph":"🌿","artTodo":"PERSONAL6"},{"id":"bramble-look:lantern-string","name":"Lantern String","rarity":"uncommon","source":{"kind":"mapClear","detail":""},"map":3,"mapName":"The Long Grass","glyph":"🌿","artTodo":"PERSONAL6"},{"id":"bramble-look:shell-garland","name":"Shell Garland","rarity":"uncommon","source":{"kind":"skirmish","detail":"a Pebble Beach fight"},"map":4,"mapName":"Pebble Beach","glyph":"🌿","artTodo":"PERSONAL6"},{"id":"bramble-look:lily-crown","name":"Lily Crown","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":6,"mapName":"Lilypad Reach","glyph":"🌿","artTodo":"PERSONAL6"},{"id":"bramble-look:mushroom-ring","name":"Mushroom Ring","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":9,"mapName":"The Morel Hollow","glyph":"🌿","artTodo":"PERSONAL6"},{"id":"bramble-look:kelp-banners","name":"Kelp Banners","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":13,"mapName":"Mangrove Shallows","glyph":"🌿","artTodo":"PERSONAL6"},{"id":"bramble-look:faction-pennant-otters-hummingbirds","name":"Faction Pennant","rarity":"rare","source":{"kind":"faction","detail":"your side's track, Map 14 band end"},"map":14,"mapName":"The Sea Grotto","glyph":"🌿","artTodo":"PERSONAL6"},{"id":"bramble-look:sunbleached","name":"Sunbleached","rarity":"superrare","source":{"kind":"achievement","detail":"win a Pale Desert fight with your bramble untouched","achievement":null},"map":20,"mapName":"The Pale Desert","glyph":"🌿","artTodo":"PERSONAL6"},{"id":"bramble-look:frost-rimed","name":"Frost-rimed","rarity":"veryrare","source":{"kind":"mapClear","detail":""},"map":23,"mapName":"The Ice Hollow","glyph":"🌿","artTodo":"PERSONAL6"},{"id":"bramble-look:eagle-perch","name":"Eagle Perch","rarity":"epic","source":{"kind":"bossFirst","detail":""},"map":26,"mapName":"Edelweiss Meadow","glyph":"🌿","artTodo":"PERSONAL6"},{"id":"bramble-look:glowcap-grove","name":"Glowcap Grove","rarity":"heroic","source":{"kind":"bossFirst","detail":""},"map":39,"mapName":"Deep Jungle 3","glyph":"🌿","artTodo":"PERSONAL6"}]},"lane-pip":{"group":"board","title":"Lane pips (empty-slot marks on your side)","glyph":"🔘","legacyField":null,"items":[{"id":"lane-pip:plain-dot","name":"Plain Dot","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🔘"},{"id":"lane-pip:acorn","name":"Acorn","rarity":"common","source":{"kind":"achievement","detail":"First Victory","achievement":"first_win"},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🔘"},{"id":"lane-pip:clover","name":"Clover","rarity":"uncommon","source":{"kind":"mapClear","detail":""},"map":2,"mapName":"Clovermead","glyph":"🔘"},{"id":"lane-pip:paw-print","name":"Paw Print","rarity":"uncommon","source":{"kind":"skirmish","detail":"the fight that pays Border Collie"},"map":3,"mapName":"The Long Grass","glyph":"🔘"},{"id":"lane-pip:pebble","name":"Pebble","rarity":"common","source":{"kind":"mapClear","detail":""},"map":4,"mapName":"Pebble Beach","glyph":"🔘"},{"id":"lane-pip:lily-pad","name":"Lily Pad","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":6,"mapName":"Lilypad Reach","glyph":"🔘"},{"id":"lane-pip:starfish","name":"Starfish","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":15,"mapName":"Coral Current","glyph":"🔘"},{"id":"lane-pip:sun-disc","name":"Sun Disc","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":17,"mapName":"Savanna Reaches","glyph":"🔘"},{"id":"lane-pip:snowflake","name":"Snowflake","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":22,"mapName":"Wolfsbane Tundra","glyph":"🔘"},{"id":"lane-pip:ember","name":"Ember","rarity":"veryrare","source":{"kind":"mapClear","detail":""},"map":29,"mapName":"Ashen Spurn","glyph":"🔘"},{"id":"lane-pip:crystal","name":"Crystal","rarity":"epic","source":{"kind":"bossFirst","detail":""},"map":34,"mapName":"The Glimmer Depths","glyph":"🔘"}]},"trigger-plate":{"group":"board","title":"Trigger-pip plates (the plate behind the trigger emoji)","glyph":"🔶","legacyField":null,"items":[{"id":"trigger-plate:round","name":"Round","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🔶"},{"id":"trigger-plate:leaf","name":"Leaf","rarity":"common","source":{"kind":"mapClear","detail":""},"map":1,"mapName":"Thistlewood","glyph":"🔶"},{"id":"trigger-plate:shell","name":"Shell","rarity":"uncommon","source":{"kind":"mapClear","detail":""},"map":4,"mapName":"Pebble Beach","glyph":"🔶"},{"id":"trigger-plate:badge","name":"Badge","rarity":"uncommon","source":{"kind":"achievement","detail":"Campaign Cleared (fully clear a map)","achievement":"conquest_map"},"map":6,"mapName":"Lilypad Reach","glyph":"🔶"},{"id":"trigger-plate:gem","name":"Gem","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":11,"mapName":"The Redwood Deep","glyph":"🔶"},{"id":"trigger-plate:bramble-ring","name":"Bramble Ring","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":12,"mapName":"The Old Bramble","glyph":"🔶"},{"id":"trigger-plate:sun","name":"Sun","rarity":"veryrare","source":{"kind":"mapClear","detail":""},"map":18,"mapName":"The Canopy","glyph":"🔶"},{"id":"trigger-plate:snow-crystal","name":"Snow Crystal","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":24,"mapName":"Frostfen","glyph":"🔶"},{"id":"trigger-plate:feather","name":"Feather","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":27,"mapName":"The Quiet Summit","glyph":"🔶"},{"id":"trigger-plate:obsidian","name":"Obsidian","rarity":"epic","source":{"kind":"bossFirst","detail":""},"map":32,"mapName":"The Sundered Peak","glyph":"🔶"}]},"tribe-flourish":{"group":"units","title":"Tribe flourishes (3+ of a tribe on your side)","glyph":"🎊","legacyField":null,"items":[{"id":"tribe-flourish:hummingbird-murmuration","name":"Hummingbird Murmuration","rarity":"uncommon","source":{"kind":"faction","detail":"Hummingbird track, first band"},"map":1,"mapName":"Thistlewood","glyph":"🎊"},{"id":"tribe-flourish:otter-ripples","name":"Otter Ripples","rarity":"uncommon","source":{"kind":"faction","detail":"Otter track, first band"},"map":1,"mapName":"Thistlewood","glyph":"🎊"},{"id":"tribe-flourish:frog-lily-pads","name":"Frog Lily Pads","rarity":"rare","source":{"kind":"milestone","detail":"win with 3 frogs on your side"},"map":6,"mapName":"Lilypad Reach","glyph":"🎊"},{"id":"tribe-flourish:ant-march","name":"Ant March","rarity":"common","source":{"kind":"milestone","detail":"win with 3 ants on your side"},"map":7,"mapName":"Gatorback Swamp","glyph":"🎊"},{"id":"tribe-flourish:bee-hex-glow","name":"Bee Hex Glow","rarity":"uncommon","source":{"kind":"milestone","detail":"win with 3 bees on your side"},"map":9,"mapName":"The Morel Hollow","glyph":"🎊"},{"id":"tribe-flourish:owl-eyes","name":"Owl Eyes","rarity":"rare","source":{"kind":"milestone","detail":"win with 3 owls on your side"},"map":11,"mapName":"The Redwood Deep","glyph":"🎊"},{"id":"tribe-flourish:grand-murmuration-bubble-parade","name":"Grand Murmuration / Bubble Parade","rarity":"superrare","source":{"kind":"faction","detail":"your side's track, last step on Map 20"},"map":20,"mapName":"The Pale Desert","glyph":"🎊"},{"id":"tribe-flourish:wolf-howl","name":"Wolf Howl","rarity":"epic","source":{"kind":"milestone","detail":"win with 3 wolves on your side"},"map":22,"mapName":"Wolfsbane Tundra","glyph":"🎊"},{"id":"tribe-flourish:bat-flutter","name":"Bat Flutter","rarity":"veryrare","source":{"kind":"milestone","detail":"win with 3 bats on your side"},"map":33,"mapName":"Caves & Alcoves","glyph":"🎊"},{"id":"tribe-flourish:spider-silk","name":"Spider Silk","rarity":"heroic","source":{"kind":"milestone","detail":"win with 3 spiders on your side"},"map":34,"mapName":"The Glimmer Depths","glyph":"🎊"}]},"avatar":{"group":"profile","title":"Avatars (character)","glyph":"🙂","legacyField":"character","items":[{"id":"avatar:otter-hummingbird-mouse","name":"Faction Animal","rarity":"common","source":{"kind":"default","detail":"today, by faction"},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🦦","legacy":null},{"id":"avatar:hare","name":"Hare","rarity":"uncommon","source":{"kind":"mapClear","detail":""},"map":1,"mapName":"Thistlewood","glyph":"🐇","legacy":"hare"},{"id":"avatar:beaver","name":"Beaver","rarity":"uncommon","source":{"kind":"skirmish","detail":"the fight that pays Lodge Engineer"},"map":6,"mapName":"Lilypad Reach","glyph":"🦫","legacy":"beaver"},{"id":"avatar:frog","name":"Frog","rarity":"common","source":{"kind":"mapClear","detail":""},"map":7,"mapName":"Gatorback Swamp","glyph":"🐸","legacy":"frog"},{"id":"avatar:owl","name":"Owl","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":12,"mapName":"The Old Bramble","glyph":"🦉","legacy":"owl"},{"id":"avatar:octopus","name":"Octopus","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":14,"mapName":"The Sea Grotto","glyph":"🐙","legacy":"octopus"},{"id":"avatar:lion","name":"Lion","rarity":"veryrare","source":{"kind":"mapClear","detail":"act 1 finale"},"map":20,"mapName":"The Pale Desert","glyph":"🦁","legacy":"lion"},{"id":"avatar:fox","name":"Fox","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":22,"mapName":"Wolfsbane Tundra","glyph":"🦊","legacy":"fox"},{"id":"avatar:eagle","name":"Eagle","rarity":"epic","source":{"kind":"bossFirst","detail":""},"map":25,"mapName":"Eyrie Heights","glyph":"🦅","legacy":"eagle"},{"id":"avatar:hedgehog","name":"Hedgehog","rarity":"veryrare","source":{"kind":"mapClear","detail":""},"map":29,"mapName":"Ashen Spurn","glyph":"🦔","legacy":"hedgehog"},{"id":"avatar:dragon","name":"Dragon","rarity":"epic","source":{"kind":"mapClear","detail":""},"map":32,"mapName":"The Sundered Peak","glyph":"🐉","legacy":"dragon"},{"id":"avatar:jaguar","name":"Jaguar","rarity":"unique","source":{"kind":"achievement","detail":"clear every main map of 21-40","achievement":null},"map":40,"mapName":"Deep Jungle 4","glyph":"🐆","legacy":"jaguar"},{"id":"avatar:road-rat","name":"Road Rat","rarity":"common","glyph":"🐀","source":{"kind":"expedition","from":"level","level":5,"detail":"Expedition Level 5"},"legacy":"road-rat"},{"id":"avatar:badger-pathfinder","name":"Badger Pathfinder","rarity":"rare","glyph":"🦡","source":{"kind":"expedition","from":"level","level":24,"detail":"Expedition Level 24"},"legacy":"badger-pathfinder"},{"id":"avatar:snail-pilgrim","name":"Snail Pilgrim","rarity":"veryrare","glyph":"🐌","source":{"kind":"expedition","from":"level","level":52,"detail":"Expedition Level 52"},"legacy":"snail-pilgrim"},{"id":"avatar:raccoon-rummager","name":"Raccoon Rummager","rarity":"epic","glyph":"🦝","source":{"kind":"expedition","from":"level","level":74,"detail":"Expedition Level 74"},"legacy":"raccoon-rummager"}]},"title":{"group":"profile","title":"Titles (chip) and name words","glyph":"🏷️","legacyField":"title","items":[{"id":"title:newcomer","name":"Newcomer","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🏷️","legacy":"newcomer"},{"id":"title:skirmisher","name":"Skirmisher","rarity":"common","source":{"kind":"achievement","detail":"First Victory","achievement":"first_win"},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🏷️","legacy":"skirmisher"},{"id":"title:trailblazer","name":"Trailblazer","rarity":"common","source":{"kind":"mapClear","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🏷️","legacy":"trailblazer"},{"id":"title:collector","name":"Collector","rarity":"uncommon","source":{"kind":"achievement","detail":"own 50 cards","achievement":"collector_50"},"map":3,"mapName":"The Long Grass","glyph":"🏷️","legacy":"collector"},{"id":"title:name-words","name":"Name words","rarity":"uncommon","source":{"kind":"mapClear","detail":"as UI16 today (maps, level, first win, 50 cards)"},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🏷️","legacy":null},{"id":"title:raider","name":"Raider","rarity":"rare","source":{"kind":"arena","detail":"reach Elderwood rank"},"map":10,"mapName":"Briar Garden","glyph":"🏷️","legacy":"raider"},{"id":"title:tidecaller","name":"Tidecaller","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":16,"mapName":"The Open Blue","glyph":"🏷️","legacy":"tidecaller"},{"id":"title:dunewalker","name":"Dunewalker","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":19,"mapName":"The Singing Dunes","glyph":"🏷️","legacy":"dunewalker"},{"id":"title:frostbound","name":"Frostbound","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":24,"mapName":"Frostfen","glyph":"🏷️","legacy":"frostbound"},{"id":"title:champion-of-bramblewood","name":"Champion of Bramblewood","rarity":"epic","source":{"kind":"mapClear","detail":""},"map":32,"mapName":"The Sundered Peak","glyph":"🏷️","legacy":"champion"},{"id":"title:warden-of-the-grove","name":"Warden of the Grove","rarity":"veryrare","source":{"kind":"mapClear","detail":""},"map":33,"mapName":"Caves & Alcoves","glyph":"🏷️","legacy":"warden"},{"id":"title:jungle-whisperer","name":"Jungle Whisperer","rarity":"unique","source":{"kind":"bossFirst","detail":""},"map":40,"mapName":"Deep Jungle 4","glyph":"🏷️","legacy":"jungle-whisperer"},{"id":"title:laurel-bearer","name":"Laurel Bearer","rarity":"uncommon","source":{"kind":"laurels","detail":"Laurels from Arena fights","price":40},"map":11,"mapName":"The Redwood Deep","glyph":"🏷️","legacy":"laurel-bearer"},{"id":"title:briar-victor","name":"Briar Victor","rarity":"rare","source":{"kind":"laurels","detail":"Laurels from Arena fights","price":70},"map":11,"mapName":"The Redwood Deep","glyph":"🏷️","legacy":"briar-victor"},{"id":"title:glade-laureate","name":"Glade Laureate","rarity":"veryrare","source":{"kind":"laurels","detail":"Laurels from Arena fights","price":110},"map":11,"mapName":"The Redwood Deep","glyph":"🏷️","legacy":"glade-laureate"},{"id":"title:day-tripper","name":"Day-Tripper","rarity":"common","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":3,"detail":"Expedition Level 3"},"legacy":"day-tripper"},{"id":"title:puddle-jumper","name":"Puddle Jumper","rarity":"common","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":7,"detail":"Expedition Level 7"},"legacy":"puddle-jumper"},{"id":"title:map-crumpler","name":"Map Crumpler","rarity":"uncommon","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":11,"detail":"Expedition Level 11"},"legacy":"map-crumpler"},{"id":"title:snack-packer","name":"Snack Packer","rarity":"uncommon","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":14,"detail":"Expedition Level 14"},"legacy":"snack-packer"},{"id":"title:signpost-reader","name":"Signpost Reader","rarity":"uncommon","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":17,"detail":"Expedition Level 17"},"legacy":"signpost-reader"},{"id":"title:blister-survivor","name":"Blister Survivor","rarity":"rare","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":21,"detail":"Expedition Level 21"},"legacy":"blister-survivor"},{"id":"title:sock-optimist","name":"Sock Optimist","rarity":"rare","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":26,"detail":"Expedition Level 26"},"legacy":"sock-optimist"},{"id":"title:long-hauler","name":"Long-Hauler","rarity":"rare","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":31,"detail":"Expedition Level 31"},"legacy":"long-hauler"},{"id":"title:campfire-storyteller","name":"Campfire Storyteller","rarity":"rare","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":36,"detail":"Expedition Level 36"},"legacy":"campfire-storyteller"},{"id":"title:trail-cartographer","name":"Trail Cartographer","rarity":"veryrare","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":41,"detail":"Expedition Level 41"},"legacy":"trail-cartographer"},{"id":"title:knows-a-shortcut","name":"Knows a Shortcut","rarity":"veryrare","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":45,"detail":"Expedition Level 45"},"legacy":"knows-a-shortcut"},{"id":"title:halfway-home","name":"Halfway Home","rarity":"veryrare","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":51,"detail":"Expedition Level 51"},"legacy":"halfway-home"},{"id":"title:weatherproof","name":"Weatherproof","rarity":"veryrare","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":56,"detail":"Expedition Level 56"},"legacy":"weatherproof"},{"id":"title:road-folk-royalty","name":"Road-Folk Royalty","rarity":"superrare","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":61,"detail":"Expedition Level 61"},"legacy":"road-folk-royalty"},{"id":"title:never-unpacks","name":"Never Unpacks","rarity":"superrare","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":66,"detail":"Expedition Level 66"},"legacy":"never-unpacks"},{"id":"title:seen-every-weather","name":"Seen Every Weather","rarity":"epic","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":71,"detail":"Expedition Level 71"},"legacy":"seen-every-weather"},{"id":"title:the-long-way-round","name":"The Long Way Round","rarity":"epic","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":76,"detail":"Expedition Level 76"},"legacy":"the-long-way-round"},{"id":"title:trail-elder","name":"Trail Elder","rarity":"heroic","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":81,"detail":"Expedition Level 81"},"legacy":"trail-elder"},{"id":"title:wanderer-of-wanderers","name":"Wanderer of Wanderers","rarity":"heroic","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":85,"detail":"Expedition Level 85"},"legacy":"wanderer-of-wanderers"},{"id":"title:has-walked-everywhere","name":"Has Walked Everywhere","rarity":"heroic","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":91,"detail":"Expedition Level 91"},"legacy":"has-walked-everywhere"},{"id":"title:lantern-road-legend","name":"Lantern Road Legend","rarity":"heroic","glyph":"🏷️","source":{"kind":"expedition","from":"level","level":94,"detail":"Expedition Level 94"},"legacy":"lantern-road-legend"},{"id":"title:homecomer","name":"Homecomer","rarity":"rare","glyph":"🏷️","source":{"kind":"expedition","from":"achievement","achievement":"clear1","detail":"Expedition achievement: Home by Dusk"},"legacy":"homecomer"},{"id":"title:the-wandering-one","name":"The Wandering One","rarity":"unique","glyph":"🏷️","source":{"kind":"expedition","from":"achievement","achievement":"ex-wandering-one","detail":"Expedition achievement: The Wandering One"},"legacy":"the-wandering-one"},{"id":"title:blessed-wanderer","name":"Blessed Wanderer","rarity":"rare","glyph":"🏷️","source":{"kind":"expedition","from":"achievement","achievement":"boons5","detail":"Expedition achievement: Blessed Five"},"legacy":"blessed-wanderer"},{"id":"title:frost-footed","name":"Frost-Footed","rarity":"uncommon","glyph":"🏷️","source":{"kind":"expedition","from":"tree","month":"2027-01","node":"trunk4","detail":"Trail Tree, Hoarfrost Trail"},"legacy":"frost-footed"},{"id":"title:mud-season-veteran","name":"Mud Season Veteran","rarity":"uncommon","glyph":"🏷️","source":{"kind":"expedition","from":"tree","month":"2027-02","node":"trunk4","detail":"Trail Tree, Thaw Season"},"legacy":"mud-season-veteran"},{"id":"title:chorus-croaker","name":"Chorus Croaker","rarity":"uncommon","glyph":"🏷️","source":{"kind":"expedition","from":"tree","month":"2027-03","node":"trunk4","detail":"Trail Tree, Frog Chorus"},"legacy":"chorus-croaker"},{"id":"title:petal-dusted","name":"Petal-Dusted","rarity":"uncommon","glyph":"🏷️","source":{"kind":"expedition","from":"tree","month":"2027-04","node":"trunk4","detail":"Trail Tree, Blossom Drift"},"legacy":"petal-dusted"},{"id":"title:dances-with-mayflies","name":"Dances with Mayflies","rarity":"uncommon","glyph":"🏷️","source":{"kind":"expedition","from":"tree","month":"2027-05","node":"trunk4","detail":"Trail Tree, Mayfly Dance"},"legacy":"dances-with-mayflies"},{"id":"title:midsummer-rambler","name":"Midsummer Rambler","rarity":"uncommon","glyph":"🏷️","source":{"kind":"expedition","from":"tree","month":"2027-06","node":"trunk4","detail":"Trail Tree, Long Light"},"legacy":"midsummer-rambler"},{"id":"title:firefly-catcher","name":"Firefly Catcher","rarity":"uncommon","glyph":"🏷️","source":{"kind":"expedition","from":"tree","month":"2027-07","node":"trunk4","detail":"Trail Tree, Firefly Nights"},"legacy":"firefly-catcher"},{"id":"title:sun-baked","name":"Sun-Baked","rarity":"uncommon","glyph":"🏷️","source":{"kind":"expedition","from":"tree","month":"2027-08","node":"trunk4","detail":"Trail Tree, Dry Grass Wander"},"legacy":"sun-baked"},{"id":"title:conker-champion","name":"Conker Champion","rarity":"uncommon","glyph":"🏷️","source":{"kind":"expedition","from":"tree","month":"2027-09","node":"trunk4","detail":"Trail Tree, Conker Season"},"legacy":"conker-champion"},{"id":"title:briefly-lost-in-fog","name":"Briefly Lost in Fog","rarity":"uncommon","glyph":"🏷️","source":{"kind":"expedition","from":"tree","month":"2027-10","node":"trunk4","detail":"Trail Tree, Lantern Fog"},"legacy":"briefly-lost-in-fog"},{"id":"title:follows-the-geese","name":"Follows the Geese","rarity":"uncommon","glyph":"🏷️","source":{"kind":"expedition","from":"tree","month":"2027-11","node":"trunk4","detail":"Trail Tree, Goose Skein"},"legacy":"follows-the-geese"},{"id":"title:keeper-of-the-hearth","name":"Keeper of the Hearth","rarity":"uncommon","glyph":"🏷️","source":{"kind":"expedition","from":"tree","month":"2027-12","node":"trunk4","detail":"Trail Tree, Hearth and Holly"},"legacy":"keeper-of-the-hearth"},{"id":"title:goliath-slayer","name":"Goliath-Slayer","rarity":"superrare","source":{"kind":"raid","detail":"top 1% of a Goliath that falls"},"map":21,"mapName":"","glyph":"🏷️","legacy":"goliath-slayer"}]},"name-effect":{"group":"profile","title":"Name text effects (TEXTFX1)","glyph":"Aa","legacyField":"nameFx","items":[{"id":"name-effect:plain","name":"Plain","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"Aa","legacy":"plain","fx":null},{"id":"name-effect:gradient-2-colours","name":"Gradient (2 colours)","rarity":"common","source":{"kind":"mapClear","detail":""},"map":2,"mapName":"Clovermead","glyph":"Aa","legacy":"gradient-2-colours","fx":{"kind":"gradient","colors":["#e3b23c","#e17aa8"]}},{"id":"name-effect:jiggle","name":"Jiggle","rarity":"uncommon","source":{"kind":"bossFirst","detail":""},"map":5,"mapName":"Gannet Cliffs","glyph":"Aa","legacy":"jiggle","fx":{"kind":"jiggle"}},{"id":"name-effect:flicker","name":"Flicker","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":9,"mapName":"The Morel Hollow","glyph":"Aa","legacy":"flicker","fx":{"kind":"flicker"}},{"id":"name-effect:gradient-3-colours","name":"Gradient (3 colours)","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":12,"mapName":"The Old Bramble","glyph":"Aa","legacy":"gradient-3-colours","fx":{"kind":"gradient","colors":["#3c9a5f","#2f80ed","#8e5bc9"]}},{"id":"name-effect:shimmer","name":"Shimmer","rarity":"rare","source":{"kind":"achievement","detail":"Bramble Archivist (own 100 cards)","achievement":"collector_100"},"map":15,"mapName":"Coral Current","glyph":"Aa","legacy":"shimmer","fx":{"kind":"gradient","colors":["#c9c9d6","#ffffff","#c9c9d6"]}},{"id":"name-effect:dance","name":"Dance","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":18,"mapName":"The Canopy","glyph":"Aa","legacy":"dance","fx":{"kind":"dance"}},{"id":"name-effect:frost-breath","name":"Frost Breath","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":23,"mapName":"The Ice Hollow","glyph":"Aa","legacy":"frost-breath","fx":{"kind":"gradient","colors":["#79b8c9","#e8f6ff","#2f80ed"]}},{"id":"name-effect:ember-glow","name":"Ember Glow","rarity":"epic","source":{"kind":"bossFirst","detail":""},"map":29,"mapName":"Ashen Spurn","glyph":"Aa","legacy":"ember-glow","fx":{"kind":"flicker","colors":["#ff7a2f"]}},{"id":"name-effect:aurora","name":"Aurora","rarity":"unique","source":{"kind":"arena","detail":"top 3 in ten Arena 20 lobbies (Map 30 cleared)"},"map":30,"mapName":"The Basalt Steps","glyph":"Aa","legacy":"aurora","fx":{"kind":"gradient","colors":["#3cdc9a","#8e5bc9","#2f80ed"]}},{"id":"name-effect:wreath-gold","name":"Wreath Gold","rarity":"uncommon","source":{"kind":"laurels","detail":"Laurels from Arena fights","price":60},"map":11,"mapName":"The Redwood Deep","glyph":"Aa","legacy":"wreath-gold","fx":{"kind":"gradient","colors":["#3c9a5f","#e3b23c"]}},{"id":"name-effect:victors-flicker","name":"Victor's Flicker","rarity":"rare","source":{"kind":"laurels","detail":"Laurels from Arena fights","price":100},"map":11,"mapName":"The Redwood Deep","glyph":"Aa","legacy":"victors-flicker","fx":{"kind":"flicker","colors":["#b7791f"]}},{"id":"name-effect:laurel-dance","name":"Laurel Dance","rarity":"veryrare","source":{"kind":"laurels","detail":"Laurels from Arena fights","price":150},"map":11,"mapName":"The Redwood Deep","glyph":"Aa","legacy":"laurel-dance","fx":{"kind":"dance","colors":["#2f9e5a"]}},{"id":"name-effect:campfire-flicker","name":"Campfire Flicker","rarity":"rare","glyph":"Aa","source":{"kind":"expedition","from":"level","level":22,"detail":"Expedition Level 22"},"fx":{"kind":"flicker","colors":["#ff9f43"]},"legacy":"campfire-flicker"},{"id":"name-effect:trail-dust","name":"Trail Dust","rarity":"veryrare","glyph":"Aa","source":{"kind":"expedition","from":"level","level":53,"detail":"Expedition Level 53"},"fx":{"kind":"gradient","colors":["#c8a46b","#8a6a43","#e3d3a8"]},"legacy":"trail-dust"},{"id":"name-effect:starlit-wander","name":"Starlit Wander","rarity":"heroic","glyph":"Aa","source":{"kind":"expedition","from":"level","level":83,"detail":"Expedition Level 83"},"fx":{"kind":"dance","colors":["#b9c6ff"]},"legacy":"starlit-wander"},{"id":"name-effect:perfect-ten","name":"Perfect Ten","rarity":"epic","glyph":"Aa","source":{"kind":"expedition","from":"achievement","achievement":"ex-ten-for-ten","detail":"Expedition achievement: Ten for Ten"},"fx":{"kind":"dance","colors":["#e3b23c"]},"legacy":"perfect-ten"},{"id":"name-effect:petal-fall","name":"Petal Fall","rarity":"veryrare","glyph":"Aa","source":{"kind":"expedition","from":"tree","month":"2027-04","node":"crown","detail":"Trail Tree, Blossom Drift"},"fx":{"kind":"gradient","colors":["#f4a7c3","#fff0f6","#e17aa8"]},"legacy":"petal-fall"},{"id":"name-effect:harvest-gold","name":"Harvest Gold","rarity":"veryrare","glyph":"Aa","source":{"kind":"expedition","from":"tree","month":"2027-09","node":"crown","detail":"Trail Tree, Conker Season"},"fx":{"kind":"gradient","colors":["#c8792a","#f2c14e","#8a4b1f"]},"legacy":"harvest-gold"}]},"banner":{"group":"profile","title":"Banners (player-card background)","glyph":"🚩","legacyField":"bg","items":[{"id":"banner:meadow","name":"Meadow","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🚩","legacy":"meadow"},{"id":"banner:dusk","name":"Dusk","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🚩","legacy":"dusk"},{"id":"banner:clover-field","name":"Clover Field","rarity":"common","source":{"kind":"mapClear","detail":""},"map":2,"mapName":"Clovermead","glyph":"🚩","legacy":"clover-field"},{"id":"banner:swamp-fog","name":"Swamp Fog","rarity":"uncommon","source":{"kind":"pack","detail":""},"map":9,"mapName":"The Morel Hollow","naturalMap":8,"glyph":"🚩","legacy":"swamp-fog"},{"id":"banner:tide","name":"Tide","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":15,"mapName":"Coral Current","glyph":"🚩","legacy":"tide"},{"id":"banner:desert-mirage","name":"Desert Mirage","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":19,"mapName":"The Singing Dunes","glyph":"🚩","legacy":"desert-mirage"},{"id":"banner:frost","name":"Frost","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":22,"mapName":"Wolfsbane Tundra","glyph":"🚩","legacy":"frost"},{"id":"banner:highland-clouds","name":"Highland Clouds","rarity":"epic","source":{"kind":"bossFirst","detail":""},"map":27,"mapName":"The Quiet Summit","glyph":"🚩","legacy":"highland-clouds"},{"id":"banner:ember","name":"Ember","rarity":"veryrare","source":{"kind":"mapClear","detail":""},"map":29,"mapName":"Ashen Spurn","glyph":"🚩","legacy":"ember"},{"id":"banner:starlight","name":"Starlight","rarity":"epic","source":{"kind":"mapClear","detail":""},"map":32,"mapName":"The Sundered Peak","glyph":"🚩","legacy":"starlight"},{"id":"banner:crystal-cavern","name":"Crystal Cavern","rarity":"heroic","source":{"kind":"bossFirst","detail":""},"map":34,"mapName":"The Glimmer Depths","glyph":"🚩","legacy":"crystal-cavern"},{"id":"banner:dirt-road","name":"Dirt Road","rarity":"common","glyph":"🚩","source":{"kind":"expedition","from":"level","level":8,"detail":"Expedition Level 8"},"legacy":"dirt-road"},{"id":"banner:hedgerow-lane","name":"Hedgerow Lane","rarity":"uncommon","glyph":"🚩","source":{"kind":"expedition","from":"level","level":18,"detail":"Expedition Level 18"},"legacy":"hedgerow-lane"},{"id":"banner:caravan-dusk","name":"Caravan Dusk","rarity":"rare","glyph":"🚩","source":{"kind":"expedition","from":"level","level":33,"detail":"Expedition Level 33"},"legacy":"caravan-dusk"},{"id":"banner:starry-camp","name":"Starry Camp","rarity":"veryrare","glyph":"🚩","source":{"kind":"expedition","from":"level","level":46,"detail":"Expedition Level 46"},"legacy":"starry-camp"},{"id":"banner:mountain-pass","name":"Mountain Pass","rarity":"superrare","glyph":"🚩","source":{"kind":"expedition","from":"level","level":64,"detail":"Expedition Level 64"},"legacy":"mountain-pass"},{"id":"banner:northern-ribbons","name":"Northern Ribbons","rarity":"epic","glyph":"🚩","source":{"kind":"expedition","from":"level","level":78,"detail":"Expedition Level 78"},"legacy":"northern-ribbons"},{"id":"banner:worlds-edge","name":"World's Edge","rarity":"heroic","glyph":"🚩","source":{"kind":"expedition","from":"level","level":92,"detail":"Expedition Level 92"},"legacy":"worlds-edge"},{"id":"banner:hoarfrost-path","name":"Hoarfrost Path","rarity":"rare","glyph":"🚩","source":{"kind":"expedition","from":"tree","month":"2027-01","node":"trunk10","detail":"Trail Tree, Hoarfrost Trail"},"legacy":"hoarfrost-path"},{"id":"banner:meltwater","name":"Meltwater","rarity":"rare","glyph":"🚩","source":{"kind":"expedition","from":"tree","month":"2027-02","node":"trunk10","detail":"Trail Tree, Thaw Season"},"legacy":"meltwater"},{"id":"banner:spring-pond","name":"Spring Pond","rarity":"rare","glyph":"🚩","source":{"kind":"expedition","from":"tree","month":"2027-03","node":"trunk10","detail":"Trail Tree, Frog Chorus"},"legacy":"spring-pond"},{"id":"banner:orchard-lane","name":"Orchard Lane","rarity":"rare","glyph":"🚩","source":{"kind":"expedition","from":"tree","month":"2027-04","node":"trunk10","detail":"Trail Tree, Blossom Drift"},"legacy":"orchard-lane"},{"id":"banner:meadow-hum","name":"Meadow Hum","rarity":"rare","glyph":"🚩","source":{"kind":"expedition","from":"tree","month":"2027-05","node":"trunk10","detail":"Trail Tree, Mayfly Dance"},"legacy":"meadow-hum"},{"id":"banner:golden-hour","name":"Golden Hour","rarity":"rare","glyph":"🚩","source":{"kind":"expedition","from":"tree","month":"2027-06","node":"trunk10","detail":"Trail Tree, Long Light"},"legacy":"golden-hour"},{"id":"banner:firefly-meadow","name":"Firefly Meadow","rarity":"rare","glyph":"🚩","source":{"kind":"expedition","from":"tree","month":"2027-07","node":"trunk10","detail":"Trail Tree, Firefly Nights"},"legacy":"firefly-meadow"},{"id":"banner:dry-grass-sea","name":"Dry Grass Sea","rarity":"rare","glyph":"🚩","source":{"kind":"expedition","from":"tree","month":"2027-08","node":"trunk10","detail":"Trail Tree, Dry Grass Wander"},"legacy":"dry-grass-sea"},{"id":"banner:windfall-orchard","name":"Windfall Orchard","rarity":"rare","glyph":"🚩","source":{"kind":"expedition","from":"tree","month":"2027-09","node":"trunk10","detail":"Trail Tree, Conker Season"},"legacy":"windfall-orchard"},{"id":"banner:lantern-fog","name":"Lantern Fog","rarity":"rare","glyph":"🚩","source":{"kind":"expedition","from":"tree","month":"2027-10","node":"trunk10","detail":"Trail Tree, Lantern Fog"},"legacy":"lantern-fog"},{"id":"banner:skein-at-dusk","name":"Skein at Dusk","rarity":"rare","glyph":"🚩","source":{"kind":"expedition","from":"tree","month":"2027-11","node":"trunk10","detail":"Trail Tree, Goose Skein"},"legacy":"skein-at-dusk"},{"id":"banner:snowed-in-hearth","name":"Snowed-In Hearth","rarity":"rare","glyph":"🚩","source":{"kind":"expedition","from":"tree","month":"2027-12","node":"trunk10","detail":"Trail Tree, Hearth and Holly"},"legacy":"snowed-in-hearth"}]},"border":{"group":"profile","title":"Borders (player-card border)","glyph":"🔲","legacyField":"border","items":[{"id":"border:plain","name":"Plain","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🔲","legacy":"plain"},{"id":"border:vine","name":"Vine","rarity":"common","source":{"kind":"achievement","detail":"First Victory","achievement":"first_win"},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🔲","legacy":"vine"},{"id":"border:bark","name":"Bark","rarity":"common","source":{"kind":"mapClear","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🔲","legacy":"bark"},{"id":"border:shell","name":"Shell","rarity":"uncommon","source":{"kind":"mapClear","detail":""},"map":4,"mapName":"Pebble Beach","glyph":"🔲","legacy":"shell"},{"id":"border:reed","name":"Reed","rarity":"uncommon","source":{"kind":"mapClear","detail":""},"map":7,"mapName":"Gatorback Swamp","glyph":"🔲","legacy":"reed"},{"id":"border:silver","name":"Silver","rarity":"rare","source":{"kind":"level","detail":"player Level 15","level":15},"map":12,"mapName":"The Old Bramble","glyph":"🔲","legacy":"silver"},{"id":"border:coral","name":"Coral","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":16,"mapName":"The Open Blue","glyph":"🔲","legacy":"coral"},{"id":"border:sandstone","name":"Sandstone","rarity":"veryrare","source":{"kind":"pack","detail":""},"map":21,"mapName":"The Pinewood Taiga","naturalMap":20,"glyph":"🔲","legacy":"sandstone"},{"id":"border:ice","name":"Ice","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":21,"mapName":"The Pinewood Taiga","glyph":"🔲","legacy":"ice"},{"id":"border:feathered","name":"Feathered","rarity":"heroic","source":{"kind":"bossFirst","detail":""},"map":25,"mapName":"Eyrie Heights","glyph":"🔲","legacy":"feathered"},{"id":"border:gold","name":"Gold","rarity":"epic","source":{"kind":"mapClear","detail":""},"map":32,"mapName":"The Sundered Peak","glyph":"🔲","legacy":"gold"},{"id":"border:prismatic","name":"Prismatic","rarity":"unique","source":{"kind":"arena","detail":"reach Starwood rank (Map 30 cleared)"},"map":30,"mapName":"The Basalt Steps","glyph":"🔲","legacy":"prismatic"},{"id":"border:rope","name":"Rope","rarity":"rare","glyph":"🔲","source":{"kind":"expedition","from":"level","level":28,"detail":"Expedition Level 28"},"legacy":"rope"},{"id":"border:patchwork","name":"Patchwork","rarity":"veryrare","glyph":"🔲","source":{"kind":"expedition","from":"level","level":42,"detail":"Expedition Level 42"},"legacy":"patchwork"},{"id":"border:wagon-wheel","name":"Wagon Wheel","rarity":"veryrare","glyph":"🔲","source":{"kind":"expedition","from":"level","level":57,"detail":"Expedition Level 57"},"legacy":"wagon-wheel"},{"id":"border:lantern-garland","name":"Lantern Garland","rarity":"epic","glyph":"🔲","source":{"kind":"expedition","from":"level","level":73,"detail":"Expedition Level 73"},"legacy":"lantern-garland"},{"id":"border:compass-rim","name":"Compass Rim","rarity":"heroic","glyph":"🔲","source":{"kind":"expedition","from":"level","level":93,"detail":"Expedition Level 93"},"legacy":"compass-rim"},{"id":"border:endless-road","name":"Endless Road","rarity":"epic","glyph":"🔲","source":{"kind":"expedition","from":"achievement","achievement":"ex-last-signpost","detail":"Expedition achievement: Past the Last Signpost"},"legacy":"endless-road"},{"id":"border:icicle-fringe","name":"Icicle Fringe","rarity":"veryrare","glyph":"🔲","source":{"kind":"expedition","from":"tree","month":"2027-01","node":"crown","detail":"Trail Tree, Hoarfrost Trail"},"legacy":"icicle-fringe"},{"id":"border:sunbeam","name":"Sunbeam","rarity":"veryrare","glyph":"🔲","source":{"kind":"expedition","from":"tree","month":"2027-06","node":"crown","detail":"Trail Tree, Long Light"},"legacy":"sunbeam"},{"id":"border:flight-feathers","name":"Flight Feathers","rarity":"veryrare","glyph":"🔲","source":{"kind":"expedition","from":"tree","month":"2027-11","node":"crown","detail":"Trail Tree, Goose Skein"},"legacy":"flight-feathers"}]},"emote":{"group":"emotes","title":"Emotes and reactions (live PvP, Arena 10 / 20)","glyph":"💬","legacyField":null,"items":[{"id":"emote:wave","name":"Wave","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"👋","artTodo":"PERSONAL6"},{"id":"emote:nice","name":"Nice!","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"👍","artTodo":"PERSONAL6"},{"id":"emote:good-game","name":"Good Game","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🤝","artTodo":"PERSONAL6"},{"id":"emote:oops","name":"Oops","rarity":"common","source":{"kind":"mapClear","detail":""},"map":1,"mapName":"Thistlewood","glyph":"🙈","artTodo":"PERSONAL6"},{"id":"emote:sleepy","name":"Sleepy","rarity":"uncommon","source":{"kind":"mapClear","detail":""},"map":2,"mapName":"Clovermead","glyph":"😴","artTodo":"PERSONAL6"},{"id":"emote:cheer","name":"Cheer","rarity":"uncommon","source":{"kind":"achievement","detail":"Seasoned Warrior (win 10)","achievement":"wins_10"},"map":3,"mapName":"The Long Grass","glyph":"🎉","artTodo":"PERSONAL6"},{"id":"emote:wow","name":"Wow","rarity":"rare","source":{"kind":"arena","detail":"reach Sapling rank"},"map":10,"mapName":"Briar Garden","glyph":"🤩","artTodo":"PERSONAL6"},{"id":"emote:thinking","name":"Thinking","rarity":"uncommon","source":{"kind":"pack","detail":""},"map":12,"mapName":"The Old Bramble","naturalMap":11,"glyph":"🤔","artTodo":"PERSONAL6"},{"id":"emote:zoom","name":"Zoom","rarity":"veryrare","source":{"kind":"arena","detail":"reach Thicket rank (Map 17 cleared)"},"map":17,"mapName":"Savanna Reaches","glyph":"💨","artTodo":"PERSONAL6"},{"id":"emote:seal-laugh","name":"Seal Laugh","rarity":"rare","source":{"kind":"pack","detail":""},"map":24,"mapName":"Frostfen","naturalMap":22,"glyph":"🦭","artTodo":"PERSONAL6"},{"id":"emote:howl","name":"Howl","rarity":"epic","source":{"kind":"arena","detail":"reach Heartwood rank (Map 22 cleared)"},"map":22,"mapName":"Wolfsbane Tundra","glyph":"🐺","artTodo":"PERSONAL6"},{"id":"emote:tiny-roar","name":"Tiny Roar","rarity":"unique","source":{"kind":"arena","detail":"1st place in an Arena 20 lobby (Map 30 cleared)"},"map":30,"mapName":"The Basalt Steps","glyph":"🐲","artTodo":"PERSONAL6"},{"id":"emote:tip-of-the-hat","name":"Tip of the Hat","rarity":"uncommon","glyph":"🎩","source":{"kind":"expedition","from":"level","level":13,"detail":"Expedition Level 13"},"artTodo":true},{"id":"emote:upside-down-map","name":"Upside-Down Map","rarity":"rare","glyph":"🗺️","source":{"kind":"expedition","from":"level","level":35,"detail":"Expedition Level 35"},"artTodo":true},{"id":"emote:campfire-song","name":"Campfire Song","rarity":"superrare","glyph":"🎶","source":{"kind":"expedition","from":"level","level":63,"detail":"Expedition Level 63"},"artTodo":true},{"id":"emote:hat-toss","name":"Hat Toss","rarity":"heroic","glyph":"🧢","source":{"kind":"expedition","from":"level","level":84,"detail":"Expedition Level 84"},"artTodo":true},{"id":"emote:ribbit","name":"Ribbit","rarity":"veryrare","glyph":"🐸","source":{"kind":"expedition","from":"tree","month":"2027-03","node":"crown","detail":"Trail Tree, Frog Chorus"},"artTodo":true},{"id":"emote:phew","name":"Phew","rarity":"veryrare","glyph":"😮‍💨","source":{"kind":"expedition","from":"tree","month":"2027-08","node":"crown","detail":"Trail Tree, Dry Grass Wander"},"artTodo":true}]},"map-marker":{"group":"map","title":"Map markers (you on the world map and road)","glyph":"📍","legacyField":null,"items":[{"id":"map-marker:highlight-ring","name":"Highlight Ring","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"⭕"},{"id":"map-marker:your-character","name":"Your Character","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🙂","artTodo":"PERSONAL6"},{"id":"map-marker:lantern","name":"Lantern","rarity":"common","source":{"kind":"mapClear","detail":""},"map":1,"mapName":"Thistlewood","glyph":"🏮","artTodo":"PERSONAL6"},{"id":"map-marker:pennant","name":"Pennant","rarity":"uncommon","source":{"kind":"mapClear","detail":""},"map":3,"mapName":"The Long Grass","glyph":"🚩","artTodo":"PERSONAL6"},{"id":"map-marker:paper-boat","name":"Paper Boat","rarity":"uncommon","source":{"kind":"skirmish","detail":"a Pebble Beach fight"},"map":4,"mapName":"Pebble Beach","glyph":"⛵","artTodo":"PERSONAL6"},{"id":"map-marker:kite","name":"Kite","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":5,"mapName":"Gannet Cliffs","glyph":"🪁","artTodo":"PERSONAL6"},{"id":"map-marker:lily-raft","name":"Lily Raft","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":6,"mapName":"Lilypad Reach","glyph":"🪷","artTodo":"PERSONAL6"},{"id":"map-marker:hot-air-balloon","name":"Hot-air Balloon","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":17,"mapName":"Savanna Reaches","glyph":"🎈","artTodo":"PERSONAL6"},{"id":"map-marker:sled","name":"Sled","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":23,"mapName":"The Ice Hollow","glyph":"❄️","artTodo":"PERSONAL6"},{"id":"map-marker:eagle-shadow","name":"Eagle Shadow","rarity":"epic","source":{"kind":"pack","detail":""},"map":27,"mapName":"The Quiet Summit","naturalMap":25,"glyph":"🦅","artTodo":"PERSONAL6"},{"id":"map-marker:glow-lantern","name":"Glow Lantern","rarity":"heroic","source":{"kind":"bossFirst","detail":""},"map":36,"mapName":"The Deep Dark","glyph":"💡","artTodo":"PERSONAL6"}]},"trail":{"group":"map","title":"Travel trails (the path you walk between stops)","glyph":"👣","legacyField":null,"items":[{"id":"trail:dotted-path","name":"Dotted Path","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"👣"},{"id":"trail:paw-prints","name":"Paw Prints","rarity":"common","source":{"kind":"achievement","detail":"Into the Wilds (clear 5 fights)","achievement":"conquest_5"},"map":0,"mapName":"Bramblewood Outskirts","glyph":"👣"},{"id":"trail:petals","name":"Petals","rarity":"common","source":{"kind":"mapClear","detail":""},"map":2,"mapName":"Clovermead","glyph":"👣"},{"id":"trail:shells","name":"Shells","rarity":"uncommon","source":{"kind":"mapClear","detail":""},"map":4,"mapName":"Pebble Beach","glyph":"👣"},{"id":"trail:ripples","name":"Ripples","rarity":"uncommon","source":{"kind":"pack","detail":""},"map":6,"mapName":"Lilypad Reach","naturalMap":6,"glyph":"👣"},{"id":"trail:fireflies","name":"Fireflies","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":9,"mapName":"The Morel Hollow","glyph":"👣"},{"id":"trail:bubbles","name":"Bubbles","rarity":"rare","source":{"kind":"pack","detail":""},"map":15,"mapName":"Coral Current","naturalMap":14,"glyph":"👣"},{"id":"trail:sand-swirls","name":"Sand Swirls","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":19,"mapName":"The Singing Dunes","glyph":"👣"},{"id":"trail:snow-prints","name":"Snow Prints","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":21,"mapName":"The Pinewood Taiga","glyph":"👣"},{"id":"trail:feathers","name":"Feathers","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":25,"mapName":"Eyrie Heights","glyph":"👣"},{"id":"trail:embers","name":"Embers","rarity":"epic","source":{"kind":"bossFirst","detail":""},"map":29,"mapName":"Ashen Spurn","glyph":"👣"},{"id":"trail:starlight","name":"Starlight","rarity":"heroic","source":{"kind":"achievement","detail":"clear every main map of 21-40","achievement":null},"map":40,"mapName":"Deep Jungle 4","glyph":"👣"}]},"victory-sting":{"group":"sound","title":"Victory stings (SoundKit songs, about 3 s)","glyph":"🎺","legacyField":null,"items":[{"id":"victory-sting:laurels","name":"Laurels","rarity":"common","source":{"kind":"default","detail":"today's win sting"},"map":0,"mapName":"Bramblewood Outskirts","glyph":"🎺"},{"id":"victory-sting:meadow-lark","name":"Meadow Lark","rarity":"common","source":{"kind":"mapClear","detail":""},"map":1,"mapName":"Thistlewood","glyph":"🎺"},{"id":"victory-sting:harbour-jig","name":"Harbour Jig","rarity":"uncommon","source":{"kind":"mapClear","detail":""},"map":4,"mapName":"Pebble Beach","glyph":"🎺"},{"id":"victory-sting:frog-chorus","name":"Frog Chorus","rarity":"uncommon","source":{"kind":"bossFirst","detail":""},"map":7,"mapName":"Gatorback Swamp","glyph":"🎺"},{"id":"victory-sting:forest-horn","name":"Forest Horn","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":11,"mapName":"The Redwood Deep","glyph":"🎺"},{"id":"victory-sting:steel-drum-tide","name":"Steel-drum Tide","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":15,"mapName":"Coral Current","glyph":"🎺"},{"id":"victory-sting:desert-oud","name":"Desert Oud","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":19,"mapName":"The Singing Dunes","glyph":"🎺"},{"id":"victory-sting:ice-bells","name":"Ice Bells","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":23,"mapName":"The Ice Hollow","glyph":"🎺"},{"id":"victory-sting:alphorn","name":"Alphorn","rarity":"epic","source":{"kind":"bossFirst","detail":""},"map":27,"mapName":"The Quiet Summit","glyph":"🎺"},{"id":"victory-sting:volcano-drums","name":"Volcano Drums","rarity":"veryrare","source":{"kind":"pack","detail":""},"map":30,"mapName":"The Basalt Steps","naturalMap":30,"glyph":"🎺"},{"id":"victory-sting:jungle-chorus","name":"Jungle Chorus","rarity":"heroic","source":{"kind":"bossFirst","detail":""},"map":40,"mapName":"Deep Jungle 4","glyph":"🎺"},{"id":"victory-sting:tin-whistle","name":"Tin Whistle","rarity":"rare","glyph":"🎺","source":{"kind":"expedition","from":"level","level":37,"detail":"Expedition Level 37"}},{"id":"victory-sting:squeezebox-reel","name":"Squeezebox Reel","rarity":"superrare","glyph":"🎺","source":{"kind":"expedition","from":"level","level":67,"detail":"Expedition Level 67"}},{"id":"victory-sting:caravan-chorus","name":"Caravan Chorus","rarity":"heroic","glyph":"🎺","source":{"kind":"expedition","from":"level","level":96,"detail":"Expedition Level 96"}}]},"codex-cover":{"group":"codex","title":"Codex covers (CODEX3 book; cover and spines)","glyph":"📕","legacyField":null,"items":[{"id":"codex-cover:green-cloth","name":"Green Cloth","rarity":"common","source":{"kind":"default","detail":""},"map":0,"mapName":"Bramblewood Outskirts","glyph":"📕"},{"id":"codex-cover:oak-boards","name":"Oak Boards","rarity":"uncommon","source":{"kind":"pack","detail":""},"map":9,"mapName":"The Morel Hollow","naturalMap":7,"glyph":"📕"},{"id":"codex-cover:reed-weave","name":"Reed Weave","rarity":"uncommon","source":{"kind":"mapClear","detail":""},"map":8,"mapName":"Sable Swampmire","glyph":"📕"},{"id":"codex-cover:pressed-flowers","name":"Pressed Flowers","rarity":"uncommon","source":{"kind":"bossFirst","detail":""},"map":10,"mapName":"Briar Garden","glyph":"📕"},{"id":"codex-cover:gilt-corners","name":"Gilt Corners","rarity":"rare","source":{"kind":"achievement","detail":"Bramble Archivist (own 100 cards)","achievement":"collector_100"},"map":12,"mapName":"The Old Bramble","glyph":"📕"},{"id":"codex-cover:coral-bound","name":"Coral-bound","rarity":"rare","source":{"kind":"mapClear","detail":""},"map":16,"mapName":"The Open Blue","glyph":"📕"},{"id":"codex-cover:sun-bleached-vellum","name":"Sun-bleached Vellum","rarity":"veryrare","source":{"kind":"achievement","detail":"Complete the Codex (own 200 cards)","achievement":"collector_200"},"map":20,"mapName":"The Pale Desert","glyph":"📕"},{"id":"codex-cover:frost-folio","name":"Frost Folio","rarity":"veryrare","source":{"kind":"bossFirst","detail":""},"map":24,"mapName":"Frostfen","glyph":"📕"},{"id":"codex-cover:feather-quill","name":"Feather Quill","rarity":"epic","source":{"kind":"bossFirst","detail":""},"map":28,"mapName":"Rimefire Springs","glyph":"📕"},{"id":"codex-cover:codex-of-the-deep","name":"Codex of the Deep","rarity":"heroic","source":{"kind":"bossFirst","detail":""},"map":36,"mapName":"The Deep Dark","glyph":"📕"}]},"decor":{"group":"profile","title":"Decor (Decor 1, 2 and 3: small objects on the profile card)","glyph":"🪴","legacyField":null,"items":[{"id":"decor:acorn-pair","name":"Acorn Pair","rarity":"common","source":{"kind":"pack","detail":""},"map":3,"mapName":"The Long Grass","glyph":"🌰","artTodo":"PERSONAL6"},{"id":"decor:clover-sprig","name":"Clover Sprig","rarity":"common","source":{"kind":"pack","detail":""},"map":6,"mapName":"Lilypad Reach","glyph":"🍀","artTodo":"PERSONAL6"},{"id":"decor:paper-lantern","name":"Paper Lantern","rarity":"uncommon","source":{"kind":"pack","detail":""},"map":9,"mapName":"The Morel Hollow","glyph":"🏮","artTodo":"PERSONAL6"},{"id":"decor:shell-pile","name":"Shell Pile","rarity":"uncommon","source":{"kind":"achievement","detail":"Tide Pooler (new): win 3 fights on Pebble Beach","achievement":"tide_pooler"},"map":4,"mapName":"Pebble Beach","glyph":"🐚","artTodo":"PERSONAL6"},{"id":"decor:lily-blossom","name":"Lily Blossom","rarity":"rare","source":{"kind":"pack","detail":""},"map":12,"mapName":"The Old Bramble","glyph":"🪷","artTodo":"PERSONAL6"},{"id":"decor:toadstool-trio","name":"Toadstool Trio","rarity":"rare","source":{"kind":"bossFirst","detail":""},"map":9,"mapName":"The Morel Hollow","glyph":"🍄","artTodo":"PERSONAL6"},{"id":"decor:coral-sprig","name":"Coral Sprig","rarity":"rare","source":{"kind":"pack","detail":""},"map":15,"mapName":"Coral Current","glyph":"🪸","artTodo":"PERSONAL6"},{"id":"decor:sun-totem","name":"Sun Totem","rarity":"superrare","source":{"kind":"achievement","detail":"Sunwalker (new): clear Map 20 at the first try","achievement":"sunwalker"},"map":20,"mapName":"The Pale Desert","glyph":"🌞","artTodo":"PERSONAL6"},{"id":"decor:pine-cone-garland","name":"Pine Cone Garland","rarity":"rare","source":{"kind":"pack","detail":""},"map":21,"mapName":"The Pinewood Taiga","glyph":"🌲","artTodo":"PERSONAL6"},{"id":"decor:eagle-feather-spray","name":"Eagle Feather Spray","rarity":"epic","source":{"kind":"bossFirst","detail":""},"map":25,"mapName":"Eyrie Heights","glyph":"🪶","artTodo":"PERSONAL6"},{"id":"decor:ember-brazier","name":"Ember Brazier","rarity":"heroic","source":{"kind":"pack","detail":""},"map":30,"mapName":"The Basalt Steps","glyph":"🔥","artTodo":"PERSONAL6"},{"id":"decor:starlight-crystal","name":"Starlight Crystal","rarity":"unique","source":{"kind":"arena","detail":"reach Starwood rank (Map 30 cleared)"},"map":30,"mapName":"The Basalt Steps","glyph":"💎","artTodo":"PERSONAL6"},{"id":"decor:brass-compass","name":"Brass Compass","rarity":"uncommon","glyph":"🧭","source":{"kind":"expedition","from":"level","level":15,"detail":"Expedition Level 15"},"artTodo":true},{"id":"decor:knapsack","name":"Knapsack","rarity":"rare","glyph":"🎒","source":{"kind":"expedition","from":"level","level":32,"detail":"Expedition Level 32"},"artTodo":true},{"id":"decor:kettle-on-the-boil","name":"Kettle on the Boil","rarity":"veryrare","glyph":"🫖","source":{"kind":"expedition","from":"level","level":48,"detail":"Expedition Level 48"},"artTodo":true},{"id":"decor:signpost","name":"Signpost","rarity":"superrare","glyph":"🪧","source":{"kind":"expedition","from":"level","level":62,"detail":"Expedition Level 62"},"artTodo":true},{"id":"decor:brass-spyglass","name":"Brass Spyglass","rarity":"heroic","glyph":"🔭","source":{"kind":"expedition","from":"level","level":82,"detail":"Expedition Level 82"},"artTodo":true},{"id":"decor:travel-trunk","name":"Travel Trunk","rarity":"heroic","glyph":"🧳","source":{"kind":"expedition","from":"level","level":87,"detail":"Expedition Level 87"},"artTodo":true},{"id":"decor:map-table","name":"Map Table","rarity":"heroic","glyph":"🗺️","source":{"kind":"expedition","from":"level","level":98,"detail":"Expedition Level 98"},"artTodo":true},{"id":"decor:caravan-in-miniature","name":"Caravan in Miniature","rarity":"rare","glyph":"🛻","source":{"kind":"expedition","from":"achievement","achievement":"ex-full-caravan","detail":"Expedition achievement: Full Caravan"},"artTodo":true},{"id":"decor:rubber-boots","name":"Rubber Boots","rarity":"veryrare","glyph":"🥾","source":{"kind":"expedition","from":"tree","month":"2027-02","node":"crown","detail":"Trail Tree, Thaw Season"},"artTodo":true},{"id":"decor:jar-of-fireflies","name":"Jar of Fireflies","rarity":"veryrare","glyph":"🫙","source":{"kind":"expedition","from":"tree","month":"2027-07","node":"crown","detail":"Trail Tree, Firefly Nights"},"artTodo":true},{"id":"decor:mug-of-cocoa","name":"Mug of Cocoa","rarity":"veryrare","glyph":"☕","source":{"kind":"expedition","from":"tree","month":"2027-12","node":"crown","detail":"Trail Tree, Hearth and Holly"},"artTodo":true}]},"pet":{"group":"profile","title":"Pets (Pet 1: a small idle animal on the profile card)","glyph":"🐾","legacyField":null,"items":[{"id":"pet:field-mouse","name":"Field Mouse","rarity":"common","source":{"kind":"mapClear","detail":""},"map":1,"mapName":"Thistlewood","glyph":"🐁","artTodo":"PERSONAL6"},{"id":"pet:sparrow","name":"Sparrow","rarity":"common","source":{"kind":"pack","detail":""},"map":3,"mapName":"The Long Grass","glyph":"🐦","artTodo":"PERSONAL6"},{"id":"pet:ladybird","name":"Ladybird","rarity":"uncommon","source":{"kind":"pack","detail":""},"map":6,"mapName":"Lilypad Reach","glyph":"🐞","artTodo":"PERSONAL6"},{"id":"pet:hermit-crab","name":"Hermit Crab","rarity":"uncommon","source":{"kind":"skirmish","detail":"a Pebble Beach fight"},"map":4,"mapName":"Pebble Beach","glyph":"🦀","artTodo":"PERSONAL6"},{"id":"pet:tree-frog","name":"Tree Frog","rarity":"rare","source":{"kind":"pack","detail":""},"map":9,"mapName":"The Morel Hollow","glyph":"🐸","artTodo":"PERSONAL6"},{"id":"pet:dormouse","name":"Dormouse","rarity":"rare","source":{"kind":"achievement","detail":"Night Shift (new): win 10 fights","achievement":"night_shift"},"map":12,"mapName":"The Old Bramble","glyph":"🐭","artTodo":"PERSONAL6"},{"id":"pet:seahorse","name":"Seahorse","rarity":"veryrare","source":{"kind":"pack","detail":""},"map":15,"mapName":"Coral Current","glyph":"🐠","artTodo":"PERSONAL6"},{"id":"pet:fennec-fox","name":"Fennec Fox","rarity":"superrare","source":{"kind":"achievement","detail":"Dune Friend (new): clear Map 20","achievement":"dune_friend"},"map":20,"mapName":"The Pale Desert","glyph":"🦊","artTodo":"PERSONAL6"},{"id":"pet:arctic-fox-kit","name":"Arctic Fox Kit","rarity":"epic","source":{"kind":"pack","detail":""},"map":24,"mapName":"Frostfen","glyph":"🐺","artTodo":"PERSONAL6"},{"id":"pet:eaglet","name":"Eaglet","rarity":"heroic","source":{"kind":"bossFirst","detail":""},"map":25,"mapName":"Eyrie Heights","glyph":"🐣","artTodo":"PERSONAL6"},{"id":"pet:quetzal","name":"Quetzal","rarity":"unique","source":{"kind":"achievement","detail":"Canopy Collector (new): own every card from Maps 36-40","achievement":"canopy_collector"},"map":40,"mapName":"Deep Jungle 4","glyph":"🦜","artTodo":"PERSONAL6"},{"id":"pet:pack-beetle","name":"Pack Beetle","rarity":"veryrare","glyph":"🪲","source":{"kind":"expedition","from":"level","level":43,"detail":"Expedition Level 43"},"artTodo":true},{"id":"pet:lantern-moth","name":"Lantern Moth","rarity":"epic","glyph":"🦋","source":{"kind":"expedition","from":"level","level":72,"detail":"Expedition Level 72"},"artTodo":true},{"id":"pet:wandering-tortoise","name":"Wandering Tortoise","rarity":"heroic","glyph":"🐢","source":{"kind":"expedition","from":"level","level":95,"detail":"Expedition Level 95"},"artTodo":true},{"id":"pet:bumblebee","name":"Bumblebee","rarity":"veryrare","glyph":"🐝","source":{"kind":"expedition","from":"tree","month":"2027-05","node":"crown","detail":"Trail Tree, Mayfly Dance"},"artTodo":true},{"id":"pet:fog-owlet","name":"Fog Owlet","rarity":"veryrare","glyph":"🦉","source":{"kind":"expedition","from":"tree","month":"2027-10","node":"crown","detail":"Trail Tree, Lantern Fog"},"artTodo":true}]},"ex-heart":{"group":"expedition","title":"Heart tokens (your three hearts in a run)","glyph":"❤️","legacyField":null,"items":[{"id":"ex-heart:acorn-hearts","name":"Acorn Hearts","rarity":"common","glyph":"🌰","source":{"kind":"expedition","from":"level","level":2,"detail":"Expedition Level 2"}},{"id":"ex-heart:clover-hearts","name":"Clover Hearts","rarity":"common","glyph":"🍀","source":{"kind":"expedition","from":"level","level":9,"detail":"Expedition Level 9"}},{"id":"ex-heart:lantern-hearts","name":"Lantern Hearts","rarity":"uncommon","glyph":"🏮","source":{"kind":"expedition","from":"level","level":19,"detail":"Expedition Level 19"}},{"id":"ex-heart:shell-hearts","name":"Shell Hearts","rarity":"rare","glyph":"🐚","source":{"kind":"expedition","from":"level","level":29,"detail":"Expedition Level 29"}},{"id":"ex-heart:mushroom-hearts","name":"Mushroom Hearts","rarity":"rare","glyph":"🍄","source":{"kind":"expedition","from":"level","level":39,"detail":"Expedition Level 39"}},{"id":"ex-heart:pinecone-hearts","name":"Pinecone Hearts","rarity":"veryrare","glyph":"🌲","source":{"kind":"expedition","from":"level","level":49,"detail":"Expedition Level 49"}},{"id":"ex-heart:daisy-hearts","name":"Daisy Hearts","rarity":"veryrare","glyph":"🌼","source":{"kind":"expedition","from":"level","level":59,"detail":"Expedition Level 59"}},{"id":"ex-heart:ember-hearts","name":"Ember Hearts","rarity":"superrare","glyph":"🔥","source":{"kind":"expedition","from":"level","level":69,"detail":"Expedition Level 69"}},{"id":"ex-heart:moon-hearts","name":"Moon Hearts","rarity":"epic","glyph":"🌙","source":{"kind":"expedition","from":"level","level":79,"detail":"Expedition Level 79"}},{"id":"ex-heart:sun-hearts","name":"Sun Hearts","rarity":"heroic","glyph":"☀️","source":{"kind":"expedition","from":"level","level":89,"detail":"Expedition Level 89"}},{"id":"ex-heart:rainbow-hearts","name":"Rainbow Hearts","rarity":"heroic","glyph":"🌈","source":{"kind":"expedition","from":"level","level":99,"detail":"Expedition Level 99"}},{"id":"ex-heart:plain-hearts","name":"Plain Hearts","rarity":"common","glyph":"❤️","source":{"kind":"default"}},{"id":"ex-heart:snowflake-hearts","name":"Snowflake Hearts","rarity":"rare","glyph":"❄️","source":{"kind":"expedition","from":"tree","month":"2027-01","node":"trunk7","detail":"Trail Tree, Hoarfrost Trail"}},{"id":"ex-heart:raindrop-hearts","name":"Raindrop Hearts","rarity":"rare","glyph":"💧","source":{"kind":"expedition","from":"tree","month":"2027-02","node":"trunk7","detail":"Trail Tree, Thaw Season"}},{"id":"ex-heart:lily-hearts","name":"Lily Hearts","rarity":"rare","glyph":"🪷","source":{"kind":"expedition","from":"tree","month":"2027-03","node":"trunk7","detail":"Trail Tree, Frog Chorus"}},{"id":"ex-heart:blossom-hearts","name":"Blossom Hearts","rarity":"rare","glyph":"🌸","source":{"kind":"expedition","from":"tree","month":"2027-04","node":"trunk7","detail":"Trail Tree, Blossom Drift"}},{"id":"ex-heart:bee-hearts","name":"Bee Hearts","rarity":"rare","glyph":"🐝","source":{"kind":"expedition","from":"tree","month":"2027-05","node":"trunk7","detail":"Trail Tree, Mayfly Dance"}},{"id":"ex-heart:sunflower-hearts","name":"Sunflower Hearts","rarity":"rare","glyph":"🌻","source":{"kind":"expedition","from":"tree","month":"2027-06","node":"trunk7","detail":"Trail Tree, Long Light"}},{"id":"ex-heart:firefly-hearts","name":"Firefly Hearts","rarity":"rare","glyph":"✨","source":{"kind":"expedition","from":"tree","month":"2027-07","node":"trunk7","detail":"Trail Tree, Firefly Nights"}},{"id":"ex-heart:wheat-hearts","name":"Wheat Hearts","rarity":"rare","glyph":"🌾","source":{"kind":"expedition","from":"tree","month":"2027-08","node":"trunk7","detail":"Trail Tree, Dry Grass Wander"}},{"id":"ex-heart:apple-hearts","name":"Apple Hearts","rarity":"rare","glyph":"🍎","source":{"kind":"expedition","from":"tree","month":"2027-09","node":"trunk7","detail":"Trail Tree, Conker Season"}},{"id":"ex-heart:fallen-leaf-hearts","name":"Fallen Leaf Hearts","rarity":"rare","glyph":"🍂","source":{"kind":"expedition","from":"tree","month":"2027-10","node":"trunk7","detail":"Trail Tree, Lantern Fog"}},{"id":"ex-heart:feather-hearts","name":"Feather Hearts","rarity":"rare","glyph":"🪶","source":{"kind":"expedition","from":"tree","month":"2027-11","node":"trunk7","detail":"Trail Tree, Goose Skein"}},{"id":"ex-heart:holly-berry-hearts","name":"Holly Berry Hearts","rarity":"rare","glyph":"🍒","source":{"kind":"expedition","from":"tree","month":"2027-12","node":"trunk7","detail":"Trail Tree, Hearth and Holly"}}]},"ex-tally":{"group":"expedition","title":"Win tally (the ten marks of a run)","glyph":"▫️","legacyField":null,"items":[{"id":"ex-tally:pebble-tally","name":"Pebble Tally","rarity":"common","glyph":"⚪","source":{"kind":"expedition","from":"level","level":4,"detail":"Expedition Level 4"}},{"id":"ex-tally:notch-stick","name":"Notch Stick","rarity":"uncommon","glyph":"🪵","source":{"kind":"expedition","from":"level","level":12,"detail":"Expedition Level 12"}},{"id":"ex-tally:feather-tally","name":"Feather Tally","rarity":"rare","glyph":"🪶","source":{"kind":"expedition","from":"level","level":23,"detail":"Expedition Level 23"}},{"id":"ex-tally:pennant-tally","name":"Pennant Tally","rarity":"rare","glyph":"🚩","source":{"kind":"expedition","from":"level","level":34,"detail":"Expedition Level 34"}},{"id":"ex-tally:candle-tally","name":"Candle Tally","rarity":"veryrare","glyph":"🕯️","source":{"kind":"expedition","from":"level","level":44,"detail":"Expedition Level 44"}},{"id":"ex-tally:bell-tally","name":"Bell Tally","rarity":"veryrare","glyph":"🔔","source":{"kind":"expedition","from":"level","level":54,"detail":"Expedition Level 54"}},{"id":"ex-tally:star-tally","name":"Star Tally","rarity":"superrare","glyph":"⭐","source":{"kind":"expedition","from":"level","level":65,"detail":"Expedition Level 65"}},{"id":"ex-tally:crown-tally","name":"Crown Tally","rarity":"heroic","glyph":"👑","source":{"kind":"expedition","from":"level","level":86,"detail":"Expedition Level 86"}},{"id":"ex-tally:chalk-marks","name":"Chalk Marks","rarity":"common","glyph":"▫️","source":{"kind":"default"}}]},"ex-stamp":{"group":"expedition","title":"Run stamp (lands on a run's result card)","glyph":"🖋️","legacyField":null,"items":[{"id":"ex-stamp:muddy-boot","name":"Muddy Boot","rarity":"common","glyph":"🥾","source":{"kind":"expedition","from":"level","level":6,"detail":"Expedition Level 6"}},{"id":"ex-stamp:postmark","name":"Postmark","rarity":"uncommon","glyph":"📮","source":{"kind":"expedition","from":"level","level":16,"detail":"Expedition Level 16"}},{"id":"ex-stamp:wax-seal","name":"Wax Seal","rarity":"rare","glyph":"🔴","source":{"kind":"expedition","from":"level","level":27,"detail":"Expedition Level 27"}},{"id":"ex-stamp:pawprint","name":"Pawprint","rarity":"rare","glyph":"🐾","source":{"kind":"expedition","from":"level","level":38,"detail":"Expedition Level 38"}},{"id":"ex-stamp:caravan-crest","name":"Caravan Crest","rarity":"veryrare","glyph":"🛞","source":{"kind":"expedition","from":"level","level":47,"detail":"Expedition Level 47"}},{"id":"ex-stamp:compass-rose","name":"Compass Rose","rarity":"veryrare","glyph":"🧭","source":{"kind":"expedition","from":"level","level":58,"detail":"Expedition Level 58"}},{"id":"ex-stamp:gilded-seal","name":"Gilded Seal","rarity":"superrare","glyph":"🟡","source":{"kind":"expedition","from":"level","level":68,"detail":"Expedition Level 68"}},{"id":"ex-stamp:moon-seal","name":"Moon Seal","rarity":"epic","glyph":"🌙","source":{"kind":"expedition","from":"level","level":77,"detail":"Expedition Level 77"}},{"id":"ex-stamp:comet-postmark","name":"Comet Postmark","rarity":"heroic","glyph":"☄️","source":{"kind":"expedition","from":"level","level":88,"detail":"Expedition Level 88"}},{"id":"ex-stamp:seal-of-the-long-road","name":"Seal of the Long Road","rarity":"heroic","glyph":"📜","source":{"kind":"expedition","from":"level","level":97,"detail":"Expedition Level 97"}},{"id":"ex-stamp:ink-stamp","name":"Ink Stamp","rarity":"common","glyph":"🖋️","source":{"kind":"default"}}]},"ex-badge-frame":{"group":"profile","title":"Expedition Level frame (on the shared profile card)","glyph":"🎖️","legacyField":null,"items":[{"id":"ex-badge-frame:reed","name":"Reed","rarity":"uncommon","glyph":"🎖️","source":{"kind":"expedition","from":"level","level":10,"detail":"Expedition Level 10"}},{"id":"ex-badge-frame:pine","name":"Pine","rarity":"rare","glyph":"🎖️","source":{"kind":"expedition","from":"level","level":20,"detail":"Expedition Level 20"}},{"id":"ex-badge-frame:copper","name":"Copper","rarity":"rare","glyph":"🎖️","source":{"kind":"expedition","from":"level","level":30,"detail":"Expedition Level 30"}},{"id":"ex-badge-frame:iron","name":"Iron","rarity":"veryrare","glyph":"🎖️","source":{"kind":"expedition","from":"level","level":40,"detail":"Expedition Level 40"}},{"id":"ex-badge-frame:silver","name":"Silver","rarity":"veryrare","glyph":"🎖️","source":{"kind":"expedition","from":"level","level":50,"detail":"Expedition Level 50"},"announce":true},{"id":"ex-badge-frame:gold","name":"Gold","rarity":"superrare","glyph":"🎖️","source":{"kind":"expedition","from":"level","level":60,"detail":"Expedition Level 60"}},{"id":"ex-badge-frame:moonstone","name":"Moonstone","rarity":"epic","glyph":"🎖️","source":{"kind":"expedition","from":"level","level":70,"detail":"Expedition Level 70"}},{"id":"ex-badge-frame:amber","name":"Amber","rarity":"heroic","glyph":"🎖️","source":{"kind":"expedition","from":"level","level":80,"detail":"Expedition Level 80"}},{"id":"ex-badge-frame:aurora","name":"Aurora","rarity":"heroic","glyph":"🎖️","source":{"kind":"expedition","from":"level","level":90,"detail":"Expedition Level 90"}},{"id":"ex-badge-frame:wayfarers-crown","name":"Wayfarer's Crown","rarity":"unique","glyph":"🎖️","source":{"kind":"expedition","from":"level","level":100,"detail":"Expedition Level 100"},"announce":true},{"id":"ex-badge-frame:twig","name":"Twig","rarity":"common","glyph":"🎖️","source":{"kind":"default"}}]}},"packs":{"name":"Cosmetic Pack","bought":false,"traded":false,"dismantled":false,"guaranteed":{"maps":[3,6,9,12,15,18,21,24,27,30,33,36,39],"trigger":"first clear of the main-road map","countPerMap":1},"pool":"items whose source.kind is \"pack\"","poolSize":26,"eligible":"unowned pool items whose map is at or before the cleared map","rarityWeight":{"common":40,"uncommon":28,"rare":16,"veryrare":8,"superrare":4,"epic":3,"heroic":2,"unique":1},"eraWeight":{"freshWindowMaps":6,"freshMultiplier":3,"note":"items whose map is within 5 maps before the pack map weigh x3, older ones x1"},"neverEmpty":"pool items with map <= 3k number at least k+2 for every pack k (tested)","skirmishDrop":{"chancePerWin":0.005,"sources":"skirmish wins only (not road fights, Practice or Sandbox)","draws":"same eligible pool and weights, highest cleared map","pity":false,"maxPerWin":1},"idempotent":"packsOpened[map] stores the drawn item id; a map pays once"}};
(function(root){
  'use strict';
  var CAT = typeof __COSMETICS__ !== 'undefined' ? __COSMETICS__
    : (typeof require === 'function' ? require(require('path').join(__dirname, 'canonical', 'cosmetics.json')) : {categories: {}});
  var KEYS = {cos: 'bramblewood_cosmetics', profile: 'bramblewood_profile', stats: 'bramblewood_stats'};
  var ITEMS = [], BY_ID = {}, RANK = {};
  Object.keys(CAT.categories || {}).forEach(function(cat){ (CAT.categories[cat].items || []).forEach(function(it){ it.category = cat; ITEMS.push(it); BY_ID[it.id] = it; }); });
  (CAT.rarityOrder || []).forEach(function(r, i){ RANK[r] = i; });
  var SLOTS = CAT.slots || [], PROFILE_SLOT = {};
  SLOTS.forEach(function(s){ PROFILE_SLOT[s.id] = s; });
  var STAT_NUM = ['wins', 'fights', 'damageDone', 'damageTaken', 'bestStreak', 'curStreak', 'biggestHit', 'flawlessWins'];
  var DEFAULT_LINES = ['wins', 'highestMap'];
  var mem = {};
  var store = {
    get: function(k){ try{ return root.localStorage ? root.localStorage.getItem(k) : (k in mem ? mem[k] : null); }catch(e){ return null; } },
    set: function(k, v){ try{ if(root.localStorage) root.localStorage.setItem(k, v); else mem[k] = v; }catch(e){} }
  };
  function now(){ return Date.now(); }
  function obj(x){ return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  function num(x){ x = Math.round(Number(x)); return isFinite(x) && x > 0 ? x : 0; }
  function hexes(a){ var h = (Array.isArray(a) ? a : []).filter(function(x){ return typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x); }).slice(0, 3); return h.length >= 2 ? h : null; }
  function strs(a, max){ return (Array.isArray(a) ? a : []).filter(function(x){ return typeof x === 'string' && x.length < 80; }).slice(0, max || 400); }
  var norm = {
    cos: function(o){ o = obj(o); var owned = {}, worn = {}, packs = {};
      Object.keys(obj(o.owned)).forEach(function(id){ var r = obj(o.owned[id]); if(id.length < 80) owned[id] = {at: num(r.at), kind: String(r.kind || '').slice(0, 20), ref: String(r.ref || '').slice(0, 40)}; });
      Object.keys(obj(o.worn)).forEach(function(s){ var v = o.worn[s]; if(typeof v === 'string' && v.length < 80 && s.length < 50) worn[s] = v; else if(v === null) worn[s] = null; });
      Object.keys(obj(o.packsOpened)).forEach(function(m){ if(/^\d{1,3}$/.test(m) && typeof o.packsOpened[m] === 'string') packs[m] = o.packsOpened[m]; });
      return {v: 1, owned: owned, worn: worn, wornAt: num(o.wornAt), seen: strs(o.seen), packsOpened: packs, skirmishDrops: num(o.skirmishDrops)}; },
    profile: function(o){ o = obj(o);
      return {v: 1, badges: strs(o.badges, 8), showCollectionLevel: typeof o.showCollectionLevel === 'boolean' ? o.showCollectionLevel : true,
        statLines: Array.isArray(o.statLines) ? strs(o.statLines, 4) : DEFAULT_LINES.slice(), showcaseCard: typeof o.showcaseCard === 'string' ? o.showcaseCard.slice(0, 80) : null, nameGrad: hexes(o.nameGrad), at: num(o.at)}; },
    stats: function(o){ o = obj(o); var s = {v: 1, since: num(o.since) || now()};
      STAT_NUM.forEach(function(k){ s[k] = num(o[k]); });
      ['cardUse', 'tribeWins', 'mapLosses'].forEach(function(k){ var m = {}; Object.keys(obj(o[k])).forEach(function(id){ if(id.length < 80) m[id] = num(o[k][id]); }); s[k] = m; });
      return s; }
  };
  function read(k){ var o = null; try{ o = JSON.parse(store.get(KEYS[k]) || 'null'); }catch(e){} return norm[k](o); }
  function write(k, o){ store.set(KEYS[k], JSON.stringify(o)); if(api.onChange) try{ api.onChange(k); }catch(e){} }
  function item(id){ return BY_ID[id] || null; }
  function categoryOf(slot){ var s = PROFILE_SLOT[slot]; if(/^skin:./.test(slot)) return 'card-skin'; return s ? s.category : (CAT.categories[slot] ? slot : null); }
  function skinSlot(cardId){ return 'skin:' + cardId; }
  function defaultOf(cat){ var c = CAT.categories[cat]; if(!c) return null; for(var i = 0; i < c.items.length; i++) if(c.items[i].source.kind === 'default') return c.items[i].id; return null; }
  function isOwned(id, cos){ var it = item(id); if(!it) return false; if(it.source.kind === 'default') return true; return !!(cos || read('cos')).owned[id]; }
  function grant(id, kind, ref){ var it = item(id); if(!it || it.source.kind === 'default') return false;
    var c = read('cos'); if(c.owned[id]) return false;
    c.owned[id] = {at: now(), kind: kind || it.source.kind, ref: ref || ''}; write('cos', c); return true; }
  function grantEvent(ev){ ev = ev || {}; var out = [], c = read('cos');
    var match = ITEMS.filter(function(it){ var s = it.source;
      if(ev.kind === 'mapClear' || ev.kind === 'bossFirst' || ev.kind === 'skirmish') return s.kind === ev.kind && it.map === ev.map;
      if(ev.kind === 'achievement') return s.kind === 'achievement' && !!s.achievement && s.achievement === ev.id;
      if(ev.kind === 'level') return s.kind === 'level' && num(ev.level) >= (s.level || 1e9);
      return false; }).filter(function(it){ return !c.owned[it.id]; });
    if(ev.kind === 'skirmish') match = match.slice(0, 1);
    match.forEach(function(it){ if(grant(it.id, ev.kind, ev.kind === 'achievement' ? 'ach:' + ev.id : 'map:' + (ev.map != null ? ev.map : ''))) out.push(it.id); });
    return out; }
  function pool(maxMap, cos){ cos = cos || read('cos');
    return ITEMS.filter(function(it){ return it.source.kind === 'pack' && it.map <= maxMap && !cos.owned[it.id]; }); }
  function weightOf(it, packMap){ var P = CAT.packs || {}, rw = (P.rarityWeight || {})[it.rarity] || 1, ew = P.eraWeight || {};
    return rw * (packMap - it.map < (ew.freshWindowMaps || 6) ? (ew.freshMultiplier || 3) : 1); }
  function rollPack(maxMap, cos, rng){ var list = pool(maxMap, cos); if(!list.length) return null;
    var total = 0, w = list.map(function(it){ var x = weightOf(it, maxMap); total += x; return x; }), r = (rng || Math.random)() * total;
    for(var i = 0; i < list.length; i++){ r -= w[i]; if(r < 0) return list[i].id; }
    return list[list.length - 1].id; }
  function packMaps(){ return ((CAT.packs || {}).guaranteed || {}).maps || []; }
  function openPack(map, rng){ if(packMaps().indexOf(map) < 0) return null;
    var c = read('cos'), had = c.packsOpened[String(map)]; if(had) return {id: had, fresh: false};
    var id = rollPack(map, c, rng); if(!id) return null;
    c.owned[id] = {at: now(), kind: 'pack', ref: 'map:' + map}; c.packsOpened[String(map)] = id; write('cos', c);
    return {id: id, fresh: true}; }
  function dropChance(){ return Number(((CAT.packs || {}).skirmishDrop || {}).chancePerWin) || 0; }
  function skirmishDrop(highestMap, rng){ rng = rng || Math.random; if(!(rng() < dropChance())) return null;
    var c = read('cos'), id = rollPack(highestMap, c, rng); if(!id) return null;
    c.owned[id] = {at: now(), kind: 'drop', ref: 'map:' + highestMap}; c.skirmishDrops += 1; write('cos', c); return id; }
  function shelf(){ return ITEMS.filter(function(it){ return it.source.kind === 'laurels' && num(it.source.price) > 0; }); }
  function buy(id, wallet){ var it = item(id); if(!it || it.source.kind !== 'laurels' || !(num(it.source.price) > 0)) return {ok: false, reason: 'notForSale'};
    if(isOwned(id)) return {ok: false, reason: 'owned'};
    var price = num(it.source.price), have = num(wallet && wallet.have && wallet.have());
    if(have < price) return {ok: false, reason: 'short', need: price - have};
    if(!wallet.spend(price)) return {ok: false, reason: 'short', need: price};
    grant(id, 'laurels', 'shelf'); return {ok: true, price: price}; }
  function worn(slot, cos){ cos = cos || read('cos'); var cat = categoryOf(slot); if(!cat) return null;
    var id = cos.worn[slot], it = id ? item(id) : null;
    if(it && it.category === cat && isOwned(id, cos)) return id;
    return defaultOf(cat); }
  function wear(slot, id){ var cat = categoryOf(slot); if(!cat) return false; var c = read('cos');
    if(id != null){ var it = item(id); if(!it || it.category !== cat || !isOwned(id, c) || (cat === 'card-skin' && slot !== skinSlot(it.card))) return false;
      if(cat === 'decor') ['decor1', 'decor2', 'decor3'].forEach(function(s){ if(s !== slot && c.worn[s] === id) c.worn[s] = null; }); }
    c.worn[slot] = id == null ? null : id; c.wornAt = now(); write('cos', c); return true; }
  function avatarPatch(cos){ cos = cos || read('cos'); var p = {};
    ['avatar', 'title', 'banner', 'border', 'nameEffect'].forEach(function(s){ var cat = categoryOf(s), f = CAT.categories[cat].legacyField, id = cos.worn[s];
      if(id === undefined) return; var it = item(worn(s, cos)); if(it && it.legacy !== undefined && it.legacy !== null) p[f] = it.legacy; else if(it && f === 'nameFx') p[f] = null; });
    p.decor = ['decor1', 'decor2', 'decor3'].map(function(s){ var id = worn(s, cos); return id ? id.split(':')[1] : null; });
    var pet = worn('pet1', cos); p.pet = pet ? pet.split(':')[1] : null;
    var pub = publicLook(lookOf(cos)); Object.keys(pub).forEach(function(k){ p[k] = pub[k]; });
    return p; }
  function blankLook(){ return {back: null, arrival: null, farewell: null, finish: null, skins: {}}; }
  function lookOf(cos){ cos = cos || read('cos'); var L = blankLook();
    [['card-back', 'back'], ['arrival', 'arrival'], ['farewell', 'farewell']].forEach(function(p){ var it = item(worn(p[0], cos)); if(it && it.source.kind !== 'default') L[p[1]] = it; });
    var f = cos.worn.foil, fi = f ? item(f) : null; if(fi && fi.category === 'foil' && isOwned(f, cos)) L.finish = fi;
    Object.keys(cos.worn).forEach(function(s){ var id = categoryOf(s) === 'card-skin' ? worn(s, cos) : null, it = id ? item(id) : null; if(it) L.skins[it.card] = it; });
    return L; }
  var lookMemo = {raw: undefined, val: null};
  function myLook(){ var raw = store.get(KEYS.cos); if(raw !== lookMemo.raw || !lookMemo.val) lookMemo = {raw: raw, val: lookOf(read('cos'))}; return lookMemo.val; }
  function publicLook(L){ L = L || myLook(); var s = function(it){ return it ? it.id.split(':')[1] : null; }, sk = Object.keys(L.skins).map(function(c){ return s(L.skins[c]); });
    return {cardBack: s(L.back), arrival: s(L.arrival), farewell: s(L.farewell), skins: sk.length ? sk.slice(0, 40) : null}; }
  function cleanLook(x){ x = obj(x); var L = blankLook(), pick = function(cat, v){ var it = typeof v === 'string' && v.length < 60 ? item(cat + ':' + v) : null; return it && it.category === cat && it.source.kind !== 'default' ? it : null; };
    L.back = pick('card-back', x.cardBack); L.arrival = pick('arrival', x.arrival); L.farewell = pick('farewell', x.farewell);
    (Array.isArray(x.skins) ? x.skins : []).slice(0, 40).forEach(function(v){ var it = pick('card-skin', v); if(it) L.skins[it.card] = it; });
    return L; }
  function migrateAvatar(av){ av = obj(av); var c = read('cos'), changed = false;
    ['avatar', 'title', 'banner', 'border'].forEach(function(s){ var cat = categoryOf(s), f = CAT.categories[cat].legacyField;
      if(c.worn[s] !== undefined || av[f] == null) return;
      var it = CAT.categories[cat].items.filter(function(x){ return x.legacy === av[f]; })[0]; if(!it) return;
      if(it.source.kind !== 'default' && !c.owned[it.id]) c.owned[it.id] = {at: now(), kind: 'migrated', ref: 'avatar'};
      c.worn[s] = it.id; changed = true; });
    if(changed) write('cos', c); return changed; }
  function unlocked(spec, ctx){ spec = spec || {}; ctx = ctx || {};
    try{ switch(spec.kind){
      case undefined: case 'start': return true;
      case 'mapClear': return !!(ctx.mapCleared && ctx.mapCleared(spec.map));
      case 'achievement': return !!(spec.id && ctx.achievement && ctx.achievement(spec.id));
      case 'arena': return !!(ctx.rankAtLeast && ctx.rankAtLeast(spec.rank));
      case 'level': return num(ctx.level) >= (spec.level || 1e9);
    } }catch(e){} return false; }
  function slotOpen(slot, ctx){ var s = PROFILE_SLOT[slot]; return s ? unlocked(s.unlock, ctx) : !!categoryOf(slot); }
  function badgeSlots(ctx){ var n = 0; (CAT.badgeSlots || []).forEach(function(b){ if(unlocked(b.unlock, ctx)) n = Math.max(n, b.slots); }); return n; }
  function statLineSlots(ctx){ var n = 0; (((CAT.profileUnlocks || {}).statLineSlots) || []).forEach(function(b){ if(unlocked(b.unlock, ctx)) n = Math.max(n, b.lines); }); return n; }
  function statsOpen(ctx){ return (((CAT.profileUnlocks || {}).stats) || []).filter(function(s){ return unlocked(s.unlock, ctx); }); }
  function collectionLevelOpen(ctx){ return unlocked(((CAT.profileUnlocks || {}).collectionLevel || {}).unlock, ctx); }
  function catchUp(ctx, rng){ ctx = ctx || {}; var got = [], packs = [], maps = {};
    ITEMS.forEach(function(it){ if(it.map != null) maps[it.map] = 1; });
    Object.keys(maps).map(Number).forEach(function(n){
      if(ctx.mapCleared && ctx.mapCleared(n)) got = got.concat(grantEvent({kind: 'mapClear', map: n}));
      if(ctx.bossBeaten && ctx.bossBeaten(n)) got = got.concat(grantEvent({kind: 'bossFirst', map: n}));
      var k = ctx.skirmishWins ? num(ctx.skirmishWins(n)) : 0; for(var i = 0; i < k; i++){ var g = grantEvent({kind: 'skirmish', map: n}); if(!g.length) break; got = got.concat(g); } });
    ITEMS.forEach(function(it){ var a = it.source.achievement; if(it.source.kind === 'achievement' && a && ctx.achievementClaimed && ctx.achievementClaimed(a)) got = got.concat(grantEvent({kind: 'achievement', id: a})); });
    if(ctx.level) got = got.concat(grantEvent({kind: 'level', level: ctx.level}));
    packMaps().forEach(function(m){ if(ctx.mapCleared && ctx.mapCleared(m)){ var r = openPack(m, rng); if(r && r.fresh) packs.push(r.id); } });
    return {granted: got, packs: packs}; }
  function isNew(id, cos){ cos = cos || read('cos'); return !!cos.owned[id] && cos.seen.indexOf(id) < 0; }
  function markSeen(ids){ var c = read('cos'), add = (ids || []).filter(function(id){ return c.owned[id] && c.seen.indexOf(id) < 0; }); if(!add.length) return;
    c.seen = c.seen.concat(add); write('cos', c); }
  function profile(){ return read('profile'); }
  function setProfile(patch){ var p = read('profile'); Object.keys(obj(patch)).forEach(function(k){ p[k] = patch[k]; }); p.at = now(); p = norm.profile(p); p.at = now(); write('profile', p); return p; }
  function stats(){ return read('stats'); }
  function statAdd(counter, n){ if(STAT_NUM.indexOf(counter) < 0) return; var s = read('stats'); s[counter] = num(s[counter] + num(n)); write('stats', s); }
  function fightEnd(o){ o = obj(o); var s = read('stats');
    s.fights += 1; s.damageDone += num(o.damageDone); s.damageTaken += num(o.damageTaken); s.biggestHit = Math.max(s.biggestHit, num(o.biggestHit));
    (Array.isArray(o.cards) ? o.cards : []).forEach(function(id){ if(typeof id === 'string' && id.length < 80) s.cardUse[id] = num(s.cardUse[id]) + 1; });
    if(o.won){ s.wins += 1; s.curStreak += 1; s.bestStreak = Math.max(s.bestStreak, s.curStreak); if(o.flawless) s.flawlessWins += 1;
      (Array.isArray(o.tribes) ? o.tribes : []).forEach(function(t){ if(typeof t === 'string' && t.length < 40) s.tribeWins[t] = num(s.tribeWins[t]) + 1; }); }
    else { s.curStreak = 0; if(o.road && o.map != null) s.mapLosses[String(o.map)] = num(s.mapLosses[String(o.map)]) + 1; }
    write('stats', s); return s; }
  function topOf(m){ var best = null, n = 0; Object.keys(obj(m)).forEach(function(k){ if(m[k] > n){ n = m[k]; best = k; } }); return best; }
  function parse(x){ try{ return JSON.parse(x || 'null'); }catch(e){ return null; } }
  var merge = {
    cos: function(a, b){ var A = norm.cos(parse(a)), B = norm.cos(parse(b)), out = norm.cos(A.wornAt >= B.wornAt ? A : B);
      Object.keys(A.owned).concat(Object.keys(B.owned)).forEach(function(id){ var x = A.owned[id], y = B.owned[id]; out.owned[id] = !x ? y : (!y ? x : (x.at && (!y.at || x.at <= y.at) ? x : y)); });
      Object.keys(A.packsOpened).concat(Object.keys(B.packsOpened)).forEach(function(m){ out.packsOpened[m] = A.packsOpened[m] || B.packsOpened[m]; });
      out.seen = A.seen.concat(B.seen.filter(function(id){ return A.seen.indexOf(id) < 0; }));
      out.skirmishDrops = Math.max(A.skirmishDrops, B.skirmishDrops); return JSON.stringify(out); },
    profile: function(a, b){ var A = norm.profile(parse(a)), B = norm.profile(parse(b)); return JSON.stringify(A.at >= B.at ? A : B); },
    stats: function(a, b){ var A = norm.stats(parse(a)), B = norm.stats(parse(b)), out = norm.stats(A);
      STAT_NUM.forEach(function(k){ out[k] = Math.max(A[k], B[k]); });
      out.since = Math.min(A.since || now(), B.since || now());
      ['cardUse', 'tribeWins', 'mapLosses'].forEach(function(k){ Object.keys(B[k]).forEach(function(id){ out[k][id] = Math.max(num(A[k][id]), B[k][id]); }); });
      return JSON.stringify(out); }
  };
  merge[KEYS.cos] = merge.cos; merge[KEYS.profile] = merge.profile; merge[KEYS.stats] = merge.stats;
  var api = {
    KEYS: KEYS, catalogue: CAT, items: function(){ return ITEMS.slice(); }, item: item, categoryOf: categoryOf, defaultOf: defaultOf,
    rank: function(r){ return RANK[r] != null ? RANK[r] : -1; }, slots: function(){ return SLOTS.slice(); },
    load: function(){ return read('cos'); }, isOwned: isOwned, grant: grant, grantEvent: grantEvent,
    shelf: shelf, buy: buy, pool: pool, weightOf: weightOf, rollPack: rollPack, packMaps: packMaps, openPack: openPack, dropChance: dropChance, skirmishDrop: skirmishDrop,
    worn: worn, wear: wear, avatarPatch: avatarPatch, migrateAvatar: migrateAvatar,
    skinSlot: skinSlot, lookOf: lookOf, myLook: myLook, publicLook: publicLook, cleanLook: cleanLook,
    unlocked: unlocked, slotOpen: slotOpen, badgeSlots: badgeSlots, statLineSlots: statLineSlots, statsOpen: statsOpen, collectionLevelOpen: collectionLevelOpen,
    catchUp: catchUp, isNew: isNew, markSeen: markSeen, profile: profile, setProfile: setProfile,
    stats: stats, statAdd: statAdd, fightEnd: fightEnd, topOf: topOf, merge: merge, norm: norm,
    useStorage: function(s){ store = s; }, onChange: null
  };
  if(typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BramblewoodCosmetics = api;
})(typeof window !== 'undefined' ? window : globalThis);
(function(){
'use strict';
if(typeof window === 'undefined' || typeof document === 'undefined') return;
const W = window, D = document;
const ORDER = ['none', 'low', 'med', 'high'];
const lvl = ()=>{ try{ return typeof fxLevel === 'function' ? fxLevel() : 'high'; }catch(e){ return 'high'; } };
const atLeast = l=> ORDER.indexOf(lvl()) >= ORDER.indexOf(l);
const reduced = ()=>{ try{ return typeof reducedMotion === 'function' ? reducedMotion() : !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; } };
const live = ()=>{ try{ return typeof matchState !== 'undefined' && !!matchState && !matchState.over; }catch(e){ return false; } };
const sound = (n, ...a)=>{ try{ if(typeof SoundKit !== 'undefined' && typeof SoundKit[n] === 'function') SoundKit[n](...a); }catch(e){} };
const rng = seed=>{ let s = seed >>> 0 || 1; return ()=> (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
const SWING = 'cubic-bezier(.6,.02,.3,1)', OUT = 'cubic-bezier(.2,.7,.3,1)', IN = 'cubic-bezier(.5,0,.8,.4)';
const CSS = `
.bwp-layer{position:fixed; inset:0; z-index:92; /* 2026-11-27 (UISWEEP3): below the bar (95), so Home, Settings and the Map button stay reachable while a curtain is up */ overflow:hidden; pointer-events:auto; cursor:pointer; contain:strict;}
.bwp-layer.is-hosted{position:absolute; z-index:50;}
.bwp-layer i, .bwp-layer b{position:absolute; display:block; pointer-events:none;}
.bwp-layer > i{will-change:transform, opacity;}
.bwp-glow{left:50%; top:52%; width:50vmax; height:50vmax; margin:-25vmax 0 0 -25vmax; border-radius:50%; opacity:0;
  background:radial-gradient(circle, rgba(255,230,170,1) 0, rgba(255,186,96,.72) 16%, rgba(255,150,60,.3) 32%, rgba(255,150,60,0) 52%);}
.bwp-glow.is-gold{background:radial-gradient(circle, rgba(255,240,190,.92) 0, rgba(240,196,90,.55) 16%, rgba(214,160,50,.18) 34%, rgba(214,160,50,0) 52%);}
.bwp-mote{left:50%; top:50%; width:6px; height:6px; margin:-3px; border-radius:50%; opacity:0; background:#fff0c4; box-shadow:0 0 8px 3px rgba(255,190,90,.6);}
/* the shop: an indigo-and-canvas tent (the cart's awning stripes), tied back to the poles */
.bwp-shop .bwp-flap{top:0; bottom:0; width:calc(50% + 12px); box-shadow:0 0 34px rgba(0,0,0,.5);
  background:linear-gradient(180deg, rgba(24,14,30,.45), rgba(24,14,30,0) 22%, rgba(24,14,30,0) 70%, rgba(24,14,30,.55)), linear-gradient(rgba(96,64,34,.3), rgba(96,64,34,.3)),
    repeating-linear-gradient(90deg, rgba(0,0,0,.26) 0, rgba(0,0,0,0) 20px, rgba(255,240,210,.08) 38px, rgba(0,0,0,0) 56px, rgba(0,0,0,.26) 76px),
    repeating-linear-gradient(0deg, rgba(255,255,255,.05) 0 1px, transparent 1px 4px),
    repeating-linear-gradient(90deg, #3b4a78 0 36px, #303d66 36px 38px, #d9c7a6 38px 74px, #c4b28e 74px 76px);}
.bwp-shop .bwp-flap.is-l{left:0; transform-origin:0 0;}
.bwp-shop .bwp-flap.is-r{right:0; transform-origin:100% 0; background-position:right top;}
.bwp-shop .bwp-flap b{top:0; bottom:0; width:16px; background:linear-gradient(90deg, rgba(20,14,30,.55), rgba(20,14,30,.15)), #2c3760;}
.bwp-shop .bwp-flap.is-l b{right:0; background:radial-gradient(ellipse 6px 12px at 50% 30%, #a87a44 0 92%, transparent) no-repeat, radial-gradient(ellipse 6px 12px at 50% 52%, #a87a44 0 92%, transparent) no-repeat,
    radial-gradient(ellipse 6px 12px at 50% 74%, #a87a44 0 92%, transparent) no-repeat, repeating-linear-gradient(180deg, #e9dcc0 0 7px, transparent 7px 13px) 4px 0 / 2px 100% no-repeat, linear-gradient(270deg, rgba(20,14,30,.6), rgba(20,14,30,.1)), #2c3760;}
.bwp-shop .bwp-flap.is-r b{left:0; background:repeating-linear-gradient(180deg, #e9dcc0 0 7px, transparent 7px 13px) 10px 0 / 2px 100% no-repeat, linear-gradient(90deg, rgba(20,14,30,.6), rgba(20,14,30,.1)), #2c3760;}
.bwp-shop .bwp-flap::after{content:''; position:absolute; top:0; bottom:0; width:70px; background:linear-gradient(90deg, rgba(255,200,120,0), rgba(255,200,120,.38));} /* lantern light on the inner edge */
.bwp-shop .bwp-flap.is-l::after{right:16px;} .bwp-shop .bwp-flap.is-r::after{left:16px; transform:scaleX(-1);}
.bwp-slit{left:50%; top:0; bottom:0; width:28px; margin-left:-14px; opacity:0; background:linear-gradient(90deg, rgba(255,190,100,0), rgba(255,214,140,.7) 30%, rgba(255,246,214,1) 50%, rgba(255,214,140,.7) 70%, rgba(255,190,100,0));}
.bwp-valance{left:-8px; right:-8px; top:0; height:44px; background:repeating-linear-gradient(90deg, #3b4a78 0 40px, #d9c7a6 40px 80px); box-shadow:0 6px 10px rgba(0,0,0,.35);
  -webkit-mask:linear-gradient(#000 0 0) top / 100% 30px no-repeat, radial-gradient(circle at 20px 30px, #000 12px, transparent 12.5px) 0 0 / 40px 44px repeat-x;
          mask:linear-gradient(#000 0 0) top / 100% 30px no-repeat, radial-gradient(circle at 20px 30px, #000 12px, transparent 12.5px) 0 0 / 40px 44px repeat-x;}
/* the Premium shop: a gilded pavilion, plum velvet with gold braid, a Gold Leaf crest that unclasps */
.bwp-premium .bwp-flap{top:0; bottom:0; width:calc(50% + 10px); box-shadow:0 0 40px rgba(0,0,0,.55);
  background:repeating-linear-gradient(90deg, rgba(0,0,0,.34) 0, rgba(0,0,0,0) 24px, rgba(255,170,215,.12) 42px, rgba(0,0,0,0) 60px, rgba(0,0,0,.34) 84px), linear-gradient(180deg, #6e1a44, #4c1030 58%, #300a1e);}
.bwp-premium .bwp-flap.is-l{left:0; transform-origin:0 0;}
.bwp-premium .bwp-flap.is-r{right:0; transform-origin:100% 0;}
.bwp-premium .bwp-flap b{top:0; bottom:0; width:12px; background:linear-gradient(90deg, #8a6420, #f5d77e 45%, #b8862b);}
.bwp-premium .bwp-flap.is-l b{right:0;} .bwp-premium .bwp-flap.is-r b{left:0;}
.bwp-premium .bwp-flap::after{content:''; position:absolute; left:0; right:0; bottom:0; height:30px; border-top:4px solid #e8c06a;
  background:repeating-linear-gradient(90deg, #e8c06a 0 3px, #a87a24 3px 5px, transparent 5px 9px);}
.bwp-pelmet{left:-6px; right:-6px; top:0; height:64px; box-shadow:0 8px 14px rgba(0,0,0,.45);
  border-bottom:5px solid #d9ae4e;}
.bwp-pelmet{background:repeating-linear-gradient(90deg, rgba(0,0,0,.22) 0, rgba(0,0,0,0) 14px, rgba(255,170,215,.08) 24px, rgba(0,0,0,0) 34px, rgba(0,0,0,.22) 48px), linear-gradient(180deg, #5a1236, #3e0c26);}
.bwp-pelmet::before{content:''; position:absolute; left:0; right:0; top:8px; height:3px; background:repeating-linear-gradient(90deg, #e8c06a 0 6px, #a87a24 6px 9px);}
.bwp-pelmet::after{content:''; position:absolute; left:0; right:0; top:100%; height:26px;
  background:radial-gradient(circle at 24px 2px, #f3d27a 0 4px, #8a6420 4.5px 5px, transparent 5.5px) 0 14px / 48px 12px repeat-x,
    radial-gradient(ellipse 24px 16px at 24px 0, #4c1030 0 90%, #e8c06a 91% 99%, transparent 100%) 0 0 / 48px 17px repeat-x;}
.bwp-crest{left:50%; top:26px; width:70px; height:70px; margin-left:-35px; border-radius:50%; overflow:hidden;
  background:radial-gradient(circle at 36% 30%, #fff6cc, #f3d27a 30%, #c4922e 66%, #7a5418);
  box-shadow:0 0 0 4px #4c1030, 0 0 0 7px #e8c06a, 0 8px 18px rgba(0,0,0,.5);}
.bwp-crest::before{content:''; position:absolute; left:50%; top:50%; width:30px; height:30px; margin:-15px 0 0 -15px; border-radius:0 100% 0 100%; transform:rotate(45deg);
  background:linear-gradient(135deg, #b8501a, #7a2a10); box-shadow:inset 0 0 0 2px rgba(255,230,160,.5);}
.bwp-crest::after{content:''; position:absolute; left:50%; top:24%; bottom:24%; width:2px; margin-left:-1px; background:rgba(255,230,160,.8); transform:rotate(45deg);}
.bwp-crest b{top:-10%; bottom:-10%; left:0; width:30%; background:linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.75), rgba(255,255,255,0)); transform:translateX(-140%) skewX(-18deg);}
.bwp-rays{left:50%; top:40%; width:85vmax; height:85vmax; margin:-42.5vmax 0 0 -42.5vmax; border-radius:50%; opacity:0;
  background:repeating-conic-gradient(from 0deg, rgba(255,226,150,.42) 0 5deg, rgba(255,226,150,0) 5deg 15deg);
  -webkit-mask:radial-gradient(circle, #000 0, rgba(0,0,0,.6) 22%, transparent 50%); mask:radial-gradient(circle, #000 0, rgba(0,0,0,.6) 22%, transparent 50%);}
.bwp-gleaf{left:50%; top:60px; width:19px; height:19px; margin:-9.5px; border-radius:0 100% 0 100%; opacity:0;
  background:linear-gradient(135deg, transparent 46%, rgba(140,90,20,.75) 46% 54%, transparent 54%), linear-gradient(135deg, #fff6c0, #f5c842 40%, #d99a1e 70%, #9a6412);
  box-shadow:inset 0 0 0 1px rgba(122,84,24,.6), 0 0 6px rgba(255,214,110,.55);}
/* the Nest (UI52): an egg in the nest's hollow (the seeded twig SVG, nestTwigs(), cut round) wobbles, cracks and its top flies off in a burst of warm light and down */
.bwp-dim{inset:0; opacity:0; background:radial-gradient(ellipse 70% 60% at 50% 48%, rgba(46,28,12,.72), rgba(16,9,4,.9));}
.bwp-nestring{border-radius:50%; -webkit-mask:radial-gradient(circle closest-side, #000 80%, transparent 100%); mask:radial-gradient(circle closest-side, #000 80%, transparent 100%);}
.bwp-egg{transform-origin:50% 92%; border-radius:50% 50% 46% 46% / 60% 60% 40% 40%; box-shadow:inset -6px -8px 12px rgba(120,90,50,.35);
  background:radial-gradient(circle at 30% 34%, rgba(150,110,60,.5) 0 2px, transparent 2.5px) 0 0 / 13px 15px, radial-gradient(ellipse at 36% 28%, #fffdf4, #f2e6c8 55%, #d8c49a);}
.bwp-egg.is-top{clip-path:polygon(0 0, 100% 0, 100% 50%, 86% 58%, 72% 47%, 57% 58%, 43% 47%, 28% 58%, 14% 48%, 0 56%);}
.bwp-egg.is-bot{clip-path:polygon(0 56%, 14% 48%, 28% 58%, 43% 47%, 57% 58%, 72% 47%, 86% 58%, 100% 50%, 100% 100%, 0 100%);}
.bwp-down{left:50%; top:50%; width:16px; height:24px; margin:-12px 0 0 -8px; opacity:0; border-radius:50% 50% 45% 45%;
  background:linear-gradient(90deg, transparent 47%, rgba(190,170,140,.8) 47% 53%, transparent 53%) 0 40% / 100% 60% no-repeat, radial-gradient(ellipse at 40% 30%, #fffaf0, #eadfc8 58%, rgba(234,223,200,0) 72%);}
/* the Codex (UI52): the closed book in the middle of the screen opens on its spine, sliding so the spine ends in the middle, then one page turns on it */
.bwp-codex{perspective:1600px;}
.bwp-bk, .bwp-leaf{transform-style:preserve-3d;}
.bwp-bk-r{inset:3px 0; border-radius:2px 8px 8px 2px; box-shadow:inset -3px 0 0 #d9c9a2, inset -5px 0 0 #c4b28a, 0 18px 38px rgba(0,0,0,.5);
  background:linear-gradient(90deg, rgba(90,60,30,.32), rgba(90,60,30,0) 9%), repeating-linear-gradient(180deg, transparent 0 13px, rgba(90,70,40,.2) 13px 14px) 16% 14% / 68% 64% no-repeat, #efe3c4;}
.bwp-leaf{inset:0; transform-origin:0 50%;}
.bwp-face{inset:0; backface-visibility:hidden; -webkit-backface-visibility:hidden;}
.bwp-face.is-back{transform:rotateY(180deg);}
.bwp-pg{inset:3px 0; border-radius:2px 8px 8px 2px; background:linear-gradient(90deg, rgba(90,60,30,.3), rgba(90,60,30,0) 10%), repeating-linear-gradient(180deg, transparent 0 13px, rgba(90,70,40,.2) 13px 14px) 16% 14% / 68% 64% no-repeat, #f3e8cc;}
.bwp-pg::before{content:''; position:absolute; left:20%; right:20%; top:6%; height:5%; border-radius:3px; background:rgba(120,80,40,.4);} /* the turning page has a heading, so it reads against the page under it */
.bwp-pg::after{content:''; position:absolute; left:16%; top:16%; width:14%; aspect-ratio:1; border-radius:3px; background:#a8452a; box-shadow:inset 0 0 0 2px #e2b65a;}
.bwp-pg.is-back{border-radius:8px 2px 2px 8px; background:linear-gradient(270deg, rgba(90,60,30,.3), rgba(90,60,30,0) 10%), repeating-linear-gradient(180deg, transparent 0 13px, rgba(90,70,40,.2) 13px 14px) 16% 14% / 68% 64% no-repeat, #f3e8cc;}
.bwp-cv{border-radius:3px 10px 10px 3px; box-shadow:inset 0 0 0 2px rgba(30,12,4,.6), 0 18px 38px rgba(0,0,0,.45);
  background:linear-gradient(90deg, rgba(0,0,0,.55), rgba(0,0,0,.15) 9%, rgba(255,210,150,.12) 10%, rgba(0,0,0,0) 13%), radial-gradient(ellipse 70% 55% at 55% 45%, rgba(255,220,170,.14), transparent 70%), linear-gradient(160deg, #6e3a20, #4a2412 58%, #331607);}
.bwp-cv::before{content:''; position:absolute; inset:8% 8% 8% 15%; border:2px solid #c9a24a; border-radius:5px; box-shadow:inset 0 0 0 4px rgba(0,0,0,0), inset 0 0 0 5px rgba(201,162,74,.7);}
.bwp-cv::after{content:''; position:absolute; left:37%; top:50%; width:34%; aspect-ratio:1; margin-top:-17%; border-radius:50%;
  background:radial-gradient(circle, #2e6a5c 0 9%, #f3d684 9.5% 13%, transparent 13.5% 54%, #c9a24a 55% 60%, transparent 61% 67%, #e6c272 68% 73%, #8a6a2a 74% 76%, transparent 77%);}
.bwp-cv-in{border-radius:10px 3px 3px 10px; background:linear-gradient(270deg, rgba(70,44,20,.45), rgba(70,44,20,0) 9%), radial-gradient(ellipse 30% 14% at 30% 30%, rgba(60,110,120,.32), transparent 70%),
  radial-gradient(ellipse 26% 20% at 66% 64%, rgba(176,96,40,.28), transparent 70%), repeating-radial-gradient(ellipse 60% 40% at 40% 50%, rgba(90,120,120,.08) 0 5px, transparent 5px 12px), #ede0c0;}
/* the Camp: the tent's door is rolled up, the campfire glows behind it */
.bwp-door{inset:0; transform-origin:50% 0;
  background:radial-gradient(ellipse 120% 90% at 50% 40%, transparent 55%, rgba(30,10,6,.55) 100%), repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0 1px, transparent 1px 3px),
    repeating-linear-gradient(90deg, #6e2a20 0 70px, #521d16 70px 73px, #78302a 73px 143px, #521d16 143px 146px), #6b2a1f;}
.bwp-door::after{content:''; position:absolute; left:0; right:0; bottom:0; height:14px; background:repeating-linear-gradient(90deg, #e9dcc0 0 9px, transparent 9px 15px) 0 4px / 100% 2px no-repeat, #4a1a12;}
.bwp-roll{left:-2%; right:-2%; height:40px; top:calc(100% - 40px); border-radius:20px; box-shadow:0 6px 12px rgba(0,0,0,.45);
  background:repeating-linear-gradient(90deg, rgba(0,0,0,.18) 0 2px, transparent 2px 73px), linear-gradient(180deg, #3a120e, #8a3a2a 30%, #b4604e 44%, #6e2a20 70%, #2e0e0a);}
.bwp-rope{top:0; bottom:20px; width:5px; margin-left:-2.5px; transform-origin:50% 0; background:repeating-linear-gradient(160deg, #d9b47a 0 4px, #8a6a3a 4px 7px); box-shadow:0 2px 3px rgba(0,0,0,.4);}
.bwp-fire{left:50%; bottom:-12.5vh; width:60vmax; height:35vh; margin-left:-30vmax; border-radius:50%; opacity:0;
  background:radial-gradient(ellipse at 50% 70%, rgba(255,190,90,.85), rgba(255,120,40,.4) 30%, rgba(255,110,30,0) 62%);}
.bwp-ember{left:50%; bottom:6vh; width:5px; height:5px; margin-left:-2.5px; border-radius:50%; opacity:0; background:#ffd27a; box-shadow:0 0 8px 2px rgba(255,130,40,.8);}
/* the Stomping Grounds (UI52): the arena's timber gates, hinged at the screen's sides, swing open toward you and out of sight; sun and sand dust come through */
.bwp-stomp{perspective:1300px;}
.bwp-gate{top:0; bottom:0; width:50%; box-shadow:inset 0 0 70px rgba(0,0,0,.55); backface-visibility:hidden; -webkit-backface-visibility:hidden;
  background:radial-gradient(circle, #9a9088 0 3px, #3a332e 3px 4px, transparent 4.5px) 23px 15% / 46px 24px repeat-x, radial-gradient(circle, #9a9088 0 3px, #3a332e 3px 4px, transparent 4.5px) 23px 82% / 46px 24px repeat-x,
    linear-gradient(180deg, transparent 12%, #2e2824 12% 18%, transparent 18% 79%, #2e2824 79% 85%, transparent 85%),
    repeating-linear-gradient(90deg, rgba(0,0,0,.45) 0 3px, rgba(255,220,170,.06) 3px 6px, transparent 6px 46px), linear-gradient(180deg, #84593a, #6a4628 50%, #553620);}
.bwp-gate.is-l{left:0; transform-origin:0 50%;} .bwp-gate.is-r{right:0; transform-origin:100% 50%;}
.bwp-gate b{top:50%; width:46px; height:46px; margin-top:-23px; border-radius:50%; border:6px solid #3a332e; box-shadow:0 3px 0 rgba(0,0,0,.35), inset 0 0 0 2px #8a8078;}
.bwp-gate.is-l b{right:22px;} .bwp-gate.is-r b{left:22px;}
.bwp-sun{left:50%; top:0; bottom:0; width:60px; margin-left:-30px; opacity:0; background:linear-gradient(90deg, rgba(255,226,160,0), rgba(255,236,190,.9), rgba(255,226,160,0));}
.bwp-dust{left:50%; bottom:2vh; width:120px; height:80px; margin-left:-60px; border-radius:50%; opacity:0;
  background:radial-gradient(ellipse, rgba(214,182,128,.85), rgba(190,156,104,.4) 50%, rgba(190,156,104,0) 70%);}
/* the Inventory (UI52): the satchel in the middle pops up, its flap flips open over the top and a few of your things hop out */
.bwp-inventory{perspective:900px;}
.bwp-bagw{transform-style:preserve-3d;}
.bwp-bag{left:0; right:0; bottom:0; height:78%; border-radius:16px 16px 24px 24px; box-shadow:0 16px 30px rgba(0,0,0,.5), inset 0 -7px 0 rgba(0,0,0,.2);
  background:radial-gradient(ellipse 70% 50% at 50% 30%, rgba(255,220,170,.14), transparent 70%), linear-gradient(180deg, #8a5630, #6a3e1e 64%, #52300f);}
.bwp-bag::before{content:''; position:absolute; inset:10px; border:2px dashed rgba(240,210,160,.6); border-radius:10px 10px 18px 18px;}
.bwp-bagin{left:9%; right:9%; top:16%; height:16%; border-radius:50%; background:radial-gradient(ellipse at 50% 70%, #1a0d04, #2e1a0a 70%, #4a2a12);}
.bwp-bflap{left:-2%; right:-2%; top:18%; height:52%; transform-origin:50% 0; border-radius:12px 12px 50% 50% / 12px 12px 34% 34%; box-shadow:0 8px 12px rgba(0,0,0,.4);
  background:radial-gradient(ellipse 60% 40% at 50% 20%, rgba(255,220,170,.16), transparent 70%), linear-gradient(180deg, #9a6238, #7a4a24);}
.bwp-bflap::before{content:''; position:absolute; inset:8px; border:2px dashed rgba(240,210,160,.6); border-radius:8px 8px 50% 50% / 8px 8px 34% 34%;}
.bwp-bflap::after{content:''; position:absolute; left:50%; bottom:8%; width:26%; height:22%; margin-left:-13%; border-radius:6px; border:5px solid #d9ae4e; box-shadow:inset 0 0 0 2px #8a6420;}
.bwp-item{left:50%; top:50%; width:48px; height:48px; margin:-24px; font-size:38px; line-height:48px; text-align:center; opacity:0;}
/* ambient life while a place is open: transform and opacity only, behind the panels */
.bwp-host{position:relative;}
.bwp-host > .bwp-amb{position:absolute !important; inset:0; z-index:0 !important; pointer-events:none; overflow:hidden; border-radius:inherit;}
.bwp-amb.is-fixed{position:fixed; inset:0; z-index:1; pointer-events:none; overflow:hidden;}
.bwp-amb i{position:absolute; display:block; pointer-events:none;}
.bwp-amb .bwp-lamp{left:8%; right:8%; top:0; height:230px; background:radial-gradient(ellipse 50% 62% at 50% 22%, rgba(255,196,110,.42), rgba(255,196,110,0) 72%); animation:bwpFlicker 3.4s linear infinite;}
.bwp-amb .bwp-lamp.is-gold{background:radial-gradient(ellipse 50% 62% at 50% 22%, rgba(255,226,140,.4), rgba(255,226,140,0) 72%); animation-duration:5.2s;}
.bwp-amb .bwp-speck{width:4px; height:4px; border-radius:50%; background:#ffe6a8; box-shadow:0 0 6px 2px rgba(255,190,90,.45); opacity:0; animation:bwpRise linear infinite;}
.bwp-amb .bwp-gleaf{top:-20px; opacity:0; margin:0; animation:bwpFall linear infinite;}
.bwp-amb .bwp-down{top:-24px; margin:0; opacity:0; animation:bwpFall linear infinite;}
.bwp-amb .bwp-fire{left:0; width:100%; margin:0; bottom:-120px; height:300px; animation:bwpFlicker 2.6s linear infinite; background:radial-gradient(ellipse at 50% 70%, rgba(255,170,80,.42), rgba(255,120,40,.16) 34%, rgba(255,110,30,0) 62%);}
.bwp-amb .bwp-ember{bottom:20px; opacity:0; margin:0; animation:bwpRise linear infinite;}
.bwp-amb .bwp-shaft{left:-10%; top:-20%; width:46%; height:150%; transform:rotate(24deg); transform-origin:0 0;
  background:linear-gradient(90deg, rgba(255,236,190,0), rgba(255,236,190,.09) 30%, rgba(255,236,190,.12) 50%, rgba(255,236,190,.09) 70%, rgba(255,236,190,0)); animation:bwpBreathe 8s ease-in-out infinite;}
.bwp-amb .bwp-shaft .bwp-speck{animation-name:bwpDrift;}
@keyframes bwpFlicker{0%,100%{opacity:1;} 12%{opacity:.82;} 19%{opacity:.97;} 41%{opacity:.86;} 58%{opacity:1;} 73%{opacity:.8;} 86%{opacity:.94;}}
@keyframes bwpBreathe{0%,100%{opacity:.55;} 50%{opacity:1;}}
@keyframes bwpRise{0%{transform:translate(0,0); opacity:0;} 15%{opacity:.9;} 80%{opacity:.6;} 100%{transform:translate(var(--dx, 18px), var(--dy, -160px)); opacity:0;}}
@keyframes bwpDrift{0%{transform:translate(0,0); opacity:0;} 25%{opacity:.85;} 75%{opacity:.7;} 100%{transform:translate(var(--dx, 30px), var(--dy, 60px)); opacity:0;}}
@keyframes bwpFall{0%{transform:translate(0,0) rotate(0deg); opacity:0;} 10%{opacity:.9;} 50%{transform:translate(var(--dx, 30px), calc(var(--dy, 420px) / 2)) rotate(160deg);} 90%{opacity:.8;}
  100%{transform:translate(calc(var(--dx, 30px) * -.4), var(--dy, 420px)) rotate(320deg); opacity:0;}}
body.bwp-on-shop #view-shop.cart-scene::before, body.bwp-on-premium #view-shop.cart-scene::before{transform-origin:50% 0; animation:bwpBreeze 6.5s ease-in-out infinite;}
@keyframes bwpBreeze{0%,100%{transform:none;} 30%{transform:scaleY(1.07) skewX(-.6deg);} 55%{transform:scaleY(.97);} 78%{transform:scaleY(1.04) skewX(.5deg);}}
html[data-fx="low"] .bwp-amb, html[data-fx="none"] .bwp-amb{display:none;}
html[data-fx="low"] body.bwp-on-shop #view-shop.cart-scene::before, html[data-fx="none"] body.bwp-on-shop #view-shop.cart-scene::before{animation:none;}
@media (prefers-reduced-motion: reduce){ .bwp-amb{display:none;} body.bwp-on-shop #view-shop.cart-scene::before, body.bwp-on-premium #view-shop.cart-scene::before{animation:none;} }
@media (max-width:560px){ .bwp-gate b{width:34px; height:34px; margin-top:-17px; border-width:5px;} .bwp-item{font-size:30px;} }
`;
let twigs = '';
function nestTwigs(){
  if(twigs) return twigs;
  const R = rng(42), C = ['#24160a', '#3a2614', '#4f3620', '#6b4c2e', '#87643e', '#a9834f', '#c9a46a', '#dcbc84'];
  let p = '';
  for(let k = 0; k < 520; k++){
    const r = 84 + Math.pow(R(), 1.35) * 640, a = R() * 6.2832, t = a + 1.5708 + (R() - .5) * 1.1, L = 30 + R() * 95, bend = (R() - .5) * 26;
    const x = 500 + Math.cos(a) * r, y = 500 + Math.sin(a) * r, dx = Math.cos(t) * L / 2, dy = Math.sin(t) * L / 2, f = n=> n.toFixed(0);
    p += `<path d="M${f(x - dx)} ${f(y - dy)}Q${f(x + bend * Math.cos(a))} ${f(y + bend * Math.sin(a))} ${f(x + dx)} ${f(y + dy)}" stroke="${C[(R() * C.length) | 0]}" stroke-width="${(1.6 + R() * 3.4).toFixed(1)}"/>`;
  }
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><defs><radialGradient id="g"><stop offset=".08" stop-color="#7a5836"/><stop offset=".45" stop-color="#4a3320"/>'
    + '<stop offset="1" stop-color="#1e1208"/></radialGradient><clipPath id="c"><path clip-rule="evenodd" d="M0 0H1000V1000H0ZM500 418A82 82 0 1 0 500.1 418Z"/></clipPath></defs>'
    + `<g clip-path="url(#c)"><rect width="1000" height="1000" fill="url(#g)"/><g fill="none" stroke-linecap="round">${p}</g></g></svg>`;
  return twigs = 'radial-gradient(circle closest-side, rgba(20,12,6,0) 0 16.2%, rgba(20,12,6,.9) 16.6%, rgba(20,12,6,.35) 20%, rgba(20,12,6,0) 28%), '
    + 'radial-gradient(circle closest-side, rgba(255,214,150,.2) 0 17%, rgba(255,214,150,0) 40%), url("data:image/svg+xml,' + encodeURIComponent(svg) + '") center / 100% 100% no-repeat';
}
let styled = false;
function css(){ if(styled) return; styled = true; if(D.getElementById('bwp-style')) return; const s = D.createElement('style'); s.id = 'bwp-style'; s.textContent = CSS; (D.head || D.body).appendChild(s); }
let cur = null;
function begin(kind, host, ms, rate){
  css();
  const lay = D.createElement('div');
  lay.className = 'bwp-layer bwp-' + kind + (host === D.body ? '' : ' is-hosted');
  lay.setAttribute('aria-hidden', 'true');
  host.appendChild(lay);
  const run = {kind, lay, ms, rate: rate > 0 ? rate : 1, anims: [], timers: [], done: false};
  run.skip = ()=> run.jump ? run.jump() : finish(run);
  run.tap = ()=> run.jump ? run.jump() : finish(run, true);
  lay.addEventListener('pointerdown', run.tap);
  W.addEventListener('keydown', run.skip, true);
  W.addEventListener('wheel', run.skip, {capture: true, passive: true});
  run.promise = new Promise(res=> run.resolve = res);
  run.timers.push(setTimeout(run.skip, ms / run.rate + 400));
  return run;
}
function finish(run, eat){
  if(run.done) return; run.done = true;
  const lay = run.lay;
  run.timers.forEach(clearTimeout); run.timers.length = 0;
  lay.removeEventListener('pointerdown', run.tap);
  W.removeEventListener('keydown', run.skip, true);
  W.removeEventListener('wheel', run.skip, {capture: true});
  run.anims.forEach(a=>{ try{ a.cancel(); }catch(e){} }); run.anims.length = 0;
  if(eat){
    lay.textContent = ''; lay.style.opacity = '0';
    let t = 0; const gone = ()=>{ clearTimeout(t); lay.removeEventListener('click', swallow, true); lay.remove(); }, swallow = e=>{ e.preventDefault(); e.stopPropagation(); gone(); };
    lay.addEventListener('click', swallow, true); t = setTimeout(gone, 500);
  } else lay.remove();
  if(cur === run) cur = null;
  run.resolve(true);
  if(run.cover && !run.closed){ run.closed = true; run.cover = null; try{ run.onClosed && run.onClosed(); }catch(e){} }
}
function bit(run, cls, style, html){ const i = D.createElement('i'); i.className = cls; if(style) i.style.cssText = style; if(html) i.innerHTML = html; run.lay.appendChild(i); return i; }
function kid(parent, cls, style, html){ const i = D.createElement('i'); i.className = cls; if(style) i.style.cssText = style; if(html) i.innerHTML = html; parent.appendChild(i); return i; }
function an(run, node, frames, ms, delay, ease){
  const a = node.animate(frames, {duration: ms, delay: delay || 0, easing: ease || OUT, fill: 'both'});
  if(run.rate !== 1) a.playbackRate = run.rate;
  run.anims.push(a); return a;
}
function later(run, ms, fn){ run.timers.push(setTimeout(fn, ms / run.rate)); }
function size(run){ const h = run.lay.parentNode; if(h && h !== D.body && h.getBoundingClientRect){ const r = h.getBoundingClientRect(); if(r.width) return {w: r.width, h: r.height}; } return {w: W.innerWidth || 1024, h: W.innerHeight || 768}; }
function motes(run, cls, n, seed, make){
  const R = rng(seed);
  for(let k = 0; k < n; k++){ const m = make(R, k), i = bit(run, cls, m.style, m.html), delay = Math.round(m.delay);
    an(run, i, [{transform: m.from, opacity: 0}, {transform: m.mid || m.from, opacity: m.peak || 1, offset: m.at || .3}, {transform: m.to, opacity: 0}], Math.min(Math.round(m.ms), run.ms - delay), delay, m.ease || OUT); }
}
const fadeOut = (run, at)=> an(run, run.lay, [{opacity: 1}, {opacity: 0}], run.ms - at, at, 'ease-in');
const pair = (run, cls, html)=> [bit(run, cls + ' is-l', '', html), bit(run, cls + ' is-r', '', html)];
const PLACES = {
  shop: {ms: 820, low: 420, play(run, low){
    sound('bushRustle');
    if(low){ const [l, r] = pair(run, 'bwp-flap', '<b></b>'), v = bit(run, 'bwp-valance');
      an(run, l, [{transform: 'none'}, {transform: 'translateX(-102%)'}], 380, 0, SWING); an(run, r, [{transform: 'none'}, {transform: 'translateX(102%)'}], 380, 0, SWING);
      an(run, v, [{transform: 'none'}, {transform: 'translateY(-105%)'}], 200, 220, 'ease-in'); return; }
    const g = bit(run, 'bwp-glow');
    an(run, g, [{transform: 'scale(.5)', opacity: 0}, {transform: 'scale(2.24)', opacity: .95, offset: .45}, {transform: 'scale(3.64)', opacity: 0}], 700, 90);
    const [l, r] = pair(run, 'bwp-flap', '<b></b>');
    an(run, l, [{transform: 'rotate(0deg) scaleX(1)'}, {transform: 'rotate(1.5deg) scaleX(.86)', offset: .22}, {transform: 'rotate(7deg) scaleX(.14)'}], 560, 100, SWING);
    an(run, r, [{transform: 'rotate(0deg) scaleX(1)'}, {transform: 'rotate(-1.5deg) scaleX(.86)', offset: .22}, {transform: 'rotate(-7deg) scaleX(.14)'}], 560, 100, SWING);
    const {w, h} = size(run);
    motes(run, 'bwp-mote', 12, 7, (R, k)=>{ const s = k % 2 ? 1 : -1, x = s * (30 + R() * w * .42), y = -(20 + R() * h * .3) + R() * 60;
      return {from: `translate(${(s * R() * 24).toFixed(0)}px, ${(R() * 80 - 20).toFixed(0)}px) scale(.6)`, mid: `translate(${(x * .45).toFixed(0)}px, ${(y * .4).toFixed(0)}px) scale(1)`,
        to: `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) scale(.4)`, ms: 500 + R() * 140, delay: 170 + R() * 80}; });
    an(run, bit(run, 'bwp-slit'), [{transform: 'scaleX(.4)', opacity: 0}, {transform: 'scaleX(1.6)', opacity: 1, offset: .3}, {transform: 'scaleX(4)', opacity: .85, offset: .6}, {transform: 'scaleX(10)', opacity: 0}], 500, 0);
    an(run, bit(run, 'bwp-valance'), [{transform: 'none'}, {transform: 'translateY(-110%)'}], 220, 540, 'ease-in');
    fadeOut(run, 660);
    later(run, 260, ()=> sound('pitchChime'));
  }},
  premium: {ms: 880, low: 440, play(run, low){
    sound('rareRise');
    if(low){ const [l, r] = pair(run, 'bwp-flap', '<b></b>'), p = bit(run, 'bwp-pelmet');
      an(run, l, [{transform: 'none'}, {transform: 'translateX(-102%)'}], 400, 0, SWING); an(run, r, [{transform: 'none'}, {transform: 'translateX(102%)'}], 400, 0, SWING);
      an(run, p, [{transform: 'none'}, {transform: 'translateY(-130%)'}], 220, 220, 'ease-in'); return; }
    an(run, bit(run, 'bwp-rays'), [{transform: 'rotate(0deg) scale(1.1)', opacity: 0}, {transform: 'rotate(9deg) scale(2)', opacity: .9, offset: .45}, {transform: 'rotate(20deg) scale(2.4)', opacity: 0}], 760, 110);
    an(run, bit(run, 'bwp-glow is-gold'), [{transform: 'scale(.56)', opacity: 0}, {transform: 'scale(2.38)', opacity: .9, offset: .45}, {transform: 'scale(3.64)', opacity: 0}], 700, 120);
    const [l, r] = pair(run, 'bwp-flap', '<b></b>');
    an(run, l, [{transform: 'rotate(0deg) scale(1, 1)'}, {transform: 'rotate(1deg) scale(.9, 1)', offset: .2}, {transform: 'rotate(9deg) scale(.13, .93)'}], 600, 150, SWING);
    an(run, r, [{transform: 'rotate(0deg) scale(1, 1)'}, {transform: 'rotate(-1deg) scale(.9, 1)', offset: .2}, {transform: 'rotate(-9deg) scale(.13, .93)'}], 600, 150, SWING);
    const p = bit(run, 'bwp-pelmet');
    an(run, p, [{transform: 'none'}, {transform: 'translateY(-130%)'}], 240, 560, 'ease-in');
    const {w, h} = size(run);
    motes(run, 'bwp-gleaf', 14, 11, (R, k)=>{ const s = k % 2 ? 1 : -1, x = s * (40 + R() * w * .4), y = 140 + R() * h * .55, rot = s * (200 + R() * 320);
      return {from: 'translate(0px, 0px) rotate(0deg) scale(.5)', mid: `translate(${(x * .55).toFixed(0)}px, ${(y * .25).toFixed(0)}px) rotate(${(rot * .4).toFixed(0)}deg) scale(1)`, at: .25, peak: 1,
        to: `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) rotate(${rot.toFixed(0)}deg) scale(.8)`, ms: 560 + R() * 120, delay: 170 + R() * 60, ease: 'cubic-bezier(.25,.6,.45,1)'}; });
    const c = bit(run, 'bwp-crest', '', '<b></b>');
    an(run, c.firstChild, [{transform: 'translateX(-140%) skewX(-18deg)'}, {transform: 'translateX(380%) skewX(-18deg)'}], 260, 0, 'ease-in-out');
    an(run, c, [{transform: 'scale(1)', opacity: 1}, {transform: 'scale(1.18)', opacity: 1, offset: .45}, {transform: 'scale(.2) rotate(40deg)', opacity: 0}], 300, 140, 'ease-in');
    fadeOut(run, 740);
    later(run, 300, ()=> sound('crystalTing', 1)); later(run, 400, ()=> sound('crystalTing', 1.335));
  }},
  nest: {ms: 820, low: 420, play(run, low){
    sound('featherFlutter');
    const {w, h} = size(run), nw = Math.round(Math.min(300, w * .64, h * .5)), ew = Math.round(nw * .22), eh = Math.round(ew * 1.32), cx = w / 2, cy = h / 2;
    bit(run, 'bwp-dim', low ? 'opacity:1' : '');
    const ring = bit(run, 'bwp-nestring', `left:${cx - nw / 2}px; top:${cy - nw / 2}px; width:${nw}px; height:${nw}px; background:${nestTwigs()}`);
    const egg = `left:${(cx - ew / 2).toFixed(0)}px; top:${(cy - eh * .66).toFixed(0)}px; width:${ew}px; height:${eh}px`, bot = bit(run, 'bwp-egg is-bot', egg), top = bit(run, 'bwp-egg is-top', egg);
    if(low){ an(run, top, [{transform: 'translate(0px, 0px) rotate(0deg)', opacity: 1}, {transform: 'translate(-10px, -70px) rotate(-40deg)', opacity: 0}], 280, 0, 'cubic-bezier(.3,.6,.4,1)'); fadeOut(run, 200); return; }
    an(run, run.lay.firstChild, [{opacity: 0}, {opacity: 1}], 140, 0, 'ease-out');
    an(run, ring, [{transform: 'scale(.72)', opacity: 0}, {transform: 'scale(1)', opacity: 1, offset: .2}, {transform: 'scale(1)', opacity: 1, offset: .7}, {transform: 'scale(1.2)', opacity: 0}], 820, 0);
    const wob = [{transform: 'translate(0px, 0px) rotate(0deg) scale(.6)', opacity: 0}, {transform: 'translate(0px, 0px) rotate(0deg) scale(1)', opacity: 1, offset: .1}, {transform: 'translate(0px, 0px) rotate(-10deg) scale(1)', opacity: 1, offset: .19},
      {transform: 'translate(0px, 0px) rotate(9deg) scale(1)', opacity: 1, offset: .28}, {transform: 'translate(0px, 0px) rotate(-4deg) scale(1)', opacity: 1, offset: .35}, {transform: 'translate(0px, 0px) rotate(0deg) scale(1)', opacity: 1, offset: .41}];
    an(run, bot, wob.concat([{transform: 'translate(0px, 0px) rotate(0deg) scale(1)', opacity: 1, offset: .72}, {transform: 'translate(0px, 6px) rotate(0deg) scale(.9)', opacity: 0}]), 820, 0, 'ease-in-out');
    an(run, top, wob.concat([{transform: `translate(${(-ew * .3).toFixed(0)}px, ${(-eh * 1.5).toFixed(0)}px) rotate(-38deg) scale(1)`, opacity: 1, offset: .78}, {transform: `translate(${(-ew * .4).toFixed(0)}px, ${(-eh * 1.9).toFixed(0)}px) rotate(-52deg) scale(1)`, opacity: 0}]), 820, 0, 'ease-in-out');
    an(run, bit(run, 'bwp-glow', `left:${cx}px; top:${(cy - eh * .1).toFixed(0)}px; width:${nw}px; height:${nw}px; margin:${-nw / 2}px 0 0 ${-nw / 2}px`),
      [{transform: 'scale(.15)', opacity: 0}, {transform: 'scale(1.3)', opacity: .95, offset: .4}, {transform: 'scale(2.4)', opacity: 0}], 480, 330);
    motes(run, 'bwp-down', 10, 5, (R, k)=>{ const a = -Math.PI / 2 + (k / 9 - .5) * 2.6 + (R() - .5) * .3, d = nw * (.35 + R() * .3), x = Math.cos(a) * d, y = Math.sin(a) * d, rot = (R() - .5) * 220;
      return {style: `left:${cx}px; top:${(cy - eh * .1).toFixed(0)}px`, from: 'translate(0px, 0px) rotate(0deg) scale(.5)', mid: `translate(${(x * .7).toFixed(0)}px, ${(y * .7).toFixed(0)}px) rotate(${(rot * .4).toFixed(0)}deg) scale(1)`, at: .35, peak: .95,
        to: `translate(${(x + (R() - .5) * 40).toFixed(0)}px, ${(y + 50 + R() * 50).toFixed(0)}px) rotate(${rot.toFixed(0)}deg) scale(.8)`, ms: 440 + R() * 80, delay: 340 + R() * 50}; });
    fadeOut(run, 660);
    later(run, 330, ()=> sound('shellCrackTone'));
  }},
  codex: {ms: 900, low: 420, play(run, low){
    sound('pageTurn');
    const {w, h} = size(run), bw = Math.round(Math.min(w < 560 ? w * .42 : 300, h * .52 / 1.36)), bh = Math.round(bw * 1.36);
    bit(run, 'bwp-dim', low ? 'opacity:1' : '');
    const bk = bit(run, 'bwp-bk', `left:${Math.round((w - bw) / 2)}px; top:${Math.round((h - bh) / 2)}px; width:${bw}px; height:${bh}px`);
    kid(bk, 'bwp-bk-r');
    const cv = kid(bk, 'bwp-leaf', '', '<i class="bwp-face bwp-cv"></i><i class="bwp-face bwp-cv-in is-back"></i>');
    const pg = low ? null : kid(bk, 'bwp-leaf', '', '<i class="bwp-face bwp-pg" style="opacity:0"></i><i class="bwp-face bwp-pg is-back" style="opacity:0"></i>');
    const half = Math.round(bw / 2);
    if(low){ an(run, cv, [{transform: 'rotateY(0deg)'}, {transform: 'rotateY(-180deg)'}], 300, 0, SWING); an(run, bk, [{transform: 'translateX(0px)'}, {transform: `translateX(${half}px)`}], 300, 0, SWING); fadeOut(run, 260); return; }
    an(run, run.lay.firstChild, [{opacity: 0}, {opacity: 1}], 140, 0, 'ease-out');
    an(run, bk, [{transform: 'translateX(0px) scale(.6)'}, {transform: 'translateX(0px) scale(1)', offset: .2}, {transform: `translateX(${half}px) scale(1)`}], 540, 0, 'cubic-bezier(.45,.05,.3,1)');
    an(run, cv, [{transform: 'rotateY(0deg)'}, {transform: 'rotateY(-180deg)'}], 430, 110, 'cubic-bezier(.55,.05,.3,1)');
    [pg.firstChild, pg.lastChild].forEach(f=> an(run, f, [{opacity: 0}, {opacity: 1}], 1, 360));
    an(run, pg, [{transform: 'rotateY(0deg)'}, {transform: 'rotateY(-180deg)'}], 330, 450, 'cubic-bezier(.45,0,.35,1)');
    motes(run, 'bwp-mote', 7, 3, R=>{ const y = (R() - .5) * bh * .8, x = (R() - .3) * 90;
      return {style: `left:${Math.round(w / 2)}px`, from: `translate(0px, ${y.toFixed(0)}px) scale(.6)`, mid: `translate(${(x * .5).toFixed(0)}px, ${(y - 10).toFixed(0)}px) scale(1)`, peak: .8,
        to: `translate(${x.toFixed(0)}px, ${(y - 40 - R() * 40).toFixed(0)}px) scale(.5)`, ms: 380 + R() * 100, delay: 300 + R() * 80}; });
    fadeOut(run, 760);
    later(run, 450, ()=> sound('pageTurn'));
  }},
  deck: {ms: 860, low: 420, play(run, low){
    sound('mapUnroll');
    const {w, h} = size(run);
    if(low){ an(run, bit(run, 'bwp-door'), [{transform: 'scaleY(1)'}, {transform: 'scaleY(0)'}], 400, 0, SWING); return; }
    const f = bit(run, 'bwp-fire');
    an(run, f, [{transform: 'scale(1.2)', opacity: 0}, {transform: 'scale(2)', opacity: .9, offset: .5}, {transform: 'scale(2.2)', opacity: 0}], 720, 120);
    motes(run, 'bwp-ember', 10, 9, R=>{ const x = (R() - .5) * w * .7, y = -(h * (.3 + R() * .3));
      return {from: `translate(${x.toFixed(0)}px, 0px)`, mid: `translate(${(x + (R() - .5) * 40).toFixed(0)}px, ${(y * .4).toFixed(0)}px)`, peak: 1,
        to: `translate(${(x + (R() - .5) * 80).toFixed(0)}px, ${y.toFixed(0)}px)`, ms: 520 + R() * 160, delay: 200 + R() * 80, ease: 'cubic-bezier(.3,.5,.5,1)'}; });
    const d = bit(run, 'bwp-door'), roll = bit(run, 'bwp-roll');
    an(run, d, [{transform: 'scaleY(1)'}, {transform: 'scaleY(0)'}], 600, 80, SWING);
    an(run, roll, [{transform: 'translateY(0px)'}, {transform: `translateY(${-(h - 20).toFixed(0)}px)`}], 600, 80, SWING);
    an(run, roll, [{opacity: 1}, {opacity: 0}], 160, 640, 'ease-in');
    [.24, .76].forEach(x=> an(run, bit(run, 'bwp-rope', `left:${x * 100}%`), [{transform: 'scaleY(1)'}, {transform: 'scaleY(.02)'}], 600, 80, SWING));
    fadeOut(run, 720);
    later(run, 600, ()=> sound('woodKnock'));
  }},
  stomp: {ms: 820, low: 420, play(run, low){
    sound('woodKnock');
    const sun = low ? null : bit(run, 'bwp-sun'), [l, r] = pair(run, 'bwp-gate', '<b></b>');
    const swing = (g, s, ms, delay)=> an(run, g, [{transform: 'rotateY(0deg)'}, {transform: `rotateY(${s * 100}deg)`}], ms, delay, 'cubic-bezier(.5,0,.25,1)');
    if(low){ swing(l, -1, 400, 0); swing(r, 1, 400, 0); return; }
    an(run, sun, [{transform: 'scaleX(.3)', opacity: 0}, {transform: 'scaleX(3)', opacity: .9, offset: .35}, {transform: 'scaleX(14)', opacity: 0}], 560, 120);
    swing(l, -1, 600, 40); swing(r, 1, 600, 40);
    const {w} = size(run);
    motes(run, 'bwp-dust', 10, 13, R=>{ const x = (R() - .5) * w * .7;
      return {from: `translate(${(x * .3).toFixed(0)}px, 20px) scale(.35)`, mid: `translate(${(x * .7).toFixed(0)}px, -10px) scale(1.2)`, at: .3, peak: .85,
        to: `translate(${x.toFixed(0)}px, ${(-30 - R() * 60).toFixed(0)}px) scale(2.3)`, ms: 480 + R() * 120, delay: 200 + R() * 80}; });
    fadeOut(run, 660);
    later(run, 120, ()=> sound('bowCreak')); later(run, 300, ()=> sound('leaderSlam'));
  }},
  inventory: {ms: 760, low: 380, play(run, low){
    sound('shelfPick');
    const {w, h} = size(run), bw = Math.round(Math.min(200, w * .46)), bh = Math.round(bw * .9), cx = w / 2, cy = h / 2 + bh * .1;
    bit(run, 'bwp-dim', low ? 'opacity:1' : '');
    const wrap = bit(run, 'bwp-bagw', `left:${Math.round(cx - bw / 2)}px; top:${Math.round(cy - bh / 2)}px; width:${bw}px; height:${bh}px`);
    kid(wrap, 'bwp-bag'); kid(wrap, 'bwp-bagin'); const fl = kid(wrap, 'bwp-bflap');
    if(low){ an(run, fl, [{transform: 'rotateX(0deg)'}, {transform: 'rotateX(-165deg)'}], 280, 0, SWING); fadeOut(run, 240); return; }
    an(run, run.lay.firstChild, [{opacity: 0}, {opacity: 1}], 120, 0, 'ease-out');
    an(run, wrap, [{transform: 'translateY(30px) scale(.5)'}, {transform: 'translateY(-6px) scale(1.04)', offset: .55}, {transform: 'translateY(0px) scale(1)'}], 220, 0, OUT);
    an(run, fl, [{transform: 'rotateX(0deg)'}, {transform: 'rotateX(10deg)', offset: .2}, {transform: 'rotateX(-165deg)'}], 380, 180, 'cubic-bezier(.5,.05,.3,1)');
    const items = ['🧪', '🍞', '🗝️', '🪵', '💎', '🃏'];
    motes(run, 'bwp-item', items.length, 21, (R, k)=>{ const x = (k - (items.length - 1) / 2) * Math.min(w / 7, bw * .4) + (R() - .5) * 16, y = -(bh * .75 + R() * bh * .35), rot = (R() - .5) * 50;
      return {style: `left:${cx}px; top:${Math.round(cy - bh * .2)}px`, from: 'translate(0px, 10px) rotate(0deg) scale(.4)', mid: `translate(${(x * .8).toFixed(0)}px, ${y.toFixed(0)}px) rotate(${(rot * .6).toFixed(0)}deg) scale(1.1)`, at: .4, peak: 1,
        to: `translate(${x.toFixed(0)}px, ${(y * .7).toFixed(0)}px) rotate(${rot.toFixed(0)}deg) scale(1)`, ms: 440, delay: 260 + k * 25, html: items[k]}; });
    fadeOut(run, 600);
    later(run, 300, ()=> sound('pickup'));
  }},
};
const slide = (run, node, from, ms)=> an(run, node, [{transform: from}, {transform: 'none'}], ms, 0, IN);
const COVER = {
  shop: (run, ms)=>{ const [l, r] = pair(run, 'bwp-flap', '<b></b>'), v = bit(run, 'bwp-valance'); slide(run, l, 'translateX(-102%)', ms); slide(run, r, 'translateX(102%)', ms); slide(run, v, 'translateY(-105%)', ms); return [l, r, v]; },
  premium: (run, ms)=>{ const [l, r] = pair(run, 'bwp-flap', '<b></b>'), p = bit(run, 'bwp-pelmet'); slide(run, l, 'translateX(-102%)', ms); slide(run, r, 'translateX(102%)', ms); slide(run, p, 'translateY(-130%)', ms); return [l, r, p]; },
  deck: (run, ms)=>{ const d = bit(run, 'bwp-door'); an(run, d, [{transform: 'scaleY(0)'}, {transform: 'scaleY(1)'}], ms, 0, IN); return [d]; },
  stomp: (run, ms)=>{ const [l, r] = pair(run, 'bwp-gate', '<b></b>'); an(run, l, [{transform: 'rotateY(-100deg)'}, {transform: 'rotateY(0deg)'}], ms, 0, IN); an(run, r, [{transform: 'rotateY(100deg)'}, {transform: 'rotateY(0deg)'}], ms, 0, IN); return [l, r]; },
  dim: (run, ms)=>{ const d = bit(run, 'bwp-dim'); an(run, d, [{opacity: 0}, {opacity: 1}], ms, 0, IN); return [d]; },
};
COVER.nest = COVER.codex = COVER.inventory = COVER.dim;
function placeOf(kind, el){
  if(kind === 'shop' && el && el.classList && el.classList.contains('is-premium-shop')) return 'premium';
  if(kind === 'codex' && el && el.querySelector && el.querySelector('#view-forge')) return null;
  return PLACES[kind] ? kind : null;
}
const sp = (R, a, b)=> (a + R() * (b - a)).toFixed(1);
const AMB = {
  shop: R=> '<i class="bwp-lamp"></i>' + Array.from({length: 5}, ()=> `<i class="bwp-speck" style="left:${sp(R, 18, 82)}%; top:${sp(R, 70, 160)}px; --dx:${sp(R, -30, 30)}px; --dy:${sp(R, -60, -110)}px; animation-duration:${sp(R, 7, 11)}s; animation-delay:-${sp(R, 0, 9)}s"></i>`).join(''),
  premium: R=> '<i class="bwp-lamp is-gold"></i>' + Array.from({length: 4}, ()=> `<i class="bwp-gleaf" style="left:${sp(R, 4, 92)}%; --dx:${sp(R, -40, 40)}px; --dy:${sp(R, 280, 520)}px; animation-duration:${sp(R, 9, 14)}s; animation-delay:-${sp(R, 0, 12)}s"></i>`).join(''),
  nest: R=> Array.from({length: 4}, ()=> `<i class="bwp-down" style="left:${sp(R, 3, 94)}%; --dx:${sp(R, -36, 36)}px; --dy:${sp(R, 300, 560)}px; animation-duration:${sp(R, 11, 16)}s; animation-delay:-${sp(R, 0, 14)}s"></i>`).join(''),
  deck: R=> '<i class="bwp-fire"></i>' + Array.from({length: 5}, ()=> `<i class="bwp-ember" style="left:${sp(R, 20, 80)}%; --dx:${sp(R, -30, 30)}px; --dy:${sp(R, -140, -240)}px; animation-duration:${sp(R, 4, 7)}s; animation-delay:-${sp(R, 0, 6)}s"></i>`).join(''),
  codex: R=> '<i class="bwp-shaft">' + Array.from({length: 6}, ()=> `<i class="bwp-speck" style="left:${sp(R, 25, 75)}%; top:${sp(R, 10, 80)}%; --dx:${sp(R, -20, 40)}px; --dy:${sp(R, 30, 90)}px; animation-duration:${sp(R, 8, 13)}s; animation-delay:-${sp(R, 0, 10)}s"></i>`).join('') + '</i>',
};
const AMB_FIXED = {codex: true};
let amb = null;
function ambientOn(k, el){
  if(!AMB[k] || !el || live() || reduced() || !atLeast('med')){ ambientOff(); return; }
  if(amb && amb.kind === k && amb.el === el) return;
  ambientOff(); css();
  const layer = D.createElement('div');
  layer.className = 'bwp-amb bwp-amb-' + k + (AMB_FIXED[k] ? ' is-fixed' : '');
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = AMB[k](rng(k.length * 97 + 1));
  let mo = null;
  if(AMB_FIXED[k]) D.body.appendChild(layer);
  else {
    const put = ()=>{ if(layer.parentNode !== el) el.insertBefore(layer, el.firstChild); };
    put(); el.classList.add('bwp-host');
    if(typeof MutationObserver === 'function'){ mo = new MutationObserver(put); mo.observe(el, {childList: true}); }
  }
  D.body.classList.add('bwp-on-' + k);
  amb = {kind: k, el, layer, mo};
}
function ambientOff(){
  if(!amb) return; const a = amb; amb = null;
  if(a.mo) a.mo.disconnect();
  a.layer.remove(); a.el.classList.remove('bwp-host'); D.body.classList.remove('bwp-on-' + a.kind);
}
let shopWatch = null;
function watchShop(el){
  if(shopWatch && shopWatch.el === el) return;
  unwatchShop();
  if(!el || typeof MutationObserver !== 'function') return;
  const mo = new MutationObserver(recs=>{ const was = recs[0] && /(^|\s)is-premium-shop(\s|$)/.test(recs[0].oldValue || ''), now = el.classList.contains('is-premium-shop');
    if(was !== now && !el.hidden && !(cur && cur.revealing)) P.enter('shop', el, {from: 'shop-switch'}); });
  mo.observe(el, {attributes: true, attributeFilter: ['class'], attributeOldValue: true});
  shopWatch = {el, mo};
}
function unwatchShop(){ if(shopWatch){ shopWatch.mo.disconnect(); shopWatch = null; } }
const P = {};
const txOn = ()=>{ try{ return !!W.__bwTransitions || !navigator.webdriver; }catch(e){ return true; } };
const TIMES = {first: {cover: 320, hold: 80, reveal: 480}, repeat: {cover: 160, hold: 0, reveal: 260}};
P.cover = function(kind, skin, onClosed, opts){
  opts = opts || {};
  try{
    const k = PLACES[skin || kind] ? (skin || kind) : null;
    if(!k || !txOn() || reduced() || !atLeast('low') || live()) return false;
    if(cur) finish(cur);
    css();
    const low = !atLeast('med'), short = low || opts.repeat || seen.has(k), T = short ? TIMES.repeat : TIMES.first;
    seen.add(k);
    const run = begin(k, D.body, PLACES[k].ms, 1); cur = run;
    run.timers.forEach(clearTimeout); run.timers.length = 0; run.timers.push(setTimeout(()=> finish(run), 1200 + T.cover + T.hold));
    run.pieces = (COVER[k] || COVER.dim)(run, T.cover);
    run.cover = {k, short, low: !!(low || short)}; run.onClosed = onClosed;
    const close = ()=>{ if(run.closed || run.done) return; run.closed = true; run.jump = null; run.anims.forEach(a=>{ try{ a.finish(); }catch(e){} }); try{ onClosed(); }catch(e){ finish(run); } };
    run.jump = close;
    run.timers.push(setTimeout(close, T.cover + T.hold));
    return true;
  }catch(e){ try{ if(cur) finish(cur); }catch(_){} return false; }
};
const seen = new Set();
P.enter = function(kind, el, opts){
  opts = opts || {};
  try{
    const k = placeOf(kind, el);
    if(kind === 'shop' && !opts.host) watchShop(el); else if(!opts.host) unwatchShop();
    if(opts.covered && !(cur && cur.cover && cur.closed)){ if(k && !opts.host) ambientOn(k, el); return Promise.resolve(false); }
    if(opts.covered){
      const run = cur, c = run.cover; run.cover = null; run.revealing = true;
      if(!k || !atLeast('low')){ finish(run); if(!opts.host) ambientOff(); return Promise.resolve(false); }
      const spec = PLACES[k], T = c.short ? TIMES.repeat : TIMES.first, nominal = c.low ? spec.low : spec.ms;
      run.pieces.forEach(n=>{ try{ n.getAnimations().forEach(a=> a.cancel()); }catch(e){} n.remove(); });
      run.anims = run.anims.filter(a=> a.playState !== 'idle');
      run.lay.className = run.lay.className.replace(/bwp-(shop|premium|nest|codex|deck|stomp|inventory)/, 'bwp-' + k);
      run.ms = nominal; run.rate = nominal / T.reveal;
      run.timers.forEach(clearTimeout); run.timers.length = 0; run.timers.push(setTimeout(()=> finish(run), 1200));
      run.jump = null; seen.add(k);
      spec.play(run, c.low);
      const dim = run.lay.querySelector('.bwp-dim'); if(dim){ dim.getAnimations().forEach(a=> a.cancel()); dim.style.opacity = '1'; }
      Promise.all(run.anims.map(a=> a.finished)).then(()=> finish(run), ()=> finish(run));
      if(!opts.host){ if(c.low && !atLeast('med')) ambientOff(); else ambientOn(k, el); }
      return run.promise;
    }
    if(!k){ if(!opts.host) ambientOff(); return Promise.resolve(false); }
    if(!opts.force && (!opts.from || opts.from === kind)){ if(!opts.host) ambientOn(k, el); return Promise.resolve(false); }
    if(cur) finish(cur);
    if(!atLeast('low')){ if(!opts.host) ambientOff(); return Promise.resolve(false); }
    if(reduced()){ if(!opts.host) ambientOff(); return Promise.resolve(false); }
    const low = !atLeast('med'), short = low || (!opts.force && seen.has(k)), spec = PLACES[k], host = opts.host || D.body;
    if(!host || typeof host.appendChild !== 'function') return Promise.resolve(false);
    if(!opts.host) seen.add(k);
    if(el && el.classList && !opts.host) el.classList.remove('view-fade');
    const run = begin(k, host, short ? spec.low : spec.ms, opts.rate);
    cur = run;
    spec.play(run, short);
    Promise.all(run.anims.map(a=> a.finished)).then(()=> finish(run), ()=> finish(run));
    if(!opts.host){ if(low) ambientOff(); else ambientOn(k, el); }
    return run.promise;
  }catch(e){ try{ if(cur) finish(cur); }catch(_){} return Promise.resolve(false); }
};
P.skip = ()=>{ if(cur) finish(cur); };
P.jump = ()=>{ if(cur && cur.jump) cur.jump(); };
P.seek = ms=>{ if(!cur) return false; cur.timers.forEach(clearTimeout); cur.timers.length = 0; cur.anims.forEach(a=>{ a.pause(); a.currentTime = ms; }); return true; };
P.stop = ()=>{ P.skip(); ambientOff(); unwatchShop(); };
P.ambient = (kind, el)=>{ const k = placeOf(kind, el); if(k) ambientOn(k, el); else ambientOff(); };
P.kinds = Object.keys(PLACES);
P.lengthOf = (k, low)=> PLACES[k] ? (low ? PLACES[k].low : PLACES[k].ms) : 0;
P.state = ()=> ({playing: cur ? cur.kind : null, ambient: amb ? amb.kind : null, shopWatch: !!shopWatch});
W.BramblewoodPlaces = P;
})();
(function(root){
'use strict';
const KINDS = ['spring', 'summer', 'autumn', 'winter', 'desert', 'ash', 'coast', 'deep'];
const MAP_SEASON = {
  mtg:'autumn',
  mfs:'winter',
  mtp:'coast',
  msr:'coast',
  mcq:'summer',
  mbs:'autumn',
  mpc:'desert',
  mdv:'desert',
  mtr:'ash',
  mbc:'desert',
  mrf:'autumn',
  mkf:'coast',
  mdd:'summer',
  msf:'deep',
  mbk:'ash',
  mfj:'winter',
  mcm:'desert',
  msn:'autumn',
  m1:'spring',
  mf:'spring',
  mb:'coast',
  mc:'coast',
  m2:'summer',
  mw:'summer',
  m8:'autumn',
  mu:'autumn',
  m4:'deep',
  mk:'coast',
  m7:'coast',
  m10:'winter',
  mh:'autumn',
  mr:'autumn',
  m5:'summer',
  ml:'autumn',
  mt:'winter',
  m6:'winter',
  md:'desert',
  m3:'ash',
  m11:'ash',
  m21:'winter',
  m22:'winter',
  m23:'autumn',
  m24:'summer',
  mtut:'spring', mo:'spring',
  mq:'spring',
  mp:'summer', mg:'deep',
  ms:'summer',
  mm:'deep',
  mz:'deep',
  mn:'deep',
  mj:'deep',
  mjd:'deep',
  mwg:'summer',
  mbb:'summer',
  mjr:'coast',
  mif:'winter',
  mv:'spring', muc:'deep',
  my:'summer',
  mi:'deep',
  mpd:'desert',
  m9:'ash',
  me:'ash', mx:'ash',
  mlb:'deep', tw:'deep',
};
const BIOME_SEASON = {meadow:'spring', forest:'autumn', beach:'coast', reef:'coast', water:'summer', swamp:'summer', savanna:'summer', tundra:'winter',
  alpine:'winter', frostfire:'winter', ash:'ash', forge:'ash', paledesert:'desert', cave:'deep', warfield:'autumn', castle:'summer'};
const BEAT_MS = 1150, FADE_MS = 950;
const doc = typeof document !== 'undefined' ? document : null;
const G = ()=> (typeof gsap !== 'undefined' ? gsap : null);
const maps = ()=>{ try{ return typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []; }catch(e){ return []; } };
const mapById = id=> maps().find(m=> m && m.id === id) || null;
function seasonOf(id){
  if(id && typeof id === 'object') id = id.id;
  if(!id) return 'spring';
  if(KINDS.includes(id)) return id;
  if(MAP_SEASON[id]) return MAP_SEASON[id];
  const m = mapById(id); if(m && m.endless) return 'deep';
  let b = null; try{ if(typeof MAP_BIOME_OF !== 'undefined') b = MAP_BIOME_OF[id]; }catch(e){}
  if(b && BIOME_SEASON[b]) return BIOME_SEASON[b];
  return m && m.parent && m.parent !== id ? seasonOf(m.parent) : 'spring';
}
const RM = ()=>{ try{ return typeof reducedMotion === 'function' ? reducedMotion() : !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; } };
function mode(oneOff){
  if(!doc) return 'off';
  let l = 'high'; try{ l = oneOff || typeof fxLevelShown !== 'function' ? (typeof fxLevel === 'function' ? fxLevel() : 'high') : fxLevelShown(); }catch(e){}
  if(l === 'none') return 'off';
  return l === 'low' || RM() ? 'calm' : l === 'med' ? 'med' : 'high';
}
function rng(s){ let a = 0; for(let i = 0; i < s.length; i++) a = Math.imul(a ^ s.charCodeAt(i), 2654435761) >>> 0;
  return ()=>{ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = (r, a)=> a[Math.floor(r() * a.length)];
const STEPS = [0, 8, 20, 32, 44, 56, 68, 80, 92, 100];
const fall = (r, dx, sw, rot, flips, op)=>{ const ph = r() * 6.28, w = .8 + r() * .8;
  return STEPS.map(p=>{ const t = p / 100; return {p, x: dx * t + Math.sin(t * 6.28 * w + ph) * sw, y: -6 + t * 114, r: rot * t, sx: flips ? .25 + .75 * Math.abs(Math.cos(t * Math.PI * flips)) : 1, o: p === 0 || p === 100 ? 0 : op}; }); };
const GLINT = 'radial-gradient(circle, #fff 0 12%, rgba(255,255,255,.5) 22%, rgba(255,255,255,0) 40%), linear-gradient(90deg, rgba(255,255,255,0) 44%, #fff 50%, rgba(255,255,255,0) 56%), linear-gradient(0deg, rgba(255,255,255,0) 44%, #fff 50%, rgba(255,255,255,0) 56%)';
const LEAVES = ['#d9531e', '#e8901f', '#b8321a', '#f2b33a', '#9a4a16'], PETALS = ['#f9b8cf', '#f6a3c0', '#ffd0e0', '#fbe3ea'];
const LANES = {
  spring: (r)=>{ const w = 8 + r() * 6;
    return {css: `width:${w.toFixed(1)}px; height:${(w * .66).toFixed(1)}px; border-radius:80% 10% 80% 10%; background:linear-gradient(135deg, #fff4f8, ${pick(r, PETALS)});`, dur: 10 + r() * 5, frames: fall(r, 8 + r() * 14, 2 + r() * 3, (r() < .5 ? -1 : 1) * (300 + r() * 420), 2.2, .92)}; },
  autumn: (r)=>{ const w = 11 + r() * 6, c = pick(r, LEAVES);
    return {css: `width:${w.toFixed(1)}px; height:${(w * .6).toFixed(1)}px; border-radius:0 85% 0 85%; background:linear-gradient(135deg, ${c}, #6e3210 160%);`, dur: 8 + r() * 4, frames: fall(r, 10 + r() * 16, 3 + r() * 2, (r() < .5 ? -1 : 1) * (420 + r() * 480), 3, .9)}; },
  winter: (r)=>{ const s = 3 + r() * 4;
    return {css: `width:${s.toFixed(1)}px; height:${s.toFixed(1)}px; border-radius:50%; background:radial-gradient(circle, #fff 0 38%, rgba(255,255,255,0) 70%);`, dur: 17 - s * 1.1 + r() * 3, frames: fall(r, 2 + r() * 5, 1.5 + r() * 1.5, 0, 0, .6 + r() * .35)}; },
  ashFlake: (r)=>{ const s = 3 + r() * 2.5;
    return {css: `width:${s.toFixed(1)}px; height:${(s * .8).toFixed(1)}px; border-radius:40%; background:rgba(196,186,180,.85);`, dur: 14 + r() * 5, frames: fall(r, 3 + r() * 5, 2, 180 + r() * 200, 1.5, .55)}; },
  ember: (r)=>{ const s = 3 + r() * 2.5, rise = 62 + r() * 34, sw = 2 + r() * 2.5, ph = r() * 6.28, fl = [0, .95, .55, .95, .6, .9, .5, .85, .45, 0];
    return {css: `top:100%; width:${s.toFixed(1)}px; height:${s.toFixed(1)}px; border-radius:50%; background:radial-gradient(circle, #fff3c4 0 22%, #ff9a3a 42%, rgba(255,80,20,0) 70%);`, dur: 6 + r() * 4,
      frames: STEPS.map((p, j)=>{ const t = p / 100; return {p, x: Math.sin(t * 9 + ph) * sw + t * 2, y: -t * rise, r: 0, sx: 1, o: fl[j]}; })}; },
  haze: (r)=>({css: `left:-20%; top:${(30 + r() * 45).toFixed(0)}%; width:140%; height:${(16 + r() * 10).toFixed(0)}vh; background:radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,236,180,.34), rgba(255,236,180,0) 70%);`,
    dur: 15 + r() * 6, frames: [{p:0, x:0, y:0, o:0}, {p:50, x:-3, y:-9, o:.9, sy:1.15}, {p:100, x:0, y:-18, o:0}]}),
  mote: (r)=>{ const s = 2.5 + r() * 2, sw = 2 + r() * 3, ph = r() * 6.28;
    return {css: `top:${(40 + r() * 55).toFixed(0)}%; width:${s.toFixed(1)}px; height:${s.toFixed(1)}px; border-radius:50%; background:radial-gradient(circle, #fffbe0 0 35%, rgba(255,240,180,0) 70%);`, dur: 13 + r() * 6,
      frames: STEPS.map(p=>{ const t = p / 100; return {p, x: Math.sin(t * 6.28 + ph) * sw, y: -t * 26, o: p === 0 || p === 100 ? 0 : .75}; })}; },
  sandHaze: (r)=>({css: `left:-70%; top:${(28 + r() * 40).toFixed(0)}%; width:70%; height:32vh; background:radial-gradient(ellipse 50% 50% at 50% 50%, rgba(232,192,124,.30), rgba(232,192,124,0) 70%);`,
    dur: 10 + r() * 3, frames: [{p:0, x:0, y:0, o:0}, {p:20, x:30, y:1, o:.9}, {p:80, x:130, y:3, o:.9}, {p:100, x:165, y:4, o:0}]}),
  streak: (r)=>({css: `left:0; top:${(8 + r() * 84).toFixed(0)}%; width:${(50 + r() * 70).toFixed(0)}px; height:2.5px; border-radius:2px; background:linear-gradient(90deg, rgba(240,212,150,0), rgba(240,212,150,.9), rgba(240,212,150,0));`,
    dur: 5 + r() * 3, frames: [{p:0, x:-25, y:0, r:3, o:0}, {p:6, x:-14, y:.3, r:3, o:.85}, {p:34, x:100, y:2.5, r:3, o:.85}, {p:40, x:125, y:3, r:3, o:0}, {p:100, x:125, y:3, r:3, o:0}]}),
  spray: (r)=>{ const s = 2 + r() * 2.5, sw = 3 + r() * 4, ph = r() * 6.28, rise = 14 + r() * 16;
    return {css: `top:${(30 + r() * 65).toFixed(0)}%; width:${s.toFixed(1)}px; height:${s.toFixed(1)}px; border-radius:50%; background:radial-gradient(circle, #fff 0 35%, rgba(220,245,255,0) 70%);`, dur: 7 + r() * 5,
      frames: STEPS.map(p=>{ const t = p / 100; return {p, x: t * sw * 2 + Math.sin(t * 6.28 + ph) * 1.5, y: -t * rise, o: p === 0 || p === 100 ? 0 : .7}; })}; },
  glint: (r)=>({css: `top:${(12 + r() * 80).toFixed(0)}%; width:14px; height:14px; background:${GLINT};`,
    dur: 3 + r() * 3, frames: [{p:0, x:0, y:0, s:0, o:0}, {p:7, x:0, y:0, s:1, o:.95}, {p:15, x:0, y:0, s:0, o:0}, {p:100, x:0, y:0, s:0, o:0}]}),
};
const RECIPE = {spring:['spring'], autumn:['autumn'], winter:['winter'], summer:['haze', 'haze', 'mote', 'mote', 'mote', 'mote', 'mote', 'mote', 'haze', 'mote'],
  desert:['sandHaze', 'streak'], ash:['ember', 'ember', 'ashFlake', 'ember', 'ember', 'ashFlake', 'ember', 'ember', 'ashFlake', 'ember', 'ember', 'ashFlake', 'ember', 'ember'], coast:['glint', 'spray', 'glint', 'spray', 'glint', 'spray', 'glint', 'spray', 'glint', 'spray', 'glint', 'spray', 'glint', 'spray'], deep:[]};
const MAX = 14;
const laneCache = {};
function lanes(kind){
  if(laneCache[kind]) return laneCache[kind];
  const rec = RECIPE[kind] || [], r = rng('bww-' + kind), out = [];
  for(let i = 0; rec.length && i < MAX; i++){ const L = LANES[rec[Math.min(i, rec.length - 1)]](r); if(!/left:/.test(L.css)) L.css = `left:${(r() * 100).toFixed(1)}%; ` + L.css; L.off = r() * L.dur; L.name = `bww-${kind}-${i}`; out.push(L); }
  return (laneCache[kind] = out);
}
const kfText = L=> `@keyframes ${L.name}{` + L.frames.map(f=>{ const s = f.s != null ? `scale(${f.s})` : `scale(${(f.sx == null ? 1 : f.sx).toFixed(2)},${(f.sy || 1).toFixed(2)})`;
  return `${f.p}%{transform:translate3d(${f.x.toFixed(1)}vw,${f.y.toFixed(1)}vh,0) rotate(${(f.r || 0).toFixed(0)}deg) ${s};opacity:${f.o}}`; }).join('') + '}';
function count(kind, m, halve){ if(!(RECIPE[kind] || []).length || (m !== 'med' && m !== 'high')) return 0; const n = m === 'high' ? MAX : 8; return halve ? Math.ceil(n / 2) : n; }
const CSS = `
.bww-amb{position:absolute; inset:0; z-index:0; overflow:hidden; pointer-events:none; border-radius:inherit; contain:strict; transition:opacity .8s ease;}
.bww-amb.is-out{opacity:0;}
.bww-amb > i{position:absolute; top:0; display:block; opacity:0; animation-timing-function:linear; animation-iteration-count:infinite;}
.bww-fx, .bww-road{position:absolute; z-index:2; pointer-events:none; overflow:hidden; contain:strict;}
.bww-fx > i{position:absolute; left:0; top:0; display:block;}
.bww-road svg{position:absolute; left:0; top:0; width:100%; height:100%; overflow:visible;}
.bww-road path{fill:none; stroke-linecap:round;} .bww-road .bww-reveal{stroke:#fff;} .bww-road .bww-shade{stroke:rgba(60,34,12,.14);} .bww-road .bww-halo{stroke:rgba(255,214,136,.34);} .bww-road .bww-dots0{stroke:rgba(110,62,16,.45);} .bww-road .bww-dots{stroke:#ffeab4;}
.bww-road .bww-print{fill:#fff3d8; stroke:rgba(60,35,15,.72); stroke-width:1.4;}
.bww-road .bww-vig{position:absolute; inset:0; display:block; background:radial-gradient(ellipse 78% 72% at 50% 55%, rgba(20,14,8,0) 45%, rgba(20,14,8,.34) 100%);}
#appWrap.in-match .bww-amb{display:none;}
html[data-fx="none"] .bww-amb, html[data-fx="none"] .bww-fx, html[data-fx="none"] .bww-road, html[data-fx="low"] .bww-amb{display:none;}
@media (prefers-reduced-motion: reduce){ .bww-amb, .bww-fx, .bww-road{display:none;} }
.season-veil.season-desert{background:radial-gradient(ellipse 80% 70% at 50% 35%, rgba(255,222,160,.10), rgba(255,222,160,0) 60%), radial-gradient(ellipse 75% 70% at 50% 50%, rgba(200,140,60,0) 55%, rgba(200,140,60,.26) 100%);}
.season-veil.season-ash{background:linear-gradient(0deg, rgba(255,96,36,.16), rgba(255,96,36,0) 34%), radial-gradient(ellipse 75% 70% at 50% 50%, rgba(80,28,18,0) 52%, rgba(80,28,18,.32) 100%);}
.season-veil.season-coast{background:radial-gradient(ellipse 75% 70% at 50% 50%, rgba(120,200,230,0) 56%, rgba(120,200,230,.24) 100%);}
.season-veil.season-deep{display:none;}
`;
let styleEl = null;
const kfDone = new Set();
function css(kind){
  if(!doc) return;
  if(!styleEl){ styleEl = doc.getElementById('bww-style'); if(!styleEl){ styleEl = doc.createElement('style'); styleEl.id = 'bww-style'; styleEl.textContent = CSS; (doc.head || doc.documentElement).appendChild(styleEl); } }
  if(kind && !kfDone.has(kind)){ kfDone.add(kind); const k = doc.createElement('style'); k.textContent = lanes(kind).map(kfText).join('\n'); styleEl.after(k); }
}
const S = {map: null, kind: null, amb: null, ambKind: null, ambN: 0, t0: 0, beat: null};
const now = ()=> (typeof performance !== 'undefined' ? performance.now() : Date.now());
function layoutEl(){ return doc && doc.getElementById('conquestLayout'); }
const canvasOf = host=> host && (host.querySelector('#conquestCanvas') || host.querySelector('.conquest-map-canvas'));
function isDark(canvas){ return !!(canvas && canvas.querySelector(':scope > .cave-dark')); }
function todDim(host){ const t = host.querySelector(':scope > .fxe-tod'); return !t ? 1 : t.classList.contains('tod-night') ? .75 : t.classList.contains('tod-dusk') ? .9 : 1; }
function paneBox(host){ const m = host.querySelector(':scope > .conquest-main') || host; return m === host ? {left: 0, top: 0, width: host.clientWidth, height: host.clientHeight, el: m} : {left: m.offsetLeft, top: m.offsetTop, width: m.offsetWidth, height: m.offsetHeight, el: m}; }
function veilSet(host, k){
  const vs = host.querySelectorAll(':scope > .season-veil'); let v = vs[vs.length - 1];
  if(!v){ v = doc.createElement('div'); v.setAttribute('aria-hidden', 'true'); host.appendChild(v); }
  v.className = 'season-veil season-' + k; v.style.opacity = '';
  for(let i = 0; i < vs.length - 1; i++) vs[i].remove();
  return v;
}
function halveFor(host, mapId, k){
  try{ if(host.querySelector(':scope > canvas.fxe-amb')) return true;
    const sk = host.querySelector(':scope > canvas.bw-shader-map') && typeof BramblewoodShaders !== 'undefined' ? BramblewoodShaders.MAP_KIND[mapId] : null;
    return (k === 'winter' && sk === 5) || (k === 'ash' && (sk === 2 || sk === 8 || sk === 10)) || (k === 'coast' && sk === 12); }catch(e){ return false; }
}
function placeAmb(host, el){
  const tod = host.querySelector(':scope > .fxe-tod'), before = tod || host.querySelector(':scope > .conquest-maps, :scope > .conquest-main');
  if(el.parentNode === host && el.nextSibling === before) return false;
  host.insertBefore(el, before || null); return true;
}
function phase(el){ const t = (now() - S.t0) / 1000, L = lanes(S.ambKind);
  [...el.children].forEach((c, i)=>{ const l = L[i]; if(l) c.style.animationDelay = (-((t + l.off) % l.dur)).toFixed(2) + 's'; }); }
function dropAmb(fade){
  const a = S.amb; S.amb = null; S.ambKind = null; S.ambN = 0; if(!a) return;
  if(fade && a.isConnected){ a.classList.add('is-out'); setTimeout(()=> a.remove(), 850); } else a.remove();
}
function mountAmb(host, k, n, hidden){
  if(!n){ dropAmb(!!S.amb); return null; }
  if(S.amb && S.ambKind === k && S.ambN === n){ if(placeAmb(host, S.amb)) phase(S.amb); return {el: S.amb, fresh: false}; }
  dropAmb(true); css(k);
  const el = doc.createElement('div'); el.className = 'bww-amb bww-amb-' + k + (hidden ? ' is-out' : ''); el.setAttribute('aria-hidden', 'true');
  el.innerHTML = lanes(k).slice(0, n).map(l=> `<i style="${l.css} animation-name:${l.name}; animation-duration:${l.dur.toFixed(2)}s;"></i>`).join('');
  S.amb = el; S.ambKind = k; S.ambN = n; S.t0 = now();
  placeAmb(host, el); phase(el);
  return {el, fresh: true};
}
function finishBeat(){ const b = S.beat; if(!b) return; S.beat = null; b.off(); clearTimeout(b.timer); try{ b.tl.progress(1); }catch(e){} try{ b.tl.kill(); }catch(e){} }
function runBeat(tl){
  finishBeat();
  const skip = ()=> finishBeat(), evs = ['pointerdown', 'keydown', 'wheel'];
  evs.forEach(e=> doc.addEventListener(e, skip, {capture: true, passive: true}));
  const b = {tl, off: ()=> evs.forEach(e=> doc.removeEventListener(e, skip, {capture: true}))};
  b.timer = setTimeout(()=>{ if(S.beat === b) finishBeat(); }, Math.ceil(tl.duration() * 1000) + 400);
  tl.eventCallback('onComplete', ()=>{ if(S.beat === b){ S.beat = null; b.off(); clearTimeout(b.timer); } });
  S.beat = b;
}
const mk = (L, css2)=>{ const e = doc.createElement('i'); e.style.cssText = css2; L.appendChild(e); return e; };
function primeAll(els){ const g = G(); if(!g || !els.length) return;
  els.forEach(e=>{ try{ Object.defineProperty(e, 'offsetParent', {value: e.parentNode, configurable: true}); }catch(err){} try{ g.getProperty(e, 'x'); }catch(err){} });
  const op = els.map(e=>{ try{ return e.style.opacity ? null : getComputedStyle(e).opacity; }catch(err){ return null; } }); els.forEach((e, i)=>{ if(op[i] != null) e.style.opacity = op[i]; }); }
const rnd = (a, b)=> a + Math.random() * (b - a);
let uid = 0;
const from = dir=> dir === 'left' ? 1 : -1;
const WASH = {spring:'rgba(176,232,150,.30)', summer:'rgba(255,226,150,.32)', autumn:'rgba(236,146,58,.30)', winter:'rgba(236,246,255,.36)', desert:'rgba(232,196,130,.36)', ash:'rgba(255,112,52,.26)', coast:'rgba(196,238,250,.34)', deep:'rgba(8,10,18,.5)'};
function flourish(tl, L, k, W, H, dir, at, T, lite){
  const n = lite ? 10 : 16, sd = from(dir);
  const up = k === 'ash' || k === 'coast' || dir === 'up';
  const wash = mk(L, up ? `width:${W}px; height:${H * 1.6}px; background:linear-gradient(0deg, rgba(0,0,0,0), ${WASH[k]} 30%, ${WASH[k]} 55%, rgba(0,0,0,0));`
    : `width:${W * 1.1}px; height:${H}px; background:linear-gradient(90deg, rgba(0,0,0,0), ${WASH[k]} 35%, ${WASH[k]} 60%, rgba(0,0,0,0));`);
  if(k === 'deep'){ wash.style.cssText = `width:${W}px; height:${H}px; background:radial-gradient(ellipse 70% 65% at 50% 50%, rgba(5,8,15,0) 20%, rgba(5,8,15,.85) 80%);`;
    tl.fromTo(wash, {opacity: 0}, {opacity: 1, duration: T * .38, ease: 'power2.in'}, at).to(wash, {opacity: 0, duration: T * .5, ease: 'sine.out'}, at + T * .45); return; }
  if(up) tl.fromTo(wash, {y: H, opacity: .9}, {y: -H * 1.6, duration: T, ease: 'sine.inOut'}, at);
  else tl.fromTo(wash, {x: sd < 0 ? -W * 1.1 : W, opacity: .9}, {x: sd < 0 ? W : -W * 1.1, duration: T, ease: 'sine.inOut'}, at);
  const glow = (bg, peak)=>{ const e = mk(L, `width:${W}px; height:${H}px; background:${bg};`); tl.fromTo(e, {opacity: 0}, {opacity: peak, duration: T * .4, ease: 'sine.out'}, at + T * .1).to(e, {opacity: 0, duration: T * .45, ease: 'sine.in'}, at + T * .55); return e; };
  const gust = (shape, cols, spin, sink, leaf)=>{ for(let i = 0; i < n; i++){ const w = rnd(leaf ? 14 : 12, leaf ? 21 : 17), c = cols[i % cols.length];
    const e = mk(L, `width:${w}px; height:${w * .62}px; ${shape} background:${leaf ? `linear-gradient(135deg, ${c} 0 47%, rgba(90,36,10,.55) 49%, ${c} 52%)` : `radial-gradient(circle at 34% 34%, #fff 0 16%, rgba(255,255,255,0) 42%), linear-gradient(135deg, #ffe6ef, ${c})`};`);
    const y0 = rnd(.05, .85) * H, x1 = sd < 0 ? rnd(.25, 1.05) * W : rnd(-.05, .75) * W, d = T * rnd(.7, .95), t0 = at + rnd(0, T - d);
    tl.fromTo(e, {x: sd < 0 ? -20 : W + 20, y: y0, rotation: rnd(0, 360), scaleX: 1, opacity: 0}, {x: x1, y: y0 + rnd(30, sink), rotation: '+=' + (sd < 0 ? 1 : -1) * rnd(200, spin), duration: d, ease: 'power1.out'}, t0)
      .to(e, {opacity: 1, duration: d * .18}, t0).to(e, {scaleX: .25, duration: d / 5, repeat: 3, yoyo: true, ease: 'sine.inOut'}, t0).to(e, {opacity: 0, duration: d * .3}, t0 + d * .7); } };
  if(k === 'spring'){ glow('radial-gradient(ellipse 85% 55% at 50% 100%, rgba(150,222,110,.42), rgba(150,222,110,0) 70%)', .8); gust('border-radius:80% 10% 80% 10%;', PETALS, 520, 140); }
  else if(k === 'autumn'){ glow(`radial-gradient(ellipse 90% 70% at ${sd < 0 ? 15 : 85}% 40%, rgba(232,132,44,.26), rgba(232,132,44,0) 70%)`, .8); gust('border-radius:0 85% 0 85%;', LEAVES, 780, 200, true); }
  else if(k === 'summer'){ const f = mk(L, `width:${W}px; height:${H}px; background:radial-gradient(ellipse 70% 60% at ${sd < 0 ? 18 : 82}% 0%, rgba(255,244,196,.62), rgba(255,226,150,.16) 45%, rgba(255,226,150,0) 72%);`);
    tl.fromTo(f, {opacity: 0, scale: .9}, {opacity: 1, scale: 1.05, duration: T * .45, ease: 'sine.out'}, at).to(f, {opacity: 0, duration: T * .45, ease: 'sine.in'}, at + T * .55);
    for(let i = 0; i < 3; i++){ const b = mk(L, `left:-10%; width:120%; height:${H * .14}px; background:radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,236,180,.42), rgba(255,236,180,0) 70%);`);
      tl.fromTo(b, {y: H * (.75 + i * .08), opacity: 0}, {y: H * (.25 + i * .1), duration: T * .8, ease: 'sine.out'}, at + i * T * .08).to(b, {opacity: 1, duration: T * .3}, at + i * T * .08).to(b, {opacity: 0, duration: T * .35}, at + T * .6); } }
  else if(k === 'winter'){ const rim = glow('radial-gradient(ellipse 72% 68% at 50% 50%, rgba(232,244,255,0) 48%, rgba(232,244,255,.62) 100%)', 1); tl.fromTo(rim, {scale: 1.2}, {scale: 1, duration: T * .8, ease: 'power2.out'}, at);
    for(let i = 0; i < n + 8; i++){ const s = rnd(4, 9), e = mk(L, `width:${s}px; height:${s}px; border-radius:50%; background:radial-gradient(circle, #fff 0 40%, rgba(255,255,255,0) 72%);`), d = T * rnd(.6, .95), t0 = at + rnd(0, T - d), x0 = rnd(0, W);
      tl.fromTo(e, {x: x0, y: -10, opacity: 0}, {x: x0 + rnd(-20, 30), y: rnd(.35, .9) * H, duration: d, ease: 'power1.in'}, t0).to(e, {opacity: .95, duration: d * .2}, t0).to(e, {opacity: 0, duration: d * .3}, t0 + d * .7); } }
  else if(k === 'desert'){ glow(`linear-gradient(${sd < 0 ? 90 : 270}deg, rgba(232,196,130,0), rgba(232,196,130,.3) 50%, rgba(232,196,130,0))`, .8);
    for(let i = 0; i < n + 4; i++){ const w = rnd(70, 170), e = mk(L, `width:${w}px; height:3px; border-radius:2px; background:linear-gradient(90deg, rgba(240,212,150,0), rgba(246,220,160,.95), rgba(240,212,150,0));`), d = T * rnd(.35, .6), t0 = at + rnd(0, T - d), y = rnd(.05, .95) * H;
      tl.fromTo(e, {x: sd < 0 ? -w : W, y, rotation: sd < 0 ? 3 : -3, opacity: .9}, {x: sd < 0 ? W : -w, y: y + 14, duration: d, ease: 'none'}, t0); } }
  else if(k === 'ash'){ glow('linear-gradient(0deg, rgba(255,100,36,.5), rgba(255,100,36,0) 48%)', .9);
    for(let i = 0; i < n + 4; i++){ const s = rnd(4, 8), e = mk(L, `width:${s}px; height:${s}px; border-radius:50%; background:radial-gradient(circle, #fff3c4 0 22%, #ff9a3a 42%, rgba(255,80,20,0) 70%);`), d = T * rnd(.6, .95), t0 = at + rnd(0, T - d), x0 = rnd(0, W);
      tl.fromTo(e, {x: x0, y: H + 6, opacity: 0}, {x: x0 + rnd(-30, 30), y: rnd(.15, .6) * H, duration: d, ease: 'power1.out'}, t0).to(e, {opacity: 1, duration: d * .15}, t0).to(e, {opacity: 0, duration: d * .35}, t0 + d * .65); } }
  else if(k === 'coast'){
    const c = mk(L, `width:${W * 1.1}px; height:${H * .5}px; left:${-W * .05}px; background:radial-gradient(14px 8px at 50% 100%, rgba(255,255,255,.95) 62%, rgba(255,255,255,0) 68%) 0 0 / 28px 9px repeat-x, linear-gradient(180deg, rgba(255,255,255,0) 8px, rgba(255,255,255,.75) 9px, rgba(205,242,250,.36) 22px, rgba(150,215,235,.12) 22%, rgba(150,215,235,0) 42%);`);
    tl.fromTo(c, {y: H, opacity: .95}, {y: H * .52, duration: T * .45, ease: 'sine.out'}, at).to(c, {y: H * 1.02, opacity: 0, duration: T * .5, ease: 'sine.in'}, at + T * .5);
    for(let i = 0; i < n - 4; i++){ const e = mk(L, `width:18px; height:18px; background:${GLINT};`), t0 = at + T * rnd(.3, .6);
      tl.fromTo(e, {x: rnd(0, W), y: H * rnd(.55, .9), scale: 0, opacity: 0}, {scale: 1.3, opacity: 1, rotation: 20, duration: T * .12, ease: 'back.out(3)'}, t0).to(e, {scale: 0, opacity: 0, duration: T * .2}, t0 + T * .14); } }
}
function change(tl, host, was, k, dir, at, T){
  const box = paneBox(host), L = doc.createElement('div');
  L.className = 'bww-fx bww-fx-' + k; L.setAttribute('aria-hidden', 'true'); L.style.cssText = `left:${box.left}px; top:${box.top}px; width:${box.width}px; height:${box.height}px; opacity:${todDim(host)};`;
  host.appendChild(L);
  const q = [], rec = {fromTo: (...a)=>{ q.push(['fromTo', a]); return rec; }, to: (...a)=>{ q.push(['to', a]); return rec; }};
  flourish(rec, L, k, box.width, box.height, dir, at, T, mode(true) !== 'high');
  primeAll([...L.children]); q.forEach(([m, a])=> tl[m](...a));
  const old = [...host.querySelectorAll(':scope > .season-veil')], nv = doc.createElement('div');
  old.forEach(v=>{ v.className = 'season-veil season-' + was; });
  nv.className = 'season-veil season-' + k; nv.setAttribute('aria-hidden', 'true'); nv.style.opacity = '0'; host.appendChild(nv);
  tl.to(nv, {opacity: 1, duration: T * .8, ease: 'sine.inOut', onComplete: ()=>{ nv.style.opacity = ''; }}, at + T * .1);
  if(old.length) tl.to(old, {opacity: 0, duration: T * .8, ease: 'sine.inOut', onComplete: ()=> old.forEach(v=> v.remove())}, at + T * .1);
  tl.call(()=> L.remove(), null, at + T);
  return tl;
}
function road(tl, host, canvas, dir){
  const box = paneBox(host), W = box.width, H = box.height; if(!(W > 40 && H > 40)) return false;
  const R = doc.createElement('div'); R.className = 'bww-road'; R.setAttribute('aria-hidden', 'true');
  R.style.cssText = `left:${box.left}px; top:${box.top}px; width:${W}px; height:${H}px; opacity:${Math.max(.88, todDim(host))};`;
  let end = {x: W * .5, y: H * .62};
  try{ const p = canvas && canvas.querySelector(':scope > .map-pawn:not(.map-foe)'), lx = p && parseFloat(p.style.left), ly = p && parseFloat(p.style.top);
    if(isFinite(lx) && isFinite(ly)){ const m = box.el; end = {x: canvas.offsetLeft + lx / 100 * canvas.offsetWidth - (m.scrollLeft || 0), y: canvas.offsetTop + ly / 100 * canvas.offsetHeight - (m.scrollTop || 0)}; } }catch(e){}
  end = {x: Math.max(W * .06, Math.min(W * .94, end.x)), y: Math.max(H * .08, Math.min(H * .9, end.y))};
  const sy = Math.max(H * .3, Math.min(H * .9, end.y < H * .55 ? end.y + H * .3 : end.y - H * .3));
  const st = dir === 'up' || (dir === 'left' ? end.x > W * .72 : end.x < W * .28) ? {x: Math.max(W * .1, Math.min(W * .9, end.x + (dir === 'left' ? -1 : 1) * W * .22)), y: H + 14}
    : dir === 'left' ? {x: W + 14, y: sy} : {x: -14, y: sy};
  const dx = end.x - st.x, dy = end.y - st.y, L0 = Math.hypot(dx, dy) || 1, nx = -dy / L0, ny = dx / L0, bend = Math.min(L0 * .2, H * .14);
  const c1 = {x: st.x + dx * .3 + nx * bend, y: st.y + dy * .3 + ny * bend}, c2 = {x: st.x + dx * .7 - nx * bend * .8, y: st.y + dy * .7 - ny * bend * .8};
  const f = v=> v.toFixed(1), sz = Math.max(13, Math.min(22, Math.min(W, H) / 26)), id = 'bwwm' + (++uid);
  const d = `M${f(st.x)} ${f(st.y)} C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${f(end.x)} ${f(end.y)}`;
  R.innerHTML = `<i class="bww-vig"></i><svg viewBox="0 0 ${f(W)} ${f(H)}" preserveAspectRatio="none"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-40" y="-40" width="${f(W + 80)}" height="${f(H + 80)}">`
    + `<path class="bww-reveal" stroke-width="${f(sz * 2.6)}" d="${d}"/></mask></defs><g class="bww-lit" mask="url(#${id})">` + [['bww-shade', 1.9], ['bww-halo', 1.5]].map(([c, k])=> `<path class="${c}" stroke-width="${f(sz * k)}" d="${d}"/>`).join('')
    + [['bww-dots0', .44], ['bww-dots', .28]].map(([c, k])=> `<path class="${c}" stroke-width="${f(sz * k)}" stroke-dasharray="0.1 ${f(sz * .9)}" d="${d}"/>`).join('') + '</g><g></g></svg>';
  host.appendChild(R);
  const reveal = R.querySelector('.bww-reveal'), lit = R.querySelector('.bww-lit'), grp = R.querySelector('svg > g:last-child'), vig = R.querySelector('.bww-vig');
  let len = 0; try{ len = reveal.getTotalLength(); }catch(e){}
  if(!(len > 0)) len = Math.hypot(dx, dy);
  reveal.style.strokeDasharray = f(len); reveal.style.strokeDashoffset = f(len);
  const prints = [];
  for(let i = 0; i < 7; i++){
    const t = (i + 1) / 8, side = i % 2 ? 1 : -1;
    let p = {x: st.x + dx * t, y: st.y + dy * t}, q = {x: p.x + dx, y: p.y + dy};
    try{ p = reveal.getPointAtLength(len * t); q = reveal.getPointAtLength(Math.min(len, len * t + 2)); }catch(e){}
    const a = Math.atan2(q.y - p.y, q.x - p.x), ox = -Math.sin(a) * sz * .42 * side, oy = Math.cos(a) * sz * .42 * side;
    const outer = doc.createElementNS('http://www.w3.org/2000/svg', 'g');
    outer.setAttribute('transform', `translate(${f(p.x + ox)} ${f(p.y + oy)}) rotate(${(a * 180 / Math.PI).toFixed(0)})`);
    outer.innerHTML = `<g class="bww-pp"><ellipse class="bww-print" cx="0" cy="0" rx="${f(sz * .34)}" ry="${f(sz * .29)}"/>` + [-.3, -.1, .1, .3].map(o=> `<circle class="bww-print" cx="${f(sz * (.42 - Math.abs(o) * .25))}" cy="${f(sz * o * 1.15)}" r="${f(sz * .11)}"/>`).join('') + '</g>';
    grp.appendChild(outer); prints.push(outer.firstChild);
  }
  const step = ()=>{ try{ if(typeof SoundKit !== 'undefined' && SoundKit.pawnStep) SoundKit.pawnStep(); }catch(e){} };
  tl.fromTo(vig, {opacity: 0}, {opacity: 1, duration: .15}, 0)
    .to(reveal, {strokeDashoffset: 0, duration: .65, ease: 'power1.inOut'}, 0);
  primeAll(prints);
  prints.forEach((pp, i)=>{ tl.fromTo(pp, {scale: .3, opacity: 0, transformOrigin: '50% 50%'}, {scale: 1, opacity: 1, duration: .16, ease: 'back.out(2.5)'}, .08 + i * .085); if(i % 2) tl.call(step, null, .08 + i * .085); });
  tl.to(prints, {opacity: 0, duration: .25, stagger: .03}, .72).to([lit, vig], {opacity: 0, duration: .3}, .85).call(()=> R.remove(), null, BEAT_MS / 1000);
  return true;
}
function route(a, b){
  const A = mapById(a), B = mapById(b), all = maps();
  if(A && B && (B.parent === A.id || A.parent === B.id || (A.sub && B.sub && A.parent === B.parent))) return {kind: 'zoom', dir: 'up'};
  const at = m=> m ? all.indexOf(m.sub && mapById(m.parent) || m) : -1, ia = at(A), ib = at(B);
  return {kind: 'road', dir: ia >= 0 && ib >= 0 && ib < ia ? 'left' : 'right'};
}
const titleDue = ()=>{ try{ return typeof mapTitleHoldUntil !== 'undefined' && mapTitleHoldUntil > Date.now(); }catch(e){ return false; } };
function setSeason(id, o){
  o = o || {}; const host = o.host || layoutEl(); if(!host || !doc) return null;
  css();
  const canvas = o.canvas || canvasOf(host), mapId = typeof id === 'object' && id ? id.id : id;
  const k = isDark(canvas) ? 'deep' : seasonOf(mapId), was = S.kind, m = mode();
  S.kind = k;
  const changing = !!was && was !== k && !o.instant && mode(true) !== 'off' && m !== 'calm' && m !== 'off' && !!G();
  if(!changing) veilSet(host, k);
  const amb = mountAmb(host, k, count(k, m, halveFor(host, mapId, k)), changing);
  if(!changing) return k;
  const own = !o.tl, tl = o.tl || G().timeline(), at = o.at || 0, T = o.T || FADE_MS / 1000;
  change(tl, host, was, k, o.dir || 'right', at, T);
  if(amb && amb.fresh) tl.call(()=> amb.el.classList.remove('is-out'), null, at + T * .45);
  if(own) runBeat(tl);
  return k;
}
function travel(a, b, o){
  o = o || {}; const host = o.host || layoutEl(); if(!host || !doc) return null;
  const A = a && typeof a === 'object' ? a.id : a, B = b && typeof b === 'object' ? b.id : b;
  const canvas = o.canvas || canvasOf(host), m = mode(true);
  if(m === 'off' || m === 'calm' || !G()) return setSeason(B, Object.assign({}, o, {host, canvas, instant: true}));
  finishBeat(); css();
  const plan = o.plan || route(A, B), tl = G().timeline();
  const walked = plan.kind === 'road' && !titleDue() && road(tl, host, canvas, plan.dir);
  const k = setSeason(B, Object.assign({}, o, {host, canvas, dir: plan.dir, tl, at: walked ? .2 : 0, T: walked ? (BEAT_MS / 1000 - .2) : FADE_MS / 1000}));
  if(tl.duration() > 0) runBeat(tl); else tl.kill();
  return k;
}
function arrive(map, host, canvas){
  const id = map && typeof map === 'object' ? map.id : map; host = host || layoutEl(); if(!id || !host || !doc) return null;
  const prev = S.map; S.map = id;
  const moved = prev && prev !== id && !host.querySelector(':scope > .map-veil') && !doc.body.classList.contains('cq-opening');
  if(moved && root.BramblewoodWorld.travelBeat) return travel(prev, id, {host, canvas});
  return setSeason(id, {host, canvas, instant: !moved});
}
function stop(){ finishBeat(); dropAmb(false); S.kind = null; S.map = null; }
root.BramblewoodWorld = {arrive, travel, setSeason, seasonOf, stop, travelBeat: false, KINDS, MAP_SEASON, BIOME_SEASON, BEAT_MS, FADE_MS,
  _lanes: lanes, _kf: kfText, _css: ()=> CSS, _count: count, _route: route, _mode: mode, _state: S};
if(typeof module !== 'undefined' && module.exports) module.exports = root.BramblewoodWorld;
})(typeof window !== 'undefined' ? window : globalThis);
(function(root, factory){ if(typeof module === 'object' && module.exports){ let om = {}; try{ om = require('../canonical/card-obtain-maps.json').maps || {}; }catch(e){} module.exports = factory(require('../bramblewood-budget.js'), om); }
  else root.SkillCosts = factory(root.BramblewoodBudget, typeof SC_OBTAIN_MAPS !== 'undefined' ? SC_OBTAIN_MAPS : (root.SC_OBTAIN_MAPS || {})); })(typeof self !== 'undefined' ? self : this, function(BB, OBTAIN){
  'use strict';
  const LADDER = BB.LADDER;
  const SHIELD_ROW = {all: 'allies', beside: 'adjacent', around: 'surrounding'};
  function groupPriced(t){ if(!t || t.who !== 'ally') return t;
    if(t.do === 'shield' && SHIELD_ROW[t.sub]) return {on: t.on, do: 'grantShield', [SHIELD_ROW[t.sub]]: t.amount, once: t.once};
    if(t.do === 'buff' && t.sub === 'all') return Object.assign({}, t, {do: 'buffAll', sub: undefined});
    return t; }
  const r2 = v=> Math.round(v * 100) / 100;
  const COWER_ARMOR_UPTIME = 0.4;
  const ONE_SHOT = ['onSpawn', 'onDeath', 'onReady', 'onPlay'  ];
  const numOf = v=> typeof v === 'number' ? v : (Array.isArray(v) ? v.reduce((a, b)=> a + (+b || 0), 0) : 0);
  function levelOf(d){ const k = d.source && d.source.kind, qs = k === 'quest' || k === 'errand' || k === 'base';
    return (d.faction || d.id === 'wandering-traveller') ? 1 : ((d.basic || d.rarity === 'starter' || d.tutorial || d.quest || qs) ? 0 : 1); }
  function rankOf(d){ return BB.rankOf(d && d.rarity); }
  const ritualPts = BB.ritualPts;
  function make(table, opts){
    const by = kind=>{ const m = {}; (table[kind] || []).forEach(x=> m[x.id] = x); return m; };
    const SK = by('skills'), TR = by('triggers'), AC = by('actions'), MO = by('modifiers');
    const ALIAS = table.aliases || {}, SH = table.shorthands || {}, B = table.budget || {}, HALF = table.halfMiss || [];
    const ZH = table.zeitHome || {};
    const LH = table.lumberHome || {};
    const LHK = new Set([...(BB.LUMBER_MAKER_KEYS || []), ...((table.lumberHomeKeys && table.lumberHomeKeys.keys) || [])]);
    const mod = (id, d)=> MO[id] && typeof MO[id].value === 'number' ? MO[id].value : d;
    const actEntries = {}; (table.actions || []).forEach(a=>{ const base = a.id.split('.')[0]; (actEntries[base] = actEntries[base] || []).push(a); });
    function skillCost(id, v){
      const e = SK[id]; if(!e) return null;
      const n = numOf(v), val = +e.value || 0;
      if(e.logic === 'zeit') return r2(val * (/Hp$/.test(id) ? n : g('attackWeight', (BB.DEFAULTS && BB.DEFAULTS.attackWeight) || 2) * (v === true ? 1 : n)));
      if(e.logic === 'shock') return id === 'shockBolt' ? r2((skillCost('arrow', v) || 0) + BB.shockBoltShockS(0) + (Number(e.arc) || 0)  ) : BB.shockS(v, 0);
      if(id === 'cower' && typeof v === 'number' && v > 0) return r2(val + (skillCost('armor', v) || 0) * COWER_ARMOR_UPTIME);
      if(e.perN != null && typeof v === 'number' && v > 0) return r2(+e.perN * v);
      if(e.scale === 'n'){ const N = Math.max(1, v === true && e.payDefault ? e.payDefault : n); return e.pow != null ? r2(val * Math.pow(N, +e.pow)) : val * N; }
      if(e.scale === 'half') return val * (1 + (n > 1 ? Math.floor(n / 2) : 0));
      if(e.scale === 'mult') return 0;
      if(e.plus && v !== true && n > 0){ const x = skillCost(e.plus, n); return val + (x || 0); }
      return val;
    }
    function actionValue(t, card){
      t = groupPriced(t); let id = ALIAS[t.do] || t.do; if(id === 'exile' && (!t.who || t.who === 'self')) id = 'exileSelf';
      const list = actEntries[id]; if(!list) return {value:1, missing:'action:' + t.do};
      const fields = list.map(a=> a.per).filter(Boolean), has = f=> t[f] != null && t[f] !== '';
      let v = 0;
      list.forEach(a=>{ let x = 1;
        if(a.per){ const raw = t[a.per]; x = raw === 'attack' ? (card && card.attack || 0) : has(a.per) ? (+raw || 0) : (fields.some(f=> f !== a.per && has(f)) ? 0 : 1); }
        v += (+a.value || 0) * x; });
      if(t.who && t.who !== 'self' && t.sub !== 'all' && (t.targets | 0) > 1) v *= Math.min(8, t.targets | 0);
      if(id === 'spawnCard' && t.defId) v *= tokenGrowth(t.defId, card && card.formLevel);
      if(id === 'muster') v *= (t.who === 'enemy' ? mod('musterFoe', -0.42) : 1) * Math.pow(mod('musterFit', 0.65), Object.values(t.fit || {}).filter(x=> !/^>=/.test(x)).length);
      if(t.sub === 'all') v *= mod('subAll', 2);
      if(['arrow', 'missile', 'damage'].includes(id) && t.times > 1) v *= Math.min(8, t.times | 0);
      if(t.everyone) v *= mod('everyone', 1);
      if(t.bramble && (BB.EN6_BRAMBLE_ACTIONS || []).includes(id) && t.sub !== 'all') v *= mod('bramble', BB.EN6_BRAMBLE_MULT || 0.9);
      if((t.withPoison || t.withBleed) && (BB.EN7_TIP_ACTIONS || []).includes(id) && t.sub !== 'all'){ const ce = (card && card.effects) || {}, tip = mod('tip', BB.EN7_TIP_MULT || 0.9);
        if(t.withPoison && actEntries.poison) v += tip * (+actEntries.poison[0].value || 0) * Math.max(1, numOf(ce.poison));
        if(t.withBleed && actEntries.bleed) v += tip * (+actEntries.bleed[0].value || 0) * Math.max(1, numOf(ce.bleed)); }
      return {value:v, missing:null};
    }
    let tokDefs = null;
    function tokenDefOf(id){ if(opts && opts.tokenDef) return opts.tokenDef(id) || null;
      if(tokDefs == null){ tokDefs = {}; try{ if(typeof require === 'function') require('../canonical/cards.json').forEach(d=>{ if(d && d.levelBonus) tokDefs[d.id] = d; }); }catch(e){} }
      return tokDefs[id] || null; }
    function tokenGrowth(id, L){ const d = L > 1 && tokenDefOf(id); if(!d || !d.levelBonus || d.attack == null) return 1;
      const b = BB.levelBonusAt(d, Math.min(10, L), d.baseLevel != null ? +d.baseLevel : 1  ), aw = g('attackWeight', 3), p0 = aw * (+d.attack || 0) + (+d.health || 0);
      return b && p0 > 0 ? r2((p0 + aw * b.attack + b.health) / p0) : 1; }
    function triggerWeight(t){
      const e = TR[t.on]; if(!e) return {w:1, missing:'trigger:' + t.on};
      let w = +e.value || 0;
      if(t.on === 'perTurn' && t.every > 1) w *= t.every == 2 ? mod('every2', 0.5) : 1 / t.every;
      if(t.once && !ONE_SHOT.includes(t.on)) w = Math.min(w, mod('onceCap', 1));
      return {w, missing:null};
    }
    const PAIRS = table.pairs || {};
    function pairMult(t){ t = groupPriced(t); const p = PAIRS[t.on + '>' + (ALIAS[t.do] || t.do)]; return p && typeof p.mult === 'number' ? p.mult : 1; }
    function triggerCost(t, card){ const a = triggerWeight(t), b = actionValue(t, card), pm = pairMult(t);
      return {cost:r2(a.w * b.value * pm), weight:r2(a.w * pm), value:r2(b.value), missing:[a.missing, b.missing].filter(Boolean)}; }
    function cardS(effects, card){
      const own = !!card && effects === card.effects;
      if(BB.XP) effects = BB.XP(effects);
      const parts = [], missing = []; let S = 0;
      const home = card && card.id && ZH[String(card.id).split('@')[0]] || null;
      const lm = BB.lumberHomeMult && card && card.id ? BB.lumberHomeMult(LH[String(card.id).split('@')[0]]) : 1;
      Object.entries(effects || {}).forEach(([k, v])=>{
        if(k === 'triggers'){ (Array.isArray(v) ? v : []).forEach(t=>{ if(!t) return; const c = triggerCost(t, card); missing.push(...c.missing); const lg = BB.lumberGainS ? BB.lumberGainS(skillCost('onReadyGold', 1), t) : null  , c0 = lg != null ? lg : c.cost; const x = lm !== 1 && BB.isLumberTrigger && BB.isLumberTrigger(t) ? r2(c0 * lm) : c0; S += x; parts.push(['trigger', t.on + ' → ' + t.do, x, (lg != null ? 'onReadyGold x ' + (Math.max(1, +t.amount || 1)) + '^' + BB.LUMBER_GAIN_POW : c.weight + ' × ' + c.value) + (x !== c0 ? ' x' + lm + ' at home (BAL12)' : '')]); }); return; }
        if(k === 'arrowCount'){ const one = effects.arrow != null ? {arrow: effects.arrow} : effects.archer != null ? {archer: effects.archer} : null, c = one ? r2(cardS(one, null).S * (Math.min(8, Math.max(1, Math.round(+v || 1))) - 1)) : 0;
          S += c; parts.push(['skill', k, c, 'its arrow, once more each']); return; }
        if(k === 'carrion' && effects.carrionDo && typeof effects.carrionDo === 'object'){ parts.push(['skill', k, 0, 'its braces carry the cost']); return; }
        if(k === 'carrionDo' && v && typeof v === 'object'){ const t = Object.assign({}, v, {on: 'onAnyDeath'}), act = ALIAS[t.do] || t.do, w = triggerWeight(t), a = actionValue(t, card);
          const sh = PAIRS['onAnyDeath>' + act] ? null : Object.values(SH).find(s=> s.trigger === 'onAnyDeath' && s.action === act && typeof s.mult === 'number'), m = sh ? sh.mult : pairMult(t), c = r2(w.w * a.value * m);
          if(w.missing) missing.push(w.missing); if(a.missing) missing.push(a.missing); S += c; parts.push(['trigger', k, c, 'On Any Death ' + w.w + ' × ' + r2(a.value) + (m !== 1 ? ' × ' + m : '')]); return; }
        { const ml = BB.meldS ? BB.meldS(k, v, inner=>{ const r = cardS(inner, card); missing.push(...r.missing); return r.S; }) : null;
          if(ml){ S += ml.S; parts.push(['context', k, ml.S, ml.mult + ' × ' + ml.inner]); return; } }
        { const th = BB.thrS ? BB.thrS(k, v, effects, inner=>{ const r = cardS(inner, card); missing.push(...r.missing); return r.S; }) : null;
          if(th){ S += th.S; parts.push(['context', k, th.S, th.mult + ' × ' + th.inner]); return; } }
        { const zs = BB.zeitS ? BB.zeitS(k, effects, home) : null;
          if(zs){ let c = zs.S; const sightKey = k === 'nocturnal' || (k === 'nocturnalHp' && !effects.nocturnal);
            if(sightKey && !effects.darksight && BB.ZEIT_DARK_SHARE) c = r2(c + BB.ZEIT_DARK_SHARE * (skillCost('darksight', true) || 0));
            S += c; parts.push(['context', k, c, zs.mult ? zs.mult + ' × ' + zs.inner + (c !== zs.S ? ' + dark sight' : '') : (c ? 'dark sight' : 'beside its flag or braces')]); return; } }
        if(k === 'shock' && SK.shock && SK.shock.logic === 'shock'){ const c = BB.shockS(v, card && card.attack); S += c; parts.push(['skill', k, c, '4-round rule']); return; }
        if(k === 'shockBolt' && SK.shockBolt && SK.shockBolt.logic === 'shock'){ const c = r2((skillCost('arrow', v) || 0) + BB.shockBoltShockS(card && card.attack) + (Number(SK.shockBolt.arc) || 0)  ); S += c; parts.push(['skill', k, c, 'Arrow ' + numOf(v) + ' + Shock' + (SK.shockBolt.arc ? ' + arc' : '')]); return; }
        if(BB.contextFlagCovered && BB.contextFlagCovered(k, effects)){ parts.push(['skill', k, 0, 'its braces carry the cost']); return; }
        { const cx = BB.contextS ? BB.contextS(k, v, inner=>{ const r = cardS(inner, card); missing.push(...r.missing); return r.S; }, BB.zeitGrantMult ? BB.zeitGrantMult(k, home) : undefined  ) : null;
          if(cx){ S += cx.S; parts.push(['context', k, cx.S, cx.mult + ' × ' + cx.inner]); return; } }
        if(SH[k]){ const sh = SH[k], N = numOf(v) || 1, w = triggerWeight({on:sh.trigger}), a = actionValue(sh.both ? {do:sh.action, amount:N, amount2:N} : sh.field ? {do:sh.action, [sh.field]:N} : {do:sh.action, amount:N}, card)  , c = r2(w.w * a.value * (typeof sh.mult === 'number' ? sh.mult : 1));
          if(w.missing) missing.push(w.missing); if(a.missing) missing.push(a.missing); S += c; parts.push(['shorthand', k, c, w.w + ' × ' + r2(a.value)]); return; }
        if(BB.EN6_BRAMBLE_SHOTS && BB.EN6_BRAMBLE_SHOTS[k]){ const base = BB.EN6_BRAMBLE_SHOTS[k], sc = v && effects[base] ? (skillCost(base, effects[base]) || 0) : 0, c = r2((mod('bramble', BB.EN6_BRAMBLE_MULT || 0.9) - 1) * sc); S += c; parts.push(['skill', k, c, 'x' + mod('bramble', 0.9) + ' of ' + base]); return; }
        if(BB.EN7_TIP_SHOTS && BB.EN7_TIP_SHOTS[k]){ const [base, st] = BB.EN7_TIP_SHOTS[k], c = v && effects[base] ? r2(mod('tip', BB.EN7_TIP_MULT || 0.9) * (skillCost(st, Math.max(1, numOf(effects[st]))) || 0)) : 0; S += c; parts.push(['skill', k, c, 'x' + mod('tip', 0.9) + ' of ' + st]); return; }
        if((k === 'resist' || k === 'weakness' || k === 'immune') && Array.isArray(v) && v.some(x=> typeof x === 'string' && x.indexOf('status:') === 0)){
          const STR = table.statusResist || {}, col = k === 'immune' ? 'immune' : k === 'resist' ? 'resist' : 'weak';
          const st = v.filter(x=> typeof x === 'string' && x.indexOf('status:') === 0), rest = v.filter(x=> !st.includes(x));
          let c = 0; st.forEach(x=>{ const row = STR[x.slice(7)]; if(row && typeof row[col] === 'number') c += row[col]; else missing.push('status:' + x.slice(7)); });
          if(rest.length){ let b = skillCost(k, rest); if(b == null){ const f = opts && opts.fallback ? opts.fallback(k, rest) : null; b = typeof f === 'number' ? f : 1; } c += b; }
          c = r2(c); S += c; parts.push(['skill', k, c, st.length + ' status entr' + (st.length === 1 ? 'y' : 'ies') + ' (ENG36)']); return; }
        if(k === 'shieldArmor'){ const M = Math.max(0, numOf(v)), N = effects.shield ? (effects.shield === true ? 1 : Math.max(0, numOf(effects.shield))) : 0;
          const share = N > 0 && M > 0 ? Math.min(1, N / Math.max(1, 3 - M) / 4) : 0, c = r2(share * (skillCost('armor', M) || 0)); S += c; parts.push(['skill', k, c, 'Armor ' + M + ' x ' + r2(share) + ' (while its Shield lasts)']); return; }
        if(k === 'shellWhen'){ const m = SK.shellWhen && +SK.shellWhen.afterAttackMult || 0, c = v === 'afterAttack' && effects.shell ? r2(m * (skillCost('shell', effects.shell) || 0)) : 0; S += c; parts.push(['skill', k, c, v === 'afterAttack' ? 'x' + m + ' of shell (after attacking)' : 'default']); return; }
        if(k === 'diveUses'){ const c = effects.dive ? r2(Math.max(0, numOf(v) - 1) * (skillCost('dive', effects.dive) || 0)) : 0; S += c; parts.push(['skill', k, c, 'extra dives']); return; }
        if(BB.zeroFree && BB.zeroFree(k, v)){ parts.push(['skill', k, 0, 'v 0: its parameters carry it (ENG40)']); return; }
        { const hs = BB.hoardS && SK.hoard ? BB.hoardS(k, v, effects, skillCost('hoard', 1)) : null; if(hs){ S += hs.S; parts.push(['skill', k, hs.S, 'x' + hs.mult + ' (' + hs.res + ', ENG40)']); return; } }
        if(k === 'onDeathSpawn' && v && v.defId && card && card.formLevel > 1){ const gr = tokenGrowth(v.defId, card.formLevel), c0 = skillCost(k, v); if(gr !== 1 && c0 != null){ const c = r2(c0 * gr); S += c; parts.push(['skill', k, c, 'x' + gr + ' (the token at Level ' + card.formLevel + ', LVL11)']); return; } }
        let c = skillCost(k, v); if(c == null && BB.SPL && BB.SPL.aliasOf && BB.SPL.aliasOf(k)) c = 0;
        if(c == null){ missing.push('skill:' + k); const f = opts && opts.fallback ? opts.fallback(k, v) : null; c = typeof f === 'number' ? f : 1 + (numOf(v) > 1 ? Math.floor(numOf(v) / 2) : 0); }
        if(lm !== 1 && LHK.has(k) && (!effects.deliveryRes || effects.deliveryRes === 'lumber' || (BB.LUMBER_MAKER_KEYS || []).includes(k))){ c = r2(c * lm); S += c; parts.push(['skill', k, c, 'x' + lm + ' at home (BAL12)']); return; }
        { const zm = BB.zeitDrawbackMult ? BB.zeitDrawbackMult(k, home) : 1; if(zm !== 1){ c = r2(c * zm); S += c; parts.push(['skill', k, c, 'x' + zm + ' at home (BAL11)']); return; } }
        S += c; parts.push(['skill', k, c, '']);
      });
      if(BB.EN7_EXTRA_HIT){ Object.keys(BB.EN7_EXTRA_HIT).forEach(x=>{ if(!effects || !effects[x]) return; let st = 0;
        (BB.EN7_EXTRA_HIT_KEYS || []).forEach(q=>{ if(effects[q]) st += skillCost(q, effects[q]) || 0; });
        if(st > 0){ const c = r2(BB.EN7_EXTRA_HIT[x] * st); S += c; parts.push(['combo', x + '+status', c, BB.EN7_EXTRA_HIT[x] + ' x ' + r2(st)]); } }); }
      if(own && BB.dmgTypeS){ const c = BB.dmgTypeS(card); if(c){ S += c; parts.push(['damage', card.dmgType, c, 'its hits deal ' + card.dmgType]); } }
      if(effects && effects.slow && S > 0 && BB.slowSMultOf){ const sm = BB.slowSMultOf(effects, SK.slow); if(sm !== 1){ const c = r2(S * sm - S); S += c; parts.push(['modifier', 'slow', c, 'x' + sm + ' of ' + r2(S - c)]); } }
      return {S:r2(S), parts, missing};
    }
    const g = (k, d)=> B[k] == null ? d : B[k];
    const withMap = d=> d && d.obtainMap == null && OBTAIN && OBTAIN[d.id] != null ? Object.assign({}, d, {obtainMap: OBTAIN[d.id]}) : d;
    function budgetBase(d){ return BB.baseOf(withMap(d), B); }
    const PARAMS = [...new Set((table.skills || []).filter(s=> /parameter of/.test((s.note || '') + ' ' + (s.measuredWhy || ''))).map(s=> s.id).concat(BB.PARAMS || []))];
    function budgetMult(d, lv){ if(BB.budgetDef && d) d = BB.budgetDef(d, lv == null ? 1 : lv); return BB.nMultOf ? BB.nMultOf((d && d.effects) || {}, B, PARAMS.length ? PARAMS : null) : 1; }
    function budgetN(d, lv){ return r2(BB.nAt(budgetBase(d), lv == null ? levelOf(d) : lv, B) * budgetMult(d, lv)); }
    function budgetV3N(d, lv){ return r2(BB.baseOf(d, Object.assign({}, B, {perMap: 0})) + g('perLevel', 2) * (lv == null ? levelOf(d) : lv)); }
    function budgetV4N(d, lv){ return BB.nV4(BB.baseOf(d, Object.assign({}, B, {perMap: 0})), lv == null ? levelOf(d) : lv); }
    function obtainMapOf(d){ const x = withMap(d); return +(x && x.obtainMap) || 0; }
    function budget(d, opts){
      if(BB.SPL && d) d = BB.SPL.expandDef(d);
      if(BB.budgetDef && d) d = BB.budgetDef(d, opts && opts.level != null ? opts.level : 1);
      const e = d.effects || {}, N = opts && opts.N != null ? opts.N : budgetN(d, opts && opts.level), s = cardS(e, d); let m = 1; HALF.forEach(h=>{ if(e[h]) m *= (BB.missMultFor ? BB.missMultFor(h, Object.assign({missMult: g('missMult', 1.5)}, B)) : g('missMult', 1.5)); });
      if(BB.canopyMultOf) m *= BB.canopyMultOf(e, B);
      const A = (e.archer && !(Number(e.archer) < 0)) ? 0 : (d.attack || 0) * (e.hibernate && BB.EN6_HIBERNATE_UPTIME ? 1 - BB.EN6_HIBERNATE_UPTIME : 1), H = d.health || 0, N2 = r2((BB.cap2Limit ? BB.cap2Limit(N, B) : (N / 3) * (N / 3) * 2) * (BB.tempoCap2Mult ? BB.tempoCap2Mult(d, B) : 1));
      const sc = BB.capScores(A, H, s.S, e, B, {m}), x1 = sc.x1, x2 = sc.x2;
      return {N, S:s.S, x1, x2, N2, ok: x1 <= N && x2 <= N2, wellUnder: x1 <= N && x2 <= N2 && x1 <= N * 0.6, m, f: sc.f, parts:s.parts, missing:s.missing};
    }
    function formAt(d, L, from){ from = from == null ? levelOf(d) : from; let A = d.attack, H = d.health;
      if(L > from && (A != null || H != null)){ const row = BB.forgeCurve(withMap(d), from, L).rows[L]; if(row){ A = row.attack; H = row.health; } }
      else if(L < from){ const r = v=> v == null ? v : Math.max(v > 0 ? 1 : 0, Math.round(v * 0.85)); A = r(A); H = r(H); }
      return Object.assign({}, d, {attack: A, health: H, effects: BB.levelEffectsAt(d, L, null, from), levelSkills: undefined, levelBonus: undefined, formLevel: L  }); }
    function budgetAt(d, L, from){ return budget(formAt(d, L, from), {level: L}); }
    return {skillCost, actionValue, triggerWeight, triggerCost, cardS, budgetBase, budgetN, budgetMult, budgetV3N, budgetV4N, obtainMapOf, budget, formAt, budgetAt};
  }
  const LEGACY = {penance:'-v', bloodTithe:'-v', flying:0, evasive:0, swift:0, shadow:0, blind:0, bounty:0, quick:2, helmet:2, darksight:1, swimmer:1, diurnal:1, nocturnal:1, crepuscular:1, tide:1, molting:1, dynamite:0, leader:0, armor:'v', poison:'v', thorns:'v', heal:'v', regen:'v', rebuild:'v', creative:0, bleed:'v', snipe:'v', arrows:'v', crabClaws:0, relic:2};
  const LEGACY_PAY = {penance:3, bloodTithe:2};
  function legacyS(effects){ let S = 0; Object.entries(effects || {}).forEach(([k, v])=>{ const rule = LEGACY[k], num = numOf(v);
    if(rule === 'v') S += Math.max(1, num); else if(rule === '-v') S -= Math.max(1, v === true ? (LEGACY_PAY[k] || 1) : num); else if(typeof rule === 'number') S += rule; else S += 1 + (num > 1 ? Math.floor(num / 2) : 0); });
    return S; }
  const measured = c=> !c.token && !c.test && !c.hallOfFame && !c.baseId && !c.field;
  return {make, groupPriced, legacyS, levelOf, rankOf, ritualPts, measured, LADDER};
});
if(typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module){
  const fs = require('fs'), path = require('path'), SC = module.exports, ROOT = path.join(__dirname, '..');
  const args = process.argv.slice(2), file = args.find(a=> !a.startsWith('--')) || path.join(ROOT, 'canonical', 'skill-costs.json');
  const T = SC.make(JSON.parse(fs.readFileSync(file, 'utf8'))), cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'cards.json'), 'utf8')).filter(SC.measured);
  if(args.includes('--diff')){
    const rows = cards.map(c=>{ const b = T.budget(c), oldS = SC.legacyS(c.effects), r2 = v=> Math.round(v * 100) / 100;
      let m = 1; ['evasive','swift','flying','shadow'].forEach(h=>{ if((c.effects || {})[h]) m *= ({flying: 1.39, evasive: 1.37, shadow: 1.1}[h] || 1.5); });
      const A = c.attack || 0, H = c.health || 0, oldOk = r2((2*A + H + oldS)*m) < b.N && r2((A*H + oldS)*m) < b.N2;
      return {id:c.id, name:c.name, oldS, S:b.S, d:r2(b.S - oldS), oldOk, ok:b.ok, missing:b.missing, parts:b.parts}; });
    const big = rows.filter(r=> Math.abs(r.d) > 2).sort((a, b)=> b.d - a.d), flip = rows.filter(r=> r.oldOk !== r.ok), miss = [...new Set(rows.flatMap(r=> r.missing))];
    console.log(`S moved more than 2 (${big.length}):`); big.forEach(r=> console.log(`  ${r.name} (${r.id}): ${r.oldS} -> ${r.S} (${r.d > 0 ? '+' : ''}${r.d})  ${r.parts.filter(p=> p[0] !== 'skill').map(p=> p[1] + ' ' + p[2] + ' [' + p[3] + ']').join('; ')}`));
    console.log(`Budget pass/fail flips (${flip.length}):`); flip.forEach(r=> console.log(`  ${r.name} (${r.id}): ${r.oldOk ? 'pass' : 'over'} -> ${r.ok ? 'pass' : 'over'} (S ${r.oldS} -> ${r.S})`));
    if(miss.length) console.log('No entry in the table:', miss.join(', '));
  } else console.log('usage: node tools/skill_costs.js --diff [table.json]');
}
