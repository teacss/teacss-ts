import { describe } from "bun:test";
import { assertMatched, assertRule } from "./testers";

describe("states on part pseudo-element chains", () => {
  assertRule("d:none@::part(tab):hover::before", String.raw`.d\:none\@\:\:part\(tab\)\:hover\:\:before::part(tab):hover::before{display:none;}`);
  assertMatched("d:none@::part(tab):not(:active):hover::after", ["d:none@::part(tab):not(:active):hover::after"]);
  assertMatched("d:none@::part(tab):hover@::before", ["d:none@::part(tab):hover@::before"]);
});

describe("comments between chained pseudo-elements", () => {
  assertMatched("d:none@::part(tab)/*gap*/::before", ["d:none@::part(tab)/*gap*/::before"]);
  assertMatched("d:none@::slotted(*)/*gap*/::after", ["d:none@::slotted(*)/*gap*/::after"]);
  assertMatched("d:none@::part(tab)/*::ignored[*/@::before", ["d:none@::part(tab)/*::ignored[*/@::before"]);
});

describe("escaped and commented structural conditions", () => {
  assertRule(String.raw`d:none@.foo\@bar@hover`, String.raw`.d\:none\@\.foo\\\@bar\@hover.foo\@bar:hover{display:none;}`);
  assertMatched(String.raw`d:none@.foo\@bar@hover`, [String.raw`d:none@.foo\@bar@hover`]);
  assertMatched(String.raw`d:none@.foo\[bar@hover`, [String.raw`d:none@.foo\[bar@hover`]);
  assertMatched("d:none@.active/*@[(*/:focus@hover", ["d:none@.active/*@[(*/:focus@hover"]);
  assertMatched("d:none@>li/*@[(*/:focus@hover", ["d:none@>li/*@[(*/:focus@hover"]);
});

describe("self condition identifier validation", () => {
  assertRule("d:none@.123", "");
  assertMatched("d:none@.123", []);
  assertRule("d:none@#-1", "");
  assertRule("d:none@!.123", "");
  assertRule("d:none@.active.", "");
  assertRule("d:none@.123::before", "");
  assertRule(String.raw`d:none@::before\"`, "");
  assertRule(String.raw`d:none@.a::after\"`, "");
  assertRule(String.raw`d:none@::before\'`, "");
  assertRule(String.raw`d:none d:none@::before\"`, String.raw`.d\:none{display:none;}`);
  assertMatched(String.raw`d:none@.\00003123`, [String.raw`d:none@.\00003123`]);
});

describe("legacy property-side pseudo syntax", () => {
  assertRule("hover:cursor:pointer", "");
  assertRule("hover-cursor:pointer", "");
  assertRule("before:content:normal", "");
  assertRule("selection:text-color:red-500", "");
  assertRule("nth-[2n+1]:cursor:pointer", "");
  assertRule("not-hover:cursor:pointer", "");
  assertRule("is-hover:cursor:pointer", "");
  assertRule("where-hover:cursor:pointer", "");
  assertRule("has-hover:cursor:pointer", "");
  assertRule("group-hover:cursor:pointer", "");
  assertRule("peer-checked:cursor:pointer", "");
  assertRule("parent-focus:cursor:pointer", "");
  assertRule("previous-disabled:cursor:pointer", "");
  assertRule("part-[header]:cursor:pointer", "");
});

describe("trailing condition syntax", () => {
  assertRule("cursor:pointer@hover", ".cursor\\:pointer\\@hover:hover{cursor:pointer;}");
  assertRule("content:normal@::before", ".content\\:normal\\@\\:\\:before::before{content:normal;}");
  assertRule("cursor:pointer@nth-[2n+1]", ".cursor\\:pointer\\@nth-\\[2n\\+1\\]:nth-child(2n+1){cursor:pointer;}");
  assertRule("cursor:pointer@!hover", ".cursor\\:pointer\\@\\!hover:not(:hover){cursor:pointer;}");
  assertRule("cursor:pointer@group-hover", "[data-css-group]:hover .cursor\\:pointer\\@group-hover{cursor:pointer;}");
  assertRule("cursor:pointer@peer-checked", "[data-css-peer]:checked ~ .cursor\\:pointer\\@peer-checked{cursor:pointer;}");
  assertRule("cursor:pointer@::part(header)", ".cursor\\:pointer\\@\\:\\:part\\(header\\)::part(header){cursor:pointer;}");
  assertRule("cursor:pointer@!group-hover", "");
  assertRule("cursor:pointer@!rtl", "");
  assertRule("cursor:pointer@!starting", "");
  assertRule("d:none@![.active]", ".d\\:none\\@\\!\\[\\.active\\]:not(.active){display:none;}");
  assertRule("d:none@![>li]", "");
  assertMatched("d:none@![>li]", []);
  assertRule("d:none@![::before]", "");
  assertMatched("d:none@![::before]", []);
  assertRule("d:none@![:before]", "");
  assertMatched("d:none@![:before]", []);
  // `:not()` takes no pseudo-element in any case, escape or comment spelling.
  for (const token of ["d:none@![:BEFORE]", String.raw`d:none@![:be\66ore]`, "d:none@![:/**/after]", "d:none@![.a:First-Line]"]) {
    assertRule(token, "");
    assertMatched(token, []);
  }
  assertRule("d:none@![:has(>li)]", ".d\\:none\\@\\!\\[\\:has\\(\\>li\\)\\]:not(:has(>li)){display:none;}");
  assertRule("d:none@!print", "@media not print{.d\\:none\\@\\!print{display:none;}}");
});

describe("pseudos outside the portable lists", () => {
  assertRule(["p:4", "p:4@::checkmark", "p:4@[&:has-slotted]", "p:4@hover"], String.raw`.p\:4,.p\:4\@hover:hover{padding:calc(var(--spacing) * 4);}.p\:4\@\:\:checkmark::checkmark{padding:calc(var(--spacing) * 4);}.p\:4\@\[\&\:has-slotted\]:has-slotted{padding:calc(var(--spacing) * 4);}`);
});

describe("arbitrary condition :has() body validation", () => {
  assertRule("d:none@[:has(>img)]", ".d\\:none\\@\\[\\:has\\(\\>img\\)\\]:has(>img){display:none;}");
  assertRule("d:none@[:has(+img)]", ".d\\:none\\@\\[\\:has\\(\\+img\\)\\]:has(+img){display:none;}");
  assertRule("d:none@[:has(~img)]", ".d\\:none\\@\\[\\:has\\(\\~img\\)\\]:has(~img){display:none;}");
  assertRule("d:none@[:has(.a..b~~)]", "");
  assertMatched("d:none@[:has(.a..b~~)]", []);
  assertRule("d:none@[:has(>>><<)]", "");
  assertMatched("d:none@[:has(>>><<)]", []);
  assertRule("d:none@[:has(::before)]", "");
  assertMatched("d:none@[:has(::before)]", []);
  assertRule("d:none@[:has()]", "");
  assertMatched("d:none@[:has()]", []);
});

describe("only pseudo-classes after a pseudo-element", () => {
  assertRule(["p:4@::before.x", "p:4@::before", "p:4@hover", "p:4@>a::before[x]"], String.raw`.p\:4\@\:\:before::before,.p\:4\@hover:hover{padding:calc(var(--spacing) * 4);}`);
  assertMatched("p:4@::before.x p:4@>a::before[x]", []);
  assertRule(["d:none@.a::before.x", "d:none@::part(x).y", "d:none@::before#y"], "");
  // Chromium drops a pseudo-class after a pseudo-element, except one after `::part()` that
  // reads the element's own state, so such a selector keeps a rule of its own.
  assertRule(
    [String.raw`d:none@::be\66ore:hover`, "d:none@::part(x):hover", "d:none@>a::after/**/:focus/**/"],
    String.raw`.d\:none\@\:\:be\\66ore\:hover::be\66ore:hover{display:none;}.d\:none\@\:\:part\(x\)\:hover::part(x):hover{display:none;}.d\:none\@\>a\:\:after\/\*\*\/\:focus\/\*\*\/ > a::after/**/:focus/**/{display:none;}`,
  );
  assertRule(["p:4@::before:hover", "p:4@hover", "p:4@::part(x):hover", "p:4@focus"], String.raw`.p\:4\@\:\:before\:hover::before:hover{padding:calc(var(--spacing) * 4);}.p\:4\@\:\:part\(x\)\:hover::part(x):hover,.p\:4\@focus:focus,.p\:4\@hover:hover{padding:calc(var(--spacing) * 4);}`);
  assertRule(
    ["p:4", "p:4@::part(x):first-child", "p:4@::part(x):empty", "p:4@::part(x):focus-visible"],
    String.raw`.p\:4,.p\:4\@\:\:part\(x\)\:focus-visible::part(x):focus-visible{padding:calc(var(--spacing) * 4);}.p\:4\@\:\:part\(x\)\:empty::part(x):empty{padding:calc(var(--spacing) * 4);}.p\:4\@\:\:part\(x\)\:first-child::part(x):first-child{padding:calc(var(--spacing) * 4);}`,
  );
  assertRule(["p:4", "p:4@::slotted(p):hover", "p:4@::slotted(p:hover)", "p:4@hover"], String.raw`.p\:4,.p\:4\@\:\:slotted\(p\:hover\)::slotted(p:hover),.p\:4\@hover:hover{padding:calc(var(--spacing) * 4);}.p\:4\@\:\:slotted\(p\)\:hover::slotted(p):hover{padding:calc(var(--spacing) * 4);}`);
  assertRule(
    ["p:4", "p:4@[&::part(x):only-child]", "p:4@[&::part(x):not(:empty)]", "p:4@hover"],
    String.raw`.p\:4,.p\:4\@hover:hover{padding:calc(var(--spacing) * 4);}.p\:4\@\[\&\:\:part\(x\)\:not\(\:empty\)\]::part(x):not(:empty){padding:calc(var(--spacing) * 4);}.p\:4\@\[\&\:\:part\(x\)\:only-child\]::part(x):only-child{padding:calc(var(--spacing) * 4);}`,
  );
});

describe("targets and subjects follow selector syntax", () => {
  // A target the browser rejects stays unmatched instead of dropping the merged rule.
  assertRule(["p:4", "p:4@hover", "p:4@>li[data-index=1]"], String.raw`.p\:4,.p\:4\@hover:hover{padding:calc(var(--spacing) * 4);}`);
  assertRule('d:none@>li[data-index="1"]', String.raw`.d\:none\@\>li\[data-index\=\"1\"\] > li[data-index="1"]{display:none;}`);
  assertRule("d:none@_[aria-level='2']", String.raw`.d\:none\@_\[aria-level\=\'2\'\] [aria-level='2']{display:none;}`);
  assertRule('d:none@+span[data-x="-1"]', String.raw`.d\:none\@\+span\[data-x\=\"-1\"\] + span[data-x="-1"]{display:none;}`);
  assertRule('d:none@~a[href="#x"]', String.raw`.d\:none\@\~a\[href\=\"\#x\"\] ~ a[href="#x"]{display:none;}`);
  assertRule('d:none@>li[data-x="a"i]', String.raw`.d\:none\@\>li\[data-x\=\"a\"i\] > li[data-x="a"i]{display:none;}`);
  assertRule("d:none@>li:nth-child(2n+1)", String.raw`.d\:none\@\>li\:nth-child\(2n\+1\) > li:nth-child(2n+1){display:none;}`);
  assertRule("d:none@.a:not(.b)", String.raw`.d\:none\@\.a\:not\(\.b\).a:not(.b){display:none;}`);
  for (const token of [
    "d:none@>li[data-index=1]",
    "d:none@_[aria-level=2]",
    "d:none@+span[data-x=-1]",
    "d:none@~a[href=#x]",
    "d:none@>li[2]",
    "d:none@.a[2]",
    "d:none@#x[2]",
    "d:none@>li:nth-child(foo)",
    "d:none@>li:not(>a)",
    "d:none@>li:has(:has(a))",
    "d:none@>li:hover(x)",
    "d:none@::part(x):lang()",
    "d:none@::before(x)",
    "d:none@[&:hover(x)]",
  ]) {
    assertMatched(token, []);
  }
});

describe("Selectors 4 forms Chromium does not parse", () => {
  assertRule(
    ["p:4", "p:4@>li:lang(en,fr)", 'p:4@>li:lang("en")', 'p:4@>li[data-x="a"s]', "p:4@hover", "p:4@>li:lang(en)", 'p:4@>li[data-x="a"i]'],
    String.raw`.p\:4,.p\:4\@\>li\:lang\(en\) > li:lang(en),.p\:4\@\>li\[data-x\=\"a\"i\] > li[data-x="a"i],.p\:4\@hover:hover{padding:calc(var(--spacing) * 4);}.p\:4\@\>li\:lang\(\"en\"\) > li:lang("en"){padding:calc(var(--spacing) * 4);}.p\:4\@\>li\:lang\(en\,fr\) > li:lang(en,fr){padding:calc(var(--spacing) * 4);}.p\:4\@\>li\[data-x\=\"a\"s\] > li[data-x="a"s]{padding:calc(var(--spacing) * 4);}`,
  );
});

describe("view-transition arguments, cue lists and namespace prefixes", () => {
  // View-transition pseudo-elements take a name or `*` and classes, `::cue()` a list; the engine
  // writes no `@namespace`, so only `*|` and `|` prefixes match.
  const matched = ["d:none@::cue(b,i)", "d:none@::view-transition-group(*.card)", "d:none@::view-transition-group-children(.a)", "d:none@::view-transition-new(.a)", "d:none@::view-transition-old(root.a.b)", "d:none@[&[|x]]", "d:none@[*|a&]"];
  for (const token of matched) assertMatched(token, [token]);
  for (const token of ["d:none@::view-transition-new(.)", "d:none@::view-transition-new(.default)", "d:none@[svg|a&]", "d:none@[&[ns|x]]"]) assertMatched(token, []);
  // A comment between the name and class parts adds no token, so the compound stays whole.
  for (const token of ["p:4@::view-transition-new(*/**/.a)", "p:4@::view-transition-new(.a/**/.b)", "p:4@::view-transition-old(root/**/.a)"]) assertMatched(token, [token]);
  assertMatched("p:4@::view-transition-new(.a /**/.b)", []);
  // Targets take the same `*|` and `|` prefixes as `@[…]` and `has-[…]`.
  assertRule("d:none@>*|li", String.raw`.d\:none\@\>\*\|li > *|li{display:none;}`);
  for (const token of ["d:none@+|*", "d:none@>*|li", "d:none@>|li", "d:none@_*|li", "d:none@group-has-[*|a]", "d:none@peer-has-[>|a]", "d:none@~*|li.a:hover"]) assertMatched(token, [token]);
  for (const token of ["d:none@>svg|a", "d:none@>*|", "d:none@>||li", "d:none@>*|.a", "d:none@group-has-[svg|a]"]) assertMatched(token, []);
});

describe("a width query takes a length in rpx as written", () => {
  assertRule("p:1@min-[10rpx]", String.raw`@media (min-width: 10rpx){.p\:1\@min-\[10rpx\]{padding:calc(var(--spacing) * 1);}}`);
  assertRule("p:1@max-[10RPX]", String.raw`@media (max-width: 10RPX){.p\:1\@max-\[10RPX\]{padding:calc(var(--spacing) * 1);}}`);
  assertRule("p:1@!min-[10rpx]", String.raw`@media not (min-width: 10rpx){.p\:1\@\!min-\[10rpx\]{padding:calc(var(--spacing) * 1);}}`);
  assertRule("p:1@min-[calc(10rpx+1rpx)]", String.raw`@media (min-width: calc(10rpx + 1rpx)){.p\:1\@min-\[calc\(10rpx\+1rpx\)\]{padding:calc(var(--spacing) * 1);}}`);
  assertRule("p:4@min-[750rpx]", String.raw`@media (min-width: 750rpx){.p\:4\@min-\[750rpx\]{padding:calc(var(--spacing) * 4);}}`);
  assertRule("p:4@max-[750rpx]", String.raw`@media (max-width: 750rpx){.p\:4\@max-\[750rpx\]{padding:calc(var(--spacing) * 4);}}`);
  assertRule("p:4@container-min-[750rpx]", String.raw`@container (min-width: 750rpx){.p\:4\@container-min-\[750rpx\]{padding:calc(var(--spacing) * 4);}}`);
  assertRule("p:4@container-max-[750rpx]", String.raw`@container (max-width: 750rpx){.p\:4\@container-max-\[750rpx\]{padding:calc(var(--spacing) * 4);}}`);
});

describe("rpx width queries sort by number among themselves and after px", () => {
  assertRule(["p:1@min-[100rpx]", "p:2@min-[90rpx]"], String.raw`@media (min-width: 90rpx){.p\:2\@min-\[90rpx\]{padding:calc(var(--spacing) * 2);}}@media (min-width: 100rpx){.p\:1\@min-\[100rpx\]{padding:calc(var(--spacing) * 1);}}`);
  assertRule(["p:1@max-[100rpx]", "p:2@max-[200rpx]"], String.raw`@media (max-width: 200rpx){.p\:2\@max-\[200rpx\]{padding:calc(var(--spacing) * 2);}}@media (max-width: 100rpx){.p\:1\@max-\[100rpx\]{padding:calc(var(--spacing) * 1);}}`);
  assertRule(
    ["p:1@min-[90rpx]", "p:2@min-[100rpx]", "p:3@min-[95px]"],
    String.raw`@media (min-width: 95px){.p\:3\@min-\[95px\]{padding:calc(var(--spacing) * 3);}}@media (min-width: 90rpx){.p\:1\@min-\[90rpx\]{padding:calc(var(--spacing) * 1);}}@media (min-width: 100rpx){.p\:2\@min-\[100rpx\]{padding:calc(var(--spacing) * 2);}}`,
  );
});
