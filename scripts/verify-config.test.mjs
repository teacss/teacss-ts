import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

describe("verification configuration", () => {
  it("keeps dependency auditing in the release verification gate", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));

    expect(manifest.scripts.verify.startsWith("bun run audit:dependencies &&")).toEqual(true);
  });

  it("fails the release gate when lint emits warnings", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));

    expect(manifest.scripts["lint:check"]).toContain("biome check --error-on-warnings .");
  });

  it("routes dependency audit findings through the exact local policy", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));

    expect(manifest.scripts["audit:dependencies"]).toEqual("bun run scripts/audit-dependencies.mjs");
    expect(manifest.scripts["audit:dependencies"].includes("--ignore")).toEqual(false);
    expect(manifest.overrides?.["brace-expansion"]).toEqual(undefined);
  });
});
