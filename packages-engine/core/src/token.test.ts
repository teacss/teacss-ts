import { describe, expect, test } from "bun:test";
import { parseClassToken } from "./token";

describe("parseClassToken — declaration forms", () => {
  test("property:value splits into property + value, no conditions", () => {
    const t = parseClassToken("bg:red");
    expect(t.property).toBe("bg");
    expect(t.value).toBe("red");
    expect(t.keyword).toBe(false);
    expect(t.important).toBe(false);
    expect(t.conditions).toEqual([]);
    expect(t.body).toBe("bg:red");
  });

  test("bare keyword has no property/value and is flagged keyword", () => {
    const t = parseClassToken("flex");
    expect(t.keyword).toBe(true);
    expect(t.property).toBeUndefined();
    expect(t.value).toBeUndefined();
    expect(t.body).toBe("flex");
    expect(t.conditions).toEqual([]);
  });

  test("hyphenated bare keyword stays a single keyword (no colon)", () => {
    const t = parseClassToken("items-center");
    expect(t.keyword).toBe(true);
    expect(t.body).toBe("items-center");
  });
});

describe("parseClassToken — literal regions are not split", () => {
  test("() value with inner dashes is preserved verbatim", () => {
    const t = parseClassToken("w:calc(100%-1rem)");
    expect(t.property).toBe("w");
    expect(t.value).toBe("calc(100%-1rem)");
    expect(t.keyword).toBe(false);
  });

  test("first depth-0 colon splits; colons inside () do not", () => {
    const t = parseClassToken("grid:repeat(2,minmax(0,1fr))");
    expect(t.property).toBe("grid");
    expect(t.value).toBe("repeat(2,minmax(0,1fr))");
  });

  test("[] literal region: inner : / > / @ do not split or start conditions", () => {
    const t = parseClassToken('content:[""]@>li::after');
    expect(t.property).toBe("content");
    expect(t.value).toBe('[""]');
    expect(t.conditions).toEqual([">li::after"]);
  });

  test("quoted closing brackets do not expose condition operators", () => {
    const t = parseClassToken('content:["]@literal"]@hover');

    expect(t.body).toEqual('content:["]@literal"]');
    expect(t.value).toEqual('["]@literal"]');
    expect(t.conditions).toEqual(["hover"]);
  });

  test("escaped closing brackets do not expose condition operators", () => {
    const t = parseClassToken("content:[a\\]@literal]@hover");

    expect(t.body).toEqual("content:[a\\]@literal]");
    expect(t.conditions).toEqual(["hover"]);
  });

  test("CSS block comments cannot close attached literal regions", () => {
    const functionToken = parseClassToken("x:fn(/*)*/@fake)@hover");
    const bracketToken = parseClassToken("x:[/*]*/@fake]@hover");

    expect(functionToken.body).toEqual("x:fn(/*)*/@fake)");
    expect(functionToken.value).toEqual("fn(/*)*/@fake)");
    expect(functionToken.conditions).toEqual(["hover"]);
    expect(bracketToken.body).toEqual("x:[/*]*/@fake]");
    expect(bracketToken.value).toEqual("[/*]*/@fake]");
    expect(bracketToken.conditions).toEqual(["hover"]);
  });

  test("keeps depth-zero comment-like text on the ordinary token path", () => {
    const token = parseClassToken("x:value/*)*/@hover");

    expect(token.body).toEqual("x:value/*)*/");
    expect(token.conditions).toEqual(["hover"]);
  });
});

describe("parseClassToken — important", () => {
  test("preserves non-trailing bangs instead of truncating the value", () => {
    expect(parseClassToken("x:a!b@hover")).toEqual({
      raw: "x:a!b@hover",
      body: "x:a!b",
      property: "x",
      value: "a!b",
      keyword: false,
      important: false,
      conditions: ["hover"],
    });
  });

  test("strips only the trailing bang without repairing malformed repeated markers", () => {
    expect(parseClassToken("x:a!!@hover")).toEqual({
      raw: "x:a!!@hover",
      body: "x:a!",
      property: "x",
      value: "a!",
      keyword: false,
      important: true,
      conditions: ["hover"],
    });
  });

  test("trailing ! marks important and is stripped from value", () => {
    const t = parseClassToken("bg:red!");
    expect(t.property).toBe("bg");
    expect(t.value).toBe("red");
    expect(t.important).toBe(true);
    expect(t.body).toBe("bg:red");
  });

  test("important on a bare keyword", () => {
    const t = parseClassToken("hidden!");
    expect(t.keyword).toBe(true);
    expect(t.body).toBe("hidden");
    expect(t.important).toBe(true);
  });

  test("literal ! inside [] is not important", () => {
    const t = parseClassToken("content:[a!b]");
    expect(t.value).toBe("[a!b]");
    expect(t.important).toBe(false);
  });

  test("a trailing ! inside an unclosed literal region is not important", () => {
    const t = parseClassToken("content:[x!");

    expect(t.body).toEqual("content:[x!");
    expect(t.value).toEqual("[x!");
    expect(t.important).toEqual(false);
  });
});

describe("parseClassToken — conditions", () => {
  test("escaped condition punctuation does not split or open literal regions", () => {
    expect(parseClassToken(String.raw`d:none@.foo\@bar@hover`).conditions).toEqual([String.raw`.foo\@bar`, "hover"]);
    expect(parseClassToken(String.raw`d:none@.foo\[bar@hover`).conditions).toEqual([String.raw`.foo\[bar`, "hover"]);
    expect(parseClassToken(String.raw`d:none@>foo\(bar@hover`).conditions).toEqual([String.raw`>foo\(bar`, "hover"]);
    expect(parseClassToken(String.raw`d:none@.foo\\@hover`).conditions).toEqual([String.raw`.foo\\`, "hover"]);
  });

  test("comments in structural conditions do not expose condition operators", () => {
    expect(parseClassToken("d:none!@.active/*@[(*/:focus@hover").conditions).toEqual([".active/*@[(*/:focus", "hover"]);
    expect(parseClassToken("d:none!@.active/*@[(*/:focus@hover").important).toEqual(true);
    expect(parseClassToken("d:none@>li/*@[(*/:focus@hover").conditions).toEqual([">li/*@[(*/:focus", "hover"]);
  });

  test("single @cond", () => {
    const t = parseClassToken("bg:red@hover");
    expect(t.property).toBe("bg");
    expect(t.value).toBe("red");
    expect(t.conditions).toEqual(["hover"]);
  });

  test("important + single @cond: value clean, important set, cond captured", () => {
    const t = parseClassToken("bg:red!@hover");
    expect(t.property).toBe("bg");
    expect(t.value).toBe("red");
    expect(t.important).toBe(true);
    expect(t.conditions).toEqual(["hover"]);
  });

  test("multiple @cond captured in order, each without leading @", () => {
    const t = parseClassToken("bg:red@.is-dragging@md");
    expect(t.value).toBe("red");
    expect(t.conditions).toEqual([".is-dragging", "md"]);
  });

  test("NOT prefix is preserved verbatim for condition resolution", () => {
    const t = parseClassToken("bg:red@!disabled");
    expect(t.conditions).toEqual(["!disabled"]);
    expect(t.important).toBe(false);

    const important = parseClassToken("bg:red!@!disabled");
    expect(important.value).toEqual("red");
    expect(important.important).toEqual(true);
    expect(important.conditions).toEqual(["!disabled"]);
  });

  test("keyword with a condition", () => {
    const t = parseClassToken("hidden@max-sm");
    expect(t.keyword).toBe(true);
    expect(t.body).toBe("hidden");
    expect(t.conditions).toEqual(["max-sm"]);
  });

  test("condition containing () is captured whole (e.g. arbitrary at-rule)", () => {
    const t = parseClassToken("flex@media(min-width:600px)");
    expect(t.keyword).toBe(true);
    expect(t.conditions).toEqual(["media(min-width:600px)"]);
  });

  test("condition target with state in the same segment", () => {
    const t = parseClassToken("bg:red@>li:hover");
    expect(t.value).toBe("red");
    expect(t.conditions).toEqual([">li:hover"]);
  });

  test("isolates parser arrays from getter-only numeric prototype fields", () => {
    const previousZero = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    const previousOne = Object.getOwnPropertyDescriptor(Array.prototype, "1");
    let token: ReturnType<typeof parseClassToken> | undefined;
    let error: unknown;
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      get() {
        return "prototype-zero";
      },
    });
    Object.defineProperty(Array.prototype, "1", {
      configurable: true,
      get() {
        return "prototype-one";
      },
    });

    try {
      token = parseClassToken("x:fn(/*)*/@fake)@hover@focus");
    } catch (caught) {
      error = caught;
    } finally {
      if (previousZero === undefined) Reflect.deleteProperty(Array.prototype, "0");
      else Object.defineProperty(Array.prototype, "0", previousZero);
      if (previousOne === undefined) Reflect.deleteProperty(Array.prototype, "1");
      else Object.defineProperty(Array.prototype, "1", previousOne);
    }

    expect(error).toEqual(undefined);
    expect(token?.body).toEqual("x:fn(/*)*/@fake)");
    expect(token?.conditions).toEqual(["hover", "focus"]);
  });
});

describe("parseClassToken — multi-declaration / mechanism tokens", () => {
  test("text-truncate (a keyword whose rule emits multiple declarations) parses as keyword", () => {
    const t = parseClassToken("text-truncate");
    expect(t.keyword).toBe(true);
    expect(t.body).toBe("text-truncate");
  });

  test("text-truncate@md: condition rides the whole output", () => {
    const t = parseClassToken("text-truncate@md");
    expect(t.keyword).toBe(true);
    expect(t.body).toBe("text-truncate");
    expect(t.conditions).toEqual(["md"]);
  });

  test("sr-only@hover is a legal keyword + condition", () => {
    const t = parseClassToken("sr-only@hover");
    expect(t.keyword).toBe(true);
    expect(t.body).toBe("sr-only");
    expect(t.conditions).toEqual(["hover"]);
  });
});

describe("parseClassToken — raw is preserved", () => {
  test("raw equals the input for every shape", () => {
    for (const input of ["bg:red", "flex", "bg:red!@hover", 'content:[""]@>li::after']) {
      expect(parseClassToken(input).raw).toBe(input);
    }
  });
});
