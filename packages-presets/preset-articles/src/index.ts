import type { Preset } from "@teacss/core";
import { articleRule } from "./article";

export function presetArticles(): Preset<object> {
  return {
    name: "@teacss/preset-articles",
    rules: [articleRule],
  };
}

export default presetArticles;
