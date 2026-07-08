// TeaCSS vs Tailwind v4 — performance + output-size benchmark.
//
// Two corpora: SIMPLE (common utilities) and EXTREME (deep variant stacks,
// complex arbitrary values, uncommon variants). Same fairness protocol for both.
//
// Fairness protocol (see README.md):
//  - utilities only, no preflight/reset on either side.
//  - both fed the SAME logical utility set (no file scanning) — isolates generation.
//  - only pairs that BOTH tools emit a rule for are compared (validated below).
//  - size: both raw outputs go through the SAME real minifier (lightningcss) + gzip.
//  - perf: "cold" = fresh engine instance each run (setup + generate), median of K.
//
// Run:  bun run build (repo root)  then  cd bench && bun run bench.mjs
import { gzipSync } from "node:zlib";
import { compile } from "@tailwindcss/node";
import { transform } from "lightningcss";
// Built dist (NOT src) — fair vs Tailwind's compiled dist. Run `bun run build` at repo root first.
import { createGenerator } from "../packages-engine/core/dist/index.js";
import { presetStandard } from "../packages-presets/preset-standard/dist/index.js";

// ── engines ─────────────────────────────────────────────────────────────────────
const TW_INPUT = `@import "tailwindcss/theme.css";\n@import "tailwindcss/utilities.css";`;
const newTea = () => createGenerator({ presets: [presetStandard()] });
const newTw = () => compile(TW_INPUT, { base: import.meta.dir, onDependency() {} });
const escSel = (cls) => `.${cls.replace(/[^a-zA-Z0-9_-]/g, (c) => `\\${c}`)}`;

// ── corpus 1: SIMPLE — common utilities ─────────────────────────────────────────
function simpleCorpus() {
  const COLORS = ["slate", "gray", "red", "orange", "amber", "yellow", "green", "emerald", "teal", "cyan", "blue", "indigo", "violet", "purple", "pink", "rose"];
  const STEPS = [100, 200, 300, 400, 500, 600, 700, 800, 900];
  const SP = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72, 80, 96];
  const FRAC = ["1/2", "1/3", "2/3", "1/4", "3/4", "full"];
  const pairs = [];
  const add = (tw, tea) => pairs.push({ tw, tea });
  for (const p of ["p", "px", "py", "pt", "pr", "pb", "pl", "m", "mx", "my", "mt", "mr", "mb", "ml", "gap", "gap-column", "gap-row"]) for (const n of SP) add(`${p}-${n}`, `${p}:${n}`);
  for (const p of ["w", "h", "min-w", "max-w", "min-h", "max-h"]) for (const n of SP) add(`${p}-${n}`, `${p}:${n}`);
  for (const p of ["w", "h"]) for (const f of FRAC) add(`${p}-${f}`, `${p}:${f}`);
  for (const [tw, tea] of [
    ["bg", "bg-color"],
    ["text", "text-color"],
    ["border", "border-color"],
  ])
    for (const c of COLORS) for (const s of STEPS) add(`${tw}-${c}-${s}`, `${tea}:${c}-${s}`);
  for (const k of ["flex", "grid", "block", "inline", "inline-block", "inline-flex", "inline-grid", "hidden", "contents", "flow-root", "table", "absolute", "relative", "fixed", "sticky", "static", "italic", "underline", "uppercase", "lowercase", "capitalize", "truncate"]) add(k, k);
  for (const v of ["start", "end", "center", "between", "around", "evenly"]) add(`justify-${v}`, `justify-content:${v}`);
  for (const v of ["start", "end", "center", "stretch", "baseline"]) add(`items-${v}`, `align-items:${v}`);
  for (const v of ["sm", "md", "lg", "xl", "2xl", "3xl", "full"]) add(`rounded-${v}`, `radius:${v}`);
  for (const v of [0, 5, 10, 20, 25, 50, 75, 90, 100]) add(`opacity-${v}`, `opacity:${v}`);
  for (const v of [0, 10, 20, 30, 40, 50]) add(`z-${v}`, `z:${v}`);
  return pairs;
}

// ── corpus 2: EXTREME — deep stacks, arbitrary values, uncommon variants ─────────
function extremeCorpus() {
  const pairs = [];
  const add = (tw, tea) => pairs.push({ tw, tea });

  // matched variant pool: [twToken] -> [teaCond, orderBucket] (0 pseudo-el, 1 state/group, 2 media)
  const V = {
    before: ["@::before", 0],
    after: ["@::after", 0],
    hover: ["@hover", 1],
    focus: ["@focus", 1],
    "focus-within": ["@focus-within", 1],
    active: ["@active", 1],
    disabled: ["@disabled", 1],
    checked: ["@checked", 1],
    "group-hover": ["@group-hover", 1],
    "peer-checked": ["@peer-checked", 1],
    dark: ["@dark", 2],
    sm: ["@sm", 2],
    md: ["@md", 2],
    lg: ["@lg", 2],
    xl: ["@xl", 2],
  };
  // base utilities, both syntaxes
  const BASES = [
    ["bg-red-500", "bg-color:red-500"],
    ["text-slate-100", "text-color:slate-100"],
    ["flex", "flex"],
    ["grid", "grid"],
    ["hidden", "hidden"],
    ["w-64", "w:64"],
    ["h-32", "h:32"],
    ["p-4", "p:4"],
    ["mt-2", "mt:2"],
    ["gap-3", "gap:3"],
    ["opacity-50", "opacity:50"],
    ["z-10", "z:10"],
    ["rotate-45", "rotate:45"],
    ["scale-110", "scale:110"],
    ["rounded-lg", "radius:lg"],
    ["italic", "italic"],
    ["underline", "underline"],
    ["uppercase", "uppercase"],
    ["border-2", "border-width:2"],
    ["justify-center", "justify-content:center"],
  ];
  // recipes: variant stacks of increasing depth (≤1 pseudo-el each)
  const RECIPES = [
    ["hover", "md"],
    ["dark", "hover"],
    ["group-hover", "lg"],
    ["focus", "hover", "md"],
    ["dark", "md", "hover"],
    ["before", "hover"],
    ["after", "group-hover", "md"],
    ["dark", "lg", "group-hover", "hover"],
    ["focus-within", "active", "hover", "md"],
    ["before", "group-hover", "md", "dark"],
    ["dark", "xl", "lg", "md", "sm"], // multi-breakpoint stack (uncommon)
    ["peer-checked", "group-hover", "dark", "md", "hover"],
    ["after", "dark", "xl", "focus-within", "group-hover", "hover"], // depth 6
  ];
  for (const [twBase, teaBase] of BASES) {
    for (const recipe of RECIPES) {
      const tw = `${recipe.join(":")}:${twBase}`;
      const conds = recipe
        .map((k) => V[k])
        .sort((a, b) => a[1] - b[1])
        .map((x) => x[0])
        .join("");
      add(tw, `${teaBase}${conds}`);
    }
  }

  // complex arbitrary values
  for (const [tw, tea] of [
    ["w-[calc(100%_-_2rem)]", "w:[calc(100%_-_2rem)]"],
    ["h-[calc(100vh_-_4rem)]", "h:[calc(100vh_-_4rem)]"],
    ["grid-cols-[repeat(3,minmax(0,1fr))]", "grid-template-columns:[repeat(3,minmax(0,1fr))]"],
    ["grid-rows-[auto_1fr_auto]", "grid-template-rows:[auto_1fr_auto]"],
    ["bg-[#1da1f2]", "bg-color:[#1da1f2]"],
    ["bg-[oklch(0.7_0.15_180)]", "bg-color:[oklch(0.7_0.15_180)]"],
    ["text-[clamp(1rem,2vw,2rem)]", "font-size:[clamp(1rem,2vw,2rem)]"],
    ["shadow-[0_4px_6px_rgba(0,0,0,0.1)]", "box-shadow:[0_4px_6px_rgba(0,0,0,0.1)]"],
    ["min-w-[max(50%,300px)]", "min-w:[max(50%,300px)]"],
    ["leading-[1.618]", "line-height:[1.618]"],
    ["tracking-[0.05em]", "letter-spacing:[0.05em]"],
    ["z-[999]", "z:[999]"],
    ["aspect-[16/9]", "aspect-ratio:[16/9]"],
    ["duration-[250ms]", "transition-duration:[250ms]"],
    ["p-[10px_20px]", "p:[10px_20px]"],
    ["inset-[10%]", "inset:[10%]"],
    ["max-h-[80dvh]", "max-h:[80dvh]"],
    ["text-[length:1.1rem]", "font-size:[1.1rem]"],
  ])
    add(tw, tea);

  // uncommon variants: arbitrary selectors, supports/aria/data, named group, important, opacity+state
  for (const [tw, tea] of [
    ["[&>li]:mt-2", "mt:2@>li"],
    ["[&_p]:text-slate-500", "text-color:slate-500@_p"],
    ["[&:nth-child(3)]:bg-red-100", "bg-color:red-100@[:nth-child(3)]"],
    ["[&:has(>svg)]:gap-2", "gap:2@[:has(>svg)]"],
    ["supports-[display:grid]:grid", "grid@supports(display:grid)"],
    ["aria-expanded:rotate-180", "rotate:180@aria-expanded"],
    ["data-[state=open]:block", "block@data-[state=open]"],
    ["group-hover/card:opacity-100", "opacity:100@group-hover/card"],
    ["peer-checked/row:bg-blue-50", "bg-color:blue-50@peer-checked/row"],
    ["hover:!bg-red-500", "bg-color:red-500!@hover"],
    ["md:hover:!flex", "flex!@hover@md"],
    ["hover:bg-red-500/75", "bg-color:red-500/75@hover"],
    ["dark:bg-slate-900/50", "bg-color:slate-900/50@dark"],
    ["md:hover:w-[calc(50%_+_1px)]", "w:[calc(50%_+_1px)]@hover@md"],
    ["dark:lg:before:w-[2.5rem]", "w:[2.5rem]@::before@lg@dark"],
    ["not-disabled:hover:bg-green-500", "bg-color:green-500@hover@!disabled"],
    ["first:pt-0", "pt:0@first"],
    ["last:pb-0", "pb:0@last"],
    ["odd:bg-slate-50", "bg-color:slate-50@odd"],
    ["empty:hidden", "hidden@empty"],
  ])
    add(tw, tea);

  return pairs;
}

// ── corpus 3: HEAVY — (SIMPLE + arbitrary values) × variant stacks, ~100k ─────────
// A large base (named utilities + thousands of arbitrary `[…]` values) crossed
// with 20 variant recipes that run plain → depth-6 stacks. Stresses the full
// per-token pipeline at scale (variant resolution + arbitrary-value parsing) and
// makes scaling visible across the N-sweep up to 100k.
const HEAVY_RECIPES = [
  [],
  ["hover"],
  ["focus"],
  ["md"],
  ["lg"],
  ["dark"],
  ["group-hover"],
  ["disabled"],
  ["md", "hover"],
  ["dark", "hover"],
  ["lg", "focus"],
  ["xl", "active"],
  ["before", "hover"],
  ["after", "group-hover", "md"],
  ["dark", "md", "hover"],
  ["lg", "group-hover", "focus"],
  ["dark", "lg", "md", "hover"], // depth 4
  ["dark", "xl", "lg", "md", "hover"], // depth 5 — multi-breakpoint stack
  ["focus-within", "active", "hover", "md", "dark"], // depth 5 — interaction stack
  ["after", "dark", "xl", "focus-within", "group-hover", "hover"], // depth 6
];

// Arbitrary-value base: thousands of `[…]` utilities both tools emit — spacing/
// inset in px, sizing in % and px, and a deterministic hex color grid. This is
// where most of the ~100k comes from, and it exercises arbitrary-value parsing.
function arbitraryBase() {
  const pairs = [];
  const add = (tw, tea) => pairs.push({ tw, tea });
  for (const p of ["p", "px", "py", "pt", "pr", "pb", "pl", "m", "mx", "my", "mt", "mr", "mb", "ml", "gap", "gap-column", "gap-row"]) for (let n = 1; n <= 120; n++) add(`${p}-[${n}px]`, `${p}:[${n}px]`);
  for (const p of ["w", "h", "min-w", "max-w", "min-h", "max-h"]) {
    for (let n = 1; n <= 100; n++) {
      add(`${p}-[${n}%]`, `${p}:[${n}%]`);
      add(`${p}-[${n * 4}px]`, `${p}:[${n * 4}px]`);
    }
  }
  for (const p of ["top", "left", "right", "bottom", "inset"]) for (let n = 1; n <= 60; n++) add(`${p}-[${n}px]`, `${p}:[${n}px]`);
  for (const [tw, tea] of [
    ["bg", "bg-color"],
    ["text", "text-color"],
    ["border", "border-color"],
  ])
    for (let r = 0; r < 6; r++)
      for (let g = 0; g < 6; g++)
        for (let b = 0; b < 7; b++) {
          const hex = ((r * 51 * 65536 + g * 51 * 256 + b * 42) >>> 0).toString(16).padStart(6, "0");
          add(`${tw}-[#${hex}]`, `${tea}:[#${hex}]`);
        }
  return pairs;
}

function heavyCorpus() {
  // [teaCond, orderBucket] — 0 pseudo-element, 1 state/group, 2 media (tea order).
  const V = {
    hover: ["@hover", 1],
    focus: ["@focus", 1],
    active: ["@active", 1],
    "focus-within": ["@focus-within", 1],
    "group-hover": ["@group-hover", 1],
    disabled: ["@disabled", 1],
    checked: ["@checked", 1],
    dark: ["@dark", 2],
    sm: ["@sm", 2],
    md: ["@md", 2],
    lg: ["@lg", 2],
    xl: ["@xl", 2],
    before: ["@::before", 0],
    after: ["@::after", 0],
  };
  const condsFor = (recipe) =>
    recipe
      .map((k) => V[k])
      .sort((a, b) => a[1] - b[1])
      .map((x) => x[0])
      .join("");
  const pairs = [];
  for (const p of [...simpleCorpus(), ...arbitraryBase()]) {
    for (const recipe of HEAVY_RECIPES) {
      const tw = recipe.length ? `${recipe.join(":")}:${p.tw}` : p.tw;
      pairs.push({ tw, tea: `${p.tea}${condsFor(recipe)}` });
    }
  }
  return pairs;
}

// ── helpers ──────────────────────────────────────────────────────────────────────
function minBytes(css) {
  const { code } = transform({ filename: "x.css", code: Buffer.from(css), minify: true });
  return { min: code.length, gzip: gzipSync(code).length };
}
async function timeMedianAsync(fn, { runs = 7, warmup = 2 } = {}) {
  const ts = [];
  for (let i = 0; i < warmup + runs; i++) {
    const t0 = performance.now();
    await fn();
    if (i >= warmup) ts.push(performance.now() - t0);
  }
  ts.sort((a, b) => a - b);
  return ts[ts.length >> 1];
}
const ms = (n) => `${n.toFixed(1)}ms`;
const kb = (n) => `${(n / 1024).toFixed(1)}KB`;
const pad = (s, n) => String(s).padEnd(n);

// ── suite: validate → perf sweep → size ──────────────────────────────────────────
async function runSuite(title, pairs, { runs = 7, warmup = 2, caps = [200] } = {}) {
  const g = await newTea();
  const teaAll = (
    await g.generate(
      pairs.map((p) => p.tea),
      { preflights: false },
    )
  ).css;
  const twAll = (await newTw()).build(pairs.map((p) => p.tw));
  const valid = pairs.filter((p) => teaAll.includes(escSel(p.tea)) && twAll.includes(escSel(p.tw)));

  console.log(`\n══ ${title} ══`);
  console.log(`corpus ${pairs.length} pairs → ${valid.length} emit on BOTH (dropped ${pairs.length - valid.length})\n`);

  const Ns = [...new Set([...caps.filter((n) => n < valid.length), valid.length])].filter((n) => n > 0).sort((a, b) => a - b);
  console.log(`  perf (cold: fresh engine + generate N, median ${runs})`);
  console.log(`    ${pad("N", 8)}${pad("TeaCSS", 11)}${pad("Tailwind", 11)}ratio`);
  for (const N of Ns) {
    const tea = valid.slice(0, N).map((p) => p.tea);
    const tw = valid.slice(0, N).map((p) => p.tw);
    const tTea = await timeMedianAsync(async () => await (await newTea()).generate(tea, { preflights: false }), { runs, warmup });
    const tTw = await timeMedianAsync(async () => (await newTw()).build(tw), { runs, warmup });
    console.log(`    ${pad(N, 8)}${pad(ms(tTea), 11)}${pad(ms(tTw), 11)}${(tTea / tTw).toFixed(2)}x`);
  }

  const teaCss = (
    await (
      await newTea()
    ).generate(
      valid.map((p) => p.tea),
      { preflights: false },
    )
  ).css;
  const twCss = (await newTw()).build(valid.map((p) => p.tw));
  const a = minBytes(teaCss);
  const b = minBytes(twCss);
  console.log(`\n  size (${valid.length} utils, utilities-only, lightningcss-minified)`);
  console.log(`    ${pad("", 10)}${pad("raw", 10)}${pad("min", 10)}${pad("gzip", 10)}`);
  console.log(`    ${pad("TeaCSS", 10)}${pad(kb(teaCss.length), 10)}${pad(kb(a.min), 10)}${pad(kb(a.gzip), 10)}`);
  console.log(`    ${pad("Tailwind", 10)}${pad(kb(twCss.length), 10)}${pad(kb(b.min), 10)}${pad(kb(b.gzip), 10)}`);
  console.log(`    ${pad("ratio", 10)}${pad("", 10)}${pad(`${(a.min / b.min).toFixed(2)}x`, 10)}${pad(`${(a.gzip / b.gzip).toFixed(2)}x`, 10)}`);
}

// ── run ────────────────────────────────────────────────────────────────────────
const tTeaSetup = await timeMedianAsync(async () => await newTea());
const tTwSetup = await timeMedianAsync(async () => await newTw());
console.log(`setup-only (one-time config/theme parse): TeaCSS ${ms(tTeaSetup)} · Tailwind ${ms(tTwSetup)}`);
console.log(`(generation ≈ cold-total − setup. ratio <1 = TeaCSS smaller/faster.)`);

await runSuite("SIMPLE — common utilities", simpleCorpus());
await runSuite("EXTREME — deep stacks · arbitrary values · uncommon variants", extremeCorpus());
// HEAVY is ~100k — fewer runs, an N-sweep up to 100k to show scaling.
await runSuite("HEAVY — (SIMPLE + arbitrary values) × variant stacks (~100k)", heavyCorpus(), { runs: 2, warmup: 1, caps: [200, 2000, 20000, 50000, 100000] });
