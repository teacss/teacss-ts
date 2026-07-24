import { describe, expect, it } from "bun:test";
import { h, makeArbitraryValueRule, makeGlobalValueRule } from "@teacss/rule-helpers";

describe("makeArbitraryValueRule", () => {
  it("builds a bracket and CSS variable fallback rule", () => {
    const matcher = /^overflow:(.+)$/;
    const rule = makeArbitraryValueRule(matcher, "overflow", "overflow:[]");

    expect(rule[0]).toEqual(matcher);
    expect(rule[1]("overflow:[clip]".match(matcher)!, {} as never)).toEqual({ overflow: "clip" });
    expect(rule[1]("overflow:$mode".match(matcher)!, {} as never)).toEqual({ overflow: "var(--mode)" });
    expect(rule[2]).toEqual({ autocomplete: "overflow:[]" });
  });

  it("preserves an unresolved declaration for unsupported bare values", () => {
    const matcher = /^overflow:(.+)$/;
    const rule = makeArbitraryValueRule(matcher, "overflow", "overflow:[]");

    expect(rule[1]("overflow:inherit".match(matcher)!, {} as never)).toEqual({ overflow: undefined });
  });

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

describe("makeGlobalValueRule", () => {
  it("also accepts CSS-wide keywords", () => {
    const matcher = /^text-align:(.+)$/;
    const rule = makeGlobalValueRule(matcher, "text-align", "text-align:[]");

    expect(rule[1]("text-align:[start]".match(matcher)!, {} as never)).toEqual({ "text-align": "start" });
    expect(rule[1]("text-align:$alignment".match(matcher)!, {} as never)).toEqual({ "text-align": "var(--alignment)" });
    expect(rule[1]("text-align:inherit".match(matcher)!, {} as never)).toEqual({ "text-align": "inherit" });
  });

  it("supports vendor properties and array autocomplete metadata", () => {
    const matcher = /^text-stroke:(.+)$/;
    const autocomplete = ["text-stroke:[]", "text-stroke:$stroke"];
    const rule = makeGlobalValueRule(matcher, "-webkit-text-stroke", autocomplete);

    expect(rule[1]("text-stroke:[1px_solid]".match(matcher)!, {} as never)).toEqual({ "-webkit-text-stroke": "1px solid" });
    expect(rule[2]).toEqual({ autocomplete });
  });
});
