import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const popoverShortcuts: CustomShortcut[] = [
  ["popover", [elementDisplay("contents")]],
  ["popover-content", ["overlay-bounds", elementDisplay("none"), elementDisplay("flex", "@[:popover-open]"), "pos:fixed", "i:auto", "m:2", "w:[min(20rem,calc(100vw_-_2rem))]", "flex-direction:column", "gap:4", "rd:4x", "border-width:1", "p:4"]],
  ["popover-header", ["vstack", "gap:2", "text-align:start"]],
  ["popover-title", ["heading-inherit", "m:0", "font-size:4x", "line-height:4x", "font-size:3x@sm", "line-height:3x@sm", "font-weight:6x"]],
  ["popover-description", ["text-description"]],
  ["popover-content--block-start", ["position-area:block-start", "position-try:[flip-block,_span-all]"]],
  ["popover-content--block-start-inline-start", ["position-area:[block-start_span-inline-end]", "position-try:[flip-block,_span-all]"]],
  ["popover-content--block-start-inline-end", ["position-area:[block-start_span-inline-start]", "position-try:[flip-block,_span-all]"]],
  ["popover-content--inline-end", ["position-area:inline-end", "position-try:[flip-inline,_span-all]"]],
  ["popover-content--inline-end-block-start", ["position-area:[inline-end_span-block-end]", "position-try:[flip-inline,_span-all]"]],
  ["popover-content--inline-end-block-end", ["position-area:[inline-end_span-block-start]", "position-try:[flip-inline,_span-all]"]],
  ["popover-content--block-end", ["position-area:block-end", "position-try:[flip-block,_span-all]"]],
  ["popover-content--block-end-inline-start", ["position-area:[block-end_span-inline-end]", "position-try:[flip-block,_span-all]"]],
  ["popover-content--block-end-inline-end", ["position-area:[block-end_span-inline-start]", "position-try:[flip-block,_span-all]"]],
  ["popover-content--inline-start", ["position-area:inline-start", "position-try:[flip-inline,_span-all]"]],
  ["popover-content--inline-start-block-start", ["position-area:[inline-start_span-block-end]", "position-try:[flip-inline,_span-all]"]],
  ["popover-content--inline-start-block-end", ["position-area:[inline-start_span-block-start]", "position-try:[flip-inline,_span-all]"]],
];
