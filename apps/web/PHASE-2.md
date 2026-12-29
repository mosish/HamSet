# Phase 1 test release and Phase 2 entry criteria

Read [the current handoff](../../docs/PHASE-2-HANDOFF.md) first.

## Reproduce the baseline

Use Node 24, the prepared mobile media and working browser dependencies described in README. Run from apps/web. Keep the existing public test site available during candidate evaluation.

```powershell
$env:REQUIRE_HD = '1'
$env:CHROME = '1'
npm ci
npm run build
npm test
node tests/release.mjs
node --experimental-strip-types tests/parity.mjs
node tests/dashboard.cjs
node tests/browser.cjs
node tests/access.cjs
# Build with a test Supabase URL and publishable key for the intercepted sync suite.
node tests/sync.cjs
```

- The catalog evolved from 679 to 715 default entries and 440 additional guides. Verify all 648 earlier joins including the three existing native overrides. Verify all default posters, 691 distinct packaged streams and the exact offline selection of 20. The integrity script does not judge movement identity.
- Use isolated browser profiles. Test guest, interrupted registration, mismatched passwords, two-account separation, returning login, incomplete intake, exclusion, empty search, offline reload, import, stale writes and failed transaction rollback. The email endpoints are simulated in access.cjs.
- Confirm a future rest day becomes a workout only after saving, persists offline, and reverts on reset. Check library add, alias and zero IDs, duplicate prevention, ordering, cancellation, and session resume.
- Check 420 baseline planner fixtures against Phase 0. No user records are needed.

## Outstanding release checks

Record actual versions and evidence in ../../docs/device-check.md. On installed Android Chrome and iPhone Safari verify the update from the previous test build, touch targets, Persian keyboard, visibility after resume and a cold offline launch. The public test build has password accounts. Verify real account isolation, offline replay, expiry, logout and account switching on two devices before production. Retain the guest fallback. Keep reported animation mismatches on the content review list.

## Phase 2 order and acceptance

1. Give templates, items, runs and logged sets stable IDs and versions. Migrate a copy of the current device record in a transaction. Verify counts, ordering, active cursor, units and rollback before switching reads. Keep the original until restore succeeds.
2. Persist each confirmed set and its next cursor atomically. Kill the app after set three and reopen at four. Include skipped work, paused rest, clock changes, quota failure and duplicate taps on real phones.
3. Add reusable templates, per-exercise prescriptions and explicit offline downloads. Show sizes before download. Protect logs from media eviction and test partial download recovery.
4. Implement export, validation, restore and deletion of the current profile and sessions. The existing original-file export covers the imported snapshot only.
5. Evolve the opt-in snapshot sync into per-operation sync after the local model is stable. Require server-side owner isolation, a separate consent review for sensitive data, explicit conflict handling, and a durable outbox. Replay the same 100 operations twice with zero duplicate sets or sessions. Confirm denied cross-account and anonymous access with real staging accounts.

## Release 16 — per-muscle planning preview

The user brought a limited recovery feature forward from the deferred backlog. This is a calendar heuristic for workload planning. The logs do not measure force, movement velocity or biological recovery. Do not infer watts or a precise readiness percentage.

- Count logged working sets, including partial sessions. Exclude warm-up, cooldown and treadmill entries. Selected compound lifts assign half credit to assisting groups.
- Allow two calendar days, or three from a day with at least eight weighted sets. Use the latest applicable end date. These are product defaults, not clinically validated thresholds.
- While the window remains open, reduce eligible automatic prescriptions by one set, or halve them with two or more days remaining or a comparable drop in load. Keep at least one set. Compare weights only within a movement at equal repetitions. Saved plans require explicit acceptance of a lighter preview.
- Verify with tests/readiness.test.mjs, tests/browser.cjs and tests/dashboard.cjs. Retain the safety holds, manual plan ownership and active-session queue.
- Future validation should cover subjective exertion and fatigue, precise timestamps and measured velocity before introducing physiological scores.

Background reading on variation in recovery by effort level: [Morán-Navarro et al.](https://pubmed.ncbi.nlm.nih.gov/28965198/).
