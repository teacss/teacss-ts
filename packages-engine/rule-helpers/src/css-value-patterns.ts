import { cssLengthUnitRESource, cssLengthUnits } from "./constants";

const teacssLengthPercentageUnitRESource = `(?:${cssLengthUnits.join("|")})`;

// Numbers follow the full css-values-4 grammar: optional sign, then digits
// with an optional exponent. Callers parse the capture with Number.parseFloat,
// whose NaN result guards the degenerate empty/sign-only matches.
export const numberWithUnitRE = new RegExp(`^([+-]?\\d*(?:\\.\\d+)?(?:e[+-]?\\d+)?)(${teacssLengthPercentageUnitRESource})?$`, "i");
export const numberRE = /^([+-]?\d*(?:\.\d+)?(?:e[+-]?\d+)?)$/i;
export const angleRE = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?(?:deg|grad|rad|turn)$/i;
export const percentRE = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?%$/i;
export const lengthRE = new RegExp(`^[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:e[+-]?\\d+)?${cssLengthUnitRESource}$`, "i");
export const unitOnlyMap: Record<string, number> = {
  px: 1,
  vw: 100,
  vh: 100,
  svw: 100,
  svh: 100,
  dvw: 100,
  dvh: 100,
  lvh: 100,
  lvw: 100,
};
export const unitOnlyRE = new RegExp(`^(${Object.keys(unitOnlyMap).join("|")})$`, "i");
export const bracketTypeRe = /^\[(color|image|length|size|position|quoted|string):/i;
