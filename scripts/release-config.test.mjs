import { describe, expect, it } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { npmRegistry, releasePackages } from "./release-artifacts.mjs";

const PACKAGE_GROUPS = ["packages-engine", "packages-presets", "packages-integrations"];
const NPM_REGISTRY = "https://registry.npmjs.org/";

function readManifest(path) {
  return { path, manifest: JSON.parse(readFileSync(path, "utf8")) };
}

function listPackageManifestPaths(group) {
  return readdirSync(group, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(group, entry.name, "package.json"))
    .filter(existsSync);
}

function readVersionedManifests() {
  const paths = ["package.json"];

  for (const group of PACKAGE_GROUPS) paths.push(...listPackageManifestPaths(group));

  return paths.map(readManifest).filter(({ manifest }) => manifest.version !== undefined);
}

describe("release configuration", () => {
  it("ignores stale workspace directories without a package manifest", () => {
    const temporaryRoot = mkdtempSync(join(tmpdir(), "teacss-release-config-"));
    const packageGroup = join(temporaryRoot, "packages");
    const packageDirectory = join(packageGroup, "package");

    mkdirSync(packageDirectory, { recursive: true });
    mkdirSync(join(packageGroup, "stale", "dist"), { recursive: true });
    writeFileSync(join(packageDirectory, "package.json"), "{}");

    try {
      expect(listPackageManifestPaths(packageGroup)).toEqual([join(packageDirectory, "package.json")]);
    } finally {
      rmSync(temporaryRoot, { force: true, recursive: true });
    }
  });

  it("keeps every versioned package at 0.9.0-alpha.1", () => {
    const versions = readVersionedManifests()
      .map(({ manifest }) => `${manifest.name}@${manifest.version}`)
      .sort();

    expect(versions).toEqual([
      "@teacss/astro@0.9.0-alpha.1",
      "@teacss/autocomplete@0.9.0-alpha.1",
      "@teacss/bun@0.9.0-alpha.1",
      "@teacss/classes@0.9.0-alpha.1",
      "@teacss/cli@0.9.0-alpha.1",
      "@teacss/config@0.9.0-alpha.1",
      "@teacss/core@0.9.0-alpha.1",
      "@teacss/directives@0.9.0-alpha.1",
      "@teacss/inspector@0.9.0-alpha.1",
      "@teacss/language-server@0.9.0-alpha.1",
      "@teacss/language-service@0.9.0-alpha.1",
      "@teacss/postcss@0.9.0-alpha.1",
      "@teacss/preset-icons@0.9.0-alpha.1",
      "@teacss/preset-official@0.9.0-alpha.1",
      "@teacss/preset-standard@0.9.0-alpha.1",
      "@teacss/rsbuild@0.9.0-alpha.1",
      "@teacss/rule-helpers@0.9.0-alpha.1",
      "@teacss/runtime@0.9.0-alpha.1",
      "@teacss/storybooks@0.9.0-alpha.1",
      "@teacss/vite@0.9.0-alpha.1",
      "@teacss/vscode@0.9.0-alpha.1",
      "@teacss/workspace@0.9.0-alpha.1",
      "teacss@0.9.0-alpha.1",
    ]);
  });

  it("keeps Bun workspace metadata at the release version", () => {
    const workspaceSection = readFileSync("bun.lock", "utf8").split('\n  "patchedDependencies":')[0];
    const versions = [...workspaceSection.matchAll(/^\s+"version": "([^"]+)",$/gm)].map((match) => match[1]);

    expect(versions.length).toEqual(22);
    expect([...new Set(versions)]).toEqual(["0.9.0-alpha.1"]);
  });

  it("keeps the partial-release runbook pinned to the release version", () => {
    const { version } = JSON.parse(readFileSync("package.json", "utf8"));
    const runbook = readFileSync(join("docs", "guides", "npm-release-recovery.md"), "utf8");
    const versions = [...new Set(runbook.match(/\d+\.\d+\.\d+(?:-[0-9A-Za-z]+(?:\.\d+)*)?/g) ?? [])];

    // The runbook is run verbatim during a failed publish, so a stale version is
    // worse than no runbook: its registry inventory reports the previous release
    // as complete, and its final step tags that version.
    expect(versions).toEqual([version]);
  });

  it("includes every public workspace in artifact publishing and keeps manual Nx configuration aligned", () => {
    const versioned = readVersionedManifests();
    const rootName = versioned.find(({ path }) => path === "package.json")?.manifest.name;
    const workspaceNames = versioned
      .filter(({ manifest }) => manifest.name !== rootName)
      .map(({ manifest }) => manifest.name)
      .sort();
    const publishable = versioned.filter(({ path, manifest }) => path !== "package.json" && manifest.private !== true);
    const nx = JSON.parse(readFileSync("nx.json", "utf8"));

    const rootVersion = versioned.find(({ path }) => path === "package.json")?.manifest.version;
    expect(
      releasePackages(process.cwd(), rootVersion)
        .map(({ manifest }) => manifest.name)
        .sort(),
    ).toEqual(publishable.map(({ manifest }) => manifest.name).sort());
    expect(npmRegistry).toEqual(NPM_REGISTRY);
    expect([...nx.release.projects].sort()).toEqual(workspaceNames);
    expect([...new Set(publishable.map(({ manifest }) => manifest.publishConfig?.access))]).toEqual(["public"]);
    expect(nx.targetDefaults["nx-release-publish"].options).toEqual({
      registry: NPM_REGISTRY,
      tag: "latest",
    });
  });

  it("uses the release orchestrators and keeps credentials out of the repository", () => {
    const root = JSON.parse(readFileSync("package.json", "utf8"));

    expect(root.packageManager).toEqual("bun@1.4.3");
    expect(root.scripts["prepare:release"]).toEqual("node scripts/prepare-release.mjs");
    expect(root.scripts.release).toEqual("node scripts/release.mjs");
    expect(root.scripts["release:vscode"]).toEqual("node scripts/release-vscode.mjs");
    expect(existsSync(".npmrc")).toEqual(false);
    expect(readFileSync(".gitignore", "utf8").split("\n")).toContain(".npmrc");
  });

  it("does not publish private source or issue contact metadata", () => {
    const versioned = readVersionedManifests();
    const publishable = versioned.filter(({ path, manifest }) => path !== "package.json" && manifest.private !== true);

    expect(publishable.every(({ manifest }) => manifest.repository === undefined)).toEqual(true);
    expect(versioned.every(({ manifest }) => manifest.bugs === undefined)).toEqual(true);
  });
});
