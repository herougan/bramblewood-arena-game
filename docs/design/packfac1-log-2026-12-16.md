# PACKFAC1 log (2026-12-16)
Brief: /home/claude/briefs/packfac1.md. Branch packfac1.
- 09:xx started. Read UI29_PE (arena_app.js ~37749), ui19McSkillsHTML (~36724), SHOP_PACKS_DEFAULT (~64664), advancedPackOf (~64750).
- Part A code in (packfac1SkillsHTML, in faction sections of UI29 editor).
- B: collector off shelf (advancedPacksOpen []); world1 pack (pool [1..5,98], packNo 6, 135 Leaves, 5 cards, 2% foil, Materia 9), sold + featured first once Map 41 cleared; sim before/after identical (30-day window ends before Map 41).
- Texts: 7 keys via tools/i18n_2026-12-16_packfac1.json (12 packs). Test tests/packfac1-2026-12-16.js passes (24 checks).
- Faction skills (test output): Otter 34 skills, faction-only boomerang anchor tribute liege, loyal also on 3 outside cards. Hummingbird 32, faction-only fencing hype boomerang tribute liege; esprit on 2 outside, loyal on 3 outside. Shared 19, faction-only anchor tribute. Moving Esprit / Loyal to faction-only would touch those outside cards (listed as "+N cards" pills).
- World 1 pool: Packs 1-5 (64+69+87+96+93) + Hamper 8 = 417 cards. Extras chosen: only the Hamper's 8 (obtain map 41, already built for "a bit more"); Mystery's 10 stay in their oddity pack; faction-pool cards stay progress-only (owner 10-13). 
- Price: cost-weighted average of Packs 1-5 per card = 27.3 Leaves; 5 cards = 135 (the Hamper keeps its 20% deal at 21.8 a card). Odds: Pack 6 (36% commons, 38.4 uncommon, 20.5 rare, 3.2 very rare, 1.3 super rare, 0.6 epic); 2% foil; Materia 9% (ladder +1.5 from Pack 5). econ sim before/after: identical (its 30 days end before Map 41).
- Hamper vs World 1: near twins (stratified 2 of each pack vs one union draw). Left both on sale (the brief: older packs stay buyable); owner call whether to retire the Hamper.
- Coordinator call 12-16: Hamper leaves the shelf once World 1 is on sale (packOnSale); decision PACKFAC1-1 DONE; dark shots viewed.
