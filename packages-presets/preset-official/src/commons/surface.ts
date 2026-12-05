import type { CustomShortcut } from "../types";

export const surfaceShortcuts: CustomShortcut[] = [
  ["surface-panel", ["bg-color:neutral-100", "border-width:1", "border-color:neutral-500", "rd:4x"]],
  ["surface-sunken", ["bg-color:neutral-150", "border-width:1", "border-color:transparent"]],
  ["surface-tooltip", ["bg-color:neutral-100", "border-width:1", "border-color:transparent", "border-color:neutral-500@[:where(&)]@dark", "shadow:2x", "rd:3x"]],
  ["surface-menu", ["bg-color:neutral-100", "border-width:1", "border-color:neutral-500", "shadow:4x", "rd:4x"]],
  ["surface-dialog", ["bg-color:neutral-100", "border-width:1", "border-color:transparent", "border-color:neutral-500@[:where(&)]@dark", "shadow:5x", "rd:4x"]],
  ["surface-fullscreen", ["bg-color:neutral-100", "border-width:1", "border-color:transparent", "border-color:neutral-500@[:where(&)]@dark", "shadow:6x", "rd:6x"]],
  // The hairline border of surface-panel, without its fill or radius.
  ["outlined", ["border-width:1", "border-color:neutral-500"]],
  ["scrim", ["bg-color:black/60"]],
];
