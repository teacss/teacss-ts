interface Edit {
  start: number;
  end: number;
  replacement: string;
}

/**
 * Replace `/* … *\/` comment regions with equal-length spaces (strings skipped),
 * so directive matching never fires inside a comment, while offsets stay aligned
 * with the original — edits found here apply 1:1 to the source.
 */
function blankComments(css: string): string {
  let out = "";
  let quote: string | null = null;
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (quote) {
      out += c;
      if (c === "\\") out += css[++i] ?? "";
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      quote = c;
      out += c;
    } else if (c === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      const stop = end < 0 ? css.length : end + 2;
      out += " ".repeat(stop - i);
      i = stop - 1;
    } else {
      out += c;
    }
  }
  return out;
}

/**
 * Produce the final stylesheet from an entry CSS file and the generated layers:
 *
 * - `@teacss;` → replaced by `layers`
 * - `@preset` / `@source` / `@custom {}` → stripped (consumed)
 * - native `@import` → hoisted to the top (CSS requires `@import` first)
 * - everything else (plain rules, comments, `@media`, …) → kept in place
 *
 * Pure, css-tree-free: directive ranges are found on a comment-blanked copy
 * (offsets aligned) and spliced out of the original.
 */
export function spliceEntry(entryCss: string, layers: string): string {
  const search = blankComments(entryCss);
  const imports: string[] = [];
  const edits: Edit[] = [];

  const collect = (re: RegExp, replacement: string, hoistImport = false) => {
    for (const m of search.matchAll(re)) {
      const start = m.index ?? 0;
      const end = start + m[0].length;
      if (hoistImport) imports.push(entryCss.slice(start, end));
      edits.push({ start, end, replacement });
    }
  };

  collect(/@import\b[^;]*;/g, "", true);
  collect(/@(?:preset|source)\b[^;]*;/g, "");
  collect(/@custom(?![\w-])[^{]*\{[^}]*\}/g, "");
  for (const m of search.matchAll(/(^|[\s;}])@teacss\b\s*;?/g)) {
    const prefix = m[1] ?? "";
    const start = (m.index ?? 0) + prefix.length;
    const end = (m.index ?? 0) + m[0].length;
    edits.push({ start, end, replacement: layers });
  }

  edits.sort((a, b) => a.start - b.start);

  let body = "";
  let cursor = 0;
  for (const edit of edits) {
    body += entryCss.slice(cursor, edit.start) + edit.replacement;
    cursor = edit.end;
  }
  body += entryCss.slice(cursor);

  return (imports.length ? `${imports.join("\n")}\n` : "") + body;
}
