import { afterEach, expect, it } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkSkillLinks } from "./check-skill-links.mjs";

const directories = [];
afterEach(() => {
  for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

function fixture(files) {
  const directory = mkdtempSync(join(tmpdir(), "teacss-skill-links-"));
  directories.push(directory);
  for (const [name, source] of Object.entries(files)) writeFileSync(join(directory, name), source);
  return directory;
}

it("rejects a removed heading even when its Markdown file still exists", () => {
  const directory = fixture({
    "index.mdx": "[Theme configuration](setup.md#role-palettes-and-mode-regions)\n[Missing](missing.md)\n",
    "setup.md": "# Setup\n\n## Global role palettes and color scheme\n",
  });
  expect(checkSkillLinks(directory)).toEqual(["index.mdx: setup.md#role-palettes-and-mode-regions (missing heading)", "index.mdx: missing.md (missing file)"]);
});

it("resolves local, encoded and repeated heading anchors while ignoring fenced examples", () => {
  const directory = fixture({
    "index.mdx": "# Local heading\n[Local](#local-heading)\n[Setup](setup.md#using-cn)\n[Repeat](setup.md#using-cn-1)\n[Unicode](setup.md#%E9%85%8D%E7%BD%AE)\n```md\n[Example](absent.md#example)\n```\n",
    "setup.md": "# Using `cn`\n## Using `cn`\n## 配置\n",
  });
  expect(checkSkillLinks(directory)).toEqual([]);
});

it("rejects anchors from code samples and links outside the published Skills", () => {
  const directory = fixture({
    "index.mdx": "[Code heading](setup.md#example)\n[Escape](../README.md)\n[Encoding](setup.md#%ZZ)\n",
    "setup.md": "# Setup\n~~~md\n## Example\n~~~\n",
  });
  expect(checkSkillLinks(directory)).toEqual(["index.mdx: setup.md#example (missing heading)", "index.mdx: ../README.md (outside Skills)", "index.mdx: setup.md#%ZZ (invalid URL encoding)"]);
});
