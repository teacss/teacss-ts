import type { StringifiedUtil, TeacssGenerator } from "@teacss/core";
import { expandClassGroups, expandVariantGroup, splitClassTokens } from "@teacss/core";
import type { ApplyHost } from "@teacss/directives/core";
import { formatMissingApplyTokens, generateApplyPreflights, missingApplyTokens, prepareApplyUtilities, renderStandaloneApplyUtility, resolveApplyTokens } from "@teacss/directives/core";
import type { Rule, SelectorList } from "css-tree";
import { generate, parse } from "css-tree";
import type { AtRule, ChildNode, Root } from "postcss";
import postcss from "postcss";

interface GroupApply {
  body: string;
  consumed: ChildNode[];
}

/**
 * `@apply {a;b}@cond;` — PostCSS reads the group as the at-rule's own block, so
 * `params` is empty and the trailing condition arrives as a separate sibling
 * at-rule. Recover the authored text from the source, and report the siblings
 * that belong to this directive so they are removed with it rather than
 * surviving into the output as a bare `@hover;`.
 */
function readGroupApply(rule: AtRule, directiveName: string): GroupApply | undefined {
  if (rule.params !== "" || !rule.nodes) return;
  const input = rule.source?.input?.css;
  const start = rule.source?.start?.offset;
  let end = rule.source?.end?.offset;
  if (input == null || start == null || end == null) return;

  // A condition binds to the group only when it is attached to the closing `}`.
  const consumed: ChildNode[] = [];
  let next = rule.next();
  while (next?.type === "atrule" && next.source?.start?.offset === end && next.source?.end?.offset != null) {
    end = next.source.end.offset;
    consumed.push(next);
    next = next.next();
  }

  const body = input
    .slice(start + directiveName.length + 1, end)
    .replace(/;\s*$/, "")
    .trim();
  return body ? { body, consumed } : undefined;
}

export async function parseApply(root: Root, generator: TeacssGenerator, directiveName: string, filename?: string) {
  const rules: AtRule[] = [];
  const lastParentAfterNode = new Map<object, ChildNode>();
  const applyHosts = new Map<object, ApplyHost>();
  const generated: StringifiedUtil[] = [];
  root.walkAtRules(directiveName, (rule) => {
    rules.push(rule);
  });

  // Resolve async rules concurrently, then mutate the tree in source order so
  // completion timing cannot reorder conditioned sibling rules in the cascade.
  const resolvedRules = await Promise.all(
    rules.map(async (rule) => {
      const group = readGroupApply(rule, directiveName);
      const classNames = splitClassTokens(expandVariantGroup(expandClassGroups(group ? group.body : rule.params)));
      const parsed = await resolveApplyTokens(classNames, generator);
      const missing = missingApplyTokens(parsed);
      if (missing.length) throw rule.error(formatMissingApplyTokens(missing));
      return { parsed, rule, consumed: group?.consumed ?? [] };
    }),
  );

  for (const { parsed, rule, consumed } of resolvedRules) {
    const hostRule = rule.parent;
    if (!hostRule) continue;
    for (const [, utilities] of parsed) {
      if (utilities) generated.push(...utilities);
    }
    for (const node of consumed) node.remove();

    const source = rule.source;

    const utils = prepareApplyUtilities(parsed, generator.parentOrders);

    if (!utils.length) {
      rule.remove();
      continue;
    }

    const parentAfterNodes: ChildNode[] = [];
    let applyHost: ApplyHost | undefined;

    for (const utility of utils) {
      if (utility.kind === "standalone") {
        if (!applyHost) {
          applyHost = applyHosts.get(hostRule);
          if (!applyHost) {
            let prelude: SelectorList;
            if (hostRule.type === "rule") {
              prelude = parse(hostRule.selector, { context: "selectorList" }) as SelectorList;
            } else {
              prelude = (parse(hostRule.toString(), { context: "rule" }) as Rule).prelude as SelectorList;
            }
            const selector = generate(prelude);
            applyHost = { prelude, selector, replacementSelector: selector };
            applyHosts.set(hostRule, applyHost);
          }
        }

        const css = renderStandaloneApplyUtility(applyHost, utility, filename);
        const parsedCss = postcss.parse(css);
        parsedCss.walkDecls((declaration) => {
          declaration.source = source;
        });
        parentAfterNodes.push(...parsedCss.nodes);
      } else {
        const css = postcss.parse(utility.body);
        css.walkDecls((declaration) => {
          declaration.source = source;
        });
        hostRule.insertAfter(rule, css);
      }
    }
    if (parentAfterNodes.length) {
      const anchor = lastParentAfterNode.get(hostRule);
      if (anchor) anchor.after(parentAfterNodes);
      else hostRule.after(parentAfterNodes);
      lastParentAfterNode.set(hostRule, parentAfterNodes.at(-1)!);
    }
    rule.remove();
    if (hostRule.type === "rule" && !hostRule.nodes?.length) hostRule.remove();
  }

  const dependencies = await generateApplyPreflights(generator, generated, filename);
  if (dependencies) appendDependencies(root, postcss.parse(dependencies));
}

/**
 * Append dependency CSS the way `@teacss/directives` does: after the
 * stylesheet's own trailing whitespace, on a new line, with the generated
 * text's whitespace intact. Appending a parsed root would let PostCSS
 * normalize each node's leading whitespace away.
 */
function appendDependencies(root: Root, dependencies: Root) {
  const nodes = dependencies.nodes.map((node) => ({ before: node.raws.before, node }));
  if (!nodes.length) return;
  const trailing = root.raws.after ?? "";
  for (const { node } of nodes) root.append(node);
  for (const [index, { before, node }] of nodes.entries()) node.raws.before = index === 0 ? `${trailing}\n` : before;
  root.raws.after = dependencies.raws.after ?? "";
}
