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

## Phase 4 progress · third review batch

### 4.1 · Media and coaching review

Checked the SHA-256 of seven original male demonstrations and their catalog streams. Decoded each full original and derivative, inspected all 1,250 original frames as contact sheets and enlarged representative start and end positions. The five derivatives had the original frame counts among the six restored movements. The cable hip clip uses the original file directly. This is an internal visual review, with independent coaching review still open.

| ID | Frames | Decision and equipment | Recommendation gate |
| --- | ---: | --- | --- |
| 29074 | 179 | Standing shrug with two kettlebells (1) | Beginner, home or gym |
| 29038 | 179 | Neutral grip squeeze press on a flat bench (0, 6) | Intermediate, gym |
| 29023 | 180 | Side crunch toward a high pulley (15) | Intermediate, gym, per side |
| 29024 | 180 | Overhead triceps extension. Corrected the pulley from high to low (16) | Intermediate, gym, per side |
| planfit:cable-hip-abduction | 179 | Low pulley with cuff on the far ankle (16, 72) | Intermediate, gym, per side |
| 29010 | 179 | Kneeling barbell rollout with matched round plates and collars (5, 75) | Advanced Studio opt-in, prior mastery advised, at least 120 s rest, recovery checks |
| 29073 | 174 | Archived. Both elbows move. The guide describes a unilateral row braced on the front thigh. The far hand and load are obscured. | No recommendation |

The catalog retains all 1,264 IDs, 211 active and 1,053 archived. Of the 338 supplied originals, 136 are represented (143 filenames including aliases, 91 exact copies and 45 derivatives). No media files were changed. Previously flagged 29041, 29078 and 29084 remain archived.

### 4.2–4.7 · Behavior

- Anatomy filters use primary labels for adductors, abductors, lats, mid back and traps. Explicit movement emphasis distinguishes anterior, lateral and posterior deltoid work and upper versus mid chest. These details appear in both guide languages without renumbering the body map, Studio or recovery data. Bench angles were sampled on existing clips. Emphasis is a coaching label, not an individual activation measurement.
- Reviewed both hip machines, two side bends and the ab wheel. Added bilateral guide corrections and per-side timing where appropriate. The machine adductor remains available in the library without being assigned to the lower-back Studio index. The ab wheel is advanced. The barbell rollout stays outside automatic Foundation plans.
- Dynamic trunk movements share a pairing constraint. Side bends and hip abductions join repeated-accessory rotation. An intervening incomplete session interrupts the two-completion trigger. Repetition sets with zero elapsed timer remain valid.
- Reviewed movement directions constrain suggestions in Studio, Foundation, the manual editor and the library. Manual suggestions also check the home setting of the session. Equipment exclusions, prescribed level, returning status, saved sessions and opt-in checks have regression coverage. Library browsing alone does not apply a personal profile.
- Compared the [reference flow](musclebooster-reference.md) with target selection, equipment narrowing, preview, swaps and save/start in Studio. Tested 144 upper, lower and mixed combinations across six inventories, two venues and four durations. No reference artwork was used.

### 4.8 · Verification

| Inventory | Eligible by level | Distinct cold | Distinct after two repeats | Cases introducing another movement |
| --- | --- | ---: | ---: | ---: |
| Preset | 79 / 101 / 104 | 37 | 39 | 302 / 780 |
| Full | 103 / 140 / 144 | 41 | 44 | 302 / 780 |

The same 1,560 settings ran three times (4,680 generated sessions). The third history added one unfinished set from the previous day at zero reps in reserve. All 1,560 cases had fewer total sets than at cold start. This simulation does not establish real-world recovery. Preset cold diversity stayed flat. Full inventory cold diversity increased by one.

Required-HD preparation, TypeScript, 89 tests, 420 legacy comparisons, isolated Vite build and release checks passed (648 joins, 1,117 streams, 254 offline files). Chrome Pixel 7 and WebKit iPhone 13 emulation covered browser playback, target filters, both languages, Studio, dashboard and the local site wrapper. The Chrome persistent-profile upgrade test passed from a local v30 copy through restart offline at set four. Simulated sync, account switching and fresh-device restore passed. Physical devices, live account testing, independent review and broader catalog coverage remain open. No deployment, migration or live account writes.

Reference checks included [ACE standing hip abduction](https://www.acefitness.org/resources/everyone/exercise-library/155/standing-hip-abduction/), [ACE barbell rollout](https://www.acefitness.org/resources/everyone/blog/5366/9-exercises-you-didn-t-know-you-could-do-with-a-barbell/) and [bench angle research](https://pubmed.ncbi.nlm.nih.gov/34644424/). Difficulty and rotation thresholds are product decisions.

## Phase 4 progress · fourth review batch

- 4.1. Verified source and stream hashes, decoded the four male originals and derivatives, inspected all 733 original frames in contact sheets and enlarged key positions. Restored 29047 (standing dumbbell wrist curl behind the thighs), 29067 (standing double kettlebell curl) and 29069 (alternating forward lunge with two kettlebells hanging at the sides). Keep 29089 archived. The seated raise shows upright back support, whereas gear 6 only specifies a flat bench.
- 4.2–4.4. Revised both guide languages, including the shoulder rack for the existing reverse lunge 29072. Count forward lunges per leg. Separate wrist flexion and extension from elbow curls and remove the biceps assistant label on isolated wrist work. All three additions use the existing intermediate gate and require dumbbells or kettlebells. No IDs or body-map indices changed.
- 4.5–4.7. Rotate repeated wrist flexion only with matching options. Preserve forward versus reverse lunges and distinguish standard curls from hammer variants during reviewed swaps. Checked home equipment, exclusions, missing kit and returning profiles.
- 4.8. 214 active, 1,050 archived. Active clips represent 139 supplied originals and 146 filenames. Eligible counts were 79/102/105 preset and 103/143/147 full. Distinct cold selections rose from 37/41 to 39/43. After repeats they reached 40/45, with a new movement in 342 of 780 sessions per inventory. All 1,560 partial histories reduced total sets.
- Required-HD preparation, TypeScript, 92 tests, 420 legacy comparisons, 4,680 simulated sessions and isolated release checks passed (648 joins, 1,117 streams, 257 offline files). Local Chrome and WebKit language and Studio checks passed, as did the synthetic v30 offline upgrade through restart at set four. No deployment or live account changes.

## Phase 4 progress · fifth review batch

- 4.1. Verified original and derivative hashes and decoded all five clips (896 original frames). Reviewed complete contact sheets and enlarged positions. Restored 29036 (front foot elevated, dumbbells and step, intermediate), 29061 (wide elbows, chest supported on incline bench, intermediate) and 29095 (Smith hip hinge, advanced opt-in). Hold 29082 because the grip and support are unclear. Hold 29077 because the lever machine differs from the angled sled shown for kit 32.
- 4.2–4.4. Rewrote both guide languages. The wide row emphasizes mid back and posterior shoulder with lats and biceps assisting. The stationary split squat counts each leg separately. Smith good mornings require advanced experience, a saved preference, 120 seconds of rest or more and adequate recovery for automatic Studio selection.
- 4.5–4.7. Generation and creator swaps now share overlap checks for dynamic trunk work and unilateral knee-dominant movements. Supported rows stay with supported options. The step variant requires both items at home or in the gym. Archived 4090 and 4098 (bodyweight split squat and standing hip abduction) after identifying female demonstrations. Historical IDs and muscle metadata remain resolvable. The UI suppresses those videos, posters and day downloads. The source files remain intact. Walking and step-back warm-ups replace references to the archived movement. The limited-kit leg fixture now runs 51 minutes instead of 58.
- 4.8. 215 active, 1,049 archived. 142 original sources represent 149 filenames. Eligible counts are 78/102/105 preset and 102/144/148 full. Cold diversity dropped by one in each inventory to 38/42. After two repeats it reached 39/44, with 342/350 changed sessions respectively. All 1,560 partial histories reduced total sets. A verified male equipment-free hip abduction remains a gap.
- Required-HD preparation, TypeScript, 94 tests, 4,680 simulated sessions, 420 legacy comparisons and local release checks passed (648 joins, 1,117 streams, 258 offline files). Chrome and WebKit Studio and language checks passed, along with the synthetic offline v30 upgrade. No deployment or live data changes.

## Phase 4 progress · sixth review batch

- 4.1–4.2. Verified source and catalog hashes for five male demonstrations, decoded all 892 frames, inspected the full sequences in contact sheets and reviewed enlarged positions. Restored four bilingual guides. Bodyweight glute bridges and bicycle crunches are home-only. The single-arm kettlebell row uses the opposite thigh as support. Its original is distinct from archived 29073. Keep assisted pull-ups archived until assistance can be logged separately from resistance.
- 4.3–4.4. The two-leg bridge is beginner eligible. New profiles need intermediate experience for single-leg bridge 702, bicycle crunches and the kettlebell row. Phase 0 fixtures retain their historical bridge selection. Pike push-ups are advanced, manually selected with coaching supervision. Alternating crunches and unilateral rows count per side.
- 4.5–4.7. Match floor bridges, cycling patterns and unilateral rows separately. After two completed floor crunch sessions within 14 days, eligible home sessions of at least 50 minutes may favor a bicycle variation. Respect recovery, logged failure, preferred crunches and saved plans. The equipment policy deduplicates native prescriptions and checks returning profiles.
- 4.8. 219 active and 1,045 archived IDs. 146 supplied sources represent 153 filenames. Gym eligibility reached 78/102/105 preset and 102/145/149 full. Cold diversity stayed at 38/42 and repeated diversity at 39/44. Across 540 home cases, two-leg bridges appeared 60 times and kettlebell rows 40 times. Bicycle crunches appeared zero times cold and 90 times after two repeats. These are simulations.
- Required-HD preparation, TypeScript, 98 tests, 420 historical comparisons and 5,760 simulated sessions passed. Local release checks covered 648 joins, 1,117 streams and 262 offline files. Mobile browser and language emulation passed before the final rotation adjustment. Studio passed again on both engines afterwards, as did the local v30 offline upgrade. No live data changes or deployment.

## Phase 4 progress · seventh review batch

- 4.1–4.2. Matched five male clips to source hashes, decoded all 890 frames and reviewed sequences and enlarged details. Restored bilingual guides for the knee-pad machine pull-up, overhand pull-up with a band under the foot and underhand chin-up with a band under the knee. All target the lats with middle back and elbow flexor involvement. The chin-up also emphasizes biceps. Keep assisted-chin-up archived because the clip shows bench support. Keep assisted-dips archived until equipment profiles distinguish dip-capable stations.
- 4.3–4.4. Machine pull-ups are beginner eligible with station 42. Band variants require intermediate experience, a bar and a band (13 and 54). All three currently require gym access. Swaps preserve assisted technique, grip and equipment availability. Suppress automatic load and rep increases because assistance varies.
- 4.5–4.7. Machine sets store optional assistKg separately with kg zero. Band sets use reps and optional RIR. Preserve assistance through session transitions, history, backups and a separate CSV column. Count completed sets for recovery and exclude assistance from volume, load records and progression. No historical rewrite.
- 4.8. 222 active and 1,042 archived IDs. 149 supplied sources represent 156 filenames. Gym eligibility reached 78/102/105 preset and 103/148/152 full. Cold diversity remained 38/42 and repeated diversity 39/44. History changed 342/350 sessions and partial completion reduced all 1,560 follow-ups. Home bicycle crunches still appeared only after repeats in the simulation.
- Required-HD preparation, TypeScript, 102 tests, 420 historical comparisons and 5,760 simulated sessions passed. Local build and release checks covered 648 joins, 1,117 streams and 265 offline files. Tested assistance entry in Chromium, mobile layouts and language switching in browser emulation, and offline upgrade from a local v30 fixture. No physical devices, live accounts or deployment.

## Phase 4 progress · eighth review batch

- 4.1. Verified source and stream hashes and decoded five male originals (894 frames) and both distinct derivatives. Reviewed full contact sheets and enlarged grip and support positions. The overhand grip and back-of-hand lift resolve the prior hold on 29084. The seated cable curl uses the opposite grip. Restored those two, standing behind-the-back cable wrist curl 29025 and the dumbbell and straight-bar wrist extensions. All five have three-step Persian and English guides. Leave 29041 and 29078 archived.
- 4.2–4.4. Separate flexor and extensor filters share forearm region 10. Removed erroneous biceps assistance on both numeric clips. Bilateral gym work only. Beginner options use dumbbells and a flat bench (0,6) or a low cable and bench (16,6). The bench-supported straight bar (5,6) and standing cable behind the thighs (16) require intermediate experience.
- 4.5–4.7. Rotate repeated wrist extensions only with an eligible alternative. Tests cover saved selections, missing equipment, both movement directions, grip cues, levels and swaps. No identity, storage or media changes.
- 4.8. 227 active and 1,037 archived IDs. 154 distinct supplied sources represent 161 filenames. Gym eligibility by level reached 81/107/110 preset and 106/153/157 full. Cold diversity was 38/41 (previously 38/42), repeated diversity 41/45 (previously 39/44). History changed 362/370 sessions. Partial work reduced sets in all 1,560 follow-ups. No forced diversity adjustment.
- Required-HD preparation, TypeScript, 105 tests, 420 historical comparisons and 5,760 simulated sessions passed. Isolated release checks covered 648 joins, 1,117 streams and 270 offline files. Mobile browser, language and Studio emulation passed. The sandbox stalled service worker installation. A fresh local Chrome profile outside the sandbox passed the v30 offline upgrade and resumed set four. No physical device, live account or deployment.

## Phase 4 progress · ninth review batch

- 4.1. Verified original and stream hashes and decoded all 955 frames across five male demonstrations. Reviewed full contact sheets and enlarged positions. Restored four bilingual guides. Keep the freestanding handstand push-up archived because current profiles do not establish independent inversion and balance skills.
- 4.2–4.4. Hands elevated on a step (63) are beginner eligible. Feet elevated on a flat bench (6, gym only), wide floor and diamond push-ups require intermediate experience. Chest is primary for the first three. Diamond emphasizes triceps alongside chest, shoulders and trunk stabilization. All four are bilateral bodyweight presses. Supports do not justify load increases.
- 4.5–4.7. Preserve grip and support during swaps. Diamond can swap with 29030. At home, consider wide push-ups after two completed unweighted floor push-up sessions within 14 days at the rep ceiling with at least two reps in reserve on every set. Respect fatigue, preferences and existing plans. Wide appeared in 0 cold and 128 repeated home simulations, step in 48 and diamond in 160 each.
- 4.8. 231 active and 1,033 archived IDs. 158 of 338 unique supplied sources represent 165 filenames. Of 180 inactive sources, six known holds are 29041, 29078, 29089, assisted-chin-up, assisted-dips and handstand-push-up. At five per batch, the other 174 represent up to 35 review batches, not an activation target. Gym eligibility reached 81/110/113 preset and 107/157/161 full. Cold diversity remained 38/41 and repeated diversity 41/45.
- Required-HD preparation, TypeScript, 109 tests, 420 historical comparisons and 7,080 simulations passed. Isolated release checks covered 648 joins, 1,117 streams and 274 offline files. Mobile and language emulation passed before the final ranking adjustment. Studio passed again on both engines afterwards. The local v30 upgrade resumed offline at set four. No physical device, live account, original media changes or deployment.

## Phase 4 progress · review batches 10–20

### 4.1 · Source review

Verified SHA-256 hashes for 55 distinct male originals and their catalog streams. Decoded 10,355 original frames plus 4,822 frames from 26 distinct derivatives. Inspected sequential contact sheets, sampled larger positions and checked close-ups for grip and support. The other 29 streams matched the originals byte for byte. No video was edited. Each row represents five reviewed sources. Numeric IDs are stable, and slugs below omit the planfit prefix.

| Batch | Restored | Still archived and why |
| --- | --- | --- |
| 10 | 29011, 29094, dumbbell-split-squat, smith-machine-split-squat, smith-machine-bulgarian-split-squat | None |
| 11 | dumbbell-walking-lunge, smith-machine-lunge | dumbbell-step-up uses a tall bench rather than the catalog step. Defer barbell-walking-lunge pending a clear walking path and rack setup, and pistol-squat pending a single-leg balance prerequisite. |
| 12 | dumbbell-hip-thrust, smith-machine-hip-thrust | 29006 uses box support. one-leg-hip-thrust and hip-thrust show floor bridges already covered by active entries. |
| 13 | kettlebell-deadlift, cable-romanian-deadlift, good-morning | trap-bar-deadlift requires a hex bar. nordic-curl uses a fixed wall ladder. Neither setup has an exact profile item. |
| 14 | standing-leg-curl, one-leg-extension, one-leg-press-4195 | 29077 shows a lever press rather than the specified sled. single-leg-seated-leg-curl shows a kneeling chair-supported curl. |
| 15 | 29046, 29004, 29100 | 29043 uses a rack rail as a hand support. 29082 needs grip verification on the horizontal handles. |
| 16 | wide-grip-pull-up, close-grip-chin-up | 29080 shows spaced independent cables, not a close pulldown. Keep 29106 and close-grip-pull-up pending unambiguous palm orientation. |
| 17 | 29048, 29079, 29081, 29060, plate-front-raise | None |
| 18 | 29049, 29090, 29085, 29088 | 29086 needs confirmation of the opposite hand support and cable attachment. |
| 19 | 29012, 29053, 29054, barbell-reverse-curl, ez-bar-reverse-curl | None |
| 20 | 29098, russian-twist, reverse-plank | 29056 uses a deep GHD sit-up without a readiness check. 29104 anchors the feet under bench rollers absent from the plate-only setup. |

### 4.2–4.7 · Coaching

- Added three-step Persian and English guides. Preserve the exact catalog muscles separately from the shared back region on the body map. Mark incline front raises as anterior shoulder work. Distinguish forearm flexion from elbow flexion and forearm rotation.
- Beginner options include the wall-supported leg curl, one-kettlebell deadlift and single-leg knee extension. Returning profiles use beginner eligibility. The barbell good morning and standing wheel rollout are manual only, with coaching supervision. The reverse plank uses a 20-second hold. Count seated rotations and unilateral leg and rowing work per side.
- Separate fixed, elevated, walking and reverse stances. Preserve grip and support in swaps. Use a wall for standing curls, an incline bench for 29046, no bench for standing Zottman curls and a preacher pad for 29090. Consider comparable front raises and reverse curls after two completed sessions while honoring saved selections and preferences.
- 268 active and 996 archived IDs. 195 of 338 unique supplied sources represent 205 of 353 filenames. Of the 143 inactive sources, 18 here and six earlier holds leave at most 119 other candidates, about 24 five-source reviews. This is a review estimate, not an activation goal.

### 4.8 · Verification

Required-HD preparation, TypeScript, 114 tests, 420 legacy comparisons and 7,440 simulated sessions passed. Gym eligibility by level reached 85/137/145 preset and 113/187/196 full. Cold diversity reached 39/42 and repeated diversity 42/46. History changed 362/370 sessions. Partial completion reduced sets in all 1,560 follow-ups. In 360 additional home sessions, standing curls and kettlebell deadlifts each appeared nine times per pass, plate raises six. Dumbbell split squats, walking lunges, seated rotations and reverse planks had zero selections in that sample. Eligibility does not guarantee selection.

The isolated build verified 648 joins, 1,117 streams and 311 offline files. Studio now checks that removing the flat bench excludes both barbell and dumbbell hip thrusts. The local Chrome upgrade from v30 resumed offline at set four. Pixel 7 and iPhone 13 Studio and browser emulation passed with synthetic profiles, as did Chrome and WebKit language round trips. No physical devices, live accounts or deployment.

## Phase 4 progress · review batches 21–34

### 4.1 · Source review

Verified the original and stream hashes for 70 distinct male demonstrations. Decoded 12,553 original frames plus 1,615 frames from nine distinct derivatives. Inspected full sequences in contact sheets, enlarged key positions and checked grip, support and pulley details. The remaining 61 streams matched the original bytes. Each row covers five sources. Slugs omit the planfit prefix.

| Batch | Restored | Withheld | Review note |
| --- | --- | --- | --- |
| 21 | decline-bench-press, decline-smith-machine-bench-press, incline-cable-bench-press, decline-dumbbell-fly | 29087 | 29087 uses an upright backrest rather than a flat bench. |
| 22 | hammer-decline-chest-press, 29007, 29042 | hammer-strength-plate-loaded-iso-lateral-bench-press, hammer-strength-plate-loaded-iso-lateral-incline-press | The two iso-lateral press labels do not establish that the depicted machines are independent plate-loaded models. |
| 23 | 719, close-grip-incline-bench-press, 29059 | 29105, 29107 | 29105 and 29107 use extreme grip widths without a matching shoulder-range prerequisite. |
| 24 | barbell-tricep-extension, one-arm-dumbbell-kickback, one-arm-cable-kickback, lying-barbell-tricep-extension | 29066 | 29066 needs clearer attachment and crossover routing. |
| 25 | overhead-cable-tricep-extension-i, overhead-cable-tricep-extension-ii, overhead-tricep-extension-machine, 29027 | v-bar-cable-pushdown | The profile does not specify a V attachment. |
| 26 | concentration-curl, cable-hammer-curl, ezbar-preacher-curl, incline-dumbbell-curl | incline-dumbbell-hammer-curl | The incline hammer curl duplicates the setup of 29062. |
| 27 | cable-reverse-curl, barbell-drag-curl, one-arm-dumbbell-preacher-curl, spider-dumbbell-curl, bayesian-curl | — | None. |
| 28 | t-bar-row, pendlay-row, rack-pull, smith-machine-bent-over-row | underhand-barbell-row | The underhand grip remains obscured. |
| 29 | one-arm-cable-lat-pulldown, neutral-grip-seated-cable-row, close-grip-cable-lat-pulldown | low-row-machine, one-arm-seated-cable-row | The low-row machine shows a high lever path. The seated one-arm row starts at a high pulley with angled bench support. |
| 30 | neutral-grip-lat-pulldown, rope-arm-pulldown, hammer-strength-plate-loaded-iso-lateral-wide-pulldown | hammer-strength-plate-loaded-iso-front-lat-pulldown, hammer-strength-plate-loaded-iso-high-row | The front pulldown shows a weight stack. The high row needs confirmation of its independent lever setup. |
| 31 | seated-overhead-press, barbell-front-raise, cable-front-raise | arnold-press, smith-machine-overhead-press | Arnold and Smith presses need confirmation of the upright backrest and corresponding equipment. |
| 32 | cable-shoulder-press, smith-machine-shrug, landmine-press, one-arm-landmine-press, cable-external-rotation | — | None. |
| 33 | barbell-calf-raise | 29050, pendulum-squat, sissy-squat, calf-raise-on-seated-leg-press-machine | 29050 overlaps 718. Pendulum hardware and sissy squat readiness are unspecified. The seated press shows knee travel without a clear isolated calf repetition. |
| 34 | barbell-stiff-leg-deadlift, glute-ham-raise, zercher-squat | box-barbell-squat, rear-kick-machine | The box and rear-kick machine are absent from profile equipment. |

### 4.2–4.7 · Coaching

- Added three-step Persian and English instructions to 49 movements. Decline work has a distinct lower-chest filter. Close-grip presses target triceps. The Smith bent-over row targets the back. The rack pull uses Studio target 12 and back recovery group 4.
- Keep the glute-ham raise and Zercher squat manual only with coaching supervision. Preserve per-side timing for alternating curls, unilateral kickbacks, supported pulls, external rotation and single-arm landmine presses. Require a low pulley for 29027, a preacher pad for preacher curls and a supported incline bench for the single-arm pulldown.
- Preserve angle, grip and support in replacements. Distinguish the low and high rope extensions. Treat straight-arm pulldowns as an accessory distinct from bent-elbow vertical pulling. Allow rotation between bar and rope after repeated sessions when both setups are available.
- 317 active and 947 archived IDs. 244 unique supplied sources represent 258 of 353 filenames. A source-level regression test now accounts for shared footage. Two archived hip-thrust IDs reuse active bridge sources, and 29073 is an earlier hold. Of 338 originals, 44 inactive sources are on hold and 50 remain outside the active and held sets. This supersedes the earlier ID-based backlog estimate.

### 4.8 · Verification

Required-HD preparation, TypeScript, 117 tests, 420 historical comparisons and 7,440 simulated sessions passed. Gym eligibility reached 93/165/182 preset and 123/225/244 full. Cold diversity reached 41/45 and repeated diversity 44/47. History changed 362/340 sessions, with fewer changes in the full gym than the previous 370. All 1,560 partial-work follow-ups reduced sets. Counts describe simulations, not individual outcomes.

The isolated build verified 648 joins, 1,117 streams and 360 offline files. Pixel 7 and iPhone 13 browser and Studio emulation, Chrome and WebKit language switching and the local v30 offline resume at set four passed. No physical device or live account testing. Original media and release branches remain unchanged. No deployment.

## Phase 4 progress · review batches 35–44

### 4.1 · Source review

Checked the final 50 unclassified male originals by digest. Decoded 8,612 original frames and 2,850 frames from 16 distinct previews. The other 34 streams matched their originals. Reviewed sequential frame sheets and enlarged key positions against names, equipment, muscle targets and both guides. Slugs below omit the planfit prefix.

| Batch | Activated | Held | Review notes |
| --- | --- | --- | --- |
| 35 | 227, 646, dumbbell-seated-hammer-curl | 29016, barbell-wrist-curl | 29016 shows two arms instead of one and overlaps 29088. Wrist curl duplicates 29108. |
| 36 | barbell-pullover, 29051, pullover-machine-back-target, 29014 | 29101 | Chest support and grip remain uncertain on 29101. |
| 37 | dips | archer-pull-up, muscle-up, weighted-pull-up, weighted-dips | Archer shift incomplete. Rings and loading belts are not modeled. |
| 38 | jm-press, 29096, bench-dips | 29103, reverse-grip-bench-press | Two benches differ from the listed step. Reverse grip is unclear. |
| 39 | cabel-y-raise, 29031, 29035, 29040 | 29034 | Standing rotation conflicts with the lying guide and load direction. |
| 40 | barbell-upright-row, cable-upright-row, dumbbell-upright-row, 29075, 29102 | — | All five have distinct equipment. |
| 41 | 29001, 29093 | hammer-strength-plate-loaded-iso-lateral-shoulder-press, shoulder-press-machine, reverse-pec-deck-fly-back-target | Stack differs from plate-loaded label. Press and rear fly overlap existing clips. |
| 42 | belt-squat, leg-raise, 704 | 29003, behind-neck-press | Guillotine and behind-neck presses lack suitable screening. |
| 43 | barbell-clean-and-press, 29097, ski-erg, assault-bike | squat-clean | Shallow catch does not demonstrate a squat clean. |
| 44 | elliptical-machine, stationary-bike, rowing-machine, step-machine | assault-run | Conventional treadmill walking does not match the runner label. |

The library now has 350 active and 914 archived IDs. Of 338 unique originals behind 353 filenames, 277 are active (292 filenames) and 61 remain on hold. No source remains unclassified. A hold may represent duplicate footage, an equipment gap or an unresolved demonstration. Preserve all originals and historical IDs.

### 4.2–4.7 · Coaching

- Added 33 three-step guides in both languages. Separate supported curls, behind-the-back shrugs, grip, pullovers and upright rows in substitutions. Require a cuff and incline bench for 29031 and a Smith machine for 29102.
- Appended equipment indices 77–85 with posters. Existing profiles keep their selections. Backups validate exclusions against the current equipment list.
- Keep both JM presses and the clean and press manual with supervision. Require explicit preference, advanced experience, appropriate gear and at least 120 seconds of rest for the power snatch in Studio. Six cardio machines use manual 30-second intervals. Floor leg raises and sit-ups stay home-only. Preserve the old sit-up level for Phase 0 drafts only.

### 4.8 · Verification

Required-HD preparation, TypeScript, 119 tests, 420 legacy comparisons and 7,440 simulated sessions passed. Gym eligibility by level reached 94/179/196 with preset equipment and 127/246/265 with all gear. The isolated build verified 648 joins, 1,117 HD streams and 391 offline files. Local upgrade from v30 restored set four offline after a browser restart. Pixel 7 and iPhone 13 browser and Studio emulation passed, as did the Chrome and WebKit language round trips. No physical device or live account testing. No deployment or changes to the original media.

## Phase 4 progress · owner decisions on 61 reviewed sources

### 4.1 · Library and source identity

The numbers below refer to the alphabetical list of held source files reviewed by the owner. Activated 51 exercises and changed the display video on five existing IDs. Retired five exercises from selection and playback while preserving backups, log keys and original media. The library now has 401 active and 863 archived records. Of 338 unique supplied sources, 329 are displayed (344 filenames). Five are retired and four are superseded. The fifth replacement supersedes a legacy clip outside the supplied set. No unclassified sources remain.

The original source joins remain verifiable through originalHd. The displayed stream, poster and download hash follow the owner's selection. In particular, 41 replaces the active reverse pec deck. Existing releases are unchanged.

| No. | Reviewed source ID | Decision or new title | Required gear indices |
| --- | --- | --- | --- |
| 1 | planfit:archer-pull-up | Archer Pull-Up | 13 |
| 2 | planfit:arnold-press | Seated Arnold Press | 0 77 |
| 3 | planfit:assisted-chin-up | Bench-Assisted Chin-Up | 13 6 |
| 4 | planfit:assisted-dips | Machine-Assisted Dip | 94 |
| 5 | planfit:box-barbell-squat | Barbell Box Squat | 5 10 86 |
| 6 | 29003 | Barbell Guillotine Press | 5 6 10 |
| 7 | 29006 | Barbell Kas Glute Bridge on Box | 5 86 |
| 8 | planfit:barbell-walking-lunge | Single-Step Forward Barbell Lunge | 5 10 |
| 9 | planfit:barbell-wrist-curl | Display on 29108 | — |
| 10 | planfit:behind-neck-press | Standing Behind-the-Neck Press | 5 10 |
| 11 | planfit:pistol-squat | Retired | — |
| 12 | 29016 | Seated Two-Hand Cable Concentration Curl | 16 6 |
| 13 | planfit:v-bar-cable-pushdown | V-Bar Pushdown | 15 87 |
| 14 | planfit:squat-clean | Barbell Power Clean | 5 75 76 |
| 15 | planfit:close-grip-pull-up | Close-Grip Overhand Pull-Up | 13 |
| 16 | 29034 | Standing Dumbbell External Rotation | 0 |
| 17 | planfit:incline-dumbbell-hammer-curl | Display on 29062 | — |
| 18 | 29041 | Back-Supported Incline Dumbbell Shrug | 0 7 |
| 19 | 29043 | Supported One-Arm Dumbbell Row | 0 |
| 20 | planfit:dumbbell-step-up | Dumbbell Step-Up | 0 63 |
| 21 | 29050 | Display on 718 | — |
| 22 | 29056 | GHD Sit-Up | 68 |
| 23 | planfit:handstand-push-up | Freestanding Handstand Push-Up | Bodyweight |
| 24 | planfit:hammer-strength-plate-loaded-iso-lateral-bench-press | Independent-Arm Chest Press | 98 |
| 25 | planfit:hammer-strength-plate-loaded-iso-high-row | Independent High Row | 70 |
| 26 | planfit:hammer-strength-plate-loaded-iso-lateral-incline-press | Independent Incline Chest Press | 99 |
| 27 | planfit:low-row-machine | High-Lever Machine Row | 70 |
| 28 | planfit:hammer-strength-plate-loaded-iso-front-lat-pulldown | Dual-Handle Front Pulldown | 100 |
| 29 | planfit:hammer-strength-plate-loaded-iso-lateral-shoulder-press | Dual-Handle Shoulder Press | 101 |
| 30 | 29066 | Crossed Cable Katana Extension | 14 |
| 31 | 29073 | Bent-Over Kettlebell Row | 1 |
| 32 | planfit:calf-raise-on-seated-leg-press-machine | Seated Horizontal Leg Press | 38 |
| 33 | 29077 | Pivoting Lever Leg Press | 93 |
| 34 | planfit:rear-kick-machine | Machine Glute Kickback | 88 |
| 35 | 29078 | Chest-Supported Machine Kelso Shrug | 89 |
| 36 | planfit:muscle-up | Retired | — |
| 37 | 29080 | Dual-Cable Neutral Pulldown | 100 |
| 38 | 29082 | Seated Horizontal-Handle Machine Row | 46 |
| 39 | planfit:nordic-curl | Retired | — |
| 40 | planfit:pendulum-squat | Pendulum Squat | 90 |
| 41 | planfit:reverse-pec-deck-fly-back-target | Display on planfit:pec-deck-rear-delt | — |
| 42 | planfit:reverse-grip-bench-press | Reverse-Grip Bench Press | 5 6 10 |
| 43 | planfit:underhand-barbell-row | Underhand Barbell Row | 5 |
| 44 | 29086 | Supported Single-Arm Reverse Cable Curl | 16 |
| 45 | 29087 | Upright Seated Cable Chest Press | 14 77 |
| 46 | 29089 | Upright Seated Dumbbell Front Raise | 0 77 |
| 47 | planfit:single-leg-seated-leg-curl | Retired | — |
| 48 | planfit:shoulder-press-machine | Display on 29079 | — |
| 49 | planfit:one-arm-seated-cable-row | Incline-Braced Single-Arm High Cable Row | 15 7 |
| 50 | planfit:sissy-squat | Retired | — |
| 51 | planfit:smith-machine-overhead-press | Upright Seated Smith Press | 17 77 |
| 52 | planfit:trap-bar-deadlift | Trap Bar Deadlift | 91 |
| 53 | planfit:assault-run | Motorized Treadmill Walk | 65 |
| 54 | 29101 | Chest-Supported Underhand T-Bar Row | 97 |
| 55 | 29103 | Weighted Two-Bench Dip | 95 2 |
| 56 | planfit:weighted-dips | Weighted Belt Dip | 12 92 2 |
| 57 | planfit:weighted-pull-up | Weighted Belt Pull-Up | 13 92 2 |
| 58 | 29104 | Anchored Plate Russian Twist | 2 96 |
| 59 | 29105 | Wide-Grip Barbell Bench Press | 5 6 10 |
| 60 | 29106 | Wide-Grip Chin-Up | 13 |
| 61 | 29107 | Wide-Grip Smith Bench Press | 17 6 |

### 4.2–4.7 · Guides, equipment and readiness

- Wrote three-step guides in both languages. Use the demonstrated movement for search and instruction while retaining old lookup keys. Examples include the single-step lunge (8), bilateral curl (12), power clean (14), standing rotation (16), back-supported shrug (18), seated horizontal press (32) and motorized treadmill walk (53).
- Item 33 has a pivoting lever and an arcing footplate. Require equipment 93 separately from sled 32. Items 45, 46 and 51 use upright backrest 77. Keep Smith 17 and step 63. Append 16 items at indices 86–101, including the box, V-bar, belt, trap bar and dedicated machines. Log machine assistance on 4 separately from resistance.
- Added optional initial questions for pain-free shoulder range, coach checks for the guillotine and behind-the-neck lifts, unsupported inversion and GHD trunk control. Older records without the questions remain readable with no affirmative answers inferred. These answers are self-reported, not clinical assessments.
- Items 6, 10, 22, 23, 59 and 61 are supervised manual choices for advanced profiles only. Require their specific answers and block reported restrictions, a training hold and starting or returning status. Nonempty pain, injury, restriction and mobility notes conservatively block these movements. Existing plans are checked at start.
- For 10, include arm circles, shoulder rotation and elbow circles before the main work. Reuse scheduled warm-ups. Skipping or ending a required interval early omits the press from the current queue only. Preserve the stored template.

### 4.8 · Verification

Required-HD preparation, TypeScript, 123 tests, 420 legacy comparisons and 7,440 simulated sessions passed. Eligible movements by level reached 96/190/210 with the gym preset and 136/282/306 with all equipment. The isolated build checked 648 joins, 1,116 referenced HD streams and 441 offline files. Local v30 upgrade and offline restart at set four passed. Pixel 7 and iPhone 13 browser and Studio emulation passed, as did language switching in Chrome and WebKit. No physical-device or live-account checks. No deployment.

## Phase 4 · Coach integration and local acceptance after the owner review

### 4.1 · Library baseline

The 353 filenames map to 338 distinct sources. The previous owner review closed the source backlog with 51 activations, five display redirects and five retirements. Keep 401 active exercises and 863 archived entries addressable under the 1,264 existing IDs. No source file, account, release tag or schema changed in this pass.

### 4.2 · Anatomy

The scapular retraction filter distinguishes the supported shrug variants from ordinary shrugs and presses. High-to-low and low-to-high cable flies use the lower and upper chest filters respectively. Keep primary-muscle filters for lats, middle back, traps and inner/outer thigh. Body-map indices 10–13 are forearms, neck, adductors and abductors. Studio targets 10–12 remain forearms, traps and lower back. No ID or atlas renumbering.

### 4.3 · Difficulty

All 401 entries have explicit levels (166 beginner, 189 intermediate, 46 advanced). Of these, 250 have prescriptions and 151 have reviewed legacy levels. Unknown eligibility fails closed in automatic selection. Retain Phase 0 draft compatibility, beginner-only returning suggestions, supervised manual checks and opt-in requirements. Level is a product classification, not medical clearance. The guide shows the level even for legacy entries.

### 4.4 · Patterns and time

Treat captain's chair work as a supported knee raise and band walks as hip abduction. Distinguish timed support from dynamic trunk work. Prefer complementary stabilization when adding a second core movement. A side plank uses one home-only 30-second interval split evenly across sides. The dumbbell farmer carry uses 20 seconds. Manual, Studio and player timing share the prescriptions.

### 4.5 · Selection and history

Use a deterministic 0.75 tie break on fresh sessions for guided machine work, coordination or low-equipment mobility according to goal. Preserve stronger preferences and existing edits. Rotation checks comparable actions, the last two sessions in 14 days, fatigue, incomplete work and zero reserve. Exclude later sessions from the weekly workload when planning a past day.

| Gym matrix | Before this pass | After this pass |
| --- | --- | --- |
| Preset eligibility, levels 0/1/2 | 96/190/210 | 76/191/211 |
| Full eligibility, levels 0/1/2 | 136/282/306 | 114/283/307 |
| Distinct cold starts, preset/full | 42/45 | 58/67 |
| Distinct after two repeats, preset/full | 46/47 | 59/67 |
| Sessions changing after repeats, preset/full | 362/340 | 214/242 |
| Fewer sets after a recent partial session, preset/full | 780/780 | 780/780 |

Each inventory covers 780 sessions. Fewer automatic changes coexist with more distinct exercises across goals. Beginner pools narrowed under explicit level checks. Nine home cases now return no plan for a beginner targeting only hamstrings with no equipment, just dumbbells or just a plate, at three durations. No repeated session is generated in these cases. The UI explains how to enable the wall-supported curl when a wall is actually available. A session-level exclusion can be reversed separately. These are scenario counts, not user outcome measurements.

### 4.6–4.7 · Substitutions and location

- Require known compatible actions. A pair of unknown actions no longer passes. Protect direction, grip and support, including seated versus lying leg curls. Preserve selected date, course slot and saved alternatives.
- Profile-aware library, manual, course and Studio suggestions screen additional recovering muscles. Existing load reductions handle shared fatigue. Respect missing equipment and one-session exclusions when entering manual editing. The kettlebell in the Studio fixture enables a legitimate reverse-lunge swap. Separate tests cover the no-kettlebell case and beginner restrictions.
- Checked upper, lower and mixed days using the reference workflow from target selection through equipment, preview, substitution, save and resume. Retained HamSet media and visual identity. The acceptance matrix also covers no equipment, dumbbells, bands and full gear across 20/50/70/90 minutes.

### 4.8 · Local verification and next gate

Required HD preparation, TypeScript, 129 tests, 7,422 generated sessions, nine expected no-plan cases and 48 repeatability scenarios run twice, and 420 legacy comparisons passed. The isolated build checked 648 joins, 1,116 referenced HD streams and 441 offline files. Pixel 7 and iPhone 13 emulation covered Studio, library, dashboard and the local site shell. Chrome and WebKit checked translation and backup restoration. A synthetic auth and sync service exercised offline changes, reconnect, account switching and a fresh client. The local v30 worker upgrade resumed at set four after an offline restart.

Local checks do not sign off a release. The next gate is physical Android and iPhone testing with disposable profiles, including install, video download, airplane mode, interrupted sets, date changes and restore. Then validate two-device conflicts and account isolation in an authorized test environment. Review substitutions with no suitable match before adding new equivalences. Do not deploy, merge or touch the v30 site without separate authorization.

## Phase 4 · Four-week coaching quality pass

Keep the library fixed at 401 active entries. The Foundation planner now budgets one set per compatible slot in priority order before allocating further rounds. It still charges 90 seconds for unilateral execution, 50 seconds otherwise, 120 or 90 seconds of rest per set and a 120-second session allowance. Upper sessions prefer a row and a vertical pull when both are available. Equipment limits and saved swaps take precedence.

Foundation caps sets for a movement after an incomplete session at the number actually logged. A short log no longer earns the advanced third-week bonus set. Both Foundation and Studio use the lowest reported reserve for an increase and still require an effort report on the final set. Earlier reports are optional, consistent with the player. A recorded zero takes precedence. These are planning rules, not physiological measurements.

Run `node --experimental-strip-types tests/cycle-quality.mjs` from apps/web. The same synthetic inputs were run at a809a14 and after the changes. Five inventories, four weekly schedules, three levels, four durations and two history scenarios produce 480 four-week cycles and 4,800 sessions. The disrupted scenarios include 600 partial logs in week two, 600 fatigue adjustments in week three and 480 dates with temporarily reduced equipment. Checks cover plan duration, eligibility, queue creation, history validation and the four-session preview limit.

| Metric across 1,200 twenty-minute days | Before | After |
| --- | ---: | ---: |
| Planned exercise slots | 4,234 | 5,568 |
| Distinct primary program groups summed across days | 4,122 | 5,400 |
| Mean primary groups per day | 3.44 | 4.50 |

Broader coverage trades some extra sets of early exercises for later targets. It does not establish better training outcomes. Next compare planned versus elapsed time, skipped movements, fatigue and adherence using consented device trials.

Local checks passed for required HD preparation, TypeScript, 134 tests, the existing coverage matrix, 420 legacy comparisons, isolated media verification, Studio and Dashboard on Pixel 7 and iPhone 13 emulation and both browser language round trips. No physical devices or personal cloud records were used. No deployment or merge.

## Test 31 on-demand video update

The web install manifest now contains 421 shell, catalog and image files (4,573,974 bytes in the verified build) and zero MP4s. Library tiles use local videos or stills. Opening a guide requests the selected clip. Expanding a session, choosing a scheduled date, entering the session preview or starting a workout can queue its unique clips including warm-up and cooldown. Manual controls remain available. Profile and library settings share this browser's video cache, with a 250 MiB application limit. Removing downloads preserves training records.

Automatic session downloads default to on. Wi-Fi only defaults to off. If enabled, an unknown connection type blocks new downloads, including manual ones. Browser storage can be evicted. Check readiness and play a clip in airplane mode before relying on offline use.

Release verification covered 1,116 referenced streams, type checking, 134 unit tests, browser, dashboard, studio, language and smart-downloads suites. The smart-downloads test counts server requests, simulates connection changes and stops the server. Chromium played the cached MP4 offline. Windows WebKit used native playback fallback, which may request the same clip again. Offline byte ranges passed there. Physical iPhone playback remains unverified.

## Test 31 · Equipment selection and retrospective sessions

- Keep 401 active exercises. Count one cable station across pulley heights and ignore accessories as standalone machines. Include specialist machines and the trap bar in style matching. The regular schedule compares eligible alternatives with the same action and style match, preserving tracked movements and favorites. Foundation uses a small equipment tie breaker after eligibility. Studio reorders equal scores within the same movement pattern. Home, return-to-training and bodyweight preferences bypass the diversity bonus. Recently logged stations use a seven-day lookback.
- The calendar can log one completed session on a past day without an existing entry or active session on that date. Search the active catalog independently of current equipment. Record duration, sets, reps or seconds, load or assistance, and optional final-set reserve. Repeat the exercise for different loads. These records have no inferred course slot. The normal storage and sync path preserves historical IDs and active queues. Display history and resolve recent weights by training date instead of insertion order. Recovery remains a calendar-based estimate.
- Run `node --experimental-strip-types tests/equipment-mix.mjs` from apps/web. In a fixed synthetic full-gym sample of 420 plans across four styles, three levels and five goals, summed distinct machine stations per session rose from 1,108 at f6ef6c1 to 1,214 with 2,800 total exercise slots in each run. This metric describes selection diversity, not user outcomes.
- Verified 480 four-week cycles (4,800 sessions), 420 legacy fixtures, release media, TypeScript, calendar entry, persistence, recovery, deletion, Studio and language switching. Browser tests used synthetic profiles with Chromium and WebKit emulation. No production user records were used. Physical-device trials and cross-device acceptance remain open.
