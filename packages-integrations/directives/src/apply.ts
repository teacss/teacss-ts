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

  for (const childNode of node.block.children) {
    if (childNode.type === "Raw") await transformRaw(childNode.value, childNode.loc!.start.offset);
    else {
      const result = await parseApply(ctx, node, childNode);
      if (!result) continue;
      consumedRanges.push(result.consumedRange);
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
  // Where the directive ends. A `{…}` group is read as the at-rule's own block,
  // so the trailing `@cond` lands past `loc` as a separate node and the range
  // this directive consumes has to be measured from the source.
  let directiveEnd = childNode.loc!.end.offset;
  if (childNode.type === "Atrule" && childNode.name === "apply" && childNode.prelude && childNode.prelude.type === "Raw") {
    body = removeQuotes(childNode.prelude.value.trim());
  } else if (childNode.type === "Atrule" && childNode.name === "apply" && !childNode.prelude && childNode.block) {
    directiveEnd = trailingConditionEnd(original, directiveEnd);
    body = original.slice(childNode.loc!.start.offset + "@apply".length, directiveEnd).trim();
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

/** Walk the `@cond` run that follows a group's closing `}`. */
function trailingConditionEnd(code: string, from: number): number {
  let end = from;
  while (code[end] === "@") {
    let depth = 0;
    end++;
    while (end < code.length) {
      const character = code[end];
      if (character === "[" || character === "(") depth++;
      else if (character === "]" || character === ")") depth--;
      else if (depth === 0 && (/\s/.test(character) || character === ";" || character === "{" || character === "}")) break;
      end++;
    }
  }
  return end;
}

function removeQuotes(value: string) {
  return value.replace(/^(['"])(.*)\1$/, "$2");
}

function removeComments(value: string) {
  return value.replace(/\/\*[\s\S]*?\*\//g, "");
}
