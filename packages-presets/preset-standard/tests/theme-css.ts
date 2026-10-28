import { type CssNode, parse } from "css-tree";
import { resetPreflightCSS } from "../src/preflights/reset";

/** Inspect ordinary zero-specificity theme rules independently of the emitter. */
export function themeRegions(input: string | null | undefined) {
  const css = input?.startsWith(resetPreflightCSS) ? input.slice(resetPreflightCSS.length) : (input ?? "");
  const ast = parse(css, { positions: true });
  if (ast.type !== "StyleSheet") throw new Error("Expected a stylesheet");
  const source = (node: CssNode) => {
    if (!node.loc) throw new Error("Missing CSS source position");
    return css.slice(node.loc.start.offset, node.loc.end.offset);
  };
  return ast.children
    .toArray()
    .filter((node) => !(node.type === "Atrule" && node.name === "font-face"))
    .map((node) => {
      if (node.type !== "Rule" || node.prelude.type !== "SelectorList") throw new Error("Expected an ordinary theme rule");
      const selectors = node.prelude.children.toArray();
      const selector = selectors[0];
      const parts = selector?.type === "Selector" ? selector.children.toArray() : [];
      const where = parts[0];
      const roots = where?.type === "PseudoClassSelector" && where.name === "where" ? where.children?.first : undefined;
      if (selectors.length !== 1 || parts.length !== 1 || roots?.type !== "SelectorList") throw new Error("Expected one zero-specificity selector");
      return { roots: roots.children.toArray().map(source), body: source(node.block).slice(1, -1) };
    })
    .filter((region) => !/^color-scheme:(?:light|dark);$/.test(region.body));
}

export function themeBodies(css: string | null | undefined): string[] {
  return themeRegions(css).map((region) => region.body);
}

export function themeRegion(css: string | null | undefined, root: string) {
  const matches = themeRegions(css).filter((region) => region.roots.includes(root));
  if (matches.length !== 1) throw new Error(`Expected exactly one mapping for ${root}, received ${matches.length}`);
  return matches[0]!;
}
