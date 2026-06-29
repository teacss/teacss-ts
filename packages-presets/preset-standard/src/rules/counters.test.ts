import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("list-style-position", () => {
  // W3C `inside | outside` (no `list-style:` abbrev — v00.01)
  assertRule("list-style-position:inside", ".list-style-position\\:inside{list-style-position:inside;}");
  assertRule("list-style-position:outside", ".list-style-position\\:outside{list-style-position:outside;}");
  // full prefix takes arbitrary/$var/global
  assertRule("list-style-position:[inside]", ".list-style-position\\:\\[inside\\]{list-style-position:inside;}");
  assertRule("list-style-position:$x", ".list-style-position\\:\\$x{list-style-position:var(--x);}");
  assertRule("list-style-position:inherit", ".list-style-position\\:inherit{list-style-position:inherit;}");
});

describe("list-style-type", () => {
  // every counter-style keyword × full prefix
  assertRule("list-style-type:none", ".list-style-type\\:none{list-style-type:none;}");
  assertRule("list-style-type:disc", ".list-style-type\\:disc{list-style-type:disc;}");
  assertRule("list-style-type:circle", ".list-style-type\\:circle{list-style-type:circle;}");
  assertRule("list-style-type:square", ".list-style-type\\:square{list-style-type:square;}");
  assertRule("list-style-type:decimal", ".list-style-type\\:decimal{list-style-type:decimal;}");
  assertRule("list-style-type:decimal-leading-zero", ".list-style-type\\:decimal-leading-zero{list-style-type:decimal-leading-zero;}");
  assertRule("list-style-type:lower-roman", ".list-style-type\\:lower-roman{list-style-type:lower-roman;}");
  assertRule("list-style-type:upper-roman", ".list-style-type\\:upper-roman{list-style-type:upper-roman;}");
  assertRule("list-style-type:lower-greek", ".list-style-type\\:lower-greek{list-style-type:lower-greek;}");
  assertRule("list-style-type:upper-greek", ".list-style-type\\:upper-greek{list-style-type:upper-greek;}");
  assertRule("list-style-type:lower-latin", ".list-style-type\\:lower-latin{list-style-type:lower-latin;}");
  assertRule("list-style-type:upper-latin", ".list-style-type\\:upper-latin{list-style-type:upper-latin;}");
  assertRule("list-style-type:lower-alpha", ".list-style-type\\:lower-alpha{list-style-type:lower-alpha;}");
  assertRule("list-style-type:upper-alpha", ".list-style-type\\:upper-alpha{list-style-type:upper-alpha;}");
  assertRule("list-style-type:armenian", ".list-style-type\\:armenian{list-style-type:armenian;}");
  assertRule("list-style-type:georgian", ".list-style-type\\:georgian{list-style-type:georgian;}");
  assertRule("list-style-type:zero", ".list-style-type\\:zero{list-style-type:decimal-leading-zero;}");
  // full prefix takes arbitrary/$var/global
  assertRule("list-style-type:[katakana]", ".list-style-type\\:\\[katakana\\]{list-style-type:katakana;}");
  assertRule("list-style-type:$x", ".list-style-type\\:\\$x{list-style-type:var(--x);}");
  assertRule("list-style-type:inherit", ".list-style-type\\:inherit{list-style-type:inherit;}");
});

describe("list-style-image", () => {
  // W3C `<image> | none` via the explicit `list-style-image:` prefix + $var/global,
  // aligned with list-style-position / list-style-type (NOT part of any `list-style:` overload).
  assertRule("list-style-image:none", ".list-style-image\\:none{list-style-image:none;}");
  assertRule("list-style-image:[url(x.png)]", ".list-style-image\\:\\[url\\(x\\.png\\)\\]{list-style-image:url(x.png);}");
  assertRule("list-style-image:$x", ".list-style-image\\:\\$x{list-style-image:var(--x);}");
  assertRule("list-style-image:inherit", ".list-style-image\\:inherit{list-style-image:inherit;}");
  // the old `list-image:` abbrev no longer dispatches.
  assertRule("list-image:none", "");
});

describe("list-style: overload removed (v00.01) — every value now emits nothing", () => {
  // The `list-style:` prefix is removed, so ANY value emits nothing regardless of its
  // former dispatch category. One representative per former category is enough.
  assertRule("list-style:inside", ""); // former position dispatch → use list-style-position:
});

describe("content (CSS content property)", () => {
  // W3C keywords static; empty→"", strings/images/counters/attr via [], $var, globals
  assertRule("content:normal", ".content\\:normal{content:normal;}");
  assertRule("content:none", ".content\\:none{content:none;}");
  assertRule("content:open-quote", ".content\\:open-quote{content:open-quote;}");
  assertRule("content:close-quote", ".content\\:close-quote{content:close-quote;}");
  assertRule("content:no-open-quote", ".content\\:no-open-quote{content:no-open-quote;}");
  assertRule("content:no-close-quote", ".content\\:no-close-quote{content:no-close-quote;}");
  assertRule("content:empty", '.content\\:empty{content:"";}'); // TeaCSS convenience → empty string
  // `content:` no longer collides with align-content; arbitrary string/image/counter/attr via []
  assertRule("content:[attr(data-x)]", ".content\\:\\[attr\\(data-x\\)\\]{content:attr(data-x);}");
  assertRule("content:[counter(n)]", ".content\\:\\[counter\\(n\\)\\]{content:counter(n);}");
  assertRule("content:$x", ".content\\:\\$x{content:var(--x);}");
  assertRule("content:inherit", ".content\\:inherit{content:inherit;}");
});

describe("counter-reset / counter-increment / counter-set", () => {
  // `none` + name/value pairs via `[…]` (underscores → spaces) + bare name passthrough + `$var`/globals.
  assertRule("counter-reset:none", ".counter-reset\\:none{counter-reset:none;}");
  assertRule("counter-reset:[section_1]", ".counter-reset\\:\\[section_1\\]{counter-reset:section 1;}");
  assertRule("counter-reset:section", ".counter-reset\\:section{counter-reset:section;}");
  assertRule("counter-reset:$x", ".counter-reset\\:\\$x{counter-reset:var(--x);}");
  assertRule("counter-reset:inherit", ".counter-reset\\:inherit{counter-reset:inherit;}");
  assertRule("counter-increment:[c_2]", ".counter-increment\\:\\[c_2\\]{counter-increment:c 2;}");
  assertRule("counter-set:[c_0]", ".counter-set\\:\\[c_0\\]{counter-set:c 0;}");
});

describe("quotes", () => {
  // enums
  assertRule("quotes:none", ".quotes\\:none{quotes:none;}");
  assertRule("quotes:auto", ".quotes\\:auto{quotes:auto;}");
  // $var (custom quote-pair strings must come through a $var — [...] cannot emit string quotes)
  assertRule("quotes:$q", ".quotes\\:\\$q{quotes:var(--q);}");
  // globals
  assertRule("quotes:inherit", ".quotes\\:inherit{quotes:inherit;}");
  assertRule("quotes:initial", ".quotes\\:initial{quotes:initial;}");
  assertRule("quotes:revert", ".quotes\\:revert{quotes:revert;}");
  assertRule("quotes:revert-layer", ".quotes\\:revert-layer{quotes:revert-layer;}");
  assertRule("quotes:unset", ".quotes\\:unset{quotes:unset;}");
});

describe("merge behavior", () => {
  assertMerge(["list-style-position:inside", "list-style-position:outside"], "list-style-position:outside");
  assertMerge(["list-style-type:disc", "list-style-type:decimal"], "list-style-type:decimal");
  assertMerge(["list-style-image:none", "list-style-image:[url(x.png)]"], "list-style-image:[url(x.png)]");
  assertMerge(["content:normal", "content:empty"], "content:empty");
  assertMerge(["counter-reset:section", "counter-reset:[section_1]"], "counter-reset:[section_1]");
  assertMerge(["counter-increment:[c_1]", "counter-increment:[c_2]"], "counter-increment:[c_2]");
  assertMerge(["counter-set:[c_0]", "counter-set:[c_1]"], "counter-set:[c_1]");
  assertMerge(["quotes:auto", "quotes:none"], "quotes:none");

  assertMerge(["content:normal!", "content:empty"], "content:normal!");
  assertMerge(["content:normal@hover", "content:empty"], "content:normal@hover content:empty");
  assertMerge(["content:normal@hover", "content:empty@hover"], "content:empty@hover");
  assertMerge(["list-style-position:inside", "list-style-type:disc", "list-style-image:none"], "list-style-position:inside list-style-type:disc list-style-image:none");
});
