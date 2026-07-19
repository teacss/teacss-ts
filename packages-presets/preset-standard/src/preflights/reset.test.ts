import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../index";
import { preflightReset, resetPreflightCSS } from "./reset";

describe("preflightReset", () => {
  it("emits the document reset without removing every keyboard focus indicator", async () => {
    const css =
      (await preflightReset().getCSS({
        theme: {},
        generator: {} as never,
      })) ?? "";

    expect(css.includes(":where(html) { color: var(--default-font-color, #111827);")).toEqual(true);
    expect(css.includes(":where(*, *::before, *::after) { box-sizing: border-box; }")).toEqual(true);
    expect(css.includes(":where(:focus) { outline: none; }")).toEqual(false);
    expect(css.includes(":where(:focus-visible) { outline: auto; }")).toEqual(true);
    expect(css.includes("/*")).toEqual(false);
    expect(css.includes("\n")).toEqual(false);
  });

  it("lets the titled abbreviation rule win over the general abbreviation reset", () => {
    expect(resetPreflightCSS.indexOf(":where(abbr, acronym)") < resetPreflightCSS.indexOf(":where(abbr[title])")).toEqual(true);
  });

  it("applies inherited form styles after the all-unset control resets", () => {
    const sharedControlRule = ":where(button,input,select,optgroup,textarea,::file-selector-button)";
    const buttonControlReset = ":where(button,select,[type='button']";
    const textControlReset = ":where(textarea,input:not([type='button']";

    expect(resetPreflightCSS.indexOf(sharedControlRule) > resetPreflightCSS.indexOf(buttonControlReset)).toEqual(true);
    expect(resetPreflightCSS.indexOf(sharedControlRule) > resetPreflightCSS.indexOf(textControlReset)).toEqual(true);
  });

  it("stays enabled for on-demand theme variables and is disabled with all preflights", async () => {
    const onDemandGenerator = await createGenerator({
      presets: [presetStandard({ preflight: "on-demand" })],
    });
    const disabledGenerator = await createGenerator({
      presets: [presetStandard({ preflight: false })],
    });

    const onDemand = await onDemandGenerator.generate("", { preflights: true, minify: true, safelist: false });
    const disabled = await disabledGenerator.generate("", { preflights: true, minify: true, safelist: false });

    expect(onDemand.getLayer("preflights")).toEqual(resetPreflightCSS);
    expect(disabled.getLayer("preflights")).toEqual("");
  });
});
