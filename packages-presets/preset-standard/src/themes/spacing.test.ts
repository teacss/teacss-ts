import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertRule } from "../../tests/testers";
import { presetStandard } from "../index";

describe("default spacing", () => {
  assertRule("p:4", ".p\\:4{padding:calc(var(--spacing) * 4);}");
  assertRule("gap:5x", ".gap\\:5x{gap:var(--spacing-5x);}");
  assertRule("m:-4x", ".m\\:-4x{margin:calc(var(--spacing-4x) * -1);}");

  it("defines a fixed rem base and derives the existing nonlinear named scale", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
    const { css } = await generator.generate("");
    expect(css).toContain("--spacing:0.25rem;");
    expect(css).toContain("--spacing-1x:var(--spacing);");
    expect(css).toContain("--spacing-2x:calc(var(--spacing) * 2);");
    expect(css).toContain("--spacing-3x:calc(var(--spacing) * 3);");
    expect(css).toContain("--spacing-4x:calc(var(--spacing) * 4);");
    expect(css).toContain("--spacing-5x:calc(var(--spacing) * 6);");
    expect(css).toContain("--spacing-6x:calc(var(--spacing) * 8);");
    expect(css).toContain("--spacing-7x:calc(var(--spacing) * 10);");
    expect(css).toContain("--spacing-8x:calc(var(--spacing) * 12);");
    expect(css).toContain("--spacing-9x:calc(var(--spacing) * 16);");
    expect(css).not.toContain("scaling");
  });

  it("keeps the base dependency for an on-demand named spacing token", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: "on-demand", variablePrefix: "custom-" })] });
    const { css } = await generator.generate("gap:5x");
    expect(css).toContain("--spacing-5x:calc(var(--spacing) * 6);");
    expect(css).toContain("--spacing:0.25rem;");
    expect(css).not.toContain("--spacing-6x:");
    expect(css).not.toContain("scaling");
  });

  it("preserves explicit base and named values", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: "on-demand" })],
      theme: { spacing: { DEFAULT: "2px", "4x": "1rem", "5x": "calc(var(--spacing) * 8)" } },
    });
    const { css } = await generator.generate("p:4 gap:4x m:5x");
    expect(css).toContain("--spacing:2px;");
    expect(css).toContain("--spacing-4x:1rem;");
    expect(css).toContain("--spacing-5x:calc(var(--spacing) * 8);");
    expect(css).not.toContain("var(--scaling");
  });

  it("treats $scaling as an ordinary custom property that no default reads", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
    const { css } = await generator.generate("$scaling:0.5 gap:5x");
    expect(css).toContain("--scaling:0.5;");
    expect(css.match(/var\(--scaling/g)).toBeNull();
  });

  it("lets a responsive html --spacing override win over the zero-specificity default", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
    const { css } = await generator.generate("$spacing:0.125rem@sm p:4 gap:5x");
    const base = css.search(/:where\(html\)\{[^}]*--spacing:0\.25rem;/);
    const media = css.lastIndexOf("@media (min-width: 768px)", css.indexOf("--spacing:0.125rem;"));
    const override = css.indexOf(".\\$spacing\\:0\\.125rem\\@sm{--spacing:0.125rem;}");
    expect(media).toBeGreaterThan(base);
    // The default sits on :where(html) (0,0,0) before the utility (0,1,0), so the override wins at 768px.
    expect(base).toBeGreaterThan(-1);
    expect(override).toBeGreaterThan(base);
    expect(css).toContain("padding:calc(var(--spacing) * 4);");
    expect(css).toContain("--spacing-5x:calc(var(--spacing) * 6);");
  });
});
