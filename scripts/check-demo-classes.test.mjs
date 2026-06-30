import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

describe("check-demo-classes script", () => {
  it("does not import tinyglobby before workspace verification can run", () => {
    const source = readFileSync("scripts/check-demo-classes.mjs", "utf8");

    expect(source).not.toContain('from "tinyglobby"');
    expect(source).not.toContain("from 'tinyglobby'");
  });
});
