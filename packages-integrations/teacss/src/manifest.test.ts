import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const manifest = JSON.parse(readFileSync(join(import.meta.dir, "..", "package.json"), "utf8")) as {
  dependencies?: Record<string, string>;
  exports?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  peerDependenciesMeta?: Record<string, { optional?: boolean }>;
};

describe("teacss package dependency contract", () => {
  it("does not depend on build integrations or the standalone CLI", () => {
    expect(manifest.dependencies?.["@teacss/astro"]).toEqual(undefined);
    expect(manifest.dependencies?.["@teacss/bun"]).toEqual(undefined);
    expect(manifest.dependencies?.["@teacss/cli"]).toEqual(undefined);
    expect(manifest.dependencies?.["@teacss/postcss"]).toEqual(undefined);
    expect(manifest.dependencies?.["@teacss/rsbuild"]).toEqual(undefined);
    expect(manifest.dependencies?.["@teacss/vite"]).toEqual(undefined);

    expect(manifest.optionalDependencies?.["@teacss/astro"]).toEqual(undefined);
    expect(manifest.optionalDependencies?.["@teacss/bun"]).toEqual(undefined);
    expect(manifest.optionalDependencies?.["@teacss/postcss"]).toEqual(undefined);
    expect(manifest.optionalDependencies?.["@teacss/rsbuild"]).toEqual(undefined);
    expect(manifest.optionalDependencies?.["@teacss/vite"]).toEqual(undefined);

    expect(manifest.peerDependencies?.["@teacss/astro"]).toEqual(undefined);
    expect(manifest.peerDependencies?.["@teacss/bun"]).toEqual(undefined);
    expect(manifest.peerDependencies?.["@teacss/postcss"]).toEqual(undefined);
    expect(manifest.peerDependencies?.["@teacss/rsbuild"]).toEqual(undefined);
    expect(manifest.peerDependencies?.["@teacss/vite"]).toEqual(undefined);

    expect(manifest.peerDependenciesMeta?.["@teacss/astro"]).toEqual(undefined);
    expect(manifest.peerDependenciesMeta?.["@teacss/bun"]).toEqual(undefined);
    expect(manifest.peerDependenciesMeta?.["@teacss/postcss"]).toEqual(undefined);
    expect(manifest.peerDependenciesMeta?.["@teacss/rsbuild"]).toEqual(undefined);
    expect(manifest.peerDependenciesMeta?.["@teacss/vite"]).toEqual(undefined);
  });

  it("does not expose build integration facade subpaths", () => {
    expect(manifest.exports?.["./astro"]).toEqual(undefined);
    expect(manifest.exports?.["./bun"]).toEqual(undefined);
    expect(manifest.exports?.["./postcss"]).toEqual(undefined);
    expect(manifest.exports?.["./rsbuild"]).toEqual(undefined);
    expect(manifest.exports?.["./vite"]).toEqual(undefined);
  });

  it("leaves framework host contracts to the selected integration package", () => {
    expect(manifest.peerDependencies?.["@rsbuild/core"]).toEqual(undefined);
    expect(manifest.peerDependencies?.astro).toEqual(undefined);
    expect(manifest.peerDependencies?.postcss).toEqual(undefined);
    expect(manifest.peerDependencies?.vite).toEqual(undefined);
  });
});
