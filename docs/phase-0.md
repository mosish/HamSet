# Phase 0 — migration baseline

[Source snapshot](https://github.com/mosish/HamSet/tree/21e84eb60e2ddd0e9d1fe55ad3bc31a155374b33) · [Regression test](../tests/legacy.cjs)

This branch includes the dated-plan fix, rebuilt shell, regression tests and migration guidance. The public release stays on main. The separate local questionnaire prototype is a second reference for the React migration.

## Reproduce the baseline

Run in a disposable checkout from the repository root with Node and npm. The browser test uses the committed mobile build, a loopback-only server on an ephemeral port and an isolated browser context with synthetic data. No production profile is accessed.

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
node tests/legacy.cjs
```

Set CHROME=1 to use installed Chrome instead. For a full rebuild run npm ci and npm test inside mobile/ with Python 3 available, then repeat the browser test from the root. Verified on Windows with Node 24.22.1, npm 10.9.4, Python 3.15.3 (UTF-8 mode), Playwright 1.62.1 and installed Chrome. Starting from the pinned source archive, npm ci and npm test succeeded with both prebuilt outputs moved aside. The regenerated HTML matched the pinned release byte for byte except for the settings fix. The service worker cache version changed. Physical devices remain open.

| Check | Observed |
|---|---|
| Persian RTL and search in both languages | Passed at 390 × 844, Asia/Tehran |
| Catalog | 73 active native records, 1,124 Planfit rows, 648 mapped videos, 679 default entries |
| Service worker | After first online install, offline reload kept the fixture profile and rest state. The server exposes shell assets only. Remote MP4 playback was outside this test. |
| Logging | Set one retained 9 reps and 17.5 kg. After offline resume the second set completed once. A later partial session stayed distinct. |
| Identifiers | Numeric zero, Planfit slug, repeated ID and order survived reload. Restoring a synthetic localStorage snapshot recovered the original record. |
| Training preferences | Regression failed on the pinned build and passed after the fix. A level change persisted across reload while both dated plans, the paused session and history stayed intact. |
| Local intake | Separate prototype test passed creation, editing, reload, exclusions, bodyweight filtering, recommendation hold and history retention. The prototype is outside this branch. |

## Audit and priorities

1. **Keep dated plans independent of global defaults.** The settings save now updates the profile only. Existing dated plans may contain manual edits even without a custom flag. Unsaved days use current preferences. The fix cannot recover records already erased by earlier builds.
2. **Protect local records.** Startup parses hamset1 directly and save rewrites the full object. Add schema checks, parse recovery, failed-write feedback and an export path before any data conversion. Never replace unreadable data with defaults. Do not copy sensitive intake answers into each plan.
3. **Isolate code gradually.** Extract pure catalog lookup, eligibility, scheduling and session transitions from app.js into TypeScript with fixture parity first. Introduce React + Vite behind an opt-in entry. Retain the Persian CSS, coach.js and anatomy.mjs during initial comparison. Replace inline handlers with component events before tightening script policy.
4. **Separate media from the shell.** [build.py](../mobile/build.py) produces a 21,470,951-byte HTML release in this snapshot. Measure transfer separately. [worker.js](../mobile/worker.js) precaches five shell files and deletes older caches sharing its prefix. Give downloads a separate namespace and test updates during an active run. Keep existing deployment scope and manifest identity.

## Backup and recovery on the Phase 0 branch

Open Profile → **پشتیبان و بازیابی**. Use **دریافت فایل فعلی** to export the current raw data before making changes. Save it privately. It can contain personal answers. File exports are for inspection and manual recovery. This build does not accept arbitrary file uploads.

1. Choose **ساخت یا جایگزینی نسخه مرورگر** to validate and stage the last saved guest profile, dated plans, sessions, active workout and theme. A fresh profile needs a saved change first. Staging replaces the previous checkpoint. IndexedDB and localStorage share the same browser origin, so this is not an independent backup.
2. **بازیابی نسخه مرورگر** verifies the staged records against their captured JSON and asks for confirmation before replacing hamset1. Export current data first. The previous raw value is retained in IndexedDB for download until the next restore or backup deletion. Theme and imported clips are left alone.
3. **حذف نسخه‌های پشتیبان مرورگر** clears checkpoint and pre-restore copies only. It does not erase the working profile or downloaded files.
4. If startup cannot validate stored data, normal writes are blocked. Export the original bytes as a JSON text file even when malformed. If storage access is denied, restore browser permissions and reload. If a save fails, download unsaved changes before closing the tab. Free space and retry. A detected stale writer should export and reload instead. The last-value check is best effort, not a cross-tab lock.

[Recovery module](../mobile/recovery.js) stores a versioned guest checkpoint in hamset-phase0-guest. The records and marker are committed together, then independently read back. Session keys count from the oldest entry to preserve duplicate same-day workouts when new sessions are prepended. These staging keys are not cloud UUIDs. The app still runs from hamset1. Do not remove legacy storage or assume the final IndexedDB cutover is complete.

### Failure tests

The [recovery suite](../tests/recovery.cjs) runs inside the existing browser test. The loopback origin is disposable and offline after installation. Checks passed for repeated staging, an interrupted transaction, injected IndexedDB quota failure, malformed JSON and shapes, invalid dates and cursors, raw download, cancelled and confirmed restore, actual Chromium localStorage quota exhaustion, simulated failed saves, retry, stale changes, corrupt checkpoint rejection, backup deletion and denied access. Real-device eviction, termination during a write and concurrent multi-device sync remain separate gates.

## Migration contract

| Source | Destination and invariant |
|---|---|
| hamset1.p and optional p.intake | Guest-scoped profile with schema version. Preserve unknown fields, explicit zero, false and absent answers. Require confirmation before account import. |
| hamset1.plans | Dated workout snapshots. Preserve date keys, phase order, repeated movements, substitutions, timers and original numeric or slug ID types. |
| hamset1.history | Session and set stores. Keep done, total, sec, log order, weight precision and timed entries. Distinguish two sessions on one date. Never deduplicate by date. |
| hamset1.run | Restore queue, index, log, rest flag, elapsed time, pause state and deadline. Avoid double-counting elapsed time. |
| hamset-theme and IndexedDB hamset-clips | Keep theme and local imported clips intact. Do not clear the origin or reuse the clip database for migrations. |

## Cutover and rollback gates

- Pin the old build and keep its five shell assets together. Test on a separate origin with synthetic data. Production migration must run on the original origin.
- Validate a local backup. Stage new IndexedDB stores with stable generated IDs, mapping records and a migration marker in one transaction. Retry twice, compare values and counts, and inject quota and malformed-input failures. Leave legacy values untouched on failure.
- Before enabling writes, compare old and new results in read-only mode. Require parity for manual overrides, active sessions, aliases, RTL, offline reload and questionnaire exclusions. Test real iPhone and Android devices.
- Before cutover, switch back to the pinned shell if checks fail. After a new-format write, freeze writes and export new records first. Reconcile changes using a tested reverse converter or ship a forward fix. Never restore an older snapshot over newer workouts. Rehearse this recovery before rollout.
- Stop deployment for a lost set, ignored exclusion, cross-account read or unresumable active workout. Record the affected build and fixture case without collecting personal answers.
