import type { CustomShortcut } from "../types";

export const mediaShortcuts: CustomShortcut[] = [
  ["media-cover", ["d:block", "size:100%", "object-fit:cover"]],
  ["media-contain", ["d:block", "size:100%", "object-fit:contain"]],
  ["media-fluid", ["d:block", "inline-size:100%", "block-size:auto"]],
];
