import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("scroll-behavior", () => {
  assertRule("scroll-behavior:auto", ".scroll-behavior\\:auto{scroll-behavior:auto;}");
  assertRule("scroll-behavior:smooth", ".scroll-behavior\\:smooth{scroll-behavior:smooth;}");
  assertRule("scroll-behavior:instant", ".scroll-behavior\\:instant{scroll-behavior:instant;}");
  assertRule("scroll-behavior:inherit", ".scroll-behavior\\:inherit{scroll-behavior:inherit;}");
  // shorthand
  assertRule("scroll:smooth", ".scroll\\:smooth{scroll-behavior:smooth;}");
  // fallback
  assertRule("scroll-behavior:$x", ".scroll-behavior\\:\\$x{scroll-behavior:var(--x);}");
});

describe("overscroll-behavior", () => {
  assertRule("overscroll-behavior:auto", ".overscroll-behavior\\:auto{overscroll-behavior:auto;}");
  assertRule("overscroll-behavior:contain", ".overscroll-behavior\\:contain{overscroll-behavior:contain;}");
  assertRule("overscroll-behavior:none", ".overscroll-behavior\\:none{overscroll-behavior:none;}");
  assertRule("overscroll-behavior:inherit", ".overscroll-behavior\\:inherit{overscroll-behavior:inherit;}");
  // shorthand + axes
  assertRule("overscroll:contain", ".overscroll\\:contain{overscroll-behavior:contain;}");
  assertRule("overscroll-x:none", ".overscroll-x\\:none{overscroll-behavior-x:none;}");
  assertRule("overscroll-y:auto", ".overscroll-y\\:auto{overscroll-behavior-y:auto;}");
  assertRule("overscroll-behavior-x:contain", ".overscroll-behavior-x\\:contain{overscroll-behavior-x:contain;}");
  assertRule("overscroll-behavior-y:none", ".overscroll-behavior-y\\:none{overscroll-behavior-y:none;}");
  // fallback
  assertRule("overscroll-behavior:$x", ".overscroll-behavior\\:\\$x{overscroll-behavior:var(--x);}");
});

describe("scroll-snap-type", () => {
  assertRule("scroll-snap-type:none", ".scroll-snap-type\\:none{scroll-snap-type:none;}");
  assertRule("scroll-snap-type:x", ".scroll-snap-type\\:x{scroll-snap-type:x;}");
  assertRule("scroll-snap-type:both", ".scroll-snap-type\\:both{scroll-snap-type:both;}");
  // shorthand
  assertRule("scroll-snap:y", ".scroll-snap\\:y{scroll-snap-type:y;}");
  // axis-strictness combos (hyphen -> space)
  assertRule("scroll-snap:x-mandatory", ".scroll-snap\\:x-mandatory{scroll-snap-type:x mandatory;}");
  assertRule("scroll-snap:both-proximity", ".scroll-snap\\:both-proximity{scroll-snap-type:both proximity;}");
  assertRule("scroll-snap:inline-mandatory", ".scroll-snap\\:inline-mandatory{scroll-snap-type:inline mandatory;}");
  // fallback
  assertRule("scroll-snap-type:$x", ".scroll-snap-type\\:\\$x{scroll-snap-type:var(--x);}");
});

describe("scroll-snap-align", () => {
  assertRule("scroll-snap-align:none", ".scroll-snap-align\\:none{scroll-snap-align:none;}");
  assertRule("scroll-snap-align:start", ".scroll-snap-align\\:start{scroll-snap-align:start;}");
  assertRule("scroll-snap-align:end", ".scroll-snap-align\\:end{scroll-snap-align:end;}");
  assertRule("scroll-snap-align:center", ".scroll-snap-align\\:center{scroll-snap-align:center;}");
  assertRule("scroll-snap-align:inherit", ".scroll-snap-align\\:inherit{scroll-snap-align:inherit;}");
  // shorthand
  assertRule("snap-align:center", ".snap-align\\:center{scroll-snap-align:center;}");
});

describe("scroll-snap-stop", () => {
  assertRule("scroll-snap-stop:normal", ".scroll-snap-stop\\:normal{scroll-snap-stop:normal;}");
  assertRule("scroll-snap-stop:always", ".scroll-snap-stop\\:always{scroll-snap-stop:always;}");
  assertRule("scroll-snap-stop:inherit", ".scroll-snap-stop\\:inherit{scroll-snap-stop:inherit;}");
  // shorthand
  assertRule("snap-stop:always", ".snap-stop\\:always{scroll-snap-stop:always;}");
});

describe("scroll-margin", () => {
  // spacing scale (mirrors m:)
  assertRule("scroll-m:4", ".scroll-m\\:4{scroll-margin:calc(var(--spacing) * 4);}");
  assertRule("scroll-mt:2", ".scroll-mt\\:2{scroll-margin-top:calc(var(--spacing) * 2);}");
  assertRule("scroll-mx:4", ".scroll-mx\\:4{scroll-margin-inline:calc(var(--spacing) * 4);}");
  // arbitrary + negative
  assertRule("scroll-m:[10px]", ".scroll-m\\:\\[10px\\]{scroll-margin:10px;}");
  assertRule("scroll-m:-4", ".scroll-m\\:-4{scroll-margin:calc(var(--spacing) * -4);}");
});

describe("scroll-padding", () => {
  assertRule("scroll-p:4", ".scroll-p\\:4{scroll-padding:calc(var(--spacing) * 4);}");
  assertRule("scroll-pt:2", ".scroll-pt\\:2{scroll-padding-top:calc(var(--spacing) * 2);}");
  assertRule("scroll-px:4", ".scroll-px\\:4{scroll-padding-inline:calc(var(--spacing) * 4);}");
  assertRule("scroll-p:[10px]", ".scroll-p\\:\\[10px\\]{scroll-padding:10px;}");
});
