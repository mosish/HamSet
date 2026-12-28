# Phase 1 · React library and planner foundation

HD clips autoplay muted and loop. Tap the video to pause or resume. HamSet stills cover unavailable clips. The 360° viewer is disabled. Change models in mobile/display.json and rebuild to restore it.

This is a separate Persian RTL preview. It leaves Phase 0 storage, phone testing and production alone. Serve from its own HTTPS origin or localhost. Do not install over the existing app. The library remains available to guests. Open برنامه من to create a device-local profile, review answers and view a draft week. The profile and workout sessions are local to this device. No account is created.

## Local profile

- Nine Persian sections cover profile, training history, current ability, goals, availability, restrictions, recovery, nutrition and preferences. Optional answers can be omitted. Drafts remain in memory until final confirmation.
- IndexedDB database hamset-preview-profile stores one versioned record. Editing replaces it in one transaction. Validation failures on read block writes. Delete requires confirmation. Browser storage is shared by anyone using this browser profile. Clearing site data removes it.
- Weekly drafts use the legacy Saturday-first engine with selected equipment, days, time, level, goal and muscle priorities. Preferences rank eligible exercises and exclusions remove candidates first. A selected restriction or review hold suspends all suggestions. Free text and medical data are not interpreted. The preview assumes 60 seconds between sets and excludes warm-up and cooldown. This is a draft, not medical clearance.
- Browser tests cover create, reload, failed transaction rollback, retry, hold and deletion. Chrome runs this flow offline.

## Build

Use Node 24 and npm. Prepare the media in mobile/ as described in [the HD guide](../../docs/hd-library.md), or extract the full Phase 0 deployment ZIP outside the repository and copy its media/hd and media/hamset-hd directories into mobile/. Keep original GIF masters outside Git.

From apps/web run npm ci, npm test, npm run build and npm run preview. Set REQUIRE_HD=1 before the build to fail on missing media. Without these assets a developer can still run the guides and native illustrations. The build adapter reads the legacy labels and aliases, copies the selected streams and posters, and reuses the original motion equations and renderer. Do not edit generated modules directly.

## Scope and checks

- 715 default entries and 440 additional guides. 702 entries reference 691 distinct HD assets after existing overrides. The React port intentionally inherits current mappings. Reported movement mismatches are deferred. When enabled, native models have drag, turn, pause and reduced-motion support. WebGL failures fall back to the existing two-dimensional demonstration.
- The installed preview caches the shell, guides, posters and 20 selected animations. The default build omits Three.js. Uncached streams require internet. The worker only cleans up this preview's cache namespace.
- With Playwright, Chrome and WebKit on the test machine, set CHROME=1 for installed Chrome. Run node tests/browser.cjs after building. Mobile emulation covers HD playback, guide navigation, filters, alternatives and range responses. Chrome also checks offline reload. Real phones remain a separate gate.
- Run node --experimental-strip-types tests/parity.mjs with a prepared mobile/index.html. The harness compares generated sessions for 60 fixture profiles across seven days. It uses an isolated browser with no real user data. Equal output does not establish clinical suitability.
- Next work includes physical-device verification of backup import and the player. Keep the legacy build available until the new client passes the complete recovery suite.

## Phase 0 import

On the original device use پشتیبان و بازیابی → دریافت فایل فعلی. In an empty React preview open برنامه من → انتقال از نسخه قبلی, choose that JSON file (maximum 10 MiB), check the summary and confirm. Keep the original file private. The preview does not read other origins or write to the legacy store. An existing profile blocks import. There is no automatic merge.

The import validates profile options, dates, plans, known active IDs, log entries and cursor bounds. It preserves the original JSON for download alongside the imported record. Retired IDs remain readable in history. An active session opens paused at the last persisted elapsed time. The old running interval is excluded. Without a hold answer, automatic proposals wait for profile review. Unknown settings stay in the original file. Deleting the local profile also deletes its imported copy and session history.

Writes compare the current record with the last observed record in the same IndexedDB transaction. A mismatch aborts the write. Reload a stale tab before continuing. Read-back verification runs before commit. No profile data is sent to a server.

## Workout player

Start a weekly draft or a dated saved plan for today, or reopen the active session. Only one session may be active. A tap on the video changes playback independently of the session clock. Confirm reps and kilograms to log each set. Rest expires automatically and can be extended or ended early. Timed exercises wait for confirmation. Save and exit pauses the session. Values typed without confirmation are not recorded. Ending early keeps only confirmed work. A session with no confirmed work creates no history entry. Offline video availability follows the library cache.
