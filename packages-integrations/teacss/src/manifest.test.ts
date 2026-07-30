import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const manifest = JSON.parse(readFileSync(join(import.meta.dir, "..", "package.json"), "utf8")) as {
  dependencies?: Record<string, string>;
  exports?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  peerDependenciesMeta?: Record<string, { optional?: boolean }>;
};

describe("teacss package dependency contract", () => {
  it("does not install opt-in integrations or the standalone CLI by default", () => {
    expect(manifest.dependencies?.["@teacss/astro"]).toEqual(undefined);
    expect(manifest.dependencies?.["@teacss/bun"]).toEqual(undefined);
    expect(manifest.dependencies?.["@teacss/cli"]).toEqual(undefined);
    expect(manifest.dependencies?.["@teacss/postcss"]).toEqual(undefined);
    expect(manifest.dependencies?.["@teacss/rsbuild"]).toEqual(undefined);
    expect(manifest.dependencies?.["@teacss/vite"]).toEqual(undefined);
  });

  it("keeps every public integration subpath backed by an optional package peer", () => {
    expect(manifest.exports?.["./astro"]).toEqual("./dist/astro.js");
    expect(manifest.exports?.["./bun"]).toEqual("./dist/bun.js");
    expect(manifest.exports?.["./postcss"]).toEqual("./dist/postcss.js");
    expect(manifest.exports?.["./rsbuild"]).toEqual("./dist/rsbuild.js");
    expect(manifest.exports?.["./vite"]).toEqual("./dist/vite.js");
    expect(manifest.peerDependencies?.["@teacss/astro"]).toEqual("workspace:*");
    expect(manifest.peerDependencies?.["@teacss/bun"]).toEqual("workspace:*");
    expect(manifest.peerDependencies?.["@teacss/postcss"]).toEqual("workspace:*");
    expect(manifest.peerDependencies?.["@teacss/rsbuild"]).toEqual("workspace:*");
    expect(manifest.peerDependencies?.["@teacss/vite"]).toEqual("workspace:*");
    expect(manifest.peerDependenciesMeta?.["@teacss/astro"]?.optional).toEqual(true);
    expect(manifest.peerDependenciesMeta?.["@teacss/bun"]?.optional).toEqual(true);
    expect(manifest.peerDependenciesMeta?.["@teacss/postcss"]?.optional).toEqual(true);
    expect(manifest.peerDependenciesMeta?.["@teacss/rsbuild"]?.optional).toEqual(true);
    expect(manifest.peerDependenciesMeta?.["@teacss/vite"]?.optional).toEqual(true);
  });

  it("leaves framework host contracts to the selected integration package", () => {
    expect(manifest.peerDependencies?.["@rsbuild/core"]).toEqual(undefined);
    expect(manifest.peerDependencies?.astro).toEqual(undefined);
    expect(manifest.peerDependencies?.postcss).toEqual(undefined);
    expect(manifest.peerDependencies?.vite).toEqual(undefined);
  });
});
