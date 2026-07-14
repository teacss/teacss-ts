import { describe, expect, it } from "bun:test";
import path from "node:path";
import { isSubdir } from "../src/utils/position";

describe("isSubdir", () => {
  const parent = path.join("workspace", "project");

  it("returns true for a descendant", () => {
    expect(isSubdir(parent, path.join(parent, "src"))).toEqual(true);
  });

  it("returns true when a descendant name starts with two dots", () => {
    expect(isSubdir(parent, path.join(parent, "..cache"))).toEqual(true);
  });

  it("returns false for the same path", () => {
    expect(isSubdir(parent, parent)).toEqual(false);
  });

  it("returns false for a sibling path", () => {
    expect(isSubdir(parent, path.join("workspace", "other"))).toEqual(false);
  });
});
