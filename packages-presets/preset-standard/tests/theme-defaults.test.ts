import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard, type Theme } from "../src";
import { assertMatched, assertRule } from "./testers";

describe("DEFAULT theme keys", () => {
  assertRule("p:DEFAULT", ".p\\:DEFAULT{padding:var(--spacing);}");
  assertRule("m:DEFAULT", ".m\\:DEFAULT{margin:var(--spacing);}");
  assertRule("i:DEFAULT", ".i\\:DEFAULT{inset:var(--spacing);}");
  assertRule("m:-DEFAULT", ".m\\:-DEFAULT{margin:calc(var(--spacing) * -1);}");
  assertRule("scroll-p:DEFAULT", ".scroll-p\\:DEFAULT{scroll-padding:var(--spacing);}");
  assertMatched("p:-DEFAULT", []);
  assertMatched("blur:DEFAULT backdrop-blur:DEFAULT drop-shadow:DEFAULT transition-timing:DEFAULT animation-timing:DEFAULT", []);

  const theme: Theme = {
    spacing: { DEFAULT: "3px" },
    blur: { DEFAULT: "4px" },
    dropShadow: { DEFAULT: ["0 0 2px red", "0 0 3px blue"] },
    timing: { DEFAULT: "linear" },
    themes: { roomy: { spacing: { DEFAULT: "6px" }, blur: { DEFAULT: "8px" }, timing: { DEFAULT: "ease-in" } } },
  };
  const tokens = ["p:DEFAULT", "m:-DEFAULT", "space-x:DEFAULT", "space-y:-DEFAULT", "blur:DEFAULT", "backdrop-blur:DEFAULT", "drop-shadow:DEFAULT", "transition-timing:DEFAULT", "animation-timing:DEFAULT"];

  for (const preflight of [true, "on-demand", false] as const) {
    it(`references the declared default scale variables with preflight ${preflight}`, async () => {
      const generator = await createGenerator({ presets: [presetStandard({ preflight })], theme });
      const result = await generator.generate(tokens, { minify: true });
      const utilities = result.getLayer("utilities") ?? "";
      expect([...result.matched].sort()).toEqual([...tokens].sort());
      expect(utilities).toContain("padding:var(--spacing)");
      expect(utilities).toContain("margin:calc(var(--spacing) * -1)");
      expect(utilities).toContain("margin-left: calc(var(--spacing) * var(--T-space-x-reverse))");
      expect(utilities).toContain("margin-top: calc(calc(var(--spacing) * -1) * var(--T-space-y-reverse))");
      expect(utilities).toContain("--T-blur:blur(var(--blur))");
      expect(utilities).toContain("--T-backdrop-blur:blur(var(--blur))");
      expect(utilities).toContain("--T-drop-shadow:var(--drop-shadow)");
      expect(utilities).toContain("transition-timing-function:var(--timing)");
      expect(utilities).toContain("animation-timing-function:var(--timing)");
      expect(result.css).not.toMatch(/var\(--[^)]*-DEFAULT\)/);
      const preflights = result.getLayer("preflights") ?? "";
      if (preflight === false) expect(preflights).toBe("");
      else {
        expect(preflights).toContain("--spacing:3px;");
        expect(preflights).toContain("--spacing:6px;");
        expect(preflights).toContain("--blur:4px;");
        expect(preflights).toContain("--blur:8px;");
        expect(preflights).toContain("--drop-shadow:drop-shadow(0 0 2px red) drop-shadow(0 0 3px blue);");
        expect(preflights).toContain("--timing:linear;");
        expect(preflights).toContain("--timing:ease-in;");
        if (preflight === "on-demand") expect(preflights).not.toContain("--blur-9x:");
      }
    });
  }
});
