import { createRequire } from "node:module";
import type { MagicStringLike } from "@teacss/core";
import { normalizedCssIdentifier } from "@teacss/rule-helpers/css-value-syntax";
import { prepareEasingOutput } from "@teacss/rule-helpers/internal/easing";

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
// The math functions whose result `prepareEasingOutput` clamps when one is a whole Bézier x coordinate.
const mathCall = /(?<![\w-])(?:calc|min|max|clamp|round|mod|rem|abs|sign|pow|sqrt|hypot|log|exp|sin|cos|tan|asin|acos|atan2?)\(/i;

/** The argument text of the `cubic-bezier(` opened before `start`, or undefined when only a parse can tell. */
function bezierArguments(css: string, start: number): string | undefined {
  let depth = 1;
  for (let index = start; index < css.length; index++) {
    const char = css[index];
    if (char === '"' || char === "'" || char === "\\" || (char === "/" && css[index + 1] === "*")) return undefined;
    if (char === "(") depth++;
    else if (char === ")" && --depth === 0) return css.slice(start, index);
  }
  return undefined;
}

/**
 * Whether a stylesheet may hold a `cubic-bezier()` the guard rewrites: one whose arguments call a math
 * function, a function name spelled with escapes, or arguments a plain scan cannot delimit. Literal
 * curves never change, so they no longer force a full parse.
 */
export function needsEasingEdits(css: string): boolean {
  if (escapedFunctionName.test(css)) return true;
  for (const match of css.matchAll(/cubic-bezier\(/gi)) {
    const args = bezierArguments(css, match.index + match[0].length);
    if (args === undefined || mathCall.test(args)) return true;
  }
  return false;
}

// Only the rare stylesheet that needs a parse pays for loading css-tree.
let cssTree: typeof import("css-tree") | undefined;

function visitEasingEdits(css: string, edit: (start: number, end: number, value: string) => void): void {
  if (!needsEasingEdits(css)) return;
  const { parse, walk } = (cssTree ??= createRequire(import.meta.url)("css-tree") as typeof import("css-tree"));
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
