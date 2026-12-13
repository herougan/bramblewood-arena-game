# Your tabling sheet, checked against the game (2026-12-11)

Your draft (12-11 13:45, `skdist3-maps-2026-12-09.xlsx`, sheet *tabling*): each skill with its **Action** form, the **Token** it leaves, its **Context pip**, and a **Trigger** vocabulary. The map sheet in the same file is unchanged from my SKDIST3 table. Checked against the redesign branch (redesign-1210).

## 1. What fits the game already

- The layers match how the engine works: a skill (passive), the same idea as an action (what triggers `do`), and the status it leaves. "For now all active skills / passives have context pips" is already true (PIPS2: all 123 skills on Maps 0-40).
- **Triggers you named that exist** (engine name in brackets): On Emerge (onSpawn, 44 uses), On Perish (onDeath, 18), On Strike (onAttack / onHit), On Struck (onAttacked), On Ready (onReady, 23), On Pitch (onPitch), On Action (onAction), On Nurse / On Nursed (onHealed), On Exile, Charge (onCharge: every N turns, on upkeep), Sacrificed (onSacrifice), On Upkeep (onRoundStart). On Defeat is the engine's onKill (18): the game text has no "On Defeat" label yet.
- **New triggers:** On Moved, On Draw / On Drawn (your note: an ally drawing vs being drawn), On Use / On Opponent Use (a resource used), and most "On <> X" (other) forms: today only On Ally Played, On Enemy Enter and On Any Death exist.

## 2. Questions before you confirm

1. **Sturdy twice:** Harden's token is "Sturdy", and Sturdy is also a skill (10 cards; your Map 18 pick). Rename one?
2. **Might / Mighty, Weak / Weaken, Feeble / Enfeeble, Fragile / Embrittle:** tokens get adjective names: good. Mighty (4 cards) is a skill today; keep it as the Embolden token "Might"?
3. **Scavenger, Salvager, Plunderer:** the passive becomes a noun and the action keeps the verb. Apply the same to the others (Pickpocket stays)?
4. **Corrode is back** (you retired it on 12-09), sharing the token "Corroded" with Acid. What separates them: Acid's extra damage to Structures?
5. **New, need one line each:** Blast (5 kinds: a Bolt that hits an area?), Endurance, Tiny (Huge's opposite?), Baby (Hatchling?), Temper / Sharpen (your Armourer pair: defence / attack?), Natural Leader (Pack Leader?), Fortify's "now = max(previous, new)".
6. **Still not on the sheet** but on Maps 0-40 cards today: Guardian (41 cards), Evasive (39), Speed / Swift (20), Regenerate (19), Stampede (14), Reach (12), Stealth (10), Sturdy, Pack, Web, Crack, Fletcher, Expose, Illuminate, Daunt, Mountain Climber, Recoil, Frostbite, Prepare, Trap, Thanatosis, Hatchling, the fields (Dry, Wave, Heat, Electricity). Cut, or keep outside the table (keywords)?
7. **[Self-Passive] / [Other-Passive]** trigger columns: what does passive mean here (always-on while the condition holds)?

## 3. Crosswalk for the map step

Your name | Game key | In the game | SKDIST3 premiere (map, role) | Redesign carriers on Maps 0-40
---|---|---|---|---
Swarm | swarm | on cards | 0 (new) | 16 (from Map 0)
Foraging | foraging | on cards | 0 (new) | 28 (from Map 0)
Thorns | thorns | on cards | 1 (new) | 23 (from Map 0)
Quick | quick | on cards | - | 1 (from Map 32)
Armor | armor | on cards | 3 (new) | 33 (from Map 3)
Pierce | pierce | on cards | 3 (new) | 27 (from Map 3)
Taunt | taunt | on cards | 10 (new) | 3 (from Map 10)
Bulwark | bulwark | on cards | 30 (kind) | 0
Crab Claw | crabClaws | on cards | 12 (kind) | 3 (from Map 12)
Fork | fork | on cards | - | 1 (from Map 13)
Twin Strike | twinStrike | on cards | 10 (new) | 4 (from Map 10)
Cleave | sweep | on cards | 13 (new) | 8 (from Map 16)
Delivery | delivery | on cards | 4 (new) | 16 (from Map 0)
Forestry | forestry | on cards | - | 0
Quarrying | quarrying | on no card yet | - | 0
Mining | mining | on no card yet | - | 0
Prospecting | prospecting | on no card yet | - | 0
Pearl | pearl | on no card yet | - | 0
Masonry | masonry | on cards | 32 (new) | 0
Refinement | refining | on no card yet | - | 0
Barter | barter | on no card yet | - | 0
Scavenger | scavenge | on cards | - | 0
Salvager | salvage | on no card yet | - | 0
Plunderer | plunder | on cards | 2 (new) | 5 (from Map 2)
Pickpocket | pickpocket | on cards | 2 (kind) | 1 (from Map 2)
Diurnal | diurnal | on cards | 0 (kind) | 13 (from Map 0)
Nocturnal | nocturnal | on cards | 1 (kind) | 26 (from Map 0)
Flying | flying | on cards | 0 (kind) | 69 (from Map 0)
Tide | tide | on cards | 0 (kind) | 80 (from Map 0)
Keen Sense | keenSense | on cards | 12 (new) | 11 (from Map 12)
Echolocation | sonar | on no card yet | 32 (new) | 0
Dynamite | dynamite | on cards | - | 1 (from Map 0)
Bounty | bounty | on cards | 29 (kind) | 1 (from Map 25)
Embrittle | brittle | on cards | 22 (new) | 1 (from Map 25)
Harden | harden | on cards | 22 (kind) | 1 (from Map 22)
Enfeeble | enfeeble | on cards | 23 (new) | 2 (from Map 7)
Embolden | embolden | on cards | 22 (kind) | 0
Hasten | haste | on no card yet | 30 (kind) | 0
Intimidate | intimidate | on cards | 19 (new) | 8 (from Map 6)
Exploit | exploit | on cards | 17 (new) | 3 (from Map 17)
Shield | shield | on cards | 3 (new) | 4 (from Map 3)
Weaken | weaken | on cards | - | 0
Inspire | inspiring | on cards | 1 (new) | 11 (from Map 1)
Arrow | arrow | on cards | 5 (new) | 17 (from Map 0)
Twin Shot | twinShot | on no card yet | 26 (kind) | 0
Bolt | poisonBolt |  | - | 0
Blast | - | new | - | 0
Powder | poisonPowder |  | - | 3 (from Map 8)
Parasite | parasite | on cards | 7 (new) | 4 (from Map 7)
Leech | sap | on cards | 16 (new) | 7 (from Map 7)
Injured | injured | on no card yet | - | 0
Constrict | strangle | on cards | 7 (new) | 10 (from Map 6)
Ambush | ambush | on cards | 6 (new) | 12 (from Map 6)
Pounce | pounce | on cards | 5 (new) | 39 (from Map 0)
Tangle | tangle |  | - | 1 (from Map 25)
Stun | stunOnHit | on cards | 15 (new) | 1 (from Map 15)
Petrify | petrify | on no card yet | 39 (kind) | 0
Bleed | bleed | on cards | 6 (new) | 16 (from Map 5)
Venomous | poison | on cards | 1 (new) | 22 (from Map 0)
Nursing | nursing | on cards | 1 (kind) | 6 (from Map 1)
Cure | cure | on cards | 15 (new) | 4 (from Map 6)
Spawn | onDeathSpawn | Action building block | 13 (new) | 1 (from Map 13)
Offspring | offspring | on cards | 23 (kind) | 2 (from Map 23)
Bulldoze | bulldoze | on cards | 18 (kind) | 2 (from Map 22)
Dogfighter | dogfighter | on cards | 12 (kind) | 3 (from Map 5)
Endurance | - | new | - | 0
Rage | rage | on cards | 20 (new) | 1 (from Map 25)
Desparado | desperado | on no card yet | - | 1 (from Map 20)
Carnage | carnage | on cards | 17 (kind) | 1 (from Map 17)
Harbinger | harbinger | on no card yet | - | 0
Devour | devour | on cards | 28 (new) | 1 (from Map 35)
Carrion | carrion | on cards | 11 (new) | 10 (from Map 8)
Pulverise | pulverise | on cards | 39 (new) | 1 (from Map 31)
Puncture | puncture | on cards | 28 (kind) | 1 (from Map 35)
Momentum | momentum | on cards | 22 (new) | 2 (from Map 22)
Temper | - | new | - | 0
Sharpen | - | new | - | 0
Fortify | fortify | on cards | 40 (new) | 1 (from Map 0)
Smoke Bomb | smokeBomb | on cards | 27 (new) | 1 (from Map 0)
Loyal | loyal | on cards | 40 (new) | 1 (from Map 32)
Natural Leader | - | new | 40 (kind) | 0
Wither | wither | on cards | 24 (new) | 0
Corrode | corrode | Retiring owner 12-09 23:13 | - | 0
Acid | acid | on no card yet | 31 (kind) | 0
Mimic | mimic | on cards | 33 (new) | 1 (from Map 36)
Gorge | gorge | on no card yet | 26 (new) | 0
Huge | huge | on cards | 40 (kind) | 0
Tiny | - | new | - | 0
Fossil | fossil |  | - | 0
Baby | - | new | - | 0

Bolt and Powder rows count one kind only (Poison Spit, Poison Powder). "new" = not in the game or the Codex. Once you confirm the sheet, I lay it over the SKDIST3 maps and the redesign's carriers map by map, as you said.
