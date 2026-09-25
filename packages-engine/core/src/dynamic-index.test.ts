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
  expect(keys("^foo:(.+)$|^bar:(.+)$")).toEqual(null); // independent top-level branches need the full fallback scan
  expect(keys("^foo:?(.+)$")).toEqual(null); // an optional colon also matches colon-less tokens
  expect(keys("^foo:*(.+)$")).toEqual(null); // a repeated colon may be absent
  expect(keys("^foo:+(.+)$")).toEqual(null); // quantified separators stay on the exact fallback path
  expect(keys("^foo:{1,2}(.+)$")).toEqual(null); // bounded separator repetition is not a single dispatch boundary
  // meta.prefix rules stay in the fallback regardless of shape
  expect(dynamicRuleKeys([/^p:(.+)$/, () => ({}), { prefix: "x-" }])).toBeNull();
});

const body = (utils: { [2]: string }[] | undefined | null) => (utils ?? []).map((u) => u[2]).join("");

test("deeply nested literal prefixes fall back without overflowing the index parser", async () => {
  const matcher = new RegExp(`^${"(?:".repeat(20_000)}tone${")".repeat(20_000)}:(.+)$`);
  expect(matcher.exec("tone:red")?.[1]).toEqual("red");
  expect(dynamicRuleKeys([matcher, () => ({})])).toEqual(null);

  const generator = await createGenerator({ rules: [[matcher, ([, value]) => ({ color: value })]] });
  expect(body(await generator.parseToken("tone:red"))).toEqual("color:red;");
});

test("the prefix nesting budget preserves ordinary buckets and falls back at its boundary", () => {
  expect(dynamicRuleKeys([new RegExp(`^${"(?:".repeat(64)}tone${")".repeat(64)}:(.+)$`), () => ({})])).toEqual(["tone"]);
  expect(dynamicRuleKeys([new RegExp(`^${"(?:".repeat(65)}tone${")".repeat(65)}:(.+)$`), () => ({})])).toEqual(null);
});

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

test("top-level regex alternatives with independent prefixes remain reachable", async () => {
  const gen = await createGenerator({
    rules: [[/^foo:(.+)$|^bar:(.+)$/, ([, foo, bar]) => ({ color: foo ?? bar })]],
  });

  expect(body(await gen.parseToken("foo:red"))).toEqual("color:red;");
  expect(body(await gen.parseToken("bar:blue"))).toEqual("color:blue;");
});

test("an optional-colon matcher accepts declarations but cannot generate bare inputs", async () => {
  const gen = await createGenerator({
    rules: [[/^tone:?(.+)$/, ([, value]) => ({ color: value })]],
  });

  expect(body(await gen.parseToken("tonered"))).toEqual("");
  expect(body(await gen.parseToken("tone:blue"))).toEqual("color:blue;");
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

test("dynamic rules with custom RegExp execution stay on the full-scan path", async () => {
  const matcher = /^foo:(.+)$/;
  Object.defineProperty(matcher, "exec", {
    configurable: true,
    value: (input: string) => /^bar:(.+)$/.exec(input),
    writable: true,
  });
  const gen = await createGenerator({
    rules: [[matcher, ([, value]) => ({ color: value })]],
  });

  expect(dynamicRuleKeys([matcher, () => ({})])).toEqual(null);
  expect(body(await gen.parseToken("bar:red"))).toEqual("color:red;");
});

test("dynamic-rule indexing does not invoke an own exec accessor", async () => {
  const matcher = /^real:(.+)$/;
  let reads = 0;
  Object.defineProperty(matcher, "exec", {
    configurable: true,
    get() {
      reads++;
      return reads === 1 ? RegExp.prototype.exec : (input: string) => /^fake:(.+)$/.exec(input);
    },
  });

  expect(dynamicRuleKeys([matcher, () => ({})])).toEqual(null);
  expect(reads).toEqual(0);

  const generator = await createGenerator({
    rules: [[matcher, ([, value]) => ({ color: value })]],
  });

  expect(body(await generator.parseToken("real:red"))).toEqual("color:red;");
  expect(reads).toEqual(1);
});

test("dynamic-rule indexing uses intrinsic RegExp source and flags", async () => {
  const sourceShadow = /^real:(.+)$/;
  Object.defineProperty(sourceShadow, "source", { configurable: true, value: "^fake:(.+)$" });
  const flagsShadow = /^real:(.+)$/i;
  Object.defineProperty(flagsShadow, "flags", { configurable: true, value: "" });

  expect(dynamicRuleKeys([sourceShadow, () => ({})])).toEqual(["real"]);
  expect(dynamicRuleKeys([flagsShadow, () => ({})])).toEqual(null);

  const sourceGenerator = await createGenerator({
    rules: [[sourceShadow, ([, value]) => ({ color: value })]],
  });
  const flagsGenerator = await createGenerator({
    rules: [[flagsShadow, ([, value]) => ({ color: value })]],
  });

  expect(body(await sourceGenerator.parseToken("real:red"))).toEqual("color:red;");
  expect(body(await sourceGenerator.parseToken("fake:red"))).toEqual("");
  expect(body(await flagsGenerator.parseToken("REAL:blue"))).toEqual("color:blue;");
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
