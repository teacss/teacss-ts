import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("logical sizing (inline / block prefixes → inline-size / block-size)", () => {
  // inline: prefix sets inline-size; value forms + axis-dependent screen (→ 100vw)
  assertRule("inline:4", ".inline\\:4{inline-size:calc(var(--spacing) * 4);}");
  assertRule("inline:1/2", ".inline\\:1\\/2{inline-size:50%;}");
  assertRule("inline:1c", ".inline\\:1c{inline-size:var(--container-1c);}");
  assertRule("inline:auto", ".inline\\:auto{inline-size:auto;}");
  assertRule("inline:full", ".inline\\:full{inline-size:100%;}");
  assertRule("inline:screen", ".inline\\:screen{inline-size:100vw;}");
  assertRule("inline:fit", ".inline\\:fit{inline-size:fit-content;}");
  assertRule("inline:$x", ".inline\\:\\$x{inline-size:var(--x);}");
  assertRule("inline:[calc(100%_-_1rem)]", ".inline\\:\\[calc\\(100\\%_-_1rem\\)\\]{inline-size:calc(100% - 1rem);}");
  assertRule("inline:4!", ".inline\\:4\\!{inline-size:calc(var(--spacing) * 4) !important;}");
  assertRule("inline:none", "");

  // block: prefix sets block-size; axis-dependent screen (→ 100vh)
  assertRule("block:4", ".block\\:4{block-size:calc(var(--spacing) * 4);}");
  assertRule("block:1c", ".block\\:1c{block-size:var(--container-1c);}");
  assertRule("block:screen", ".block\\:screen{block-size:100vh;}");
  assertRule("block:fit", ".block\\:fit{block-size:fit-content;}");
  assertRule("block:$x", ".block\\:\\$x{block-size:var(--x);}");
  assertRule("block:none", "");

  // min-inline / min-block: `none` rejected (only max-* allows it)
  assertRule("min-inline:4", ".min-inline\\:4{min-inline-size:calc(var(--spacing) * 4);}");
  assertRule("min-inline:full", ".min-inline\\:full{min-inline-size:100%;}");
  assertRule("min-inline:none", "");
  assertRule("min-block:4", ".min-block\\:4{min-block-size:calc(var(--spacing) * 4);}");
  assertRule("min-block:none", "");

  // max-inline / max-block: `none` valid
  assertRule("max-inline:9c", ".max-inline\\:9c{max-inline-size:var(--container-9c);}");
  assertRule("max-inline:none", ".max-inline\\:none{max-inline-size:none;}");
  assertRule("max-block:full", ".max-block\\:full{max-block-size:100%;}");
  assertRule("max-block:none", ".max-block\\:none{max-block-size:none;}");

  // bare `block` / `inline` (no value) stay display keywords, not sizing
  assertRule("block", ".block{display:block;}");
  assertRule("inline", ".inline{display:inline;}");

  // old `*-size:` prefixes no longer match; old is/bs shorthands gone
  assertRule("inline-size:4", "");
  assertRule("block-size:4", "");
  assertRule("min-inline-size:4", "");
  assertRule("max-block-size:none", "");
  assertRule("is:4", "");
  assertRule("bs:1c", "");
});

// `zoom` has its own exhaustive block in transforms.test.ts.
