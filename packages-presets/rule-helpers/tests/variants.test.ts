import { describe, expect, it } from "bun:test";
import { variantGetBracket, variantGetParameter, variantMatcher, variantParentMatcher } from "@teacss/rule-helpers";

// Minimal stand-in for the plugin context the matchers read.
const ctx = { generator: { config: { separators: [":"] } } } as any;

describe("variantGetBracket", () => {
  it("extracts a bracket body and the trailing separator", () => {
    expect(variantGetBracket("foo-", "foo-[1px]:rest", [":"])).toEqual(["[1px]", "rest", ":"]);
  });

  it("returns an empty separator when none follows", () => {
    expect(variantGetBracket("foo-", "foo-[1px]end", [":"])).toEqual(["[1px]", "end", ""]);
  });

  it("returns undefined without a bracket", () => {
    expect(variantGetBracket("foo-", "foo-bar", [":"])).toBeUndefined();
  });
});

describe("variantGetParameter", () => {
  it("splits prefix-name and the rest", () => {
    expect(variantGetParameter("group-", "group-hover:rest", [":"])).toEqual(["hover", "rest", ""]);
  });

  it("captures a /label", () => {
    expect(variantGetParameter("group-", "group-hover/foo:rest", [":"])).toEqual(["hover", "rest", "foo"]);
  });

  it("returns undefined when the prefix does not match", () => {
    expect(variantGetParameter("group-", "peer-hover:rest", [":"])).toBeUndefined();
  });
});

describe("variantMatcher (unit)", () => {
  it("matches the name + separator and applies the handler", () => {
    const v = variantMatcher("dark", () => ({ selector: ".dark" }));
    expect(v.name).toBe("dark");
    const handler: any = v.match!("dark:text:red", ctx);
    expect(handler.matcher).toBe("text:red");
    expect(handler.handle({ selector: "x" }, (x: any) => x)).toEqual({ selector: ".dark" });
  });

  it("returns undefined when the name does not match", () => {
    const v = variantMatcher("dark", () => ({}));
    expect(v.match!("light:text", ctx)).toBeUndefined();
  });

  it("returns an array for multiple handlers", () => {
    const v = variantMatcher("dark", [() => ({ selector: ".a" }), () => ({ selector: ".b" })]);
    const handlers = v.match!("dark:x", ctx);
    expect(Array.isArray(handlers)).toBe(true);
    expect((handlers as any[]).length).toBe(2);
  });

  it("rebuilds its matcher when configured separators change", () => {
    const mutableCtx = { generator: { config: { separators: [":"] } } } as any;
    const v = variantMatcher("dark", () => ({}));

    expect((v.match!("dark:text", mutableCtx) as any)?.matcher).toEqual("text");
    mutableCtx.generator.config.separators = ["#"];
    expect((v.match!("dark#text", mutableCtx) as any)?.matcher).toEqual("text");
  });
});

describe("variantParentMatcher", () => {
  it("wraps the rule in the given parent", () => {
    const v = variantParentMatcher("dark", "@media (prefers-color-scheme: dark)");
    const handler: any = v.match!("dark:text", ctx);
    expect(handler.matcher).toBe("text");
    expect(handler.handle({ parent: "" }, (x: any) => x).parent).toBe("@media (prefers-color-scheme: dark)");
  });

  it("chains onto an existing parent with $$", () => {
    const v = variantParentMatcher("dark", "@media dark");
    const handler: any = v.match!("dark:x", ctx);
    expect(handler.handle({ parent: "@media a" }, (x: any) => x).parent).toBe("@media a $$ @media dark");
  });

  it("rebuilds its matcher when configured separators change", () => {
    const mutableCtx = { generator: { config: { separators: [":"] } } } as any;
    const v = variantParentMatcher("dark", "@media dark");

    expect((v.match!("dark:text", mutableCtx) as any)?.matcher).toEqual("text");
    mutableCtx.generator.config.separators = ["#"];
    expect((v.match!("dark#text", mutableCtx) as any)?.matcher).toEqual("text");
  });
});
