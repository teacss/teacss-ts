import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("grid-template-columns (grid-columns)", () => {
  assertRule("grid-columns:3", ".grid-columns\\:3{grid-template-columns:repeat(3,minmax(0,1fr));}");
  assertRule("grid-columns:none", ".grid-columns\\:none{grid-template-columns:none;}");
  assertRule("grid-columns:subgrid", ".grid-columns\\:subgrid{grid-template-columns:subgrid;}");
  assertRule("grid-columns:stretch", ".grid-columns\\:stretch{grid-template-columns:minmax(0, 1fr);}");
  assertRule("grid-columns:0", "");
  assertRule("grid-columns:[--var]", ".grid-columns\\:\\[--var\\]{grid-template-columns:var(--var);}");
  assertRule("grid-columns:$x", ".grid-columns\\:\\$x{grid-template-columns:var(--x);}");
  assertRule("grid-columns:inherit", ".grid-columns\\:inherit{grid-template-columns:inherit;}");
  assertRule("grid-columns:unset", ".grid-columns\\:unset{grid-template-columns:unset;}");

  assertRule("grid-cols:3", "");

  assertRule("grid-template-columns:3", "");

  assertMerge(["grid-columns:3", "grid-columns:4"], "grid-columns:4");
});

describe("grid-template-rows (grid-rows)", () => {
  assertRule("grid-rows:2", ".grid-rows\\:2{grid-template-rows:repeat(2,minmax(0,1fr));}");
  assertRule("grid-rows:none", ".grid-rows\\:none{grid-template-rows:none;}");
  assertRule("grid-rows:subgrid", ".grid-rows\\:subgrid{grid-template-rows:subgrid;}");
  assertRule("grid-rows:stretch", ".grid-rows\\:stretch{grid-template-rows:minmax(0, 1fr);}");
  assertRule("grid-rows:0", "");
  assertRule("grid-rows:[--var]", ".grid-rows\\:\\[--var\\]{grid-template-rows:var(--var);}");
  assertRule("grid-rows:inherit", ".grid-rows\\:inherit{grid-template-rows:inherit;}");

  assertRule("grid-template-rows:2", "");

  assertRule("grid-template:none", "");

  assertMerge(["grid-rows:2", "grid-rows:3"], "grid-rows:3");
});

describe("grid-column", () => {
  assertRule("grid-column:2", ".grid-column\\:2{grid-column:2;}");
  assertRule("grid-column:+2", ".grid-column\\:\\+2{grid-column:2;}");
  // Scientific notation is a <number>, not a CSS <integer>.
  assertRule("grid-column:2e1", "");
  assertRule("grid-column:-2", ".grid-column\\:-2{grid-column:-2;}");
  assertRule("grid-column:0", "");
  assertRule("grid-column:1.5", "");
  assertRule("grid-column:auto", ".grid-column\\:auto{grid-column:auto;}");
  assertRule("grid-column:a", "");
  assertRule("grid-column-start:a", "");
  assertRule("grid-column:$x", ".grid-column\\:\\$x{grid-column:var(--x);}");
  assertRule("grid-column:inherit", ".grid-column\\:inherit{grid-column:inherit;}");

  assertRule("grid-column-span:2", ".grid-column-span\\:2{grid-column:span 2/span 2;}");
  assertRule("grid-column-span:full", "");
  assertRule("grid-column:[1/-1]", ".grid-column\\:\\[1\\/-1\\]{grid-column:1/-1;}");
  assertRule("grid-column-span:0", "");
  assertRule("grid-column-span:[inherit]", "");

  assertRule("grid-column-start:2", ".grid-column-start\\:2{grid-column-start:2;}");
  assertRule("grid-column-start:0", "");
  assertRule("grid-column-start:1.5", "");
  assertRule("grid-column-start:auto", ".grid-column-start\\:auto{grid-column-start:auto;}");
  assertRule("grid-column-start:[span_2]", ".grid-column-start\\:\\[span_2\\]{grid-column-start:span 2;}");
  assertRule("grid-column-start:$x", ".grid-column-start\\:\\$x{grid-column-start:var(--x);}");
  assertRule("grid-column-start:inherit", ".grid-column-start\\:inherit{grid-column-start:inherit;}");
  assertRule("grid-column-end:3", ".grid-column-end\\:3{grid-column-end:3;}");
  assertRule("grid-column-end:-1", ".grid-column-end\\:-1{grid-column-end:-1;}");
  assertRule("grid-column-end:0", "");
  assertRule("grid-column-end:1.5", "");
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
  assertRule("grid-row:0", "");
  assertRule("grid-row:1.5", "");
  assertRule("grid-row:auto", ".grid-row\\:auto{grid-row:auto;}");
  assertRule("grid-row:a", "");
  assertRule("grid-row-end:a", "");
  assertRule("grid-row:$x", ".grid-row\\:\\$x{grid-row:var(--x);}");
  assertRule("grid-row:inherit", ".grid-row\\:inherit{grid-row:inherit;}");
  assertRule("grid-row-span:2", ".grid-row-span\\:2{grid-row:span 2/span 2;}");
  assertRule("grid-row-span:full", "");
  assertRule("grid-row:[1/-1]", ".grid-row\\:\\[1\\/-1\\]{grid-row:1/-1;}");
  assertRule("grid-row-span:0", "");
  assertRule("grid-row-span:[inherit]", "");
  assertRule("grid-row-start:2", ".grid-row-start\\:2{grid-row-start:2;}");
  assertRule("grid-row-start:0", "");
  assertRule("grid-row-start:1.5", "");
  assertRule("grid-row-start:auto", ".grid-row-start\\:auto{grid-row-start:auto;}");
  assertRule("grid-row-start:[span_2]", ".grid-row-start\\:\\[span_2\\]{grid-row-start:span 2;}");
  assertRule("grid-row-start:$x", ".grid-row-start\\:\\$x{grid-row-start:var(--x);}");
  assertRule("grid-row-start:inherit", ".grid-row-start\\:inherit{grid-row-start:inherit;}");
  assertRule("grid-row-end:3", ".grid-row-end\\:3{grid-row-end:3;}");
  assertRule("grid-row-end:-1", ".grid-row-end\\:-1{grid-row-end:-1;}");
  assertRule("grid-row-end:0", "");
  assertRule("grid-row-end:1.5", "");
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
});

describe("removed CSS Grid 3 item flow controls", () => {
  assertRule("item-flow:row", "");
  assertRule("item-direction:row", "");
  assertRule("item-track:column", "");
  assertRule("item-wrap:wrap", "");
  assertRule("item-cross:normal", "");
  assertRule("item-pack:dense", "");
});

describe("grid-auto-columns", () => {
  assertRule("grid-auto-columns:auto", ".grid-auto-columns\\:auto{grid-auto-columns:auto;}");
  assertRule("grid-auto-columns:a", "");
  assertRule("grid-auto-columns:min", ".grid-auto-columns\\:min{grid-auto-columns:min-content;}");
  assertRule("grid-auto-columns:max", ".grid-auto-columns\\:max{grid-auto-columns:max-content;}");
  assertRule("grid-auto-columns:fr", ".grid-auto-columns\\:fr{grid-auto-columns:minmax(0,1fr);}");
  // Bare numbers and fractions use the spacing scale, matching `gap:` / `p:`;
  // `<track-size>` is nonnegative, so negative forms never match.
  assertRule("grid-auto-columns:4", ".grid-auto-columns\\:4{grid-auto-columns:calc(var(--spacing) * 4);}");
  assertRule("grid-auto-columns:0.5", ".grid-auto-columns\\:0\\.5{grid-auto-columns:calc(var(--spacing) * 0.5);}");
  assertRule("grid-auto-columns:0", ".grid-auto-columns\\:0{grid-auto-columns:0;}");
  assertRule("grid-auto-columns:1/2", ".grid-auto-columns\\:1\\/2{grid-auto-columns:50%;}");
  assertRule("grid-auto-columns:10px", ".grid-auto-columns\\:10px{grid-auto-columns:10px;}");
  assertRule("grid-auto-columns:-4", "");
  assertRule("grid-auto-columns:-0.5", "");
  assertRule("grid-auto-columns:-1/2", "");
  assertRule("grid-auto-columns:1/-2", "");
  assertRule("grid-auto-columns:-10px", "");
  assertRule("grid-auto-columns:[200px]", ".grid-auto-columns\\:\\[200px\\]{grid-auto-columns:200px;}");
  assertRule("grid-auto-columns:[calc(1rem_-_2rem)]", ".grid-auto-columns\\:\\[calc\\(1rem_-_2rem\\)\\]{grid-auto-columns:calc(1rem - 2rem);}");
  assertRule("grid-auto-columns:$x", ".grid-auto-columns\\:\\$x{grid-auto-columns:var(--x);}");
  assertRule("grid-auto-columns:inherit", ".grid-auto-columns\\:inherit{grid-auto-columns:inherit;}");
  assertRule("grid-auto-columns:unset", ".grid-auto-columns\\:unset{grid-auto-columns:unset;}");
  assertRule("auto-columns:min", "");

  assertMerge(["grid-auto-columns:auto", "grid-auto-columns:min"], "grid-auto-columns:min");
});

describe("grid-auto-rows", () => {
  assertRule("grid-auto-rows:auto", ".grid-auto-rows\\:auto{grid-auto-rows:auto;}");
  assertRule("grid-auto-rows:a", "");
  assertRule("grid-auto-rows:min", ".grid-auto-rows\\:min{grid-auto-rows:min-content;}");
  assertRule("grid-auto-rows:max", ".grid-auto-rows\\:max{grid-auto-rows:max-content;}");
  assertRule("grid-auto-rows:fr", ".grid-auto-rows\\:fr{grid-auto-rows:minmax(0,1fr);}");
  // Bare numbers and fractions use the spacing scale, matching `gap:` / `p:`;
  // `<track-size>` is nonnegative, so negative forms never match.
  assertRule("grid-auto-rows:4", ".grid-auto-rows\\:4{grid-auto-rows:calc(var(--spacing) * 4);}");
  assertRule("grid-auto-rows:0.5", ".grid-auto-rows\\:0\\.5{grid-auto-rows:calc(var(--spacing) * 0.5);}");
  assertRule("grid-auto-rows:0", ".grid-auto-rows\\:0{grid-auto-rows:0;}");
  assertRule("grid-auto-rows:1/2", ".grid-auto-rows\\:1\\/2{grid-auto-rows:50%;}");
  assertRule("grid-auto-rows:10px", ".grid-auto-rows\\:10px{grid-auto-rows:10px;}");
  assertRule("grid-auto-rows:-4", "");
  assertRule("grid-auto-rows:-0.5", "");
  assertRule("grid-auto-rows:-1/2", "");
  assertRule("grid-auto-rows:1/-2", "");
  assertRule("grid-auto-rows:-10px", "");
  assertRule("grid-auto-rows:[200px]", ".grid-auto-rows\\:\\[200px\\]{grid-auto-rows:200px;}");
  assertRule("grid-auto-rows:$x", ".grid-auto-rows\\:\\$x{grid-auto-rows:var(--x);}");
  assertRule("grid-auto-rows:inherit", ".grid-auto-rows\\:inherit{grid-auto-rows:inherit;}");
  assertRule("grid-auto-rows:unset", ".grid-auto-rows\\:unset{grid-auto-rows:unset;}");
  assertRule("auto-rows:max", "");

  assertMerge(["grid-auto-rows:auto", "grid-auto-rows:min"], "grid-auto-rows:min");
});

describe("grid-area", () => {
  assertRule("grid-area:auto", ".grid-area\\:auto{grid-area:auto;}");
  assertRule("grid-area:a", "");
  assertRule("grid-area:[a]", ".grid-area\\:\\[a\\]{grid-area:a;}");
  assertRule("grid-area:[1/1/3/3]", ".grid-area\\:\\[1\\/1\\/3\\/3\\]{grid-area:1/1/3/3;}");
  assertRule("grid-area:$x", ".grid-area\\:\\$x{grid-area:var(--x);}");
  assertRule("grid-area:inherit", ".grid-area\\:inherit{grid-area:inherit;}");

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

describe("grid-areas", () => {
  assertRule("grid-areas:none", ".grid-areas\\:none{grid-template-areas:none;}");
  assertRule("grid-areas:[quoted:a_a]", '.grid-areas\\:\\[quoted\\:a_a\\]{grid-template-areas:"a a";}');
  assertRule("grid-areas:$layout", ".grid-areas\\:\\$layout{grid-template-areas:var(--layout);}");
  assertRule("grid-areas:inherit", ".grid-areas\\:inherit{grid-template-areas:inherit;}");
  assertRule("grid-template-areas:none", "");

  assertMerge(["grid-areas:none", "grid-areas:$layout"], "grid-areas:$layout");
});

describe("properties not provided without Chromium support", () => {
  assertRule("flow-tolerance:normal", "");
  assertRule("flow-tolerance:[12%]", "");
});
