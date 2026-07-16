import { describe, expect, it } from "bun:test";
import { decodeArbitraryValue } from "./merge-value-syntax";

describe("decodeArbitraryValue", () => {
  it("preserves closing brackets inside quoted fragments", () => {
    expect(decodeArbitraryValue('["]"]')).toEqual('"]"');
    expect(decodeArbitraryValue('[func("]")]')).toEqual('func("]")');
  });

  it("preserves escaped closing brackets", () => {
    expect(decodeArbitraryValue("[\\]]")).toEqual("\\]");
  });
});
