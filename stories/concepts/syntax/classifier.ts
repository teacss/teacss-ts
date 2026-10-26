import type { SegmentClassifier } from "./tokenSegments";

const colorLiteralRE = /^#(?:[0-9a-f]{3,8})$/i;
const colorFunctionRE = /^(?:rgb|rgba|hsl|hsla|hwb|oklch|oklab|lab|lch|device-cmyk|color)\(/i;
const atRuleConditionRE = /^(?:media|supports|container)\b/;

/** Build the preset-aware token classifier used by editor tooling and syntax generation. */
export function createSegmentClassifier(theme: Record<string, unknown> = {}): SegmentClassifier {
  const colorFamilies = new Set(Object.keys((theme.colors ?? {}) as Record<string, unknown>));
  const breakpoints = new Set(Object.keys((theme.breakpoint ?? theme.breakpoints ?? {}) as Record<string, unknown>));

  return {
    isColorValue(value) {
      let normalized = value.trim();
      if (normalized.startsWith("[") && normalized.endsWith("]")) normalized = normalized.slice(1, -1);
      if (!normalized) return false;
      if (normalized === "current" || normalized === "transparent") return true;
      if (colorLiteralRE.test(normalized) || colorFunctionRE.test(normalized)) return true;
      const family = normalized.split("/")[0].split("-")[0];
      return colorFamilies.has(family);
    },
    isBreakpoint(condition) {
      if (atRuleConditionRE.test(condition)) return true;
      const name = condition.replace(/^(?:max|min)-/, "").split(/[^a-z0-9]/i)[0];
      return breakpoints.has(name);
    },
  };
}
