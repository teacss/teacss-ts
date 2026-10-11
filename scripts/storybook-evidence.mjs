import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const regions = ["stories", ".storybook", "packages-engine", "packages-presets", "packages-integrations", "scripts"];
const requiredFiles = ["index.css", "vite.config.ts", "package.json", "bun.lock", "tsconfig.json", "nx.json", "bunfig.toml", "biome.json", ".gitignore"];
const excludedDirectories = new Set(["node_modules", "dist", "build", ".cache", ".nx", "tests", "__tests__", "coverage", "test-results", "playwright-report"]);
const evidenceOutputs = new Set([".storybook/acceptance.json", ".storybook/coverage.generated.json"]);

function files(root, directory) {
  return readdirSync(join(root, directory), { withFileTypes: true }).flatMap((entry) => {
    const path = `${directory}/${entry.name}`;
    if (entry.isDirectory()) return excludedDirectories.has(entry.name) ? [] : files(root, path);
    if (!entry.isFile() || /\.(?:test|spec)\.[^.]+$|\.md$/.test(entry.name) || evidenceOutputs.has(path)) return [];
    return [path];
  });
}

export function storybookSourceHash(root = ".") {
  const paths = [...requiredFiles];
  for (const region of regions) {
    const inputs = files(root, region);
    if (!inputs.length) throw new Error(`Storybook source region is empty: ${region}`);
    paths.push(...inputs);
  }
  const hash = createHash("sha256");
  for (const path of paths.sort()) {
    const bytes = readFileSync(join(root, path));
    hash.update(`${Buffer.byteLength(path)}:${path}${bytes.length}:`);
    hash.update(bytes);
  }
  return hash.digest("hex");
}
