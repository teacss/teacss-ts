#!/usr/bin/env bun

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";

const BASELINE_COMMIT = "703a9f40d227d60af79664fd179d99287ec27e8b";
const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const SELF = fileURLToPath(import.meta.url);
const RUNTIME_PATHS = ["packages-engine/merge", "packages-presets/preset-standard", "packages-presets/preset-icons", "packages-integrations/teacss"];
const ENTRY_PATHS = {
  merge: join(ROOT, "packages-engine/merge/dist/index.js"),
  presetStandardMerge: join(ROOT, "packages-presets/preset-standard/dist/merge.js"),
  presetIconsMerge: join(ROOT, "packages-presets/preset-icons/dist/merge.js"),
  teacss: join(ROOT, "packages-integrations/teacss/dist/index.js"),
};
const SOURCE_PATHS = {
  conflicts: join(ROOT, "packages-presets/preset-standard/src/conflicts.ts"),
  standardPlugin: join(ROOT, "packages-presets/preset-standard/src/merge.ts"),
};

const EXACT_COUNTS = {
  semanticCorpus: 20_000,
  throughputWarmup: 2_000,
  throughputIterations: 300_000,
  throughputRounds: 7,
  overlapWarmup: 500,
  overlapIterations: 5_000,
  overlapRounds: 7,
  freshProcesses: 30,
  freshDiscard: 5,
};
const QUICK_COUNTS = {
  semanticCorpus: 200,
  throughputWarmup: 20,
  throughputIterations: 200,
  throughputRounds: 3,
  overlapWarmup: 10,
  overlapIterations: 30,
  overlapRounds: 3,
  freshProcesses: 4,
  freshDiscard: 1,
};

const argv = process.argv.slice(2);
const quick = argv.includes("--quick");
const json = argv.includes("--json");
const baseline = argv.includes("--baseline");
const worker = optionValue("--worker");

function optionValue(name) {
  const direct = argv.find((item) => item.startsWith(`${name}=`));
  if (direct != null) return direct.slice(name.length + 1);
  const index = argv.indexOf(name);
  return index < 0 ? null : argv[index + 1];
}

function progress(message) {
  process.stderr.write(`[merge-bench] ${message}\n`);
}

function runThreeExecutions({ baseline: requireBaseline, json: jsonOutput, quick: quickMode }) {
  const executions = [];
  for (let index = 0; index < 3; index++) {
    progress(`complete execution ${index + 1}/3 (${quickMode ? "quick smoke" : "v02.01 fixed protocol"})`);
    const args = [SELF, "--single", "--json"];
    if (requireBaseline) args.push("--baseline");
    if (quickMode) args.push("--quick");
    const child = spawnSync(process.execPath, args, {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "inherit"],
    });
    if (child.status !== 0) throw new Error(`complete execution ${index + 1} failed with status ${child.status}: ${child.stdout.trim()}`);
    executions.push(JSON.parse(child.stdout));
  }

  const metrics = summarizeExecutionMetrics(executions);
  const limitingMetric = Object.entries(metrics).sort((left, right) => right[1].relativeSpread - left[1].relativeSpread)[0];
  const measuredSpread = limitingMetric?.[1].relativeSpread ?? 0;
  return {
    schemaVersion: 1,
    kind: "teacss-v02.01-merge-benchmark",
    profile: quickMode ? "quick-smoke" : "v02.01-fixed",
    baseline: requireBaseline,
    executions,
    noise: {
      formula: "(max execution median - min execution median) / median of the three execution medians",
      floor: 0.03,
      measuredMaximumRelativeSpread: measuredSpread,
      threshold: Math.max(0.03, measuredSpread),
      limitingMetric: limitingMetric?.[0] ?? null,
      metrics,
    },
    jsonOutput,
  };
}

async function runSingle({ baseline: requireBaseline, counts, quick: quickMode }) {
  const before = environment();
  if (requireBaseline) assertBaseline(before);
  assertBuiltEntries();

  progress("loading built runtime and deterministic corpora");
  const runtime = await loadRuntime();
  const corpora = buildCorpora(counts.semanticCorpus);
  const mergers = createBenchmarkMergers(runtime);
  const correctness = compareCachedAndUncached(corpora.aggregate, mergers.unifiedCold, mergers.unifiedCached, runtime.unifiedCn);
  if (correctness.totalMismatches !== 0) throw new Error(`cached/uncached correctness failed with ${correctness.totalMismatches} mismatches`);

  progress("collecting fresh-process module/construction/first-call samples");
  const fresh = {};
  for (const scenario of ["moduleEvaluation", "standardModuleEvaluation", "constructionSnapshot", "largeStaticConstruction", "standardLocalFirstCall", "iconLocalFirstCall", "unifiedFirstCall"]) {
    fresh[scenario] = measureFreshScenario(scenario, counts);
  }

  const throughput = {};
  const scenarios = {
    short: [mergers.standardCold, corpora.short],
    long: [mergers.standardCold, corpora.long],
    multiPlugin: [mergers.unifiedCold, corpora.multiPlugin],
    structuralDiscriminator: [mergers.standardCold, corpora.structuralDiscriminator],
    exactGroup: [mergers.standardCold, corpora.exactGroup],
    gradientStopResolve: [mergers.standardCold, corpora.gradientStopResolve],
    imageResolve: [mergers.standardCold, corpora.imageResolve],
    individualTransformResolve: [mergers.standardCold, corpora.individualTransformResolve],
    sequenceReset: [mergers.standardCold, corpora.sequenceReset],
    standardFinalizerNull: [mergers.standardCold, corpora.standardFinalizerNull],
    finalizerNull: [mergers.finalizerNullCold, corpora.finalizerNull],
    directSparse: [mergers.directCold, corpora.directSparse],
    directConflict: [mergers.directCold, corpora.directConflict],
    singleStringCacheHit: [mergers.unifiedCached, [["p:4 p:8"]]],
    taggedCold: [mergers.taggedCold, [["p:8"]]],
    taggedCacheHit: [mergers.taggedCached, [["p:8"]]],
    aggregate: [mergers.unifiedCold, corpora.aggregate],
  };
  for (const [name, [merger, corpus]] of Object.entries(scenarios)) {
    progress(`throughput ${name}: ${counts.throughputRounds} rounds × ${counts.throughputIterations} calls`);
    throughput[name] = measureThroughput((index) => merger(...corpus[index % corpus.length]), counts.throughputWarmup, counts.throughputIterations, counts.throughputRounds);
  }

  progress(`throughput cacheHit: ${counts.throughputRounds} rounds × ${counts.throughputIterations} calls`);
  const cacheHitInput = corpora.aggregate[0];
  throughput.cacheHit = measureThroughput(() => runtime.unifiedCn(...cacheHitInput), counts.throughputWarmup, counts.throughputIterations, counts.throughputRounds);

  const allOverlap = {};
  for (const size of [8, 32, 128]) {
    progress(`all-overlap ${size}: ${counts.overlapRounds} rounds × ${counts.overlapIterations} calls`);
    const input = Array.from({ length: size }, (_, index) => `overlap:${index}`).join(" ");
    allOverlap[size] = measureThroughput(() => mergers.overlapCold(input), counts.overlapWarmup, counts.overlapIterations, counts.overlapRounds);
  }

  const after = environment();
  if (requireBaseline) assertBaseline(after);
  return {
    schemaVersion: 1,
    kind: "teacss-v02.01-merge-benchmark-execution",
    profile: quickMode ? "quick-smoke" : "v02.01-fixed",
    baseline: requireBaseline,
    environment: after,
    counts,
    corpus: {
      inputs: corpora.aggregate.length,
      sha256: createHash("sha256").update(JSON.stringify(corpora.aggregate)).digest("hex"),
    },
    iconLocalMode: runtime.iconLocalMode,
    fresh,
    throughput,
    allOverlap,
    correctness,
    sizes: measureBuiltSizes(),
  };
}

async function loadRuntime() {
  const [mergeModule, conflictsModule, standardPluginModule, standardEntry, iconEntry, teacssEntry] = await Promise.all([
    import(moduleUrl(ENTRY_PATHS.merge)),
    import(moduleUrl(SOURCE_PATHS.conflicts)),
    import(moduleUrl(SOURCE_PATHS.standardPlugin)),
    import(moduleUrl(ENTRY_PATHS.presetStandardMerge)),
    import(moduleUrl(ENTRY_PATHS.presetIconsMerge)),
    import(moduleUrl(ENTRY_PATHS.teacss)),
  ]);
  const { createMerger } = mergeModule;
  const standardMergePlugin = standardPluginModule.standardMergePlugin;
  const iconMergePlugin = iconEntry.iconMergePlugin;
  if (typeof createMerger !== "function" || standardMergePlugin == null || iconMergePlugin == null) throw new Error("built merge runtime or preset plugins are unavailable; run `bun run build`");

  let iconLocalMerger;
  const iconLocalCn =
    typeof iconEntry.cn === "function"
      ? iconEntry.cn
      : (...inputs) => {
          iconLocalMerger ??= createMerger({ plugins: [iconMergePlugin] });
          return iconLocalMerger(...inputs);
        };
  return {
    conflicts: conflictsModule.conflicts,
    createMerger,
    iconLocalCn,
    iconLocalMode: typeof iconEntry.cn === "function" ? "public-export" : "baseline-proxy",
    iconMergePlugin,
    standardCn: standardEntry.cn,
    standardMergePlugin,
    unifiedCn: teacssEntry.cn,
  };
}

function createBenchmarkMergers(runtime) {
  const standardOptions = runtime.standardMergePlugin.conflicts == null ? { conflicts: runtime.conflicts } : {};
  const standardPlugins = [runtime.standardMergePlugin];
  const unifiedPlugins = [runtime.standardMergePlugin, runtime.iconMergePlugin];
  const standardCold = runtime.createMerger({ ...standardOptions, plugins: standardPlugins, cache: false });
  const taggedCached = (value) => runtime.unifiedCn`p:4 ${value} flex`;
  const taggedCold = (value) => standardCold`p:4 ${value} flex`;
  return {
    directCold: runtime.createMerger({ cache: false }),
    finalizerNullCold: runtime.createMerger({ cache: false, plugins: [{ name: "benchmark-finalizer-null", finalize: () => null }] }),
    overlapCold: runtime.createMerger({ conflicts: { overlaps: { overlap: "overlap" }, keywords: {} }, cache: false }),
    standardCold,
    taggedCached,
    taggedCold,
    unifiedCached: runtime.createMerger({ ...standardOptions, plugins: unifiedPlugins }),
    unifiedCold: runtime.createMerger({ ...standardOptions, plugins: unifiedPlugins, cache: false }),
  };
}

function buildCorpora(size) {
  const corpora = {
    short: [],
    long: [],
    multiPlugin: [],
    structuralDiscriminator: [],
    exactGroup: [],
    gradientStopResolve: [],
    imageResolve: [],
    individualTransformResolve: [],
    sequenceReset: [],
    standardFinalizerNull: [],
    finalizerNull: [],
    directSparse: [],
    directConflict: [],
  };
  const widths = [8, 32, 128];
  const finalizerInputs = widths.map((width) => [Array.from({ length: width }, (_, index) => `bench-${index}:1`).join(" ")]);
  const standardFinalizerInputs = widths.map((width) => [Array.from({ length: width }, (_, index) => `unrelated-${index}:1!`).join(" ")]);
  const directSparseInputs = widths.map((width) => [Array.from({ length: width }, (_, index) => `sparse-${index}:${index}`).join(" ")]);
  const directConflictInputs = widths.map((width) => [Array.from({ length: width }, (_, index) => `shared:${index}${index % 7 === 0 ? "!" : ""}`).join(" ")]);
  const base = "inline-flex align-items:center justify-content:center p:4 px:6 py:2 m:2 bg-color:slate-100 text-color:slate-900 radius:2x border-width:1 border-color:slate-300 gap:2 shadow:1x transition:colors opacity:100";
  const transitionValues = ["full", "none", "all", "colors", "opacity", "shadow", "transform"];
  for (let index = 0; index < size; index++) {
    const a = index % 17;
    const b = (index * 7) % 19;
    corpora.short.push(["p:4", `p:${a}`]);
    corpora.long.push([base, `p:${a} px:${b} m:${index % 13} bg-color:blue-${(index % 9) + 1}00 text-color:white radius:${(index % 4) + 1}x`]);
    corpora.multiPlugin.push([base, `icon:carbon-sun-${index % 29} p:${a}`, `icon:carbon-moon-${index % 31}?${index % 2 === 0 ? "mask" : "bg"} px:${b}`]);
    corpora.finalizerNull.push(finalizerInputs[index % finalizerInputs.length]);
    corpora.standardFinalizerNull.push(standardFinalizerInputs[index % standardFinalizerInputs.length]);
    corpora.directSparse.push(directSparseInputs[index % directSparseInputs.length]);
    corpora.directConflict.push(directConflictInputs[index % directConflictInputs.length]);

    switch (index % 7) {
      case 0:
        corpora.exactGroup.push([`translate-x:${a}`, `translate-x:${b}`]);
        break;
      case 1:
        corpora.exactGroup.push([`scale-y:${100 + a}`, `scale-y:${100 + b}`]);
        break;
      case 2:
        corpora.exactGroup.push([`space-x:${a}`, `space-x:${b}`]);
        break;
      case 3:
        corpora.exactGroup.push(["space-x-reverse", "space-x-reverse"]);
        break;
      case 4:
        corpora.exactGroup.push(["bg-image:none", `bg-image:[url(image-${a}.png)]`]);
        break;
      case 5:
        corpora.exactGroup.push(["bg-g:linear", "bg-g:radial"]);
        break;
      default:
        corpora.exactGroup.push(["mask-g-linear", "mask-g-linear"]);
        break;
    }

    switch (index % 4) {
      case 0:
        corpora.gradientStopResolve.push(["g-1:red", "g-1-color:blue"]);
        break;
      case 1:
        corpora.gradientStopResolve.push(["bg-g-9:red", "bg-g-9-position:50"]);
        break;
      case 2:
        corpora.gradientStopResolve.push(["mask-g-linear-1:red", "mask-g-linear-1-position:50"]);
        break;
      default:
        corpora.gradientStopResolve.push(["mask-g-conic-9:red", "mask-g-conic-9-angle:90"]);
        break;
    }

    switch (index % 6) {
      case 0:
        corpora.imageResolve.push(["bg-image:none", "bg-g:linear"]);
        break;
      case 1:
        corpora.imageResolve.push(["bg-g:linear", "bg-image:none"]);
        break;
      case 2:
        corpora.imageResolve.push(["border-image-source:none", "border-g:linear"]);
        break;
      case 3:
        corpora.imageResolve.push(["border-g:linear", "border-image-source:none"]);
        break;
      case 4:
        corpora.imageResolve.push(["mask-image:none", "mask-g-linear"]);
        break;
      default:
        corpora.imageResolve.push(["mask-g-linear", "mask-image:none"]);
        break;
    }

    switch (index % 4) {
      case 0:
        corpora.individualTransformResolve.push(["translate:none", `translate-x:${a}`]);
        break;
      case 1:
        corpora.individualTransformResolve.push([`translate-y:${a}`, "translate:none"]);
        break;
      case 2:
        corpora.individualTransformResolve.push(["scale:none", `scale-z:${100 + a}`]);
        break;
      default:
        corpora.individualTransformResolve.push([`scale-x:${100 + a}`, "scale:none"]);
        break;
    }

    switch (index % 5) {
      case 0:
        corpora.structuralDiscriminator.push(["transition-delay:100", `transition:${transitionValues[index % transitionValues.length]}`]);
        break;
      case 1:
        corpora.structuralDiscriminator.push(["translate-x:2 translate-y:3", `translate:[${a}px_${b}px]`]);
        break;
      case 2:
        corpora.structuralDiscriminator.push(["scale-x:100 scale-y:100", `scale:[${100 + a}%_${100 + b}%_${100 + (index % 11)}%]`]);
        break;
      case 3:
        corpora.structuralDiscriminator.push(["text-overflow:clip white-space:normal", "text-overflow:truncate"]);
        break;
      default:
        corpora.structuralDiscriminator.push(["bg-image:none", `bg-g:${index % 2 === 0 ? "linear" : "radial"}`]);
        break;
    }

    switch (index % 4) {
      case 0:
        corpora.sequenceReset.push(["filter:none! brightness:50", "blur:2!"]);
        break;
      case 1:
        corpora.sequenceReset.push(["brightness:20 filter:none! brightness:50", "blur:2!"]);
        break;
      case 2:
        corpora.sequenceReset.push(["shadow:inherit! inset-shadow:1x", "shadow-outline-width:1!"]);
        break;
      default:
        corpora.sequenceReset.push(["backdrop-filter:none! backdrop-brightness:50", "backdrop-blur:2!"]);
        break;
    }
  }

  const pools = [corpora.short, corpora.long, corpora.multiPlugin, corpora.structuralDiscriminator, corpora.sequenceReset];
  const aggregate = Array.from({ length: size }, (_, index) => pools[index % pools.length][Math.floor(index / pools.length)]);
  return { ...corpora, aggregate };
}

function compareCachedAndUncached(corpus, cold, cached, unified) {
  let cachedUncached = 0;
  let repeated = 0;
  let unifiedExplicit = 0;
  let checksum = 0;
  for (const input of corpus) {
    const coldOutput = cold(...input);
    const cachedOutput = cached(...input);
    const repeatedOutput = cached(...input);
    const unifiedOutput = unified(...input);
    if (cachedOutput !== coldOutput) cachedUncached++;
    if (repeatedOutput !== cachedOutput) repeated++;
    if (unifiedOutput !== coldOutput) unifiedExplicit++;
    checksum = (checksum + coldOutput.length) >>> 0;
  }
  return {
    inputs: corpus.length,
    cachedUncached,
    repeated,
    unifiedExplicit,
    totalMismatches: cachedUncached + repeated + unifiedExplicit,
    checksum,
  };
}

let sink = "";
function measureThroughput(operation, warmup, iterations, rounds) {
  for (let index = 0; index < warmup; index++) sink = operation(index);
  const roundOpsPerSecond = [];
  for (let round = 0; round < rounds; round++) {
    const start = nowNs();
    for (let index = 0; index < iterations; index++) sink = operation(index);
    const elapsedNs = nowNs() - start;
    roundOpsPerSecond.push((iterations * 1e9) / elapsedNs);
  }
  const medianOpsPerSecond = median(roundOpsPerSecond);
  return {
    warmup,
    iterationsPerRound: iterations,
    rounds,
    roundOpsPerSecond,
    medianOpsPerSecond,
    medianNsPerOperation: 1e9 / medianOpsPerSecond,
    checksum: sink.length,
  };
}

function measureFreshScenario(scenario, counts) {
  const samplesNs = [];
  let mode;
  for (let index = 0; index < counts.freshProcesses; index++) {
    const child = spawnSync(process.execPath, [SELF, `--worker=${scenario}`], { cwd: ROOT, encoding: "utf8" });
    if (child.status !== 0) throw new Error(`${scenario} child ${index + 1} failed: ${child.stderr.trim() || child.stdout.trim()}`);
    const sample = JSON.parse(child.stdout);
    samplesNs.push(sample.ns);
    mode ??= sample.mode;
  }
  const measuredNs = samplesNs.slice(counts.freshDiscard);
  return {
    processes: counts.freshProcesses,
    discarded: counts.freshDiscard,
    samplesNs,
    measuredNs,
    medianNs: median(measuredNs),
    ...(mode == null ? {} : { mode }),
  };
}

async function runFreshWorker(scenario) {
  if (scenario === "moduleEvaluation") {
    const start = nowNs();
    await import(moduleUrl(ENTRY_PATHS.teacss));
    return { ns: nowNs() - start, target: "teacss" };
  }
  if (scenario === "standardModuleEvaluation") {
    const start = nowNs();
    await import(moduleUrl(ENTRY_PATHS.presetStandardMerge));
    return { ns: nowNs() - start, target: "presetStandardMerge" };
  }

  const runtime = await loadRuntime();
  if (scenario === "constructionSnapshot") {
    const options = runtime.standardMergePlugin.conflicts == null ? { conflicts: runtime.conflicts } : {};
    const start = nowNs();
    const merger = runtime.createMerger({ ...options, plugins: [runtime.standardMergePlugin, runtime.iconMergePlugin] });
    if (typeof merger !== "function") throw new Error("createMerger() did not return a function");
    return { ns: nowNs() - start };
  }
  if (scenario === "largeStaticConstruction") {
    const atoms = Array.from({ length: 10_000 }, (_, index) => `atom-${index}`);
    const start = nowNs();
    const merger = runtime.createMerger({ conflicts: { keywords: {}, overlaps: { wide: atoms } } });
    if (typeof merger !== "function") throw new Error("createMerger() did not return a function");
    return { ns: nowNs() - start };
  }

  const invocation = scenario === "standardLocalFirstCall" ? () => runtime.standardCn("p:4", "p:8") : scenario === "iconLocalFirstCall" ? () => runtime.iconLocalCn("icon:carbon-sun", "icon:carbon-moon") : scenario === "unifiedFirstCall" ? () => runtime.unifiedCn("p:4 icon:carbon-sun", "p:8 icon:carbon-moon") : null;
  if (invocation == null) throw new Error(`unknown fresh worker scenario: ${scenario}`);
  const start = nowNs();
  const output = invocation();
  const ns = nowNs() - start;
  if (typeof output !== "string") throw new Error(`${scenario} did not return a string`);
  return { ns, ...(scenario === "iconLocalFirstCall" ? { mode: runtime.iconLocalMode } : {}) };
}

function measureBuiltSizes() {
  return Object.fromEntries(Object.entries(ENTRY_PATHS).map(([name, file]) => [name, sizeForEntry(file)]));
}

function sizeForEntry(entry) {
  const files = reachableFiles(entry);
  const direct = readFileSync(entry);
  const buffers = files.map((file) => readFileSync(file));
  const joined = Buffer.concat(buffers.flatMap((buffer) => [buffer, Buffer.from("\n")]));
  return {
    entry: relative(ROOT, entry),
    directRawBytes: direct.byteLength,
    directGzipBytes: gzipSync(direct, { level: 9 }).byteLength,
    reachableRawBytes: buffers.reduce((total, buffer) => total + buffer.byteLength, 0),
    reachableGzipBytes: gzipSync(joined, { level: 9 }).byteLength,
    reachableFiles: files.map((file) => relative(ROOT, file)),
  };
}

function reachableFiles(entry) {
  const queue = [entry];
  const seen = new Set();
  while (queue.length > 0) {
    const file = queue.shift();
    if (file == null || seen.has(file)) continue;
    if (!existsSync(file)) throw new Error(`reachable built file does not exist: ${relative(ROOT, file)}`);
    seen.add(file);
    const code = readFileSync(file, "utf8");
    for (const specifier of importSpecifiers(code)) {
      const resolved = resolveBuiltImport(file, specifier);
      if (resolved != null && !seen.has(resolved)) queue.push(resolved);
    }
  }
  return [...seen].sort();
}

function importSpecifiers(code) {
  const found = new Set();
  const pattern = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(["'])([^"']+)\1/g;
  for (const match of code.matchAll(pattern)) found.add(match[2]);
  return found;
}

function resolveBuiltImport(importer, specifier) {
  if (specifier.startsWith(".")) {
    const candidate = resolve(dirname(importer), specifier.split(/[?#]/, 1)[0]);
    for (const path of [candidate, `${candidate}.js`, join(candidate, "index.js")]) if (existsSync(path)) return path;
    throw new Error(`cannot resolve built import ${specifier} from ${relative(ROOT, importer)}`);
  }
  if (specifier === "@teacss/merge") return ENTRY_PATHS.merge;
  if (specifier === "@teacss/preset-standard/merge") return ENTRY_PATHS.presetStandardMerge;
  if (specifier === "@teacss/preset-icons/merge") return ENTRY_PATHS.presetIconsMerge;
  if (specifier === "teacss") return ENTRY_PATHS.teacss;
  return null;
}

function summarizeExecutionMetrics(executions) {
  const values = {};
  for (const execution of executions) {
    for (const [name, result] of Object.entries(execution.fresh)) appendMetric(values, `fresh.${name}.medianNs`, "ns", result.medianNs);
    for (const [name, result] of Object.entries(execution.throughput)) appendMetric(values, `throughput.${name}.medianOpsPerSecond`, "ops/s", result.medianOpsPerSecond);
    for (const [name, result] of Object.entries(execution.allOverlap)) appendMetric(values, `allOverlap.${name}.medianOpsPerSecond`, "ops/s", result.medianOpsPerSecond);
  }
  return Object.fromEntries(
    Object.entries(values).map(([name, metric]) => {
      const middle = median(metric.executionMedians);
      const spread = middle === 0 ? 0 : (Math.max(...metric.executionMedians) - Math.min(...metric.executionMedians)) / middle;
      return [name, { ...metric, medianOfExecutionMedians: middle, relativeSpread: spread }];
    }),
  );
}

function appendMetric(metrics, name, unit, value) {
  const metric = (metrics[name] ??= { unit, executionMedians: [] });
  metric.executionMedians.push(value);
}

function environment() {
  const os = command("sw_vers").split("\n");
  return {
    capturedAt: new Date().toISOString(),
    commit: command("git", "rev-parse", "HEAD"),
    runtimeStatus: command("git", "status", "--porcelain", "--", ...RUNTIME_PATHS),
    bun: Bun.version,
    cpu: command("sysctl", "-n", "machdep.cpu.brand_string"),
    os: Object.fromEntries(os.filter(Boolean).map((line) => line.split(/:\s+/, 2))),
    arch: process.arch,
  };
}

function assertBaseline(env) {
  if (env.commit !== BASELINE_COMMIT) throw new Error(`baseline requires commit ${BASELINE_COMMIT}, received ${env.commit}`);
  if (env.runtimeStatus !== "") throw new Error(`baseline requires an untouched runtime worktree:\n${env.runtimeStatus}`);
  if (env.bun !== "1.3.14" || env.cpu !== "Apple M2 Max" || env.os.ProductVersion !== "15.7.5" || env.os.BuildVersion !== "24G624" || env.arch !== "arm64") {
    throw new Error(`baseline environment mismatch: ${JSON.stringify(env)}`);
  }
}

function assertBuiltEntries() {
  const missing = Object.values(ENTRY_PATHS).filter((file) => !existsSync(file));
  if (missing.length > 0) throw new Error(`missing production build entries: ${missing.map((file) => relative(ROOT, file)).join(", ")}. Run: bun run build`);
}

function command(executable, ...args) {
  const result = spawnSync(executable, args, { cwd: ROOT, encoding: "utf8" });
  if (result.status !== 0) throw new Error(`${executable} ${args.join(" ")} failed: ${result.stderr.trim()}`);
  return result.stdout.trim();
}

function moduleUrl(path) {
  return pathToFileURL(path).href;
}

function nowNs() {
  return Bun.nanoseconds();
}

function median(values) {
  if (values.length === 0) throw new Error("cannot take the median of an empty list");
  const sorted = [...values].sort((left, right) => left - right);
  return sorted[Math.floor(sorted.length / 2)];
}

function outputResult(result, jsonOutput) {
  if (jsonOutput) {
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    return;
  }
  if (result.executions != null) {
    const first = result.executions[0];
    console.log(`TeaCSS v02.01 merge benchmark — ${result.profile}`);
    console.log(`${first.environment.commit.slice(0, 12)} · Bun ${first.environment.bun} · ${first.environment.cpu} · macOS ${first.environment.os.ProductVersion} (${first.environment.os.BuildVersion}) · ${first.environment.arch}`);
    console.log(`semantic corpus: ${first.corpus.inputs} inputs (${first.corpus.sha256.slice(0, 12)}…)`);
    console.log(`icon-local: ${first.iconLocalMode}`);
    for (const [name, metric] of Object.entries(result.noise.metrics)) console.log(`${name.padEnd(58)} ${formatMetric(metric.medianOfExecutionMedians, metric.unit)}  spread ${(metric.relativeSpread * 100).toFixed(2)}%`);
    console.log(`noise threshold: ${(result.noise.threshold * 100).toFixed(2)}% (${result.noise.limitingMetric})`);
    console.log(`correctness: ${result.executions.reduce((total, execution) => total + execution.correctness.totalMismatches, 0)} mismatches across ${result.executions.reduce((total, execution) => total + execution.correctness.inputs, 0)} inputs`);
    console.log("Use --json for complete round and child-process samples.");
    return;
  }
  console.log(`TeaCSS v02.01 merge benchmark execution — ${result.profile}`);
  console.log(`${result.environment.commit.slice(0, 12)} · ${result.corpus.inputs} inputs · icon-local ${result.iconLocalMode}`);
  for (const [name, measurement] of Object.entries(result.throughput)) console.log(`${name.padEnd(24)} ${formatMetric(measurement.medianOpsPerSecond, "ops/s")}`);
  for (const [name, measurement] of Object.entries(result.allOverlap)) console.log(`all-overlap ${name.padEnd(12)} ${formatMetric(measurement.medianOpsPerSecond, "ops/s")}`);
  console.log(`correctness: ${result.correctness.totalMismatches} mismatches`);
}

function formatMetric(value, unit) {
  if (unit === "ops/s") return `${(value / 1e6).toFixed(3)} M ops/s`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(3)} ms`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(3)} µs`;
  return `${value.toFixed(1)} ns`;
}

if (worker != null) {
  const sample = await runFreshWorker(worker);
  process.stdout.write(`${JSON.stringify(sample)}\n`);
} else if (argv.includes("--single")) {
  const result = await runSingle({ baseline, counts: quick ? QUICK_COUNTS : EXACT_COUNTS, quick });
  outputResult(result, json);
} else {
  const report = runThreeExecutions({ baseline, json, quick });
  outputResult(report, json);
}
