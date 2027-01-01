# Async battlers and roguelites: what each is fun for (EXMODES, 2027-01-01)
**Read state: titles only.** Six searches on 2027-01-01 gave an agent links and titles, no page text (README, step 6). A row marked * is from memory and is a guess until someone reads the page; it decided nothing alone, our own measures did. What the titles themselves say is marked (title).

**Question:** the owner wants an async battle mode and a true roguelite from the same mechanics. What makes each fun, what does a loss mean, how long is a run, what do players complain about?

| Game | Kind | Fun* | A loss* | A run* | Complaint* | For us |
|---|---|---|---|---|---|---|
| Super Auto Pets | async | small choices, someone's real team, no clock | a heart | 10-20 min | the same best team every time | Rivals: hearts, ten wins, a mix of foes |
| Backpack Battles | async | fitting things together | a heart | 15-25 min | power swings by luck of the shop | hold and reroll stay in the Shop |
| The Bazaar | async | wild engines, fights against ghosts | prestige | 30-60 min | paid power at its launch | no unlock gives power, in either mode |
| Battlegrounds | live | the lobby, last places | Health, then out | 20-30 min | waiting for others | nobody waits for anybody here |
| Slay the Spire | roguelite | reading the map, a deck that clicks | the run | 45-90 min | early death by one bad elite | forks in sight, what an elite carries is told first |
| Monster Train | roguelite | builds far over the top | the run | 40-60 min | it snowballs either way | stronger builds are allowed in Wilds |
| Balatro | roguelite | numbers going up, one more try | the run | 30-45 min | one boss rule can stop a build | the boss's rule is known from the act's first stop |
| Inscryption | roguelite | bosses that change the rules | the run | 30-60 min | story in the way of a rerun | a rule of its own for each boss |

## What we found (links; page text not read)
- PC Gamer calls the auto-battler more alive than ever, and lists inventory puzzles and roguelikes side by side (title): [the genre](https://www.pcgamer.com/games/strategy/from-competitive-inventory-rearranging-with-cheese-eating-slimes-to-roguelike-pokemon-combat-the-autobattler-genre-is-more-alive-than-everand-theres-never-been-a-better-time-to-jump-in)
- The Bazaar had a "disastrous launch" and won a reviewer back a year later (title): [PC Gamer](https://www.pcgamer.com/uk/games/card-games/after-its-disastrous-launch-last-year-im-here-to-tell-you-that-2025s-most-promising-auto-battler-finally-lives-up-to-its-potential/)
- Mega Crit balanced Slay the Spire with run data (title): [Game Developer](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder), [GDC 2019](https://gdconf.com/news/learn-slay-spires-successful-metrics-driven-approach-game-balancing-gdc-2019)
- One page asks whether a 25% win rate for Slay the Spire 2 suits players better (title): [GameGeeker](https://gamegeeker.com/fr/news/slay-the-spire-2-may-neows-news-update?market=FR). Our target for a good player, 15-25% at the first step, sits there.
- Whether every seed can be won is a question players put to numbers (title): [Forgotten Arbiter](https://forgottenarbiter.github.io/Is-Every-Seed-Winnable)
- Monster Train tries to do it all (title): [PC Gamer](https://www.pcgamer.com/monster-train-is-a-deckbuilder-that-tries-to-do-it-all-and-actually-pulls-it-off)
- Balatro: decks and stakes, difficulty as rules you add (title): [Decks + Stakes](https://saschb2b.github.io/game-mechanics/games/balatro/decks-and-stakes)
- Inscryption's rerun mode is a mode of its own, Kaycee's Mod (title): [Superjump](https://superjumpmagazine.com/kaycees-mod-101-the-basics)

## What it means for us
1. Two losses, two games: a heart in Rivals, the run in Wilds. Never both in one mode.
2. In Wilds the map is the decision: kinds of stops in sight for the whole act, the act's boss and its rule named on it.
3. Difficulty after a win is a list of rules, one a step, each said in one line.
4. No power is carried between runs. The Bazaar row is why we say so in the mode itself.
5. Count runs begun, finished and begun again within a day, not opinions.

## Not found
Page text for any row, so no quoted run length, win rate or complaint. **To read (coordinator):** Mega Crit's GDC talk (win rate a step, how paths were weighed); Super Auto Pets' and The Bazaar's Steam reviews (top three complaints); Kaycee's Mod basics (its challenge list).

## What we learned (after the build)
In our fights the army decides and carried Health matters little: a won fight costs 3-7 of about 50, a lost one ends the run. So healing is a weak pick, and the Peddler and the elites you pass by are where a strong player gains. Numbers: `docs/design/exmodes-2027-01-01.md`, section 5.

## Added 2027-01-02 (EXANIM1): what the end of a run says, and how long a fight takes (titles only)
- Hades rewards a fall with story (title): [Game Developer](https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death); its director: an unfinished run is no failure (title): [GamesRadar](https://gamesradar.com/games/hades/hades-2-director-challenges-roguelike-convention-if-you-dont-finish-the-run-it-doesnt-mean-that-you-failed)
- Super Auto Pets, the rules in one page: [The Basics](https://superautopets.wiki.gg/wiki/The_Basics). Backpack Battles, what its reviews praise and blame: [summary](https://vaporlens.app/app/2427700/backpack_battles)
- **For us:** the end page shows the army that got there and the nearest thing not yet won. Fights that play themselves take seconds elsewhere, minutes here: the largest gap we can close without other players. The table: `docs/design/exanim1-2027-01-02.md`, section 2.
- **Learned:** bots and model tests never touch the page. Tapping one whole run found the Wilds' boss could not be entered. `tools/rogue/exfilm.js` after every change to the map.
- **To read (coordinator):** how long a Backpack Battles and a Bazaar run take; what Balatro's end screen lists.
