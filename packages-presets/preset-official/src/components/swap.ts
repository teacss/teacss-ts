import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const swapShortcuts: CustomShortcut[] = [
  [
    "swap",
    [
      { "--teacss-official-swap-on-rotate": "initial", "--teacss-official-swap-off-rotate": "initial", "--teacss-official-swap-on-scale": "initial", "--teacss-official-swap-off-scale": "initial" },
      "focus-proxy",
      "pos:relative",
      elementDisplay("inline-grid"),
      "place-content:center",
      "vertical-align:middle",
      "flex-shrink:0",
      "cursor:pointer",
      "grid-column-start:1@[:where(&)_>_*]",
      "grid-row-start:1@[:where(&)_>_*]",
      "transition-property:[opacity,rotate,scale]@[:where(&)_>_*]",
      "transition-duration:150@[:where(&)_>_*]",
      "transition-timing:[cubic-bezier(0.2,0,0,1)]@[:where(&)_>_*]",
      "transition:none@motion-reduce@[:where(&)_>_*]",
      "appearance:none@[:where(&)_>_input]",
      "w:0@[:where(&)_>_input]",
      "h:0@[:where(&)_>_input]",
      "m:0@[:where(&)_>_input]",
      "p:0@[:where(&)_>_input]",
      "border-width:0@[:where(&)_>_input]",
    ],
  ],
  ["swap-on", ["opacity:0", "user-select:none", "pointer-events:none", "opacity:100@[.swap>input:checked_~_&]", "user-select:auto@[.swap>input:checked_~_&]", "opacity:0@[.swap>input:indeterminate_~_&]", "user-select:none@[.swap>input:indeterminate_~_&]"]],
  ["swap-off", ["opacity:100", "pointer-events:none", "opacity:0@[.swap>input:checked_~_&]", "user-select:none@[.swap>input:checked_~_&]", "opacity:0@[.swap>input:indeterminate_~_&]", "user-select:none@[.swap>input:indeterminate_~_&]"]],
  ["swap-indeterminate", ["opacity:0", "user-select:none", "pointer-events:none", "opacity:100@[.swap>input:indeterminate_~_&]", "user-select:auto@[.swap>input:indeterminate_~_&]"]],
  [
    "swap--active",
    [
      { "--teacss-official-swap-on-rotate": "0deg", "--teacss-official-swap-off-rotate": "-45deg", "--teacss-official-swap-on-scale": "1", "--teacss-official-swap-off-scale": ".25" },
      "opacity:100@[:where(&)>.swap-on:where(:not(.swap>input:indeterminate~.swap-on))]",
      "user-select:auto@[:where(&)>.swap-on:where(:not(.swap>input:indeterminate~.swap-on))]",
      "opacity:0@[:where(&)>.swap-off]",
      "user-select:none@[:where(&)>.swap-off]",
    ],
    { sort: 1 },
  ],
  [
    "swap--rotate",
    [
      "transition-duration:300@motion-safe@[&>_*]",
      "rotate:[var(--teacss-official-swap-on-rotate,45deg)]@motion-safe@[:where(&)>.swap-on]",
      "rotate:[var(--teacss-official-swap-off-rotate,none)]@motion-safe@[:where(&)>.swap-off]",
      "rotate:0@motion-safe@[&>input:is(:checked,:indeterminate)~.swap-on]",
      "rotate:-45@motion-safe@[&>input:is(:checked,:indeterminate)~.swap-off]",
    ],
  ],
  [
    "swap--scale",
    [
      "transition-duration:300@motion-safe@[&>_*]",
      "scale:[var(--teacss-official-swap-on-scale,.25)]@motion-safe@[:where(&)>.swap-on]",
      "scale:[var(--teacss-official-swap-off-scale,none)]@motion-safe@[:where(&)>.swap-off]",
      "scale:100@motion-safe@[&>input:is(:checked,:indeterminate)~.swap-on]",
      "scale:25@motion-safe@[&>input:is(:checked,:indeterminate)~.swap-off]",
    ],
  ],
];
