import { afterEach, describe, expect, it } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cleanAddonReleaseOutputs, createAddonReleasePlan, createReleaseBuildEnvironment, validateReleaseArtifact } from "./build-addon-release.mjs";

const temporaryRoots = [];

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) {
    rmSync(root, { force: true, recursive: true });
  }
});

describe("local addon release build", () => {
  it("creates all nine release packages on Apple Silicon", () => {
    const plan = createAddonReleasePlan({ arch: "arm64", cargoTargetDirectory: "/controlled/addon-release", platform: "darwin" });

    expect(plan.map(({ target }) => target)).toEqual(["aarch64-apple-darwin", "x86_64-apple-darwin", "x86_64-unknown-freebsd", "aarch64-unknown-linux-gnu", "aarch64-unknown-linux-musl", "x86_64-unknown-linux-gnu", "x86_64-unknown-linux-musl", "x86_64-pc-windows-msvc", "wasm32-wasip1-threads"]);
    expect(plan.flatMap(({ outputs }) => outputs.map(({ artifact }) => artifact))).toEqual([
      "teacss-addon.darwin-arm64.node",
      "teacss-addon.darwin-x64.node",
      "teacss-addon.freebsd-x64.node",
      "teacss-addon.linux-arm64-gnu.node",
      "teacss-addon.linux-arm64-musl.node",
      "teacss-addon.linux-x64-gnu.node",
      "teacss-addon.linux-x64-musl.node",
      "teacss-addon.win32-x64-msvc.node",
      "teacss-addon.wasm32-wasi.wasm",
      "teacss-addon.wasi.cjs",
      "teacss-addon.wasi-browser.js",
      "wasi-worker.mjs",
      "wasi-worker-browser.mjs",
      "browser.js",
    ]);
    expect(plan[2]).toEqual({
      args: ["zigbuild", "--release", "--package", "teacss-addon-node", "--target", "x86_64-unknown-freebsd"],
      command: "cargo",
      outputs: [
        {
          artifact: "teacss-addon.freebsd-x64.node",
          source: "/controlled/addon-release/x86_64-unknown-freebsd/release/libteacss_addon_node.so",
        },
      ],
      target: "x86_64-unknown-freebsd",
    });
    expect(plan[3]).toEqual({
      args: ["zigbuild", "--release", "--package", "teacss-addon-node", "--target", "aarch64-unknown-linux-gnu.2.17"],
      command: "cargo",
      outputs: [
        {
          artifact: "teacss-addon.linux-arm64-gnu.node",
          source: "/controlled/addon-release/aarch64-unknown-linux-gnu/release/libteacss_addon_node.so",
        },
      ],
      target: "aarch64-unknown-linux-gnu",
    });
    expect(plan[4]).toEqual({
      args: ["zigbuild", "--release", "--package", "teacss-addon-node", "--target", "aarch64-unknown-linux-musl"],
      command: "cargo",
      outputs: [
        {
          artifact: "teacss-addon.linux-arm64-musl.node",
          source: "/controlled/addon-release/aarch64-unknown-linux-musl/release/libteacss_addon_node.so",
        },
      ],
      rustflags: "-C target-feature=-crt-static",
      target: "aarch64-unknown-linux-musl",
    });
    expect(plan[6]).toEqual({
      args: ["zigbuild", "--release", "--package", "teacss-addon-node", "--target", "x86_64-unknown-linux-musl"],
      command: "cargo",
      outputs: [
        {
          artifact: "teacss-addon.linux-x64-musl.node",
          source: "/controlled/addon-release/x86_64-unknown-linux-musl/release/libteacss_addon_node.so",
        },
      ],
      rustflags: "-C target-feature=-crt-static",
      target: "x86_64-unknown-linux-musl",
    });
    expect(plan[8]).toEqual({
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
    });
  });

  it("rejects hosts that cannot build both macOS artifacts", () => {
    expect(() => createAddonReleasePlan({ arch: "x64", platform: "linux" })).toThrow("local addon release builds require Apple Silicon macOS");
  });

  it("controls Cargo output and ignores external N-API binding overrides", () => {
    const environment = {
      CARGO_TARGET_DIR: "/external/target",
      NAPI_RS_NATIVE_LIBRARY_PATH: "/external/addon.node",
      PATH: "/usr/bin",
    };

    expect(createReleaseBuildEnvironment(environment, "/controlled/addon-release")).toEqual({
      CARGO_TARGET_DIR: "/controlled/addon-release",
      PATH: "/usr/bin",
    });
    expect(environment).toEqual({
      CARGO_TARGET_DIR: "/external/target",
      NAPI_RS_NATIVE_LIBRARY_PATH: "/external/addon.node",
      PATH: "/usr/bin",
    });
  });

  it("removes stale generated outputs without touching source files", async () => {
    const root = mkdtempSync(join(tmpdir(), "teacss-addon-release-"));
    temporaryRoots.push(root);
    mkdirSync(join(root, "artifacts"));
    mkdirSync(join(root, "npm", "darwin-arm64"), { recursive: true });
    mkdirSync(join(root, "src"));
    writeFileSync(join(root, "package.json"), "{}");
    writeFileSync(join(root, "src", "lib.rs"), "pub fn preserved() {}");
    writeFileSync(join(root, "index.js"), "stale");
    writeFileSync(join(root, "index.d.ts"), "stale");
    writeFileSync(join(root, "browser.js"), "preserved browser entry");
    writeFileSync(join(root, "teacss-addon.wasm32-wasi.wasm"), "stale");
    writeFileSync(join(root, "teacss-addon.wasi.cjs"), "stale");
    writeFileSync(join(root, "wasi-worker.mjs"), "stale");
    writeFileSync(join(root, "teacss-addon.darwin-arm64.node"), "stale");
    writeFileSync(join(root, "teacss-addon.obsolete.node"), "stale");
    writeFileSync(join(root, "artifacts", "teacss-addon.linux-x64-gnu.node"), "stale");
    writeFileSync(join(root, "npm", "darwin-arm64", "teacss-addon.darwin-arm64.node"), "stale");
    writeFileSync(join(root, "npm", "darwin-arm64", "teacss-addon.obsolete.node"), "stale");

    await cleanAddonReleaseOutputs(root);

    expect(existsSync(join(root, "package.json"))).toEqual(true);
    expect(existsSync(join(root, "src", "lib.rs"))).toEqual(true);
    expect(existsSync(join(root, "index.js"))).toEqual(false);
    expect(existsSync(join(root, "index.d.ts"))).toEqual(false);
    expect(existsSync(join(root, "browser.js"))).toEqual(false);
    expect(existsSync(join(root, "teacss-addon.wasm32-wasi.wasm"))).toEqual(false);
    expect(existsSync(join(root, "teacss-addon.wasi.cjs"))).toEqual(false);
    expect(existsSync(join(root, "wasi-worker.mjs"))).toEqual(false);
    expect(existsSync(join(root, "teacss-addon.darwin-arm64.node"))).toEqual(false);
    expect(existsSync(join(root, "teacss-addon.obsolete.node"))).toEqual(false);
    expect(existsSync(join(root, "artifacts"))).toEqual(false);
    expect(existsSync(join(root, "npm", "darwin-arm64", "teacss-addon.darwin-arm64.node"))).toEqual(false);
    expect(existsSync(join(root, "npm", "darwin-arm64", "teacss-addon.obsolete.node"))).toEqual(false);
  });

  it("rejects a Linux artifact above the glibc 2.17 floor", () => {
    const binary = Buffer.alloc(96);
    binary.set([0x7f, 0x45, 0x4c, 0x46, 0x02, 0x01]);
    binary.writeUInt16LE(3, 16);
    binary.writeUInt16LE(62, 18);
    binary.write("napi_register_module_v1", 32, "ascii");
    binary.write("GLIBC_2.18", 64, "ascii");

    expect(() => validateReleaseArtifact(binary, "linux-x64-gnu")).toThrow("requires GLIBC_2.18; expected at most GLIBC_2.17");
  });

  it("rejects an ELF shared object without a glibc requirement", () => {
    const binary = Buffer.alloc(96);
    binary.set([0x7f, 0x45, 0x4c, 0x46, 0x02, 0x01]);
    binary.writeUInt16LE(3, 16);
    binary.writeUInt16LE(62, 18);
    binary.write("napi_register_module_v1", 32, "ascii");

    expect(() => validateReleaseArtifact(binary, "linux-x64-gnu")).toThrow("does not declare a glibc version requirement");
  });

  it("accepts an arm64 GNU artifact at the glibc 2.17 floor", () => {
    const binary = Buffer.alloc(96);
    binary.set([0x7f, 0x45, 0x4c, 0x46, 0x02, 0x01]);
    binary.writeUInt16LE(3, 16);
    binary.writeUInt16LE(183, 18);
    binary.write("napi_register_module_v1", 32, "ascii");
    binary.write("GLIBC_2.17", 64, "ascii");

    expect(validateReleaseArtifact(binary, "linux-arm64-gnu")).toEqual(undefined);
  });

  it("rejects a musl artifact that links glibc", () => {
    const binary = Buffer.alloc(96);
    binary.set([0x7f, 0x45, 0x4c, 0x46, 0x02, 0x01]);
    binary.writeUInt16LE(3, 16);
    binary.writeUInt16LE(62, 18);
    binary.write("napi_register_module_v1", 32, "ascii");
    binary.write("GLIBC_2.17", 64, "ascii");

    expect(() => validateReleaseArtifact(binary, "linux-x64-musl")).toThrow("must not declare a glibc requirement");
  });

  it("rejects a FreeBSD artifact without the FreeBSD ELF ABI", () => {
    const binary = Buffer.alloc(96);
    binary.set([0x7f, 0x45, 0x4c, 0x46, 0x02, 0x01, 0x01, 0x00]);
    binary.writeUInt16LE(3, 16);
    binary.writeUInt16LE(62, 18);
    binary.write("napi_register_module_v1", 32, "ascii");

    expect(() => validateReleaseArtifact(binary, "freebsd-x64")).toThrow("is not a matching FreeBSD ELF shared object");
  });

  it("accepts a System V ELF linked to the FreeBSD runtime", () => {
    const binary = Buffer.alloc(128);
    binary.set([0x7f, 0x45, 0x4c, 0x46, 0x02, 0x01, 0x01, 0x00]);
    binary.writeUInt16LE(3, 16);
    binary.writeUInt16LE(62, 18);
    binary.write("napi_register_module_v1", 32, "ascii");
    binary.write("libthr.so.3", 64, "ascii");
    binary.write("libc.so.7", 80, "ascii");

    expect(validateReleaseArtifact(binary, "freebsd-x64")).toEqual(undefined);
  });

  it("accepts a WebAssembly release artifact", () => {
    const binary = Buffer.from([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]);

    expect(validateReleaseArtifact(binary, "wasm32-wasi")).toEqual(undefined);
  });
});
