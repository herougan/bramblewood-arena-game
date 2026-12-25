# 2026-12-24 (package UIGLOSS1): the screens of the UI glossary. go: page-side steps (a number = wait ms);
# parts: [name, selector or list of selectors, nth, also-called, code name].
MAP = """window.isMapUnlocked = ()=> true; window.releaseHeldPacks = ()=>{}; window.showMapVeil = ()=>{};
  localStorage.setItem(MAP_REVEALED_KEY, JSON.stringify(['*']));
  const m = CONQUEST_MAPS.find(x=> x.id === 'mtg'), pr = loadConquestProgress(), boss = mapBossNode(m);
  m.nodes.filter(n=> n !== boss && !n.secret && !(n.chance > 0) && !n.ambush).slice(0, 3).forEach(n=> pr.completed.push(conquestNodeId(m.id, n.key)));
  saveConquestProgress(pr); switchTab('play'); playSubTab = 'conquest'; conquestSelectedMap = m.id; conquestSelectedNodeKey = null; conquestWorldView = false; renderPlay();"""
# play the first playable hand card onto my row (the drag a player makes), then Pass
PLAY = """const m = matchState, me = m.players[viewerHandPid(m)]; me.lumber = 9; me.stone = 9; renderHand(); await new Promise(f=> setTimeout(f, 600));
  const c = document.querySelector('#handStrip > .card-tile.playable'), row = document.getElementById('rowMine');
  if(c && row){ const r = row.getBoundingClientRect(), dt = new DataTransfer(), ev = (t, el)=> el.dispatchEvent(new DragEvent(t, {bubbles:true, cancelable:true, dataTransfer:dt, clientX:r.x + r.width/2, clientY:r.y + r.height/2}));
    ev('dragstart', c); await new Promise(f=> setTimeout(f, 100)); ev('dragover', row); ev('drop', row); ev('dragend', c); }"""
PASS = "document.getElementById('n3fPass')?.click()"
TAG = "[['A','hqA'],['B','hqB']].forEach(([s,k])=>{ const e = hqTileEl(s); if(e) e.dataset.ugl = k; })"
FIGHT = ["switchTab('play'); startConquestMatch('m11','20-7', {skipEnergyCost:true, noOpener:true})", 6000, PLAY, 2500, PASS, 9000, PLAY, 2500, PASS, 9000, PLAY, 2500, PASS, 11000, TAG]
# a big face of one card over the game, drawn by the card renderer every list uses
FACE = """const d = getCardDefs()[CARDID] ; const o = document.createElement('div'); o.id = 'uglFace';
  o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:var(--surface);display:flex;align-items:center;justify-content:center';
  o.innerHTML = '<div style="width:170px;zoom:' + (innerWidth < 700 ? 1.7 : 3.1) + '">' + cardTileHTML(d, {inPlay:true}) + '</div>'; document.body.appendChild(o);"""
# a card with a cost, a Wait, Armor and more than one skill
PICK = "const CARDID = 'sea-turtle-elder'; "
REWARD = ["switchTab('play'); startConquestMatch('m1','0-2', {skipEnergyCost:true, noOpener:true})", 6000,
  "const m = matchState, pid = viewerHandPid(m); Object.keys(m.players).filter(k=> String(k) !== String(pid)).forEach(k=> m.players[k].hq.hp = 0); m.players[pid].lumber = 9;", PASS, 12000]
PACK = """switchTab('shop'); const pk = getShopPacks()[0]; const ids = Object.values(getCardDefs()).filter(d=> d.art && !d.locked && !d.token).slice(20, 25);
  openPackAnimation(pk, [{results: ids.map((d,i)=> ({id:d.id, isNew: i < 2, seenNew: i < 2})), leveledId:null}], {});"""
# code: the prefix he says ("FIGHT-4"); parts: (name, also-called, selector or [selectors], nth). Name = what we call it.
NAV = [('Nav rail / bottom bar', 'Tier 1 nav, nav3Tabs', '#nav3Tabs', 0)]
FLOAT = [('Energy pill', 'stamina', '#energyPill', 0), ('Leaves pill', 'Maple Leaves, coins', '#nav3Coins', 0), ('Avatar button', 'account chip', '#nav3Avatar', 0)]
PILLS = [('Page shortcuts', 'Tier 2 row, sub-nav pills', ['nav.pb-shortcuts', '.codex-sub-tabs'], 0)]
SCREENS = [
  {'key': 'home', 'code': 'HOME', 'title': 'Main Menu', 'go': ["switchTab('home')"], 'parts': FLOAT + [
    ('Level badge', 'XP bar', '#playerLevelBadge', 0), ('Exploration box', 'road button', '#homeExploreBtn', 0), ('Ascend box', 'Expedition button', '#homeAscendBtn', 0),
    ('Destination tiles', 'menu tiles, n5-go', '.n5-dest', 0), ('Live chips', 'raid, claim chips', '.n5-foot', 0), ('More button', 'More sheet', '#homeMoreBtn', 0), ('Tip ticker', 'hint line', '#homeTipTicker', 0)]},
  {'key': 'map', 'code': 'MAP', 'title': 'Conquest map (the road)', 'go': [MAP], 'keepDock': True, 'phone_hidden': ['World button', 'Full screen button'], 'parts': NAV + PILLS + FLOAT + [
    ('Map pill', 'map picker', '#cqMapPill', 0), ('Map note', 'map description', '#cqMapNote', 0), ('World button', 'world map', '#conquestWorldBtn', 0), ('Full screen button', '', '#conquestFsBtn', 0),
    ('Map canvas', 'trail board', '#conquestCanvas', 0), ('Stop', 'map node, fight node', 'button.map-node', 0), ('Cleared tick', 'done mark', '.map-node-tick', 0), ('Stop name tag', '', '.map-node-tag', 0),
    ('Pawn', 'your marker', '.map-pawn', 0), ('Locked stop', 'hidden node', '.map-node-hidden', 0), ('Fog', 'map fog, "reveal more" tag', '.map-fog-tag', 0), ('Map spot', 'side place: Map Codex, Arena, Forge', '.map-spot', 0),
    ('Fight sheet', 'map dock, node panel', '#mapDock', 0), ('Card backs', 'unseen enemy cards', '#mapDock .hv2-cards', 0), ('Fight button', '', '#mapDockFight', 0), ('Details button', '', '#mapDockDetails', 0),
    ('Dialogue dock', 'Traveller dock, story lines', '#dialogueDock', 0)]},
  {'key': 'maplist', 'code': 'LIST', 'title': 'Map list (open)', 'go': [MAP, 1500, "document.getElementById('cqMapPill').click()"], 'parts': [
    ('Map list', 'map menu', '.cq-map-menu', 0), ('Current map row', 'is-here row', '.cq-map-menu .cq-row.is-here', 0), ('Map row', '', '.cq-map-menu .cq-row:not(.is-here)', 2)]},
  {'key': 'fight', 'code': 'FIGHT', 'title': 'Fight (battle board)', 'go': FIGHT, 'parts': [
    ('Your Bramble', 'castle, HQ', '[data-ugl=hqA]', 0), ('Enemy Bramble', 'castle, HQ', '[data-ugl=hqB]', 0), ('Your deck pile', 'deck widget', '#deckWidgetBottom', 0), ('Enemy deck pile', '', '#deckWidgetTop', 0),
    ('Graveyard', 'discard zone', '#dropDiscard', 0), ('Leader', 'leader widget', '#leaderWidget', 0), ('Field cards', 'environment cards', '#fieldCondCard', 0), ('Opponent tag', '', '.hud-opponent-tag', 0),
    ('Battlefield', 'the board', '#battlefieldEl', 0), ('Enemy row', '', '#rowEnemy', 0), ('Your row', 'front row', '#rowMine', 0), ('Unit', 'board card', '#rowEnemy .card-tile.fr-unit', 0),
    ('Empty slot', 'slot target; a column is a lane', ['.slot-target', '.center-slot-empty'], 0), ('Enemy Bramble bar', 'HP + shield line', '.bf-hp-enemy', 0), ('Your Bramble bar', '', '.bf-hp-mine', 0),
    ('Phase pill', 'day / night, field pill', '#bfPills', 0), ('Resource pills', 'Lumber, Stone', ['#fieldResMine', '#hudLumberPill'], 0), ('Coin', 'initiative coin', '.init-coin', 0),
    ('Hand', 'hand strip', '#handStrip', 0), ('Tool rail / bar', 'fight bar: speed, log, settings, quit', '#nav3FightBar', 0), ('Pass button', 'Next turn', '#n3fPass', 0),
    ('Side chips', 'left rail: each side\'s Health and Lumber', '#fightRailL', 0), ('Field kit', 'backpack, items', '#hudPackBtn', 0)]},
  {'key': 'card', 'code': 'CARD', 'title': 'Card face', 'crop': True, 'go': [PICK + FACE], 'parts': [
    ('Cost badge', 'cost pips (Lumber, Stone...)', '#uglFace .costbadge', 0), ('Wait badge', 'Wait ring on the board', '#uglFace .waitbadge', 0), ('Name scroll', 'name banner', '#uglFace .nm', 0),
    ('Art', 'portrait', '#uglFace .card-art-img', 0), ('Frame', 'kind frame: unit, structure...', '#uglFace i.cframe', 0), ('Attack', 'sword plate', '#uglFace .atk', 0),
    ('Armor pips', 'shield pips', '#uglFace .armor-row', 0), ('Health', 'heart, HP plate', '#uglFace .hp', 0), ('Skill row', 'skill badges', '#uglFace .badges', 0),
    ('Rarity band', 'colour wash at the foot', '#uglFace .rarity-band', 0)]},
  {'key': 'detail', 'code': 'DETAIL', 'title': 'Card detail (a card up close)', 'go': ["switchTab('codex')", 800, PICK + "openCardDetail(CARDID)"], 'parts': [
    ('Card popup', 'card detail modal', '.card-detail-card', 0), ('Big card', 'card face, tap to spin', '.card-pop-visual', 0), ('Info chips', 'rarity, series, animal, level', '.cd-chips', 0),
    ('Ability list', 'skill lines', '.cd-abilities', 0), ('Keyword link', 'underlined term, tap for its meaning', '.cd-abilities b.kw', 0), ('Flavour line', '', '.card-detail-card .flavor', 0),
    ('Record block', 'card stats', '.cd-stats-block', 0), ('Where to get it', 'source line', '.cd-where', 0), ('Close X', '', '#cdCloseXBtn', 0), ('Close button', '', '#cdCloseBtn', 0)]},
  {'key': 'codex', 'code': 'CODEX', 'title': 'Codex: cards', 'go': ["codexSubTab='browse'; switchTab('codex')"], 'parts': NAV + [
    ('Section tabs', 'Codex sub-tabs', '.codex-sub-tabs', 0), ('Deck shortcut', '', '#codexToDeckBtn', 0), ('Rarity ladder', 'rarity rungs', '.cx-ladder', 0), ('Icon bar', 'search, sort, filters, more', '.ib-icons', 0),
    ('Filters button', 'opens the filter sheet', '#cxFiltersToggle', 0), ('Result count', '', '#codexResultCount', 0), ('Album', 'card book', '.al-album', 0), ('Album page', '', '.al-page.pg-left', 0),
    ('Card tile', 'list card', '.al-sleeve .card-tile', 0), ('Sleeve', 'album pocket', '.al-sleeve', 2), ('Empty slot', 'not yet seen', '.al-slot', 0), ('Page turner', 'corner tabs', ['.pg-next', '.al-head button'], 0)]},
  {'key': 'skills', 'code': 'SKILL', 'title': 'Codex: skills', 'go': ["codexSubTab='skills'; switchTab('codex')", 1800, "if(innerWidth < 700) document.querySelector('#bkBook [data-bkgo]')?.click()"], 'parts': [
    ('Section tabs', 'Codex sub-tabs', '.codex-sub-tabs', 0), ('Skill filter', 'search box', '.bk-filter', 0), ('Page counter', 'pager', '#bkPager', 0), ('Skill book', 'the Codex book', '#bkBook', 0),
    ('Book page', '', '.bk-page', 0), ('Chapter heading', '', '.bk-ch', 0), ('Skill entry', 'book row', '.bk-entry', 0), ('Skill icon', '', '.bk-entry .bk-ico', 1), ('Kind tag', '', '.bk-kind', 0), ('Page turner', 'corner tabs', ['.pg-next', '#bkPager button'], 0)]},
  {'key': 'sheet', 'code': 'SHEET', 'title': 'The skill sheet (a sheet, open)', 'go': ["codexSubTab='skills'; switchTab('codex')", 1800, "if(innerWidth < 700) document.querySelector('#bkBook [data-bkgo]')?.click()", 900, "document.querySelector('#bkBook [data-bkopen]')?.click()"], 'parts': [
    ('Skill sheet', 'side panel / bottom sheet (bwSheet)', '.bw-sheet', 0), ('Sheet header', 'title + close', '.bws-head', 0), ('Close X', '', '.bws-head .modal-close-btn', 0), ('Facts line', 'kind, card count', '.sd-facts', 0),
    ('Description', 'rule text', '.sd-text', 0), ('Countered by', 'skill chips', '.sd-sec', 0), ('Combos', '', '.sd-sec', 1), ('Skill chip', '', '.sd-chip', 0), ('Cards with it', '', '.sd-cards', 0), ('Show cards button', '', '.sd-show', 0),
    ('Scrim', 'dimmed area, tap to close', '.sd-ov', 0)]},
  {'key': 'deck', 'code': 'DECK', 'title': 'Camp: deck list', 'go': ["homeGo('deck')"], 'parts': NAV + PILLS + [
    ('Deck tile', 'deck row', '.dl-row', 0), ('Deck face', 'leader, cards, Bramble', '.dl-four', 0), ('Main deck star', '', '.dl-star', 0), ('Deck menu', 'three dots', '.dl-more', 0), ('Deck meta', 'card count, power', '.dl-meta', 0),
    ('Leader line', '', '.dl-lead', 0), ('Empty deck slot', '', '.dl-list .ne-slot', 0), ('Import code', '', '#importDeckCodeBtn', 0), ('Deck slots panel', '', '#campDeckSlots', 0), ('Tavern door', '', '.camp-tavern-door', 0)]},
  {'key': 'editor', 'code': 'EDIT', 'title': 'Deck editor', 'go': ["switchTab('deck'); deckSubTab='list'; deckShowList=false; renderDeckSection()"], 'parts': NAV + [
    ('Deck switcher', 'deck chips', '.deck-switcher', 0), ('Main deck tag', '', '.deck-main-tag', 0), ('Manage decks', 'back to the list', '#deckManageBtn', 0), ('Delete', '', '#deckDeleteBtn', 0),
    ('Hero banner', 'deck top', '#deckHeroBanner', 0), ('Bramble slot', 'castle pick', '.dt-slot', 0), ('Leader slot', '', '.dt-slot', 1), ('Deck name', '', '.dt-info h2', 0), ('Stats button', '', '.dt-stats-btn', 0),
    ('Deck count', 'size pill', '.deck-count-line', 0), ('Save bar', '', '#deckSaveBar', 0), ('Add cards', 'Collection', '#deckFindBtn', 0), ('Suggest swap', '', '#deckSwapBtn', 0),
    ('Card stack', 'deck stack, copies', '.deck-stack', 0), ('Copy count', 'x2 badge', '.ps-count', 0), ('Remove button', 'minus', '.dchip-minus', 0)]},
  {'key': 'shop', 'code': 'SHOP', 'title': 'Shop', 'go': ["switchTab('shop')"], 'parts': NAV + PILLS + [
    ('Info line', 'fold-out help', '.uxd-info', 0), ('Sign-in card', '', '.shop-guest-cta', 0), ('Currency row', 'wallet', '#shopCurrencyRow', 0), ('Shelf', 'pack grid', '#shopPackGrid', 0),
    ('Pack', 'booster', '.booster', 0), ('Name tape', 'shelf label', '.shelf-tape', 0), ('Price tag', '', '.shelf-tag', 0), ('Bread', 'Energy item', '.is-bread', 0), ('Street backdrop', 'market street', '.ms-row', 0)]},
  {'key': 'pack', 'code': 'PACK', 'title': 'Pack opener (sealed)', 'go': [PACK], 'wait': 2500, 'parts': [
    ('Pack counter', 'pack name', '.po2-count', 0), ('Booster', 'sealed pack', '#poPack', 0), ('Tear strip', 'drag to open', '#poStrip', 0), ('Pack art', '', '.po2-art', 0), ('Pack label', 'name, card count', '.po2-label', 0), ('Hint line', '', '#poHint', 0)]},
  {'key': 'reward', 'code': 'WIN', 'title': 'Reward screen (Victory)', 'h': {1366: 1060, 390: 1020}, 'go': REWARD, 'parts': [
    ('Results card', 'win / loss card', '.winloss-card', 0), ('Corner buttons', 'back, quit', '.wl-corner', 0), ('Victory title', '', '.wl-title', 0), ('Rank emblem', 'hex rank', '.rank-hex', 0), ('First clear ribbon', '', '.wl-firstclear', 0),
    ('Cards won', 'unlock row', '.rw-unlocks', 0), ('New cards seen', '', '.rw-seen-cards', 0), ('Pack reward', '', '.rw-packs', 0), ('Unlocked list', 'titles, nodes', '.rw-seen', 0), ('Reward pills', 'currencies, items', '.rw-rewards', 0),
    ('Fight stats', 'dealt, taken, best hit', '.wls-compact', 0), ('Next button', 'primary action', '#wlNextBattleBtn', 0), ('Second button', 'replay / back', '#wlPrimaryBtn', 0)]},
  {'key': 'exped', 'code': 'EXP', 'title': 'Expedition: front page', 'go': ["playSubTab='expedition'; switchTab('play')"], 'parts': NAV + PILLS + [
    ('Start panel', '', '.ex-center', 0), ('New expedition', 'primary button', '.ex-center .btn.primary', 0), ("Today's road", 'daily seed', '.ex-center button.btn:not(.primary)', 0), ('Ledger', 'records', '.ex > .panel', 1), ('Ledger chips', '', '.ex-chips', 0), ('How it works', 'fold-out', '.ex-how', 0)]},
  {'key': 'exrun', 'code': 'RUN', 'title': 'Expedition: a run', 'go': ["playSubTab='expedition'; switchTab('play')", 800, "expeditionStartRun((R, now)=> R.newRun('gloss01', 'riverbank', now)); renderExpeditionSubTab(document.getElementById('playSubBody'))"], 'parts': [
    ('Run bar', 'expedition HUD', '.ex-hud', 0), ('Leave X', '', '.ex-x', 0), ('Run Health', 'the Heart', '.ex-hud .ex-pill', 0), ('Shells', 'run money', '.ex-hud .ex-pill', 1), ('Army pill', 'your run deck, relics', 'button.ex-pill', 0), ('Act counter', '', '.ex-act', 0),
    ('Run map', 'ex board', '.ex-board', 0), ('Next stop', 'open choice', '.ex-n.next', 0), ('Later stop', 'dimmed', '.ex-n.dim', 0), ('Boss stop', '', '.ex-n.boss', 0), ('Legend', 'stop kinds', '.ex-legend', 0)]},
]
