import type { Preflight } from "@teacss/core";
import { LAYER_PREFLIGHTS } from "@teacss/core";
import { fontFamily } from "../themes/typography";
import type { Theme } from "../types";

function compressCSS(css: string) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .trim()
    .replace(/\s+/g, " ");
}

const css = `
/* Keep pseudo-elements outside :where(...) so downstream CSS transforms preserve them. */
:where(*),
:where(*)::before,
:where(*)::after {
  box-sizing: border-box;
}

/* Author backdrop separately so transforms can merge it only when their browser targets allow. */
::backdrop {
  box-sizing: border-box;
}

:where(*) {
  margin: 0;
  padding: 0;
  border: 0 solid;
}

/* Pseudo-element utilities need the same solid zero-width border baseline. */
:where(*)::before,
:where(*)::after {
  margin: 0;
  padding: 0;
  border: 0 solid;
}

:where(html, :host) {
  line-height: 1.5;
  -webkit-text-size-adjust: 100%;
  tab-size: 4;
  font-family: var(--font-family-sans, 'Geist Sans', 'Geist Sans Fallback', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Source Han Sans SC', 'Noto Sans CJK SC', ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji');
  font-feature-settings: normal;
  font-variation-settings: normal;
  -webkit-tap-highlight-color: transparent;
}

/* Type and decoration are authored by the consumer, not browser heading/link defaults. */
:where(h1, h2, h3, h4, h5, h6) {
  font-size: inherit;
  font-weight: inherit;
}

:where(a) {
  color: inherit;
  text-decoration: inherit;
}

:where(b, strong) {
  font-weight: bolder;
}

:where(abbr[title]) {
  text-decoration: underline dotted;
}

:where(small) {
  font-size: 80%;
}

/* Keep annotations from increasing the surrounding line box. */
:where(sub, sup) {
  font-size: 75%;
  line-height: 0;
  position: relative;
  vertical-align: baseline;
}

:where(sub) {
  bottom: -0.25em;
}

:where(sup) {
  top: -0.5em;
}

:where(code, kbd, samp, pre) {
  font-family: var(--font-family-mono, ${fontFamily.mono});
  font-size: 1em;
}

/* Marker-free semantic lists should carry role="list" for Safari/VoiceOver. */
:where(ol, ul, menu) {
  list-style: none;
}

:where(img, svg, video, canvas, audio, iframe, embed, object) {
  display: block;
  vertical-align: middle;
}

:where(img, video) {
  max-width: 100%;
  height: auto;
}

/* Do not give an otherwise invisible audio player a layout box. */
:where(audio:not([controls])) {
  display: none;
}

:where(hr) {
  height: 0;
  color: inherit;
  border-top-width: 1px;
}

:where(table) {
  text-indent: 0;
  border-color: inherit;
  border-collapse: collapse;
}

:where(summary) {
  display: list-item;
}

:where(progress) {
  vertical-align: baseline;
}

/* Restore native dialog/popover centering without overriding open/closed display; inherit the page text color instead of CanvasText. */
:where(dialog, [popover]) {
  margin: auto;
  color: inherit;
}

/* Inherit text styling without suppressing native controls or keyboard focus. */
:where(button, input, optgroup, select, textarea) {
  font: inherit;
  font-feature-settings: inherit;
  font-variation-settings: inherit;
  letter-spacing: inherit;
  color: inherit;
  background-color: transparent;
  border-radius: 0;
}

:where(select:is([multiple], [size]) optgroup) {
  font-weight: bolder;
}

/* Restore grouped listbox hierarchy erased by the universal padding reset. */
:where(select:is([multiple], [size]) optgroup option) {
  padding-inline-start: 20px;
}

/* The UA styles this button separately from its input; keep its native affordance. */
:where(input)::file-selector-button {
  font: inherit;
  font-feature-settings: inherit;
  font-variation-settings: inherit;
  letter-spacing: inherit;
  color: inherit;
}

/* The native min-content minimum otherwise prevents responsive fieldsets from shrinking. */
:where(fieldset) {
  min-inline-size: 0;
}

/* Hidden state takes priority over ordinary layout; remove the attribute to reveal. */
:where([hidden]:not([hidden="until-found" i])) {
  display: none !important;
}

/* Let native display rules support until-found discovery for each element. */
:where([hidden="until-found" i]) {
  display: revert !important;
}
`;

export const resetPreflightCSS = compressCSS(css);

export function getResetCSS(): string {
  return resetPreflightCSS;
}

export function preflightReset(): Preflight<Theme> {
  return {
    layer: LAYER_PREFLIGHTS,
    getCSS: getResetCSS,
  };
}
