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

  it("publishes only the current APIs after removing deprecated inputs", () => {
    const cli = readDeclarations("packages-integrations/cli/dist");
    const core = readDeclarations("packages-engine/core/dist");
    const directives = readDeclarations("packages-integrations/directives/dist");
    const icons = readDeclarations("packages-presets/preset-icons/dist");
    const standard = readDeclarations("packages-presets/preset-standard/dist");

    expect(cli).not.toContain("writeTransformed");
    expect(cli).toContain("rewrite?: boolean");
    expect(core).not.toContain("declare class TeacssGenerator<");
    expect(core).toContain("type TeacssGenerator<");
    expect(core).toContain("declare function createGenerator<");
    expect(directives).not.toContain("varStyle");
    expect(directives).toContain("applyVariable?: false | string | string[]");
    expect(icons).not.toContain("icon: string;");
    expect(icons).toContain("name: string;");
    expect(standard).not.toContain("multiplerKeywords");
    expect(standard).toContain("multiplierKeywords");
  });
});
