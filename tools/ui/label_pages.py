# 2026-12-30 (package DESIGNS5): one small table per page for tools/ui/label.py.
# The 16 screens of tools/uigloss1_parts.py keep their codes and numbers ("FIGHT 12" means what it meant on 12-24); this file adds what each
# part does (DOES, by part name) and the pages that were missing (NEW). A new part goes at the END of a page's list, so numbers never move.
# NEW rows: (name, selector or [selectors], nth, what it does)
import os, sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from uigloss1_parts import SCREENS as OLD

NAV_DOES = {'Nav rail / bottom bar': 'Goes to the main pages', 'Page shortcuts': 'Goes to the pages beside this one', 'Energy pill': 'Fights you can still start', 'Leaves pill': 'Your money',
            'Avatar button': 'Opens your profile, settings and Energy'}
DOES = {
 'home': {'Level badge': 'Your level and XP', 'Exploration box': 'Goes to the road and the next fight', 'Ascend box': 'Opens the Expedition', 'Destination tiles': 'One door per place', 'Live chips': 'What is waiting: raid, egg, claims',
          'More button': 'Opens the rest of the pages', 'Tip ticker': 'One hint at a time'},
 'map': {'Map pill': 'Names the map; tap for the list', 'Map note': 'One line about the map', 'World button': 'Shows all maps', 'Full screen button': 'Hides the browser', 'Map canvas': 'The road; drag to look around',
         'Stop': 'One fight', 'Cleared tick': 'This fight is won', 'Stop name tag': 'The fight\'s name', 'Pawn': 'Where you stand', 'Locked stop': 'Opens after the fight before it', 'Fog': 'Road you have not reached',
         'Map spot': 'A place that is not a fight', 'Fight sheet': 'What the chosen fight is', 'Card backs': 'Enemy cards you have not met', 'Fight button': 'Starts the fight', 'Details button': 'Enemy deck and rewards', 'Dialogue dock': 'The story speaks here'},
 'fight': {'Your Bramble': 'Lose it and you lose', 'Enemy Bramble': 'Bring it to 0 to win', 'Your deck pile': 'Cards left to draw', 'Enemy deck pile': 'Their cards left, and their hand', 'Graveyard': 'Drop a card here for Lumber', 'Leader': 'Your leader, summoned from here',
           'Field cards': 'Weather and ground in play', 'Opponent tag': 'Who you fight', 'Battlefield': 'Where units stand', 'Enemy row': 'Their units', 'Your row': 'Your units', 'Unit': 'A card in play', 'Empty slot': 'You can play here',
           'Enemy Bramble bar': 'Their Health', 'Your Bramble bar': 'Your Health', 'Phase pill': 'Day or night', 'Resource pills': 'What you can spend', 'Coin': 'Who goes first', 'Hand': 'Cards you can play', 'Tool rail / bar': 'Speed, log, settings, quit',
           'Pass button': 'Ends your turn', 'Side chips': 'Health and Lumber of both', 'Field kit': 'Items for this fight'},
 'reward': {'Results card': 'Everything the win gave', 'Corner buttons': 'Close or leave', 'Victory title': 'Won or lost', 'Rank emblem': 'How well you won', 'First clear ribbon': 'First win here', 'Cards won': 'New cards', 'New cards seen': 'Enemy cards now in the Codex',
            'Pack reward': 'A pack to open', 'Unlocked list': 'What this win opened', 'Reward pills': 'Leaves, XP, items', 'Fight stats': 'Damage dealt and taken', 'Next button': 'On to the next fight', 'Second button': 'Fight again or go back'},
 'codex': {'Section tabs': 'Cards, Skills, Brambles, Maps, more', 'Deck shortcut': 'Goes to your deck', 'Rarity ladder': 'Jumps to a rarity', 'Icon bar': 'Search, sort, filter', 'Filters button': 'Opens the filters', 'Result count': 'How many cards match', 'Album': 'All cards as a book',
           'Album page': 'One page of it', 'Card tile': 'Tap for the card up close', 'Sleeve': 'A card\'s place', 'Empty slot': 'Not met yet', 'Page turner': 'Next page'},
 'detail': {'Card popup': 'One card up close', 'Big card': 'Tap to turn it', 'Info chips': 'Rarity, series, animal, level', 'Ability list': 'What it does', 'Keyword link': 'Tap for the word\'s meaning', 'Flavour line': 'A line of story', 'Record block': 'How it has fought for you',
            'Where to get it': 'Which map or pack', 'Close X': 'Closes', 'Close button': 'Closes'},
 'deck': {'Deck tile': 'One deck; tap to edit', 'Deck face': 'Its leader, cards and Bramble', 'Main deck star': 'The deck you fight with', 'Deck menu': 'Rename, share, delete', 'Deck meta': 'Card count and power', 'Leader line': 'Who leads it', 'Empty deck slot': 'Start a new deck',
          'Import code': 'Paste a friend\'s deck', 'Deck slots panel': 'Buy more slots', 'Tavern door': 'Shared decks'},
 'editor': {'Deck switcher': 'Goes to another deck', 'Main deck tag': 'This one fights', 'My decks': 'Back to the list', 'Delete': 'Deletes the deck', 'Hero banner': 'The deck\'s face', 'Bramble slot': 'What you defend', 'Leader slot': 'Your leader', 'Deck name': 'Tap to rename',
            'Stats button': 'Curve and numbers', 'Deck count': 'Cards in, cards needed', 'Save bar': 'Save or discard', 'Search cards': 'Finds a card to add', 'Suggest swap': 'The game proposes a change', 'Card stack': 'One card and its copies', 'Copy count': 'How many copies', 'Remove button': 'Takes one out'},
 'shop': {'Info line': 'How the shop works', 'Sign-in card': 'Keep your cards by signing in', 'Currency row': 'What you can spend', 'Shelf': 'Today\'s packs', 'Pack': 'Tap to see inside', 'Name tape': 'The pack\'s name', 'Price tag': 'What it costs', 'Bread': 'Buys Energy', 'Street backdrop': 'The market'},
 'pack': {'Pack counter': 'Which pack, how many left', 'Booster': 'The sealed pack', 'Tear strip': 'Drag or tap to open', 'Pack art': 'Its picture', 'Pack label': 'Name and card count', 'Hint line': 'What to do'},
 'exped': {'Start panel': 'The day and your level', 'New expedition': 'Starts a run', "Today's road": 'The same run for everyone', 'Ledger': 'Your past runs', 'Ledger chips': 'Best results', 'How it works': 'The rules in short'},
}
UNLOCK = "try{ expView = 'front'; }catch(e){} "
PACKGO = next(s for s in OLD if s['key'] == 'pack')['go'][0]
FLOAT = [('Energy pill', '#energyPill', 0, 'Fights you can still start'), ('Leaves pill', '#nav3Coins', 0, 'Your money'), ('Avatar button', '#nav3Avatar', 0, 'Opens your profile, settings and Energy')]
NAV = [('Nav rail / bottom bar', '#nav3Tabs', 0, 'Goes to the main pages'), ('Page shortcuts', ['nav.pb-shortcuts', '.codex-sub-tabs'], 0, 'Goes to the pages beside this one')]
# an Expedition run brought to one activity, by the run's own steps (nothing is saved beyond this browser)
EX_ACT = UNLOCK + """homeGo('play','expedition'); await new Promise(f=> setTimeout(f, 700)); const click = async s=>{ const e = document.querySelector('#playSubBody ' + s); if(e) e.click(); await new Promise(f=> setTimeout(f, 350)); };
  await click('[data-ex="new"]'); await click('[data-ex="lead"]'); for(let i = 0; i < 3; i++) document.querySelectorAll('#playSubBody [data-ex="spick"]')[i]?.click(); await click('[data-ex="setout"]');
  expeditionUpdate(s=>{ s.run.pending = {k:'act', a:'forge', o: BramblewoodRogue.actOffers(expeditionCtx(), s.run, 'forge')}; return true; }); renderExpeditionSubTab(document.getElementById('playSubBody'));"""
NEW = [
  {'key': 'packopen', 'code': 'OPEN', 'title': 'Pack opening (cards out)', 'go': [PACKGO, 1500, "const s = document.getElementById('poStrip') || document.getElementById('poPack'); s && s.dispatchEvent(new KeyboardEvent('keydown', {key:'Enter', bubbles:true})); s && s.click();", 3500], 'parts': []},
  {'key': 'forge', 'code': 'FORGE', 'title': 'Forge', 'go': ["codexSubTab='forge'; switchTab('codex')"], 'parts': NAV + [
    ('Wallet', '.forge-wallet', 0, 'What you can spend here'), ('Stations', '.forge-modes', 0, 'Temper, Sockets, Craft'), ('Anvil', '.forge-anvil', 0, 'The card you are working on'), ('Card list', '.forge-pool-panel', 0, 'Pick a card'), ('Search row', '.forge-toolbar', 0, 'Finds a card')]},
  {'key': 'nest', 'code': 'NEST', 'title': 'Nest', 'go': ["switchTab('nest')"], 'parts': NAV + [('Nest scene', ['.nest-top', '.nest-scene'], 0, 'Your nests and eggs'), ('Nest', '#nestGrid > *', 0, 'One nest; tap to tend it'), ('Grounds', '.nest-grounds', 0, 'Which place the nest looks out on')]},
  {'key': 'arena', 'code': 'ARENA', 'title': 'Arena', 'go': ["playSubTab='arena'; switchTab('play')"], 'parts': NAV + [('Arena scene', '.ar3-scene', 0, 'The page itself'), ('Status chips', '.ar3-chips', 0, 'Your rank and deck'), ('Fight choices', '.ar3-modes', 0, 'Against a player, a ghost or a friend'), ('One choice', '.ar3-mode', 0, 'Starts that kind of fight'),
    ('Today\'s rules', '.ar3-today', 0, 'The day\'s field'), ('Tent', '.ar3-tent', 0, 'Practice and drafts')]},
  {'key': 'dungeons', 'code': 'DUNG', 'title': 'Dungeons', 'go': ["playSubTab='dungeons'; switchTab('play')"], 'parts': NAV + [('Dungeon panel', '.dungeons-panel', 0, 'All dungeons'), ('Keys', ['.dg-tickets', '.dg-tix'], 0, 'How often you can go in'), ('Dungeon', '.dg-card', 0, 'One dungeon'), ('Dungeon name', '.dg-name', 0, 'Where it is'),
    ('Floor bar', '.dg-floor', 0, 'How deep you got'), ('Enter button', '.dg-acts .btn', 0, 'Goes in')]},
  {'key': 'raid', 'code': 'RAID', 'title': 'Raid', 'go': ["playSubTab='raid'; switchTab('play')"], 'parts': NAV + [('Coming later', '.rh-later', 0, 'Raids still to come')]},
  {'key': 'exact', 'code': 'EXACT', 'title': 'Expedition: an activity (Forge)', 'go': [EX_ACT], 'parts': [('Run bar', ['.ex-hud', '.ex-head'], 0, 'Hearts, cards, round'), ('Activity', '.ex-center', 0, 'What this place offers'), ('Choice', '.ex-list .ex-line', 0, 'Take one'), ('Walk on', '.ex-center > .btn.ghost', 0, 'Leave without taking')]},
  {'key': 'profile', 'code': 'PROFILE', 'title': 'Profile', 'go': ["switchTab('profile')"], 'parts': NAV + [('Profile sheet', '.pf-sheet', 0, 'You, on one card'), ('Backdrop', '.pf-scene', 0, 'Your chosen place'), ('Wallet', '.pf-wallet', 0, 'Everything you own')]},
  {'key': 'ranking', 'code': 'RANK', 'title': 'Ranking', 'go': ["switchTab('ranking')"], 'parts': NAV},
  {'key': 'achievements', 'code': 'ACHV', 'title': 'Achievements', 'go': ["achvFilter='all'; switchTab('achievements')"], 'parts': NAV},
  {'key': 'settings', 'code': 'SET', 'title': 'Settings (open)', 'go': ["switchTab('home')", 900, "document.getElementById('settingsBtn').click()"], 'parts': [('Settings panel', '.settings-panel:not([hidden])', 0, 'All options')]},
  {'key': 'mapcards', 'code': 'MCARDS', 'title': 'Admin: map cards', 'go': ["adminModeEnabled = true; switchTab('admin')", 900, "openMapCardsEditor(mapIdAt(4))"], 'wait': 3500, 'parts': [('Window', '#mapCardsOverlay .modal', 0, 'One map\'s cards')]},
  # today's face of three real cards (skills and a cost, plain, a building) at 240, 120 and 64 px: the baseline of the card designs, no pins
  {'key': 'cardset', 'code': 'CARDSET', 'title': 'Today\'s card face', 'crop': True, 'go': ["""const o = document.createElement('div'); o.id = 'uglSet'; o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#3a2c20;padding:30px;display:flex;flex-wrap:wrap;gap:40px;align-content:flex-start';
    [2.4, 1.2, .64].forEach(z=> ['sea-turtle-elder', 'otter-paddler', 'riverworks-bastion'].forEach(id=>{ const w = document.createElement('div'); w.className = 'ugl-c'; w.style.cssText = 'width:100px;zoom:' + z; w.innerHTML = cardTileHTML(getCardDefs()[id], {inPlay:true}); o.appendChild(w); }));
    document.body.appendChild(o);"""], 'wait': 2500, 'parts': []},
  {'key': 'trek', 'code': 'TREK', 'title': 'Trail Mix Trek', 'go': ["switchTab('trail')"], 'parts': NAV},
]

def pages():
    out = []
    for s in OLD:
        d = DOES.get(s['key'], {})
        out.append(dict(s, parts=[(p[0], p[2], p[3] if len(p) > 3 else 0, d.get(p[0]) or NAV_DOES.get(p[0]) or p[1]) for p in s['parts']]))
    return out + NEW
