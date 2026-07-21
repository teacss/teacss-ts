import { expandVariantGroup } from "@teacss/core";
import type { CssNode, Rule, SelectorList } from "css-tree";
import { generate } from "css-tree";
import { type ApplyHost, formatMissingApplyTokens, missingApplyTokens, prepareApplyUtilities, renderStandaloneApplyUtility, resolveApplyTokens } from "../../apply-core";
import { transformDirectives } from "./transform";
import type { TransformerDirectivesContext } from "./types";

export async function handleApply(ctx: TransformerDirectivesContext, node: Rule) {
  const { code, generator, options, filename } = ctx;

  for (const childNode of node.block.children) {
    if (childNode.type === "Raw") await transformDirectives(code, generator, options, filename, childNode.value, childNode.loc!.start.offset);
    else await parseApply(ctx, node, childNode);
  }
}

export async function parseApply({ code, generator, applyVariable, options, filename }: TransformerDirectivesContext, node: Rule, childNode: CssNode) {
  const original = code.original;

  let body: string | undefined;
  if (childNode.type === "Atrule" && childNode.name === "apply" && childNode.prelude && childNode.prelude.type === "Raw") {
    body = removeQuotes(childNode.prelude.value.trim());
  } else if (childNode!.type === "Declaration" && applyVariable.includes(childNode.property) && (childNode.value.type === "Value" || childNode.value.type === "Raw")) {
    // Get raw value of the declaration
    // as csstree would try to parse the content with operators, but we don't need them.
    let rawValue = original.slice(childNode.value.loc!.start.offset, childNode.value.loc!.end.offset).trim();
    rawValue = removeQuotes(rawValue);
    const items = rawValue
      .split(/\s+/g)
      .filter(Boolean)
      .map((i) => removeQuotes(i));
    body = items.join(" ");
  }

  if (!body) return;

  body = removeComments(body);

  const classNames = expandVariantGroup(body)
    .split(/\s+/g)
    .map((className) => className.trim().replace(/\\/, ""));

  // Resolve each token; track the ones that matched no rule (typo / undefined
  // token) so unknown @apply fails loudly instead of silently shipping raw.
  const parsed = await resolveApplyTokens(classNames, generator);
  const missing = missingApplyTokens(parsed);
  if (missing.length && (options.throwOnMissing ?? true)) {
    throw new Error(`${formatMissingApplyTokens(missing)}${filename ? ` in ${filename}` : ""}`);
  }

  const utils = prepareApplyUtilities(parsed, generator.parentOrders);

  let semicolonOffset = original[childNode.loc!.end.offset] === ";" ? 1 : original[childNode.loc!.end.offset] === "@" ? -1 : 0;

  // Nothing resolved (and not throwing) — strip the directive so raw `@apply`
  // never ships to the browser.
  if (!utils.length) {
    code.remove(childNode!.loc!.start.offset, childNode!.loc!.end.offset + semicolonOffset);
    return;
  }

  let applyHost: ApplyHost | undefined;
  for (const utility of utils) {
    if (utility.kind === "standalone") {
      if (!applyHost) {
        const prelude = node.prelude as SelectorList;
        applyHost = {
          prelude,
          selector: generate(prelude),
          replacementSelector: code.slice(node.prelude.loc!.start.offset, node.prelude.loc!.end.offset),
        };
      }
      const css = renderStandaloneApplyUtility(applyHost, utility);
      semicolonOffset = 0;
      code.appendLeft(node.loc!.end.offset, css);
    } else {
      // If nested css was scoped, put them last.
      if (utility.body.includes("@")) code.appendRight(original.length, utility.body);
      else code.appendRight(childNode!.loc!.end.offset + semicolonOffset, utility.body);
    }
  }
  code.remove(childNode!.loc!.start.offset, childNode!.loc!.end.offset + semicolonOffset);
}

function removeQuotes(value: string) {
  return value.replace(/^(['"])(.*)\1$/, "$2");
}

function removeComments(value: string) {
  return value.replace(/\/\*[\s\S]*?\*\//g, "");
}
