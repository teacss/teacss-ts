import { describe, expect, it } from "bun:test";
import { h, makeArbitraryValueRule } from "@teacss/rule-helpers";

describe("dynamic rule builder integration", () => {
  it("is not affected by unfinished shared value-handler chains", () => {
    const matcher = /^overflow:(.+)$/;
    const rule = makeArbitraryValueRule(matcher, "overflow", "overflow:[]");

    void h.number;
    try {
      expect(rule[1]("overflow:1".match(matcher)!, {} as never)).toEqual({ overflow: undefined });
    } finally {
      h.bracket("");
    }
  });
});
