import type { Preflight } from "@teacss/core";
import { LAYER_PREFLIGHTS } from "@teacss/core";
import type { Theme } from "../types";

function compressCSS(css: string) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .trim()
    .replace(/\s+/g, " ");
}

const css = `
:where(html) {
  color: var(--default-font-color, #111827);
  font-family: var(--font-family-sans, ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji');
  font-size: var(--default-font-size, 16px);
  font-weight: 400;
  font-style: normal;
  line-height: 1.5;
  letter-spacing: 0;
  tab-size: 4;
  overflow-wrap: break-word;
  -webkit-text-size-adjust: 100%;
  -webkit-tap-highlight-color: transparent;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  font-feature-settings: normal;
  font-variation-settings: normal;
}

/* ===== box model ===== */
:where(*, *::before, *::after) {
  box-sizing: border-box;
}

:where(*) {
  margin: 0;
  padding: 0;
  border: 0 solid;
}

/* ===== hr ===== */
:where(hr) {
  all: unset;
  display: block;
  height: 0;
  border-top-width: 1px;
  color: inherit;
  opacity: 0.25;
}

/* ===== abbr ===== */
:where(abbr, acronym) {
  text-decoration: none;
}

:where(abbr[title]) {
  -webkit-text-decoration: underline dotted;
  text-decoration: underline dotted;
}

/* ===== typography ===== */
:where(address, b, cite, code, dfn, em, i, kbd, q, samp, small, strong, var, mark, del, s, ins, u) {
  font: unset;
}

:where(h1,h2,h3,h4,h5,h6) {
  font: unset;
  margin: 0;
}

:where(body,blockquote,dl,dd,figure,p) {
  margin: 0;
}

:where(pre) {
  font: unset;
  margin: unset;
}

/* ===== links ===== */
:where(a) {
  all: unset;
  -webkit-tap-highlight-color: transparent;
}

/* ===== small / sub / sup ===== */
:where(small,sub,sup) {
  font: inherit;
  line-height: inherit;
  position: static;
  vertical-align: baseline;
}

/* ===== lists ===== */
:where(ol, ul, menu) {
  list-style: none;
  margin: 0;
  padding: 0;
}

:where(li) {
  display: block;
  text-align: unset;
}

/* ===== media ===== */
:where(img,svg,video,canvas,audio,iframe,embed,object) {
  display: block;
  vertical-align: middle;
}

:where(svg) {
  max-width: 100%;
  flex-shrink: 0;
}

:where(img,video) {
  max-width: 100%;
  height: auto;
}

:where(iframe) {
  border: none;
  inline-size: 100%;
}

:where(del, s) {
  text-decoration: unset;
}

:where(ins, u) {
  text-decoration: none;
}

/* ===== quotes ===== */
:where(q)::before,
:where(q)::after {
  content: "";
}

:where(details) ::marker,
:where(summary)::marker {
  content: none;
}

:where(mark) {
  all: unset;
}

/* ===== fieldset/legend ===== */
:where(fieldset) {
  all: unset;
  display: block;
}

:where(legend) {
  padding: 0;
  border: none;
  cursor: default;
}

/* ===== tables ===== */
:where(table) {
  all: unset;
  display: table;
  text-indent: initial;
  border-collapse: collapse;
  border-spacing: 0;
}

:where(caption) {
  text-align: inherit;
}

:where(td) {
  padding: 0;
}

:where(th) {
  font: inherit;
  font-weight: unset;
  text-align: inherit;
  padding: 0;
}

/* ===== focus rings ===== */
:where(:focus-visible) { outline: auto; }
:where(:-moz-focusring) { outline: auto; }

/* ===== progress / summary ===== */
:where(progress) { vertical-align: baseline; }
:where(summary) { display: list-item; }

/* ===== form controls ===== */
:where(button,select,[type='button'],[type='image'],[type='reset'],[type='submit'],[type='checkbox'],[type='color'],[type='radio'],[type='range']) {
  all: unset;
  display: inline-block;
  font-weight: normal;
  font-style: normal;
  text-indent: initial;
  -webkit-tap-highlight-color: transparent;
}

:where(textarea,input:not([type='button'],[type='image'],[type='reset'],[type='submit'],[type='checkbox'],[type='color'],[type='radio'],[type='range'])) {
  all: unset;
  display: block;
  width: stretch;
  font-weight: normal;
  font-style: normal;
  text-align: start;
  text-indent: initial;
  -webkit-tap-highlight-color: transparent;
  cursor: text;
}

:where(button,input,select,optgroup,textarea,::file-selector-button) {
  font: inherit;
  letter-spacing: inherit;
  color: inherit;
  border-radius: 0;
  background-color: transparent;
  opacity: 1;
}

:where(button,input[type='button'],input[type='reset'],input[type='submit'],::file-selector-button ) {
  appearance: button;
}

:where(select[multiple], select[size]) optgroup { font-weight: bolder; }

:where(label) { -webkit-tap-highlight-color: transparent; }

:where(select) { text-align: start; }

:where(::file-selector-button) { margin-inline-end: 4px; }

:where(::placeholder) {
  color: unset;
  opacity: unset;
  user-select: none;
}

:where(textarea) { resize: vertical; }

:where(input::-webkit-search-decoration) { -webkit-appearance: none; }

:where(input::-webkit-inner-spin-button, input::-webkit-outer-spin-button) { height: auto; }

:where(:-moz-ui-invalid) { box-shadow: none; }

/* ===== hidden ===== */
:where([hidden]:not([hidden='until-found'])) {
  display: none !important;
}

/* ===== cursor ===== */

:where(:any-link) { cursor: pointer; }
:where(button) { cursor: default; }
:where(:disabled, [data-disabled]) { cursor: not-allowed; }
:where(input[type="checkbox"]) { cursor: default; }
:where(input[type="radio"]) { cursor: default; }
`;

export const resetPreflightCSS = compressCSS(css);

export function preflightReset(): Preflight<Theme> {
  return {
    layer: LAYER_PREFLIGHTS,
    getCSS: () => resetPreflightCSS,
  };
}
