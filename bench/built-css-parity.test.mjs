import { describe, expect, it } from "bun:test";
import { validateBuiltCssDeclarations } from "./built-css-parity.mjs";

const pairs = [
  { declaration: "padding:1px", tailwind: "p-[1px]", tea: "p:[1px]" },
  { declaration: "width:2px", tailwind: "w-[2px]", tea: "w:[2px]" },
];

describe("built CSS declaration parity", () => {
  it("validates target declarations while ignoring non-utility scaffold rules", () => {
    const result = validateBuiltCssDeclarations({
      cssSources: [String.raw`:root{color-scheme:light}@layer utilities{.p\:\[1px\]{padding:1px}.w\:\[2px\]{width:2px}}`],
      pairs,
      side: "teacss",
    });

    expect(result).toEqual({ declarations: 2 });
  });

  it("rejects missing, incorrect, and compound target output", () => {
    expect(() => validateBuiltCssDeclarations({ cssSources: [String.raw`.p\:\[1px\]{padding:1px}`], pairs, side: "teacss" })).toThrow("missing");
    expect(() => validateBuiltCssDeclarations({ cssSources: [String.raw`.p\:\[1px\]{padding:2px}.w\:\[2px\]{width:2px}`], pairs, side: "teacss" })).toThrow("mismatch");
    expect(() => validateBuiltCssDeclarations({ cssSources: [String.raw`.p\:\[1px\]:hover{padding:1px}.w\:\[2px\]{width:2px}`], pairs, side: "teacss" })).toThrow("compound");
    expect(() => validateBuiltCssDeclarations({ cssSources: [String.raw`@media (max-width:0px){.p\:\[1px\]{padding:1px}.w\:\[2px\]{width:2px}}`], pairs, side: "teacss" })).toThrow("conditional at-rule");
  });
});
