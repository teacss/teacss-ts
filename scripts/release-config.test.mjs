import { describe, expect, it } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const PACKAGE_GROUPS = ["packages-engine", "packages-presets", "packages-integrations"];
const STANDALONE_PACKAGE_MANIFESTS = ["crates/native-node/package.json"];
const NPM_REGISTRY = "https://registry.npmjs.org/";

function readManifest(path) {
  return { path, manifest: JSON.parse(readFileSync(path, "utf8")) };
}

function readVersionedManifests() {
  const paths = ["package.json", ...STANDALONE_PACKAGE_MANIFESTS];

  for (const group of PACKAGE_GROUPS) {
    for (const entry of readdirSync(group, { withFileTypes: true })) {
      if (entry.isDirectory()) paths.push(join(group, entry.name, "package.json"));
    }
  }

  return paths.map(readManifest).filter(({ manifest }) => manifest.version !== undefined);
}

describe("release configuration", () => {
  it("keeps every versioned package at 0.3.0", () => {
    const versions = readVersionedManifests()
      .map(({ manifest }) => `${manifest.name}@${manifest.version}`)
      .sort();

    expect(versions).toEqual([
      "@teacss/astro@0.3.0",
      "@teacss/autocomplete@0.3.0",
      "@teacss/bun@0.3.0",
      "@teacss/cli@0.3.0",
      "@teacss/config@0.3.0",
      "@teacss/core@0.3.0",
      "@teacss/directives@0.3.0",
      "@teacss/inspector@0.3.0",
      "@teacss/language-server@0.3.0",
      "@teacss/language-service@0.3.0",
      "@teacss/merge@0.3.0",
      "@teacss/native@0.3.0",
      "@teacss/postcss@0.3.0",
      "@teacss/preset-icons@0.3.0",
      "@teacss/preset-standard@0.3.0",
      "@teacss/rsbuild@0.3.0",
      "@teacss/rule-helpers@0.3.0",
      "@teacss/runtime@0.3.0",
      "@teacss/vite@0.3.0",
      "@teacss/vscode@0.3.0",
      "@teacss/workspace@0.3.0",
      "teacss@0.3.0",
    ]);
  });

  it("keeps Cargo and npm versions aligned while native is experimental", () => {
    const root = readManifest("package.json").manifest;
    const native = readManifest("crates/native-node/package.json").manifest;
    const cargo = readFileSync("Cargo.toml", "utf8");
    const cargoVersion = cargo.match(/\[workspace\.package\][\s\S]*?\nversion = "([^"]+)"/)?.[1];

    expect(cargoVersion).toEqual(root.version);
    expect(native.version).toEqual(root.version);
    expect(native.private).toEqual(true);
    expect(native.publishConfig).toEqual(undefined);
  });

  it("publishes every public workspace package through Nx", () => {
    const versioned = readVersionedManifests();
    const rootName = versioned.find(({ path }) => path === "package.json")?.manifest.name;
    const workspaceNames = versioned
      .filter(({ manifest }) => manifest.name !== rootName)
      .map(({ manifest }) => manifest.name)
      .sort();
    const publishable = versioned.filter(({ path, manifest }) => path !== "package.json" && manifest.private !== true);
    const nx = JSON.parse(readFileSync("nx.json", "utf8"));

    expect([...nx.release.projects].sort()).toEqual(workspaceNames);
    expect([...new Set(publishable.map(({ manifest }) => manifest.publishConfig?.access))]).toEqual(["public"]);
    expect(nx.targetDefaults["nx-release-publish"].options).toEqual({
      registry: NPM_REGISTRY,
      tag: "latest",
    });
  });

  it("uses one authenticated command and keeps credentials out of the repository", () => {
    const root = JSON.parse(readFileSync("package.json", "utf8"));

    expect(root.scripts.release).toEqual(`npm whoami --registry=${NPM_REGISTRY} && bun run verify && NX_DAEMON=false bunx nx release publish`);
    expect(readFileSync(".npmrc", "utf8")).toEqual(`registry=${NPM_REGISTRY}\n`);
  });
});
