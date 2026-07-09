export const numberWithUnitRE = /^(-?\d*(?:\.\d+)?)(px|pt|pc|%|r?(?:em|ex|lh|cap|ch|ic)|(?:[sld]?v|cq)(?:[whib]|min|max)|in|cm|mm|rpx)?$/i;
export const numberRE = /^(-?\d*(?:\.\d+)?)$/;
export const explicitAngleRE = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:deg|grad|rad|turn)$/;
export const percentRE = /^-?(?:\d+(?:\.\d+)?|\.\d+)%$/;
export const lengthRE = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|ch|ex|lh|rlh|vw|vh|vmin|vmax|svw|svh|lvw|lvh|dvw|dvh|cm|mm|in|pt|pc|q)$/;
export const unitOnlyRE = /^(px|[sld]?v[wh])$/i;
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
export const bracketTypeRe = /^\[(color|image|length|size|position|quoted|string):/i;
