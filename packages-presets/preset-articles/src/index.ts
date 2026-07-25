import { LAYER_SHORTCUTS, type Preset } from "@teacss/core";
import { articleRule } from "./article";

export function presetArticles(): Preset<object> {
  return {
    layer: LAYER_SHORTCUTS,
    name: "@teacss/preset-articles",
    rules: [articleRule],
  };
}

export default presetArticles;
