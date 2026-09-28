import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("scroll-behavior", () => {
  assertRule("scroll-behavior:auto", ".scroll-behavior\\:auto{scroll-behavior:auto;}");
  assertRule("scroll-behavior:smooth", ".scroll-behavior\\:smooth{scroll-behavior:smooth;}");

  assertRule("scroll-behavior:[smooth]", ".scroll-behavior\\:\\[smooth\\]{scroll-behavior:smooth;}");
  assertRule("scroll-behavior:$x", ".scroll-behavior\\:\\$x{scroll-behavior:var(--x);}");

  assertRule("scroll-behavior:inherit", ".scroll-behavior\\:inherit{scroll-behavior:inherit;}");

  assertRule("scroll-behavior:instant", "");

  // The class spells the CSS property out; the former `scroll:` shorthand is gone.
  assertRule("scroll:auto", "");
  assertRule("scroll:smooth", "");
  assertRule("scroll:[smooth]", "");
  assertRule("scroll:$x", "");
  assertRule("scroll:inherit", "");
});

describe("overscroll-behavior + direction axes", () => {
  assertRule("overscroll-behavior:auto", ".overscroll-behavior\\:auto{overscroll-behavior:auto;}");
  assertRule("overscroll-behavior:contain", ".overscroll-behavior\\:contain{overscroll-behavior:contain;}");
  assertRule("overscroll-behavior:none", ".overscroll-behavior\\:none{overscroll-behavior:none;}");

  assertRule("overscroll-behavior-x:auto", ".overscroll-behavior-x\\:auto{overscroll-behavior-x:auto;}");
  assertRule("overscroll-behavior-x:contain", ".overscroll-behavior-x\\:contain{overscroll-behavior-x:contain;}");
  assertRule("overscroll-behavior-x:none", ".overscroll-behavior-x\\:none{overscroll-behavior-x:none;}");

  assertRule("overscroll-behavior-y:auto", ".overscroll-behavior-y\\:auto{overscroll-behavior-y:auto;}");
  assertRule("overscroll-behavior-y:contain", ".overscroll-behavior-y\\:contain{overscroll-behavior-y:contain;}");
  assertRule("overscroll-behavior-y:none", ".overscroll-behavior-y\\:none{overscroll-behavior-y:none;}");

  assertRule("overscroll-behavior-block:contain", ".overscroll-behavior-block\\:contain{overscroll-behavior-block:contain;}");
  assertRule("overscroll-behavior-inline:none", ".overscroll-behavior-inline\\:none{overscroll-behavior-inline:none;}");

  assertRule("overscroll-behavior:$x", ".overscroll-behavior\\:\\$x{overscroll-behavior:var(--x);}");
  assertRule("overscroll-behavior:[contain_auto]", ".overscroll-behavior\\:\\[contain_auto\\]{overscroll-behavior:contain auto;}");
  assertRule("overscroll-behavior-x:$x", ".overscroll-behavior-x\\:\\$x{overscroll-behavior-x:var(--x);}");
  assertRule("overscroll-behavior-y:[contain]", ".overscroll-behavior-y\\:\\[contain\\]{overscroll-behavior-y:contain;}");
  assertRule("overscroll-behavior-block:$x", ".overscroll-behavior-block\\:\\$x{overscroll-behavior-block:var(--x);}");
  assertRule("overscroll-behavior-inline:[auto]", ".overscroll-behavior-inline\\:\\[auto\\]{overscroll-behavior-inline:auto;}");

  assertRule("overscroll-behavior:inherit", ".overscroll-behavior\\:inherit{overscroll-behavior:inherit;}");
  assertRule("overscroll-behavior-x:inherit", ".overscroll-behavior-x\\:inherit{overscroll-behavior-x:inherit;}");
  assertRule("overscroll-behavior-y:unset", ".overscroll-behavior-y\\:unset{overscroll-behavior-y:unset;}");
  assertRule("overscroll-behavior-block:inherit", ".overscroll-behavior-block\\:inherit{overscroll-behavior-block:inherit;}");
  assertRule("overscroll-behavior-inline:unset", ".overscroll-behavior-inline\\:unset{overscroll-behavior-inline:unset;}");

  // The classes spell the CSS property out; the former `overscroll*` shorthands
  // and the `a` / `c` direction codes are gone.
  assertRule("overscroll:contain", "");
  assertRule("overscroll:$x", "");
  assertRule("overscroll-x:none", "");
  assertRule("overscroll-y:auto", "");
  assertRule("overscroll-a:contain", "");
  assertRule("overscroll-c:none", "");
  assertRule("overscroll-a:[auto]", "");
  assertRule("overscroll-c:inherit", "");

  assertRule("overscroll-behavior:foo", "");
  assertRule("overscroll-behavior-x:foo", "");
  assertRule("overscroll-behavior-block:foo", "");

  assertMerge(["overscroll-behavior:contain", "overscroll-behavior-x:none"], "overscroll-behavior:contain overscroll-behavior-x:none");
  assertMerge(["overscroll-behavior-x:none", "overscroll-behavior:contain"], "overscroll-behavior:contain");
  assertMerge(["overscroll-behavior:contain", "overscroll-behavior-inline:none"], "overscroll-behavior:contain overscroll-behavior-inline:none");
  assertMerge(["overscroll-behavior-inline:none", "overscroll-behavior:contain"], "overscroll-behavior:contain");
  assertMerge(["overscroll-behavior:auto", "overscroll-behavior:none"], "overscroll-behavior:none");
  assertMerge(["overscroll-behavior-x:auto", "overscroll-behavior-x:none"], "overscroll-behavior-x:none");
  assertMerge(["overscroll-behavior-block:auto", "overscroll-behavior-block:none"], "overscroll-behavior-block:none");
  assertMerge(["overscroll-behavior:auto!", "overscroll-behavior:none"], "overscroll-behavior:auto!");
  assertMerge(["overscroll-behavior:auto@hover", "overscroll-behavior:none"], "overscroll-behavior:auto@hover overscroll-behavior:none");
  assertMerge(["overscroll-behavior:auto@hover", "overscroll-behavior:none@hover"], "overscroll-behavior:none@hover");
});

describe("scroll-snap-type", () => {
  assertRule("scroll-snap-type:none", ".scroll-snap-type\\:none{scroll-snap-type:none;}");
  assertRule("scroll-snap-type:y", ".scroll-snap-type\\:y{scroll-snap-type:y;}");
  assertRule("scroll-snap-type:x-mandatory", ".scroll-snap-type\\:x-mandatory{scroll-snap-type:x mandatory;}");
  assertRule("scroll-snap-type:both-proximity", ".scroll-snap-type\\:both-proximity{scroll-snap-type:both proximity;}");
  assertRule("scroll-snap-type:inline-mandatory", ".scroll-snap-type\\:inline-mandatory{scroll-snap-type:inline mandatory;}");
  assertRule("scroll-snap-type:$x", ".scroll-snap-type\\:\\$x{scroll-snap-type:var(--x);}");
  assertRule("scroll-snap-type:[x_mandatory]", ".scroll-snap-type\\:\\[x_mandatory\\]{scroll-snap-type:x mandatory;}");
  assertRule("snap-type:x-mandatory", "");
  assertRule("scroll-snap:y", "");
});

describe("scroll-snap-align", () => {
  assertRule("scroll-snap-align:start", ".scroll-snap-align\\:start{scroll-snap-align:start;}");
  assertRule("scroll-snap-align:center", ".scroll-snap-align\\:center{scroll-snap-align:center;}");
  assertRule("scroll-snap-align:$x", ".scroll-snap-align\\:\\$x{scroll-snap-align:var(--x);}");
  assertRule("snap-align:center", "");
});

describe("scroll-snap-stop", () => {
  assertRule("scroll-snap-stop:normal", ".scroll-snap-stop\\:normal{scroll-snap-stop:normal;}");
  assertRule("scroll-snap-stop:always", ".scroll-snap-stop\\:always{scroll-snap-stop:always;}");
  assertRule("scroll-snap-stop:[always]", ".scroll-snap-stop\\:\\[always\\]{scroll-snap-stop:always;}");
  assertRule("snap-stop:always", "");
});

describe("scroll-margin", () => {
  assertRule("scroll-m:4", ".scroll-m\\:4{scroll-margin:calc(var(--spacing) * 4);}");
  assertRule("scroll-m-t:4", ".scroll-m-t\\:4{scroll-margin-top:calc(var(--spacing) * 4);}");
  assertRule("scroll-m-r:4", ".scroll-m-r\\:4{scroll-margin-right:calc(var(--spacing) * 4);}");
  assertRule("scroll-m-b:4", ".scroll-m-b\\:4{scroll-margin-bottom:calc(var(--spacing) * 4);}");
  assertRule("scroll-m-l:4", ".scroll-m-l\\:4{scroll-margin-left:calc(var(--spacing) * 4);}");
  assertRule("scroll-m-x:4", ".scroll-m-x\\:4{scroll-margin-left:calc(var(--spacing) * 4);scroll-margin-right:calc(var(--spacing) * 4);}");
  assertRule("scroll-m-y:4", ".scroll-m-y\\:4{scroll-margin-top:calc(var(--spacing) * 4);scroll-margin-bottom:calc(var(--spacing) * 4);}");
  assertRule("scroll-m-inline:4", ".scroll-m-inline\\:4{scroll-margin-inline:calc(var(--spacing) * 4);}");
  assertRule("scroll-m-block:4", ".scroll-m-block\\:4{scroll-margin-block:calc(var(--spacing) * 4);}");
  assertRule("scroll-m-s:4", ".scroll-m-s\\:4{scroll-margin-inline-start:calc(var(--spacing) * 4);}");
  assertRule("scroll-m-e:4", ".scroll-m-e\\:4{scroll-margin-inline-end:calc(var(--spacing) * 4);}");
  assertRule("scroll-m-u:4", ".scroll-m-u\\:4{scroll-margin-block-start:calc(var(--spacing) * 4);}");
  assertRule("scroll-m-n:4", ".scroll-m-n\\:4{scroll-margin-block-end:calc(var(--spacing) * 4);}");
  assertRule("scroll-m-d:4", "");
  assertRule("scroll-m:0", ".scroll-m\\:0{scroll-margin:0;}");
  assertRule("scroll-m:-4", ".scroll-m\\:-4{scroll-margin:calc(var(--spacing) * -4);}");
  assertRule("scroll-m:1/2", "");
  assertRule("scroll-m:auto", "");
  assertRule("scroll-m:a", "");
  assertRule("scroll-m:[10px]", ".scroll-m\\:\\[10px\\]{scroll-margin:10px;}");
  assertRule("scroll-m:[1px_2px]", ".scroll-m\\:\\[1px_2px\\]{scroll-margin:1px 2px;}");
  assertRule("scroll-m:[1px_2px_3px_4px]", ".scroll-m\\:\\[1px_2px_3px_4px\\]{scroll-margin:1px 2px 3px 4px;}");
  assertRule("scroll-m:[1px_2px_3px_4px_5px]", "");
  assertRule("scroll-m:[10%]", "");
  assertRule("scroll-m:[var(--x,_2px)]", ".scroll-m\\:\\[var\\(--x\\,_2px\\)\\]{scroll-margin:var(--x, 2px);}");
  assertRule("scroll-m:[1px_var(--x,)]", ".scroll-m\\:\\[1px_var\\(--x\\,\\)\\]{scroll-margin:1px var(--x,);}");
  assertRule("scroll-m:[var(--x,_inherit)]", ".scroll-m\\:\\[var\\(--x\\,_inherit\\)\\]{scroll-margin:var(--x, inherit);}");
  assertRule("scroll-m:[env(safe-area-inset-top,_revert-layer)]", ".scroll-m\\:\\[env\\(safe-area-inset-top\\,_revert-layer\\)\\]{scroll-margin:env(safe-area-inset-top, revert-layer);}");
  assertRule("scroll-m:[var(--x,_auto)]", "");
  assertRule("scroll-m:[\\76_ar(--x,_auto)]", "");
  assertRule("scroll-m:[var(--x,_10%)]", "");
  assertRule("scroll-m:[var(--x,_inherit_1px)]", "");
  assertRule("scroll-m:[calc(var(--x,_auto)+1px)]", "");
  assertRule("scroll-m:[calc(1rem+2px)]", ".scroll-m\\:\\[calc\\(1rem\\+2px\\)\\]{scroll-margin:calc(1rem + 2px);}");
  assertRule("scroll-m:$x", ".scroll-m\\:\\$x{scroll-margin:var(--x);}");
  assertRule("scroll-m:$x|2px", ".scroll-m\\:\\$x\\|2px{scroll-margin:var(--x, 2px);}");
  assertRule("scroll-m:$x|auto", "");
  assertRule("scroll-m-inline:[1px_2px]", ".scroll-m-inline\\:\\[1px_2px\\]{scroll-margin-inline:1px 2px;}");
  assertRule("scroll-m-inline:[var(--x,_1px)_3px]", ".scroll-m-inline\\:\\[var\\(--x\\,_1px\\)_3px\\]{scroll-margin-inline:var(--x, 1px) 3px;}");
  assertRule("scroll-m-inline:[var(--x,_1px_2px)_3px]", "");
  assertRule("scroll-m-block:[1px_2px]", ".scroll-m-block\\:\\[1px_2px\\]{scroll-margin-block:1px 2px;}");
  assertRule("scroll-m:[var(--x,_1px_2px_3px_4px)_5px]", "");
  assertRule("scroll-m-x:[1px_2px]", "");
  assertRule("scroll-m-t:[1px_2px]", "");
  assertRule("scroll-mx:4", "");
  assertRule("scroll-ms:4", "");

  assertMerge(["scroll-m:4", "scroll-m-x:8"], "scroll-m:4 scroll-m-x:8");
  assertMerge(["scroll-m-x:8", "scroll-m:4"], "scroll-m:4");
  assertMerge(["scroll-m:4", "scroll-m-t:8"], "scroll-m:4 scroll-m-t:8");
  assertMerge(["scroll-m-t:8", "scroll-m:4"], "scroll-m:4");
  assertMerge(["scroll-m:4", "scroll-m-e:8"], "scroll-m:4 scroll-m-e:8");
  assertMerge(["scroll-m-e:8", "scroll-m:4"], "scroll-m:4");
  assertMerge(["scroll-m:4", "scroll-m:8"], "scroll-m:8");

  assertRule(["scroll-m:4", "scroll-m-x:8", "scroll-m-l:12"], ".scroll-m\\:4{scroll-margin:calc(var(--spacing) * 4);}.scroll-m-x\\:8{scroll-margin-left:calc(var(--spacing) * 8);scroll-margin-right:calc(var(--spacing) * 8);}.scroll-m-l\\:12{scroll-margin-left:calc(var(--spacing) * 12);}");
  assertRule(["scroll-m-l:12", "scroll-m-x:8", "scroll-m:4"], ".scroll-m\\:4{scroll-margin:calc(var(--spacing) * 4);}.scroll-m-x\\:8{scroll-margin-left:calc(var(--spacing) * 8);scroll-margin-right:calc(var(--spacing) * 8);}.scroll-m-l\\:12{scroll-margin-left:calc(var(--spacing) * 12);}");
});

describe("scroll-padding", () => {
  assertRule("scroll-p:4", ".scroll-p\\:4{scroll-padding:calc(var(--spacing) * 4);}");
  assertRule("scroll-p-t:4", ".scroll-p-t\\:4{scroll-padding-top:calc(var(--spacing) * 4);}");
  assertRule("scroll-p-r:4", ".scroll-p-r\\:4{scroll-padding-right:calc(var(--spacing) * 4);}");
  assertRule("scroll-p-b:4", ".scroll-p-b\\:4{scroll-padding-bottom:calc(var(--spacing) * 4);}");
  assertRule("scroll-p-l:4", ".scroll-p-l\\:4{scroll-padding-left:calc(var(--spacing) * 4);}");
  assertRule("scroll-p-x:4", ".scroll-p-x\\:4{scroll-padding-left:calc(var(--spacing) * 4);scroll-padding-right:calc(var(--spacing) * 4);}");
  assertRule("scroll-p-y:4", ".scroll-p-y\\:4{scroll-padding-top:calc(var(--spacing) * 4);scroll-padding-bottom:calc(var(--spacing) * 4);}");
  assertRule("scroll-p-inline:4", ".scroll-p-inline\\:4{scroll-padding-inline:calc(var(--spacing) * 4);}");
  assertRule("scroll-p-block:4", ".scroll-p-block\\:4{scroll-padding-block:calc(var(--spacing) * 4);}");
  assertRule("scroll-p-s:4", ".scroll-p-s\\:4{scroll-padding-inline-start:calc(var(--spacing) * 4);}");
  assertRule("scroll-p-e:4", ".scroll-p-e\\:4{scroll-padding-inline-end:calc(var(--spacing) * 4);}");
  assertRule("scroll-p-u:4", ".scroll-p-u\\:4{scroll-padding-block-start:calc(var(--spacing) * 4);}");
  assertRule("scroll-p-n:4", ".scroll-p-n\\:4{scroll-padding-block-end:calc(var(--spacing) * 4);}");
  assertRule("scroll-p-d:4", "");
  assertRule("scroll-p:0", ".scroll-p\\:0{scroll-padding:0;}");
  assertRule("scroll-p:1/2", ".scroll-p\\:1\\/2{scroll-padding:50%;}");
  assertRule("scroll-p:a", "");
  assertRule("scroll-p:auto", ".scroll-p\\:auto{scroll-padding:auto;}");
  assertRule("scroll-p-t:auto", ".scroll-p-t\\:auto{scroll-padding-top:auto;}");
  assertRule("scroll-p:[10px]", ".scroll-p\\:\\[10px\\]{scroll-padding:10px;}");
  assertRule("scroll-p:[10%]", ".scroll-p\\:\\[10\\%\\]{scroll-padding:10%;}");
  assertRule("scroll-p:[auto_2px]", ".scroll-p\\:\\[auto_2px\\]{scroll-padding:auto 2px;}");
  assertRule("scroll-p:$x", ".scroll-p\\:\\$x{scroll-padding:var(--x);}");
  assertRule("scroll-p:$x|2px", ".scroll-p\\:\\$x\\|2px{scroll-padding:var(--x, 2px);}");
  assertRule("scroll-p:$x|auto", ".scroll-p\\:\\$x\\|auto{scroll-padding:var(--x, auto);}");
  assertRule("scroll-p:$x|-2px", "");
  assertRule("scroll-p:inherit", ".scroll-p\\:inherit{scroll-padding:inherit;}");

  // Range is `[0,∞]`: every negative form is rejected, not only bare numerals.
  assertRule("scroll-p:-4", "");
  assertRule("scroll-p:-0.5", "");
  assertRule("scroll-p:-1x", "");
  assertRule("scroll-p:-1/2", "");
  assertRule("scroll-p:1/-2", "");
  assertRule("scroll-p:[-10px]", "");
  assertRule("scroll-p:[-10%]", "");
  assertRule("scroll-p:[10px_-2px]", "");
  assertRule("scroll-p-t:-4", "");
  // Math functions keep CSS's computed-value clamping behavior.
  assertRule("scroll-p:[calc(-2px)]", ".scroll-p\\:\\[calc\\(-2px\\)\\]{scroll-padding:calc(-2px);}");

  // Direction budgets mirror scroll-margin: shorthand takes up to four
  // components, logical pairs take two, and every other suffix takes one.
  assertRule("scroll-p:[1px_2px]", ".scroll-p\\:\\[1px_2px\\]{scroll-padding:1px 2px;}");
  assertRule("scroll-p:[1px_2px_3px_4px]", ".scroll-p\\:\\[1px_2px_3px_4px\\]{scroll-padding:1px 2px 3px 4px;}");
  assertRule("scroll-p:[1px_2px_3px_4px_5px]", "");
  assertRule("scroll-p-inline:[1px_2px]", ".scroll-p-inline\\:\\[1px_2px\\]{scroll-padding-inline:1px 2px;}");
  assertRule("scroll-p-block:[1px_2px]", ".scroll-p-block\\:\\[1px_2px\\]{scroll-padding-block:1px 2px;}");
  assertRule("scroll-p-inline:[1px_2px_3px]", "");
  assertRule("scroll-p-block:[1px_2px_3px]", "");
  assertRule("scroll-p-t:[1px_2px]", "");
  assertRule("scroll-p-r:[1px_2px]", "");
  assertRule("scroll-p-b:[1px_2px]", "");
  assertRule("scroll-p-l:[1px_2px]", "");
  assertRule("scroll-p-s:[1px_2px]", "");
  assertRule("scroll-p-e:[1px_2px]", "");
  assertRule("scroll-p-u:[1px_2px]", "");
  assertRule("scroll-p-n:[1px_2px]", "");
  assertRule("scroll-p-x:[1px_2px]", "");
  assertRule("scroll-p-y:[1px_2px]", "");

  assertRule("scroll-px:4", "");
  assertRule("scroll-ps:4", "");

  assertMerge(["scroll-p:4", "scroll-p-x:8"], "scroll-p:4 scroll-p-x:8");
  assertMerge(["scroll-p-x:8", "scroll-p:4"], "scroll-p:4");
  assertMerge(["scroll-p:4", "scroll-p-t:8"], "scroll-p:4 scroll-p-t:8");
  assertMerge(["scroll-p-t:8", "scroll-p:4"], "scroll-p:4");
  assertMerge(["scroll-p:4", "scroll-p-e:8"], "scroll-p:4 scroll-p-e:8");
  assertMerge(["scroll-p-e:8", "scroll-p:4"], "scroll-p:4");
  assertMerge(["scroll-p:4", "scroll-p:8"], "scroll-p:8");

  assertRule(["scroll-p:4", "scroll-p-y:8", "scroll-p-t:12"], ".scroll-p\\:4{scroll-padding:calc(var(--spacing) * 4);}.scroll-p-y\\:8{scroll-padding-top:calc(var(--spacing) * 8);scroll-padding-bottom:calc(var(--spacing) * 8);}.scroll-p-t\\:12{scroll-padding-top:calc(var(--spacing) * 12);}");
  assertRule(["scroll-p-t:12", "scroll-p-y:8", "scroll-p:4"], ".scroll-p\\:4{scroll-padding:calc(var(--spacing) * 4);}.scroll-p-y\\:8{scroll-padding-top:calc(var(--spacing) * 8);scroll-padding-bottom:calc(var(--spacing) * 8);}.scroll-p-t\\:12{scroll-padding-top:calc(var(--spacing) * 12);}");
});

describe("scrollbar", () => {
  assertRule("scrollbar-width:auto", ".scrollbar-width\\:auto{scrollbar-width:auto;}");
  assertRule("scrollbar-width:thin", ".scrollbar-width\\:thin{scrollbar-width:thin;}");
  assertRule("scrollbar-width:none", ".scrollbar-width\\:none{scrollbar-width:none;}");
  assertRule("scrollbar-gutter:auto", ".scrollbar-gutter\\:auto{scrollbar-gutter:auto;}");
  assertRule("scrollbar-gutter:stable", ".scrollbar-gutter\\:stable{scrollbar-gutter:stable;}");
  assertRule("scrollbar-gutter:both-edges", "");
  assertRule("scrollbar-color:auto", ".scrollbar-color\\:auto{scrollbar-color:auto;}");
  assertRule("scrollbar-color:[red_blue]", ".scrollbar-color\\:\\[red_blue\\]{scrollbar-color:red blue;}");
  assertRule("scrollbar-color:[lab(50%_40_59.5)_transparent]", ".scrollbar-color\\:\\[lab\\(50\\%_40_59\\.5\\)_transparent\\]{scrollbar-color:lab(50% 40 59.5) transparent;}");
  assertRule("scrollbar-color:$x", ".scrollbar-color\\:\\$x{scrollbar-color:var(--x);}");
  assertRule("scrollbar-color:$x|auto", ".scrollbar-color\\:\\$x\\|auto{scrollbar-color:var(--x, auto);}");
  assertRule("scrollbar-color:red-800", "");
  assertRule("scrollbar-color:red", "");
  assertRule("scrollbar-color:current", "");
  assertRule("scrollbar-color:rgb(0,0,0)", "");
  assertRule("scrollbar-color:[red]", ".scrollbar-color\\:\\[red\\]{scrollbar-color:red;}");
  assertRule("scrollbar-color:[red_blue_green]", "");
  assertRule("scrollbar-color:red-800/50", "");
  assertRule("scrollbar-width:$x", ".scrollbar-width\\:\\$x{scrollbar-width:var(--x);}");
  assertRule("scrollbar-gutter:[stable]", ".scrollbar-gutter\\:\\[stable\\]{scrollbar-gutter:stable;}");
});

describe("scrollbar-thumb / scrollbar-track (composable halves of scrollbar-color)", () => {
  const COMPOSITE = "scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);";
  assertRule("scrollbar-thumb:red-500", `.scrollbar-thumb\\:red-500{--T-scrollbar-thumb:var(--color-red-500);${COMPOSITE}}`);
  assertRule("scrollbar-thumb:black", `.scrollbar-thumb\\:black{--T-scrollbar-thumb:black;${COMPOSITE}}`);
  assertRule("scrollbar-thumb:current", `.scrollbar-thumb\\:current{--T-scrollbar-thumb:currentColor;${COMPOSITE}}`);
  assertRule("scrollbar-thumb:[#abc]", `.scrollbar-thumb\\:\\[\\#abc\\]{--T-scrollbar-thumb:#abc;${COMPOSITE}}`);
  assertRule("scrollbar-thumb:$x", `.scrollbar-thumb\\:\\$x{--T-scrollbar-thumb:var(--x);${COMPOSITE}}`);
  assertRule("scrollbar-thumb:red-500/50", `.scrollbar-thumb\\:red-500\\/50{--T-scrollbar-thumb:color-mix(in oklab, var(--color-red-500) 50%, transparent);${COMPOSITE}}`);
  assertRule("scrollbar-track:gray-150", `.scrollbar-track\\:gray-150{--T-scrollbar-track:var(--color-gray-150);${COMPOSITE}}`);
  assertRule("scrollbar-track:transparent", `.scrollbar-track\\:transparent{--T-scrollbar-track:transparent;${COMPOSITE}}`);
  assertRule("scrollbar-track:$x", `.scrollbar-track\\:\\$x{--T-scrollbar-track:var(--x);${COMPOSITE}}`);
  assertRule("scrollbar-thumb:red-20", "");
  assertRule("scrollbar-track:blue-77", "");
  assertRule(["scrollbar-thumb:red-500", "scrollbar-track:gray-150"], `.scrollbar-thumb\\:red-500{--T-scrollbar-thumb:var(--color-red-500);${COMPOSITE}}.scrollbar-track\\:gray-150{--T-scrollbar-track:var(--color-gray-150);${COMPOSITE}}`);
});

describe("scrollbar shorthand values are unsupported", () => {
  assertRule("scrollbar:thin", "");
});

describe("W3C: scrollbar global keywords", () => {
  assertRule("scrollbar-width:inherit", ".scrollbar-width\\:inherit{scrollbar-width:inherit;}");
  assertRule("scrollbar-gutter:inherit", ".scrollbar-gutter\\:inherit{scrollbar-gutter:inherit;}");
  assertRule("scroll-snap-type:inherit", ".scroll-snap-type\\:inherit{scroll-snap-type:inherit;}");
  assertRule("scroll-snap-stop:revert", ".scroll-snap-stop\\:revert{scroll-snap-stop:revert;}");
});

describe("scroll-timeline / view-timeline (definition side)", () => {
  assertRule("scroll-timeline-name:none", ".scroll-timeline-name\\:none{scroll-timeline-name:none;}");
  assertRule("scroll-timeline-name:--t", ".scroll-timeline-name\\:--t{scroll-timeline-name:--t;}");
  assertRule("scroll-timeline-name:--t,--page", ".scroll-timeline-name\\:--t\\,--page{scroll-timeline-name:--t,--page;}");
  assertRule("scroll-timeline-name:main", "");
  // Raw escape hatch: structural checks only; ident validation binds bare
  // spellings only.
  assertRule("scroll-timeline-name:[main]", ".scroll-timeline-name\\:\\[main\\]{scroll-timeline-name:main;}");
  assertRule("scroll-timeline-name:[none]", ".scroll-timeline-name\\:\\[none\\]{scroll-timeline-name:none;}");
  // An underscore is a valid ident character, so the lone bracketed dashed
  // ident takes the uniform var() decode; write two names with a comma list.
  assertRule("scroll-timeline-name:[--t_--page]", ".scroll-timeline-name\\:\\[--t_--page\\]{scroll-timeline-name:var(--t_--page);}");
  assertRule("view-timeline-name:--v", ".view-timeline-name\\:--v{view-timeline-name:--v;}");
  assertRule("view-timeline-name:main", "");
  assertRule("view-timeline-name:[main]", ".view-timeline-name\\:\\[main\\]{view-timeline-name:main;}");
  assertRule("view-timeline-name:[none]", ".view-timeline-name\\:\\[none\\]{view-timeline-name:none;}");
  assertRule("timeline-scope:[none]", ".timeline-scope\\:\\[none\\]{timeline-scope:none;}");
  assertRule("timeline-scope:none", ".timeline-scope\\:none{timeline-scope:none;}");
  assertRule("timeline-scope:--reveal", ".timeline-scope\\:--reveal{timeline-scope:--reveal;}");
  assertRule("timeline-scope:--reveal,--page", ".timeline-scope\\:--reveal\\,--page{timeline-scope:--reveal,--page;}");
  assertRule("timeline-scope:[--reveal,--page]", ".timeline-scope\\:\\[--reveal\\,--page\\]{timeline-scope:--reveal,--page;}");
  assertRule("timeline-scope:$scope", ".timeline-scope\\:\\$scope{timeline-scope:var(--scope);}");
  assertRule("timeline-scope:inherit", ".timeline-scope\\:inherit{timeline-scope:inherit;}");
  assertRule("timeline-scope:main", "");
  assertRule("scroll-timeline-axis:block", ".scroll-timeline-axis\\:block{scroll-timeline-axis:block;}");
  assertRule("view-timeline-axis:inline", ".view-timeline-axis\\:inline{view-timeline-axis:inline;}");
  assertRule("scroll-timeline-axis:foo", "");
  assertRule("view-timeline-inset:auto", ".view-timeline-inset\\:auto{view-timeline-inset:auto;}");
  assertRule("view-timeline-inset:a", "");
  // Bare numbers use the spacing scale, matching `gap:` / `p:`.
  assertRule("view-timeline-inset:4", ".view-timeline-inset\\:4{view-timeline-inset:calc(var(--spacing) * 4);}");
  assertRule("view-timeline-inset:0.5", ".view-timeline-inset\\:0\\.5{view-timeline-inset:calc(var(--spacing) * 0.5);}");
  assertRule("view-timeline-inset:0", ".view-timeline-inset\\:0{view-timeline-inset:0;}");
  assertRule("view-timeline-inset:-4", ".view-timeline-inset\\:-4{view-timeline-inset:calc(var(--spacing) * -4);}");
  assertRule("view-timeline-inset:1/2", ".view-timeline-inset\\:1\\/2{view-timeline-inset:50%;}");
  assertRule("view-timeline-inset:10px", ".view-timeline-inset\\:10px{view-timeline-inset:10px;}");
  assertRule("view-timeline-inset:[10px_20px]", ".view-timeline-inset\\:\\[10px_20px\\]{view-timeline-inset:10px 20px;}");
  assertRule("view-timeline-inset:$x", ".view-timeline-inset\\:\\$x{view-timeline-inset:var(--x);}");
  assertRule("scroll-timeline:--t", "");
  assertRule("view-timeline:--v", "");

  assertMerge(["scroll-timeline-name:--reveal", "scroll-timeline-name:--page"], "scroll-timeline-name:--page");
  assertMerge(["scroll-timeline-axis:block", "scroll-timeline-axis:inline"], "scroll-timeline-axis:inline");
  assertMerge(["timeline-scope:--reveal", "timeline-scope:--page"], "timeline-scope:--page");
  assertMerge(["view-timeline-name:--reveal", "view-timeline-name:--page"], "view-timeline-name:--page");
  assertMerge(["view-timeline-axis:block", "view-timeline-axis:inline"], "view-timeline-axis:inline");
});

describe("scroll-marker-group / scroll-target-group", () => {
  assertRule("scroll-marker-group:none", ".scroll-marker-group\\:none{scroll-marker-group:none;}");
  assertRule("scroll-marker-group:before", ".scroll-marker-group\\:before{scroll-marker-group:before;}");
  assertRule("scroll-marker-group:after", ".scroll-marker-group\\:after{scroll-marker-group:after;}");
  assertRule("scroll-marker-group:tabs", ".scroll-marker-group\\:tabs{scroll-marker-group:tabs;}");
  assertRule("scroll-marker-group:[before_tabs]", ".scroll-marker-group\\:\\[before_tabs\\]{scroll-marker-group:before tabs;}");
  assertRule("scroll-marker-group:$group", ".scroll-marker-group\\:\\$group{scroll-marker-group:var(--group);}");
  assertRule("scroll-marker-group:inherit", ".scroll-marker-group\\:inherit{scroll-marker-group:inherit;}");
  assertRule("scroll-marker-group:foo", "");

  assertRule("scroll-target-group:none", ".scroll-target-group\\:none{scroll-target-group:none;}");
  assertRule("scroll-target-group:auto", ".scroll-target-group\\:auto{scroll-target-group:auto;}");
  assertRule("scroll-target-group:$group", ".scroll-target-group\\:\\$group{scroll-target-group:var(--group);}");
  assertRule("scroll-target-group:inherit", ".scroll-target-group\\:inherit{scroll-target-group:inherit;}");
  assertRule("scroll-target-group:tabs", "");

  assertMerge(["scroll-marker-group:before", "scroll-marker-group:after"], "scroll-marker-group:after");
  assertMerge(["scroll-target-group:none", "scroll-target-group:auto"], "scroll-target-group:auto");
});

describe("removed scroll-start-target", () => {
  assertRule("scroll-start-target:auto", "");
});

describe("scroll-initial-target", () => {
  assertRule("scroll-initial-target:none", ".scroll-initial-target\\:none{scroll-initial-target:none;}");
  assertRule("scroll-initial-target:nearest", ".scroll-initial-target\\:nearest{scroll-initial-target:nearest;}");
  assertRule("scroll-initial-target:$target", ".scroll-initial-target\\:\\$target{scroll-initial-target:var(--target);}");
  assertRule("scroll-initial-target:inherit", ".scroll-initial-target\\:inherit{scroll-initial-target:inherit;}");
  assertRule("scroll-initial-target:auto", "");

  assertMerge(["scroll-initial-target:none", "scroll-initial-target:nearest"], "scroll-initial-target:nearest");
});
