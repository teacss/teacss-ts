import { describe, expect, it } from "bun:test";
import { isCssString } from "./css-string-syntax";

describe("isCssString", () => {
  it("accepts complete quoted CSS strings only", () => {
    expect(isCssString('"quoted value"')).toEqual(true);
    expect(isCssString("'escaped\\'value'")).toEqual(true);
    expect(isCssString('"unfinished')).toEqual(false);
  });
});
