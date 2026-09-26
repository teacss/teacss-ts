import { describe, expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { themeBodies } from "../tests/theme-css";
import { contextDependencies, contextDependencyCSS } from "./context-dependencies";
import { presetStandard } from "./index";

describe("context invalidation dependencies", () => {
  test("keeps a distinct private invalid property for every root and descendant dependency", () => {
    const dependencies = contextDependencies({}, { modes: { dark: {}, contrast: {} }, rolePalettes: { primary: ["blue"], neutral: ["slate"] } });
    const names = dependencies.flatMap((utility) => utility.entries.map(([property]) => property));
    expect(new Set(names).size).toBe(names.length);
    expect(names).toContain("--T-context-mode-dark-root");
    expect(names).toContain("--T-context-mode-dark-descendants");
    expect(dependencies.every((utility) => utility.entries.length === 1 && utility.entries[0][1] === "initial")).toBe(true);
    expect(dependencies.every((utility) => utility.layer === "preflights" && utility.parent === undefined)).toBe(true);
    expect(dependencies.map((utility) => utility.selector)).toContain(':where([data-css-primary="blue"]) *');
    expect(dependencies.map((utility) => utility.selector)).toContain(":where([data-css-mode])");
    expect(dependencies.map((utility) => utility.selector)).toContain(":where([data-css-primary]) *");
    expect(contextDependencyCSS({}, { rolePalettes: { primary: ["blue"] } })).not.toMatch(/\[data-(?:mode|theme)(?:[\]~\s=])/);
    // The shared CSS reader checks zero specificity and exactly one private
    // initial-valued declaration before excluding these from scoped mappings.
    expect(themeBodies(contextDependencyCSS({}, { rolePalettes: { primary: ["blue"] } }))).toEqual([]);
  });

  test("honors default, custom, and empty private prefixes and explicit mode aliases", () => {
    for (const variablePrefix of [undefined, "ui-", ""]) {
      const prefix = variablePrefix ?? "T-";
      const dependencies = contextDependencies({ variablePrefix, modeSelectors: { dark: ".night", light: ".day" } });
      expect(dependencies.every((utility) => String(utility.entries[0][0]).startsWith(`--${prefix}context-`))).toBe(true);
      expect(dependencies.map((utility) => utility.selector)).toContain(":where(:is(.night))");
      expect(dependencies.map((utility) => utility.selector)).toContain(":where(:is(.day)) *");
      expect(themeBodies(contextDependencyCSS({ variablePrefix }, {}))).toEqual([]);
    }
  });

  test("mode conditions retain invalidation support when managed theme preflights are disabled", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: false })], theme: { semanticColors: { probe: "red" } } });
    for (const preflights of [true, false]) {
      const generated = await generator.generate("opacity:40@dark opacity:80@light", { preflights, minify: true });
      expect(generated.css).toContain("@scope");
      expect(generated.css).toContain("--T-context-mode-dark-root:initial;");
      expect(generated.css).toContain("--T-context-mode-light-descendants:initial;");
      expect(generated.css).not.toContain("--color-probe:");
      expect(generated.css).not.toContain("--font-family-sans:");
    }
    expect((await generator.generate("d:block", { minify: true })).css).toBe(".d\\:block{display:block;}");
  });

  test("the scoped-mapping reader rejects managed or weighted declarations outside a scope", () => {
    for (const css of [":where([data-css-mode]){--color-probe:initial;}", "[data-css-mode]{--T-context-marker-mode-root:initial;}", ":where([data-css-mode]){--T-context-marker-mode-root:1;}", ":where([data-css-mode]){--T-context-marker-mode-root:initial;--color-probe:initial;}"]) {
      expect(() => themeBodies(css)).toThrow("Expected a theme @scope region");
    }
  });
});
