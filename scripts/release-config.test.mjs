import { describe, expect, it } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const PACKAGE_GROUPS = ["packages-engine", "packages-presets", "packages-integrations"];
const ADDON_PLATFORM_DIRS = ["darwin-arm64", "darwin-x64", "freebsd-x64", "linux-arm64-gnu", "linux-arm64-musl", "linux-x64-gnu", "linux-x64-musl", "win32-arm64-msvc", "win32-x64-msvc"];
const ADDON_TARGETS = ["aarch64-apple-darwin", "x86_64-apple-darwin", "x86_64-unknown-freebsd", "aarch64-unknown-linux-gnu", "aarch64-unknown-linux-musl", "x86_64-unknown-linux-gnu", "x86_64-unknown-linux-musl", "aarch64-pc-windows-msvc", "x86_64-pc-windows-msvc"];
const ADDON_OPTIONAL_DEPENDENCIES = {
  "@teacss/addon-darwin-arm64": "workspace:*",
  "@teacss/addon-darwin-x64": "workspace:*",
  "@teacss/addon-freebsd-x64": "workspace:*",
  "@teacss/addon-linux-arm64-gnu": "workspace:*",
  "@teacss/addon-linux-arm64-musl": "workspace:*",
  "@teacss/addon-linux-x64-gnu": "workspace:*",
  "@teacss/addon-linux-x64-musl": "workspace:*",
  "@teacss/addon-win32-arm64-msvc": "workspace:*",
  "@teacss/addon-win32-x64-msvc": "workspace:*",
};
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

  for (const platform of ADDON_PLATFORM_DIRS) {
    paths.push(join("packages-engine/addon/npm", platform, "package.json"));
  }

  return paths.map(readManifest).filter(({ manifest }) => manifest.version !== undefined);
}

describe("release configuration", () => {
  it("uses addon as the only published Rust package name", () => {
    expect(existsSync("packages-engine/addon/package.json")).toEqual(true);
    expect(existsSync("packages-engine/addon/npm/win32-arm64-msvc/package.json")).toEqual(true);
    expect(existsSync("packages-engine/addon/npm/wasm32-wasi")).toEqual(false);
    expect(existsSync("packages-engine/native")).toEqual(false);

    const root = readManifest("package.json").manifest;
    const addon = readManifest("packages-engine/addon/package.json").manifest;
    const cargo = readFileSync("Cargo.toml", "utf8");
    const nx = JSON.parse(readFileSync("nx.json", "utf8"));

    expect(addon.name).toEqual("@teacss/addon");
    expect(addon.napi.binaryName).toEqual("teacss-addon");
    expect(addon.napi.packageName).toEqual("@teacss/addon");
    expect(Object.keys(addon.napi).sort()).toEqual(["binaryName", "packageName", "targets"]);
    expect([...addon.napi.targets].sort()).toEqual([...ADDON_TARGETS].sort());
    expect(addon.optionalDependencies).toEqual(ADDON_OPTIONAL_DEPENDENCIES);
    expect(addon.devDependencies["@emnapi/core"]).toEqual(undefined);
    expect(addon.devDependencies["@emnapi/runtime"]).toEqual(undefined);
    expect(addon.browser).toEqual(undefined);
    expect(addon.files).toEqual(["index.js", "index.d.ts", "README.md"]);
    expect(root.workspaces).toContain("packages-engine/addon/npm/*");
    expect(root.scripts["build:addon-release"]).toEqual("node scripts/build-addon-release.mjs");
    expect(root.scripts["build:native-release"]).toEqual(undefined);
    expect(cargo).toContain('members = ["packages-engine/addon"]');
    expect(cargo).not.toContain("packages-engine/native");
    expect(nx.release.projects).toContain("@teacss/addon");
    expect(nx.release.projects).toContain("@teacss/addon-win32-arm64-msvc");
    expect(nx.release.projects).not.toContain("@teacss/addon-wasm32-wasi");
    expect(nx.release.projects).not.toContain("@teacss/native");
  });

  it("keeps every versioned package at 0.3.0", () => {
    const versions = readVersionedManifests()
      .map(({ manifest }) => `${manifest.name}@${manifest.version}`)
      .sort();

    expect(versions).toEqual([
      "@teacss/addon-darwin-arm64@0.3.0",
      "@teacss/addon-darwin-x64@0.3.0",
      "@teacss/addon-freebsd-x64@0.3.0",
      "@teacss/addon-linux-arm64-gnu@0.3.0",
      "@teacss/addon-linux-arm64-musl@0.3.0",
      "@teacss/addon-linux-x64-gnu@0.3.0",
      "@teacss/addon-linux-x64-musl@0.3.0",
      "@teacss/addon-win32-arm64-msvc@0.3.0",
      "@teacss/addon-win32-x64-msvc@0.3.0",
      "@teacss/addon@0.3.0",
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

  it("keeps Cargo and the published addon packages aligned", () => {
    const root = readManifest("package.json").manifest;
    const addon = readManifest("packages-engine/addon/package.json").manifest;
    const cargo = readFileSync("Cargo.toml", "utf8");
    const cargoVersion = cargo.match(/\[workspace\.package\][\s\S]*?\nversion = "([^"]+)"/)?.[1];

    expect(cargoVersion).toEqual(root.version);
    expect(addon.version).toEqual(root.version);
    expect(addon.private).toEqual(undefined);
    expect(addon.publishConfig).toEqual({ access: "public" });
    expect(addon.optionalDependencies).toEqual(ADDON_OPTIONAL_DEPENDENCIES);
    expect(addon.repository.directory).toEqual("packages-engine/addon");
  });

  it("describes each supported addon platform package explicitly", () => {
    const darwinArm64 = readManifest("packages-engine/addon/npm/darwin-arm64/package.json").manifest;
    const darwinX64 = readManifest("packages-engine/addon/npm/darwin-x64/package.json").manifest;
    const freebsdX64 = readManifest("packages-engine/addon/npm/freebsd-x64/package.json").manifest;
    const linuxArm64Gnu = readManifest("packages-engine/addon/npm/linux-arm64-gnu/package.json").manifest;
    const linuxArm64Musl = readManifest("packages-engine/addon/npm/linux-arm64-musl/package.json").manifest;
    const linuxX64Gnu = readManifest("packages-engine/addon/npm/linux-x64-gnu/package.json").manifest;
    const linuxX64Musl = readManifest("packages-engine/addon/npm/linux-x64-musl/package.json").manifest;
    const win32Arm64Msvc = readManifest("packages-engine/addon/npm/win32-arm64-msvc/package.json").manifest;
    const win32X64Msvc = readManifest("packages-engine/addon/npm/win32-x64-msvc/package.json").manifest;

    expect(darwinArm64).toEqual({
      name: "@teacss/addon-darwin-arm64",
      version: "0.3.0",
      description: "Experimental native source scanning addon for TeaCSS.",
      homepage: "https://css.teasim.com",
      bugs: "https://github.com/teacss/teacss/issues",
      repository: {
        type: "git",
        url: "git+https://github.com/teacss/teacss.git",
        directory: "packages-engine/addon",
      },
      license: "MIT",
      author: "Billgo <hi@billgo.me>",
      main: "teacss-addon.darwin-arm64.node",
      files: ["teacss-addon.darwin-arm64.node"],
      os: ["darwin"],
      cpu: ["arm64"],
      engines: { node: ">=22.12.0" },
      publishConfig: { access: "public" },
    });
    expect(darwinX64).toEqual({
      name: "@teacss/addon-darwin-x64",
      version: "0.3.0",
      description: "Experimental native source scanning addon for TeaCSS.",
      homepage: "https://css.teasim.com",
      bugs: "https://github.com/teacss/teacss/issues",
      repository: {
        type: "git",
        url: "git+https://github.com/teacss/teacss.git",
        directory: "packages-engine/addon",
      },
      license: "MIT",
      author: "Billgo <hi@billgo.me>",
      main: "teacss-addon.darwin-x64.node",
      files: ["teacss-addon.darwin-x64.node"],
      os: ["darwin"],
      cpu: ["x64"],
      engines: { node: ">=22.12.0" },
      publishConfig: { access: "public" },
    });
    expect(freebsdX64).toEqual({
      name: "@teacss/addon-freebsd-x64",
      version: "0.3.0",
      description: "Experimental native source scanning addon for TeaCSS.",
      homepage: "https://css.teasim.com",
      bugs: "https://github.com/teacss/teacss/issues",
      repository: {
        type: "git",
        url: "git+https://github.com/teacss/teacss.git",
        directory: "packages-engine/addon",
      },
      license: "MIT",
      author: "Billgo <hi@billgo.me>",
      main: "teacss-addon.freebsd-x64.node",
      files: ["teacss-addon.freebsd-x64.node"],
      os: ["freebsd"],
      cpu: ["x64"],
      engines: { node: ">=22.12.0" },
      publishConfig: { access: "public" },
    });
    expect(linuxArm64Gnu).toEqual({
      name: "@teacss/addon-linux-arm64-gnu",
      version: "0.3.0",
      description: "Experimental native source scanning addon for TeaCSS.",
      homepage: "https://css.teasim.com",
      bugs: "https://github.com/teacss/teacss/issues",
      repository: {
        type: "git",
        url: "git+https://github.com/teacss/teacss.git",
        directory: "packages-engine/addon",
      },
      license: "MIT",
      author: "Billgo <hi@billgo.me>",
      main: "teacss-addon.linux-arm64-gnu.node",
      files: ["teacss-addon.linux-arm64-gnu.node"],
      os: ["linux"],
      cpu: ["arm64"],
      libc: ["glibc"],
      engines: { node: ">=22.12.0" },
      publishConfig: { access: "public" },
    });
    expect(linuxArm64Musl).toEqual({
      name: "@teacss/addon-linux-arm64-musl",
      version: "0.3.0",
      description: "Experimental native source scanning addon for TeaCSS.",
      homepage: "https://css.teasim.com",
      bugs: "https://github.com/teacss/teacss/issues",
      repository: {
        type: "git",
        url: "git+https://github.com/teacss/teacss.git",
        directory: "packages-engine/addon",
      },
      license: "MIT",
      author: "Billgo <hi@billgo.me>",
      main: "teacss-addon.linux-arm64-musl.node",
      files: ["teacss-addon.linux-arm64-musl.node"],
      os: ["linux"],
      cpu: ["arm64"],
      libc: ["musl"],
      engines: { node: ">=22.12.0" },
      publishConfig: { access: "public" },
    });
    expect(linuxX64Gnu).toEqual({
      name: "@teacss/addon-linux-x64-gnu",
      version: "0.3.0",
      description: "Experimental native source scanning addon for TeaCSS.",
      homepage: "https://css.teasim.com",
      bugs: "https://github.com/teacss/teacss/issues",
      repository: {
        type: "git",
        url: "git+https://github.com/teacss/teacss.git",
        directory: "packages-engine/addon",
      },
      license: "MIT",
      author: "Billgo <hi@billgo.me>",
      main: "teacss-addon.linux-x64-gnu.node",
      files: ["teacss-addon.linux-x64-gnu.node"],
      os: ["linux"],
      cpu: ["x64"],
      libc: ["glibc"],
      engines: { node: ">=22.12.0" },
      publishConfig: { access: "public" },
    });
    expect(linuxX64Musl).toEqual({
      name: "@teacss/addon-linux-x64-musl",
      version: "0.3.0",
      description: "Experimental native source scanning addon for TeaCSS.",
      homepage: "https://css.teasim.com",
      bugs: "https://github.com/teacss/teacss/issues",
      repository: {
        type: "git",
        url: "git+https://github.com/teacss/teacss.git",
        directory: "packages-engine/addon",
      },
      license: "MIT",
      author: "Billgo <hi@billgo.me>",
      main: "teacss-addon.linux-x64-musl.node",
      files: ["teacss-addon.linux-x64-musl.node"],
      os: ["linux"],
      cpu: ["x64"],
      libc: ["musl"],
      engines: { node: ">=22.12.0" },
      publishConfig: { access: "public" },
    });
    expect(win32Arm64Msvc).toEqual({
      name: "@teacss/addon-win32-arm64-msvc",
      version: "0.3.0",
      description: "Experimental native source scanning addon for TeaCSS.",
      homepage: "https://css.teasim.com",
      bugs: "https://github.com/teacss/teacss/issues",
      repository: {
        type: "git",
        url: "git+https://github.com/teacss/teacss.git",
        directory: "packages-engine/addon",
      },
      license: "MIT",
      author: "Billgo <hi@billgo.me>",
      main: "teacss-addon.win32-arm64-msvc.node",
      files: ["teacss-addon.win32-arm64-msvc.node"],
      os: ["win32"],
      cpu: ["arm64"],
      engines: { node: ">=22.12.0" },
      publishConfig: { access: "public" },
    });
    expect(win32X64Msvc).toEqual({
      name: "@teacss/addon-win32-x64-msvc",
      version: "0.3.0",
      description: "Experimental native source scanning addon for TeaCSS.",
      homepage: "https://css.teasim.com",
      bugs: "https://github.com/teacss/teacss/issues",
      repository: {
        type: "git",
        url: "git+https://github.com/teacss/teacss.git",
        directory: "packages-engine/addon",
      },
      license: "MIT",
      author: "Billgo <hi@billgo.me>",
      main: "teacss-addon.win32-x64-msvc.node",
      files: ["teacss-addon.win32-x64-msvc.node"],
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

    expect(root.workspaces).toContain("packages-engine/addon/npm/*");
    expect([...nx.release.projects].sort()).toEqual(workspaceNames);
    expect([...new Set(publishable.map(({ manifest }) => manifest.publishConfig?.access))]).toEqual(["public"]);
    expect(nx.targetDefaults["nx-release-publish"].options).toEqual({
      registry: NPM_REGISTRY,
      tag: "latest",
    });
  });

  it("uses one authenticated command and keeps credentials out of the repository", () => {
    const root = JSON.parse(readFileSync("package.json", "utf8"));

    expect(root.scripts["build:addon-release"]).toEqual("node scripts/build-addon-release.mjs");
    expect(root.scripts.release).toEqual("node scripts/release.mjs");
    expect(readFileSync(".npmrc", "utf8")).toEqual(`registry=${NPM_REGISTRY}\n`);
  });
});
