import type { CustomShortcut } from "../types";

export const layoutShortcuts: CustomShortcut[] = [
  ["hstack", "d:flex flex-direction:row align-items:center"],
  ["vstack", "d:flex flex-direction:column"],
  ["centered", "d:flex align-items:center justify-content:center"],
  ["inline-centered", "d:inline-flex align-items:center justify-content:center"],
];
