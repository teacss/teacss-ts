import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("font", () => {
  // font-style / family / weight (theme vars)
  assertRule("font:italic", ".font\\:italic{font-style:italic;}");
  assertRule("font:sans", ".font\\:sans{font-family:var(--font-family-sans);}");
  assertRule("font:mono", ".font\\:mono{font-family:var(--font-family-mono);}");
  assertRule("font:medium", ".font\\:medium{font-weight:var(--font-weight-medium);}");
  assertRule("font:bold", ".font\\:bold{font-weight:var(--font-weight-bold);}");
  // font:<size> shorthand
  assertRule("font:3x", ".font\\:3x{font-size:var(--font-size-3x);}");
  assertRule("font:[20px]", ".font\\:\\[20px\\]{font-size:20px;}");
  // explicit
  assertRule("font-size:3x", ".font-size\\:3x{font-size:var(--font-size-3x);}");
  assertRule("font-weight:600", ".font-weight\\:600{font-weight:600;}");
  assertRule("font-family:[Inter]", ".font-family\\:\\[Inter\\]{font-family:Inter;}");
});

describe("font-size (font-size / font)", () => {
  // theme scale + arbitrary length + css-var, via both prefixes
  assertRule("font-size:3x", ".font-size\\:3x{font-size:var(--font-size-3x);}");
  assertRule("font:3x", ".font\\:3x{font-size:var(--font-size-3x);}");
  assertRule("font-size:[20px]", ".font-size\\:\\[20px\\]{font-size:20px;}");
  assertRule("font-size:$x", ".font-size\\:\\$x{font-size:var(--x);}");
  // W3C <absolute-size> / <relative-size> keywords
  assertRule("font-size:xx-small", ".font-size\\:xx-small{font-size:xx-small;}");
  assertRule("font-size:x-small", ".font-size\\:x-small{font-size:x-small;}");
  assertRule("font-size:small", ".font-size\\:small{font-size:small;}");
  assertRule("font-size:medium", ".font-size\\:medium{font-size:medium;}");
  assertRule("font-size:large", ".font-size\\:large{font-size:large;}");
  assertRule("font-size:x-large", ".font-size\\:x-large{font-size:x-large;}");
  assertRule("font-size:xx-large", ".font-size\\:xx-large{font-size:xx-large;}");
  assertRule("font-size:xxx-large", ".font-size\\:xxx-large{font-size:xxx-large;}");
  assertRule("font-size:larger", ".font-size\\:larger{font-size:larger;}");
  assertRule("font-size:smaller", ".font-size\\:smaller{font-size:smaller;}");
  assertRule("font:large", ".font\\:large{font-size:large;}"); // keyword via the font shorthand
  // `font:medium` stays font-weight (static enum wins over the size keyword)
  assertRule("font:medium", ".font\\:medium{font-weight:var(--font-weight-medium);}");
  // global keywords
  assertRule("font-size:inherit", ".font-size\\:inherit{font-size:inherit;}");
  assertRule("font-size:initial", ".font-size\\:initial{font-size:initial;}");
  assertRule("font-size:revert", ".font-size\\:revert{font-size:revert;}");
  assertRule("font-size:revert-layer", ".font-size\\:revert-layer{font-size:revert-layer;}");
  assertRule("font-size:unset", ".font-size\\:unset{font-size:unset;}");
});

describe("text align / transform / wrap / overflow / orientation", () => {
  assertRule("text:center", ".text\\:center{text-align:center;}");
  assertRule("text:left", ".text\\:left{text-align:left;}");
  assertRule("text:uppercase", ".text\\:uppercase{text-transform:uppercase;}");
  assertRule("text:normalcase", ".text\\:normalcase{text-transform:none;}");
  assertRule("text:nowrap", ".text\\:nowrap{text-wrap:nowrap;}");
  assertRule("text:balance", ".text\\:balance{text-wrap:balance;}");
  assertRule("text:ellipsis", ".text\\:ellipsis{text-overflow:ellipsis;}");
  assertRule("text:truncate", ".text\\:truncate{text-overflow:ellipsis;}");
  assertRule("text:mixed", ".text\\:mixed{text-orientation:mixed;}");
});

describe("text color", () => {
  assertRule("text:red-09", ".text\\:red-09{color:var(--color-red-09);}");
  assertRule("text:current", ".text\\:current{color:currentColor;}");
  assertRule("text:[#abc]", ".text\\:\\[\\#abc\\]{color:#abc;}");
  assertRule("text:blue-09/50", ".text\\:blue-09\\/50{color:color-mix(in oklab, var(--color-blue-09) 50%, transparent);}");
});

describe("text decoration", () => {
  assertRule("decoration:underline", ".decoration\\:underline{text-decoration-line:underline;}");
  assertRule("decoration:strikeline", ".decoration\\:strikeline{text-decoration-line:line-through;}");
  assertRule("decoration:wavy", ".decoration\\:wavy{text-decoration-style:wavy;}");
  assertRule("decoration:from-font", ".decoration\\:from-font{text-decoration-thickness:from-font;}");
  assertRule("decoration:red-09", ".decoration\\:red-09{text-decoration-color:var(--color-red-09);}");
  assertRule("decoration-thickness:2", ".decoration-thickness\\:2{text-decoration-thickness:2px;}");
  assertRule("underline-offset:2", ".underline-offset\\:2{text-underline-offset:2px;}");
});

describe("line / leading", () => {
  assertRule("leading:tight", ".leading\\:tight{line-height:var(--line-height-tight);}");
  assertRule("leading:none", ".leading\\:none{line-height:1;}");
  assertRule("leading:1x", ".leading\\:1x{line-height:var(--line-height-1x);}");
  assertRule("leading:[1.4]", ".leading\\:\\[1\\.4\\]{line-height:1.4;}");
  assertRule("line-clamp:3", ".line-clamp\\:3{-webkit-line-clamp:3;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-clamp:none", ".line-clamp\\:none{-webkit-line-clamp:unset;overflow:visible;display:block;-webkit-box-orient:horizontal;}");
});

describe("list", () => {
  assertRule("list:inside", ".list\\:inside{list-style-position:inside;}");
  assertRule("list-type:disc", ".list-type\\:disc{list-style-type:disc;}");
  assertRule("list-type:zero", ".list-type\\:zero{list-style-type:decimal-leading-zero;}");
  assertRule("list-image:[url(x.png)]", ".list-image\\:\\[url\\(x\\.png\\)\\]{list-style-image:url(x.png);}");
});

describe("spacing / wrapping / misc", () => {
  assertRule("tracking:normal", ".tracking\\:normal{letter-spacing:var(--letter-spacing-normal);}");
  assertRule("tracking:widest", ".tracking\\:widest{letter-spacing:var(--letter-spacing-widest);}");
  assertRule("word-spacing:1x", ".word-spacing\\:1x{word-spacing:var(--word-spacing-1x);}");
  assertRule("word-break:all", ".word-break\\:all{word-break:break-all;}");
  assertRule("white-space:nowrap", ".white-space\\:nowrap{white-space:nowrap;}");
  assertRule("align:middle", ".align\\:middle{vertical-align:middle;}");
  assertRule("writing-mode:vertical-rl", ".writing-mode\\:vertical-rl{writing-mode:vertical-rl;}");
  assertRule("hyphens:auto", ".hyphens\\:auto{hyphens:auto;}");
  assertRule("content-visibility:auto", ".content-visibility\\:auto{content-visibility:auto;}");
  assertRule("text-indent:4", ".text-indent\\:4{text-indent:1rem;}");
  assertRule("tab:4", ".tab\\:4{tab-size:4;}");
  // CSS content property (arbitrary value) — `content:` no longer collides with align-content
  assertRule("content:[attr(data-x)]", ".content\\:\\[attr\\(data-x\\)\\]{content:attr(data-x);}");
  // overflow-wrap + font-feature-settings
  assertRule("wrap:normal", ".wrap\\:normal{overflow-wrap:normal;}");
  assertRule("wrap:break", ".wrap\\:break{overflow-wrap:break-word;}");
  assertRule("wrap:anywhere", ".wrap\\:anywhere{overflow-wrap:anywhere;}");
  assertRule("font-feature:[liga]", ".font-feature\\:\\[liga\\]{font-feature-settings:liga;}");
});

describe("W3C: global keywords + values", () => {
  assertRule("white-space:inherit", ".white-space\\:inherit{white-space:inherit;}");
  assertRule("hyphens:inherit", ".hyphens\\:inherit{hyphens:inherit;}");
  assertRule("vertical-align:inherit", ".vertical-align\\:inherit{vertical-align:inherit;}");
  assertRule("align:inherit", ".align\\:inherit{vertical-align:inherit;}");
  assertRule("writing-mode:inherit", ".writing-mode\\:inherit{writing-mode:inherit;}");
  assertRule("list:inherit", ".list\\:inherit{list-style-position:inherit;}");
  assertRule("list-type:inherit", ".list-type\\:inherit{list-style-type:inherit;}");
  assertRule("font-stretch:inherit", ".font-stretch\\:inherit{font-stretch:inherit;}");
  // CSS Text L4 keyword values (via the `text:` prefix)
  assertRule("text:justify-all", ".text\\:justify-all{text-align:justify-all;}");
  assertRule("text:full-width", ".text\\:full-width{text-transform:full-width;}");
  assertRule("text:stable", ".text\\:stable{text-wrap:stable;}");
});
