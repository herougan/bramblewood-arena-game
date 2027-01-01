# Card frames: how a card stays readable at 64 to 120 px

**Question:** where do good card games put cost, name, Attack, Health, type and rarity, in which colours, and why? What must survive at 64 px?

**How far to trust a line** (2026-12-30): **[read]** page opened through a fetch tool that answers questions about it (its answer, not the raw page) · **[measured]** our own numbers, the script's method is in the line · **[title]** only the link was seen · **[memory]** unchecked.

## What we found
- Magic's 2003 frame, Mark Rosewater [read]: a plainer name font that reads from further away; dark letters on light strips for name, type and power / toughness; power / toughness in its own box so that the eye goes there; a thinner frame and a larger picture. https://magic.wizards.com/en/news/making-magic/frames-reference-2003-01-27
- Legends of Runeterra, patch 2.2, principal UX designer JeffExpress [read]: the region icon left the text box for the top right corner, because long texts (Japanese, German) and tappable keywords collided with it. Tinting the frame by region was considered and dropped: frame colour already meant something else, and colour is hard to tell apart for some players. One card layout for everyone keeps learning and testing simple. https://outof.games/news/2659-riot-comments-on-the-recent-changes-to-runeterras-card-frames/
- Magic's special frames [read, a player's column]: a frame that hides what kind of card it is does harm, however pretty; one land design is praised because its symbol can be read upside down. https://blog.cardkingdom.com/framing-a-magic-accessibility-issue/
- Marvel Snap [read]: one card type only. (Our inference, not theirs: fewer kinds means less to print on the face.) https://developer.apple.com/news/?id=sosm2p7q
- WCAG 1.4.3 [title; the numbers 4.5:1 and 3:1 come from our own checklist]: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html

## Measured on our own cards
400 random pictures of `art/cards`, drawn at 100 x 125, colour against the median contrast of the 25 x 24 px corner where the number sits. Without the outline and the rarity band, which help.

| Colour | On bare art: median | Cards under 4.5:1 | On our dark edge `#15100a` |
|---|---|---|---|
| Attack coral `#ff7a5e` | 3.1 | 69% | 7.4 |
| Health green `#8de66d` | 5.2 | 43% | 12.3 |
| Cream (12-23 to 12-30) | 7.4 | 27% | 17.6 |

Attack coral and Health green, distance between the two colours (CIE76, Machado 2009 simulation): 99 for most people, 39 with protanopia, **12 with deuteranopia**, where both turn yellow.

Digit height today [measured on the build of 12-30]: 22 px on a 240 px card, 11 px at 120, about 9 px on a phone's board (its compact face, 75 px wide), 7 px in a phone's hand. The compact face has no sword or heart, and a number a fight has changed is white on a red or green chip. So on a phone most Health numbers still read white after a round or two.

## What failed for others
- One colour with two meanings. Runeterra kept frame colour for card kind; ours carries rarity, kind and archetype.
- Special frames that hide the type (Magic).

## What it means for us
- Slay the Spire [extract, `ui-screens-extracts.md`]: cost top left, picture in the middle, text below, rarity on the border. Clash Royale's small card: picture, cost top left, level at the foot.
- **The owner is right about the colours.** Cream had better contrast on bare art, but it dropped the learnt signal. Put coral and green on a dark plate and both goals are met: 7.4:1 and 12.3:1.
- **Never colour alone.** Attack left with a sword, Health right with a heart, always. For deuteranopia the place and the shape do the work.
- **Raised and lowered must not be green and red text**, since those are now the numbers' own colours. BATTLE3's filled chip with a triangle is right.
- One meaning per channel: frame shape = kind (unit, building), foot colour = rarity, corners = numbers, top left = cost.
- **What to keep by size:** 240 px everything · 120 px picture, name, cost, two numbers, skill icons · 64 px picture, two numbers, cost only if it costs something, no name.
- At 64 px the digits themselves should stand 12 px or more [our own checklist: nothing under 12 px]. All but two of the twenty designs reach it; today's phone board has about 9 px at 75 px wide.

## Not found
- No page text on why Hearthstone, Snap, Clash Royale or Slay the Spire place their numbers where they do. The placements named on the design boards (Hearthstone: cost top left, Attack bottom left, Health bottom right; Snap: cost top left, power top right; Clash Royale: elixir drop top left) are [memory].
- Ben Thompson's GDC 2014 talk is a video; the article about it says nothing on layout. https://gamedeveloper.com/design/video-blizzard-s-art-design-principles-for-i-hearthstone-i-
- No study on number size on phone cards.

## 2027-01-01, package CARDFACE2: number on top of the symbol [measured on our build]
- White on the digits' dark edge `#15100a` is 18.9:1, coral 7.4, green 12.3. White straight on the heart's red is 4.2 and on the blades' steel 1.6, so the edge carries it: eight hard shadows, about a fourteenth of the digit size, no blur.
- With the symbol behind, the digits no longer need a colour of their own; the heart can take the state's colour (Shield, Poison, low, Undead).
- A phone's board card is 75 px wide: symbols half the card each (37 px), digits 14 px high. Six or more in a row leave 45 px: one and two digits stand 12 px (at 13 "0" and "40" touched and read 040), three about 9.
- A white symbol (skull) under white digits fails; ours is green. A thin one (bolt) vanishes behind the digit; ours is drawn a third wider.
