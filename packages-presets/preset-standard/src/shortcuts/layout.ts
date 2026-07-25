import type { CustomShortcut } from "../types";

export const layoutShortcuts: CustomShortcut[] = [
  ["layout:row", "d:flex flex-direction:row align-items:center"],
  ["layout:stack", "d:flex flex-direction:column"],
  ["layout:center", "d:flex align-items:center justify-content:center"],
];
