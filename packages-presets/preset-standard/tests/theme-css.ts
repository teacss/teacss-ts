import { type CssNode, parse } from "css-tree";
import { resetPreflightCSS } from "../src/preflights/reset";

/** Read exact declaration bodies and selector arms without copying the emitter. */
export function themeRegions(input: string | null | undefined) {
  const css = input?.startsWith(resetPreflightCSS) ? input.slice(resetPreflightCSS.length) : (input ?? "");
  const ast = parse(css, { positions: true });
  if (ast.type !== "StyleSheet") throw new Error("Expected a stylesheet");
  const source = (node: CssNode) => {
    if (!node.loc) throw new Error("Missing CSS source position");
    return css.slice(node.loc.start.offset, node.loc.end.offset);
  };
  return ast.children.toArray().flatMap((node) => {
    if (node.type === "Rule" && node.prelude.type === "SelectorList") {
      const declarations = node.block.children.toArray();
      const declaration = declarations[0];
      const selectors = node.prelude.children.toArray();
      const selector = selectors[0];
      const parts = selector?.type === "Selector" ? selector.children.toArray() : [];
      const zeroSpecificity = parts[0]?.type === "PseudoClassSelector" && parts[0].name === "where" && (parts.length === 1 || (parts.length === 3 && parts[1]?.type === "Combinator" && parts[1].name === " " && parts[2]?.type === "TypeSelector" && parts[2].name === "*"));
      const privateDependency =
        declarations.length === 1 &&
        declaration?.type === "Declaration" &&
        /^--.*context-(?:marker-(?:mode|primary|neutral|success|warning|failure|general|focused)|(?:mode|primary|neutral|success|warning|failure|general|focused|alias)-.+)-(?:root|descendants)$/.test(declaration.property) &&
        !declaration.important &&
        source(declaration.value).trim() === "initial";
      if (selectors.length === 1 && zeroSpecificity && privateDependency) return [];
    }
    if (node.type !== "Atrule" || node.name !== "scope" || node.prelude?.type !== "AtrulePrelude" || !node.block) throw new Error("Expected a theme @scope region");
    const scope = node.prelude.children.first;
    if (scope?.type !== "Scope" || scope.root?.type !== "SelectorList" || !scope.limit) throw new Error("Expected a bounded theme scope");
    const root = scope.root.children.first;
    const where = root?.type === "Selector" ? root.children.first : undefined;
    const roots = where?.type === "PseudoClassSelector" && where.name === "where" ? where.children?.first : undefined;
    if (roots?.type !== "SelectorList") throw new Error("Expected zero-specificity region roots");
    const rules = node.block.children.toArray();
    const rule = rules[0];
    if (rules.length !== 1 || rule?.type !== "Rule" || rule.prelude.type !== "SelectorList") throw new Error("Expected one complete mapping per region");
    const points = rule.prelude.children.toArray().map(source);
    if (points[0] !== ":where(:scope)") throw new Error("Every region must declare its complete mapping at its root");
    return [{ roots: roots.children.toArray().map(source), limit: source(scope.limit), points, body: source(rule.block).slice(1, -1) }];
  });
}

export function themeBodies(css: string | null | undefined): string[] {
  return themeRegions(css).map((region) => region.body);
}

export function themeRegion(css: string | null | undefined, root: string) {
  const matches = themeRegions(css).filter((region) => region.roots.includes(root));
  if (matches.length !== 1) throw new Error(`Expected exactly one region for ${root}, received ${matches.length}`);
  return matches[0]!;
}
