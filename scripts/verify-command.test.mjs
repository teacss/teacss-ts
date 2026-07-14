import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

describe("verify command", () => {
  it("runs the full test command once and keeps rule tests as a focused shortcut", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));
    const verifySteps = manifest.scripts.verify.split(" && ");

    expect(verifySteps.filter((step) => step === "bun run test")).toEqual(["bun run test"]);
    expect(verifySteps.includes("bun run test:rules")).toEqual(false);
    expect(manifest.scripts.test).toContain("bun test");
    expect(manifest.scripts["test:rules"]).toEqual("bun test packages-presets/preset-standard");
  });
});
