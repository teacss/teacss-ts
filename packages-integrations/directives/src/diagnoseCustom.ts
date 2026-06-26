import type { CssNode } from "css-tree";
import { parse, walk } from "css-tree";
import { buildNamespaces, classifyCustomVar } from "./customToTheme";

export interface CustomDiagnostic {
  /** The custom-property name, e.g. `--colour-brand-500`. */
  property: string;
  /** Offset range of the property name in the source (for mapping to an editor range). */
  start: number;
  end: number;
  reason: "unknown-prefix" | "illegal-color-step";
  message: string;
}

const PALETTE_STEPS = "100 150 200 300 400 500 600 700 800 850 900 950";

function messageFor(property: string, reason: CustomDiagnostic["reason"]): string {
  return reason === "unknown-prefix" ? `@custom var "${property}" matches no theme namespace — not registered (emitted as a plain :root var).` : `@custom var "${property}" has an illegal color step — palette steps are ${PALETTE_STEPS}.`;
}

/**
 * Position-aware `@custom` diagnostics: for every `--x` declaration inside a
 * `@custom {}` block that won't register (unknown namespace prefix, or an
 * illegal color step — decision 11), return its source range + a message.
 * `themeKeys` are the scale-namespace keys of the resolved preset theme.
 *
 * Shares the classification with `customToTheme`, so the editor and the build
 * agree on what registers. Pure: offsets in, no I/O — the caller maps offsets
 * to an editor `Range`.
 */
export function diagnoseCustom(css: string, themeKeys: string[]): CustomDiagnostic[] {
  const namespaces = buildNamespaces(themeKeys);
  const out: CustomDiagnostic[] = [];

  let ast: CssNode;
  try {
    ast = parse(css, { parseAtrulePrelude: false, positions: true });
  } catch {
    return out;
  }

  walk(ast, (node) => {
    if (node.type !== "Atrule" || node.name !== "custom" || !node.block?.loc) return;

    const innerBase = node.block.loc.start.offset + 1;
    const inner = css.slice(innerBase, node.block.loc.end.offset - 1);
    let declAst: CssNode;
    try {
      declAst = parse(inner, { context: "declarationList", positions: true });
    } catch {
      return;
    }

    walk(declAst, (decl) => {
      if (decl.type !== "Declaration" || !decl.loc) return;
      const name = decl.property.startsWith("--") ? decl.property.slice(2) : decl.property;
      const c = classifyCustomVar(name, namespaces);
      if (c.ok) return;

      const start = innerBase + decl.loc.start.offset;
      out.push({ property: decl.property, start, end: start + decl.property.length, reason: c.reason, message: messageFor(decl.property, c.reason) });
    });
  });

  return out;
}
