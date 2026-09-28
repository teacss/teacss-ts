// Test-only historical adapter. Run with Node against an isolated, built archive.
// Never infer pair verdicts from cn(), which also applies sequence finalizers.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const directory = resolve(process.argv[2]);
const destination = resolve(process.argv[3]);
const { pluginStandard } = await import(pathToFileURL(resolve(directory, "packages-presets/preset-standard/dist/merge.js")).href);
const { pluginIcon } = await import(pathToFileURL(resolve(directory, "packages-presets/preset-icons/dist/merge.js")).href);
const prefixes = new Set(Object.keys(pluginStandard.conflicts.overlaps));
const view = (prefix, important = false) => ({ raw: `${prefix}:${prefix === "icon" ? "lucide-x" : "1"}${important ? "!" : ""}`, body: `${prefix}:1`, prefix, value: prefix === "icon" ? "lucide-x" : "1", keyword: false, important, conditions: [] });
// Deliberately includes invalid finite lookalikes; only a baseline group claim
// adds a candidate, so widening/narrowing the new enumerator changes the hash.
for (const scope of ["g", "bg-g", "border-g", "mask-g", "mask-g-linear", "mask-g-radial", "mask-g-conic"]) {
  for (let stop = 0; stop <= 10; stop++) {
    for (const field of ["", "-color", "-position", "-angle"]) {
      const prefix = `${scope}-${stop}${field}`;
      if (pluginStandard.group(view(prefix)) != null) prefixes.add(prefix);
    }
  }
  for (const field of ["to", "angle", "from", "at", "pivot", "shape", "in"]) {
    const prefix = `${scope}-${field}`;
    if (pluginStandard.group(view(prefix)) != null) prefixes.add(prefix);
  }
}
for (const axis of ["x", "y", "t", "b", "l", "r"]) {
  for (let stop = 0; stop <= 10; stop++) {
    for (const field of ["color", "position", "angle"]) {
      const prefix = `mask-${axis}-${stop}-${field}`;
      if (pluginStandard.group(view(prefix)) != null) prefixes.add(prefix);
    }
  }
}
for (const prefix of ["space-x", "space-y", "space-a", "space-c", "space-x-reverse", "space-y-reverse", "space-inline-reverse", "space-block-reverse", "mask-g-linear", "mask-g-radial", "mask-g-conic", "bg-image", "mask-image", "mask-composite", "bg-g", "border-g", "mask-g"]) prefixes.add(prefix);
prefixes.add("icon");
const descriptors = [...prefixes].sort().map((prefix) => {
  const token = view(prefix);
  const grouped = pluginStandard.group(token);
  const atoms = grouped ?? pluginStandard.conflicts.overlaps[prefix] ?? pluginIcon.conflicts.overlaps[prefix];
  return { prefix, keyword: false, grouped: grouped != null, atoms: typeof atoms === "string" ? [atoms] : atoms, resolverKind: pluginStandard.resolveFamily(token) };
});
if (descriptors.some((entry) => !Array.isArray(entry.atoms))) throw new Error("Incomplete historical descriptor enumeration");
const matrix = new Uint8Array(descriptors.length * descriptors.length * 4);
let offset = 0;
for (const a of descriptors) {
  for (const b of descriptors) {
    const sameStatic = !a.grouped && !b.grouped && a.prefix === b.prefix;
    const candidate = sameStatic || a.atoms.some((atom) => b.atoms.includes(atom));
    const covers = sameStatic || (b.atoms.length >= a.atoms.length && a.atoms.every((atom) => b.atoms.includes(atom)));
    const earlierCoversLater = sameStatic || (a.atoms.length >= b.atoms.length && b.atoms.every((atom) => a.atoms.includes(atom)));
    for (const importantA of [false, true]) {
      for (const importantB of [false, true]) {
        const defaultDrop = importantA !== importantB ? (importantB ? (covers ? "earlier" : "none") : earlierCoversLater ? "later" : "none") : covers ? "earlier" : "none";
        const family = a.resolverKind != null && a.resolverKind === b.resolverKind;
        const verdict = !candidate ? "none" : family ? (pluginStandard.resolve(view(a.prefix, importantA), view(b.prefix, importantB), { covers, earlierCoversLater, defaultDrop }) ?? defaultDrop) : defaultDrop;
        matrix[offset++] = verdict === "earlier" ? 1 : verdict === "later" ? 2 : 0;
      }
    }
  }
}
const hash = (value) => createHash("sha256").update(value).digest("hex");
const sources = Object.fromEntries(
  ["packages-engine/classes/src/merge.ts", "packages-presets/preset-standard/src/merge.ts", "packages-presets/preset-standard/src/helpers/mappings.ts", "packages-presets/preset-icons/src/merge.ts", "packages-presets/preset-icons/src/syntax.ts"].map((path) => [path, hash(readFileSync(resolve(directory, path)))]),
);
const fixture = {
  baseline: "39a1d8d2cc8fec9971051a3fd06924d72f29d1e6",
  adapter: "scripts/lib/read-merge-policy-baseline.mjs",
  sources,
  descriptorCount: descriptors.length,
  prefixes: descriptors.map((entry) => entry.prefix),
  descriptorHash: hash(JSON.stringify(descriptors)),
  pairCases: matrix.length,
  pairMatrixHash: hash(matrix),
};
writeFileSync(destination, `${JSON.stringify(fixture, null, 2)}\n`);
console.log(JSON.stringify(fixture));
