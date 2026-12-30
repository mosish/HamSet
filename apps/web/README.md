# HamSet web · Phase 3

[Foundation design](PHASE-3.md) · [Test results and exercise review](PHASE-3-QA.md) · [Database](../../supabase/README.md)

Device build 26 adds the [English preview](ENGLISH.md), four duration presets, treadmill editing under the pencil and moving visuals for the remaining extended catalog. Run `node tests/language.cjs` after building to exercise the bilingual flow. The Vite localization plugin reads `src/en.json` and checks Persian source literals. Keep user text, IDs and stored answers outside translation.

Device build 25 adds total-duration planning, targeted push, pull and core options, and animated guides for Studio selections. Run `node tests/motion.cjs` after preparation with Playwright available to compare rendered frames in Chromium and WebKit. Download management now lives in the exercise library. See the [English edition roadmap](ENGLISH.md).

Device build 24 adds Smart Coach to custom sessions. Run the Studio tests for equipment, exercise order, recent load, fatigue and offline payload validation. The catalog has 1,156 entries including a new floor calf raise with an inline animation. Update older clients before sharing plans containing this new ID.

Device build 23 adds a session creator and a preview for today’s scheduled plan. See [the workflow and QA matrix](PHASE-3.md). Run `node tests/studio.cjs` with Playwright available after the web build. The optional `CAPTURE` environment variable selects a directory for synthetic mobile screenshots.

Foundation supports one to four days per week, per-movement targets and 90 or 120 seconds of rest. It keeps four weeks of intent and at most four future workout previews. The legacy weekly planner remains available outside a cycle.

HD clips autoplay muted and loop. Tap the video to pause or resume. HamSet stills cover unavailable clips. The 360° viewer is disabled. Change models in mobile/display.json and rebuild to restore it.

[Device test build](https://hamset-device-test-9e003e9.shahii-mostafa.chatgpt.site/media/) · [Phase 2 handoff](../../docs/PHASE-2-HANDOFF.md)

The Persian RTL preview has separate guest and signed-in profiles. Guest data stays local. Account users can opt into synchronizing questionnaire answers (including health information), plans, current work and history. Use synthetic data during testing. The Phase 0 store remains separate.

## Local profile

- Nine Persian sections cover profile, training history, current ability, goals, availability, restrictions, recovery, nutrition and preferences. Optional answers can be omitted. Completed steps of first-time intake can resume in the same tab before final confirmation.
- IndexedDB database hamset-preview-profile stores separate versioned records for the guest and each signed-in user. Editing replaces it in one transaction. Validation failures on read block writes. Delete requires confirmation. Browser storage is shared by anyone using this browser profile. Clearing site data removes it.
- Weekly drafts use the legacy Saturday-first engine with selected equipment, days, time, level, goal and muscle priorities. Preferences rank eligible exercises and exclusions remove candidates first. A selected restriction or review hold suspends all suggestions. Free text and medical data are not interpreted. The legacy planner assumes 60 seconds between sets and excludes warm-up and cooldown. This is a draft, not medical clearance.
- Browser tests cover create, reload, failed transaction rollback, retry, hold and deletion. Chrome runs this flow offline.

## Build

Use Node 24 and npm. Prepare the media in mobile/ as described in [the HD guide](../../docs/hd-library.md), or extract the full Phase 0 deployment ZIP outside the repository and copy its media/hd and media/hamset-hd directories into mobile/. Keep original GIF masters outside Git.

From apps/web run npm ci, npm run build, npm test and npm run preview. Build first to generate the catalog fixtures. Set REQUIRE_HD=1 before the build to fail on missing media. Without these assets a developer can still run the guides and native illustrations. The build adapter reads the legacy labels and aliases, copies the selected streams and posters, and reuses the original motion equations and renderer. Do not edit generated modules directly.

## Scope and checks

- 715 default entries and 440 additional guides. 702 entries reference 691 distinct HD assets after existing overrides. The React port intentionally inherits current mappings. Reported movement mismatches are deferred. When enabled, native models have drag, turn, pause and reduced-motion support. WebGL failures fall back to the existing two-dimensional demonstration.
- The installed preview caches the shell, guides, posters and 20 selected animations. The default build omits Three.js. Uncached streams require internet. The worker only cleans up this preview's cache namespace.
- With Playwright, Chrome and WebKit on the test machine, set CHROME=1 for installed Chrome. Run node tests/browser.cjs after building. Mobile emulation covers HD playback, guide navigation, filters, alternatives and range responses. Chrome also checks offline reload. Real phones remain a separate gate.
- Run node --experimental-strip-types tests/parity.mjs with a prepared mobile/index.html. The harness compares generated sessions for 60 fixture profiles across seven days. It uses an isolated browser with no real user data. Equal output does not establish clinical suitability.
- Next work includes physical-device verification of backup import and the player. Keep the legacy build available until the new client passes the complete recovery suite.

## Phase 0 import

On the original device use پشتیبان و بازیابی → دریافت فایل فعلی. In an empty guest profile open برنامه من → انتقال از نسخه قبلی, choose that JSON file (maximum 10 MiB), check the summary and confirm. Keep the original file private. The preview does not read other origins or write to the legacy store. An existing profile blocks import. There is no automatic merge.

The import validates profile options, dates, plans, known active IDs, log entries and cursor bounds. It preserves the original JSON for download alongside the imported record. Retired IDs remain readable in history. An active session opens paused at the last persisted elapsed time. The old running interval is excluded. Without a hold answer, automatic proposals wait for profile review. Unknown settings stay in the original file. Deleting the local profile also deletes its imported copy and session history.

Writes compare the current record with the last observed record in the same IndexedDB transaction. A mismatch aborts the write. Reload a stale tab before continuing. Read-back verification runs before commit. An import stays local unless the owner explicitly opts into account sync.

## Workout player

Start a weekly draft or a dated saved plan for today, or reopen the active session. Only one session may be active. A tap on the video changes playback independently of the session clock. Confirm reps and kilograms to log each set. Rest expires automatically and can be extended or ended early. Timed exercises wait for confirmation. Save and exit pauses the session. Values typed without confirmation are not recorded. Ending early keeps only confirmed work. A session with no confirmed work creates no history entry. Offline video availability follows the library cache.

## Entry and onboarding

The welcome screen uses HamSet's existing local athlete photograph, an original slanted H, orange actions and Vazir. Primary actions are account creation, sign-in and guest access. The mobile form uses full-width choice rows, a progress bar, optional groups and a sticky bottom action area. Review links return directly to the summary. Keyboard focus follows the current step. The design has no MuscleBooster media.

1. Copy .env.example to .env.local and set the staging HTTPS project URL and browser publishable key. Never use a secret or service-role key. Without configuration only guest access works. Rebuild after configuration.
2. The public test project uses email/password with a minimum of 10 characters for new accounts. Confirmation is disabled. Use a unique test password. Ownership of the address is unverified. Password recovery, OTP and OAuth are unavailable.
3. The questionnaire starts after sign-up. Submitted steps survive reload in this tab. Sign-out clears the draft but leaves completed records in IndexedDB. The app does not encrypt the local store. Avoid shared devices. Deleting a local record leaves the account and its cloud copy intact.
4. The review checkbox controls sync. Turning it off retains previous uploads. When enabled, one revision-checked snapshot is saved per account. A new browser restores it on sign-in. The original import stays local. Resolve competing edits under the profile tab. No background work is guaranteed after closing the app.
5. Run the build and test commands in [PHASE-2.md](PHASE-2.md). Use the separate setup notes in [supabase](../../supabase/README.md). Never commit .env.local or use service-role credentials in Vite.

### Screen map

Launch → welcome → sign up or sign in → profile, experience, capacity, goal, availability, restrictions, recovery, nutrition, preferences → review → weekly plan → player → history. Guest access leads to the library with optional intake. Review holds prevent automatic suggestions. Dated editing is available. Reusable templates are planned.

## Dashboard and calendar

Today shows the active session, the current plan or a rest state. Use the Saturday-first strip to select a date. The calendar uses local date keys and Persian display dates. A stored date takes precedence over a weekly draft. Starting a different day's plan logs the session on the actual local start date. An active session must be finished or discarded before a new one starts.

Weekly totals count distinct dates with completed sessions, plus confirmed sets and elapsed minutes including partial sessions. Timed warm-ups and cooldowns without a set number do not count as sets. Selecting a chart bar opens the corresponding date. No sample data ships with the app.

Run node tests/dashboard.cjs after building. The test uses an isolated fixture and a fixed clock. Set CAPTURE to an existing directory to save mobile screenshots.

## Dated workout editor

After creating a profile, use افزودن به امروز in the exercise library or select today or a future date in the calendar and open the editor. A saved override takes priority over that date's generated draft. Saving on a rest day creates a training day. Reset removes the override and restores the underlying schedule. Cancel discards the editor state. The editor is unavailable during an active session. Use the same IndexedDB version check as session logging to refuse stale writes.

The main block shares set count, repetitions and rest across exercises. Warm-up and cooldown entries are timed. New duplicate selections within one phase are blocked, including legacy aliases. Manual selections are not screened for equipment or health restrictions. This is a dated editor, not a reusable template manager.

See [phase transition checks](PHASE-2.md) for reproducible verification and remaining release work.
