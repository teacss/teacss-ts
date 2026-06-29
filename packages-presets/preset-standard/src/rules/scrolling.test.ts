import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("scroll-behavior (scroll)", () => {
  // W3C keywords: auto | smooth
  assertRule("scroll-behavior:auto", ".scroll-behavior\\:auto{scroll-behavior:auto;}");
  assertRule("scroll-behavior:smooth", ".scroll-behavior\\:smooth{scroll-behavior:smooth;}");
  // `scroll:` shorthand removed → nothing for any value
  assertRule("scroll:auto", "");
  // arbitrary / $var fallback
  assertRule("scroll-behavior:[smooth]", ".scroll-behavior\\:\\[smooth\\]{scroll-behavior:smooth;}");
  assertRule("scroll-behavior:$x", ".scroll-behavior\\:\\$x{scroll-behavior:var(--x);}");
  // CSS-wide global keywords
  assertRule("scroll-behavior:inherit", ".scroll-behavior\\:inherit{scroll-behavior:inherit;}");
  assertRule("scroll-behavior:initial", ".scroll-behavior\\:initial{scroll-behavior:initial;}");
  assertRule("scroll-behavior:revert", ".scroll-behavior\\:revert{scroll-behavior:revert;}");
  assertRule("scroll-behavior:revert-layer", ".scroll-behavior\\:revert-layer{scroll-behavior:revert-layer;}");
  assertRule("scroll-behavior:unset", ".scroll-behavior\\:unset{scroll-behavior:unset;}");
  // `instant` is a JS scrollIntoView value, NOT a CSS scroll-behavior keyword → nothing
  assertRule("scroll-behavior:instant", "");
});

describe("overscroll-behavior + -x / -y axes (v00.03: full name, `overscroll` short removed)", () => {
  // W3C keywords: auto | contain | none — shorthand (full property name)
  assertRule("overscroll-behavior:auto", ".overscroll-behavior\\:auto{overscroll-behavior:auto;}");
  assertRule("overscroll-behavior:contain", ".overscroll-behavior\\:contain{overscroll-behavior:contain;}");
  assertRule("overscroll-behavior:none", ".overscroll-behavior\\:none{overscroll-behavior:none;}");
  // removed `overscroll:` short prefix → nothing (use overscroll-behavior:)
  assertRule("overscroll:contain", "");
  // x axis — full name
  assertRule("overscroll-behavior-x:auto", ".overscroll-behavior-x\\:auto{overscroll-behavior-x:auto;}");
  assertRule("overscroll-behavior-x:contain", ".overscroll-behavior-x\\:contain{overscroll-behavior-x:contain;}");
  assertRule("overscroll-behavior-x:none", ".overscroll-behavior-x\\:none{overscroll-behavior-x:none;}");
  assertRule("overscroll-x:none", "");
  // y axis — full name
  assertRule("overscroll-behavior-y:auto", ".overscroll-behavior-y\\:auto{overscroll-behavior-y:auto;}");
  assertRule("overscroll-behavior-y:contain", ".overscroll-behavior-y\\:contain{overscroll-behavior-y:contain;}");
  assertRule("overscroll-behavior-y:none", ".overscroll-behavior-y\\:none{overscroll-behavior-y:none;}");
  assertRule("overscroll-y:auto", "");
  // arbitrary / $var fallback — shorthand + axes
  assertRule("overscroll-behavior:$x", ".overscroll-behavior\\:\\$x{overscroll-behavior:var(--x);}");
  assertRule("overscroll-behavior:[contain_auto]", ".overscroll-behavior\\:\\[contain_auto\\]{overscroll-behavior:contain auto;}");
  assertRule("overscroll-behavior-x:$x", ".overscroll-behavior-x\\:\\$x{overscroll-behavior-x:var(--x);}");
  assertRule("overscroll-behavior-y:[contain]", ".overscroll-behavior-y\\:\\[contain\\]{overscroll-behavior-y:contain;}");
  // CSS-wide global keywords
  assertRule("overscroll-behavior:inherit", ".overscroll-behavior\\:inherit{overscroll-behavior:inherit;}");
  assertRule("overscroll-behavior:initial", ".overscroll-behavior\\:initial{overscroll-behavior:initial;}");
  assertRule("overscroll-behavior:revert", ".overscroll-behavior\\:revert{overscroll-behavior:revert;}");
  assertRule("overscroll-behavior:revert-layer", ".overscroll-behavior\\:revert-layer{overscroll-behavior:revert-layer;}");
  assertRule("overscroll-behavior:unset", ".overscroll-behavior\\:unset{overscroll-behavior:unset;}");
  assertRule("overscroll-behavior-x:inherit", ".overscroll-behavior-x\\:inherit{overscroll-behavior-x:inherit;}");
  assertRule("overscroll-behavior-y:unset", ".overscroll-behavior-y\\:unset{overscroll-behavior-y:unset;}");
  // invalid keyword → nothing
  assertRule("overscroll-behavior:foo", "");
  assertRule("overscroll-behavior-x:foo", "");

  for (const narrow of ["overscroll-behavior-x:none", "overscroll-behavior-y:none"]) {
    assertMerge(["overscroll-behavior:contain", narrow], `overscroll-behavior:contain ${narrow}`);
    assertMerge([narrow, "overscroll-behavior:contain"], "overscroll-behavior:contain");
  }
  assertMerge(["overscroll-behavior:auto", "overscroll-behavior:none"], "overscroll-behavior:none");
  assertMerge(["overscroll-behavior-x:auto", "overscroll-behavior-x:none"], "overscroll-behavior-x:none");
  assertMerge(["overscroll-behavior:auto!", "overscroll-behavior:none"], "overscroll-behavior:auto!");
  assertMerge(["overscroll-behavior:auto@hover", "overscroll-behavior:none"], "overscroll-behavior:auto@hover overscroll-behavior:none");
  assertMerge(["overscroll-behavior:auto@hover", "overscroll-behavior:none@hover"], "overscroll-behavior:none@hover");
});

describe("scroll-snap-type (snap-type)", () => {
  // full `scroll-snap-type:` name is not a prefix → nothing for any value (use `snap-type:`)
  assertRule("scroll-snap-type:none", "");
  // shorthand `snap-type:` (consistent with snap-align / snap-stop)
  assertRule("snap-type:y", ".snap-type\\:y{scroll-snap-type:y;}");
  // axis-strictness combos (hyphen -> space)
  assertRule("snap-type:x-mandatory", ".snap-type\\:x-mandatory{scroll-snap-type:x mandatory;}");
  assertRule("snap-type:both-proximity", ".snap-type\\:both-proximity{scroll-snap-type:both proximity;}");
  assertRule("snap-type:inline-mandatory", ".snap-type\\:inline-mandatory{scroll-snap-type:inline mandatory;}");
  // fallback
  assertRule("snap-type:$x", ".snap-type\\:\\$x{scroll-snap-type:var(--x);}");
  assertRule("snap-type:[x_mandatory]", ".snap-type\\:\\[x_mandatory\\]{scroll-snap-type:x mandatory;}");
  // old `scroll-snap:` abbrev is gone
  assertRule("scroll-snap:y", "");
});

describe("scroll-snap-align", () => {
  // full `scroll-snap-align:` name is not a prefix → nothing for any value (use `snap-align:`)
  assertRule("scroll-snap-align:start", "");
  // shorthand
  assertRule("snap-align:center", ".snap-align\\:center{scroll-snap-align:center;}");
  // fallback — incl. two-value (block inline) via arbitrary
  assertRule("snap-align:$x", ".snap-align\\:\\$x{scroll-snap-align:var(--x);}");
});

describe("scroll-snap-stop", () => {
  // full `scroll-snap-stop:` name is not a prefix → nothing for any value (use `snap-stop:`)
  assertRule("scroll-snap-stop:normal", "");
  // shorthand
  assertRule("snap-stop:always", ".snap-stop\\:always{scroll-snap-stop:always;}");
  // fallback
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
  // de-dup: three-letter inline `is`/`ie` removed (use single-letter `s`/`e` above)
  assertRule("scroll-mis:4", "");
  // value types
  assertRule("scroll-m:0", ".scroll-m\\:0{scroll-margin:0;}");
  assertRule("scroll-m:-4", ".scroll-m\\:-4{scroll-margin:calc(var(--spacing) * -4);}");
  assertRule("scroll-m:1/2", ".scroll-m\\:1\\/2{scroll-margin:calc(var(--spacing) * 0.5);}");
  assertRule("scroll-m:auto", ".scroll-m\\:auto{scroll-margin:auto;}");
  assertRule("scroll-m:[10px]", ".scroll-m\\:\\[10px\\]{scroll-margin:10px;}");
  assertRule("scroll-m:[calc(1rem+2px)]", ".scroll-m\\:\\[calc\\(1rem\\+2px\\)\\]{scroll-margin:calc(1rem + 2px);}");
  assertRule("scroll-m:$x", ".scroll-m\\:\\$x{scroll-margin:var(--x);}");

  for (const narrow of ["scroll-mx:8", "scroll-my:8", "scroll-mt:8", "scroll-mr:8", "scroll-mb:8", "scroll-ml:8", "scroll-ms:8", "scroll-me:8", "scroll-mbs:8", "scroll-mbe:8"]) {
    assertMerge(["scroll-m:4", narrow], `scroll-m:4 ${narrow}`);
    assertMerge([narrow, "scroll-m:4"], "scroll-m:4");
  }
  assertMerge(["scroll-m:4", "scroll-m:8"], "scroll-m:8");
  assertMerge(["scroll-m:4!", "scroll-m:8"], "scroll-m:4!");
  assertMerge(["scroll-m:4@hover", "scroll-m:8"], "scroll-m:4@hover scroll-m:8");
  assertMerge(["scroll-m:4@hover", "scroll-m:8@hover"], "scroll-m:8@hover");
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
  // de-dup: three-letter inline `is`/`ie` removed (use single-letter `s`/`e` above)
  assertRule("scroll-pis:4", "");
  // value types
  assertRule("scroll-p:0", ".scroll-p\\:0{scroll-padding:0;}");
  assertRule("scroll-p:1/2", ".scroll-p\\:1\\/2{scroll-padding:calc(var(--spacing) * 0.5);}");
  assertRule("scroll-p:[10px]", ".scroll-p\\:\\[10px\\]{scroll-padding:10px;}");
  assertRule("scroll-p:$x", ".scroll-p\\:\\$x{scroll-padding:var(--x);}");

  for (const narrow of ["scroll-px:8", "scroll-py:8", "scroll-pt:8", "scroll-pr:8", "scroll-pb:8", "scroll-pl:8", "scroll-ps:8", "scroll-pe:8", "scroll-pbs:8", "scroll-pbe:8"]) {
    assertMerge(["scroll-p:4", narrow], `scroll-p:4 ${narrow}`);
    assertMerge([narrow, "scroll-p:4"], "scroll-p:4");
  }
  assertMerge(["scroll-p:4", "scroll-p:8"], "scroll-p:8");
  assertMerge(["scroll-p:4!", "scroll-p:8"], "scroll-p:4!");
  assertMerge(["scroll-p:4@hover", "scroll-p:8"], "scroll-p:4@hover scroll-p:8");
  assertMerge(["scroll-p:4@hover", "scroll-p:8@hover"], "scroll-p:8@hover");
});

describe("scrollbar", () => {
  assertRule("scrollbar-width:auto", ".scrollbar-width\\:auto{scrollbar-width:auto;}");
  assertRule("scrollbar-width:thin", ".scrollbar-width\\:thin{scrollbar-width:thin;}");
  assertRule("scrollbar-width:none", ".scrollbar-width\\:none{scrollbar-width:none;}");
  assertRule("scrollbar-gutter:auto", ".scrollbar-gutter\\:auto{scrollbar-gutter:auto;}");
  assertRule("scrollbar-gutter:stable", ".scrollbar-gutter\\:stable{scrollbar-gutter:stable;}");
  assertRule("scrollbar-gutter:both-edges", ".scrollbar-gutter\\:both-edges{scrollbar-gutter:stable both-edges;}");
  assertRule("scrollbar-color:red-800", ".scrollbar-color\\:red-800{scrollbar-color:var(--color-red-800);}");
  // scrollbar-color: auto + two-color (thumb track) via arbitrary, + $var
  assertRule("scrollbar-color:auto", ".scrollbar-color\\:auto{scrollbar-color:auto;}");
  assertRule("scrollbar-color:[red_blue]", ".scrollbar-color\\:\\[red_blue\\]{scrollbar-color:red blue;}");
  assertRule("scrollbar-color:$x", ".scrollbar-color\\:\\$x{scrollbar-color:var(--x);}");
  // scrollbar-width / scrollbar-gutter fallbacks
  assertRule("scrollbar-width:$x", ".scrollbar-width\\:\\$x{scrollbar-width:var(--x);}");
  assertRule("scrollbar-gutter:[stable]", ".scrollbar-gutter\\:\\[stable\\]{scrollbar-gutter:stable;}");
});

describe("scrollbar-thumb / scrollbar-track (composable halves of scrollbar-color)", () => {
  // Each half sets its component var + the shared composite; the unused half falls back to `transparent`.
  const COMPOSITE = "scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);";
  // thumb — palette / named / current / hex-arbitrary / $var / opacity
  assertRule("scrollbar-thumb:red-500", `.scrollbar-thumb\\:red-500{--T-scrollbar-thumb:var(--color-red-500);${COMPOSITE}}`);
  assertRule("scrollbar-thumb:black", `.scrollbar-thumb\\:black{--T-scrollbar-thumb:black;${COMPOSITE}}`);
  assertRule("scrollbar-thumb:current", `.scrollbar-thumb\\:current{--T-scrollbar-thumb:currentColor;${COMPOSITE}}`);
  assertRule("scrollbar-thumb:[#abc]", `.scrollbar-thumb\\:\\[\\#abc\\]{--T-scrollbar-thumb:#abc;${COMPOSITE}}`);
  assertRule("scrollbar-thumb:$x", `.scrollbar-thumb\\:\\$x{--T-scrollbar-thumb:var(--x);${COMPOSITE}}`);
  assertRule("scrollbar-thumb:red-500/50", `.scrollbar-thumb\\:red-500\\/50{--T-scrollbar-thumb:color-mix(in oklab, var(--color-red-500) 50%, transparent);${COMPOSITE}}`);
  // track — palette / transparent / $var
  assertRule("scrollbar-track:gray-150", `.scrollbar-track\\:gray-150{--T-scrollbar-track:var(--color-gray-150);${COMPOSITE}}`);
  assertRule("scrollbar-track:transparent", `.scrollbar-track\\:transparent{--T-scrollbar-track:transparent;${COMPOSITE}}`);
  assertRule("scrollbar-track:$x", `.scrollbar-track\\:\\$x{--T-scrollbar-track:var(--x);${COMPOSITE}}`);
  // invalid palette reference → no declaration
  assertRule("scrollbar-thumb:red-20", "");
  assertRule("scrollbar-track:blue-77", "");
  // composed: thumb + track stack into one `scrollbar-color: <thumb> <track>`
  assertRule(["scrollbar-thumb:red-500", "scrollbar-track:gray-150"], `.scrollbar-thumb\\:red-500{--T-scrollbar-thumb:var(--color-red-500);${COMPOSITE}}.scrollbar-track\\:gray-150{--T-scrollbar-track:var(--color-gray-150);${COMPOSITE}}`);
});

describe("scrollbar: overload removed (v00.01) — every value now emits nothing", () => {
  // The `scrollbar:` prefix is removed, so it emits nothing for ANY value.
  // Set width via `scrollbar-width:`, thumb color via `scrollbar-color:`.
  assertRule("scrollbar:thin", "");
});

describe("W3C: scrollbar global keywords", () => {
  assertRule("scrollbar-width:inherit", ".scrollbar-width\\:inherit{scrollbar-width:inherit;}");
  assertRule("scrollbar-width:initial", ".scrollbar-width\\:initial{scrollbar-width:initial;}");
  assertRule("scrollbar-width:revert", ".scrollbar-width\\:revert{scrollbar-width:revert;}");
  assertRule("scrollbar-width:revert-layer", ".scrollbar-width\\:revert-layer{scrollbar-width:revert-layer;}");
  assertRule("scrollbar-width:unset", ".scrollbar-width\\:unset{scrollbar-width:unset;}");
  assertRule("scrollbar-gutter:inherit", ".scrollbar-gutter\\:inherit{scrollbar-gutter:inherit;}");
  assertRule("scroll-snap-type:inherit", "");
  assertRule("scroll-snap-stop:revert", "");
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
  // view-timeline-inset — auto + length pairs via [] + $var fallback.
  assertRule("view-timeline-inset:auto", ".view-timeline-inset\\:auto{view-timeline-inset:auto;}");
  assertRule("view-timeline-inset:[10px_20px]", ".view-timeline-inset\\:\\[10px_20px\\]{view-timeline-inset:10px 20px;}");
  assertRule("view-timeline-inset:$x", ".view-timeline-inset\\:\\$x{view-timeline-inset:var(--x);}");
  // shorthands — dashed-ident passthrough.
  assertRule("scroll-timeline:--t", ".scroll-timeline\\:--t{scroll-timeline:--t;}");
  assertRule("view-timeline:--v", ".view-timeline\\:--v{view-timeline:--v;}");
  // existing scroll-behavior abbrev not shadowed.
  assertRule("scroll:smooth", "");

  assertMerge(["scroll-timeline:main", "scroll-timeline-axis:inline"], "scroll-timeline:main scroll-timeline-axis:inline");
  assertMerge(["scroll-timeline-axis:inline", "scroll-timeline:main"], "scroll-timeline:main");
  assertMerge(["scroll-timeline:main", "scroll-timeline-name:none"], "scroll-timeline:main scroll-timeline-name:none");
  assertMerge(["scroll-timeline-name:none", "scroll-timeline:main"], "scroll-timeline:main");
  assertMerge(["scroll-timeline:main", "scroll-timeline:other"], "scroll-timeline:other");
  assertMerge(["view-timeline:main", "view-timeline-axis:inline"], "view-timeline:main view-timeline-axis:inline");
  assertMerge(["view-timeline-axis:inline", "view-timeline:main"], "view-timeline:main");
  assertMerge(["view-timeline:main", "view-timeline-name:none"], "view-timeline:main view-timeline-name:none");
  assertMerge(["view-timeline-name:none", "view-timeline:main"], "view-timeline:main");
  assertMerge(["view-timeline:main", "view-timeline:other"], "view-timeline:other");
  assertMerge(["scroll-timeline:main!", "scroll-timeline-axis:inline"], "scroll-timeline:main!");
  assertMerge(["scroll-timeline:main@hover", "scroll-timeline-axis:inline@hover"], "scroll-timeline:main@hover scroll-timeline-axis:inline@hover");
});
