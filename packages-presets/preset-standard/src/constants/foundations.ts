export const breakpointKeywords = ["xs", "sm", "md", "lg", "xl"] as const;
export const magnitudeKeywords = ["mini", "small", "medium", "large", "wide"] as const;
export const placementKeywords = ["top", "bottom", "left", "right", "center", "top-left", "top-right", "bottom-left", "bottom-right"] as const;
export const multiplerKeywords = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
export const containerKeywords = ["1c", "2c", "3c", "4c", "5c", "6c", "7c", "8c", "9c"] as const;
export const arabicnumKeywords = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
export const lineWidthKeywords = ["thin", "medium", "thick"] as const;

export const primaryColors = ["gold", "bronze", "brown", "yellow", "amber", "orange", "tomato", "red", "ruby", "crimson", "pink", "plum", "purple", "violet", "iris", "indigo", "blue", "cyan", "teal", "jade", "green", "grass", "lime", "mint", "sky"] as const;
export const neutralColors = ["gray", "mauve", "slate", "sage", "olive", "sand"] as const;
export const primaryColorValues = ["gray", ...primaryColors] as const;
export const neutralColorValues = ["auto", ...neutralColors] as const;
