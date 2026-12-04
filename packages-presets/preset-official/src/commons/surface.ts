import type { CustomShortcut } from "../types";

export const surfaceShortcuts: CustomShortcut[] = [
  ["surface-panel", ["bg-color:neutral-100", "border-width:1", "border-color:neutral-500", "rd:0"]],
  ["surface-sunken", ["bg-color:neutral-150", "border-width:1", "border-color:transparent"]],
  ["surface-tooltip", ["bg-color:neutral-100", "border-width:1", "border-color:transparent", "border-color:neutral-500@dark", "shadow:2x", "rd:0"]],
  ["surface-menu", ["bg-color:neutral-100", "border-width:1", "border-color:neutral-500", "shadow:4x", "rd:0"]],
  ["surface-dialog", ["bg-color:neutral-100", "border-width:1", "border-color:transparent", "border-color:neutral-500@dark", "shadow:5x", "rd:0"]],
  ["surface-fullscreen", ["bg-color:neutral-100", "border-width:1", "border-color:transparent", "border-color:neutral-500@dark", "shadow:6x", "rd:0"]],
  // The hairline border of surface-panel, without its fill or radius.
  ["outlined", ["border-width:1", "border-color:neutral-500"]],
  ["scrim", ["bg-color:black/60"]],
];
