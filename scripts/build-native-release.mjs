#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { copyFile, mkdir, readdir, readFile, rm } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { stageNativeArtifacts } from "../packages-engine/native/scripts/move-artifacts.mjs";

const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const defaultNativeRoot = join(workspaceRoot, "packages-engine/native");
const defaultCargoTargetDirectory = join(workspaceRoot, "target/native-release");
const cargoToolVersions = {
  "cargo-xwin": "0.23.0",
  "cargo-zigbuild": "0.23.0",
};
const releaseArtifacts = [
  { directory: "darwin-arm64", file: "teacss-native.darwin-arm64.node", kind: "darwin-arm64" },
  { directory: "darwin-x64", file: "teacss-native.darwin-x64.node", kind: "darwin-x64" },
  { directory: "linux-x64-gnu", file: "teacss-native.linux-x64-gnu.node", kind: "linux-x64-gnu" },
  { directory: "win32-x64-msvc", file: "teacss-native.win32-x64-msvc.node", kind: "win32-x64-msvc" },
];

export function createNativeReleasePlan({ platform = process.platform, arch = process.arch, cargoTargetDirectory = defaultCargoTargetDirectory } = {}) {
  if (platform !== "darwin" || arch !== "arm64") {
    throw new Error("local native release builds require Apple Silicon macOS");
  }

  return [
    {
      artifact: "teacss-native.darwin-arm64.node",
      args: ["run", "--cwd", "packages-engine/native", "build:platform", "--", "--target=aarch64-apple-darwin"],
      command: "bun",
      source: "packages-engine/native/teacss-native.darwin-arm64.node",
      target: "aarch64-apple-darwin",
    },
    {
      artifact: "teacss-native.darwin-x64.node",
      args: ["build", "--release", "--package", "teacss-native-node", "--target", "x86_64-apple-darwin"],
      command: "cargo",
      source: join(cargoTargetDirectory, "x86_64-apple-darwin/release/libteacss_native_node.dylib"),
      target: "x86_64-apple-darwin",
    },
    {
      artifact: "teacss-native.linux-x64-gnu.node",
      args: ["zigbuild", "--release", "--package", "teacss-native-node", "--target", "x86_64-unknown-linux-gnu.2.17"],
      command: "cargo",
      source: join(cargoTargetDirectory, "x86_64-unknown-linux-gnu/release/libteacss_native_node.so"),
      target: "x86_64-unknown-linux-gnu",
    },
    {
      artifact: "teacss-native.win32-x64-msvc.node",
      args: ["xwin", "build", "--release", "--package", "teacss-native-node", "--target", "x86_64-pc-windows-msvc"],
      command: "cargo",
      source: join(cargoTargetDirectory, "x86_64-pc-windows-msvc/release/teacss_native_node.dll"),
      target: "x86_64-pc-windows-msvc",
    },
  ];
}

export function createReleaseBuildEnvironment(environment = process.env, cargoTargetDirectory = defaultCargoTargetDirectory) {
  const buildEnvironment = { ...environment, CARGO_TARGET_DIR: cargoTargetDirectory };
  Reflect.deleteProperty(buildEnvironment, "NAPI_RS_NATIVE_LIBRARY_PATH");
  return buildEnvironment;
}

async function cleanNodeFiles(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return;
    throw error;
  }

  await Promise.all(entries.filter((entry) => entry.isFile() && entry.name.endsWith(".node")).map((entry) => rm(join(directory, entry.name), { force: true })));
}

async function cleanNativeIntermediates(nativeRoot) {
  await Promise.all([rm(join(nativeRoot, "artifacts"), { force: true, recursive: true }), cleanNodeFiles(nativeRoot)]);
}

export async function cleanNativeReleaseOutputs(nativeRoot = defaultNativeRoot) {
  await cleanNativeIntermediates(nativeRoot);
  await Promise.all([rm(join(nativeRoot, "index.js"), { force: true }), rm(join(nativeRoot, "index.d.ts"), { force: true }), ...releaseArtifacts.map(({ directory }) => cleanNodeFiles(join(nativeRoot, "npm", directory)))]);
}

async function cleanPlannedBuildOutputs(plan) {
  await Promise.all(plan.map(({ source }) => rm(resolve(workspaceRoot, source), { force: true })));
}

function formatVersion(major, minor) {
  return `${major}.${minor}`;
}

function newerThan(left, right) {
  return left[0] > right[0] || (left[0] === right[0] && left[1] > right[1]);
}

export function validateReleaseArtifact(binary, kind) {
  if (!releaseArtifacts.some((artifact) => artifact.kind === kind)) {
    throw new Error(`unknown native artifact kind: ${kind}`);
  }
  if (!binary.includes(Buffer.from("napi_register_module_v1"))) {
    throw new Error(`${kind} artifact does not export napi_register_module_v1`);
  }

  if (kind === "darwin-arm64" || kind === "darwin-x64") {
    const expectedCpu = kind === "darwin-arm64" ? 0x0100000c : 0x01000007;
    if (binary.length < 8 || binary.readUInt32LE(0) !== 0xfeedfacf || binary.readUInt32LE(4) !== expectedCpu) {
      throw new Error(`${kind} artifact is not a matching 64-bit Mach-O binary`);
    }
    return;
  }

  if (kind === "linux-x64-gnu") {
    const isElfX64SharedObject = binary.length >= 20 && binary.subarray(0, 4).equals(Buffer.from([0x7f, 0x45, 0x4c, 0x46])) && binary[4] === 2 && binary[5] === 1 && binary.readUInt16LE(16) === 3 && binary.readUInt16LE(18) === 62;
    if (!isElfX64SharedObject) throw new Error("linux-x64-gnu artifact is not a matching 64-bit ELF shared object");

    const versions = [...binary.toString("latin1").matchAll(/GLIBC_(\d+)\.(\d+)/g)].map((match) => [Number(match[1]), Number(match[2])]);
    if (versions.length === 0) throw new Error("linux-x64-gnu artifact does not declare a glibc version requirement");
    const newest = versions.reduce((highest, version) => (newerThan(version, highest) ? version : highest), [0, 0]);
    if (newerThan(newest, [2, 17])) {
      throw new Error(`linux-x64-gnu artifact requires GLIBC_${formatVersion(...newest)}; expected at most GLIBC_2.17`);
    }
    return;
  }

  if (kind === "win32-x64-msvc") {
    const peOffset = binary.length >= 64 ? binary.readUInt32LE(0x3c) : binary.length;
    const isPeX64 = binary.length >= peOffset + 6 && binary.subarray(0, 2).equals(Buffer.from("MZ")) && binary.subarray(peOffset, peOffset + 4).equals(Buffer.from([0x50, 0x45, 0, 0])) && binary.readUInt16LE(peOffset + 4) === 0x8664;
    if (!isPeX64) throw new Error("win32-x64-msvc artifact is not a matching 64-bit PE binary");
    return;
  }
}

function execute(command, args, options = {}) {
  const result = spawnSync(command, args, { cwd: workspaceRoot, stdio: "inherit", ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} ${args.join(" ")} failed with exit code ${result.status ?? "unknown"}`);
}

function commandOutput(command, args) {
  const result = spawnSync(command, args, { cwd: workspaceRoot, encoding: "utf8" });
  if (result.error || result.status !== 0) return undefined;
  return result.stdout.trim();
}

function requireBuildTools() {
  if (commandOutput("zig", ["version"]) !== "0.16.0") {
    throw new Error("Zig 0.16.0 is required for local native release builds");
  }

  for (const [command, version] of Object.entries(cargoToolVersions)) {
    if (commandOutput(command, ["--version"]) !== `${command} ${version}`) {
      throw new Error(`${command} ${version} is required; install it with: cargo install --locked ${command} --version ${version}`);
    }
  }

  if (commandOutput("clang-cl", ["--version"]) && commandOutput("lld-link", ["--version"])) return process.env;

  const llvmPrefix = commandOutput("brew", ["--prefix", "llvm"]);
  const lldPrefix = commandOutput("brew", ["--prefix", "lld"]);
  const llvmBin = llvmPrefix && join(llvmPrefix, "bin");
  const lldBin = lldPrefix && join(lldPrefix, "bin");
  if (!llvmBin || !lldBin || !commandOutput(join(llvmBin, "clang-cl"), ["--version"]) || !commandOutput(join(lldBin, "lld-link"), ["--version"])) {
    throw new Error("Homebrew LLVM and LLD are required for the Windows artifact; install them with: brew install llvm lld");
  }

  return { ...process.env, PATH: `${llvmBin}:${lldBin}:${process.env.PATH}` };
}

async function assertCompleteArtifacts(artifactRoot) {
  const expected = releaseArtifacts.map(({ file }) => file).sort();
  const actual = (await readdir(artifactRoot, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith(".node"))
    .map((entry) => entry.name)
    .sort();
  if (actual.length !== expected.length || actual.some((file, index) => file !== expected[index])) {
    throw new Error(`native release artifacts are incomplete: expected ${expected.join(", ")}; received ${actual.join(", ")}`);
  }

  for (const { file, kind } of releaseArtifacts) {
    validateReleaseArtifact(await readFile(join(artifactRoot, file)), kind);
  }
}

export async function buildNativeRelease() {
  const plan = createNativeReleasePlan();
  const artifactRoot = join(defaultNativeRoot, "artifacts");
  const buildEnv = createReleaseBuildEnvironment(requireBuildTools());

  await Promise.all([cleanNativeReleaseOutputs(), cleanPlannedBuildOutputs(plan)]);
  try {
    execute("rustup", ["target", "add", "aarch64-apple-darwin", "x86_64-apple-darwin", "x86_64-unknown-linux-gnu", "x86_64-pc-windows-msvc", "--toolchain", "1.95.0"], { env: buildEnv });
    execute("bun", ["run", "build", "--to", "@teacss/core"], { env: buildEnv });
    await mkdir(artifactRoot, { recursive: true });

    for (const step of plan) {
      console.log(`\n▶ ${step.target}`);
      execute(step.command, step.args, { env: buildEnv });
      await copyFile(resolve(workspaceRoot, step.source), join(artifactRoot, step.artifact));
    }

    await assertCompleteArtifacts(artifactRoot);
    await stageNativeArtifacts({ artifactRoot, nativeRoot: defaultNativeRoot });
    await Promise.all([cleanNativeIntermediates(defaultNativeRoot), cleanPlannedBuildOutputs(plan)]);
    execute("bun", ["run", "check:native-release"], { env: buildEnv });
    console.log("\n✓ built and verified all four native npm release artifacts");
  } catch (error) {
    await Promise.all([cleanNativeReleaseOutputs(), cleanPlannedBuildOutputs(plan)]);
    throw error;
  }
}

const isDirectRun = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isDirectRun) {
  buildNativeRelease().catch((error) => {
    console.error(`✖ ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
  });
}
