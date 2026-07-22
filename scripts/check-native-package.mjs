#!/usr/bin/env node
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { extractorSplit } from "../packages-engine/core/dist/index.js";

// The generated napi-rs loader supports this development escape hatch, but a
// release check must exercise the binding packed by this workspace.
Reflect.deleteProperty(process.env, "NAPI_RS_NATIVE_LIBRARY_PATH");

const ROOT = dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = join(ROOT, "..");
const NATIVE_ROOT = join(WORKSPACE_ROOT, "packages-engine/native");
const EXPECTED_OPTIONAL_DEPENDENCIES = {
  "@teacss/native-darwin-arm64": "0.3.0",
  "@teacss/native-darwin-x64": "0.3.0",
  "@teacss/native-linux-x64-gnu": "0.3.0",
  "@teacss/native-win32-x64-msvc": "0.3.0",
};
const PLATFORMS = [
  {
    directory: "darwin-arm64",
    packageName: "@teacss/native-darwin-arm64",
    os: "darwin",
    arch: "arm64",
    binary: "teacss-native.darwin-arm64.node",
  },
  {
    directory: "darwin-x64",
    packageName: "@teacss/native-darwin-x64",
    os: "darwin",
    arch: "x64",
    binary: "teacss-native.darwin-x64.node",
  },
  {
    directory: "linux-x64-gnu",
    packageName: "@teacss/native-linux-x64-gnu",
    os: "linux",
    arch: "x64",
    binary: "teacss-native.linux-x64-gnu.node",
  },
  {
    directory: "win32-x64-msvc",
    packageName: "@teacss/native-win32-x64-msvc",
    os: "win32",
    arch: "x64",
    binary: "teacss-native.win32-x64-msvc.node",
  },
];
const require = createRequire(import.meta.url);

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
  const { Scanner, extractCandidates } = require(NATIVE_ROOT);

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
  assert.equal(readFileSync(join(NATIVE_ROOT, "LICENSE"), "utf8"), readFileSync(join(WORKSPACE_ROOT, "LICENSE"), "utf8"));

  const files = packageFiles(NATIVE_ROOT);
  assert.equal(files.includes("index.js"), true, "native root tarball is missing index.js");
  assert.equal(files.includes("index.d.ts"), true, "native root tarball is missing index.d.ts");
  assertDocumentation(files, "native root");
  assert.deepEqual(
    files.filter((path) => path.endsWith(".node")),
    [],
    "native root tarball must not duplicate platform binaries",
  );
}

function checkPlatformTarball(platform) {
  const packageRoot = join(NATIVE_ROOT, "npm", platform.directory);
  assert.equal(readFileSync(join(packageRoot, "LICENSE"), "utf8"), readFileSync(join(WORKSPACE_ROOT, "LICENSE"), "utf8"), `${platform.packageName} LICENSE differs from the workspace license`);

  const files = packageFiles(packageRoot);
  assertDocumentation(files, platform.packageName);
  assert.deepEqual(
    files.filter((path) => path.endsWith(".node")),
    [platform.binary],
    `${platform.packageName} must contain exactly ${platform.binary}`,
  );
}

function createTarball(packageRoot, destination, filename) {
  const tarball = join(destination, filename);
  run("bun", ["pm", "pack", "--filename", tarball, "--ignore-scripts", "--quiet"], {
    cwd: packageRoot,
  });
  return tarball;
}

function checkInstalledTarballs(platform) {
  const temporaryRoot = mkdtempSync(join(tmpdir(), "teacss-native-install-"));
  try {
    createTarball(NATIVE_ROOT, temporaryRoot, "native.tgz");
    createTarball(join(NATIVE_ROOT, "npm", platform.directory), temporaryRoot, "native-platform.tgz");
    writeFileSync(
      join(temporaryRoot, "package.json"),
      `${JSON.stringify(
        {
          private: true,
          dependencies: {
            "@teacss/native": "file:./native.tgz",
            [platform.packageName]: "file:./native-platform.tgz",
          },
        },
        null,
        2,
      )}\n`,
    );
    run("npm", ["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund", "--package-lock=false"], {
      cwd: temporaryRoot,
    });

    const installedManifest = JSON.parse(readFileSync(join(temporaryRoot, "node_modules/@teacss/native/package.json"), "utf8"));
    assert.deepEqual(installedManifest.optionalDependencies, EXPECTED_OPTIONAL_DEPENDENCIES);

    const smoke = `
      const assert = require("node:assert/strict");
      const native = require("@teacss/native");
      assert.deepEqual(native.extractCandidates("p:4 m:2@hover"), ["p:4", "m:2@hover"]);
    `;
    const env = { ...process.env, NAPI_RS_ENFORCE_VERSION_CHECK: "1" };
    run(process.execPath, ["-e", smoke], { cwd: temporaryRoot, env });
    run("bun", ["-e", smoke], { cwd: temporaryRoot, env });
  } finally {
    rmSync(temporaryRoot, { force: true, recursive: true });
  }
}

const hostPlatform = PLATFORMS.find(({ os, arch }) => os === process.platform && arch === process.arch);
if (!hostPlatform) throw new Error(`unsupported native package verification host: ${process.platform}-${process.arch}`);

checkRuntime();
checkRootTarball();
checkPlatformTarball(hostPlatform);
checkInstalledTarballs(hostPlatform);

if (process.argv.includes("--all-platforms")) {
  for (const platform of PLATFORMS) checkPlatformTarball(platform);
  console.log("✓ @teacss/native and all four platform tarballs are complete and publishable");
} else {
  console.log(`✓ @teacss/native loads through ${hostPlatform.packageName} in Node and Bun; both tarballs are complete`);
}
