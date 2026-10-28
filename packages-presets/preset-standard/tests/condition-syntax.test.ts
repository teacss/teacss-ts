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
  assertRule([String.raw`d:none@::be\66ore:hover`, "d:none@::part(x):hover", "d:none@>a::after/**/:focus/**/"], String.raw`.d\:none\@\:\:be\\66ore\:hover::be\66ore:hover,.d\:none\@\:\:part\(x\)\:hover::part(x):hover,.d\:none\@\>a\:\:after\/\*\*\/\:focus\/\*\*\/ > a::after/**/:focus/**/{display:none;}`);
});
