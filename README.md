# AidWeave

Put finite supply, constrained routes and unmet requests in the same picture.

**Field:** Humanitarian preparedness & logistics. A capacity-constrained min-cost maximum-flow engine for a single supply type across direct depot-to-center routes.

![Working interface](qa/workspace-1440.png)

## Run the complete prebuilt project

Install **Node.js 24 or newer**. From this folder:

```sh
node server/dev.mjs
```

Open [http://localhost:9601](http://localhost:9601). No npm install, API key, Python environment or paid service is needed for the included build. Select the working example or create an account. New accounts start empty. Account data and plans persist in `.data/workspace.sqlite3`; retain this directory between runs. The sample account is isolated and cannot be recovered after signing out.

## Develop from source

```sh
npm ci
npm test
npm run build
npm start
```

After source edits run `npm run build` again; the running local server reloads its built module. Stop with Ctrl+C. For another port: `PORT=9801 npm start` on macOS/Linux, or set `PORT` in your shell. `APP_DB` can select a SQLite file outside the project for local operations.

## Working features

- Edit depots, requests, priority tiers, route capacity, integer distance and blocked routes.
- Inspect a live allocation atlas and block a connection to recalculate the saved exercise.
- See stock remaining, each request’s unmet units and per-route allocation.
- Export a route CSV, Markdown exercise brief and reusable JSON input.
- Persistent email/password accounts, profile editing, per-account plan ownership, session expiry handling and sign-out inside the profile.
- Version-conflict rejection and idempotent saved mutations, assumption notes, input validation, empty/error/loading states and keyboard-accessible dialogs.
- Responsive layouts, native cursor, fixed hover targets, visible focus and reduced-motion handling.

## Model and limits

The engine first maximizes total delivered units, then tier-1 fulfillment, then tier-2 fulfillment, then minimizes total unit-kilometers. A residual network and successive shortest augmenting paths allow earlier allocations to be rerouted. Bellman–Ford handles reverse edges with negative costs. Integer priority penalties exceed the entire possible distance budget and lower-tier trade-offs; configured bounds keep costs within safe integer limits.

Limits: 1–10 depots, 1–15 centers, 60 routes and 10,000 total stock/request units per side; distances are integer kilometers up to 1,000. The graph is a diagram, not a geographic map. The model excludes vehicles, travel times, live road data, multi-resource needs and field verification. Priority is entered by the user. This is an exercise planner, not an emergency dispatch service.

## Command-line workflow

The bundled CLI has no installed-package dependency:

```sh
node dist/cli.mjs examples/plan.json
node dist/cli.mjs examples/plan.json csv > routes.csv
node dist/cli.mjs examples/plan.json md > exercise.md
```

Input is a plain configuration or an object with an `input` property. Reports go to stdout, errors to stderr. Exit codes: 0 success/help, 1 invalid input/file/format, 2 missing input. `examples/plan.json` is synthetic and works in the UI import. The CSV export names units explicitly.

## Stack and structure

React 19 + esbuild, native CSS transitions, a Node HTTP adapter, Web Crypto authentication and SQLite persistence. The interface does not require WebGL or a 3D runtime.

- `lib/engine.mjs`: pure validated model and domain exports.
- `domain.mjs`: server-side validation, record actions and demo creation.
- `web/`: product-specific interface plus reused auth/form primitives.
- `server/`: owner checks, CSRF/session logic and local SQLite HTTP adapter.
- `scripts/build.mjs`: builds the browser, embedded server assets and standalone CLI.
- `tests/engine.test.mjs`: Nine engine cases, including exhaustive enumeration of 80 small networks to verify the complete lexicographic objective, a residual-rerouting case, blocked routes, conservation and invalid input.
- `dist/`: complete prebuilt browser/API/CLI distribution.
- `qa/`: desktop/tablet/phone screenshots, motion evidence and recorded demo.

The browser and server use the same domain engine. Saved reports are recalculated on the server from validated input, rather than trusting a client-supplied result. See [SECURITY.md](SECURITY.md), [PROVENANCE.md](PROVENANCE.md), [DESIGN.md](DESIGN.md) and [SUBMISSION.md](SUBMISSION.md).

## Evidence and references

In the invented example, 460 of 540 kits can be allocated. Blocking North → Ridge exposes a different delivery limit. These are calculated scenario outputs, not real-world impact measurements.

[Google OR-Tools minimum-cost-flow explanation](https://developers.google.com/optimization/flow/mincostflow). Used as a reference for the problem formulation; the engine is original JavaScript and does not depend on OR-Tools.

This is a complete local hackathon prototype, not a managed public service. No public GitHub repository, cloud deployment or hackathon entry is created by this archive. Code is MIT; font and bundled dependency licenses are retained separately.

## Repository

[GitHub source](https://github.com/AnmolShukla397/AidWeave). Source, reproducible examples, tests and a runnable prebuilt distribution are included.
