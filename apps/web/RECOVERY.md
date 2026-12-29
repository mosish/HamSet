# Phase 2 device backups

This branch is a candidate. Keep the public test pinned to Phase 1. Run node tests/backup.cjs and node tests/browser.cjs with Playwright, Chrome and WebKit. Build with prepared HD media for the second suite. Use synthetic profiles in a disposable context.

## Storage and migration

The validated Phase 1 record stays at the same owner key in hamset-preview-profile/profiles. On first open the candidate archives its exact original and adds a schema 2 identity index in one transaction. Array keys [ownerKey, milliseconds, uuid] separate archives from profile strings. Migration checks the complete expected value and verifies both writes before commit. No DB version upgrade or new server table is required. Existing Phase 0 import validation and original file download remain separate. The Phase 0 store is never opened.

Local saves commit the queue, cursor, sets and identities together. The index is local. Phase 1 cloud transport still uses answers and work excluding the original import. Incoming cloud replacements archive the previous device value. Independent devices may assign different IDs to the same historical entry. Restoring across those lineages can retain duplicates. Review counts before confirming. Avoid switching between old and new clients on one origin. Old clients cannot maintain the index.

## Recovery procedure

1. Open the backup section in the profile or the first signed-in onboarding step. Download the complete JSON to private storage outside the browser and verify it by opening the preview. Save a local checkpoint if needed. The JSON includes personal information and is unencrypted. The checksum catches accidental damage. It cannot authenticate the file. Only accept trusted files.
2. Select a file in the same account or guest mode, or choose a saved local version. Each export contains one working snapshot, excluding other checkpoints, credentials and media. Guest profiles share the guest scope. Review counts and cursor. Cancel to leave storage unchanged.
3. Confirmation preserves local history by ID and retains local-only plans. Incoming answers and same-date plans win. Different active runs, conflicting logs or reused IDs block recovery. A newly imported running session pauses at capture time. Restoring from a device checkpoint follows the same rules. A stale preview, failed write or failed verification aborts the transaction. Reopen after refreshing if another tab wrote changes.
4. After restore verify the profile, plan order, history, weights and resume position before explicitly opting into sync. The previous working record is available as another local checkpoint. Export both versions before conflict resolution. If startup fails, save the raw diagnostic copy when available. It is not a portable backup. Preserve the origin and use a forward fix.
5. Checkpoints accumulate on device. Clearing site storage, browser eviction or confirmed local profile removal also removes local backups. External downloads survive. Local removal leaves other owners and the remote snapshot alone.

Physical device termination, storage eviction, upgrades, forward clock jumps, staging owner isolation and production consent remain release gates. Do not run destructive tests on shared accounts.

## Isolated outbox rehearsal

Run node tests/recovery.cjs from apps/web with Playwright available and CHROME=1 for installed Chrome. The test bundles TypeScript with esbuild from the Vite installation and uses an isolated browser context, synthetic data and a mocked remote read.

The separate recovery.ts command queue remains disconnected from the application. Pass a validated device record, an owner key (local or user:<id>) and catalog keys to stage. The rehearsal database keeps a frozen source value and a working copy together. A changed source blocks restaging. Discard only the disposable test context to roll back. Never treat this as rollback after a live cutover.

Template items follow before, ids and after in order. Session queue and log identities follow their respective arrays. Historical queues are unknown. Commands use a parent token for compare-and-swap. Retrying a committed command rejects the stale parent. Only a matching head acknowledgment dequeues work. The embedded version 1 revision belongs to the source snapshot. Never submit the copy to the snapshot client.
