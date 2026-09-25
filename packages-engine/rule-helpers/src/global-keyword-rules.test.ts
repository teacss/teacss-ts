import { describe, expect, it } from "bun:test";
import { type DynamicRule, isStaticRule, type Rule } from "@teacss/core";
import { makeGlobalRules, routeGlobalKeywordsToExactRules } from "./global-keyword-rules";

function dynamicRule(rules: readonly Rule[], token: string): DynamicRule {
  const rule = rules.find((candidate) => !isStaticRule(candidate) && token.match(candidate[0]) != null);
  if (rule == null || isStaticRule(rule)) throw new Error(`Missing dynamic rule for ${token}`);
  return rule;
}

describe("makeGlobalRules", () => {
  it("rejects removed bare forms even for global-only enums", () => {
    expect(() => makeGlobalRules(false as never, ["inherit"], { property: "display" })).toThrow(TypeError);
    expect(() => makeGlobalRules(["display", false] as never, ["inherit"])).toThrow(TypeError);
    expect(() => makeGlobalRules("display", ["inherit"], { bareExclude: [] } as never)).toThrow(TypeError);
    expect(() => makeGlobalRules("display", ["", "inherit"])).toThrow(TypeError);
  });

  it("keeps enum values static and resolves CSS-wide keywords dynamically", () => {
    const rules = makeGlobalRules(["display", "d"], ["block", "inherit"]);

    expect(rules.filter(isStaticRule)).toEqual([
      ["display:block", { display: "block" }],
      ["d:block", { display: "block" }],
    ]);
    expect(rules.filter((rule) => !isStaticRule(rule))).toHaveLength(2);
  });

  it("reuses property and value-map resolution for exact global rules", () => {
    const rules = makeGlobalRules("animation-fill", ["none"], {
      property: "animation-fill-mode",
      valueMap: { inherit: { "animation-fill-mode": "mapped-inherit" } },
    });
    const rule = dynamicRule(rules, "animation-fill:inherit");
    const match = "animation-fill:inherit".match(rule[0])!;

    expect(rule[1](match, {} as never)).toEqual({ "animation-fill-mode": "mapped-inherit" });
  });

  it("keeps metadata prefixes on global keyword autocomplete", () => {
    const rules = makeGlobalRules("display", ["block"], { meta: { prefix: ["x-", "y-"] } });
    const rule = dynamicRule(rules, "display:inherit");

    expect(rule[2]?.autocomplete).toEqual(["x-display:<globalKeyword>", "y-display:<globalKeyword>"]);
  });
});

describe("routeGlobalKeywordsToExactRules", () => {
  it("leaves broad rules untouched when no exact global rules are registered", () => {
    const broad: DynamicRule = [/^(.+):(.+)$/, ([, property, value]) => ({ [property]: value })];
    const routed = routeGlobalKeywordsToExactRules([broad]);

    expect(routed[0] === broad).toEqual(true);
  });

  it("routes registered bare globals away from broad preset fallbacks", () => {
    const exact = makeGlobalRules("display", ["block"]);
    const broad: DynamicRule = [/^display:(.+)$/, ([, value]) => ({ display: `broad-${value}` })];
    const routed = routeGlobalKeywordsToExactRules([...exact, broad]);
    const routedBroad = routed.at(-1) as DynamicRule;

    expect(routedBroad[1]("display:inherit".match(routedBroad[0])!, {} as never)).toEqual(undefined);
    expect(routedBroad[1]("display:[inherit]".match(routedBroad[0])!, {} as never)).toEqual({ display: "broad-[inherit]" });
    expect(routedBroad[1]("display:block".match(routedBroad[0])!, {} as never)).toEqual({ display: "broad-block" });
  });

  it("keeps exact-global registration when rule tuples and metadata are cloned", () => {
    const cloned = makeGlobalRules("display", ["block"]).map((rule) => {
      const [matcher, handler, meta] = rule;
      return meta == null ? [matcher, handler] : [matcher, handler, { ...meta }];
    }) as Rule[];
    const broad: DynamicRule = [/^display:(.+)$/, ([, value]) => ({ display: `broad-${value}` })];
    const routed = routeGlobalKeywordsToExactRules([...cloned, broad]);
    const routedBroad = routed.at(-1) as DynamicRule;

    expect(routedBroad[1]("display:inherit".match(routedBroad[0])!, {} as never)).toEqual(undefined);
  });

  it("does not wrap literal-prefix rules that cannot shadow a registered global", () => {
    const exact = makeGlobalRules("display", ["block"]);
    const unrelated: DynamicRule = [/^color:(.+)$/, ([, value]) => ({ color: value })];
    const routed = routeGlobalKeywordsToExactRules([...exact, unrelated]);

    expect(routed.at(-1) === unrelated).toEqual(true);
  });

  it("keeps flagged matchers on the conservative routing path", () => {
    const exact = makeGlobalRules("display", ["block"]);
    const caseInsensitive: DynamicRule = [/^DISPLAY:(.+)$/i, ([, value]) => ({ display: `broad-${value}` })];
    const routed = routeGlobalKeywordsToExactRules([...exact, caseInsensitive]);
    const routedBroad = routed.at(-1) as DynamicRule;

    expect(routedBroad[1]("display:inherit".match(routedBroad[0])!, {} as never)).toEqual(undefined);
  });
});
