import { cpus } from "node:os";
import presetStandard from "../../../packages-presets/preset-standard/src";
import { createGenerator } from "../src";

const WARMUP_ITERATIONS = 3;
const SAMPLE_COUNT = 9;

interface BenchmarkCase {
  readonly name: string;
  readonly run: () => Promise<number>;
}

let sink = 0;

function median(values: readonly number[]): number {
  const ordered = [...values].sort((left, right) => left - right);
  return ordered[Math.floor(ordered.length / 2)];
}

function tokens(count: number): Set<string> {
  return new Set(Array.from({ length: count }, (_, index) => `p:[${index}px]@hover`));
}

async function createStandardGenerator() {
  return await createGenerator({ presets: [presetStandard({ compileClass: false })] });
}

async function measure(benchmark: BenchmarkCase): Promise<number> {
  for (let iteration = 0; iteration < WARMUP_ITERATIONS; iteration++) sink += await benchmark.run();

  const samples: number[] = [];
  for (let sample = 0; sample < SAMPLE_COUNT; sample++) {
    const startedAt = Bun.nanoseconds();
    sink += await benchmark.run();
    samples.push((Bun.nanoseconds() - startedAt) / 1e6);
  }
  return median(samples);
}

const benchmarks: BenchmarkCase[] = [];
for (const count of [1_000, 5_000]) {
  const input = tokens(count);
  const warmGenerator = await createStandardGenerator();
  sink += (await warmGenerator.generate(input, { minify: true, preflights: false })).css.length;

  benchmarks.push({
    name: `cold/generate-css (${count.toLocaleString()})`,
    run: async () => {
      const generator = await createStandardGenerator();
      return (await generator.generate(input, { minify: true, preflights: false })).css.length;
    },
  });
  benchmarks.push({
    name: `warm/generate (${count.toLocaleString()})`,
    run: async () => (await warmGenerator.generate(input, { minify: true, preflights: false })).matched.size,
  });
  benchmarks.push({
    name: `warm/generate-css (${count.toLocaleString()})`,
    run: async () => (await warmGenerator.generate(input, { minify: true, preflights: false })).css.length,
  });
}

console.log(`Bun ${Bun.version}`);
console.log(`CPU ${cpus()[0]?.model ?? "unknown"}`);
console.log(`warmup=${WARMUP_ITERATIONS} samples=${SAMPLE_COUNT}\n`);
console.log(`${"case".padEnd(34)} ${"median ms/op".padStart(14)}`);

for (const benchmark of benchmarks) {
  const milliseconds = await measure(benchmark);
  console.log(`${benchmark.name.padEnd(34)} ${milliseconds.toFixed(3).padStart(14)}`);
}

if (sink === 0) throw new Error("Generator benchmark produced no CSS");
