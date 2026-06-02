import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("opacity", () => {
  assertRule("op:50", ".op\\:50{opacity:50%;}");
  assertRule("opacity:50", ".opacity\\:50{opacity:50%;}");
  assertRule("op:[0.5]", ".op\\:\\[0\\.5\\]{opacity:0.5;}");
});

describe("mix-blend-mode", () => {
  assertRule("mix-blend:multiply", ".mix-blend\\:multiply{mix-blend-mode:multiply;}");
  assertRule("mix-blend:screen", ".mix-blend\\:screen{mix-blend-mode:screen;}");
});

describe("box-shadow", () => {
  assertRule("shadow:none", ".shadow\\:none{box-shadow:0 0 #0000;}");
  assertRule("shadow:2x", ".shadow\\:2x{box-shadow:0 0 0 0.5px rgb(0 0 0 / 0.04),0 1px 1px 0 rgb(0 0 0 / 0.06),0 2px 1px -1px rgb(0 0 0 / 0.04),0 1px 3px 0 rgb(0 0 0 / 0.04);}");
  assertRule("shadow:[0_1px_2px_red]", ".shadow\\:\\[0_1px_2px_red\\]{box-shadow:0 1px 2px red;}");
  assertRule("inset-shadow:1x", ".inset-shadow\\:1x{box-shadow:inset 0 1.5px 2px 0 rgb(0 0 0 / 0.06);}");
});

describe("text-shadow", () => {
  assertRule("text-shadow:none", ".text-shadow\\:none{text-shadow:0 0 #0000;}");
  assertRule("text-shadow:2x", ".text-shadow\\:2x{text-shadow:0 1px 1px rgb(0 0 0 / 0.2);}");
});

describe("ring (with offset composition)", () => {
  const OFFSET = "0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff)";
  assertRule("ring", `.ring{box-shadow:${OFFSET}, 0 0 0 calc(1px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);}`);
  assertRule("ring:2", `.ring\\:2{box-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);}`);
  assertRule("inset-ring", `.inset-ring{box-shadow:${OFFSET}, inset 0 0 0 calc(1px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);}`);
  assertRule("inset-ring:2", `.inset-ring\\:2{box-shadow:${OFFSET}, inset 0 0 0 calc(2px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);}`);
  assertRule("ring-color:blue-09", ".ring-color\\:blue-09{--T-ring-color:var(--color-blue-09);}");
  assertRule("ring-offset:2", ".ring-offset\\:2{--T-ring-offset-width:2px;}");
  assertRule("ring-offset-color:red-09", ".ring-offset-color\\:red-09{--T-ring-offset-color:var(--color-red-09);}");
});

describe("mask", () => {
  assertRule("mask-clip:border", ".mask-clip\\:border{mask-clip:border-box;}");
  assertRule("mask-clip:none", ".mask-clip\\:none{mask-clip:no-clip;}");
  assertRule("mask-origin:content", ".mask-origin\\:content{mask-origin:content-box;}");
  assertRule("mask-repeat:x", ".mask-repeat\\:x{mask-repeat:repeat-x;}");
  assertRule("mask-type:alpha", ".mask-type\\:alpha{mask-type:alpha;}");
  assertRule("mask-mode:match", ".mask-mode\\:match{mask-mode:match-source;}");
  assertRule("mask-size:cover", ".mask-size\\:cover{mask-size:cover;}");
  assertRule("mask-size:full", ".mask-size\\:full{mask-size:100%;}");
  assertRule("mask-position:center", ".mask-position\\:center{mask-position:center;}");
  assertRule("mask-composite:add", ".mask-composite\\:add{mask-composite:add;}");
  assertRule("mask-image:[url(x.png)]", ".mask-image\\:\\[url\\(x\\.png\\)\\]{mask-image:url(x.png);}");
});

describe("W3C: global keywords", () => {
  assertRule("op:inherit", ".op\\:inherit{opacity:inherit;}");
  assertRule("mix-blend:inherit", ".mix-blend\\:inherit{mix-blend-mode:inherit;}");
  assertRule("mask-clip:inherit", ".mask-clip\\:inherit{mask-clip:inherit;}");
  assertRule("shadow:inherit", ".shadow\\:inherit{box-shadow:inherit;}");
});
