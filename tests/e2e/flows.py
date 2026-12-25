#!/usr/bin/env python3
"""User-flow audit (2026-10-03): can the player always leave a fight, and reach the cards they bought?
  - Quit from every match mode (and mid-round, and on a phone), always ending somewhere with a way Home
  - Conquest full-screen never outlives the map
  - Raid trench can be left
  - Pack cards show up in the Nest, the deck builder pool (unlocked) and the Forge
  - Packs open at once: credited before the animation, never twice, no unopened stash (2026-10-14)
  - Escape closes Settings / Quests
"""
import asyncio, sys
from playwright.async_api import async_playwright
import os
HERE = os.path.dirname(os.path.abspath(__file__))
URL = 'file://' + os.path.join(HERE, '..', '..', 'index.html')
EXE = os.environ.get('BW_CHROMIUM', '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell')
INIT=("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); localStorage.setItem('bramblewood_map_revealed_v1','[\"*\"]'); localStorage.setItem('bramblewood_dialogue_flags_v1', JSON.stringify({'lesson:lumber':true}));"
      "sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek']));")
issues=[]
def bad(m): issues.append(m); print('  ISSUE', m)
async def safe_click(el):
    # the versus opener can finish and leave the page between finding it and clicking it (2026-10-13)
    try: await el.click(timeout=3000)
    except Exception: pass
async def fresh(b, w=1366, h=860):
    pg=await b.new_page(viewport={'width':w,'height':h}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
    await pg.add_init_script(INIT); await pg.goto(URL); await pg.wait_for_timeout(1300)
    # 2026-10-12: every card starts unobtainable (the user is building the list); the flows make them obtainable again.
    await pg.evaluate("Object.keys(CARD_DEFS_BASELINE).forEach(id=>{ delete CARD_DEFS_BASELINE[id].unattainable; if(liveCards[id]) delete liveCards[id].unattainable; }); try{ invalidateCardDefs(); }catch(e){} 1")
    # Energy refills 1 every 5 minutes now (2026-10-10), so each fresh page tops it up instead of relying on regen.
    await pg.evaluate("FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); /* 2026-10-23 (PG): owned copies */ myCurrencies.energy=60; saveCurrencies&&saveCurrencies(); saveEnergyState({current:(typeof energyMax==='function' ? energyMax() : 20), lastRegenAt:Date.now()}); refreshEnergyHud(); 1")
    await pg.evaluate("try{ skipTriggerLesson(); }catch(e){} try{ localStorage.setItem('bramblewood_res3_level_track_v1', JSON.stringify({granted: 999})); }catch(e){} 1")  # 2026-10-24 (package TT): the Triggers lesson pauses a fight until Next/Skip; these flows play as a player who has seen it
    return pg, errs
async def nav_ok(pg, label):
    if await pg.evaluate("currentTab")=='home': 
        if await pg.evaluate("!!matchState"): bad(f'{label}: matchState still set after leaving')
        return
    # some way home is visible (header on most tabs, the sub-tab row's Home on Play)
    vis = await pg.evaluate("(()=>{ const ok = el=> el && el.offsetParent!==null; return ok(document.getElementById('brandHomeBtn')); })()")  # 2026-11-27 (TESTFIX13): the one top bar's 🏠 is the only Home; the Play page's #brandHomeBtnPlay copy is gone (UISWEEP3)
    if not vis: bad(f'{label}: no visible Home button after leaving')
    await pg.evaluate("switchTab('home'); 1"); await pg.wait_for_timeout(200)
    if await pg.evaluate("currentTab")!='home': bad(f'{label}: cannot get back Home')
    if await pg.evaluate("!!matchState"): bad(f'{label}: matchState still set after leaving')
async def quit_via_button(pg, label):
    # the versus opener (2026-10-05) covers the screen for ~2 s at the start of a skirmish; a real
    # click there skips it, so wait for it to finish before aiming at the Quit button
    for _ in range(40):
        if not await pg.query_selector('.vs-opener'): break
        await pg.wait_for_timeout(100)
    btn = await pg.query_selector('#quitMatchBtn')
    if not btn: bad(f'{label}: no Quit button'); return
    bb = await btn.bounding_box(); await pg.mouse.click(bb['x']+bb['width']/2, bb['y']+bb['height']/2); await pg.wait_for_timeout(600)
    # quitting might show an in-page confirm
    c = await pg.query_selector('.confirm-yes, #confirmYes, [data-confirm="yes"]')
    if c: await c.click(); await pg.wait_for_timeout(400)
    if await pg.evaluate("!!matchState"): bad(f'{label}: still in match after Quit')
    await nav_ok(pg, label)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    # 1. quit from each mode
    for label, js in [('quick battle', "startMatch('ai')"), ('pass&play', "startMatch('pc')"), ('gauntlet', "startMatch('gauntlet')"),
                      ('dungeon', "startDungeonFight()"), ('conquest', "(()=>{const m=CONQUEST_MAPS[0]; const n=m.nodes.find(n=>n.kind==='skirmish'); conquestSelectedMap=m.id; playSubTab='conquest'; switchTab('play'); startConquestMatch(m.id,n.key);})()"),
                      ('offline raid', "startOfflineRaidMatch()"), ('tutorial (after the guided steps)', "GUIDED_STEPS.forEach(st=> markCoachSeen(st.id)); beginTutorialStage(1)")]:
        pg, errs = await fresh(b)
        try:
            await pg.evaluate(f"(()=>{{ playSubTab='arena'; switchTab('play'); {js}; return 1; }})()"); await pg.wait_for_timeout(900)
            vs = await pg.query_selector('.vs-screen')
            if vs: await safe_click(vs); await pg.wait_for_timeout(600)
            if not await pg.evaluate("!!matchState"):
                # maybe a picker opened first (tutorial deck picker etc.)
                bad(f'{label}: match did not start (no matchState)')
            else:
                # mid-resolution quit too
                await quit_via_button(pg, label)
        except Exception as e: bad(f'{label}: {e}')
        if errs: bad(f'{label}: page errors {errs[:2]}')
        await pg.close()
    # 1-tut. the tutorial's first guided steps lock everything but the step; the tutorial gates the game
    pg, errs = await fresh(b)
    await pg.evaluate("localStorage.removeItem('bramblewood_arena_tutorial_done'); localStorage.removeItem('bramblewood_tutorial2_done_v1'); /* 2026-10-23 (TU2): the T-2 flag would heal the T-1 one */ GUIDED_STEPS.forEach(st=> coachSeen.delete(st.id)); beginTutorialStage(1); 1"); await pg.wait_for_timeout(1500)
    q = await pg.query_selector('#quitMatchBtn')
    if q:
        bb = await q.bounding_box(); await pg.mouse.click(bb['x']+bb['width']/2, bb['y']+bb['height']/2); await pg.wait_for_timeout(500)
        if not await pg.evaluate("!!matchState && matchState.mode==='tutorial'"): bad('tutorial: Quit worked during a guided step (should be locked)')
    # click Next through the blocking steps, then the play step locks Quit but allows playing a card
    for _ in range(6):
        nx = await pg.query_selector('.coach-tip .coach-ok')
        if not nx: break
        await nx.click(); await pg.wait_for_timeout(450)
    if await pg.evaluate("!!(coachOpen && coachOpen.tip.id==='g-play')"):
        bb = await q.bounding_box(); await pg.mouse.click(bb['x']+bb['width']/2, bb['y']+bb['height']/2); await pg.wait_for_timeout(400)
        if not await pg.evaluate("!!matchState"): bad('tutorial: Quit worked during the "play a card" step')
        hc = await pg.query_selector('#handStrip .card-tile.playable')
        if hc:
            await hc.click(); await pg.wait_for_timeout(200)
            row = await pg.query_selector('#rowMine'); rb = await row.bounding_box()
            await pg.mouse.click(rb['x']+rb['width']*0.3, rb['y']+rb['height']/2); await pg.wait_for_timeout(600)
            if await pg.evaluate("!['left','center','right'].some(sd=> matchState.players[1].row[sd].length)"): bad('tutorial: could not play a card during the "play a card" step')
    else: bad('tutorial: never reached the "play a card" step')
    await pg.evaluate("endMatch(); 1"); await pg.wait_for_timeout(200)
    await pg.evaluate("switchTab('codex'); 1"); await pg.wait_for_timeout(200)
    if await pg.evaluate("currentTab")!='home': bad('tutorial gate: Codex opened before the tutorial was finished')
    if await pg.evaluate("!!document.querySelector('#view-home .home-grid')"): bad('tutorial gate: Home shows the menu before the tutorial is finished')
    if errs: bad(f'tutorial lock: page errors {errs[:2]}')
    await pg.close()
    # 1a. phone: Quit reachable in a quick battle
    pg, errs = await fresh(b, 390, 844)
    await pg.evaluate("playSubTab='arena'; switchTab('play'); startMatch('ai'); 1"); await pg.wait_for_timeout(900)
    vs = await pg.query_selector('.vs-screen')
    if vs: await safe_click(vs); await pg.wait_for_timeout(600)
    q = await pg.query_selector('#quitMatchBtn')
    if not q or not await pg.evaluate("(()=>{ const r=document.getElementById('quitMatchBtn').getBoundingClientRect(); return r.width>0 && r.right<=innerWidth+1 && r.bottom>0; })()"): bad('phone: Quit button not on screen in a match')
    else: await quit_via_button(pg, 'phone quick battle')
    await pg.close()
    # 1b. quit while a round is resolving
    pg, errs = await fresh(b)
    await pg.evaluate("playSubTab='arena'; switchTab('play'); startMatch('ai'); 1"); await pg.wait_for_timeout(900)
    vs = await pg.query_selector('.vs-screen')
    if vs: await safe_click(vs); await pg.wait_for_timeout(600)
    await pg.evaluate("(async()=>{ const m=matchState; const me=m.players[1]; const h=me.hand.find(x=> m.engine.canPlay(me,x.defId,x.uid)); if(h) playCardByUid(h.uid,'left'); else skipTurn(); })()")
    await pg.wait_for_timeout(300)
    await quit_via_button(pg, 'quit mid-resolve'); await pg.wait_for_timeout(2500)
    if errs: bad(f'quit mid-resolve: page errors {errs[:2]}')
    await pg.close()
    # 1c. conquest immersive -> start a fight -> header?
    pg, errs = await fresh(b)
    await pg.evaluate("playSubTab='conquest'; switchTab('play'); 1"); await pg.wait_for_timeout(500)
    await pg.click('#conquestFsBtn'); await pg.wait_for_timeout(300)
    await pg.evaluate("(()=>{const m=CONQUEST_MAPS[0]; const n=m.nodes.find(n=>n.kind==='skirmish'); startConquestMatch(m.id,n.key);})()"); await pg.wait_for_timeout(1200)
    if await pg.evaluate("document.body.classList.contains('conquest-immersive')"): bad('immersive class still on during a match')
    await quit_via_button(pg, 'conquest after immersive')
    await pg.close()
    # 1d. immersive then switch tab
    pg, errs = await fresh(b)
    await pg.evaluate("playSubTab='conquest'; switchTab('play'); 1"); await pg.wait_for_timeout(500)
    await pg.click('#conquestFsBtn'); await pg.wait_for_timeout(300)
    await pg.evaluate("switchTab('codex'); 1"); await pg.wait_for_timeout(300)
    if await pg.evaluate("document.body.classList.contains('conquest-immersive')"): bad('immersive class stays on after leaving Conquest (header hidden)')
    await pg.close()
    # 1e. raid trench leave
    pg, errs = await fresh(b)
    # the trench minigame is benched since 2026-10-12 (raids are a full three-row match); Admin can still open it
    # 2026-10-21 (package TT2): the Raid tab opens on the raids hub since package RO (2026-10-19), so the flow picks the raid first (raidView 'raid')
    await pg.evaluate("adminModeEnabled=true; localStorage.setItem('bramblewood_classic_trench','1'); raidView='raid'; playSubTab='raid'; switchTab('play'); 1"); await pg.wait_for_timeout(600)
    await pg.click('[data-raid-part="left"]'); await pg.wait_for_timeout(300)
    await pg.click('[data-row="0"]'); await pg.wait_for_timeout(500)
    leave = await pg.query_selector('#trClose')
    if not leave: bad('trench: no Leave button found')
    else:
        await leave.click(); await pg.wait_for_timeout(800)
        done = await pg.query_selector('#trDone')
        if done: await done.click(); await pg.wait_for_timeout(300)
        if await pg.evaluate("!!document.querySelector('.tr-match, .trench-match, #trenchOverlay:not([hidden])')"): bad('trench: still showing after leaving')
        await nav_ok(pg, 'trench')
    await pg.close()
    # 2. bought cards reachable
    pg, errs = await fresh(b)
    await pg.evaluate("isSignedIn = ()=>true; myCurrencies.gold=1000; switchTab('shop'); 1"); await pg.wait_for_timeout(400)
    await pg.click('[data-buypack="bronze"]:not([data-qty])'); await pg.wait_for_timeout(400); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
    got = await pg.evaluate("[...document.querySelectorAll('.po-card .card-tile')].map(e=>e.dataset.defid)")
    await pg.click('#poNest'); await pg.wait_for_timeout(500)
    # 2026-10-23 (TU2): the Nest lists only Level 0 recruits; with none in the packs the button opens the Camp instead
    tab = await pg.evaluate("currentTab")
    if tab=='nest':
        nest = await pg.evaluate("[...document.querySelectorAll('#nestGrid [data-nestcard]')].map(e=>e.dataset.nestcard)")
        if not any(d in nest for d in got): bad('pack: the Nest opened but shows none of the new recruits')
    elif tab!='deck': bad(f'pack: the button opened {tab}, not the Nest or the Camp')
    await pg.evaluate("switchTab('deck'); 1"); await pg.wait_for_timeout(400)
    # open the deck editor
    ed = await pg.query_selector('[data-editdeck]')
    if ed: await ed.click(); await pg.wait_for_timeout(500)
    pool = await pg.evaluate("[...document.querySelectorAll('#myDeckPool [data-defid]')].map(e=>e.dataset.defid)")
    if not pool: bad('deck builder: pool not found / empty')
    for d in got:
        if pool and d not in pool: bad(f'deck builder: bought card {d} not in pool')
    lockedInPool = await pg.evaluate("(ids)=> ids.filter(id=> { const el=document.querySelector('#myDeckPool [data-defid=\"'+id+'\"]'); return el && (el.classList.contains('locked') || el.closest('.locked')); })", got)
    if lockedInPool: bad(f'deck builder: bought cards still shown locked {lockedInPool}')
    await pg.evaluate("codexSubTab='forge'; switchTab('codex'); 1"); await pg.wait_for_timeout(400)
    forge = await pg.evaluate("[...document.querySelectorAll('#forgePool [data-defid]')].map(e=>e.dataset.defid)")
    for d in got:
        if d not in forge: bad(f'forge: bought card {d} not in Forge pool')
    if errs: bad(f'pack flow page errors {errs[:2]}')
    await pg.close()
    # 2a. packs open at once (2026-10-14, user: "unopened packs should immediately open ... If the person exits during the pack
    # opening, they are just credited to their account"): a granted pack's cards are credited before the animation, closing the
    # animation never grants them again (no double credit), there is no stash, and an old save's stash is opened on load.
    pg, errs = await fresh(b)
    await pg.evaluate("localStorage.setItem('bramblewood_free_packs_v1', JSON.stringify({bronze:1})); localStorage.setItem('bramblewood_faction_packs_v1', JSON.stringify({otter:1})); location.reload(); 1")
    await pg.wait_for_timeout(1500)
    # 2026-11-02 (QA1): on a loaded CPU the 14 MB page can take longer than 1.5 s to come back from the reload (ReferenceError CARD_DEFS_BASELINE); wait for it
    await pg.wait_for_function("typeof CARD_DEFS_BASELINE !== 'undefined' && typeof invalidateCardDefs === 'function'", timeout=60000)
    await pg.evaluate("Object.keys(CARD_DEFS_BASELINE).forEach(id=>{ delete CARD_DEFS_BASELINE[id].unattainable; if(liveCards[id]) delete liveCards[id].unattainable; }); try{ invalidateCardDefs(); }catch(e){} 1")
    for _ in range(60):
        if await pg.evaluate("(JSON.parse(localStorage.getItem('bramblewood_free_packs_v1')||'{}').bronze|0) === 0"): break
        await pg.wait_for_timeout(500)
    stash = await pg.evaluate("[JSON.parse(localStorage.getItem('bramblewood_free_packs_v1')||'{}').bronze|0, JSON.parse(localStorage.getItem('bramblewood_faction_packs_v1')||'{}').otter|0]")
    if stash != [0, 0]: bad(f'packs: an old save\'s waiting packs were not opened on load {stash}')
    tot = "Object.values(myCardCopies).reduce((t,a)=> t + a.length, 0) + (loadPitchHeld()||[]).length"
    before = await pg.evaluate(tot)
    n = await pg.evaluate("grantFreePack('bronze', 1).length + grantFactionPack('otter', 1).length")
    mid = await pg.evaluate(tot)
    if n != 2 or mid <= before: bad(f'packs: a granted pack was not credited at once ({before} -> {mid}, {n} opened)')
    for _ in range(12):
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(350)
        if await pg.evaluate("(()=>{ const o=document.getElementById('packOpenOverlay'); return !(o && !o.hidden) && !packRevealQueue.length; })()"): break
    after = await pg.evaluate(tot)
    if after != mid: bad(f'packs: closing the opening changed the collection ({mid} -> {after}): double credit')
    left = await pg.evaluate("[Object.values(loadFreePacks()).reduce((t,k)=> t + (k|0), 0), Object.values(loadFactionPacks()).reduce((t,k)=> t + k, 0)]")
    if left != [0, 0]: bad(f'packs: something went to the unopened stash {left}')
    await pg.evaluate("switchTab('inventory'); 1"); await pg.wait_for_timeout(400)
    if await pg.evaluate("/Unopened packs/.test(document.getElementById('view-inventory').textContent)"): bad('packs: the Inventory still has an Unopened packs shelf')
    if errs: bad(f'packs open at once: page errors {errs[:2]}')
    await pg.close()
    # 2b. win screen buttons: Back to board, Play again, Next battle, Quit
    for btn_id in ['wlBackBtn', 'wlPrimaryBtn', 'wlNextBattleBtn', 'wlQuitBtn']:
        pg, errs = await fresh(b)
        await pg.evaluate("(()=>{const m=CONQUEST_MAPS[0]; const n=m.nodes.find(n=>n.kind==='skirmish'); conquestSelectedMap=m.id; playSubTab='conquest'; switchTab('play'); startConquestMatch(m.id,n.key); matchState.players[2].hq.hp=0; return 1; /* 0 (2026-10-10): the smarter CPU can wall a 1 HP castle for a while */})()")
        await pg.wait_for_timeout(800)
        for _ in range(60):
            if await pg.evaluate("!!document.getElementById('wlQuitBtn')"): break
            await pg.evaluate("(async()=>{ const m=matchState; if(!m||m.over||m.resolving) return; const me=m.players[1]; const h=me.hand.find(x=> m.engine.canPlay(me,x.defId,x.uid)); if(h) await playCardByUid(h.uid,'left'); else await skipTurn(); })()")
            await pg.wait_for_timeout(400)
        await pg.wait_for_timeout(1500)
        el = await pg.query_selector('#'+btn_id)
        if not el: bad(f'win screen: no #{btn_id}')
        else:
            await el.click(); await pg.wait_for_timeout(900)
            vs = await pg.query_selector('.vs-screen')
            if vs: await safe_click(vs); await pg.wait_for_timeout(500)
            state = await pg.evaluate("[!!matchState, matchState && matchState.over, !!document.querySelector('.winloss-overlay'), currentTab]")
            if btn_id=='wlBackBtn' and state[2]: bad('win screen: Back to board did not close the modal')
            if btn_id in ('wlPrimaryBtn','wlNextBattleBtn') and not (state[0] and not state[1]): bad(f'win screen: {btn_id} did not start a new fight {state}')
            if btn_id=='wlQuitBtn' and state[0]: bad('win screen: Quit left a match open')
            if btn_id=='wlBackBtn':
                # after looking at the board you still need a way out
                await quit_via_button(pg, 'after Back to board')
        if errs: bad(f'win screen {btn_id}: page errors {errs[:2]}')
        await pg.close()
    # 2c. in-match settings open/close; pack overlay closes with Escape
    pg, errs = await fresh(b)
    await pg.evaluate("playSubTab='arena'; switchTab('play'); startMatch('ai'); 1"); await pg.wait_for_timeout(900)
    vs = await pg.query_selector('.vs-screen')
    if vs: await safe_click(vs); await pg.wait_for_timeout(500)
    sb = await pg.query_selector('#settingsBtnHud')
    if not sb: bad('match: no settings button')
    else:
        await sb.click(); await pg.wait_for_timeout(200)
        if not await pg.evaluate("(()=>{ const p=document.getElementById('settingsPanelHud'); return !!p && !p.hidden; })()"): bad('match: settings did not open')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        if await pg.evaluate("(()=>{ const p=document.getElementById('settingsPanelHud'); return !!p && !p.hidden; })()"): bad('match: settings does not close on Escape')
    await pg.evaluate("endMatch(); isSignedIn=()=>true; myCurrencies.gold=1000; switchTab('shop'); 1"); await pg.wait_for_timeout(300)
    await pg.click('[data-buypack="bronze"]:not([data-qty])'); await pg.wait_for_timeout(400)
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
    if await pg.evaluate("(()=>{ const o=document.getElementById('packOpenOverlay'); return !!o && !o.hidden; })()"): bad('pack opening cannot be closed with Escape')
    if errs: bad(f'settings/pack: page errors {errs[:2]}')
    await pg.close()
    # 3. Escape closes modals
    pg, errs = await fresh(b)
    await pg.click('#settingsBtn'); await pg.wait_for_timeout(200); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
    if await pg.evaluate("(()=>{ const p=document.getElementById('settingsPanel'); return p && !p.hidden; })()"): bad('Settings panel does not close on Escape')
    await pg.evaluate("switchTab('home');1"); await pg.wait_for_timeout(200)
    qb = await pg.query_selector('#homeQuestsBtn')
    if qb:
        await qb.click(); await pg.wait_for_timeout(300); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        if await pg.evaluate("!!document.querySelector('.modal-overlay:not([hidden]) .quests-modal, #questsModal:not([hidden])')"): bad('Quests modal does not close on Escape')
    await pg.close()
    # 4. Dungeon (2026-10-11): a fallen castle brings the next one, the enemy field refills, the chip counts castles
    for bm in ('open', 'gravity'):
        pg, errs = await fresh(b)
        # 2026-10-13: first-time coach tips (Wait, Lumber) can open mid-run and wait for a click; this check is about the dungeon.
        await pg.evaluate("COACH_MODES.clear(); 1")
        await pg.evaluate("(()=>{const m=CONQUEST_MAPS[0]; const n=m.nodes.find(n=>n.kind==='skirmish'); n.kind='dungeon'; n.battleMode='%s'; n.dungeon={rounds:3, roundLimit:3}; conquestSelectedMap=m.id; playSubTab='conquest'; switchTab('play'); startConquestMatch(m.id,n.key,{skipEnergyCost:true,noOpener:true}); matchState.players[1].hq.hp = matchState.players[1].hq.maxHp = 999; return 1;})()" % bm)
        await pg.wait_for_timeout(500)
        seen = set(); spawned = 0
        for i in range(40):
            st = await pg.evaluate("matchState ? [matchState.over, matchState.dungeon.wave, ['left','center','right'].reduce((t,s)=> t + matchState.players[2].row[s].length, 0), !!document.getElementById('dungeonChip')] : null")
            if not st or st[0]: break
            if st[1] not in seen and st[1] > 0: spawned = max(spawned, st[2])
            seen.add(st[1])
            if i % 4 == 2 and st[1] < 2: await pg.evaluate("matchState.players[2].hq.hp = 0; 1")
            await pg.evaluate("(async()=>{ const m=matchState; if(!m||m.over||m.resolving) return; const me=m.players[1]; const h=me.hand.find(x=> m.engine.canPlay(me,x.defId,x.uid)); if(h) await playCardByUid(h.uid,'left'); else await skipTurn(); })()")
            await pg.wait_for_timeout(420)
        if not {0, 1, 2} <= seen: bad(f'dungeon ({bm}): castles seen {sorted(seen)}, expected 0, 1 and 2')
        if spawned < 1: bad(f'dungeon ({bm}): no enemy units after a new castle rose')
        if errs: bad(f'dungeon ({bm}): page errors {errs[:2]}')
        await pg.close()
    await b.close()
  print('flows:', len(issues), 'issue(s)')
  sys.exit(1 if issues else 0)
asyncio.run(main())
