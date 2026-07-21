import type { TeacssGenerator } from "@teacss/core";
import { resolveScreenQuery } from "@teacss/directives/core";
import type { Root } from "postcss";

export async function parseScreen(root: Root, generator: TeacssGenerator, directiveName: string) {
  root.walkAtRules(directiveName, (rule) => {
    const query = resolveScreenQuery(rule.params, generator.config.theme);
    if (!query) return;

    rule.name = "media";
    rule.params = query;
  });
}
