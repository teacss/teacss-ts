// CPU-profile TeaCSS generation on the HEAVY corpus (~21k utilities) to find the
// hot path. Run under node's sampling profiler:
//
//   node --cpu-prof --cpu-prof-dir . --cpu-prof-name tea.cpuprofile profile.mjs
//   node analyze-prof.mjs tea.cpuprofile
//
import { createGenerator } from "../packages-engine/core/dist/index.js";
import { presetStandard } from "../packages-presets/preset-standard/dist/index.js";

// Rebuild the HEAVY tea-token list (mirror of bench.mjs heavyCorpus, tea side only).
function heavyTeaTokens() {
  const COLORS = ["slate", "gray", "red", "orange", "amber", "yellow", "green", "emerald", "teal", "cyan", "blue", "indigo", "violet", "purple", "pink", "rose"];
  const STEPS = [100, 200, 300, 400, 500, 600, 700, 800, 900];
  const SP = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72, 80, 96];
  const FRAC = ["1/2", "1/3", "2/3", "1/4", "3/4", "full"];
  const base = [];
  const add = (t) => base.push(t);
  for (const p of ["p", "px", "py", "pt", "pr", "pb", "pl", "m", "mx", "my", "mt", "mr", "mb", "ml", "gap", "gap-column", "gap-row"]) for (const n of SP) add(`${p}:${n}`);
  for (const p of ["w", "h", "min-w", "max-w", "min-h", "max-h"]) for (const n of SP) add(`${p}:${n}`);
  for (const p of ["w", "h"]) for (const f of FRAC) add(`${p}:${f}`);
  for (const tea of ["bg-color", "text-color", "border-color"]) for (const c of COLORS) for (const s of STEPS) add(`${tea}:${c}-${s}`);
  for (const k of ["flex", "grid", "block", "inline", "inline-block", "inline-flex", "inline-grid", "hidden", "contents", "flow-root", "table", "absolute", "relative", "fixed", "sticky", "static", "italic", "underline", "uppercase", "lowercase", "capitalize", "truncate"]) add(k);
  for (const v of ["start", "end", "center", "between", "around", "evenly"]) add(`justify-content:${v}`);
  for (const v of ["start", "end", "center", "stretch", "baseline"]) add(`align-items:${v}`);
  for (const v of ["sm", "md", "lg", "xl", "2xl", "3xl", "full"]) add(`radius:${v}`);
  for (const v of [0, 5, 10, 20, 25, 50, 75, 90, 100]) add(`opacity:${v}`);
  for (const v of [0, 10, 20, 30, 40, 50]) add(`z:${v}`);

  const V = { hover: ["@hover", 1], focus: ["@focus", 1], active: ["@active", 1], "group-hover": ["@group-hover", 1], disabled: ["@disabled", 1], checked: ["@checked", 1], dark: ["@dark", 2], md: ["@md", 2], lg: ["@lg", 2], xl: ["@xl", 2], before: ["@::before", 0], after: ["@::after", 0] };
  const condsFor = (r) =>
    r
      .map((k) => V[k])
      .sort((a, b) => a[1] - b[1])
      .map((x) => x[0])
      .join("");
  const RECIPES = [
    [],
    ["hover"],
    ["focus"],
    ["active"],
    ["md"],
    ["lg"],
    ["xl"],
    ["dark"],
    ["group-hover"],
    ["disabled"],
    ["checked"],
    ["md", "hover"],
    ["lg", "focus"],
    ["dark", "hover"],
    ["xl", "active"],
    ["dark", "md", "hover"],
    ["lg", "group-hover", "focus"],
    ["before", "hover"],
    ["after", "group-hover", "md"],
    ["dark", "lg", "md", "hover"],
  ];
  const tokens = [];
  for (const b of base) for (const r of RECIPES) tokens.push(`${b}${condsFor(r)}`);
  return tokens;
}

const tokens = heavyTeaTokens();
console.error(`profiling ${tokens.length} tokens × ${process.env.ITERS || 6} cold generations…`);
const ITERS = Number(process.env.ITERS || 6);
for (let i = 0; i < ITERS; i++) {
  const g = await createGenerator({ presets: [presetStandard()] });
  await g.generate(tokens, { preflights: false });
}
console.error("done");
