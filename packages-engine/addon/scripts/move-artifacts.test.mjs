import { afterEach, describe, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
  writeFileSync(join(root, "package.json"), JSON.stringify({ napi: { binaryName: "teacss-addon" } }));
  writeFileSync(
    join(packageRoot, "package.json"),
    JSON.stringify({
      name: "@teacss/addon-darwin-arm64",
      main: "teacss-addon.darwin-arm64.node",
    }),
  );
  return { packageRoot, root };
}

describe("addon artifact staging", () => {
  it("copies a built binary into its matching platform package", async () => {
    const { packageRoot, root } = createFixture();
    writeFileSync(join(root, "teacss-addon.darwin-arm64.node"), "addon-binary");

    const staged = await stageAddonArtifacts({ addonRoot: root });

    expect(staged).toEqual(["npm/darwin-arm64/teacss-addon.darwin-arm64.node"]);
    expect(readFileSync(join(packageRoot, "teacss-addon.darwin-arm64.node"), "utf8")).toEqual("addon-binary");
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

    await expect(stageAddonArtifacts({ addonRoot: root })).rejects.toThrow("no teacss-addon.*.node artifacts found");
  });

  it("rejects an artifact without a declared platform package", async () => {
    const { root } = createFixture();
    writeFileSync(join(root, "teacss-addon.linux-x64-musl.node"), "unexpected");

    await expect(stageAddonArtifacts({ addonRoot: root })).rejects.toThrow('no platform package declares "teacss-addon.linux-x64-musl.node"');
  });
});
