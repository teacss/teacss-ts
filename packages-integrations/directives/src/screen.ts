import type { Atrule } from "css-tree";
import { resolveScreenQuery } from "../../screen-core";
import type { TransformerDirectivesContext } from "./types";

// eslint-disable-next-line regexp/no-misleading-capturing-group
const screenRuleRE = /(@screen [^{]+)(.+)/g;

export function handleScreen({ code, generator }: TransformerDirectivesContext, node: Atrule) {
  if (node.prelude?.type !== "Raw") return;
  const query = resolveScreenQuery(node.prelude.value, generator.config.theme);
  if (!query) return;

  const offset = node.loc!.start.offset;
  const str = code.original.slice(offset, node.loc!.end.offset);
  const matches = Array.from(str.matchAll(screenRuleRE));

  if (!matches.length) return;

  for (const match of matches) {
    code.overwrite(offset + match.index!, offset + match.index! + match[1].length, `@media ${query}`);
  }
}
