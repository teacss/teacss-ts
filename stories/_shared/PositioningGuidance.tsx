import type { ReactNode } from "react";
import tables from "../_vocab/tables.generated.json";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable } from "./generatedGuidance";
import { StandardGeneratedDemo, type StandardGeneratedExampleGroup } from "./StandardGeneratedSections";

const positioningTable = { ...tables.layouts, ...tables.anchors } as GeneratedVocabTable;

function displayGuidance(value: string, className: string) {
  const prefix = className.includes(":") ? "" : "Bare shorthand: ";
  if (value === "block") return `${prefix}starts on a new line and fills the available inline size.`;
  if (value === "inline") return `${prefix}flows inside text and does not accept normal width or height sizing.`;
  if (value === "inline-block") return `${prefix}flows inline while still accepting width, height, padding, and margin like a small block.`;
  if (value === "inline-flex") return `${prefix}creates an inline-level flex container.`;
  if (value === "inline-grid") return `${prefix}creates an inline-level grid container.`;
  if (value === "inline-table") return `${prefix}creates an inline-level table wrapper.`;
  if (value === "flex") return `${prefix}creates a block-level flex container for one-dimensional layout.`;
  if (value === "grid") return `${prefix}creates a block-level grid container for two-dimensional layout.`;
  if (value.startsWith("table")) return `${prefix}uses the CSS table layout role ${value}.`;
  if (value === "flow") return `${prefix}uses normal block-and-inline flow layout.`;
  if (value === "flow-root") return `${prefix}creates a new block formatting context so floats and margins stay contained.`;
  if (value.startsWith("ruby")) return `${prefix}uses a ruby annotation layout role.`;
  if (value === "list-item") return `${prefix}renders like a list item with marker behavior.`;
  if (value === "contents") return `${prefix}removes this element's own box while keeping its children in layout.`;
  if (value === "none" || value === "hidden") return `${prefix}removes the element and its children from layout and painting.`;
  return `${prefix}sets display to ${value}.`;
}

function boxSizingGuidance(value: string, className: string) {
  const bare = !className.includes(":");
  const prefix = bare ? "Bare value: " : "";
  if (value === "border" || value === "border-box") return `${prefix}includes padding and border inside the declared width and height.`;
  if (value === "content" || value === "content-box") return `${prefix}keeps width and height on the content box, then adds padding and border outside.`;
  return cascadeGuidance("box-sizing", value);
}

function positionGuidance(value: string, className: string) {
  const prefix = className.includes(":") ? "" : "Bare shorthand: ";
  if (value === "static") return `${prefix}uses normal document flow; inset and z-index do not position the element.`;
  if (value === "relative") return `${prefix}keeps the original space but lets inset offsets nudge the box and creates a positioning context for absolute children.`;
  if (value === "absolute") return `${prefix}removes the box from normal flow and positions it against the nearest positioned ancestor.`;
  if (value === "fixed") return `${prefix}removes the box from normal flow and positions it against the viewport.`;
  if (value === "sticky") return `${prefix}flows normally until the scroll container reaches the chosen inset, then sticks.`;
  return cascadeGuidance("position", value);
}

function insetGuidance(value: string, className: string) {
  const prefix = className.slice(0, className.indexOf(":"));
  const target =
    prefix === "inset"
      ? "all four inset edges"
      : prefix === "inset-x"
        ? "physical left and right"
        : prefix === "inset-y"
          ? "physical top and bottom"
          : prefix === "inset-block"
            ? "logical block start and block end"
            : prefix === "inset-block-start"
              ? "logical block start"
              : prefix === "inset-block-end"
                ? "logical block end"
                : prefix === "inset-inline"
                  ? "logical inline start and inline end"
                  : prefix === "start"
                    ? "logical inline start"
                    : prefix === "end"
                      ? "logical inline end"
                      : `the physical ${prefix} edge`;

  if (value === "auto") return `Leaves ${target} as auto, so normal positioning rules decide that edge.`;
  if (value === "full") return `Offsets ${target} by 100%, often moving the positioned box completely across that side.`;
  if (value === "0") return `Pins ${target} directly to the containing block.`;
  if (value.startsWith("$")) return `Reads ${target} from CSS variable ${value}.`;
  if (value.startsWith("[")) return `Uses the exact authored value for ${target}.`;
  if (value.includes("/")) return `Offsets ${target} inward by fractional value ${value}.`;
  if (value.startsWith("-")) return `Pulls ${target} outward by spacing scale ${value.slice(1)}.`;
  return `Offsets ${target} inward by spacing scale ${value}.`;
}

function zIndexGuidance(value: string) {
  if (value === "auto") return "Uses the browser's normal stacking order inside the current stacking context.";
  if (value.startsWith("-")) return "Paints this positioned element behind siblings with auto or positive z-index in the same stacking context.";
  return `Paints this positioned element at stacking level ${value}; larger numbers appear on top within the same stacking context.`;
}

function floatGuidance(value: string) {
  if (value === "left") return "Floats the box to the physical left so following inline content wraps on its right.";
  if (value === "right") return "Floats the box to the physical right so following inline content wraps on its left.";
  if (value === "start" || value === "inline-start") return "Floats the box to the writing-mode inline start side.";
  if (value === "end" || value === "inline-end") return "Floats the box to the writing-mode inline end side.";
  if (value === "none") return "Keeps the element in normal flow instead of floating it.";
  return cascadeGuidance("float", value);
}

function clearGuidance(value: string) {
  if (value === "left") return "Moves the element below earlier left floats.";
  if (value === "right") return "Moves the element below earlier right floats.";
  if (value === "both") return "Moves the element below floats on both sides.";
  if (value === "start" || value === "inline-start") return "Clears floats on the writing-mode inline start side.";
  if (value === "end" || value === "inline-end") return "Clears floats on the writing-mode inline end side.";
  if (value === "none") return "Does not move the element to avoid earlier floats.";
  return cascadeGuidance("clear", value);
}

function anchorNameGuidance(value: string) {
  if (value === "none") return "Removes any anchor name from the element.";
  return `Registers this element as CSS anchor ${value} so positioned elements can reference it.`;
}

function anchorScopeGuidance(value: string) {
  if (value === "none") return "Keeps anchor-name lookup at the default scope.";
  if (value === "all") return "Scopes all descendant anchor names to this subtree.";
  if (value.startsWith("[")) return "Scopes multiple named anchors at once; underscores become separators in the emitted CSS.";
  return `Scopes anchor lookup for ${value} to this subtree.`;
}

function positionAnchorGuidance(value: string) {
  if (value === "auto") return "Uses the default anchor lookup behavior instead of binding to a specific anchor name.";
  return `Binds the positioned element to CSS anchor ${value}.`;
}

function positionAreaGuidance(value: string) {
  if (value === "none") return "Leaves anchor positioning without a named area preference.";
  if (value.startsWith("[")) return "Uses an arbitrary anchor-position area pair; underscores become spaces in the emitted CSS.";
  if (value === "span-all") return "Lets the positioned element span the full anchor positioning grid.";
  if (value.includes("-")) return `Targets the logical ${value} region of the anchor positioning grid.`;
  return `Targets the ${value} region of the anchor positioning grid.`;
}

function positionVisibilityGuidance(value: string) {
  if (value === "always") return "Keeps the anchor-positioned element represented regardless of anchor validity, visibility, or overflow checks.";
  if (value === "anchors-valid") return "Hides the positioned element when its anchor references cannot be resolved.";
  if (value === "anchors-visible") return "Hides the positioned element when every referenced anchor is not visibly represented.";
  if (value === "no-overflow") return "Hides the positioned element when its anchor positioning would overflow the relevant viewport or scrollport.";
  if (value === "[anchors-valid_no-overflow]") return "Combines anchor validity and overflow checks; underscores become spaces in the emitted CSS.";
  return cascadeGuidance("position-visibility", value);
}

function overlayGuidance(value: string) {
  if (value === "auto") return "Keeps a top-layer element represented during discrete display or overlay transitions.";
  if (value === "none") return "Removes the preserved overlay state so the top-layer element disappears immediately.";
  return cascadeGuidance("overlay", value);
}

function positionTryFallbacksGuidance(value: string) {
  if (value === "none") return "Does not try alternate anchor placements when the preferred position overflows.";
  if (value === "flip-block") return "Tries the opposite block-side placement when the preferred anchor position does not fit.";
  if (value === "flip-inline" || value === "flip-start") return "Tries the opposite inline-side placement when the preferred anchor position does not fit.";
  if (value === "top" || value === "inline-end") return `Tries the ${value.replace("-", " ")} anchor position as a named fallback area.`;
  if (value.startsWith("--")) return `Uses the named @position-try fallback ${value}.`;
  if (value.startsWith("[")) return "Uses bracket syntax to list multiple fallback placements in order.";
  return cascadeGuidance("position-try-fallbacks", value);
}

function positionTryOrderGuidance(value: string) {
  if (value === "normal") return "Keeps the declared fallback order: the first fitting placement wins.";
  if (value === "most-width") return "Chooses the fitting fallback with the most available width.";
  if (value === "most-height") return "Chooses the fitting fallback with the most available height.";
  if (value === "most-block-size") return "Chooses the fitting fallback with the most available logical block size.";
  if (value === "most-inline-size") return "Chooses the fitting fallback with the most available logical inline size.";
  return cascadeGuidance("position-try-order", value);
}

function positioningGuidance(property: string, value: string, className: string): ReactNode {
  if (property === "display") return displayGuidance(value, className);
  if (property === "box-sizing") return boxSizingGuidance(value, className);
  if (property === "visibility") {
    if (value === "visible") return "Paints the element normally.";
    if (value === "hidden") return "Hides the element while keeping its layout space.";
    if (value === "collapse") return "Collapses table rows/columns where supported; otherwise behaves much like hidden.";
    return cascadeGuidance("visibility", value);
  }
  if (property === "position") return positionGuidance(value, className);
  if (property === "inset") return insetGuidance(value, className);
  if (property === "z-index") return zIndexGuidance(value);
  if (property === "float") return floatGuidance(value);
  if (property === "clear") return clearGuidance(value);
  if (property === "anchor-name") return anchorNameGuidance(value);
  if (property === "anchor-scope") return anchorScopeGuidance(value);
  if (property === "position-anchor") return positionAnchorGuidance(value);
  if (property === "position-area") return positionAreaGuidance(value);
  if (property === "position-visibility") return positionVisibilityGuidance(value);
  if (property === "overlay") return overlayGuidance(value);
  if (property === "position-try-fallbacks") return positionTryFallbacksGuidance(value);
  if (property === "position-try-order") return positionTryOrderGuidance(value);
  return `Sets ${property} to ${value}.`;
}

export function PositioningCanvas({
  title,
  intro,
  property,
  label = `${property}:`,
  note,
  children,
  exampleGroups,
  extraReferenceRows,
}: {
  title: string;
  intro: ReactNode;
  property: string;
  label?: ReactNode;
  note: ReactNode;
  children?: ReactNode;
  exampleGroups?: readonly StandardGeneratedExampleGroup[];
  extraReferenceRows?: readonly GeneratedGuidanceRow[];
}) {
  return (
    <StandardGeneratedDemo anchorPrefix={`positioning-${property}`} exampleGroups={exampleGroups} extraReferenceRows={extraReferenceRows} guidance={(value, className) => positioningGuidance(property, value, className)} intro={intro} label={label} note={note} property={property} table={positioningTable} title={title}>
      {children}
    </StandardGeneratedDemo>
  );
}
