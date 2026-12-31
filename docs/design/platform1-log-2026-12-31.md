# PLATFORM1 log (branch platform1, worktree /home/claude/wt-opt6)

Brief: O17 web portals, O18 Android / iPhone shell, O19 Huawei, O20 PC / Mac; O22 (Switch) study only. Research: `docs/knowledge/platforms.md`.

- 12:15 Built; read the build, electron/, the start-up, sign-in and version code. Android SDK hosts (dl.google.com, maven.google.com) are refused by this session's network: no APK here.
- Found: `isDevHost()` is true on `localhost`, and Capacitor serves Android from `https://localhost`: every phone player would have had Admin Mode. Must be closed first.
- Plan: `tools/build/release.py` (files, checks, sizes) · one PLATFORM1 block in arena_app.js (`BW_TARGET`) · card pictures in packs for the portals · `mobile/` (Capacitor) · electron through the same tool · `tests/platform1-2026-12-31.js`.
- 12:35 First run: 9.2 MB before the first fight (packs of pictures pulled by the title's cards and the starting decks); start signal too early. Both fixed: 3.8 MB.
- 12:45 Coordinator: the save must survive a phone that empties the web view's storage. Built (Preferences, count in both places), measured: a save is 11 to 81 KB gzipped.
- 13:05 Electron installs here: the real app plays its first fight offline; `desk2 --launch` 62/62; packed for Linux 337 MB, 160 MB as tar.gz.
- 13:30 `tests/platform1` 63/63. Found on the way: Electron's dictionary download from Google (stopped, checked with a local proxy).
- 13:50 Merged origin/batch-1023e. With origin/opt5c on top (temp worktree, removed): platform1 and opt5c both pass; packed pages load its late files with the page, since a sandboxed frame refuses the synchronous read.
- Not done here: an APK (Android SDK hosts refused), an iPhone build (needs a Mac), anything on a real phone.
