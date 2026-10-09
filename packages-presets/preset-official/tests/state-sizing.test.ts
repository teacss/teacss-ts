import { describe, expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

describe("Official state and sizing contracts", () => {
  it("uses content-sized text controls with responsive density floors", async () => {
    for (const name of ["input", "btn", "file-input"]) {
      const { css } = await generator.generate(name, { preflights: false });
      expect(css).toContain("block-size:auto;");
      expect(css).toMatch(/min-block-size:(?:var\(--teacss-official-control-size,)?calc\(var\(--spacing\) \* 9\)\)?;/u);
      expect(css).toMatch(/min-block-size:(?:var\(--teacss-official-control-size,)?calc\(var\(--spacing\) \* 8\)\)?;/u);
      expect(css).not.toMatch(new RegExp(`\\.${name}\\{(?:[^}]*;)?height:`, "u"));
    }
    const { css } = await generator.generate("input-shell", { preflights: false });
    expect(css).not.toContain("height:100%");
  });

  it("proxies disabled feedback from the toggle's direct native input", async () => {
    const { css } = await generator.generate("toggle", { preflights: false });
    expect(css).toMatch(/\.toggle:has\(>input:disabled\)[^{]*\{opacity:64%;\}/);
    expect(css).toContain(".toggle:has(>input:disabled){cursor:not-allowed;}");
    expect(css).not.toContain(":has(input:disabled)");
  });

  it("gives dropdowns a logical minimum capped by the available viewport", async () => {
    const { css } = await generator.generate("dropdown-panel", { preflights: false });
    const minimum = "min-inline-size:min(calc(var(--spacing) * 32),max(0px,calc(100vw - 2rem)))";
    expect(css).toContain(minimum);
    expect(css.indexOf(minimum)).toBeGreaterThan(css.indexOf("min-inline-size:calc(var(--spacing) * 0)"));
    expect(css).not.toContain("min-width:");
  });

  it("keeps footer padding, negative margin and inset on the same spacing scale", async () => {
    const { css } = await generator.generate("modal-footer", { preflights: false });
    for (const size of [4, 8]) {
      expect(css).toContain(`padding-block-end:calc(var(--spacing) * ${size})`);
      expect(css).toContain(`margin-block-end:calc(var(--spacing) * -${size})`);
      expect(css).toContain(`inset-block-end:calc(var(--spacing) * -${size})`);
    }
  });

  it("stops display exit transitions immediately when a modal or sheet is hidden", async () => {
    const { css } = await generator.generate("modal--motion sheet-motion", { preflights: false });
    expect(css).toContain(".modal--motion[hidden]");
    expect(css).toContain(".sheet-motion[hidden]");
    expect(css).toContain("{transition:none;}");
  });
});
