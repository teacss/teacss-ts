import { describe, expect, test } from "bun:test";
import { expandUnderscores, isArbitrary, normalizeArbitraryValue, spaceCalcOperators, splitClassTokens } from "./literal";

describe("splitClassTokens", () => {
  test("splits only whitespace outside attached bracket literal regions", () => {
    expect(splitClassTokens('content:["hello world"] grid-cols:[repeat(2, minmax(0, 1fr))] p:4')).toEqual(['content:["hello world"]', "grid-cols:[repeat(2, minmax(0, 1fr))]", "p:4"]);
  });

  test("keeps a quoted space inside a bracket attached to any token character", () => {
    expect(splitClassTokens("d:none@_[data-state='a b'] p:4")).toEqual(["d:none@_[data-state='a b']", "p:4"]);
    expect(splitClassTokens("p:4@_li[title='x y'] m:2")).toEqual(["p:4@_li[title='x y']", "m:2"]);
  });

  test("does not attach a bracket that follows whitespace", () => {
    expect(splitClassTokens("p:4 [a b] m:2")).toEqual(["p:4", "[a", "b]", "m:2"]);
    expect(splitClassTokens("[a b]")).toEqual(["[a", "b]"]);
  });

  test("ignores closing brackets inside CSS comments", () => {
    expect(splitClassTokens("x:[/*]*/a b] p:4")).toEqual(["x:[/*]*/a b]", "p:4"]);
  });

  test("keeps the existing whitespace-only treatment of quotes and semicolons", () => {
    expect(splitClassTokens('alpha;"beta gamma" delta;epsilon')).toEqual(['alpha;"beta', 'gamma"', "delta;epsilon"]);
    expect(splitClassTokens('"[alpha beta]:gamma" delta')).toEqual(['"[alpha', 'beta]:gamma"', "delta"]);
  });

  test("recovers a later attached literal after an unclosed bracket token", () => {
    expect(splitClassTokens('broken:[ value content:["hello world"] p:4')).toEqual(["broken:[", "value", 'content:["hello world"]', "p:4"]);
  });

  test("recovers a later attached literal after an unclosed quote token", () => {
    expect(splitClassTokens('broken:" content:["hello world"] p:4')).toEqual(['broken:"', 'content:["hello world"]', "p:4"]);
  });

  test("recovers later attached literals after an unclosed quote or comment inside a bracket token", () => {
    expect(splitClassTokens(`broken:['unterminated content:["hello world"] p:4`)).toEqual(["broken:['unterminated", 'content:["hello world"]', "p:4"]);
    expect(splitClassTokens(`broken:["unterminated content:["hello world"] p:4`)).toEqual(['broken:["unterminated', 'content:["hello world"]', "p:4"]);
    expect(splitClassTokens(`broken:[/*unterminated content:["hello world"] p:4`)).toEqual(["broken:[/*unterminated", 'content:["hello world"]', "p:4"]);
  });

  test("keeps utility-shaped text inside a balanced quoted bracket literal", () => {
    expect(splitClassTokens(`x:["hello content:[a b] world"] p:4`)).toEqual(['x:["hello content:[a b] world"]', "p:4"]);
    expect(splitClassTokens(`x:[a "hello content:[b c] world"] p:4`)).toEqual(['x:[a "hello content:[b c] world"]', "p:4"]);
  });

  test("treats escaped whitespace as the same class-list boundary", () => {
    expect(splitClassTokens(String.raw`broken:"\ content:["hello world"] content:["good"]`)).toEqual(['broken:"\\', 'content:["hello world"]', 'content:["good"]']);
  });

  test("does not read or write inherited numeric array accessors", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    let result: string[] | undefined;
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      get() {
        return "polluted";
      },
      set() {},
    });
    try {
      result = splitClassTokens('content:["hello world"] p:4');
    } finally {
      if (previous === undefined) delete (Array.prototype as unknown as Record<string, unknown>)["0"];
      else Object.defineProperty(Array.prototype, "0", previous);
    }

    expect(result).toEqual(['content:["hello world"]', "p:4"]);
  });
});

describe("expandUnderscores", () => {
  test("_ becomes a space", () => {
    expect(expandUnderscores("1px_solid_red")).toBe("1px solid red");
  });

  test("\\_ stays a literal underscore", () => {
    expect(expandUnderscores("a\\_b")).toBe("a_b");
  });

  test("mix of _ and \\_", () => {
    expect(expandUnderscores("a_b\\_c_d")).toBe("a b_c d");
  });

  test("_ inside () is kept literal (var custom property name)", () => {
    expect(expandUnderscores("var(--my_var)")).toBe("var(--my_var)");
  });

  test("_ outside () expands, _ inside () preserved (mixed)", () => {
    // Spec: `_` inside any `()` stays literal; only `_` at paren depth 0 becomes a space.
    expect(expandUnderscores("a_b(c_d)_e")).toBe("a b(c_d) e");
  });

  test("_ stays literal everywhere inside () — including between calc tokens", () => {
    // Users get calc spaces from spaceCalcOperators (around +-*/), not from `_`,
    // so keeping `_` literal inside () is consistent and unambiguous.
    expect(expandUnderscores("calc(var(--a_b)_+_1px)")).toBe("calc(var(--a_b)_+_1px)");
  });

  test("parentheses inside quoted strings do not shield underscores", () => {
    expect(expandUnderscores('"a(_b"')).toEqual('"a( b"');
  });

  test("escaped parentheses do not change underscore expansion depth", () => {
    expect(expandUnderscores(String.raw`a\(_b`)).toEqual(String.raw`a\( b`);
    expect(expandUnderscores(String.raw`fn(a\)_b)`)).toEqual(String.raw`fn(a\)_b)`);
  });
});

describe("spaceCalcOperators", () => {
  test("calc operators get surrounding spaces", () => {
    expect(spaceCalcOperators("calc(100%-1rem)")).toBe("calc(100% - 1rem)");
  });

  test("clamp / min / max are handled", () => {
    expect(spaceCalcOperators("min(100%-1rem,50px)")).toBe("min(100% - 1rem,50px)");
  });

  test("var() custom-property dashes are not treated as operators", () => {
    expect(spaceCalcOperators("calc(var(--gap-x)-1px)")).toBe("calc(var(--gap-x) - 1px)");
  });

  test("a digit-leading custom-property name is not split into a subtraction", () => {
    // `--2xl` is a valid name; the optional sign used to match the second dash
    // of the `--` prefix, turning the next dash into an operator.
    expect(spaceCalcOperators("calc(var(--2xl-gap))")).toBe("calc(var(--2xl-gap))");
    expect(spaceCalcOperators("calc(var(--3d-depth)+1px)")).toBe("calc(var(--3d-depth) + 1px)");
    expect(spaceCalcOperators("min(var(--16-9),1px)")).toBe("min(var(--16-9),1px)");
    expect(spaceCalcOperators("clamp(var(--1st-col),1px,2px)")).toBe("clamp(var(--1st-col),1px,2px)");
  });

  test("a genuine leading sign is still an operand", () => {
    expect(spaceCalcOperators("calc(-2px+3px)")).toBe("calc(-2px + 3px)");
    expect(spaceCalcOperators("calc(2px*-3)")).toBe("calc(2px * -3)");
  });

  test("non-calc values are untouched", () => {
    expect(spaceCalcOperators("16px/1.5")).toBe("16px/1.5");
  });

  test("stops normalization at the matching math-function boundary", () => {
    expect(spaceCalcOperators("calc(100%-1rem) url(foo1-2.svg)")).toEqual("calc(100% - 1rem) url(foo1-2.svg)");
  });

  test("preserves nested non-math function contents", () => {
    expect(spaceCalcOperators("calc(1px+var(--size,url(foo1-2.svg)))")).toEqual("calc(1px + var(--size,url(foo1-2.svg)))");
  });

  test("keeps exponent signs while spacing adjacent operators", () => {
    expect(spaceCalcOperators("calc(1e-3+2)")).toEqual("calc(1e-3 + 2)");
  });

  test("recognizes calculation keywords as operands", () => {
    expect(spaceCalcOperators("calc(pi+1) calc(infinity-1) calc(-infinity+NaN)")).toEqual("calc(pi + 1) calc(infinity - 1) calc(-infinity + NaN)");
  });

  test("recognizes an operand followed by a comment", () => {
    expect(spaceCalcOperators("calc(1px/* keep */+2px)")).toEqual("calc(1px/* keep */ + 2px)");
  });

  test("spaces operators in every CSS Values 4 math function", () => {
    expect(spaceCalcOperators("round(to-zero,100%-2px,1px)")).toEqual("round(to-zero,100% - 2px,1px)");
    expect(spaceCalcOperators("Hypot(1e-3px*2,3px)")).toEqual("Hypot(1e-3px * 2,3px)");
  });

  test("normalizes each math function in a compound value", () => {
    expect(spaceCalcOperators("min(100%-1rem,50px) max(20px+1rem,30px)")).toEqual("min(100% - 1rem,50px) max(20px + 1rem,30px)");
  });

  test("preserves escaped parentheses while finding a math-function boundary", () => {
    expect(spaceCalcOperators(String.raw`calc(var(--x,url(foo\)bar))+2px)`)).toEqual(String.raw`calc(var(--x,url(foo\)bar)) + 2px)`);
  });

  test("does not match calc inside a non-ASCII CSS identifier", () => {
    expect(spaceCalcOperators("μcalc(1px+2px)")).toEqual("μcalc(1px+2px)");
  });

  test("does not match calc inside an escaped CSS identifier", () => {
    expect(spaceCalcOperators(String.raw`x\calc(1px+2px)`)).toEqual(String.raw`x\calc(1px+2px)`);
  });

  test("normalizes deeply nested math functions without recursive overflow", () => {
    const depth = 25_000;
    const value = `${"calc(".repeat(depth)}1px+2px${")".repeat(depth)}`;
    const expected = `${"calc(".repeat(depth)}1px + 2px${")".repeat(depth)}`;

    expect(spaceCalcOperators(value)).toEqual(expected);
  });
});

describe("isArbitrary", () => {
  test("recognizes [...] regions", () => {
    expect(isArbitrary("[1px_solid_red]")).toBe(true);
    expect(isArbitrary("[]")).toBe(true);
  });

  test("rejects non-bracket values", () => {
    expect(isArbitrary("red")).toBe(false);
    expect(isArbitrary("calc(1px)")).toBe(false);
    expect(isArbitrary("[unterminated")).toBe(false);
  });
});

describe("normalizeArbitraryValue — spec acceptance criteria", () => {
  test("[1px_solid_red] -> 1px solid red", () => {
    expect(normalizeArbitraryValue("[1px_solid_red]")).toBe("1px solid red");
  });

  test("[1rem_2rem] -> 1rem 2rem", () => {
    expect(normalizeArbitraryValue("[1rem_2rem]")).toBe("1rem 2rem");
  });

  test("var(--my_var) keeps its underscore literal", () => {
    expect(normalizeArbitraryValue("var(--my_var)")).toBe("var(--my_var)");
  });

  test("calc(100%-1rem) -> calc(100% - 1rem)", () => {
    expect(normalizeArbitraryValue("calc(100%-1rem)")).toBe("calc(100% - 1rem)");
  });

  test("\\_ inside [] outputs a literal underscore", () => {
    expect(normalizeArbitraryValue("[a\\_b]")).toBe("a_b");
  });

  test("[] with a calc combines underscore expansion + operator spacing", () => {
    expect(normalizeArbitraryValue("[calc(100%-1rem)]")).toBe("calc(100% - 1rem)");
  });

  test("literal operator chars survive inside [] (not parsed as @ / ! / /)", () => {
    // The depth-0 parser keeps these inside [], and normalization keeps them verbatim.
    expect(normalizeArbitraryValue("[a@b!c/d]")).toBe("a@b!c/d");
  });

  test("calc spacing can be disabled", () => {
    expect(normalizeArbitraryValue("calc(100%-1rem)", { calc: false })).toBe("calc(100%-1rem)");
  });

  test("a raw (non-bracket) value keeps _ literal — only [] uses _ for spaces", () => {
    expect(normalizeArbitraryValue("var(--my_var)")).toBe("var(--my_var)");
    expect(normalizeArbitraryValue("a_b")).toBe("a_b");
  });
});
