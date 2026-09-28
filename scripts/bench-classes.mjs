#!/usr/bin/env bun
/** Isolated historical comparison. Run with Bun; measured artifacts also run on Node. */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { closeSync, existsSync, fsyncSync, mkdirSync, openSync, readdirSync, readFileSync, realpathSync, renameSync, statSync, writeFileSync } from "node:fs";
import { cpus, platform, release, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import { BASELINE_COMMIT, CACHE_MODES, cacheOptions } from "../packages-engine/classes/bench/adapters.ts";
import { CORPUS_SEED, CORPUS_VERSION, expectedMerges, scenarios, shuffled } from "../packages-engine/classes/bench/corpus.ts";
import { ACCEPTED_SEMANTIC_DELTA, compareHistoricalOutputs } from "../packages-engine/classes/bench/equivalence.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const arguments_ = process.argv.slice(2);
const option = (name, fallback) => {
  const index = arguments_.indexOf(name);
  return index < 0 ? fallback : arguments_[index + 1];
};
const reportPath = resolve(root, option("--json", "output/classes-benchmark.json"));
const previousReport = arguments_.includes("--resume") ? JSON.parse(readFileSync(reportPath, "utf8")) : undefined;
if (previousReport && previousReport.schema !== 2) throw new Error("Only checkpoint schema 2 can be resumed");
mkdirSync(dirname(reportPath), { recursive: true });
if (!previousReport) writeFileSync(reportPath, `${JSON.stringify({ schema: 2, status: "inconclusive", startedAt: new Date().toISOString(), note: "Run started; no completed acceptance result yet." }, null, 2)}\n`);
const baselineCommit = option("--baseline", BASELINE_COMMIT);
if (baselineCommit !== BASELINE_COMMIT) throw new Error(`This frozen corpus requires baseline ${BASELINE_COMMIT}`);
const baselineRoot = join(tmpdir(), `teacss-classes-fixed-baseline-${baselineCommit.slice(0, 8)}`);
const output = resolve(root, "output/classes-fixed-benchmark");
const runOutput = join(output, `run-${Date.now()}-${process.pid}`);
const work = join(tmpdir(), `teacss-classes-benchmark-artifacts-${process.pid}`);
mkdirSync(output, { recursive: true });
mkdirSync(runOutput, { recursive: true });
mkdirSync(work, { recursive: true });
const emptyTsconfig = join(work, "tsconfig.json");
writeFileSync(emptyTsconfig, '{"compilerOptions":{}}\n');
const quick = arguments_.includes("--quick");
const selfBaseline = arguments_.includes("--self-baseline");
const prepareOnly = arguments_.includes("--prepare-baseline");
if (prepareOnly && previousReport) throw new Error("--prepare-baseline cannot overwrite a --resume checkpoint");
const checkOnly = arguments_.includes("--check-equivalence");
const sourceCandidate = option("--source-candidate", "");
const scenarioFilter = option("--scenarios", "");
const selectedScenarios = scenarioFilter ? scenarios.filter((scenario) => new RegExp(scenarioFilter).test(scenario.id)) : scenarios;
if (!selectedScenarios.length) throw new Error("--scenarios matched no workload");
const runtimes = option("--runtimes", "bun,node").split(",");
if (runtimes.some((runtime) => runtime !== "bun" && runtime !== "node")) throw new Error("--runtimes must contain bun and/or node");

function command(executable, args, cwd = root, capture = false) {
  const result = spawnSync(executable, args, { cwd, encoding: "utf8", env: { ...process.env, NX_DAEMON: "false" }, stdio: capture ? "pipe" : "inherit", maxBuffer: 64 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(`${executable} ${args.join(" ")} failed (${result.status})\n${result.stderr ?? ""}\n${result.stdout ?? ""}`);
  return result.stdout?.trim() ?? "";
}
function hash(value) {
  return createHash("sha256").update(value).digest("hex");
}
function ensureBaseline() {
  const provenancePath = join(baselineRoot, ".benchmark-provenance.json");
  if (existsSync(provenancePath)) {
    const provenance = JSON.parse(readFileSync(provenancePath, "utf8"));
    if (provenance.commit !== baselineCommit || provenance.lockfile !== hash(readFileSync(join(baselineRoot, "bun.lock")))) throw new Error("Baseline provenance mismatch; remove isolated directory and retry");
    return provenance;
  }
  mkdirSync(baselineRoot, { recursive: true });
  // Archive first; no worktree aliases, symlinked dependencies or current dist are copied.
  const archive = command("git", ["archive", "--format=tar", "--output", join(work, "baseline.tar"), baselineCommit]);
  void archive;
  command("tar", ["-xf", join(work, "baseline.tar"), "-C", baselineRoot]);
  command("bun", ["install", "--frozen-lockfile"], baselineRoot);
  command("bun", ["run", "build", "--projects=teacss"], baselineRoot);
  const provenance = { commit: baselineCommit, lockfile: hash(readFileSync(join(baselineRoot, "bun.lock"))), bun: command("bun", ["--version"], baselineRoot, true) };
  writeFileSync(provenancePath, `${JSON.stringify(provenance, null, 2)}\n`);
  return provenance;
}
const baselineProvenance = ensureBaseline();
if (checkOnly) {
  const graphPath = join(work, "historical-graph.json");
  command("node", [join(root, "scripts/lib/read-merge-policy-baseline.mjs"), baselineRoot, graphPath]);
  const actual = JSON.parse(readFileSync(graphPath, "utf8"));
  const expected = JSON.parse(readFileSync(join(root, "packages-presets/preset-standard/tests/fixtures/merge-policy-baseline.json"), "utf8"));
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error("Historical pure pair graph/provenance differs from tracked fixture");
}

function packageMap(directory) {
  const entries = new Map();
  for (const category of ["packages-engine", "packages-presets", "packages-integrations"]) {
    for (const name of readdirSync(join(directory, category))) {
      const packageRoot = join(directory, category, name);
      const path = join(packageRoot, "package.json");
      if (!existsSync(path)) continue;
      const manifest = JSON.parse(readFileSync(path, "utf8"));
      entries.set(manifest.name, { root: packageRoot, manifest });
    }
  }
  return entries;
}
async function bundle(directory, label, source, privateSource = false) {
  const packages = packageMap(directory);
  const entry = join(work, `${label}.mjs`);
  const destination = join(label.startsWith("baseline-") ? output : runOutput, `${label}.mjs`);
  writeFileSync(entry, source);
  const helpers = join(work, `${label}-helpers.mjs`);
  if (privateSource)
    writeFileSync(
      helpers,
      `export { expandClassGroups } from ${JSON.stringify(join(directory, "packages-engine/core/src/group.ts"))}; export { parseClassToken } from ${JSON.stringify(join(directory, "packages-engine/core/src/token.ts"))}; export { splitClassTokens } from ${JSON.stringify(join(directory, "packages-engine/core/src/literal.ts"))};`,
    );
  const result = await Bun.build({
    tsconfig: emptyTsconfig,
    entrypoints: [entry],
    target: "browser",
    format: "esm",
    minify: true,
    sourcemap: "none",
    plugins: [
      {
        name: "explicit-published-artifacts",
        setup(build) {
          build.onResolve({ filter: /^(?:@teacss\/|teacss(?:\/|$))/ }, ({ path }) => {
            // Public measurements consume dist only. Source-only cache controls use
            // exactly the pure helpers tsdown inlines into the production kernel.
            if (privateSource && path === "@teacss/core") return { path: helpers };
            const parts = path.split("/");
            const name = path.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
            const subpath = path.slice(name.length);
            const found = packages.get(name);
            if (!found) throw new Error(`Unknown package ${name}`);
            const exported = found.manifest.exports[subpath ? `.${subpath}` : "."];
            const relative = typeof exported === "string" ? exported : (exported?.import ?? exported?.default);
            if (typeof relative !== "string") throw new Error(`No runtime export ${path}`);
            const resolved = realpathSync(resolve(found.root, relative));
            if (!resolved.startsWith(`${realpathSync(directory)}/`) || !resolved.includes("/dist/")) throw new Error(`Artifact escaped isolated dist: ${resolved}`);
            return { path: resolved };
          });
        },
      },
    ],
  });
  if (!result.success) throw new AggregateError(result.logs, `Bundle failed: ${label}`);
  if (result.outputs.length !== 1) throw new Error(`Expected one self-contained bundle: ${label}`);
  const bytes = new Uint8Array(await result.outputs[0].arrayBuffer());
  writeFileSync(destination, bytes);
  return { path: destination, url: pathToFileURL(destination).href, bytes: bytes.byteLength, gzip: gzipSync(bytes, { level: 9 }).byteLength, sha256: hash(bytes) };
}

async function publicBundles(directory, prefix, packageName) {
  return {
    cn: await bundle(directory, `${prefix}-cn`, `export { cn } from ${JSON.stringify(packageName)};`),
    both: await bundle(directory, `${prefix}-cn-recipe`, `export { cn, recipe } from ${JSON.stringify(packageName)};`),
  };
}
const baselineBundles = await publicBundles(baselineRoot, "baseline", "teacss");
const baselineOff = await bundle(
  baselineRoot,
  "baseline-all-off",
  `import { createMerger, createReciper } from "@teacss/classes";
import { pluginStandard } from "@teacss/preset-standard/merge";
import { pluginIcon } from "@teacss/preset-icons/merge";
export const cn = createMerger({ plugins: [pluginStandard, pluginIcon], cache: false });
export const recipe = createReciper({ merge: cn });`,
);
const artifactProvenancePath = join(baselineRoot, ".benchmark-artifacts.json");
const artifactProvenance = Object.fromEntries(Object.entries({ cn: baselineBundles.cn, both: baselineBundles.both, allOff: baselineOff }).map(([name, artifact]) => [name, { sha256: artifact.sha256, bytes: artifact.bytes, gzip: artifact.gzip }]));
if (existsSync(artifactProvenancePath) && readFileSync(artifactProvenancePath, "utf8") !== `${JSON.stringify(artifactProvenance, null, 2)}\n`) throw new Error("Historical built artifact hash changed; recreate isolated baseline before measuring");
writeFileSync(artifactProvenancePath, `${JSON.stringify(artifactProvenance, null, 2)}\n`);

const scopeManifest = JSON.parse(readFileSync(join(root, "packages-engine/classes/bench/measurement-manifest.json"), "utf8"));
const ts = await import(pathToFileURL(join(root, "node_modules/typescript/lib/typescript.js")).href);
function countScope(directory, scope) {
  const totals = {};
  for (const [category, paths] of Object.entries(scope)) {
    const files = [];
    function visit(path) {
      if (!existsSync(path)) return;
      if (statSync(path).isDirectory()) {
        for (const name of readdirSync(path).sort()) visit(join(path, name));
        return;
      }
      if (!/\.(?:ts|mjs|fixture)$/.test(path)) return;
      if (category === "tests" ? !/\.test\.(?:ts|mjs)$/.test(path) : category !== "bench" && category !== "typeTests" && /\.(?:test|bench)\.(?:ts|mjs)$/.test(path)) return;
      if (category !== "generated" && path.includes("/generated/")) return;
      const content = readFileSync(path, "utf8");
      const lines = content.split(/\r?\n/);
      const typeLines = new Set();
      const parsed = ts.createSourceFile(path, content, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);
      for (const statement of parsed.statements) {
        if (!(ts.isTypeAliasDeclaration(statement) || ts.isInterfaceDeclaration(statement) || (ts.isExportDeclaration(statement) && statement.isTypeOnly) || (ts.isImportDeclaration(statement) && statement.importClause?.isTypeOnly) || (ts.isFunctionDeclaration(statement) && !statement.body))) continue;
        const start = parsed.getLineAndCharacterOfPosition(statement.getStart(parsed)).line;
        const end = parsed.getLineAndCharacterOfPosition(statement.end).line;
        for (let index = start; index <= end; index++) if (lines[index].trim()) typeLines.add(index);
      }
      const nonempty = lines.filter((line) => line.trim()).length;
      files.push({ path: path.slice(directory.length + 1), lines: nonempty, bytes: Buffer.byteLength(content), sha256: hash(content), typeDeclarationLines: typeLines.size, otherLines: nonempty - typeLines.size });
    }
    for (const relative of paths) visit(join(directory, relative));
    totals[category] = { files, lines: files.reduce((sum, file) => sum + file.lines, 0), bytes: files.reduce((sum, file) => sum + file.bytes, 0), typeDeclarationLines: files.reduce((sum, file) => sum + file.typeDeclarationLines, 0), otherLines: files.reduce((sum, file) => sum + file.otherLines, 0) };
  }
  return totals;
}
const baselineScope = countScope(baselineRoot, scopeManifest.baselineScope);
const report = {
  schema: 2,
  status: "inconclusive",
  quick,
  selfBaseline,
  provenance: {
    baseline: baselineProvenance,
    current: command("git", ["rev-parse", "HEAD"], root, true),
    currentLockfile: hash(readFileSync(join(root, "bun.lock"))),
    bun: Bun.version,
    node: command("node", ["--version"], root, true),
    bundler: `Bun ${Bun.version}`,
    os: `${platform()} ${release()}`,
    cpu: cpus()[0]?.model,
    corpusVersion: CORPUS_VERSION,
    acceptedSemanticDelta: selfBaseline ? null : ACCEPTED_SEMANTIC_DELTA,
    seed: `0x${CORPUS_SEED.toString(16)}`,
    corpusHash: hash(readFileSync(join(root, "packages-engine/classes/bench/corpus.ts"))),
    harnessHash: hash(["scripts/bench-classes.mjs", "packages-engine/classes/bench/runner.ts", "packages-engine/classes/bench/adapters.ts", "packages-engine/classes/bench/equivalence.ts", "packages-engine/classes/bench/measurement-manifest.json"].map((path) => readFileSync(join(root, path), "utf8")).join("\0")),
    runtimeEnvironmentHash: hash(
      JSON.stringify(
        Object.fromEntries(
          Object.entries(process.env)
            .filter(([name]) => /^(?:NODE_|BUN_|JSC_|MALLOC_|DYLD_|UV_THREADPOOL_SIZE$)/.test(name))
            .sort(([a], [b]) => a.localeCompare(b)),
        ),
      ),
    ),
    binaries: { bun: realpathSync(command("bun", ["-p", "process.execPath"], work, true)), node: realpathSync(command("node", ["-p", "process.execPath"], work, true)) },
  },
  artifacts: { baseline: baselineBundles, baselineAllOff: baselineOff },
  source: { baseline: baselineScope },
  runtimes: {},
  failures: [],
};
function save() {
  mkdirSync(dirname(reportPath), { recursive: true });
  const temporary = `${reportPath}.${process.pid}.tmp`;
  const descriptor = openSync(temporary, "w");
  try {
    writeFileSync(descriptor, `${JSON.stringify(report, null, 2)}\n`);
    fsyncSync(descriptor);
  } finally {
    closeSync(descriptor);
  }
  renameSync(temporary, reportPath);
}
if (!previousReport) save();
if (prepareOnly) {
  save();
  console.log(JSON.stringify({ baselineRoot, artifacts: report.artifacts, source: baselineScope }, null, 2));
  process.exit(0);
}

if (!selfBaseline && !sourceCandidate && !arguments_.includes("--skip-build")) command("bun", ["run", "build", "--projects=teacss"]);
const currentBundles = selfBaseline
  ? baselineBundles
  : sourceCandidate
    ? {
        cn: await bundle(root, "current-cn", `export { cn } from ${JSON.stringify(resolve(root, sourceCandidate))};`, true),
        both: await bundle(root, "current-cn-recipe", `export { cn } from ${JSON.stringify(resolve(root, sourceCandidate))}; export { recipe } from ${JSON.stringify(join(root, "packages-engine/classes/src/recipe.ts"))};`, true),
      }
    : await publicBundles(root, "current", "@teacss/classes");
report.artifacts.current = currentBundles;
report.source.current = selfBaseline ? baselineScope : countScope(root, scopeManifest.currentScope);
report.source.development = {
  baseline: countScope(baselineRoot, { bench: ["packages-engine/classes/bench"], tests: ["packages-engine/classes/src"], typeTests: ["packages-engine/classes/type-tests"] }),
  current: countScope(root, { bench: ["packages-engine/classes/bench", "scripts/bench-classes.mjs"], tests: ["packages-engine/classes/src"], typeTests: ["packages-engine/classes/type-tests"] }),
};
if (!selfBaseline) {
  const testFiles = ["packages-engine/classes/src/cache.test.ts", "packages-engine/classes/src/merge.test.ts"];
  command("bun", ["test", ...testFiles], root, true);
  report.budgetAndInputGate = {
    passed: true,
    command: `bun test ${testFiles.join(" ")}`,
    sources: Object.fromEntries(testFiles.map((path) => [path, hash(readFileSync(join(root, path)))])),
    note: "Entry/payload limits, trie pruning, scratch, epoch, reentrancy and input-contract assertions; GC heap samples are diagnostic.",
  };
}
const modes = option("--modes", CACHE_MODES.join(",")).split(",");
if (modes.some((mode) => !CACHE_MODES.includes(mode))) throw new Error("Unknown cache mode");
const currentAdapters = { default: currentBundles.both };
for (const mode of CACHE_MODES.filter((mode) => mode !== "default")) {
  currentAdapters[mode] = selfBaseline
    ? mode === "all-off"
      ? baselineOff
      : baselineBundles.both
    : await bundle(
        root,
        `current-${mode}`,
        `import { createRuntime } from ${JSON.stringify(sourceCandidate ? resolve(root, sourceCandidate) : join(root, "packages-engine/classes/src/merge.ts"))};
import { createRecipeRuntime } from ${JSON.stringify(join(root, "packages-engine/classes/src/recipe.ts"))};
const runtime = createRuntime(${JSON.stringify(cacheOptions(mode))});
export const cn = runtime.cn;
export const recipe = createRecipeRuntime(runtime);`,
        true,
      );
}
report.artifacts.currentAdapters = currentAdapters;
if (previousReport) {
  const identity = (value) => ({
    baseline: value.provenance.baseline,
    lockfile: value.provenance.currentLockfile,
    bun: value.provenance.bun,
    node: value.provenance.node,
    cpu: value.provenance.cpu,
    os: value.provenance.os,
    corpus: value.provenance.corpusHash,
    harness: value.provenance.harnessHash,
    environment: value.provenance.runtimeEnvironmentHash,
    binaries: value.provenance.binaries,
    quick: value.quick,
    selfBaseline: value.selfBaseline,
    cn: value.artifacts.current.cn.sha256,
    both: value.artifacts.current.both.sha256,
    baselineArtifacts: [value.artifacts.baseline.cn.sha256, value.artifacts.baseline.both.sha256, value.artifacts.baselineAllOff.sha256],
    source: Object.values(value.source.current).flatMap((category) => category.files.map(({ path, sha256 }) => [path, sha256])),
    development: Object.values(value.source.development.current).flatMap((category) => category.files.map(({ path, sha256 }) => [path, sha256])),
    inputTests: value.budgetAndInputGate?.sources,
    modes: Object.fromEntries(CACHE_MODES.map((mode) => [mode, value.artifacts.currentAdapters[mode]?.sha256])),
  });
  if (JSON.stringify(identity(previousReport)) !== JSON.stringify(identity(report))) throw new Error("Resume identity mismatch: artifacts, corpus, harness, lockfile, toolchain and machine must be unchanged");
  report.runtimes = previousReport.runtimes;
  report.resumptions = [...(previousReport.resumptions ?? []), new Date().toISOString()];
}
save();
const runner = await Bun.build({ entrypoints: [join(root, "packages-engine/classes/bench/runner.ts")], tsconfig: emptyTsconfig, target: "node", format: "esm", minify: false, sourcemap: "none" });
if (!runner.success) throw new AggregateError(runner.logs, "Runner build failed");
const runnerPath = join(work, "runner.mjs");
writeFileSync(runnerPath, new Uint8Array(await runner.outputs[0].arrayBuffer()));

let jobSequence = 0;
function run(runtime, artifact, phase, pair = 0, iterations, reverse = false, scenarioIds = selectedScenarios.map((scenario) => scenario.id)) {
  const jobPath = join(work, `job-${jobSequence++}.json`);
  const historical = artifact.path === baselineBundles.both.path || artifact.path === baselineOff.path;
  writeFileSync(jobPath, JSON.stringify({ artifact: artifact.url, phase, pair, iterations, reverse, quick, historical, scenarios: scenarioIds }));
  const args = runtime === "node" && phase === "memory" ? ["--expose-gc", runnerPath, jobPath] : [runnerPath, jobPath];
  return JSON.parse(command(runtime, args, work, true));
}
function median(values) {
  return [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
}
function geometricMean(values) {
  return Math.exp(values.reduce((sum, value) => sum + Math.log(value), 0) / values.length);
}

for (const runtime of runtimes) {
  const runtimeReport = report.runtimes[runtime] ?? { equivalence: {}, modes: {}, memory: {} };
  report.runtimes[runtime] = runtimeReport;
  const expected = run(runtime, baselineBundles.both, "check");
  const expectedOff = run(runtime, baselineOff, "check");
  if (JSON.stringify(expected.outputs) !== JSON.stringify(expectedOff.outputs)) throw new Error("Historical default/cache:false outputs differ");
  const historicalPath = join(runOutput, `historical-${runtime}-outputs.json`);
  const historicalBytes = `${JSON.stringify(expected.outputs, null, 2)}\n`;
  writeFileSync(historicalPath, historicalBytes);
  runtimeReport.historical = {
    path: historicalPath,
    sha256: hash(historicalBytes),
    outputHash: hash(JSON.stringify(expected.outputs)),
    acceptedSemanticDelta: selfBaseline ? null : ACCEPTED_SEMANTIC_DELTA,
    deltas: [],
  };
  for (const mode of modes) {
    const actual = run(runtime, currentAdapters[mode], "check");
    const comparison = compareHistoricalOutputs(expected.outputs, actual.outputs, !selfBaseline, expectedMerges);
    runtimeReport.historical.deltas = comparison.deltas;
    runtimeReport.equivalence[mode] = { count: expected.outputs.length, equal: comparison.equal, acceptedDeltaCount: comparison.deltas.length, outputHash: hash(JSON.stringify(actual.outputs)) };
    if (!comparison.equal) throw new Error(`${runtime}/${mode} output mismatch at ${comparison.mismatch}: ${JSON.stringify({ historical: expected.outputs[comparison.mismatch], expected: comparison.expected[comparison.mismatch], actual: actual.outputs[comparison.mismatch] })}`);
    if (checkOnly) {
      console.log(`[classes benchmark] ${runtime}/${mode}: exhaustive pair equivalence`);
      runtimeReport.equivalence[mode].pairs = JSON.parse(command(runtime, [join(root, "scripts/lib/check-classes-pairs.mjs"), mode === "all-off" ? baselineOff.path : baselineBundles.both.path, currentAdapters[mode].path, ...(!selfBaseline ? ["--migrate-v061"] : [])], root, true));
      save();
    }
  }
  save();
  if (checkOnly) continue;
  for (const mode of modes) {
    const baselineArtifact = mode === "all-off" ? baselineOff : baselineBundles.both;
    const currentArtifact = currentAdapters[mode];
    const modeReport = runtimeReport.modes[mode] ?? { iterations: {}, attempts: [], complete: false };
    runtimeReport.modes[mode] = modeReport;
    if (modeReport.summary && selectedScenarios.some(({ id }) => !modeReport.summary[id])) {
      modeReport.complete = false;
      for (const attempt of modeReport.attempts) delete attempt.summary;
    }
    if (modeReport.complete && !(arguments_.includes("--retry-inconclusive") && Object.values(modeReport.summary).some((row) => row.noise > 0.1 || !row.sufficient))) {
      console.log(`[classes benchmark] ${runtime}/${mode}: checkpoint already complete`);
      continue;
    }
    if (modeReport.complete) {
      modeReport.complete = false;
      modeReport.retryFrom = modeReport.attempts.length;
    }
    const iterations = modeReport.iterations;
    for (const { id } of selectedScenarios) {
      if (iterations[id]) continue;
      console.log(`[classes benchmark] ${runtime}/${mode}/${id}: calibrating`);
      const baselineCalibration = run(runtime, baselineArtifact, "calibrate", 0, undefined, false, [id]);
      const currentCalibration = run(runtime, currentArtifact, "calibrate", 0, undefined, false, [id]);
      iterations[id] = Math.max(baselineCalibration.rows[id], currentCalibration.rows[id]);
      save();
    }
    const attempts = modeReport.attempts;
    const attemptStart = modeReport.retryFrom ?? 0;
    for (let attempt = attemptStart; attempt < attemptStart + (quick ? 1 : 2); attempt++) {
      const attemptReport = attempts[attempt] ?? { pairs: [] };
      attempts[attempt] = attemptReport;
      const needed = selectedScenarios.filter(({ id }) => attempt === 0 || !modeReport.summary?.[id] || modeReport.summary[id].noise > 0.1 || !modeReport.summary[id].sufficient).map(({ id }) => id);
      const scenarioIds = [...new Set([...(attemptReport.scenarios ?? []), ...needed])];
      if (!scenarioIds.length) break;
      if (attemptReport.summary && scenarioIds.some((id) => !attemptReport.summary[id])) delete attemptReport.summary;
      attemptReport.scenarios = scenarioIds;
      const attemptScenarios = selectedScenarios.filter(({ id }) => scenarioIds.includes(id));
      if (attemptReport.summary) {
        modeReport.summary = { ...modeReport.summary, ...attemptReport.summary };
        if (Object.values(modeReport.summary).every((row) => row.noise <= 0.1 && row.sufficient)) break;
        for (const [id, row] of Object.entries(attemptReport.summary)) if (!row.sufficient && iterations[id] <= row.iterations) iterations[id] = row.iterations * 2;
        save();
        continue;
      }
      const pairs = attemptReport.pairs;
      for (let pair = 0; pair < (quick ? 1 : 5); pair++) {
        console.log(`[classes benchmark] ${runtime}/${mode}: attempt ${attempt + 1}, pair ${pair + 1}`);
        const reverse = Boolean(pair & 1);
        const ordered = reverse ? [currentArtifact, baselineArtifact] : [baselineArtifact, currentArtifact];
        const measured = pairs[pair] ?? { baseline: { rows: {}, startup: {} }, current: { rows: {}, startup: {} } };
        pairs[pair] = measured;
        const order = shuffled(attemptScenarios, CORPUS_SEED + pair);
        if (reverse) order.reverse();
        for (const { id } of order) {
          // Keep this pair adjacent in wall time; separate processes also prevent
          // one scenario's polymorphic feedback from changing another's JIT state.
          if (measured.baseline.rows[id] && measured.current.rows[id]) continue;
          // A half-pair cannot be resumed days later: rerun both adjacent children.
          for (let index = 0; index < ordered.length; index++) {
            const side = index === (reverse ? 1 : 0) ? "baseline" : "current";
            console.log(`[classes benchmark] ${runtime}/${mode}/${id}: pair ${pair + 1} measuring ${side}`);
            const result = run(runtime, ordered[index], "measure", pair, iterations, reverse, [id]);
            measured[side].rows[id] = result.rows[id];
            measured[side].startup[id] = { importMs: result.importMs, firstCallNs: result.firstCallNs };
          }
          console.log(`[classes benchmark] ${runtime}/${mode}/${id}: pair ${pair + 1} ${(measured.baseline.rows[id].medianNs / measured.current.rows[id].medianNs).toFixed(3)}x`);
          save();
        }
        save();
      }
      const summary = Object.fromEntries(
        attemptScenarios.map(({ id, category }) => {
          const baselineNs = median(pairs.map((pair) => pair.baseline.rows[id].medianNs));
          const currentNs = median(pairs.map((pair) => pair.current.rows[id].medianNs));
          const ratios = pairs.map((pair) => pair.baseline.rows[id].medianNs / pair.current.rows[id].medianNs);
          const deltaNs = median(pairs.map((pair) => pair.current.rows[id].medianNs - pair.baseline.rows[id].medianNs));
          const ratio = median(ratios);
          const min = Math.min(...ratios);
          const max = Math.max(...ratios);
          return [
            id,
            {
              category,
              attempt: attempt + 1,
              iterations: pairs[0].current.rows[id].iterations,
              baselineNs,
              currentNs,
              deltaNs,
              ratio,
              range: [min, max],
              noise: max / min - 1,
              sufficient: pairs.every((pair) => pair.baseline.rows[id].sufficient && pair.current.rows[id].sufficient),
              regression: ratio < 1 / 1.1 && deltaNs > 20,
            },
          ];
        }),
      );
      attemptReport.summary = summary;
      modeReport.summary = { ...modeReport.summary, ...summary };
      save();
      if (Object.values(modeReport.summary).every((row) => row.noise <= 0.1 && row.sufficient)) break;
      if (attempt === attemptStart) console.log(`[classes benchmark] ${runtime}/${mode}: retrying each unresolved scenario's complete paired set`);
      for (const [id, row] of Object.entries(summary)) if (!row.sufficient && iterations[id] <= row.iterations) iterations[id] = row.iterations * 2;
      save();
    }
    modeReport.complete = true;
    modeReport.coldGeometricMean = geometricMean(
      Object.values(modeReport.summary)
        .filter((row) => row.category === "cold")
        .map((row) => row.ratio),
    );
    save();
  }
  if (!runtimeReport.memory.current) runtimeReport.memory = { baseline: run(runtime, baselineBundles.both, "memory"), current: run(runtime, currentBundles.both, "memory") };
  save();
}

// Recompute all gates from completed checkpoints, including previous stages.
report.failures = [];
if (!checkOnly)
  for (const [runtime, runtimeReport] of Object.entries(report.runtimes))
    for (const [mode, data] of Object.entries(runtimeReport.modes)) {
      if (!data.complete) {
        report.failures.push(`${runtime}/${mode}: measurement incomplete`);
        continue;
      }
      const summary = data.summary;
      if (Object.values(summary).some((row) => row.noise > 0.1 || !row.sufficient)) report.failures.push(`${runtime}/${mode}: measurement inconclusive`);
      if (!selfBaseline && (mode === "default" || mode === "all-off")) {
        for (const [id, row] of Object.entries(summary)) {
          if (row.regression) report.failures.push(`${runtime}/${mode}/${id}: regression >10% and >20 ns/op`);
          if (mode === "default" && /^stable\/[24]\//.test(id) && row.ratio < 3) report.failures.push(`${runtime}/${id}: stable speedup below 3x`);
        }
        if (data.coldGeometricMean < 2) report.failures.push(`${runtime}/${mode}: cold matrix geometric mean below 2x`);
      }
      if (selfBaseline && Object.values(summary).some((row) => row.ratio < 0.9 || row.ratio > 1.1)) report.failures.push(`${runtime}/${mode}: self-baseline ratio not approximately 1; measurement inconclusive`);
    }
if (!checkOnly && !selfBaseline) {
  for (const bundleName of ["cn", "both"]) for (const metric of ["bytes", "gzip"]) if (currentBundles[bundleName][metric] > baselineBundles[bundleName][metric] * 0.7) report.failures.push(`${bundleName}/${metric}: larger than 70% of baseline`);
  const handwritten = (scope) =>
    Object.entries(scope)
      .filter(([category]) => category !== "generated")
      .reduce((sum, [, item]) => sum + item.lines, 0);
  if (handwritten(report.source.current) >= handwritten(report.source.baseline)) report.failures.push("Handwritten runtime + types + rules + compiler LOC did not decrease");
}
if (quick) report.failures.push("--quick is a development smoke run, not acceptance evidence");
if (sourceCandidate && !checkOnly) report.failures.push("--source-candidate requires a later published-artifact acceptance run");
if (arguments_.includes("--skip-build") && !checkOnly) report.failures.push("--skip-build requires a fresh published-artifact acceptance run");
if (!checkOnly && Object.values(report.runtimes).some((value) => Object.values(value.modes).some((data) => !data.summary || scenarios.some(({ id }) => !data.summary[id])))) report.failures.push("Full acceptance requires the complete frozen scenario matrix");
if (!checkOnly && !selfBaseline && ["bun", "node"].some((runtime) => CACHE_MODES.some((mode) => !report.runtimes[runtime]?.modes[mode]?.complete))) report.failures.push("Full acceptance requires Bun and Node and all five cache modes");
report.status = report.failures.length ? (report.failures.some((failure) => /inconclusive|smoke|requires/.test(failure)) ? "inconclusive" : "failed") : checkOnly ? (selfBaseline ? "equivalent" : "equivalent-with-approved-deltas") : selfBaseline ? "self-baseline-passed" : "passed";
save();
console.log(`[classes benchmark] ${report.status}: ${reportPath}`);
for (const failure of report.failures) console.error(`- ${failure}`);
process.exitCode = report.failures.length ? 1 : 0;
