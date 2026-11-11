import { describe, expect, it } from "bun:test";
import { decodeArbitraryValue, decodeCustomPropertyValue, hasSafeDeclarationStructure, isBareDashedIdentifier } from "./arbitrary-value";

describe("hasSafeDeclarationStructure", () => {
  it("accepts values whose brackets, comments, and quotes all close", () => {
    expect(hasSafeDeclarationStructure("calc(1px + 2px)")).toEqual(true);
    expect(hasSafeDeclarationStructure("url(x)")).toEqual(true);
    expect(hasSafeDeclarationStructure("spin/*,*/, pulse")).toEqual(true);
    expect(hasSafeDeclarationStructure('"a;b"')).toEqual(true);
    expect(hasSafeDeclarationStructure("url(data:image/png;base64,AA)")).toEqual(true);
  });

  it("rejects structure that would escape the declaration", () => {
    expect(hasSafeDeclarationStructure("a(b")).toEqual(false);
    expect(hasSafeDeclarationStructure("a)")).toEqual(false);
    expect(hasSafeDeclarationStructure("a{b")).toEqual(false);
    expect(hasSafeDeclarationStructure("a;b")).toEqual(false);
    expect(hasSafeDeclarationStructure("a/*b")).toEqual(false);
    expect(hasSafeDeclarationStructure("a*/b")).toEqual(false);
  });

  // A `(` closed by `}` keeps the depth balanced while emitting a `}` into the
  // declaration, which ends the rule early and swallows the next one.
  it("rejects a bracket closed by the wrong kind of bracket", () => {
    expect(hasSafeDeclarationStructure("foo(}")).toEqual(false);
    expect(hasSafeDeclarationStructure("a{)")).toEqual(false);
    expect(hasSafeDeclarationStructure("calc(1px}")).toEqual(false);
    expect(hasSafeDeclarationStructure("a({)}")).toEqual(false);
    expect(hasSafeDeclarationStructure("url(x}")).toEqual(false);
  });

  it("keeps an odd quote from masking real structure", () => {
    expect(hasSafeDeclarationStructure("url(/img/o'brien.png)")).toEqual(true);
    expect(hasSafeDeclarationStructure("o'brien(")).toEqual(false);
  });

  it("keeps semicolons inside matching component-value blocks", () => {
    expect(hasSafeDeclarationStructure("[a;b]")).toEqual(true);
    expect(hasSafeDeclarationStructure("f([a;b])")).toEqual(true);
    expect(hasSafeDeclarationStructure("{a;b}")).toEqual(true);
    expect(hasSafeDeclarationStructure("[a;b)")).toEqual(false);
    expect(hasSafeDeclarationStructure("(a;b]")).toEqual(false);
    expect(hasSafeDeclarationStructure("a]")).toEqual(false);
  });

  it("rejects unfinished strings outside complete unquoted URLs", () => {
    expect(hasSafeDeclarationStructure('plain"oops')).toEqual(false);
    expect(hasSafeDeclarationStructure("url(/img/o'brien.png) 'oops")).toEqual(false);
    expect(hasSafeDeclarationStructure("url(/img/o'brien.png")).toEqual(false);
    expect(hasSafeDeclarationStructure('"a\nb"')).toEqual(false);
    expect(hasSafeDeclarationStructure("myurl(o'brien.png)")).toEqual(false);
    expect(hasSafeDeclarationStructure("url(/img/o'brien.png) f([a;b])")).toEqual(true);
    expect(hasSafeDeclarationStructure(String.raw`\75rl(/img/o'brien.png)`)).toEqual(true);
    expect(hasSafeDeclarationStructure(String.raw`\75rl(/img/o'brien.png) 'oops`)).toEqual(false);
  });

  it("ends raw URL tokens at their first unescaped closing parenthesis", () => {
    expect(hasSafeDeclarationStructure("url(a(b);display:none;--y:)")).toEqual(false);
    expect(hasSafeDeclarationStructure("url(a/*)*/;display:none;--y:)")).toEqual(false);
    expect(hasSafeDeclarationStructure(String.raw`\75rl(a(b);display:none;--y:)`)).toEqual(false);
    expect(hasSafeDeclarationStructure(String.raw`url(a\)b.png)`)).toEqual(true);
    expect(hasSafeDeclarationStructure('url("a(b).png")')).toEqual(true);
    expect(hasSafeDeclarationStructure("url(a/*b.png)")).toEqual(true);
    expect(hasSafeDeclarationStructure("url(a\\\n);display:none;--y:)")).toEqual(false);
    expect(hasSafeDeclarationStructure("#url(a(b))")).toEqual(true);
    expect(hasSafeDeclarationStructure("@url(a(b))")).toEqual(true);
    expect(hasSafeDeclarationStructure("f(#url(a(b)))")).toEqual(true);
  });
});

describe("isBareDashedIdentifier", () => {
  it("accepts complete CSS dashed identifiers only", () => {
    expect(isBareDashedIdentifier("--theme")).toEqual(true);
    expect(isBareDashedIdentifier("--café")).toEqual(true);
    expect(isBareDashedIdentifier("--\\31 0")).toEqual(true);
    expect(isBareDashedIdentifier("--")).toEqual(false);
    expect(isBareDashedIdentifier("--bad(")).toEqual(false);
    expect(isBareDashedIdentifier("--bad\\\n")).toEqual(false);
  });
});

describe("decodeArbitraryValue", () => {
  it("decodes plain bracket values without changing their bodies", () => {
    expect(decodeArbitraryValue("[10px]")).toEqual("10px");
    expect(decodeArbitraryValue("[#fff]")).toEqual("#fff");
    expect(decodeArbitraryValue("[100%]")).toEqual("100%");
    expect(decodeArbitraryValue("[1/2]")).toEqual("1/2");
  });

  it("keeps complex arbitrary-value normalization unchanged", () => {
    expect(decodeArbitraryValue("[1px_solid_red]")).toEqual("1px solid red");
    expect(decodeArbitraryValue("[hello\\_world]")).toEqual("hello_world");
    expect(decodeArbitraryValue("[calc(100%-1rem)]")).toEqual("calc(100% - 1rem)");
    expect(decodeArbitraryValue("[var(--space)]")).toEqual("var(--space)");
    expect(decodeArbitraryValue("[url(foo_bar.svg)]")).toEqual("url(foo_bar.svg)");
    expect(decodeArbitraryValue('[url("a)_b.svg")_center]')).toEqual('url("a)_b.svg") center');
    expect(decodeArbitraryValue("[url(foo\\)_bar.svg)_center]")).toEqual("url(foo\\)_bar.svg) center");
    expect(decodeArbitraryValue("[image-set(url(foo_(bar).svg)_1x)_center]")).toEqual(undefined);
    expect(decodeArbitraryValue(String.raw`[image-set(url(foo_\(bar\).svg)_1x)_center]`)).toEqual(String.raw`image-set(url(foo_\(bar\).svg) 1x) center`);
    expect(decodeArbitraryValue("[URL(foo_bar.svg)]")).toEqual("URL(foo_bar.svg)");
    expect(decodeArbitraryValue("[uRl('a)_b.svg')_center]")).toEqual("uRl('a)_b.svg') center");
    expect(decodeArbitraryValue("[a__b]")).toEqual("a  b");
    expect(decodeArbitraryValue("[myurl(foo_bar.svg)]")).toEqual("myurl(foo bar.svg)");
    expect(decodeArbitraryValue("[noturl(foo_bar.svg)]")).toEqual("noturl(foo bar.svg)");
    expect(decodeArbitraryValue("[calc(1px+2px)_url(a1+b.svg)]")).toEqual("calc(1px + 2px) url(a1+b.svg)");
  });

  it("keeps exponent signs in math functions", () => {
    expect(decodeArbitraryValue("[calc(1e-3px*2)]")).toEqual("calc(1e-3px * 2)");
    expect(decodeArbitraryValue("[calc(2.5E+1-1e2)]")).toEqual("calc(2.5E+1 - 1e2)");
    expect(decodeArbitraryValue("[min(1e-2px,1px)]")).toEqual("min(1e-2px,1px)");
  });

  it("spaces operators in every math function", () => {
    expect(decodeArbitraryValue("[round(to-zero,100%-2px,1px)]")).toEqual("round(to-zero,100% - 2px,1px)");
    expect(decodeArbitraryValue("[ATAN2(1px-2px,3px)]")).toEqual("ATAN2(1px - 2px,3px)");
    expect(decodeArbitraryValue("[rem(10px+1px,3px)]")).toEqual("rem(10px + 1px,3px)");
    expect(decodeArbitraryValue("[1rem-2px]")).toEqual("1rem-2px");
  });

  it("keeps type-hint handling unchanged", () => {
    expect(decodeArbitraryValue("[string:hello_world]")).toEqual("hello world");
    expect(decodeArbitraryValue("[string:hello__world]")).toEqual("hello  world");
    expect(decodeArbitraryValue("[quoted:hello_world]")).toEqual('"hello world"');
    expect(decodeArbitraryValue("[QUOTED:a]")).toEqual('"a"');
    expect(decodeArbitraryValue("[STRING:--x]")).toEqual("--x");
    expect(decodeArbitraryValue("[quoted:hello__world]")).toEqual('"hello  world"');
    expect(decodeArbitraryValue("[string:--foo]")).toEqual("--foo");
    expect(decodeArbitraryValue("[quoted:--foo]")).toEqual('"--foo"');
    expect(decodeArbitraryValue("[quoted:--a_b]")).toEqual('"--a b"');
  });

  it("escapes control characters when a quoted hint creates a CSS string", () => {
    expect(decodeArbitraryValue('[quoted:a\nb\r\fc\0"\\]')).toEqual('"a\\a b\\d \\c c�\\"\\\\"');
  });

  it("accepts nested square blocks and rejects unfinished strings", () => {
    expect(decodeArbitraryValue("[[a;b]]")).toEqual("[a;b]");
    expect(decodeArbitraryValue('[plain"oops]')).toEqual(undefined);
    expect(decodeArbitraryValue('[string:plain"oops]')).toEqual(undefined);
  });

  it("checks URL token boundaries again after underscore decoding", () => {
    expect(decodeArbitraryValue("[url(a(b);display:none;--y:)]")).toEqual(undefined);
    expect(decodeArbitraryValue("[url(a/*)*/;display:none;--y:)]")).toEqual(undefined);
    expect(decodeArbitraryValue("[x_url(a(b);display:none;--y:)]")).toEqual(undefined);
    expect(decodeArbitraryValue("[string:x_url(a(b);display:none;--y:)]")).toEqual(undefined);
  });

  it("rejects values that could break out of their declaration, in every unquoted path", () => {
    expect(decodeArbitraryValue("[a(b]")).toEqual(undefined);
    expect(decodeArbitraryValue("[a)b]")).toEqual(undefined);
    expect(decodeArbitraryValue("[url(x)]")).toEqual("url(x)");
    expect(decodeArbitraryValue("['(']")).toEqual("'('");
    // The raw-text `string:` hint is just as unquoted as the plain path.
    expect(decodeArbitraryValue("[string:a(b]")).toEqual(undefined);
    expect(decodeArbitraryValue("[string:x;}.evil{color:red]")).toEqual(undefined);
    expect(decodeArbitraryValue("[x;}.evil{color:red]")).toEqual(undefined);
    expect(decodeArbitraryValue("[a;b]")).toEqual(undefined);
    expect(decodeArbitraryValue("[}x{]")).toEqual(undefined);
    // The `quoted:` hint emits an escaped CSS string — structurally inert.
    expect(decodeArbitraryValue("[quoted:a(b]")).toEqual('"a(b"');
    expect(decodeArbitraryValue("[quoted:x;}.evil{]")).toEqual('"x;}.evil{"');
    // Semicolons inside parens stay writable (data URIs), as do braces inside them.
    expect(decodeArbitraryValue("[url(data:image/png;base64,AAA=)]")).toEqual("url(data:image/png;base64,AAA=)");
    expect(decodeArbitraryValue("[fn({a:1})]")).toEqual("fn({a:1})");
    // A top-level block ends an ordinary declaration; a custom property may hold one.
    expect(decodeArbitraryValue("[string:{a:1}]")).toEqual(undefined);
    expect(decodeCustomPropertyValue("[string:{a:1}]")).toEqual("{a:1}");
    // Only a custom property may be empty.
    expect(decodeArbitraryValue("[_]")).toEqual(undefined);
    expect(decodeCustomPropertyValue("[_]")).toEqual(" ");
    // A top-level `!` is the importance flag in either.
    expect(decodeArbitraryValue("[a!b]")).toEqual(undefined);
    expect(decodeCustomPropertyValue("[a!b]")).toEqual(undefined);
    expect(decodeArbitraryValue("[url(a!b)]")).toEqual("url(a!b)");
    // Unquoted URL paths retain their local apostrophe compatibility.
    expect(decodeArbitraryValue("[url(/img/o'brien.png)]")).toEqual("url(/img/o'brien.png)");
    expect(decodeArbitraryValue("[url(/img/rock'n'roll.png)]")).toEqual("url(/img/rock'n'roll.png)");
    expect(decodeArbitraryValue("[o'brien(]")).toEqual(undefined);
  });

  it("keeps variable, quote, bracket, and malformed handling unchanged", () => {
    expect(decodeArbitraryValue("[--space]")).toEqual("var(--space)");
    expect(decodeArbitraryValue('["]"]')).toEqual('"]"');
    expect(decodeArbitraryValue("[\\]]")).toEqual("\\]");
    expect(decodeArbitraryValue("[[10px]]")).toEqual("[10px]");
    expect(decodeArbitraryValue("[[10px]")).toEqual(undefined);
    expect(decodeArbitraryValue(undefined as unknown as string)).toEqual(undefined);
  });

  it("rejects an unterminated or stray comment while keeping balanced ones", () => {
    // An unterminated `/*` comments out every rule that follows it.
    expect(decodeArbitraryValue("[1px/*]")).toEqual(undefined);
    expect(decodeArbitraryValue("[/*]")).toEqual(undefined);
    expect(decodeArbitraryValue("[calc(1px/*)]")).toEqual(undefined);
    // A stray `*/` closes a comment the value never opened.
    expect(decodeArbitraryValue("[1px*/]")).toEqual(undefined);
    // Balanced comments are a real technique — `[spin/*,*/,_pulse]` hides a comma.
    expect(decodeArbitraryValue("[spin/*,*/,_pulse]")).toEqual("spin/*,*/, pulse");
    expect(decodeArbitraryValue("[200Hz_/*3dB*/]")).toEqual("200Hz /*3dB*/");
  });

  it("decodes long underscore-separated values without quadratic rescanning", () => {
    // `1px_1px_…` is one unbroken name run: re-consuming it from every
    // character took 20s at this length before the run was skipped in one step.
    const value = `[${"1px_".repeat(20_000)}]`;

    expect(decodeArbitraryValue(value)).toEqual(`${"1px ".repeat(20_000)}`.trimEnd() + " ");
  }, 750);

  it("still protects underscores inside identifiers and functions after a run skip", () => {
    expect(decodeArbitraryValue("[1px_var(--a_b)]")).toEqual("1px var(--a_b)");
    expect(decodeArbitraryValue("[9x_url(a_b.png)]")).toEqual("9x url(a_b.png)");
    expect(decodeArbitraryValue("[1a2b_attr(data_x)]")).toEqual("1a2b attr(data x)");
    expect(decodeArbitraryValue("[2fr_minmax(1_rem,_2rem)]")).toEqual("2fr minmax(1 rem, 2rem)");
  });

  it("protects an identifier whose function name follows a separating underscore", () => {
    // The separator is a space, so the name is `var(`, not `_var(`.
    expect(decodeArbitraryValue("[var(--a_x)_var(--b_y)]")).toEqual("var(--a_x) var(--b_y)");
    expect(decodeArbitraryValue("[min(var(--a_x),_var(--b_y))]")).toEqual("min(var(--a_x), var(--b_y))");
    expect(decodeArbitraryValue("[max(var(--a_x),_var(--b_y),_var(--c_z))]")).toEqual("max(var(--a_x), var(--b_y), var(--c_z))");
    expect(decodeArbitraryValue("[attr(data_label)_attr(data_note)]")).toEqual("attr(data_label) attr(data_note)");
    expect(decodeArbitraryValue("[env(safe_area_inset_top)_env(safe_area_inset_bottom)]")).toEqual("env(safe_area_inset_top) env(safe_area_inset_bottom)");
  });

  it("protects an identifier whose function name follows an operator and a separator", () => {
    // `-` can open a CSS identifier, so `-_var(` would otherwise read as one name.
    expect(decodeArbitraryValue("[calc(100%_-_var(--my_var))]")).toEqual("calc(100% - var(--my_var))");
    expect(decodeArbitraryValue("[calc(1px_+_var(--a_x))]")).toEqual("calc(1px + var(--a_x))");
    expect(decodeArbitraryValue("[calc(var(--a_x)_*_var(--b_y))]")).toEqual("calc(var(--a_x) * var(--b_y))");
  });

  it("keeps an escaped underscore part of the function name it precedes", () => {
    expect(decodeArbitraryValue("[1px_\\_var(--a_b)]")).toEqual("1px _var(--a b)");
  });

  it("decodes long attr identifiers without quadratic rescanning", () => {
    const attribute = `data${"_x".repeat(19_999)}`;

    expect(decodeArbitraryValue(`[attr(${attribute}_x)]`)).toEqual(`attr(${attribute} x)`);
  }, 750);
});
