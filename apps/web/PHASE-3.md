# Phase 3 pilot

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
