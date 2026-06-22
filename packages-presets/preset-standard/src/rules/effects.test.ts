import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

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
  assertRule("op:0.5", "");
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
