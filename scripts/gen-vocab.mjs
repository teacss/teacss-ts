// Generate the vocabulary reference tables from the preset — the single source
// of truth. Reads the authored per-category mapping (stories/_vocab/categories.ts),
// expands every value to a token, runs each through presetStandard, and writes
// the emitted CSS to stories/_vocab/tables.generated.json.
//
// Run under bun (`bun run gen:vocab`): bun loads the .ts mapping and resolves the
// @teacss/* workspace packages natively.

import { writeFileSync } from "node:fs";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { categories } from "../stories/_vocab/categories.ts";

const OUT = "stories/_vocab/tables.generated.json";

// Reduce the generated CSS to the utility's own declarations: take the last
// `{ … }` block (the rule for the class itself, after any @property/@keyframes)
// and strip the wrapping selector/braces.
function declsOf(css) {
  if (!css) return "";
  const open = css.lastIndexOf("{");
  const close = css.lastIndexOf("}");
  if (open < 0 || close < open) return css.trim();
  return css
    .slice(open + 1, close)
    .replace(/\s+/g, " ")
    .trim();
}

const gen = await createGenerator({ presets: [presetStandard()] });
const out = {};
const dropped = [];

for (const [category, groups] of Object.entries(categories)) {
  const rows = [];
  const seen = new Set();
  for (const group of groups) {
    const prefixes = group.bare ? [""] : group.prefixes;
    for (const prefix of prefixes) {
      for (const value of group.values) {
        const cls = group.bare ? value : `${prefix}:${value}`;
        if (seen.has(cls)) continue;
        seen.add(cls);
        const { css } = await gen.generate(cls);
        const decls = declsOf(css);
        // A real utility's declarations are short; a multi-KB result means the
        // token pulled in a preflight/palette dump (e.g. bare global keywords),
        // not a utility — drop it.
        if (decls && decls.length <= 1000) rows.push({ class: cls, css: decls });
        else dropped.push(cls);
      }
    }
  }
  out[category] = rows;
}

writeFileSync(OUT, `${JSON.stringify(out, null, 2)}\n`);

const total = Object.values(out).reduce((n, r) => n + r.length, 0);
console.log(`gen:vocab — ${Object.keys(out).length} categories, ${total} rows -> ${OUT}`);
if (dropped.length) console.log(`  dropped ${dropped.length} empty-CSS tokens: ${dropped.slice(0, 20).join(", ")}${dropped.length > 20 ? " …" : ""}`);
