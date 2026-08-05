import { describe, expect, it } from "bun:test";
import { decodeArbitraryValue, isBareDashedIdentifier } from "./arbitrary-value";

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
    expect(decodeArbitraryValue("[image-set(url(foo_(bar).svg)_1x)_center]")).toEqual("image-set(url(foo_(bar).svg) 1x) center");
    expect(decodeArbitraryValue("[URL(foo_bar.svg)]")).toEqual("URL(foo_bar.svg)");
    expect(decodeArbitraryValue("[uRl('a)_b.svg')_center]")).toEqual("uRl('a)_b.svg') center");
    expect(decodeArbitraryValue("[a__b]")).toEqual("a  b");
    expect(decodeArbitraryValue("[myurl(foo_bar.svg)]")).toEqual("myurl(foo bar.svg)");
    expect(decodeArbitraryValue("[noturl(foo_bar.svg)]")).toEqual("noturl(foo bar.svg)");
    expect(decodeArbitraryValue("[calc(1px+2px)_url(a1+b.svg)]")).toEqual("calc(1px + 2px) url(a1+b.svg)");
  });

  it("keeps type-hint handling unchanged", () => {
    expect(decodeArbitraryValue("[string:hello_world]")).toEqual("hello world");
    expect(decodeArbitraryValue("[string:hello__world]")).toEqual("hello  world");
    expect(decodeArbitraryValue("[quoted:hello_world]")).toEqual('"hello world"');
    expect(decodeArbitraryValue("[quoted:hello__world]")).toEqual('"hello  world"');
    expect(decodeArbitraryValue("[string:--foo]")).toEqual("--foo");
    expect(decodeArbitraryValue("[quoted:--foo]")).toEqual('"--foo"');
    expect(decodeArbitraryValue("[quoted:--a_b]")).toEqual('"--a b"');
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
    // Semicolons inside parens stay writable (data URIs), as do balanced braces.
    expect(decodeArbitraryValue("[url(data:image/png;base64,AAA=)]")).toEqual("url(data:image/png;base64,AAA=)");
    expect(decodeArbitraryValue("[string:{a:1}]")).toEqual("{a:1}");
    // An unterminated quote replays the tail instead of masking real structure.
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

  it("decodes long attr identifiers without quadratic rescanning", () => {
    const attribute = `data${"_x".repeat(19_999)}`;

    expect(decodeArbitraryValue(`[attr(${attribute}_x)]`)).toEqual(`attr(${attribute} x)`);
  }, 750);
});
