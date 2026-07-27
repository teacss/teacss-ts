import { describe, expect, test } from "bun:test";
import { buildConditionSelector, parseClassToken, parseConditions, resolveConditions } from "@teacss/core";
import { conditionResolvers } from "./index";
import { pseudoConditionResolver } from "./pseudo";

const resolvers = conditionResolvers();

/** Helper: parse a token, resolve its conditions with the preset vocab, assemble. */
function build(token: string, subject: string) {
  const parsed = parseClassToken(token);
  const { resolved, unresolved } = resolveConditions(parseConditions(parsed.conditions), resolvers);
  const built = buildConditionSelector(subject, resolved);
  return { ...built, unresolved };
}

describe("pseudo conditions — interactions", () => {
  test("text:red@hover -> :hover", () => {
    const { selector, unresolved } = build("text:red@hover", ".text\\:red");
    expect(selector).toBe(".text\\:red:hover");
    expect(unresolved).toEqual([]);
  });

  test("focus / focus-visible / active / target", () => {
    expect(build("x@focus", ".x").selector).toBe(".x:focus");
    expect(build("x@focus-visible", ".x").selector).toBe(".x:focus-visible");
    expect(build("x@active", ".x").selector).toBe(".x:active");
    expect(build("x@target", ".x").selector).toBe(".x:target");
  });

  test("Object prototype names remain unresolved", () => {
    expect(build("x@constructor", ".x").unresolved.length).toEqual(1);
    expect(build("x@toString", ".x").unresolved.length).toEqual(1);
    expect(pseudoConditionResolver({ raw: "__proto__", kind: "named", negate: false, value: "__proto__" }, { conditions: [] })).toEqual(undefined);
  });
});

describe("pseudo conditions — forms", () => {
  test("bg:gray@disabled", () => {
    expect(build("bg:gray@disabled", ".bg\\:gray").selector).toBe(".bg\\:gray:disabled");
  });
  test("bg:blue@checked", () => {
    expect(build("bg:blue@checked", ".bg\\:blue").selector).toBe(".bg\\:blue:checked");
  });
  test("required / valid / invalid / in-range / read-only", () => {
    expect(build("x@required", ".x").selector).toBe(".x:required");
    expect(build("x@valid", ".x").selector).toBe(".x:valid");
    expect(build("x@invalid", ".x").selector).toBe(".x:invalid");
    expect(build("x@in-range", ".x").selector).toBe(".x:in-range");
    expect(build("x@read-only", ".x").selector).toBe(".x:read-only");
  });
  test("user-valid and user-invalid conditions", () => {
    expect(build("x@user-valid", ".x").selector).toBe(".x:user-valid");
    expect(build("x@user-invalid", ".x").selector).toBe(".x:user-invalid");
  });
});

describe("pseudo conditions — structural", () => {
  test("first / last map to :first-child / :last-child", () => {
    expect(build("x@first", ".x").selector).toBe(".x:first-child");
    expect(build("x@last", ".x").selector).toBe(".x:last-child");
  });
  test("odd / even map to :nth-child(odd|even)", () => {
    expect(build("x@odd", ".x").selector).toBe(".x:nth-child(odd)");
    expect(build("x@even", ".x").selector).toBe(".x:nth-child(even)");
  });
  test("first-of-type / only / empty", () => {
    expect(build("x@first-of-type", ".x").selector).toBe(".x:first-of-type");
    expect(build("x@only", ".x").selector).toBe(".x:only-child");
    expect(build("x@empty", ".x").selector).toBe(".x:empty");
  });
  test("nth-[2n+1] -> :nth-child(2n+1)", () => {
    expect(build("x@nth-[2n+1]", ".x").selector).toBe(".x:nth-child(2n+1)");
  });
  test("nth-last-[3] / nth-of-type-[odd]", () => {
    expect(build("x@nth-last-[3]", ".x").selector).toBe(".x:nth-last-child(3)");
    expect(build("x@nth-of-type-[odd]", ".x").selector).toBe(".x:nth-of-type(odd)");
  });
  test("functional pseudo arguments decode spaces and retain nested selectors", () => {
    expect(build("x@nth-[2n+1_of_.item:not([hidden])]", ".x").selector).toEqual(".x:nth-child(2n+1 of .item:not([hidden]))");
    expect(build('x@nth-last-[2_of_[data-label="]"]]', ".x").selector).toEqual('.x:nth-last-child(2 of [data-label="]"])');
    expect(build(String.raw`x@nth-[o\64_d]`, ".x").selector).toEqual(String.raw`.x:nth-child(o\64 d)`);
    expect(build("x@nth-[2n/**/+1]", ".x").selector).toEqual(".x:nth-child(2n/**/+1)");
    expect(build("x@nth-[2n/**/of_.item]", ".x").selector).toEqual(".x:nth-child(2n/**/of .item)");
    expect(build(String.raw`x@nth-[2n_o\66__.item]`, ".x").selector).toEqual(String.raw`.x:nth-child(2n o\66  .item)`);
    expect(build('x@nth-[2n_of_[data-label="/*"]]', ".x").selector).toEqual('.x:nth-child(2n of [data-label="/*"])');
  });
  test("functional pseudo arguments reject empty and unbalanced values", () => {
    expect(build("x@nth-[]", ".x").unresolved.map((condition) => condition.value)).toEqual(["nth-[]"]);
    expect(build("x@nth-[2n+1_of_:not(.item]", ".x").unresolved.map((condition) => condition.value)).toEqual(["nth-[2n+1_of_:not(.item]"]);
  });
  test("functional nth conditions reject invalid An+B grammars", () => {
    expect(build("x@nth-[foo]", ".x").unresolved.map((condition) => condition.value)).toEqual(["nth-[foo]"]);
    expect(build("x@nth-[2n++1]", ".x").unresolved.map((condition) => condition.value)).toEqual(["nth-[2n++1]"]);
    const invalidWhitespace = { raw: "nth-[2n\u00a0+\u00a01]", kind: "named" as const, negate: false, value: "nth-[2n\u00a0+\u00a01]" };
    expect(pseudoConditionResolver(invalidWhitespace, { conditions: [invalidWhitespace] })).toEqual(undefined);
  });
});

describe("pseudo conditions — state aliases", () => {
  test("open / inert compile to attribute selectors", () => {
    expect(build("x@open", ".x").selector).toBe(".x[open]");
    expect(build("x@inert", ".x").selector).toBe(".x[inert]");
  });
});

describe("pseudo-elements compose with named pseudo-class conditions", () => {
  test('content:[""]@::after -> ::after (resolved by core, not this resolver)', () => {
    const { selector } = build('content:[""]@::after', ".content\\:x");
    expect(selector).toBe(".content\\:x::after");
  });

  test("text:red@::after@hover — order/normalization correct (pseudo-element rightmost)", () => {
    const { selector } = build("text:red@::after@hover", ".text\\:red");
    expect(selector).toBe(".text\\:red:hover::after");
  });
});

describe("condition negation for named conditions", () => {
  test("@!disabled -> :not(:disabled)", () => {
    expect(build("bg:gray@!disabled", ".bg\\:gray").selector).toBe(".bg\\:gray:not(:disabled)");
  });
  test("@!hover / @!checked", () => {
    expect(build("x@!hover", ".x").selector).toBe(".x:not(:hover)");
    expect(build("x@!checked", ".x").selector).toBe(".x:not(:checked)");
  });
  test("NOT on a state alias -> :not([open])", () => {
    expect(build("x@!open", ".x").selector).toBe(".x:not([open])");
  });
  test("NOT stacks with other conditions, normalized", () => {
    expect(build("x@!disabled@hover", ".x").selector).toBe(".x:not(:disabled):hover");
  });
  test("important parsing and condition negation coexist: bg:red!@!disabled", () => {
    const parsed = parseClassToken("bg:red!@!disabled");
    expect(parsed.important).toBe(true);
    expect(parsed.value).toBe("red");
    const { selector } = build("bg:red!@!disabled", ".bg\\:red\\!");
    expect(selector).toBe(".bg\\:red\\!:not(:disabled)");
  });
});

describe("resolver returns undefined for non-vocabulary named conditions", () => {
  test("unknown named condition is left unresolved", () => {
    const { selector, unresolved } = build("x@totally-unknown", ".x");
    expect(selector).toBe(".x");
    expect(unresolved.map((c) => c.value)).toEqual(["totally-unknown"]);
  });

  test("pseudoConditionResolver ignores non-named kinds", () => {
    const [selfCond] = parseConditions([".active"]);
    expect(pseudoConditionResolver(selfCond, { conditions: [selfCond] })).toBeUndefined();
  });
});
