import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("forced-color-adjust", () => {
  assertRule("forced-color-adjust:inherit", ".forced-color-adjust\\:inherit{forced-color-adjust:inherit;}");
  assertRule("forced-color-adjust:initial", ".forced-color-adjust\\:initial{forced-color-adjust:initial;}");
  assertRule("forced-color-adjust:revert", ".forced-color-adjust\\:revert{forced-color-adjust:revert;}");
  assertRule("forced-color-adjust:revert-layer", ".forced-color-adjust\\:revert-layer{forced-color-adjust:revert-layer;}");
  assertRule("forced-color-adjust:unset", ".forced-color-adjust\\:unset{forced-color-adjust:unset;}");
  assertRule("forced-color-adjust:auto", ".forced-color-adjust\\:auto{forced-color-adjust:auto;}");
  assertRule("forced-color-adjust:none", ".forced-color-adjust\\:none{forced-color-adjust:none;}");
});

describe("image-rendering", () => {
  assertRule("image-rendering:auto", ".image-rendering\\:auto{image-rendering:auto;}");
  // `edge` is an alias for the standard `crisp-edges`
  assertRule("image-rendering:edge", ".image-rendering\\:edge{image-rendering:crisp-edges;}");
  assertRule("image-rendering:crisp-edges", ".image-rendering\\:crisp-edges{image-rendering:crisp-edges;}");
  assertRule("image-rendering:pixelated", ".image-rendering\\:pixelated{image-rendering:pixelated;}");
  assertRule("image-rendering:smooth", ".image-rendering\\:smooth{image-rendering:smooth;}");
  assertRule("image-rendering:high-quality", ".image-rendering\\:high-quality{image-rendering:high-quality;}");
  // global keyword
  assertRule("image-rendering:inherit", ".image-rendering\\:inherit{image-rendering:inherit;}");
});

describe("screen reader", () => {
  assertRule("screen-reader:only", ".screen-reader\\:only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0;}");
  assertRule("screen-reader:visible", ".screen-reader\\:visible{position:static;width:auto;height:auto;padding:0;margin:0;overflow:visible;clip:auto;white-space:normal;}");
  assertRule("sr:only", ".sr\\:only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0;}");
  assertRule("sr:visible", ".sr\\:visible{position:static;width:auto;height:auto;padding:0;margin:0;overflow:visible;clip:auto;white-space:normal;}");
});
