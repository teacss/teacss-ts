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

:where(html, :host) {
  line-height: 1.5;
  -webkit-text-size-adjust: 100%;
  tab-size: 4;
  font-family: var(--font-family-sans, 'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji');
  font-feature-settings: normal;
  font-variation-settings: normal;
  -webkit-tap-highlight-color: transparent;
}
`;

export const resetPreflightCSS = compressCSS(css);

export function preflightReset(): Preflight<Theme> {
  return {
    layer: LAYER_PREFLIGHTS,
    getCSS: () => resetPreflightCSS,
  };
}
