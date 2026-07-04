import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("fill (<paint>: none / color / url / global)", () => {
  assertRule("fill-color:none", ".fill-color\\:none{fill:none;}");
  assertRule("fill-color:red-800", ".fill-color\\:red-800{fill:var(--color-red-800);}");
  assertRule("fill-color:red", ".fill-color\\:red{fill:red;}");
  assertRule("fill-color:transparent", ".fill-color\\:transparent{fill:transparent;}");
  assertRule("fill-color:current", ".fill-color\\:current{fill:currentColor;}");

  assertRule("fill-color:#abc", ".fill-color\\:\\#abc{fill:#abc;}");
  assertRule("fill-color:#abcd", ".fill-color\\:\\#abcd{fill:#abcd;}");
  assertRule("fill-color:#aabbcc", ".fill-color\\:\\#aabbcc{fill:#aabbcc;}");
  assertRule("fill-color:#aabbccdd", ".fill-color\\:\\#aabbccdd{fill:#aabbccdd;}");

  assertRule("fill-color:#abc/50", ".fill-color\\:\\#abc\\/50{fill:color-mix(in oklab, #abc 50%, transparent);}");

  assertRule("fill-color:rgb(0,0,0)", ".fill-color\\:rgb\\(0\\,0\\,0\\){fill:rgb(0,0,0);}");

  assertRule("fill-color:[#abc]", ".fill-color\\:\\[\\#abc\\]{fill:#abc;}");
  assertRule("fill-color:$x", ".fill-color\\:\\$x{fill:var(--x);}");
  assertRule("fill-color:red-800/50", ".fill-color\\:red-800\\/50{fill:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");

  assertRule("fill-color:[url(#g)]", ".fill-color\\:\\[url\\(\\#g\\)\\]{fill:url(#g);}");
  assertRule("fill-color:[url(#g)_red]", ".fill-color\\:\\[url\\(\\#g\\)_red\\]{fill:url(#g) red;}");

  assertRule("fill-color:context-fill", ".fill-color\\:context-fill{fill:context-fill;}");
  assertRule("fill-color:context-stroke", ".fill-color\\:context-stroke{fill:context-stroke;}");

  assertRule("fill-color:inherit", ".fill-color\\:inherit{fill:inherit;}");
});

describe("stroke (paint only — no width overload, v00.01)", () => {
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

  assertRule("stroke-color:[#abc]", ".stroke-color\\:\\[\\#abc\\]{stroke:#abc;}");
  assertRule("stroke-color:[url(#g)]", ".stroke-color\\:\\[url\\(\\#g\\)\\]{stroke:url(#g);}");
  assertRule("stroke-color:url(#g)", ".stroke-color\\:url\\(\\#g\\){stroke:url(#g);}");
  assertRule("stroke-color:$x", ".stroke-color\\:\\$x{stroke:var(--x);}");
  assertRule("stroke-color:inherit", ".stroke-color\\:inherit{stroke:inherit;}");

  assertRule("stroke-color:2", "");
});

describe("stroke-width (explicit) / stroke-color (explicit paint escape)", () => {
  assertRule("stroke-width:2", ".stroke-width\\:2{stroke-width:2;}");
  assertRule("stroke-width:1/2", ".stroke-width\\:1\\/2{stroke-width:50%;}");
  assertRule("stroke-width:[2px]", ".stroke-width\\:\\[2px\\]{stroke-width:2px;}");
  assertRule("stroke-width:$x", ".stroke-width\\:\\$x{stroke-width:var(--x);}");
  assertRule("stroke-color:red-800", ".stroke-color\\:red-800{stroke:var(--color-red-800);}");
  assertRule("stroke-color:$x", ".stroke-color\\:\\$x{stroke:var(--x);}");
  assertRule("stroke-color:[#abc]", ".stroke-color\\:\\[\\#abc\\]{stroke:#abc;}");
  assertRule("stroke-color:[url(#g)]", ".stroke-color\\:\\[url\\(\\#g\\)\\]{stroke:url(#g);}");
});

describe("stroke-dasharray / stroke-dashoffset (standard names)", () => {
  assertRule("stroke-dasharray:4", ".stroke-dasharray\\:4{stroke-dasharray:4;}");
  assertRule("stroke-dasharray:none", ".stroke-dasharray\\:none{stroke-dasharray:none;}");
  assertRule("stroke-dasharray:[4_2]", ".stroke-dasharray\\:\\[4_2\\]{stroke-dasharray:4 2;}");
  assertRule("stroke-dasharray:$x", ".stroke-dasharray\\:\\$x{stroke-dasharray:var(--x);}");

  assertRule("stroke-dashoffset:2", ".stroke-dashoffset\\:2{stroke-dashoffset:2px;}");
  assertRule("stroke-dashoffset:[2px]", ".stroke-dashoffset\\:\\[2px\\]{stroke-dashoffset:2px;}");
  assertRule("stroke-dashoffset:$x", ".stroke-dashoffset\\:\\$x{stroke-dashoffset:var(--x);}");

  assertRule("stroke-array:4", "");
  assertRule("stroke-offset:2", "");
});

describe("stroke-linecap / stroke-linejoin (standard names + values)", () => {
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
  assertRule("fill-opacity:0.5", ".fill-opacity\\:0\\.5{fill-opacity:0.5;}");
  assertRule("fill-opacity:50", ".fill-opacity\\:50{fill-opacity:50%;}");
  assertRule("fill-opacity:[var(--o)]", ".fill-opacity\\:\\[var\\(--o\\)\\]{fill-opacity:var(--o);}");
  assertRule("fill-opacity:$x", ".fill-opacity\\:\\$x{fill-opacity:var(--x);}");
  assertRule("stroke-opacity:0.25", ".stroke-opacity\\:0\\.25{stroke-opacity:0.25;}");
  assertRule("stroke-opacity:75", ".stroke-opacity\\:75{stroke-opacity:75%;}");
});

describe("filter effects presentation attributes", () => {
  assertRule("color-interpolation-filters:auto", ".color-interpolation-filters\\:auto{color-interpolation-filters:auto;}");
  assertRule("color-interpolation-filters:sRGB", ".color-interpolation-filters\\:sRGB{color-interpolation-filters:sRGB;}");
  assertRule("color-interpolation-filters:linearRGB", ".color-interpolation-filters\\:linearRGB{color-interpolation-filters:linearRGB;}");
  assertRule("color-interpolation-filters:inherit", ".color-interpolation-filters\\:inherit{color-interpolation-filters:inherit;}");
  assertRule("color-interpolation-filters:$space", ".color-interpolation-filters\\:\\$space{color-interpolation-filters:var(--space);}");
  assertRule("color-interpolation-filters:[linearRGB]", ".color-interpolation-filters\\:\\[linearRGB\\]{color-interpolation-filters:linearRGB;}");
  assertRule("color-interpolation-filters:lab", "");

  assertRule("flood-color:red-800", ".flood-color\\:red-800{flood-color:var(--color-red-800);}");
  assertRule("flood-color:#38bdf8", ".flood-color\\:\\#38bdf8{flood-color:#38bdf8;}");
  assertRule("flood-color:rgb(0,0,0)", ".flood-color\\:rgb\\(0\\,0\\,0\\){flood-color:rgb(0,0,0);}");
  assertRule("flood-color:red-800/40", ".flood-color\\:red-800\\/40{flood-color:color-mix(in oklab, var(--color-red-800) 40%, transparent);}");
  assertRule("flood-color:[oklch(70%_0.2_250)]", ".flood-color\\:\\[oklch\\(70\\%_0\\.2_250\\)\\]{flood-color:oklch(70% 0.2 250);}");
  assertRule("flood-color:$flood", ".flood-color\\:\\$flood{flood-color:var(--flood);}");
  assertRule("flood-color:inherit", ".flood-color\\:inherit{flood-color:inherit;}");

  assertRule("flood-opacity:0.5", ".flood-opacity\\:0\\.5{flood-opacity:0.5;}");
  assertRule("flood-opacity:50", ".flood-opacity\\:50{flood-opacity:50%;}");
  assertRule("flood-opacity:[1]", ".flood-opacity\\:\\[1\\]{flood-opacity:1;}");
  assertRule("flood-opacity:$flood-opacity", ".flood-opacity\\:\\$flood-opacity{flood-opacity:var(--flood-opacity);}");
  assertRule("flood-opacity:inherit", ".flood-opacity\\:inherit{flood-opacity:inherit;}");

  assertRule("lighting-color:white", ".lighting-color\\:white{lighting-color:white;}");
  assertRule("lighting-color:amber-300", ".lighting-color\\:amber-300{lighting-color:var(--color-amber-300);}");
  assertRule("lighting-color:#fff/70", ".lighting-color\\:\\#fff\\/70{lighting-color:color-mix(in oklab, #fff 70%, transparent);}");
  assertRule("lighting-color:[color(display-p3_1_0.8_0.2)]", ".lighting-color\\:\\[color\\(display-p3_1_0\\.8_0\\.2\\)\\]{lighting-color:color(display-p3 1 0.8 0.2);}");
  assertRule("lighting-color:$light", ".lighting-color\\:\\$light{lighting-color:var(--light);}");
});

describe("fill-rule / clip-rule / paint-order / stroke-miterlimit", () => {
  assertRule("fill-rule:nonzero", ".fill-rule\\:nonzero{fill-rule:nonzero;}");
  assertRule("fill-rule:evenodd", ".fill-rule\\:evenodd{fill-rule:evenodd;}");
  assertRule("fill-rule:inherit", ".fill-rule\\:inherit{fill-rule:inherit;}");
  assertRule("fill-rule:foo", "");
  assertRule("clip-rule:evenodd", ".clip-rule\\:evenodd{clip-rule:evenodd;}");
  assertRule("clip-rule:nonzero", ".clip-rule\\:nonzero{clip-rule:nonzero;}");

  assertRule("paint-order:normal", ".paint-order\\:normal{paint-order:normal;}");
  assertRule("paint-order:stroke", ".paint-order\\:stroke{paint-order:stroke;}");
  assertRule("paint-order:fill", ".paint-order\\:fill{paint-order:fill;}");
  assertRule("paint-order:markers", ".paint-order\\:markers{paint-order:markers;}");
  assertRule("paint-order:[stroke_fill]", ".paint-order\\:\\[stroke_fill\\]{paint-order:stroke fill;}");

  assertRule("stroke-miterlimit:4", ".stroke-miterlimit\\:4{stroke-miterlimit:4;}");
  assertRule("stroke-miterlimit:[2.5]", ".stroke-miterlimit\\:\\[2\\.5\\]{stroke-miterlimit:2.5;}");
  assertRule("stroke-miterlimit:inherit", ".stroke-miterlimit\\:inherit{stroke-miterlimit:inherit;}");
});

describe("SVG marker presentation attributes", () => {
  assertRule("svg-marker-start:none", ".svg-marker-start\\:none{marker-start:none;}");
  assertRule("svg-marker-start:url(#arrow-start)", ".svg-marker-start\\:url\\(\\#arrow-start\\){marker-start:url(#arrow-start);}");
  assertRule("svg-marker-start:[url(#arrow-start)]", ".svg-marker-start\\:\\[url\\(\\#arrow-start\\)\\]{marker-start:url(#arrow-start);}");
  assertRule("svg-marker-start:$start-marker", ".svg-marker-start\\:\\$start-marker{marker-start:var(--start-marker);}");
  assertRule("svg-marker-start:inherit", ".svg-marker-start\\:inherit{marker-start:inherit;}");
  assertRule("svg-marker-start:arrow", "");

  assertRule("svg-marker-mid:none", ".svg-marker-mid\\:none{marker-mid:none;}");
  assertRule("svg-marker-mid:url(#dot)", ".svg-marker-mid\\:url\\(\\#dot\\){marker-mid:url(#dot);}");
  assertRule("svg-marker-mid:[url(#dot)]", ".svg-marker-mid\\:\\[url\\(\\#dot\\)\\]{marker-mid:url(#dot);}");
  assertRule("svg-marker-mid:$mid-marker", ".svg-marker-mid\\:\\$mid-marker{marker-mid:var(--mid-marker);}");
  assertRule("svg-marker-mid:dot", "");

  assertRule("svg-marker-end:none", ".svg-marker-end\\:none{marker-end:none;}");
  assertRule("svg-marker-end:url(#arrow-end)", ".svg-marker-end\\:url\\(\\#arrow-end\\){marker-end:url(#arrow-end);}");
  assertRule("svg-marker-end:[url(#arrow-end)]", ".svg-marker-end\\:\\[url\\(\\#arrow-end\\)\\]{marker-end:url(#arrow-end);}");
  assertRule("svg-marker-end:$end-marker", ".svg-marker-end\\:\\$end-marker{marker-end:var(--end-marker);}");
  assertRule("svg-marker-end:arrow", "");
});

describe("v00.02: 裸 fill/stroke 删除(改名为 fill-color/stroke-color)", () => {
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
  assertMerge(["color-interpolation-filters:auto", "color-interpolation-filters:sRGB"], "color-interpolation-filters:sRGB");
  assertMerge(["flood-color:red-800", "flood-color:blue-800"], "flood-color:blue-800");
  assertMerge(["flood-opacity:0.5", "flood-opacity:75"], "flood-opacity:75");
  assertMerge(["lighting-color:white", "lighting-color:amber-300"], "lighting-color:amber-300");
  assertMerge(["flood-color:red-800", "lighting-color:amber-300"], "flood-color:red-800 lighting-color:amber-300");
  assertMerge(["fill-rule:nonzero", "fill-rule:evenodd"], "fill-rule:evenodd");
  assertMerge(["clip-rule:evenodd", "clip-rule:nonzero"], "clip-rule:nonzero");
  assertMerge(["paint-order:normal", "paint-order:stroke"], "paint-order:stroke");
  assertMerge(["stroke-miterlimit:4", "stroke-miterlimit:[2.5]"], "stroke-miterlimit:[2.5]");
  assertMerge(["svg-marker-start:none", "svg-marker-start:url(#arrow-start)"], "svg-marker-start:url(#arrow-start)");
  assertMerge(["svg-marker-mid:none", "svg-marker-mid:url(#dot)"], "svg-marker-mid:url(#dot)");
  assertMerge(["svg-marker-end:none", "svg-marker-end:url(#arrow-end)"], "svg-marker-end:url(#arrow-end)");
  assertMerge(["svg-marker-start:url(#arrow-start)", "svg-marker-end:url(#arrow-end)"], "svg-marker-start:url(#arrow-start) svg-marker-end:url(#arrow-end)");

  assertMerge(["fill-color:red-800!", "fill-color:blue-800"], "fill-color:red-800!");
  assertMerge(["fill-color:red-800@hover", "fill-color:blue-800"], "fill-color:red-800@hover fill-color:blue-800");
  assertMerge(["fill-color:red-800@hover", "fill-color:blue-800@hover"], "fill-color:blue-800@hover");
  assertMerge(["fill-color:red-800", "stroke-color:blue-800", "stroke-width:2"], "fill-color:red-800 stroke-color:blue-800 stroke-width:2");
});
