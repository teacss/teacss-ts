import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertMerge, assertReset, assertRule } from "../../tests/testers";
import { presetStandard } from "../index";
import { resetPreflightCSS } from "../preflights/reset";

describe("theme variables", () => {
  assertRule("m:$gap", ".m\\:\\$gap{margin:var(--gap);}");
  assertRule("p:$my-var", ".p\\:\\$my-var{padding:var(--my-var);}");

  assertRule("$size:2.5rem", ".\\$size\\:2\\.5rem{--size:2.5rem;}");
  assertRule("$gap:1rem", ".\\$gap\\:1rem{--gap:1rem;}");
  assertRule("$color-card-red:#f00", ".\\$color-card-red\\:\\#f00{--color-card-red:#f00;}");

  assertRule("$x:var(--y)", ".\\$x\\:var\\(--y\\){--x:var(--y);}");
  assertRule("$x:$y", ".\\$x\\:\\$y{--x:var(--y);}");
  assertRule("$x:$y|1rem", ".\\$x\\:\\$y\\|1rem{--x:var(--y, 1rem);}");
  assertRule("$x:$y,1rem", "");
  assertRule("$shadow:[0_0_4px_red]", ".\\$shadow\\:\\[0_0_4px_red\\]{--shadow:0 0 4px red;}");

  assertMerge(["m:$gap", "m:$my-var"], "m:$my-var");
  assertMerge(["p:$my-var", "p:$gap"], "p:$gap");
  assertMerge(["$gap:1rem", "$gap:2rem"], "$gap:2rem");
  assertMerge(["$x:var(--y)", "$x:$y"], "$x:$y");
  assertMerge(["$gap:1rem!", "$gap:2rem"], "$gap:1rem!");
  assertMerge(["$gap:1rem@hover", "$gap:2rem"], "$gap:1rem@hover $gap:2rem");
  assertMerge(["$gap:1rem@hover", "$gap:2rem@hover"], "$gap:2rem@hover");
  assertMerge(["$size:2.5rem", "$gap:1rem", "$color-card-red:#f00"], "$size:2.5rem $gap:1rem $color-card-red:#f00");
});

describe("element reset profiles", () => {
  // Reset profiles are bare class names: `reset` is not a CSS property, and a
  // profile is an opaque bundle whose output cannot be inferred from the token.
  assertReset("reset-heading", ".reset-heading{font:unset;}");
  assertReset("reset-list", ".reset-list{list-style:none;}");
  assertReset("reset-button", ".reset-button{-webkit-appearance:none;appearance:none;display:inline-block;border-radius:0;background:none;color:inherit;font:inherit;font-weight:normal;font-style:normal;letter-spacing:inherit;text-align:inherit;text-indent:initial;}");
  assertReset("reset-select", ".reset-select{-webkit-appearance:none;appearance:none;display:inline-block;border-radius:0;background:none;color:inherit;font:inherit;font-weight:normal;font-style:normal;letter-spacing:inherit;text-align:start;text-indent:initial;}");
  assertReset("reset-textarea", ".reset-textarea{-webkit-appearance:none;appearance:none;display:block;border-radius:0;background:none;color:inherit;font:inherit;font-weight:normal;font-style:normal;letter-spacing:inherit;text-align:start;text-indent:initial;cursor:text;white-space:pre-wrap;}");
  assertReset("reset-input-text", ".reset-input-text{-webkit-appearance:none;appearance:none;display:block;border-radius:0;background:none;color:inherit;font:inherit;font-weight:normal;font-style:normal;letter-spacing:inherit;text-align:start;text-indent:initial;cursor:text;}");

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

  it("emits every reset in the resets layer, before shortcuts and utilities", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const resets = ["reset-heading", "reset-list", "reset-button", "reset-select", "reset-textarea", "reset-input-text"];
    const result = await generator.generate([...resets, "inline-center", "d:inline-flex"], { preflights: false, minify: true });
    const layered = result.getLayer("resets") ?? "";
    for (const token of resets) expect(layered.includes(`.${token}`)).toEqual(true);

    // Cascade contract: a display-setting shortcut wins over a reset's display.
    const css = String(result.css);
    expect(css.indexOf(".reset-button") < css.indexOf(".inline-center")).toEqual(true);
    expect(css.indexOf(".inline-center") < css.indexOf("d\\:inline-flex")).toEqual(true);
  });

  it("composes element-specific declarations with the foundational preflight", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: "on-demand" })] });
    const result = await generator.generate("reset-list", { preflights: true, minify: true, safelist: false });

    expect((result.getLayer("preflights") ?? "").startsWith(resetPreflightCSS)).toEqual(true);
    expect(result.getLayer("resets")).toEqual(".reset-list{list-style:none;}");
  });
});
