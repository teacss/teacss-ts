import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

// Cap the edge gutter locally so the same frame also fits a narrow container.
const GUTTER = "min(25%,var(--site-gutter,clamp(1rem,calc(18.75vw_-_6rem),3rem)))";

export const siteShortcuts: CustomShortcut[] = [
  ["site", ["vstack", "min-h:100svh", "min-inline-size:0"]],
  ["site-main", ["flex:1", "min-inline-size:0"]],
  [
    "site-section",
    [
      "pos:relative",
      elementDisplay("grid"),
      "min-inline-size:0",
      `grid-columns:[${GUTTER}_minmax(0,1fr)_minmax(0,var(--site-content-width,80rem))_minmax(0,1fr)_${GUTTER}]`,
      "border-b-width:1",
      "content:empty@::before",
      "pos:absolute@::before",
      "i-t:0@::before",
      "i-b:0@::before",
      `i-s:[${GUTTER}]@::before`,
      "border-s-width:1@::before",
      "pointer-events:none@::before",
      "content:empty@::after",
      "pos:absolute@::after",
      "i-t:0@::after",
      "i-b:0@::after",
      `i-e:[${GUTTER}]@::after`,
      "border-e-width:1@::after",
      "pointer-events:none@::after",
    ],
  ],
  [
    "site-content",
    [
      "pos:relative",
      "grid-column:3",
      "min-inline-size:0",
      "content:empty@::before",
      "pos:absolute@::before",
      "i-t:0@::before",
      "i-b:0@::before",
      "i-s:0@::before",
      "border-s-width:1@::before",
      "pointer-events:none@::before",
      "content:empty@::after",
      "pos:absolute@::after",
      "i-t:0@::after",
      "i-b:0@::after",
      "i-e:0@::after",
      "border-e-width:1@::after",
      "pointer-events:none@::after",
    ],
  ],
  ["site-intro", ["vstack", "align-items:center", "justify-content:center", "text-align:center", "min-inline-size:0", "min-h:48", "gap:5", "p:6", "p:12@md"]],
  ["site-grid", [elementDisplay("grid"), "min-inline-size:0", "grid-columns:[minmax(0,1fr)]", "border-t-width:1", "border-s-width:1", "border-t-width:0@[:where(.site-section>.site-content)>&:first-child]", "m-b:-1px@[:where(.site-section>.site-content)>&:last-child]"]],
  ["site-cell", ["vstack", "min-inline-size:0", "gap:2", "p:6", "p-x:12@md", "border-e-width:1", "border-b-width:1"]],
  ["site-rule", [elementDisplay("block"), "m:0", "w:100%", "min-h:3", "flex-shrink:0", "border-width:0", "border-b-width:1"]],
];
