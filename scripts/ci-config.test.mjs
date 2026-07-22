import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

const RELEASE_TARGETS = ["aarch64-apple-darwin", "x86_64-apple-darwin", "x86_64-pc-windows-msvc", "x86_64-unknown-linux-gnu", "aarch64-unknown-linux-gnu", "x86_64-unknown-linux-musl", "aarch64-unknown-linux-musl", "wasm32-wasip1-threads", "x86_64-unknown-freebsd"];

describe("CI configuration", () => {
  it("uses the frozen lockfile and the shared verification gate", () => {
    const source = readFileSync(".github/workflows/ci.yml", "utf8");

    expect(source).toContain("bun install --frozen-lockfile");
    expect(source).toContain("bun run verify");
  });

  it("pins the minimum supported Node version in every CI job", () => {
    const source = readFileSync(".github/workflows/ci.yml", "utf8");

    expect(source.match(/actions\/setup-node@820762786026740c76f36085b0efc47a31fe5020/g)?.length).toEqual(3);
    expect(source.match(/node-version: 22\.12\.0/g)?.length).toEqual(3);
  });

  it("builds and loads the addon on every supported CI host", () => {
    const source = readFileSync(".github/workflows/ci.yml", "utf8");

    expect(source).toContain("\n  addon-platforms:\n");
    expect(source).toContain("name: Check addon Rust workspace");
    expect(source).toContain("name: Build and load addon package");
    expect(source).toContain("bun run build --to @teacss/core --to @teacss/addon && bun run check:addon-package");
  });

  it("builds the deployable Storybook artifact", () => {
    const source = readFileSync(".github/workflows/ci.yml", "utf8");
    const docsJobStart = source.indexOf("\n  docs:\n");
    const docsJob = source.slice(docsJobStart);

    expect(docsJobStart > -1).toEqual(true);
    expect(source).toContain("bun run docs:build");
    expect(docsJob.includes("needs: verify")).toEqual(false);
  });

  it("keeps dependency auditing in the shared verification gate", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));

    expect(manifest.scripts.verify.startsWith("bun run audit:dependencies &&")).toEqual(true);
  });

  it("limits the upstream dependency audit exception to the affected advisory", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));

    expect(manifest.scripts["audit:dependencies"]).toEqual("bun audit --ignore GHSA-3jxr-9vmj-r5cp");
    expect(manifest.overrides?.["brace-expansion"]).toEqual(undefined);
  });

  it("builds all nine addon targets with the required cross toolchains", () => {
    const source = readFileSync(".github/workflows/release.yml", "utf8");

    expect(RELEASE_TARGETS.every((target) => source.includes(target))).toEqual(true);
    expect(source.match(/build-flags: --use-napi-cross/g)?.length).toEqual(2);
    expect(source.match(/build-flags: -x/g)?.length).toEqual(2);
    expect(source).toContain("mlugg/setup-zig@d1434d08867e3ee9daa34448df10607b98908d29");
    expect(source).toContain("cargo install --locked cargo-zigbuild --version 0.23.0");
    expect(source).toContain("cross-platform-actions/action@5ea7e8e4677bd726033a10b094ba1c5762b15dee");
    expect(source).toContain("operating_system: freebsd");
    expect(source).toContain('version: "15.1"');
  });

  it("uploads the complete WASI package artifact", () => {
    const source = readFileSync(".github/workflows/release.yml", "utf8");

    expect(source).toContain("name: Upload WASI addon artifact");
    expect(source).toContain("packages-engine/addon/teacss-addon.wasm32-wasi.wasm");
    expect(source).toContain("packages-engine/addon/teacss-addon.wasi.cjs");
    expect(source).toContain("packages-engine/addon/teacss-addon.wasi-browser.js");
    expect(source).toContain("packages-engine/addon/wasi-worker.mjs");
    expect(source).toContain("packages-engine/addon/wasi-worker-browser.mjs");
    expect(source).toContain("packages-engine/addon/browser.js");
    expect(source).toContain("path: packages-engine/addon/wasi-artifacts");
    expect(source).toContain("cp packages-engine/addon/wasi-artifacts/index.js packages-engine/addon/index.js");
    expect(source).toContain("artifacts -- --from ./wasi-artifacts");
    expect(source).toContain("packages-engine/addon/index.js");
  });

  it("separates cross builds from matching-environment Node runtime gates", () => {
    const source = readFileSync(".github/workflows/release.yml", "utf8");
    const buildStart = source.indexOf("\n  addon-platforms:\n");
    const freebsdStart = source.indexOf("\n  addon-freebsd:\n");
    const buildJob = source.slice(buildStart, freebsdStart);
    const releaseStart = source.indexOf("\n  release:\n");
    const releaseJob = source.slice(releaseStart);

    expect(buildStart > -1).toEqual(true);
    expect(freebsdStart > buildStart).toEqual(true);
    expect(buildJob.includes("check:addon-package")).toEqual(false);
    expect(buildJob.includes("node -e")).toEqual(false);
    expect(source).toContain("\n  addon-native-runtime:\n");
    expect(source).toContain("\n  addon-linux-runtime:\n");
    expect(source).toContain("\n  addon-wasi-runtime:\n");
    expect(source.match(/needs: addon-platforms/g)?.length).toEqual(3);
    expect(source).toContain("runner: ubuntu-24.04-arm");
    expect(source).toContain("node:22.12.0-bookworm-slim");
    expect(source).toContain("node:22.12.0-alpine");
    expect(source).toContain("NAPI_RS_FORCE_WASI: error");
    expect(source).toContain("shell: cpa.sh {0}");
    expect(source).toContain("name: Build and load FreeBSD addon with Node");
    expect(source.includes("setup-qemu")).toEqual(false);
    expect(releaseJob).toContain("- addon-native-runtime");
    expect(releaseJob).toContain("- addon-linux-runtime");
    expect(releaseJob).toContain("- addon-wasi-runtime");
    expect(releaseJob).toContain("- addon-freebsd");
  });

  it("pins every workflow action to a full commit SHA", () => {
    const source = `${readFileSync(".github/workflows/ci.yml", "utf8")}\n${readFileSync(".github/workflows/release.yml", "utf8")}`;
    const actionRefs = [...source.matchAll(/^\s*-\s+uses:\s+([^\s#]+)/gm)].map((match) => match[1]);

    expect(actionRefs.length > 0).toEqual(true);
    expect(actionRefs.every((reference) => /@[0-9a-f]{40}$/.test(reference))).toEqual(true);
  });

  it("aggregates, verifies, and publishes every addon target", () => {
    const source = readFileSync(".github/workflows/release.yml", "utf8");
    const workspaceVerify = source.indexOf("name: Verify workspace");
    const download = source.indexOf("name: Download addon artifacts");
    const stage = source.indexOf("name: Stage addon artifacts");
    const verify = source.indexOf("name: Verify complete addon release");
    const publish = source.indexOf("name: Publish packages");

    expect(source).toContain("workflow_dispatch:");
    expect(source).toContain("dry_run:");
    expect(source).toContain("target: aarch64-apple-darwin");
    expect(source).toContain("platform: darwin-arm64");
    expect(source).toContain("target: x86_64-apple-darwin");
    expect(source).toContain("platform: darwin-x64");
    expect(source).toContain("target: x86_64-unknown-linux-gnu");
    expect(source).toContain("platform: linux-x64-gnu");
    expect(source).toContain("--target=$" + "{{ matrix.target }} $" + "{{ matrix.build-flags }}");
    expect(source).toContain("target: x86_64-pc-windows-msvc");
    expect(source).toContain("platform: win32-x64-msvc");
    expect(source).toContain("actions/upload-artifact@b7c566a772e6b6bfb58ed0dc250532a479d7789f");
    expect(source).toContain("name: addon-$" + "{{ matrix.target }}");
    expect(source).toContain("if-no-files-found: error");
    expect(source).toContain("actions/download-artifact@37930b1c2abaa49bbe596cd826c3c89aef350131");
    expect(source).toContain("pattern: addon-*");
    expect(source).toContain("path: packages-engine/addon/artifacts");
    expect(source).toContain("merge-multiple: true");
    expect(source).toContain("artifacts -- --from ./artifacts");
    expect(source).toContain("github.ref == 'refs/heads/master'");
    expect(source).toContain("NODE_AUTH_TOKEN: $" + "{{ secrets.NPM_TOKEN }}");
    expect(source).toContain("NPM_CONFIG_TOKEN: $" + "{{ secrets.NPM_TOKEN }}");
    expect(source).toContain("run: bun run verify");
    expect(source).toContain("run: bun run check:addon-release");
    expect(workspaceVerify > -1).toEqual(true);
    expect(download > workspaceVerify).toEqual(true);
    expect(download > -1).toEqual(true);
    expect(stage > download).toEqual(true);
    expect(verify > stage).toEqual(true);
    expect(publish > verify).toEqual(true);
  });
});
