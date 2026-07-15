import { describe, expect, it } from "bun:test";
import path from "node:path";
import { isSubdir, shouldProvideAutocomplete } from "../src/utils/position";

describe("shouldProvideAutocomplete", () => {
  it("provides strict autocomplete in an unfinished SFC style block", () => {
    const code = "<style>\n.p:4";

    expect(shouldProvideAutocomplete(code, "App.vue", code.length)).toEqual(true);
  });

  it("does not treat content after a closed SFC style block as CSS", () => {
    const code = "<style>\n.p:4\n</style>\nplain text";

    expect(shouldProvideAutocomplete(code, "App.vue", code.length)).toEqual(false);
  });
});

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
