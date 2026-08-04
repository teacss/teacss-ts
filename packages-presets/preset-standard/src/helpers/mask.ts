import { h } from "@teacss/rule-helpers";
import { classifyMaskExplicitStop, classifyMaskInferredStop, type MaskStopField } from "./mask-syntax";

type ResolvedMaskStopField = "color" | "position";
type MaskStopSyntax = readonly [field: ResolvedMaskStopField, value?: string];

export type { MaskStopField } from "./mask-syntax";

function isNonEmpty(value: string | undefined): boolean {
  return value != null && value.trim().length > 0;
}

function resolveNumericPosition(value: string): string | undefined {
  // Bare numbers ride the spacing scale. Fractions and `full` fall through to
  // the percentage resolver (`h.fraction`) like the sizing utilities — a
  // percentage must not be multiplied into the spacing length.
  const number = h.number(value);
  return number == null ? undefined : `calc(var(--spacing) * ${number})`;
}

export function resolveMaskExplicitStopSyntax(field: MaskStopField, value: string): MaskStopSyntax | undefined {
  const resolvedField = classifyMaskExplicitStop(field, value);
  if (resolvedField == null) return;
  if (resolvedField === "color") return ["color"];
  const numericPosition = resolveNumericPosition(value);
  if (field === "position") {
    const position = numericPosition ?? h.bracket.cssvar.fraction.rem(value);
    return isNonEmpty(position) ? ["position", position] : undefined;
  }
  const angle = h.bracket.cssvar(value) ?? value;
  return isNonEmpty(angle) ? ["position", angle] : undefined;
}

export function resolveMaskInferredStopSyntax(value: string): MaskStopSyntax | undefined {
  const field = classifyMaskInferredStop(value);
  if (field == null) return;
  if (field === "color") return ["color"];
  const numericPosition = resolveNumericPosition(value);
  if (numericPosition != null) return ["position", numericPosition];
  const position = h.bracket.cssvar.fraction.rem(value);
  return isNonEmpty(position) ? ["position", position] : undefined;
}
