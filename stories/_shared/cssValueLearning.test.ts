import { describe, expect, test } from "bun:test";
import { cssLearningDeclarations, explainCssDeclarations } from "./cssValueLearning";

describe("cssLearningDeclarations", () => {
  test("parses minified CSS declarations into property/value pairs", () => {
    expect(cssLearningDeclarations("padding:var(--spacing-1x);color:red;")).toEqual([
      { property: "padding", value: "var(--spacing-1x)" },
      { property: "color", value: "red" },
    ]);
  });
});

describe("explainCssDeclarations", () => {
  test("explains a single public declaration as a beginner-readable sentence", () => {
    expect(explainCssDeclarations("padding:var(--spacing-1x);")).toBe("Sets padding to var(--spacing-1x).");
  });

  test("summarizes multi-declaration utilities without hiding helper variables", () => {
    expect(explainCssDeclarations("--T-space-x-reverse:0;margin-inline-start:calc(var(--spacing-2x) * calc(1 - var(--T-space-x-reverse)));margin-inline-end:calc(var(--spacing-2x) * var(--T-space-x-reverse));")).toBe(
      "Sets margin-inline-start and margin-inline-end together. Helper --T-space-x-reverse custom property supports the generated value.",
    );
  });

  test("explains helper-only utilities as custom property definitions", () => {
    expect(explainCssDeclarations("--T-gradient-from:red;")).toBe("Defines --T-gradient-from as red.");
  });
});
