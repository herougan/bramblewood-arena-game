# 2026-12-30 (OPT10X): what the page costs at start: script characters and how much of them runs in 9 s (Chrome precise coverage), requests and bytes by type.
# Run under the ui lock: bash tools/pipeline/locked.sh --class ui python3 tools/perf/start_cost.py
import asyncio,sys,json
sys.path.insert(0,__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..'))
import shot
from playwright.async_api import async_playwright
async def main():
    h=shot.serve(); out={}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=shot.CHROME,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for name,first in (('first visit',True),('home',False)):
            cx=await b.new_context(viewport={'width':390,'height':844}); pg=await cx.new_page(); cdp=await cx.new_cdp_session(pg)
            await cdp.send('Profiler.enable'); await cdp.send('Profiler.startPreciseCoverage',{'callCount':False,'detailed':True}); await cdp.send('Network.enable')
            got={}; 
            cdp.on('Network.responseReceived',lambda e:got.setdefault(e['requestId'],[e['response']['url'],0,e['type']]))
            cdp.on('Network.loadingFinished',lambda e:got[e['requestId']].__setitem__(1,e['encodedDataLength']) if e['requestId'] in got else None)
            if not first: await pg.add_init_script(shot.SKIP_INTRO)
            await pg.goto(f'http://127.0.0.1:{h.server_address[1]}/index.html'); await pg.wait_for_timeout(9000)
            r=await cdp.send('Profiler.takePreciseCoverage'); tot=used=0; rows=[]
            for s in r['result']:
                if '/assets/js/' not in s['url'] and 'index.html' not in s['url']: continue
                L=max((f['ranges'][0]['endOffset'] for f in s['functions']),default=0)
                if L<20000: continue
                un=bytearray(L)
                for f in s['functions']:
                    for q in f['ranges']:
                        if q['count']==0:
                            for i in range(q['startOffset'],min(q['endOffset'],L)): un[i]=1
                        else:
                            for i in range(q['startOffset'],min(q['endOffset'],L)): un[i]=0 if q is not f['ranges'][0] or f['functionName']=='' and q['startOffset']==0 else un[i]
                n=sum(un); rows.append((s['url'].split('/')[-1][:30],L,L-n)); tot+=L; used+=L-n
            by={}
            for u,n,t in got.values(): by.setdefault(t,[0,0]); by[t][0]+=1; by[t][1]+=n
            print('==',name,'| script chars %.2f MB, run in the first 9 s %.2f MB (%.0f%%)'%(tot/1e6,used/1e6,100*used/max(1,tot))); print(rows)
            print('   requests',sum(v[0] for v in by.values()),{k:(v[0],round(v[1]/1e6,2)) for k,v in by.items()})
            print('   ',await pg.evaluate("(()=>{const n=performance.getEntriesByType('navigation')[0];return JSON.stringify({dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),nodes:document.querySelectorAll('*').length,heapMB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0})})()"))
            await cx.close()
        await b.close()
    h.shutdown()
asyncio.run(main())
