---
name: security-review
description: Use when a Bramblewood Arena package branch touches supabase/ (SQL, RLS, functions, edge functions), cloud saves, save import or export, rewards or currencies, or anything another player can see - before it merges, usually from package-reviewer. Reviews only the branch's diff and reports only findings it is over 80% sure are exploitable, each with file and line, an exploit scenario and the smallest fix. Read-only.
---

# Security review of one package branch

Adapted from Anthropic's `/security-review` command (anthropics/claude-code-security-review, MIT; `CREDITS.md`), tuned to our risks. Read-only: git, grep, Read. Never run SQL, never touch the live database, never print a token.

## 1. The diff, and only the diff
```bash
git diff --stat main...<branch>
git diff main...<branch> -- supabase/ '*.sql'                 # first: SQL, RLS, functions, edge functions
git diff main...<branch> -- arena_app.js | grep -n -i -E 'supabase|\.rpc\(|from\(|cloud|save|import|progressScore|innerHTML|insertAdjacentHTML'
```
Report only what the branch adds or changes; an old issue goes in one closing line, not in the findings. Skip generated files (`index.html`, `assets/`, `version.json`) and tests.

## 2. Our threat model (`docs/security-review-2026-10-08.md`)
The browser is untrusted: anything in localStorage or a request can be forged by a signed-in player from the console. Single-player numbers may be cheated; **what one player's numbers do to another player** may not (rating, leaderboard, market, raids, live matches, co-op rooms, rewards paid by the server). Saves must never lose progress.

## 3. What to look for
| Area | Exploitable when |
|---|---|
| New table | RLS off, or a policy using `true` / no `auth.uid()` check for writes; `anon` or `authenticated` granted more than the client needs |
| Functions | `security definer` without `set search_path = ''`; execute granted to `anon`; a parameter that picks another player's row (`profile_id`, `user_id`) without `auth.uid()`; amounts or rewards taken from the caller without a cap |
| Currencies, unlocks, rating | a client-side write path that grants them (they move only through server functions with caps), or a cap removed |
| `supabase/proposed/*.sql` | a delete or update without a `where`, no backup of the rows first, a drop that loses player data, a migration that reopens a fixed hole (APPLY1 skipped CHEAT2 F for that reason) |
| Edge functions (`supabase/proposed/functions/`) | the service-role key used on caller-chosen input; no check of the caller's JWT |
| Cloud save / import | data from the cloud or a file used without shape checks; a path that replaces a save with one of lower `progressScore` (the guard in `arena_app.js` and the `guard_progress_shrink` trigger); a pull that overwrites without the newer-wins check |
| Player text in HTML | a display name, deck name, room code, listing or note put into `innerHTML` / template HTML without `escapeHtml` / `escapeAttr` |
| Secrets | a key, token or the owner's email in code, docs, logs or a test fixture (the anon key in the client is public by design) |

Not findings (from the source prompt): denial of service and rate limits, missing hardening without a concrete exploit, theoretical races, outdated libraries, docs, test-only files, log spoofing, regex injection, attacks that need control of an environment variable, cheating that only changes the cheater's own single-player game.

## 4. Filter each finding before reporting
For every candidate ask: is there a concrete attack path a signed-in player (or anyone with the anon key) can run? What do they gain against another player or the live data? Score confidence 1-10; drop anything under 8. Better to miss a theoretical issue than to cry wolf.

## Report
`NO FINDINGS` or one block per finding:
```
Vuln 1: <category>: <file>:<line>  (High | Medium, confidence 8-10)
- What: one line
- Exploit: the steps a player would take and what they gain
- Fix: the smallest change (a policy, a grant, a where, an escapeHtml)
```
Then one line: what you did not check (for example "live policies not compared; read-only SQL not run").
