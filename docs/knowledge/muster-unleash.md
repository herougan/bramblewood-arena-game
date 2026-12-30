# Muster (hand to field) and Unleash (played from hand)

**Question:** how do other card games word, limit and balance (1) an effect that puts a card from the hand onto the field, (2) an effect that only works when the card is played from the hand?

## What we found (read 2026-12-30)
- Hearthstone, Battlecry: "does something when you play it from your hand". It does not fire when a minion is summoned or put onto the board by an effect, even from the hand. https://hearthstone.wiki.gg/wiki/Battlecry · https://hearthstone.wiki.gg/wiki/Put_into_battlefield_effect
- Hearthstone, Voidcaller: Deathrattle puts a Demon (a tribe filter) from the hand onto the board; its Battlecry does not fire. https://www.hearthstonetopdecks.com/cards/voidcaller/
- Players keep asking whether Battlecry fires in that case (forum threads years apart): the rule must be on the card's help, not only in a rulebook. https://us.forums.blizzard.com/en/hearthstone/t/contraband-stash/104927
- Hearthstone splits two families: "played from hand" triggers and "any way it is summoned" triggers. Ours: Unleash and On Emerge. https://hearthstone.wiki.gg/wiki/Triggered_effect
- Hearthstone Mercenaries changed Battlecry to fire on summon too: one word with two meanings in one brand. Avoid. https://hearthstone.wiki.gg/wiki/Mercenaries/Battlecry
- Magic, Elvish Piper: "you may put a creature card from your hand onto the battlefield"; the ruling says you can choose not to. https://scryfall.com/card/ltc/239
- Magic, Show and Tell: each player may put a card; players choose, then the cards arrive at the same time. It is banned in Historic and legal in Legacy. https://scryfall.com/card/usg/96
- Magic calls the family "cheat into play": the point is skipping the cost, so the best use is the biggest card. https://draftsim.com/mtg-cheat-into-play/
- Zara, Renegade Recruiter shows the enemy's hand as a source; it depends on what they hold. https://edhrec.com/articles/?p=77374

## What failed for others
- An effect with no size limit is worth the best card in the game, not the average one (Show and Tell's ban in one format).

## What it means for us
- **Muster does not fire Unleash.** The card arrives by an effect, so On Emerge fires and Unleash does not. The help text of both says so.
- **Price by the best card that fits the filter**, not the average: `Any` is the dearest; a filter (Wait <= 2, cost <= 1, an archetype) makes it cheaper. A cap is the main balance lever.
- **What skipping means here:** the card's cost in resources is not paid. Its Wait still counts down unless the skill says otherwise (our tempo currency is Wait, theirs is mana).
- **No match in hand or no free slot:** nothing happens, no error, and the CPU does not count on it.
- **Who chooses:** random among the cards that fit, the same for both sides, so fights stay automatic and repeatable from the seed. A choice by hand can come later.
- **Enemy musters:** same rule from the enemy's hand, a drawback on a strong card (Show and Tell's idea). The text names the side: "the enemy Musters".
- Hidden information: show the mustered card, never the rest of the hand.

## Not found
- No numbers on how often such effects win in auto-battlers. We measure ours: `tools/skill_worth` paired games per filter before a price is final.
