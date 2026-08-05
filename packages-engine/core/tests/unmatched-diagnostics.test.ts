import { describe, expect, it } from "bun:test";
import { createGenerator } from "../src";
import { boundedEditDistance, isTokenShaped, tokenConditionBase } from "../src/utils/unmatched-diagnostics";

const RULES: [string, Record<string, string>][] = [
  ["decoration-line:underline", { "text-decoration-line": "underline" }],
  ["underline-offset:4", { "text-underline-offset": "4px" }],
  ["align-items:start", { "align-items": "start" }],
  ["align-items:center", { "align-items": "center" }],
  ["overscroll:contain", { "overscroll-behavior": "contain" }],
  ["overscroll-a:contain", { "overscroll-behavior-inline": "contain" }],
  ["h:0", { height: "0" }],
  ["overflow:hidden", { overflow: "hidden" }],
];

describe("token shape filter", () => {
  it("strips condition chains at the first top-level @", () => {
    expect(tokenConditionBase("p:4@hover")).toEqual("p:4");
    expect(tokenConditionBase("p:4@[&::before]@md")).toEqual("p:4");
    expect(tokenConditionBase("bg:[url(a@2x.png)]")).toEqual("bg:[url(a@2x.png)]");
    expect(tokenConditionBase("content:['@']@hover")).toEqual("content:['@']");
    expect(tokenConditionBase("p:4")).toEqual("p:4");
  });

  it("diagnoses only prefix:value shapes", () => {
    expect(isTokenShaped("text-decoration-line:underline")).toEqual(true);
    expect(isTokenShaped("overscroll-behavior:contain@hover")).toEqual(true);
    expect(isTokenShaped("card")).toEqual(false);
    expect(isTokenShaped("active")).toEqual(false);
    expect(isTokenShaped("md")).toEqual(false);
    expect(isTokenShaped("$x:2")).toEqual(false);
    expect(isTokenShaped("[data-x]:y")).toEqual(false);
    expect(isTokenShaped("Foo:bar")).toEqual(false);
    expect(isTokenShaped(":leading-colon")).toEqual(false);
    expect(isTokenShaped("trailing:")).toEqual(false);
  });
});

describe("bounded edit distance", () => {
  it("computes small distances and cuts off beyond the limit", () => {
    expect(boundedEditDistance("anchor-visible", "anchors-visible", 2)).toEqual(1);
    expect(boundedEditDistance("same", "same", 2)).toEqual(0);
    expect(boundedEditDistance("abc", "xyz", 2)).toEqual(Number.POSITIVE_INFINITY);
    expect(boundedEditDistance("short", "muchlongerstring", 2)).toEqual(Number.POSITIVE_INFINITY);
  });
});

describe("generate() diagnostics", () => {
  it("reports unmatched token-shaped candidates with near-miss suggestions", async () => {
    const generator = await createGenerator({ rules: RULES });
    const result = await generator.generate(["text-decoration-line:underline", "text-underline-offset:4", "align-items:flex-start", "overscroll-behavior:contain", "h:0", "card", "active"], { preflights: false });

    const byToken = new Map(result.diagnostics.unmatched.map((entry) => [entry.token, entry.suggestions]));
    expect([...byToken.keys()].sort()).toEqual(["align-items:flex-start", "overscroll-behavior:contain", "text-decoration-line:underline", "text-underline-offset:4"]);
    expect(byToken.get("text-decoration-line:underline")?.[0]).toEqual("decoration-line:underline");
    expect(byToken.get("text-underline-offset:4")?.[0]).toEqual("underline-offset:4");
    expect(byToken.get("align-items:flex-start")?.[0]).toEqual("align-items:start");
    expect(byToken.get("overscroll-behavior:contain")?.[0]).toEqual("overscroll:contain");
    expect(byToken.get("overscroll-behavior:contain")).toContain("overscroll-a:contain");
  });

  it("keeps diagnostics off the warning path by default and excludes blocklisted tokens", async () => {
    const generator = await createGenerator({ rules: RULES, blocklist: ["nope:blocked"], warn: false });
    const result = await generator.generate(["nope:blocked", "nope:unmatched"], { preflights: false });

    expect(result.diagnostics.unmatched.map((entry) => entry.token)).toEqual(["nope:unmatched"]);
  });

  it("throws with the full list in error mode", async () => {
    const generator = await createGenerator({ rules: RULES, unmatched: "error" });
    let error: unknown;
    try {
      await generator.generate(["text-decoration-line:underline", "text-underline-offset:4"], { preflights: false });
    } catch (caught) {
      error = caught;
    }
    expect(String(error)).toContain("2 tokens matched no rule");
    expect(String(error)).toContain('"decoration-line:underline"');
    expect(String(error)).toContain('"underline-offset:4"');
  });
});

describe("generate() group parity", () => {
  it("expands group syntax like the source scanner", async () => {
    const generator = await createGenerator({
      rules: RULES,
      variants: [(matcher) => (matcher.endsWith("@[&::details-content]") ? { matcher: matcher.slice(0, -"@[&::details-content]".length), selector: (s) => `${s}::details-content` } : undefined)],
    });
    const result = await generator.generate(["{h:0;overflow:hidden}@[&::details-content]"], { preflights: false, minify: true });

    expect([...result.matched].sort()).toEqual(["h:0@[&::details-content]", "overflow:hidden@[&::details-content]"]);
    expect(result.diagnostics.unmatched).toEqual([]);
    expect(result.css).toContain("::details-content");
  });

  it("keeps plain tokens and counted inputs intact", async () => {
    const generator = await createGenerator({ rules: RULES });
    const result = await generator.generate(["h:0", "overflow:hidden"], { preflights: false, minify: true });
    expect([...result.matched].sort()).toEqual(["h:0", "overflow:hidden"]);
  });
});
