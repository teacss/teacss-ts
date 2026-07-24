import type { MagicStringLike, TeacssGenerator } from "@teacss/core";
import { toArray } from "@teacss/core";
import { hasIconFn, hasThemeFn } from "@teacss/rule-helpers";
import type { Rule } from "css-tree";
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
  const applyRules = new WeakSet<Rule>();
  const scheduledRawRules = new WeakSet<Rule>();

  const ctx: TransformerDirectivesContext = {
    options,
    applyVariable,
    generator,
    code,
    filename,
    offset,
  };

  const transformRaw = (value: string, nestedOffset: number) => transformDirectives(code, generator, options, filename, value, nestedOffset);

  const transformRawChildren = async (rule: Rule) => {
    for (const child of rule.block.children) {
      if (child.type === "Raw") await transformRaw(child.value, child.loc!.start.offset);
    }
  };

  walk(ast, function (node) {
    if (hasScreen && node.type === "Atrule" && node.name === "screen") handleScreen(ctx, node);
    else if (hasFn && node.type === "Function" && (node.name === "theme" || node.name === "icon")) {
      stack.push(handleFunction(ctx, node));
      return this.skip;
    } else if (hasApply && node.type === "Rule" && containsApplySyntax(code.original.slice(node.loc!.start.offset, node.loc!.end.offset))) {
      applyRules.add(node);
      stack.push(handleApply(ctx, node, transformRaw));
    } else if (node.type === "Raw" && this.rule && !applyRules.has(this.rule) && !scheduledRawRules.has(this.rule)) {
      scheduledRawRules.add(this.rule);
      stack.push(transformRawChildren(this.rule));
    }
  });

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
