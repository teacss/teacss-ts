import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { cpus, machine, platform, release, tmpdir, totalmem } from "node:os";
import { dirname, join, resolve } from "node:path";
import { performance } from "node:perf_hooks";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { APP_BENCHMARK_SCENARIOS, createAppCorpus, createAppCorpusFromPairs } from "./app-corpus.mjs";
import { prepareAppFixtures } from "./app-fixtures.mjs";
import { createRunSchedule, summarizeSamples } from "./benchmark-statistics.mjs";
import { validateBuiltCssDeclarations } from "./built-css-parity.mjs";
import { assertRepositoryUnchanged, captureRepositoryState, repositoryEnvironment } from "./repository-state.mjs";
import { auditSelectorCoverage } from "./selector-coverage.mjs";
import { loadSemanticCorpusManifest } from "./semantic-corpus.mjs";

const BENCH_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = dirname(BENCH_DIRECTORY);
const BUILD_CHILD = join(BENCH_DIRECTORY, "vite-build-once.mjs");
const SIDES = ["teacss", "tailwind"];

function metric(samples, select) {
  return summarizeSamples(samples.map(select));
}

export function summarizeBuildSamples(samples) {
  if (samples.length === 0) throw new TypeError("build samples cannot be empty");
  if (new Set(samples.map((sample) => sample.output.sha256)).size !== 1) {
    throw new Error("Vite produced non-deterministic output across measured samples");
  }
  return {
    buildWallMs: metric(samples, (sample) => sample.timing.wallMs),
    cpuMs: metric(samples, (sample) => sample.timing.userCpuMs + sample.timing.systemCpuMs),
    cssBrotliBytes: metric(samples, (sample) => sample.output.byType.css.brotliBytes),
    cssGzipBytes: metric(samples, (sample) => sample.output.byType.css.gzipBytes),
    cssRawBytes: metric(samples, (sample) => sample.output.byType.css.rawBytes),
    jsRawBytes: metric(samples, (sample) => sample.output.byType.js.rawBytes),
    maxRssKiB: metric(samples, (sample) => sample.memory.maxRssKiB),
    totalRawBytes: metric(samples, (sample) => sample.output.total.rawBytes),
  };
}

function medianRatio(teacss, tailwind, key) {
  const denominator = tailwind[key].median;
  return denominator === 0 ? null : teacss[key].median / denominator;
}

export function compareBuildSummaries({ tailwind, teacss }) {
  return {
    buildWallMs: medianRatio(teacss, tailwind, "buildWallMs"),
    cpuMs: medianRatio(teacss, tailwind, "cpuMs"),
    cssBrotliBytes: medianRatio(teacss, tailwind, "cssBrotliBytes"),
    cssGzipBytes: medianRatio(teacss, tailwind, "cssGzipBytes"),
    cssRawBytes: medianRatio(teacss, tailwind, "cssRawBytes"),
    maxRssKiB: medianRatio(teacss, tailwind, "maxRssKiB"),
  };
}

function commandOutput(command, args, cwd = REPOSITORY_ROOT) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : undefined;
}

async function packageVersion(path) {
  return JSON.parse(await readFile(path, "utf8")).version;
}

async function environmentMetadata(nodeBinary, repository) {
  const [tailwind, vite, react, playwrightCore, teacss] = await Promise.all([
    packageVersion(join(BENCH_DIRECTORY, "node_modules", "tailwindcss", "package.json")),
    packageVersion(join(BENCH_DIRECTORY, "node_modules", "vite", "package.json")),
    packageVersion(join(BENCH_DIRECTORY, "node_modules", "react", "package.json")),
    packageVersion(join(BENCH_DIRECTORY, "node_modules", "playwright-core", "package.json")),
    packageVersion(join(REPOSITORY_ROOT, "packages-integrations", "teacss", "package.json")),
  ]);
  return {
    buildArtifactsSha256: process.env.TEACSS_BENCH_BUILD_SHA256 ?? null,
    cpu: cpus()[0]?.model ?? "unknown",
    dependencyArtifactsSha256: process.env.TEACSS_BENCH_DEPENDENCIES_SHA256 ?? null,
    ...repositoryEnvironment(repository),
    machine: machine(),
    memoryBytes: totalmem(),
    node: commandOutput(nodeBinary, ["--version"], BENCH_DIRECTORY),
    nodeBinary,
    platform: `${platform()} ${release()}`,
    versions: { playwrightCore, react, tailwind, teacss, vite },
  };
}

async function runBuildChild({ includeCssSources = false, includeSelectors = false, mode, nodeBinary, root, side }) {
  const temporaryRoot = await mkdtemp(join(tmpdir(), `teacss-vite-${side}-`));
  const outDir = join(temporaryRoot, "dist");
  const args = [BUILD_CHILD, "--side", side, "--mode", mode, "--root", root, "--out-dir", outDir];
  if (includeCssSources) args.push("--include-css-sources");
  if (includeSelectors) args.push("--include-selectors");
  const started = performance.now();
  try {
    const child = spawnSync(nodeBinary, args, {
      cwd: BENCH_DIRECTORY,
      encoding: "utf8",
      env: { ...process.env, NODE_ENV: "production" },
      maxBuffer: 64 * 1024 * 1024,
    });
    const processWallMs = performance.now() - started;
    if (child.status !== 0) {
      throw new Error(`Vite ${side} child failed (${child.status ?? "signal"}):\n${child.stderr || child.stdout}`);
    }
    const line = child.stdout.trim().split("\n").at(-1);
    if (!line) throw new Error(`Vite ${side} child returned no result`);
    const result = JSON.parse(line);
    result.timing.processWallMs = processWallMs;
    return result;
  } finally {
    await rm(temporaryRoot, { force: true, recursive: true });
  }
}

function expectedSelectors(corpus, side) {
  return corpus.pairs.map((pair) => (side === "teacss" ? pair.tea : pair.tailwind));
}

export function assertBuildOutputMatchesValidation(result, validation, label) {
  const expected = validation?.output?.sha256;
  const received = result?.output?.sha256;
  if (typeof expected !== "string" || typeof received !== "string" || received !== expected) {
    throw new Error(`${label} output does not match the correctness build: expected ${expected ?? "missing"}, received ${received ?? "missing"}`);
  }
  return result;
}

function compactValidation(result, coverage, declarations) {
  const { classSelectors: _classSelectors, sources: _sources, ...css } = result.output.css;
  return {
    coverage: {
      actualCount: coverage.actualCount,
      complete: coverage.complete,
      expectedCount: coverage.expectedCount,
      extra: coverage.extra,
      missing: coverage.missing,
    },
    declarations,
    output: { ...result.output, css },
    timing: result.timing,
  };
}

async function validateFixture({ corpus, fixture, mode, nodeBinary, side }) {
  const result = await runBuildChild({ includeCssSources: true, includeSelectors: true, mode, nodeBinary, root: fixture.root, side });
  const coverage = auditSelectorCoverage({ actual: result.output.css.classSelectors, expected: expectedSelectors(corpus, side) });
  coverage.assertComplete();
  if (mode === "normalized" && coverage.extra.length > 0) {
    throw new Error(`${side} normalized CSS emitted ${coverage.extra.length} unexpected utility selectors: ${coverage.extra.slice(0, 10).join(", ")}`);
  }
  const declarations = validateBuiltCssDeclarations({ cssSources: result.output.css.sources, pairs: corpus.pairs, side });
  return compactValidation(result, coverage, declarations);
}

function logProgress(message) {
  process.stderr.write(`[vite-bench] ${message}\n`);
}

export async function loadScenarioCorpus(scenario) {
  const shape = APP_BENCHMARK_SCENARIOS[scenario];
  if (!shape) throw new TypeError(`unknown scenario ${scenario}; choose ${Object.keys(APP_BENCHMARK_SCENARIOS).join(", ")}`);
  if (scenario !== "semantic-direct") return createAppCorpus(shape);
  const semantic = await loadSemanticCorpusManifest();
  return createAppCorpusFromPairs({
    fileCount: shape.fileCount,
    occurrenceCount: shape.occurrenceCount,
    pairs: semantic.pairs,
    sourceId: semantic.id,
    sourceSha256: semantic.pairsSha256,
  });
}

async function runMode({ corpus, measuredRuns, mode, nodeBinary, scenario, validateOnly, warmupRuns }) {
  const fixtureRoot = join(BENCH_DIRECTORY, "fixtures", ".generated", `${scenario}-${mode}`);
  const fixtures = await prepareAppFixtures({ corpus, fixtureRoot, mode });
  logProgress(`${scenario}/${mode}: validating emitted selectors`);
  const validation = {};
  for (const side of SIDES) {
    validation[side] = await validateFixture({ corpus, fixture: fixtures[side], mode, nodeBinary, side });
    logProgress(`${side}: ${validation[side].coverage.expectedCount}/${validation[side].coverage.expectedCount} expected selectors present (${validation[side].coverage.actualCount} total)`);
  }

  if (validateOnly) {
    return { comparison: null, samples: { tailwind: [], teacss: [] }, summary: null, validation };
  }

  const samples = { tailwind: [], teacss: [] };
  for (const run of createRunSchedule({ measuredRuns, warmupRuns })) {
    for (const side of run.order) {
      logProgress(`${scenario}/${mode}: ${run.phase} ${run.index + 1} — ${side}`);
      const result = await runBuildChild({ mode, nodeBinary, root: fixtures[side].root, side });
      assertBuildOutputMatchesValidation(result, validation[side], `${side} ${run.phase} ${run.index + 1}`);
      if (run.phase === "measured") samples[side].push(result);
    }
  }

  const summary = {
    tailwind: summarizeBuildSamples(samples.tailwind),
    teacss: summarizeBuildSamples(samples.teacss),
  };
  return { comparison: compareBuildSummaries(summary), samples, summary, validation };
}

export async function runViteBenchmark({ measuredRuns = 20, mode = "normalized", nodeBinary, scenario = "native-literal", validateOnly = false, warmupRuns = 2 } = {}) {
  const repositoryStart = captureRepositoryState(REPOSITORY_ROOT);
  const modes = mode === "both" ? ["defaults", "normalized"] : [mode];
  if (modes.some((entry) => entry !== "defaults" && entry !== "normalized")) {
    throw new TypeError(`mode must be defaults, normalized, or both; received ${mode}`);
  }
  const resolvedNodeBinary = nodeBinary ?? process.env.TEACSS_BENCH_NODE ?? commandOutput("which", ["node"], BENCH_DIRECTORY) ?? "node";
  const corpus = await loadScenarioCorpus(scenario);
  const results = {};
  for (const currentMode of modes) {
    results[currentMode] = await runMode({ corpus, measuredRuns, mode: currentMode, nodeBinary: resolvedNodeBinary, scenario, validateOnly, warmupRuns });
  }
  const repository = assertRepositoryUnchanged(repositoryStart, captureRepositoryState(REPOSITORY_ROOT), "Vite benchmark");
  return {
    benchmark: "mirrored-react-vite",
    corpus: corpus.manifest,
    environment: await environmentMetadata(resolvedNodeBinary, repository),
    protocol: { measuredRuns: validateOnly ? 0 : measuredRuns, order: "alternating", warmupRuns: validateOnly ? 0 : warmupRuns },
    results,
    scenario,
    schemaVersion: 1,
    timestamp: new Date().toISOString(),
  };
}

function conciseReport(report) {
  return {
    benchmark: report.benchmark,
    environment: report.environment,
    protocol: report.protocol,
    results: Object.fromEntries(
      Object.entries(report.results).map(([mode, result]) => [
        mode,
        {
          comparison: result.comparison,
          summary: result.summary,
          validation: Object.fromEntries(SIDES.map((side) => [side, { coverage: result.validation[side].coverage, declarations: result.validation[side].declarations }])),
        },
      ]),
    ),
    scenario: report.scenario,
    timestamp: report.timestamp,
  };
}

async function main() {
  const { values } = parseArgs({
    options: {
      mode: { default: "normalized", type: "string" },
      output: { type: "string" },
      quick: { default: false, type: "boolean" },
      scenario: { default: "native-literal", type: "string" },
      "validate-only": { default: false, type: "boolean" },
    },
    strict: true,
  });
  const report = await runViteBenchmark({
    measuredRuns: values.quick ? 3 : 20,
    mode: values.mode,
    scenario: values.scenario,
    validateOnly: values["validate-only"],
    warmupRuns: values.quick ? 1 : 2,
  });
  if (values.output) {
    const output = resolve(values.output);
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, `${JSON.stringify(report, null, 2)}\n`);
    logProgress(`wrote ${output}`);
  }
  process.stdout.write(`${JSON.stringify(conciseReport(report), null, 2)}\n`);
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  main().catch((error) => {
    process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
    process.exitCode = 1;
  });
}
