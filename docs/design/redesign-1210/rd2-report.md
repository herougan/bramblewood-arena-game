# RD2 (2026-12-10): Maps 11-20 redesign

Owner 12-10 00:23: "can you redesign, rebalance, reassign ALL the cards". Basis: SKDIST3 premieres, `worklist.tsv` rows with New map 11-20. Forms: `tools/rd2/specs_2026_12_10.py` (Level 1 and Level 10 per card); Levels 2-9 by LVLFILL1 (`tools/rd2/apply_2026_12_10.py`). Each line: before -> after, printed stats [Level 1 skills | Level 10 skills], use of N at Levels 1/3/10. Every changed card is in band (BUDGET3 fit: 0 out of band).

## 21 redesigns
- Glow-worm: 3/8 [web 1 | L10 web 2, illuminate] 98/95/97% -> 3/7 [illuminate | L10 illuminate, strangle 2] 92/85/95%
- Stoat: 3/11 [bleed 1, pierce 3 | L10 bleed 2, pierce 4, exploit 2] 97/91/99% -> 3/11 [bleed 1, pierce 3 | L10 bleed 2, pierce 5] 97/95/99%
- Electric Ray: 2/7 [tide, electricity 2, weaken 1 | L10 tide, electricity 3, weaken 2] 92/98/100% -> 2/7 [tide, electricity 2, thorns 1 | L10 tide, electricity 3, thorns 1] 94/88/93%
- Fiddler Crab: 5/16 [tide, crabClaws, intimidate 2 | L10 tide, crabClaws, intimidate 3] 97/93/97% -> 5/16 [tide, crabClaws, armor 1 | L10 tide, crabClaws, armor 2] 92/89/94%
- Leafy Sea Dragon: 4/10 [evasive | L10 evasive, invisible 3] 96/95/98% -> 3/10 [stealth | L10 stealth, evasive] 96/89/98%
- Water Monitor: 3/7 [armor 2, onDeath poison | L10 armor 3, onDeath poison] 97/90/98% -> 3/7 [armor 2 | L10 armor 3, poison 1] 92/97/93%
- Mudskipper: 2/4 [tide, evasive | L10 tide 2, evasive] 85/79/83% -> 2/7 [tide, keenSense | L10 tide 2, keenSense, evasive] 95/88/96%
- Flashlight Fish: 3/7 [tide, illuminate | L10 tide, illuminate, daunt 3] 88/99/89% -> 3/8 [tide, illuminate | L10 tide, illuminate, evasive] 93/86/90%
- Pistol Shrimp: 3/8 [daunt 2 | L10 daunt 2] 81/76/77% -> 3/9 [thorns 1 | L10 thorns 2, pounce 2] 88/82/94%
- Coral: 0/16 [tide, thorns 1, onReady buff | L10 tide 4, thorns 1, onReady buff] 95/89/94% -> 0/14 [tide, thorns 1, regen 1 | L10 tide 3, thorns 2, regen 1] 95/93/98%
- Common Cuttlefish: 3/7 [tide, evasive, weaken 1 | L10 tide 4, evasive, weaken 3] 96/90/88% -> 3/6 [tide, stealth | L10 tide 3, stealth, evasive] 98/95/97%
- Border Collie: 3/14 [guardian | L10 guardian] 93/87/91% -> 3/13 [guardian, onReady buff | L10 guardian, onReady buff] 91/88/90%
- Pride Queen: 2/8 [leader, swift, pack 2 | L10 leader, swift, pack 3] 87/94/94% -> 3/9 [leader, swift, swarm | L10 leader, swift, swarm] 93/91/91%
- Spitting Cobra: 4/13 [snipe 2, expose 1 | L10 snipe 3, expose 1] 89/86/90% -> 4/13 [snipe 2, poison 1 | L10 snipe 3, poison 1] 97/94/91%
- Tall-grass Serval: 3/8 [pounce 2, overwhelm | L10 pounce 3, overwhelm, momentum 1] 96/89/95% -> 3/8 [pounce 2, overwhelm | L10 pounce 3, overwhelm] 96/94/97%
- Glasswing Butterfly: 3/11 [evasive | L10 evasive, ghost] 94/87/91% -> 3/9 [stealth | L10 stealth, evasive] 99/96/98%
- Ironback Gorilla: 5/17 [intimidate 2, onAttacked buff | L10 intimidate 3, onAttacked buff, sturdy] 92/88/97% -> 5/20 [onAttacked buff | L10 onAttacked buff, sturdy] 90/93/89%
- Scorpion: 4/12 [pounce 2, onDeath poison | L10 pounce 3, onDeath poison, weaken 3] 99/92/96% -> 4/12 [poison 1 | L10 poison 2, pounce 3] 94/88/97%
- Golden Jackal: 2/5 [dry, swift, expose 2 | L10 dry, swift, expose 2] 93/92/98% -> 2/5 [dry, swift, carrion 1 | L10 dry, swift, carrion 2] 99/98/94%
- Common Kestrel: 4/12 [flying, pounce 2, expose 1 | L10 flying, pounce 3, expose 1] 98/92/97% -> 4/11 [flying, pounce 2, illuminate | L10 flying, pounce 3, illuminate] 97/94/99%
- Greater Roadrunner: 2/8 [expose 1, onSpawn drawCard | L10 expose 1, onSpawn drawCard] 87/96/93% -> 2/7 [swift, onSpawn drawCard | L10 swift, onSpawn drawCard] 97/97/97%

## Premiere carriers (existing cards)
- Conger Eel: 2/8 [tide, evasive, bleed 2 | L10 tide, evasive, bleed 3] 91/99/92% -> 2/6 [tide, bleed 2, Spawn (Fry) | L10 tide, bleed 2, Spawn (Fry)] 93/87/90%
- Mantis Shrimp: 4/12 [pounce 2, pierce 3, crabClaws | L10 pounce 4, pierce 4, crabClaws] 95/92/96% -> 4/12 [stunOnHit 1, pierce 3 | L10 stunOnHit 1, pierce 5, pounce 2] 92/95/96%
- Arabian Oryx: 2/8 [dry, pierce 3, pounce 2 | L10 dry, pierce 4, pounce 4] 89/94/96% -> 2/10 [dry, pierce 3, desperado | L10 dry, pierce 5, desperado] 88/86/89%
- Also carried by the redesigns above: Keen Sense 12 (Mudskipper), Empower 16 (Border Collie: On Ready, an ally beside it +0/+1). Expose now first on 20 (Dune Jackal Scout, Fennec Fox).

## New cards (3; emoji icons, texts in 12 packs; numericId 9461-9463, a range clear of RD1)
- Grass Tick: new -> 2/8 [sap 1 | L10 sap 2, evasive] 77/83/94%
- Burrowing Owl: new -> 3/9 [flying, ambush 1 | L10 flying, ambush 2, diurnal 1] 91/92/95%
- Sand Cat: new -> 4/10 [trap 2 | L10 trap 3, nocturnal 1] 95/99/98%
- Grass Tick rated strong at 3/8 (73.8% against the common band 35-60%): printed 2/8, now in band. Burrowing Owl 65%, Sand Cat 50% (band 45-68%).

## Lists and the owner card
- Salp joins The Open Blue (mj) with a basic-pack source as its neighbours: 94/106/116% (no list) -> 79/90/99%, stats unchanged.
- Wolf Spider (owner card, RD0-2 flag): your Brood 2 + Swarm (Arachnid) put it at 118% of N; stats only 3/10 -> 2/8 (97/94/96%), skills kept.
- Moon Jelly (owner card): unchanged, in band. Flags: On Perish poison premieres 34; Daunt has no SKDIST3 home (RD0-1).
## Open (for the coordinator / owner)
- Web on 18: no Canopy animal fits (the Glasswing took Stealth, its glass wings). Needs an orb-weaver or the Bolas Spider on 18 (owner call).
- Ink (14) is not built ("planned"): the Cuttlefish took Stealth. Stun On Hit is not counted by `tools/skdist2_premieres.py` (it reads Stun as the Condor's On Emerge form): the Mantis Shrimp carries it on 15.
- Not mine but seen: Leech 7 (Lamprey, Mosquito), Intimidate 6 (Alligator), Spawn 7 (Blowfly Maggots), Empower 8 (Capybara, Bog Behemoth), Web 8 (Fungus Gnat) wait for RD1 / RD0-2. Frigate Rock's four birds (12a) not built, as asked.

Checks: package tests 13/14 (lvl10's 3 checks fail on `redesign-1210` too: other cards); card matrix 0 failures (golden not updated); smoke 4 passed, 3 cached.
