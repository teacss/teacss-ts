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
      browser: "browser.js",
      files: ["index.js", "index.d.ts", "browser.js"],
      napi: { binaryName: "teacss-addon" },
      optionalDependencies: { "@teacss/addon-wasm32-wasi": "0.3.0" },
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
    writeFileSync(join(root, "teacss-addon.wasi.cjs"), "host-build support file");
    writeFileSync(join(root, "teacss-addon.wasi-browser.js"), "host-build support file");
    writeFileSync(join(root, "wasi-worker.mjs"), "host-build support file");
    writeFileSync(join(root, "wasi-worker-browser.mjs"), "host-build support file");

    const staged = await stageAddonArtifacts({ addonRoot: root });

    expect(staged).toEqual(["npm/darwin-arm64/teacss-addon.darwin-arm64.node"]);
    expect(readFileSync(join(packageRoot, "teacss-addon.darwin-arm64.node"), "utf8")).toEqual("addon-binary");
    expect(readFileSync(join(root, "browser.js"), "utf8")).toEqual('export * from "@teacss/addon-wasm32-wasi";\n');
    expect(existsSync(join(root, "teacss-addon.wasi.cjs"))).toEqual(false);
    expect(existsSync(join(root, "teacss-addon.wasi-browser.js"))).toEqual(false);
    expect(existsSync(join(root, "wasi-worker.mjs"))).toEqual(false);
    expect(existsSync(join(root, "wasi-worker-browser.mjs"))).toEqual(false);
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

  it("stages the complete WASI bundle and root browser entry", async () => {
    const { root } = createFixture();
    const packageRoot = join(root, "npm", "wasm32-wasi");
    const artifactRoot = join(root, "artifacts");
    mkdirSync(packageRoot, { recursive: true });
    mkdirSync(artifactRoot);
    writeFileSync(
      join(packageRoot, "package.json"),
      JSON.stringify({
        name: "@teacss/addon-wasm32-wasi",
        main: "teacss-addon.wasi.cjs",
        browser: "teacss-addon.wasi-browser.js",
        files: ["teacss-addon.wasm32-wasi.wasm", "teacss-addon.wasi.cjs", "teacss-addon.wasi-browser.js", "wasi-worker.mjs", "wasi-worker-browser.mjs"],
      }),
    );
    writeFileSync(join(artifactRoot, "browser.js"), "export * from '@teacss/addon-wasm32-wasi'\n");
    writeFileSync(join(artifactRoot, "teacss-addon.wasm32-wasi.debug.wasm"), "debug-only");
    writeFileSync(join(artifactRoot, "teacss-addon.wasm32-wasi.wasm"), "wasm-binary");
    writeFileSync(join(artifactRoot, "teacss-addon.wasi.cjs"), "module.exports = {}\n");
    writeFileSync(join(artifactRoot, "teacss-addon.wasi-browser.js"), "const worker = new URL('./wasi-worker-browser.mjs', import.meta.url)\n");
    writeFileSync(join(artifactRoot, "wasi-worker.mjs"), "node-worker");
    writeFileSync(join(artifactRoot, "wasi-worker-browser.mjs"), "browser-worker");

    const staged = await stageAddonArtifacts({ artifactRoot, addonRoot: root });

    expect(staged).toEqual(["browser.js", "npm/wasm32-wasi/teacss-addon.wasi-browser.js", "npm/wasm32-wasi/teacss-addon.wasi.cjs", "npm/wasm32-wasi/teacss-addon.wasm32-wasi.wasm", "npm/wasm32-wasi/wasi-worker-browser.mjs", "npm/wasm32-wasi/wasi-worker.mjs"]);
    expect(readFileSync(join(root, "browser.js"), "utf8")).toEqual('export * from "@teacss/addon-wasm32-wasi";\n');
    expect(readFileSync(join(packageRoot, "teacss-addon.wasi-browser.js"), "utf8")).toEqual("const worker = new URL('./wasi-worker-browser.mjs', import.meta.url)\n");
  });

  it("rejects a partial WASI bundle", async () => {
    const { root } = createFixture();
    const packageRoot = join(root, "npm", "wasm32-wasi");
    mkdirSync(packageRoot, { recursive: true });
    writeFileSync(
      join(packageRoot, "package.json"),
      JSON.stringify({
        name: "@teacss/addon-wasm32-wasi",
        main: "teacss-addon.wasi.cjs",
        files: ["teacss-addon.wasm32-wasi.wasm", "teacss-addon.wasi.cjs", "teacss-addon.wasi-browser.js", "wasi-worker.mjs", "wasi-worker-browser.mjs"],
      }),
    );
    writeFileSync(join(root, "teacss-addon.wasm32-wasi.wasm"), "partial");

    await expect(stageAddonArtifacts({ addonRoot: root })).rejects.toThrow("@teacss/addon-wasm32-wasi release bundle is incomplete: missing browser.js, teacss-addon.wasi-browser.js, teacss-addon.wasi.cjs, wasi-worker-browser.mjs, wasi-worker.mjs");
  });
});
