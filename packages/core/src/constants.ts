export const LAYER_DEFAULT = "default";
export const LAYER_DYNAMIC = "dynamic";
export const LAYER_IMPORTS = "imports";
export const LAYER_PROPERTIES = "properties";
export const LAYER_PREFLIGHTS = "preflights";
export const LAYER_SHORTCUTS = "shortcuts";
export const LAYER_RECIPES = "recipes";

export const DEFAULT_LAYERS = {
  [LAYER_IMPORTS]: -200,
  [LAYER_PROPERTIES]: -150,
  [LAYER_PREFLIGHTS]: -100,
  [LAYER_SHORTCUTS]: -10,
  [LAYER_RECIPES]: -5,
  [LAYER_DYNAMIC]: -1,
  [LAYER_DEFAULT]: 0,
};
