# NPS1 review similarity: what players of six close games praise and complain about (2026-12-09)

Package NPS1, owner 12-09 08:18. Evidence for `docs/design/nps1-2026-12-09.md`. Gathered with web search and page fetches on 2026-12-09. Steam reviews are read through Vaporlens's theme summaries (weights = how often a theme comes up); Hearthstone, Legends of Runeterra and Pokémon TCG Pocket are not on Steam, so press reviews and forum threads stand in. Two direct Vaporlens pages were blocked by the fetch permission (`vaporlens.app/app/646570/slay_the_spire.md`, `vaporlens.app/app/2379780/balatro.md`); their summary pages below were read instead.

## 1. Evidence by aspect

| Aspect | Praised | Complained | Sources |
|---|---|---|---|
| Onboarding | Snap "easy to learn for beginners" (0.07); Spire "highly accessible yet deeply strategic"; Balatro "easy to learn, hard to master" (21) | Balatro "missing or insufficient tutorial", "poor self-teaching"; Hearthstone: a new player meets "pay to win", "an atrocious grind" to catch up | [S1], [S3], [S4], [S8] |
| Deck building | Snap "diverse deck building" (0.16), "variety and design of cards" (0.14); Spire "masterful deck-building", every card pick "a non-trivial decision"; Balatro joker synergies (41) | Snap more cards each season, hard to keep up (0.05); Balatro few viable strategies at high stakes (37); Runeterra's deck-building menus "could use a lot of work" | [S1], [S3], [S4], [S5], [S7] |
| Collection, packs | Pocket makes opening packs an event (manual swipe), set completion "achievable and satisfying", rare art "exceptional"; Runeterra's "generous economy" (no booster packs, weekly chests, free passes) | Snap "cards locked behind paywalls" (0.25), "frustrating card acquisition" (0.13); Hearthstone packs bought in bulk "like loot boxes"; Pocket trade tokens "absolutely abysmal" | [S1], [S7], [S9], [S10], [S11] |
| Match / run length | Snap "addictive and quick" (0.26, its top praise), "the ultimate snack game"; Balatro 10-15 minute runs, "one more run" (61) | Snap fun "drops" after about an hour; Balatro "addictive but harmful to life" (32) | [S1], [S2], [S4] |
| Randomness | Balatro upfront about chance, "rarely feels like you didn't have a chance"; Runeterra's mana carry-over softens bad hands and snowballs | Snap "high RNG and luck-based" (0.09), in-match action "random or overly simple"; Balatro "excessive RNG" (48), losses "feel unfair" (42), bosses "lack counterplay" (37); Spire RNG reliance frustrates | [S1], [S2], [S3], [S4], [S5], [S6] |
| Telegraphing | Spire's enemy intents give "near-perfect information ... I never feel cheated when I die" | | [S6] |
| CPU / matchmaking | Runeterra's Path of Champions (PvE) was played by "the significant majority" of players | Snap "use of bots" (0.04), "unbalanced matchmaking"; Hearthstone collection gap past gold rank | [S1], [S8], [S12] |
| Art | Snap "beautiful card art" (0.06); Runeterra art "so pretty I frequently sneak a peek"; Balatro "eerily beautiful"; Pocket rare art | Spire's art contributes "less to the joy", enemies barely animate | [S1], [S5], [S6], [S7], [S9] |
| Music, sound | Spire's sound "ear candy"; Balatro's soundtrack "weirdly hypnotic" | Balatro: "another track or two wouldn't have hurt" | [S5], [S6] |
| Progression | Snap early progression "a breeze"; Spire "well-balanced difficulty and progression"; Hearthstone praised when it made XP easier | Snap past collection level 1000 "things slow to a crawl"; Hearthstone rewards track stingier, grindier | [S2], [S3], [S10] |
| Monetisation | Balatro "excellent value" (24), "no DLC or microtransactions" (14); Runeterra "relatively reasonable", wildcards; Snap "free-to-play friendly" (0.09) | Snap "excessive and aggressive monetization" (0.54, its top complaint), pay-to-win (0.14), $100 cosmetic bundles; Hearthstone "a cheap card game and an expensive videogame"; Pocket trade stamina called predatory | [S1], [S2], [S4], [S10], [S11], [S12] |

Sources:
- [S1] Marvel Snap, Steam theme summary: https://vaporlens.app/app/1997040/marvel_snap.md
- [S2] PC Gamer, the state of Marvel Snap 2023: https://pcgamer.com/the-state-of-marvel-snap-in-2023-super-quick-card-battles-super-slow-progression
- [S3] Slay the Spire, Steam summary (97.8% of 193,801 positive): https://vaporlens.app/app/646570/slay_the_spire/stats/details
- [S4] Balatro, Steam summary: https://vaporlens.app/app/2379780/balatro
- [S5] PC Gamer, Balatro review: https://pcgamer.com/balatro-review
- [S6] PC Gamer, Slay the Spire review: https://pcgamer.com/slay-the-spire-review
- [S7] PC Gamer, Legends of Runeterra review: https://www.pcgamer.com/legends-of-runeterra-review/
- [S8] Hearthstone forums, "I can't recommend this game to new players": https://us.forums.blizzard.com/en/hearthstone/t/i-cant-recommend-this-game-to-new-players/82272?page=2
- [S9] GamesRadar, Pokémon TCG Pocket and collecting: https://gamesradar.com/games/pokemon/pokemon-tcg-pocket-understands-the-fun-of-collecting-cards-more-than-any-other-digital-card-game
- [S10] PC Gamer, Hearthstone's "greed": https://pcgamer.com/the-current-fury-over-hearthstones-greed-has-been-coming-for-years
- [S11] ComicBook, Pokémon TCG Pocket trading: https://comicbook.com/gaming/news/pokemon-tcg-pocket-trading-hated/?nb=1
- [S12] AV Club, Legends of Runeterra in 2025: https://www.avclub.com/legends-of-runeterra-2025-freedom-dead-game

## 2. Our features against those patterns

Closeness: **+2** sits on a strongly praised pattern, **+1** leans praised, **0** mixed or no direct evidence, **-1** leans complained, **-2** sits on a strongly complained pattern. A judgement from the table above, not a computed embedding (phase 2 can tag review sentences and embed them).

| Feature | Score | Why |
|---|---|---|
| F01 Road of maps | +1 | PvE progression is what Runeterra's players chose [S12] and Spire is praised for its curve [S3]; fixed decks per fight risk Spire's "repetitive content" complaint [S3] |
| F02 Lane combat | 0 | Readable and quick like Snap [S1]; but auto-resolve plus random targets (ENG38) meets the "random or overly simple" complaint [S2] |
| F03 Wait clock | +1 | The closest thing we have to Spire's intents [S6]; only +1 because the ring shows when, not what or where (feelings gap G2) |
| F04 Skills | 0 | Card variety is praised [S1]; about 150 keywords meets "hard to keep up" [S1] and Balatro's "poor self-teaching" [S4] |
| F05 Fields and weather | 0 | Variety per map; a field that hard-counters a deck meets Balatro's "boss blinds lack counterplay" [S4] |
| F06 Lumber and pitching | +1 | Like Runeterra's carry-over, a pitch softens a bad hand [S7] |
| F07 Leaders | 0 | No direct evidence |
| F08 Deck editor | 0 | Deck building praised [S1], editors that are clumsy on mobile criticised [S7] |
| F09 Packs | +1 | The reveal ritual is praised [S9] and ours is earned-only, so it avoids the paywall complaints [S1][S10]; fully random packs can feel slow [S1] |
| F10 Chests | +2 | Rarity-ordered reveal with a last glow is the "event" Pocket is praised for [S9] |
| F11 Card levels, Forge | -1 | Power from levels and Dust is the grind and power-gap pattern [S2][S8][S10]; gating levels by map softens it in PvE |
| F12 Codex | +1 | Set completion that feels achievable [S9] |
| F13 Factions | +1 | A predictable track is the "generous economy" pattern [S7], not a gacha |
| F14 Raids | 0 | Big PvE is wanted [S12]; it opens late (after Map 21) and pays by damage, a grind risk |
| F15 Dungeons | 0 | PvE runs are liked but called "unremarkable" [S12]; weekly keys can read as chores |
| F16 PvP arena | -1 | Bots, matchmaking and pay-to-win are top complaints [S1][S8]; Standard PvP at Level 1 is the right shield |
| F17 Tutorial | +1 | "Easy to learn" is praised [S1]; missing tutorials are a complaint [S4]; ours exists but must carry 150 skills |
| F18 Cosmetics | +2 | Earned only, never sold: Balatro's praised "no microtransactions" [S4] against Snap's $100 bundles [S2] |
| F19 Music | -1 | Sound and soundtrack are noticed and praised in the best of these [S5][S6]; ours is synthesised (owner: "sawtooth"), the sampled version is on trial |
| F20 Effects and sound | +1 | Juice and sound get praise [S5][S6] |
| F21 Pixel-art animals | +1 | Art is praised in four of six [S1][S5][S7][S9]; our art is uneven (ARTSKILL1: 33 cards with no background, grey gutters on 19 floors), which is Spire's complaint [S6] |
| F22 Energy | -2 | Stamina and refills read as monetisation [S1][S11]; as far as we know, none of the six limits how many fights you play (our knowledge, not a cited source) |
| F23 Speed, Auto-play | +1 | Quick sessions are Snap's top praise [S1] and Balatro's runs are short [S4] |
| F24 Secrets | 0 | No direct evidence |
