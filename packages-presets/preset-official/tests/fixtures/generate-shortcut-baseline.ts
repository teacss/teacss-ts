// Writes the minified CSS of every registered Official shortcut. Refactors
// that must not change output compare against this file; regenerate it only
// on a commit whose output is the accepted baseline.
import { writeFileSync } from "node:fs";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { presetOfficial, shortcuts } from "../../src/index";

const generator = await createGenerator({ presets: [presetStandard(), presetOfficial()] } as never);
const baseline: Record<string, string> = {};
for (const [name] of shortcuts) {
  if (typeof name !== "string") continue;
  baseline[name] = (await generator.generate(name, { preflights: false, minify: true })).css;
}
writeFileSync(new URL("./shortcut-baseline.json", import.meta.url), `${JSON.stringify(baseline, null, 2)}\n`);
