import { cpus } from "node:os";
import { createReciper } from "../src/index";
import { toClassString } from "../src/merge";

const benchmarkReciper = createReciper({
  merge: (...inputs) => toClassString(inputs),
});

const WARMUP_ITERATIONS = 5_000;
const SAMPLE_ITERATIONS = 20_000;
const SAMPLE_COUNT = 9;

interface BenchmarkCase {
  readonly name: string;
  readonly run: () => unknown;
}

let sink: unknown;

function assertOutput(name: string, actual: string, expected: string): void {
  if (actual === expected) return;
  throw new Error(`[recipe benchmark] ${name}: expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`);
}

function runIterations(benchmark: BenchmarkCase, iterations: number): number {
  const startedAt = Bun.nanoseconds();
  for (let iteration = 0; iteration < iterations; iteration++) sink = benchmark.run();
  return (Bun.nanoseconds() - startedAt) / iterations;
}

function median(values: readonly number[]): number {
  const ordered = [...values].sort((left, right) => left - right);
  return ordered[Math.floor(ordered.length / 2)];
}

const singleDefinition = {
  className: "d:inline-flex p:2",
  variants: {
    tone: {
      primary: "bg-color:blue-500",
      danger: "bg-color:red-500",
    },
  },
  defaultVariants: {
    tone: "primary",
  },
} as const;

const singleRecipe = benchmarkReciper(singleDefinition);
const singleProps = {
  tone: "danger",
} as const;
const singleResult = singleRecipe(singleProps);

const multiRecipe = benchmarkReciper({
  className: {
    root: "d:flex gap:2",
    icon: "inline-size:3x",
    label: "font-size:1x",
  },
  variants: {
    size: {
      small: {
        root: "p:2",
      },
      large: {
        root: "p:4",
        icon: "inline-size:4x",
        label: "font-size:2x",
      },
    },
  },
  defaultVariants: {
    size: "small",
  },
});
const multiResult = multiRecipe({
  size: "large",
});

const tabsDefinition = {
  className: {
    root: "d:flex gap:1",
    tab: "p:2 border-width:1",
  },
  variants: {
    tone: {
      primary: {
        root: "bg-color:blue-50",
        tab: "text-color:blue-700",
      },
    },
    isSelected: {
      true: {
        tab: "font-weight:700",
      },
    },
  },
  defaultVariants: {
    tone: "primary",
  },
  compoundVariants: [
    {
      tone: "primary",
      isSelected: true,
      className: {
        tab: "bg-color:blue-100",
      },
    },
    {
      tone: "primary",
      isSelected: true,
      classKeys: ["root", "tab"],
      className: "outline-width:1",
    },
  ],
} as const;
const tabs = benchmarkReciper(tabsDefinition);
const tabsResult = tabs();
const selectedTabsResult = tabs({
  isSelected: true,
});

const manyVariants = benchmarkReciper({
  className: "d:block",
  variants: {
    v0: {
      off: "",
      on: "bench-v0:on",
    },
    v1: {
      off: "",
      on: "bench-v1:on",
    },
    v2: {
      off: "",
      on: "bench-v2:on",
    },
    v3: {
      off: "",
      on: "bench-v3:on",
    },
    v4: {
      off: "",
      on: "bench-v4:on",
    },
    v5: {
      off: "",
      on: "bench-v5:on",
    },
    v6: {
      off: "",
      on: "bench-v6:on",
    },
    v7: {
      off: "",
      on: "bench-v7:on",
    },
    v8: {
      off: "",
      on: "bench-v8:on",
    },
    v9: {
      off: "",
      on: "bench-v9:on",
    },
    v10: {
      off: "",
      on: "bench-v10:on",
    },
    v11: {
      off: "",
      on: "bench-v11:on",
    },
  },
  defaultVariants: {
    v0: "off",
    v1: "off",
    v2: "off",
    v3: "off",
    v4: "off",
    v5: "off",
    v6: "off",
    v7: "off",
    v8: "off",
    v9: "off",
    v10: "off",
    v11: "off",
  },
});
const classNameRecipe = benchmarkReciper({
  className: "d:block p:2",
});

const baseRecipe = benchmarkReciper({
  className: "d:inline-flex p:2",
  variants: {
    tone: {
      neutral: "bg-color:gray-100",
      accent: "bg-color:blue-500",
    },
  },
  defaultVariants: {
    tone: "neutral",
  },
});

const oneLevelRecipe = benchmarkReciper({
  extend: baseRecipe,
  className: "font-weight:700",
  variants: {
    tone: {
      accent: "text-color:white",
    },
  },
});

const nestedRecipe = benchmarkReciper({
  extend: oneLevelRecipe,
  variants: {
    tone: {
      accent: "outline-width:1",
    },
  },
});

function validateOutputs(): void {
  assertOutput("single definition", benchmarkReciper(singleDefinition)({ tone: "danger" }), "d:inline-flex p:2 bg-color:red-500");
  assertOutput("single recipe call", singleResult, "d:inline-flex p:2 bg-color:red-500");

  assertOutput("multi-element root", multiResult.root(), "d:flex gap:2 p:4");
  assertOutput("multi-element icon", multiResult.icon(), "inline-size:3x inline-size:4x");
  assertOutput("multi-element label", multiResult.label(), "font-size:1x font-size:2x");

  assertOutput("render-prop selected", tabsResult.tab({ isSelected: true }), "p:2 border-width:1 text-color:blue-700 font-weight:700 bg-color:blue-100 outline-width:1");
  assertOutput("render-prop branchless", tabsResult.tab({ isSelected: false }), "p:2 border-width:1 text-color:blue-700");
  assertOutput("compound enter", tabsResult.tab({ isSelected: true }), "p:2 border-width:1 text-color:blue-700 font-weight:700 bg-color:blue-100 outline-width:1");
  assertOutput("compound leave", selectedTabsResult.tab({ isSelected: false }), "p:2 border-width:1 text-color:blue-700");
  assertOutput("broadcast target", tabsResult.root({ isSelected: true }), "d:flex gap:1 bg-color:blue-50 outline-width:1");

  assertOutput("many variants sparse override", manyVariants({ v11: "on" }), "d:block bench-v11:on");
  assertOutput("className override", classNameRecipe({ className: "p:6" }), "d:block p:2 p:6");

  assertOutput("one-level extension", oneLevelRecipe({ tone: "accent" }), "d:inline-flex p:2 font-weight:700 bg-color:blue-500 text-color:white");
  assertOutput("nested extension", nestedRecipe({ tone: "accent" }), "d:inline-flex p:2 font-weight:700 bg-color:blue-500 text-color:white outline-width:1");
}

let renderPropSelected = false;

const benchmarks: readonly BenchmarkCase[] = [
  {
    name: "single/definition",
    run: () => benchmarkReciper(singleDefinition),
  },
  {
    name: "single/recipe-call",
    run: () => singleRecipe(singleProps),
  },
  {
    name: "single/className-override",
    run: () => classNameRecipe({ className: "p:6" }),
  },
  {
    name: "multi/one-resolver",
    run: () => multiResult.root(),
  },
  {
    name: "multi/all-resolvers",
    run: () => {
      multiResult.root();
      multiResult.icon();
      return multiResult.label();
    },
  },
  {
    name: "multi/render-prop-override",
    run: () => {
      renderPropSelected = !renderPropSelected;
      return tabsResult.tab({
        isSelected: renderPropSelected,
      });
    },
  },
  {
    name: "multi/broadcast-definition",
    run: () => benchmarkReciper(tabsDefinition),
  },
  {
    name: "multi/broadcast-resolver",
    run: () => tabsResult.root({ isSelected: true }),
  },
  {
    name: "multi/compound-enter",
    run: () =>
      tabsResult.tab({
        isSelected: true,
      }),
  },
  {
    name: "multi/compound-leave",
    run: () =>
      selectedTabsResult.tab({
        isSelected: false,
      }),
  },
  {
    name: "single/many-variants-sparse-override",
    run: () => manyVariants({ v11: "on" }),
  },
  {
    name: "extend/one-level",
    run: () => oneLevelRecipe({ tone: "accent" }),
  },
  {
    name: "extend/nested",
    run: () => nestedRecipe({ tone: "accent" }),
  },
];

function main(): void {
  validateOutputs();

  const cpu = cpus()[0]?.model.trim() || "unknown";
  console.log(`Bun ${Bun.version}`);
  console.log(`CPU ${cpu}`);
  console.log(`warmup=${WARMUP_ITERATIONS} samples=${SAMPLE_COUNT} iterations=${SAMPLE_ITERATIONS}`);
  console.log("");
  console.log("case                                      median ns/op        ops/s");

  for (const benchmark of benchmarks) {
    runIterations(benchmark, WARMUP_ITERATIONS);

    const samples: number[] = [];
    for (let sample = 0; sample < SAMPLE_COUNT; sample++) {
      samples.push(runIterations(benchmark, SAMPLE_ITERATIONS));
    }

    const medianNanoseconds = median(samples);
    const operationsPerSecond = 1_000_000_000 / medianNanoseconds;
    console.log(`${benchmark.name.padEnd(40)} ${medianNanoseconds.toFixed(1).padStart(12)} ${operationsPerSecond.toFixed(0).padStart(12)}`);
  }

  if (sink === undefined) throw new Error("[recipe benchmark] benchmark sink was not updated");
}

main();
