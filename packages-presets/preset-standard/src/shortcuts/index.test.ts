import { describe, expect, it } from "bun:test";
import { assertMatched } from "../../tests/testers";
import { shortcuts } from "./index";

describe("shortcuts", () => {
  it("uses bare class names for every official shortcut", () => {
    expect(shortcuts).toEqual([
      ["hstack", "d:flex flex-direction:row align-items:center"],
      ["vstack", "d:flex flex-direction:column"],
      ["center", "d:flex align-items:center justify-content:center"],
      ["inline-center", "d:inline-flex align-items:center justify-content:center"],
      ["truncate", "overflow:hidden text-overflow:ellipsis white-space:nowrap"],
    ]);
  });

  assertMatched("code", []);
});
