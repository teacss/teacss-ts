import { expect, it } from "bun:test";
import { createGenerator, type UtilObject, VirtualKey } from "@teacss/core";
import { transform } from "lightningcss";
import { assertRule } from "../../tests/testers";
import { presetStandard } from "../index";
import { postprocessEasing } from "./easing";

assertRule("animation:[1s_cubic-bezier(calc(-1),-2,calc(2),3)_spin]", ".animation\\:\\[1s_cubic-bezier\\(calc\\(-1\\)\\,-2\\,calc\\(2\\)\\,3\\)_spin\\]{animation:1s cubic-bezier(clamp(0,calc(-1),1),-2,clamp(0,calc(2),1),3) spin;}");
assertRule("transition:[opacity_1s_cubic-bezier(calc(-1),0,calc(2),1)]", ".transition\\:\\[opacity_1s_cubic-bezier\\(calc\\(-1\\)\\,0\\,calc\\(2\\)\\,1\\)\\]{transition:opacity 1s cubic-bezier(clamp(0,calc(-1),1),0,clamp(0,calc(2),1),1);}");
assertRule("animation:[1s_cubic-bezier(-1,0,2,1)_spin]", ".animation\\:\\[1s_cubic-bezier\\(-1\\,0\\,2\\,1\\)_spin\\]{animation:1s cubic-bezier(-1,0,2,1) spin;}");
assertRule('content:["cubic-bezier(calc(-1),0,calc(2),1)"]', '.content\\:\\[\\"cubic-bezier\\(calc\\(-1\\)\\,0\\,calc\\(2\\)\\,1\\)\\"\\]{content:"cubic-bezier(calc(-1),0,calc(2),1)";}');

it("protects named animation shorthand and keyframes without rewriting custom properties", async () => {
  const curve = "cubic-bezier(calc(-1),-2,calc(2),3)";
  const generator = await createGenerator({
    presets: [presetStandard()],
    theme: {
      timing: { custom: curve },
      modes: { dark: { preflightBase: { "--timing-custom": curve } } },
      animation: { keyframes: { custom: `from{animation-timing-function:${curve};opacity:0}to{opacity:1}` }, timingFns: { custom: curve } },
    },
  });
  const { css } = await generator.generate(["animation-timing:custom", "animation:custom"]);
  const optimized = transform({ filename: "theme.css", code: Buffer.from(css), minify: true }).code.toString();
  expect(optimized).toContain(`--timing-custom:${curve}`);
  expect(optimized).toContain("animation:1s cubic-bezier(0,-2,1,3)");
  expect(optimized).toContain("animation-timing-function:cubic-bezier(0,-2,1,3)");
  expect(optimized).not.toContain("animation-timing-function:cubic-bezier(-1");
});

it("leaves feature queries and selectors unchanged", () => {
  const query = "@supports (animation-timing-function:cubic-bezier(calc(-1),0,calc(2),1))";
  const utility: UtilObject = {
    selector: ".curve",
    parent: query,
    layer: undefined,
    sort: undefined,
    noMerge: undefined,
    entries: [["animation-timing-function", "cubic-bezier(calc(-1),0,calc(2),1)"]],
  };
  postprocessEasing(utility);
  expect(utility.parent).toBe(query);
  expect(utility.selector).toBe(".curve");
  expect(utility.entries).toEqual([["animation-timing-function", "cubic-bezier(clamp(0,calc(-1),1),0,clamp(0,calc(2),1),1)"]]);
});

it("only prepares easing declarations inside keyframe blocks", () => {
  const curve = "cubic-bezier(calc(-1),0,calc(2),1)";
  const guarded = "cubic-bezier(clamp(0,calc(-1),1),0,clamp(0,calc(2),1),1)";
  const before = `from{--curve:${curve};--block:{animation-timing-function:${curve}};content:"};${curve}";/* } */ANIMATION-TIMING-FUNCTION/**/:${curve}}50%,to{transition:opacity 1s ${curve};--curve:${curve}}`;
  const utility: UtilObject = {
    selector: "@keyframes custom",
    parent: undefined,
    layer: undefined,
    sort: undefined,
    noMerge: undefined,
    entries: [[VirtualKey, before]],
  };
  postprocessEasing(utility);
  expect(utility.entries).toEqual([[VirtualKey, before.replace(`FUNCTION/**/:${curve}`, `FUNCTION/**/:${guarded}`).replace(`transition:opacity 1s ${curve}`, `transition:opacity 1s ${guarded}`)]]);
});
