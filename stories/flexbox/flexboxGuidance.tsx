import type { ReactNode } from "react";
import { GeneratedRuleGuidanceSection } from "../_shared/GeneratedRuleGuidanceSection";
import type { GeneratedVocabTable } from "../_shared/generatedGuidance";
import tables from "../_vocab/tables.generated.json";

const flexboxTable = tables.flexbox as GeneratedVocabTable;

function flexDirectionGuidance(value: string, className: string) {
  const prefix = className.startsWith("flex-") && !className.startsWith("flex-direction:") ? "Bare shorthand: " : "";
  const direction = value.startsWith("flex-") ? value.slice("flex-".length) : value;
  if (direction === "row") return `${prefix}lays items along the inline axis in normal order.`;
  if (direction === "row-reverse") return `${prefix}lays items along the inline axis in reverse visual order.`;
  if (direction === "column") return `${prefix}stacks items along the block axis in normal order.`;
  return `${prefix}stacks items along the block axis in reverse visual order.`;
}

function flexWrapGuidance(value: string, className: string) {
  const prefix = className.includes(":") ? "" : "Bare shorthand: ";
  if (value === "wrap") return `${prefix}allows items to wrap onto additional lines.`;
  if (value === "nowrap") return `${prefix}keeps every item on one flex line.`;
  return `${prefix}wraps onto additional lines in the reverse cross-axis direction.`;
}

function flexBasisGuidance(value: string) {
  if (value === "auto") return "Uses the item's own size as the starting flex basis.";
  if (value === "full") return "Starts the item at 100% of the main axis.";
  if (value === "content") return "Uses the content size before grow or shrink runs.";
  if (value === "min") return "Uses min-content, so the item can shrink to its smallest readable content width.";
  if (value === "max") return "Uses max-content, preserving the content's preferred unwrapped size.";
  if (value === "fit") return "Uses fit-content, clamping the item between min-content and available space.";
  if (value === "stretch") return "Requests stretch sizing where the browser supports it.";
  if (value === "px") return "Uses a one-pixel basis for tiny divider-like flex items.";
  return `Uses the ${value} container scale as the starting flex basis.`;
}

function gapGuidance(value: string, className: string) {
  const axis = className.startsWith("gap-x:") ? "column gap" : className.startsWith("gap-y:") ? "row gap" : "row and column gaps";
  if (value === "0") return `Removes the ${axis}.`;
  if (value === "normal") return `Uses the CSS normal value for the ${axis}; in flex and grid layouts this usually behaves like no extra gap.`;
  return `Sets the ${axis} to spacing scale ${value}.`;
}

function flexboxGuidance(property: string, value: string, className: string) {
  if (property === "flex-direction") return flexDirectionGuidance(value, className);
  if (property === "flex-wrap") return flexWrapGuidance(value, className);
  if (property === "flex") {
    if (value === "none") return "Prevents the item from growing or shrinking; it keeps its content size.";
    if (value === "initial") return "Uses 0 1 auto: size to content, allow shrink, do not grow.";
    return "Uses 1 1 auto: size to content, then grow to share available space.";
  }
  if (property === "flex-basis") return flexBasisGuidance(value);
  if (property === "flex-grow") return value === "0" ? "Leaves free space unused by this item." : "Lets this item absorb free space on the flex line.";
  if (property === "flex-shrink") return value === "1" ? "Allows the item to shrink when the line is tight." : "Prevents the item from shrinking below its basis.";
  if (property === "order") {
    if (value === "first") return "Moves the item before its siblings visually; DOM order is unchanged.";
    if (value === "last") return "Moves the item after its siblings visually; DOM order is unchanged.";
    return "Resets the item to normal order 0.";
  }
  if (property === "gap") return gapGuidance(value, className);
  return `Sets ${property} to ${value}.`;
}

export function FlexboxGuidance({ property, note }: { property: string; note: ReactNode }) {
  return <GeneratedRuleGuidanceSection table={flexboxTable} property={property} note={note} guidance={(value, className) => flexboxGuidance(property, value, className)} anchorPrefix={`flexbox-${property}`} />;
}
