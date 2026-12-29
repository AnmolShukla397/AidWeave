# Local verification — 30 November 2026

- Project-specific domain cases pass (see tests/engine.test.mjs); batch total is 32 named tests, including 80 exhaustive tiny supply networks and 100 water-balance traces.
- Authentication, owner isolation, CSRF rejection, invalid input, server-side recalculation, idempotency, concurrent edits, exports and re-login passed in the batch API harness (15 groups).
- Real Chrome workflow: public comparison, isolated example, saved edits, downloaded CSV, profile, signup, JSON import, record creation, reload and re-login.
- Public and authenticated screenshots captured at 1440, 768 and 390 pixels, without page-wide horizontal overflow; reduced-motion phone state captured.
- Stable button hover targets, native cursor and visible keyboard focus checked. Rill additionally verifies visible shader movement, offscreen pause, static reduced motion and a working no-WebGL fallback.
- Source installs and builds passed from empty temporary directories using portable registry lockfiles. Local node_modules symlinks are excluded from the release.
- Prebuilt API and CLI run without installed dependencies. Restart persistence, session expiry, re-login and graceful shutdown passed.
- qa/demo.mp4 is an actual, un-narrated browser recording; duration and codec verified with ffprobe. No submission or hosted video is claimed.

The public design inspector reports no FAIL findings with a documented few-pictures exception. Workspace findings and remaining warnings are retained in qa. The unequal-height calendar/receipt finding is intentional: the daily receipt is shorter than the month and remains its natural height. Browser checks ran on local Chrome/macOS, not every browser/device. No external security audit or field pilot has been performed.
