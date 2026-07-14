import type { ReactNode } from "react";
import layoutsTable from "../_vocab/tables.generated/layouts.json";
import spacingTable from "../_vocab/tables.generated/spacing.json";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable } from "./generatedGuidance";
import { StandardGeneratedDemo, type StandardGeneratedExampleGroup } from "./StandardGeneratedSections";

const positioningTable = { ...layoutsTable, ...spacingTable } as GeneratedVocabTable;

function displayGuidance(value: string) {
  const cascade = cascadeGuidance("display", value);
  if (cascade) return cascade;
  if (value.startsWith("$")) return "Reads the display value from a CSS variable.";
  if (value.startsWith("[")) return "Uses the exact bracketed CSS display value.";
  if (value === "block") return "Starts on a new line and fills the available inline size.";
  if (value === "inline") return "Flows inside text and does not accept normal width or height sizing.";
  if (value === "inline-block") return "Flows inline while still accepting width, height, padding, and margin like a small block.";
  if (value === "inline-flex") return "Creates an inline-level flex container.";
  if (value === "inline-grid") return "Creates an inline-level grid container.";
  if (value === "inline-table") return "Creates an inline-level table wrapper.";
  if (value === "flex") return "Creates a block-level flex container for one-dimensional layout.";
  if (value === "grid") return "Creates a block-level grid container for two-dimensional layout.";
  if (value.startsWith("table")) return `Uses the CSS table layout role ${value}.`;
  if (value === "flow") return "Uses normal block-and-inline flow layout.";
  if (value === "flow-root") return "Creates a new block formatting context so floats and margins stay contained.";
  if (value.startsWith("ruby")) return "Uses a ruby annotation layout role.";
  if (value === "list-item") return "Renders like a list item with marker behavior.";
  if (value === "contents") return "Removes this element's own box while keeping its children in layout.";
  if (value === "none") return "Removes the element and its children from layout and painting.";
  return `Sets display to ${value}.`;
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
  if (value === "fixed") return `${prefix}removes the box from normal flow and normally positions it against the viewport; a transformed ancestor can establish its fixed-position containing block instead.`;
  if (value === "sticky") return `${prefix}flows normally until the scroll container reaches the chosen inset, then sticks.`;
  return cascadeGuidance("position", value);
}

function insetGuidance(value: string, className: string) {
  const prefix = className.slice(0, className.indexOf(":"));
  const target =
    prefix === "inset"
      ? "all four inset edges"
      : prefix === "inset-inline"
        ? "logical inline start and inline end"
        : prefix === "inset-block"
          ? "logical block start and block end"
          : prefix === "inset-inline-start"
            ? "logical inline start"
            : prefix === "inset-inline-end"
              ? "logical inline end"
              : prefix === "inset-block-start"
                ? "logical block start"
                : prefix === "inset-block-end"
                  ? "logical block end"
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
  const cascade = cascadeGuidance("z-index", value);
  if (cascade) return cascade;
  if (value === "auto") return "Uses the browser's normal stacking order inside the current stacking context.";
  if (value.startsWith("$")) return "Reads the stacking level from a CSS variable.";
  if (value.startsWith("[")) return "Uses the exact bracketed integer stacking level.";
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
  const cascade = cascadeGuidance("anchor-name", value);
  if (cascade) return cascade;
  if (value === "none") return "Removes any anchor name from the element.";
  if (value.startsWith("$")) return "Reads the anchor name or name list from a CSS variable.";
  if (value.startsWith("[")) return "Registers the comma-separated dashed-ident anchor names authored inside the brackets.";
  return `Registers this element as CSS anchor ${value} so positioned elements can reference it.`;
}

function anchorScopeGuidance(value: string) {
  const cascade = cascadeGuidance("anchor-scope", value);
  if (cascade) return cascade;
  if (value === "none") return "Keeps anchor-name lookup at the default scope.";
  if (value === "all") return "Scopes all descendant anchor names to this subtree.";
  if (value.startsWith("$")) return "Reads the scoped anchor name or name list from a CSS variable.";
  if (value.startsWith("[")) return "Scopes multiple named anchors at once; underscores become separators in the emitted CSS.";
  return `Scopes anchor lookup for ${value} to this subtree.`;
}

function positionAnchorGuidance(value: string) {
  const cascade = cascadeGuidance("position-anchor", value);
  if (cascade) return cascade;
  if (value === "normal") return "Uses no default anchor when position-area is none; otherwise it behaves like auto.";
  if (value === "none") return "Gives the positioned box no default anchor element.";
  if (value === "auto") return "Uses the implicit anchor element when one exists.";
  if (value === "match-parent") return "Reuses the parent's default anchor element when it is acceptable for this box.";
  if (value.startsWith("$")) return "Reads the default anchor selection from a CSS variable.";
  return `Binds the positioned element to CSS anchor ${value}.`;
}

function positionAreaGuidance(value: string) {
  const cascade = cascadeGuidance("position-area", value);
  if (cascade) return cascade;
  if (value === "none") return "Leaves anchor positioning without a named area preference.";
  if (value.startsWith("$")) return "Reads the position-area value from a CSS variable.";
  if (value.startsWith("[")) return "Uses an arbitrary anchor-position area pair; underscores become spaces in the emitted CSS.";
  if (value === "span-all") return "Lets the positioned element span the full anchor positioning grid.";
  if (value.includes("block") || value.includes("inline") || value === "start" || value === "end" || value === "self-start" || value === "self-end" || value === "span-start" || value === "span-end" || value === "span-self-start" || value === "span-self-end") {
    return `Targets the logical ${value} region of the anchor positioning grid.`;
  }
  if (value.includes("x-") || value.includes("y-") || value.includes("top") || value.includes("right") || value.includes("bottom") || value.includes("left")) return `Targets the physical ${value} region of the anchor positioning grid.`;
  return `Targets the ${value} region of the anchor positioning grid.`;
}

function positionVisibilityGuidance(value: string) {
  const cascade = cascadeGuidance("position-visibility", value);
  if (cascade) return cascade;
  if (value === "always") return "Keeps the anchor-positioned element represented regardless of anchor validity, visibility, or overflow checks.";
  if (value === "anchor-valid") return "Hides the positioned element when it references a default anchor box that cannot be resolved.";
  if (value === "anchor-visible") return "Hides the positioned element when its default anchor box is invisible or clipped by intervening boxes.";
  if (value === "no-overflow") return "Hides the positioned element when it still overflows its inset-modified containing block after position-try fallbacks.";
  if (value === "[anchor-valid_no-overflow]") return "Combines anchor validity and overflow checks; underscores become spaces in the emitted CSS.";
  if (value.startsWith("$")) return "Reads the conditional visibility checks from a CSS variable.";
  return `Sets position-visibility to ${value}.`;
}

function positionTryGuidance(value: string) {
  const cascade = cascadeGuidance("position-try", value);
  if (cascade) return cascade;
  if (value === "none") return "Clears the position fallback list and keeps the normal fallback order.";
  if (value.startsWith("$")) return "Reads the complete position-try shorthand from a CSS variable.";
  if (value.startsWith("--")) return `Uses the named @position-try rule ${value} as a fallback option.`;
  if (value.startsWith("[")) return "Authors a complete shorthand with an optional fallback order followed by one or more fallback candidates.";
  if (value.startsWith("flip-")) return `Tries the ${value} tactic when the base anchored position overflows.`;
  return `Tries the ${value} position-area as a fallback when the base anchored position overflows.`;
}

function overlayGuidance(value: string) {
  if (value === "auto") return "Keeps a top-layer element represented during discrete display or overlay transitions.";
  if (value === "none") return "Removes the preserved overlay state so the top-layer element disappears immediately.";
  return cascadeGuidance("overlay", value);
}

function positioningGuidance(property: string, value: string, className: string): ReactNode {
  if (property === "display") return displayGuidance(value);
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
  if (property === "position-try") return positionTryGuidance(value);
  if (property === "overlay") return overlayGuidance(value);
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
  sourceHint,
}: {
  title: string;
  intro: ReactNode;
  property: string;
  label?: ReactNode;
  note: ReactNode;
  children?: ReactNode;
  exampleGroups?: readonly StandardGeneratedExampleGroup[];
  extraReferenceRows?: readonly GeneratedGuidanceRow[];
  sourceHint?: string;
}) {
  return (
    <StandardGeneratedDemo
      anchorPrefix={`positioning-${property}`}
      exampleGroups={exampleGroups}
      extraReferenceRows={extraReferenceRows}
      guidance={(value, className) => positioningGuidance(property, value, className)}
      intro={intro}
      label={label}
      note={note}
      property={property}
      sourceHint={sourceHint}
      table={positioningTable}
      title={title}
    >
      {children}
    </StandardGeneratedDemo>
  );
}
