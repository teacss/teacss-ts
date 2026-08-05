import { describe } from "bun:test";
import { assertMerge, assertRule, assertUtilities } from "../../tests/testers";

describe("display", () => {
  assertRule("d:flex", ".d\\:flex{display:flex;}");
  assertRule("d:inline-block", ".d\\:inline-block{display:inline-block;}");
  assertRule("d:grid", ".d\\:grid{display:grid;}");
  assertRule("d:contents", ".d\\:contents{display:contents;}");
  assertRule("d:none", ".d\\:none{display:none;}");
  assertRule("d:flow", ".d\\:flow{display:flow;}");
  assertRule("d:ruby", ".d\\:ruby{display:ruby;}");
  assertRule("d:ruby-text", ".d\\:ruby-text{display:ruby-text;}");
  assertRule("d:ruby-base-container", ".d\\:ruby-base-container{display:ruby-base-container;}");
  assertRule("d:inherit", ".d\\:inherit{display:inherit;}");
  assertRule("d:[inline_flow-root]", ".d\\:\\[inline_flow-root\\]{display:inline flow-root;}");
  assertRule("d:[grid]", ".d\\:\\[grid\\]{display:grid;}");
  assertRule("d:hidden", "");
  assertRule("d:foo", "");

  assertRule("display:flex", "");
  assertRule("display:none", "");
  assertRule("block", "");
  assertRule("flex", "");
  assertRule("grid", "");
  assertRule("hidden", "");

  assertMerge(["d:flex", "d:grid"], "d:grid");
  assertMerge(["d:flex", "d:none"], "d:none");
  assertMerge(["d:none", "d:flex"], "d:flex");
  assertMerge(["d:flex!", "d:none"], "d:flex!");
  assertMerge(["d:flex", "d:none!"], "d:none!");
  assertMerge(["d:flex@hover", "d:none"], "d:flex@hover d:none");
  assertMerge(["d:flex@hover", "d:none@hover"], "d:none@hover");
});

describe("visibility", () => {
  assertRule("vis:visible", ".vis\\:visible{visibility:visible;}");
  assertRule("vis:hidden", ".vis\\:hidden{visibility:hidden;}");
  assertRule("vis:collapse", ".vis\\:collapse{visibility:collapse;}");
  assertRule("vis:inherit", ".vis\\:inherit{visibility:inherit;}");
  assertRule("vis:$x", ".vis\\:\\$x{visibility:var(--x);}");
  assertRule("vis:[collapse]", ".vis\\:\\[collapse\\]{visibility:collapse;}");

  assertMerge(["vis:visible", "vis:hidden"], "vis:hidden");
});

describe("box-sizing", () => {
  assertRule("box-sizing:border", "");
  assertRule("box-sizing:content", "");
  assertRule("box-sizing:border-box", ".box-sizing\\:border-box{box-sizing:border-box;}");
  assertRule("box-sizing:content-box", ".box-sizing\\:content-box{box-sizing:content-box;}");
  assertRule("box-sizing:inherit", ".box-sizing\\:inherit{box-sizing:inherit;}");
  assertRule("box-sizing:foo", "");

  assertRule("border-box", "");
  assertRule("content-box", "");

  assertMerge(["box-sizing:border-box", "box-sizing:content-box"], "box-sizing:content-box");
});

describe("position", () => {
  assertRule("position:static", ".position\\:static{position:static;}");
  assertRule("position:fixed", ".position\\:fixed{position:fixed;}");
  assertRule("position:absolute", ".position\\:absolute{position:absolute;}");
  assertRule("position:relative", ".position\\:relative{position:relative;}");
  assertRule("position:sticky", ".position\\:sticky{position:sticky;}");
  assertRule("position:inherit", ".position\\:inherit{position:inherit;}");
  assertRule("position:foo", "");
  assertRule("pos:relative", "");

  assertRule("static", ".static{position:static;}");
  assertRule("fixed", ".fixed{position:fixed;}");
  assertRule("absolute", ".absolute{position:absolute;}");
  assertRule("relative", ".relative{position:relative;}");
  assertRule("sticky", ".sticky{position:sticky;}");
  assertRule("relative@hover", ".relative\\@hover:hover{position:relative;}");
  assertRule("absolute!", ".absolute\\!{position:absolute !important;}");
  assertUtilities("relative", ".relative{position:relative;}");

  assertMerge(["position:static", "position:relative"], "position:relative");
  assertMerge(["position:absolute", "position:relative"], "position:relative");
  assertMerge(["position:absolute!", "position:relative"], "position:absolute!");
  assertMerge(["position:absolute", "position:relative!"], "position:relative!");
  assertMerge(["position:absolute@hover", "position:relative"], "position:absolute@hover position:relative");
  assertMerge(["position:absolute@hover", "position:relative@hover"], "position:relative@hover");
  assertMerge(["static", "relative"], "relative");
  assertMerge(["position:absolute", "relative"], "relative");
  assertMerge(["absolute", "position:relative"], "position:relative");
  assertMerge(["absolute!", "relative"], "absolute!");
  assertMerge(["absolute", "relative!"], "relative!");
  assertMerge(["absolute@hover", "relative"], "absolute@hover relative");
  assertMerge(["absolute@hover", "position:relative@hover"], "position:relative@hover");
  assertMerge(["position-anchor:--menu", "absolute"], "absolute");
  assertMerge(["absolute", "position-anchor:--menu"], "absolute position-anchor:--menu");
  assertMerge(["position-anchor:--menu", "position:absolute"], "position:absolute");
  assertMerge(["position:absolute", "position-anchor:--menu"], "position:absolute position-anchor:--menu");
});

describe("z-index", () => {
  assertRule("z-index:10", ".z-index\\:10{z-index:10;}");
  assertRule("z-index:100", ".z-index\\:100{z-index:100;}");
  assertRule("z-index:-5", ".z-index\\:-5{z-index:-5;}");
  assertRule("z-index:$x", ".z-index\\:\\$x{z-index:var(--x);}");
  assertRule("z-index:[5]", ".z-index\\:\\[5\\]{z-index:5;}");
  assertRule("z-index:inherit", ".z-index\\:inherit{z-index:inherit;}");
  assertRule("z-index:1.5", "");
  assertRule("z-index:[1.5]", "");
  assertRule("z-index:+2", ".z-index\\:\\+2{z-index:+2;}");
  assertRule("z-index:[+2]", ".z-index\\:\\[\\+2\\]{z-index:+2;}");
  assertRule("z-index:[AUTO]", ".z-index\\:\\[AUTO\\]{z-index:AUTO;}");
  assertRule("z-index:[UNSET]", ".z-index\\:\\[UNSET\\]{z-index:UNSET;}");

  assertMerge(["z-index:1", "z-index:10"], "z-index:10");
});

describe("float", () => {
  assertRule("float:left", ".float\\:left{float:left;}");
  assertRule("float:right", ".float\\:right{float:right;}");
  assertRule("float:none", ".float\\:none{float:none;}");
  assertRule("float:start", "");
  assertRule("float:end", "");
  assertRule("float:inline-start", ".float\\:inline-start{float:inline-start;}");
  assertRule("float:inline-end", ".float\\:inline-end{float:inline-end;}");
  assertRule("float:inherit", ".float\\:inherit{float:inherit;}");
  assertRule("float:foo", "");
});

describe("clear", () => {
  assertRule("clear:both", ".clear\\:both{clear:both;}");
  assertRule("clear:left", ".clear\\:left{clear:left;}");
  assertRule("clear:right", ".clear\\:right{clear:right;}");
  assertRule("clear:none", ".clear\\:none{clear:none;}");
  assertRule("clear:start", "");
  assertRule("clear:end", "");
  assertRule("clear:inline-start", ".clear\\:inline-start{clear:inline-start;}");
  assertRule("clear:inline-end", ".clear\\:inline-end{clear:inline-end;}");
  assertRule("clear:inherit", ".clear\\:inherit{clear:inherit;}");
  assertRule("clear:foo", "");
});

describe("overlay", () => {
  assertRule("overlay:auto", "");
  assertRule("overlay:none", "");
  assertRule("overlay:inherit", "");
  assertRule("overlay:[auto]", "");
  assertRule("overlay:$overlay", "");
  assertRule("overlay:foo", "");
});

describe("anchor-name", () => {
  assertRule("anchor-name:none", ".anchor-name\\:none{anchor-name:none;}");
  assertRule("anchor-name:--btn", ".anchor-name\\:--btn{anchor-name:--btn;}");
  assertRule("anchor-name:[--btn]", ".anchor-name\\:\\[--btn\\]{anchor-name:var(--btn);}");
  assertRule("anchor-name:[--btn,_--menu]", ".anchor-name\\:\\[--btn\\,_--menu\\]{anchor-name:--btn, --menu;}");
  assertRule("anchor-name:btn", "");
});

describe("anchor-scope", () => {
  assertRule("anchor-scope:none", ".anchor-scope\\:none{anchor-scope:none;}");
  assertRule("anchor-scope:all", ".anchor-scope\\:all{anchor-scope:all;}");
  assertRule("anchor-scope:--card", ".anchor-scope\\:--card{anchor-scope:--card;}");
  assertRule("anchor-scope:[--card]", ".anchor-scope\\:\\[--card\\]{anchor-scope:--card;}");
  assertRule("anchor-scope:[--card,_--menu]", ".anchor-scope\\:\\[--card\\,_--menu\\]{anchor-scope:--card, --menu;}");
  assertRule("anchor-scope:$scope", ".anchor-scope\\:\\$scope{anchor-scope:var(--scope);}");
  assertRule("anchor-scope:inherit", ".anchor-scope\\:inherit{anchor-scope:inherit;}");
  assertRule("anchor-scope:card", "");
});

describe("position-anchor", () => {
  assertRule("position-anchor:normal", ".position-anchor\\:normal{position-anchor:normal;}");
  assertRule("position-anchor:none", ".position-anchor\\:none{position-anchor:none;}");
  assertRule("position-anchor:auto", ".position-anchor\\:auto{position-anchor:auto;}");
  assertRule("position-anchor:--btn", ".position-anchor\\:--btn{position-anchor:--btn;}");
  assertRule("position-anchor:[--btn]", ".position-anchor\\:\\[--btn\\]{position-anchor:var(--btn);}");
  assertRule("position-anchor:match-parent", ".position-anchor\\:match-parent{position-anchor:match-parent;}");
  assertRule("position-anchor:btn", "");
});

describe("position-area", () => {
  assertRule("position-area:none", ".position-area\\:none{position-area:none;}");
  assertRule("position-area:[top_left]", ".position-area\\:\\[top_left\\]{position-area:top left;}");
  assertRule("position-area:top", ".position-area\\:top{position-area:top;}");
  assertRule("position-area:center", ".position-area\\:center{position-area:center;}");
  assertRule("position-area:span-all", ".position-area\\:span-all{position-area:span-all;}");
  assertRule("position-area:block-start", ".position-area\\:block-start{position-area:block-start;}");
  assertRule("position-area:inline-end", ".position-area\\:inline-end{position-area:inline-end;}");
  assertRule("position-area:span-left", ".position-area\\:span-left{position-area:span-left;}");
  assertRule("position-area:self-x-start", ".position-area\\:self-x-start{position-area:self-x-start;}");
  assertRule("position-area:span-self-y-end", ".position-area\\:span-self-y-end{position-area:span-self-y-end;}");
  assertRule("position-area:self-block-start", ".position-area\\:self-block-start{position-area:self-block-start;}");
  assertRule("position-area:$x", ".position-area\\:\\$x{position-area:var(--x);}");
  assertRule("position-area:inherit", ".position-area\\:inherit{position-area:inherit;}");
  assertRule("position-area:tpo", "");
});

describe("position-visibility", () => {
  assertRule("position-vis:always", ".position-vis\\:always{position-visibility:always;}");
  assertRule("position-vis:anchor-visible", ".position-vis\\:anchor-visible{position-visibility:anchor-visible;}");
  assertRule("position-vis:[anchor-valid_no-overflow]", ".position-vis\\:\\[anchor-valid_no-overflow\\]{position-visibility:anchor-valid no-overflow;}");
  assertRule("position-vis:[ANCHOR-VALID_NO-OVERFLOW]", ".position-vis\\:\\[ANCHOR-VALID_NO-OVERFLOW\\]{position-visibility:ANCHOR-VALID NO-OVERFLOW;}");
  assertRule("position-vis:[ALWAYS]", ".position-vis\\:\\[ALWAYS\\]{position-visibility:ALWAYS;}");
  assertRule("position-vis:[VAR(--vis)]", ".position-vis\\:\\[VAR\\(--vis\\)\\]{position-visibility:VAR(--vis);}");
  assertRule("position-vis:anchors-valid", ".position-vis\\:anchors-valid{position-visibility:anchors-valid;}");
  assertRule("position-vis:anchors-visible", ".position-vis\\:anchors-visible{position-visibility:anchors-visible;}");
  assertRule("position-vis:[anchors-valid_no-overflow]", ".position-vis\\:\\[anchors-valid_no-overflow\\]{position-visibility:anchors-valid no-overflow;}");
  assertRule("position-vis:[anchors-visible_no-overflow]", ".position-vis\\:\\[anchors-visible_no-overflow\\]{position-visibility:anchors-visible no-overflow;}");
  assertRule("position-vis:[anchors-valid_anchor-valid]", ".position-vis\\:\\[anchors-valid_anchor-valid\\]{position-visibility:anchors-valid anchor-valid;}");
  assertRule("position-vis:[anchor-valid_anchor-valid]", ".position-vis\\:\\[anchor-valid_anchor-valid\\]{position-visibility:anchor-valid anchor-valid;}");
  assertRule("position-vis:$vis", ".position-vis\\:\\$vis{position-visibility:var(--vis);}");
  assertRule("position-vis:inherit", ".position-vis\\:inherit{position-visibility:inherit;}");
  assertRule("position-vis:hidden", "");
});

describe("unsupported position-try longhands", () => {
  assertRule("position-try-fallbacks:none", "");
  assertRule("position-try-fallbacks:--menu", "");
  assertRule("position-try-fallbacks:[flip-inline_flip-block,_--shift]", "");
  assertRule("position-try-fallbacks:$fallbacks", "");

  assertRule("position-try-order:normal", "");
  assertRule("position-try-order:[most-width]", "");
  assertRule("position-try-order:$order", "");
});

describe("position-try", () => {
  assertRule("position-try:none", ".position-try\\:none{position-try:none;}");
  assertRule("position-try:flip-block", ".position-try\\:flip-block{position-try:flip-block;}");
  assertRule("position-try:top", ".position-try\\:top{position-try:top;}");
  assertRule("position-try:most-height", "");
  assertRule("position-try:[most-height]", "");
  assertRule("position-try:[MOST-HEIGHT]", "");
  assertRule("position-try:[most-height_]", "");
  assertRule("position-try:--menu", ".position-try\\:--menu{position-try:--menu;}");
  assertRule("position-try:[most-width_flip-inline,_--shift]", ".position-try\\:\\[most-width_flip-inline\\,_--shift\\]{position-try:most-width flip-inline, --shift;}");
  assertRule("position-try:$try", ".position-try\\:\\$try{position-try:var(--try);}");
  assertRule("position-try:inherit", ".position-try\\:inherit{position-try:inherit;}");
  assertRule("position-try:foo", "");

  assertMerge(["position-try:flip-block", "position-try:flip-inline"], "position-try:flip-inline");
});
