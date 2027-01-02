# Bramblewood effects catalogue (2026-10-03)

**Purpose:** a menu of visual effects we like, where each one belongs in the game, and how to build it. Pick from here when planning polish batches.

**Status key:** ✅ live · 🧪 experiment chosen · 📝 idea

## The toolbox (how anything here gets built)

Six techniques, cheapest and most compatible first. The tag in brackets is how the tables below refer to each one.

**1. CSS only [CSS]**
- *What it is:* gradients, blend modes, masks, filters, 3D transforms, and `@property`-animated variables.
- *Runs on:* the real card and DOM elements.
- *Browsers:* all.
- *Cost:* very low.

**2. SVG filters on DOM [SVG]**
- *What it is:* `filter:url(#id)` with `feTurbulence`/`feDisplacementMap`/`feSpecularLighting`.
- *Runs on:* the real DOM, so it can *distort* elements.
- *Browsers:* Chrome and Firefox are solid; Safari's support for SVG filters on HTML is patchy (test first).
- *Cost:* medium. It's heavy if animated over large areas.

**3. Canvas overlay [Overlay]**
- *What it is:* a WebGL or 2D canvas laid over or under the DOM. This is what the map effects and Atmosphere use today.
- *Runs on:* its own pixels only. It can't touch the DOM.
- *Browsers:* all.
- *Cost:* low–medium.

**4. Shader on our own art [Art shader]**
- *What it is:* WebGL that samples our images (the splash, map art, card art). This is the splash shader.
- *Runs on:* any image we have as a file.
- *Browsers:* all.
- *Cost:* low–medium.

**5. HTML-in-Canvas [DOM shader]**
- *What it is:* live DOM rendered into a WebGL texture (`texElementSubImage2D`), so real post-processing works on the board and cards.
- *Runs on:* the real DOM, as pixels.
- *Browsers:* Chrome only, as an origin trial.
- *Cost:* medium.

**6. View Transitions [Transitions]**
- *What it is:* `document.startViewTransition` snapshots the old and new screens and animates between them with CSS.
- *Runs on:* whole screens or named elements.
- *Browsers:* Chrome and Safari; Firefox recently.
- *Cost:* low.

**Rule of thumb:** use the cheapest technique that looks right.
- CSS for anything on cards and buttons.
- Overlays and art shaders for scenery.
- HTML-in-Canvas only as a Chrome enhancement, always with a fallback.

---

## Card and collectible effects

| Effect | What it looks like | Where | How | Status |
|---|---|---|---|---|
| **Holo foil** | A rainbow band and fine sparkle texture that slides as the light moves, with a glare spot and a slight 3D tilt toward the pointer or phone tilt | Foil copies in the Nest and the card detail view, Rare+ pack reveals; later alt-art | [CSS] colour-dodge layers driven by pointer variables | ✅ v2: three rarity looks (pearl for Rare–Super Rare, rainbow for Epic–Quest Unique and foil commons, cosmos with twinkling glitter for Legendary+) |
| **Chrome / polished metal** | Mirror-like streaks that slide across a metal frame or lettering, like a chrome emblem | Legendary/Mythic frames, Rank S badge, title text, the "Golden Case" pack | [CSS] stacked linear gradients with hard stops and `background-clip:text` for lettering; the streak position follows the pointer. A truer chrome: [Art shader] with a matcap (a sphere-lit reference image) | ✅ gold-leaf rim with a sliding streak on Legendary+ cards (2026-10-04); badges and lettering 📝 |
| **Shine sweep** | One diagonal glint crossing the card or button | NEW cards, rewards, a button that becomes available | [CSS] moving masked gradient (partly live) | 🟡 partial |
| **Sparkle / glitter** | Tiny four-point stars twinkling at random spots | Foils, Mythic cards, first-clear badge | [CSS] a few pseudo-elements with randomised delays, or [Overlay] particles for many | 🟡 on cosmos foils |
| **Old paper / aging** | Yellowed parchment with fibre texture, foxing spots, darkened worn edges and torn corners | Name scrolls (✅ drawn), quest scrolls, lore pages, Hall of Fame "Antique" editions | [CSS] an `feTurbulence` noise image as a data URI, radial vignettes, edge masks; a sepia filter for Antique | 🟡 partial |
| **Embossed gold leaf** | Raised, shiny gold lettering and ornaments | Legendary names, Grace/Ecclesia frames | [CSS] layered text-shadows (highlight up-left, shadow down-right) plus a gold gradient fill; [SVG] `feSpecularLighting` for real emboss | 📝 |
| **Iridescent / pearl** | A soft shift between pastel hues by viewing angle, gentler than holo | Uncommon/rare frames, leader cards | [CSS] the holo recipe with a low-saturation conic gradient and `soft-light` | 📝 |
| **Stained glass** | Jewel-tone panes with dark lead lines and light shining through | Ecclesia/Grace cards, the Grace resource | [CSS] clip-path panes, or [Art shader] on the card art: Voronoi cells plus a glow | 📝 |

### Card treatment centre (2026-10-08)
The Effects Lab's **Card treatment centre** shows every print finish on the same card (pick the card, hover or auto-tilt to move the light). Classes are `is-holo holo-<name>` in `arena_template.html`; `decorateHolo()` adds the layers and the pointer drives `--hx --hy --hbx --hby`.

| Finish | Look | Status |
|---|---|---|
| Pearl | soft pastel sheen | ✅ live (Rare–Super Rare foils) |
| Rainbow holo | classic rainbow band | ✅ live (Epic–Quest Unique, foil commons) |
| Cosmos | deep-space band and twinkling glitter | ✅ live (Legendary and up) |
| Hex | honeycomb lattice that lights up in rainbow | 🆕 ready to assign |
| Etched | engraved metal lines on the frame only; the art stays clean | 🆕 ready to assign |
| Cracked ice | shattered-ice shards that flash as you tilt | 🆕 ready to assign |
| Gold leaf | warm gold sheen and gold rim (prestige/event) | 🆕 ready to assign |
| Reverse holo | rainbow foil on the frame, art left plain | 🆕 ready to assign |
| Prism | sharp prismatic facets that turn with the light | 🆕 ready to assign |
| Aurora (`holo-aurora`) | slow northern-lights curtains of green, teal and violet | 🧪 Lab only (2026-10-14) |
| Galaxy swirl (`holo-galaxy`) | violet and blue spiral arms turning around the light over a star field | 🧪 Lab only |
| Molten gold (`holo-molten`) | hot gold sheen, glowing rim, liquid gold dripping from the top edge | 🧪 Lab only |
| Frost crystal (`holo-frost`) | fern-like ice crystals grow in from the corners and thaw, over a cold sheen | 🧪 Lab only |
| Oil slick (`holo-oilslick`) | thin-film rainbow in organic blotches that slide with the light | 🧪 Lab only |
| Sakura (`holo-sakura`) | pink sheen with cherry petals drifting down the card | 🧪 Lab only |
| Glitter field (`holo-sparkle`) | dense multicolour glitter flashing where the light falls, plus glints | 🧪 Lab only |
| Holo scanlines (`holo-scanline`) | fine scanlines, a rolling bright bar and the odd flicker | 🧪 Lab only |

The Lab-only finishes live in `tools/effects-lab/lab-foils.css`. Molten gold, Sakura, Glitter field and Frost crystal also need a `.foil-fx` child layer, which the Lab's `decorateLabFoils()` adds; to ship one, copy its CSS block into `arena_template.html` and have `decorateHolo()` add the same `.foil-fx` markup.

The same finishes can be previewed in game from **Codex → 🔍 View large** (admins see all of them; players see Plain and the foil they own). There the light is driven by the card's turn (trig on the spin angle) rather than the pointer.

## Battle effects

| Effect | What it looks like | Where | How | Status |
|---|---|---|---|---|
| **Ripple / shockwave** | A ring of distortion expanding from an impact | Castle hit, big crits, a Swamp splash | Background only: [Overlay]. Real board distortion: [DOM shader] (Chrome) or a short [SVG] displacement pulse | ✅ floor ring (`layer.wave`); 🧪 DOM ring that blurs and brightens what's under it and shoves nearby cards (`SkillFX.shockwave`, Lab, 2026-10-14) |
| **Heat haze** | A wavering shimmer of the air | Fire cards, volcano and foundry maps, burning castle | Maps: [Art shader]/[Overlay] (✅ on maps). Over cards: [SVG] animated displacement on a small region, or [DOM shader] | 🟡 maps only |
| **Burn / dissolve** | The card burns away from the edges with glowing embers | Death, discard, "castle destroyed" | [CSS]: a ragged-edge SVG mask slides up through the card, a matching glow line rides the edge, embers lift off (`burnAwayVfx`). An [Art shader] noise version would look richer | ✅ card deaths and the falling castle (shudder + dust + burn under the Victory/Defeat sign), 2026-10-04. Discards keep their fly-to-pile animation (a pitch isn't a death) |
| **Pixel shatter** | The card breaks into its own pixels, which fall and fade | Token deaths, "Exile" | [Overlay] 2D canvas: draw the card art, then animate blocks | 📝 |
| **Frost creep** | Ice crystals grow in from the edges | Frozen status | [CSS] masked crystal texture with an animated mask size | 📝 |
| **Chromatic split / glitch** | Red and blue edges split apart, with jittering slices | Shock status, Devilry cards, crits | [CSS] offset drop-shadows plus `clip-path` slice animation | 📝 |
| **Rim light / outline glow** | A bright edge around the active card | Selected, playable, the attacker this beat | [CSS] drop-shadow (live); [Art shader] rim on the art's alpha for pixel-perfect outlines | 🟡 |
| **Weather on the felt** | Rain splashes and ripples, drifting leaves, snow settling, a lane glow at your turn start | The battlefield, per map | [Overlay] under the cards (same system as the maps) | ✅ v1 (rain + splash rings on wet maps, map looks elsewhere, your-turn lane glow) |
| **Lit felt (texture + lighting)** | The battlefield cloth has a woven surface with real normals, lit by a warm lamp that drifts and leans toward the pointer | Every battle | [Overlay] shader: a procedural height field → normal → diffuse light (`u_felt`) | ✅ v1 (2026-10-05) |
| **Impact lights** | Each hit briefly lights the felt around the target, coloured by damage type (warm/orange/blue/green), bigger for castle hits and heavy blows | All combat, fire deaths | [Overlay] shader point lights (`layer.flash`, up to 4 at once) | ✅ v1 (2026-10-05) |
| **Hit-stop, shake, squash** | A frame freeze on big hits, screen shake, cards squashing on landing | All combat | [CSS]/GSAP (D16 polish) | 🟡 |

## Screens and transitions

| Effect | What it looks like | Where | How | Status |
|---|---|---|---|---|
| **Page curl** | A page turns with a curling corner and a shadow | Codex pages, quest log, lore, Home → map | Simple: [Transitions] plus a CSS 3D rotate with a moving shadow gradient (a "flip", not a true curl). True curl: [DOM shader] mesh (Chrome), or [Art shader] for pages that are images | 📝 |
| **Pixelate transition** | The screen blocks into big pixels, then resolves into the next screen | Entering a battle, map travel | [Transitions] with a stepped `filter`/mask; or [DOM shader] for a real pixelate | 📝 |
| **Ink wash / watercolour bleed** | New screens bloom in like ink on wet paper | Lore, faction choice, the end of the campaign | [Transitions] with an animated noise mask | 📝 |
| **Depth parallax** | A flat painting gains real depth: near things move more than far things as you tilt or move | Home and splash; later raid splash and map headers | [Art shader] plus a greyscale depth map per scene | ✅ v1 on the splash and Home (hand-authored depth map) |
| **God rays, bloom, fireflies** | Light shafts and glowing motes | Splash, Home, maps | [Art shader]/[Overlay] | ✅ |
| **Water, wind, caustics** | Moving water, swaying foliage | Splash, maps | [Art shader]; the splash's water mask (green channel of `art/splash_depth.png`, from `tools/make_splash_depth.py`) keeps the ripples and glints on the river only, so blue birds and flowers stay still | ✅ (mask ✅ 2026-10-04) |
| **CRT / film grain / vignette** | Retro screen or old-film looks | Optional "atmosphere packs" | [Overlay] noise plus CSS; [DOM shader] for real CRT curvature | 📝 |
| **Rain on glass** | Droplets running down the screen | The 🌧️ Rain atmosphere | [Overlay] 2D droplets with refraction faked by blur | 📝 |

---

## Chosen experiments (your picks, 2026-10-03)

1. **Holo foil, for ease and immediacy.** ✅ Shipped today, as CSS on the real card rather than WebGL.
   - Why CSS: every card can have it, it works in every browser, and it costs no GPU contexts.
   - ✅ 2026-10-04: on the card detail view for foil cards (with a ✨ Foil chip), and one look per rarity band: pearl, rainbow, cosmos (`holoClass(d)`).
   - Next: add it to alt-art (T6).
2. **Depth-map parallax, for scale.**
   - **Pipeline:** one depth image per painted scene, from a monocular depth model run offline, or painted by hand. Then a shader that offsets each pixel by depth × camera offset, with edge stretching kept small.
   - **Scale:** the same rig then works for every future painted backdrop: raid splashes, map headers, event banners.
3. **Weather on the battlefield (#5, interesting).**
   - Uses the existing map-overlay system, placed under the cards: rain with splash rings on wet maps, embers on fire maps, snow on the tundra, leaves in the forest.
   - Adds a soft lane glow at the start of your turn.
   - It reads the current battlefield background to choose the weather.

**Not chosen yet, but worth a Chrome-only spike later:** a HTML-in-Canvas castle-hit shockwave (the most "wow" per line of code).

---

## Recommendations: what to add next (Claude's opinion, 2026-10-05)

**The principle behind the order:** spend effort where the player's eyes and ears already are. That means:
- **the board during combat**, where they spend about 70% of their time;
- **reward moments** (packs, levels, the Hero);
- **the cards themselves**, not menus.

Each list is ranked by payoff for effort. ✅ marks the ones built today as a first taste of each list.

### Animation (GSAP and CSS)

| # | Add | Why it matters | Effort |
|---|---|---|---|
| A1 ✅ | **Anticipation and follow-through on attacks:** a 90 ms lean back before the lunge; the target squashes about 6% and recoils; on heavy hits, a 50–70 ms hit-stop (both cards freeze) | This is the single biggest thing that makes hits feel heavy. Today the lunge starts and ends cleanly, which reads as "moved", not "struck" | S. It lives in `animateAttacker`; the hit-stop is a GSAP timeline pause |
| A2 ✅ | **Better damage numbers:** they arc up and away from the attacker, scale with damage, a crit stamps in with a slight rotation, and poison ticks are smaller and green | The numbers carry the outcome; right now they're readable but flat | S |
| A3 | **Idle life on the board:** each card breathes about 1 px, out of phase with the others, and blinks its Wait ring when it's about to act | A still board looks paused. This must animate the *inner* `.card-tile` only, so the snap guard isn't fooled | S |
| A4 | ✅ **Hero moments:** a crystal forms over the craft button, spins and drops (tinted by kind); the Hero card lifts inside a rotating gold ring the next time you open the Hall after a level-up | It's the newest feature and the only progress the player built themselves. It should feel like a ceremony | Built |
| A5 ✅ | **Pack reveal build-up by rarity:** light leaks from the pack's seams before it bursts (gold for Legendary+), with a half-second "held breath" for Rare+ | Gacha feel is mostly the wait before the reveal | M |
| A6 | **The map pawn walks:** your token walks the dotted path to the next node and does a little hop on arrival | The Conquest map currently teleports you between nodes | M |
| A7 ✅ | **Wait countdown flip:** the ⏳ ring flips like an hourglass when Wait ticks down | It teaches the Wait rule without any text | S |

### Shaders ("OpenGL": textures and lighting)

| # | Add | Why it matters | Effort |
|---|---|---|---|
| G1 | ✅ **Shockwave on the felt:** castle hits and blows of 8+ send a ring of light, with a dark trough behind it, rolling across the battlefield in the damage colour (`layer.wave`, `u_wave`) | It's the "wow" moment of combat, and it reuses the light pipeline | Built |
| G2 ✅ | **Card shadows on the felt:** the shader gets the card rectangles (up to 12 as uniforms) and draws soft shadows away from the lamp, which moves with the pointer | This is what makes the felt read as a table with objects on it rather than a backdrop. The biggest depth win available | M |
| G3 ✅ | **A material per map:** a wet sheen with specular highlights on Swamp and Coral, charred ash cracks glowing on Ashen Peak and the Foundry, frost on the Tundra, sand ripples on the Savanna. It's one `u_material` switch in the felt code | Every map currently has the same cloth or plain light. A material makes each map feel like a place you're standing on | M |
| G4 | **Noise dissolve for deaths:** an art-shader burn that eats the actual card art along noise, replacing the CSS ragged mask | Richer than today's burn, but the CSS version already works | M–L |
| G5 ✅ | **Volumetric lamp in the caves:** the fog thickens away from the pointer lamp, and cards outside the light go dim | The caves would feel like a dungeon. It fits the lore | S |
| G6 | **Heat haze over fire cards:** an SVG displacement over a small region while a heat card is on the board | Lovely, but Safari is unreliable and it costs more | M |

**Performance guard:** every item stays inside the existing single overlay canvas (no new WebGL contexts) and switches off under the low-memory default.

### Sound (Web Audio, then real samples)

| # | Add | Why it matters | Effort |
|---|---|---|---|
| S1 | ✅ **Stereo position:** hits and deaths are panned to where they happen on screen (`SoundKit.at(el, fn)`) | You can *hear* which lane took the hit. A cheap, big gain on headphones | Built |
| S2 | ✅ **Richer hits:** a thwack with ±8% random pitch so exchanges don't sound looped; heavy blows add a low boom and a crack (`SoundKit.hitAt`) | The old hit was a single square-wave beep, the most-played and weakest cue we had | Built |
| S3 | **Swap the top 5 cues for CC0 samples:** card play, draw, light hit, heavy hit and death, from Kenney's Impact and Casino packs, each with 2–3 variants | Synthesis has hit its ceiling for "physical" sounds. Real recordings of card on felt and wood on wood will sound better than any oscillator. **Needs you to drop the files into `audio/`;** I can't download from this workspace | S once the files are in |
| S4 ✅ | **Ducking:** ambience dips about 6 dB under castle hits, deaths and fanfares, then breathes back | Makes the big moments land without making them louder | S |
| S5 ✅ | **Danger layer:** a soft heartbeat under 25% castle HP, and a sudden-death stinger at turn 20 | It signals tension without the UI having to shout it | S |
| S6 ✅ | **Rival voices:** a short Animal-Crossing-style babble per people (clipped and low for the Legion, chirpy and fast for the Sunfeathers, sly and nasal for the road-folk) under the taunt bubbles and opener | It gives rivals presence (immersion #3) cheaply, and it builds on the existing `voiceTone` | M |
| S7 ✅ | **Music, at last:** a generative loop per people (Legion: frame drum and low brass drone; Sunfeathers: pan flute, shakers and claps; Road-folk: plucked strings and an accordion-like reed), which gets busier as the castles drop | It's the one big audio gap. It waits on your D17 call (cosy, chiptune or mixed) | L |
| ✅ | **Hero cues:** a glassy crystal forming for Materia (`materiaForm`), a rising bell arpeggio for a level-up (`heroLevel`) | They go with A4 | Built |

**Built 2026-10-05, later:**
- A1: struck cards squash and recoil; heavy blows get a 70 ms hit-stop, skipped at fast speed.
- A2: chunky gradient damage numbers.
- G2: card shadows on the felt.
- S4: ambience ducking.
- S5: a heartbeat and a red edge under 25% castle HP, faster under 10%, plus a sudden-death sting.

**Built 2026-10-05, night:**
- G3: terrain floors get a material. Wet maps have slow specular glints; fire, foundry and storm maps have ember cracks that breathe; the tundra has frost bloom with glittering crystals; the savanna has faint sand ripples.
- A5: light rays leak from the pack before it bursts, coloured by the best card inside (blue Rare, violet Epic, gold Legendary+). Each Rare+ card glows and holds for 0.5–0.75 s with a rising shimmer before it flips. Reveal all skips the wait.
- S6: rivals babble their taunt in the versus opener, with a voice per people (`SoundKit.babble`). It's seeded by the line and rides the Voice slider.

**Built 2026-10-07, evening:**
- A7: a small ⏳ turns over above the Wait badge each time Wait ticks down (Low effects and up).
- G5: in cave fights the dark closes in away from your pointer and cards outside the lamplight dim by about 30% (Medium and up; `mountCaveLamp`).
- S7: battle music (`BattleMusic`), synthesised live. The rival's people picks the band: Legion frame drum and brass drone, Sunfeather pan flute, shaker and claps, Road-folk plucked strings over a reed; beasts, the Deep, the hive and plain folk borrow the nearest band. It builds in three steps (percussion from round 5 or a castle under 60%; bass and a busier tune in sudden death or under 30%), rides the 🎵 slider, ducks under big moments, and has its own Settings switch (🎼 Battle music).

### What I'd do next, in order (original list)
1. A1 (anticipation and hit-stop).
2. G2 (card shadows).
3. S4 + S5 (ducking and the danger layer).
4. S3, as soon as you add sample files.
5. G3 (map materials).
6. S6 (rival voices).

That covers about two sessions. A1, G2 and S4 together will change how a fight *feels* more than anything else on these lists.


---

## 2026-10-06 additions

**Skill effects:** `bramblewood-skillfx.js` is shared by the game and the Effects Lab.
- **Arrow and Fire Arrow (live).** The full sequence:
  - **Draw:** the archer leans back while the arrow is pulled along the line of fire, with a bow creak; fire arrows light a flickering flame at the tip.
  - **Release:** the archer snaps forward and recoils, and a bowstring ring pops.
  - **Flight:** an arcing, accelerating arrow; fire arrows leave an ember trail.
  - **Impact:** the arrow sticks and quivers, the target is knocked back and splinters fly. Fire arrows add a flame burst, an ignite ring and a scorched edge. The battlefield floor lights up at the impact.
- **Prototypes, not wired into skills yet:** Volley, Pierce, Poison dart, Frost bolt, Chain lightning, Heal, Shield up, Rally.

**Cards (live):**
- **Crits:** the number is bigger and hotter on a spinning gold starburst, and a CRIT! stamp lands on the card. This replaces the separate "💥 Crit!" text.
- **Typed damage:** the icon sits beside the number, so the gradient no longer washes it out: ☠️ poison, 🩸 bleed, 🔥 fire, ❄️ cold, 🧪 acid, 🛡 blocked.
- **Normal death:** the card topples back, greys out and crumbles into leaves and dust. The red bleed-out is now only for bleed deaths.
- **Heal sound v2:** a warm rising chord with a sparkle on top.
- **Card face:** names sit at the top of the card; ability badges sit between the Attack and Health chips; the 🪽 wing is 20% larger; cost and Wait show as pips (one log per Lumber, one hourglass per turn), with a number only past 4.

**Card prototypes (Lab only):** summon slam, hourglass flip on Wait, idle breathing, shine sweep, ready pulse.

**Board ambience (live, late morning):**
- **Castle cracks:** three crack layers at ≤66%, ≤33% and ≤15% castle Health. Each new crack lands with a jolt and a puff of masonry dust (`crackStage`, `updateCastleCracks`).
- **Low-HP tremble:** a unit at ≤25% Health shivers every couple of seconds, and its Health number turns red (`isLowHp`, `.is-low-hp`).
- **Idle breathing:** board units bob 1.5px, out of step with each other. Stunned, frozen and sleeping units hold still.
- **Ready pulse:** already live as the gold `readyPulse` when Wait reaches 0; the Lab now marks it live.
- All three use the CSS `translate` property and `:where()` selectors. That way they never fight GSAP's `transform` tweens, and they never override other card animations.

**Battle atmosphere (live, afternoon):**
- **Sudden-death red sky:** from turn 20 the battlefield's sky bleeds red and pulses slowly, so the rule change stays visible after the banner (`suddenDeathSky`).
- **Storm lightning:** on storm and rain battlefields, a bolt lights the field every 9–22 s (storm) or 18–40 s (rain). It's a soft double flicker plus a white shader light up high, and thunder follows half a second later. Ambience no longer rolls its own thunder during a fight. It's deliberately gentle (two flickers, low peak, flicker off with reduced motion), so it never strobes (`lightningStrike`).
- **Card drag trail:** a faint gold sparkle trail follows a dragged hand card (`dragTrail`).

**Status and death touches (live, late afternoon):**
- **Frost creep:** ice crystals grow in from the corners of a frozen unit, with a cold rim light. This is CSS on the board card's `::after`, so it follows the `is-frozen` class.
- **Chromatic glitch:** a 380 ms RGB split and jitter when Shock lands (`glitchVfx`).
- **Feather burst:** a flying unit sheds a few 🪶 when hit, with a soft papery `featherFlutter` cue (`featherBurst`).
- **Pixel shatter:** a token breaks into a 4×5 grid of clipped copies of itself that scatter and fade. It has its own chiptune `pixelShatter` cue. Fire still burns tokens away (`pixelShatterVfx`).
- **Tool:** `tools/effects-lab/sync_fx_src.py [--add fnA,fnB]` refreshes the Lab's copy of game functions.

**Match moments (live, evening):**
- **Deck shuffle:** at the start of a match, both decks split and riffle together twice after the versus opener closes. It has its own `riffle` cue (`maybeDeckShuffle`, `deckShuffleVfx`).
- **Leader throne:** a summoned leader rises on a pillar of light, a crown drops onto it, and a `leaderFanfare` plays (`leaderThroneVfx`).
- **Water ripples:** on water and rain battlefields, a card that lands sends a soft blue ring across the shader floor (`waterRippleAt`).
- **Snap fix (night):** a just-landed card sometimes jumped about one slot sideways. The cause: its pin was released while a neighbour in the same row was still pinned mid-Flip. The card measured its slot with that neighbour out of flow, glided there, and then jumped when the neighbour landed. Both pin releases (`releaseNewElRects`, `settleStrayBoardCards`) now wait, frame by frame and for up to about 1.2 s, until no card in the row is still pinned and moving. A card whose pin is waiting and already at rest is released together with the others. Before the fix the phone Map 2 run failed about 1 in 3; after it, 8 of 8 runs were clean. `tests/e2e/snaps_debug.py` prints a per-frame history for any future jump.

**Hand and finish (live, past midnight):**
- **Draw flip:** a card that comes into your hand flies out of your deck face down and flips face up in its slot. The opening hand deals one by one after the shuffle (`drawFlipNewHandCards`, `drawFlipVfx`).
- **Victory parade:** under the Victory sign, the winning side's survivors hop in a wave from left to right, each raising a 🚩, before the dance (`victoryParade`).

**Heat haze (live, 2026-10-07):** fire and volcanic units have hot air shimmering up off the card: two faint wavy bands drifting upward, using transform and opacity only (`isFieryDef`, `.heat-haze`).

**Map and raid (live, 2026-10-07 morning):**
- **Walking map pawn:** your avatar stands on the Conquest map at the skirmish you last picked (or your next one) and hops node to node when you pick another, with soft `pawnStep` footfalls (`placeMapPawn`).
- **Raid telegraph glow:** in the trench, the boss tile glows red and a pulsing ⬇ points down the lane its column attack will hit, on top of the existing red lane.

**Transitions (live, 2026-10-07):**
- **Codex page turn:** switching Codex sections swings the new page in from the right (forward) or the left (back), with a sweeping shadow and a papery `pageTurn` swish.
- **Pixel reveal:** a battle without a versus opener appears through a grid of dark squares cleared in a random, centre-first order. It's one tiny canvas scaled up with `image-rendering: pixelated` (`pixelReveal`).

**Leaf sweep, third pass (2026-10-07):** each leaf travels at an even pace from 20% past the left edge to 10% past the right. Its height rides its own sine wave (random amplitude, wavelength and phase). Leaves start at random moments over about 0.7 s, at heights spread down the screen, and each tumbles at its own rate. The leaves no longer converge on a mid-screen point. Played with the Web Animations API on transform and opacity.

**List two, built (2026-10-07 afternoon):**
- **Raindrops on cards:** on water and rain fields, droplets slide slowly down each card's art. It's a `.rain-drops` layer moved by transform, with a different speed for each card. High effects only.
- **Boss entrance:** as a boss's versus opener closes, a ground quake plays, dust rings the enemy castle, a shader shockwave fires, a "BOSS · name" title card sweeps across, and a new `bossRumble` cue plays (`bossEntrance`).
- **Coin shower:** on the results screen, each currency's glyph rains into its pill one at a time, and the pill pops as each lands (`rewardsCheer`).
- **Seasonal maps:** a soft seasonal vignette on the Conquest map (autumn warm, winter frost, spring blossom, summer haze), chosen by calendar month. `?season=winter` previews one.
- **On hold:** card tilt in hand, because the style guide keeps the magnetic tilt out of the hand strip, where it fights drag and selection. The combo counter waits on your decision.

## 2026-10-10 additions: sound, music and skill library

**Music: the Songbook (live).** Composed place themes, played by synthesised instruments (reed, fife, brass, music box, flute, harp, pluck, bass, drone, anvil, snare tap), so the whole library is royalty-free by construction: no samples, no licences. Each theme loops its written melody over a chord plan with small variations on repeats (an octave lift on the last phrase, the odd grace note), takes a breath between loops, and crossfades when you change place. Volume rides the Menu music bar. `Songbook.render(key, secs)` renders any theme offline (the Effects Lab and previews use it).

| Theme | Place | Feel |
|---|---|---|
| Flour and Copper | Shop, Flea Market | 3/4 accordion waltz, oom-pah-pah, 132 bpm, D major |
| Tent Pegs | Armoury | Fife-and-drum march, 104 bpm, G mixolydian |
| Bellows | Forge | Low brass over a drone; the anvil rings on 1 and 3; 84 bpm, D dorian |
| Down Feather | Nest | Music-box lullaby, 66 bpm, F major |
| Margins | Codex | Harp arpeggios under a slow flute, 76 bpm, A minor |

Home keeps CalmMusic's endless improvising piano; battles keep BattleMusic's seven bands (one per people) at three intensities. The Effects Lab's new **Music** tab previews all of it (battle bands at any intensity).

**Sound effects (12 new, all synthesised):** Shield Call drop (thud + ring), Backstab (sidestep whoosh + slice), Boomerang whirr (out and back), Shelf pick (wood tap + jar clink), Pay at the counter (coins + bell), Map unrolls (parchment), Mystery Booster boing, Tape rip, Bow creak, Burn away, Ice shatter, Night swell. Wired: Shield Call, Backstab, Anti-Air hits, shelf clicks, every purchase, the Mystery Booster, the map veil, nightfall and cold deaths.

**Skill effects (SkillFX, live in battle and in the Lab's Skills tab):**
- **Anti-Air boomerang:** a hit on a flier from an Anti-Air unit throws a spinning boomerang on a low curve; feathers fly; it swings back on a higher one.
- **Shield Call:** a big shield drops from above into the slot, squashes on landing with a dust ring.
- **Backstab:** a dagger flashes in from the attacker's side and leaves a thin red slash.
- **Element deaths:** cold deaths shed ice shards, poison deaths drip green (on top of the existing burn-away for heat).

**Still sketches (VFX Playground):** cream pearl foil shader on cards, living ink rarity frame, DrawSVG claw/bite marks, shield-to-thorns morph, SplitText titles, time-of-day map grading, chaos-returns map sketch.

## 2026-10-14 additions: more skill effects, foils and general effects (Effects Lab)

User: "on our effects lab, add more effects, more skill effects, more foil vfx." Everything below is playable in the Effects Lab and not wired into battles yet. The skill and general effects are new functions in `bramblewood-skillfx.js` (shared with the game), each named after a real skill key. They inject their own small stylesheet once (`#sfx-more-css`, classes `sfx-*`), so the game can call them without template changes. Every layer is removed when the effect ends. With reduced motion (or without GSAP) the motion is skipped and the callbacks still fire.

**Skill effects (16, Skills tab → "More skills"):**

| Skill (key) | Function | Look |
|---|---|---|
| 🐜 Swarm (`swarm`) | `SkillFX.swarm(attacker, target)` | A buzzing cloud lifts off the attacker, converges on the target, mobs it, then scatters |
| 💚 Regeneration (`regen`) | `SkillFX.regen(target)` | Green motes spiral in from around the card; a glowing stitch knits it closed |
| ☠ Poison (`poison`) | `SkillFX.poisonCloud(target)` | Green puffs billow up around the card, bubbles rise, the card sickens for a beat |
| 🩸 Bleed (`bleed`) | `SkillFX.bleedDrip(target)` | A quick red cut; drops swell on the lower edge, fall and splat |
| 🌵 Thorns (`thorns`) | `SkillFX.thorns(defender, attacker)` | Spikes burst toward the attacker, who is stung and knocked back |
| 🌎💥 Earthquake (`earthquake`) | `SkillFX.earthquake(cards, {host})` | The board rumbles; cracks tear open under each card and they jump in dust |
| 👢 Quick (`quick`) | `SkillFX.quickStrike(attacker, target)` | Speed lines and afterimages as the attacker darts in, strikes and darts back |
| 🍃 Evasive (`evasive`) | `SkillFX.evasiveDodge(target, {fromLeft})` | A blink sidestep with an afterimage; leaves flutter and "Miss!" pops |
| 🪓 Cleave (`sweep`) | `SkillFX.cleave(attacker, targets)` | One wide glowing arc swept across the row; each card is hit as the blade passes |
| 🛡 Guardian (`guardian`) | `SkillFX.guardian(target, {dir})` | A hex shield wall rises in front of the card and pulses twice |
| 🧨 Dynamite (`dynamite`) | `SkillFX.dynamite(thrower, target, {host})` | A lit stick is lobbed and fizzes, then blows: flash, fireball, smoke, debris, a rumble |
| 🪖 Helmet (`helmet`) | `SkillFX.helmetDeflect(target, {from})` | A helmet flashes up; a bright ping, sparks, a chip skips away |
| 👁️ Darksight (`darksight`) | `SkillFX.darksight(target, {targets})` | The card darkens, two glowing eyes open and glance about, and foes are marked |
| 🥶 Frostbite field (`rules.frostbite`) | `SkillFX.frostChill(target)` | An icy breath rolls across, flakes settle, rime creeps in from the edges (2026-12-24: the field's chill growth only; the card skill is Frost-Bite) |
| 🦷❄️ Frost-Bite (`frostbite`) | the cold hit and Freeze looks (no new effect) | 2026-12-24 (FROSTBITE2): on cold ground its swings are cold hits; the ❄ hit number, the ice block of a Freeze, the Wet drip |
| 🧊 Permafrost (`statusFx permafrost`) | `.board-card.is-frozen.is-permafrost` rim, `fb2PermafrostChip` | 2026-12-24 (FROSTBITE2): a deep-blue rim inside the frost and a 🧊N chip while the Freeze can't melt; "🧊 Permafrost" floats when Ice Blast lays it; the freeze chime |
| 🔥 Immolation (`immolation`) | `SkillFX.scorch(target)` | Flames lick up from the lower edge in a heat shimmer; embers rise, the edge chars |
| 🏮 Lantern (`lantern`) | `SkillFX.lanternGlow(target, {cards})` | A lantern swings above the card and casts a warm, flickering pool; moths circle |

**General effects (5, Card ideas tab):**
- **Shockwave ripple** (`SkillFX.shockwave(xOrEl, y, {cards})`): a ring of rippled, brightened air (a `backdrop-filter` ring) rolls out, and cards in its path are shoved outward as it passes. For castle hits and big crits.
- **Castle crumble** (`SkillFX.castleCrumble(castle, {variant})`), three variants. *Collapse:* the tower breaks into three bands that tumble down. *Sink:* it shudders and sinks into the ground in dust. *Topple:* it leans over its foot and crashes.
- **Level-up burst** (`SkillFX.levelUp(target, {text})`): gold rays turn behind the card (a card-shaped hole keeps the art clear), it pops, a LEVEL UP! ribbon stamps on and stars rise.
- **Card unlock sparkle** (`SkillFX.unlockSparkle(target)`): a greyed card's padlock shakes and springs open, colour floods back with a glint, and sparkles burst out.
- **Skirmish sky-drop** (`SkillFX.skyDrop(cards, {onEachLand})`): cards fall from the sky one after another, their shadows growing on the ground, and land with a squash and a dust ring.

**Foils (8, Foils tab, marked Lab):** Aurora, Galaxy swirl, Molten gold, Frost crystal, Oil slick, Sakura, Glitter field, Holo scanlines. See the treatment table above.


## 2026-10-15 additions: 29 more skill effects, wired into fights (eighth pass)

User: "widen the effects list we have." An audit of every skill in the registry (182) and every replay event the engine
pushes found that most skills on real cards still showed only a floating word. This pass adds 29 new `SkillFX` functions
(`bramblewood-skillfx.js`, section "eighth pass", own stylesheet `#sfx-eighth-css`, classes `sfx-*`) and wires every one
into the fight replay through `eighthPassVfx(ev)` in `arena_app.js` (called from `renderVfxForEvent`, next to `labSkillFx`).

Rules they follow: each lasts about a second or less; they play on Medium effects and up, never with reduced motion; the
ones that can repeat play at most once per unit per round (`skillFxOnce`); they are fire-and-forget and never hold up the
replay. On-hit looks are timed to land with the damage number (`eighthHitAtMs`, the same windup/projectile/arrow timing the
hit itself uses). The Admin → 🔬 Effects library shows them on its live stage (it runs the same replay); Prayer and Esprit
got stage setups so their moment happens there. The hub's Effects Lab has a button for each (Skills tab → "Even more
skills", grouped Air & water / Weapons / Defence / Statuses / Support), plus buttons for the 2026-10-14 sixth/seventh-pass
effects that had none (Fireball, Meteor, Banana, Munch, Smoke Bomb, Psychic).

**Coverage (skills in the registry, 182):** before, 61 had their own effect, 81 only a floating word or sound, 40 have no
moment to show (a static rule or stat). After: **105** own effect, 37 floating word only, 40 none. Weighted by how many
cards carry each skill (effects keys in `canonical/cards.json`): own effect 437 → **633**, word-only 251 → **55**.

**The new effects:**

| Effect | Function | Look | Plays on (replay event) |
|---|---|---|---|
| 🦅 Flying swoop | `swoop(attacker, target, {flight})` | A bright air-trail climbs over the field and dives onto the target; feathers fly | `hit`, melee, attacker has Flying (not Quick/Swarm, which have their own); once a round |
| 🪁 Tailwind gust | `gust(target, {dir})` | Wind streaks across the card; it leans with them | `statusFx` `tailwind` |
| 🏊 Swimmer splash | `splash(target)` | Blue rings at its foot, droplets thrown up and falling back, a bob | `tide` (flow): every Swimmer on the board; `statusFx` `swimmer` |
| 🛡️ Armor block | `armorBlock(target, {from, partial, shatter})` | A steel plate flashes over the card with a glint; sparks off the struck edge; a 🛡️ on a full block | `hit` with `armorBlocked` (full), or on an Armored unit (partial, once a round) |
| 🪓 Armor shred | `armorBlock(.., {shatter})` | The plate breaks into chips that fall away | `statusFx` `armorShred` (Perforate) |
| 🔱 Fork prongs | `forkProngs(attacker, targets, {kind})` | Steel tines (2 for Fork, 3 for Trident, 4 for Pitchfork, purple tentacles for Octolash) thrust in and pull back | `hit` with `fork` (Fork, Trident, Pitchfork, Octolash) |
| ➹ Pierce through | `pierceThrough(target, {from})` | A lance of light punches through; chips fly from the exit | `hit` with `rend` (Pierce/Puncture through Armor); `pierceHQ` on the castle |
| 💫 Stun stars | `stunStars(target, {glyph})` | Glyphs wheel round the card's head while it wobbles | `statusFx` `stun`, `stunOnHit` (★), `stagger` (✦), `confuse` (❓), `tipsy` (🫧) |
| 🧊 Freeze | `freezeEncase(target)` | Ice grows up over the card, cracks spider across, it glazes away | `statusFx` `freeze` |
| 💤 Sleep | `sleepZzz(target)` | The card dims and sways; three Z's float up | `statusFx` `sleep`, `coffeeCrash` |
| ⚡ Paralyze | `paralyzeSpark(target)` | Yellow sparks crackle round the edges, redrawn each flicker; it twitches | `statusFx` `paralyze` |
| 🧪 Corrode | `acidCorrode(target)` | Acid runs down the card, fizzing, yellow-green tint | `statusFx` `corrode`, `ichor` |
| 🖤 Blind | `blindInk(target)` | Ink splats across the card's eyes and drips away | `statusFx` `blind` |
| 😨 Daunt | `fearShiver(target)` | A cold purple pall; it shivers; a bead of sweat flies off | `statusFx` `daunt`, `cower` |
| 🜏 Weaken / curse | `curseDrain(target)` | Dark tendrils climb the card and wring the colour out | `statusFx` `debuffAttack`; `render`; `curseTick` |
| 🎯 Expose | `targetMark(target)` | A red crosshair spins in, locks on, flashes | `statusFx` `expose`; `hit` by an Expose unit (once a round per target) |
| ⏳ Wait clock | `clockTick(target, {dir})` | A clock pops up; the hands drag round (more Wait) or race (less) | `statusFx` `addWait` (slow), `coffee` (fast) |
| ⚔️ Counter parry | `parry(defender, attacker)` | Blades cross with a ping; the riposte shoves the attacker | `statusFx` `counter` (Counterattack) |
| 🪞 Reflect | `mirrorFlash(defender, attacker)` | A mirror sheen sweeps the defender; a beam snaps back | `reflect` |
| 👑 King Slayer | `crownCrack(target)` | A crown pops over the King and cracks in two | `kingSlayer` |
| 👻 Stealth slip | `stealthSlip(attacker, castle)` | It melts into shadow; a dark afterimage slips to the castle | `hitHQ` by a Stealth unit |
| 🐾 Scar claws | `scarMark(target, {fromLeft})` | Three claw marks rake across and glow red | `statusFx` `scar` (once a round per target) |
| 🩸 Sap drain | `lifeDrain(from, to)` | Red motes are pulled out of the unit it hit and stream into it | `sap` (from the last unit that attacker hit) |
| 🌸 Bloom pollen | `bloomPollen(src, target)` | Petals and pollen drift from the flowering card to the healed ally | `heal` from a Bloom unit to another |
| 🤝 Esprit aura | `espritAura(target)` | Golden chevrons rise up through the card in a gold ring | `statusFx` `esprit`, `grit`, `inspired`; `namedBuff` (Buff action) |
| 😡 Berserk | `rageFlare(target)` | Red steam vents, an anger mark pops, the card shudders | `statusFx` `berserk` (Berserk, Hive Mind); `frenzy` (Frenzy, Twin Strike) |
| ✨ Revive | `reviveRise(target)` | A pillar of light falls; the card lifts out of grey with sparkles | `revive` |
| 🥚 Summon | `summonPortal(target)` | A green rune circle spins open under the new card and it pops in | `spawn` (Brood, Twin, Progeny/On Perish spawns, Meiosis, Spawn action), not Shield Call |
| 🪵 Lumber gain | `lootArc(from, to, {glyph, n})` | Logs hop from the card to your Lumber pill (or the enemy castle) | `lumber` with a source card (On Ready/Spawn Lumber, Worthy) |
| 🕊️ Prayer | `prayerLight(target)` | A beam of light falls on the card and a dove rises | `play` of a Prayer card; `grace` from a card |

Also wired (existing effects, newly used): Gash → `bleedDrip` on its opening cut (`gash`); Mind Control → `mindWave`
(`mindControl`).

**Still word-only (37), and why:** most are small number tweaks that already float a clear label at the right moment and
have no physical action to animate (Momentum, Fester, Rupture, Siege, Bulwark, Overwhelm, Ambush, Swift, Reload, Remember,
Growth, Satiety, Midas, Molting/Shedding, Healing, Worship, Lumberjack, Rocket, Fencing, Friction, Charge's clock badge), retired or unused
keys with no card (Drunk, Purblind, Scatterbrained, Sunshy, Nightblind, Pack, Pack Leader, Recoil, Restless), and a few with
one card each that are good candidates for a next pass (Explode, Bludgeon, Chained, Decay, Landslide, Lightning).
The 40 "none" are static rules (Reach, Keen Eye, Demolisher, Changeling, the Mighty/Sturdy/Feeble/Fragile stat tags,
resource passives like Timber, Rock-solid, Iron-will...).

**Full skill list (182), by how many cards carry it.** 🆕 = new this pass; — = floating word or sound only.

| Skill (key) | Cards | Effect | Trigger (replay event) | |
|---|---:|---|---|---|
| Flying (`flying`) | 112 | feather burst when hit; **new:** `SkillFX.swoop` on its own melee hits | hit | 🆕+ |
| Swimmer (`swimmer`) | 38 | `SkillFX.splash` | tide flow / statusFx swimmer | 🆕 |
| Nocturnal (`nocturnal`) | 36 | phase aura | statusFx phaseGrow |  |
| Armor (`armor`) | 32 | `SkillFX.armorBlock` | hit on an Armored unit | 🆕 |
| Evasive (`evasive`) | 25 | `SkillFX.evasiveDodge` | evaded |  |
| Poison (`poison`) | 25 | `SkillFX.poisonCloud` + bubble burst, green tint | poisonTick |  |
| Diurnal (`diurnal`) | 22 | phase aura | statusFx phaseGrow |  |
| Tide (`tide`) | 19 | tide wave across the field | tide |  |
| Quick (`quick`) | 18 | `SkillFX.quickStrike` | hit |  |
| Cleave (`sweep`) | 18 | `SkillFX.cleave` | hit with ev.sweep |  |
| Worthy (`worthy`) | 17 | `SkillFX.lootArc` | lumber (worthy / worthyDeath) | 🆕 |
| Darksight (`darksight`) | 15 | `SkillFX.darksight` | play |  |
| Fork (`fork`) | 14 | `SkillFX.forkProngs` (2 tines since 2026-10-15) | hit with ev.fork (each prong beyond the first) | 🆕 |
| Thorns (`thorns`) | 14 | `SkillFX.thorns` | thorns |  |
| Regeneration (`regen`) | 13 | `SkillFX.regen` | heal (self) |  |
| Bleed (`bleed`) | 12 | `SkillFX.bleedDrip`, red tint pulse; a grey 🩸 drops from the pip as a stack fades (`bleedFadeDropVfx`, BL) | bleedTick; bleedFade |  |
| Dry (`dry`) | 12 | none (a rule or stat with no moment of its own) |  |  |
| Swarm (`swarm`) | 12 | `SkillFX.swarm` | hit with a live Swarm bonus |  |
| Guardian (`guardian`) | 11 | `SkillFX.guardian` | play |  |
| Pounce (`pounce`) | 10 | crouch-and-spring | pounce |  |
| Rage (`rage`) | 8 | `.raging` aura + growl | hit by a raging unit |  |
| Arrow (`arrow`) | 7 | `SkillFX.bowShot` | arrow + hit |  |
| Prayer (`prayer`) | 7 | `SkillFX.prayerLight` | play of a Prayer card, grace | 🆕 |
| Stealth (`stealth`) | 7 | `SkillFX.stealthSlip` | hitHQ by a Stealth unit | 🆕 |
| Esprit (`esprit`) | 6 | `SkillFX.espritAura` | statusFx esprit | 🆕 |
| Inspiring (`inspiring`) | 9 | the horn burst (`pl2InspireBurst`); ENG21: the 📯N Inspiration pip and the beat on the Attack number (`eng21InspNumFx`) | statusFx inspired, inspiredSpent | 🆕 |
| Progeny (`onDeathSpawn`) | 6 | `SkillFX.summonPortal` | spawn | 🆕 |
| Pierce (`pierce`) | 6 | `SkillFX.pierceThrough` | hit with ev.rend, pierceHQ | 🆕 |
| Fire Arrow (`fireArrow`) | 5 | `SkillFX.bowShot` (fire) | arrow + hit |  |
| Shell (`shell`) | 5 | `.shell-sweep` | statusFx shellUp |  |
| Supreme (`supreme`) | 5 | none (a rule or stat with no moment of its own) |  |  |
| Ambush (`ambush`) | 4 | `vfxcLook('ambush')` (VFXC) | hit with ambush | 🆕 |
| Demolisher (`demolisher`) | 4 | none (a rule or stat with no moment of its own) |  |  |
| Electricity (`electricity`) | 4 | `SkillFX.lightning` | electricity |  |
| Gash (`gash`) | 4 | `SkillFX.bleedDrip` (reused) | gash | 🆕 |
| Stampede (`overwhelm`) | 4 | `vfxcLook('stampede')` (VFXC) | overwhelmHQ | 🆕 |
| Remember (`remember`) | 4 | floating text / sound only |  | — |
| Revivificated (`revive`) | 4 | `SkillFX.reviveRise` | revive | 🆕 |
| Scare (`scare`) | 4 | attacker flinches (scared lunge) | hit on a Scare unit |  |
| Swift (`swift`) | 4 | floating text / sound only |  | — |
| Wave (`wave`) | 4 | geyser + slide | wave |  |
| Backstab (`backstab`) | 3 | `SkillFX.backstab` | hit with ev.backstab |  |
| Brood (`brood`) | 3 | `SkillFX.summonPortal` | spawn | 🆕 |
| Changeling (`changeling`) | 3 | none (a rule or stat with no moment of its own) |  |  |
| Corrode (`corrode`, retired 2026-12-09, CORRODE1: its cards have Weaken; Acid still applies the status) | 0 | `SkillFX.acidCorrode` | statusFx corrode | 🆕 |
| Daunt (`daunt`) | 3 | `SkillFX.fearShiver` | statusFx daunt | 🆕 |
| Earthquake (`earthquake`) | 3 | `SkillFX.earthquake`, quake jolts | earthquake |  |
| Explode (`explode`) | 3 | floating text / sound only |  | — |
| Expose (`expose`) | 3 | `SkillFX.targetMark` | hit by an Expose unit, statusFx expose | 🆕 |
| Freeze (`freeze`) | 3 | `SkillFX.freezeEncase` | statusFx freeze | 🆕 |
| Hive Mind (`hiveMind`) | 3 | `SkillFX.rageFlare` | statusFx berserk (hiveMind) | 🆕 |
| True Sight, was Keen Eye (`keenEye`) | 4 | none (a rule or stat with no moment of its own) |  |  |
| Keen Sense (`keenSense`) | 3 | none (a rule or stat with no moment of its own) |  |  |
| Lantern (`lantern`) | 3 | `SkillFX.lanternGlow` | play |  |
| Molting (`molting`) | 3 | `vfxcLook('molting')` (VFXC) | statusFx shed (molt) | 🆕 |
| Reload (`reload`) | 3 | floating text / sound only |  | — |
| Render (`render`) | 3 | `SkillFX.curseDrain` | render | 🆕 |
| Shock (`shock`) | 3 | glitch flicker | statusFx shock |  |
| Siege (`siege`) | 3 | `vfxcLook('siege')` (VFXC) | hitHQ siege | 🆕 |
| Stun (`stunOnHit`) | 3 | `SkillFX.stunStars` | statusFx stunOnHit | 🆕 |
| Bloom, the old heal (`bloom`, retired 2026-10-23) | 1 | `SkillFX.bloomPollen` | heal from a Bloom unit |  |
| Bloom – {conditions} (`bloomCopy`) | 4 | `bloomCopyVfx`: petals / spores / a green film drift into the free slot, the copy opens out of a ring of light; "🌸 +N/+N" on the copy (ENG26: the Nth bloom of the side) | bloom, then spawn (kind bloom) | 🆕 |
| Boomerang (`boomerang`) | 2 | `SkillFX.boomerang*` | hit / hitHQ by a boomerang unit |  |
| Bulwark (`bulwark`) | 2 | `vfxcLook('bulwark')` (VFXC) | statusFx bulwark; hitHQ bulwark | 🆕 |
| Coffee (`coffee`) | 2 | `SkillFX.clockTick` fast, "☕ ×2" (ENG11: acts twice every N turns) | statusFx coffee / coffeeCrash | 🆕 |
| Crit (`crit`) | 2 | gold starburst number | hit with ev.crit |  |
| Fester (`fester`) | 2 | floating text / sound only |  | — |
| Frenzy (`frenzy`) | 2 | `SkillFX.rageFlare` | frenzy | 🆕 |
| Frostbite field (`rules.frostbite`) | 2 | `SkillFX.frostChill` | statusFx frostbite |  |
| Permafrost (Ice Blast) | 2 | `.is-permafrost` rim, 🧊N chip, float | statusFx permafrost | 🆕 |
| Healing (`healing`) | 2 | floating text / sound only |  | — |
| Immolation (`immolation`) | 2 | `SkillFX.scorch`, `.immolate-pulse` | fieldTick immolation |  |
| King Slayer (`kingSlayer`) | 2 | `SkillFX.crownCrack` | kingSlayer | 🆕 |
| Kinship (`kinship`) | 2 | none (a rule or stat with no moment of its own) |  |  |
| Natural Leader (`leader`) | 2 | none (a rule or stat with no moment of its own) |  |  |
| Lightning (`lightning`) | 2 | floating text / sound only |  | — |
| Momentum (`momentum`) | 2 | `vfxcLook('momentum')` (VFXC) | statusFx momentum | 🆕 |
| Moonborn (`moonborn`) | 2 | phase aura | statusFx phaseGrow |  |
| Paralyze (`paralyze`) | 2 | `SkillFX.paralyzeSpark` | statusFx paralyze | 🆕 |
| Puncture (`puncture`) | 2 | `SkillFX.pierceThrough` | hit with ev.rend | 🆕 |
| Reach (`reach`) | 2 | "↗ Reach" float on the striker + its log line | statusFx reachAim (ENG37, 2026-11-08: with nothing opposite it strikes an enemy in the lane beside it) |  |
| Reflect (`reflect`) | 2 | `SkillFX.mirrorFlash` | reflect | 🆕 |
| Rupture (`rupture`) | 2 | floating text / sound only |  | — |
| Sacrifice (`sacrifice`) | 2 | `.sac-chomp` | statusFx sacrificed |  |
| Shedding (`shedding`) | 2 | floating text / sound only |  | — |
| Skyfall (`skyfall`) | 2 | sky drop | spawn |  |
| Sleep (`sleep`) | 2 | `SkillFX.sleepZzz` | statusFx sleep | 🆕 |
| Stagger (`stagger`) | 2 | `SkillFX.stunStars` ✦ | statusFx stagger | 🆕 |
| Twin (`twin`) | 2 | `SkillFX.summonPortal` | spawn | 🆕 |
| Worship (`worship`) | 2 | floating text / sound only |  | — |
| Banana (`banana`) | 1 | `SkillFX.bananaThrow` / `munch` | banana |  |
| Bananarang (`bananarang`) | 1 | `SkillFX.boomerang` / `munch` | banana, hit |  |
| Berserk (`berserk`) | 1 | `SkillFX.rageFlare` | statusFx berserk | 🆕 |
| Blind (`blind`) | 1 | `SkillFX.blindInk` | statusFx blind | 🆕 |
| Bludgeon (`bludgeon`) | 1 | `SkillFX.stunStars` 🔨 | statusFx bludgeon | 🆕 |
| Chained (`chained`) | 1 | floating text / sound; grey Armor pips, one a chain (ENG-RC1) |  | — |
| Core Evil (`coreEvil`) | 1 | none (a rule or stat with no moment of its own) |  |  |
| Counterattack (`counterattack`) | 1 | `SkillFX.parry` | statusFx counter | 🆕 |
| Decay (`decay`) | 1 | floating text / sound only |  | — |
| Desecrate (`desecrate`) | 1 | none (a rule or stat with no moment of its own) |  |  |
| Dictator (`dictator`) | 1 | none (a rule or stat with no moment of its own) |  |  |
| Durian (`durian`) | 1 | `SkillFX.munch` | durian |  |
| Dynamite (`dynamite`) | 1 | `.dyn-blast` + board shake | dynamite |  |
| Fencing (`fencing`) | 1 | `vfxcLook('fencing')` (VFXC) | hit by a Fencing attacker | 🆕 |
| Friction (`friction`) | 1 | floating text / sound only |  | — |
| Growth (`growth`) | 1 | floating text / sound only |  | — |
| Heavy Metal (`heavyMetal`) | 1 | none (a rule or stat with no moment of its own) |  |  |
| Helmet (`helmet`) | 1 | `SkillFX.helmetDeflect` | deflect |  |
| Inherent Darkness (`inherentDarkness`) | 1 | none (a rule or stat with no moment of its own) |  |  |
| Iron-will (`ironWill`) | 1 | none (a rule or stat with no moment of its own) |  |  |
| Landslide (`landslide`) | 1 | `vfxcLook('landslide')` (VFXC) | fieldTick landslide | 🆕 |
| Lone Wolf (`loneWolf`) | 1 | none (a rule or stat with no moment of its own) |  |  |
| Loyal (`loyal`) | 1 | none (a rule or stat with no moment of its own) |  |  |
| Lumberjack (`lumberjack`) | 1 | floating text / sound only |  | — |
| Magic (`magic`) | 1 | none (a rule or stat with no moment of its own) |  |  |
| Midas Touch (`midas`) | 1 | floating text / sound only |  | — |
| Moonpull (`moonpull`) | 1 | tide wave | tide (moonpull) |  |
| Pitchfork (`pitchfork`) | 1 | `SkillFX.forkProngs` | prong pitchfork | 🆕 |
| Rabid (`rabid`) | 1 | none (a rule or stat with no moment of its own) |  |  |
| Rainmaker (`rainmaker`) | 1 | rain weather | fieldSet |  |
| Rainrunner (`rainrunner`) | 1 | none (a rule or stat with no moment of its own) |  |  |
| Divine Retribution (`retribution`) | 1 | projectile volley | hit (retribution) |  |
| Rock-solid (`rockSolid`) | 1 | none (a rule or stat with no moment of its own) |  |  |
| Rocket (`rocket`) | 1 | floating text / sound only |  | — |
| Satiety (`satiety`) | 1 | floating text / sound only |  | — |
| Shield Call (`shieldCall`) | 1 | `SkillFX.shieldDrop` | spawn (shieldCall) |  |
| Smoke Bomb (`smokeBomb`) | 1 | `SkillFX.smokeBomb` | smokeBomb |  |
| Snipe (`snipe`) | 1 | `SkillFX.bowShot` | arrow (snipe) |  |
| Sociable (`sociable`) | 1 | none (a rule or stat with no moment of its own) |  |  |
| Spiteful (`spiteful`) | 1 | none (a rule or stat with no moment of its own) |  |  |
| Supreme Tide (`supremeTide`) | 1 | tide wave | tide |  |
| Timber (`timber`) | 1 | none (a rule or stat with no moment of its own) |  |  |
| Twin Strike (`twinStrike`) | 1 | `SkillFX.rageFlare` | frenzy (twin) | 🆕 |
| Usurper (`usurper`) | 1 | none (a rule or stat with no moment of its own) |  |  |
| Avalanche (`avalanche`) | 0 | board sweep + frost rings | avalanche |  |
| Bloom When, retired 2026-10-23 (`bloomWhen`) | 0 | none (a rule or stat with no moment of its own) |  |  |
| Charge (`charge`) | 0 | floating text / sound only |  | — |
| Confuse (`confuse`) | 0 | `SkillFX.stunStars` ❓ | statusFx confuse | 🆕 |
| Converge (`converge`) | 0 | cards glide to new slots | converge |  |
| Cower (`cower`) | 0 | `SkillFX.fearShiver` | statusFx cower | 🆕 |
| Crab Claws (`crabClaws`) | 0 | `.crab-pinch` + 🦞 ←/→ | crabClaw (random side since 2026-10-15) |  |
| Crepuscular (`crepuscular`) | 0 | phase aura (`.phase-aura`) | statusFx phaseGrow |  |
| Defiance (`defiance`) | 0 | none (a rule or stat with no moment of its own) |  |  |
| Dragon Lightning (`dragonLightning`) | 0 | red `SkillFX.lightning` | dragonLightning |  |
| Drunk (`drunk`) | 0 | floating text / sound only |  | — |
| Fast Forward (`fastForward`) | 0 | `.ff-blur` afterimages | fastForward |  |
| Feeble (`feeble`) | 0 | none (a rule or stat with no moment of its own) |  |  |
| Festering (`festering`) | 0 | none (a rule or stat with no moment of its own) |  |  |
| Fireball (`fireball`) | 0 | `SkillFX.fireball` | fireball |  |
| Fragile (`fragile`) | 0 | none (a rule or stat with no moment of its own) |  |  |
| Ghost (`ghost`) | 0 | none (a rule or stat with no moment of its own) |  |  |
| Haste (`haste`) | 0 | none (a rule or stat with no moment of its own) |  |  |
| Ichor (`ichor`) | 0 | `SkillFX.acidCorrode` | statusFx ichor | 🆕 |
| Irradiated (`irradiated`) | 0 | `.irradiate-pulse` | fieldTick irradiated / irradiation |  |
| Meiosis (`meiosis`) | 0 | `SkillFX.summonPortal` | spawn | 🆕 |
| Meteor (`meteor`) | 0 | `SkillFX.meteor` + crater | meteor / meteorBurn |  |
| Mighty (`mighty`) | 0 | none (a rule or stat with no moment of its own) |  |  |
| Nature's Force (`natureForce`) | 0 | none (a rule or stat with no moment of its own) |  |  |
| Night-blind (`nightblind`) | 0 | floating text / sound only |  | — |
| Nullify (`nullify`) | 0 | `.nullify-flash` | statusFx nullify |  |
| Octolash (`octolash`) | 0 | `SkillFX.forkProngs` (ink) | prong octolash | 🆕 |
| Pack (`pack`) | 0 | `vfxcLook('pack')` (VFXC) | play beside a packmate | 🆕 |
| Pack Leader (`packLeader`) | 0 | `vfxcLook('packLeader')` (VFXC) | play of a Pack Leader | 🆕 |
| Perforate (`perforate`) | 0 | `SkillFX.armorBlock` shatter | statusFx armorShred | 🆕 |
| Primed (`primed`) | 0 | none (a rule or stat with no moment of its own) |  |  |
| Psychic (`psychic`) | 0 | `SkillFX.mindWave` | psychic |  |
| Purblind (`purblind`) | 0 | `vfxcLook('purblind')` (VFXC) | blindMiss by a Purblind attacker | 🆕 |
| Recoil (`recoil`) | 0 | `vfxcLook('recoil')` (VFXC) | statusFx recoil | 🆕 |
| Restless (`restless`) | 0 | floating text / sound only |  | — |
| Scatterbrained (`scatterbrained`) | 0 | floating text / sound only |  | — |
| Shade (`shade`) | 0 | none (a rule or stat with no moment of its own) |  |  |
| Shadow (`shadow`) | 0 | none (a rule or stat with no moment of its own) |  |  |
| Shield (`shield`) | 0 | `SkillFX.shieldUp` | statusFx unitShield |  |
| Speed (`speed`) | 0 | none (a rule or stat with no moment of its own) |  |  |
| Sprout (`sprout`) | 0 | none (a rule or stat with no moment of its own) |  |  |
| Sturdy (`sturdy`) | 0 | none (a rule or stat with no moment of its own) |  |  |
| Sun-shy (`sunshy`) | 0 | `vfxcLook('sunshy')` (VFXC) | blindMiss by a Sun-shy attacker | 🆕 |
| Swimmer: on Flow (`swimmerGrant`) | 0 | `SkillFX.splash` | statusFx swimmer | 🆕 |
| Swipe (`swipe`) | 0 | 🪵 projectile castle → swiper | swipeLumber |  |
| Make Tipsy (`tipsy`) | 0 | `SkillFX.stunStars` 🫧 | statusFx tipsy | 🆕 |
| Tornado (`tornado`) | 0 | board sweep + spins | tornado |  |
| Trident (`trident`) | 0 | `SkillFX.forkProngs` | hit with ev.fork, prong trident | 🆕 |
| Tsunami (`tsunami`) | 0 | board sweep + push | tsunami |  |
| Wither (`wither`) | 0 | black smoke + skull | statusFx wither / witherTick |  |

## 2026-10-15 additions: arrows, bolts, prongs and Chilli

User (2026-10-15): "New skill Chilli."; "Trident, Fork, Pitchfork ... we can make the first 3 more similar - attack the nearest
2/3/4 enemies within 1/1/2 range. Crab claws can be, attack a random unit L or R."; "We need more creatures with 'Arrow'. Volley,
Arrow, Twin Shot, Fire Arrow, Ice Arrow etc."; "We need bolts ... All elemental or status-y. They just represents 'spits' of
something at the enemy." New `SkillFX` functions in `bramblewood-skillfx.js` (section "ninth pass", stylesheet
`#sfx-ninth-css`), played in fights by `ninthPassVfx(ev)` in `arena_app.js`; each has a stage setup in the Admin → 🔬 Effects
library (`FXL_SKILL_SETUPS`) and a button in the hub's Effects Lab (Skills tab → "Arrows, Bolts and prongs").

| Skill | Function | Look | Plays on (replay event) |
|---|---|---|---|
| 🔥🧪🐍❄️⚡ Fire / Acid / Poison / Ice / Shock Bolt | `boltGlob(shooter, target, {element, flight, onImpact})` | The shooter squashes as it spits; a wobbling glob in the element's colours lobs over in an arc, shedding droplets, then splats in a coloured flash with a burst (fire embers, acid/poison drips, ice shards, sparks). One row per element in `BOLT_LOOK`, so a new element is one line. Plays at every FX level above None (it is the only cue a Poison Bolt has, which deals no damage); the hit that follows skips its plain projectile (`matchState.pendingBolt`). The status after it plays its own look: Corrode → `acidCorrode`, Freeze → `freezeEncase`, Shock → the shock glitch, Poison → a 🐍 +N ☠ number | `bolt`, then `hit` (ranged) and `statusFx` corrode / freeze / shock / poison |
| 🌶️ Chilli | `chilliHeat(target, {burn})` | A chilli pops up over the card and is gobbled; the card flushes red, shakes and puffs steam. Each round-start sting: a smaller red flash and a wisp, and the Health drops in the replay | `statusFx` `chilli` (eaten) and `chilliBurn` (the sting); Medium FX and up |
| 🧊🏹 Ice Arrow | `bowShot` | The bow shot; when it freezes (every landed shot since ENG28; was 1 in 2), the ice block grows over the unit | `arrow` (ice) + `hit`; `statusFx` freeze |
| 🏹🏹 Twin Shot · 🎯🏹 Volley | `bowShot` | One bow shot per arrow, in quick succession | `arrow` (twin / volley) + `hit` |
| 🔱 Fork · Trident · Pitchfork | `forkProngs` | Steel tines (2 / 3 / 4) into each unit hit beyond the first. The attack-line preview now draws thin red lines to every enemy unit near enough to be a prong | `hit` with `fork`, `prong` fork / trident / pitchfork |
| 🦞 Crab Claws | `.crab-pinch` + 🦞 ←/→ | As before; the side is now random | `crabClaw` |

The rules as built (engine: `prongSpecOf`/`PRONG_SPECS`, `fireArrowVolley`, `BOLT_ELEMENTS`, `applyShotStatus`, `eatChilli`):

- **Fork / Trident / Pitchfork**: hits the 2 / 3 / 4 nearest enemy units no more than 1 / 1 / 2 columns away (ties at random), full
  Attack each. The first is its normal swing (the unit in front when there is one: Evade, Guardian, Pierce and every on-hit
  effect); the others are prongs (every on-hit effect, no Evade roll, each rolls its own Blind/dark miss). **No enemy unit in
  range: it attacks straight ahead as normal** (the castle when nothing is in front). Empty sides never go to the castle.
- **Crab Claws**: each swing pinches one random enemy unit in the column to its left or right; neither side has one: straight
  ahead as normal.
- **Ice Arrow N**: N cold at the nearest enemy and a Freeze counter on a unit that has none (ENG28, 2026-11-07: every time, was 1 in 2; it holds that round's attack and
  melts at the round's end). **Twin Shot N**: two arrows of N at two different random enemy units (both at one if only one).
  **Volley N**: on its 1st, 3rd, 5th... Ready round, an arrow of N at every enemy unit.
- **Bolts** (every round while Ready, before melee; at the enemy opposite, else the nearest enemy unit, else the castle):
  Fire Bolt N = N fire + 1 Burn (ENG28); Acid Bolt N = N acid + 1 Corrode; Poison Bolt N = no damage, N Poison; Ice Bolt N = N cold + a
  Freeze counter (ENG28; was 1 in 2); Shock Bolt N = N damage + Shocked for a round. Helmet deflects them half the time.
- **Chilli N** (default 2): when it first becomes Ready, +N Attack and fire attacks for the rest of the fight, 1 damage to itself
  at the start of every round. Once a fight.

## 2026-10-15 additions: Bloodlust, Exposed, and Pounce's leap

User (2026-10-15): "New Skill: Bloodlust - ability idk, but I assume when it draws blood, it gets stronger."; "I like expose. It
should give a debuff 'exposed'. This unit takes +1 damage and attacks on this unit don't miss."; "I noticed pounce does a line of
damage to the enemy. Is this because of Windy instead?"

| Skill | Function | Look | Plays on (replay event) |
|---|---|---|---|
| 🩸⚔️ Bloodlust | `SkillFX.bloodlustPulse(card, {full})` (`bramblewood-skillfx.js`) | A red heartbeat: two red rings throb out of the card while it flushes red and swells twice; at its cap (+3N) one deeper throb. "🩸 Bloodlust +N⚔" floats up | `statusFx` `bloodlust` (`ninthPassVfx`) |
| 🎯 Exposed | `SkillFX.targetMark` (applied) and `FX.B.exposeCash` (each hit) | The red crosshair locks on when it is Exposed; on every Exposed hit it snaps shut and shatters with a "🎯 +1" chip. A red "🎯N" status badge counts the hits left | `statusFx` `expose`; `statusFx` `exposedHit` then the `hit` |
| 🐾 Pounce | `FX.A.pounceKick` + the normal attack lunge | A dust kick where it pushes off, then it leaps at the unit it really hits (the hit is `pounce:true`, not ranged, so no stone is thrown and it no longer draws a column of ghost cards up the board) | `pounce`, then its `hit` |

The rules as built (engine: `bloodlustGain`, `useExposed`, `dodgeCheck` / `combatHitLands`):

- **Bloodlust N** (default 1): when its attack lands damage on an enemy unit that is Bleeding (it already was, or this hit made it
  bleed), +N Attack for the rest of the fight, up to +3N in all. Its main swing only (not Cleave / Fork side hits or shots).
- **Expose N / the Expose action**: the target is Exposed for its next N hits. Each hit on it deals +1 (before Armor) and uses one;
  while it is Exposed, attacks at it can't miss (no Evasive, Swift, Flying, Smoke, Fog or Shadow dodge, no Blind or darkness miss).
  Poison, Bleed, Decay, curse and Chilli ticks aren't hits.
- **Pounce N**: unchanged in the engine: one hit of N on one random enemy unit (the castle with none). Windy / Gale never doubled it
  (since WIND-2 a, 2026-11-02, a Headwind doubles nothing: it is -1 Attack for the Flyers; see Wind in the EN2 section).

## 2026-10-17 additions: the Effects Lab catches up with 10-16 and 10-17

User (2026-10-17, 21:47): "continue, build out the effects lab too." Everything visual or audible from the 10-16 and 10-17
changelog is now in the Effects Lab catalogue (hub tab "🧪 Effects Lab"): 56 entries added, 28 updated, 8 retired. Where the game has
a function for the look, the lab plays that function with the event a fight sends (`manifest/_game.js` stands in for the fight; the
functions are copied from `arena_app.js` by `sync_fx_src.py`, listed in `tools/effects-lab/fx-src-extra.txt`). The stages were
re-captured from today's game, so every tile wears its card front frame and every face-down card its card back.

**Field effects** (`manifest/fe2.js`, all through the game's `field2Vfx`):

| Effect | What you see | Lab id |
|---|---|---|
| 💨 Sulphur Fumes | a soft yellow band from the right; "💨 −1" on each unit that chokes | `fld3-sulphur-fumes` |
| 🌋 Ash Rain | the grey hail band and a dull boom (the castles' −1 only ticks their HP bars) | `fld3-ash-rain` |
| 🌫️ Ashy / after an Eruption | the board rumbles; a miss in the ash floats "🌫️ Lost in ash" on the attacker | `fld3-ashy` (A, B) |
| 🏹 Arrow Slits | a twang, then "🏹 -2" and a shake on one of your units | `fld3-arrow-slits` |
| 🌋 Volcano Glow | the phase pill counts Day 1/4 … 4/4, Night 1/2, 2/2 | `wt-volcano-glow` |
| 🌳 High Canopy / 🌿 Undergrowth | the ordinary Evasive dodge for Swift / Quick units; Pounce's +2 in its number | `fld2-canopy` |
| 🌾 Tall Grass | "🌾 ×2" over a Pounce or Backstab target | `fld2-tall-grass` |
| ✴️ Leylines I / II / III | I: a bigger day / night bonus; II: +1 🪵 into each side's pill; III: the violet burn, "✴️ Atheist" on an Atheist | `fld2-leylines-1`, `-2`, `fld2-leylines` |
| Landslide, Crushing Depths, Hail, Glass-storm, Lava Spout, Mirage, Haunted, Slippery, Rook's Row / Bishop's Path, Consternation | as before, now the game's own function (the hail and landslide bands run across the board, not down it) | `fld2-*` |

**Skills** (`manifest/x17.js`):

| Skill | What you see | Function | Lab id |
|---|---|---|---|
| ⛧🏰 Penance / ⛧🩸 Blood Tithe | a dark ⛧ sinks into your castle / the ally that pays, "⛧ -N" | `devilPayVfx`, `devilPulse` | `sk-penance`, `sk-blood-tithe` |
| 💕 Amore | hearts drift between the pair, "💕 +0/+3"; heartbroken: "🤎", a brown and a broken heart | `skills2Vfx`, `floatGlyphs` | `sk-amore`, `sk-amore-broken` |
| ♻️ On Pitch ("Scavenge") | each unit's ♻️ badge glows as you pitch | `triggerFiredVfx` | `sk-scavenge` |
| 🔥 Burn 1 Lumber / Fire on hit | an ember leaves the Lumber pill; "🔥 -N" and two flames at the hit | `skills2Vfx` | `sk-lumber-burn`, `sk-fire-on-hit` |
| 🐾 Pounce <Att> / <Hp> | the leap deals the card's Attack or Health | `SkillFX.pounceOnto` | `sk-pounce-stat` |
| 👀 Ambush N | also strikes a unit that moves in; at once, the round's start too, and never while its unit is Asleep, Stunned, Frozen, Chained or stone (ENG12, 2026-10-28) | `FX.A.ambushStrike` | `atk-ambush` C |
| 🪞 Reflect | the shot bounces off ("🪞 Reflect!") to a unit on the shooter's side, or their castle | `s17SkillVfx` | `atk-reflect` G, H |
| 🎖️ Vanguard | "🎖️ +1/+1" on the first card (the opening-hand move is only a log line; B sketches it) | `s17SkillVfx` | `sk-vanguard` |
| 🕸️ Web | "🕸️ Webbed", the threads bind it, the 🕸️N badge | `s17SkillVfx`, `SkillFX.vineBind` | `sk-web` |
| 🩸 Bloodlust | the kill, then the leap to its new slot with a red push and throb | `s17SkillVfx` | `sk-bloodlust-leap` |
| 🗼 Sentry / 🦴 Carrion | "🗼 Sentry!" and its strike / "🦴 +N" when a unit dies | `s17SkillVfx` | `sk-sentry`, `sk-carrion` |
| 🐿️ Hoard, ⚗️ Venom Master, 🪶 Fletcher, 🌿 Herbalist, 💥 Shatter, 🚫✨ Atheist | no look of their own: the chip and the bigger number | | `sk-hoard` … `sk-atheist` |
| 🏹 Arrow ×2 | the War Elephant's two arrows, one after the other | `SkillFX.bowShot` | `atk-arrow-count` |
| ⚡ Electricity | the bolt is the hit: a yellow ⚡ number, a ⚡ burst | `hitExplosionVfx` | `sk-electricity` C |
| ⚡ Quick | the dash on a miss, and at the castle's HP bar | `quickStrikeCastle` | `atk-quick` B, C |
| ⚡ Triggers | only the trigger's own badge glows | `triggerFiredVfx` | `sk-trigger-fired` B |
| ✖ Killing blow | the ✖ darts into a killer that feeds on kills; its On Kill badge fires | `killMarkVfx` | `death-kill-mark` |
| 🪢 Strangle | the squeeze at round start | `w2SkillVfx` | `st-strangle-tick` |

**Deaths and marks:** the phoenix Revive mark, the Angel's wings and the used state (`st-revive-mark` A–D); the smooth topple
(`death-fall`); the Prism death was already in (`death-prism`).

**Board and UI:** the opponent's pitch into a slot and "+1 🪵 Lumber" (`ui-enemy-pitch`, `enemyPitchSlotFx`), the enemy hand
counter (`ui-enemy-hand-count`), castle numbers on the HP bar (`castle-hp-number` H, `hqRibbonFloatAnchor`), the upkeep lock
(`ui-upkeep-chip`), the Refinery's 🧪 throw (`castle-herb-bane` H, `castleThrowVfx`), voice barks with their babble
(`ui-voice-bark` A–D: an otter, a bear, a hummingbird, a *hiss*), the 10 s sky steps (`wt-sky-step`), nightfall and daybreak with the
whole-board fade, the left-to-right creep, the streaks and the faint sun (`dark-night-veil-in` B, `dark-night-veil-out` B,
`skyPhaseLayers`), and the night pointer light (`wt-night-cursor`).

**Cards:** the four front frames (`tr-frame-kinds` A–D, E the frameless tile before), the nine archetype frames
(`tr-frame-arch-*`, A unit and B structure each), the four card backs (`tr-card-backing`), the top rarity frames on a zoomed card
(`tr-rarity-zoom`), the bonus copy (`pack-bonus-copy`) and the pile count counting down (`pack-count-down`).

**Maps:** the Frostfire (Map 22) and Fortress (Maps 23-24) titles and the battlements silhouette (`map-title-frostfire`,
`map-title-castle`, `map-grand-silhouettes-2`; the swamp, mist and fungal titles now say they carry the ink shade), new trails inking
in one by one (`map-trails-one-by-one`), and a hidden skirmish popping in with its trail (`map-hidden-skirmish-pop` B).

**Retired** (kept playable, marked in the catalogue): the shiny / foil death sheen, the "×2" duplicate, the "−N ✖" stamp, Bloodlust
growing, Worthy's loot, the rank lesson box, the "+3 XP" line and the Lumber lesson window.


## Smoke and war (2026-10-21)

Package FX-WAR. Owner: "add smoke effects if we haven't yet, and others related to war, that we can pick and choose and use. Flag the
effect used if it's already used in game, so we know in the future."

**Where to pick:** the Effects Lab's **Smoke & war** tab (`tools/effects-lab/fxlab-war.js`, built by `tools/effects-lab/build.py`). The new
effects live in `bramblewood-fx-war.js` as `window.WarFX`. Every card there, and every row of the Lab's Catalogue tab, carries a badge:
green **In game: where** or brown **Lab only (not used yet)**. The Catalogue tab also has an "In game or not" filter and a count.

**Not wired.** `WarFX` is not in `FX_BATCHES` (`arena_app.js` calls only `FX.A` to `FX.G`) and nothing in the game calls it. The file is
loaded by the Lab only; `assemble_arena.py` is untouched, so it is not in the game bundle yet. To use one: add the file to the bundle,
then call `WarFX.<name>(...)` from the event that should show it. Every function takes the DOM nodes (or a point) and `{onImpact, onDone}`,
returns a Promise, and in reduced motion shows one still glyph and still fires both callbacks.

How they are made: GSAP only (one tween per group of particles, so the Lab's slow-motion and the game's hit-stop apply), transform and
opacity only, soft edges from radial gradients, SVG data-URI shapes for flames, stars and caltrops. No CSS filter, no blend-mode layer, no
blood. Overlays are fixed nodes on `<body>` with the class `fxw-*`, removed when done.

### Already in the game (audit, 2026-10-21)

| Effect | Where it is called | In game |
|---|---|---|
| Smoke Bomb cloud | the Smoke Bomb skill: `arena_app.js` `smokeBomb` event, `SkillFX.smokeBomb` | yes |
| Evade in smoke | a swing that misses a Smoked unit: `FX.A` `onEvent` `evaded {smoke}` | yes |
| Evade in fog | a swing that misses in Thick Fog: `FX.A` `onEvent` `evaded {fog}` | yes |
| Poison gas cloud | the `poisonGas` event: `w2SkillVfx`, `SkillFX.gasCloud` | yes |
| Stampede dust roll | Overwhelm hitting the Bramble: `FX.A` `overwhelmHQ` | yes |
| Dynamite blast | the Dynamite skill: `FX.A` `dynamite`, `SkillFX.dynamite` | yes |
| Fireball | the Fireball skill: `SkillFX.fireball` | yes |
| Fire arrow | a ranged hit with a fire arrow: `SkillFX.bowShot {fire}` | yes |
| Volley arrow rain | the first Volley arrow of a round: `FX.A.arrowRain` | yes |
| Siege ram | a hit on the Bramble with a Siege bonus: `FX.A` `hitHQ` | yes |
| Ballista bolt | the `castleBolt` skill: `FX.A` | yes |
| Rocket launch | the Rocket skill: `FX.A` | yes |
| Rally | the Rally skill: `FX.A` `rally`, `SkillFX.rally` | yes |
| Shockwave ring | Charge firing (`FX.A` `chargeRelease`); hits of 8+ until 2027-01-01 (VFXRUN1), the Lab still shows `heavyShock` | yes |
| Scorch (heat burn) | Heat, Immolation and Lava Tide ticks: `SkillFX.scorch` | yes |
| Crater burn | a Meteor crater, once a round: `FX.A` `meteorBurn` | yes |
| Burning ground set / sprung | `hazardSet` and `hazardSprung`: `SkillFX.trapSet` / `trapSnap {scorch}` | yes |
| Tile laid / tile status / wind clears a tile (TILES1-CORE, 2026-12-13) | `floorSet`: the tile's icon pops on its slot; `floorTick {action: status \| wait}`: 💧 (Deep Water), 😵‍💫 (Confusion Spores), ⏳+N (Mud) float on the unit; `floorEnd {why: 'wind'}`: a 🌬️ puff and a swipe cue (`eqVfx`). Slot tints `.eq-floor-<kind>` until the tile pictures | yes |
| Blown-up death | a unit killed by Explode or Dynamite: `FX.C` `deathExplode` | yes |
| Friction sparks | the Friction skill: `FX.A` `friction` | yes |
| Crit sparks | a critical hit: `FX.A` | yes |
| Rally standard (banner) | `FX.A.rallyStandard` | **Lab only** (nothing calls it) |
| Wildfire front | the Wildfire Front field effect's line of fire (FX3, 2026-10-23; its own field since FX4): `scorchSweepVfx`, `FX.B.wildfire` | yes |
| Ground boil | Scorched Ground's hit on one unit a side (FX4, 2026-10-23): `groundBoilVfx` | yes |
| Fog banks | `FX.B.fogBanks` | **Lab only** |

The ambient looks (Thick Fog, Ashy and the weather and sky layers) belong to the field and weather code and are described in the sections
above; this audit covers the event effects. The Lab's Smoke & war tab plays the 23 rows above as reference, so the old and new can be
compared on one stage.

### New in this package (all Lab only)

| Name | Call | What it looks like | In game |
|---|---|---|---|
| Puff | `WarFX.puff(target, {dark, dust, size})` | a cartoon "poof": cloud blobs and a thin ring pop out of a card (light, gunpowder or dust) | Lab only (not used yet) |
| Smoke bomb burst | `WarFX.smokeBurst(from, to, {dark, size})` | a lit bomb is lobbed in, then bursts into a ring of big clouds that linger as a haze | Lab only (not used yet) |
| Smoke screen | `WarFX.smokeScreen(lane, {from, hold, dark})` | a wall of cloud rolls along a lane, hides it, holds, then lifts | Lab only (not used yet) |
| Drifting battlefield smoke | `WarFX.battlefieldSmoke(host, {duration, dir, dark})` (has `.stop()`) | faint low smoke banks drift over the field; cards stay readable | Lab only (not used yet) |
| Smoke column | `WarFX.smokeColumn(target, {duration, height, flame, dark})` | a twisting column with a small flame at its foot, over a burning card or castle | Lab only (not used yet) |
| Battle dust | `WarFX.dustKick(target, {dir})` | dust and pebbles kicked up behind a charging card, with speed lines | Lab only (not used yet) |
| Cannon blast | `WarFX.cannonBlast(from, to, {flight})` | muzzle flash and smoke, a ball that trails puffs, then a crash with debris and sparks | Lab only (not used yet) |
| Catapult lob | `WarFX.catapultLob(from, to, {host, flight})` | a boulder in a high arc, a growing landing shadow, a crash with a ground ring and bouncing rocks | Lab only (not used yet) |
| Explosion | `WarFX.explosion(target, {size, cards})` | white flash, a bubbly fireball, a ring that shoves neighbours, a star burst, sparks, debris, smoke | Lab only (not used yet) |
| Flaming arrow volley | `WarFX.flamingVolley(from, targets, {n, onHit})` (up to 8) | fire arrows arc over, shed embers and land as small flame pops | Lab only (not used yet) |
| Burning ground | `WarFX.burningGround(target, {duration, width, slot, smoke})` | a scorch mark with a row of cartoon flames and embers, then it burns out | Lab only (not used yet) |
| Sword clash | `WarFX.swordClash(a, b)` | two cards lunge together: starburst, sparks, a ring and a crossed-swords glyph | Lab only (not used yet) |
| War horn | `WarFX.warHorn(source, allies, {radius})` | a horn sounds three gold rings; reached allies hop and a note floats up | Lab only (not used yet) |
| Siege ram slam | `WarFX.ramSlam(target, {from, host, shake})` | a ram drawn back and swung in: splinters, stone chips, ground ring, squash, a board shake | Lab only (not used yet) |
| Caltrops | `WarFX.caltrops(from, lane, {n, hit})` | four-point jacks thrown across a lane, bounce twice, settle, glint, fade | Lab only (not used yet) |
| Signal flare | `WarFX.signalFlare(source, {color, height})` | a flare climbs with a spark trail and bursts into a drifting star shell (red, green or gold) | Lab only (not used yet) |

Nearest existing looks, for choosing: the Puff and the Smoke bomb burst sit next to `SkillFX.smokePuff` and `smokeBomb`; Smoke screen has
no game twin (the Smoke status only blurs one card); the Cannon blast, Explosion and Flaming volley sit next to `FX.A.ballista`,
`SkillFX.dynamite` and `FX.A.arrowRain`; the Ram slam sits next to `FX.A.siegeRam`; the War horn is the cartoon cousin of Rally and the
unused `FX.A.rallyStandard`; Caltrops and the Smoke column have no twin.

**How to keep this honest:** when an effect from this list is wired, change its row to "In game: <where>" here and in
`NEW` in `tools/effects-lab/fxlab-war.js`. The Catalogue tab's badges come from `docs/effects-inventory-2026-10-15.json`
(`python3 tools/effects-lab/refresh_inventory.py`); the Smoke & war tab's from its own two lists.

## Effects Lab, 2026-10-21 (package LAB2): the pinned field, the "Built 10-21" tab, the "Ideas 10-21" tab

Owner: "Update the effects lab with all the new effects. (I also like a lot of the existing effects. I don't mind spending some time here to
add more effects for me to judge.)" and "For all tabs of the effects lab, please make the 'field' sticky to the top! So I can always see the
field when clicking on a skill."

**The field is pinned on every tab that has one.** `tools/effects-lab/fxlab-lab2.js` (`LAB2.initSticky`): Skills, Battlefield and Damage
numbers pin the field itself; Procedural FX, Card ideas, Cards, Combat and Screens lift the stage of the tile you press into a pinned bar
(press in another tile, or "Put back", to send it home); Card displays and Foils pin the card picker and toggles; the Catalogue's stage dock
is a strip under the tab bar on a phone (no longer a sheet at the bottom). The new tabs have the pinned field in the right column (desktop)
or a strip at the top (phone). At 390 px wide the pinned field is 21% to 31% of the screen (Built and Ideas 28-29%). Sound, Music,
Ambience, Coming next and Full list have no field to pin.

**Built 10-21** (`tools/effects-lab/fxlab-built.js`): every visual effect built today that the Lab did not show, played with the game's own
code (functions copied from `arena_app.js` by `sync_fx_src.py`; the evolve and hatch entries make the same calls as the inline handlers in
`renderVfxForEvent`, with a tile swap standing in for `renderBoard`). Every entry carries its "In game: <where>" badge. 21 entries, 48 looks.
Packages ED, HC, TS2, CX2, CX5 and HB2 added no effect of their own (rules, editor and data), and Lycanthropy has no look in the game.

| Package | Effect | Where it is called | In game |
|---|---|---|---|
| EV | Evolute lands on its base (3 looks) | engine event `evolve`, `renderVfxForEvent` | yes |
| EV | Evolute stack edges and ×N (3) | `evoStackHTML`, drawn by `renderBoard` | yes |
| MT | Mimic copies an ally (2) | engine event `mimic`: `FX.C.twinPeel`, then a floating "Mimic" | yes |
| TR | Crown settles on a unit (3) | engine event `crown` take / pickup, `trCrownVfx` | yes |
| TR | Crown flies between units (2) | `crown` liege / steal, `trCrownVfx` | yes |
| TR | Crown falls off a dead King | `crown` drop, `trCrownVfx` | yes |
| TR | Crown fades into Gold | `crown` fade (pays +1 Gold) | yes |
| TR | Gilded (2) | `statusFx` transform gilded, `trTransformVfx` | yes |
| TR | Championed, Veteran, Enraged, Matured (5 rings) | `statusFx` transform, `trTransformVfx` | yes |
| UI3 | Shield layers fill the Health bar (3) | `ribbonShieldSync` (a raid's Shield 50, Skirmish Armour, a dungeon wave) | yes |
| UI3 | A Shield layer breaks (3) | `ribbonShieldSync`, `ribShieldBreakVfx` | yes |
| UI3 | Shielded Health is blue (2) | `.board-card.has-shield`, `updateCardHpDisplay` | yes |
| EL | Element attack plates (3 galleries) | `cardTileHTML` / `updateCardAtkDisplay`: `atkPlateCls`, `atkGlyphOf` | yes |
| RK | Total raid rank badge (3) | `raidTotalRankBadgeHTML` on the Raid hub, result and claim screen | yes |
| RK | Rank stamps in on the claim screen (2) | `FX.F` `raidClaimScreen` | yes |
| BX | Archer drops a stone (2) | `effects.archerStyle "drop"`, `bxDropStone` (Stonedrop Vulture) | yes |
| FG | Fuse: spares fly into the card (2) | `forgeFuse`: `forgeCentreStage` + `fuseStageAnimation` | yes |
| FG | Reinforce: stones drop onto the Bramble | `forgeReinforce`: `reinforceStageAnimation` | yes |
| FG | Raid Craft: shards stream into the card | `forgeRaidCraft`: `raidCraftAnimation` | yes |
| FG | Hatching: the egg opens in close-up (3 rarities) | `hatchRevealVfx` | yes |
| FG | An egg hatches on the board | engine event `hatch`, `renderVfxForEvent` | yes |

**Ideas 10-21** (`tools/effects-lab/fxlab-ideas.js`, effects in `bramblewood-fx-ideas.js` as `window.IdeasFX`): 29 candidates for the owner
to judge, each with two or three looks, all **Lab only (not used yet)**. Not wired: `IdeasFX` is loaded by the Lab only, and
`assemble_arena.py` is untouched. Rules for all of them: GSAP only, transform and opacity, no CSS filter, no blend layer, no full-screen
layer (sky effects cover the field's own box), 40 nodes at most, the idle aura 7 motes at 30 fps, and one still glyph under reduced motion.
Every function takes a DOM node (or the field box) and `{v, ...}`, and returns a Promise (the aura returns a handle).

| Name | Call | What it looks like | In game |
|---|---|---|---|
| Fire hit | `IdeasFX.hitFire(t, {v:0..2})` | flames lick up the card, an ember shower, or a fireball pop | Lab only (not used yet) |
| Ice hit | `IdeasFX.hitIce(t, {v})` | ice shards and a snowflake, frost that covers the card, or icicles dropping | Lab only (not used yet) |
| Acid hit | `IdeasFX.hitAcid(t, {v})` | a green splat, sizzling bubbles, or slime dripping down | Lab only (not used yet) |
| Poison hit | `IdeasFX.hitPoison(t, {v})` | a skull puff, purple bubbles, or a toxic cloud | Lab only (not used yet) |
| Decay hit | `IdeasFX.hitDecay(t, {v})` | brown leaves fall, crumbs fall, or it wilts and puffs spores | Lab only (not used yet) |
| Magic hit | `IdeasFX.hitMagic(t, {v, from})` | a star burst, a spinning rune circle, or stars flying in from a wand unit | Lab only (not used yet) |
| Water hit | `IdeasFX.hitWater(t, {v})` | a splash and ground ring, rising bubbles, or a wave washing across | Lab only (not used yet) |
| Stone hit | `IdeasFX.hitStone(t, {v})` | rock chips and dust, a boulder dropping, or pebbles | Lab only (not used yet) |
| Metal hit | `IdeasFX.hitMetal(t, {v})` | clang sparks and a star, spinning gears, or a glint sweeping across | Lab only (not used yet) |
| Lightning hit | `IdeasFX.hitLightning(t, {v, chain})` | a bolt from above, arcs jumping to neighbours, or crackles round the edge | Lab only (not used yet) |
| Attacks-with-an-element aura | `IdeasFX.elementAura(t, {element, ms})` | up to 7 slow motes for each of ten elements (embers, snow glints, bubbles, leaves, runes, drops, pebbles, a glint, sparks) | Lab only (not used yet) |
| Crowning | `IdeasFX.crowning(t, {v})` | the Crown drops and bounces, lowers in a spotlight, or lands with a coin shower | Lab only (not used yet) |
| Gilding | `IdeasFX.gilding(t, {v})` | a gold wipe, gold dust that settles, or a spinning coin | Lab only (not used yet) |
| Veteran stripes | `IdeasFX.veteranStripes(t, {v})` | three chevrons stamp in, a medal drops, or three star pips pop | Lab only (not used yet) |
| Champion's laurel | `IdeasFX.championLaurel(t, {v})` | a laurel wreath grows, a trophy and confetti, or a banner unfurls | Lab only (not used yet) |
| Evolve: cocoon burst | `IdeasFX.cocoonBurst(t)` | a silk cocoon wobbles and bursts into silk bits and stars | Lab only (not used yet) |
| Evolve: helix swirl | `IdeasFX.helixSwirl(t)` | two strands of glowing dots spiral up and close with a flash | Lab only (not used yet) |
| Evolve: molt shed | `IdeasFX.moltShed(t)` | a pale copy of the old skin slips off and flakes away | Lab only (not used yet) |
| Dawn break | `IdeasFX.dawnBreak(fieldBox)` | warm light rises, a sun climbs, soft rays turn | Lab only (not used yet) |
| Dusk glow | `IdeasFX.duskGlow(fieldBox)` | orange and violet, the sun sinks, stars come out | Lab only (not used yet) |
| Moonrise | `IdeasFX.moonrise(fieldBox)` | a cool tint, a haloed moon climbs in an arc, stars twinkle | Lab only (not used yet) |
| Rain starts | `IdeasFX.rainStart(fieldBox)` | a cloud slides in, drops fall and get heavier, rings on the ground | Lab only (not used yet) |
| Snowfall | `IdeasFX.snowfall(fieldBox, {cards})` | flakes sway down, little white caps on the cards, then it melts | Lab only (not used yet) |
| Stench status | `IdeasFX.stenchStatus(t, {mode})` | apply: green wavy lines and two flies; expire: a breeze blows it away | Lab only (not used yet) |
| Brittle status | `IdeasFX.brittleStatus(t, {mode})` | apply: hairline cracks and glass chips; expire: the cracks seal with a shimmer | Lab only (not used yet) |
| Exposed status | `IdeasFX.exposedStatus(t, {mode})` | apply: a red reticle zooms in and locks on; expire: it spins smaller and fades | Lab only (not used yet) |
| Shield 50 cracks | `IdeasFX.shieldCrack(castle, {v})` | a blue dome gets one crack, or breaks into hexagon shards | Lab only (not used yet) |
| Tentacle slam warning | `IdeasFX.slamWarning(t, {v})` | a red danger spot and a bouncing "!", then a purple tentacle slams down | Lab only (not used yet) |
| The raid falls | `IdeasFX.raidFalls(fieldBox, {boss})` | the boss shakes and sinks under bubbles, then confetti and a trophy | Lab only (not used yet) |

Statuses: Stench and Brittle have no look in the game's code today. Exposed has `SkillFX.targetMark` on apply and `FX.B.exposeCash` per hit, but nothing when it expires; the idea's apply is an alternative to compare, its expire is new.

**How to keep this honest:** when one of the ideas is wired, change its row to "In game: <where>" here and its `add(...)` entry in
`fxlab-ideas.js` (the badge is `Lab only` for every entry in that tab until then).

## Position Beam: the Galactic Condor turns to fire (2026-10-22, package CB)

Owner (07:42): "Condor: okay. It must animate to look like it turns and manoeuvres to fire the beam." In game: `positionBeamVfx(ev)` in `arena_app.js`
(called from the `positionBeam` branch of `renderVfxForEvent`; `delayForEvent` holds the replay for `ev._pbMs` so the first bolt is drawn as the pose is
reached). GSAP transforms on the Condor's inner `.card-tile` only (rotate, translate, scale; no filter, no blend layer), the card lifted above its
neighbours with `.is-attacking` while it turns, and `clearProps:'transform'` at the end so it returns exactly to its slot. Sound: `SoundKit.beamTurn`
(a rising whoosh and a two-note hum). Effects Low and below, and reduced motion: no manoeuvre, the beam as before.

| Case | Manoeuvre (before the beam) | Aim time at 1x |
|---|---|---|
| Centre | rears up (stretches tall, tips back), then dips its head forward and aims straight across | 620 ms |
| Side (1 to 4 out) | banks and turns toward the angle it fires at (15 to 27 degrees by column), a small lift, then a gentle sway while it fires | 520 ms |
| Edge (5 out) | coils the other way, then swings right round to face along the row (about 62 degrees, overshoot) and keeps turning to about 74 as the beam sweeps across, nearest first | 760 ms |

All three: a short recoil as the beam fires, then it settles back (0.45 s). The direction is read from where the units hit are on screen, so it works
from either side and for an enemy Condor. Effects Lab: **Built 10-21/22** tab, group "Galactic Condor: Position Beam" (7 looks: Centre, Side from the
right and the left, Edge left and right, Enemy Condor, Effects Low). In game: yes.

## EN2 (2026-10-23): Guardian vs Taunt, Boomerang, the wind, Swarm, the Ironclaw's looks

The engine decides (`bramblewood-engine.js`); this describes it.

**Guardian and Taunt reach different units, in different ways.**

| | Guardian | Taunt |
|---|---|---|
| What it changes | Where a blow lands: a plain attack aimed at an ally next to it hits the Guardian instead (`redirectToGuardian`). The attacker still aims at the ally. | Who the attacker aims at: enemy units facing it, or one column to either side, must attack it (even ones that would hit the bramble). |
| Reach | Its neighbours: left and right in its row; in a raid, also the unit in front and behind (`adjacentOf`). Never itself. | Enemies in the three columns facing it (its own and one either side). |
| What it covers | Plain swings only (a unit's main swing and its Fork / Trident / Pitchfork / Octolash prongs). Not skills, arrows, Bolts, shots, areas or Cleave's spread (Spellward covers skills). | Swings. Stealth slips past. |
| Several | One of them at random (seeded). | The nearest to the attacker (ties at random, `tauntTargetOf`). |
| On the board | The Guardian slides over in front of the ally it guards a beat before the blow lands, takes the hit there and slides home; if the blow kills it, it flinches and dies on that spot (`en2GuardStepIn`, from the hit's `guardedUid`). | The attacker turns to it. |

**Guardian and dodges (ENG29, 2026-11-07).** The Guardian steps in for the attempt, before any dodge roll (`redirectToGuardian`, then `combatHitLands` on the Guardian). The ward's Flying, Evasive, Swift, Mach, Invisible, Shadow, Smoke and other dodges don't roll; the Guardian's own dodges and the field's misses do. A Guardian that dodges: nobody takes the swing; the `evaded` event is on the Guardian with `guardianRedirect` / `guardedUid`, and the board plays the step-in and the dodge together (`en2GuardStepIn`, without the block pulse). The attacker's own Blind / dark miss rolls first, as before. Main swings and Fork prongs; shots already did this (ENG22).

**Boomerang.** The throw swings at Speed 0 (its old base of 1 is gone; Speed and Haste still add). A throw at the bramble flies on past it at the
same speed (`en2BoomCastleThrow`); next round it comes back the same way: it strikes the bramble again, then the unit now in its lane on that
side (`boomCastleLaneUnit`; the `hitHQ` carries `thenUid`, the unit's own `hit` carries `viaCastle`), then flies home (`en2BoomCastleReturn`).
With the thrower dead it still flies home: it hits its far target again, then the unit standing in the thrower's slot (a Boomerang unit catches
it), else the side's own bramble; the `boomerangReturn` event names `homeUid` / `homeCastle` / `farUid` and the board draws one flight
(`en2BoomOrphanFlight`). Price: 3 → 1.9 (Bananarang too).

**Wind.** Tailwind: the side's Flyers are Quick for the round (their swing at Speed 2, `_windQuick`); no Fast Forward turn, so a Waiting Flyer
still waits. Headwind: nothing (BIOME3, 2026-12-06, owner 21:44; heavy or not; no `headwind` event; was -1 Attack, WIND-2 a, and a Heavy
Headwind's -2 Attack and skills twice, ENG20-4). Tunnel Wind (`rules.tunnelWind`, The Ice Hollow): a strong wind from Player 2's end every round,
so only their Flyers get the Tailwind. While Ashy grounds the Flyers there is no Tailwind. Quick swings at the higher of 2 and its Speed (BIOME3).

**Swarm** counts allies by Type only: the archetypes a card lists and the wider Types above them (Coral Reef is Ocean is Aquatic), never its
species or animal (`swarmTypeShares`). Structures that share a Type count (ENG19, 2026-11-02; EN to ENG19 they didn't). The board's Attack follows the replay: as an ally dies mid-round the Swarm
unit's number drops at once (`liveSwarmBonus` reads the replay's living units), and each swing puts the Attack the engine used on the
attacker's plate (`liveAtk` on its hit).

**Ironclaw Fiddler** (card `fx`): `play: 'crabClack'`: on arrival the card sways side to side four times in 1 s while its one big claw snaps
beside it ("🦀 Clack!"); `attack: 'crabClaw'`: the claw closes on the target as the blow lands.

## 2026-10-23 additions (package BL): Bloom – {conditions}, Bleed's fade

The rules as built (engine: `bloomCopyPass`, `bloomCond`, `applyPoisonTicks`):

- **Bloom – {conditions}** (`effects.bloomCopy = {when, mode, lumber}`; owner 11:23: "define bloom as +1/+1, then make a copy of this
  card (only bring over the damage, don't bring over counters)"). At each round's start, after the upkeep heals and On Round Start, a unit
  whose conditions all hold (or any, with `mode: 'or'`) and whose side has the Lumber it asks for blooms, once: it pays the Lumber and a copy
  of it grows in a free slot right beside it, the copy with +1/+1 (owner 19:30: "bloom only gives the new one +1/+1, not itself"; the unit
  itself is unchanged) (a coin flip when both are free; on a packed row its flank; in a
  raid's middle / back row, beside it in that row). The copy is the same card with the unit's Attack and its Health without the day /
  night / pack bonus (every stat change made without counters comes along), plus 1/+1, minus the damage the unit has taken, and none
  of its counters or statuses. It arrives with its printed Wait, can't bloom itself (until EN5: a copy blooms once too, see above), and leaves no card in the graveyard when it dies.
  No free slot beside it: no bloom yet; it tries again next round. Stunned or caged: no bloom that round.
  Conditions: Bloom's (Tide, Ebb, Night, Day, Twilight, Wind, Wet, Dark, Heat, Frost, Full Moon, Rain), **Sunny** (day or Twilight,
  with no Rain, Fog or darkness) and **Killed an enemy** (`kill`: this unit has killed an enemy unit this fight; marked as its On Kill
  would fire). Cards: Fungal Colossus (Wet & Sunny + 1 Lumber), Puffball Bombardier (Wet & Killed an enemy), Pond Algae (Wet & Sunny,
  new), Lotus Frog (Tide & Night, was Bloom When +2/+2). The old Bloom N heal and Bloom When are retired names (the engine still runs them
  for an old custom card); Nectar Vintner has Healing 1, the Open Meadow grants Healing 1, Pollen Drift adds to Healing.
- **Bleed's fade**: a Bleeding unit takes its stack as damage each time it attacks or uses a skill (not when it is hit, not while it
  Waits); the stack drops by 1 at the start of every round, whether it bled that round or not (Festering holds it). Cleanse removes it;
  heals don't. *(Superseded by EN3, below: the stack now drops at the round's END, after it bled.)* As a stack fades (`bleedFade`), one greyed-out 🩸 drops from the card's Bleed pip to the ground under the card.

| Look | Function | What you see | Event |
|---|---|---|---|
| 🌸 Bloom | `bloomCopyVfx(srcUid, copyUid)` (`arena_app.js`) | Ten petals (spores for a fungus, a green film for an alga) drift from the unit into the free slot; the copy opens out of a soft ring of light, a circle widening from its centre, with a pink-green glow; "🌸 +1/+1" floats on the copy. Reduced motion: the copy fades in | `bloom`, then `spawn` with `kind: 'bloom'` |
| 🩸 Bleed fades | `bleedFadeDropVfx(uid)` (`arena_app.js`) | One grey 🩸 falls from the Bleed pip to just below the card, bounces once and sinks away (1.1 s). Reduced motion: it fades in place | `bleedFade` |

## 2026-10-23 additions (package EN3): Bleed takes its damage first, a Boomerang thrown on a miss, a Guardian for a Guardian, Rampart, Bramble Armor

The rules as built (engine: `bleedFadeAtEnd`, `redirectToGuardian`, `rampartShare`, `brambleArmorCut` in `damageHQ`; owner 19:27 #2-#9, #19):

- **Bleed's fade, at the round's end** (#5: "They should take the damage first"): a Bleeding unit loses 1 stack at the END of a round in
  which it started Bleeding or bled (was: each round's start, before it acted, so Bleed 3 dealt 2 + 1). A stack that lands after the unit's
  last action that round waits for the next round's end. Bleed 3 on a unit that acts every round: 3, 2, 1. A Waiting unit still loses 1 a
  round from its second round on. Festering holds it. `bleedFade` carries `atEnd: true`; the grey drop (BL) plays after the round's swings.
  Poison's tick was already damage then -1 in the engine; on the board the badge drop and the grey ☠−1 now come `EN3_STACK_DROP_MS` (about
  half a second) after the damage float, so the damage reads first. (Call EN3-2.)
- **Boomerang on a miss** (#7): a Blind or dark miss and a dodge (Evasive and the rest) throw too; the boomerang flies just past the unit or
  bramble it aimed at and comes back next round as any throw does. Event `boomerangThrow {miss: true, uid, targetUid | castle}` after the
  miss's own event; a landed throw has no extra event (its hit plays the throw).
- **A Guardian for a Guardian** (#8): when a Guardian steps in, a Guardian adjacent to it (not the unit first aimed at) steps in for it
  and takes the swing; one hop at most (call EN3-3). The hit names the unit first aimed at (`guardedUid`) and the Guardian it hopped
  through (`guardChain: [uid]`). *(Reverted by EN4, below: owner 22:23 #9, "Guardian shouldn't intercept an intercepting guardian." One
  Guardian steps in; no `guardChain`.)* **No guard line** (#19): the dashed line from the attacker to the Guardian (`FX.A.guardPull`) is gone; the
  shield still pops in on the side the blow comes from (`en3PatchGuardPull` swaps it once in `arena_app.js`).
- **Guardian and the bramble** (#2): Guardian never guards the bramble (as before; now said in its text; call EN3-1).
- **Rampart 🚧** (`effects.rampart`, #3; price 0.5): every hit on its own bramble that reaches `damageHQ` (a unit's swing, shot, skill,
  Pierce, an Overwhelm spill, a boomerang) is split: one Rampart unit takes ceil(half) (5: 3 and 2; 1: 1 and 0), the bramble the rest.
  The field's own bramble damage (Ley Lines, Ash Rain) doesn't come through `damageHQ` and isn't split. Which unit: the live one (any row)
  nearest the attacker's column; a tie or no attacker, the first listed. Its share is plain damage (`applyDamage`: its Shield and Shell
  soak first; no Armor, Thorns or On Struck). Supreme crushes it. Event `rampart {uid, dmg, share, bramble}`, pushed inside `damageHQ`,
  so before the hit's own `hitHQ` (which keeps the bramble's part).
- **Fortify 🌿🛡️** (was Bramble Armor; renamed 2026-10-26, FIN2-a, owner: "Bramble Armor: Fortify instead."; key `effects.brambleArmor` kept, #3; price 1.1): the bramble's part of each such hit is 1 less, after Rampart; two or
  more still 1 (call EN3-5). Supreme crushes it. Event `brambleArmor {uid, blocked: 1}`.
- Cards: Rampart on Riverworks Bastion (0/32 -> 0/30) and the new Dam-Keeper Beaver and Moat Snapper; Fortify (then Bramble Armor) on the new Briarback Hedgehog
  and Barkplate Beetle (all four awaiting their source, call EN3-8).

| Look | Function | What you see | Event |
|---|---|---|---|
| 🪃 Thrown on a miss | `en3BoomMissThrow(ev)` (`arena_app.js`) | The boomerang curves out from the thrower to a point just beside its target (a stand-in tile, so nothing is knocked), flies on off the field; "🪃 Thrown!" floats on the thrower | `boomerangThrow` (`miss`) |
| 🛡 Guard, no line | `FX.A.guardPull` (swapped by `en3PatchGuardPull`) | Only the shield pops in on the side the blow comes from, with a ring; no dashed line | `hit` with `guardianRedirect` |
| 🚧 Rampart | `en3RampartVfx(ev)` (`arena_app.js`) | As the blow lands, a gold streak runs from the bramble to the Rampart unit; the unit flinches, its share floats on it with 🚧 | `rampart` |
| 🌿🛡️ Fortify (was Bramble Armor) | `en3BrambleArmorVfx(ev)` (`arena_app.js`) | A small 🛡️ pops on the bramble with a ring and an armour ting; "🛡️ −1" floats | `brambleArmor` |
| ☠ Poison's stack | the `poisonTick` replay (`arena_app.js`) | The damage floats first; the badge drops and the grey ☠−1 falls about half a second later | `poisonTick` |

## 2026-10-24 additions (package EN5): Deadly Poison, Breach, Canopy Cover, the state skills, Hemorrhage N, Bloom's chain

The rules as built (engine: the EN5 block, `en5HemoN`, `en5Breach`, `en5Woods`, `en5CanopyCover`, `EN5_STATES` read in `condStatsOf`,
`bloomSlotOf`; owner 02:59 and 03:12).

- **Deadly Poison 💀** (was Greater Poison; owner 02:59 #3): the name players see in every pack, the Codex and the log. The key stays
  `effects.greaterPoison` (the status `card.gpoison`), so saved cards read as before. The rule is EN4's (below).
- **Breach 🧱 N** (`effects.breach`, N 1 by default; owner 02:59 #6, name EN5-1; price 1.9 a point): every melee swing of its that lands on a
  unit (the On Hit moment, whatever the hit did) also deals N to the enemy bramble through `damageHQ` (Rampart and Bramble Armor see it). A
  dodged swing, or a swing at the bramble itself, gives none. Event `breachHQ {dmg, n}`. Puncture is the same rule under an older name and
  price (call EN5-2).
- **Canopy Cover 🌳** (`effects.canopyCover`; owner FLY-1): a ground unit (no Flying now; a grounded or ash-grounded flyer counts) dodges 1 in 2
  of the single-target shots and skills aimed at it and of the swings of Flying or throwing (Boomerang, Bananarang) attackers (since ENG13,
  2026-10-29, owner: "Canopy cover only blocks 50% attacks from ranged and flying attacks"; a ground unit's melee swing is no longer dodged;
  `en5FromAbove`), one roll like Evasive (never a second roll on top of Evasive), while the field
  has trees over it: rules.woods (every fight on a forest-biome map, set by `fightRules`, the first skirmish too), the Old Woods terrain
  (rules.terrain.biome 'forest'), High Canopy (rules.canopy) or the Undergrowth (rules.undergrowth). A hiding dodge: Exposed and True Strike
  see through it. Miss reason `canopyCover`. Priced as a half-miss skill conditioned on the field: Evasive's 1.37 x uptime 0.4 on the stats.
- **Timbered 🪵 / Bedrock 🪨 / Forged 🔩 / Last Stand 🏳️ – {…}** (owner 03:12 / 03:12b): state skills like Tide: while the side's state holds,
  the braces (`effects.<k>Grant`), or the default when the card prints the plain skill: Timbered (you hold 3+ Lumber) +0/+2; Bedrock (2+
  Stone) Armor 1; Forged (1+ Metal) +1/+0; Last Stand (your bramble at a third of its Health or less) +1/+1. Lumber, Stone and Metal are the
  side's counts in the fight (`pl.lumber`, `pl.stone`, `pl.metal`). They turn on and off at each stat sync (a play, a pitch, a round's
  start, after combat); event `statusFx` `stateSkill {name, on}`. Priced: the default x uptime (0.25 / 0.2 / 0.5 / 0.2), the braces x the same.
- **Hemorrhage N** (owner EN4-1: "It adds 0 bleed by default (N=0)"): the doubling is unchanged; N more Bleed lands after it, beside the card's
  own Bleed. Plain Hemorrhage (true) is N 0. Price 2 + Bleed N.
- **Bloom** (owner BL-1 / BL-2, 03:12): the copy can bloom too, once (each unit once: `c.bloomed`), so a chain can grow. Beside it: left or
  right in its row, and on a board with more rows (a raid, the Group Dungeon) the cell in front of it or behind it; one free neighbour at
  random. Priced with the chain: p x (1 + q + q²), q 0.43 (`bloomChainOdds`).
- **Bleed / Poison prices** (owner BP-1): S(N) = 3.6 x N^0.6 and 3.0 x N^0.7 (fitted to the robust skill test's worth at N 1-3).

| Look | Function | What you see | Event |
|---|---|---|---|
| 🧱 Breach | `en5BreachVfx(ev)` (`arena_app.js`) | A 🧱 chip spins from the unit to the enemy bramble, which knocks back; the number on the bramble's bar; its Health drops | `breachHQ` |
| 🌳 Canopy Cover | `en5CanopyVfx(ev)` | Leaves spray off the unit with a green pulse, over the usual dodge and its "Evaded!" | `evaded` reason `canopyCover` |
| ✨ A state skill | `en5StateVfx(ev)` | On: its icon pops on the card in a ring, "🪵 Timbered" floats, a lit gold pip stays on the card while it holds; off: the pip goes | `statusFx` `stateSkill` |
| 👤 People | `gdPeopleHTML` | The Group Dungeon card: 👤👤 and two lighter, "2 to 4 players"; the lobby: a lit 👤 per player, 🤖 per CPU ally, a dim one per free seat, "N / M" | (page) |

## 2026-10-23 additions (package EN4): no Guardian for a Guardian, Hemorrhage, Greater Poison, Shore Up

The rules as built (engine: `redirectToGuardian`, `en4Hemorrhage`, `en4GreaterPoison`, `GP_PER_STACK`, `applyPoisonTicks`, `en4ShoreUp`; owner
22:23 #7, #9 and 19:27 #4 option B; follow-ups 23:45). Already in the game and not duplicated: Hunter (Bleeding) = +N damage to a Bleeding unit;
Venom Pulse (now Poison Pulse in the text, Pulse on the card), now **Pulse** (below).

- **Guardian** (#9: "Guardian shouldn't intercept an intercepting guardian."): EN3's one hop is reverted. When a plain swing is aimed at a unit,
  one adjacent Guardian (at random if several) steps in and takes it; no other Guardian covers that Guardian. A Guardian aimed at directly can
  still be covered by a Guardian beside it (it wasn't intercepting). Kept from EN3: no guard line, never the bramble. The hit has no `guardChain`.
- **Hemorrhage 🩸²** (`effects.hemorrhage`, true; name: call EN4-1; price 2): its swing that lands on a Bleeding unit doubles the Bleed the unit
  already has; then its own Bleed (if any) adds as usual. A target with no Bleed gets nothing from it. Ghosts don't bleed. Swings and their
  prongs only (as the Bleed passive). Event `statusFx` `hemorrhage {from, total}` after the hit's Bleed.
- **Greater Poison 💀 N** (`effects.greaterPoison`, N 1 by default; price 2.5, scale half): its swing that gets through (damage dealt or
  converted, as Poison) turns ALL the Poison the target had before the hit into Greater Poison and adds N; the swing's own Poison then lands
  as plain Poison, for the next hit to turn. The status (`card.gpoison`): each round's tick deals `GP_PER_STACK` (1) a stack and the stack
  never wears down (owner 23:45: "Greater Poison tokens are not removed on every poison tick"; plain Poison still loses 1). It ticks after the
  unit's plain Poison. Cure takes Poison first, then Greater Poison; Pulse ticks both; Hunter (Poisoned) counts it; Shed and a Revive clear it;
  Structures and poison-immune units take none. Events: `statusFx` `greaterPoison {converted, amount, total, poison}` after the hit's Poison;
  `greaterPoisonTick {dmg, stack, decay: false}` at the round's start.
- **Pulse 💉 N** (owner 23:45: "Venom maybe can just be called pulse ... why not pulse affects both bleeding and poison units alike! No need
  for Poison Tick, cause you can just do Pulse N, default 1."): was Venom Pulse (the key stays `effects.venomPulse`, so saved cards read as
  before). Its landed swing makes the target's Poison (and Greater Poison) AND its Bleed tick N more times at once, each tick the whole stack;
  no stack wears down. The trigger action is **Pulse** (`do: 'pulse'`, the same); the **Poison Tick** action is retired (hidden in the editor,
  `retired: true`): the engine reads it as Pulse, and `en4MigrateCard` moves a saved card off it (an On Hit one aimed at the unit hit becomes
  Pulse N, any other the Pulse action, same N). Events: `poisonTick {pulse: true}` and `bleedTick {pulse: true, cause: 'pulse'}`. Price: the
  Pulse action 1.3 a tick, so Pulse 1 = On Hit 2.1 x 1.3 = 2.7 (Venom Pulse was 2.1). No card carries it.
- **Shore Up 🛡️↔️** (`effects.shoreUp`, true; option B of call EN3-7; price 1.5): when it is hit and lives (any hit that fires On Struck: a
  swing, a shot, a damage or status skill), each live ally beside it in its row (left and right, not in front or behind) gets Shield 1
  (`grantShield`). One hit, one brace. A passive: it braces while Waiting; not from a cage. Event `shoreUp {uid, targets}`, then each
  Shield's `statusFx` `unitShield`.
- Cards (call EN4-4 for the placements): Great Skua (Hemorrhage, Map 3), Bloodscent Shark (Hemorrhage, Map 10), Cane Toad (Poison 1 + Greater
  Poison 1, Map 6), Inland Taipan (Poison 2 + Greater Poison 1, Map 18), Oyster Bank (Shore Up, 0 Attack, Map 2), Musk Ox Matriarch (Shore Up +
  Armor 1, Map 17).

| Look | Function | What you see | Event |
|---|---|---|---|
| 🩸² Hemorrhage | `en4HemorrhageVfx(ev)` (`arena_app.js`) | As the blow lands, the card pulses red twice, two 🩸 drops split off it, "🩸×2" floats and the Bleed pip shows the doubled stack | `statusFx` `hemorrhage` |
| 💀 Greater Poison | `en4GreaterPoisonVfx(ev)` | A violet 💀 pops on the card with a violet pulse; "☠→💀 N" (what it turned) or "💀 +N" floats; the green ☠ pip drops what turned and a violet 💀 pip shows the Greater Poison | `statusFx` `greaterPoison` |
| 💀 Its tick | `en4GreaterPoisonTickVfx(ev)` | Like Poison's: a shake, a violet pulse, the poison number; the 💀 pip stays (an old replay's `decay` still drops it) | `greaterPoisonTick` |
| 🛡️ Shore Up | `en4ShoreUpVfx(ev)` | "🛡️ Shore Up" on the unit hit; a small 🛡️ hops in an arc from it to each ally beside it and lands with a ring; their Shield shows | `shoreUp` |

## 2026-10-24 additions (package DF3): the selfish boons

A selfish boon is a field effect that helps the enemy only, on while at least half the enemy deck as dealt shares its theme (the rules:
`SELFISH_BOONS` in `bramblewood-engine.js`; the library and its worth: `docs/balance/df3-boons-2026-10-24.md`).

| Look | Where | When |
|---|---|---|
| A red-framed Environment card (red frame and corners, red "Theirs" ribbon, a dark red line with the count "On: 11 of 16 enemy cards share the theme"); dimmed while off | `fieldCondCardHTML` (`.env-card.is-selfish`, `.is-boon-on` / `.is-boon-off`) | every fight with a boon |
| The card straightens and shines (FX4's `envCardsFire`), the helped unit glows red (`.boon-touched`) and floats the boon's icon and name | `boonFireVfx`, the `boonFire` event (one a unit a round) | Blind Fury's doubled swing, Hive Chorus's doubled Swarm, Wild Rage's early Rage, a Quick swing from Rising Tide or Sky Ambush, Snow / Sand Veil's dodge, Second Burrow's return, Restless Dead's revive, a unit arriving with Siege Train / Venom Glands / Ember-born / Sky Ambush |
| A "⚔️ Challenge" pill and the boon's red pill in the fight panel | `skirmishFieldHTML` | a challenge skirmish |
| The log line "Blind Fury helps the enemy: Cave Olm." | `logText` case `boonFire` | as above |

## 2026-10-24 additions (package EQ2): durability, Dive, Bolster and the Health bar, Parasite, the Beak Strike

The rules as built (engine: the Package EQ2 block in `bramblewood-engine.js`, `EQ2_DEF`; board: the Package EQ2 block in `arena_app.js`).
- **Durability** (owner EQ-1): every equipment piece has durability (`equip.durability`, else by rarity: Common / Uncommon 3, Rare to Super
  Rare 4, Epic and up 5). A hit on the wearer takes 1 (a swing, shot, bolt, raid smack or floor burn; a status tick is no hit), an acid
  hit 2, each Corrode applied 2. At 0 the piece breaks: it leaves play (the graveyard) and its Attack, Health (never below 1) and granted
  skills come off. A loose or stolen piece keeps its wear; one worn out by the blow that fells its unit breaks instead of dropping.
- **Dive ⤵️ N** (`effects.dive`, N 1; owner N21-5, call EQ2-2): once a fight its swing dives on the weakest unit (least Health, nearest on a
  tie) of the row it faces, past any Taunt, for N more; a Guardian beside the target still steps in. A diving Flyer is exposed: no Flying
  dodge against it for the rest of that round. Only a Flyer, a Tide unit or a Sprinter dives (`diveEligible`).
- **Bolster 🫧 N** (`effects.bolster`, N 2; owner N21-7): N temporary Health as each round's fight begins (`c.tempHpR`), spent before Shell's
  temporary Health, a Shield and Health; what is left is gone when the next round's fight begins (set afresh, never stacked).
- **Parasite 🪱** (`effects.parasite`; call EQ2-4): may be played onto an enemy unit in reach (`parasiteTargets`); it rides its host
  (`host.parasite`), can't be hit, waits its Wait, then feeds as each round's fight begins (its Attack as a flat hit, healing as much); when
  the host dies it drops onto your side in that column if the slot is free, else into your graveyard.
- **Beak Strike** (the Goliath Core's `pattern: 'single'` attack; owner N22-12): 3 to your unit with the most Attack every 2 turns; a
  Guardian adjacent to it (left, right, in front, behind) takes it instead.

| Look | Where | When |
|---|---|---|
| The carried piece's icon on the card's left edge with a column of durability pips (lit = left; the last one red) | `eq2MarksHTML` (`.eq-under`, `.eq2-pip`) | a unit carrying a piece; a loose piece shows its pips too |
| The pip column pops on a hit; an acid or Corrode wear floats "🧪 −2🛡️" | `eq2Vfx` `equipWear` | each wear |
| The piece shatters off the card (its icon spins away with five shards), "💥 Broken!" floats, a lock-break sound; the stats drop | `eq2Shatter`, `eq2Vfx` `equipBreak` | a break |
| The Health bar along the foot of the art: printed Health green, bonus Health gold, temporary Health pale blue | `eq2HpBarHTML` (`.eq2-hpbar`) | a unit with bonus or temporary Health |
| "🫧 +2" floats as Bolster comes up; the pale blue end shrinks as it soaks | `eq2Vfx` `statusFx` `bolster`, `tempSoak` | each round |
| The diver rises and swoops (`.eq2-diving`), "⤵️ Dive +2" floats, a feather flutter | `eq2Vfx` `dive` | a dive |
| Held Parasite: the enemy units in reach get a pink dashed drop target | `eq2SyncHolding` (`body.eq2-para-holding`, `.eq2-para-drop.is-ok`) | holding a Parasite card |
| The host flashes pink as it is hooked; a 🪱 badge with the Parasite's Attack on its right edge; the badge throbs as it feeds, the damage number on the host | `eq2Vfx` `parasiteAttach`, `parasiteDrain` | a hook-on, each feed |
| A 🦑 flies from the boss's bramble to the struck unit; "🦺" on the Guardian and "🦺 Guarded" on the unit it covered; the damage number | `eq2Vfx` `raidStrike` | the Beak Strike |

## 2026-10-24 additions (package EN6): the hand, heat and frost, the weather and the seasons, Full Hand / Lean, Hibernate, – bramble

The rules as built (engine: the EN6 block, `EN6_STATES` and `en6StatesOn` read in `condStatsOf` beside EN5's, `en6HandAtk`,
`en6HibernateSync`, `en6RoundStart`; owner 03:17, all approved 12:02 #11). Prices: `canonical/skill-costs.json` (`tools/en6_skill_costs_2026_10_24.py`)
and `bramblewood-budget.js` `EN6_UPTIME`; uptimes measured by `tools/en6_state_uptime_2026_10_24.js` (`docs/balance/en6-state-uptime-2026-10-24.json`).

- **State skills – {…}** (EN5's pattern: the braces `effects.<k>Grant` while the state holds, the default when the card prints the plain name;
  they share EN5's `stateSkill` event, the lit gold pip and the float; turned on and off at every stat sync):
  - **Plenty 🃏** you hold 4+ cards (default +1/+1) · **Scarcity 🫗** you hold 1 or none (+1/+0) · **Foe's Plenty 🎴** the opponent holds 4+
    (+0/+2) · **Foe's Scarcity 🪹** the opponent holds 1 or none (+1/+0). The hand is read as it stands (combat starts after the plays).
  - **Heat 🌡️** the field is hot (+1/+0): Scorching (field `heatwave`), a hot map (`rules.hotMap`: the ash, forge, frostfire and pale-desert
    biomes, set by `fightRules`), the volcano's fires (`rules.eruption`, `volcano`, `wildfire`, `lavaSpout`, `ashRain`), Summer.
  - **Frost ❄️** the field is cold (+0/+2): Frigid (field `frozen`), Hail, Freezing, the map's frost (`rules.frostbite` / `frostWait` /
    `frostCount`), a cold map (`rules.coldMap`: tundra and frostfire), Winter. Both sit beside heat / cold resistance, which is unchanged.
  - **Rain ☔** Spring Rain (field `rain`: the map or a Rain card, a Rainmaker) or a Thunderstorm (+1/+1) · **Storm ⛈️** a Thunderstorm or a
    strong-wind round (`isWindy`: Windy, Gale, a Sandstorm's wind) (+2/+0) · **Fog 🌁** Thick Fog (field `fog`) or the Mist (`rules.misty`)
    ({Evasive}).
  - **Salt 🧂** a salt-water map (`rules.saltMap`: beach and reef) while the tide is out (`getTide() === 'ebb'`) (Armor 1). No tide, no salt;
    Perma-tide never ebbs.
  - **Drought 🔆** after 3 rounds in a row without rain (`en6DryRun`, counted at each round's start) on a dry fight with weather
    (`rules.weatherMap`: savanna and pale desert; or wind, a Thunderstorm, Mist, Hail, Seasons, or rain earlier in the fight); never on a wet
    map, Perma-tide, dark or the depths (+1/+0).
  - **Season (X) – {…}** `effects.season` names the season (spring / summer / autumn / winter; Winter when unset), `seasonGrant` its braces
    (+1/+1): on in that season of the **Seasons** field option (`rules.seasons`: true = 3 rounds a season, a number = that many;
    `rules.seasonStart`, Spring by default). Summer counts as hot and Winter as cold. Event `season {season, round}` as it turns. On no map yet.
- **Full Hand N ✋ / Lean N 🫳** (and **Foe's Full Hand / Foe's Lean**): +N Attack per card in the hand / per empty slot below the hand limit
  (MAX_HAND 5), yours or the opponent's, on the same situational bonus as day and night.
- **Hibernate N 🛌** (plain 2): while `en6HibernateCond()` (a cold field: Frigid, Hail, Freezing, the map's frost, Winter; or night / twilight
  on a cold map) the unit hibernates (`c.hibernating`): its Asleep is held on (no swing, shot or trigger; its Wait does not tick), a hit does
  not wake it, its Taunt and Guardian are off; at each round's start it heals N (a `heal` event, cause `hibernate`). It wakes as the
  condition ends (`statusFx hibernate {on}`). Priced 0.95 a point, and its Attack counts x (1 - 0.47) in the budget.
- **– bramble** (owner 03:17 #2): `effects.arrowBramble` / `fireArrowBramble` / `fireBoltBramble` aim that skill's shot at the enemy bramble
  every round (card text "Arrow 2 – bramble"); a trigger's `t.bramble` does it for the Arrow and Missile actions and for Deal damage at one
  opponent (the trigger editor's "– bramble" box). The arrows are `arrow` events at the bramble (no target unit); Missile and Deal damage
  add a `brambleShot` event (its 🏹 look and log line). Through `fireDamageAction`'s bramble path: Rampart and Bramble Armor
  still cut it. Priced x0.9 of the shot or action (the modifier `bramble`).

| Look | Where |
|---|---|
| A state skill on: EN5's ring, its icon float and the lit gold pip (🃏 🫗 🎴 🪹 🌡️ ❄️ ☔ ⛈️ 🌁 🧂 🔆 🍂) | `EN6_STATE_KEYS` joins `EN5_STATE_KEYS` (`en5StateVfx`, `en5StatusBadges`) |
| Hibernate: a pale blue 🛌 pip beside the 💤, "🛌 Hibernating" / "Awake" floats, a cold tint; the heal's motes are the plain heal's | `en6StatusBadges`, `en6Vfx` (`.abadge.en6-hib`, `.en6-hib-pulse`) |
| A – bramble action: a 🏹 flies from the unit into the enemy bramble | `en6Vfx` (`.sfx.en6-bramble-arrow`) |
| The season turning: a float over the board and a gold log line | `en6Vfx`, `en6LogText` |

## 2026-10-24 additions (package EN7): Dive in two turns, Poison / Bleed on extra hits and – poison / – bleed, Parasite x Bloom

The rules as built (engine: the EN7 blocks in `bramblewood-engine.js`, beside `eq2DivePick` and `en4Hemorrhage`; board: the Package EN7 block
in `arena_app.js`, the Poison look in `bramblewood-fx-d.js`). **Replaces EQ2's one-swing Dive** (above).
- **Dive ⤵️ N** (`effects.dive`, N 1; owner 13:12 #3, calls EN7-1, EN7-4): once a fight (`effects.diveUses` N for more), at its swing, with an
  enemy unit in the row it faces, it rises instead of swinging: a Flyer (and a Sprinter) goes aloft, a Tide unit without wings goes under
  (`c.diveAloft`, `c.diveMode`). Until its next swing nothing can find or hit it (`isInvisible`, `dodgeCheck`, `combatHitLands`; a Spotter
  neither) and it can't step in as a Guardian (`isLiveGuardian`); area damage and its own status ticks still reach it. Its next swing strikes
  the weakest unit of that row (least Health, nearest on a tie; `eq2DivePick`), past any Taunt, for Attack + N; a Guardian beside the target
  still steps in. That round it is Exposed (`c.diveExposed`): no Flying dodge, no Tide evade (`tideEvades`). A diver that could not strike
  comes down at the round's end (`diveLand`). Only a Flyer, a Tide unit or a Sprinter dives (`diveEligible`). On Puffin Diver and Harbor Seal.
- **Poison / Bleed on the unit's own hits** (owner 13:12 #5, call EN7-3; `en7HitStatuses`): Poison N / Bleed N (Rabid, Greater Poison,
  Hemorrhage, Venom Master, Thornbite) ride on every landed hit of its own attack damage: the swing, Frenzy / Twin Strike swings, Fork /
  Trident / Pitchfork prongs and Octolash lashes (as before), and now Pounce and the Ambush strike (Cleave's side damage is a spread, an area: none). A shot or action (Arrow, Fire
  Arrow, a Bolt, Missile, Deal damage, Volley, Snipe ...) carries none unless the card says **– poison** / **– bleed** on it:
  `effects.arrowPoison` / `arrowBleed` / `fireArrowPoison` / `fireArrowBleed` / `fireBoltPoison` / `fireBoltBleed`, or `t.withPoison` /
  `t.withBleed` on an Arrow, Missile or Deal damage (one enemy) action. It gives the unit's own N, at least 1. Card text "Arrow 2 – poison".
- **Parasite x Bloom** (owner 13:12 #2, call EN7-2; `en7ParasiteBloom`): a Parasite's bloom copy (+1/+1, its printed Wait) hooks onto an enemy
  unit beside its host (left, right, in front, behind; no parasite, not a Structure or a cage; one at random); played as a plain unit, onto
  an enemy facing it or one column beside that. None: it waits and tries again next round. Events `bloom {parasite}`, `parasiteAttach {bloom}`.
- Prices (4-round rule, `tools/en7_skill_costs_2026_10_24.py`): Dive 1.25 x N^0.5 (was 0.75 N); – poison / – bleed on a shot 0.9 x the
  status's price at the unit's N (modifier `tip`); on an action + 0.9 x the Poison / Bleed action's value; Pounce / Ambush on a Poison / Bleed
  card + 0.33 / 0.3 x that status's price (`bramblewood-budget.js` `EN7_EXTRA_HIT`).

| Look | Where | When |
|---|---|---|
| Aloft: the card lifts off its slot and bobs, its shadow left on the board below, a ☁️ tag; "☁️ Aloft" floats, a feather flutter | `en7Vfx` `diveRise`, `.en7-aloft`, `en7DiveMarksHTML` (`.en7-shadow`, `.en7-dive-tag`) | a Flyer's rise, and while aloft |
| Under: the card sinks and fades under a band of moving water, a 🌊 tag; "🌊 Under" floats, a splash ring | `en7Vfx` `diveRise`, `.en7-under` (`.en7-water`) | a Tide unit's dive, and while under |
| A swing or shot at it: "☁️ Out of reach" | `en7Vfx` `evaded` (reason `aloft` / `under`) | while aloft / under |
| The strike: it plunges back (from the water with a splash) and lunges, "⤵️ Dive +N", then "🎯 Exposed" | `en7Strike` (from `eq2Vfx` `dive`) | the strike |
| A diver that couldn't strike comes down: "🪶 Lands" | `en7Vfx` `diveLand` | a missed strike round |
| The Guardian that steps in tilts 10° toward the attacker while it takes the hit, then settles as it slides home | `en2GuardStepIn` (`EN7_GUARD_TILT`, the rotate property) | a Guardian intercept |
| Poison runs out: the pool sinks below the card's foot as it fades (its last bubbles still rise) | `bramblewood-fx-d.js` `psnSink` (`M.poisonSink`) | Poison reaching 0 |
| Applied Poison / Bleed / Deadly Poison float "🤢N" / "🩸N" / "💀N" (was "🤢 💀 +N", "+N🩸", "💀 +N") | `ui.en7-float-poison`, `ui.en7-float-bleed`, `ui.en4-float-gp` | each application that floats |
| A Parasite's bloom: a 🪱 flies from the parent's host to the new host, "🌸 +1/+1" there | `en7Vfx` `parasiteAttach {bloom}` | the bloom |

## 2026-10-24 additions (package EN8): the CPU's pitch and guard, Guardian vs Thorns, Armor vs magic, brambles mend allies, Rampart's columns, the resource skills and Pearls

The rules as built (engine: the EN8 block after `trigsOf`, `aiUsefulNow` / `aiLethalBlock` beside `aiTakeTurn`, `computeHitDamage`,
`damageCardFlat`, `redirectToGuardian`, `rampartShare`, `roundStart`; owner 21:20 #4 #7, 21:41 #5, 22:28 #1-#3 #10, P24-7 / 15 / 16 / 17, LUM-1):
- **The CPU's pitch** (every level, the game and the sims alike: `aiTakeTurn`): the pitch now comes before the play, once a turn. Nothing
  useful to play (`aiUsefulNow`: payable, and not a spell with nothing to do, an evolute with no base, a field card or a Dark Summon) -> it
  pitches its least valuable card, keeping the one nearest to affordable. Holding a card it can't afford (short only of Lumber / Stone / Metal,
  Pearls counted: `aiResourceGap`) with 3+ cards in hand -> it pitches a spare card (not that card, not the best card it can play) and still
  plays. A turn with no card down and no pitch yet ends in a pitch (a held useless spell no longer passes the turn).
- **The lethal guard** (P24-7; `rules.aiGuardLethal`, set by `fightRules` on Conquest fights from Map 1): when your Ready units' swings into
  open columns (`aiIncomingOnBramble`) would take its bramble's Health and Shield, and it can't win this round itself, the CPU plays the unit
  that stops the most of it into the attacker's column (a legal slot; ties: the sturdier unit). It blocks what it can even when it is not enough.
- **Guardian vs Thorns** (P24-15): a Guardian never steps in for a unit with Thorns (printed or Durian's): the Thorns unit takes the swing
  and its Thorns answer. Thorns damage is never redirected.
- **Armor vs magic** (P24-16): Armor (and all it sums: Shell, the tide's, Prayer Ward, Shieldwall) stops only physical hits; magic and every
  element (fire / heat, frost / cold, shock, poison, acid, water, decay ...) go past it. **Magic Armor N** 🔮 (`effects.magicArmor`; price
  0.4 a point) is the other half: N off each magic or elemental swing, shot or skill, never a physical one and never a status tick. Supreme
  crushes it. The hit's `mods` carry `magicArmor`.
- **Brambles mend allies** (P24-17): a bramble's healing passive (`castleRegen N`) heals one random wounded ally unit N at each round start
  (never a Structure, never the bramble); event `heal {cause: 'brambleMend', castle: true}`. `applyHeal` and the Mend spell never heal a
  Structure: Repair N and Rebuild put Health back on Structures and brambles.
- **Rampart's columns** (21:41 #5): a Rampart unit covers only a hit whose attacker stands in its column or the one on either side
  (|slot difference| <= 1); a hit with no attacker in a column isn't covered. Price 0.5 -> 0.25.
- **The resource skills** (LUM-1, default 1 each; prices by the 4-round rule, `tools/en8_skill_costs_2026_10_24.py`):

| Skill | Key | Rule | Price |
|---|---|---|---|
| ⛏️ Stonecutter N | `stonecutter` | every 2nd Ready turn: +N Stone (On Turn Start x Gain with `t.every 2`) | 1.8 / N |
| 🪙 Prospector N | `prospector` | On Kill: +N Metal | 1.2 / N |
| 🪓 Felling N | `felling` | On Kill: +N Lumber | 0.8 / N |
| ⚪ Pearl N | `pearl` | On Ready, once (a Wait 0 card: On Emerge): +N Pearl (ENG19; Pearl Bed's rule before) | 0.9 / N |
| 🦪 Pearl Bed N | `pearlBed` | every turn while Ready (On Turn Start): +N Pearl (ENG19; On Ready once before) | 0.9 / N (re-price: ENG19-3) |
| 🌳 Coppice N | `coppice` | a round it took no damage: +N Lumber at the next round's start (from its 2nd round) | 1.1 / N |
| 🪵 Driftwood N | `driftwood` | at an Ebb round's start on a beach map (`rules.beachMap`): +N Lumber | 0.75 / N |
| 🦝 Scavenge N | `scavenge` | another of your units dies: +N Lumber (always on) | 1.5 / N |
| 🏚️ Salvage N | `salvage` | another of your Structures dies: +2N Lumber (always on) | 0.75 / N |
| 🍃 Windfall (field) | `rules.windfall` | after a Storm round (a Thunderstorm or a strong-wind round), both sides +1 Lumber; on the windy maps up to Map 20 | - |

  (Scavenge and Salvage were SK2's point counters, on no card; their names now carry LUM-1's plain rules.)
- **Pearls** ⚪ (`pl.pearls`): Shellfish grow them (Pearl, Pearl Bed). When a card's Lumber or Stone can't be met, Pearls make up the rest
  (`canPlay` counts them, `pearlSettle` pays them after the Lumber / Stone). The CPU counts them too. Event `pearl {amount}`.
- **Render N → Daunt counters** (owner 00:02 #2, 2026-10-25; `fireRender`, `en8DauntUse`): Render N now puts N Daunt counters on the enemy
  facing it (`card.dauntN`; was: it lost N Attack for good). Each counter is -1 Attack (`dauntOf`, with Daunt N's on-hit marks) and -1 on
  each of its skill hits (`damageCardFlat`). One falls off at each round's end, one each time it swings (its action) and one each time it
  uses a skill (a trigger that ran an action; its On Action / On Strike hooks are the swing's). Cleanse takes them, one a point. Price 0.8 a point (was half-scale 2). Event `render {daunt: true, amount, total}`, `statusFx dauntFade {left, why}`; the 😨N
  badge, "😨 N" float and log line.
- **"?" skills** (21:20 #7): a card's `mysterySkills` read "❓ ?" on its face and in its detail (the Cocoon's Chrysalis until the Evomax maps).

| Look | Where | When |
|---|---|---|
| ⚪ N pill beside the Lumber / Stone pills; "+N ⚪" floats to it | `sideResourcePillsHTML` (`hudPearlPill`), `floatResourceGain` | Pearls held / a `pearl` event |
| "+N 🪵" from the unit to the Lumber pill (the usual Lumber float), a log line per cause | `en8LogText` (`ui.en8-log-*`) | Scavenge, Salvage, Coppice, Driftwood, Windfall |
| The heal's motes and number on the ally the bramble mends | the plain `heal` look | `heal {cause: 'brambleMend'}` |
| A gold streak to the Rampart unit (EN3's look) | `en3RampartVfx` | only a hit from its reach now |

## 2026-10-26 additions (package ENG9): Undead and Revive, Poison Barbs, status-only shots, Armor vs magic, Ready blockers, Bound and Tangled, Fork's lines, one-shot skills

The rules as built (engine: `isMagicDmg` in `computeHitDamage` / `damageCardFlat`, `reviveFromGrave`, the Undead branch of `removeDeadCardsPass`, `en7StatusOnly`, `blockerReady`, `tangleUnit`, `bloomFail`, `spendOnReady`, `chargeTick`, the Fork block of `resolveCombatInner`; budget: `chainedMult`; owner 10-25 17:53 / 22:36, OWN-Q1):
- **Undead** (`effects.undead`, the old self-Revive): a true death, then back once at 1 Health as a token (`card.undeadToken`); its next death leaves no card in the graveyard or the Removal Zone. Event `revive {undead, token}`.
- **Revive N** (`effects.revive` N = On Emerge: Revive N; the trigger action `revive {count}`): N random creature cards from the owner's graveyard come back beside the source as real cards. Events `spawn {kind:'revive'}`, `reviveGrave`.
- **Poison Barbs N** (`effects.poisonBarbs`): every swing it takes gives the attacker N Poison (no damage); never redirected, and a Guardian doesn't step in for it. Event `statusFx poison {via:'barbs'}`.
- **Status-only shots:** a "– poison / – bleed" Arrow, Fire Arrow, Ember Spit, Missile or Deal damage (one unit) deals 0 damage at a unit and gives its N as counters (both when it says both); at a bramble it deals its N.
- **Armor** stops every hit but magic (magic, dark, holy) and true damage, on swings as before; **Magic Armor** stops magic only, on swings and shots. The five elemental spits are named Ember / Acid / Poison / Frost / Spark Spit (keys `fireBolt` ... unchanged).
- **Guardian** (and **Rampart**) step in only while Ready and not Bound (`blockerReady`); a Guardian now takes a counter-attack too (the hit carries `guardianRedirect` / `guardedUid`).
- **Daunt counters** (Render) fall off only on a damage action: a swing, a shot round (`fireShotsOf`), a trigger that dealt damage (`_dauntDmg`). No round-end fade.
- **Bloom:** tests only while Ready; with no free slot (a Parasite: no host) it fails: +1/+1 on the unit, no Lumber. Event `bloom {failed:true, atk:1, hp:1}`; the board plays `SkillFX.bloomFail` (two ghost copies pull apart, blush red, fall back; the card swells).
- **Cleave** side hits that get through carry the unit's Poison / Bleed (`en7HitStatuses`, via `cleave`).
- **Dive** is open to Quick units; a unit aloft or under has no Quick (`swingSpeedOf`). A Bound unit can't dive.
- **Bound** (Strangle): swings and counters at half (`computeHitDamage`, mod `bound`), shots and damage actions at half (`fireDamageAction`), no Guardian / Rampart / Dive / Charge countdown, no Flying dodge. It no longer skips the swing.
- **Tangled** (Tangleweed N, `c.tangled` rounds): the Confused coin for every swing, shot, action and trigger (`confusedFumbles`; event `confusedWhiff {tangled}`); event `statusFx tangled`.
- **Fork:** two adjacent lines of L / C / R (C + a side; never L + R; interlocked ranks: the two it stands between); the bramble only when L, C and R are empty. **Trident / Pitchfork:** the bramble only when none of their lines holds a unit; with the middle empty a side line is the swing proper.
- **Sleep and the swing order:** a unit found Ready earlier in the round that is asleep, stunned, frozen, chained or petrified when its turn comes loses the swing (`pickNextAttacker`).
- **Chained** (ENG-RC1, 2026-11-12): Chained N is N chains, 1 Armor each (`chainArmorOf`); each point of a blow, counted before Armor, breaks one (`card.chains`, `card.chainDmg`); free at N. Priced as N x (1 + 0.25 a held round), skill price 0. No ⛓ glyph; one small grey Armor pip a chain (`.shell-up.chain-pips`, `rc1ChainPipsHTML`), removed on `chainBreak`.
- **Ritual** (ENG-RC1, 2026-11-12): a unit in its Ritual (`inRitual`) is never hit or aimed at; its slot reads as empty to the enemy. Board: the tile fades (`.is-ritual`); no hit, miss or reticle shows on it; the Aimed Bolt picker leaves it out.
- **One-shot On Ready:** a front-row unit Ready at an upkeep without its Wait running out there (Wait 0, Hasten) gets its On Ready then, once (`c.readyDone`). Rocket, Fireball, Meteor, Chilli, Converge, Stockpile, On Ready damage / Missile / Render, an On Ready Pearl Bed and On Ready triggers leave the unit's card once fired (`spendOnReady`, event `skillSpent {keys}`). **Charge** goes off once and leaves the card.
- **Stockpile N** (`effects.stockpile`): On Ready, +N Lumber, once. **Seasons:** 6 rounds each, from round 1.

| Effect | Function | Look | Event |
|---|---|---|---|
| 🥀 Bloom fails | `SkillFX.bloomFail(el, {onDone})` (`bramblewood-skillfx.js`) | Two ghost copies slide apart, turn reddish, stall and fall back; the card swells; "🥀 +1/+1" | `bloom {failed}` |
| 🌿 Tangled | the Bound vine (`SkillFX.vineBind`) | "🌿 Tangled" float | `statusFx tangled` |
| 🪦 Revive | the spawn's own entrance | log line | `reviveGrave` |


## 2026-10-26 additions (package CONTENT3): Wakeful, Detonate N, Pulverise, Tamper-proof and Equip Time, the Platform, the golem's stun, the blinding Sandstorm, Socket N and gem fusion

The rules as built (engine: `rollStatusOnHit` and the Spore Cloud pick, `detonateBonus`, `pulveriseHit` and `computeHitDamage`, `eqTamperProof` in the Disarm action, the `stun` action's `everyone`, `sandBlinds` / `en6Storm`; app: the MATERIA_SOCKET_H1 block, `equipTimeBadgeHTML`). The engine decides; this describes.
- **Wakeful** (`effects.wakeful`): it never falls Asleep: a Sleep hit fizzles on it (event `statusFx wakeful`), the Spore Cloud never picks it.
- **Detonate N** (`effects.detonate`, true = 1): its hit (or shot) makes the target's Poison tick N times at once, before the hit: each tick deals the stack and takes one counter off, stopping when the Poison runs out. Status damage (no Armor). One event, `statusFx detonate {amount, ticks:[...], left}`; the board floats each tick in turn ("🎆 N", 240 ms apart) and drops the counter badge to `left`.
- **Pulverise** (`effects.pulverise`): its swings ignore Armor and deal double damage to a Structure (mod `pulverise`); a landed swing breaks the target's Armor and Magic Armor for the fight (`armorLoss`, `magicArmorLoss`) and the equipment it carries (to the graveyard, event `equipBreak {why:'pulverise'}`). Event `statusFx pulverise {broke}`.
- **Equip Time N** (`equip.turns`, default 1, EQ's existing field): the rounds a unit takes to equip the piece. An equipment card's tile wears a top-right badge: ⚔️ N, the sword slowly circling (still under reduced motion), 🔒 when Tamper-proof. The card editor sets both.
- **Tamper-proof** (`equip.tamperProof`): Disarm can't take the piece, on a unit (event `sk2 disarmBlocked`) or lying loose (skipped).
- **Platform** (type): a card that carries `Platform` and `Structure`; every Structure rule applies (no swing at 0 Attack, Pulverise and Siege, poison-proof, no equipment). The Mother Carrier.
- **The golem's stun** (trigger action `stun {everyone:true}`): every live unit on both sides is stunned, but the source and the enemy's last-played unit (`pl.lastPlayedUid`, set by `placeCard`).
- **Blinding Sandstorm** (`rules.sandstorm: 'blind'`): every unit swings Blind (1 in 2, `sightMiss`) unless it is Dry, has Keen Sense, Sonar or True Strike; the plain Sandstorm's 1 in 4 at a unit is off. Any Sandstorm is now a Storm for Storm cards (`en6Storm`).
- **Socket N** (`effects.socket`): N more gem sockets on each copy (a Unique-or-rarer card's one, plus N; a lower card with Socket N gets N). The copy's gems are one joined key ("ember+tide2"); the tile shows one diamond per socket; taking out takes the last gem set.
- **Gem fusion** (Forge, 💎 Socket tab): two gems of one kind -> one Greater gem of that kind (twice the bonus, the same effect) for `GEM_FUSE_COST` (30 Dust, a placeholder).

| Effect | Function | Look | Event |
|---|---|---|---|
| 🎆 Detonate N | `giVfx` (arena_app.js) | each tick's number floats in turn; the Poison badge drops to what is left | `statusFx detonate {ticks}` |
| 🔨 Pulverise | log line; `equipBreak` shows the piece leaving | — | `statusFx pulverise`, `equipBreak` |
| 👁️ Wakeful | log line | — | `statusFx wakeful` |
| ⚔️ Equip Time | `equipTimeBadgeHTML` | top-right badge, circling sword | — |
| 🌪️ Blinding Sandstorm | the field row (`fieldRowsFor`) | 🌪️ "Everyone Blind" | `evaded` (blind) |

## 2026-10-26 additions (package ENG10): shots meet Armor, Charge recharges, On Ready at Wait 0, Grasping Briars, Hardy / Sunder / Dismantle, Gorge, the threshold skills

The rules as built (engine: `damageCardFlat`'s `fo.armor` and `fireDamageAction`'s `armored`, `chargeTick`, `fireReadyFor` / `readyOnArrival`, the Grasping Briars pick in the GI field block, `eqLivesMaxOf` / `eqBreakLife` / `eqSunderHit` / `eqDismantle`, `eq2ParasiteTick(..., gorge)`, `THR_DEFAULT_N` with `EN6_STATES` and `pl.diedThisFight`; budget: `thrS`, `equipLifeMult`; app: the ENG10 block after CONTENT3's registry rows).
- **The spits** read by their element alone: Cinder, Acid, Poison, Ice, Spark (keys `fireBolt`, `acidBolt`, `poisonBolt`, `iceBolt`, `shockBolt`). "Ember" is a Materia gem and "Frost" a state skill, so those two took the nearest clean word.
- **Armor and shots:** an arrow (Arrow, Fire / Ice Arrow, Twin Shot, Volley, Snipe, an Archer's, the Arrow action) or a spit (the five, Spitfire) now loses the target's Armor (with Shell, the tide's, Prayer Ward, Shieldwall; Pierce cuts it), as a swing does. Magic and true damage pass; Missiles, Fireballs and the other damage skills still pass too. Mod `armor` on the `hit`.
- **Armor's price:** 1.68 x N^1.43 (Armor 5 = 10x Armor 1). `tools/eng10_armor_hits_2026_10_26.js` measured the hits Armor meets (`docs/balance/eng10-armor-hits-2026-10-26.json`).
- **Charge N – {…}** recharges again: at 0 the effect goes off and the clock winds back to N (ENG9's one-shot is undone).
- **On Ready at Wait 0:** a unit that lands Ready (played, a leader summoned, a debug spawn; not frozen, front row) gets its On Ready at once (`readyOnArrival`); a unit with Wait still gets it at the upkeep its Wait runs out. Once a unit (`readyDone`).
- **Grasping Briars** (`rules.graspingBriars`): from round 2, one random unit a side (not a Flyer or a Structure) is Tangled for the round. Event `fieldTick graspingBriars`, then `statusFx tangled {field}`. On 12-4 Thornvine Arch and 12-7 the Briar Queen.
- **Hardy N** (`equip.hardy`, default 1): a break takes one life; the durability reaching 0 takes a life and refills it; at 0 lives the piece is destroyed. A dropped, picked-up or stolen piece keeps its lives. **Sunder** (On Hit, swings and shots): 50% to take a life. **Dismantle** (On Emerge): one 50% roll at the facing enemy's piece, else the nearest loose enemy piece. **Pulverise** takes one life for sure. Events `equipCrack {lives, livesMax, why}` (a life lost), `equipBreak` (the last), `statusFx sunder`, `statusFx dismantle {ok}`. Dragonscale Mail has Hardy 2.
- **Gorge** (the `fester` key; was "Fester: extra damage equal to its own Poison"): a hooked Parasite done waiting feeds a second time as the round ends, at ceil(Attack / 2), healing as much. Event `parasiteDrain {gorge:true}`. The Gangrenous Leech is a Parasite with Gorge.
- **Threshold skills**, Name N – {…}, plain {+2/+2}: **Requiem** (N units died this fight, both sides; default 5), **Dirge** (yours died; 3), **Carnage** (enemies died; 3), **Full Ranks** (your units, itself included; 6; key `muster`, called Muster until 2026-12-30), **Beset** (the enemy's units; 6), **Throng** (units on the field; 10). On and off at every stat sync (a play, a death sweep, a round's start); the state chip and its float are EN5's (`statusFx stateSkill`).

| Effect | Function | Look | Event |
|---|---|---|---|
| 💍 Hardy N | `e10HardyBadgeHTML`, the rings in `eq2MarksHTML` | a gold 💍N badge on the equipment card; one gold ring per life above the durability pips | — |
| 💔 a life lost | `eq2Vfx` (`equipCrack`) | the piece shakes, "💔 −1 life" floats, a lock-break sound | `equipCrack` |
| 🪓💥 Sunder / 🔧💥 Dismantle | `giVfx` | 🪓 on the target / 🧰✓ or 🧰✗ on the dismantler | `statusFx sunder` / `dismantle` |
| 🌹 Grasping Briars | the field row (`FIELD2.graspingBriars`), `giVfx` | the 🌹 row lights, the Tangled float on the caught unit | `fieldTick graspingBriars`, `statusFx tangled` |
| ⚰️🎻🥩🏴🆘🐜🐜 threshold on | EN5's state chip | the chip lights while it holds | `statusFx stateSkill` |

## 2026-10-27 additions (package ENG11): Coffee N, the dark places as night, Scorching by day

The rules as built (engine: `coffeeN` / `coffeeRound` / `coffeeStill`, the Coffee block after Frenzy / Twin Strike in the swing loop, the shot doubling in `fireShotsOf`, the crash in `endOfRoundUpkeep`; `zeitPhase`, `nocturnalE` in `sightMiss` / `aiSightMissAt`; `scorchingOn` in the field block; app: the ENG11 block after the ENG10 patches, `SKILL_TEXT.coffee`, `DARK_CODEX_TEXT`, the Scorching rows):
- **Coffee N** (owner K2: "Double Actions every N turns. Stunned after."; replaces the 2026-10-13 Coffee, Wait −N on play and a nap N rounds later): every Nth round in which the unit acts (rounds it waits or is Stunned, Frozen or asleep don't count; decided at its first action of the round), it acts twice: its shots go twice and it swings once more straight after its swing (after any Twin Strike / Frenzy swing; one extra a round). At that round's end it is Stunned for the next round. Quiet Contemplation stills the second action, and then there is no crash. A cycle of N + 1 rounds holds N + 1 actions, as many as without it: Coffee moves an action a round earlier. Price 1.5 / N (scale n, pow −1; 4-round rule). Not a one-off any more. Events: `statusFx coffee {twice:true}` (float "☕ ×2", log "is wired on coffee"), the second swing's `frenzy {twin, coffee}`, `statusFx coffeeCrash` (😴).
- **The dark places are night for the time-givers** (owner K6: "Why is the vampire bat blind in the cave map(s)?"): the caves have no day or night (`MAP_DAYNIGHT` off), so a Nocturnal unit there never had its night, and their Darkness made it miss 1 in 4 like any unit without Darksight. Now a fight with its own darkness (`rules.dark`: Darkness, Pitch Black, Absolute; a Cast Darkness unit doesn't count) is night for Nocturnal, Diurnal and Crepuscular (`zeitPhase`): Nocturnal units get their night bonus and see in the dark (no dark miss, as Darksight); Diurnal units get no day bonus and stay dark-blind. The pill, the dawn draw, the moon, Night-blind and Sun-shy still read the real phase. Dark maps (`DARK_MAPS`): Map 8 Caves & Alcoves (m4), 2-B Smugglers' Grotto (mg) and 7-A the Mycelium Deep (mz) in Darkness, 10-A the Sunken Depths (mj) in Pitch Black; also any fight, Arena ruleset or editor field that sets its own darkness. The other places with no day or night (the Mist of Map 0, the Glimmer Depths, the Ice Hollow, the Volcano Lair, Crushing Depths) are lit and stay without a phase.
- **Scorching by day** (owner K10: "Scorching - only in the day. In places without night/day - scorching is perma-on."): the `heatwave` field burns at the start of a Day round (Twilight counts as day) and rests at night; where the fight has no day or night it burns every round. Its texts say so in 12 languages (`ui.e11-scorching1..3`). The heat state (Heat {…}, Bloom's Heat) still reads the field as hot at night.

## 2026-10-29 additions (package ENG13): Slow, Canopy Cover narrowed, the optional Ambush

The rules as built (engine: `slowRank` in `pickNextAttacker`; `en5FromAbove` in `combatHitLands`; app: `ambushLocksNode`, `AMBUSH_DECKS`, `AMBUSH_HARD`).
- **Slow 🐌** (`effects.slow`; owner 10-29 21:36: "New ability: Slow - loses tie when same speed."): the combat order goes by Speed, highest first;
  inside one Speed a Slow unit's swing, shot or action goes after every non-Slow one, whatever its column or side. Two Slow units order as usual
  (column, then the side that wins ties this round). Speed itself is unchanged: a Slow unit with Speed 1 still goes before a Speed 0 one. A drawback
  priced -0.8 (`canonical/skill-costs.json`, measured with `bench.js skill slow`). On no live card yet.
- **Canopy Cover** now covers only ranged attacks (shots, skills) and Flying or throwing attackers' swings, still 1 in 2 on the fight's seeded roll (above).
- **The Map 3 Ambush is optional** (owner: "Ambushes - no need to be completed to progress - but typically very hard."): it locks no fight and the
  next map does not wait on it; it fields each faction's strongest Common / Uncommon cards on a Smart CPU at a raised Enemy level.

| Effect | Function | Look | Event |
|---|---|---|---|
| 🐌 Slow | `SKILL_ICON.slow`, the passive row | the keyword icon and its line on the card | — (the order only) |

## 2026-10-30 additions (package ENG14): Bola N and Pinned, Anadromous, Mirage for each player, 8-8 Pitch Black, elite opening hand, the CPU's save plan

The rules as built (engine: the Bola shot in `fireShotsOf`, `applyShotStatus('pin')`, `bolaPinnable` / `bolaPinSpend`, the Pin check in
`discoverEligibleAttackers`, `pickNextAttacker` and `rowSwingReady`, `stuckFast`; `anadromousOf` in `condStatsOf`; `mirageOwnerKey` and the Mirage
tick; `draw`'s `openingExtra`; `AI_PLAN_*`, `aiSavePlan`, `aiLosingBadly`, `aiFreeCard`; app: `applySkirmishSetup`, 8-8's `rules.dark`).
- **Bola N 🪀** (`effects.bola`; owner X26: "Bola! Works like arrow, but pins targets down somehow... maybe they can't move and attack? but can
  use skills?"): Arrow N's shot (Speed 1, the enemy facing it, else the nearest, else the bramble; Fletcher N adds). A unit it hits is
  **Pinned 📌** (`c.pinDown`) for its next turn: that swing is lost (a Pin laid before it swung this round costs this round's swing) and it
  can't move or be moved; its skills, shots and triggers still work. An unspent Pin runs out at the end of the next round. A unit that broke
  free (spent or ran out) last round or this one can't be Pinned again, so one Bola costs a unit at most every other swing; no Pin on a
  Structure or a cage. Priced by logic: Arrow N + 2 (`canonical/skill-costs.json`). On no card yet (decision ENG14-3).
- **Anadromous 🐟** (`effects.anadromous`; owner X20 / ANAD-1: "Get tide benefits +2 Health in non-sea, +1 attack in sea."): +1 Attack on a
  salt-water fight (`rules.saltMap`: the beach and reef biomes, today maps `mb`, `mk`, `m7` and `mj`,
  or a fight that sets it), +2 Health anywhere else. The map never changes mid-fight, so one half is always on; its pip shows 🌊 or 🏞️.
  Priced 2 (either half is 2 stat points under 2A + H). On no card yet (decision ENG14-4).
- **Mirage, each player** (owner X10): every round from round 2, each player gets one Illusion beside one of their own units (was one unit
  of either side). A side's units are grouped by who played them: a co-op seat (`coopSeat`), a raid ally (`allyOf`), else the side's own
  player; a middle / back-row unit's Illusion goes into its own row and is that player's.
- **8-8 (The Stalactite Warden, Map 8's final elite) is Pitch Black**: 1 in 2 misses for units without Darksight, Nocturnal or a light.
- **Elite-kind fights deal the CPU a 4-card opening hand** (elite, champion, mini-boss; not dungeons or bosses; owner X25).
- **The CPU saves for a big card** (owner X24): with a card worth 1.5x its best paying play, short only of Lumber / Stone / Metal and within 3
  pitches, it plays only free cards and pitches for it, at most 2 turns held back for one card, never while losing badly (bramble under 40%,
  your open swings at least half its bramble, or 2+ more units and 4+ more Attack). It gathers for the most valuable card in reach, and pitches
  its best free play when that makes the big card payable at once.

| Effect | Function | Look | Event |
|---|---|---|---|
| 🪀 Bola | `SKILL_ICON.bola`, the evergreen row | the shot (an `arrow` event with `bola`) | `arrow` (bola) |
| 📌 Pinned | `en4StatusBadges` neighbour badge, `LIVE_STATUS_ROWS`, `s17SkillVfx` | 📌 badge, "📌 Pinned" float, its status line | `statusFx pinDown`, `skipTurn pinned`, `statusEnd pinDown` |
| 🐟 Anadromous | EN5's state chip (`anadromousSea` 🌊 / `anadromousRiver` 🏞️) | the chip lit for the fight | `statusFx stateSkill` |
| 🪞 Mirage | the field row | one Illusion per player | `fieldTick mirage` (row), `spawn` |


## 2026-10-31 additions (package ENG15): True Sight, Bloom keeps trying, Cower N, Poison past the Shield, Bola / Lasso holds, Anadromous rework, Pounce in reach
- **True Sight** (`keenEye`, was Keen Eye; owner FF4, call AA4): its swings, shots and skills find and hit Invisible units (`isInvisible(c, viewer)`, `trueSightOf`); it lifts the fog (`FOG_REVEAL_KEYS`). No more +2 against a Changeling. A diver aloft or under is still out of reach.
- **Bloom** (owner FF5, options a + b): the original tests at every round start while Ready and tries again whenever its conditions hold; it is never spent and gets nothing on a failed split (no room, a Parasite with no host: it waits; `bloomFail` is no longer called). A copy is a token (`c.token`, the token frame), has no Bloom, and arrives with the parent's printed Wait. At most one copy a Ready round.
- **Cower N** (`cower: N`, owner FF6): a third mode beside Shell and Flee: hit last round, it cowers this round (no swing) with +N Armor (`cowerArmorOf`, in both Armor sums); `statusFx cower {mode:'armor', armor}`; `c.cowering` lights its pip (`eng15CowerChip`: lit like Tide's, 🛡N). Priced Cower + Armor N x 0.4 (tools/skill_costs.js).
- **Poison ticks** (Poison, Toxin, Greater Poison: `damageCardFlat(..., 'poison')` with no attacker) pass Bolster, Shell's temporary Health and the Shield (`applyDamage` `poisonTick`). A poison-typed swing or shot still soaks into them.
- **Bola's Pin** also strips the Flying and Evasive dodges (`heldFast`). **Lasso N** (new): once, on its first Ready round, Arrow N's shot (`SHOT_KEYS`; `c.lassoUsed`); a unit it hits is Lassoed (`c.lassoed`, `c.lassoBy`; the thrower's `c.lassoing`): neither end swings (`skipTurn lassoed`) or moves (`stuckFast`), the target has no Flying / Evasive dodge; either one dying frees the other (checked live, swept at each upkeep: `statusEnd lassoed`). `lassoed` is in `HELD_STATUSES` (the struggle wriggle).
- **Anadromous** (owner Y2, decision ENG14-4): a Tide fight on a salty map: +1/+1 and the Tide skill (`anadromousSea`); a Tide fight that is not salty: a 1/1 Tide Fry (`anadromous-fry`) takes its place when it dies (`anadromousRiver`); no Tide: +0/+1 (`anadromousDry` 🏜️).
- **Pounce** (owner Z5): only the enemy facing it, else one in the column beside it (a coin flip when both), else the bramble.

| Effect | Look | What plays | Events |
|---|---|---|---|
| ➰ Lasso | the arrow flight, then `SkillFX.vineBind` on the target | "➰ Lassoed", the ➰ status badge | `arrow {lasso}`, `statusFx lasso`, `skipTurn lassoed`, `statusEnd lassoed` |
| 🫣 Cower N | `SkillFX.fearShiver`, the lit cower pip | "🫣 +N🛡" | `statusFx cower {mode:'armor'}` |


## 2026-11-02 additions (package ENG17): Hatchling, the co-op starting slot
- **Hatchling** 🐣 (`hatchling`, owner BABY-2: "It just does what we wanted Fodder to do."): every Baby card (card group Baby, `kind: 'baby'`,
  the eggs too) carries it from Level 1 (`levelSkills {"1": {"hatchling": true}}`; a Level 0 copy has none). It is EV-6's Fodder: a plain
  Stem (`isStemDef`), so an Evomax evolute played onto it gains +1/+2 (`evoluteMerge`), and the CPU's evolute base pick counts it as a Stem.
  It only matters when an evolute is in play (Map 20+). Name and help "?" until Map 15, the name only until Map 20 (`SKILL_REVEAL_MAP`, as
  Stem). Not the egg's Hatch / Stay (ENG16: that is the egg copy's level-up choice). An older card whose Baby carries Stem at Level 1, or a
  `fodder` key, reads as Hatchling (`eng17MigrateHatchling`). Price: a Stem's (skill-costs `hatchling` 2, theoretical); the stat budget does
  not read `levelSkills`, so no card moved. The evolve look is the Stem's (`evolve {stem}`).
- **Co-op starting slot** (owner COOP3-3): in the duo dungeon each player's row centre is that player's alone (`ownedCells(..., homeRow,
  otherHomes)`: the other players' row centres are never a cell). An ally or a CPU ally can't play there, the "+" targets don't show it, and
  every other free cell follows W10's rule. Raids are unchanged (each player plays into their own row).

## 2026-11-02 additions (package ENG19): Pearl and Pearl Bed, Swarm counts Structures, On Strike after the swing, Majesty, Grant Shield, the live 💠 number, Bloom's tooltip

- **Pearl N / Pearl Bed N** (owner 22:15 #5): `pearl` is On Ready, once (+N Pearl; a Wait 0 card: as it is played), the rule Pearl Bed had.
  `pearlBed` now pays +N Pearl at the start of every turn the unit is Ready (`perTurn` trigger, `en8Trigs`). Spent chip: Pearl (`spendOnReady`).
- **Swarm** (#6): an allied Structure that shares a Type counts (the `isStructureCard` filter in `swarmBonus` is gone). Power change: ENG19-4.
- **On Strike** (#12): the triggers go off right after the swing (and its answers: Thorns, a counter, Sweep / Fork prongs), not as the unit
  commits to it (`onAttackPhase`, `runOnAttackPost`). Fire on hit stays before the blow (it loads that swing). A swing that finds nothing
  still fires them. A unit that died in its own swing still draws / gains / hits, but gives itself nothing (heal, buff, shield, cleanse).
  A draw lands in the hand at once: the page holds the round's drawn cards out of the hand strip until their `draw {uid}` event plays.
- **Majesty N** (`majesty`, #13, decision ENG19-1 option a; on no card): while it is Ready, the enemy units facing it (its column and the
  columns beside it) swing at −N Attack (`majestyCut`, inside `chokeOf`); several do not stack (the biggest N). Price 3.4 / N.
- **Grant Shield** (action `grantShield`, #15; on no card, candidates in ENG19-2): `amount` N to itself, `adjacent` N to each adjacent ally
  (front, behind, left, right: `adjacentOf`), `surrounding` N to each ally around it, corners too (`surroundingOwnOf`), `allies` N to every
  ally, itself included. Any together; a unit gets the biggest one. Prices: 0.4 / 0.56 / 0.64 / 1.2 a point (skill-costs `grantShield*`).
  On Emerge, +3 to every ally: 3.78 S.
- **The 💠 number** (#14): Shield + Shell's and Bolster's temporary Health (`vis3ShieldAmount`). It now steps down as Shell's temporary
  Health soaks a blow (engine `tempSoak {pool:'shell'}`), and as Bolster's does; before, only a Shield soak moved it mid-round. Shell's
  crystals over the Health are its +Armor (flat, they don't break).
- **Bloom's tooltip** (owner 22:26): the 🌸 chip and the skill line say what fills it, from the card's own conditions
  (`eng19BloomFillText`: "Blooms when all of these hold: Wet: rain, the tide coming in, or a beach, river or sea map; Killed an enemy ...").

## 2026-11-02 additions (package ENG18): Adjacent and Surrounding, the CPU ally re-plans
- **Adjacent** (owner 19:56: "Adjacent in front, behind, left, right. Surrounding includes corners."): the 4 places directly left, right, in
  front of and behind a unit (`adjacentOf`). In front / behind count only where every row fights: raids and group dungeons (both built with
  `reserveActs`); a one-row fight's adjacent is left / right. **Surrounding**: those plus the 4 diagonals (`surroundingOwnOf`, `sk2Near`).
  Both are Codex terms (`ui.eng18-term-adjacent`, `ui.term-surrounding`). Every skill that reads neighbours, what it does and whether its
  text matches: `docs/eng18-adjacency-2026-11-02.md`. Not adjacent by design or pending a call: Shore Up and Pack (left / right), the splash
  shapes (Fireball, Meteor, Rocket, Cleave: columns), tokens "beside it" (the nearest free slot, BF6), calls ENG18-1..5.
- **CPU ally re-plans** (COOP3-1): a CPU ally in a group dungeon picks its play when its timer fires (`CoopM.cpuChoice`), from the board as
  it is then, so a play you make first is always taken into account (a cell you took: it picks another one of its own network).

## 2026-11-02 additions (package ENG20): Remember's candlestick, water and Burn, Stop Drop and Roll, Glean, Lumber Feast, heavy and cross winds
- **Remember** fires once a card (`rememberSpent` on the unit and its zone entry); the board strikes its line, drops its pip, and a candlestick rises (`en20CandleVfx`).
- **Water counters** (`c.water`, 💧N pip) and **Burn** (`c.burn`, 🔥N pip): `en20Elements` in `applyDamage`, the tide's `en20TideWater`, Burn's `en20BurnTicks` (event `burnTick`).
- **Stop, Drop and Roll** (`dropRoll`): the unit spins once (GSAP rotation) with "🤸 Stop, drop and roll!".
- **Glean** (`glean`): "🫐−N" off each unit it takes from, "🫐→💠N" on itself, then the Shield's own look. **Lumber Feast** (`lumberFeast`): "🪵−N +N/+N".
- **Winds**: the field's wind streaks as before; floats "🌬️ Heavy Headwind: −2⚔", "🪁 Heavy Tailwind!", "🌬️ +0/N" (Crosswind). Pill: ⇈ / ⇊ heavy, ↔ / ⇔ across, still-air lines when calm.

| Effect | Look | What plays | Events |
|---|---|---|---|
| 🕯️ Remember | `en20CandleVfx` (drawn candlestick, flame flicker, warm wash) | "🕯️ +N/+N" | `remember` |
| 💧 Soak / dry | floating number | "💧+N" / "💧−N", the 💧 pip | `statusFx en20Soak`, `en20Dry` |
| 🔥 Burn | floating text, the 🔥 pip | "🔥 Burning", each tick "🔥1" | `statusFx en20Ignite`, `burnTick`, `statusFx en20Douse` |
| 🤸 Stop, Drop and Roll | a full spin of the card | "🤸 Stop, drop and roll!" | `statusFx en20Roll` |
| 🫐 Glean | floats on the givers and the gleaner | "🫐→💠N" | `statusFx en20Glean`, `statusFx unitShield` |
| 🪵 Lumber Feast | floating text | "🪵−N +N/+N" | `statusFx en20LumberFeast` |
| 🌬️ Heavy / cross wind | the wind pill | the floats above | `wind {kind}`, `statusFx headwind {heavy}`, `tailwind {heavy}`, `crosswind` |

## 2026-11-03 additions (package ENG22): Build / Fortify, Delivery, Taunt and Guardian on shots, Carnage that sees, four counters

The rules as built (engine: `buildSizeOf`, `fortifyBramble`, `deliveryEveryTick` / `en8Trigs` Delivery, `shotRedirect`, `thrSeeDeath`, `thrRoundMark`; owner 2026-11-03 21:10 / 21:13, `docs/decisions.json`):
- **Build { A/H Palisade }** (key `fortification`, was Fortification; SKILL-BUILD-1): on play a Palisade of that size in an empty slot beside it; true = 0/6.
- **Fortify { X }** (key `fortify`; on no card): on play your bramble gets X for the fight (+N Health and its top, Thorns N, Regen N, Bolt N, +N Shield). Event `fortify {parts}`, log line "🏯 … fortifies its bramble". Bramble Armor (`brambleArmor`) reads Bramble Armor again (call ENG22-2).
- **Delivery { Lumber xN }** (key `delivery`, resource `deliveryRes`): On Ready, once (Stockpile's rule); **Delivery { Lumber xN }, every turn** (`deliveryEvery`): every upkeep while Ready (onReadyGold's). Lumber events carry `cause:'delivery'` for the every-turn form. Stockpile, onReadyGold and On Ready gain triggers still play; no card carries them. SKFIN (2026-11-19, owner 11-18 23:55): the resource is Delivery's parameter, picked beside its number on the editor's one Delivery row (`delivery: {v, res}`); the separate "Delivery resource" entry left "+ Add Skill" (`deliveryRes` still reads).
- **Taunt / Guardian on shots** (DESIGN1-4): an aimed shot (Arrow, Archer, Arrow action, Fire / Ice Arrow, Twin Shot, Bola, Lasso, Snipe, Bolts, Spitfire) goes to an enemy Taunt unit around a front-row shooter, else to a Ready Guardian beside its target. The `arrow` / `bolt` event carries `taunted` or `guardianRedirect`; a pulled shot also logs `statusFx taunted {shot:true}`. Not Volley, not bramble-aimed shots.
- **Carnage N** counts `c.carnageSeen` (enemy deaths while it is on the board); **Tally N** is the old count; **Almanac N** reads `pl.drawnAfterOpening`; **Onslaught N** `pl._siegeLast` (bramble damage dealt last round); **Riled N** `c._riledLast` (damage it took last round). The four new ones are on no card (call ENG22-1).
- **Wetness, -1 a round** (owner 22:02): `en20WaterDrain` at each round start, before `en20TideWater`; event `statusFx en20Dry {drain:true}`.
- **Hatchling - ?** until Map 20; Map 0's untaught abilities read "?" (`SKILL_REVEAL_MAP`); base Level 0 cards get their abilities at Level 1 (levelSkills "1").

| Effect | Where | What you see | Engine event |
|---|---|---|---|
| 🏯 Fortify | the log | "🏯 {name} fortifies its bramble: Thorns 1, +1 Health." | `fortify` |
| 📦 Delivery | the Lumber / resource float | as the old Lumber pings | `lumber` / `stone` / `metal` / `uranium` / `pearl` / `grace` |
| Taunt / Guardian pull a shot | the arrow flies to the puller | the shot's target | `arrow` / `bolt` with `taunted` / `guardianRedirect` |

## 2026-11-04 additions (package ENG24): Bramble Armor as a Fortify form, Relict, Meld, Immunity, Sequestration, brambles +2

The rules as built (engine: `relictOf` and `climbs`, `fieldUnits`, `immunityOf` / `eng24Cleanse`, `eng24MeldFrom` in `condStatsOf`, `eng24Sequester` / `eng24SeqExpire`, `eng24HerbCfg`; owner 2026-11-04 22:34, decisions ENG22-2, RELICT-1, RELICT-2, IDEA-BRAMBLES). The four new skills are on no card.

- **Fortify { Armor N }, while it lives** (key `brambleArmor`, was shown as Bramble Armor): the same rule (its bramble takes 1 less from each unit-dealt hit; several don't add up); only the name moved into Fortify's form. Price 1.1, unchanged.
- **Relict** (`relict`): the map's field passes it by, good and bad: the dark (Darkness, Pitch Black, Absolute) and a blinding Sandstorm never make it miss; fog, ash and the Sandstorm neither hide it nor blind it (either side of the swing); no Headwind cut, Tailwind Quick, heavy-wind doubling or Crosswind +0/N; no tide water counters, no Rain wetness or Rain heal; no Rook's Row / Bishop's Path bonus; Freezing, Swamp Fever and every round-start field tick (`fieldEffects2Tick`: Leylines, Hail, Glass-storm, Crushing Depths, Landslide, Lava Spout, Spore Cloud, Thunderstorm, Tangled Roots, Grasping Briars, Haunted, Awash...) skip it; it counts as a Mountain Climber for Frigid, Scorching, the volcano and comets. The field-wide skills pass it by too: Earthquake, Landslide, Avalanche, Tsunami (no push, no soak), Tornado, Poison Gas, Absolute Zero, Nova. Single-target and normal skills (a shot, Missile, a Deal damage trigger, even "every enemy" triggers) still reach it. Its own Diurnal / Nocturnal are its skills and still read the clock.
- **Immunity** (`immunity`): no disease counters. The statuses it stops: **Poison** (plain, Venomous, Rabid, Poison Gas, a "– poison" shot, Poison damage's stacks), **Greater Poison**, **Toxin**, **Decay** (the Decay skill's stacks and Decay damage's Attack loss), **Swamp Fever** (its Poison) and **Spore Cloud** (it breathes nothing in, as a poison-proof unit). Poison or decay damage itself still hurts. Counters that reach it another way are cleared at upkeep before they tick.
- **Meld { X }** (`meld`: braces, e.g. `{quick: true}`): every other live Meld unit of its side has X while this one lives (a grant through `condStatsOf`, like Skitter's); its own X is not its own. When a Meld unit dies the others lose its braces at once.
- **Sequestration** (`sequestration`) — built reading of RELICT-2 ("Steal status effects from opposing unit it hits (for one turn)"): when its melee swing lands on an enemy unit that lives, it takes that unit's status skills (`ENG24_SEQ_KEYS`: Poison, Rabid, Venomous, Toxin, Greater Poison, Bleed, Hemorrhage, Decay, Corrode, Scar, Expose, Exploit, Venom Pulse, Freeze, Sleep, Paralyze, Stun, Blind, Tipsy, Confuse, Shock, Stagger, Weaken, Tangleweed, Strangle, Web, Brittle, Wither, Daunt; never Arrow-like shots or damage skills). Until the end of the next round the target has none of them and the thief has them as well (numbers add). Then both go back. One loot at a time on each side of it.
- **Brambles +2** (IDEA-BRAMBLES): every amount on a bramble +2 (`canonical/characters.json`, tools/eng24_brambles_plus2_2026_11_04.py): start Lumber, first unit Attack, unit Health, Flyer Attack, the heal (castleRegen), the enemy's Wait, the bolt, Thorns, Aimed Bolt 4 -> 6, Feed Repair 3 -> 5 and +1 -> +3 Attack, a spawn's count, `castleLumberAmount` (new: +3 Lumber every N rounds, was a fixed 1), the Herb Refinery's {heal 5, damage 4, lumber 3} (was a fixed 3 / 2 / 1). Intervals, first rounds and three feeds a fight are unchanged. No bramble ability scales by level (Health does).

| Effect | Where | What you see | Engine event |
|---|---|---|---|
| 🫳 Sequestration | the log | (no look of its own yet) | `statusFx` `sequester` {skills, until}; `sequesterEnd` / `sequesterBack` when they go home |

## 2026-11-04 additions (package ENG23)

The rules as built (engine: `crepuscularParts`, `eng23SkitterOn` / `eng23SkitterMark`, `eng23GrantFF` and the `grantFastForward` action, `feedBramble`, `aimedBolt`, `eng23AiBramble`; owner 2026-11-03 23:01 / 23:12, `docs/decisions.json` ENG23-1 to ENG23-7):

- **Crepuscular**: a day part and a night part. Plain (`crepuscular: true`) is +0/+1 at night; `crepuscularDay` / `crepuscularNight` set each part; an old card's `crepuscular` N / `crepuscularHp` M is +N/+M in both. **Crepuscular {day} → {night}** (`crepuscularGrant`): a stat change or skills in each brace. Twilight brings both.
- **Skitter** (`skitter`): after its melee hit lands on a unit (a killing hit too), Haste and Evasive for the next round (a grant through `condStatsOf`); another hit renews it.
- **Fast-forward tokens**: the Fast Forward counters (`ffCounters`); N tokens are N extra turns at the start of the next combat, before the main order (`fastForwardPass`). **Grant Fast-forward N** (`grantFastForward`: who self / ally, sub adjacent / random / all) adds them.
- **Feed** (bramble effect `feed`: {feeds 3, repair 3, attack 1}, the Gnawed Larder): instead of the turn's pitch, a hand card goes to the Graveyard (as Devour's food), Repair N, your units on the field +A Attack.
- **Aimed Bolt** (bramble effect `aimedBolt` N, Ballista Keep): once a fight, on your turn, N to the enemy unit in the column you pick, else their bramble. Not your play.

| Effect | Where | What you see | Engine event |
|---|---|---|---|
| 🐾 Skitter | the unit, the log | "🐾 Skitter" float; "🐾 {name} skitters: Haste and Evasive next turn." | `statusFx` `skitter` |
| ⏩ Fast-forward tokens | the unit's badges | ⏩N with a tooltip; "⏩ +N" when granted | `statusFx` `grantFastForward`; spent at `fastForward` |
| 🍖 Feed | the HUD button, your bramble, the units | "🍖 +3❤" on the bramble, "🍖 +1⚔" on each unit; a log line | `feed` |
| 🎯 Aimed Bolt | the HUD button and its column picker | a 🏹 shot from your bramble; a log line | `statusFx` `aimedBolt` |

## 2026-11-03 additions (package ENG21): Inspiration tokens, Pounce's pip
- **Inspiring N** (owner 20:28: "Inspiring - +2 attack to adjacent creatures. It stacks! Once unit attacks and hits something, the inspiring tokens are expended for N damage."): as the Inspiring unit attacks, each adjacent ally (left / right, and front / behind where the rows fight) gains N Inspiration tokens (`c.inspTokens`), +2 Attack each (`c.inspired` holds the Attack, `INSPIRE_TOKEN_ATK`); they stack. The ally spends them all when its attack lands a hit (a unit or the bramble; the extra Attack applies to every hit of that swing); a miss, a dodge or a swing with no target keeps them. The engine says when (`statusFx inspiredSpent`). The rule is the engine's; this describes it.
- **The look**: the Inspiration pip `📯N` on the unit's status strip (tip: "Inspiration N: +A Attack, spent on its next attack that hits."); as tokens are gained the Attack number glows gold and a 📯 rises off it (`eng21-insp-gain`), as they are spent it flares and drains (`eng21-insp-spend`); PL2's bounce still plays the number changing. Effects None: nothing; reduced motion: a still gold tint for 0.7 s.
- **Pounce**: once it has fired (`pounceSpent`) the 🐾 pip leaves the strip and its line reads used, as Remember's.

| Effect | Look | What plays | Events |
|---|---|---|---|
| 📯 Inspiration gained | `eng21InspNumFx(uid, 'gain')` on `.stats .atk` (CSS) | the horn burst over the inspirer, the 📯N pip | `statusFx inspired` {amount, tokens, total} |
| 📯 Inspiration spent | `eng21InspNumFx(uid, 'spend')` | the Attack number back down, the pip gone | `statusFx inspiredSpent` {amount, tokens} |

## 2026-11-05 additions (package FIX9): Shell reworked, water pips on Shift
- **Shell N** (`shell: N`, owner 2026-11-05 22:18, FIX9-1): each round, the first hit of any kind (swings, prongs, arrows, spits, flat skill damage) gives N Armor (`c.shellArmor`, in both Armor sums) for the rest of that round; the round's upkeep drops it (`statusFx shellDown`) and the next round's first hit raises it again. The raising hit is not reduced. A hit between rounds raises it for the coming round. Nullify and Supreme work as before. No temporary Health and no lost swing any more (was: N Armor + N temporary Health until the next round's end, no attack). Event: `statusFx shellUp {amount, armorOnly:true}`; the `.shell-up` crystals over the Health show it.
- **Water pips** (FIX9 #4): the 💧N pips (`.abadge.en20-water`) and their 💧+N / 💧−N floats show only while Shift is held (`html.fix9-show-wet`). The rule is unchanged.

| Effect | Look | What plays | Events |
|---|---|---|---|
| 🐢 Shell up | `.shell-sweep`, "🐢 Shell!" float, crystals over the Health (tip: "Shell: +N Armor until this round ends") | Armor N until the round ends | `statusFx shellUp` {amount, armorOnly} / `shellDown` |

## 2026-11-05 additions (package ENG25): Tide N, Moonpull, Immortal, Hydra, Tribe Delivery, Forage, Berries, Level 1 skills, categories
The rules as built (engine: `tideNOf` / `tideMultOf` / `moonpullAuraOn` / `tideScaleGrant`, `immortalRespawn`, `hydraSplit`, `en8Trigs` Tribe Delivery and Felling, `en5Breach`, `sk2BerryGather`, case `forage`, `condStatsOf` `c._ctxOn`; app: `effectsAtLevel`, `zeitLitNow`, `ENG25_STATE_CHIPS`, `ENG25_EVERGREEN`; owner notes 2026-11-05 23:35, `docs/decisions.json` ENG25-*):
- **Tide N** (`tide: N`, true = 1): every Tide bonus x N: Flood +N Attack, Ebb +N Armor, High Tide +2N / +2N, Supreme Tide and Leylines I's numbers, and the numbers in a Tide – {…} facet (Armor 2 -> 4 at Tide 2). The 🌊 chip shows N when it is 2 or more.
- **Moonpull** (`moonpull`): on arrival the Tide comes in (Flood this round, an Ebb turns to Flood; as before), and while it lives every Tide unit of its side counts its Tide double (x2 once, however many Moonpulls; Tide 2 under it counts 4). Itself included.
- **Immortal** ♾️ (`immortal`): when it dies, a token copy (its Attack, Health and skills, Immortal too) takes its slot (the nearest free one if taken) at Wait 2, so it misses its next round. A copy that dies in the round it came back stays dead; a Nullify kill, a cage, a sacrifice or an Undead return makes none; the round cap ends the rest. Event `spawn` kind `immortal`.
- **Hydra** 🐍 (`hydra`): when it dies, two token copies (its skills, Hydra too) in the free slots nearest it, never its own slot; Attack and Health halved, rounded up, but Attack 1 halves to 0; a unit with Health 1 makes none (8 -> 4 -> 2 -> 1: a line of heads always ends). Copies keep the card's Wait. Event `spawn` kind `hydra`.
- **<Tribe> Delivery { Resource }** 📦 (`tribeDelivery: 'Bee'`, `tribeDeliveryRes` Delivery's list, default Lumber): each time you play an ally of that tribe (the taxonomy: a Changeling counts; not itself), +1 of the resource. An On Ally Played trigger, off while it is Waiting, Stunned, Frozen or Asleep. Bee Drone: Bee Delivery { Lumber }.
- **Berries**: one basket rule for every gatherer: at most 3; a full basket is eaten at once to heal the most damaged other ally 3 (nobody hurt: kept). **Foraging N** gathers N a turn while Ready (was 1 a turn, N the heal). **Forage N** is a trigger action: the unit gathers N Berries.
- **Duplicates merged**: Midas Touch N reads as Felling N (an On Kill gain; Midas's own kill-credit payout is gone), Puncture N as Breach N, Stockpile N as Delivery { Lumber xN }; the cards carry the kept names. A skill and its braced form (Timbered and Timbered – {…}, Tally and Tally – {…}, …) are one "+ Add Skill" entry, as Diurnal and Tide were.
- **Level 1 skills**: Hatchling and Regeneration are off on any Level 0 copy (`effectsAtLevel`); the Baby cards' Hatchling is in levelSkills "1".
- **Lit context pips**: the state skills (Timbered, Bedrock, Forged, Last Stand, Plenty / Scarcity / the foe's, Heat, Frost, Rain, Storm, Fog, Salt, Drought, Season, the threshold skills) have a chip on the card face that lights gold while the condition holds (the engine's `en5On`), as Tide's lights blue; Loyal, Usurper and Liege light from `ctxOn`. The separate gold state badge is gone for these (Anadromous keeps it).
- **Categories**: Evergreen keeps the field- and board-wide skills only: Converge, Moonpull, Earthquake, Tornado, Avalanche, Tsunami, Absolute Zero, Poison Gas, Rainmaker, Nova, Volley, Field Breaker, Warcry. Every other former evergreen (63: the shots and bolts, Boomerang, Twin, Sprout, Brood, Pounce, Skyfall, Gash, Regeneration, Reload, Berserk, Momentum, Expose, Exploit, Nullify, Charge, Rocket, Landslide, Fireball, Meteor, Banana, Bananarang, Bloodlust, Chilli, Smoke Bomb, Spitfire, Slash & Burn, Penance, Blood Tithe, Trap, Crystallise, Cure, Spawner, Corpsefeeder, Stench, Archer, Explode, Paralyze, Render, Progeny, Revive, Inherent Darkness, Core Evil, Bola, Lasso and the shot add-ons) is a passive.

| Effect | Look | What plays | Events |
|---|---|---|---|
| ♾️ Immortal | the summon portal on the copy, its Wait badge | a token copy in its slot | `spawn` {kind: 'immortal'} |
| 🐍 Hydra | the summon portal on each head | two halved copies beside it | `spawn` {kind: 'hydra', count} |
| 📦 Tribe Delivery | the Lumber / resource float | as Delivery's pings | `lumber` / `stone` / … (cause trigger) |
| 🫐 Forage | the 🫐 +N float, the 🫐 → 💚 heal | Berries on the unit, then the heal | `statusFx sk2Berry` / `sk2BerryEat`, `heal` cause `forage` |
| 🪵 lit state chip | `.ab-sk.zeit-live` gold ring | the chip lights / dims as the state turns | `statusFx stateSkill` {name, on} |

## 2026-11-06 additions (package ENG26): escalating Bloom, Undead heals and cures, Banner Knoll, paged context pips
The rules as built (engine: `eng26BloomStep`, `eng26IsUndead` / `eng26UndeadHeal` / `eng26UndeadCure`, `eng26ApplyLeaderBoon`):
- **Bloom – {conditions}** escalates (owner 2026-11-06 09:29: "first copy, becomes 2/8, next 3/9"): each bloom that lands for a side in a fight (a copy beside its parent, or a Parasite's copy on an enemy) adds 1 to that side's count; the Nth copy gets +N/+N. The side's Bloom units share the count; a bloom that waits for room does not count. Call ENG26-1.
- **Undead** (species Undead or subtype undead, not a Changeling's every-type; a unit back as a token by its Undead skill): a heal aimed at it (the Heal action, Healing, Regeneration, Spring Rain, Herbalist's extra included) deals that much true damage instead, even at full Health; no heal triggers; its own Regeneration still heals it (Obsidian Lich). A Cure N, Cleanse N, the Cleanse action or Renewal that would take something off it takes nothing off and gives Bleed N instead (1 for a Cleanse or Renewal with no number); with nothing to take off, nothing happens. Sap (a drain on its own hit) is unchanged. Call ENG26-2.
- **Banner Knoll** 🚩 (`leaderBoon {atk 2, hp 3}`): your Leader gets +2 Attack / +3 Health as it takes the field (a summoned Leader, or a Leader card from the hand). Health, not Armor (call ENG26-4). Open to every player; on no road fight yet (ENG26-5).
- **Context pips** (owner 09:29 #1): a strip with more pips than its slots pages through all its slots together, one page every 3 s (was: only the last slot cycled, every 2 s); one shared tick (`BADGE_CYCLE_TICK`), so a re-rendered card stays in step.
- **Crowded rows** (#2): a row of 9+ units with tiles under about 120px hides the name scroll.

| Effect | Look | What plays | Events |
|---|---|---|---|
| 🌸 Bloom +N | "🌸 +N/+N" on the copy (as before, with the step) | the copy grows | `bloom` {step, copyAtk, copyHp} |
| 🧟 heal hurts | "🧟 Heal hurts", a damage number, the bleed tint | Health down | `undeadHeal` {uid, amount, dmg} |
| 🧟 cure bleeds | "🧟 🩸N", the bleed tint | Bleed N on | `undeadCure` {uid, bleed, kind} |
| 🚩 Leader boon | "🚩 +2/+3" and the surge glow on the Leader | its stats up | `statusFx leaderBoon` {atk, hp} |

## 2026-11-06 additions (package ENG27): Fortify (X) and Unfortify, speed and the flying meter, Double Time, Encore, Grant, Hype, Rage (N%), the helmet that falls off, two brambles
The rules as built (engine: `fortifyBramble` (Armor, Unfortify), `shotSpeedOf` / `BLITZ_SPEED`, `flyLevelOf` in `combatHitLands` / `dodgeCheck`, `eng27EncoreOn`, `eng27Grant`, `eng27Hype`, `rageAtOf`, `helmetDeflects`, `unitAtkBonus`); the engine decides, `docs/project-state.md` lists them with their calls.
- **Fortify (X)**: the short form; its parts gain Armor N. **Unfortify (X)**: Vulnerable N / -N Health on your own bramble (bare: Vulnerable 1). Both show as pips on the bramble tile (`eng27FortPipsHTML`, from `pl.eng27Fort` and the replayed `fortify` events).
- **Speed**: Blitz 10 (swing and shots), Bolts 1, Arrows and arrow-likes 0 after the swings, Quick 2 on the swing only.
- **Flying meter**: Mach (2) dodges every ground swing and half the flying / ranged attacks; Anti-air hits only flyers and the bramble.
- **Double Time** (two swings, shots twice), **Encore {Kill / field}** (one more swing a round), **Grant {skill} N** (the N nearest allies), **Hype N** (the N strongest Ready allies act at once), **Rage {N%}**, **Helmet** (gone after one block), **Inspiration** +1 a token, brambles **Whetstone Rise** (+1 Attack to every unit you play) and **Mossbed Hollow** (+3 Health).

| Effect | Look | What plays | Events |
|---|---|---|---|
| 🏰 Fortify / 🏚️ Unfortify | the parts' text floats on the bramble; pips 🛡️N 🌵N 💚N 🏹N 💔N above its Health | the bramble's state | `fortify` {parts, neg, fort} |
| 🛡️ Fortify armor | EN3's 🛡️ ting on the bramble | the hit is N less | `brambleArmor` {fortify, blocked} |
| 💔 Vulnerable bramble | "💔 +N" on the bramble | the hit is N more | `brambleVulnerable` {extra} |
| 🛩️ Mach dodge | "🛩️ Mach" on the target | a miss | `evaded` {reason: 'mach'} |
| 🎯 Anti-air on the ground | "🎯 Flyers only" on the swinger | a miss | `evaded` {reason: 'antiAir'} |
| 🔁 Encore | "🔁 Encore" on the unit | a second swing | `frenzy` {encore} |
| 🎁 Grant | "🎁 <skills>" on each ally | the skills on them | `statusFx eng27Grant` {targets, skills} |
| 📣 Hype | "📣 Hype" on the ally | its action now | `statusFx eng27Hype` {ff} |
| 🪖 Helmet gone | "🪖 Helmet gone", the pip goes | no more blocks | `deflect` {helmetGone} |

## 2026-11-07 additions: Package ENG28 (describes; the engine decides)
| What | Look | Engine event |
|---|---|---|
| ☠️ Poison damage as stacks (the Herb Refinery's brew, any skill's or shot's poison) | the Poison float on the target, no hit number | `hit` {dmg 0, dmgType poison} + `statusFx poison` {eng28} |
| 🔥 Burn +1 a fire hit, stacking | the 🔥N badge counts up | `statusFx en20Ignite` {amount 1, total} |
| ❄️ Freeze on a frost hit | the icy clock and snowflakes (existing) | `statusFx freeze` {eng28} |
| 🌑 A shot lost in the dark | "Miss!" on the target, no lunge (the arrow already flew) | `blindMiss` {ranged, night} |
| 🔀 Mulligan | a log line at the opening hand | `mulligan` {defId, drewDefId} |
| 👶 Offspring | the copies hop out beside it (Brood's spawn look) | `spawn` {kind: 'offspring'} |
| 👛 Pickpocket from the bramble | the resource line (existing) | `sk2` {kind: 'pickpocketRes', fallback} |
| ? (gold) | a skill learnt at a higher level, in the hover | display only |
| 💀 | a death trigger's chip leads with the skull | display only |

## 2026-11-07 additions (package ENG30): Consecration, Desecration; the Blind pip while attacking; sight look A only

The rules as built (engine: `eng30Ground`, `eng30ExaltTick`, the curse tick in `applyPoisonTicks`; owner 11-07 08:54 #1, #2, #13; decision ENG30-1):
- **Consecration N** (`consecration`): while a unit with it stands (Waiting too, not caged), its own side's ground is **Exalted**: at each round start, right after the poison and curse ticks, every unit on that side heals N (`applyHeal`: Herbalist adds; an Undead unit takes it as damage; Structures and Relict units are not healed). Event `exaltTick` {side, uid, defId, heal}; a ✨ N mark on the units standing on it.
- **Desecration N** (`desecration`): while a unit with it stands, the **enemy** side's ground is **Cursed**: at each round start every enemy unit (not Relict) takes N curse damage, in the same `curseTick` as its cell's Desecrate curse (`ground: true` when Desecration is part of it). The 🜏 mark on enemy units adds it. Cleanse takes only Desecrate's cell curse off; the ground stays while its carrier stands.
- Several carriers on one side: the largest N. **Cancel:** while any Consecration unit and any Desecration unit stand anywhere on the field (either side, or both on one side), neither ground applies, on the whole field; the carriers show a ⊘ mark. Desecrate's own cell curses are not cancelled.
- On no card; "?" until Map 70 (`SKILL_REVEAL_MAP`). Prices 3.5 and 5.9 a point (scale n, theoretical): Regeneration's 2.3 x 3 units x 0.5 (heals wasted on full Health) / x 0.85 (damage).

| Icon | Moment | Event |
|---|---|---|
| 😇 Consecration | ✨ +N heal float on each unit healed; log line | `exaltTick` {side, uid, defId, heal} |
| 👿 Desecration | the curse drain (existing) | `curseTick` {ground: true} |
| 🕶️ Blind / Dark-blind pip | glows while its unit lunges (`.is-attacking`); steady at Effects Low, none at None | display only |
| 😴 shut eye (sight look A) | its first blink plays 1 time in 2; looks B (blindfold) and C (fog) are removed | display only |

## 2026-11-07 changes (package ENG32): Dive reworked, Brood copies

The rules as built (engine: the ENG32 block beside `en7DiveRise` and `broodDefOf` in `bramblewood-engine.js`; owner 11-07 09:47 #11, #15). **Replaces** the target rule of EN7's Dive and the token of Brood above.
- **Dive ⤵️** (`effects.dive`: `true` = plain, N = + N): once a fight, at its swing, only when an enemy unit stands opposite it (`resolveLiveTarget`), it goes aloft (a Flyer, Tide or not: mode `fly`), under (Tide, no Flying: `tide`) or low (neither, a Sprinter or Quick unit: `ground`). While dived nothing can find or hit it and **it blocks nothing**: `resolveLiveTarget` skips it, so the unit opposite swings at its bramble. Its next swing strikes the unit opposite it (past Taunt; a Guardian beside that unit still steps in), or the bramble when nothing is there, for Attack (+ N for Dive N, `eng32DiveBonus`, at the bramble too). Exposed that round as before.
- **Brood N** (`effects.brood`): N tokens, each a 1/1 copy of the parent card (Wait 1, a token, its types and every skill but Brood, `ENG32_BROOD_SKIP`); no Swarm added.

| What | Look | Engine event |
|---|---|---|
| Flying + Dive: aloft | the card rises higher (-30px, was -16px), bobs at Effects High, a wider shadow below, ☁️ tag | `diveRise` {mode: 'fly'}, `.en7-aloft` |
| Tide + Dive: under | the card sinks lower, tinted blue under a band of water whose gradient drifts (Effects High), 🌊 tag | `diveRise` {mode: 'tide'}, `.en7-under` |
| Plain Dive: low | the card lies on the ground with a tight shadow, tilted -5 / -3 / 3 / 5 degrees (from its uid), ⤵️ tag; "⤵️ Out of reach" floats | `diveRise` {mode: 'ground'}, `.eng32-ground .eng32-t0..3` |
| The strike | as EN7's; plain Dive floats "⤵️ Dive" (no + N); at the bramble the log says "dives on the bramble" | `dive` {strike, bonus, bramble?} |


## 2026-11-07 additions (package ENG33): Venom, Poisonous, Thanatosis, Log Walls, Timbered's two forms

The rules as built (engine: `poisonOn`, `eng33PlayDead` / `eng33Wake`, `eng33PoisonousDeath`, `eng33Envenom` in `devour`, `bulwarkRaise`; the engine decides, this describes):
- **Venomous N** (key `poison`): the skill once called Poison N; its counters are **Poison** (☠, the same chip; POISON2 2026-11-18, OWN-1118-1: one counter named Poison, "Venom" is gone), the damage type reads **Poison** (key `poison`). The old Venomous (`venomous`, through Armor) is retired; an old `venomous` reads as Venomous N. Poison Bolt's label is **Poison Spit**.
- **Poisonous N** (`poisonous`, plain 2): when an enemy unit's blow kills it, or a Devour unit eats it from the hand, that unit gets N Poison. Event `statusFx` kind `poisonous`; the board floats "🤢 +N☠". On no card.
- **Thanatosis** (`thanatosis`, 😵): its first fall to 0 Health is no death (no death event, kill credit, On Perish, Bounty, graveyard). It plays dead at 1 Health, statuses cleared: no acting (`dozing`), single-target swings, shots and skills miss it (reason `playingDead`), area skills still hit it. It gets up at the next round start. Once a fight. Board: the card tips over greyed (`.is-playing-dead`) with a 😵 chip; events `statusFx` kinds `thanatosis` / `thanatosisWake`; skip reason `playingDead`.
- **Undead** (`undead`): unchanged comeback (once, as a token) and now also the undead status (heals hurt, cures Bleed) for any unit with the skill.
- **Bulwark N**: N Log Walls (`bulwark-wall`, 🪵, 0/4 Structure with Guardian (owner 11-07 22:13; was 0/8)) in the free front-row slots nearest it; was two 0/4N shields. Art prompt: `docs/art-style-prompts.md` (Log Wall).
- **Timbered 🪵🪵 / Bedrock 🪨🪨 / Forged 🔩🔩 / Last Stand 🏳️**: the editor's "Gives" field picks a Stat bonus (Attack / Health; Bedrock: Armor N) or Skills (the braces). Both are stored in `<k>Grant`.

## 2026-11-07 ENG34: melee and ranged
The engine decides; this only describes. Every skill is melee, ranged or none (`canonical/skill-delivery.json`, shown in the workbook's Skills tab). On-hit effects that ride melee hits (Bleed, Venomous, Daunt, Breach, Leech, Decay, Corrode, Toxin and the rest listed there) now land on every melee hit: the swing, Cleave's side hits, prongs and lashes, Pounce, Ambush, Counterattack and a Parasite's feed; their events carry `via` ('cleave', 'prong', 'pounce', 'ambush', 'counter', 'feed', 'gorge') and `eng34: true`, so a skill hit's Bleed / Venom / Daunt pip plays as the swing's does. Thorns now answers those hits too (`thorns` event with `via`). Fletcher and Weapon Master add to every ranged shot (a Cinder or a Snipe now hits for 1 more beside Fletcher). A Reach swing is a ranged swing: Canopy Cover dodges it 1 in 2 (`evaded` reason `canopyCover`). ENG40 (2026-11-09) changed both: see below.

## 2026-11-07 (package ENG35): one skill per idea, its variants are parameters

The engine decides; this describes. `canonical/skill-params.json` lists 53 skill families and the parameters each takes. A card's key holds `true` (the default), a plain value, or an object `{v, <param>...}`: `v` the plain value (left out when true; `null` when the card has only a part), `gives` the braces (what used to be `<k>Grant`), `hp` the Health beside an Attack number (`<k>Hp`), `day` / `night` (Crepuscular's parts), `who` (Esprit), `n` and `species` (Swarm, Defiance), `res` (the Deliveries), `bramble` / `poison` / `bleed` / `count` (Arrow, Fire Arrow, Fire Bolt), `uses` (Dive), `vs` (Hunter), `style` (Archer's look). The table names the internal key each parameter becomes. Every entry also says what plain `true` means (`default`), the plain value's default (`number`), and one example each of the stat version and the ability version; the admin Map cards window shows them in each skill's hover window, with its delivery (melee / ranged / none, `canonical/skill-delivery.json`, which now lists the fused keys only). Examples: `"crepuscular": {"day": [1, 0], "night": [0, 2]}` (stat version), `"crepuscular": {"gives": {"day": {"evasive": true}, "night": {"regen": 2}}}` (ability version); `"loyal": {"v": [1, 2], "gives": {"armor": 1}}` (both).

## 2026-11-09 (package ENG39): duplicate skills as kinds of one family; Exploit shown as Vulnerable, the SK3 action as Shock

The engine decides; this describes. Decision DES2-3 a (docs/design/skill-plan-maps-0-20-2026-11-08.md section 3). A family in `canonical/skill-params.json` may list **kinds**: `"kinds": {"<selector>": {"<value>": "<old key>"}}`. A kind is an old skill with its own rule and price, written on a card as its family key plus the selector; `bramblewood-skillparams.js` (and `tools/skill_params.py`) expand it back into the old key, so the engine and the budget read what they read before.

| Family (key) | Selector: value = old key (old name) |
|---|---|
| Arrow (`arrow`), one shot family (owner 23:05 on ENG35-2) | type: fire = `fireArrow`; type: ice = `iceArrow`; type + form: bolt = `fireBolt`, `iceBolt`, `acidBolt`, `poisonBolt`, `shockBolt` (Speed 1); swings: never = `archer` (its `style` part rides along). The bramble / poison / bleed riders sit beside type: `"arrow": {"v": 2, "type": "fire", "form": "bolt", "bramble": true}` (ENG35-4) |
| Keen Sense (`keenSense`) | sees: dark = `darksight` (Darksight) |
| Speed (`speed`) | kind: blitz = `blitz`; kind: swift = `swift` (on no card; left "+ Add Skill") |
| Delivery (`delivery`) | kind: stockpile = `stockpile`; kind: pearl = `pearl`; every: round = `deliveryEvery` (its `res` rides along; ENG35-2); `res` is picked on the Delivery row (SKFIN) |
| Daunt (`daunt`) | lasts: lasting = `weaken`; lasts: washed = `stench` |
| Strangle (`strangle`) | hold: full = `constrict`; hold: bind = `tangle` (Tangleweed) |
| Vulnerable (`exploit`) | lasts: lasting = `scar` |
| Heal (`healing`) | who: weakest = `nursing`; who: random = `bloom` (the retired healing Bloom) |
| Harbinger (`harbinger`) | who: ally = `berserk` |
| Twin Strike (`twinStrike`) | shots: true = `doubleTime` |
| Puncture (`puncture`) | kind: breach = `breach` |
| Momentum (`momentum`) | stat: hp = `spoils` |
| Felling (`felling`) | kind: midas = `midas`; res: metal = `prospector` |
| Hoard (`hoard`) | kind: timber = `timber`; res (ENG40): lumber (default, every 3) / stone (every 2) / metal (every 1), a parameter (`hoardRes`), not a kind |
| Carnage (`carnage`) | who: any = `requiem`; who: yours = `dirge`; who: foes = `tally` (its `gives` part rides along) |
| Throng (`throng`) | who: yours = `muster`; who: theirs = `beset` |
| Formation (`formation`) | range: 2 = `sociable` |

Examples: `"weaken": 1` is `"daunt": {"v": 1, "lasts": "lasting"}`; `"requiem": 5` + `"requiemGrant"` is `"carnage": {"v": 5, "who": "any", "gives": {...}}`; `"doubleTime": true` is `"twinStrike": {"shots": true}`. A kind named by two selectors is listed in `kindSets` ({match, key}). A card that holds two versions of one family keeps the second as its old key: Rimefire Salamander's Ice Arrow beside its Fire Arrow (decision ENG39-2). Evolute / Evolute Alpha / Omega and Supreme / Supreme Tide stay separate (owner 23:05). The card editor shows a shot's bramble rider as a Bramble box on the shot's row. `canonical/skill-costs.json` marks each kind's entry `kindOf` (family.selector=value; prices unchanged); `canonical/skill-delivery.json` keeps each kind's entry (the same as its family's; the engine falls back to the family for a key not listed). Quick stays its own skill (the Speed 2 name); Fire Arrow / Fire Bolt, Echolocation, True Sight, Illuminate, Stagger, Corrode, Web, Bola, Lasso, Expose, Carrion, Scavenge, Frenzy, Encore and Perforate stay separate (section 3's proposal; Twin Shot, Volley and Chilli are not arrows or bolts).

Names: Exploit's tokens are shown as **Vulnerable** (`ui.skn-exploit`, the status line, the battle log, the custom action; the key stays `exploit`). The SK3 status action that makes units Shocked (+50% damage taken) is shown as **Shock** (`ui.act3-vulnerable`; log "is Shocked"). The bramble's Unfortify part keeps its name, Vulnerable N.

## 2026-11-08 (package ENG36): status resistances, summon levels, Thanatosis, Constrict, Hoard N

The engine decides; this describes.
- **Status Resist / Weakness / Immune** (`'status:<key>'` in `effects.resist` / `weakness` / `immune`; the list is `ENG36_STATUS`, 30 statuses). Damage over time (Venom, Toxin, Bleed, Burn, Decay, Strangle's squeeze, Wither): Resist halves each tick (rounded down), Weakness doubles, Immune: no tick, counters cleared. Other statuses: Resist -50 points on the landing chance, Weakness +50, Immune never. Held off: `statusFx` kind `eng36Resist` {status, immune}, a 🛡️ float. Decision ENG36-2.
- **Summons at the summoner's level**: `eng36SummonDefId` makes `<token>~lv<L>` on the Forge curve for Log Walls, Spawn actions, Spawner tokens, On Perish / On Struck spawns. A Log Wall is 0/4 at Level 1, 0/8 at Level 10. Decision ENG36-3. ENG40: half the growth, 0/6 at Level 10 (below).
- **Thanatosis** (rework): while it plays dead, swings pass through to its bramble (`resolveLiveTarget`), aimed skills miss it, a random pick can hit it (`eng36RandUid`). It floats up at the next round start (`.eng36-floatup`, not under reduced motion). The 😵 chip greys as used.
- **Constrict N** (`constrict`, 🐍): its melee hits Bind and squeeze (N) for a round, and the held unit skips its turn and loses its skills and triggers (Silence through `sk3Apply`). Status `constricted`, skip reason `constricted`, `statusFx` kind `constrict`. Actions `strangle` / `constrict` (amount = squeeze, who / sub / targets).
- **Hoard N**: +N/+N for each Lumber held, floor(Lumber x N), N may be a fraction (in `condStatsOf`, like Timber). Decision ENG36-1. ENG40: every 3 Lumber (below).

## 2026-11-09 (package ENG38): targeting picks at random

The engine decides; this describes (owner 2026-11-09 21:36 on ENG37-1: "Never have prioritised targeting, alwayes default to randomign"; `docs/project-state.md`).
- **Reach**: with nothing opposite and a unit in both lanes beside it, a coin flip (`eng37ReachPick`; was the one with less Health). Taunt still draws it.
- **Named rules kept, ties random** (`eng38Best` / `eng38TopN`, the fight's seeded RNG, a roll only on a real tie): Healing and the Herb Refinery (most wounded), Cure (most poisoned), Repair (most damaged structure), Berries (most hurt), Hype (most Attack), Grant (the N nearest), Rampart (the nearest), Disarm (the nearest lying weapon), a "furthest" ally, the bosses' Thistle Prick / Undertow / Root Grip / Lodge Repairs, Trident / Pitchfork with the middle line empty (one of the two side lines), Octolash's 7 nearest. Was: left first, first listed, or the newest.
- **No rule in the text, now random** (`eng38Pick`): Amore's mate (was the nearest), Dismantle's loose piece (was the nearest).
- Already random before: Arrow / Bolts / Bola / Lasso "facing, else nearest" ties, Bloodlust's leap, Restless, Guardian, Spellward, Taunt ties, Nursing ties, Rocket ties, Missile, Snipe, Spitfire.
- Not changed: the CPU's choices (where it plays, Equipment, hazards, Parasites, Devour, its Aimed Bolt) are strategy; the old row ("gravity") board's left-hand facing convention; the raid file's own picks. Call ENG38-1: whether the named rules go random too.

## 2026-11-09 (package ENG40): Hoard by resource, gentler summons, ranged swings, arrows-only Fletcher, Flora

The engine decides; this describes (owner decisions 2026-11-09 23:05 / 23:07; `docs/project-state.md`).
- **Hoard N**: +N/+N for every 3 Lumber you hold (`HOARD_PER`, `hoardStatsOf`: N x floor(held / per), the product rounded down); `"hoard": {"v": N, "res": "stone"}` counts every 2 Stone, `"res": "metal"` every Metal (`effects.hoardRes`). Timber (`hoard {kind: timber}`) keeps +1/+1 a Lumber. Card line: `ui.eng36-hoard` ("+{n}/+{n} for every 3 Lumber you hold."); `ui.eng40-hoard-stone` / `ui.eng40-hoard-metal` are ready for the app's Stone / Metal line (no card uses them yet). Priced 1 x N (Lumber), x0.8 (Stone), x2 (Metal): `bramblewood-budget.js` `hoardS` / `HOARD_RES_MULT`.
- **Summons**: at the summoner's level, by the summon's own `levelBonus` (LVL11, 2026-11-19: Bee Swarmling 1/1 -> 2/3 at Level 10); a summon with no table: half the normal level curve's growth, each stat rounded down (`ENG40_SUMMON_GROWTH` in `eng36StatsAt`). Log Wall: its own levelStats (0/5 -> 0/8, SKN1).
- **Ranged swings**: a Boomerang / Bananarang swing (the `swing` list in `canonical/skill-delivery.json`) carries no melee rider: `eng40MeleeSwing` gates the swing's Bleed, Venom, Greater Poison, Hemorrhage, Decay, Daunt, Corrode, Scar, Perforate, Breach, Pry, Pulverise, Desecrate, Bludgeon, Toxin / Weaken / Bulldoze / Tangleweed / Strangle, Web, Brittle, Wither, Psychic, Sequestration, Leech, the status rolls and On Hit triggers (Expose, Exploit, Skitter ...). Wave, the lightning arcs, Swipe, Overwhelm, Momentum, Sunder, Crit and King Slayer stay. Thorns, Poison Barbs, Ichor and Spiteful still answer the swing (unchanged).
- **Reach** is melee again (off the `swing` list): its swing carries the melee riders; Canopy Cover no longer dodges it. It stays Flying level 1 on the flying meter (ENG37): a Flyer never dodges it, a Mach unit 1 in 2.
- **Fletcher and Weapon Master**: arrows only (`eng40ArrowShot` marks the hit, `fireDamageAction` reads the mark once): Arrow, Fire Arrow, Ice Arrow, Twin Shot, Volley, an Archer's shot and the Arrow action (`bxArrowShot`), Barrage's physical arrows. Not the Bolts (the bolt form), Spitfire, Bola, Lasso, Snipe, Rocket, Missile, Deal damage.
- **Flora**: Ent, Bramble Sprout, Thornvine Lasher, Elder Willow, Strangler Vine, Cypress Root Lurker and Pinecone Sapper are species Plant (Flora phylum), no longer Elemental: Nature's Force (+N/+N to Elementals) and any Elemental type match (Kinship Elemental, an Elemental filter, Esprit kin with Elementals) stop counting them; they were already Flora through their Tree / Vine / Flora types, and Psychic still can't hurt them (Plant is mindless too).
- **Esprit {v: 0, hp: N}**: +0/+N per kin; priced as its Health part only (`zeroFree`). Sunthroat Courier is written that way.

## Effects Lab, 2026-11-11 (package LAB3): the "Ideas 11-11" tab

Owner: "add much more vfx we can consider adding to our game in the master hub."

**Where to pick:** the hub's ✨ Effects Lab, tab **💡 Ideas 11-11** (`tools/effects-lab/fxlab-ideas2.js`, on LAB2's tab engine). 47 candidate
effects, three looks each (the crit has three looks for each of the 11 damage types), grouped by category with filter chips, each with a ▶ per
look, its one-line "Used for" and the badge **Lab only (not used yet)**. The effects are `window.IdeasFX2` in `bramblewood-fx-ideas2.js`.
**Not wired:** the file is loaded by the Lab only (`tools/effects-lab/build.py`); `assemble_arena.py` and `arena_app.js` do not know it.
To use one: add the file to the bundle, call `IdeasFX2.<name>(target, {v, ...})` where the moment happens (an `onEvent` or `fxHook` line, as
in `docs/effects-lab-contract.md`), and change its row below and its `add(...)` line in `fxlab-ideas2.js` to "In game: <where>".
`python3 tools/hub/build.py` now rebuilds the Lab first, so the hub shows this tab (its check fails if the tab is missing).

Rules for all of them (as Ideas 10-21): GSAP only, transform and opacity, no CSS filter, no blend mode, no full-screen layer (field and map
looks cover the box they are given), at most 38 overlay nodes alive (`node()` hands back a detached node past that), battle and UI beats 2 s
at most, big moments 3 s at most, one still glyph under reduced motion. Every function takes a node, a list of nodes or a box, honours
`onImpact` / `onDone`, resolves once every node it added is gone, and puts back a card it moved (`clearProps`). No words on screen: glyphs and
numbers only (`bossIntro` shows a name the caller passes, translated).

### What the game already has, and the gaps (audit, 2026-11-11)

- **Libraries:** `docs/effects-inventory-2026-10-15.json` (1041 moments: 957 live, 51 Lab only); `FX.A` to `FX.G` (about 400 functions),
  `SkillFX` (about 110), `UnitFX` (hit styles and skins), `ProcFX` (cracks, crumble, shatter), `WarFX` (16, Lab only), `IdeasFX` (29, Lab only).
- **Skills with no look of their own:** the skill table above lists 39 as "none (a rule or stat with no moment of its own)"; later packages
  left Sequestration (the log), Hoard / Timber / Venom Master / Fletcher / Herbalist (the chip), Majesty, Meld, Lone Wolf, Ghost, Mulligan
  (the log), Encore (a float) and Consecration (the heal float) without a moment of their own.
- **One look for many moments:** every crit shares `critBurst` and the CRIT stamp whatever the damage type; every ordinary unit lands the same way
  whatever it is (`playLandingImpact`: a squash-thud, a ripple on water maps; `SkillFX.summonPortal` for spawns; only dragons, bosses, huge
  units and Skyfall have their own); a unit sent back to the hand just vanishes; buffs and debuffs that stack show
  only a bigger number; the forecast is a pill, never on the field.
- **Nothing yet:** a rainbow after rain, an aurora on cold nights, road progress as a bar, a boss phase beyond the stage chip, a button press
  outside the home menu, a "hand full" warning before the auto-pitch, a notification ping, idle visitors on the board.

### The 47 (all Lab only, not used yet)

| Group | Name | Call | Used for | Looks (v 0 / 1 / 2) | Nearest look in the game |
|---|---|---|---|---|---|
| Skills | Sequestration | `IdeasFX2.sequesterGrab(victim, {from, icons, v})` | Sequestration takes the hit unit's status skills for a turn | a paw grabs the chips / a jar scoops them / they fly home (expire) | none (a log line) |
| Skills | Hoard and Timber | `IdeasFX2.hoardStash(unit, {n, v})` | Hoard N and Timber growing with the stash | acorns heap up / a sack swells with coins / logs stack | none (the chip) |
| Skills | Venom Master, Fletcher, Herbalist | `IdeasFX2.masteryOrbit(unit, {v})` | the "master" passives boosting | vials orbit and dive in / feathers fletch an arrow / leaves | none |
| Skills | Lone Wolf | `IdeasFX2.loneWolfHowl(unit, {v})` | Lone Wolf alone in its row | a moon and howl rings / a lone spotlight / a leaf on the breeze | none (`FX.A.packHowl` is the Pack bonus) |
| Skills | Ghost | `IdeasFX2.ghostDrift(unit, {from, v})` | Ghost: see-through, swings pass through | a sheet rises and sways / a swing passes through / "boo!" with puffs | `FX.A.shadowPass`, `FX.C.deathGhost` (other moments) |
| Skills | Majesty | `IdeasFX2.majestyBow(unit, {foes, v})` | Majesty N: the facing enemies swing weaker | golden rays and the foes bow / a bell and gold rings / a red carpet rolls to them | none |
| Skills | Consecration | `IdeasFX2.exaltedGround(sideUnits, {v})` | Consecration: its side's ground is Exalted | a golden glow under each unit / halos settle / petals and a bell | the ✨ heal float |
| Skills | Encore | `IdeasFX2.encoreCurtain(unit, {v})` | Encore: one more swing | a curtain call with roses / a spotlight and claps / a replay arrow and a second lunge | the "🔁 Encore" float |
| Skills | Meld | `IdeasFX2.meldLink(meldUnits, {v})` | Meld units sharing the grant | beads run between them / puzzle pieces click / rings pulse in turn | none |
| Crits | Crit by damage type | `IdeasFX2.critElement(target, {element, v})` | a crit, in its damage type's colours, glyph and bits (all 11: physical, fire, cold, acid, venomous, decay, magic, water, stone, metal, lightning) | a starburst with the element's glyph / two crossing slashes / three rings and a squash | `critBurst` + CRIT stamp, `FX.A.critSparks` (one look for all) |
| Heal | Heal | `IdeasFX2.healHearts(unit, {v})` | heals (Healing, Heal, Regeneration) | hearts in bubbles / a flower blooms / a plaster slaps on and peels off | `SkillFX.heal`, `healPlus`, the "+N❤" float |
| Heal | Heal from a healer | `IdeasFX2.lifeLink(target, {from, v})` | one unit healing another (Bloom, Herb Refinery, heal actions) | hearts arc over / a green orb hops over / a little cloud rains on it | `SkillFX.bloomPollen` |
| Heal | Shield | `IdeasFX2.shieldBubble(unit, {v})` | Shield gained, Shield breaks | a soap bubble forms / it pops (breaks) / a leaf curls in front | `SkillFX.shieldUp`, `FX.A.shieldFlare` / `shieldShatter` |
| Heal | Cleanse | `IdeasFX2.cleanseWash(unit, {v})` | Cleanse and Cure | a foamy rinse sweeps across / soap bubbles scrub / a sunburst dries the grime | `cleanseVfx` (a rising band), `SkillFX.cure` |
| Arrivals | Birds and flyers | `IdeasFX2.arriveSwoop(unit, {v})` | a Flyer or bird played or summoned | an arc swoop and feathers / a dive from high / a spiral glide | the shared landing; `SkillFX.swoop` is an attack |
| Arrivals | Burrowers | `IdeasFX2.arriveBurrow(unit, {v})` | a digger played or summoned | a mound pops / a tunnel of bumps runs to the slot / a sand swirl | the shared landing |
| Arrivals | Swimmers | `IdeasFX2.arriveSplash(unit, {v})` | a Swimmer, fish or Tide unit arriving | it leaps out of a splash / it floats up in a bubble / a wave carries it in | "Card landing ripple on water" |
| Arrivals | Hatchlings | `IdeasFX2.arriveHatch(unit, {v})` | a Hatchling or egg-laid token arriving | the shell halves fall apart / it hops twice and the top flies off / a popcorn pop | `eggCrackVfx` (the board egg) |
| Arrivals | Insects | `IdeasFX2.arriveSkitter(unit, {v})` | an insect, spider or Swarm unit arriving | a swarm runs together / it lowers on a silk thread / a leaf lifts off it | the shared landing |
| Leaving | Return to hand | `IdeasFX2.returnToHand(unit, {to, v})` | a unit bounced back to its owner's hand | a boing arc / a rewind / a string yanks it down | none (it vanishes) |
| Leaving | Exile | `IdeasFX2.exileFold(unit, {v})` | Exile from the board | it folds into a paper star / a vortex and a lock / it floats off in a bubble | `FX.C.deathExile`, `FX.A.exileWisp` |
| Leaving | Cute death | `IdeasFX2.deathPoof(unit, {v})` | an ordinary death (gentler options: Tutorial, low Effects, tokens) | a poof and a halo / it squashes flat and sees stars / it sinks and a flower grows | the smooth topple (`fallDeathVfx`) |
| Stacks | Buff stacks | `IdeasFX2.buffStack(unit, {n, v})` | a buff stacking again (Inspired, Momentum, Grit, Swarm, Rally) | a chevron tower / an orb per stack in orbit / a corner badge counts up | the gold float and `statPillPulse` |
| Stacks | Debuff stacks | `IdeasFX2.debuffStack(unit, {n, v})` | a debuff stacking again (Weaken, Vulnerable, Scar, Daunt) | chain links hang down / a raincloud grows and drips / rocks pile on and squash it | the debuff float |
| Field | Lane surge | `IdeasFX2.laneSurge(columnCards, {v})` | a column that matters (column skills, Rook's Row, Arrow Slits, Rampart, a lane hit's wind-up) | runway lights / a glowing seam / wind streaks | `#rowMine.turn-glow` (a whole row) |
| Field | Rainbow | `IdeasFX2.fieldRainbow(fieldBox, {v})` | rain stops, Spring Rain ends | a rainbow arc / puddles shine and dry / clouds part and the sun peeks out | `FX.B.rainStartStop` |
| Field | Aurora | `IdeasFX2.fieldAurora(fieldBox, {v})` | night on a cold map (Frigid, tundra, Hail at night) | green ribbons / pink and violet / a quick shimmering curtain | none |
| Field | Field omen | `IdeasFX2.fieldOmen(fieldBox, {v})` | the forecast on the field a round ahead (quake, storm, flood) | pebbles hop and cracks flicker / dark clouds gather / the water rises | `FX.B.forecastPop` (the pill) |
| Map | Road progress | `IdeasFX2.roadProgress(box, {from, to, v})` | progress along the road (fights won, the level track) | a hedgehog walks the bar / flags pop at milestones / lanterns light | `FX.E.trailDraw`, `pawnTrail` |
| Map | Map transition | `IdeasFX2.mapTransition(mapBox, {at, v})` | map to map, into a sub-map and back | a circle wipe / clouds roll over and part / the map folds like paper | the leaf sweep, `inkWash`, the slide |
| Packs | Rarity climb | `IdeasFX2.rarityClimb(card, {rarity, v})` | before a pack card flips | the glow climbs colour by colour / its stars pop / its gem drops in | `FX.D.packTease`, the rarity teases |
| Packs | Shiny | `IdeasFX2.shinyGlint(card, {v})` | a Shiny pull | corner glints / a rainbow ring of dots / a wand tap and rainbow sparks | `FX.D.revealShiny` (a hue sweep) |
| Packs | Legendary | `IdeasFX2.legendaryWings(card, {v})` | a Legendary pull | golden wings unfold / a pillar of light / a ring of stars becomes a crown | `FX.D.revealLegendary` (coins and a crown) |
| Results | Victory cheer | `IdeasFX2.victoryCheer(yourUnits, {v})` | a win, on your units | a wave hop with confetti / balloons / poppers | the Victory toss |
| Results | Defeat droop | `IdeasFX2.defeatDroop(yourUnits, {v})` | a loss, gently | a little raincloud / a white flag / a wilted flower | the scatter, `.wl-dusk` ash |
| Results | Level up | `IdeasFX2.levelUpSpring(card, {level, v})` | a card levelling up (temper, Kibble, a summon's level) | it springs up trailing chevrons / a star climbs steps / balloons lift the number | `SkillFX.levelUp`, `FX.F.accountLevel` |
| Results | Map cleared | `IdeasFX2.mapClearFlag(mapBoxOrNode, {v})` | a whole map cleared | a flag planted / a gold seal stamps down / the sun rises with birds | `FX.E.mapCleared` (a banner) |
| Boss | Boss intro | `IdeasFX2.bossIntro(boss, {box, name, v})` | a boss or raid boss entering | letterbox bars and a name plate / a silhouette whose eyes glint / spotlights lock on | the quake and "BOSS" title, `FX.F.bossRoar` |
| Boss | Boss phase | `IdeasFX2.bossPhase(boss, {phase, v})` | a boss's next phase (Enraged, a raid stage) | a glowing seam and shed bits / rage steam and red pulses / an hourglass flips | the stage-name chip, `FX.F.raidStageChange` |
| UI | Button press | `IdeasFX2.buttonSquish(button, {at, v})` | any button press | a jelly squash and ripple / an ink ring and stars / a confetti pop | `menuBtnClickPop` (home menu only) |
| UI | Lumber lands | `IdeasFX2.lumberGain(pill, {from, n, v})` | Lumber or any resource gained | logs hop onto a woodpile that slides in / an axe chops and a log rolls over / a beaver carries it | `hudPillBing`, `FX.F.resourceGain` |
| UI | Card drawn | `IdeasFX2.cardDraw(handCard, {from, hand, v})` | a card drawn into the hand | a sparkle swish (the hand makes room) / it springs out of the deck / a bird drops it in | `drawFlipVfx` (a face-down flip) |
| UI | Hand full | `IdeasFX2.handFull(handCards, {v})` | the hand is full: the next draw is pitched | they jostle and sweat / a gate shuts / a ghost card puffs away | `animateOverdraw` (after the fact) |
| UI | Something new | `IdeasFX2.notifyPing(button, {v})` | a button or tab with something new | a red dot and ripples / an envelope hops / a bell jingles | the "!" on a map spot |
| UI | Mulligan | `IdeasFX2.mulliganSwap(handCard, {v})` | the opening-hand swap | it slides out and back / a shuffle flip in a spinning arrow / a die tumbles | none (a log line) |
| Idle | Visitor | `IdeasFX2.idleVisitor(card, {v})` | now and then on a calm board or menu (decor, never on a control) | a butterfly lands / a ladybird walks the edge / a leaf drifts and slides off | the map critters (maps only) |
| Idle | Yawn | `IdeasFX2.idleYawn(card, {v})` | a unit that has waited a long time (long Wait, Hibernate) | a stretch and yawn / it nods off and jolts awake / a cat stretch | the idle breathing |

Checks: `tests/lab3-2026-11-11.js` (every look in a fake DOM: resolves, callbacks once, nodes gone, 38 at most, the card put back, reduced
motion one still node) and `tests/e2e/lab3_2026_11_11.py` (every look played in the built Lab at 1366, the first of each at 390, and under
reduced motion: no page error, fewer than 40 overlays on any frame, none left).

## 2026-11-13 (package UI52): four entrances redone, the Codex page turn
- Nest, Codex, Stomping Grounds and Inventory entrances redone (rows below, marked UI52): objects in the middle of a dim instead of full-screen flaps; each at most 0.9 s; Effects Low keeps a 0.4 s take of one or two moving parts; reduced motion, Effects None and the first-visit rule unchanged.
- Codex page turn (`codexLeafTurn`): 760 ms (was 440). Two pages turn about the spine; one page (phone) turns the same two-face leaf about its middle while sliding aside (`.pg-leaf-mid`, `pgMidFwd` / `pgMidBack`), so the new page comes round with the old one (was a fold to edge-on, then the new page).
- Check: `tests/ui52-2026-11-13.js`; contact sheets `docs/screens/ui52/`.

## 2026-11-13 (package UIFX1): places you walk into
Owner 00:03: "tent opening for shop ... immersion". Each place screen has one entrance, `BramblewoodPlaces.enter(tab, el, opts)` → Promise
(`bramblewood-ui-places.js`), called by one line in `switchTab` on a real arrival (not a redraw, not a page load): the full take the first time a session, then the short take. It replaces the page turn on
that screen. A tap, a key or the wheel skips it; one layer at z-index 590 (under dialogs and toasts), Web Animations on transform and opacity
only, every node, timer and listener removed at the end. Effects Low: the short take (one or two moving parts, about 0.4 s, no light, no
particles, no ambience). Effects None: nothing. Reduced motion: a 180 ms fade of the screen.

| Lab id | Place | Entrance (Medium and High) | While open (Medium and High) | Sound (existing cues) |
|---|---|---|---|---|
| ✅ `place-shop` | Shop | 0.82 s: indigo-and-canvas tent flaps (the cart awning's stripes, a stitched hem, wooden toggles) part from a seam of light and tie back; lantern light and 12 dust motes spill out; the scalloped valance lifts | the cart's lantern light flickers, 5 dust specks rise in it, the awning stirs | `bushRustle`, then `pitchChime` (the bell) |
| ✅ `place-premium` | Premium shop (its place on the strip since UI52, `.is-premium-shop`) | 0.88 s: a gilded pavilion: plum velvet drapes with gold braid and fringe sweep up and aside, the Gold Leaf crest glints and unclasps, gold rays turn behind, 14 gold leaves fall | a warm gold light, a gold leaf drifting down now and then | `rareRise`, `crystalTing` ×2 (a fourth apart) |
| ✅ `place-nest` | Nest | 0.82 s (UI52): an egg sits in the nest's hollow (the seeded twig SVG, cut round, on a warm dim); it wobbles, cracks, its top flies off in a burst of warm light, 10 tufts of down puff out | down drifts past the edges now and then | `featherFlutter`, `shellCrackTone` |
| ✅ `place-codex` | Codex (not the Forge) | 0.90 s (UI52, no full-screen flip): the closed book in the middle of a dim (leather, gold rule, medallion) opens on its spine and slides so the spine ends in the middle; the marbled flyleaf shows, then one page turns on the book; dust off the spine | a slanting shaft of library light with 6 dust specks (one fixed layer) | `pageTurn` ×2 |
| ✅ `place-deck` | Camp | 0.86 s: the red tent door rolls up on its roll, its two ties shorten as it climbs, the campfire glows and 10 embers rise | the campfire glow breathes along the floor, embers rise | `mapUnroll`, `woodKnock` |
| ✅ `place-stomp` | Stomping Grounds | 0.82 s (UI52): the arena's banded timber gates, hinged at the screen's sides, swing open toward you and out of sight (no shake, nothing left over); a blade of sunlight, 10 puffs of sand dust | (the page's own dust) | `woodKnock`, `bowCreak`, `leaderSlam` |
| ✅ `place-inventory` | Inventory | 0.76 s (UI52): a stitched satchel pops up in the middle of a dim, its buckled flap flips open over the top and six of your things (🧪 🍞 🗝️ 🪵 💎 🃏) hop out | — | `shelfPick`, `pickup` |

The ambience is a few nodes kept as the screen's first child (put back by a MutationObserver when the screen redraws) or, for the Codex, one
fixed layer; CSS keyframes on transform and opacity; gone on any other tab or a fight, hidden by `html[data-fx=low|none]` and reduced motion.
The Forge keeps its own flare (`dressForgePlace`). Lab: group "Places (UIFX1)" (`tools/effects-lab/manifest/places.js`: A the entrance,
B Effects Low, C the ambience). Contact sheets: `docs/screens/uifx1/`. Check: `tests/uifx1-2026-11-13.js`.

## 2026-11-12 (package FX6): High Tide's wave, Bulwark's rise, bugs, the spore puff
All four are cheap by design: one element or a handful of spans (WAAPI, transform and opacity, no per-frame reads), removed when done, nothing running after, no motion under reduced motion.

| Effect | Where | Look | Code |
|---|---|---|---|
| ↩️ High Tide's second layer (replaced 2026-11-16 by FX13's swells, below) | the standing tide scene while the tide is High | one `.tw-wave` over the settled water: the tide's blue wash, a breaking crest (long back, curled lip) with the same soft white crest line, drifting 9 s a tile; fades and rises in after the tide arrives; still on Low effects / reduced motion, gone on None | `.tw-wave` in `arena_template.html`, `syncTideScene` |
| ✅ Bulwark: walls rise | spawn `kind:'bulwark'` | the Log Wall is revealed bottom-up behind a clip while it lifts 34 px into its slot, dust at its foot, a hammer-knock cue (`constructTone`, cue 40); no flight from the card, no summon portal; reduced motion / Low: a fade | `riseUpFx`, renderBoard `riseUp` branch, origin kind `rise` |
| ✅ Swarm, Spawn on death: bugs | Swarm hit; spawn `cause:'onDeathSpawn'` | 9-10 small bug silhouettes scatter from the unit, crawl through two turns, fade by 0.9 s; the game's Swarm now uses this instead of the 26-bug steered cloud (`SkillFX.swarm` stays in the Lab) | `bugCrawlVfx` |
| ✅ Spore puff | Spore Cloud's sleep tick (`statusFx` `field:'sporeCloud'`); a Puffball Bombardier's hit | five dark lime-green puffs billow up off the card and thin out in under 1 s; reduced motion: one soft fade | `sporePuffVfx(el)` (reusable) |

Lab entries: `tools/effects-lab/manifest/fx6.js` (variant key `FX6`). Check: `tests/fx6-2026-11-12.js`.

## 2026-11-12 (package FX7): seven skill proposals, and the Lab errors (Lab only, not wired into fights)
Owner 23:22: "Build more effects for me to see related to the kind of effects we are doing!" Each skill below had no look of its own. All seven are built like FX6's: one host over the card (`fx7Run` on `fxHostAt`), a few spans, WAAPI on transform and opacity, gone by about 1 s, the host removes itself. Effects Medium and up: the full effect; Low and reduced motion: one still piece that only fades; None: nothing. Wiring a fight later is one call per effect (`xVfx(boardCardEl(uid))`). Sound: the Lab borrows existing cues (`buzz`, `reflectTone`, `momentumTone`); new cues are TBC if the owner picks these.

| Skill | Call | Look | Spans |
|---|---|---|---|
| Rabid (hits add Poison) | `rabidFrothVfx(el)` | pale green froth bubbles pop off the card, a red rage glow pulses at the edge | 8 |
| Spiteful (answers a hit) | `spiteBristleVfx(el)` | dark red thorns snap out of the card edge and straight back | 9 |
| Rock-solid (+2/+2 per Stone) | `rockSolidVfx(el)` | stone-coloured rim, pebbles bounce down the card and settle, a dust ring at its foot | 7 |
| Iron-will (+3/+3 per Metal) | `ironWillVfx(el)` | a steel sheen sweeps across, leaving a cold steel rim | 2 |
| Haste / Speed | `hasteStreakVfx(el)` | six thin lines streak past, down on the enemy row, up on ours | 7 |
| True Sight (Keen Eye) | `trueSightVfx(el)` | an eye opens over the card, looks left and right, closes; a gold ring marks the find | 3 |
| Heavy Metal (+ore) | `oreClangVfx(el)` | three steel nuggets pop off the card with a metal-blue ring | 4 |

Lab: `tools/effects-lab/manifest/fx7.js`, area "FX7 proposals" (ids `fx7-*`). Check: `tests/fx7-2026-11-12.js`.

**Lab errors fixed (same package).** Entries built 10-21 to 10-23 threw because the functions they call were never copied into the Lab (`tools/effects-lab/fx-src-extra.txt`), or called helpers and tables that those functions need in turn (`escapeHtml`, `iconHTML`, `ICON_ART` after `SKILL_ICON_HTML`, `DEATH_TONES`, `BURN_MASKS`, `animMs`, `en2Layer`, `pl2BrambleTile` ...); `LEADER_THRONE_WAIT_MS` is shimmed in `manifest/_game.js`. The Lab also refused every variant keyed `FX6`, `I`, `J` or `LAB` (the key had to be one letter A-H), so FX6's own entries, VIS4 / VIS5 and wave 17 never registered; keys may now be a short tag. `tr-token`'s later registration moved the whole entry to the board stage (its A and B variants need the cards stage), and two `castle-hp-number` variants were both `G`. `tests/lab-errors-2026-11-12.py` now plays every variant and fails on any error.
## 2026-11-13 (package UIFX3 "Story"): dialogue as a scene, not a text box
Owner 2026-11-13 00:03: "immersion with dialogue". All in `bramblewood-ui-story.js` (`window.StoryUI`); `playDialogue`, `dialogueDock` and
`showSpeechBubble` call it. The dock stays out of the way: nothing takes a tap, a tap on a typing line completes it and the next tap moves on,
the hide button takes the scene layer away with the conversation. Effects None and reduced motion: the whole line at once, no motion, no
scene layer (sides and nameplates stay); Low: typing, entrance, vignette and letterbox; Medium: + reactions and ambience; High: + the edge
blur behind a story scene. Ambience and blur never run in a live fight; there a boss intro is only two glowing edge lines and the vignette, gone after the first line (nothing covers the hand or the controls).

| Effect | Where | Look | Code |
|---|---|---|---|
| ✅ Speakers arrive | a line whose speaker changed | the portrait rises from below and settles with a small squash; the line slides in from its speaker's side; the first speaker stands left (portrait poking up at the top left), the next one right (portrait poking down at the bottom right, clear of the hide button); the talking line is lit (a ring in the people's colour), the others dim; a nameplate plate in the people's colour (Legion oxblood, river blue, Sunthroat amber, Crimson Wing, Voidfeather violet, road-folk indigo, ember, folk brown, moss, stone); on a phone the other party waits, dimmed, at its corner; cue `storyArrive` (41) | `StoryUI.line` |
| ✅ Typing with a voice | every NPC line | each letter a span with its own `animation-delay` (the box has its final size from the first frame; no per-letter layout or script); 27 ms a letter at Medium, x1.5 Slow, x0.6 Fast (the NPC dialogue setting), a beat after , ; : and a longer one after . ! ? …, squeezed under 4.2 s; `*marked*` words pop, capitalised words inside a sentence are stressed in the speaker's colour (English only); one `babble` syllable a word in the speaker's people's voice (43); a small arrow bobs once the line is written | `StoryUI.line`, `StoryUI.complete` |
| ✅ Reactions | `line.mood`, or read from the line (!, ?, …, HA, CAPITALS) | shout: the portrait jolts and shakes with three surprise lines as the ! is typed; laugh: bobs; whisper: italic, softer ink, the portrait dims and shrinks, slower typing, half the voice; question: a head tilt at the end; trailing off: a droop. Replaces `FX.F.portraitMood` on the dock (retired row `tut-dialogue-portrait`); the faction warning keeps `FX.F.factionWarning` | `REACT` |
| ✅ Letterbox and vignette | `STORY_SCENES`: `scene:'boss'` (boss_banter), `scene:'story'` (outskirts_reveal, scale_trail_finale) | bars close in with a thin edge line (crimson for a boss, gold for a story); a vignette (red for a boss, pulsing once); a story scene also blurs the screen's edges at High; cue `storyLetterbox` (42) | `startLayer` |
| ✅ Ambience | `STORY_SCENES`: `ambient:'fireflies'` (well_m1, cur_m4_glowpool, cur_m8_wisp), `'rain'` (cur_m3_ashcairn), `'embers'` (scale_trail_finale) | 11 fireflies drifting and blinking; two layers of slanted rain under a cool vignette; 12 embers rising. CSS transform and opacity only | `ambientHTML` |
| ✅ Battlefield bubbles | `showSpeechBubble` (barks, chatter, emotes) | a squash-pop pivoting on the tail tip (so it never dips over the card's numbers), the tail wiggles once, a clean lift and fade | `StoryUI.bubble` |

Lab: the group "Story (UIFX3)" (`tools/effects-lab/manifest/story.js`, rows `story-*`); `story-scene` is the demo (a boss intro with
letterbox, two speakers, a shout, a whisper; A a computer's dock, B a phone's). Check: `tests/uifx3-2026-11-13.js`. Frames: `docs/screens/uifx3/`.
## 2026-11-13 (package UIFX2): the world as a journey (map seasons, travel, ambient weather)
Owner 00:03: "season changes when moving from certain maps etc." Every map has a season or biome (`MAP_SEASON` in `bramblewood-ui-world.js`; Maps 0-21 meet all eight). One hook line in `renderConquestSubTab` calls `BramblewoodWorld.arrive(map)` on every map render: a new map travels from the last one, the same map keeps its season in the new frame. Effects None: nothing; Low or reduced motion: the vignette only, at once; Medium: + ambient (8 spans), the change and the travel beat; High: 14 spans.

| Effect | Where | Look | Code |
|---|---|---|---|
| ✅ Season vignette by place | every map render | the game's `.season-veil` now follows the place, not the calendar month: the four season looks plus desert (warm ochre rim), ash (ember-red floor glow, dark rim), coast (aqua rim); none in the dark | `setSeason`, `veilSet` |
| ✅ Season change | moving to a map of another season | ~0.95 s: the vignette crossfades, a wash of the season's colour crosses from the side you came from, and its flourish: petals on a gust over a greening floor (spring), a sun flare and rising heat bands (summer), leaves tumbling as the light turns amber (autumn), the first snow and a frost rim closing in (winter), a sand gust (desert), embers off a glowing floor (ash), a tide line: a foam crest washing up the pane and back with glints (coast), darkness closing in (deep) | `change`, `flourish` |
| ✅ Travel beat | moving between maps (list, edge arrows, swipe) | ≤ 1.15 s: the pane's edges dim, a soft lit route draws in from the side you travel from to where your pawn lands, seven paw prints walk along it (three quiet `pawnStep`s), then it fades as the new season arrives. A side map and its parent zoom (no route). No route while the map's title card is due (the title is the arrival). Any tap, key or wheel finishes it at once and still goes through | `travel`, `road`, `route` |
| ✅ Season ambient | while the map is open | 8-14 small spans on CSS keyframes (transform and opacity only, no canvas, no timers): petals, haze bands and pollen, leaves, snow, sand streaks and a drifting sand haze, embers and ash, sea spray and glints at the coast (the tide itself washes in with the change: the coast art puts the sea on different sides). Placed under the time-of-day tint, so dawn, dusk and night grade it; half the spans where the map's shader or FX.E ambience already shows that weather; gone in a fight | `mountAmb`, `lanes` |

Lab entries: `tools/effects-lab/manifest/world.js`, the group "World (UIFX2)" (ids `map-grand-uifx2-*`: A the change, B the ambient; travel A / B / C). Frames: `docs/screens/uifx2/`, `python3 tools/uifx2_frames.py`. Check: `tests/uifx2-2026-11-13.js` (`--browser` for the real map).
## 2026-11-12 additions: Cinematic (FX8), eleven staged board-wide sequences (in fights since 2026-12-17: AV1-CINE below)

Each is omen, build-up, climax, aftermath in 3-6 s over the fight board: `BramblewoodCinematic.<name>(boardEl, opts)` in `bramblewood-cinematic.js` returns a Promise (with `.skip()` / `.stop()`). A few full-board layers (transform / opacity), at most one particle canvas (freed at the end), the shake on the CSS `translate` property. Low: about 1.6x faster, no canvas, no shake. Reduced motion / Effects None: one still frame, then a fade. A tap skips to the aftermath. Contact sheets: `docs/screens/fx8/<name>-stages.png`. Lab: group "Cinematic (FX8)", variants A full, B Low, C reduced (`tools/effects-lab/manifest/cine.js`). Sound: cues 44-56 in `docs/sfx-cue-sheet.md`. Check: `tests/fx8-2026-11-12.js`.

| Effect | Staging |
|---|---|
| ✅ Meteor | a faint ember high in the sky; the sky darkens; darkness creeps in from the edges; a sudden warm brightness as the burning ball falls; white flash, two shockwave rings, shake, debris, a crater that cools and fades |
| ✅ Eclipse | the sun sharpens; the moon slides across; blue-black dusk; totality with corona, rays and stars; the diamond ring and gold light return |
| ✅ Lightning storm | slate clouds and rain; three flickers, each closer; a held breath; one forked bolt, white-blue flash, scorch and smoke |
| ✅ Tidal wave | the sea draws back, sickly light; a foam-crested wall stands up; it breaks over the board; it drains, leaving a wet sheen |
| ✅ Earthquake fissure | tremor and falling dust; amber-lit cracks run; the ground splits open with a big shake; the chasm closes slowly |
| ✅ Volcanic eruption | smoke and a ground glow; ash and sparks; the blast, a lava fountain and light column; lava rains, the ash cloud thins |
| ✅ Blizzard whiteout | the air chills; wind-blown flakes, fog bands sweep in; whiteout and a gust; hush, frost vignette, ice glints |
| ✅ Aurora blessing | a calm night with stars; curtains of green, teal and violet unfurl and sway; the light pours down as drifting motes; the night lifts |
| ✅ Wildfire sweep | smoke haze, embers blown ahead; a flame front sweeps left to right scorching behind it; a final flare; smoke, embers winking out |
| ✅ Swarm blots out the sun | specks gather into a cloud (one canvas, ~120 flickering wings) over the sun; near-dark sweep across the board; it flies off, sun returns |
| ✅ Stampede | dust trembles on the horizon; nine silhouettes (deer, bison, ram, goat) thunder across right to left with dust and hoofbeats; the dust settles |

## 2026-12-17 (package AV1-CINE): the eleven cinematic sequences in fights, with omens
Wiring: `arena_app.js` block `AV1CINE` (`av1CineOf`, `av1CinePlay`, `av1CineOmenDue`); the runner's short cut and omen: `bramblewood-cinematic.js` (`opts.cut`, `BramblewoodCinematic.omen`). The trigger scan of Maps 0-40: `docs/design/av1cine-log-2026-12-17.md`. Check: `tests/av1cine-2026-12-17.js`; cost: `tests/av1cine-perf-2026-12-17.js`. Pictures (390): `docs/screens/av1cine/omen-lightning-390.webp` (the storm's omen in round 1), `lightning-390.webp`, `meteor-390.webp`, `swarm-390.webp`; desktop `lightning-1366.webp`.
- **When:** once a fight per effect, at the first time its trigger fires; later times keep their own looks. The replay holds the trigger's event until the climax, then shows it (visual only: the card matrix has 0 golden diffs).
- **Length:** the first time a player ever sees an effect, the full sequence (5.8-6.3 s); after that the short cut: from 1 s before the climax at 1.6x (2.0-2.6 s; the climax in 0.6 s). Seen effects follow the account (`bramblewood_cine_seen_v1`, a union).
- **Omen (the forecast principle, F1):** in the turn before a forecastable moment, the sky over the board takes the effect's colour from the top edge, under the cards (z-index -1), with one low cue; it breathes at Medium and High, holds still at Low and under reduced motion, and fades as its sequence takes over. Forecastable: a boss's clock (the turn before its round), an every-round field (round 1), a Meteor at Wait 1. Chance and arrival triggers have no omen (the sequence's own first phase is it).
- **Settings:** Effects None, a hidden tab and 3x speed and up: no sequence, no omen (the outcome only). 1.5x and 2x: the short cut at that speed. Low: FX8's Low (no canvas, no shake). Reduced motion: FX8's still frame, then a fade. A tap skips to the aftermath. Not in raids, co-op, live PvP, the tutorial, the test kit or the Lab fight.

| Effect | Fires on | Where (Maps 0-40) | Omen |
|---|---|---|---|
| ✅ Blizzard | Cold Snap; the first Hail; Absolute Zero | Map 0 Shrike's Vanguard (0-4); Map 22 | Cold Snap's clock; Hail in round 1 |
| ✅ Lightning | a Thunderstorm's first strike | 24 fights, Maps 2, 4, 15, 17, 24, 25 | round 1 |
| ✅ Aurora | the Old Hare's nap; the Lodge Matriarch's mend | Map 2 boss, Map 4 boss | the clock (the mend: when a unit of hers is hurt) |
| ✅ Earthquake | a Landslide; Earthquake | Maps 5, 9, 26; Gorge Wyrm, Thunder Lizard | none |
| ✅ Swarm | the Gannet Queen's dive | Map 5 boss | the clock |
| ✅ Eclipse | the Grotto Keeper's Ink Cloud | side map elite 2-B-4 | the clock |
| ✅ Tidal wave | the Drowned Colossus's Undertow; Tsunami | Map 14 boss; Fathom Leviathan, Sperm Whale Elder | the clock (Undertow) |
| ✅ Wildfire | a Wildfire Front's first sweep | Map 17 (14-6, 14-7), Map 40 (20-8) | round 1 |
| ✅ Stampede | the first Stampede carry-over into the bramble | Map 17 Savanna, Map 25 | none |
| ✅ Eruption | the first Ash Rain; the volcano's Eruption | Maps 39-40; volcano Maps 45, 55 | Ash Rain in round 1 |
| ✅ Meteor | Meteor | Starfall Owl, either side | the Owl at Wait 1 |

## 2026-11-13 (package FX9): the owner's 23:47 notes (dawn, Guardian, Ambush, Graveyard, Sleep, Shell, Dragon, Stampede)
In fights these replace FX.A `ambushStrike` / `shellCrack` / `stampede` and FX.C `dragonArrive` (`fx9PatchFx`, bound once like VIS4's); the Lab keeps the old looks beside them. WAAPI on transform and opacity (the dragon's sway and drop use the CSS `rotate` / `translate` / `scale` properties, so GSAP keeps `transform`); every piece is removed; Effects None: nothing; reduced motion: no travel.

| Note | Where | Look | Code |
|---|---|---|---|
| ✅ #1 Morning (dawn draw) | `dawn` event | the rosy wash peaks at 0.9 (was 1), the decks' flash at brightness 1.4 (was 1.45): 10% less bright | `FX.B.dawnDraw` (bramblewood-fx-b.js) |
| ✅ #5 Guardian only when Ready | a Guardian's state (ENG9 `blockerReady` + not Hibernating / aloft) | the plates show only while it can step in: Waiting, Stunned, Frozen, Asleep, playing dead, Petrified, Bound or Chained fold them in behind the card (`gp-fall`, 0.42 s, opacity + `scale`), Ready swings them back out (`gp-rise`, 0.5 s with a small overshoot); hidden plates are not painted and their sheen loop stops; a rebuilt card still animates the change (state kept per match); None: no animation; reduced motion: a fade | `fx9GuardUp`, `fx9GuardCls` (boardCardHTML), `fx9GuardSync` (updateCardStatusDisplay, updateCardWaitDisplay, the ready event); `.guard-down`, `.gp-rise`, `.gp-fall` |
| ✅ #6 Ambush on the card | hit with `ambush:true` | the same look (shadow, two blinking yellow eyes, dark smoke, a dark slash at the struck unit) drawn inside the ambusher's card, and its pip's echo rings too, so a camera pan or zoom carries every piece | `fx9AmbushVfx`, `ambushEcho`, `fx9CardHost` |
| ✅ #6 The same flaw, fixed | any effect on `fxHostAt` | its host sits in the camera layer (`#battlefieldInner`, counter-scaled so its px stay screen px) when its card is on the board, and moves to the new layer at the round-end redraw: FX6 (Bulwark dust, bugs, spore puff), FX7 proposals, Bloom's copy, Wash's push-back, the comet strike, Scorch's sweep, the ground boil, a raid smack, an item landing, the upkeep numbers that wait for the board to settle (`floatText` → `afterSettle`) and a Bloom copy's number | `fxHostAt` → `fx9CamHost`; renderMatchUI `keptFx` |
| ✅ #7 Graveyard | your pitch (tap or drop) | the card flies from where you let it go (a drop: a short hop) or from its place in the hand (a tap) in an arc, shrinking into the pile and sinking in; the pile bumps and the gain and callout come as it lands (UI16's Auto flight, now for every pitch of yours); reduced motion / None: the gain only | `discardCardByUid(uid, at)` → `ui16PitchToGrave` |
| ✅ #8 Sleep | while Asleep | three light-blue Zs (dark edge, a soft glow, 15-23 px) drift out of the card's top-right corner, growing and turning, on a 3.6 s loop; waking fades them; Low and reduced motion: two still Zs; None: one. Replaces the 💤 bobbing in the middle under a drop-shadow filter | `FX9_ZZZ_HTML`, `fx9ZzzSync`; `.fx9-zzz` |
| ✅ #14 Shell breaks | `statusFx shellDown` | a tortoise carapace (three vertebral and six costal scutes with growth rings, a ring of marginal scutes) settles over the card, cracks along its seams, and its nine plates fall away turning; a crack-and-clatter cue (`shellCrackTone`, cue 57); Low / reduced motion: the whole shell fades in and out | `FX9_SHELL`, `fx9ShellBreakVfx` |
| ✅ #15 Dragon arrives | play of a Dragon | each spawn takes the next of four flights (left to right, right to left, a diagonal dive that ends on its slot, a sweep from the far side toward you, growing): the board dims a little, a top-down wing shadow (soft edge drawn into the image, wings beating) passes over it, the cards near its path sway in its wind, a low gust (`dragonGust`, cue 58), then the dragon drops into its slot from the way it came, squashes, dust at its feet, a quake at High. Was a blurred 🐉 emoji over a multiply layer, always left to right | `FX9_DRAGON_SVG`, `fx9DragonArrive` |
| ✅ #17 Stampede | `overwhelmHQ` | the dust cloud and cloven hoof prints run straight ahead from the killer's column to the opposing bramble's Health bar (not its centre) and burst against it; the bar jolts | `fx9StampedeVfx` |

**Still fixed on the page (the same flaw, not moved in FX9):** the FX.A-F module overlays (`layer()` on `<body>`: hit sparks, skill marks, deaths...), SkillFX projectiles and arcs, `en2Layer` effects (boomerang, dust rings), `devilPulse` (Penance, Blood Tithe), `UnitFX.guardBreak`. Most are beats under 0.8 s that start after the follow pan has moved; a real fix is to give each module's `layer()` the camera layer as its host, one module at a time.

Cost (`tests/fx9-perf-2026-11-13.js`, six units, 2.5 s window, medians of 3, box loaded by other runs): see the CHANGELOG entry. Lab: `tools/effects-lab/manifest/fx9.js` (variant keys `FX9`, `FX9A`-`FX9D`, `FX9P`, `FX9S` on the inventory ids: `wt-dawn-draw`, `atk-guardian-redirect`, `atk-ambush`, `atk-swarm` (the camera pan), `ui-pitch`, `st-sleep-active`, `sk-shell-down`, `sum-dragon`, `atk-overwhelm-hq`). Frames in a real fight: `docs/screens/fx9/` (`tests/e2e/fx9_2026_11_13.py`). Check: `tests/fx9-2026-11-13.js`.

## 2026-11-13 (package FX10): ten skill looks for the moments players see most (wired into fights)
Owner 00:03: "interesting vfx to improve our general UI experience and also skills." **How they were picked:** the reference fights of every road fight on Maps 0-20 (298 fights, events recorded), each event fired through `renderVfxForEvent` in a real fight and what it draws recorded; ranked by events a fight among those that drew only a floating word, nothing, or a look shared with another mechanic. Already covered and left alone: Thaw (`FX.B.thawDrip`), Charge (`FX.A.chargeRelease`), Siege (`FX.A.siegeRam`), Headwind, Reload, Explode, Devour, Shield soak, the Wet / Dry floats (hidden on purpose, FIX9).

| # | Skill (event) | Events a fight (maps) | Before | FX10 look | Cue |
|---|---|---|---|---|---|
| 1 | Avalanche (`statusFx avalancheWait`, +1 Wait) | 2.32 (8) | "🏔️ +1 Wait" | ✅ `SkillFX.snowBury`: a heap of snow lands on the card's top edge with a squash, powder puffs off both sides, three clumps slide down and drop off, the heap melts away | 59 `snowThump`, once an avalanche |
| 2 | Ignite (`statusFx en20Ignite`) | 1.05 (3) | "🔥 Burning" | ✅ `igniteFlare`: a spark lands at the card's foot, a line of flame runs out both ways and licks up, a warm rim | 60 `igniteWhoosh` |
| 3 | Burn's tick (`burnTick`) | 0.75 (3) | "🔥N" | ✅ `burnLick`: soot climbs the lower half, three tongues of flame flick up, embers drift off | 61 `burnCrackle` |
| 4 | A once-only skill is spent (`skillSpent`: Delivery, Rocket, Fireball, On Ready triggers…) | 0.60 (13) | nothing | ✅ `spentPuff`: the skill's chip (else the skill strip) gives a last gold flash and goes out in grey smoke | 62 `spentPuff` |
| 5 | Brood (`spawn` kind `brood`) | 0.29 (4) | the shared summon ring | ✅ `broodDrop`: a silk thread runs from the mother to the token, an egg sac slides down it, wobbles and splits, two spiderlings scurry off (the ring no longer plays for Brood) | 63 `silkDrop` (was the spawn buzz) |
| 6 | Confuse (`statusFx confuse`) | 0.23 (4) | the Stun orbit with a ❓, Blind's tone | ✅ `confuseSpin`: question marks and notes loop around the card's head on a lopsided ring, every other one the other way (out of `STATUS_ORBIT`) | 64 `confuseWarble` |
| 7 | Carrion (`statusFx carrion`) | 0.21 (1) | "🦴 +N" | ✅ `carrionFeed`: pale wisps rise from where the fallen unit was, curl in and sink into the feeder, a dark red rim | 65 `carrionCaw` |
| 8 | Delivery (a resource gain with `cause:'delivery'`) | 0.20 (5; the cards are on 13) | the shared log arc | ✅ `deliveryCrate`: a crate drops onto the card, bounces, the lid pops off with straw; the logs then leave the crate (the arc waits 380 ms) | 66 `crateThunk` |
| 9 | Skitter (`statusFx skitter`) | 0.10 (1) | "🐾 Skitter" | ✅ `skitterDash`: tiny footprints scurry in a zig-zag along the card's foot, three dashes streak past | 67 `skitterPatter` |
| 10 | Thanatosis (`statusFx thanatosis`) | 0.04 (3) | "😵" | ✅ `playDead`: a grey hush, two crossed-out eyes, a little ghost floats out, looks both ways and slips back in | 68 `playDeadFlop` |

**Build:** `SkillFX.<name>(el, o)` in `bramblewood-skillfx.js` (`f10Run`): one host over the card, at most 8 spans, WAAPI on transform and opacity, no filter or blend mode, nothing read per frame, gone by 1.15 s. In a fight `fx10Vfx` (arena_app.js, one line in `renderVfxForEvent`) starts each look on the next frame (after the event's floats have read their boxes), reads the card's box once, puts the host in the camera layer (`fxHostAt`) and passes `o.host`, `o.rect`, `o.speed`, `o.calm`; nothing waits for it, so fights are unchanged. Speed: shortened with the fight speed up to 3x; at 4x and 5x, Effects Low and reduced motion one still piece only fades; Effects None draws nothing (the cue still plays); nothing starts in a hidden tab.

**Cost** (`node tests/fx10-perf-2026-11-13.js --micro`, the seeded 5-3 fight, medians of 7-9, 2-core box with a balance sim running): building a look 0.8-1.6 ms and the style / layout its pieces add 0.5-1.0 ms at 1x (1.3-2.4 ms in all); at 4x CPU 1.1-7.7 ms (medians of 9, load average about 7). A / B against the build before (`--ab`, 1.5 s windows, 3 interleaved runs): the event's synchronous work is unchanged (0.4-2 ms, as before), no task over 16.7 ms added at 1x.

**Next candidates** (same audit): Grit (Esprit's aura reused, 0.14 a fight), Spawn on death (the bugs or the ring), Hibernate (a tint), Foraging's berry eaten, the Windfall field's Lumber (nothing drawn, 3.3 a fight on 5 maps, a field rather than a skill).

Lab: group "FX10" (`tools/effects-lab/manifest/fx10.js`, ids `fun-fx10-*`; A the full look, B Effects Low / reduced motion / 4x). Contact sheet: `docs/art/fx10-sheet.png` (`python3 tests/e2e/fx10_2026_11_13.py`, which also checks the camera layer, the piece count, Low / 4x / None and that Brood and Confuse lost their shared looks). Check: `tests/fx10-2026-11-13.js`.

## 2026-11-19 (package VFX2): battle effects on the Release 1.0 path (wired into fights)
Re-checked in play from frame strips (`tools/vfx2_strips_2026_11_19.js`, `docs/release/vfx2/`). Lab: key V2 (`tools/effects-lab/manifest/vfx2.js`).

| Moment | Look | Function | Status |
|---|---|---|---|
| Shield breaks (`sk-shield-break`) | VIS4's glass panes, then a bright ring, hex shards and glints; `SoundKit.iceShatter` (the unit's break was silent) | `FX.A.shieldBurst` | ✅ live |
| Shield soaks (`sk-shield-soak`) | unchanged look (VIS4 rectangle and ripple), now with `SoundKit.shield` | — | ✅ live |
| Bleed applied (`st-bleed-apply`) | the gash, then seven bigger outlined drops that run down the card | `FX.B.bleedApply` | ✅ live |
| Player Stun, the skipped turn (`sk-stun-player`) | as the stunned side's turn opens, a frosted clock over your hand (or the enemy castle) races and jams; ice chips, a frost wash, `freezeChime`. The bell still tolls when the stun lands | `FX.A.frozenClock`, `fxHook('turnSkipped', side)` | ✅ live (no 1.0 card has Player Stun) |
| Mind Control (`sk-mind-control`) | the unit is redrawn on the caster's row (in a replay it stayed on the enemy row until round end), then a tether and swirl, an arc flight that flips it from violet to its new side's colour, a landing ring; `confuseWarble`. The doubled `SkillFX.mindWave` is gone; `FX.A.puppetStrings` stays in the Lab | `vfx2MindControlRows`, `FX.A.mindFlip` | ✅ live (no 1.0 card has Mind Control) |
| Exiled death (`sk-exile-board`) | the banish swirl: a violet rift, the card spirals in, the rift seals in a ring, a candle Echo (Marsh Wisp Map 6, Ashbone Ghoul Map 20, a Nullify kill). The grey fold (A) and the rift fold (B) stay in the Lab | `FX.C.deathExile_C` | ✅ live |
| Tutorial first-deck window, level-up (`meta-account-level`) | on REL3's `bw-moment` (up), a gold ring fills round the ⭐ Level chip, flashes and throws coins; `unlockChime` | `FX.F.momentRing` | ✅ live |
| Tutorial win, Claim Rewards (`res-tutorial-result`) | gold coins pop out of the button and fall; `coinRegister` | `FX.F.coinBurst`, `fxHook('claimBurst', btn)` | ✅ live |

Already good when re-checked (inventory text was stale): Poison applied (glop, ooze, bubbles), Explode (`FX.A.creeperBurst`), the ranged missile per damage type (`FX.A.missile`), the magic / water / true battlefield light (`FX.A.ensureLights` fills `LIGHT_COLORS`).

## 2026-11-18 (package FXAUD2): the audit's fix list (sound, text, guardrails)
Spec `docs/perf/fxaud1-2026-11-18.md` ("Fix list by file"). Code: `arena_app.js` (SoundKit cue list, `sk1Vfx`, `w2SkillVfx`, `dnMarkSoundKey`), `bramblewood-skillfx.js` (`quiet()`), `bramblewood-fx-h.js` (`powder1Event`), `arena_template.html` (`.elite-polish::after`). Lab: `tools/effects-lab/manifest/h.js` (`sk-rend-enfeeble`, `sk-weaken-axe`; the sound grid lists every new cue). Check: `tests/fxaud2-2026-11-18.js`, browser gates `tests/e2e/fxaud2_gates.py`.

| Date | Moment (event) | Look | Cue | Status |
|---|---|---|---|---|
| 2026-11-18 | Rend (`statusFx` rend) / the doubled hit (`vulnHit`) | "💔 Vulnerable"; "💔 ×2" | `rendMarkTone` (low, hard chop), then `vulnTick`; the hit's number plays `markWeak` (it played `markShocked`) | live |
| 2026-11-18 | Enfeeble (`enfeeble`) / a swing at half (`feebleHit`) | "🪶 Feeble"; "🪶 ×½" | `enfeebleTone` (thin, falling), then `feebleTick`; the hit plays `markFeeble` (it played the armour ting) | live |
| 2026-11-18 | Weaken (`statusFx` weaken) | float "🪓 −N⚔" (it shared 💔 with Vulnerable), the drain look | `weakenTone` (a sapping drop; Corrode keeps `corrodeTone`) | live |
| 2026-11-18 | Chilli, Coffee, Wilting, Taunt, Shed, Thaw, Prayer, Recoil, unit Shield, Stun Player, Curse tick, Strangle tick | unchanged | `chilliTone`, `coffeeTone`, `wiltTone`, `tauntTone`, `shedTone`, `thawTone`, `prayerTone`, `recoilTone`, `shieldTone`, `stunPlayerTone`, `curseTickTone`, `strangleTone` (each was silent) | live |
| 2026-11-18 | `fireHitReady`, `sequester`, `sequesterEnd` / `sequesterBack`, `triggerCapped` (the engine sent them, the client had no handler) | a float each: "🔥 +N", "🫳 −n / +n", "↩️", "🔁⛔" | `swipeTone` on `sequester` | live |
| 2026-11-18 | Underwater Currents (`awash` tick, `wave` {awash}) | log and floats read "Underwater Currents", not "Wave"; Armourer's log line says what it did | none new | live |

Levels: `rallyHorn` gain 0.11 → 0.06; `exposeTone`, `corrodeTone`, `splash` +4 dB; `shellCrackTone`, `iceShatter`, `burnCrackle` peaks down. Guardrails: `SkillFX.fireball` / `meteor`, the poison bubbles, the bloom petals and the crater scorch draw nothing at Effects None or in a hidden tab (number, shake and cue stay); an HP-only `namedBuff` skips its aura below Medium; Paralysis Powder keeps its cue at Effects None and reduced motion; the elite glint stops and loses its blend layer in a fight; music and ambience suspend the audio context while hidden; the Home tip ticker and the Energy HUD wait while a fight is up.

## 2026-11-18 (package ENG51): Water Bolt, the blue bolt
Owner 11-17 17:32 ("Archer Fish's Water Bolt is in Map 21+"). Code: `bramblewood-fx-h.js` section 5 (`BOLT14.water`, `BOLT_HIT.water`, the `fxh-pj.water` / `fxh-dot.water` / `fxh-flare.water` styles); `ninthPassVfx` in `arena_app.js` hands the bolt's element on as for the other bolts. Lab: `tools/effects-lab/manifest/h.js` (`atk-bolt-water`).

| Date | Skill / moment (event) | Look | Cue | Status |
|---|---|---|---|---|
| 2026-11-18 | Water Bolt (`bolt` element `water`, key `waterBolt`, then its hit and `statusFx` en20Soak) | the FX14 bolt in blue: a clear droplet with a short mist tail, drips falling off it in flight; a blue splash ring, a crown of droplets thrown up and falling back, a small knock; then the existing Wet counter float | SoundKit's own `splash` (the spit itself keeps `launch`) | live (Low and up; under reduced motion the old glob, in blue: `SkillFX.BOLT_LOOK.water`) |

## 2026-11-17 (package ENG50): Paralysis Powder, the token statuses, Grant
Owner 11-17 23:14 / 23:36 (OWN-1117-2, REDESIGN3-1). Code: `bramblewood-fx-h.js` section 6 (`PWD.paralysis`, the `sporePuff` cue's crackle); `sk1Vfx`, `sk1StatusBadges` and `sk1LogText` in `arena_app.js` (the token marks reuse Exploit's float style and `exposeTone`). Lab: `tools/effects-lab/manifest/h.js` (`sk-paralysis-powder`). Check: `tests/eng50-2026-11-17.js`.

| Date | Skill / moment (event) | Look | Cue | Status |
|---|---|---|---|---|
| 2026-11-17 | Paralysis Powder (`powder` element `paralysis`, then `statusFx` stunOnHit `powder:true`) | Sleeping Powder's drift in yellow, a pale gold cloud and a few sparks; then the existing Stun mark (shake, "💫 Stunned!") | `sporePuff` (a dry crackle) | live (Low and up) |
| 2026-11-17 | Vulnerable / Feeble tokens given (`statusFx` rend / enfeeble) and used (vulnHit / feebleHit) | a float ("💔 Vulnerable", "🪶 Feeble"; "💔 ×2", "🪶 ×½" as one is used) and a 💔 / 🪶 badge with the count; the damage number's 💢 mark on a doubled hit | `exposeTone` | live |
| 2026-11-17 | Grant (`statusFx` grant) | "🎁 <skill>" floats on the unit, as Grant {skill} N's | `rallyTone` | live |

## 2026-12-19 (package POWDER2): a puff at each of the three in front
Owner 12-19 02:58: "Powder attacks btw, are different from bolts - they attack surrounding enemies. (aka front 3)". The engine sends one `powder` event a target (the one facing it first, then left, right), each with `front3` 0 / 1 / 2 (absent for the lone puff at the nearest). The app plays each as POWDER1's puff, one 0.62 s beat after another (`delayForEvent`); a `front3` 1 / 2 event at a 0 ms beat would puff the three at once (an `arena_app.js` change, not made here). Check: `tests/powder2-2026-12-19.js`.

## 2026-11-17 (package POWDER1): the powders' spore puff
Owner 11-17 17:32 (OWN-1117-1): "Status Powder: Start with Sleeping Powder and Poison Powder for now. Powders would be Speed -1 actions." Code: section 6 of `bramblewood-fx-h.js` (`FX.H.powderPuff`, `powder1Event` from `FX.H.onEvent`); the engine's `powder` event (`fireShotsOf`), a 0.62 s beat in `delayForEvent` and a log line in `arena_app.js`. Transform / opacity only, no filter or blend mode; reduced motion and Effects None draw nothing (the status mark still shows). Lab: `tools/effects-lab/manifest/h.js` (`sk-sleep-powder`, `sk-poison-powder`). Check: `tests/powder1-2026-11-17.js`.

| Date | Skill / moment (event) | Look | Cue | Status |
|---|---|---|---|---|
| 2026-11-17 | Sleeping Powder (`powder` element `sleep`, then `statusFx` sleep) | `FX.H.powderPuff`: the shooter squashes, nine lavender spores wobble across on a loose arc (0.56 s, softer and slower than a bolt) and bloom into a soft cloud on the target, three z's rise | `sporePuff` (drowsy falling notes) | live (Low and up) |
| 2026-11-17 | Poison Powder (`powder` element `poison`, then `statusFx` poison) | the same drift in green, a sickly green cloud and venom drips (not the Poison Bolt's purple droplet) | `sporePuff` (a low bubble) | live (Low and up) |
| 2026-11-17 | A powder dodged (`evaded` after a `powder`) | the drift thins out beside the target, no bloom | — | live |

## 2026-11-17 (package FX14): the bolts and arrows redrawn, the resource skills
Owner 11-16 23:53: "More effects etc. The bolt as is, isn't so nice looking. The arrows — blood etc — do they look nice? etc etc". Code: section 5 of `bramblewood-fx-h.js` (`FX.H.boltShot`, `shockBolt`, `arrowShot`, `volleyLoose`, `forestryLog`, `coinFlip`, `plunderCoins`, `anvilSpark`, `pearlGlint`, `oreChip`; events in `fx14Event`, the `fieldRes` hook). Called by `ninthPassVfx` (bolts) and the ranged hit (arrows) in `arena_app.js` with the impact times they already had; transform / opacity only, no filter or blend mode; Effects None and reduced motion keep the old looks. Lab: `tools/effects-lab/manifest/h.js` (FX14 variants). Shots: `docs/screens/fx14/`. Check: `tests/fx14-2026-11-17.js`.

| Date | Skill / moment (event) | Look | Cue | Status |
|---|---|---|---|---|
| 2026-11-17 | Bolts (`bolt`: Fire / Acid / Poison / Ice Bolt) | `FX.H.boltShot`: the shooter squashes and the shot swells in its mouth for the last 0.26 s, then a 0.33 s flight (was a 1.1 s lob of one glob for every element). Fire: a tumbling ember with a flame tail and a heat trail, a small burst of sparks. Ice: a frosted shard flying point first, a frost trail, it shatters into shards and flakes. Acid: a wobbling green glob dripping, a splash ring and a sizzle of bubbles. Poison: a purple droplet trailing fumes, a puff of purple smoke | `boltFire`, `boltIce`, `boltAcid`, `boltPoison` (after `launch`) | live (Low and up) |
| 2026-11-17 | Spitfire (`bolt` key `spitfire`) | three small flame blobs in a fast stream (0.24 s), a small flare | `spitfire` | live |
| 2026-11-17 | Shock Bolt (`bolt` shock, then its hit) | the game's bolt stays; `FX.H.shockBolt` adds a crackle round the shooter as it charges and a fork where it lands (three jagged branches, two twigs, a flash, sparks) | the game's shock tone | live |
| 2026-11-17 | A bolt dodged (`evaded` after a `bolt`) | the spit sails past the target, no splash (it splatted on the target anyway) | — | live |
| 2026-11-17 | Arrows (`arrow`, then its hit): Arrow, Arrow (Flaming), Ice Arrow, Twin Shot, Volley, Archer, Snipe | `FX.H.arrowShot`: a bow appears at the shooter's front, the fletched arrow is drawn back (the shooter leans back), loosed with a ring, 0.38 s on an arc (was 0.26 s, as quick as a bolt; `arrowFlightMs`, still inside the 760 ms beat); a level shot arcs up, a near-vertical one bows a little aside and swells as if rising toward you; it sticks and quivers, the target is knocked back, splinters fly. Flaming: orange fletching, a flame on the tip, rising embers, a fire burst. Ice: icy head, frost trail and flakes, a crystal pop. – bleed: dark red fletching, a serrated head, a red streak, a small slash and drops of blood. – poison: green fletching, a dripping head, a drip trail, a green puff. Twin Shot: the bow stays up for the second, each arcs its own way. Volley: five arrows fan up into the sky (`volleyLoose`), each hit plunges onto its target from above. Archer: a bigger bow, blue fletching, a glint before the loose. A dodge: it sails past and skids into the dust (it struck the target anyway). Bola, Lasso and the Stonedrop Vulture's stone keep their looks. FX.A's ice tint (a hue-rotate filter) and arrow rain no longer play | `bowDraw` / `arrowLoose` / `arrowThunk` as before; `crystalPop`, `arrowSlash`, `venomPuff` | live (Low and up; the loose Medium and up) |
| 2026-11-17 | Forestry (`lumber` cause `forestry`) | `FX.H.forestryLog`: a log pops out of the card and tumbles end over end into the Lumber pill (up to 3), wood chips as it lands; the generic Lumber arc skips it | `logTumble` | live (Medium and up) |
| 2026-11-17 | Prospecting, Delivery {Gold} (`gold`), Barter paying | `FX.H.coinFlip`: a coin flips up with a glint and drops into the Gold pill; Barter (Gold going down with a Barter unit on the board, no Plunder just before): a coin flips out of the Gold pill | `coinFlip` | live |
| 2026-11-17 | Plunder (`sk2` plunder) | `FX.H.plunderCoins`: coins flip out of the robbed side's Gold pill (or bramble) into the plunderer (the 🪙 glyph projectile stays below Medium) | the game's `coin` | live |
| 2026-11-17 | Masonry / Refining (`stone` / `metal` from their turn trigger) | `FX.H.anvilSpark`: a little anvil drops onto the card, two strikes of sparks, the Stone (or a glowing Metal nugget that cools) hops off | `anvilTink` | live |
| 2026-11-17 | Pearls (`pearl`; Pearls paying) | `FX.H.pearlGlint`: a pearl rolls up to the Pearl pill and a glint turns over it; spent, it rises out of the pill and glints | `pearlChime` | live |
| 2026-11-17 | Quarrying / Mining (`stone` cause `quarrying`, `metal` cause `mining`) | `FX.H.oreChip`: a chip of stone (or ore) knocks off the card with grit and hops into its pill | `pickChip` | live |

## 2026-11-16 (package FX13): High Tide's swells, the foam crest
Owner 20:20 (a fight under High Tide): "The high tide looks a bit ugly. The waves aren't even connected. And they don't resemble the foamy colour at the top of waves. Anyway, they should disappear off at the top."

| Date | Effect | Where | Look | Code |
|---|---|---|---|---|
| 2026-11-16 | ✅ High Tide's swells | the standing tide scene while the tide is High (`.tide-scene[data-k="high"]`) | three swells, each ONE continuous crest path across the whole board (sharp crests, broad troughs, every other crest lower): a cream foam line with a soft halo and a bubbly top edge, foam bubbles trailing down a deeper teal-blue face. They rise from the bottom and fade out at the board's top (a mask), a new one every 3.5 s, each drifting sideways (seamless loop). Fade in / out with the tide in 0.9 s. Transform / opacity only, delays from the clock so a redraw resumes them; Effects Low holds them still, None leaves them out, reduced motion shows one still frame | `FX.B.tideSwellHTML` (bramblewood-fx-b.js), put in the scene by `syncTideScene` (`tideSwellHTML`); replaces FX6's `.tw-wave` |
| 2026-11-16 | ✅ The water's front edge (Flood rising, the Ebb band) | `.tw-edge`, `.tw-edge-b` | the same cream foam crest and bubbles over a teal face, ending in the water's own blue; the Pixel style keeps its stepped edge | `edgeTileURL` (bramblewood-fx-b.js, CSS `tideSwell`) |

Lab: `tools/effects-lab/manifest/fx13.js` (`wt-tide-high` FX13 settled, RISE from Ebb; `wt-tide-ebb` FX13). Shots: `docs/screens/fx13/`. Check: `tests/fx13-2026-11-16.js`.

## 2026-11-16 (package FX12): no two effects for one event
Rule: effects never play together. FX11 left Remember with two looks; FX12 scanned every `onEvent` in `bramblewood-fx-a.js` to `-h.js` (case labels and `kind` / `field` / `reason` tests) for an event drawn by two modules. Kept one look per event, stopped the other from firing (the function and its Lab demo stay; the inventory entry is `lab-only`, "variant not used in game").

| Date | Event | Played now | Stopped (Lab only) |
|---|---|---|---|
| 2026-11-16 | `remember` (Forgotten Ones) | `FX.C.rememberRise` (candle smoke, a candle each side, `nightSwell`; queued like the other FX.C looks) | `FX.A.candleRise` |
| 2026-11-16 | `sacrifice` | `FX.A.ritualSigil` (the offering sinks into a red sigil) | `FX.C.devilryCrack` (a Dark Summon's ground crack, wrongly on every sacrifice) |
| 2026-11-16 | `mindControl` | `FX.A.puppetStrings` (strings, the pull across) | `FX.C.mindArrive` (spiral and a "Now yours" chip) |
| 2026-11-16 | `statusFx firstBlood` | `FX.B.firstBlood` (splat, "First Blood" stamp, drops) | `FX.A.firstBloodSplash` |

Checked and left as they are (different moments or different things): `lumber` (FX.B the arena rule, FX.C the castle / perk), `fieldTick irradiated` (FX.A pulse on the source, FX.B glow on the target), `statusFx exposedHit` (FX.B only records it, FX.D draws), `hit` / `statusFx` / `skipTurn` / `play` (FX.A and FX.C handle different kinds), `blindMiss` (FX.A the swing, FX.B the dark whoosh, both gated by `night`), `fieldTick` heatwave (FX.A only). Not looked at on a live fight (no fight could be opened in the shot tool this run): the Remember pick was made from the code (FX.C adds a sound and the house `run()` queue).

## 2026-11-16 (package FX11): the crab's claw, irradiated air, Healing / Worship / Gorge, Meiosis's death (wired into fights)
Owner: "new visual effects (e.g. crab claw doesn't look very nice), and also visual effects of cards we havent done yet such as irradiation (whole screen looks abit irradiated) as irradiation increases ... implement the effects you have in the game, such as those in the effects lab". Code: `bramblewood-fx-h.js` (`window.FX.H`, its `onEvent` and hooks; the game calls it through `FX_BATCHES`). Lab: `tools/effects-lab/manifest/h.js`. Cues: SoundKit methods built from `SoundKit.prim` (tone / noise / fnoise / sweep). Check: `tests/fx11-2026-11-16.js`. Frames: `docs/screens/fx11/`.

| Date | Skill / moment (event) | Look | Cue | Status |
|---|---|---|---|---|
| 2026-11-16 | Crab Claws (`crabClaw`, then its `hit` / `hitHQ` / `evaded`; 7 cards) and the Ironclaw Fiddler's attack (`fx.attack 'crabClaw'`, `en2CrabClawHit`) | `FX.H.crabScuttle`: the crab side-steps three times toward the column it pinches, sand puffs (a rear-up at the castle). `FX.H.crabSnap`: a drawn claw (palm, fixed finger with teeth, hinged movable finger) opens beside the target on the attacker's side, slides in and snaps shut as the blow lands: a star and six sparks, the target knocked back 10 px (individual `translate` / `rotate`, GSAP keeps the lunge); at the bramble it reaches into the castle and leaves and twigs fly; a dodge closes on air. About 0.7 s. Replaces the "🦞 ←/→ / 🏰 / Whiff" float, `.crab-pinch`, `FX.A.crabPinch` and the Ironclaw's old claw (all removed) | `crabClack` | live (Low and up; the scuttle Medium and up) |
| 2026-11-16 | Irradiation in the air (the board's ☢️ tokens) | `FX.H.irrAtmos`: one fixed, click-through layer in `#view-play`: a sickly green-yellow vignette, faint scanlines and grain (CSS gradients), a slow uneven flicker (opacity) and drifting grain (transform). Opacity 0.2 / 0.28 / 0.36 / 0.44 / 0.52 at 1 / 3 / 6 / 10 / 15 tokens (the centre stays clear); fades as they drop; hidden off the battle screen, removed at the match end (`matchUI` with `over`, `resultsShown`, `mapShown`). Recomputed after `boardRendered` / `cardStatusShown` / `matchUI` (one frame-coalesced pass that sums the board's ☢️ badges). No filter, no blend mode; still below Effects Medium and under reduced motion | — | live (Low and up) |
| 2026-11-16 | Irradiation tokens land (`fieldTick irradiated`) | the per-unit glow was already `FX.D`'s `.fxd-st-irradiation` (its inset glow grows with the unit's tokens, `--n`), kept; the cue is now a few quiet ticks | `geigerSoft` (was `geiger`, up to 15 clicks at twice the level) | live |
| 2026-11-16 | Healing N (`heal` with `cause:'healing'`; 8 cards) | `FX.H.healingMend`: a green cross pops over the healer with a ring of light, a green orb hops to the patient trailing pluses (healing itself, the cross sinks into its card); the patient keeps its ➕ / `SkillFX.heal` | `mendChime` | live |
| 2026-11-16 | Worship (`grace` / `statusFx prayer` on its side; 2 cards) | `FX.H.worshipHymn`: a golden halo settles over the unit, a warm wash, three notes rise (once a round) | `hymnBell` | live |
| 2026-11-16 | Gorge (`parasiteDrain` with `gorge`; the Gangrenous Leech) | `FX.H.gorgeGulp`: a dark red rim on the host, five drops of blood drawn into the parasite's pip, the pip bulges twice | `gorgeGulp` | live |
| 2026-11-16 | Meiosis death (`death-slime-split`, Lab only since 10-15) | `FX.C.deathSlimeSplit` (it sags into a blob that splits in two) for a Meiosis unit that falls with no look of its own, just before `FX.C.meiosisSplit` brings its halves (`FX.H.hooks.deathLook`, after FX.C's) | — | live |

**Audit of the 10-15 "word only" list** (the skill table above is stale): Swift (`FX.A.swiftBlur`; no card has it now), Stampede (`fx9StampedeVfx`), Remember (`FX.A.candleRise` and `FX.C.rememberRise` both play: a double look to merge later), Ambush (`fx9AmbushVfx`), Siege (`FX.A.siegeRam`), Reload (`FX.A.reloadDial`), Molting / Shedding (`FX.A.skinShed`), Explode (`FX.A.creeperBurst`), Rupture (`FX.A.ruptureBurst`), Momentum (`FX.A.momentumTrail`), Lightning (the game's bolt, `FX.A.stormBolt`), Bulwark (`FX.A.bulwarkWall`, FX6's rise), Decay (`FX.B.decayTick`) already draw. Healing, Worship and Gorge (the `fester` key) did not: they are above.

**Lab entries checked** (`docs/effects-inventory-2026-10-15.json`, status `lab-only`): `death-slime-split` hooked (above). Retired as superseded by the game's own look: `st-burn-d65` (Burn exists since ENG20: FX10 `igniteFlare` / `burnLick`), `fld-future-wildfire` (FX4's `scorchSweepVfx`). Left Lab only: `tr-rarity-special` (no card has those rarities), `pack-legacy-shake` (the old opener is gone), the co-op entries (AR3's board, replaced by COOP2) and every `future` entry whose mechanic does not exist.

## Inspiring horn (2026-11-17, package SFX2)
✅ live. `SoundKit.rallyHorn`: a synthesized bugle fanfare (G4, C5, E5, about 0.65 s; sawtooth, swelling low-pass, vibrato), played with the 📯 burst (`pl2InspireFx`) when Inspiring triggers. One horn per 450 ms. Shown in the Effects Lab Sound tab as "Inspiring horn (bugle)". No samples, no RNG.

## Names (2026-11-19, package SKFIN, owner 11-18 23:55)
Display only; keys, rules and prices unchanged. **Delivery { Resource xN }** is one skill: the resource (Lumber, Stone, Metal, Gold, Pearl, Uranium, Grace) is its parameter, picked on the Delivery row (`delivery: {v, res}`; `deliveryRes` still reads). **Armoured Shield** (was "Shield: Armor"; `shield.armor` / `shieldArmor`): icon 🛡️🛡️, two shields drawn overlapped (`.ico-stack`); a Shield with Armor reads "Armoured Shield N" on the card line and chip. The heal triggers read **On Nurse** (`onHeal`), **On Nursed** (`onHealed`) and **On Ally Nursed** (`onAllyHealed`); they still fire on any heal.

## Names and two rules (2026-11-19, package DEC20-SKILLS, owner 23:47: SKN1-11, SKN1-12, SKN1-13, SKN1-19)
- **Empower: {who} {what}** is the stat action's name (was Buff; key `buff`, and Empower all allies, key `buffAll`). Display only.
- **Mistwalker – {…}** is the fog state skill's name (was Fog; key `fog`, one card, the Ent). The field's Fog pill stays Fog.
- **Embrittle N** (key `brittle`, Glasswing Moth): its hits make the target **Fragile** for N rounds: x2 from every hit, as the Fragile drawback (both: still x2). The old Brittle status (Frozen for Shatter) is gone: Shatter and Cull (frozen) no longer read it. Look: `statusFx brittle` keeps its float and log line, now 🪟 Fragile; the badge is 🪟N; a hit on it shows the `fragile` mark (🦴).
- **Illuminate** also reveals Invisible and Stealth enemies in its column and the columns beside it (front row): Invisible can be hit, a Stealth swing is blocked as anyone's. No new event; the dark-sight rule is unchanged.

## The four apply-skills (2026-11-20, package FOCUS2, owner 00:39: "we need 4 skills to apply them")
- **Enfeeble N** (key `enfeeble`, Booming Bittern, Tsetse Drainer): its hits make the target **Feeble** for N rounds (deals half; refreshed, never a quarter with the Feeble skill). Was N tokens, one used a hit. Look: `statusFx enfeeble` keeps its 🪶 float and `enfeebleTone`; the 🪶 badge counts rounds; `statusEnd feeble` clears it. `feebleHit` is no longer sent.
- **Harden N** (new, Ladybird Guard, Sworn Shieldbearer): on play and each round start, a random ally beside it is **Sturdy** for N rounds (takes half). Look: `statusFx harden`: 🗻 Sturdy float, `shieldTone`, 🗻 badge with the rounds; `statusEnd hardened`.
- **Embolden N** (new, Meerkat Sentry): the same with **Mighty** (deals double; none under Quiet Contemplation). Look: `statusFx embolden`: 💪 Mighty float, `rallyTone`, 💪 badge; `statusEnd emboldened`.
- Embrittle N (Fragile, DEC20) is the fourth. Actions: Harden / Embolden {ally, itself, all} N rounds, Enfeeble N rounds.

## Scared and the new Onslaught (2026-11-20, package SKIN3, owner Skills sheet 11-20)
- **Scare N** (key `scare`; Yeti, Booming Bittern): a unit that hits it is **Scared N** for that round and the next: every hit and swing it makes is N less (the bramble too); the biggest N counts, not stacked; Supreme is never Scared. Was: hits on the Scare unit were N less. Look: `statusFx scared`: 😱 Scared -N float, `enfeebleTone`, 😱 badge with N; `statusEnd scared`; the hit's number keeps the Scare mark.
- **Onslaught N** (key `onslaught`, new rule, on no card): while Ready, +N/+0 for the fight each time another creature on its side swings. Look: the stat buff (`namedBuff`, keyword `onslaught`). The old Onslaught (bramble damage last round – {…}) is removed.

## Corrode and Daunt on repeat hits (ENG16 (2026-11-24), owner 11-23 23:39 #16: "Corrode and Daunt seem to be stacking")
- **Corrode N** (key `corrode`; Leopard Slug, Hawthorn Shieldbug, Black Dragon; Acid Bolt's 1): a hit sets the target's Corrode to the larger of what it has and N (`corrodeOn`), not the sum; each point is -1 Attack; it fades 1 a round, starting the round after its last hit. Two sources = the larger; a weaker hit refreshes the round but never lowers it. Was: every hit added N and kept the round's guard, so a unit hit every round never lost any (Corrode 1: -1, -2, -3 ... for good). `statusFx corrode` carries `total` (the unit's Corrode now); the replay's 🧪 pip takes it. Equipment still wears 2 a Corrode applied.
- **Daunt N** (key `daunt`): unchanged, the owner's 10-12 rule ("If this happens multiple times, his attack is reduced by N multiple times"): each landed swing leaves a mark of N to the end of the next round; marks add (one source or two), so one Daunt 2 unit hitting every round cuts 4 once its second hit lands.
- The 😨 pip: the replay snapshot now carries last round's marks (it had none, so mid-round the pip showed only this round's hits, half the cut), the live status patch draws the Daunt pips (it dropped them at any other status change), and one builder (`eng16DauntPips`) draws both the marks pip and Render's counters pip.

## Designed, not built (owner 11-20)
The owner's new rows on the 11-20 Skills sheet (rows 452-468, plus Pillage row 73 and Broodmother row 260). Recorded only: new skills arrive past Map 40 (RP rules). Rank = the sheet's II (or Comments) value. Onslaught (row 464) is built (above); Warcry's "(If ready) All ally units gain N attack during this turn" (row 465) is an open owner question beside the current Warcry.

Already in the game under these or other names (skipped):
- **Forestry**: the built `forestry` (every turn while Ready: gain N Lumber).
- **Mining**, **Masonry**, **Refining**: the built `mining` (Metal), `masonry` (2 Lumber into 1 Stone) and `refining` (Smelter: Lumber and Stone into Metal). The sheet only says "All resource related".
- **{Status} Powder** (Paralysis, Toxic, Sleep): the built Powder family (`sleepPowder`, `poisonPowder`, `paralysisPowder`; POWDER1 / ENG50).
- **Sap** ("Leech (Drain) + steal Attack"): Leech is key `sap`; the steal-Attack half is Render's Daunt counters (`render`).
- **Mistwalker**: the built Mistwalker – {…} (key `fog`, DEC20-SKILLS).

| Skill (owner's words) | Key | Delivery / trigger | Rank | Engine work |
|---|---|---|---|---|
| Pillage: "Steals one (1) random resource." | `pillage` | melee / its swing lands | 3 | A Plunder kind (`plunder` {res: random}): pick a random resource the foe holds. |
| Broodmother: "Increases strength of ally Swarm by +1/1." | `broodmother` | none / aura | S | An aura in the stat sync: +1/+1 on your Swarm units while it lives (as Formation's chip). |
| Metallurgy: "All resource related" | `metallurgy` | none | (blank) | A placeholder key exists ("Metal tier only") with no rule: needs the owner's rule first. |
| Resonance {Magic Skill} {Action}: "Apply {Action} upon {Magic Skill} being used." | `resonance` | by the action / a new hook | (blank) | A list of magic skills and an On Magic Skill trigger fired when one is used; then {Action} through runCustomTriggers. |
| Emergence (Emerge) | `emergence` | - | GOD | No rule on the sheet: needs the owner's design (later worlds). |
| Awakening: "As things happen, awakening counters decrease, until it becomes ready. Becoming ready also triggers Awaken – {}. ... Awakening counters replace Wait. Can go up to >10." | `awakening` | none / On Awaken | (blank) | Counters in place of Wait, ticked by damage dealt to it, damage to any bramble and round start (applyDamage, damageHQ, roundStart); at 0 Ready plus a new On Awaken hook. |
| Ingress: "Unit gains {+0/1} upon any creature played." | `ingress` | none / On Ally Played + On Enemy Played | (blank) | A keyword trigger pair (as Kin Rally): Buff self +0/+N on either side's play. |
| Adversity: "Unit gains {+0/1} whenever an allied creature is attacked." | `adversity` | none / a new On Ally Attacked hook | (blank) | Fire On Ally Attacked on its side's units where On Struck fires; Buff self +0/+N. |
| Backlash: "Counterattack: {}" | `backlash` | by the action / On Struck | (blank) | A name for On Struck – {…} (the trigger exists); a keyword form like Sacrifice – {…}. |
| Vengence: "Unit comes back to life and gains {Skills} when it dies, but vengence is permanently deactivated." | `vengeance` | none / On Perish | GOD/MAGIC | Revive once (ENG9's Revive) plus Grant {skills} to the risen unit; once a fight. |

## 2026-11-24 additions (package DAUNT2)
- **Intimidate N** (`intimidate`, 👺): the enemy unit in its own column swings at −N while it stands, Ready or not (`majestyCut` at reach 0, inside `chokeOf`); the biggest of Majesty and Intimidate on one foe counts. No event of its own: the facing line trembles and the foe's swing shakes, as at a Scare unit. Booming Bittern: Intimidate 2 (3 at Level 7). Price 2.27 × N^0.79, measured (Intimidate 1 2.27 [1.76, 2.64], 2 3.93 [3.10, 4.95]); the Majesty-derived 2.18 × N^0.80 sat inside both.
- **Scare** stays in the engine, on no card: Yeti 2, White Dragon 3, Lurking Dread 2, Frillneck Duelist 1 (Level 3), Ashmantle Fiend 2, Whale Shark 1 carry Daunt instead.
- **Bloom condition Poison kill** (`poisonkill`): an enemy died of poison (any poison tick) while the unit stood on the board (`notePoisonDeath` in `damageCardFlat`). Puffball: Bloom (Wet & Poison kill).
- **Keen Sense** also skips a grounded target's Evasive dodge (`keenNoseVs`, in `combatHitLands` and `dodgeCheck`).
- **Corrode**'s texts: its hits leave Corrode N (refreshed to the larger, ENG16): N less Attack, fading 1 a round after the last hit.

## 2026-11-26 additions (package PACKFX1)
- **Pack card glint** (`packGlint`, `.po2-glint`): once a pack card has turned face up, a soft band sweeps across it in 0.26 s (one `translate` animation, clipped by its own box, removed at the end). Chance by rarity: starter 5, common 10, uncommon 20, quest 25, rare 35, very rare 50, super rare 72, Epic and above 99 (%). Colour: the card's rarity at Epic and up; below that 3 in 10 lean one step up or down. None with reduced motion or Effects off. Lab: Cards table, "Pack card glint".
- The pack card's labels (rarity pill, New! / Get! stamp) wait until the turn ends; the stamp is one label, New! (never seen) or Get! (seen, not owned).

## 2026-11-26 additions (packages DUNGEON2, RAIDCAM1)
- **Stage clear** (`dungeon2Clear`, `dungeon2Recycle`): when a multiplayer dungeon's part falls, the enemies left play their death look (`deathVfx`, 90 ms apart), then the part's banner, then the next wave's arrivals, then my seat's returned cards fly as card backs from the Graveyard to the deck (`.overdraw-fly`, 0.62 s, 160 ms apart; an Ecclesia deck's go from the deck pile's Removal Zone to the Graveyard) with a lane note. Reduced motion / Effects off: no flight, the note stays. Lab: Battlefield table.
- **Dungeon travel** (`dungeon2Travel`, `.dg2-travel`, `.dg2-seam`, `.dg2-lamp`, `@keyframes dg2Pass`): with the banner, flagstone seams (every 120 px) and lanterns at both sides (every 240 px) slide 480 px down under the cards and fade in and out (2.6 s). Each piece is its own small layer, transform / opacity only. Only a dungeon with `transit: 'lanterns'` (the Tidelock Vault). Effects Low: lanterns only; reduced motion / Effects off: none. Headless Chromium, mean frame over the banner, travel off / on (interleaved): 390 px 20.1 / 27.7 ms, 1366 px 25.0 / 36.9 ms (software compositing; a full-size tinted layer was 21 / 44 ms and was dropped).
- **Back-row camera** (`rzBackRow`, `RZ_BACK_MS`): in a group dungeon the enemy's back row with a unit in it joins the zoomed band whole; when it goes live the camera eases out over 1.6 s until it fits, below 1:1 when it must (`RZ_MINZ` 0.6), never in.
- **Raid camera opening** (`RZ_RAID_START`, `RZ_RAID_IN_MS`, `RZ_RAID_OUT`, `rzOpenZ`): a raid fight opens at 0.88 of the 3-player view, holds the opening beat, then eases in over 2.4 s to the focus band, or to the player's saved zoom-out (`bramblewood_rz_zoom_v1`, set by the button, a pinch or ctrl + wheel). The zoomed-out end is 1.04 of the 3-player view. Reduced motion / Effects off: no wide start.
- **Grade emblem award** (`.gd-rank.dg2-award`, `@keyframes dg2Spin`, `dg2Shine`): in a dungeon's rewards window the grade emblem spins in from a quarter size (0.9 s, a full turn, `rotate` / `scale`), then a shine crosses it (0.7 s); an SSS keeps its pulse. Reduced motion: a 0.3 s fade; Effects off: still.

## 2026-11-26 additions (packages INSPIRE2, TEXTFIX1)
- **Inspiration on the whole turn** (`inspMark`, `inspSpendPass`, `inspMover`): the +1 a token now counts on every hit of the unit's next turn (its shots and swings in one combat pass): Cleave's side hits, every Arrow shot, an Archer's arrow, Twin Strike's / Frenzy's second swing. `statusFx inspiredSpent` {amount, tokens, left} comes once, as the pass ends, for the tokens the turn used; tokens given after the unit acted stay on the 📯N pip (`pl2InspireSpent` takes off what was spent). A unit that did not act, or only missed, keeps them.
- **Trigger lines without who / sub** (`triggerPreviewText`): read the engine's defaults (an enemy, the one facing it; itself for Buff / Shield; an adjacent ally for Harden / Embolden / Grant), so Great Horned Owl's On Ready reads "Deal 4 damage to an adjacent opponent" (was "to <<>>").

## 2026-11-27 additions (package VFX1 + RITUAL1): skill, field and boss looks, the Ritual's candles
Owner 11-27 09:55 ("skill vfx, field vfx, potential boss vfx like cages, skeleton bosses, mages, sea-like") and 10:18 (the ritual card's candles). Code: `bramblewood-fx-v.js` (`FX.V`), RITUAL1 in `arena_app.js` (`rt1*`) and `arena_template.html` (`.rt1-*`). Lab: `tools/effects-lab/manifest/vfx1.js` (key V1; "Low" variants are the Effects Low version). Inventory of every Maps 0-20 effect and why these were picked: `docs/design/vfx1-2026-11-27.md`. Frames and GIFs: `docs/screens/vfx1/`.

How they are drawn: each pixel sprite is one element whose `box-shadow` paints an ASCII map (painted once), moved only by `transform` / `opacity` / `translate` in one Web Animation with `steps()` easing; one rect read per effect; no `filter`, no blend mode. Effects Low plays a minimal version, reduced motion and Effects None draw nothing (fxBatchVfx / fxHook skip; each function also returns under reduced motion). Each has its own `SoundKit` cue built from `SoundKit.prim`.

| Effect | Status | Where it plays | How | Low |
|---|---|---|---|---|
| Swift: speed streaks (`swiftDash`) | ✅ | hit / evaded by a Swift unit, melee, once a round | streak sprite slides back from the attacker, dust; cue swiftZip (was Quick's); FX.A.swiftBlur (three card clones, filter + blend) steps aside, Lab only | streaks only |
| Tide: crest on Tide units (`tideCrest`) | ✅ | `tide` (not Moonpull), each Tide / Tide-grant unit, up to 6, 70 ms apart | crest washes up the card foot, ⚔ (Flood / High) or 🛡 (Ebb) pops; tideLap once | icon only |
| Hatchling: shell pop (`hatchPop`) | ✅ | `evolve` with a stem bonus | shell halves fly off, 4 sparks, green plus; shellCrack | no sparks |
| Reach: aim arc (`reachArc`) | ✅ | statusFx `reachAim` | 6 dots along an arc into the next lane, crosshair snaps; reachCreak | crosshair only |
| Mighty: slam (`mightySlam`) | ✅ | hit by a Mighty unit, at the impact, once a round | square shockwave, x2 stamp, 4 rock chips; mightyThud | no chips |
| Foraging: berries (`berryPop`, `berryEat`) | ✅ | statusFx `sk2Berry` / `sk2BerryEat` | a berry pops with 1-3 pips; three berries hop to the ally, a heart; berryPlip / berryMunch | berry only; one berry |
| Sturdy: brace (`sturdyBrace`) | ✅ | hit with the `sturdy` mark, at the impact, once a round | four stone brackets clamp the corners, ½; sturdyThunk | brackets only |
| Twin Strike: crossed blades (`twinSlash`) | ✅ | `frenzy {twin}` | two blades cross, a flash; twinShing (Frenzy keeps frenzyTone) | one blade |
| Weather layer (`fieldAmbient`, `fieldKind`) | ✅ | fxHook `matchUI` / `boardRendered`; cleared on `resultsShown` | rain, storm (dark clouds, slanted rain, a faint flash every 11 s), heat (rising embers, warm floor, shimmer bands), frost (snow, cold rim), sand (streaks, tint), ash (ash and embers): 14-40 pixel particles, each a 2 px column / row the board's length moved by one `translate` loop of 100% (no layout read, no script per frame), stepped at 30 fps, at z-index -1 (over the SCENES1 floor, under the cards), paused while a round resolves; the tints are static; rain stays off when the WebGL weather already rains. Headless (software compositing): 5-40 of ~175 frames over 16.7 ms in 3 s, as the Abyss snow (24-36) and Cloudy (20-25); full-board tiled layers were dropped (25-70) | off (CSS) |
| Cage close (`cageClose`) | ✅ | Caged Fight: the cage's first render once the versus opener is gone (fxHook `boardRendered`) | the card's own `.cage-bars` drop (translate, steps), bramble vines coil, padlock, dust; cageSlam; FX.D.cageDrop steps aside | bars + padlock |
| Skeleton boss (`skeletonRise`) | 🧪 Lab only | no skeleton boss yet; `bossEntrance` with a bone / skeleton / lich / ghoul / wraith name | six bones fly in under a skull, dust, the eyes light (1.6 s); boneClatter | skull only |
| Mage boss (`mageCast`) | ✅ | `bossEntrance` with a witch / mage / shaman / sage / oracle / druid name: The Kelp Witch (9-7) | eight runes turn in a ring (one rotating wrapper), it charges, an orb, a burst ring (1.4 s); runeHum | ring + orb |
| Sea boss (`seaRise`) | ✅ | `bossEntrance` with a sea / tide / drowned / kraken name: The Drowned Colossus (4-5); the raid opener (`raidEntrance`): the Goliath and any raid in the Abyss | the water line rises over a third of the board and ebbs, waves roll down the three lanes (1.8 s); seaSurge | water line only |
| RITUAL1: the rite (`rt1RiteHTML`, `rt1Sync`, `rt1Lift`) | ✅ | a unit in its Ritual (The Sixfold): board card markup, updateCardStatusDisplay, the hover (`describeEffects`) | translucent dark veil (no filter: was `saturate(.6)`), the ritual shape, one brass candle per condition at its corner (`rt1Corners`, ritualShapeHTML's geometry); candles fade in one by one over 1 s + 0.25 s each more; a candle catches when its condition is met (candleCatch); all met: the veil fades and the candles flare (riteLift). CSS animations with a negative delay from the first draw, so a redraw carries them on. The hover's ritual line shows have / need per corner with a lit or unlit candle | static candles, lit state kept (also with reduced motion) |

## 2026-11-27 additions (package VFX2 (2026-11-27)): strikes, statuses, growth, team, triggers, the SKILLS3-B rules, skin auras
Owner 11-27 15:40 ("make more gif effects", after VFX1's GIFs); standing order 09:55 (card, skill, field and boss VFX). Code: `bramblewood-fx-v.js` section 5 (`FX.V`), drawn the same way as VFX1 (one `box-shadow` pixel sprite per element, `transform` / `opacity` / `translate` / `scale` in Web Animations with `steps()`, one rect read, no `filter` / blend mode). Lab: `tools/effects-lab/manifest/vfx2b.js`; GIFs `docs/screens/vfx2/` (`tools/vfx2_frames_2026_11_27.js`); test `tests/vfx2-2026-11-27.js`. `FX.V.owns(ev)` says when a look replaces the game's shared one (false under reduced motion / Effects None, so the shared look stays there). Every look has its own cue. Effects Low: the smaller version; reduced motion / Effects None: nothing (the auras: a static glow).

| Effect | Status | Where it plays | How | Low |
|---|---|---|---|---|
| Gash (`gashBleed`) | ✅ | `gash` | a slash rips across, three blood drops run; gashRip; SkillFX.bleedDrip steps aside | the slash |
| Stampede (`stampedeRun`) | ✅ | `overwhelmHQ` | dust puffs from the striker to the bramble, a hoof stamp, chips; stampRumble; FX.A.stampede steps aside | 3 puffs + stamp |
| Pulverise (`pulveriseShatter`) | ✅ | statusFx `pulverise` | an armour plate cracks, 4 shards fly; plateShatter | 2 shards |
| Cull (`cullClaw`) | ✅ | a hit by a Cull unit whose bonus landed (ui14HitBonus; `weaker`: the replay's Attack), at its second number | a claw mark rakes, two drops; cullRake | the mark |
| Constrict (`constrictCoil`) | ✅ | statusFx `constrict` | three coils wrap and tighten; coilSqueeze; Bind's vines step aside | one coil |
| Web (`webNet`) | ✅ | statusFx `webbed` | a net spins out, sags, sticks to the corners; webSpin; Bind's vines step aside | the net |
| Intimidate (`intimidateGlare`) | ✅ | `play` of an Intimidate unit (the cut has no event) | a glare; the foe facing it shrinks back (its tile's translate / scale), a sweat bead; glareGrowl | the glare |
| Decay (`decayRot`) | ✅ | `decayTick`, once a round a unit | green rot creeps up from the foot, spores; rotCreep; FX.B.decayTick steps aside | one blotch |
| Exploit (`exploitLock`) | ✅ | statusFx `exploit` | four brackets snap onto a weak point, a red diamond blinks; lockOn | brackets |
| Embrittle (`embrittleCrack`) | ✅ | statusFx `brittle` | ice-blue cracks spread, two glints; iceCrack | cracks |
| Harbinger (`harbingerFeathers`) | ✅ | `triggerFired onAnyDeath` of a Harbinger unit, once a round | crow feathers gather into the card, a plus; crowCaw | 2 feathers |
| Carrion (`carrionPeck`) | ✅ | statusFx `carrion` | a beak pecks three times, a plus; peck | one peck |
| Carnage (`carnageMoon`) | ✅ | statusFx `stateSkill {carnage, on}` (its third death seen) | a blood moon rises and pulses twice (600 ms); moonPulse | the moon |
| Momentum (`momentumFlame`) | ✅ | statusFx `momentum` | a corner flame, bigger with each kill this fight, flickering; flameUp; FX.A.momentumTrail steps aside | no flicker |
| Progeny / Offspring (`broodBurst`) | ✅ | `spawn {onDeathSpawn}` (not Meiosis) / `spawn {offspring}` | a spotted brood pod splits, grubs wriggle out; broodPop; the summon portal steps aside | pod halves |
| Fletcher (`fletcherGlint`) | ✅ | `arrow` from a side with a Fletcher unit, at the impact | a feather twirls down, a glint; quillGlint | the glint |
| Herbalist (`herbLeaves`) | ✅ | `heal` on a side with a Herbalist unit | leaves swirl round and lift away; leafSwirl | 2 leaves |
| Pack Leader (`packHowlRings`) | ✅ | `play` of a Pack Leader | howl rings, dotted links to each Pack unit, paws; howlRing | rings |
| Repair (`repairSparks`) | ✅ | `heal {repair}` / `rebuild {repair}` | a hammer swings down twice, sparks; hammerTink | one swing |
| Triggers (`trigLook`) | ✅ | `triggerFired` onSpawn / onDeath / onAttack / onReady | ⬆️ arrows burst up, 💀 a skull wisp, ⚔️ two swords cross, ✅ a check stamps in, then the action's own look; trigRise / trigWisp / trigClash / trigCheck; the ⚡ badge glow stays for other hooks and at None | one arrow / skull / sword / check |
| Shock chain (`shockHop`) | ✅ | statusFx `wetChain` | a bolt hops unit to unit, 70 ms a hop, sparks; wetZap; SkillFX.lightning steps aside | bolts |
| Warning Colours (`warningPulse`) | ✅ | statusFx `warningColours` | a hazard sign pulses, the enemies that saw it flinch back with a "!"; warnPulse | the sign |
| 💀 Rend around (`rendAround`, `rendMark`) | ✅ (on no card) | `triggerFired onDeath {rend}` of a rendAround unit, then its `rend` events | the skull wisp, red shards burst out, a cracked heart on each unit hit; rendBurst | 4 shards |
| Status token tick (`tokenTick`) | ✅ | fxHook `cardStatusShown` / `boardRendered`: a token badge's number dropped (the upkeep; no event) | the badge dips, a -1 lifts off; tokenTock | no spark |
| Skin auras (`skinAura`) | 🧪 Lab only | no skins yet (SKINS1: Detail card, pack reveal; never a board tile) | box-shadow glow + 8 pixel bits behind the card; ember / frost breath / sparkle, static or moving | 4 bits; None: glow only |

## 2026-11-28 additions (package VFX3 (2026-11-28)): Keen Sense, Siege, Bulwark, the count skills, the undead rise
The shared looks VFX1's inventory still left (`docs/design/vfx1-2026-11-27.md`), one look a family. Code: `bramblewood-fx-v.js` section 6 (`FX.V`), drawn as VFX1 / VFX2 (one `box-shadow` pixel sprite per element, `transform` / `opacity` in Web Animations with `steps()`, one rect read, no `filter` / blend mode, no new CSS). Lab: `tools/effects-lab/manifest/vfx3.js` (key V3); GIFs `docs/screens/vfx3/`; test `tests/vfx3-2026-11-28.js`. Effects Low: the smaller version; reduced motion / Effects None: nothing (the stepped-aside looks keep their own rules there).

| Effect | Status | Where it plays | How | Low |
|---|---|---|---|---|
| Keen Sense (`keenSniff`) | ✅ | a hit by a Keen Sense unit on a grounded target in the dark, fog, a blinding sandstorm or with Evasive, once a round an attacker, 200 ms before the impact | three scent wisps drift from the target to the striker, its nose twitches, a glint on the target; sniff; FX.B.keenSense (the dark's whiskers) steps aside, its Blind ink bounce stays | nose + glint |
| Siege (`siegeBatter`) | ✅ | a Siege unit's hit on a Structure (siegeTone) and `hitHQ {siege}` on the bramble (siegeTone + the "Siege!" float as before), once a round a target | a pixel ram drives in from the striker's side, the card jolts, a flash, splinters and bricks; FX.A.siegeRam / demolishCrack step aside | ram + jolt |
| Bulwark (`bulwarkPalisade`) | ✅ | `spawn {bulwark}`, each Log Wall 160 ms on, as it rises (FX6) | three stakes knock up out of the floor on constructTone's three beats, dust, a lashing binds them (~570 ms) | 3 stakes |
| Lone Wolf / Throng / Plenty (`countUp`) | ✅ | statusFx `stateSkill {throng / plenty, on}`; Lone Wolf (no event): fxHook `boardRendered` / `cardStatusShown`, its bonus rose | the count ticks up in pips over the card (empty slots / units on the field / 4 cards), then a wolf's head / a crowd / a fan of cards stamps in with a ring; countTick; en5StateVfx's icon and ring step aside (its float stays) | the sign |
| Undead rise (`skeletonRise`, VFX1) | ✅ | renderBoard's rise (UIPOLISH1: an enemy riser as it is played), cards with subtype or species Undead (adds Magma / Pall Wraith; `lich\b` keeps Lichen Tortoise down) | bones fly in and lock under a skull, the eyes light (speed 1.6: 1 s), with the rising card's dirt; its boneClatter in place of riseUpFx's cue; burrowers keep the dirt and the bush rustle | skull, eyes, dust |

## 2026-11-29 additions (package VFX4 (2026-11-29)): boss looks, one a family
Owner 11-27 09:55 (boss VFX: cages, skeleton bosses, mages, sea-like). Families per fight key: `docs/design/vfx1-2026-11-27.md` "VFX4 boss looks" (`FX.V.bossFamily`, VFX1's name rule as fallback). Code: `bramblewood-fx-v.js` section 7 (`FX.V`), drawn as VFX1-3 (one `box-shadow` pixel sprite per element, `transform` / `opacity` / `translate` in Web Animations with `steps()`, one rect read, no `filter` / blend mode, no new CSS). Lab: `tools/effects-lab/manifest/vfx4.js` (key V4); GIFs `docs/screens/vfx4/`; test `tests/vfx4-2026-11-29.js`. Effects Low: the smaller version; reduced motion / Effects None: nothing.

| Effect | Status | Where it plays | How | Low |
|---|---|---|---|---|
| Boss arrival (`bossCrown`) | ✅ | every boss as the versus opener closes (`bossEntrance` → fxHook `bossArrive`), with the old quake, title and bossRumble; the family's big look (`cageClose` over the bramble / `skeletonRise` / `mageCast` / `seaRise`) 750 ms on; an elite of a family: that look at Effects Low (fxHook `eliteEntrance`) | a pixel crown drops onto the enemy bramble, squashes as it lands, a stomp ring, dust, two sparks; crownClang; world / campaign / raid bosses and the lair: bigger, two rings | the crown |
| Cage acts (`cageSnap`) | ✅ | `bossGimmick` of a Cage fight (5-A-4 rootGrip), or its leader / showcase landing (0-B-4, 6-5, 7-A-3, 12-7, 18-7, 18-A-9, 20-6) | two halves of bars slide shut round the unit, a padlock clicks, roots curl up; cageSlam | bars + padlock |
| Bones acts (`boneRattle`) | ✅ | a Bones fight's leader / showcase landing (17-A-4, 20-A-1, 20-A-2, 20-A-3) | a skull pops over the unit and chatters, its eyes flash, four bones scatter; boneClatter | skull + eyes |
| Mage acts (`mageSigil`) | ✅ | a Mage fight's leader / showcase landing (9-7, 7-5, 7-A-5, 14-A-4, 20-7) | a sigil circle of runes turns flat under the unit, six motes rise; sigilChime | 4-rune ring |
| Sea acts (`seaSwell`) | ✅ | `bossGimmick` of a Sea fight (4-5 undertow, 2-B-4 inkCloud, 3-7 gannetDive; 2-5 shellUp on its bramble), or its leader landing (10-9 Orca Vanguard King and the other sea fights) | a swell rises under the unit and lifts it (translate, not transform), spray flies up and falls; tideLap | one wave |

## 2026-11-30 additions (package VFX5 (2026-11-30)): field effects clear when they fire
Owner 11-28 12:45 #5 (a trigger pip on non-passive field effects that lights when it fires, then fades; UIPOLISH1 built the pip). Audit of every Maps 0-20 field: `docs/design/vfx1-2026-11-27.md` "VFX5 field audit". Code: `bramblewood-fx-v.js` sections 8 and 2 (`FX.V`, drawn as VFX1-4), `arena_app.js` (`fieldPipOf`, `fieldTickRowKey`, `vfx5EnvLive`), `arena_template.html` (the pip's ⚡). Lab: `tools/effects-lab/manifest/vfx5.js` (key V5); GIFs `docs/screens/vfx5/`; test `tests/vfx5-2026-11-30.js`. Effects Low: the smaller version; reduced motion / Effects None: no look (the card still lights, a still glow).

| Effect | Status | Where it plays | How | Low |
|---|---|---|---|---|
| Field hits a unit (`fieldHit`) | ✅ | fieldTick `thunderHit` (Thunderstorm), fieldTick `heatwave` with damage (Scorching) | a spark leaves the Environment card that acted, the field's pixel sprite (bolt / ember) drops onto the unit, a ring bursts, four chips; shockTone / fireIgnite (once a batch) | the sprite |
| Field applies a status (`fieldMark`) | ✅ | fieldTick `swampFever`, fieldTick `freezing` (as the unit lands), statusFx `frostbite` (Frostbite rule, enemy side), statusFx `choking` (Sulphur Fumes) | a spark from the card, a ring closes in on the unit, the field's sprite (green drop / snowflake / wisp) pops and settles, two chips; the game's own cue | the ring |
| Environment card pip lights | ✅ | the upkeep's ticks (`envCardsFire`, + Frostbite, Windfall, Deep mines, the tide when it turns); `vfx5EnvLive`: a Frozen arrival (⬆️), Boss surge (⬆️), Quicksand, a High Canopy / Undergrowth dodge, a Sandstorm / Ashy miss, Tall Grass ×2, Rook's Row / Bishop's Path (once a row per 600 ms) | the card straightens and shines (FX4), the pip lights and a ⚡ flashes off it, both fade; new pips: Freezing / Boss surge ⬆️, Tide / High Tide / Windfall / Frostbite / Deep mines / every-N boss gimmicks ⏱, the weather card's 🕐 tab is a ⏱ pip | the same (CSS) |
| Spore / leaf layers (`fieldAmbient`) | ✅ | Spore Cloud, Swamp Fever (spore); Undergrowth, High Canopy, Tall Grass (leaf), after the weather kinds | pixel motes rise from the floor / leaves drift down, a tint; 30 fps, paused while a round resolves | off |

## 2026-12-01 additions (package FIELD3): Funky Spores, Icefall, units a side
Owner FIELD3-1..3 "a" (2026-12-01 07:48). Design: `docs/design/field3-2026-12-01.md` section 4. Rules: the engine's `fieldEffects2Tick`. Code: `bramblewood-fx-v.js` section 9 (`FX.V.funkyTint`, `capsSwell`, `sporeVolley`, the `funky` ambient kind), `bramblewood-fx-a.js` (`landslide` `o.ice`), `arena_app.js` (`BattleMusic.warp`, `field3Vfx`, `funkyStamp`). Lab: `tools/effects-lab/manifest/field3.js` (key F3); GIF `docs/screens/field3/`. The count fields (×N units a side) reuse VFX5's looks once per target.

| Effect | Status | Where it plays | How | Low |
|---|---|---|---|---|
| Funky Spores burst | ✅ | fieldTick `funkySpores` (the Morel Monarch, every 2nd round) | the music bends (delay wobble, lowpass sweep, next bar 15% slower; none at music 0 or with reduced motion), a three-colour tint pulses, the caps swell; then a blue / pink / green spore arcs to each target and bursts; the status look (sleep, confused, Poison `fieldMark`) lands after; sporeWarp / sporePop | the spore only, no tint |
| Funky Spores layer (`fieldAmbient` funky) | ✅ | a Funky Spores fight | spore motes in three colours rise, the glow drifts; 30 fps, paused while a round resolves | off |
| Icefall | ✅ | fieldTick `icefall`, `icefallHit` | icicles drop on the struck units of three columns and shatter (FX.A rocks in ice); iceFall cue; a cold number per unit | as FX.A |

## 2026-12-01 additions (package UIFX1): ART19 art in place, quicker multi-strikes, text effects
| Effect | Status | Where it plays | How | Low |
|---|---|---|---|---|
| Area sprites | ✅ | the conquest map: Arena, Nest, Forge, Flea Market, Raid Banner, group dungeons, daily-dungeon entrances (Daily), Smugglers' Grotto (gate) | ART19 painted tiles (`art/areas/*.png`, lazy) in place of the emoji, accent rim; the emoji comes back if the picture fails; the Codex keeps its emoji (CODEX3) | same (still image) |
| Battle floor + board frame | ✅ | every fight on Maps 0-40 (and the Arena's metal frame) | `art/battlefields/<map>.png` (Maps 0-19 pick shot 1 or 2 per fight) under the map art's scrim, replacing the scene; a 9-slice frame per material (`art/boardframes/*.png`, art19 section 5) under the cards; Rimefire (ash) keeps the plain edge | same (still image) |
| Twin / Triple Strike pace (ANIM2) | ✅ | a Twin Strike, Encore or Coffee swing (engine `frenzy` with `twin`) | the extra swing winds up in half the time (strike x0.7), the beat before it x0.6, the cue x0.4; applied before the speed divides, so every speed setting | same |
| Text effects (TEXTFX1) | ✅ | boss title (jiggle; Dragon Lair flicker), Funky Spores' banner (dance in three colours), a Rare-and-up pull's rarity pill (gradient), Home's Next chip (gradient) | `textFxHTML(text, kind)` + `.tfx-dance / -jiggle / -flicker / -gradient`: translate, rotate, scale, opacity, a sliding background; no filter, no transform | still (reduced motion and Effects Off) |

## 2026-12-02 additions (package CHEST1): the dungeon reward chest
Owner 2026-12-02 21:41 ("do a good chest opening animation. maybe for dungeons reward"). Code: `bramblewood-fx-v.js` section 10 (`FX.V.chestOpen`, `chestStop`, `chestState`; the chest is a box-shadow pixel sprite in three parts, closed lid / flung-back lid / body), `arena_app.js` CHEST1 block (`chest1Items`, `chest1Play`, `chest1ForMatch`) and its three callers. Lab: `tools/effects-lab/manifest/chest1.js` (key C1); GIF `docs/screens/chest1/chest-open-390.webp` (`tools/chest1_gif_2026_12_02.js`); test `tests/chest1-2026-12-02.js`.

| Effect | Status | Where it plays | How | Low |
|---|---|---|---|---|
| Dungeon reward chest (`chestOpen`) | ✅ | a daily dungeon floor won (in place of the card reveal, before the results); the group dungeon's run (before its rewards window); the cosmetic pack (before the item's card) | the chest drops with a thud, a shake (High) and dust; wobbles 1 + the top item's tier (Common 1 ... Legendary+ 4), the seam glowing brighter in that rarity's colour each time, three leak beams (High); a crouch, then the lid bursts: a flash, turning conic rays, up to 40 pixel sparks; the loot rises out of the mouth one by one (rarest last, bigger pop), a glint, Collect. One keyframe track per element and property over one timeline (translate / rotate / scale / opacity); a tap or Enter skips (finish), a second tap, Esc, Collect or a 2.6 s dwell closes; the page under it is inert. chestThud, chestRattle, chestBurst, lootPop; rareRise (Epic+), unlockChime (Rare+ items) | 1-2 wobbles, still rays, 6 sparks; reduced motion: opened from the start, the loot fades in (opacity only); Effects None: no chest |
| Chest card names (CHESTNAME1, 2026-12-25) | ✅ | every chest that gives a card (`chestOpen` and `chestSlots`) | under each card: its name on the rarity colour (10 px, 2 lines, black or white ink), a NEW! chip on a first copy; a tap or Tab + Enter opens the card detail over the chest, which then waits for Collect; in slot mode the caption shows with the item's reveal and the grid's columns widen to fit it | captions stay at Low and reduced motion; None: no chest |

| Three taps (OPEN1, 2027-01-02) | ✅ | every chest the game opens (`chest1Play`; `chestOpen({taps: true})`) | the landed chest waits and breathes; tap 1 strains (the lid lifts a notch), tap 2 cracks (light in the wood), tap 3 bursts; wood chips, shake and glow by its tier; left alone it goes on by itself (1.7 s, then 0.5 s a beat); held 0.65 s it opens at once (`holdAnywhere`) | no chips or shake; reduced motion: no taps, opened as before |
| Cosmetic arrivals (OPEN1, 2027-01-02) | ✅ | every cosmetic won, claimed or bought (`bramblewood-arrive.js`, `BWArrive.show`) | 27 scenes of 1.2 to 2.3 s, one a kind: a decoration drops on your portrait's head, a frame is nailed round a small board, a foil sweeps your favourite card, an emote plays, a title is written on its ribbon; rays and sparks by rarity; transform, opacity, clip-path only, once, no loop | a third of the sparks; None and reduced motion: the finished picture |

## 2026-12-02 additions (package PERSONAL3): worn card looks (skins, finishes, arrival, farewell, card backs)
Design: `docs/design/personal1-2026-12-02.md` (PERSONAL3), SKINS1 sections 1-5 (SKINS1-2 a: board tiles flat, a rim pulse on play). Code: `arena_app.js` PERSONAL3 block (`p3TileCls`, `p3WornFinish`, `p3Landed`, `p3Farewell`, `p3Rival`, the live match's `look` message), `bramblewood-fx-v.js` section 11 (`FX.V.cardArrival`, `cardFarewell`), CSS `.p3s-*` / `.p3-rim` / `.p3-sheen` / `.p3b-*` in `arena_template.html`. Lab: `tools/effects-lab/manifest/personal3.js` (key P3); GIF `docs/screens/personal3/`; test `tests/personal3-2026-12-02.js`.

| Effect | Status | Where it plays | How | Low |
|---|---|---|---|---|
| Card skins (`.p3s-<fx>`: glow, dew, lines, mist, moon, moonrise, bubbles, sand, storm, snow, leaves) | ✅ | Detail card and pack viewer (S2 / S3 move at Effects Medium+); hand, deck and Codex tiles still; board tiles a rim | one layer in the tile (`.p3s-fx` + 2 pseudo-elements), gradients only; loops move by whole pattern periods, transform / opacity; S3 draws as S2 until its frame strip exists (PERSONAL6) | still; None and reduced motion: still |
| Skin rim pulse (`.p3-pulse`) | ✅ | a skinned unit landing (`playLandingImpact`), yours or a rival's | the outline widens and whitens once, 0.3 s | Low: plays; None / reduced motion: none |
| Worn finish (`.p3-sheen`, `.p3-rim.p3f-<finish>`) | ✅ | the Wardrobe's finish on your foil copies and Level 5+ cards: Detail and Nest (the full holo), hand / deck / Codex (the finish's layer held still: no drift, no filter, no mask), board (an outline in its colour); Ember is new (`holo-ember`) | CSS; no per-card filter on hand or board | same (static) |
| Arrival (`cardArrival`, 10 kinds) | ✅ | your units landing; a rival's in PvP and Async | at most 12 pixel bits on one path (ring, swirl, fall, rise, puff, splash, burst) | a third of the bits (at most 4); None / reduced motion: none |
| Farewell (`cardFarewell`, 9 kinds) | ✅ | your units dying, beside the death look per cause; a rival's in PvP and Async | one burst (blow, fall, burst, puff, bloom, drift), one every 0.5 s (the next waits, from where the card was) | as arrival |
| Card backs (`.p3b-<slug>`, 10) | ✅ | every back of yours (deck pile, riffle, draw flips, overdraw, pack and reward backs, the Detail card's back); a rival's on their pile and their cards' flips | an SVG design in CSS (no art yet: PERSONAL6) over every kind; structure / bramble / field keep a corner glyph | static |

`skinAura` (VFX2) stays in the Lab: the skins draw inside the card (one layer) instead of a second layer behind it.

## 2026-12-02 additions (package ENG1202): Prepare, the coin, Huge
Rules: `bramblewood-engine.js` (the `prepare` action, `coinFirst` / `arriveWithCoin`, `hugeTailOf`); this table only describes.

| Effect | Status | Where it plays | How | Low |
|---|---|---|---|---|
| ⬆️ Prepare (`statusFx` prepare) | ✅ | a Prepare unit arrives and a waiting ally loses Wait | `⏳ -N` float on the ally, the Wait ring ticks down (`updateCardWaitDisplay`, waitTick's tone); a log line | as the float |
| The coin 🪙 (`.coin-token`) | ✅ | on the bramble of the side that strikes first this round (odd rounds the enemy, even rounds you) | one small coin at the tile's corner; its tooltip says its skills go first on ties | static |
| Huge (`.is-huge-l` / `.is-huge-r`, `.huge-tail`) | ✅ | a Huge unit on an open board | the card shifts half a slot over its tail cell (CSS `left`: GSAP owns transform and translate on cards; the shift holds while it dies), the tail cell an empty spacer with no "+" | static |

## 2026-12-03 additions (package VFX6): a look for 26 more skills on Maps 0-40
Owner 12-03 15:18 ("view every single unique animation for skills used so far from map 0-40"). Code: `bramblewood-fx-v.js` section 12 (`FX.V`, `vfx6Event`), Lab `manifest/vfx6.js` (key V6, Low variant each), map table `tools/hub/skill_anims.json`. Each under 520 ms, at most ~12 nodes, transform / opacity only; Effects Low smaller, reduced motion and None still.
| Skill | Look | Trigger |
|---|---|---|
| Slow / Prepare | a clock over the unit: hand drags + a z / spins back + -1 (clockDrag, clockRewind) | hit by a Slow unit (once a round) / statusFx prepare |
| Draw | a card back flicks from the deck into the hand (cardFlick) | a draw right after a trigger's drawCard (the round-start draw stays quiet) |
| Immunity | blue ring, shield, the status bounces off in dots (shimmerBounce) | statusFx eng36Resist {immune} |
| Detonate | flash, flames, bits (blastBoom) | statusFx detonate |
| Parasite | a grub burrows in, dust, green throb (burrowScratch) | parasiteAttach |
| Crack | a crack, the Shield splits in two (armourSplit) | shieldSoak {crack} |
| Harden / Embolden | ring glow + a shield / a blade (hardenClang, emboldenRise) | statusFx harden / embolden |
| Pack Howl | sound-wave rings, a wolf's head (howlRing) | triggerFired onAllyPlayed |
| Damage | flash and spark at the impact (sparkZap) | the hit after a triggerFired damage |
| Anchor | chain links drop and clank (chainClank) | an Anchor (or Huge) unit holds against a push, pull, swap or slide (`anchorHold`, ENG1204) |
| Exile Self | wisps spiral, a ring closes (exileWhoosh) | triggerFired onDeath exileSelf |
| Remember | echoes gather into the returned unit (echoGather) | remember |
| Bloom Copy | the copy sprouts leaves and a plus (seedPop) | bloom with a copy |
| Proliferate | poison drops hop carrier to target (hopPlip) | statusFx proliferate |
| Heat | flame and embers (heatKindle) | stateSkill heat on |
| Undead | bones knit, a plus (boneKnit) | undeadHeal |
| Dogfighter | glint, feathers fly off the flyer (featherSnap) | hit on a flyer |
Pointed at existing looks in the hub table: Speed (it is Swift's key in the data: no card has a plain Speed N, so no clock; the Swift dash), Herbalist, Fletcher, Reach, Hunter (Cull claw), Stem (Hatchling pop), Spawner (Brood burst). Left without a look (passives with no moment of their own): Leader, Storm, Sequestration, Meld, Mountain Climber, Feeble, Sunshy, Full Moon, Weakness, Kin Rally, Grant, Armourer, Forge Weapon, Renewal, Core Evil, Inherent Darkness, Skyfall, Excavate, Heavy Metal.

## 2026-12-05 additions (package FX1205): looks for the Maps 0-20 skills that still had none
Plan `docs/design/fx45-2026-12-04.md`, build steps 1-4 (F1, F2, F3, F5 sequestration). Code: `bramblewood-fx-v.js` section 13 (`FX.V`, `fx1205Event`, `leaderArrive`, `rmEvent`), hooks in `arena_app.js` (`leaderThroneVfx` after UIFIX3's once guard; `fxBatchVfx`'s reduced-motion pass). Lab `manifest/fx1205.js` (ids `fun-fx1205-*`; keys F12, F12L Effects Low, F12R reduced motion), map table `tools/hub/skill_anims.json`. One-shot, 380-560 ms, at most ~10 nodes, transform / opacity only (the pip moves by its own `scale` property, the rest are fixed overlays: GSAP owns the card's transform); no filter, blend mode or loop. Effects Low: the pip and one ring or mark. Reduced motion: no motion, the pip (else the badge strip, else the card) holds a flat colour for 250 ms and the cue plays. Effects None: nothing.
| Skill | Look | Trigger |
|---|---|---|
| Natural Leader (F1) | two gold rings swell on its slot, gold glints rise; a plain play adds a small pixel crown (crownTaDa) | the leader's throne arrival (`leaderThroneVfx`, after UIFIX3's guard) or a plain play of the card; once a unit a fight |
| Feeble (F2) | its pip squashes and stretches, a silver ring, a ½ rises (featherHalf) | hit / hitHQ by a Feeble unit, at the impact; once a blow |
| Sun-shy (F2) | its blind pip squashes, a yellow ring, a sun blinks three times over it (sunBlink) | blindMiss by a Sun-shy unit (not at night); once a miss |
| Storm (F3) | a pale blue ring on the ground under it, sparks rise, its pip pops (stormHum) | statusFx stateSkill storm on; again only after it turns off |
| Full Moon (F3) | a silver ring under it, crescents rise, after the moon's own rise (moonChime) | statusFx fullMoon, 260 ms in; once a fight |
| Meld (F3) | a teal ring, bubbles rise, a thread runs to each Meld ally and a bubble pops on it (meldPlink) | play of a Meld unit with another Meld unit on its side; once a unit |
| Sequestration (F5) | a paw over the target, its skills hop to the thief as violet motes, a ring and the thief's pip (the grab keeps FXAUD2's swipeTone and 🫳 floats; seqSnatch as the motes land, 480 ms in) | statusFx sequester |
Weakness: no new look. Its doubled hit already carries the DN 💢 damage mark (markWeak), FX.B's weak stamp (`resistHit`) and the "Weak x2" pill; the hub table points it at `st-resist-weak-hit`. The hub's list of Maps 0-40 skills without a look: 19 -> 11 (Mountain Climber, Kin Rally, Grant, Armourer, Forge Weapon, Renewal, Core Evil, Inherent Darkness, Skyfall, Excavate, Heavy Metal: the plan's steps 5 on and F5's other rows).

## 2026-12-05 additions (package FX1206): looks for the Maps 21-35 skills that still had none
Plan `docs/design/fx45-2026-12-04.md`, F4, F5 (the rest), F6 (Core Evil, Inherent Darkness). Client only, from events the engine already sends. Code: `arena_app.js` block `FX1206:BEGIN` … `FX1206:END` (`fx1206Vfx`, `fx1206Look`, cues `FX1206_CUES` from SoundKit's tone / noise / sweep), CSS `.fx1206*` in `arena_template.html`; hooks: `renderVfxForEvent` (before the effect batches), the summon portal steps aside for a Fossil, your pitch's Dark Points event says `pitch` and Core Evil plays from `ui16PitchToGrave`'s landing (hand-off `matchState._fx1206Pitch`). Lab `manifest/fx1206.js` (ids `fun-fx1206-*`; keys F13, F13L Effects Low, F13R reduced motion; the game's functions through `fx-src-extra.txt`), map table `tools/hub/skill_anims.json`, test `tests/fx1206-2026-12-05.js`.
| Skill | Look | Trigger |
|---|---|---|
| Forge Weapon (F5) | its pip pops (orange ring), the hammer strikes twice with sparks (FX.V.repairSparks), the blade arcs into the free slot, which bumps (SkillFX.lootArc) (forgeRing) | equipLaid {forged, byUid, slot} |
| Excavate (F5) | in place of the summon portal: a dust ring on the Fossil's slot, stone chips, a stone tint that fades off the Fossil; the digger's pip pops (fossilDig) | spawn {kind: revive, fossil}, 140 ms in |
| Skyfall family (F5) | a rock falls out of the sky onto the target, its shadow growing, and lands with the blow: dust ring, chips (skyWhistle as it starts to fall). It takes the game's Bolt hand-off (`pendingBolt`), so FX.A's thrown stone and the plain glyph with its launch sound step aside; the card's own crash-down on play (`sum-skyfall`) stays | the next ranged blow after a Missile trigger (not one aimed at the bramble) or a Skyfall play |
| Kin Rally (F4) | a spark runs from the played ally to the Kin Rally unit, whose pip pops (kinHorn); the +N/+N is the game's statChangeVfx | namedBuff +N/+N right after its onAllyPlayed trigger |
| Armourer (F4) | the same spark, and a steel glint runs over the ally (armourTing) | namedBuff +0/+N right after its onAllyPlayed trigger |
| Grant (F4) | the same spark to the granting unit's trigger pip (grantChime); the 🎁 float stays. On another hook (On Ready) the spark runs from the granter to the ally | statusFx grant |
| Inherent Darkness (F6) | as FX.B's ★ lands over the card (400 ms in), its ★ pip pops and dark motes lift off it (darkTick); the "+N★" float and the pill's bing stay | devilry {uid, amount: its Inherent Darkness} |
| Core Evil (F6) | a dark flare where the card sinks (your pile, or the CPU's pitch slot), its ★ rises, embers (darkTick); the pitch chip that flies to the ★ pill stays | devilry {pitch}: yours as the card lands, the CPU's from the engine |
Each once an event object; transform / opacity on fixed overlays and the pip's own `scale` (FX1205's squash keyframes); no filter, blend mode or loop. Effects Low: the pip and one mark; reduced motion: FX1205's 250 ms flash (`.fxv-f12-flash`) on the pip and the cue; Effects None: nothing.
Renewal: no new look. It is Cleanse's shorthand and its round-start cleanse already plays Cleanse's band of light and motes (`cleanseVfx`), cleanseTone and "✨ Cleansed" (undead: the Bleed tint and float); the hub table points it at `sk-cleanse`. The hub's list of Maps 0-40 skills without a look: 11 -> 2 (Mountain Climber and Heavy Metal: both need an engine event, plan F7 / later A).

## 2026-12-05 additions (package FX1207): Heavy Metal and Mountain Climber
Plan `docs/design/fx45-2026-12-04.md`, F6 (Heavy Metal) and F7. Two cosmetic engine events (no rule reads them; outcomes and RNG draws unchanged): an ore gain's `stone` / `metal` event carries `bonus` (Heavy Metal's extra, from `addOre`), and `climb {side, uid, defId, hazard}` comes from `climbsPast` when Mountain Climber is what lets a hazard pass a unit by (Frigid, Scorching, Scorched Ground, Eruption, Wildfire Front, comets, lava, petrify, Landslide, Icefall, Avalanche, the Landslide skill, Earthquake; not a Relict, not a unit Flying or a Resist spared first). Code: two kinds in `arena_app.js`'s FX1206 block (`fx1206Look` / `fx1206Vfx`), CSS `.fx1206-tick`, `.fx1206-hold`, `.fx1206-climber`; climb has no battle-log line. Lab `manifest/fx1207.js` (keys F14, F14L, F14R), map table `tools/hub/skill_anims.json`, test `tests/fx1207-2026-12-05.js`.
| Skill | Look | Trigger |
|---|---|---|
| Heavy Metal (F6) | on each Heavy Metal unit of that side: its 🤘 pip pops (steel ring), a +1 🪨 (or 🔩) drops onto it with a thunk (dust ring, chips) and floats off (heavyClank: a power chord on an anvil) | stone / metal {bonus} |
| Mountain Climber (F7) | a climber scrambles up three footholds on the card, a dust puff at each step, the 🧗 pip pops at the top (climbScuff: three boot scuffs going up); once a unit a round | climb {uid, hazard} |
Effects Low: the pip and the +1 / one dust puff and the pip; reduced motion: the pip's 250 ms flash and the cue; Effects None: nothing. The hub's list of Maps 0-40 skills without a look: 2 -> 0. FX.F's once-a-match "+1 ore" badge on a Heavy Metal unit (`resourcePassive`, `PASSIVE_ON`) steps aside for the tick.

## 2026-12-07 additions (package VFX1207): field and map accents, the core loop's juice
Proposals `docs/design/vfx-proposals-2026-12-06.json` (prop-01 to prop-14 are now `existing`). Code: the `VFX1207` block in `arena_app.js` (`VFX7_LOOKS`, `vfx7Burst`, `vfx1207Round`, `vfx7Hit`, `vfx7Land`, `vfx7Death`, `vfx7End`), CSS `.vfx7-*` in `arena_template.html`, Lab `tools/effects-lab/manifest/vfx1207.js` (ids `fun-vfx1207-<look>`; keys V7 High, V7M Medium, V7L Low). Cosmetic only: no engine change, no new event names; the sound cues are the other agent's.
**Accents.** One short pass at each round start (never a loop), at most ~12 sprites in one fixed layer over the board (`.vfx7-layer`, CSS-shaped spans moved by WAAPI transform / opacity; no filter, blend mode or canvas): the main map's atmosphere plus up to two of the fight's unique fields, rotating. Effects Medium draws about 60% of the sprites, High all; Low, None, reduced motion and a hidden tab draw none. Every BIOME3 renamed field (`FIELD_AS`) and Tunnel Wind has a look; 14 maps have an atmosphere.
| Look id | Field / map | What shows |
|---|---|---|
| `stillWater` | Still Water (Lilypad Reach) | pale ripples spread on the water |
| `seaSurge` | Sea Surge (Sea Grotto) | foam bands and spray surge up the board |
| `cypressKnees` | Cypress Knees (Gatorback Swamp) | low green mist creeps along the floor |
| `mangroveRoots` | Mangrove Roots (Mangrove Shallows) | drips fall from the roots |
| `lianas` | Lianas (Canopy) | leaves spiral down from the vines |
| `stranglerFig` | Strangler Fig (Deep Jungle) | dark leaves drift down |
| `eyesInWater` | Eyes in the Water (Sable Swampmire) | two pairs of amber eyes blink in the water |
| `owlCalls` | Owl Calls (Old Bramble) | an owl's eyes blink at the top edge, a feather drifts down |
| `wolfHowl` | Wolf Howl (Pinewood Taiga) | cold breath and moon glints |
| `tremors` | Tremors (Eye of the Volcano) | dust shakes loose from above |
| `echoes` | Echoes (Caves & Alcoves) | rings echo out from the centre |
| `frogChorus` | Frog Chorus (Murgle Mayhem) | green frogs hop, rings widen on the water |
| `fernThicket` | Fern Thicket (Redwood Deep) | fronds and spores drift |
| `prairieGrass` | Prairie Grass (Long Grass) | gold seed streaks blow across |
| `oceanSwell` | Ocean Swell (Open Blue) | a wide soft swell rolls up the board |
| `driftingFloes` | Drifting Floes (The Ice Floes) | ice chips slide across |
| `thinIce` | Thin Ice (Frostfen) | glints crack across the ice |
| `geyser` | Geyser (Rimefire Springs) | steam columns and hopping droplets |
| `caveIn` | Cave-in (Caves & Alcoves) | pebbles fall, dust hangs |
| `waterfallSpray` | Waterfall Spray (Waterfall Gorge) | spray beads rise |
| `burrowDust` | Burrow Dust (The Long Burrow) | brown dust motes drift |
| `floodedForest` | Flooded Forest (Jungle River) | teal ripples spread |
| `jungleDusk` | Jungle Dusk (Deep Jungle) | amber fireflies wander |
| `glowingFungi` | Glowing Fungi (Deep Jungle) | cyan spores rise |
| `puffballs` | Puffballs (The Mycelium Deep) | tan spore puffs rise |
| `monsoon` | Monsoon (Deep Jungle) | slanting rain streaks |
| `coveTide` | Cove Tide (Smugglers' Grotto) | a foam line runs up, shell glints |
| `risingWater` | Rising Water (The Sunken Grove) | drops and rings rise |
| `reflections` | Reflections (The Glimmer Depths) | gold glints flicker |
| `blackWater` | Black Water (The Deep Dark) | dark bubbles rise |
| `tunnelWind` | Tunnel Wind (Ice Hollow) | wind streaks blow down toward your side |
| `map2` | Clovermead: drifting seed fluff (prop-01) | white fluff drifts on the breeze |
| `map5` | Gannet Cliffs: foam at the cliff foot (prop-11) | foam lines at the floor |
| `map11` | Old Bramble: moth flutter (prop-02) | three pale moths flutter |
| `map17` | Savanna Reaches: long grass bends (prop-12) | grass streaks sweep across |
| `map20` | Pale Desert: heat shimmer (prop-10) | faint bands wobble over the salt |
| `map21` | Pinewood Taiga: snow slips off the branches (prop-14) | clumps fall from the top |
| `map23` | Ice Hollow: breath mist and drip glints (prop-03) | a cold mist and a glint down an icicle |
| `map24` | Frostfen: slow falling snow (prop-04) | large flakes fall |
| `map26` | Edelweiss Meadow: pollen shimmer (prop-05) | pollen specks twinkle |
| `map28` | Rimefire Springs: rising steam (prop-06) | steam wisps rise |
| `map30` | Basalt Steps: cooling glow (prop-13) | embers glow low |
| `map34` | Waterfall Gorge: spray haze (prop-07) | a faint haze at the rim |
| `map35` | Bamboo Forest: falling leaves (prop-08) | single leaves spiral down |
| `map36` | Jungle River: night beetles and low mist (prop-09) | beetle glows blink over mist |
| `win` | Victory: gold glints | glints sparkle over the board with the sign |
| `lose` | Defeat: drifting ash | ash falls over the board |
| `castleDust` | Castle destroyed: rubble dust | dust and rubble at the fallen castle |
**Core loop (Medium and High).** Hits: 4-7 damage one ring on the target, 8+ (or any castle blow) a bigger ring and, at High, one ray burst, a crit a gold double ring and two ray bursts; light hits unchanged; at most six hit looks in 400 ms. Card landing: a flat dust ring (bigger for a card over 15 Health), two chips at High. Death: a ground ring and rising motes (three at High) beside the death look. Feeble (prop-19): the attacker's tile sags (its own `translate` / `scale`) and a feather drifts down, at Low too. End beat: gold glints on a win, ash on a defeat, rubble dust at a fallen castle. Timing: drawn from the same event the number uses (`flashDmg`, the hitHQ number, `playLandingImpact`, `deathVfx`, `showEndSign`), so it lands with the sound cues.

## 2026-12-07 additions (package VFXC): skill looks for Maps 0-40, and text VFX
Code: the `VFXC` block in `arena_app.js` (`VFXC_LOOKS`, `vfxcLook`, `vfxcSkillVfx`, `vfxcImpact`, `vfxcWordColour`, `vfxcLane`, `vfxcTag`, `vfxcChain`, `vfxcCaveEcho`, `vfxcRoundTag`, `vfxcTitle`), CSS `.vfxc-*` and `.df-word` in `arena_template.html`, Lab `tools/effects-lab/manifest/vfxc.js` (ids `fun-vfxc-<look>`, `fun-vfxc-text-<name>`; keys VC High, VCM Medium, VCL Low). Cosmetic only: no engine change, no new event names. Budget as VFX1207: finite passes, at most 28 live pieces and 6 looks in 400 ms, transform / opacity only, Medium about 60% of the pieces, Low / None / reduced motion / hidden tab nothing (the floating words and sounds stay).
**Skill looks** (the 13 Maps 0-40 skills that were word-only; each keyed to the skill's own event):
| Look id | Skill | Event | What shows |
|---|---|---|---|
| `stampede` | Stampede (Overwhelm) | `overwhelmHQ` | dust puffs trail from the unit to the castle, a gold ring lands there |
| `ambush` | Ambush | `hit` with `ambush` | two dark slashes cross the target |
| `momentum` | Momentum | `statusFx` momentum | three gold chevrons climb off the unit |
| `recoil` | Recoil | `statusFx` recoil | chips fly back off the unit, a dust ring |
| `bulwark` | Bulwark | `statusFx` bulwark; `hitHQ` with bulwark | grey stone blocks rise into a wall at the foot |
| `siege` | Siege | `hitHQ` with siege | a crack opens on the castle tile, rubble arcs up |
| `landslide` | Landslide | `fieldTick` landslide | rocks drop onto each unit hit and burst on the ground |
| `sunshy` | Sun-shy (prop-15) | `blindMiss` by a Sun-shy attacker | sun rays flare at the card's top, a shade drops over it |
| `purblind` | Purblind | `blindMiss` by a Purblind attacker | question marks wheel over its head |
| `molting` | Molting | `statusFx` shed (molt) | pale shell flakes drift off the unit |
| `fencing` | Fencing | `hit` by a Fencing attacker | two thin blades cross the target |
| `pack` | Pack | `play` beside a packmate | a dashed link joins the two units |
| `packLeader` | Pack Leader | `play` of a Pack Leader | two gold rings and links to up to three of its pack |
**Text VFX.**
| Effect | Event | What shows |
|---|---|---|
| `fun-vfxc-text-word` status words on a pill | `floatText` of a status word (Poisoned, Bleeding, Stunned, Shielded, Burning, Frozen, Evaded / Miss, Blocked, Weakened, Confused) | a dark pill with an edge in the status colour (`vfxcWordColour`); numbers are unchanged; every Effects level |
| `fun-vfxc-text-lane` numbers never pile up | two or more numbers on one card within 450 ms | each starts 20 px lower and a step to the side (`vfxcLane`, four lanes) |
| `fun-vfxc-text-size` numbers follow their amount | a damage / heal number | 1-2 a little smaller, 14+ the biggest (heavy 8+ and crit as before) |
| `fun-vfxc-text-chain` chain counter | `chainLightning` (the jumped units are in `ev.uids`) | a gold "Chain x3" pill rises over the first unit (`vfxcChain`) |
| `fun-vfxc-text-cave` cave crit echo (prop-26) | a crit in a cave (Map 33, Echoes, Cave-in) | one slow pale ring after the crit (`vfxcCaveEcho`) |
| `fun-vfxc-text-round` round tag (prop-27) | `roundStart` | a "Round N" pill at the field's top washed warm to cool by the hour (`vfxcRoundTag`) |
| `fun-vfxc-text-title-frost` (prop-24) | Map 22's title card | rime grows along the letters (`vfxcTitle`) |
| `fun-vfxc-text-title-reeds` (prop-25) | Map 4's title card | the letters rise and settle in a wave (`vfxcTitle`) |

## 2026-12-07 (package SFX2): the sound gaps after SFX1207
Owner 08:26 ("beefup the sfx"). Audit: `docs/design/sfx2-2026-12-07.md`. Cues are synthesized from SoundKit's primitives (FX.V cue table, `bramblewood-fx-v.js` section 14, sound only; the field one-shots in SoundKit), go through the cue gate (cap, 45 ms / 300 ms repeats, Master 0, Effects 0) and play from Effects Low up and under reduced motion. Sampler: `docs/audio/sfx2-sampler.opus` (`node tools/audio/sfx_sampler.js --sfx2`).

| Event | Cue | Sound |
|---|---|---|
| ⬆️ On Emerge / 💀 On Perish / ⚔️ On Strike (`triggerFired` onSpawn / onDeath / onAttack) | `trigRise` / `trigWisp` / `trigClash` (VFX2's, On Perish now 200 ms) | a rising triangle; a falling sigh; a bright clash. Under reduced motion through `SoundKit.hookCue` (was the generic chime) |
| 🛡️ On Struck (`triggerFired` onAttacked) | `trigStruck` | a padded knock, then two answering notes (was the generic chime); the badge glow stays |
| Wither lands / ticks (`statusFx wither`, `witherTick` once a round) | `witherTone` / `witherTickTone` | a dry falling sigh with dead-leaf crackle |
| Frightened, Choking (Sulphur Fumes) | `frightTone`, `chokeTone` | a shiver of three falling notes; a muffled cough |
| Wakeful shakes off Sleep, Burn doused / rolled off (`en20Douse`, `en20Roll`), a status Resisted (`eng36Resist`, not Immunity's shimmer) | `wakeTone`, `douseTone`, `rollTone`, `resistTone` | a bright blink up; a water fizz and a drop; two tumbles and a tick; a glassy deflect |
| Swarm attacks with its bonus up / its bonus rises (board hooks) | `swarmBuzz` | band-passed wing grains over a faint hum; at most once in 260 ms (cue gate `GAP`) |
| A Flyer's melee swing (once a round a unit) | `flySwoop` | a falling wing whoosh and a beat |
| The wind starts or turns (`wind`) | `windGust` ('tail' / 'head' / 'cross') | rising at your back, falling at you, two puffs across |
| Bulldoze ploughs to the centre (`hit` prong bulldoze, once a swing) | `bulldozeRumble` | a rolling low rumble with grit, ending in a thud |
| Barrage (`statusFx barrage`) | `volley` | four quick bowstrings |
| A fight's field, on its first round (at most two families, the map's first) | `fieldWind` / `fieldWater` / `fieldHeat` / `fieldCold` / `fieldSpores` / `fieldStone` | soft one-shots under 1.1 s on the ambience group (ducked by big hits; dropped at Reduced sound). Families: FX.V `SFX2_FIELD` over all 45 VFX1207 looks |

## 2026-12-07 additions (package VFXD): creature idles, three skill looks, text pops that never overlap
Code: the `VFXD` block in `arena_app.js` (`vfxdKind`, `vfxdIdle`, `vfxdTick`, `vfxdScree`, `vfxdStreak`, `vfxdOre`, `vfxdGlints`, `vfxdVfx`), the lanes in the `VFXC` block (`vfxcLane`, `vfxcLaneY`, `vfxcTag`), CSS `/* VFXD:BEGIN */` in `arena_template.html`, Lab `tools/effects-lab/manifest/vfxd.js` (ids `fun-vfxd-*`). Proposals prop-16 to 18 and 20 to 23 are `existing`; prop-28 (light shafts) stays turned down.

**Creature idles** (decorative: Effects Medium about 60% of the pieces, High all; Low, None, reduced motion and a hidden tab none). One timer (a tick every 1.4-3.2 s, no frame loop) plays one idle on a card whose own random wait has run out, only while the board stands still (a fight on screen, no round playing out); at most 3 live (2 at Medium). The pieces live inside the card's art box (`.ico`: clipped, under the frame, the rarity band and the stat numbers), sized in `cqw` / `cqh`, moved by WAAPI transform / opacity; the art moves only by its own `translate` / `scale` / `rotate`.
| Idle | Cards (card data: `species`, `archetypes`; `animal` from `tools/animal_tags.py`) | Wait a card | What shows |
|---|---|---|---|
| `sea` (prop-20) | an `Ocean` / `Coral Reef` creature that is no bird (about 77 cards) | 5-8 s | small bubbles rise from the lower art to its top, swaying |
| `bird` (prop-21) | a bird with `Mountain`, `Coastal`, `Ocean`, `Eagle` or `Vulture` (about 37) | 7-9 s | the bird puffs its feathers twice and settles; down feathers slip off its sides |
| `lizard` (prop-22) | a `Desert` reptile, no `Snake` or `Turtle` (5) | 11-17 s | a one-pixel foot shuffle, then a twitch and a pinch of sand off its back corner |
| `swamp` (prop-23) | a `Swamp` / `Mangrove` reptile (about 11) | 9-14 s | a slow blink (a lid sweeps down over the art and lifts), then ripple rings at the waterline |

**Skill looks** (Medium and up, added to FX1206 / FX1207's looks, which stay):
| Look | Skill | Event | What shows |
|---|---|---|---|
| `vfxdScree` (prop-16) | Mountain Climber (`mountainClimber`) | the card's landing (`playLandingImpact` -> `vfx7Land`); the skill's own `climb` event (a hazard passes it by) keeps FX1207's climber | stone chips tumble off below the card, a dust puff at its foot |
| `vfxdStreak` (prop-17) | Skyfall and its Missile-trigger family | the `hit` / `hitHQ` / `evaded` FX1206 claims as the rock's blow (`FX1206_SEEN`), timed by `eighthHitAtMs` | one thin streak drops from the field's top onto the target and lands with the blow |
| `vfxdGlints` (prop-18) | Heavy Metal (`heavyMetal`) | `stone` / `metal` with `bonus` (Heavy Metal's part) | each gain lights one more glint up the carrier's right edge (counted per card, up to five; clear of the Health number), the newest the brightest |

**Text pops** (coordinator, after `docs/screens/vfxc/390-text-pops.webp`): numbers, status words and the "Chain xN" pill share one table a card (keyed by its uid). A new pop starts one step below the lowest pop still rising there (where it is now, from floatText's rise path: no layout read), so an older pop is always above and ahead of it; the step clears the tallest pop (48 px on a phone, 72 px wider). Every pop rises the same 54 px (the random travel is gone); the chain pill starts from floatText's spot and rises on its path. Lab `fun-vfxd-text-lanes`.

## 2026-12-07 Sound outside the fight (package SFX3)
Owner 08:26 ("beefup the sfx"). Audit `docs/design/sfx3-2026-12-07.md`. Sound only (SoundKit cues; no look, no text), built from `tone()` / `swell()` /
`fnoise()` / `sweep()`, through `cueGate` (cap, repeats, Reduced sound, Master 0, the Effects slider). Sampler `docs/audio/sfx3-sampler.opus`
(`node tools/audio/sfx_sampler.js --sfx3`).
| Cue | Moment (call site) | Sound |
|---|---|---|
| `packReveal(tier)` | a pack card turns face up (`openPackAnimation`), with `cardFlip` | by `RARITY_TIER_BANDS` index: Common a plain pluck (140 ms), Rare (4+) a brighter two-note, Epic (7+) a short high shimmer and three notes, Legendary (11+) shimmer, a slow two-note swell and a top note (about 1 s) |
| `newCard` | "New card!" in a pack, "Card unlocked!" on the rewards (`rewardCardsReveal`) | a paper flick and a rising four-note chime (was the shared `unlockChime`) |
| `forgeUpgrade` | the Forge levels up (`forgeUpgradeBtn`) | an anvil ring, embers, a rising three-note chime |
| `disenchant` | Melt and the bulk melt (`forgeMeltBtn`, `openForgeBulk`; fuse keeps `materiaForm`) | an ember hiss sweeping down and four falling sparkle notes (was the fight's `burnAway`) |
| `xpFill` | the XP bar fills on the map after a fight (`pl1XpOnMapShow`, not when calm) | a soft rising six-note run over a breath of noise; `pitchChime` / `heroLevel` stay |
| `achievement` | an achievement claimed (`wireAchievementsPanel`) | a bright three-note chime over a soft low bell (was the fight's `buffUp`) |
| `nodeUnlock` | a hidden skirmish found on the map (`renderConquestSubTab`) | a paper flick and two soft chimes |
| `mapOpen` | a map's first look this session (`showMapVeil`), the world map revealed | the paper unroll, a footstep and a chime swell (about 1.1 s) |
| `merchantBell` | the wandering merchant found (`visitWanderer`) | a two-ring shop bell and a coin jingle |
| `rewardClaim` | quest, errand and reward-rush claims (`questRewardFlight`, `rewardRush`) | coins pour into a wooden box, a two-note chime |
| `energyRefill` | the free daily Energy and a capsule (`openEnergyPanel`) | a rising fill and a bright ping (was `gold`) |
| `deckSave` | a deck saved (`commitDeckDraft`) | a soft wooden clack and a paper settle (was `codeImport`) |
| `deny` (changed) | every refusal (about 20 calls: a deck not ready, no keys, not enough gold ...) | a soft low "nope": two muffled low triangle notes (was two square-wave buzzes) |
Entering a sub-map plays `mapUnroll` (it called `play('whoosh')`, the card-slap cue). The progress chimes (`packReveal`, `newCard`, `achievement`,
`mapOpen`, `forgeUpgrade`, `nodeUnlock`) send a little to the bus reverb (none at Reduced sound). All are under a light hit's peak and RMS.

## 2026-12-07 additions (package VFXE): the card close-up's holographic foil shader
Owner 14:13 ("one additional vfx/card vfx/shader"). A real WebGL layer, the third kind in `bramblewood-shaders.js` (`foil`, beside `scene` and `map`), on the art box (`.ico`) of the card close-up (`openCardDetail`: the Codex and the deck editor). Lab `fun-vfxe-foil`.
| Part | What shows |
|---|---|
| Band | a diagonal rainbow stripe that slides and turns with the mouse or the finger (`fingerClient`: never the tilt sensor, so no permission prompt); it drifts slowly by itself when nothing moves; four brightness steps, six hue steps, brighter over light art |
| Sparkles | about 2% of the art's bright cells (luma over 0.55) blink as one-cell plus shapes |
| Pixel steps | everything is worked out per art cell: the picture's own pixels, in whole multiples so a big picture steps in chunks of about 96 across; the canvas is drawn `image-rendering: pixelated` |
| Tilt | the close-up's own hover tilt (CS-C, `mountDetailCard`); no second tilt is stacked on it |

**Strength** (`foilStrength(tier, shiny)`): Common, Uncommon, Starter and Quest none; Rare, Very Rare and Super Rare light (half: a fainter band, fewer sparkles); Epic and up full; a foil or Shiny copy (the Wardrobe finish, an owned foil, an owned Shiny copy) always full.
**When**: Effects Medium or High with shaders on (`shadersEnabled()`, which is off under reduced motion and at a picked Low / None). Effects Low: the CSS foil only; None or reduced motion: nothing moves; no WebGL or a picture it cannot read: the CSS foil.
**Cost**: one layer (one GL context) for the page: a reopen moves it onto the new card and swaps the texture, the close frees the context (`foilOff`), and a host that leaves the page frees it too (the shared loop). About 15 fps, half resolution, paused off screen and in a hidden tab. Changing the finish or skin in the close-up redraws the card face and ends the foil until the next open.

## 2026-12-08 additions (package VFXF): Swarm's tribe flourishes
Owner 11-28. A Swarm hit with its bonus up (`labSkillFx`, once a round a unit) plays its family's look, attacker to target (`vfxfSwarm` -> `vfxfLook`); no family: FX6's `bugCrawlVfx`. Family: the picked Swarm Types, else every Type the card is (`BramblewoodTaxonomy`), first match in `VFXF_FAMILIES`. **bees** (bee, wasp, hornet, fly, gnat): a cloud, gold stinger streaks. **ants** (ant, insect, arachnid, myriapod): a marching line that piles on. **birds**: a V swoops, pecks twice. **reptiles** (reptile, amphibian): three hops, a splash ring. **canines** (canid, hyaenid): a howl ripple, a ring of slashes. **rodents** (rodent, lagomorph): a low zigzag scurry. **fish** (fish, ocean, crustacean, cephalopod, cnidaria): a school wheels round the target, a bubble. `swarmBuzz(fam)`: brighter, chirps, bubbles, patter, howl, hop and splash; ants keep the flutter (one in 260 ms). 4 + 2 a Swarm point pieces (16 at most, about 60% at Medium) land with the blow, gone by 900 ms; transform / opacity, VFXC's 28-live cap; none at Low / None, reduced motion or hidden. Lab `fun-vfxf-<family>`.

## 2026-12-08 (package SFX4): the skills' own cues
Owner 12-07 08:26 ("beefup the sfx"). Audit: `docs/design/sfx4-2026-12-08.md` (17 Maps 0-40 skills whose moment played only a shared cue). Cues are synthesized from SoundKit's primitives in the SoundKit block (`arena_app.js`), wired in `bramblewood-fx-v.js` section 15 (sound only; Effects Low and up, and under reduced motion), each under 400 ms and no louder than a heavy hit, through the cue gate (cap 14 / 7, 45 ms repeat, Reduced sound, Master 0, the sliders). `SoundKit.skillCue(name)` plays one and the shared cue the game plays for the same moment stands aside once (`SFX4_ASIDE`). Effects None keeps the game's own calls (On Kill's snap plays at every level). Sampler `docs/audio/sfx4-sampler.opus` (`node tools/audio/sfx_sampler.js --sfx4`).

| Skill (event) | Cue | Sound | Stands in for |
|---|---|---|---|
| Snipe (`arrow` with `snipe`) | `snipeShot` | two lock-on ticks, a sharp crack, a whistle down | Arrow's bow draw and loose (the impact stays) |
| Electricity (`electricity`) | `arcZap` | a crackle and a buzzing arc down | `shockTone` (only when no arc follows) |
| Wave (`wave`, a unit's push) | `waveSurge` | a swell and a spray | `splash` |
| Delivery (its On Ready resource) | `deliveryDrop` | a parcel bump, a plip, a ping | the resource coin (`gold`); the On Ready check stays |
| Nursing (`heal` cause nursing) | `nurseMend` | two warm notes and a bubble | the heal chord |
| Frostbite (`statusFx frostbite`) | `frostNip` | an icy tick and a small chime | `freezeChime` |
| Landslide (`earthquake` with landslide) | `landslideRumble` | rolling gravel over a low slide | `earthquakeTone` |
| Excavate (`spawn` revive, fossil) | `excavateDig` | two scrapes, a low knock, a clink | the spawn `buzz` |
| Pounce (`pounce`) | `pounceLeap` | a crouch rustle and an upward whoosh | (layered; the hit's impact stays) |
| On Kill (`triggerFired` onKill) | `killSnap` | a jaw snap and a low thud | the generic trigger chime (SoundKit `HOOK_CUE`) |
| Pack (`statusFx pack`, 420 ms in) | `packYip` | two quick yips | `momentumTone` |
| Intimidate (a swing into it) | `intimidateGlare` | a low glare with a trembling note | (layered on that hit, once a round) |
| Daunt (`statusFx daunt`) | `dauntShiver` | a falling shiver | `curse` |
| Regenerate (its own `heal`) | `regenPulse` | a soft heartbeat and a rising swell | the heal chord |
| Cure (`statusFx cure`) | `cureRinse` | a rinse and a clean ping | `cleanseTone` |
| Guardian (`hit` with `guardianRedirect`) | `guardianBlock` | a wooden thunk and a steady note | (layered on the hit, once a round) |
| Poison Barbs (`thorns` from a barbs unit) | `barbsSting` | a prick and a venom drip | `thornsTone` |

## 2026-12-08 (package ENGSK1208): Desperado, Hasten, Miasma, Carrion {action}
Owner 23:16. Every look and sound is an existing one; no new cue.

| Skill (event) | Look | Sound |
|---|---|---|
| Desperado, second swing (`frenzy`, `twin`, `desperado: true`) | Twin Strike's: the "⚔⚔ Twin Strike!" float, `FX.V.twinSlash` blades, `rageFlare` | `twinShing` |
| Desperado, 2x taken (the `hit`'s `mods` carry `fragile`) | Fragile's damage-number mark 🦴 | `markFragile` |
| Desperado / Miasma chips | the generic skill pip (`eng28GenericPips`): 🤠 / 🤮 with the registry line as its tip | none |
| Hasten (swing order only, no event) | its 🏃 chip, the registry line as its tip (was "Speed +2, adjacent allies Speed +1"); the Speed badge no longer adds 2 | none |
| Miasma (`statusFx miasma`, `totals` per status) | the replayed unit's status counts set to `totals`, a "🤮 +N" float (poison colour), a log line (`ui.engsk1208-log-miasma`) | Proliferate's `poisonApply` |
| Carrion N (`statusFx carrion`) | unchanged: "🦴 +N" heal float, its log line | unchanged |
| Carrion {action} (`triggerFired` onAnyDeath, keyword `carrion`) | the action's own look (an Empower's buff float ...) | the action's own cue |

## 2026-12-09 additions (package VFXG): Desperado, Hasten and Miasma get their own looks
The three ENGSK1208 skills (owner 12-08 23:16) had only shared looks (the table above). `bramblewood-fx-v.js` section 16, in FX.V's pixel style (sprites painted by one box-shadow, transform / opacity only, one rect read a card, no filter, blend mode or loop, at most ~14 nodes). High: the whole look; Medium: fewer bits; Low: the minimal one; reduced motion: nothing moves, the pip (else the badge strip, else the card) holds a flat colour for 250 ms (`FX.V.vfxgFlash`) and the cue plays; Effects None: nothing. Lab `fun-vfxg-desperado`, `fun-vfxg-hasten`, `fun-vfxg-miasma` (manifest/vfxg.js). Frames: `docs/screens/vfxg/`.

| Skill (trigger) | Look (High; Medium; Low) | Sound |
|---|---|---|
| Desperado, second swing (`frenzy` with `desperado`) | `lastStand`: a red heartbeat rings out twice, a pixel hat pops over the card and tips its brim, dust kicks up at its feet, two glints (520 ms); Medium: no glints; Low: one ring and the hat. Twin Strike's blades and Frenzy's 💢 `rageFlare` (with its tile `filter`) step aside; the float reads "🤠 Desperado!" (its TX name) in place of "⚔⚔ Twin Strike!" | `lastStand` (two low heartbeat thumps, a lone rising twang), in place of `twinShing` |
| Desperado, while on (25% of its Health or less: it takes 2x) | the lasting mark, CSS on the tile (`arena_template.html` VFXG, class `is-desperado` from `vfxgDesperado`, kept in step by `boardCardHTML` and `updateCardHpDisplay`): a red ×2 tag on its Health plate and its 🤠 pip ringed in ember at every level and under reduced motion; a dashed ember frame round the tile at Medium and up. Static (no loop); a fogged unit shows none | none (the hit's Fragile 🦴 mark and `markFragile` stay) |
| Hasten (no event: `FX.V.hasteSync` after each board render reads the 👢 pips' own rule, `_hasteQuick`, not printed Quick, not aloft) | `hasteGust`: a flat pale swirl under the Hasten unit, three wind streaks run to each neighbour it makes Quick, a boot hops over each and its 👢 pip squashes (≤ 560 ms); Medium: two streaks; Low: one streak and the pip. When a Hasten unit first shows (no neighbours: the swirl alone) and when the set it makes Quick gains a unit (from the nearest Hasten unit on that side), per fight; a unit that loses Quick is forgotten, so a regain gusts again; a render that changes nothing plays nothing | `hasteGust` (two airy puffs, a light tick) |
| Miasma (`statusFx miasma`, its first of a round per Miasma unit) | `miasmaHaze`: a sour green haze with a violet core rolls over each enemy still holding a token, from the Miasma unit's side, three puffs a unit, 90 ms apart; their token pips swell (≤ 560 ms + 90 a unit); Medium: two puffs; Low: one. The "🤮 +N" float on each stays | `miasmaWaft` (a low sour breath, a two-voice wobble), once a tick; `poisonApply` on each stays |

## 2026-12-09 additions (package VFXH): looks for the Maps 0-20 skills that still had none
**How they were found.** The skill table's "none" and "floating text / sound only" rows (and the keys newer than it), crossed with the skills on Maps 0-20 cards: the hub's map lists, fight decks and Skirmish rewards for Maps 0-20 (`tools/hub/skill_anims.py`'s set) plus `canonical/card-obtain-maps.json` up to 20 (452 cards; Level skills included; keys expanded with `tools/skill_params.py`), each checked against what the game draws today. Most "none" rows got looks in later packages (Swift's dash for Speed, Mighty, Sturdy, Natural Leader, Lone Wolf, Keen Sense, Feeble, Remember, Decay, Dry's heat bend, Shadow, Supreme, Loyal and Kinship's condition glow, Hemorrhage, Greater Poison, Slash & Burn's scorch, Bola, Shock Bolt, Rampart). Still without a look of their own, by Maps 0-20 carriers: **Poison Barbs 10** (Poison's apply look only; SFX4's `barbsSting` waited on a Thorns event that barbs-only units never send), **Pickpocket 1** (Field Mouse, its Level 3 skill: a float), **Coffee 1** (Honeyjoe Brewer, Level 5, Map 6 packs: a float, then Twin Strike's blades and Frenzy's 💢), **Field Breaker 1** (Weathervane Swift, Map 7 packs: a float), **Broodmother 1** (`broodkeeper`, Wolf Spider Mother, Map 8: the shared buff aura), Anadromous 1 (Wrong-way Salmon, Map 13: a stat line the map picks, no moment of its own: skipped). Nursing (6 carriers) already plays FX.H's `healingMend` at Medium and up; its hub row pointed at the generic heal and now points at `sk-healing-mend`.

Code: `bramblewood-fx-v.js` section 17 (`vfxhEvent`, from `M.onEvent` after `vfxgEvent` and from `M.rmEvent`); the cue swaps and step-asides in `arena_app.js` (marked `package VFXH`); no engine change (every event already existed). Lab `manifest/vfxh.js` (ids `fun-vfxh-*`; keys VH High, VHM Medium, VHL Low, VHR reduced motion), hub rows `tools/hub/skill_anims.json`, test `tests/vfxh-2026-12-09.js`, GIFs `docs/screens/vfxh/`. Pixel sprites painted by one box-shadow, transform / opacity only, one rect read a card, no filter, blend mode or loop. High: the whole look; Medium: fewer bits; Low: the minimal one; reduced motion: nothing moves, the pip (else the badge strip, else the card) holds a flat colour for 250 ms (`vfxgFlash`) and the cue plays; Effects None: no look, the cue stays.

| Skill (trigger) | Look (High; Medium; Low) | Sound |
|---|---|---|
| Poison Barbs (`statusFx poison` with `via:'barbs'`, once a blow) | `barbsPrick`: three barbs shoot from the struck unit into the one that swung at it, a green ring and two drops on it (≤ 580 ms, 6 nodes); Medium: two barbs and the ring; Low: one barb and its pip. FX.B's poison look on the attacker stays (the status) | SFX4's `barbsSting` in place of `poisonApply` |
| Pickpocket / Disarm (`sk2 disarm`) | `pocketSnatch`: a paw dips over the victim (or the floor slot the weapon lay on), the weapon arcs over to the thief, a purse pops on it with two coins, its 👛 pip pops (≤ 720 ms, 5); Medium: the paw, the weapon, the purse; Low: the weapon. The 🫴 float stays | `pocketSnatch` (a cloth swish, two coin clinks; was `swipeTone`) |
| Coffee (`statusFx coffee {twice}`, then `frenzy {coffee}`; once a round a unit) | `coffeeJolt`: a cup pops over the card and jitters, two curls of steam, jitter marks flicker at its sides (≤ 600 ms, 5); Medium: one curl; Low: the cup. For its second swing Twin Strike's blades, Frenzy's 💢 (`rageFlare`) and the "⚔⚔ Twin Strike!" float step aside; "☕ ×2" stays | the game's `coffeeTone` (Twin Strike's `twinShing` steps aside) |
| Field Breaker (`fieldBreak`, 340 ms in: after the card lands) | `fieldSnap`: a broom sweeps across the unit, two puffs of dust, a pause mark and a crack on each Environment card, up to three (≤ 640 ms, 9); Medium: one puff and the marks on two; Low: the broom; with no Environment card on screen the mark pops over the unit. "🧹 Field broken" stays | `fieldSnap` (two broom brushes, a glassy stop; was `swipeTone`) |
| Broodmother (`namedBuff {broodkeeper}`, 320 ms in: after the new unit lands) | `broodTend`: a silk thread runs from the Broodmother to the unit an ability made, a web blooms on it, two glints (≤ 680 ms, 4); Medium: the thread and the web; Low: the web. The shared buff aura (`espritAura`) steps aside; the stat pop stays | `broodTend` (a silk zip, a warm plink; was `buffUp`) |

**Cost at 4x CPU** (390 px, fight 5-3 with its decorative loops paused in every run, a card simulation on the other core; 6 plays a run, medians of n = 4; scratch probe, not committed). The look's own script, median (max) a play: `barbsPrick` 6.0 ms (32), `pocketSnatch` 5.7 (42), `coffeeJolt` 5.5 (10), `fieldSnap` 14.9 (34: up to three Environment-card rect reads), `broodTend` 11.5 (45). With its rendering, the look alone (called directly vs an empty window of the same length): 266 / 279 / 146 / 109 / 140 ms a play; long tasks 15 / 19 / 2 / 22 / 30 against 2 / 1 / 0 / 7 / 6 idle (per 6 plays). FX.V's shipped looks measured the same way: `lastStand` 292 and `seqSnatch` 177 ms a play (`twinSlash` came out at -202: the method's noise is about ±200 ms a play). The full game path against the HEAD build (task ms per 6 plays, before -> after; long tasks): Poison Barbs 7301 -> 7025 (33 -> 42), Pickpocket 2803 -> 5831 (2 -> 35; before it was only a float), Coffee 6430 -> 5788 (43 -> 30; Twin Strike's blades and the 💢 no longer play for it), Field Breaker 4318 -> 5869 (10 -> 36), Broodmother 6674 -> 6711 (35 -> 44).

## 2026-12-14 additions (package CD1): big blows land with weight, the felling blow in slow motion
Owner 12-13 23:36: "fun and HUGE to players. Attention to detail." Code: the `CD1_HIT` block in `arena_app.js` (`cd1Slam`, `cd1Flash`, `cd1Kick`, `cd1Finale`, `cd1Vignette`, `cd1FinaleHold`), called from the hit's impact in `renderVfxForEvent`; CSS `.cd1-flash`, `.cd1-vignette`, `.cd1-bar`, `.dmg-float.df-slam` in `arena_template.html`; cue `SoundKit.finalBlow`. Lab `tools/effects-lab/manifest/cd1.js` (ids `fun-cd1-*`; keys CD1 High, CD1M Medium, CD1L Low). Looks only: the engine, the CPU and the replay's order never read any of it.

| Moment (trigger) | What shows | Off |
|---|---|---|
| A big blow (`hit`, 6+ damage, not blocked) | at the impact: a 60-90 ms hit-stop (GSAP's clock; 6 = 60, +4 a point), the target's tile white for two frames fading in 0.11 s (`cd1Flash`), the field kicks toward the blow and settles (`cd1Kick`: a WAAPI `translate` on `.battlefield`, 2.4 px at 6, 3.8 at 15, then `shakeStrengthForHit`'s 16-100 curve up to 10 px; Medium 60%; never twice in 150 ms), the number pops to 1.85x and settles bigger (`df-slam`, 42 px / 28 px on a phone) | hit-stop: reduced motion, Effects style Minimal, any speed above 1x. Flash and kick: below Medium, reduced motion |
| A kill (`hit` whose damage takes the replay's copy of the target to 0, any size) | the same, +15 ms of hit-stop, a brighter, longer frame (0.15 s), +1 px of kick, the number to 2.05x | as above |
| The felling blow (`hitHQ` that takes the shown castle Health to 0 while the engine's castle is down) | a 90 ms freeze, then 600 ms with GSAP and every running Web Animation at half speed; a vignette, two letterbox bars and a 3.5% push-in of `#battlefieldInner` (held to the bottom when your own castle falls); the `finalBlow` cue (a sub boom, a falling sweep under an airy swell, a held ring), the ambience ducked; the replay's castle-fell stop waits for it (`cd1FinaleHold`), so the castle's fall and the end sign play at 1x | slow motion: reduced motion, Minimal, any speed above 1x, a boomerang's own finale (UI14). Vignette, bars, push-in: below Medium |
| The hit's field shake | moved from the wind-up (`bigBlowShake` at the event's start, before the blow landed; an archer's shook as it drew) to the impact (`cd1Kick`); a castle hit keeps `hqHitBigVfx`'s earthquake at its impact | |
| A boss's entrance (`bossEntrance`, as the versus opener closes on any boss fight: Maps 5, 10, 15, 20, 25 Reef Tyrant, 30 Tar Monarch, 35 Cenote Warden, 40 Sloth Titan / Cave Warlord / Deep Troll King) | the name's band wears its map's colours (FX.G's map theme via `cd1BossTheme`: band `a` / `b`, trim lines, the name's `glow` and `ink`; reef teal, swamp olive, forest green, volcano ember), slams in at 12% with the board's tremor (delayed 0.16 s to land with it), one shine runs across, gone in 1.4 s (was 1.85); any tap clears it in 0.18 s (`cd1BossLife`, a capture `pointerdown`; the tap still does its job). The Dragon Lair's card keeps its gold and 3.5 s, and clears on a tap too. Lab `fun-cd1-boss` (M25, M30, M35, M40, TAP) | below Effects Low: none (as before); reduced motion: still, no shine, gone on time |
| Living tiles (TILES1-CORE, `eqSlotMarks` adds `cd1TileHTML(kind)`: one `.cd1-tile` behind the card, two pseudo-elements, CSS loops on transform / translate / opacity, periods dividing 12 s, `cd1TilePhase` keeps a re-drawn row's loops in phase) | Deep Water: two rings ripple out at the unit's feet, wider than the card (3 s). Hot Coal: embers rise at the card's sides (2 / 2.4 s; replaces the slot strip's `filter:brightness` loop). Confusion Spores: violet puffs swell over the card's top (3 s). High Ground: pale chevrons rise at its sides (2.4 s). Camouflage: two leaves sway and shimmer, peeking from its sides (3 s alternate). Stage: a warm spotlight beam sways over the unit with a pool of light at its feet (3 s alternate; the only one drawn over the card, faint). Same on an empty slot. Lab `fun-cd1-tiles` (DW, HC, SP, HG, CA, ST) | none at Effects Low / None; still in reduced motion |
| Mud's splat (`floorTick {kind:'mud', action:'wait'}`, Mud's Wait on entering) | a flat mud ring at the unit's feet and drops thrown up and out (6 at High, 4 at Medium; `.cd1-mud` fx1206 nodes, 480 ms), the `mudSplat` cue (a wet squelch, a low plop, a drip); the ⏳+N float stays. Lab `fun-cd1-mud` | below Medium, reduced motion: the float and sound only |
| A Trap's snap (`hazardSprung {kind:'trap'}`, in `vis5HzSprung`) | two toothed steel jaws slam together at the unit's feet in 90 ms, rattle, fade (640 ms), a pale ring where they meet; with VIS5's jolt, the number and the `bite` cue. Lab `fun-cd1-trap` | below Medium, reduced motion: VIS5's flash only |

## 2026-12-14 additions (package TILES1-FIELDS20): the tile fields' moments
The six Maps 0-20 fields that lay tiles (owner's design session 12-13). Code: `tf20Vfx` / `tf20Ring` / `tf20Rings` in `arena_app.js` (called from `renderVfxForEvent`), the tiles keep TILES1-CORE's marks and CD1's living looks; `FX.A.landslide` gained two shapes (`o.spire` stone spires, `o.log` logs; `.fxa-rock.fxa-spire`, `.fxa-rock.fxa-log` in `bramblewood-fx-a.js`); five cues (`channelsRise`, `branchRustle`, `stalactiteDrop`, `timberFall`, `nightChill`; Mud Flats reuses CD1's `mudSplat`). Lab `tools/effects-lab/manifest/tf20.js` (ids `fx-tf20-*`, key TF20). Looks only. ✅ live

| Moment (trigger) | What shows | Off |
|---|---|---|
| Gator Channels (`fieldTick gatorChannels`, round 1, `ev.cols`) | a flat blue ring at the foot of each channel slot, both sides, staggered left to right (`tf20Ring`, 620 ms); then Deep Water's living ripple (CD1) | below Low, reduced motion: the cue and the tiles only |
| High Branches (`fieldTick highBranches`, round 1) | the same ring in leaf green; then High Ground's lift (CD1) | as above |
| Mud Flats (`fieldTick mudFlats`, each Ebb) | a mud splat on each empty mud slot (`cd1MudSplat`); a unit standing there splats with its own Wait (`floorTick mud wait`, eqVfx) | as above |
| Stalactites (`fieldTick stalactites`, `ev.uid`) | two stone spires drop onto the unit and kick up dust (`FX.A.landslide(..., {spire:true})`); its `stalactiteHit` floats the number and shakes it; a flyer shows 🪽 | below Low: the cue, the number |
| Timberfall (`fieldTick timberfall`, `ev.uids` / `ev.col`) | logs tumble onto the column's units (or its empty slots), both sides (`{log:true}`), the board's `erupt-rumble`; each `timberfallHit` floats its number | as above |
| Desert Chill (`fieldTick desertChill`, night rounds) | SkillFX's `frostChill` on the chilled unit, the `nightChill` cue once a round | below Low: the cue |

### 2026-12-18 (UIUX1-D): Conquest map boss reveal [CSS]
✅ live. A locked boss sits in layered drifting fog with two red eyes at the top of the trail; on the first open with him unlocked the fog slides off to both sides, the eyes light and the name lands (reduced motion: a fade). CSS animations only (transform / opacity, no per-frame JS, no filter on cards). Hook: `mapBossWire`; lab entry `map-boss-reveal-uiux1d` (manifest/uiux1d.js).

### 2026-12-19 (UIUX1-D2): Conquest map fog of war lift [CSS]
✅ live. Everything above the stops still to fight sits under a brown fog gradient with a "Clear X to reveal more" tag. After a won stop the fog slides up from 18% below (`fogLift`, 700 ms, opacity + transform) and the newly shown stops fade in (`fogNew`, 600 ms); under reduced motion only the fade. CSS keyframes, once per win, no JS per frame. Lab: listed in the effects table; no live demo card (it needs a map).

## 2026-12-18 additions (package FIELDKINDS2): the field kinds on the board
The engine's `FIELD_KINDS` placed on Maps 1-40 (`rules.fieldKinds`). Code: `fieldKindRows` / `fkLogText` / `fkVfx` in `arena_app.js` (FIELDKINDS2 block); no new cue: each reuses the status's own.

| Moment (trigger) | What shows | Off |
|---|---|---|
| A kind's Environment card | one card per kind (its icon on the kind's biome colour, the rule on three lines); ⏱ for a round kind, ⬆️ for an arrival kind | - |
| An arrival kind (`fieldTick fieldKind`, `hook:'spawn'`) | its card lights at once (`vfx5EnvLive`); the unit floats the kind's icon and +1/+1, +2 ❤️, +1 ⏳, Wet or Quick! (`trigger`, `waitTickTone`, `drip`, `quick` cues), the `boon-touched` glow | reduced motion: the float only |
| A round kind (`fieldTick fieldKind`, `hook:'round'`) | its card lights with the upkeep (`envCardsFire`); a heal floats icon +N (`healTone`), Charged Skies' lightning its number (`shockTone`) | as above |
| Lumber a kind pays (`lumber` with `fieldKind`) | the usual Lumber float; the kind's card lights; Beaver Dams at once, War Chest with the upkeep | - |

## 2026-12-19 additions (package CHEST3): dungeon chests by kind, then a slot grid of the chest's size
Owner 2026-12-19 03:06 ("do the chest opeing animation for dungeons - then depending on the size (and design) of the chest, it shows, 1x3, 2x3, 3x4... etc size of slots"). Code: `bramblewood-fx-v.js` section 10 (`FX.V.chestSlots` is `chestOpen` in slot mode; `CHEST_KINDS`, `chestKindIx`, `chestCell`), `arena_template.html` CHEST3 block (the grid, the sockets, the name), `arena_app.js` CHEST1 block (`chest1Play` passes the kind names and the moment; `chest1ItemsOfMatch` and `gdRewardsShow` mark it). Lab: `tools/effects-lab/manifest/chest3.js` (key C3); frame strips `tools/chest3_frames_2026_12_19.js` (`docs/screens/chest3/chest3-wood-390.webp`, `docs/screens/chest3/chest3-bramble-390.webp`, `docs/screens/chest3/chest3-gilded-1366.webp`, `docs/screens/chest3/chest3-bramble-844x390.webp`); test `tests/chest3-2026-12-19.js`. No new cue: CHEST1's four and SFX3's packReveal.

| Effect | Status | Where it plays | How | Low |
|---|---|---|---|---|
| Dungeon chest kinds (`chestSlots`) | ✅ | a daily dungeon floor won (every floor, 1 item too), a `chest:true` node won, the group dungeon's floor / run | the kind: the smallest grid that holds the loot (wood 1x3, iron 2x3, gilded 3x4, bramble 4x4), one size up for a boss (10th-floor mini-bosses too), a run cleared or a Legendary-tier item. Each its own palette (pine and brass; oak, steel and gold; red lacquer and gold; dark heartwood, bramble straps with thorns and berries, an amethyst lock) and size (x0.75 to x1.15); 1, 1, 2, 3 wobbles; its name lands with the thud; at the burst its grid of sockets springs up, the loot flies out of the mouth face-down into the first sockets (60-90 ms apart), then each rolls and flips by rarity as soon as it is in (CHEST2; a rare tier's repeat x .6 quicker, the rarest last); the sockets left over stay dim; a short landscape screen puts the chest and Collect left of the grid, and the chest and cells shrink to fit the height | Low: 1-2 wobbles, 6 sparks; reduced motion: opened, the faces fade one by one; None: no chest |

## 2026-12-23 additions (package DOPA1): rank up, achievement unlocked, item found
Owner 2026-12-23 07:37 ("we need to perfect dopamine cycles like opening packs, opening dungeon rewards, getting items ... achievements, and of course, ranking up"). The audit of every reward moment: `docs/design/dopa1-audit-2026-12-23.md`; these three scored lowest. Code: `bramblewood-fx-v.js` section 10b (`FX.V.rankUp`, `achvPop`, `itemGet`, `dopaStop`, `dopaState`; built on the chest's `chestTrack`), `arena_app.js` DOPA1 block (`dopaRankNote` from `saveRatingLocal`, `dopaAchvCheck` from `soonCheckMilestones`, `dopaItemGot` from `grantKitItems`, one queue: never two at once, never over a chest, the pack opener, a reward reveal, a story or the first-deck window), `bramblewood-fx-f.js` `H.resultsShown` (a kit chip on the results; the achievement medal's chime). Lab: `tools/effects-lab/manifest/dopa1.js` (key DP); frame strips `tools/dopa1_frames_2026_12_23.js` (`docs/screens/dopa1/`); test `tests/dopa1-2026-12-23.js`. No new cue: rareRise, leaderSlam, heroLevel, unlockChime, achievement, shelfPick, pickup, CHEST1's lootPop.

| Effect | Status | Where it plays | How | Low |
|---|---|---|---|---|
| Rank up, new tier (`rankUp`, big) | ✅ | a fight that takes you into a ranked tier for the first time (PvP, live ranked, online raid), over its results 2.2 s after they show | dim; the old crest trembles as the new tier's light builds, cracks in two; the new crest slams down with a jolt, rays and sparks; its name, "New tier!", five pips, the reached one pops; tap / Esc skips, again closes; about 2.4 s, then 2.6 s | no tremble or jolt, 6 sparks; reduced motion: a fade; None: a toast |
| Rank up, sub-rank (`rankUp`) | ✅ | a sub-rank climbed, or a tier reached again | a card drops from the top, its label turns over, the new pip pops with a ring; never blocks; 2.9 s | reduced motion: a fade; None: a toast |
| Achievement unlocked (`achvPop`) | ✅ | an achievement ready outside a fight (a fight's own stay with its results chip, which now chimes) | a card drops from the top, the achievement's medal (bronze, silver, gold, crystal by tier) swings in on its ribbon and shines; a tap opens Achievements; 3.3 s | reduced motion: a fade; None: a toast |
| Item found (`itemGet`) | ✅ | kit items from a notice, a weekly tier or the Trail (where you tapped); a kit item on a fight's results (over its chip) | the pack pops up and wobbles, each item springs out in its colour with its name, then drops back in, the pack squashing; any tap ends it; about 2.8 s for two | no wobble or sparks; reduced motion: a fade; None: the toast |

## 2026-12-24 additions (package DOPA2): level gifts, achievement stamp, Forge stat count, notice seal
Owner 2026-12-23 07:37 ("we need to perfect dopamine cycles ... levelling up ... collecting quests/notices and achievements"). The next weakest moments of the audit (`docs/design/dopa1-audit-2026-12-23.md`, "After DOPA2"). Code: `bramblewood-fx-v.js` section 10c (`FX.V.levelGift`, `achvStamp`, `statCount`, `sealCrack`, on 10b's `dopaRun`, which gained `o.onImpact` (once, at the settle or as it closes), `o.onDone` and `o.tap = 'skip'`), `arena_app.js` DOPA2 block (`dopa2LevelGot` from `res3CheckLevelTrack`, `dopa2AchvStamp` from `wireAchievementsPanel`, `dopa2NoticeSeal` from `openQuestsModal`, `dopa2ForgeCount` from `forgeTemper`) and the DOPA1 queue (a claim goes first and cuts a non-blocking moment short, which plays again; the reward rush, ribbon, level star and map XP bar hold the other moments but not a claim). Lab: `tools/effects-lab/manifest/dopa2.js` (key D2); frame strips `tools/dopa2_frames_2026_12_24.js` (`docs/screens/dopa2/`); test `tests/dopa2-2026-12-24.js`. No new cue: woodKnock, achievement, lockBreak, unlockChime, CHEST1's lootPop, VFX3's countTick.

| Effect | Status | Where it plays | How | Low |
|---|---|---|---|---|
| Level gifts (`levelGift`) | ✅ | a level reached: right after FX.F's "Level N!" star (or the results' / map's XP bar), after the packs the level gave | a card drops from the top: the star with N pops and turns, each gift pops in from its icon with sparks (lootPop): the track's Maple Leaves and Dust, the card it gave (by name), its pack; a look the level opens (Old Kingdom at 10, Silver at 15, Ancient at 25) pops with unlockChime and a ›, and a tap opens the character editor; never blocks; 3.4 s; its leaves / card toast stays quiet | no turn, no sparks; reduced motion: a fade; None: the old toasts |
| Achievement stamp (`achvStamp`) | ✅ | Claim / Claim all on the Achievements page | the row's medal (its own colours), big and tilted, slams down onto it (woodKnock), it squashes, a ring, sparks, the ✓ pops, the achievement chime; the rush starts at the stamp, the row redraws after; Claim all: one after another, one rush; 0.78 s | no tilt or sparks; reduced motion: a fade; None: the rush at once |
| Forge stat count (`statCount`) | ✅ | a copy tempered in the Forge, as the temper ends (inside the 0.9 s hold after the LEVEL burst; the hold keeps its length) | each stat that grew pops over its plate on the card and counts up, a tick a step (countTick, a registered integer so a skip or a strip steps it), a green +N rising; the counted one steps back for the next; all shrink into the card; a tap skips to the end values | reduced motion: the end values fade in; None: nothing (as before) |
| Notice seal (`sealCrack`) | ✅ | a notice or quest claimed on the Notices board (on the note where the redrawn board has it) | a wax seal with the notice's rank hex (or the quest's icon) stamps onto the paper (woodKnock), trembles, cracks in two with wax bits (lockBreak); at the crack the "Rank A notice!" ribbon and the reward rush; 0.82 s; a tap skips to the crack | no tremble or bits; reduced motion: a fade; None: the ribbon at once |

## 2026-12-24 additions (package CHEST4, with LOOT1): the slot show of every dungeon chest; the loot magnet; kill drops
Owner 2026-12-24 15:49 ("my favourite type of box opening is gilded chest. Except, don't list the number of slots, put the slots inside the chest itself ... the slots quickly ping up to their rarities ... they slow down when theyre about to reach their desired rarity"), 15:53 ("no need to roll within them. Just show them what they earned, from low rarity to high rarity, really quickly ... Higher pitch for higher rarity. The base pitch gets higher very very slightly each time they keep getting high rarity loot") and 16:03 (currency and Materia faces, one swappable place). Code: `bramblewood-fx-v.js` section 10, the CHEST4 block (`c4Plan`, `chestClimb`, `chestPitch`, `chestFit`; cues `chestPing`, `chestReveal`), `arena_template.html` CHEST2 / CHEST3 blocks (the open chest frame, faces in `currentColor`, tags, ring, rays, impact frame, flash, wave) and the LOOT1 rules (`.rr-pull`, `.loot1-drop`), `arena_app.js` CHEST1 block (ranks by `roadRarityStep`, `chest4Face`), `rewardRush` (the magnet) and the LOOT1 block (`loot1Roll`, `loot1Spawn`, `loot1Gather`). Lab: `tools/effects-lab/manifest/chest4.js` (key C4); frames and video `tools/chest4_frames_2026_12_24.js` (`docs/screens/chest4/chest4-gilded-big-390.webp`: the Legendary holds at Super Rare, then rushes; `docs/screens/chest4/chest4-wood-plain-390.webp`, `docs/screens/chest4/chest4-bramble-big-1366x768.webp`, `docs/screens/chest4/chest4-iron-plain-844x390.webp`); test `tests/chest4-2026-12-24.js`.

| Effect | Status | Where it plays | How | Low |
|---|---|---|---|---|
| Chest slot show (`chestSlots`) | ✅ | every dungeon chest (a daily dungeon floor won, a `chest:true` node, the group dungeon) | the chest drops and wobbles (its own light, no rarity leak), bursts and dives into the open chest: lid with its name, walls, two straps, the hasp, the NxM inside (no count; empty cells bare); the slots won pop in one by one, a touch slower towards the last; all climb Common to their rarity together, a colour and a tick a rank, slowing near their own (below Epic 0.5-1 s, Epic-Unique ~2 s, Legendary+ ~4 s), Epic+ names as they climb, teases (a pause before the 2nd / last ping, or a long hold then a rush of pings, a heartbeat in a long hold); a Rare+ landing rings and glows with its chord; the Epic+ slots, mixed in the first cells, slide into order; then the items show lowest first (60 ms; Rare+ 110 ms with a ring and sparks; Epic+ 150 ms), each `chestReveal` at `chestPitch(rank, streak)` | med: no shake; low: no impact frame (a flash), half the sparks; reduced: open from the start, sorted, short, opacity and colour steps only; none: no chest |
| Chest big win | ✅ | a Legendary+ top slot, last | the others dim, it trembles (heartbeat), time stops 220 ms on an impact frame (black, its white silhouette, speed lines), a white flash, then it shows at 1.5x with a shockwave, sparks, turning rays, `leaderSlam` and the Legendary swell; a shake (High) | low: the flash only; reduced: none |
| Loot magnet (`rewardRush`) | ✅ | every claim's reward rush (notices, weekly quests, errands, achievements, the Trail) and a fight's kill drops at its end | the icons burst out of the claim and litter the ground round it with a bounce (a fight's drops lie where they fell), the tally's rows pulse, then each lifts and is pulled into its row along a curve, the farthest first and faster and faster, each ticking its number (a rising tick) | low: 16 icons at most, no pulse rings; reduced and none: the numbers change, nothing flies |
| Kill drop (`loot1Spawn`) | ✅ | a map fight: an enemy unit that falls for good, 30% of the time (LOOT1-1) | a maple leaf (and, 1 drop in 200, an Iron Shard) pops out where it fell with a hop and a bounce, a shadow under it; then it lies still (no loop), riding the camera, until the magnet takes it | reduced: no hop; none: not shown (still paid) |

## 2026-12-31 additions (package PACKART1): the painted packs and their opening [CSS]
- ✅ **Pack model** (`.pk-obj` over the Detail card's engine, `mountDetailCard`): front, back and two edge planes; it leans to the pointer by up to 12 degrees, a tap or a sideways drag turns it, the light (`.dc-glare::before`) follows by transform. The edges leave once the pack tears: the browser's 3D sorter cut the strip and the cards at an edge's plane.
- ✅ **Tear** (`.po2-strip`): the strip rips from the end the hand starts at, its torn part lifts at the finger, light in the best card's rarity colour grows out of the gap (`--tear`, `--best`), then the foil flashes (`po2Burst`, .6 s), three card backs rise out (`.po2-rise`) and the wrapper drops away under them. 650 ms from tear to first card, as before.
- ✅ **Waiting pack**: float (3 times), halo (6) and scissors (6), then nothing asks for frames. Reduced motion: the pack fades, the cards fade in.
- Pictures: `tools/art/art33_packs.py`; the strip and the open front are the front picture cut along one line (`--cut`).

## 2026-12-31 (package TRANSIT1): page openings
`PAGE_OPEN` in `bramblewood-ui-places.js`: codex (cover, leaf, 300 ms), deck (door, cloth, 300), shop (flaps, bell, 300), arena (gates, cheer, 360), dungeons (stone steps, deep echo, 375). Transform and opacity only; once a minute a page; a tap or key ends it; reduced motion: 225 ms cross-fade. Not in the Effects Lab.
## 2026-12-31 additions (package VILLAGE2): the village's moments [CSS + one small canvas]
`vlPlay(steps, end)` in `bramblewood-village.js`: a list of [ms, step, sound]; a tap ends it, reduced motion and Effects "None" show the end with the same sounds. Transform and opacity only; the squares share one canvas in art pixels, at most 90, 30 pictures a second, then nothing asks for frames.
- ✅ **A place opens** (`vlOpening`, 3.2 s, once ever; the second in a visit 0.6 s): `lockBreak`, three `markShell`, `growthSwell`, `unlockChime`; then the keeper's line (`vlGreet`).
- ✅ **A new age** (`vlComeOfAge`, 5.6 s, four in the game): `storyLetterbox`, `pawnStep`, `leaderFanfare`, `featherFlutter`; banner and leaves.
- ✅ **A place grows** (`vlGrow`, 1.2 s) · **first look** (`vlFirst`, 1.2 s, the leaves part) · **an old save's first visit** (`vlWelcome`, 2.6 s, one light down the road).
- Not in the Effects Lab: they need the scene; `docs/design/village2/strip.js` shows them frame by frame.

## 2027-01-01 additions (package EXFX1): the Expedition's own moments [CSS + `art/expedition/props.webp`]
`expScene(t, done)` in `bramblewood-expedition-ui.js` (`expFxOf`: which cue at which part, which bits fly); styles `.ex9*`. Real cards go in, real cards come out, on the activity's painting; 1.2 / 0.95 / 0.75 s; a tap, a key or Back ends it. Transform and opacity (the Altar's ash: a clip in 9 steps). Reduced motion and Effects None: no scene, one sound.
- ✅ **Laboratory** (`ex9Dip`, `ex9Up`): down into the vat, a stir, up again. `exDip`, `exBrew`, `exLift`.
- ✅ **Forge** (`ex9Hammer`, `ex9Struck`, `ex9Heat`): three blows on the anvil, the card glows hotter, the last blow makes it. `forgeHit` x3.
- ✅ **Altar** (`ex9Rise`, `ex9Shaft`, `ex9Ash`): it rises over the stones, a shaft of light takes it; what is given up burns away first. `exRise`, `exBurn`, `exLight`.
- ✅ **Campfire** (`ex9Flare`, `ex9Warm`): the flames stand up, the camp turns warm; Rest: the moon crosses; Drill: three hops to a drum; Kindle: the card goes in. `exFlare`, `exDrum`.
- ✅ **Temple** (`ex9Slab`, `ex9Lit`, `ex9Sign`): the ground turns slab by slab under your leader and two cards, the blessing's sign drops. `exWave`, `exSeat`.
- ✅ **Shop** (`expTillFx`): Shells hop to the shelf, a paw stamp, the thing flies to the army; Reroll deals the shelf (`riffle`); Trim cuts the card (`exSnip`). Ghosts only: `pointer-events:none`, 0.7 s. `exTill`.
- ✅ **The day's boss** (`expArrive`, `ex9Boss`): three steps, each nearer (`exStep`), then its face; once a boss. **The run's end**: each win lights with a rising note (`exTally`), the stamp comes down (`exStamp`), leaves for ten wins.
- ✅ **Signs of life** (`expIdle`, `.ex9life`): bubbles, sparks, a candle, the fire, a ripple, a swinging lantern by the host; about 20 s after each draw, then still.
- Not in the Effects Lab: they need a run; `tools/fx/exfx_strip.js` shows them frame by frame.

## 2027-01-02 additions (package BOAST1): what the rival says about his first hand [CSS]
`expBoastHTML`, `expBoastTold` in `bramblewood-expedition-ui.js`; styles in the BOAST1 block. Strips: `tools/fx/exfx_strip.js --only '^b-'`.
- ✅ **He says it** (`exbSay`, `exbDeal`): after the rival has come in, the bubble pops and three backs are dealt. **The answer** (`exbBack`, `exbFace`): the middle card turns over in 0.46 s (`cardFlip`), he speaks (`castleEmote`: a laugh, or a surprise when you caught him), the Shield flies to your bramble or to him (`exHung`, `shieldDrop`). Fight is on the page from the first frame.

## 2027-01-02 additions (package EXANIM1): the Expedition between its activities [CSS]
`expWas` (what the page looked like at the tap), `expAfter`, `expWalk`, `expArrive2`, `expHudFx` in `bramblewood-expedition-ui.js`; styles in the EXANIM1 block. Transform, opacity, clip-path; no loop. Strips: `tools/fx/exfx_strip.js --only '^x-'`.
- ✅ **Merge** (`exTwinL`, `exTwinR`, `exOne`; `exMerge`) · **a card joins, one leaves** (`exJoin`, `exLeave`) · **a heart breaks** (`exHalfL`, `exHalfR`; `exCrack`) · **a win is hung up** (`exHung`; `exTally`, a note higher each).
- ✅ **The walk** (`exWalk`; `pawnStep`), the only one that holds the next page: 0.52 / 0.43 / 0.34 s · **an act unrolls** (`exUnroll`, `exDot`, `exLoom`) · **a rival comes in** (`exCome`, `exMarch`) · **a mode opens** (`exDoor`) · **a leader leads** (`exLed`) · **ten wins** (`ex9Tally`, `ex9Seal`).
- ✅ Small: `exHop`, `exPin`, `exUnfold`, and a number that changed floats off its pill (`data-plus`, `exPlus`).

## 2027-01-01 additions (package FXGAPS1): fights, the moments with nothing to see or hear [px sprites, FX.V section 16]
`exfxEvent` in `bramblewood-fx-v.js` (tables `EXFX_STATUS`, `EXFX_HIT`, `EXFX_AIR`, `EXFX_DRIFT`, `EXFX_TRIG`). Each under 460 ms (a field's drift 760), once a round a unit; reduced motion: the sound. A new kind gets a row here, then `tools/fx/gaps.js`.
- ✅ Leech drinks / lets go (`leechSip`, `leechDrop`) · Wet drips, dries (`wetDrip`, `dryPuff`) · Tide washes over the middle (`tideWash`) · Haunted's ghosts (`hauntDrift`) · Magnet (`magnetTug`) · Crosswind, Haste (`crossGust`) · Enfeeble's drooping blade (`droop`) · slipping (`slipSkid`) · can't pay (`noPay`) · ink (`inkCloud`).
- ✅ Tiles: laid stone by stone in their own stuff, crumble at the end (`tileLay`, `tileCrumble`). Field hits fall on the unit (`fallOn`). A field's grains drift (`fieldDrift`: sand, spores, water, vines, stone, flame, leaves). Small states: a sign pops (`stamp`).
- ✅ Sounds only: crab claws, Fortify, dusk (`phaseSigh`), a fuse, a fizzle, a scab closing, rain, boss gimmicks, boons; triggers: per turn `turnTick`, On Hit `hitAnswer`, On Healed `healAnswer`, an ally arriving `allyCall`.
- ✅ **Seventeen cues the game asked for by name and nobody had made** (each call was silent): `coin`, `thud`, `thunder`, `puff`, `pop`, `whoosh`, `drum`, `horn`, `brass`, `celesta`, `glitch`, `anvil`, `rageRoar`, `reward`, `win`, `tap`, `tick`.

## 2027-01-01 (package VFXRUN1): the moments of a fight a player sees most [one small canvas each, stepped by transform]
`bramblewood-fx-v.js` section 18 (`FX.V`), called through `vrLook` in `arena_app.js`. Timing and strength: `docs/knowledge/combat-juice.md`. Lab: `manifest/vfxrun1.js`.
- ✅ **Contact** (`contact`, six frames, 0.3-0.4 s): flash, star, broken star, bits that fly on with the blow. One shape a kind: star, flames that rise, snow star, zigzag bolts, gashes, bubbles that rise, drips that fall, blots, a splash, a turned star, a steel star for a blocked blow. Size by damage (1-3, 4-7, 8-12, 13+), a crit and a kill bigger. Under the number, over the art.
- ✅ **Stop** (`cd1StopMs`): 50 ms (1-3), 80 (4-7), 110-150 (8+), a kill +15; only the drawing stops. **Flash** (`cd1Flash`): two frames on the art, in the kind's colour. **Kick** (`cd1Kick`): against the blow. **One shake at a time** (`vrShakeFree`).
- ✅ **Landing** (`land`): dust, squash, shove, cracks, stop and shake by the unit's Health (`vrWeight`: to 5, 14, 20, more); the ground by the map (dust, snow, water).
- ✅ **Death** (`fell`): the topple as before, then its own dust and seven leaves, gone in 0.55 s.
- ✅ **The last blow** (`shatter`): a 240 ms stop, 450 ms at half speed (690 in all, as before), a star on the bramble and on its ribbon, cracks that stay until it sinks, a letterbox bar on the far side only.
- Low: flash and star, no bits. Reduced motion and None: none of it; number and sound stay.

## 2027-01-01 (package ZONEFX): the slot zones [a still background each; one small canvas a moment]
`bramblewood-fx-v.js` section 19 (`FX.V`), called through `ZONE_FX` in `arena_app.js`. Lab: `manifest/zonefx.js`. All 19: `docs/design/zonefx/zones-390.webp`.
- ✅ **Ground** (`zoneGround`): 26 x 41 cells, painted once a kind, behind the card. Good: round corners, a cream rim. Bad: saw teeth, a black rim. Neither: a broken line. A picture in the middle, a row of small ones along the foot. At every Effects level.
- ✅ **Laid, at work, over** (`zoneFilm` lay / act / end, 0.38 s): the same picture out of a ring, up (good) or down on the unit (bad), in four pieces. With its number and its family's sound.
- ✅ **Teleport** (`zoneTeleport`): 0.11 s down, 0.24 s up at the other end; the event's beat stays 150 ms.
- ✅ **Curse** (`zoneFilm` burst, `contact` type curse): rings where it fell, inside its slot; a purple star on every unit it strikes.
- ✅ **Bounty** (`zoneCoins`): 3 to 6 coins in 0.42 to 0.54 s to the killer's bramble (Low: one).
- Low: four frames instead of six. Reduced motion and None: ground, number and sound.

## 2027-01-01 (package BOSSIN): a boss's arrival in three sizes [the band of CD1 + one picture, transform / opacity]
- ✅ **Boss** (`bossEntrance`, 1.4 s): the band in its map's colours, its leader's picture (`bossFace`) falls dark onto it at 0.14 s, lands in dust, the light comes on in two hard steps at 0.34 s; then as before the tremor, the crown, a family's look 0.75 s on.
- ✅ **Mini-boss** (`.is-mini`, 1.1 s): a smaller band and picture, the crown alone, its family's look at Low; no tremor.
- ✅ **Met before in this visit** (`.is-short`, 0.6 s): the name, no sound. The Dragon Lair keeps its own card (3.5 s) the first time.
- Low: no dust, no tremor. Reduced motion: the band and the lit picture stand still. None: nothing.

## 2027-01-01 (package VFXRUN2): five more moments [small canvases stepped by transform]
`bramblewood-fx-v.js` section 20 (`FX.V`). Lab: `manifest/vfxrun2.js`.
- ✅ **Poison** (`poisonBite`, 0.44 s, in the card's `.ico` box): replaces `SkillFX.poisonCloud` and the bubble emojis in a fight.
- ✅ **Healing** (`healWell`, 0.41 s, same box; three sizes): `SkillFX.healPlus` calls it; `SkillFX.heal` stands aside (`{plain:true}` plays the old ones).
- ✅ **A field** (`fieldFront`, 0.56 s, behind the rows; `fieldGround`, a still picture while the field lasts): replaces `FX.B.fieldSet`'s washes; cues freezeChime, fireIgnite, rainPatter, puff.
- ✅ **A leader** (`leaderRing`, 0.35 s; `crownHTML`; `leaderBow` on his row): replaces the soft rings, the flash and the ring in the middle of the field.
- ✅ **Next turn** (`.vr2-sign`; `handWake`, 45 ms a card): the sign's 0.9 s are as before; a tap ends them.

## 2027-01-02 (package BIGBOSS1): a big boss's painting [one WebGL canvas, one pass, 1.5 or 3.5 s, once a fight]
`bramblewood-bosssplash.js` (data file `boss-splash`, fetched when his map opens); rows in `BOSS_SPLASH` (`arena_app.js`). Not in the lab (the paintings are too big for it): `docs/design/bigboss1/look.js` draws any moment.
- ✅ **Depth:** painting + a 6 KB map (`tools/art/boss_splash.py`): near spots move and grow more than far ones. No cut-out layers.
- ✅ **His own thing** (`look`): `sand`, `snow` (cracks in four steps, then the eyes), `ember` (the lid, lava, embers). Cues bb1Sand, earthquakeTone, bb1Name, tapeRip.
- ✅ **The tear:** two stiff halves open from the left, then part; the name leaves with the lower one.
- Low, reduced motion, no WebGL: the painting as a picture. None, or not loaded: BOSSIN2's band, or nothing.

## 2027-01-01 (package BOSSIN2): the boss's picture drops in, the ground answers [WAAPI transform / opacity; the frame's bend: clip-path on three layers for 0.72 s]
`bramblewood-fx-v.js` section 21 (`FX.V`). Lab: `manifest/bossin2.js`. Replaces BOSSIN's dark start and its dust film.
- ✅ **Drop** (`bossDrop`): stretched from 90 ms, lands at 300 ms (`bossLands`), flat, up, down, still at 810 ms; outline, trim and art are cut by one bent path. The band (`translate`) and the name (`scale`) jolt for 0.42 s.
- ✅ **Ground** (`bossGround`, 0.76 s, mini 0.6): water, swamp, lava (fingers, foam, arcs, ripple), sand, snow (puffs, balls), leaves, rock. Chosen by `bossGroundOf`: a sea boss water, else the map's biome.
- ✅ **Styles** (`splashStyle`): `smooth` (default), `pixel` (12 painted frames), `mix`. One choreography (`bgScene`) for all three.
- Low: half the pieces. Reduced motion: band and picture stand still, no splash. None: nothing.

## 2027-01-01 (package IDLE1): the board at rest [CSS animations of scale / rotate / transform; no script a frame]
`bramblewood-fx-v.js` section 22 (`FX.V`). Lab: `manifest/idle1.js`. Replaces `idleBreathe` (the card's bob) and `IdleGlance`. VFXD's bubbles, feathers, sand and blink stay.
- ✅ **Breath** (`idleSync`, on `.ico`): 1 to 1.022 from the foot, 3.0 / 4.2 / 5.4 s by Health (up to 5, up to 11, more); plants sway 0.6°. None: the Undead, Structures, cards with no species; a flyer's or swimmer's picture (its card moves already). At most 11.
- ✅ **Beat** (`idleBeat`, on the art inside `.ico`, 0.7 to 1.8 s): flick, hop, sniff, scuttle, slither, rustle, swell, creak, flap, look. One unit every 8 to 15 s.
- ✅ **Clock** (`idlAlign`): breath in 10 steps a second (its keyframes), `.fly-body` and `.fly-shadow` in 30 (the effect's easing; Chromium 141 drops it and flies smoothly at 60), all on the same tenths.
- Held while a round plays out or a card is held. Low, None, reduced motion, data saver: nothing.

## 2027-01-01 (package NOTES1): last words and Berries [pixel sprites, stepped by transform]
| Moment | Look | Sound | Code |
|---|---|---|---|
| ⚰️ Revenge | where the unit stood its blade rises, hangs for a breath, then comes down on the target in one stroke with two after-images; then the star, the flash and the number of any blow. 0.38 s to the hit | `lastBlow`: an inward breath, a blade, a low thump | `FX.V.lastBlow`, `n1RevengeVfx` (`arena_app.js`) |
| 🫐 Nursing with Berries, Delivery {Berries} | the Berries fly from the helper to the hurt ally (one, or as many as the parcel holds, 5 at most), a heart rises | `berryMunch`, then the heal's own cue | `FX.V.berryEat` |
| 🤕 On Ally Struck | the trigger's badge lights under the card, then the heal on the ally that was hit | `allyCall` | `EXFX_TRIG` |
| 💀 A Deadly Injury | the red shard and the number, held for 0.7 s, then the fall | the Injury's thud | `delayForEvent` |

Reduced motion and Effects None: the numbers, the battle log and the sounds stay, nothing flies. Refers to: (a) Hearthstone (a last word goes off from the place of the dead) · (b) Anticipation (Disney's twelve principles).
## 2027-01-01 EXLUPUS1: the Curse of Lupus ✅
- **In a match** (`SkillFX.lupusTurn`, event `spawn {kind:'lupus'}`): a full moon climbs out of the slot where the creature fell, three claws tear it from inside, fur flies, the wolf lands with its weight; 0.9 s, 12 elements, all gone after. Sound: the recorded wolf (`creatureCall('wolf')`), else `moonHowl`.
- **On the power's page** (`expFxOf('moon')`, `.ex9-moon`): the moon climbs behind your card, the card shakes, the wolf it hides looks out. 1.2 s, then 0.95, then 0.75; a tap ends it.
- **The sky's wheel** (`.ex-wheel`, 0.9 s, once a match) and **the road's card** (`.exr-card`, 0.5 s). Reduced motion and Effects None: still.

## 2027-01-02 (package VFXRUN3): five more moments [small canvases stepped by transform]
`bramblewood-fx-v.js` section 23 (`FX.V`), all in the card's `.ico` box but the arrow. Lab: `manifest/vfxrun3.js`.
- ✅ **Shield** (`shieldPix`, `how: up | hit | break`, 0.44 / 0.26 / 0.42 s, three sizes): replaces FX's `shieldUp`, `vis4ShieldHit` / `vis4ShieldBreak` and `shieldBurst` in a fight; the number stands on the crest (`.v3sh`).
- ✅ **Ice** (`iceIn` 0.46 s, `iceOut` 0.36 s, a drip for one counter less): replaces `SkillFX.freezeEncase` and `FX.B.thawDrip`; the standing frost on the card is as before.
- ✅ **Buff** (`statUp`, 0.45 s, by amount): replaces `SkillFX.espritAura` for a named buff, Esprit and Grit.
- ✅ **Back from the dead** (`arise`, 0.5 s, its landing by Health): replaces `SkillFX.reviveRise`, and the portal for `spawn {kind:'revive'}`.
- ✅ **Arrow** (`FX.H.arrowShot`): pixel arrow and bow, size by damage, the flight as one animation on the compositor.
- ✅ **Stunned** (`stunPix`, 0.6 s, VFXRUN3b): the star of ART36's sheet (`.an36`), then three to five small ones; replaces `SkillFX.stunStars` for a stun (Stagger, Tipsy and Bludgeon keep it).
- ✅ **Dodge** (`sidestep`, 0.47 s, VFXRUN3b): the step and the outline it leaves; `SkillFX.evasiveDodge` adds only its word (`word: true`).
- Low: every other frame. Reduced motion and None: the numbers, the words and the sounds.

## 2027-01-02 (package VFXRUN4): five more moments [small canvases stepped by transform]
`bramblewood-fx-v.js` section 24 (`FX.V`). Lab: `manifest/vfxrun4.js`.
- ✅ **Lumber paid** (`lumberPaid`, 0.43 s, one to three logs; the price in pixel digits, 0.8 s) [logChop]: on your deck pile, called when your Lumber goes down while you plan. New: there was nothing.
- ✅ **Lumber gained** (`lumberGained`, a log every 75 ms, 0.34 s in the air) [logLand]: replaces `SkillFX.lootArc` for Lumber, `FX.B.lumberEvery`, and the emoji of a pitch. Forestry, Midas and a castle's own gain keep theirs.
- ✅ **A death by what killed it** (`deathBy`, `how: poison | burn | water`, 0.6 s): replaces `bleedOutVfx('poison')`, `burnAwayVfx` and `FX.C.deathWater` in a fight. Water uses the splash of ART36's sheet (`.an36`).
- ✅ **A low bramble** (`brambleFire`: a small loop from a third of its Health down, larger from 15%; `brambleCrumble`, 0.54 s, when it is struck) [brickFall], beside the cracks it had. `body.castle-danger`: three hard steps down the two sides.
- ✅ **A drawn card** (`drawLeaves`, `drawGlint`, 0.28 to 0.46 s, four steps by rarity) [drawGlint].
- Low: fewer frames, no splash, no stack of logs (a drawn card is as before, from Medium up). Reduced motion and None: as before.

## Castle emotes (MULTI1, 2027-01-02)
- ✅ **A castle talks** (`castleEmoteShow`, 2.1 s, CSS transform and opacity only, one element a side): the castle nods, a cut-out creature hops out of the gate, acts the emote (wave, bow, jump, shake, tilt, droop) beside a speech bubble, and hops back. Sound `SoundKit.castleEmote` (latch, then the emote's phrase; the rival's a fourth lower). Runs on a tap, never on a hit. Reduced motion and Effects None: it stands there, still.
## The drawn card (DRAW1, 2027-01-02)
- Where: a fight by link with the twist "Draw a card first": the page before the fight (`bramblewood-draw.js`), then the card in the hand and on the board (`.card-tile.dr1`, paper ground, `.dr1-bad` tilted 4 degrees).
- Moves: the friend's lines drawn in order (0.45 units a ms, faster when many wait), a name that pops or shakes 0.34 s, the two cards landing 0.5 s. On its first landing a card nobody guessed gets two castle emotes with its own words. Less motion or Effects None: all stands at once. Nothing runs every hit, nothing loops once the page is closed.

## High five and the coin of two friends (MULTI2, 2027-01-02)
- ✅ **High five** (`fiveTap`, `fiveClap`): a paw drawn in pixels in the creature's own fur goes up for 2 s; two up: both step together, a flash and 10 to 14 small stars, 0.6 s. Transform and opacity only; on a tap, never on a hit. Left hanging it sinks. Sounds `SoundKit.pawUp`, `SoundKit.highFive` (the slap, then a chord, one step higher for each clap in a row). Reduced motion and None: the paws and the stars stand still.
- ✅ **The coin** (`duelCoin`, 2.3 s): the Expedition's coin (`.ex8-coin`) with a twist on each face, landing alike on both pages.
- The blows on the second player's screen are the host's events through `renderVfxForEvent`: no new look.
## 2027-01-02 (package STORYFX1): twelve living pictures for the story [one canvas a scene]
`bramblewood-storyfx.js` (`StoryFx.mount`, `StoryFx.card`): comet, algae, flies, sand, echo, fire, lantern (behind the speakers of a big talk), quake, build, bridge, dry, rain (a strip over a small one), six variants. One toy, one turn on a line, one sound each; canvas at twice the picture's pixels, 30 fps (20 on Low), still at None and reduced motion. Lab: `manifest/storyfx1.js`. Who plays where: `docs/design/storyfx1/plan.md`.
