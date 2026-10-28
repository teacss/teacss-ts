import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { generate, parse, walk } from "css-tree";
import { themeBodies } from "../../tests/theme-css";
import { presetStandard } from "../index";
import { preflightReset, resetPreflightCSS } from "./reset";

function declarations(selector: string, css = resetPreflightCSS) {
  const result: Partial<Record<string, string>> = {};
  walk(parse(css), {
    visit: "Rule",
    enter(rule) {
      if (rule.prelude.type !== "SelectorList" || !rule.prelude.children.some((entry) => generate(entry) === selector)) return;
      rule.block.children.forEach((entry) => {
        if (entry.type === "Declaration") result[entry.property] = `${generate(entry.value)}${entry.important ? "!important" : ""}`;
      });
    },
  });
  return result;
}

describe("preflightReset", () => {
  it("restores grouped listbox option indentation after the universal padding reset", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const result = await generator.generate("", { minify: true, safelist: false });
    const selector = ":where(select:is([multiple],[size]) optgroup option)";

    expect(declarations(selector)).toEqual({ "padding-inline-start": "20px" });
    expect(declarations(selector, result.getLayer("preflights"))).toEqual({ "padding-inline-start": "20px" });
    expect(declarations(":where(option)")).toEqual({});
  });

  it("lets fieldsets shrink within their container without changing control behavior", () => {
    expect(declarations(":where(fieldset)")).toEqual({ "min-inline-size": "0" });
  });

  it("inherits file button typography without removing its native appearance", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const result = await generator.generate("", { minify: true, safelist: false });
    const expected = {
      font: "inherit",
      "font-feature-settings": "inherit",
      "font-variation-settings": "inherit",
      "letter-spacing": "inherit",
      color: "inherit",
    };
    expect(declarations(":where(input)::file-selector-button")).toEqual(expected);
    expect(declarations(":where(input)::file-selector-button", result.getLayer("preflights"))).toEqual(expected);
  });

  it.each([true, "on-demand"] as const)("prioritizes native hidden states over ordinary display with preflight %s", async (preflight) => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight })] });
    const result = await generator.generate("d:block d:flex d:none", { minify: true, safelist: false });
    for (const css of [resetPreflightCSS, result.getLayer("preflights")]) {
      expect(declarations(':where([hidden]:not([hidden="until-found"i]))', css)).toEqual({ display: "none!important" });
      expect(declarations(':where([hidden="until-found"i])', css)).toEqual({ display: "revert!important" });
    }
    expect(declarations(":where([hidden])")).toEqual({});
    expect(declarations(".d\\:block", result.css)).toEqual({ display: "block" });
    expect(declarations(".d\\:flex", result.css)).toEqual({ display: "flex" });
    expect(declarations(".d\\:none", result.css)).toEqual({ display: "none" });
  });

  it("normalizes small text and keeps superscripts and subscripts out of line sizing", () => {
    expect(declarations(":where(small)")).toEqual({ "font-size": "80%" });
    expect(declarations(":where(sub,sup)")).toEqual({ "font-size": "75%", "line-height": "0", position: "relative", "vertical-align": "baseline" });
    expect(declarations(":where(sub)")).toEqual({ bottom: "-0.25em" });
    expect(declarations(":where(sup)")).toEqual({ top: "-0.5em" });
  });

  it("marks only abbreviations with a title and aligns progress with text", () => {
    expect(declarations(":where(abbr[title])")).toEqual({ "text-decoration": "underline dotted" });
    expect(declarations(":where(abbr)")).toEqual({});
    expect(declarations(":where(progress)")).toEqual({ "vertical-align": "baseline" });
  });

  it("restores native dialog and popover auto margins without overriding their display, and inherits the page text color", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const result = await generator.generate("", { minify: true, safelist: false });
    expect(declarations(":where(dialog,[popover])")).toEqual({ margin: "auto", color: "inherit" });
    expect(declarations(":where(dialog,[popover])", result.getLayer("preflights"))).toEqual({ margin: "auto", color: "inherit" });
  });

  it("emits the foundational universal and document-root reset", async () => {
    const css =
      (await preflightReset().getCSS({
        theme: {},
        generator: {} as never,
      })) ?? "";

    expect(css).toEqual(resetPreflightCSS);
    expect(declarations(":where(*)")).toEqual({ "box-sizing": "border-box", margin: "0", padding: "0", border: "0 solid" });
    expect(declarations("::backdrop")["box-sizing"]).toEqual("border-box");
    expect(declarations(":where(html,:host)")["line-height"]).toEqual("1.5");
    expect(declarations(":where(html,:host)")["font-family"]?.startsWith("var(--font-family-sans,")).toEqual(true);
  });

  it("initializes pseudo-element borders without forcing pseudo-element content", () => {
    expect(declarations(":where(*)::before")["box-sizing"]).toEqual("border-box");
    expect(declarations(":where(*)::before").border).toEqual("0 solid");
    expect(declarations(":where(*)::after").border).toEqual("0 solid");
    expect(declarations(":where(*)::before").content).toEqual(undefined);
    expect(declarations(":where(*)::after").content).toEqual(undefined);
  });

  it("normalizes headings, links, and lists with zero-specificity element selectors", () => {
    expect(declarations(":where(h1,h2,h3,h4,h5,h6)")).toEqual({ "font-size": "inherit", "font-weight": "inherit" });
    expect(declarations(":where(a)")).toEqual({ color: "inherit", "text-decoration": "inherit" });
    expect(declarations(":where(ol,ul,menu)")).toEqual({ "list-style": "none" });
  });

  it("normalizes replaced-element alignment and constrains intrinsic images and videos", () => {
    expect(declarations(":where(img,svg,video,canvas,audio,iframe,embed,object)")).toEqual({ display: "block", "vertical-align": "middle" });
    expect(declarations(":where(img,video)")).toEqual({ "max-width": "100%", height: "auto" });
    expect(declarations(":where(audio:not([controls]))")).toEqual({ display: "none" });
  });

  it("preserves summary markers and semantic bold text", () => {
    expect(declarations(":where(summary)")).toEqual({ display: "list-item" });
    expect(declarations(":where(b,strong)")).toEqual({ "font-weight": "bolder" });
  });

  it("keeps horizontal rules visible and tables independent of browser spacing defaults", () => {
    expect(declarations(":where(hr)")).toEqual({ height: "0", color: "inherit", "border-top-width": "1px" });
    expect(declarations(":where(table)")).toEqual({ "text-indent": "0", "border-color": "inherit", "border-collapse": "collapse" });
  });

  it("lets form controls inherit application typography and text color", () => {
    expect(declarations(":where(button,input,optgroup,select,textarea)")).toEqual({
      font: "inherit",
      "font-feature-settings": "inherit",
      "font-variation-settings": "inherit",
      "letter-spacing": "inherit",
      color: "inherit",
      "background-color": "transparent",
      "border-radius": "0",
    });
    expect(declarations(":where(select:is([multiple],[size]) optgroup)")).toEqual({ "font-weight": "bolder" });
  });

  it("uses the theme monospace family for code without shrinking its font size", () => {
    const code = declarations(":where(code,kbd,samp,pre)");
    expect(code["font-size"]).toEqual("1em");
    expect(/^var\(--font-family-mono,.+monospace\)$/.test(code["font-family"] ?? "")).toEqual(true);
  });

  it("preserves native appearance and focus indicators without global transitions", () => {
    const unsafe: string[] = [];
    walk(parse(resetPreflightCSS), {
      visit: "Declaration",
      enter(entry) {
        const value = generate(entry.value);
        if ((entry.property.endsWith("appearance") && value === "none") || (entry.property === "outline" && (value === "none" || value === "0")) || entry.property.startsWith("transition")) {
          unsafe.push(`${entry.property}:${value}`);
        }
      },
    });
    expect(unsafe).toEqual([]);
  });

  it("keeps both font-family theme dependencies on demand", async () => {
    const onDemandGenerator = await createGenerator({
      presets: [presetStandard({ preflight: "on-demand" })],
      theme: { fontFamily: { sans: "AuditSans", mono: "AuditMono" } },
    });
    const onDemand = await onDemandGenerator.generate("", { preflights: true, minify: true, safelist: false });

    expect(themeBodies(onDemand.getLayer("preflights"))).toEqual(["--font-family-sans:AuditSans;--font-family-mono:AuditMono;"]);
    expect(declarations(":where(code,kbd,samp,pre)", onDemand.getLayer("preflights"))["font-size"]).toEqual("1em");
  });

  it("can be disabled at the preset or per-generation level", async () => {
    const disabledGenerator = await createGenerator({
      presets: [presetStandard({ preflight: false })],
    });
    const enabledGenerator = await createGenerator({ presets: [presetStandard()] });
    const disabled = await disabledGenerator.generate("d:block", { preflights: true, minify: true, safelist: false });
    const perGenerationDisabled = await enabledGenerator.generate("d:block", { preflights: false, safelist: false });

    for (const result of [disabled, perGenerationDisabled]) {
      expect(result.getLayer("preflights")).toEqual("");
      expect(result.css).not.toContain("[hidden]");
      expect(declarations(".d\\:block", result.css)).toEqual({ display: "block" });
    }
  });
});
