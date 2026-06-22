import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("scroll-behavior (scroll)", () => {
  // W3C keywords: auto | smooth
  assertRule("scroll-behavior:auto", ".scroll-behavior\\:auto{scroll-behavior:auto;}");
  assertRule("scroll-behavior:smooth", ".scroll-behavior\\:smooth{scroll-behavior:smooth;}");
  // `scroll:` shorthand
  assertRule("scroll:auto", ".scroll\\:auto{scroll-behavior:auto;}");
  assertRule("scroll:smooth", ".scroll\\:smooth{scroll-behavior:smooth;}");
  // arbitrary / $var fallback — both prefixes
  assertRule("scroll-behavior:[smooth]", ".scroll-behavior\\:\\[smooth\\]{scroll-behavior:smooth;}");
  assertRule("scroll-behavior:$x", ".scroll-behavior\\:\\$x{scroll-behavior:var(--x);}");
  assertRule("scroll:[auto]", ".scroll\\:\\[auto\\]{scroll-behavior:auto;}");
  assertRule("scroll:$x", ".scroll\\:\\$x{scroll-behavior:var(--x);}");
  // CSS-wide global keywords
  assertRule("scroll-behavior:inherit", ".scroll-behavior\\:inherit{scroll-behavior:inherit;}");
  assertRule("scroll-behavior:initial", ".scroll-behavior\\:initial{scroll-behavior:initial;}");
  assertRule("scroll-behavior:revert", ".scroll-behavior\\:revert{scroll-behavior:revert;}");
  assertRule("scroll-behavior:revert-layer", ".scroll-behavior\\:revert-layer{scroll-behavior:revert-layer;}");
  assertRule("scroll-behavior:unset", ".scroll-behavior\\:unset{scroll-behavior:unset;}");
  assertRule("scroll:inherit", ".scroll\\:inherit{scroll-behavior:inherit;}");
  // `instant` is a JS scrollIntoView value, NOT a CSS scroll-behavior keyword → nothing
  assertRule("scroll-behavior:instant", "");
  assertRule("scroll:instant", "");
  // invalid keyword → nothing
  assertRule("scroll-behavior:foo", "");
});

describe("overscroll-behavior (overscroll) + -x / -y axes", () => {
  // W3C keywords: auto | contain | none — shorthand
  assertRule("overscroll-behavior:auto", ".overscroll-behavior\\:auto{overscroll-behavior:auto;}");
  assertRule("overscroll-behavior:contain", ".overscroll-behavior\\:contain{overscroll-behavior:contain;}");
  assertRule("overscroll-behavior:none", ".overscroll-behavior\\:none{overscroll-behavior:none;}");
  // `overscroll:` shorthand abbrev
  assertRule("overscroll:auto", ".overscroll\\:auto{overscroll-behavior:auto;}");
  assertRule("overscroll:contain", ".overscroll\\:contain{overscroll-behavior:contain;}");
  assertRule("overscroll:none", ".overscroll\\:none{overscroll-behavior:none;}");
  // two-value shorthand (x y) via arbitrary
  assertRule("overscroll-behavior:[contain_auto]", ".overscroll-behavior\\:\\[contain_auto\\]{overscroll-behavior:contain auto;}");
  // x axis — full name + abbrev
  assertRule("overscroll-behavior-x:auto", ".overscroll-behavior-x\\:auto{overscroll-behavior-x:auto;}");
  assertRule("overscroll-behavior-x:contain", ".overscroll-behavior-x\\:contain{overscroll-behavior-x:contain;}");
  assertRule("overscroll-behavior-x:none", ".overscroll-behavior-x\\:none{overscroll-behavior-x:none;}");
  assertRule("overscroll-x:none", ".overscroll-x\\:none{overscroll-behavior-x:none;}");
  // y axis — full name + abbrev
  assertRule("overscroll-behavior-y:auto", ".overscroll-behavior-y\\:auto{overscroll-behavior-y:auto;}");
  assertRule("overscroll-behavior-y:contain", ".overscroll-behavior-y\\:contain{overscroll-behavior-y:contain;}");
  assertRule("overscroll-behavior-y:none", ".overscroll-behavior-y\\:none{overscroll-behavior-y:none;}");
  assertRule("overscroll-y:auto", ".overscroll-y\\:auto{overscroll-behavior-y:auto;}");
  // arbitrary / $var fallback — shorthand (both prefixes) + axes (both prefixes)
  assertRule("overscroll-behavior:$x", ".overscroll-behavior\\:\\$x{overscroll-behavior:var(--x);}");
  assertRule("overscroll:$x", ".overscroll\\:\\$x{overscroll-behavior:var(--x);}");
  assertRule("overscroll-behavior:[contain]", ".overscroll-behavior\\:\\[contain\\]{overscroll-behavior:contain;}");
  assertRule("overscroll-behavior-x:$x", ".overscroll-behavior-x\\:\\$x{overscroll-behavior-x:var(--x);}");
  assertRule("overscroll-x:$x", ".overscroll-x\\:\\$x{overscroll-behavior-x:var(--x);}");
  assertRule("overscroll-behavior-y:[contain]", ".overscroll-behavior-y\\:\\[contain\\]{overscroll-behavior-y:contain;}");
  assertRule("overscroll-y:$x", ".overscroll-y\\:\\$x{overscroll-behavior-y:var(--x);}");
  // CSS-wide global keywords — shorthand + axes
  assertRule("overscroll-behavior:inherit", ".overscroll-behavior\\:inherit{overscroll-behavior:inherit;}");
  assertRule("overscroll-behavior:initial", ".overscroll-behavior\\:initial{overscroll-behavior:initial;}");
  assertRule("overscroll-behavior:revert", ".overscroll-behavior\\:revert{overscroll-behavior:revert;}");
  assertRule("overscroll-behavior:revert-layer", ".overscroll-behavior\\:revert-layer{overscroll-behavior:revert-layer;}");
  assertRule("overscroll-behavior:unset", ".overscroll-behavior\\:unset{overscroll-behavior:unset;}");
  assertRule("overscroll:inherit", ".overscroll\\:inherit{overscroll-behavior:inherit;}");
  assertRule("overscroll-x:inherit", ".overscroll-x\\:inherit{overscroll-behavior-x:inherit;}");
  assertRule("overscroll-y:unset", ".overscroll-y\\:unset{overscroll-behavior-y:unset;}");
  // invalid keyword → nothing
  assertRule("overscroll-behavior:foo", "");
  assertRule("overscroll-x:foo", "");
});

describe("scroll-snap-type (snap-type)", () => {
  assertRule("scroll-snap-type:none", ".scroll-snap-type\\:none{scroll-snap-type:none;}");
  assertRule("scroll-snap-type:x", ".scroll-snap-type\\:x{scroll-snap-type:x;}");
  assertRule("scroll-snap-type:both", ".scroll-snap-type\\:both{scroll-snap-type:both;}");
  // shorthand `snap-type:` (consistent with snap-align / snap-stop)
  assertRule("snap-type:y", ".snap-type\\:y{scroll-snap-type:y;}");
  // axis-strictness combos (hyphen -> space)
  assertRule("snap-type:x-mandatory", ".snap-type\\:x-mandatory{scroll-snap-type:x mandatory;}");
  assertRule("snap-type:both-proximity", ".snap-type\\:both-proximity{scroll-snap-type:both proximity;}");
  assertRule("snap-type:inline-mandatory", ".snap-type\\:inline-mandatory{scroll-snap-type:inline mandatory;}");
  // fallback — both prefixes
  assertRule("scroll-snap-type:$x", ".scroll-snap-type\\:\\$x{scroll-snap-type:var(--x);}");
  assertRule("snap-type:$x", ".snap-type\\:\\$x{scroll-snap-type:var(--x);}");
  assertRule("snap-type:[x_mandatory]", ".snap-type\\:\\[x_mandatory\\]{scroll-snap-type:x mandatory;}");
  // old `scroll-snap:` abbrev is gone
  assertRule("scroll-snap:y", "");
});

describe("scroll-snap-align", () => {
  assertRule("scroll-snap-align:none", ".scroll-snap-align\\:none{scroll-snap-align:none;}");
  assertRule("scroll-snap-align:start", ".scroll-snap-align\\:start{scroll-snap-align:start;}");
  assertRule("scroll-snap-align:end", ".scroll-snap-align\\:end{scroll-snap-align:end;}");
  assertRule("scroll-snap-align:center", ".scroll-snap-align\\:center{scroll-snap-align:center;}");
  assertRule("scroll-snap-align:inherit", ".scroll-snap-align\\:inherit{scroll-snap-align:inherit;}");
  // shorthand
  assertRule("snap-align:center", ".snap-align\\:center{scroll-snap-align:center;}");
  // fallback — incl. two-value (block inline) via arbitrary
  assertRule("scroll-snap-align:$x", ".scroll-snap-align\\:\\$x{scroll-snap-align:var(--x);}");
  assertRule("scroll-snap-align:[start_end]", ".scroll-snap-align\\:\\[start_end\\]{scroll-snap-align:start end;}");
  assertRule("snap-align:$x", ".snap-align\\:\\$x{scroll-snap-align:var(--x);}");
});

describe("scroll-snap-stop", () => {
  assertRule("scroll-snap-stop:normal", ".scroll-snap-stop\\:normal{scroll-snap-stop:normal;}");
  assertRule("scroll-snap-stop:always", ".scroll-snap-stop\\:always{scroll-snap-stop:always;}");
  assertRule("scroll-snap-stop:inherit", ".scroll-snap-stop\\:inherit{scroll-snap-stop:inherit;}");
  // shorthand
  assertRule("snap-stop:always", ".snap-stop\\:always{scroll-snap-stop:always;}");
  // fallback
  assertRule("scroll-snap-stop:$x", ".scroll-snap-stop\\:\\$x{scroll-snap-stop:var(--x);}");
  assertRule("snap-stop:[always]", ".snap-stop\\:\\[always\\]{scroll-snap-stop:always;}");
});

describe("scroll-margin", () => {
  // every direction suffix → scroll-margin* property (spacing scale)
  assertRule("scroll-m:4", ".scroll-m\\:4{scroll-margin:calc(var(--spacing) * 4);}");
  assertRule("scroll-mt:4", ".scroll-mt\\:4{scroll-margin-top:calc(var(--spacing) * 4);}");
  assertRule("scroll-mr:4", ".scroll-mr\\:4{scroll-margin-right:calc(var(--spacing) * 4);}");
  assertRule("scroll-mb:4", ".scroll-mb\\:4{scroll-margin-bottom:calc(var(--spacing) * 4);}");
  assertRule("scroll-ml:4", ".scroll-ml\\:4{scroll-margin-left:calc(var(--spacing) * 4);}");
  assertRule("scroll-mx:4", ".scroll-mx\\:4{scroll-margin-inline:calc(var(--spacing) * 4);}");
  assertRule("scroll-my:4", ".scroll-my\\:4{scroll-margin-block:calc(var(--spacing) * 4);}");
  assertRule("scroll-ms:4", ".scroll-ms\\:4{scroll-margin-inline-start:calc(var(--spacing) * 4);}");
  assertRule("scroll-me:4", ".scroll-me\\:4{scroll-margin-inline-end:calc(var(--spacing) * 4);}");
  assertRule("scroll-mbs:4", ".scroll-mbs\\:4{scroll-margin-block-start:calc(var(--spacing) * 4);}");
  assertRule("scroll-mbe:4", ".scroll-mbe\\:4{scroll-margin-block-end:calc(var(--spacing) * 4);}");
  assertRule("scroll-mis:4", ".scroll-mis\\:4{scroll-margin-inline-start:calc(var(--spacing) * 4);}");
  assertRule("scroll-mie:4", ".scroll-mie\\:4{scroll-margin-inline-end:calc(var(--spacing) * 4);}");
  // value types
  assertRule("scroll-m:0", ".scroll-m\\:0{scroll-margin:0;}");
  assertRule("scroll-m:-4", ".scroll-m\\:-4{scroll-margin:calc(var(--spacing) * -4);}");
  assertRule("scroll-m:1/2", ".scroll-m\\:1\\/2{scroll-margin:calc(var(--spacing) * 0.5);}");
  assertRule("scroll-m:auto", ".scroll-m\\:auto{scroll-margin:auto;}");
  assertRule("scroll-m:[10px]", ".scroll-m\\:\\[10px\\]{scroll-margin:10px;}");
  assertRule("scroll-m:[calc(1rem+2px)]", ".scroll-m\\:\\[calc\\(1rem\\+2px\\)\\]{scroll-margin:calc(1rem + 2px);}");
  assertRule("scroll-m:$x", ".scroll-m\\:\\$x{scroll-margin:var(--x);}");
});

describe("scroll-padding", () => {
  // every direction suffix → scroll-padding* property (spacing scale)
  assertRule("scroll-p:4", ".scroll-p\\:4{scroll-padding:calc(var(--spacing) * 4);}");
  assertRule("scroll-pt:4", ".scroll-pt\\:4{scroll-padding-top:calc(var(--spacing) * 4);}");
  assertRule("scroll-pr:4", ".scroll-pr\\:4{scroll-padding-right:calc(var(--spacing) * 4);}");
  assertRule("scroll-pb:4", ".scroll-pb\\:4{scroll-padding-bottom:calc(var(--spacing) * 4);}");
  assertRule("scroll-pl:4", ".scroll-pl\\:4{scroll-padding-left:calc(var(--spacing) * 4);}");
  assertRule("scroll-px:4", ".scroll-px\\:4{scroll-padding-inline:calc(var(--spacing) * 4);}");
  assertRule("scroll-py:4", ".scroll-py\\:4{scroll-padding-block:calc(var(--spacing) * 4);}");
  assertRule("scroll-ps:4", ".scroll-ps\\:4{scroll-padding-inline-start:calc(var(--spacing) * 4);}");
  assertRule("scroll-pe:4", ".scroll-pe\\:4{scroll-padding-inline-end:calc(var(--spacing) * 4);}");
  assertRule("scroll-pbs:4", ".scroll-pbs\\:4{scroll-padding-block-start:calc(var(--spacing) * 4);}");
  assertRule("scroll-pbe:4", ".scroll-pbe\\:4{scroll-padding-block-end:calc(var(--spacing) * 4);}");
  assertRule("scroll-pis:4", ".scroll-pis\\:4{scroll-padding-inline-start:calc(var(--spacing) * 4);}");
  assertRule("scroll-pie:4", ".scroll-pie\\:4{scroll-padding-inline-end:calc(var(--spacing) * 4);}");
  // value types
  assertRule("scroll-p:0", ".scroll-p\\:0{scroll-padding:0;}");
  assertRule("scroll-p:1/2", ".scroll-p\\:1\\/2{scroll-padding:calc(var(--spacing) * 0.5);}");
  assertRule("scroll-p:[10px]", ".scroll-p\\:\\[10px\\]{scroll-padding:10px;}");
  assertRule("scroll-p:$x", ".scroll-p\\:\\$x{scroll-padding:var(--x);}");
});

describe("scrollbar", () => {
  assertRule("scrollbar-width:auto", ".scrollbar-width\\:auto{scrollbar-width:auto;}");
  assertRule("scrollbar-width:thin", ".scrollbar-width\\:thin{scrollbar-width:thin;}");
  assertRule("scrollbar-width:none", ".scrollbar-width\\:none{scrollbar-width:none;}");
  assertRule("scrollbar-gutter:auto", ".scrollbar-gutter\\:auto{scrollbar-gutter:auto;}");
  assertRule("scrollbar-gutter:stable", ".scrollbar-gutter\\:stable{scrollbar-gutter:stable;}");
  assertRule("scrollbar-gutter:both-edges", ".scrollbar-gutter\\:both-edges{scrollbar-gutter:stable both-edges;}");
  assertRule("scrollbar-color:red-09", ".scrollbar-color\\:red-09{scrollbar-color:var(--color-red-09);}");
  // scrollbar-color: auto + two-color (thumb track) via arbitrary, + $var
  assertRule("scrollbar-color:auto", ".scrollbar-color\\:auto{scrollbar-color:auto;}");
  assertRule("scrollbar-color:[red_blue]", ".scrollbar-color\\:\\[red_blue\\]{scrollbar-color:red blue;}");
  assertRule("scrollbar-color:$x", ".scrollbar-color\\:\\$x{scrollbar-color:var(--x);}");
  // scrollbar-width / scrollbar-gutter fallbacks
  assertRule("scrollbar-width:$x", ".scrollbar-width\\:\\$x{scrollbar-width:var(--x);}");
  assertRule("scrollbar-gutter:[stable]", ".scrollbar-gutter\\:\\[stable\\]{scrollbar-gutter:stable;}");
});

describe("scrollbar: (overloaded abbrev — definite keyword/format only)", () => {
  // scrollbar-width keywords → scrollbar-width
  assertRule("scrollbar:auto", ".scrollbar\\:auto{scrollbar-width:auto;}");
  assertRule("scrollbar:thin", ".scrollbar\\:thin{scrollbar-width:thin;}");
  assertRule("scrollbar:none", ".scrollbar\\:none{scrollbar-width:none;}");
  // definite color → scrollbar-color (hex / palette / function / current / named / opacity)
  assertRule("scrollbar:#abc", ".scrollbar\\:\\#abc{scrollbar-color:#abc;}");
  assertRule("scrollbar:red-09", ".scrollbar\\:red-09{scrollbar-color:var(--color-red-09);}");
  assertRule("scrollbar:rgb(0,0,0)", ".scrollbar\\:rgb\\(0\\,0\\,0\\){scrollbar-color:rgb(0,0,0);}");
  assertRule("scrollbar:current", ".scrollbar\\:current{scrollbar-color:currentColor;}");
  assertRule("scrollbar:red-09/50", ".scrollbar\\:red-09\\/50{scrollbar-color:color-mix(in oklab, var(--color-red-09) 50%, transparent);}");
  // CSS named colors → scrollbar-color
  assertRule("scrollbar:red", ".scrollbar\\:red{scrollbar-color:red;}");
  assertRule("scrollbar:rebeccapurple", ".scrollbar\\:rebeccapurple{scrollbar-color:rebeccapurple;}");
  assertRule("scrollbar:transparent", ".scrollbar\\:transparent{scrollbar-color:transparent;}");
  assertRule("scrollbar:red/50", ".scrollbar\\:red\\/50{scrollbar-color:color-mix(in oklab, red 50%, transparent);}");
  // non-color idents / ambiguous → nothing (use scrollbar-width: / scrollbar-color:)
  assertRule("scrollbar:stable", ""); // gutter keyword — not a color, not dispatched here
  assertRule("scrollbar:foobar", ""); // unknown ident — not a named color
  assertRule("scrollbar:$x", "");
  assertRule("scrollbar:[#abc]", "");
  assertRule("scrollbar:inherit", "");
});

describe("W3C: scrollbar global keywords", () => {
  assertRule("scrollbar-width:inherit", ".scrollbar-width\\:inherit{scrollbar-width:inherit;}");
  assertRule("scrollbar-gutter:inherit", ".scrollbar-gutter\\:inherit{scrollbar-gutter:inherit;}");
  assertRule("scroll-snap-type:inherit", ".scroll-snap-type\\:inherit{scroll-snap-type:inherit;}");
  assertRule("scroll-snap-stop:revert", ".scroll-snap-stop\\:revert{scroll-snap-stop:revert;}");
});

describe("scroll-timeline / view-timeline (definition side)", () => {
  // *-timeline-name — none + dashed-ident passthrough.
  assertRule("scroll-timeline-name:none", ".scroll-timeline-name\\:none{scroll-timeline-name:none;}");
  assertRule("scroll-timeline-name:--t", ".scroll-timeline-name\\:--t{scroll-timeline-name:--t;}");
  assertRule("view-timeline-name:--v", ".view-timeline-name\\:--v{view-timeline-name:--v;}");
  // *-timeline-axis — block|inline|x|y enum; junk rejected.
  assertRule("scroll-timeline-axis:block", ".scroll-timeline-axis\\:block{scroll-timeline-axis:block;}");
  assertRule("view-timeline-axis:inline", ".view-timeline-axis\\:inline{view-timeline-axis:inline;}");
  assertRule("scroll-timeline-axis:foo", "");
  // view-timeline-inset — auto + length pairs via [].
  assertRule("view-timeline-inset:auto", ".view-timeline-inset\\:auto{view-timeline-inset:auto;}");
  assertRule("view-timeline-inset:[10px_20px]", ".view-timeline-inset\\:\\[10px_20px\\]{view-timeline-inset:10px 20px;}");
  // shorthands — dashed-ident passthrough.
  assertRule("scroll-timeline:--t", ".scroll-timeline\\:--t{scroll-timeline:--t;}");
  assertRule("view-timeline:--v", ".view-timeline\\:--v{view-timeline:--v;}");
  // existing scroll-behavior abbrev not shadowed.
  assertRule("scroll:smooth", ".scroll\\:smooth{scroll-behavior:smooth;}");
});
