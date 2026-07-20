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

:where(*) {
  margin: 0;
  padding: 0;
  border: 0 solid;
}
`;

export const resetPreflightCSS = compressCSS(css);

export function preflightReset(): Preflight<Theme> {
  return {
    layer: LAYER_PREFLIGHTS,
    getCSS: () => resetPreflightCSS,
  };
}
