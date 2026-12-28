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
