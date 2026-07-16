import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import languageServerConfig from "../packages-integrations/language-server/tsdown.config.mts";
import languageServiceConfig from "../packages-integrations/language-service/tsdown.config.mts";
import vscodeConfigs from "../packages-integrations/vscode/tsdown.config.mts";

const languageServerManifest = JSON.parse(readFileSync(new URL("../packages-integrations/language-server/package.json", import.meta.url), "utf8"));
const languageServiceManifest = JSON.parse(readFileSync(new URL("../packages-integrations/language-service/package.json", import.meta.url), "utf8"));

describe("integration build configuration", () => {
  it("generates language-server declarations only for the public library entry", () => {
    expect(languageServerConfig.dts).toEqual({ entry: ["src/index.ts"] });
  });

  it("allows only the language-server dependencies intentionally included in its application bundle", () => {
    expect(languageServerConfig.deps?.alwaysBundle).toEqual(["@teacss/language-service"]);
    expect(languageServerConfig.deps?.onlyBundle).toEqual(["consola", "fzf", "lru-cache"]);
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
