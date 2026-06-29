import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("width", () => {
  // spacing scale
  assertRule("w:1", ".w\\:1{width:calc(var(--spacing) * 1);}");
  assertRule("w:2", ".w\\:2{width:calc(var(--spacing) * 2);}");
  assertRule("w:0.5", ".w\\:0\\.5{width:calc(var(--spacing) * 0.5);}");
  assertRule("w:1/2", ".w\\:1\\/2{width:50%;}");
  // named spacing keys
  assertRule("w:1x", ".w\\:1x{width:var(--spacing-1x);}");
  assertRule("w:9x", ".w\\:9x{width:var(--spacing-9x);}");
  // container keys
  assertRule("w:1c", ".w\\:1c{width:var(--container-1c);}");
  assertRule("w:9c", ".w\\:9c{width:var(--container-9c);}");
  // keywords
  assertRule("w:auto", ".w\\:auto{width:auto;}");
  assertRule("w:full", ".w\\:full{width:100%;}");
  assertRule("w:screen", ".w\\:screen{width:100vw;}");
  assertRule("w:stretch", ".w\\:stretch{width:stretch;}");
  assertRule("w:min", ".w\\:min{width:min-content;}");
  assertRule("w:max", ".w\\:max{width:max-content;}");
  assertRule("w:fit", ".w\\:fit{width:fit-content;}");
  // viewport units / px
  assertRule("w:dvw", ".w\\:dvw{width:100dvw;}");
  assertRule("w:svh", ".w\\:svh{width:100svh;}");
  assertRule("w:px", ".w\\:px{width:1px;}");
  // arbitrary / css-var
  assertRule("w:[2px]", ".w\\:\\[2px\\]{width:2px;}");
  assertRule("w:[--var]", ".w\\:\\[--var\\]{width:var(--var);}");
  assertRule("w:$x", ".w\\:\\$x{width:var(--x);}");
  // css-var with fallback + arbitrary calc (`_` → space)
  assertRule("w:$x,2px", ".w\\:\\$x\\,2px{width:var(--x, 2px);}");
  assertRule("w:[calc(100%_-_2rem)]", ".w\\:\\[calc\\(100\\%_-_2rem\\)\\]{width:calc(100% - 2rem);}");
  // trailing `!` → !important
  assertRule("w:4!", ".w\\:4\\!{width:calc(var(--spacing) * 4) !important;}");
  // `none` is invalid for width → no output (only max-* allows it)
  assertRule("w:none", "");

  assertMerge(["w:4", "w:8"], "w:8");
  assertMerge(["w:4!", "w:8"], "w:4!");
  assertMerge(["w:4", "w:8!"], "w:8!");
  assertMerge(["w:4@hover", "w:8"], "w:4@hover w:8");
  assertMerge(["w:4@hover", "w:8@hover"], "w:8@hover");
});

describe("height", () => {
  assertRule("h:4", ".h\\:4{height:calc(var(--spacing) * 4);}");
  assertRule("h:1/2", ".h\\:1\\/2{height:50%;}");
  assertRule("h:1x", ".h\\:1x{height:var(--spacing-1x);}");
  assertRule("h:1c", ".h\\:1c{height:var(--container-1c);}");
  assertRule("h:auto", ".h\\:auto{height:auto;}");
  assertRule("h:full", ".h\\:full{height:100%;}");
  // axis-dependent: screen → 100vh (vs 100vw for width)
  assertRule("h:screen", ".h\\:screen{height:100vh;}");
  assertRule("h:dvh", ".h\\:dvh{height:100dvh;}");
  assertRule("h:min", ".h\\:min{height:min-content;}");
  assertRule("h:max", ".h\\:max{height:max-content;}");
  assertRule("h:fit", ".h\\:fit{height:fit-content;}");
  assertRule("h:stretch", ".h\\:stretch{height:stretch;}");
  // arbitrary / css-var (+ fallback) / calc
  assertRule("h:[2px]", ".h\\:\\[2px\\]{height:2px;}");
  assertRule("h:$x", ".h\\:\\$x{height:var(--x);}");
  assertRule("h:$x,2px", ".h\\:\\$x\\,2px{height:var(--x, 2px);}");
  assertRule("h:[calc(100%_-_2rem)]", ".h\\:\\[calc\\(100\\%_-_2rem\\)\\]{height:calc(100% - 2rem);}");
  // trailing `!` → !important
  assertRule("h:4!", ".h\\:4\\!{height:calc(var(--spacing) * 4) !important;}");
  // `none` invalid for height → no output
  assertRule("h:none", "");

  assertMerge(["h:4", "h:8"], "h:8");
  assertMerge(["h:4!", "h:8"], "h:4!");
  assertMerge(["h:4", "h:8!"], "h:8!");
  assertMerge(["h:4@hover", "h:8"], "h:4@hover h:8");
  assertMerge(["h:4@hover", "h:8@hover"], "h:8@hover");
});

describe("min/max width & height", () => {
  assertRule("min-w:4", ".min-w\\:4{min-width:calc(var(--spacing) * 4);}");
  assertRule("min-w:full", ".min-w\\:full{min-width:100%;}");
  assertRule("max-w:9c", ".max-w\\:9c{max-width:var(--container-9c);}");
  assertRule("min-h:0", ".min-h\\:0{min-height:calc(var(--spacing) * 0);}");
  assertRule("max-h:screen", ".max-h\\:screen{max-height:100vh;}");
  assertRule("max-w:[40ch]", ".max-w\\:\\[40ch\\]{max-width:40ch;}");
  // `none` is valid only on max-* (no upper limit); min-/width/height reject it
  assertRule("max-w:none", ".max-w\\:none{max-width:none;}");
  assertRule("max-h:none", ".max-h\\:none{max-height:none;}");
  assertRule("min-w:none", "");
  assertRule("min-h:none", "");
  // each property: named/container token, keyword, css-var(+fallback), !important
  assertRule("min-w:1x", ".min-w\\:1x{min-width:var(--spacing-1x);}");
  assertRule("min-w:auto", ".min-w\\:auto{min-width:auto;}");
  assertRule("min-w:$x", ".min-w\\:\\$x{min-width:var(--x);}");
  assertRule("min-w:4!", ".min-w\\:4\\!{min-width:calc(var(--spacing) * 4) !important;}");
  assertRule("max-w:full", ".max-w\\:full{max-width:100%;}");
  assertRule("max-w:auto", ".max-w\\:auto{max-width:auto;}");
  assertRule("max-w:$x,2px", ".max-w\\:\\$x\\,2px{max-width:var(--x, 2px);}");
  assertRule("max-w:4!", ".max-w\\:4\\!{max-width:calc(var(--spacing) * 4) !important;}");
  assertRule("min-h:1c", ".min-h\\:1c{min-height:var(--container-1c);}");
  assertRule("min-h:[calc(100%_-_1rem)]", ".min-h\\:\\[calc\\(100\\%_-_1rem\\)\\]{min-height:calc(100% - 1rem);}");
  assertRule("max-h:9c", ".max-h\\:9c{max-height:var(--container-9c);}");
  assertRule("max-h:fit", ".max-h\\:fit{max-height:fit-content;}");
  assertRule("max-h:4!", ".max-h\\:4\\!{max-height:calc(var(--spacing) * 4) !important;}");
  // invalid → no output
  assertRule("max-w:foo", "");

  assertMerge(["min-w:4", "min-w:8"], "min-w:8");
  assertMerge(["min-h:4", "min-h:8"], "min-h:8");
  assertMerge(["min-square:4", "min-w:8"], "min-square:4 min-w:8");
  assertMerge(["min-w:8", "min-square:4"], "min-square:4");
  assertMerge(["min-square:4", "min-h:8"], "min-square:4 min-h:8");
  assertMerge(["min-h:8", "min-square:4"], "min-square:4");
  assertMerge(["max-w:4", "max-w:8"], "max-w:8");
  assertMerge(["max-h:4", "max-h:8"], "max-h:8");
  assertMerge(["max-square:4", "max-w:8"], "max-square:4 max-w:8");
  assertMerge(["max-w:8", "max-square:4"], "max-square:4");
  assertMerge(["max-square:4", "max-h:8"], "max-square:4 max-h:8");
  assertMerge(["max-h:8", "max-square:4"], "max-square:4");
  assertMerge(["min-w:4!", "min-w:8"], "min-w:4!");
  assertMerge(["max-w:4", "max-w:8!"], "max-w:8!");
});

describe("square (both axes) (v00.03: renamed from `size`)", () => {
  assertRule("square:4", ".square\\:4{width:calc(var(--spacing) * 4);height:calc(var(--spacing) * 4);}");
  assertRule("square:1c", ".square\\:1c{width:var(--container-1c);height:var(--container-1c);}");
  assertRule("square:full", ".square\\:full{width:100%;height:100%;}");
  assertRule("square:auto", ".square\\:auto{width:auto;height:auto;}");
  assertRule("square:screen", ".square\\:screen{width:100vw;height:100vh;}"); // axis-dependent: width→100vw, height→100vh
  assertRule("min-square:4", ".min-square\\:4{min-width:calc(var(--spacing) * 4);min-height:calc(var(--spacing) * 4);}");
  assertRule("max-square:9c", ".max-square\\:9c{max-width:var(--container-9c);max-height:var(--container-9c);}");
  // `none` only on max-square (both max-*); plain square rejects it
  assertRule("max-square:none", ".max-square\\:none{max-width:none;max-height:none;}");
  assertRule("square:none", "");
  // removed `size`/`min-size`/`max-size` short prefixes → nothing (use square:)
  assertRule("size:4", "");
  assertRule("min-size:4", "");
  assertRule("max-size:9c", "");

  assertMerge(["square:4", "w:8"], "square:4 w:8");
  assertMerge(["w:8", "square:4"], "square:4");
  assertMerge(["square:4", "h:8"], "square:4 h:8");
  assertMerge(["h:8", "square:4"], "square:4");
  assertMerge(["square:4", "square:8"], "square:8");
  assertMerge(["square:4!", "w:8"], "square:4!");
  assertMerge(["w:8", "square:4!"], "square:4!");
  assertMerge(["square:4@hover", "w:8"], "square:4@hover w:8");
  assertMerge(["square:4@hover", "w:8@hover"], "square:4@hover w:8@hover");
  assertMerge(["w:8@hover", "square:4@hover"], "square:4@hover");
});
