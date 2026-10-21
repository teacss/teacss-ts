import type { MagicStringLike } from "@teacss/core";
import { normalizedCssIdentifier } from "@teacss/rule-helpers/css-value-syntax";
import { prepareEasingOutput } from "@teacss/rule-helpers/internal/easing";
import { parse, walk } from "css-tree";

const easingProperties = new Set(["animation", "animation-timing-function", "transition", "transition-timing-function"]);

/** Internal adapter preparation; offsets refer to the original stylesheet. */
export function prepareEasingCss(code: MagicStringLike): void {
  visitEasingEdits(code.original, (start, end, value) => code.overwrite(start, end, value));
}

export function prepareEasingStylesheet(css: string): string {
  const chunks: string[] = [];
  let offset = 0;
  visitEasingEdits(css, (start, end, value) => {
    chunks.push(css.slice(offset, start), value);
    offset = end;
  });
  return chunks.length ? chunks.join("") + css.slice(offset) : css;
}

// An escape followed by the rest of a function name and an unescaped "(".
const escapedFunctionName = /\\(?:[0-9a-f]{1,6}[ \t\n\r\f]?|[^\n\r\f0-9a-f])(?:[\w-]|\\(?:[0-9a-f]{1,6}[ \t\n\r\f]?|[^\n\r\f0-9a-f]))*\(/i;

/**
 * Whether a stylesheet may hold a `cubic-bezier()` the guard rewrites: the name in plain text, or a
 * function name spelled with escapes. Escaped selectors such as `.p\:4` never end in an unescaped
 * "(", so they no longer force a full parse.
 */
export function needsEasingEdits(css: string): boolean {
  return /bezier/i.test(css) || escapedFunctionName.test(css);
}

function visitEasingEdits(css: string, edit: (start: number, end: number, value: string) => void): void {
  if (!needsEasingEdits(css)) return;
  const ast = parse(css, { positions: true, parseValue: false, parseCustomProperty: false, parseAtrulePrelude: false });
  walk(ast, {
    visit: "Declaration",
    enter(node) {
      const property = normalizedCssIdentifier(node.property).replace(/^-(?:webkit|moz|o)-/, "");
      if (!easingProperties.has(property) || !node.value.loc) return;
      const { start, end } = node.value.loc;
      const value = css.slice(start.offset, end.offset);
      const prepared = prepareEasingOutput(value);
      if (prepared !== value) edit(start.offset, end.offset, prepared);
    },
  });
}
