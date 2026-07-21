import { describe, expect, it } from "bun:test";
import { decodeArbitraryValue, decodeArbitraryValueWithoutTypeHint } from "../src/arbitrary-value";

describe("decodeArbitraryValue", () => {
  it("decodes plain bracket values without changing their bodies", () => {
    expect(decodeArbitraryValue("[10px]")).toEqual("10px");
    expect(decodeArbitraryValue("[#fff]")).toEqual("#fff");
    expect(decodeArbitraryValue("[100%]")).toEqual("100%");
    expect(decodeArbitraryValue("[1/2]")).toEqual("1/2");
    expect(decodeArbitraryValueWithoutTypeHint("[10px]")).toEqual("10px");
  });

  it("keeps complex arbitrary-value normalization unchanged", () => {
    expect(decodeArbitraryValue("[1px_solid_red]")).toEqual("1px solid red");
    expect(decodeArbitraryValue("[hello\\_world]")).toEqual("hello_world");
    expect(decodeArbitraryValue("[calc(100%-1rem)]")).toEqual("calc(100% - 1rem)");
    expect(decodeArbitraryValue("[var(--space)]")).toEqual("var(--space)");
    expect(decodeArbitraryValue("[url(foo_bar.svg)]")).toEqual("url(foo_bar.svg)");
  });

  it("keeps type-hint handling unchanged", () => {
    expect(decodeArbitraryValue("[string:hello_world]")).toEqual("hello world");
    expect(decodeArbitraryValue("[quoted:hello_world]")).toEqual('"hello world"');
    expect(decodeArbitraryValueWithoutTypeHint("[string:hello_world]")).toEqual("hello world");
    expect(decodeArbitraryValueWithoutTypeHint("[quoted:hello_world]")).toEqual("hello world");
  });

  it("keeps variable, quote, bracket, and malformed handling unchanged", () => {
    expect(decodeArbitraryValue("[--space]")).toEqual("var(--space)");
    expect(decodeArbitraryValue('["]"]')).toEqual('"]"');
    expect(decodeArbitraryValue("[\\]]")).toEqual("\\]");
    expect(decodeArbitraryValue("[[10px]]")).toEqual("[10px]");
    expect(decodeArbitraryValue("[[10px]")).toEqual(undefined);
    expect(decodeArbitraryValue(undefined as unknown as string)).toEqual(undefined);
  });
});
