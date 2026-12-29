const fail = (message) => {
  throw new Error(message);
};
const text = (s, label) =>
  typeof s === "string" && s.trim().length > 0 && s.trim().length <= 80
    ? s.trim()
    : fail(`${label}: use 1–80 characters.`);
const integer = (n, label, min = 0, max = 10000) =>
  Number.isSafeInteger(n) && n >= min && n <= max
    ? n
    : fail(`${label}: use an integer from ${min} to ${max}.`);
export function validate(input) {
  if (
    !input ||
    !Array.isArray(input.depots) ||
    !Array.isArray(input.centers) ||
    !Array.isArray(input.links)
  )
    fail("Provide depots, centers and links.");
  if (
    input.depots.length < 1 ||
    input.depots.length > 10 ||
    input.centers.length < 1 ||
    input.centers.length > 15 ||
    input.links.length > 60
  )
    fail("Use 1–10 depots, 1–15 centers and at most 60 links.");
  const ids = new Set();
  const id = (s) => {
    s = text(s, "ID");
    if (!/^[a-zA-Z0-9_-]+$/.test(s) || ids.has(s))
      fail("IDs must be unique letters, numbers, underscores or hyphens.");
    ids.add(s);
    return s;
  };
  const depots = input.depots.map((d) => ({
    id: id(d.id),
    name: text(d.name, "Depot name"),
    supply: integer(d.supply, "Stock"),
  }));
  const centers = input.centers.map((c) => ({
    id: id(c.id),
    name: text(c.name, "Center name"),
    demand: integer(c.demand, "Request"),
    priority: integer(c.priority, "Priority", 1, 3),
  }));
  if (
    depots.reduce((s, d) => s + d.supply, 0) > 10000 ||
    centers.reduce((s, c) => s + c.demand, 0) > 10000
  )
    fail("Total stock and total demand must each be at most 10,000 units.");
  const pairs = new Set();
  const links = input.links.map((l) => {
    if (
      !depots.some((d) => d.id === l.from) ||
      !centers.some((c) => c.id === l.to)
    )
      fail("Every route must connect an existing depot to an existing center.");
    if (pairs.has(l.from + "|" + l.to))
      fail("Use one route per depot–center pair.");
    pairs.add(l.from + "|" + l.to);
    if (typeof l.blocked !== "boolean")
      fail("Each route needs a boolean blocked value.");
    return {
      id: id(l.id),
      from: l.from,
      to: l.to,
      capacity: integer(l.capacity, "Route capacity"),
      distanceKm: integer(l.distanceKm, "Distance km", 0, 1000),
      blocked: l.blocked,
    };
  });
  return {
    unit: text(input.unit || "supply kits", "Unit"),
    depots,
    centers,
    links,
  };
}
export function allocate(input) {
  const config = validate(input),
    { depots, centers, links } = config;
  const totalSupply = depots.reduce((s, d) => s + d.supply, 0),
    totalDemand = centers.reduce((s, c) => s + c.demand, 0),
    bound = Math.min(totalSupply, totalDemand);
  const maxDistance = Math.max(0, ...links.map((l) => l.distanceKm)),
    distanceBudget = bound * maxDistance + 1;
  // With a fixed maximum flow, one tier-1 unit dominates all lower-tier and distance changes.
  const penalty = {
    1: 0,
    2: distanceBudget * (bound + 1),
    3: distanceBudget * (bound + 2),
  };
  const sink = 1 + depots.length + centers.length,
    graph = Array.from({ length: sink + 1 }, () => []);
  const edge = (a, b, cap, cost) => {
    const f = { to: b, rev: graph[b].length, cap, cost, initial: cap },
      r = { to: a, rev: graph[a].length, cap: 0, cost: -cost, initial: 0 };
    graph[a].push(f);
    graph[b].push(r);
    return f;
  };
  depots.forEach((d, i) => edge(0, i + 1, d.supply, 0));
  centers.forEach((c, i) =>
    edge(depots.length + 1 + i, sink, c.demand, penalty[c.priority]),
  );
  const routeEdges = links.map((l) =>
    edge(
      1 + depots.findIndex((d) => d.id === l.from),
      1 + depots.length + centers.findIndex((c) => c.id === l.to),
      l.blocked ? 0 : l.capacity,
      l.distanceKm,
    ),
  );
  let delivered = 0;
  while (true) {
    const dist = Array(graph.length).fill(Infinity),
      prev = Array(graph.length).fill(null);
    dist[0] = 0;
    for (let pass = 0; pass < graph.length - 1; pass++) {
      let changed = false;
      for (let u = 0; u < graph.length; u++)
        if (Number.isFinite(dist[u]))
          graph[u].forEach((e, j) => {
            if (e.cap > 0 && dist[u] + e.cost < dist[e.to]) {
              dist[e.to] = dist[u] + e.cost;
              prev[e.to] = [u, j];
              changed = true;
            }
          });
      if (!changed) break;
    }
    if (!prev[sink]) break;
    let amount = Infinity;
    for (let v = sink; v !== 0; ) {
      const [u, j] = prev[v];
      amount = Math.min(amount, graph[u][j].cap);
      v = u;
    }
    for (let v = sink; v !== 0; ) {
      const [u, j] = prev[v],
        e = graph[u][j];
      e.cap -= amount;
      graph[v][e.rev].cap += amount;
      v = u;
    }
    delivered += amount;
  }
  const routes = links.map((l, i) => ({
    ...l,
    allocated: routeEdges[i].initial - routeEdges[i].cap,
  }));
  const requests = centers.map((c) => {
    const fulfilled = routes
      .filter((l) => l.to === c.id)
      .reduce((s, l) => s + l.allocated, 0);
    return { ...c, fulfilled, unmet: c.demand - fulfilled };
  });
  const stock = depots.map((d) => {
    const used = routes
      .filter((l) => l.from === d.id)
      .reduce((s, l) => s + l.allocated, 0);
    return { ...d, used, remaining: d.supply - used };
  });
  return {
    config,
    totalSupply,
    totalDemand,
    delivered,
    unmet: totalDemand - delivered,
    coverage: totalDemand ? delivered / totalDemand : 1,
    unitDistance: routes.reduce((s, l) => s + l.allocated * l.distanceKm, 0),
    requests,
    stock,
    routes,
    method:
      "Maximum delivery, then tier 1, then tier 2, then minimum unit-km. Direct routes only; no vehicles or travel times.",
  };
}
const cell = (v) => {
  let s = String(v ?? "");
  if (/^\s*[=+@-]/.test(s)) s = "'" + s;
  return '"' + s.replaceAll('"', '""') + '"';
};
export function csv(report) {
  return [
    [
      "Depot",
      "Center",
      "Allocated " + report.config.unit,
      "Capacity",
      "Distance km",
      "Blocked",
    ],
    ...report.routes.map((l) => [
      report.stock.find((d) => d.id === l.from).name,
      report.requests.find((c) => c.id === l.to).name,
      l.allocated,
      l.capacity,
      l.distanceKm,
      l.blocked,
    ]),
  ]
    .map((r) => r.map(cell).join(","))
    .join("\r\n");
}
export function brief(r) {
  return `# Supply allocation exercise\n\nDelivered ${r.delivered} of ${r.totalDemand} ${r.config.unit}. Unmet: ${r.unmet}.\n\n${r.method}\n\n${r.requests.map((c) => `- ${c.name}: ${c.fulfilled}/${c.demand}; unmet ${c.unmet}; tier ${c.priority}`).join("\n")}\n\nInvented or user-entered assumptions. Not a live dispatch plan. Verify stock, access and needs locally.\n`;
}
export function sample() {
  return {
    unit: "supply kits",
    depots: [
      { id: "north", name: "North depot", supply: 210 },
      { id: "south", name: "South depot", supply: 160 },
      { id: "mobile", name: "Mobile stock", supply: 90 },
    ],
    centers: [
      { id: "ridge", name: "Ridge center", demand: 170, priority: 1 },
      { id: "river", name: "River center", demand: 150, priority: 1 },
      { id: "school", name: "School center", demand: 120, priority: 2 },
      { id: "hall", name: "Town hall", demand: 100, priority: 3 },
    ],
    links: [
      {
        id: "nr",
        from: "north",
        to: "ridge",
        capacity: 180,
        distanceKm: 12,
        blocked: false,
      },
      {
        id: "nv",
        from: "north",
        to: "river",
        capacity: 100,
        distanceKm: 24,
        blocked: false,
      },
      {
        id: "ns",
        from: "north",
        to: "school",
        capacity: 100,
        distanceKm: 18,
        blocked: false,
      },
      {
        id: "sv",
        from: "south",
        to: "river",
        capacity: 140,
        distanceKm: 8,
        blocked: false,
      },
      {
        id: "ss",
        from: "south",
        to: "school",
        capacity: 120,
        distanceKm: 14,
        blocked: false,
      },
      {
        id: "sh",
        from: "south",
        to: "hall",
        capacity: 100,
        distanceKm: 10,
        blocked: false,
      },
      {
        id: "mr",
        from: "mobile",
        to: "ridge",
        capacity: 80,
        distanceKm: 22,
        blocked: false,
      },
      {
        id: "mh",
        from: "mobile",
        to: "hall",
        capacity: 90,
        distanceKm: 16,
        blocked: false,
      },
    ],
  };
}
