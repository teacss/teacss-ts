export const LAYER_IMPORTS = "imports";
export const LAYER_PRIMITIVES = "primitives";
export const LAYER_PROPERTIES = "properties";
export const LAYER_PREFLIGHTS = "preflights";
export const LAYER_SHORTCUTS = "shortcuts";
export const LAYER_UTILITIES = "utilities";

export const DEFAULT_LAYERS = Object.freeze({
  [LAYER_IMPORTS]: -200,
  [LAYER_PROPERTIES]: -150,
  [LAYER_PREFLIGHTS]: -100,
  [LAYER_SHORTCUTS]: -50,
  [LAYER_PRIMITIVES]: -10,
  [LAYER_UTILITIES]: 0,
});
