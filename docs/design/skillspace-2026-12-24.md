# SKSPACE1: the skill space — map, gaps, symmetry, names (2026-12-24)

Owner 12-24 16:03 (verbatim): "Then, food for thought, any big skillspace we are missing and any skillspace we have covered, but should have not been an evergreen name but just an effect like, On XXX, Do YYY, without it being a named skill. I think we have Inflict X damage - which doesn't have a specific skill name. I'm ok for this for now, as just an action. From 40+ skills start dropping to <1 on avg per map. And after >60, it would be like 3-5 skills per 20."

Analysis only: no card, map, engine or text change. Proposals; his skills and names stay his (names below are placeholders).
Read on branch `skspace1` (batch head 19b40cee8). MAPSK3 may move some premieres; the counts here move with it.

**Sources**
- `canonical/cards.json`: 1000 real cards; tokens and test cards are left out.
- `tools/skdist2_premieres.py`: road families and the first map of each.
- `tools/skspread1_2026_12_06.js`: `analyse(60)`, the counted premieres on Maps 41-60.
- `canonical/map-skills.json`, `canonical/skill-costs.json`, `canonical/skill-params.json`.
- `bramblewood-engine.js`: `TRIGGER_KEYS`, `ACTION_KEYS`, the shot tables.
- `docs/feelings.md`: the forecast principle, F1-F4 and G1-G10.

## 0. In one look

- **189 named skills sit on obtainable cards.**
  - 142 are road families: 127 by Map 40 and 15 on Maps 41-49 (14 counted; Heat rides free as a light flag).
  - 47 are off the road lists (Specials, side maps, riders).
  - About 180 more keys are built but sit on no card (some are kinds or old aliases).
- **Dense regions:**
  - "+stats while X": 16 names.
  - Always-on defence: 11.
  - "Every turn: a resource": 8.
  - Swing shapes: 8.
  - On-hit debuffs: 8.
  - On-hit holds: 7.
- **Empty regions:**
  - Reactions to the enemy's clock or plays. Only Ambush and Trap react, and they deal damage.
  - Answers to holds.
  - Attacks on the enemy's economy and hand.
  - Effects after a kill or a death, other than damage, spawn and buff.
- **The PREMDENSITY-1 budget is tight.**
  - Maps 41-49 already premiere 14 counted skills.
  - Maps 41-60 may premiere 19 at most (fewer than 1 a map), so **5 are left for Maps 50-60**.
  - After that, 3-5 per 20 maps.
  - Every gap below competes for about 5 + 4 + 4 slots up to Map 100.

## 1. The map of the space

### Axes

| Axis | Values (code) |
|---|---|
| Trigger | AL always · CO while a condition (day, tide, Health, a count) · PL ⬆️ On Emerge · RD ✅ On Ready (once) · TU ⏱️ every turn / round · SW its swing (shape) · HI its hit lands (rider) · ST when struck / defending · KI 🎯 On Kill · PE 💀 On Perish · OT another unit's event (played, enters, dies) · HD hand, deck, pitch |
| Action | DMG damage · AMP more damage from its own hits · DOT ticks · CTL holds and delays · DEB debuffs / tokens on foes · BUF stats / tokens on itself or allies · DEF defence, dodges · HEA heal, cure · SUM summon, copy · MOV move · TEM tempo (speed, Wait, plays) · RES resources · CRD cards · INF sight, hiding · FLD field · MIN drawback |
| Target | SELF · FACE (the enemy facing / its target) · FR3 (target and both beside, front 3) · ROW (every enemy, a row or a path) · RND (random enemy) · BRAM (enemy bramble) · ATT (attacker or killer) · ALLY (one ally, or those beside) · ALLS (the whole side) · BOTH (both sides) · OWN (the player: resources, hand, own bramble) · FIELD |
| Element | physical, fire, ice, water, shock, poison, acid, bleed, sleep, decay, magic, dark |
| Shape (his scarcity ranks) | Arrow 1 · Bolt 2 · Dart 3 · Blast 4 · Beam 5; Powder (front 3) sits outside the ladder |

### 1a. Trigger × action: named skills, one main cell each

Each skill sits in its main cell only (Venomous = HI DOT, Arrow = TU DMG). The list per cell is in Appendix A.

| Trigger \ Action | DMG | AMP | DOT | CTL | DEB | BUF | DEF | HEA | SUM | MOV | TEM | RES | CRD | INF | FLD | MIN | all |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| AL always | . | 6 | . | . | 1 | 5 | **11** | 1 | 1 | . | 3 | 1 | 1 | 5 | . | 4 | 39 |
| CO while X | . | 2 | . | . | . | **16** | . | . | 1 | . | . | 1 | . | . | . | . | 20 |
| PL ⬆️ | 3 | . | 1 | 5 | . | 1 | 2 | . | 3 | 1 | 3 | 1 | 2 | . | 2 | . | 24 |
| RD ✅ | . | 1 | . | . | . | 3 | . | . | . | . | . | 1 | . | . | . | . | 5 |
| TU ⏱️ | 7 | . | 1 | 4 | 3 | 4 | . | 4 | 1 | 1 | 2 | **8** | . | . | . | . | 35 |
| SW swing | **8** | 4 | . | . | . | 1 | . | . | . | . | . | . | . | . | . | 1 | 14 |
| HI on hit | 2 | 1 | 5 | 7 | **8** | . | . | 1 | . | 1 | . | 2 | . | . | . | . | 27 |
| ST struck | 3 | . | 1 | . | . | . | 6 | . | . | . | . | . | . | . | . | . | 10 |
| KI 🎯 | 1 | . | . | . | . | 1 | . | . | . | . | . | . | . | . | . | . | 2 |
| PE 💀 | 1 | . | . | . | . | . | 1 | . | 1 | . | . | . | . | . | . | . | 3 |
| OT other unit | 2 | . | 1 | . | . | 3 | . | 1 | . | . | . | 2 | . | . | . | . | 9 |
| HD hand / deck | . | . | . | . | . | 1 | . | . | . | . | . | . | . | . | . | . | 1 |
| **all** | 27 | 14 | 9 | 16 | 12 | 35 | 20 | 7 | 7 | 3 | 8 | 16 | 3 | 5 | 2 | 5 | 189 |

**Targets:**
- SELF 64, FACE 42, OWN 24, ALLY 18, FR3 13.
- ROW, ALLS and BOTH 5 each; BRAM 4, ATT 4, RND 3.
- The space is "me and the unit in front of me". Whole-side effects are the evergreen field skills and the Lords.

**Elements:**
- 31 of the 189 carry an element.
- Most elements live as kinds of shapes (Section 3).

### 1b. The unnamed forms: "On X, do Y" on cards today

- 111 real cards carry 112 braced triggers.
- The top forms below show "cards (obtainable)".
- "Named twin" is a skill with the same rule under a name.

| Cell | Form | Cards | Named twin |
|---|---|---|---|
| KI RES | 🎯 gain Lumber | 11 (9) | none (Delivery is the ✅ form) |
| PL RES | ⬆️ gain Lumber | 8 (6) | Bounty (which also pays the foe) |
| PL CRD | ⬆️ Draw | 6 (6) | Excavate (Fossils only) |
| PE DOT | 💀 Poison 1 to its killer | 5 (3) | **Poisonous** (built; on no obtainable card) |
| PL DEF | ⬆️ Shield to allies | 4 (4) | Shield (itself only) |
| ST BUF | 🛡 +0/+1 itself | 4 (2) | none |
| PE MIN | 💀 exile itself | 4 (0) | none |
| KI BUF | 🎯 +0/+1 itself | 3 (3) | **Momentum {hp}** (Spoils) |
| RD BUF | ✅ Empower (mostly +0/+N itself) | 4 (4) | Empower |
| RD HEA | ✅ Nurse (itself or allies beside) | 4 (4) | Nursing (every turn) |
| PE DMG | 💀 2 to the enemies beside | 3 (3) | **Landslide** (built; on no card) |
| PL CTL | ⬆️ +2 Wait to the enemies beside | 3 (3) | ⬆️ Delay |
| PE CRD | 💀 Draw | 3 (3) | none |
| PL SUM | ⬆️ Growth Sprout | 3 (2) | **Sprout** (built; on no card) |
| OT BUF | ally played: grant it a skill | 3 (3) | Grant, Kin Rally |
| TU SUM | ⏱️ Spawn a token | 2 (1) | **Spawner** |
| RD DMG | ✅ deal damage | 4 (2) | none: "Inflict X damage" stays an action (owner 16:03) |

### 1c. Dense and empty regions

**Dense (named):**

| Cell | Names | What they share |
|---|---|---|
| CO BUF | 16 | "+stats (or a skill) while X": Diurnal, Nocturnal, Tide, Swarm, Pack, Carnage, Hoard, Timbered, Loyal, Usurper, Liege, King, Lone Wolf, Heat, Anadromous, Hibernate |
| AL DEF | 11 | Armor, Flying, Evasive, Sturdy, Dry, Mountain Climber, Immunity, Relict, Anchor, Supreme, Taunt |
| TU RES | 8 | Forestry, Quarrying, Mining, Prospecting, Tribute (the same rule as Prospecting), Masonry, Refining, Inherent Darkness |
| SW DMG | 8 | Cleave, Crab Claws, Pitchfork, Trident, Octolash, Bulldoze, Boomerang, Stealth |
| HI DEB | 8 | Daunt, Exploit, Expose, Corrode, Wet, Shock, Bludgeon, Pulverise |
| HI CTL | 7 | Strangle, Stun, Web, Blind, Confuse, Make Tipsy, Nullify |
| TU DMG | 7 | Arrow (and its kinds and the Bolts), Twin Shot, Snipe, Blast, Parasite, Dynamite, Immolation |

**Empty regions that matter for play** (no named skill and no braced form):

| Region | Today | What would live there | Gap |
|---|---|---|---|
| OT × CTL / TEM: react to the enemy's play or clock | Ambush and Trap deal damage only. The engine's On Enemy Ready hook is built and on no card | "When the enemy facing it becomes Ready: it gets +1 Wait" | G1 |
| Answers to holds | Wakeful covers Sleep only and is on no card. Echolocation and Keen Sense stop Blind. Fire thaws Frozen (an element rule). Cleanse (Renewal) takes debuffs, not holds | "Shake off Stun, Sleep or Frozen" | G2 |
| RES and CRD aimed at the enemy | Pickpocket's fallback; Plunder (Gold only) | Burn Lumber, a tax, junk cards, a peek | G3, G4 |
| HD row (hand, deck, pitch) | Devour; one card with a braced On Pitch | Choose, see, cut costs | G4 |
| KI and PE beyond damage, spawn and buff | Momentum, Stampede, Nova, Progeny, Thanatosis | 💀 a hold or debuff on the killer (Rend 💀 and Enfeeble 💀 are built, on no card) | small |
| MOV | Wave, Restless, Scurry (plus Bloodlust and the field movers) | Position by choice, edge or centre, a step aside | G6 |
| Comeback when your bramble is low | Last Stand, Riled and Defiance are built, on no obtainable card | Carriers, not rules | G7 |

## 2. Big gaps (proposals; names are placeholders)

**Budget under PREMDENSITY-1:**

| Band | Rule | Counted today (`analyse(60)`) | Left |
|---|---|---|---|
| Maps 41-60 | fewer than 1 a map (19 at most) | 14 on Maps 41-49: Pitchfork, Hoard, Stem, Armourer, Pack Howl, Scurry, Bola, Decay, Backstab, Fletcher, Rainmaker, Usurper, Coffee, Assault. None on Maps 50-60 | **5**; 8 if R2 makes Pack Howl and Assault plain and Pitchfork counts as a Fork kind (R1) |
| Maps 61-80 | 3-5 | 0 | 3-5 |
| Maps 81-100 | 3-5 | 0 | 3-5 |

SKILLRULE1 holds for every gap below: each skill is strong at Level 1 and fills a role no skill or kind fills. None is Lethal, Destroy / Exile or a cheat-spawn.

| # | Gap | Why it matters for play (`docs/feelings.md`) | Premiere | Example card idea | Fits a parked name of his |
|---|---|---|---|---|---|
| **G1** | **Forecast answers on the board.** A unit that reacts by itself when an enemy readies or is played, with a hold or a delay, not damage | Instant answers from hand exist (⬆️ Delay, ⬆️ Stun, the Darts, Tsunami). A standing guard is public (F3 fair). The opponent plays around it, which is the juke (feeling 1). Delay beats cancel (F4). It gives the player the tool that G1's CPU work gives the CPU. The hook exists | Maps 50-60 | Mongoose: "when the enemy facing it becomes Ready: +1 Wait to that unit, once a round" | Reflex, Instinct |
| **G2** | **Answers to holds.** A cleanse or ward for Stun, Sleep, Frozen, Bound, Webbed and the rest | 16 named holds, plus 3 braced ⬆️ Delay cards, against almost no answer. F3: the player must have an answer in the pool. Holds stack late (Powders, Darts, Petrify, Chained) | Maps 50-60 | Honey Badger: Wakeful – {Stun, Sleep, Frozen}; Oxpecker: each turn, an ally beside it sheds one hold | none needed: widen **Wakeful** (built, Sleep only) with kinds |
| **G3** | **Pressure on the economy.** Burn or tax the enemy's resources, in public | Settled rule (rules 10-19 SK2b): "costly cards need an economy the opponent can attack". Nothing does except Pickpocket's fallback and Plunder (Gold). Stone and Metal decks (Maps 41+) get a planning problem. A tax is a standing forecast | Maps 61-80 | Leafcutter Ant: its hits on the bramble burn 1 Lumber. Toll Goose: while it stands, the enemy's first card each turn costs 1 more | none |
| **G4** | **The card layer** (choose, see, deny cards). SKILLGAP1 put 10 names in the Codex as Planned (Fight or Flight, Sniff Out, Shoo, Burrow Back, Burrs, Trailblaze, Magpie, Hush, Clean Kill, Muffle); none is built | The HD row holds 1 named skill. PREMDENSITY-1 can't fit 10: pick 2. Hush (the next enemy On Emerge fizzles) answers big instant arrivals (F4). Sniff Out (look at 3, take 1) cuts variance | Hush in Maps 50-60, Sniff Out in Maps 61-80 | Meerkat Sentry: Hush. Truffle Pig: Sniff Out 3 | his names from SKILLGAP1 (Codex Planned) |
| **G5** | **Element identity in the magic band.** Attunement N – {element} (your hits of that element +N) is built and on no card | Each element gets a deck plan (Section 3c). Bolts, Blasts and Beams are his "more magical" shapes, and Maps 50+ are magic. It is a public, lasting aura the opponent can kill first (a target in the window, F2) | Maps 50-60 | Salamander Sage: Attunement 1 – Fire | none needed: Attunement exists |
| **G6** | **Position by choice.** Today a unit only moves by rule (Restless, Wave, Scurry on play) | Slot choice is the juke (feeling 1). A unit that steps aside from a visible threat makes the forecast a two-sided duel. Adjacency is already rich (Pack, Guard, Inspiring, Formation); lanes after the play are not | Maps 61-80 | Basilisk Lizard: once a fight, when an enemy at Wait 1 faces it, it steps to a free lane beside | Flank |
| **G7** | **Comeback when your bramble is low.** Last Stand (bramble at a third or less: {X}) is built and on no card | The comeback (feeling 6) has unit-HP forms (Rage, Desperado) but no bramble-HP form on a card. A public condition: the opponent sees it coming and can race or hold | Maps 61-80 (a premiere: players have never met it) | Old Badger: Last Stand – {+2/+2, Taunt} | Second Wind |

**Suggested order:**
- Maps 50-60: Beam (Section 3a, R1), G1, G2, G5, and Hush from G4.
- Maps 61-80: G3, G6, G7, and Sniff Out from G4.
- Maps 81-100: open.

## 3. Symmetry gaps

### 3a. Element × shape: carrier cards and first map

Each cell is "carrier cards · first map"; "–" means none.

| Shape (rank) | Physical | Fire | Ice | Water | Shock | Poison | Acid | Bleed | Sleep |
|---|---|---|---|---|---|---|---|---|---|
| Arrow (1): 30 cards | 19 · 4 | 6 · 10 | 3 · 21 | – | – | 2 · 15 | – | 2 · 24 (Serrated) | – |
| Bolt (2): 23 | n/a (bolts are magic) | 8 · 19 | 2 · 22 | 3 · 4 | 3 · 13 | 5 · 20 | 2 · 36 | – | – |
| Dart (3): 10 | n/a (no damage) | 2 · 29 | 2 · 37 | – | – | 2 · 34 | – | 2 · 29 | 2 · 16 |
| Blast (4): 12 | n/a | 2 · 40 | 2 · 38 | 3 · 33 | 3 · 25 | 2 · 36 | – | – | – |
| Beam (5) | Position Beam action, 1 card (Galactic Condor, an Easter egg) | – | – | – | – | – | – | – | – |
| Powder (front 3): 9 | – | – | – | – | 3 · 10 (Paralysis) | 4 · 8 | – | – | 2 · 8 |

**Verdict per empty cell:**

| Cell | Fill? | Why |
|---|---|---|
| **Beam, every element** | **Fill (R1)** | The rank-5 shape has no family. The rule exists: Position Beam fires a line from the unit's lane, the row from the edge, and takes a damage type. As one family with element kinds it is the rarest, longest-Wait forecast (F2 rows 3-4), and the board can draw its line (G2's telegraph). It belongs in the magic band (Maps 50+) |
| Dart × shock (a Paralysis Dart: N Stun counters on play) | Fill, as a kind | A single-target instant answer to a forecast (F4: answers should be instant). Paralysis Powder is the area form |
| Dart × acid (a Corrode Dart: strip N Armor on play) | Fill if Armor walls need an instant answer past Map 50 | Medium: Acid Bolt and Corrode exist |
| Dart × water (a Wet Dart) | Tidiness | Wet on hit and Water Bolt already set up the shock chain |
| Arrow × water, shock, acid | Tidiness | The Bolts cover the magic side; arrows stay physical with riders |
| Blast × acid | Tidiness, a little play | An Armor-ignoring area every 2nd round is strong in sieges; Acid Bolt premieres on Map 36 |
| Bolt / Blast × bleed, sleep; Powder × fire, ice | Skip | Bleed is a physical idea; area sleep is the Powders'; the Powders are fungal |

- **Scarcity check:** his ranks are 1-5; carriers run 30 / 23 / 10 / 12 / 1.
- Darts (rank 3) have fewer carriers than Blasts (rank 4).
- The two Dart fills above would put them back in order.

### 3b. Pairs and families

| Pair | Side A (carriers) | Side B (carriers) | Missing | Play or tidiness |
|---|---|---|---|---|
| Flying ↔ Tide | Flying 167. Answered by arrows (never miss a Flyer), Dogfighter 4, Web 3, Bola 3, Reach 7 (off road). Mach on no card | Tide 127, Supreme Tide 1. Answered by rule: Tide units are always Wet, so a shock hit deals +1 and chains | A Dogfighter for Tide; an Ebb caller (Moonpull's opposite) | **Tidiness.** Both sides have answers; Tide's comes from an element rule |
| Diurnal ↔ Nocturnal | 24 | 47 | A day peak (Full Moon has no sun twin); a day twin for Shade. Night-blind and Sun-shy are on no card | **Play.** The day half of the clock has half the payoffs, and feeling 9 needs both phases. Fix with carriers, not skills |
| Heat ↔ Frost | Heat 2 (planned premiere, Map 45), Dry 12 (resists heat) | Frost: built, 0 cards. Frostbite: 1, not obtainable | Frost on a card; a cold-resist light skill (Mountain Climber only covers the field) | Small play. They are one rule, "while hot / cold: {X}" (Section 4) |
| Loyal ↔ Usurper | Loyal 6 (your leader on the board) | Usurper 1 (theirs) | none | Filled |
| Liege ↔ King Slayer | Liege 2 (a King on your side) | King Slayer 1 (+N against Kings) | none | Filled |
| ⬆️ Emerge ↔ 💀 Perish, by action | ⬆️ damage, hold, spawn, defence, cards, resources | 💀 damage, spawn, Poison, cards | ⬆️ heal one ally (feelings G8, the chosen heal: 0 cards). 💀 hold or debuff (Rend 💀, Enfeeble 💀 built, 0 cards) | **Play.** ⬆️ Nurse the most wounded ally is the clutch save (feeling 3). It is a braced form and needs no name |
| Melee ↔ ranged answers | Thorns 31, Counterattack 2, Leech 8 | Reflect 1, Helmet 3, Canopy Cover 0 | Leech for shots | Small |

**The four token quadrants:**

| | Deals (offence) | Takes (defence) |
|---|---|---|
| **Foe worse** | ×0.5 Feeble: Enfeeble 3. Flat: Daunt 12, Intimidate 12, Weaken (Daunt kind), Render 0 (2 not obtainable), Scare 0, Majesty 0, Stench 0 | ×2 Fragile: Embrittle 4, with its on-hit kind shown as "Fragile". **Rend 0: the same on-hit Fragile tokens, a third name.** Flat: Exploit 3, Expose 2 |
| **Ally better** | ×2 Mighty: Embolden 3, Mighty 7. Flat: Sharpen 2, Inspiring 20, Empower, Assault 1 | ×0.5 Sturdy: Harden 4, Sturdy 5. Flat: Temper 1, Guard 0, Armor, Shield |

- **Timing kinds:** plain (every turn), on hit, ⬆️ and 💀.
  - All four exist in the rules for every quadrant.
  - Cards carry only the plain and on-hit kinds; ⬆️ and 💀 sit on no card.
- **Verdict:** the quadrants are complete in the rules.
  - The names crowd the "foe deals less" corner: 8 names.
  - Rend repeats Fragile; R2 retires it.

### 3c. Elements by role

`*` = built, on no obtainable card.

| Element | Shots | On hit | Area | Aura (+N) | Resist | Payoff |
|---|---|---|---|---|---|---|
| Poison | Arrow, Bolt, Dart, Blast, Powder | Venomous, Greater Poison | Poison Powder, Poison Gas* | Venom Master* | Immunity | Detonate*, Miasma*, Hunter {poison}* |
| Fire | Arrow, Bolt, Dart, Blast | Chilli (its attacks turn fire) | Immolation, Dynamite, Meteor* | Attunement* | Dry | Stop, Drop and Roll* (a defence) |
| Ice | Arrow, Bolt, Dart, Blast | every frost hit freezes | Absolute Zero, Avalanche* | Attunement* | the cold-immune status | Shatter* |
| Water | Bolt, Blast | Wet | Tsunami, Rainmaker | Attunement* | Tide, Swimmer* | the shock chain, Hunter {wet}* |
| Shock | Bolt, Blast, Paralysis Powder | Electricity | Chain Lightning*, Lightning* | Attunement* | **none** | the Wet chain |
| Acid | Bolt only | Corrode | **none** | Attunement* | **none** | **none** |
| Bleed | Arrow, Dart | Bleed, Hemorrhage* | Cleave's side hits carry it | none | none | Hunter {bleed}*, Frenzy* |
| Decay | none | Decay, Wither | Desecrate* | none | Immunity | none |

- **Acid is the thinnest element:** one shot and one rider.
- **Shock and Acid have no resist.**
- **No element has an aura on a card.**
- Play value comes from G5 (Attunement on cards). Acid gets an area only if sieges need one.

## 4. Named skills that should be plain effects

The owner's line: "Inflict X damage" stays an action. The same reading already serves Draw, Gain, Spawn, Empower, Nurse and Shield: the action name is the label.

### 4a. Candidates

| Skill | Cards (obtainable) | Cell | Why | Card text would read |
|---|---|---|---|---|
| Tribute | 3 | TU RES | The same rule and price as Prospecting (skill-costs says so) | "Prospecting 1" |
| Pack Howl (Map 43 premiere) | 1 | OT DOT | One card; a wrapper over On Ally Played | "When you play a Wolf: the enemy facing it Bleeds 1" |
| Kin Rally | 2 | OT BUF | A wrapper over On Ally Played. The braced "On Ally Played: that ally ..." form is on 3 cards (Cape Buffalo Bulwark grants it Sturdy) | "When you play a Kin: it gets +1/+1" |
| Gash | 1 | PL DOT | Bleed's ⬆️ form under its own name | "⬆️ Bleed 3 to the enemy facing it" |
| Render | 0 (2 not obtainable) | PL DEB | Daunt's ⬆️ form | "⬆️ Daunt 2 to the enemy facing it" |
| Assault (Map 49 premiere) | 1 | SW AMP | A name for a stat line (+N Attack on its own swings) | "+2 Attack when it swings", or print the Attack |
| Temper (planned premiere, Map 54) | 1 | RD BUF | ✅ Grant Armor to an ally. Rivergate Quartermaster carries the braced form (every ally) | "✅ An ally beside it: +1 Armor" |
| Rend | 0 | HI DEB | Lays the same Fragile tokens on hit as Fragile (Embrittle {when: hit}) | "Fragile 1" |
| Sprout | 0 | PL SUM | 3 cards carry the braced form | "⬆️ Spawn 1 Growth Sprout" |
| Landslide | 0 | PE DMG | 3 cards carry the braced form | "💀 2 to the enemies beside it" |
| Spawner | 2 | TU SUM | Ant Hill and Mother Carrier carry the braced form | "⏱️ Spawn 1 Ant Scout" |
| Progeny | 2 | PE SUM | Spawn's 💀 form | "💀 Spawn 2 Bee Swarmlings" |
| Poisonous | 0 (1 not obtainable) | PE DOT | 5 cards carry "💀 Poison 1 to its killer" braced | Keep the braced text, or the reverse (4b) |
| Thresholds: Requiem, Dirge, Tally, Muster, Beset, Throng, Almanac, Onslaught, Riled | 0 each | CO BUF | 9 names for "with N+ of X: +2/+2". Carnage (Map 17) stays | "With 3+ foes fallen: +2/+2" |
| Hand counts: Plenty, Scarcity, Full Hand, Lean, Against All Odds, and the foe forms | 0 (Plenty: 1 not obtainable) | CO BUF | 8 names for "with N cards in hand" | "With 4+ cards in hand: {X}" |
| Field states: Frost, Rain, Storm, Mistwalker, Salt, Drought, Season (Heat kept or folded) | Heat 2, Storm 2 (not obtainable), the rest 0 | CO BUF | One rule, "while {state}: {X}". Bloom and Encore already read field conditions this way | "While it rains: +1/+1" |
| Forestry, Quarrying, Mining, Prospecting | 4 / 2 / 2 / 2 | TU RES | Delivery's resource is a parameter (owner 11-18: "Delivery is sufficient. The {Resource} is a parameter."). These are Delivery {every turn} by resource | "Delivery {Stone}, every turn". **His names (ECONSK1): an option only** |

**Looked at; they stay named:**
- Delivery: 19 cards.
- Momentum: 9.
- Esprit: 10.
- Carrion: 4, reworked by him.
- Bulwark: 4; it has its own token.
- Prepare: his.
- Armourer: his family (ARMOURER2-1).
- Bounty: his ("to be rethought").
- Nova, Earthquake, Tsunami, Absolute Zero: board-wide evergreen, by his ENG25 rule.

### 4b. The opposite: forms used often enough to earn a name (or a form)

| Form | Cards | Proposal |
|---|---|---|
| 🎯 gain Lumber | 11 | Show it as **Delivery 🎯**, a form of Delivery (the hub already counts it so); no new name |
| ⬆️ gain Lumber | 8 | **Delivery ⬆️**, the same way |
| ⬆️ / 💀 Draw | 6 / 3 | Stays the Draw action (already a label) |
| 💀 Poison 1 to its killer | 5 | If Warning Colours comes later, these 5 carry Poisonous; otherwise plain |
| 🎯 +0/+1 itself | 3 | **Momentum {hp}** (Spoils): the same rule; use the name |
| 🛡 +0/+1 itself; ✅ Empower | 4 / 4 | "Grows when struck / when Ready": plain reads clearly |
| ✅ deal damage | 4 | Plain (owner 16:03) |

## 5. Recommendations (owner decisions, for filing)

The 5 changes with the most play value per word. Each body is under 100 words.

```json
[
  {"id": "SKSPACE1-1", "status": "YET", "kind": "Rule", "area": "Skills", "group": "game", "asked": "2026-12-24", "source": "SKSPACE1 (docs/design/skillspace-2026-12-24.md)",
   "title": "The shape ladder under the new-skill limit",
   "body": "Your shapes: Arrow 1, Bolt 2, Dart 3, Blast 4, Beam 5. Beam has no family: only the Galactic Condor's Position Beam action (a line from its lane, takes a damage type). Proposal: (1) a new element on a shape players know is a kind and rides free under PREMDENSITY-1; a new shape or family counts. (2) Beam becomes one family with element kinds, premiered once in Maps 50-60 (the magic band) on long-Wait rares: a line hit is a big, visible forecast.",
   "options": ["a) Both", "b) Kinds ride free; Beam later", "c) Every kind counts as a new skill"], "default": "a"},
  {"id": "SKSPACE1-2", "status": "YET", "kind": "Design", "area": "Skills", "group": "game", "asked": "2026-12-24", "source": "SKSPACE1",
   "title": "Thin skill names become plain effects",
   "body": "Twelve names wrap one trigger and action or repeat another skill: Tribute (= Prospecting), Rend (= Fragile), Sprout, Landslide, Spawner, Progeny (their braced forms are already on cards), and Pack Howl, Kin Rally, Gash, Render, Assault, Temper. Proposal: their cards read as plain lines (\"When you play a Wolf: the enemy facing it Bleeds 1\"); rules and prices unchanged. Frees Maps 43 and 49's premiere slots and Map 54's plan for new families.",
   "options": ["a) All twelve", "b) The six duplicates only", "c) Keep the names"], "default": "a"},
  {"id": "SKSPACE1-3", "status": "YET", "kind": "Design", "area": "Skills", "group": "game", "asked": "2026-12-24", "source": "SKSPACE1",
   "title": "A unit that answers forecasts by itself",
   "body": "Answers from hand exist (Delay, Stun, Darts, Tsunami), but no unit on the board reacts when an enemy readies or is played, except with damage (Ambush, Trap). The On Enemy Ready hook is built, on no card. Proposal: one family, e.g. when the enemy facing it becomes Ready, that unit gets +1 Wait (once a round). Public, so both sides plan around it (feelings F3, F4). Premiere in Maps 50-60; a mongoose. Name yours (parked: Reflex, Instinct).",
   "options": ["a) Premiere in Maps 50-60", "b) After Map 60", "c) No"], "default": "a"},
  {"id": "SKSPACE1-4", "status": "YET", "kind": "Design", "area": "Skills", "group": "game", "asked": "2026-12-24", "source": "SKSPACE1",
   "title": "Answers to holds: Wakeful as a family",
   "body": "Holds are dense (16 named: Stun, Web, Strangle, Blind, Absolute Zero, the Powders and Darts ...); answers are nearly absent: Wakeful (Sleep only) is on no card, and Cleanse takes debuffs, not holds. Proposal: Wakeful takes kinds, Wakeful – {Stun, Sleep, Frozen ...}, plus one form that sheds one hold from an ally beside it each turn. No new name. Premiere in Maps 50-60, where holds stack. Example: honey badger, oxpecker.",
   "options": ["a) Kinds and the ally form", "b) Kinds on itself only", "c) No"], "default": "a"},
  {"id": "SKSPACE1-5", "status": "YET", "kind": "Design", "area": "Skills", "group": "game", "asked": "2026-12-24", "source": "SKSPACE1",
   "title": "Skills that pressure the enemy's economy",
   "body": "Settled rule (rules 10-19 SK2b): costly cards need an economy the opponent can attack. Only Pickpocket's fallback and Plunder (Gold) touch it. Proposal: one family with two kinds, both public: its hits on the bramble burn N Lumber; or while it stands, the enemy's first card each turn costs 1 more. Stone and Metal decks of Maps 41+ then plan around it. Premiere in Maps 61-80. Example: leafcutter ant, toll goose.",
   "options": ["a) Burn on bramble hits", "b) The tax while it stands", "c) One family, both kinds", "d) No"], "default": "c"}
]
```

## Appendix A: every named skill by cell

**How it was counted:**
- The 189 skills on obtainable cards, by their player names.
- Kinds (Fire Arrow, the Bolts, the Dart and Blast elements) sit under their family.
- The tables in Section 1 were computed from this list.

| Trigger | Action: skills |
|---|---|
| Always | **AMP** Dogfighter, Fencing, Fletcher, King Slayer, Mighty, Reach; **BUF** Broodkeeper, Hatchling, Kinship, Pack Leader, Stem; **CRD** Natural Leader; **DEB** Intimidate; **DEF** Anchor, Armor, Dry, Evasive, Flying, Immunity, Mountain Climber, Relict, Sturdy, Supreme, Taunt; **HEA** Herbalist; **INF** Echolocation, Illuminate, Invisible, Keen Sense, True Sight; **MIN** Chained, Dictator, Injured, Slow; **RES** Barter; **SUM** Chrysalis; **TEM** Huge, Swift, Tiny |
| While X | **AMP** Desperado, Rage; **BUF** Anadromous, Carnage, Diurnal, Heat, Hibernate, Hoard, King, Liege, Lone Wolf, Loyal, Nocturnal, Pack, Swarm, Tide, Timbered, Usurper; **RES** Coppice; **SUM** Bloom |
| ⬆️ Emerge | **BUF** Mimic; **CRD** Draw, Excavate; **CTL** Absolute Zero, Sleep Dart (+ kinds), Tsunami, ⬆️ Delay, ⬆️ Stun; **DEF** Fortify, Shield; **DMG** Deal damage, Earthquake, Pounce; **DOT** Gash; **FLD** Field Breaker, Rainmaker; **MOV** Scurry (⬆️ Swap); **RES** Bounty; **SUM** Brood, Bulwark, Offspring; **TEM** Gorge, Hype, Prepare |
| ✅ Ready | **AMP** Chilli; **BUF** Empower, Sharpen, Temper; **RES** Delivery |
| ⏱️ Every turn | **BUF** Armourer, Embolden, Forged Blade, Harden; **CTL** Bola, Paralysis Powder, Sleep Powder, Smoke Bomb; **DEB** Embrittle, Enfeeble, Irradiated; **DMG** Arrow (+ kinds, Bolts), Dynamite, Ice Blast (+ kinds), Immolation, Parasite, Snipe, Twin Shot; **DOT** Poison Powder; **HEA** Cure, Foraging, Nursing, Regenerate; **MOV** Restless; **RES** Forestry, Inherent Darkness, Masonry, Mining, Prospecting, Quarrying, Refining, Tribute; **SUM** Spawner; **TEM** Coffee, Hasten |
| Swing | **AMP** Assault, Backstab, Siege, Twin Strike; **BUF** Inspiring; **DMG** Boomerang, Bulldoze, Cleave, Crab Claws, Octolash, Pitchfork, Stealth, Trident; **MIN** Recoil |
| On hit | **AMP** Pierce; **CTL** Blind, Confuse, Make Tipsy, Nullify, Strangle, Stun, Web; **DEB** Bludgeon, Corrode, Daunt, Exploit, Expose, Pulverise, Shock, Wet; **DMG** Electricity, Puncture; **DOT** Bleed, Decay, Greater Poison, Venomous, Wither; **HEA** Leech; **MOV** Wave; **RES** Pickpocket, Plunder |
| Struck | **DEF** Endurance, Guardian, Helmet, Ink, Rampart, Shell; **DMG** Counterattack, Reflect, Thorns; **DOT** Poison Barbs |
| 🎯 Kill | **BUF** Momentum; **DMG** Stampede |
| 💀 Perish | **DEF** Thanatosis; **DMG** Nova; **SUM** Progeny |
| Other unit | **BUF** Esprit, Grant, Kin Rally; **DMG** Ambush, Trap; **DOT** Pack Howl; **HEA** Carrion; **RES** Salvage, Scavenge |
| Hand / deck | **BUF** Devour |

**Placed by judgement** (two cells fit equally):
- Hatchling, Stem and Chrysalis: Evomax steps, not effects of their own.
- Parasite: a deploy rule plus a feed each turn.
- Smoke Bomb: random, both sides; it hides allies and blinds foes.
- Hasten: tokens for allies, put under tempo.
- Scurry: the hub's name for the Swap action. It has no skill key of its own, yet counts as Map 43's premiere.
