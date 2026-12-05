#!/usr/bin/env python3
# 2026-12-05 (MAPORDER3, owner 12-05 12:06: "move the long grass before savannah, iliypad after pebble beach"): reorder CONQUEST_MAPS blocks and the unlock chain.
import re
p='arena_app.js'; L=open(p,encoding='utf-8').read().split('\n')
def span(mid):
    s=next(i for i,l in enumerate(L) if l.startswith('  { id:"%s"'%mid))
    a=s
    while L[a-1].lstrip().startswith('//'): a-=1
    e=s
    while L[e]!='    ]},': e+=1
    return a,e
def take(mid):
    a,e=span(mid); blk=L[a:e+1]; del L[a:e+1]; return blk
def put_before(mid, blk):
    a,_=span(mid); L[a:a]=blk
ml=take('ml'); mp=take('mp')
put_before('mc', mp); put_before('m5', ml)
t='\n'.join(L)
def chain(mid,old,new):
    global t
    pat='{ id:"%s", unlockAfter:"%s"'%(mid,old); assert t.count(pat)==1,(mid,t.count(pat))
    t=t.replace(pat,'{ id:"%s", unlockAfter:"%s"'%(mid,new))
chain('mb','ml','mq'); chain('mp','mc','mb'); chain('mc','mb','mp'); chain('mw','mp','mc')
chain('m5','mj','ml')
# ml has no unlockAfter (was after mq via order?) -> check below
open(p,'w',encoding='utf-8').write(t)
t=open(p,encoding='utf-8').read()
old='unlockAfter:"mq", name:"The Long Grass"'; assert t.count(old)==1
t=t.replace(old,'unlockAfter:"mj" /* 2026-12-05 (MAPORDER3, owner 12-05 12:06): Map 16, right before Savanna Reaches */, name:"The Long Grass"')
open(p,'w',encoding='utf-8').write(t)
