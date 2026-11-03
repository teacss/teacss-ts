import { COLOR_STEPS } from "./color-steps";
import { buildNamespaces, classifyCustomVar, isColorScale } from "./customToTheme";
import { parseCustomPrelude } from "./parseEntry";
import { scanCustomBlocks } from "./scanCustom";

export interface CustomDiagnostic {
  /** The custom-property name (`--colour-brand-500`), or the raw prelude for a block-level diagnostic. */
  property: string;
  /** Offset range of the property name (or the at-rule header) in the source (for mapping to an editor range). */
  start: number;
  end: number;
  reason: "unknown-prefix" | "illegal-color-step" | "mode-non-color" | "removed-theme";
  message: string;
}

const PALETTE_STEPS = COLOR_STEPS.join(" ");

function messageFor(property: string, reason: CustomDiagnostic["reason"]): string {
  switch (reason) {
    case "unknown-prefix":
      return `@custom var "${property}" matches no theme namespace — ignored (not registered and not emitted); define application variables in native CSS.`;
    case "illegal-color-step":
      return `@custom var "${property}" has an illegal color step — palette steps are ${PALETTE_STEPS}.`;
    case "mode-non-color":
      return `@custom var "${property}" is ignored in a mode block (not registered and not emitted); mode blocks change colors only.`;
    case "removed-theme":
      return `@custom ${property}: named themes were removed; use global / mode values and data-css-<role> palette selectors.`;
  }
}

/** Position-aware custom-property diagnostics shared by builds and editors. */
export function diagnoseCustom(css: string, themeKeys: string[]): CustomDiagnostic[] {
  const namespaces = buildNamespaces(themeKeys);
  const out: CustomDiagnostic[] = [];
  const blocks = scanCustomBlocks(css);

  for (const block of blocks) {
    const prelude = parseCustomPrelude(block.mode);
    if (prelude.kind === "invalid") {
      out.push({ property: block.mode!, start: block.start, end: block.open, reason: "removed-theme", message: messageFor(block.mode!, "removed-theme") });
      continue;
    }

    for (const decl of block.declarations) {
      const { property, start, end } = decl;
      const c = classifyCustomVar(property.slice(2), namespaces);
      const reason = !c.ok ? c.reason : prelude.kind === "mode" && !isColorScale(c) ? "mode-non-color" : undefined;
      if (reason) out.push({ property, start, end, reason, message: messageFor(property, reason) });
    }
  }

  return out;
}
