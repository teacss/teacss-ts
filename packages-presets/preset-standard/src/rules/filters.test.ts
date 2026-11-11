import { describe, expect, it } from "bun:test";
import { createAutocomplete } from "@teacss/autocomplete";
import { assertRule, testerPromise } from "../../tests/testers";

const F = "var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,)";
const B = "var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,)";

describe("filter explicit values + globals", () => {
  assertRule("filter", "");
  assertRule("backdrop-filter", "");

  assertRule("filter:none", ".filter\\:none{filter:none;}");
  assertRule("filter:inherit", ".filter\\:inherit{filter:inherit;}");

  assertRule("backdrop-filter:none", ".backdrop-filter\\:none{-webkit-backdrop-filter:none;backdrop-filter:none;}");
  assertRule("backdrop-filter:inherit", ".backdrop-filter\\:inherit{-webkit-backdrop-filter:inherit;backdrop-filter:inherit;}");
});

describe("filter functions take a value; there is no empty form", () => {
  assertRule(["blur:", "brightness:", "contrast:", "grayscale:", "hue-rotate:", "invert:", "filter-opacity:", "saturate:", "sepia:", "drop-shadow:"], "");
  assertRule(["backdrop-blur:", "backdrop-brightness:", "backdrop-contrast:", "backdrop-grayscale:", "backdrop-hue-rotate:", "backdrop-invert:", "backdrop-opacity:", "backdrop-saturate:", "backdrop-sepia:"], "");
});

describe("filter sub-filters (colon syntax)", () => {
  assertRule("blur:2x", `.blur\\:2x{--T-blur:blur(var(--blur-2x));filter:${F};}`);
  assertRule("blur:[2px]", `.blur\\:\\[2px\\]{--T-blur:blur(2px);filter:${F};}`);
  assertRule("blur:$x", `.blur\\:\\$x{--T-blur:blur(var(--x));filter:${F};}`);
  assertRule("blur:2px", `.blur\\:2px{--T-blur:blur(2px);filter:${F};}`);
  assertRule("blur:2", `.blur\\:2{--T-blur:blur(2px);filter:${F};}`);
  assertRule("blur:0", `.blur\\:0{--T-blur:blur(0px);filter:${F};}`);
  assertRule("blur:1.5rem", `.blur\\:1\\.5rem{--T-blur:blur(1.5rem);filter:${F};}`);
  // Signed and exponent spellings resolve through the shared number
  // resolver, which normalizes the numeric text.
  assertRule("blur:+2px", `.blur\\:\\+2px{--T-blur:blur(2px);filter:${F};}`);
  assertRule("blur:+.5px", `.blur\\:\\+\\.5px{--T-blur:blur(0.5px);filter:${F};}`);
  assertRule("blur:1e2px", `.blur\\:1e2px{--T-blur:blur(100px);filter:${F};}`);
  assertRule("blur:1Q", `.blur\\:1Q{--T-blur:blur(1Q);filter:${F};}`);
  assertRule("blur:2rpx", `.blur\\:2rpx{--T-blur:blur(2rpx);filter:${F};}`);
  assertRule("blur:50%", "");
  // Raw escape hatch: the length-type gate binds bare spellings only.
  assertRule("blur:[50%]", `.blur\\:\\[50\\%\\]{--T-blur:blur(50%);filter:${F};}`);
  assertRule("blur:[calc(50%)]", `.blur\\:\\[calc\\(50\\%\\)\\]{--T-blur:blur(calc(50%));filter:${F};}`);
  assertRule("blur:[1px_2px]", "");
  assertRule("blur:[calc(2px_+_1px)]", `.blur\\:\\[calc\\(2px_\\+_1px\\)\\]{--T-blur:blur(calc(2px + 1px));filter:${F};}`);
  assertRule("blur:[--blur()]", `.blur\\:\\[--blur\\(\\)\\]{--T-blur:blur(--blur());filter:${F};}`);
  assertRule("blur:[calc-interpolate(50%,_0%:_1px,_100%:_3px)]", `.blur\\:\\[calc-interpolate\\(50\\%\\,_0\\%\\:_1px\\,_100\\%\\:_3px\\)\\]{--T-blur:blur(calc-interpolate(50%, 0%: 1px, 100%: 3px));filter:${F};}`);
  assertRule("blur:[inherit(--blur,_1px)]", `.blur\\:\\[inherit\\(--blur\\,_1px\\)\\]{--T-blur:blur(inherit(--blur, 1px));filter:${F};}`);
  assertRule("blur:[random(0px,_10px)]", `.blur\\:\\[random\\(0px\\,_10px\\)\\]{--T-blur:blur(random(0px, 10px));filter:${F};}`);
  assertRule("blur:[random(--blur_element-scoped,_0px,_10px,_1px)]", `.blur\\:\\[random\\(--blur_element-scoped\\,_0px\\,_10px\\,_1px\\)\\]{--T-blur:blur(random(--blur element-scoped, 0px, 10px, 1px));filter:${F};}`);
  assertRule("blur:[random(fixed_0.5,_0px,_10px)]", `.blur\\:\\[random\\(fixed_0\\.5\\,_0px\\,_10px\\)\\]{--T-blur:blur(random(fixed 0.5, 0px, 10px));filter:${F};}`);
  assertRule("blur:[random(0px,_10deg)]", `.blur\\:\\[random\\(0px\\,_10deg\\)\\]{--T-blur:blur(random(0px, 10deg));filter:${F};}`);
  assertRule("blur:[random(0px,_10px,_1deg)]", `.blur\\:\\[random\\(0px\\,_10px\\,_1deg\\)\\]{--T-blur:blur(random(0px, 10px, 1deg));filter:${F};}`);
  assertRule("blur:[calc(sibling-count()_*_1px)]", `.blur\\:\\[calc\\(sibling-count\\(\\)_\\*_1px\\)\\]{--T-blur:blur(calc(sibling-count() * 1px));filter:${F};}`);
  assertRule("blur:[attr(data-blur_px)]", `.blur\\:\\[attr\\(data-blur_px\\)\\]{--T-blur:blur(attr(data-blur px));filter:${F};}`);
  assertRule("blur:[none]", `.blur\\:\\[none\\]{--T-blur:blur(none);filter:${F};}`);
  assertRule("blur:[10px_20px]", "");
  assertRule("blur:-1", "");
  assertRule("blur:-1e2px", "");
  assertRule("blur:[-1px]", `.blur\\:\\[-1px\\]{--T-blur:blur(-1px);filter:${F};}`);
  assertRule("blur", "");
  assertRule("brightness:0", `.brightness\\:0{--T-brightness:brightness(0%);filter:${F};}`);
  assertRule("brightness:50", `.brightness\\:50{--T-brightness:brightness(50%);filter:${F};}`);
  assertRule("brightness:100", `.brightness\\:100{--T-brightness:brightness(100%);filter:${F};}`);
  assertRule("brightness:200", `.brightness\\:200{--T-brightness:brightness(200%);filter:${F};}`);
  assertRule("brightness:+.5", `.brightness\\:\\+\\.5{--T-brightness:brightness(+.5%);filter:${F};}`);
  assertRule("brightness:1e-1", `.brightness\\:1e-1{--T-brightness:brightness(1e-1%);filter:${F};}`);
  assertRule("brightness:[1.5]", `.brightness\\:\\[1\\.5\\]{--T-brightness:brightness(1.5);filter:${F};}`);
  assertRule("brightness:[120%]", `.brightness\\:\\[120\\%\\]{--T-brightness:brightness(120%);filter:${F};}`);
  assertRule("brightness:[calc(1_+_.5)]", `.brightness\\:\\[calc\\(1_\\+_\\.5\\)\\]{--T-brightness:brightness(calc(1 + .5));filter:${F};}`);
  assertRule("brightness:[progress(50,_0,_100)]", `.brightness\\:\\[progress\\(50\\,_0\\,_100\\)\\]{--T-brightness:brightness(progress(50, 0, 100));filter:${F};}`);
  assertRule("brightness:[progress(no-clamp_150,_0,_100)]", `.brightness\\:\\[progress\\(no-clamp_150\\,_0\\,_100\\)\\]{--T-brightness:brightness(progress(no-clamp 150, 0, 100));filter:${F};}`);
  assertRule("brightness:[progress(50px,_0px,_100px)]", `.brightness\\:\\[progress\\(50px\\,_0px\\,_100px\\)\\]{--T-brightness:brightness(progress(50px, 0px, 100px));filter:${F};}`);
  assertRule("brightness:[progress(50px,_0,_100px)]", `.brightness\\:\\[progress\\(50px\\,_0\\,_100px\\)\\]{--T-brightness:brightness(progress(50px, 0, 100px));filter:${F};}`);
  assertRule("brightness:[progress(1s,_0s,_2s)]", `.brightness\\:\\[progress\\(1s\\,_0s\\,_2s\\)\\]{--T-brightness:brightness(progress(1s, 0s, 2s));filter:${F};}`);
  assertRule("brightness:[progress(1px_*_1px,_0px_*_1px,_2px_*_1px)]", `.brightness\\:\\[progress\\(1px_\\*_1px\\,_0px_\\*_1px\\,_2px_\\*_1px\\)\\]{--T-brightness:brightness(progress(1px * 1px, 0px * 1px, 2px * 1px));filter:${F};}`);
  assertRule("brightness:[sign(1px_*_1px)]", `.brightness\\:\\[sign\\(1px_\\*_1px\\)\\]{--T-brightness:brightness(sign(1px * 1px));filter:${F};}`);
  assertRule("brightness:[if(else:_1)]", `.brightness\\:\\[if\\(else\\:_1\\)\\]{--T-brightness:brightness(if(else: 1));filter:${F};}`);
  assertRule("brightness:[first-valid(1,_2)]", `.brightness\\:\\[first-valid\\(1\\,_2\\)\\]{--T-brightness:brightness(first-valid(1, 2));filter:${F};}`);
  assertRule("brightness:[sibling-index()]", `.brightness\\:\\[sibling-index\\(\\)\\]{--T-brightness:brightness(sibling-index());filter:${F};}`);
  assertRule("brightness:[10px]", `.brightness\\:\\[10px\\]{--T-brightness:brightness(10px);filter:${F};}`);
  assertRule("brightness:$x", `.brightness\\:\\$x{--T-brightness:brightness(var(--x));filter:${F};}`);
  assertRule("brightness:-1", "");
  assertRule("brightness:-1e-1", "");
  assertRule("brightness:[-1]", `.brightness\\:\\[-1\\]{--T-brightness:brightness(-1);filter:${F};}`);
  assertRule("contrast:125", `.contrast\\:125{--T-contrast:contrast(125%);filter:${F};}`);
  assertRule("contrast:.5", `.contrast\\:\\.5{--T-contrast:contrast(.5%);filter:${F};}`);
  assertRule("contrast:1e-1", `.contrast\\:1e-1{--T-contrast:contrast(1e-1%);filter:${F};}`);
  assertRule("contrast:[2]", `.contrast\\:\\[2\\]{--T-contrast:contrast(2);filter:${F};}`);
  assertRule("contrast:[none]", `.contrast\\:\\[none\\]{--T-contrast:contrast(none);filter:${F};}`);
  assertRule("contrast:$x", `.contrast\\:\\$x{--T-contrast:contrast(var(--x));filter:${F};}`);
  assertRule("contrast:-1", "");
  assertRule("contrast:[-1%]", `.contrast\\:\\[-1\\%\\]{--T-contrast:contrast(-1%);filter:${F};}`);
  assertRule("saturate:150", `.saturate\\:150{--T-saturate:saturate(150%);filter:${F};}`);
  assertRule("saturate:+2", `.saturate\\:\\+2{--T-saturate:saturate(+2%);filter:${F};}`);
  assertRule("saturate:1e2", `.saturate\\:1e2{--T-saturate:saturate(1e2%);filter:${F};}`);
  assertRule("saturate:[0.5]", `.saturate\\:\\[0\\.5\\]{--T-saturate:saturate(0.5);filter:${F};}`);
  assertRule("saturate:$x", `.saturate\\:\\$x{--T-saturate:saturate(var(--x));filter:${F};}`);
  assertRule("saturate:-1", "");
  assertRule("saturate:-1e2", "");

  assertRule("grayscale", "");
  assertRule("grayscale:0", `.grayscale\\:0{--T-grayscale:grayscale(0%);filter:${F};}`);
  assertRule("grayscale:50", `.grayscale\\:50{--T-grayscale:grayscale(50%);filter:${F};}`);
  assertRule("grayscale:100", `.grayscale\\:100{--T-grayscale:grayscale(100%);filter:${F};}`);
  assertRule("grayscale:101", `.grayscale\\:101{--T-grayscale:grayscale(101%);filter:${F};}`);
  assertRule("grayscale:.5", `.grayscale\\:\\.5{--T-grayscale:grayscale(.5%);filter:${F};}`);
  assertRule("grayscale:1e-1", `.grayscale\\:1e-1{--T-grayscale:grayscale(1e-1%);filter:${F};}`);
  assertRule("grayscale:[0.5]", `.grayscale\\:\\[0\\.5\\]{--T-grayscale:grayscale(0.5);filter:${F};}`);
  assertRule("grayscale:$x", `.grayscale\\:\\$x{--T-grayscale:grayscale(var(--x));filter:${F};}`);
  assertRule("grayscale:-1", "");
  assertRule("grayscale:[-0.5]", `.grayscale\\:\\[-0\\.5\\]{--T-grayscale:grayscale(-0.5);filter:${F};}`);
  assertRule("invert", "");
  assertRule("invert:0", `.invert\\:0{--T-invert:invert(0%);filter:${F};}`);
  assertRule("invert:25", `.invert\\:25{--T-invert:invert(25%);filter:${F};}`);
  assertRule("invert:100", `.invert\\:100{--T-invert:invert(100%);filter:${F};}`);
  assertRule("invert:150", `.invert\\:150{--T-invert:invert(150%);filter:${F};}`);
  assertRule("invert:.5", `.invert\\:\\.5{--T-invert:invert(.5%);filter:${F};}`);
  assertRule("invert:1e-1", `.invert\\:1e-1{--T-invert:invert(1e-1%);filter:${F};}`);
  assertRule("invert:[0.3]", `.invert\\:\\[0\\.3\\]{--T-invert:invert(0.3);filter:${F};}`);
  assertRule("invert:$x", `.invert\\:\\$x{--T-invert:invert(var(--x));filter:${F};}`);
  assertRule("invert:-1", "");
  assertRule("sepia", "");
  assertRule("sepia:100", `.sepia\\:100{--T-sepia:sepia(100%);filter:${F};}`);
  assertRule("sepia:50", `.sepia\\:50{--T-sepia:sepia(50%);filter:${F};}`);
  assertRule("sepia:150", `.sepia\\:150{--T-sepia:sepia(150%);filter:${F};}`);
  assertRule("sepia:.5", `.sepia\\:\\.5{--T-sepia:sepia(.5%);filter:${F};}`);
  assertRule("sepia:1e-1", `.sepia\\:1e-1{--T-sepia:sepia(1e-1%);filter:${F};}`);
  assertRule("sepia:[0.8]", `.sepia\\:\\[0\\.8\\]{--T-sepia:sepia(0.8);filter:${F};}`);
  assertRule("sepia:$x", `.sepia\\:\\$x{--T-sepia:sepia(var(--x));filter:${F};}`);
  assertRule("sepia:-1", "");

  assertRule("hue-rotate:90", `.hue-rotate\\:90{--T-hue-rotate:hue-rotate(90deg);filter:${F};}`);
  assertRule("hue-rotate:0", `.hue-rotate\\:0{--T-hue-rotate:hue-rotate(0);filter:${F};}`);
  assertRule("hue-rotate:-45", `.hue-rotate\\:-45{--T-hue-rotate:hue-rotate(-45deg);filter:${F};}`);
  assertRule("hue-rotate:0.5", `.hue-rotate\\:0\\.5{--T-hue-rotate:hue-rotate(0.5deg);filter:${F};}`);
  assertRule("hue-rotate:90deg", `.hue-rotate\\:90deg{--T-hue-rotate:hue-rotate(90deg);filter:${F};}`);
  assertRule("hue-rotate:0.5turn", `.hue-rotate\\:0\\.5turn{--T-hue-rotate:hue-rotate(0.5turn);filter:${F};}`);
  assertRule("hue-rotate:1.5rad", `.hue-rotate\\:1\\.5rad{--T-hue-rotate:hue-rotate(1.5rad);filter:${F};}`);
  assertRule("hue-rotate:100grad", `.hue-rotate\\:100grad{--T-hue-rotate:hue-rotate(100grad);filter:${F};}`);
  assertRule("hue-rotate:[0.5turn]", `.hue-rotate\\:\\[0\\.5turn\\]{--T-hue-rotate:hue-rotate(0.5turn);filter:${F};}`);
  assertRule("hue-rotate:[90deg]", `.hue-rotate\\:\\[90deg\\]{--T-hue-rotate:hue-rotate(90deg);filter:${F};}`);
  assertRule("hue-rotate:[abs(-45deg)]", `.hue-rotate\\:\\[abs\\(-45deg\\)\\]{--T-hue-rotate:hue-rotate(abs(-45deg));filter:${F};}`);
  assertRule("hue-rotate:[10px]", `.hue-rotate\\:\\[10px\\]{--T-hue-rotate:hue-rotate(10px);filter:${F};}`);
  assertRule("hue-rotate:$x", `.hue-rotate\\:\\$x{--T-hue-rotate:hue-rotate(var(--x));filter:${F};}`);

  assertRule("blur:none", `.blur\\:none{--T-blur:blur(0);filter:${F};}`);
  assertRule("brightness:none", "");
  assertRule("contrast:none", "");
  assertRule("grayscale:none", "");
  assertRule("hue-rotate:none", "");
  assertRule("invert:none", "");
  assertRule("saturate:none", "");
  assertRule("sepia:none", "");

  assertRule("brightness", "");
  assertRule("contrast", "");
  assertRule("saturate", "");
  assertRule("hue-rotate", "");

  assertRule("filter-blur:[2px]", "");
  assertRule("filter-brightness:50", "");
  assertRule("filter-contrast:125", "");
  assertRule("filter-grayscale", "");
  assertRule("filter-invert:25", "");
  assertRule("filter-saturate:150", "");
  assertRule("filter-sepia", "");
  assertRule("filter-hue-rotate:90", "");
  assertRule("filter-opacity:50", `.filter-opacity\\:50{--T-opacity:opacity(50%);filter:${F};}`);
  assertRule("filter-opacity:+.5", `.filter-opacity\\:\\+\\.5{--T-opacity:opacity(+.5%);filter:${F};}`);
  assertRule("filter-opacity:1e-1", `.filter-opacity\\:1e-1{--T-opacity:opacity(1e-1%);filter:${F};}`);
  assertRule("filter-opacity:[45deg]", `.filter-opacity\\:\\[45deg\\]{--T-opacity:opacity(45deg);filter:${F};}`);
  assertRule("filter-opacity:-.5", "");
});

describe("backdrop sub-filters (colon syntax)", () => {
  assertRule("backdrop-blur:3x", `.backdrop-blur\\:3x{--T-backdrop-blur:blur(var(--blur-3x));-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-blur:2px", `.backdrop-blur\\:2px{--T-backdrop-blur:blur(2px);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-blur:4", `.backdrop-blur\\:4{--T-backdrop-blur:blur(4px);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-blur:1q", `.backdrop-blur\\:1q{--T-backdrop-blur:blur(1q);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-blur:2rpx", `.backdrop-blur\\:2rpx{--T-backdrop-blur:blur(2rpx);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-blur:50%", "");
  assertRule("backdrop-blur:[50%]", `.backdrop-blur\\:\\[50\\%\\]{--T-backdrop-blur:blur(50%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-blur:[calc(50%)]", `.backdrop-blur\\:\\[calc\\(50\\%\\)\\]{--T-backdrop-blur:blur(calc(50%));-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-brightness:75", `.backdrop-brightness\\:75{--T-backdrop-brightness:brightness(75%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-brightness:.5", `.backdrop-brightness\\:\\.5{--T-backdrop-brightness:brightness(.5%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-brightness:1e-1", `.backdrop-brightness\\:1e-1{--T-backdrop-brightness:brightness(1e-1%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-contrast:80", `.backdrop-contrast\\:80{--T-backdrop-contrast:contrast(80%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-contrast:.5", `.backdrop-contrast\\:\\.5{--T-backdrop-contrast:contrast(.5%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-contrast:1e-1", `.backdrop-contrast\\:1e-1{--T-backdrop-contrast:contrast(1e-1%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-saturate:120", `.backdrop-saturate\\:120{--T-backdrop-saturate:saturate(120%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-saturate:.5", `.backdrop-saturate\\:\\.5{--T-backdrop-saturate:saturate(.5%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-saturate:1e-1", `.backdrop-saturate\\:1e-1{--T-backdrop-saturate:saturate(1e-1%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-hue-rotate:45", `.backdrop-hue-rotate\\:45{--T-backdrop-hue-rotate:hue-rotate(45deg);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-grayscale", "");
  assertRule("backdrop-grayscale:.5", `.backdrop-grayscale\\:\\.5{--T-backdrop-grayscale:grayscale(.5%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-grayscale:1e-1", `.backdrop-grayscale\\:1e-1{--T-backdrop-grayscale:grayscale(1e-1%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-invert", "");
  assertRule("backdrop-invert:.5", `.backdrop-invert\\:\\.5{--T-backdrop-invert:invert(.5%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-invert:1e-1", `.backdrop-invert\\:1e-1{--T-backdrop-invert:invert(1e-1%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-invert:30", `.backdrop-invert\\:30{--T-backdrop-invert:invert(30%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-sepia", "");
  assertRule("backdrop-sepia:.5", `.backdrop-sepia\\:\\.5{--T-backdrop-sepia:sepia(.5%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-sepia:1e-1", `.backdrop-sepia\\:1e-1{--T-backdrop-sepia:sepia(1e-1%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-sepia:40", `.backdrop-sepia\\:40{--T-backdrop-sepia:sepia(40%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-grayscale:150", `.backdrop-grayscale\\:150{--T-backdrop-grayscale:grayscale(150%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-invert:150", `.backdrop-invert\\:150{--T-backdrop-invert:invert(150%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-sepia:150", `.backdrop-sepia\\:150{--T-backdrop-sepia:sepia(150%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-blur:none", `.backdrop-blur\\:none{--T-backdrop-blur:blur(0);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-opacity:50", `.backdrop-opacity\\:50{--T-backdrop-opacity:opacity(50%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-opacity:+.5", `.backdrop-opacity\\:\\+\\.5{--T-backdrop-opacity:opacity(+.5%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-opacity:1e-1", `.backdrop-opacity\\:1e-1{--T-backdrop-opacity:opacity(1e-1%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-blur:-1", "");
  assertRule("backdrop-brightness:-1", "");
  assertRule("backdrop-grayscale:-1", "");
  assertRule("backdrop-opacity:-1", "");
  assertRule("backdrop-opacity:-1e-1", "");
  assertRule("backdrop-saturate:-1", "");
  assertRule("backdrop-brightness:none", "");
  assertRule("backdrop-grayscale:none", "");
  assertRule("backdrop-opacity:none", "");
});

describe("drop-shadow (colon syntax)", () => {
  assertRule("drop-shadow", "");
  assertRule("filter-drop-shadow", "");
  assertRule("drop-shadow:1x", `.drop-shadow\\:1x{--T-drop-shadow:var(--drop-shadow-1x);filter:${F};}`);
  assertRule("drop-shadow:2x", `.drop-shadow\\:2x{--T-drop-shadow:var(--drop-shadow-2x);filter:${F};}`);
  assertRule("drop-shadow:5x", `.drop-shadow\\:5x{--T-drop-shadow:var(--drop-shadow-5x);filter:${F};}`);
  assertRule("drop-shadow:[0_2px_red]", `.drop-shadow\\:\\[0_2px_red\\]{--T-drop-shadow:drop-shadow(0 2px red);filter:${F};}`);
  assertRule("drop-shadow:[red_-2px_3px]", `.drop-shadow\\:\\[red_-2px_3px\\]{--T-drop-shadow:drop-shadow(red -2px 3px);filter:${F};}`);
  assertRule("drop-shadow:[0_2px_3px_rgb(0_0_0_/_50%)]", `.drop-shadow\\:\\[0_2px_3px_rgb\\(0_0_0_\\/_50\\%\\)\\]{--T-drop-shadow:drop-shadow(0 2px 3px rgb(0 0 0 / 50%));filter:${F};}`);
  assertRule("drop-shadow:[calc(1px_+_1px)_0]", `.drop-shadow\\:\\[calc\\(1px_\\+_1px\\)_0\\]{--T-drop-shadow:drop-shadow(calc(1px + 1px) 0);filter:${F};}`);
  assertRule("drop-shadow:[0_0_calc(-1px)]", `.drop-shadow\\:\\[0_0_calc\\(-1px\\)\\]{--T-drop-shadow:drop-shadow(0 0 calc(-1px));filter:${F};}`);
  assertRule("drop-shadow:[0_0_calc(1px_-_2px)]", `.drop-shadow\\:\\[0_0_calc\\(1px_-_2px\\)\\]{--T-drop-shadow:drop-shadow(0 0 calc(1px - 2px));filter:${F};}`);
  assertRule("drop-shadow:[env(safe-area-inset-top)_0]", `.drop-shadow\\:\\[env\\(safe-area-inset-top\\)_0\\]{--T-drop-shadow:drop-shadow(env(safe-area-inset-top) 0);filter:${F};}`);
  assertRule("drop-shadow:[var(--offsets)_red]", `.drop-shadow\\:\\[var\\(--offsets\\)_red\\]{--T-drop-shadow:drop-shadow(var(--offsets) red);filter:${F};}`);
  assertRule("drop-shadow:[red_var(--offsets)]", `.drop-shadow\\:\\[red_var\\(--offsets\\)\\]{--T-drop-shadow:drop-shadow(red var(--offsets));filter:${F};}`);
  assertRule("drop-shadow:[0_0_attr(data-c_type(<color>))]", `.drop-shadow\\:\\[0_0_attr\\(data-c_type\\(\\<color\\>\\)\\)\\]{--T-drop-shadow:drop-shadow(0 0 attr(data-c type(<color>)));filter:${F};}`);
  assertRule("drop-shadow:$x", `.drop-shadow\\:\\$x{--T-drop-shadow:drop-shadow(var(--x));filter:${F};}`);
  assertRule("drop-shadow:none", `.drop-shadow\\:none{--T-drop-shadow:;filter:${F};}`);
  assertRule("drop-shadow:[none]", `.drop-shadow\\:\\[none\\]{--T-drop-shadow:drop-shadow(none);filter:${F};}`);
  assertRule("drop-shadow:[0_2px_none]", `.drop-shadow\\:\\[0_2px_none\\]{--T-drop-shadow:drop-shadow(0 2px none);filter:${F};}`);
  assertRule("drop-shadow:[0_2px_3px_4px]", `.drop-shadow\\:\\[0_2px_3px_4px\\]{--T-drop-shadow:drop-shadow(0 2px 3px 4px);filter:${F};}`);
  assertRule("drop-shadow:[inset_0_2px_red]", `.drop-shadow\\:\\[inset_0_2px_red\\]{--T-drop-shadow:drop-shadow(inset 0 2px red);filter:${F};}`);
  assertRule("drop-shadow:[0_2px_red,_1px_2px_blue]", `.drop-shadow\\:\\[0_2px_red\\,_1px_2px_blue\\]{--T-drop-shadow:drop-shadow(0 2px red, 1px 2px blue);filter:${F};}`);
  assertRule("drop-shadow:[0_2px_-3px_red]", `.drop-shadow\\:\\[0_2px_-3px_red\\]{--T-drop-shadow:drop-shadow(0 2px -3px red);filter:${F};}`);
  assertRule("drop-shadow:[2px]", `.drop-shadow\\:\\[2px\\]{--T-drop-shadow:drop-shadow(2px);filter:${F};}`);
  assertRule("drop-shadow:[red_2px]", `.drop-shadow\\:\\[red_2px\\]{--T-drop-shadow:drop-shadow(red 2px);filter:${F};}`);
  assertRule("drop-shadow:[red_blue_0_2px]", `.drop-shadow\\:\\[red_blue_0_2px\\]{--T-drop-shadow:drop-shadow(red blue 0 2px);filter:${F};}`);
  assertRule("drop-shadow:[0_2px_bogus]", `.drop-shadow\\:\\[0_2px_bogus\\]{--T-drop-shadow:drop-shadow(0 2px bogus);filter:${F};}`);
  assertRule("drop-shadow:[calc(1px_+_1)_0]", `.drop-shadow\\:\\[calc\\(1px_\\+_1\\)_0\\]{--T-drop-shadow:drop-shadow(calc(1px + 1) 0);filter:${F};}`);
  assertRule("drop-shadow:[abs(1px,_2px)_0]", `.drop-shadow\\:\\[abs\\(1px\\,_2px\\)_0\\]{--T-drop-shadow:drop-shadow(abs(1px, 2px) 0);filter:${F};}`);
  assertRule("drop-shadow:[calc(1px_/_1px)_0]", `.drop-shadow\\:\\[calc\\(1px_\\/_1px\\)_0\\]{--T-drop-shadow:drop-shadow(calc(1px / 1px) 0);filter:${F};}`);
  assertRule("drop-shadow:[calc(1px_*_1px)_0]", `.drop-shadow\\:\\[calc\\(1px_\\*_1px\\)_0\\]{--T-drop-shadow:drop-shadow(calc(1px * 1px) 0);filter:${F};}`);
  assertRule("drop-shadow:[rgb(nope)_0_0]", `.drop-shadow\\:\\[rgb\\(nope\\)_0_0\\]{--T-drop-shadow:drop-shadow(rgb(nope) 0 0);filter:${F};}`);
  assertRule("drop-shadow:[hsl(0)_0_0]", `.drop-shadow\\:\\[hsl\\(0\\)_0_0\\]{--T-drop-shadow:drop-shadow(hsl(0) 0 0);filter:${F};}`);
  assertRule("filter-drop-shadow:2x", "");
});

describe("arbitrary composite", () => {
  assertRule("filter:[blur(2px)]", ".filter\\:\\[blur\\(2px\\)\\]{filter:blur(2px);}");
  assertRule("filter:[--fx()]", ".filter\\:\\[--fx\\(\\)\\]{filter:--fx();}");
  assertRule("filter:$x", ".filter\\:\\$x{filter:var(--x);}");
  assertRule("backdrop-filter:[blur(4px)]", ".backdrop-filter\\:\\[blur\\(4px\\)\\]{-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);}");
  assertRule("backdrop-filter:$x", ".backdrop-filter\\:\\$x{-webkit-backdrop-filter:var(--x);backdrop-filter:var(--x);}");
});

describe("namespace boundaries", () => {
  assertRule("backdrop-drop-shadow:2x", "");
});

it("suggests every supported backdrop filter component", async () => {
  const autocomplete = createAutocomplete((await testerPromise).generator);

  expect((await autocomplete.suggest("backdrop-br")).includes("backdrop-brightness:100")).toEqual(true);
  expect((await autocomplete.suggest("backdrop-co")).includes("backdrop-contrast:100")).toEqual(true);
  expect((await autocomplete.suggest("backdrop-gr")).includes("backdrop-grayscale:100")).toEqual(true);
  expect((await autocomplete.suggest("backdrop-hu")).includes("backdrop-hue-rotate:90")).toEqual(true);
  expect((await autocomplete.suggest("backdrop-in")).includes("backdrop-invert:100")).toEqual(true);
  expect((await autocomplete.suggest("backdrop-sa")).includes("backdrop-saturate:100")).toEqual(true);
  expect((await autocomplete.suggest("backdrop-se")).includes("backdrop-sepia:100")).toEqual(true);
});

describe("filter effects presentation attributes", () => {
  assertRule("color-interpolation-filters:auto", ".color-interpolation-filters\\:auto{color-interpolation-filters:auto;}");
  assertRule("color-interpolation-filters:sRGB", ".color-interpolation-filters\\:sRGB{color-interpolation-filters:sRGB;}");
  assertRule("color-interpolation-filters:linearRGB", ".color-interpolation-filters\\:linearRGB{color-interpolation-filters:linearRGB;}");
  assertRule("color-interpolation-filters:inherit", ".color-interpolation-filters\\:inherit{color-interpolation-filters:inherit;}");
  assertRule("color-interpolation-filters:$space", ".color-interpolation-filters\\:\\$space{color-interpolation-filters:var(--space);}");
  assertRule("color-interpolation-filters:[linearRGB]", ".color-interpolation-filters\\:\\[linearRGB\\]{color-interpolation-filters:linearRGB;}");
  assertRule("color-interpolation-filters:lab", "");

  assertRule("flood-color:red-800", ".flood-color\\:red-800{flood-color:var(--color-red-800);}");
  assertRule("flood-color:#38bdf8", ".flood-color\\:\\#38bdf8{flood-color:#38bdf8;}");
  assertRule("flood-color:inherit/50", "");
  assertRule("flood-color:rgb(0,0,0)", ".flood-color\\:rgb\\(0\\,0\\,0\\){flood-color:rgb(0,0,0);}");
  assertRule("flood-color:red-800/40", ".flood-color\\:red-800\\/40{flood-color:color-mix(in oklab, var(--color-red-800) 40%, transparent);}");
  assertRule("flood-color:red-800/101", "");
  assertRule("flood-color:[oklch(70%_0.2_250)]", ".flood-color\\:\\[oklch\\(70\\%_0\\.2_250\\)\\]{flood-color:oklch(70% 0.2 250);}");
  assertRule("flood-color:$flood", ".flood-color\\:\\$flood{flood-color:var(--flood);}");
  assertRule("flood-color:inherit", ".flood-color\\:inherit{flood-color:inherit;}");
  assertRule("flood-color:none", "");
  assertRule("flood-color:none/50", "");
  assertRule("flood-color:red/nope", "");
  assertRule("flood-color:red/", "");
  assertRule("flood-color:red/1000", "");

  assertRule("flood-opacity:0.5", ".flood-opacity\\:0\\.5{flood-opacity:0.5%;}");
  assertRule("flood-opacity:+.5", ".flood-opacity\\:\\+\\.5{flood-opacity:+.5%;}");
  assertRule("flood-opacity:1e-1", ".flood-opacity\\:1e-1{flood-opacity:1e-1%;}");
  assertRule("flood-opacity:-.5", ".flood-opacity\\:-\\.5{flood-opacity:-.5%;}");
  assertRule("flood-opacity:-1e-1", ".flood-opacity\\:-1e-1{flood-opacity:-1e-1%;}");
  assertRule("flood-opacity:-50", ".flood-opacity\\:-50{flood-opacity:-50%;}");
  assertRule("flood-opacity:-10%", ".flood-opacity\\:-10\\%{flood-opacity:-10%;}");
  assertRule("flood-opacity:50", ".flood-opacity\\:50{flood-opacity:50%;}");
  assertRule("flood-opacity:[1]", ".flood-opacity\\:\\[1\\]{flood-opacity:1;}");
  assertRule("flood-opacity:[1px]", "");
  assertRule("flood-opacity:$flood-opacity", ".flood-opacity\\:\\$flood-opacity{flood-opacity:var(--flood-opacity);}");
  assertRule("flood-opacity:inherit", ".flood-opacity\\:inherit{flood-opacity:inherit;}");

  assertRule("lighting-color:white", ".lighting-color\\:white{lighting-color:white;}");
  assertRule("lighting-color:amber-300", ".lighting-color\\:amber-300{lighting-color:var(--color-amber-300);}");
  assertRule("lighting-color:#fff/70", ".lighting-color\\:\\#fff\\/70{lighting-color:color-mix(in oklab, #fff 70%, transparent);}");
  assertRule("lighting-color:[color(display-p3_1_0.8_0.2)]", ".lighting-color\\:\\[color\\(display-p3_1_0\\.8_0\\.2\\)\\]{lighting-color:color(display-p3 1 0.8 0.2);}");
  assertRule("lighting-color:$light", ".lighting-color\\:\\$light{lighting-color:var(--light);}");
  assertRule("lighting-color:none", "");
  assertRule("lighting-color:[none]", "");
  assertRule("lighting-color:red/nope", "");
});

describe("old dash syntax removed", () => {
  assertRule("blur-2x", "");
  assertRule("brightness-50", "");
  assertRule("hue-rotate-90", "");
  assertRule("backdrop-opacity-50", "");
});

describe("rpx is a length wherever a length is accepted", () => {
  assertRule("blur:-2rpx", "");
  assertRule("backdrop-blur:-2rpx", "");
});
