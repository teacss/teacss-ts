import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

describe("CI configuration", () => {
  it("uses the frozen lockfile and the shared verification gate", () => {
    const source = readFileSync(".github/workflows/ci.yml", "utf8");

    expect(source).toContain("bun install --frozen-lockfile");
    expect(source).toContain("bun run verify");
  });

  it("pins the minimum supported Node version in every CI job", () => {
    const source = readFileSync(".github/workflows/ci.yml", "utf8");

    expect(source.match(/actions\/setup-node@820762786026740c76f36085b0efc47a31fe5020/g)?.length).toEqual(2);
    expect(source.match(/node-version: 22\.12\.0/g)?.length).toEqual(2);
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

  it("limits upstream dependency audit exceptions to affected advisories", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));

    expect(manifest.scripts["audit:dependencies"]).toEqual("bun audit --ignore GHSA-3jxr-9vmj-r5cp --ignore GHSA-mh99-v99m-4gvg");
    expect(manifest.overrides?.["brace-expansion"]).toEqual(undefined);
  });
});
