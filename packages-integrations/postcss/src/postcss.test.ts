import { afterEach, expect, it } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { presetStandard } from "@teacss/preset-standard";
import postcss from "postcss";
import teacss from "./index";

const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

// Inline config (object, not a file) so the test needs no on-disk teacss.config.
// `filesystem: []` keeps it hermetic — classes come only from `content.inline`
// (and the CSS input itself), never from scanning the repo.
function run(css: string) {
  return postcss([
    teacss({
      configOrPath: { presets: [presetStandard()], content: { inline: ["bg-color:red-500"], filesystem: [] } } as any,
    }),
  ]).process(css, { from: "input.css" });
}

it("injects generated utilities at the @teacss at-rule", async () => {
  const result = await run("a{color:red}\n@teacss;");

  expect(result.css).toContain("background-color"); // bg-color:red-500 from content.inline
  expect(result.css).not.toContain("@teacss");
  expect(result.css).toContain("color:red"); // original CSS preserved
});

it("expands @apply inside a rule", async () => {
  const result = await run(".btn{ @apply p:4 bg-color:red-500; }");

  expect(result.css).toContain("padding:");
  expect(result.css).toContain("background-color:");
  expect(result.css).not.toContain("@apply");
});

it("scans the filesystem for utilities and injects them at @teacss", async () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-postcss-"));
  dirs.push(dir);
  // A source file (not content.inline) that the plugin must discover via its glob.
  writeFileSync(join(dir, "index.html"), '<div class="p:8"></div>\n');

  const result = await postcss([teacss({ cwd: dir, configOrPath: { presets: [presetStandard()] } as any })]).process("a{color:red}\n@teacss;", { from: join(dir, "input.css") });

  expect(result.css).toContain("padding"); // p:8 from the scanned index.html
  expect(result.css).not.toContain("@teacss");
});
