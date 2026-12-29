# Phase 1 · React library and planner foundation

HD clips autoplay muted and loop. Tap the video to pause or resume. HamSet stills cover unavailable clips. The 360° viewer is disabled. Change models in mobile/display.json and rebuild to restore it.

This is a separate Persian RTL preview. It leaves Phase 0 storage, phone testing and production alone. Serve from its own HTTPS origin or localhost. Do not install over the existing app. Choose guest mode to reach the library and برنامه من. With a configured Supabase project, verified accounts start the questionnaire automatically. A completed local profile opens Today. No health or training data is sent to Supabase.

## Local profile

- Nine Persian sections cover profile, training history, current ability, goals, availability, restrictions, recovery, nutrition and preferences. Optional answers can be omitted. Completed steps of first-time intake can resume in the same tab before final confirmation.
- IndexedDB database hamset-preview-profile stores separate versioned records for the guest and each signed-in user. Editing replaces it in one transaction. Validation failures on read block writes. Delete requires confirmation. Browser storage is shared by anyone using this browser profile. Clearing site data removes it.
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

On the original device use پشتیبان و بازیابی → دریافت فایل فعلی. In an empty guest profile open برنامه من → انتقال از نسخه قبلی, choose that JSON file (maximum 10 MiB), check the summary and confirm. Keep the original file private. The preview does not read other origins or write to the legacy store. An existing profile blocks import. There is no automatic merge.

The import validates profile options, dates, plans, known active IDs, log entries and cursor bounds. It preserves the original JSON for download alongside the imported record. Retired IDs remain readable in history. An active session opens paused at the last persisted elapsed time. The old running interval is excluded. Without a hold answer, automatic proposals wait for profile review. Unknown settings stay in the original file. Deleting the local profile also deletes its imported copy and session history.

Writes compare the current record with the last observed record in the same IndexedDB transaction. A mismatch aborts the write. Reload a stale tab before continuing. Read-back verification runs before commit. No profile data is sent to a server.

## Workout player

Start a weekly draft or a dated saved plan for today, or reopen the active session. Only one session may be active. A tap on the video changes playback independently of the session clock. Confirm reps and kilograms to log each set. Rest expires automatically and can be extended or ended early. Timed exercises wait for confirmation. Save and exit pauses the session. Values typed without confirmation are not recorded. Ending early keeps only confirmed work. A session with no confirmed work creates no history entry. Offline video availability follows the library cache.

## Entry and onboarding

The welcome screen uses HamSet's existing local athlete photograph, an original slanted H, orange actions and Vazir. Primary actions are account creation, sign-in and guest access. The mobile form uses full-width choice rows, a progress bar, optional groups and a sticky bottom action area. Review links return directly to the summary. Keyboard focus follows the current step. The design has no MuscleBooster media.

1. Copy .env.example to .env.local and set the staging HTTPS project URL and browser publishable key. Never use a secret or service-role key. Without configuration only guest access works. Rebuild after configuration.
2. In [Supabase email OTP settings](https://supabase.com/docs/guides/auth/auth-email-passwordless) enable email sign-in, allow new registrations and include {{ .Token }} in both Confirm signup and Magic Link templates. Configure mail delivery and test rate limits. The sign-in path disables automatic registration. Verification accepts 6–10 digits and normalizes Persian and Arabic digits.
3. The provider creates the identity before onboarding. The client gates program access until questionnaire completion. Completed registration steps are temporarily retained in sessionStorage for reload in this tab. The current unsubmitted step and edits to an existing profile are not recovered. Cancellation and explicit sign-out clear temporary answers. On re-entry the questionnaire opens again for that account. The same browser retains existing answers after sign-out. Account data remains in IndexedDB and is not encrypted by the app. Browser separation by key is not server authorization. Clearing site data or switching devices requires onboarding again. Deleting the local profile does not delete the Supabase identity.
4. Run npm ci, npm run build, then node tests/browser.cjs and node tests/access.cjs with Playwright available. The access suite runs a separate local development server with synthetic credentials and intercepted responses. No mail is sent. Check two real inboxes, wrong and expired codes, throttling, session expiry, account switching and installed iOS/Android behavior in staging before production. No OAuth, password reset or cloud profile sync is enabled.

### Screen map

Launch → welcome → sign up or sign in → email code → profile, experience, capacity, goal, availability, restrictions, recovery, nutrition, preferences → review → weekly plan → player → history. Guest access leads to the library with optional intake. Review holds prevent automatic suggestions. The custom workout builder remains separate design work.

## Dashboard and calendar

Today shows the active session, the current plan or a rest state. Use the Saturday-first strip to select a date. The calendar uses local date keys and Persian display dates. A stored date takes precedence over a weekly draft. Starting a different day's plan logs the session on the actual local start date. An active session must be finished or discarded before a new one starts.

Weekly totals count distinct dates with completed sessions, plus confirmed sets and elapsed minutes including partial sessions. Timed warm-ups and cooldowns without a set number do not count as sets. Selecting a chart bar opens the corresponding date. No sample data ships with the app.

Run node tests/dashboard.cjs after building. The test uses an isolated fixture and a fixed clock. Set CAPTURE to an existing directory to save mobile screenshots.

## Dated workout editor

After creating a profile, use افزودن به امروز in the exercise library or select today or a future date in the calendar and open the editor. A saved override takes priority over that date's generated draft. Saving on a rest day creates a training day. Reset removes the override and restores the underlying schedule. Cancel discards the editor state. The editor is unavailable during an active session. Use the same IndexedDB version check as session logging to refuse stale writes.

The main block shares set count, repetitions and rest across exercises. Warm-up and cooldown entries are timed. New duplicate selections within one phase are blocked, including legacy aliases. Manual selections are not screened for equipment or health restrictions. This is a dated editor, not a reusable template manager.

See [phase transition checks](PHASE-2.md) for reproducible verification and remaining release work.
