import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("fill (<paint>: none / color / url / global)", () => {
  // `none` + full color grammar (palette / named / current / hex / $var / /NN opacity)
  assertRule("fill:none", ".fill\\:none{fill:none;}");
  assertRule("fill:red-09", ".fill\\:red-09{fill:var(--color-red-09);}");
  assertRule("fill:red", ".fill\\:red{fill:red;}");
  assertRule("fill:transparent", ".fill\\:transparent{fill:transparent;}");
  assertRule("fill:current", ".fill\\:current{fill:currentColor;}");
  // bare hex (no brackets) — 3/4/6/8 digit
  assertRule("fill:#abc", ".fill\\:\\#abc{fill:#abc;}");
  assertRule("fill:#abcd", ".fill\\:\\#abcd{fill:#abcd;}");
  assertRule("fill:#aabbcc", ".fill\\:\\#aabbcc{fill:#aabbcc;}");
  assertRule("fill:#aabbccdd", ".fill\\:\\#aabbccdd{fill:#aabbccdd;}");
  // bare hex with /NN opacity → color-mix
  assertRule("fill:#abc/50", ".fill\\:\\#abc\\/50{fill:color-mix(in oklab, #abc 50%, transparent);}");
  // bare color function
  assertRule("fill:rgb(0,0,0)", ".fill\\:rgb\\(0\\,0\\,0\\){fill:rgb(0,0,0);}");
  // bracketed hex (equivalent)
  assertRule("fill:[#abc]", ".fill\\:\\[\\#abc\\]{fill:#abc;}");
  assertRule("fill:$x", ".fill\\:\\$x{fill:var(--x);}");
  assertRule("fill:red-09/50", ".fill\\:red-09\\/50{fill:color-mix(in oklab, var(--color-red-09) 50%, transparent);}");
  // arbitrary paint: url, and url with a color fallback (`<url> [none | <color>]?`)
  assertRule("fill:[url(#g)]", ".fill\\:\\[url\\(\\#g\\)\\]{fill:url(#g);}");
  assertRule("fill:[url(#g)_red]", ".fill\\:\\[url\\(\\#g\\)_red\\]{fill:url(#g) red;}");
  // SVG2 context paint keywords (passed through verbatim)
  assertRule("fill:context-fill", ".fill\\:context-fill{fill:context-fill;}");
  assertRule("fill:context-stroke", ".fill\\:context-stroke{fill:context-stroke;}");
  // global keyword
  assertRule("fill:inherit", ".fill\\:inherit{fill:inherit;}");
});

describe("stroke (paint only — no width overload, v00.01)", () => {
  // `stroke:` maps 1:1 to the `stroke` paint property (mirrors `fill:`)
  assertRule("stroke:none", ".stroke\\:none{stroke:none;}");
  assertRule("stroke:blue-09", ".stroke\\:blue-09{stroke:var(--color-blue-09);}");
  assertRule("stroke:red", ".stroke\\:red{stroke:red;}");
  assertRule("stroke:transparent", ".stroke\\:transparent{stroke:transparent;}");
  assertRule("stroke:current", ".stroke\\:current{stroke:currentColor;}");
  assertRule("stroke:#abc", ".stroke\\:\\#abc{stroke:#abc;}");
  assertRule("stroke:#abc/50", ".stroke\\:\\#abc\\/50{stroke:color-mix(in oklab, #abc 50%, transparent);}");
  assertRule("stroke:blue-09/50", ".stroke\\:blue-09\\/50{stroke:color-mix(in oklab, var(--color-blue-09) 50%, transparent);}");
  assertRule("stroke:rgb(0,0,0)", ".stroke\\:rgb\\(0\\,0\\,0\\){stroke:rgb(0,0,0);}");
  assertRule("stroke:context-stroke", ".stroke\\:context-stroke{stroke:context-stroke;}");
  assertRule("stroke:context-fill", ".stroke\\:context-fill{stroke:context-fill;}");
  // arbitrary / $var / global / url resolve as paint (escape hatches / explicit)
  assertRule("stroke:[#abc]", ".stroke\\:\\[\\#abc\\]{stroke:#abc;}");
  assertRule("stroke:[url(#g)]", ".stroke\\:\\[url\\(\\#g\\)\\]{stroke:url(#g);}");
  assertRule("stroke:url(#g)", ".stroke\\:url\\(\\#g\\){stroke:url(#g);}");
  assertRule("stroke:$x", ".stroke\\:\\$x{stroke:var(--x);}");
  assertRule("stroke:inherit", ".stroke\\:inherit{stroke:inherit;}");
  // paint-only (v00.01): a non-paint value (bare width / unknown ident) produces nothing —
  // use stroke-width: for width. This is stricter than fill: (which is a raw passthrough).
  assertRule("stroke:2", "");
  assertRule("stroke:1/2", "");
  assertRule("stroke:foobar", "");
});

describe("stroke-width (explicit) / stroke-color (explicit paint escape)", () => {
  assertRule("stroke-width:2", ".stroke-width\\:2{stroke-width:2;}");
  assertRule("stroke-width:[2px]", ".stroke-width\\:\\[2px\\]{stroke-width:2px;}");
  assertRule("stroke-width:$x", ".stroke-width\\:\\$x{stroke-width:var(--x);}");
  assertRule("stroke-color:red-09", ".stroke-color\\:red-09{stroke:var(--color-red-09);}");
  assertRule("stroke-color:$x", ".stroke-color\\:\\$x{stroke:var(--x);}");
  assertRule("stroke-color:[#abc]", ".stroke-color\\:\\[\\#abc\\]{stroke:#abc;}");
  assertRule("stroke-color:[url(#g)]", ".stroke-color\\:\\[url\\(\\#g\\)\\]{stroke:url(#g);}");
});

describe("stroke-dasharray / stroke-dashoffset (standard names)", () => {
  // stroke-dasharray: number / list / none / arbitrary / $var
  assertRule("stroke-dasharray:4", ".stroke-dasharray\\:4{stroke-dasharray:4;}");
  assertRule("stroke-dasharray:none", ".stroke-dasharray\\:none{stroke-dasharray:none;}");
  assertRule("stroke-dasharray:[4_2]", ".stroke-dasharray\\:\\[4_2\\]{stroke-dasharray:4 2;}");
  assertRule("stroke-dasharray:$x", ".stroke-dasharray\\:\\$x{stroke-dasharray:var(--x);}");
  // stroke-dashoffset: length / number / arbitrary
  assertRule("stroke-dashoffset:2", ".stroke-dashoffset\\:2{stroke-dashoffset:2px;}");
  assertRule("stroke-dashoffset:[2px]", ".stroke-dashoffset\\:\\[2px\\]{stroke-dashoffset:2px;}");
  // non-standard abbrevs removed
  assertRule("stroke-array:4", "");
  assertRule("stroke-offset:2", "");
});

describe("stroke-linecap / stroke-linejoin (standard names + values)", () => {
  // W3C enums + arbitrary / $var / global
  assertRule("stroke-linecap:butt", ".stroke-linecap\\:butt{stroke-linecap:butt;}");
  assertRule("stroke-linecap:round", ".stroke-linecap\\:round{stroke-linecap:round;}");
  assertRule("stroke-linecap:square", ".stroke-linecap\\:square{stroke-linecap:square;}");
  assertRule("stroke-linecap:[round]", ".stroke-linecap\\:\\[round\\]{stroke-linecap:round;}");
  assertRule("stroke-linecap:$x", ".stroke-linecap\\:\\$x{stroke-linecap:var(--x);}");
  assertRule("stroke-linejoin:miter", ".stroke-linejoin\\:miter{stroke-linejoin:miter;}");
  assertRule("stroke-linejoin:bevel", ".stroke-linejoin\\:bevel{stroke-linejoin:bevel;}");
  assertRule("stroke-linejoin:miter-clip", ".stroke-linejoin\\:miter-clip{stroke-linejoin:miter-clip;}");
  assertRule("stroke-linejoin:arcs", ".stroke-linejoin\\:arcs{stroke-linejoin:arcs;}");
  assertRule("stroke-linejoin:$x", ".stroke-linejoin\\:\\$x{stroke-linejoin:var(--x);}");
  // non-standard abbrevs / value aliases removed
  assertRule("stroke-cap:round", "");
  assertRule("stroke-join:bevel", "");
  assertRule("stroke-linecap:auto", "");
  assertRule("stroke-linejoin:clip", "");
});

describe("W3C: global keywords", () => {
  assertRule("stroke-width:inherit", ".stroke-width\\:inherit{stroke-width:inherit;}");
  assertRule("stroke-linecap:inherit", ".stroke-linecap\\:inherit{stroke-linecap:inherit;}");
  assertRule("stroke-linejoin:inherit", ".stroke-linejoin\\:inherit{stroke-linejoin:inherit;}");
});

describe("fill-opacity / stroke-opacity", () => {
  // `<alpha-value>`: bare decimal stays as-is; other numbers → `%` (same as `opacity:`).
  assertRule("fill-opacity:0.5", ".fill-opacity\\:0\\.5{fill-opacity:0.5;}");
  assertRule("fill-opacity:50", ".fill-opacity\\:50{fill-opacity:50%;}");
  assertRule("fill-opacity:[var(--o)]", ".fill-opacity\\:\\[var\\(--o\\)\\]{fill-opacity:var(--o);}");
  assertRule("fill-opacity:$x", ".fill-opacity\\:\\$x{fill-opacity:var(--x);}");
  assertRule("stroke-opacity:0.25", ".stroke-opacity\\:0\\.25{stroke-opacity:0.25;}");
  assertRule("stroke-opacity:75", ".stroke-opacity\\:75{stroke-opacity:75%;}");
});

describe("fill-rule / clip-rule / paint-order / stroke-miterlimit", () => {
  // fill-rule / clip-rule — `nonzero | evenodd` + globals; junk rejected.
  assertRule("fill-rule:nonzero", ".fill-rule\\:nonzero{fill-rule:nonzero;}");
  assertRule("fill-rule:evenodd", ".fill-rule\\:evenodd{fill-rule:evenodd;}");
  assertRule("fill-rule:inherit", ".fill-rule\\:inherit{fill-rule:inherit;}");
  assertRule("fill-rule:foo", "");
  assertRule("clip-rule:evenodd", ".clip-rule\\:evenodd{clip-rule:evenodd;}");
  assertRule("clip-rule:nonzero", ".clip-rule\\:nonzero{clip-rule:nonzero;}");
  // paint-order — single keywords static; combos via `[…]` (underscores → spaces).
  assertRule("paint-order:normal", ".paint-order\\:normal{paint-order:normal;}");
  assertRule("paint-order:stroke", ".paint-order\\:stroke{paint-order:stroke;}");
  assertRule("paint-order:fill", ".paint-order\\:fill{paint-order:fill;}");
  assertRule("paint-order:markers", ".paint-order\\:markers{paint-order:markers;}");
  assertRule("paint-order:[stroke_fill]", ".paint-order\\:\\[stroke_fill\\]{paint-order:stroke fill;}");
  // stroke-miterlimit — `<number>`.
  assertRule("stroke-miterlimit:4", ".stroke-miterlimit\\:4{stroke-miterlimit:4;}");
  assertRule("stroke-miterlimit:[2.5]", ".stroke-miterlimit\\:\\[2\\.5\\]{stroke-miterlimit:2.5;}");
  assertRule("stroke-miterlimit:inherit", ".stroke-miterlimit\\:inherit{stroke-miterlimit:inherit;}");
});
