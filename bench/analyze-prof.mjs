// Summarize a V8 .cpuprofile: top functions by SELF time (sampling hit count).
// Usage: node analyze-prof.mjs tea.cpuprofile [topN]
import { readFileSync } from "node:fs";

const file = process.argv[2];
const topN = Number(process.argv[3] || 30);
const prof = JSON.parse(readFileSync(file, "utf8"));

// Per-sample interval (µs) → ms per hit. Total duration / sample count is a good proxy.
const totalUs = prof.endTime - prof.startTime;
const sampleCount = prof.samples.length;
const msPerHit = totalUs / sampleCount / 1000;

// node id → self hit count
const selfHits = new Map();
for (const id of prof.samples) selfHits.set(id, (selfHits.get(id) ?? 0) + 1);

// aggregate by function (name + file), summing self hits
const byFn = new Map();
for (const node of prof.nodes) {
  const hits = selfHits.get(node.id) ?? 0;
  if (!hits) continue;
  const f = node.callFrame;
  const fileName = (f.url || "").replace(/.*\/(packages-[^/]+\/[^?]+).*/, "$1").replace(/^file:\/\//, "");
  const key = `${f.functionName || "(anonymous)"}  @ ${fileName || "(native)"}`;
  byFn.set(key, (byFn.get(key) ?? 0) + hits);
}

// also bucket self-time by package/area
const byArea = new Map();
for (const [key, hits] of byFn) {
  let area = "(node/native/other)";
  const m = key.match(/packages-[^/]+\/[^/]+\/[^/]+\/([^/]+\/)?([\w.-]+)/);
  if (key.includes("packages-engine/core")) area = `core/${(key.match(/core\/dist\/([\w.-]+)/) || [])[1] || "?"}`;
  else if (key.includes("packages-presets")) area = "preset-standard";
  else if (/\/(native)/.test(key) || key.includes("(native)")) area = "(native)";
  byArea.set(area, (byArea.get(area) ?? 0) + hits);
}

const total = [...selfHits.values()].reduce((a, b) => a + b, 0);
const pct = (h) => `${((h / total) * 100).toFixed(1)}%`;
const ms = (h) => `${(h * msPerHit).toFixed(0)}ms`;

console.log(`samples=${sampleCount}  duration=${(totalUs / 1000).toFixed(0)}ms  ~${msPerHit.toFixed(3)}ms/hit\n`);

console.log(`── self-time by AREA ──`);
for (const [area, hits] of [...byArea].sort((a, b) => b[1] - a[1]).slice(0, 15)) {
  console.log(`  ${pct(hits).padStart(6)}  ${ms(hits).padStart(7)}  ${area}`);
}

console.log(`\n── top ${topN} functions by SELF time ──`);
for (const [key, hits] of [...byFn].sort((a, b) => b[1] - a[1]).slice(0, topN)) {
  console.log(`  ${pct(hits).padStart(6)}  ${ms(hits).padStart(7)}  ${key}`);
}
