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
  assertRule("reset:html", "");
  assertReset("reset:h1", ".reset\\:h1{font:unset;}");
  assertReset("reset:h6", ".reset\\:h6{font:unset;}");
  assertReset("reset:a", ".reset\\:a{color:inherit;text-decoration:none;}");
  assertReset("reset:button", ".reset\\:button{-webkit-appearance:none;appearance:none;display:inline-block;border-radius:0;background:none;color:inherit;font:inherit;font-weight:normal;font-style:normal;letter-spacing:inherit;text-align:inherit;text-indent:initial;}");
  assertReset("reset:input-text", ".reset\\:input-text{-webkit-appearance:none;appearance:none;display:block;border-radius:0;background:none;color:inherit;font:inherit;font-weight:normal;font-style:normal;letter-spacing:inherit;text-align:start;text-indent:initial;cursor:text;}");
  assertReset("reset:select", ".reset\\:select{-webkit-appearance:none;appearance:none;display:inline-block;border-radius:0;background:none;color:inherit;font:inherit;font-weight:normal;font-style:normal;letter-spacing:inherit;text-align:start;text-indent:initial;}");
  assertReset("reset:textarea", ".reset\\:textarea{-webkit-appearance:none;appearance:none;display:block;border-radius:0;background:none;color:inherit;font:inherit;font-weight:normal;font-style:normal;letter-spacing:inherit;text-align:start;text-indent:initial;cursor:text;white-space:pre-wrap;}");
  assertReset("reset:li", ".reset\\:li{display:block;text-align:unset;}");
  assertReset("reset:ol", ".reset\\:ol{list-style:none;}");
  assertReset("reset:ul", ".reset\\:ul{list-style:none;}");
  assertReset("reset:menu", ".reset\\:menu{list-style:none;}");
  assertRule("reset:inherit", "");
  assertRule("reset:$reset", "");
  assertRule("reset:input", "");
  assertRule("reset:article", "");
  assertRule("all:initial", "");
  assertRule("all:$reset", "");

  assertMerge(["reset:li", "reset:ul"], "reset:ul");
  assertMerge(["reset:li", "reset:article"], "reset:article");
  assertMerge(["reset:li!", "reset:ul"], "reset:li!");
  assertMerge(["reset:li@hover", "reset:ul"], "reset:li@hover reset:ul");
  assertMerge(["reset:li@hover", "reset:ul@hover"], "reset:ul@hover");
  assertMerge(["p:4", "reset:li"], "p:4 reset:li");
  assertMerge(["reset:li", "p:4"], "reset:li p:4");
  assertMerge(["d:list-item", "reset:li"], "d:list-item reset:li");
  assertMerge(["reset:li", "d:list-item"], "reset:li d:list-item");

  it("emits every reset in the resets layer, before shortcuts and utilities", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const resets = ["reset:h1", "reset:h2", "reset:h3", "reset:h4", "reset:h5", "reset:h6", "reset:a", "reset:button", "reset:select", "reset:textarea", "reset:input-text", "reset:li", "reset:ol", "reset:ul", "reset:menu"];
    const result = await generator.generate([...resets, "inline-center", "d:inline-flex"], { preflights: false, minify: true });
    const layered = result.getLayer("resets") ?? "";
    for (const token of resets) expect(layered.includes(`.${token.replace(":", "\\:")}`)).toEqual(true);

    // Cascade contract: a display-setting shortcut wins over a reset's display.
    const css = String(result.css);
    expect(css.indexOf("reset\\:button") < css.indexOf(".inline-center")).toEqual(true);
    expect(css.indexOf(".inline-center") < css.indexOf("d\\:inline-flex")).toEqual(true);
  });

  it("composes element-specific declarations with the foundational preflight", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: "on-demand" })] });
    const result = await generator.generate("reset:li", { preflights: true, minify: true, safelist: false });

    expect((result.getLayer("preflights") ?? "").startsWith(resetPreflightCSS)).toEqual(true);
    expect(result.getLayer("resets")).toEqual(".reset\\:li{display:block;text-align:unset;}");
  });

  it("emits only the element-specific delta when preflights are disabled", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: false })] });
    const css = (await generator.generate("reset:li", { preflights: true, minify: true })).css;

    expect(css).toEqual(".reset\\:li{display:block;text-align:unset;}");
  });
});
