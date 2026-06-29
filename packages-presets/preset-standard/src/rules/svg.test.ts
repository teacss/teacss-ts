import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("fill (<paint>: none / color / url / global)", () => {
  // `none` + full color grammar (palette / named / current / hex / $var / /NN opacity)
  assertRule("fill-color:none", ".fill-color\\:none{fill:none;}");
  assertRule("fill-color:red-800", ".fill-color\\:red-800{fill:var(--color-red-800);}");
  assertRule("fill-color:red", ".fill-color\\:red{fill:red;}");
  assertRule("fill-color:transparent", ".fill-color\\:transparent{fill:transparent;}");
  assertRule("fill-color:current", ".fill-color\\:current{fill:currentColor;}");
  // bare hex (no brackets) — 3/4/6/8 digit
  assertRule("fill-color:#abc", ".fill-color\\:\\#abc{fill:#abc;}");
  assertRule("fill-color:#abcd", ".fill-color\\:\\#abcd{fill:#abcd;}");
  assertRule("fill-color:#aabbcc", ".fill-color\\:\\#aabbcc{fill:#aabbcc;}");
  assertRule("fill-color:#aabbccdd", ".fill-color\\:\\#aabbccdd{fill:#aabbccdd;}");
  // bare hex with /NN opacity → color-mix
  assertRule("fill-color:#abc/50", ".fill-color\\:\\#abc\\/50{fill:color-mix(in oklab, #abc 50%, transparent);}");
  // bare color function
  assertRule("fill-color:rgb(0,0,0)", ".fill-color\\:rgb\\(0\\,0\\,0\\){fill:rgb(0,0,0);}");
  // bracketed hex (equivalent)
  assertRule("fill-color:[#abc]", ".fill-color\\:\\[\\#abc\\]{fill:#abc;}");
  assertRule("fill-color:$x", ".fill-color\\:\\$x{fill:var(--x);}");
  assertRule("fill-color:red-800/50", ".fill-color\\:red-800\\/50{fill:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  // arbitrary paint: url, and url with a color fallback (`<url> [none | <color>]?`)
  assertRule("fill-color:[url(#g)]", ".fill-color\\:\\[url\\(\\#g\\)\\]{fill:url(#g);}");
  assertRule("fill-color:[url(#g)_red]", ".fill-color\\:\\[url\\(\\#g\\)_red\\]{fill:url(#g) red;}");
  // SVG2 context paint keywords (passed through verbatim)
  assertRule("fill-color:context-fill", ".fill-color\\:context-fill{fill:context-fill;}");
  assertRule("fill-color:context-stroke", ".fill-color\\:context-stroke{fill:context-stroke;}");
  // global keyword
  assertRule("fill-color:inherit", ".fill-color\\:inherit{fill:inherit;}");
});

describe("stroke (paint only — no width overload, v00.01)", () => {
  // `stroke:` maps 1:1 to the `stroke` paint property (mirrors `fill:`)
  assertRule("stroke-color:none", ".stroke-color\\:none{stroke:none;}");
  assertRule("stroke-color:blue-800", ".stroke-color\\:blue-800{stroke:var(--color-blue-800);}");
  assertRule("stroke-color:red", ".stroke-color\\:red{stroke:red;}");
  assertRule("stroke-color:transparent", ".stroke-color\\:transparent{stroke:transparent;}");
  assertRule("stroke-color:current", ".stroke-color\\:current{stroke:currentColor;}");
  assertRule("stroke-color:#abc", ".stroke-color\\:\\#abc{stroke:#abc;}");
  assertRule("stroke-color:#abc/50", ".stroke-color\\:\\#abc\\/50{stroke:color-mix(in oklab, #abc 50%, transparent);}");
  assertRule("stroke-color:blue-800/50", ".stroke-color\\:blue-800\\/50{stroke:color-mix(in oklab, var(--color-blue-800) 50%, transparent);}");
  assertRule("stroke-color:rgb(0,0,0)", ".stroke-color\\:rgb\\(0\\,0\\,0\\){stroke:rgb(0,0,0);}");
  assertRule("stroke-color:context-stroke", ".stroke-color\\:context-stroke{stroke:context-stroke;}");
  assertRule("stroke-color:context-fill", ".stroke-color\\:context-fill{stroke:context-fill;}");
  // arbitrary / $var / global / url resolve as paint (escape hatches / explicit)
  assertRule("stroke-color:[#abc]", ".stroke-color\\:\\[\\#abc\\]{stroke:#abc;}");
  assertRule("stroke-color:[url(#g)]", ".stroke-color\\:\\[url\\(\\#g\\)\\]{stroke:url(#g);}");
  assertRule("stroke-color:url(#g)", ".stroke-color\\:url\\(\\#g\\){stroke:url(#g);}");
  assertRule("stroke-color:$x", ".stroke-color\\:\\$x{stroke:var(--x);}");
  assertRule("stroke-color:inherit", ".stroke-color\\:inherit{stroke:inherit;}");
  // paint-only (v00.01): a non-paint value (bare width / unknown ident) produces nothing —
  // use stroke-width: for width. This is stricter than fill: (which is a raw passthrough).
  assertRule("stroke-color:2", "");
});

describe("stroke-width (explicit) / stroke-color (explicit paint escape)", () => {
  assertRule("stroke-width:2", ".stroke-width\\:2{stroke-width:2;}");
  assertRule("stroke-width:1/2", ".stroke-width\\:1\\/2{stroke-width:50%;}"); // fraction → %
  assertRule("stroke-width:[2px]", ".stroke-width\\:\\[2px\\]{stroke-width:2px;}");
  assertRule("stroke-width:$x", ".stroke-width\\:\\$x{stroke-width:var(--x);}");
  assertRule("stroke-color:red-800", ".stroke-color\\:red-800{stroke:var(--color-red-800);}");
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
  // stroke-dashoffset: length / number / arbitrary / $var
  assertRule("stroke-dashoffset:2", ".stroke-dashoffset\\:2{stroke-dashoffset:2px;}");
  assertRule("stroke-dashoffset:[2px]", ".stroke-dashoffset\\:\\[2px\\]{stroke-dashoffset:2px;}");
  assertRule("stroke-dashoffset:$x", ".stroke-dashoffset\\:\\$x{stroke-dashoffset:var(--x);}");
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

describe("v00.02: 裸 fill/stroke 删除(改名为 fill-color/stroke-color)", () => {
  // bare `fill:` / `stroke:` prefixes removed → emit nothing for any value (one per removed prefix)
  assertRule("fill:red-800", "");
  assertRule("stroke:red-800", "");
});

describe("merge behavior", () => {
  assertMerge(["fill-color:red-800", "fill-color:blue-800"], "fill-color:blue-800");
  assertMerge(["stroke-color:red-800", "stroke-color:blue-800"], "stroke-color:blue-800");
  assertMerge(["stroke-width:1", "stroke-width:2"], "stroke-width:2");
  assertMerge(["stroke-dasharray:4", "stroke-dasharray:none"], "stroke-dasharray:none");
  assertMerge(["stroke-dashoffset:2", "stroke-dashoffset:[4px]"], "stroke-dashoffset:[4px]");
  assertMerge(["stroke-linecap:butt", "stroke-linecap:round"], "stroke-linecap:round");
  assertMerge(["stroke-linejoin:miter", "stroke-linejoin:bevel"], "stroke-linejoin:bevel");
  assertMerge(["fill-opacity:50", "fill-opacity:75"], "fill-opacity:75");
  assertMerge(["stroke-opacity:0.25", "stroke-opacity:75"], "stroke-opacity:75");
  assertMerge(["fill-rule:nonzero", "fill-rule:evenodd"], "fill-rule:evenodd");
  assertMerge(["clip-rule:evenodd", "clip-rule:nonzero"], "clip-rule:nonzero");
  assertMerge(["paint-order:normal", "paint-order:stroke"], "paint-order:stroke");
  assertMerge(["stroke-miterlimit:4", "stroke-miterlimit:[2.5]"], "stroke-miterlimit:[2.5]");

  assertMerge(["fill-color:red-800!", "fill-color:blue-800"], "fill-color:red-800!");
  assertMerge(["fill-color:red-800@hover", "fill-color:blue-800"], "fill-color:red-800@hover fill-color:blue-800");
  assertMerge(["fill-color:red-800@hover", "fill-color:blue-800@hover"], "fill-color:blue-800@hover");
  assertMerge(["fill-color:red-800", "stroke-color:blue-800", "stroke-width:2"], "fill-color:red-800 stroke-color:blue-800 stroke-width:2");
});
