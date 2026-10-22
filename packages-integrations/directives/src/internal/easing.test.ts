import { expect, it } from "bun:test";
import MagicString from "magic-string";
import { needsEasingEdits, prepareEasingCss, prepareEasingStylesheet } from "./easing";

const curve = "cubic-bezier(calc(-1),-2,calc(2),3)";
const guarded = "cubic-bezier(clamp(0,calc(-1),1),-2,clamp(0,calc(2),1),3)";

it("guards authored timing and shorthand declarations in nested CSS and keyframes", () => {
  const css = `@layer app{@media (width>1px){.a{animation:1s ${curve} spin; &:hover{transition:opacity 1s ${curve}}}}}@keyframes spin{from{animation-timing-function:${curve}}} .b{-webkit-animation-timing-function:${curve}!important}`;
  const expected = css.replaceAll(curve, guarded);
  expect(prepareEasingStylesheet(css)).toBe(expected);
  const code = new MagicString(css);
  prepareEasingCss(code);
  expect(code.toString()).toBe(expected);
  expect(prepareEasingStylesheet(expected)).toBe(expected);
});

it("preserves literal invalidity and opaque custom properties, queries, selectors and strings", () => {
  const css = `@import "x.css" supports(animation-timing-function:${curve});@supports (animation-timing-function:${curve}){[data-curve="${curve}"]{--curve:${curve};--block:{animation:${curve}};content:"${curve}";background:url("${curve}");animation-timing-function:cubic-bezier(-1,-2,2,3)}}`;
  expect(prepareEasingStylesheet(css)).toBe(css);
});

it("retains comments, escaped identifiers, deferred substitutions and unrelated formatting", () => {
  const css = String.raw`.a { ANIMATION-TIMING-F\55 NCTION: CUBIC-B\65 ZIER(/**/calc(-1),-2,calc(2)/**/,3) !important; transition:var(--transition); --x: calc(-1); }`;
  expect(prepareEasingStylesheet(css)).toBe(String.raw`.a { ANIMATION-TIMING-F\55 NCTION: CUBIC-B\65 ZIER(clamp(0,/**/calc(-1),1),-2,clamp(0,calc(2)/**/,1),3) !important; transition:var(--transition); --x: calc(-1); }`);
});

it("skips stylesheets whose only backslashes are escaped selectors", () => {
  expect(needsEasingEdits(String.raw`.p\:4{padding:1px}.w\:\[calc\(1px\)\]{width:calc(1px)}.has\:is\(x\){color:red}`)).toBe(false);
  expect(needsEasingEdits(".a{transition:opacity 1s ease}")).toBe(false);
});

it("flags calculated and escaped Bézier functions in declaration values", () => {
  expect(needsEasingEdits(`.a{transition:opacity 1s ${curve}}`)).toBe(true);
  expect(needsEasingEdits(".a{transition:opacity 1s Cubic-Bezier(MIN(0.2,1),0,1,1)}")).toBe(true);
  expect(needsEasingEdits(".a{transition:opacity 1s var(--t,cubic-bezier(0,0,clamp(0,var(--x),1),1))}")).toBe(true);
  expect(needsEasingEdits(String.raw`.p\:4{animation-timing-function:CUBIC-B\65 ZIER(0,0,1,1)}`)).toBe(true);
  expect(needsEasingEdits(String.raw`.a{transition:\63 ubic-bezi\65r(0,0,1,1)}`)).toBe(true);
});

it("skips literal Bézier curves, which the guard never changes", () => {
  const literal = ".a{transition:opacity 1s Cubic-Bezier(0,0,1,1)}.b{animation:x 1s cubic-bezier(.4,0,.2,1) infinite}";
  expect(needsEasingEdits(literal)).toBe(false);
  expect(prepareEasingStylesheet(literal)).toBe(literal);
  expect(needsEasingEdits(".a{transition-timing-function:cubic-bezier(var(--x1),0,-webkit-calc(1),1)}")).toBe(false);
});

it("parses when a plain scan cannot delimit the Bézier arguments", () => {
  expect(needsEasingEdits(".a{transition:1s cubic-bezier(/* ) */calc(-1),0,1,1)}")).toBe(true);
  expect(needsEasingEdits('.a{transition:1s cubic-bezier(var(--x,")"),0,1,1)}')).toBe(true);
  expect(needsEasingEdits(".a{transition:1s cubic-bezier(0,0,1,1")).toBe(true);
  expect(prepareEasingStylesheet(".a{transition:1s cubic-bezier(/* ) */calc(-1),0,1,1)}")).toContain("clamp(0,");
});
