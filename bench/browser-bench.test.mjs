import { afterEach, describe, expect, it } from "bun:test";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  assertCdpMetrics,
  assertPageContract,
  assertRuntimeFailures,
  browserRunCounts,
  compareBrowserSummaries,
  createBrowserComparison,
  createBrowserContextOptions,
  createPreviewConfig,
  DEFAULT_BROWSER_PRESET_LOADING,
  diffClassApplicationMetrics,
  extractCdpMetrics,
  measureProductionPage,
  prepareBrowserOutput,
  resolveChromeLaunchOptions,
  runBrowserSamples,
  summarizeBrowserSamples,
  validateBrowserOutput,
} from "./browser-bench.mjs";

const temporaryRoots = [];
const browserCorpus = {
  files: [
    [
      { tailwind: "p-[1px]", tea: "p:[1px]" },
      { tailwind: "w-[2px]", tea: "w:[2px]" },
    ],
  ],
  manifest: { fileCount: 1, occurrenceCount: 2, sha256: "abc", uniqueCount: 2 },
  pairs: [
    { declaration: "padding:1px", tailwind: "p-[1px]", tea: "p:[1px]" },
    { declaration: "width:2px", tailwind: "w-[2px]", tea: "w:[2px]" },
  ],
};

function browserIdentity(side, overrides = {}) {
  const classCounts =
    side === "teacss"
      ? [
          ["p:[1px]", 1],
          ["w:[2px]", 1],
        ]
      : [
          ["p-[1px]", 1],
          ["w-[2px]", 1],
        ];
  return {
    classCounts,
    classEffectObserved: true,
    classTargetCount: 1,
    classesRestored: true,
    devicePixelRatio: 1,
    geometryFingerprint: "geometry-styled",
    geometryRestored: true,
    height: 900,
    layoutChecksum: 900,
    layoutRestored: true,
    lcpMarkerObserved: true,
    liveCssSources: side === "teacss" ? [String.raw`.p\:\[1px\]{padding:1px}.w\:\[2px\]{width:2px}`] : [String.raw`.p-\[1px\]{padding:1px}.w-\[2px\]{width:2px}`],
    moduleCount: 1,
    nodeCount: 106,
    occurrenceCount: 2,
    signature: "abc",
    targetClasses: [["0-0", side === "teacss" ? "p:[1px] w:[2px]" : "p-[1px] w-[2px]"]],
    unclassedGeometryFingerprint: "geometry-unclassed",
    width: 1_440,
    ...overrides,
  };
}

afterEach(async () => {
  await Promise.all(temporaryRoots.splice(0).map((root) => rm(root, { force: true, recursive: true })));
});

function sample({ cls, fcpMs, heapBytes, layoutMs, lcpMs, navigationMs, nodes, styleMs, taskMs }) {
  return {
    metrics: {
      cls,
      classApplyLayoutCount: 1,
      classApplyLayoutMs: layoutMs,
      classApplyRecalcStyleCount: 1,
      classApplyRecalcStyleMs: styleMs,
      classApplyTaskMs: taskMs,
      classApplyWallMs: taskMs,
      domContentLoadedMs: navigationMs - 2,
      fcpMs,
      jsHeapUsedBytes: heapBytes,
      layoutCount: 2,
      layoutMs,
      lcpMs,
      navigationMs,
      nodes,
      recalcStyleCount: 3,
      recalcStyleMs: styleMs,
      settledWallMs: navigationMs + 500,
      taskMs,
    },
  };
}

describe("browser benchmark reporting", () => {
  it("uses the bare-package preset for production browser builds", () => {
    expect(DEFAULT_BROWSER_PRESET_LOADING).toEqual("bare-package-preset");
  });

  it("summarizes every available browser and CDP metric", () => {
    const summary = summarizeBrowserSamples([sample({ cls: 0, fcpMs: 8, heapBytes: 1_000, layoutMs: 2, lcpMs: 10, navigationMs: 10, nodes: 100, styleMs: 3, taskMs: 4 }), sample({ cls: 0.2, fcpMs: 18, heapBytes: 3_000, layoutMs: 4, lcpMs: 20, navigationMs: 20, nodes: 100, styleMs: 5, taskMs: 8 })]);

    expect(summary.navigationMs.median).toEqual(15);
    expect(summary.classApplyRecalcStyleMs.median).toEqual(4);
    expect(summary.classApplyLayoutMs.median).toEqual(3);
    expect(summary.classApplyTaskMs.median).toEqual(6);
    expect(summary.fcpMs.median).toEqual(13);
    expect(summary.lcpMs.median).toEqual(15);
    expect(summary.lcpMs.count).toEqual(2);
    expect(summary.cls.median).toEqual(0.1);
    expect(summary.recalcStyleMs.median).toEqual(4);
    expect(summary.layoutMs.median).toEqual(3);
    expect(summary.taskMs.median).toEqual(6);
    expect(summary.jsHeapUsedBytes.median).toEqual(2_000);
    expect(summary.nodes.median).toEqual(100);
    expect(summary.settledWallMs).toEqual(undefined);
  });

  it("rejects partially missing metrics instead of comparing different sample sets", () => {
    expect(() => summarizeBrowserSamples([sample({ cls: 0, fcpMs: 8, heapBytes: 1_000, layoutMs: 2, lcpMs: null, navigationMs: 10, nodes: 100, styleMs: 3, taskMs: 4 }), sample({ cls: 0, fcpMs: 8, heapBytes: 1_000, layoutMs: 2, lcpMs: 20, navigationMs: 10, nodes: 100, styleMs: 3, taskMs: 4 })])).toThrow(
      "partially missing",
    );
  });

  it("converts available CDP duration metrics to milliseconds", () => {
    const metrics = extractCdpMetrics({
      metrics: [
        { name: "RecalcStyleDuration", value: 0.012 },
        { name: "LayoutDuration", value: 0.034 },
        { name: "TaskDuration", value: 0.056 },
        { name: "JSHeapUsedSize", value: 7_000 },
        { name: "Nodes", value: 800 },
        { name: "RecalcStyleCount", value: 9 },
        { name: "LayoutCount", value: 10 },
      ],
    });

    expect(metrics.recalcStyleMs).toEqual(12);
    expect(metrics.layoutMs).toEqual(34);
    expect(metrics.taskMs).toEqual(56);
    expect(metrics.jsHeapUsedBytes).toEqual(7_000);
    expect(metrics.nodes).toEqual(800);
    expect(metrics.recalcStyleCount).toEqual(9);
    expect(metrics.layoutCount).toEqual(10);
  });

  it("reports only the CDP work added while restoring benchmark classes", () => {
    expect(diffClassApplicationMetrics({ layoutCount: 7, layoutMs: 11, recalcStyleCount: 9, recalcStyleMs: 17, taskMs: 23 }, { layoutCount: 5, layoutMs: 4, recalcStyleCount: 6, recalcStyleMs: 7, taskMs: 10 }, 3)).toEqual({
      classApplyLayoutCount: 2,
      classApplyLayoutMs: 7,
      classApplyRecalcStyleCount: 3,
      classApplyRecalcStyleMs: 10,
      classApplyTaskMs: 13,
      classApplyWallMs: 3,
    });
  });

  it("rejects a negative CDP delta instead of reporting a zero", () => {
    expect(() => diffClassApplicationMetrics({ layoutCount: 4, layoutMs: 3, recalcStyleCount: 5, recalcStyleMs: 6, taskMs: 7 }, { layoutCount: 5, layoutMs: 3, recalcStyleCount: 5, recalcStyleMs: 6, taskMs: 7 }, 1)).toThrow("layoutCount decreased");
  });

  it("keeps unavailable CDP metrics explicit", () => {
    expect(extractCdpMetrics({ metrics: [] })).toEqual({
      jsHeapUsedBytes: null,
      layoutCount: null,
      layoutMs: null,
      nodes: null,
      recalcStyleCount: null,
      recalcStyleMs: null,
      taskMs: null,
    });
  });

  it("fails closed when a required CDP metric is unavailable", () => {
    expect(() => assertCdpMetrics(extractCdpMetrics({ metrics: [] }), "sample")).toThrow("missing required CDP metrics");
  });

  it("reports TeaCSS-to-Tailwind median ratios without dividing by zero", () => {
    const tailwind = summarizeBrowserSamples([sample({ cls: 0, fcpMs: 8, heapBytes: 1_000, layoutMs: 2, lcpMs: 10, navigationMs: 10, nodes: 100, styleMs: 3, taskMs: 4 })]);
    const teacss = summarizeBrowserSamples([sample({ cls: 0, fcpMs: 16, heapBytes: 2_000, layoutMs: 4, lcpMs: 20, navigationMs: 20, nodes: 100, styleMs: 6, taskMs: 8 })]);
    const comparison = compareBrowserSummaries({ tailwind, teacss });

    expect(comparison.classApplyWallMs).toEqual(2);
    expect(comparison.classApplyRecalcStyleMs).toEqual(2);
    expect(comparison.classApplyLayoutMs).toEqual(2);
    expect(comparison.navigationMs).toEqual(undefined);
    expect(comparison.fcpMs).toEqual(undefined);
    expect(comparison.recalcStyleMs).toEqual(undefined);

    expect(createBrowserComparison({ geometryFingerprints: { tailwind: "tailwind-geometry", teacss: "teacss-geometry" }, summary: { tailwind, teacss } })).toEqual({
      comparable: false,
      geometryEquivalent: false,
      metrics: null,
      reason: "restored terminal geometry differs between TeaCSS and Tailwind",
      unclassedGeometryEquivalent: false,
    });

    expect(
      createBrowserComparison({
        geometryFingerprints: { tailwind: "styled", teacss: "styled" },
        summary: { tailwind, teacss },
        unclassedGeometryFingerprints: { tailwind: "tailwind-unclassed", teacss: "teacss-unclassed" },
      }),
    ).toEqual({
      comparable: false,
      geometryEquivalent: true,
      metrics: null,
      reason: "class-free baseline geometry differs between TeaCSS and Tailwind",
      unclassedGeometryEquivalent: false,
    });

    const comparable = createBrowserComparison({
      geometryFingerprints: { tailwind: "styled", teacss: "styled" },
      summary: { tailwind, teacss },
      unclassedGeometryFingerprints: { tailwind: "unclassed", teacss: "unclassed" },
    });
    expect(comparable.comparable).toEqual(true);
    expect(comparable.geometryEquivalent).toEqual(true);
    expect(comparable.unclassedGeometryEquivalent).toEqual(true);
    expect(comparable.metrics.classApplyWallMs).toEqual(2);
  });
});

describe("browser benchmark correctness gates", () => {
  it("accepts the expected fixture signature, node count, and viewport", () => {
    const identity = {
      classEffectObserved: true,
      classTargetCount: 5_000,
      classesRestored: true,
      devicePixelRatio: 1,
      geometryFingerprint: "geometry",
      geometryRestored: true,
      height: 900,
      layoutChecksum: 900,
      layoutRestored: true,
      lcpMarkerObserved: true,
      nodeCount: 5_105,
      signature: "abc",
      unclassedGeometryFingerprint: "unclassed",
      width: 1_440,
    };

    expect(assertPageContract({ expectedNodeCount: 5_105, expectedSignature: "abc", identity, viewport: { deviceScaleFactor: 1, height: 900, width: 1_440 } })).toEqual(5_105);
  });

  it("uses the first valid page as the mirrored DOM node-count baseline", () => {
    const identity = {
      classEffectObserved: true,
      classTargetCount: 5_000,
      classesRestored: true,
      devicePixelRatio: 1,
      geometryFingerprint: "geometry",
      geometryRestored: true,
      height: 900,
      layoutChecksum: 900,
      layoutRestored: true,
      lcpMarkerObserved: true,
      nodeCount: 5_105,
      signature: "abc",
      unclassedGeometryFingerprint: "unclassed",
      width: 1_440,
    };

    expect(assertPageContract({ expectedSignature: "abc", identity, viewport: { deviceScaleFactor: 1, height: 900, width: 1_440 } })).toEqual(5_105);
  });

  it("rejects mismatched page identity before recording a sample", () => {
    const identity = { classTargetCount: 5_000, devicePixelRatio: 1, height: 900, lcpMarkerObserved: true, nodeCount: 5_104, signature: "wrong", width: 1_440 };

    expect(() => assertPageContract({ expectedNodeCount: 5_105, expectedSignature: "abc", identity, viewport: { deviceScaleFactor: 1, height: 900, width: 1_440 } })).toThrow("signature");
  });

  it("rejects a sample whose LCP did not come from the React fixture marker", () => {
    const identity = { classTargetCount: 5_000, devicePixelRatio: 1, height: 900, lcpMarkerObserved: false, nodeCount: 5_105, signature: "abc", width: 1_440 };

    expect(() => assertPageContract({ expectedNodeCount: 5_105, expectedSignature: "abc", identity, viewport: { deviceScaleFactor: 1, height: 900, width: 1_440 } })).toThrow("LCP marker");
  });

  it("fails the run when the page reports browser runtime errors", () => {
    expect(() => assertRuntimeFailures([{ detail: "boom", kind: "pageerror" }])).toThrow("pageerror: boom");
  });

  it("allows a clean page", () => {
    expect(assertRuntimeFailures([])).toEqual(undefined);
  });
});

describe("Chrome launch configuration", () => {
  it("prefers an explicit local Chrome executable", () => {
    expect(resolveChromeLaunchOptions("/Applications/Chrome")).toEqual({ executablePath: "/Applications/Chrome", headless: true });
  });

  it("uses Playwright's installed Chrome channel otherwise", () => {
    expect(resolveChromeLaunchOptions()).toEqual({ channel: "chrome", headless: true });
  });

  it("creates a fresh deterministic context contract for each sample", () => {
    expect(createBrowserContextOptions({ deviceScaleFactor: 1, height: 900, width: 1_440 })).toEqual({
      colorScheme: "light",
      deviceScaleFactor: 1,
      locale: "en-US",
      reducedMotion: "reduce",
      serviceWorkers: "block",
      viewport: { height: 900, width: 1_440 },
    });
  });
});

describe("production server protocol", () => {
  it("rejects production CSS that omits a frozen corpus selector", async () => {
    const corpus = {
      pairs: [
        { tailwind: "p-[1px]", tea: "p:[1px]" },
        { tailwind: "w-[1px]", tea: "w:[1px]" },
      ],
    };
    const collectMetrics = async () => ({ css: { classSelectors: ["p:[1px]"] }, total: { rawBytes: 1 } });

    await expect(validateBrowserOutput({ corpus, outDir: "/unused", side: "teacss" }, { collectMetrics })).rejects.toThrow("missing");
  });

  it("keeps production CSS coverage and output metadata in the report", async () => {
    const corpus = { pairs: [{ tailwind: "p-[1px]", tea: "p:[1px]" }] };
    const metrics = { css: { classSelectors: ["p:[1px]", "framework-extra"] }, total: { rawBytes: 123 } };
    const result = await validateBrowserOutput({ corpus, outDir: "/unused", side: "teacss" }, { collectMetrics: async () => metrics, validateDeclarations: () => ({ declarations: 1 }) });

    expect(result.coverage).toEqual({ actualCount: 2, complete: true, expectedCount: 1, extra: ["framework-extra"], missing: [] });
    expect(result.declarations).toEqual({ declarations: 1 });
    expect(result.output).toEqual({ css: {}, total: { rawBytes: 123 } });
  });

  it("uses a dynamic loopback port and never reserves the Storybook port", () => {
    const config = createPreviewConfig({ outDir: "/tmp/dist", root: "/tmp/fixture" });

    expect(config.root).toEqual("/tmp/fixture");
    expect(config.build.outDir).toEqual("/tmp/dist");
    expect(config.preview).toEqual({ host: "127.0.0.1", port: 0, strictPort: true });
    expect(config.preview.port === 3_000).toEqual(false);
  });

  it("uses one warmup and three samples for quick runs", () => {
    expect(browserRunCounts(true)).toEqual({ measuredRuns: 3, warmupRuns: 1 });
  });

  it("uses two warmups and twenty samples for standard p95 runs", () => {
    expect(browserRunCounts(false)).toEqual({ measuredRuns: 20, warmupRuns: 2 });
  });

  it("prevents Chrome's implicit favicon request without adding a network dependency", async () => {
    const root = await mkdtemp(join(tmpdir(), "browser-bench-output-"));
    temporaryRoots.push(root);
    await writeFile(join(root, "index.html"), "<html><head><title>fixture</title></head><body></body></html>");

    await prepareBrowserOutput(root);

    expect(await readFile(join(root, "index.html"), "utf8")).toEqual('<html><head><title>fixture</title><link rel="icon" href="data:," /></head><body></body></html>');
  });
});

describe("browser sample protocol", () => {
  it("warms both engines, alternates measured order, and preserves raw samples", async () => {
    const observed = [];
    const measure = async ({ side }) => {
      observed.push(side);
      return {
        failures: [],
        identity: browserIdentity(side),
        metrics: sample({ cls: 0, fcpMs: 8, heapBytes: 1_000, layoutMs: 2, lcpMs: 9, navigationMs: 10, nodes: 100, styleMs: 3, taskMs: 4 }).metrics,
      };
    };

    const result = await runBrowserSamples({
      browser: {},
      corpus: browserCorpus,
      endpoints: { tailwind: "http://tailwind.test", teacss: "http://teacss.test" },
      expectedSignature: "abc",
      measure,
      measuredRuns: 3,
      mode: "normalized",
      viewport: { deviceScaleFactor: 1, height: 900, width: 1_440 },
      warmupRuns: 1,
    });

    expect(observed).toEqual(["teacss", "tailwind", "teacss", "tailwind", "tailwind", "teacss", "teacss", "tailwind"]);
    expect(result.samples.teacss.length).toEqual(3);
    expect(result.samples.tailwind.length).toEqual(3);
    expect(result.samples.teacss[0].index).toEqual(0);
    expect(result.samples.teacss[0].mode).toEqual("normalized");
    expect(result.samples.teacss[0].side).toEqual("teacss");
    expect(result.samples.tailwind[1].index).toEqual(1);
    expect(result.samples.tailwind[1].mode).toEqual("normalized");
    expect(result.samples.tailwind[1].side).toEqual("tailwind");
    expect(result.summary.teacss.navigationMs.median).toEqual(10);
    expect(result.summary.tailwind.navigationMs.median).toEqual(10);
    expect(result.expectedNodeCount).toEqual(106);
    expect(result.expectedClassTargetCount).toEqual(1);
    expect(result.geometryFingerprints).toEqual({ tailwind: "geometry-styled", teacss: "geometry-styled" });
    expect(result.geometryEquivalent).toEqual(true);
    expect(result.unclassedGeometryFingerprints).toEqual({ tailwind: "geometry-unclassed", teacss: "geometry-unclassed" });
    expect(result.unclassedGeometryEquivalent).toEqual(true);
    expect(result.corpusShape).toEqual({ classTargetCount: 1, fileCount: 1, occurrenceCount: 2, uniqueCount: 2 });
    expect(result.samples.teacss[0].identity.liveCssSources).toEqual(undefined);
    expect(result.samples.teacss[0].identity.liveDeclarations).toEqual(2);
  });

  it("rejects DOM divergence between mirrored samples", async () => {
    let nodeCount = 5_105;
    const measure = async ({ side }) => ({
      failures: [],
      identity: browserIdentity(side, { nodeCount: nodeCount-- }),
      metrics: sample({ cls: 0, fcpMs: 8, heapBytes: 1_000, layoutMs: 2, lcpMs: 9, navigationMs: 10, nodes: 100, styleMs: 3, taskMs: 4 }).metrics,
    });

    await expect(
      runBrowserSamples({
        browser: {},
        corpus: browserCorpus,
        endpoints: { tailwind: "http://tailwind.test", teacss: "http://teacss.test" },
        expectedSignature: "abc",
        measure,
        measuredRuns: 1,
        mode: "normalized",
        viewport: { deviceScaleFactor: 1, height: 900, width: 1_440 },
        warmupRuns: 0,
      }),
    ).rejects.toThrow("DOM node count");
  });

  it("rejects mirrored samples that share the same undersized corpus", async () => {
    const measure = async ({ side }) => ({
      failures: [],
      identity: browserIdentity(side, { occurrenceCount: 1 }),
      metrics: sample({ cls: 0, fcpMs: 8, heapBytes: 1_000, layoutMs: 2, lcpMs: 9, navigationMs: 10, nodes: 100, styleMs: 3, taskMs: 4 }).metrics,
    });

    await expect(
      runBrowserSamples({
        browser: {},
        corpus: browserCorpus,
        endpoints: { tailwind: "http://tailwind.test", teacss: "http://teacss.test" },
        expectedSignature: "abc",
        measure,
        measuredRuns: 1,
        mode: "normalized",
        viewport: { deviceScaleFactor: 1, height: 900, width: 1_440 },
        warmupRuns: 0,
      }),
    ).rejects.toThrow("occurrence count");
  });

  it("rejects divergent restored geometry and missing live stylesheet rules", async () => {
    const metrics = sample({ cls: 0, fcpMs: 8, heapBytes: 1_000, layoutMs: 2, lcpMs: 9, navigationMs: 10, nodes: 100, styleMs: 3, taskMs: 4 }).metrics;
    const divergentLayout = async ({ side }) => ({
      failures: [],
      identity: browserIdentity(side, { geometryFingerprint: `${side}-geometry`, layoutChecksum: side === "teacss" ? 901 : 900 }),
      metrics,
    });

    await expect(
      runBrowserSamples({
        browser: {},
        corpus: browserCorpus,
        endpoints: { tailwind: "http://tailwind.test", teacss: "http://teacss.test" },
        expectedSignature: "abc",
        measure: divergentLayout,
        measuredRuns: 1,
        mode: "normalized",
        viewport: { deviceScaleFactor: 1, height: 900, width: 1_440 },
        warmupRuns: 0,
      }),
    ).rejects.toThrow("geometry fingerprint");

    const diagnostic = await runBrowserSamples({
      browser: {},
      corpus: browserCorpus,
      endpoints: { tailwind: "http://tailwind.test", teacss: "http://teacss.test" },
      expectedSignature: "abc",
      measure: divergentLayout,
      measuredRuns: 1,
      mode: "normalized",
      requireMirroredGeometry: false,
      viewport: { deviceScaleFactor: 1, height: 900, width: 1_440 },
      warmupRuns: 0,
    });
    expect(diagnostic.geometryFingerprints).toEqual({ tailwind: "tailwind-geometry", teacss: "teacss-geometry" });
    expect(diagnostic.geometryEquivalent).toEqual(false);

    const divergentBaseline = async ({ side }) => ({
      failures: [],
      identity: browserIdentity(side, { unclassedGeometryFingerprint: `${side}-unclassed` }),
      metrics,
    });
    await expect(
      runBrowserSamples({
        browser: {},
        corpus: browserCorpus,
        endpoints: { tailwind: "http://tailwind.test", teacss: "http://teacss.test" },
        expectedSignature: "abc",
        measure: divergentBaseline,
        measuredRuns: 1,
        mode: "normalized",
        viewport: { deviceScaleFactor: 1, height: 900, width: 1_440 },
        warmupRuns: 0,
      }),
    ).rejects.toThrow("class-free baseline geometry fingerprint");

    await expect(
      runBrowserSamples({
        browser: {},
        corpus: browserCorpus,
        endpoints: { tailwind: "http://tailwind.test", teacss: "http://teacss.test" },
        expectedSignature: "abc",
        measure: async ({ side }) => ({ failures: [], identity: browserIdentity(side, { classEffectObserved: false }), metrics }),
        measuredRuns: 1,
        mode: "normalized",
        viewport: { deviceScaleFactor: 1, height: 900, width: 1_440 },
        warmupRuns: 0,
      }),
    ).rejects.toThrow("no observable layout effect");

    await expect(
      runBrowserSamples({
        browser: {},
        corpus: browserCorpus,
        endpoints: { tailwind: "http://tailwind.test", teacss: "http://teacss.test" },
        expectedSignature: "abc",
        measure: async ({ side }) => ({ failures: [], identity: browserIdentity(side, { targetClasses: [["0-0", side === "teacss" ? "w:[2px] p:[1px]" : "w-[2px] p-[1px]"]] }), metrics }),
        measuredRuns: 1,
        mode: "normalized",
        viewport: { deviceScaleFactor: 1, height: 900, width: 1_440 },
        warmupRuns: 0,
      }),
    ).rejects.toThrow("target class sequence");

    await expect(
      runBrowserSamples({
        browser: {},
        corpus: browserCorpus,
        endpoints: { tailwind: "http://tailwind.test", teacss: "http://teacss.test" },
        expectedSignature: "abc",
        measure: async ({ side }) => ({ failures: [], identity: browserIdentity(side, { liveCssSources: [":root{}"] }), metrics }),
        measuredRuns: 1,
        mode: "normalized",
        viewport: { deviceScaleFactor: 1, height: 900, width: 1_440 },
        warmupRuns: 0,
      }),
    ).rejects.toThrow("missing");
  });
});

describe("production page measurement", () => {
  it("captures browser and CDP metrics in a fresh context and closes it", async () => {
    let closed = false;
    let contextOptions;
    const events = [];
    const page = {
      evaluate: async (operation) => {
        events.push(operation.name);
        if (operation.name === "settlePage") return undefined;
        if (operation.name === "collectNavigationMetrics") return { cls: 0, domContentLoadedMs: 8, fcpMs: 9, lcpMs: 10, navigationMs: 12 };
        if (operation.name === "collectPageIdentity")
          return { classesRestored: true, classTargetCount: 5_000, devicePixelRatio: 1, geometryFingerprint: "styled-geometry", height: 900, lcpMarkerObserved: true, liveCssSources: [":root{}"], nodeCount: 5_105, signature: "abc", targetClassSequenceValid: true, width: 1_440 };
        if (operation.name === "prepareClassApplication") return { geometryFingerprint: "styled-geometry", layoutChecksum: 900, targetCount: 5_000, unclassedGeometryFingerprint: "unclassed-geometry", unclassedLayoutChecksum: 100 };
        return {
          layoutChecksum: 900,
          targetCount: 5_000,
          wallMs: 3,
        };
      },
      goto: async () => ({ ok: () => true, status: () => 200 }),
      on: () => undefined,
      waitForTimeout: async () => undefined,
    };
    const session = {
      detach: async () => undefined,
      send: async (method) => {
        events.push(method);
        return method === "Performance.getMetrics"
          ? {
              metrics: [
                { name: "RecalcStyleDuration", value: 0.004 },
                { name: "LayoutDuration", value: 0.003 },
                { name: "TaskDuration", value: 0.005 },
                { name: "JSHeapUsedSize", value: 7_000 },
                { name: "Nodes", value: 100 },
                { name: "RecalcStyleCount", value: 2 },
                { name: "LayoutCount", value: 1 },
              ],
            }
          : undefined;
      },
    };
    const context = {
      addInitScript: async () => undefined,
      close: async () => {
        closed = true;
      },
      newCDPSession: async () => session,
      newPage: async () => page,
    };
    const browser = {
      newContext: async (options) => {
        contextOptions = options;
        return context;
      },
    };

    const result = await measureProductionPage({ browser, url: "http://127.0.0.1:4173", viewport: { deviceScaleFactor: 1, height: 900, width: 1_440 } });

    expect(contextOptions.viewport).toEqual({ height: 900, width: 1_440 });
    expect(result.identity.signature).toEqual("abc");
    expect(result.identity.classTargetCount).toEqual(5_000);
    expect(result.identity.classEffectObserved).toEqual(true);
    expect(result.identity.classesRestored).toEqual(true);
    expect(result.identity.geometryRestored).toEqual(true);
    expect(result.identity.layoutChecksum).toEqual(900);
    expect(result.metrics.navigationMs).toEqual(12);
    expect(result.metrics.recalcStyleMs).toEqual(4);
    expect(result.failures).toEqual([]);
    expect(closed).toEqual(true);
    expect(events.lastIndexOf("Performance.getMetrics") < events.indexOf("collectPageIdentity")).toEqual(true);
  });

  it("fails and closes its context when CDP metrics are unavailable", async () => {
    let closed = false;
    const context = {
      addInitScript: async () => undefined,
      close: async () => {
        closed = true;
      },
      newCDPSession: async () => {
        throw new Error("CDP unavailable");
      },
      newPage: async () => ({ on: () => undefined }),
    };

    await expect(
      measureProductionPage({
        browser: { newContext: async () => context },
        url: "http://127.0.0.1:4173",
        viewport: { deviceScaleFactor: 1, height: 900, width: 1_440 },
      }),
    ).rejects.toThrow("CDP unavailable");
    expect(closed).toEqual(true);
  });
});
