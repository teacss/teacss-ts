// Reduce generated CSS to a utility's own declarations: take the last `{ … }`
// block (the rule for the class itself, after any @property/@keyframes), strip
// the wrapping selector/braces, and collapse whitespace.
//
// Single source of truth for `scripts/gen-vocab.mjs` and Storybook demo checks,
// so generated gallery data and rendered tooltip CSS reduce declarations the
// same way.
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
