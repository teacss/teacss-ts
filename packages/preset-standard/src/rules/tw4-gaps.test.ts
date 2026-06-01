import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("logical sizing (is/bs)", () => {
  assertRule("inline-size:4", ".inline-size\\:4{inline-size:calc(var(--spacing) * 4);}");
  assertRule("block-size:1c", ".block-size\\:1c{block-size:var(--container-1c);}");
  assertRule("inline-size:auto", ".inline-size\\:auto{inline-size:auto;}");
  assertRule("min-inline-size:4", ".min-inline-size\\:4{min-inline-size:calc(var(--spacing) * 4);}");
  assertRule("max-block-size:full", ".max-block-size\\:full{max-block-size:100%;}");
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
