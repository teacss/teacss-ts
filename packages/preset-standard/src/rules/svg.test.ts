import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("fill (<paint>: none / color / url / global)", () => {
  // `none` + full color grammar (palette / named / current / hex / $var / /NN opacity)
  assertRule("fill:none", ".fill\\:none{fill:none;}");
  assertRule("fill:red-09", ".fill\\:red-09{fill:var(--color-red-09);}");
  assertRule("fill:red", ".fill\\:red{fill:red;}");
  assertRule("fill:transparent", ".fill\\:transparent{fill:transparent;}");
  assertRule("fill:current", ".fill\\:current{fill:currentColor;}");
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

describe("stroke (color / width overload)", () => {
  assertRule("stroke:none", ".stroke\\:none{stroke:none;}");
  assertRule("stroke:2", ".stroke\\:2{stroke-width:2;}");
  assertRule("stroke:1/2", ".stroke\\:1\\/2{stroke-width:50%;}");
  assertRule("stroke:blue-09", ".stroke\\:blue-09{stroke:var(--color-blue-09);}");
  assertRule("stroke:[#abc]", ".stroke\\:\\[\\#abc\\]{stroke:#abc;}");
  assertRule("stroke:current", ".stroke\\:current{stroke:currentColor;}");
});

describe("stroke width / dash", () => {
  assertRule("stroke-width:2", ".stroke-width\\:2{stroke-width:2;}");
  assertRule("stroke-array:4", ".stroke-array\\:4{stroke-dasharray:4;}");
  assertRule("stroke-offset:2", ".stroke-offset\\:2{stroke-dashoffset:2px;}");
});

describe("stroke-linecap / linejoin", () => {
  assertRule("stroke-cap:round", ".stroke-cap\\:round{stroke-linecap:round;}");
  assertRule("stroke-cap:auto", ".stroke-cap\\:auto{stroke-linecap:butt;}");
  assertRule("stroke-cap:square", ".stroke-cap\\:square{stroke-linecap:square;}");
  assertRule("stroke-join:bevel", ".stroke-join\\:bevel{stroke-linejoin:bevel;}");
  assertRule("stroke-join:auto", ".stroke-join\\:auto{stroke-linejoin:miter;}");
  assertRule("stroke-join:clip", ".stroke-join\\:clip{stroke-linejoin:miter-clip;}");
});

describe("W3C: global keywords + miter-clip", () => {
  assertRule("stroke-width:inherit", ".stroke-width\\:inherit{stroke-width:inherit;}");
  assertRule("stroke-cap:inherit", ".stroke-cap\\:inherit{stroke-linecap:inherit;}");
  assertRule("stroke-join:miter-clip", ".stroke-join\\:miter-clip{stroke-linejoin:miter-clip;}");
});
