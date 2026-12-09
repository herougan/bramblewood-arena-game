# RD1 (2026-12-10): Maps 0-10 redesign

Owner 12-10 00:23: "can you redesign, rebalance, reassign ALL the cards". Branch `rd1` (from `redesign-1210`). Basis: SKDIST3 premieres, RD0 worklist (152 rows on Maps 0-10: 110 keep, untouched). Use = budget cap 1 at Level 1 / 3 / 10 (Level 0 first for a baby); band 60-100%. Power = v3 win % (`tools/card_balance.js --v3`, 400 games) against its rarity band.

## Redesigns (20): before -> after (skills; Level 1; use; power)
- **Elder Willow** (0): Guardian -> vanilla (a Structure holds its lane; Regenerate is dead on a Structure: the engine never heals one); 0/42; 86/81/82 -> 82/77/78; **10.5%** weak
- **Thorn Shrike** (0): Flying, Pounce 4, Bleed L5 -> Flying, Foraging 1 from L3 (its thorn larder); 2/4 -> 3/4; 86/81/89 -> 76/80/87; **23%** weak
- **Jackrabbit Sprinter** (1): Swift -> Evasive (the zigzag); 2/6; 91/91/95 -> 87/88/91; **30.9%** weak
- **Buck Brawler** (2): Stampede -> Swift (Map 2's premiere); 4/15 -> 3/13; 98/92/96 -> 97/91/97; **30.1%** weak
- **Blowfly Maggots** (7): Spawner, On Perish spawn -> Swarm, Nursing 1 from L3 (maggot therapy); 2/10 -> 3/11; 83/95/98 -> 69/75/76; **18.6%** weak
- **Capybara** (8): Thorns, On Ready buff -> Inspiring 1, Thorns 1 from L3; 2/8 -> 1/7; 96/90/98 -> 76/87/94; **37%** ok
- **Bog Behemoth** (8): Guardian, On Ready buff, Taunt -> Guardian, Tide 2 (3 at L7); 5/22 -> 6/24; 92/88/94 -> 97/93/99; **25.1%** weak
- **Fire Salamander** (8): Arrow (Flaming), Regenerate 2 -> Thorns {poison} 1 (2 at L7), Regenerate 2-4: toxic skin, regrown limbs; 2/7; 99/92/95 -> 83/77/85; **59.3%** ok
- **Leopard Slug** (8): Nocturnal, Carrion 2 -> Nocturnal, Foraging 1 from L2 (mushrooms); 2/8 -> 2/9; 100/93/100 -> 89/93/100; **67%** strong
- **Millipede** (8): On Perish spawn, Armor L4 -> Armor 1 (2 at L7), Delivery 1 from L3 (the ants' cart); 3/12; 96/89/94 -> 86/88/89; **40.3%** weak
- **American Bison** (9): Bulldoze L5 dropped; Pounce, Stampede kept; 3/10; 93/86/89 -> 93/86/84; **37.5%** weak
- **Medicinal Leech** (9): Sap -> Parasite (rides and drains its host); 2/7 -> 2/8 (3/7 tested 92%); 91/91/92 -> 73/74/78; **67.5%** ok
- **Briarback Hedgehog** (9): Taunt -> Guardian, Thorns kept; 3/8; 96/89/94 -> 94/88/93; **33.8%** weak
- **Fungal Colossus** (9): On Perish spawn L5 dropped; Bloom, Guardian kept; 3/14; 95/89/90 -> 95/89/78; **19.2%** weak
- **Orb-weaver Spider** (9): Web, On Kill buff -> Constrict 1 (2 at L7), Reach from L2; 3/10 -> 2/10; 91/85/92 -> 89/87/95; **37.5%** weak
- **Puddle Hopper** (9): Intimidate dropped; Tide, Pierce 3 kept; 1/4 -> 2/4 (1/5 tested 15%); 78/73/98 -> 84/85/81; **20.8%** weak
- **Porcupine** (9): Bulldoze L5 dropped; Thorns, Guardian kept; 3/15; 95/89/97 -> 95/89/90; **59.8%** ok
- **Firefly** (9): Smoke Bomb -> Evasive; Nocturnal kept; 3/9 -> 2/9; 97/91/100 -> 92/86/96; **55.3%** ok
- **Banana Slug** (10): Carrion -> Taunt (Map 10's premiere); Slow, Regenerate L2 kept; 2/7; 77/87/99 -> 73/83/93; **27.8%** weak
- **Roosevelt Elk** (10): Bulldoze -> Inspiring 1 from L3 (the bugle); Stampede kept; 4/11; 97/94/95 -> 89/97/98; **25.9%** weak

## Retunes, numbers only (owner cards, skills kept)
- **Water Shrew** (4): Venomous learnt L3 -> L6; 1/5; 73/107/99 -> 73/81/99; **19.8%** weak
- **Black Caiman** (6): 3/11 -> 2/11; 110/102/94 -> 97/91/85; **30.8%** weak
- **Nile Crocodile** (6): Constrict L5 -> L6, Bleed 2 L7 -> L8, Level 10 5/15 strangle 5 -> 4/14 strangle 3; 95/92/111 -> 95/92/98; **34.9%** weak
- **Chafer Grub** (8, baby): Level 0 2/5 -> 1/5, +1 Attack at L1 (Level 1 still 2/5); 112/98/98/95 -> 86/98/98/95; **23%** weak

- **Mid-level cap fixes** (steps moved later, Level 1 / 10 and skills kept; lvl10 check 2): Red-backed Salamander, Anhinga, Cottonmouth Matriarch, Planarian, American Alligator, Mosquito

## Moves and new cards
- **Purple Sea Urchin** -> Map 3 list (basic pack, tier 1); kit kept (Tide is featured on 3 in SKDIST3); 88/97/95; **40.5%** ok
- **Myxozoan** -> Map 7 list (basic pack, tier 2); L7 Attack step -> L9 Health; 97/97/105 -> 86/86/79; **72.1%** strong
- **Skylark** (new, Map 2, common, cost 0, Wait 1, 🐦): Flying, Swift from L2; 2/5 -> L10 2/8; 77/90/91; **41.5%** ok
- **Roe Deer** (new, Map 9, uncommon, cost 1, Wait 1, 🦌): Stealth, Evasive from L2; 2/7 -> L10 3/9; 88/91/93; **11.1%** weak

## Owner flags (RD0-2): your cards with a skill SKDIST3 premieres later, kept
Sturgeon (4) Stampede 9 · Pond Algae (4) Bloom 8 · Water Shrew (4) Pounce 5 · Hawk Arrowkeeper (5) Dogfighter 12a · Black Caiman (6) Constrict 7 · Brown Hare, Mudpuppy (6) Cure 15 · American Alligator (6) Intimidate 19 · Eurasian Bittern (7) Intimidate 19, Enfeeble 23 · Lamprey, Mosquito (7) Sap/Leech 16 · Gaboon Viper (7) Immunity 38 · Burying Beetle (8) Carrion 11, On Perish poison 34 · Fungus Gnat (8) Web 18 · Rootworm (9) On Perish poison 34 · Raven Scout (10) Carnage 17. **Two more the worklist missed** (level-table skills): Grass Snake (4) Pounce from L4 (5), Nile Crocodile (6) Constrict from L6 (7).

## For the coordinator
- Premieres now (`tools/skdist2_premieres.py`): Swift 2, Stealth 9, Taunt 10 (was 8), Poison Barbs 8, Parasite 7 as SKDIST3; the earlier ones left are the owner flags. **Spawn (On Perish) has no road carrier on Maps 0-40 now**: RD2 should give Map 13 one. Bulldoze first shows on 22, Arrow (Flaming) on 29, On Ready buff on 14 (RD2's band).
- **Power (v3, 400 games, re-rated today):** 7 in band, 2 strong (Leopard Slug, Myxozoan, both kits unchanged at Level 1), 19 weak. The old ratings came from earlier runs against another field (Porcupine and Briarback, same Level 1, read 75 -> 60 and 48 -> 34), so re-rate before tuning; the budget band leaves the weak cost-0 cards little room. **Stealth tests weak** at its price (Roe Deer 11%, White-tailed Deer 7%): a Stealth reprice is the fix.
- mapswap1 adds 7 lines from the game's old map table (Taunt on 8, no Poison Barbs on 8, no Taunt on 10, Map 3 Tide, Map 4 Stampede): they go when the SKDIST3 rows land in `MAP_FOCUS_SKILLS`.
- Road fights on Maps 0-10 move (Map 0, 1, 6-10 decks hold redesigned cards): re-measure Maps 0-20.
