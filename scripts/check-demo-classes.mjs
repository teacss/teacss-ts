// Verifies every className token used in a stories/**/*Demo.tsx actually emits CSS
// through presetStandard — so demos never show a typo'd / invented class that
// silently renders unstyled. Exit 1 listing any token that generates nothing.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../packages-presets/preset-standard/src/index";

function demoFiles(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) demoFiles(p, out);
    else if (e.name.endsWith("Demo.tsx")) out.push(p);
  }
  return out;
}

const tokens = new Map(); // token -> first file
for (const f of demoFiles("stories")) {
  const src = readFileSync(f, "utf8");
  const matches = [...src.matchAll(/className="([^"]+)"/g), ...src.matchAll(/(?:className|sampleClassName):\s*"([^"]+)"/g)];
  for (const m of matches) {
    for (const t of m[1].trim().split(/\s+/)) {
      if (t && !tokens.has(t)) tokens.set(t, f);
    }
  }
}

const g = await createGenerator({ presets: [presetStandard()] });
const bad = [];
for (const [t, file] of tokens) {
  const { css } = await g.generate([t], { minify: true });
  if (!css.trim()) bad.push(`${t}   (${file})`);
}

if (bad.length) {
  console.error(`✖ ${bad.length} demo className token(s) emit no CSS:`);
  for (const b of bad) console.error(`  - ${b}`);
  process.exit(1);
}
console.log(`✓ all ${tokens.size} demo className tokens emit CSS`);
