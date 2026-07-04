import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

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
});

describe("text-transform (text-transform)", () => {
  assertRule("text-transform:none", ".text-transform\\:none{text-transform:none;}");
  assertRule("text-transform:uppercase", ".text-transform\\:uppercase{text-transform:uppercase;}");
  assertRule("text-transform:lowercase", ".text-transform\\:lowercase{text-transform:lowercase;}");
  assertRule("text-transform:capitalize", ".text-transform\\:capitalize{text-transform:capitalize;}");
  assertRule("text-transform:normalcase", ".text-transform\\:normalcase{text-transform:none;}");
  assertRule("text-transform:full-width", ".text-transform\\:full-width{text-transform:full-width;}");
  assertRule("text-transform:full-size-kana", ".text-transform\\:full-size-kana{text-transform:full-size-kana;}");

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

  for (const prefix of ["text-align-all", "text-group-align", "text-autospace", "text-spacing-trim", "text-spacing"]) {
    assertMerge([`${prefix}:inherit`, `${prefix}:unset`], `${prefix}:unset`);
  }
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

  for (const narrow of ["text-wrap-mode:nowrap", "text-wrap-style:pretty"]) {
    assertMerge(["text-wrap:balance", narrow], `text-wrap:balance ${narrow}`);
    assertMerge([narrow, "text-wrap:balance"], "text-wrap:balance");
  }
  assertMerge(["text-wrap:wrap", "text-wrap:nowrap"], "text-wrap:nowrap");
  assertMerge(["text-wrap:balance!", "text-wrap-mode:nowrap"], "text-wrap:balance!");
  assertMerge(["text-wrap-mode:nowrap", "text-wrap:balance!"], "text-wrap:balance!");
  assertMerge(["text-wrap:balance@hover", "text-wrap-mode:nowrap"], "text-wrap:balance@hover text-wrap-mode:nowrap");
  assertMerge(["text-wrap-mode:nowrap@hover", "text-wrap:balance@hover"], "text-wrap:balance@hover");
});

describe("text-overflow (text-overflow)", () => {
  assertRule("text-overflow:clip", ".text-overflow\\:clip{text-overflow:clip;}");
  assertRule("text-overflow:ellipsis", ".text-overflow\\:ellipsis{text-overflow:ellipsis;}");
  assertRule("text-overflow:truncate", ".text-overflow\\:truncate{text-overflow:ellipsis;}");
  assertRule("text:clip", "");
  assertRule("text-overflow:$x", ".text-overflow\\:\\$x{text-overflow:var(--x);}");
  assertRule("text-overflow:inherit", ".text-overflow\\:inherit{text-overflow:inherit;}");
  assertRule("text-overflow:unset", ".text-overflow\\:unset{text-overflow:unset;}");

  assertMerge(["text-overflow:clip", "text-overflow:ellipsis"], "text-overflow:ellipsis");
  assertMerge(["text-overflow:clip!", "text-overflow:ellipsis"], "text-overflow:clip!");
  assertMerge(["text-overflow:clip@hover", "text-overflow:ellipsis"], "text-overflow:clip@hover text-overflow:ellipsis");
  assertMerge(["text-overflow:clip@hover", "text-overflow:ellipsis@hover"], "text-overflow:ellipsis@hover");
});

describe("text-orientation (text-orientation)", () => {
  assertRule("text-orientation:mixed", ".text-orientation\\:mixed{text-orientation:mixed;}");
  assertRule("text-orientation:upright", ".text-orientation\\:upright{text-orientation:upright;}");
  assertRule("text-orientation:sideways", ".text-orientation\\:sideways{text-orientation:sideways;}");
  assertRule("text-orientation:sideways-right", ".text-orientation\\:sideways-right{text-orientation:sideways-right;}");
  assertRule("text-orientation:use-glyph-orientation", ".text-orientation\\:use-glyph-orientation{text-orientation:use-glyph-orientation;}");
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

describe("text-truncate (single-line ellipsis helper)", () => {
  assertRule("text-truncate", ".text-truncate{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}");

  for (const narrow of ["overflow:visible", "overflow-x:scroll", "text-overflow:clip", "white-space:normal"]) {
    assertMerge(["text-truncate", narrow], `text-truncate ${narrow}`);
    assertMerge([narrow, "text-truncate"], "text-truncate");
  }
  assertMerge(["text-truncate!", "overflow:visible"], "text-truncate!");
  assertMerge(["overflow:visible", "text-truncate!"], "text-truncate!");
  assertMerge(["text-truncate@hover", "overflow:visible"], "text-truncate@hover overflow:visible");
  assertMerge(["overflow:visible@hover", "text-truncate@hover"], "text-truncate@hover");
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
  assertRule("decoration-line:none", ".decoration-line\\:none{text-decoration-line:none;}");
  assertRule("decoration-line:[underline]", ".decoration-line\\:\\[underline\\]{text-decoration-line:underline;}");
  assertRule("decoration-line:$x", ".decoration-line\\:\\$x{text-decoration-line:var(--x);}");
  assertRule("decoration-line:inherit", ".decoration-line\\:inherit{text-decoration-line:inherit;}");
  assertRule("text-decoration-line:underline", "");
  assertRule("decoration:underline", "");

  assertRule("underline", ".underline{text-decoration-line:underline;}");
  assertRule("overline", ".overline{text-decoration-line:overline;}");
  assertRule("strikeline", ".strikeline{text-decoration-line:line-through;}");
  assertRule("blinkline", ".blinkline{text-decoration-line:blink;}");
  assertRule("noneline", ".noneline{text-decoration-line:none;}");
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
  assertRule("text-decoration-thickness:auto", "");
  assertRule("decoration:auto", "");
});

describe("v00.52 text decoration level 3/4 controls", () => {
  assertRule("text-underline-position:auto", ".text-underline-position\\:auto{text-underline-position:auto;}");
  assertRule("text-underline-position:under", ".text-underline-position\\:under{text-underline-position:under;}");
  assertRule("text-underline-position:[under_left]", ".text-underline-position\\:\\[under_left\\]{text-underline-position:under left;}");
  assertRule("text-underline-position:$x", ".text-underline-position\\:\\$x{text-underline-position:var(--x);}");

  assertRule("text-decoration-inset:auto", ".text-decoration-inset\\:auto{text-decoration-inset:auto;}");
  assertRule("text-decoration-inset:2", ".text-decoration-inset\\:2{text-decoration-inset:2px;}");
  assertRule("text-decoration-inset:[1em_-1em]", ".text-decoration-inset\\:\\[1em_-1em\\]{text-decoration-inset:1em -1em;}");
  assertRule("text-decoration-inset:$x", ".text-decoration-inset\\:\\$x{text-decoration-inset:var(--x);}");

  assertRule("text-decoration-skip:auto", ".text-decoration-skip\\:auto{text-decoration-skip:auto;}");
  assertRule("text-decoration-skip:none", ".text-decoration-skip\\:none{text-decoration-skip:none;}");
  assertRule("text-decoration-skip-box:all", ".text-decoration-skip-box\\:all{text-decoration-skip-box:all;}");
  assertRule("text-decoration-skip-inset:auto", ".text-decoration-skip-inset\\:auto{text-decoration-skip-inset:auto;}");
  assertRule("text-decoration-skip-self:skip-all", ".text-decoration-skip-self\\:skip-all{text-decoration-skip-self:skip-all;}");
  assertRule("text-decoration-skip-self:[skip-underline_skip-overline]", ".text-decoration-skip-self\\:\\[skip-underline_skip-overline\\]{text-decoration-skip-self:skip-underline skip-overline;}");
  assertRule("text-decoration-skip-spaces:[start_end]", ".text-decoration-skip-spaces\\:\\[start_end\\]{text-decoration-skip-spaces:start end;}");

  assertRule("text-emphasis-skip:spaces", ".text-emphasis-skip\\:spaces{text-emphasis-skip:spaces;}");
  assertRule("text-emphasis-skip:[spaces_punctuation]", ".text-emphasis-skip\\:\\[spaces_punctuation\\]{text-emphasis-skip:spaces punctuation;}");

  for (const prefix of ["text-underline-position", "text-decoration-inset", "text-decoration-skip", "text-decoration-skip-box", "text-decoration-skip-inset", "text-decoration-skip-self", "text-decoration-skip-spaces", "text-emphasis-skip"]) {
    assertMerge([`${prefix}:inherit`, `${prefix}:unset`], `${prefix}:unset`);
  }
});

describe("text-underline-offset (text-underline-offset / underline-offset)", () => {
  assertRule("underline-offset:auto", ".underline-offset\\:auto{text-underline-offset:auto;}");
  assertRule("underline-offset:2", ".underline-offset\\:2{text-underline-offset:2px;}");
  assertRule("underline-offset:50%", ".underline-offset\\:50\\%{text-underline-offset:50%;}");
  assertRule("underline-offset:[3px]", ".underline-offset\\:\\[3px\\]{text-underline-offset:3px;}");
  assertRule("underline-offset:$x", ".underline-offset\\:\\$x{text-underline-offset:var(--x);}");
  assertRule("underline-offset:inherit", ".underline-offset\\:inherit{text-underline-offset:inherit;}");
  assertRule("text-underline-offset:auto", "");
});

describe("text-stroke (-webkit-text-stroke / -width / -color)", () => {
  assertRule("text-stroke:2", ".text-stroke\\:2{-webkit-text-stroke:2px;}");
  assertRule("text-stroke:2px", ".text-stroke\\:2px{-webkit-text-stroke:2px;}");
  assertRule("text-stroke:[2px_red]", ".text-stroke\\:\\[2px_red\\]{-webkit-text-stroke:2px red;}");
  assertRule("text-stroke:$x", ".text-stroke\\:\\$x{-webkit-text-stroke:var(--x);}");
  assertRule("text-stroke:inherit", ".text-stroke\\:inherit{-webkit-text-stroke:inherit;}");
  assertRule("text-stroke:red", "");
  assertRule("text-stroke-width:2", ".text-stroke-width\\:2{-webkit-text-stroke-width:2px;}");
  assertRule("text-stroke-width:[thin]", ".text-stroke-width\\:\\[thin\\]{-webkit-text-stroke-width:thin;}");
  assertRule("text-stroke-width:$x", ".text-stroke-width\\:\\$x{-webkit-text-stroke-width:var(--x);}");
  assertRule("text-stroke-width:inherit", ".text-stroke-width\\:inherit{-webkit-text-stroke-width:inherit;}");
  assertRule("text-stroke-color:red-800", ".text-stroke-color\\:red-800{-webkit-text-stroke-color:var(--color-red-800);}");
  assertRule("text-stroke-color:current", ".text-stroke-color\\:current{-webkit-text-stroke-color:currentColor;}");
  assertRule("text-stroke-color:[#abc]", ".text-stroke-color\\:\\[\\#abc\\]{-webkit-text-stroke-color:#abc;}");
  assertRule("text-stroke-color:inherit", ".text-stroke-color\\:inherit{-webkit-text-stroke-color:inherit;}");

  for (const narrow of ["text-stroke-width:4", "text-stroke-color:red-800"]) {
    assertMerge(["text-stroke:1", narrow], `text-stroke:1 ${narrow}`);
    assertMerge([narrow, "text-stroke:1"], "text-stroke:1");
  }
  assertMerge(["text-stroke:1", "text-stroke:2"], "text-stroke:2");
  assertMerge(["text-stroke-width:1", "text-stroke-width:2"], "text-stroke-width:2");
  assertMerge(["text-stroke-color:red-800", "text-stroke-color:blue-800"], "text-stroke-color:blue-800");
  assertMerge(["text-stroke:1!", "text-stroke-color:red-800"], "text-stroke:1!");
  assertMerge(["text-stroke-color:red-800", "text-stroke:1!"], "text-stroke:1!");
  assertMerge(["text-stroke:1@hover", "text-stroke-color:red-800"], "text-stroke:1@hover text-stroke-color:red-800");
  assertMerge(["text-stroke-color:red-800@hover", "text-stroke:1@hover"], "text-stroke:1@hover");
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
  assertRule("emphasis-style:filled", ".emphasis-style\\:filled{text-emphasis-style:filled;}");
  assertRule("emphasis-style:sesame", ".emphasis-style\\:sesame{text-emphasis-style:sesame;}");
  assertRule("emphasis-style:[filled_dot]", ".emphasis-style\\:\\[filled_dot\\]{text-emphasis-style:filled dot;}");
  assertRule("emphasis-style:foo", "");
  assertRule("emphasis-color:red-500", ".emphasis-color\\:red-500{text-emphasis-color:var(--color-red-500);}");
  assertRule("emphasis-position:over", ".emphasis-position\\:over{text-emphasis-position:over;}");
  assertRule("emphasis-position:[over_right]", ".emphasis-position\\:\\[over_right\\]{text-emphasis-position:over right;}");
  assertRule("text-emphasis:none", ".text-emphasis\\:none{text-emphasis:none;}");
  assertRule("text-emphasis:[filled_red]", ".text-emphasis\\:\\[filled_red\\]{text-emphasis:filled red;}");
  assertRule("emphasis:none", "");
  assertRule("text-emphasis-style:filled", "");
  assertRule("text-emphasis-color:red-500", "");
  assertRule("text-emphasis-position:over", "");

  for (const narrow of ["emphasis-style:dot", "emphasis-color:red-800"]) {
    assertMerge(["text-emphasis:none", narrow], `text-emphasis:none ${narrow}`);
    assertMerge([narrow, "text-emphasis:none"], "text-emphasis:none");
  }
  assertMerge(["text-emphasis:none", "text-emphasis:[filled_red]"], "text-emphasis:[filled_red]");
  assertMerge(["emphasis-style:dot", "emphasis-style:sesame"], "emphasis-style:sesame");
  assertMerge(["emphasis-color:red-500", "emphasis-color:blue-800"], "emphasis-color:blue-800");
  assertMerge(["text-emphasis:none", "emphasis-position:over"], "text-emphasis:none emphasis-position:over");
  assertMerge(["text-emphasis:none!", "emphasis-color:red-800"], "text-emphasis:none!");
  assertMerge(["emphasis-color:red-800", "text-emphasis:none!"], "text-emphasis:none!");
  assertMerge(["text-emphasis:none@hover", "emphasis-color:red-800"], "text-emphasis:none@hover emphasis-color:red-800");
  assertMerge(["emphasis-color:red-800@hover", "text-emphasis:none@hover"], "text-emphasis:none@hover");
});

describe("text-justify", () => {
  assertRule("text-justify:auto", ".text-justify\\:auto{text-justify:auto;}");
  assertRule("text-justify:none", ".text-justify\\:none{text-justify:none;}");
  assertRule("text-justify:inter-word", ".text-justify\\:inter-word{text-justify:inter-word;}");
  assertRule("text-justify:inter-character", ".text-justify\\:inter-character{text-justify:inter-character;}");
  assertRule("text-justify:inherit", ".text-justify\\:inherit{text-justify:inherit;}");
  assertRule("text-justify:initial", ".text-justify\\:initial{text-justify:initial;}");
  assertRule("text-justify:revert", ".text-justify\\:revert{text-justify:revert;}");
  assertRule("text-justify:revert-layer", ".text-justify\\:revert-layer{text-justify:revert-layer;}");
  assertRule("text-justify:unset", ".text-justify\\:unset{text-justify:unset;}");
  assertRule("text-justify:[auto]", ".text-justify\\:\\[auto\\]{text-justify:auto;}");
  assertRule("text-justify:$x", ".text-justify\\:\\$x{text-justify:var(--x);}");
});

describe("text-decoration-skip-ink", () => {
  assertRule("text-decoration-skip-ink:auto", ".text-decoration-skip-ink\\:auto{text-decoration-skip-ink:auto;}");
  assertRule("text-decoration-skip-ink:none", ".text-decoration-skip-ink\\:none{text-decoration-skip-ink:none;}");
  assertRule("text-decoration-skip-ink:all", ".text-decoration-skip-ink\\:all{text-decoration-skip-ink:all;}");
  assertRule("text-decoration-skip-ink:inherit", ".text-decoration-skip-ink\\:inherit{text-decoration-skip-ink:inherit;}");
  assertRule("text-decoration-skip-ink:initial", ".text-decoration-skip-ink\\:initial{text-decoration-skip-ink:initial;}");
  assertRule("text-decoration-skip-ink:revert", ".text-decoration-skip-ink\\:revert{text-decoration-skip-ink:revert;}");
  assertRule("text-decoration-skip-ink:revert-layer", ".text-decoration-skip-ink\\:revert-layer{text-decoration-skip-ink:revert-layer;}");
  assertRule("text-decoration-skip-ink:unset", ".text-decoration-skip-ink\\:unset{text-decoration-skip-ink:unset;}");
  assertRule("text-decoration-skip-ink:[all]", ".text-decoration-skip-ink\\:\\[all\\]{text-decoration-skip-ink:all;}");
  assertRule("text-decoration-skip-ink:$x", ".text-decoration-skip-ink\\:\\$x{text-decoration-skip-ink:var(--x);}");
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
