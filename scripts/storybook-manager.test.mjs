import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

describe("Storybook manager config", () => {
  it("uses a compact global sidebar width", () => {
    const source = readFileSync(".storybook/manager.ts", "utf8");

    expect(source).toContain("navSize");
    expect(/navSize:\s*220\b/.test(source)).toEqual(true);
  });
});
