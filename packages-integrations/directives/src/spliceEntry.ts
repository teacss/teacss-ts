import type { Atrule, CssNode } from "css-tree";
import { parse, walk } from "css-tree";

interface Edit {
  start: number;
  end: number;
  replacement: string;
}

/**
 * Produce the final stylesheet from an entry CSS file and the generated layers:
 *
 * - `@teacss;` → replaced by `layers`
 * - `@preset` / `@source` / `@custom {}` → stripped (consumed by generation)
 * - native `@import` → hoisted to the top (CSS requires `@import` first)
 * - everything else (plain rules, `@media`, …) → kept in place
 *
 * Pure string transform driven by css-tree positions. If `@teacss` is absent the
 * directives are still stripped but `layers` is not injected (caller decides).
 */
export function spliceEntry(entryCss: string, layers: string): string {
  let ast: CssNode;
  try {
    ast = parse(entryCss, { parseAtrulePrelude: false, positions: true });
  } catch {
    return entryCss;
  }

  const imports: string[] = [];
  const edits: Edit[] = [];

  // A statement at-rule's css-tree range may stop before its `;` — consume it.
  const consumeSemi = (end: number): number => (entryCss[end] === ";" ? end + 1 : end);

  walk(ast, (node) => {
    if (node.type !== "Atrule" || !node.loc) return;
    const atrule = node as Atrule;
    const start = node.loc.start.offset;
    const end = node.loc.end.offset;

    switch (atrule.name) {
      case "preset":
      case "source":
      case "custom":
      case "recipe":
        edits.push({ start, end: consumeSemi(end), replacement: "" });
        break;
      case "teacss":
        edits.push({ start, end: consumeSemi(end), replacement: layers });
        break;
      case "import":
        imports.push(entryCss.slice(start, consumeSemi(end)));
        edits.push({ start, end: consumeSemi(end), replacement: "" });
        break;
    }
  });

  edits.sort((a, b) => a.start - b.start);

  let body = "";
  let cursor = 0;
  for (const edit of edits) {
    body += entryCss.slice(cursor, edit.start) + edit.replacement;
    cursor = edit.end;
  }
  body += entryCss.slice(cursor);

  const head = imports.length ? `${imports.join("\n")}\n` : "";
  return head + body;
}
