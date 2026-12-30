# Opening many packs, and buttons that must be held

Read 2026-12-30 23:25 (owner 23:14: "Done" must be held, its border fills, then every card at once; "Next" instead of "Next pack").

- Hearthstone, mass opening: hold a pack over the stack, it charges up and adds packs; then highlights and one full summary of all cards. https://playhearthstone.com/en-us/blog/23999067
- What failed for others: opening one by one gets tiring; Hearthstone's players asked for years for "open all" (spacebar held down was the first answer). Pokemon TCG Pocket got the same complaint: no way to skip. https://us.forums.blizzard.com/en/hearthstone/t/open-all-packs-button/20045?page=2 · https://www.dexerto.com/pokemon/pokemon-tcg-pocket-desperately-needs-one-key-qol-feature-3005478
- A held button: a fill shows how long; letting go cancels; 3 s for deleting, about 1 s is a common default. https://dev.to/tomj/why-holding-buttons-is-superior-to-confirmation-dialogs-in-ux-design-1fic · https://github.com/nerdo/hacs-nerdo-ux
- Keyboard: Enter or Space held does the same, key repeat ignored; the visible label says that it must be held; the fill itself is decoration for a screen reader. https://ui.neon.com/app/confirm-dialog · https://tfe-svelte-templates.vercel.app/holdtoconfirm

For us: skipping loses nothing (the cards are already yours), so the hold is short: 0.65 s. Every place that skips several rewards at once can use the same button (`holdToDo`).
