// Generates the bases/Syntax demo data: runs every authored token
// (stories/syntax/syntax.examples.ts) through the real language-service
// tokenizer and writes role-tagged segments to segments.generated.json.
// Browser bundles can't import the tokenizer (it pulls @teacss/core → node:crypto),
// so we pre-tokenize here, mirroring scripts/gen-vocab.mjs. Run: bun run gen:syntax
import { readFileSync, writeFileSync } from "node:fs";
import { createGenerator } from "../packages-engine/core/src/index.ts";
import { getTokenSegments } from "../packages-integrations/language-service/src/utils/tokenSegments.ts";
import { presetStandard } from "../packages-presets/preset-standard/src/index.ts";
import { SECTIONS } from "../stories/syntax/syntax.examples.ts";

// Preset-aware classifier, mirroring the language server (service.ts getClassifier).
const g = await createGenerator({ presets: [presetStandard()] });
const OUT = "stories/syntax/segments.generated.json";
const check = process.argv.includes("--check");
const theme = g.config?.theme ?? {};
const colorFamilies = new Set(Object.keys(theme.paletteColors ?? {}));
const breakpoints = new Set(Object.keys(theme.breakpoint ?? theme.breakpoints ?? {}));
const hexRE = /^#(?:[0-9a-f]{3,8})$/i;
const fnRE = /^(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color)\(/i;
const classify = {
  isColorValue(value) {
    let v = value.trim();
    if (v.startsWith("[") && v.endsWith("]")) v = v.slice(1, -1);
    if (!v) return false;
    if (v === "current" || v === "transparent") return true;
    if (hexRE.test(v) || fnRE.test(v)) return true;
    return colorFamilies.has(v.split("/")[0].split("-")[0]);
  },
  isBreakpoint(condition) {
    if (/^(?:media|supports|container)\b/.test(condition)) return true;
    return breakpoints.has(condition.replace(/^(?:max|min)-/, "").split(/[^a-z0-9]/i)[0]);
  },
};

// Map a token segment (type + modifier) to a stable color role. The story owns
// the palette, so re-theming never needs a regenerate.
function role(seg) {
  const m = seg.modifiers[0];
  const t = seg.type;
  if (t === "property") return "property";
  if (t === "class") return "bare";
  if (["keyword", "number", "enumMember", "string"].includes(t) && !m) return "value";
  if (t === "operator" && !m) return "separator";
  if (t === "operator" && m === "condition") return "separator";
  if (t === "operator" && m === "important") return "important";
  if (t === "operator" && m === "variable") return "variable";
  if (t === "operator" && m === "combinator") return "combinator";
  if (t === "operator" && m === "bracket") return "bracket";
  if (t === "operator" && m === "group") return "group";
  return "condition";
}

const out = SECTIONS.map((sec) => ({
  label: sec.label,
  tokens: sec.tokens.map((tok) => ({
    text: tok,
    segments: getTokenSegments(tok, 0, classify).map((s) => ({ text: tok.slice(s.start, s.start + s.length), role: role(s) })),
  })),
}));

const serialized = `${JSON.stringify(out, null, 2)}\n`;

if (check) {
  const current = readFileSync(OUT, "utf8");
  if (current !== serialized) {
    console.error(`✖ ${OUT} is stale. Run: bun run gen:syntax`);
    process.exit(1);
  }
  console.log(`✓ checked segments.generated.json — ${out.length} sections, ${out.reduce((n, s) => n + s.tokens.length, 0)} tokens`);
} else {
  writeFileSync(OUT, serialized);
  console.log(`✓ wrote segments.generated.json — ${out.length} sections, ${out.reduce((n, s) => n + s.tokens.length, 0)} tokens`);
}
