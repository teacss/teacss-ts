import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertMerge, assertReset, assertRule } from "../../tests/testers";
import { presetStandard } from "../index";
import { resetPreflightCSS } from "../preflights/reset";

describe("element reset profiles", () => {
  // Reset profiles are bare class names: `reset` is not a CSS property, and a
  // profile is an opaque bundle whose output cannot be inferred from the token.
  assertReset("reset-heading", ".reset-heading{font:unset;}");
  assertReset("reset-list", ".reset-list{list-style:none;}");
  assertReset("reset-button", ".reset-button{-webkit-appearance:none;appearance:none;display:inline-block;border-radius:0;background:none;color:inherit;font:inherit;font-weight:normal;font-style:normal;letter-spacing:inherit;text-align:inherit;text-indent:initial;}");
  assertReset("reset-select", ".reset-select{-webkit-appearance:none;appearance:none;display:inline-block;border-radius:0;background:none;color:inherit;font:inherit;font-weight:normal;font-style:normal;letter-spacing:inherit;text-align:start;text-indent:initial;}");
  assertReset("reset-textarea", ".reset-textarea{-webkit-appearance:none;appearance:none;display:block;border-radius:0;background:none;color:inherit;font:inherit;font-weight:normal;font-style:normal;letter-spacing:inherit;text-align:start;text-indent:initial;cursor:text;white-space:pre-wrap;}");
  assertReset("reset-input", ".reset-input{-webkit-appearance:none;appearance:none;display:block;border-radius:0;background:none;color:inherit;font:inherit;font-weight:normal;font-style:normal;letter-spacing:inherit;text-align:start;text-indent:initial;cursor:text;}");
  assertReset("reset-checkbox", ".reset-checkbox{-webkit-appearance:none;appearance:none;display:inline-block;border-radius:0;background:none;color:inherit;}");
  assertReset("reset-radio", ".reset-radio{-webkit-appearance:none;appearance:none;display:inline-block;border-radius:50%;background:none;color:inherit;}");

  // The retired `reset:<profile>` prefix matches nothing; `reset` is not a property.
  assertRule("reset:h1", "");
  assertRule("reset:h6", "");
  assertRule("reset:a", "");
  assertRule("reset:li", "");
  assertRule("reset:ol", "");
  assertRule("reset:ul", "");
  assertRule("reset:menu", "");
  assertRule("reset:button", "");
  assertRule("reset:select", "");
  assertRule("reset:textarea", "");
  assertRule("reset:input-text", "");
  assertRule("reset-input-text", "");
  assertRule("reset:html", "");
  assertRule("reset:inherit", "");
  assertRule("reset:$reset", "");
  assertRule("reset:input", "");
  assertRule("reset:article", "");
  assertRule("all:initial", "");
  assertRule("all:$reset", "");

  // Retired element deltas are plain token combinations, with no profile.
  assertRule("text-color:inherit", ".text-color\\:inherit{color:inherit;}");
  assertRule("decoration-line:none", ".decoration-line\\:none{text-decoration-line:none;}");
  assertRule("text-align:unset", ".text-align\\:unset{text-align:unset;}");

  // One profile per element; direct utilities are never dropped.
  assertMerge(["reset-list", "reset-heading"], "reset-heading");
  assertMerge(["reset-button", "reset-select"], "reset-select");
  assertMerge(["reset-list!", "reset-heading"], "reset-list!");
  assertMerge(["reset-list@hover", "reset-heading"], "reset-list@hover reset-heading");
  assertMerge(["reset-list@hover", "reset-heading@hover"], "reset-heading@hover");
  assertMerge(["p:4", "reset-list"], "p:4 reset-list");
  assertMerge(["reset-list", "p:4"], "reset-list p:4");
  assertMerge(["d:list-item", "reset-list"], "d:list-item reset-list");
  assertMerge(["reset-list", "d:list-item"], "reset-list d:list-item");
  assertMerge(["reset-button", "d:block"], "reset-button d:block");
  assertMerge(["reset-checkbox", "reset-radio"], "reset-radio");
  assertMerge(["reset-radio", "rd:0"], "reset-radio rd:0");

  it("emits every reset in the resets layer, before shortcuts and utilities", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const resets = ["reset-heading", "reset-list", "reset-button", "reset-select", "reset-textarea", "reset-input", "reset-checkbox", "reset-radio"];
    const result = await generator.generate([...resets, "inline-centered", "d:inline-flex"], { preflights: false, minify: true });
    const layered = result.getLayer("resets") ?? "";
    for (const token of resets) expect(layered.includes(`.${token}`)).toEqual(true);

    // Cascade contract: a display-setting shortcut wins over a reset's display.
    const css = String(result.css);
    expect(css.indexOf(".reset-button") < css.indexOf(".inline-centered")).toEqual(true);
    expect(css.indexOf(".inline-centered") < css.indexOf("d\\:inline-flex")).toEqual(true);
  });

  it("composes element-specific declarations with the foundational preflight", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: "on-demand" })] });
    const result = await generator.generate("reset-list", { preflights: true, minify: true, safelist: false });

    expect((result.getLayer("preflights") ?? "").startsWith(resetPreflightCSS)).toEqual(true);
    expect(result.getLayer("resets")).toEqual(".reset-list{list-style:none;}");
  });
});

describe("reset profile distinctness", () => {
  it("gives every profile a different body, so no two names share one output", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const names = ["reset-heading", "reset-list", "reset-button", "reset-select", "reset-textarea", "reset-input", "reset-checkbox", "reset-radio"];
    const bodies = await Promise.all(
      names.map(async (name) => {
        const result = await generator.generate(name, { preflights: false, minify: true });
        return (result.getLayer("resets") ?? "").replace(/^[^{]*/, "");
      }),
    );

    expect(new Set(bodies).size).toEqual(names.length);
  });

  it("keeps the checkbox and radio bundles free of typography declarations", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });

    for (const name of ["reset-checkbox", "reset-radio"]) {
      const css = (await generator.generate(name, { preflights: false, minify: true })).getLayer("resets") ?? "";
      for (const noise of ["font", "letter-spacing", "text-align", "text-indent", "cursor"]) {
        expect(css.includes(`${noise}:`)).toEqual(false);
      }
    }
  });
});
