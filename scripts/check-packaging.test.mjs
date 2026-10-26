import { describe, expect, it } from "bun:test";
import { cliToolBoundaryErrors, packedDependencyErrors, publicPackageDistError } from "./check-packaging.mjs";

describe("packaging policy", () => {
  it("requires every public workspace package to have a built dist directory", () => {
    expect(publicPackageDistError({ name: "@teacss/example" }, false)).toEqual("@teacss/example: dist directory does not exist");
    expect(publicPackageDistError({ name: "@teacss/example" }, true)).toEqual(undefined);
    expect(publicPackageDistError({ name: "@teacss/private", private: true }, false)).toEqual(undefined);
  });

  it("keeps the teacss-cli command on @teacss/cli", () => {
    expect(cliToolBoundaryErrors({ name: "@teacss/core" })).toEqual([]);
    expect(cliToolBoundaryErrors({ name: "@teacss/cli", bin: { "teacss-cli": "./bin/teacss-cli.mjs" } })).toEqual([]);
    expect(cliToolBoundaryErrors({ name: "@teacss/cli" })).toEqual(["@teacss/cli: bin.teacss-cli must point to ./bin/teacss-cli.mjs"]);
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
});
