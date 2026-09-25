import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { loadRuntime } from "./adapters";
import { CORPUS_SEED, expectedMerges, scenarios, sequenceInputs, shuffled } from "./corpus";

interface Job {
  artifact: string;
  phase: "calibrate" | "measure" | "check" | "memory";
  pair: number;
  reverse: boolean;
  quick: boolean;
  historical?: boolean;
  scenarios?: string[];
  iterations?: Record<string, number>;
}

const job: Job = JSON.parse(readFileSync(process.argv[2], "utf8"));
const importStarted = performance.now();
const runtime = await loadRuntime(job.artifact, job.historical);
const importMs = performance.now() - importStarted;
const firstStarted = performance.now();
runtime.cn("p:1", "p:2");
const firstCallNs = (performance.now() - firstStarted) * 1_000_000;
let sink: unknown;

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

if (job.phase === "check") {
  const outputs: unknown[] = [];
  for (const [input, current, historical = current] of expectedMerges) {
    const expected = job.historical ? historical : current;
    const actual = runtime.cn(input);
    if (actual !== expected) throw new Error(`Fixture mismatch: ${JSON.stringify({ input, expected, actual })}`);
    outputs.push(actual);
  }
  for (const input of sequenceInputs()) outputs.push(runtime.cn(input));
  for (const scenario of scenarios) {
    const prepare = scenario.create(runtime);
    for (let index = 0; index < 32; index++) outputs.push(prepare(1_000_000 + index)());
  }
  console.log(JSON.stringify({ outputs, importMs, firstCallNs }));
} else if (job.phase === "memory") {
  const gc = (globalThis as typeof globalThis & { gc?: () => void }).gc ?? (typeof Bun === "undefined" ? undefined : () => Bun.gc(true));
  const samples: { phase: string; heapUsed: number | null }[] = [];
  function sample(phase: string): void {
    gc?.();
    samples.push({ phase, heapUsed: gc ? process.memoryUsage().heapUsed : null });
  }
  sample("import");
  const prepare = scenarios.find((scenario) => scenario.category === "unique")?.create(runtime);
  if (!prepare) throw new Error("Missing unique scenario");
  for (let cycle = 0; cycle < 5; cycle++) {
    for (let index = 0; index < 16_384; index++) sink = prepare(cycle * 16_384 + index)();
    sample(cycle === 0 ? "filled" : `churn-${cycle}`);
  }
  // Tokens longer than an engine's small-string threshold can be slices backed
  // by much larger inputs. Declared payload accounting must not hide those parents.
  for (let index = 0; index < 128; index++) sink = runtime.cn(`${" ".repeat(250_000)}custom:independent-long-token-${index}`);
  sample("128-short-tokens-from-250k-parents");
  console.log(JSON.stringify({ importMs, firstCallNs, samples, gcAvailable: Boolean(gc), sink: typeof sink }));
} else {
  const rows: Record<string, unknown> = {};
  const order = shuffled(job.scenarios ? scenarios.filter((scenario) => job.scenarios?.includes(scenario.id)) : scenarios, CORPUS_SEED + job.pair);
  if (job.reverse) order.reverse();
  for (const scenario of order) {
    const prepare = scenario.create(runtime);
    // Calibration, timing and checking have separate processes and unique ranges.
    let cursor = (job.phase === "calibrate" ? 10_000_000 : 100_000_000) + job.pair * 1_000_000_000;
    for (let index = 0; index < (job.quick ? 100 : 5_000); index++) sink = prepare(cursor++)();
    function batch(iterations: number): number {
      let elapsed = 0;
      for (let offset = 0; offset < iterations; offset += 2_048) {
        const count = Math.min(2_048, iterations - offset);
        const calls = Array.from({ length: count }, () => prepare(cursor++));
        const start = performance.now();
        for (const call of calls) sink = call();
        elapsed += performance.now() - start;
      }
      return elapsed;
    }
    if (job.phase === "calibrate") {
      let iterations = job.quick ? 200 : 20_000;
      let elapsed = batch(iterations);
      while (elapsed < (job.quick ? 1 : 75)) {
        iterations *= Math.max(2, Math.min(16, Math.ceil((job.quick ? 2 : 100) / Math.max(elapsed, 0.01))));
        elapsed = batch(iterations);
      }
      rows[scenario.id] = iterations;
    } else {
      const iterations = job.iterations?.[scenario.id];
      if (!iterations) throw new Error(`Missing common iteration count: ${scenario.id}`);
      const milliseconds = Array.from({ length: job.quick ? 3 : 9 }, () => batch(iterations));
      const ns = milliseconds.map((value) => (value * 1_000_000) / iterations);
      rows[scenario.id] = { iterations, milliseconds, ns, medianNs: median(ns), sufficient: job.quick || (iterations >= 20_000 && milliseconds.every((value) => value >= 50)) };
    }
  }
  console.log(JSON.stringify({ rows, importMs, firstCallNs, sink: typeof sink }));
}
