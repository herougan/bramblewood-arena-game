# SAVEFAST1 log (2026-12-16)

Objective B6 (docs/smart-objectives.md): server calls p95 <= 500 ms, no UI wait on a save.
Brief: /home/claude/briefs/savefast1.md. Branch savefast1 (from batch-1023e), worktree /home/claude/wt-save.
Read-only on live data; SQL goes to supabase/proposed/ and waits for the owner's "apply it".

## Steps
- [ ] 1. Find why (RLS, functions, indexes, request shapes, cold starts)
- [ ] 2. Client fixes (no UI wait on save, batch / debounce reads, cache card_overrides, columns)
- [ ] 3. SQL proposal tested on a local Postgres, before / after plans
- [ ] Tests, CHANGELOG, report

## Notes

### Step 1 evidence (read-only, 2026-12-16 ~05:50 UTC)
Edge logs 12-16 00:00-04:40 UTC (08:00-12:40 SGT), colo SIN, REST GETs/POSTs only. `o` = origin_time (CF edge to origin and back),
`u` = x_envoy_upstream_service_time (PostgREST + Postgres only).

| path | n | o p50 | o p95 | u p50 | u p95 |
|---|---|---|---|---|---|
| GET card_overrides | 15 | 825 | 1575 | 70 | 668 |
| GET profiles | 14 | 253 | 1290 | 5 | 760 |
| GET player_card_unlocks | 13 | 502 | 948 | 8 | 204 |
| GET player_progress | 9 | 510 | 1015 | 13 | 28 |
| POST player_progress | 5 | 729 | 1098 | 20 | 40 |
| GET player_decks | 8 | 261 | 1152 | 13 | 229 |
| GET raid_bosses | 5 | 266 | 1903 | 8 | 1161 |
| POST rpc/is_app_admin | 4 | 248 | 257 | 10 | 11 |

Findings:
1. **Network floor ~240 ms per round trip.** A 10 ms query (is_app_admin) still costs 248 ms origin time: every request pays one
   Singapore-edge-to-origin round trip. Origin times cluster at ~250 / ~500 / ~750 / ~1000 / ~1250 ms = 1-5 round trips.
   SQL cannot change this; only fewer requests in a chain, smaller bodies, or a nearer region (owner call, new project) can.
2. **Body size adds round trips.** Full card_overrides read = 283 rows, ~240 KB JSON: 4 round trips (1104 ms, u 73). Progress push =
   the whole blob (largest 82 KB; arena_seen 18 KB, cosmetics 13 KB, recent_opponents 12 KB, conquest 12 KB) uploaded uncompressed on
   every push: POST player_progress 1080 / 1102 ms with u 26 / 44. Unlock reads ~30-40 KB: ~500 ms.
3. **Cold PostgREST connections.** pg_stat_activity shows PostgREST 14.5 holding only its listener connection while idle, so pool
   connections close after ~30 s idle. The first parallel burst after idle opens one new backend per request (fork + supautils /
   safeupdate preload + catalog and RLS cache warm-up): u 237-281 ms on six parallel requests at 01:14:32 (3 min idle), u 1444-1570 ms at
   03:00:29 (~2 h idle). raid_bosses' 1.9 s p95 and profiles' / player_decks' tails are only these bursts (their u is 2-8 ms when warm).
4. **Queries are not the problem.** RLS already uses `(select auth.uid())` on every own-row policy; card_overrides / raid_bosses
   select policies are `true`; filter columns have indexes (profile_id pkeys, player_decks_profile_idx, card_overrides_updated_at_idx);
   tables are tiny (4 profiles, 22 decks, 990 unlock rows, 283 overrides). Warm u is 2-70 ms everywhere. Triggers only on writes.
5. **Request shapes from the client (one owner load, 01:10:24-01:10:35):** profiles read 3 times (`id,rating,display_name`, `*`,
   `friend_code`) plus a PATCH; card_overrides full read (240 KB); player_card_unlocks full read, then 7 sequential `card_id=in.(...)`
   reads each followed by its POST (14 requests in a chain, ~3.6 s); player_progress read `data`, then a read of the merge keys
   (`m0:data->>...`), then the whole-blob POST; ghost_decks twice; friendships `select=*`.
   **The same card_overrides poll is sent 3 times at the same millisecond** (01:14:32.270/.271/.273, 01:15:33.594 x3, 03:00:36.8 x3).
   The poll cursor `updated_at=gt.2026-12-15T00:38:51` is the newest row, so each of those returns 0 rows; the 3x is the waste.
6. **card_overrides bytes:** 198 KB of the 240 KB is `deleted_snapshot` on 113 LIVE card rows (the client drops it, `net1OvrSlim`);
   live card data is 3.2 KB; 93 deleted rows are all `__cfg:` rows (37 KB of snapshots nobody reads: `__cfg` rows return before the
   tombstone line). The NET1 cache is keyed to `BUILD_ID`, so every deploy (several a day) forces the full 240 KB read.
7. **Triple poll:** on tab return `bwLoopWake(true)` runs both `bwLoop(pollCloudOverrides)` registrations and the explicit
   `visibilitychange` listener runs it a third time; admins have no time gate, so 3 identical requests go out.
8. **UI waits on a save:** the results' buttons stay "Saving…" until `m.fightReward.settled` (submit_fight then claim_fight_reward:
   2 chained RPCs, the first carrying the transcript; up to 15 s). `m.rewardRecorded` (local) is set synchronously. Melt / fuse / bulk
   fuse-disenchant await `sync2ReadBeforeSpend` (one read, 250 ms to 1.5 s cold) before anything happens on the tap.
9. **Sign-in chain:** profiles -> currencies -> unlocks -> decks -> progress, sequential (~3 s to "settled"); the game stays playable
   meanwhile (not a UI wait). Sequential reads reuse one warm connection; going parallel would add cold samples.
10. Advisors (performance): only INFO (13 unindexed FKs on empty / tiny tables, 8 backup tables without PK, 8 unused indexes); no
    auth_rls_initplan, no multiple_permissive_policies. Every hot filter has an index (ghost_decks, match_invites, raid_*, friendships,
    world_events checked).
Region: the ~240 ms floor from SIN fits a far origin (US East likely; inferred, not checked: no project-info tool here).

### Plan
Client (no owner call): C1 card_overrides never reads deleted_snapshot except for deleted card rows, cache survives deploys;
C2 one poll at a time (admin minimum gap); C3 one own-profile read shared by the 3 load readers; C4 progress push = one conditional
update when the cloud row is still the one this device last merged (else the read-merge-upsert as now); C5 load reads only the progress
row's updated_at when it matches this device's record; C6 SYNC2 read-before-push: one read of the account when > 100 cards;
C7 results' buttons wait only for the local record (server share settles in the background, guarded by fightReward.settled);
C8 read-before-spend capped (the tap goes on after 800 ms).
Server (owner "apply it"): S1 `progress_patch_v2` (security invoker): push only the changed keys, conditional on updated_at.
