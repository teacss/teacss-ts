import { afterEach, describe, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { stageNativeArtifacts } from "./move-artifacts.mjs";

const temporaryRoots = [];

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) rmSync(root, { force: true, recursive: true });
});

function createFixture() {
  const root = mkdtempSync(join(tmpdir(), "teacss-native-artifacts-"));
  const packageRoot = join(root, "npm", "darwin-arm64");
  temporaryRoots.push(root);
  mkdirSync(packageRoot, { recursive: true });
  writeFileSync(join(root, "package.json"), JSON.stringify({ napi: { binaryName: "teacss-native" } }));
  writeFileSync(
    join(packageRoot, "package.json"),
    JSON.stringify({
      name: "@teacss/native-darwin-arm64",
      main: "teacss-native.darwin-arm64.node",
    }),
  );
  return { packageRoot, root };
}

describe("native artifact staging", () => {
  it("copies a built binary into its matching platform package", async () => {
    const { packageRoot, root } = createFixture();
    writeFileSync(join(root, "teacss-native.darwin-arm64.node"), "native-binary");

    const staged = await stageNativeArtifacts({ nativeRoot: root });

    expect(staged).toEqual(["npm/darwin-arm64/teacss-native.darwin-arm64.node"]);
    expect(readFileSync(join(packageRoot, "teacss-native.darwin-arm64.node"), "utf8")).toEqual("native-binary");
  });

  it("stages a downloaded release artifact without relying on an existing root binary", async () => {
    const { packageRoot, root } = createFixture();
    const artifactRoot = join(root, "artifacts");
    mkdirSync(artifactRoot);
    writeFileSync(join(artifactRoot, "teacss-native.darwin-arm64.node"), "release-binary");

    const staged = await stageNativeArtifacts({ artifactRoot, nativeRoot: root });

    expect(staged).toEqual(["npm/darwin-arm64/teacss-native.darwin-arm64.node"]);
    expect(readFileSync(join(packageRoot, "teacss-native.darwin-arm64.node"), "utf8")).toEqual("release-binary");
  });

  it("fails when the build produced no native artifact", async () => {
    const { root } = createFixture();

    await expect(stageNativeArtifacts({ nativeRoot: root })).rejects.toThrow("no teacss-native.*.node artifacts found");
  });

  it("rejects an artifact without a declared platform package", async () => {
    const { root } = createFixture();
    writeFileSync(join(root, "teacss-native.linux-x64-musl.node"), "unexpected");

    await expect(stageNativeArtifacts({ nativeRoot: root })).rejects.toThrow('no platform package declares "teacss-native.linux-x64-musl.node"');
  });
});
