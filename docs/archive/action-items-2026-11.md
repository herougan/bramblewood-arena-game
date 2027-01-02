# Action items, November 2026 (archive)

The owner's messages and finished items of November 2026, word for word, moved out of `docs/action-items.md` on 2027-01-02 (the hub page was at its size limit).

## 11-30 23:57 Owner: art, Codex book, boards, Huge, text fx, field design, skills, nav, mobile
Verbatim: "1. Generate backgrounds for each map 0-40 if you haven't done so. (The doodads on the map still can exist there) 2. The 'areas' that appear on the map like arena, nest, submaps, codex etc, appear as more than just emojis, but actual small little gif/png-dads. Except maybe codex - it's a book we pick up. And we pick up different collections, first the bestiary, then the magus spellbook (magic), hunter's guide (skills), each map function like forge gives its own guide, accessible in the codex (in the how-to section, all bundled toegther, each giving one chapter. The first how-to is how to survive on the road - keeps getting longer. Learn about items etc. 3. In the battlefield itself, generate a 1-3 unique battlefield pngs as we described. Then around the battlefield board, choose from a few choices or wooden, metal, acid etc etc (at east 20 choices+). So for Shore, we can have a sandy battlefield board, a sand by the beach battlefield board etc. (Quite zoomed in from the above, as if the creatures were to scale to the battlefield board art) 4. New skill (Huge) - takes up 2 slots. Is considered a -1 (gives you +1 more budget). 5. Can we make text dance, jiggle, or ficker, transition around a gradient? 6. Can we warp music then funky spores are thrown around the map - may be relevant in the boss map of our rotten hollow. 7. Design the map effects well per map. I imagine something like 3-4 varying field effects, not all used at the same time, but 1 or 2 of different pairs. Then the boss picks like 2-3 of them, and makes one or two of them reallly tuned up. 8. Once you're done, chosen ALL the creatures for 0-40, then chose ALL their skills so they are varied. E.g. for simple skills, we can have 1-3 cards. But the rest must be combo. For cards like parasite - the first one is enough, the rest must have funny effects beside just parasite. You must use your judgement on what is a simple and what is not a simple skill. Zeitgeiber and statebased skills are simple-simple - they almost don't count (like flying, tide etc). So there can be many overlap. It's the other skills the creature is holding that counts. 9. I told you to improve the navigation menus and subnav menus already. They're not excellent at the moment. 10. Improve the mobile and iPad experience of the game for me. 11. Update the cross-platform versions once ready, and release"

## 11-30 21:52 Owner: skills across Maps 0-40
Verbatim: "continue. Map0-20's skills now can be simpler. Base on our previous skill set - i think you can divvy those and a few more between 0-40. Note that we will introduce fossils and Evomax at 30+ (I think!)"
Owner 22:11 (verbatim): "We can play with a lot more skill combos with 0-40 maps to play with. 0-20 starts gentle. 21-40 mostly the same skills from 0-20 (i know we said the skil ldistribution from the past) but in uniqu form e.g. triggeres"

## 11-30 02:14 Owner: combos, counters, Changelings
Verbatim: "Strong diurnal + something that benefits from great attack such as twin strike. So in the night, nothing much. In the day, super strong. Need to plan ahead. / Draw on kill - ok more options / Gain stats just by being alive - per turn. / Inspire all allies - all allies get N inspiration tokens (before combat) / Maybe something about moving a pounce unit and it repeats its pounce. / Setting status tiles per status/element e.g. burn tile or poison tile skills. Or even tornado and tsunami to move units around. Defo not 0-20. / Dynamite + ally casting fragile on enemies. / Remove Changelings from 0-20 btw. / Hmm how do i combo off things that put counters like expose-rs / Healers - ez: Herbalist. Anything else? / Fortifiers - give armour to teammates (idk how) / trying to think, 1) what is the counter to each main skill, 2) which skill combi makes the two become more powerful than its mere sum!"
- [x] CHANGE1: remove Changelings from Maps 0-20 (direct owner order; done 2026-11-30: all three unattainable, 28 ref decks re-pointed; the full road measure is still to run).

## 11-30 02:07 Owner: notes (items, attack again, biomes)
Verbatim: "Armor boars are in future cities / Leech that heals on any bleed / Pulveriser / Attack again skills - too powerful if theres a card like that unless theres severe downsides like - gain Reckless until start of next turn - do double, get dealt double / Berries - start of learning about items. What about more unique items? How to give, how to steal? / No more equipment idea / Have we really explored the ice well enough, what about an icy cavern. / Maybe instead of icy and volcanic so fast - theyre just frigid and hot. / L3 - desert, red woods, ocean L2 - river, L1 - prarie, plains / We're already moving things around so much. / I htink what ive learnt is - its ok that map0-20 is strategically basic. It will be expanded upon in future expansions. / Map-wise, what do you think? Should it be as is, or moved around abit so that 0-20 covers more basic biomes?"
- No new equipment ideas (owner 11-30). Equipment already built stays.
- Maps 0-20 may stay strategically basic; expansions deepen it (owner 11-30).

## 11-28 12:45 Owner: UI polish list (UIPOLISH1, after ROADFIX7)
- Owner (abridged): 1) Spore cloud shows "?" and hovering opens the field-effect window instead of a card detail. 2) Hovering important words in any description (e.g. "lumber" in Forestry) opens one dynamic glossary window that appears from the hovered word (a single instance, not many). 3) The Zz sleep text and pack Get! / New! labels: overlapping bordered rectangles make a cut look; use clean floating text, no lines. 4) Zzz animates slowly: Zs float off and fade, a new Z takes its place (recycled). 5) Environmental effects must be clear when they fire: a context pip on non-passive field effects (⬆️ play, 🃏 pitch, 💀 die, ⏱ per turn) that lights up when it triggers, then fades. 6) Effects Lab: Clear and Resolve board on the top row with Mine <L / Mine >R. 7) Resource-gain symbols rise from slightly higher up the card (better contrast). 8) A skull-opening zoom transition into the multiplayer dungeon (like entering a submap); and one for the Deep Jungle (dark purple and dark blue grass among the dark green, eerie). 9) The standard buttons (Collection PvP / Standard PvP) and the main menu look dull: spice them up a little, still simple, more inviting.
- [x] UIPOLISH1 items 1-10 and 12-16 done 2026-11-28 (CHANGELOG, tests/uipolish1-2026-11-28.js, shots docs/screens/uipolish1/); item 11 (Lumber Rush art) waits for PixelLab downloads. Notes: #1 read as the Environment card (its hover is now the card, the picture shows before the rule is known; the rule line still reads ? until seen); #8's Deep Jungle is not a map in the game, the eerie grass plays when entering The Canopy (rainforest side map); #14 the enemy's undead / burrowers rise from the ground, other plays still fly in from their hand; SQL proposal supabase/proposed/uipolish1-2026-11-28.sql (not applied, not needed for the feature).
- [x] 12:50 owner: 10) Multiplayer entry: replace "Open a room / play w CPU / [ROOM CODE] Join" with Play and Private; Private opens a sub-window: enter a room code, then Host or Join, with all good and bad paths (no room with that code; a room already has that code). The code reads ****-**: 4 characters required, up to 6, letters and digits, hidden, with an eye button to show them. (in UIPOLISH1)
- [x] 12:55 owner (in UIPOLISH1): 12) Multiplayer dungeon magnifying glass: clicking it should show row 1 vs row 1, with a glimpse of row 2 only if it exists. 13) Finish the end-of-round animations first, clearing pips, symbols and effects, before "Next round" shows. 14) On the next round, show the opponents playing each card, not just spawning; skeletons and similar creatures rise from the ground (dirt kicked up, soft crawling sounds from the sound library, not generated).
- [x] 12:57 owner (in UIPOLISH1): 15) When a multiplayer dungeon is completed, the players come out onto the Conquest map that holds that dungeon (not the Arena / raids page).
- [x] 13:38 owner (in UIPOLISH1): 16) On round end, pause 1.5 s at 1x speed (scaled with game speed) before the next round, on autoplay and in normal play, so the end-of-round ("downkeep") effects can be read (seen in the Arena).
- [x] 12:45 owner (verbatim): "The Arena's multiplayer dungeon should be moved to the page with raids, dailies and now that." Move the multiplayer dungeon (The Tidelock Vault) out of the Arena's Co-op tab onto the page that holds raids and dailies (in UIPOLISH1).

## 11-28 03:07 Owner: combo tables by skill, card line order, glass cannons, archetypes
- Owner (verbatim): "Saw the skills tables. Able to separate the combo column into skill 1 column (spans) and then sub rows in col 2 for all combo skills. In col3 and so on. Skills have id so follow that precedence. If flying and venomous showed up, no need venomous and flying any longer. On card displays, follow this inherent ordering - zeitgebers like tide flying diurnal etc come first then the passives then the triggers. The passives themselves are split into the onplays like pounce and perturns like arrow and the permanent like thorns. Onplays first, perTurns last. Glass cannons and walls use sparingly. They must have been designed for that purpose not just becuase the stat fit. Anyway, besides all the onplay version of buffing and nerfing skills, we need good ondeath skills and … Generate deck archetypes like early game attackers, mid game, and end game controllers. So the cards must facilitate them. So some cards are engines and some generate value over time. Some put the pressure on immediately and are very reactionary - oh protect all this turn cause I see your guys are ready next turn"
- [x] UIORDER1 (after TESTFIX14; done 2026-11-28): card skill lines in order: zeitgebers (Tide, Flying, Diurnal, Nocturnal ...) first, then passives (On Play kind like Pounce, then permanent like Thorns, then per-turn like Arrow), then triggers.
- [x] ARCHETYPES1 (done 2026-11-28, docs/design/archetypes1-2026-11-28.md; decisions ARCH1-1..6) (design only): deck archetypes for Maps 0-20 (early attackers, midrange, late controllers; engines, value over time, immediate pressure, reactive "protect all this turn"), the card roles each needs, gaps, good On Death skills, and which glass cannons / walls are designed vs accidental.

## 11-27 18:37 Owner: collapse every item; the skills / combos list by section
- Owner (verbatim): "Collapse the master hub - have you done that yet? for each tab, for each item in each tab? But anyway, where's my list of skills and combos and count for each section in design?"
- Answer: the list is in the 🧩 Effects 0-20 tab (By card), moved out of Design on 11-27.
- [x] HUB5 (running): every item in every tab collapsible, closed by default, Expand / Collapse all per tab; the By card view grouped by the Design sections (skills + counts + that section's pairs); a Design card that opens the Effects tab. — superseded by HUB5X (12-06)

## 11-27 11:22 Owner (on phone): swaps, fun redesigns, card sources
- Owner (verbatim): "1. Whats the status of your recommendations for swaps - whats the reason. I suggest cancel for now 2. Whats the status of our discussion for card redesign to make it fun. Such as on death - rend + desc: player has to time the rend so that it doesnt affect him as badly. 3. Overall what are packs, skirmish rewards, starter, faction etc."
- Done: the pending swap / list proposals cancelled for now (COMBO1-1..5, MAPEXEC1-1 SQL withdrawn, MAPEXEC1-3, CARDS1-1, ROADFIX4-2 = leave). Asked: also revert MAPEXEC1's 57 list edits that went live in today's release? (the road was re-fit to them).
- [x] SKILLS3 build design note (built 2026-11-27, SKILLS3-B): 💀 Rend {who: around} hits every unit beside or facing it, both sides (yours too), so the player times the death (owner 11:22 example); on no card.

## 11-27 10:18 Owner: ritual card placement (candles)
- Owner (verbatim): "When you place a ritual card: as the card animations and transitions onto the board, it goes dark. It's slightly transparent so that we can still see the ground underneath. Then, the candles slowly appear (fade) one by one over 1+s, the more candles, the slightly longer it takes. The candles light when that corresponding effect is complete. Hover etc is the same, but it also shows the progress of the ritual in the same shape!"
- [x] RITUAL1 (done 2026-11-27 inside VFX1): a unit in its Ritual is a translucent dark card (no filter) with the ritual shape and one candle per condition at its corner; the candles fade in one by one (1 s for one, +0.25 s each more), each lights (catches) when its condition is met, the darkness lifts when all are; the hover shows the shape with have / need. Effects Low and reduced motion: static candles, lit state kept. Limit: progress is the engine's at the end of the round shown, so a candle can light a moment before the replay shows the death / draw that completes it. Lab: st-ritual-rite; test vfx1-2026-11-27.

## 11-27 10:03 Owner: animals that punish predators on death; a grazing carp
- Owner (verbatim): "Other creatures: Green Carp - eats algae and kelp! A creature that evolved to punish predators by being poisonous or similar on death. Teaching predators to avoid them - not through inherent protection. What animals have this? We can add a range of them (2-4) from different environments into the game too"
- Answered in chat: aposematic animals: monarch butterfly (meadow, in game as Monarch Wingblade), rough-skinned newt (forest streams), hooded pitohui (rainforest canopy), boxfish (reef); in game already: Cane Toad, Blister Beetle, Ladybird Guard, Nudibranch, Pufferfish Bulwark. Real carp are freshwater (grass carp eats water weed, silver carp filters algae).
- [x] HUB8 (owner 2026-11-29 17:31: "on the \"every combo used\" section - can we make it dynamic - reacting to our updates? Also, link actions with their passives like nurse <-> nursing, embrittle with fragile e.g. This is so, on play -> draw a card is grouped in the same section as all draw card sections. On-death arrow would appear with the arrow col for example. So we see arrow + flying, arroww +..., arrow + on-death e.g."): the hub build regenerates the effects-by-card / by-list docs from the current build; trigger actions fold into their passive family (Nurse ↔ Nursing, Embrittle ↔ Fragile, ⬆️ Draw with Draw, 💀 Arrow with Arrow) so pairs read "Arrow + 💀". Done 2026-11-29 (CHANGELOG, tests/hub8-2026-11-29.js): the hub build regenerates both docs when index.html or the build id is newer; families in tools/hub/effects_groups.js.
- [x] TIPFIX1 (done 2026-11-28; owner 2026-11-28 21:09: "in the card tooltip on hover, it doesn't say Tide - what. Just Tide. although the card itself is Tide 4. Fix that for this and all similar skills"): every hover / tap tooltip shows a valued skill with its number, as on the card face.
- [x] 2026-11-27 (owner 09:59): the Map Skill Table artifact now points to the hub (🧩 Effects 0-20 -> Map skill table); its content lives in the hub.

## 11-27 09:55 Owner: costs and sockets (future), keep building VFX
- Owner (verbatim, abridged): "Gem socket activation - the gem socket now accepts gems - costs alot (normal currency) + progression currency (maple leaves - much rarer if i understand it correctly, mostly tied to progression). Packs never cost progression currency. Im considering if progression currency can be gotten anywhere else... for now, im accepting trickle. Emplacing or removal of gems onto card gem sockets cost very little currency. There is a circular socket style, only for my 0-20 diurnal and nocturnal units and very far ahead units in the future. Similar to gem sockets, but they only accept the moon and sunspheres. (there's also starspheres). ... super late in the game, map0-20 and especially starter units are very out of date. thats why we designed the over-level system 11-15. At a certain evel, these early circular socket unlock cards get 2 circular sockets, not 1! Anyway. Just for future thought. Keep working on making card (itself) vfx, card (outward) and skill vfx, field vfx, potential boss vfx like cages, skeleton bosses, mages, sea-like etc."

## 11-27 09:47 Owner: condense the hub; Effects tab
- Owner (verbatim, abridged): "Condense the master hub. Condense the decision making points you can do on your own. Condense tabs uneeded. Mastr Hub Design strikes and attack shapes and following tables-> make it wider ... I want a tab for every effect used on a per card basis from map0-20 ... a very short summary for ALL symbols used, and the count ... every combo used ... glass cannon (low defence), and wall (no attack) ... the list of triggers table ... list all combos used (dont list glass cannons and walls first)."
- [x] Done 2026-11-27: 🧩 Effects 0-20 tab (by card: 400 cards, every symbol + count, 286 combos used, 18 triggers, 250 pairs + 49 with 🥂 / 🚫; by list: moved from Design, wide); tabs: 10 in the bar, 18 behind ⋯ More (none removed); 35 decisions settled by Claude or by the owner's own words (30 left open), each outcome says which.
- [x] UISWEEP3 done 2026-11-27 (UISWEEP-1/2/3, STATE2-1/2): one top bar with the fixed core on every page, one 🏠, one ↩, curtain close-swap-open for places (880 / 420 ms), 280 ms fade-through, 200 / 140 ms pop-ups, two breakpoints (560 / 900), Codex filter row on phones; `docs/CHANGELOG.md`, `tests/uisweep3-2026-11-27.js`, shots `docs/screens/uisweep3/`

## 11-27 09:39 Owner: animated card skins (PixelLab animation) and a cheaper static skin
- Owner (verbatim): "(I like the squid you just posted. are it separate layers). Pixellab ai supports doing animation (w/backgrounds too!). So we can do the eagle doing wingbeats. (Cheaper skin for players would be just the eagle static - but speed lines around"
- Answer: yes, ART17-T version A is three layers (water, squid, glow) cut from the one existing image.
- 2026-11-27 10:21 owner (verbatim): "I saw the speed lines you made for the static eagle. The animated version of it has 2 tiers, one with just the speed lines moving past, stage 2 with the bird actually animated." So the eagle skin ladder: static skin = still bird + still speed lines; animated tier 1 = still bird, speed lines moving past (ART18b V2); animated tier 2 = the bird animated (PixelLab wingbeat frames, ART18) with the moving lines.

## 11-27 00:07 Owner: cool combos on Maps 0-20
- Owner (verbatim): "i mentioned the skill thing only for cards we'll chooes for map0-20. we want to make sure all cool combos are there. for people to play with"
- [x] COMBO1 (done 2026-11-27, docs/design/combo1-2026-11-27.md; 35 combos: 26 ✅ / 6 🟨 / 3 🟥, 31 ✅ after fixes; decisions COMBO1-1..5) (design, docs only): every cool combo (stratagem) a player could build, checked against the Maps 0-20 lists (main, side, Special, Level skills): can both halves be collected, from which map, and at what rarity; gaps filled by proposed card picks for Maps 0-20 lists (existing cards first, NEWCARDS1 cards as candidates); the owner chooses.

## 11-25 23:59 Owner: SKILLS3 for ALL cards; doublers / halvers; elements; effects summary tables
- Owner (verbatim): "For this design splash, we are looking at ALL cards. So for both 2x and halver - Status: 2x ally damage, 2x opposing damage taken; half ally damage taken, half opposing damage. One token expires every upkeep. So if it has 3 Vulnerable, it becomes 2 Vulnerable. Skills that apply: idk what they are called. But the first time its introduced, it's plain - meaning onHit. Then you get the On Play and On Death versions after. Elements: Fire: Burn; Ice: Frozen; Acid: Corrode; Poison: Poison; Water: Wet; Electricity: -; -: Bleed; -: Paralyse; -: Vulnerable, etc. How do they combine? water removes fire, fire burns of wet. Hmm. Elemental Mastery skill or something better named will increase the damage of all attacks of that element by N. Let's summarise how we've been playing with the effects here. The plain ones you can leave in the top table. The mid table are hybrids (multi-line). The bottom table are stratagems! On-play render vulnerable -> combos well maybe. Resource ones are also in the their own category, way in the bottom"
- [x] SKILLS3b (done 2026-11-26, docs/design/skills3b-2026-11-26.md; SKILLS3-3 and -7 revised, SKILLS3-9..11 new) (design, docs only): the four x2 / x0.5 statuses (ally deals x2, foe takes x2, ally takes x0.5, foe deals x0.5), one token off each upkeep; skill ladder: first a plain On Hit form, later ⬆️ On Play and 💀 On Death forms; the element -> status table and how they combine; an "Elemental Mastery" skill (+N to that element's attacks, better name); an effects summary over ALL cards: plain (top), hybrids / multi-line (middle), stratagems / combos (bottom), resource effects last. Revise SKILLS3-3 / 3-7 to match.

## 11-25 20:31 Owner: skills for Maps 0-20, payoffs, packs, elements and statuses
- Owner (verbatim, abridged): "Add back Carnage. DOGFIGHTER N - Deal additional N damage to flying units. ARROW ON PLAY (arrow up emoji for ON PLAY). EMBRITTLE OR REND ON PLAY, HIT. MORE ON DEATH EFFECTS (skull emoji). ON PITCH (black card). Specialist healers and attackers - allies in left/of type/injured. Arrows dont give the on hit bonuses like rend, daunt, or bleed and venomous. ... we want to create a list of very cool effects that can lead to interactions or just cool on their own. Rending on hit versus rend on play is a very different outcome. ... PAYOFFS - rare; maybe in sub-maps or rare cards in boosters. Definitely fletcher, broodmother, those venom boosters etc. should be in 1 card each. High rarity cards in boosters, so many an additional 5-10 in each of the 3 packs. As long they don't seem like they dont belong - it's ok. E.g. don't put ice animals in the first pack. But they don't have to thematically fit into one of the pack N maps. Simplified wet - electric does +1 damage, and all chained touch creatures get dealt 1 electric damage. We have to think about wet, fire, etc. really seriously. Does fire type damage inflict fire debuff (burned) AND damage? ... Which others cancel each other out? Obviously water type damage deducts immolated tokens. What are the related statuses effect to each? ... Is it messy to show SO MANY tokens? for example, wet we can just show it being wet - aka boolean status."
- [x] SKILLS3 (design, docs only; done 2026-11-25, docs/design/skills3-2026-11-25.md, decisions SKILLS3-1..8, SKILLS3-1 decided by the owner's own icons): the cool-effects list for Maps 0-20 (Carnage back, Dogfighter, Arrow / Rend / Embrittle On Play vs On Hit, On Death 💀, On Pitch, targeted healers and attackers) with real-animal carriers; payoffs 1 card each on side maps or rare booster cards; the element and status model (damage vs status per element, what cancels what, boolean vs counter tokens, simplified Wet); 5-10 high-rarity additions per pack. Decisions after.
- [x] SKILLS3 build, engine part (done 2026-11-27, package SKILLS3-B): trigger icons ⬆️ / 💀 / 🃏 (SKILLS3-1), status tokens (SKILLS3-9), the ladder forms as kinds "when" (SKILLS3-10), Wet yes / no with the shock chain and fire / water / dry weather (SKILLS3-7), Dogfighter (SKILLS3-4), Attunement (SKILLS3-11), Warning Colours (NEWCARDS2); prices, texts, tests; no card carries a new form or skill.
  - [x] Deferred list / card changes (owner 11-27 11:22: "I suggest cancel for now"; no map list, pack, Special or reward was touched): Dogfighter carriers on Map 3 (Great Skua added: Flying + Dogfighter 1 for Bleed 2; Peregrine Stooper Dogfighter 1 from Level 2) (SKILLS3-4); Carnage back (Raven Scout Map 13 Special, Dust Hyena back on Map 14, Map 22 drops Carnage) (SKILLS3-5); one card per payoff (Eagle-Owl Quartermaster Map 11 Special + Aerie Vault, off Maps 15 / 23, Fletcher off Armory / Mother Carrier; Wolf Spider Mother Map 7 Special, off Map 8 and Map 0's side map; Inland Taipan Pack 3; Cone Snail and Bloodscent Shark rare in Pack 2; Bogfire Newt Lilypad Reach; Plague Gnat Cloud Mycelium Deep; Newt Doctor off Map 21) (SKILLS3-6); pack additions 8 / 10 / 8 via pack-extras.json (SKILLS3-8); the Attunement cards (Fire Hawk, Ice Fish, Caustic Scorpion, Sperm Whale Elder, Electric Catfish) (SKILLS3-11); the ladder carriers on Maps 21+ (Osprey Plunger to Map 28 as ⬆️ Rend, Porcupine Roller, Skunk Gasser, Sea Cucumber, War-Drum Mandrill, Marching Elephant, Musk Ox Matriarch, Reefback Turtle; Embolden to Map 26) (SKILLS3-10); NEWCARDS2's Warning Colours cards. (TRIAGE1 12-14: cancelled by the owner 11-27; superseded by his 12-10 redesign)
  - [x] Not built, outside SKILLS3-B's brief though in SKILLS3-7's text: acid hits add 1 Corrode; fire and ice cancel (fire thaws Frozen, ice puts Burn out); Corrode shown on the Attack pill. Also open: Embrittle merging into Rend (SKILLS3b, no decision), SKILLS3-2 (On Pitch), SKILLS3-3 (x2 / x0.5 on Maps 0-20). (TRIAGE1 12-14: the element extras decided in ELEM1-1, built in RULES2; Embrittle stays the on-hit Fragile (TILES1-5); SKILLS3-2 / -3 closed)
- [x] FIXPACK1 add (done 2026-11-25 by TESTFIX11; checked 11-26): `triggerSpent` in arena_app.js marks `onPitch` as spent on board units (UIQ2 meant On Discard); harmless until a Cache card exists (SKILLS3 note).

## 11-25 00:22 Owner: execute the skill recommendations, vet the cards ("go ahead and conquer ... results next morning")
- Owner (verbatim): "Create recommendations based on the skill recommendation in design in the master hub and execute those recommendations. (See SS#1: Why are there so many skills on Eeyrie heights? recommended, chosen, or otherwise) Vet through each card after - if it doesnt fit the theme - for example a late-game animal with too simple an effect - maybe we have to change it or consider doing trigger->actions instead, which have infinitude of possibility. Something to think through while you are doing this is, we want more active skills (on play or immediately this combat, after play e.g. 0 wait) - allows players to surpise each other etc. High wait cards are like building for payoffs. Change the card designs for cards with skills we dont use for 0-20 anymore. The vibe for 21 to 40 is, 30% less new skills. ... for all creatures from map 0-20 incluidng submaps - can we do more realistic animals b4 the elemental animals and magical ones. like replace magma salamander maybe. Unless its real. Replace magma rhino - unless there's a technological reason ... Change it out for some other animal. If we can't find volcano animals, just find tough animals - the vibe will be felt. The art would have to be generically menacing and not too grassy tho."
- Night order (one at a time in the shared checkout): DAUNT2 (running) -> MAPEXEC1 -> CARDVET1 (Maps 0-6, 7-13, 14-20 incl. side maps) -> REAL1 (realistic animals before elemental / magical on Maps 0-20) -> road re-measure + ROADFIX4 -> TESTFIX11; then FIXPACK1, PACKFX1, DUNGEON2, INSPIRE2, UISWEEP.
- [x] ROADFIX4 (done 2026-11-25): road re-measure after DAUNT2 / MAPEXEC1 / CARDVET1 and re-fit by own-list enemy-deck swaps: 177/185/6 -> 122/131/28 -> 179/183/7 of 208 (docs/balance/roadfix4-2026-11-25.md); 64 decks changed; owner calls ROADFIX4-1..3.

## 11-24 23:17 Owner calls
- Owner: "new skill amphibian - park the name for now." Parked skill name: Amphibian (no design yet).
- Owner: "if daunt is very similar to scare, then just use scare for now. bittern will be the first card with scare." Daunt (its hits cut the target's Attack by N, stacking) and Scare (a unit hitting it attacks for N less, biggest counts) do the same thing from opposite ends, so:
- Owner 23:21 (reverses the above): "Scare is when it hits a creature WITH scare. I think do the reverse, switch all back to daunt. Intimidate can be a skill that roughly means, daunt on play, permanently. I think intimidate is an easier concept to understand. so for bittern, use intimidate 2. (creatures opposing it have -2 attack: passive)"
- Owner 23:25 (same package): "1. Poison attack type - turns the label purple. Should turn the label green for now. The purple color is nice, maybe reserve it for something else. Similarly, the red mushroom is the symbol for poison powder - can you color-change it to green? 2. Puffball: requires an enemy killed by poison, not just killed to activate bloom 3. What does corrode do. Add it to the codex description and the tooltip"
- Owner 23:30 (same package): "Keen sense also lets you hit camouflaged things. (Camouflage is the kind of the same as evasive)"

## 11-24 22:29 Owner list (21 items, mobile screenshots of the live 11-22 build)
- Note: several screenshots show the live 11-22 build; MAPUI2 (merged skill list, consolidated pills, colour order) and ECON1 (5-card packs) are in the unreleased batch.
- [x] FIXPACK1 (done 2026-11-26, branch batch-1023e, not released; `tests/fixpack1-2026-11-26.js`; Claim all opens on Map 15) (#1, #7, #10, #12, #13, #15, #20): Codex synced across devices for one account + a toggle to stop grouping by advancement when sorting; Achievements "Card Rewards" button becomes Claim all, unlocked on one quiet map in 9-16, and multi-card claims no longer skip rewards; Conquest map opens where the player last was (player icon on the last node, even if lost); Fumarole Ibex shows Map 14 though it is from Map 20; sign-in window: close it and show the main loading circle, buttons inert; vault How it works: "Dungeon Rules" then "Multiplayer Rules"; remove The Tidelock Vault from More ways to play
- [x] FIXPACK1 add (done 2026-11-26) (owner 11-25 00:16: "these suggested blue..are they supposed to be suggesting to be new! or suggesting to be carried? if suggesting to be new, they should have unique pils."): split the blue tiles: "Suggest New!" (the skill is on no earlier map: adding it here makes it New!; own pill, red-edged blue) vs "Suggested" (already shown on an earlier map: it would be carried; plain blue). Sources: UI30 intro picks (canonical/map-intro-suggestions.json), SKILL_RECS (ui24McRecs, per card), ui34ClaudePicks.
- [x] PACKFX1 (#4, #5, #6): pack opener: New! (new and locked) vs Get! (seen, not owned); the flipping card shows only its back (no mirrored labels); a rarity glint (<0.3 s, chance rises with rarity, ~99% from Epic; glint colour biased to the true rarity; anchor: 10% above Unique)
- [x] DUNGEON2 (done 2026-11-26, branch batch-1023e, not released; `tests/dungeon2-2026-11-26.js`; owner calls DUNGEON2-1, DUNGEON2-2) (#16, #17, #19): stage clear: enemies die, next wave spawns, 3 GY cards to the deck (Ecclesia cards: may instead move 3 exile -> GY); the stage-to-stage transition (ground scrolls under you, lanterns pass at the sides for one World 1 dungeon), no lag; camera zooms out slowly when the back row goes live; grade emblem reward animation (shine, spin)
- [x] RAIDCAM1 (done 2026-11-26, with DUNGEON2) (#21): raid camera starts zoomed out beyond the 3-player view then slowly zooms in (keep the player's saved zoom-out); the 3-player zoom-out ends ~4% tighter
- [x] TEXTFIX1 (done 2026-11-26, branch batch-1023e, not released; with INSPIRE2: triggers saved without who / sub read the engine's defaults, also Cave Warlord) (found 2026-11-26 by the effects list): Great Horned Owl's On Ready trigger (Map 11 Special) reads "Deal 4 damage to >.": the target label is missing.
- [x] INSPIRE2 (done 2026-11-26, branch batch-1023e, not released; `tests/inspire2-2026-11-26.js`; re-measure docs/balance/skirmish-pass-post1126i.jsonl) (#18): Inspire powers the unit's whole next move (every hit of Cleave / Archer, up to 3+1 hits); not spent if it did not act; then re-measure
- [x] UISWEEP-1..5 add (#8, #9, #14) done 11-26 (package UISWEEP2; Practice tab on the Conquest page holds the PvE modes): mobile vertical space (Codex first; nav 2 rows on mobile; horizontal scroll within reason; all pages); the page flip pivots from the right origin; Arena page: a simple nav with sub-tabs (PvE elsewhere), controls inside the tent
- [x] TESTFIX11 (done 2026-11-26: 87 -> 43 failing of 477; docs/tests/testfix11-2026-11-25.md; owner calls TESTFIX11-1..4; ENG16-1 Quicksand restored to DONE) (after DAUNT2): full run after the 11-24 release (build bda3a33dea6c): 417 passed, 58 failed (docs/tests/full-fail-2026-11-24-release.txt; was 38 on 11-22). Today's packages (CARDS1, ENG16, MAPUI2, ROADFIX2/3, REFIT20, ECON1, MP1, REWARD3) and machine load (a road measure ran alongside; e5det / fin2 hit 600 s); fix by cause, real bugs reported.

## 11-23 23:39 Owner list ("Extra, as the following requires very high effort")
- Order: STATE2 (item 5: "take a step back, summarise the current state, before moving forward ... Then make wholistic changes") first; ART16 / CARDS1 / ENG (Corrode+Daunt) / card-design skill in parallel; then MAPUI2, then UISWEEP; ART17 after ART16.
- [x] NEWCARDS1 (ART16's new species' cards; owner 11-26 21:32 "a series of fun effects") done 11-26: 14 cards on no list (awaitingSource), 9 Undercroft-only effects given a carrier, Mudpuppy and Plague Gnat Cloud re-art in; homes proposed in `docs/design/newcards1-2026-11-26.md` (owner places them)
- [x] SCENES1 (import the staged art16 art, battle scenes) done 11-27: 7 backdrop + floor pairs and the Canopy backdrop on the battlefield of 13 maps (cave Caves & Alcoves, kelp Kelp Mangroves, reef Coral Current + Sunken Ferry, swamp Gatorback + Sable, tundra Wolfsbane + Ice Hollow, desert Glass Dunes + Pale Desert, volcano Ashen Peak + Sundered Peak + Eye of the Volcano, canopy The Canopy); 86 KB. The staged species and the other ~28 scene pairs are not made yet.

## 11-22 23:08 Night queue (owner: "queue up works for the night")
- Owner order: map -> skirmish -> skirmish rewards -> packs -> currency -> multiplayer balancing -> UI/UX, look and feel, VFX -> player-data analysis (frustration, giving up, likely supporters; trees) -> release. "Release github once done."
- [x] MAPRM1: New! skills not in the table row: half red, half dark grey, "To remove" (36 on Maps 0-20)
- [x] PACKSET1 merged (All cards rows, 63 bonus suggestions for Maps 0-20, pack cuts, tutorial suggestions, submap New! 1-3)

## 11-22 21:28 Owner answers, release (owner)
- Owner: "You may release ... Release when ready, asap." Released batch-1023e to main (build 2b676b7e9652).
- [x] MAPADD1b: Map 5 + Poison Barbs, Map 8 + Evasive (MAPADD1-1 a); half-red / half-blue "To add" tiles checked on Maps 5 and 8
- [x] CHOSEN1: chosen (Yes) cards first in the Map cards window, each time it opens
- [x] Decisions recorded (36), strong decks have no upper limit (`docs/evaluation-protocol.md`)

## 11-19 22:18 Decisions settled (owner)
- Owner: "Execute the easy decisions too. only leave those that absolutely need me." DEC19 triaged the 143 open decisions: 131 settled (48 superseded, 76 default, 7 another option), 12 left open.
- [x] Built in DEC19: PERF2-1 b (auto-lower effects can step twice, High -> Low), CHK1-1 / CHK1-2 a (B5 / B6 readings in `docs/evaluation-protocol.md`)
- Left for the owner (12): REL1-1 energy, REL1-2 guest packs, DESK2-1 Steam demo, DESK2-2 desktop guest packs, NET1-2 hosting upgrade, CHEAT2-1 live SQL, GUIDE1-1 settings hooks, DATAFIX-2 plain-rewards rule, SKN1-11 / SKN1-13 / SKN1-19 names, SKN1-12 Illuminate

## 11-19 08:21: Eight hours of code, UI/UX and game improvements, then release (owner)
- Owner: "you have anohter 8 hours to make code improvements, UIUX improvements, game improvements. We want this shippable. When done, push your cards. Then push." Card push (FOLD8 SQL, `supabase/proposed/20261119_fold8_sync_overrides.sql`) waits for the owner's "apply it"; the git release goes at 15:00 SGT.
- [x] TESTFIX6: 87 failing tests triaged; 20-3 paid two first-clear cards, Delivery / Plunder resource counted as a skill, RAIDGATE's `mjd` swept by three Maps 0-20 tools; ~50 stale pins; 38 left, each tied to an owner call or a re-measure
- [x] CONSOLE1: console-error sweep of the 1.0 path (none real); toasts capped at 4; `tests/console1-2026-11-19.js`
- [x] PERF6: page 18.5 -> 16.9 MB raw, card-art warm-up held cards first (rest on good connections), faster card-data hash, fonts / art cache headers. Next: split the page into hashed assets (1-1.5 days)
- [x] UIFIN2: pack opener reads "Pack 1 of 3" + "2 more in this set, 2 after"; gated-skills set warmed at idle
- [x] UIFIN3: toasts drop to the bottom (newest 2) while the pack opener is open
- [x] REFIT7: 71 road decks re-carded (swaps only): main 78/94/15 -> 113/121/11, side 43/49/10 -> 64/65/6 (local, seed 9100); REFIT7-1 for the 17 left beyond 20

## 11-19 00:02: Release 1.0 (owner)
- Scope (owner): "Release 1.0 is defined as Map 0-20, its submaps, the first daily dungeon, the first multiplayer dungeon, the first raid, and PVP." Make the first-release experience good from the tutorial to Map 20's end; when idle, explore visual effects and improve the UI/UX.
- [x] REL1: player's-eye audit of the 1.0 path (desktop + 390 px), P1/P2/P3 list and top 10 -> `docs/release/rel1-audit-2026-11-19.md` (running); its fixes become REL2+ packages, in sequence (most touch arena_app.js) -> done: REL1 audit (3 P1 / 14 P2 / 8 P3), REL2 fixed the P1s and P2s; owner calls REL1-1..4
- [x] RAIDGATE (owner: "the Raid is unlocked somewhere between Map 21-25 though - unlocking something in the prior water maps, that unlocks the raid at the deep dark depths. I think let's make it a submap in a submap in one of the water maps."). Coordinator's default (owner asleep; recorded as OWN-1119-1 for review): a sub-submap under The Sunken Depths (Map 10's side map, `mj`) that opens once Map 21 is cleared; clearing its last fight unlocks the first raid, entered from the deep. Design + build after REFIT7 / LVL11. -> done (RAIDGATE merged 11-19: The Deep Dark `mjd`, 10-B-1..4 open after Map 21, boss clear opens the Goliath raid; its fights win 2-37% against the Map 10 curve, unmeasured at Map 21 strength)
- [x] VFX exploration (owner): after REL1, the weak / missing battle effects it lists, through the `add-effect` skill and the Effects Lab -> done (VFX2: shield break, bleed, player stun, Mind Control replay fix, Exile swirl, level-up ring, Claim coins)

## 11-18 20:26: Owner notes -> POISON2, MAPFIT1 (queued)
- [x] Venom counters read "Poison"; Venomous keeps its name (owner picked one counter named Poison; OWN-1118-1) -> POISON2 (running) -> done (POISON2)
- [x] Single-map view scrolls ~3 screens on PC (owner 20:40 screenshot; the World view is fine): the open fight panel (`#conquestNodePanel`: drops, deck, Ref line, "This map's cards" chips that spill below the panel box) stretches `#conquestMain`. Cap the panel to the viewport with its own scroll, keep the chips inside it, no scroll on the map behind. Owner 20:41: "Even when the fight panel is off, the screen is to long, about 2.3-2.5x the screen length" (not reproduced: owner's Chrome 1710x859 overflows 45 px; headless 1288-3440 px wide up to +194 px). So: the single-map view never scrolls at any window size or browser zoom (canvas fits the available height; `#conquestMain` no vertical scroll) -> MAPFIT1 (after SKWK2, same file) -> done: MAPFIT0 measured no scroll at 1288x634, 1710x859 and 2560x1440
- [x] Admin `MAP_FOCUS_SKILLS` (arena_app.js ~10641) is still REDESIGN2's 11-16 draft (e.g. Map 0 Evasive); set it to REDESIGN3 v2's focus (`docs/design/redesign3-2026-11-17.json` focus[]) -> MAPFIT1 -> done (UIFIN)
- [x] Per-map role mix (strong / cute / resource / support / defender) on Maps 0-20 lists, owner 20:42 -> ROLE1 (running, analysis + proposals only) -> done (ROLE1; ROLE1-1)
- [x] A skull decoration on the Glass Dunes (Map 18) map, like the camp / sign / well (owner picked "Map decoration") -> MAPFIT1 -> done (UIFIN)
- [x] Single-map endless scroll: tap spots re-placed per scroll grew the scroll area -> MAPFIT0 (done, batch)
- [x] POISON2 left English-only "Venom" strings hard-coded in arena_app.js (skill descriptions 879-3465, action label 1665, DMG labels 2549/2683 + eng33 pin, status chip 3094, 7264/7660/10026/10265/10907/11335) -> MAPFIT1 -> done (UIFIN)
- [x] Owner 21:04: Level 1 skills missing at a base-Level-1 card (30 cards, budget and preview) + owner 21:06 Heal removed, Nursing in the list, action Nurse, random hurt ally -> ENG52 (running); then road re-measure -> done (ENG52)
- [x] Owner 21:11: Level 1-10 scaling: Level 10 form from the budget, per-level stat deltas (`levelBonus`), growth styles A 0/100, B 10/90, C 25/75, D 50/50 (skill/stat, ~25% each), editable per-level table in the card editor -> LVL10 (running). Owner: "When ready push asap so I can edit the cards" -> release the batch when LVL10, ENG52 and SKWK2 are merged and tested -> done (LVL10, released 11-18 ~23:00)
- [x] Owner 21:24: the card editor lists every map a card is on (New! sits on the first) -> MAPLIST1 (done, batch)
- [x] Owner 21:27 / 21:29 / 21:32: trigger context pill A->B tight and centred, per-emoji centring offsets saved for all atlas emoji; card level on hover (deck, hand, battlefield; not packs); Codex packs several sections per page -> UI60 (running) -> done (UI60)
- [x] Owner 21:29 / 21:31: Codex level slider (stats at each level, up to the player's highest unlocked level of that card + 1); skills a card learns later show as ? with their own tooltip (it will learn more as it grows, not 'locked'); tokens grow with level (e.g. Bee Swarmling 1/1 -> about 2/3 at Level 10) -> LVL11 (after LVL10) -> done (LVL11 merged 11-19: slider to best level + 1, gold "?" for later skills, tokens grow; owned cards only past base)
- [x] Released 11-18 ~23:00 (main caf414fd, hub v259): the batch incl. LVL10 + FOLD7 (owner: "When ready push asap"). Road after release: main 86/99/13, side 45/56/9 (run 44333235396) -> REFIT7
- [x] Skill status answered: SKAUD1 audit built; 32 skill calls open (SKAUD1-1..3, SKN1-1..19, SKILL9-1..10)

## 11-16 02:00: Owner notes (night) -> FX11, FX12, UX3-5, INFRA1, LAB1, BALREL2 (shipped 11-16)
- [x] New effects: Crab Claw redo, irradiation screen tint, Healing / Worship / Gorge, Meiosis slime death; doubled effects removed (FX11, FX12)
- [x] UI/UX audit and fixes, two rounds (UX3, UX4, UX5); report docs/ux-audit-2026-11-16.md
- [x] Infra: tests, road measure and deploy check on GitHub Actions (INFRA1)
- [x] Bramblewood Lab Mac app (LAB1); zip sent to the owner, also built by Actions -> Lab build
- [x] Legal re-fit of the 30 held fights applied (BALREL2)

## 11-15: Unit tests out of date (coordinator; triaged 11-16, TESTFIX5)
GitHub's full run on main: 47 failing. lab-errors and mapfx1 are CI environment, skir1's 36 deck-rule failures are balance work. The other 44: `docs/test-triage-2026-11-16.md`.
- [x] Stale checks fixed in 24 tests (288 checks; failing checks 664 -> 375); 7 pass now: eng21, fix6, level-curve, ref6, review1, skills2, ts-status-chips.
- [x] skills2: the hidden "Venomous (old)" editor label is "Old Venomous".

## 11-14 11:11: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Cards like Windfall have no art yet (field cards without a scene: windfall, seasons; creatures sanderling, roseate-spoonbill, water-scorpion, wallcreeper; full sweep in ART13). Missing art only, nothing replaced. | ART13 |
| 2 | Measure skill weights more, across different ways of building the field; measure Trigger -> Action costs with trigger and action decoupled. | SKW1 |
| 3 | Codex its own mega-page (places strip); its maps section as rolls of maps per map and per world (World 1 = Maps 0-40). | UI54 |
- 11-14 11:15: UI53 merged (Venom/Bleed pip counts, live statuses in the battle hover, Guardian plates follow the card, red NEW! skills in Map cards). Running: REF6, WHATIF1 (side-map decision sims), ART13, SKW1, UI54.
- 11-14: ART13, UI54, WHATIF1 and SKW1 merged. WHATIF1: SIDE2-2 (a) 48/77 side fights in band vs 39 today; SIDE2-4 smallest fixes (new option d). SKW1: trigger x action factors (R² 0.97); decisions SKW1-1..6. REF6, REF7, ENG-OD1 and WHATIF2 merged too. WHATIF2: SIDE2-2 a+c 53/77 side fights in band (new option e). Road measure b1114r400: unchanged after ENG-OD1. WHATIF3: SIDE2-4 levers under e (new option e). SKW2/SKW3: Attack weight 2.91 (keep 3); cap shape in SKW2-1. TESTFIX1: 5 of 6 new test failures fixed; list1 waits on the side re-fit (2-A-6 fields Dam Keeper Beaver, dropped from The Lodge list); bal20 14-3 waits on LIST1-2's re-card. 48 older failures: docs/tests/full-run-2026-11-14.md.

## 11-13 17:29: Owner notes -> UI53 (starts after FIX11 merges; same files)
Shots: `docs/screens/owner-2026-11-13/` (1729-*.png).
| # | Note | Package |
|---|---|---|
| 1 | Poison pip should show how much (e.g. Venom 4 on the card chip). The card hover popup should also list the tokens / statuses on the card; today it shows only the battle log ("Venom ☠ → 4"). | UI53 |
| 2 | The small light gradient overlay on each battle card doesn't follow the card: when the card animates, it stays behind and leaves a "slot" (Kittiwake Flock, The Old Shell). Sometimes it disappears (Tunnel Ant). | UI53 |
| 3 | Message cut off at "3. I"; waiting for the rest. | ? |
| 4 | (17:50) "New!" skills in the Map cards window: red background instead (the NEW! marker on skill rows, `ui19McSkillRows` / UI32 skill tiles, today gold). | UI53 |

## 11-13 11:55: Owner notes -> also UI52 (after UI51)
5. Going to the Forge always lags (measure, fix).
6. Codex entrance: no full-screen page flip; the closed book opens and its page turns on the book.
7. Stomping Grounds gates: open like doors (not sliding from the middle), no shake at the start, nothing left visible after; whole sequence at most 1 s.
8. Nest and Inventory entrances don't look good: redo them.
9. Shop: Shop and Premium on one strip like Forge / Nest / Codex (now a switch inside the shop). A Trail battle pass doesn't exist yet: it goes into rewards / pack planning, and onto that strip once designed.

## 11-13 11:50: Owner notes -> UI52 (starts after UI51 merges; same files)
1. Card editor: show where the card first appears on the maps.
2. Skill codex, admin only: a toggle button on the right (overlaid, doesn't push the layout down) shows where each skill is first seen on the maps.
3. Codex page turn: the page turns slowly and also slides left/right, pivoting from the book's centre (now it pivots on the page edge, then jumps).
4. Remove the "Triggers lesson" button. Profile/account page: reset basic tutorials (Map T to Map 3, triggers included) or all tutorials. The page number and its buttons move up into the filter row, and the row between the filter and the book goes (saves height).

## 11-13 11:25: Owner notes
- Deck deletion (not when it is the only deck): UI51 item 15.
- Order after SIDE2's reference decks: the machine never idles. Owner redesigns cards -> balance again (road Maps 0-20 + side maps) -> assign the skirmish maps -> skirmish rewards planning -> pack planning.
- Status 11-13 14:58: UI51, UI52 and SIDE2 merged (unreleased). SIDE2: main road unchanged (128/149 in band); side maps 39/77 in band on legal decks; waits on SIDE2-2 (Carried at 2 copies on side maps) and SIDE2-4, then a side re-fit. Main-map re-cards (LIST1-2) after that.
- 11-13 18:05: FIX11 merged (deck search can no longer loop forever; opt2 --compare runner fixed; Barrel Cactus tagged; ai3 pin = ENG14 intended). Decisions FIX11-1..3 added. Running: UI53 (owner 17:29/17:50 notes), REF6 (rebuild Reference (Random) collections and decks on the 11-13 lists). Later: ui4_2026_10_23 e2e (swap slide, pool click, field middle, results) needs a UI package.
- 11-13 17:40: TESTFIX3 merged (21 stale suites fixed; real fixes: three search boxes now reset on page change, decisions key order; anim1 #13 was test timing). Emoji atlas rebuilt. FIX11 started: deck-search endless loop in tools/bench/deck.js, ai3 CPU pitch count, ref5 / opt2 fixtures, content12 duplicate lines (owner list), ui4 / mk e2e, Barrel Cactus animal tag.
- TESTFIX3 (started 11-13 14:58, after SIDE2 merged; was queued as TESTFIX2): 71 unit failures (mostly old lists) and 32 of 51 e2e failures from the 11-13 release run (load timeouts in part; anim1 #13 at 1.5x and ui_smoke worth a real look). Logs: the 11-13 full and e2e runs.

## 11-13 11:08: Owner notes (after the 09:56 release)
| # | Note | Package |
|---|---|---|
| 1 | Replacing a card's art should clear its "art rejected" flag | UI51 (auto-clear on art change); dormouse live row needs "apply it" |
| 2 | Mobile: accidental refresh (pull-down) or back; only when intended | UI51 |
| 3 | Owner is making card designs different (identical stat pairs) | owner |
| 4 | Conquest map-change paw VFX: turn off for now | UI51 |
| 5 | Mobile: leaving Chrome mid-load leaves art as "?" for good; retry without a refresh, keep lazy loading | UI51 |
| 6 | Blind: remove the blindfold effect | UI51 |
| 7 | Map cards view lags when switching maps (render in steps?); check Codex on phone / PC | UI51 |
| 8 | Map cards view: shortcut main map <-> its side maps | UI51 |
| 9 | Map cards view: clicking the card opens the editor; drop the pencil | UI51 |
| 10 | Early maps' New! counts become canonical (11/11, not 11/10) | LIST1 |
| 11 | What "Yes earlier" means | answered |
| 12 | Carried suggestions on side maps: only cards that fit; none from main maps past the one that unlocks it; main-map uniques never shown as New! there | LIST1 |
| 13 | Whip Spider etc. show a dashed token-like border | UI51 |
| 14 | Side-map picks done: refill each map's New! count (theme, animal mix, lumber + payoffs + simple monsters + theme intro, few unique skills); owner designs the cards after | LIST1 |

## 11-12 22:47-23:47: Owner notes (released the 1023e batch 22:47; NET1-1 applied 23:2x)
- Status 11-13 09:30: every package below is merged into batch-1023e and waits for release (also FX10: ten skill looks; UIFX1-3 places, seasons, story). Still running: SIDE2 (note 22). Open owner calls: AUDIT1-1, FX9-1, ENG-RC1-1/2, UIFX1-1, UIFX2-1, SIDE1-1..4, DUNGEON1-1..3; "apply it" for the dormouse artReview row.

| # | Note | Package |
|---|---|---|
| a | (23:22) Effects Lab entries built 10-21..23 throw errors; more skill effects to see | FX7 (merged) |
| b | (23:22) Meteor (portent, sky darkens, darkness creeps, bright ball, boom) + 10 more like it | FX8 (merged) |
| c | (23:22) Prompts go, + the art he rejected (Dormouse) | ART12 (merged) |
| d | (23:22) Owner fixes Barrel Cactus and tests Maps 13, 16, 19; NET1-1 apply it | owner / done |
| 1 | Morning (pinkish) effect 10% less bright | FX9 |
| 2 | Much less laggy now; look for other sources | PERF5 |
| 3 | "Search for implicit state machines and fix potential bugs" | AUDIT1 |
| 4 | Premium shop separate from the normal shop; the name-change ticket is premium | SHOP1 |
| 5 | Guardian: guards only when Ready (answer to the FX6 question); its VFX only then too | FX9 |
| 6 | Ambush: the animation on the card itself, so camera moves don't leave the VFX behind | FX9 |
| 7 | Graveyard: cards travel to the new spot (pitched or played) instead of teleporting | FX9 |
| 8 | Sleep not obvious: blue Zs drifting out of the card's top right | FX9 |
| 9 | Board zoom-out when more cards: transition, not a jump; such transitions run nearer source speed (0.5/1/1.5/2/3/4/5 -> 0.75/1/1.2/1.4/1.6/2.0/2.5) | ANIM1 |
| 10 | Bolt effects still laggy | PERF5 |
| 11 | Card editor: mark a card as Baby; wherever it comes from, it starts at Level 0 | BABY1 |
| 12 | Unit death, unit damage numbers and bramble damage numbers (on-hits) drop a frame | PERF5 |
| 13 | A card's shape after playing is sometimes slightly off until it acts or is hit | ANIM1 |
| 14 | Shell break: a tortoise shell breaking, not a stretched semicircle | FX9 |
| 15 | Dragon spawn: improve; keep flying across the screen, vary the direction | FX9 |
| 16 | Ritual: cannot be attacked (as if absent, but holds its slot). Chained takes Ritual's old role: can be attacked, needs its chains removed to act, each chain gives 1 Armor | ENG-RC1 |
| 17 | Stampede runs straight ahead at the opposing bramble's health bar | FX9 |
| 18 | Multiplayer dungeon waiting room: better UI; one per multiplayer dungeon on the map; jump between dungeons from the main UI | DUNGEON1 |
| 19 | Card play (hand to field) at 1.5x+ (sometimes 1x): field card shows, vanishes, anim half plays, reappears. Wait for the play anim; at 4x/5x skip the anim (straight go-to) | ANIM1 |
| 20 | Multiplayer multi-row beatdowns too fast: column attacks in a row 2x slower (relative to speed); column-by-column a bit slower unless already at single-player pace | DUNGEON1 |
| 22 | (23:50) Do Yes / No for the side maps like the main maps; then return N-SK / N-WK and re-card the side-map fights. SK anchor: if the strong list-only deck beats the hardest fight's target, that fight = SK eased into band; if SK is too weak, the cards need a rebalance or redesign. Strict: 1-3 skills a map | SIDE1 (phase A running; phase B after ENG-RC1 merges) |
| 23 | (23:50) Re-assess card power for his card-editor assessment | SIDE1 phase A |
| 21 | Multiplayer dungeon: at most 5 skirmishes; full rewards only for all; partial = completed% x 0.5, only 1-3 parts done = x 0.25; after a part, stay on the board, a "Part N: ..." banner scrolls, enemies arrive as if they had 3-5 free turns (with Wait); counts as cleared only after all; enemy side usually 2+ rows | DUNGEON1 |

## 11-12 08:39: Owner notes
- FX6 (done, merged, waiting for release): High Tide second wave; Bulwark walls rise from the slot with hammer knocks; Swarm / spawn-on-death crawlies; spore puff (Spore Cloud sleepers, Puffball Bombardier). Guardian: no change, asked the owner what he sees. PUFF1-1 filed.
- Running: full suite again (runner now stops a test after 10 min; a hung test stalled the 09:22 run for 2 h); BAL24 ladder rebuild on the 11-12 lists (pools done, opt running); TESTFIX1 (tests that encode the old lists).
- Answered in chat: the lag summary, images and caching, Barrel Cactus is on The Pale Desert's list (and its fights 18-A-1, 18-A-6), balance status.

## 11-12 00:38-00:43: Owner notes (night batch: CACTI1, UI48, PERF3, PERF4, NET1, SKIR3; released 11-12 on the owner's "push")
- Done: Barrel Cactus (Dry, Thorns 2; placeholder art; tl/ta/id texts need a native read). Tutorial cards Carried on Maps 0-1 only; skirmish rewards as a grid; 1-3 Suggested cards per side map; side-map ‹ › arrows; No works on side maps and beats an admin add.
- Done: lists = the owner's picks under the limits (SKIR3; drop list `docs/balance/skir3/drop-list-2026-11-12.md`). Main road 140 -> 128 of 149 in band; side 60 -> 58 of 81.
- Done: fight lag (PERF3 + PERF4: played turn 1x 1433 -> about 1100-1200 ms CPU; no task over 100 ms at 1x; 4x still 1.5x its window). Network (NET1: no presence channel, cached card data, idle traffic about halved).
- Open: SKIR3-1..7, NET1-1..3 (NET1-1 needs "apply it").
- Follow-ups:
  - 225 reference decks were swapped to legal cards, not re-searched: re-run the ladder (BAL24) and ref5 on the 11-12 lists.
  - Tests that encode the old lists or decks: content2/3/4/10/11/12/17/19, listfix2, deck1, bal7 (23-5 breaks the carried one-copy rule), bal9 JJ28 / JJ7.
  - Barrel Cactus reads over budget at Map 14 (its pack): owner re-fit.
  - The owner's stored picks still hold the dropped cards: the Map cards window shows them over the limit until set to No.
  - Suite 11-12 (2144 s; 254 passed, 74 failed, 67 cached; 55 of the 74 already failed on 11-10). Fixed since: card-matrix (golden accepted, Barrel Cactus re-sampling, 0 failures), eng37, flair1, bp, en8, ui27. Still new: the PRO / BPRO / WPRO reference decks hold cards that left the lists (skill2, bal11-wk, bal21: re-search them), the ladder (bal24: rebuild running), gd2 GD-5, ui29 (the 11-07 pack plan; Gold now 60 with Barrel Cactus), reward-screens B4-B5 (passes on a quiet machine, fails under load since FIX11). fin2 hangs (killed at 10 min; also on 11-10).
  - TESTFIX1 (merged): 11 old-list tests follow the 11-12 lists. Left failing on purpose (data): 18 PRO decks illegal on the new lists (deck1; re-search running, tag 2026-11-12-skir3-maptrue, then bpro and pro_skirmishes --apply); Sea Bass in 3 baked ladder decks (content19; the ladder rebuild replaces them); House Cat (mo) and Armadillo Guard (mpd) back on their side lists by SKIR3 top-ups, though the owner cut them 11-01 (ask); identical lines Plains Zebra = Snowshoe Hare, Village Miller = Farm Dog (ask); no defender on Maps 3/10/11/15/16/17 (SKIR3-1).
  - PERF5: per-frame work (GSAP update, the snap guard, about 4 style passes a frame) is the next lag suspect; a real morph of the play view needs listener delegation first.

## 11-11: Package LISTFIX3 (merged on batch-1023e, not released)
- Done: the 12 cut cards are off the lists Claude's adds and suggestions had put them back on. 4 were the owner's cuts (Sphagnum Vole, Caiman Hatchling, Duckling, Phoenix Fledgling); 8 were Claude's own CONTENT10 cuts (11-05). New first-clear cards 5-2, 1-4, 7-2, 10-5; 31 road fights, 30 PRO decks, 11 PvP presets re-fitted. Main road 142 -> 140 of 149 in band (Map 16: 16-5, 16-6).
- Open: LISTFIX3-1..4 (rewards; cards that left play; Map 16's Dhole Runner; Caiman / Phoenix on lists the owner hasn't picked).
- Follow-ups:
  - CONTENT16's pack proposal predates the 11-11 lists: ui29 (4 proposal checks x 2 widths) and content16 (5 achievement cards now in packs, 3 over budget) fail.
  - en2: Ironclaw Fiddler over budget at Map 7 (SKIR1-3).
  - Done 11-11: BAL24's reference ladder rebuilt on the 11-11 lists (Maps 0-20: no Water Vole left; Map 22 keeps one older deck).
  - Done 11-11: the "Reference (Random)" set (`docs/balance/ref/ref5-prog.json`, the REF fights' default) rebuilt on the 11-11 lists; no cut card left; ref5 passes.
  - fix6 expects Lion's Mane Jelly to lead 4-5 (left play in LISTFIX3): update after LISTFIX3-2.
  - game-texts fails: 3 ui27-budget texts miss placeholders; 51 texts unused.
  - Done 11-11 (PRORS1): the 30 swapped PRO / BPRO / WPRO decks re-searched with SKIR1's tool: 23 replaced, 6 re-confirmed, 17-A-PRO-3 gone. The tool rebuilds a map's whole kind, so 28 other decks in those kinds were replaced too (old ones under `history`).
  - Seven listed cards have no source (enemy-only): Bloodworm, Glow-worm, Matamata, Mossmother Newt, Smuggler Slingrat, Pinecone Crossbill, Sand-flinger Antlion.
  - A PvP stranger deck in `bramblewood-ghosts.js` holds Stag Knight.

## 11-11 00:06-00:19: Owner notes (shipped in the 11-11 release, owner 11:38 "Release when ready")
| # | Note | Package |
|---|---|---|
| 1 | Pack-opening pencil covers the ×N badge; merchant menu after a sale; Codex Create card button | done UI46 |
| 2 | Map 0 Carried = tutorial cards; skill count reads Yes only; Carried bugs; Add card button | done UI47 (+ Export picks writes admin adds as yes) |
| 3 | Effects lag on the MacBook | done PERF2 (PERF2-1 open) |
| 4 | Ponytail for code and game text | done: `docs/workflows/code-quality.md`, GUIDE1 |
| 5 | Free hosting and tester sites, by type, with Discord | done: `docs/launch-sites-2026-11-11.md` |
| 6 | Art follows the creature's true body plan | done: `docs/style-guideline.md` |
| 7 | Moon Jelly Map 4, Field Vole Map 5, Crocodile Ambusher Map 6; new Sea Bass for Map 10 | done CONTENT19 (CONTENT19-1 open); Sea Bass art still needed |
| 8 | Yes suggestions for Maps 11-20 and submaps | done THEME8 (THEME8-1/2 open) |
| 9 | (00:09) Electron option (1); more VFX ideas; skills audit, under 80 by Map 20 | done DESK2 (DESK2-1..4), LAB3, SKILL9 (SKILL9-1..10) |
| 10 | (00:16) Redo deck optimisations, update all skirmishes (no Stone before Map 21, lumber mix, admin adds on Maps 0-11) | done SKIR1 + SKIR2: main 142/149 in band (SKIR1-1..6, 8; SKIR2-1..4 open) |
| 11 | (00:16) Reference win rates labelled for admins; 100 reference decks per map with variance | done REF6 (REF6-1..3 open); re-measure on the SKIR2 decks runs after the release |
| 12 | (00:19) Specialist .md files and token savings | done GUIDE1, TOOLS1 (GUIDE1-1 open) |

## 11-11: Package CONTENT19 (shipped in the 11-11 release)
- Done (owner: "Add a new card, Sea Bass for Map 10"): the Sea Bass (Common 3/6, 1 Lumber, Wait 1; Tide, Wave 1, Swarm (Fish); types Coral Reef + Fish) is on Map 10's list (Coral Current, main map m7), a basic-pack card of Pack 2; name and flavour in the 12 packs. Skirmish decks untouched (a later package rebuilds them).
- Art needed: **Sea Bass** card art (the game shows 🐟 until then). Prompt with the fish body plan in `docs/art-style-prompts.md` (CONTENT19); run on the owner's computer, then the pixel pass at 128 px.
- Notes for the owner: THEME8's 3/7 is over the game's budget at the Map 7 term a Pack 2 card is priced at (21.78 > 21.5), so Health 7 -> 6 (3/6 reads 20.78 of 21.5). Swarm (Fish) counts Types, so the card lists Fish; on Map 10's list only Parrotfish, Great Barracuda, Electric Ray and Reef Shark are Fish-typed (Clownfish Scout, Riptide Eel and Coral Reef Shark are not).

## 11-10 09:26-10:33: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Release the batch | done 09:40 (main 09a7b709, hub v238) |
| 2 | Field effects per map, as a list to copy | sent (map-field-effects-2026-11-10.tsv, read from the game) |
| 3 | (09:51) Map cards: grey out a card showing No | UI43 |
| 4 | (09:52) Thistlewood carries the tutorial's cards | UI43 (20 cards, pill Tutorial / Map 0) |
| 5 | (10:15) Big decisions only; Claude answers the rest | BAL35-1 a, 20-9 keeps its Titans (Claude) |
| 6 | (10:33) a: the 14 unreachable fights get weaker cards from the owner (Tide cards for 5-A-2): Pebble Beach 2-1, 2-2; Savanna 14-1, 14-3, 14-5, 14-6; The Canopy 14-A-1, 14-A-3; Basalt Foundry 19-A-3, 19-A-7, 19-A-8; Old Bramble 0-B-1, 0-B-2; Hermit Row 2-3; The Glimmer Depths 8-A-3 (Sky Ambush cards, BAL40-1) | owner flags Yes in Map cards, then Claude folds and retunes |
| 7 | (10:33) The hub keeps only the decisions still open; release when all done | HUB: hub shows YET only |
| 8 | (11:31) Theme = name and art, not skills; 2-3 skills strictly | ENG42 (boon themes by taxonomy, running); project-state |
| 9 | (11:57) Side maps are tuned later, main maps only now; thematic cards for side maps can start | BAL41 cut to The Kelp Mangroves + Wolfsbane Tundra; DES3 (side-map thematic cards) |

## 11-09 23:05: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | 22 decisions answered (ENG34-36, CONTENT17, ENG35, BAL25-26, BAL32, UI39) | decisions.json |
| 2 | ENG35-2 fuse Delivery pair, Arrow + Bolts (not Evolute, not Supreme); ENG35-4 bramble as a shot parameter; ENG35-3 b | ENG39 (running) |
| 3 | ENG36-1 Hoard +N/+N per 3 Lumber (Stone per 2, Metal per 1), re-check budgets; ENG36-3 Log Wall 0/6 at Level 10; ENG34-1 b (ranged swing carries ranged effects only, Reach is melee); ENG34-3 c Fletcher arrows only | ENG40 (after ENG39) |
| 4 | (23:07) "Flora are not elementals! We haven't designed a nature elemental yet." 7 plant cards carry species Elemental (Ent, Bramble Sprout, Thornvine Lasher, Elder Willow, Strangler Vine, Cypress Root Lurker, Pinecone Sapper) | ENG40: species Plant |
| 5 | BAL25-1: advanced opponents use the deck that maximises power (20 top-40% cards) | BAL34 |
| 6 | BAL26-1 b: owner swaps Wolf Spider Mother out of the Map 10-11 reference, then Claude re-tunes | owner |
| 7 | CONTENT17-4: about 1 in 5-6 ranged on Maps 21-40 | design note |
| 8 | Solve the remaining decisions | DES2-2 a, UI41-1 a (Claude); none open |

## 11-09 21:36: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Map cards: keep the proposed concept cards; 7 cards a row; no obvious faction cards; dark-mode number boxes | UI41 (running) |
| 2 | UI39-1 a, with the Cut / Keep emojis on Yes / No; UI39-2 a; UI38-3 a | UI41 (running) |
| 3 | Owner asks: how many NEW! a map? | decision UI41-1 (Claude: 10 at Maps 0-2, 8 at Maps 3-20) |
| 4 | Owner asks: are flags permanent, or export? | answered: saved in the browser and, signed in as admin, to the cloud; Claude folds them into the map lists when asked |
| 5 | ENG37-1 b; rule: never prioritised targeting, always random | ENG38 (running) |
| 6 | Claude decides the rest (66 delegated; DES2-2 renames left open) | BAL33 running (BAL28-1 a, BAL28-2 b, ENG32-2 c measure). Queued: CONTENT19 (FIX10-1 a Cormorant 3/6, CONTENT16-1..4), ENG39 (ENG33-1 a Smelly, DES2-3 a skill merges), UI42 (BAL25-3 a For its budget, UI34-1 a Codex counters), BAL34 (UI27-4 a one skill count) |
| 7 | Keep the sims running | BAL31 segments in the background |
| 8 | (22:48) Map cards: every card defaults to No; owner clicks Yes. Carried then counts only Yes flags (replaces UI37-1) | UI42 (running) |

## 11-09 16:35: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Thematic Recommendation and "Keyword of the map" cards: same full-card format as the list groups | UI40 |
| 2 | Owner asks: is Maybe fused with Chosen? | answered: yes since UI38/UI39 (Maybe cards sit in NEW! / Carried with a Maybe pill) |
| 3 | Update this and push all | ✅ released 4093e677, hub v237 |
| 4 | Push / deploy before the full test suite; tests run off the critical path; never let the machine idle | rule (CLAUDE.md) |

## 11-09 10:17: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Combine Prospects and Lists into one view: pick from there, full card view, not pills | UI39 ✅ merged (decisions UI39-1/2) |
| 2 | Owner asks: is it dynamic (a change on an earlier map changes card statuses on later maps)? | answered: yes (rule UI37-1) |

## 11-09 03:55: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Map cards Prospects, as written: main view = NEW! cards plus proposed NEW! cards (30+ a map), and proposed Carried cards (20+ a map), shown together. A bigger pool to pick from before designing skills, so the skill spread isn't skewed (e.g. too many crocodiles) | UI38 ✅ merged (decisions UI38-1/2/3) |
| 2 | Don't show the submap (side-map) section | UI38 ✅ merged |
| 3 | BAL31-1 ok, BAL31-2 ok; BAL31-3: enabler price = gain with partner x chance the partner is in the deck (Brittle 5.0 x 5% = 0.25) | BAL32 ✅ merged (800-fight data; decisions BAL32-1/2/3) |

## 11-08 17:22: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Map cards: show every prospective card for the map (not submap cards): NEW! first, then Carried; includes Claude's recommended cards | UI37 ✅ released 11-08 |
| 2 | A yes/no pill toggle per card, with counts against the unique-card target, for NEW! and Carried ("I flagged 5 new and 7 carried - great!") | UI37 ✅ released 11-08 (targets THEME6-1, editable) |
| 3 | Dynamic: loading a map knows every flag made so far, so NEW! reflects earlier flags | UI37 ✅ released 11-08 (rule UI37-1) |
| 4 | Owner asks: export, or can Claude read the results from the db? | UI37 ✅ answered: both. Flags save in the browser and, signed in as admin, in the db (card_overrides `__cfg:map-picks:<map>`); Export picks gives a file too |
| 5 | Push (release) when done, with everything so far | ✅ released 779d6573, hub v236 |
| 6 | BAL29-1: update power level and N now (apply prices, no refit). BAL29-2: a. ENG37-2: Reach price 1. Bulwark: Claude estimates | BAL30 ✅ released |
| 7 | Tournament: report the weakest decks too, not only the strongest (each deck assumed the most optimised its sim could build) | coordinator |
| 8 | Keep skill runs going when idle; more variants (OnHit + effects). Goal: one simple budget per skill, no pairwise. Test: cards with N just over 30 carrying any two skills, for each combination | BAL31 ✅ measured (decisions BAL31-1/2/3); phase 4 and on-hit 800 running |

## 11-08 10:52: Owner notes (with the Codex skill-distribution draft, `docs/design/skill-distribution-codex-draft-2026-11-08.md`)
| # | Note | Package |
|---|---|---|
| 6 | Sonar → Echolocation (name) | UI35 |
| 7 | NEW! is per skill family: Diurnal of any parameter is one skill. A new parameter use of a known skill gets a purple label, not NEW! | UI35 |
| 8 | BAL27-1: also make a canopy-themed bramble that strengthens savanna or canopy units | CONTENT18, then BAL28 |
| 9 | Minor skills that never count toward a map's 2-3 signatures: Flying, Diurnal, Tide, Salt… | UI35 (count), DES2 |
| 10 | DES1-1: main maps first; side maps later | DES2 |
| 11 | DES1-2: a map's signature = its 2-3 new skills, each on 2+ cards | DES2 |
| 12 | DES1-3: no shooters onto maps yet; make shooter cards, at least one per element (reuse unused cards). The Reach card is confirmed | CONTENT18 |
| 13 | Achievements page: an obvious "Card Rewards" filter showing every achievement that gives a card | UI36 |
| 14 | Star paths: about one card unlock per star path, Starpath-only cards, Epic and above | CONTENT18 + UI36 |
| 15 | Maps 0-20 card names simple, common animals first (no "Pyrenean …"); complex/armed animals later; some non-faction cards may hold a primitive item (a monkey with a belt of bones) | DES2 (rename list) |
| 16 | Kelp Mangroves: a Pressure skill (owner idea: +1 pressure, each rise deals 2 piercing to all units and gives everyone 1 Armor; enhanced in deep water, not required) | DES2 |
| 17 | Ideas: Glide; Height (low atmosphere, below sea level); extremophile maps (acid, poison, heat each turn unless off the vents); Space as a secret map | roadmap |
| 18 | Morel Hollow: a witchdoctor on an unexpected animal | DES2 |
| 19 | Regeneration → Regenerate (name) | UI35 |
| 20 | Healing → Heal (name) | UI35 |
| 21 | Bandage: removes Vulnerable and Bleed. Halve-attack / double-damage skills are for later maps. Skill list has duplicates (many-units-on-field vs many-deaths skills): audit | DES2 |
| 22 | Map cards skill list: also a "Codex sugg." pill (from the Codex draft), next to Claude sugg. and Sugg. Intro | UI35 |
| 23 | (11:03) Armoured Shield: a unit Shield that also gives Armor while the Shield lasts. Built as a Shield parameter (`shield: {v: N, armor: M}`) | ENG37 |
| 24 | (11:03) Retreat into the shell: after it attacks, +2 Armor until the round ends (so a foe that strikes first meets no Armor). Built as a Shell parameter (Shell today: +N Armor when first hit each round) | ENG37 |

## 11-08 09:27: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Reach: can attack adjacent opposing units and always does so rather than hit the Bramble; Flying can't dodge it (counts as Flying level 1, so a match stays 50%). New wooden-spear animal with Reach in Gannet Cliffs | ENG37 |
| 2 | Map cards: one skills section (main + recommended together); pills tell them apart; hover explains the skill | UI35 |
| 3 | Deck editor: a second, compact view (circle + label + "x N"), like the Map cards tiles; skirmish rewards' "Recommended by Claude" becomes "Thematic Recommendation" in the same compact look | UI35 |
| 4 | Pack cards: the 📦 Pack editor (UI29) opens from the Shop and the map's 🚨 admin bar; add a 📦 Packs button below 🃏 Map cards | UI35 |
| 5 | Map redesign principle: each main map has 2-3 signature skills (1-2 from Map 10), a few minor one-offs (like Thanatosis), and basics (guardians, ranged, quick attackers). Per-map analysis and proposal | DES1 |
| 6 | NEW! counts the main map progression only (side maps don't count): Sunken Hollow's Bloom should be NEW! | UI35 |
| 7 | BAL27-1: canopy-themed fields, rain allowed; plain bramble, then retune The Canopy | BAL28 (after ENG37) |
| 8 | BAL27-2: owner changes those fights; show the win-rate % on the SK and WK fight details | UI35 |
| 9 | BAL27-3: owner retunes Gatorback Swamp himself | owner |

## 11-08: Package CONTENT18 (on its branch, not released)
- Done (owner 10:52 rows 8, 12, 14; 09:27 row 7): nine shooters, one per element, on no map list (five existing unused, four new Commons); one Starpath-only card mark on each Wildpaths trail (Thistle Baron, Ironmaw Warwolf, new Bumblebee Queen); the Canopy Bower (Rainforest / Savanna +1/+2) defended in The Canopy's five fights, fields still canopy ones.
- Owner calls open: CONTENT18-1 (the shooters), CONTENT18-2 (star paths = Wildpaths?), CONTENT18-3 (the Bower's numbers). Next: BAL28 retunes The Canopy (all five fights under band at 40 games); art for the five cards and the bramble.

## 11-08: Package ENG37 (on its branch, not released)
- Done (owner 09:27 row 1; 10:52 rows 23-24): Reach strikes an enemy in the lane beside it instead of the bramble (less Health first) and counts as Flying 1 as an attacker; the Cormorant (Common 3/7 Reach) on the Gannet Cliffs list, art prompt ready; Armoured Shield (`shield: {v, armor}`) and Shell after attacking (`shell: {v, when: "afterAttack"}`) with editor rows, texts, prices.
- Owner calls open: ENG37-1 (which neighbour), ENG37-2 (Reach price after the rework), ENG37-3 (the Cormorant), ENG37-4 (Shell after attacking: name), ENG37-5 (Armoured Shield: whose Shield). Next: the Cormorant's art on the owner's computer; BAL28 after this.

## 11-08: Package UI35 (on its branch, not released)
- Done (owner 09:27 rows 2, 3, 4, 6, 8): one Map cards skills list (Main, Counters, recommendations; pills tell them apart; Others stay a group), NEW! on the main progression only (Bloom on Sunken Hollow) with an "N new" count, Thematic Recommendation, the deck editor's Full art / Compact switch, 📦 Packs under 🃏 Map cards, the Map reference win % on the N-SK / N-WK details.
- Owner calls open: UI35-1 (Other skills separate or merged), UI35-2 (NEW! counts above 2-3 per map: a guide for DES1), UI35-3 (what the Compact pool's x N says).

## 11-07: Package UI34 (on its branch, not released)
- Done (owner 23:49): Counters group in the Map cards window's skills section (up to 8, ranked by map cards answered, hover says which and why), `canonical/skill-counters.json`, the blue group up to 15, Counters column in the workbook. Open: decision UI34-1 (the Codex's old counter list); the `uncertain` entries of the table want an engine proof each when someone has time.

## 11-07: Package UI33 (on its branch, not released)
- Done (owner 23:05): the Codex page turn is a full turn (old page to the slice, new page opens out on the back of the leaf; both ways; one-page layout folds and opens at the spine). Done (owner 23:22): custom triggers get a gloss row in the card hover and detail; Heron's exile-on-death line shows.
- Next: owner to look at the turn on a real device (440 ms; say if it should be slower).

## 11-07: Package BAL25 (on its branch, not released)
- Done (owner 09:47 #4-#6, 10:25 #5): card power v3 (`tools/card_balance.js --v3`): Maps 0-20 cards, 400 games, random day/night and fields, Lumber in the filler, advanced mix (median 47), Faction-Starter (balance only), "for its budget" per card in the report and the build (CARD_POWER.fb).
- Owner calls open: BAL25-1 (advanced mix), BAL25-2 (Faction-Starter scope), BAL25-3 (show "for its budget"; Lumber 2+ reads low).
- Next: a UI package to show "for its budget" if BAL25-3 says so; re-run `--v3 --resume` after card retunes (about 2 hours on 2 cores).

## 11-07: Package BAL26 (on its branch, not released)
- Done: Eyrie Heights' drop traced to ENG32's Brood (the Map 10-11 reference's Wolf Spider Mother brood lost Swarm); Guardian and Dive changed nothing there (`docs/balance/bal26/eyrie-ab-2026-11-07.json`).
- Done: 23 road fights retuned with BAL21's tuner (two rounds); road 133 -> 151 in band, 150 -> 164 within 10, 27 -> 22 beyond 20. Tournament complete (15 flags); pro_ease `--kind all` re-run (new: 20-PRO-1 at 95%, 20-SK TOO WEAK).
- Owner calls open: BAL26-1 (keep the weaker reference / swap Wolf Spider Mother out / re-price Brood), BAL26-2 (8 more fights their list cannot fix).
- Next: the fights in BAL21-1 / BAL26-2 once the owner re-tunes cards or lists; Map 5 once its edit lands.

## 11-07: Package HUB4 (on its branch, not released)
- Hub page 16.2 MB to 5.7 MB: search index and 40 lazy tabs moved to files beside `index.html` (`search-index.json`, `lazy/`); the build check now fails above 15.0 MB and serves the page over localhost. Every tab, the Library sub-tabs, search and a search jump were clicked through (screens in `docs/screens/hub4/`).
- Open: publish the hub (coordinator): send `index.html`, `search-index.json`, `lazy/*` and the other files that changed. `playground.html` and some `img/*.webp` the Lab or Library iframes ask for were already missing (404), not caused by this.

## 11-07: Package ENG33 (on its branch, not released)
- Done (owner 10:25 #9): Poison N reads Venomous N, counters Venom, damage type Venomous (☠ kept; key `poison` kept, docs/project-state.md); the old Venomous retired, its four cards on Venomous N (Platypus Spur, Water Shrew, Banded Sea Krait, Giant Water Bug); Poison Bolt reads Venom Spit; new Poisonous N (killer or devourer gets N Venom), on no card.
- Done (#12): Thanatosis (plays dead once, up next round at 1 Health) on Slow Worm, Grass Snake, Phoenix Mushrooms; Undead stays on Cinder Skeleton and Ember Revenant and now also makes heals hurt.
- Done (#10): Bulwark N raises N Log Walls (0/8, Guardian); art prompt in docs/art-style-prompts.md. (#6): Timbered / Bedrock / Forged / Last Stand: Gives Stat bonus or Skills in the editor; icons 🪵🪵 🪨🪨 🔩🔩.
- Owner calls open: ENG33-1 (Smelly: a / b / c), ENG33-2 (Undead keeps its comeback), ENG33-3 (Thanatosis details), ENG33-4 (budget moves, no re-fit).
- Next: Smelly once ENG33-1 is answered; Log Wall art.

## 11-07 20:58-23:49: Owner notes
| # | Item | Package |
|---|---|---|
| 1 | Fuse skill variants into one skill with parameters (Almanac number / grant ...); workbook one row per skill with Parameters; card tooltip column | ENG35 (running); tooltip column done |
| 2 | Workbook: list map cards on Maps | done (tools/export_workbook_2026_11_07.py) |
| 3 | Map cards window skill tiles: one line emoji + name; hover tooltip with what it does and its parameters (default, stat version, ability version) | ENG35 (running) |
| 4 | Dropdowns: type a letter to jump to options starting with it (don't split the list) | done |
| 5 | Combined emoji pips stacked (later emoji ~45% over the earlier) | done |
| 6 | Resistance / Weakness / Immune choices for every token and status (Venom, Bleed, Sleep, Stun, Freeze, Blind, Daunt ...). Resistance halves it: a status chance becomes half (a 50% one becomes 0%), Venom resistance = half Venom damage | ENG36, after ENG35 (both edit the engine and the editor) |
| 7 | Summons come out at the summoner's level (Bulwark at Level 10: Log Wall 0/5): every summoned token scales with its summoner's level | ENG36, after ENG35 |
| 8 | Thanatosis rework: the unit doesn't die; it lies greyed out for a turn (on the floor, into its shadow) and attacks pass through to the bramble (a random-target arrow still hits it); at the start of the next turn it floats back up at 1 HP, keeps its max HP, Attack and skills, Thanatosis greyed out (used) | ENG36, after ENG35 |
| 9 | Codex page turn: the vertical slice opens out into the new page, carrying the new page's content | UI33 (running) |
| 10 | New skill Constrict: an advanced Strangle; the target can't do anything (no attack, no skills, no moving) while Constricted, plus Strangle's squeeze damage. Strangle and Constrict also become custom actions (not only on-hit), so a fairer card can Constrict on play | ENG36, after ENG35 |
| 11 | Hoard (and similar per-resource skills) phrased the other way: N = the +N/+N it gains per resource held (today Hoard N = +1 Attack per N Lumber). Cards today: Tax Collector Teal Hoard 1, Magnate Duck Hoard 3; their new values are the owner's call (decision) | ENG36, after ENG35 |
| 12 | Map cards window: more recommended skills per map, especially skills that counter that map's cards (its enemy decks' skills and types: e.g. many flyers → Anti-air, Venom-heavy → Venom resistance / cures, Armor → Pierce). A canonical counter table (skill → what it counters) feeding the recommendations | UI34, after ENG35 (same window) |

## 11-07 18:53-19:11: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Battle log: raw "en20Dry." / "en20Soak." per unit; one line per field effect | UI32: done (other kinds with no line now print nothing) |
| 2 | Venomous hit that does no damage floats "0": show the Venom added | UI32: done (☠N = stacks added by that hit) |
| 3 | Venom pip: keep numberless, tooltip says how many tokens | UI32: done |
| 4 | Card hover lists every counter | UI32: done |
| 5 | Power badge: marker when the card was edited since the run | UI32: done (^ ^^ v vv ~) |
| 6 | Map cards tile not refreshed after Save | UI32: done (UI27's refresh only covered Previous / Next visits) |
| 7 | "Skills on these cards": Main / Other / Recommended groups, live refresh | UI32: done; Sugg. Intro pill only outside the main group (owner to confirm) |
| 8 | Rain at medium / low looks like a flat stripe pattern: random particles, lower opacity | UI32: done (CSS layers, high unchanged) |

## 11-07 10:25: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Vercel: over 75% of the free tier's CDN requests used | done 11-07: assets cached 7 days (vercel.json; links carry content hashes); releases once per batch again (445 deploys to main in 7 days) |
| 2 | Launch item: user metrics, card metrics and similarity matrices (cosine similarity; rating = number of copies put in decks) | alpha checklist P9 |
| 3 | Daunt: say in its text that every landed hit applies it | UI31: done |
| 4 | Pip centring: Shell's pip off-centre; Shield and Tide pips up 0.5-1 px; one table of per-emoji offsets; Shell activating shows a turtling 🐢 on the card with an armour-up sound | UI31: done (EMOJI_NUDGE table; Shell pop-up reuses the shellUp cue) |
| 5 | New rarity Faction-Starter (balance only, no player impact): starts at Level 0, weaker | BAL25 ✅ done (on its branch; scope BAL25-2) |
| 6 | Timbered and related skills: choose stat bonuses OR skill bonuses in the editor; Timbered's logo two stacked logs (same idea for the related skills) | ENG33 ✅ done (on its branch) |
| 7 | Gold "?" for skills learnt at a higher level: built in ENG28 (hover, tooltip "Learnt at a higher level") | answered 11-07; UI31: also on the Map cards window skill tiles (was missing there) |
| 8 | Animals: Slow Loris, Solenodon (rare venomous mammals) | docs/card-ideas.md |
| 9 | Rename: Poison -> Venomous (tokens Venom, damage type venomous, same emoji); the old Venomous skill goes; new Poisonous = venom tokens on whoever kills or devours it; other poison skills keep, referring to venom | ENG33 ✅ done (on its branch) |
| 10 | Bulwark N (default 1) summons N log-wall constructs (medieval palisade, not a literal shield); art prompt for the construct | ENG33 ✅ done (on its branch) |
| 11 | Frozen: play the freeze once when frozen and the reverse when unfrozen; frozen again while frozen: only a short blue fade in and out (1 s) | UI31: done |
| 12 | Undead on non-undead animals means "revives once": rename it (owner suggests Thanatosis: no death trigger; at 0 Health it resets to 1 at the start of the next turn, once). Undead stays for real undead (Map 70+): heals and cures hurt, greyed Health | ENG33 ✅ done (on its branch) |
| 13 | New skill Smelly (smell wards off predators): effect to propose | ENG33 (proposal: ENG33-1) |
| 14 | Crunch: skill idea, effect not decided | docs/card-ideas.md |
| 15 | Bluff (grass snake): skill idea, maybe provokes an enemy reaction | docs/card-ideas.md |
## 11-07: Package ENG32 (on its branch, not released)
| # | Item | Status |
|---|---|---|
| 1 | Dive: strikes the unit opposite (none: the bramble); plain = Attack, Dive N = + N; the dived unit blocks nothing; three looks (raised / lowered blue / on the ground, tilted) | done; ENG32-1 (dives only with a unit opposite), ENG32-2 (price) |
| 2 | Brood: 1/1 copies with every skill but Brood, no Swarm | done; ENG32-3 |
| 3 | Preternatural: stated, not built (docs/project-state.md) | done |
| 4 | Follow-up (UI): the card editor's Dive field is a number from 1, so plain Dive (true) can only be set in data; a "plain / N" choice belongs to the next editor package | open |

## 11-07 09:47: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Changing a setting shows 3 toasts; one per change, for every setting | UI30: done |
| 2 | Poison and Bleed pips: no numbers, show the tick down; only 1 -> 0 makes the (greyed) pip pop out | UI30: done |
| 3 | The quake line across a defeated bramble: shorter, centred | UI30: done |
| 4 | Card power: 4x the games next run (noisy); measure under random field effects (the test is always day today, so Diurnal reads strong) | BAL25 ✅ done (on its branch) |
| 5 | Power vs budget: rarity and map raise N; show power for its budget so no mental sums (owner idea: -0.5 x N by rarity); check high-Lumber cards are tested fairly | BAL25 ✅ done (on its branch) |
| 6 | Lumber and resource cards depend on deck design: keep each test deck roughly balanced with some Lumber-costed cards | BAL25 ✅ done (on its branch) |
| 7 | Tribe Delivery's context pip: one 📦 only | UI30: done |
| 8 | Timbered and Undead in Thistlewood's skills: from Slow Worm (Undead) and Woodcock Lookout (Timbered) | answered 11-07 |
| 9 | Achievement cards: show the card in the middle of the screen on claim; "Claim all" shows all cards one by one | UI27 |
| 10 | Codex page flip: the animation sits below the book (offset); 15% faster | UI30: done |
| 11 | Dive reworked: strikes the opposing enemy (no enemy: the bramble), optional N = bonus damage; while dived, the opposing enemy can hit your bramble; three forms (Flying + Dive raised higher, Tide + Dive lowered and bluer with a shifting gradient, plain Dive on the ground with its shadow, tilted -5/-3/3/5 degrees) | ENG32 |
| 12 | Skill-count warning: in the skill section, only when the two-skill rule is breached; Tide, Flying, Diurnal, Nocturnal, Purblind etc. count 0.5 | UI27 |
| 13 | New skill Preternatural: name only for now (effect to be decided) | ENG32 (stated, not built) |
| 14 | Poison Barbs icon 🌵☠️ | UI30: done |
| 15 | Brood: no Swarm; summons a 1/1 copy of the parent without Brood | ENG32 |
| 16 | Map cards window: a "Sugg. Intro" pill on skills thematic to introduce at that map; every main map at least one (sub-maps not needed) | UI30: done |
| 10 | Codex page flip: the animation sits below the book (offset); 15% faster | UI30 |
| 11 | Dive reworked: strikes the opposing enemy (no enemy: the bramble), optional N = bonus damage; while dived, the opposing enemy can hit your bramble; three forms (Flying + Dive raised higher, Tide + Dive lowered and bluer with a shifting gradient, plain Dive on the ground with its shadow, tilted -5/-3/3/5 degrees) | ENG32 ✅ (on its branch) |
| 12 | Skill-count warning: in the skill section, only when the two-skill rule is breached; Tide, Flying, Diurnal, Nocturnal, Purblind etc. count 0.5 | UI27 |
| 13 | New skill Preternatural: name only for now (effect to be decided) | ENG32 ✅ (stated, not built) |
| 14 | Poison Barbs icon 🌵☠️ | UI30 |
| 15 | Brood: no Swarm; summons a 1/1 copy of the parent without Brood | ENG32 ✅ (on its branch) |
| 16 | Map cards window: a "Sugg. Intro" pill on skills thematic to introduce at that map; every main map at least one (sub-maps not needed) | UI30 |

## 11-07 09:00-09:10: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Map cards window: power badge on each card, more compact chrome, "Cut" as its emoji only; picks note as a button tooltip; add-special button in the Special section; recommendation tiles skip present skills, grey tiles + "Suggested" pill for skills only at a higher level / hidden; top buttons closer to the subtitle | UI28 |
| 2 | Card editor Previous / Next (Codex order, or the map's cards) | UI27 |
| 3 | Pack editor window like Map cards: every pack + Starter, Base, Otters, Hummingbirds; opened from the Shop (📦 on each pack, a Starter · Base · Factions button) and from the map's 🚨 admin bar | UI29 (after UI28) |
| 4 | Ponytail code review once the current list is done | REVIEW (last) |
| 5 | Bramble levelling (ENG27-5): starting bramble Level 0, levelled in the Forge; Level 1 skills at Level 1; major stat steps at 5, 10, 15, 20; skill values rise per skill; resources at most +2 Lumber; flat bonuses don't scale with units | ENG31 (after ENG30) |
| 6 | ENG27-7: Inspiring 1 costs 3 | done 11-07 (skill-costs.json) |
| 7 | ENG27-10: pick two maps whose bosses unlock Whetstone Rise and Mossbed Hollow | ENG31 |
| 8 | BAL21-1/2: leave those fights and PRO decks; admin pills on fights: "TOO WEAK" on N-SK when the map's PRO decks are too easy, "TOO STRONG" on N-WK when its weak decks are too strong | BAL24 |
| 9 | Pack plan: each pack roughly holds its zone's cards (Maps 0-7, 8-15, 16-20 with their sub-maps), plus up to 20 recommended basic, thematic build-up cards; every card gets a source: pack-unique, skirmish-unique (never in packs), achievement-only; then achievement cards get a 5% upgrade discount tag | CONTENT16 (proposal), UI29 shows it |

## 11-07 08:54: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | New skills Consecration (makes Exalted ground) and Desecration (makes Cursed ground); they cancel each other; for Map 70+ only | ENG30 (on no card): done |
| 2 | Blind: the sunglasses top pip glows while the unit attacks (it attacks "blindly") | ENG30 (UI): done |
| 3 | Effort of an Electron build kept in step automatically, and a Steam demo | answered in chat 11-07 |
| 4 | Victory flash: weaker, behind the victory window; tinted by context (darker in darkness etc.) | UI27 ✅ done (on its branch) |
| 5 | Update loop: after pressing Update the game still asks to update; a refresh fixed it | UI27 ✅ done (on its branch) |
| 6-7, 9-11 | CONTENT14-1 a, CONTENT14-2 a, CONTENT13-1 a, BAL21-1 a, BAL21-2 (drop every too-easy PRO deck), BAL21-3 (simulated ladder), BAL21-4 a, UI25-1 (un-gate) | recorded in decisions.json |
| 8 | A card for each faction that grows stronger while the leader is present (like the stoat) | CONTENT15 |
| 9b | Remove every too-easy PRO deck; few distinct strong decks is an amber flag | BAL24 |
| 9c | Ladder decks by simulation: 100 (or 10) simulated players win packs and rewards on the road, each gets an optimised deck | BAL24 |
| 11 | Un-gate the 17 skills on cards owned before their unlock map (UI25-1 b) | UI27 |
| 12 | No card notice (results chip, toast) until the player sees the card, e.g. when claiming the achievement | UI27 |
| 13 | Remove the blindfold sight look; the shut-eye blink plays with a 50% chance | ENG30 (UI): done |
| 15 | No effects or sounds while the tab is out of focus (they pile up and play at once on return) | UI27 |
| 16 | Editor budget box: "Within budget, B = 13.8 < 16.2 = N"; formula on hover; A/H, B, S symbols; no "skills" word; Base level dropdown (locked) after Rarity; a skill-points row after custom triggers (2.5 + 5.0 + 3.5^2 = ... = S, each skill in its own formula type) | UI27 |

| 11 | Un-gate the 17 skills on cards owned before their unlock map (UI25-1 b) | UI27 ✅ done (on its branch) |
| 12 | No card notice (results chip, toast) until the player sees the card, e.g. when claiming the achievement | UI27 ✅ done (on its branch) |
| 13 | Remove the blindfold sight look; the shut-eye blink plays with a 50% chance | ENG30 (UI) |
| 15 | No effects or sounds while the tab is out of focus (they pile up and play at once on return) | UI27 ✅ done (on its branch) |
| 16 | Editor budget box: "Within budget, B = 13.8 < 16.2 = N"; formula on hover; A/H, B, S symbols; no "skills" word; Base level dropdown (locked) after Rarity; a skill-points row after custom triggers (2.5 + 5.0 + 3.5^2 = ... = S, each skill in its own formula type) | UI27 ✅ done (on its branch) |
| 17 | Card editor: Previous / Next to the neighbouring card (Codex order, Map cards order) (owner 09:01) | UI27 ✅ done (on its branch) |
| 18 | Achievement card reveal in the middle of the screen; Claim all reveals every card in one sequence, then one message (owner 09:47 note 9) | UI27 ✅ done (on its branch) |
| 19 | Two-skill warning in the skill section, only when broken; a skill 1, a light one 0.5; "Over the two-skill limit (2.5)", sum on hover (owner 09:47 note 12) | UI27 ✅ done (on its branch) |

## 11-07: Package UI27 (on its branch, not released)
- Done (owner 08:54): 4) the end-of-fight light (the darkness lifting) behind the results window, weaker, tinted by darkness level, night, dusk, heatwave, frost, rain / fog; 5) Update loop: cause, `version.json` and `index.html` from different builds on main (8 of the last 30 commits); Update now loads a cache-busted URL and does not ask twice for one build; the test checks the pair; 11) skills on cards owned before their unlock map un-gated (16 skills; Sonar / Keen Sense keep ENG28's gate unless owned); 12) no "cards to claim" chip, the cards show on Claim, then "N cards added"; 15) no effects or sound cues while the tab is hidden (and 0.6 s after); 16) editor budget box: "Within budget, B = x < y = N", B and Product lines with formulas on hover, Base level box, skill points row.
- Done (owner 09:01): 17) Previous / Next in the card editor (Codex order, Map cards order; ← / →; unsaved changes ask on the page).
- Done (owner 09:47): 18) one claim reveals its cards centred (the won-card reveal); Claim all reveals all its cards in one sequence, then one "N cards added". 19) the two-skill warning sits in the skill section, only when over 2 (a skill 1, a light one 0.5), sum on hover.
- Owner calls open: UI27-1 (check the build stamp pair before a push), UI27-2 (the budget heading compares B, not Base), UI27-3 (Frostbite, Fire Arrow, Molting, Stem stay "?": their early cards can't be owned), UI27-4 (move the half-count two-skill rule into bramblewood-budget.js).
- Next: nothing queued.

## 11-07: Package BAL24 (on its branch, not released)
- Done (owner BAL21-3): the reference ladder of Maps 0-20 and their side maps is now 10 simulated players a map: each walks the road with the game's rewards and real pack odds (collections differ by the draws), then `deckopt --mode prog` builds that player's best deck. Tool `tools/bal24/ladder_sim_2026_11_07.js`; spread at K = 10: median SD 6.6 points, SE of the mean 2.1 (max 5.1, Glass Dunes), so 10 is enough. Maps 21-24 keep BAL13's ladder.
- Done (BAL21-2): Admin's map shows TOO WEAK on 2-B-SK, 7-SK, 20-A-SK (a PRO deck the Map reference beats over 85%) and TOO STRONG on 2-WK, 14-A-WK (a weak deck it beats under 50%); Admin's skirmish details show "PRO decks win X% vs your reference decks", 15-30% band. Data: `docs/balance/pro-ease-bal24.json`.
- Open: BAL24-1 (the N-WK threshold, 50%). Only 7 of 36 N-SK fights sit in the 15-30% band against the new ladder (most PRO decks win more); 4 of 35 N-WK.
- Next: the BAL13 summary (`tools/bal13/summary_2026_11_02.js`) on the new ladder; side maps opening late (the Old Bramble at Map 21) get late, strong collections.

## 11-07: Package HUB3 (on its branch, not released)
- Done (owner 09:14): the hub builds with one command, `python3 tools/hub/build.py` (any agent; the coordinator still publishes with the Artifact tool); the Cards art keeps sprite transparency on the game's art plate; page 15.38 of 16 MiB.
- Open: the owner's "wrongly cut-out" was read as the 35 transparent sprites on a dark box; opaque art was checked pixel for pixel and is whole. If another crop was meant, name a card.
- Next: refresh `tools/hub/guide-snapshot.html` when the Project guide docs change.

## 11-07: Package UI29 (on its branch, not released)
- Done (owner 09:04 / 09:10): the admin 📦 Pack editor. Every shop pack, Starter, Base and the faction pools, each card with its source; CONTENT16's adds as Suggested tiles (✓ / ✂), its removals and zone moves marked. Opens from the Shop (📦 Edit, Starter · Base · Factions) and the map's 🚨 bar (📦 Packs). Marks are picks in the browser; Copy my picks / Export all for the coordinator.
- Finding: the live starting decks hold 19 different cards; the plan counted 16 (live adds Crossed-Eyes, Cobalt Talon Fledgling, Dormouse, Otter Paddler; the plan has Acorn Chipmunk). Re-run the CONTENT16 tool before folding Starter picks.
- Open: UI29-1 (marks only, or an Apply button later).
- Next: fold the owner's pack picks once CONTENT16-1..4 are answered.

## 11-07: Package UI30 (on its branch, not released)
- Done (owner 09:47): #1 one toast per settings change (renderHUD re-wired the fight's Settings panel on every refresh, adding one more set of listeners each time). #2 Poison and Bleed pips without numbers; each counter that goes ticks the pip; only 1 -> 0 drops the greyed pip (Effects None / reduced motion: none). #3 the quake line under a falling bramble: 0.8x its width, centred (it sat at the screen's top-left). #7 Tribe Delivery: one 📦. #10 the Codex page leaf sits on its page (it flowed in under the book), 15% faster. #14 Poison Barbs 🌵☠️. #16 "Sugg. Intro" pills in the Map cards window, from `canonical/map-intro-suggestions.json` (Claude's picks, 1-2 per main map, Maps 0-24).
- Owner calls open: none (the intro picks are suggestions; edit the file to change them).
- Next: nothing queued.

## 11-07: Package ENG30 (on its branch, not released)
- Done (owner 08:54): #1 Consecration N / Desecration N (side-wide Exalted / Cursed ground at each round start; both on the field cancel, field-wide), on no card, "?" until Map 70, priced 3.5 / 5.9 a point by reasoning. #2 the Blind / Dark-blind 🕶️ pip glows while its unit attacks (Effects setting respected). #13 sight looks B (blindfold) and C (fog) removed, look A only; the shut eye's first blink 1 in 2.
- Owner calls open: ENG30-1 (no Exalted ground existed: Claude's reading of the two grounds).
- Next: nothing queued.

## 11-07: Package CONTENT16 (on its branch, not released)
- Done (owner 09:10; ENG27-9): a pack plan, proposal only: `canonical/pack-plan.json` and `docs/pack-plan-2026-11-07.md`.
  - Zones proposed: Maps 0-7 / 8-13 / 14-20 (today 0-6 / 7-13 / 14-20).
  - Cards now, then proposed: Pouch 50 -> 88, Chest 60 -> 62, Case 58 -> 77. Each pack gets 20 basic, zone-themed adds, in budget at its first map.
  - 5 off-theme moves or removals: Tide Spirit to the Chest; three swamp cards to the Pouch; the Tasmanian Devil out.
  - The Drumcaller goes in the Sunfeather faction list.
  - 17 achievement-only cards: the 5% discount list (the discount is not built).
  - A source for each of the 806 live cards: 370 come from nothing today, 292 under the proposal.
- Open: CONTENT16-1 (zone split), -2 (the 60 adds), -3 (achievement cards), -4 (moves).
- Next, once answered:
  - UI29's Pack editor reads the plan. It needs a per-pack exclusion list for the moves, and uneven zones in `packIndex` (today it is PACK_MAPS_PER_TIER 7).
  - Achievements need a card reward and an "achievement" source with an obtain map.
  - Then the 5% discount tag.

## 11-07: Package UI26 (on its branch, not released)
- Done (owner 08:18): 1) standing darkness on a unit that can't see halved to about 5% (shade .14 to .07, art brightness .9 to .95); the eye-intro moment and the battlefield's Darkness overlay unchanged. 2) Finding: the blue bar is the crab's own horizon art under the darkening, the top circle is the Dark-blind pip; nothing to remove.
- Next: nothing queued.

## 11-07: Package UI25 (on its branch, not released)
- Done (owner 07:43): 1) the "added to your collection" toast says "N cards added" everywhere it is built (an achievement's faction cards used to name the card; the admin Get all already counted). 2) Finding: every grant a fight win makes is on the results screen; the only unseen one is an achievement's faction card (conquest_5, first_win ...), which is paid when you press Claim and showed only a 4.5 s toast. The results' "New achievement" chip now says how many cards wait to be claimed. 3) A map-end pack is titled just its name (was "<Pack> · Map reward"). 4) The hidden reward card (card back, red "?", rank emblem) has a tooltip and aria-label.
- Done (owner 07:55): 5) one "N cards added" message per skirmish win (all its cards) and one per sitting of pack openings (Open all, several packs). 6) the top XP bar (level badge) now fills from the old value to the new, across a level-up; Effects None / reduced motion: final value only. (A won Conquest fight's results still leave the bar off by earlier owner calls PL1-1 / RES3 R8; the XP fills on the map.) 7) Boomerang's "?" lock removed from SKILL_REVEAL_MAP.
- Owner calls open: UI25-1 (skills still "?" on cards owned earlier than their unlock map, see the report).
- Next: nothing queued.

## 11-07: Package CONTENT15 (on its branch, not released)
- Done: owner 08:54, a card per faction that grows with the leader present, on Loyal (the Sworn Shieldbearer's skill, the stoat): **Oathsworn Legionary** (Otter, 2/13, Loyal - {+1/+2, Armor 1}) and **Cobalt Talon Honour-guard** (Hummingbird, 3/4 Flying, Loyal - {+2/+1, Quick}), Uncommon, faction pool, Map 5 in card-obtain-maps.json.
- Owner calls open: CONTENT15-1 (names, stats, skills).
- Next: art for both (prompts written); `tests/card-matrix.js --update` once per batch.

## 11-07: Package CONTENT14 (on its branch, not released)
- Done: owner 07:40, two natural leaders (LEAD-NAT-1): **Legate of Rivergate** (Otter) and **Gold-throat Elder** (Hummingbird), Rare, in the faction pool; the faction pattern's first Rare step (Map 14+) gives your side's leader once.
- Owner calls open: CONTENT14-1 (names, stats, skills), CONTENT14-2 ("both" side rule; leaders held from packs until that step).
- Next: art for both (prompts written); `node tools/forge_curve_2026_10_19.js maps` at release adds them to `canonical/card-obtain-maps.json` (Map 5 like the other faction cards; the budget % above is at Map 0, the stricter case); `tests/card-matrix.js --update` once per batch.

## 11-07: Package ENG29 (on its branch, not released)
- Done: owner 07:55 "Flying x Guardian": a Guardian takes the attempt before any dodge; only its own dodges roll; a Guardian that dodges plays the step-in and the dodge together. Guardian text in 12 packs.
- Owner calls open: none (ENG29-1 is Claude's call on the edge cases).
- Next: road measure of Maps 0-20 (Guardian decks beside flyers change); card-matrix goldens at the batch release.

## 11-07: Package BAL23 (on its branch, not released)
- Done: the skill ladder built to the owner's 07:37 method (`tools/skill_ladder_2026_11_07.js`): N 1-4, Shield 2/4/6, random bodies at an equal 3A + H, price = the best body (a fitted curve's maximum), mean and best spread beside it, L1 / L5, 25 pairs. Verified on Armor, Shield, Twin Strike, Poison, Flying and one pair (300 fights).
- Found (300 fights, verification only): Armor, Poison and Shield are worth far more on their best body than their price (Armor 4: 9.5 vs 5.9; Poison 2: 8.6 vs 4.7; Shield 6: 10.0 vs 2.5, its price ignores N); their mean over bodies is near the price. Their best body is always the end of the range (Armor / Shield: 7/2 glass cannon; Poison: 1/20 wall). Flying is priced 0 but worth 3-4.6. Twin Strike is about right (6.9 vs 6.4) and flat across bodies.
- Owner calls open: whether "the best body" may be an extreme spread (7/2, 1/20) or the range should be bounded (e.g. Health at least a third of the budget); then the full run.
- Next: the full ladder, in 2-hour segments when the machine is idle: `node tools/skill_ladder_2026_11_07.js run --games 400 --hours 2` (re-run until it says done), then `summary --games 400`. Copy `skill-canon-anchors-L5-ladder.json` from the main checkout first, or L5 is read by the stat yardstick.

## 11-07: Package BAL22 (on its branch, not released)
- Done: owner 07:37 card power items 1-5: 100 games, played games only (played share, low-sample flag), basic + advanced (top-20% pool, seed 2211), `--workers` processes merged into one file, editor "Power: +N · Advanced +M" with date and played share in the tooltip. Basic pass of all 828 live cards committed.
- Open: the advanced pass stopped at 39 / 828 cards (the background time limit); `node tools/card_balance.js --resume` finishes it from `docs/balance/card-balance-progress.jsonl` (about 2 h on a shared machine), then rebuild. Against the top-20% pool even pool cards score 3-18% (not near 50), so the owner may want a softer pool (top 40%, or pool cards mixed with filler).
- Next: finish the advanced pass when the machine is free.

## 11-07: Package CONTENT13 (on its branch, not released)
- Done: 23:35 #8. **The Drill Grounds** (🎌), a side map of the Outskirts right under the Tutorial's entrance, in Admin Mode only (it is out of the map list while Admin Mode is off, so players, the balance tools and the road tests never see it). Two skirmishes at a fixed Level 1: SK-1 Rivergate Century (Otter) and SK-2 Sunfeather War-band (Hummingbird), each the deck optimiser's best faction-pure deck (seeded, `tools/content13_faction_decks_2026_11_07.js`). Test fights: free, no rewards, drops, XP, rank or progress.
- Owner calls open: CONTENT13-1 (K14's one-copy rule waived there; Level 1).
- Next: nothing queued; the decks can be rebuilt at another level with the tool's `run --budget 9000` and a new seed.

## 11-07: Package BAL21 (on its branch, not released)
- Done: road retune of Maps 0-20 after ENG27 / ENG28 (78 fights; 94 -> 148 in band, 40 -> 22 beyond 20); 17-PRO-2 wall fixed and its cause (frost's Freeze per hit); 4 of 6 easy PROs fixed; 7-A-SK traced (its own ladder deck); 14-A-PRO-2 / WPRO-2 Hercules Beetle swapped; Mulligan / Offspring in skill-costs.json, ENG28 fallback removed.
- Owner calls open: BAL21-1 (fights their list cannot fix), BAL21-2 (7-PRO-4, 20-A-PRO-2), BAL21-3 (ladder rule), BAL21-4 (frost rule), BAL21-5 (which reference tunes the road).
- Next: Map 5 once the owner's card edits land; UI24's card power run (`docs/balance/card-balance.json`) was not part of BAL21.

## 11-07: Package ENG28 (on its branch, not released)
- Done: 22:16 #2 (poison damage = Poison stacks only, the Herb Refinery's text and brew; fire = damage + 1 Burn, stacking; frost = damage + 1 Freeze; texts fixed), #3 (shots miss in the dark by the swing's rule), #4 (hover: printed card, spent one-shot struck "used"), #5 (edited pencil admin only), #6 (gold "?" "Learnt at a higher level"), #7 (💀 on death triggers); 23:35 #4 (Mulligan, -0.1), #5 (Devour editor row), #6 (Pickpocket falls back to the bramble's resources), #9 (default pips; Poison Barbs; opt-outs in ENG28-5), #11 (Sonar / Keen Sense "?" until Map 8 or a dark map; pips only in the dark), #13 (Offspring N, priced +32% body a copy), #17 (Brood tokens Swarm (Species)).
- Owner calls open: ENG28-1 (Burn stacking vs 2 rounds), ENG28-2 (a Freeze on every frost hit), ENG28-4 (names; Offspring's price).
- Next: a road measure of Maps 0-20 (poison as stacks, Burn per hit and frost freezes move fights); canonical/skill-costs.json rows for Mulligan / Offspring at the batch release; card-matrix goldens at the batch release.

## 11-07: Package UI28 (on its branch, not released)
- Owner notes 11-07 09:00, all done for the admin Map cards window: #1 power badge on each card (CARD_POWER, win % - 50, advanced value in the tooltip when the table carries `advRate`; none when not measured), tighter chrome, Cut is the emoji alone; #2 the standing picks note is the Cut / Keep tooltip (title + aria-label), Add card to SPECIAL moved into the SPECIAL section; #3 no recommendation tile for a skill already on the map's cards, grey tile for a skill met only at a higher level or hidden ("?") on this map with a "Suggested" pill when also recommended, the button row closer to the subtitle.
- Needs a look: BAL22 may name the advanced field differently (the helper `ui28PowerOf` reads `advRate` or `adv`, a map of card id to win %).
- Shots: `docs/screens/ui28/`. Test: `tests/ui28-2026-11-07.js`.

## 11-07: Package UI24 (on its branch, not released)
- Done: owner items #1 (3 px under the hover card), #2 (skill changes keep the scroll; preview and hover follow), #3 (Identity rows; Art height moves the preview; Phylum and Type), #7 display (Power in the editor), #10, #12, #14.
- Owner calls open: UI24-1 (Phylum read only or a dropdown), UI24-2 (card power numbers date from 2026-10-19).
- Next: BAL21's new card power run replaces `docs/balance/card-balance.json`; the editor picks it up at the next build.

## 11-06 23:35: Owner notes, queued after ENG27
| # | Note | Package |
|---|---|---|
| 1 | 2-3 px more margin between the card and the text below it (context pips almost touch the text) | **done 11-07** (UI24) |
| 2 | Card editor: skill changes update the preview and hover details live; adding a skill must not scroll to the top | **done 11-07** (UI24) |
| 3 | Editor Identity: species controls and Art height sit on the shared rows, not their own; Art height updates the preview; species uses the preview's naming, with Phylum and Type as separate fields | **done 11-07** (UI24) |
| 4 | New skill (working name Mulligan, owner may rename): if this card is in your opening hand, shuffle it back and draw a card. Price -0.1 | **done 11-07** (ENG28) |
| 5 | Devour can't be picked in the editor's skill list and can't be removed | **done 11-07** (ENG28) |
| 6 | Pickpocket takes tokens, or a resource from the bramble, lowest tier first | **done 11-07** (ENG28) |
| 7 | After the owner's card pass: a 5-15 min card power test of every Map 0-20 card; the editor shows card power (0 = average, -N below, +N above) | BAL21 (tool `tools/card_balance.js`; new run open); UI24 display **done 11-07** |
| 8 | Admin-only sub-map under the tutorial with 2 skirmish decks: optimised random Otter faction cards, and Hummingbird faction cards | **done 11-07** (CONTENT13: the Drill Grounds) |
| 9 | Poison Barbs gets a context pip (2 poison counters, no damage). Default: every skill shows a context pip unless the owner said no | **done 11-07** (ENG28) |
| 10 | Diurnal and Inspiration pip numbers 1 px closer to the emoji | **done 11-07** (UI24) |
| 11 | Sonar and Keen Senses show as "?" until the first darkness map; their pips show only when relevant (darkness maps) | **done 11-07** (ENG28) |
| 12 | Codex skill list: one entry per skill (Tally and Throng appear twice, once per threshold); combine them | **done 11-07** (UI24) |
| 13 | New skill like Brood that summons a weaker copy of the card itself | **done 11-07** (ENG28) |
| 14 | Trigger context pips: emoji and arrow closer together | **done 11-07** (UI24) |
| 15 | Map cards window skill section: smaller, no "n of N cards"; recommendation tiles (blue to yellow) and introduction tiles (yellow to white) | **done 11-07** (tiles from SKILLREC1 rows and map-keywords) |
| 16 | Rebalance flow: when ready, run the card power test, show strengths, the owner balances by hand (no auto-balance of his cards) | BAL21 |
| 17 | Brood's tokens get Swarm (Species), not plain Swarm (Default) | **done 11-07** (ENG28) |

## 11-06 22:16: Owner notes, queued after ENG27
The alpha release checklist is `docs/alpha-checklist.md` (every item starts unverified).
| # | Note | Package |
|---|---|---|
| 1 | 7-A-SK's reference deck shows Garden Snail and Silver Minnow; Map 7's road deck has neither. Trace which picker feeds it | next balance package |
| 2 | Herb Refinery says "damage" but deals poison. Rule: poison damage adds poison stacks only, no damage. Fire: fire damage plus 1 Burn; frost the same pattern | **done 11-07** (ENG28) |
| 3 | Darkness also affects ranged skills | **done 11-07** (ENG28) |
| 4 | Hover shows the card's default stats and all skills at its level; Bombardier Beetle's rocket vanishes from the hover after use | **done 11-07** (ENG28) |
| 5 | The purple edited pencil shows only to admins; for admins it marks cards not yet sealed into the card data file (hash checked against player data) | **done 11-07** (ENG28: admin only); the seal is alpha item E6 |
| 6 | A skill learnt at a higher level shows a differently coloured "?", tooltip "Learnt at a higher level" | **done 11-07** (ENG28) |
| 7 | Death triggers use 💀 instead of the lightning icon | **done 11-07** (ENG28) |

## 11-06: Package ENG27 (on its branch, not released)
- Done: owner items 10 (Fortify (X), Unfortify, bramble pips), 11 (Blitz, arrows 0 / bolts 1, Mach, Anti-air), 12 / 20-22 names recorded, 14 (Inspiration +1), 20 (Double Time, Encore), 21 (Rage {N%}), 22 (Grant, Hype, the Crimson Wing Drumcaller), 24 (not reproduced), 32 (Helmet falls off), 36 (Whetstone Rise, Mossbed Hollow); PVP2 ghost leader; ENG25-6, ENG25-8 c, ENG23-1, ENG23-2 b, ENG26-3 a built; UI23-1 d (world opens once Map 0 is cleared).
- Owner calls open: ENG27-5 (where +1 was seen), ENG27-7 (re-fit the Inspiring cards), ENG27-8 (bare Crepuscular's budget line), ENG27-9 (where the Drumcaller is earned), ENG27-10 (where the two brambles are earned).
- Next: a road measure of Maps 0-20 after arrows moved to Speed 0 and Tide's price fell (87 Tide cards about 8 points under budget); card-matrix goldens at the batch release (arrow ordering).

## 11-06: Package UI23 (on its branch, not released)
- Done: owner items 4 (one card editor layout), 1+18 (Shield in the heart; Bleed skips Shield), 2, 7, 8, 9, 13/34/38, 15, 16, 17, 19, 25 (guarded, not reproduced), 27, 29, 30, 31, 33, 35, 37, 39, ENG23-4 b, ENG23-6; 26 answered (lens flare); 40 and ENG23-5 reported.
- Owner calls open: UI23-1 (the map list on a fresh account).
- Next: card-matrix goldens at the batch release (6 Bleed-into-Shield duels moved).

## 11-06: Package BAL20 (on its branch, not released)
- Done: The Canopy / Savanna Reaches after ENG26's Acacia Kraal: 4 fights retuned (14-3, 14-8, 14-A-3, 14-A-4), road 116 -> 117 in band, 24 -> 23 beyond 20 (docs/balance/bal20-2026-11-06.md). The Canopy's gap is its list under K14 plus the bramble, not its level.
- Owner calls open: BAL20-1 (The Canopy: re-tune its cheap cards or list, a plainer bramble, or leave it), BAL20-2 (14-8 now easier than its elites).
- Next: the balance summary at the batch release (`tools/bal13/summary_2026_11_02.js --road bal20-final`).

## 11-06: Package ENG26 (on its branch, not released)
- Done: owner 09:29 #1-#6: paged context pips every 3 s, names off on crowded small rows, escalating Bloom (ENG26-1), Undead heals hurt / cures bleed (ENG26-2), Acacia Kraal Lumber 1 (BAL19-2 DONE), Banner Knoll (Leader +2/+3, ENG26-4).
- Owner calls open: ENG26-3 (Bloom's price: one line of bramblewood-budget.js, or price it from the measure), ENG26-5 (where Banner Knoll is earned).
- Next: Savanna Reaches still -25.9 on average (14-5 25 vs 70) and The Canopy -60.3 (a level above the reference): a deck or level pass there; card-matrix golden (match151) at the batch release.

## 11-06: Package BAL19 (on its branch, not released)
- Done: road retune after CONTENT12's fold, 55 fights (decks, leaders, Shield; BAL19-1). Road 86 -> 115 in band, 61 -> 26 beyond 20 (docs/balance/bal19-2026-11-06.md).
- Owner calls open: BAL19-2 (The Canopy and Savanna Reaches: Acacia Kraal), BAL19-3 (7-6, 8-8, 1-3, 1-4 too easy, no stronger list card).
- Next: balance summary with leaders (`tools/bal13/summary_2026_11_02.js --road bal19-final`) at the batch release; the PRO / BPRO decks were not re-baked (no card changed).

## 11-06: Package CONTENT12 (on its branch, not released)
- Done: CONTENT11-1..4, ENG22-1, FIX9-1, DELIV-1, BAL16-2/3/4, BAL18-1, CONTENT10-2 (see docs/CHANGELOG.md).
- Owner calls open: CONTENT12-1 (your live cards over budget as set; Old Sturgeon / Ant Warrior / Fire Ant Raft skills), CONTENT12-2 (2-A-7 still 68%, a K14 exception?), CONTENT12-4 "apply it" (supabase/proposed/20261106_clear_folded_overrides_4.sql).
- Next: road retune after the fold (Map 0-2 fights went harder, 0-2 Thicket Swarm 37.5 vs 75, 2-2 Gull Gang 50 vs 80, 1-A-1 50 vs 90, 5-1 47.5 vs 90; Maps 7-9 easier, 7-A-5 90 vs 40, 7-6 82.5 vs 40, 8-8 80 vs 40); card-matrix goldens at the batch release.

## 11-05 21:30: Release 11-05a shipped ("continue ... push at the end of this")
- Done (shipped): DEC2-DEC5, UI22a, ENG24, UI22, CONTENT10, BAL16, UI21, BAL17, CONTENT11, BAL18, ART9, ART9b. See docs/CHANGELOG.md.
- Open: the full unit run's 55 failing suites (19 not in the 11-04 list; most pin decks, leaders or decisions BAL16 / ENG24 / DEC changed on purpose: lead, dec1, eb, gates, pale-desert, bal9, bal13, thematic, card-pool; to update in a TESTFIX2 package). Glacial Ape-King is still a Map 6 pack card though it is on no list (rw5). ART8's 104 card arts. ART9b's weakest scenes (Wildfire, Quicksand).
- Done (2026-11-06, TESTFIX2): the stale pins among the 65 failing unit suites updated (tests only, dated comments); the rest are real-looking and listed in the TESTFIX2 report: emoji-atlas, unit-themes, codex-book / gi / en5 (lang rows, the Immunity text says Greater Poison), card-pool, thematic, pale-desert, winrate-panel, level-curve, rewards-pass, game-texts (unused TX keys), tip1, and the cards the owner's edits put over budget (Friar Badger, Caldera Wyrm, Moon Jelly, Cottontail, Wolf Pack Runner).
- Done (2026-11-06, TEXTFIX1): emoji atlas (🛞 🪻), codex-book / gi (Rage) / en5 / tip1 / skills-sk2 (Glean, Sabotage, Fortify icons) and hubdec1 pass. Still failing, real: game-texts (31 TX keys with no use found, e.g. ui.budget-*, results.rare-find*, coach.tl-*, ui.rv1-by-*, ui.fx-scorching1-3; remove with their lang rows or wire them), unit-themes (file is fresh now, but new cards lack biome / family and Dire / Elder bodies are over N), gi (glasswing-moth, frostmoon-howler, weathervane-swift over budget), pref (PRO / BPRO fights unmeasured), bal13 (14-A-PRO-2 holds a late-priced card).
- Owner calls open: BAL17-1 (enemy brambles' +2; settles ENG24-1, BAL16-1), BAL17-2, BAL18-1, BAL16-2/3/4, CONTENT10-1/2, CONTENT11-1..4, UI21-1, ENG24-2, DELIV-1, ENG22-1, WIND-3 (not yet recorded), ENG23-5 "apply it".

## 11-04 20:17: Release 11-04a shipped ("continue, then push")
- Done (shipped): QA2, FIX8, ECON3 (code; layout SQL not applied), CONTENT9, UI18, LISTFIX2, CUT3, ENG22, SKILLREC1, UI19, ENG21, FEEL1, UI20, ENG23, TESTFIX1, REG1. See docs/CHANGELOG.md.
- Open: ART8 (104 card arts left; needs the browser pane visible), the skirmish deck rebuild after the owner's pass (CUT3-1: 45 decks / 147 copies), the 47 real findings in docs/testfix1-2026-11-04.md, the browser tests that fail on main too (ui_smoke, flows, ed, nv, codex_perf, en3-en7, eq2 and others; REG1 notes the fresh test profile's deck copy gate and the Chromium crashes under low disk).
- Owner calls open: ECON3 layout "apply it", ENG23-5 Beaver fold "apply it", ENG21-1, ENG22-1..5, ENG23-1..7, FIX8-1..4, CUT3-1, LISTFIX2-1/2, SKILLREC1-1, FEEL1-1, THEME5-1, ENG20-2, the Armor price curve (eng10 vs ENG9-9), Delivery's Lumber home multiplier.

## 11-02 14:10: the owner's decisions
- KK1 (BAL11): too-hard road fights: build the enemy deck from the fight's own map list, weaker on purpose, no Baby cards (BAL10-6).
- KK2 (BAL11): find why the optimised decks are too strong: flag the over-tuned cards (e.g. Stealth against low bramble Health, a Nocturnal +4/+0 card) and fix the budget's blind spot, not the cards (BAL-ROLES).
- KK3 (BAL11): rebuild the PRO decks that still hold cut cards (Maps 0, 2, 5, 6, 7, 8, 16, 18).
- KK4 (CONTENT6): no pure elementals: every elemental gets an animal form fitting its element (rename, animal tag, art queued).
- KK5 (CONTENT6): Savanna Reaches: cut the carried card(s) of the most over-represented animal type.
- KK6 (ENG17): co-op: only a player may play into their own row's starting slot; every other slot is open to either (COOP3-3).
- KK7 (ENG17): Hatchling replaces Fodder on Baby cards: it does what Fodder was meant to do for Evomax (BABY-2).
- KK8 (done 11-02): Supabase progress guard applied (trigger guard_progress_shrink is on). RECOST1-5 closed (owner recosts). Coffer Mimic as hermit crab OK'd. COOP3-4 OK'd.
- KK9 (done 11-02, BAL-ROLES): balance roles written into docs/workflows/balance.md; Conch Herald back to the owner's 2/13, Pincushion Urchin back to 2/4.

- KK10 (BAL11, owner 14:26): every map gets both a super strong and a super weak deck from its own list under its field effects; an N-WK (weak) skirmish next to every N-SK.
- KK11 (ENG17, owner 14:26): the reserved starting slot applies to co-op / multiplayer dungeons only; raids unchanged (always CPU for now).
- KK12 (owner 14:26 "apply it"): BRUP-5 Briar Blossoms column. First apply attempt waited on the Supabase confirmation prompt and timed out; not applied yet.
- KK13 (owner 14:26): go live once KK1-KK11 are merged. DONE: Release 11-02a live 2026-11-02 (106ea8f2).
- KK14 (found at the 11-02a release): since ENG17, `tests/opt-2026-10-23.js` fails "--redo ladder repeats the ladder exactly" (3 of 3 runs; passes at 66e27c8d). A replay of the optimizer's ladder walks a different path once Baby cards are Stems (Hatchling). Tool-only, the game is unaffected. Next: find the order-dependent step in tools/opt/deckopt.js (levelled '@p' defs, mineFor) and make it deterministic.
- KK15: `tests/e2e/ui14_2026_11_02.py` is flaky under load (a different check fails each loaded run; the Brood check passed 4 of 4 runs alone). Make its waits robust.
- KK16 (owner 21:12, CONTENT7-3): Bright Night Algae becomes Dinoflagellates (type algae, phylum flora). With KK17, after BAL12 / BAL13 merge. DONE 2026-11-02 (CONTENT8): renamed, animal algae, unlisted.
- KK17 (owner 21:12, CONTENT7-1 + "I want jellyfish in the game"): place the sea cards only where the map is under its card cap (main 8-11 own, 12-16 total; side 11-14). Plan: Pebble Beach (2): Bloodworm, Moon Jelly; Sunken Hollow (4): Lion's Mane Jelly, Pistol Shrimp; Kelp Mangroves (9): Man o' War; Coral Current (10): Nautiloid, Supernova Jelly. No room: Bobbit Worm, Dinoflagellates (unlisted). Each placed card re-fit to its map; road re-measured. DONE 2026-11-02 (CONTENT8): held to the 8-11 own / 16 total cap, so only the three jellyfish are placed (Moon Jelly Pebble Beach, Lion's Mane Jelly Sunken Hollow, Supernova Jelly Coral Current; each of those maps and Kelp Mangroves at 11 own); Bloodworm, Pistol Shrimp, Nautiloid, Man o' War, Bobbit Worm and Dinoflagellates unlisted; road decks untouched.
- KK18 (owner 21:12): after balancing, choose rewards per map and which cards are in which pack; skirmish rewards are their own thing (not pack cards).
- KK19 (owner 21:12): FIX5, dynamic values (Swarm bonus etc.) reset on victory: running.
- KK20 (owner 21:12): Drowned Matriarch: a Sunken Hollow SPECIAL card (Uncommon 2/13), 2 copies in 4-5's deck; 4-5's leader is Old Sturgeon. Still listed in the Tower's Heroic pool (TOWER_POOLS) though it is Uncommon now: check the Tower pools against current rarities.
- KK21 (owner 11-03 09:39): balancing roadmap recorded in docs/workflows/balance.md (skill -> card -> card picking -> deck optimisation -> map -> skirmish rewards -> pack cards -> /5 and /20 bosses).
- KK22 (owner 11-03 09:39): carried cards: Map 11+ +1 carried, Map 21+ own -1 and +2 carried (growing later), side maps +1 carried over their unlock map; archetype skirmishes. THEME5 (proposal) running; the owner picks the cards (THEME5-1).
- KK23 (owner 11-03 09:39): BAL14-3 = change the budget to the measured Lumber-gain price, no re-fit. DEC1 running, with the delegated BAL / ENG / FIX / UI decisions ("Balance items you can choose. Like ENG and FIX and UI.").
- KK24 (owner 11-03 09:39): art download approved (pixellab.ai): ART7 running.
- KK25 (owner 11-03 09:39): deploy approach "thermo nuclear code review + ponytail dev + pstack": asked the owner what each means (no plugin of those names in the catalog).

## 11-02 00:17: the owner's notes (owner asleep; "Decisions - you decide" stands)
- JJ1 (UI14; done 11-02, not yet released): VS screen: the pills show for ~1 s, too short to read them all. See JJ8.
- JJ2 (UI14; done 11-02, not yet released): after game over, the "..." screen waits 0.3 s too long; cut it.
- JJ3 (UI14; done 11-02, not yet released): Cull ("1 bonus water damage to Wet enemies") and similar bonus-damage skills show a second hit effect (a separate number/flash) so the bonus is visible.
- JJ4 (UI14; done 11-02, not yet released): admin: edit cards from the post-battle analysis (open the card editor on a card there).
- JJ5 (BAL9; done 11-02, not yet released): the owner's feel differs from the formula (e.g. Grey Seal Bull feels overtuned). Find why (formula blind spots: skills, field effects of its maps, deck context) and report; fix the clear ones.
- JJ6 (UI14; done 11-02, not yet released): conquest map (owner SS#2): no path links to ambush nodes (4-SK drawn linked between 4-H and 4-5).
- JJ7 (BAL9; done 11-02, not yet released): reference decks hold weak / out-of-place cards (Ford Kingfisher, Meadow Frog on Map 6, Crimson Recruit on Map 12; 15-SK reference deck 1 still basic cards). Rebuild them optimised per map: only cards the player could own by then (all unlocks: packs, rewards, first-clears), the map's average field effects, a chosen bramble and leader (starting leader if no other is owned), levelled to the map's average (e.g. Lv 3 at Map 11). Report per map: packs opened and level reached by then.
- JJ8 (UI14; done 11-02, not yet released): VS screen (SS#1): one designed card with background and a circular portrait: BR, the skirmish title, the map name; not a set of pills. Long enough to read.
- JJ9 (ART5; done 11-02, 121 cards, not yet released): PixelLab credits reset: generate the remaining card art (docs/workflows/art.md) while the owner sleeps.
- JJ10 (UI14; done 11-02, not yet released): Otter Centurion's returning boomerang as the last hit: show the boomerang striking the bramble and flying back; slow motion on the return while the win animation plays.
- JJ11 (UI14; done 11-02, not yet released): N-SK: no "New draw" button; every fight draws both decks at random.
- JJ12 (BAL9; done 11-02, not yet released): re-set rarities now the lists are chosen (e.g. Old Shell on Map 2 at most Uncommon); spread each map's cards between its packs and skirmish rewards (random is fine) so the Codex's advancement sort helps balancing.
- JJ13 (UI14; done 11-02, not yet released): Brood spawns look like two hatched eggs (🐣) landing on the nearby slots; other spawns come out of the spawner.
- JJ14 (UI14; done 11-02, not yet released): the turn highlight (yellow glow on my side) is offset to the right of the battlefield.
- JJ15 (UI14; done 11-02, not yet released): status context pills sit in the card's centre and show the token count (no number when 1).
- JJ16 (UI14; done 11-02, not yet released): feature pages (Codex etc.): a top-right nav button straight to the conquest map; the nav bar's margins are uneven (SS#3).
- JJ17 (ENG16; done 11-02, not yet released): Milling: turns 1 of your Lumber into 2 Lumber; its skill worth x0.85.
- JJ18 (ENG16 + report; done 11-02, not yet released, docs/balance/field-uniqueness-2026-11-02.md): which maps lack a field effect or combo of their own; give each one (e.g. Aerie Vault: thunderstorm). Wind is too strong: coordinator call below.
- JJ19 (ENG16; done 11-02, not yet released): new field effect Quicksand: a creature ending its turn under N Health dies.
- JJ20 (UI14; done 11-02, not yet released): Devilry box: diagrams centred; background a black-grey-black gradient.
- JJ21 (BAL9; done 11-02, not yet released): cards still over / under the formula: fix them.
- JJ22 (BAL9 rule; done 11-02, not yet released): Map 40+: when the rarity cap cannot fill a 20-card deck, add +1 carried card (lower rarity first), and so on.
- JJ23 (UI14; done 11-02, not yet released): Sulfur fumes: light, transparent green gas fading in each turn and out during the fight.
- JJ24 (BAL9; done 11-02, not yet released): Kelp Mangroves reference / enemy decks still use Minnow Skitter (cut). Remove cut cards from every deck.
- JJ25 (ENG16; replaces BABY-1; done 11-02, not yet released): Baby cards can be levelled 0 -> 1 -> 10. Getting an egg (and at each level-up) offers Hatch or Stay (the egg shakes); staying lets it level as an egg, for Evomax decks.
- JJ26 (UI14; done 11-02, not yet released): Blind-eye VFX: fade out after the match start / on-play; darkness and blind effects at 10% opacity.
- JJ28 (BAL9, owner 00:18; done 11-02, not yet released): more defenders (Bulwark and similar) as an important part of strategy: measure how many defender cards each map list and deck holds, propose where to add or retune defenders (Bulwark's worth included).
- JJ27 (ideas): Man o' war; bright algae as blown-up bacteria (Bloom at night); Nautiloid; Bobbit worm; Pistol shrimp; the four-toothed worm; mythic creatures from Map 56+: Unicorn, Sphinx, Griffin.

## 11-01 07:41: the owner's notes
- II1 (applied the owner's "apply" / "deploy"): Release 11-01a deployed. The progress-shrink server guard (supabase/proposed/20261031_progress_shrink_guard.sql) was attempted; Supabase asked for a confirmation that got no answer, so it is NOT applied yet. Retry when the owner can confirm.
- II2 (CARD-BABY, decision BABY-1): players cannot level Baby cards (packs' free level, upgrades and rewards skip them); enemy decks may field them at a level.
- II3 (idea BABY-2): a Hatchling skill marking Baby cards that grow into an adult card; ties in with Evomax creatures. Waiting on the owner's rule.
- II4 (done in the release): the Codex chip for faction:base reads "🌰 Starter"; the card editor's new field is "Card group" (Base / Baby / Faction).

## 11-01 00:29: the owner's notes (with his Map cards export)
- HH1 (proposal, data + UI13; done 11-01, not yet released): a card kind beside rarity: Base, Baby, Faction ("Starter" cards you start with are Faction). Baby = eggs, hatchlings, kits, cubs, pups, calves, chicks, fry, Duckling, Compost Grub (list in tools/theme4/plan_2026_11_01.py BABY). Baby cards do not count toward a map list's own / carried numbers, and the Map cards view shows them (today eggs and hatchlings are missing there).
- HH2 (THEME4, done 11-01): the owner's export folded in road order from Map 0 (docs/balance/owner-map-cards-export-2026-11-01.json -> canonical/map-pools.json and map-review.json, tools/theme4/). A card cut on an earlier map counts as new on the later one. Claude filled the carried slots and flagged over-limit cards "Unlikely" (still on the list; flag + flagWhy in map-review.json).
- HH3 (UI13; done 11-01, not yet released): edit a card from the Map cards view (open the card editor on a tile).
- HH4 (CONTENT, UI13 + engine; done 11-01, not yet released; no engine change needed, Illuminate via equip.grant; Torch awaits art): Torch, common equipment: the equipped creature gets Illuminated. Found on Caves & Alcoves by clicking an interactable that only becomes clickable once a firepit lights it up.
- HH5 (THEME4, done): fill spare carried slots by theme and past cards; Map 0 and Map 1 may have +1 own card; Map 0 may carry +2 (cards from the tutorial).
- HH6 (THEME4, done): Dolphin Knight added to Pebble Beach (limits ignored; it is Rare, so it breaks Rare-from-Map-10 there).
- HH7 (UI13; done 11-01, not yet released): the Map cards view shows an "Unlikely" pill (with flagWhy) on flagged chosen cards.

