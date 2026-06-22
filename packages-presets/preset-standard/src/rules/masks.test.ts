import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("clip-path", () => {
  // `none` + shapes via `[…]` (underscores → spaces) + `$var` + globals; junk rejected.
  assertRule("clip-path:none", ".clip-path\\:none{clip-path:none;}");
  assertRule("clip-path:[circle(50%)]", ".clip-path\\:\\[circle\\(50\\%\\)\\]{clip-path:circle(50%);}");
  assertRule("clip-path:[inset(10px)]", ".clip-path\\:\\[inset\\(10px\\)\\]{clip-path:inset(10px);}");
  assertRule("clip-path:$x", ".clip-path\\:\\$x{clip-path:var(--x);}");
  assertRule("clip-path:inherit", ".clip-path\\:inherit{clip-path:inherit;}");
  assertRule("clip-path:foo", "");
});

describe("mask-clip", () => {
  // W3C literal `*-box` / `no-clip` + boxMap abbrevs (`border`→border-box, …, `none`→no-clip)
  assertRule("mask-clip:border-box", ".mask-clip\\:border-box{mask-clip:border-box;}");
  assertRule("mask-clip:padding-box", ".mask-clip\\:padding-box{mask-clip:padding-box;}");
  assertRule("mask-clip:content-box", ".mask-clip\\:content-box{mask-clip:content-box;}");
  assertRule("mask-clip:fill-box", ".mask-clip\\:fill-box{mask-clip:fill-box;}");
  assertRule("mask-clip:stroke-box", ".mask-clip\\:stroke-box{mask-clip:stroke-box;}");
  assertRule("mask-clip:view-box", ".mask-clip\\:view-box{mask-clip:view-box;}");
  assertRule("mask-clip:no-clip", ".mask-clip\\:no-clip{mask-clip:no-clip;}");
  assertRule("mask-clip:border", ".mask-clip\\:border{mask-clip:border-box;}");
  assertRule("mask-clip:none", ".mask-clip\\:none{mask-clip:no-clip;}");
  assertRule("mask-clip:[fill-box]", ".mask-clip\\:\\[fill-box\\]{mask-clip:fill-box;}");
  assertRule("mask-clip:$x", ".mask-clip\\:\\$x{mask-clip:var(--x);}");
  assertRule("mask-clip:inherit", ".mask-clip\\:inherit{mask-clip:inherit;}");
});

describe("mask-origin", () => {
  assertRule("mask-origin:border-box", ".mask-origin\\:border-box{mask-origin:border-box;}");
  assertRule("mask-origin:content-box", ".mask-origin\\:content-box{mask-origin:content-box;}");
  assertRule("mask-origin:fill-box", ".mask-origin\\:fill-box{mask-origin:fill-box;}");
  assertRule("mask-origin:content", ".mask-origin\\:content{mask-origin:content-box;}");
  assertRule("mask-origin:$x", ".mask-origin\\:\\$x{mask-origin:var(--x);}");
  assertRule("mask-origin:inherit", ".mask-origin\\:inherit{mask-origin:inherit;}");
});

describe("mask-repeat", () => {
  // W3C literal `repeat | repeat-x | repeat-y | space | round | no-repeat` + repeatMap abbrevs
  assertRule("mask-repeat:repeat", ".mask-repeat\\:repeat{mask-repeat:repeat;}");
  assertRule("mask-repeat:repeat-x", ".mask-repeat\\:repeat-x{mask-repeat:repeat-x;}");
  assertRule("mask-repeat:repeat-y", ".mask-repeat\\:repeat-y{mask-repeat:repeat-y;}");
  assertRule("mask-repeat:no-repeat", ".mask-repeat\\:no-repeat{mask-repeat:no-repeat;}");
  assertRule("mask-repeat:space", ".mask-repeat\\:space{mask-repeat:space;}");
  assertRule("mask-repeat:round", ".mask-repeat\\:round{mask-repeat:round;}");
  assertRule("mask-repeat:x", ".mask-repeat\\:x{mask-repeat:repeat-x;}");
  assertRule("mask-repeat:none", ".mask-repeat\\:none{mask-repeat:no-repeat;}");
  assertRule("mask-repeat:[repeat_space]", ".mask-repeat\\:\\[repeat_space\\]{mask-repeat:repeat space;}");
  assertRule("mask-repeat:$x", ".mask-repeat\\:\\$x{mask-repeat:var(--x);}");
  assertRule("mask-repeat:inherit", ".mask-repeat\\:inherit{mask-repeat:inherit;}");
});

describe("mask-type", () => {
  assertRule("mask-type:luminance", ".mask-type\\:luminance{mask-type:luminance;}");
  assertRule("mask-type:alpha", ".mask-type\\:alpha{mask-type:alpha;}");
  assertRule("mask-type:$x", ".mask-type\\:\\$x{mask-type:var(--x);}");
  assertRule("mask-type:inherit", ".mask-type\\:inherit{mask-type:inherit;}");
});

describe("mask-mode", () => {
  // W3C `alpha | luminance | match-source`; `match`→match-source
  assertRule("mask-mode:alpha", ".mask-mode\\:alpha{mask-mode:alpha;}");
  assertRule("mask-mode:luminance", ".mask-mode\\:luminance{mask-mode:luminance;}");
  assertRule("mask-mode:match-source", ".mask-mode\\:match-source{mask-mode:match-source;}");
  assertRule("mask-mode:match", ".mask-mode\\:match{mask-mode:match-source;}");
  assertRule("mask-mode:inherit", ".mask-mode\\:inherit{mask-mode:inherit;}");
});

describe("mask-size", () => {
  // W3C `cover | contain | <length-percentage> | auto`; `full`→100%
  assertRule("mask-size:cover", ".mask-size\\:cover{mask-size:cover;}");
  assertRule("mask-size:contain", ".mask-size\\:contain{mask-size:contain;}");
  assertRule("mask-size:auto", ".mask-size\\:auto{mask-size:auto;}");
  assertRule("mask-size:full", ".mask-size\\:full{mask-size:100%;}");
  assertRule("mask-size:50%", ".mask-size\\:50\\%{mask-size:50%;}");
  assertRule("mask-size:[50%_auto]", ".mask-size\\:\\[50\\%_auto\\]{mask-size:50% auto;}");
  assertRule("mask-size:inherit", ".mask-size\\:inherit{mask-size:inherit;}");
});

describe("mask-position", () => {
  // keywords/combos (placementMap) + <length-percentage>
  assertRule("mask-position:center", ".mask-position\\:center{mask-position:center;}");
  assertRule("mask-position:top-left", ".mask-position\\:top-left{mask-position:top left;}");
  assertRule("mask-position:50%", ".mask-position\\:50\\%{mask-position:50%;}");
  assertRule("mask-position:[10px_20px]", ".mask-position\\:\\[10px_20px\\]{mask-position:10px 20px;}");
  assertRule("mask-position:inherit", ".mask-position\\:inherit{mask-position:inherit;}");
});

describe("mask-composite", () => {
  // W3C `add | subtract | intersect | exclude`
  assertRule("mask-composite:add", ".mask-composite\\:add{mask-composite:add;}");
  assertRule("mask-composite:subtract", ".mask-composite\\:subtract{mask-composite:subtract;}");
  assertRule("mask-composite:intersect", ".mask-composite\\:intersect{mask-composite:intersect;}");
  assertRule("mask-composite:exclude", ".mask-composite\\:exclude{mask-composite:exclude;}");
  assertRule("mask-composite:inherit", ".mask-composite\\:inherit{mask-composite:inherit;}");
});

describe("mask-image", () => {
  // W3C `none | <image>`; images via [...]
  assertRule("mask-image:none", ".mask-image\\:none{mask-image:none;}");
  assertRule("mask-image:[url(x.png)]", ".mask-image\\:\\[url\\(x\\.png\\)\\]{mask-image:url(x.png);}");
  assertRule("mask-image:[linear-gradient(red,blue)]", ".mask-image\\:\\[linear-gradient\\(red\\,blue\\)\\]{mask-image:linear-gradient(red,blue);}");
  assertRule("mask-image:$x", ".mask-image\\:\\$x{mask-image:var(--x);}");
  assertRule("mask-image:inherit", ".mask-image\\:inherit{mask-image:inherit;}");
});
