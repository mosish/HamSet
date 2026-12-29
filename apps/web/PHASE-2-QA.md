# Phase 2 test release checks

The candidate builds on cb4d1e2. The public test remains separate from the main branch. Notifications, native packaging, additional identity providers and movement matching review remain separate work.

## Changes

- A running player uses monotonic elapsed time. Recorded actions checkpoint the elapsed duration with the new cursor. Reopening with a backward wall clock or a gap over six hours asks for review. Time spent while closed cannot be distinguished reliably from an adjusted system clock. Accidental repeated completion and skip taps within 350 ms are ignored.
- Individual session removal in the profile requires confirmation and saves the previous record in the same transaction. A versioned removal marker prevents older device copies from resurrecting the entry. Explicit backup recovery can restore it at a newer version. This is reversible removal from working history. Archives and exported files remain private copies.
- Migration 20261229122432 adds hamset_apply_batch under existing RLS as an invoker-only function. Apply before serving this client. An ordered queue of up to 512 edits sharing the remote base sends receipts and changed resources, including the active cursor and newly completed sessions. The function checks caller, parent chain and revision under a row lock. Initial upload, old formats, concurrent branches, removals and large or incompatible queues use the revision-guarded snapshot path. This updates the transport described in SYNC.md. The client still reads the remote profile for reconciliation.
- The release 10 shell remains compatible with the additive function. Never reset shared data. Export before any client rollback, especially for devices with pending work.

## Test evidence

Node 24.22.3, Chrome 159.0.8154.113 and WebKit 26.5 on Windows. The mobile profiles were Pixel 7 and iPhone 13 emulations.

- Strict HD preparation, TypeScript, Vite, service worker inventory, 648 joins, 715 posters, 691 streams and 794 offline files passed. Vite still warns about the main bundle size.
- All 27 unit tests, 420 planner comparisons, dashboard and browser tests passed. Coverage includes Persian controls, narrow screens, guest import, calendar resets, templates, downloads, reports, reversible session removal and backup validation.
- Run tests/batch.mjs with @electric-sql/pglite 0.6.4 in the separate db-tools directory. The ephemeral database runs the three migrations and owner checks. Ten workouts and 90 sets from 100 operations replayed twice without duplicates. Stale ordering, unauthorized calls and duplicate history were refused. No fixtures ran on the hosted database.
- Intercepted sync, devices, access, recovery, backup and rescue scripts passed. Browser tests use the documented test variables where appropriate. Rebuild with the correct public settings before publishing.
- Run tests/upgrade.cjs with HAMSET_PREVIOUS_MEDIA pointing to the untouched previous static media directory. Use an isolated persistent Chrome profile with service worker storage access. The restricted profile could not install the previous worker. The normal temporary profile passed the release 10 upgrade, double tap, complete browser shutdown after the third set, offline restart, cached playback, skip and partial finish. This covers a clean process restart, not an abrupt power loss.
- Verify the static checkout with tests/sitecheck.cjs and HAMSET_SITE_ROOT when available locally.

## Open acceptance

No physical phones or separate hosted staging project were available. Repeat the flow on installed Android and iOS, including device sleep, clock changes, keyboard, eviction, account switching, expired sessions and real two-account staging denial. Keep credentials and health data out of test evidence. Do not equate this test release with production readiness.
