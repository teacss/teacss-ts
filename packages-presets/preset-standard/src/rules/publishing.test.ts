import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertMerge, assertRule } from "../../tests/testers";
import { presetStandard } from "../index";

describe("columns", () => {
  assertRule("columns:auto", ".columns\\:auto{columns:auto;}");

  assertRule("columns:1c", ".columns\\:1c{columns:var(--container-1c);}");
  assertRule("columns:3c", ".columns\\:3c{columns:var(--container-3c);}");

  assertRule("columns:3", ".columns\\:3{columns:3;}");
  assertRule("columns:[2]", ".columns\\:\\[2\\]{columns:2;}");
  assertRule("columns:$x", ".columns\\:\\$x{columns:var(--x);}");

  assertRule("columns:[200px_3]", ".columns\\:\\[200px_3\\]{columns:200px 3;}");
  assertRule("columns:[200px_/_400px]", ".columns\\:\\[200px_\\/_400px\\]{columns:200px / 400px;}");
  assertRule("columns:[3_/_400px]", ".columns\\:\\[3_\\/_400px\\]{columns:3 / 400px;}");
  assertRule("columns:[200px_3_/_400px]", ".columns\\:\\[200px_3_\\/_400px\\]{columns:200px 3 / 400px;}");

  assertRule("columns:inherit", ".columns\\:inherit{columns:inherit;}");
  assertRule("columns:3!", ".columns\\:3\\!{columns:3 !important;}");

  assertRule("columns:foo", "");
  assertRule("columns:0", "");
  assertRule("columns:-1", "");
  assertRule("columns:1.5", "");

  it("resolves a definite positive integer before a colliding container theme key", async () => {
    const generator = await createGenerator({ presets: [presetStandard()], theme: { container: { "3": "48rem" } } });
    const result = await generator.generate("columns:3", { minify: true, preflights: false });

    expect(result.getLayer("utilities")).toEqual(".columns\\:3{columns:3;}");
  });
});

describe("multicol longhands", () => {
  assertRule("column-count:auto", ".column-count\\:auto{column-count:auto;}");
  assertRule("column-count:3", ".column-count\\:3{column-count:3;}");
  assertRule("column-count:$cols", ".column-count\\:\\$cols{column-count:var(--cols);}");
  assertRule("column-count:inherit", ".column-count\\:inherit{column-count:inherit;}");
  assertRule("column-count:0", "");
  assertRule("column-count:-1", "");
  assertRule("column-count:1.5", "");
  // Raw escape hatch: the positive-integer grammar binds bare spellings only.
  assertRule("column-count:[0]", ".column-count\\:\\[0\\]{column-count:0;}");
  assertRule("column-count:[1.5]", ".column-count\\:\\[1\\.5\\]{column-count:1.5;}");
  assertRule("column-count:[3]", ".column-count\\:\\[3\\]{column-count:3;}");

  assertRule("column-height:auto", ".column-height\\:auto{column-height:auto;}");
  assertRule("column-height:12", ".column-height\\:12{column-height:12px;}");
  assertRule("column-height:1c", ".column-height\\:1c{column-height:var(--container-1c);}");
  assertRule("column-height:[20ch]", ".column-height\\:\\[20ch\\]{column-height:20ch;}");
  assertRule("column-height:$height", ".column-height\\:\\$height{column-height:var(--height);}");
  assertRule("column-height:-1", "");
  assertRule("column-height:[-20ch]", "");
  assertRule("column-height:10%", "");
  assertRule("column-height:[10%]", "");

  assertRule("column-width:auto", ".column-width\\:auto{column-width:auto;}");
  assertRule("column-width:12", ".column-width\\:12{column-width:12px;}");
  assertRule("column-width:1c", ".column-width\\:1c{column-width:var(--container-1c);}");
  assertRule("column-width:[20ch]", ".column-width\\:\\[20ch\\]{column-width:20ch;}");
  assertRule("column-width:$measure", ".column-width\\:\\$measure{column-width:var(--measure);}");
  assertRule("column-width:inherit", ".column-width\\:inherit{column-width:inherit;}");
  assertRule("column-width:-1", "");
  assertRule("column-width:[-20ch]", "");
  assertRule("column-width:10%", "");
  assertRule("column-width:[10%]", "");

  assertRule("column-fill:auto", ".column-fill\\:auto{column-fill:auto;}");
  assertRule("column-fill:balance", ".column-fill\\:balance{column-fill:balance;}");
  assertRule("column-fill:balance-all", ".column-fill\\:balance-all{column-fill:balance-all;}");
  assertRule("column-fill:$fill", ".column-fill\\:\\$fill{column-fill:var(--fill);}");
  assertRule("column-fill:inherit", ".column-fill\\:inherit{column-fill:inherit;}");
  assertRule("column-fill:even", "");
  assertRule("column-wrap:auto", ".column-wrap\\:auto{column-wrap:auto;}");
  assertRule("column-wrap:nowrap", ".column-wrap\\:nowrap{column-wrap:nowrap;}");
  assertRule("column-wrap:wrap", ".column-wrap\\:wrap{column-wrap:wrap;}");
  assertRule("column-wrap:$wrap", ".column-wrap\\:\\$wrap{column-wrap:var(--wrap);}");
  assertRule("column-wrap:none", "");

  assertMerge(["columns:3", "column-count:2"], "columns:3 column-count:2");
  assertMerge(["column-count:2", "columns:3"], "columns:3");
  assertMerge(["columns:3", "column-width:20"], "columns:3 column-width:20");
  assertMerge(["column-width:20", "columns:3"], "columns:3");
  assertMerge(["columns:3", "column-height:20"], "columns:3 column-height:20");
  assertMerge(["column-height:20", "columns:3"], "columns:3");
  assertMerge(["columns:3", "column-wrap:wrap"], "columns:3 column-wrap:wrap");
  assertMerge(["column-wrap:wrap", "columns:3"], "columns:3");
  assertMerge(["column-count:2", "column-count:4"], "column-count:4");
  assertMerge(["column-width:20", "column-width:30"], "column-width:30");
  assertMerge(["column-height:auto", "column-height:1c"], "column-height:1c");
  assertMerge(["column-width:auto", "column-width:1c"], "column-width:1c");
});

describe("column-span", () => {
  assertRule("column-span:none", ".column-span\\:none{column-span:none;}");
  assertRule("column-span:all", ".column-span\\:all{column-span:all;}");
  assertRule("column-span:inherit", ".column-span\\:inherit{column-span:inherit;}");
  assertRule("column-span:[all]", ".column-span\\:\\[all\\]{column-span:all;}");
  assertRule("column-span:$x", ".column-span\\:\\$x{column-span:var(--x);}");
  assertRule("column-span:foo", "");
});

describe("break-before (CSS Fragmentation L4 full value set)", () => {
  assertRule("break-before:auto", ".break-before\\:auto{break-before:auto;}");
  assertRule("break-before:avoid", ".break-before\\:avoid{break-before:avoid;}");
  assertRule("break-before:always", ".break-before\\:always{break-before:always;}");
  assertRule("break-before:all", ".break-before\\:all{break-before:all;}");

  assertRule("break-before:avoid-page", ".break-before\\:avoid-page{break-before:avoid-page;}");
  assertRule("break-before:page", ".break-before\\:page{break-before:page;}");
  assertRule("break-before:left", ".break-before\\:left{break-before:left;}");
  assertRule("break-before:right", ".break-before\\:right{break-before:right;}");
  assertRule("break-before:recto", ".break-before\\:recto{break-before:recto;}");
  assertRule("break-before:verso", ".break-before\\:verso{break-before:verso;}");

  assertRule("break-before:avoid-column", ".break-before\\:avoid-column{break-before:avoid-column;}");
  assertRule("break-before:column", ".break-before\\:column{break-before:column;}");

  assertRule("break-before:avoid-region", ".break-before\\:avoid-region{break-before:avoid-region;}");
  assertRule("break-before:region", ".break-before\\:region{break-before:region;}");

  assertRule("break-before:inherit", ".break-before\\:inherit{break-before:inherit;}");
});

describe("break-after (CSS Fragmentation L4 full value set)", () => {
  assertRule("break-after:auto", ".break-after\\:auto{break-after:auto;}");
  assertRule("break-after:avoid", ".break-after\\:avoid{break-after:avoid;}");
  assertRule("break-after:always", ".break-after\\:always{break-after:always;}");
  assertRule("break-after:all", ".break-after\\:all{break-after:all;}");

  assertRule("break-after:avoid-page", ".break-after\\:avoid-page{break-after:avoid-page;}");
  assertRule("break-after:page", ".break-after\\:page{break-after:page;}");
  assertRule("break-after:left", ".break-after\\:left{break-after:left;}");
  assertRule("break-after:right", ".break-after\\:right{break-after:right;}");
  assertRule("break-after:recto", ".break-after\\:recto{break-after:recto;}");
  assertRule("break-after:verso", ".break-after\\:verso{break-after:verso;}");

  assertRule("break-after:avoid-column", ".break-after\\:avoid-column{break-after:avoid-column;}");
  assertRule("break-after:column", ".break-after\\:column{break-after:column;}");

  assertRule("break-after:avoid-region", ".break-after\\:avoid-region{break-after:avoid-region;}");
  assertRule("break-after:region", ".break-after\\:region{break-after:region;}");

  assertRule("break-after:inherit", ".break-after\\:inherit{break-after:inherit;}");
});

describe("break-inside (CSS Fragmentation L4 full value set)", () => {
  assertRule("break-inside:auto", ".break-inside\\:auto{break-inside:auto;}");
  assertRule("break-inside:avoid", ".break-inside\\:avoid{break-inside:avoid;}");
  assertRule("break-inside:avoid-page", ".break-inside\\:avoid-page{break-inside:avoid-page;}");
  assertRule("break-inside:avoid-column", ".break-inside\\:avoid-column{break-inside:avoid-column;}");
  assertRule("break-inside:avoid-region", ".break-inside\\:avoid-region{break-inside:avoid-region;}");

  assertRule("break-inside:inherit", ".break-inside\\:inherit{break-inside:inherit;}");

  assertRule("break-inside:page", "");
});

describe("box-decoration-break", () => {
  assertRule("box-decoration-break:slice", ".box-decoration-break\\:slice{box-decoration-break:slice;}");
  assertRule("box-decoration-break:inherit", ".box-decoration-break\\:inherit{box-decoration-break:inherit;}");
  assertRule("box-decoration:slice", "");
  assertRule("box:slice", "");
});

describe("page (CSS Paged Media named page)", () => {
  assertRule("page:auto", ".page\\:auto{page:auto;}");
  assertRule("page:invoice", ".page\\:invoice{page:invoice;}");
  assertRule("page:-appendix", ".page\\:-appendix{page:-appendix;}");
  assertRule("page:--print-page", ".page\\:--print-page{page:--print-page;}");
  assertRule("page:[narrow]", ".page\\:\\[narrow\\]{page:narrow;}");
  assertRule("page:$page", ".page\\:\\$page{page:var(--page);}");
  assertRule("page:inherit", ".page\\:inherit{page:inherit;}");
  assertRule("page:123", "");
  assertRule("page:chapter()", "");

  assertMerge(["page:invoice", "page:appendix"], "page:appendix");
});

describe("pagination line controls", () => {
  assertRule("orphans:2", ".orphans\\:2{orphans:2;}");
  assertRule("orphans:$lines", ".orphans\\:\\$lines{orphans:var(--lines);}");
  assertRule("orphans:inherit", ".orphans\\:inherit{orphans:inherit;}");
  assertRule("orphans:0", "");
  assertRule("orphans:-1", "");
  assertRule("orphans:1.5", "");

  assertRule("widows:3", ".widows\\:3{widows:3;}");
  assertRule("widows:$lines", ".widows\\:\\$lines{widows:var(--lines);}");
  assertRule("widows:inherit", ".widows\\:inherit{widows:inherit;}");
  assertRule("widows:0", "");
  assertRule("widows:-1", "");
  assertRule("widows:1.5", "");

  assertMerge(["orphans:2", "orphans:4"], "orphans:4");
  assertMerge(["widows:2", "widows:4"], "widows:4");
});

describe("running (GCPM alternative proposal)", () => {
  assertRule("running:none", ".running\\:none{running:none;}");
  assertRule("running:chapter", ".running\\:chapter{running:chapter;}");
  assertRule("running:--folio", ".running\\:--folio{running:--folio;}");
  assertRule("running:[chapter]", ".running\\:\\[chapter\\]{running:chapter;}");
  assertRule("running:$name", ".running\\:\\$name{running:var(--name);}");
  assertRule("running:inherit", ".running\\:inherit{running:inherit;}");
  assertRule("running:123", "");
});

describe("properties not provided without Chromium support", () => {
  assertRule("m-trim:block", "");
});
