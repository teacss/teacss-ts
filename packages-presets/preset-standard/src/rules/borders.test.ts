import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("border bare width (1px) — full + every direction", () => {
  assertRule("border", ".border{border-width:1px;}");
  // physical
  assertRule("border-t", ".border-t{border-top-width:1px;}");
  assertRule("border-r", ".border-r{border-right-width:1px;}");
  assertRule("border-b", ".border-b{border-bottom-width:1px;}");
  assertRule("border-l", ".border-l{border-left-width:1px;}");
  // axes
  assertRule("border-x", ".border-x{border-inline-width:1px;}");
  assertRule("border-y", ".border-y{border-block-width:1px;}");
  // logical sides
  assertRule("border-s", ".border-s{border-inline-start-width:1px;}");
  assertRule("border-e", ".border-e{border-inline-end-width:1px;}");
  assertRule("border-bs", ".border-bs{border-block-start-width:1px;}");
  assertRule("border-be", ".border-be{border-block-end-width:1px;}");
  assertRule("border-is", ".border-is{border-inline-start-width:1px;}");
  assertRule("border-ie", ".border-ie{border-inline-end-width:1px;}");
  // `b` / `b-*` is NOT a border abbrev (too ambiguous) → nothing
  assertRule("b", "");
  assertRule("b-y:2", "");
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

describe("border-<dir>: overloaded directional shorthand — every direction × facet", () => {
  // definite width (bare number → px) — all 12 directions
  assertRule("border-t:2", ".border-t\\:2{border-top-width:2px;}");
  assertRule("border-r:2", ".border-r\\:2{border-right-width:2px;}");
  assertRule("border-b:2", ".border-b\\:2{border-bottom-width:2px;}");
  assertRule("border-l:2", ".border-l\\:2{border-left-width:2px;}");
  assertRule("border-x:2", ".border-x\\:2{border-inline-width:2px;}");
  assertRule("border-y:2", ".border-y\\:2{border-block-width:2px;}");
  assertRule("border-s:2", ".border-s\\:2{border-inline-start-width:2px;}");
  assertRule("border-e:2", ".border-e\\:2{border-inline-end-width:2px;}");
  assertRule("border-bs:2", ".border-bs\\:2{border-block-start-width:2px;}");
  assertRule("border-be:2", ".border-be\\:2{border-block-end-width:2px;}");
  assertRule("border-is:2", ".border-is\\:2{border-inline-start-width:2px;}");
  assertRule("border-ie:2", ".border-ie\\:2{border-inline-end-width:2px;}");
  // definite style keyword → border-{dir}-style — all 12 directions
  assertRule("border-t:solid", ".border-t\\:solid{border-top-style:solid;}");
  assertRule("border-r:solid", ".border-r\\:solid{border-right-style:solid;}");
  assertRule("border-b:solid", ".border-b\\:solid{border-bottom-style:solid;}");
  assertRule("border-l:solid", ".border-l\\:solid{border-left-style:solid;}");
  assertRule("border-x:dashed", ".border-x\\:dashed{border-inline-style:dashed;}");
  assertRule("border-y:dashed", ".border-y\\:dashed{border-block-style:dashed;}");
  assertRule("border-s:dotted", ".border-s\\:dotted{border-inline-start-style:dotted;}");
  assertRule("border-e:dotted", ".border-e\\:dotted{border-inline-end-style:dotted;}");
  assertRule("border-bs:double", ".border-bs\\:double{border-block-start-style:double;}");
  assertRule("border-be:none", ".border-be\\:none{border-block-end-style:none;}");
  assertRule("border-is:solid", ".border-is\\:solid{border-inline-start-style:solid;}");
  assertRule("border-ie:solid", ".border-ie\\:solid{border-inline-end-style:solid;}");
  // definite color → border-{dir}-color — all 12 directions
  assertRule("border-t:red", ".border-t\\:red{border-top-color:red;}");
  assertRule("border-r:red", ".border-r\\:red{border-right-color:red;}");
  assertRule("border-b:red-09", ".border-b\\:red-09{border-bottom-color:var(--color-red-09);}");
  assertRule("border-l:#abc", ".border-l\\:\\#abc{border-left-color:#abc;}");
  assertRule("border-x:red", ".border-x\\:red{border-inline-color:red;}");
  assertRule("border-y:current", ".border-y\\:current{border-block-color:currentColor;}");
  assertRule("border-s:blue-09", ".border-s\\:blue-09{border-inline-start-color:var(--color-blue-09);}");
  assertRule("border-e:transparent", ".border-e\\:transparent{border-inline-end-color:transparent;}");
  assertRule("border-bs:red", ".border-bs\\:red{border-block-start-color:red;}");
  assertRule("border-be:red", ".border-be\\:red{border-block-end-color:red;}");
  assertRule("border-is:red", ".border-is\\:red{border-inline-start-color:red;}");
  assertRule("border-ie:red", ".border-ie\\:red{border-inline-end-color:red;}");
  // ambiguous → nothing (use border-{dir}-width|color|style:)
  assertRule("border-t:$x", "");
  assertRule("border-x:[2px]", "");
  assertRule("border-y:inherit", "");
});

describe("border width/style/color explicit escapes — every direction", () => {
  // border-width: / border-{dir}-width: (accept spacing / px / arbitrary / $var / global)
  assertRule("border-width:2", ".border-width\\:2{border-width:2px;}");
  assertRule("border-width:1x", ".border-width\\:1x{border-width:var(--spacing-1x);}");
  assertRule("border-width:[3px]", ".border-width\\:\\[3px\\]{border-width:3px;}");
  assertRule("border-width:$x", ".border-width\\:\\$x{border-width:var(--x);}");
  assertRule("border-width:inherit", ".border-width\\:inherit{border-width:inherit;}");
  assertRule("border-t-width:$x", ".border-t-width\\:\\$x{border-top-width:var(--x);}");
  assertRule("border-r-width:$x", ".border-r-width\\:\\$x{border-right-width:var(--x);}");
  assertRule("border-b-width:$x", ".border-b-width\\:\\$x{border-bottom-width:var(--x);}");
  assertRule("border-l-width:$x", ".border-l-width\\:\\$x{border-left-width:var(--x);}");
  assertRule("border-x-width:[2px]", ".border-x-width\\:\\[2px\\]{border-inline-width:2px;}");
  assertRule("border-y-width:[2px]", ".border-y-width\\:\\[2px\\]{border-block-width:2px;}");
  assertRule("border-s-width:1x", ".border-s-width\\:1x{border-inline-start-width:var(--spacing-1x);}");
  assertRule("border-e-width:inherit", ".border-e-width\\:inherit{border-inline-end-width:inherit;}");
  assertRule("border-bs-width:$x", ".border-bs-width\\:\\$x{border-block-start-width:var(--x);}");
  assertRule("border-be-width:$x", ".border-be-width\\:\\$x{border-block-end-width:var(--x);}");
  assertRule("border-is-width:$x", ".border-is-width\\:\\$x{border-inline-start-width:var(--x);}");
  assertRule("border-ie-width:$x", ".border-ie-width\\:\\$x{border-inline-end-width:var(--x);}");
  // border-{dir}-style: (style keyword / arbitrary / $var / global)
  assertRule("border-t-style:dashed", ".border-t-style\\:dashed{border-top-style:dashed;}");
  assertRule("border-x-style:$x", ".border-x-style\\:\\$x{border-inline-style:var(--x);}");
  assertRule("border-bs-style:dotted", ".border-bs-style\\:dotted{border-block-start-style:dotted;}");
  assertRule("border-ie-style:inherit", ".border-ie-style\\:inherit{border-inline-end-style:inherit;}");
  // border-{dir}-color:
  assertRule("border-t-color:blue-09", ".border-t-color\\:blue-09{border-top-color:var(--color-blue-09);}");
  assertRule("border-x-color:blue", ".border-x-color\\:blue{border-inline-color:blue;}");
  assertRule("border-be-color:[#abc]", ".border-be-color\\:\\[\\#abc\\]{border-block-end-color:#abc;}");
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

describe("border-radius (rounded)", () => {
  // bare default + radius scale (1x–9x) + full/none + corners (physical + logical) + arbitrary/$var/fraction/global
  assertRule("rounded", ".rounded{border-radius:0.25rem;}");
  // `rd` abbrev removed
  assertRule("rd", "");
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

describe("outline (--T-outline-style mechanism, no value overload — v00.01)", () => {
  // bare `outline` → visible 1px, style via the default-style var
  assertRule("outline", ".outline{outline-width:1px;outline-style:var(--T-outline-style, solid);}");
  // `outline:` is the raw shorthand escape — only []/$var/global resolve
  assertRule("outline:[2px_solid_red]", ".outline\\:\\[2px_solid_red\\]{outline:2px solid red;}");
  assertRule("outline:[2px]", ".outline\\:\\[2px\\]{outline:2px;}");
  assertRule("outline:$x", ".outline\\:\\$x{outline:var(--x);}");
  assertRule("outline:inherit", ".outline\\:inherit{outline:inherit;}");
  // bare keyword/number/color no longer dispatch via `outline:` — use the longhands
  assertRule("outline:2", "");
  assertRule("outline:thin", "");
  assertRule("outline:solid", "");
  assertRule("outline:dashed", "");
  assertRule("outline:none", "");
  assertRule("outline:red", "");
  assertRule("outline:red-09", "");
  assertRule("outline:#abc", "");
  assertRule("outline:auto", "");
  assertRule("outline:invert", "");
});

describe("outline-width / -offset / -color / -style longhands (--T-outline-style)", () => {
  // outline-width: → width + the default-style var (so width-only is visible & composable)
  assertRule("outline-width:2", ".outline-width\\:2{outline-width:2px;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:thin", ".outline-width\\:thin{outline-width:thin;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:medium", ".outline-width\\:medium{outline-width:medium;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:thick", ".outline-width\\:thick{outline-width:thick;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:[3px]", ".outline-width\\:\\[3px\\]{outline-width:3px;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:$x", ".outline-width\\:\\$x{outline-width:var(--x);outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:inherit", ".outline-width\\:inherit{outline-width:inherit;outline-style:var(--T-outline-style, solid);}");
  // outline-offset (plain)
  assertRule("outline-offset:2", ".outline-offset\\:2{outline-offset:2px;}");
  assertRule("outline-offset:[2px]", ".outline-offset\\:\\[2px\\]{outline-offset:2px;}");
  // outline-color (plain color grammar + auto / invert)
  assertRule("outline-color:red-09", ".outline-color\\:red-09{outline-color:var(--color-red-09);}");
  assertRule("outline-color:current", ".outline-color\\:current{outline-color:currentColor;}");
  assertRule("outline-color:$x", ".outline-color\\:\\$x{outline-color:var(--x);}");
  assertRule("outline-color:auto", ".outline-color\\:auto{outline-color:auto;}");
  assertRule("outline-color:invert", ".outline-color\\:invert{outline-color:invert;}");
  // outline-style: → sets the --T var AND the property (so a sibling width util picks it up)
  assertRule("outline-style:solid", ".outline-style\\:solid{--T-outline-style:solid;outline-style:solid;}");
  assertRule("outline-style:dashed", ".outline-style\\:dashed{--T-outline-style:dashed;outline-style:dashed;}");
  assertRule("outline-style:auto", ".outline-style\\:auto{--T-outline-style:auto;outline-style:auto;}");
  assertRule("outline-style:[dashed]", ".outline-style\\:\\[dashed\\]{--T-outline-style:dashed;outline-style:dashed;}");
  assertRule("outline-style:$x", ".outline-style\\:\\$x{--T-outline-style:var(--x);outline-style:var(--x);}");
  assertRule("outline-style:inherit", ".outline-style\\:inherit{--T-outline-style:inherit;outline-style:inherit;}");
  // `hidden` is not a valid outline-style → nothing
  assertRule("outline-style:hidden", "");
});

describe("divide-x / divide-y: overloaded shorthand (width / style / color on axis edges)", () => {
  // bare → 1px between children
  assertRule("divide-x", ":where(.divide-x>:not(:last-child)){border-left-width:1px;border-right-width:1px;}");
  assertRule("divide-y", ":where(.divide-y>:not(:last-child)){border-top-width:1px;border-bottom-width:1px;}");
  // definite width (bare number → px) on the axis edges
  assertRule("divide-x:2", ":where(.divide-x\\:2>:not(:last-child)){border-left-width:2px;border-right-width:2px;}");
  assertRule("divide-y:1", ":where(.divide-y\\:1>:not(:last-child)){border-top-width:1px;border-bottom-width:1px;}");
  assertRule("divide-y:0", ":where(.divide-y\\:0>:not(:last-child)){border-top-width:0px;border-bottom-width:0px;}");
  // definite style → axis-edge border-style
  assertRule("divide-x:solid", ":where(.divide-x\\:solid>:not(:last-child)){border-left-style:solid;border-right-style:solid;}");
  assertRule("divide-y:dashed", ":where(.divide-y\\:dashed>:not(:last-child)){border-top-style:dashed;border-bottom-style:dashed;}");
  // definite color → axis-edge border-color
  assertRule("divide-x:red", ":where(.divide-x\\:red>:not(:last-child)){border-left-color:red;border-right-color:red;}");
  assertRule("divide-y:red-09", ":where(.divide-y\\:red-09>:not(:last-child)){border-top-color:var(--color-red-09);border-bottom-color:var(--color-red-09);}");
  // ambiguous → nothing (use the escapes)
  assertRule("divide-x:$x", "");
  assertRule("divide-x:[3px]", "");
  assertRule("divide-x:inherit", "");
});

describe("divide escapes: axis width + all-edges color / style", () => {
  // axis width escape — accepts arbitrary / $var / global
  assertRule("divide-x-width:2", ":where(.divide-x-width\\:2>:not(:last-child)){border-left-width:2px;border-right-width:2px;}");
  assertRule("divide-x-width:[3px]", ":where(.divide-x-width\\:\\[3px\\]>:not(:last-child)){border-left-width:3px;border-right-width:3px;}");
  assertRule("divide-x-width:$x", ":where(.divide-x-width\\:\\$x>:not(:last-child)){border-left-width:var(--x);border-right-width:var(--x);}");
  assertRule("divide-y-width:1", ":where(.divide-y-width\\:1>:not(:last-child)){border-top-width:1px;border-bottom-width:1px;}");
  // divide-color / divide-style — all edges
  assertRule("divide-color:red-09", ":where(.divide-color\\:red-09>:not(:last-child)){border-color:var(--color-red-09);}");
  assertRule("divide-color:current", ":where(.divide-color\\:current>:not(:last-child)){border-color:currentColor;}");
  assertRule("divide-color:$x", ":where(.divide-color\\:\\$x>:not(:last-child)){border-color:var(--x);}");
  assertRule("divide-style:dashed", ":where(.divide-style\\:dashed>:not(:last-child)){border-style:dashed;}");
  assertRule("divide-style:dotted", ":where(.divide-style\\:dotted>:not(:last-child)){border-style:dotted;}");
});

describe("border-image (source / slice / width / outset / repeat + shorthand)", () => {
  assertRule("border-image-source:none", ".border-image-source\\:none{border-image-source:none;}");
  assertRule("border-image-source:[url(b.png)]", ".border-image-source\\:\\[url\\(b\\.png\\)\\]{border-image-source:url(b.png);}");
  assertRule("border-image-slice:30", ".border-image-slice\\:30{border-image-slice:30;}");
  assertRule("border-image-slice:[30%_fill]", ".border-image-slice\\:\\[30\\%_fill\\]{border-image-slice:30% fill;}");
  assertRule("border-image-width:3", ".border-image-width\\:3{border-image-width:3;}");
  assertRule("border-image-outset:[2]", ".border-image-outset\\:\\[2\\]{border-image-outset:2;}");
  assertRule("border-image-repeat:round", ".border-image-repeat\\:round{border-image-repeat:round;}");
  assertRule("border-image-repeat:stretch", ".border-image-repeat\\:stretch{border-image-repeat:stretch;}");
  assertRule("border-image-repeat:foo", "");
  assertRule("border-image:[url(b.png)_30_round]", ".border-image\\:\\[url\\(b\\.png\\)_30_round\\]{border-image:url(b.png) 30 round;}");
});
