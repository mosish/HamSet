# Phase 3 QA and exercise review · device build 22

**Decision** The integrated code passed the automated Phase 3 checks below.
HamSet remains a pre-launch device test. This review covers the prescription
rules and selected movement instructions. It does not certify every video,
provide clinical clearance or substitute for an independent coach.

[Device test](https://hamset-device-test-9e003e9.shahii-mostafa.chatgpt.site/media/) ·
[Foundation design](PHASE-3.md) · [Database](../../supabase/README.md)

## Reproduction and observations

Use Node 24, the locked web and db-tools dependencies, Playwright with
Chrome and WebKit, an isolated work directory and the complete mobile media.
Build the legacy mobile page before parity. Run the web build with
REQUIRE_HD=1 before tests to generate the catalog. Use only synthetic records.
Keep the mock sync output separate from the device build.

| Area | Result |
| --- | --- |
| Legacy mobile | Syntax checks for coach.js, recovery.js and app.js plus the isolated Python build passed. |
| Web | TypeScript and Vite built 126 modules. The old 646 kB entry triggered the chunk warning. The app, React and account bundles now weigh 194.34, 221.70 and 229.37 kB minified. The default warning threshold is unchanged. |
| Unit suite | All 60 tests passed with no skips, including nine new Foundation cases. The matrix covers 9 equipment sets × 3 levels × 2 durations × 4 frequencies. |
| Planner | tests/parity.mjs matched 420 legacy drafts. This compares the legacy engine, not the new cycle prescriptions. |
| Release | tests/release.mjs verified 648 video joins, 715 posters, 691 distinct HD streams and 803 offline entries. The catalog contains 715 default items and 440 additional guides. Only 20 selected videos are precached. The other streams remain downloadable. |
| Calendar and reports | dashboard.cjs passed Pixel 7 and iPhone 13 emulation, including narrow layout, skips, restore, cycle archive and table semantics with six column headers and four row headers. |
| PWA | browser.cjs and sitecheck.cjs passed on both emulations. The latter uses the actual site layout, legacy worker and media scope. All offline manifest files and HD streams matched the staged site byte for byte. |
| Upgrade | upgrade.cjs used the untouched build 21 and candidate in a disposable persistent Chrome profile at one origin. Worker update, double tap, process restart offline at set four and a skipped step passed. A disconnected request was logged during forced offline mode. |
| Persistence | backup.cjs, devices.cjs, recovery.cjs and rescue.cjs passed, covering isolated imports, offline replay, conflict, archive, remote deletion simulation and repeated legacy export. |
| Accounts | access.cjs and sync.cjs passed against intercepted or simulated services, including fresh-device restore, switching, offline edits and reconnect. |
| Database | db-tools/verify.mjs and tests/batch.mjs passed in PGlite. Owner isolation, replay of 100 operations twice, ordering, rollback and cursor preservation passed. |

The schedule tests also cover equipment changes after a swap, local midnight,
same-day re-enrollment, linked partial work, original-week attribution,
comparable timed sets, conflicting closure and archived cycle restoration.
The build retains the existing host, auth project, worker scope, legacy entry
and prior hashed assets. The device site and the GitHub repository have
independent version histories.

## Training content

Scope is a general four-week introduction for healthy adults. The
[ACSM overview](https://pubmed.ncbi.nlm.nih.gov/41843416/) and
[practical guidance](https://acsm.org/resistance-training-guidelines-update-2026/)
support regular, individualized resistance training across major muscle
groups. Two weekly exposures are a useful target. One available day is a
fallback. Short sessions and missing equipment can reduce coverage.
The app should never promise a complete split when a slot is unavailable.

| Review area | Decision |
| --- | --- |
| Structure | Whole-body A/B rotates at one to three days. Four days alternate upper and lower. Full equipment supports a squat, press, row, hip extension and trunk work on A. Restricted profiles may lack a loaded pull or direct knee flexion. An unloaded substitute does not establish equivalent training stimulus. |
| Progression | Eight, nine, ten and eight main repetitions are weekly targets subject to performance. Accessory targets start two reps higher. Week four reduces sets with a floor of one. A low recent performance now caps the lighter week too. The history window includes today and the preceding 27 local dates. |
| Effort | Optional reps in reserve are subjective. A load prompt needs comparable successful loaded sessions with recorded reserve. Affected recovery or fatigue flags cancel it. The lifter chooses the increment. [Halperin et al.](https://pubmed.ncbi.nlm.nih.gov/34542869/) report substantial variation in predicting repetitions to failure. |
| Recovery | Keep the 120 and 90 second defaults with an extension control. [Singer et al.](https://pubmed.ncbi.nlm.nih.gov/39205815/) support allowing sufficient rest and do not establish an optimal interval for every person. The time budget estimates working sets and rest. Optional warm-ups and cooldowns take additional time. |
| Equipment | Goblet squat 306 and the staggered deadlift require dumbbells in the described variants. Weighted crunch 872 uses a plate. Keep the ambiguous superman row out of automatic suggestions. The source media and historical identifiers stay intact. |
| Substitutions | Exclude ambiguous variants 154 and 756 from Foundation. Reject flyes, lateral raises, leg extensions and kickbacks when a compound movement is required. Recheck a swap against the current profile. |
| Unilateral work | Reserve additional time for both sides. Log repetitions per side once, including alternating curls and oblique crunches. Reported volume follows the submitted values without silently doubling historical loads. |
| Interpretation | Compare completed sessions on separate dates at like loads, targets and set counts. Timed work uses recorded seconds. Partial work contributes to workload. The report describes logged performance. It cannot determine maximal strength, injury status or physiological recovery. |

The 28-day structure, effort cutoffs, set reductions and attendance thresholds
are product choices. Independent review should check movement execution,
exercise-to-video alignment, primary and assisting muscle labels, and how
well limited-equipment alternatives match the intended movement patterns.

## Hosted data and remaining acceptance checks

Four migration versions match the shared Supabase test project. The fourth
limits direct client access to the platform event-trigger function. The
trigger remains enabled and all four application tables have RLS. No owner
records were copied, backfilled or rewritten. Keep offline owners separate.
The Auth advisor still flags leaked-password protection as disabled.
Review this setting, email verification and password recovery before launch.

1. Exercise installation, updates, low storage and interrupted recovery on
   physical Android and iPhone devices. Check real screen reader navigation.
2. Repeat cross-device conflict and account isolation with two independent
   staging logins and live tokens. Keep personal records out of the test.
3. Rehearse an interrupted update and rollback on a disposable device copy.
   Export first. Older clients may reject new enrollment identifiers.
4. Obtain independent exercise and video review before broader distribution.
   The automated media checks verify identity, presence and file structure.
