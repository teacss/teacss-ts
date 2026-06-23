// Reduce generated CSS to a utility's own declarations: take the last `{ … }`
// block (the rule for the class itself, after any @property/@keyframes), strip
// the wrapping selector/braces, and collapse whitespace.
//
// Single source of truth shared by `scripts/gen-vocab.mjs` (which writes
// `tables.generated.json`) and `gallery-parity.test.ts` (which asserts every
// generated row still matches), so the gallery data and its test never drift.
export function declsOf(css: string): string {
  if (!css) return "";
  const open = css.lastIndexOf("{");
  const close = css.lastIndexOf("}");
  if (open < 0 || close < open) return css.trim();
  return css
    .slice(open + 1, close)
    .replace(/\s+/g, " ")
    .trim();
}
