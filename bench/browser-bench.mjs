import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { cpus, machine, platform, release, tmpdir, totalmem } from "node:os";
import { dirname, join, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { assertRenderedCorpusShape, createPresetTransformDiskCacheMeasurementProtocol, expectedRenderedTargetClasses, prepareAppFixtures, presetTransformDiskCacheEntryCount, TEACSS_PRESET_LOADINGS } from "./app-fixtures.mjs";
import { createRunSchedule, summarizeSamples } from "./benchmark-statistics.mjs";
import { validateBuiltCssDeclarations } from "./built-css-parity.mjs";
import { collectOutputMetrics } from "./output-metrics.mjs";
import { assertRepositoryUnchanged, captureRepositoryState, repositoryEnvironment } from "./repository-state.mjs";
import { currentRuntimeMetadata } from "./runtime-metadata.mjs";
import { auditSelectorCoverage } from "./selector-coverage.mjs";
import { loadScenarioCorpus } from "./vite-bench.mjs";
import { createViteConfig } from "./vite-config.mjs";

const BENCH_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = dirname(BENCH_DIRECTORY);
const SIDES = ["teacss", "tailwind"];
export const BROWSER_VIEWPORT = Object.freeze({ deviceScaleFactor: 1, height: 900, width: 1_440 });
export const DEFAULT_BROWSER_PRESET_LOADING = "bare-package-preset";

function assertPresetLoading(presetLoading) {
  if (!TEACSS_PRESET_LOADINGS.includes(presetLoading)) {
    throw new TypeError(`presetLoading must be ${TEACSS_PRESET_LOADINGS.join(" or ")}; received ${presetLoading}`);
  }
}

export const BROWSER_METRICS = Object.freeze([
  "classApplyWallMs",
  "classApplyRecalcStyleMs",
  "classApplyRecalcStyleCount",
  "classApplyLayoutMs",
  "classApplyLayoutCount",
  "classApplyTaskMs",
  "navigationMs",
  "domContentLoadedMs",
  "fcpMs",
  "lcpMs",
  "cls",
  "recalcStyleMs",
  "recalcStyleCount",
  "layoutMs",
  "layoutCount",
  "taskMs",
  "jsHeapUsedBytes",
  "nodes",
]);
const COMPARABLE_BROWSER_METRICS = ["classApplyWallMs", "classApplyRecalcStyleMs", "classApplyRecalcStyleCount", "classApplyLayoutMs", "classApplyLayoutCount", "classApplyTaskMs"];

function availableSummary(samples, name) {
  const values = samples.map((sample) => sample.metrics?.[name]).filter((value) => Number.isFinite(value) && value >= 0);
  if (values.length > 0 && values.length !== samples.length) {
    throw new Error(`${name} is partially missing: ${values.length}/${samples.length} samples`);
  }
  return values.length === 0 ? null : summarizeSamples(values);
}

export function summarizeBrowserSamples(samples) {
  if (!Array.isArray(samples) || samples.length === 0) {
    throw new TypeError("browser samples cannot be empty");
  }
  return Object.fromEntries(BROWSER_METRICS.map((name) => [name, availableSummary(samples, name)]));
}

export function compareBrowserSummaries({ tailwind, teacss }) {
  return Object.fromEntries(
    COMPARABLE_BROWSER_METRICS.map((name) => {
      const denominator = tailwind[name]?.median;
      const numerator = teacss[name]?.median;
      return [name, Number.isFinite(numerator) && Number.isFinite(denominator) && denominator !== 0 ? numerator / denominator : null];
    }),
  );
}

export function createBrowserComparison({ geometryFingerprints, summary, unclassedGeometryFingerprints = {} }) {
  const geometryEquivalent = geometryFingerprints.teacss === geometryFingerprints.tailwind;
  const unclassedGeometryEquivalent = unclassedGeometryFingerprints.teacss !== undefined && unclassedGeometryFingerprints.teacss === unclassedGeometryFingerprints.tailwind;
  const comparable = geometryEquivalent && unclassedGeometryEquivalent;
  return {
    comparable,
    geometryEquivalent,
    metrics: comparable ? compareBrowserSummaries(summary) : null,
    reason: !geometryEquivalent ? "restored terminal geometry differs between TeaCSS and Tailwind" : !unclassedGeometryEquivalent ? "class-free baseline geometry differs between TeaCSS and Tailwind" : null,
    unclassedGeometryEquivalent,
  };
}

function cdpValue(values, name, multiplier = 1) {
  const value = values.get(name);
  return Number.isFinite(value) && value >= 0 ? value * multiplier : null;
}

export function extractCdpMetrics(result) {
  const values = new Map((result?.metrics ?? []).map((metric) => [metric.name, metric.value]));
  return {
    jsHeapUsedBytes: cdpValue(values, "JSHeapUsedSize"),
    layoutCount: cdpValue(values, "LayoutCount"),
    layoutMs: cdpValue(values, "LayoutDuration", 1_000),
    nodes: cdpValue(values, "Nodes"),
    recalcStyleCount: cdpValue(values, "RecalcStyleCount"),
    recalcStyleMs: cdpValue(values, "RecalcStyleDuration", 1_000),
    taskMs: cdpValue(values, "TaskDuration", 1_000),
  };
}

export function diffClassApplicationMetrics(after, before, wallMs) {
  const difference = (name) => {
    const end = after[name];
    const start = before[name];
    if (!Number.isFinite(end) || !Number.isFinite(start)) return null;
    const value = end - start;
    if (value < 0) throw new Error(`CDP ${name} decreased during class application: ${start} -> ${end}`);
    return value;
  };
  return {
    classApplyLayoutCount: difference("layoutCount"),
    classApplyLayoutMs: difference("layoutMs"),
    classApplyRecalcStyleCount: difference("recalcStyleCount"),
    classApplyRecalcStyleMs: difference("recalcStyleMs"),
    classApplyTaskMs: difference("taskMs"),
    classApplyWallMs: wallMs,
  };
}

export function assertCdpMetrics(metrics, label) {
  const missing = Object.entries(metrics)
    .filter(([, value]) => !Number.isFinite(value) || value < 0)
    .map(([name]) => name);
  if (missing.length > 0) throw new Error(`${label} is missing required CDP metrics: ${missing.join(", ")}`);
  return metrics;
}

export function assertPageContract({ expectedNodeCount, expectedSignature, identity, viewport }) {
  if (identity.signature !== expectedSignature) {
    throw new Error(`benchmark fixture signature mismatch: expected ${expectedSignature}, received ${identity.signature}`);
  }
  if (expectedNodeCount !== undefined && identity.nodeCount !== expectedNodeCount) {
    throw new Error(`mirrored DOM node count mismatch: expected ${expectedNodeCount}, received ${identity.nodeCount}`);
  }
  if (identity.width !== viewport.width || identity.height !== viewport.height || identity.devicePixelRatio !== viewport.deviceScaleFactor) {
    throw new Error(`benchmark viewport mismatch: expected ${viewport.width}x${viewport.height}@${viewport.deviceScaleFactor}, received ${identity.width}x${identity.height}@${identity.devicePixelRatio}`);
  }
  if (identity.lcpMarkerObserved !== true) {
    throw new Error("benchmark LCP marker was not the final largest-contentful-paint entry");
  }
  if (!Number.isSafeInteger(identity.classTargetCount) || identity.classTargetCount < 1) {
    throw new Error(`benchmark class-application target count is invalid: ${identity.classTargetCount}`);
  }
  if (!Number.isFinite(identity.layoutChecksum) || identity.layoutChecksum <= 0) {
    throw new Error(`benchmark restored layout checksum is invalid: ${identity.layoutChecksum}`);
  }
  if (typeof identity.geometryFingerprint !== "string" || identity.geometryFingerprint.length === 0) {
    throw new Error(`benchmark restored geometry fingerprint is invalid: ${identity.geometryFingerprint}`);
  }
  if (typeof identity.unclassedGeometryFingerprint !== "string" || identity.unclassedGeometryFingerprint.length === 0) {
    throw new Error(`benchmark class-free baseline geometry fingerprint is invalid: ${identity.unclassedGeometryFingerprint}`);
  }
  if (identity.classesRestored !== true) throw new Error("benchmark classes did not restore the initial target class sequence");
  if (identity.geometryRestored !== true) throw new Error("benchmark classes did not restore the initial styled geometry");
  if (identity.layoutRestored !== true) throw new Error("benchmark classes did not restore the initial styled layout");
  if (identity.classEffectObserved !== true) throw new Error("benchmark classes produced no observable layout effect");
  return identity.nodeCount;
}

export function assertRuntimeFailures(failures) {
  if (failures.length === 0) return;
  throw new Error(`browser runtime failed:\n${failures.map((failure) => `${failure.kind}: ${failure.detail}`).join("\n")}`);
}

export function resolveChromeLaunchOptions(chromePath = process.env.TEACSS_BENCH_CHROME) {
  return chromePath ? { executablePath: chromePath, headless: true } : { channel: "chrome", headless: true };
}

export function createBrowserContextOptions(viewport) {
  return {
    colorScheme: "light",
    deviceScaleFactor: viewport.deviceScaleFactor,
    locale: "en-US",
    reducedMotion: "reduce",
    serviceWorkers: "block",
    viewport: { height: viewport.height, width: viewport.width },
  };
}

export function createPreviewConfig({ outDir, root }) {
  return {
    appType: "spa",
    build: { outDir },
    clearScreen: false,
    configFile: false,
    logLevel: "silent",
    preview: { host: "127.0.0.1", port: 0, strictPort: true },
    root,
  };
}

export function browserRunCounts(quick) {
  return quick ? { measuredRuns: 3, warmupRuns: 1 } : { measuredRuns: 20, warmupRuns: 2 };
}

export async function prepareBrowserOutput(outDir) {
  const indexPath = join(outDir, "index.html");
  let source = await readFile(indexPath, "utf8");
  if (!source.includes('rel="icon"')) {
    if (!source.includes("</head>")) throw new Error(`built browser fixture is missing </head>: ${indexPath}`);
    source = source.replace("</head>", '<link rel="icon" href="data:," /></head>');
  }
  await writeFile(indexPath, source);
}

export async function validateBrowserOutput({ corpus, mode, outDir, side }, { collectMetrics = collectOutputMetrics, validateDeclarations = validateBuiltCssDeclarations } = {}) {
  const metrics = await collectMetrics(outDir, { includeCssSources: true });
  const expected = corpus.pairs.map((pair) => (side === "teacss" ? pair.tea : pair.tailwind));
  const coverage = auditSelectorCoverage({ actual: metrics.css.classSelectors, expected });
  coverage.assertComplete();
  if (mode === "normalized" && coverage.extra.length > 0) {
    throw new Error(`${side} normalized CSS emitted ${coverage.extra.length} unexpected utility selectors: ${coverage.extra.slice(0, 10).join(", ")}`);
  }
  const declarations = validateDeclarations({ cssSources: metrics.css.sources, pairs: corpus.pairs, side });
  const { classSelectors: _classSelectors, sources: _sources, ...css } = metrics.css;
  return {
    coverage: {
      actualCount: coverage.actualCount,
      complete: coverage.complete,
      expectedCount: coverage.expectedCount,
      extra: coverage.extra,
      missing: coverage.missing,
    },
    declarations,
    output: { ...metrics, css },
  };
}

function installPerformanceObservers() {
  const state = { cls: null, consume: null, lcpMarkerObserved: false, lcpMs: null, observers: [] };
  const consume = (type, entries) => {
    if (type === "largest-contentful-paint") {
      for (const entry of entries) {
        if (state.lcpMs !== null && entry.startTime < state.lcpMs) continue;
        state.lcpMs = entry.startTime;
        state.lcpMarkerObserved = entry.element?.matches?.("[data-browser-benchmark-lcp]") === true;
      }
    }
    if (type === "layout-shift") {
      for (const entry of entries) if (!entry.hadRecentInput) state.cls += entry.value;
    }
  };
  state.consume = consume;
  for (const type of ["largest-contentful-paint", "layout-shift"]) {
    if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue;
    if (type === "layout-shift") state.cls = 0;
    const observer = new PerformanceObserver((list) => consume(type, list.getEntries()));
    observer.observe({ buffered: true, type });
    state.observers.push({ observer, type });
  }
  globalThis.__teacssBrowserBenchmark = state;
}

async function settlePage() {
  await document.fonts.ready;
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

function collectNavigationMetrics() {
  const state = globalThis.__teacssBrowserBenchmark;
  for (const record of state?.observers ?? []) state.consume(record.type, record.observer.takeRecords());
  const navigation = performance.getEntriesByType("navigation")[0];
  const fcp = performance.getEntriesByName("first-contentful-paint")[0];
  return {
    cls: state?.cls ?? null,
    domContentLoadedMs: navigation?.domContentLoadedEventEnd ?? null,
    fcpMs: fcp?.startTime ?? null,
    lcpMs: state?.lcpMs ?? null,
    navigationMs: navigation?.duration ?? null,
  };
}

function collectPageIdentity(expectedTargetClasses) {
  const fingerprintGeometry = (elements) => {
    let hash = 14_695_981_039_346_656_037n;
    const update = (value) => {
      const text = String(value);
      for (let index = 0; index < text.length; index++) {
        hash ^= BigInt(text.charCodeAt(index));
        hash = BigInt.asUintN(64, hash * 1_099_511_628_211n);
      }
      hash ^= 255n;
      hash = BigInt.asUintN(64, hash * 1_099_511_628_211n);
    };
    const updateRect = (rect) => {
      update(Math.round(rect.x * 64));
      update(Math.round(rect.y * 64));
      update(Math.round(rect.width * 64));
      update(Math.round(rect.height * 64));
    };
    for (const element of elements) {
      update(element.getAttribute("data-benchmark-case") ?? "");
      updateRect(element.getBoundingClientRect());
    }
    update("body");
    updateRect(document.body.getBoundingClientRect());
    return hash.toString(16).padStart(16, "0");
  };
  const state = globalThis.__teacssBrowserBenchmark;
  const fixture = document.querySelector("main[data-benchmark-signature]");
  const modules = [...document.querySelectorAll("section[data-benchmark-module]")];
  const targets = [...document.querySelectorAll("article[data-benchmark-case]")];
  const compareTargetClasses = (expected) => {
    if (!Array.isArray(expected) || expected.length !== targets.length) {
      return { detail: `expected ${Array.isArray(expected) ? expected.length : "invalid"} targets, received ${targets.length}`, valid: false };
    }
    for (const [index, target] of targets.entries()) {
      const expectedTarget = expected[index];
      const actualTarget = [target.getAttribute("data-benchmark-case") ?? "", target.className];
      if (!Array.isArray(expectedTarget) || actualTarget[0] !== expectedTarget[0] || actualTarget[1] !== expectedTarget[1]) {
        return { detail: `index ${index}: expected ${JSON.stringify(expectedTarget)}, received ${JSON.stringify(actualTarget)}`, valid: false };
      }
    }
    return { detail: null, valid: true };
  };
  const expectedComparison = compareTargetClasses(expectedTargetClasses);
  const restoredComparison = compareTargetClasses(globalThis.__teacssBenchmarkTargetClasses);
  const liveCssSources = [...document.styleSheets].map((sheet) => [...sheet.cssRules].map((rule) => rule.cssText).join("\n"));
  const classCounts = new Map();
  let occurrenceCount = 0;
  for (const target of targets) {
    for (const token of target.classList) {
      classCounts.set(token, (classCounts.get(token) ?? 0) + 1);
      occurrenceCount++;
    }
  }
  return {
    classCounts: [...classCounts].toSorted(([left], [right]) => left.localeCompare(right)),
    classTargetCount: targets.length,
    classesRestored: restoredComparison.valid,
    devicePixelRatio,
    geometryFingerprint: fingerprintGeometry(targets),
    height: innerHeight,
    lcpMarkerObserved: state?.lcpMarkerObserved === true,
    liveCssSources,
    moduleCount: modules.length,
    nodeCount: document.querySelectorAll("*").length,
    occurrenceCount,
    signature: fixture?.getAttribute("data-benchmark-signature") ?? null,
    targetClassSequenceDetail: expectedComparison.detail,
    targetClassSequenceValid: expectedComparison.valid,
    width: innerWidth,
  };
}

async function prepareClassApplication() {
  const fingerprintGeometry = (elements) => {
    let hash = 14_695_981_039_346_656_037n;
    const update = (value) => {
      const text = String(value);
      for (let index = 0; index < text.length; index++) {
        hash ^= BigInt(text.charCodeAt(index));
        hash = BigInt.asUintN(64, hash * 1_099_511_628_211n);
      }
      hash ^= 255n;
      hash = BigInt.asUintN(64, hash * 1_099_511_628_211n);
    };
    const updateRect = (rect) => {
      update(Math.round(rect.x * 64));
      update(Math.round(rect.y * 64));
      update(Math.round(rect.width * 64));
      update(Math.round(rect.height * 64));
    };
    for (const element of elements) {
      update(element.getAttribute("data-benchmark-case") ?? "");
      updateRect(element.getBoundingClientRect());
    }
    update("body");
    updateRect(document.body.getBoundingClientRect());
    return hash.toString(16).padStart(16, "0");
  };
  const targets = [...document.querySelectorAll("article[data-benchmark-case]")];
  const geometryFingerprint = fingerprintGeometry(targets);
  const layoutChecksum = document.body.getBoundingClientRect().height;
  const targetClasses = targets.map((target) => [target.getAttribute("data-benchmark-case") ?? "", target.className]);
  globalThis.__teacssBenchmarkTargetClasses = targetClasses;
  for (const target of targets) target.className = "";
  document.body.getBoundingClientRect();
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  return {
    geometryFingerprint,
    layoutChecksum,
    targetCount: targets.length,
    unclassedGeometryFingerprint: fingerprintGeometry(targets),
    unclassedLayoutChecksum: document.body.getBoundingClientRect().height,
  };
}

function applyBenchmarkClasses() {
  const targets = [...document.querySelectorAll("article[data-benchmark-case]")];
  const targetClasses = globalThis.__teacssBenchmarkTargetClasses;
  if (!Array.isArray(targetClasses) || targetClasses.length !== targets.length) throw new Error("benchmark class-application state is inconsistent");
  const started = performance.now();
  for (const [index, target] of targets.entries()) target.className = targetClasses[index][1];
  const layoutChecksum = document.body.getBoundingClientRect().height;
  return { layoutChecksum, targetCount: targets.length, wallMs: performance.now() - started };
}

function observeRuntimeFailures(page, failures) {
  page.on("console", (message) => {
    if (message.type() === "error") failures.push({ detail: message.text(), kind: "console" });
  });
  page.on("pageerror", (error) => failures.push({ detail: error.message, kind: "pageerror" }));
  page.on("requestfailed", (request) => failures.push({ detail: `${request.method()} ${request.url()} — ${request.failure()?.errorText ?? "failed"}`, kind: "requestfailed" }));
  page.on("response", (response) => {
    if (response.status() >= 400) failures.push({ detail: `${response.status()} ${response.url()}`, kind: "response" });
  });
}

export async function measureProductionPage({ browser, expectedTargetClasses, url, viewport }) {
  const context = await browser.newContext(createBrowserContextOptions(viewport));
  let session;
  try {
    await context.addInitScript(installPerformanceObservers);
    const page = await context.newPage();
    const failures = [];
    observeRuntimeFailures(page, failures);
    session = await context.newCDPSession(page);
    await session.send("Performance.enable");
    const response = await page.goto(url, { timeout: 120_000, waitUntil: "networkidle" });
    if (!response?.ok()) failures.push({ detail: `${response?.status() ?? "no response"} ${url}`, kind: "navigation" });
    await page.evaluate(settlePage);
    await page.waitForTimeout(500);
    const browserMetrics = await page.evaluate(collectNavigationMetrics);
    const navigationCdp = assertCdpMetrics(extractCdpMetrics(await session.send("Performance.getMetrics")), "navigation sample");
    const classPreparation = await page.evaluate(prepareClassApplication);
    const classBaseline = assertCdpMetrics(extractCdpMetrics(await session.send("Performance.getMetrics")), "class-application baseline");
    const classApplication = await page.evaluate(applyBenchmarkClasses);
    const classFinal = assertCdpMetrics(extractCdpMetrics(await session.send("Performance.getMetrics")), "class-application final sample");
    const identity = await page.evaluate(collectPageIdentity, expectedTargetClasses);
    identity.classEffectObserved = classPreparation.geometryFingerprint !== classPreparation.unclassedGeometryFingerprint;
    identity.geometryRestored = identity.geometryFingerprint === classPreparation.geometryFingerprint;
    identity.layoutChecksum = classApplication.layoutChecksum;
    identity.layoutRestored = classApplication.layoutChecksum === classPreparation.layoutChecksum;
    identity.unclassedGeometryFingerprint = classPreparation.unclassedGeometryFingerprint;
    identity.unclassedLayoutChecksum = classPreparation.unclassedLayoutChecksum;
    if (classApplication.targetCount !== classPreparation.targetCount) {
      failures.push({ detail: `${classApplication.targetCount}/${classPreparation.targetCount} class targets restored`, kind: "class-application" });
    }
    if (identity.classTargetCount !== classPreparation.targetCount) {
      failures.push({ detail: `${identity.classTargetCount}/${classPreparation.targetCount} class targets present after restoration`, kind: "class-application" });
    }
    if (!identity.classesRestored) {
      failures.push({ detail: "restored target class sequence differs from the initial sequence", kind: "class-application" });
    }
    if (!identity.geometryRestored) {
      failures.push({ detail: `${identity.geometryFingerprint}/${classPreparation.geometryFingerprint} restored geometry fingerprint`, kind: "class-application" });
    }
    if (!identity.layoutRestored) {
      failures.push({ detail: `${classApplication.layoutChecksum}/${classPreparation.layoutChecksum} restored layout checksum`, kind: "class-application" });
    }
    return {
      failures,
      identity,
      metrics: { ...browserMetrics, ...navigationCdp, ...diffClassApplicationMetrics(classFinal, classBaseline, classApplication.wallMs) },
    };
  } finally {
    await session?.detach().catch(() => undefined);
    await context.close();
  }
}

export async function runBrowserSamples({ browser, corpus, endpoints, expectedSignature, measure = measureProductionPage, measuredRuns = 20, mode, requireMirroredGeometry = true, viewport, warmupRuns = 2 }) {
  if (!corpus) throw new TypeError("corpus is required");
  if (mode !== "defaults" && mode !== "normalized") throw new TypeError(`mode must be defaults or normalized; received ${mode ?? "missing"}`);
  const samples = { tailwind: [], teacss: [] };
  const expectedTargetClasses = Object.fromEntries(SIDES.map((side) => [side, expectedRenderedTargetClasses(corpus, side)]));
  let expectedClassTargetCount;
  const geometryFingerprints = {};
  const layoutChecksums = {};
  const unclassedGeometryFingerprints = {};
  let expectedNodeCount;
  let corpusShape;

  for (const run of createRunSchedule({ measuredRuns, warmupRuns })) {
    for (const side of run.order) {
      const result = await measure({ browser, expectedTargetClasses: expectedTargetClasses[side], index: run.index, phase: run.phase, side, url: endpoints[side], viewport });
      assertRuntimeFailures(result.failures ?? []);
      const validatedShape = assertRenderedCorpusShape({ corpus, label: "browser corpus", shape: result.identity, side });
      const liveDeclarations = validateBuiltCssDeclarations({ cssSources: result.identity.liveCssSources, pairs: corpus.pairs, side });
      corpusShape ??= validatedShape;
      expectedNodeCount = assertPageContract({ expectedNodeCount, expectedSignature, identity: result.identity, viewport });
      if (expectedClassTargetCount !== undefined && result.identity.classTargetCount !== expectedClassTargetCount) {
        throw new Error(`mirrored class-application target count mismatch: expected ${expectedClassTargetCount}, received ${result.identity.classTargetCount}`);
      }
      expectedClassTargetCount = result.identity.classTargetCount;
      if (layoutChecksums[side] !== undefined && result.identity.layoutChecksum !== layoutChecksums[side]) {
        throw new Error(`${side} restored layout checksum changed between samples: expected ${layoutChecksums[side]}, received ${result.identity.layoutChecksum}`);
      }
      layoutChecksums[side] = result.identity.layoutChecksum;
      if (geometryFingerprints[side] !== undefined && result.identity.geometryFingerprint !== geometryFingerprints[side]) {
        throw new Error(`${side} restored geometry fingerprint changed between samples: expected ${geometryFingerprints[side]}, received ${result.identity.geometryFingerprint}`);
      }
      geometryFingerprints[side] = result.identity.geometryFingerprint;
      if (requireMirroredGeometry && geometryFingerprints.teacss !== undefined && geometryFingerprints.tailwind !== undefined && geometryFingerprints.teacss !== geometryFingerprints.tailwind) {
        throw new Error(`mirrored restored geometry fingerprint mismatch: TeaCSS ${geometryFingerprints.teacss}, Tailwind ${geometryFingerprints.tailwind}`);
      }
      if (unclassedGeometryFingerprints[side] !== undefined && result.identity.unclassedGeometryFingerprint !== unclassedGeometryFingerprints[side]) {
        throw new Error(`${side} class-free baseline geometry fingerprint changed between samples: expected ${unclassedGeometryFingerprints[side]}, received ${result.identity.unclassedGeometryFingerprint}`);
      }
      unclassedGeometryFingerprints[side] = result.identity.unclassedGeometryFingerprint;
      if (requireMirroredGeometry && unclassedGeometryFingerprints.teacss !== undefined && unclassedGeometryFingerprints.tailwind !== undefined && unclassedGeometryFingerprints.teacss !== unclassedGeometryFingerprints.tailwind) {
        throw new Error(`mirrored class-free baseline geometry fingerprint mismatch: TeaCSS ${unclassedGeometryFingerprints.teacss}, Tailwind ${unclassedGeometryFingerprints.tailwind}`);
      }
      if (run.phase === "measured") {
        const { classCounts: _classCounts, liveCssSources: _liveCssSources, targetClasses: _targetClasses, ...identity } = result.identity;
        identity.liveDeclarations = liveDeclarations.declarations;
        samples[side].push({ ...result, identity, index: run.index, mode, side });
      }
    }
  }

  return {
    expectedClassTargetCount,
    expectedNodeCount,
    geometryEquivalent: geometryFingerprints.teacss === geometryFingerprints.tailwind,
    geometryFingerprints,
    layoutChecksums,
    corpusShape,
    samples,
    summary: {
      tailwind: summarizeBrowserSamples(samples.tailwind),
      teacss: summarizeBrowserSamples(samples.teacss),
    },
    unclassedGeometryEquivalent: unclassedGeometryFingerprints.teacss === unclassedGeometryFingerprints.tailwind,
    unclassedGeometryFingerprints,
  };
}

function logProgress(message) {
  process.stderr.write(`[browser-bench] ${message}\n`);
}

async function packageVersion(path) {
  return JSON.parse(await readFile(path, "utf8")).version;
}

async function environmentMetadata(browserVersion, repository, runtime = currentRuntimeMetadata()) {
  const [playwrightCore, react, tailwind, teacss, vite] = await Promise.all([
    packageVersion(join(BENCH_DIRECTORY, "node_modules", "playwright-core", "package.json")),
    packageVersion(join(BENCH_DIRECTORY, "node_modules", "react", "package.json")),
    packageVersion(join(BENCH_DIRECTORY, "node_modules", "tailwindcss", "package.json")),
    packageVersion(join(REPOSITORY_ROOT, "packages-integrations", "teacss", "package.json")),
    packageVersion(join(BENCH_DIRECTORY, "node_modules", "vite", "package.json")),
  ]);
  return {
    browser: browserVersion,
    buildArtifactsSha256: process.env.TEACSS_BENCH_BUILD_SHA256 ?? null,
    cpu: cpus()[0]?.model ?? "unknown",
    dependencyArtifactsSha256: process.env.TEACSS_BENCH_DEPENDENCIES_SHA256 ?? null,
    ...repositoryEnvironment(repository),
    machine: machine(),
    memoryBytes: totalmem(),
    platform: `${platform()} ${release()}`,
    runtime,
    ...(runtime.name === "node" ? { node: runtime.version, nodeBinary: runtime.executable } : { bun: runtime.version, bunBinary: runtime.executable }),
    versions: { playwrightCore, react, tailwind, teacss, vite },
  };
}

async function launchChrome() {
  const { chromium } = await import("playwright-core");
  try {
    return await chromium.launch(resolveChromeLaunchOptions());
  } catch (error) {
    throw new Error(`Unable to launch local Chrome. Install Google Chrome or set TEACSS_BENCH_CHROME to its executable path.\n${error instanceof Error ? error.message : String(error)}`);
  }
}

async function startProductionPreview({ outDir, preview, root, side }) {
  const server = await preview(createPreviewConfig({ outDir, root }));
  const url = server.resolvedUrls?.local?.[0];
  if (!url) {
    await server.close();
    throw new Error(`Vite preview did not expose a loopback URL for ${side}`);
  }
  return { server, url };
}

async function closePreviewServers(servers) {
  await Promise.allSettled(servers.toReversed().map((server) => server.close()));
}

async function runBrowserMode({ browser, corpus, measuredRuns, mode, presetLoading, warmupRuns }) {
  const temporaryRoot = await mkdtemp(join(tmpdir(), `teacss-browser-${mode}-${presetLoading}-`));
  const fixtureRoot = join(BENCH_DIRECTORY, "fixtures", ".generated", `browser-${process.pid}-${mode}-${presetLoading}`);
  const servers = [];
  try {
    const fixtures = await prepareAppFixtures({ corpus, fixtureRoot, mode, presetLoading });
    const cacheEntriesBeforeBuild = await presetTransformDiskCacheEntryCount(fixtures.teacss.root);
    const { build, preview } = await import("vite");
    const outDirs = {
      tailwind: join(temporaryRoot, "tailwind-dist"),
      teacss: join(temporaryRoot, "teacss-dist"),
    };
    const validation = {};

    for (const side of SIDES) {
      logProgress(`${mode}/${presetLoading}: production build — ${side}`);
      await build(await createViteConfig({ mode, outDir: outDirs[side], root: fixtures[side].root, side }));
      await prepareBrowserOutput(outDirs[side]);
      validation[side] = await validateBrowserOutput({ corpus, mode, outDir: outDirs[side], side });
      logProgress(`${mode}/${presetLoading}: ${side} CSS ${validation[side].coverage.actualCount}/${validation[side].coverage.expectedCount} selectors`);
    }
    const presetTransformDiskCache = {
      ...createPresetTransformDiskCacheMeasurementProtocol({
        cacheEntriesAfterPreparation: await presetTransformDiskCacheEntryCount(fixtures.teacss.root),
        cacheEntriesBeforePreparation: cacheEntriesBeforeBuild,
        measurementsRun: false,
        preparation: "untimed-production-build",
        presetLoading,
      }),
      runtimeImpact: "untimed-production-build-only",
    };

    const endpoints = {};
    for (const side of SIDES) {
      const started = await startProductionPreview({ outDir: outDirs[side], preview, root: fixtures[side].root, side });
      servers.push(started.server);
      endpoints[side] = started.url;
    }

    const result = await runBrowserSamples({
      browser,
      corpus,
      endpoints,
      expectedSignature: corpus.manifest.sha256,
      measuredRuns,
      mode,
      requireMirroredGeometry: mode === "normalized",
      measure: async (sample) => {
        logProgress(`${mode}/${presetLoading}: ${sample.phase} ${sample.index + 1} — ${sample.side}`);
        return measureProductionPage(sample);
      },
      viewport: BROWSER_VIEWPORT,
      warmupRuns,
    });
    return {
      presetTransformDiskCache,
      result: {
        ...result,
        comparison: createBrowserComparison({
          geometryFingerprints: result.geometryFingerprints,
          summary: result.summary,
          unclassedGeometryFingerprints: result.unclassedGeometryFingerprints,
        }),
        validation,
      },
      teacssPreset: fixtures.manifest.teacssPreset,
    };
  } finally {
    await closePreviewServers(servers);
    await Promise.all([rm(temporaryRoot, { force: true, recursive: true }), rm(fixtureRoot, { force: true, recursive: true })]);
  }
}

export async function runBrowserBenchmark({ measuredRuns = 20, mode = "normalized", presetLoading = DEFAULT_BROWSER_PRESET_LOADING, scenario = "native-literal", warmupRuns = 2 } = {}) {
  const repositoryStart = captureRepositoryState(REPOSITORY_ROOT);
  const runtime = currentRuntimeMetadata();
  const modes = mode === "both" ? ["defaults", "normalized"] : [mode];
  if (modes.some((entry) => entry !== "defaults" && entry !== "normalized")) {
    throw new TypeError(`mode must be defaults, normalized, or both; received ${mode}`);
  }
  assertPresetLoading(presetLoading);
  const corpus = await loadScenarioCorpus(scenario);
  const browser = await launchChrome();
  try {
    const results = {};
    const presetTransformDiskCache = {};
    const teacssPresets = {};
    for (const currentMode of modes) {
      const modeReport = await runBrowserMode({ browser, corpus, measuredRuns, mode: currentMode, presetLoading, warmupRuns });
      results[currentMode] = modeReport.result;
      presetTransformDiskCache[currentMode] = modeReport.presetTransformDiskCache;
      teacssPresets[currentMode] = modeReport.teacssPreset;
    }
    const repository = assertRepositoryUnchanged(repositoryStart, captureRepositoryState(REPOSITORY_ROOT), "browser benchmark");
    return {
      benchmark: "mirrored-react-vite-browser-runtime",
      corpus: corpus.manifest,
      environment: await environmentMetadata(browser.version(), repository, runtime),
      protocol: {
        context: "fresh context per sample",
        measuredRuns,
        order: "alternating",
        presetTransformDiskCache,
        runtime: "production build + Vite preview",
        viewport: BROWSER_VIEWPORT,
        warmupRuns,
      },
      results,
      scenario,
      schemaVersion: 1,
      teacssPresets,
      timestamp: new Date().toISOString(),
    };
  } finally {
    await browser.close();
  }
}

async function main() {
  const { values } = parseArgs({
    options: {
      mode: { default: "normalized", type: "string" },
      output: { type: "string" },
      "preset-loading": { default: DEFAULT_BROWSER_PRESET_LOADING, type: "string" },
      quick: { default: false, type: "boolean" },
      scenario: { default: "native-literal", type: "string" },
    },
    strict: true,
  });
  const counts = browserRunCounts(values.quick);
  const report = await runBrowserBenchmark({ ...counts, mode: values.mode, presetLoading: values["preset-loading"], scenario: values.scenario });
  if (values.output) {
    const output = resolve(values.output);
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, `${JSON.stringify(report, null, 2)}\n`);
    logProgress(`wrote ${output}`);
  }
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  main().catch((error) => {
    process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
    process.exitCode = 1;
  });
}
