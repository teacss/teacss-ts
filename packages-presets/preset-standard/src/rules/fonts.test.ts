import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("font: shorthand removed (use the longhands)", () => {
  // `font:` shorthand removed → emits nothing for any value (former style / size dispatch shown)
  assertRule("font:italic", "");
  // the longhands are the only way in
  assertRule("font-style:italic", ".font-style\\:italic{font-style:italic;}");
  assertRule("font-family:sans", ".font-family\\:sans{font-family:var(--font-family-sans);}");
  assertRule("font-size:3x", ".font-size\\:3x{font-size:var(--font-size-3x);}");
  assertRule("font-weight:600", ".font-weight\\:600{font-weight:600;}");
});

describe("font-size (font-size / fsz)", () => {
  // `fsz:` abbrev removed → emits nothing
  assertRule("fsz:3x", "");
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
  // `fwt:` abbrev removed → emits nothing
  assertRule("fwt:6x", "");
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
  // global keywords
  assertRule("font-weight:inherit", ".font-weight\\:inherit{font-weight:inherit;}");
  assertRule("font-weight:initial", ".font-weight\\:initial{font-weight:initial;}");
  assertRule("font-weight:revert", ".font-weight\\:revert{font-weight:revert;}");
  assertRule("font-weight:revert-layer", ".font-weight\\:revert-layer{font-weight:revert-layer;}");
  assertRule("font-weight:unset", ".font-weight\\:unset{font-weight:unset;}");
});

describe("font-family (font-family / ffm)", () => {
  // `ffm:` abbrev removed → emits nothing
  assertRule("ffm:sans", "");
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
  // `fsy:` abbrev removed → emits nothing
  assertRule("fsy:italic", "");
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

describe("font-stretch (font-stretch / fsr)", () => {
  // `fsr:` abbrev removed → emits nothing
  assertRule("fsr:condensed", "");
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

describe("font-variant-numeric (font-variant-numeric / fvn — no long prefix, no bare values)", () => {
  // `-nums` naming via `font-variant-numeric:`: normal-nums→normal, ordinal-nums→ordinal, rest as-is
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
  // `fvn:` abbrev removed → emits nothing for any value (enum / arbitrary shown)
  assertRule("fvn:tabular-nums", "");
  // 删除的别名 → 不再产出(v00.02)
  assertRule("font-numeric:tabular-nums", "");
  // bare values are NOT provided (prefix required)
  assertRule("tabular-nums", "");
  assertRule("slashed-zero", "");

  assertMerge(["font-variant-numeric:normal-nums", "font-variant-numeric:tabular-nums"], "font-variant-numeric:tabular-nums");
  assertMerge(["font-variant-numeric:tabular-nums!", "font-variant-numeric:normal-nums"], "font-variant-numeric:tabular-nums!");
  assertMerge(["font-variant-numeric:normal-nums@hover", "font-variant-numeric:tabular-nums"], "font-variant-numeric:normal-nums@hover font-variant-numeric:tabular-nums");
  assertMerge(["font-variant-numeric:normal-nums@hover", "font-variant-numeric:tabular-nums@hover"], "font-variant-numeric:tabular-nums@hover");
});

describe("font-feature (prefix → font-feature-settings)", () => {
  // W3C: normal | <feature-tag-value>#  (prefix drops `-settings`; output keeps the full name)
  assertRule("font-feature:normal", ".font-feature\\:normal{font-feature-settings:normal;}");
  // feature-tag list via css-var (quoted tags can't be written inline in `[…]`)
  assertRule("font-feature:$x", ".font-feature\\:\\$x{font-feature-settings:var(--x);}");
  // global keywords
  assertRule("font-feature:inherit", ".font-feature\\:inherit{font-feature-settings:inherit;}");
  // old full prefix + removed aliases no longer dispatch
  assertRule("font-feature-settings:normal", "");
  assertRule("ffs:normal", "");
});

describe("font-variant (shorthand)", () => {
  // single keyword from the shorthand keyword set; combinations via `[…]`; $var/global.
  assertRule("font-variant:normal", ".font-variant\\:normal{font-variant:normal;}");
  assertRule("font-variant:none", ".font-variant\\:none{font-variant:none;}");
  assertRule("font-variant:small-caps", ".font-variant\\:small-caps{font-variant:small-caps;}");
  assertRule("font-variant:all-small-caps", ".font-variant\\:all-small-caps{font-variant:all-small-caps;}");
  assertRule("font-variant:tabular-nums", ".font-variant\\:tabular-nums{font-variant:tabular-nums;}");
  assertRule("font-variant:[small-caps_tabular-nums]", ".font-variant\\:\\[small-caps_tabular-nums\\]{font-variant:small-caps tabular-nums;}");
  assertRule("font-variant:$x", ".font-variant\\:\\$x{font-variant:var(--x);}");
  assertRule("font-variant:inherit", ".font-variant\\:inherit{font-variant:inherit;}");
  // unknown bare keyword (not in the set) → nothing (no blind passthrough)
  assertRule("font-variant:foo", "");
  // the numeric longhand prefix is a distinct prefix, unaffected
  assertRule("font-variant-numeric:tabular-nums", ".font-variant-numeric\\:tabular-nums{font-variant-numeric:tabular-nums;}");

  for (const narrow of [
    "font-variant-caps:normal",
    "font-variant-ligatures:none",
    "font-variant-numeric:tabular-nums",
    "font-variant-east-asian:jis78",
    "font-variant-alternates:normal",
    "font-variant-position:sub",
  ]) {
    assertMerge(["font-variant:small-caps", narrow], `font-variant:small-caps ${narrow}`);
    assertMerge([narrow, "font-variant:small-caps"], "font-variant:small-caps");
  }
  assertMerge(["font-variant:small-caps", "font-variant:none"], "font-variant:none");
  assertMerge(["font-variant:small-caps!", "font-variant-numeric:tabular-nums"], "font-variant:small-caps!");
  assertMerge(["font-variant-numeric:tabular-nums", "font-variant:small-caps!"], "font-variant:small-caps!");
  assertMerge(["font-variant:small-caps@hover", "font-variant-numeric:tabular-nums"], "font-variant:small-caps@hover font-variant-numeric:tabular-nums");
  assertMerge(["font-variant-numeric:tabular-nums@hover", "font-variant:small-caps@hover"], "font-variant:small-caps@hover");
});

describe("font-smoothing (font-smoothing / fsm)", () => {
  // `fsm:` abbrev
  assertRule("fsm:antialiased", "");
  // no standard property — emits the vendor-prefixed pair
  assertRule("font-smoothing:antialiased", ".font-smoothing\\:antialiased{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;}");
  assertRule("font-smoothing:subpixel-antialiased", ".font-smoothing\\:subpixel-antialiased{-webkit-font-smoothing:auto;-moz-osx-font-smoothing:auto;}");
  // global keywords must NOT emit a bogus standard `font-smoothing` property
  assertRule("font-smoothing:inherit", "");
});

describe("font-synthesis (font-synthesis / fsn)", () => {
  // `fsn:` abbrev removed → emits nothing
  assertRule("fsn:none", "");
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

describe("font-kerning", () => {
  assertRule("font-kerning:auto", ".font-kerning\\:auto{font-kerning:auto;}");
  assertRule("font-kerning:normal", ".font-kerning\\:normal{font-kerning:normal;}");
  assertRule("font-kerning:none", ".font-kerning\\:none{font-kerning:none;}");
  // globals
  assertRule("font-kerning:inherit", ".font-kerning\\:inherit{font-kerning:inherit;}");
  assertRule("font-kerning:initial", ".font-kerning\\:initial{font-kerning:initial;}");
  assertRule("font-kerning:revert", ".font-kerning\\:revert{font-kerning:revert;}");
  assertRule("font-kerning:revert-layer", ".font-kerning\\:revert-layer{font-kerning:revert-layer;}");
  assertRule("font-kerning:unset", ".font-kerning\\:unset{font-kerning:unset;}");
  // arbitrary / var
  assertRule("font-kerning:[auto]", ".font-kerning\\:\\[auto\\]{font-kerning:auto;}");
  assertRule("font-kerning:$x", ".font-kerning\\:\\$x{font-kerning:var(--x);}");
});

describe("font-optical-sizing", () => {
  assertRule("font-optical-sizing:auto", ".font-optical-sizing\\:auto{font-optical-sizing:auto;}");
  assertRule("font-optical-sizing:none", ".font-optical-sizing\\:none{font-optical-sizing:none;}");
  // globals
  assertRule("font-optical-sizing:inherit", ".font-optical-sizing\\:inherit{font-optical-sizing:inherit;}");
  assertRule("font-optical-sizing:initial", ".font-optical-sizing\\:initial{font-optical-sizing:initial;}");
  assertRule("font-optical-sizing:revert", ".font-optical-sizing\\:revert{font-optical-sizing:revert;}");
  assertRule("font-optical-sizing:revert-layer", ".font-optical-sizing\\:revert-layer{font-optical-sizing:revert-layer;}");
  assertRule("font-optical-sizing:unset", ".font-optical-sizing\\:unset{font-optical-sizing:unset;}");
  // arbitrary / var
  assertRule("font-optical-sizing:[none]", ".font-optical-sizing\\:\\[none\\]{font-optical-sizing:none;}");
  assertRule("font-optical-sizing:$x", ".font-optical-sizing\\:\\$x{font-optical-sizing:var(--x);}");
});

describe("font-variant-caps", () => {
  assertRule("font-variant-caps:normal", ".font-variant-caps\\:normal{font-variant-caps:normal;}");
  assertRule("font-variant-caps:small-caps", ".font-variant-caps\\:small-caps{font-variant-caps:small-caps;}");
  assertRule("font-variant-caps:all-small-caps", ".font-variant-caps\\:all-small-caps{font-variant-caps:all-small-caps;}");
  assertRule("font-variant-caps:petite-caps", ".font-variant-caps\\:petite-caps{font-variant-caps:petite-caps;}");
  assertRule("font-variant-caps:all-petite-caps", ".font-variant-caps\\:all-petite-caps{font-variant-caps:all-petite-caps;}");
  assertRule("font-variant-caps:unicase", ".font-variant-caps\\:unicase{font-variant-caps:unicase;}");
  assertRule("font-variant-caps:titling-caps", ".font-variant-caps\\:titling-caps{font-variant-caps:titling-caps;}");
  // globals
  assertRule("font-variant-caps:inherit", ".font-variant-caps\\:inherit{font-variant-caps:inherit;}");
  assertRule("font-variant-caps:initial", ".font-variant-caps\\:initial{font-variant-caps:initial;}");
  assertRule("font-variant-caps:revert", ".font-variant-caps\\:revert{font-variant-caps:revert;}");
  assertRule("font-variant-caps:revert-layer", ".font-variant-caps\\:revert-layer{font-variant-caps:revert-layer;}");
  assertRule("font-variant-caps:unset", ".font-variant-caps\\:unset{font-variant-caps:unset;}");
  // arbitrary / var
  assertRule("font-variant-caps:[all-small-caps]", ".font-variant-caps\\:\\[all-small-caps\\]{font-variant-caps:all-small-caps;}");
  assertRule("font-variant-caps:$x", ".font-variant-caps\\:\\$x{font-variant-caps:var(--x);}");
});

describe("font-variant-ligatures", () => {
  assertRule("font-variant-ligatures:normal", ".font-variant-ligatures\\:normal{font-variant-ligatures:normal;}");
  assertRule("font-variant-ligatures:none", ".font-variant-ligatures\\:none{font-variant-ligatures:none;}");
  assertRule("font-variant-ligatures:common-ligatures", ".font-variant-ligatures\\:common-ligatures{font-variant-ligatures:common-ligatures;}");
  assertRule("font-variant-ligatures:no-common-ligatures", ".font-variant-ligatures\\:no-common-ligatures{font-variant-ligatures:no-common-ligatures;}");
  assertRule("font-variant-ligatures:discretionary-ligatures", ".font-variant-ligatures\\:discretionary-ligatures{font-variant-ligatures:discretionary-ligatures;}");
  assertRule("font-variant-ligatures:no-discretionary-ligatures", ".font-variant-ligatures\\:no-discretionary-ligatures{font-variant-ligatures:no-discretionary-ligatures;}");
  assertRule("font-variant-ligatures:historical-ligatures", ".font-variant-ligatures\\:historical-ligatures{font-variant-ligatures:historical-ligatures;}");
  assertRule("font-variant-ligatures:no-historical-ligatures", ".font-variant-ligatures\\:no-historical-ligatures{font-variant-ligatures:no-historical-ligatures;}");
  assertRule("font-variant-ligatures:contextual", ".font-variant-ligatures\\:contextual{font-variant-ligatures:contextual;}");
  assertRule("font-variant-ligatures:no-contextual", ".font-variant-ligatures\\:no-contextual{font-variant-ligatures:no-contextual;}");
  // globals
  assertRule("font-variant-ligatures:inherit", ".font-variant-ligatures\\:inherit{font-variant-ligatures:inherit;}");
  assertRule("font-variant-ligatures:initial", ".font-variant-ligatures\\:initial{font-variant-ligatures:initial;}");
  assertRule("font-variant-ligatures:revert", ".font-variant-ligatures\\:revert{font-variant-ligatures:revert;}");
  assertRule("font-variant-ligatures:revert-layer", ".font-variant-ligatures\\:revert-layer{font-variant-ligatures:revert-layer;}");
  assertRule("font-variant-ligatures:unset", ".font-variant-ligatures\\:unset{font-variant-ligatures:unset;}");
  // combination via arbitrary / var
  assertRule("font-variant-ligatures:[common-ligatures_no-contextual]", ".font-variant-ligatures\\:\\[common-ligatures_no-contextual\\]{font-variant-ligatures:common-ligatures no-contextual;}");
  assertRule("font-variant-ligatures:$x", ".font-variant-ligatures\\:\\$x{font-variant-ligatures:var(--x);}");
});

describe("font-variant-east-asian", () => {
  assertRule("font-variant-east-asian:normal", ".font-variant-east-asian\\:normal{font-variant-east-asian:normal;}");
  assertRule("font-variant-east-asian:jis78", ".font-variant-east-asian\\:jis78{font-variant-east-asian:jis78;}");
  assertRule("font-variant-east-asian:jis83", ".font-variant-east-asian\\:jis83{font-variant-east-asian:jis83;}");
  assertRule("font-variant-east-asian:jis90", ".font-variant-east-asian\\:jis90{font-variant-east-asian:jis90;}");
  assertRule("font-variant-east-asian:jis04", ".font-variant-east-asian\\:jis04{font-variant-east-asian:jis04;}");
  assertRule("font-variant-east-asian:simplified", ".font-variant-east-asian\\:simplified{font-variant-east-asian:simplified;}");
  assertRule("font-variant-east-asian:traditional", ".font-variant-east-asian\\:traditional{font-variant-east-asian:traditional;}");
  assertRule("font-variant-east-asian:full-width", ".font-variant-east-asian\\:full-width{font-variant-east-asian:full-width;}");
  assertRule("font-variant-east-asian:proportional-width", ".font-variant-east-asian\\:proportional-width{font-variant-east-asian:proportional-width;}");
  assertRule("font-variant-east-asian:ruby", ".font-variant-east-asian\\:ruby{font-variant-east-asian:ruby;}");
  // globals
  assertRule("font-variant-east-asian:inherit", ".font-variant-east-asian\\:inherit{font-variant-east-asian:inherit;}");
  assertRule("font-variant-east-asian:initial", ".font-variant-east-asian\\:initial{font-variant-east-asian:initial;}");
  assertRule("font-variant-east-asian:revert", ".font-variant-east-asian\\:revert{font-variant-east-asian:revert;}");
  assertRule("font-variant-east-asian:revert-layer", ".font-variant-east-asian\\:revert-layer{font-variant-east-asian:revert-layer;}");
  assertRule("font-variant-east-asian:unset", ".font-variant-east-asian\\:unset{font-variant-east-asian:unset;}");
  // combination via arbitrary / var
  assertRule("font-variant-east-asian:[jis83_full-width]", ".font-variant-east-asian\\:\\[jis83_full-width\\]{font-variant-east-asian:jis83 full-width;}");
  assertRule("font-variant-east-asian:$x", ".font-variant-east-asian\\:\\$x{font-variant-east-asian:var(--x);}");
});

describe("font-variant-alternates", () => {
  assertRule("font-variant-alternates:normal", ".font-variant-alternates\\:normal{font-variant-alternates:normal;}");
  assertRule("font-variant-alternates:historical-forms", ".font-variant-alternates\\:historical-forms{font-variant-alternates:historical-forms;}");
  // globals
  assertRule("font-variant-alternates:inherit", ".font-variant-alternates\\:inherit{font-variant-alternates:inherit;}");
  assertRule("font-variant-alternates:initial", ".font-variant-alternates\\:initial{font-variant-alternates:initial;}");
  assertRule("font-variant-alternates:revert", ".font-variant-alternates\\:revert{font-variant-alternates:revert;}");
  assertRule("font-variant-alternates:revert-layer", ".font-variant-alternates\\:revert-layer{font-variant-alternates:revert-layer;}");
  assertRule("font-variant-alternates:unset", ".font-variant-alternates\\:unset{font-variant-alternates:unset;}");
  // functional values via arbitrary / var
  assertRule("font-variant-alternates:[styleset(my-set)]", ".font-variant-alternates\\:\\[styleset\\(my-set\\)\\]{font-variant-alternates:styleset(my-set);}");
  assertRule("font-variant-alternates:$x", ".font-variant-alternates\\:\\$x{font-variant-alternates:var(--x);}");
});

describe("font-variant-position", () => {
  assertRule("font-variant-position:normal", ".font-variant-position\\:normal{font-variant-position:normal;}");
  assertRule("font-variant-position:sub", ".font-variant-position\\:sub{font-variant-position:sub;}");
  assertRule("font-variant-position:super", ".font-variant-position\\:super{font-variant-position:super;}");
  // globals
  assertRule("font-variant-position:inherit", ".font-variant-position\\:inherit{font-variant-position:inherit;}");
  assertRule("font-variant-position:initial", ".font-variant-position\\:initial{font-variant-position:initial;}");
  assertRule("font-variant-position:revert", ".font-variant-position\\:revert{font-variant-position:revert;}");
  assertRule("font-variant-position:revert-layer", ".font-variant-position\\:revert-layer{font-variant-position:revert-layer;}");
  assertRule("font-variant-position:unset", ".font-variant-position\\:unset{font-variant-position:unset;}");
  // arbitrary / var
  assertRule("font-variant-position:[sub]", ".font-variant-position\\:\\[sub\\]{font-variant-position:sub;}");
  assertRule("font-variant-position:$x", ".font-variant-position\\:\\$x{font-variant-position:var(--x);}");
});

describe("font-variation (font-variation-settings)", () => {
  // `font-variation:` prefix → `font-variation-settings` (output keeps the full W3C name). Mirrors `font-feature:`.
  assertRule("font-variation:normal", ".font-variation\\:normal{font-variation-settings:normal;}");
  // axis-tag list via arbitrary (unquoted, like `font-feature:[liga_1]`)
  assertRule("font-variation:[wght_700]", ".font-variation\\:\\[wght_700\\]{font-variation-settings:wght 700;}");
  assertRule("font-variation:$x", ".font-variation\\:\\$x{font-variation-settings:var(--x);}");
  // globals
  assertRule("font-variation:inherit", ".font-variation\\:inherit{font-variation-settings:inherit;}");
  assertRule("font-variation:initial", ".font-variation\\:initial{font-variation-settings:initial;}");
  assertRule("font-variation:revert", ".font-variation\\:revert{font-variation-settings:revert;}");
  assertRule("font-variation:revert-layer", ".font-variation\\:revert-layer{font-variation-settings:revert-layer;}");
  assertRule("font-variation:unset", ".font-variation\\:unset{font-variation-settings:unset;}");
});

describe("font-size-adjust", () => {
  assertRule("font-size-adjust:none", ".font-size-adjust\\:none{font-size-adjust:none;}");
  // bare <number>
  assertRule("font-size-adjust:0.5", ".font-size-adjust\\:0\\.5{font-size-adjust:0.5;}");
  // `from-font` keyword passes through
  assertRule("font-size-adjust:from-font", ".font-size-adjust\\:from-font{font-size-adjust:from-font;}");
  // `<metric> <number>` pair via arbitrary
  assertRule("font-size-adjust:[ex-height_0.5]", ".font-size-adjust\\:\\[ex-height_0\\.5\\]{font-size-adjust:ex-height 0.5;}");
  assertRule("font-size-adjust:$x", ".font-size-adjust\\:\\$x{font-size-adjust:var(--x);}");
  // globals
  assertRule("font-size-adjust:inherit", ".font-size-adjust\\:inherit{font-size-adjust:inherit;}");
  assertRule("font-size-adjust:initial", ".font-size-adjust\\:initial{font-size-adjust:initial;}");
  assertRule("font-size-adjust:revert", ".font-size-adjust\\:revert{font-size-adjust:revert;}");
  assertRule("font-size-adjust:revert-layer", ".font-size-adjust\\:revert-layer{font-size-adjust:revert-layer;}");
  assertRule("font-size-adjust:unset", ".font-size-adjust\\:unset{font-size-adjust:unset;}");
});
