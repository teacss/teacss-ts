import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("outline (--T-outline-style mechanism, no value overload — v00.01)", () => {
  assertRule("outline", ".outline{outline-width:1px;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline:[2px_solid_red]", ".outline\\:\\[2px_solid_red\\]{outline:2px solid red;}");
  assertRule("outline:$x", ".outline\\:\\$x{outline:var(--x);}");
  assertRule("outline:inherit", ".outline\\:inherit{outline:inherit;}");
  assertRule("outline:2", "");

  assertMerge(["outline:[1px_solid_red]", "outline-width:2"], "outline:[1px_solid_red] outline-width:2");
  assertMerge(["outline-width:2", "outline:[1px_solid_red]"], "outline:[1px_solid_red]");
  assertMerge(["outline", "outline-width:2"], "outline-width:2");
  assertMerge(["outline-width:2", "outline"], "outline");
  assertMerge(["outline:[1px_solid_red]!", "outline-color:red-800"], "outline:[1px_solid_red]!");
  assertMerge(["outline-color:red-800@hover", "outline:[1px_solid_red]@hover"], "outline:[1px_solid_red]@hover");
});

describe("outline-width / -offset / -color / -style longhands (--T-outline-style)", () => {
  assertRule("outline-width:2", ".outline-width\\:2{outline-width:2px;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:thin", ".outline-width\\:thin{outline-width:thin;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:[3px]", ".outline-width\\:\\[3px\\]{outline-width:3px;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:$x", ".outline-width\\:\\$x{outline-width:var(--x);outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:inherit", ".outline-width\\:inherit{outline-width:inherit;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-offset:2", ".outline-offset\\:2{outline-offset:2px;}");
  assertRule("outline-offset:[2px]", ".outline-offset\\:\\[2px\\]{outline-offset:2px;}");
  assertRule("outline-color:red-800", ".outline-color\\:red-800{outline-color:var(--color-red-800);}");
  assertRule("outline-color:current", ".outline-color\\:current{outline-color:currentColor;}");
  assertRule("outline-color:invert", ".outline-color\\:invert{outline-color:invert;}");
  assertRule("outline-style:dashed", ".outline-style\\:dashed{--T-outline-style:dashed;outline-style:dashed;}");
  assertRule("outline-style:auto", ".outline-style\\:auto{--T-outline-style:auto;outline-style:auto;}");
  assertRule("outline-style:[dashed]", ".outline-style\\:\\[dashed\\]{--T-outline-style:dashed;outline-style:dashed;}");
  assertRule("outline-style:$x", ".outline-style\\:\\$x{--T-outline-style:var(--x);outline-style:var(--x);}");
  assertRule("outline-style:inherit", ".outline-style\\:inherit{--T-outline-style:inherit;outline-style:inherit;}");
  assertRule("outline-style:hidden", "");

  assertMerge(["outline-width:1", "outline-width:2"], "outline-width:2");
  assertMerge(["outline-style:solid", "outline-style:dashed"], "outline-style:dashed");
  assertMerge(["outline-color:red-800", "outline-color:blue-800"], "outline-color:blue-800");
  assertMerge(["outline-width:1!", "outline-width:2"], "outline-width:1!");
  assertMerge(["outline-style:solid@hover", "outline-style:dashed"], "outline-style:solid@hover outline-style:dashed");
});
