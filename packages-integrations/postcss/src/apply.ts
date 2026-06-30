import type { StringifiedUtil, TeacssGenerator } from "@teacss/core";
import { expandVariantGroup, regexScopePlaceholder } from "@teacss/core";
import type { CssNode, Rule, Selector, SelectorList } from "css-tree";
import { clone, generate, List, parse } from "css-tree";
import type { ChildNode, Root } from "postcss";
import postcss from "postcss";

type Writeable<T> = { -readonly [P in keyof T]: T[P] };

export async function parseApply(root: Root, generator: TeacssGenerator, directiveName: string) {
  const promises: Promise<unknown>[] = [];
  root.walkAtRules(directiveName, (rule) => {
    promises.push(
      (async () => {
        const hostRule = rule.parent;
        if (!hostRule) return;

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
          const [, _selector, body, parent, meta] = i;
          const selectorOrGroup = _selector?.replace(regexScopePlaceholder, " ") || _selector;

          if (parent || (selectorOrGroup && selectorOrGroup !== ".\\-") || meta?.noMerge) {
            const node = parse(hostRule.toString(), {
              context: "rule",
            }) as Rule;
            let newSelector = generate(node.prelude);
            const className = newSelector;

            if (meta?.noMerge) {
              newSelector = selectorOrGroup!;
            } else if (selectorOrGroup && selectorOrGroup !== ".\\-") {
              const ruleAST = parse(`${selectorOrGroup}{}`, {
                context: "rule",
              }) as Rule;
              const prelude = clone(node.prelude) as SelectorList;

              prelude.children.forEach((child) => {
                const selectorListAst = clone(ruleAST.prelude) as SelectorList;
                const classSelectors: List<CssNode> = new List();

                selectorListAst.children.forEach((selectorAst) => {
                  classSelectors.appendList((selectorAst as Selector).children.filter((i) => i.type === "ClassSelector" && i.name === "\\-"));
                });
                classSelectors.forEach((i) => Object.assign(i, clone(child)));

                Object.assign(child, selectorListAst);
              });
              newSelector = generate(prelude);
            }

            let css = `${
              newSelector.includes(".\\-")
                ? className
                    .split(",")
                    .map((selector) => newSelector.replace(/.\\-/g, selector.trim()))
                    .join(",")
                : newSelector
            }{${body}}`;

            if (parent) {
              if (parent.includes(" $$ ")) {
                const [first, ...parentSelectors] = parent.split(" $$ ").reverse();
                css = `${parentSelectors.reduce((p, c, i) => (i === parentSelectors.length - 1 ? `${p}{${c}{${css}}}${"}".repeat(i)}` : `${p}{${c}`), first)}`;
              } else if (parent === ".\\-") {
                css = `${className}{${css}}`;
              } else {
                css = `${parent}{${css}}`;
              }
            }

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
            hostRule.insertAfter(rule, css);
          }
        }
        hostRule.after(parentAfterNodes);
        rule.remove();
        if (hostRule.type === "rule" && !hostRule.nodes?.length) hostRule.remove();
      })(),
    );
  });
  await Promise.all(promises);
}
