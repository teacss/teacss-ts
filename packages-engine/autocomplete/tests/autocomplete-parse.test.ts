import { describe, expect, it } from "bun:test";
import { parseAutocomplete } from "@teacss/autocomplete";
import { getFuzzyCandidates, selectBoundedFuzzyCandidates, suggestAutocompletePrefix, suggestAutocompleteStrictPrefix } from "../src/parse";

describe("autocomplete-parse", () => {
  it("reports unknown hyphenated shorthand placeholders", () => {
    const parsed = parseAutocomplete("sample:<missing-value>");

    expect(parsed.errors.map((error) => error.message)).toEqual(["Unknown template shorthand: <missing-value>"]);
  });

  it("expands a group nested inside an alternation", () => {
    // Nesting is not authored: shorthands are substituted first, so
    // `(<num>|auto)` becomes `((0|1|…|36)|auto)` before groups are scanned.
    const shorthand = parseAutocomplete("mm:(<num>|auto)");
    expect(shorthand.errors).toEqual([]);
    expect(shorthand.suggest("mm:")).toEqual(["mm:0", "mm:1", "mm:2", "mm:3", "mm:4", "mm:5", "mm:6", "mm:8", "mm:10", "mm:12", "mm:24", "mm:36", "mm:auto"]);
    expect(shorthand.suggest("mm:a")).toEqual(["mm:auto"]);

    const nested = parseAutocomplete("((x|y)|z)");
    expect(nested.parts).toEqual([{ type: "group", values: ["x", "y", "z"] }]);

    const wrapped = parseAutocomplete("((a|b))");
    expect(wrapped.parts).toEqual([{ type: "group", values: ["a", "b"] }]);

    const inner = parseAutocomplete("outer(inner(a|b))");
    expect(inner.suggest("outer")).toEqual(["outerinnera", "outerinnerb"]);
  });

  it("keeps parentheses without an alternation literal", () => {
    const parsed = parseAutocomplete("w:calc(1px)");
    expect(parsed.errors).toEqual([]);
    expect(parsed.suggest("w:")).toEqual(["w:calc(1px)"]);
  });

  it("leaves an unbalanced group as static text", () => {
    const parsed = parseAutocomplete("mm:(a|b");
    expect(parsed.errors).toEqual([]);
    expect(parsed.suggest("mm:")).toEqual(["mm:(a|b"]);
  });

  it("rejects a theme path whose final segment is not a keyed object", () => {
    const theme = { colors: { white: "#fff", red: { 100: "a" } }, fonts: { sans: ["Inter", "ui-sans"] } };

    const stringLeaf = parseAutocomplete("bg-$colors.white", theme);
    expect(stringLeaf.errors.map((error) => error.message)).toEqual(["Invalid theme path: colors.white"]);
    expect(stringLeaf.suggest("bg-", "prefix")).toEqual([]);

    const arrayLeaf = parseAutocomplete("f-$fonts.sans", theme);
    expect(arrayLeaf.errors.map((error) => error.message)).toEqual(["Invalid theme path: fonts.sans"]);
    expect(arrayLeaf.suggest("f-", "prefix")).toEqual([]);

    const objectLeaf = parseAutocomplete("bg-$colors.red", theme);
    expect(objectLeaf.errors).toEqual([]);
    expect(objectLeaf.suggest("bg-", "prefix")).toEqual(["bg-100"]);
  });

  it("keeps CSS function parentheses literal when they are not an alternative group", () => {
    const parsed = parseAutocomplete("marker-start:url(#arrow)");

    expect(parsed.suggest("marker-start:")).toEqual(["marker-start:url(#arrow)"]);
  });

  it("keeps suggesting a hyphenated group value as typing continues", () => {
    const parsed = parseAutocomplete("font-stretch:(normal|semi-condensed|ultra-condensed)");

    expect(parsed.suggest("font-stretch:semi-c")).toEqual(["font-stretch:semi-condensed"]);
  });

  it("prefers a longer normalized group candidate over its prefix", () => {
    const parsed = parseAutocomplete("g-to:(top|bottom|left|right|top-left|top-right)");

    expect(parsed.suggest("g-to:top-")).toEqual(["g-to:top-left", "g-to:top-right"]);
    expect(parsed.suggest("g-to:top-l")).toEqual(["g-to:top-left"]);
    expect(parsed.suggest("g-to:topl")).toEqual(["g-to:top-left"]);
    expect(parsed.suggest("gto:topl")).toEqual(["g-to:top-left"]);
    expect(parsed.suggest("g-to:top-left")).toEqual(["g-to:top-left"]);
  });

  it("keeps a shorter group branch when it completes through the next static part", () => {
    const parsed = parseAutocomplete("(a|a-b)-b");

    expect(parsed.suggest("a-b")).toEqual(["a-b", "a-b-b"]);
  });

  it("keeps bounded raw-prefix branches across adjacent dynamic parts", () => {
    const adjacentGroups = parseAutocomplete("(a|ab)(b|c)");
    const emptyMiddleChoice = parseAutocomplete("(a|ab|b)(|-x|x)(c|cd)");
    const hyphenatedAdjacentGroups = parseAutocomplete("x-(a|ab)(b|c)");
    const hyphenatedEmptyMiddleChoice = parseAutocomplete("x-(a|ab|b)(|-x|x)(c|cd)");

    expect(adjacentGroups.suggest("ab")).toEqual(["ab", "abb", "abc"]);
    expect(emptyMiddleChoice.suggest("ac")).toEqual(["ac", "acd"]);
    expect(hyphenatedAdjacentGroups.suggest("xab")).toEqual(["x-ab", "x-abb", "x-abc"]);
    expect(hyphenatedEmptyMiddleChoice.suggest("xac")).toEqual(["x-ac", "x-acd"]);
  });

  it("keeps complete shorter branches when a longer adjacent-group value is partial", () => {
    const distinctChoices = parseAutocomplete("(foo|foobar|bar)(b|c)");
    const sharedCompletion = parseAutocomplete("(foo|foobar)(|bar)");

    expect(distinctChoices.suggest("foob")).toEqual(["foob", "foobarb", "foobarc"]);
    expect(sharedCompletion.suggest("foob")?.includes("foobar")).toEqual(true);
    expect(sharedCompletion.suggest("fooba")?.includes("foobar")).toEqual(true);
  });

  it("uses the earliest last-axis path when combinations deduplicate", () => {
    const parsed = parseAutocomplete("(a|ab|)(a-b|ab|-b)");

    expect(parsed.suggest("a")).toEqual(["aa-b", "aba-b", "a-b", "aab", "abab", "ab", "ab-b"]);
    expect(
      suggestAutocompletePrefix(parsed, "a", {
        maxAttempts: 100,
        maxCandidateLength: 100,
        maxCandidates: 100,
        maxCharacters: 1_000,
        maxScans: 100,
      }).attempts,
    ).toEqual(7);
  });

  it("spends no scans on children a partial theme root cannot add", () => {
    const children = Object.fromEntries(Array.from({ length: 50 }, (_, index) => [`s${index}`, index]));
    const parsed = parseAutocomplete("x-$values", { values: { alpha: children, beta: children, gamma: children } });
    const result = suggestAutocompleteStrictPrefix(parsed, "x-", { maxAttempts: 100, maxCandidateLength: 100, maxCandidates: 100, maxCharacters: 1_000, maxScans: 6 });

    expect(result.suggestions).toEqual(["x-alpha", "x-beta", "x-gamma"]);
    expect(result.truncated).toEqual(false);
  });

  it("keeps empty and shorter group branches at dynamic boundaries", () => {
    const emptyBranch = parseAutocomplete("(|-x|x)(-4|4)");
    const emptySymbolBranch = parseAutocomplete("(|a|ab|b)(|-x|x|b)");
    const shorterBranch = parseAutocomplete("(red|red-dark)(-4|4)");

    expect(emptyBranch.suggest("-")?.includes("-4")).toEqual(true);
    expect(emptySymbolBranch.suggest("-")?.includes("-x")).toEqual(true);
    expect(shorterBranch.suggest("red-")?.includes("red-4")).toEqual(true);
  });

  it("completes every template part for empty prefix input", () => {
    const parsed = parseAutocomplete("(a|b)(c|d)");

    expect(parsed.suggest("")).toEqual(["ac", "bc", "ad", "bd"]);
  });

  it("keeps source order for an empty fuzzy query", () => {
    const parsed = parseAutocomplete("(longer|x|mid)");

    expect(parsed.suggest("", "fuzzy")).toEqual(["longer", "x", "mid"]);
  });

  it("does not merge hyphen-normalized prefix recovery that fails the fuzzy query", () => {
    const parsed = parseAutocomplete("(b|a-b)");

    expect(parsed.suggest("-b", "fuzzy")).toEqual(["a-b"]);
  });

  it("caps non-empty fuzzy source scans by maxAttempts", () => {
    let visits = 0;
    function* candidates() {
      for (let index = 0; index < 100; index++) {
        visits++;
        yield index === 99 ? "needle" : `noise-${index}`;
      }
    }

    expect(
      selectBoundedFuzzyCandidates(candidates(), "needle", {
        maxAttempts: 10,
        maxCandidateLength: 100,
        maxCandidates: 10,
        maxCharacters: 1_000,
      }),
    ).toEqual([]);
    expect(visits).toEqual(10);
  });

  it("caps fuzzy source scans by total candidate characters", () => {
    const candidateLength = 3_999;
    let visits = 0;
    function* candidates() {
      for (let index = 0; index < 100; index++) {
        visits++;
        yield `${index.toString(36).padStart(4, "0")}${"a".repeat(candidateLength - 4)}`;
      }
    }

    expect(
      selectBoundedFuzzyCandidates(candidates(), "zzz", {
        maxAttempts: 100,
        maxCandidateLength: 4_096,
        maxCandidates: 10,
        maxCharacters: 1_000,
        maxScannedCharacters: candidateLength * 2,
      }),
    ).toEqual([]);
    expect(visits).toEqual(2);
  });

  it("skips candidates that cannot fit the remaining fuzzy character budget", () => {
    const budget = {
      maxAttempts: 2,
      maxCandidateLength: 10,
      maxCandidates: 10,
      maxCharacters: 100,
      maxScannedCharacters: 3,
    };

    expect(selectBoundedFuzzyCandidates(["abcd", "x"], "x", budget)).toEqual(["x"]);
    expect(selectBoundedFuzzyCandidates(["abcd", "x"], "", budget)).toEqual(["x"]);
  });

  it("does not charge duplicate candidates against the fuzzy character budget", () => {
    const budget = {
      maxAttempts: 3,
      maxCandidateLength: 10,
      maxCandidates: 10,
      maxCharacters: 100,
      maxScannedCharacters: 8,
    };

    expect(selectBoundedFuzzyCandidates(["abcd", "abcd", "x"], "x", budget)).toEqual(["x"]);
    expect(selectBoundedFuzzyCandidates(["abcd", "abcd", "x"], "", budget)).toEqual(["abcd", "x"]);
  });

  it("does not scan fuzzy candidates when the normalized query cannot fit", () => {
    let visits = 0;
    function* candidates() {
      visits++;
      yield "candidate";
    }

    expect(
      selectBoundedFuzzyCandidates(candidates(), "x".repeat(101), {
        maxAttempts: 10,
        maxCandidateLength: 100,
        maxCandidates: 10,
        maxCharacters: 1_000,
      }),
    ).toEqual([]);
    expect(visits).toEqual(0);
  });

  it("reports and shares prefix scan budgets without charging static parts", () => {
    const parsed = parseAutocomplete("x:(noise|target)");
    const limits = {
      maxAttempts: 1,
      maxCandidateLength: 100,
      maxCandidates: 1,
      maxCharacters: 100,
    };

    expect(suggestAutocompletePrefix(parsed, "target", { ...limits, maxScans: 1 })).toEqual({
      suggestions: [],
      attempts: 0,
      candidates: 0,
      characters: 0,
      scans: 1,
      truncated: true,
    });
    expect(suggestAutocompletePrefix(parsed, "target", { ...limits, maxScans: 2 })).toEqual({
      suggestions: ["x:target"],
      attempts: 1,
      candidates: 1,
      characters: 8,
      scans: 2,
      truncated: false,
    });

    const normalized = parseAutocomplete("x:(v-0|other)");
    expect(suggestAutocompletePrefix(normalized, "x:v0", { ...limits, maxScans: 1 }).suggestions).toEqual(["x:v-0"]);
  });

  it("rejects overlong normalized prefixes before scanning dynamic choices", () => {
    const limits = {
      maxAttempts: 10,
      maxCandidateLength: 4,
      maxCandidates: 10,
      maxCharacters: 100,
      maxScans: 10,
    };
    const expected = {
      suggestions: [],
      attempts: 0,
      candidates: 0,
      characters: 0,
      scans: 0,
      truncated: false,
    };
    const singleTheme = parseAutocomplete("x-$values", { values: { alpha: 1, beta: 2 } });
    const generic = parseAutocomplete("x:(alpha|beta)(one|two)");

    expect(suggestAutocompletePrefix(singleTheme, "xaaaa", limits)).toEqual(expected);
    expect(suggestAutocompletePrefix(generic, "xaaaa", limits)).toEqual(expected);
  });

  it("keeps strict prefix discovery separate from fuzzy leading-static recovery", () => {
    const parsed = parseAutocomplete("x-(alpha|beta)");

    expect(suggestAutocompletePrefix(parsed, "a").suggestions).toEqual(["x-alpha"]);
    expect(suggestAutocompleteStrictPrefix(parsed, "a").suggestions).toEqual([]);
  });

  it("reports fuzzy candidate scans on complete and early returns", () => {
    const parsed = parseAutocomplete("(noise|target)");
    const limits = {
      maxAttempts: 1,
      maxCandidateLength: 100,
      maxCandidates: 1,
      maxCharacters: 100,
    };

    expect(getFuzzyCandidates(parsed.parts, { ...limits, maxScans: 1 })).toEqual({
      candidates: ["noise"],
      truncated: true,
      attempts: 1,
      scans: 1,
    });
    expect(getFuzzyCandidates(parsed.parts, { ...limits, maxScans: 0 })).toEqual({
      candidates: [],
      truncated: true,
      attempts: 0,
      scans: 0,
    });
  });

  it("finds a viable value for every part within the shared fuzzy character budget", () => {
    const parsed = parseAutocomplete("(xxxx|a)(b|c)");

    expect(
      getFuzzyCandidates(parsed.parts, {
        maxAttempts: 10,
        maxCandidateLength: 100,
        maxCandidates: 10,
        maxCharacters: 4,
        maxScans: 100,
        maxScannedCharacters: 100,
      }).candidates,
    ).toEqual(["ab", "ac"]);
  });

  it("only returns candidates that complete every dynamic part", () => {
    const parsed = parseAutocomplete("(a|b)$values$values", {
      values: { x: 1 },
    });

    expect(parsed.suggest("a")).toEqual(["axx"]);
    expect(parsed.suggest("a", "fuzzy")).toEqual(["axx"]);
  });

  it("keeps exact candidates across adjacent theme parts", () => {
    const parsed = parseAutocomplete("$one$two", {
      one: { a: 1, ab: 2 },
      two: { b: 1, c: 2 },
    });

    expect(parsed.suggest("ab")).toEqual(["ab", "abb", "abc"]);
  });

  it("keeps negative and positive group values distinct", () => {
    const parsed = parseAutocomplete("(grid-column|grid-row):(-4|4)");
    const prefixed = parseAutocomplete("x-(-4|4)");

    expect(parsed.suggest("grid-column:4")).toEqual(["grid-column:4"]);
    expect(parsed.suggest("grid-column:-4")).toEqual(["grid-column:-4"]);
    expect(parsed.suggest("grid-column:-")).toEqual(["grid-column:-4"]);
    expect(prefixed.suggest("x-4")).toEqual(["x-4"]);
    expect(prefixed.suggest("x--4")).toEqual(["x--4"]);
  });

  it("does not leak a partially typed static hyphen into the next group", () => {
    const parsed = parseAutocomplete("x--(-4|4)");

    expect(parsed.suggest("x-")).toEqual(["x---4", "x--4"]);
  });

  it("prefers a longer normalized theme key over its prefix", () => {
    const parsed = parseAutocomplete("text-$colors", {
      colors: {
        red: "red",
        "red-dark": "darkred",
      },
    });

    expect(parsed.suggest("text-red-")).toEqual(["text-red-dark"]);
    expect(parsed.suggest("text-red-d")).toEqual(["text-red-dark"]);
    expect(parsed.suggest("text-red-dark")).toEqual(["text-red-dark"]);
  });

  it("does not descend through inherited keys in a union theme", () => {
    const inheritedTheme = Object.create({ shared: { inherited: "bad" } });
    const parsed = parseAutocomplete("x-$a|b", {
      a: { shared: { own: "good" } },
      b: inheritedTheme,
    });

    expect(parsed.suggest("x-shared-")).toEqual(["x-shared-own"]);
  });

  it("preserves both leaf and subtree meanings for a union theme key", () => {
    const parsed = parseAutocomplete("x-$a|b", {
      a: { shared: "leaf" },
      b: { shared: { nested: "branch" } },
    });
    const withDefault = parseAutocomplete("x-$values", {
      values: { shared: { DEFAULT: "leaf", nested: "branch" } },
    });

    expect(parsed.suggest("x-shared")).toEqual(["x-shared", "x-shared-nested"]);
    expect(parsed.suggest("xshared")).toEqual(["x-shared", "x-shared-nested"]);
    expect(withDefault.suggest("x-shared")).toEqual(["x-shared", "x-shared-nested"]);
    expect(withDefault.suggest("shr", "fuzzy")).toEqual(["x-shared", "x-shared-nested"]);
  });

  it("preserves static -DEFAULT text while omitting a theme DEFAULT leaf suffix", () => {
    const parsed = parseAutocomplete("x-DEFAULT-$values", {
      values: { alpha: { DEFAULT: "base", 100: "light" } },
    });

    expect(getFuzzyCandidates(parsed.parts).candidates).toEqual(["x-DEFAULT-alpha", "x-DEFAULT-alpha-100"]);
    expect(parsed.suggest("defaultalpha", "fuzzy")).toEqual(["x-DEFAULT-alpha", "x-DEFAULT-alpha-100"]);
  });

  it("skips nested single-theme scans for incompatible static prefixes", () => {
    let nestedKeyScans = 0;
    const trackKeys = <T extends object>(value: T) =>
      new Proxy(value, {
        ownKeys(target) {
          nestedKeyScans++;
          return Reflect.ownKeys(target);
        },
      });
    const values = {
      primary: trackKeys({ DEFAULT: "primary", 100: "light", 900: "dark" }),
      secondary: trackKeys({ 500: "middle" }),
    };
    const parsed = parseAutocomplete("color:$values", { values });

    expect(parsed.suggest("margin")).toEqual([]);
    expect(nestedKeyScans).toEqual(0);
    expect(parsed.suggest("color:p")).toEqual(["color:primary"]);
    const scansAfterCompatibleQuery = nestedKeyScans;
    expect(parsed.suggest("padding")).toEqual([]);
    expect(nestedKeyScans).toEqual(scansAfterCompatibleQuery);
  });

  it("skips single-theme scans when the static prefix exceeds the candidate limit", () => {
    let scans = 0;
    const values = new Proxy(
      { target: "target" },
      {
        ownKeys(target) {
          scans++;
          return Reflect.ownKeys(target);
        },
      },
    );
    const staticPrefix = "x".repeat(5_000);
    const parsed = parseAutocomplete(`${staticPrefix}$values`, { values });
    const input = `${staticPrefix}target`;

    expect(
      suggestAutocompletePrefix(parsed, input, {
        maxAttempts: 50_000,
        maxCandidateLength: 4_096,
        maxCandidates: 50_000,
        maxCharacters: 2_000_000,
      }).suggestions,
    ).toEqual([]);
    expect(parsed.suggest(input, "fuzzy")).toEqual([]);
    expect(scans).toEqual(0);
  });

  it("observes live single-theme structure changes through public parts", () => {
    const values: Record<string, unknown> = {
      alpha: { 100: "light" },
      beta: { 100: "light" },
    };
    const parsed = parseAutocomplete("color:$values", { values });
    const liveValues = parsed.parts.find((part) => part.type === "theme")!.objects[0];

    expect(parsed.suggest("color:alpha-")).toEqual(["color:alpha-100"]);
    liveValues.gamma = { 500: "middle" };
    expect(parsed.suggest("color:gamma-")).toEqual(parseAutocomplete("color:$values", { values: liveValues }).suggest("color:gamma-"));

    delete liveValues.alpha;
    expect(parsed.suggest("color:alpha-")).toEqual(parseAutocomplete("color:$values", { values: liveValues }).suggest("color:alpha-"));

    (liveValues.beta as Record<string, unknown>)[900] = "dark";
    expect(parsed.suggest("color:beta-")).toEqual(parseAutocomplete("color:$values", { values: liveValues }).suggest("color:beta-"));
  });

  it("observes live group and multi-theme changes through public parts", () => {
    const grouped = parseAutocomplete("prefix-(a|b)");
    expect(grouped.suggest("prefix-a")).toEqual(["prefix-a"]);
    const staticPart = grouped.parts.find((part) => part.type === "static")!;
    const groupPart = grouped.parts.find((part) => part.type === "group")!;
    staticPart.value = "updated-";
    groupPart.values.push("c");
    expect(grouped.suggest("updated-c")).toEqual(["updated-c"]);

    const themed = parseAutocomplete("$left:$right", {
      left: { a: "a" },
      right: { x: "x" },
    });
    expect(themed.suggest("a:x")).toEqual(["a:x"]);
    const themeParts = themed.parts.filter((part) => part.type === "theme");
    themeParts[0].objects[0].b = "b";
    themeParts[1].objects[0].y = "y";
    expect(themed.suggest("b:y")).toEqual(["b:y"]);
  });

  it("observes live group and nested-theme changes in fuzzy suggestions", () => {
    const grouped = parseAutocomplete("prefix-(ant|bear)");
    expect(grouped.suggest("ear", "fuzzy")).toEqual(["prefix-bear"]);
    const groupPart = grouped.parts.find((part) => part.type === "group")!;
    groupPart.values.push("elephant");
    expect(grouped.suggest("lph", "fuzzy")).toEqual(["prefix-elephant"]);

    const themed = parseAutocomplete("x-$values", {
      values: { primary: { 100: "light" } },
    });
    expect(themed.suggest("mary1", "fuzzy")).toEqual(["x-primary-100"]);
    const themePart = themed.parts.find((part) => part.type === "theme")!;
    (themePart.objects[0].primary as Record<string, unknown>).deep = { nested: "value" };
    expect(themed.suggest("deepnest", "fuzzy")).toEqual(["x-primary-deep-nested"]);
  });

  it("keeps late multi-theme exact and normalized prefix matches", () => {
    const right: Record<string, unknown> = Object.fromEntries(Array.from({ length: 10_000 }, (_, index) => [`noise-${index.toString().padStart(5, "0")}`, index]));
    right["late-key"] = "target";
    const parsed = parseAutocomplete("$left:$right", {
      left: { "prefix-key": "prefix" },
      right,
    });

    expect(parsed.suggest("prefix-key:late-key")).toEqual(["prefix-key:late-key"]);
    expect(parsed.suggest("prefixkey:latekey")).toEqual(["prefix-key:late-key"]);
  }, 10_000);

  it("keeps late group exact and normalized matches within the scan budget", () => {
    const values = Array.from({ length: 60_000 }, (_, index) => `v-${index.toString().padStart(5, "0")}`);
    const parsed = parseAutocomplete(`x:(${values.join("|")})-end`);

    expect(parsed.suggest("x:v-55000-end")).toEqual(["x:v-55000-end"]);
    expect(parsed.suggest("x:v55000end")).toEqual(["x:v-55000-end"]);
    expect(parsed.suggest("v55000end", "fuzzy")).toEqual(["x:v-55000-end"]);
    expect(parsed.suggest("x:v00000end")).toEqual(["x:v-00000-end"]);
  }, 10_000);

  it("does not enumerate inherited theme keys while scanning own values", () => {
    const inherited = new Proxy(
      { inherited: "bad" },
      {
        ownKeys() {
          throw new Error("the prototype must not be enumerated");
        },
      },
    );
    const values = Object.assign(Object.create(inherited), { own: "good" });
    const parsed = parseAutocomplete("x-$values", { values });

    expect(parsed.suggest("x-own")).toEqual(["x-own"]);
  });

  it("keeps last-axis source ordering beyond 128 template parts", () => {
    const expectedSuffixes = ["xm", "ym", "xn", "yn"];
    const prefix128 = "a".repeat(126);
    const prefix129 = "a".repeat(127);
    const parsed128 = parseAutocomplete(`${"(a|a)".repeat(126)}(x|y)(m|n)`);
    const parsed129 = parseAutocomplete(`${"(a|a)".repeat(127)}(x|y)(m|n)`);

    expect(parsed128.suggest(prefix128)).toEqual(expectedSuffixes.map((suffix) => prefix128 + suffix));
    expect(parsed129.suggest(prefix129)).toEqual(expectedSuffixes.map((suffix) => prefix129 + suffix));
  });

  it("applies last-axis ordering before bounded prefix selection", () => {
    const parsed = parseAutocomplete("(a|b)(a|b)(a|b)");
    const bounded = suggestAutocompletePrefix(parsed, "", {
      maxAttempts: 100,
      maxCandidateLength: 100,
      maxCandidates: 4,
      maxCharacters: 100,
      maxScans: 100,
    });
    const wide = parseAutocomplete("(a|b)".repeat(11));

    expect(bounded.suggestions).toEqual(["aaa", "baa", "aba", "bba"]);
    expect(wide.suggest("")?.slice(0, 2)).toEqual(["aaaaaaaaaaa", "baaaaaaaaaa"]);
  });

  it("lets internal prefix budgets exceed the public suggestion cap", () => {
    const values = Array.from({ length: 1_001 }, (_, index) => `v${index}`);
    const grouped = parseAutocomplete(`(${values.join("|")})`);
    const themed = parseAutocomplete("$values", { values: Object.fromEntries(values.map((value) => [value, 1])) });
    const budget = {
      maxAttempts: 2_000,
      maxCandidateLength: 100,
      maxCandidates: 1_001,
      maxCharacters: 10_000,
      maxScans: 2_000,
    };

    expect(grouped.suggest("")?.length).toEqual(1_000);
    expect(suggestAutocompletePrefix(grouped, "", budget).suggestions.length).toEqual(1_001);
    expect(suggestAutocompletePrefix(themed, "", budget).suggestions.length).toEqual(1_001);
  });

  it("matches emoji by UTF-16 code units across groups and themes", () => {
    const grouped = parseAutocomplete("icon:(😀-wide|😃-round)-end");
    const themed = parseAutocomplete("icon:$values:end", {
      values: { "😀": { nested: "value" } },
    });

    expect(grouped.suggest("icon:😀-w")).toEqual(["icon:😀-wide-end"]);
    expect(grouped.suggest("icon:😀-wide-e")).toEqual(["icon:😀-wide-end"]);
    expect(themed.suggest("icon:😀-n")).toEqual(["icon:😀-nested:end"]);
  });

  it("does not complete theme branches without a usable leaf", () => {
    const parsed = parseAutocomplete("x-$values", {
      values: {
        empty: {},
        nested: { child: "value" },
        nullDefault: { DEFAULT: null },
        privateOnly: { _hidden: "value" },
      },
    });

    expect(parsed.suggest("x-empty")).toEqual([]);
    expect(parsed.suggest("x-nullDefault")).toEqual([]);
    expect(parsed.suggest("x-privateOnly")).toEqual([]);
    expect(parsed.suggest("x-n")).toEqual(["x-nested"]);
    expect(parsed.suggest("x-nested")).toEqual(["x-nested-child"]);
  });

  it("keeps repeated single-theme prefix queries fast", () => {
    const values = Object.fromEntries(Array.from({ length: 64 }, (_, family) => [`family-${family}`, Object.fromEntries(Array.from({ length: 32 }, (_, step) => [`${step}`, step]))]));
    const parsed = parseAutocomplete("token:$values", { values });
    const queries = Array.from("abcdefghijklmnopqrstuvwxyz").flatMap((first) => [first, ...Array.from("abcdefghijklmnopqrstuvwxyz-").map((second) => `${first}${second}`)]);
    const startedAt = performance.now();

    for (const query of queries) parsed.suggest(query);

    expect(performance.now() - startedAt < 400).toEqual(true);
    expect(parsed.suggest("token:family-63-3")).toEqual(["token:family-63-3", "token:family-63-30", "token:family-63-31"]);
  });

  it("streams large single-theme branches without materializing every child", () => {
    const children = Object.fromEntries(Array.from({ length: 50_000 }, (_, index) => [`child-${index.toString().padStart(5, "0")}`, index]));
    const parsed = parseAutocomplete("x-$values", { values: { family: children } });
    const startedAt = performance.now();

    expect(parsed.suggest("x-family-child-49999")).toEqual(["x-family-child-49999"]);
    expect(parsed.suggest("x-family-child-49998")).toEqual(["x-family-child-49998"]);
    expect(performance.now() - startedAt < 2_000).toEqual(true);

    expect(
      suggestAutocompletePrefix(parsed, "x-family-child-49997", {
        maxAttempts: 1,
        maxCandidateLength: 100,
        maxCandidates: 1,
        maxCharacters: 100,
      }).suggestions,
    ).toEqual(["x-family-child-49997"]);
    expect(
      suggestAutocompletePrefix(parsed, "xfamilychild49996", {
        maxAttempts: 1,
        maxCandidateLength: 100,
        maxCandidates: 1,
        maxCharacters: 100,
      }).suggestions,
    ).toEqual(["x-family-child-49996"]);
  }, 10_000);

  it("keeps source order while deduplicating streamed union children", () => {
    const parsed = parseAutocomplete("x-$first|second", {
      first: { shared: { one: 1, duplicate: 1 } },
      second: { shared: { duplicate: 2, two: 2 } },
    });

    expect(parsed.suggest("x-shared-")).toEqual(["x-shared-one", "x-shared-duplicate", "x-shared-two"]);
    expect(parsed.suggest("x-s")).toEqual(["x-shared"]);

    const laterLeaf = parseAutocomplete("x-$first|second", {
      first: { shared: { child: 1 } },
      second: { shared: 2 },
    });
    expect(laterLeaf.suggest("x-shared")).toEqual(["x-shared", "x-shared-child"]);
  });

  it("keeps directed theme traversal when a zero-width group requests leaves only", () => {
    const values: Record<string, Record<string, number | string>> = Object.fromEntries(Array.from({ length: 20 }, (_, family) => [`noise-${family}`, Object.fromEntries(Array.from({ length: 10 }, (_, step) => [`${step}`, step]))]));
    values.brand = { 500: "brand" };
    const budget = {
      maxAttempts: 10,
      maxCandidateLength: 100,
      maxCandidates: 10,
      maxCharacters: 1_000,
      maxScans: 25,
    };
    const withIntermediateRoots = parseAutocomplete("x-$values", { values });
    const leavesOnly = parseAutocomplete("x-$values(|)", { values });

    expect(suggestAutocompletePrefix(withIntermediateRoots, "x-bra", budget).suggestions).toEqual(["x-brand"]);
    expect(suggestAutocompletePrefix(leavesOnly, "x-bra", budget).suggestions).toEqual(["x-brand-500"]);
  });

  it("returns a reached root leaf before touching its descendants", () => {
    const nested = new Proxy(
      { DEFAULT: 1 },
      {
        ownKeys() {
          throw new Error("descendants should not be scanned after the root leaf fills the budget");
        },
      },
    );
    const parsed = parseAutocomplete("x-$values", { values: { family: nested } });

    expect(
      suggestAutocompletePrefix(parsed, "x-family", {
        maxAttempts: 1,
        maxCandidateLength: 100,
        maxCandidates: 1,
        maxCharacters: 100,
      }).suggestions,
    ).toEqual(["x-family"]);
  });

  it("traverses deeply nested single-theme values without recursion", () => {
    const keys = Array.from({ length: 10_000 }, (_, index) => `k${index}`);
    let values: Record<string, unknown> = { leaf: 1 };
    for (let index = keys.length - 1; index >= 0; index--) values = { [keys[index]]: values };
    const parsed = parseAutocomplete("x-$values", { values });
    const candidate = `x-${keys.join("-")}-leaf`;

    expect(parsed.suggest(candidate)).toEqual([candidate]);
    expect(parsed.suggest(candidate, "fuzzy")).toEqual([]);
  }, 10_000);

  it("keeps directed fuzzy-prefix recovery budget for large live themes", () => {
    const values: Record<string, unknown> = Object.fromEntries(Array.from({ length: 50_000 }, (_, index) => [`noise-${index.toString().padStart(5, "0")}`, index]));
    values.target = "target";
    let scans = 0;
    const trackedValues = new Proxy(values, {
      ownKeys(target) {
        scans++;
        return Reflect.ownKeys(target);
      },
    });
    const parsed = parseAutocomplete("x-$values", { values: trackedValues });

    expect(
      suggestAutocompletePrefix(parsed, "target", {
        maxAttempts: 1,
        maxCandidateLength: 100,
        maxCandidates: 1,
        maxCharacters: 100,
      }).suggestions,
    ).toEqual(["x-target"]);
    expect(scans).toEqual(1);
  }, 10_000);

  it("aggregates union roots once per query", () => {
    let propertyChecks = 0;
    const objects = Array.from(
      { length: 10_000 },
      (_, index) =>
        new Proxy(
          { [`value-${index.toString().padStart(5, "0")}`]: index },
          {
            getOwnPropertyDescriptor(target, key) {
              propertyChecks++;
              return Reflect.getOwnPropertyDescriptor(target, key);
            },
          },
        ),
    );
    const parsed = parseAutocomplete("x-$values", { values: {} });
    const part = parsed.parts.find((candidate) => candidate.type === "theme")!;
    part.objects = objects;

    const suggestions = parsed.suggest("x-")!;
    expect(suggestions.length).toEqual(1_000);
    expect(suggestions[0]).toEqual("x-value-00000");
    expect(suggestions.at(-1)).toEqual("x-value-00999");
    expect(propertyChecks < 50_000).toEqual(true);
  }, 10_000);

  it("keeps an exact theme leaf instead of suggesting its siblings", () => {
    const parsed = parseAutocomplete("x-$values", {
      values: { a: 1, bbbb: 2 },
    });

    expect(parsed.suggest("x-a")).toEqual(["x-a"]);
  });

  it("continues parsing after an exact theme leaf", () => {
    const parsed = parseAutocomplete("$values:(-4|4)", {
      values: { a: 1 },
    });

    expect(parsed.suggest("a:4")).toEqual(["a:4"]);
  });

  it("does not eagerly materialize or search unsafe combination spaces", () => {
    const values = "(a|b|c|d|e|f|g|h|i|j)";
    const startedAt = performance.now();
    const parsed = parseAutocomplete(values.repeat(6));
    const parseDuration = performance.now() - startedAt;

    expect(parsed.suggest("aaaaaa")).toEqual(["aaaaaa"]);
    expect(parseDuration < 400).toEqual(true);

    const fuzzyStartedAt = performance.now();
    expect(parsed.suggest("aaaaaa", "fuzzy")).toEqual(["aaaaaa"]);
    expect(performance.now() - fuzzyStartedAt < 400).toEqual(true);
  });

  it("keeps fuzzy semantics bounded for very large combination spaces", () => {
    const values = "(a|b|c|d|e|f|g|h|i|j)";
    const parsed = parseAutocomplete(values.repeat(8));
    const startedAt = performance.now();
    const suggestions = parsed.suggest("jj", "fuzzy")!;
    const duration = performance.now() - startedAt;

    expect(suggestions.length > 0).toEqual(true);
    expect(suggestions.length <= 1_000).toEqual(true);
    expect(suggestions.some((suggestion) => !suggestion.startsWith("jj"))).toEqual(true);
    expect(duration < 1_000).toEqual(true);
    expect(parsed.suggest("jj", "fuzzy")).toEqual(suggestions);
    expect(parsed.suggest("j", "fuzzy")!.length <= 1_000).toEqual(true);
  });

  it("preserves exact fuzzy results for safe combination spaces", () => {
    const parsed = parseAutocomplete("(alpha|beta)(one|two)");

    expect(parsed.suggest("at", "fuzzy")).toEqual(["alphatwo", "betatwo"]);
  });

  it("keeps fuzzy matching responsive for a large safe candidate pool", () => {
    const values = Array.from({ length: 400 }, (_, index) => `${"a".repeat(3_996)}${index.toString().padStart(4, "0")}`);
    const parsed = parseAutocomplete(`(${values.join("|")})`);
    const startedAt = performance.now();

    expect(parsed.suggest("a".repeat(3_000), "fuzzy")?.length).toEqual(400);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  }, 10_000);

  it("bounds matching work for a long non-prefix fuzzy query", () => {
    const values = Array.from({ length: 400 }, (_, index) => `x${"a".repeat(3_995)}${index.toString().padStart(4, "0")}`);
    const parsed = parseAutocomplete(`(${values.join("|")})`);
    const startedAt = performance.now();

    expect(parsed.suggest("a".repeat(3_000), "fuzzy")?.length).toEqual(400);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  }, 10_000);

  it("preserves smart-case and Unicode normalization in bounded fuzzy matching", () => {
    const uppercaseValues = Array.from({ length: 20 }, (_, index) => `x${"A".repeat(2_500)}${index}`);
    const lowercaseValues = Array.from({ length: 20 }, (_, index) => `x${"a".repeat(2_500)}${index}`);
    const accentedValues = Array.from({ length: 20 }, (_, index) => `x${"á".repeat(2_500)}${index}`);
    const specialValues = Array.from({ length: 20 }, (_, index) => `x${"ø".repeat(2_500)}${index}`);
    const unmappedValues = Array.from({ length: 20 }, (_, index) => `x${"Ǖ".repeat(2_500)}${index}`);

    expect(parseAutocomplete(`(${uppercaseValues.join("|")})`).suggest("a".repeat(2_000), "fuzzy")?.length).toEqual(20);
    expect(parseAutocomplete(`(${lowercaseValues.join("|")})`).suggest("A".repeat(2_000), "fuzzy")).toEqual([]);
    expect(parseAutocomplete(`(${accentedValues.join("|")})`).suggest("a".repeat(2_000), "fuzzy")?.length).toEqual(20);
    expect(parseAutocomplete(`(${specialValues.join("|")})`).suggest("o".repeat(2_000), "fuzzy")?.length).toEqual(20);
    expect(parseAutocomplete(`(${unmappedValues.join("|")})`).suggest("U".repeat(2_000), "fuzzy")).toEqual([]);
  });

  it("applies the fuzzy length limit after Unicode normalization", () => {
    const candidate = "é".repeat(3_000);
    const decomposedQuery = "e\u0301".repeat(3_000);
    const parsed = parseAutocomplete(`(${candidate}|other)`);

    expect(decomposedQuery.length > 4_096).toEqual(true);
    expect(parsed.suggest(decomposedQuery, "fuzzy")).toEqual([candidate]);
  });

  it("keeps a late exact candidate ahead of bounded linear fuzzy matches", () => {
    const query = "a".repeat(1_000);
    const values = Array.from({ length: 1_500 }, (_, index) => `${query}b${index}`);
    values.push(query);
    const suggestions = parseAutocomplete(`(${values.join("|")})`).suggest(query, "fuzzy")!;

    expect(suggestions[0]).toEqual(query);
    expect(suggestions.includes(query)).toEqual(true);
  });

  it("keeps a late contiguous match ahead of weaker bounded fuzzy matches", () => {
    const query = "a".repeat(500);
    const weak = Array.from({ length: 1_200 }, (_, index) => `x${"ba".repeat(500)}${index}`);
    const strong = `x${query}`;
    const suggestions = parseAutocomplete(`(${[...weak, strong].join("|")})`).suggest(query, "fuzzy")!;

    expect(suggestions[0]).toEqual(strong);
    expect(suggestions.includes(strong)).toEqual(true);
  });

  it("caps fuzzy results for an exact candidate space", () => {
    const values = Array.from({ length: 1_500 }, (_, index) => `item${index.toString().padStart(4, "0")}`);
    const parsed = parseAutocomplete(`(${values.join("|")})`);

    expect(parsed.suggest("it", "fuzzy")!.length).toEqual(1_000);
  });

  it("deduplicates choices before building fuzzy coverage", () => {
    const duplicateHeavyGroup = `(${"a|".repeat(500)}zz)`;
    const parsed = parseAutocomplete(duplicateHeavyGroup.repeat(8));
    const startedAt = performance.now();
    const suggestions = parsed.suggest("zzzz", "fuzzy")!;
    const duration = performance.now() - startedAt;

    expect(suggestions.some((suggestion) => suggestion.startsWith("zzzz"))).toEqual(true);
    expect(duration < 1_000).toEqual(true);
  });

  it("bounds fuzzy candidate characters for many-part templates", () => {
    const parsed = parseAutocomplete("(a|b)".repeat(1_000));
    const startedAt = performance.now();

    expect(parsed.suggest("zz", "fuzzy")).toEqual([]);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  it("covers rare source choices in a bounded fuzzy pool", () => {
    const parsed = parseAutocomplete(`(a|zz)${"(a|b)".repeat(16)}`);

    expect(parsed.suggest("zz", "fuzzy")!.some((suggestion) => suggestion.startsWith("zz"))).toEqual(true);
  });

  it("keeps cross-part fuzzy matches in a large combination space", () => {
    const parsed = parseAutocomplete("(alpha|beta)".repeat(16));
    const suggestions = parsed.suggest("lphbet", "fuzzy")!;

    expect(suggestions.length > 0).toEqual(true);
    expect(suggestions.length <= 1_000).toEqual(true);
    expect(suggestions.some((suggestion) => !suggestion.startsWith("lphbet"))).toEqual(true);
  });

  it("covers pairwise rare choices in a bounded fuzzy pool", () => {
    const parsed = parseAutocomplete(`(aa|zz)(aa|yy)${"(a|b)".repeat(16)}`);

    expect(parsed.suggest("zzyy", "fuzzy")!.some((suggestion) => suggestion.startsWith("zzyy"))).toEqual(true);
  });

  it("covers three rare endpoint choices in a bounded fuzzy pool", () => {
    const parsed = parseAutocomplete(`(a|z)(a|y)(a|x)${"(a|b)".repeat(16)}`);

    expect(parsed.suggest("zyx", "fuzzy")!.some((suggestion) => suggestion.startsWith("zyx"))).toEqual(true);
  });

  it("directs fuzzy sampling across multiple non-prefix axes", () => {
    const parsed = parseAutocomplete(`q-(a|z)(a|y)(a|x)(a|w)${"(a|b)".repeat(16)}`);

    expect(parsed.suggest("yxw", "fuzzy")!.some((suggestion) => suggestion.startsWith("q-") && suggestion.includes("yxw"))).toEqual(true);
  });

  it("directs fuzzy sampling before pairwise coverage consumes the work budget", () => {
    const parsed = parseAutocomplete(`(x|x)${"(a|m|z)".repeat(400)}`);

    expect(parsed.suggest("mm", "fuzzy")!.some((suggestion) => suggestion.startsWith("xmm"))).toEqual(true);
  });

  it("uses the shorter query-directed choice when fuzzy progress is tied", () => {
    const tied = parseAutocomplete(`(x${"l".repeat(3_999)}|x)(a|${"y".repeat(100)})(a|${"z".repeat(100)})(a|${"w".repeat(100)})${"(a|b)".repeat(16)}`);
    const advanced = parseAutocomplete(`(xy${"l".repeat(3_998)}|x)(a|${"y".repeat(100)})(a|${"z".repeat(100)})(a|${"w".repeat(100)})${"(a|b)".repeat(16)}`);
    const expectedPrefix = `x${"y".repeat(100)}${"z".repeat(100)}${"w".repeat(100)}`;

    expect(tied.suggest("xyzw", "fuzzy")!.some((suggestion) => suggestion.startsWith(expectedPrefix))).toEqual(true);
    expect(advanced.suggest("xyzw", "fuzzy")!.some((suggestion) => suggestion.startsWith(expectedPrefix))).toEqual(true);
  });

  it("recovers a query-relevant choice discarded by aggregate fuzzy value storage", () => {
    const relevant = `${"x".repeat(100)}needle${"x".repeat(3_394)}`;
    const parsed = parseAutocomplete(`q-(${relevant}|a)${`(${"b".repeat(3_500)}|a)`.repeat(572)}`);

    expect(parsed.suggest("needle", "fuzzy")!.some((suggestion) => suggestion.includes("needle"))).toEqual(true);
  }, 10_000);

  it("bounds fuzzy coverage across many empty-choice axes", () => {
    const parsed = parseAutocomplete(`q-(a|b)${"(|x)".repeat(50_001)}:z`);
    const startedAt = performance.now();
    const suggestions = parsed.suggest("xxxz", "fuzzy")!;

    expect(suggestions.some((suggestion) => suggestion === "q-axxx:z")).toEqual(true);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  }, 10_000);

  it("recovers any bounded legal prefix instead of relying on fixed-order fuzzy samples", () => {
    const nonEndpointChoices = parseAutocomplete(`(a|m|z)(a|n|y)(a|o|x)${"(a|b)".repeat(16)}`);
    const fourEndpointChoices = parseAutocomplete(`(a|z)(a|y)(a|x)(a|w)${"(a|b)".repeat(16)}`);

    expect(nonEndpointChoices.suggest("mno", "fuzzy")!.some((suggestion) => suggestion.startsWith("mno"))).toEqual(true);
    expect(fourEndpointChoices.suggest("zyxw", "fuzzy")!.some((suggestion) => suggestion.startsWith("zyxw"))).toEqual(true);
  });

  it("recovers bounded fuzzy choices behind a real static template prefix", () => {
    const nonEndpointChoices = parseAutocomplete(`x-(a|m|z)(a|n|y)(a|o|x)${"(a|b)".repeat(16)}`);
    const fourEndpointChoices = parseAutocomplete(`x-(a|z)(a|y)(a|x)(a|w)${"(a|b)".repeat(16)}`);

    expect(nonEndpointChoices.suggest("mno", "fuzzy")!.some((suggestion) => suggestion.startsWith("x-mno"))).toEqual(true);
    expect(fourEndpointChoices.suggest("zyxw", "fuzzy")!.some((suggestion) => suggestion.startsWith("x-zyxw"))).toEqual(true);
  });

  it("keeps ignored and private theme keys out of fuzzy candidates", () => {
    const ignoredDefault = parseAutocomplete("x:$values", {
      values: { DEFAULT: "default", visible: "visible" },
    });
    const privateBranch = parseAutocomplete("x:$values", {
      values: { _private: { hidden: "hidden" }, visible: "visible" },
    });

    expect(ignoredDefault.suggest("x:d", "fuzzy")).toEqual([]);
    expect(privateBranch.suggest("private", "fuzzy")).toEqual([]);
  });

  it("rejects combinations that cannot fit the fuzzy character budget before construction", () => {
    const longA = "a".repeat(180_000);
    const longB = "b".repeat(180_000);
    const parsed = parseAutocomplete(`(${longA}|${longB})`.repeat(12));
    const startedAt = performance.now();

    expect(parsed.suggest("zz", "fuzzy")).toEqual([]);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  }, 10_000);

  it("shares fuzzy work across thousands of singleton template parts", () => {
    const parsed = parseAutocomplete(`${"(a|b)".repeat(16)}${"$values".repeat(5_000)}`, {
      values: { a: 1 },
    });
    const startedAt = performance.now();

    expect(parsed.suggest("zz", "fuzzy")).toEqual([]);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  it("keeps prefix traversal linear across deeply nested singleton parts", () => {
    const parsed = parseAutocomplete(`${"$values".repeat(25_000)}-end`, {
      values: { a: 1 },
    });
    const startedAt = performance.now();

    expect(parsed.suggest(`${"a".repeat(25_000)}z`)).toEqual([]);
    expect(performance.now() - startedAt < 2_000).toEqual(true);
  }, 10_000);

  it("keeps prefix suggestions bounded for very large combination spaces", () => {
    const values = "(a|b|c|d|e|f|g|h|i|j)";
    const parsed = parseAutocomplete(values.repeat(8));
    const startedAt = performance.now();
    const suggestions = parsed.suggest("aa")!;
    const duration = performance.now() - startedAt;

    expect(suggestions.length > 0).toEqual(true);
    expect(suggestions.length <= 1_000).toEqual(true);
    expect(duration < 1_000).toEqual(true);
  });

  it("works", () => {
    const parsed = parseAutocomplete("prefix-(border|b)-(solid|dashed|dotted|double|hidden|none)(-suffix|)");
    expect(parsed.parts).toMatchInlineSnapshot(`
        [
          {
            "type": "static",
            "value": "prefix-",
          },
          {
            "type": "group",
            "values": [
              "border",
              "b",
            ],
          },
          {
            "type": "static",
            "value": "-",
          },
          {
            "type": "group",
            "values": [
              "solid",
              "dashed",
              "dotted",
              "double",
              "hidden",
              "none",
            ],
          },
          {
            "type": "group",
            "values": [
              "-suffix",
              "",
            ],
          },
        ]
      `);
    expect(parsed.suggest("prefix-b-do")).toMatchInlineSnapshot(`
        [
          "prefix-b-dotted-suffix",
          "prefix-b-double-suffix",
          "prefix-b-dotted",
          "prefix-b-double",
        ]
      `);
    expect(parsed.suggest("prefix-border-")).toMatchInlineSnapshot(`
        [
          "prefix-border-solid-suffix",
          "prefix-border-dashed-suffix",
          "prefix-border-dotted-suffix",
          "prefix-border-double-suffix",
          "prefix-border-hidden-suffix",
          "prefix-border-none-suffix",
          "prefix-border-solid",
          "prefix-border-dashed",
          "prefix-border-dotted",
          "prefix-border-double",
          "prefix-border-hidden",
          "prefix-border-none",
        ]
      `);
  });

  it("shorthands", () => {
    const parsed = parseAutocomplete("(m|p)<directions>-<num>");
    expect(parsed.suggest("pt-")).toMatchInlineSnapshot(`
      [
        "pt-0",
        "pt-1",
        "pt-2",
        "pt-3",
        "pt-4",
        "pt-5",
        "pt-6",
        "pt-8",
        "pt-10",
        "pt-12",
        "pt-24",
        "pt-36",
      ]
    `);

    const parsed2 = parseAutocomplete(
      "text-<size>",
      {},
      {
        size: "(sm|md|lg|xl)",
      },
    );
    expect(parsed2.suggest("text-")).toMatchInlineSnapshot(`
      [
        "text-sm",
        "text-md",
        "text-lg",
        "text-xl",
      ]
    `);

    const parsed3 = parseAutocomplete("w-<percentage>");
    expect(parsed3.suggest("w-")).toMatchInlineSnapshot(`
      [
        "w-10%",
        "w-20%",
        "w-30%",
        "w-40%",
        "w-50%",
        "w-60%",
        "w-70%",
        "w-80%",
        "w-90%",
        "w-100%",
      ]
    `);
  });

  it("theme", () => {
    const parsed = parseAutocomplete("text-$colors|fontSize", {
      colors: {
        red: {
          100: "red",
          200: "darkred",
        },
        green: "green",
        yellow: "yellow",
        magenta: {
          100: "magenta",
          200: "darkmagenta",
        },
      },
      fontSize: {
        sm: "0.5em",
        md: "1em",
        lg: "1.5em",
        xl: "2em",
      },
    });
    expect(parsed.parts).toMatchInlineSnapshot(`
        [
          {
            "type": "static",
            "value": "text-",
          },
          {
            "objects": [
              {
                "green": "green",
                "magenta": {
                  "100": "magenta",
                  "200": "darkmagenta",
                },
                "red": {
                  "100": "red",
                  "200": "darkred",
                },
                "yellow": "yellow",
              },
              {
                "lg": "1.5em",
                "md": "1em",
                "sm": "0.5em",
                "xl": "2em",
              },
            ],
            "type": "theme",
          },
        ]
      `);
    expect(parsed.suggest("text-m")).toMatchInlineSnapshot(`
        [
          "text-magenta",
          "text-md",
        ]
    `);
  });

  it("does not resolve inherited shorthand or theme keys", () => {
    const inheritedShorthand = parseAutocomplete("x-<toString>");
    expect(inheritedShorthand.errors.map((error) => error.message)).toEqual(["Unknown template shorthand: <toString>"]);

    const values = Object.assign(Object.create({ inherited: { bad: "bad" } }), { own: { good: "good" } });
    const parsed = parseAutocomplete("x-$values", { values });
    expect(parsed.suggest("x-", "fuzzy")?.includes("x-inherited-bad")).toEqual(false);
  });
});
