import { e, escapeRegExp, replaceAsync } from "@teacss/core";

/**
 * The minimal generator shape the sorter needs — any `createGenerator()` result
 * satisfies it. Kept structural so this package leans only on @teacss/core's
 * helpers, not on the generator's concrete type.
 */
export type ClassOrderSource = {
  generate(input: string[], options?: { preflights?: boolean }): Promise<{ css: string }>;
};

/**
 * Rank one class against the generated stylesheet: the byte offset of its rule,
 * or -1 when the generator emits nothing for it (an unknown / custom class).
 *
 * The escaped selector is matched at a real boundary so a shorter class can't
 * borrow a longer one's offset — `.p\:4` must not match inside `.px\:4` or the
 * conditioned `.p\:4\@hover`.
 */
function cssOffset(css: string, cls: string): number {
  const re = new RegExp(`\\.${escapeRegExp(e(cls))}(?![\\w\\\\-])`);
  return re.exec(css)?.index ?? -1;
}

/**
 * Sort a whitespace-separated class list into stylesheet order.
 *
 * Modeled on prettier-plugin-tailwindcss: classes the engine recognizes are
 * ordered the way they cascade in the generated CSS, so the visual result is
 * deterministic; anything unrecognized is left at the front in its original
 * order. Inter-class runs collapse to single spaces, but leading / trailing
 * whitespace is preserved.
 */
export async function sortClasses(classList: string, generator: ClassOrderSource): Promise<string> {
  const lead = classList.match(/^\s*/)?.[0] ?? "";
  const tail = classList.match(/\s*$/)?.[0] ?? "";
  const classes = classList.trim().split(/\s+/).filter(Boolean);
  if (classes.length < 2) return classList;

  const { css } = await generator.generate(classes, { preflights: false });
  const ranked = classes.map((cls, idx) => ({ cls, idx, offset: cssOffset(css, cls) }));
  ranked.sort((a, b) => {
    if (a.offset === b.offset) return a.idx - b.idx; // stable for ties / both unknown
    if (a.offset === -1) return -1; // unknown classes stay at the front
    if (b.offset === -1) return 1;
    return a.offset - b.offset;
  });
  return lead + ranked.map((r) => r.cls).join(" ") + tail;
}

/** `class` / `className` attributes whose value is a plain string literal. */
const CLASS_ATTR = /(\bclass(?:Name)?\s*=\s*)(["'])([\s\S]*?)\2/g;

/**
 * Sort the classes in every `class` / `className` string literal of a source
 * file. Only plain quoted literals are rewritten — expressions, template
 * strings, and other dynamic values are left untouched.
 */
export function sortClassesInSource(code: string, generator: ClassOrderSource): Promise<string> {
  return replaceAsync(code, CLASS_ATTR, async (_match, pre, quote, value) => `${pre}${quote}${await sortClasses(value, generator)}${quote}`);
}
