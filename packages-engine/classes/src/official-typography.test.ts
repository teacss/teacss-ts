import { describe, expect, it } from "bun:test";
import { cn, recipe } from "./index";
import { createRuntime } from "./merge";

const regressions = [
  ["label-3x heading-5x", "heading-5x"],
  ["heading-5x label-3x", "label-3x"],
  ["label-3x! heading-5x", "label-3x!"],
  ["label-3x heading-5x!", "heading-5x!"],
  ["label-3x! heading-5x!", "heading-5x!"],
  ["heading-3x! label-5x label-7x! heading-1x", "label-7x!"],
  ["label-3x@sm heading-5x@sm", "heading-5x@sm"],
  ["label-3x heading-5x@sm", "label-3x heading-5x@sm"],
  ["label-3x@hover@sm heading-5x@sm@hover", "label-3x@hover@sm heading-5x@sm@hover"],
  ["label-3x@hover@hover heading-5x@hover", "label-3x@hover@hover heading-5x@hover"],
  ["label-3x@lang-zh-CN heading-5x@lang-zh-cn", "heading-5x@lang-zh-cn"],
  ["label-3x!@!lang-zh-CN heading-5x@!lang-zh-cn", "label-3x!@!lang-zh-CN"],
  ["label-3x@lang-zh heading-5x@lang-zh-Hans", "label-3x@lang-zh heading-5x@lang-zh-Hans"],
  ["label-3x@theme-DARK heading-5x@theme-dark", "label-3x@theme-DARK heading-5x@theme-dark"],
  ["label-3x p:2 heading-5x p:4", "heading-5x p:4"],
] as const;

describe("Official numbered typography merging", () => {
  it("puts all 54 exact names in one group through the public cn entry", () => {
    const names = ["label", "prose", "heading"].flatMap((family) => Array.from({ length: 9 }, (_, index) => [`${family}-${index + 1}x`, `${family}-${index + 1}x-mono`]).flat());
    for (const earlier of names) {
      for (const later of names) expect(cn(earlier, later)).toBe(later);
    }
    expect(cn("heading-2x before", "label-5x between", "heading-3x after")).toBe("before between heading-3x after");
  });

  it("preserves importance, ordered conditions and the winning spelling", () => {
    for (const [input, expected] of regressions) expect(cn(input)).toBe(expected);
  });

  it("keeps semantic shortcuts, lookalikes and declarations outside the group", () => {
    const outside = ["text-3x", "text-body", "label-0x", "label-10x", "label-01x", "heading-0x", "heading-10x", "heading-01x", "Text-3x", "heading-3X", "label-3x-more", "my-label-3x", "label-body", "label-control", "heading-inherit", "custom-title", "text:3x", "heading:3x", "label-3x:value"];
    for (const token of outside) {
      expect(cn("label-3x", token)).toBe(`label-3x ${token}`);
      expect(cn(token, "heading-5x!")).toBe(`${token} heading-5x!`);
    }
  });

  it("retains individual and complete atomic overrides in either order", () => {
    const atomics = ["font-size:4x", "letter-spacing:4x", "line-height:4x", "font-size:4x letter-spacing:4x line-height:4x"];
    for (const shortcut of ["label-3x", "heading-3x", "label-3x!", "heading-3x!"]) {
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
    expect(cn("label-2x", [false, { "heading-4x": true }, ["label-6x"]])).toBe("label-6x");
    expect(cn`label-2x ${"heading-4x"}`).toBe("heading-4x");
    expect(cn("{label-2x;heading-4x}@hover", "label-6x@hover")).toBe("label-6x@hover");
    expect(cn("{label-2x;{heading-4x;label-6x}@focus}@hover")).toBe("label-2x@hover label-6x@focus@hover");
  });

  for (const options of [{}, { tupleCache: false }, { resultCache: false }, { descriptorCache: false }, { tupleCache: false, resultCache: false, descriptorCache: false, epochLimit: 2 }]) {
    it("keeps runtime results stable with " + JSON.stringify(options), () => {
      const runtime = createRuntime(options);
      for (let round = 0; round < 3; round++) {
        for (const [input, expected] of regressions) expect(runtime.cn(input)).toBe(expected);
        expect(runtime.mergePrepared([runtime.prepareFragment("label-3x p:2"), runtime.prepareFragment("heading-5x")], "label-7x p:4")).toBe("label-7x p:4");
      }
    });
  }
});

describe("Official numbered typography in public recipes", () => {
  it("merges defaults, variants, compounds, extensions and caller overrides", () => {
    const parent = recipe({
      defaults: "label-2x p:2",
      variants: { size: { large: "heading-4x" } },
    });
    const child = recipe({
      extend: parent,
      compoundVariants: [{ size: "large", className: "label-5x" }],
    });
    expect(parent()).toBe("label-2x p:2");
    expect(parent({ size: "large" })).toBe("p:2 heading-4x");
    expect(child({ size: "large" })).toBe("p:2 label-5x");
    expect(child({ size: "large", className: "heading-7x font-size:8x" })).toBe("p:2 heading-7x font-size:8x");
    expect(child({ size: "large", className: "{heading-7x;label-8x}@hover" })).toBe("p:2 label-5x label-8x@hover");
  });

  it("keeps slots independent and honors importance in each caller override", () => {
    const title = recipe({
      defaults: { label: "label-2x", description: "label-3x" },
      variants: { prominent: { true: { label: "heading-5x!" } } },
      compoundVariants: [{ prominent: true, className: { description: "label-4x" } }],
    });
    const slots = title({ prominent: true });
    expect(slots.label({ className: "label-7x" })).toBe("heading-5x!");
    expect(slots.label({ className: "label-7x!" })).toBe("label-7x!");
    expect(slots.description()).toBe("label-4x");
    expect(slots.description({ className: "heading-6x line-height:7x" })).toBe("heading-6x line-height:7x");
  });
});
