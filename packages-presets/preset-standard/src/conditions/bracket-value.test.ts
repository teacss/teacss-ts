import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("width queries take a length without var()", () => {
  // `var()` is not substituted in a media or container query.
  assertRule("p:4@min-[var(--x)]", "");
  assertRule("p:4@max-[--x]", "");
  assertRule("p:4@container-min-[var(--x)]", "");
  assertRule("p:4@max-[var(--x)]", "");
  assertRule("p:4@container-max-[var(--x)]", "");
  assertRule("p:4@min-[calc(VAR(--x)+1px)]", "");
  assertRule("p:4@container-min-[calc(var(--x)+1px)]", "");
  assertRule("p:4@min-[calc(1px+(var(--x)))]", "");
  // `--var(` is another function's name, not `var()`.
  assertRule("p:4@min-[calc(1px+--var(1))]", String.raw`@media (min-width: calc(1px + --var(1))){.p\:4\@min-\[calc\(1px\+--var\(1\)\)\]{padding:calc(var(--spacing) * 4);}}`);
  assertRule("p:4@container-min-[calc(1px+--var(1))]", String.raw`@container (min-width: calc(1px + --var(1))){.p\:4\@container-min-\[calc\(1px\+--var\(1\)\)\]{padding:calc(var(--spacing) * 4);}}`);

  assertRule("p:4@min-[600px]", String.raw`@media (min-width: 600px){.p\:4\@min-\[600px\]{padding:calc(var(--spacing) * 4);}}`);
  assertRule("p:4@min-[calc(40rem+1px)]", String.raw`@media (min-width: calc(40rem + 1px)){.p\:4\@min-\[calc\(40rem\+1px\)\]{padding:calc(var(--spacing) * 4);}}`);
  assertRule("p:4@container-min-[600px]", String.raw`@container (min-width: 600px){.p\:4\@container-min-\[600px\]{padding:calc(var(--spacing) * 4);}}`);
});
