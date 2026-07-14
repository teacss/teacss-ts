import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

describe("CI configuration", () => {
  it("uses the frozen lockfile and the shared verification gate", () => {
    const source = readFileSync(".github/workflows/ci.yml", "utf8");

    expect(source).toContain("bun install --frozen-lockfile");
    expect(source).toContain("bun run verify");
  });

  it("builds the deployable Storybook artifact", () => {
    const source = readFileSync(".github/workflows/ci.yml", "utf8");
    const docsJobStart = source.indexOf("\n  docs:\n");
    const docsJob = source.slice(docsJobStart);

    expect(docsJobStart > -1).toEqual(true);
    expect(source).toContain("bun run docs:build");
    expect(docsJob.includes("needs: verify")).toEqual(false);
  });

  it("keeps dependency auditing in the shared verification gate", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));

    expect(manifest.scripts.verify.startsWith("bun run audit:dependencies &&")).toEqual(true);
  });
});
