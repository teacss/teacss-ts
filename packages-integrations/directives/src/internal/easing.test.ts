import { expect, it } from "bun:test";
import MagicString from "magic-string";
import { prepareEasingCss, prepareEasingStylesheet } from "./easing";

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
