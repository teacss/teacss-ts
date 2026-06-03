import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("opacity (opacity / op)", () => {
  // W3C `<number> | <percentage>`. Integer → 0–100 percentage scale; decimal → number; both prefixes.
  assertRule("op:50", ".op\\:50{opacity:50%;}");
  assertRule("opacity:50", ".opacity\\:50{opacity:50%;}");
  assertRule("op:0", ".op\\:0{opacity:0%;}");
  assertRule("op:100", ".op\\:100{opacity:100%;}");
  // decimal → number (not `0.5%`)
  assertRule("op:0.5", ".op\\:0\\.5{opacity:0.5;}");
  assertRule("op:.5", ".op\\:\\.5{opacity:.5;}");
  assertRule("op:0.05", ".op\\:0\\.05{opacity:0.05;}");
  // explicit percentage / arbitrary / $var / global
  assertRule("op:50%", ".op\\:50\\%{opacity:50%;}");
  assertRule("op:[0.5]", ".op\\:\\[0\\.5\\]{opacity:0.5;}");
  assertRule("opacity:$x", ".opacity\\:\\$x{opacity:var(--x);}");
  assertRule("opacity:inherit", ".opacity\\:inherit{opacity:inherit;}");
});

describe("mix-blend-mode (mix-blend-mode / mix-blend)", () => {
  // W3C `<blend-mode>` (16) + plus-darker/plus-lighter; full + abbrev prefixes
  assertRule("mix-blend-mode:multiply", ".mix-blend-mode\\:multiply{mix-blend-mode:multiply;}");
  assertRule("mix-blend-mode:normal", ".mix-blend-mode\\:normal{mix-blend-mode:normal;}");
  assertRule("mix-blend-mode:luminosity", ".mix-blend-mode\\:luminosity{mix-blend-mode:luminosity;}");
  assertRule("mix-blend-mode:plus-darker", ".mix-blend-mode\\:plus-darker{mix-blend-mode:plus-darker;}");
  assertRule("mix-blend-mode:plus-lighter", ".mix-blend-mode\\:plus-lighter{mix-blend-mode:plus-lighter;}");
  assertRule("mix-blend:multiply", ".mix-blend\\:multiply{mix-blend-mode:multiply;}");
  assertRule("mix-blend:screen", ".mix-blend\\:screen{mix-blend-mode:screen;}");
  // arbitrary / $var / global
  assertRule("mix-blend-mode:[multiply]", ".mix-blend-mode\\:\\[multiply\\]{mix-blend-mode:multiply;}");
  assertRule("mix-blend:$x", ".mix-blend\\:\\$x{mix-blend-mode:var(--x);}");
  assertRule("mix-blend-mode:inherit", ".mix-blend-mode\\:inherit{mix-blend-mode:inherit;}");
});

describe("box-shadow (shadow)", () => {
  // `none` + themed scale (px / 1x…6x) → box-shadow (multi-layer joined with `,`)
  assertRule("shadow:none", ".shadow\\:none{box-shadow:0 0 #0000;}");
  assertRule("shadow:px", ".shadow\\:px{box-shadow:0 0 0 1px rgb(0 0 0 / 0.06);}");
  assertRule("shadow:1x", ".shadow\\:1x{box-shadow:0 1.5px 2px 0 rgb(0 0 0 / 0.06),0 1.5px 2px 0 rgb(0 0 0 / 0.06);}");
  assertRule("shadow:2x", ".shadow\\:2x{box-shadow:0 0 0 0.5px rgb(0 0 0 / 0.04),0 1px 1px 0 rgb(0 0 0 / 0.06),0 2px 1px -1px rgb(0 0 0 / 0.04),0 1px 3px 0 rgb(0 0 0 / 0.04);}");
  assertRule("shadow:6x", ".shadow\\:6x{box-shadow:0 12px 60px rgb(0 0 0 / 0.12),0 16px 64px rgb(0 0 0 / 0.06),0 16px 36px -20px rgb(0 0 0 / 0.28);}");
  // arbitrary shadow / $var / global
  assertRule("shadow:[0_1px_2px_red]", ".shadow\\:\\[0_1px_2px_red\\]{box-shadow:0 1px 2px red;}");
  assertRule("shadow:$x", ".shadow\\:\\$x{box-shadow:var(--x);}");
  assertRule("shadow:inherit", ".shadow\\:inherit{box-shadow:inherit;}");
  // a color value → the shadow color (--T-shadow-color), with palette/current/opacity
  assertRule("shadow:red-09", ".shadow\\:red-09{--T-shadow-color:var(--color-red-09);}");
  assertRule("shadow:current", ".shadow\\:current{--T-shadow-color:currentColor;}");
  assertRule("shadow:red-09/50", ".shadow\\:red-09\\/50{--T-shadow-color:color-mix(in oklab, var(--color-red-09) 50%, transparent);}");
});

describe("inset-shadow", () => {
  // themed insetShadow scale (none / px / 1x…3x) → inset box-shadow (multi-layer joined with `,`)
  assertRule("inset-shadow:none", ".inset-shadow\\:none{box-shadow:inset 0 0 rgb(0 0 0 / 0);}");
  assertRule("inset-shadow:px", ".inset-shadow\\:px{box-shadow:inset 0 0 0 1px rgb(0 0 0 / 0.06);}");
  assertRule("inset-shadow:1x", ".inset-shadow\\:1x{box-shadow:inset 0 1.5px 2px 0 rgb(0 0 0 / 0.06);}");
  assertRule("inset-shadow:2x", ".inset-shadow\\:2x{box-shadow:inset 0 1px 1px 0 rgb(0 0 0 / 0.06),inset 0 2px 1px -1px rgb(0 0 0 / 0.04);}");
  assertRule("inset-shadow:3x", ".inset-shadow\\:3x{box-shadow:inset 0 2px 3px -2px rgb(0 0 0 / 0.06),inset 0 3px 12px -4px rgb(0 0 0 / 0.08);}");
  // arbitrary / $var / global
  assertRule("inset-shadow:[inset_0_2px_4px_red]", ".inset-shadow\\:\\[inset_0_2px_4px_red\\]{box-shadow:inset 0 2px 4px red;}");
  assertRule("inset-shadow:$x", ".inset-shadow\\:\\$x{box-shadow:var(--x);}");
  assertRule("inset-shadow:inherit", ".inset-shadow\\:inherit{box-shadow:inherit;}");
});

describe("text-shadow", () => {
  // `none` + themed scale (1x…5x) → text-shadow (multi-layer joined with `,`)
  assertRule("text-shadow:none", ".text-shadow\\:none{text-shadow:0 0 #0000;}");
  assertRule("text-shadow:1x", ".text-shadow\\:1x{text-shadow:0 1px 0 rgb(0 0 0 / 0.15);}");
  assertRule("text-shadow:2x", ".text-shadow\\:2x{text-shadow:0 1px 1px rgb(0 0 0 / 0.2);}");
  assertRule("text-shadow:5x", ".text-shadow\\:5x{text-shadow:0 1px 2px rgb(0 0 0 / 0.1),0 3px 2px rgb(0 0 0 / 0.1),0 4px 8px rgb(0 0 0 / 0.1);}");
  // arbitrary / $var / global
  assertRule("text-shadow:[0_1px_2px_red]", ".text-shadow\\:\\[0_1px_2px_red\\]{text-shadow:0 1px 2px red;}");
  assertRule("text-shadow:$x", ".text-shadow\\:\\$x{text-shadow:var(--x);}");
  assertRule("text-shadow:inherit", ".text-shadow\\:inherit{text-shadow:inherit;}");
});

// box-shadow ring composition: an offset gap then the ring. `OFFSET` is the fixed offset-shadow layer.
const OFFSET = "0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff)";

describe("ring (box-shadow composition)", () => {
  // bare → 1px; `ring:<width>` (bare number → px, arbitrary, $var). Width goes into calc(<w> + offset).
  assertRule("ring", `.ring{box-shadow:${OFFSET}, 0 0 0 calc(1px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);}`);
  assertRule("ring:2", `.ring\\:2{box-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);}`);
  assertRule("ring:0", `.ring\\:0{box-shadow:${OFFSET}, 0 0 0 calc(0px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);}`);
  assertRule("ring:[3px]", `.ring\\:\\[3px\\]{box-shadow:${OFFSET}, 0 0 0 calc(3px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);}`);
  assertRule("ring:$x", `.ring\\:\\$x{box-shadow:${OFFSET}, 0 0 0 calc(var(--x) + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);}`);
});

describe("inset-ring / ring-color / ring-offset / ring-offset-color", () => {
  assertRule("inset-ring", `.inset-ring{box-shadow:${OFFSET}, inset 0 0 0 calc(1px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);}`);
  assertRule("inset-ring:2", `.inset-ring\\:2{box-shadow:${OFFSET}, inset 0 0 0 calc(2px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);}`);
  assertRule("ring-color:blue-09", ".ring-color\\:blue-09{--T-ring-color:var(--color-blue-09);}");
  assertRule("ring-offset:2", ".ring-offset\\:2{--T-ring-offset-width:2px;}");
  assertRule("ring-offset-color:red-09", ".ring-offset-color\\:red-09{--T-ring-offset-color:var(--color-red-09);}");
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
  assertRule("mask-repeat:no-repeat", ".mask-repeat\\:no-repeat{mask-repeat:no-repeat;}");
  assertRule("mask-repeat:space", ".mask-repeat\\:space{mask-repeat:space;}");
  assertRule("mask-repeat:round", ".mask-repeat\\:round{mask-repeat:round;}");
  assertRule("mask-repeat:x", ".mask-repeat\\:x{mask-repeat:repeat-x;}");
  assertRule("mask-repeat:none", ".mask-repeat\\:none{mask-repeat:no-repeat;}");
  assertRule("mask-repeat:[repeat_space]", ".mask-repeat\\:\\[repeat_space\\]{mask-repeat:repeat space;}");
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

describe("W3C: global keywords", () => {
  assertRule("op:inherit", ".op\\:inherit{opacity:inherit;}");
  assertRule("mix-blend:inherit", ".mix-blend\\:inherit{mix-blend-mode:inherit;}");
  assertRule("mask-clip:inherit", ".mask-clip\\:inherit{mask-clip:inherit;}");
  assertRule("shadow:inherit", ".shadow\\:inherit{box-shadow:inherit;}");
});
