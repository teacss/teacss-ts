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

describe("font-size", () => {
  // theme scale + css-var
  assertRule("font-size:3x", ".font-size\\:3x{font-size:var(--font-size-3x);}");
  assertRule("font-size:$x", ".font-size\\:\\$x{font-size:var(--x);}");
  // bare <length-percentage> (units pass through; bare number → rem scale)
  assertRule("font-size:20px", ".font-size\\:20px{font-size:20px;}");
  assertRule("font-size:2rem", ".font-size\\:2rem{font-size:2rem;}");
  assertRule("font-size:1.5em", ".font-size\\:1\\.5em{font-size:1.5em;}");
  assertRule("font-size:50%", ".font-size\\:50\\%{font-size:50%;}");
  // arbitrary
  assertRule("font-size:[20px]", ".font-size\\:\\[20px\\]{font-size:20px;}");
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
  // global keywords
  assertRule("font-size:inherit", ".font-size\\:inherit{font-size:inherit;}");
  assertRule("font-size:initial", ".font-size\\:initial{font-size:initial;}");
  assertRule("font-size:revert", ".font-size\\:revert{font-size:revert;}");
  assertRule("font-size:revert-layer", ".font-size\\:revert-layer{font-size:revert-layer;}");
  assertRule("font-size:unset", ".font-size\\:unset{font-size:unset;}");
});

describe("font-weight", () => {
  // theme weight keys (resolve to vars, like font-size theme keys)
  assertRule("font-weight:thin", ".font-weight\\:thin{font-weight:var(--font-weight-thin);}");
  assertRule("font-weight:light", ".font-weight\\:light{font-weight:var(--font-weight-light);}");
  assertRule("font-weight:regular", ".font-weight\\:regular{font-weight:var(--font-weight-regular);}");
  assertRule("font-weight:medium", ".font-weight\\:medium{font-weight:var(--font-weight-medium);}");
  assertRule("font-weight:bold", ".font-weight\\:bold{font-weight:var(--font-weight-bold);}");
  // W3C keywords (non-theme) pass through verbatim
  assertRule("font-weight:normal", ".font-weight\\:normal{font-weight:normal;}");
  assertRule("font-weight:bolder", ".font-weight\\:bolder{font-weight:bolder;}");
  assertRule("font-weight:lighter", ".font-weight\\:lighter{font-weight:lighter;}");
  // <number> + arbitrary + css-var
  assertRule("font-weight:600", ".font-weight\\:600{font-weight:600;}");
  assertRule("font-weight:[350]", ".font-weight\\:\\[350\\]{font-weight:350;}");
  assertRule("font-weight:$x", ".font-weight\\:\\$x{font-weight:var(--x);}");
  // global keywords
  assertRule("font-weight:inherit", ".font-weight\\:inherit{font-weight:inherit;}");
  assertRule("font-weight:initial", ".font-weight\\:initial{font-weight:initial;}");
  assertRule("font-weight:revert", ".font-weight\\:revert{font-weight:revert;}");
  assertRule("font-weight:revert-layer", ".font-weight\\:revert-layer{font-weight:revert-layer;}");
  assertRule("font-weight:unset", ".font-weight\\:unset{font-weight:unset;}");
});

describe("font-family", () => {
  // theme family keys (resolve to vars)
  assertRule("font-family:sans", ".font-family\\:sans{font-family:var(--font-family-sans);}");
  assertRule("font-family:serif", ".font-family\\:serif{font-family:var(--font-family-serif);}");
  assertRule("font-family:mono", ".font-family\\:mono{font-family:var(--font-family-mono);}");
  // W3C <generic-family> keywords (non-theme) pass through verbatim
  assertRule("font-family:sans-serif", ".font-family\\:sans-serif{font-family:sans-serif;}");
  assertRule("font-family:monospace", ".font-family\\:monospace{font-family:monospace;}");
  assertRule("font-family:cursive", ".font-family\\:cursive{font-family:cursive;}");
  assertRule("font-family:fantasy", ".font-family\\:fantasy{font-family:fantasy;}");
  assertRule("font-family:system-ui", ".font-family\\:system-ui{font-family:system-ui;}");
  assertRule("font-family:ui-serif", ".font-family\\:ui-serif{font-family:ui-serif;}");
  assertRule("font-family:ui-sans-serif", ".font-family\\:ui-sans-serif{font-family:ui-sans-serif;}");
  assertRule("font-family:ui-monospace", ".font-family\\:ui-monospace{font-family:ui-monospace;}");
  assertRule("font-family:ui-rounded", ".font-family\\:ui-rounded{font-family:ui-rounded;}");
  assertRule("font-family:emoji", ".font-family\\:emoji{font-family:emoji;}");
  assertRule("font-family:math", ".font-family\\:math{font-family:math;}");
  assertRule("font-family:fangsong", ".font-family\\:fangsong{font-family:fangsong;}");
  // custom family-name via arbitrary + css-var
  assertRule("font-family:[Inter]", ".font-family\\:\\[Inter\\]{font-family:Inter;}");
  assertRule("font-family:$x", ".font-family\\:\\$x{font-family:var(--x);}");
  // global keywords
  assertRule("font-family:inherit", ".font-family\\:inherit{font-family:inherit;}");
  assertRule("font-family:initial", ".font-family\\:initial{font-family:initial;}");
  assertRule("font-family:revert", ".font-family\\:revert{font-family:revert;}");
  assertRule("font-family:revert-layer", ".font-family\\:revert-layer{font-family:revert-layer;}");
  assertRule("font-family:unset", ".font-family\\:unset{font-family:unset;}");
});

describe("font-style", () => {
  // W3C: normal | italic | oblique <angle>?
  assertRule("font-style:normal", ".font-style\\:normal{font-style:normal;}");
  assertRule("font-style:italic", ".font-style\\:italic{font-style:italic;}");
  assertRule("font-style:oblique", ".font-style\\:oblique{font-style:oblique;}");
  assertRule("font-style:[oblique_14deg]", ".font-style\\:\\[oblique_14deg\\]{font-style:oblique 14deg;}"); // oblique <angle> via arbitrary
  assertRule("font-style:$x", ".font-style\\:\\$x{font-style:var(--x);}");
  // global keywords
  assertRule("font-style:inherit", ".font-style\\:inherit{font-style:inherit;}");
  assertRule("font-style:initial", ".font-style\\:initial{font-style:initial;}");
  assertRule("font-style:revert", ".font-style\\:revert{font-style:revert;}");
  assertRule("font-style:revert-layer", ".font-style\\:revert-layer{font-style:revert-layer;}");
  assertRule("font-style:unset", ".font-style\\:unset{font-style:unset;}");
});

describe("font-stretch", () => {
  // W3C: normal | <percentage> | *-condensed | *-expanded
  assertRule("font-stretch:normal", ".font-stretch\\:normal{font-stretch:normal;}");
  assertRule("font-stretch:ultra-condensed", ".font-stretch\\:ultra-condensed{font-stretch:ultra-condensed;}");
  assertRule("font-stretch:extra-condensed", ".font-stretch\\:extra-condensed{font-stretch:extra-condensed;}");
  assertRule("font-stretch:condensed", ".font-stretch\\:condensed{font-stretch:condensed;}");
  assertRule("font-stretch:semi-condensed", ".font-stretch\\:semi-condensed{font-stretch:semi-condensed;}");
  assertRule("font-stretch:semi-expanded", ".font-stretch\\:semi-expanded{font-stretch:semi-expanded;}");
  assertRule("font-stretch:expanded", ".font-stretch\\:expanded{font-stretch:expanded;}");
  assertRule("font-stretch:extra-expanded", ".font-stretch\\:extra-expanded{font-stretch:extra-expanded;}");
  assertRule("font-stretch:ultra-expanded", ".font-stretch\\:ultra-expanded{font-stretch:ultra-expanded;}");
  assertRule("font-stretch:[75%]", ".font-stretch\\:\\[75\\%\\]{font-stretch:75%;}"); // <percentage> via arbitrary
  assertRule("font-stretch:$x", ".font-stretch\\:\\$x{font-stretch:var(--x);}");
  assertRule("font-stretch:inherit", ".font-stretch\\:inherit{font-stretch:inherit;}");
  assertRule("font-stretch:unset", ".font-stretch\\:unset{font-stretch:unset;}");
});

describe("font-variant-numeric", () => {
  // teasim `-nums` naming: normal-nums→normal, ordinal-nums→ordinal, rest as-is
  assertRule("font-variant-numeric:normal-nums", ".font-variant-numeric\\:normal-nums{font-variant-numeric:normal;}");
  assertRule("font-variant-numeric:ordinal-nums", ".font-variant-numeric\\:ordinal-nums{font-variant-numeric:ordinal;}");
  assertRule("font-variant-numeric:slashed-zero", ".font-variant-numeric\\:slashed-zero{font-variant-numeric:slashed-zero;}");
  assertRule("font-variant-numeric:lining-nums", ".font-variant-numeric\\:lining-nums{font-variant-numeric:lining-nums;}");
  assertRule("font-variant-numeric:oldstyle-nums", ".font-variant-numeric\\:oldstyle-nums{font-variant-numeric:oldstyle-nums;}");
  assertRule("font-variant-numeric:proportional-nums", ".font-variant-numeric\\:proportional-nums{font-variant-numeric:proportional-nums;}");
  assertRule("font-variant-numeric:tabular-nums", ".font-variant-numeric\\:tabular-nums{font-variant-numeric:tabular-nums;}");
  assertRule("font-variant-numeric:diagonal-fractions", ".font-variant-numeric\\:diagonal-fractions{font-variant-numeric:diagonal-fractions;}");
  assertRule("font-variant-numeric:stacked-fractions", ".font-variant-numeric\\:stacked-fractions{font-variant-numeric:stacked-fractions;}");
  assertRule("font-variant-numeric:[lining-nums_tabular-nums]", ".font-variant-numeric\\:\\[lining-nums_tabular-nums\\]{font-variant-numeric:lining-nums tabular-nums;}"); // combination via arbitrary
  assertRule("font-variant-numeric:$x", ".font-variant-numeric\\:\\$x{font-variant-numeric:var(--x);}");
  assertRule("font-variant-numeric:inherit", ".font-variant-numeric\\:inherit{font-variant-numeric:inherit;}");
  assertRule("font-variant-numeric:unset", ".font-variant-numeric\\:unset{font-variant-numeric:unset;}");
  // bare mode — value as a prefix-less class (globals excluded)
  assertRule("normal-nums", ".normal-nums{font-variant-numeric:normal;}");
  assertRule("ordinal-nums", ".ordinal-nums{font-variant-numeric:ordinal;}");
  assertRule("slashed-zero", ".slashed-zero{font-variant-numeric:slashed-zero;}");
  assertRule("lining-nums", ".lining-nums{font-variant-numeric:lining-nums;}");
  assertRule("oldstyle-nums", ".oldstyle-nums{font-variant-numeric:oldstyle-nums;}");
  assertRule("proportional-nums", ".proportional-nums{font-variant-numeric:proportional-nums;}");
  assertRule("tabular-nums", ".tabular-nums{font-variant-numeric:tabular-nums;}");
  assertRule("diagonal-fractions", ".diagonal-fractions{font-variant-numeric:diagonal-fractions;}");
  assertRule("stacked-fractions", ".stacked-fractions{font-variant-numeric:stacked-fractions;}");
});

describe("font-feature-settings (font-feature-settings / font-feature)", () => {
  // W3C: normal | <feature-tag-value>#. `normal` keyword, both prefixes
  assertRule("font-feature:normal", ".font-feature\\:normal{font-feature-settings:normal;}");
  assertRule("font-feature-settings:normal", ".font-feature-settings\\:normal{font-feature-settings:normal;}");
  // feature-tag list via css-var (quoted tags can't be written inline in `[…]`)
  assertRule("font-feature:$x", ".font-feature\\:\\$x{font-feature-settings:var(--x);}");
  assertRule("font-feature-settings:$x", ".font-feature-settings\\:\\$x{font-feature-settings:var(--x);}");
  // global keywords
  assertRule("font-feature:inherit", ".font-feature\\:inherit{font-feature-settings:inherit;}");
  assertRule("font-feature-settings:inherit", ".font-feature-settings\\:inherit{font-feature-settings:inherit;}");
  assertRule("font-feature-settings:initial", ".font-feature-settings\\:initial{font-feature-settings:initial;}");
  assertRule("font-feature-settings:revert", ".font-feature-settings\\:revert{font-feature-settings:revert;}");
  assertRule("font-feature-settings:revert-layer", ".font-feature-settings\\:revert-layer{font-feature-settings:revert-layer;}");
  assertRule("font-feature-settings:unset", ".font-feature-settings\\:unset{font-feature-settings:unset;}");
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
  // CSS Text L4 keyword values (via the `text:` prefix)
  assertRule("text:justify-all", ".text\\:justify-all{text-align:justify-all;}");
  assertRule("text:full-width", ".text\\:full-width{text-transform:full-width;}");
  assertRule("text:stable", ".text\\:stable{text-wrap:stable;}");
});
