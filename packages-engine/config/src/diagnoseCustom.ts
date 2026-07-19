import { COLOR_STEPS } from "./color-steps";
import { buildNamespaces, classifyCustomVar } from "./customToTheme";
import { scanCustomBlocks } from "./scanCustom";

export interface CustomDiagnostic {
  /** The custom-property name, e.g. `--colour-brand-500`. */
  property: string;
  /** Offset range of the property name in the source (for mapping to an editor range). */
  start: number;
  end: number;
  reason: "unknown-prefix" | "illegal-color-step";
  message: string;
}

const PALETTE_STEPS = COLOR_STEPS.join(" ");

function messageFor(property: string, reason: CustomDiagnostic["reason"]): string {
  return reason === "unknown-prefix" ? `@custom var "${property}" matches no theme namespace — not registered (emitted as a plain :root var).` : `@custom var "${property}" has an illegal color step — palette steps are ${PALETTE_STEPS}.`;
}

/**
 * Position-aware `@custom` diagnostics: for every `--x` declaration inside a
 * `@custom {}` block that won't register (unknown namespace prefix, or an
 * illegal color step), return its source range + a message.
 * `themeKeys` are the scale-namespace keys of the resolved preset theme.
 *
 * Shares the classification with `customToTheme`, so the editor and the build
 * agree on what registers. Pure: offsets in, no I/O — the caller maps offsets
 * to an editor `Range`.
 */
export function diagnoseCustom(css: string, themeKeys: string[]): CustomDiagnostic[] {
  const namespaces = buildNamespaces(themeKeys);
  const out: CustomDiagnostic[] = [];

  for (const block of scanCustomBlocks(css)) {
    for (const decl of block.declarations) {
      const { property, start, end } = decl;
      const c = classifyCustomVar(property.slice(2), namespaces);
      if (c.ok) continue;

      out.push({ property, start, end, reason: c.reason, message: messageFor(property, c.reason) });
    }
  }

  return out;
}
