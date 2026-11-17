import { controlBlock, controlInline, controlSize } from "../commons/control";
import type { CustomShortcut } from "../types";

export const btnShortcuts: CustomShortcut[] = [
  [
    "btn",
    [
      "control-base",
      "pos:relative@[:where(&)]",
      "block-size:auto",
      ...controlSize("min-block-size", 9, 8),
      controlInline("p-inline", 3),
      controlBlock("p-block", 1),
      "decoration-line:none",
      "look-ring@focus-visible",
      "outline-style:solid@focus-visible",
      "outline-color:focused-900@focus-visible",
      "transition-property:[color,background-color,border-color]",
      "transition-duration:100",
      "transition:none@active",
      "transition:none@motion-reduce",
      "opacity:0@[&[aria-busy=true]:has(>.btn-spinner)>:not(.btn-spinner)]",
    ],
  ],
  ["btn--primary", ["bg-color:primary-900", "text-color:neutral-100", "border-color:transparent", "bg-color:primary-950@hover@hover-hover", "bg-color:primary-950@active", "bg-color:primary-950@active@hover-hover", "inset-shadow:1x@active"]],
  ["btn--outline", ["bg-color:transparent", "text-color:neutral-950", "border-color:neutral-600", "border-color:neutral-700@hover@hover-hover", "bg-color:neutral-200@hover@hover-hover", "bg-color:neutral-300@active", "bg-color:neutral-300@active@hover-hover"]],
  ["btn--neutral", ["bg-color:neutral-200", "text-color:neutral-950", "border-color:transparent", "bg-color:neutral-300@hover@hover-hover", "bg-color:neutral-400@active", "bg-color:neutral-400@active@hover-hover"]],
  ["btn--minimal", ["bg-color:transparent", "text-color:neutral-950", "border-color:transparent", "bg-color:neutral-200@hover@hover-hover", "bg-color:neutral-300@active", "bg-color:neutral-300@active@hover-hover"]],
  ...["general", "success", "warning", "failure"].map((role): CustomShortcut => [`btn--${role}`, [`bg-color:${role}-900`, "text-color:neutral-100", "border-color:transparent", `bg-color:${role}-950@hover@hover-hover`, `bg-color:${role}-950@active`, `bg-color:${role}-950@active@hover-hover`, "inset-shadow:1x@active"]]),
  ["btn--large", ["label-4x", { "--teacss-official-control-size": "3rem", "--teacss-official-control-p-inline": "1.5rem", "--teacss-official-control-font-size": "var(--font-size-4x)", "--teacss-official-control-line-height": "1.625rem" }]],
  ["btn-spinner", ["pos:absolute", "i:0", "m:auto", "size:4", "vis:hidden", "vis:visible@[.btn[aria-busy=true]>&]", "pointer-events:none"]],
];
