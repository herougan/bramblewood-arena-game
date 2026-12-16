# LIVEHUB1 log (2026-12-16)
Brief: /home/claude/briefs/livehub1.md. Branch livehub1 (worktree /home/claude/wt-live).
- Step 0: read the hub build (tools/hub/build_hub.py, hub_app.js, build.py). Plan: mode bar (Live / Thinking) above the tab bar; Live panel p-live; code lazy-loaded from lazy/live.js on first open; fixture check in build.py.
- Built: tools/hub/live_tab.js/.css, live_fixture.js; build_hub.py (mode bar, p-live, lazy/live.js), hub_app.js (GRP.live, mode buttons, onShow.live), build.py (live_check; 'live' in TABS). Screens viewed: 390 light/dark, 1366 light (fixture).
- Unverified guesses for the owner's live check: query_logs table/columns (`logs`, `timestamp`, log_attributes keys; auth refusals taken from /auth/v1/ paths in the same table, not a separate auth_logs), Vercel deployment field names (created/buildingAt/ready/state), execute_sql payload wrapper (handled: array, JSON string, text with untrusted-data tags), cache.storedAt location (event.cache or event.result.cache).
- Wrote perftel1 SQL + record, decision PERFTEL1-1, CHANGELOG.
