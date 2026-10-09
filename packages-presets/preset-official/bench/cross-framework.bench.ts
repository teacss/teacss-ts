// Run from the workspace root: bun packages-presets/preset-official/bench/cross-framework.bench.ts
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { parse, walk } from "css-tree";
import { transform } from "lightningcss";
import { presetOfficial, shortcuts } from "../src";

const baseline =
  "look-ring@focus-visible look-ring-flat@focus-visible look-ring-inset@focus-visible look-ring@[&:has(>:is(input,textarea,select):focus-visible)] btn field-base card card-header card-title card-body popover-content popover-header popover-title popover-description popover-content--block-end dropdown-panel dropdown-panel--popover dropdown-panel--floating dropdown-content surface-popup content-wrap content-inline-bounds";
const samples = {
  baseline,
  "atomic-content": "d:flex flex-direction:column gap:4 p:4",
  "overlay-content": "overlay-content",
  "atomic-focus": "outline-style:none@focus-visible shadow-outline-width:2@focus-visible shadow-outline-offset:1@focus-visible outline-width:2@focus-visible@forced-colors outline-style:solid@focus-visible@forced-colors outline-offset:1@focus-visible@forced-colors outline-color:[Highlight]@focus-visible@forced-colors",
  "look-ring-shadow": "look-ring-shadow@focus-visible",
  "look-ring-shadow-flat": "look-ring-shadow-flat@focus-visible",
  combined: `${baseline} overlay-content look-ring-shadow@focus-visible look-ring-shadow-flat@focus-visible`,
};
const presets = (legacy = false) => [presetStandard({ preflight: "on-demand" }) as unknown as Preset<Theme>, legacy ? { ...presetOfficial(), shortcuts: shortcuts.filter(([name]) => !["look-ring-shadow", "look-ring-shadow-flat", "overlay-content"].includes(String(name))) } : presetOfficial()];
const generator = await createGenerator<Theme>({ presets: presets() });
const sizes: Record<string, unknown> = {};
for (const [name, input] of Object.entries(samples)) {
  const { css, matched } = await generator.generate(input, { preflights: false });
  let rules = 0;
  walk(parse(css), { visit: "Rule", enter: () => rules++ });
  const optimized = transform({ filename: "official.css", code: Buffer.from(css), minify: true }).code;
  sizes[name] = { matched: [...matched], rules, raw: Buffer.byteLength(css), minified: optimized.length, gzip: Bun.gzipSync(new Uint8Array(optimized)).length, hash: Bun.hash(css).toString(16) };
}
const timings = { before: { cold: [] as number[], warm: [] as number[] }, after: { cold: [] as number[], warm: [] as number[] } };
const cached = { before: await createGenerator<Theme>({ presets: presets(true) }), after: generator };
for (let index = 0; index < 35; index++) {
  // Alternate order to reduce systematic warmup/load bias in this controlled
  // comparison. Creation time is excluded; inputs/config/optimizer are fixed.
  for (const name of index % 2 ? (["before", "after"] as const) : (["after", "before"] as const)) {
    const fresh = await createGenerator<Theme>({ presets: presets(name === "before") });
    const start = performance.now();
    await fresh.generate(baseline);
    if (index >= 5) timings[name].cold.push(performance.now() - start);
    const warmStart = performance.now();
    await cached[name].generate(baseline);
    if (index >= 5) timings[name].warm.push(performance.now() - warmStart);
  }
}
const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const generateMs = Object.fromEntries(Object.entries(timings).map(([name, value]) => [name, { cold: median(value.cold), warm: median(value.warm) }]));
console.log(JSON.stringify({ bun: Bun.version, platform: process.platform, arch: process.arch, samples: 30, preflight: "on-demand", sizes, baselineGenerateMs: generateMs }, null, 2));
