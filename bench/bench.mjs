// TeaCSS vs Tailwind v4 — performance + output-size benchmark.
//
// Fairness protocol (see README.md):
//  - utilities only, no preflight/reset on either side.
//  - both fed the SAME logical utility set (no file scanning) — isolates generation.
//  - only pairs that BOTH tools emit a rule for are compared (validated below).
//  - size: both raw outputs go through the SAME real minifier (lightningcss) + gzip.
//  - perf: "cold" = fresh engine instance each run (setup + generate), median of K.
//
// Run:  cd bench && bun run bench.mjs
import { gzipSync } from "node:zlib";
import { compile } from "@tailwindcss/node";
import { transform } from "lightningcss";
// Built dist (NOT src) — fair vs Tailwind's compiled dist. Run `bun run build` at repo root first.
import { createGenerator } from "../packages-engine/core/dist/index.js";
import { presetStandard } from "../packages-presets/preset-standard/dist/index.js";

// ── corpus: matched (tailwind, teacss) utility pairs from family templates ──────
const COLORS = ["slate", "gray", "red", "orange", "amber", "yellow", "green", "emerald", "teal", "cyan", "blue", "indigo", "violet", "purple", "pink", "rose"];
const STEPS = [100, 200, 300, 400, 500, 600, 700, 800, 900];
const SP = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72, 80, 96];
const FRAC = ["1/2", "1/3", "2/3", "1/4", "3/4", "full"];

const pairs = [];
const add = (tw, tea, family) => pairs.push({ tw, tea, family });

// spacing / sizing scale — TW `x-n` ↔ TeaCSS `x:n` (prefix usually identical)
for (const p of ["p", "px", "py", "pt", "pr", "pb", "pl", "m", "mx", "my", "mt", "mr", "mb", "ml", "gap", "gap-x", "gap-y"]) for (const n of SP) add(`${p}-${n}`, `${p}:${n}`, "spacing");
for (const p of ["w", "h", "min-w", "max-w", "min-h", "max-h"]) for (const n of SP) add(`${p}-${n}`, `${p}:${n}`, "sizing");
for (const p of ["w", "h"]) for (const f of FRAC) add(`${p}-${f}`, `${p}:${f}`, "sizing");

// colors — TW `bg-c-s` ↔ TeaCSS `bg-color:c-s`
for (const [tw, tea] of [
  ["bg", "bg-color"],
  ["text", "text-color"],
  ["border", "border-color"],
])
  for (const c of COLORS) for (const s of STEPS) add(`${tw}-${c}-${s}`, `${tea}:${c}-${s}`, "color");

// bare keywords — same token on both sides
for (const k of ["flex", "grid", "block", "inline", "inline-block", "inline-flex", "inline-grid", "hidden", "contents", "flow-root", "table", "absolute", "relative", "fixed", "sticky", "static", "italic", "underline", "uppercase", "lowercase", "capitalize", "truncate"]) add(k, k, "keyword");

// alignment / flex — TW short ↔ TeaCSS property:value (both emit; bytes differ by vocabulary)
for (const v of ["start", "end", "center", "between", "around", "evenly"]) add(`justify-${v}`, `justify-content:${v}`, "align");
for (const v of ["start", "end", "center", "stretch", "baseline"]) add(`items-${v}`, `align-items:${v}`, "align");
for (const v of ["auto", "1", "2", "3", "4", "none"]) add(`grow-${v === "1" ? "" : v}`.replace(/-$/, ""), `flex-grow:${v}`, "align");

// radius / opacity / z — common scales
for (const v of ["sm", "md", "lg", "xl", "2xl", "3xl", "full"]) add(`rounded-${v}`, `radius:${v}`, "misc");
for (const v of [0, 5, 10, 20, 25, 50, 75, 90, 100]) add(`opacity-${v}`, `opacity:${v}`, "misc");
for (const v of [0, 10, 20, 30, 40, 50]) add(`z-${v}`, `z:${v}`, "misc");

// ── helpers ────────────────────────────────────────────────────────────────────
const escSel = (cls) => `.${cls.replace(/[^a-zA-Z0-9_-]/g, (c) => `\\${c}`)}`;
const TW_INPUT = `@import "tailwindcss/theme.css";\n@import "tailwindcss/utilities.css";`;

const newTea = () => createGenerator({ presets: [presetStandard()] });
const newTw = () => compile(TW_INPUT, { base: import.meta.dir, onDependency() {} });

function minBytes(css) {
  const { code } = transform({ filename: "x.css", code: Buffer.from(css), minify: true });
  return { min: code.length, gzip: gzipSync(code).length };
}

async function timeMedianAsync(fn, { runs = 7, warmup = 2 } = {}) {
  const ts = [];
  for (let i = 0; i < warmup + runs; i++) {
    const t0 = performance.now();
    await fn();
    const dt = performance.now() - t0;
    if (i >= warmup) ts.push(dt);
  }
  ts.sort((a, b) => a - b);
  return ts[ts.length >> 1];
}
const ms = (n) => `${n.toFixed(1)}ms`;
const kb = (n) => `${(n / 1024).toFixed(1)}KB`;
const pad = (s, n) => String(s).padEnd(n);

// ── 1. validate corpus: keep only pairs BOTH tools emit a rule for ──────────────
console.log(`corpus: ${pairs.length} candidate pairs`);
const g = await newTea();
const teaAllCss = (
  await g.generate(
    pairs.map((p) => p.tea),
    { preflights: false },
  )
).css;
const twCompiler = await newTw();
const twAllCss = twCompiler.build(pairs.map((p) => p.tw));

const valid = pairs.filter((p) => teaAllCss.includes(escSel(p.tea)) && twAllCss.includes(escSel(p.tw)));
const dropped = pairs.length - valid.length;
console.log(`validated: ${valid.length} pairs emit on BOTH tools (dropped ${dropped} unmatched)\n`);

// ── 2. performance: cold (fresh instance + generate), median over N sweep ───────
const Ns = [200, 1000, valid.length].filter((n, i, a) => n <= valid.length && a.indexOf(n) === i);
console.log("PERFORMANCE — cold build (fresh engine + generate N utils), median of 7\n");
console.log(`  ${pad("N", 7)}${pad("TeaCSS", 12)}${pad("Tailwind", 12)}ratio`);
for (const N of Ns) {
  const tea = valid.slice(0, N).map((p) => p.tea);
  const tw = valid.slice(0, N).map((p) => p.tw);
  const tTea = await timeMedianAsync(async () => {
    const gg = await newTea();
    await gg.generate(tea, { preflights: false });
  });
  const tTw = await timeMedianAsync(async () => {
    const c = await newTw();
    c.build(tw);
  });
  console.log(`  ${pad(N, 7)}${pad(ms(tTea), 12)}${pad(ms(tTw), 12)}${(tTea / tTw).toFixed(2)}x`);
}

// setup-only (one-time config/theme parse) — the rest of cold-total is generation.
const teaFull = valid.map((p) => p.tea);
const twFull = valid.map((p) => p.tw);
const tTeaSetup = await timeMedianAsync(async () => await newTea());
const tTwSetup = await timeMedianAsync(async () => await newTw());
console.log(`\n  setup-only (one-time config/theme parse): TeaCSS ${ms(tTeaSetup)}  ·  Tailwind ${ms(tTwSetup)}`);
console.log(`  → generation ≈ cold-total − setup. (Both engines cache within an instance, so repeated warm builds of the same set measure cache hits, not work — omitted.)`);

// ── 3. output size: same minifier (lightningcss) + gzip, utilities-only ─────────
const teaCss = (await (await newTea()).generate(teaFull, { preflights: false })).css;
const twCss = await newTw().then((c) => c.build(twFull));
const teaSz = minBytes(teaCss);
const twSz = minBytes(twCss);
console.log(`\nOUTPUT SIZE — ${valid.length} utilities, utilities-only, lightningcss-minified\n`);
console.log(`  ${pad("", 10)}${pad("raw", 11)}${pad("min", 11)}${pad("gzip", 11)}`);
console.log(`  ${pad("TeaCSS", 10)}${pad(kb(teaCss.length), 11)}${pad(kb(teaSz.min), 11)}${pad(kb(teaSz.gzip), 11)}`);
console.log(`  ${pad("Tailwind", 10)}${pad(kb(twCss.length), 11)}${pad(kb(twSz.min), 11)}${pad(kb(twSz.gzip), 11)}`);
console.log(`  ${pad("ratio", 10)}${pad("", 11)}${pad(`${(teaSz.min / twSz.min).toFixed(2)}x`, 11)}${pad(`${(teaSz.gzip / twSz.gzip).toFixed(2)}x`, 11)}`);
console.log(`\n(ratio <1 = TeaCSS smaller. Color values come from different ramps, so color-utility bytes reflect value strings too, not only the engine.)`);
