import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { performance } from "node:perf_hooks";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { assertBuildArtifactsUnchanged, assertDependencyArtifactsUnchanged, assertDependencyLocksUnchanged, captureBuildArtifactAttestation, captureDependencyArtifactAttestation, captureDependencyLockAttestation, createDependencySetAttestation } from "./build-provenance.mjs";
import { assertRepositoryUnchanged, captureRepositoryState } from "./repository-state.mjs";

const BENCH_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = dirname(BENCH_DIRECTORY);
const BENCH_DEPENDENCY_ROOT = join(BENCH_DIRECTORY, "node_modules");
const BENCH_LOCKFILE = join(BENCH_DIRECTORY, "bun.lock");
const WORKSPACE_LOCKFILE = join(REPOSITORY_ROOT, "bun.lockb");

function reportStep({ args, artifactsDirectory, command, filename, id, quick, reportId }) {
  const reportPath = join(artifactsDirectory, filename);
  return {
    args: [...args, ...(quick ? ["--quick"] : []), "--output", reportPath],
    command,
    id,
    reportId,
    reportPath,
    stdout: "ignore",
    type: "measurement",
  };
}

export function createSuitePlan({ artifactsDirectory, bunBinary = "bun", nodeBinary = process.execPath, quick = false }) {
  if (!artifactsDirectory) throw new TypeError("artifactsDirectory is required");
  return [
    {
      args: ["install", "--frozen-lockfile"],
      command: bunBinary,
      cwd: REPOSITORY_ROOT,
      id: "install-workspace-dependencies",
      stdout: "ignore",
      type: "dependency-install",
    },
    {
      args: ["install", "--frozen-lockfile"],
      command: bunBinary,
      cwd: BENCH_DIRECTORY,
      id: "install-benchmark-dependencies",
      stdout: "ignore",
      type: "dependency-install",
    },
    {
      args: [join(REPOSITORY_ROOT, "scripts", "build.mjs")],
      command: nodeBinary,
      cwd: REPOSITORY_ROOT,
      id: "build-local-teacss",
      stdout: "ignore",
      type: "preparation",
    },
    {
      args: ["run", "bench:validate"],
      command: bunBinary,
      id: "correctness-validation",
      stdout: "capture",
      type: "validation",
    },
    {
      args: ["run", "bench.mjs"],
      command: bunBinary,
      id: "direct-legacy",
      stdout: "capture",
      type: "diagnostic",
    },
    reportStep({
      args: [join(BENCH_DIRECTORY, "vite-bench.mjs"), "--mode", "both", "--scenario", "native-literal"],
      artifactsDirectory,
      command: nodeBinary,
      filename: "vite-native-literal.json",
      id: "vite-native-literal",
      quick,
      reportId: "viteNativeLiteral",
    }),
    reportStep({
      args: [join(BENCH_DIRECTORY, "vite-bench.mjs"), "--mode", "both", "--scenario", "semantic-direct"],
      artifactsDirectory,
      command: nodeBinary,
      filename: "vite-semantic-direct.json",
      id: "vite-semantic-direct",
      quick,
      reportId: "viteSemanticDirect",
    }),
    reportStep({
      args: [join(BENCH_DIRECTORY, "hmr-bench.mjs"), "--mode", "defaults", "--scenario", "all"],
      artifactsDirectory,
      command: nodeBinary,
      filename: "hmr-defaults.json",
      id: "hmr-defaults",
      quick,
      reportId: "hmrDefaults",
    }),
    reportStep({
      args: [join(BENCH_DIRECTORY, "hmr-bench.mjs"), "--mode", "normalized", "--scenario", "all"],
      artifactsDirectory,
      command: nodeBinary,
      filename: "hmr-normalized.json",
      id: "hmr-normalized",
      quick,
      reportId: "hmrNormalized",
    }),
    reportStep({
      args: [join(BENCH_DIRECTORY, "browser-bench.mjs"), "--mode", "both", "--scenario", "native-literal"],
      artifactsDirectory,
      command: nodeBinary,
      filename: "browser.json",
      id: "browser",
      quick,
      reportId: "browser",
    }),
  ];
}

function commandMetadata(step, durationMs) {
  return { args: step.args, command: step.command, ...(step.cwd ? { cwd: step.cwd } : {}), durationMs, id: step.id };
}

async function readJsonReport(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

export async function executeSuitePlan(plan, { onStepCompleted = async () => {}, readReport = readJsonReport, runCommand = runChildCommand, timestamp = new Date().toISOString() } = {}) {
  const executions = [];
  const reports = {};
  let directStdout;
  let validationStdout;

  for (const step of plan) {
    logProgress(`starting ${step.id}`);
    const result = await runCommand(step);
    executions.push(commandMetadata(step, result.durationMs));
    if (step.type === "validation") validationStdout = result.stdout;
    if (step.type === "diagnostic") directStdout = result.stdout;
    if (step.reportId) reports[step.reportId] = await readReport(step.reportPath, step.reportId);
    await onStepCompleted(step, result);
    logProgress(`completed ${step.id}`);
  }

  return {
    benchmark: "teacss-tailwind-benchmark-suite",
    diagnostics: {
      directLegacy: {
        format: "text",
        scope: "legacy direct generation diagnostic",
        stdout: directStdout,
      },
    },
    executions,
    measurements: {
      browser: reports.browser,
      hmr: {
        defaults: reports.hmrDefaults,
        normalized: reports.hmrNormalized,
      },
      vite: {
        nativeLiteral: reports.viteNativeLiteral,
        semanticDirect: reports.viteSemanticDirect,
      },
    },
    protocol: {
      correctnessFirst: true,
      quick: plan.some((step) => step.type === "measurement" && step.args.includes("--quick")),
    },
    schemaVersion: 1,
    timestamp,
    validation: {
      status: "passed",
      stdout: validationStdout,
    },
  };
}

export function assertSuiteRepositoryContract(report, repositoryStart, repositoryEnd) {
  const repository = assertRepositoryUnchanged(repositoryStart, repositoryEnd, "benchmark suite");
  const build = report.protocol?.build;
  if (build?.completedBeforeMeasurements !== true || build.unchangedThroughout !== true || !Number.isSafeInteger(build.fileCount) || build.fileCount < 1 || !/^[a-f0-9]{64}$/.test(build.sha256 ?? "")) {
    throw new Error("benchmark suite is missing unchanged local build provenance");
  }
  const dependencies = report.protocol?.dependencies;
  const benchmarkArtifacts = dependencies?.benchmark?.artifacts;
  const benchmarkLock = dependencies?.benchmark?.lockfile;
  const workspaceLock = dependencies?.workspace?.lockfile;
  if (
    dependencies?.installedBeforeMeasurements !== true ||
    dependencies.unchangedThroughout !== true ||
    !/^[a-f0-9]{64}$/.test(dependencies.sha256 ?? "") ||
    benchmarkArtifacts?.unchangedThroughout !== true ||
    !Number.isSafeInteger(benchmarkArtifacts.entryCount) ||
    benchmarkArtifacts.entryCount < 1 ||
    !Number.isSafeInteger(benchmarkArtifacts.fileCount) ||
    benchmarkArtifacts.fileCount < 1 ||
    benchmarkLock?.unchangedThroughout !== true ||
    !Number.isSafeInteger(benchmarkLock.bytes) ||
    benchmarkLock.bytes < 1 ||
    !/^[a-f0-9]{64}$/.test(benchmarkLock.sha256 ?? "") ||
    workspaceLock?.unchangedThroughout !== true ||
    !Number.isSafeInteger(workspaceLock.bytes) ||
    workspaceLock.bytes < 1 ||
    !/^[a-f0-9]{64}$/.test(workspaceLock.sha256 ?? "")
  ) {
    throw new Error("benchmark suite is missing unchanged dependency provenance");
  }
  const environments = [report.measurements.vite.nativeLiteral?.environment, report.measurements.vite.semanticDirect?.environment, report.measurements.hmr.defaults?.environment, report.measurements.hmr.normalized?.environment, report.measurements.browser?.environment];
  for (const environment of environments) {
    if (environment?.gitUnchangedThroughout !== true) throw new Error("benchmark child did not prove an unchanged repository state");
    if (environment.buildArtifactsSha256 !== build.sha256) throw new Error("benchmark child build provenance does not match the aggregate suite");
    if (environment.dependencyArtifactsSha256 !== dependencies.sha256) throw new Error("benchmark child dependency provenance does not match the aggregate suite");
    if (environment.gitCommit !== repository.commit || environment.gitFingerprint !== repository.fingerprint || environment.gitDirty !== repository.dirty) {
      throw new Error("benchmark child repository state does not match the aggregate suite");
    }
  }
  return {
    citable: report.protocol?.quick === false && !repository.dirty,
    clean: !repository.dirty,
    commit: repository.commit,
    dirty: repository.dirty,
    fingerprint: repository.fingerprint,
    unchangedThroughout: true,
  };
}

async function runChildCommand(step) {
  const started = performance.now();
  return await new Promise((resolvePromise, reject) => {
    const child = spawn(step.command, step.args, {
      cwd: step.cwd ?? BENCH_DIRECTORY,
      env: { ...process.env, ...step.env },
      stdio: ["ignore", step.stdout === "capture" ? "pipe" : "ignore", "pipe"],
    });
    let stdout = "";
    child.stdout?.setEncoding("utf8");
    child.stdout?.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr?.on("data", (chunk) => {
      process.stderr.write(chunk);
    });
    child.once("error", reject);
    child.once("close", (code, signal) => {
      if (code !== 0) {
        reject(new Error(`${step.id} failed (${code ?? signal ?? "unknown"})${stdout ? `:\n${stdout}` : ""}`));
        return;
      }
      resolvePromise({ durationMs: performance.now() - started, stdout: step.stdout === "capture" ? stdout : undefined });
    });
  });
}

function logProgress(message) {
  process.stderr.write(`[suite-bench] ${message}\n`);
}

export function defaultSuiteOutputPath({ pid = process.pid, timestamp = new Date() } = {}) {
  const filenameTimestamp = timestamp.toISOString().replaceAll(":", "-").replace(".", "-");
  return join(tmpdir(), `teacss-benchmark-suite-${filenameTimestamp}-${pid}.json`);
}

export async function runBenchmarkSuite({ bunBinary = process.env.TEACSS_BENCH_BUN ?? "bun", nodeBinary = process.execPath, output, quick = false } = {}) {
  const repositoryStart = captureRepositoryState(REPOSITORY_ROOT);
  const timestamp = new Date();
  const outputPath = output ? resolve(output) : defaultSuiteOutputPath({ timestamp });
  const artifactsDirectory = await mkdtemp(join(tmpdir(), "teacss-benchmark-suite-run-"));
  try {
    const plan = createSuitePlan({ artifactsDirectory, bunBinary, nodeBinary, quick });
    let buildArtifactsStart;
    let benchmarkDependencyArtifactsStart;
    let benchmarkLockStart;
    let dependencySetStart;
    let workspaceLockStart;
    const report = await executeSuitePlan(plan, {
      onStepCompleted: async (step) => {
        if (step.id === "install-workspace-dependencies") {
          workspaceLockStart = await captureDependencyLockAttestation(WORKSPACE_LOCKFILE, "bun.lockb");
        }
        if (step.id === "install-benchmark-dependencies") {
          if (!workspaceLockStart) throw new Error("benchmark suite did not attest the workspace lockfile before the benchmark install");
          benchmarkLockStart = await captureDependencyLockAttestation(BENCH_LOCKFILE, "bench/bun.lock");
          benchmarkDependencyArtifactsStart = await captureDependencyArtifactAttestation(BENCH_DEPENDENCY_ROOT);
          dependencySetStart = createDependencySetAttestation({ benchmarkArtifacts: benchmarkDependencyArtifactsStart, benchmarkLock: benchmarkLockStart, workspaceLock: workspaceLockStart });
          for (const childStep of plan) childStep.env = { ...childStep.env, TEACSS_BENCH_DEPENDENCIES_SHA256: dependencySetStart.sha256 };
        }
        if (step.id === "build-local-teacss") {
          buildArtifactsStart = await captureBuildArtifactAttestation(REPOSITORY_ROOT);
          for (const childStep of plan) childStep.env = { ...childStep.env, TEACSS_BENCH_BUILD_SHA256: buildArtifactsStart.sha256 };
        }
      },
      timestamp: timestamp.toISOString(),
    });
    if (!workspaceLockStart || !benchmarkLockStart || !benchmarkDependencyArtifactsStart || !dependencySetStart) throw new Error("benchmark suite did not complete its frozen dependency installs");
    if (!buildArtifactsStart) throw new Error("benchmark suite did not complete its local TeaCSS build");
    const workspaceDependencyStep = plan.find((step) => step.id === "install-workspace-dependencies");
    const benchmarkDependencyStep = plan.find((step) => step.id === "install-benchmark-dependencies");
    const buildStep = plan.find((step) => step.type === "preparation");
    const workspaceLock = assertDependencyLocksUnchanged(workspaceLockStart, await captureDependencyLockAttestation(WORKSPACE_LOCKFILE, "bun.lockb"));
    const benchmarkLock = assertDependencyLocksUnchanged(benchmarkLockStart, await captureDependencyLockAttestation(BENCH_LOCKFILE, "bench/bun.lock"));
    const benchmarkArtifacts = assertDependencyArtifactsUnchanged(benchmarkDependencyArtifactsStart, await captureDependencyArtifactAttestation(BENCH_DEPENDENCY_ROOT));
    const dependencySetEnd = createDependencySetAttestation({ benchmarkArtifacts, benchmarkLock, workspaceLock });
    if (dependencySetStart.sha256 !== dependencySetEnd.sha256) {
      throw new Error(`aggregate dependency provenance changed during measurement: ${dependencySetStart.sha256} -> ${dependencySetEnd.sha256}`);
    }
    report.protocol.dependencies = {
      benchmark: {
        artifacts: benchmarkArtifacts,
        command: { args: benchmarkDependencyStep.args, command: benchmarkDependencyStep.command, cwd: benchmarkDependencyStep.cwd },
        lockfile: benchmarkLock,
        root: "bench/node_modules",
      },
      installedBeforeMeasurements: true,
      sha256: dependencySetStart.sha256,
      unchangedThroughout: true,
      workspace: {
        command: { args: workspaceDependencyStep.args, command: workspaceDependencyStep.command, cwd: workspaceDependencyStep.cwd },
        lockfile: workspaceLock,
      },
    };
    report.protocol.build = {
      ...assertBuildArtifactsUnchanged(buildArtifactsStart, await captureBuildArtifactAttestation(REPOSITORY_ROOT)),
      command: { args: buildStep.args, command: buildStep.command, cwd: buildStep.cwd },
      completedBeforeMeasurements: true,
    };
    report.protocol.repository = assertSuiteRepositoryContract(report, repositoryStart, captureRepositoryState(REPOSITORY_ROOT));
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, `${JSON.stringify(report, null, 2)}\n`);
    return { outputPath, report };
  } finally {
    await rm(artifactsDirectory, { force: true, recursive: true });
  }
}

async function main() {
  const { values } = parseArgs({
    options: {
      output: { type: "string" },
      quick: { default: false, type: "boolean" },
    },
    strict: true,
  });
  const { outputPath } = await runBenchmarkSuite({ output: values.output, quick: values.quick });
  process.stdout.write(`${outputPath}\n`);
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  main().catch((error) => {
    process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
    process.exitCode = 1;
  });
}
