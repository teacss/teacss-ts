import { blankLineComments, type CssDialect, ROLE_DIRECTIVES, scanTopLevelAtRules } from "@teacss/config";
import { opensUrl, stringEnd, urlEnd } from "./css-items";

const COMMENT_RE = /\/\*[\s\S]*?\*\//g;

/** Whether the at-rule `text` closes every comment, string, `url()` and parenthesis it opens, so a `;` can end it. */
function closesAll(text: string): boolean {
  let depth = 0;
  for (let index = 0; index < text.length; index++) {
    const character = text[index];
    if (character === "\\") {
      // An escape the text ends on would escape the `;` it gains.
      if (index === text.length - 1) return false;
      index++;
    } else if (text.startsWith("/*", index)) {
      const close = text.indexOf("*/", index + 2);
      if (close < 0) return false;
      index = close + 1;
    } else if (character === '"' || character === "'") {
      const end = stringEnd(text, index, text.length);
      if (end - 1 === index || text[end - 1] !== character) return false;
      index = end - 1;
    } else if (opensUrl(text, index)) {
      const end = urlEnd(text, index, text.length, false);
      if (end < 0) return false;
      index = end - 1;
    } else if (character === "(") depth++;
    else if (character === ")" && --depth < 0) return false;
  }
  return depth === 0;
}

interface Edit {
  start: number;
  end: number;
  replacement: string;
}

/**
 * Produce the final stylesheet from an entry CSS file and the generated layers:
 *
 * - `@teacss;` → replaced by `layers`
 * - `@presets` / `@source` / `@shortcut` / `@safelist` / `@radius` / `@custom {}` → stripped (consumed)
 * - native `@charset` / `@import`, and the `@layer` statements leading the file → hoisted in CSS-required order;
 *   a final `@import` without its `;` gains one
 * - everything else (plain rules, comments, `@media`, …) → kept in place
 *
 * Pure, css-tree-free: exact top-level at-rule ranges are scanned structurally
 * and spliced out of the original.
 */
export function spliceEntry(entryCss: string, layers: string, dialect: CssDialect = "css"): string {
  const charsets: string[] = [];
  const imports: string[] = [];
  const edits: Edit[] = [];
  let leading = true;
  let cursor = 0;
  const code = dialect === "css" ? entryCss : blankLineComments(entryCss, dialect);

  for (const rule of scanTopLevelAtRules(entryCss, false, dialect)) {
    leading &&= !entryCss.slice(cursor, rule.start).replace(COMMENT_RE, "").trim();
    cursor = rule.end;
    const name = rule.name.toLowerCase();
    if (name === "charset" && rule.terminator === ";") {
      charsets.push(entryCss.slice(rule.start, rule.end));
      edits.push({ start: rule.start, end: rule.end, replacement: "" });
    } else if ((name === "import" || (name === "layer" && leading)) && rule.terminator === ";") {
      imports.push(entryCss.slice(rule.start, rule.end));
      edits.push({ start: rule.start, end: rule.end, replacement: "" });
    } else if (name === "import" && rule.terminator === "eof" && closesAll(code.slice(rule.start, rule.end).trimEnd())) {
      // The `;` goes after the code, before a trailing `//` comment.
      const codeEnd = rule.start + code.slice(rule.start, rule.end).trimEnd().length;
      imports.push(`${entryCss.slice(rule.start, codeEnd)};${entryCss.slice(codeEnd, rule.end).trimEnd()}`);
      edits.push({ start: rule.start, end: rule.end, replacement: "" });
    } else if (((ROLE_DIRECTIVES as readonly string[]).includes(rule.name) || rule.name === "presets" || rule.name === "source" || rule.name === "shortcut" || rule.name === "safelist") && rule.terminator === ";") {
      edits.push({ start: rule.start, end: rule.end, replacement: "" });
    } else if (rule.name === "radius" && (rule.terminator === ";" || rule.terminator === "eof")) {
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
