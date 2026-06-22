import { describe, expect, it } from "bun:test";
import {
  createPartClasses,
  createPseudoClassesAndElements,
  createPseudoClassFunctions,
  createTaggedPseudoClasses,
  createTaggedPseudoClassMatcher,
  excludedPseudo,
  getBracket,
  PseudoClasses,
  PseudoClassesColon,
  PseudoClassFunctions,
  PseudoClassesMulti,
  PseudoClassesStr,
  variantGetBracket,
} from "@teacss/rule-helpers";

describe("pseudo word tables", () => {
  it("maps pseudo-classes to selectors", () => {
    expect(PseudoClasses.hover).toBe(":hover");
    expect(PseudoClasses.focus).toBe(":focus");
    expect(PseudoClasses.before).toBe("::before");
  });

  it("maps double-colon pseudo-elements", () => {
    expect(PseudoClassesColon.backdrop).toBe("::backdrop");
  });

  it("lists function pseudo-classes and multi-element pseudos", () => {
    expect(PseudoClassFunctions).toEqual(["not", "is", "where", "has"]);
    expect(PseudoClassesMulti.selection).toBeDefined();
    expect(typeof PseudoClassesStr).toBe("string");
    expect(excludedPseudo).toContain("::file-selector-button");
  });
});

describe("pseudo variant factories", () => {
  const utils = { getBracket, h: { bracket: () => undefined }, variantGetBracket };

  it("createPseudoClassesAndElements returns variant objects", () => {
    const variants = createPseudoClassesAndElements(utils);
    expect(Array.isArray(variants)).toBe(true);
    expect(variants.length).toBeGreaterThan(0);
    expect(typeof variants[0].match).toBe("function");
  });

  it("createPseudoClassFunctions returns a single variant object", () => {
    const v = createPseudoClassFunctions(utils);
    expect(typeof v.match).toBe("function");
  });

  it("createTaggedPseudoClasses returns one variant per tag", () => {
    const variants = createTaggedPseudoClasses({}, utils);
    expect(variants.map((v) => v.name)).toEqual(["pseudo:group", "pseudo:peer", "pseudo:parent", "pseudo:previous"]);
  });

  it("createTaggedPseudoClassMatcher builds a named variant", () => {
    const v = createTaggedPseudoClassMatcher("group", ".group", " ", utils);
    expect(v.name).toBe("pseudo:group");
    expect(typeof v.match).toBe("function");
  });

  it("createPartClasses returns a variant object", () => {
    const v = createPartClasses();
    expect(typeof v.match).toBe("function");
  });
});
