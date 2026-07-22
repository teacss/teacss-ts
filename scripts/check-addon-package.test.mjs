import { describe, expect, it } from "bun:test";
import { ADDON_PLATFORMS, EXPECTED_OPTIONAL_DEPENDENCIES, selectHostPlatform } from "./check-addon-package.mjs";

describe("addon package verification", () => {
  it("covers every published platform package", () => {
    expect(ADDON_PLATFORMS.map(({ directory }) => directory)).toEqual(["darwin-arm64", "darwin-x64", "freebsd-x64", "linux-arm64-gnu", "linux-arm64-musl", "linux-x64-gnu", "linux-x64-musl", "win32-x64-msvc", "wasm32-wasi"]);
    expect(EXPECTED_OPTIONAL_DEPENDENCIES).toEqual({
      "@teacss/addon-darwin-arm64": "0.3.0",
      "@teacss/addon-darwin-x64": "0.3.0",
      "@teacss/addon-freebsd-x64": "0.3.0",
      "@teacss/addon-linux-arm64-gnu": "0.3.0",
      "@teacss/addon-linux-arm64-musl": "0.3.0",
      "@teacss/addon-linux-x64-gnu": "0.3.0",
      "@teacss/addon-linux-x64-musl": "0.3.0",
      "@teacss/addon-wasm32-wasi": "0.3.0",
      "@teacss/addon-win32-x64-msvc": "0.3.0",
    });
  });

  it("describes the complete WASI distribution", () => {
    expect(ADDON_PLATFORMS[8]).toEqual({
      arch: "wasm32",
      directory: "wasm32-wasi",
      files: ["teacss-addon.wasm32-wasi.wasm", "teacss-addon.wasi.cjs", "teacss-addon.wasi-browser.js", "wasi-worker.mjs", "wasi-worker-browser.mjs"],
      packageName: "@teacss/addon-wasm32-wasi",
      runtime: "wasi",
    });
  });

  it("selects Linux packages by architecture and libc", () => {
    expect(selectHostPlatform({ arch: "x64", libc: "glibc", platform: "linux" })?.directory).toEqual("linux-x64-gnu");
    expect(selectHostPlatform({ arch: "x64", libc: "musl", platform: "linux" })?.directory).toEqual("linux-x64-musl");
    expect(selectHostPlatform({ arch: "arm64", libc: "glibc", platform: "linux" })?.directory).toEqual("linux-arm64-gnu");
    expect(selectHostPlatform({ arch: "arm64", libc: "musl", platform: "linux" })?.directory).toEqual("linux-arm64-musl");
  });
});
