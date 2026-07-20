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
  assertRule("reset:html", "");
  assertRule("reset:h1", ".reset\\:h1{box-sizing:border-box;font:unset;margin:0;}");
  assertRule("reset:h6", ".reset\\:h6{box-sizing:border-box;font:unset;margin:0;}");
  assertRule("reset:a", ".reset\\:a{box-sizing:border-box;color:inherit;text-decoration:none;-webkit-tap-highlight-color:transparent;}");
  assertRule(
    "reset:button",
    ".reset\\:button{box-sizing:border-box;-webkit-appearance:none;appearance:none;display:inline-block;margin:0;padding:0;border:0;border-radius:0;background:none;color:inherit;font:inherit;font-weight:normal;font-style:normal;letter-spacing:inherit;text-align:inherit;text-indent:initial;-webkit-tap-highlight-color:transparent;}",
  );
  assertRule(
    "reset:input-text",
    ".reset\\:input-text{box-sizing:border-box;-webkit-appearance:none;appearance:none;display:block;margin:0;padding:0;border:0;border-radius:0;background:none;color:inherit;font:inherit;font-weight:normal;font-style:normal;letter-spacing:inherit;text-align:start;text-indent:initial;-webkit-tap-highlight-color:transparent;cursor:text;}",
  );
  assertRule(
    "reset:select",
    ".reset\\:select{box-sizing:border-box;-webkit-appearance:none;appearance:none;display:inline-block;margin:0;padding:0;border:0;border-radius:0;background:none;color:inherit;font:inherit;font-weight:normal;font-style:normal;letter-spacing:inherit;text-align:start;text-indent:initial;-webkit-tap-highlight-color:transparent;}",
  );
  assertRule(
    "reset:textarea",
    ".reset\\:textarea{box-sizing:border-box;-webkit-appearance:none;appearance:none;display:block;margin:0;padding:0;border:0;border-radius:0;background:none;color:inherit;font:inherit;font-weight:normal;font-style:normal;letter-spacing:inherit;text-align:start;text-indent:initial;-webkit-tap-highlight-color:transparent;cursor:text;white-space:pre-wrap;}",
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

  it("emits a complete reset profile when document preflights are disabled", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: false })] });
    const css = (await generator.generate("reset:li", { preflights: true, minify: true })).css;

    expect(css).toEqual(".reset\\:li{box-sizing:border-box;margin:0;padding:0;border:0 solid;display:block;text-align:unset;}");
  });
});
