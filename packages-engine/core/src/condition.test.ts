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
});

describe("resolveConditions — core resolves structural kinds", () => {
  test("self → subject suffix", () => {
    const { resolved, unresolved } = resolveConditions(parseConditions([".is-dragging"]));
    expect(unresolved).toEqual([]);
    expect(resolved).toEqual([{ suffix: ".is-dragging" }]);
  });

  test("negated self → :not()", () => {
    const { resolved } = resolveConditions(parseConditions(["!.active"]));
    expect(resolved).toEqual([{ suffix: ":not(.active)" }]);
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

  test("negated target combinators stay unresolved", () => {
    const { resolved, unresolved } = resolveConditions(parseConditions(["!>li:hover"]));
    expect(resolved).toEqual([]);
    expect(unresolved.map((condition) => condition.raw)).toEqual(["!>li:hover"]);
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

  test("a resolver may own only the negative form", () => {
    const negativeOnly: ConditionResolver = (condition) => {
      if (condition.value !== "custom" || !condition.negate) return undefined;
      return { suffix: ":not(:custom)" };
    };

    const { resolved, unresolved } = resolveConditions(parseConditions(["!custom"]), [negativeOnly]);
    expect(resolved).toEqual([{ suffix: ":not(:custom)" }]);
    expect(unresolved).toEqual([]);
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
