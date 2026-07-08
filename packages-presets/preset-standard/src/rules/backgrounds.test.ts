import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("background-color (bg-color)", () => {
  assertRule("bg-color:red-500", ".bg-color\\:red-500{background-color:var(--color-red-500);}");
  assertRule("bg-color:slate-950", ".bg-color\\:slate-950{background-color:var(--color-slate-950);}");
  assertRule("bg-color:red", ".bg-color\\:red{background-color:red;}");
  assertRule("bg-color:transparent", ".bg-color\\:transparent{background-color:transparent;}");
  assertRule("bg-color:current", ".bg-color\\:current{background-color:currentColor;}");
  assertRule("bg-color:#fff", ".bg-color\\:\\#fff{background-color:#fff;}");
  assertRule("bg-color:[#abc]", ".bg-color\\:\\[\\#abc\\]{background-color:#abc;}");
  assertRule("bg-color:red-500/50", ".bg-color\\:red-500\\/50{background-color:color-mix(in oklab, var(--color-red-500) 50%, transparent);}");
  assertRule("bg-color:current/50", ".bg-color\\:current\\/50{background-color:color-mix(in oklab, currentColor 50%, transparent);}");
  assertRule("bg-color:$x", ".bg-color\\:\\$x{background-color:var(--x);}");
  assertRule("bg-color:$x|red", ".bg-color\\:\\$x\\|red{background-color:var(--x, red);}");
  assertRule("bg-color:$x|rgb(0,0,0)", ".bg-color\\:\\$x\\|rgb\\(0\\,0\\,0\\){background-color:var(--x, rgb(0,0,0));}");
  assertRule("bg-color:$x,red", "");
  assertRule("bg-color:$x/50", ".bg-color\\:\\$x\\/50{background-color:color-mix(in oklab, var(--x) 50%, transparent);}");
  assertRule("bg-color:[lab(50%_40_59.5)]", ".bg-color\\:\\[lab\\(50\\%_40_59\\.5\\)\\]{background-color:lab(50% 40 59.5);}");

  assertRule("bg-color:inherit", ".bg-color\\:inherit{background-color:inherit;}");
  assertRule("bg-color:initial", ".bg-color\\:initial{background-color:initial;}");
  assertRule("bg-color:revert", ".bg-color\\:revert{background-color:revert;}");
  assertRule("bg-color:revert-layer", ".bg-color\\:revert-layer{background-color:revert-layer;}");
  assertRule("bg-color:unset", ".bg-color\\:unset{background-color:unset;}");

  assertRule("bg-color:red-13", "");

  assertRule("background-color:red-500", "");
});

describe("background-position (bg-position)", () => {
  assertRule("bg-position:center", ".bg-position\\:center{background-position:center;}");
  assertRule("bg-position:top", ".bg-position\\:top{background-position:top;}");
  assertRule("bg-position:top-left", ".bg-position\\:top-left{background-position:top left;}");
  assertRule("bg-position:bottom-right", ".bg-position\\:bottom-right{background-position:bottom right;}");
  assertRule("bg-position:50%", ".bg-position\\:50\\%{background-position:50%;}");
  assertRule("bg-position:10px", ".bg-position\\:10px{background-position:10px;}");
  assertRule("bg-position:[10px_20px]", ".bg-position\\:\\[10px_20px\\]{background-position:10px 20px;}");
  assertRule("bg-position:$x", ".bg-position\\:\\$x{background-position:var(--x);}");
  assertRule("bg-position:inherit", ".bg-position\\:inherit{background-position:inherit;}");
  assertRule("background-position:center", "");
});

describe("background-position-x / background-position-y / background-position-a / background-position-c", () => {
  assertRule("bg-position-x:center", ".bg-position-x\\:center{background-position-x:center;}");
  assertRule("bg-position-x:left", ".bg-position-x\\:left{background-position-x:left;}");
  assertRule("bg-position-x:[left_2rem]", ".bg-position-x\\:\\[left_2rem\\]{background-position-x:left 2rem;}");
  assertRule("bg-position-x:$x", ".bg-position-x\\:\\$x{background-position-x:var(--x);}");
  assertRule("bg-position-x:inherit", ".bg-position-x\\:inherit{background-position-x:inherit;}");
  assertRule("bg-position-x:foo", "");

  assertRule("bg-position-y:bottom", ".bg-position-y\\:bottom{background-position-y:bottom;}");
  assertRule("bg-position-y:center", ".bg-position-y\\:center{background-position-y:center;}");
  assertRule("bg-position-y:[top_10%]", ".bg-position-y\\:\\[top_10\\%\\]{background-position-y:top 10%;}");
  assertRule("bg-position-y:$y", ".bg-position-y\\:\\$y{background-position-y:var(--y);}");
  assertRule("bg-position-y:unset", ".bg-position-y\\:unset{background-position-y:unset;}");
  assertRule("bg-position-y:foo", "");

  assertRule("bg-position-a:start", ".bg-position-a\\:start{background-position-inline:start;}");
  assertRule("bg-position-a:center", ".bg-position-a\\:center{background-position-inline:center;}");
  assertRule("bg-position-a:[start_2rem]", ".bg-position-a\\:\\[start_2rem\\]{background-position-inline:start 2rem;}");
  assertRule("bg-position-a:$a", ".bg-position-a\\:\\$a{background-position-inline:var(--a);}");
  assertRule("bg-position-a:inherit", ".bg-position-a\\:inherit{background-position-inline:inherit;}");
  assertRule("bg-position-a:t", "");
  assertRule("bg-position-a:foo", "");

  assertRule("bg-position-c:end", ".bg-position-c\\:end{background-position-block:end;}");
  assertRule("bg-position-c:center", ".bg-position-c\\:center{background-position-block:center;}");
  assertRule("bg-position-c:[end_10%]", ".bg-position-c\\:\\[end_10\\%\\]{background-position-block:end 10%;}");
  assertRule("bg-position-c:$c", ".bg-position-c\\:\\$c{background-position-block:var(--c);}");
  assertRule("bg-position-c:unset", ".bg-position-c\\:unset{background-position-block:unset;}");
  assertRule("bg-position-c:ss", "");
  assertRule("bg-position-c:foo", "");

  assertMerge(["bg-position-x:left", "bg-position-x:center"], "bg-position-x:center");
  assertMerge(["bg-position-y:top", "bg-position-y:bottom"], "bg-position-y:bottom");
  assertMerge(["bg-position-a:start", "bg-position-a:end"], "bg-position-a:end");
  assertMerge(["bg-position-c:start", "bg-position-c:center"], "bg-position-c:center");
});

describe("bg: overload removed (v00.01) — no `background` shorthand; every bg:<value> emits nothing", () => {
  assertRule("bg:red-500", "");
});

describe("background-origin (bg-origin)", () => {
  assertRule("bg-origin:border-box", ".bg-origin\\:border-box{background-origin:border-box;}");
  assertRule("bg-origin:padding-box", ".bg-origin\\:padding-box{background-origin:padding-box;}");
  assertRule("bg-origin:content-box", ".bg-origin\\:content-box{background-origin:content-box;}");
  assertRule("bg-origin:border", ".bg-origin\\:border{background-origin:border-box;}");
  assertRule("bg-origin:padding", ".bg-origin\\:padding{background-origin:padding-box;}");
  assertRule("bg-origin:content", ".bg-origin\\:content{background-origin:content-box;}");
  assertRule("bg-origin:[content-box]", ".bg-origin\\:\\[content-box\\]{background-origin:content-box;}");
  assertRule("bg-origin:$x", ".bg-origin\\:\\$x{background-origin:var(--x);}");
  assertRule("bg-origin:inherit", ".bg-origin\\:inherit{background-origin:inherit;}");
});

describe("background-clip (bg-clip)", () => {
  assertRule("bg-clip:border-box", ".bg-clip\\:border-box{background-clip:border-box;}");
  assertRule("bg-clip:padding-box", ".bg-clip\\:padding-box{background-clip:padding-box;}");
  assertRule("bg-clip:content-box", ".bg-clip\\:content-box{background-clip:content-box;}");
  assertRule("bg-clip:text", ".bg-clip\\:text{background-clip:text;}");
  assertRule("bg-clip:border", ".bg-clip\\:border{background-clip:border-box;}");
  assertRule("bg-clip:padding", ".bg-clip\\:padding{background-clip:padding-box;}");
  assertRule("bg-clip:content", ".bg-clip\\:content{background-clip:content-box;}");
  assertRule("bg-clip:[text]", ".bg-clip\\:\\[text\\]{background-clip:text;}");
  assertRule("bg-clip:$x", ".bg-clip\\:\\$x{background-clip:var(--x);}");
  assertRule("bg-clip:inherit", ".bg-clip\\:inherit{background-clip:inherit;}");
});

describe("background-repeat (bg-repeat)", () => {
  assertRule("bg-repeat:repeat", ".bg-repeat\\:repeat{background-repeat:repeat;}");
  assertRule("bg-repeat:repeat-x", ".bg-repeat\\:repeat-x{background-repeat:repeat-x;}");
  assertRule("bg-repeat:repeat-y", ".bg-repeat\\:repeat-y{background-repeat:repeat-y;}");
  assertRule("bg-repeat:no-repeat", ".bg-repeat\\:no-repeat{background-repeat:no-repeat;}");
  assertRule("bg-repeat:space", ".bg-repeat\\:space{background-repeat:space;}");
  assertRule("bg-repeat:round", ".bg-repeat\\:round{background-repeat:round;}");

  assertRule("bg-repeat:both", ".bg-repeat\\:both{background-repeat:repeat;}");
  assertRule("bg-repeat:x", ".bg-repeat\\:x{background-repeat:repeat-x;}");
  assertRule("bg-repeat:y", ".bg-repeat\\:y{background-repeat:repeat-y;}");
  assertRule("bg-repeat:none", ".bg-repeat\\:none{background-repeat:no-repeat;}");

  assertRule("bg-repeat:[repeat_space]", ".bg-repeat\\:\\[repeat_space\\]{background-repeat:repeat space;}");
  assertRule("bg-repeat:$x", ".bg-repeat\\:\\$x{background-repeat:var(--x);}");
  assertRule("bg-repeat:inherit", ".bg-repeat\\:inherit{background-repeat:inherit;}");
});

describe("background-image (bg-image)", () => {
  assertRule("bg-image:none", ".bg-image\\:none{background-image:none;}");
  assertRule("bg-image:[url(x.png)]", ".bg-image\\:\\[url\\(x\\.png\\)\\]{background-image:url(x.png);}");
  assertRule("bg-image:[linear-gradient(red,blue)]", ".bg-image\\:\\[linear-gradient\\(red\\,blue\\)\\]{background-image:linear-gradient(red,blue);}");
  assertRule("bg-image:$x", ".bg-image\\:\\$x{background-image:var(--x);}");
  assertRule("bg-image:inherit", ".bg-image\\:inherit{background-image:inherit;}");
});

describe("background-attachment (bg-attachment)", () => {
  assertRule("bg-attachment:scroll", ".bg-attachment\\:scroll{background-attachment:scroll;}");
  assertRule("bg-attachment:fixed", ".bg-attachment\\:fixed{background-attachment:fixed;}");
  assertRule("bg-attachment:local", ".bg-attachment\\:local{background-attachment:local;}");
  assertRule("bg-attachment:[fixed]", ".bg-attachment\\:\\[fixed\\]{background-attachment:fixed;}");
  assertRule("bg-attachment:$x", ".bg-attachment\\:\\$x{background-attachment:var(--x);}");
  assertRule("bg-attachment:inherit", ".bg-attachment\\:inherit{background-attachment:inherit;}");

  assertRule("bg-attach:scroll", "");
});

describe("background-size (bg-size)", () => {
  assertRule("bg-size:cover", ".bg-size\\:cover{background-size:cover;}");
  assertRule("bg-size:contain", ".bg-size\\:contain{background-size:contain;}");
  assertRule("bg-size:auto", ".bg-size\\:auto{background-size:auto;}");
  assertRule("bg-size:full", ".bg-size\\:full{background-size:100%;}");

  assertRule("bg-size:50%", ".bg-size\\:50\\%{background-size:50%;}");
  assertRule("bg-size:100px", ".bg-size\\:100px{background-size:100px;}");
  assertRule("bg-size:[200px]", ".bg-size\\:\\[200px\\]{background-size:200px;}");
  assertRule("bg-size:[50%_auto]", ".bg-size\\:\\[50\\%_auto\\]{background-size:50% auto;}");

  assertRule("bg-size:$x", ".bg-size\\:\\$x{background-size:var(--x);}");
  assertRule("bg-size:inherit", ".bg-size\\:inherit{background-size:inherit;}");
});

const FIRST = "var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab)";
const STOPS = `var(--T-bg-gradient-via-stops, ${FIRST}, var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position))`;
const VIA_STOPS = `${FIRST}, var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position)`;

describe("bg-conic — every scenario", () => {
  assertRule("bg-conic", ".bg-conic{background-image:conic-gradient(var(--T-bg-gradient-stops));}");

  assertRule("bg-conic:0", ".bg-conic\\:0{--T-bg-gradient-position:from 0deg;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic:90", ".bg-conic\\:90{--T-bg-gradient-position:from 90deg;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic:-45", ".bg-conic\\:-45{--T-bg-gradient-position:from -45deg;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic:45deg", ".bg-conic\\:45deg{--T-bg-gradient-position:from 45deg;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic:-45deg", ".bg-conic\\:-45deg{--T-bg-gradient-position:from -45deg;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic:0.5turn", ".bg-conic\\:0\\.5turn{--T-bg-gradient-position:from 0.5turn;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic:1.5rad", ".bg-conic\\:1\\.5rad{--T-bg-gradient-position:from 1.5rad;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic:100grad", ".bg-conic\\:100grad{--T-bg-gradient-position:from 100grad;background-image:conic-gradient(var(--T-bg-gradient-stops));}");

  assertRule("bg-conic-at:center", ".bg-conic-at\\:center{--T-bg-gradient-at:at center;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic-at:top", ".bg-conic-at\\:top{--T-bg-gradient-at:at top;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic-at:bottom", ".bg-conic-at\\:bottom{--T-bg-gradient-at:at bottom;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic-at:left", ".bg-conic-at\\:left{--T-bg-gradient-at:at left;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic-at:right", ".bg-conic-at\\:right{--T-bg-gradient-at:at right;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic-at:top-left", ".bg-conic-at\\:top-left{--T-bg-gradient-at:at top left;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic-at:top-right", ".bg-conic-at\\:top-right{--T-bg-gradient-at:at top right;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic-at:bottom-left", ".bg-conic-at\\:bottom-left{--T-bg-gradient-at:at bottom left;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic-at:bottom-right", ".bg-conic-at\\:bottom-right{--T-bg-gradient-at:at bottom right;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic-at:[10px_20px]", ".bg-conic-at\\:\\[10px_20px\\]{--T-bg-gradient-at:at 10px 20px;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic-at:left-10px-top-20px", ".bg-conic-at\\:left-10px-top-20px{--T-bg-gradient-at:at left 10px top 20px;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic-at:$x", ".bg-conic-at\\:\\$x{--T-bg-gradient-at:at var(--x);background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic-at:foo-bar", "");

  assertRule("bg-conic:[from_45deg]", ".bg-conic\\:\\[from_45deg\\]{--T-bg-gradient-position:from 45deg;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic:[from_45deg_at_center]", ".bg-conic\\:\\[from_45deg_at_center\\]{--T-bg-gradient-position:from 45deg at center;background-image:conic-gradient(var(--T-bg-gradient-stops));}");

  assertRule("bg-conic:oklch", ".bg-conic\\:oklch{--T-bg-gradient-interp:in oklch;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic:longer", ".bg-conic\\:longer{--T-bg-gradient-interp:in oklch longer hue;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic:hsl-shorter", ".bg-conic\\:hsl-shorter{--T-bg-gradient-interp:in hsl shorter hue;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic:srgb-linear", ".bg-conic\\:srgb-linear{--T-bg-gradient-interp:in srgb-linear;background-image:conic-gradient(var(--T-bg-gradient-stops));}");

  assertRule("bg-conic:90/oklch", ".bg-conic\\:90\\/oklch{--T-bg-gradient-position:from 90deg;--T-bg-gradient-interp:in oklch;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic-at:center/hsl", ".bg-conic-at\\:center\\/hsl{--T-bg-gradient-at:at center;--T-bg-gradient-interp:in hsl;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-conic:[from_45deg_at_center]/longer", ".bg-conic\\:\\[from_45deg_at_center\\]\\/longer{--T-bg-gradient-position:from 45deg at center;--T-bg-gradient-interp:in oklch longer hue;background-image:conic-gradient(var(--T-bg-gradient-stops));}");

  assertRule("bg-conic:/oklch", "");
});

describe("bg-linear — every scenario", () => {
  assertRule("bg-linear", ".bg-linear{background-image:linear-gradient(var(--T-bg-gradient-stops));}");

  assertRule("bg-linear:0", ".bg-linear\\:0{--T-bg-gradient-position:0deg;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:45", ".bg-linear\\:45{--T-bg-gradient-position:45deg;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:45.5", ".bg-linear\\:45\\.5{--T-bg-gradient-position:45.5deg;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:-45", ".bg-linear\\:-45{--T-bg-gradient-position:-45deg;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:30deg", ".bg-linear\\:30deg{--T-bg-gradient-position:30deg;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:-30deg", ".bg-linear\\:-30deg{--T-bg-gradient-position:-30deg;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:0.5turn", ".bg-linear\\:0\\.5turn{--T-bg-gradient-position:0.5turn;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:-0.5turn", ".bg-linear\\:-0\\.5turn{--T-bg-gradient-position:-0.5turn;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:1.5rad", ".bg-linear\\:1\\.5rad{--T-bg-gradient-position:1.5rad;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:100grad", ".bg-linear\\:100grad{--T-bg-gradient-position:100grad;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:[0.5turn]", ".bg-linear\\:\\[0\\.5turn\\]{--T-bg-gradient-position:0.5turn;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:[30deg]", ".bg-linear\\:\\[30deg\\]{--T-bg-gradient-position:30deg;background-image:linear-gradient(var(--T-bg-gradient-stops));}");

  assertRule("bg-linear-to:top", ".bg-linear-to\\:top{--T-bg-gradient-position:to top;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear-to:bottom", ".bg-linear-to\\:bottom{--T-bg-gradient-position:to bottom;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear-to:left", ".bg-linear-to\\:left{--T-bg-gradient-position:to left;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear-to:right", ".bg-linear-to\\:right{--T-bg-gradient-position:to right;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear-to:top-right", ".bg-linear-to\\:top-right{--T-bg-gradient-position:to top right;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear-to:top-left", ".bg-linear-to\\:top-left{--T-bg-gradient-position:to top left;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear-to:bottom-right", ".bg-linear-to\\:bottom-right{--T-bg-gradient-position:to bottom right;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear-to:bottom-left", ".bg-linear-to\\:bottom-left{--T-bg-gradient-position:to bottom left;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear-to:left-top", ".bg-linear-to\\:left-top{--T-bg-gradient-position:to left top;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear-to:[10deg]", ".bg-linear-to\\:\\[10deg\\]{--T-bg-gradient-position:to 10deg;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear-to:$x", ".bg-linear-to\\:\\$x{--T-bg-gradient-position:to var(--x);background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear-to:foo-bar", "");

  assertRule("bg-linear:oklch", ".bg-linear\\:oklch{--T-bg-gradient-interp:in oklch;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:srgb", ".bg-linear\\:srgb{--T-bg-gradient-interp:in srgb;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:hsl", ".bg-linear\\:hsl{--T-bg-gradient-interp:in hsl;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:longer", ".bg-linear\\:longer{--T-bg-gradient-interp:in oklch longer hue;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:shorter", ".bg-linear\\:shorter{--T-bg-gradient-interp:in oklch shorter hue;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:increasing", ".bg-linear\\:increasing{--T-bg-gradient-interp:in oklch increasing hue;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:decreasing", ".bg-linear\\:decreasing{--T-bg-gradient-interp:in oklch decreasing hue;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:oklch-longer", ".bg-linear\\:oklch-longer{--T-bg-gradient-interp:in oklch longer hue;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:hsl-shorter", ".bg-linear\\:hsl-shorter{--T-bg-gradient-interp:in hsl shorter hue;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:srgb-linear", ".bg-linear\\:srgb-linear{--T-bg-gradient-interp:in srgb-linear;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:display-p3", ".bg-linear\\:display-p3{--T-bg-gradient-interp:in display-p3;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:rec2020", ".bg-linear\\:rec2020{--T-bg-gradient-interp:in rec2020;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:foo", "");
  assertRule("bg-linear-to:top/[in_oklch_longer_hue]", ".bg-linear-to\\:top\\/\\[in_oklch_longer_hue\\]{--T-bg-gradient-position:to top;--T-bg-gradient-interp:in oklch longer hue;background-image:linear-gradient(var(--T-bg-gradient-stops));}");

  assertRule("bg-linear:45/oklch", ".bg-linear\\:45\\/oklch{--T-bg-gradient-position:45deg;--T-bg-gradient-interp:in oklch;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:30deg/longer", ".bg-linear\\:30deg\\/longer{--T-bg-gradient-position:30deg;--T-bg-gradient-interp:in oklch longer hue;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear-to:top/longer", ".bg-linear-to\\:top\\/longer{--T-bg-gradient-position:to top;--T-bg-gradient-interp:in oklch longer hue;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear-to:right/hsl", ".bg-linear-to\\:right\\/hsl{--T-bg-gradient-position:to right;--T-bg-gradient-interp:in hsl;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:[0.5turn]/hsl-shorter", ".bg-linear\\:\\[0\\.5turn\\]\\/hsl-shorter{--T-bg-gradient-position:0.5turn;--T-bg-gradient-interp:in hsl shorter hue;background-image:linear-gradient(var(--T-bg-gradient-stops));}");

  assertRule("bg-linear:/oklch", "");
});

describe("bg-radial — every scenario", () => {
  assertRule("bg-radial", ".bg-radial{background-image:radial-gradient(var(--T-bg-gradient-stops));}");

  assertRule("bg-radial:circle", ".bg-radial\\:circle{--T-bg-gradient-shape:circle;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial:ellipse", ".bg-radial\\:ellipse{--T-bg-gradient-shape:ellipse;background-image:radial-gradient(var(--T-bg-gradient-stops));}");

  assertRule("bg-radial:closest-side", ".bg-radial\\:closest-side{--T-bg-gradient-size:closest-side;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial:closest-corner", ".bg-radial\\:closest-corner{--T-bg-gradient-size:closest-corner;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial:farthest-side", ".bg-radial\\:farthest-side{--T-bg-gradient-size:farthest-side;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial:farthest-corner", ".bg-radial\\:farthest-corner{--T-bg-gradient-size:farthest-corner;background-image:radial-gradient(var(--T-bg-gradient-stops));}");

  assertRule("bg-radial-at:center", ".bg-radial-at\\:center{--T-bg-gradient-at:at center;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial-at:top", ".bg-radial-at\\:top{--T-bg-gradient-at:at top;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial-at:bottom", ".bg-radial-at\\:bottom{--T-bg-gradient-at:at bottom;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial-at:left", ".bg-radial-at\\:left{--T-bg-gradient-at:at left;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial-at:right", ".bg-radial-at\\:right{--T-bg-gradient-at:at right;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial-at:top-left", ".bg-radial-at\\:top-left{--T-bg-gradient-at:at top left;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial-at:top-right", ".bg-radial-at\\:top-right{--T-bg-gradient-at:at top right;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial-at:bottom-left", ".bg-radial-at\\:bottom-left{--T-bg-gradient-at:at bottom left;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial-at:bottom-right", ".bg-radial-at\\:bottom-right{--T-bg-gradient-at:at bottom right;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial-at:[10px_20px]", ".bg-radial-at\\:\\[10px_20px\\]{--T-bg-gradient-at:at 10px 20px;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial-at:left-10px-top-20px", ".bg-radial-at\\:left-10px-top-20px{--T-bg-gradient-at:at left 10px top 20px;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial-at:$x", ".bg-radial-at\\:\\$x{--T-bg-gradient-at:at var(--x);background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial-at:foo-bar", "");

  assertRule("bg-radial:[circle_at_top]", ".bg-radial\\:\\[circle_at_top\\]{--T-bg-gradient-size:circle at top;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial:[ellipse_closest-side_at_center]", ".bg-radial\\:\\[ellipse_closest-side_at_center\\]{--T-bg-gradient-size:ellipse closest-side at center;background-image:radial-gradient(var(--T-bg-gradient-stops));}");

  assertRule("bg-radial:oklch", ".bg-radial\\:oklch{--T-bg-gradient-interp:in oklch;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial:hsl", ".bg-radial\\:hsl{--T-bg-gradient-interp:in hsl;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial:longer", ".bg-radial\\:longer{--T-bg-gradient-interp:in oklch longer hue;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial:hsl-shorter", ".bg-radial\\:hsl-shorter{--T-bg-gradient-interp:in hsl shorter hue;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial:srgb-linear", ".bg-radial\\:srgb-linear{--T-bg-gradient-interp:in srgb-linear;background-image:radial-gradient(var(--T-bg-gradient-stops));}");

  assertRule("bg-radial:circle/oklch", ".bg-radial\\:circle\\/oklch{--T-bg-gradient-shape:circle;--T-bg-gradient-interp:in oklch;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial:closest-side/longer", ".bg-radial\\:closest-side\\/longer{--T-bg-gradient-size:closest-side;--T-bg-gradient-interp:in oklch longer hue;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial-at:center/hsl", ".bg-radial-at\\:center\\/hsl{--T-bg-gradient-at:at center;--T-bg-gradient-interp:in hsl;background-image:radial-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-radial:[circle_at_top]/oklch", ".bg-radial\\:\\[circle_at_top\\]\\/oklch{--T-bg-gradient-size:circle at top;--T-bg-gradient-interp:in oklch;background-image:radial-gradient(var(--T-bg-gradient-stops));}");

  assertRule("bg-radial:/oklch", "");
});

describe("composability — independent component vars stack (no overwrite)", () => {
  assertRule(["bg-linear:45", "bg-linear:oklch"], ".bg-linear\\:45{--T-bg-gradient-position:45deg;background-image:linear-gradient(var(--T-bg-gradient-stops));}.bg-linear\\:oklch{--T-bg-gradient-interp:in oklch;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule(
    ["bg-radial:circle", "bg-radial:closest-side", "bg-radial-at:center"],
    ".bg-radial-at\\:center{--T-bg-gradient-at:at center;background-image:radial-gradient(var(--T-bg-gradient-stops));}.bg-radial\\:circle{--T-bg-gradient-shape:circle;background-image:radial-gradient(var(--T-bg-gradient-stops));}.bg-radial\\:closest-side{--T-bg-gradient-size:closest-side;background-image:radial-gradient(var(--T-bg-gradient-stops));}",
  );
  assertRule(["bg-conic:90", "bg-conic-at:center"], ".bg-conic-at\\:center{--T-bg-gradient-at:at center;background-image:conic-gradient(var(--T-bg-gradient-stops));}.bg-conic\\:90{--T-bg-gradient-position:from 90deg;background-image:conic-gradient(var(--T-bg-gradient-stops));}");
});

describe("bg-from — every scenario", () => {
  assertRule("bg-from:red-800", `.bg-from\\:red-800{--T-bg-gradient-from:var(--color-red-800);--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-from:slate-950", `.bg-from\\:slate-950{--T-bg-gradient-from:var(--color-slate-950);--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-from:red", `.bg-from\\:red{--T-bg-gradient-from:red;--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-from:transparent", `.bg-from\\:transparent{--T-bg-gradient-from:transparent;--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-from:current", `.bg-from\\:current{--T-bg-gradient-from:currentColor;--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-from:[#abc]", `.bg-from\\:\\[\\#abc\\]{--T-bg-gradient-from:#abc;--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-from:$x", `.bg-from\\:\\$x{--T-bg-gradient-from:var(--x);--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-from:red-800/50", `.bg-from\\:red-800\\/50{--T-bg-gradient-from:color-mix(in oklab, var(--color-red-800) 50%, transparent);--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-from:current/50", `.bg-from\\:current\\/50{--T-bg-gradient-from:color-mix(in oklab, currentColor 50%, transparent);--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-from:[#abc]/30", `.bg-from\\:\\[\\#abc\\]\\/30{--T-bg-gradient-from:color-mix(in oklab, #abc 30%, transparent);--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-from:$x/50", `.bg-from\\:\\$x\\/50{--T-bg-gradient-from:color-mix(in oklab, var(--x) 50%, transparent);--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-from:red-13", "");

  assertRule("bg-from:50%", ".bg-from\\:50\\%{--T-bg-gradient-from-position:50%;}");
  assertRule("bg-from-position:20%", ".bg-from-position\\:20\\%{--T-bg-gradient-from-position:20%;}");
});

describe("bg-via — every scenario", () => {
  assertRule("bg-via:blue-800", `.bg-via\\:blue-800{--T-bg-gradient-via:var(--color-blue-800);--T-bg-gradient-via-stops:${VIA_STOPS};--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);}`);
  assertRule("bg-via:slate-950", `.bg-via\\:slate-950{--T-bg-gradient-via:var(--color-slate-950);--T-bg-gradient-via-stops:${VIA_STOPS};--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);}`);
  assertRule("bg-via:red", `.bg-via\\:red{--T-bg-gradient-via:red;--T-bg-gradient-via-stops:${VIA_STOPS};--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);}`);
  assertRule("bg-via:transparent", `.bg-via\\:transparent{--T-bg-gradient-via:transparent;--T-bg-gradient-via-stops:${VIA_STOPS};--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);}`);
  assertRule("bg-via:current", `.bg-via\\:current{--T-bg-gradient-via:currentColor;--T-bg-gradient-via-stops:${VIA_STOPS};--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);}`);
  assertRule("bg-via:[#abc]", `.bg-via\\:\\[\\#abc\\]{--T-bg-gradient-via:#abc;--T-bg-gradient-via-stops:${VIA_STOPS};--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);}`);
  assertRule("bg-via:$x", `.bg-via\\:\\$x{--T-bg-gradient-via:var(--x);--T-bg-gradient-via-stops:${VIA_STOPS};--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);}`);
  assertRule("bg-via:blue-800/50", `.bg-via\\:blue-800\\/50{--T-bg-gradient-via:color-mix(in oklab, var(--color-blue-800) 50%, transparent);--T-bg-gradient-via-stops:${VIA_STOPS};--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);}`);
  assertRule("bg-via:$x/50", `.bg-via\\:\\$x\\/50{--T-bg-gradient-via:color-mix(in oklab, var(--x) 50%, transparent);--T-bg-gradient-via-stops:${VIA_STOPS};--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);}`);
  assertRule("bg-via:blue-99", "");

  assertRule("bg-via:50%", ".bg-via\\:50\\%{--T-bg-gradient-via-position:50%;}");
  assertRule("bg-via-position:30%", ".bg-via-position\\:30\\%{--T-bg-gradient-via-position:30%;}");
  assertRule("bg-via-position:[10px]", ".bg-via-position\\:\\[10px\\]{--T-bg-gradient-via-position:10px;}");
});

describe("bg-to — every scenario", () => {
  assertRule("bg-to:blue-800", `.bg-to\\:blue-800{--T-bg-gradient-to:var(--color-blue-800);--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-to:slate-950", `.bg-to\\:slate-950{--T-bg-gradient-to:var(--color-slate-950);--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-to:red", `.bg-to\\:red{--T-bg-gradient-to:red;--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-to:transparent", `.bg-to\\:transparent{--T-bg-gradient-to:transparent;--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-to:current", `.bg-to\\:current{--T-bg-gradient-to:currentColor;--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-to:[#abc]", `.bg-to\\:\\[\\#abc\\]{--T-bg-gradient-to:#abc;--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-to:$x", `.bg-to\\:\\$x{--T-bg-gradient-to:var(--x);--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-to:blue-800/50", `.bg-to\\:blue-800\\/50{--T-bg-gradient-to:color-mix(in oklab, var(--color-blue-800) 50%, transparent);--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-to:$x/50", `.bg-to\\:\\$x\\/50{--T-bg-gradient-to:color-mix(in oklab, var(--x) 50%, transparent);--T-bg-gradient-stops:${STOPS};}`);
  assertRule("bg-to:blue-99", "");

  assertRule("bg-to:50%", ".bg-to\\:50\\%{--T-bg-gradient-to-position:50%;}");
  assertRule("bg-to-position:80%", ".bg-to-position\\:80\\%{--T-bg-gradient-to-position:80%;}");
  assertRule("bg-to-position:[10px]", ".bg-to-position\\:\\[10px\\]{--T-bg-gradient-to-position:10px;}");
});

describe("bg-from-position — every scenario", () => {
  assertRule("bg-from-position:20%", ".bg-from-position\\:20\\%{--T-bg-gradient-from-position:20%;}");
  assertRule("bg-from-position:0%", ".bg-from-position\\:0\\%{--T-bg-gradient-from-position:0%;}");
  assertRule("bg-from-position:100%", ".bg-from-position\\:100\\%{--T-bg-gradient-from-position:100%;}");
  assertRule("bg-from-position:20", ".bg-from-position\\:20{--T-bg-gradient-from-position:20%;}");
  assertRule("bg-from-position:-10%", ".bg-from-position\\:-10\\%{--T-bg-gradient-from-position:-10%;}");
  assertRule("bg-from-position:[10px]", ".bg-from-position\\:\\[10px\\]{--T-bg-gradient-from-position:10px;}");
  assertRule("bg-from-position:[2rem]", ".bg-from-position\\:\\[2rem\\]{--T-bg-gradient-from-position:2rem;}");
  assertRule("bg-from-position:[calc(50%-1rem)]", ".bg-from-position\\:\\[calc\\(50\\%-1rem\\)\\]{--T-bg-gradient-from-position:calc(50% - 1rem);}");
  assertRule("bg-from-position:$x", ".bg-from-position\\:\\$x{--T-bg-gradient-from-position:var(--x);}");
});

describe("bg-via-position — every scenario", () => {
  assertRule("bg-via-position:50%", ".bg-via-position\\:50\\%{--T-bg-gradient-via-position:50%;}");
  assertRule("bg-via-position:0%", ".bg-via-position\\:0\\%{--T-bg-gradient-via-position:0%;}");
  assertRule("bg-via-position:100%", ".bg-via-position\\:100\\%{--T-bg-gradient-via-position:100%;}");
  assertRule("bg-via-position:30", ".bg-via-position\\:30{--T-bg-gradient-via-position:30%;}");
  assertRule("bg-via-position:-10%", ".bg-via-position\\:-10\\%{--T-bg-gradient-via-position:-10%;}");
  assertRule("bg-via-position:[10px]", ".bg-via-position\\:\\[10px\\]{--T-bg-gradient-via-position:10px;}");
  assertRule("bg-via-position:[calc(50%-1rem)]", ".bg-via-position\\:\\[calc\\(50\\%-1rem\\)\\]{--T-bg-gradient-via-position:calc(50% - 1rem);}");
  assertRule("bg-via-position:$x", ".bg-via-position\\:\\$x{--T-bg-gradient-via-position:var(--x);}");
});

describe("bg-to-position — every scenario", () => {
  assertRule("bg-to-position:80%", ".bg-to-position\\:80\\%{--T-bg-gradient-to-position:80%;}");
  assertRule("bg-to-position:0%", ".bg-to-position\\:0\\%{--T-bg-gradient-to-position:0%;}");
  assertRule("bg-to-position:100%", ".bg-to-position\\:100\\%{--T-bg-gradient-to-position:100%;}");
  assertRule("bg-to-position:90", ".bg-to-position\\:90{--T-bg-gradient-to-position:90%;}");
  assertRule("bg-to-position:-10%", ".bg-to-position\\:-10\\%{--T-bg-gradient-to-position:-10%;}");
  assertRule("bg-to-position:[10px]", ".bg-to-position\\:\\[10px\\]{--T-bg-gradient-to-position:10px;}");
  assertRule("bg-to-position:[calc(50%-1rem)]", ".bg-to-position\\:\\[calc\\(50\\%-1rem\\)\\]{--T-bg-gradient-to-position:calc(50% - 1rem);}");
  assertRule("bg-to-position:$x", ".bg-to-position\\:\\$x{--T-bg-gradient-to-position:var(--x);}");
});

describe("merge behavior", () => {
  assertMerge(["bg-color:red-500", "bg-color:blue-500"], "bg-color:blue-500");
  assertMerge(["bg-position:center", "bg-position:top-left"], "bg-position:top-left");
  assertMerge(["bg-origin:border", "bg-origin:content"], "bg-origin:content");
  assertMerge(["bg-clip:border", "bg-clip:text"], "bg-clip:text");
  assertMerge(["bg-repeat:repeat", "bg-repeat:no-repeat"], "bg-repeat:no-repeat");
  assertMerge(["bg-image:none", "bg-image:[url(x.png)]"], "bg-image:[url(x.png)]");
  assertMerge(["bg-attachment:scroll", "bg-attachment:fixed"], "bg-attachment:fixed");
  assertMerge(["bg-size:cover", "bg-size:contain"], "bg-size:contain");

  assertMerge(["bg-conic:45deg", "bg-conic:90deg"], "bg-conic:90deg");
  assertMerge(["bg-conic:45deg", "bg-conic:oklch"], "bg-conic:45deg bg-conic:oklch");
  assertMerge(["bg-conic-at:center", "bg-conic-at:top"], "bg-conic-at:top");
  assertMerge(["bg-linear:45", "bg-linear:90"], "bg-linear:90");
  assertMerge(["bg-linear:45", "bg-linear:oklch"], "bg-linear:45 bg-linear:oklch");
  assertMerge(["bg-linear-to:top", "bg-linear-to:right"], "bg-linear-to:right");
  assertMerge(["bg-radial:closest-side", "bg-radial:farthest-side"], "bg-radial:farthest-side");
  assertMerge(["bg-radial:circle", "bg-radial:closest-side", "bg-radial-at:center"], "bg-radial:circle bg-radial:closest-side bg-radial-at:center");
  assertMerge(["bg-linear:45", "bg-radial:circle"], "bg-radial:circle");
  assertMerge(["bg-linear:45!", "bg-radial:circle"], "bg-linear:45!");
  assertMerge(["bg-image:none", "bg-linear:45"], "bg-linear:45");
  assertMerge(["bg-linear:45", "bg-image:none"], "bg-image:none");
  assertMerge(["bg-linear:45!", "bg-image:none"], "bg-linear:45!");
  assertMerge(["bg-radial-at:center", "bg-radial-at:top-left"], "bg-radial-at:top-left");
  assertMerge(["bg-from:red-800", "bg-from:blue-800"], "bg-from:blue-800");
  assertMerge(["bg-from:red-800", "bg-from:50%"], "bg-from:red-800 bg-from:50%");
  assertMerge(["bg-via:red-800", "bg-via:blue-800"], "bg-via:blue-800");
  assertMerge(["bg-via:red-800", "bg-via:50%"], "bg-via:red-800 bg-via:50%");
  assertMerge(["bg-to:red-800", "bg-to:blue-800"], "bg-to:blue-800");
  assertMerge(["bg-to:red-800", "bg-to:50%"], "bg-to:red-800 bg-to:50%");
  assertMerge(["bg-from-position:20%", "bg-from-position:40%"], "bg-from-position:40%");
  assertMerge(["bg-from:40%", "bg-from-position:50%"], "bg-from-position:50%");
  assertMerge(["bg-via-position:30%", "bg-via-position:50%"], "bg-via-position:50%");
  assertMerge(["bg-to-position:80%", "bg-to-position:90%"], "bg-to-position:90%");

  assertMerge(["bg-color:red-500!", "bg-color:blue-500"], "bg-color:red-500!");
  assertMerge(["bg-color:red-500@hover", "bg-color:blue-500"], "bg-color:red-500@hover bg-color:blue-500");
  assertMerge(["bg-color:red-500@hover", "bg-color:blue-500@hover"], "bg-color:blue-500@hover");
  assertMerge(["bg-linear:45", "bg-from:red-800", "bg-to:blue-800"], "bg-linear:45 bg-from:red-800 bg-to:blue-800");
});
