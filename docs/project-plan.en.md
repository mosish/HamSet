# HamSet production plan

[فارسی](project-plan.fa.md) · [README](../README.md)

## 1. Product and baseline

The first success for a new user is a week of exercises they can actually perform with their available equipment. The second is finding their last recorded set after the phone locks or the connection drops. Keep the public Persian RTL experience, HamSet imagery, day/night themes and guest access. Measure success by completed journeys, including a return visit.

| Evidence | What it establishes |
|---|---|
| [Mobile source](../mobile/app.js) | Main has planning, exercise search, swaps, Persian guides, timed sessions, set logging, resume, history, a monthly calendar and weekly chart. Profile, plans, current run and history live in browser storage on one origin. |
| Handoff and [reference review](musclebooster-reference.md) | The 37 reference screens inform grouped preferences, equipment selection, expandable workout phases and a persistent start action. Use original artwork and copy. Keep media on exercise screens. No new paid generation without approval. |
| Local onboarding prototype | Nine input screens and a weekly preview. Chrome at mobile width passed creation, reload, editing, history retention, exclusions, no-equipment filtering and pausing suggestions. This code still needs integration into main. Account registration and live deployment remain unverified. |
| Local HD inventory | 1,023 GIFs and matching WebP previews. File paths and GIF sizes checked. Motion quality and distribution permissions remain open. |

## 2. Registration and the first workout

1. Offer every new profile the questionnaire before assigning exercises. Keep guest creation available. When accounts arrive, ask each new account to complete or confirm its own answers. Never silently attach another person's local history. Existing users keep access to their sessions and can open the form from Profile.
2. Collect personal details, training history, current benchmarks, goals, schedule and equipment, limitations, recovery, nutrition and preferences. Allow unknown benchmarks and skipped personal answers. Require level, primary goal, one or more days, duration, location and a decision about pausing recommendations. Clarify whether an empty equipment list means bodyweight only.
3. Before release, add resumable drafts, validation for Persian and Latin digits, a clear-draft action and a short explanation of who can see local answers. Keep health notes optional and out of analytics. Save a versioned profile only after confirmation. Show a recoverable error if saving fails.
4. Preview exercises by weekday. Explain selections, show any day with no matches and link directly to the relevant settings. Allow changes before confirmation. Recalculate future generated sessions after edits. Preserve manual sessions, historical logs and active runs. Warn about newly excluded movements in saved plans before starting.
5. From My Plan, check equipment and warm-up, main and cooldown sections. Add, replace or reorder exercises, start, log repetitions and weight or time, rest, resume and finish. Keep partial sessions distinct in history.

## 3. Exercise assignment rules

| Input | Decision |
|---|---|
| Pause or uncertainty | Suppress automatic assignments including warm-up and cooldown. Explain how to review the choice. Never infer clearance from an empty note. |
| Days, location, equipment and structured restrictions | Use the current full-body or rotating split. Filter candidates for the selected setting and required gear. Keep restrictions conservative and identify them as experimental. Validate each phase independently. |
| Avoided and preferred movements | Exclusions always win. Apply them across aliases before ranking. Then prioritize selected muscles, preferred exercises, equipment style and goal. Use stable IDs to break ties. |
| Duration and experience | Use the existing time budget and level-based sets as a baseline. Show estimated duration. Review volume and progression rules with a qualified coach before introducing automatic load changes. |
| Benchmarks, training history, nutrition, sleep, stress and free text | The prototype stores these as context. It does not interpret medical notes or calculate loads from them. Future rules require a documented source, review date, tests and a visible explanation. |

**Acceptance example.** A user who selects home, no equipment, chest priority and push-ups as both liked and excluded must never receive push-ups or a bench press. If no chest movement qualifies, explain the gap. Do not silently relax the exclusions. Changing a preference must leave the last workout unchanged.

## 4. Catalog and offline delivery

- Preserve 73 active native entries, 20 native clips at 0.75× and Planfit playback at 1×. The default library is 73 + 648 video entries − 42 overlaps = 679. Keep the broader 1,124-row Planfit catalog opt-in. The build excludes native key 378. Never recycle it.
- Join [slug to video ID](../mobile/planfit.videos.json) to the HD manifest's string ID. For example, planfit:ab-wheel → 5011. Use src for the GIF and preview/{name}.webp for the poster. All 648 mapped IDs exist in the inventory. Quarantine the other 375 until classified. Verify movement, side, equipment, watermark and rights before promotion.
- The 614 full-HD and 409 HD loops total 11.82 GB at a reported 30 fps. Posters total 5.81 MB. Original local MP4 masters were absent. Compare repository MP4s first. Pilot 20 cleared loops using silent 720p MP4, 480p for low data and optional 1080p. Target p95 ≤2 MB at 720p. Keep a reversible, hashed media index and follow the [replacement procedure](video-replacement.md).
- Precache the shell, critical fonts, icons, catalog and instructions. Split embedded media out of the initial page. Load posters on demand and play only the selected clip. Cache complete responses, support byte ranges and verify playback in airplane mode. Start with 100 MB of evictable media plus 150 MB of user-selected downloads, both quota-aware. Show size, coverage, removal and repair controls. Cache cleanup must protect workout data.

## 5. Engineering and data ownership

Retain JS, CSS, Three.js, esbuild and Python. Separate the form, ranking rules, session state, persistence and reports into testable modules. Use IndexedDB through Dexie for transactions. Keep the current manifest identity, scope, standalone mode, icons and RTL language. Serve over HTTPS. Delay service worker updates during workouts.

| Record | Fields and relationship |
|---|---|
| User / Intake | ownerId, locale, zone, units, schemaVersion, answers, completedAt, revision. Separate optional private notes from planner inputs. |
| Exercise / Media | key, aliases, muscles, requiredGear, mode, instructionsFa. Each asset has sourceId, version, URL, hash, bytes and review state. |
| Workout / Item | ownerId, workoutId, revision, ordered items with phase, exerciseKey, sets, reps or seconds and rest. |
| Program / Enrollment | programVersion, week, weekday and workout revision. Enrollment adds owner, start date, skips and overrides. |
| Session / Set | Frozen plan, owner, local date, time zone, status, cursor and rest deadline. Each set has UUID, item, ordinal, repetitions, load or seconds and timestamp. |
| Outbox / Reminder | Operation ID, owner, entity, revision and retry time. Keep optional device subscriptions and quiet hours separate. |

- Import hamset1 and hamset-theme on the existing origin. Validate a backup, migrate once in a transaction and compare counts, active cursor and dates. Keep the original until verified. Offer export/import before any domain change.
- Commit a set and pending sync operation together. Recompute timers from deadlines after suspension. Retry on launch, reconnect, foreground and manual request. Use background sync when supported. Deduplicate retries by owner and operation ID. Merge independent sets and surface conflicting edits or deletions.
- Follow the [account design](account-sync.md) for optional Supabase email login and Postgres. Test owner-only row policies with two accounts and an anonymous visitor. Require explicit import, isolate account caches, keep private notes local by default and provide export and deletion. Never log answers in error reports.

## 6. Delivery plan

Engineering estimates for one experienced developer with part-time QA, design and coaching review. Weeks exclude licensing delays, full catalog review and store approval.

| Phase | Weeks | Work and release gate |
|---|---:|---|
| 1 · Profile and library | 3–4 | Port intake and tests into the complete mobile build. Test fresh, returning and interrupted registration, edits, empty results and exclusions. Verify 679 default entries, all 648 joins and 20 approved pilot clips. |
| 2 · Offline MVP | 4–6 | Ship durable logging, template editing, downloads and optional sync. Kill after set three and resume at four. Repeat migration and replay 100 writes twice with zero duplicates. Test isolation, export, deletion and recovery offline. |
| 3 · Programs and progress | 3–4 | Pilot one reviewed four-week program. Test skip, reschedule and substitutions. Reconcile weekly totals against timed, partial and loaded sessions across midnight. Show per-exercise trends and accessible tables. |
| 4 · Release quality | 2–3 | Test real Android and iPhone installation, upgrades, low storage, screen readers and RTL entry. Add opt-in reminders with quiet hours and revocation. Test refusal and rollback. Estimate store wrappers separately if requested. |

**Planning range:** 7–10 engineering weeks through MVP and 12–17 through phase 4. Defer wearables, recovery scores, injury programs, AI assessment and social challenges.

## 7. Release checks and decisions

- Run npm test in mobile/ plus browser tests. Target ≤500 KB compressed initial route, ≤3 MB installed core, mobile p75 LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1. Test offline reopening within 1.5 s on a mid-range phone. These are targets, not measurements.
- Test [Home Screen push](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) on supported iPhones and rehearse [storage eviction](https://webkit.org/blog/14403/updates-to-storage-policy/). Retain in-app reminders and recovery from export. Track anonymous completion, empty plans and sync failures only with appropriate consent.
- Product owner chooses hosting origin, account markets, data retention and launch coverage. Content owner clears media and names the exercise reviewer. Engineering verifies the published build separately from GitHub. Stop rollout for data loss, cross-account exposure or ignored exclusions. Revert the affected feature or media version without undoing user logs.
