import { describe, expect, it } from "bun:test";
import { presetStandard } from "@teacss/preset-standard";
import { generate, optimize } from "./index";

describe("@teacss/rsbuild generate", () => {
  it("extracts + generates the utilities used in inline content (no PostCSS)", async () => {
    const { css, utilities } = await generate({
      config: { presets: [presetStandard()] },
      contents: [`<div class="p:4 bg-color:red-500 flex"></div>`],
    });
    expect(utilities).toBeGreaterThan(0);
    expect(css).toContain(".p\\:4");
    expect(css).toContain(".bg-color\\:red-500");
    expect(css).toContain("--spacing"); // preflight theme var emitted alongside
  });

  it("only emits utilities that appear in content", async () => {
    const { css } = await generate({
      config: { presets: [presetStandard()] },
      contents: [`<div class="flex"></div>`],
    });
    expect(css).toContain(".flex");
    expect(css).not.toContain(".grid{");
  });
});

describe("@teacss/rsbuild optimize", () => {
  it("minifies", async () => {
    const { css } = await optimize(".a {\n  color: red;\n}\n", { targets: { safari: 11 << 16 } });
    expect(css).not.toContain("\n");
    expect(css).toContain("color:red");
  });

  it("adds vendor prefixes per targets (the autoprefixing PostCSS never did)", async () => {
    const { css } = await optimize(".a{user-select:none}", { targets: { safari: 11 << 16, chrome: 50 << 16 } });
    expect(css).toContain("-webkit-user-select");
  });

  it("skips a malformed rule instead of throwing (errorRecovery)", async () => {
    const { css, skipped } = await optimize(".ok{color:red}.bad{width:var(--a b)}", {});
    expect(css).toContain(".ok");
    expect(skipped).toBeGreaterThan(0);
  });
});
