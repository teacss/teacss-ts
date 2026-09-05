import { describe, expect, test } from "bun:test";
import { buildConditionSelector, type ConditionResolver, parseCondition, parseConditions, resolveConditions } from "./condition";
import { parseClassToken } from "./token";

describe("parseCondition — first-char dispatch", () => {
  test("self class / id", () => {
    expect(parseCondition(".is-dragging")).toMatchObject({ kind: "self", value: ".is-dragging", negate: false });
    expect(parseCondition("#main")).toMatchObject({ kind: "self", value: "#main" });
  });

  test("pseudo-element (::)", () => {
    expect(parseCondition("::after")).toMatchObject({ kind: "pseudo-element", value: "::after" });
  });

  test("target combinators > _ + ~", () => {
    expect(parseCondition(">li")).toMatchObject({ kind: "target", value: ">li" });
    expect(parseCondition("_p")).toMatchObject({ kind: "target", value: "_p" });
    expect(parseCondition("+span")).toMatchObject({ kind: "target", value: "+span" });
    expect(parseCondition("~span")).toMatchObject({ kind: "target", value: "~span" });
  });

  test("arbitrary selector [", () => {
    expect(parseCondition("[.parent_&]")).toMatchObject({ kind: "arbitrary", value: "[.parent_&]" });
  });

  test("named (letter-first)", () => {
    expect(parseCondition("hover")).toMatchObject({ kind: "named", value: "hover" });
    expect(parseCondition("group-hover")).toMatchObject({ kind: "named", value: "group-hover" });
    expect(parseCondition("media(min-width:600px)")).toMatchObject({ kind: "named", value: "media(min-width:600px)" });
  });

  test("NOT prefix sets negate and strips ! from value", () => {
    expect(parseCondition("!disabled")).toMatchObject({ kind: "named", value: "disabled", negate: true });
    expect(parseCondition("!.active")).toMatchObject({ kind: "self", value: ".active", negate: true });
  });

  test("prototype pollution cannot turn a named condition into a target", () => {
    const previous = Object.getOwnPropertyDescriptor(Object.prototype, "x");
    Object.defineProperty(Object.prototype, "x", {
      value: " inherited combinator ",
      configurable: true,
    });

    try {
      expect(parseCondition("x-custom")).toEqual({
        raw: "x-custom",
        kind: "named",
        negate: false,
        value: "x-custom",
      });
    } finally {
      if (previous) Object.defineProperty(Object.prototype, "x", previous);
      else delete (Object.prototype as { x?: unknown }).x;
    }
  });
});

describe("parseConditions — integrates with parseClassToken", () => {
  test("classifies the condition list from a parsed token", () => {
    const token = parseClassToken("bg:red@.is-dragging@md");
    const conds = parseConditions(token.conditions);
    expect(conds.map((c) => c.kind)).toEqual(["self", "named"]);
    expect(conds.map((c) => c.value)).toEqual([".is-dragging", "md"]);
  });

  test("[] literal region does not leak into condition parsing", () => {
    const token = parseClassToken('content:[""]@>li::after');
    const conds = parseConditions(token.conditions);
    expect(conds).toHaveLength(1);
    expect(conds[0]).toMatchObject({ kind: "target", value: ">li::after" });
  });

  test("public condition helpers ignore inherited sparse-array entries", () => {
    const rawConditions = new Array<string>(1);
    Object.setPrototypeOf(rawConditions, Object.assign([], { 0: "::after" }));
    const parsedConditions = new Array<ReturnType<typeof parseCondition>>(1);
    Object.setPrototypeOf(parsedConditions, Object.assign([], { 0: parseCondition("::after") }));
    const resolvedConditions = new Array<{ suffix?: string }>(1);
    Object.setPrototypeOf(resolvedConditions, Object.assign([], { 0: { suffix: ":hover" } }));
    const resolvers = new Array<ConditionResolver>(1);
    Object.setPrototypeOf(resolvers, Object.assign([], { 0: () => ({ suffix: ":hover" }) }));

    expect(parseConditions(rawConditions)).toEqual([]);
    expect(resolveConditions(parsedConditions, resolvers)).toEqual({ resolved: [], unresolved: [] });
    expect(buildConditionSelector(".probe", resolvedConditions)).toEqual({ selector: ".probe", parents: [] });
  });

  test("resolved conditions ignore optional fields inherited from Object.prototype", () => {
    const previous = Object.getOwnPropertyDescriptor(Object.prototype, "parent");
    Object.defineProperty(Object.prototype, "parent", {
      configurable: true,
      value: "@media injected",
    });

    try {
      const resolved = resolveConditions(parseConditions([".active"])).resolved;

      expect(buildConditionSelector(".probe", resolved)).toEqual({ selector: ".probe.active", parents: [] });
    } finally {
      if (previous) Object.defineProperty(Object.prototype, "parent", previous);
      else delete (Object.prototype as { parent?: unknown }).parent;
    }
  });

  test("resolved conditions retain fields declared on a class prototype", () => {
    class ClassCondition {
      get suffix() {
        return ":hover";
      }
    }
    const resolver: ConditionResolver = () => new ClassCondition();

    const resolved = resolveConditions(parseConditions(["class-condition"]), [resolver]).resolved;

    expect(resolved).toEqual([{ suffix: ":hover" }]);
    expect(buildConditionSelector(".probe", resolved)).toEqual({ selector: ".probe:hover", parents: [] });
  });
});

describe("resolveConditions — core resolves structural kinds", () => {
  test("self selectors reject invalid identifiers and incomplete compounds", () => {
    expect(resolveConditions(parseConditions([".123"]))).toEqual({ resolved: [], unresolved: parseConditions([".123"]) });
    expect(resolveConditions(parseConditions(["#-1"]))).toEqual({ resolved: [], unresolved: parseConditions(["#-1"]) });
    expect(resolveConditions(parseConditions(["!.123"]))).toEqual({ resolved: [], unresolved: parseConditions(["!.123"]) });
    expect(resolveConditions(parseConditions([".active."]))).toEqual({ resolved: [], unresolved: parseConditions([".active."]) });
    expect(resolveConditions(parseConditions([".123::before"]))).toEqual({ resolved: [], unresolved: parseConditions([".123::before"]) });
  });

  test("self selectors preserve escaped identifiers, attributes, and states", () => {
    expect(resolveConditions(parseConditions([String.raw`.\00003123`])).resolved).toEqual([{ suffix: String.raw`.\00003123` }]);
    expect(resolveConditions(parseConditions([".active[data-open]:hover"])).resolved).toEqual([{ suffix: ".active[data-open]:hover" }]);
    expect(resolveConditions(parseConditions([".--state"])).resolved).toEqual([{ suffix: ".--state" }]);
    expect(resolveConditions(parseConditions([".active/*state*/:hover::before"])).resolved).toEqual([{ suffix: ".active/*state*/:hover", pseudoElement: "::before" }]);
  });

  test("self → subject suffix", () => {
    const { resolved, unresolved } = resolveConditions(parseConditions([".is-dragging"]));
    expect(unresolved).toEqual([]);
    expect(resolved).toEqual([{ suffix: ".is-dragging" }]);
  });

  test("self pseudo-elements are normalized onto the styled element", () => {
    expect(resolveConditions(parseConditions([".item::before"])).resolved).toEqual([{ suffix: ".item", pseudoElement: "::before" }]);
    expect(resolveConditions(parseConditions(["#item:after"])).resolved).toEqual([{ suffix: "#item", pseudoElement: ":after" }]);

    const { selector } = buildConditionSelector(".probe", resolveConditions(parseConditions([".item::before", ">li"])).resolved);
    expect(selector).toEqual(".probe.item > li::before");
    expect(() => resolveConditions(parseConditions([".item::before", "::after"]))).toThrow(/at most one pseudo-element/);
  });

  test("negated self → :not()", () => {
    const { resolved } = resolveConditions(parseConditions(["!.active"]));
    expect(resolved).toEqual([{ suffix: ":not(.active)" }]);
  });

  test("negated self pseudo-elements stay unresolved", () => {
    const { resolved, unresolved } = resolveConditions(parseConditions(["!.item::before"]));
    expect(resolved).toEqual([]);
    expect(unresolved.map((condition) => condition.raw)).toEqual(["!.item::before"]);
  });

  test("pseudo-element → pseudoElement field", () => {
    const { resolved } = resolveConditions(parseConditions(["::after"]));
    expect(resolved).toEqual([{ pseudoElement: "::after" }]);
  });

  test("negated pseudo-elements stay unresolved", () => {
    const { resolved, unresolved } = resolveConditions(parseConditions(["!::after"]));
    expect(resolved).toEqual([]);
    expect(unresolved.map((condition) => condition.raw)).toEqual(["!::after"]);
  });

  test("target combinator → combinator field, state kept on target", () => {
    const { resolved } = resolveConditions(parseConditions([">li:hover"]));
    expect(resolved).toEqual([{ combinator: " > li:hover" }]);
  });

  test("target pseudo-elements participate in the per-token limit", () => {
    expect(resolveConditions(parseConditions([">li::before"])).resolved).toEqual([{ combinator: " > li", pseudoElement: "::before" }]);
    expect(resolveConditions(parseConditions([">li::part(tab)::before"])).resolved).toEqual([{ combinator: " > li", pseudoElement: "::part(tab)::before" }]);
    expect(resolveConditions(parseConditions(["::slotted(*)::before"])).resolved).toEqual([{ pseudoElement: "::slotted(*)::before" }]);
    expect(() => resolveConditions(parseConditions([">li::before", "::after"]))).toThrow(/at most one pseudo-element/);
    expect(() => resolveConditions(parseConditions([">li::before::after"]))).toThrow(/at most one pseudo-element/);
    expect(() => resolveConditions(parseConditions([">li::slotted(*)::first-line"]))).toThrow(/at most one pseudo-element/);
  });

  test("supports functional pseudo-element chains split across condition segments", () => {
    expect(resolveConditions(parseConditions(["::part(tab)", "::before"])).resolved).toEqual([{ pseudoElement: "::part(tab)" }, { pseudoElement: "::before" }]);
    expect(resolveConditions(parseConditions(["::slotted(*)", "::after"])).resolved).toEqual([{ pseudoElement: "::slotted(*)" }, { pseudoElement: "::after" }]);
    expect(() => resolveConditions(parseConditions(["::before", "::after"]))).toThrow(/at most one pseudo-element/);
  });

  test("functional pseudo-element chains ignore comments between their elements", () => {
    expect(resolveConditions(parseConditions(["::part(tab)/*gap*/::before"])).resolved).toEqual([{ pseudoElement: "::part(tab)/*gap*/::before" }]);
    expect(resolveConditions(parseConditions(["::slotted(*)/*gap*//*more*/::after"])).resolved).toEqual([{ pseudoElement: "::slotted(*)/*gap*//*more*/::after" }]);
    expect(resolveConditions(parseConditions(["::part(tab)/*::ignored[*/", "::before"])).resolved).toEqual([{ pseudoElement: "::part(tab)/*::ignored[*/" }, { pseudoElement: "::before" }]);
    expect(() => resolveConditions(parseConditions(["::before/*gap*/::after"]))).toThrow(/at most one pseudo-element/);
  });

  test("part pseudo-element chains preserve intervening pseudo-classes", () => {
    expect(resolveConditions(parseConditions(["::part(tab):hover::before"])).resolved).toEqual([{ pseudoElement: "::part(tab):hover::before" }]);
    expect(resolveConditions(parseConditions(["::part(tab)/*gap*/:not(:active):hover::after"])).resolved).toEqual([{ pseudoElement: "::part(tab)/*gap*/:not(:active):hover::after" }]);
    expect(resolveConditions(parseConditions(["::part(tab):hover", "::before"])).resolved).toEqual([{ pseudoElement: "::part(tab):hover" }, { pseudoElement: "::before" }]);
  });

  test("part chain states cannot introduce another selector or an incomplete pseudo-class", () => {
    expect(() => resolveConditions(parseConditions(["::part(tab).active::before"]))).toThrow(/at most one pseudo-element/);
    expect(() => resolveConditions(parseConditions(["::part(tab)[open]::before"]))).toThrow(/at most one pseudo-element/);
    expect(() => resolveConditions(parseConditions(["::part(tab):hover#active::before"]))).toThrow(/at most one pseudo-element/);
    expect(() => resolveConditions(parseConditions(["::part(tab):123::before"]))).toThrow(/at most one pseudo-element/);
    expect(() => resolveConditions(parseConditions(["::slotted(*):hover::before"]))).toThrow(/at most one pseudo-element/);
  });

  test("requires part and slotted chain sources to use functional syntax", () => {
    expect(() => resolveConditions(parseConditions(["::part::before"]))).toThrow(/at most one pseudo-element/);
    expect(() => resolveConditions(parseConditions(["::slotted::after"]))).toThrow(/at most one pseudo-element/);
    expect(() => resolveConditions(parseConditions(["::PART::marker"]))).toThrow(/at most one pseudo-element/);
  });

  test("legacy target pseudo-elements participate in the per-token limit", () => {
    expect(resolveConditions(parseConditions([">li:before"])).resolved).toEqual([{ combinator: " > li", pseudoElement: ":before" }]);
    expect(resolveConditions(parseConditions([">li:after"])).resolved).toEqual([{ combinator: " > li", pseudoElement: ":after" }]);
    expect(resolveConditions(parseConditions([">li:first-line"])).resolved).toEqual([{ combinator: " > li", pseudoElement: ":first-line" }]);
    expect(resolveConditions(parseConditions([">li:first-letter"])).resolved).toEqual([{ combinator: " > li", pseudoElement: ":first-letter" }]);
    expect(resolveConditions(parseConditions([">li:BEFORE"])).resolved).toEqual([{ combinator: " > li", pseudoElement: ":BEFORE" }]);
    expect(resolveConditions(parseConditions([">li:First-Line"])).resolved).toEqual([{ combinator: " > li", pseudoElement: ":First-Line" }]);
    expect(() => resolveConditions(parseConditions([">li:before", "::after"]))).toThrow(/at most one pseudo-element/);
    expect(() => resolveConditions(parseConditions([">li:AFTER", "::before"]))).toThrow(/at most one pseudo-element/);
    expect(() => resolveConditions(parseConditions([">li:first-line:first-letter"]))).toThrow(/at most one pseudo-element/);
  });

  test("target pseudo-element scanning ignores CSS block comment contents", () => {
    expect(resolveConditions(parseConditions([">li/* ::ignored [ */::before"])).resolved).toEqual([{ combinator: " > li/* ::ignored [ */", pseudoElement: "::before" }]);
    expect(resolveConditions(parseConditions([">li/* [ignored */::before"])).resolved).toEqual([{ combinator: " > li/* [ignored */", pseudoElement: "::before" }]);
    expect(resolveConditions(parseConditions([">li/* ::ignored [ */:after"])).resolved).toEqual([{ combinator: " > li/* ::ignored [ */", pseudoElement: ":after" }]);
  });

  test("target functions and attributes ignore delimiters inside CSS comments", () => {
    expect(resolveConditions(parseConditions([">li:is(/*)*/.active)"])).resolved).toEqual([{ combinator: " > li:is(/*)*/.active)" }]);
    expect(resolveConditions(parseConditions([">input[type=/*]*/text]"])).resolved).toEqual([{ combinator: " > input[type=/*]*/text]" }]);
    expect(resolveConditions(parseConditions(['>li:not(/*("*/.inactive)::before'])).resolved).toEqual([{ combinator: ' > li:not(/*("*/.inactive)', pseudoElement: "::before" }]);
  });

  test("target comments do not hide missing function, attribute, or comment closers", () => {
    expect(resolveConditions(parseConditions([">li:is(/*)*/.active"])).resolved).toEqual([]);
    expect(resolveConditions(parseConditions([">input[type=/*]*/text"])).resolved).toEqual([]);
    expect(resolveConditions(parseConditions([">li:is(/*unterminated)"])).resolved).toEqual([]);
  });

  test("targets that cannot begin a compound selector stay unresolved", () => {
    // `@_5` used to emit `.…\@_5 5{…}`, which the browser drops whole.
    for (const target of ["_5", "_5<", "_x<", ">9", "_li,body", "_.", "_#", "_[a", "_:", "_li>", "_(a)", "_%x", "_li/*unterminated"]) {
      expect(resolveConditions(parseConditions([target])).resolved).toEqual([]);
    }
  });

  test("real target selectors keep resolving", () => {
    expect(resolveConditions(parseConditions([">li"])).resolved).toEqual([{ combinator: " > li" }]);
    expect(resolveConditions(parseConditions(["_p"])).resolved).toEqual([{ combinator: " p" }]);
    expect(resolveConditions(parseConditions(["+span"])).resolved).toEqual([{ combinator: " + span" }]);
    expect(resolveConditions(parseConditions(["~span"])).resolved).toEqual([{ combinator: " ~ span" }]);
    expect(resolveConditions(parseConditions([">*"])).resolved).toEqual([{ combinator: " > *" }]);
    expect(resolveConditions(parseConditions([">li:hover"])).resolved).toEqual([{ combinator: " > li:hover" }]);
    expect(resolveConditions(parseConditions([">li.active"])).resolved).toEqual([{ combinator: " > li.active" }]);
    expect(resolveConditions(parseConditions(["_.syntax-tag"])).resolved).toEqual([{ combinator: " .syntax-tag" }]);
    expect(resolveConditions(parseConditions(['_input[type="text"]'])).resolved).toEqual([{ combinator: ' input[type="text"]' }]);
    expect(resolveConditions(parseConditions([">li:not(.a)"])).resolved).toEqual([{ combinator: " > li:not(.a)" }]);
  });

  test("negated target combinators stay unresolved", () => {
    const { resolved, unresolved } = resolveConditions(parseConditions(["!>li:hover"]));
    expect(resolved).toEqual([]);
    expect(unresolved.map((condition) => condition.raw)).toEqual(["!>li:hover"]);
  });

  test("structural conditions reject selector-list and rule-boundary escapes", () => {
    expect(resolveConditions(parseConditions([".item,body"])).unresolved.map((condition) => condition.raw)).toEqual([".item,body"]);
    expect(resolveConditions(parseConditions([">li,body"])).unresolved.map((condition) => condition.raw)).toEqual([">li,body"]);
    expect(resolveConditions(parseConditions(["::before,body"])).unresolved.map((condition) => condition.raw)).toEqual(["::before,body"]);
    expect(resolveConditions(parseConditions([".item{color:red}"])).unresolved.map((condition) => condition.raw)).toEqual([".item{color:red}"]);
  });

  test("structural conditions reject crossed delimiter pairs", () => {
    expect(resolveConditions(parseConditions([".item([)]"])).unresolved.map((condition) => condition.raw)).toEqual([".item([)]"]);
  });

  test("resolvers cannot reclaim negated core structural conditions", () => {
    const reclaim: ConditionResolver = (condition) => (condition.kind === "pseudo-element" ? { pseudoElement: condition.value } : { combinator: " > li" });

    expect(resolveConditions(parseConditions(["!::after"]), [reclaim]).unresolved.map((condition) => condition.raw)).toEqual(["!::after"]);
    expect(resolveConditions(parseConditions(["!>li"]), [reclaim]).unresolved.map((condition) => condition.raw)).toEqual(["!>li"]);
  });

  test("descendant combinator _", () => {
    const { resolved } = resolveConditions(parseConditions(["_svg"]));
    expect(resolved).toEqual([{ combinator: " svg" }]);
  });

  test("named conditions are left unresolved without a hook", () => {
    const { resolved, unresolved } = resolveConditions(parseConditions(["hover"]));
    expect(resolved).toEqual([]);
    expect(unresolved.map((c) => c.value)).toEqual(["hover"]);
  });

  test("arbitrary is left unresolved without a hook", () => {
    const { unresolved } = resolveConditions(parseConditions(["[.parent_&]"]));
    expect(unresolved.map((c) => c.value)).toEqual(["[.parent_&]"]);
  });

  test("at most one pseudo-element per token throws", () => {
    expect(() => resolveConditions(parseConditions(["::before", "::after"]))).toThrow(/at most one pseudo-element/);
  });
});

describe("resolveConditions — resolver hooks (vocabulary lives outside core)", () => {
  // Minimal stand-in for preset-provided condition resolvers.
  const vocab: ConditionResolver = (cond) => {
    if (cond.kind !== "named") return undefined;
    if (cond.value === "hover") return { suffix: cond.negate ? ":not(:hover)" : ":hover" };
    if (cond.value === "md") return { parent: "@media (min-width: 48rem)" };
    if (cond.value === "group-hover") return { prefix: ".group:hover " };
    return undefined;
  };

  test("first matching hook wins; structural still handled by core", () => {
    const { resolved, unresolved } = resolveConditions(parseConditions(["hover", ".is-dragging"]), [vocab]);
    expect(unresolved).toEqual([]);
    expect(resolved).toEqual([{ suffix: ":hover" }, { suffix: ".is-dragging" }]);
  });

  test("negated named via hook", () => {
    const { resolved } = resolveConditions(parseConditions(["!hover"]), [vocab]);
    expect(resolved).toEqual([{ suffix: ":not(:hover)" }]);
  });

  test("the first positive resolver still owns an unsupported negated form", () => {
    const prefixOwner: ConditionResolver = (condition) => {
      if (condition.value !== "mode" || condition.negate) return undefined;
      return { prefix: ".mode " };
    };
    const fallback: ConditionResolver = (condition) => {
      if (condition.value !== "mode") return undefined;
      return { parent: condition.negate ? "@media not (min-width: 40rem)" : "@media (min-width: 40rem)" };
    };

    const { resolved, unresolved } = resolveConditions(parseConditions(["!mode"]), [prefixOwner, fallback]);
    expect(resolved).toEqual([]);
    expect(unresolved.map((condition) => condition.raw)).toEqual(["!mode"]);
  });

  test("the positive ownership probe has a positive raw value", () => {
    const rawAwareOwner: ConditionResolver = (condition) => {
      if (condition.raw !== "mode" || condition.negate) return undefined;
      return { prefix: ".mode " };
    };
    const fallback: ConditionResolver = (condition) => {
      if (condition.raw !== "!mode") return undefined;
      return { parent: "@media not (min-width: 40rem)" };
    };

    const { resolved, unresolved } = resolveConditions(parseConditions(["!mode"]), [rawAwareOwner, fallback]);
    expect(resolved).toEqual([]);
    expect(unresolved.map((condition) => condition.raw)).toEqual(["!mode"]);
  });

  test("a resolver may own only the negative form", () => {
    const negativeOnly: ConditionResolver = (condition) => {
      if (condition.value !== "custom" || !condition.negate) return undefined;
      return { suffix: ":not(:custom)" };
    };

    const { resolved, unresolved } = resolveConditions(parseConditions(["!custom"]), [negativeOnly]);
    expect(resolved).toEqual([{ suffix: ":not(:custom)" }]);
    expect(unresolved).toEqual([]);
  });

  test("resolver suffix pseudo-elements are normalized and counted", () => {
    const suffixPseudo: ConditionResolver = (condition) => (condition.value === "decorated" ? { suffix: ".active::before" } : undefined);

    expect(resolveConditions(parseConditions(["decorated"]), [suffixPseudo]).resolved).toEqual([{ suffix: ".active", pseudoElement: "::before" }]);
    expect(() => resolveConditions(parseConditions(["decorated", "::after"]), [suffixPseudo])).toThrow(/at most one pseudo-element/);
  });

  test("resolver pseudoElement fields reject unsupported chains", () => {
    const unsupported: ConditionResolver = (condition) => (condition.value === "decorated" ? { pseudoElement: "::before::after" } : undefined);
    const supported: ConditionResolver = (condition) => (condition.value === "decorated" ? { pseudoElement: "::part(tab)::before" } : undefined);

    expect(() => resolveConditions(parseConditions(["decorated"]), [unsupported])).toThrow(/at most one pseudo-element/);
    expect(resolveConditions(parseConditions(["decorated"]), [supported]).resolved).toEqual([{ pseudoElement: "::part(tab)::before" }]);
  });

  test("resolver suffixes reject unsupported pseudo-element chains after normalization", () => {
    const unsupported: ConditionResolver = (condition) => (condition.value === "decorated" ? { suffix: ":hover::before::after" } : undefined);
    const supported: ConditionResolver = (condition) => (condition.value === "decorated" ? { suffix: ":hover::slotted(*)::before" } : undefined);

    expect(() => resolveConditions(parseConditions(["decorated"]), [unsupported])).toThrow(/at most one pseudo-element/);
    expect(resolveConditions(parseConditions(["decorated"]), [supported]).resolved).toEqual([{ suffix: ":hover", pseudoElement: "::slotted(*)::before" }]);
  });
});

describe("buildConditionSelector — assembly + ordering normalization", () => {
  const vocab: ConditionResolver = (cond) => {
    if (cond.kind !== "named") return undefined;
    if (cond.value === "hover") return { suffix: ":hover" };
    if (cond.value === "md") return { parent: "@media (min-width: 48rem)" };
    if (cond.value === "group-hover") return { prefix: ".group:hover " };
    return undefined;
  };

  const build = (token: string, subject: string) => {
    const parsed = parseClassToken(token);
    const { resolved } = resolveConditions(parseConditions(parsed.conditions), [vocab]);
    return buildConditionSelector(subject, resolved);
  };

  test("single condition: bg:red@hover → .bg\\:red:hover", () => {
    const { selector, parents } = build("bg:red@hover", ".bg\\:red");
    expect(selector).toBe(".bg\\:red:hover");
    expect(parents).toEqual([]);
  });

  test("self + media: bg:red@.is-dragging@md → suffix + @media parent", () => {
    const { selector, parents } = build("bg:red@.is-dragging@md", ".bg\\:red");
    expect(selector).toBe(".bg\\:red.is-dragging");
    expect(parents).toEqual(["@media (min-width: 48rem)"]);
  });

  test("target with state in same segment: bg:red@>li:hover → .bg\\:red > li:hover", () => {
    const { selector } = build("bg:red@>li:hover", ".bg\\:red");
    expect(selector).toBe(".bg\\:red > li:hover");
  });

  test("selector-first normalization: write order does not change output", () => {
    const a = build("rotate:90@_svg@group-hover@md", ".rotate\\:90");
    const b = build("rotate:90@md@group-hover@_svg", ".rotate\\:90");
    expect(a.selector).toBe(b.selector);
    expect(a.parents).toEqual(b.parents);
    expect(a.selector).toBe(".group:hover .rotate\\:90 svg");
    expect(a.parents).toEqual(["@media (min-width: 48rem)"]);
  });

  test("multiple @cond are all applied (AND); no OR", () => {
    const { selector } = build("bg:red@.a@.b", ".bg\\:red");
    expect(selector).toBe(".bg\\:red.a.b");
  });

  test("pseudo-element placed on the styled (rightmost) position", () => {
    const { selector } = build("content:x@hover@::after", ".content\\:x");
    expect(selector).toBe(".content\\:x:hover::after");
  });
});
