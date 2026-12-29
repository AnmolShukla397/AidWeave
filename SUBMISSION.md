# AidWeave — submission draft

## Elevator pitch

Put finite supply, constrained routes and unmet requests in the same picture.

## Inspiration

AidWeave addresses a concrete planning gap in humanitarian preparedness & logistics. The goal is to make a change in assumptions visible and explainable, without pretending synthetic inputs are live field data.

## What it does

- Edit depots, requests, priority tiers, route capacity, integer distance and blocked routes.
- Inspect a live allocation atlas and block a connection to recalculate the saved exercise.
- See stock remaining, each request’s unmet units and per-route allocation.
- Export a route CSV, Markdown exercise brief and reusable JSON input.

In the invented example, 460 of 540 kits can be allocated. Blocking North → Ridge exposes a different delivery limit. These are calculated scenario outputs, not real-world impact measurements.

## How it was built

A capacity-constrained min-cost maximum-flow engine for a single supply type across direct depot-to-center routes. React provides the working interface; Node and SQLite save account-owned plans. The browser, API and CLI share the validated domain engine. A shipment-tag motif, depot-to-center atlas and constraint ledger. The live route comparison is the landing-page illustration. Button feedback uses a short route underline with a fixed hit area.

## Technical challenge and learning

The engine first maximizes total delivered units, then tier-1 fulfillment, then tier-2 fulfillment, then minimizes total unit-kilometers. A residual network and successive shortest augmenting paths allow earlier allocations to be rerouted. Bellman–Ford handles reverse edges with negative costs. Integer priority penalties exceed the entire possible distance budget and lower-tier trade-offs; configured bounds keep costs within safe integer limits.

Limits: 1–10 depots, 1–15 centers, 60 routes and 10,000 total stock/request units per side; distances are integer kilometers up to 1,000. The graph is a diagram, not a geographic map. The model excludes vehicles, travel times, live road data, multi-resource needs and field verification. Priority is entered by the user. This is an exercise planner, not an emergency dispatch service.

## Verification

Nine engine cases, including exhaustive enumeration of 80 small networks to verify the complete lexicographic objective, a residual-rerouting case, blocked routes, conservation and invalid input. The batch integration harness exercises authentication, ownership, CSRF rejection, concurrency, replay, imports, real browser actions, exports, persistent login and restart/session-expiry behavior. The release includes the evidence and runnable tests.

## Honest impact statement

This release has not been field-piloted. Proposed evaluation: ask target users to complete the same planning exercise with their current method and this prototype, compare time and errors, and record qualitative feedback. The app’s scenario outputs are not measured social, environmental or financial outcomes.

## Attribution and AI disclosure

OpenAI Codex assisted with implementation and verification. Pre-existing account, server, form and build infrastructure was adapted from the author's earlier projects. The project-specific engine and workflow are new. See PROVENANCE.md and third-party notices. Choose an event that permits this disclosed reuse and AI assistance.

## Demonstration

Use examples/plan.json or the isolated example workspace. qa/demo.mp4 is an actual local browser recording. DEMO-SCRIPT.md provides a narrated pitch outline. qa/workspace-1440.png and qa/public-1440.png show the running product.

## Publication status

Source and built artifacts are supplied in the release. No remote repository or video-hosting URL has been created or invented. Publish this app folder as its own repository, keep the attribution and license notices, and attach the real URL and hosted demo to the event entry. Registration and submission remain separate from local project completion.
