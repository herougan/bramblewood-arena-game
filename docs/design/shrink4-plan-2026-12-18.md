# SHRINK4 plan: card art out of canonical/cards.json (2026-12-18)

Item: `docs/action-items.md` SHRINK4. Repo at 494 / 500 MB tracked after RELEASE1218A. Docs only: built on batch-1023e at 57c9382f6, no file but this plan and a CHANGELOG line changed.

## Summary

- **The art is already stored twice.** All 1,008 base64 PNGs in `canonical/cards.json` are byte-identical to the tracked `art/cards/<id>.png` (checked 1,008 / 1,008; re-encoding each file gives the exact string in cards.json). The move needs **no new files**: each `"art": "data:image/png;base64,..."` becomes `"art": "art/cards/<id>.png"`.
- **Size:** cards.json 51,581,136 -> 2,624,099 bytes (**-48.96 MB**). The size test (tracked tree) goes 494 -> about 445 MB. `.git` does not shrink: history keeps every old version.
- **Players see nothing:** the build reads the same bytes and writes the same `assets/cards/<id>.webp|png?v=<hash>`. index.html, version.json (cardHash and build id) and assets/ stay byte-identical. That also keeps the owner's live art flags live, because a flag is stamped with the built URL.
- **Order:** one package, two commits. First every reader accepts both forms; then the flip (a re-runnable script, so it never conflicts by hand). About **5.5 hours**, cheaper model, no arena_app.js, no language packs, no Supabase write.

## Measured (2026-12-18, this worktree)

| What | Before | After |
|---|---|---|
| canonical/cards.json | 51,581,136 B (48,985,244 of it is `art`) | 2,624,099 B |
| Cards / with art / without | 1,071 / 1,008 / 63 | same; the 63 keep no `art` field |
| Other data URIs in cards.json | none (only `art`) | none |
| Tracked tree (tests/size-budget-2026-12-15.js) | 494 MB | about 445 MB |
| Each worktree checkout on disk | 51.6 MB for this file | 2.6 MB (-49 MB per worktree) |
| New blob per commit that touches cards.json (zlib) | 37.9 MB loose until a repack | 0.47 MB |
| Commits touching cards.json | 146 since 12-01 (about 8 a day); 329 on this branch | |
| cards.json history in the local object store | 573 versions, 24.2 GB raw, 1,085 MB on disk | stays (see below) |
| Read + parse, Node | 162 ms | 8 ms |
| Read + parse, Python | 124 ms | 13 ms |
| The Lab's pull (tools/lab/pull.js, per new blob) | 51.6 MB download | 2.6 MB |
| What players download | unchanged (cards.json is not deployed; art/ already is) | unchanged |

## What the size test measures, and what actually drops

- `tests/size-budget-2026-12-15.js` sums the **working-tree size of `git ls-files`** (the tracked tree), cap 500 MB. It does not look at `.git`. cards.json is its only file allowed over 10 MB (`BIG_OK`).
- **Drops:** the tracked tree (-49 MB, so the cap has about 55 MB of room); every worktree checkout (-49 MB each); the loose object each cards.json commit writes before a repack (37.9 -> 0.47 MB); parse time in about 615 tools and tests that read the file; the Lab's download; agent token cost when a tool prints a card by mistake.
- **Does not drop:** `.git` (4.72 GiB of packs locally; the 573 old versions of cards.json stay at about 1.1 GB on disk); a fresh full clone; CI checkouts (`.github/workflows/tests.yml` uses `fetch-depth: 0` because content8 / dec1 read history). After the flip, history grows by about 0.5 MB per cards.json commit instead of up to 38 MB.
- Shrinking `.git` would mean rewriting history (filter-repo on 5,042 commits): new commit ids, a force-push of main, every open branch and worktree broken, commit ids quoted in docs stale. Not part of SHRINK4; not recommended.

## Target shape

- `"art": "art/cards/<id>.png"`: an explicit path, like raid bosses and NPCs (`_path_art` in assemble_arena.py). A truthy `art` still means "has art", so the checks like `d.art && ...` (pl1, ui13, capcards) keep working. Cost: about 30 bytes per card.
- Not chosen: dropping the field and deriving it from the file. That makes "has art" depend on a folder listing (art/cards also holds 388 `.prompt.txt` files) and changes every truthy check.
- One shared Python helper, `tools/card_art.py` (the build already puts `tools/` on its path, assemble_arena.py:209):
  - `art_bytes(card)` returns the bytes from either form (path or data URI), or None;
  - `set_art_file(cid, data)` writes `art/cards/<cid>.png` when the bytes differ and returns the path;
  - `--migrate` turns every data-URI `art` into its file and path, with a targeted line edit that keeps the file's format, like `set_art`. It is idempotent and prints "0 to move" once done. If a URI and its file differ, the URI wins, because that is what players see today (0 differ now);
  - `--check` exits 1 on any data-URI art or a missing file.
- JS readers (tests) just read `path.join(ROOT, c.art)`; no JS helper.

## Every reader and writer of `art`, and the change each needs

### Build and the card hash

| Where | Today | Change |
|---|---|---|
| assemble_arena.py:216-220 (live cards) | `data_uri_to_asset("cards/<id>", art)`: decode; over 40 KB -> WebP q88 if it is under 80% of the PNG -> `assets/cards/<id>.webp?v=<sha10>`; else `.png` | Split `data_uri_to_asset` into a bytes-in core (`bytes_to_asset(rel_base, data, mime)`). A path -> `art_bytes` -> the same core, same `rel_base`. Same bytes in, so the same file and URL out |
| assemble_arena.py:214, 388 (`__POOL_CARD_DEFS__`, Admin only) | 4 pool cards (sanderling, roseate-spoonbill, water-scorpion, wallcreeper) ship their raw data URI, 34,556 chars | A path -> `'data:image/png;base64,' + b64(file)`, the identical string. (Later, as a planned admin-only change: route them through assets/ too, -35 KB of index.html. Not in SHRINK4) |
| assemble_arena.py, `BW_INLINE=1` | `asset_url` returns data URIs | Nothing more: the same core |
| assemble_arena.py:396-404, cardHash | `cardDataHash(card_defs)` | None. `art` is in `COSMETIC` (bramblewood-integrity.js:11), so the hash cannot move |
| assemble_arena.py:401, build id | sha of app + engine + ghosts + card-defs literal + character-defs literal | None. Unchanged when the literal is byte-identical |

### The game (arena_app.js)

- Reads only the built defs (asset URLs): `slim` (4296), art warm-up (10048), the editor's URL field and note (13274, 13339), snapshot (26461), preload (70961). **No change.**
- `artSig(card.art)` (23992) and `artReviewOf` (23993) stamp a flag with the **built URL**. They stay valid only while built URLs stay byte-identical; that is the reason for proof 1 below.
- The editor's upload (13350) stores a data URI in `card_overrides.data.art`; the live row wins on the page. **No change.**

### Inputs folded into cards.json

| Where | Today | Change |
|---|---|---|
| tools/fold_server_overrides_2026_12_06.js (FOLD9, the newest fold) | Skips `art` (`SKIP`); stamps `artReview` from the row's `artPath` (the built URL) | None. Note in its header (or in the next copy) that an uploaded data URI is folded with `set_art_file`, never as a URI |
| tools/fold_server_overrides_2026_10_19.js and other dated folds | 10-19 wrote `out.art = <uploaded URI>` | None (history). `--check` in the size test catches a re-run |
| Supabase `card_overrides` | 12-06 dump: 34 of 34 card rows hold a built path (`assets/cards/...`), no upload. 3 rejected flags: mudpuppy, plague-gnat-cloud, tardigrade, stamped `artSig(built URL)` | **No write.** At package start, one read-only query to confirm: `select id, data->'artReview' as review, left(data->>'art', 40) as art_head, length(data->>'art') as art_len from card_overrides where data->'artReview' is not null or data->>'art' like 'data:%';` |
| tools/admin/pull_requests.js | `artSig(d.art)`; `d` is the row's own card data first, cards.json only as a fallback | None. The fallback never matched before (data URI vs built URL) and doesn't after |
| tools/hub/apply_balance_edits.js (hub db edits) | Budgets, stats, monsters; no art | None |
| tools/card-ledger/ship.js (Card Ledger) | Ledger rows are `{__patch}` numbers; ship.js round-trips cards.json | None (keeps whatever `art` holds) |
| tools/merge/merge_cards.py (field-level 3-way merge) | A field changed on both sides is a conflict | Normalise `art` on all three sides before comparing: a data URI equal to the file becomes the path. A data URI from theirs that differs from the file: write its bytes, take the path, print it (about 12 lines) |
| tools/merge/merge_pkg.sh | Resolves generated files, then rebuilds | After the cards.json merge, run `python3 tools/card_art.py --migrate`, so a branch cut before the flip cannot bring a data URI back |
| tools/lab/pull.js | Round-trips `art` | None (smaller download) |

### Art import tools (the writers)

| Where | Today | Change |
|---|---|---|
| tools/art/art2_import_2026_10_29.py `set_art(text, cid, uri)` | Writes the data URI line and drops `artReview`. Used by art7, art8, art9, art12, art15 (tools/art15_import.py), art21, art25, art27, art29 | `set_art` accepts a data URI and writes the path instead: decode, `set_art_file`, then the line `"art": "art/cards/<cid>.png"`. One edit covers all of them and the next copy (the art-card skill says "copy the newest import tool") |
| tools/content13/fold_2026_11_18.py, tools/newcards1_2026_11_26.js | Dated one-offs that write URIs directly | None (history); `--check` catches a re-run |
| tools/cacti1_2026_11_12.py, tools/eng27_cards_2026_11_06.py | Write `art: None` / `""` for new cards | None |

### Hub

| Where | Today | Change |
|---|---|---|
| tools/hub/card_data.js:64 | `artSig(d.art)` inside the built game | None (built URL) |
| tools/hub/build_hub.py:161-168, thumbnails | assets/cards first, cards.json data URI as the fallback | Fallback: `art_bytes` |
| tools/hub/build.py:238-240, thumbnail check | `if not a.startswith('data:image'): continue` | `art_bytes`. **Without it the check silently passes on every card** |
| tools/hub/hub5x_data.py:374 | Reads `artReview` only | None |

### Art QA, lists and labs

| Where | Today | Change |
|---|---|---|
| tools/art/qa.py:57, 67 (near-duplicate refs) | Takes refs only where `art` starts with `data:image` | `art_bytes`. **Without it, card refs silently drop out of the near-duplicate check** |
| tools/art/audit.py:57-58 | Flags "no art" unless `data:image`; groups duplicates by the art string | `art_bytes`; group by sha1 of the bytes |
| tools/anim1/art_check.py:11, art_doc.py:29, art_lists.py:10-12, art_sheets.py:23-25 | `b64decode(c['art'].split(',')[1])` | `art_bytes` (otherwise they crash on a path) |
| tools/effects-lab/build_playground.py:8 | Embeds the canonical art string in the page | `art_bytes` -> data URI |
| tools/effects-lab/build.py, capcards.py | Use `.fxcat/cards.json`, a capture of the built game | None |
| tools/art_reuse_map.py:21-23 | Checks the file first | None |
| About 40 sims, tests/lib/harness.js, tools/lib_bramble.js, tools/card_balance.js and others | `delete d.art` | None |

### Tests

| Test | Today | Change |
|---|---|---|
| content2-2026-10-24:52, content11-2026-11-05:40, content13-2026-11-18:23, content14-2026-11-07:32, content15-2026-11-07:36, easter-eggs-2026-10-19:34 | `/^data:image\/png;base64,/.test(c.art)` | `c.art === 'art/cards/' + id + '.png'` and the file exists |
| decisions-2026-10-18:134, 137 | Art embedded and equal to the file | Path, and the file is 256 px palette (the existing check) |
| equipment-hazards-2026-10-19:177 | Creeper's URI equals its file | Creeper's path, and the file exists |
| artaudit1-2026-12-14 | Fixture writes data-URI cards | Add path-form cards to the fixture (audit reads both) |
| ui51-2026-11-13 | `set_art` with `'n.png'` | Add: a data URI in -> path out, file written (in its temp dir) |
| size-budget-2026-12-15 | `BIG_OK` = cards.json; header says "49 MB of inline art" | Drop cards.json from `BIG_OK`; add "no data-URI art and every path exists" (`tools/card_art.py --check`); fix the header |
| tests/run.js `CANDIDATES` | canonical/*.json are cache inputs; art/ is not | Add `walk('art/cards', f => f.endsWith('.png'))`. Today an art swap edits cards.json, so every reader re-runs. After the flip a swap changes only the PNG, and a test reading it must not stay "cached" |
| pale-desert-2026-10-19:139 | Reads characters.json (a castle) | None |
| pl1, ui13, bal38-46 | Truthy `art`; a comment | None |

### Docs that describe the inlined art

`.claude/skills/art-card/SKILL.md` (line 13 and step 7), `docs/workflows/art.md:24`, `.claude/agents/art-director.md:16, 35`, `.claude/agents/card-data-editor.md:11-13`, `.claude/agents/qa-explorer.md:14`, `docs/guides/token-savings.md:12, 20`, `docs/guides/architecture.md:36`. At 2.6 MB the file is still too big to Read whole, so keep the `jq ... del(.art)` advice and fix the "49 MB / art inlined" wording. Regenerate `docs/code-map.md` for the new helper.

## Order: one package, two commits

1. **Commit A, read both forms (cards.json untouched):** `tools/card_art.py` (art_bytes, set_art_file, --migrate, --check); the build core split; the hub, qa, audit, anim1 and playground readers; `tests/run.js` inputs. Proof 1 here: nothing can differ yet, which shows the refactor is neutral.
2. **Commit B, the flip:** run `--migrate` (1,008 one-line edits); `set_art` writes paths; merge_cards normalisation and the merge_pkg step; the test edits and the size-test guard; docs; CHANGELOG. Proofs 1-5 again.

Why one package: it touches no arena_app.js and no language packs, and both halves are small. Commit B is the output of a script, so at merge time the coordinator can re-run `--migrate` on the batch tip instead of resolving anything by hand (merge_pkg.sh does this from then on).

**When:** merge when no art-import package is open, since those are the only branches that change `art`. merge_cards' normalisation is the safety net if one is. Card-number packages (BALROAD*, the owner's card pass fold) change other fields, so the field-level merge takes both sides cleanly.

## Proof that nothing changed for players

Run both builds on the same machine (WebP output depends on the libwebp version): the base commit, then the branch.
1. **Byte-identical build:** `python3 assemble_arena.py && mv bramblewood-arena.html index.html`; `cmp` index.html and version.json (the same cardHash and the same build id); `git status --porcelain assets/` empty, and `find assets -type f | sort | xargs sha1sum | sha1sum` equal. Then `BW_INLINE=1 python3 assemble_arena.py` before and after: sha1 equal.
2. **Same card hash:** `node -e` with `cardDataHash` over canonical/cards.json, before == after. (It is expected: `art` is cosmetic. A different hash means a non-art field moved: stop.)
3. **Same art, card by card:** `art_bytes(after)` == decoded `art(before)` for 1,008 / 1,008, printed.
4. **Owner's flags still live:** the built URLs of mudpuppy, plague-gnat-cloud and tardigrade (and any flag the read-only query finds) are identical before and after (this follows from 1; print them). No database write.
5. **Tests:** `node tests/run.js --smoke`; `node tests/run.js --only 'content2-|content11|content13|content14|content15|easter-eggs|decisions-2026-10-18|equipment-hazards|artaudit1|ui51|size-budget|integrity|card-matrix'`; the hub build and its check (tools/hub/build.py); `python3 tools/art/qa.py --type card art/cards/mudpuppy.png` (it must still list card refs). The card-matrix golden must not move.
6. **At release:** the canary (6 screens, 0 new errors, pixel difference within the usual 1.2%), plus one `tools/shot.py --js "openCardDetail('mudpuppy')"` in admin mode with the flag showing.

## Risks

- **Built URLs move -> the owner's flags hide silently.** Any change in the art bytes, the WebP rule or the asset name changes `artSig`, and `artReviewOf` then hides his flag with no error. Proofs 1 and 4 guard it. Do not combine SHRINK4 with the pool-art or WebP changes.
- **Silent no-ops:** hub/build.py:239 and qa.py:67 skip non-`data:` art instead of failing. Both are in the change list; the proof runs both.
- **Merge with open cards.json branches:** non-art fields merge field by field. A pre-flip art import conflicts on `art` unless merge_cards normalises it (planned). A pre-flip new card arrives with a URI; the `--migrate` step in merge_pkg and the size-test guard fix it.
- **Old tools re-run:** dated folds and imports write URIs. The guard fails the size test and `--migrate` repairs it.
- **Owner uploads:** none are live per the 12-06 dump (the read-only query re-checks). An upload stays live through its row exactly as today; a later fold writes the file through `set_art_file`.
- **Test cache:** without art/cards in the runner's inputs, art tests could report "cached" after a PNG-only swap (planned fix).
- **Nothing for `.git`:** the size test's room comes from the tracked tree only; history keeps 1.1 GB of old cards.json versions.

## Estimate

| Part | Hours |
|---|---|
| Commit A: helper, build split, 10 reader sites, run.js inputs | 2.0 |
| Commit B: migrate, set_art, merge_cards + merge_pkg, 10 test edits, size guard, 8 docs, CHANGELOG | 2.0 |
| Proofs (two builds, two inline builds, hashes, smoke, about 14 tests, hub, card matrix) | 1.0 (mostly machine time) |
| Review and merge | 0.5 |
| **Total** | **about 5.5 h**, one package, cheaper model, package-reviewer before merge |

Not in scope: characters.json castle art (0.4 MB of data URIs, the same pattern, not worth a package now); pool art through assets/ (-35 KB of index.html, admin only); any history rewrite.
