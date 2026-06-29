import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("opacity (规范名,删 op)", () => {
  // W3C `<number> | <percentage>`. Integer → 0–100 percentage scale; decimal → number.
  assertRule("opacity:50", ".opacity\\:50{opacity:50%;}");
  assertRule("opacity:0", ".opacity\\:0{opacity:0%;}");
  assertRule("opacity:100", ".opacity\\:100{opacity:100%;}");
  // decimal → number (not `0.5%`)
  assertRule("opacity:0.5", ".opacity\\:0\\.5{opacity:0.5;}");
  assertRule("opacity:.5", ".opacity\\:\\.5{opacity:.5;}");
  assertRule("opacity:0.05", ".opacity\\:0\\.05{opacity:0.05;}");
  // explicit percentage / arbitrary / $var / global
  assertRule("opacity:50%", ".opacity\\:50\\%{opacity:50%;}");
  assertRule("opacity:[0.5]", ".opacity\\:\\[0\\.5\\]{opacity:0.5;}");
  assertRule("opacity:$x", ".opacity\\:\\$x{opacity:var(--x);}");
  assertRule("opacity:inherit", ".opacity\\:inherit{opacity:inherit;}");
  // 删除的别名 → 不再产出(v00.02)
  assertRule("op:50", "");
});

describe("mix-blend-mode (规范名 mix-blend,删 mix-blend-mode)", () => {
  // W3C `<blend-mode>` (16) + plus-darker/plus-lighter
  assertRule("mix-blend:multiply", ".mix-blend\\:multiply{mix-blend-mode:multiply;}");
  assertRule("mix-blend:normal", ".mix-blend\\:normal{mix-blend-mode:normal;}");
  assertRule("mix-blend:luminosity", ".mix-blend\\:luminosity{mix-blend-mode:luminosity;}");
  assertRule("mix-blend:plus-darker", ".mix-blend\\:plus-darker{mix-blend-mode:plus-darker;}");
  assertRule("mix-blend:plus-lighter", ".mix-blend\\:plus-lighter{mix-blend-mode:plus-lighter;}");
  assertRule("mix-blend:screen", ".mix-blend\\:screen{mix-blend-mode:screen;}");
  // arbitrary / $var / global
  assertRule("mix-blend:[multiply]", ".mix-blend\\:\\[multiply\\]{mix-blend-mode:multiply;}");
  assertRule("mix-blend:$x", ".mix-blend\\:\\$x{mix-blend-mode:var(--x);}");
  assertRule("mix-blend:inherit", ".mix-blend\\:inherit{mix-blend-mode:inherit;}");
  // 删除的别名 → 不再产出(v00.02)
  assertRule("mix-blend-mode:multiply", "");
});

describe("isolation", () => {
  assertRule("isolation:isolate", ".isolation\\:isolate{isolation:isolate;}");
  assertRule("isolation:auto", ".isolation\\:auto{isolation:auto;}");
  assertRule("isolation:inherit", ".isolation\\:inherit{isolation:inherit;}");
  assertRule("isolation:foo", "");
  // `iso:` shorthand removed — the prefix is gone, so any value emits nothing.
  assertRule("iso:isolate", "");
});

describe("background-blend-mode (bg-blend)", () => {
  // every W3C <blend-mode>
  assertRule("bg-blend:normal", ".bg-blend\\:normal{background-blend-mode:normal;}");
  assertRule("bg-blend:multiply", ".bg-blend\\:multiply{background-blend-mode:multiply;}");
  assertRule("bg-blend:screen", ".bg-blend\\:screen{background-blend-mode:screen;}");
  assertRule("bg-blend:overlay", ".bg-blend\\:overlay{background-blend-mode:overlay;}");
  assertRule("bg-blend:darken", ".bg-blend\\:darken{background-blend-mode:darken;}");
  assertRule("bg-blend:lighten", ".bg-blend\\:lighten{background-blend-mode:lighten;}");
  assertRule("bg-blend:color-dodge", ".bg-blend\\:color-dodge{background-blend-mode:color-dodge;}");
  assertRule("bg-blend:color-burn", ".bg-blend\\:color-burn{background-blend-mode:color-burn;}");
  assertRule("bg-blend:hard-light", ".bg-blend\\:hard-light{background-blend-mode:hard-light;}");
  assertRule("bg-blend:soft-light", ".bg-blend\\:soft-light{background-blend-mode:soft-light;}");
  assertRule("bg-blend:difference", ".bg-blend\\:difference{background-blend-mode:difference;}");
  assertRule("bg-blend:exclusion", ".bg-blend\\:exclusion{background-blend-mode:exclusion;}");
  assertRule("bg-blend:hue", ".bg-blend\\:hue{background-blend-mode:hue;}");
  assertRule("bg-blend:saturation", ".bg-blend\\:saturation{background-blend-mode:saturation;}");
  assertRule("bg-blend:color", ".bg-blend\\:color{background-blend-mode:color;}");
  assertRule("bg-blend:luminosity", ".bg-blend\\:luminosity{background-blend-mode:luminosity;}");
  // arbitrary / $var / global
  assertRule("bg-blend:[multiply]", ".bg-blend\\:\\[multiply\\]{background-blend-mode:multiply;}");
  assertRule("bg-blend:$x", ".bg-blend\\:\\$x{background-blend-mode:var(--x);}");
  assertRule("bg-blend:inherit", ".bg-blend\\:inherit{background-blend-mode:inherit;}");
});

describe("merge behavior", () => {
  assertMerge(["opacity:50", "opacity:75"], "opacity:75");
  assertMerge(["opacity:50!", "opacity:75"], "opacity:50!");
  assertMerge(["opacity:50@hover", "opacity:75"], "opacity:50@hover opacity:75");
  assertMerge(["opacity:50@hover", "opacity:75@hover"], "opacity:75@hover");

  assertMerge(["mix-blend:multiply", "mix-blend:screen"], "mix-blend:screen");
  assertMerge(["isolation:isolate", "isolation:auto"], "isolation:auto");
  assertMerge(["bg-blend:multiply", "bg-blend:screen"], "bg-blend:screen");
  assertMerge(["mix-blend:multiply", "bg-blend:screen", "opacity:50"], "mix-blend:multiply bg-blend:screen opacity:50");
});
