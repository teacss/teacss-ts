import { cpus } from "node:os";
import { createDefiner } from "../src/index";
import { toClassString } from "../src/merge";

const defineRecipe = createDefiner({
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

function assertKeys(name: string, actual: readonly string[], expected: readonly string[]): void {
  if (actual.length === expected.length) {
    let matches = true;
    for (let index = 0; index < actual.length; index++) {
      if (actual[index] !== expected[index]) {
        matches = false;
        break;
      }
    }
    if (matches) return;
  }

  throw new Error(`[recipe benchmark] ${name}: expected keys ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`);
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

const rootDefinition = {
  parts: {
    root: "d:inline-flex p:2",
  },
  variants: {
    tone: {
      primary: {
        root: "bg-color:blue-500",
      },
      danger: {
        root: "bg-color:red-500",
      },
    },
  },
  defaultVariants: {
    tone: "primary",
  },
} as const;

const rootRecipe = defineRecipe(rootDefinition);
const rootProps = {
  tone: "danger",
} as const;
const rootResult = rootRecipe(rootProps);

const multiRecipe = defineRecipe({
  parts: {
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

const tabs = defineRecipe({
  parts: {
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
  ],
});
const tabsResult = tabs();
const selectedTabsResult = tabs({
  isSelected: true,
});

const manyVariants = defineRecipe({
  parts: {
    root: "d:block",
  },
  variants: {
    v0: {
      off: {},
      on: {
        root: "bench-v0:on",
      },
    },
    v1: {
      off: {},
      on: {
        root: "bench-v1:on",
      },
    },
    v2: {
      off: {},
      on: {
        root: "bench-v2:on",
      },
    },
    v3: {
      off: {},
      on: {
        root: "bench-v3:on",
      },
    },
    v4: {
      off: {},
      on: {
        root: "bench-v4:on",
      },
    },
    v5: {
      off: {},
      on: {
        root: "bench-v5:on",
      },
    },
    v6: {
      off: {},
      on: {
        root: "bench-v6:on",
      },
    },
    v7: {
      off: {},
      on: {
        root: "bench-v7:on",
      },
    },
    v8: {
      off: {},
      on: {
        root: "bench-v8:on",
      },
    },
    v9: {
      off: {},
      on: {
        root: "bench-v9:on",
      },
    },
    v10: {
      off: {},
      on: {
        root: "bench-v10:on",
      },
    },
    v11: {
      off: {},
      on: {
        root: "bench-v11:on",
      },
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
const manyVariantsResult = manyVariants();

const classNameRecipe = defineRecipe({
  parts: {
    root: "d:block p:2",
  },
});
const classNameResult = classNameRecipe();

const baseRecipe = defineRecipe({
  parts: {
    root: "d:inline-flex p:2",
  },
  variants: {
    tone: {
      neutral: {
        root: "bg-color:gray-100",
      },
      accent: {
        root: "bg-color:blue-500",
      },
    },
  },
  defaultVariants: {
    tone: "neutral",
  },
});

const oneLevelRecipe = defineRecipe({
  extend: baseRecipe,
  parts: {
    root: "font-weight:700",
  },
  variants: {
    tone: {
      accent: {
        root: "text-color:white",
      },
    },
  },
});

const nestedRecipe = defineRecipe({
  extend: oneLevelRecipe,
  parts: {
    root: "border-width:1",
  },
  variants: {
    tone: {
      accent: {
        root: "outline-width:1",
      },
    },
  },
});

function validateOutputs(): void {
  assertOutput("root definition", defineRecipe(rootDefinition)({ tone: "danger" }).root(), "d:inline-flex p:2 bg-color:red-500");
  assertKeys("root recipe call", Object.keys(rootResult), ["root"]);
  assertOutput("captured root resolver", rootResult.root(), "d:inline-flex p:2 bg-color:red-500");

  assertOutput("multi-part root", multiResult.root(), "d:flex gap:2 p:4");
  assertOutput("multi-part icon", multiResult.icon(), "inline-size:3x inline-size:4x");
  assertOutput("multi-part label", multiResult.label(), "font-size:1x font-size:2x");

  assertOutput("render-prop selected", tabsResult.tab({ isSelected: true }), "p:2 border-width:1 text-color:blue-700 font-weight:700 bg-color:blue-100");
  assertOutput("render-prop branchless", tabsResult.tab({ isSelected: false }), "p:2 border-width:1 text-color:blue-700");
  assertOutput("compound enter", tabsResult.tab({ isSelected: true }), "p:2 border-width:1 text-color:blue-700 font-weight:700 bg-color:blue-100");
  assertOutput("compound leave", selectedTabsResult.tab({ isSelected: false }), "p:2 border-width:1 text-color:blue-700");

  assertOutput("many variants sparse override", manyVariantsResult.root({ v11: "on" }), "d:block bench-v11:on");
  assertOutput("className override", classNameResult.root({ className: "p:6" }), "d:block p:2 p:6");

  assertOutput("one-level extension", oneLevelRecipe({ tone: "accent" }).root(), "d:inline-flex p:2 font-weight:700 bg-color:blue-500 text-color:white");
  assertOutput("nested extension", nestedRecipe({ tone: "accent" }).root(), "d:inline-flex p:2 font-weight:700 border-width:1 bg-color:blue-500 text-color:white outline-width:1");
}

let renderPropSelected = false;

const benchmarks: readonly BenchmarkCase[] = [
  {
    name: "root/definition",
    run: () => defineRecipe(rootDefinition),
  },
  {
    name: "root/recipe-call",
    run: () => rootRecipe(rootProps),
  },
  {
    name: "root/recipe-end-to-end",
    run: () => rootRecipe(rootProps).root(),
  },
  {
    name: "root/captured-resolver",
    run: () => rootResult.root(),
  },
  {
    name: "parts/one-resolver",
    run: () => multiResult.root(),
  },
  {
    name: "parts/all-resolvers",
    run: () => {
      multiResult.root();
      multiResult.icon();
      return multiResult.label();
    },
  },
  {
    name: "parts/render-prop-override",
    run: () => {
      renderPropSelected = !renderPropSelected;
      return tabsResult.tab({
        isSelected: renderPropSelected,
      });
    },
  },
  {
    name: "parts/compound-enter",
    run: () =>
      tabsResult.tab({
        isSelected: true,
      }),
  },
  {
    name: "parts/compound-leave",
    run: () =>
      selectedTabsResult.tab({
        isSelected: false,
      }),
  },
  {
    name: "parts/many-variants-sparse-override",
    run: () =>
      manyVariantsResult.root({
        v11: "on",
      }),
  },
  {
    name: "parts/className-override",
    run: () =>
      classNameResult.root({
        className: "p:6",
      }),
  },
  {
    name: "extend/one-level",
    run: () => oneLevelRecipe({ tone: "accent" }).root(),
  },
  {
    name: "extend/nested",
    run: () => nestedRecipe({ tone: "accent" }).root(),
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
