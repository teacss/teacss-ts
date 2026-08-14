import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("appearance", () => {
  assertRule("appearance:inherit", ".appearance\\:inherit{appearance:inherit;}");
  assertRule("appearance:none", ".appearance\\:none{appearance:none;}");
  assertRule("appearance:auto", ".appearance\\:auto{appearance:auto;}");
  assertRule("appearance:base", ".appearance\\:base{appearance:base;}");
  assertRule("appearance:textfield", ".appearance\\:textfield{appearance:textfield;}");
  assertRule("appearance:base-select", ".appearance\\:base-select{appearance:base-select;}");
  assertRule("appearance:push-button", "");
  assertRule("appearance:slider-horizontal", "");
  assertRule("appearance:square-button", "");

  assertRule("appearance:[base-select]", ".appearance\\:\\[base-select\\]{appearance:base-select;}");
  assertRule("appearance:[inherit]", ".appearance\\:\\[inherit\\]{appearance:inherit;}");
  assertRule("appearance:[foo]", ".appearance\\:\\[foo\\]{appearance:foo;}");
  assertRule("appearance:$x", ".appearance\\:\\$x{appearance:var(--x);}");

  assertMerge(["appearance:none", "appearance:[inherit]"], "appearance:[inherit]");
});

describe("accent-color", () => {
  assertRule("accent-color:blue-800", ".accent-color\\:blue-800{accent-color:var(--color-blue-800);}");

  assertRule("accent:blue-800", "");

  assertRule("accent-color:auto", ".accent-color\\:auto{accent-color:auto;}");
  assertRule("accent-color:inherit/50", "");
  assertRule("accent-color:current", ".accent-color\\:current{accent-color:currentColor;}");
  assertRule("accent-color:[#abc]", ".accent-color\\:\\[\\#abc\\]{accent-color:#abc;}");
  assertRule("accent-color:[foo]", ".accent-color\\:\\[foo\\]{accent-color:foo;}");
  assertRule("accent-color:$x", ".accent-color\\:\\$x{accent-color:var(--x);}");
  assertRule("accent-color:blue-800/50", ".accent-color\\:blue-800\\/50{accent-color:color-mix(in oklab, var(--color-blue-800) 50%, transparent);}");
  assertRule("accent-color:blue-800/101", "");
  assertRule("accent-color:blue-800!", ".accent-color\\:blue-800\\!{accent-color:var(--color-blue-800) !important;}");

  assertRule("accent-color:red-13", "");
});

describe("caret-color", () => {
  assertRule("caret-color:blue-800", ".caret-color\\:blue-800{caret-color:var(--color-blue-800);}");

  assertRule("caret:blue-800", "");

  assertRule("caret-color:auto", ".caret-color\\:auto{caret-color:auto;}");
  assertRule("caret-color:current", ".caret-color\\:current{caret-color:currentColor;}");
  assertRule("caret-color:[#abc]", ".caret-color\\:\\[\\#abc\\]{caret-color:#abc;}");
  assertRule("caret-color:[black_white]", ".caret-color\\:\\[black_white\\]{caret-color:black white;}");
  assertRule("caret-color:[black_auto]", ".caret-color\\:\\[black_auto\\]{caret-color:black auto;}");
  assertRule("caret-color:[auto_black]", ".caret-color\\:\\[auto_black\\]{caret-color:auto black;}");
  assertRule("caret-color:[foo]", ".caret-color\\:\\[foo\\]{caret-color:foo;}");
  assertRule("caret-color:$x", ".caret-color\\:\\$x{caret-color:var(--x);}");
  assertRule("caret-color:blue-800/50", ".caret-color\\:blue-800\\/50{caret-color:color-mix(in oklab, var(--color-blue-800) 50%, transparent);}");
  assertRule("caret-color:red-800!", ".caret-color\\:red-800\\!{caret-color:var(--color-red-800) !important;}");

  assertRule("caret-color:red-20", "");
});

describe("color-scheme", () => {
  assertRule("color-scheme:inherit", ".color-scheme\\:inherit{color-scheme:inherit;}");
  assertRule("color-scheme:normal", ".color-scheme\\:normal{color-scheme:normal;}");
  assertRule("color-scheme:dark", ".color-scheme\\:dark{color-scheme:dark;}");
  assertRule("color-scheme:light-dark", ".color-scheme\\:light-dark{color-scheme:light dark;}");
  assertRule("color-scheme:only-light", ".color-scheme\\:only-light{color-scheme:only light;}");

  assertRule("scheme:dark", "");

  assertRule("color-scheme:[only_dark]", ".color-scheme\\:\\[only_dark\\]{color-scheme:only dark;}");
  assertRule("color-scheme:[light_brand_only]", ".color-scheme\\:\\[light_brand_only\\]{color-scheme:light brand only;}");
  // Raw escape hatch: structural checks only; the scheme algebra binds bare
  // spellings only.
  assertRule("color-scheme:[normal_dark]", ".color-scheme\\:\\[normal_dark\\]{color-scheme:normal dark;}");
  assertRule("color-scheme:[only]", ".color-scheme\\:\\[only\\]{color-scheme:only;}");
  assertRule("color-scheme:[light_foo()]", ".color-scheme\\:\\[light_foo\\(\\)\\]{color-scheme:light foo();}");
  assertRule("color-scheme:[var(--s)]", ".color-scheme\\:\\[var\\(--s\\)\\]{color-scheme:var(--s);}");
  assertRule("color-scheme:brand", "");
  assertRule("color-scheme:$x", ".color-scheme\\:\\$x{color-scheme:var(--x);}");
});

describe("cursor", () => {
  assertRule("cursor:inherit", ".cursor\\:inherit{cursor:inherit;}");
  assertRule("cursor:auto", ".cursor\\:auto{cursor:auto;}");
  assertRule("cursor:context-menu", ".cursor\\:context-menu{cursor:context-menu;}");
  assertRule("cursor:pointer", ".cursor\\:pointer{cursor:pointer;}");
  assertRule("cursor:nwse-resize", ".cursor\\:nwse-resize{cursor:nwse-resize;}");
  assertRule("cursor:zoom-out", ".cursor\\:zoom-out{cursor:zoom-out;}");

  assertRule("cursor:[url(hand.cur),_pointer]", ".cursor\\:\\[url\\(hand\\.cur\\)\\,_pointer\\]{cursor:url(hand.cur), pointer;}");
  assertRule("cursor:[url(hand.cur)_4_12,_pointer]", ".cursor\\:\\[url\\(hand\\.cur\\)_4_12\\,_pointer\\]{cursor:url(hand.cur) 4 12, pointer;}");
  assertRule("cursor:[image-set(url(hand.cur)_1x),_pointer]", ".cursor\\:\\[image-set\\(url\\(hand\\.cur\\)_1x\\)\\,_pointer\\]{cursor:image-set(url(hand.cur) 1x), pointer;}");
  assertRule("cursor:[image-set(url(hand.cur)_1x)_4_12,_pointer]", ".cursor\\:\\[image-set\\(url\\(hand\\.cur\\)_1x\\)_4_12\\,_pointer\\]{cursor:image-set(url(hand.cur) 1x) 4 12, pointer;}");
  assertRule("cursor:[url-set(hand.cur),_pointer]", ".cursor\\:\\[url-set\\(hand\\.cur\\)\\,_pointer\\]{cursor:url-set(hand.cur), pointer;}");
  assertRule("cursor:[var(--c)]", ".cursor\\:\\[var\\(--c\\)\\]{cursor:var(--c);}");
  assertRule("touch-action:[var(--t)_pan-y]", ".touch-action\\:\\[var\\(--t\\)_pan-y\\]{touch-action:var(--t) pan-y;}");
  assertRule("touch-action:[pan-x_pan-y_pinch-zoom_foo]", "");
  assertRule("cursor:[url(hand.cur)]", ".cursor\\:\\[url\\(hand\\.cur\\)\\]{cursor:url(hand.cur);}");
  assertRule("cursor:[url(hand.cur)_4,_pointer]", ".cursor\\:\\[url\\(hand\\.cur\\)_4\\,_pointer\\]{cursor:url(hand.cur) 4, pointer;}");
  assertRule("cursor:[url(hand.cur),_foo]", ".cursor\\:\\[url\\(hand\\.cur\\)\\,_foo\\]{cursor:url(hand.cur), foo;}");
  assertRule("cursor:$x", ".cursor\\:\\$x{cursor:var(--x);}");
});

describe("field-sizing", () => {
  assertRule("field-sizing:inherit", ".field-sizing\\:inherit{field-sizing:inherit;}");
  assertRule("field-sizing:fixed", ".field-sizing\\:fixed{field-sizing:fixed;}");
  assertRule("field-sizing:content", ".field-sizing\\:content{field-sizing:content;}");

  assertRule("field-sizing:$x", ".field-sizing\\:\\$x{field-sizing:var(--x);}");
  assertRule("field-sizing:[foo]", ".field-sizing\\:\\[foo\\]{field-sizing:foo;}");
});

describe("pointer-events", () => {
  assertRule("pointer-events:inherit", ".pointer-events\\:inherit{pointer-events:inherit;}");
  assertRule("pointer-events:auto", ".pointer-events\\:auto{pointer-events:auto;}");
  assertRule("pointer-events:none", ".pointer-events\\:none{pointer-events:none;}");
  assertRule("pointer-events:visiblePainted", ".pointer-events\\:visiblePainted{pointer-events:visiblePainted;}");
  assertRule("pointer-events:bounding-box", ".pointer-events\\:bounding-box{pointer-events:bounding-box;}");

  assertRule("pointer-events:$x", ".pointer-events\\:\\$x{pointer-events:var(--x);}");
  assertRule("pointer-events:[foo]", ".pointer-events\\:\\[foo\\]{pointer-events:foo;}");
});

describe("resize", () => {
  assertRule("resize:inherit", ".resize\\:inherit{resize:inherit;}");
  assertRule("resize:none", ".resize\\:none{resize:none;}");
  assertRule("resize:horizontal", ".resize\\:horizontal{resize:horizontal;}");
  assertRule("resize:block", ".resize\\:block{resize:block;}");
  assertRule("resize:inline", ".resize\\:inline{resize:inline;}");
  assertRule("resize:x", "");

  assertRule("resize:$x", ".resize\\:\\$x{resize:var(--x);}");
  assertRule("resize:[foo]", ".resize\\:\\[foo\\]{resize:foo;}");
});

describe("touch-action", () => {
  assertRule("touch-action:inherit", ".touch-action\\:inherit{touch-action:inherit;}");
  assertRule("touch-action:auto", ".touch-action\\:auto{touch-action:auto;}");
  assertRule("touch-action:none", ".touch-action\\:none{touch-action:none;}");
  assertRule("touch-action:pan-x", ".touch-action\\:pan-x{touch-action:pan-x;}");
  assertRule("touch-action:pan-down", ".touch-action\\:pan-down{touch-action:pan-down;}");
  assertRule("touch-action:pinch-zoom", ".touch-action\\:pinch-zoom{touch-action:pinch-zoom;}");
  assertRule("touch-action:manipulation", ".touch-action\\:manipulation{touch-action:manipulation;}");

  assertRule("touch-action:[pan-x_pan-y]", ".touch-action\\:\\[pan-x_pan-y\\]{touch-action:pan-x pan-y;}");
  assertRule("touch-action:[pan-left_pan-up_pinch-zoom]", ".touch-action\\:\\[pan-left_pan-up_pinch-zoom\\]{touch-action:pan-left pan-up pinch-zoom;}");
  assertRule("touch-action:[pan-left_pan-right]", ".touch-action\\:\\[pan-left_pan-right\\]{touch-action:pan-left pan-right;}");
  assertRule("touch-action:[auto_pinch-zoom]", ".touch-action\\:\\[auto_pinch-zoom\\]{touch-action:auto pinch-zoom;}");
  assertRule("touch-action:[pan-x_foo]", ".touch-action\\:\\[pan-x_foo\\]{touch-action:pan-x foo;}");
  assertRule("touch-action:$x", ".touch-action\\:\\$x{touch-action:var(--x);}");
});

describe("user-select", () => {
  assertRule("user-select:inherit", ".user-select\\:inherit{user-select:inherit;}");
  assertRule("user-select:auto", ".user-select\\:auto{user-select:auto;}");
  assertRule("user-select:text", ".user-select\\:text{user-select:text;}");
  assertRule("user-select:none", ".user-select\\:none{user-select:none;}");
  assertRule("user-select:all", ".user-select\\:all{user-select:all;}");

  assertRule("user-select:$x", ".user-select\\:\\$x{user-select:var(--x);}");
  assertRule("user-select:[foo]", ".user-select\\:\\[foo\\]{user-select:foo;}");
});

describe("user-drag", () => {
  assertRule("user-drag:none", "");
  assertRule("user-drag:element", "");
  assertRule("user-drag:auto", "");
  assertRule("user-drag:inherit", "");
  assertRule("user-drag:$x", "");
});

describe("caret-shape / print-color-adjust", () => {
  assertRule("caret-shape:bar", ".caret-shape\\:bar{caret-shape:bar;}");
  assertRule("caret-shape:block", ".caret-shape\\:block{caret-shape:block;}");
  assertRule("caret-shape:underscore", ".caret-shape\\:underscore{caret-shape:underscore;}");
  assertRule("caret-shape:$x", ".caret-shape\\:\\$x{caret-shape:var(--x);}");
  assertRule("caret-shape:foo", "");
  assertRule("caret-shape:[foo]", ".caret-shape\\:\\[foo\\]{caret-shape:foo;}");
  assertRule("print-color-adjust:exact", ".print-color-adjust\\:exact{print-color-adjust:exact;}");
  assertRule("print-color-adjust:economy", ".print-color-adjust\\:economy{print-color-adjust:economy;}");
  assertRule("print-color-adjust:foo", "");
  assertRule("print-color-adjust:[foo]", ".print-color-adjust\\:\\[foo\\]{print-color-adjust:foo;}");

  assertRule("caret:red-500", "");
});

describe("forced-color-adjust", () => {
  assertRule("forced-color-adjust:inherit", ".forced-color-adjust\\:inherit{forced-color-adjust:inherit;}");
  assertRule("forced-color-adjust:auto", ".forced-color-adjust\\:auto{forced-color-adjust:auto;}");
  assertRule("forced-color-adjust:none", ".forced-color-adjust\\:none{forced-color-adjust:none;}");
  assertRule("forced-color-adjust:preserve-parent-color", ".forced-color-adjust\\:preserve-parent-color{forced-color-adjust:preserve-parent-color;}");
  assertRule("forced-color-adjust:auto!", ".forced-color-adjust\\:auto\\!{forced-color-adjust:auto !important;}");
  assertRule("forced-color-adjust:$mode", ".forced-color-adjust\\:\\$mode{forced-color-adjust:var(--mode);}");
  assertRule("forced-color-adjust:[preserve-parent-color]", ".forced-color-adjust\\:\\[preserve-parent-color\\]{forced-color-adjust:preserve-parent-color;}");
  assertRule("forced-color-adjust:[foo]", ".forced-color-adjust\\:\\[foo\\]{forced-color-adjust:foo;}");
  assertMerge(["forced-color-adjust:auto", "forced-color-adjust:none"], "forced-color-adjust:none");
  assertMerge(["forced-color-adjust:none", "sr:only"], "forced-color-adjust:none sr:only");
});

describe("CSS UI interaction properties", () => {
  assertRule("caret-animation:auto", ".caret-animation\\:auto{caret-animation:auto;}");
  assertRule("caret-animation:manual", ".caret-animation\\:manual{caret-animation:manual;}");
  assertRule("caret-animation:$mode", ".caret-animation\\:\\$mode{caret-animation:var(--mode);}");
  assertRule("caret-animation:inherit", ".caret-animation\\:inherit{caret-animation:inherit;}");
  assertRule("caret-animation:none", "");
  assertRule("caret-animation:[foo]", ".caret-animation\\:\\[foo\\]{caret-animation:foo;}");

  assertRule("interactivity:auto", ".interactivity\\:auto{interactivity:auto;}");
  assertRule("interactivity:inert", ".interactivity\\:inert{interactivity:inert;}");
  assertRule("interactivity:$state", ".interactivity\\:\\$state{interactivity:var(--state);}");
  assertRule("interactivity:inherit", ".interactivity\\:inherit{interactivity:inherit;}");
  assertRule("interactivity:none", "");
  assertRule("interactivity:[foo]", ".interactivity\\:\\[foo\\]{interactivity:foo;}");

  assertRule("interest-delay:200", "");
  assertRule("interest-delay:normal", "");
  assertRule("interest-delay:[120ms_400ms]", "");

  assertRule("interest-delay-start:150", ".interest-delay-start\\:150{interest-delay-start:150ms;}");
  assertRule("interest-delay-start:normal", ".interest-delay-start\\:normal{interest-delay-start:normal;}");
  assertRule("interest-delay-start:$delay", ".interest-delay-start\\:\\$delay{interest-delay-start:var(--delay);}");
  assertRule("interest-delay-start:[100ms_200ms]", "");
  assertRule("interest-delay-end:[0.4s]", ".interest-delay-end\\:\\[0\\.4s\\]{interest-delay-end:0.4s;}");
  assertRule("interest-delay-end:normal", ".interest-delay-end\\:normal{interest-delay-end:normal;}");
  assertRule("interest-delay-end:inherit", ".interest-delay-end\\:inherit{interest-delay-end:inherit;}");

  assertRule("window-drag:none", ".window-drag\\:none{window-drag:none;}");
  assertRule("window-drag:move", ".window-drag\\:move{window-drag:move;}");
  assertRule("window-drag:$drag", ".window-drag\\:\\$drag{window-drag:var(--drag);}");
  assertRule("window-drag:inherit", ".window-drag\\:inherit{window-drag:inherit;}");
  assertRule("window-drag:auto", "");
  assertRule("window-drag:[auto]", ".window-drag\\:\\[auto\\]{window-drag:auto;}");
});

describe("merge behavior", () => {
  assertMerge(["appearance:none", "appearance:auto"], "appearance:auto");
  assertMerge(["accent-color:blue-800", "accent-color:auto"], "accent-color:auto");
  assertMerge(["caret-color:blue-800", "caret-color:auto"], "caret-color:auto");
  assertMerge(["color-scheme:dark", "color-scheme:light"], "color-scheme:light");
  assertMerge(["cursor:pointer", "cursor:wait"], "cursor:wait");
  assertMerge(["field-sizing:fixed", "field-sizing:content"], "field-sizing:content");
  assertMerge(["pointer-events:auto", "pointer-events:none"], "pointer-events:none");
  assertMerge(["resize:horizontal", "resize:vertical"], "resize:vertical");
  assertMerge(["touch-action:pan-x", "touch-action:pan-y"], "touch-action:pan-y");
  assertMerge(["user-select:text", "user-select:none"], "user-select:none");
  assertMerge(["caret-shape:bar", "caret-shape:block"], "caret-shape:block");
  assertMerge(["print-color-adjust:exact", "print-color-adjust:economy"], "print-color-adjust:economy");
  assertMerge(["caret-animation:auto", "caret-animation:manual"], "caret-animation:manual");
  assertMerge(["interactivity:auto", "interactivity:inert"], "interactivity:inert");
  assertMerge(["interest-delay-start:100", "interest-delay-start:200"], "interest-delay-start:200");
  assertMerge(["interest-delay-end:100", "interest-delay-end:200"], "interest-delay-end:200");
  assertMerge(["window-drag:none", "window-drag:move"], "window-drag:move");

  assertMerge(["cursor:pointer!", "cursor:wait"], "cursor:pointer!");
  assertMerge(["cursor:pointer@hover", "cursor:wait"], "cursor:pointer@hover cursor:wait");
  assertMerge(["cursor:pointer@hover", "cursor:wait@hover"], "cursor:wait@hover");
  assertMerge(["accent-color:blue-800", "caret-color:blue-800", "cursor:pointer"], "accent-color:blue-800 caret-color:blue-800 cursor:pointer");
});
