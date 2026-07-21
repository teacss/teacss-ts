import type { TeacssGenerator } from "@teacss/core";
import { expandVariantGroup } from "@teacss/core";
import type { ApplyHost } from "@teacss/directives/core";
import { formatMissingApplyTokens, missingApplyTokens, prepareApplyUtilities, renderStandaloneApplyUtility, resolveApplyTokens } from "@teacss/directives/core";
import type { Rule, SelectorList } from "css-tree";
import { generate, parse } from "css-tree";
import type { AtRule, ChildNode, Root } from "postcss";
import postcss from "postcss";

export async function parseApply(root: Root, generator: TeacssGenerator, directiveName: string) {
  const rules: AtRule[] = [];
  const lastParentAfterNode = new Map<object, ChildNode>();
  const applyHosts = new Map<object, ApplyHost>();
  root.walkAtRules(directiveName, (rule) => {
    rules.push(rule);
  });

  // Resolve async rules concurrently, then mutate the tree in source order so
  // completion timing cannot reorder conditioned sibling rules in the cascade.
  const resolvedRules = await Promise.all(
    rules.map(async (rule) => {
      const classNames = expandVariantGroup(rule.params)
        .split(/\s+/g)
        .filter(Boolean)
        .map((className) => className.trim().replace(/\\/, ""));
      const parsed = await resolveApplyTokens(classNames, generator);
      const missing = missingApplyTokens(parsed);
      if (missing.length) throw rule.error(formatMissingApplyTokens(missing));
      return { parsed, rule };
    }),
  );

  for (const { parsed, rule } of resolvedRules) {
    const hostRule = rule.parent;
    if (!hostRule) continue;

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

        const css = renderStandaloneApplyUtility(applyHost, utility);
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
}
