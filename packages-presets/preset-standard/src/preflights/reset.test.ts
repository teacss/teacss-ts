import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../index";
import { preflightReset, resetPreflightCSS } from "./reset";

describe("preflightReset", () => {
  it("emits the foundational universal and document-root reset", async () => {
    const css =
      (await preflightReset().getCSS({
        theme: {},
        generator: {} as never,
      })) ?? "";

    expect(css).toEqual(
      ":where(*), :where(*)::before, :where(*)::after { box-sizing: border-box; } ::backdrop { box-sizing: border-box; } :where(*) { margin: 0; padding: 0; border: 0 solid; } :where(html, :host) { line-height: 1.5; -webkit-text-size-adjust: 100%; tab-size: 4; font-family: var(--font-family-sans, 'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji'); font-feature-settings: normal; font-variation-settings: normal; -webkit-tap-highlight-color: transparent; }",
    );
  });

  it("keeps its font-family theme dependency on demand and is disabled with all preflights", async () => {
    const onDemandGenerator = await createGenerator({
      presets: [presetStandard({ preflight: "on-demand" })],
      theme: { fontFamily: { sans: "AuditSans" } },
    });
    const disabledGenerator = await createGenerator({
      presets: [presetStandard({ preflight: false })],
    });

    const onDemand = await onDemandGenerator.generate("", { preflights: true, minify: true, safelist: false });
    const disabled = await disabledGenerator.generate("", { preflights: true, minify: true, safelist: false });

    expect(onDemand.getLayer("preflights")).toEqual(`${resetPreflightCSS}:where(:root){--font-family-sans:AuditSans;}`);
    expect(disabled.getLayer("preflights")).toEqual("");
  });
});
