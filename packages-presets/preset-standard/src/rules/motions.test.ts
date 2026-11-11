import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("offset-path", () => {
  assertRule("offset-path:none", ".offset-path\\:none{offset-path:none;}");
  assertRule("offset-path:[ray(45deg)]", ".offset-path\\:\\[ray\\(45deg\\)\\]{offset-path:ray(45deg);}");
  assertRule("offset-path:[circle(50%)]", ".offset-path\\:\\[circle\\(50\\%\\)\\]{offset-path:circle(50%);}");
  assertRule("offset-path:border-box", ".offset-path\\:border-box{offset-path:border-box;}");
  assertRule("offset-path:fill-box", ".offset-path\\:fill-box{offset-path:fill-box;}");
  assertRule("offset-path:$x", ".offset-path\\:\\$x{offset-path:var(--x);}");
  assertRule("offset-path:inherit", ".offset-path\\:inherit{offset-path:inherit;}");
  assertRule("offset-path:garbage", "");
});

describe("offset-distance", () => {
  // Bare numbers ride the shared --spacing scale with spacing theme keys,
  // like every other spacing-scale length utility.
  assertRule("offset-distance:0", ".offset-distance\\:0{offset-distance:0;}");
  assertRule("offset-distance:2", ".offset-distance\\:2{offset-distance:calc(var(--spacing) * 2);}");
  assertRule("offset-distance:10", ".offset-distance\\:10{offset-distance:calc(var(--spacing) * 10);}");
  assertRule("offset-distance:1x", ".offset-distance\\:1x{offset-distance:var(--spacing-1x);}");
  assertRule("offset-distance:50%", ".offset-distance\\:50\\%{offset-distance:50%;}");
  assertRule("offset-distance:100%", ".offset-distance\\:100\\%{offset-distance:100%;}");
  assertRule("offset-distance:-10", ".offset-distance\\:-10{offset-distance:calc(var(--spacing) * -10);}");
  assertRule("offset-distance:+2px", ".offset-distance\\:\\+2px{offset-distance:2px;}");
  assertRule("offset-distance:1e2px", ".offset-distance\\:1e2px{offset-distance:100px;}");
  assertRule("offset-distance:1Q", ".offset-distance\\:1Q{offset-distance:1Q;}");
  assertRule("offset-distance:10rpx", ".offset-distance\\:10rpx{offset-distance:10rpx;}");
  assertRule("offset-distance:+.5", ".offset-distance\\:\\+\\.5{offset-distance:calc(var(--spacing) * 0.5);}");
  assertRule("offset-distance:1e2", ".offset-distance\\:1e2{offset-distance:calc(var(--spacing) * 100);}");
  assertRule("offset-distance:[10px]", ".offset-distance\\:\\[10px\\]{offset-distance:10px;}");
  assertRule("offset-distance:[foo]", ".offset-distance\\:\\[foo\\]{offset-distance:foo;}");
  assertRule("offset-distance:[10px_20px]", "");
  assertRule("offset-distance:$x", ".offset-distance\\:\\$x{offset-distance:var(--x);}");
  assertRule("offset-distance:inherit", ".offset-distance\\:inherit{offset-distance:inherit;}");
  assertRule("offset-distance:unset", ".offset-distance\\:unset{offset-distance:unset;}");
  assertRule("offset-distance:garbage", "");
});

describe("offset-rotate", () => {
  assertRule("offset-rotate:auto", ".offset-rotate\\:auto{offset-rotate:auto;}");
  assertRule("offset-rotate:reverse", ".offset-rotate\\:reverse{offset-rotate:reverse;}");
  assertRule("offset-rotate:90", ".offset-rotate\\:90{offset-rotate:90deg;}");
  assertRule("offset-rotate:90deg", ".offset-rotate\\:90deg{offset-rotate:90deg;}");
  // The offset-rotate grammar has no unitless zero, so bare 0 emits as 0deg.
  assertRule("offset-rotate:0", ".offset-rotate\\:0{offset-rotate:0deg;}");
  assertRule("offset-rotate:[0]", ".offset-rotate\\:\\[0\\]{offset-rotate:0deg;}");
  assertRule("offset-rotate:[auto_0]", ".offset-rotate\\:\\[auto_0\\]{offset-rotate:auto 0deg;}");
  assertRule("offset-rotate:[auto_90deg]", ".offset-rotate\\:\\[auto_90deg\\]{offset-rotate:auto 90deg;}");
  assertRule("offset-rotate:[90deg_auto]", ".offset-rotate\\:\\[90deg_auto\\]{offset-rotate:90deg auto;}");
  assertRule("offset-rotate:[auto_reverse]", "");
  assertRule("offset-rotate:[foo]", "");
  assertRule("offset-rotate:$x", ".offset-rotate\\:\\$x{offset-rotate:var(--x);}");
  assertRule("offset-rotate:inherit", ".offset-rotate\\:inherit{offset-rotate:inherit;}");
  assertRule("offset-rotate:unset", ".offset-rotate\\:unset{offset-rotate:unset;}");
  assertRule("offset-rotate:garbage", "");
});

describe("offset-anchor", () => {
  assertRule("offset-anchor:auto", ".offset-anchor\\:auto{offset-anchor:auto;}");
  assertRule("offset-anchor:center", ".offset-anchor\\:center{offset-anchor:center;}");
  assertRule("offset-anchor:top-left", ".offset-anchor\\:top-left{offset-anchor:top left;}");
  assertRule("offset-anchor:[top_left]", ".offset-anchor\\:\\[top_left\\]{offset-anchor:top left;}");
  assertRule("offset-anchor:$x", ".offset-anchor\\:\\$x{offset-anchor:var(--x);}");
  assertRule("offset-anchor:inherit", ".offset-anchor\\:inherit{offset-anchor:inherit;}");
  assertRule("offset-anchor:unset", ".offset-anchor\\:unset{offset-anchor:unset;}");
  assertRule("offset-anchor:garbage", "");
});

describe("offset-position", () => {
  assertRule("offset-position:normal", ".offset-position\\:normal{offset-position:normal;}");
  assertRule("offset-position:auto", ".offset-position\\:auto{offset-position:auto;}");
  assertRule("offset-position:top-left", ".offset-position\\:top-left{offset-position:top left;}");
  assertRule("offset-position:[top_left]", ".offset-position\\:\\[top_left\\]{offset-position:top left;}");
  assertRule("offset-position:$x", ".offset-position\\:\\$x{offset-position:var(--x);}");
  assertRule("offset-position:inherit", ".offset-position\\:inherit{offset-position:inherit;}");
  assertRule("offset-position:unset", ".offset-position\\:unset{offset-position:unset;}");
  assertRule("offset-position:garbage", "");
});

describe("rpx is a length wherever a length is accepted", () => {
  assertRule("offset-distance:-10rpx", ".offset-distance\\:-10rpx{offset-distance:-10rpx;}");
});
