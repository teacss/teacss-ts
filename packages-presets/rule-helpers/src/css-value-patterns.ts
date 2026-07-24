import { cssLengthUnitRESource, cssLengthUnits } from "./constants";

const teacssLengthPercentageUnitRESource = `(?:${cssLengthUnits.join("|")})`;

export const numberWithUnitRE = new RegExp(`^(-?\\d*(?:\\.\\d+)?)(${teacssLengthPercentageUnitRESource})?$`, "i");
export const numberRE = /^(-?\d*(?:\.\d+)?)$/;
export const angleRE = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:deg|grad|rad|turn)$/;
export const percentRE = /^-?(?:\d+(?:\.\d+)?|\.\d+)%$/;
export const lengthRE = new RegExp(`^-?(?:\\d+(?:\\.\\d+)?|\\.\\d+)${cssLengthUnitRESource}$`, "i");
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
