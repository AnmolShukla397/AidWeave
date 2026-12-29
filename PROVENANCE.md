# Build provenance and AI assistance

Built on 30 November 2026. New work for AidWeave includes the network optimizer, stock/request/route editor, atlas, constraint review, exercise exports and tests. Example data is synthetic; no measured impact, customers, testimonials, operational access or competition award is asserted.

OpenAI Codex assisted with research, design, coding, debugging, tests and documentation. Keep this disclosure in competition submissions.

Reused pre-existing infrastructure: the author's HackathonStudio React account/profile/dialog/form primitives; Node HTTP/SQLite adapter; password/session/CSRF and ownership logic; build scaffolding; and portions of the integration/release harness. The original projects remain unchanged. These components are not claimed as newly invented for this competition.

Third-party dependencies are pinned in package.json and the portable registry lockfile. Fonts and bundled library notices are included. The initial Chillax draw was replaced through the type-redraw workflow because the official Fontshare license restricts redistribution. The replacement is Libre Franklin display and Source Serif 4 text, bundled under OFL. Paper/teal replaces the candy palette because stock records and route constraints should be legible as an exercise sheet.

[Google OR-Tools minimum-cost-flow explanation](https://developers.google.com/optimization/flow/mincostflow). Used as a reference for the problem formulation; the engine is original JavaScript and does not depend on OR-Tools.

No competitor source, protected branding or external customer data is included. This project is independently implemented, not a claim that its broad problem category has no existing solutions.
