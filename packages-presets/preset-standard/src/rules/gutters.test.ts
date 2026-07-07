import { describe } from "bun:test";
import { assertMerge, assertPrimitives, assertRule, assertUtilities } from "../../tests/testers";

describe("gap", () => {
  assertRule("gap:2", ".gap\\:2{gap:calc(var(--spacing) * 2);}");
  assertRule("gap:1x", ".gap\\:1x{gap:var(--spacing-1x);}");
  assertRule("gap:[2]", ".gap\\:\\[2\\]{gap:2;}");
  assertRule("gap:[10px]", ".gap\\:\\[10px\\]{gap:10px;}");
  assertRule("gap:normal", ".gap\\:normal{gap:normal;}");
  assertRule("gap:$x", ".gap\\:\\$x{gap:var(--x);}");
  assertRule("gap:inherit", ".gap\\:inherit{gap:inherit;}");
  assertRule("gap:initial", ".gap\\:initial{gap:initial;}");
  assertRule("gap:revert", ".gap\\:revert{gap:revert;}");
  assertRule("gap:revert-layer", ".gap\\:revert-layer{gap:revert-layer;}");
  assertRule("gap:unset", ".gap\\:unset{gap:unset;}");

  assertMerge(["gap:4", "column-gap:8"], "gap:4 column-gap:8");
  assertMerge(["column-gap:8", "gap:4"], "gap:4");
  assertMerge(["gap:4", "row-gap:8"], "gap:4 row-gap:8");
  assertMerge(["row-gap:8", "gap:4"], "gap:4");
  assertMerge(["gap:4", "gap:8"], "gap:8");
  assertMerge(["gap:4!", "column-gap:8"], "gap:4!");
  assertMerge(["column-gap:8", "gap:4!"], "gap:4!");
  assertMerge(["gap:4@hover", "column-gap:8"], "gap:4@hover column-gap:8");
  assertMerge(["column-gap:8@hover", "gap:4@hover"], "gap:4@hover");
});

describe("column-gap", () => {
  assertRule("column-gap:2", ".column-gap\\:2{column-gap:calc(var(--spacing) * 2);}");
  assertRule("column-gap:1x", ".column-gap\\:1x{column-gap:var(--spacing-1x);}");
  assertRule("column-gap:[10px]", ".column-gap\\:\\[10px\\]{column-gap:10px;}");
  assertRule("column-gap:normal", ".column-gap\\:normal{column-gap:normal;}");
  assertRule("column-gap:$x", ".column-gap\\:\\$x{column-gap:var(--x);}");
  assertRule("column-gap:inherit", ".column-gap\\:inherit{column-gap:inherit;}");
  assertRule("column-gap:unset", ".column-gap\\:unset{column-gap:unset;}");
  assertRule("gap-x:2", "");

  assertMerge(["column-gap:2", "column-gap:4"], "column-gap:4");
  assertMerge(["column-gap:2!", "column-gap:4"], "column-gap:2!");
  assertMerge(["column-gap:2@hover", "column-gap:4"], "column-gap:2@hover column-gap:4");
  assertMerge(["column-gap:2@hover", "column-gap:4@hover"], "column-gap:4@hover");
  assertMerge(["column-gap:2", "row-gap:4"], "column-gap:2 row-gap:4");
});

describe("row-gap", () => {
  assertRule("row-gap:4", ".row-gap\\:4{row-gap:calc(var(--spacing) * 4);}");
  assertRule("row-gap:1x", ".row-gap\\:1x{row-gap:var(--spacing-1x);}");
  assertRule("row-gap:[10px]", ".row-gap\\:\\[10px\\]{row-gap:10px;}");
  assertRule("row-gap:normal", ".row-gap\\:normal{row-gap:normal;}");
  assertRule("row-gap:$x", ".row-gap\\:\\$x{row-gap:var(--x);}");
  assertRule("row-gap:inherit", ".row-gap\\:inherit{row-gap:inherit;}");
  assertRule("row-gap:unset", ".row-gap\\:unset{row-gap:unset;}");
  assertRule("gap-y:4", "");

  assertMerge(["row-gap:2", "row-gap:4"], "row-gap:4");
  assertMerge(["row-gap:2!", "row-gap:4"], "row-gap:2!");
  assertMerge(["row-gap:2@hover", "row-gap:4"], "row-gap:2@hover row-gap:4");
  assertMerge(["row-gap:2@hover", "row-gap:4@hover"], "row-gap:4@hover");
  assertMerge(["row-gap:4", "column-gap:2"], "row-gap:4 column-gap:2");
});

describe("CSS Gaps decoration break controls", () => {
  assertRule("rule-break:normal", ".rule-break\\:normal{rule-break:normal;}");
  assertRule("rule-break:none", ".rule-break\\:none{rule-break:none;}");
  assertRule("rule-break:intersection", ".rule-break\\:intersection{rule-break:intersection;}");
  assertRule("rule-break:$mode", ".rule-break\\:\\$mode{rule-break:var(--mode);}");
  assertRule("rule-break:inherit", ".rule-break\\:inherit{rule-break:inherit;}");
  assertRule("rule-break:through", "");

  assertRule("column-rule-break:normal", ".column-rule-break\\:normal{column-rule-break:normal;}");
  assertRule("column-rule-break:none", ".column-rule-break\\:none{column-rule-break:none;}");
  assertRule("column-rule-break:intersection", ".column-rule-break\\:intersection{column-rule-break:intersection;}");
  assertRule("column-rule-break:$mode", ".column-rule-break\\:\\$mode{column-rule-break:var(--mode);}");
  assertRule("column-rule-break:inherit", ".column-rule-break\\:inherit{column-rule-break:inherit;}");
  assertRule("column-rule-break:through", "");

  assertRule("row-rule-break:normal", ".row-rule-break\\:normal{row-rule-break:normal;}");
  assertRule("row-rule-break:intersection", ".row-rule-break\\:intersection{row-rule-break:intersection;}");
  assertRule("row-rule-break:$mode", ".row-rule-break\\:\\$mode{row-rule-break:var(--mode);}");

  assertMerge(["rule-break:normal", "column-rule-break:none"], "rule-break:normal column-rule-break:none");
  assertMerge(["column-rule-break:none", "rule-break:normal"], "rule-break:normal");
  assertMerge(["rule-break:normal", "row-rule-break:intersection"], "rule-break:normal row-rule-break:intersection");
  assertMerge(["row-rule-break:intersection", "rule-break:normal"], "rule-break:normal");
  assertMerge(["column-rule-break:normal", "column-rule-break:none"], "column-rule-break:none");
  assertMerge(["column-rule-break:normal!", "column-rule-break:none"], "column-rule-break:normal!");
  assertMerge(["column-rule-break:normal@hover", "column-rule-break:none"], "column-rule-break:normal@hover column-rule-break:none");
  assertMerge(["column-rule-break:normal@hover", "column-rule-break:none@hover"], "column-rule-break:none@hover");
  assertMerge(["row-rule-break:normal", "row-rule-break:intersection"], "row-rule-break:intersection");
});

describe("CSS Gaps decoration rule shorthands", () => {
  assertPrimitives("rule", ".rule{rule:1px solid var(--color-border, #D9D9D9);}");
  assertUtilities("rule", "");
  assertRule("rule:[2px_solid_red]", ".rule\\:\\[2px_solid_red\\]{rule:2px solid red;}");
  assertRule("rule:$rule", ".rule\\:\\$rule{rule:var(--rule);}");
  assertRule("rule:inherit", ".rule\\:inherit{rule:inherit;}");
  assertRule("rule:2", "");

  assertPrimitives("column-rule", ".column-rule{column-rule:1px solid var(--color-border, #D9D9D9);}");
  assertUtilities("column-rule", "");
  assertRule("column-rule:[2px_solid_red]", ".column-rule\\:\\[2px_solid_red\\]{column-rule:2px solid red;}");
  assertRule("column-rule:$rule", ".column-rule\\:\\$rule{column-rule:var(--rule);}");
  assertRule("column-rule:inherit", ".column-rule\\:inherit{column-rule:inherit;}");
  assertRule("column-rule:2", "");

  assertPrimitives("row-rule", ".row-rule{row-rule:1px solid var(--color-border, #D9D9D9);}");
  assertUtilities("row-rule", "");
  assertRule("row-rule:[thin_dashed_currentColor]", ".row-rule\\:\\[thin_dashed_currentColor\\]{row-rule:thin dashed currentColor;}");
  assertRule("row-rule:$rule", ".row-rule\\:\\$rule{row-rule:var(--rule);}");
  assertRule("row-rule:unset", ".row-rule\\:unset{row-rule:unset;}");
  assertRule("row-rule:2", "");

  assertMerge(["rule:[1px_solid_red]", "column-rule-color:blue-800"], "rule:[1px_solid_red] column-rule-color:blue-800");
  assertMerge(["column-rule-color:blue-800", "rule:[1px_solid_red]"], "rule:[1px_solid_red]");
  assertMerge(["rule:[1px_solid_red]", "row-rule-width:thick"], "rule:[1px_solid_red] row-rule-width:thick");
  assertMerge(["row-rule-width:thick", "rule:[1px_solid_red]"], "rule:[1px_solid_red]");
  assertMerge(["column-rule:[1px_solid_red]", "column-rule:[2px_dashed_blue]"], "column-rule:[2px_dashed_blue]");
  assertMerge(["column-rule:[1px_solid_red]", "column-rule-color:blue-800"], "column-rule:[1px_solid_red] column-rule-color:blue-800");
  assertMerge(["column-rule-color:blue-800", "column-rule:[1px_solid_red]"], "column-rule:[1px_solid_red]");
  assertMerge(["row-rule:[1px_solid_red]", "row-rule-width:thick"], "row-rule:[1px_solid_red] row-rule-width:thick");
  assertMerge(["row-rule-width:thick", "row-rule:[1px_solid_red]"], "row-rule:[1px_solid_red]");
});

describe("CSS Gaps decoration inset shorthands", () => {
  assertRule("rule-inset:2", ".rule-inset\\:2{rule-inset:calc(var(--spacing) * 2);}");
  assertRule("rule-inset:1x", ".rule-inset\\:1x{rule-inset:var(--spacing-1x);}");
  assertRule("rule-inset:[10%]", ".rule-inset\\:\\[10\\%\\]{rule-inset:10%;}");
  assertRule("rule-inset:[2px_4px/6px_8px]", ".rule-inset\\:\\[2px_4px\\/6px_8px\\]{rule-inset:2px 4px/6px 8px;}");
  assertRule("rule-inset:overlap-join", ".rule-inset\\:overlap-join{rule-inset:overlap-join;}");
  assertRule("rule-inset:$inset", ".rule-inset\\:\\$inset{rule-inset:var(--inset);}");
  assertRule("rule-inset:unset", ".rule-inset\\:unset{rule-inset:unset;}");

  assertRule("column-rule-inset:2", ".column-rule-inset\\:2{column-rule-inset:calc(var(--spacing) * 2);}");
  assertRule("column-rule-inset:1x", ".column-rule-inset\\:1x{column-rule-inset:var(--spacing-1x);}");
  assertRule("column-rule-inset:[10%]", ".column-rule-inset\\:\\[10\\%\\]{column-rule-inset:10%;}");
  assertRule("column-rule-inset:[2px_4px/6px_8px]", ".column-rule-inset\\:\\[2px_4px\\/6px_8px\\]{column-rule-inset:2px 4px/6px 8px;}");
  assertRule("column-rule-inset:overlap-join", ".column-rule-inset\\:overlap-join{column-rule-inset:overlap-join;}");
  assertRule("column-rule-inset:$inset", ".column-rule-inset\\:\\$inset{column-rule-inset:var(--inset);}");
  assertRule("column-rule-inset:unset", ".column-rule-inset\\:unset{column-rule-inset:unset;}");

  assertRule("row-rule-inset:2", ".row-rule-inset\\:2{row-rule-inset:calc(var(--spacing) * 2);}");
  assertRule("row-rule-inset:[-5px]", ".row-rule-inset\\:\\[-5px\\]{row-rule-inset:-5px;}");
  assertRule("row-rule-inset:[2px_4px/6px_8px]", ".row-rule-inset\\:\\[2px_4px\\/6px_8px\\]{row-rule-inset:2px 4px/6px 8px;}");
  assertRule("row-rule-inset:overlap-join", ".row-rule-inset\\:overlap-join{row-rule-inset:overlap-join;}");
  assertRule("row-rule-inset:$inset", ".row-rule-inset\\:\\$inset{row-rule-inset:var(--inset);}");

  assertMerge(["rule-inset:1", "column-rule-inset:2"], "rule-inset:1 column-rule-inset:2");
  assertMerge(["column-rule-inset:2", "rule-inset:1"], "rule-inset:1");
  assertMerge(["rule-inset:1", "row-rule-inset:2"], "rule-inset:1 row-rule-inset:2");
  assertMerge(["row-rule-inset:2", "rule-inset:1"], "rule-inset:1");
  assertMerge(["column-rule-inset:1", "column-rule-inset:2"], "column-rule-inset:2");
  assertMerge(["row-rule-inset:1", "row-rule-inset:2"], "row-rule-inset:2");
});

describe("CSS Gaps decoration visibility items", () => {
  assertRule("rule-visibility-items:normal", ".rule-visibility-items\\:normal{rule-visibility-items:normal;}");
  assertRule("rule-visibility-items:all", ".rule-visibility-items\\:all{rule-visibility-items:all;}");
  assertRule("rule-visibility-items:around", ".rule-visibility-items\\:around{rule-visibility-items:around;}");
  assertRule("rule-visibility-items:between", ".rule-visibility-items\\:between{rule-visibility-items:between;}");
  assertRule("rule-visibility-items:$visibility", ".rule-visibility-items\\:\\$visibility{rule-visibility-items:var(--visibility);}");
  assertRule("rule-visibility-items:inherit", ".rule-visibility-items\\:inherit{rule-visibility-items:inherit;}");
  assertRule("rule-visibility-items:visible", "");

  assertRule("column-rule-visibility-items:normal", ".column-rule-visibility-items\\:normal{column-rule-visibility-items:normal;}");
  assertRule("column-rule-visibility-items:all", ".column-rule-visibility-items\\:all{column-rule-visibility-items:all;}");
  assertRule("column-rule-visibility-items:around", ".column-rule-visibility-items\\:around{column-rule-visibility-items:around;}");
  assertRule("column-rule-visibility-items:between", ".column-rule-visibility-items\\:between{column-rule-visibility-items:between;}");
  assertRule("column-rule-visibility-items:$visibility", ".column-rule-visibility-items\\:\\$visibility{column-rule-visibility-items:var(--visibility);}");
  assertRule("column-rule-visibility-items:inherit", ".column-rule-visibility-items\\:inherit{column-rule-visibility-items:inherit;}");
  assertRule("column-rule-visibility-items:visible", "");

  assertRule("row-rule-visibility-items:between", ".row-rule-visibility-items\\:between{row-rule-visibility-items:between;}");
  assertRule("row-rule-visibility-items:$visibility", ".row-rule-visibility-items\\:\\$visibility{row-rule-visibility-items:var(--visibility);}");

  assertMerge(["rule-visibility-items:all", "column-rule-visibility-items:between"], "rule-visibility-items:all column-rule-visibility-items:between");
  assertMerge(["column-rule-visibility-items:between", "rule-visibility-items:all"], "rule-visibility-items:all");
  assertMerge(["rule-visibility-items:all", "row-rule-visibility-items:between"], "rule-visibility-items:all row-rule-visibility-items:between");
  assertMerge(["row-rule-visibility-items:between", "rule-visibility-items:all"], "rule-visibility-items:all");
  assertMerge(["column-rule-visibility-items:all", "column-rule-visibility-items:between"], "column-rule-visibility-items:between");
  assertMerge(["row-rule-visibility-items:all", "row-rule-visibility-items:between"], "row-rule-visibility-items:between");
});

describe("unsupported CSS Gaps decoration inset endpoints", () => {
  assertRule("column-rule-inset-cap-start:2", "");
  assertRule("column-rule-inset-cap-end:1x", "");
  assertRule("column-rule-inset-junction-start:[10%]", "");
  assertRule("column-rule-inset-junction-end:$inset", "");
  assertRule("row-rule-inset-cap-start:2", "");
  assertRule("row-rule-inset-cap-end:1x", "");
  assertRule("row-rule-inset-junction-start:[-5px]", "");
  assertRule("row-rule-inset-junction-end:$inset", "");
  assertRule("column-rule-inset-cap:2", "");
  assertRule("column-rule-inset-start:2", "");
  assertRule("row-rule-inset-junction:2", "");
  assertRule("row-rule-inset-end:2", "");
  assertRule("rule-inset-cap:2", "");
  assertRule("rule-inset-start:2", "");
});

describe("CSS Gaps decoration overlap", () => {
  assertRule("rule-overlap:row-over-column", ".rule-overlap\\:row-over-column{rule-overlap:row-over-column;}");
  assertRule("rule-overlap:column-over-row", ".rule-overlap\\:column-over-row{rule-overlap:column-over-row;}");
  assertRule("rule-overlap:$paint", ".rule-overlap\\:\\$paint{rule-overlap:var(--paint);}");
  assertRule("rule-overlap:revert-layer", ".rule-overlap\\:revert-layer{rule-overlap:revert-layer;}");
  assertRule("rule-overlap:row", "");

  assertMerge(["rule-overlap:row-over-column", "rule-overlap:column-over-row"], "rule-overlap:column-over-row");
});

describe("CSS Gaps decoration color, style, and width longhands", () => {
  assertRule("rule-color:red-800", ".rule-color\\:red-800{rule-color:var(--color-red-800);}");
  assertRule("rule-color:current", ".rule-color\\:current{rule-color:currentColor;}");
  assertRule("rule-color:[red,_blue]", ".rule-color\\:\\[red\\,_blue\\]{rule-color:red, blue;}");
  assertRule("rule-color:$rule", ".rule-color\\:\\$rule{rule-color:var(--rule);}");
  assertRule("rule-color:red-800/50", ".rule-color\\:red-800\\/50{rule-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  assertRule("column-rule-color:red-800", ".column-rule-color\\:red-800{column-rule-color:var(--color-red-800);}");
  assertRule("column-rule-color:current", ".column-rule-color\\:current{column-rule-color:currentColor;}");
  assertRule("column-rule-color:[red,_blue]", ".column-rule-color\\:\\[red\\,_blue\\]{column-rule-color:red, blue;}");
  assertRule("column-rule-color:$rule", ".column-rule-color\\:\\$rule{column-rule-color:var(--rule);}");
  assertRule("column-rule-color:red-800/50", ".column-rule-color\\:red-800\\/50{column-rule-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  assertRule("row-rule-color:blue-800", ".row-rule-color\\:blue-800{row-rule-color:var(--color-blue-800);}");
  assertRule("row-rule-color:[repeat(2,_red,_blue)]", ".row-rule-color\\:\\[repeat\\(2\\,_red\\,_blue\\)\\]{row-rule-color:repeat(2, red, blue);}");

  assertRule("rule-style:solid", ".rule-style\\:solid{rule-style:solid;}");
  assertRule("rule-style:dashed", ".rule-style\\:dashed{rule-style:dashed;}");
  assertRule("rule-style:[solid,_dashed]", ".rule-style\\:\\[solid\\,_dashed\\]{rule-style:solid, dashed;}");
  assertRule("rule-style:$style", ".rule-style\\:\\$style{rule-style:var(--style);}");
  assertRule("rule-style:inherit", ".rule-style\\:inherit{rule-style:inherit;}");
  assertRule("column-rule-style:solid", ".column-rule-style\\:solid{column-rule-style:solid;}");
  assertRule("column-rule-style:dashed", ".column-rule-style\\:dashed{column-rule-style:dashed;}");
  assertRule("column-rule-style:[solid,_dashed]", ".column-rule-style\\:\\[solid\\,_dashed\\]{column-rule-style:solid, dashed;}");
  assertRule("column-rule-style:$style", ".column-rule-style\\:\\$style{column-rule-style:var(--style);}");
  assertRule("column-rule-style:inherit", ".column-rule-style\\:inherit{column-rule-style:inherit;}");
  assertRule("row-rule-style:dotted", ".row-rule-style\\:dotted{row-rule-style:dotted;}");
  assertRule("row-rule-style:[repeat(auto,_solid,_dashed)]", ".row-rule-style\\:\\[repeat\\(auto\\,_solid\\,_dashed\\)\\]{row-rule-style:repeat(auto, solid, dashed);}");

  assertRule("rule-width:thin", ".rule-width\\:thin{rule-width:thin;}");
  assertRule("rule-width:medium", ".rule-width\\:medium{rule-width:medium;}");
  assertRule("rule-width:2", ".rule-width\\:2{rule-width:2px;}");
  assertRule("rule-width:[1px,_2px]", ".rule-width\\:\\[1px\\,_2px\\]{rule-width:1px, 2px;}");
  assertRule("rule-width:$width", ".rule-width\\:\\$width{rule-width:var(--width);}");
  assertRule("rule-width:unset", ".rule-width\\:unset{rule-width:unset;}");
  assertRule("column-rule-width:thin", ".column-rule-width\\:thin{column-rule-width:thin;}");
  assertRule("column-rule-width:medium", ".column-rule-width\\:medium{column-rule-width:medium;}");
  assertRule("column-rule-width:2", ".column-rule-width\\:2{column-rule-width:2px;}");
  assertRule("column-rule-width:[1px,_2px]", ".column-rule-width\\:\\[1px\\,_2px\\]{column-rule-width:1px, 2px;}");
  assertRule("column-rule-width:$width", ".column-rule-width\\:\\$width{column-rule-width:var(--width);}");
  assertRule("column-rule-width:unset", ".column-rule-width\\:unset{column-rule-width:unset;}");
  assertRule("row-rule-width:thick", ".row-rule-width\\:thick{row-rule-width:thick;}");
  assertRule("row-rule-width:[repeat(2,_1px,_3px)]", ".row-rule-width\\:\\[repeat\\(2\\,_1px\\,_3px\\)\\]{row-rule-width:repeat(2, 1px, 3px);}");

  assertMerge(["rule-color:red-800", "column-rule-color:blue-800"], "rule-color:red-800 column-rule-color:blue-800");
  assertMerge(["column-rule-color:blue-800", "rule-color:red-800"], "rule-color:red-800");
  assertMerge(["rule-color:red-800", "row-rule-color:blue-800"], "rule-color:red-800 row-rule-color:blue-800");
  assertMerge(["row-rule-color:blue-800", "rule-color:red-800"], "rule-color:red-800");
  assertMerge(["rule-style:solid", "column-rule-style:dashed"], "rule-style:solid column-rule-style:dashed");
  assertMerge(["column-rule-style:dashed", "rule-style:solid"], "rule-style:solid");
  assertMerge(["rule-style:solid", "row-rule-style:dotted"], "rule-style:solid row-rule-style:dotted");
  assertMerge(["row-rule-style:dotted", "rule-style:solid"], "rule-style:solid");
  assertMerge(["rule-width:thin", "column-rule-width:2"], "rule-width:thin column-rule-width:2");
  assertMerge(["column-rule-width:2", "rule-width:thin"], "rule-width:thin");
  assertMerge(["rule-width:thin", "row-rule-width:thick"], "rule-width:thin row-rule-width:thick");
  assertMerge(["row-rule-width:thick", "rule-width:thin"], "rule-width:thin");
  assertMerge(["column-rule-color:red-800", "column-rule-color:blue-800"], "column-rule-color:blue-800");
  assertMerge(["row-rule-color:red-800", "row-rule-color:blue-800"], "row-rule-color:blue-800");
  assertMerge(["column-rule-style:solid", "column-rule-style:dashed"], "column-rule-style:dashed");
  assertMerge(["row-rule-style:solid", "row-rule-style:dotted"], "row-rule-style:dotted");
  assertMerge(["column-rule-width:thin", "column-rule-width:2"], "column-rule-width:2");
  assertMerge(["row-rule-width:thin", "row-rule-width:thick"], "row-rule-width:thick");
  assertMerge(["column-rule-width:thin", "row-rule-width:thick"], "column-rule-width:thin row-rule-width:thick");
});
