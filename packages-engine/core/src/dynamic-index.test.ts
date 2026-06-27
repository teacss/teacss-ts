import { expect, test } from "bun:test";
import { createGenerator } from "./index";

const body = (utils: { [2]: string }[] | undefined | null) => (utils ?? []).map((u) => u[2]).join("");

// The property-prefix dispatch index (generator.ts `buildDynamicIndex`) must be a
// transparent optimization: every token resolves exactly as a full linear scan
// would. These lock the two code paths and the priority semantics.

test("dynamic-rule index resolves both the prefix bucket and the alternation fallback", async () => {
  const gen = await createGenerator({
    rules: [
      [/^myprop:(.+)$/, ([, v]) => ({ color: v })], // clean `^prop:` → prefix bucket
      [/^(?:a|b)-thing:(.+)$/, ([, v]) => ({ width: v })], // alternation → fallback bucket
    ],
  });

  expect(body(await gen.parseToken("myprop:red"))).toContain("color:red"); // bucket
  expect(body(await gen.parseToken("a-thing:5px"))).toContain("width:5px"); // fallback (alternation)
  expect(body(await gen.parseToken("b-thing:9px"))).toContain("width:9px"); // fallback, other branch
  expect(await gen.parseToken("nomatch:x")).toBeFalsy(); // unknown prefix → fallback only → no match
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
