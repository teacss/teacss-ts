import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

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

  it("builds, aggregates, verifies, and publishes every addon target", () => {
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
    expect(source).toContain("build-flags: --use-napi-cross");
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
