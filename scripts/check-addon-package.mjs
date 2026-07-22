#!/usr/bin/env node
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { extractorSplit } from "../packages-engine/core/dist/index.js";
import { validateReleaseArtifact } from "./build-addon-release.mjs";

// The generated napi-rs loader supports this development escape hatch, but a
// release check must exercise the binding packed by this workspace.
Reflect.deleteProperty(process.env, "NAPI_RS_NATIVE_LIBRARY_PATH");

const ROOT = dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = join(ROOT, "..");
const ADDON_ROOT = join(WORKSPACE_ROOT, "packages-engine/addon");
export const EXPECTED_OPTIONAL_DEPENDENCIES = {
  "@teacss/addon-darwin-arm64": "0.3.0",
  "@teacss/addon-darwin-x64": "0.3.0",
  "@teacss/addon-freebsd-x64": "0.3.0",
  "@teacss/addon-linux-arm64-gnu": "0.3.0",
  "@teacss/addon-linux-arm64-musl": "0.3.0",
  "@teacss/addon-linux-x64-gnu": "0.3.0",
  "@teacss/addon-linux-x64-musl": "0.3.0",
  "@teacss/addon-wasm32-wasi": "0.3.0",
  "@teacss/addon-win32-x64-msvc": "0.3.0",
};
export const ADDON_PLATFORMS = [
  {
    directory: "darwin-arm64",
    packageName: "@teacss/addon-darwin-arm64",
    os: "darwin",
    arch: "arm64",
    binary: "teacss-addon.darwin-arm64.node",
  },
  {
    directory: "darwin-x64",
    packageName: "@teacss/addon-darwin-x64",
    os: "darwin",
    arch: "x64",
    binary: "teacss-addon.darwin-x64.node",
  },
  {
    directory: "freebsd-x64",
    packageName: "@teacss/addon-freebsd-x64",
    os: "freebsd",
    arch: "x64",
    binary: "teacss-addon.freebsd-x64.node",
  },
  {
    directory: "linux-arm64-gnu",
    packageName: "@teacss/addon-linux-arm64-gnu",
    os: "linux",
    arch: "arm64",
    libc: "glibc",
    binary: "teacss-addon.linux-arm64-gnu.node",
  },
  {
    directory: "linux-arm64-musl",
    packageName: "@teacss/addon-linux-arm64-musl",
    os: "linux",
    arch: "arm64",
    libc: "musl",
    binary: "teacss-addon.linux-arm64-musl.node",
  },
  {
    directory: "linux-x64-gnu",
    packageName: "@teacss/addon-linux-x64-gnu",
    os: "linux",
    arch: "x64",
    libc: "glibc",
    binary: "teacss-addon.linux-x64-gnu.node",
  },
  {
    directory: "linux-x64-musl",
    packageName: "@teacss/addon-linux-x64-musl",
    os: "linux",
    arch: "x64",
    libc: "musl",
    binary: "teacss-addon.linux-x64-musl.node",
  },
  {
    directory: "win32-x64-msvc",
    packageName: "@teacss/addon-win32-x64-msvc",
    os: "win32",
    arch: "x64",
    binary: "teacss-addon.win32-x64-msvc.node",
  },
  {
    arch: "wasm32",
    directory: "wasm32-wasi",
    files: ["teacss-addon.wasm32-wasi.wasm", "teacss-addon.wasi.cjs", "teacss-addon.wasi-browser.js", "wasi-worker.mjs", "wasi-worker-browser.mjs"],
    packageName: "@teacss/addon-wasm32-wasi",
    runtime: "wasi",
  },
];
const require = createRequire(import.meta.url);

export function selectHostPlatform({ arch, libc, platform }) {
  return ADDON_PLATFORMS.find((candidate) => candidate.runtime !== "wasi" && candidate.os === platform && candidate.arch === arch && (candidate.libc === undefined || candidate.libc === libc));
}

function detectHostLibc() {
  if (process.platform !== "linux") return undefined;
  const report = typeof process.report?.getReport === "function" ? process.report.getReport() : undefined;
  if (report?.header?.glibcVersionRuntime) return "glibc";
  if (report?.sharedObjects?.some((file) => file.includes("libc.musl-") || file.includes("ld-musl-"))) return "musl";

  try {
    return readFileSync("/usr/bin/ldd", "utf8").includes("musl") ? "musl" : "glibc";
  } catch {
    return "musl";
  }
}

function expectedCandidates(code) {
  return extractorSplit.extract({ code }).filter(Boolean);
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { encoding: "utf8", ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const detail = result.stderr?.trim() || result.stdout?.trim() || `${command} failed`;
    throw new Error(detail);
  }
  return result.stdout?.trim() ?? "";
}

function packageFiles(packageRoot) {
  const output = run("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { cwd: packageRoot });
  return JSON.parse(output)[0]?.files?.map(({ path }) => path) ?? [];
}

function assertDocumentation(files, label) {
  assert.equal(files.includes("README.md"), true, `${label} tarball is missing README.md`);
  assert.equal(
    files.some((path) => /^licen[cs]e(?:\.|$)/i.test(path)),
    true,
    `${label} tarball is missing LICENSE`,
  );
}

function checkRuntime() {
  const { Scanner, extractCandidates } = require(ADDON_ROOT);

  assert.deepEqual(extractCandidates("p:4 m:2@hover"), expectedCandidates("p:4 m:2@hover"));
  assert.deepEqual(extractCandidates("{p:4;m:2}@hover@md"), expectedCandidates("{p:4;m:2}@hover@md"));
  assert.deepEqual(extractCandidates('content:["a;b"] [&>li]:p:4'), expectedCandidates('content:["a;b"] [&>li]:p:4'));
  assert.deepEqual(extractCandidates('const variants = { active:["p:4", "m:2"] }'), expectedCandidates('const variants = { active:["p:4", "m:2"] }'));
  assert.deepEqual(extractCandidates('content:["😀 tea"] p:4'), expectedCandidates('content:["😀 tea"] p:4'));
  assert.deepEqual(extractCandidates("m:[a\u2028b] p:4"), expectedCandidates("m:[a\u2028b] p:4"));
  assert.deepEqual(extractCandidates("p:[unterminated flex"), expectedCandidates("p:[unterminated flex"));

  const embeddedNul = "\0";
  const nulContent = `m:[a${embeddedNul}b] p:4`;
  assert.deepEqual(extractCandidates(nulContent), expectedCandidates(nulContent));

  const loneSurrogate = String.fromCharCode(0xd800);
  assert.throws(() => extractCandidates(`p:${loneSurrogate}`), /content must be well-formed UTF-16/);

  const depth = 256_000;
  const nested = `m:[${"[".repeat(depth)}x${"]".repeat(depth)}]`;
  assert.deepEqual(extractCandidates(nested), [nested]);

  const scanner = new Scanner();
  assert.deepEqual(scanner.updateSources([{ id: "first", content: "p:4 shared" }]), {
    added: ["p:4", "shared"],
    removed: [],
  });
  assert.deepEqual(scanner.updateSources([{ id: "second", content: "shared d:flex" }]), {
    added: ["d:flex"],
    removed: [],
  });
  assert.deepEqual(scanner.updateSources([{ id: "first", content: "m:2 shared" }]), {
    added: ["m:2"],
    removed: ["p:4"],
  });
  assert.deepEqual(scanner.getAllCandidates(), ["m:2", "shared", "d:flex"]);
  assert.deepEqual(scanner.removeSource("second"), { added: [], removed: ["d:flex"] });

  const sourceIdScanner = new Scanner();
  assert.deepEqual(sourceIdScanner.updateSources([{ id: "stable", content: "stable" }]), {
    added: ["stable"],
    removed: [],
  });
  assert.throws(
    () =>
      sourceIdScanner.updateSources([
        { id: "valid", content: "first" },
        { id: `source-${loneSurrogate}`, content: "second" },
      ]),
    /source id must be well-formed UTF-16/,
  );
  assert.throws(() => sourceIdScanner.updateSources([{ id: "stable", content: `p:${loneSurrogate}` }]), /source content must be well-formed UTF-16/);
  assert.throws(() => sourceIdScanner.removeSource(loneSurrogate), /source id must be well-formed UTF-16/);
  assert.deepEqual(sourceIdScanner.getAllCandidates(), ["stable"]);

  const nulSourceId = `nul${embeddedNul}id`;
  assert.deepEqual(sourceIdScanner.updateSources([{ id: nulSourceId, content: "with-nul-id" }]), {
    added: ["with-nul-id"],
    removed: [],
  });
  assert.deepEqual(sourceIdScanner.removeSource(nulSourceId), { added: [], removed: ["with-nul-id"] });
  assert.deepEqual(sourceIdScanner.getAllCandidates(), ["stable"]);
}

function checkRootTarball() {
  assert.equal(readFileSync(join(ADDON_ROOT, "LICENSE"), "utf8"), readFileSync(join(WORKSPACE_ROOT, "LICENSE"), "utf8"));

  const files = packageFiles(ADDON_ROOT);
  assert.equal(files.includes("index.js"), true, "addon root tarball is missing index.js");
  assert.equal(files.includes("index.d.ts"), true, "addon root tarball is missing index.d.ts");
  assert.equal(files.includes("browser.js"), true, "addon root tarball is missing browser.js");
  assertDocumentation(files, "addon root");
  assert.deepEqual(
    files.filter((path) => path.endsWith(".node")),
    [],
    "addon root tarball must not duplicate platform binaries",
  );
  assert.deepEqual(
    files.filter((path) => path.endsWith(".wasm") || path.endsWith(".wasi.cjs") || path.endsWith(".wasi-browser.js")),
    [],
    "addon root tarball must not duplicate WASI platform files",
  );
}

function checkPlatformTarball(platform) {
  const packageRoot = join(ADDON_ROOT, "npm", platform.directory);
  assert.equal(readFileSync(join(packageRoot, "LICENSE"), "utf8"), readFileSync(join(WORKSPACE_ROOT, "LICENSE"), "utf8"), `${platform.packageName} LICENSE differs from the workspace license`);

  const files = packageFiles(packageRoot);
  assertDocumentation(files, platform.packageName);

  if (platform.runtime === "wasi") {
    const packagedWasiFiles = files.filter((path) => path.endsWith(".wasm") || path.endsWith(".wasi.cjs") || path.endsWith(".wasi-browser.js") || path === "wasi-worker.mjs" || path === "wasi-worker-browser.mjs").sort();
    assert.deepEqual(packagedWasiFiles, [...platform.files].sort(), `${platform.packageName} must contain its complete WASI distribution`);
    validateReleaseArtifact(readFileSync(join(packageRoot, "teacss-addon.wasm32-wasi.wasm")), "wasm32-wasi");
    return;
  }

  assert.deepEqual(
    files.filter((path) => path.endsWith(".node")),
    [platform.binary],
    `${platform.packageName} must contain exactly ${platform.binary}`,
  );
  validateReleaseArtifact(readFileSync(join(packageRoot, platform.binary)), platform.directory);
}

function checkWasiRuntime() {
  const localWasiArtifacts = ADDON_PLATFORMS[8].files.filter((file) => existsSync(join(ADDON_ROOT, file)));
  assert.deepEqual(localWasiArtifacts, [], "WASI verification must load the staged platform package, not root-local build output");
  const wasiPlatform = ADDON_PLATFORMS[8];
  const temporaryRoot = mkdtempSync(join(tmpdir(), "teacss-addon-wasi-install-"));
  try {
    createTarball(ADDON_ROOT, temporaryRoot, "addon.tgz");
    createTarball(join(ADDON_ROOT, "npm", wasiPlatform.directory), temporaryRoot, "addon-wasi.tgz");
    writeFileSync(
      join(temporaryRoot, "package.json"),
      `${JSON.stringify(
        {
          private: true,
          dependencies: {
            "@teacss/addon": "file:./addon.tgz",
            [wasiPlatform.packageName]: "file:./addon-wasi.tgz",
          },
        },
        null,
        2,
      )}\n`,
    );
    run("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund", "--package-lock=false"], { cwd: temporaryRoot });

    const installedWasiManifest = JSON.parse(readFileSync(join(temporaryRoot, "node_modules/@teacss/addon-wasm32-wasi/package.json"), "utf8"));
    assert.equal(installedWasiManifest.cpu, undefined, "WASI fallback package must be installable on native Node hosts");

    const smoke = `
      const assert = require("node:assert/strict");
      const addon = require("@teacss/addon");
      assert.deepEqual(addon.extractCandidates("p:4 m:2@hover"), ["p:4", "m:2@hover"]);
      const scanner = new addon.Scanner();
      assert.deepEqual(scanner.updateSources([{ id: "wasi", content: "p:4 d:flex" }]), {
        added: ["p:4", "d:flex"],
        removed: [],
      });
    `;
    run(process.execPath, ["-e", smoke], {
      cwd: temporaryRoot,
      env: { ...process.env, NAPI_RS_ENFORCE_VERSION_CHECK: "1", NAPI_RS_FORCE_WASI: "error" },
    });
  } finally {
    rmSync(temporaryRoot, { force: true, recursive: true });
  }
}

function createTarball(packageRoot, destination, filename) {
  const tarball = join(destination, filename);
  run("bun", ["pm", "pack", "--filename", tarball, "--ignore-scripts", "--quiet"], {
    cwd: packageRoot,
  });
  return tarball;
}

function checkInstalledTarballs(platform) {
  const temporaryRoot = mkdtempSync(join(tmpdir(), "teacss-addon-install-"));
  try {
    createTarball(ADDON_ROOT, temporaryRoot, "addon.tgz");
    createTarball(join(ADDON_ROOT, "npm", platform.directory), temporaryRoot, "addon-platform.tgz");
    writeFileSync(
      join(temporaryRoot, "package.json"),
      `${JSON.stringify(
        {
          private: true,
          dependencies: {
            "@teacss/addon": "file:./addon.tgz",
            [platform.packageName]: "file:./addon-platform.tgz",
          },
        },
        null,
        2,
      )}\n`,
    );
    run("npm", ["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund", "--package-lock=false"], {
      cwd: temporaryRoot,
    });

    const installedManifest = JSON.parse(readFileSync(join(temporaryRoot, "node_modules/@teacss/addon/package.json"), "utf8"));
    assert.deepEqual(installedManifest.optionalDependencies, EXPECTED_OPTIONAL_DEPENDENCIES);

    const smoke = `
      const assert = require("node:assert/strict");
      const addon = require("@teacss/addon");
      assert.deepEqual(addon.extractCandidates("p:4 m:2@hover"), ["p:4", "m:2@hover"]);
    `;
    const env = { ...process.env, NAPI_RS_ENFORCE_VERSION_CHECK: "1" };
    run(process.execPath, ["-e", smoke], { cwd: temporaryRoot, env });
    run("bun", ["-e", smoke], { cwd: temporaryRoot, env });
  } finally {
    rmSync(temporaryRoot, { force: true, recursive: true });
  }
}

function main() {
  const hostPlatform = selectHostPlatform({ arch: process.arch, libc: detectHostLibc(), platform: process.platform });
  if (!hostPlatform) throw new Error(`unsupported addon package verification host: ${process.platform}-${process.arch}`);

  checkRuntime();
  checkRootTarball();
  checkPlatformTarball(hostPlatform);
  checkInstalledTarballs(hostPlatform);

  if (process.argv.includes("--all-platforms")) {
    for (const platform of ADDON_PLATFORMS) checkPlatformTarball(platform);
    checkWasiRuntime();
    console.log("✓ @teacss/addon and all nine platform tarballs are complete and publishable");
  } else {
    console.log(`✓ @teacss/addon loads through ${hostPlatform.packageName} in Node and Bun; both tarballs are complete`);
  }
}

const isDirectRun = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isDirectRun) main();
