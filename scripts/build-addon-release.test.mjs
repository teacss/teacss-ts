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
  it("creates all four release artifacts on Apple Silicon", () => {
    expect(createAddonReleasePlan({ arch: "arm64", cargoTargetDirectory: "/controlled/addon-release", platform: "darwin" })).toEqual([
      {
        artifact: "teacss-addon.darwin-arm64.node",
        args: ["run", "--cwd", "packages-engine/addon", "build:platform", "--", "--target=aarch64-apple-darwin"],
        command: "bun",
        source: "packages-engine/addon/teacss-addon.darwin-arm64.node",
        target: "aarch64-apple-darwin",
      },
      {
        artifact: "teacss-addon.darwin-x64.node",
        args: ["build", "--release", "--package", "teacss-addon-node", "--target", "x86_64-apple-darwin"],
        command: "cargo",
        source: "/controlled/addon-release/x86_64-apple-darwin/release/libteacss_addon_node.dylib",
        target: "x86_64-apple-darwin",
      },
      {
        artifact: "teacss-addon.linux-x64-gnu.node",
        args: ["zigbuild", "--release", "--package", "teacss-addon-node", "--target", "x86_64-unknown-linux-gnu.2.17"],
        command: "cargo",
        source: "/controlled/addon-release/x86_64-unknown-linux-gnu/release/libteacss_addon_node.so",
        target: "x86_64-unknown-linux-gnu",
      },
      {
        artifact: "teacss-addon.win32-x64-msvc.node",
        args: ["xwin", "build", "--release", "--package", "teacss-addon-node", "--target", "x86_64-pc-windows-msvc"],
        command: "cargo",
        source: "/controlled/addon-release/x86_64-pc-windows-msvc/release/teacss_addon_node.dll",
        target: "x86_64-pc-windows-msvc",
      },
    ]);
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
});
