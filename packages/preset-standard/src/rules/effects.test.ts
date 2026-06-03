import { describe, expect, it } from "bun:test";
import { assertRule, tester } from "../testers";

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

// Composed box-shadow: each utility writes its own layer var into this fixed chain.
const BOX = "box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);";
const OFFSET = "0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff)";

describe("box-shadow (shadow) — themed key → var(--shadow-<key>), composed", () => {
  // themed scale → --T-shadow references the emitted theme var (--shadow-none / px / 1x…6x) + the composed box-shadow
  assertRule("shadow:none", `.shadow\\:none{--T-shadow:var(--shadow-none);${BOX}}`);
  assertRule("shadow:px", `.shadow\\:px{--T-shadow:var(--shadow-px);${BOX}}`);
  assertRule("shadow:1x", `.shadow\\:1x{--T-shadow:var(--shadow-1x);${BOX}}`);
  assertRule("shadow:2x", `.shadow\\:2x{--T-shadow:var(--shadow-2x);${BOX}}`);
  assertRule("shadow:6x", `.shadow\\:6x{--T-shadow:var(--shadow-6x);${BOX}}`);
  // arbitrary shadow / $var land in the layer var; a CSS-wide keyword applies to box-shadow directly
  assertRule("shadow:[0_1px_2px_red]", `.shadow\\:\\[0_1px_2px_red\\]{--T-shadow:0 1px 2px red;${BOX}}`);
  assertRule("shadow:$x", `.shadow\\:\\$x{--T-shadow:var(--x);${BOX}}`);
  assertRule("shadow:inherit", ".shadow\\:inherit{box-shadow:inherit;}");
  // a color value → the shadow color (--T-shadow-color), which the theme-var layers reference (alpha via /NN)
  assertRule("shadow:red-09", ".shadow\\:red-09{--T-shadow-color:var(--color-red-09);}");
  assertRule("shadow:current", ".shadow\\:current{--T-shadow-color:currentColor;}");
  assertRule("shadow:red-09/50", ".shadow\\:red-09\\/50{--T-shadow-color:color-mix(in oklab, var(--color-red-09) 50%, transparent);}");
  // a scale + a color → the (theme-var) scale layers are recolored via --T-shadow-color
  assertRule(["shadow:2x", "shadow:red-09/50"], `.shadow\\:2x{--T-shadow:var(--shadow-2x);${BOX}}.shadow\\:red-09\\/50{--T-shadow-color:color-mix(in oklab, var(--color-red-09) 50%, transparent);}`);
});

describe("inset-shadow — themed key → var(--inset-shadow-<key>), composed", () => {
  assertRule("inset-shadow:none", `.inset-shadow\\:none{--T-inset-shadow:var(--inset-shadow-none);${BOX}}`);
  assertRule("inset-shadow:px", `.inset-shadow\\:px{--T-inset-shadow:var(--inset-shadow-px);${BOX}}`);
  assertRule("inset-shadow:1x", `.inset-shadow\\:1x{--T-inset-shadow:var(--inset-shadow-1x);${BOX}}`);
  assertRule("inset-shadow:2x", `.inset-shadow\\:2x{--T-inset-shadow:var(--inset-shadow-2x);${BOX}}`);
  assertRule("inset-shadow:3x", `.inset-shadow\\:3x{--T-inset-shadow:var(--inset-shadow-3x);${BOX}}`);
  assertRule("inset-shadow:[inset_0_2px_4px_red]", `.inset-shadow\\:\\[inset_0_2px_4px_red\\]{--T-inset-shadow:inset 0 2px 4px red;${BOX}}`);
  assertRule("inset-shadow:$x", `.inset-shadow\\:\\$x{--T-inset-shadow:var(--x);${BOX}}`);
  assertRule("inset-shadow:inherit", ".inset-shadow\\:inherit{box-shadow:inherit;}");
});

describe("text-shadow (own property, not composed) — themed key → var(--text-shadow-<key>)", () => {
  assertRule("text-shadow:none", ".text-shadow\\:none{text-shadow:var(--text-shadow-none);}");
  assertRule("text-shadow:1x", ".text-shadow\\:1x{text-shadow:var(--text-shadow-1x);}");
  assertRule("text-shadow:2x", ".text-shadow\\:2x{text-shadow:var(--text-shadow-2x);}");
  assertRule("text-shadow:5x", ".text-shadow\\:5x{text-shadow:var(--text-shadow-5x);}");
  assertRule("text-shadow:[0_1px_2px_red]", ".text-shadow\\:\\[0_1px_2px_red\\]{text-shadow:0 1px 2px red;}");
  assertRule("text-shadow:$x", ".text-shadow\\:\\$x{text-shadow:var(--x);}");
  assertRule("text-shadow:inherit", ".text-shadow\\:inherit{text-shadow:inherit;}");
});

describe("ring (composed --T-ring-shadow layer)", () => {
  // bare → 1px; `ring:<width>` (bare number → px, arbitrary, $var). Width goes into calc(<w> + offset).
  assertRule("ring", `.ring{--T-ring-shadow:${OFFSET}, 0 0 0 calc(1px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule("ring:2", `.ring\\:2{--T-ring-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule("ring:0", `.ring\\:0{--T-ring-shadow:${OFFSET}, 0 0 0 calc(0px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule("ring:[3px]", `.ring\\:\\[3px\\]{--T-ring-shadow:${OFFSET}, 0 0 0 calc(3px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule("ring:$x", `.ring\\:\\$x{--T-ring-shadow:${OFFSET}, 0 0 0 calc(var(--x) + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
});

describe("inset-ring / ring-color / ring-offset / ring-offset-color", () => {
  assertRule("inset-ring", `.inset-ring{--T-inset-ring-shadow:${OFFSET}, inset 0 0 0 calc(1px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule("inset-ring:2", `.inset-ring\\:2{--T-inset-ring-shadow:${OFFSET}, inset 0 0 0 calc(2px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule("ring-color:blue-09", ".ring-color\\:blue-09{--T-ring-color:var(--color-blue-09);}");
  assertRule("ring-offset:2", ".ring-offset\\:2{--T-ring-offset-width:2px;}");
  assertRule("ring-offset-color:red-09", ".ring-offset-color\\:red-09{--T-ring-offset-color:var(--color-red-09);}");
});

describe("box-shadow composition — layers stack, no overwrite", () => {
  // shadow + inset-shadow + ring each write a distinct var; all compose into one box-shadow
  assertRule(["shadow:2x", "ring:2", "inset-shadow:1x"], `.shadow\\:2x{--T-shadow:var(--shadow-2x);${BOX}}.inset-shadow\\:1x{--T-inset-shadow:var(--inset-shadow-1x);${BOX}}.ring\\:2{--T-ring-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
});

describe("shadow/ring color vars are @property inherits:false (no bleed to children)", () => {
  // --T-shadow-color / --T-ring-color are registered (universal, no initial) so a parent's
  // color doesn't inherit into a child's shadow/ring; the layers' inline fallbacks still apply.
  it("registers --T-shadow-color and --T-ring-color with inherits:false", async () => {
    const shadow = (await tester.properties("shadow:2x")) ?? "";
    const ring = (await tester.properties("ring:2")) ?? "";
    expect(shadow).toContain('@property --T-shadow-color{syntax:"*";inherits:false;}');
    expect(ring).toContain('@property --T-ring-color{syntax:"*";inherits:false;}');
  });
});

describe("W3C: global keywords", () => {
  assertRule("op:inherit", ".op\\:inherit{opacity:inherit;}");
  assertRule("mix-blend:inherit", ".mix-blend\\:inherit{mix-blend-mode:inherit;}");
  assertRule("shadow:inherit", ".shadow\\:inherit{box-shadow:inherit;}");
});
