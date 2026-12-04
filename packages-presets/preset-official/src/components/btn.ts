import { controlBlock, controlInline, controlSize } from "../commons/control";
import type { CustomShortcut } from "../types";

// Hover and press feedback stays off on a disabled button and in forced colors, where the system paints the button.
const live = "@[&:where(:not(:disabled,[aria-disabled=true]))]@!forced-colors";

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
      "bg-color:primary-200@aria-pressed",
      `bg-color:primary-300@aria-pressed@hover@hover-hover${live}`,
      "bg-color:neutral-150@[&[aria-pressed=false]:where(.btn--outline,.btn--minimal):hover:where(:not(:disabled,[aria-disabled=true],:active))]@hover-hover@!forced-colors",
      "text-color:neutral-950@aria-pressed",
      "forced-color-adjust:none@forced-colors@aria-pressed",
      "bg-color:Highlight@forced-colors@aria-pressed",
      "text-color:HighlightText@forced-colors@aria-pressed",
      "border-color:Highlight@forced-colors@aria-pressed",
      "outline-color:CanvasText@forced-colors@aria-pressed",
      "transition-property:[color,background-color,border-color]",
      "transition-duration:100",
      "transition:none@active",
      "transition:none@motion-reduce",
      "opacity:100@[&[aria-busy=true]:is(:disabled,[aria-disabled=true])]",
    ],
  ],
  ["btn--primary", ["bg-color:primary-900", "text-color:neutral-100", "border-color:transparent", `bg-color:primary-950@hover@hover-hover${live}`, `bg-color:primary-950@active${live}`, `bg-color:primary-950@active@hover-hover${live}`, `inset-shadow:1x@active${live}`]],
  ["btn--outline", ["bg-color:transparent", "text-color:neutral-950", "border-color:neutral-600", `border-color:neutral-700@hover@hover-hover${live}`, `bg-color:neutral-200@hover@hover-hover${live}`, `bg-color:neutral-300@active${live}`, `bg-color:neutral-300@active@hover-hover${live}`]],
  ["btn--neutral", ["bg-color:neutral-200", "text-color:neutral-950", "border-color:transparent", `bg-color:neutral-300@hover@hover-hover${live}`, `bg-color:neutral-400@active${live}`, `bg-color:neutral-400@active@hover-hover${live}`]],
  ["btn--minimal", ["bg-color:transparent", "text-color:neutral-950", "border-color:transparent", `bg-color:neutral-200@hover@hover-hover${live}`, `bg-color:neutral-300@active${live}`, `bg-color:neutral-300@active@hover-hover${live}`]],
  ...["general", "success", "warning", "failure"].map(
    (role): CustomShortcut => [`btn--${role}`, [`bg-color:${role}-900`, "text-color:neutral-100", "border-color:transparent", `bg-color:${role}-950@hover@hover-hover${live}`, `bg-color:${role}-950@active${live}`, `bg-color:${role}-950@active@hover-hover${live}`, `inset-shadow:1x@active${live}`]],
  ),
  ["btn--large", ["label-4x", { "--teacss-official-control-size": "3rem", "--teacss-official-control-p-inline": "1.5rem", "--teacss-official-control-font-size": "var(--font-size-4x)", "--teacss-official-control-line-height": "1.625rem" }]],
  // Sits beside the label, holds its place and appears 500ms after aria-busy.
  ["btn-spinner", ["size:4", "center-flex", "vis:hidden", "vis:visible@[.btn[aria-busy=true]>&]", "pointer-events:none", "transition-property:[visibility]@[.btn[aria-busy=true]>&]", "transition-duration:0@[.btn[aria-busy=true]>&]", "transition-delay:500@[.btn[aria-busy=true]>&]"]],
];
