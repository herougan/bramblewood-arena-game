# Pacing a road of fights and measuring win rates

**Question:** how do card games and roguelikes pace bosses, and how do they measure whether a fight is too hard or too easy?

**Read status (2026-12-31, coordinator):** two pages read, two seen as search extracts (below); the others are still titles, listed with the question each should answer.

## What the pages say
- **Slay the Spire's team** logs, for each card, how often it is picked when offered and how often it is in winning decks, and per enemy the average damage players take; for bosses also how often they are beaten. No formula: look for a pattern, turn one knob, look again; weekly patches in Early Access. No target win rate is given. For us: our bench has win rates only; Health lost per fight would show a fight that is won but hurts. https://www.gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder
- **Bots against people** (168 puzzle levels): the bot's pass rate over ALL its runs orders levels as people do (Spearman about 0.80); moves left matched best over the top 15% of its runs. Adding "how well the best runs went" cut the error by about a quarter. For us: the road's win rate is a fair order of difficulty; a second figure (turns left or Health left in the best games) would sharpen it. https://arxiv.org/pdf/2107.12061
- **The curve:** a saw-tooth, not a ramp: up to a peak, a breather, then higher; a new idea comes in below the level already mastered; new idea plus peak challenge is the classic mid-game spike. https://bugnet.io/blog/difficulty-curves-how-to-get-them-right · https://webiano.digital/knowledge-base/gaming/game-design/difficulty-curve/ (search extracts)

## Pages to read, best first
- How the Slay the Spire team balances from run data (talk and article). *Which numbers do they track per enemy: win rate, or Health lost? What sample before they change one?* https://www.gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder · https://gamedesign.gg/watch/slay-the-spire-metrics/
- Hearthstone Dungeon Runs, designers on boss difficulty. *How does boss strength climb over the run, and how often should a run be won?* https://hearthstone.blizzard.com/en-us/news/21183937/hearthside-chat-with-dave-kosak-dungeon-runs · https://www.gamesradar.com/in-hearthstones-kobolds-catacombs-dungeon-runs-play-so-fast-it-doesnt-feel-bad-to-lose-says-blizzard
- Predicting difficulty from AI players. *How well does a bot's win rate order levels by human difficulty, and which bot figure predicts best?* https://arxiv.org/pdf/2107.12061 · https://arxiv.org/pdf/2306.14626
- Statistical modelling of level difficulty in puzzle games. *How is noise in a level's pass rate handled?* https://arxiv.org/pdf/2107.03305
- Boundary discovery for balance tests under a finite simulation budget. *How should a fixed number of games be spread over candidates?* https://arxiv.org/pdf/2608.28364
- Difficulty curves. *Steady climb or a saw-tooth that eases after each boss?* https://www.gamedeveloper.com/design/difficulty-curves-how-to-get-the-right-balance- · https://gamedeveloper.com/design/difficulty-curves-start-at-their-peak

## What our own measures say (Maps 0-40, 304 fights, 400 games a fight)
- **The yardstick moves the road more than the fights do.** The same enemy decks read 76 of 139 in band with one set of reference decks and 60-68 with better-searched ones (`docs/balance/balroad17/p2-base-*.jsonl`). State which one changed in every report.
- **Two seeds disagree by about 5 points a fight**, so a fight near its band's edge flips in and out. Tune on one seed, accept on another.
- **A map's fights are linked.** Each strong card may be in a set number of the map's fights, so one fight's deck decides what the next can hold. Tuning fights one at a time stalled there; solving the map together did not.

## What it means for us
- Keep the saw-tooth already in the road curve (first fight 90%, last 60%, boss 40%, then up again on the next map).
- Fix the yardstick first, then the fights, and measure after each.
- Fit card values from many varied decks at few games each, then spend the games on the few best sets.

## Not found
- No published win-rate target per fight for a card-game campaign turned up among the titles. Ours are the owner's.

## What we learned (12-31)
- Solving a map's fights together took Maps 21-40 from 61 to 137 of 139 in band on the tuning seed and 128 / 129 on two fresh ones: expect to lose about 8 fights of 139 to seed noise.
- A road tuned to one optimised deck gets harder for decks built for fun: 19 -> 13% on Maps 21-30, 11 -> 7% on Maps 31-40. Read both.
- A stale reference deck misreads a whole map: Map 9 read 13 points too hard, and one fight 18 points too easy, until the carried-in deck replaced it (BALROAD18).
- The strongest lever on an early fight was tempo, not card power: slow 2-Lumber bodies moved 17-1 from 72 to 90 where 130 other decks could not pass 80.

## What we learned (01-01, ROAD3)
- Picking the worst fights of one run finds noise: of eleven picked from three runs, six were in band at 800 games on a fresh seed.
- Ask first what a fight's strength is made of. The Grotto Keeper without its leader is won 99%, and 14 Bramble Sprouts under that leader are won 38%: its cards hardly matter one by one. What eased it was mostly cards that cost Lumber in place of free ones (probably because they compete with the leader for it), the same lever as on Map 17.

## What we learned (01-02, ROAD4)
- Accept on a seed that did not pick the fights. Seed 9100 named ten fights as too easy; swaps for two of them passed on 9100 and failed on 770041.
- Before changing a deck, take the leader away and measure. 17-2 went from 76 to 94% without its Spotted Hyena (100 games); 48 card swaps had not passed 80.
- Decks built for fun are too expensive more than too weak: 0.8 Lumber a card against the reference's 0.3. By cost, three copies of a card change their win rate by +2.4 (free), +1.2 (1 Lumber), -1.6 (2) and -3.9 (3 or more) points on average.
- Two good free cards add up to more than their sum there: +16 and +16 alone, +38 together (1,152 games, seed 9100).

## What we learned (01-02, ROAD5)
- The leader is the strongest single knob we have. On 30-3, 466 leaders over the same deck gave 22 to 93% wins; every legal swap of its deck gave 68 to 80%. Free leaders (0 Lumber) left the three decks tried 6 to 12 points harder on average than 1-Lumber ones (200 games each), probably because the others compete with the deck for Lumber.
- Look at the map's story lines before changing a leader: Map 31's names its boss's vulture.
- Twice the Shield rule is worth 5 to 6 points on a boss of Maps 31-38 and about 2 on a skirmish (30-3).
- Seed 7300 read the four changed fights 2 to 5 points harder than fresh seeds did: it is the seed the decks were tuned on. Compare a trial with its own start, never with the target.

## What we learned (01-02, ROAD6)
- Old trial rows save a round: ROAD5's rows on seed 7300 (77 of 40-9, 59 of 6-6) named the few trials worth playing, 47 instead of 1,125.
- A gap of 9 on two seeds can be noise: 6-6 read +9 / +9 in one package and 0 / +5 in the next, with the same deck.
- A Shield of 2 matters on an early fight: taking it off gave 14-3 five to eight points on five seeds, where the best of 63 deck swaps gave one (seed 7300).

## Cheap cards a player owns and leaves out (ROAD5-3)
- Searched 01-02, titles only (an agent sees no page text); the questions are for a later read. Hearthstone's Smart Deck Builder: *does it look at what a card costs, or only at what other players add?* https://hearthstone.blizzard.com/en-us/news/22938500 · Balatro's signposting: *how does the game point at a strong card without naming it?* https://gamedeveloper.com/design/balatro-creator-unveils-a-few-slick-signposting-strategies · Clash Royale's average Elixir number: *do beginners act on one cost number?* https://royaleapi.com/blog/deck-search-average-elixir
- Our own measure: fun decks cost 0.6 to 1.05 Lumber a card on Map 31 (one costs 0) and their players hold about 500 free copies each.
- ROAD6: a card picked by our own score (Attack, Health, skills over cost and Wait) helps little: the five best-scored free cards gave fun decks +6 points on average, the five best measured +15. A hint needs a measured list.
- Searched 01-02 for hints after repeated losses, titles only: *when does a game offer help, and can the player refuse it for good?* https://www.gamedeveloper.com/game-platforms/opinion-ten-tips-for-managing-difficulty-in-games · https://debigare.com/stuck
