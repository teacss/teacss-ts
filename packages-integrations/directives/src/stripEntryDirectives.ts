import { type CssDialect, ROLE_DIRECTIVES, scanTopLevelAtRules } from "@teacss/config";
import type { MagicStringLike } from "@teacss/core";

const ENTRY_STATEMENT_DIRECTIVES = new Set(["presets", "source", "shortcut", "safelist", ...ROLE_DIRECTIVES]);

/**
 * Remove entry configuration directives that strayed into a non-entry
 * stylesheet (typically a file the entry `@import`s for its `@shortcut` /
 * `@safelist` declarations). They are consumed during config resolution and
 * would otherwise reach the browser as invalid at-rules.
 *
 * A file carrying a bare top-level `@teacss` statement is the entry itself:
 * its directives feed config parsing and the splice step owns their removal,
 * so it is left untouched. `css` is `code.original` as the stylesheet reads
 * it, offset for offset, with line comments blanked. Returns where each removed
 * rule starts.
 */
export function stripStrayEntryDirectives(code: MagicStringLike, css: string, dialect: CssDialect = "css"): ReadonlySet<number> {
  const removed = new Set<number>();
  if (!css.includes("@")) return removed;
  const rules = scanTopLevelAtRules(css, false, dialect);
  if (rules.some((rule) => rule.name === "teacss" && rule.prelude === "" && rule.terminator !== "block")) return removed;
  for (const rule of rules) {
    const removable = ENTRY_STATEMENT_DIRECTIVES.has(rule.name) ? rule.terminator === ";" : rule.name === "radius" ? rule.terminator === ";" || rule.terminator === "eof" : rule.name === "custom" && (rule.terminator === "block" || rule.terminator === ";");
    if (removable) {
      code.remove(rule.start, rule.end);
      removed.add(rule.start);
    }
  }
  return removed;
}

/** Whether the stylesheet contains any stray entry directive worth a strip pass. */
export function hasStrayEntryDirectives(css: string): boolean {
  return ROLE_DIRECTIVES.some((role) => css.includes(`@${role}`)) || css.includes("@preset") || css.includes("@source") || css.includes("@shortcut") || css.includes("@safelist") || css.includes("@radius") || css.includes("@custom");
}
