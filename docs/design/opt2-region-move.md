# Moving the database to Singapore: the step list (OPT2, 2026-12-30; burn-down O12)

Nothing here runs before the owner answers decision **OPT10X-1** with a). Supabase's rules used here (copying accounts, grants, pausing) are in `docs/knowledge/optimise-10x.md`, last section.
Why: a trip to Virginia is about 240 ms, to Singapore a few ms (`opt2-2026-12-30.md`, section 1). Players in America and Europe then wait about 0.2 s more a trip, in the background.
Why now: 5 accounts (all Google, no password), 4 profiles, 1,024 card rows, 25 decks, 5 saves, 36 MB, no files, no server functions of our own outside the database (read 12-30).

## The owner's part (about 15 minutes; keys go from page to page, never into the chat)
1. Supabase, New project: the **same organisation**, region **Southeast Asia (Singapore)**, **Free** plan. If it says the free places are used up, stop and tell me: nothing gets bought. Keep the database password in your password manager.
2. New project, Authentication, Providers, Google: on, and copy the **Client ID and Client secret** over from the old project's same page.
3. Google Cloud Console, Credentials, the game's web client: add `https://<new project>.supabase.co/auth/v1/callback` to "Authorized redirect URIs". Leave the old one in.
4. New project, Authentication, URL configuration: the same Site URL and redirect addresses as the old project. Anonymous sign-ins stay **off**.
5. GitHub, the repo's Settings, Secrets, Actions: add `BW_DB_OLD` and `BW_DB_NEW`, each project's **Session pooler** connection string (Connect button; port **5432**, never the transaction pooler on 6543; the direct address does not work from GitHub). Delete both when the move is done.
6. Tell me the new project's name and "apply it" for the move. On the day: close the game on all devices for 20 minutes, then sign in once more and look at your decks, cards and Leaves.

## Our part before the day (no effect on players)
1. A workflow started by hand, `region-move.yml` (Postgres 17 tools), with three jobs: `schema`, `data`, `compare`. It prints counts and fingerprints only, keeps no file: the repo and its logs are public.
2. `schema`: everything in `public` (50 tables, 72 functions, 69 row rules, 20 triggers, 75 indexes) **with its grants**: a new project gives the game no right on any table by itself, so the dump must keep them (never `--no-acl`), the 6 rules on `realtime.messages`, the live publication (friendships, match_invites) and the migration list.
3. `compare`: tables, columns, functions with their security flag and grants, row rules, triggers, indexes: old and new must give the same fingerprint. It lists the rights of `anon` and `authenticated` on every table, column and function: one missing grant is a page that cannot save.
4. A rehearsal: copy the data, compare row counts and a checksum of each table, empty the new tables again.
5. The client change on its own branch, one commit:
   - `arena_app.js` `SUPABASE_URL`, `SUPABASE_ANON_KEY` (the new project's public key); `electron/main.js` `SUPABASE`.
   - `vercel.json`, the CSP's `connect-src`: the new `https://` and `wss://` address instead of the old.
   - An old sign-in key on the device (`sb-<old>-auth-token`) is removed at the first start, with one line: "The game moved to a faster server. Please sign in again."
   - Tests that name the address: net1, ui17, cspenf1, testnet1. Tools and docs: `tools/hub/live_tab.js`, `docs/guides/networking-api.md`, CLAUDE.md, `.claude/agents/backend-supabase.md`.

## Tests before the switch
- **Without an account:** the compare job; as a made-up player in SQL (role and claims set, rolled back at the end) read and write each player table and be refused another player's row; the security advisors; answer times of the public reads from the new address.
- **The page** built with the new address, opened locally: guest start, card edits, notices, a fight, no refused request in the console.
- **Google sign-in** can only be tried by the owner. It is the first thing after the switch, before anyone else is told.

## The day (15 to 20 minutes; the game stays playable all the time, online parts pause)
| Min | Step |
|---|---|
| 0 | Old project: players' write rights off (one SQL with its undo). Open games keep playing and keep their saves on the device. Refusing is right: a save that seemed to land would be missing from the copy |
| 1 | `data`: accounts with their Google link **and the same ids**, then all tables. Not copied: open sign-ins, counters (`gain_budgets`), the backup tables (they stay in the old project) |
| 6 | `compare`: row counts, checksums, next numbers of the 6 sequences |
| 8 | Push the client commit; Vercel deploys in about 2 minutes |
| 12 | Live check and canary; then the owner signs in and compares |
| 20 | Good: done. Not good: go back |

## Going back
- **On the day:** put the old commit back (2 minutes) and run the undo of minute 0. Nothing was lost: the old project was only closed for writing.
- **Later:** the same, plus the `data` job the other way round, for what players did since.
- The old project stays closed for writing. With nobody using it, it **pauses by itself after about 7 days**; paused, it can be woken up for **90 days**, and only its backup file is left after that. So: before day 7 going back is instant, up to day 90 it needs one click ("Restore") and a few minutes first. Put day 90 in the action items; download the backup before it.

## Old clients after the switch
| Who | What happens |
|---|---|
| A tab that was open | Plays on; its saves are refused by the old project and stay on the device. Within 20 minutes, or on coming back to the tab, it says there is a new version |
| After the reload | A guest notices nothing. A signed-in player signs in again once; cards, decks and map progress from the device are merged as for any second device |
| Leaves, Gold and Dust won between minute 0 and the new sign-in | Kept on one device: since 12-31 its wallet stays while the server's row is the one it last knew. This needs the same account ids, numbers and `updated_at` (the `data` job copies all three) and a client that knows this **live for some days before the move**. Won on two devices in that time: the one that signs in first counts, for the other the server's numbers. Still: a quiet hour, before the playtest |
| Desktop builds | Play offline as now, but cannot sign in until they are built again. I know of none outside our own machines |
| A cached page | None: the page itself is never cached without asking (`no-cache`) |

## Afterwards
Security and speed advisors on the new project; the day's log against section 1 of `opt2-2026-12-30.md` (target: p50 under 80 ms); then waiting SQL (RANK2, the wallet's operations) is applied to the new project only. Every later "apply it" means the new project.
