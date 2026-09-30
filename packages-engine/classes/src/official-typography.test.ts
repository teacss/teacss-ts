import { describe, expect, it } from "bun:test";
import { cn, recipe } from "./index";
import { createRuntime } from "./merge";

const regressions = [
  ["text-3x heading-5x", "heading-5x"],
  ["heading-5x text-3x", "text-3x"],
  ["text-3x! heading-5x", "text-3x!"],
  ["text-3x heading-5x!", "heading-5x!"],
  ["text-3x! heading-5x!", "heading-5x!"],
  ["heading-3x! text-5x text-7x! heading-1x", "text-7x!"],
  ["text-3x@sm heading-5x@sm", "heading-5x@sm"],
  ["text-3x heading-5x@sm", "text-3x heading-5x@sm"],
  ["text-3x@hover@sm heading-5x@sm@hover", "text-3x@hover@sm heading-5x@sm@hover"],
  ["text-3x@hover@hover heading-5x@hover", "text-3x@hover@hover heading-5x@hover"],
  ["text-3x@lang-zh-CN heading-5x@lang-zh-cn", "heading-5x@lang-zh-cn"],
  ["text-3x!@!lang-zh-CN heading-5x@!lang-zh-cn", "text-3x!@!lang-zh-CN"],
  ["text-3x@lang-zh heading-5x@lang-zh-Hans", "text-3x@lang-zh heading-5x@lang-zh-Hans"],
  ["text-3x@theme-DARK heading-5x@theme-dark", "text-3x@theme-DARK heading-5x@theme-dark"],
  ["text-3x p:2 heading-5x p:4", "heading-5x p:4"],
] as const;

describe("Official numbered typography merging", () => {
  it("puts all eighteen exact names in one group through the public cn entry", () => {
    const names = ["text", "heading"].flatMap((family) => Array.from({ length: 9 }, (_, index) => `${family}-${index + 1}x`));
    for (const earlier of names) {
      for (const later of names) expect(cn(earlier, later)).toBe(later);
    }
    expect(cn("heading-2x before", "text-5x between", "heading-3x after")).toBe("before between heading-3x after");
  });

  it("preserves importance, ordered conditions and the winning spelling", () => {
    for (const [input, expected] of regressions) expect(cn(input)).toBe(expected);
  });

  it("keeps semantic shortcuts, lookalikes and declarations outside the group", () => {
    const outside = ["text-0x", "text-10x", "text-01x", "heading-0x", "heading-10x", "heading-01x", "Text-3x", "heading-3X", "text-3x-more", "my-text-3x", "text-body", "text-control", "heading-inherit", "custom-title", "text:3x", "heading:3x", "text-3x:value"];
    for (const token of outside) {
      expect(cn("text-3x", token)).toBe(`text-3x ${token}`);
      expect(cn(token, "heading-5x!")).toBe(`${token} heading-5x!`);
    }
  });

  it("retains individual and complete atomic overrides in either order", () => {
    const atomics = ["font-size:4x", "letter-spacing:4x", "line-height:4x", "font-size:4x letter-spacing:4x line-height:4x"];
    for (const shortcut of ["text-3x", "heading-3x", "text-3x!", "heading-3x!"]) {
      for (const atomic of atomics) {
        for (const declarations of [
          atomic,
          atomic
            .split(" ")
            .map((token) => `${token}!`)
            .join(" "),
        ]) {
          expect(cn(shortcut, declarations)).toBe(`${shortcut} ${declarations}`);
          expect(cn(declarations, shortcut)).toBe(`${declarations} ${shortcut}`);
        }
      }
    }
  });

  it("merges normalized inputs and expanded groups", () => {
    expect(cn("text-2x", [false, { "heading-4x": true }, ["text-6x"]])).toBe("text-6x");
    expect(cn`text-2x ${"heading-4x"}`).toBe("heading-4x");
    expect(cn("{text-2x;heading-4x}@hover", "text-6x@hover")).toBe("text-6x@hover");
    expect(cn("{text-2x;{heading-4x;text-6x}@focus}@hover")).toBe("text-2x@hover text-6x@focus@hover");
  });

  for (const options of [{}, { tupleCache: false }, { resultCache: false }, { descriptorCache: false }, { tupleCache: false, resultCache: false, descriptorCache: false, epochLimit: 2 }]) {
    it("keeps runtime results stable with " + JSON.stringify(options), () => {
      const runtime = createRuntime(options);
      for (let round = 0; round < 3; round++) {
        for (const [input, expected] of regressions) expect(runtime.cn(input)).toBe(expected);
        expect(runtime.mergePrepared([runtime.prepareFragment("text-3x p:2"), runtime.prepareFragment("heading-5x")], "text-7x p:4")).toBe("text-7x p:4");
      }
    });
  }
});

describe("Official numbered typography in public recipes", () => {
  it("merges defaults, variants, compounds, extensions and caller overrides", () => {
    const parent = recipe({
      defaults: "text-2x p:2",
      variants: { size: { large: "heading-4x" } },
    });
    const child = recipe({
      extend: parent,
      compoundVariants: [{ size: "large", className: "text-5x" }],
    });
    expect(parent()).toBe("text-2x p:2");
    expect(parent({ size: "large" })).toBe("p:2 heading-4x");
    expect(child({ size: "large" })).toBe("p:2 text-5x");
    expect(child({ size: "large", className: "heading-7x font-size:8x" })).toBe("p:2 heading-7x font-size:8x");
    expect(child({ size: "large", className: "{heading-7x;text-8x}@hover" })).toBe("p:2 text-5x text-8x@hover");
  });

  it("keeps slots independent and honors importance in each caller override", () => {
    const title = recipe({
      defaults: { label: "text-2x", description: "text-3x" },
      variants: { prominent: { true: { label: "heading-5x!" } } },
      compoundVariants: [{ prominent: true, className: { description: "text-4x" } }],
    });
    const slots = title({ prominent: true });
    expect(slots.label({ className: "text-7x" })).toBe("heading-5x!");
    expect(slots.label({ className: "text-7x!" })).toBe("text-7x!");
    expect(slots.description()).toBe("text-4x");
    expect(slots.description({ className: "heading-6x line-height:7x" })).toBe("heading-6x line-height:7x");
  });
});
