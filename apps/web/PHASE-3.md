# Phase 3 — Foundation

**Owner status** HamSet is pre-launch with no real users. Version 19 is an
earlier test environment, not a public product release. This supersedes older
beta wording. Keep that environment unchanged. No main merge or deployment.
The owner is reserving full regression and device testing for a final phase.

## Current implementation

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
It does not measure maximal strength. Leaving the cycle removes the schedule
and its report, while retaining session history.

Final QA should cover held profiles, short time budgets, swaps, consent,
per-set timing, offline edits, export, rollback, matched session attribution,
device isolation, interrupted upgrades and both physical phone platforms.
Specialist content review remains open. No schema migration was applied.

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
