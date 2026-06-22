import { describe, expect, it } from "bun:test";
import { assertRule, tester } from "../../tests/testers";

// Composed box-shadow: each utility writes its own layer var into this fixed chain.
const BOX = "box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);";
const OFFSET = "0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff)";

describe("shadow: abbrev removed (v00.01) — use box-shadow: (value) / shadow-color: (color)", () => {
  assertRule("shadow:none", "");
  assertRule("shadow:1x", "");
  assertRule("shadow:2x", "");
  assertRule("shadow:1x/20", "");
  assertRule("shadow:red-09", "");
  assertRule("shadow:current", "");
  assertRule("shadow:[0_1px_2px_red]", "");
  assertRule("shadow:$x", "");
  assertRule("shadow:inherit", "");
});

describe("box-shadow: (value prefix) — themed key → var(--shadow-<key>), composed; no color dispatch", () => {
  // themed scale → --T-shadow references the emitted theme var (--shadow-none / px / 1x…6x) + the composed box-shadow
  assertRule("box-shadow:none", `.box-shadow\\:none{--T-shadow:var(--shadow-none);${BOX}}`);
  assertRule("box-shadow:px", `.box-shadow\\:px{--T-shadow:var(--shadow-px);${BOX}}`);
  assertRule("box-shadow:1x", `.box-shadow\\:1x{--T-shadow:var(--shadow-1x);${BOX}}`);
  assertRule("box-shadow:2x", `.box-shadow\\:2x{--T-shadow:var(--shadow-2x);${BOX}}`);
  assertRule("box-shadow:6x", `.box-shadow\\:6x{--T-shadow:var(--shadow-6x);${BOX}}`);
  // `box-shadow:<key>/<NN>` — opacity modifier: themed size + the default (black) shadow dimmed to NN%
  assertRule("box-shadow:1x/20", `.box-shadow\\:1x\\/20{--T-shadow:var(--shadow-1x);${BOX}--T-shadow-color:color-mix(in oklab, #000 20%, transparent);}`);
  assertRule("box-shadow:2x/50", `.box-shadow\\:2x\\/50{--T-shadow:var(--shadow-2x);${BOX}--T-shadow-color:color-mix(in oklab, #000 50%, transparent);}`);
  // arbitrary / $var / global
  assertRule("box-shadow:[0_1px_2px_red]", `.box-shadow\\:\\[0_1px_2px_red\\]{--T-shadow:0 1px 2px red;${BOX}}`);
  assertRule("box-shadow:$x", `.box-shadow\\:\\$x{--T-shadow:var(--x);${BOX}}`);
  assertRule("box-shadow:inherit", ".box-shadow\\:inherit{box-shadow:inherit;}");
  // a bare color no longer dispatches — use shadow-color:
  assertRule("box-shadow:red-09", "");
  assertRule("box-shadow:current", "");
  assertRule("box-shadow:red-09/50", "");
});

describe("shadow-color: (color escape)", () => {
  assertRule("shadow-color:red-09", ".shadow-color\\:red-09{--T-shadow-color:var(--color-red-09);}");
  assertRule("shadow-color:current", ".shadow-color\\:current{--T-shadow-color:currentColor;}");
  assertRule("shadow-color:$x", ".shadow-color\\:\\$x{--T-shadow-color:var(--x);}");
  assertRule("shadow-color:red-09/50", ".shadow-color\\:red-09\\/50{--T-shadow-color:color-mix(in oklab, var(--color-red-09) 50%, transparent);}");
  // a scale + a color → the (theme-var) scale layers are recolored via --T-shadow-color
  assertRule(["box-shadow:2x", "shadow-color:red-09/50"], `.box-shadow\\:2x{--T-shadow:var(--shadow-2x);${BOX}}.shadow-color\\:red-09\\/50{--T-shadow-color:color-mix(in oklab, var(--color-red-09) 50%, transparent);}`);
});

describe("inset-shadow: (value prefix) — themed key → var(--inset-shadow-<key>), composed; color via inset-shadow-color:", () => {
  assertRule("inset-shadow:none", `.inset-shadow\\:none{--T-inset-shadow:var(--inset-shadow-none);${BOX}}`);
  assertRule("inset-shadow:px", `.inset-shadow\\:px{--T-inset-shadow:var(--inset-shadow-px);${BOX}}`);
  assertRule("inset-shadow:1x", `.inset-shadow\\:1x{--T-inset-shadow:var(--inset-shadow-1x);${BOX}}`);
  assertRule("inset-shadow:2x", `.inset-shadow\\:2x{--T-inset-shadow:var(--inset-shadow-2x);${BOX}}`);
  assertRule("inset-shadow:3x", `.inset-shadow\\:3x{--T-inset-shadow:var(--inset-shadow-3x);${BOX}}`);
  assertRule("inset-shadow:[inset_0_2px_4px_red]", `.inset-shadow\\:\\[inset_0_2px_4px_red\\]{--T-inset-shadow:inset 0 2px 4px red;${BOX}}`);
  assertRule("inset-shadow:$x", `.inset-shadow\\:\\$x{--T-inset-shadow:var(--x);${BOX}}`);
  assertRule("inset-shadow:inherit", ".inset-shadow\\:inherit{box-shadow:inherit;}");
  assertRule("inset-shadow:1x/20", `.inset-shadow\\:1x\\/20{--T-inset-shadow:var(--inset-shadow-1x);${BOX}--T-inset-shadow-color:color-mix(in oklab, #000 20%, transparent);}`);
  // a bare color no longer dispatches — use inset-shadow-color:
  assertRule("inset-shadow:red-09", "");
  assertRule("inset-shadow:red-09/50", "");
});

describe("inset-shadow-color: (new color prefix) → --T-inset-shadow-color", () => {
  assertRule("inset-shadow-color:red-09", ".inset-shadow-color\\:red-09{--T-inset-shadow-color:var(--color-red-09);}");
  assertRule("inset-shadow-color:current", ".inset-shadow-color\\:current{--T-inset-shadow-color:currentColor;}");
  assertRule("inset-shadow-color:$x", ".inset-shadow-color\\:\\$x{--T-inset-shadow-color:var(--x);}");
  assertRule("inset-shadow-color:red-09/50", ".inset-shadow-color\\:red-09\\/50{--T-inset-shadow-color:color-mix(in oklab, var(--color-red-09) 50%, transparent);}");
});

describe("text-shadow: (own property, not composed) — themed key → var(--text-shadow-<key>); color via text-shadow-color:", () => {
  assertRule("text-shadow:none", ".text-shadow\\:none{text-shadow:var(--text-shadow-none);}");
  assertRule("text-shadow:1x", ".text-shadow\\:1x{text-shadow:var(--text-shadow-1x);}");
  assertRule("text-shadow:2x", ".text-shadow\\:2x{text-shadow:var(--text-shadow-2x);}");
  assertRule("text-shadow:5x", ".text-shadow\\:5x{text-shadow:var(--text-shadow-5x);}");
  assertRule("text-shadow:[0_1px_2px_red]", ".text-shadow\\:\\[0_1px_2px_red\\]{text-shadow:0 1px 2px red;}");
  assertRule("text-shadow:$x", ".text-shadow\\:\\$x{text-shadow:var(--x);}");
  assertRule("text-shadow:inherit", ".text-shadow\\:inherit{text-shadow:inherit;}");
  assertRule("text-shadow:2x/30", ".text-shadow\\:2x\\/30{text-shadow:var(--text-shadow-2x);--T-text-shadow-color:color-mix(in oklab, #000 30%, transparent);}");
  // a bare color no longer dispatches — use text-shadow-color:
  assertRule("text-shadow:red-09", "");
});

describe("text-shadow-color: (new color prefix) → --T-text-shadow-color", () => {
  assertRule("text-shadow-color:red-09", ".text-shadow-color\\:red-09{--T-text-shadow-color:var(--color-red-09);}");
  assertRule("text-shadow-color:current", ".text-shadow-color\\:current{--T-text-shadow-color:currentColor;}");
  assertRule("text-shadow-color:$x", ".text-shadow-color\\:\\$x{--T-text-shadow-color:var(--x);}");
  assertRule("text-shadow-color:red-09/50", ".text-shadow-color\\:red-09\\/50{--T-text-shadow-color:color-mix(in oklab, var(--color-red-09) 50%, transparent);}");
});

describe("ring — bare 1px kept; ring: width form removed (v00.01, use ring-width:)", () => {
  // bare → 1px default ring
  assertRule("ring", `.ring{--T-ring-shadow:${OFFSET}, 0 0 0 calc(1px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  // the colon form no longer dispatches a width — use ring-width:
  assertRule("ring:2", "");
  assertRule("ring:0", "");
  assertRule("ring:$x", "");
  assertRule("ring:[3px]", "");
  assertRule("ring:[#abc]", "");
});

describe("ring-width (explicit ring width — handles [], $var)", () => {
  assertRule("ring-width:2", `.ring-width\\:2{--T-ring-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule("ring-width:[3px]", `.ring-width\\:\\[3px\\]{--T-ring-shadow:${OFFSET}, 0 0 0 calc(3px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule("ring-width:$x", `.ring-width\\:\\$x{--T-ring-shadow:${OFFSET}, 0 0 0 calc(var(--x) + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  // old `ring-length:` removed
  assertRule("ring-length:2", "");
});

describe("inset-ring — bare 1px kept; inset-ring: removed (use inset-ring-width:)", () => {
  assertRule("inset-ring", `.inset-ring{--T-inset-ring-shadow:inset 0 0 0 1px var(--T-inset-ring-color, currentColor);${BOX}}`);
  // colon form removed
  assertRule("inset-ring:2", "");
  assertRule("inset-ring:$x", "");
  assertRule("inset-ring:[3px]", "");
  // inset-ring-width: explicit width
  assertRule("inset-ring-width:[3px]", `.inset-ring-width\\:\\[3px\\]{--T-inset-ring-shadow:inset 0 0 0 3px var(--T-inset-ring-color, currentColor);${BOX}}`);
  assertRule("inset-ring-width:$x", `.inset-ring-width\\:\\$x{--T-inset-ring-shadow:inset 0 0 0 var(--x) var(--T-inset-ring-color, currentColor);${BOX}}`);
  // inset-ring-color → its own var, independent of ring-color
  assertRule("inset-ring-color:red-09", ".inset-ring-color\\:red-09{--T-inset-ring-color:var(--color-red-09);}");
  assertRule("inset-ring-color:current", ".inset-ring-color\\:current{--T-inset-ring-color:currentColor;}");
  assertRule("inset-ring-color:$x", ".inset-ring-color\\:\\$x{--T-inset-ring-color:var(--x);}");
});

describe("ring-color — full color grammar (--T-ring-color)", () => {
  assertRule("ring-color:blue-09", ".ring-color\\:blue-09{--T-ring-color:var(--color-blue-09);}");
  assertRule("ring-color:red", ".ring-color\\:red{--T-ring-color:red;}");
  assertRule("ring-color:current", ".ring-color\\:current{--T-ring-color:currentColor;}");
  assertRule("ring-color:[#abc]", ".ring-color\\:\\[\\#abc\\]{--T-ring-color:#abc;}");
  assertRule("ring-color:$x", ".ring-color\\:\\$x{--T-ring-color:var(--x);}");
  assertRule("ring-color:red-09/50", ".ring-color\\:red-09\\/50{--T-ring-color:color-mix(in oklab, var(--color-red-09) 50%, transparent);}");
});

describe("ring-offset (width) / ring-offset-color", () => {
  // ring-offset: bare number → px, arbitrary, $var
  assertRule("ring-offset:2", ".ring-offset\\:2{--T-ring-offset-width:2px;}");
  assertRule("ring-offset:[3px]", ".ring-offset\\:\\[3px\\]{--T-ring-offset-width:3px;}");
  assertRule("ring-offset:$x", ".ring-offset\\:\\$x{--T-ring-offset-width:var(--x);}");
  // ring-offset-color: full color grammar
  assertRule("ring-offset-color:red-09", ".ring-offset-color\\:red-09{--T-ring-offset-color:var(--color-red-09);}");
  assertRule("ring-offset-color:current", ".ring-offset-color\\:current{--T-ring-offset-color:currentColor;}");
  assertRule("ring-offset-color:$x", ".ring-offset-color\\:\\$x{--T-ring-offset-color:var(--x);}");
});

describe("box-shadow composition — layers stack, no overwrite", () => {
  // shadow + inset-shadow + ring each write a distinct var; all compose into one box-shadow
  assertRule(["box-shadow:2x", "ring-width:2", "inset-shadow:1x"], `.box-shadow\\:2x{--T-shadow:var(--shadow-2x);${BOX}}.inset-shadow\\:1x{--T-inset-shadow:var(--inset-shadow-1x);${BOX}}.ring-width\\:2{--T-ring-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
});

describe("shadow/ring color vars are @property inherits:false (no bleed to children)", () => {
  // --T-shadow-color / --T-ring-color are registered (universal, no initial) so a parent's
  // color doesn't inherit into a child's shadow/ring; the layers' inline fallbacks still apply.
  it("registers --T-shadow-color / --T-inset-shadow-color / --T-text-shadow-color / --T-ring-color with inherits:false", async () => {
    const shadow = (await tester.properties("box-shadow:2x")) ?? "";
    const inset = (await tester.properties("inset-shadow:2x")) ?? "";
    const text = (await tester.properties("text-shadow:2x")) ?? "";
    const ring = (await tester.properties("ring-width:2")) ?? "";
    const insetRing = (await tester.properties("inset-ring")) ?? "";
    expect(shadow).toContain('@property --T-shadow-color{syntax:"*";inherits:false;}');
    expect(inset).toContain('@property --T-inset-shadow-color{syntax:"*";inherits:false;}');
    expect(text).toContain('@property --T-text-shadow-color{syntax:"*";inherits:false;}');
    expect(ring).toContain('@property --T-ring-color{syntax:"*";inherits:false;}');
    expect(insetRing).toContain('@property --T-inset-ring-color{syntax:"*";inherits:false;}');
  });
});
