import { cn } from "../packages-presets/preset-standard/src/merge.ts";
import { cssLearningDeclarations } from "../stories/_shared/cssValueLearning.ts";

const globalKeywords = new Set(["inherit", "initial", "revert", "revert-layer", "unset"]);

function tokenParts(className) {
  const separator = className.indexOf(":");
  if (separator < 0) return null;
  return { prefix: className.slice(0, separator), value: className.slice(separator + 1).replace(/!$/, "") };
}

function valueKind(value) {
  if (globalKeywords.has(value)) return "global";
  if (value.startsWith("[")) return "arbitrary";
  if (value.startsWith("$")) return "variable";
  return "direct";
}

function declarationFootprint(css) {
  return cssLearningDeclarations(css)
    .map(({ property }) => property)
    .sort()
    .join("|");
}

export function vocabularyMergeErrors(tables, merge = cn) {
  const errors = [];
  const checkedPairs = new Set();

  for (const [category, pages] of Object.entries(tables)) {
    for (const [property, rows] of Object.entries(pages)) {
      const groups = new Map();
      rows.forEach((row, index) => {
        const token = tokenParts(row.class);
        if (token == null) return;
        const key = `${token.prefix}\0${declarationFootprint(row.css)}`;
        const group = groups.get(key) ?? [];
        group.push({ row, index, kind: valueKind(token.value) });
        groups.set(key, group);
      });

      for (const group of groups.values()) {
        const representatives = new Map();
        for (const entry of group) {
          if (!representatives.has(entry.kind)) representatives.set(entry.kind, entry);
        }

        for (const entry of group) {
          for (const representative of representatives.values()) {
            if (entry.row.class === representative.row.class) continue;
            const [first, second] = entry.index < representative.index ? [entry, representative] : [representative, entry];
            const pairKey = `${category}\0${property}\0${first.row.class}\0${second.row.class}`;
            if (checkedPairs.has(pairKey)) continue;
            checkedPairs.add(pairKey);

            for (const [earlier, later] of [
              [first, second],
              [second, first],
            ]) {
              const merged = merge(earlier.row.class, later.row.class);
              if (merged !== later.row.class) errors.push(`${category}/${property}: ${earlier.row.class} does not yield to ${later.row.class} (received ${merged})`);
            }
          }
        }
      }
    }
  }

  return errors;
}
