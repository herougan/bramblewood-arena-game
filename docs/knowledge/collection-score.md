# A collection score a player wants to raise

**Question:** how do other games turn owning things into one number, and what goes wrong?

4 searches on 2026-12-31. The search tool gave this agent **titles and links only**: no page text was read, so nothing below is more than a headline says. The questions for the coordinator are at the foot.

## What the headlines say
- Marvel Snap has a "Collection Level" that upgrading cards raises, with prizes along it: https://www.destructoid.com/how-to-upgrade-your-cards-in-marvel-snap/ · https://svg.com/1102317/marvel-snap-why-you-should-focus-on-upgrading-your-collection-level
- Its makers have since changed it ("Collection Level Evolution"): https://marvelsnap.com/?p=90269
- Pokemon TCG Pocket has "flair", a look put on a card, bought with a currency (shinedust) and duplicates: https://gamesradar.com/games/pokemon/pokemon-tcg-pocket-flair
- Riftbound writes up collecting as its own subject (rarities, alternate art): https://riftbound.leagueoflegends.com/en-us/news/announcements/collectability-in-riftbound-origins

## What failed for others (headlines)
- League of Legends: players called a mastery rework a "total failure": https://vip-develop.dotesports.com/?p=1346158
- Riot said it got a new reward system's numbers wrong and would fix them: https://www.pcgamer.com/uk/games/moba/riot-admits-it-screwed-up-league-of-legends-new-reward-system-because-somebody-forgot-to-add-a-big-chunk-of-numbers-in-the-new-xp-calculations/
- Players protested a recoloured cosmetic behind a $200 wall: https://www.gamesradar.com/league-of-legends-players-protest-new-gacha-system-that-puts-a-recolored-cosmetic-behind-a-dollar200-paywall

## What it means for us
- One number, only ever rising: a change of formula must not lower anyone's shown value.
- Rewards along it are looks only; the next one and its distance are always visible.
- A recolour is cheap to make, so it is priced in play currency, low, and never sold for money.
- One unlock covers every copy of a card.
- Say what a card just added where it was won, in one quiet line (`fanfare.md` size 1); a level-up is size 2, once, never over a fight.

## Not found (to read)
- How Snap's level converts upgrades into points, and why it was changed.
- What Pocket players disliked about flair.
- A measured pace for collection rewards.

## What we learned
- 2026-12-31, `tools/collect1a_curve.js`: first clears give a median 5 new cards (+50) a map on Maps 1-40; 231 cards (2310 from cards) by Map 40. A level every 60 is about one a map once card levels are counted (an estimate: levels were not measured).
