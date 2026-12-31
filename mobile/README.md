# Phone apps: Android, Huawei, iPhone (Capacitor 9)

A thin native shell around the packed game. The game's files are inside the app and start without a network; our server is asked only for accounts, saves and online play. What each shop wants: `docs/knowledge/platforms.md`.

- `capacitor.config.json`: name, app id `app.bramblewood.arena`, colours. **The app id can never change after the first upload, and the page's address (`https://localhost`, `capacitor://localhost`) never at all:** every save hangs on it.
- `android/`, `ios/`: the native projects. `www/` is made by the packer and is not in git.
- A guest's save is also copied into the phone's own preferences and comes back when the system empties the web view's storage (`tools/build/release-head.js`, part 4).
- Icons: `python3 -I make_icons.py` after a new `electron/build/icon.png`.
- No keys, passwords or accounts are in here, and none belong here.

## Build (Node 24, Java 21, Android Studio or its command line tools with platform 37)
```
python3 assemble_arena.py && mv bramblewood-arena.html index.html   # in the repo root
cd mobile && npm ci
npm run android          # or: npm run huawei      packs the game into www/ and copies it into android/
cd android && ./gradlew assembleDebug              # app/build/outputs/apk/debug/app-debug.apk, installs on any phone with USB debugging
```
Or on GitHub: Actions, "Mobile build", Run workflow (once the file is on `main`); the APK is the run's artifact.

## The owner's steps
**All three:** a page with the privacy policy (public address, linked in the game too) · account deletion inside the game · pack odds shown before buying (Apple). None of the three is finished (packs show only the foil chance); they are PLAT-1 to PLAT-3 in `docs/action-items.md`.

**Google Play**
1. Developer account (one payment, identity check).
2. Android Studio, Build, Generate Signed App Bundle: make an upload key, keep the file and its password outside the repo and in a second place.
3. `npm run android`, build the signed `.aab`, upload it to an internal test first. The Console shows the download size and what is missing (content rating, data safety, target age).

**Huawei AppGallery**
1. Free registration, identity check 1 to 2 working days.
2. `npm run huawei`, Build, Generate Signed APK (own key; with a bundle Huawei signs instead).
3. English (US) listing, privacy policy link, age questionnaire. No Google logo and no other shop in pictures or text. The app has no Google button and calls nothing of Google's.
4. Android developer verification: register the package name in the Android Developer Console too (needed since 2026-09-30 in Singapore, Indonesia, Thailand and Brazil for apps from outside Google Play).

**iPhone** (needs a Mac with Xcode)
1. Apple Developer Program (paid yearly).
2. On the Mac: `npm ci && npm run ios && npx cap open ios`, choose the team under Signing, run on a phone.
3. Product, Archive, Distribute, TestFlight first. The export question: the game uses only the system's HTTPS.

## To look at on a real phone (cannot be tested here)
First start, sound after the first tap, the notch and the gesture bar at the edges, the back gesture in a fight, a fight with the network off, e-mail sign-in, a save after closing the app for good, an old Huawei phone's web view.
