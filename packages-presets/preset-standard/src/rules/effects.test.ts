import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("opacity (opacity / op)", () => {
  // W3C `<number> | <percentage>`. Integer → 0–100 percentage scale; decimal → number; both prefixes.
  assertRule("op:50", ".op\\:50{opacity:50%;}");
  assertRule("opacity:50", ".opacity\\:50{opacity:50%;}");
  assertRule("op:0", ".op\\:0{opacity:0%;}");
  assertRule("op:100", ".op\\:100{opacity:100%;}");
  // decimal → number (not `0.5%`)
  assertRule("op:0.5", ".op\\:0\\.5{opacity:0.5;}");
  assertRule("op:.5", ".op\\:\\.5{opacity:.5;}");
  assertRule("op:0.05", ".op\\:0\\.05{opacity:0.05;}");
  // explicit percentage / arbitrary / $var / global
  assertRule("op:50%", ".op\\:50\\%{opacity:50%;}");
  assertRule("op:[0.5]", ".op\\:\\[0\\.5\\]{opacity:0.5;}");
  assertRule("opacity:$x", ".opacity\\:\\$x{opacity:var(--x);}");
  assertRule("opacity:inherit", ".opacity\\:inherit{opacity:inherit;}");
});

describe("mix-blend-mode (mix-blend-mode / mix-blend)", () => {
  // W3C `<blend-mode>` (16) + plus-darker/plus-lighter; full + abbrev prefixes
  assertRule("mix-blend-mode:multiply", ".mix-blend-mode\\:multiply{mix-blend-mode:multiply;}");
  assertRule("mix-blend-mode:normal", ".mix-blend-mode\\:normal{mix-blend-mode:normal;}");
  assertRule("mix-blend-mode:luminosity", ".mix-blend-mode\\:luminosity{mix-blend-mode:luminosity;}");
  assertRule("mix-blend-mode:plus-darker", ".mix-blend-mode\\:plus-darker{mix-blend-mode:plus-darker;}");
  assertRule("mix-blend-mode:plus-lighter", ".mix-blend-mode\\:plus-lighter{mix-blend-mode:plus-lighter;}");
  assertRule("mix-blend:multiply", ".mix-blend\\:multiply{mix-blend-mode:multiply;}");
  assertRule("mix-blend:screen", ".mix-blend\\:screen{mix-blend-mode:screen;}");
  // arbitrary / $var / global
  assertRule("mix-blend-mode:[multiply]", ".mix-blend-mode\\:\\[multiply\\]{mix-blend-mode:multiply;}");
  assertRule("mix-blend:$x", ".mix-blend\\:\\$x{mix-blend-mode:var(--x);}");
  assertRule("mix-blend-mode:inherit", ".mix-blend-mode\\:inherit{mix-blend-mode:inherit;}");
});

describe("W3C: global keywords", () => {
  assertRule("op:inherit", ".op\\:inherit{opacity:inherit;}");
  assertRule("mix-blend:inherit", ".mix-blend\\:inherit{mix-blend-mode:inherit;}");
});
