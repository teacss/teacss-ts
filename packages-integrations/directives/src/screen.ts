import type { Atrule } from "css-tree";
import { resolveScreenQuery } from "./screen-core";
import type { TransformerDirectivesContext } from "./types";

const screenRuleRE = /(@screen[ \t\n\r\f][^{]+).+/g;

export function handleScreen({ code, generator }: TransformerDirectivesContext, node: Atrule) {
  if (node.prelude?.type !== "Raw") return;
  const query = resolveScreenQuery(node.prelude.value, generator.config.theme);
  if (!query) return;

  const offset = node.loc!.start.offset;
  const str = code.original.slice(offset, node.loc!.end.offset);
  for (const match of str.matchAll(screenRuleRE)) {
    code.overwrite(offset + match.index!, offset + match.index! + match[1].length, `@media ${query}`);
  }
}
