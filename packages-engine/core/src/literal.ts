/**
 * Literal regions — `()` and `[]` (feature #03).
 *
 * Inside `()` (a CSS function) and `[]` (an arbitrary value / selector), characters
 * are taken literally and operators do not participate in symbol parsing — they only
 * act at depth 0 (handled by #01 / #02). This module turns the *contents* of those
 * regions into their final CSS form, per v00 §Structure Rules 4 / §Values 6:
 *
 * - `()` = CSS function: `_` stays literal (`var(--my_var)`), and `calc` / `clamp` /
 *   `min` / `max` operators get surrounding spaces the engine fills in.
 * - `[]` = arbitrary value / selector: `_` means a space, `\_` means a literal
 *   underscore (`|` is NOT used for spaces). `_` inside a nested `()` stays literal.
 *
 * These are pure string utilities (consistent with #01 `parseClassToken` and #02
 * `condition`). They do not resolve rules, theme, or bracket *type hints*
 * (`[color:red]` etc.) — that interpretation belongs to the rule/preset layer.
 */

/**
 * Expand `_` to a space inside an arbitrary `[]` region.
 *
 * - `\_` → a literal underscore.
 * - `_` at paren depth 0 → a space.
 * - `_` inside `(…)` → kept literal (so `var(--my_var)` survives).
 */
export function expandUnderscores(content: string): string {
  let out = "";
  let parenDepth = 0;
  let quote: string | undefined;
  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    if (ch === "\\" && content[i + 1] === "_") {
      out += "_"; // escaped underscore → literal
      i++;
      continue;
    }
    if (quote) {
      if (ch === "\\" && i + 1 < content.length) {
        out += ch + content[++i];
      } else {
        if (ch === quote) quote = undefined;
        out += ch === "_" && parenDepth === 0 ? " " : ch;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      continue;
    }
    if (ch === "(") {
      parenDepth++;
    } else if (ch === ")") {
      if (parenDepth > 0) parenDepth--;
    }
    if (ch === "_" && parenDepth === 0) {
      out += " ";
      continue;
    }
    out += ch;
  }
  return out;
}

/**
 * Add surrounding spaces to `+ - * /` operators inside `calc()` / `clamp()` /
 * `min()` / `max()`, so `calc(100%-1rem)` becomes `calc(100% - 1rem)`.
 *
 * `var(--name)` references are shielded first so a `-` inside a custom-property
 * name is never treated as an operator.
 */
export function spaceCalcOperators(str: string): string {
  return str.replace(/(?:calc|clamp|max|min)\((.*)/g, (match) => {
    const vars: string[] = [];
    return match
      .replace(/var\((--.+?)[,)]/g, (m, g1) => {
        vars.push(g1);
        return m.replace(g1, "--calc");
      })
      .replace(/(-?\d*\.?\d(?!-\d.+[,)](?![^+\-/*])\D)(?:%|[a-z]+)?|\))([+\-/*])/g, "$1 $2 ")
      .replace(/--calc/g, () => vars.shift()!);
  });
}

/** True when `value` is a single `[…]` arbitrary region. */
export function isArbitrary(value: string): boolean {
  return value.length >= 2 && value[0] === "[" && value[value.length - 1] === "]";
}

export interface NormalizeArbitraryOptions {
  /**
   * Apply `calc` / `clamp` / `min` / `max` operator spacing.
   * @default true
   */
  calc?: boolean;
}

/**
 * Normalize a value's literal regions to final CSS, per v0 §Structure Rules 4 / §Values 6.
 *
 * - A `[…]` arbitrary value has its brackets stripped and underscores expanded
 *   (`_`→space, `\_`→`_`, `_` inside `()` kept).
 * - `calc` / `clamp` / `min` / `max` operators get spacing (in both arbitrary and
 *   raw function values).
 * - A raw value (no brackets) keeps `_` literal — only `[]` uses `_` for spaces.
 *
 * Bracket *type hints* (`[color:red]`, `[length:4px]`) are intentionally not
 * interpreted here; that is the rule/preset layer's job.
 *
 * @example normalizeArbitraryValue("[1px_solid_red]") // "1px solid red"
 * @example normalizeArbitraryValue("calc(100%-1rem)") // "calc(100% - 1rem)"
 * @example normalizeArbitraryValue("var(--my_var)")   // "var(--my_var)"
 */
export function normalizeArbitraryValue(value: string, options: NormalizeArbitraryOptions = {}): string {
  const { calc = true } = options;
  let out = value;
  if (isArbitrary(out)) out = expandUnderscores(out.slice(1, -1));
  if (calc) out = spaceCalcOperators(out);
  return out;
}
