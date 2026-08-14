import { describe, expect, it } from "bun:test";
import { resolveKeyword, resolveKeywordList } from "./keyword-value-resolvers";

const keywords = new Set(["auto", "normal", "safe"]);

describe("keyword value resolvers", () => {
  it("resolves direct, arbitrary, variable, and global keyword values", () => {
    expect(resolveKeyword("auto", keywords)).toEqual("auto");
    expect(resolveKeyword("[safe]", keywords)).toEqual("safe");
    expect(resolveKeyword("$mode", keywords)).toEqual("var(--mode)");
    expect(resolveKeyword("inherit", keywords)).toEqual("inherit");
    expect(resolveKeyword("[other]", keywords)).toEqual("other");
    expect(resolveKeyword("other", keywords)).toEqual(undefined);
  });

  it("keeps arbitrary keyword lists as a structural raw escape", () => {
    expect(resolveKeywordList("[normal,_safe]", keywords)).toEqual("normal, safe");
    expect(resolveKeywordList("[normal,_other]", keywords)).toEqual("normal, other");
    expect(resolveKeywordList("other", keywords)).toEqual(undefined);
  });
});
