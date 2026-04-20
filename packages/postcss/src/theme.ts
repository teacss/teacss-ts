import type { TeacssGenerator } from "@teacss/core";
import { transformThemeFn } from "@teacss/rule-helpers";
import type { Root } from "postcss";

export async function parseTheme(root: Root, generator: TeacssGenerator) {
  root.walkDecls((decl) => {
    decl.value = transformThemeFn(decl.value, generator.config.theme);
  });
}
