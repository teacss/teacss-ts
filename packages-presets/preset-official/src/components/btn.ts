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
      "ring-solid@[:where(&:focus-visible)]",
      "transition-property:[color,background-color,border-color]",
      "transition-duration:100",
      "transition:none@active",
      "transition:none@motion-reduce",
      "opacity:0@[&[aria-busy=true]:has(>.btn-spinner:not(.btn-spinner--inline))>:not(.btn-spinner)]",
      "opacity:100@[&[aria-busy=true]:is(:disabled,[aria-disabled=true])]",
    ],
  ],
  ["btn--primary", ["bg-color:primary-900", "text-color:neutral-100", "border-color:transparent", "bg-color:primary-950@hover@hover-hover", "bg-color:primary-950@active", "bg-color:primary-950@active@hover-hover", "inset-shadow:1x@active"]],
  ["btn--outline", ["bg-color:transparent", "text-color:neutral-950", "border-color:neutral-600", "border-color:neutral-700@hover@hover-hover", "bg-color:neutral-200@hover@hover-hover", "bg-color:neutral-300@active", "bg-color:neutral-300@active@hover-hover"]],
  ["btn--neutral", ["bg-color:neutral-200", "text-color:neutral-950", "border-color:transparent", "bg-color:neutral-300@hover@hover-hover", "bg-color:neutral-400@active", "bg-color:neutral-400@active@hover-hover"]],
  ["btn--minimal", ["bg-color:transparent", "text-color:neutral-950", "border-color:transparent", "bg-color:neutral-200@hover@hover-hover", "bg-color:neutral-300@active", "bg-color:neutral-300@active@hover-hover"]],
  ...["general", "success", "warning", "failure"].map((role): CustomShortcut => [`btn--${role}`, [`bg-color:${role}-900`, "text-color:neutral-100", "border-color:transparent", `bg-color:${role}-950@hover@hover-hover`, `bg-color:${role}-950@active`, `bg-color:${role}-950@active@hover-hover`, "inset-shadow:1x@active"]]),
  ["btn--large", ["label-4x", { "--teacss-official-control-size": "3rem", "--teacss-official-control-p-inline": "1.5rem", "--teacss-official-control-font-size": "var(--font-size-4x)", "--teacss-official-control-line-height": "1.625rem" }]],
  ["btn-spinner", ["pos:absolute", "i:0", "m:auto", "size:4", "center-flex", "vis:hidden", "vis:visible@[.btn[aria-busy=true]>&]", "pointer-events:none"]],
  // Keeps the label, holds its place and appears 500ms after aria-busy.
  ["btn-spinner--inline", ["pos:static@[.btn-spinner&]", "m:0@[.btn-spinner&]", "transition-property:[visibility]@[.btn[aria-busy=true]>&]", "transition-duration:0@[.btn[aria-busy=true]>&]", "transition-delay:500@[.btn[aria-busy=true]>&]"]],
];
