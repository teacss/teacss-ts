import type { TeacssGenerator } from "@teacss/core";
import type { Root } from "postcss";
import { resolveScreenQuery } from "../../screen-core";

export async function parseScreen(root: Root, generator: TeacssGenerator, directiveName: string) {
  root.walkAtRules(directiveName, (rule) => {
    const query = resolveScreenQuery(rule.params, generator.config.theme);
    if (!query) return;

    rule.name = "media";
    rule.params = query;
  });
}
