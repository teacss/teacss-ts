import { afterAll, describe, expect, it } from "bun:test";
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { presetStandard } from "@teacss/preset-standard";
import { pluginTeacss } from "./index";

const root = mkdtempSync(join(tmpdir(), "teacss-bun-"));
// A component using TeaCSS classes, an entry that pulls in the virtual stylesheet
// and a hand-written `.css` with `@apply`.
writeFileSync(join(root, "App.tsx"), `export default () => <div class="p:4 bg-color:red-500" />;`);
writeFileSync(join(root, "styles.css"), `.btn { @apply p:4 m:2; }`);
writeFileSync(join(root, "entry.ts"), `import "virtual:teacss.css";\nimport "./styles.css";\n`);
mkdirSync(join(root, "storybook-static"));
writeFileSync(join(root, "storybook-static", "stale.tsx"), `<div class="d:grid" />;`);

afterAll(() => rmSync(root, { recursive: true, force: true }));

const cssFrom = async (out: Awaited<ReturnType<typeof Bun.build>>) => (await Promise.all(out.outputs.filter((o) => o.path.endsWith(".css")).map((o) => o.text()))).join("\n");

describe("@teacss/bun plugin", () => {
  it("generates utilities from scanned content via the virtual stylesheet", async () => {
    const out = await Bun.build({
      entrypoints: [join(root, "entry.ts")],
      root,
      plugins: [pluginTeacss({ presets: [presetStandard()] })],
    });
    expect(out.success).toBe(true);

    const css = await cssFrom(out);
    expect(css).toContain("padding"); // p:4 (from App.tsx)
    expect(css).toContain("background-color"); // bg-color:red-500 (from App.tsx)
  });

  it("inlines @apply in a .css file", async () => {
    const out = await Bun.build({
      entrypoints: [join(root, "entry.ts")],
      root,
      plugins: [pluginTeacss({ presets: [presetStandard()] })],
    });
    const css = await cssFrom(out);
    expect(css).not.toContain("@apply"); // styles.css `.btn { @apply … }` was expanded
    expect(css).toContain(".btn"); // the rule survives, with declarations inlined
  });

  it("ignores generated Storybook output during the default scan", async () => {
    const out = await Bun.build({
      entrypoints: [join(root, "entry.ts")],
      root,
      plugins: [pluginTeacss({ presets: [presetStandard()] })],
    });
    const css = await cssFrom(out);
    expect(css).not.toContain(".d\\:grid");
  });

  it("passes scanned file ids to custom extractors", async () => {
    const out = await Bun.build({
      entrypoints: [join(root, "entry.ts")],
      root,
      plugins: [
        pluginTeacss({
          presets: [presetStandard()],
          content: { filesystem: ["**/*.tsx"] },
          extractors: [
            {
              name: "id-extractor",
              extract({ id }) {
                return id?.endsWith("App.tsx") ? ["source:matched"] : [];
              },
            },
          ],
          rules: [["source:matched", { color: "red" }]],
        }),
      ],
    });

    const css = await cssFrom(out);
    expect(css.includes(".source\\:matched")).toEqual(true);
  });

  it("reports unreadable scanned files instead of treating them as empty", async () => {
    const source = join(root, "blocked.tea");
    writeFileSync(source, '<div class="p:4" />\n');
    chmodSync(source, 0);

    try {
      await expect(
        Bun.build({
          entrypoints: [join(root, "entry.ts")],
          root,
          plugins: [
            pluginTeacss({
              presets: [presetStandard()],
              content: { filesystem: ["blocked.tea"] },
            }),
          ],
        }),
      ).rejects.toThrow();
    } finally {
      chmodSync(source, 0o600);
      rmSync(source, { force: true });
    }
  });
});
