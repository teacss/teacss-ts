import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("theme variables (#14)", () => {
  // value-side reference (already supported via the cssvar value handler)
  assertRule("m:$gap", ".m\\:\\$gap{margin:var(--gap);}");
  assertRule("p:$my-var", ".p\\:\\$my-var{padding:var(--my-var);}");

  // property-side definition: $name:value -> --name:value (verbatim name, no mapping)
  assertRule("$size:2.5rem", ".\\$size\\:2\\.5rem{--size:2.5rem;}");
  assertRule("$gap:1rem", ".\\$gap\\:1rem{--gap:1rem;}");
  assertRule("$color-card-red:#f00", ".\\$color-card-red\\:\\#f00{--color-card-red:#f00;}");
});
