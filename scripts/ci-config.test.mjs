import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

function jobsMissingPinnedNode(source) {
  const jobsStart = source.indexOf("\njobs:\n");
  if (jobsStart < 0) return ["<jobs>"];
  const jobs = [...source.slice(jobsStart + 7).matchAll(/^ {2}([\w-]+):\n([\s\S]*?)(?=^ {2}[\w-]+:\n|(?![\s\S]))/gm)];
  return jobs.filter(([, , body]) => !body.includes("actions/setup-node@820762786026740c76f36085b0efc47a31fe5020") || !body.includes("node-version: 22.12.0")).map(([, name]) => name);
}

describe("CI configuration", () => {
  it("uses the frozen lockfile and the shared verification gate", () => {
    const source = readFileSync(".github/workflows/ci.yml", "utf8");

    expect(source).toContain("bun install --frozen-lockfile");
    expect(source).toContain("bun run verify");
  });

  it("pins the minimum supported Node version in every CI job", () => {
    const source = readFileSync(".github/workflows/ci.yml", "utf8");

    expect(jobsMissingPinnedNode(source)).toEqual([]);
    expect(jobsMissingPinnedNode(`${source}\n  missing-node:\n    runs-on: ubuntu-latest\n    steps: []\n`)).toEqual(["missing-node"]);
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

  it("routes dependency audit findings through the exact local policy", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));

    expect(manifest.scripts["audit:dependencies"]).toEqual("bun run scripts/audit-dependencies.mjs");
    expect(manifest.scripts["audit:dependencies"].includes("--ignore")).toEqual(false);
    expect(manifest.overrides?.["brace-expansion"]).toEqual(undefined);
  });
});
