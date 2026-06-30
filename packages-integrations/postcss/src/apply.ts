import type { StringifiedUtil, TeacssGenerator } from "@teacss/core";
import { expandVariantGroup, regexScopePlaceholder } from "@teacss/core";
import type { Rule, Selector, SelectorList } from "css-tree";
import { clone, generate, parse } from "css-tree";
import type { ChildNode, Root } from "postcss";
import postcss from "postcss";

type Writeable<T> = { -readonly [P in keyof T]: T[P] };

export async function parseApply(root: Root, generator: TeacssGenerator, directiveName: string) {
  const promises: Promise<unknown>[] = [];
  root.walkAtRules(directiveName, (rule) => {
    promises.push(
      (async () => {
        if (!rule.parent) return;

        const source = rule.source;
        const classNames = expandVariantGroup(rule.params)
          .split(/\s+/g)
          .filter(Boolean)
          .map((className) => className.trim().replace(/\\/, ""));

        const parsed = await Promise.all(classNames.map(async (name) => [name, await generator.parseToken(name, "-")] as const));
        const missing = parsed.filter(([, util]) => util == null).map(([name]) => name);
        if (missing.length) throw rule.error(`[@teacss] @apply: no rule matched ${missing.map((name) => `"${name}"`).join(", ")}`);

        const utils = parsed
          .flatMap(([, util]) => util ?? [])
          .sort((a, b) => a[0] - b[0])
          .sort((a, b) => (a[3] ? (generator.parentOrders.get(a[3]) ?? 0) : 0) - (b[3] ? (generator.parentOrders.get(b[3]) ?? 0) : 0))
          .reduce((acc, item) => {
            const target = acc.find((i) => i[1] === item[1] && i[3] === item[3]);
            if (target) target[2] += item[2];
            // use spread operator to prevent reassign to generator internal cache
            else acc.push([...item] as Writeable<StringifiedUtil>);
            return acc;
          }, [] as Writeable<StringifiedUtil>[]);

        if (!utils.length) {
          rule.remove();
          return;
        }

        const parentAfterNodes: ChildNode[] = [];

        for (const i of utils) {
          const [, _selector, body, parent] = i;
          const selector = _selector?.replace(regexScopePlaceholder, " ") || _selector;

          if (parent || (selector && selector !== ".\\-" && !selector.startsWith("@property"))) {
            const node = parse(rule.parent.toString(), {
              context: "rule",
            }) as Rule;
            let newSelector = generate(node.prelude);
            if (selector && selector !== ".\\-") {
              const selectorAST = parse(selector, {
                context: "selector",
              }) as Selector;

              const prelude = clone(node.prelude) as SelectorList;

              prelude.children.forEach((child) => {
                const parentSelectorAst = clone(selectorAST) as Selector;
                parentSelectorAst.children.forEach((i) => {
                  if (i.type === "ClassSelector" && i.name === "\\-") Object.assign(i, clone(child));
                });
                Object.assign(child, parentSelectorAst);
              });
              newSelector = generate(prelude);
            }
            let css = `${newSelector}{${body}}`;
            if (parent) css = `${parent}{${css}}`;

            const css_parsed = postcss.parse(css);
            css_parsed.walkDecls((declaration) => {
              declaration.source = source;
            });
            parentAfterNodes.push(...css_parsed.nodes);
          } else {
            const css = postcss.parse(body);
            css.walkDecls((declaration) => {
              declaration.source = source;
            });
            rule.parent.insertAfter(rule, css);
          }
        }
        rule.parent.after(parentAfterNodes);
        rule.remove();
      })(),
    );
  });
  await Promise.all(promises);
}
