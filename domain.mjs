import { string, demand } from "./server/core.mjs";
import { allocate, sample } from "./lib/engine.mjs";
const run = (input) => {
  try {
    const report = allocate(input);
    return { input: report.config, report };
  } catch (e) {
    demand(false, e.message);
  }
};
export default {
  id: "aidweave",
  kind: "supply-exercise",
  validate(d) {
    return {
      title: string(d.title, "Plan title", 100),
      ...run(d.input),
      note: "",
      requests: [],
    };
  },
  act(r, d) {
    const n = structuredClone(r);
    if (d.action === "calculate") Object.assign(n, run(d.input));
    else if (d.action === "note")
      n.note = string(d.note, "Assumptions note", 3000, false);
    else demand(false, "Unknown plan action.");
    return n;
  },
  columns: [
    { label: "Plan", value: (r) => r.title },
    { label: "Updated", value: (r) => r.updatedAt || "" },
  ],
  samples() {
    return [
      {
        title: "Preparedness exercise · invented inputs",
        ...run(sample()),
        note: "Synthetic demonstration. Replace these assumptions with your own inputs.",
        requests: [],
      },
    ];
  },
};
