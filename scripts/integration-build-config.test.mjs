import { describe, expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import languageServerConfig from "../packages-integrations/language-server/tsdown.config.mts";
import languageServiceConfig from "../packages-integrations/language-service/tsdown.config.mts";
import teacssConfig from "../packages-integrations/teacss/tsdown.config.mts";
import vscodeConfigs from "../packages-integrations/vscode/tsdown.config.mts";
import presetOfficialConfig from "../packages-presets/preset-official/tsdown.config.mts";

const presetOfficialManifest = JSON.parse(readFileSync(new URL("../packages-presets/preset-official/package.json", import.meta.url), "utf8"));
const rootManifest = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const rootTsconfig = JSON.parse(readFileSync(new URL("../tsconfig.json", import.meta.url), "utf8"));
const languageServerManifest = JSON.parse(readFileSync(new URL("../packages-integrations/language-server/package.json", import.meta.url), "utf8"));
const languageServiceManifest = JSON.parse(readFileSync(new URL("../packages-integrations/language-service/package.json", import.meta.url), "utf8"));
const rsbuildManifest = JSON.parse(readFileSync(new URL("../packages-integrations/rsbuild/package.json", import.meta.url), "utf8"));
const storybooksManifest = JSON.parse(readFileSync(new URL("../packages-integrations/storybooks/package.json", import.meta.url), "utf8"));
const teacssManifest = JSON.parse(readFileSync(new URL("../packages-integrations/teacss/package.json", import.meta.url), "utf8"));

describe("integration build configuration", () => {
  it("names the private Storybook support package storybooks", () => {
    expect(existsSync("packages-integrations/storybooks/package.json")).toEqual(true);
    expect(existsSync("packages-integrations/stories")).toEqual(false);
  });

  it("declares the Storybook rule-helper source dependency directly", () => {
    expect(rootManifest.devDependencies["@teacss/rule-helpers"]).toEqual("workspace:*");
    expect(rootManifest.devDependencies["@teacss/helpers"]).toEqual(undefined);
    expect(rootTsconfig.compilerOptions.paths["@teacss/rule-helpers"]).toEqual(["./packages-engine/rule-helpers/src/index.ts"]);
    expect(rootTsconfig.compilerOptions.paths["@teacss/helpers"]).toEqual(undefined);
  });

  it("keeps the official structural preset public and its Storybook helpers private", () => {
    expect(rootManifest.devDependencies["@teacss/preset-official"]).toEqual("workspace:*");
    expect(rootManifest.devDependencies["@teacss/preset-shortcuts"]).toEqual(undefined);
    expect(rootManifest.devDependencies["@teacss/storybooks"]).toEqual("workspace:*");
    expect(rootTsconfig.compilerOptions.paths["@teacss/preset-official"]).toEqual(["./packages-presets/preset-official/src/index.ts"]);
    expect(rootTsconfig.compilerOptions.paths["@teacss/preset-shortcuts"]).toEqual(undefined);
    expect(rootTsconfig.compilerOptions.paths["@teacss/storybooks"]).toEqual(["./packages-integrations/storybooks/src/index.ts"]);
    expect(presetOfficialConfig.entry).toEqual(["src/index.ts"]);
    expect(presetOfficialConfig.deps?.neverBundle).toEqual(["@teacss/core"]);
    expect(presetOfficialManifest.publishConfig).toEqual({ access: "public" });
    expect(presetOfficialManifest.dependencies).toEqual({ "@teacss/core": "workspace:*", "@teacss/preset-standard": "workspace:*", "@teacss/rule-helpers": "workspace:*" });
    expect(presetOfficialManifest.devDependencies).toEqual({ lightningcss: "catalog:" });
    expect(presetOfficialManifest.files).not.toContain("src/**/*.css");
    expect(rsbuildManifest.devDependencies["@teacss/preset-official"]).toEqual("workspace:*");
    expect(rootTsconfig.compilerOptions.paths["teacss/preset-official"]).toEqual(["./packages-integrations/teacss/src/preset-official.ts"]);
    expect(teacssConfig.entry["preset-official"]).toEqual("src/preset-official.ts");
    expect(teacssConfig.deps?.neverBundle.includes("@teacss/preset-official")).toEqual(true);
    expect(teacssManifest.dependencies["@teacss/preset-official"]).toEqual("workspace:*");
    expect(teacssManifest.exports["./preset-official"]).toEqual("./dist/preset-official.js");
    expect(teacssManifest.exports["./preset-shortcuts"]).toEqual(undefined);
    expect(existsSync("packages-presets/preset-shortcuts")).toEqual(false);
    expect(storybooksManifest.private).toEqual(true);
  });

  it("owns shared Storybook presentation through explicit storybooks package entries", () => {
    expect(existsSync("stories/_shared")).toEqual(false);
    expect(existsSync("packages-integrations/storybooks/src/standard/DemoCanvas.tsx")).toEqual(true);
    expect(existsSync("packages-integrations/storybooks/src/testing.ts")).toEqual(true);
    expect(storybooksManifest.exports["./standard"]).toEqual("./src/standard/index.ts");
    expect(storybooksManifest.exports["./standard/DemoCanvas"]).toEqual("./src/standard/DemoCanvas.tsx");
    expect(storybooksManifest.exports["./testing"]).toEqual("./src/testing.ts");
    expect(rootTsconfig.compilerOptions.paths["@teacss/storybooks/standard"]).toEqual(["./packages-integrations/storybooks/src/standard/index.ts"]);
    expect(rootTsconfig.compilerOptions.paths["@teacss/storybooks/standard/*"]).toEqual(["./packages-integrations/storybooks/src/standard/*"]);
    expect(rootTsconfig.compilerOptions.paths["@teacss/storybooks/testing"]).toEqual(["./packages-integrations/storybooks/src/testing.ts"]);
  });

  it("retires the separate articles package, facade and workspace wiring", () => {
    expect(existsSync("packages-presets/preset-articles/package.json")).toEqual(false);
    expect(rootManifest.devDependencies["@teacss/preset-articles"]).toEqual(undefined);
    expect(rootTsconfig.compilerOptions.paths["@teacss/preset-articles"]).toEqual(undefined);
    expect(rootTsconfig.compilerOptions.paths["teacss/preset-articles"]).toEqual(undefined);
    expect(rsbuildManifest.devDependencies["@teacss/preset-articles"]).toEqual(undefined);
    expect(teacssConfig.entry["preset-articles"]).toEqual(undefined);
    expect(teacssConfig.deps?.neverBundle.includes("@teacss/preset-articles")).toEqual(false);
    expect(teacssManifest.dependencies["@teacss/preset-articles"]).toEqual(undefined);
    expect(teacssManifest.exports["./preset-articles"]).toEqual(undefined);
  });

  it("keeps Standard constants on the teacss root entry without a facade subpath", () => {
    expect(teacssConfig.entry.constants).toEqual(undefined);
    expect(teacssConfig.deps?.neverBundle.includes("@teacss/preset-standard/constants")).toEqual(true);
    expect(teacssManifest.exports["./constants"]).toEqual(undefined);
    expect(rootTsconfig.compilerOptions.paths["teacss/constants"]).toEqual(undefined);
  });

  it("does not build or alias adapter facade subpaths from teacss", () => {
    expect(teacssConfig.entry.astro).toEqual(undefined);
    expect(teacssConfig.entry.bun).toEqual(undefined);
    expect(teacssConfig.entry.postcss).toEqual(undefined);
    expect(teacssConfig.entry.rsbuild).toEqual(undefined);
    expect(teacssConfig.entry.vite).toEqual(undefined);
    expect(teacssConfig.deps?.neverBundle.includes("@teacss/astro")).toEqual(false);
    expect(teacssConfig.deps?.neverBundle.includes("@teacss/bun")).toEqual(false);
    expect(teacssConfig.deps?.neverBundle.includes("@teacss/postcss")).toEqual(false);
    expect(teacssConfig.deps?.neverBundle.includes("@teacss/rsbuild")).toEqual(false);
    expect(teacssConfig.deps?.neverBundle.includes("@teacss/vite")).toEqual(false);
    expect(rootTsconfig.compilerOptions.paths["teacss/astro"]).toEqual(undefined);
    expect(rootTsconfig.compilerOptions.paths["teacss/bun"]).toEqual(undefined);
    expect(rootTsconfig.compilerOptions.paths["teacss/postcss"]).toEqual(undefined);
    expect(rootTsconfig.compilerOptions.paths["teacss/rsbuild"]).toEqual(undefined);
    expect(rootTsconfig.compilerOptions.paths["teacss/vite"]).toEqual(undefined);
  });

  it("generates language-server declarations for every public code entry", () => {
    expect(languageServerConfig.dts).toEqual({ entry: ["src/index.ts", "src/server.ts"] });
  });

  it("allows only the language-server dependencies intentionally included in its application bundle", () => {
    expect(languageServerConfig.deps?.alwaysBundle).toEqual(["@teacss/language-service"]);
    expect(languageServerConfig.deps?.onlyBundle).toEqual(["fzf", "lru-cache", "pathe", "picomatch", "unplugin-utils"]);
    expect(languageServerConfig.deps?.dts?.neverBundle).toEqual(["@teacss/language-service"]);
    expect(languageServerManifest.dependencies["@teacss/config"]).toEqual("workspace:*");
    expect(languageServerManifest.dependencies["@teacss/language-service"]).toEqual("workspace:*");
    expect(languageServerManifest.devDependencies["@teacss/language-service"]).toEqual(undefined);
  });

  it("allows only the language-service dependencies intentionally included in its library bundle", () => {
    expect(languageServiceConfig.deps?.alwaysBundle).toEqual(["@teacss/core"]);
    expect(languageServiceConfig.deps?.onlyBundle).toEqual(["fzf", "lru-cache"]);
    expect(languageServiceConfig.deps?.dts?.neverBundle).toEqual(["@teacss/autocomplete", "@teacss/config", "@teacss/core", "@teacss/preset-standard", "@teacss/runtime"]);
    expect(languageServiceManifest.dependencies["@teacss/core"]).toEqual("workspace:*");
    expect(languageServiceManifest.devDependencies["@teacss/core"]).toEqual(undefined);
  });

  it("explicitly allows dependency bundling for both self-contained VS Code applications", () => {
    expect(vscodeConfigs[0].deps).toEqual({ neverBundle: ["vscode"], onlyBundle: false });
    expect(vscodeConfigs[1].deps).toEqual({ neverBundle: ["vscode"], onlyBundle: false });
  });
});
