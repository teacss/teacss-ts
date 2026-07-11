import { h } from "@teacss/rule-helpers";
import { resolveGradientAngleValue, resolveGradientShapeComponent, resolveGradientToComponent, resolvePosition } from "./gradient";
import { classifyMaskExplicitStop, classifyMaskInferredStop, isMaskGradientPlacement, isMaskGradientSetup, isMaskGradientSlot, type MaskStopField } from "./mask-syntax";

type MaskGradient = "linear" | "radial" | "conic";
type ResolvedMaskStopField = "color" | "position";
type MaskStopSyntax = readonly [field: ResolvedMaskStopField, value?: string];

export type { MaskStopField } from "./mask-syntax";

function isNonEmpty(value: string | undefined): boolean {
  return value != null && value.trim().length > 0;
}

function resolveNumericPosition(value: string): string | undefined {
  const number = h.fraction.number(value);
  return number == null ? undefined : `calc(var(--spacing) * ${number})`;
}

export function resolveMaskGradientSlot(value: string): string | undefined {
  if (!isMaskGradientSlot(value)) return;
  return h.bracket(value);
}

export function resolveMaskGradientSetup(kind: MaskGradient, value: string): string | undefined {
  if (!isMaskGradientSetup(kind, value)) return;
  if (kind === "linear") return resolveMaskGradientSlot(value) ?? resolveGradientToComponent(value);
  if (kind === "radial") return resolveGradientShapeComponent(value);
  return resolveGradientAngleValue(value);
}

export function resolveMaskGradientPlacement(value: string): string | undefined {
  if (!isMaskGradientPlacement(value)) return;
  const position = h.bracket.cssvar(value) ?? resolvePosition(value);
  return isNonEmpty(position) ? position : undefined;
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
