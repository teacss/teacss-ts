import { type CssNode, generate, type List, type ListItem, parse, type Selector, type SelectorList, type WalkContext, walk } from "css-tree";

/** Recognize the fixed root/descendant gate emitted by Standard conditions. */
export function isRootContextGuard(node: CssNode): boolean {
  if (node.type !== "PseudoClassSelector" || node.name !== "is") return false;
  const selectors = node.children?.first;
  if (selectors?.type !== "SelectorList") return false;
  const branches = selectors.children.toArray().map((selector) => generate(selector));
  return branches.length === 2 && /^:root:where\(html[:[]/.test(branches[0]) && branches[1] === `${branches[0].slice(5)} *`;
}

/** Preserve generated DOM context selectors without globalizing the apply host. */
export function globalizeModuleContext(css: string, filename: string | undefined, includeRules: boolean): string {
  if (!/\.module\.(?:css|postcss|scss|sass|less|styl|stylus)$/i.test(filename?.split(/[?#]/, 1)[0] ?? "")) return css;
  if (!includeRules && !/@scope\s*\(|:root:where\(html/i.test(css)) return css;
  const ast = parse(css);
  const globalize = (selectors: SelectorList) => {
    selectors.children = selectors.children.map((selector) => parse(`:global(${generate(selector)})`, { context: "selector" }));
  };
  walk(ast, {
    enter(this: WalkContext, node: CssNode, item: ListItem<CssNode>, list: List<CssNode>) {
      if (node.type === "PseudoClassSelector" && node.name === "global") return this.skip;
      if (!includeRules && isRootContextGuard(node)) {
        // Globalize only the page gate. The apply host and application selector
        // fragments retain module ownership, including inside prose templates.
        const wrapped = parse(`:global(${generate(node)})`, { context: "selector" }) as Selector;
        list.replace(item, wrapped.children);
        return this.skip;
      }
      if (node.type === "Scope") {
        if (node.root?.type === "SelectorList") globalize(node.root);
        if (node.limit?.type === "SelectorList") globalize(node.limit);
        return;
      }
      if (!includeRules || node.type !== "Rule") return;
      // css-tree also represents `from`, `to` and percentages as selectors.
      if (this.atrule && /(?:^|-)keyframes$/i.test(this.atrule.name)) return;
      if (node.prelude.type === "SelectorList") globalize(node.prelude);
    },
  });
  return generate(ast);
}
