# Making a blow feel like a blow

**Question:** what makes a hit, a landing, a death and a last blow feel good in card battlers and pixel games, how long may each take, and what do players switch off?

Read 2027-01-01 by the coordinator (search gave the building agent titles only); these are his extracts, in our own words. The timing figures come from one guide, not from a measured study.

## What we found
- **Stop by strength:** light 2-4 frames (33-67 ms), heavy 6-10 (100-167 ms), a finisher 12-18 in total (200-300 ms). One stop for every hit flattens what matters. Contact, the start of the stop, the flash's peak and the sound fall within one frame of each other; check it at a higher speed too. https://gamineai.com/blog/pixel-art-combat-fx-hitstop-smear-frames-impact-timing-2026
- **Flash:** 1-2 frames, then normal; another tint for a shield than for flesh; full screen only for the finisher; a white flash fails on snow. (same guide)
- **Debris:** 3-8 pixels for a light hit, a big burst only for a kill; one smear on the moving limb, two colours. (same guide)
- **Shake:** a hit about 4-8 frames, short and quick; a big one 10-16 with one slow wave; size in steps of damage; the sideways part goes first when people get dizzy; blows do not add up. (same guide)
- **Readable:** within a second the player knows who was hit, how hard and what comes next. Test with twice the units; take effects away before adding any. (same guide)
- **The hurt pose** starts at once, with no blend in, and ends slowly; a heavy blow gets more size and a faster shake, a beast's footstep a slow and wide one. https://gamedeveloper.com/programming/the-role-of-animations-in-hit-effects
- **Vlambeer (Nijman):** about thirty small tweaks, none of them big alone; the kick goes against the blow's direction. https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games
- **What a setting must cover** (Xbox guideline 117): shake, blur and full-screen effects are left out or can be turned down by the player. https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117

## What failed for others
- Players of Hearthstone Battlegrounds and Slay the Spire complain of waiting for one attack after another, of text that comes letter by letter, and of merges and rewards that block input for seconds. They ask for a speed setting, a skip, and to act or think while it plays; Slay the Spire's Fast mode was cheered. https://us.forums.blizzard.com/en/hearthstone/t/147690 · https://steamcommunity.com/app/646570/discussions/0/2549465882935485677

## What it means for us
1. No moment makes a round longer and none blocks input: looks overlap the event clock, they never extend it.
2. Strength in steps: light (1-3 damage) 50 ms, middle (4-7) 80, heavy (8+) 110-165, the blow that fells a bramble 240. Above 1x no stop at all (our rule since CD1).
3. Contact, stop, flash and sound start in the same call.
4. The flash is tinted by the kind of damage and lies on the art, never on the numbers.
5. One shake at a time: a weaker one is dropped while a stronger one runs. The field kicks against the blow.
6. Every moment has a Low form, and none moves under reduced motion or Effects None.

## Shots, shields, ice, rises (VFXRUN3, 2027-01-02)
Search gave titles only again; nothing below the links was read by us, so they are places to look, not findings.
- Clarity in League: https://www.leagueoflegends.com/en-gb/news/dev/clarity-in-league/ · its VFX style guide: https://nexus.leagueoflegends.com/en-us/2017/10/dev-leagues-vfx-style-guide/ (title only)
- How UX design can help with VFX: https://medium.com/mighty-bear-games/how-ux-design-can-help-with-vfx-a0925f80e0f0 (title only)
- Combat VFX readability on busy screens: https://gamineai.com/blog/top-down-combat-vfx-readability-2026-color-timing-system-busy-screens (title only; same house as the guide above)
- Moonrise dev blog, dodging: https://gamedev.net/blogs/entry/2267312-moonrise-dev-blog-7-dodging (title only)
- The soul of effects, timing: https://www.vfxapprentice.com/blog/the-soul-of-effects-what-is-timing-in-vfx (title only)

**Our own films** (docs/design/vfxrun3-log-2027-01-02.md) say: a look drawn on the page spills over the next card on a full phone board (a card is 70 px wide, its gap 8); a word plate is wider than the card it names, so it lies on the neighbour; two symbols in front of two numbers ("sword heart +1 +1") cannot be told apart.

## Costs, causes of death, a low base, a drawn card (VFXRUN4, 2027-01-02)
Search gave titles only; nothing below the links was read by us, so they are places to look, not findings.
- Paying and earning: https://dev.to/patilrb/the-reward-moment-is-the-product-43h6 · https://gamedeveloper.com/design/clicking-and-rewards-in-empires-and-allies · https://itch.io/blog/1059831/making-a-game-feel-juicy-with-simple-effects
- Low health: https://giantbomb.com/wiki/Concepts/Low_Health_Warning · a UX analysis of shooters' damage indicators: https://medium.com/@jasper.stephenson/a-ux-analysis-of-first-person-shooter-damage-indicators-59ac9d41caf8
- Drawing: "Card draw animation should be faster" (Hearthstone's forum): https://us.forums.blizzard.com/en/hearthstone/t/card-draw-animation-should-be-faster-among-others/153878 · https://80.lv/articles/poker-deckbuilder-with-practical-effects-instead-of-generic-vfx
- Deaths: https://opengameart.org/content/lpc-monster-death-animations (nothing found on deaths by kind of damage)

**Our own films** (docs/design/vfxrun4-log-2027-01-02.md) say: paying a cost had no answer at all; a unit killed by Burn fell like any other; the red warning pulsed before the blow that caused it had landed.

## Not found
- No measured study of stop lengths, and nothing about the exact stops of the big card battlers. gamejuice.pages.dev is an empty page. Still unread: the Dead Cells articles (80.lv), arxiv.org/pdf/2011.09201.

## What we already know from other files here
- fanfare.md: match the size to the feat; one volume for everything dulls all; the second time is shorter.
- references.md: anticipation, staging, follow-through, timing (Disney's 12 principles); rules unchanged, response turned up (Jonasson and Purho); the size of a signal tells how big the hit was (Balatro, checked 12-30).

## Ours, measured
See `docs/design/vfxrun1-log-2027-01-01.md` (filled by VFXRUN1).
