import { describe } from "bun:test";
import { assertMatched, assertMerge, assertRule } from "../../tests/testers";

describe("removed typed mask gradient family", () => {
  assertMatched("mask-linear", []);
  assertMatched("mask-radial", []);
  assertMatched("mask-conic", []);
  assertMatched("mask-linear-to:right", []);
  assertMatched("mask-radial-shape:circle", []);
  assertMatched("mask-radial-at:center", []);
  assertMatched("mask-conic-from:45deg", []);
  assertMatched("mask-conic-at:center", []);
  assertMatched("mask-linear-1-color:black", []);
  assertMatched("mask-radial-5-position:50%", []);
  assertMatched("mask-conic-9-angle:360deg", []);
  assertMatched("mask-linear:[45deg,black,transparent]", []);
  assertMatched("mask-radial:[circle,black,transparent]", []);
  assertMatched("mask-conic:[black,transparent]", []);
});

describe("standard mask properties", () => {
  assertRule("clip-path:none", ".clip-path\\:none{clip-path:none;}");
  assertRule("clip-path:[circle(50%)]", ".clip-path\\:\\[circle\\(50\\%\\)\\]{clip-path:circle(50%);}");
  assertRule("mask-clip:border-box", ".mask-clip\\:border-box{mask-clip:border-box;}");
  assertRule("mask-origin:content-box", ".mask-origin\\:content-box{mask-origin:content-box;}");
  assertRule("mask-repeat:no-repeat", ".mask-repeat\\:no-repeat{mask-repeat:no-repeat;}");
  assertRule("mask-type:luminance", ".mask-type\\:luminance{mask-type:luminance;}");
  assertRule("mask-mode:match-source", ".mask-mode\\:match-source{mask-mode:match-source;}");
  assertRule("mask-size:full", "");
  assertRule("mask-size:100%", ".mask-size\\:100\\%{mask-size:100%;}");
  assertRule("mask-size:2rpx", "");
  assertRule("mask-position:2rpx", "");
  // Bare numbers ride the shared --spacing scale with spacing theme keys.
  assertRule("mask-position:4", ".mask-position\\:4{mask-position:calc(var(--spacing) * 4);}");
  assertRule("mask-size:1x", ".mask-size\\:1x{mask-size:var(--spacing-1x);}");
  assertRule("mask-position:top-left", ".mask-position\\:top-left{mask-position:top left;}");
  assertRule("mask-composite:intersect", ".mask-composite\\:intersect{mask-composite:intersect;}");
  assertRule("mask-image:none", ".mask-image\\:none{mask-image:none;}");
  assertRule("mask-image:[linear-gradient(red,blue)]", ".mask-image\\:\\[linear-gradient\\(red\\,blue\\)\\]{mask-image:linear-gradient(red,blue);}");

  assertRule("mask-clip:border", "");
  assertRule("mask-clip:none", "");
  assertRule("mask-origin:content", "");
  assertRule("mask-repeat:both", "");
  assertRule("mask-repeat:x", "");
  assertRule("mask-repeat:y", "");
  assertRule("mask-repeat:none", "");
  assertRule("mask-mode:match", "");
});

describe("merge behavior", () => {
  assertMerge(["mask-image:none", "mask-image:[url(x.png)]"], "mask-image:[url(x.png)]");
  assertMerge(["mask-composite:add", "mask-composite:subtract"], "mask-composite:subtract");
  assertMerge(["mask-linear", "mask-linear-to:right"], "mask-linear mask-linear-to:right");
  assertMerge(["mask-g-linear:on", "mask-conic:[black,transparent]"], "mask-g-linear:on mask-conic:[black,transparent]");
});

describe("removed mask-border vocabulary", () => {
  assertRule("mask-border-source:none", "");
  assertRule("mask-border-slice:30", "");
  assertRule("mask-border-width:10px", "");
  assertRule("mask-border-outset:2", "");
  assertRule("mask-border-repeat:repeat", "");
  assertRule("mask-border-mode:alpha", "");
});
