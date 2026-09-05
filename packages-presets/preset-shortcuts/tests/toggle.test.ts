import { describe, expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetShortcuts } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetShortcuts()] });

describe("toggle geometry and fallback", () => {
  it("derives thumb travel from the track width instead of one thumb width", async () => {
    const { css } = await generator.generate("toggle", { preflights: false });

    expect(css.includes("container-type:inline-size")).toEqual(true);
    expect(css.includes("translate:calc(100cqw - 100% - 0.25rem) 0")).toEqual(true);
    expect(css.includes("translate:calc(-100cqw + 100% + 0.25rem) 0")).toEqual(true);
    expect(css.includes(":dir(rtl)")).toEqual(true);
    expect(css.includes("transition:translate 150ms ease-out")).toEqual(true);
  });

  it("restores native inputs and keeps a visible non-native thumb in forced colors", async () => {
    const { css } = await generator.generate("toggle", { preflights: false });
    const forcedColors = css.slice(css.indexOf("@media (forced-colors: active)"));

    expect(forcedColors.includes(".toggle:is(input){appearance:auto;")).toEqual(true);
    expect(forcedColors.includes(".toggle:is(input)::before{display:none;")).toEqual(true);
    expect(forcedColors.includes(".toggle::before{border-width:1px;")).toEqual(true);
    expect(forcedColors.includes("border-style:solid;")).toEqual(true);
  });
});
