import { expandClassGroups, expandVariantGroup, splitClassTokens } from "@teacss/core";
import { transformThemeFn } from "@teacss/rule-helpers";
import type { Block, CssNode, DeclarationList, Rule, SelectorList } from "css-tree";
import { generate, parse } from "css-tree";
import { type ApplyHost, formatMissingApplyTokens, missingApplyTokens, prepareApplyUtilities, renderStandaloneApplyUtility, resolveApplyTokens } from "./apply-core";
import { themeColorVariable } from "./function-core";
import type { TransformerDirectivesContext } from "./types";

type TransformRawDirective = (value: string, offset: number) => Promise<void>;

/**
 * The block an `@apply` is written in: a style rule's, or that of an at-rule
 * with a host, the enclosing rule (`&`) for one nested in a style rule and the
 * scoping root (`:scope`) in `@scope`.
 */
export type ApplyTarget = { readonly rule: Rule } | { readonly block: Block; readonly host: string };

/** The text after `@apply` up to its end, for an `@apply` at `start`. */
export function applyDirectiveBody(source: string, start: number, limit = source.length): string {
  const bodyStart = start + "@apply".length;
  return source.slice(bodyStart, applyDirectiveEnd(source, bodyStart, limit)).trim();
}

export function applyNoHostError(body: string, filename?: string): Error {
  return new Error(`[@teacss] @apply: "${body}" is outside a style rule or @scope${filename ? ` in ${filename}` : ""}`);
}

function blockEnd(source: string, block: Block): number {
  const end = block.loc!.end.offset;
  return source[end - 1] === "}" ? end - 1 : end;
}

/** A nested at-rule's block as declarations: css-tree reads it as rules, with declarations left raw. */
function blockChildren({ source }: TransformerDirectivesContext, target: ApplyTarget): Iterable<CssNode> {
  if ("rule" in target) return target.rule.block.children;
  const start = target.block.loc!.start.offset + 1;
  const declarations = parse(source.slice(start, blockEnd(source, target.block)), { context: "declarationList", parseCustomProperty: true, parseAtrulePrelude: false, positions: true, offset: start }) as DeclarationList;
  return declarations.children;
}

/**
 * Every directive in the block. A style rule is removed when nothing of it is
 * left and its standalone CSS placed after it; a nested at-rule keeps its
 * standalone CSS inside its block. Inside a style rule, where browsers drop
 * `@property`, at-rule utilities go to `ctx.hoisted` instead.
 */
export async function handleApply(ctx: TransformerDirectivesContext, target: ApplyTarget, transformRaw: TransformRawDirective, inStyleRule: boolean) {
  const consumedRanges: [start: number, end: number][] = [];
  const standaloneCss: string[] = [];
  let hasInlineUtility = false;
  let consumedUntil = 0;

  for (const childNode of blockChildren(ctx, target)) {
    // css-tree ends a bare `@apply` at a group's `}`; what follows up to its `;` was consumed with it.
    if (childNode.loc!.start.offset < consumedUntil) continue;
    if (childNode.type === "Raw") {
      await transformRaw(childNode.value, childNode.loc!.start.offset);
    } else {
      const result = await parseApply(ctx, target, childNode, inStyleRule);
      if (!result) continue;
      consumedRanges.push(result.consumedRange);
      consumedUntil = result.consumedRange[1];
      standaloneCss.push(...result.standaloneCss);
      hasInlineUtility ||= result.hasInlineUtility;
    }
  }

  const { source } = ctx;
  if (!("rule" in target)) {
    const end = blockEnd(source, target.block);
    for (const css of standaloneCss) ctx.code.appendLeft(end, css);
    return;
  }

  const node = target.rule;
  let cursor = node.block.loc!.start.offset + 1;
  let hasPreservedContent = false;
  for (const [start, end] of consumedRanges) {
    if (source.slice(cursor, start).trim()) {
      hasPreservedContent = true;
      break;
    }
    cursor = end;
  }
  if (!hasPreservedContent) {
    hasPreservedContent = Boolean(source.slice(cursor, node.block.loc!.end.offset - 1).trim());
  }

  if (!hasInlineUtility && !hasPreservedContent && consumedRanges.length > 0) {
    ctx.code.remove(node.loc!.start.offset, node.loc!.end.offset);
  }
  for (const css of standaloneCss) {
    ctx.code.appendLeft(node.loc!.end.offset, css);
  }
}

function applyHost(code: TransformerDirectivesContext["code"], target: ApplyTarget): ApplyHost {
  if (!("rule" in target)) return { prelude: parse(target.host, { context: "selectorList" }) as SelectorList, selector: target.host, replacementSelector: target.host };
  const prelude = target.rule.prelude as SelectorList;
  return {
    prelude,
    selector: generate(prelude),
    replacementSelector: code.slice(prelude.loc!.start.offset, prelude.loc!.end.offset),
  };
}

interface ParsedApply {
  consumedRange: [start: number, end: number];
  hasInlineUtility: boolean;
  standaloneCss: string[];
}

async function parseApply({ code, source, generator, applyVariable, options, filename, applyUtilities, hoisted }: TransformerDirectivesContext, target: ApplyTarget, childNode: CssNode, inStyleRule: boolean): Promise<ParsedApply | undefined> {
  let body: string | undefined;
  let directiveEnd = childNode.loc!.end.offset;
  if (childNode.type === "Atrule" && childNode.name === "apply") {
    const bodyStart = childNode.loc!.start.offset + "@apply".length;
    directiveEnd = applyDirectiveEnd(source, bodyStart, blockEnd(source, "rule" in target ? target.rule.block : target.block));
    body = removeQuotes(source.slice(bodyStart, directiveEnd).trim());
  } else if (childNode!.type === "Declaration" && applyVariable.includes(childNode.property) && (childNode.value.type === "Value" || childNode.value.type === "Raw")) {
    // Get raw value of the declaration
    // as csstree would try to parse the content with operators, but we don't need them.
    let rawValue = source.slice(childNode.value.loc!.start.offset, childNode.value.loc!.end.offset).trim();
    rawValue = removeQuotes(rawValue);
    const items = splitClassTokens(rawValue).map((i) => removeQuotes(i));
    body = items.join(" ");
  }

  if (!body) return;

  body = removeComments(body);

  // Resolve `theme()` before token parsing: the utility bodies are emitted
  // from this text, and the tree-walking function handler cannot reach into a
  // removed declaration.
  body = transformThemeFn(body, generator.config.theme, options.throwOnMissing ?? true, themeColorVariable(generator));

  const classNames = splitClassTokens(expandVariantGroup(expandClassGroups(body)));

  // Resolve each token; track the ones that matched no rule (typo / undefined
  // token) so unknown @apply fails loudly instead of silently shipping raw.
  const parsed = await resolveApplyTokens(classNames, generator);
  const missing = missingApplyTokens(parsed);
  if (missing.length && (options.throwOnMissing ?? true)) {
    throw new Error(`${formatMissingApplyTokens(missing)}${filename ? ` in ${filename}` : ""}`);
  }

  const utils = prepareApplyUtilities(parsed, generator.parentOrders, generator.config.layers);
  applyUtilities?.set(
    childNode.loc!.start.offset,
    parsed.flatMap(([, utilities]) => utilities ?? []),
  );

  const semicolonOffset = source[directiveEnd] === ";" ? 1 : 0;
  const consumedRange: [number, number] = [childNode.loc!.start.offset, directiveEnd + semicolonOffset];

  // Nothing resolved (and not throwing) — strip the directive so raw `@apply`
  // never ships to the browser.
  if (!utils.length) {
    code.remove(...consumedRange);
    return { consumedRange, hasInlineUtility: false, standaloneCss: [] };
  }

  let host: ApplyHost | undefined;
  let hasInlineUtility = false;
  const standaloneCss: string[] = [];
  const atRules: string[] = [];
  for (const utility of utils) {
    if (utility.kind === "top-level") {
      (inStyleRule ? atRules : standaloneCss).push(utility.body);
    } else if (utility.kind === "standalone") {
      host ??= applyHost(code, target);
      const css = renderStandaloneApplyUtility(host, utility, filename);
      // An at-rule utility (`@property --x`), not a rule wrapped in a nested `@media`.
      (inStyleRule && utility.selector?.startsWith("@") ? atRules : standaloneCss).push(css);
    } else {
      hasInlineUtility = true;
      // Keep the insertion anchored outside the range removed for this directive.
      code.appendLeft(childNode.loc!.start.offset, utility.body);
    }
  }
  if (atRules.length) hoisted?.set(childNode.loc!.start.offset, atRules);
  code.remove(...consumedRange);
  return { consumedRange, hasInlineUtility, standaloneCss };
}

/**
 * Where a bare `@apply` ends: before its `;` or the block's closing `}`, outside
 * strings, comments and brackets, and before trailing whitespace. css-tree reads
 * a `{…}` group as the at-rule's block, so tokens and conditions around it are
 * measured from the source.
 */
function applyDirectiveEnd(code: string, from: number, limit: number): number {
  let depth = 0;
  let quote: string | undefined;
  let index = from;
  for (; index < limit; index++) {
    const character = code[index];
    if (quote) {
      if (character === "\\") index++;
      else if (character === quote) quote = undefined;
    } else if (character === "/" && code[index + 1] === "*") {
      const close = code.indexOf("*/", index + 2);
      index = close === -1 || close >= limit ? limit : close + 1;
    } else if (character === "\\") index++;
    else if (character === '"' || character === "'") quote = character;
    else if (character === "(" || character === "[" || character === "{") depth++;
    else if (character === ")" || character === "]" || (character === "}" && depth > 0)) depth--;
    else if (depth <= 0 && (character === ";" || character === "}")) break;
  }
  return from + code.slice(from, Math.min(index, limit)).trimEnd().length;
}

function removeQuotes(value: string) {
  return value.replace(/^(['"])(.*)\1$/, "$2");
}

function removeComments(value: string) {
  return value.replace(/\/\*[\s\S]*?\*\//g, "");
}
