import { describe, expect, it } from "bun:test";
import { deprecatedAliasDeclarationError, packedDependencyErrors, publicPackageDistError, recipeIdentityFailureError, runtimeGraphBudgetErrors } from "./check-packaging.mjs";

describe("packaging policy", () => {
  it("requires every public workspace package to have a built dist directory", () => {
    expect(publicPackageDistError({ name: "@teacss/example" }, false)).toEqual("@teacss/example: dist directory does not exist");
    expect(publicPackageDistError({ name: "@teacss/example" }, true)).toEqual(undefined);
    expect(publicPackageDistError({ name: "@teacss/private", private: true }, false)).toEqual(undefined);
  });

  it("requires the standard compatibility alias to stay deprecated in published types", () => {
    const manifest = { name: "@teacss/preset-standard" };
    expect(deprecatedAliasDeclarationError(manifest, "/** @deprecated Use multiplierKeywords. */\ndeclare const multiplerKeywords: readonly [];")).toEqual(undefined);
    expect(deprecatedAliasDeclarationError(manifest, "declare const multiplerKeywords: readonly [];")).toEqual("@teacss/preset-standard: dist/constants.d.ts must mark multiplerKeywords as deprecated");
    expect(deprecatedAliasDeclarationError(manifest, "")).toEqual("@teacss/preset-standard: dist/constants.d.ts must mark multiplerKeywords as deprecated");
    expect(deprecatedAliasDeclarationError(manifest, "/** @deprecatedly misspelled */\ndeclare const multiplerKeywords: readonly [];")).toEqual("@teacss/preset-standard: dist/constants.d.ts must mark multiplerKeywords as deprecated");
    expect(deprecatedAliasDeclarationError(manifest, "/** @deprecated unrelated */\ndeclare const other: 1;\ndeclare const multiplerKeywords: readonly [];")).toEqual("@teacss/preset-standard: dist/constants.d.ts must mark multiplerKeywords as deprecated");
    expect(deprecatedAliasDeclarationError({ name: "@teacss/example" }, "")).toEqual(undefined);
  });

  it("requires exact-identity failures to be contextual recipe TypeErrors", () => {
    expect(
      recipeIdentityFailureError("@teacss/classes copy", () => {
        throw new TypeError("[TeaCSS recipe] definition.extend: expected a recipe created by this definer");
      }),
    ).toEqual(undefined);
    expect(recipeIdentityFailureError("normal copy", () => {})).toEqual("normal copy: expected extension to throw a contextual [TeaCSS recipe] TypeError");
    expect(
      recipeIdentityFailureError("custom definer", () => {
        throw new Error("[TeaCSS recipe] definition.extend: expected a recipe created by this definer");
      }),
    ).toEqual('custom definer: expected extension to throw a contextual [TeaCSS recipe] TypeError, received Error: "[TeaCSS recipe] definition.extend: expected a recipe created by this definer"');
    expect(
      recipeIdentityFailureError("provider copy", () => {
        throw new TypeError("expected a recipe created by this definer");
      }),
    ).toEqual('provider copy: expected extension to throw a contextual [TeaCSS recipe] TypeError, received TypeError: "expected a recipe created by this definer"');
  });

  it("requires Bun tarballs to replace workspace and catalog protocols exactly", () => {
    const source = {
      name: "@teacss/example",
      dependencies: {
        "@teacss/core": "workspace:*",
        postcss: "catalog:",
      },
    };
    const workspaceVersions = new Map([["@teacss/core", "0.3.3"]]);
    const catalog = { postcss: "^8.5.22" };

    expect(
      packedDependencyErrors(
        source,
        {
          dependencies: {
            "@teacss/core": "workspace:*",
            postcss: "catalog:",
          },
        },
        workspaceVersions,
        catalog,
      ),
    ).toEqual(['@teacss/example: packed dependencies["@teacss/core"] must equal "0.3.3", received "workspace:*"', '@teacss/example: packed dependencies["postcss"] must equal "^8.5.22", received "catalog:"']);
    expect(
      packedDependencyErrors(
        source,
        {
          dependencies: {
            "@teacss/core": "0.3.3",
            postcss: "^8.5.22",
          },
        },
        workspaceVersions,
        catalog,
      ),
    ).toEqual([]);
  });

  it("rejects unsupported workspace and catalog range forms instead of skipping them", () => {
    const workspaceVersions = new Map([["@teacss/core", "0.3.3"]]);
    const catalog = { postcss: "^8.5.22" };
    const packed = { dependencies: { "@teacss/core": "workspace:^", postcss: "catalog:build" } };

    expect(packedDependencyErrors({ name: "@teacss/example", dependencies: { "@teacss/core": "workspace:^" } }, packed, workspaceVersions, catalog)).toEqual(['@teacss/example: source dependencies["@teacss/core"] uses unsupported range "workspace:^"; use "workspace:*" or "catalog:"']);
    expect(packedDependencyErrors({ name: "@teacss/example", dependencies: { postcss: "catalog:build" } }, packed, workspaceVersions, catalog)).toEqual(['@teacss/example: source dependencies["postcss"] uses unsupported range "catalog:build"; use "workspace:*" or "catalog:"']);
    expect(packedDependencyErrors({ name: "@teacss/example", dependencies: { postcss: "^8.5.22" } }, packed, workspaceVersions, catalog)).toEqual([]);
  });

  it("applies independent raw and gzip budgets to each configured runtime graph", () => {
    const results = [
      { label: "@teacss/classes", reachableRawBytes: 32_001, reachableGzipBytes: 10_000 },
      { label: "teacss", reachableRawBytes: 120_000, reachableGzipBytes: 37_792 },
      { label: "@teacss/unbudgeted", reachableRawBytes: 999_999, reachableGzipBytes: 999_999 },
    ];

    expect(runtimeGraphBudgetErrors(results)).toEqual(["@teacss/classes: deduplicated runtime graph is 32001 raw bytes (baseline budget: 32000)", "teacss: deduplicated runtime graph is 37792 gzip bytes (baseline budget: 37791)"]);
  });
});
