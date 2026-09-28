import type { CustomShortcut } from "../types";

export const heroShortcuts: CustomShortcut[] = [
  ["hero", ["center-grid", "grid-columns:[minmax(0,1fr)]", "pos:relative", "grid-area:[1/1]@[&_>_*]", "w:100%", "h:100%", "min-h:448px"]],
  ["hero-content", ["center-flex", "isolation:isolate", "content-wrap", "gap:4", "w:100%", "max-w:9c", "p:4", "gap:8@md", "p:8@md"]],
  ["hero-actions", ["stack-column", "align-items:stretch", "gap:2", "flex-direction:row@sm", "flex-wrap:wrap@sm", "align-items:center@sm"]],
  ["hero-decoration", ["fill-absolute", "m:auto", "pointer-events:none", "max-w:68vw", "max-h:68vw"]],
];
