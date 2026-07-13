import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

describe("docs:start script", () => {
  it("runs Storybook dev through bunx with localhost HMR", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));
    const command = manifest.scripts["docs:start"];

    expect(command.startsWith("bun run build && ")).toEqual(true);
    expect(command).toContain("bunx storybook dev");
    expect(command).toContain("-h localhost");
    expect(command).not.toContain("bunx --bun storybook dev");
    expect(command).not.toContain(" NODE_NO_WARNINGS=1 storybook dev");
  });

  it("refreshes the Storybook CSS entry after workspace packages finish rebuilding", () => {
    const source = readFileSync("scripts/build.mjs", "utf8");
    const buildLoop = source.indexOf("for (const [i, level] of levels.entries())");
    const entryRefresh = source.indexOf('utimesSync("index.css"');

    expect(buildLoop >= 0).toEqual(true);
    expect(entryRefresh > buildLoop).toEqual(true);
  });

  it("declares tinyglobby for the root Storybook Rsbuild toolchain", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));

    expect(manifest.devDependencies.tinyglobby).toBe("catalog:");
  });
});
