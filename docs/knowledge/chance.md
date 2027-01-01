# Chance: before the choice or after it (EXLUPUS1, 2027-01-01)
**Read state: titles only.** Six searches on 2027-01-01 gave an agent links and titles, no page text (README, step 6). A row marked * is from memory and decided nothing alone; our own measures did.

**Question:** the owner wants more randomness in the Expedition ("Randomness is key"). Which chance makes a run fun, and which makes it unfair?

**Two kinds.** *Input* chance is rolled before you choose (the map, the shop's goods): you answer it. *Output* chance is rolled after (a 50% hit): you live with it.

| Game | Chance before the choice* | Chance after it* | For us |
|---|---|---|---|
| Slay the Spire | map, card offers, "?" rooms, a foe's next move shown | little: the draw order | events with both answers named |
| Super Auto Pets | the shop | who is hit at random | few cards, so the shop carries all of it |
| Backpack Battles | the shop, sales, one-of-a-kind items | trigger chances | a good that should not be there yet is the one you talk about |
| The Bazaar | one of three encounters an hour | few | a stop you did not plan for |
| Balatro | shop, blinds known ahead, curses that take something | Lucky and Glass cards | a strong gift with a known price |

## What we found (links; titles only)
- Two types of randomness, and how to use them: [Game Developer](https://www.gamedeveloper.com/game-platforms/the-2-types-of-randomness-and-how-to-apply-them-to-your-board-game); a defence of output randomness: [Szanton](https://ezraszanton.substack.com/p/output-randomness-game-designers)
- A study of both kinds and players' satisfaction in card games: [arXiv 2107.08437](https://arxiv.org/pdf/2107.08437)
- Uncertainty in Slay the Spire's maps, measured: [arXiv 2504.03918](https://arxiv.org/pdf/2504.03918)
- Slay the Spire 2 reworked its events to force "difficult decisions" (title): [PCGamesN](https://www.pcgamesn.com/slay-the-spire-2/events-redesign). Its players also look for hidden links between its rolls (title): [PCGamesN](https://www.pcgamesn.com/slay-the-spire-2/correlated-rng)
- Balatro's maker had to say its odds are honest (title): [GamesRadar](https://gamesradar.com/games/roguelike/balatro-maker-promises-that-the-dodgiest-odds-in-the-hit-roguelike-arent-deceiving-you)
- Super Auto Pets deals everyone the same weekly pack (title): [wiki](https://superautopets.wiki.gg/wiki/Weekly_Pack/Week_63); Backpack Battles keeps a class of Unique items (title): [wiki](https://backpackbattles.wiki.gg/wiki/Unique)

## What failed for others
Hidden odds: players stop believing them, even honest ones (the two RNG titles above).

## What it means for us
1. Roll first, show it, then ask. Every number and name an answer gives is on its button.
2. What touches a fight is the same for both sides and told a stop ahead.
3. A seed rolls each thing on its own name (`rngFor(seed, what, when)`), so no roll gives another away and a reload changes nothing.
4. A curse is a gift with a price you can read. Roll the price, not the result.
5. Measure the spread of results, not only the mean.

## What we learned (after the build)
Rolls before a choice change what a run meets, not how far it goes: with foes matched to your record, the spread of wins stayed put (2.56 to 2.70 strong, 2.78 to 2.66 good, se 0.1), even with twice the luck.

## Not found
Page text for any row: no quoted rule, rate or complaint. **To read (coordinator):** the arXiv study's result (which kind satisfied players more); the events rework at PCGamesN.
