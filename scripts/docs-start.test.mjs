import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

describe("docs:start script", () => {
  it("runs Storybook dev under Bun so workspace package dependencies resolve", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));
    const command = manifest.scripts["docs:start"];

    expect(command).toContain("bunx --bun storybook dev");
    expect(command).not.toContain(" NODE_NO_WARNINGS=1 storybook dev");
  });

  it("declares tinyglobby for the root Storybook Rsbuild toolchain", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));

    expect(manifest.devDependencies.tinyglobby).toBe("catalog:");
  });
});
