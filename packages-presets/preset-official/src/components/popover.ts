import type { CustomShortcut } from "../types";

export const popoverShortcuts: CustomShortcut[] = [
  ["popover", ["d:contents"]],
  ["popover-content", ["overlay-bounds", "d:none", "d:flex@[:popover-open]", "pos:fixed", "i:auto", "m:2", "w:[min(20rem,calc(100vw_-_2rem))]", "flex-direction:column", "gap:4", "rd:4x", "border-width:1", "p:4"]],
  ["popover-header", ["stack-column", "gap:2", "text-align:start"]],
  ["popover-title", ["heading-inherit", "m:0", "font-size:4x", "line-height:4x", "font-size:3x@sm", "line-height:3x@sm", "font-weight:6x"]],
  ["popover-description", ["text-description"]],
  ["popover-content--block-start", ["position-area:self-block-start", "position-try:[flip-block,_span-all]", "m-block:2@[.popover-content&]", "m-inline:0@[.popover-content&]"]],
  ["popover-content--block-start-inline-start", ["position-area:[self-block-start_span-self-inline-end]", "position-try:[flip-block,_span-all]", "m-block:2@[.popover-content&]", "m-inline:0@[.popover-content&]"]],
  ["popover-content--block-start-inline-end", ["position-area:[self-block-start_span-self-inline-start]", "position-try:[flip-block,_span-all]", "m-block:2@[.popover-content&]", "m-inline:0@[.popover-content&]"]],
  ["popover-content--inline-end", ["position-area:self-inline-end", "position-try:[flip-inline,_span-all]", "m-inline:2@[.popover-content&]", "m-block:0@[.popover-content&]"]],
  ["popover-content--inline-end-block-start", ["position-area:[self-inline-end_span-self-block-end]", "position-try:[flip-inline,_span-all]", "m-inline:2@[.popover-content&]", "m-block:0@[.popover-content&]"]],
  ["popover-content--inline-end-block-end", ["position-area:[self-inline-end_span-self-block-start]", "position-try:[flip-inline,_span-all]", "m-inline:2@[.popover-content&]", "m-block:0@[.popover-content&]"]],
  ["popover-content--block-end", ["position-area:self-block-end", "position-try:[flip-block,_span-all]", "m-block:2@[.popover-content&]", "m-inline:0@[.popover-content&]"]],
  ["popover-content--block-end-inline-start", ["position-area:[self-block-end_span-self-inline-end]", "position-try:[flip-block,_span-all]", "m-block:2@[.popover-content&]", "m-inline:0@[.popover-content&]"]],
  ["popover-content--block-end-inline-end", ["position-area:[self-block-end_span-self-inline-start]", "position-try:[flip-block,_span-all]", "m-block:2@[.popover-content&]", "m-inline:0@[.popover-content&]"]],
  ["popover-content--inline-start", ["position-area:self-inline-start", "position-try:[flip-inline,_span-all]", "m-inline:2@[.popover-content&]", "m-block:0@[.popover-content&]"]],
  ["popover-content--inline-start-block-start", ["position-area:[self-inline-start_span-self-block-end]", "position-try:[flip-inline,_span-all]", "m-inline:2@[.popover-content&]", "m-block:0@[.popover-content&]"]],
  ["popover-content--inline-start-block-end", ["position-area:[self-inline-start_span-self-block-start]", "position-try:[flip-inline,_span-all]", "m-inline:2@[.popover-content&]", "m-block:0@[.popover-content&]"]],
];
