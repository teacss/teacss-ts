import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("font: shorthand removed (use the longhands)", () => {
  assertRule("font:italic", "");
  assertRule("font:sans", "");
  assertRule("font:medium", "");
  assertRule("font:bold", "");
  assertRule("font:3x", "");
  assertRule("font:[20px]", "");
  // the longhands are the only way in
  assertRule("font-style:italic", ".font-style\\:italic{font-style:italic;}");
  assertRule("font-family:sans", ".font-family\\:sans{font-family:var(--font-family-sans);}");
  assertRule("font-size:3x", ".font-size\\:3x{font-size:var(--font-size-3x);}");
  assertRule("font-weight:600", ".font-weight\\:600{font-weight:600;}");
});

describe("font-size (font-size / fsz)", () => {
  // `fsz:` abbrev
  assertRule("fsz:3x", ".fsz\\:3x{font-size:var(--font-size-3x);}");
  assertRule("fsz:[14px]", ".fsz\\:\\[14px\\]{font-size:14px;}");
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

describe("font-weight (font-weight / fwt)", () => {
  // `fwt:` abbrev
  assertRule("fwt:6x", ".fwt\\:6x{font-weight:var(--font-weight-6x);}");
  assertRule("fwt:bold", ".fwt\\:bold{font-weight:bold;}");
  // theme weight scale 1x–9x (resolve to vars, like font-size)
  assertRule("font-weight:1x", ".font-weight\\:1x{font-weight:var(--font-weight-1x);}");
  assertRule("font-weight:5x", ".font-weight\\:5x{font-weight:var(--font-weight-5x);}");
  assertRule("font-weight:9x", ".font-weight\\:9x{font-weight:var(--font-weight-9x);}");
  // W3C keywords pass through verbatim — no longer shadowed by a theme `bold`/`normal` key
  assertRule("font-weight:normal", ".font-weight\\:normal{font-weight:normal;}");
  assertRule("font-weight:bold", ".font-weight\\:bold{font-weight:bold;}");
  assertRule("font-weight:bolder", ".font-weight\\:bolder{font-weight:bolder;}");
  assertRule("font-weight:lighter", ".font-weight\\:lighter{font-weight:lighter;}");
  // <number> + arbitrary + css-var
  assertRule("font-weight:600", ".font-weight\\:600{font-weight:600;}");
  assertRule("font-weight:[350]", ".font-weight\\:\\[350\\]{font-weight:350;}");
  assertRule("font-weight:$x", ".font-weight\\:\\$x{font-weight:var(--x);}");
  // old named theme keys removed (use 1x–9x or a number)
  assertRule("font-weight:thin", "");
  assertRule("font-weight:medium", "");
  // global keywords
  assertRule("font-weight:inherit", ".font-weight\\:inherit{font-weight:inherit;}");
  assertRule("font-weight:initial", ".font-weight\\:initial{font-weight:initial;}");
  assertRule("font-weight:revert", ".font-weight\\:revert{font-weight:revert;}");
  assertRule("font-weight:revert-layer", ".font-weight\\:revert-layer{font-weight:revert-layer;}");
  assertRule("font-weight:unset", ".font-weight\\:unset{font-weight:unset;}");
});

describe("font-family (font-family / ffm)", () => {
  // `ffm:` abbrev
  assertRule("ffm:sans", ".ffm\\:sans{font-family:var(--font-family-sans);}");
  assertRule("ffm:serif", ".ffm\\:serif{font-family:serif;}");
  // theme family keys (resolve to vars); `classic` is the serif stack (renamed to free up W3C `serif`)
  assertRule("font-family:sans", ".font-family\\:sans{font-family:var(--font-family-sans);}");
  assertRule("font-family:classic", ".font-family\\:classic{font-family:var(--font-family-classic);}");
  assertRule("font-family:mono", ".font-family\\:mono{font-family:var(--font-family-mono);}");
  // W3C <generic-family> keywords (non-theme) pass through verbatim — `serif` is no longer shadowed
  assertRule("font-family:serif", ".font-family\\:serif{font-family:serif;}");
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

describe("font-style (font-style / fsy)", () => {
  // `fsy:` abbrev
  assertRule("fsy:italic", ".fsy\\:italic{font-style:italic;}");
  assertRule("fsy:normal", ".fsy\\:normal{font-style:normal;}");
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

describe("font-variant-numeric (font-variant-numeric / font-numeric / fvn)", () => {
  // `fvn:` abbrev
  assertRule("fvn:tabular-nums", ".fvn\\:tabular-nums{font-variant-numeric:tabular-nums;}");
  assertRule("fvn:[lining-nums_tabular-nums]", ".fvn\\:\\[lining-nums_tabular-nums\\]{font-variant-numeric:lining-nums tabular-nums;}");
  // `-nums` naming: normal-nums→normal, ordinal-nums→ordinal, rest as-is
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
  // `font-numeric:` abbreviation (alias of font-variant-numeric:)
  assertRule("font-numeric:tabular-nums", ".font-numeric\\:tabular-nums{font-variant-numeric:tabular-nums;}");
  assertRule("font-numeric:ordinal-nums", ".font-numeric\\:ordinal-nums{font-variant-numeric:ordinal;}");
  assertRule("font-numeric:slashed-zero", ".font-numeric\\:slashed-zero{font-variant-numeric:slashed-zero;}");
  assertRule("font-numeric:[lining-nums_tabular-nums]", ".font-numeric\\:\\[lining-nums_tabular-nums\\]{font-variant-numeric:lining-nums tabular-nums;}");
  assertRule("font-numeric:inherit", ".font-numeric\\:inherit{font-variant-numeric:inherit;}");
});

describe("font-feature-settings (font-feature-settings / font-feature / ffs)", () => {
  // W3C: normal | <feature-tag-value>#. `normal` keyword, all prefixes
  assertRule("ffs:normal", ".ffs\\:normal{font-feature-settings:normal;}");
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

describe("font-smoothing (font-smoothing / fsm)", () => {
  // `fsm:` abbrev
  assertRule("fsm:antialiased", ".fsm\\:antialiased{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;}");
  // no standard property — emits the vendor-prefixed pair
  assertRule("font-smoothing:antialiased", ".font-smoothing\\:antialiased{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;}");
  assertRule("font-smoothing:subpixel-antialiased", ".font-smoothing\\:subpixel-antialiased{-webkit-font-smoothing:auto;-moz-osx-font-smoothing:auto;}");
  // global keywords must NOT emit a bogus standard `font-smoothing` property
  assertRule("font-smoothing:inherit", "");
  assertRule("font-smoothing:initial", "");
});

describe("font-synthesis (font-synthesis / fsn)", () => {
  // `fsn:` abbrev
  assertRule("fsn:none", ".fsn\\:none{font-synthesis:none;}");
  assertRule("fsn:[weight_style]", ".fsn\\:\\[weight_style\\]{font-synthesis:weight style;}");
  // W3C: none | [ weight || style || small-caps || position ]
  assertRule("font-synthesis:none", ".font-synthesis\\:none{font-synthesis:none;}");
  assertRule("font-synthesis:weight", ".font-synthesis\\:weight{font-synthesis:weight;}");
  assertRule("font-synthesis:style", ".font-synthesis\\:style{font-synthesis:style;}");
  assertRule("font-synthesis:small-caps", ".font-synthesis\\:small-caps{font-synthesis:small-caps;}");
  assertRule("font-synthesis:position", ".font-synthesis\\:position{font-synthesis:position;}");
  assertRule("font-synthesis:[weight_style]", ".font-synthesis\\:\\[weight_style\\]{font-synthesis:weight style;}"); // combination via arbitrary
  assertRule("font-synthesis:$x", ".font-synthesis\\:\\$x{font-synthesis:var(--x);}");
  assertRule("font-synthesis:inherit", ".font-synthesis\\:inherit{font-synthesis:inherit;}");
  assertRule("font-synthesis:unset", ".font-synthesis\\:unset{font-synthesis:unset;}");
});
