import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("theme variables (#14)", () => {
  assertRule("m:$gap", ".m\\:\\$gap{margin:var(--gap);}");
  assertRule("p:$my-var", ".p\\:\\$my-var{padding:var(--my-var);}");

  assertRule("$size:2.5rem", ".\\$size\\:2\\.5rem{--size:2.5rem;}");
  assertRule("$gap:1rem", ".\\$gap\\:1rem{--gap:1rem;}");
  assertRule("$color-card-red:#f00", ".\\$color-card-red\\:\\#f00{--color-card-red:#f00;}");

  assertRule("$x:var(--y)", ".\\$x\\:var\\(--y\\){--x:var(--y);}");
  assertRule("$x:$y", ".\\$x\\:\\$y{--x:var(--y);}");
  assertRule("$x:$y|1rem", ".\\$x\\:\\$y\\|1rem{--x:var(--y, 1rem);}");
  assertRule("$x:$y,1rem", "");
  assertRule("$shadow:[0_0_4px_red]", ".\\$shadow\\:\\[0_0_4px_red\\]{--shadow:0 0 4px red;}");

  assertMerge(["m:$gap", "m:$my-var"], "m:$my-var");
  assertMerge(["p:$my-var", "p:$gap"], "p:$gap");
  assertMerge(["$gap:1rem", "$gap:2rem"], "$gap:2rem");
  assertMerge(["$x:var(--y)", "$x:$y"], "$x:$y");
  assertMerge(["$gap:1rem!", "$gap:2rem"], "$gap:1rem!");
  assertMerge(["$gap:1rem@hover", "$gap:2rem"], "$gap:1rem@hover $gap:2rem");
  assertMerge(["$gap:1rem@hover", "$gap:2rem@hover"], "$gap:2rem@hover");
  assertMerge(["$size:2.5rem", "$gap:1rem", "$color-card-red:#f00"], "$size:2.5rem $gap:1rem $color-card-red:#f00");
});

describe("reset cascade-wide all", () => {
  assertRule("all:initial", ".all\\:initial{all:initial;}");
  assertRule("all:inherit", ".all\\:inherit{all:inherit;}");
  assertRule("all:unset", ".all\\:unset{all:unset;}");
  assertRule("all:revert", ".all\\:revert{all:revert;}");
  assertRule("all:revert-layer", ".all\\:revert-layer{all:revert-layer;}");
  assertRule("all:$reset", ".all\\:\\$reset{all:var(--reset);}");
  assertRule("all:none", "");

  assertMerge(["all:initial", "all:unset"], "all:unset");
});
