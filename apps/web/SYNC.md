# Phase 2 device sync

The public test uses the existing owner-scoped hamset_profiles row. Its revision is the compare-and-swap guard for a batch. No database migration, privileged client or second write path is required. This supersedes the Phase 1 sync notes and the transport description in RECOVERY.md. The isolated recovery.ts rehearsal is not the production queue.

## Operation lifecycle

A confirmed local edit commits its UUID, parent, session and set identities where applicable, cursor, materialized work and pending queue together in IndexedDB. Guest data stays local. Existing Phase 1 users must confirm continued sync in the profile. New accounts opt in on review. The original Phase 0 file stays local. Work.syncMeta carries the versioned identity index and most recent 512 operation receipts. Full current state travels with each batch. Receipts are not additional workout rows. Session and set identities in the index survive receipt rotation.

The client checks the remote version before writing and filters updates by owner and revision. Local completion also compares the expected device state. A stale response cannot clear newer pending edits. A failed read never authorizes an insert. Focus, reconnect and polling retry while open. During playback a divergent remote state waits for exit. A closed browser does not deliver queued changes.

## Reconciliation

Merge profile fields, dates and reusable templates against the last acknowledged local anchor. Merge independent sessions by stable identity. Prefer a longer compatible log and avoid resurrecting completed runs. Phase 1 has no cross-device identity metadata. At initial adoption equal legacy rows match one occurrence at a time. There is no way to infer the origin of indistinguishable independent legacy entries with certainty.

When changes conflict, show the affected areas and require a preference against the observed remote revision. Archive both inputs on the resolving device before applying the decision. Incompatible versions of one session are not counted twice. For two distinct active sessions, the selected one remains active and logged work on the other becomes partial history. For a completed session with a divergent active branch the completed record stays in history and the conflicting branch remains in the local checkpoint. Review backups before clearing the device. Remote deletion requires confirmation before re-upload.

## Checks

Run node --test tests/*.test.mjs and node tests/devices.cjs with Playwright and the installed browser dependencies. The two-context test intercepts PostgREST, queues 100 changes, loses a successful response, retries, checks independent sessions and conflicts, and simulates deletion. Run the existing recovery, backup, browser and dashboard suites. Build with dummy public settings for tests/sync.cjs and rebuild with the intended settings before packaging.

Use controlled accounts on separate staging devices for live acceptance. Check expired sessions, concurrent edits, real owner isolation, offline cold start and storage pressure. Never use friends' records as fixtures. Avoid running the old build on another tab while upgrading. External backups remain necessary because clearing storage discards the device queue.

## Release 9 origin change

Sites now redirects the old affableheather3 hostname to the shahii-mostafa hostname. Storage is origin-specific. Keep the original installed app and browser data until verified. Synced accounts should first check their history on the new origin. Never import a second independently indexed copy on top of an already restored account.

For supervised support only, run node tests/rescue.cjs <output.js> with Playwright and esbuild available. Review the generated script before execution. On the owner's device use developer tools on the still-open original page or its offline installation, only with the profile owner's consent. Verify the old origin before running. The script reads a single profile by local or the owner's UUID, never requests a password, and downloads private unencrypted JSON on the device. Do not send the file to support. Verify the export using the new backup preview in a matching empty profile scope before confirming. Repeating the same export preserves generated identities for an unchanged record. If only the redirected origin is available, this script cannot access the old storage. Keep it intact for further recovery.
