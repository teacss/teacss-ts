import { describe, expect, it } from "bun:test";
import { parseSemanticCss, parseSingleDeclarationClassRules } from "./semantic-parity.mjs";

describe("semantic parity CSS validator", () => {
  it("parses one flat declaration per decoded class selector", () => {
    const rules = parseSingleDeclarationClassRules("/*! fixture */.p\\:1{padding:1px}.w-\\[2px\\]{width:2px}", "fixture");

    expect([...rules]).toEqual([
      ["p:1", "padding:1px"],
      ["w-[2px]", "width:2px"],
    ]);
  });

  it("rejects duplicate, multi-declaration, and nested output", () => {
    expect(() => parseSingleDeclarationClassRules(".x{width:1px}.x{width:2px}", "fixture")).toThrow();
    expect(() => parseSingleDeclarationClassRules(".x{width:1px;height:1px}", "fixture")).toThrow();
    expect(() => parseSingleDeclarationClassRules("@media(width>1px){.x{width:1px}}", "fixture")).toThrow();
  });

  it("audits property registrations without counting them as utility rules", () => {
    const parsed = parseSemanticCss('.x{color:red}@property --x{syntax:"*";inherits:false}', "fixture", {
      allowPropertyResources: true,
    });

    expect([...parsed.rules]).toEqual([["x", "color:red"]]);
    expect(parsed.resources).toEqual(['@property --x{syntax:"*";inherits:false}']);
    expect(() => parseSemanticCss("@media(width>1px){.x{width:1px}}", "fixture", { allowPropertyResources: true })).toThrow();
  });

  it("expands canonical class selector lists while still rejecting compounds", () => {
    const parsed = parseSemanticCss(".x,.y{color:red}", "fixture", { allowSelectorLists: true });

    expect([...parsed.rules]).toEqual([
      ["x", "color:red"],
      ["y", "color:red"],
    ]);
    expect(() => parseSemanticCss(".x,.y{color:red}", "fixture")).toThrow();
    expect(() => parseSemanticCss(".x:hover{color:red}", "fixture", { allowSelectorLists: true })).toThrow();
  });
});
