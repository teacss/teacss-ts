import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const controlShortcuts: CustomShortcut[] = [
  ["choice-marker", ["inline-centered", "transition-opacity", "flex-shrink:0", "w:4", "h:4", "opacity:0", "pointer-events:none", "opacity:100@[:where([aria-current=true])_>_&]"]],
  ["control-icon", ["w:4.5@[:where(&)_:where(svg)]", "h:4.5@[:where(&)_:where(svg)]", "flex-shrink:0@[:where(&)_svg]", "pointer-events:none@[:where(&)_svg]", "w:4@[:where(&)_:where(svg)]@sm", "h:4@[:where(&)_:where(svg)]@sm"]],
  ["control-disabled", ["pointer-events:none@disabled", "opacity:64@disabled", "opacity:64@aria-disabled"]],
  ["field-disabled", ["opacity:64@disabled", "cursor:not-allowed@disabled", "opacity:64@aria-disabled", "cursor:not-allowed@aria-disabled"]],
  ["checkable-base", ["field-disabled", "appearance:none", "box-sizing:border-box", elementDisplay("inline-block"), "pos:relative", "vertical-align:middle", "flex-shrink:0", "cursor:pointer"]],
  ["control-base", ["inline-centered", "control-icon", "control-disabled", "text-control", "flex-shrink:0", "gap:2", "white-space:nowrap", "rd:4x", "border-width:1", "font-weight:5x", "cursor:pointer"]],
  ["field-base", ["text-field", "field-disabled", "w:100%", "min-inline-size:0", "rd:4x", "border-width:1", "p-x:3", "h:9", "h:8@sm"]],
  ["press-scale", ["transition-property:[scale]", "transition-duration:150", "transition-timing:ease-out", "scale:96@active", "transition:none@motion-reduce", "scale:none@motion-reduce@active"]],
];
