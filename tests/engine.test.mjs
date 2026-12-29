import test from "node:test";
import assert from "node:assert/strict";
import { allocate, sample, csv, brief } from "../lib/engine.mjs";
test("all supplied units reconcile at depots, centers and routes", () => {
  const r = allocate(sample());
  assert.equal(r.delivered, 460);
  assert.equal(r.unmet, 80);
  for (const d of r.stock) assert.equal(d.used + d.remaining, d.supply);
  for (const c of r.requests) assert.equal(c.fulfilled + c.unmet, c.demand);
  assert.equal(
    r.routes.reduce((s, l) => s + l.allocated, 0),
    r.delivered,
  );
});
test("tier 1 is filled before tier 2 and 3", () => {
  const r = allocate(sample());
  assert(
    r.requests.filter((c) => c.priority === 1).every((c) => c.unmet === 0),
  );
  assert.equal(r.requests.find((c) => c.id === "school").unmet, 0);
});
test("blocked links carry no stock and never change the saved source object", () => {
  const s = sample();
  s.links[0].blocked = true;
  const before = JSON.stringify(s),
    r = allocate(s);
  assert.equal(r.routes[0].allocated, 0);
  assert.equal(JSON.stringify(s), before);
  assert(r.requests.find((c) => c.id === "ridge").unmet > 0);
});
test("no routes and zero requests are valid empty cases", () => {
  const s = sample();
  s.links = [];
  assert.equal(allocate(s).delivered, 0);
  s.centers.forEach((c) => (c.demand = 0));
  assert.equal(allocate(s).coverage, 1);
});
test("residual edges undo a greedy route to achieve maximum flow", () => {
  const r = allocate({
    unit: "kits",
    depots: [
      { id: "a", name: "A", supply: 1 },
      { id: "b", name: "B", supply: 1 },
    ],
    centers: [
      { id: "x", name: "X", demand: 1, priority: 1 },
      { id: "y", name: "Y", demand: 1, priority: 1 },
    ],
    links: [
      {
        id: "ax",
        from: "a",
        to: "x",
        capacity: 1,
        distanceKm: 1,
        blocked: false,
      },
      {
        id: "ay",
        from: "a",
        to: "y",
        capacity: 1,
        distanceKm: 2,
        blocked: false,
      },
      {
        id: "bx",
        from: "b",
        to: "x",
        capacity: 1,
        distanceKm: 2,
        blocked: false,
      },
    ],
  });
  assert.equal(r.delivered, 2);
  assert.equal(r.routes[0].allocated, 0);
});
test("same tier uses lower total unit-distance", () => {
  const s = sample();
  s.depots = [s.depots[0]];
  s.depots[0].supply = 1;
  s.centers.forEach((c) => (c.priority = 1));
  s.links = s.links.filter((l) => l.from === "north");
  const r = allocate(s);
  assert.equal(r.routes[0].allocated, 1);
});
test("integer bounds, duplicate IDs, duplicate routes and broken references reject", () => {
  for (const mutate of [
    (s) => (s.depots[0].supply = -1),
    (s) => (s.depots[0].supply = 1.2),
    (s) => (s.depots[0].id = s.centers[0].id),
    (s) => s.links.push({ ...s.links[0], id: "duplicate" }),
    (s) => (s.links[0].to = "missing"),
    (s) => (s.links[0].blocked = "false"),
    (s) => (s.links[0].distanceKm = 1001),
    (s) => s.depots.forEach((d) => (d.supply = 10000)),
  ]) {
    const s = sample();
    mutate(s);
    assert.throws(() => allocate(s));
  }
});
test("priority lexicographic objective agrees with exhaustive enumeration in 80 tiny networks", () => {
  let seed = 714;
  const rand = (n) => {
    seed = (seed * 16807) % 2147483647;
    return seed % n;
  };
  for (let k = 0; k < 80; k++) {
    const s = {
      unit: "kits",
      depots: [
        { id: "a", name: "A", supply: rand(3) },
        { id: "b", name: "B", supply: rand(3) },
      ],
      centers: [
        { id: "x", name: "X", demand: rand(3), priority: 1 + rand(3) },
        { id: "y", name: "Y", demand: rand(3), priority: 1 + rand(3) },
        { id: "z", name: "Z", demand: rand(3), priority: 1 + rand(3) },
      ],
      links: [],
    };
    for (const d of s.depots)
      for (const c of s.centers)
        s.links.push({
          id: d.id + c.id,
          from: d.id,
          to: c.id,
          capacity: rand(3),
          distanceKm: rand(6),
          blocked: rand(8) === 0,
        });
    const score = (a) => [
      -a.reduce((x, y) => x + y, 0),
      -s.links.reduce(
        (v, l, i) =>
          v + (s.centers.find((c) => c.id === l.to).priority === 1 ? a[i] : 0),
        0,
      ),
      -s.links.reduce(
        (v, l, i) =>
          v + (s.centers.find((c) => c.id === l.to).priority === 2 ? a[i] : 0),
        0,
      ),
      s.links.reduce((v, l, i) => v + a[i] * l.distanceKm, 0),
    ];
    const less = (a, b) => {
      for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i];
      return false;
    };
    let best = null;
    function enumerate(a = []) {
      if (a.length === s.links.length) {
        if (
          s.depots.some(
            (d) =>
              s.links.reduce((v, l, i) => v + (l.from === d.id ? a[i] : 0), 0) >
              d.supply,
          ) ||
          s.centers.some(
            (c) =>
              s.links.reduce((v, l, i) => v + (l.to === c.id ? a[i] : 0), 0) >
              c.demand,
          )
        )
          return;
        const value = score(a);
        if (!best || less(value, best)) best = value;
        return;
      }
      const l = s.links[a.length];
      for (let n = 0; n <= (l.blocked ? 0 : l.capacity); n++)
        enumerate([...a, n]);
    }
    enumerate();
    const r = allocate(s);
    assert.deepEqual(score(r.routes.map((l) => l.allocated)), best);
  }
});
test("exports contain actual results and spreadsheet-like labels are neutralized", () => {
  const s = sample();
  s.depots[0].name = "=SUM(A1)";
  const r = allocate(s);
  assert(csv(r).includes("'=SUM(A1)"));
  assert(brief(r).includes("Delivered 460"));
});
