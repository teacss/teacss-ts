import { describe, expect, it } from "bun:test";
import { createGenerator } from "../src";
import { boundedEditDistance, isTokenShaped, tokenConditionBase } from "../src/utils/unmatched-diagnostics";

const RULES: [string, Record<string, string>][] = [
  ["decoration-line:underline", { "text-decoration-line": "underline" }],
  ["underline-offset:4", { "text-underline-offset": "4px" }],
  ["ali:start", { "align-items": "start" }],
  ["ali:center", { "align-items": "center" }],
  ["overscroll-behavior:contain", { "overscroll-behavior": "contain" }],
  ["overscroll-behavior-inline:contain", { "overscroll-behavior-inline": "contain" }],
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

  it("uses literal-aware condition boundaries and retains declaration importance", () => {
    expect(tokenConditionBase("p:4!@hover")).toEqual("p:4!");
    expect(tokenConditionBase("value:[/*]@*/bad]!@hover")).toEqual("value:[/*]@*/bad]!");
    expect(tokenConditionBase("value:fn(/*)@*/bad)@focus")).toEqual("value:fn(/*)@*/bad)");
    expect(tokenConditionBase('content:["!@"]@hover')).toEqual('content:["!@"]');
  });

  it("diagnoses only prefix:value shapes", () => {
    expect(isTokenShaped("text-decoration-line:underline")).toEqual(true);
    expect(isTokenShaped("overscroll:contain@hover")).toEqual(true);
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
  it("keeps empty static matches silent after variant normalization and cache replay", async () => {
    const generator = await createGenerator({
      rules: [
        ["empty:body", {}],
        ["empty:entries", []],
      ],
      variants: [(matcher) => (matcher.endsWith("!") ? { matcher: matcher.slice(0, -1) } : undefined)],
      unmatched: "error",
    });
    const result = await generator.generate(["empty:body!", "empty:entries!"], { preflights: false });
    expect(result.diagnostics.unmatched).toEqual([]);
    expect([...result.matched]).toEqual([]);
    expect(result.css).toEqual("");
    expect((await generator.generate(["empty:body!"], { preflights: false })).diagnostics.unmatched).toEqual([]);
    expect(await generator.parseToken("empty:body!")).toEqual(undefined);
    expect(generator.getCachedEquivalentTokens("empty:body!")).toEqual(["empty:body!"]);
  });

  it("uses actual rule matching instead of stripping unsupported conditions or importance", async () => {
    const generator = await createGenerator({ rules: [["empty:body", {}]], unmatched: "warn", warn: false });
    const result = await generator.generate(["empty:body@unsupported", "empty:body!"], { preflights: false });
    expect(result.diagnostics.unmatched).toEqual([
      { token: "empty:body@unsupported", suggestions: [] },
      { token: "empty:body!", suggestions: [] },
    ]);
  });

  it("retains empty-match evidence from preprocessing without replaying callbacks", async () => {
    let calls = 0;
    const generator = await createGenerator({
      rules: [["empty:body", {}]],
      preprocess: [
        (token) => {
          calls++;
          return token === "empty:alias" ? "empty:body" : token;
        },
      ],
      unmatched: "warn",
      warn: false,
    });
    expect((await generator.generate(["empty:alias"], { preflights: false })).diagnostics.unmatched).toEqual([]);
    expect((await generator.generate(["empty:alias"], { preflights: false })).diagnostics.unmatched).toEqual([]);
    expect(calls).toEqual(1);
  });

  it("invalidates empty static evidence when configuration changes", async () => {
    const generator = await createGenerator({ rules: [["empty:body", {}]], unmatched: "warn", warn: false });
    expect((await generator.generate(["empty:body"], { preflights: false })).diagnostics.unmatched).toEqual([]);
    await generator.setConfig({ rules: [["empty:body", {}, { internal: true }]], unmatched: "warn", warn: false });
    expect((await generator.generate(["empty:body"], { preflights: false })).diagnostics.unmatched).toEqual([{ token: "empty:body", suggestions: [] }]);
  });

  it("does not suggest internal static values but still diagnoses their direct use", async () => {
    const generator = await createGenerator({
      rules: [
        ["ali:center", { "align-items": "center" }],
        ["ali:central", { "align-items": "center" }, { internal: true }],
        ["private:ready", { display: "block" }, { internal: true }],
      ],
      unmatched: "warn",
      warn: false,
    });
    const result = await generator.generate(["ali:centrall", "private:ready", "private:readi"], { preflights: false });
    expect(result.diagnostics.unmatched).toEqual([
      { token: "ali:centrall", suggestions: ["ali:center"] },
      { token: "private:ready", suggestions: [] },
      { token: "private:readi", suggestions: [] },
    ]);
  });

  it("does not suggest internal dynamic prefixes or prevent shortcuts from using them", async () => {
    const generator = await createGenerator({
      rules: [[/^secret:(.+)$/, () => ({ display: "block" }), { internal: true, prefix: "x-" }]],
      shortcuts: { panel: "x-secret:yes" },
      unmatched: "warn",
      warn: false,
    });
    const result = await generator.generate(["x-secrett:yes", "x-secret:yes", "panel"], { preflights: false });
    expect([...result.matched]).toEqual(["panel"]);
    expect(result.diagnostics.unmatched).toEqual([{ token: "x-secret:yes", suggestions: [] }]);
    expect(result.css.includes("display:block")).toEqual(true);
  });

  it("indexes the first property segment when a configured prefix contains a colon", async () => {
    const generator = await createGenerator({
      rules: [[/^spacing:(.+)$/, ([, value]) => ({ padding: value }), { prefix: "themed:" }]],
      unmatched: "warn",
      warn: false,
    });
    const result = await generator.generate(["themed:spacing:4px", "themedx:spacing:4px"], { preflights: false });
    expect([...result.matched]).toEqual(["themed:spacing:4px"]);
    expect(result.diagnostics.unmatched).toEqual([{ token: "themedx:spacing:4px", suggestions: ["themed:spacing:4px"] }]);
  });

  it("keeps preset prefixes in dynamic-rule diagnostics and typo suggestions", async () => {
    const generator = await createGenerator({
      presets: [{ name: "prefixed", prefix: "x-", rules: [[/^spacing:(.+)$/, ([, value]) => (value === "bad" ? undefined : { padding: value })]] }],
      unmatched: "warn",
      warn: false,
    });
    const result = await generator.generate(["x-spacing:bad", "x-spcing:4", "spacing:4"], { preflights: false });
    expect(result.diagnostics.unmatched).toEqual([
      { token: "x-spacing:bad", suggestions: [] },
      { token: "x-spcing:4", suggestions: ["x-spacing:4"] },
      { token: "spacing:4", suggestions: ["x-spacing:4"] },
    ]);
  });

  it("strips each applicable prefix before probing alternation matchers", async () => {
    const generator = await createGenerator({
      rules: [[/^(?:tone|paint):(.+)$/, () => undefined, { prefix: ["x", "xy"] }]],
      unmatched: "warn",
      warn: false,
    });
    expect((await generator.generate(["xtone:bad", "xypaint:bad", "tone:bad"], { preflights: false })).diagnostics.unmatched).toEqual([
      { token: "xtone:bad", suggestions: [] },
      { token: "xypaint:bad", suggestions: [] },
    ]);
  });

  it("indexes all configured prefixes including an explicit empty prefix", async () => {
    const generator = await createGenerator({
      rules: [[/^spacing:(.+)$/, () => undefined, { prefix: ["", "x-", "y-"] }]],
      unmatched: "warn",
      warn: false,
    });
    const result = await generator.generate(["spacing:bad", "x-spacing:bad", "y-spacing:bad"], { preflights: false });
    expect(result.diagnostics.unmatched).toEqual([
      { token: "spacing:bad", suggestions: [] },
      { token: "x-spacing:bad", suggestions: [] },
      { token: "y-spacing:bad", suggestions: [] },
    ]);
  });

  it("keeps the written conditions in spelling suggestions", async () => {
    const generator = await createGenerator({
      rules: RULES,
      variants: [(matcher) => (matcher.endsWith("@hover") ? { matcher: matcher.slice(0, -"@hover".length), selector: (s) => `${s}:hover` } : undefined)],
      unmatched: "warn",
      warn: false,
    });
    const result = await generator.generate(["ali:centerr@hover"], { preflights: false });
    expect(result.diagnostics.unmatched).toEqual([{ token: "ali:centerr@hover", suggestions: ["ali:center@hover"] }]);
  });

  it("offers only suggestions that compile", async () => {
    const generator = await createGenerator({
      rules: [...RULES, [/^spacing:(.+)$/, ([, value]) => (value === "bad" ? undefined : { padding: value })]],
      unmatched: "warn",
      warn: false,
    });
    const result = await generator.generate(["spcing:bad", "spcing:4", "ali:centerr@unsupported"], { preflights: false });
    expect(result.diagnostics.unmatched).toEqual([
      { token: "spcing:bad", suggestions: [] },
      { token: "spcing:4", suggestions: ["spacing:4"] },
      { token: "ali:centerr@unsupported", suggestions: [] },
    ]);
  });

  it("diagnoses rejected values with frozen global and sticky rule matchers", async () => {
    const generator = await createGenerator({
      rules: [
        [Object.freeze(/^tone:(.+)$/g), () => undefined],
        [Object.freeze(/^space:(.+)$/y), () => undefined],
      ],
      unmatched: "warn",
      warn: false,
    });
    const result = await generator.generate(["tone:invalid", "space:invalid"], { preflights: false });
    expect(result.diagnostics.unmatched).toEqual([
      { token: "tone:invalid", suggestions: [] },
      { token: "space:invalid", suggestions: [] },
    ]);
  });

  it("leaves stateful matchers reset after repeated diagnostic probes", async () => {
    const matcher = /^(?:tone|paint):(.+)$/g;
    const generator = await createGenerator({ rules: [[matcher, () => undefined]], unmatched: "warn", warn: false });
    const first = await generator.generate(["tone:invalid"], { preflights: false });
    expect(first.diagnostics.unmatched).toEqual([{ token: "tone:invalid", suggestions: [] }]);
    expect(matcher.lastIndex).toEqual(0);
    const second = await generator.generate(["paint:invalid"], { preflights: false });
    expect(second.diagnostics.unmatched).toEqual([{ token: "paint:invalid", suggestions: [] }]);
    expect(matcher.lastIndex).toEqual(0);
  });

  it("uses the same custom exec semantics for frozen matchers in matching and diagnostics", async () => {
    const matcher = /^never$/g;
    Object.defineProperty(matcher, "exec", { value: (input: string) => /^tone:(.+)$/.exec(input) });
    Object.freeze(matcher);
    const generator = await createGenerator({ rules: [[matcher, () => undefined]], unmatched: "warn", warn: false });
    expect((await generator.generate(["tone:invalid"], { preflights: false })).diagnostics.unmatched).toEqual([{ token: "tone:invalid", suggestions: [] }]);
  });

  it("derives diagnostic prefixes from intrinsic regex source and flags", async () => {
    const matcher = /^spacing:(.+)$/;
    Object.defineProperty(matcher, "source", { value: "^injected:(.+)$" });
    Object.defineProperty(matcher, "flags", {
      get: () => {
        throw new Error("shadow flags must not be read");
      },
    });
    const generator = await createGenerator({ rules: [[matcher, ([, value]) => ({ padding: value })]], unmatched: "warn", warn: false });
    expect((await generator.generate(["spcing:4"], { preflights: false })).diagnostics.unmatched).toEqual([{ token: "spcing:4", suggestions: ["spacing:4"] }]);
  });

  it("reports unmatched token-shaped candidates with near-miss suggestions", async () => {
    const generator = await createGenerator({ rules: RULES, unmatched: "warn", warn: false });
    const result = await generator.generate(["text-decoration-line:underline", "text-underline-offset:4", "ali:flex-start", "overscroll:contain", "h:0", "card", "active"], { preflights: false });

    const byToken = new Map(result.diagnostics.unmatched.map((entry) => [entry.token, entry.suggestions]));
    expect([...byToken.keys()].sort()).toEqual(["ali:flex-start", "overscroll:contain", "text-decoration-line:underline", "text-underline-offset:4"]);
    expect(byToken.get("text-decoration-line:underline")?.[0]).toEqual("decoration-line:underline");
    expect(byToken.get("text-underline-offset:4")?.[0]).toEqual("underline-offset:4");
    expect(byToken.get("ali:flex-start")?.[0]).toEqual("ali:start");
    expect(byToken.get("overscroll:contain")?.[0]).toEqual("overscroll-behavior:contain");
    expect(byToken.get("overscroll:contain")).toContain("overscroll-behavior-inline:contain");
  });

  it("reports a rejected value however the rule spells its prefix", async () => {
    // The prefix index reads only literal `^prefix:` matchers, so a prefix
    // written as an alternation was "unknown" to the diagnostic and its bad
    // values passed silently — whether a typo got reported depended on how the
    // rule happened to spell its matcher.
    const generator = await createGenerator({
      rules: [
        [/^(?:w|min-w|max-w):(.+)$/, ([, value]) => (value === "0" ? { width: value } : undefined)],
        [/^rd:(.+)$/, ([, value]) => (value === "0" ? { "border-radius": value } : undefined)],
      ],
      unmatched: "warn",
      warn: false,
    });
    const result = await generator.generate(["w:min-content", "min-w:huge", "rd:full", "top:0"], { preflights: false });

    const tokens = result.diagnostics.unmatched.map((entry) => entry.token).sort();
    // `top:0` matches no rule pattern at all, so it stays under the
    // unknown-prefix near-miss policy rather than being reported outright.
    expect(tokens).toEqual(["min-w:huge", "rd:full", "w:min-content"]);
  });

  it("keeps diagnostics off the warning path by default and excludes blocklisted tokens", async () => {
    const generator = await createGenerator({ rules: RULES, blocklist: ["ali:blocked"], unmatched: "warn", warn: false });
    const result = await generator.generate(["ali:blocked", "ali:startt"], { preflights: false });

    expect(result.diagnostics.unmatched.map((entry) => entry.token)).toEqual(["ali:startt"]);
  });

  it("stays silent and collects nothing under the default off mode", async () => {
    const generator = await createGenerator({ rules: RULES });
    const result = await generator.generate(["text-decoration-line:underline", "ali:flex-start"], { preflights: false });

    expect(result.diagnostics.unmatched).toEqual([]);
  });

  it("never diagnoses import specifiers, URLs, or unrelated word:word noise", async () => {
    const generator = await createGenerator({ rules: RULES, unmatched: "warn", warn: false });
    const result = await generator.generate(["node:fs", "bun:test", "https://example.com/docs", "a:1", "fix:later", "mailto:hi@example.com"], { preflights: false });

    expect(result.diagnostics.unmatched).toEqual([]);
  });

  it("stays silent on word:word noise against a vocabulary large enough to neighbour it", async () => {
    // The toy RULES above cannot catch this: a real preset declares ~1000
    // prefixes, and at edit distance 2 every short English word lands next to
    // one — `use`→`rule`, `fix`→`flex`, `let`→`flex` — while four aligned
    // letters make `word`, `name`, `type`, and `state` affixes of real names.
    const vocabulary: [string, Record<string, string>][] = [
      ["rule:a", { a: "1" }],
      ["flex:a", { a: "1" }],
      ["vis:a", { a: "1" }],
      ["pos:a", { a: "1" }],
      ["rd:a", { a: "1" }],
      ["word-spacing:a", { a: "1" }],
      ["word-break:a", { a: "1" }],
      ["anchor-name:a", { a: "1" }],
      ["mask-type:a", { a: "1" }],
      ["bookmark-state:a", { a: "1" }],
      ["font-language-override:a", { a: "1" }],
    ];
    const generator = await createGenerator({ rules: vocabulary, unmatched: "warn", warn: false });
    const noise = ["word:word", "fix:later", "use:action", "type:string", "name:value", "state:open", "role:button", "lang:en", "let:item", "top:left"];
    const result = await generator.generate(noise, { preflights: false });

    expect(result.diagnostics.unmatched).toEqual([]);
  });

  it("still diagnoses a real typo and a segment-aligned near-miss", async () => {
    const vocabulary: [string, Record<string, string>][] = [
      ["justify-content:center", { "justify-content": "center" }],
      ["overscroll-behavior:contain", { "overscroll-behavior": "contain" }],
      ["text-decoration-line:underline", { "text-decoration-line": "underline" }],
    ];
    const generator = await createGenerator({ rules: vocabulary, unmatched: "warn", warn: false });
    const result = await generator.generate(["justify-contnt:center", "overscroll:contain", "decoration-line:underline"], { preflights: false });
    const byToken = new Map(result.diagnostics.unmatched.map((entry) => [entry.token, entry.suggestions]));

    expect(byToken.get("justify-contnt:center")?.[0]).toEqual("justify-content:center");
    expect(byToken.get("overscroll:contain")?.[0]).toEqual("overscroll-behavior:contain");
    expect(byToken.get("decoration-line:underline")?.[0]).toEqual("text-decoration-line:underline");
  });

  it("does not diagnose a token whose exact static rule matched but emitted nothing, and never suggests the token itself", async () => {
    const generator = await createGenerator({ rules: [...RULES, ["empty:body", {}] as [string, Record<string, string>]], unmatched: "warn", warn: false });
    const result = await generator.generate(["empty:body"], { preflights: false });

    expect(result.diagnostics.unmatched).toEqual([]);
  });

  it("refreshes suggestions after an in-place rule change on a mutable config", async () => {
    const generator = await createGenerator({ warn: false });
    await generator.setConfig({ rules: [["ali:start", { "align-items": "start" }]], unmatched: "warn", warn: false });
    expect((await generator.generate(["ali:startt"], { preflights: false })).diagnostics.unmatched[0]?.suggestions).toEqual(["ali:start"]);

    const mutableRules = generator.config.rules as unknown as [string, Record<string, string>][];
    mutableRules.splice(0, mutableRules.length);
    mutableRules.push(["ali:center", { "align-items": "center" }]);
    const refreshed = await generator.generate(["ali:centerr"], { preflights: false });
    expect(refreshed.diagnostics.unmatched[0]?.suggestions).toEqual(["ali:center"]);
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

  it("expands a group nested in a group body, keeping both condition chains", async () => {
    const generator = await createGenerator({
      rules: RULES,
      variants: [
        (matcher) => (matcher.endsWith("@[&::details-content]") ? { matcher: matcher.slice(0, -"@[&::details-content]".length), selector: (s) => `${s}::details-content` } : undefined),
        (matcher) => (matcher.endsWith("@[&:hover]") ? { matcher: matcher.slice(0, -"@[&:hover]".length), selector: (s) => `${s}:hover` } : undefined),
      ],
    });
    const result = await generator.generate(["{h:0;{overflow:hidden}@[&:hover]}@[&::details-content]"], { preflights: false, minify: true });

    expect([...result.matched].sort()).toEqual(["h:0@[&::details-content]", "overflow:hidden@[&:hover]@[&::details-content]"]);
    expect(result.diagnostics.unmatched).toEqual([]);
  });

  it("keeps plain tokens and counted inputs intact", async () => {
    const generator = await createGenerator({ rules: RULES });
    const result = await generator.generate(["h:0", "overflow:hidden"], { preflights: false, minify: true });
    expect([...result.matched].sort()).toEqual(["h:0", "overflow:hidden"]);
  });
});

describe("a rule that throws while diagnostics probe it", () => {
  const boom = (bad: string): [RegExp, (match: string[]) => Record<string, string>] => [
    /^boom:(.+)$/,
    ([, value]) => {
      if (value === bad) throw new Error("boom");
      return { color: value };
    },
  ];
  const rules = (bad: string) => [boom(bad), ["p:4", { padding: "1rem" }] as [string, Record<string, string>]];

  it("skips the prefix it would have named a property for", async () => {
    const generator = await createGenerator({ rules: rules("inherit"), unmatched: "warn", warn: false });
    const result = await generator.generate(["p:4", "nopeee:zzz"], { preflights: false });
    expect(result.css).toContain("padding:1rem");
    expect(result.diagnostics.unmatched).toEqual([]);
  });

  it("drops the suggestion it would have compiled", async () => {
    const throwing: [RegExp, (match: string[]) => Record<string, string>] = [
      /^boomer:(.+)$/,
      () => {
        throw new Error("boom");
      },
    ];
    const generator = await createGenerator({ rules: [throwing, ["p:4", { padding: "1rem" }]], unmatched: "warn", warn: false });
    const result = await generator.generate(["p:4", "boomerr:zzz"], { preflights: false });
    expect(result.css).toContain("padding:1rem");
    expect(result.diagnostics.unmatched).toEqual([{ token: "boomerr:zzz", suggestions: [] }]);
  });

  it("still rejects for a token the input asked for", async () => {
    const generator = await createGenerator({ rules: rules("inherit"), unmatched: "warn", warn: false });
    await expect(generator.generate(["boom:inherit"], { preflights: false })).rejects.toThrow("boom");
  });

  it("still rejects when the input stopped being current during the probe", async () => {
    let current = true;
    const stale: [RegExp, (match: string[]) => Record<string, string>] = [
      /^stale:(.+)$/,
      ([, value]) => {
        if (value === "inherit") {
          current = false;
          throw new Error("boom");
        }
        return { color: value };
      },
    ];
    const generator = await createGenerator({ rules: [stale], unmatched: "warn", warn: false });
    await expect(generator.generate(["nopeee:zzz"], { preflights: false, isInputCurrent: () => current })).rejects.toThrow("no longer current");
  });
});
