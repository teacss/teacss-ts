import dedent from "dedent";

// CSS-escape a class token into a selector: `box-shadow:4x` → `.box-shadow\:4x`.
// Matches what the generator emits (every non `[A-Za-z0-9_-]` char is escaped).
const toSelector = (cls: string) => `.${cls.replace(/[^\w-]/g, (ch) => `\\${ch}`)}`;

// Split the minified declaration string into `prop: value` pairs, normalizing
// the single space after each colon. Values never contain a top-level `;`, so
// splitting on `;` is safe; we split each declaration on its first `:` only.
function declarations(css: string): string[] {
  return css
    .split(";")
    .map((decl) => decl.trim())
    .filter(Boolean)
    .map((decl) => {
      const i = decl.indexOf(":");
      return i < 0 ? decl : `${decl.slice(0, i).trim()}: ${decl.slice(i + 1).trim()}`;
    });
}

/**
 * Pretty-print a gallery row's emitted CSS into a readable, copy-pasteable rule.
 *
 * Single-declaration utilities stay compact on one line; multi-declaration ones
 * (shadows, gradients, masks…) expand to an indented block — `dedent` keeps the
 * authored template flush-left while the injected body carries its own indent.
 */
export function formatCss(cls: string, css: string): string {
  const decls = declarations(css);
  const selector = toSelector(cls);
  if (decls.length <= 1) return `${selector} { ${decls.map((d) => `${d};`).join("")} }`;
  // `dedent` strips this template's source indentation; the declaration block is
  // injected as one interpolation, then each declaration line is indented for a
  // conventional CSS-rule look.
  const body = decls.map((d) => `${d};`).join("\n");
  const rule = dedent`
    ${selector} {
    ${body}
    }
  `;
  return rule
    .split("\n")
    .map((line, i, lines) => (i > 0 && i < lines.length - 1 ? `  ${line}` : line))
    .join("\n");
}
