import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("display", () => {
  assertRule("display:flex", ".display\\:flex{display:flex;}");
  assertRule("display:inline-block", ".display\\:inline-block{display:inline-block;}");
  assertRule("display:grid", ".display\\:grid{display:grid;}");
  assertRule("display:contents", ".display\\:contents{display:contents;}");
  assertRule("display:hidden", ".display\\:hidden{display:none;}");
  assertRule("display:none", ".display\\:none{display:none;}");
  assertRule("display:flow", ".display\\:flow{display:flow;}");
  assertRule("display:ruby", ".display\\:ruby{display:ruby;}");
  assertRule("display:ruby-text", ".display\\:ruby-text{display:ruby-text;}");
  assertRule("display:ruby-base-container", ".display\\:ruby-base-container{display:ruby-base-container;}");
  assertRule("display:inherit", ".display\\:inherit{display:inherit;}");
  assertRule("display:[inline_flow-root]", ".display\\:\\[inline_flow-root\\]{display:inline flow-root;}");
  assertRule("display:[grid]", ".display\\:\\[grid\\]{display:grid;}");
  assertRule("display:foo", "");

  assertRule("block", ".block{display:block;}");
  assertRule("inline", ".inline{display:inline;}");
  assertRule("inline-block", ".inline-block{display:inline-block;}");
  assertRule("flex", ".flex{display:flex;}");
  assertRule("inline-flex", ".inline-flex{display:inline-flex;}");
  assertRule("grid", ".grid{display:grid;}");
  assertRule("inline-grid", ".inline-grid{display:inline-grid;}");
  assertRule("contents", ".contents{display:contents;}");
  assertRule("hidden", ".hidden{display:none;}");
  assertRule("flow-root", ".flow-root{display:flow-root;}");
  assertRule("list-item", ".list-item{display:list-item;}");
  assertRule("table", ".table{display:table;}");
  assertRule("inline-table", ".inline-table{display:inline-table;}");
  assertRule("table-caption", ".table-caption{display:table-caption;}");
  assertRule("table-cell", ".table-cell{display:table-cell;}");
  assertRule("table-column", ".table-column{display:table-column;}");
  assertRule("table-column-group", ".table-column-group{display:table-column-group;}");
  assertRule("table-footer-group", ".table-footer-group{display:table-footer-group;}");
  assertRule("table-header-group", ".table-header-group{display:table-header-group;}");
  assertRule("table-row", ".table-row{display:table-row;}");
  assertRule("table-row-group", ".table-row-group{display:table-row-group;}");
  assertRule("flow", ".flow{display:flow;}");
  assertRule("ruby", ".ruby{display:ruby;}");
  assertRule("ruby-base", ".ruby-base{display:ruby-base;}");
  assertRule("ruby-base-container", ".ruby-base-container{display:ruby-base-container;}");
  assertRule("ruby-text", ".ruby-text{display:ruby-text;}");
  assertRule("ruby-text-container", ".ruby-text-container{display:ruby-text-container;}");
  assertRule("none", "");

  assertMerge(["display:flex", "display:grid"], "display:grid");
  assertMerge(["flex", "hidden"], "hidden");
  assertMerge(["display:block", "hidden"], "hidden");
  assertMerge(["hidden", "display:flex"], "display:flex");
  assertMerge(["flex!", "hidden"], "flex!");
  assertMerge(["flex", "hidden!"], "hidden!");
  assertMerge(["flex@hover", "hidden"], "flex@hover hidden");
  assertMerge(["flex@hover", "hidden@hover"], "hidden@hover");
});

describe("visibility", () => {
  assertRule("vis:visible", ".vis\\:visible{visibility:visible;}");
  assertRule("vis:hidden", ".vis\\:hidden{visibility:hidden;}");
  assertRule("vis:collapse", ".vis\\:collapse{visibility:collapse;}");
  assertRule("vis:inherit", ".vis\\:inherit{visibility:inherit;}");
  assertRule("vis:$x", "");

  assertMerge(["vis:visible", "vis:hidden"], "vis:hidden");
});

describe("box-sizing", () => {
  assertRule("box-sizing:border", ".box-sizing\\:border{box-sizing:border-box;}");
  assertRule("box-sizing:content", ".box-sizing\\:content{box-sizing:content-box;}");
  assertRule("box-sizing:border-box", ".box-sizing\\:border-box{box-sizing:border-box;}");
  assertRule("box-sizing:content-box", ".box-sizing\\:content-box{box-sizing:content-box;}");
  assertRule("box-sizing:inherit", ".box-sizing\\:inherit{box-sizing:inherit;}");
  assertRule("box-sizing:foo", "");

  assertRule("border-box", ".border-box{box-sizing:border-box;}");
  assertRule("content-box", ".content-box{box-sizing:content-box;}");

  assertMerge(["box-sizing:border", "box-sizing:content"], "box-sizing:content");
  assertMerge(["border-box", "content-box"], "content-box");
  assertMerge(["border-box", "box-sizing:content"], "box-sizing:content");
  assertMerge(["box-sizing:border", "content-box"], "content-box");
  assertMerge(["border-box!", "content-box"], "border-box!");
  assertMerge(["border-box@hover", "content-box"], "border-box@hover content-box");
  assertMerge(["border-box@hover", "content-box@hover"], "content-box@hover");
});

describe("position", () => {
  assertRule("position:static", ".position\\:static{position:static;}");
  assertRule("position:fixed", ".position\\:fixed{position:fixed;}");
  assertRule("position:absolute", ".position\\:absolute{position:absolute;}");
  assertRule("position:relative", ".position\\:relative{position:relative;}");
  assertRule("position:sticky", ".position\\:sticky{position:sticky;}");
  assertRule("position:inherit", ".position\\:inherit{position:inherit;}");
  assertRule("position:foo", "");

  assertRule("static", ".static{position:static;}");
  assertRule("fixed", ".fixed{position:fixed;}");
  assertRule("absolute", ".absolute{position:absolute;}");
  assertRule("relative", ".relative{position:relative;}");
  assertRule("sticky", ".sticky{position:sticky;}");

  assertMerge(["position:static", "position:relative"], "position:relative");
  assertMerge(["absolute", "relative"], "relative");
  assertMerge(["position:static", "absolute"], "absolute");
  assertMerge(["absolute", "position:relative"], "position:relative");
  assertMerge(["absolute!", "relative"], "absolute!");
  assertMerge(["absolute", "relative!"], "relative!");
  assertMerge(["absolute@hover", "relative"], "absolute@hover relative");
  assertMerge(["absolute@hover", "relative@hover"], "relative@hover");
});

describe("z-index", () => {
  assertRule("z-index:10", ".z-index\\:10{z-index:10;}");
  assertRule("z-index:100", ".z-index\\:100{z-index:100;}");
  assertRule("z-index:-5", ".z-index\\:-5{z-index:-5;}");
  assertRule("z-index:$x", ".z-index\\:\\$x{z-index:var(--x);}");
  assertRule("z-index:[5]", ".z-index\\:\\[5\\]{z-index:5;}");
  assertRule("z-index:inherit", ".z-index\\:inherit{z-index:inherit;}");

  assertMerge(["z-index:1", "z-index:10"], "z-index:10");
  assertMerge(["z-index:1!", "z-index:10"], "z-index:1!");
  assertMerge(["z-index:1@hover", "z-index:10"], "z-index:1@hover z-index:10");
  assertMerge(["z-index:1@hover", "z-index:10@hover"], "z-index:10@hover");
});

describe("float", () => {
  assertRule("float:left", ".float\\:left{float:left;}");
  assertRule("float:right", ".float\\:right{float:right;}");
  assertRule("float:none", ".float\\:none{float:none;}");
  assertRule("float:start", ".float\\:start{float:inline-start;}");
  assertRule("float:end", ".float\\:end{float:inline-end;}");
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
  assertRule("clear:start", ".clear\\:start{clear:inline-start;}");
  assertRule("clear:end", ".clear\\:end{clear:inline-end;}");
  assertRule("clear:inline-start", ".clear\\:inline-start{clear:inline-start;}");
  assertRule("clear:inline-end", ".clear\\:inline-end{clear:inline-end;}");
  assertRule("clear:inherit", ".clear\\:inherit{clear:inherit;}");
  assertRule("clear:foo", "");
});

describe("overlay", () => {
  assertRule("overlay:auto", ".overlay\\:auto{overlay:auto;}");
  assertRule("overlay:none", ".overlay\\:none{overlay:none;}");
  assertRule("overlay:inherit", ".overlay\\:inherit{overlay:inherit;}");
  assertRule("overlay:foo", "");
});

describe("anchor-name", () => {
  assertRule("anchor-name:none", ".anchor-name\\:none{anchor-name:none;}");
  assertRule("anchor-name:--btn", ".anchor-name\\:--btn{anchor-name:--btn;}");
});

describe("anchor-scope", () => {
  assertRule("anchor-scope:none", ".anchor-scope\\:none{anchor-scope:none;}");
  assertRule("anchor-scope:all", ".anchor-scope\\:all{anchor-scope:all;}");
  assertRule("anchor-scope:--card", ".anchor-scope\\:--card{anchor-scope:--card;}");
  assertRule("anchor-scope:[--card,_--menu]", ".anchor-scope\\:\\[--card\\,_--menu\\]{anchor-scope:--card, --menu;}");
  assertRule("anchor-scope:$scope", ".anchor-scope\\:\\$scope{anchor-scope:var(--scope);}");
  assertRule("anchor-scope:inherit", ".anchor-scope\\:inherit{anchor-scope:inherit;}");
  assertRule("anchor-scope:card", "");
});

describe("position-anchor", () => {
  assertRule("position-anchor:auto", ".position-anchor\\:auto{position-anchor:auto;}");
  assertRule("position-anchor:--btn", ".position-anchor\\:--btn{position-anchor:--btn;}");
});

describe("position-area", () => {
  assertRule("position-area:none", ".position-area\\:none{position-area:none;}");
  assertRule("position-area:[top_left]", ".position-area\\:\\[top_left\\]{position-area:top left;}");
  assertRule("position-area:top", ".position-area\\:top{position-area:top;}");
  assertRule("position-area:center", ".position-area\\:center{position-area:center;}");
  assertRule("position-area:span-all", ".position-area\\:span-all{position-area:span-all;}");
  assertRule("position-area:block-start", ".position-area\\:block-start{position-area:block-start;}");
  assertRule("position-area:inline-end", ".position-area\\:inline-end{position-area:inline-end;}");
  assertRule("position-area:$x", ".position-area\\:\\$x{position-area:var(--x);}");
  assertRule("position-area:inherit", ".position-area\\:inherit{position-area:inherit;}");
  assertRule("position-area:tpo", "");
});

describe("position-visibility", () => {
  assertRule("position-vis:always", ".position-vis\\:always{position-visibility:always;}");
  assertRule("position-vis:anchors-visible", ".position-vis\\:anchors-visible{position-visibility:anchors-visible;}");
  assertRule("position-vis:[anchors-valid_no-overflow]", ".position-vis\\:\\[anchors-valid_no-overflow\\]{position-visibility:anchors-valid no-overflow;}");
  assertRule("position-vis:$vis", ".position-vis\\:\\$vis{position-visibility:var(--vis);}");
  assertRule("position-vis:inherit", ".position-vis\\:inherit{position-visibility:inherit;}");
  assertRule("position-vis:hidden", "");
});

describe("position-try-fallbacks", () => {
  assertRule("position-try-fallbacks:none", ".position-try-fallbacks\\:none{position-try-fallbacks:none;}");
  assertRule("position-try-fallbacks:flip-inline", ".position-try-fallbacks\\:flip-inline{position-try-fallbacks:flip-inline;}");
  assertRule("position-try-fallbacks:top", ".position-try-fallbacks\\:top{position-try-fallbacks:top;}");
  assertRule("position-try-fallbacks:--menu", ".position-try-fallbacks\\:--menu{position-try-fallbacks:--menu;}");
  assertRule("position-try-fallbacks:[flip-inline_flip-block,_--shift]", ".position-try-fallbacks\\:\\[flip-inline_flip-block\\,_--shift\\]{position-try-fallbacks:flip-inline flip-block, --shift;}");
  assertRule("position-try-fallbacks:$fallbacks", ".position-try-fallbacks\\:\\$fallbacks{position-try-fallbacks:var(--fallbacks);}");
  assertRule("position-try-fallbacks:inherit", ".position-try-fallbacks\\:inherit{position-try-fallbacks:inherit;}");
  assertRule("position-try-fallbacks:foo", "");
});

describe("position-try", () => {
  assertRule("position-try:none", ".position-try\\:none{position-try:none;}");
  assertRule("position-try:flip-block", ".position-try\\:flip-block{position-try:flip-block;}");
  assertRule("position-try:top", ".position-try\\:top{position-try:top;}");
  assertRule("position-try:most-height", ".position-try\\:most-height{position-try:most-height;}");
  assertRule("position-try:--menu", ".position-try\\:--menu{position-try:--menu;}");
  assertRule("position-try:[most-width_flip-inline,_--shift]", ".position-try\\:\\[most-width_flip-inline\\,_--shift\\]{position-try:most-width flip-inline, --shift;}");
  assertRule("position-try:$try", ".position-try\\:\\$try{position-try:var(--try);}");
  assertRule("position-try:inherit", ".position-try\\:inherit{position-try:inherit;}");
  assertRule("position-try:foo", "");

  assertMerge(["position-try:flip-block", "position-try:flip-inline"], "position-try:flip-inline");
  assertMerge(["position-try:flip-block", "position-try-fallbacks:none"], "position-try:flip-block position-try-fallbacks:none");
  assertMerge(["position-try-fallbacks:none", "position-try:flip-block"], "position-try:flip-block");
  assertMerge(["position-try-order:most-height", "position-try:flip-block"], "position-try:flip-block");
  assertMerge(["position-try:flip-block!", "position-try-order:most-height"], "position-try:flip-block!");
});

describe("position-try-order", () => {
  assertRule("position-try-order:normal", ".position-try-order\\:normal{position-try-order:normal;}");
  assertRule("position-try-order:most-inline-size", ".position-try-order\\:most-inline-size{position-try-order:most-inline-size;}");
  assertRule("position-try-order:$order", ".position-try-order\\:\\$order{position-try-order:var(--order);}");
  assertRule("position-try-order:inherit", ".position-try-order\\:inherit{position-try-order:inherit;}");
  assertRule("position-try-order:wide", "");
});
