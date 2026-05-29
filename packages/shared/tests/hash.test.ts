import { describe, expect, it } from "bun:test";
import { getHash } from "../src/hash";

describe("getHash", () => {
  it("returns a sha256-derived hex string of the default length (8)", () => {
    expect(getHash("hello")).toBe("2cf24dba");
    expect(getHash("hello")).toHaveLength(8);
  });

  it("honors a custom length", () => {
    expect(getHash("hello", 4)).toBe("2cf2");
    expect(getHash("hello", 16)).toHaveLength(16);
  });

  it("is deterministic and prefix-stable across lengths", () => {
    expect(getHash("hello", 8)).toBe(getHash("hello", 8));
    expect(getHash("hello", 16).startsWith(getHash("hello", 8))).toBe(true);
  });

  it("differs for different input", () => {
    expect(getHash("foo")).not.toBe(getHash("bar"));
  });
});
