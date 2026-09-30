// bun packages-engine/core/bench/group.bench.ts
import { expandGroupsWithJsxPolicy, type SourceJsxPolicy } from "../src/group";

const depth = 32_000;
const fixtures: { name: string; source: string; expected: string; policy: SourceJsxPolicy }[] = [
  { name: "type-assertions", source: `${"const x=<T>value;".repeat(64_000)}const classes="{p:1;m:2}"`, expected: `${"const x=<T>value;".repeat(64_000)}const classes="p:1 m:2"`, policy: "auto" },
  {
    name: "nested-tsx",
    source: `const value=${"({a:".repeat(depth)}${"<X>{".repeat(depth)}name${"}</X>".repeat(depth)}${"})".repeat(depth)}; const classes="{p:4;m:2}"`,
    expected: `const value=${"({a:".repeat(depth)}${"<X>{".repeat(depth)}name${"}</X>".repeat(depth)}${"})".repeat(depth)}; const classes="p:4 m:2"`,
    policy: "tsx",
  },
  { name: "many-groups", source: `const classes="${"{p:4;m:2}@hover ".repeat(16_000)}"`, expected: `const classes="${"p:4@hover m:2@hover ".repeat(16_000)}"`, policy: "auto" },
  { name: "unchanged-host", source: `const value=${"({a:".repeat(24_000)}0${"})".repeat(24_000)}`, expected: `const value=${"({a:".repeat(24_000)}0${"})".repeat(24_000)}`, policy: "auto" },
];
const comparison = process.argv[2];
const implementations: Record<string, typeof expandGroupsWithJsxPolicy> = { after: expandGroupsWithJsxPolicy };
if (comparison) implementations.before = (await import(comparison)).expandGroupsWithJsxPolicy;
const results = [];
for (const { name, source, expected, policy } of fixtures) {
  const timings: Record<string, number[]> = Object.fromEntries(Object.keys(implementations).map((key) => [key, []]));
  for (let index = 0; index < 12; index++) {
    const entries = Object.entries(implementations);
    if (index % 2) entries.reverse();
    for (const [key, expand] of entries) {
      const start = performance.now();
      const actual = expand(source, policy);
      const elapsed = performance.now() - start;
      if (actual !== expected) throw new Error(`${name}/${key}: semantic mismatch`);
      if (index >= 2) timings[key]!.push(elapsed);
    }
  }
  const measurements = Object.fromEntries(
    Object.entries(timings).map(([key, samples]) => {
      samples.sort((a, b) => a - b);
      return [key, { samples: samples.length, medianMs: samples[Math.floor(samples.length / 2)], p90Ms: samples[Math.floor(samples.length * 0.9)] }];
    }),
  );
  results.push({ name, bytes: Buffer.byteLength(source), measurements });
}
console.log(JSON.stringify({ bun: Bun.version, platform: process.platform, arch: process.arch, results }, null, 2));
