# HamSet | Phase 3 closeout and Phase 4 handoff

## Ownership and release boundary

Phase 3 development is closed at 7bc3baba5a7546c45d88710a672c139f40b38616, tagged v30-phase3. Both main and phase-3/programs-progress point there at handoff. Phase 4 development belongs on phase-4/advanced-smart-coach in [mosish/HamSet](https://github.com/mosish/HamSet). Do not merge into main, deploy, change site visibility or alter the [device test](https://hamset-device-test-9e003e9.shahii-mostafa.chatgpt.site/media/) without a new request. Version 30 remains the pre-launch baseline. The owner reported no public users. Protect existing personal profiles and workouts regardless.

Communicate in Persian. Use English documentation and commit messages. Preserve the Persian RTL and English LTR experiences, language toggle, date handling, dark theme and orange accents. Use only male exercise demonstrations. Do not commission paid media. The owner authorized use of the supplied exercise clips on their test address. Do not republish other sources by inference.

## Workspace and recovery

- In the HamSet desktop project, work inside **phase3-next**. Verify the remote branch, status and worktrees before edits. The project root is a separate legacy gallery repository. The older phase3 worktree has divergent local history. Do not reset, clean, rebase, delete or overwrite either checkout. The local phase-3 branch in that older tree is not the remote release marker.
- Read the repository AGENTS.md, docs/project-plan.en.md, docs/musclebooster-reference.md, apps/web/PHASE-3.md, PHASE-3-QA.md, ENGLISH.md, SYNC.md and RECOVERY.md under apps/web as relevant. Historical counts and links in earlier notes are snapshots.
- The original 353 files live in the sibling HamSet Exercises directory. Keep originals, media caches, user archives, local environment files and site checkouts outside commits. Do not run the old gallery conversion pipeline. Do not modify cloud data or credentials. No database migration is required for the initial Phase 4 work.
- If a regression appears, compare against git show v30-phase3:<path> and recover through a reviewed forward commit. The v30 site does not need redeployment. Never force push.

## Contracts inherited from Phase 3

The app uses React, TypeScript and Vite in apps/web. The offline worker, IndexedDB, backups, migrations, Supabase synchronization and conflict resolution must preserve stable IDs, old plans, in-progress sessions and logs. Keep manual plans, calendar moves, skips, restoration and duplicate prevention. Preserve the Persian monthly calendar, weekly goals, profile picture, editable BMI-based weight suggestion, reports and charts.

The four-week Foundation course retains its structure with at most four future actionable sessions. Recalculate recommendations using user equipment, profile, constraints, recovery, recent workload, reps, load, effort and partial completions. Estimates are neither medical clearance nor measured strength. Keep target selection, visual equipment editing, session durations 20/50/70/90 minutes, rest controls, optional warm-up and cooldown, treadmill in the editor, pencil entry, substitutions, guide video and offline day downloads. Avoid profile download controls and separate HD/extended filters.

## Evidence at the Phase 3 boundary

- 1,264 resolvable IDs, 200 active entries, 1,064 archived. Ten floor-lying entries were restricted to home recommendations. Two treadmill phases share a demonstration. 1,117 video paths were decoded and checked against their manifests. Sampled frames do not constitute independent coaching certification.
- 353 supplied filenames represent 338 different originals. Version 30 uses 125 of those sources, corresponding to 131 filenames including aliases. 89 are exact copies and 36 are web derivatives. Compare maleMedia.json, coaching.json and preview hashes before assuming missing files. Never unarchive an ID because its filename alone looks correct.
- Baseline QA passed 76 tests, 420 legacy plan fixtures, mobile emulation in Chromium and WebKit, an offline upgrade from v29, and release file checks. Real hardware, two separate live accounts and independent exercise review remain open acceptance work.
- In a cold-start audit of 13 single targets, three levels, five goals, four durations and two gym inventories, the 26-item preset exposed 77/91/94 candidates and full equipment 99/124/127. Only 36 and 39 distinct main movements respectively were selected across 780 sessions per inventory. This measures initial selection under fixed conditions, not total long-term program diversity.

## Priority order and first implementation

All eight tracks are started. None is signed off for release. Repeat each gate as additional exercises are reviewed.

1. **Library restoration.** The first batch reactivates Cable Rope Face Pull and Cable Step Up, reaching 202 active entries. Sampled video frames were checked. Leave 29041 archived because the dumbbell clip shows back support while the guide calls for chest support. Check 29078 against the exact chest-supported machine before activation. Prioritize useful variants from the 338 unique sources. An eventual 400–510 entries is a planning range, not a quota.
2. **Anatomy.** Face pulls map to shoulders and middle back with biceps assisting. Separate rear shoulder work from pressing. Next represent distinct shoulder heads, upper and mid chest, lats, scapular muscles and inner/outer thigh targeting. Preserve numeric activation indices and avoid conflating them with Studio target indices.
3. **Difficulty.** Add per-ID prescriptions for the machine rear fly, cable reverse fly, rope face pull and hanging knee raise. Preserve the existing misspelled stable ID planfit:haining-knee-raise. Continue reviewing prerequisites, returning profiles, opt-ins and accessibility instead of treating missing levels as beginner approval.
4. **Movement patterns.** Separate step-ups and hanging knee raises from generic lunges and trunk exercises. Pair dynamic trunk work with stabilization. Review angle, support, unilateral timing and grip. Check every new pattern in both languages.
5. **Variation.** Repeated accessories in two completed sessions within 14 days receive a small deterministic ranking reduction when a comparable option exists. Preserve preferences, edits and compound progression. Next measure repeated training histories, fatigue and progression as well as initial selection. Avoid random rotation to inflate counts.
6. **Substitutions.** Rear-shoulder swaps stay within the rear pattern. Continue checking joint action, muscle role, equipment intersection, skill, recovery and existing movements across Studio, manual editor, course and library suggestions. Explain unavailable alternatives.
7. **Location.** The reviewed high cable, rope, low cable, platform and pull-up equipment requirements apply to the new options. New gym-only choices are tested against home mode and exclusions. Extend coverage for no equipment, dumbbells, bands and gym profiles. Keep bench and machine exercises distinct from floor-lying movements.
8. **Acceptance.** Run tests/coverage.mjs for the same 1,560 cases. First Phase 4 results are 78/94/97 preset and 100/129/132 full. Cold-start distinct selections remain 36/39. Address that limitation while retaining overload and recovery controls. Compare upper, lower and mixed days with the supplied MuscleBooster workflow. Keep HamSet identity. Repeat offline, mobile, cloud and history QA before requesting release.

## Engineering entry points

From apps/web with the local dependencies and media restored, run node prepare.mjs with REQUIRE_HD=1, then node node_modules/typescript/bin/tsc --noEmit, node --experimental-strip-types --test tests/*.test.mjs and node --experimental-strip-types tests/coverage.mjs. The first batch passed 78 tests. tests/parity.mjs needs Playwright and a local browser and passed 420 legacy comparisons. A local Vite build is distinct from a site deployment. Use an isolated build for offline.mjs and tests/release.mjs. Recheck browser.cjs, language.cjs, studio.cjs, dashboard.cjs, sitecheck.cjs and upgrade.cjs with synthetic data. Do not use the hosted site for writes.

Edit src/review.json, src/coaching.json and prepare.mjs, never the generated catalog or rules. Follow data through compatibility.ts, profileStore.ts, planner.ts, foundation.ts, studio.ts, coach.ts, readiness.ts, extras.ts, activation.ts, Guide.tsx and SessionStudio.tsx. Keep UI strings in sync with en.json. Validate historical IDs, media availability, equipment dependencies and limb timing. See [ACSM guidance](https://acsm.org/resistance-training-guidelines-update-2026/) and the [exercise variation review](https://pubmed.ncbi.nlm.nih.gov/35438660/) for context. Product thresholds are engineering decisions.

Local Phase 4 build verification covered 648 joins, 1,117 streams and 246 offline assets. The hosted version 30 was not updated.

## Phase 4 progress · second review batch

- 4.1–4.3. Matched supplied SHA-256 values and sampled male demonstrations through lifting and lowering. Activated 29029 (standing close-grip EZ curl, level 0, gear 3), 29057 (hack machine calf raise, level 1, gear 34) and 29063 (side-supported single-arm raise, level 1, gear 0 and 7, per side). The hack machine now offers calf work without a separate calf machine. The EZ curl adds a home option. No advanced-only prerequisite was inferred. Both languages have setup, execution and return cues. The catalog retains 1,264 IDs, 205 active and 1,059 archived. Keep 29041, 29078 and 29084 archived pending support, machine and wrist-grip checks respectively.
- 4.4–4.7. Front, lateral, rear and Y raises have separate movement classifications without changing activation or Studio indices. Studio and library swaps preserve these distinctions. Studio reports an empty swap list in both languages. Tests cover equipment removal, venue, level, limb timing, anatomy and media identity.
- 4.8. With 1,560 cold starts, eligible counts were 79/96/99 preset and 101/132/135 full. Distinct selections rose from 36/39 to 37/40. Replaying each case with two synthetic completed sessions eight and ten days earlier (one logged set per movement) yielded 39/42 distinct selections. In each inventory 270 of 780 sessions introduced a different movement. This comparison includes all history effects and does not isolate rotation or measure active fatigue.
- Required-HD preparation, TypeScript, 81 tests, 420 legacy comparisons and an isolated Vite build passed. Local release checks verified 648 joins, 1,117 streams and 249 offline files. No deployment or cloud writes.
- Still open before sign-off: remaining muscle subdivisions, advanced prerequisites, broader manual and course swap checks, real-device and multi-account testing, upgrade testing and independent coaching review.
- Local browser emulation passed on Pixel 7 (Chrome) and iPhone 13 (WebKit 2336 with Playwright 1.62). Earlier mismatched WebKit runs did not complete.
