import type { AtRuleItem } from "./css-items";
import { resolveScreenQuery } from "./screen-core";
import type { TransformerDirectivesContext } from "./types";

/** The `@screen <query>` head, up to the block, becomes `@media <condition>`. */
export function handleScreen({ code, source, generator }: TransformerDirectivesContext, item: AtRuleItem) {
  if (!item.block) return;
  const query = resolveScreenQuery(source.slice(...item.prelude), generator.config.theme);
  if (query) code.overwrite(item.start, item.block[0] - 1, `@media ${query}`);
}
