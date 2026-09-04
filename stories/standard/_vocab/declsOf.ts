// Reduce generated CSS to a utility's own declarations: take the last `{ … }`
// block (the rule for the class itself, after any @property/@keyframes), strip
// the wrapping selector/braces, and collapse whitespace.
//
// Single source of truth for `scripts/gen-vocab.mjs` and Storybook demo checks,
// so generated gallery data and rendered tooltip CSS reduce declarations the
// same way.
export function declsOf(css: string): string {
  if (!css) return "";
  const standaloneKeyframes = standaloneKeyframesRule(css);
  if (standaloneKeyframes != null) return standaloneKeyframes;
  const open = css.lastIndexOf("{");
  const close = css.lastIndexOf("}");
  if (open < 0 || close < open) return css.trim();
  return css
    .slice(open + 1, close)
    .replace(/\s+/g, " ")
    .trim();
}

function standaloneKeyframesRule(css: string): string | undefined {
  const rule = css.trim().replace(/^(?:\/\*[\s\S]*?\*\/\s*)+/, "");
  if (!/^@(?:-webkit-)?keyframes\b/.test(rule)) return;

  const open = rule.indexOf("{");
  if (open < 0) return;
  let depth = 0;
  let quote: '"' | "'" | undefined;

  for (let index = open; index < rule.length; index++) {
    const char = rule[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === "{") depth++;
    if (char !== "}") continue;
    depth--;
    if (depth === 0) return rule.slice(index + 1).trim() ? undefined : rule.replace(/\s+/g, " ").trim();
  }
}
