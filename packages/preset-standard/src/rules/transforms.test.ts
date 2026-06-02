import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("backface / perspective / origin", () => {
  assertRule("backface:hidden", ".backface\\:hidden{backface-visibility:hidden;}");
  assertRule("perspective:none", ".perspective\\:none{perspective:none;}");
  assertRule("perspective:[800px]", ".perspective\\:\\[800px\\]{perspective:800px;}");
  assertRule("perspective-origin:center", ".perspective-origin\\:center{perspective-origin:center;}");
  assertRule("origin:center", ".origin\\:center{transform-origin:center;}");
  assertRule("origin:top-left", ".origin\\:top-left{transform-origin:top left;}");
});

describe("translate", () => {
  assertRule("translate:4", ".translate\\:4{translate:calc(var(--spacing) * 4) calc(var(--spacing) * 4);}");
  assertRule("translate-x:4", ".translate-x\\:4{translate:calc(var(--spacing) * 4) 0;}");
  assertRule("translate-y:full", ".translate-y\\:full{translate:0 100%;}");
  assertRule("translate-z:2", ".translate-z\\:2{translate:0 0 calc(var(--spacing) * 2);}");
  assertRule("translate-x:1/2", ".translate-x\\:1\\/2{translate:50% 0;}");
  assertRule("translate:none", ".translate\\:none{translate:none;}");
  assertRule("translate:[10px]", ".translate\\:\\[10px\\]{translate:10px 10px;}");
});

describe("rotate", () => {
  assertRule("rotate:45", ".rotate\\:45{rotate:45deg;}");
  assertRule("rotate-x:90", ".rotate-x\\:90{rotate:x 90deg;}");
  assertRule("rotate:none", ".rotate\\:none{rotate:none;}");
  assertRule("rotate:[0.5turn]", ".rotate\\:\\[0\\.5turn\\]{rotate:0.5turn;}");
});

describe("scale", () => {
  assertRule("scale:50", ".scale\\:50{scale:50%;}");
  assertRule("scale-x:75", ".scale-x\\:75{scale:75% 1;}");
  assertRule("scale:none", ".scale\\:none{scale:none;}");
  assertRule("scale:[1.5]", ".scale\\:\\[1\\.5\\]{scale:1.5;}");
});

describe("skew", () => {
  assertRule("skew-x:6", ".skew-x\\:6{transform:skewX(6deg);}");
  assertRule("skew-y:12", ".skew-y\\:12{transform:skewY(12deg);}");
});

describe("transform-box / style / shorthand", () => {
  assertRule("transform:border", ".transform\\:border{transform-box:border-box;}");
  assertRule("transform:flat", ".transform\\:flat{transform-style:flat;}");
  assertRule("transform:3d", ".transform\\:3d{transform-style:preserve-3d;}");
  assertRule("transform:none", ".transform\\:none{transform:none;}");
  assertRule("transform:[rotate(5deg)]", ".transform\\:\\[rotate\\(5deg\\)\\]{transform:rotate(5deg);}");
});

describe("W3C: translate global keywords (no doubling)", () => {
  assertRule("translate:inherit", ".translate\\:inherit{translate:inherit;}");
  assertRule("translate:[inherit]", ".translate\\:\\[inherit\\]{translate:inherit;}");
  assertRule("transform:inherit", ".transform\\:inherit{transform:inherit;}");
  assertRule("backface:inherit", ".backface\\:inherit{backface-visibility:inherit;}");
});
