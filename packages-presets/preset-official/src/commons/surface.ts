import type { CustomShortcut } from "../types";

export const surfaceShortcuts: CustomShortcut[] = [
  ["material-surface", ["bg-color:neutral-100", "border-width:1", "border-color:neutral-500", "border-color:transparent@surface-layered", "rd:4x"]],
  ["material-sunken", ["bg-color:neutral-150", "border-width:1", "border-color:transparent"]],
  ["material-tooltip", ["bg-color:neutral-100", "border-width:1", "border-color:transparent", "border-color:neutral-500@dark", "shadow:2x", "rd:2x"]],
  ["material-menu", ["bg-color:neutral-100", "border-width:1", "border-color:neutral-500", "shadow:4x", "rd:4x"]],
  ["material-dialog", ["bg-color:neutral-100", "border-width:1", "border-color:transparent", "border-color:neutral-500@dark", "shadow:5x", "rd:4x"]],
  ["material-fullscreen", ["bg-color:neutral-100", "border-width:1", "border-color:transparent", "border-color:neutral-500@dark", "shadow:6x", "rd:6x"]],
];
