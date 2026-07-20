import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertMerge, assertRule } from "../../tests/testers";
import { presetStandard } from "../index";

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
  assertRule(
    "reset:html",
    ".reset\\:html{box-sizing:border-box;margin:0;padding:0;border:0 solid;color:var(--default-font-color, #111827);font-family:var(--font-family-sans, ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji');font-size:var(--default-font-size, 16px);font-weight:400;font-style:normal;line-height:1.5;letter-spacing:0;tab-size:4;overflow-wrap:break-word;-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;font-feature-settings:normal;font-variation-settings:normal;}",
  );
  assertRule("reset:li", ".reset\\:li{box-sizing:border-box;margin:0;padding:0;border:0 solid;display:block;text-align:unset;}");
  assertRule("reset:ol", ".reset\\:ol{box-sizing:border-box;margin:0;padding:0;border:0 solid;list-style:none;}");
  assertRule("reset:ul", ".reset\\:ul{box-sizing:border-box;margin:0;padding:0;border:0 solid;list-style:none;}");
  assertRule("reset:menu", ".reset\\:menu{box-sizing:border-box;margin:0;padding:0;border:0 solid;list-style:none;}");
  assertRule("reset:initial", "");
  assertRule("reset:inherit", "");
  assertRule("reset:unset", "");
  assertRule("reset:revert", "");
  assertRule("reset:revert-layer", "");
  assertRule("reset:$reset", "");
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

  it("emits a complete reset profile when document preflights are disabled", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: false })] });
    const css = (await generator.generate("reset:li", { preflights: true, minify: true })).css;

    expect(css).toEqual(".reset\\:li{box-sizing:border-box;margin:0;padding:0;border:0 solid;display:block;text-align:unset;}");
  });
});
