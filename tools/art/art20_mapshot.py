#!/usr/bin/env python3
"""ART20: shoot Map 11 (Arena, Forge, Map Codex) and Map 5 (Nest, Cart) at 390 px, features unlocked. usage: art20_mapshot.py <index.html> <out.png>"""
import sys, asyncio
from playwright.async_api import async_playwright
EXE='/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'
INIT="localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1');"
async def main(src,out):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':390,'height':844})
        pg=await ctx.new_page(); await pg.add_init_script(INIT); await pg.goto('file://'+src); await pg.wait_for_function("typeof switchTab==='function'"); await pg.wait_for_timeout(1200)
        await pg.evaluate("(()=>{window.showToast=()=>{};window.playDialogue=async()=>({});window.maybeRarityLesson=()=>{};FEATURE_SPOTS.forEach(sp=>unlockFeature(sp.key));Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++)unlockCardForPlayer(id,'t')});adminModeEnabled=true;})()")
        await pg.evaluate("(async()=>{const pr=loadConquestProgress();mainConquestMaps().slice(0,14).forEach(m=>m.nodes.forEach(n=>pr.completed.push(conquestNodeId(m.id,n.key))));saveConquestProgress(pr);conquestSelectedMap=mapIdAt(11);switchTab('play');})()")
        await pg.wait_for_timeout(2500)
        await pg.screenshot(path=out); await b.close()
asyncio.run(main(sys.argv[1],sys.argv[2]))
