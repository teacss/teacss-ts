import { describe, expect, it } from "bun:test";
import { createChunkMatcher } from "./chunk-matcher.mjs";

describe("createChunkMatcher", () => {
  it("matches text that arrives in one chunk", () => {
    const match = createChunkMatcher("build completed successfully");

    expect(match("storybook build completed successfully")).toBe(true);
  });

  it("matches text split across chunks", () => {
    const match = createChunkMatcher("build completed successfully");

    expect(match("storybook build completed suc")).toBe(false);
    expect(match("cessfully")).toBe(true);
  });

  it("does not match after an interrupted partial sequence", () => {
    const match = createChunkMatcher("abcd");

    expect(match("ab")).toBe(false);
    expect(match("xx")).toBe(false);
    expect(match("cd")).toBe(false);
  });

  it("requires a non-empty needle", () => {
    expect(() => createChunkMatcher("")).toThrow("needle must be non-empty");
  });
});
