import { describe } from "bun:test";
import { assertMerge, assertPrimitives, assertRule, assertUtilities } from "../../tests/testers";

describe("gap", () => {
  assertRule("gap:2", ".gap\\:2{gap:calc(var(--spacing) * 2);}");
  assertRule("gap:1x", ".gap\\:1x{gap:var(--spacing-1x);}");
  assertRule("gap:[2]", ".gap\\:\\[2\\]{gap:2;}");
  // `gap:` documents no fraction form, so a fraction stays unmatched.
  assertRule("gap:1/2", "");
  assertRule("gap:full", "");
  assertRule("gap:[10px]", ".gap\\:\\[10px\\]{gap:10px;}");
  assertRule("gap:[10px_5%]", ".gap\\:\\[10px_5\\%\\]{gap:10px 5%;}");
  assertRule("gap:[-10px]", ".gap\\:\\[-10px\\]{gap:-10px;}");
  assertRule("gap:[10px_5%_2rem]", "");
  assertRule("gap:normal", ".gap\\:normal{gap:normal;}");
  assertRule("gap:$x", ".gap\\:\\$x{gap:var(--x);}");
  assertRule("gap:inherit", ".gap\\:inherit{gap:inherit;}");

  assertMerge(["gap:4", "gap-column:8"], "gap:4 gap-column:8");
  assertMerge(["gap-column:8", "gap:4"], "gap:4");
  assertMerge(["gap:4", "gap-row:8"], "gap:4 gap-row:8");
  assertMerge(["gap-row:8", "gap:4"], "gap:4");
  assertMerge(["gap:4", "gap:8"], "gap:8");
  assertMerge(["gap:4!", "gap-column:8"], "gap:4!");
  assertMerge(["gap-column:8", "gap:4!"], "gap:4!");
  assertMerge(["gap:4@hover", "gap-column:8"], "gap:4@hover gap-column:8");
  assertMerge(["gap-column:8@hover", "gap:4@hover"], "gap:4@hover");
});

describe("gap-column", () => {
  assertRule("gap-column:2", ".gap-column\\:2{column-gap:calc(var(--spacing) * 2);}");
  assertRule("gap-column:1x", ".gap-column\\:1x{column-gap:var(--spacing-1x);}");
  assertRule("gap-column:[10px]", ".gap-column\\:\\[10px\\]{column-gap:10px;}");
  assertRule("gap-column:[10px_20px]", "");
  assertRule("gap-column:normal", ".gap-column\\:normal{column-gap:normal;}");
  assertRule("gap-column:$x", ".gap-column\\:\\$x{column-gap:var(--x);}");
  assertRule("gap-column:inherit", ".gap-column\\:inherit{column-gap:inherit;}");
  assertRule("gap-column:unset", ".gap-column\\:unset{column-gap:unset;}");
  assertRule("column-gap:2", "");

  assertMerge(["gap-column:2", "gap-column:4"], "gap-column:4");
  assertMerge(["gap-column:2", "gap-row:4"], "gap-column:2 gap-row:4");
});

describe("gap-row", () => {
  assertRule("gap-row:4", ".gap-row\\:4{row-gap:calc(var(--spacing) * 4);}");
  assertRule("gap-row:1x", ".gap-row\\:1x{row-gap:var(--spacing-1x);}");
  assertRule("gap-row:[10px]", ".gap-row\\:\\[10px\\]{row-gap:10px;}");
  assertRule("gap-row:[-10px]", ".gap-row\\:\\[-10px\\]{row-gap:-10px;}");
  assertRule("gap-row:normal", ".gap-row\\:normal{row-gap:normal;}");
  assertRule("gap-row:$x", ".gap-row\\:\\$x{row-gap:var(--x);}");
  assertRule("gap-row:inherit", ".gap-row\\:inherit{row-gap:inherit;}");
  assertRule("gap-row:unset", ".gap-row\\:unset{row-gap:unset;}");
  assertRule("row-gap:4", "");

  assertMerge(["gap-row:2", "gap-row:4"], "gap-row:4");
  assertMerge(["gap-row:4", "gap-column:2"], "gap-row:4 gap-column:2");
});

describe("CSS Gaps decoration break controls", () => {
  assertRule("rule-break:normal", ".rule-break\\:normal{rule-break:normal;}");
  assertRule("rule-break:none", ".rule-break\\:none{rule-break:none;}");
  assertRule("rule-break:intersection", ".rule-break\\:intersection{rule-break:intersection;}");
  assertRule("rule-break:$mode", ".rule-break\\:\\$mode{rule-break:var(--mode);}");
  assertRule("rule-break:inherit", ".rule-break\\:inherit{rule-break:inherit;}");
  assertRule("rule-break:through", "");

  assertRule("rule-column-break:normal", ".rule-column-break\\:normal{column-rule-break:normal;}");
  assertRule("rule-column-break:none", ".rule-column-break\\:none{column-rule-break:none;}");
  assertRule("rule-column-break:intersection", ".rule-column-break\\:intersection{column-rule-break:intersection;}");
  assertRule("rule-column-break:$mode", ".rule-column-break\\:\\$mode{column-rule-break:var(--mode);}");
  assertRule("rule-column-break:inherit", ".rule-column-break\\:inherit{column-rule-break:inherit;}");
  assertRule("rule-column-break:through", "");
  assertRule("column-rule-break:normal", "");

  assertRule("rule-row-break:normal", ".rule-row-break\\:normal{row-rule-break:normal;}");
  assertRule("rule-row-break:intersection", ".rule-row-break\\:intersection{row-rule-break:intersection;}");
  assertRule("rule-row-break:$mode", ".rule-row-break\\:\\$mode{row-rule-break:var(--mode);}");
  assertRule("row-rule-break:normal", "");

  assertMerge(["rule-break:normal", "rule-column-break:none"], "rule-break:normal rule-column-break:none");
  assertMerge(["rule-column-break:none", "rule-break:normal"], "rule-break:normal");
  assertMerge(["rule-break:normal", "rule-row-break:intersection"], "rule-break:normal rule-row-break:intersection");
  assertMerge(["rule-row-break:intersection", "rule-break:normal"], "rule-break:normal");
  assertMerge(["rule-column-break:normal", "rule-column-break:none"], "rule-column-break:none");
  assertMerge(["rule-row-break:normal", "rule-row-break:intersection"], "rule-row-break:intersection");
});

describe("CSS Gaps decoration rule shorthands", () => {
  assertPrimitives("rule", "");
  assertUtilities("rule", "");
  assertRule("rule:[2px_solid_red]", ".rule\\:\\[2px_solid_red\\]{rule:2px solid red;}");
  assertRule("rule:$rule", ".rule\\:\\$rule{rule:var(--rule);}");
  assertRule("rule:inherit", ".rule\\:inherit{rule:inherit;}");
  assertRule("rule:2", "");

  assertPrimitives("rule-column", "");
  assertUtilities("rule-column", "");
  assertRule("rule-column:[2px_solid_red]", ".rule-column\\:\\[2px_solid_red\\]{column-rule:2px solid red;}");
  assertRule("rule-column:$rule", ".rule-column\\:\\$rule{column-rule:var(--rule);}");
  assertRule("rule-column:inherit", ".rule-column\\:inherit{column-rule:inherit;}");
  assertRule("rule-column:2", "");
  assertRule("column-rule", "");
  assertRule("column-rule:[2px_solid_red]", "");

  assertPrimitives("rule-row", "");
  assertUtilities("rule-row", "");
  assertRule("rule-row:[thin_dashed_currentColor]", ".rule-row\\:\\[thin_dashed_currentColor\\]{row-rule:thin dashed currentColor;}");
  assertRule("rule-row:$rule", ".rule-row\\:\\$rule{row-rule:var(--rule);}");
  assertRule("rule-row:unset", ".rule-row\\:unset{row-rule:unset;}");
  assertRule("rule-row:2", "");
  assertRule("row-rule", "");
  assertRule("row-rule:[thin_dashed_currentColor]", "");

  assertMerge(["rule:[1px_solid_red]", "rule-column-color:blue-800"], "rule:[1px_solid_red] rule-column-color:blue-800");
  assertMerge(["rule-column-color:blue-800", "rule:[1px_solid_red]"], "rule:[1px_solid_red]");
  assertMerge(["rule:[1px_solid_red]", "rule-row-width:thick"], "rule:[1px_solid_red] rule-row-width:thick");
  assertMerge(["rule-row-width:thick", "rule:[1px_solid_red]"], "rule:[1px_solid_red]");
  assertMerge(["rule-column:[1px_solid_red]", "rule-column:[2px_dashed_blue]"], "rule-column:[2px_dashed_blue]");
  assertMerge(["rule-column:[1px_solid_red]", "rule-column-color:blue-800"], "rule-column:[1px_solid_red] rule-column-color:blue-800");
  assertMerge(["rule-column-color:blue-800", "rule-column:[1px_solid_red]"], "rule-column:[1px_solid_red]");
  assertMerge(["rule-row:[1px_solid_red]", "rule-row-width:thick"], "rule-row:[1px_solid_red] rule-row-width:thick");
  assertMerge(["rule-row-width:thick", "rule-row:[1px_solid_red]"], "rule-row:[1px_solid_red]");
});

describe("CSS Gaps decoration inset shorthands", () => {
  assertRule("rule-inset:2", ".rule-inset\\:2{rule-inset:calc(var(--spacing) * 2);}");
  assertRule("rule-inset:1x", ".rule-inset\\:1x{rule-inset:var(--spacing-1x);}");
  assertRule("rule-inset:[10%]", ".rule-inset\\:\\[10\\%\\]{rule-inset:10%;}");
  assertRule("rule-inset:[2px_4px/6px_8px]", ".rule-inset\\:\\[2px_4px\\/6px_8px\\]{rule-inset:2px 4px/6px 8px;}");
  assertRule("rule-inset:overlap-join", ".rule-inset\\:overlap-join{rule-inset:overlap-join;}");
  assertRule("rule-inset:$inset", ".rule-inset\\:\\$inset{rule-inset:var(--inset);}");
  assertRule("rule-inset:unset", ".rule-inset\\:unset{rule-inset:unset;}");

  assertRule("rule-column-inset:2", ".rule-column-inset\\:2{column-rule-inset:calc(var(--spacing) * 2);}");
  assertRule("rule-column-inset:1x", ".rule-column-inset\\:1x{column-rule-inset:var(--spacing-1x);}");
  assertRule("rule-column-inset:[10%]", ".rule-column-inset\\:\\[10\\%\\]{column-rule-inset:10%;}");
  assertRule("rule-column-inset:[2px_4px/6px_8px]", ".rule-column-inset\\:\\[2px_4px\\/6px_8px\\]{column-rule-inset:2px 4px/6px 8px;}");
  assertRule("rule-column-inset:overlap-join", ".rule-column-inset\\:overlap-join{column-rule-inset:overlap-join;}");
  assertRule("rule-column-inset:$inset", ".rule-column-inset\\:\\$inset{column-rule-inset:var(--inset);}");
  assertRule("rule-column-inset:unset", ".rule-column-inset\\:unset{column-rule-inset:unset;}");
  assertRule("column-rule-inset:2", "");

  assertRule("rule-row-inset:2", ".rule-row-inset\\:2{row-rule-inset:calc(var(--spacing) * 2);}");
  assertRule("rule-row-inset:[-5px]", ".rule-row-inset\\:\\[-5px\\]{row-rule-inset:-5px;}");
  assertRule("rule-row-inset:[2px_4px/6px_8px]", ".rule-row-inset\\:\\[2px_4px\\/6px_8px\\]{row-rule-inset:2px 4px/6px 8px;}");
  assertRule("rule-row-inset:overlap-join", ".rule-row-inset\\:overlap-join{row-rule-inset:overlap-join;}");
  assertRule("rule-row-inset:$inset", ".rule-row-inset\\:\\$inset{row-rule-inset:var(--inset);}");
  assertRule("row-rule-inset:2", "");

  assertMerge(["rule-inset:1", "rule-column-inset:2"], "rule-inset:1 rule-column-inset:2");
  assertMerge(["rule-column-inset:2", "rule-inset:1"], "rule-inset:1");
  assertMerge(["rule-inset:1", "rule-row-inset:2"], "rule-inset:1 rule-row-inset:2");
  assertMerge(["rule-row-inset:2", "rule-inset:1"], "rule-inset:1");
  assertMerge(["rule-column-inset:1", "rule-column-inset:2"], "rule-column-inset:2");
  assertMerge(["rule-row-inset:1", "rule-row-inset:2"], "rule-row-inset:2");
});

describe("CSS Gaps decoration visibility items", () => {
  assertRule("rule-vis:normal", ".rule-vis\\:normal{rule-visibility-items:normal;}");
  assertRule("rule-vis:all", ".rule-vis\\:all{rule-visibility-items:all;}");
  assertRule("rule-vis:around", ".rule-vis\\:around{rule-visibility-items:around;}");
  assertRule("rule-vis:between", ".rule-vis\\:between{rule-visibility-items:between;}");
  assertRule("rule-vis:$visibility", ".rule-vis\\:\\$visibility{rule-visibility-items:var(--visibility);}");
  assertRule("rule-vis:inherit", ".rule-vis\\:inherit{rule-visibility-items:inherit;}");
  assertRule("rule-vis:visible", "");
  assertRule("rule-visibility-items:normal", "");

  assertRule("rule-column-vis:normal", ".rule-column-vis\\:normal{column-rule-visibility-items:normal;}");
  assertRule("rule-column-vis:all", ".rule-column-vis\\:all{column-rule-visibility-items:all;}");
  assertRule("rule-column-vis:around", ".rule-column-vis\\:around{column-rule-visibility-items:around;}");
  assertRule("rule-column-vis:between", ".rule-column-vis\\:between{column-rule-visibility-items:between;}");
  assertRule("rule-column-vis:$visibility", ".rule-column-vis\\:\\$visibility{column-rule-visibility-items:var(--visibility);}");
  assertRule("rule-column-vis:inherit", ".rule-column-vis\\:inherit{column-rule-visibility-items:inherit;}");
  assertRule("rule-column-vis:visible", "");
  assertRule("rule-column-visibility-items:normal", "");
  assertRule("column-rule-visibility-items:normal", "");

  assertRule("rule-row-vis:between", ".rule-row-vis\\:between{row-rule-visibility-items:between;}");
  assertRule("rule-row-vis:$visibility", ".rule-row-vis\\:\\$visibility{row-rule-visibility-items:var(--visibility);}");
  assertRule("rule-row-visibility-items:between", "");
  assertRule("row-rule-visibility-items:between", "");

  assertMerge(["rule-vis:all", "rule-column-vis:between"], "rule-vis:all rule-column-vis:between");
  assertMerge(["rule-column-vis:between", "rule-vis:all"], "rule-vis:all");
  assertMerge(["rule-vis:all", "rule-row-vis:between"], "rule-vis:all rule-row-vis:between");
  assertMerge(["rule-row-vis:between", "rule-vis:all"], "rule-vis:all");
  assertMerge(["rule-column-vis:all", "rule-column-vis:between"], "rule-column-vis:between");
  assertMerge(["rule-row-vis:all", "rule-row-vis:between"], "rule-row-vis:between");
});

describe("CSS Gaps decoration inset endpoint controls", () => {
  assertRule("rule-inset-cap:2", ".rule-inset-cap\\:2{rule-inset-cap:calc(var(--spacing) * 2);}");
  assertRule("rule-column-inset-cap:[2px_4px]", ".rule-column-inset-cap\\:\\[2px_4px\\]{column-rule-inset-cap:2px 4px;}");
  assertRule("rule-row-inset-cap:$inset", ".rule-row-inset-cap\\:\\$inset{row-rule-inset-cap:var(--inset);}");
  assertRule("rule-inset-junction:2", ".rule-inset-junction\\:2{rule-inset-junction:calc(var(--spacing) * 2);}");
  assertRule("rule-column-inset-junction:[2px_4px]", ".rule-column-inset-junction\\:\\[2px_4px\\]{column-rule-inset-junction:2px 4px;}");
  assertRule("rule-row-inset-junction:$inset", ".rule-row-inset-junction\\:\\$inset{row-rule-inset-junction:var(--inset);}");
  assertRule("rule-inset-start:2", ".rule-inset-start\\:2{rule-inset-start:calc(var(--spacing) * 2);}");
  assertRule("rule-column-inset-start:[2px]", ".rule-column-inset-start\\:\\[2px\\]{column-rule-inset-start:2px;}");
  assertRule("rule-inset-start:[calc(1px_+_2px)]", ".rule-inset-start\\:\\[calc\\(1px_\\+_2px\\)\\]{rule-inset-start:calc(1px + 2px);}");
  assertRule("rule-column-inset-start:[2px_4px]", "");
  assertRule("rule-row-inset-start:$inset", ".rule-row-inset-start\\:\\$inset{row-rule-inset-start:var(--inset);}");
  assertRule("rule-inset-end:2", ".rule-inset-end\\:2{rule-inset-end:calc(var(--spacing) * 2);}");
  assertRule("rule-column-inset-end:[2px]", ".rule-column-inset-end\\:\\[2px\\]{column-rule-inset-end:2px;}");
  assertRule("rule-row-inset-end:$inset", ".rule-row-inset-end\\:\\$inset{row-rule-inset-end:var(--inset);}");
  assertRule("rule-column-inset-cap-start:2", "");
  assertRule("rule-row-inset-cap-start:[-5px]", "");
  assertRule("rule-column-inset-cap-end:2", "");
  assertRule("rule-row-inset-cap-end:[10%]", "");
  assertRule("rule-column-inset-junction-start:2", "");
  assertRule("rule-row-inset-junction-start:[-5px]", "");
  assertRule("rule-column-inset-junction-end:2", "");
  assertRule("rule-row-inset-junction-end:[10%]", "");
  assertRule("rule-column-inset-jun-start:2", "");
  assertRule("rule-row-inset-jun-start:[-5px]", "");
  assertRule("rule-column-inset-jun-end:2", "");
  assertRule("rule-row-inset-jun-end:[10%]", "");
  assertRule("rule-inset-jun:2", "");
  assertRule("column-rule-inset-junction-start:[10%]", "");

  assertMerge(["rule-inset:1", "rule-inset-cap:2"], "rule-inset:1 rule-inset-cap:2");
  assertMerge(["rule-inset-cap:2", "rule-inset:1"], "rule-inset:1");
  assertMerge(["rule-inset:1", "rule-inset-junction:2"], "rule-inset:1 rule-inset-junction:2");
  assertMerge(["rule-inset-junction:2", "rule-inset:1"], "rule-inset:1");
  assertMerge(["rule-inset:1", "rule-inset-start:2"], "rule-inset:1 rule-inset-start:2");
  assertMerge(["rule-inset-start:2", "rule-inset:1"], "rule-inset:1");
  assertMerge(["rule-inset:1", "rule-inset-end:2"], "rule-inset:1 rule-inset-end:2");
  assertMerge(["rule-inset-end:2", "rule-inset:1"], "rule-inset:1");

  assertMerge(["rule-column-inset:1", "rule-column-inset-cap:2"], "rule-column-inset:1 rule-column-inset-cap:2");
  assertMerge(["rule-column-inset-cap:2", "rule-column-inset:1"], "rule-column-inset:1");
  assertMerge(["rule-row-inset:1", "rule-row-inset-start:2"], "rule-row-inset:1 rule-row-inset-start:2");
  assertMerge(["rule-row-inset-start:2", "rule-row-inset:1"], "rule-row-inset:1");

  assertMerge(["rule-inset-cap:1", "rule-column-inset-cap:2"], "rule-inset-cap:1 rule-column-inset-cap:2");
  assertMerge(["rule-column-inset-cap:2", "rule-inset-cap:1"], "rule-inset-cap:1");
  assertMerge(["rule-inset-start:1", "rule-row-inset-start:2"], "rule-inset-start:1 rule-row-inset-start:2");
  assertMerge(["rule-row-inset-start:2", "rule-inset-start:1"], "rule-inset-start:1");

  assertMerge(["rule-inset-cap:1", "rule-inset-start:2"], "rule-inset-cap:1 rule-inset-start:2");
  assertMerge(["rule-inset-start:2", "rule-inset-cap:1"], "rule-inset-start:2 rule-inset-cap:1");
  assertMerge(["rule-inset-cap:1", "rule-inset-junction:2"], "rule-inset-cap:1 rule-inset-junction:2");
  assertMerge(["rule-inset-start:1", "rule-inset-end:2"], "rule-inset-start:1 rule-inset-end:2");
  assertMerge(["rule-column-inset-cap:1", "rule-row-inset-cap:2"], "rule-column-inset-cap:1 rule-row-inset-cap:2");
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
  assertRule("rule-column-color:red-800", ".rule-column-color\\:red-800{column-rule-color:var(--color-red-800);}");
  assertRule("rule-column-color:current", ".rule-column-color\\:current{column-rule-color:currentColor;}");
  assertRule("rule-column-color:[red,_blue]", ".rule-column-color\\:\\[red\\,_blue\\]{column-rule-color:red, blue;}");
  assertRule("rule-column-color:$rule", ".rule-column-color\\:\\$rule{column-rule-color:var(--rule);}");
  assertRule("rule-column-color:red-800/50", ".rule-column-color\\:red-800\\/50{column-rule-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  assertRule("column-rule-color:red-800", "");
  assertRule("rule-row-color:blue-800", ".rule-row-color\\:blue-800{row-rule-color:var(--color-blue-800);}");
  assertRule("rule-row-color:[repeat(2,_red,_blue)]", ".rule-row-color\\:\\[repeat\\(2\\,_red\\,_blue\\)\\]{row-rule-color:repeat(2, red, blue);}");
  assertRule("row-rule-color:blue-800", "");

  assertRule("rule-style:solid", ".rule-style\\:solid{rule-style:solid;}");
  assertRule("rule-style:dashed", ".rule-style\\:dashed{rule-style:dashed;}");
  assertRule("rule-style:[solid,_dashed]", ".rule-style\\:\\[solid\\,_dashed\\]{rule-style:solid, dashed;}");
  assertRule("rule-style:$style", ".rule-style\\:\\$style{rule-style:var(--style);}");
  assertRule("rule-style:inherit", ".rule-style\\:inherit{rule-style:inherit;}");
  assertRule("rule-column-style:solid", ".rule-column-style\\:solid{column-rule-style:solid;}");
  assertRule("rule-column-style:dashed", ".rule-column-style\\:dashed{column-rule-style:dashed;}");
  assertRule("rule-column-style:[solid,_dashed]", ".rule-column-style\\:\\[solid\\,_dashed\\]{column-rule-style:solid, dashed;}");
  assertRule("rule-column-style:$style", ".rule-column-style\\:\\$style{column-rule-style:var(--style);}");
  assertRule("rule-column-style:inherit", ".rule-column-style\\:inherit{column-rule-style:inherit;}");
  assertRule("column-rule-style:solid", "");
  assertRule("rule-row-style:dotted", ".rule-row-style\\:dotted{row-rule-style:dotted;}");
  assertRule("rule-row-style:[repeat(auto,_solid,_dashed)]", ".rule-row-style\\:\\[repeat\\(auto\\,_solid\\,_dashed\\)\\]{row-rule-style:repeat(auto, solid, dashed);}");
  assertRule("row-rule-style:dotted", "");

  assertRule("rule-width:thin", ".rule-width\\:thin{rule-width:thin;}");
  assertRule("rule-width:medium", ".rule-width\\:medium{rule-width:medium;}");
  assertRule("rule-width:2", ".rule-width\\:2{rule-width:2px;}");
  // Spacing theme keys resolve like border-width.
  assertRule("rule-width:1x", ".rule-width\\:1x{rule-width:var(--spacing-1x);}");
  assertRule("rule-column-width:1x", ".rule-column-width\\:1x{column-rule-width:var(--spacing-1x);}");
  assertRule("rule-width:10%", "");
  assertRule("rule-width:[10%]", ".rule-width\\:\\[10\\%\\]{rule-width:10%;}");
  assertRule("rule-width:[1px,_2px]", ".rule-width\\:\\[1px\\,_2px\\]{rule-width:1px, 2px;}");
  assertRule("rule-width:$width", ".rule-width\\:\\$width{rule-width:var(--width);}");
  assertRule("rule-width:unset", ".rule-width\\:unset{rule-width:unset;}");
  assertRule("rule-column-width:thin", ".rule-column-width\\:thin{column-rule-width:thin;}");
  assertRule("rule-column-width:medium", ".rule-column-width\\:medium{column-rule-width:medium;}");
  assertRule("rule-column-width:2", ".rule-column-width\\:2{column-rule-width:2px;}");
  assertRule("rule-column-width:[1px,_2px]", ".rule-column-width\\:\\[1px\\,_2px\\]{column-rule-width:1px, 2px;}");
  assertRule("rule-column-width:$width", ".rule-column-width\\:\\$width{column-rule-width:var(--width);}");
  assertRule("rule-column-width:unset", ".rule-column-width\\:unset{column-rule-width:unset;}");
  assertRule("column-rule-width:thin", "");
  assertRule("rule-row-width:thick", ".rule-row-width\\:thick{row-rule-width:thick;}");
  assertRule("rule-row-width:[repeat(2,_1px,_3px)]", ".rule-row-width\\:\\[repeat\\(2\\,_1px\\,_3px\\)\\]{row-rule-width:repeat(2, 1px, 3px);}");
  assertRule("row-rule-width:thick", "");

  // Bare `<line-width>` values are nonnegative lengths; brackets remain a raw escape hatch.
  assertRule("rule-width:-2", "");
  assertRule("rule-width:-2px", "");
  assertRule("rule-width:[-2px]", ".rule-width\\:\\[-2px\\]{rule-width:-2px;}");
  assertRule("rule-width:[1px,_-2px]", ".rule-width\\:\\[1px\\,_-2px\\]{rule-width:1px, -2px;}");
  assertRule("rule-column-width:-2", "");
  assertRule("rule-column-width:-2px", "");
  assertRule("rule-column-width:[-2px]", ".rule-column-width\\:\\[-2px\\]{column-rule-width:-2px;}");
  assertRule("rule-column-width:[1px,_-2px]", ".rule-column-width\\:\\[1px\\,_-2px\\]{column-rule-width:1px, -2px;}");
  assertRule("rule-row-width:-2", "");
  assertRule("rule-row-width:-2px", "");
  assertRule("rule-row-width:[-2px]", ".rule-row-width\\:\\[-2px\\]{row-rule-width:-2px;}");
  assertRule("rule-row-width:[1px,_-2px]", ".rule-row-width\\:\\[1px\\,_-2px\\]{row-rule-width:1px, -2px;}");

  assertMerge(["rule-color:red-800", "rule-column-color:blue-800"], "rule-color:red-800 rule-column-color:blue-800");
  assertMerge(["rule-column-color:blue-800", "rule-color:red-800"], "rule-color:red-800");
  assertMerge(["rule-color:red-800", "rule-row-color:blue-800"], "rule-color:red-800 rule-row-color:blue-800");
  assertMerge(["rule-row-color:blue-800", "rule-color:red-800"], "rule-color:red-800");
  assertMerge(["rule-style:solid", "rule-column-style:dashed"], "rule-style:solid rule-column-style:dashed");
  assertMerge(["rule-column-style:dashed", "rule-style:solid"], "rule-style:solid");
  assertMerge(["rule-style:solid", "rule-row-style:dotted"], "rule-style:solid rule-row-style:dotted");
  assertMerge(["rule-row-style:dotted", "rule-style:solid"], "rule-style:solid");
  assertMerge(["rule-width:thin", "rule-column-width:2"], "rule-width:thin rule-column-width:2");
  assertMerge(["rule-column-width:2", "rule-width:thin"], "rule-width:thin");
  assertMerge(["rule-width:thin", "rule-row-width:thick"], "rule-width:thin rule-row-width:thick");
  assertMerge(["rule-row-width:thick", "rule-width:thin"], "rule-width:thin");
  assertMerge(["rule-column-color:red-800", "rule-column-color:blue-800"], "rule-column-color:blue-800");
  assertMerge(["rule-row-color:red-800", "rule-row-color:blue-800"], "rule-row-color:blue-800");
  assertMerge(["rule-column-style:solid", "rule-column-style:dashed"], "rule-column-style:dashed");
  assertMerge(["rule-row-style:solid", "rule-row-style:dotted"], "rule-row-style:dotted");
  assertMerge(["rule-column-width:thin", "rule-column-width:2"], "rule-column-width:2");
  assertMerge(["rule-row-width:thin", "rule-row-width:thick"], "rule-row-width:thick");
  assertMerge(["rule-column-width:thin", "rule-row-width:thick"], "rule-column-width:thin rule-row-width:thick");
});

describe("removed gap and rule x/y spellings", () => {
  assertRule("gap-x:2", "");
  assertRule("gap-a:2", "");
  assertRule("rule-x", "");
  assertRule("rule-y-width:thick", "");
  assertRule("rule-c-width:2", "");
});
