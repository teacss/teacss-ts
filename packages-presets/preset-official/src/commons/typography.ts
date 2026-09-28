import type { CustomShortcut } from "../types";

export const typographyShortcuts: CustomShortcut[] = [
  ["text-control", ["font-size:3x", "line-height:3x", "font-size:2x@sm", "line-height:2x@sm"]],
  ["text-label", ["text-control", "font-weight:5x"]],
  ["text-dense", ["font-size:2x", "line-height:2x", "font-size:1x@sm", "line-height:1x@sm"]],
  ["text-body", ["font-size:3x", "line-height:4x", "font-size:2x@sm", "line-height:3x@sm"]],
  ["text-description", ["text-body", "m:0"]],
  ["text-caption", ["font-size:1x", "line-height:2x"]],
  ["text-balance", ["text-wrap:balance", "overflow-wrap:anywhere"]],
  ["text-pretty", ["text-wrap:pretty", "overflow-wrap:anywhere"]],
  ["text-eyebrow", ["font-size:1x", "line-height:2x", "letter-spacing:0.12em", "text-transform:uppercase"]],
  ["text-field", ["text-control", "font-family:inherit"]],
  ["plain-list", ["list-style-type:none", "m:0", "p:0"]],
  ["heading-inherit", ["font-size:inherit@[:where(&)_:is(h1,h2,h3,h4,h5,h6)]", "font-weight:inherit@[:where(&)_:is(h1,h2,h3,h4,h5,h6)]", "line-height:inherit@[:where(&)_:is(h1,h2,h3,h4,h5,h6)]"]],
  ["text-truncate", ["overflow:hidden", "text-overflow:ellipsis", "white-space:nowrap"]],
];
