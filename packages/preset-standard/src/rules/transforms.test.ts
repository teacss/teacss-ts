import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("backface / perspective / origin", () => {
  assertRule("backface:hidden", ".backface\\:hidden{backface-visibility:hidden;}");
  assertRule("perspective:none", ".perspective\\:none{perspective:none;}");
  assertRule("perspective:[800px]", ".perspective\\:\\[800px\\]{perspective:800px;}");
  assertRule("perspective-origin:center", ".perspective-origin\\:center{perspective-origin:center;}");
  assertRule("transform-origin:center", ".transform-origin\\:center{transform-origin:center;}");
  assertRule("transform-origin:top-left", ".transform-origin\\:top-left{transform-origin:top left;}");
  assertRule("transform-origin:[10px_20px]", ".transform-origin\\:\\[10px_20px\\]{transform-origin:10px 20px;}");
  // `origin:` abbrev removed
  assertRule("origin:center", "");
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
  assertRule("rotate:-45", ".rotate\\:-45{rotate:-45deg;}");
  assertRule("rotate-x:90", ".rotate-x\\:90{rotate:x 90deg;}");
  assertRule("rotate-y:90", ".rotate-y\\:90{rotate:y 90deg;}");
  assertRule("rotate-z:90", ".rotate-z\\:90{rotate:z 90deg;}");
  assertRule("rotate:none", ".rotate\\:none{rotate:none;}");
  assertRule("rotate:[0.5turn]", ".rotate\\:\\[0\\.5turn\\]{rotate:0.5turn;}");
  assertRule("rotate:$x", ".rotate\\:\\$x{rotate:var(--x);}");
  // global keyword — single-valued, no axis prefix even with rotate-x:
  assertRule("rotate:inherit", ".rotate\\:inherit{rotate:inherit;}");
  assertRule("rotate-x:inherit", ".rotate-x\\:inherit{rotate:inherit;}");
});

describe("scale", () => {
  assertRule("scale:50", ".scale\\:50{scale:50%;}");
  assertRule("scale-x:75", ".scale-x\\:75{scale:75% 1;}");
  assertRule("scale-y:75", ".scale-y\\:75{scale:1 75%;}");
  assertRule("scale-z:75", ".scale-z\\:75{scale:1 1 75%;}");
  assertRule("scale:none", ".scale\\:none{scale:none;}");
  assertRule("scale:[1.5]", ".scale\\:\\[1\\.5\\]{scale:1.5;}");
  assertRule("scale:$x", ".scale\\:\\$x{scale:var(--x);}");
  // global keyword — single-valued, never doubled across axes
  assertRule("scale:inherit", ".scale\\:inherit{scale:inherit;}");
  assertRule("scale-x:inherit", ".scale-x\\:inherit{scale:inherit;}");
});

describe("skew", () => {
  assertRule("skew-x:6", ".skew-x\\:6{transform:skewX(6deg);}");
  assertRule("skew-y:12", ".skew-y\\:12{transform:skewY(12deg);}");
  assertRule("skew-x:[0.5turn]", ".skew-x\\:\\[0\\.5turn\\]{transform:skewX(0.5turn);}");
});

describe("transform-box / style / shorthand", () => {
  assertRule("transform:border", ".transform\\:border{transform-box:border-box;}");
  assertRule("transform:flat", ".transform\\:flat{transform-style:flat;}");
  assertRule("transform:3d", ".transform\\:3d{transform-style:preserve-3d;}");
  assertRule("transform:none", ".transform\\:none{transform:none;}");
  assertRule("transform:[rotate(5deg)]", ".transform\\:\\[rotate\\(5deg\\)\\]{transform:rotate(5deg);}");
});

describe("zoom", () => {
  assertRule("zoom:normal", ".zoom\\:normal{zoom:normal;}");
  assertRule("zoom:reset", ".zoom\\:reset{zoom:reset;}");
  assertRule("zoom:150", ".zoom\\:150{zoom:150%;}");
  assertRule("zoom:[2]", ".zoom\\:\\[2\\]{zoom:2;}");
  assertRule("zoom:inherit", ".zoom\\:inherit{zoom:inherit;}");
});

describe("W3C: translate global keywords (no doubling)", () => {
  assertRule("translate:inherit", ".translate\\:inherit{translate:inherit;}");
  assertRule("translate:[inherit]", ".translate\\:\\[inherit\\]{translate:inherit;}");
  assertRule("transform:inherit", ".transform\\:inherit{transform:inherit;}");
  assertRule("backface:inherit", ".backface\\:inherit{backface-visibility:inherit;}");
});
