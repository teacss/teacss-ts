import type { CustomShortcut } from "../types";

export const layoutShortcuts: CustomShortcut[] = [
  ["hstack", "d:flex flex-direction:row align-items:center"],
  ["vstack", "d:flex flex-direction:column"],
  ["center", "d:flex align-items:center justify-content:center"],
  ["inline-center", "d:inline-flex align-items:center justify-content:center"],
];
