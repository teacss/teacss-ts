#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { copyFile, mkdir, readdir, readFile, rm } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { stageAddonArtifacts } from "../packages-engine/addon/scripts/move-artifacts.mjs";

const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const defaultAddonRoot = join(workspaceRoot, "packages-engine/addon");
const defaultCargoTargetDirectory = join(workspaceRoot, "target/addon-release");
const cargoToolVersions = {
  "cargo-xwin": "0.23.0",
  "cargo-zigbuild": "0.23.0",
};
const releaseArtifacts = [
  { directory: "darwin-arm64", file: "teacss-addon.darwin-arm64.node", kind: "darwin-arm64" },
  { directory: "darwin-x64", file: "teacss-addon.darwin-x64.node", kind: "darwin-x64" },
  { directory: "freebsd-x64", file: "teacss-addon.freebsd-x64.node", kind: "freebsd-x64" },
  { directory: "linux-arm64-gnu", file: "teacss-addon.linux-arm64-gnu.node", kind: "linux-arm64-gnu" },
  { directory: "linux-arm64-musl", file: "teacss-addon.linux-arm64-musl.node", kind: "linux-arm64-musl" },
  { directory: "linux-x64-gnu", file: "teacss-addon.linux-x64-gnu.node", kind: "linux-x64-gnu" },
  { directory: "linux-x64-musl", file: "teacss-addon.linux-x64-musl.node", kind: "linux-x64-musl" },
  { directory: "win32-x64-msvc", file: "teacss-addon.win32-x64-msvc.node", kind: "win32-x64-msvc" },
  { directory: "wasm32-wasi", file: "teacss-addon.wasm32-wasi.wasm", kind: "wasm32-wasi" },
  { directory: "wasm32-wasi", file: "teacss-addon.wasi.cjs" },
  { directory: "wasm32-wasi", file: "teacss-addon.wasi-browser.js" },
  { directory: "wasm32-wasi", file: "wasi-worker.mjs" },
  { directory: "wasm32-wasi", file: "wasi-worker-browser.mjs" },
  { file: "browser.js" },
];

export function createAddonReleasePlan({ platform = process.platform, arch = process.arch, cargoTargetDirectory = defaultCargoTargetDirectory } = {}) {
  if (platform !== "darwin" || arch !== "arm64") {
    throw new Error("local addon release builds require Apple Silicon macOS");
  }

  return [
    {
      args: ["run", "--cwd", "packages-engine/addon", "build:platform", "--", "--target=aarch64-apple-darwin"],
      command: "bun",
      outputs: [{ artifact: "teacss-addon.darwin-arm64.node", source: "packages-engine/addon/teacss-addon.darwin-arm64.node" }],
      target: "aarch64-apple-darwin",
    },
    {
      args: ["build", "--release", "--package", "teacss-addon-node", "--target", "x86_64-apple-darwin"],
      command: "cargo",
      outputs: [
        {
          artifact: "teacss-addon.darwin-x64.node",
          source: join(cargoTargetDirectory, "x86_64-apple-darwin/release/libteacss_addon_node.dylib"),
        },
      ],
      target: "x86_64-apple-darwin",
    },
    {
      args: ["zigbuild", "--release", "--package", "teacss-addon-node", "--target", "x86_64-unknown-freebsd"],
      command: "cargo",
      outputs: [
        {
          artifact: "teacss-addon.freebsd-x64.node",
          source: join(cargoTargetDirectory, "x86_64-unknown-freebsd/release/libteacss_addon_node.so"),
        },
      ],
      target: "x86_64-unknown-freebsd",
    },
    {
      args: ["zigbuild", "--release", "--package", "teacss-addon-node", "--target", "aarch64-unknown-linux-gnu.2.17"],
      command: "cargo",
      outputs: [
        {
          artifact: "teacss-addon.linux-arm64-gnu.node",
          source: join(cargoTargetDirectory, "aarch64-unknown-linux-gnu/release/libteacss_addon_node.so"),
        },
      ],
      target: "aarch64-unknown-linux-gnu",
    },
    {
      args: ["zigbuild", "--release", "--package", "teacss-addon-node", "--target", "aarch64-unknown-linux-musl"],
      command: "cargo",
      outputs: [
        {
          artifact: "teacss-addon.linux-arm64-musl.node",
          source: join(cargoTargetDirectory, "aarch64-unknown-linux-musl/release/libteacss_addon_node.so"),
        },
      ],
      rustflags: "-C target-feature=-crt-static",
      target: "aarch64-unknown-linux-musl",
    },
    {
      args: ["zigbuild", "--release", "--package", "teacss-addon-node", "--target", "x86_64-unknown-linux-gnu.2.17"],
      command: "cargo",
      outputs: [
        {
          artifact: "teacss-addon.linux-x64-gnu.node",
          source: join(cargoTargetDirectory, "x86_64-unknown-linux-gnu/release/libteacss_addon_node.so"),
        },
      ],
      target: "x86_64-unknown-linux-gnu",
    },
    {
      args: ["zigbuild", "--release", "--package", "teacss-addon-node", "--target", "x86_64-unknown-linux-musl"],
      command: "cargo",
      outputs: [
        {
          artifact: "teacss-addon.linux-x64-musl.node",
          source: join(cargoTargetDirectory, "x86_64-unknown-linux-musl/release/libteacss_addon_node.so"),
        },
      ],
      rustflags: "-C target-feature=-crt-static",
      target: "x86_64-unknown-linux-musl",
    },
    {
      args: ["xwin", "build", "--release", "--package", "teacss-addon-node", "--target", "x86_64-pc-windows-msvc"],
      command: "cargo",
      outputs: [
        {
          artifact: "teacss-addon.win32-x64-msvc.node",
          source: join(cargoTargetDirectory, "x86_64-pc-windows-msvc/release/teacss_addon_node.dll"),
        },
      ],
      target: "x86_64-pc-windows-msvc",
    },
    {
      args: ["run", "--cwd", "packages-engine/addon", "build:platform", "--", "--target=wasm32-wasip1-threads"],
      command: "bun",
      outputs: [
        { artifact: "teacss-addon.wasm32-wasi.wasm", source: "packages-engine/addon/teacss-addon.wasm32-wasi.wasm" },
        { artifact: "teacss-addon.wasi.cjs", source: "packages-engine/addon/teacss-addon.wasi.cjs" },
        { artifact: "teacss-addon.wasi-browser.js", source: "packages-engine/addon/teacss-addon.wasi-browser.js" },
        { artifact: "wasi-worker.mjs", source: "packages-engine/addon/wasi-worker.mjs" },
        { artifact: "wasi-worker-browser.mjs", source: "packages-engine/addon/wasi-worker-browser.mjs" },
        { artifact: "browser.js", source: "packages-engine/addon/browser.js" },
      ],
      target: "wasm32-wasip1-threads",
    },
  ];
}

export function createReleaseBuildEnvironment(environment = process.env, cargoTargetDirectory = defaultCargoTargetDirectory) {
  const buildEnvironment = { ...environment, CARGO_TARGET_DIR: cargoTargetDirectory };
  Reflect.deleteProperty(buildEnvironment, "NAPI_RS_NATIVE_LIBRARY_PATH");
  return buildEnvironment;
}

function isGeneratedAddonArtifact(name) {
  return name.endsWith(".node") || name.endsWith(".wasm") || name.endsWith(".wasi.cjs") || name.endsWith(".wasi-browser.js") || name === "wasi-worker.mjs" || name === "wasi-worker-browser.mjs";
}

async function cleanGeneratedAddonArtifacts(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return;
    throw error;
  }

  await Promise.all(entries.filter((entry) => entry.isFile() && isGeneratedAddonArtifact(entry.name)).map((entry) => rm(join(directory, entry.name), { force: true })));
}

async function cleanAddonIntermediates(addonRoot) {
  await Promise.all([rm(join(addonRoot, "artifacts"), { force: true, recursive: true }), cleanGeneratedAddonArtifacts(addonRoot)]);
}

export async function cleanAddonReleaseOutputs(addonRoot = defaultAddonRoot) {
  const platformDirectories = [...new Set(releaseArtifacts.map(({ directory }) => directory).filter(Boolean))];
  await cleanAddonIntermediates(addonRoot);
  await Promise.all([rm(join(addonRoot, "index.js"), { force: true }), rm(join(addonRoot, "index.d.ts"), { force: true }), rm(join(addonRoot, "browser.js"), { force: true }), ...platformDirectories.map((directory) => cleanGeneratedAddonArtifacts(join(addonRoot, "npm", directory)))]);
}

async function cleanPlannedBuildOutputs(plan) {
  const sources = plan.flatMap(({ outputs }) => outputs.map(({ source }) => source)).filter((source) => resolve(workspaceRoot, source) !== join(defaultAddonRoot, "browser.js"));
  await Promise.all(sources.map((source) => rm(resolve(workspaceRoot, source), { force: true })));
}

function formatVersion(major, minor) {
  return `${major}.${minor}`;
}

function newerThan(left, right) {
  return left[0] > right[0] || (left[0] === right[0] && left[1] > right[1]);
}

export function validateReleaseArtifact(binary, kind) {
  if (!releaseArtifacts.some((artifact) => artifact.kind === kind)) {
    throw new Error(`unknown addon artifact kind: ${kind}`);
  }

  if (kind === "wasm32-wasi") {
    const isWasm = binary.length >= 8 && binary.subarray(0, 8).equals(Buffer.from([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]));
    if (!isWasm) throw new Error("wasm32-wasi artifact is not a WebAssembly 1.0 module");
    return;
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

  if (kind === "freebsd-x64") {
    const isFreeBsdElf = binary.length >= 20 && binary.subarray(0, 4).equals(Buffer.from([0x7f, 0x45, 0x4c, 0x46])) && binary[4] === 2 && binary[5] === 1 && binary.readUInt16LE(16) === 3 && binary.readUInt16LE(18) === 62 && binary.includes(Buffer.from("libthr.so.3")) && binary.includes(Buffer.from("libc.so.7"));
    if (!isFreeBsdElf) throw new Error("freebsd-x64 artifact is not a matching FreeBSD ELF shared object");
    return;
  }

  if (kind.startsWith("linux-")) {
    const expectedMachine = kind.includes("arm64") ? 183 : 62;
    const isElfSharedObject = binary.length >= 20 && binary.subarray(0, 4).equals(Buffer.from([0x7f, 0x45, 0x4c, 0x46])) && binary[4] === 2 && binary[5] === 1 && binary.readUInt16LE(16) === 3 && binary.readUInt16LE(18) === expectedMachine;
    if (!isElfSharedObject) throw new Error(`${kind} artifact is not a matching 64-bit ELF shared object`);

    const versions = [...binary.toString("latin1").matchAll(/GLIBC_(\d+)\.(\d+)/g)].map((match) => [Number(match[1]), Number(match[2])]);
    if (kind.endsWith("-musl")) {
      if (versions.length > 0) throw new Error(`${kind} artifact must not declare a glibc requirement`);
      return;
    }

    if (versions.length === 0) throw new Error(`${kind} artifact does not declare a glibc version requirement`);
    const newest = versions.reduce((highest, version) => (newerThan(version, highest) ? version : highest), [0, 0]);
    if (newerThan(newest, [2, 17])) throw new Error(`${kind} artifact requires GLIBC_${formatVersion(...newest)}; expected at most GLIBC_2.17`);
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
    throw new Error("Zig 0.16.0 is required for local addon release builds");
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
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .sort();
  if (actual.length !== expected.length || actual.some((file, index) => file !== expected[index])) {
    throw new Error(`addon release artifacts are incomplete: expected ${expected.join(", ")}; received ${actual.join(", ")}`);
  }

  for (const { file, kind } of releaseArtifacts) {
    if (kind) validateReleaseArtifact(await readFile(join(artifactRoot, file)), kind);
  }
}

function buildStepEnvironment(buildEnvironment, rustflags) {
  if (!rustflags) return buildEnvironment;
  const existing = buildEnvironment.RUSTFLAGS?.trim();
  return { ...buildEnvironment, RUSTFLAGS: existing ? `${existing} ${rustflags}` : rustflags };
}

export async function buildAddonRelease() {
  const plan = createAddonReleasePlan();
  const artifactRoot = join(defaultAddonRoot, "artifacts");
  const buildEnv = createReleaseBuildEnvironment(requireBuildTools());

  await Promise.all([cleanAddonReleaseOutputs(), cleanPlannedBuildOutputs(plan)]);
  try {
    execute("rustup", ["target", "add", "aarch64-apple-darwin", "x86_64-apple-darwin", "x86_64-unknown-freebsd", "aarch64-unknown-linux-gnu", "aarch64-unknown-linux-musl", "x86_64-unknown-linux-gnu", "x86_64-unknown-linux-musl", "x86_64-pc-windows-msvc", "wasm32-wasip1-threads", "--toolchain", "1.95.0"], {
      env: buildEnv,
    });
    execute("bun", ["run", "build", "--to", "@teacss/core"], { env: buildEnv });
    await mkdir(artifactRoot, { recursive: true });

    for (const step of plan) {
      console.log(`\n▶ ${step.target}`);
      execute(step.command, step.args, { env: buildStepEnvironment(buildEnv, step.rustflags) });
      await Promise.all(step.outputs.map(({ artifact, source }) => copyFile(resolve(workspaceRoot, source), join(artifactRoot, artifact))));
    }

    await assertCompleteArtifacts(artifactRoot);
    await stageAddonArtifacts({ artifactRoot, addonRoot: defaultAddonRoot });
    await Promise.all([cleanAddonIntermediates(defaultAddonRoot), cleanPlannedBuildOutputs(plan)]);
    execute("bun", ["run", "check:addon-release"], { env: buildEnv });
    console.log("\n✓ built and verified all nine addon npm release packages");
  } catch (error) {
    await Promise.all([cleanAddonReleaseOutputs(), cleanPlannedBuildOutputs(plan)]);
    throw error;
  }
}

const isDirectRun = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isDirectRun) {
  buildAddonRelease().catch((error) => {
    console.error(`✖ ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
  });
}
