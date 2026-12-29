# Phase 2 recovery rehearsal

Run node tests/recovery.cjs from apps/web with Playwright available and CHROME=1 for installed Chrome. The test bundles TypeScript with esbuild from the Vite installation and uses an isolated browser context, synthetic data and a mocked remote read.

The application still reads Phase 1. No startup migration, upload or database change is enabled. Pass a validated device record, an owner key (local or user:<id>) and catalog keys to stage. The rehearsal database keeps a frozen source value and a working copy together. A changed source blocks restaging. Discard only the disposable test context to roll back. Never treat this as rollback after a live cutover.

Template items follow before, ids and after in order. Session queue and log identities follow their respective arrays. Historical queues are unknown. Commands use a parent token for compare-and-swap. Retrying a committed command rejects the stale parent. Only a matching head acknowledgment dequeues work. The embedded version 1 revision belongs to the source snapshot. Never submit the copy to the snapshot client.

Still required before cutover: validated full export and restore, reconciliation after source edits, device termination and eviction tests, forward clock jumps, real-device feedback, consent and staging server replay with owner isolation. Local replay rejection does not establish server idempotency. Record build, OS, browser, installed mode and observed behavior without personal details.
