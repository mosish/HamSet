# HamSet Phase 3 — current status

The owner authorized the Phase 3 merge into main and the existing device test update. Start from the latest verified GitHub tip. Read [Phase 3 QA](apps/web/PHASE-3-QA.md) and [Foundation](apps/web/PHASE-3.md) first. Preserve divergent local worktrees. The notes below record the original transition from Phase 2.

## Historical starting instructions

Respond to the owner in Persian. Keep contributor documentation and commits in English. Phase 2 closed at public beta v19.

1. Read [the full Phase 3 handoff](docs/PHASE-3-HANDOFF.md), [Phase 2 QA](apps/web/PHASE-2-QA.md) and [program editor notes](apps/web/TEMPLATES.md). In the original workspace also read HamSet-implementation-plan.md alongside this file. The handoff includes the Phase 3 scope for fresh clones.
2. Use [mosish/HamSet, phase-2/recovery](https://github.com/mosish/HamSet/tree/phase-2/recovery). The [v19 application commit](https://github.com/mosish/HamSet/commit/41187dbc139abe1d5b814f250752d5471e5599ec) is `41187dbc139abe1d5b814f250752d5471e5599ec`. The following documentation commit contains this guide. Start from the latest verified branch tip including the documentation, not the older Phase 1 branch, the hosting repository or an unrelated outer Git worktree.
3. Before editing, fetch the branch, verify that the v19 commit is an ancestor, inspect later changes and compare any local edits. In the original workspace the application source is under phase0-clean/apps/web. The outer Git repository is separate. Use a separate application clone or verified app worktree. Preserve both sides of any divergence. Create phase-3/programs-progress from the verified tip if it does not exist, otherwise inspect and resume it. Never reset, clean or overwrite the original workspace.
4. Keep the [public beta](https://hamset-device-test-9e003e9.shahii-mostafa.chatgpt.site/media/) running. Preserve Persian RTL, offline media, history, open sessions, equipment, recovery, consent and sync. Use isolated synthetic data. Run the baseline checks before changing behavior. No production migration, main merge or new deployment without owner authorization.
5. Start with a gap review and failing tests for the four-week pilot, skip, reschedule and substitutions. Keep at most four future sessions visible. Follow the handoff for acceptance criteria and outstanding physical-device checks.