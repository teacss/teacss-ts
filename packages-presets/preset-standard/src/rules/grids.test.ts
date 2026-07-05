import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("grid-template-columns (grid-columns / grid-template-columns)", () => {
  assertRule("grid-columns:3", ".grid-columns\\:3{grid-template-columns:repeat(3,minmax(0,1fr));}");
  assertRule("grid-columns:none", ".grid-columns\\:none{grid-template-columns:none;}");
  assertRule("grid-columns:subgrid", ".grid-columns\\:subgrid{grid-template-columns:subgrid;}");
  assertRule("grid-columns:stretch", ".grid-columns\\:stretch{grid-template-columns:minmax(0, 1fr);}");
  assertRule("grid-columns:[--var]", ".grid-columns\\:\\[--var\\]{grid-template-columns:var(--var);}");
  assertRule("grid-columns:$x", ".grid-columns\\:\\$x{grid-template-columns:var(--x);}");
  assertRule("grid-columns:inherit", ".grid-columns\\:inherit{grid-template-columns:inherit;}");
  assertRule("grid-columns:unset", ".grid-columns\\:unset{grid-template-columns:unset;}");

  assertRule("grid-cols:3", "");

  assertRule("grid-template-columns:3", ".grid-template-columns\\:3{grid-template-columns:repeat(3,minmax(0,1fr));}");
  assertRule("grid-template-columns:none", ".grid-template-columns\\:none{grid-template-columns:none;}");
  assertRule("grid-template-columns:subgrid", ".grid-template-columns\\:subgrid{grid-template-columns:subgrid;}");
  assertRule("grid-template-columns:stretch", ".grid-template-columns\\:stretch{grid-template-columns:minmax(0, 1fr);}");
  assertRule("grid-template-columns:[--var]", ".grid-template-columns\\:\\[--var\\]{grid-template-columns:var(--var);}");
  assertRule("grid-template-columns:inherit", ".grid-template-columns\\:inherit{grid-template-columns:inherit;}");

  assertMerge(["grid-columns:3", "grid-columns:4"], "grid-columns:4");
  assertMerge(["grid-template-columns:3", "grid-template-columns:4"], "grid-template-columns:4");
  assertMerge(["grid-columns:3", "grid-template-columns:2"], "grid-template-columns:2");
  assertMerge(["grid-template-columns:2", "grid-columns:3"], "grid-columns:3");
  assertMerge(["grid-columns:3!", "grid-template-columns:2"], "grid-columns:3!");
  assertMerge(["grid-columns:3@hover", "grid-template-columns:2"], "grid-columns:3@hover grid-template-columns:2");
  assertMerge(["grid-template-columns:2@hover", "grid-columns:3@hover"], "grid-columns:3@hover");
});

describe("grid-template-rows (grid-rows)", () => {
  assertRule("grid-rows:2", ".grid-rows\\:2{grid-template-rows:repeat(2,minmax(0,1fr));}");
  assertRule("grid-rows:none", ".grid-rows\\:none{grid-template-rows:none;}");
  assertRule("grid-rows:subgrid", ".grid-rows\\:subgrid{grid-template-rows:subgrid;}");
  assertRule("grid-rows:stretch", ".grid-rows\\:stretch{grid-template-rows:minmax(0, 1fr);}");
  assertRule("grid-rows:[--var]", ".grid-rows\\:\\[--var\\]{grid-template-rows:var(--var);}");
  assertRule("grid-rows:inherit", ".grid-rows\\:inherit{grid-template-rows:inherit;}");

  assertRule("grid-template-rows:2", ".grid-template-rows\\:2{grid-template-rows:repeat(2,minmax(0,1fr));}");
  assertRule("grid-template-rows:none", ".grid-template-rows\\:none{grid-template-rows:none;}");
  assertRule("grid-template-rows:subgrid", ".grid-template-rows\\:subgrid{grid-template-rows:subgrid;}");
  assertRule("grid-template-rows:$x", ".grid-template-rows\\:\\$x{grid-template-rows:var(--x);}");
  assertRule("grid-template-rows:unset", ".grid-template-rows\\:unset{grid-template-rows:unset;}");

  assertRule("grid-template:none", "");

  assertMerge(["grid-rows:2", "grid-rows:3"], "grid-rows:3");
  assertMerge(["grid-template-rows:2", "grid-template-rows:3"], "grid-template-rows:3");
  assertMerge(["grid-rows:2", "grid-template-rows:3"], "grid-template-rows:3");
  assertMerge(["grid-template-rows:3", "grid-rows:2"], "grid-rows:2");
  assertMerge(["grid-rows:2!", "grid-template-rows:3"], "grid-rows:2!");
  assertMerge(["grid-rows:2@hover", "grid-template-rows:3"], "grid-rows:2@hover grid-template-rows:3");
  assertMerge(["grid-template-rows:3@hover", "grid-rows:2@hover"], "grid-rows:2@hover");
});

describe("grid-column", () => {
  assertRule("grid-column:2", ".grid-column\\:2{grid-column:2;}");
  assertRule("grid-column:-2", ".grid-column\\:-2{grid-column:-2;}");
  assertRule("grid-column:auto", ".grid-column\\:auto{grid-column:auto;}");
  assertRule("grid-column:$x", ".grid-column\\:\\$x{grid-column:var(--x);}");
  assertRule("grid-column:inherit", ".grid-column\\:inherit{grid-column:inherit;}");

  assertRule("grid-column-span:2", ".grid-column-span\\:2{grid-column:span 2/span 2;}");
  assertRule("grid-column-span:full", ".grid-column-span\\:full{grid-column:1/-1;}");

  assertRule("grid-column-start:2", ".grid-column-start\\:2{grid-column-start:2;}");
  assertRule("grid-column-start:auto", ".grid-column-start\\:auto{grid-column-start:auto;}");
  assertRule("grid-column-start:[span_2]", ".grid-column-start\\:\\[span_2\\]{grid-column-start:span 2;}");
  assertRule("grid-column-start:$x", ".grid-column-start\\:\\$x{grid-column-start:var(--x);}");
  assertRule("grid-column-start:inherit", ".grid-column-start\\:inherit{grid-column-start:inherit;}");
  assertRule("grid-column-end:3", ".grid-column-end\\:3{grid-column-end:3;}");
  assertRule("grid-column-end:-1", ".grid-column-end\\:-1{grid-column-end:-1;}");
  assertRule("grid-column-end:auto", ".grid-column-end\\:auto{grid-column-end:auto;}");
  assertRule("grid-column-end:[span_3]", ".grid-column-end\\:\\[span_3\\]{grid-column-end:span 3;}");
  assertRule("grid-column-end:inherit", ".grid-column-end\\:inherit{grid-column-end:inherit;}");

  assertRule("grid-col:2", "");
  assertRule("grid-col-span:2", "");
  assertRule("grid-col-start:2", "");

  assertMerge(["grid-column:2", "grid-column-start:3"], "grid-column:2 grid-column-start:3");
  assertMerge(["grid-column-start:3", "grid-column:2"], "grid-column:2");
  assertMerge(["grid-column-span:2", "grid-column-end:4"], "grid-column-span:2 grid-column-end:4");
  assertMerge(["grid-column-end:4", "grid-column-span:2"], "grid-column-span:2");
  assertMerge(["grid-column:2", "grid-column-span:3"], "grid-column-span:3");
  assertMerge(["grid-column-span:3", "grid-column:2"], "grid-column:2");
  assertMerge(["grid-column-start:2", "grid-column-start:3"], "grid-column-start:3");
  assertMerge(["grid-column-end:3", "grid-column-end:4"], "grid-column-end:4");
  assertMerge(["grid-column-start:2", "grid-column-end:3"], "grid-column-start:2 grid-column-end:3");
  assertMerge(["grid-column:2!", "grid-column-start:3"], "grid-column:2!");
  assertMerge(["grid-column-start:3@hover", "grid-column:2@hover"], "grid-column:2@hover");
});

describe("grid-row (grid-row)", () => {
  assertRule("grid-row:2", ".grid-row\\:2{grid-row:2;}");
  assertRule("grid-row:-2", ".grid-row\\:-2{grid-row:-2;}");
  assertRule("grid-row:auto", ".grid-row\\:auto{grid-row:auto;}");
  assertRule("grid-row:$x", ".grid-row\\:\\$x{grid-row:var(--x);}");
  assertRule("grid-row:inherit", ".grid-row\\:inherit{grid-row:inherit;}");
  assertRule("grid-row-span:2", ".grid-row-span\\:2{grid-row:span 2/span 2;}");
  assertRule("grid-row-span:full", ".grid-row-span\\:full{grid-row:1/-1;}");
  assertRule("grid-row-start:2", ".grid-row-start\\:2{grid-row-start:2;}");
  assertRule("grid-row-start:auto", ".grid-row-start\\:auto{grid-row-start:auto;}");
  assertRule("grid-row-start:[span_2]", ".grid-row-start\\:\\[span_2\\]{grid-row-start:span 2;}");
  assertRule("grid-row-start:$x", ".grid-row-start\\:\\$x{grid-row-start:var(--x);}");
  assertRule("grid-row-start:inherit", ".grid-row-start\\:inherit{grid-row-start:inherit;}");
  assertRule("grid-row-end:3", ".grid-row-end\\:3{grid-row-end:3;}");
  assertRule("grid-row-end:-1", ".grid-row-end\\:-1{grid-row-end:-1;}");
  assertRule("grid-row-end:auto", ".grid-row-end\\:auto{grid-row-end:auto;}");
  assertRule("grid-row-end:[span_3]", ".grid-row-end\\:\\[span_3\\]{grid-row-end:span 3;}");
  assertRule("grid-row-end:inherit", ".grid-row-end\\:inherit{grid-row-end:inherit;}");

  assertMerge(["grid-row:2", "grid-row-start:3"], "grid-row:2 grid-row-start:3");
  assertMerge(["grid-row-start:3", "grid-row:2"], "grid-row:2");
  assertMerge(["grid-row-span:2", "grid-row-end:4"], "grid-row-span:2 grid-row-end:4");
  assertMerge(["grid-row-end:4", "grid-row-span:2"], "grid-row-span:2");
  assertMerge(["grid-row:2", "grid-row-span:3"], "grid-row-span:3");
  assertMerge(["grid-row-span:3", "grid-row:2"], "grid-row:2");
  assertMerge(["grid-row-start:2", "grid-row-start:3"], "grid-row-start:3");
  assertMerge(["grid-row-end:3", "grid-row-end:4"], "grid-row-end:4");
  assertMerge(["grid-row-start:2", "grid-row-end:3"], "grid-row-start:2 grid-row-end:3");
  assertMerge(["grid-row:2!", "grid-row-end:3"], "grid-row:2!");
  assertMerge(["grid-row-end:3@hover", "grid-row:2@hover"], "grid-row:2@hover");
});

describe("grid-auto-flow (grid-auto-flow)", () => {
  assertRule("auto-flow:row", "");
  assertRule("grid-auto-flow:row", ".grid-auto-flow\\:row{grid-auto-flow:row;}");
  assertRule("grid-auto-flow:column", ".grid-auto-flow\\:column{grid-auto-flow:column;}");
  assertRule("grid-auto-flow:dense", ".grid-auto-flow\\:dense{grid-auto-flow:dense;}");
  assertRule("grid-auto-flow:row-dense", ".grid-auto-flow\\:row-dense{grid-auto-flow:row dense;}");
  assertRule("grid-auto-flow:column-dense", ".grid-auto-flow\\:column-dense{grid-auto-flow:column dense;}");
  assertRule("grid-auto-flow:inherit", ".grid-auto-flow\\:inherit{grid-auto-flow:inherit;}");

  assertMerge(["grid-auto-flow:row", "grid-auto-flow:column"], "grid-auto-flow:column");
  assertMerge(["grid-auto-flow:row!", "grid-auto-flow:column"], "grid-auto-flow:row!");
  assertMerge(["grid-auto-flow:row@hover", "grid-auto-flow:column"], "grid-auto-flow:row@hover grid-auto-flow:column");
  assertMerge(["grid-auto-flow:row@hover", "grid-auto-flow:column@hover"], "grid-auto-flow:column@hover");
});

describe("CSS Grid 3 item flow controls", () => {
  assertRule("item-direction:auto", ".item-direction\\:auto{item-direction:auto;}");
  assertRule("item-direction:row", ".item-direction\\:row{item-direction:row;}");
  assertRule("item-direction:column-reverse", ".item-direction\\:column-reverse{item-direction:column-reverse;}");
  assertRule("item-direction:$axis", ".item-direction\\:\\$axis{item-direction:var(--axis);}");
  assertRule("item-direction:inherit", ".item-direction\\:inherit{item-direction:inherit;}");

  assertRule("item-track:auto", ".item-track\\:auto{item-track:auto;}");
  assertRule("item-track:column", ".item-track\\:column{item-track:column;}");
  assertRule("item-track:row-reverse", ".item-track\\:row-reverse{item-track:row-reverse;}");
  assertRule("item-track:$track", ".item-track\\:\\$track{item-track:var(--track);}");

  assertRule("item-wrap:auto", ".item-wrap\\:auto{item-wrap:auto;}");
  assertRule("item-wrap:nowrap", ".item-wrap\\:nowrap{item-wrap:nowrap;}");
  assertRule("item-wrap:wrap", ".item-wrap\\:wrap{item-wrap:wrap;}");
  assertRule("item-wrap:reverse", ".item-wrap\\:reverse{item-wrap:reverse;}");
  assertRule("item-wrap:wrap-reverse", ".item-wrap\\:wrap-reverse{item-wrap:wrap-reverse;}");
  assertRule("item-wrap:[wrap_reverse]", ".item-wrap\\:\\[wrap_reverse\\]{item-wrap:wrap reverse;}");
  assertRule("item-wrap:$wrap", ".item-wrap\\:\\$wrap{item-wrap:var(--wrap);}");

  assertRule("item-cross:auto", ".item-cross\\:auto{item-cross:auto;}");
  assertRule("item-cross:wrap", ".item-cross\\:wrap{item-cross:wrap;}");
  assertRule("item-cross:normal", ".item-cross\\:normal{item-cross:normal;}");
  assertRule("item-cross:[nowrap_reverse]", ".item-cross\\:\\[nowrap_reverse\\]{item-cross:nowrap reverse;}");

  assertRule("item-pack:normal", ".item-pack\\:normal{item-pack:normal;}");
  assertRule("item-pack:dense", ".item-pack\\:dense{item-pack:dense;}");
  assertRule("item-pack:balance", ".item-pack\\:balance{item-pack:balance;}");
  assertRule("item-pack:dense-balance", ".item-pack\\:dense-balance{item-pack:dense balance;}");
  assertRule("item-pack:[balance_dense]", ".item-pack\\:\\[balance_dense\\]{item-pack:balance dense;}");
  assertRule("item-pack:$pack", ".item-pack\\:\\$pack{item-pack:var(--pack);}");

  assertRule("flow-tolerance:normal", ".flow-tolerance\\:normal{flow-tolerance:normal;}");
  assertRule("flow-tolerance:infinite", ".flow-tolerance\\:infinite{flow-tolerance:infinite;}");
  assertRule("flow-tolerance:2", ".flow-tolerance\\:2{flow-tolerance:0.5rem;}");
  assertRule("flow-tolerance:[12%]", ".flow-tolerance\\:\\[12\\%\\]{flow-tolerance:12%;}");
  assertRule("flow-tolerance:$slack", ".flow-tolerance\\:\\$slack{flow-tolerance:var(--slack);}");
  assertRule("flow-tolerance:unset", ".flow-tolerance\\:unset{flow-tolerance:unset;}");

  assertRule("item-flow:row", "");

  assertMerge(["item-direction:row", "item-direction:column"], "item-direction:column");
  assertMerge(["item-direction:row", "item-track:column"], "item-track:column");
  assertMerge(["item-track:column", "item-direction:row"], "item-direction:row");
  assertMerge(["item-direction:row!", "item-track:column"], "item-direction:row!");
  assertMerge(["item-direction:row@hover", "item-track:column"], "item-direction:row@hover item-track:column");
  assertMerge(["item-direction:row@hover", "item-track:column@hover"], "item-track:column@hover");

  assertMerge(["item-wrap:wrap", "item-cross:nowrap"], "item-cross:nowrap");
  assertMerge(["item-cross:nowrap", "item-wrap:wrap"], "item-wrap:wrap");
  assertMerge(["item-wrap:wrap!", "item-cross:nowrap"], "item-wrap:wrap!");
  assertMerge(["item-wrap:wrap@hover", "item-cross:nowrap@hover"], "item-cross:nowrap@hover");

  assertMerge(["item-pack:dense", "item-pack:balance"], "item-pack:balance");
  assertMerge(["flow-tolerance:normal", "flow-tolerance:infinite"], "flow-tolerance:infinite");
});

describe("grid-auto-columns", () => {
  assertRule("grid-auto-columns:auto", ".grid-auto-columns\\:auto{grid-auto-columns:auto;}");
  assertRule("grid-auto-columns:min", ".grid-auto-columns\\:min{grid-auto-columns:min-content;}");
  assertRule("grid-auto-columns:max", ".grid-auto-columns\\:max{grid-auto-columns:max-content;}");
  assertRule("grid-auto-columns:fr", ".grid-auto-columns\\:fr{grid-auto-columns:minmax(0,1fr);}");
  assertRule("grid-auto-columns:[200px]", ".grid-auto-columns\\:\\[200px\\]{grid-auto-columns:200px;}");
  assertRule("grid-auto-columns:$x", ".grid-auto-columns\\:\\$x{grid-auto-columns:var(--x);}");
  assertRule("grid-auto-columns:inherit", ".grid-auto-columns\\:inherit{grid-auto-columns:inherit;}");
  assertRule("grid-auto-columns:unset", ".grid-auto-columns\\:unset{grid-auto-columns:unset;}");
  assertRule("auto-columns:min", "");

  assertMerge(["grid-auto-columns:auto", "grid-auto-columns:min"], "grid-auto-columns:min");
  assertMerge(["grid-auto-columns:auto!", "grid-auto-columns:min"], "grid-auto-columns:auto!");
  assertMerge(["grid-auto-columns:auto@hover", "grid-auto-columns:min"], "grid-auto-columns:auto@hover grid-auto-columns:min");
  assertMerge(["grid-auto-columns:auto@hover", "grid-auto-columns:min@hover"], "grid-auto-columns:min@hover");
});

describe("grid-auto-rows", () => {
  assertRule("grid-auto-rows:auto", ".grid-auto-rows\\:auto{grid-auto-rows:auto;}");
  assertRule("grid-auto-rows:min", ".grid-auto-rows\\:min{grid-auto-rows:min-content;}");
  assertRule("grid-auto-rows:max", ".grid-auto-rows\\:max{grid-auto-rows:max-content;}");
  assertRule("grid-auto-rows:fr", ".grid-auto-rows\\:fr{grid-auto-rows:minmax(0,1fr);}");
  assertRule("grid-auto-rows:[200px]", ".grid-auto-rows\\:\\[200px\\]{grid-auto-rows:200px;}");
  assertRule("grid-auto-rows:$x", ".grid-auto-rows\\:\\$x{grid-auto-rows:var(--x);}");
  assertRule("grid-auto-rows:inherit", ".grid-auto-rows\\:inherit{grid-auto-rows:inherit;}");
  assertRule("grid-auto-rows:unset", ".grid-auto-rows\\:unset{grid-auto-rows:unset;}");
  assertRule("auto-rows:max", "");

  assertMerge(["grid-auto-rows:auto", "grid-auto-rows:min"], "grid-auto-rows:min");
  assertMerge(["grid-auto-rows:auto!", "grid-auto-rows:min"], "grid-auto-rows:auto!");
  assertMerge(["grid-auto-rows:auto@hover", "grid-auto-rows:min"], "grid-auto-rows:auto@hover grid-auto-rows:min");
  assertMerge(["grid-auto-rows:auto@hover", "grid-auto-rows:min@hover"], "grid-auto-rows:min@hover");
});

describe("grid-area", () => {
  assertRule("grid-area:auto", ".grid-area\\:auto{grid-area:auto;}");
  assertRule("grid-area:[a]", ".grid-area\\:\\[a\\]{grid-area:a;}");
  assertRule("grid-area:[1/1/3/3]", ".grid-area\\:\\[1\\/1\\/3\\/3\\]{grid-area:1/1/3/3;}");
  assertRule("grid-area:$x", ".grid-area\\:\\$x{grid-area:var(--x);}");
  assertRule("grid-area:inherit", ".grid-area\\:inherit{grid-area:inherit;}");
  assertRule("grid-area:initial", ".grid-area\\:initial{grid-area:initial;}");
  assertRule("grid-area:revert", ".grid-area\\:revert{grid-area:revert;}");
  assertRule("grid-area:revert-layer", ".grid-area\\:revert-layer{grid-area:revert-layer;}");
  assertRule("grid-area:unset", ".grid-area\\:unset{grid-area:unset;}");

  assertMerge(["grid-area:auto", "grid-row-start:2"], "grid-area:auto grid-row-start:2");
  assertMerge(["grid-row-start:2", "grid-area:auto"], "grid-area:auto");
  assertMerge(["grid-area:auto", "grid-column-end:3"], "grid-area:auto grid-column-end:3");
  assertMerge(["grid-column-end:3", "grid-area:auto"], "grid-area:auto");
  assertMerge(["grid-area:auto", "grid-column:2"], "grid-area:auto grid-column:2");
  assertMerge(["grid-column:2", "grid-area:auto"], "grid-area:auto");
  assertMerge(["grid-area:auto", "grid-row:2"], "grid-area:auto grid-row:2");
  assertMerge(["grid-row:2", "grid-area:auto"], "grid-area:auto");
  assertMerge(["grid-area:auto", "grid-area:[a]"], "grid-area:[a]");
  assertMerge(["grid-area:auto!", "grid-column-start:2"], "grid-area:auto!");
  assertMerge(["grid-column-start:2@hover", "grid-area:auto@hover"], "grid-area:auto@hover");
});

describe("grid-template-areas", () => {
  assertRule("grid-template-areas:none", ".grid-template-areas\\:none{grid-template-areas:none;}");
  assertRule("grid-template-areas:$layout", ".grid-template-areas\\:\\$layout{grid-template-areas:var(--layout);}");
  assertRule("grid-template-areas:inherit", ".grid-template-areas\\:inherit{grid-template-areas:inherit;}");
  assertRule("grid-template-areas:initial", ".grid-template-areas\\:initial{grid-template-areas:initial;}");
  assertRule("grid-template-areas:revert", ".grid-template-areas\\:revert{grid-template-areas:revert;}");
  assertRule("grid-template-areas:revert-layer", ".grid-template-areas\\:revert-layer{grid-template-areas:revert-layer;}");
  assertRule("grid-template-areas:unset", ".grid-template-areas\\:unset{grid-template-areas:unset;}");

  assertMerge(["grid-template-areas:none", "grid-template-areas:$layout"], "grid-template-areas:$layout");
  assertMerge(["grid-template-areas:none!", "grid-template-areas:$layout"], "grid-template-areas:none!");
  assertMerge(["grid-template-areas:none@hover", "grid-template-areas:$layout"], "grid-template-areas:none@hover grid-template-areas:$layout");
  assertMerge(["grid-template-areas:none@hover", "grid-template-areas:$layout@hover"], "grid-template-areas:$layout@hover");
});
