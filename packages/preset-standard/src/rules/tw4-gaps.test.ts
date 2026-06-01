import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("logical sizing (inline-size / block-size)", () => {
  // inline-size: value forms + axis-dependent screen (→ 100vw)
  assertRule("inline-size:4", ".inline-size\\:4{inline-size:calc(var(--spacing) * 4);}");
  assertRule("inline-size:1/2", ".inline-size\\:1\\/2{inline-size:50%;}");
  assertRule("inline-size:1c", ".inline-size\\:1c{inline-size:var(--container-1c);}");
  assertRule("inline-size:auto", ".inline-size\\:auto{inline-size:auto;}");
  assertRule("inline-size:full", ".inline-size\\:full{inline-size:100%;}");
  assertRule("inline-size:screen", ".inline-size\\:screen{inline-size:100vw;}");
  assertRule("inline-size:fit", ".inline-size\\:fit{inline-size:fit-content;}");
  assertRule("inline-size:$x", ".inline-size\\:\\$x{inline-size:var(--x);}");
  assertRule("inline-size:[calc(100%_-_1rem)]", ".inline-size\\:\\[calc\\(100\\%_-_1rem\\)\\]{inline-size:calc(100% - 1rem);}");
  assertRule("inline-size:4!", ".inline-size\\:4\\!{inline-size:calc(var(--spacing) * 4) !important;}");
  assertRule("inline-size:none", "");
  assertRule("inline-size:foo", "");

  // block-size: axis-dependent screen (→ 100vh)
  assertRule("block-size:4", ".block-size\\:4{block-size:calc(var(--spacing) * 4);}");
  assertRule("block-size:1c", ".block-size\\:1c{block-size:var(--container-1c);}");
  assertRule("block-size:screen", ".block-size\\:screen{block-size:100vh;}");
  assertRule("block-size:fit", ".block-size\\:fit{block-size:fit-content;}");
  assertRule("block-size:$x", ".block-size\\:\\$x{block-size:var(--x);}");
  assertRule("block-size:none", "");

  // min-inline-size / min-block-size: `none` rejected (only max-* allows it)
  assertRule("min-inline-size:4", ".min-inline-size\\:4{min-inline-size:calc(var(--spacing) * 4);}");
  assertRule("min-inline-size:full", ".min-inline-size\\:full{min-inline-size:100%;}");
  assertRule("min-inline-size:none", "");
  assertRule("min-block-size:4", ".min-block-size\\:4{min-block-size:calc(var(--spacing) * 4);}");
  assertRule("min-block-size:none", "");

  // max-inline-size / max-block-size: `none` valid
  assertRule("max-inline-size:9c", ".max-inline-size\\:9c{max-inline-size:var(--container-9c);}");
  assertRule("max-inline-size:none", ".max-inline-size\\:none{max-inline-size:none;}");
  assertRule("max-block-size:full", ".max-block-size\\:full{max-block-size:100%;}");
  assertRule("max-block-size:none", ".max-block-size\\:none{max-block-size:none;}");

  // shorthands removed — old is/bs no longer match
  assertRule("is:4", "");
  assertRule("bs:1c", "");
});

describe("zoom", () => {
  assertRule("zoom:50", ".zoom\\:50{zoom:50%;}");
  assertRule("zoom:normal", ".zoom\\:normal{zoom:normal;}");
  assertRule("zoom:reset", ".zoom\\:reset{zoom:reset;}");
  assertRule("zoom:[1.5]", ".zoom\\:\\[1\\.5\\]{zoom:1.5;}");
});
