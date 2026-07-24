import { describe, expect, it } from "bun:test";
import { consumeCssEscape, consumeCssName, decodeCssIdentifier, isCssIdentifier, isCssNameCharacter, isCssNameStartCharacter } from "@teacss/rule-helpers";

describe("CSS identifier character classification", () => {
  it("recognizes ASCII, non-ASCII, and punctuation boundaries", () => {
    expect(isCssNameStartCharacter("A")).toEqual(true);
    expect(isCssNameStartCharacter("z")).toEqual(true);
    expect(isCssNameStartCharacter("_")).toEqual(true);
    expect(isCssNameStartCharacter("色")).toEqual(true);
    expect(isCssNameStartCharacter("0")).toEqual(false);
    expect(isCssNameStartCharacter("-")).toEqual(false);
    expect(isCssNameStartCharacter(undefined)).toEqual(false);

    expect(isCssNameCharacter("0")).toEqual(true);
    expect(isCssNameCharacter("-")).toEqual(true);
    expect(isCssNameCharacter("A")).toEqual(true);
    expect(isCssNameCharacter(":")).toEqual(false);
  });
});

describe("CSS identifier escapes", () => {
  it("consumes and decodes simple, hexadecimal, and invalid escapes", () => {
    expect(consumeCssEscape("\\+", 0)).toEqual(2);
    expect(consumeCssEscape("\\000072 ed", 0)).toEqual(8);
    expect(consumeCssEscape("\\\n", 0)).toEqual(undefined);
    expect(consumeCssName("display-p3 linear", 0)).toEqual(10);
    expect(consumeCssName("r\\65 d!", 0)).toEqual(6);

    expect(decodeCssIdentifier("r\\65 d")).toEqual("red");
    expect(decodeCssIdentifier("\\0")).toEqual("�");
    expect(decodeCssIdentifier("\\110000")).toEqual("�");
  });
});

describe("CSS identifier syntax", () => {
  it("accepts Unicode and escaped names without accepting numbers or functions", () => {
    expect(isCssIdentifier("café")).toEqual(true);
    expect(isCssIdentifier("\\66 oo")).toEqual(true);
    expect(isCssIdentifier("-appendix")).toEqual(true);
    expect(isCssIdentifier("123")).toEqual(false);
    expect(isCssIdentifier("chapter()")).toEqual(false);
  });
});
