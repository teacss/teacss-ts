import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertMerge, assertRule } from "../../tests/testers";
import { presetStandard } from "../index";

describe("paired physical and logical sizing", () => {
  assertRule("dimensions:4x", ".dimensions\\:4x{width:var(--spacing-4x);height:var(--spacing-4x);}");
  assertRule("min-dimensions:auto", ".min-dimensions\\:auto{min-width:auto;min-height:auto;}");
  assertRule("max-dimensions:none", ".max-dimensions\\:none{max-width:none;max-height:none;}");
  assertRule("size:screen", ".size\\:screen{inline-size:100vi;block-size:100vb;}");
  assertRule("min-size:1c", ".min-size\\:1c{min-inline-size:var(--container-1c);min-block-size:var(--container-1c);}");
  assertRule("max-size:$a", ".max-size\\:\\$a{max-inline-size:var(--a);max-block-size:var(--a);}");
  assertRule("dimensions:screen", ".dimensions\\:screen{width:100vw;height:100vh;}");
  assertRule("dimensions:auto", ".dimensions\\:auto{width:auto;height:auto;}");
  assertRule("dimensions:none", "");
  assertRule("max-size:auto", "");
  assertRule("size:[10px_20px]", "");
  assertRule("min-dimensions:-4", "");

  assertMerge(["dimensions:4x", "dimensions:6x"], "dimensions:6x");
  assertMerge(["dimensions:4x", "w:8"], "dimensions:4x w:8");
  assertMerge(["dimensions:4x", "w:8", "h:10"], "w:8 h:10");
  assertMerge(["dimensions:4x", "h:10", "w:8"], "h:10 w:8");
  assertMerge(["w:8", "h:10", "dimensions:4x"], "dimensions:4x");
  assertMerge(["dimensions:4x!", "w:8", "h:10"], "dimensions:4x!");
  assertMerge(["dimensions:4x!", "w:8", "h:10!"], "dimensions:4x! h:10!");
  assertMerge(["dimensions:4x", "w:8@md", "h:10@md"], "dimensions:4x w:8@md h:10@md");
  assertMerge(["min-dimensions:4x", "min-w:8", "min-h:10"], "min-w:8 min-h:10");
  assertMerge(["max-dimensions:4x", "max-w:8", "max-h:10"], "max-w:8 max-h:10");
  assertMerge(["size:4x", "inline-size:8", "block-size:10"], "inline-size:8 block-size:10");
  assertMerge(["min-size:4x", "min-inline-size:8", "min-block-size:10"], "min-inline-size:8 min-block-size:10");
  assertMerge(["max-size:4x", "max-inline-size:8", "max-block-size:10"], "max-inline-size:8 max-block-size:10");
  assertMerge(["dimensions:4x", "inline-size:8", "block-size:10"], "dimensions:4x inline-size:8 block-size:10");
});

describe("width sizing rules", () => {
  assertRule("w:auto", ".w\\:auto{width:auto;}");
  assertRule("w:a", "");
  assertRule("w:full", "");
  assertRule("w:100%", ".w\\:100\\%{width:100%;}");
  assertRule("w:1c", ".w\\:1c{width:var(--container-1c);}");
  assertRule("w:1x", ".w\\:1x{width:var(--spacing-1x);}");
  assertRule("w:4", ".w\\:4{width:calc(var(--spacing) * 4);}");
  assertRule("w:0.5", ".w\\:0\\.5{width:calc(var(--spacing) * 0.5);}");
  assertRule("w:1/2", ".w\\:1\\/2{width:50%;}");
  assertRule("w:px", ".w\\:px{width:1px;}");
  assertRule("w:1q", ".w\\:1q{width:1q;}");
  assertRule("w:screen", ".w\\:screen{width:100vw;}");
  assertRule("w:dvw", ".w\\:dvw{width:100dvw;}");
  assertRule("w:min", ".w\\:min{width:min-content;}");
  assertRule("w:fit", ".w\\:fit{width:fit-content;}");
  assertRule("w:stretch", ".w\\:stretch{width:stretch;}");
  assertRule("w:contain", ".w\\:contain{width:contain;}");
  assertRule("w:[calc(100%_-_2rem)]", ".w\\:\\[calc\\(100\\%_-_2rem\\)\\]{width:calc(100% - 2rem);}");
  assertRule("w:$x|2px", ".w\\:\\$x\\|2px{width:var(--x, 2px);}");
  assertRule("w:inherit", ".w\\:inherit{width:inherit;}");
  assertRule("w:4!", ".w\\:4\\!{width:calc(var(--spacing) * 4) !important;}");
  assertRule("w:none", "");
  assertRule("w:$x,2px", "");
  assertRule("w:foo", "");
  assertRule("w:-4", "");
  assertRule("w:-10px", "");
  assertRule("w:-1rem", "");
  assertRule("w:-1%", "");
  assertRule("w:-1/2", "");
  assertRule("w:1/-2", "");
  assertRule("w:1/0", "");
  assertRule("w:[-2px]", "");
  assertRule("w:[calc(-2px)]", ".w\\:\\[calc\\(-2px\\)\\]{width:calc(-2px);}");
  assertRule("w:[NONE]", "");

  // Sizing properties are single-value; multi-component lists never match.
  assertRule("w:[10px_20px]", "");
  assertRule("h:[10px_20px]", "");
  assertRule("min-w:[10px_20px]", "");
  assertRule("max-w:[10px_20px]", "");
  assertRule("min-h:[10px_20px]", "");
  assertRule("max-h:[10px_20px]", "");
  assertRule("inline-size:[10px_20px]", "");
  assertRule("block-size:[10px_20px]", "");
  assertRule("min-inline-size:[10px_20px]", "");
  assertRule("max-inline-size:[10px_20px]", "");
  assertRule("min-block-size:[10px_20px]", "");
  assertRule("max-block-size:[10px_20px]", "");
});

describe("width clamp sizing rules", () => {
  assertRule("min-w:4", ".min-w\\:4{min-width:calc(var(--spacing) * 4);}");
  assertRule("min-w:auto", ".min-w\\:auto{min-width:auto;}");
  assertRule("min-w:contain", ".min-w\\:contain{min-width:contain;}");
  assertRule("min-w:none", "");

  assertRule("max-w:9c", ".max-w\\:9c{max-width:var(--container-9c);}");
  assertRule("max-w:none", ".max-w\\:none{max-width:none;}");
  assertRule("max-w:contain", ".max-w\\:contain{max-width:contain;}");
  assertRule("max-w:auto", "");
  assertRule("max-w:[auto]", "");
  assertRule("max-w:[AUTO]", "");
  assertRule("max-w:-2", "");
});

describe("height sizing rules", () => {
  assertRule("h:4", ".h\\:4{height:calc(var(--spacing) * 4);}");
  assertRule("h:screen", ".h\\:screen{height:100vh;}");
  assertRule("h:dvh", ".h\\:dvh{height:100dvh;}");
  assertRule("h:none", "");

  assertRule("min-h:1/2", ".min-h\\:1\\/2{min-height:50%;}");
  assertRule("min-h:none", "");
  assertRule("max-h:none", ".max-h\\:none{max-height:none;}");
  assertRule("max-h:auto", "");
});

describe("logical inline-size rules", () => {
  assertRule("inline-size:4", ".inline-size\\:4{inline-size:calc(var(--spacing) * 4);}");
  assertRule("inline-size:screen", ".inline-size\\:screen{inline-size:100vi;}");
  assertRule("inline-size:$x|2px", ".inline-size\\:\\$x\\|2px{inline-size:var(--x, 2px);}");
  assertRule("inline-size:4!", ".inline-size\\:4\\!{inline-size:calc(var(--spacing) * 4) !important;}");
  assertRule("inline-size:contain", ".inline-size\\:contain{inline-size:contain;}");
  assertRule("inline-size:none", "");

  assertRule("min-inline-size:4", ".min-inline-size\\:4{min-inline-size:calc(var(--spacing) * 4);}");
  assertRule("min-inline-size:screen", ".min-inline-size\\:screen{min-inline-size:100vi;}");
  assertRule("min-inline-size:none", "");
  assertRule("min-inline-size:a", "");
  assertRule("max-inline-size:9c", ".max-inline-size\\:9c{max-inline-size:var(--container-9c);}");
  assertRule("max-inline-size:screen", ".max-inline-size\\:screen{max-inline-size:100vi;}");
  assertRule("max-inline-size:none", ".max-inline-size\\:none{max-inline-size:none;}");
  assertRule("max-inline-size:auto", "");

  assertRule("x-size:4", "");
  assertRule("a-size:4", "");
  assertRule("min-a-size:4", "");
  assertRule("max-a-size:9c", "");
});

describe("logical block-size rules", () => {
  assertRule("block-size:4", ".block-size\\:4{block-size:calc(var(--spacing) * 4);}");
  assertRule("block-size:screen", ".block-size\\:screen{block-size:100vb;}");
  assertRule("block-size:dvh", ".block-size\\:dvh{block-size:100dvh;}");
  assertRule("block-size:none", "");

  assertRule("min-block-size:4", ".min-block-size\\:4{min-block-size:calc(var(--spacing) * 4);}");
  assertRule("min-block-size:screen", ".min-block-size\\:screen{min-block-size:100vb;}");
  assertRule("min-block-size:none", "");
  assertRule("max-block-size:full", "");
  assertRule("max-block-size:100%", ".max-block-size\\:100\\%{max-block-size:100%;}");
  assertRule("max-block-size:screen", ".max-block-size\\:screen{max-block-size:100vb;}");
  assertRule("max-block-size:none", ".max-block-size\\:none{max-block-size:none;}");
  assertRule("max-block-size:auto", "");
  assertRule("max-block-size:contain", ".max-block-size\\:contain{max-block-size:contain;}");

  assertRule("y-size:4", "");
  assertRule("c-size:4", "");
  assertRule("min-c-size:4", "");
  assertRule("max-c-size:100%", "");
});

describe("sizing merge behavior", () => {
  assertMerge(["w:4", "w:8"], "w:8");
  assertMerge(["min-w:4", "min-w:8"], "min-w:8");
  assertMerge(["max-h:4", "max-h:8"], "max-h:8");

  assertMerge(["inline-size:4", "inline-size:8"], "inline-size:8");
  assertMerge(["block-size:4", "block-size:8"], "block-size:8");
  assertMerge(["min-inline-size:4", "min-inline-size:8"], "min-inline-size:8");
  assertMerge(["max-block-size:100%", "max-block-size:8"], "max-block-size:8");

  assertMerge(["inline-size:4", "w:8"], "inline-size:4 w:8");
  assertMerge(["w:8", "inline-size:4"], "w:8 inline-size:4");
  assertMerge(["block-size:4", "h:8"], "block-size:4 h:8");
  assertMerge(["min-w:8", "min-inline-size:4"], "min-w:8 min-inline-size:4");
  assertMerge(["max-block-size:100%", "max-h:8"], "max-block-size:100% max-h:8");
  assertMerge(["max-h:8", "max-block-size:100%"], "max-h:8 max-block-size:100%");

  assertMerge(["inline-size:4!", "inline-size:8"], "inline-size:4!");
  assertMerge(["inline-size:4@hover", "inline-size:8"], "inline-size:4@hover inline-size:8");
  assertMerge(["inline-size:4@hover", "inline-size:8@hover"], "inline-size:8@hover");

  assertMerge(["w:4", "w:[bad]"], "w:[bad]");
});

describe("sizing reserved value precedence", () => {
  it("does not let custom theme keys rewrite or re-enable grammar keywords", async () => {
    const generator = await createGenerator({
      presets: [presetStandard()],
      theme: { container: { auto: "777px", none: "888px", contain: "999px", full: "1000px" } },
    });

    const maximumAuto = await generator.generate("max-w:auto", { minify: true, preflights: false });
    const preferredNone = await generator.generate("w:none", { minify: true, preflights: false });
    const contained = await generator.generate("w:contain", { minify: true, preflights: false });
    const maximumContained = await generator.generate("max-w:contain", { minify: true, preflights: false });
    const themedFull = await generator.generate("w:full", { minify: true, preflights: false });

    expect(maximumAuto.getLayer("utilities")).toEqual("");
    expect(preferredNone.getLayer("utilities")).toEqual("");
    expect(contained.getLayer("utilities")).toEqual(".w\\:contain{width:contain;}");
    expect(maximumContained.getLayer("utilities")).toEqual(".max-w\\:contain{max-width:contain;}");
    // `full` is no longer a grammar keyword, so a custom container key owns the name.
    expect(themedFull.getLayer("utilities")).toEqual(".w\\:full{width:var(--container-full);}");
  });
});
