# When a CPU should bring out a leader (2026-12-31, for LEADER2)

**Question:** one play a turn; a leader waits beside the board, free or cheap. When is it worth the turn?

**What we found:** titles and links only (an agent's search shows no page text). Nothing below was read; the questions are for a later look.
- Tempo against card advantage, Legends of Runeterra guides. *When do players spend a turn on a card that costs no card?* https://mobalytics.gg/blog/lor/lor-fundamentals-guide-tempo-vs-card-advantage/
- Hearthstone agents that score every action, among them the Hero Power that needs no card (Evolutionary tuning; two theses). *Is the free action scored on the same scale as the hand?* https://arxiv.org/html/2410.19681v1 · https://era.library.ualberta.ca/files/cv979v349b/Zhang_Shuyi_201709_MSc.pdf · https://orbi.uliege.be/bitstream/2268/183266/1/tfe-dtaralla.pdf
- Duelyst: planning a turn's plays. https://www.cs.unh.edu/~ruml/papers/duelyst-cog-23.pdf
- Age of Rivals: the AI behind a strategy card game. https://gamedeveloper.com/design/in-depth-look-at-the-ai-behind-age-of-rivals-a-strategy-card-game

**What it means for us, from our own measures** (docs/balance/leader1/, 40 fights of Maps 1-20, 200 games):
- The turn is the scarce thing, not the card: a free 2/8 with Wait 2 played first cost 7.7 points; as one scored option it gives +1.4 (fresh seed: -8.2 to +0.9).
- A bonus for "it costs no card" makes it worse: +3 on its score -2.7, +6 -6.8.
- Waiting until nothing else is playable is right for a weak leader (+1.6) and wrong for a strong one (+0.4 instead of +19).
- The slot (planner's or a coin flip) and the leader's level moved nothing we could measure.

**Not found:** a source on leaders in lane games with one play a turn.
