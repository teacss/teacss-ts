import { expect, test } from "bun:test";
import { buildDynamicIndex, dynamicRuleKeys } from "./dynamic-index";
import { createGenerator } from "./index";

type Rule = Parameters<typeof buildDynamicIndex>[0][number];

test("buildDynamicIndex keeps per-token scan depth bounded (perf invariant)", () => {
  const rules: Rule[] = [];
  for (const prop of ["p", "m", "w"]) for (let i = 0; i < 20; i++) rules.push([new RegExp(`^${prop}:(${i})$`), () => ({})]);
  // Mandatory-colon alternation IS enumerable → buckets `a-x`/`b-x`, not fallback.
  rules.push([/^(?:a|b)-x:(.+)$/, () => ({})]);
  // Optional-colon rule can match a colon-less bare token → must stay in fallback.
  rules.push([/^blur(?::(.+))?$/, () => ({})]);

  const index = buildDynamicIndex(rules);

  // The optimization's guarantee: a `prop:value` token scans only its own prefix
  // rules + the prefix-less fallback — never the other properties' rules. If this
  // regresses toward the full count, the linear-scan perf cliff has returned.
  expect(index.fallback.length).toBe(1); // only the optional-colon (bare-matchable) rule
  expect(index.map.get("p")?.length).toBe(21); // 20 `p` + 1 fallback, not 82
  expect(index.map.get("m")?.length).toBe(21);
  expect(index.map.get("a-x")?.length).toBe(2); // the alternation rule + 1 fallback
  expect(index.map.get("b-x")?.length).toBe(2); // its other branch buckets too
});

test("buildDynamicIndex preserves interleaved keyed and fallback scan order", () => {
  const fallbackFirst: Rule = [/^bare(?::(.+))?$/, () => ({})];
  const keyedFirst: Rule = [/^p:(first)$/, () => ({})];
  const fallbackMiddle: Rule = [/^.*$/, () => ({})];
  const otherKey: Rule = [/^m:(.+)$/, () => ({})];
  const keyedLast: Rule = [/^p:(last)$/, () => ({})];

  const index = buildDynamicIndex([fallbackFirst, keyedFirst, fallbackMiddle, otherKey, keyedLast]);

  expect(index.fallback).toEqual([fallbackFirst, fallbackMiddle]);
  expect(index.map.get("p")).toEqual([fallbackFirst, keyedFirst, fallbackMiddle, keyedLast]);
  expect(index.map.get("m")).toEqual([fallbackFirst, fallbackMiddle, otherKey]);
});

test("dynamicRuleKeys enumerates the literal prefix set, or returns null for the fallback", () => {
  const keys = (source: string) => dynamicRuleKeys([new RegExp(source), () => ({})]);

  // plain literal
  expect(keys("^bg-color:(.+)$")).toEqual(["bg-color"]);
  // optional concatenated group (directional shorthand)
  expect(keys("^p((?:x|y|t)?):(.+)$")).toEqual(["p", "px", "py", "pt"]);
  // optional dashed group + char class
  expect(keys("^scale(?:-([xyz]))?:(.+)$")).toEqual(["scale", "scale-x", "scale-y", "scale-z"]);
  // leading alternation
  expect(keys("^(gap|gap-x|gap-y):(.+)$")).toEqual(["gap", "gap-x", "gap-y"]);
  // literal + alternation
  expect(keys("^border-(from|via|to):(.+)$")).toEqual(["border-from", "border-via", "border-to"]);
  // two groups → cartesian product
  expect(keys("^grid-(column|row)-(start|end):(.+)$")).toEqual(["grid-column-start", "grid-column-end", "grid-row-start", "grid-row-end"]);
  // optional leading group + char class → cartesian
  expect(keys("^(?:(min|max)-)?([wh]):(.+)$")).toEqual(["w", "h", "min-w", "min-h", "max-w", "max-h"]);

  // fallback cases (null):
  expect(keys("^blur(?::(.+))?$")).toBeNull(); // optional colon → bare-matchable
  expect(keys("^divide-([xy])$")).toBeNull(); // no colon at all → bare-matchable
  expect(keys("^\\$([\\w-]+):(.+)$")).toBeNull(); // variable `$…` prefix
  expect(keys("^w(\\d+):(.+)$")).toBeNull(); // `\d` in the prefix → not enumerable
  expect(keys("^a+:(.+)$")).toBeNull(); // repetition → unbounded
  expect(keys(`^${"(a|b)".repeat(9)}:(.+)$`)).toBeNull(); // exponential prefix sets → safe fallback
  expect(dynamicRuleKeys([/^P:(.+)$/i, () => ({})])).toEqual(null); // flags can change which prefix reaches the rule
  expect(keys("^(?:foo)?:.*$")).toEqual(null); // an empty prefix must remain reachable for `:value`
  expect(dynamicRuleKeys([/^[:a]:(.+)$/, () => ({})])).toEqual(null); // a key containing `:` cannot be reached by first-colon dispatch
  // meta.prefix rules stay in the fallback regardless of shape
  expect(dynamicRuleKeys([/^p:(.+)$/, () => ({}), { prefix: "x-" }])).toBeNull();
});

const body = (utils: { [2]: string }[] | undefined | null) => (utils ?? []).map((u) => u[2]).join("");

// The property-prefix dispatch index (generator.ts `buildDynamicIndex`) must be a
// transparent optimization: every token resolves exactly as a full linear scan
// would. These lock the two code paths and the priority semantics.

test("dynamic-rule index resolves both the prefix bucket and the alternation fallback", async () => {
  const gen = await createGenerator({
    rules: [
      [/^myprop:(.+)$/, ([, v]) => ({ color: v })], // clean `^prop:` → prefix bucket
      [/^(?:a|b)-thing:(.+)$/, ([, v]) => ({ width: v })], // mandatory-colon alternation → enumerated buckets
    ],
  });

  expect(body(await gen.parseToken("myprop:red"))).toContain("color:red"); // bucket
  expect(body(await gen.parseToken("a-thing:5px"))).toContain("width:5px"); // bucket `a-thing`
  expect(body(await gen.parseToken("b-thing:9px"))).toContain("width:9px"); // bucket `b-thing`, other branch
  expect(await gen.parseToken("nomatch:x")).toBeFalsy(); // unknown prefix → empty bucket/fallback → no match
});

test("dynamic-rule index preserves first-match priority (later-defined rule wins)", async () => {
  const gen = await createGenerator({
    rules: [
      [/^dup:(.+)$/, () => ({ color: "first" })],
      [/^dup:(.+)$/, () => ({ color: "second" })], // later definition → higher priority
    ],
  });

  const out = body(await gen.parseToken("dup:x"));
  expect(out).toContain("second");
  expect(out).not.toContain("first");
});

test("a `meta.prefix` rule still matches (lives in the fallback bucket)", async () => {
  const gen = await createGenerator({
    rules: [[/^p:(.+)$/, ([, v]) => ({ padding: v }), { prefix: "x-" }]],
  });
  // `x-p:4` → the rule strips `x-` then matches `p:4`; the bucket key (`x-p`) has
  // no clean-prefix bucket, so it falls through to the fallback where this lives.
  expect(body(await gen.parseToken("x-p:4"))).toContain("padding:4");
  expect(await gen.parseToken("p:4")).toBeFalsy(); // without the prefix → no match
});

test("flagged dynamic rules remain reachable outside their literal-case bucket", async () => {
  const gen = await createGenerator({
    rules: [[/^P:(.+)$/i, ([, value]) => ({ color: value })]],
  });

  expect(body(await gen.parseToken("p:red"))).toEqual("color:red;");
});

test("dynamic rules with an empty prefix alternative match colon-leading tokens", async () => {
  const gen = await createGenerator({
    rules: [[/^(?:foo)?:([a-z]+)$/, ([, value]) => ({ color: value })]],
  });

  expect(body(await gen.parseToken(":red"))).toEqual("color:red;");
  expect(body(await gen.parseToken("foo:blue"))).toEqual("color:blue;");
});

test("dynamic rules whose prefix contains a colon remain on the fallback path", async () => {
  const gen = await createGenerator({
    rules: [[/^[:a]:(.+)$/, ([, value]) => ({ color: value })]],
  });

  expect(body(await gen.parseToken("::red"))).toEqual("color:red;");
  expect(body(await gen.parseToken("a:blue"))).toEqual("color:blue;");
});
