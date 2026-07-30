import { describe, expect, it } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

function readDeclarations(directory) {
  let declarations = "";
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) declarations += readDeclarations(path);
    else if (/\.d\.[cm]?ts$/.test(entry.name)) declarations += `${readFileSync(path, "utf8")}\n`;
  }
  return declarations;
}

function hasAttachedDeprecation(declarations, declaration) {
  const declarationIndex = declarations.lastIndexOf(declaration);
  if (declarationIndex < 0) return false;
  const commentStart = declarations.lastIndexOf("/**", declarationIndex);
  const commentEnd = declarations.indexOf("*/", commentStart);
  return commentStart >= 0 && commentEnd > commentStart && commentEnd < declarationIndex && declarations.slice(commentEnd + 2, declarationIndex).trim() === "" && /@deprecated(?:\s|$)/.test(declarations.slice(commentStart, commentEnd));
}

describe("published API contracts", () => {
  it("does not publish compatibility inputs that TeaCSS ignores", () => {
    const config = readDeclarations("packages-engine/config/dist");
    const core = readDeclarations("packages-engine/core/dist");
    const runtime = readDeclarations("packages-engine/runtime/dist");

    expect(config.includes("LoadConfigSource")).toEqual(false);
    expect(config.includes("_legacySources")).toEqual(false);
    expect(config.includes("legacySources")).toEqual(false);
    expect(core.includes("legacy?: {")).toEqual(false);
    expect(core.includes("configFile?:")).toEqual(false);
    expect(core.includes("configDeps?:")).toEqual(false);
    expect(runtime.includes("deprecationCheck")).toEqual(false);
  });

  it("keeps working migration aliases visibly deprecated in published declarations", () => {
    const cli = readDeclarations("packages-integrations/cli/dist");
    const core = readDeclarations("packages-engine/core/dist");
    const directives = readDeclarations("packages-integrations/directives/dist");
    const icons = readDeclarations("packages-presets/preset-icons/dist");
    const standard = readDeclarations("packages-presets/preset-standard/dist");

    expect(hasAttachedDeprecation(cli, "writeTransformed?: boolean;")).toEqual(true);
    expect(hasAttachedDeprecation(core, "constructor(userConfig?: UserConfig<Theme>, defaults?: UserConfigDefaults<Theme>);")).toEqual(true);
    expect(hasAttachedDeprecation(directives, "varStyle?: false | string;")).toEqual(true);
    expect(hasAttachedDeprecation(icons, "icon: string;")).toEqual(true);
    expect(hasAttachedDeprecation(standard, "declare const multiplerKeywords:")).toEqual(true);
  });
});
