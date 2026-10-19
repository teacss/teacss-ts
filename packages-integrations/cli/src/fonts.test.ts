import { expect, test } from "bun:test";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { build } from "./index";

for (const splitCss of [true, "multi", "single"] as const)
  test(`CLI materializes fonts for ${splitCss} output`, async () => {
    await mkdir(join(import.meta.dir, ".tmp"), { recursive: true });
    const root = await mkdtemp(join(import.meta.dir, ".tmp/fonts-"));
    try {
      await writeFile(join(root, "index.css"), '@presets "standard"; @source "./page.html"; @teacss;');
      await writeFile(join(root, "page.html"), '<p class="font-family:sans">Hello</p>');
      await writeFile(join(root, "authored.css"), ".example{@apply font-family:mono;}");
      await build({ cwd: root, config: join(root, "index.css"), patterns: ["*.html", "authored.css"], outFile: "nested/output.css", splitCss });
      const files = (await readdir(root, { recursive: true })).filter((file) => file.endsWith(".css") && file !== "index.css" && file !== "authored.css");
      expect(files.length).toBeGreaterThan(0);
      let total = 0;
      for (const file of files) {
        const css = await readFile(join(root, file), "utf8");
        expect(css).not.toContain("data:font/woff2");
        const urls = [...css.matchAll(/url\("([^"\n]+\.woff2)"\)/g)].map((match) => match[1]);
        total += urls.length;
        for (const url of urls) expect((await readFile(resolve(root, dirname(file), url))).toString("ascii", 0, 4)).toBe("wOF2");
      }
      expect(total).toBeGreaterThanOrEqual(4);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
