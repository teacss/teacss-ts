import { globalKeywords } from "@teacss/rule-helpers";
import { breakpointKeywords, containerKeywords, multiplierKeywords } from "../constants";

export const shorthands = {
  globalKeyword: [...globalKeywords],
  breakpoint: [...breakpointKeywords],
  multiplier: [...multiplierKeywords],
  container: [...containerKeywords],
  angle: ["0deg", "45deg", "90deg", "180deg"],
  "custom-ident": "name",
  cssvar: "$",
  degree: ["0", "45", "90", "180"],
  "grid-lines": "1_/_3",
  integer: ["1", "2", "3", "4"],
  "nonzero-integer": ["-4", "-3", "-2", "-1", "1", "2", "3", "4"],
  length: ["1px", "1rem", "10ch"],
  ms: ["100ms", "200ms", "500ms"],
  name: ["Inter", "system-ui"],
  "font-weight": ["100", "400", "700"],
  "oblique-angle": ["0deg", "14deg", "45deg", "90deg"],
  time: ["100ms", "200ms", "500ms", "1s"],
};
