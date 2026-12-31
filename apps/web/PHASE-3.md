# Phase 3 — Foundation

**Current status** HamSet is pre-launch. The owner authorized final QA, integration into main and an update to the existing device test site. Read the [QA report and exercise review](PHASE-3-QA.md) for the current results and remaining acceptance gates. Earlier deployment and test notes below are historical.

## Device test 30 · Phase 3 integration

The development milestone is complete for device testing. Public release remains separate. Physical phone testing, two independent live accounts and independent coaching review remain open.

- Review scope covers 1,264 IDs, 1,117 video paths and 1,085 unique video checksums. Local FFmpeg decoding and hash checks covered the video paths. Representative frames were compared for the current selection. Archive records were screened by metadata and file checks. This is not a frame-by-frame assessment of every archived video.
- The active selection in src/review.json includes 200 entries with 199 unique video hashes. Warm-up and regular treadmill entries intentionally share footage. The selection favors accessible gym and home equipment, common movement patterns, progression and distinct demonstrations. Unverified diagrams, redundant variations and specialist skills outside the core selection are archived. An archived entry is not a judgment that the exercise is unsafe.
- Keep all stable and legacy IDs and assets for history, downloads and recovery. The chair squat has a mismatched Smith squat demonstration. Suppress this clip for ID 154, including sessions restored from backups. Equipment thumbnails remain available offline. Precache 244 files instead of 1,230.
- Ten floor-lying movements are home-only for new recommendations. Bench, machine and supported standing movements remain separate. The four-week planner uses filtered profile choices. Old session records are not rewritten.
- The [ACSM resistance training update](https://acsm.org/resistance-training-guidelines-update-2026/) informs the focus on individual constraints and major muscle groups. The 200-entry limit and location rules are product decisions. Muscle lists describe intended work, not measured activation.
- Verification included TypeScript and production build, 76 automated tests, 420 legacy plan fixtures, 78 location/level/target combinations, release asset verification, Chromium and WebKit mobile emulation and a v29 upgrade with offline resumption. In the 60-minute leg-day fixture the estimated duration is 58 minutes with seven main movements.

## Device test 26

- The day pencil opens Studio with optional treadmill controls. Manual sets and templates remain accessible from the editor. Rest days retain the create action. New profiles and workouts offer 20, 50, 70 and 90 minutes. Older durations survive import and editing.
- 432 formerly static entries now have 368 pattern illustrations and 64 activity or massage symbols. The full catalog contains 702 HD entries, 453 canvas visuals and one SVG. These counts describe render coverage, not individual technique validation.
- [English preview](ENGLISH.md) ships with both languages offline. The toggle is hidden during workouts and onboarding to avoid interrupting an active form.
- 70 automated tests cover both new presets and historical plans, including treadmill ordering, restore and English guide availability. Run the separate motion and language browser checks for rendered frames and offline switching.

## Smart Coach — device test 25

The Studio time selection now covers the entire new or regenerated session. Count the saved treadmill minutes, 30 seconds per preparation or cooldown item, four seconds per rep per side, timed items and actual planned rest between sets. Manual edits may exceed the goal and trigger a warning. Existing saved sessions stay intact. These are estimates. Equipment setup, pauses and actual cadence vary.

| Simulated intermediate session with 90 s rest | Target minutes | Estimated minutes |
| --- | ---: | ---: |
| Five lower-body targets with the four reference items, goal 0 | 60 | 58 |
| Chest, shoulders, triceps, core, back and biceps with full gear, goal 1 | 60 | 57 |
| Full body with full gear, goal 1 | 60 | 57 |
| Core only with full gear, goal 1 | 60 | 13 |

The lower-body example adds two kickback sets within the available time. Upper-body sessions distinguish presses from flyes, rows from vertical pulls, shoulder raises from rear-delt work and hammer curls from regular curls. Mixed sessions interleave preparation for both regions. The isolated example deliberately stops after two different movements. Recent fatigue, prior incomplete sets and equipment constraints can shorten any example.

The [2026 ACSM position stand summary](https://acsm.org/resistance-training-guidelines-update-2026/) informs individualization, coverage of major muscle groups and gradual loading without requiring failure. The level-based session ceilings of 14, 22 and 24 sets, the weekly fatigue trigger and ranking weights are product heuristics for custom sessions. They do not measure recovery or define clinical thresholds. Independent exercise and real-device review remain open.

702 catalog entries have HD clips, 21 have schematic canvas guides and one uses an animated SVG. The remaining 432 extended entries lack motion. Never use an unrelated clip to raise coverage. The Studio tests check all 13 targets and the motion test compares actual frames in two engines. See the [English edition roadmap](ENGLISH.md).

## Smart Coach — device test 24

The custom session creator and roster rebuilds now classify movement patterns,
give each requested area a first pass and rank substitutions using pattern,
equipment, laterality, recent performance and fatigue. Input order no longer
acts as a priority. The Foundation schedule and legacy weekly templates retain
their prescriptions. A floor calf raise has a dedicated offline SVG. Standing
dumbbell calf raises still require a step. Landmine squats require both the
attachment and bar. The reverse dumbbell lunge uses per-side reps.

The preview reflects actual main movements. It summarizes direct sets,
rest suggestions, estimated time and energy. Recent history covers 28 days.
A load hint requires completed comparable work at one weight, enough sets
and reps and no recorded zero reserve. No automatic weight increase occurs.
The rolling seven-day check counts partial work, with half credit for assists.
At eight weighted sets the generator caps further direct sets per exercise
at two. These thresholds, rep bands, and 60/90/120 second rest suggestions
are product heuristics. Users can change rest in 15-second steps.

### Leg-day comparison

The test used five lower-body areas, a 60-minute ceiling, gym, intermediate
difficulty, weight loss, no prior history and both optional phases. The
reference screenshots did not give a numeric Long interval or the exact
inventory. We used 90 seconds and separate inventories. Times are estimates.

| Scenario | Minutes | Main exercises | Working sets | Areas |
| --- | --- | --- | --- | --- |
| Owner reference before substitution | 66 | 5 | 15 | 5 |
| Build 23, four visible items | 63 | 8 | 24 | 4 |
| Build 24, four visible items | 51 | 6 | 18 | 5 |
| Build 24, 38 example items | 50 | 6 | 18 | 5 |

The four-item run used dumbbells, an angled press and an extension bench.
The inventory also contained a landmine without a separate bar. Six 30-second
movements bookend each side of the main block. The six exercises were
leg press, dumbbell Romanian deadlift, dumbbell reverse lunge, single-leg
bridge, back extension and floor calf raise. Adding a step enabled dumbbell
calf raises. Larger inventories also enabled machine curls and hip thrusts.
Unverified variants and missing clips still use guide or poster fallbacks.

The build passed 66 Node tests, 420 legacy comparisons, a media audit and
emulated mobile checks. Physical devices, two live accounts and independent
review of coaching content remain open. No schema migration was needed.

References include the [ACSM overview](https://pubmed.ncbi.nlm.nih.gov/41843416/),
[NHS calf raise guidance](https://www.nhs.uk/live-well/exercise/strength-exercises/)
and [Compendium activity 02054](https://pacompendium.com/conditioning-exercise/).
The energy approximation uses 3.5 MET for the main block at ages 19–59 with
a recorded weight. It cannot measure individual expenditure.

## Session creator — device test 23

Today opens the scheduled preview or starts a separate custom draft. The
pencil starts with the selected date, plan, rest and phase choices. A change
to rest alone preserves the exercise list. A roster rebuild considers the
profile, available time, priorities, style and recent performance. Each
selected group gets a first pass before extra sets or additional movements.
The whole-body preset uses ten training groups. Forearms, traps and lower
back can also be chosen directly. The existing recovery model groups them
with elbow flexors or back. Displayed recovery and duration are estimates.

The equipment chooser uses the union of complete compatible kits for the
requested groups. Session exclusions reduce available movements and their
alternatives without changing the saved inventory. The preview lists the
equipment actually required. The barbell hip thrust needs both a flat
bench and a barbell. The floor glute bridge is a separate exercise. The
[hip thrust technique reference](https://bretcontreras.com/how-to-hip-thrust/)
informed the new five-step guide and form cues for clip 4014.

- Main time includes estimated work at four seconds per rep, both sides
  when applicable, timed steps and rests. Preparatory and finishing work
  add time. Explicit rest changes can exceed the original time budget.
- Visible rows loop muted clips when available. Reduced motion, background
  tabs and a manual pause stop previews. Missing media falls back to the
  exercise image or guide. Full guides keep the existing download path.
- Starting commits the run queue. Saving a calendar date is a separate
  action. A saved manual day overrides its generated suggestion and uses
  one rest interval. Foundation still offers slot-specific replacements
  from the dashboard. The four-session horizon is unchanged.
- Optional creator settings and per-side step markers use the existing
  validated workout payload. No new SQL, user data rewrite or video
  regeneration is needed.

### Checks for build 23

The TypeScript and Vite build passed. All 64 Node tests passed, including
1,008 combinations across 14 targeting modes, four inventories, two
locations, three time budgets and three levels. All 420 legacy plans
matched. Release verification checked 715 posters, 691 distinct HD streams
and 803 offline files. The Studio browser test exercised equipment
filtering, temporary changes, substitutions, guide navigation, playback,
calendar confirmation and cancellation, reload and launch on Pixel 7 and
iPhone 13 emulation. The site checkout passed both browser checks.

The isolated v22 upgrade resumed offline after restart. Backup, recovery,
mock sign-in and sync, two simulated devices and an in-memory PGlite batch
test passed. Physical phones, two live accounts and independent movement
review remain outstanding. See the [earlier QA report](PHASE-3-QA.md)
for the scope of the database review.

## Phase 3 feature handoff — device test 21

Implementation covers the program and progress scope of the roadmap.
Physical device, live account and independent exercise review gates remain open. No clinical inference or external coaching service is used.

- The calendar recommends a subset of profile weekdays. The target count is
  two for beginners or returners, three for intermediate and four for advanced,
  limited by availability. Below 60% prior attendance, renewal suggests one
  fewer day. Occupied dates and uneven gaps increase the selection cost.
  These are scheduling heuristics. The person confirms the final weekdays.
- Replacements belong to the stable slot and original exercise position,
  even when the focus order or date changes. Every generation rechecks current
  eligibility. A missing replacement falls back to an eligible movement and
  explains why. The movement keeps its role and rest interval, while recent
  performance, timed targets and load history come from the selected exercise.
- The player shows the previous matching set ordinal and marks incomplete
  sessions. The recovery adjustment also suppresses load prompts. The timed
  plank target advances at most five seconds from a completed target.
- Weekly goals include scheduled intent hidden beyond the rolling preview
  and unfinished dates. Real calendar totals use local session start dates.
  Cycle reports group by original week, using linked results even after
  offline rescheduling. Manual sessions remain outside cycle adherence.
- Exercise comparisons include catalog bodyweight movements at zero load
  and timed working sets with actual durations and equal target times.
  Match complete sessions on separate dates with equal set counts. The
  report uses the latest eligible pair. Cycle comparisons use the earliest
  match for the latest comparable performance, including before a taper.
- New slot IDs append an enrollment UUID without rewriting existing records.
  Ending or renewing Foundation retains the schedule in optional Work.pastCycles.
  The progress tab derives reports from existing logs without copying them.
  New clients accept v20 data. Export before client rollback. Old builds may
  reject new session IDs. Use the new client and a verified pre-upgrade backup
  for recovery. Never overwrite newer unsynced work with an older snapshot.
- Backup combination refuses incompatible cycles. Opt-in sync includes
  past cycles in snapshot reconciliation. Conflicts require a choice.
  No shared schema migration or live data change was performed.

### Original QA queue for build 21

Run program fixtures, planner parity and release inventory, dashboard,
browser, auth, recovery, offline restart, consent, retry, sync and rollback
checks in isolation. Add same-day restart, slot swaps after profile changes,
moved and skipped slots, conflicting closure, archive restore, clock rollover,
timed versus rep-based replacements, partial and unweighted sessions, and
screen-reader table navigation. Test physical Android and iPhone and two
independent staging accounts. Validate exercise mappings with a qualified
reviewer. No tests were run for this update by owner request. The build
includes TypeScript compilation, Vite and service worker generation.

## Foundation baseline

The owner approved the Foundation name, split, optional reps in reserve (RIR)
and user-confirmed load progression. New enrollments use foundation version 1.
The existing pilot stays readable. One to three training days rotate A and B
in chronological order, four rotate upper and lower. Choose up to four of the
profile weekdays explicitly. Free days remain available for light activity.
A missed date with no records can move to a free day within the same cycle.

Foundation selects from filtered catalog groups using gear, setting, level,
time, muscle focus, preferences, training style and goal. The mobility goal
favors unweighted choices and the muscle goal favors equipped choices.
No interpretation of medical notes, diet or sleep. Missing optional data
does not bypass holds. The existing warm-up and cooldown controls stay opt-in.
Only today and at most four future plans are exposed. A shorter time budget
can trim sets and exercises. Manual saves detach the dynamic prescription.

Exercise targets use recent working sets from 28 local dates. The weekly
values below are ceilings. New movements start at baseline. Partial work,
zero RIR, missed targets or a comparable volume drop can limit progression.
Existing muscle moderation also reduces targets. A load prompt in weeks 2–3
requires two complete, comparable positive-load sessions reaching the rep
ceiling with at least two RIR. The person chooses the available increment
and confirms the new weight. There is no automatic load increase.

Only a same-day Foundation start links a run and result to a schedule slot.
Other workouts remain visible separately. RIR is optional on the last
repetition set. Rest and timed targets are frozen in the active queue.
After day 28 the panel summarizes linked work and suggests a next step.
The 60% and 85% attendance cutoffs are product heuristics. The report
compares first and last eligible sessions at matched load and set count.
It does not measure maximal strength. Closed Foundation schedules and their linked reports are retained.

Final QA should cover held profiles, short time budgets, swaps, consent,
per-set timing, offline edits, export, rollback, matched session attribution,
device isolation, interrupted upgrades and both physical phone platforms.
The current content review and database hardening are documented in the QA report.

## Historical pilot notes

Branch phase-3/programs-progress starts at e9759d43 (v19 handoff).
The local sparse checkout has a separate baseline. Compare scoped changes
against GitHub before transferring them. Never force-push the local baseline.

## Gap review

V19 already has equipment filtering, recovery moderation, manual overrides,
exercise trends, accessible reports and a rolling calendar. It lacked a
versioned enrollment and explicit exceptions to a repeating schedule.

The experimental calendar panel starts a 28-day schedule using the current
profile weekdays. This is a draft based on the existing planner. Program
content still needs owner review. Enrollment fixes the weekday split.
Gear and restrictions are evaluated when generating suggestions. At most
four upcoming suggestions are shown. Moving a session retains its original
weekday identity. A skipped session can be restored on its original free
date. A dated manual plan, a run or history locks the date.

Work.program is optional. Old records need no rewrite. Leaving the pilot
removes only the schedule and exceptions. Export before rollback, leave
the pilot and sync before switching clients. Old clients cannot be assumed
to preserve new fields. Divergent schedules require conflict resolution.
Backup combination rejects competing schedules.

## Validation and release gates

Run the existing web build and test commands, including tests/dashboard.cjs
and tests/program.test.mjs. Use the existing mobile assets for the build.
Check Saturday-first week boundaries, partial sessions, actual timed seconds,
loaded volume and duplicate-day counting. Reports use the session start date.

Before release, verify mixed-version clients, restore and rollback across
two independent accounts, simultaneous offline edits involving workout
history, and real-device behavior. Review the four-week content with the
owner. No production deployment or database migration is part of this step.

## Calendar progress

The calendar now groups intent into four expandable weeks and reports one
status per slot. Moves retain the original week. Skips stay in the denominator.
History is date-based, so these labels describe activity on scheduled dates,
including manual workouts. They do not prove adherence to the exercise list.
No history backfill, persistent counters, new schema or extra generated plans.
Verified 48 tests, 420 planner comparisons, strict HD release checks and both dashboard emulations. The synthetic photo fixture passes PNG bytes to avoid WebKit path handling.

## Performance feedback and remaining scope

The pilot shows a read-only Persian explanation for the selected generated
session. It uses 28 local dates through today, exact exercise IDs and actual
working sets. Each set contributes kg times reps to recorded volume. A trend
requires two completed sessions on distinct dates with the same positive
uniform load and set count. Timed work stays in the timed report. Partial work
and recovery reductions take priority. Changes in equipment, profile filters
or movement selection change eligible exercises. No load or plan is written.
A missing log, different load or reduced volume alone cannot diagnose fatigue.

The calendar still uses enrollment weekdays and the v19 split. Explicit
schedule changes, linked session attribution, reviewed progression, per-item
rest, effort input and end-of-cycle recommendations remain open. These gaps describe the earlier pilot. See the current implementation above.

## Owner-approved Foundation outline

For healthy adults, alternate whole-body A and B on two or three available
days, or upper/lower twice for experienced users with four suitable days.
One day alternates A and B weekly. Never add days without consent. Example
native IDs in execution order, subject to filtering and time budget

- A (squat, horizontal push/pull, hip extension, trunk) 250, 225, 86, 702, 551.
- B (hip extension, vertical pull, single-leg work, incline press, trunk) 50, 881, 97, 54, 192.
- Upper 225, 86, 247, 179, 227, 847. Lower 424, 460, 702, 770, 551.

Weeks 1 to 4 use 8, 9, 10 and 8 controlled reps with approximately
3, 2–3, 2 and 3–4 reps in reserve. Start with 2, 3 or 3 sets by level.
Advanced users may add one set on the first two exercises in week 3 instead
of adding reps. Reduce by one set in week 4, minimum one. Accessories use
10, 11, 12 and 10 reps. Planks use 20, 25, 30 and 20 seconds. Rest 120
seconds on compound lifts and 90 on accessories. Progress only after
successful comparable work and adequate recovery. No maximal tests.
These are pilot design choices, not validated clinical thresholds.

Evidence reviewed for the proposal includes the [ACSM 2026 overview](https://pubmed.ncbi.nlm.nih.gov/41843416/)
and [Singer et al. on rest intervals](https://pubmed.ncbi.nlm.nih.gov/39205815/).

Feedback checks passed 51 unit tests, 420 parity cases, strict HD release verification and both dashboard emulations.

## Device test update — personalized workload

The owner requested an update to the existing device test origin only.
This remains pre-launch work. Keep the existing access setting, /media/
scope, legacy entry point, auth project and older hashed assets.

- Foundation uses completed-session familiarity to break ties and gives
  returning profiles a first-week cap of two sets. Equipment and explicit
  exclusions remain mandatory. Each selected movement has a reason list.
- The daily fatigue control applies to generated workouts for today only.
  Select all or individual groups. Primary and assisting muscle involvement
  use the recovery model. Cap at one fewer set than the original, minimum
  one, without stacking an earlier recovery reduction. Foundation additionally
  bounds repetition targets and suppresses affected load prompts. The choice
  is ephemeral. Starting a workout freezes the adjusted queue. Manual day
  saves preserve the underlying draft without the temporary fatigue choice.
- The selected report window now includes direct, assisting and incomplete
  direct sets by muscle. The movement report compares the last two eligible
  complete dates at the same positive load and set count. CSV adds RIR.
- Release preparation uses the existing TypeScript/Vite and offline build.
  Functional, device, restore, sync and upgrade tests are deferred by owner
  request to final QA. Include narrow screens, same-day check-in reversal,
  assisted muscle overlap, partial logs and missing effort fields in that phase.

## Device test 27

Search covers both libraries without media filters. Eligibility for coaching remains separate from visibility in search. The 329 additional streams are keyed by stable ID in src/extraMedia.json. Keep media outside Git and preserve the original cache.

1. From apps/web run `python encodeExtra.py --renders PATH_TO_GIF_CACHE --ffmpeg PATH_TO_FFMPEG` with Pillow installed. This restores missing numeric files in ../../mobile/media/extended27.
2. To author the two original renders in an empty destination, provide Chrome, Playwright, esbuild and FFMPEG and run `node renderPairs.cjs`. The bridge keeps the shoulders on the floor and the load at the hip crease. The curl alternates arm cycles with forearm rotation.
3. Run the full HD build, then `node tests/release.mjs`. Check both clips in the guide and exercise list. Use the previous test build for upgrade testing.
4. After catalog generation, `node stronger.mjs --root PATH_TO_STRONGER` inventories only MP4 files directly inside male/. It never downloads, copies or publishes media. Confirm permission, male model, equipment, joint paths and exact exercise variant manually before assigning IDs. Never use a simultaneous curl for an alternating one.

The remaining diagrams are visual aids. Activity icons are for logging only. External guide links are optional and require connectivity. Test physical devices and independent account sync before release.

## Device test 28

The reviewed male-only registry in src/maleMedia.json maps source hashes to stable exercise IDs. Filenames alone are insufficient. For example, leg-curl demonstrates the seated variant, lying-leg-curl demonstrates the prone variant, and the bilateral curl cannot replace the alternating curl. The bridge now uses the supplied floor demonstration. Preserve the original media caches for rollback. Do not commit videos, generated posters or deployment archives.

From apps/web with the previous build inputs restored, use Python 3 and FFmpeg with H.264 and WebP support.

1. Run `python importMale.py "PATH_TO_HAMSET_EXERCISES" --compact-extras` with a fresh ../../mobile/media/male28 directory. The importer checks all 353 SHA-256 values, including aliases. If a prior import exists, use --output with a fresh location for review. Never overwrite originals. Omit --compact-extras to retain source resolution for supplemental files too.
2. Build with REQUIRE_HD=1, then run `node tests/release.mjs` and the browser suites. Use a clean build directory to avoid shipping unused old copies.
3. Verify 338 distinct videos. The 230 matched binaries are byte-identical to their sources and cover 247 entries including three previous diagrams or illustrations. Core video bytes decreased from 232,102,077 to 224,878,233. These figures exclude supplemental media. The other 108 videos use 640 by 480 test derivatives and separate bilingual search results, with no program or history IDs. No schema change is required.
4. Validate offline installation and upgrade with the prior build. Cache keys for new streams include a source hash prefix. The bundled offline set follows stable exercises across video replacements. Supplemental videos use on-demand playback and do not enter workout downloads.

## Device test 29

The 108 entries in src/coaching.json have stable numeric IDs 29001 through 29108. Never renumber them. The build joins by canonical file slug to the 28 media registry. An empty legacy ID list in that registry identifies a new exercise. Accept only the exact original or the reviewed test derivative. Existing plan and history identifiers stay intact. Build preparation also generates rules.generated.json for lightweight lookup without loading guide content into the planner.

Equipment IDs 66–76 append to the previous list and are absent from gym presets. Required sets are conjunctive. Experience, temporary equipment exclusions, home availability, restrictions, readiness, preferred lifts and recent history affect selection. Forearms and traps retain explicit guide labels and use the existing arm and back recovery groups. Hold timers cover the dead hang, farmer carry and L-sit. Unilateral entries count time on both sides.

The guillotine press stays out of automatic prescriptions. Push presses, the GHD sit-up, snatch, standing rollout and weighted bench dip require advanced experience, explicit favorites and at least 120 seconds of rest in the creator. They are excluded from routine automatic replacements and foundation slots. These are conservative product decisions. Favorites do not certify technical proficiency.

The guides are editorial drafts for review. The [ACSM resistance training overview](https://pubmed.ncbi.nlm.nih.gov/41843416/) informs general programming and [ACE internal rotation instructions](https://www.acefitness.org/resources/everyone/exercise-library/351/rotator-cuff-internal-rotation/) inform shoulder setup. Neither source validates every variant or product threshold.

Use the device test 28 import procedure. Run the full build, tests/release.mjs, the Node suite including promoted.test.mjs, the browser suites and the offline upgrade from build 28. Physical device and independent account verification remain separate.
