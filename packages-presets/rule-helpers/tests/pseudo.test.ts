import { describe, expect, it } from "bun:test";
import { createPartClasses, createPseudoClassesAndElements, createPseudoClassFunctions, createTaggedPseudoClasses, createTaggedPseudoClassMatcher, excludedPseudo, getBracket, PseudoClasses, PseudoClassesColon, PseudoClassesMulti, PseudoClassesStr, PseudoClassFunctions, variantGetBracket } from "@teacss/rule-helpers";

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

describe("pseudo variant factories (behavioral, fake ctx)", () => {
  // Thanks to the joinSeparators seam, the only ctx a matcher reads is the
  // separators list — so a tiny fake context drives real matching.
  const ctx = { generator: { config: { separators: ["-", ":"] } } } as any;
  const utils = {
    getBracket,
    h: { bracket: (s: string) => (s.startsWith("[") && s.endsWith("]") ? s.slice(1, -1) : undefined) },
    variantGetBracket,
  };

  it("matches a base pseudo-class and strips it from the matcher", () => {
    const [base] = createPseudoClassesAndElements(utils);
    const r: any = base.match!("hover:c:red", ctx);
    expect(r?.matcher).toBe("c:red");
    expect(base.match!("notapseudo:x", ctx)).toBeUndefined();
  });

  it("sorts a double-colon pseudo from the colon word table", () => {
    const [base] = createPseudoClassesAndElements(utils);
    const r: any = base.match!("backdrop:text", ctx);
    const handled = r?.handle({ pseudo: "", selector: "" }, (input: any) => input);

    expect(handled?.sort).toEqual(0);
  });

  it("rebuilds pseudo matchers when configured separators change", () => {
    const mutableCtx = { generator: { config: { separators: [":"] } } } as any;
    const [base] = createPseudoClassesAndElements(utils);

    expect((base.match!("hover:text", mutableCtx) as any)?.matcher).toEqual("text");
    mutableCtx.generator.config.separators = ["#"];
    expect((base.match!("hover#text", mutableCtx) as any)?.matcher).toEqual("text");
  });

  it("rebuilds multi-pseudo matchers when configured separators change", () => {
    const mutableCtx = { generator: { config: { separators: [":"] } } } as any;
    const [, multi] = createPseudoClassesAndElements(utils);

    expect((multi.match!("selection:text", mutableCtx) as any[])?.[0]?.matcher).toEqual("text");
    mutableCtx.generator.config.separators = ["#"];
    expect((multi.match!("selection#text", mutableCtx) as any[])?.[0]?.matcher).toEqual("text");
  });

  it("rebuilds pseudo-function matchers when configured separators change", () => {
    const mutableCtx = { generator: { config: { separators: [":"] } } } as any;
    const v = createPseudoClassFunctions(utils);

    expect((v.match!("not-hover:text", mutableCtx) as any)?.matcher).toEqual("text");
    mutableCtx.generator.config.separators = ["#"];
    expect((v.match!("not-hover#text", mutableCtx) as any)?.matcher).toEqual("text");
  });

  it("matches a tagged pseudo (group-hover:)", () => {
    const v = createTaggedPseudoClassMatcher("group", ".group", " ", utils);
    const r: any = v.match!("group-hover:text", ctx);
    expect(r?.matcher).toBe("text");
    expect(v.match!("group-nope", ctx)).toBeUndefined();
  });

  it("leaves a tagged arbitrary pseudo unsorted when no word table matches", () => {
    const v = createTaggedPseudoClassMatcher("group", ".group", " ", utils);
    const r: any = v.match!("group-[&:focus]:text", ctx);
    const handled = r?.handle({ prefix: ".target" }, (input: any) => input);

    expect(handled?.sort).toEqual(undefined);
  });

  it("rebuilds tagged pseudo matchers when configured separators change", () => {
    const mutableCtx = { generator: { config: { separators: [":"] } } } as any;
    const v = createTaggedPseudoClassMatcher("group", ".group", " ", utils);

    expect((v.match!("group-hover:text", mutableCtx) as any)?.matcher).toEqual("text");
    mutableCtx.generator.config.separators = ["#"];
    expect((v.match!("group-hover#text", mutableCtx) as any)?.matcher).toEqual("text");
  });
});
