# HamSet — Phase 2 beta closeout and Phase 3 handoff

## Baseline and repository boundaries

Phase 2 feature work closes at public test v19. This is beta acceptance only. Real phones, two independent live accounts and exercise-content review remain open. The user authorized a public beta with those limitations.

- User interface and owner conversation are Persian, RTL, Vazir, dark theme and orange highlights. Documentation and commits are English. Use the existing original artwork, no third-party app assets.
- Public entry: https://hamset-device-test-9e003e9.shahii-mostafa.chatgpt.site/media/ . Keep the same origin and path to preserve IndexedDB, local sign-in and service worker scope.
- Hosted Sites project appgprj_6b3256d542888191bf5a4ed05c982c95, public. Sites version appgver_2f9ee8a09a3c81919f1ed867db0f0050, v19 static source commit 2c2f3a4ce5418858b8580e47b55bbf77113b492b. This is a hosting commit, not the application GitHub SHA. Follow the Sites skill for future authorized publications. Open the latest remote checkout in a fresh folder. Keep the root shell, legacy files and existing media. Update dist/media/index.html, dist/media/library-sw.js and all current dist/assets files. Retain prior hashed assets for installed clients. Run tests/sitecheck.cjs using HAMSET_SITE_ROOT pointed at that checkout. Do not copy the whole workspace into hosting.
- Application baseline: [mosish/HamSet on phase-2/recovery](https://github.com/mosish/HamSet/tree/phase-2/recovery), [v19 web source](https://github.com/mosish/HamSet/commit/41187dbc139abe1d5b814f250752d5471e5599ec) (`41187dbc139abe1d5b814f250752d5471e5599ec`). The parent was 4b80114592e618b036c478293c02a1764689db10. The next commit adds the Phase 3 handoff and startup guide. The web source is now on GitHub. Start from the verified tip including docs. No Phase 3 branch was created at closeout.
- Paths in this document are relative to the application repository. In the original HamSet workspace this corresponds to phase0-clean, which is a local source copy inside a separate outer worktree. Use a separate application clone for branch operations. Never run reset or clean in the outer workspace. Preserve uncommitted changes and separately provision mobile/media, browser tools and private local settings.
- The local HamSet-v19-web-source.zip is a supplementary web snapshot, not a Git base. It excludes user records, credentials, dependencies, dist, source videos and build-generated catalogs. Keep independent media backups. The Phase 1 handoff is historical.

## Verify the starting point

From a clean application clone with origin pointing at mosish/HamSet, check the following before creating a branch.

```powershell
git status --short --branch
git fetch origin phase-2/recovery
git merge-base --is-ancestor 41187dbc139abe1d5b814f250752d5471e5599ec origin/phase-2/recovery
if ($LASTEXITCODE -ne 0) { throw 'Check the remote and reconcile branch history before proceeding.' }
git log --oneline 41187dbc139abe1d5b814f250752d5471e5599ec..origin/phase-2/recovery
git branch --all --list '*phase-3/programs-progress'
```

Review later commits and check for local work. For a new branch only, run `git switch -c phase-3/programs-progress origin/phase-2/recovery`. Inspect any existing Phase 3 branch before resuming. Never force-push. See [the start guide](../HamSet-Phase-3-START.md).

## What must continue to work

- React, TypeScript, Vite, offline service worker, guest mode and opt-in Supabase sync. See apps/web/{RECOVERY,SYNC,TEMPLATES,PROGRESS,PHASE-2-QA}.md and supabase/README.md. Recheck current code if older notes conflict. Profile store IndexedDB hamset-preview-profile/profiles is owner-scoped. Preserve local and cloud data, archive rollback, stable IDs, outbox, tombstones, consent, conflicts and resumable cursor. Never include portraits in backups or sync. Do not expose secrets, clear storage, delete user data or alter shared schema for a UI change.
- Today shows the active day, session controls and downloads. History is accessible from the calendar and progress. Persian month view uses Saturday-first local dates. week.ts limits the preview to four upcoming sessions after today. Preserve hidden later manual plans. Never synthesize past sessions from present preferences.
- Profile includes editable nine-part intake, device-only photo and 66 equipment entries. Gym preset is editable. Preserve equipment IDs, exclusions, safety holds and aliases. Unknown equipment fails closed. Replacements preserve targets. Builder handles dated plans and reusable templates. DayExtras suggests warm-ups, cooldowns and optional timed treadmill before or after a session.
- Progress includes reports, CSV, weekly totals and a tappable two-view recovery map. readiness.ts is a calendar-day workload heuristic, not a medical assessment or power measurement. Preserve the active queue and avoid silent rewrites of custom plans. See apps/web/PHASE-2.md for assumptions.
- Exercise Guide uses the same atlas with orange primary and blue secondary groups. prepare.mjs imports native muscle data for 73 movements. activation.ts estimates the other 1,076 mapped entries by name/category. Six generic tracking or activity entries have no specific map. Some isolated movements have no separate assistant recorded. Have a qualified reviewer validate the mappings, especially stretches, sports and multi-joint variants. Never feed unreviewed estimates into recovery by default.
- BMI uses current age, height and weight only for adults 20+. The optional button keeps in-range weight or suggests a boundary using 18.5 or 24.9, rounded inward to 0.1 kg. It never silently overwrites a target. This is a product heuristic using [CDC screening categories](https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html), not an individualized prescription.

## Reproduce and verify

Use Node 24, PowerShell and the existing dependencies. Run from apps/web. Resolve Playwright from the installed browser toolchain, set CHROME=1 and PLAYWRIGHT_BROWSERS_PATH to the absolute browser-tools path in the prepared local workspace if needed. Set REQUIRE_HD=1 for release. See README.md and PHASE-2.md. Use npm.cmd run build, npm.cmd test, node tests/release.mjs, node tests/parity.mjs, node tests/dashboard.cjs, node tests/browser.cjs and node tests/access.cjs. Use isolated synthetic data. Use a separate intercepted build for tests/sync.cjs, never deploy mocked credentials. For tests/upgrade.cjs set HAMSET_PREVIOUS_MEDIA to an untouched previous checkout's dist/media and TEMP/TMP to a writable isolated test folder. Recheck the public service configuration without printing keys.

v19 evidence: TypeScript, strict HD, Vite, service worker, 40 unit tests, 420 baseline planner fixtures, 648 joins, 715 default posters, 691 HD streams and 801 offline files passed. Pixel 7 Chromium and iPhone 13 WebKit emulation passed for dashboard, guide, BMI editing, browser flows, mocked login and the release checkout. v18 to v19 Chromium restart resumed offline at set four. Vite reports a large chunk warning. No physical device or new live-account certification. Before production test installed Android and iPhone, cold offline use, interrupted updates, Persian keyboard, expiry, two-account isolation, replay and account switching. Review password recovery, email verification and abuse controls separately. No live database migration was required for v19.

## Phase 3 scope and first milestone

Follow the local HamSet-implementation-plan.md when available, Phase 3 Programs and progress. Reuse Phase 2 reports, templates, calendar and equipment rules. Start with one reviewed four-week pilot, plus skip, reschedule and substitution. Plan all four weeks as program intent while materializing at most four future sessions. Keep calendar overrides, existing history and running workouts intact. Confirm program content with the owner before presenting it as reviewed.

1. Audit actual source versus the backlog. Write failing fixtures for enrollment, repeating the same action, deliberate skipping, rescheduling onto an occupied date, equipment changes, holds, partial completion and simultaneous offline edits.
2. Model stable program, week and session identities and versions. Preserve local calendar dates across midnight and month boundaries. Recompute only future generated suggestions. Do not overwrite manual work or duplicate completed days. Provide a reversible migration and validate backup and restore before switching reads.
3. Reconcile weekly totals against timed, partial and loaded sessions, including midnight crossings. Keep per-exercise trends and accessible tables. Test retry, resume, device isolation and rollback before any release.
4. Keep notifications, native packaging, wearable integrations and medical inference separate unless the owner changes scope. Do not merge main or publish future changes without the owner's authorization.