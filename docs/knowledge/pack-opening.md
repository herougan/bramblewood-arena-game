# Opening many packs, and buttons that must be held

Read 2026-12-30 23:25 (owner 23:14: "Done" must be held, its border fills, then every card at once; "Next" instead of "Next pack").

- Hearthstone, mass opening: hold a pack over the stack, it charges up and adds packs; then highlights and one full summary of all cards. https://playhearthstone.com/en-us/blog/23999067
- What failed for others: opening one by one gets tiring; Hearthstone's players asked for years for "open all" (spacebar held down was the first answer). Pokemon TCG Pocket got the same complaint: no way to skip. https://us.forums.blizzard.com/en/hearthstone/t/open-all-packs-button/20045?page=2 · https://www.dexerto.com/pokemon/pokemon-tcg-pocket-desperately-needs-one-key-qol-feature-3005478
- A held button: a fill shows how long; letting go cancels; 3 s for deleting, about 1 s is a common default. https://dev.to/tomj/why-holding-buttons-is-superior-to-confirmation-dialogs-in-ux-design-1fic · https://github.com/nerdo/hacs-nerdo-ux
- Keyboard: Enter or Space held does the same, key repeat ignored; the visible label says that it must be held; the fill itself is decoration for a screen reader. https://ui.neon.com/app/confirm-dialog · https://tfe-svelte-templates.vercel.app/holdtoconfirm

## The pack as an object (2026-12-31, PACKART1)
An agent's search shows titles and links only, so these are [title] unless marked; nothing below was read in full.
- Pokemon TCG Pocket: packs on a carousel, turned and torn by hand; reviews name the pack as what makes collecting fun. [title] https://gamesradar.com/games/pokemon/pokemon-tcg-pocket-understands-the-fun-of-collecting-cards-more-than-any-other-digital-card-game · https://www.wargamer.com/pokemon-tcg-pocket/booster-pack-carousel-gamification · https://ixd.prattsi.org/2025/09/design-critique-pokemon-tcg-pocket-android-app/
- Hearthstone's art director on how the pack and its opening were iterated. [title] https://toucharcade.com/2017/04/04/designing-hearthstone-card-packs-animations-iterations-ungoro-and-more-with-art-director-ben-thompson · on loot boxes: https://www.pcgamer.com/behind-the-addictive-psychology-and-seductive-art-of-loot-boxes
- Odds: Apple asks games that sell random items to show the odds before the purchase. [title] https://www.pcgamer.com/apple-now-requires-app-store-games-to-disclose-loot-box-odds/ · https://developer.apple.com/forums/thread/94213
- Tilt and glare on the web: move by transform and opacity. [title] https://web.dev/animations-guide/ · https://jvinhit.github.io/blog/css-3d-03-interactive-tilt-and-parallax/

What it means for us: the pack turns over and its back says what can be inside, with the chance per card (our own roll's shares, checked by a test); the tear follows the hand; nothing moves while the player reads.
**Not found:** no page text on timings (how long a tear or a rise lasts) in either game; ours stays at the 650 ms we had.

**What we learned (built, 12-31):** a pack drawn as one front picture cut twice by the same line needs no extra files for strip and opening; 3D edge planes and things that fly out of the pack do not mix in one 3D scene; odds of "no card twice" packs must be worked out over the whole pack, not the first draw.

For us: skipping loses nothing (the cards are already yours), so the hold is short: 0.65 s. Every place that skips several rewards at once can use the same button (`holdToDo`).
