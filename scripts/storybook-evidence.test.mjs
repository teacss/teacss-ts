import { afterEach, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { storybookSourceHash } from "./storybook-evidence.mjs";

const roots = [];
const inputs = [
  "stories/example.tsx",
  ".storybook/preview.tsx",
  "packages-engine/core/src/index.ts",
  "packages-presets/preset-standard/src/index.ts",
  "packages-presets/preset-official/src/index.ts",
  "packages-integrations/storybooks/src/index.ts",
  "scripts/check-storybook-browser.mjs",
  "scripts/storybook-dense-checks.mjs",
  "index.css",
  "vite.config.ts",
  "package.json",
  "bun.lock",
  "tsconfig.json",
  "nx.json",
  "bunfig.toml",
  "biome.json",
  ".gitignore",
];
function write(root, path, content) {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), content);
}
function fixture(paths = inputs) {
  const root = mkdtempSync(join(tmpdir(), "storybook-evidence-"));
  roots.push(root);
  for (const path of paths) write(root, path, path);
  return root;
}
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

it("invalidates each effectful input, including assets and workspace manifests", () => {
  const root = fixture();
  for (const path of [...inputs, "stories/assets/font.woff2", "packages-engine/core/package.json"]) {
    const before = storybookSourceHash(root);
    write(root, path, Buffer.from([0, 255, 1]));
    expect(storybookSourceHash(root), path).not.toEqual(before);
  }
});

it("hashes sorted relative paths and bytes across additions, removals, and renames", () => {
  const root = fixture();
  const second = fixture([...inputs].reverse());
  const original = storybookSourceHash(root);
  expect(storybookSourceHash(second)).toEqual(original);
  write(root, "scripts/new-check.mjs", "new check");
  const added = storybookSourceHash(root);
  expect(added).not.toEqual(original);
  renameSync(join(root, "scripts/new-check.mjs"), join(root, "scripts/renamed-check.mjs"));
  expect(storybookSourceHash(root)).not.toEqual(added);
  rmSync(join(root, "scripts/renamed-check.mjs"));
  expect(storybookSourceHash(root)).toEqual(original);
});

it("excludes evidence outputs, compiled files, caches, tests, and documentation", () => {
  const root = fixture();
  const original = storybookSourceHash(root);
  for (const path of [
    ".storybook/acceptance.json",
    ".storybook/coverage.generated.json",
    "stories/.cache/data.json",
    "packages-engine/core/dist/index.js",
    "packages-engine/core/build/index.js",
    "packages-engine/core/node_modules/dep/index.js",
    "packages-engine/core/tests/fixture.ts",
    "scripts/example.test.mjs",
    "stories/example.test.tsx",
    "packages-engine/core/README.md",
  ])
    write(root, path, "excluded");
  expect(storybookSourceHash(root)).toEqual(original);
  write(root, "stories/acceptance.json", "runtime input with a similar name");
  expect(storybookSourceHash(root)).not.toEqual(original);
});

it("rejects missing required inputs and empty source regions", () => {
  const root = fixture();
  rmSync(join(root, "index.css"));
  expect(() => storybookSourceHash(root)).toThrow("index.css");
  write(root, "index.css", "index.css");
  rmSync(join(root, "stories/example.tsx"));
  expect(() => storybookSourceHash(root)).toThrow("stories");
});
