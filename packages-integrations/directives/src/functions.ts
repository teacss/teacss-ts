import type { FunctionNode } from "css-tree";
import { resolveCssFunction } from "./function-core";
import type { TransformerDirectivesContext } from "./types";

export async function handleFunction({ code, generator, options }: TransformerDirectivesContext, node: FunctionNode) {
  const value = await resolveCssFunction(generator, node, (start, end) => code.slice(start, end), options.throwOnMissing ?? true);
  if (value !== undefined) code.overwrite(node.loc!.start.offset, node.loc!.end.offset, value);
}
