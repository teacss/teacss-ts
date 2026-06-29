import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("text-align (text-align)", () => {
  // every value, full prefix
  assertRule("text-align:left", ".text-align\\:left{text-align:left;}");
  assertRule("text-align:center", ".text-align\\:center{text-align:center;}");
  assertRule("text-align:right", ".text-align\\:right{text-align:right;}");
  assertRule("text-align:justify", ".text-align\\:justify{text-align:justify;}");
  assertRule("text-align:start", ".text-align\\:start{text-align:start;}");
  assertRule("text-align:end", ".text-align\\:end{text-align:end;}");
  assertRule("text-align:match-parent", ".text-align\\:match-parent{text-align:match-parent;}"); // W3C
  assertRule("text-align:justify-all", ".text-align\\:justify-all{text-align:justify-all;}"); // CSS Text L4
  // `text:` no longer dispatches alignment (v00.01) → emits nothing for align values
  assertRule("text:left", "");
  // globals / arbitrary / css-var via the full prefix
  assertRule("text-align:[center]", ".text-align\\:\\[center\\]{text-align:center;}");
  assertRule("text-align:$x", ".text-align\\:\\$x{text-align:var(--x);}");
  assertRule("text-align:inherit", ".text-align\\:inherit{text-align:inherit;}");
  assertRule("text-align:initial", ".text-align\\:initial{text-align:initial;}");
  assertRule("text-align:revert", ".text-align\\:revert{text-align:revert;}");
  assertRule("text-align:revert-layer", ".text-align\\:revert-layer{text-align:revert-layer;}");
  assertRule("text-align:unset", ".text-align\\:unset{text-align:unset;}");
});

describe("text-transform (text-transform)", () => {
  // full prefix — every value (`normalcase`→`none`, plus raw W3C `none`)
  assertRule("text-transform:none", ".text-transform\\:none{text-transform:none;}");
  assertRule("text-transform:uppercase", ".text-transform\\:uppercase{text-transform:uppercase;}");
  assertRule("text-transform:lowercase", ".text-transform\\:lowercase{text-transform:lowercase;}");
  assertRule("text-transform:capitalize", ".text-transform\\:capitalize{text-transform:capitalize;}");
  assertRule("text-transform:normalcase", ".text-transform\\:normalcase{text-transform:none;}");
  assertRule("text-transform:full-width", ".text-transform\\:full-width{text-transform:full-width;}");
  assertRule("text-transform:full-size-kana", ".text-transform\\:full-size-kana{text-transform:full-size-kana;}");
  // `text:` no longer dispatches transform (v00.01) → emits nothing for transform values
  assertRule("text:uppercase", "");
  // combination + globals / arbitrary / css-var via the full prefix
  assertRule("text-transform:[uppercase_full-width]", ".text-transform\\:\\[uppercase_full-width\\]{text-transform:uppercase full-width;}");
  assertRule("text-transform:$x", ".text-transform\\:\\$x{text-transform:var(--x);}");
  assertRule("text-transform:inherit", ".text-transform\\:inherit{text-transform:inherit;}");
  assertRule("text-transform:unset", ".text-transform\\:unset{text-transform:unset;}");
});

describe("text-wrap (text-wrap)", () => {
  // full prefix — every value (W3C text-wrap: wrap | nowrap | balance | pretty | stable)
  assertRule("text-wrap:wrap", ".text-wrap\\:wrap{text-wrap:wrap;}");
  assertRule("text-wrap:nowrap", ".text-wrap\\:nowrap{text-wrap:nowrap;}");
  assertRule("text-wrap:balance", ".text-wrap\\:balance{text-wrap:balance;}");
  assertRule("text-wrap:pretty", ".text-wrap\\:pretty{text-wrap:pretty;}");
  assertRule("text-wrap:stable", ".text-wrap\\:stable{text-wrap:stable;}");
  // `text:` no longer dispatches wrap (v00.01) → emits nothing for wrap values
  assertRule("text:wrap", "");
  // globals / arbitrary / css-var via the full prefix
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
  // full prefix — W3C clip | ellipsis (+ TeaCSS `truncate`→`ellipsis`)
  assertRule("text-overflow:clip", ".text-overflow\\:clip{text-overflow:clip;}");
  assertRule("text-overflow:ellipsis", ".text-overflow\\:ellipsis{text-overflow:ellipsis;}");
  assertRule("text-overflow:truncate", ".text-overflow\\:truncate{text-overflow:ellipsis;}");
  // `text:` no longer dispatches overflow (v00.01) → emits nothing
  assertRule("text:clip", "");
  // <string> / globals / css-var via the full prefix
  assertRule("text-overflow:$x", ".text-overflow\\:\\$x{text-overflow:var(--x);}");
  assertRule("text-overflow:inherit", ".text-overflow\\:inherit{text-overflow:inherit;}");
  assertRule("text-overflow:unset", ".text-overflow\\:unset{text-overflow:unset;}");

  assertMerge(["text-overflow:clip", "text-overflow:ellipsis"], "text-overflow:ellipsis");
  assertMerge(["text-overflow:clip!", "text-overflow:ellipsis"], "text-overflow:clip!");
  assertMerge(["text-overflow:clip@hover", "text-overflow:ellipsis"], "text-overflow:clip@hover text-overflow:ellipsis");
  assertMerge(["text-overflow:clip@hover", "text-overflow:ellipsis@hover"], "text-overflow:ellipsis@hover");
});

describe("text-orientation (text-orientation)", () => {
  // full prefix — W3C: mixed | upright | sideways | sideways-right | use-glyph-orientation
  assertRule("text-orientation:mixed", ".text-orientation\\:mixed{text-orientation:mixed;}");
  assertRule("text-orientation:upright", ".text-orientation\\:upright{text-orientation:upright;}");
  assertRule("text-orientation:sideways", ".text-orientation\\:sideways{text-orientation:sideways;}");
  assertRule("text-orientation:sideways-right", ".text-orientation\\:sideways-right{text-orientation:sideways-right;}");
  assertRule("text-orientation:use-glyph-orientation", ".text-orientation\\:use-glyph-orientation{text-orientation:use-glyph-orientation;}");
  // `text:` no longer dispatches orientation (v00.01) → emits nothing
  assertRule("text:mixed", "");
  // globals / arbitrary / css-var via the full prefix
  assertRule("text-orientation:[upright]", ".text-orientation\\:\\[upright\\]{text-orientation:upright;}");
  assertRule("text-orientation:$x", ".text-orientation\\:\\$x{text-orientation:var(--x);}");
  assertRule("text-orientation:inherit", ".text-orientation\\:inherit{text-orientation:inherit;}");
  assertRule("text-orientation:unset", ".text-orientation\\:unset{text-orientation:unset;}");
});

describe("text-color (text-color)", () => {
  // color via the full `text-color:` prefix + the overloaded `text:` abbrev (color is the last fallback after the text-* enums)
  assertRule("text-color:red", ".text-color\\:red{color:red;}");
  assertRule("text-color:red-800", ".text-color\\:red-800{color:var(--color-red-800);}");
  assertRule("text-color:current", ".text-color\\:current{color:currentColor;}");
  assertRule("text-color:[#abc]", ".text-color\\:\\[\\#abc\\]{color:#abc;}");
  assertRule("text-color:$x", ".text-color\\:\\$x{color:var(--x);}");
  assertRule("text-color:blue-800/50", ".text-color\\:blue-800\\/50{color:color-mix(in oklab, var(--color-blue-800) 50%, transparent);}");
  // `text:` color overload removed (v00.01) → emits nothing for any color form
  // (palette / opacity-modifier shown); use the explicit `text-color:` / `text-align:`.
  assertRule("text:red-800", "");
});

describe("text-truncate (single-line ellipsis helper)", () => {
  // static utility: overflow:hidden + text-overflow:ellipsis + white-space:nowrap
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

describe("text-decoration-line (text-decoration-line / decoration-line)", () => {
  // every W3C value via the `decoration-line:` abbrev; `strikeline`→`line-through`
  assertRule("decoration-line:underline", ".decoration-line\\:underline{text-decoration-line:underline;}");
  assertRule("decoration-line:overline", ".decoration-line\\:overline{text-decoration-line:overline;}");
  assertRule("decoration-line:strikeline", ".decoration-line\\:strikeline{text-decoration-line:line-through;}");
  assertRule("decoration-line:blink", ".decoration-line\\:blink{text-decoration-line:blink;}");
  assertRule("decoration-line:none", ".decoration-line\\:none{text-decoration-line:none;}");
  // arbitrary / $var / global via the `decoration-line:` dynamic fallback
  assertRule("decoration-line:[underline]", ".decoration-line\\:\\[underline\\]{text-decoration-line:underline;}");
  assertRule("decoration-line:$x", ".decoration-line\\:\\$x{text-decoration-line:var(--x);}");
  assertRule("decoration-line:inherit", ".decoration-line\\:inherit{text-decoration-line:inherit;}");
  // full `text-decoration-line:` and family `decoration:` prefixes removed (v00.01) → nothing
  assertRule("text-decoration-line:underline", "");
  assertRule("decoration:underline", "");

  // bare `*line` family — underline / overline / strikeline (→ line-through),
  // plus bare-only aliases blinkline (→ blink) and noneline (→ none).
  assertRule("underline", ".underline{text-decoration-line:underline;}");
  assertRule("overline", ".overline{text-decoration-line:overline;}");
  assertRule("strikeline", ".strikeline{text-decoration-line:line-through;}");
  assertRule("blinkline", ".blinkline{text-decoration-line:blink;}");
  assertRule("noneline", ".noneline{text-decoration-line:none;}");
  // bare `blink` / `none` and a `decoration-line:`-prefixed alias do NOT produce these
  assertRule("blink", "");
  assertRule("none", "");
  assertRule("decoration-line:blinkline", "");
  assertRule("decoration-line:noneline", "");
});

describe("text-decoration-style (text-decoration-style / decoration-style)", () => {
  // every W3C value via the `decoration-style:` abbrev
  assertRule("decoration-style:solid", ".decoration-style\\:solid{text-decoration-style:solid;}");
  assertRule("decoration-style:double", ".decoration-style\\:double{text-decoration-style:double;}");
  assertRule("decoration-style:dotted", ".decoration-style\\:dotted{text-decoration-style:dotted;}");
  assertRule("decoration-style:dashed", ".decoration-style\\:dashed{text-decoration-style:dashed;}");
  assertRule("decoration-style:wavy", ".decoration-style\\:wavy{text-decoration-style:wavy;}");
  // arbitrary / $var / global via the `decoration-style:` dynamic fallback
  assertRule("decoration-style:[wavy]", ".decoration-style\\:\\[wavy\\]{text-decoration-style:wavy;}");
  assertRule("decoration-style:$x", ".decoration-style\\:\\$x{text-decoration-style:var(--x);}");
  assertRule("decoration-style:inherit", ".decoration-style\\:inherit{text-decoration-style:inherit;}");
  // full `text-decoration-style:` and family `decoration:` prefixes removed (v00.01) → nothing
  assertRule("text-decoration-style:solid", "");
  assertRule("decoration:solid", "");
});

describe("text-decoration-color (text-decoration-color / decoration-color)", () => {
  // full color grammar (colorHandler) via the `decoration-color:` abbrev
  assertRule("decoration-color:red-800", ".decoration-color\\:red-800{text-decoration-color:var(--color-red-800);}");
  assertRule("decoration-color:current", ".decoration-color\\:current{text-decoration-color:currentColor;}");
  assertRule("decoration-color:[#abc]", ".decoration-color\\:\\[\\#abc\\]{text-decoration-color:#abc;}");
  assertRule("decoration-color:$x", ".decoration-color\\:\\$x{text-decoration-color:var(--x);}");
  assertRule("decoration-color:red-800/50", ".decoration-color\\:red-800\\/50{text-decoration-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  // full `text-decoration-color:` and family `decoration:` prefixes removed (v00.01) → nothing
  assertRule("text-decoration-color:red-800", "");
  assertRule("decoration:red-800", "");
});

describe("text-decoration-thickness (decoration-thickness / text-decoration-thickness)", () => {
  // keywords: auto / from-font via the `decoration-thickness:` abbrev
  assertRule("decoration-thickness:auto", ".decoration-thickness\\:auto{text-decoration-thickness:auto;}");
  assertRule("decoration-thickness:from-font", ".decoration-thickness\\:from-font{text-decoration-thickness:from-font;}");
  // <length> (bare → px) / <percentage> / arbitrary / $var / global via the `decoration-thickness:` abbrev
  assertRule("decoration-thickness:2", ".decoration-thickness\\:2{text-decoration-thickness:2px;}");
  assertRule("decoration-thickness:50%", ".decoration-thickness\\:50\\%{text-decoration-thickness:50%;}");
  assertRule("decoration-thickness:[3px]", ".decoration-thickness\\:\\[3px\\]{text-decoration-thickness:3px;}");
  assertRule("decoration-thickness:$x", ".decoration-thickness\\:\\$x{text-decoration-thickness:var(--x);}");
  assertRule("decoration-thickness:inherit", ".decoration-thickness\\:inherit{text-decoration-thickness:inherit;}");
  // full `text-decoration-thickness:` and family `decoration:` prefixes removed (v00.01) → nothing
  assertRule("text-decoration-thickness:auto", "");
  assertRule("decoration:auto", "");
});

describe("text-underline-offset (text-underline-offset / underline-offset)", () => {
  // auto | <length>(bare→px) | <percentage> | [...] | $var | globals — both prefixes
  assertRule("underline-offset:auto", ".underline-offset\\:auto{text-underline-offset:auto;}");
  assertRule("underline-offset:2", ".underline-offset\\:2{text-underline-offset:2px;}");
  assertRule("underline-offset:50%", ".underline-offset\\:50\\%{text-underline-offset:50%;}");
  assertRule("underline-offset:[3px]", ".underline-offset\\:\\[3px\\]{text-underline-offset:3px;}");
  assertRule("underline-offset:$x", ".underline-offset\\:\\$x{text-underline-offset:var(--x);}");
  assertRule("underline-offset:inherit", ".underline-offset\\:inherit{text-underline-offset:inherit;}");
  // full `text-underline-offset:` prefix not provided (use `underline-offset:`) → nothing
  assertRule("text-underline-offset:auto", "");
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
  // Prefixes drop `text-`; emitted CSS keeps the W3C `text-emphasis-*` names.
  // style: keywords static; combos / strings via `[…]`.
  assertRule("emphasis-style:filled", ".emphasis-style\\:filled{text-emphasis-style:filled;}");
  assertRule("emphasis-style:sesame", ".emphasis-style\\:sesame{text-emphasis-style:sesame;}");
  assertRule("emphasis-style:[filled_dot]", ".emphasis-style\\:\\[filled_dot\\]{text-emphasis-style:filled dot;}");
  assertRule("emphasis-style:foo", "");
  // color reuses the palette/color grammar.
  assertRule("emphasis-color:red-500", ".emphasis-color\\:red-500{text-emphasis-color:var(--color-red-500);}");
  // position: over | under; combos via `[…]`.
  assertRule("emphasis-position:over", ".emphasis-position\\:over{text-emphasis-position:over;}");
  assertRule("emphasis-position:[over_right]", ".emphasis-position\\:\\[over_right\\]{text-emphasis-position:over right;}");
  // shorthand: none + combos.
  assertRule("emphasis:none", ".emphasis\\:none{text-emphasis:none;}");
  assertRule("emphasis:[filled_red]", ".emphasis\\:\\[filled_red\\]{text-emphasis:filled red;}");
  // old `text-emphasis*:` prefixes no longer dispatch.
  assertRule("text-emphasis-style:filled", "");
  assertRule("text-emphasis-color:red-500", "");
  assertRule("text-emphasis-position:over", "");
  assertRule("text-emphasis:none", "");

  for (const narrow of ["emphasis-style:dot", "emphasis-color:red-800"]) {
    assertMerge(["emphasis:none", narrow], `emphasis:none ${narrow}`);
    assertMerge([narrow, "emphasis:none"], "emphasis:none");
  }
  assertMerge(["emphasis:none", "emphasis:[filled_red]"], "emphasis:[filled_red]");
  assertMerge(["emphasis-style:dot", "emphasis-style:sesame"], "emphasis-style:sesame");
  assertMerge(["emphasis-color:red-500", "emphasis-color:blue-800"], "emphasis-color:blue-800");
  assertMerge(["emphasis:none", "emphasis-position:over"], "emphasis:none emphasis-position:over");
  assertMerge(["emphasis:none!", "emphasis-color:red-800"], "emphasis:none!");
  assertMerge(["emphasis-color:red-800", "emphasis:none!"], "emphasis:none!");
  assertMerge(["emphasis:none@hover", "emphasis-color:red-800"], "emphasis:none@hover emphasis-color:red-800");
  assertMerge(["emphasis-color:red-800@hover", "emphasis:none@hover"], "emphasis:none@hover");
});

describe("text-justify", () => {
  assertRule("text-justify:auto", ".text-justify\\:auto{text-justify:auto;}");
  assertRule("text-justify:none", ".text-justify\\:none{text-justify:none;}");
  assertRule("text-justify:inter-word", ".text-justify\\:inter-word{text-justify:inter-word;}");
  assertRule("text-justify:inter-character", ".text-justify\\:inter-character{text-justify:inter-character;}");
  // globals
  assertRule("text-justify:inherit", ".text-justify\\:inherit{text-justify:inherit;}");
  assertRule("text-justify:initial", ".text-justify\\:initial{text-justify:initial;}");
  assertRule("text-justify:revert", ".text-justify\\:revert{text-justify:revert;}");
  assertRule("text-justify:revert-layer", ".text-justify\\:revert-layer{text-justify:revert-layer;}");
  assertRule("text-justify:unset", ".text-justify\\:unset{text-justify:unset;}");
  // arbitrary / var
  assertRule("text-justify:[auto]", ".text-justify\\:\\[auto\\]{text-justify:auto;}");
  assertRule("text-justify:$x", ".text-justify\\:\\$x{text-justify:var(--x);}");
});

describe("text-decoration-skip-ink", () => {
  assertRule("text-decoration-skip-ink:auto", ".text-decoration-skip-ink\\:auto{text-decoration-skip-ink:auto;}");
  assertRule("text-decoration-skip-ink:none", ".text-decoration-skip-ink\\:none{text-decoration-skip-ink:none;}");
  assertRule("text-decoration-skip-ink:all", ".text-decoration-skip-ink\\:all{text-decoration-skip-ink:all;}");
  // globals
  assertRule("text-decoration-skip-ink:inherit", ".text-decoration-skip-ink\\:inherit{text-decoration-skip-ink:inherit;}");
  assertRule("text-decoration-skip-ink:initial", ".text-decoration-skip-ink\\:initial{text-decoration-skip-ink:initial;}");
  assertRule("text-decoration-skip-ink:revert", ".text-decoration-skip-ink\\:revert{text-decoration-skip-ink:revert;}");
  assertRule("text-decoration-skip-ink:revert-layer", ".text-decoration-skip-ink\\:revert-layer{text-decoration-skip-ink:revert-layer;}");
  assertRule("text-decoration-skip-ink:unset", ".text-decoration-skip-ink\\:unset{text-decoration-skip-ink:unset;}");
  // arbitrary / var
  assertRule("text-decoration-skip-ink:[all]", ".text-decoration-skip-ink\\:\\[all\\]{text-decoration-skip-ink:all;}");
  assertRule("text-decoration-skip-ink:$x", ".text-decoration-skip-ink\\:\\$x{text-decoration-skip-ink:var(--x);}");
});

describe("text-wrap-mode", () => {
  assertRule("text-wrap-mode:wrap", ".text-wrap-mode\\:wrap{text-wrap-mode:wrap;}");
  assertRule("text-wrap-mode:nowrap", ".text-wrap-mode\\:nowrap{text-wrap-mode:nowrap;}");
  // globals
  assertRule("text-wrap-mode:inherit", ".text-wrap-mode\\:inherit{text-wrap-mode:inherit;}");
  assertRule("text-wrap-mode:initial", ".text-wrap-mode\\:initial{text-wrap-mode:initial;}");
  assertRule("text-wrap-mode:revert", ".text-wrap-mode\\:revert{text-wrap-mode:revert;}");
  assertRule("text-wrap-mode:revert-layer", ".text-wrap-mode\\:revert-layer{text-wrap-mode:revert-layer;}");
  assertRule("text-wrap-mode:unset", ".text-wrap-mode\\:unset{text-wrap-mode:unset;}");
  // arbitrary / var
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
  // globals
  assertRule("text-wrap-style:inherit", ".text-wrap-style\\:inherit{text-wrap-style:inherit;}");
  assertRule("text-wrap-style:initial", ".text-wrap-style\\:initial{text-wrap-style:initial;}");
  assertRule("text-wrap-style:revert", ".text-wrap-style\\:revert{text-wrap-style:revert;}");
  assertRule("text-wrap-style:revert-layer", ".text-wrap-style\\:revert-layer{text-wrap-style:revert-layer;}");
  assertRule("text-wrap-style:unset", ".text-wrap-style\\:unset{text-wrap-style:unset;}");
  // arbitrary / var
  assertRule("text-wrap-style:[pretty]", ".text-wrap-style\\:\\[pretty\\]{text-wrap-style:pretty;}");
  assertRule("text-wrap-style:$x", ".text-wrap-style\\:\\$x{text-wrap-style:var(--x);}");

  assertMerge(["text-wrap-style:balance", "text-wrap-style:pretty"], "text-wrap-style:pretty");
  assertMerge(["text-wrap-style:balance!", "text-wrap-style:pretty"], "text-wrap-style:balance!");
  assertMerge(["text-wrap-style:balance@hover", "text-wrap-style:pretty"], "text-wrap-style:balance@hover text-wrap-style:pretty");
  assertMerge(["text-wrap-style:balance@hover", "text-wrap-style:pretty@hover"], "text-wrap-style:pretty@hover");
});
