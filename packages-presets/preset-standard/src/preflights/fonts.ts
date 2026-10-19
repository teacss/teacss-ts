import type { Preflight } from "@teacss/core";
import { decodeCssIdentifier } from "@teacss/rule-helpers";
import { fallbackDescriptors, fontFaces } from "../fonts/generated";
import { extractCssVariableReferences, rewriteInternalVariableName } from "../postprocessors/theme-variable-usage";
import { themeVariables } from "../theme-variables";
import type { PresetStandardOptions, Theme } from "../types";
import { getResetCSS, resetPreflightCSS } from "./reset";
import { type ModeBlock, referencedVariableClosure } from "./variable-demand";

export function fontDemand(css: readonly string[], blocks: ModeBlock[], variablePrefix: string, keys: string[] = []): Set<"sans" | "mono"> {
  const included = referencedVariableClosure([...css.flatMap(extractCssVariableReferences), ...keys], blocks, variablePrefix);
  const families = new Set<"sans" | "mono">();
  for (const family of ["sans", "mono"] as const) {
    if (included.has(`--font-family-${family}`) || css.some((value) => value.includes(`Geist ${family === "sans" ? "Sans" : "Mono"}`))) families.add(family);
  }
  return families;
}

function fallback(family: string, local: keyof typeof fallbackDescriptors, weight: string): string {
  const metrics = fallbackDescriptors[local];
  return `@font-face{font-family:"Geist ${family} Fallback";src:local("${local}");font-style:normal;font-weight:${weight};size-adjust:${metrics.sizeAdjustPercent}%;ascent-override:${metrics.ascentOverridePercent}%;descent-override:${metrics.descentOverridePercent}%;line-gap-override:${metrics.lineGapOverridePercent}%;}`;
}

export function preflightFonts(options: PresetStandardOptions): Preflight<Theme> {
  return {
    getCSS({ generated = [], theme, generator }) {
      const { base, modes } = themeVariables(theme, options);
      const blocks = [base, ...modes.values()].map((values) => ({ selector: "", entries: Object.entries(values) }));
      const variablePrefix = options.variablePrefix ?? "T-";
      const families = fontDemand(
        [...(generator.config.preflights.some((preflight) => preflight.getCSS === getResetCSS) ? [resetPreflightCSS] : []), ...generated.map((utility) => utility[2])],
        blocks,
        variablePrefix,
        generated.flatMap((utility) => utility[4]?.custom?.preflightKeys ?? []).map((key) => decodeCssIdentifier(rewriteInternalVariableName(key, variablePrefix))),
      );
      const css = fontFaces.filter((face) => families.has(face.family)).map((face) => `@font-face{font-family:"Geist ${face.family === "sans" ? "Sans" : "Mono"}";src:url("${face.url}") format("woff2");font-style:${face.style};font-weight:${face.weight};font-display:swap;unicode-range:${face.unicodeRange};}`);
      if (families.has("sans")) css.push(fallback("Sans", "Arial", "100 500"), fallback("Sans", "Arial Bold", "600 900"));
      if (families.has("mono")) css.push(fallback("Mono", "Menlo", "100 900"));
      return css.join("");
    },
  };
}
