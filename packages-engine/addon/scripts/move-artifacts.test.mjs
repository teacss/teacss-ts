import { afterEach, describe, expect, it } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { stageAddonArtifacts } from "./move-artifacts.mjs";

const temporaryRoots = [];

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) rmSync(root, { force: true, recursive: true });
});

function createFixture() {
  const root = mkdtempSync(join(tmpdir(), "teacss-addon-artifacts-"));
  const packageRoot = join(root, "npm", "darwin-arm64");
  temporaryRoots.push(root);
  mkdirSync(packageRoot, { recursive: true });
  writeFileSync(
    join(root, "package.json"),
    JSON.stringify({
      files: ["index.js", "index.d.ts", "README.md"],
      napi: { binaryName: "teacss-addon" },
      optionalDependencies: { "@teacss/addon-darwin-arm64": "0.3.0" },
    }),
  );
  writeFileSync(
    join(packageRoot, "package.json"),
    JSON.stringify({
      name: "@teacss/addon-darwin-arm64",
      main: "teacss-addon.darwin-arm64.node",
      files: ["teacss-addon.darwin-arm64.node"],
    }),
  );
  return { packageRoot, root };
}

describe("addon artifact staging", () => {
  it("copies a built binary into its matching platform package", async () => {
    const { packageRoot, root } = createFixture();
    writeFileSync(join(root, "teacss-addon.darwin-arm64.node"), "addon-binary");
    writeFileSync(
      join(root, "index.js"),
      `nativeBinding = requireNative()

// NAPI_RS_FORCE_WASI is a tri-state flag:
const forceWasi = process.env.NAPI_RS_FORCE_WASI === 'true'
if (!nativeBinding || forceWasi) {
  nativeBinding = require('@teacss/addon-wasm32-wasi')
  nativeBinding ||= require('./teacss-addon.wasi.cjs')
}

if (!nativeBinding) {
  throw new Error('Failed to load native binding')
}
`,
    );
    writeFileSync(join(root, "browser.js"), "legacy browser entry");
    writeFileSync(join(root, "teacss-addon.wasm32-wasi.wasm"), "legacy WASI binary");
    writeFileSync(join(root, "teacss-addon.wasi.cjs"), "legacy WASI support file");
    writeFileSync(join(root, "teacss-addon.wasi-browser.js"), "legacy WASI support file");
    writeFileSync(join(root, "wasi-worker.mjs"), "legacy WASI support file");
    writeFileSync(join(root, "wasi-worker-browser.mjs"), "legacy WASI support file");
    mkdirSync(join(root, "npm", "wasm32-wasi"));
    writeFileSync(join(root, "npm", "wasm32-wasi", "teacss-addon.wasm32-wasi.wasm"), "legacy staged WASI binary");

    const staged = await stageAddonArtifacts({ addonRoot: root });

    expect(staged).toEqual(["npm/darwin-arm64/teacss-addon.darwin-arm64.node"]);
    expect(readFileSync(join(packageRoot, "teacss-addon.darwin-arm64.node"), "utf8")).toEqual("addon-binary");
    expect(readFileSync(join(root, "index.js"), "utf8")).toEqual(`nativeBinding = requireNative()

if (!nativeBinding) {
  throw new Error('Failed to load native binding')
}
`);
    expect(existsSync(join(root, "browser.js"))).toEqual(false);
    expect(existsSync(join(root, "teacss-addon.wasm32-wasi.wasm"))).toEqual(false);
    expect(existsSync(join(root, "teacss-addon.wasi.cjs"))).toEqual(false);
    expect(existsSync(join(root, "teacss-addon.wasi-browser.js"))).toEqual(false);
    expect(existsSync(join(root, "wasi-worker.mjs"))).toEqual(false);
    expect(existsSync(join(root, "wasi-worker-browser.mjs"))).toEqual(false);
    expect(existsSync(join(root, "npm", "wasm32-wasi"))).toEqual(false);
  });

  it("stages a downloaded release artifact without relying on an existing root binary", async () => {
    const { packageRoot, root } = createFixture();
    const artifactRoot = join(root, "artifacts");
    mkdirSync(artifactRoot);
    writeFileSync(join(artifactRoot, "teacss-addon.darwin-arm64.node"), "release-binary");

    const staged = await stageAddonArtifacts({ artifactRoot, addonRoot: root });

    expect(staged).toEqual(["npm/darwin-arm64/teacss-addon.darwin-arm64.node"]);
    expect(readFileSync(join(packageRoot, "teacss-addon.darwin-arm64.node"), "utf8")).toEqual("release-binary");
  });

  it("fails when the build produced no addon artifact", async () => {
    const { root } = createFixture();

    await expect(stageAddonArtifacts({ addonRoot: root })).rejects.toThrow("no teacss-addon release artifacts found");
  });

  it("rejects an artifact without a declared platform package", async () => {
    const { root } = createFixture();
    writeFileSync(join(root, "teacss-addon.linux-s390x-gnu.node"), "unexpected");

    await expect(stageAddonArtifacts({ addonRoot: root })).rejects.toThrow('no platform package declares "teacss-addon.linux-s390x-gnu.node"');
  });

  it("copies a musl binary into its declared platform package", async () => {
    const { root } = createFixture();
    const packageRoot = join(root, "npm", "linux-x64-musl");
    mkdirSync(packageRoot, { recursive: true });
    writeFileSync(
      join(packageRoot, "package.json"),
      JSON.stringify({
        name: "@teacss/addon-linux-x64-musl",
        main: "teacss-addon.linux-x64-musl.node",
        files: ["teacss-addon.linux-x64-musl.node"],
      }),
    );
    writeFileSync(join(root, "teacss-addon.linux-x64-musl.node"), "musl-binary");

    const staged = await stageAddonArtifacts({ addonRoot: root });

    expect(staged).toEqual(["npm/linux-x64-musl/teacss-addon.linux-x64-musl.node"]);
    expect(readFileSync(join(packageRoot, "teacss-addon.linux-x64-musl.node"), "utf8")).toEqual("musl-binary");
  });

  it("stages a Windows ARM64 binary into its platform package", async () => {
    const { root } = createFixture();
    const packageRoot = join(root, "npm", "win32-arm64-msvc");
    const artifactRoot = join(root, "artifacts");
    mkdirSync(packageRoot, { recursive: true });
    mkdirSync(artifactRoot);
    writeFileSync(
      join(packageRoot, "package.json"),
      JSON.stringify({
        name: "@teacss/addon-win32-arm64-msvc",
        main: "teacss-addon.win32-arm64-msvc.node",
        files: ["teacss-addon.win32-arm64-msvc.node"],
      }),
    );
    writeFileSync(join(artifactRoot, "teacss-addon.win32-arm64-msvc.node"), "windows-arm64-binary");

    const staged = await stageAddonArtifacts({ artifactRoot, addonRoot: root });

    expect(staged).toEqual(["npm/win32-arm64-msvc/teacss-addon.win32-arm64-msvc.node"]);
    expect(readFileSync(join(packageRoot, "teacss-addon.win32-arm64-msvc.node"), "utf8")).toEqual("windows-arm64-binary");
  });
});
