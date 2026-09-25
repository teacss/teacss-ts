// Full cn output equivalence, deliberately separate from the pure pair oracle.
// Usage: node scripts/lib/check-classes-pairs.mjs <baseline.mjs> <current.mjs>
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const fixture = JSON.parse(readFileSync(new URL("../../packages-presets/preset-standard/tests/fixtures/merge-policy-baseline.json", import.meta.url), "utf8"));
const [baselinePath, currentPath] = process.argv.slice(2);
if (!baselinePath || !currentPath || process.argv.length !== 4) throw new TypeError("Usage: check-classes-pairs.mjs <baseline.mjs> <current.mjs>");
const paths = [baselinePath, currentPath].map((path) => resolve(path));
if (paths.some((path) => !path.endsWith(".mjs"))) throw new TypeError("Both inputs must be explicit built .mjs artifacts");
const [baseline, current] = await Promise.all(paths.map((path) => import(pathToFileURL(path).href)));
if (typeof baseline.cn !== "function" || typeof current.cn !== "function") throw new TypeError("Both artifacts must export cn");
const prefixes = fixture.prefixes;
if (!Array.isArray(prefixes) || prefixes.length !== fixture.descriptorCount || new Set(prefixes).size !== prefixes.length || !prefixes.includes("icon")) throw new Error("Incomplete historical descriptor fixture");
const expectedCases = prefixes.length ** 2 * 4;
if (expectedCases !== fixture.pairCases) throw new Error("Historical pair count does not match the full descriptor matrix");

const outputs = createHash("sha256");
let checks = 0;
for (const earlier of prefixes) {
  for (const later of prefixes) {
    for (let importance = 0; importance < 4; importance++) {
      const input = `${earlier}:${earlier === "icon" ? "lucide-check" : "1"}${importance & 1 ? "!" : ""} ${later}:${later === "icon" ? "lucide-x" : "2"}${importance & 2 ? "!" : ""}`;
      let before;
      let after;
      try {
        before = baseline.cn(input);
        after = current.cn(input);
      } catch (error) {
        throw new Error(`Full pair evaluation threw for ${JSON.stringify(input)}: ${String(error)}`, { cause: error });
      }
      if (typeof before !== "string" || typeof after !== "string" || before !== after) throw new Error(`Full pair output mismatch: ${JSON.stringify({ input, baseline: before, current: after })}`);
      // Lengths make the stream unambiguous even for unusual raw token contents.
      outputs.update(`${input.length}:${input}${before.length}:${before}`);
      checks++;
    }
  }
}
if (checks !== expectedCases) throw new Error(`Incomplete full pair check: ${checks} / ${expectedCases}`);
const hash = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");
console.log(
  JSON.stringify({ status: "passed", baseline: fixture.baseline, descriptorCount: prefixes.length, checks, outputHash: outputs.digest("hex"), baselineBundleHash: hash(paths[0]), currentBundleHash: hash(paths[1]), runtime: process.versions.bun ? `Bun ${process.versions.bun}` : `Node ${process.versions.node}` }),
);
