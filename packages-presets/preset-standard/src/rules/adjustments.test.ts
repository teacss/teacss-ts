import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("appearance", () => {
  assertRule("appearance:inherit", ".appearance\\:inherit{appearance:inherit;}");
  assertRule("appearance:initial", ".appearance\\:initial{appearance:initial;}");
  assertRule("appearance:revert", ".appearance\\:revert{appearance:revert;}");
  assertRule("appearance:revert-layer", ".appearance\\:revert-layer{appearance:revert-layer;}");
  assertRule("appearance:unset", ".appearance\\:unset{appearance:unset;}");
  assertRule("appearance:none", ".appearance\\:none{appearance:none;}");
  assertRule("appearance:auto", ".appearance\\:auto{appearance:auto;}");
  assertRule("appearance:textfield", ".appearance\\:textfield{appearance:textfield;}");

  assertRule("appearance:menulist-button", ".appearance\\:menulist-button{appearance:menulist-button;}");
  assertRule("appearance:button", ".appearance\\:button{appearance:button;}");
  assertRule("appearance:searchfield", ".appearance\\:searchfield{appearance:searchfield;}");
  assertRule("appearance:textarea", ".appearance\\:textarea{appearance:textarea;}");
  assertRule("appearance:push-button", ".appearance\\:push-button{appearance:push-button;}");
  assertRule("appearance:slider-horizontal", ".appearance\\:slider-horizontal{appearance:slider-horizontal;}");
  assertRule("appearance:checkbox", ".appearance\\:checkbox{appearance:checkbox;}");
  assertRule("appearance:square-button", ".appearance\\:square-button{appearance:square-button;}");
  assertRule("appearance:menulist", ".appearance\\:menulist{appearance:menulist;}");
  assertRule("appearance:listbox", ".appearance\\:listbox{appearance:listbox;}");
  assertRule("appearance:meter", ".appearance\\:meter{appearance:meter;}");
  assertRule("appearance:progress-bar", ".appearance\\:progress-bar{appearance:progress-bar;}");
  assertRule("appearance:radio", ".appearance\\:radio{appearance:radio;}");
  assertRule("appearance:base", ".appearance\\:base{appearance:base;}");
  assertRule("appearance:base-select", ".appearance\\:base-select{appearance:base-select;}");

  assertRule("appearance:[foo]", ".appearance\\:\\[foo\\]{appearance:foo;}");
  assertRule("appearance:$x", ".appearance\\:\\$x{appearance:var(--x);}");
});

describe("accent-color", () => {
  assertRule("accent-color:blue-800", ".accent-color\\:blue-800{accent-color:var(--color-blue-800);}");

  assertRule("accent:blue-800", "");

  assertRule("accent-color:auto", ".accent-color\\:auto{accent-color:auto;}");
  assertRule("accent-color:current", ".accent-color\\:current{accent-color:currentColor;}");
  assertRule("accent-color:[#abc]", ".accent-color\\:\\[\\#abc\\]{accent-color:#abc;}");
  assertRule("accent-color:$x", ".accent-color\\:\\$x{accent-color:var(--x);}");
  assertRule("accent-color:blue-800/50", ".accent-color\\:blue-800\\/50{accent-color:color-mix(in oklab, var(--color-blue-800) 50%, transparent);}");
  assertRule("accent-color:blue-800!", ".accent-color\\:blue-800\\!{accent-color:var(--color-blue-800) !important;}");

  assertRule("accent-color:red-13", "");
});

describe("caret-color", () => {
  assertRule("caret-color:blue-800", ".caret-color\\:blue-800{caret-color:var(--color-blue-800);}");

  assertRule("caret:blue-800", "");

  assertRule("caret-color:auto", ".caret-color\\:auto{caret-color:auto;}");
  assertRule("caret-color:current", ".caret-color\\:current{caret-color:currentColor;}");
  assertRule("caret-color:[#abc]", ".caret-color\\:\\[\\#abc\\]{caret-color:#abc;}");
  assertRule("caret-color:$x", ".caret-color\\:\\$x{caret-color:var(--x);}");
  assertRule("caret-color:blue-800/50", ".caret-color\\:blue-800\\/50{caret-color:color-mix(in oklab, var(--color-blue-800) 50%, transparent);}");
  assertRule("caret-color:red-800!", ".caret-color\\:red-800\\!{caret-color:var(--color-red-800) !important;}");

  assertRule("caret-color:red-20", "");
});

describe("color-scheme", () => {
  assertRule("color-scheme:inherit", ".color-scheme\\:inherit{color-scheme:inherit;}");
  assertRule("color-scheme:initial", ".color-scheme\\:initial{color-scheme:initial;}");
  assertRule("color-scheme:revert", ".color-scheme\\:revert{color-scheme:revert;}");
  assertRule("color-scheme:revert-layer", ".color-scheme\\:revert-layer{color-scheme:revert-layer;}");
  assertRule("color-scheme:unset", ".color-scheme\\:unset{color-scheme:unset;}");
  assertRule("color-scheme:normal", ".color-scheme\\:normal{color-scheme:normal;}");
  assertRule("color-scheme:dark", ".color-scheme\\:dark{color-scheme:dark;}");
  assertRule("color-scheme:light", ".color-scheme\\:light{color-scheme:light;}");
  assertRule("color-scheme:light-dark", ".color-scheme\\:light-dark{color-scheme:light dark;}");
  assertRule("color-scheme:dark-light", ".color-scheme\\:dark-light{color-scheme:dark light;}");
  assertRule("color-scheme:only-dark", ".color-scheme\\:only-dark{color-scheme:only dark;}");
  assertRule("color-scheme:only-light", ".color-scheme\\:only-light{color-scheme:only light;}");

  assertRule("scheme:dark", "");

  assertRule("color-scheme:[only_dark]", ".color-scheme\\:\\[only_dark\\]{color-scheme:only dark;}");
  assertRule("color-scheme:$x", ".color-scheme\\:\\$x{color-scheme:var(--x);}");
});

describe("cursor", () => {
  assertRule("cursor:inherit", ".cursor\\:inherit{cursor:inherit;}");
  assertRule("cursor:initial", ".cursor\\:initial{cursor:initial;}");
  assertRule("cursor:revert", ".cursor\\:revert{cursor:revert;}");
  assertRule("cursor:revert-layer", ".cursor\\:revert-layer{cursor:revert-layer;}");
  assertRule("cursor:unset", ".cursor\\:unset{cursor:unset;}");
  assertRule("cursor:auto", ".cursor\\:auto{cursor:auto;}");
  assertRule("cursor:default", ".cursor\\:default{cursor:default;}");
  assertRule("cursor:none", ".cursor\\:none{cursor:none;}");
  assertRule("cursor:context-menu", ".cursor\\:context-menu{cursor:context-menu;}");
  assertRule("cursor:help", ".cursor\\:help{cursor:help;}");
  assertRule("cursor:pointer", ".cursor\\:pointer{cursor:pointer;}");
  assertRule("cursor:progress", ".cursor\\:progress{cursor:progress;}");
  assertRule("cursor:wait", ".cursor\\:wait{cursor:wait;}");
  assertRule("cursor:cell", ".cursor\\:cell{cursor:cell;}");
  assertRule("cursor:crosshair", ".cursor\\:crosshair{cursor:crosshair;}");
  assertRule("cursor:text", ".cursor\\:text{cursor:text;}");
  assertRule("cursor:vertical-text", ".cursor\\:vertical-text{cursor:vertical-text;}");
  assertRule("cursor:alias", ".cursor\\:alias{cursor:alias;}");
  assertRule("cursor:copy", ".cursor\\:copy{cursor:copy;}");
  assertRule("cursor:move", ".cursor\\:move{cursor:move;}");
  assertRule("cursor:no-drop", ".cursor\\:no-drop{cursor:no-drop;}");
  assertRule("cursor:not-allowed", ".cursor\\:not-allowed{cursor:not-allowed;}");
  assertRule("cursor:grab", ".cursor\\:grab{cursor:grab;}");
  assertRule("cursor:grabbing", ".cursor\\:grabbing{cursor:grabbing;}");
  assertRule("cursor:all-scroll", ".cursor\\:all-scroll{cursor:all-scroll;}");
  assertRule("cursor:col-resize", ".cursor\\:col-resize{cursor:col-resize;}");
  assertRule("cursor:row-resize", ".cursor\\:row-resize{cursor:row-resize;}");
  assertRule("cursor:n-resize", ".cursor\\:n-resize{cursor:n-resize;}");
  assertRule("cursor:e-resize", ".cursor\\:e-resize{cursor:e-resize;}");
  assertRule("cursor:s-resize", ".cursor\\:s-resize{cursor:s-resize;}");
  assertRule("cursor:w-resize", ".cursor\\:w-resize{cursor:w-resize;}");
  assertRule("cursor:ne-resize", ".cursor\\:ne-resize{cursor:ne-resize;}");
  assertRule("cursor:nw-resize", ".cursor\\:nw-resize{cursor:nw-resize;}");
  assertRule("cursor:se-resize", ".cursor\\:se-resize{cursor:se-resize;}");
  assertRule("cursor:sw-resize", ".cursor\\:sw-resize{cursor:sw-resize;}");
  assertRule("cursor:ew-resize", ".cursor\\:ew-resize{cursor:ew-resize;}");
  assertRule("cursor:ns-resize", ".cursor\\:ns-resize{cursor:ns-resize;}");
  assertRule("cursor:nesw-resize", ".cursor\\:nesw-resize{cursor:nesw-resize;}");
  assertRule("cursor:nwse-resize", ".cursor\\:nwse-resize{cursor:nwse-resize;}");
  assertRule("cursor:zoom-in", ".cursor\\:zoom-in{cursor:zoom-in;}");
  assertRule("cursor:zoom-out", ".cursor\\:zoom-out{cursor:zoom-out;}");

  assertRule("cursor:[url(hand.cur)]", ".cursor\\:\\[url\\(hand\\.cur\\)\\]{cursor:url(hand.cur);}");
  assertRule("cursor:$x", ".cursor\\:\\$x{cursor:var(--x);}");
});

describe("field-sizing", () => {
  assertRule("field-sizing:inherit", ".field-sizing\\:inherit{field-sizing:inherit;}");
  assertRule("field-sizing:initial", ".field-sizing\\:initial{field-sizing:initial;}");
  assertRule("field-sizing:revert", ".field-sizing\\:revert{field-sizing:revert;}");
  assertRule("field-sizing:revert-layer", ".field-sizing\\:revert-layer{field-sizing:revert-layer;}");
  assertRule("field-sizing:unset", ".field-sizing\\:unset{field-sizing:unset;}");
  assertRule("field-sizing:fixed", ".field-sizing\\:fixed{field-sizing:fixed;}");
  assertRule("field-sizing:content", ".field-sizing\\:content{field-sizing:content;}");

  assertRule("field-sizing:$x", ".field-sizing\\:\\$x{field-sizing:var(--x);}");
});

describe("pointer-events", () => {
  assertRule("pointer-events:inherit", ".pointer-events\\:inherit{pointer-events:inherit;}");
  assertRule("pointer-events:initial", ".pointer-events\\:initial{pointer-events:initial;}");
  assertRule("pointer-events:revert", ".pointer-events\\:revert{pointer-events:revert;}");
  assertRule("pointer-events:revert-layer", ".pointer-events\\:revert-layer{pointer-events:revert-layer;}");
  assertRule("pointer-events:unset", ".pointer-events\\:unset{pointer-events:unset;}");
  assertRule("pointer-events:auto", ".pointer-events\\:auto{pointer-events:auto;}");
  assertRule("pointer-events:none", ".pointer-events\\:none{pointer-events:none;}");

  assertRule("pointer-events:visiblePainted", ".pointer-events\\:visiblePainted{pointer-events:visiblePainted;}");
  assertRule("pointer-events:visibleFill", ".pointer-events\\:visibleFill{pointer-events:visibleFill;}");
  assertRule("pointer-events:visibleStroke", ".pointer-events\\:visibleStroke{pointer-events:visibleStroke;}");
  assertRule("pointer-events:visible", ".pointer-events\\:visible{pointer-events:visible;}");
  assertRule("pointer-events:painted", ".pointer-events\\:painted{pointer-events:painted;}");
  assertRule("pointer-events:fill", ".pointer-events\\:fill{pointer-events:fill;}");
  assertRule("pointer-events:stroke", ".pointer-events\\:stroke{pointer-events:stroke;}");
  assertRule("pointer-events:all", ".pointer-events\\:all{pointer-events:all;}");
  assertRule("pointer-events:bounding-box", ".pointer-events\\:bounding-box{pointer-events:bounding-box;}");

  assertRule("pointer-events:$x", ".pointer-events\\:\\$x{pointer-events:var(--x);}");
});

describe("resize", () => {
  assertRule("resize:inherit", ".resize\\:inherit{resize:inherit;}");
  assertRule("resize:initial", ".resize\\:initial{resize:initial;}");
  assertRule("resize:revert", ".resize\\:revert{resize:revert;}");
  assertRule("resize:revert-layer", ".resize\\:revert-layer{resize:revert-layer;}");
  assertRule("resize:unset", ".resize\\:unset{resize:unset;}");
  assertRule("resize:none", ".resize\\:none{resize:none;}");
  assertRule("resize:both", ".resize\\:both{resize:both;}");
  assertRule("resize:x", ".resize\\:x{resize:horizontal;}");
  assertRule("resize:y", ".resize\\:y{resize:vertical;}");

  assertRule("resize:horizontal", ".resize\\:horizontal{resize:horizontal;}");
  assertRule("resize:vertical", ".resize\\:vertical{resize:vertical;}");
  assertRule("resize:block", ".resize\\:block{resize:block;}");
  assertRule("resize:inline", ".resize\\:inline{resize:inline;}");

  assertRule("resize:$x", ".resize\\:\\$x{resize:var(--x);}");
});

describe("touch-action", () => {
  assertRule("touch-action:inherit", ".touch-action\\:inherit{touch-action:inherit;}");
  assertRule("touch-action:initial", ".touch-action\\:initial{touch-action:initial;}");
  assertRule("touch-action:revert", ".touch-action\\:revert{touch-action:revert;}");
  assertRule("touch-action:revert-layer", ".touch-action\\:revert-layer{touch-action:revert-layer;}");
  assertRule("touch-action:unset", ".touch-action\\:unset{touch-action:unset;}");
  assertRule("touch-action:auto", ".touch-action\\:auto{touch-action:auto;}");
  assertRule("touch-action:none", ".touch-action\\:none{touch-action:none;}");
  assertRule("touch-action:pan-x", ".touch-action\\:pan-x{touch-action:pan-x;}");
  assertRule("touch-action:pan-y", ".touch-action\\:pan-y{touch-action:pan-y;}");
  assertRule("touch-action:pan-left", ".touch-action\\:pan-left{touch-action:pan-left;}");
  assertRule("touch-action:pan-right", ".touch-action\\:pan-right{touch-action:pan-right;}");
  assertRule("touch-action:pan-up", ".touch-action\\:pan-up{touch-action:pan-up;}");
  assertRule("touch-action:pan-down", ".touch-action\\:pan-down{touch-action:pan-down;}");
  assertRule("touch-action:pinch-zoom", ".touch-action\\:pinch-zoom{touch-action:pinch-zoom;}");
  assertRule("touch-action:manipulation", ".touch-action\\:manipulation{touch-action:manipulation;}");

  assertRule("touch-action:[pan-x_pan-y]", ".touch-action\\:\\[pan-x_pan-y\\]{touch-action:pan-x pan-y;}");
  assertRule("touch-action:$x", ".touch-action\\:\\$x{touch-action:var(--x);}");
});

describe("user-select", () => {
  assertRule("user-select:inherit", ".user-select\\:inherit{user-select:inherit;}");
  assertRule("user-select:initial", ".user-select\\:initial{user-select:initial;}");
  assertRule("user-select:revert", ".user-select\\:revert{user-select:revert;}");
  assertRule("user-select:revert-layer", ".user-select\\:revert-layer{user-select:revert-layer;}");
  assertRule("user-select:unset", ".user-select\\:unset{user-select:unset;}");
  assertRule("user-select:auto", ".user-select\\:auto{user-select:auto;}");
  assertRule("user-select:text", ".user-select\\:text{user-select:text;}");
  assertRule("user-select:none", ".user-select\\:none{user-select:none;}");
  assertRule("user-select:contain", ".user-select\\:contain{user-select:contain;}");
  assertRule("user-select:all", ".user-select\\:all{user-select:all;}");

  assertRule("user-select:$x", ".user-select\\:\\$x{user-select:var(--x);}");
});

describe("user-drag", () => {
  assertRule("user-drag:none", ".user-drag\\:none{user-drag:none;}");
  assertRule("user-drag:element", ".user-drag\\:element{user-drag:element;}");
  assertRule("user-drag:auto", ".user-drag\\:auto{user-drag:auto;}");
  assertRule("user-drag:inherit", ".user-drag\\:inherit{user-drag:inherit;}");

  assertRule("user-drag:$x", ".user-drag\\:\\$x{user-drag:var(--x);}");
});

describe("caret-shape / print-color-adjust", () => {
  assertRule("caret-shape:bar", ".caret-shape\\:bar{caret-shape:bar;}");
  assertRule("caret-shape:block", ".caret-shape\\:block{caret-shape:block;}");
  assertRule("caret-shape:underscore", ".caret-shape\\:underscore{caret-shape:underscore;}");
  assertRule("caret-shape:$x", ".caret-shape\\:\\$x{caret-shape:var(--x);}");
  assertRule("caret-shape:foo", "");
  assertRule("print-color-adjust:exact", ".print-color-adjust\\:exact{print-color-adjust:exact;}");
  assertRule("print-color-adjust:economy", ".print-color-adjust\\:economy{print-color-adjust:economy;}");
  assertRule("print-color-adjust:foo", "");

  assertRule("caret:red-500", "");
});

describe("forced-color-adjust", () => {
  assertRule("forced-color-adjust:inherit", ".forced-color-adjust\\:inherit{forced-color-adjust:inherit;}");
  assertRule("forced-color-adjust:initial", ".forced-color-adjust\\:initial{forced-color-adjust:initial;}");
  assertRule("forced-color-adjust:revert", ".forced-color-adjust\\:revert{forced-color-adjust:revert;}");
  assertRule("forced-color-adjust:revert-layer", ".forced-color-adjust\\:revert-layer{forced-color-adjust:revert-layer;}");
  assertRule("forced-color-adjust:unset", ".forced-color-adjust\\:unset{forced-color-adjust:unset;}");
  assertRule("forced-color-adjust:auto", ".forced-color-adjust\\:auto{forced-color-adjust:auto;}");
  assertRule("forced-color-adjust:none", ".forced-color-adjust\\:none{forced-color-adjust:none;}");
  assertRule("forced-color-adjust:preserve-parent-color", ".forced-color-adjust\\:preserve-parent-color{forced-color-adjust:preserve-parent-color;}");
  assertRule("forced-color-adjust:inherit!", ".forced-color-adjust\\:inherit\\!{forced-color-adjust:inherit !important;}");
  assertRule("forced-color-adjust:initial!", ".forced-color-adjust\\:initial\\!{forced-color-adjust:initial !important;}");
  assertRule("forced-color-adjust:revert!", ".forced-color-adjust\\:revert\\!{forced-color-adjust:revert !important;}");
  assertRule("forced-color-adjust:revert-layer!", ".forced-color-adjust\\:revert-layer\\!{forced-color-adjust:revert-layer !important;}");
  assertRule("forced-color-adjust:unset!", ".forced-color-adjust\\:unset\\!{forced-color-adjust:unset !important;}");
  assertRule("forced-color-adjust:auto!", ".forced-color-adjust\\:auto\\!{forced-color-adjust:auto !important;}");
  assertRule("forced-color-adjust:none!", ".forced-color-adjust\\:none\\!{forced-color-adjust:none !important;}");
  assertRule("forced-color-adjust:preserve-parent-color!", ".forced-color-adjust\\:preserve-parent-color\\!{forced-color-adjust:preserve-parent-color !important;}");

  assertMerge(["forced-color-adjust:inherit", "forced-color-adjust:initial"], "forced-color-adjust:initial");
  assertMerge(["forced-color-adjust:initial", "forced-color-adjust:revert"], "forced-color-adjust:revert");
  assertMerge(["forced-color-adjust:revert", "forced-color-adjust:revert-layer"], "forced-color-adjust:revert-layer");
  assertMerge(["forced-color-adjust:revert-layer", "forced-color-adjust:unset"], "forced-color-adjust:unset");
  assertMerge(["forced-color-adjust:unset", "forced-color-adjust:auto"], "forced-color-adjust:auto");
  assertMerge(["forced-color-adjust:auto", "forced-color-adjust:none"], "forced-color-adjust:none");
  assertMerge(["forced-color-adjust:none", "forced-color-adjust:preserve-parent-color"], "forced-color-adjust:preserve-parent-color");
  assertMerge(["forced-color-adjust:preserve-parent-color", "forced-color-adjust:inherit"], "forced-color-adjust:inherit");
  assertMerge(["forced-color-adjust:auto!", "forced-color-adjust:none"], "forced-color-adjust:auto!");
  assertMerge(["forced-color-adjust:auto", "forced-color-adjust:none!"], "forced-color-adjust:none!");
  assertMerge(["forced-color-adjust:auto!", "forced-color-adjust:none!"], "forced-color-adjust:none!");
  assertMerge(["forced-color-adjust:auto@hover", "forced-color-adjust:none"], "forced-color-adjust:auto@hover forced-color-adjust:none");
  assertMerge(["forced-color-adjust:auto@hover", "forced-color-adjust:none@hover"], "forced-color-adjust:none@hover");
  assertMerge(["forced-color-adjust:none", "sr:only"], "forced-color-adjust:none sr:only");
});

describe("dynamic-range-limit", () => {
  assertRule("dynamic-range-limit:standard", ".dynamic-range-limit\\:standard{dynamic-range-limit:standard;}");
  assertRule("dynamic-range-limit:no-limit", ".dynamic-range-limit\\:no-limit{dynamic-range-limit:no-limit;}");
  assertRule("dynamic-range-limit:constrained", ".dynamic-range-limit\\:constrained{dynamic-range-limit:constrained;}");
  assertRule("dynamic-range-limit:inherit", ".dynamic-range-limit\\:inherit{dynamic-range-limit:inherit;}");
  assertRule("dynamic-range-limit:$hdr", ".dynamic-range-limit\\:\\$hdr{dynamic-range-limit:var(--hdr);}");
  assertRule("dynamic-range-limit:[dynamic-range-limit-mix(standard_40%,no-limit_60%)]", ".dynamic-range-limit\\:\\[dynamic-range-limit-mix\\(standard_40\\%\\,no-limit_60\\%\\)\\]{dynamic-range-limit:dynamic-range-limit-mix(standard 40%,no-limit 60%);}");

  assertRule("dynamic-range-limit:auto", "");
  assertRule("dynamic-range-limit:dynamic-range-limit-mix(standard_40%,no-limit_60%)", "");
});

describe("v00.52 UI interaction properties", () => {
  assertRule("caret-animation:auto", ".caret-animation\\:auto{caret-animation:auto;}");
  assertRule("caret-animation:manual", ".caret-animation\\:manual{caret-animation:manual;}");
  assertRule("caret-animation:$mode", ".caret-animation\\:\\$mode{caret-animation:var(--mode);}");
  assertRule("caret-animation:inherit", ".caret-animation\\:inherit{caret-animation:inherit;}");
  assertRule("caret-animation:none", "");

  assertRule("interactivity:auto", ".interactivity\\:auto{interactivity:auto;}");
  assertRule("interactivity:inert", ".interactivity\\:inert{interactivity:inert;}");
  assertRule("interactivity:$state", ".interactivity\\:\\$state{interactivity:var(--state);}");
  assertRule("interactivity:inherit", ".interactivity\\:inherit{interactivity:inherit;}");
  assertRule("interactivity:none", "");

  assertRule("interest-delay:200", ".interest-delay\\:200{interest-delay:200ms;}");
  assertRule("interest-delay:normal", ".interest-delay\\:normal{interest-delay:normal;}");
  assertRule("interest-delay:[120ms_400ms]", ".interest-delay\\:\\[120ms_400ms\\]{interest-delay:120ms 400ms;}");
  assertRule("interest-delay:$delay", ".interest-delay\\:\\$delay{interest-delay:var(--delay);}");
  assertRule("interest-delay:inherit", ".interest-delay\\:inherit{interest-delay:inherit;}");
  assertRule("interest-delay:fast", "");

  assertRule("interest-delay-start:150", ".interest-delay-start\\:150{interest-delay-start:150ms;}");
  assertRule("interest-delay-start:normal", ".interest-delay-start\\:normal{interest-delay-start:normal;}");
  assertRule("interest-delay-start:$delay", ".interest-delay-start\\:\\$delay{interest-delay-start:var(--delay);}");
  assertRule("interest-delay-end:[0.4s]", ".interest-delay-end\\:\\[0\\.4s\\]{interest-delay-end:0.4s;}");
  assertRule("interest-delay-end:normal", ".interest-delay-end\\:normal{interest-delay-end:normal;}");
  assertRule("interest-delay-end:inherit", ".interest-delay-end\\:inherit{interest-delay-end:inherit;}");

  assertRule("nav-up:auto", ".nav-up\\:auto{nav-up:auto;}");
  assertRule("nav-right:[#next_current]", ".nav-right\\:\\[\\#next_current\\]{nav-right:#next current;}");
  assertRule("nav-down:$target", ".nav-down\\:\\$target{nav-down:var(--target);}");
  assertRule("nav-left:inherit", ".nav-left\\:inherit{nav-left:inherit;}");
  assertRule("nav-up:next", "");

  assertRule("window-drag:none", ".window-drag\\:none{window-drag:none;}");
  assertRule("window-drag:move", ".window-drag\\:move{window-drag:move;}");
  assertRule("window-drag:$drag", ".window-drag\\:\\$drag{window-drag:var(--drag);}");
  assertRule("window-drag:inherit", ".window-drag\\:inherit{window-drag:inherit;}");
  assertRule("window-drag:auto", "");

  assertRule("spatial-navigation-contain:auto", ".spatial-navigation-contain\\:auto{spatial-navigation-contain:auto;}");
  assertRule("spatial-navigation-contain:contain", ".spatial-navigation-contain\\:contain{spatial-navigation-contain:contain;}");
  assertRule("spatial-navigation-contain:$mode", ".spatial-navigation-contain\\:\\$mode{spatial-navigation-contain:var(--mode);}");
  assertRule("spatial-navigation-contain:inherit", ".spatial-navigation-contain\\:inherit{spatial-navigation-contain:inherit;}");
  assertRule("spatial-navigation-contain:none", "");

  assertRule("spatial-navigation-action:auto", ".spatial-navigation-action\\:auto{spatial-navigation-action:auto;}");
  assertRule("spatial-navigation-action:focus", ".spatial-navigation-action\\:focus{spatial-navigation-action:focus;}");
  assertRule("spatial-navigation-action:scroll", ".spatial-navigation-action\\:scroll{spatial-navigation-action:scroll;}");
  assertRule("spatial-navigation-action:$action", ".spatial-navigation-action\\:\\$action{spatial-navigation-action:var(--action);}");
  assertRule("spatial-navigation-action:inherit", ".spatial-navigation-action\\:inherit{spatial-navigation-action:inherit;}");
  assertRule("spatial-navigation-action:contain", "");

  assertRule("spatial-navigation-function:normal", ".spatial-navigation-function\\:normal{spatial-navigation-function:normal;}");
  assertRule("spatial-navigation-function:grid", ".spatial-navigation-function\\:grid{spatial-navigation-function:grid;}");
  assertRule("spatial-navigation-function:$algorithm", ".spatial-navigation-function\\:\\$algorithm{spatial-navigation-function:var(--algorithm);}");
  assertRule("spatial-navigation-function:inherit", ".spatial-navigation-function\\:inherit{spatial-navigation-function:inherit;}");
  assertRule("spatial-navigation-function:focus", "");
});

describe("merge behavior", () => {
  assertMerge(["appearance:none", "appearance:auto"], "appearance:auto");
  assertMerge(["accent-color:blue-800", "accent-color:auto"], "accent-color:auto");
  assertMerge(["caret-color:blue-800", "caret-color:auto"], "caret-color:auto");
  assertMerge(["color-scheme:dark", "color-scheme:light"], "color-scheme:light");
  assertMerge(["cursor:pointer", "cursor:wait"], "cursor:wait");
  assertMerge(["field-sizing:fixed", "field-sizing:content"], "field-sizing:content");
  assertMerge(["pointer-events:auto", "pointer-events:none"], "pointer-events:none");
  assertMerge(["resize:x", "resize:y"], "resize:y");
  assertMerge(["touch-action:pan-x", "touch-action:pan-y"], "touch-action:pan-y");
  assertMerge(["user-select:text", "user-select:none"], "user-select:none");
  assertMerge(["user-drag:none", "user-drag:element"], "user-drag:element");
  assertMerge(["caret-shape:bar", "caret-shape:block"], "caret-shape:block");
  assertMerge(["print-color-adjust:exact", "print-color-adjust:economy"], "print-color-adjust:economy");
  assertMerge(["caret-animation:auto", "caret-animation:manual"], "caret-animation:manual");
  assertMerge(["interactivity:auto", "interactivity:inert"], "interactivity:inert");
  assertMerge(["interest-delay:100", "interest-delay:200"], "interest-delay:200");
  assertMerge(["interest-delay-start:100", "interest-delay-start:200"], "interest-delay-start:200");
  assertMerge(["interest-delay-end:100", "interest-delay-end:200"], "interest-delay-end:200");
  assertMerge(["nav-up:auto", "nav-up:[#next]"], "nav-up:[#next]");
  assertMerge(["window-drag:none", "window-drag:move"], "window-drag:move");
  assertMerge(["spatial-navigation-contain:auto", "spatial-navigation-contain:contain"], "spatial-navigation-contain:contain");
  assertMerge(["spatial-navigation-action:auto", "spatial-navigation-action:focus"], "spatial-navigation-action:focus");
  assertMerge(["spatial-navigation-function:normal", "spatial-navigation-function:grid"], "spatial-navigation-function:grid");
  assertMerge(["dynamic-range-limit:standard", "dynamic-range-limit:constrained"], "dynamic-range-limit:constrained");

  assertMerge(["cursor:pointer!", "cursor:wait"], "cursor:pointer!");
  assertMerge(["cursor:pointer@hover", "cursor:wait"], "cursor:pointer@hover cursor:wait");
  assertMerge(["cursor:pointer@hover", "cursor:wait@hover"], "cursor:wait@hover");
  assertMerge(["accent-color:blue-800", "caret-color:blue-800", "cursor:pointer"], "accent-color:blue-800 caret-color:blue-800 cursor:pointer");
});
