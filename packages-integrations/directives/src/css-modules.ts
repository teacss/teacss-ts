import { type CssNode, generate, parse, type SelectorList, type WalkContext, walk } from "css-tree";

/** Preserve generated DOM context selectors without globalizing the apply host. */
export function globalizeModuleContext(css: string, filename: string | undefined, includeRules: boolean): string {
  if (!/\.module\.(?:css|postcss|scss|sass|less|styl|stylus)$/i.test(filename?.split(/[?#]/, 1)[0] ?? "")) return css;
  if (!includeRules && !/@scope\s*\(/i.test(css)) return css;
  const ast = parse(css);
  const globalize = (selectors: SelectorList) => {
    selectors.children = selectors.children.map((selector) => parse(`:global(${generate(selector)})`, { context: "selector" }));
  };
  walk(ast, {
    enter(this: WalkContext, node: CssNode) {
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
