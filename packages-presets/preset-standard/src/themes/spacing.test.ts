import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertRule } from "../../tests/testers";
import { presetStandard } from "../index";

describe("default spacing scaling", () => {
  assertRule("$scaling:0.5@sm", "@media (min-width: 768px){.\\$scaling\\:0\\.5\\@sm{--scaling:0.5;}}");
  assertRule("p:4", ".p\\:4{padding:calc(var(--spacing) * 4);}");
  assertRule("gap:5x", ".gap\\:5x{gap:var(--spacing-5x);}");
  assertRule("m:-4x", ".m\\:-4x{margin:calc(var(--spacing-4x) * -1);}");

  it("scales only the base unit and derives the existing nonlinear named scale", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
    const { css } = await generator.generate("");
    expect(css).toContain("--spacing:calc(0.25rem * var(--scaling, 1));");
    expect(css).toContain("--spacing-1x:var(--spacing);");
    expect(css).toContain("--spacing-2x:calc(var(--spacing) * 2);");
    expect(css).toContain("--spacing-3x:calc(var(--spacing) * 3);");
    expect(css).toContain("--spacing-4x:calc(var(--spacing) * 4);");
    expect(css).toContain("--spacing-5x:calc(var(--spacing) * 6);");
    expect(css).toContain("--spacing-6x:calc(var(--spacing) * 8);");
    expect(css).toContain("--spacing-7x:calc(var(--spacing) * 10);");
    expect(css).toContain("--spacing-8x:calc(var(--spacing) * 12);");
    expect(css).toContain("--spacing-9x:calc(var(--spacing) * 16);");
    expect(css).not.toContain("--scaling:");
  });

  it("keeps the base dependency for an on-demand named spacing token", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: "on-demand", variablePrefix: "custom-" })] });
    const { css } = await generator.generate("gap:5x");
    expect(css).toContain("--spacing-5x:calc(var(--spacing) * 6);");
    expect(css).toContain("--spacing:calc(0.25rem * var(--scaling, 1));");
    expect(css).not.toContain("--spacing-6x:");
    expect(css).not.toContain("--scaling:");
    expect(css).not.toContain("--custom-scaling");
  });

  it("preserves explicit base and named values without wrapping them in scaling", async () => {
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

  it("uses configured breakpoints and emits the existing scaling utility without preflight", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: false })], theme: { breakpoint: { sm: "40rem" } } });
    const { css } = await generator.generate("$scaling:0.5@sm gap:5x", { minify: true });
    expect(css).toContain("@media (min-width: 40rem)");
    expect(css).toContain("--scaling:0.5;");
    expect(css).toContain("gap:var(--spacing-5x);");
    expect(css).not.toContain("--spacing:");
    expect(css).not.toContain("--spacing-5x:");
  });
});
