# Phase 1 · React library and planner foundation

HD clips autoplay muted and loop. Tap the video to pause or resume. HamSet stills cover unavailable clips. The 360° viewer is disabled. Change models in mobile/display.json and rebuild to restore it.

This is a separate Persian RTL preview. It leaves Phase 0 storage, phone testing and production alone. Serve from its own HTTPS origin or localhost. Do not install over the existing app. The current UI is a read-only library. The planner is tested independently and has no profile or session writes.

## Build

Use Node 24 and npm. Prepare the media in mobile/ as described in [the HD guide](../../docs/hd-library.md), or extract the full Phase 0 deployment ZIP outside the repository and copy its media/hd and media/hamset-hd directories into mobile/. Keep original GIF masters outside Git.

From apps/web run npm ci, npm test, npm run build and npm run preview. Set REQUIRE_HD=1 before the build to fail on missing media. Without these assets a developer can still run the guides and native illustrations. The build adapter reads the legacy labels and aliases, copies the selected streams and posters, and reuses the original motion equations and renderer. Do not edit generated modules directly.

## Scope and checks

- 715 default entries and 440 additional guides. 702 entries reference 691 distinct HD assets after existing overrides. The React port intentionally inherits current mappings. Reported movement mismatches are deferred. When enabled, native models have drag, turn, pause and reduced-motion support. WebGL failures fall back to the existing two-dimensional demonstration.
- The installed preview caches the shell, guides, posters and 20 selected animations. The default build omits Three.js. Uncached streams require internet. The worker only cleans up this preview's cache namespace.
- With Playwright, Chrome and WebKit on the test machine, set CHROME=1 for installed Chrome. Run node tests/browser.cjs after building. Mobile emulation covers HD playback, guide navigation, filters, alternatives and range responses. Chrome also checks offline reload. Real phones remain a separate gate.
- Run node --experimental-strip-types tests/parity.mjs with a prepared mobile/index.html. The harness compares generated sessions for 60 fixture profiles across seven days. It uses an isolated browser with no real user data. Equal output does not establish clinical suitability.
- Next work includes profile and questionnaire integration, safe storage migration and the session player. Keep the legacy build available until the new client passes the complete recovery suite.
