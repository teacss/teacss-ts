import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("appearance", () => {
  assertRule("appearance:inherit", ".appearance\\:inherit{appearance:inherit;}");
  assertRule("appearance:initial", ".appearance\\:initial{appearance:initial;}");
  assertRule("appearance:revert", ".appearance\\:revert{appearance:revert;}");
  assertRule("appearance:revert-layer", ".appearance\\:revert-layer{appearance:revert-layer;}");
  assertRule("appearance:unset", ".appearance\\:unset{appearance:unset;}");
  assertRule("appearance:none", ".appearance\\:none{appearance:none;}");
  assertRule("appearance:auto", ".appearance\\:auto{appearance:auto;}");
  assertRule("appearance:textfield", ".appearance\\:textfield{appearance:textfield;}");
  // Master CSS full set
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
  assertRule("color-scheme:only-dark", ".color-scheme\\:only-dark{color-scheme:only dark;}");
  assertRule("color-scheme:only-light", ".color-scheme\\:only-light{color-scheme:only light;}");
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
  // SVG values (Master CSS full set)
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

describe("scroll-behavior", () => {
  assertRule("scroll-behavior:inherit", ".scroll-behavior\\:inherit{scroll-behavior:inherit;}");
  assertRule("scroll-behavior:initial", ".scroll-behavior\\:initial{scroll-behavior:initial;}");
  assertRule("scroll-behavior:revert", ".scroll-behavior\\:revert{scroll-behavior:revert;}");
  assertRule("scroll-behavior:revert-layer", ".scroll-behavior\\:revert-layer{scroll-behavior:revert-layer;}");
  assertRule("scroll-behavior:unset", ".scroll-behavior\\:unset{scroll-behavior:unset;}");
  assertRule("scroll-behavior:auto", ".scroll-behavior\\:auto{scroll-behavior:auto;}");
  assertRule("scroll-behavior:smooth", ".scroll-behavior\\:smooth{scroll-behavior:smooth;}");
  assertRule("scroll-behavior:instant", ".scroll-behavior\\:instant{scroll-behavior:instant;}");
  assertRule("scroll:inherit", ".scroll\\:inherit{scroll-behavior:inherit;}");
  assertRule("scroll:initial", ".scroll\\:initial{scroll-behavior:initial;}");
  assertRule("scroll:revert", ".scroll\\:revert{scroll-behavior:revert;}");
  assertRule("scroll:revert-layer", ".scroll\\:revert-layer{scroll-behavior:revert-layer;}");
  assertRule("scroll:unset", ".scroll\\:unset{scroll-behavior:unset;}");
  assertRule("scroll:auto", ".scroll\\:auto{scroll-behavior:auto;}");
  assertRule("scroll:smooth", ".scroll\\:smooth{scroll-behavior:smooth;}");
  assertRule("scroll:instant", ".scroll\\:instant{scroll-behavior:instant;}");
});

describe("scroll-snap-align", () => {
  assertRule("scroll-snap-align:inherit", ".scroll-snap-align\\:inherit{scroll-snap-align:inherit;}");
  assertRule("scroll-snap-align:initial", ".scroll-snap-align\\:initial{scroll-snap-align:initial;}");
  assertRule("scroll-snap-align:revert", ".scroll-snap-align\\:revert{scroll-snap-align:revert;}");
  assertRule("scroll-snap-align:revert-layer", ".scroll-snap-align\\:revert-layer{scroll-snap-align:revert-layer;}");
  assertRule("scroll-snap-align:unset", ".scroll-snap-align\\:unset{scroll-snap-align:unset;}");
  assertRule("scroll-snap-align:none", ".scroll-snap-align\\:none{scroll-snap-align:none;}");
  assertRule("scroll-snap-align:start", ".scroll-snap-align\\:start{scroll-snap-align:start;}");
  assertRule("scroll-snap-align:end", ".scroll-snap-align\\:end{scroll-snap-align:end;}");
  assertRule("scroll-snap-align:center", ".scroll-snap-align\\:center{scroll-snap-align:center;}");
  assertRule("snap-align:inherit", ".snap-align\\:inherit{scroll-snap-align:inherit;}");
  assertRule("snap-align:initial", ".snap-align\\:initial{scroll-snap-align:initial;}");
  assertRule("snap-align:revert", ".snap-align\\:revert{scroll-snap-align:revert;}");
  assertRule("snap-align:revert-layer", ".snap-align\\:revert-layer{scroll-snap-align:revert-layer;}");
  assertRule("snap-align:unset", ".snap-align\\:unset{scroll-snap-align:unset;}");
  assertRule("snap-align:none", ".snap-align\\:none{scroll-snap-align:none;}");
  assertRule("snap-align:start", ".snap-align\\:start{scroll-snap-align:start;}");
  assertRule("snap-align:end", ".snap-align\\:end{scroll-snap-align:end;}");
  assertRule("snap-align:center", ".snap-align\\:center{scroll-snap-align:center;}");
});

describe("scroll-snap-stop", () => {
  assertRule("scroll-snap-stop:inherit", ".scroll-snap-stop\\:inherit{scroll-snap-stop:inherit;}");
  assertRule("scroll-snap-stop:initial", ".scroll-snap-stop\\:initial{scroll-snap-stop:initial;}");
  assertRule("scroll-snap-stop:revert", ".scroll-snap-stop\\:revert{scroll-snap-stop:revert;}");
  assertRule("scroll-snap-stop:revert-layer", ".scroll-snap-stop\\:revert-layer{scroll-snap-stop:revert-layer;}");
  assertRule("scroll-snap-stop:unset", ".scroll-snap-stop\\:unset{scroll-snap-stop:unset;}");
  assertRule("scroll-snap-stop:normal", ".scroll-snap-stop\\:normal{scroll-snap-stop:normal;}");
  assertRule("scroll-snap-stop:always", ".scroll-snap-stop\\:always{scroll-snap-stop:always;}");
  assertRule("snap-stop:inherit", ".snap-stop\\:inherit{scroll-snap-stop:inherit;}");
  assertRule("snap-stop:initial", ".snap-stop\\:initial{scroll-snap-stop:initial;}");
  assertRule("snap-stop:revert", ".snap-stop\\:revert{scroll-snap-stop:revert;}");
  assertRule("snap-stop:revert-layer", ".snap-stop\\:revert-layer{scroll-snap-stop:revert-layer;}");
  assertRule("snap-stop:unset", ".snap-stop\\:unset{scroll-snap-stop:unset;}");
  assertRule("snap-stop:normal", ".snap-stop\\:normal{scroll-snap-stop:normal;}");
  assertRule("snap-stop:always", ".snap-stop\\:always{scroll-snap-stop:always;}");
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
  // maps to -webkit-user-drag (no standard property exists)
  assertRule("user-drag:none", ".user-drag\\:none{-webkit-user-drag:none;}");
  assertRule("user-drag:element", ".user-drag\\:element{-webkit-user-drag:element;}");
  assertRule("user-drag:auto", ".user-drag\\:auto{-webkit-user-drag:auto;}");
  assertRule("user-drag:inherit", ".user-drag\\:inherit{-webkit-user-drag:inherit;}");
  // css-var fallback
  assertRule("user-drag:$x", ".user-drag\\:\\$x{-webkit-user-drag:var(--x);}");
});

describe("will-change", () => {
  assertRule("will-change:inherit", ".will-change\\:inherit{will-change:inherit;}");
  assertRule("will-change:initial", ".will-change\\:initial{will-change:initial;}");
  assertRule("will-change:revert", ".will-change\\:revert{will-change:revert;}");
  assertRule("will-change:revert-layer", ".will-change\\:revert-layer{will-change:revert-layer;}");
  assertRule("will-change:unset", ".will-change\\:unset{will-change:unset;}");
  assertRule("will-change:auto", ".will-change\\:auto{will-change:auto;}");
  assertRule("will-change:scroll", ".will-change\\:scroll{will-change:scroll-position;}");
  assertRule("will-change:contents", ".will-change\\:contents{will-change:contents;}");
  assertRule("will-change:transform", ".will-change\\:transform{will-change:transform;}");
});

describe("contain", () => {
  assertRule("contain:inherit", ".contain\\:inherit{contain:inherit;}");
  assertRule("contain:initial", ".contain\\:initial{contain:initial;}");
  assertRule("contain:revert", ".contain\\:revert{contain:revert;}");
  assertRule("contain:revert-layer", ".contain\\:revert-layer{contain:revert-layer;}");
  assertRule("contain:unset", ".contain\\:unset{contain:unset;}");
  assertRule("contain:none", ".contain\\:none{contain:none;}");
  assertRule("contain:strict", ".contain\\:strict{contain:strict;}");
  assertRule("contain:content", ".contain\\:content{contain:content;}");
  assertRule("contain:size", ".contain\\:size{contain:size;}");
  assertRule("contain:inline-size", ".contain\\:inline-size{contain:inline-size;}");
  assertRule("contain:layout", ".contain\\:layout{contain:layout;}");
  assertRule("contain:style", ".contain\\:style{contain:style;}");
  assertRule("contain:paint", ".contain\\:paint{contain:paint;}");
});
