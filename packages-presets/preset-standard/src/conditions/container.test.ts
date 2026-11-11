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

describe("rpx is a length wherever a length is accepted", () => {
  assertRule("p:1@container-min-[10rpx]", "@container (min-width: 10rpx){.p\\:1\\@container-min-\\[10rpx\\]{padding:calc(var(--spacing) * 1);}}");
  assertRule("p:1@container-max-[10rpx]/side", "@container side (max-width: 10rpx){.p\\:1\\@container-max-\\[10rpx\\]\\/side{padding:calc(var(--spacing) * 1);}}");
  assertRule(["p:1@container-max-[100rpx]", "p:2@container-max-[200rpx]"], "@container (max-width: 200rpx){.p\\:2\\@container-max-\\[200rpx\\]{padding:calc(var(--spacing) * 2);}}@container (max-width: 100rpx){.p\\:1\\@container-max-\\[100rpx\\]{padding:calc(var(--spacing) * 1);}}");
});
