import { expandClassGroups, expandVariantGroup, splitClassTokens } from "@teacss/core";
import { transformThemeFn } from "@teacss/rule-helpers";
import type { CssNode, Rule, SelectorList } from "css-tree";
import { generate } from "css-tree";
import { type ApplyHost, formatMissingApplyTokens, missingApplyTokens, prepareApplyUtilities, renderStandaloneApplyUtility, resolveApplyTokens } from "./apply-core";
import type { TransformerDirectivesContext } from "./types";

type TransformRawDirective = (value: string, offset: number) => Promise<void>;

export async function handleApply(ctx: TransformerDirectivesContext, node: Rule, transformRaw: TransformRawDirective) {
  const consumedRanges: [start: number, end: number][] = [];
  const standaloneCss: string[] = [];
  let hasInlineUtility = false;
  let consumedUntil = 0;

  for (const childNode of node.block.children) {
    // css-tree ends a bare `@apply` at a group's `}`; what follows up to its `;` was consumed with it.
    if (childNode.loc!.start.offset < consumedUntil) continue;
    if (childNode.type === "Raw") await transformRaw(childNode.value, childNode.loc!.start.offset);
    else {
      const result = await parseApply(ctx, node, childNode);
      if (!result) continue;
      consumedRanges.push(result.consumedRange);
      consumedUntil = result.consumedRange[1];
      standaloneCss.push(...result.standaloneCss);
      hasInlineUtility ||= result.hasInlineUtility;
    }
  }

  const original = ctx.code.original;
  let cursor = node.block.loc!.start.offset + 1;
  let hasPreservedContent = false;
  for (const [start, end] of consumedRanges) {
    if (original.slice(cursor, start).trim()) {
      hasPreservedContent = true;
      break;
    }
    cursor = end;
  }
  if (!hasPreservedContent) {
    hasPreservedContent = Boolean(original.slice(cursor, node.block.loc!.end.offset - 1).trim());
  }

  if (!hasInlineUtility && !hasPreservedContent && consumedRanges.length > 0) {
    ctx.code.remove(node.loc!.start.offset, node.loc!.end.offset);
  }
  for (const css of standaloneCss) {
    ctx.code.appendLeft(node.loc!.end.offset, css);
  }
}

interface ParsedApply {
  consumedRange: [start: number, end: number];
  hasInlineUtility: boolean;
  standaloneCss: string[];
}

async function parseApply({ code, generator, applyVariable, options, filename, applyUtilities }: TransformerDirectivesContext, node: Rule, childNode: CssNode): Promise<ParsedApply | undefined> {
  const original = code.original;

  let body: string | undefined;
  let directiveEnd = childNode.loc!.end.offset;
  if (childNode.type === "Atrule" && childNode.name === "apply") {
    const bodyStart = childNode.loc!.start.offset + "@apply".length;
    directiveEnd = applyDirectiveEnd(original, bodyStart, node.block.loc!.end.offset - 1);
    body = removeQuotes(original.slice(bodyStart, directiveEnd).trim());
  } else if (childNode!.type === "Declaration" && applyVariable.includes(childNode.property) && (childNode.value.type === "Value" || childNode.value.type === "Raw")) {
    // Get raw value of the declaration
    // as csstree would try to parse the content with operators, but we don't need them.
    let rawValue = original.slice(childNode.value.loc!.start.offset, childNode.value.loc!.end.offset).trim();
    rawValue = removeQuotes(rawValue);
    const items = splitClassTokens(rawValue).map((i) => removeQuotes(i));
    body = items.join(" ");
  }

  if (!body) return;

  body = removeComments(body);

  // Resolve `theme()` before token parsing: the utility bodies are emitted
  // from this text, and the tree-walking function handler cannot reach into a
  // removed declaration.
  body = transformThemeFn(body, generator.config.theme, options.throwOnMissing ?? true);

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

  const semicolonOffset = original[directiveEnd] === ";" ? 1 : 0;
  const consumedRange: [number, number] = [childNode.loc!.start.offset, directiveEnd + semicolonOffset];

  // Nothing resolved (and not throwing) — strip the directive so raw `@apply`
  // never ships to the browser.
  if (!utils.length) {
    code.remove(...consumedRange);
    return { consumedRange, hasInlineUtility: false, standaloneCss: [] };
  }

  let applyHost: ApplyHost | undefined;
  let hasInlineUtility = false;
  const standaloneCss: string[] = [];
  for (const utility of utils) {
    if (utility.kind === "top-level") {
      standaloneCss.push(utility.body);
    } else if (utility.kind === "standalone") {
      if (!applyHost) {
        const prelude = node.prelude as SelectorList;
        applyHost = {
          prelude,
          selector: generate(prelude),
          replacementSelector: code.slice(node.prelude.loc!.start.offset, node.prelude.loc!.end.offset),
        };
      }
      const css = renderStandaloneApplyUtility(applyHost, utility, filename);
      standaloneCss.push(css);
    } else {
      hasInlineUtility = true;
      // Keep the insertion anchored outside the range removed for this directive.
      code.appendLeft(childNode.loc!.start.offset, utility.body);
    }
  }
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
