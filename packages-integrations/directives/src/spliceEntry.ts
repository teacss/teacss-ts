import { ROLE_DIRECTIVES, scanTopLevelAtRules } from "@teacss/config";

const COMMENT_RE = /\/\*[\s\S]*?\*\//g;

interface Edit {
  start: number;
  end: number;
  replacement: string;
}

/**
 * Produce the final stylesheet from an entry CSS file and the generated layers:
 *
 * - `@teacss;` → replaced by `layers`
 * - `@presets` / `@source` / `@shortcut` / `@safelist` / `@custom {}` → stripped (consumed)
 * - native `@charset` / `@import`, and the `@layer` statements leading the file → hoisted in CSS-required order
 * - everything else (plain rules, comments, `@media`, …) → kept in place
 *
 * Pure, css-tree-free: exact top-level at-rule ranges are scanned structurally
 * and spliced out of the original.
 */
export function spliceEntry(entryCss: string, layers: string): string {
  const charsets: string[] = [];
  const imports: string[] = [];
  const edits: Edit[] = [];
  let leading = true;
  let cursor = 0;

  for (const rule of scanTopLevelAtRules(entryCss)) {
    leading &&= !entryCss.slice(cursor, rule.start).replace(COMMENT_RE, "").trim();
    cursor = rule.end;
    const name = rule.name.toLowerCase();
    if (name === "charset" && rule.terminator === ";") {
      charsets.push(entryCss.slice(rule.start, rule.end));
      edits.push({ start: rule.start, end: rule.end, replacement: "" });
    } else if ((name === "import" || (name === "layer" && leading)) && rule.terminator === ";") {
      imports.push(entryCss.slice(rule.start, rule.end));
      edits.push({ start: rule.start, end: rule.end, replacement: "" });
    } else if (((ROLE_DIRECTIVES as readonly string[]).includes(rule.name) || rule.name === "presets" || rule.name === "source" || rule.name === "shortcut" || rule.name === "safelist") && rule.terminator === ";") {
      edits.push({ start: rule.start, end: rule.end, replacement: "" });
    } else if (rule.name === "custom" && (rule.terminator === "block" || rule.terminator === ";")) {
      edits.push({ start: rule.start, end: rule.end, replacement: "" });
    } else if (rule.name === "teacss" && rule.prelude === "" && rule.terminator !== "block") {
      edits.push({ start: rule.start, end: rule.end, replacement: layers });
      leading = false;
    } else {
      leading = false;
    }
  }

  edits.sort((a, b) => a.start - b.start);

  let body = "";
  cursor = 0;
  for (const edit of edits) {
    body += entryCss.slice(cursor, edit.start) + edit.replacement;
    cursor = edit.end;
  }
  body += entryCss.slice(cursor);

  const bom = body.startsWith("\uFEFF") ? "\uFEFF" : "";
  if (bom) body = body.slice(1);
  const prefix = [...charsets, ...imports];
  return bom + (prefix.length ? `${prefix.join("\n")}\n` : "") + body;
}
