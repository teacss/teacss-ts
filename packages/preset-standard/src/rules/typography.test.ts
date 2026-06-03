import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("text-align (text-align / text)", () => {
  // every value, full prefix
  assertRule("text-align:left", ".text-align\\:left{text-align:left;}");
  assertRule("text-align:center", ".text-align\\:center{text-align:center;}");
  assertRule("text-align:right", ".text-align\\:right{text-align:right;}");
  assertRule("text-align:justify", ".text-align\\:justify{text-align:justify;}");
  assertRule("text-align:start", ".text-align\\:start{text-align:start;}");
  assertRule("text-align:end", ".text-align\\:end{text-align:end;}");
  assertRule("text-align:match-parent", ".text-align\\:match-parent{text-align:match-parent;}"); // W3C
  assertRule("text-align:justify-all", ".text-align\\:justify-all{text-align:justify-all;}"); // CSS Text L4
  // abbrev `text:` — every value (text: is overloaded — color is the last fallback)
  assertRule("text:left", ".text\\:left{text-align:left;}");
  assertRule("text:center", ".text\\:center{text-align:center;}");
  assertRule("text:right", ".text\\:right{text-align:right;}");
  assertRule("text:justify", ".text\\:justify{text-align:justify;}");
  assertRule("text:start", ".text\\:start{text-align:start;}");
  assertRule("text:end", ".text\\:end{text-align:end;}");
  assertRule("text:match-parent", ".text\\:match-parent{text-align:match-parent;}");
  assertRule("text:justify-all", ".text\\:justify-all{text-align:justify-all;}");
  // globals / arbitrary / css-var via the full prefix
  assertRule("text-align:$x", ".text-align\\:\\$x{text-align:var(--x);}");
  assertRule("text-align:inherit", ".text-align\\:inherit{text-align:inherit;}");
  assertRule("text-align:initial", ".text-align\\:initial{text-align:initial;}");
  assertRule("text-align:revert", ".text-align\\:revert{text-align:revert;}");
  assertRule("text-align:revert-layer", ".text-align\\:revert-layer{text-align:revert-layer;}");
  assertRule("text-align:unset", ".text-align\\:unset{text-align:unset;}");
});

describe("text-transform (text-transform / text)", () => {
  // full prefix — every value (`normalcase`→`none`, plus raw W3C `none`)
  assertRule("text-transform:none", ".text-transform\\:none{text-transform:none;}");
  assertRule("text-transform:uppercase", ".text-transform\\:uppercase{text-transform:uppercase;}");
  assertRule("text-transform:lowercase", ".text-transform\\:lowercase{text-transform:lowercase;}");
  assertRule("text-transform:capitalize", ".text-transform\\:capitalize{text-transform:capitalize;}");
  assertRule("text-transform:normalcase", ".text-transform\\:normalcase{text-transform:none;}");
  assertRule("text-transform:full-width", ".text-transform\\:full-width{text-transform:full-width;}");
  assertRule("text-transform:full-size-kana", ".text-transform\\:full-size-kana{text-transform:full-size-kana;}");
  // abbrev `text:` — every value
  assertRule("text:none", ".text\\:none{text-transform:none;}");
  assertRule("text:uppercase", ".text\\:uppercase{text-transform:uppercase;}");
  assertRule("text:lowercase", ".text\\:lowercase{text-transform:lowercase;}");
  assertRule("text:capitalize", ".text\\:capitalize{text-transform:capitalize;}");
  assertRule("text:normalcase", ".text\\:normalcase{text-transform:none;}");
  assertRule("text:full-width", ".text\\:full-width{text-transform:full-width;}");
  assertRule("text:full-size-kana", ".text\\:full-size-kana{text-transform:full-size-kana;}");
  // combination + globals / arbitrary / css-var via the full prefix
  assertRule("text-transform:[uppercase_full-width]", ".text-transform\\:\\[uppercase_full-width\\]{text-transform:uppercase full-width;}");
  assertRule("text-transform:$x", ".text-transform\\:\\$x{text-transform:var(--x);}");
  assertRule("text-transform:inherit", ".text-transform\\:inherit{text-transform:inherit;}");
  assertRule("text-transform:unset", ".text-transform\\:unset{text-transform:unset;}");
});

describe("text-wrap (text-wrap / text)", () => {
  // full prefix — every value (W3C text-wrap: wrap | nowrap | balance | pretty | stable)
  assertRule("text-wrap:wrap", ".text-wrap\\:wrap{text-wrap:wrap;}");
  assertRule("text-wrap:nowrap", ".text-wrap\\:nowrap{text-wrap:nowrap;}");
  assertRule("text-wrap:balance", ".text-wrap\\:balance{text-wrap:balance;}");
  assertRule("text-wrap:pretty", ".text-wrap\\:pretty{text-wrap:pretty;}");
  assertRule("text-wrap:stable", ".text-wrap\\:stable{text-wrap:stable;}");
  // abbrev `text:` — every value
  assertRule("text:wrap", ".text\\:wrap{text-wrap:wrap;}");
  assertRule("text:nowrap", ".text\\:nowrap{text-wrap:nowrap;}");
  assertRule("text:balance", ".text\\:balance{text-wrap:balance;}");
  assertRule("text:pretty", ".text\\:pretty{text-wrap:pretty;}");
  assertRule("text:stable", ".text\\:stable{text-wrap:stable;}");
  // globals / arbitrary / css-var via the full prefix
  assertRule("text-wrap:$x", ".text-wrap\\:\\$x{text-wrap:var(--x);}");
  assertRule("text-wrap:inherit", ".text-wrap\\:inherit{text-wrap:inherit;}");
  assertRule("text-wrap:unset", ".text-wrap\\:unset{text-wrap:unset;}");
});

describe("text-overflow (text-overflow / text)", () => {
  // full prefix — W3C clip | ellipsis (+ TeaCSS `truncate`→`ellipsis`)
  assertRule("text-overflow:clip", ".text-overflow\\:clip{text-overflow:clip;}");
  assertRule("text-overflow:ellipsis", ".text-overflow\\:ellipsis{text-overflow:ellipsis;}");
  assertRule("text-overflow:truncate", ".text-overflow\\:truncate{text-overflow:ellipsis;}");
  // abbrev `text:`
  assertRule("text:clip", ".text\\:clip{text-overflow:clip;}");
  assertRule("text:ellipsis", ".text\\:ellipsis{text-overflow:ellipsis;}");
  assertRule("text:truncate", ".text\\:truncate{text-overflow:ellipsis;}");
  // <string> / globals / css-var via the full prefix
  assertRule("text-overflow:$x", ".text-overflow\\:\\$x{text-overflow:var(--x);}");
  assertRule("text-overflow:inherit", ".text-overflow\\:inherit{text-overflow:inherit;}");
  assertRule("text-overflow:unset", ".text-overflow\\:unset{text-overflow:unset;}");
});

describe("text-orientation (text-orientation / text)", () => {
  // full prefix — W3C: mixed | upright | sideways | sideways-right | use-glyph-orientation
  assertRule("text-orientation:mixed", ".text-orientation\\:mixed{text-orientation:mixed;}");
  assertRule("text-orientation:upright", ".text-orientation\\:upright{text-orientation:upright;}");
  assertRule("text-orientation:sideways", ".text-orientation\\:sideways{text-orientation:sideways;}");
  assertRule("text-orientation:sideways-right", ".text-orientation\\:sideways-right{text-orientation:sideways-right;}");
  assertRule("text-orientation:use-glyph-orientation", ".text-orientation\\:use-glyph-orientation{text-orientation:use-glyph-orientation;}");
  // abbrev `text:`
  assertRule("text:mixed", ".text\\:mixed{text-orientation:mixed;}");
  assertRule("text:upright", ".text\\:upright{text-orientation:upright;}");
  assertRule("text:sideways", ".text\\:sideways{text-orientation:sideways;}");
  // globals / arbitrary / css-var via the full prefix
  assertRule("text-orientation:$x", ".text-orientation\\:\\$x{text-orientation:var(--x);}");
  assertRule("text-orientation:inherit", ".text-orientation\\:inherit{text-orientation:inherit;}");
  assertRule("text-orientation:unset", ".text-orientation\\:unset{text-orientation:unset;}");
});

describe("color (text:<color>)", () => {
  // color is set via the overloaded `text:` prefix (color is the last fallback after the text-* enums)
  assertRule("text:red", ".text\\:red{color:red;}");
  assertRule("text:red-09", ".text\\:red-09{color:var(--color-red-09);}");
  assertRule("text:current", ".text\\:current{color:currentColor;}");
  assertRule("text:[#abc]", ".text\\:\\[\\#abc\\]{color:#abc;}");
  assertRule("text:$x", ".text\\:\\$x{color:var(--x);}");
  assertRule("text:blue-09/50", ".text\\:blue-09\\/50{color:color-mix(in oklab, var(--color-blue-09) 50%, transparent);}");
});

describe("text-indent", () => {
  // W3C <length-percentage> && hanging? && each-line?
  assertRule("text-indent:2", ".text-indent\\:2{text-indent:0.5rem;}"); // bare number → rem scale
  assertRule("text-indent:50%", ".text-indent\\:50\\%{text-indent:50%;}");
  assertRule("text-indent:1/2", ".text-indent\\:1\\/2{text-indent:50%;}"); // fraction → %
  assertRule("text-indent:[2em]", ".text-indent\\:\\[2em\\]{text-indent:2em;}");
  assertRule("text-indent:[2em_hanging]", ".text-indent\\:\\[2em_hanging\\]{text-indent:2em hanging;}");
  assertRule("text-indent:[2em_each-line]", ".text-indent\\:\\[2em_each-line\\]{text-indent:2em each-line;}");
  assertRule("text-indent:$x", ".text-indent\\:\\$x{text-indent:var(--x);}");
  assertRule("text-indent:inherit", ".text-indent\\:inherit{text-indent:inherit;}");
  assertRule("text-indent:unset", ".text-indent\\:unset{text-indent:unset;}");
});

describe("text-decoration-line (text-decoration-line / decoration-line / decoration)", () => {
  // every W3C value × all three prefixes; `strikeline`→`line-through`
  assertRule("text-decoration-line:underline", ".text-decoration-line\\:underline{text-decoration-line:underline;}");
  assertRule("text-decoration-line:overline", ".text-decoration-line\\:overline{text-decoration-line:overline;}");
  assertRule("text-decoration-line:strikeline", ".text-decoration-line\\:strikeline{text-decoration-line:line-through;}");
  assertRule("text-decoration-line:blink", ".text-decoration-line\\:blink{text-decoration-line:blink;}"); // W3C (deprecated)
  assertRule("text-decoration-line:none", ".text-decoration-line\\:none{text-decoration-line:none;}");
  assertRule("decoration-line:underline", ".decoration-line\\:underline{text-decoration-line:underline;}");
  assertRule("decoration-line:overline", ".decoration-line\\:overline{text-decoration-line:overline;}");
  assertRule("decoration-line:strikeline", ".decoration-line\\:strikeline{text-decoration-line:line-through;}");
  assertRule("decoration-line:blink", ".decoration-line\\:blink{text-decoration-line:blink;}");
  assertRule("decoration-line:none", ".decoration-line\\:none{text-decoration-line:none;}");
  assertRule("decoration:underline", ".decoration\\:underline{text-decoration-line:underline;}");
  assertRule("decoration:overline", ".decoration\\:overline{text-decoration-line:overline;}");
  assertRule("decoration:strikeline", ".decoration\\:strikeline{text-decoration-line:line-through;}");
  assertRule("decoration:blink", ".decoration\\:blink{text-decoration-line:blink;}");
  assertRule("decoration:none", ".decoration\\:none{text-decoration-line:none;}");
  // arbitrary / $var / global (full + abbrev dynamic fallback)
  assertRule("text-decoration-line:[underline]", ".text-decoration-line\\:\\[underline\\]{text-decoration-line:underline;}");
  assertRule("text-decoration-line:$x", ".text-decoration-line\\:\\$x{text-decoration-line:var(--x);}");
  assertRule("text-decoration-line:inherit", ".text-decoration-line\\:inherit{text-decoration-line:inherit;}");
  assertRule("decoration-line:[underline]", ".decoration-line\\:\\[underline\\]{text-decoration-line:underline;}");
  assertRule("decoration-line:inherit", ".decoration-line\\:inherit{text-decoration-line:inherit;}");
});

describe("text-decoration-style (text-decoration-style / decoration-style / decoration)", () => {
  // every W3C value × all three prefixes
  assertRule("text-decoration-style:solid", ".text-decoration-style\\:solid{text-decoration-style:solid;}");
  assertRule("text-decoration-style:double", ".text-decoration-style\\:double{text-decoration-style:double;}");
  assertRule("text-decoration-style:dotted", ".text-decoration-style\\:dotted{text-decoration-style:dotted;}");
  assertRule("text-decoration-style:dashed", ".text-decoration-style\\:dashed{text-decoration-style:dashed;}");
  assertRule("text-decoration-style:wavy", ".text-decoration-style\\:wavy{text-decoration-style:wavy;}");
  assertRule("decoration-style:solid", ".decoration-style\\:solid{text-decoration-style:solid;}");
  assertRule("decoration-style:double", ".decoration-style\\:double{text-decoration-style:double;}");
  assertRule("decoration-style:dotted", ".decoration-style\\:dotted{text-decoration-style:dotted;}");
  assertRule("decoration-style:dashed", ".decoration-style\\:dashed{text-decoration-style:dashed;}");
  assertRule("decoration-style:wavy", ".decoration-style\\:wavy{text-decoration-style:wavy;}");
  assertRule("decoration:solid", ".decoration\\:solid{text-decoration-style:solid;}");
  assertRule("decoration:double", ".decoration\\:double{text-decoration-style:double;}");
  assertRule("decoration:dotted", ".decoration\\:dotted{text-decoration-style:dotted;}");
  assertRule("decoration:dashed", ".decoration\\:dashed{text-decoration-style:dashed;}");
  assertRule("decoration:wavy", ".decoration\\:wavy{text-decoration-style:wavy;}");
  // arbitrary / $var / global
  assertRule("text-decoration-style:[wavy]", ".text-decoration-style\\:\\[wavy\\]{text-decoration-style:wavy;}");
  assertRule("text-decoration-style:$x", ".text-decoration-style\\:\\$x{text-decoration-style:var(--x);}");
  assertRule("text-decoration-style:inherit", ".text-decoration-style\\:inherit{text-decoration-style:inherit;}");
  assertRule("decoration-style:inherit", ".decoration-style\\:inherit{text-decoration-style:inherit;}");
});

describe("text-decoration-color (text-decoration-color / decoration-color / decoration)", () => {
  // full color grammar (colorHandler) × all three prefixes
  assertRule("text-decoration-color:red-09", ".text-decoration-color\\:red-09{text-decoration-color:var(--color-red-09);}");
  assertRule("text-decoration-color:current", ".text-decoration-color\\:current{text-decoration-color:currentColor;}");
  assertRule("text-decoration-color:[#abc]", ".text-decoration-color\\:\\[\\#abc\\]{text-decoration-color:#abc;}");
  assertRule("text-decoration-color:$x", ".text-decoration-color\\:\\$x{text-decoration-color:var(--x);}");
  assertRule("decoration-color:red-09", ".decoration-color\\:red-09{text-decoration-color:var(--color-red-09);}");
  assertRule("decoration-color:current", ".decoration-color\\:current{text-decoration-color:currentColor;}");
  assertRule("decoration-color:[#abc]", ".decoration-color\\:\\[\\#abc\\]{text-decoration-color:#abc;}");
  assertRule("decoration:red-09", ".decoration\\:red-09{text-decoration-color:var(--color-red-09);}");
  assertRule("decoration:[#abc]", ".decoration\\:\\[\\#abc\\]{text-decoration-color:#abc;}");
});

describe("text-decoration-thickness (decoration / decoration-thickness / text-decoration-thickness)", () => {
  // keywords: auto / from-font — via `decoration:` (family abbrev), `decoration-thickness:`, full prefix
  assertRule("decoration:auto", ".decoration\\:auto{text-decoration-thickness:auto;}");
  assertRule("decoration:from-font", ".decoration\\:from-font{text-decoration-thickness:from-font;}");
  assertRule("decoration-thickness:auto", ".decoration-thickness\\:auto{text-decoration-thickness:auto;}");
  assertRule("decoration-thickness:from-font", ".decoration-thickness\\:from-font{text-decoration-thickness:from-font;}");
  assertRule("text-decoration-thickness:auto", ".text-decoration-thickness\\:auto{text-decoration-thickness:auto;}");
  assertRule("text-decoration-thickness:from-font", ".text-decoration-thickness\\:from-font{text-decoration-thickness:from-font;}");
  // <length> (bare → px) / <percentage> / arbitrary — both prefixes
  assertRule("decoration-thickness:2", ".decoration-thickness\\:2{text-decoration-thickness:2px;}");
  assertRule("decoration-thickness:50%", ".decoration-thickness\\:50\\%{text-decoration-thickness:50%;}");
  assertRule("decoration-thickness:[3px]", ".decoration-thickness\\:\\[3px\\]{text-decoration-thickness:3px;}");
  assertRule("text-decoration-thickness:2", ".text-decoration-thickness\\:2{text-decoration-thickness:2px;}");
  assertRule("text-decoration-thickness:50%", ".text-decoration-thickness\\:50\\%{text-decoration-thickness:50%;}");
  assertRule("text-decoration-thickness:[3px]", ".text-decoration-thickness\\:\\[3px\\]{text-decoration-thickness:3px;}");
  // $var / globals
  assertRule("text-decoration-thickness:$x", ".text-decoration-thickness\\:\\$x{text-decoration-thickness:var(--x);}");
  assertRule("text-decoration-thickness:inherit", ".text-decoration-thickness\\:inherit{text-decoration-thickness:inherit;}");
});

describe("text-underline-offset (text-underline-offset / underline-offset)", () => {
  // auto | <length>(bare→px) | <percentage> | [...] | $var | globals — both prefixes
  assertRule("underline-offset:auto", ".underline-offset\\:auto{text-underline-offset:auto;}");
  assertRule("underline-offset:2", ".underline-offset\\:2{text-underline-offset:2px;}");
  assertRule("underline-offset:50%", ".underline-offset\\:50\\%{text-underline-offset:50%;}");
  assertRule("underline-offset:[3px]", ".underline-offset\\:\\[3px\\]{text-underline-offset:3px;}");
  assertRule("underline-offset:$x", ".underline-offset\\:\\$x{text-underline-offset:var(--x);}");
  assertRule("underline-offset:inherit", ".underline-offset\\:inherit{text-underline-offset:inherit;}");
  assertRule("text-underline-offset:auto", ".text-underline-offset\\:auto{text-underline-offset:auto;}");
  assertRule("text-underline-offset:2", ".text-underline-offset\\:2{text-underline-offset:2px;}");
  assertRule("text-underline-offset:50%", ".text-underline-offset\\:50\\%{text-underline-offset:50%;}");
  assertRule("text-underline-offset:[3px]", ".text-underline-offset\\:\\[3px\\]{text-underline-offset:3px;}");
  assertRule("text-underline-offset:$x", ".text-underline-offset\\:\\$x{text-underline-offset:var(--x);}");
  assertRule("text-underline-offset:inherit", ".text-underline-offset\\:inherit{text-underline-offset:inherit;}");
});

describe("line-height (line-height / line-h)", () => {
  // theme key → var; none → 1; normal → normal; bare number unitless; length/%/[…]/$var/global — both prefixes
  assertRule("line-height:tight", ".line-height\\:tight{line-height:var(--line-height-tight);}");
  assertRule("line-height:none", ".line-height\\:none{line-height:1;}");
  assertRule("line-height:normal", ".line-height\\:normal{line-height:normal;}");
  assertRule("line-height:1x", ".line-height\\:1x{line-height:var(--line-height-1x);}");
  assertRule("line-height:1.5", ".line-height\\:1\\.5{line-height:1.5;}");
  assertRule("line-height:24px", ".line-height\\:24px{line-height:24px;}");
  assertRule("line-height:50%", ".line-height\\:50\\%{line-height:50%;}");
  assertRule("line-height:[1.4]", ".line-height\\:\\[1\\.4\\]{line-height:1.4;}");
  assertRule("line-height:$x", ".line-height\\:\\$x{line-height:var(--x);}");
  assertRule("line-height:inherit", ".line-height\\:inherit{line-height:inherit;}");
  assertRule("line-h:tight", ".line-h\\:tight{line-height:var(--line-height-tight);}");
  assertRule("line-h:none", ".line-h\\:none{line-height:1;}");
  assertRule("line-h:normal", ".line-h\\:normal{line-height:normal;}");
  assertRule("line-h:1x", ".line-h\\:1x{line-height:var(--line-height-1x);}");
  assertRule("line-h:1.5", ".line-h\\:1\\.5{line-height:1.5;}");
  assertRule("line-h:24px", ".line-h\\:24px{line-height:24px;}");
  assertRule("line-h:50%", ".line-h\\:50\\%{line-height:50%;}");
  assertRule("line-h:[1.4]", ".line-h\\:\\[1\\.4\\]{line-height:1.4;}");
  assertRule("line-h:$x", ".line-h\\:\\$x{line-height:var(--x);}");
  assertRule("line-h:inherit", ".line-h\\:inherit{line-height:inherit;}");
});

describe("line-clamp", () => {
  // W3C `none | <integer>` (+ `[n]`/`$var` escape hatches); integer sets the -webkit-box clamp group, none resets it
  assertRule("line-clamp:3", ".line-clamp\\:3{-webkit-line-clamp:3;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-clamp:none", ".line-clamp\\:none{-webkit-line-clamp:unset;overflow:visible;display:block;-webkit-box-orient:horizontal;}");
  assertRule("line-clamp:[5]", ".line-clamp\\:\\[5\\]{-webkit-line-clamp:5;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-clamp:$x", ".line-clamp\\:\\$x{-webkit-line-clamp:var(--x);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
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
});
