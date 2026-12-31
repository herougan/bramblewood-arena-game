# Workflow: card data and content

For new cards, stat or skill edits, rewards, skirmish decks, card texts and names. Rules and safety are in `/CLAUDE.md`.
Designing or redesigning a card's stats, skills and Level 0-10 table: follow the project skill `.claude/skills/card-level-design/SKILL.md` (owner 2026-11-23).

## Files you need
- `canonical/cards.json`: the only source for cards. Append new cards at the end with `awaitingSource: true` until the owner places them.
  - `numericId` must be unique. Parallel packages have collided before, so check before committing.
- `canonical/card-obtain-maps.json`: the map where each card becomes obtainable. It feeds the budget's Map term.
- `canonical/skill-costs.json`, `canonical/animal-tags.json`, `canonical/unit-themes.json`, `canonical/special-monsters.json`.
- Skirmish decks, rewards and map nodes: `CONQUEST_MAPS` and the map-node blocks in `arena_app.js` (see `docs/code-map.md` → Map, road, skirmish).
- Names and texts: card names go in `lang/cards`, UI text in `bramblewood-texts.js`. Translate with a dated script in the style of `tools/i18n_2026_10_19_<pkg>.py`.

## Rules the owner set
- Every card goes through the budget: `bramblewood-budget.js` (cap 1 `f×((aw·A+H)×m×k+S) ≤ N`, cap 2 `f×(A·H×m+S₂) ≤ …`; read the formula in `bramblewood-budget.js` `capScores`, not this line). Special monsters, Mythics and Divines too.
- Two skills at most, except special or thematic creatures. Early rewards are vanilla (no skills). Skirmish rewards are never pack rewards.
- Live edits come in through Supabase `card_overrides` and the hub's db tabs. They are inputs, not the source:
  - **look for them before every batch of card or balance work, and before every release** (2026-12-31, FOLD11: 14 of the owner's own redesigns and his picks for three maps had waited four days while the road was measured on the old cards):
    `select id, updated_at, left(data::text, 200) from card_overrides where not deleted and data::text <> '{"__patch": true}' order by updated_at desc;` (read-only SQL). Rows newer than the last `docs/balance/server-overrides/*-dump-*.json` are his and not folded yet. In a picks row, a card he took off Yes counts too: compare with `canonical/map-picks.json`;
  - fold them into cards.json (`tools/fold_server_overrides_2026_10_19.js`, `tools/hub/apply_balance_edits.js`);
  - then `python3 tools/fold_skill_params_2026_11_07.py`: edits arrive with the old twin keys (nocturnalHp, tideGrant ...); this folds them into one key per skill (`canonical/skill-params.json`, ENG35). New cards are written the same way: `"nocturnal": {"v": 2, "hp": 1}`, not two keys;
  - then propose a clearing SQL in `supabase/proposed/`, which is applied only on "apply it".
- Skirmish rewards per main map (2026-10-22, package DV2, owner): "If 10 new cards from that map, 3 skirmish rewards. If 6-9, 2. If <6, 1." A card is new on the first map whose pool holds it (Map 0's first) and only if the map gives it out (not Base, starter, leader). The rest of a pool are basic-pack cards of that map; a skirmish reward is never a pack card. Set the rewards in `POOLS` of `tools/map_divvy_2026_10_22.js`, then `plan`, `python3 tools/map_divvy_apply_2026_10_22.py`, `decks`, `node tools/forge_curve_2026_10_19.js maps`, and `check`.
- The road's rarity ladder (2026-10-22, DV2): Epic 22, Heroic 25, Unique 30, Legendary 40, Mythic 60; Ancient, Divine, Void and Daemonic never on the road (`arena_app.js` ROAD_RARITY: `RARITY_INTRO`, `ROAD_MAIN_FROM`, `ROAD_NEVER`). A side map may exceed it.
- Map card pools (2026-10-22, packages MP and DV2; submap rule 2026-10-29, LISTFIX1, decision APPLY1-1): `canonical/map-pools.json` is the source for which cards belong to which map. One entry per main map, three tiers: `{"cards": [MAP], "submaps": {"<submapId>": [that submap's whole list: its own cards + the ones it carries]}, "special": [ids added through a skirmish deck editor's "+ Load any card"]}`; the one SPECIAL list covers the map's submaps' fights too (`tools/lib_map_pools.js` reads the old shape as well; `fightPool` is the rule below). A main-map fight draws from MAP + SPECIAL, a submap fight from its SUBMAP + SPECIAL only (not the parent's MAP list), so a card may be on MAP and on a SUBMAP at once. A submap's cards count for packs from the map that unlocks it. The lists are THEME2's (`python3 tools/apply1_theme2_2026_10_28.py`).
- Cards on no list (2026-10-29, LISTFIX1, decision APPLY1-2; owner 10-28 22:47 "Don't worry about the other cards"): a card on no map list, not in `canonical/pack-extras.json` and given out by nothing else is out of play (`lib_map_pools.isOutOfPlay`). Budget checks skip it and report it as "unplaced"; it carries `unattainable: true` in cards.json (data only: the game works obtainability out itself). A listed card over budget for its first map waits in `docs/balance/listfix1-pending-budget-2026-10-29.json` (the owner's re-fit step) until re-fitted. The admin's Map cards editor saves live as `card_overrides` rows `__cfg:map-pools:<mapId>` (one per main map, the submaps inside it; they win over the file at load). To fold them back:
  1. read the rows (read-only SQL): `select id, data, deleted, updated_at from card_overrides where id like '__cfg:map-pools:%';` and save the result as JSON (e.g. `docs/balance/server-overrides/map-pools-dump-<date>.json`);
  2. `node tools/fold_map_pools.js <dump.json> --dry`, then without `--dry`: each row replaces that map's entry in the file (ids not in cards.json are dropped and listed; deleted rows change nothing);
  3. rebuild, commit, and only then ask the owner for "apply it" on `supabase/proposed/20261022_clear_map_pools.sql` (it deletes the `__cfg:map-pools:%` rows). Never edit the file by hand while rows are live: the rows win.

- New cards (not retunes of existing ones): a rough 1 Attack : 2.5-4.0 Health shape (owner 2026-12-03 07:41, ATKHP1 in `docs/project-state.md` section 7).

## Checks (cheapest first)
1. `python3 -c "import json;json.load(open('canonical/cards.json'))"` and the build.
2. `node tests/run.js --only 'card-pass|card-pool|i18n-cards|easter|integrity'`.
2b. `bash tools/tests_for_cards.sh <changed card ids>`: the tests that name those cards; run the `--only` line it prints (RETRO1, 2026-12-11: tests pinned to old card data otherwise surface only in the full run).
3. `node tests/card-matrix.js`: new cards show up as "new" diffs. Accept them with `--update` once per release batch, not per package.

## Done when
The cards validate, the budget check passes or the exception is named, the texts are translated, there is a CHANGELOG entry, and any owner calls are added to `docs/decisions.json`.

## Flexibility (owner, 2026-10-22 08:31)
"We support changing rarities, we support moving cards around. Not everything is confirmed, it's still very flexible." When a card breaks a rule (rarity ladder, a map's pool, a deck cap), prefer re-ranking it or moving it to where it fits over holding it back with no source. Re-fit by formula after any rarity change (tools/refit_pass_2026_10_21.js).
