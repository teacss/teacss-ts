import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("border bare width (1px) — full + directional", () => {
  // bare → 1px all sides; directional (physical + logical)
  assertRule("border", ".border{border-width:1px;}");
  // `b` / `b-*` is NOT a border abbrev (too ambiguous) → nothing
  assertRule("b", "");
  assertRule("b-y:2", "");
  assertRule("border-x", ".border-x{border-inline-width:1px;}");
  assertRule("border-y", ".border-y{border-block-width:1px;}");
  assertRule("border-t", ".border-t{border-top-width:1px;}");
  assertRule("border-r", ".border-r{border-right-width:1px;}");
  assertRule("border-b", ".border-b{border-bottom-width:1px;}");
  assertRule("border-l", ".border-l{border-left-width:1px;}");
  assertRule("border-s", ".border-s{border-inline-start-width:1px;}");
  assertRule("border-e", ".border-e{border-inline-end-width:1px;}");
});

describe("border: overloaded shorthand (width / style / color, definite only)", () => {
  // definite width: bare number → px, spacing scale
  assertRule("border:2", ".border\\:2{border-width:2px;}");
  assertRule("border:1x", ".border\\:1x{border-width:var(--spacing-1x);}");
  // definite style keyword → border-style
  assertRule("border:solid", ".border\\:solid{border-style:solid;}");
  assertRule("border:dashed", ".border\\:dashed{border-style:dashed;}");
  assertRule("border:dotted", ".border\\:dotted{border-style:dotted;}");
  assertRule("border:double", ".border\\:double{border-style:double;}");
  assertRule("border:none", ".border\\:none{border-style:none;}");
  // definite color → border-color
  assertRule("border:red", ".border\\:red{border-color:red;}");
  assertRule("border:red-09", ".border\\:red-09{border-color:var(--color-red-09);}");
  assertRule("border:#abc", ".border\\:\\#abc{border-color:#abc;}");
  assertRule("border:current", ".border\\:current{border-color:currentColor;}");
  assertRule("border:transparent", ".border\\:transparent{border-color:transparent;}");
  // ambiguous (width vs color vs style) → nothing; use the explicit prefixes
  assertRule("border:[3px]", "");
  assertRule("border:$x", "");
  assertRule("border:inherit", "");
});

describe("border-width: explicit width escape (full + directional)", () => {
  assertRule("border-width:2", ".border-width\\:2{border-width:2px;}");
  assertRule("border-width:1x", ".border-width\\:1x{border-width:var(--spacing-1x);}");
  assertRule("border-width:[3px]", ".border-width\\:\\[3px\\]{border-width:3px;}");
  assertRule("border-width:$x", ".border-width\\:\\$x{border-width:var(--x);}");
  assertRule("border-width:inherit", ".border-width\\:inherit{border-width:inherit;}");
  // directional explicit escapes — border-{dir}-width: (accept $var/[…]/global)
  assertRule("border-t-width:2", ".border-t-width\\:2{border-top-width:2px;}");
  assertRule("border-t-width:$x", ".border-t-width\\:\\$x{border-top-width:var(--x);}");
  assertRule("border-x-width:[2px]", ".border-x-width\\:\\[2px\\]{border-inline-width:2px;}");
  assertRule("border-s-width:1x", ".border-s-width\\:1x{border-inline-start-width:var(--spacing-1x);}");
});

describe("border-<dir>: overloaded directional shorthand (mirrors border:)", () => {
  // definite width
  assertRule("border-t:2", ".border-t\\:2{border-top-width:2px;}");
  assertRule("border-y:2", ".border-y\\:2{border-block-width:2px;}");
  assertRule("border-s:2", ".border-s\\:2{border-inline-start-width:2px;}");
  // definite style → border-{dir}-style
  assertRule("border-t:solid", ".border-t\\:solid{border-top-style:solid;}");
  assertRule("border-x:dashed", ".border-x\\:dashed{border-inline-style:dashed;}");
  // definite color → border-{dir}-color
  assertRule("border-t:red", ".border-t\\:red{border-top-color:red;}");
  assertRule("border-b:red-09", ".border-b\\:red-09{border-bottom-color:var(--color-red-09);}");
  assertRule("border-l:#abc", ".border-l\\:\\#abc{border-left-color:#abc;}");
  // ambiguous → nothing (use border-{dir}-width|color|style:)
  assertRule("border-t:$x", "");
  assertRule("border-x:[2px]", "");
  assertRule("border-t:inherit", "");
});

describe("border-color (full + directional, full color grammar)", () => {
  assertRule("border-color:red-09", ".border-color\\:red-09{border-color:var(--color-red-09);}");
  assertRule("border-color:red", ".border-color\\:red{border-color:red;}");
  assertRule("border-color:current", ".border-color\\:current{border-color:currentColor;}");
  assertRule("border-color:[#abc]", ".border-color\\:\\[\\#abc\\]{border-color:#abc;}");
  assertRule("border-color:$x", ".border-color\\:\\$x{border-color:var(--x);}");
  assertRule("border-color:red-09/50", ".border-color\\:red-09\\/50{border-color:color-mix(in oklab, var(--color-red-09) 50%, transparent);}");
  // directional
  assertRule("border-t-color:blue-09", ".border-t-color\\:blue-09{border-top-color:var(--color-blue-09);}");
  assertRule("border-x-color:blue", ".border-x-color\\:blue{border-inline-color:blue;}");
});

describe("border-style", () => {
  assertRule("border-style:solid", ".border-style\\:solid{border-style:solid;}");
  assertRule("border-style:dashed", ".border-style\\:dashed{border-style:dashed;}");
  assertRule("border-style:dotted", ".border-style\\:dotted{border-style:dotted;}");
  assertRule("border-style:double", ".border-style\\:double{border-style:double;}");
  assertRule("border-style:none", ".border-style\\:none{border-style:none;}");
  assertRule("border-style:[dotted]", ".border-style\\:\\[dotted\\]{border-style:dotted;}");
  assertRule("border-style:$x", ".border-style\\:\\$x{border-style:var(--x);}");
  assertRule("border-style:inherit", ".border-style\\:inherit{border-style:inherit;}");
  // directional explicit escape — border-{dir}-style:
  assertRule("border-t-style:dashed", ".border-t-style\\:dashed{border-top-style:dashed;}");
  assertRule("border-x-style:$x", ".border-x-style\\:\\$x{border-inline-style:var(--x);}");
});

describe("border-radius (rounded / rd)", () => {
  // bare default + radius scale (1x–9x) + full/none + corners (physical + logical) + arbitrary/$var/fraction/global
  assertRule("rounded", ".rounded{border-radius:0.25rem;}");
  assertRule("rd", ".rd{border-radius:0.25rem;}");
  assertRule("rounded:3x", ".rounded\\:3x{border-radius:var(--radius-3x);}");
  assertRule("rounded:full", ".rounded\\:full{border-radius:calc(infinity * 1px);}");
  assertRule("rounded:none", ".rounded\\:none{border-radius:0px;}");
  assertRule("rounded-t:2x", ".rounded-t\\:2x{border-top-left-radius:var(--radius-2x);border-top-right-radius:var(--radius-2x);}");
  assertRule("rounded-r:2x", ".rounded-r\\:2x{border-top-right-radius:var(--radius-2x);border-bottom-right-radius:var(--radius-2x);}");
  assertRule("rounded-tl:1x", ".rounded-tl\\:1x{border-top-left-radius:var(--radius-1x);}");
  assertRule("rounded-br:1x", ".rounded-br\\:1x{border-bottom-right-radius:var(--radius-1x);}");
  assertRule("rounded:[10px]", ".rounded\\:\\[10px\\]{border-radius:10px;}");
  assertRule("rounded:$x", ".rounded\\:\\$x{border-radius:var(--x);}");
  assertRule("rounded:1/2", ".rounded\\:1\\/2{border-radius:50%;}");
  assertRule("rounded:inherit", ".rounded\\:inherit{border-radius:inherit;}");
});

describe("outline (width / offset / color / style)", () => {
  // outline-width: full + `outline:` width shorthand; bare → px, arbitrary, $var, global
  assertRule("outline:2", ".outline\\:2{outline-width:2px;}");
  assertRule("outline-width:2", ".outline-width\\:2{outline-width:2px;}");
  assertRule("outline:$x", ".outline\\:\\$x{outline-width:var(--x);}");
  assertRule("outline-width:[3px]", ".outline-width\\:\\[3px\\]{outline-width:3px;}");
  // outline-offset
  assertRule("outline-offset:2", ".outline-offset\\:2{outline-offset:2px;}");
  assertRule("outline-offset:[2px]", ".outline-offset\\:\\[2px\\]{outline-offset:2px;}");
  // outline-color: full color grammar
  assertRule("outline-color:red-09", ".outline-color\\:red-09{outline-color:var(--color-red-09);}");
  assertRule("outline-color:current", ".outline-color\\:current{outline-color:currentColor;}");
  assertRule("outline-color:$x", ".outline-color\\:\\$x{outline-color:var(--x);}");
  // outline-style: enums + arbitrary / $var / global
  assertRule("outline-style:solid", ".outline-style\\:solid{outline-style:solid;}");
  assertRule("outline-style:dashed", ".outline-style\\:dashed{outline-style:dashed;}");
  assertRule("outline-style:[dashed]", ".outline-style\\:\\[dashed\\]{outline-style:dashed;}");
  assertRule("outline-style:$x", ".outline-style\\:\\$x{outline-style:var(--x);}");
  assertRule("outline-style:inherit", ".outline-style\\:inherit{outline-style:inherit;}");
});

describe("divide (x / y / color / style — child borders)", () => {
  // bare divide-x / divide-y → 1px between children; `:<width>` (bare→px, arbitrary, $var)
  assertRule("divide-x", ":where(.divide-x>:not(:last-child)){border-left-width:1px;border-right-width:1px;}");
  assertRule("divide-y", ":where(.divide-y>:not(:last-child)){border-top-width:1px;border-bottom-width:1px;}");
  assertRule("divide-x:2", ":where(.divide-x\\:2>:not(:last-child)){border-left-width:2px;border-right-width:2px;}");
  assertRule("divide-y:1", ":where(.divide-y\\:1>:not(:last-child)){border-top-width:1px;border-bottom-width:1px;}");
  assertRule("divide-y:0", ":where(.divide-y\\:0>:not(:last-child)){border-top-width:0px;border-bottom-width:0px;}");
  assertRule("divide-x:[3px]", ":where(.divide-x\\:\\[3px\\]>:not(:last-child)){border-left-width:3px;border-right-width:3px;}");
  assertRule("divide-x:$x", ":where(.divide-x\\:\\$x>:not(:last-child)){border-left-width:var(--x);border-right-width:var(--x);}");
  // divide-color: full color grammar; divide-style: enums
  assertRule("divide-color:red-09", ":where(.divide-color\\:red-09>:not(:last-child)){border-color:var(--color-red-09);}");
  assertRule("divide-color:current", ":where(.divide-color\\:current>:not(:last-child)){border-color:currentColor;}");
  assertRule("divide-color:$x", ":where(.divide-color\\:\\$x>:not(:last-child)){border-color:var(--x);}");
  assertRule("divide-style:dashed", ":where(.divide-style\\:dashed>:not(:last-child)){border-style:dashed;}");
  assertRule("divide-style:dotted", ":where(.divide-style\\:dotted>:not(:last-child)){border-style:dotted;}");
});
