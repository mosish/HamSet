# HamSet database

Both migrations are already applied to the shared test project. Never reset it. For a new environment apply them in filename order. Check the target, migration history and dry run first. Review narrowly scoped Auth changes separately. Do not push the full local config over hosted settings. The Persian OTP template is dormant.

Run isolation checks locally from the project root with Node 24, npm ci --prefix db-tools and node db-tools/verify.mjs. This creates an in-memory PGlite instance with a minimal Auth fixture. Never run the synthetic user fixture against the hosted database. It does not prove live JWT behavior.

The browser uses the public URL and publishable key only. RLS restricts each table to the authenticated owner. The current client stores one revision-checked snapshot in hamset_profiles. The other tables are reserved for Phase 2. Never copy health records into test fixtures or issues.
