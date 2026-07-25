import { describe, expect, it } from "bun:test";
import { isCssString } from "@teacss/rule-helpers/css-value-syntax";
import { resolveKeyword, resolveKeywordList } from "@teacss/rule-helpers/value-resolvers";

const keywords = new Set(["auto", "normal", "safe"]);

describe("keyword value resolvers", () => {
  it("resolves direct, arbitrary, variable, and global keyword values", () => {
    expect(resolveKeyword("auto", keywords)).toEqual("auto");
    expect(resolveKeyword("[safe]", keywords)).toEqual("safe");
    expect(resolveKeyword("$mode", keywords)).toEqual("var(--mode)");
    expect(resolveKeyword("inherit", keywords)).toEqual("inherit");
    expect(resolveKeyword("[other]", keywords)).toEqual(undefined);
  });

  it("validates comma-separated arbitrary keyword lists", () => {
    expect(resolveKeywordList("[normal,_safe]", keywords)).toEqual("normal, safe");
    expect(resolveKeywordList("[normal,_other]", keywords)).toEqual(undefined);
  });
});

describe("isCssString", () => {
  it("accepts complete quoted CSS strings only", () => {
    expect(isCssString('"quoted value"')).toEqual(true);
    expect(isCssString("'escaped\\'value'")).toEqual(true);
    expect(isCssString('"unfinished')).toEqual(false);
  });
});
