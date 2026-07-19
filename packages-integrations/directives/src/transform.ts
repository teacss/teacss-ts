import type { MagicStringLike, TeacssGenerator } from "@teacss/core";
import { toArray } from "@teacss/core";
import { hasIconFn, hasThemeFn } from "@teacss/rule-helpers";
import type { CssNode, List, ListItem } from "css-tree";
import { parse, walk } from "css-tree";
import { handleApply } from "./apply";
import { handleFunction } from "./functions";
import { handleScreen } from "./screen";
import type { TransformerDirectivesContext, TransformerDirectivesOptions } from "./types";

export async function transformDirectives(code: MagicStringLike, generator: TeacssGenerator, options: TransformerDirectivesOptions, filename?: string, originalCode?: string, offset?: number) {
  let { applyVariable } = options;
  const varStyle = options.varStyle;
  if (applyVariable === undefined) {
    applyVariable = varStyle !== undefined ? (varStyle ? [`${varStyle}apply`] : []) : ["--at-apply"];
  }
  applyVariable = toArray(applyVariable || []);

  const containsApplySyntax = (code: string) => code.includes("@apply") || applyVariable.some((s) => code.includes(s));

  const parseCode = originalCode || code.original;
  const hasApply = containsApplySyntax(parseCode);
  const hasScreen = parseCode.includes("@screen");
  const hasFn = hasThemeFn(parseCode) || hasIconFn(parseCode);

  if (!hasApply && !hasFn && !hasScreen) return;

  const ast = parse(parseCode, {
    parseCustomProperty: true,
    parseAtrulePrelude: false,
    positions: true,
    filename,
    offset,
  });

  if (ast.type !== "StyleSheet") return;

  const stack: Promise<void>[] = [];

  const ctx: TransformerDirectivesContext = {
    options,
    applyVariable,
    generator,
    code,
    filename,
    offset,
  };

  const processNode = async (node: CssNode, _item: ListItem<CssNode>, _list: List<CssNode>) => {
    if (hasScreen && node.type === "Atrule" && node.name === "screen") handleScreen(ctx, node);
    else if (node.type === "Function") await handleFunction(ctx, node);
    else if (node.type === "Rule") await handleApply(ctx, node);
  };

  walk(ast, (...args) => stack.push(processNode(...args)));

  await Promise.all(stack);

  const oldCode = code.toString();
  // Recursive calls share the outer MagicString. Only the outer call may
  // replace the whole document after every async node transform has settled.
  if (originalCode === undefined && !containsApplySyntax(oldCode)) {
    const newCode = oldCode.replace(/([^{}]+)\{\s*\}\s*/g, (m, selector) => {
      // Only remove empty rules with valid selectors
      if (/^[\s\w\-.,#:[\]=*"'>~+^$|()\\]+$/.test(selector.trim())) return "";
      return m;
    });

    if (newCode !== oldCode) code.update(0, code.original.length, newCode);
  }
}
