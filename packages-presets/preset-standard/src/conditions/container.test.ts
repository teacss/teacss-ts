import { describe } from "bun:test";
import { assertMatched, assertRule } from "../../tests/testers";

describe("container query names reject CSS reserved identifiers", () => {
  assertMatched("d:block@container-sm/not", []);
  assertMatched("d:block@container-sm/and", []);
  assertMatched("d:block@container-sm/or", []);
  assertMatched("d:block@container-sm/none", []);
  assertMatched("d:block@container-sm/initial", []);
  assertMatched("d:block@container-sm/inherit", []);
  assertMatched("d:block@container-sm/unset", []);
  assertMatched("d:block@container-sm/revert", []);
  assertMatched("d:block@container-sm/revert-layer", []);
  assertMatched("d:block@container-sm/default", []);
  assertMatched("d:block@container-max-sm/NoT", []);
  assertMatched("d:block@container-min-[475px]/NONE", []);
  assertMatched("d:block@!container-sm/not", []);
  assertMatched(String.raw`d:block@container-sm/\6eot`, []);
  assertMatched(String.raw`d:block@container-sm/\00004eOT`, []);
  assertMatched(String.raw`d:block@container-sm/\000069nherit`, []);

  assertRule("d:block@container-sm/sidebar", String.raw`@container sidebar (min-width: 24rem){.d\:block\@container-sm\/sidebar{display:block;}}`);
  assertRule("d:block@container-sm/not-panel", String.raw`@container not-panel (min-width: 24rem){.d\:block\@container-sm\/not-panel{display:block;}}`);
  assertMatched(String.raw`d:block@container-sm/\000073idebar`, [String.raw`d:block@container-sm/\000073idebar`]);
});
