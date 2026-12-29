#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { allocate, csv, brief } from "./lib/engine.mjs";
const [file, format = "json", mode = "expected"] = process.argv.slice(2);
if (!file || file === "--help") {
  console.log("Usage: node dist/cli.mjs input.json [json|csv|md]");
  process.exit(file ? 0 : 2);
}
try {
  if (!"json|csv|md".split("|").includes(format))
    throw Error("Unsupported output format.");
  const raw = await readFile(file, "utf8");
  if (raw.length > 100000) throw Error("Input limit: 100 KB.");
  const parsed = JSON.parse(raw),
    report = allocate(parsed.input || parsed);
  let output = JSON.stringify(report, null, 2) + "\n";
  if (format === "csv") output = csv(report);
  if (format === "md") output = brief(report);
  process.stdout.write(output);
} catch (e) {
  console.error("aidweave: " + e.message);
  process.exitCode = 1;
}
