import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("list-style-position", () => {
  assertRule("list-style-position:inside", ".list-style-position\\:inside{list-style-position:inside;}");
  assertRule("list-style-position:outside", ".list-style-position\\:outside{list-style-position:outside;}");

  assertRule("list-style-position:[inside]", ".list-style-position\\:\\[inside\\]{list-style-position:inside;}");
  assertRule("list-style-position:$x", ".list-style-position\\:\\$x{list-style-position:var(--x);}");
  assertRule("list-style-position:inherit", ".list-style-position\\:inherit{list-style-position:inherit;}");
});

describe("list-style-type", () => {
  assertRule("list-style-type:none", ".list-style-type\\:none{list-style-type:none;}");
  assertRule("list-style-type:disc", ".list-style-type\\:disc{list-style-type:disc;}");
  assertRule("list-style-type:circle", ".list-style-type\\:circle{list-style-type:circle;}");
  assertRule("list-style-type:square", ".list-style-type\\:square{list-style-type:square;}");
  assertRule("list-style-type:decimal", ".list-style-type\\:decimal{list-style-type:decimal;}");
  assertRule("list-style-type:decimal-leading-zero", ".list-style-type\\:decimal-leading-zero{list-style-type:decimal-leading-zero;}");
  assertRule("list-style-type:lower-roman", ".list-style-type\\:lower-roman{list-style-type:lower-roman;}");
  assertRule("list-style-type:upper-roman", ".list-style-type\\:upper-roman{list-style-type:upper-roman;}");
  assertRule("list-style-type:lower-greek", ".list-style-type\\:lower-greek{list-style-type:lower-greek;}");
  // upper-greek is not a predefined counter style; a custom @counter-style of that name goes through the bracket escape.
  assertRule("list-style-type:upper-greek", "");
  assertRule("list-style-type:[upper-greek]", ".list-style-type\\:\\[upper-greek\\]{list-style-type:upper-greek;}");
  assertRule("list-style-type:lower-latin", ".list-style-type\\:lower-latin{list-style-type:lower-latin;}");
  assertRule("list-style-type:upper-latin", ".list-style-type\\:upper-latin{list-style-type:upper-latin;}");
  assertRule("list-style-type:lower-alpha", ".list-style-type\\:lower-alpha{list-style-type:lower-alpha;}");
  assertRule("list-style-type:upper-alpha", ".list-style-type\\:upper-alpha{list-style-type:upper-alpha;}");
  assertRule("list-style-type:armenian", ".list-style-type\\:armenian{list-style-type:armenian;}");
  assertRule("list-style-type:georgian", ".list-style-type\\:georgian{list-style-type:georgian;}");
  assertRule("list-style-type:zero", "");

  assertRule("list-style-type:[katakana]", ".list-style-type\\:\\[katakana\\]{list-style-type:katakana;}");
  assertRule("list-style-type:$x", ".list-style-type\\:\\$x{list-style-type:var(--x);}");
  assertRule("list-style-type:inherit", ".list-style-type\\:inherit{list-style-type:inherit;}");
});

describe("list-style-image", () => {
  assertRule("list-style-image:none", ".list-style-image\\:none{list-style-image:none;}");
  assertRule("list-style-image:[url(x.png)]", ".list-style-image\\:\\[url\\(x\\.png\\)\\]{list-style-image:url(x.png);}");
  assertRule("list-style-image:$x", ".list-style-image\\:\\$x{list-style-image:var(--x);}");
  assertRule("list-style-image:inherit", ".list-style-image\\:inherit{list-style-image:inherit;}");

  assertRule("list-image:none", "");
});

describe("marker-side", () => {
  assertRule("marker-side:match-self", ".marker-side\\:match-self{marker-side:match-self;}");
  assertRule("marker-side:match-parent", ".marker-side\\:match-parent{marker-side:match-parent;}");
  assertRule("marker-side:$side", ".marker-side\\:\\$side{marker-side:var(--side);}");
  assertRule("marker-side:[match-parent]", ".marker-side\\:\\[match-parent\\]{marker-side:match-parent;}");
  assertRule("marker-side:inherit", ".marker-side\\:inherit{marker-side:inherit;}");
  assertRule("marker-side:left", "");
  assertRule("list-marker-side:match-self", "");
});

describe("list-style shorthand values are unsupported", () => {
  assertRule("list-style:inside", "");
});

describe("content (CSS content property)", () => {
  assertRule("content:normal", ".content\\:normal{content:normal;}");
  assertRule("content:none", ".content\\:none{content:none;}");
  assertRule("content:open-quote", ".content\\:open-quote{content:open-quote;}");
  assertRule("content:close-quote", ".content\\:close-quote{content:close-quote;}");
  assertRule("content:no-open-quote", ".content\\:no-open-quote{content:no-open-quote;}");
  assertRule("content:no-close-quote", ".content\\:no-close-quote{content:no-close-quote;}");
  assertRule("content:empty", '.content\\:empty{content:"";}');

  assertRule("content:[attr(data-x)]", ".content\\:\\[attr\\(data-x\\)\\]{content:attr(data-x);}");
  assertRule("content:[counter(n)]", ".content\\:\\[counter\\(n\\)\\]{content:counter(n);}");
  assertRule('content:["]"]', '.content\\:\\[\\"\\]\\"\\]{content:"]";}');
  assertRule("content:$x", ".content\\:\\$x{content:var(--x);}");
  assertRule("content:inherit", ".content\\:inherit{content:inherit;}");
});

describe("counter-reset / counter-increment / counter-set", () => {
  assertRule("counter-reset:none", ".counter-reset\\:none{counter-reset:none;}");
  assertRule("counter-reset:[section_1]", ".counter-reset\\:\\[section_1\\]{counter-reset:section 1;}");
  assertRule("counter-reset:section", ".counter-reset\\:section{counter-reset:section;}");
  assertRule("counter-reset:$x", ".counter-reset\\:\\$x{counter-reset:var(--x);}");
  assertRule("counter-reset:inherit", ".counter-reset\\:inherit{counter-reset:inherit;}");
  assertRule("counter-increment:[c_2]", ".counter-increment\\:\\[c_2\\]{counter-increment:c 2;}");
  assertRule("counter-set:[c_0]", ".counter-set\\:\\[c_0\\]{counter-set:c 0;}");
  assertRule("counter-reset:[section_1_chapter_-2]", ".counter-reset\\:\\[section_1_chapter_-2\\]{counter-reset:section 1 chapter -2;}");
  assertRule("counter-reset:123", "");
  assertRule("counter-reset:[123_section]", ".counter-reset\\:\\[123_section\\]{counter-reset:123 section;}");
  assertRule("counter-increment:[c_1_2]", ".counter-increment\\:\\[c_1_2\\]{counter-increment:c 1 2;}");
  assertRule("counter-set:[none_1]", ".counter-set\\:\\[none_1\\]{counter-set:none 1;}");
});

describe("quotes", () => {
  assertRule("quotes:none", ".quotes\\:none{quotes:none;}");
  assertRule("quotes:auto", ".quotes\\:auto{quotes:auto;}");

  assertRule("quotes:$q", ".quotes\\:\\$q{quotes:var(--q);}");

  assertRule("quotes:inherit", ".quotes\\:inherit{quotes:inherit;}");
});

describe("generated content for paged media", () => {
  assertRule("string-set:none", ".string-set\\:none{string-set:none;}");
  assertRule("string-set:[heading_content(text)]", ".string-set\\:\\[heading_content\\(text\\)\\]{string-set:heading content(text);}");
  assertRule("string-set:[chapter_'_'counter(chapter)]", ".string-set\\:\\[chapter_\\'_\\'counter\\(chapter\\)\\]{string-set:chapter ' 'counter(chapter);}");
  assertRule("string-set:$strings", ".string-set\\:\\$strings{string-set:var(--strings);}");
  assertRule("string-set:inherit", ".string-set\\:inherit{string-set:inherit;}");
  assertRule("string-set:heading", "");

  assertRule("bookmark-level:none", ".bookmark-level\\:none{bookmark-level:none;}");
  assertRule("bookmark-level:1", ".bookmark-level\\:1{bookmark-level:1;}");
  assertRule("bookmark-level:3", ".bookmark-level\\:3{bookmark-level:3;}");
  assertRule("bookmark-level:$level", ".bookmark-level\\:\\$level{bookmark-level:var(--level);}");
  assertRule("bookmark-level:inherit", ".bookmark-level\\:inherit{bookmark-level:inherit;}");
  assertRule("bookmark-level:0", "");
  assertRule("bookmark-level:-1", "");

  assertRule("bookmark-label:[content(text)]", ".bookmark-label\\:\\[content\\(text\\)\\]{bookmark-label:content(text);}");
  assertRule("bookmark-label:[attr(title)]", ".bookmark-label\\:\\[attr\\(title\\)\\]{bookmark-label:attr(title);}");
  assertRule("bookmark-label:$label", ".bookmark-label\\:\\$label{bookmark-label:var(--label);}");
  assertRule("bookmark-label:initial", ".bookmark-label\\:initial{bookmark-label:initial;}");
  assertRule("bookmark-label:content(text)", "");

  assertRule("bookmark-state:open", ".bookmark-state\\:open{bookmark-state:open;}");
  assertRule("bookmark-state:closed", ".bookmark-state\\:closed{bookmark-state:closed;}");
  assertRule("bookmark-state:$state", ".bookmark-state\\:\\$state{bookmark-state:var(--state);}");
  assertRule("bookmark-state:inherit", ".bookmark-state\\:inherit{bookmark-state:inherit;}");
  assertRule("bookmark-state:auto", "");

  assertRule("running:none", ".running\\:none{running:none;}");
  assertRule("running:chapter", ".running\\:chapter{running:chapter;}");
  assertRule("running:--folio", ".running\\:--folio{running:--folio;}");
  assertRule("running:$name", ".running\\:\\$name{running:var(--name);}");
  assertRule("running:inherit", ".running\\:inherit{running:inherit;}");
  assertRule("running:123", "");
  assertRule("running:running(header)", "");

  assertRule("footnote-display:block", ".footnote-display\\:block{footnote-display:block;}");
  assertRule("footnote-display:inline", ".footnote-display\\:inline{footnote-display:inline;}");
  assertRule("footnote-display:compact", ".footnote-display\\:compact{footnote-display:compact;}");
  assertRule("footnote-display:$display", ".footnote-display\\:\\$display{footnote-display:var(--display);}");
  assertRule("footnote-display:inherit", ".footnote-display\\:inherit{footnote-display:inherit;}");
  assertRule("footnote-display:auto", "");

  assertRule("footnote-policy:auto", ".footnote-policy\\:auto{footnote-policy:auto;}");
  assertRule("footnote-policy:line", ".footnote-policy\\:line{footnote-policy:line;}");
  assertRule("footnote-policy:block", ".footnote-policy\\:block{footnote-policy:block;}");
  assertRule("footnote-policy:$policy", ".footnote-policy\\:\\$policy{footnote-policy:var(--policy);}");
  assertRule("footnote-policy:inherit", ".footnote-policy\\:inherit{footnote-policy:inherit;}");
  assertRule("footnote-policy:compact", "");
});

describe("merge behavior", () => {
  assertMerge(["list-style-position:inside", "list-style-position:outside"], "list-style-position:outside");
  assertMerge(["list-style-type:disc", "list-style-type:decimal"], "list-style-type:decimal");
  assertMerge(["list-style-image:none", "list-style-image:[url(x.png)]"], "list-style-image:[url(x.png)]");
  assertMerge(["marker-side:match-self", "marker-side:match-parent"], "marker-side:match-parent");
  assertMerge(["marker-side:match-self", "marker-start:none", "marker-mid:none", "marker-end:none"], "marker-side:match-self marker-start:none marker-mid:none marker-end:none");
  assertMerge(["content:normal", "content:empty"], "content:empty");
  assertMerge(["counter-reset:section", "counter-reset:[section_1]"], "counter-reset:[section_1]");
  assertMerge(["counter-increment:[c_1]", "counter-increment:[c_2]"], "counter-increment:[c_2]");
  assertMerge(["counter-set:[c_0]", "counter-set:[c_1]"], "counter-set:[c_1]");
  assertMerge(["quotes:auto", "quotes:none"], "quotes:none");
  assertMerge(["string-set:none", "string-set:[heading_content(text)]"], "string-set:[heading_content(text)]");
  assertMerge(["bookmark-level:1", "bookmark-level:2"], "bookmark-level:2");
  assertMerge(["bookmark-label:[content(text)]", "bookmark-label:[attr(title)]"], "bookmark-label:[attr(title)]");
  assertMerge(["bookmark-state:open", "bookmark-state:closed"], "bookmark-state:closed");
  assertMerge(["running:chapter", "running:appendix"], "running:appendix");
  assertMerge(["footnote-display:block", "footnote-display:compact"], "footnote-display:compact");
  assertMerge(["footnote-policy:auto", "footnote-policy:block"], "footnote-policy:block");

  assertMerge(["content:normal!", "content:empty"], "content:normal!");
  assertMerge(["content:normal@hover", "content:empty"], "content:normal@hover content:empty");
  assertMerge(["content:normal@hover", "content:empty@hover"], "content:empty@hover");
  assertMerge(["list-style-position:inside", "list-style-type:disc", "list-style-image:none"], "list-style-position:inside list-style-type:disc list-style-image:none");
});
