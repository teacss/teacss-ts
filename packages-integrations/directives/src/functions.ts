import type { FunctionNode } from "css-tree";
import { resolveCssFunction } from "./function-core";
import type { TransformerDirectivesContext } from "./types";

/** The value the call was rewritten to. `property` names the declaration the call is in; `literalColors` is set in descriptor blocks and at-rule conditions. */
export async function handleFunction({ code, source, generator, options, applyUtilities }: TransformerDirectivesContext, node: FunctionNode, property: string | undefined, literalColors: boolean) {
  const value = await resolveCssFunction(generator, node, (start, end) => source.slice(start, end), options.throwOnMissing ?? true, literalColors);
  if (value === undefined) return;
  code.overwrite(node.loc!.start.offset, node.loc!.end.offset, value);
  // The variables a resolved value reads get their preflight definitions, as an applied utility's would.
  if (property !== undefined && value.includes("var(")) applyUtilities.set(node.loc!.start.offset, [[0, undefined, `${property}:${value};`, undefined, undefined, undefined, undefined]]);
  return value;
}
