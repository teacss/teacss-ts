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

  assertMerge(["gap:4", "gap-x:8"], "gap:4 gap-x:8");
  assertMerge(["gap-x:8", "gap:4"], "gap:4");
  assertMerge(["gap:4", "gap-y:8"], "gap:4 gap-y:8");
  assertMerge(["gap-y:8", "gap:4"], "gap:4");
  assertMerge(["gap:4", "gap:8"], "gap:8");
  assertMerge(["gap:4!", "gap-x:8"], "gap:4!");
  assertMerge(["gap-x:8", "gap:4!"], "gap:4!");
  assertMerge(["gap:4@hover", "gap-x:8"], "gap:4@hover gap-x:8");
  assertMerge(["gap-x:8@hover", "gap:4@hover"], "gap:4@hover");
});

describe("gap-x", () => {
  assertRule("gap-x:2", ".gap-x\\:2{column-gap:calc(var(--spacing) * 2);}");
  assertRule("gap-x:1x", ".gap-x\\:1x{column-gap:var(--spacing-1x);}");
  assertRule("gap-x:[10px]", ".gap-x\\:\\[10px\\]{column-gap:10px;}");
  assertRule("gap-x:normal", ".gap-x\\:normal{column-gap:normal;}");
  assertRule("gap-x:$x", ".gap-x\\:\\$x{column-gap:var(--x);}");
  assertRule("gap-x:inherit", ".gap-x\\:inherit{column-gap:inherit;}");
  assertRule("gap-x:unset", ".gap-x\\:unset{column-gap:unset;}");
  assertRule("column-gap:2", "");

  assertMerge(["gap-x:2", "gap-x:4"], "gap-x:4");
  assertMerge(["gap-x:2!", "gap-x:4"], "gap-x:2!");
  assertMerge(["gap-x:2@hover", "gap-x:4"], "gap-x:2@hover gap-x:4");
  assertMerge(["gap-x:2@hover", "gap-x:4@hover"], "gap-x:4@hover");
  assertMerge(["gap-x:2", "gap-y:4"], "gap-x:2 gap-y:4");
});

describe("gap-y", () => {
  assertRule("gap-y:4", ".gap-y\\:4{row-gap:calc(var(--spacing) * 4);}");
  assertRule("gap-y:1x", ".gap-y\\:1x{row-gap:var(--spacing-1x);}");
  assertRule("gap-y:[10px]", ".gap-y\\:\\[10px\\]{row-gap:10px;}");
  assertRule("gap-y:normal", ".gap-y\\:normal{row-gap:normal;}");
  assertRule("gap-y:$x", ".gap-y\\:\\$x{row-gap:var(--x);}");
  assertRule("gap-y:inherit", ".gap-y\\:inherit{row-gap:inherit;}");
  assertRule("gap-y:unset", ".gap-y\\:unset{row-gap:unset;}");
  assertRule("row-gap:4", "");

  assertMerge(["gap-y:2", "gap-y:4"], "gap-y:4");
  assertMerge(["gap-y:2!", "gap-y:4"], "gap-y:2!");
  assertMerge(["gap-y:2@hover", "gap-y:4"], "gap-y:2@hover gap-y:4");
  assertMerge(["gap-y:2@hover", "gap-y:4@hover"], "gap-y:4@hover");
  assertMerge(["gap-y:4", "gap-x:2"], "gap-y:4 gap-x:2");
});

describe("CSS Gaps decoration break controls", () => {
  assertRule("rule-break:normal", ".rule-break\\:normal{rule-break:normal;}");
  assertRule("rule-break:none", ".rule-break\\:none{rule-break:none;}");
  assertRule("rule-break:intersection", ".rule-break\\:intersection{rule-break:intersection;}");
  assertRule("rule-break:$mode", ".rule-break\\:\\$mode{rule-break:var(--mode);}");
  assertRule("rule-break:inherit", ".rule-break\\:inherit{rule-break:inherit;}");
  assertRule("rule-break:through", "");

  assertRule("rule-x-break:normal", ".rule-x-break\\:normal{column-rule-break:normal;}");
  assertRule("rule-x-break:none", ".rule-x-break\\:none{column-rule-break:none;}");
  assertRule("rule-x-break:intersection", ".rule-x-break\\:intersection{column-rule-break:intersection;}");
  assertRule("rule-x-break:$mode", ".rule-x-break\\:\\$mode{column-rule-break:var(--mode);}");
  assertRule("rule-x-break:inherit", ".rule-x-break\\:inherit{column-rule-break:inherit;}");
  assertRule("rule-x-break:through", "");
  assertRule("column-rule-break:normal", "");

  assertRule("rule-y-break:normal", ".rule-y-break\\:normal{row-rule-break:normal;}");
  assertRule("rule-y-break:intersection", ".rule-y-break\\:intersection{row-rule-break:intersection;}");
  assertRule("rule-y-break:$mode", ".rule-y-break\\:\\$mode{row-rule-break:var(--mode);}");
  assertRule("row-rule-break:normal", "");

  assertMerge(["rule-break:normal", "rule-x-break:none"], "rule-break:normal rule-x-break:none");
  assertMerge(["rule-x-break:none", "rule-break:normal"], "rule-break:normal");
  assertMerge(["rule-break:normal", "rule-y-break:intersection"], "rule-break:normal rule-y-break:intersection");
  assertMerge(["rule-y-break:intersection", "rule-break:normal"], "rule-break:normal");
  assertMerge(["rule-x-break:normal", "rule-x-break:none"], "rule-x-break:none");
  assertMerge(["rule-x-break:normal!", "rule-x-break:none"], "rule-x-break:normal!");
  assertMerge(["rule-x-break:normal@hover", "rule-x-break:none"], "rule-x-break:normal@hover rule-x-break:none");
  assertMerge(["rule-x-break:normal@hover", "rule-x-break:none@hover"], "rule-x-break:none@hover");
  assertMerge(["rule-y-break:normal", "rule-y-break:intersection"], "rule-y-break:intersection");
});

describe("CSS Gaps decoration rule shorthands", () => {
  assertPrimitives("rule", ".rule{rule:1px solid var(--color-border, #D9D9D9);}");
  assertUtilities("rule", "");
  assertRule("rule:[2px_solid_red]", ".rule\\:\\[2px_solid_red\\]{rule:2px solid red;}");
  assertRule("rule:$rule", ".rule\\:\\$rule{rule:var(--rule);}");
  assertRule("rule:inherit", ".rule\\:inherit{rule:inherit;}");
  assertRule("rule:2", "");

  assertPrimitives("rule-x", ".rule-x{column-rule:1px solid var(--color-border, #D9D9D9);}");
  assertUtilities("rule-x", "");
  assertRule("rule-x:[2px_solid_red]", ".rule-x\\:\\[2px_solid_red\\]{column-rule:2px solid red;}");
  assertRule("rule-x:$rule", ".rule-x\\:\\$rule{column-rule:var(--rule);}");
  assertRule("rule-x:inherit", ".rule-x\\:inherit{column-rule:inherit;}");
  assertRule("rule-x:2", "");
  assertRule("column-rule", "");
  assertRule("column-rule:[2px_solid_red]", "");

  assertPrimitives("rule-y", ".rule-y{row-rule:1px solid var(--color-border, #D9D9D9);}");
  assertUtilities("rule-y", "");
  assertRule("rule-y:[thin_dashed_currentColor]", ".rule-y\\:\\[thin_dashed_currentColor\\]{row-rule:thin dashed currentColor;}");
  assertRule("rule-y:$rule", ".rule-y\\:\\$rule{row-rule:var(--rule);}");
  assertRule("rule-y:unset", ".rule-y\\:unset{row-rule:unset;}");
  assertRule("rule-y:2", "");
  assertRule("row-rule", "");
  assertRule("row-rule:[thin_dashed_currentColor]", "");

  assertMerge(["rule:[1px_solid_red]", "rule-x-color:blue-800"], "rule:[1px_solid_red] rule-x-color:blue-800");
  assertMerge(["rule-x-color:blue-800", "rule:[1px_solid_red]"], "rule:[1px_solid_red]");
  assertMerge(["rule:[1px_solid_red]", "rule-y-width:thick"], "rule:[1px_solid_red] rule-y-width:thick");
  assertMerge(["rule-y-width:thick", "rule:[1px_solid_red]"], "rule:[1px_solid_red]");
  assertMerge(["rule-x:[1px_solid_red]", "rule-x:[2px_dashed_blue]"], "rule-x:[2px_dashed_blue]");
  assertMerge(["rule-x:[1px_solid_red]", "rule-x-color:blue-800"], "rule-x:[1px_solid_red] rule-x-color:blue-800");
  assertMerge(["rule-x-color:blue-800", "rule-x:[1px_solid_red]"], "rule-x:[1px_solid_red]");
  assertMerge(["rule-y:[1px_solid_red]", "rule-y-width:thick"], "rule-y:[1px_solid_red] rule-y-width:thick");
  assertMerge(["rule-y-width:thick", "rule-y:[1px_solid_red]"], "rule-y:[1px_solid_red]");
});

describe("CSS Gaps decoration inset shorthands", () => {
  assertRule("rule-inset:2", ".rule-inset\\:2{rule-inset:calc(var(--spacing) * 2);}");
  assertRule("rule-inset:1x", ".rule-inset\\:1x{rule-inset:var(--spacing-1x);}");
  assertRule("rule-inset:[10%]", ".rule-inset\\:\\[10\\%\\]{rule-inset:10%;}");
  assertRule("rule-inset:[2px_4px/6px_8px]", ".rule-inset\\:\\[2px_4px\\/6px_8px\\]{rule-inset:2px 4px/6px 8px;}");
  assertRule("rule-inset:overlap-join", ".rule-inset\\:overlap-join{rule-inset:overlap-join;}");
  assertRule("rule-inset:$inset", ".rule-inset\\:\\$inset{rule-inset:var(--inset);}");
  assertRule("rule-inset:unset", ".rule-inset\\:unset{rule-inset:unset;}");

  assertRule("rule-x-inset:2", ".rule-x-inset\\:2{column-rule-inset:calc(var(--spacing) * 2);}");
  assertRule("rule-x-inset:1x", ".rule-x-inset\\:1x{column-rule-inset:var(--spacing-1x);}");
  assertRule("rule-x-inset:[10%]", ".rule-x-inset\\:\\[10\\%\\]{column-rule-inset:10%;}");
  assertRule("rule-x-inset:[2px_4px/6px_8px]", ".rule-x-inset\\:\\[2px_4px\\/6px_8px\\]{column-rule-inset:2px 4px/6px 8px;}");
  assertRule("rule-x-inset:overlap-join", ".rule-x-inset\\:overlap-join{column-rule-inset:overlap-join;}");
  assertRule("rule-x-inset:$inset", ".rule-x-inset\\:\\$inset{column-rule-inset:var(--inset);}");
  assertRule("rule-x-inset:unset", ".rule-x-inset\\:unset{column-rule-inset:unset;}");
  assertRule("column-rule-inset:2", "");

  assertRule("rule-y-inset:2", ".rule-y-inset\\:2{row-rule-inset:calc(var(--spacing) * 2);}");
  assertRule("rule-y-inset:[-5px]", ".rule-y-inset\\:\\[-5px\\]{row-rule-inset:-5px;}");
  assertRule("rule-y-inset:[2px_4px/6px_8px]", ".rule-y-inset\\:\\[2px_4px\\/6px_8px\\]{row-rule-inset:2px 4px/6px 8px;}");
  assertRule("rule-y-inset:overlap-join", ".rule-y-inset\\:overlap-join{row-rule-inset:overlap-join;}");
  assertRule("rule-y-inset:$inset", ".rule-y-inset\\:\\$inset{row-rule-inset:var(--inset);}");
  assertRule("row-rule-inset:2", "");

  assertMerge(["rule-inset:1", "rule-x-inset:2"], "rule-inset:1 rule-x-inset:2");
  assertMerge(["rule-x-inset:2", "rule-inset:1"], "rule-inset:1");
  assertMerge(["rule-inset:1", "rule-y-inset:2"], "rule-inset:1 rule-y-inset:2");
  assertMerge(["rule-y-inset:2", "rule-inset:1"], "rule-inset:1");
  assertMerge(["rule-x-inset:1", "rule-x-inset:2"], "rule-x-inset:2");
  assertMerge(["rule-y-inset:1", "rule-y-inset:2"], "rule-y-inset:2");
});

describe("CSS Gaps decoration visibility items", () => {
  assertRule("rule-visibility-items:normal", ".rule-visibility-items\\:normal{rule-visibility-items:normal;}");
  assertRule("rule-visibility-items:all", ".rule-visibility-items\\:all{rule-visibility-items:all;}");
  assertRule("rule-visibility-items:around", ".rule-visibility-items\\:around{rule-visibility-items:around;}");
  assertRule("rule-visibility-items:between", ".rule-visibility-items\\:between{rule-visibility-items:between;}");
  assertRule("rule-visibility-items:$visibility", ".rule-visibility-items\\:\\$visibility{rule-visibility-items:var(--visibility);}");
  assertRule("rule-visibility-items:inherit", ".rule-visibility-items\\:inherit{rule-visibility-items:inherit;}");
  assertRule("rule-visibility-items:visible", "");

  assertRule("rule-x-visibility-items:normal", ".rule-x-visibility-items\\:normal{column-rule-visibility-items:normal;}");
  assertRule("rule-x-visibility-items:all", ".rule-x-visibility-items\\:all{column-rule-visibility-items:all;}");
  assertRule("rule-x-visibility-items:around", ".rule-x-visibility-items\\:around{column-rule-visibility-items:around;}");
  assertRule("rule-x-visibility-items:between", ".rule-x-visibility-items\\:between{column-rule-visibility-items:between;}");
  assertRule("rule-x-visibility-items:$visibility", ".rule-x-visibility-items\\:\\$visibility{column-rule-visibility-items:var(--visibility);}");
  assertRule("rule-x-visibility-items:inherit", ".rule-x-visibility-items\\:inherit{column-rule-visibility-items:inherit;}");
  assertRule("rule-x-visibility-items:visible", "");
  assertRule("column-rule-visibility-items:normal", "");

  assertRule("rule-y-visibility-items:between", ".rule-y-visibility-items\\:between{row-rule-visibility-items:between;}");
  assertRule("rule-y-visibility-items:$visibility", ".rule-y-visibility-items\\:\\$visibility{row-rule-visibility-items:var(--visibility);}");
  assertRule("row-rule-visibility-items:between", "");

  assertMerge(["rule-visibility-items:all", "rule-x-visibility-items:between"], "rule-visibility-items:all rule-x-visibility-items:between");
  assertMerge(["rule-x-visibility-items:between", "rule-visibility-items:all"], "rule-visibility-items:all");
  assertMerge(["rule-visibility-items:all", "rule-y-visibility-items:between"], "rule-visibility-items:all rule-y-visibility-items:between");
  assertMerge(["rule-y-visibility-items:between", "rule-visibility-items:all"], "rule-visibility-items:all");
  assertMerge(["rule-x-visibility-items:all", "rule-x-visibility-items:between"], "rule-x-visibility-items:between");
  assertMerge(["rule-y-visibility-items:all", "rule-y-visibility-items:between"], "rule-y-visibility-items:between");
});

describe("unsupported CSS Gaps decoration inset endpoints", () => {
  assertRule("rule-x-inset-cap-start:2", "");
  assertRule("rule-x-inset-cap-end:1x", "");
  assertRule("rule-x-inset-junction-start:[10%]", "");
  assertRule("rule-x-inset-junction-end:$inset", "");
  assertRule("rule-y-inset-cap-start:2", "");
  assertRule("rule-y-inset-cap-end:1x", "");
  assertRule("rule-y-inset-junction-start:[-5px]", "");
  assertRule("rule-y-inset-junction-end:$inset", "");
  assertRule("column-rule-inset-cap-start:2", "");
  assertRule("column-rule-inset-cap-end:1x", "");
  assertRule("column-rule-inset-junction-start:[10%]", "");
  assertRule("column-rule-inset-junction-end:$inset", "");
  assertRule("row-rule-inset-cap-start:2", "");
  assertRule("row-rule-inset-cap-end:1x", "");
  assertRule("row-rule-inset-junction-start:[-5px]", "");
  assertRule("row-rule-inset-junction-end:$inset", "");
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
  assertRule("rule-x-color:red-800", ".rule-x-color\\:red-800{column-rule-color:var(--color-red-800);}");
  assertRule("rule-x-color:current", ".rule-x-color\\:current{column-rule-color:currentColor;}");
  assertRule("rule-x-color:[red,_blue]", ".rule-x-color\\:\\[red\\,_blue\\]{column-rule-color:red, blue;}");
  assertRule("rule-x-color:$rule", ".rule-x-color\\:\\$rule{column-rule-color:var(--rule);}");
  assertRule("rule-x-color:red-800/50", ".rule-x-color\\:red-800\\/50{column-rule-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  assertRule("column-rule-color:red-800", "");
  assertRule("rule-y-color:blue-800", ".rule-y-color\\:blue-800{row-rule-color:var(--color-blue-800);}");
  assertRule("rule-y-color:[repeat(2,_red,_blue)]", ".rule-y-color\\:\\[repeat\\(2\\,_red\\,_blue\\)\\]{row-rule-color:repeat(2, red, blue);}");
  assertRule("row-rule-color:blue-800", "");

  assertRule("rule-style:solid", ".rule-style\\:solid{rule-style:solid;}");
  assertRule("rule-style:dashed", ".rule-style\\:dashed{rule-style:dashed;}");
  assertRule("rule-style:[solid,_dashed]", ".rule-style\\:\\[solid\\,_dashed\\]{rule-style:solid, dashed;}");
  assertRule("rule-style:$style", ".rule-style\\:\\$style{rule-style:var(--style);}");
  assertRule("rule-style:inherit", ".rule-style\\:inherit{rule-style:inherit;}");
  assertRule("rule-x-style:solid", ".rule-x-style\\:solid{column-rule-style:solid;}");
  assertRule("rule-x-style:dashed", ".rule-x-style\\:dashed{column-rule-style:dashed;}");
  assertRule("rule-x-style:[solid,_dashed]", ".rule-x-style\\:\\[solid\\,_dashed\\]{column-rule-style:solid, dashed;}");
  assertRule("rule-x-style:$style", ".rule-x-style\\:\\$style{column-rule-style:var(--style);}");
  assertRule("rule-x-style:inherit", ".rule-x-style\\:inherit{column-rule-style:inherit;}");
  assertRule("column-rule-style:solid", "");
  assertRule("rule-y-style:dotted", ".rule-y-style\\:dotted{row-rule-style:dotted;}");
  assertRule("rule-y-style:[repeat(auto,_solid,_dashed)]", ".rule-y-style\\:\\[repeat\\(auto\\,_solid\\,_dashed\\)\\]{row-rule-style:repeat(auto, solid, dashed);}");
  assertRule("row-rule-style:dotted", "");

  assertRule("rule-width:thin", ".rule-width\\:thin{rule-width:thin;}");
  assertRule("rule-width:medium", ".rule-width\\:medium{rule-width:medium;}");
  assertRule("rule-width:2", ".rule-width\\:2{rule-width:2px;}");
  assertRule("rule-width:[1px,_2px]", ".rule-width\\:\\[1px\\,_2px\\]{rule-width:1px, 2px;}");
  assertRule("rule-width:$width", ".rule-width\\:\\$width{rule-width:var(--width);}");
  assertRule("rule-width:unset", ".rule-width\\:unset{rule-width:unset;}");
  assertRule("rule-x-width:thin", ".rule-x-width\\:thin{column-rule-width:thin;}");
  assertRule("rule-x-width:medium", ".rule-x-width\\:medium{column-rule-width:medium;}");
  assertRule("rule-x-width:2", ".rule-x-width\\:2{column-rule-width:2px;}");
  assertRule("rule-x-width:[1px,_2px]", ".rule-x-width\\:\\[1px\\,_2px\\]{column-rule-width:1px, 2px;}");
  assertRule("rule-x-width:$width", ".rule-x-width\\:\\$width{column-rule-width:var(--width);}");
  assertRule("rule-x-width:unset", ".rule-x-width\\:unset{column-rule-width:unset;}");
  assertRule("column-rule-width:thin", "");
  assertRule("rule-y-width:thick", ".rule-y-width\\:thick{row-rule-width:thick;}");
  assertRule("rule-y-width:[repeat(2,_1px,_3px)]", ".rule-y-width\\:\\[repeat\\(2\\,_1px\\,_3px\\)\\]{row-rule-width:repeat(2, 1px, 3px);}");
  assertRule("row-rule-width:thick", "");

  assertMerge(["rule-color:red-800", "rule-x-color:blue-800"], "rule-color:red-800 rule-x-color:blue-800");
  assertMerge(["rule-x-color:blue-800", "rule-color:red-800"], "rule-color:red-800");
  assertMerge(["rule-color:red-800", "rule-y-color:blue-800"], "rule-color:red-800 rule-y-color:blue-800");
  assertMerge(["rule-y-color:blue-800", "rule-color:red-800"], "rule-color:red-800");
  assertMerge(["rule-style:solid", "rule-x-style:dashed"], "rule-style:solid rule-x-style:dashed");
  assertMerge(["rule-x-style:dashed", "rule-style:solid"], "rule-style:solid");
  assertMerge(["rule-style:solid", "rule-y-style:dotted"], "rule-style:solid rule-y-style:dotted");
  assertMerge(["rule-y-style:dotted", "rule-style:solid"], "rule-style:solid");
  assertMerge(["rule-width:thin", "rule-x-width:2"], "rule-width:thin rule-x-width:2");
  assertMerge(["rule-x-width:2", "rule-width:thin"], "rule-width:thin");
  assertMerge(["rule-width:thin", "rule-y-width:thick"], "rule-width:thin rule-y-width:thick");
  assertMerge(["rule-y-width:thick", "rule-width:thin"], "rule-width:thin");
  assertMerge(["rule-x-color:red-800", "rule-x-color:blue-800"], "rule-x-color:blue-800");
  assertMerge(["rule-y-color:red-800", "rule-y-color:blue-800"], "rule-y-color:blue-800");
  assertMerge(["rule-x-style:solid", "rule-x-style:dashed"], "rule-x-style:dashed");
  assertMerge(["rule-y-style:solid", "rule-y-style:dotted"], "rule-y-style:dotted");
  assertMerge(["rule-x-width:thin", "rule-x-width:2"], "rule-x-width:2");
  assertMerge(["rule-y-width:thin", "rule-y-width:thick"], "rule-y-width:thick");
  assertMerge(["rule-x-width:thin", "rule-y-width:thick"], "rule-x-width:thin rule-y-width:thick");
});
