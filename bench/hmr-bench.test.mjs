import { describe, expect, it } from "bun:test";
import {
  assertExpectedCssCompaction,
  assertHmrCorpusShape,
  compareHmrSummaries,
  createHmrScenario,
  DEFAULT_HMR_CORPUS,
  DEFAULT_HMR_MEASURED_RUNS,
  DEFAULT_HMR_PRESET_LOADING,
  DEFAULT_HMR_WARMUP_RUNS,
  environmentMetadata,
  findFreePort,
  hmrPresetTransformCachePreparation,
  renderHmrEntry,
  renderHmrIndex,
  renderHmrMain,
  renderHmrRuntimeCss,
  renderHmrTeacssPreset,
  summarizeHmrSamples,
  waitForDevelopmentCorpus,
} from "./hmr-bench.mjs";

it("defaults the HMR workload to the native literal corpus", () => {
  expect(DEFAULT_HMR_CORPUS).toEqual("native-literal");
});

it("uses the formal 20 measured plus 2 warmup protocol by default", () => {
  expect(DEFAULT_HMR_MEASURED_RUNS).toEqual(20);
  expect(DEFAULT_HMR_WARMUP_RUNS).toEqual(2);
});

it("uses the bare-package preset as the primary HMR workload", () => {
  expect(DEFAULT_HMR_PRESET_LOADING).toEqual("bare-package-preset");
});

it("uses a reported dedicated cache prime when smoke has no warmup", () => {
  expect(hmrPresetTransformCachePreparation({ environment: { TEACSS_PRESET_TRANSFORM_CACHE: "true" }, presetLoading: "local-preset", warmupRuns: 0 })).toEqual("dedicated-untimed-prime");
  expect(hmrPresetTransformCachePreparation({ environment: { TEACSS_PRESET_TRANSFORM_CACHE: "true" }, presetLoading: "local-preset", warmupRuns: 1 })).toEqual("first-scenario-warmup");
  expect(hmrPresetTransformCachePreparation({ environment: { TEACSS_PRESET_TRANSFORM_CACHE: "false" }, presetLoading: "local-preset", warmupRuns: 0 })).toEqual("cache-disabled-no-prime");
  expect(hmrPresetTransformCachePreparation({ environment: {}, presetLoading: "bare-package-preset", warmupRuns: 0 })).toEqual("not-applicable");
});

it("records the true executable runtime, browser, host, repository, and dependency versions", async () => {
  const environment = await environmentMetadata("Chrome benchmark-test");

  expect(environment.browser).toEqual("Chrome benchmark-test");
  expect(environment.runtime).toEqual({ executable: process.execPath, name: "bun", nodeCompatibilityVersion: process.version, version: process.versions.bun });
  expect(environment.bun).toEqual(process.versions.bun);
  expect(environment.bunBinary).toEqual(process.execPath);
  expect(environment.node).toEqual(undefined);
  expect(environment.nodeBinary).toEqual(undefined);
  expect(typeof environment.cpu).toEqual("string");
  expect(environment.gitClean).toEqual(!environment.gitDirty);
  expect(environment.gitUnchangedThroughout).toEqual(false);
  expect(typeof environment.gitCommit).toEqual("string");
  expect(typeof environment.gitDirty).toEqual("boolean");
  expect(typeof environment.gitFingerprint).toEqual("string");
  expect(typeof environment.machine).toEqual("string");
  expect(typeof environment.platform).toEqual("string");
  expect(Object.keys(environment.versions).sort()).toEqual(["playwrightCore", "react", "tailwind", "teacss", "vite"]);
});

describe("createHmrScenario", () => {
  it("keeps the no-op class literal unchanged while changing source text", () => {
    const scenario = createHmrScenario({ mode: "normalized", name: "noop", side: "tailwind" });

    expect(scenario.initialTarget).not.toEqual(scenario.updatedTarget);
    expect(scenario.initialTarget).toContain('className="p-[11.125px]"');
    expect(scenario.updatedTarget).toContain('className="p-[11.125px]"');
    expect(scenario.initialTarget).toContain('data-hmr-revision="0"');
    expect(scenario.updatedTarget).toContain('data-hmr-revision="1"');
    expect(scenario.initialExpectation.revision).toEqual("0");
    expect(scenario.expectation.revision).toEqual("1");
    expect(scenario.mutatedFile).toEqual("src/hmr-target.tsx");
  });

  it("switches to a token that was already present in the stable seed", () => {
    const scenario = createHmrScenario({ mode: "normalized", name: "existing-token", side: "teacss" });

    expect(scenario.seedSource).toContain("p:[12.25px]");
    expect(scenario.initialTarget).toContain('className="p:[11.125px]"');
    expect(scenario.updatedTarget).toContain('className="p:[12.25px]"');
    expect(scenario.expectation.paddingTop).toEqual("12.25px");
  });

  it("does not pre-seed a newly introduced token", () => {
    const scenario = createHmrScenario({ mode: "normalized", name: "new-token", side: "tailwind" });

    expect(scenario.initialTarget.includes("p-[13.375px]")).toEqual(false);
    expect(scenario.seedSource.includes("p-[13.375px]")).toEqual(false);
    expect(scenario.updatedTarget).toContain('className="p-[13.375px]"');
    expect(scenario.expectation.paddingTop).toEqual("13.375px");
  });

  it("reports the removed selector without requiring Tailwind to compact it", () => {
    const tailwind = createHmrScenario({ mode: "normalized", name: "delete-token", side: "tailwind" });
    const teacss = createHmrScenario({ mode: "normalized", name: "delete-token", side: "teacss" });

    expect(tailwind.removedToken).toEqual("p-[14.5px]");
    expect(tailwind.expectedCssCompaction).toEqual(false);
    expect(teacss.removedToken).toEqual("p:[14.5px]");
    expect(teacss.expectedCssCompaction).toEqual(true);
    expect(teacss.updatedTarget.includes(teacss.removedToken)).toEqual(false);
  });

  it("changes the CSS entry for the configuration scenario", () => {
    const tailwind = createHmrScenario({ mode: "defaults", name: "config", side: "tailwind" });
    const teacss = createHmrScenario({ mode: "defaults", name: "config", side: "teacss" });

    expect(tailwind.mutatedFile).toEqual("src/index.css");
    expect(tailwind.initialMutation.includes(":root { --color-benchmark-500")).toEqual(false);
    expect(tailwind.initialMutation.includes("@theme { --color-benchmark-500")).toEqual(false);
    expect(tailwind.updatedMutation).toContain("@theme { --color-benchmark-500: rgb(4 5 6); }");
    expect(renderHmrRuntimeCss()).toContain(":root { --color-benchmark-500: rgb(4 5 6); }");
    expect(teacss.mutatedFile).toEqual("src/index.css");
    expect(teacss.initialMutation.includes(":root { --color-benchmark-500")).toEqual(false);
    expect(teacss.initialMutation.includes("@custom { --color-benchmark-500")).toEqual(false);
    expect(teacss.updatedMutation).toContain("@custom { --color-benchmark-500: rgb(4 5 6); }");
    expect(renderHmrMain("teacss").includes('import "./index.css";')).toEqual(false);
    expect(renderHmrMain("teacss")).toContain('import "./runtime.css";');
    expect(renderHmrMain("tailwind")).toContain('import "./index.css";');
    expect(teacss.initialExpectation.backgroundColor).toEqual("rgba(0, 0, 0, 0)");
    expect(teacss.expectation.backgroundColor).toEqual("rgb(4, 5, 6)");
    expect(teacss.expectedGeneratedToken).toEqual("bg-color:benchmark-500");
    expect(teacss.expectation.revision).toEqual("0");
  });

  it("limits both engines to equivalent generated and HMR target sources", () => {
    const tailwind = createHmrScenario({ mode: "normalized", name: "noop", side: "tailwind" });
    const teacss = createHmrScenario({ mode: "defaults", name: "noop", side: "teacss" });
    const localTeacss = createHmrScenario({ mode: "defaults", name: "noop", presetLoading: "local-preset", side: "teacss" });
    const teacssPreset = renderHmrTeacssPreset("normalized");

    expect(tailwind.initialEntryCss).toContain('@source "./generated/**/*.tsx";');
    expect(tailwind.initialEntryCss).toContain('@source "./hmr-target.tsx";');
    expect(tailwind.initialEntryCss.includes('@source "./**/*.tsx"')).toEqual(false);
    expect(teacss.initialEntryCss).toContain('@preset "@teacss-bench/preset";');
    expect(localTeacss.initialEntryCss).toContain('@preset "../benchmark-preset.mjs";');
    expect(teacss.initialEntryCss.includes("@source")).toEqual(false);
    expect(teacssPreset).toContain("generated");
    expect(teacssPreset).toContain("hmr-(?:seed|target)");
    expect(teacssPreset).toContain("(?:[?].*)?");
    expect(teacssPreset.includes("hmr-entry")).toEqual(false);
  });
});

describe("development corpus correctness", () => {
  const corpus = {
    files: [
      [
        { tailwind: "p-[1px]", tea: "p:[1px]" },
        { tailwind: "w-[2px]", tea: "w:[2px]" },
      ],
    ],
    manifest: { fileCount: 1, occurrenceCount: 2, sha256: "fixture-sha", uniqueCount: 2 },
    pairs: [
      { tailwind: "p-[1px]", tea: "p:[1px]" },
      { tailwind: "w-[2px]", tea: "w:[2px]" },
    ],
  };

  it("accepts the complete rendered source shape", () => {
    expect(
      assertHmrCorpusShape({
        corpus,
        shape: {
          classCounts: [
            ["p:[1px]", 1],
            ["w:[2px]", 1],
          ],
          classTargetCount: 1,
          moduleCount: 1,
          occurrenceCount: 2,
          signature: "fixture-sha",
          targetClasses: [["0-0", "p:[1px] w:[2px]"]],
        },
        side: "teacss",
      }),
    ).toEqual({ classTargetCount: 1, fileCount: 1, occurrenceCount: 2, uniqueCount: 2 });
  });

  it("rejects a rendered source set that omits a corpus class", () => {
    expect(() =>
      assertHmrCorpusShape({
        corpus,
        shape: {
          classCounts: [["p-[1px]", 2]],
          classTargetCount: 1,
          moduleCount: 1,
          occurrenceCount: 2,
          signature: "fixture-sha",
        },
        side: "tailwind",
      }),
    ).toThrow("unique classes");
  });

  it("rejects a per-target class permutation with identical global counts", () => {
    expect(() =>
      assertHmrCorpusShape({
        corpus,
        shape: {
          classCounts: [
            ["p:[1px]", 1],
            ["w:[2px]", 1],
          ],
          classTargetCount: 1,
          moduleCount: 1,
          occurrenceCount: 2,
          signature: "fixture-sha",
          targetClasses: [["0-0", "w:[2px] p:[1px]"]],
        },
        side: "teacss",
      }),
    ).toThrow("target class sequence");
  });

  it("requires the DOM shape and live CSS to be valid in the same poll", async () => {
    const corpus = {
      files: [[{ declaration: "padding:1px", tailwind: "p-[1px]", tea: "p:[1px]" }]],
      manifest: { fileCount: 1, occurrenceCount: 1, sha256: "abc", uniqueCount: 1 },
      pairs: [{ declaration: "padding:1px", tailwind: "p-[1px]", tea: "p:[1px]" }],
    };
    const validShape = { classCounts: [["p:[1px]", 1]], classTargetCount: 1, moduleCount: 1, occurrenceCount: 1, signature: "abc", targetClasses: [["0-0", "p:[1px]"]] };
    const states = [
      { cssSources: [":root{}"], shape: validShape },
      { cssSources: [String.raw`.p\:\[1px\]{padding:1px}`], shape: { ...validShape, occurrenceCount: 0 } },
      { cssSources: [String.raw`.p\:\[1px\]{padding:1px}`], shape: validShape },
    ];
    let evaluations = 0;
    const page = {
      evaluate: async () => states[Math.min(evaluations++, states.length - 1)],
      waitForTimeout: async () => undefined,
    };

    expect(await waitForDevelopmentCorpus(page, corpus, "teacss", 1_000)).toEqual({ classTargetCount: 1, declarations: 1, fileCount: 1, occurrenceCount: 1, uniqueCount: 1 });
    expect(evaluations).toEqual(3);
  });
});

describe("summarizeHmrSamples", () => {
  it("summarizes raw edit-to-acknowledgement timings with nearest-rank p95", () => {
    const summary = summarizeHmrSamples([
      { browserSettleMs: 1, totalMs: 10, writeMs: 2 },
      { browserSettleMs: 3, totalMs: 30, writeMs: 6 },
      { browserSettleMs: 2, totalMs: 20, writeMs: 4 },
    ]);

    expect(summary.totalMs).toEqual({ count: 3, max: 30, median: 20, min: 10, p95: 30, spread: 20 });
    expect(summary.writeMs.median).toEqual(4);
    expect(summary.browserSettleMs.p95).toEqual(3);
  });
});

describe("delete-token correctness", () => {
  it("requires TeaCSS to remove its obsolete selector and Tailwind to retain its cached selector", () => {
    const teacss = createHmrScenario({ mode: "normalized", name: "delete-token", side: "teacss" });
    const tailwind = createHmrScenario({ mode: "normalized", name: "delete-token", side: "tailwind" });

    expect(assertExpectedCssCompaction({ removedRulePresent: false }, teacss)).toEqual(true);
    expect(assertExpectedCssCompaction({ removedRulePresent: true }, tailwind)).toEqual(false);
  });

  it("rejects a stale TeaCSS virtual stylesheet", () => {
    const teacss = createHmrScenario({ mode: "normalized", name: "delete-token", side: "teacss" });
    let message;
    try {
      assertExpectedCssCompaction({ removedRulePresent: true }, teacss);
    } catch (error) {
      message = error instanceof Error ? error.message : String(error);
    }

    expect(message).toEqual("teacss delete-token CSS compaction mismatch: expected true, received false");
  });

  it("does not publish a ratio for different selector-retention policies", () => {
    const summary = {
      tailwind: { totalMs: { median: 10 } },
      teacss: { totalMs: { median: 20 } },
    };

    expect(compareHmrSummaries(summary, "delete-token")).toEqual({
      acknowledgement: "user-visible DOM and required stylesheet state",
      comparable: false,
      policyInclusive: true,
      totalMedianRatio: null,
    });
    expect(compareHmrSummaries(summary, "new-token").totalMedianRatio).toEqual(2);
  });
});

describe("HMR runtime contract", () => {
  it("self-accepts the target and acknowledges Vite only after checking computed style", () => {
    const source = renderHmrEntry();

    expect(source).toContain('import.meta.hot.accept("./hmr-target"');
    expect(source).toContain('import.meta.hot.on("vite:afterUpdate", (payload) =>');
    expect(source.includes('import.meta.hot.on("vite:afterUpdate", async')).toEqual(false);
    expect(source).toContain("getComputedStyle");
    expect(source).toContain("target.dataset.hmrRevision");
    expect(source).toContain("pending.expectedCssCompaction");
    expect(source).toContain('import.meta.hot.send("bench:applied"');
  });

  it("uses an inline favicon so browser diagnostics remain network-clean", () => {
    const html = renderHmrIndex();

    expect(html).toContain('rel="icon" href="data:image/svg+xml');
    expect(html).toContain('<div id="root"></div>');
    expect(html).toContain('src="/src/main.tsx"');
  });

  it("allocates a fixed non-Storybook localhost port", async () => {
    const fakeServer = {
      address: () => ({ address: "127.0.0.1", family: "IPv4", port: 41_001 }),
      close: (callback) => callback(),
      listen: (_port, _host, callback) => callback(),
      once: () => fakeServer,
    };
    const port = await findFreePort("127.0.0.1", { createServer: () => fakeServer });

    expect(Number.isSafeInteger(port)).toEqual(true);
    expect(port > 0).toEqual(true);
    expect(port).not.toEqual(3000);
  });
});
