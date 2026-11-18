// Generates the bases/Syntax demo data: runs every authored token
// (stories/concepts/syntax/syntax.examples.ts) through the TeaCSS
// tokenizer and writes role-tagged segments to segments.generated.json.
// Browser bundles can't import the tokenizer (it pulls @teacss/core → node:crypto),
// so we pre-tokenize here, mirroring scripts/gen-vocab.mjs. Run: bun run gen:syntax
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createGenerator } from "../packages-engine/core/src/index.ts";
import { presetStandard } from "../packages-presets/preset-standard/src/index.ts";
import { createSegmentClassifier } from "../stories/concepts/syntax/classifier.ts";
import { SECTIONS } from "../stories/concepts/syntax/syntax.examples.ts";
import { syntaxColorRole } from "../stories/concepts/syntax/syntaxColors.ts";
import { getTokenSegments } from "../stories/concepts/syntax/tokenSegments.ts";

// Preset-aware classifier.
const g = await createGenerator({ presets: [presetStandard()] });
const OUT = "stories/concepts/syntax/segments.generated.json";
const check = process.argv.includes("--check");
const theme = g.config?.theme ?? {};
const classify = createSegmentClassifier(theme);

const unsupportedTokens = [];
for (const section of SECTIONS) {
  for (const token of section.tokens) {
    const generated = await g.generate(token, { preflights: false, minify: true });
    if (!generated.css.trim()) unsupportedTokens.push(`${section.label}: ${token}`);
  }
}

if (unsupportedTokens.length > 0) {
  console.error(`✖ syntax examples must generate CSS:\n${unsupportedTokens.map((token) => `  - ${token}`).join("\n")}`);
  process.exit(1);
}

const out = SECTIONS.map((sec) => ({
  label: sec.label,
  tokens: sec.tokens.map((tok) => ({
    text: tok,
    segments: getTokenSegments(tok, 0, classify).map((s) => ({ text: tok.slice(s.start, s.start + s.length), role: syntaxColorRole(s) })),
  })),
}));

const serialized = `${JSON.stringify(out, null, 2)}\n`;

if (check) {
  if (!existsSync(OUT) || readFileSync(OUT, "utf8") !== serialized) {
    console.error(`✖ ${OUT} is stale. Run: bun run gen:syntax`);
    process.exit(1);
  }
  console.log(`✓ checked segments.generated.json — ${out.length} sections, ${out.reduce((n, s) => n + s.tokens.length, 0)} tokens`);
} else {
  writeFileSync(OUT, serialized);
  console.log(`✓ wrote segments.generated.json — ${out.length} sections, ${out.reduce((n, s) => n + s.tokens.length, 0)} tokens`);
}
