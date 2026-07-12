import clsx from "clsx";
import { createMerger } from "../packages-engine/merge/dist/index.js";
import { cn } from "../packages-presets/preset-standard/dist/merge.js";
import { conflicts } from "../packages-presets/preset-standard/src/conflicts.ts";
import { standardMergePlugin } from "../packages-presets/preset-standard/src/merge-plugin.ts";

const cnCold = createMerger({ conflicts, plugins: [standardMergePlugin], cache: false });

const BASE = "inline-flex align-items:center p:4 px:6 m:2 bg-color:slate-100 text-color:slate-900 rounded:2x border-width:1 gap:2";
const OVERRIDES = ["p:8 bg-color:blue-600 text-color:white", "px:8 m:4 rounded:3x", "flex bg-color:red-500", "p:2 gap:4 border-width:2", "hidden"];
const N = 20_000;
const corpus = Array.from({ length: N }, (_, i) => `${OVERRIDES[i % OVERRIDES.length]} m:${i % 13}`);

function bench(label, fn) {
  for (let i = 0; i < 2000; i++) fn(i % corpus.length);
  const iters = 300_000;
  const t0 = performance.now();
  for (let i = 0; i < iters; i++) fn(i % corpus.length);
  const ms = performance.now() - t0;
  const ops = (iters / ms) * 1000;
  console.log(`  ${label.padEnd(26)} ${(ops / 1e6).toFixed(2).padStart(6)} M ops/s   ${((ms / iters) * 1e6).toFixed(0).padStart(4)} ns/op`);
  return ops;
}

console.log("class-merge bench (base + override; N=20k distinct overrides)\n");
bench("clsx (concat only)", (i) => clsx(BASE, corpus[i]));
const coldOps = bench("cn cold (cache off)", (i) => cnCold(BASE, corpus[i]));
const hotOps = bench("cn hot (repeat 1 input)", () => cn(BASE, corpus[0]));

console.log(`\n  clsx is concat-only (does no merging) — the floor.`);
console.log(`  cache amortization: hot is ${(hotOps / coldOps).toFixed(0)}× faster than cold (cold ${(1e9 / coldOps).toFixed(0)} ns → hot ${(1e9 / hotOps).toFixed(0)} ns/op).`);

let mismatch = 0;
for (let i = 0; i < N; i++) {
  const a = cn(BASE, corpus[i]);
  const b = cnCold(BASE, corpus[i]);
  if (a !== b || a !== cn(BASE, corpus[i])) mismatch++;
}
console.log(`  0-mismatch over ${N} inputs: ${mismatch === 0 ? "OK (0)" : `FAIL (${mismatch})`}`);
