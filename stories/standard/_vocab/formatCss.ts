import { cssLearningDeclarations } from "@teacss/storybooks/standard/cssValueLearning";

// CSS-escape a class token into a selector: `shadow:4x` → `.shadow\:4x`.
// Matches what the generator emits (every non `[A-Za-z0-9_-]` char is escaped).
const toSelector = (cls: string) => `.${cls.replace(/[^\w-]/g, (ch) => `\\${ch}`)}`;

/**
 * Pretty-print a gallery row's emitted CSS into a readable, copy-pasteable rule:
 * the selector on its own line, each declaration indented on its own line, and
 * the closing brace on its own line — for every rule, single- or multi-line.
 */
export function formatCss(cls: string, css: string): string {
  const decls = cssLearningDeclarations(css).map(({ property, value }) => `${property}: ${value};`);
  const selector = toSelector(cls);
  const body = decls.map((decl) => `  ${decl}`).join("\n");
  return `${selector} {\n${body}\n}`;
}
