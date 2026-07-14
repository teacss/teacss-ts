import { describe, expect, it } from "bun:test";
import { createBuildLevels } from "./build-plan.mjs";

const packages = new Map([
  ["@teacss/core", { name: "@teacss/core", teacssDeps: new Set() }],
  ["@teacss/runtime", { name: "@teacss/runtime", teacssDeps: new Set(["@teacss/core"]) }],
  ["@teacss/rsbuild", { name: "@teacss/rsbuild", teacssDeps: new Set(["@teacss/core", "@teacss/runtime"]) }],
  ["@teacss/vscode", { name: "@teacss/vscode", teacssDeps: new Set(["@teacss/runtime"]) }],
]);

describe("workspace build plan", () => {
  it("builds every package in dependency order when no target is provided", () => {
    expect(createBuildLevels(packages)).toEqual([["@teacss/core"], ["@teacss/runtime"], ["@teacss/rsbuild", "@teacss/vscode"]]);
  });

  it("builds a target and its dependencies without unrelated dependents", () => {
    expect(createBuildLevels(packages, ["@teacss/rsbuild"])).toEqual([["@teacss/core"], ["@teacss/runtime"], ["@teacss/rsbuild"]]);
  });

  it("rejects an unknown target", () => {
    expect(() => createBuildLevels(packages, ["@teacss/missing"])).toThrow("unknown build target: @teacss/missing");
  });

  it("rejects dependency cycles", () => {
    const cyclic = new Map([
      ["@teacss/a", { name: "@teacss/a", teacssDeps: new Set(["@teacss/b"]) }],
      ["@teacss/b", { name: "@teacss/b", teacssDeps: new Set(["@teacss/a"]) }],
    ]);

    expect(() => createBuildLevels(cyclic)).toThrow("dependency cycle among: @teacss/a, @teacss/b");
  });
});
