import type { CustomShortcut } from "../types";

export const overlayShortcuts: CustomShortcut[] = [
  ["overlay-bounds", ["min-inline-size:0", "max-w:[calc(100vw_-_2rem)]", "max-h:[calc(100dvh_-_2rem)]", "overflow:auto", "overscroll-behavior:contain"]],
  ["overlay-content", ["d:flex", "flex-direction:column", "gap:4", "p:4"]],
];
