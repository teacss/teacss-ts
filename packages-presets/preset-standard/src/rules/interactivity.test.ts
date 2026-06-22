import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("appearance", () => {
  assertRule("appearance:inherit", ".appearance\\:inherit{appearance:inherit;}");
  assertRule("appearance:initial", ".appearance\\:initial{appearance:initial;}");
  assertRule("appearance:revert", ".appearance\\:revert{appearance:revert;}");
  assertRule("appearance:revert-layer", ".appearance\\:revert-layer{appearance:revert-layer;}");
  assertRule("appearance:unset", ".appearance\\:unset{appearance:unset;}");
  assertRule("appearance:none", ".appearance\\:none{appearance:none;}");
  assertRule("appearance:auto", ".appearance\\:auto{appearance:auto;}");
  assertRule("appearance:textfield", ".appearance\\:textfield{appearance:textfield;}");
  // full value set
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
  // arbitrary-value / css-var fallback
  assertRule("appearance:[foo]", ".appearance\\:\\[foo\\]{appearance:foo;}");
  assertRule("appearance:$x", ".appearance\\:\\$x{appearance:var(--x);}");
});

describe("accent-color", () => {
  // palette name-NN -> var(--color-name-NN)
  assertRule("accent-color:blue-09", ".accent-color\\:blue-09{accent-color:var(--color-blue-09);}");
  // `accent:` shorthand, same handler
  assertRule("accent:blue-09", ".accent\\:blue-09{accent-color:var(--color-blue-09);}");
  // CSS keyword `auto` passes through raw
  assertRule("accent:auto", ".accent\\:auto{accent-color:auto;}");
  // raw hex / rgb / hsl pass through unchanged
  assertRule("accent:#fff", ".accent\\:\\#fff{accent-color:#fff;}");
  assertRule("accent:rgb(0,0,0)", ".accent\\:rgb\\(0\\,0\\,0\\){accent-color:rgb(0,0,0);}");
  assertRule("accent:hsl(200,50%,50%)", ".accent\\:hsl\\(200\\,50\\%\\,50\\%\\){accent-color:hsl(200,50%,50%);}");
  // arbitrary value
  assertRule("accent:[#abc]", ".accent\\:\\[\\#abc\\]{accent-color:#abc;}");
  // css-var shorthand
  assertRule("accent:$x", ".accent\\:\\$x{accent-color:var(--x);}");
  // current alias
  assertRule("accent:current", ".accent\\:current{accent-color:currentColor;}");
  // opacity via color-mix
  assertRule("accent:blue-09/50", ".accent\\:blue-09\\/50{accent-color:color-mix(in oklab, var(--color-blue-09) 50%, transparent);}");

  // bare CSS keyword passthrough (distinct from hex/fn)
  assertRule("accent:transparent", ".accent\\:transparent{accent-color:transparent;}");
  // css-var with fallback: `$x,fallback` -> var(--x, fallback)
  assertRule("accent:$x,red", ".accent\\:\\$x\\,red{accent-color:var(--x, red);}");
  // arbitrary var form
  assertRule("accent:[var(--x)]", ".accent\\:\\[var\\(--x\\)\\]{accent-color:var(--x);}");
  // opacity combined with other color forms
  assertRule("accent:[#abc]/50", ".accent\\:\\[\\#abc\\]\\/50{accent-color:color-mix(in oklab, #abc 50%, transparent);}");
  assertRule("accent:$x/50", ".accent\\:\\$x\\/50{accent-color:color-mix(in oklab, var(--x) 50%, transparent);}");
  assertRule("accent:current/50", ".accent\\:current\\/50{accent-color:color-mix(in oklab, currentColor 50%, transparent);}");
  // opacity boundaries: 0, 100, and >100 clamps to 100
  assertRule("accent:blue-09/0", ".accent\\:blue-09\\/0{accent-color:color-mix(in oklab, var(--color-blue-09) 0%, transparent);}");
  assertRule("accent:blue-09/100", ".accent\\:blue-09\\/100{accent-color:color-mix(in oklab, var(--color-blue-09) 100%, transparent);}");
  assertRule("accent:blue-09/150", ".accent\\:blue-09\\/150{accent-color:color-mix(in oklab, var(--color-blue-09) 100%, transparent);}");
  // full `accent-color:` name parity (auto + opacity)
  assertRule("accent-color:auto", ".accent-color\\:auto{accent-color:auto;}");
  assertRule("accent-color:blue-09/50", ".accent-color\\:blue-09\\/50{accent-color:color-mix(in oklab, var(--color-blue-09) 50%, transparent);}");
  // trailing `!` → !important
  assertRule("accent:blue-09!", ".accent\\:blue-09\\!{accent-color:var(--color-blue-09) !important;}");
  assertRule("accent:blue-09/50!", ".accent\\:blue-09\\/50\\!{accent-color:color-mix(in oklab, var(--color-blue-09) 50%, transparent) !important;}");
});

describe("caret-color", () => {
  // palette name-NN -> var(--color-name-NN)
  assertRule("caret-color:blue-09", ".caret-color\\:blue-09{caret-color:var(--color-blue-09);}");
  // `caret:` shorthand, same handler
  assertRule("caret:blue-09", ".caret\\:blue-09{caret-color:var(--color-blue-09);}");
  // CSS keyword `auto` passes through raw
  assertRule("caret:auto", ".caret\\:auto{caret-color:auto;}");
  // raw keyword / hex / rgb / hsl pass through unchanged
  assertRule("caret:transparent", ".caret\\:transparent{caret-color:transparent;}");
  assertRule("caret:#fff", ".caret\\:\\#fff{caret-color:#fff;}");
  assertRule("caret:rgb(0,0,0)", ".caret\\:rgb\\(0\\,0\\,0\\){caret-color:rgb(0,0,0);}");
  assertRule("caret:hsl(200,50%,50%)", ".caret\\:hsl\\(200\\,50\\%\\,50\\%\\){caret-color:hsl(200,50%,50%);}");
  // arbitrary value
  assertRule("caret:[#abc]", ".caret\\:\\[\\#abc\\]{caret-color:#abc;}");
  // css-var shorthand
  assertRule("caret:$x", ".caret\\:\\$x{caret-color:var(--x);}");
  // current alias
  assertRule("caret:current", ".caret\\:current{caret-color:currentColor;}");
  // opacity via color-mix (oklab)
  assertRule("caret:blue-09/50", ".caret\\:blue-09\\/50{caret-color:color-mix(in oklab, var(--color-blue-09) 50%, transparent);}");

  // css-var with fallback: `$x,fallback` -> var(--x, fallback)
  assertRule("caret:$x,red", ".caret\\:\\$x\\,red{caret-color:var(--x, red);}");
  // arbitrary var form
  assertRule("caret:[var(--x)]", ".caret\\:\\[var\\(--x\\)\\]{caret-color:var(--x);}");
  // opacity combined with other color forms
  assertRule("caret:[#abc]/50", ".caret\\:\\[\\#abc\\]\\/50{caret-color:color-mix(in oklab, #abc 50%, transparent);}");
  assertRule("caret:$x/50", ".caret\\:\\$x\\/50{caret-color:color-mix(in oklab, var(--x) 50%, transparent);}");
  assertRule("caret:current/50", ".caret\\:current\\/50{caret-color:color-mix(in oklab, currentColor 50%, transparent);}");
  // opacity boundaries: 0, 100, and >100 clamps to 100
  assertRule("caret:blue-09/0", ".caret\\:blue-09\\/0{caret-color:color-mix(in oklab, var(--color-blue-09) 0%, transparent);}");
  assertRule("caret:blue-09/100", ".caret\\:blue-09\\/100{caret-color:color-mix(in oklab, var(--color-blue-09) 100%, transparent);}");
  assertRule("caret:blue-09/150", ".caret\\:blue-09\\/150{caret-color:color-mix(in oklab, var(--color-blue-09) 100%, transparent);}");
  // full `caret-color:` name parity (auto + opacity)
  assertRule("caret-color:auto", ".caret-color\\:auto{caret-color:auto;}");
  assertRule("caret-color:blue-09/50", ".caret-color\\:blue-09\\/50{caret-color:color-mix(in oklab, var(--color-blue-09) 50%, transparent);}");
  // invalid palette reference: known family, absent step → no output
  assertRule("caret:red-20", "");
  assertRule("caret:blue-99", "");

  // trailing `!` → !important, appended after the resolved value (incl. color-mix)
  assertRule("caret:red-09!", ".caret\\:red-09\\!{caret-color:var(--color-red-09) !important;}");
  assertRule("caret:[#abc]!", ".caret\\:\\[\\#abc\\]\\!{caret-color:#abc !important;}");
  assertRule("caret:current!", ".caret\\:current\\!{caret-color:currentColor !important;}");
  assertRule("caret:blue-09/50!", ".caret\\:blue-09\\/50\\!{caret-color:color-mix(in oklab, var(--color-blue-09) 50%, transparent) !important;}");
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
  // `scheme:` shorthand
  assertRule("scheme:dark", ".scheme\\:dark{color-scheme:dark;}");
  assertRule("scheme:light-dark", ".scheme\\:light-dark{color-scheme:light dark;}");
  assertRule("scheme:$x", ".scheme\\:\\$x{color-scheme:var(--x);}");
  // arbitrary / css-var fallback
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
  // arbitrary (custom cursor url) / css-var fallback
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
  // arbitrary / css-var fallback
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
  // SVG values
  assertRule("pointer-events:visiblePainted", ".pointer-events\\:visiblePainted{pointer-events:visiblePainted;}");
  assertRule("pointer-events:visibleFill", ".pointer-events\\:visibleFill{pointer-events:visibleFill;}");
  assertRule("pointer-events:visibleStroke", ".pointer-events\\:visibleStroke{pointer-events:visibleStroke;}");
  assertRule("pointer-events:visible", ".pointer-events\\:visible{pointer-events:visible;}");
  assertRule("pointer-events:painted", ".pointer-events\\:painted{pointer-events:painted;}");
  assertRule("pointer-events:fill", ".pointer-events\\:fill{pointer-events:fill;}");
  assertRule("pointer-events:stroke", ".pointer-events\\:stroke{pointer-events:stroke;}");
  assertRule("pointer-events:all", ".pointer-events\\:all{pointer-events:all;}");
  assertRule("pointer-events:bounding-box", ".pointer-events\\:bounding-box{pointer-events:bounding-box;}");
  // arbitrary / css-var fallback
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
  // direct standard values
  assertRule("resize:horizontal", ".resize\\:horizontal{resize:horizontal;}");
  assertRule("resize:vertical", ".resize\\:vertical{resize:vertical;}");
  assertRule("resize:block", ".resize\\:block{resize:block;}");
  assertRule("resize:inline", ".resize\\:inline{resize:inline;}");
  // arbitrary / css-var fallback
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
  // arbitrary (multi-value) / css-var fallback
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
  // css-var fallback
  assertRule("user-select:$x", ".user-select\\:\\$x{user-select:var(--x);}");
});

describe("user-drag", () => {
  // emits unprefixed user-drag; browser prefixing handled by PostCSS
  assertRule("user-drag:none", ".user-drag\\:none{user-drag:none;}");
  assertRule("user-drag:element", ".user-drag\\:element{user-drag:element;}");
  assertRule("user-drag:auto", ".user-drag\\:auto{user-drag:auto;}");
  assertRule("user-drag:inherit", ".user-drag\\:inherit{user-drag:inherit;}");
  // css-var fallback
  assertRule("user-drag:$x", ".user-drag\\:\\$x{user-drag:var(--x);}");
});

describe("caret-shape / print-color-adjust", () => {
  assertRule("caret-shape:bar", ".caret-shape\\:bar{caret-shape:bar;}");
  assertRule("caret-shape:block", ".caret-shape\\:block{caret-shape:block;}");
  assertRule("caret-shape:underscore", ".caret-shape\\:underscore{caret-shape:underscore;}");
  assertRule("caret-shape:foo", "");
  assertRule("print-color-adjust:exact", ".print-color-adjust\\:exact{print-color-adjust:exact;}");
  assertRule("print-color-adjust:economy", ".print-color-adjust\\:economy{print-color-adjust:economy;}");
  assertRule("print-color-adjust:foo", "");
  // caret-color shorthand not shadowed by caret-shape.
  assertRule("caret:red-06", ".caret\\:red-06{caret-color:var(--color-red-06);}");
});
