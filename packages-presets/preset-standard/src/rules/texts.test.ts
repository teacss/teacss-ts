import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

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

describe("text-color (text-color / text)", () => {
  // color via the full `text-color:` prefix + the overloaded `text:` abbrev (color is the last fallback after the text-* enums)
  assertRule("text-color:red", ".text-color\\:red{color:red;}");
  assertRule("text-color:red-09", ".text-color\\:red-09{color:var(--color-red-09);}");
  assertRule("text-color:current", ".text-color\\:current{color:currentColor;}");
  assertRule("text-color:[#abc]", ".text-color\\:\\[\\#abc\\]{color:#abc;}");
  assertRule("text-color:$x", ".text-color\\:\\$x{color:var(--x);}");
  assertRule("text-color:blue-09/50", ".text-color\\:blue-09\\/50{color:color-mix(in oklab, var(--color-blue-09) 50%, transparent);}");
  // `text:` (overloaded with text-align etc.) takes only format-unambiguous colors
  assertRule("text:red", ".text\\:red{color:red;}");
  assertRule("text:red-09", ".text\\:red-09{color:var(--color-red-09);}");
  assertRule("text:current", ".text\\:current{color:currentColor;}");
  assertRule("text:blue-09/50", ".text\\:blue-09\\/50{color:color-mix(in oklab, var(--color-blue-09) 50%, transparent);}");
  // ambiguous (align vs color) → nothing; use the explicit text-color: / text-align:
  assertRule("text:[#abc]", "");
  assertRule("text:$x", "");
  assertRule("text:inherit", "");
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
  // overloaded `decoration:` takes only format-unambiguous colors; ambiguous → nothing (use decoration-color:)
  assertRule("decoration:red-09", ".decoration\\:red-09{text-decoration-color:var(--color-red-09);}");
  assertRule("decoration:[#abc]", "");
  assertRule("decoration:$x", "");
  assertRule("decoration:inherit", "");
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

describe("text-stroke (-webkit-text-stroke / -width / -color)", () => {
  // shorthand `text-stroke:` → -webkit-text-stroke (bare→px width, [w_color] for both, $var/global)
  assertRule("text-stroke:2", ".text-stroke\\:2{-webkit-text-stroke:2px;}");
  assertRule("text-stroke:2px", ".text-stroke\\:2px{-webkit-text-stroke:2px;}");
  assertRule("text-stroke:[2px_red]", ".text-stroke\\:\\[2px_red\\]{-webkit-text-stroke:2px red;}");
  assertRule("text-stroke:$x", ".text-stroke\\:\\$x{-webkit-text-stroke:var(--x);}");
  assertRule("text-stroke:inherit", ".text-stroke\\:inherit{-webkit-text-stroke:inherit;}");
  assertRule("text-stroke:red", ""); // not a width → no shorthand output (use text-stroke-color)
  // width longhand
  assertRule("text-stroke-width:2", ".text-stroke-width\\:2{-webkit-text-stroke-width:2px;}");
  assertRule("text-stroke-width:[thin]", ".text-stroke-width\\:\\[thin\\]{-webkit-text-stroke-width:thin;}");
  assertRule("text-stroke-width:$x", ".text-stroke-width\\:\\$x{-webkit-text-stroke-width:var(--x);}");
  assertRule("text-stroke-width:inherit", ".text-stroke-width\\:inherit{-webkit-text-stroke-width:inherit;}");
  // color longhand (full color grammar via colorHandler)
  assertRule("text-stroke-color:red-09", ".text-stroke-color\\:red-09{-webkit-text-stroke-color:var(--color-red-09);}");
  assertRule("text-stroke-color:current", ".text-stroke-color\\:current{-webkit-text-stroke-color:currentColor;}");
  assertRule("text-stroke-color:[#abc]", ".text-stroke-color\\:\\[\\#abc\\]{-webkit-text-stroke-color:#abc;}");
  assertRule("text-stroke-color:inherit", ".text-stroke-color\\:inherit{-webkit-text-stroke-color:inherit;}");
});

describe("text-align-last", () => {
  assertRule("text-align-last:auto", ".text-align-last\\:auto{text-align-last:auto;}");
  assertRule("text-align-last:justify", ".text-align-last\\:justify{text-align-last:justify;}");
  assertRule("text-align-last:center", ".text-align-last\\:center{text-align-last:center;}");
  assertRule("text-align-last:[center]", ".text-align-last\\:\\[center\\]{text-align-last:center;}");
  assertRule("text-align-last:inherit", ".text-align-last\\:inherit{text-align-last:inherit;}");
  assertRule("text-align-last:foo", "");
});

describe("text-emphasis (style / color / position + shorthand)", () => {
  // style: keywords static; combos / strings via `[…]`.
  assertRule("text-emphasis-style:filled", ".text-emphasis-style\\:filled{text-emphasis-style:filled;}");
  assertRule("text-emphasis-style:sesame", ".text-emphasis-style\\:sesame{text-emphasis-style:sesame;}");
  assertRule("text-emphasis-style:[filled_dot]", ".text-emphasis-style\\:\\[filled_dot\\]{text-emphasis-style:filled dot;}");
  assertRule("text-emphasis-style:foo", "");
  // color reuses the palette/color grammar.
  assertRule("text-emphasis-color:red-06", ".text-emphasis-color\\:red-06{text-emphasis-color:var(--color-red-06);}");
  // position: over | under; combos via `[…]`.
  assertRule("text-emphasis-position:over", ".text-emphasis-position\\:over{text-emphasis-position:over;}");
  assertRule("text-emphasis-position:[over_right]", ".text-emphasis-position\\:\\[over_right\\]{text-emphasis-position:over right;}");
  // shorthand: none + combos.
  assertRule("text-emphasis:none", ".text-emphasis\\:none{text-emphasis:none;}");
  assertRule("text-emphasis:[filled_red]", ".text-emphasis\\:\\[filled_red\\]{text-emphasis:filled red;}");
});
