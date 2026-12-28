# Phase 1 · read-only library

This independent React + TypeScript + Vite preview does not load or modify profiles, register a service worker or replace mobile/. The phone test candidate remains 9e003e9. Physical Android and iPhone results are pending.

Use Node 24 and npm from apps/web. Run npm ci, npm test and npm run build. Run npm run dev for local development. With Playwright and its Chromium and WebKit binaries available, run node tests/browser.cjs after building. Set CHROME=1 to use installed Chrome. Emulation does not certify phones.

prepare.mjs reads the legacy app's labels and alias map without executing app.js. It joins them to existing Persian guides, preserves numeric and slug IDs and checks the 679 default entries. Keep the application and mobile/ in the same checkout. Replace this temporary adapter with shared structured catalog metadata before retiring the legacy app. The preview includes text instructions only.

The next migration gates are real-device signoff, typed planner parity, session and profile migration, recovery tests and separate offline caches. Do not serve the preview under the production service worker scope.
