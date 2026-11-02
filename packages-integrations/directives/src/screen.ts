import type { AtRuleItem } from "./css-items";
import { resolveScreenQuery } from "./screen-core";
import type { TransformerDirectivesContext } from "./types";

/** The `@screen <query>` head, up to its block or `;`, becomes `@media <condition>`. */
export function handleScreen({ code, source, generator }: TransformerDirectivesContext, item: AtRuleItem) {
  const query = resolveScreenQuery(source.slice(...item.prelude), generator.config.theme);
  if (query) code.overwrite(item.start, item.block ? item.block[0] - 1 : item.prelude[1], `@media ${query}`);
}
