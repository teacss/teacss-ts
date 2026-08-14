import { describe } from "bun:test";
import { assertMerge, assertPrimitives, assertRule, assertUtilities } from "../../tests/testers";

describe("outline", () => {
  assertPrimitives("outline", "");
  assertUtilities("outline", "");
  assertRule("outline:[2px_solid_red]", ".outline\\:\\[2px_solid_red\\]{outline:2px solid red;}");
  assertRule("outline:$x", ".outline\\:\\$x{outline:var(--x);}");
  assertRule("outline:inherit", ".outline\\:inherit{outline:inherit;}");
  assertRule("outline:2", "");

  assertMerge(["outline:[1px_solid_red]", "outline-width:2"], "outline:[1px_solid_red] outline-width:2");
  assertMerge(["outline-width:2", "outline:[1px_solid_red]"], "outline:[1px_solid_red]");
  assertMerge(["outline:[1px_solid_red]!", "outline-color:red-800"], "outline:[1px_solid_red]!");
  assertMerge(["outline-color:red-800@hover", "outline:[1px_solid_red]@hover"], "outline:[1px_solid_red]@hover");
});

describe("outline-width / -offset / -color / -style longhands", () => {
  assertRule("outline-width:1", ".outline-width\\:1{outline-width:1px;}");
  assertRule("outline-width:px", "");
  assertRule("outline-width:2", ".outline-width\\:2{outline-width:2px;}");
  // Spacing theme keys resolve like border-width.
  assertRule("outline-width:1x", ".outline-width\\:1x{outline-width:var(--spacing-1x);}");
  assertRule("outline-width:thin", ".outline-width\\:thin{outline-width:thin;}");
  assertRule("outline-width:[3px]", ".outline-width\\:\\[3px\\]{outline-width:3px;}");
  assertRule("outline-width:$x", ".outline-width\\:\\$x{outline-width:var(--x);}");
  assertRule("outline-width:inherit", ".outline-width\\:inherit{outline-width:inherit;}");
  assertRule("outline-width:-1", "");
  assertRule("outline-width:2rpx", "");
  assertRule("outline-width:[-1px]", ".outline-width\\:\\[-1px\\]{outline-width:-1px;}");
  assertRule("outline-width:[thin]", ".outline-width\\:\\[thin\\]{outline-width:thin;}");
  assertRule("outline-width:[1px_2px]", "");
  assertRule("outline-offset:1", ".outline-offset\\:1{outline-offset:1px;}");
  assertRule("outline-offset:px", "");
  assertRule("outline-offset:2", ".outline-offset\\:2{outline-offset:2px;}");
  assertRule("outline-offset:10%", "");
  assertRule("outline-offset:[2px]", ".outline-offset\\:\\[2px\\]{outline-offset:2px;}");
  assertRule("outline-offset:[10%]", ".outline-offset\\:\\[10\\%\\]{outline-offset:10%;}");
  // outline-offset is a single-value property.
  assertRule("outline-offset:[1px_2px]", "");
  assertRule("outline-color:red-800", ".outline-color\\:red-800{outline-color:var(--color-red-800);}");
  assertRule("outline-color:current", ".outline-color\\:current{outline-color:currentColor;}");
  // CSS UI 4 removed `invert` for lack of implementations; `auto` replaced it.
  assertRule("outline-color:invert", "");
  assertRule("outline-color:auto", ".outline-color\\:auto{outline-color:auto;}");
  assertRule("outline-style:dashed", ".outline-style\\:dashed{outline-style:dashed;}");
  assertRule("outline-style:auto", ".outline-style\\:auto{outline-style:auto;}");
  assertRule("outline-style:[dashed]", ".outline-style\\:\\[dashed\\]{outline-style:dashed;}");
  assertRule("outline-style:$x", ".outline-style\\:\\$x{outline-style:var(--x);}");
  assertRule("outline-style:inherit", ".outline-style\\:inherit{outline-style:inherit;}");
  assertRule("outline-style:hidden", "");

  assertMerge(["outline-width:1", "outline-width:2"], "outline-width:2");
  assertMerge(["outline-style:solid", "outline-style:dashed"], "outline-style:dashed");
  assertMerge(["outline-color:red-800", "outline-color:blue-800"], "outline-color:blue-800");
  assertMerge(["outline-width:1!", "outline-width:2"], "outline-width:1!");
  assertMerge(["outline-style:solid@hover", "outline-style:dashed"], "outline-style:solid@hover outline-style:dashed");
});
