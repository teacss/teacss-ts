import { describe } from "bun:test";
import { assertMerge, assertPrimitives, assertRule } from "../../tests/testers";

describe("text-align (text-align)", () => {
  assertRule("text-align:left", ".text-align\\:left{text-align:left;}");
  assertRule("text-align:center", ".text-align\\:center{text-align:center;}");
  assertRule("text-align:right", ".text-align\\:right{text-align:right;}");
  assertRule("text-align:justify", ".text-align\\:justify{text-align:justify;}");
  assertRule("text-align:start", ".text-align\\:start{text-align:start;}");
  assertRule("text-align:end", ".text-align\\:end{text-align:end;}");
  assertRule("text-align:match-parent", ".text-align\\:match-parent{text-align:match-parent;}");
  assertRule("text-align:justify-all", ".text-align\\:justify-all{text-align:justify-all;}");

  assertRule("text:left", "");

  assertRule("text-align:[center]", ".text-align\\:\\[center\\]{text-align:center;}");
  assertRule("text-align:$x", ".text-align\\:\\$x{text-align:var(--x);}");
  assertRule("text-align:inherit", ".text-align\\:inherit{text-align:inherit;}");
  assertRule("text-align:initial", ".text-align\\:initial{text-align:initial;}");
  assertRule("text-align:revert", ".text-align\\:revert{text-align:revert;}");
  assertRule("text-align:revert-layer", ".text-align\\:revert-layer{text-align:revert-layer;}");
  assertRule("text-align:unset", ".text-align\\:unset{text-align:unset;}");

  assertMerge(["text-align-last:center", "text-align:left"], "text-align:left");
  assertMerge(["text-align-all:center", "text-align:left"], "text-align:left");
  assertMerge(["text-align:left", "text-align-last:center"], "text-align:left text-align-last:center");
  assertMerge(["text-align:left", "text-align-all:center"], "text-align:left text-align-all:center");
  assertMerge(["text-align-last:center!", "text-align:left"], "text-align-last:center! text-align:left");
  assertMerge(["text-align-last:center", "text-align:left!"], "text-align:left!");
  assertMerge(["text-align-last:center@hover", "text-align:left"], "text-align-last:center@hover text-align:left");
  assertMerge(["text-align-last:center", "text-align:foo"], "text-align-last:center text-align:foo");
  assertMerge(["text-align-all:center", "text-align:foo"], "text-align-all:center text-align:foo");
  assertMerge(["text-align-last:center", "text-align-last:foo"], "text-align-last:center text-align-last:foo");
  assertMerge(["text-align-all:center", "text-align-all:foo"], "text-align-all:center text-align-all:foo");
});

describe("text-transform (text-transform)", () => {
  assertRule("text-transform:none", ".text-transform\\:none{text-transform:none;}");
  assertRule("text-transform:uppercase", ".text-transform\\:uppercase{text-transform:uppercase;}");
  assertRule("text-transform:lowercase", ".text-transform\\:lowercase{text-transform:lowercase;}");
  assertRule("text-transform:capitalize", ".text-transform\\:capitalize{text-transform:capitalize;}");
  assertRule("text-transform:normalcase", "");
  assertRule("text-transform:full-width", ".text-transform\\:full-width{text-transform:full-width;}");
  assertRule("text-transform:full-size-kana", ".text-transform\\:full-size-kana{text-transform:full-size-kana;}");
  assertRule("text-transform:math-auto", ".text-transform\\:math-auto{text-transform:math-auto;}");

  assertRule("text:uppercase", "");

  assertRule("text-transform:[uppercase_full-width]", ".text-transform\\:\\[uppercase_full-width\\]{text-transform:uppercase full-width;}");
  assertRule("text-transform:$x", ".text-transform\\:\\$x{text-transform:var(--x);}");
  assertRule("text-transform:inherit", ".text-transform\\:inherit{text-transform:inherit;}");
  assertRule("text-transform:unset", ".text-transform\\:unset{text-transform:unset;}");
});

describe("v00.52 text level 4 alignment and spacing", () => {
  assertRule("text-align-all:start", ".text-align-all\\:start{text-align-all:start;}");
  assertRule("text-align-all:match-parent", ".text-align-all\\:match-parent{text-align-all:match-parent;}");
  assertRule("text-align-all:[center]", ".text-align-all\\:\\[center\\]{text-align-all:center;}");
  assertRule("text-align-all:$x", ".text-align-all\\:\\$x{text-align-all:var(--x);}");
  assertRule("text-align-all:inherit", ".text-align-all\\:inherit{text-align-all:inherit;}");

  assertRule("text-group-align:none", ".text-group-align\\:none{text-group-align:none;}");
  assertRule("text-group-align:center", ".text-group-align\\:center{text-group-align:center;}");
  assertRule("text-group-align:[end]", ".text-group-align\\:\\[end\\]{text-group-align:end;}");

  assertRule("text-autospace:normal", ".text-autospace\\:normal{text-autospace:normal;}");
  assertRule("text-autospace:ideograph-alpha", ".text-autospace\\:ideograph-alpha{text-autospace:ideograph-alpha;}");
  assertRule("text-autospace:[ideograph-alpha_ideograph-numeric_replace]", ".text-autospace\\:\\[ideograph-alpha_ideograph-numeric_replace\\]{text-autospace:ideograph-alpha ideograph-numeric replace;}");
  assertRule("text-autospace:$x", ".text-autospace\\:\\$x{text-autospace:var(--x);}");

  assertRule("text-spacing-trim:trim-both", ".text-spacing-trim\\:trim-both{text-spacing-trim:trim-both;}");
  assertRule("text-spacing-trim:space-all", ".text-spacing-trim\\:space-all{text-spacing-trim:space-all;}");
  assertRule("text-spacing-trim:[trim-start]", ".text-spacing-trim\\:\\[trim-start\\]{text-spacing-trim:trim-start;}");

  assertRule("text-spacing:auto", ".text-spacing\\:auto{text-spacing:auto;}");
  assertRule("text-spacing:none", ".text-spacing\\:none{text-spacing:none;}");
  assertRule("text-spacing:[trim-both_ideograph-alpha]", ".text-spacing\\:\\[trim-both_ideograph-alpha\\]{text-spacing:trim-both ideograph-alpha;}");

  assertMerge(["text-align-all:inherit", "text-align-all:unset"], "text-align-all:unset");
  assertMerge(["text-group-align:inherit", "text-group-align:unset"], "text-group-align:unset");
  assertMerge(["text-autospace:inherit", "text-autospace:unset"], "text-autospace:unset");
  assertMerge(["text-spacing-trim:inherit", "text-spacing-trim:unset"], "text-spacing-trim:unset");
  assertMerge(["text-spacing:inherit", "text-spacing:unset"], "text-spacing:unset");
});

describe("text-wrap (text-wrap)", () => {
  assertRule("text-wrap:wrap", ".text-wrap\\:wrap{text-wrap:wrap;}");
  assertRule("text-wrap:nowrap", ".text-wrap\\:nowrap{text-wrap:nowrap;}");
  assertRule("text-wrap:balance", ".text-wrap\\:balance{text-wrap:balance;}");
  assertRule("text-wrap:pretty", ".text-wrap\\:pretty{text-wrap:pretty;}");
  assertRule("text-wrap:stable", ".text-wrap\\:stable{text-wrap:stable;}");

  assertRule("text:wrap", "");

  assertRule("text-wrap:[balance]", ".text-wrap\\:\\[balance\\]{text-wrap:balance;}");
  assertRule("text-wrap:$x", ".text-wrap\\:\\$x{text-wrap:var(--x);}");
  assertRule("text-wrap:inherit", ".text-wrap\\:inherit{text-wrap:inherit;}");
  assertRule("text-wrap:unset", ".text-wrap\\:unset{text-wrap:unset;}");

  assertMerge(["text-wrap:balance", "text-wrap-mode:nowrap"], "text-wrap:balance text-wrap-mode:nowrap");
  assertMerge(["text-wrap-mode:nowrap", "text-wrap:balance"], "text-wrap:balance");
  assertMerge(["text-wrap:balance", "text-wrap-style:pretty"], "text-wrap:balance text-wrap-style:pretty");
  assertMerge(["text-wrap-style:pretty", "text-wrap:balance"], "text-wrap:balance");
  assertMerge(["text-wrap:wrap", "text-wrap:nowrap"], "text-wrap:nowrap");
  assertMerge(["text-wrap:balance!", "text-wrap-mode:nowrap"], "text-wrap:balance!");
  assertMerge(["text-wrap-mode:nowrap", "text-wrap:balance!"], "text-wrap:balance!");
  assertMerge(["text-wrap:balance@hover", "text-wrap-mode:nowrap"], "text-wrap:balance@hover text-wrap-mode:nowrap");
  assertMerge(["text-wrap-mode:nowrap@hover", "text-wrap:balance@hover"], "text-wrap:balance@hover");
});

describe("text-orientation (text-orientation)", () => {
  assertRule("text-orientation:mixed", ".text-orientation\\:mixed{text-orientation:mixed;}");
  assertRule("text-orientation:upright", ".text-orientation\\:upright{text-orientation:upright;}");
  assertRule("text-orientation:sideways", ".text-orientation\\:sideways{text-orientation:sideways;}");
  assertRule("text-orientation:sideways-right", ".text-orientation\\:sideways-right{text-orientation:sideways-right;}");
  assertRule("text-orientation:use-glyph-orientation", "");
  assertRule("text:mixed", "");
  assertRule("text-orientation:[upright]", ".text-orientation\\:\\[upright\\]{text-orientation:upright;}");
  assertRule("text-orientation:$x", ".text-orientation\\:\\$x{text-orientation:var(--x);}");
  assertRule("text-orientation:inherit", ".text-orientation\\:inherit{text-orientation:inherit;}");
  assertRule("text-orientation:unset", ".text-orientation\\:unset{text-orientation:unset;}");
});

describe("text-color (text-color)", () => {
  assertRule("text-color:red", ".text-color\\:red{color:red;}");
  assertRule("text-color:red-800", ".text-color\\:red-800{color:var(--color-red-800);}");
  assertRule("text-color:current", ".text-color\\:current{color:currentColor;}");
  assertRule("text-color:[#abc]", ".text-color\\:\\[\\#abc\\]{color:#abc;}");
  assertRule("text-color:$x", ".text-color\\:\\$x{color:var(--x);}");
  assertRule("text-color:blue-800/50", ".text-color\\:blue-800\\/50{color:color-mix(in oklab, var(--color-blue-800) 50%, transparent);}");
  assertRule("text:red-800", "");
});

describe("text-indent", () => {
  assertRule("text-indent:2", ".text-indent\\:2{text-indent:0.5rem;}");
  assertRule("text-indent:50%", ".text-indent\\:50\\%{text-indent:50%;}");
  assertRule("text-indent:1/2", ".text-indent\\:1\\/2{text-indent:50%;}");
  assertRule("text-indent:[2em]", ".text-indent\\:\\[2em\\]{text-indent:2em;}");
  assertRule("text-indent:[2em_hanging]", ".text-indent\\:\\[2em_hanging\\]{text-indent:2em hanging;}");
  assertRule("text-indent:[2em_each-line]", ".text-indent\\:\\[2em_each-line\\]{text-indent:2em each-line;}");
  assertRule("text-indent:$x", ".text-indent\\:\\$x{text-indent:var(--x);}");
  assertRule("text-indent:inherit", ".text-indent\\:inherit{text-indent:inherit;}");
  assertRule("text-indent:unset", ".text-indent\\:unset{text-indent:unset;}");
});

describe("text-decoration-line (text-decoration-line / decoration-line)", () => {
  assertRule("decoration-line:underline", ".decoration-line\\:underline{text-decoration-line:underline;}");
  assertRule("decoration-line:overline", ".decoration-line\\:overline{text-decoration-line:overline;}");
  assertRule("decoration-line:strikeline", ".decoration-line\\:strikeline{text-decoration-line:line-through;}");
  assertRule("decoration-line:blink", ".decoration-line\\:blink{text-decoration-line:blink;}");
  assertRule("decoration-line:spelling-error", ".decoration-line\\:spelling-error{text-decoration-line:spelling-error;}");
  assertRule("decoration-line:grammar-error", ".decoration-line\\:grammar-error{text-decoration-line:grammar-error;}");
  assertRule("decoration-line:none", ".decoration-line\\:none{text-decoration-line:none;}");
  assertRule("decoration-line:[underline]", ".decoration-line\\:\\[underline\\]{text-decoration-line:underline;}");
  assertRule("decoration-line:$x", ".decoration-line\\:\\$x{text-decoration-line:var(--x);}");
  assertRule("decoration-line:inherit", ".decoration-line\\:inherit{text-decoration-line:inherit;}");
  assertRule("text-decoration-line:underline", "");
  assertRule("decoration:underline", "");

  assertRule("underline", "");
  assertRule("overline", "");
  assertRule("strikeline", "");
  assertRule("blinkline", "");
  assertRule("noneline", "");
  assertRule("blink", "");
  assertRule("none", "");
  assertRule("decoration-line:blinkline", "");
  assertRule("decoration-line:noneline", "");
});

describe("text-decoration-style (text-decoration-style / decoration-style)", () => {
  assertRule("decoration-style:solid", ".decoration-style\\:solid{text-decoration-style:solid;}");
  assertRule("decoration-style:double", ".decoration-style\\:double{text-decoration-style:double;}");
  assertRule("decoration-style:dotted", ".decoration-style\\:dotted{text-decoration-style:dotted;}");
  assertRule("decoration-style:dashed", ".decoration-style\\:dashed{text-decoration-style:dashed;}");
  assertRule("decoration-style:wavy", ".decoration-style\\:wavy{text-decoration-style:wavy;}");
  assertRule("decoration-style:[wavy]", ".decoration-style\\:\\[wavy\\]{text-decoration-style:wavy;}");
  assertRule("decoration-style:$x", ".decoration-style\\:\\$x{text-decoration-style:var(--x);}");
  assertRule("decoration-style:inherit", ".decoration-style\\:inherit{text-decoration-style:inherit;}");
  assertRule("text-decoration-style:solid", "");
  assertRule("decoration:solid", "");
});

describe("text-decoration-color (text-decoration-color / decoration-color)", () => {
  assertRule("decoration-color:red-800", ".decoration-color\\:red-800{text-decoration-color:var(--color-red-800);}");
  assertRule("decoration-color:current", ".decoration-color\\:current{text-decoration-color:currentColor;}");
  assertRule("decoration-color:[#abc]", ".decoration-color\\:\\[\\#abc\\]{text-decoration-color:#abc;}");
  assertRule("decoration-color:$x", ".decoration-color\\:\\$x{text-decoration-color:var(--x);}");
  assertRule("decoration-color:red-800/50", ".decoration-color\\:red-800\\/50{text-decoration-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  assertRule("text-decoration-color:red-800", "");
  assertRule("decoration:red-800", "");
});

describe("text-decoration-thickness (decoration-thickness / text-decoration-thickness)", () => {
  assertRule("decoration-thickness:auto", ".decoration-thickness\\:auto{text-decoration-thickness:auto;}");
  assertRule("decoration-thickness:from-font", ".decoration-thickness\\:from-font{text-decoration-thickness:from-font;}");
  assertRule("decoration-thickness:2", ".decoration-thickness\\:2{text-decoration-thickness:2px;}");
  assertRule("decoration-thickness:50%", ".decoration-thickness\\:50\\%{text-decoration-thickness:50%;}");
  assertRule("decoration-thickness:[3px]", ".decoration-thickness\\:\\[3px\\]{text-decoration-thickness:3px;}");
  assertRule("decoration-thickness:$x", ".decoration-thickness\\:\\$x{text-decoration-thickness:var(--x);}");
  assertRule("decoration-thickness:inherit", ".decoration-thickness\\:inherit{text-decoration-thickness:inherit;}");
  assertRule("decoration-thickness:[thin]", ".decoration-thickness\\:\\[thin\\]{text-decoration-thickness:thin;}");
  assertRule("decoration-thickness:[1px_2px]", "");
  assertMerge(["decoration-thickness:1", "decoration-thickness:[1px_2px]"], "decoration-thickness:1 decoration-thickness:[1px_2px]");
  assertRule("text-decoration-thickness:auto", "");
  assertRule("decoration:auto", "");
});

describe("v00.52 text decoration level 3/4 controls", () => {
  assertRule("underline-position:auto", ".underline-position\\:auto{text-underline-position:auto;}");
  assertRule("underline-position:under", ".underline-position\\:under{text-underline-position:under;}");
  assertRule("underline-position:[under_left]", ".underline-position\\:\\[under_left\\]{text-underline-position:under left;}");
  assertRule("underline-position:$x", ".underline-position\\:\\$x{text-underline-position:var(--x);}");
  assertRule("text-underline-position:auto", "");

  assertRule("decoration-skip-box:all", ".decoration-skip-box\\:all{text-decoration-skip-box:all;}");
  assertRule("decoration-skip-inset:auto", "");
  assertRule("decoration-skip-self:skip-all", ".decoration-skip-self\\:skip-all{text-decoration-skip-self:skip-all;}");
  assertRule("decoration-skip-self:[skip-underline_skip-overline]", ".decoration-skip-self\\:\\[skip-underline_skip-overline\\]{text-decoration-skip-self:skip-underline skip-overline;}");
  assertRule("decoration-skip-spaces:[start_end]", ".decoration-skip-spaces\\:\\[start_end\\]{text-decoration-skip-spaces:start end;}");
  assertRule("text-decoration-skip-box:all", "");
  assertRule("text-decoration-skip-inset:auto", "");
  assertRule("text-decoration-skip-self:skip-all", "");
  assertRule("text-decoration-skip-spaces:all", "");

  assertRule("text-emphasis-skip:spaces", ".text-emphasis-skip\\:spaces{text-emphasis-skip:spaces;}");
  assertRule("text-emphasis-skip:[spaces_punctuation]", ".text-emphasis-skip\\:\\[spaces_punctuation\\]{text-emphasis-skip:spaces punctuation;}");
  assertRule("emphasis-skip:spaces", "");

  assertMerge(["underline-position:inherit", "underline-position:unset"], "underline-position:unset");
  assertMerge(["decoration-skip-box:inherit", "decoration-skip-box:unset"], "decoration-skip-box:unset");
  assertMerge(["decoration-skip-self:inherit", "decoration-skip-self:unset"], "decoration-skip-self:unset");
  assertMerge(["decoration-skip-spaces:inherit", "decoration-skip-spaces:unset"], "decoration-skip-spaces:unset");
  assertMerge(["text-emphasis-skip:inherit", "text-emphasis-skip:unset"], "text-emphasis-skip:unset");
});

describe("text-underline-offset (text-underline-offset / underline-offset)", () => {
  assertRule("underline-offset:auto", ".underline-offset\\:auto{text-underline-offset:auto;}");
  assertRule("underline-offset:2", ".underline-offset\\:2{text-underline-offset:2px;}");
  assertRule("underline-offset:50%", ".underline-offset\\:50\\%{text-underline-offset:50%;}");
  assertRule("underline-offset:[3px]", ".underline-offset\\:\\[3px\\]{text-underline-offset:3px;}");
  assertRule("underline-offset:$x", ".underline-offset\\:\\$x{text-underline-offset:var(--x);}");
  assertRule("underline-offset:inherit", ".underline-offset\\:inherit{text-underline-offset:inherit;}");
  assertRule("underline-offset:[thin]", "");
  assertRule("underline-offset:[1px_2px]", "");
  assertMerge(["underline-offset:1", "underline-offset:[thin]"], "underline-offset:1 underline-offset:[thin]");
  assertRule("text-underline-offset:auto", "");
});

describe("text-stroke (complete shorthand + -webkit longhands)", () => {
  assertPrimitives("text-stroke", "");
  assertRule("text-stroke:0", "");
  assertRule("text-stroke:2", "");
  assertRule("text-stroke:2px", "");
  assertRule("text-stroke:[2px_red]", ".text-stroke\\:\\[2px_red\\]{-webkit-text-stroke:2px red;}");
  assertRule("text-stroke:$value", ".text-stroke\\:\\$value{-webkit-text-stroke:var(--value);}");
  assertRule("text-stroke:inherit", ".text-stroke\\:inherit{-webkit-text-stroke:inherit;}");
  assertRule("text-stroke-width:1", ".text-stroke-width\\:1{-webkit-text-stroke-width:1px;}");
  assertRule("text-stroke-width:px", "");
  assertRule("text-stroke-width:2", ".text-stroke-width\\:2{-webkit-text-stroke-width:2px;}");
  assertRule("text-stroke-width:[thin]", ".text-stroke-width\\:\\[thin\\]{-webkit-text-stroke-width:thin;}");
  assertRule("text-stroke-width:$x", ".text-stroke-width\\:\\$x{-webkit-text-stroke-width:var(--x);}");
  assertRule("text-stroke-width:inherit", ".text-stroke-width\\:inherit{-webkit-text-stroke-width:inherit;}");
  assertRule("text-stroke-width:-1", "");
  assertRule("text-stroke-width:[-1px]", "");
  assertRule("text-stroke-width:[1px_2px]", "");
  assertRule("text-stroke-color:red-800", ".text-stroke-color\\:red-800{-webkit-text-stroke-color:var(--color-red-800);}");
  assertRule("text-stroke-color:current", ".text-stroke-color\\:current{-webkit-text-stroke-color:currentColor;}");
  assertRule("text-stroke-color:[#abc]", ".text-stroke-color\\:\\[\\#abc\\]{-webkit-text-stroke-color:#abc;}");
  assertRule("text-stroke-color:inherit", ".text-stroke-color\\:inherit{-webkit-text-stroke-color:inherit;}");

  assertMerge(["text-stroke:[2px_red]", "text-stroke-width:4"], "text-stroke:[2px_red] text-stroke-width:4");
  assertMerge(["text-stroke-width:4", "text-stroke:[2px_red]"], "text-stroke:[2px_red]");
  assertMerge(["text-stroke:[2px_red]!", "text-stroke-color:red-800"], "text-stroke:[2px_red]!");
  assertMerge(["text-stroke-color:red-800@hover", "text-stroke:[2px_red]@hover"], "text-stroke:[2px_red]@hover");
  assertMerge(["text-stroke-width:1", "text-stroke-width:2"], "text-stroke-width:2");
  assertMerge(["text-stroke-width:0", "text-stroke-width:[thin]"], "text-stroke-width:[thin]");
  assertMerge(["text-stroke-width:1", "text-stroke-width:-1"], "text-stroke-width:1 text-stroke-width:-1");
  assertMerge(["text-stroke-color:red-800", "text-stroke-color:blue-800"], "text-stroke-color:blue-800");
  assertMerge(["text-stroke-width:1!", "text-stroke-width:2"], "text-stroke-width:1!");
  assertMerge(["text-stroke-width:1@hover", "text-stroke-width:2"], "text-stroke-width:1@hover text-stroke-width:2");
  assertMerge(["text-stroke-width:1@hover", "text-stroke-width:2@hover"], "text-stroke-width:2@hover");
});

describe("text-align-last", () => {
  assertRule("text-align-last:auto", ".text-align-last\\:auto{text-align-last:auto;}");
  assertRule("text-align-last:justify", ".text-align-last\\:justify{text-align-last:justify;}");
  assertRule("text-align-last:center", ".text-align-last\\:center{text-align-last:center;}");
  assertRule("text-align-last:match-parent", ".text-align-last\\:match-parent{text-align-last:match-parent;}");
  assertRule("text-align-last:[center]", ".text-align-last\\:\\[center\\]{text-align-last:center;}");
  assertRule("text-align-last:inherit", ".text-align-last\\:inherit{text-align-last:inherit;}");
  assertRule("text-align-last:foo", "");
});

describe("text-emphasis (complete shorthand + longhands)", () => {
  assertPrimitives("text-emphasis", "");
  assertRule("text-emphasis:filled", ".text-emphasis\\:filled{text-emphasis:filled var(--color-emphasis, #D9D9D9);}");
  assertRule("text-emphasis:sesame", ".text-emphasis\\:sesame{text-emphasis:sesame var(--color-emphasis, #D9D9D9);}");
  assertRule("text-emphasis-style:filled", ".text-emphasis-style\\:filled{text-emphasis-style:filled;}");
  assertRule("text-emphasis-style:sesame", ".text-emphasis-style\\:sesame{text-emphasis-style:sesame;}");
  assertRule("text-emphasis-style:[filled_dot]", ".text-emphasis-style\\:\\[filled_dot\\]{text-emphasis-style:filled dot;}");
  assertRule("text-emphasis-style:foo", "");
  assertRule("text-emphasis-color:red-500", ".text-emphasis-color\\:red-500{text-emphasis-color:var(--color-red-500);}");
  assertRule("text-emphasis-position:over", ".text-emphasis-position\\:over{text-emphasis-position:over;}");
  assertRule("text-emphasis-position:[over_right]", ".text-emphasis-position\\:\\[over_right\\]{text-emphasis-position:over right;}");
  assertRule("text-emphasis:none", ".text-emphasis\\:none{text-emphasis:none var(--color-emphasis, #D9D9D9);}");
  assertRule("text-emphasis:[filled_red]", ".text-emphasis\\:\\[filled_red\\]{text-emphasis:filled red;}");
  assertRule("text-emphasis:$value", ".text-emphasis\\:\\$value{text-emphasis:var(--value);}");
  assertRule("text-emphasis:inherit", ".text-emphasis\\:inherit{text-emphasis:inherit;}");
  assertRule("emphasis:none", "");
  assertRule("emphasis-style:filled", "");
  assertRule("emphasis-color:red-500", "");
  assertRule("emphasis-position:over", "");

  assertMerge(["text-emphasis:filled", "text-emphasis-style:dot"], "text-emphasis:filled text-emphasis-style:dot");
  assertMerge(["text-emphasis-style:dot", "text-emphasis:filled"], "text-emphasis:filled");
  assertMerge(["text-emphasis:filled", "text-emphasis-color:red-800"], "text-emphasis:filled text-emphasis-color:red-800");
  assertMerge(["text-emphasis-color:red-800", "text-emphasis:filled"], "text-emphasis:filled");
  assertMerge(["text-emphasis:[filled_red]", "text-emphasis-style:dot"], "text-emphasis:[filled_red] text-emphasis-style:dot");
  assertMerge(["text-emphasis-style:dot", "text-emphasis:[filled_red]"], "text-emphasis:[filled_red]");
  assertMerge(["text-emphasis:[filled_red]!", "text-emphasis-color:red-800"], "text-emphasis:[filled_red]!");
  assertMerge(["text-emphasis-color:red-800@hover", "text-emphasis:[filled_red]@hover"], "text-emphasis:[filled_red]@hover");
  assertMerge(["text-emphasis-style:dot", "text-emphasis-style:sesame"], "text-emphasis-style:sesame");
  assertMerge(["text-emphasis-color:red-500", "text-emphasis-color:blue-800"], "text-emphasis-color:blue-800");
  assertMerge(["text-emphasis:filled", "text-emphasis-position:over"], "text-emphasis:filled text-emphasis-position:over");
  assertMerge(["text-emphasis-style:dot!", "text-emphasis-style:sesame"], "text-emphasis-style:dot!");
  assertMerge(["text-emphasis-style:dot@hover", "text-emphasis-style:sesame"], "text-emphasis-style:dot@hover text-emphasis-style:sesame");
  assertMerge(["text-emphasis-style:dot@hover", "text-emphasis-style:sesame@hover"], "text-emphasis-style:sesame@hover");
});

describe("text-justify", () => {
  assertRule("text-justify:auto", ".text-justify\\:auto{text-justify:auto;}");
  assertRule("text-justify:none", ".text-justify\\:none{text-justify:none;}");
  assertRule("text-justify:inter-word", ".text-justify\\:inter-word{text-justify:inter-word;}");
  assertRule("text-justify:inter-character", ".text-justify\\:inter-character{text-justify:inter-character;}");
  assertRule("text-justify:ruby", ".text-justify\\:ruby{text-justify:ruby;}");
  assertRule("text-justify:no-compress", ".text-justify\\:no-compress{text-justify:no-compress;}");
  assertRule("text-justify:inherit", ".text-justify\\:inherit{text-justify:inherit;}");
  assertRule("text-justify:initial", ".text-justify\\:initial{text-justify:initial;}");
  assertRule("text-justify:revert", ".text-justify\\:revert{text-justify:revert;}");
  assertRule("text-justify:revert-layer", ".text-justify\\:revert-layer{text-justify:revert-layer;}");
  assertRule("text-justify:unset", ".text-justify\\:unset{text-justify:unset;}");
  assertRule("text-justify:[auto]", ".text-justify\\:\\[auto\\]{text-justify:auto;}");
  assertRule("text-justify:$x", ".text-justify\\:\\$x{text-justify:var(--x);}");
});

describe("text-decoration-skip-ink (decoration-skip-ink)", () => {
  assertRule("decoration-skip-ink:auto", ".decoration-skip-ink\\:auto{text-decoration-skip-ink:auto;}");
  assertRule("decoration-skip-ink:none", ".decoration-skip-ink\\:none{text-decoration-skip-ink:none;}");
  assertRule("decoration-skip-ink:all", ".decoration-skip-ink\\:all{text-decoration-skip-ink:all;}");
  assertRule("decoration-skip-ink:inherit", ".decoration-skip-ink\\:inherit{text-decoration-skip-ink:inherit;}");
  assertRule("decoration-skip-ink:initial", ".decoration-skip-ink\\:initial{text-decoration-skip-ink:initial;}");
  assertRule("decoration-skip-ink:revert", ".decoration-skip-ink\\:revert{text-decoration-skip-ink:revert;}");
  assertRule("decoration-skip-ink:revert-layer", ".decoration-skip-ink\\:revert-layer{text-decoration-skip-ink:revert-layer;}");
  assertRule("decoration-skip-ink:unset", ".decoration-skip-ink\\:unset{text-decoration-skip-ink:unset;}");
  assertRule("decoration-skip-ink:[all]", ".decoration-skip-ink\\:\\[all\\]{text-decoration-skip-ink:all;}");
  assertRule("decoration-skip-ink:$x", ".decoration-skip-ink\\:\\$x{text-decoration-skip-ink:var(--x);}");
  assertRule("text-decoration-skip-ink:auto", "");
});

describe("properties not provided without Chromium support", () => {
  assertRule("text-decoration-inset:auto", "");
  assertRule("text-decoration-skip:auto", "");
});

describe("text-wrap-mode", () => {
  assertRule("text-wrap-mode:wrap", ".text-wrap-mode\\:wrap{text-wrap-mode:wrap;}");
  assertRule("text-wrap-mode:nowrap", ".text-wrap-mode\\:nowrap{text-wrap-mode:nowrap;}");
  assertRule("text-wrap-mode:inherit", ".text-wrap-mode\\:inherit{text-wrap-mode:inherit;}");
  assertRule("text-wrap-mode:initial", ".text-wrap-mode\\:initial{text-wrap-mode:initial;}");
  assertRule("text-wrap-mode:revert", ".text-wrap-mode\\:revert{text-wrap-mode:revert;}");
  assertRule("text-wrap-mode:revert-layer", ".text-wrap-mode\\:revert-layer{text-wrap-mode:revert-layer;}");
  assertRule("text-wrap-mode:unset", ".text-wrap-mode\\:unset{text-wrap-mode:unset;}");
  assertRule("text-wrap-mode:[nowrap]", ".text-wrap-mode\\:\\[nowrap\\]{text-wrap-mode:nowrap;}");
  assertRule("text-wrap-mode:$x", ".text-wrap-mode\\:\\$x{text-wrap-mode:var(--x);}");

  assertMerge(["text-wrap-mode:wrap", "text-wrap-mode:nowrap"], "text-wrap-mode:nowrap");
  assertMerge(["text-wrap-mode:wrap!", "text-wrap-mode:nowrap"], "text-wrap-mode:wrap!");
  assertMerge(["text-wrap-mode:wrap@hover", "text-wrap-mode:nowrap"], "text-wrap-mode:wrap@hover text-wrap-mode:nowrap");
  assertMerge(["text-wrap-mode:wrap@hover", "text-wrap-mode:nowrap@hover"], "text-wrap-mode:nowrap@hover");
});

describe("text-wrap-style", () => {
  assertRule("text-wrap-style:auto", ".text-wrap-style\\:auto{text-wrap-style:auto;}");
  assertRule("text-wrap-style:balance", ".text-wrap-style\\:balance{text-wrap-style:balance;}");
  assertRule("text-wrap-style:stable", ".text-wrap-style\\:stable{text-wrap-style:stable;}");
  assertRule("text-wrap-style:pretty", ".text-wrap-style\\:pretty{text-wrap-style:pretty;}");
  assertRule("text-wrap-style:avoid-orphans", ".text-wrap-style\\:avoid-orphans{text-wrap-style:avoid-orphans;}");
  assertRule("text-wrap-style:inherit", ".text-wrap-style\\:inherit{text-wrap-style:inherit;}");
  assertRule("text-wrap-style:initial", ".text-wrap-style\\:initial{text-wrap-style:initial;}");
  assertRule("text-wrap-style:revert", ".text-wrap-style\\:revert{text-wrap-style:revert;}");
  assertRule("text-wrap-style:revert-layer", ".text-wrap-style\\:revert-layer{text-wrap-style:revert-layer;}");
  assertRule("text-wrap-style:unset", ".text-wrap-style\\:unset{text-wrap-style:unset;}");
  assertRule("text-wrap-style:[pretty]", ".text-wrap-style\\:\\[pretty\\]{text-wrap-style:pretty;}");
  assertRule("text-wrap-style:$x", ".text-wrap-style\\:\\$x{text-wrap-style:var(--x);}");

  assertMerge(["text-wrap-style:balance", "text-wrap-style:pretty"], "text-wrap-style:pretty");
  assertMerge(["text-wrap-style:balance!", "text-wrap-style:pretty"], "text-wrap-style:balance!");
  assertMerge(["text-wrap-style:balance@hover", "text-wrap-style:pretty"], "text-wrap-style:balance@hover text-wrap-style:pretty");
  assertMerge(["text-wrap-style:balance@hover", "text-wrap-style:pretty@hover"], "text-wrap-style:pretty@hover");
});
