import { describe, expect, it } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const PACKAGE_GROUPS = ["packages-engine", "packages-presets", "packages-integrations"];
const NATIVE_PLATFORM_DIRS = ["darwin-arm64", "darwin-x64", "linux-x64-gnu", "win32-x64-msvc"];
const NPM_REGISTRY = "https://registry.npmjs.org/";

function readManifest(path) {
  return { path, manifest: JSON.parse(readFileSync(path, "utf8")) };
}

function readVersionedManifests() {
  const paths = ["package.json"];

  for (const group of PACKAGE_GROUPS) {
    for (const entry of readdirSync(group, { withFileTypes: true })) {
      if (entry.isDirectory()) paths.push(join(group, entry.name, "package.json"));
    }
  }

  for (const platform of NATIVE_PLATFORM_DIRS) {
    paths.push(join("packages-engine/native/npm", platform, "package.json"));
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
      "@teacss/native-darwin-arm64@0.3.0",
      "@teacss/native-darwin-x64@0.3.0",
      "@teacss/native-linux-x64-gnu@0.3.0",
      "@teacss/native-win32-x64-msvc@0.3.0",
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

  it("keeps Cargo and the published native packages aligned", () => {
    const root = readManifest("package.json").manifest;
    const native = readManifest("packages-engine/native/package.json").manifest;
    const cargo = readFileSync("Cargo.toml", "utf8");
    const cargoVersion = cargo.match(/\[workspace\.package\][\s\S]*?\nversion = "([^"]+)"/)?.[1];

    expect(cargoVersion).toEqual(root.version);
    expect(native.version).toEqual(root.version);
    expect(native.private).toEqual(undefined);
    expect(native.publishConfig).toEqual({ access: "public" });
    expect(native.optionalDependencies).toEqual({
      "@teacss/native-darwin-arm64": "workspace:*",
      "@teacss/native-darwin-x64": "workspace:*",
      "@teacss/native-linux-x64-gnu": "workspace:*",
      "@teacss/native-win32-x64-msvc": "workspace:*",
    });
    expect(native.repository.directory).toEqual("packages-engine/native");
  });

  it("describes each supported native platform package explicitly", () => {
    const darwinArm64 = readManifest("packages-engine/native/npm/darwin-arm64/package.json").manifest;
    const darwinX64 = readManifest("packages-engine/native/npm/darwin-x64/package.json").manifest;
    const linuxX64Gnu = readManifest("packages-engine/native/npm/linux-x64-gnu/package.json").manifest;
    const win32X64Msvc = readManifest("packages-engine/native/npm/win32-x64-msvc/package.json").manifest;

    expect(darwinArm64).toEqual({
      name: "@teacss/native-darwin-arm64",
      version: "0.3.0",
      description: "Experimental native source scanning backend for TeaCSS.",
      homepage: "https://css.teasim.com",
      bugs: "https://github.com/teacss/teacss/issues",
      repository: {
        type: "git",
        url: "git+https://github.com/teacss/teacss.git",
        directory: "packages-engine/native",
      },
      license: "MIT",
      author: "Billgo <hi@billgo.me>",
      main: "teacss-native.darwin-arm64.node",
      files: ["teacss-native.darwin-arm64.node"],
      os: ["darwin"],
      cpu: ["arm64"],
      engines: { node: ">=22.12.0" },
      publishConfig: { access: "public" },
    });
    expect(darwinX64).toEqual({
      name: "@teacss/native-darwin-x64",
      version: "0.3.0",
      description: "Experimental native source scanning backend for TeaCSS.",
      homepage: "https://css.teasim.com",
      bugs: "https://github.com/teacss/teacss/issues",
      repository: {
        type: "git",
        url: "git+https://github.com/teacss/teacss.git",
        directory: "packages-engine/native",
      },
      license: "MIT",
      author: "Billgo <hi@billgo.me>",
      main: "teacss-native.darwin-x64.node",
      files: ["teacss-native.darwin-x64.node"],
      os: ["darwin"],
      cpu: ["x64"],
      engines: { node: ">=22.12.0" },
      publishConfig: { access: "public" },
    });
    expect(linuxX64Gnu).toEqual({
      name: "@teacss/native-linux-x64-gnu",
      version: "0.3.0",
      description: "Experimental native source scanning backend for TeaCSS.",
      homepage: "https://css.teasim.com",
      bugs: "https://github.com/teacss/teacss/issues",
      repository: {
        type: "git",
        url: "git+https://github.com/teacss/teacss.git",
        directory: "packages-engine/native",
      },
      license: "MIT",
      author: "Billgo <hi@billgo.me>",
      main: "teacss-native.linux-x64-gnu.node",
      files: ["teacss-native.linux-x64-gnu.node"],
      os: ["linux"],
      cpu: ["x64"],
      libc: ["glibc"],
      engines: { node: ">=22.12.0" },
      publishConfig: { access: "public" },
    });
    expect(win32X64Msvc).toEqual({
      name: "@teacss/native-win32-x64-msvc",
      version: "0.3.0",
      description: "Experimental native source scanning backend for TeaCSS.",
      homepage: "https://css.teasim.com",
      bugs: "https://github.com/teacss/teacss/issues",
      repository: {
        type: "git",
        url: "git+https://github.com/teacss/teacss.git",
        directory: "packages-engine/native",
      },
      license: "MIT",
      author: "Billgo <hi@billgo.me>",
      main: "teacss-native.win32-x64-msvc.node",
      files: ["teacss-native.win32-x64-msvc.node"],
      os: ["win32"],
      cpu: ["x64"],
      engines: { node: ">=22.12.0" },
      publishConfig: { access: "public" },
    });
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
    const root = JSON.parse(readFileSync("package.json", "utf8"));

    expect(root.workspaces).toContain("packages-engine/native/npm/*");
    expect([...nx.release.projects].sort()).toEqual(workspaceNames);
    expect([...new Set(publishable.map(({ manifest }) => manifest.publishConfig?.access))]).toEqual(["public"]);
    expect(nx.targetDefaults["nx-release-publish"].options).toEqual({
      registry: NPM_REGISTRY,
      tag: "latest",
    });
  });

  it("uses one authenticated command and keeps credentials out of the repository", () => {
    const root = JSON.parse(readFileSync("package.json", "utf8"));

    expect(root.scripts["build:native-release"]).toEqual("node scripts/build-native-release.mjs");
    expect(root.scripts.release).toEqual("node scripts/release.mjs");
    expect(readFileSync(".npmrc", "utf8")).toEqual(`registry=${NPM_REGISTRY}\n`);
  });
});
