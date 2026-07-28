import { pluginStandard } from "../../../packages-presets/preset-standard/src/merge";
import { createMerger } from "../src";

interface BenchmarkCase {
  readonly name: string;
  readonly input: string;
}

const WARMUP_ITERATIONS = 20;
const SAMPLE_ITERATIONS = 100;

const merge = createMerger({ cache: false, plugins: [pluginStandard] });

function repeatedPadding(count: number): string {
  const tokens: string[] = [];
  for (let index = 0; index < count; index++) tokens.push(`p:${index}`);
  return tokens.join(" ");
}

const benchmarks: readonly BenchmarkCase[] = [
  { name: "standard repeated p:* (500)", input: repeatedPadding(500) },
  { name: "standard repeated p:* (1,000)", input: repeatedPadding(1_000) },
  { name: "standard repeated p:* (2,000)", input: repeatedPadding(2_000) },
  { name: "standard repeated p:* (4,000)", input: repeatedPadding(4_000) },
];

for (const benchmark of benchmarks) {
  const expected = benchmark.input.slice(benchmark.input.lastIndexOf(" ") + 1);
  const actual = merge(benchmark.input);
  if (actual !== expected) {
    throw new Error(`[merge benchmark] ${benchmark.name}: expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`);
  }

  for (let iteration = 0; iteration < WARMUP_ITERATIONS; iteration++) merge(benchmark.input);
  const start = performance.now();
  for (let iteration = 0; iteration < SAMPLE_ITERATIONS; iteration++) merge(benchmark.input);
  const milliseconds = (performance.now() - start) / SAMPLE_ITERATIONS;
  console.log(`${benchmark.name.padEnd(36)} ${milliseconds.toFixed(3).padStart(9)} ms/op`);
}
