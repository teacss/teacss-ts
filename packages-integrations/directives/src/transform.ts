import type { MagicStringLike, StringifiedUtil, TeacssGenerator } from "@teacss/core";
import { toArray } from "@teacss/core";
import { hasIconFn, hasThemeFn } from "@teacss/rule-helpers";
import type { Rule } from "css-tree";
import { parse, walk } from "css-tree";
import { handleApply } from "./apply";
import { generateApplyPreflights } from "./apply-preflights";
import { handleFunction } from "./functions";
import { handleScreen } from "./screen";
import { hasStrayEntryDirectives, stripStrayEntryDirectives } from "./stripEntryDirectives";
import type { TransformerDirectivesContext, TransformerDirectivesOptions } from "./types";

const ENGINE_INSTANCE = Symbol.for("@teacss/engine/instance");
/** Structural view of the Rust engine (v02.2 §3); no dependency on @teacss/engine. */
interface RustEngine {
  transformStylesheet(id: string, code: string): { edits: Array<{ start: number; end: number; text: string }> } | null;
}

function usesDefaultDirectiveOptions(options: TransformerDirectivesOptions): boolean {
  const applyVariable = options.applyVariable;
  const defaultApply = applyVariable === undefined || (Array.isArray(applyVariable) ? applyVariable.length === 1 && applyVariable[0] === "--at-apply" : applyVariable === "--at-apply");
  return defaultApply && (options.throwOnMissing === undefined || options.throwOnMissing === true);
}

export async function transformDirectives(code: MagicStringLike, generator: TeacssGenerator, options: TransformerDirectivesOptions, filename?: string, originalCode?: string, offset?: number) {
  // Rust backend (v02.9 §6.3): the engine owns @apply/--at-apply/@screen/theme()/icon()
  // and the trailing apply preflights. Nested Raw re-entries (originalCode set) and
  // non-default options stay on the TypeScript path below.
  const engine = (generator as { [ENGINE_INSTANCE]?: RustEngine | null })[ENGINE_INSTANCE];
  if (engine && originalCode === undefined && usesDefaultDirectiveOptions(options)) {
    const result = engine.transformStylesheet(filename ?? "", code.original);
    if (result)
      for (const { start, end, text } of result.edits) {
        if (start === end) code.appendLeft(start, text);
        else code.overwrite(start, end, text);
      }
    return;
  }
  const applyUtilities = new Map<number, StringifiedUtil[]>();
  await transformStylesheet(code, generator, options, applyUtilities, filename, originalCode, offset);
  // Keep dependencies with the CSS module that consumes them. Bundlers may
  // generate the entry before visiting this module, and removing/replacing it
  // must not retain old dependencies in a generator-wide cache.
  const generated = [...applyUtilities].sort(([a], [b]) => a - b).flatMap(([, utilities]) => utilities);
  const preflights = await generateApplyPreflights(generator, generated, filename);
  if (preflights) code.appendLeft(code.original.length, `\n${preflights}`);
}

async function transformStylesheet(code: MagicStringLike, generator: TeacssGenerator, options: TransformerDirectivesOptions, applyUtilities: Map<number, StringifiedUtil[]>, filename?: string, originalCode?: string, offset?: number) {
  const applyVariable = toArray((options.applyVariable ?? ["--at-apply"]) || []);

  const containsApplySyntax = (code: string) => code.includes("@apply") || applyVariable.some((s) => code.includes(s));

  const parseCode = originalCode || code.original;
  const hasApply = containsApplySyntax(parseCode);
  const hasScreen = parseCode.includes("@screen");
  const hasFn = hasThemeFn(parseCode) || hasIconFn(parseCode);

  // Entry directives strayed into a non-entry stylesheet (an @import'ed
  // shortcut/safelist file) are config input, not CSS — drop them from the
  // output. Top-level invocation only: nested Raw re-entries carry offsets
  // into the same MagicString.
  if (originalCode === undefined && hasStrayEntryDirectives(parseCode)) stripStrayEntryDirectives(code);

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
    applyUtilities,
  };

  const transformRaw = (value: string, nestedOffset: number) => transformStylesheet(code, generator, options, applyUtilities, filename, value, nestedOffset);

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
}
