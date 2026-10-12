import { afterEach, describe, expect, it, jest, spyOn } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createGenerator, type PreflightContext } from "@teacss/core";
import { transformDirectives } from "@teacss/directives";
import presetIcons from "@teacss/preset-icons";
import { presetStandard } from "@teacss/preset-standard";
import { consola } from "consola";
import MagicString from "magic-string";
import postcss from "postcss";
import { captureLogs } from "../../../scripts/test-logs";
import { parseApply as parsePostcssApply } from "./apply";
import { createPlugin } from "./esm";
import defaultPluginTeacss, { pluginTeacss } from "./index";
import type { TeacssPostcssPluginOptions } from "./types";

const dirs: string[] = [];
const ICON_SVG = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 4h16v16H4z"/></svg>';
const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });
type PostcssDirectiveMap = NonNullable<TeacssPostcssPluginOptions["directiveMap"]>;
// @ts-expect-error theme() is a declaration-value function, not a PostCSS at-rule directive.
const directiveMapCannotRenameThemeFunction: PostcssDirectiveMap = { theme: "theme" };
void directiveMapCannotRenameThemeFunction;

afterEach(() => {
  jest.restoreAllMocks();
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function repoTempDir(prefix: string) {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const dir = mkdtempSync(join(base, prefix));
  dirs.push(dir);
  return dir;
}

// Inline config (object, not a file) so the test needs no on-disk teacss.config.
// `filesystem: []` keeps it hermetic — classes come only from `content.inline`
// (and the CSS input itself), never from scanning the repo.
function run(css: string) {
  return postcss([
    pluginTeacss({
      configOrPath: { presets: [presetStandard()], content: { inline: ["bg-color:red-500"], filesystem: [] } } as any,
    }),
  ]).process(css, { from: "input.css" });
}

it("exposes the plugin factory as the default export for string-form configs", () => {
  // Runners that serialize the PostCSS config (Next.js workers) load the
  // package by name and call its default export.
  expect(defaultPluginTeacss).toEqual(pluginTeacss);
  expect(pluginTeacss.postcss).toEqual(true);
});

it("injects generated utilities at the @teacss at-rule", async () => {
  const result = await run("a{color:red}\n@teacss;");

  expect(result.css).toContain("background-color"); // bg-color:red-500 from content.inline
  expect(result.css).not.toContain("@teacss");
  expect(result.css).toContain("color:red"); // original CSS preserved
});

it("consumes focused configuration and emits the site focus binding", async () => {
  const dir = repoTempDir("postcss-focused-");
  const entry = '@presets "standard"; @custom focused "blue"; @safelist "outline-color:focused-900"; @teacss;';
  writeFileSync(join(dir, "index.css"), entry);
  const result = await postcss([pluginTeacss({ cwd: dir, configOrPath: dir })]).process(entry, { from: join(dir, "index.css") });
  expect(result.css).not.toContain("@custom");
  expect(result.css).toContain("--color-focused-900:var(--color-blue-900)");
  expect(result.css).not.toContain("--color-focused-900:var(--color-neutral-900)");
});

it("accumulates emitted layers across multiple @teacss at-rules", async () => {
  const result = await postcss([
    pluginTeacss({
      configOrPath: {
        rules: [
          ["alpha:token", { color: "red" }, { layer: "alpha" }],
          ["beta:token", { color: "blue" }, { layer: "beta" }],
        ],
        content: { inline: ["alpha:token beta:token"], filesystem: [] },
      } as any,
    }),
  ]).process("@teacss alpha;\n@teacss beta;\n@teacss;", { from: "input.css" });

  expect(result.css).toEqual("/* layer: alpha */\n.alpha\\:token{color:red;}\n/* layer: beta */\n.beta\\:token{color:blue;}");
});

it("does not repeat layers across bare @teacss at-rules", async () => {
  const result = await postcss([
    pluginTeacss({
      configOrPath: {
        rules: [
          ["alpha:token", { color: "red" }, { layer: "alpha" }],
          ["beta:token", { color: "blue" }, { layer: "beta" }],
        ],
        content: { inline: ["alpha:token beta:token"], filesystem: [] },
      } as any,
    }),
  ]).process("@teacss;\n@teacss;", { from: "input.css" });

  expect(result.css.match(/\.alpha\\:token\{/g)?.length).toEqual(1);
  expect(result.css.match(/\.beta\\:token\{/g)?.length).toEqual(1);
});

it("does not repeat layers after @teacss all", async () => {
  const result = await postcss([
    pluginTeacss({
      configOrPath: {
        rules: [
          ["alpha:token", { color: "red" }, { layer: "alpha" }],
          ["beta:token", { color: "blue" }, { layer: "beta" }],
        ],
        content: { inline: ["alpha:token beta:token"], filesystem: [] },
      } as any,
    }),
  ]).process("@teacss all;\n@teacss;", { from: "input.css" });

  expect(result.css.match(/\.alpha\\:token\{/g)?.length).toEqual(1);
  expect(result.css.match(/\.beta\\:token\{/g)?.length).toEqual(1);
});

it("emits only the remaining layer after a negated @teacss rule", async () => {
  const result = await postcss([
    pluginTeacss({
      configOrPath: {
        rules: [
          ["alpha:token", { color: "red" }, { layer: "alpha" }],
          ["beta:token", { color: "blue" }, { layer: "beta" }],
        ],
        content: { inline: ["alpha:token beta:token"], filesystem: [] },
      } as any,
    }),
  ]).process("@teacss !alpha;\n@teacss;", { from: "input.css" });

  expect(result.css.match(/\.alpha\\:token\{/g)?.length).toEqual(1);
  expect(result.css.match(/\.beta\\:token\{/g)?.length).toEqual(1);
});

it("does not repeat an explicitly emitted layer", async () => {
  const result = await postcss([
    pluginTeacss({
      configOrPath: {
        rules: [
          ["alpha:token", { color: "red" }, { layer: "alpha" }],
          ["beta:token", { color: "blue" }, { layer: "beta" }],
        ],
        content: { inline: ["alpha:token beta:token"], filesystem: [] },
      } as any,
    }),
  ]).process("@teacss alpha;\n@teacss alpha;\n@teacss;", { from: "input.css" });

  expect(result.css.match(/\.alpha\\:token\{/g)?.length).toEqual(1);
  expect(result.css.match(/\.beta\\:token\{/g)?.length).toEqual(1);
});

it("strips consumed entry directives from the output stylesheet", async () => {
  const result = await run(`@presets "standard";\n@source "./src/**/*.tsx";\n@shortcut popup-surface "p:1";\n@safelist "p:2@hover";\n@custom { --color-brand-500: #0f766e; }\n@custom dark { --color-brand-500: #2dd4bf; }\n@media (min-width: 640px) { .keep { color: red } }\n@teacss;`);

  expect(result.css).not.toContain("@presets");
  expect(result.css).not.toContain("@source");
  expect(result.css).not.toContain("@shortcut");
  expect(result.css).not.toContain("@safelist");
  expect(result.css).not.toContain("@custom");
  expect(result.css).toContain("@media (min-width: 640px)"); // ordinary CSS kept in place
  expect(result.css).toContain(".keep");
});

it("registers @shortcut from a file the entry @imports and strips it from that file's own output", async () => {
  const dir = repoTempDir("postcss-import-shortcut-");
  const from = join(dir, "generated.css");
  writeFileSync(join(dir, "shortcuts.css"), '@shortcut card-surface "p:4 rd:2x";\n.plain { color: red }\n');
  writeFileSync(join(dir, "index.css"), '@presets "@teacss/preset-standard";\n@import "./shortcuts.css";\n@safelist "card-surface";\n@teacss;\n');
  const processor = postcss([pluginTeacss({ cwd: dir, configOrPath: dir })]);

  const generated = await processor.process("@teacss;", { from });
  expect(generated.css).toContain(".card-surface");
  expect(generated.css).toContain("padding");

  const imported = await processor.process('@shortcut card-surface "p:4 rd:2x";\n.plain { color: red }\n', { from: join(dir, "shortcuts.css") });
  expect(imported.css).not.toContain("@shortcut");
  expect(imported.css).toContain(".plain { color: red }");
});

it("generates safelisted tokens from a discovered CSS entry without any scanned source", async () => {
  const dir = repoTempDir("postcss-safelist-");
  const from = join(dir, "generated.css");
  writeFileSync(join(dir, "index.css"), '@presets "@teacss/preset-standard";\n@safelist "p:8@hover {m:2;text-color:red-500}@md";\n@teacss;\n');

  const result = await postcss([pluginTeacss({ cwd: dir, configOrPath: dir })]).process("@teacss;", { from });

  expect(result.css).toContain(".p\\:8\\@hover:hover");
  expect(result.css).toContain(".m\\:2\\@md");
  expect(result.css).toContain(".text-color\\:red-500\\@md");
  expect(result.css).not.toContain("@safelist");
});

it("processes directives when PostCSS does not provide a source file", async () => {
  const result = await postcss([
    pluginTeacss({
      configOrPath: { presets: [presetStandard()], content: { inline: ["p:4"], filesystem: [] } } as any,
    }),
  ]).process("@teacss;", { from: undefined });

  expect(result.css).toContain("padding");
  expect(result.css).not.toContain("@teacss");
});

it("runs preflights once with inline tokens in source order", async () => {
  let preflightCalls = 0;
  let generatedBodies: string[] = [];
  const orderedPreset = {
    name: "ordered-inline-test",
    preflights: [
      {
        getCSS: ({ generated }: PreflightContext) => {
          preflightCalls++;
          generatedBodies = generated?.map((item) => item[2]) ?? [];
          return "";
        },
      },
    ],
    rules: [
      [
        /^test:slow$/,
        async () => {
          await new Promise((resolve) => setTimeout(resolve, 20));
          return { color: "red" };
        },
      ],
      [/^test:fast$/, () => ({ color: "blue" })],
    ],
  };

  await postcss([
    pluginTeacss({
      configOrPath: { presets: [orderedPreset], content: { inline: ["test:slow", "test:fast"], filesystem: [] } } as any,
    }),
  ]).process("@teacss;", { from: "input.css" });

  expect(preflightCalls).toEqual(1);
  expect(generatedBodies).toEqual(["color:red;", "color:blue;"]);
});

it("preserves whitespace inside an arbitrary @apply value", async () => {
  const result = await run('.btn{ @apply content:["hello world"]; }');

  expect(result.css.includes('content:"hello world";')).toEqual(true);
  expect(result.css.includes("@apply")).toEqual(false);
});

it("preserves literal escapes inside an arbitrary @apply value", async () => {
  const result = await run(String.raw`.btn{ @apply content:[a\_b]; }`);

  expect(result.css.includes("content:a_b;")).toEqual(true);
  expect(result.css.includes("@apply")).toEqual(false);
});

it("throws on an unresolved @apply token", async () => {
  await expect(run(".btn{ @apply p:4 not-a-real-token:x; }").async()).rejects.toThrow(/@apply: no rule matched "not-a-real-token:x"/);
});

it("preserves source order when conditioned @apply tokens resolve out of order", async () => {
  const delayedPreset = {
    name: "delayed-apply-test",
    rules: [
      [/^test:fast$/, () => ({ color: "red" })],
      [
        /^test:slow$/,
        async () => {
          await new Promise((resolve) => setTimeout(resolve, 20));
          return { color: "blue" };
        },
      ],
    ],
  };
  const result = await postcss([
    pluginTeacss({
      configOrPath: { presets: [presetStandard(), delayedPreset], content: { filesystem: [] } } as any,
    }),
  ]).process(".btn{@apply test:fast@hover;@apply test:slow@hover;}", { from: "input.css" });

  expect(result.css.indexOf("color:red")).toBeLessThan(result.css.indexOf("color:blue"));
});

it("parses a shared @apply selector without serializing the host rule", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const root = postcss.parse(".btn{@apply p:4@hover;@apply m:2@hover;}");
  const hostRule = root.first!;
  const stringify = hostRule.toString.bind(hostRule);
  let hostSerializations = 0;
  hostRule.toString = () => {
    hostSerializations++;
    return stringify();
  };

  await parsePostcssApply(root, generator, "apply");

  expect(hostSerializations).toEqual(0);
  expect(root.toString()).toContain(".btn:hover");
});

it("rewrites @screen from the standard singular theme.breakpoint map", async () => {
  const result = await run(".a{ @screen md { color: red; } }");

  expect(result.css).toContain("@media (min-width: 1024px)");
  expect(result.css).not.toContain("@screen");
});

it("resolves theme() fallback arguments in declaration values", async () => {
  const result = await postcss([
    pluginTeacss({
      configOrPath: { theme: { colors: { brand: "#abcdef" } }, content: { filesystem: [] } } as any,
    }),
  ]).process('.x{ color: theme("colors.missing", red); border-color: theme("colors.brand"); }', { from: "input.css" });

  expect(result.css).toContain("color: red");
  expect(result.css).toContain("border-color: #abcdef");
  expect(result.css).not.toContain("theme(");
});

it("does not run whole-project generation for declaration-only directives", async () => {
  let preflightCalls = 0;
  const result = await postcss([
    pluginTeacss({
      configOrPath: {
        presets: [
          {
            name: "declaration-only-test",
            preflights: [
              {
                getCSS: () => {
                  preflightCalls++;
                  return "";
                },
              },
            ],
          },
        ],
        theme: { colors: { brand: "#abcdef" } },
        content: { filesystem: [] },
      } as any,
    }),
  ]).process('.x{color:theme("colors.brand")}', { from: "input.css" });

  expect(result.css).toEqual(".x{color:#abcdef}");
  expect(preflightCalls).toEqual(0);
});

it("keeps theme() as a function when at-rule directive names are customized", async () => {
  const result = await postcss([
    pluginTeacss({
      configOrPath: { theme: { colors: { brand: "#abcdef" } }, content: { filesystem: [] } } as any,
      directiveMap: { apply: "use", screen: "media", teacss: "utilities" },
    }),
  ]).process('.x{ color: theme("colors.brand"); }', { from: "input.css" });

  expect(result.css).toContain("color: #abcdef");
  expect(result.css).not.toContain("theme(");
});

it("resolves icon() functions from preset-icons collections", async () => {
  const result = await postcss([
    pluginTeacss({
      configOrPath: { presets: [presetIcons({ collections: { test: { tea: ICON_SVG } } })], content: { filesystem: [] } } as any,
    }),
  ]).process('.x{ background-image: icon("test-tea", "red"); }', { from: "input.css" });

  expect(result.css).toContain("data:image/svg+xml");
  expect(result.css.toLowerCase()).toContain("red");
  expect(result.css).not.toContain("icon(");
});

it("resolves icon() functions from the bundled lucide data without configuration", async () => {
  const result = await postcss([
    pluginTeacss({
      configOrPath: { presets: [presetIcons()], content: { filesystem: [] } } as any,
    }),
  ]).process('.x{ background-image: icon("lucide-house"); }', { from: "input.css" });

  expect(result.css).toContain("data:image/svg+xml");
  expect(result.css).not.toContain("icon(");
});

it("detects target syntax from the PostCSS tree without serializing the whole stylesheet", async () => {
  const root = postcss.parse('.x{color:theme("colors.brand")}');
  const stringify = root.toString.bind(root);
  let wholeStylesheetSerializations = 0;
  root.toString = () => {
    wholeStylesheetSerializations++;
    return stringify();
  };
  const plugin = createPlugin({
    configOrPath: { theme: { colors: { brand: "#abcdef" } }, content: { filesystem: [] } },
  });
  const result = { opts: { from: "input.css" }, messages: [] } as unknown as Parameters<typeof plugin>[1];

  await plugin(root, result);

  expect(stringify()).toEqual(".x{color:#abcdef}");
  expect(wholeStylesheetSerializations).toEqual(0);
});

it("drops cached target state when a file no longer contains TeaCSS syntax", async () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-postcss-cache-"));
  dirs.push(dir);
  const file = join(dir, "input.css");
  writeFileSync(file, ".x{}\n");
  const processor = postcss([
    pluginTeacss({
      cwd: dir,
      configOrPath: { theme: { colors: { brand: "#abcdef" } }, content: { filesystem: [] } } as any,
    }),
  ]);

  const first = await processor.process(".x{ color: theme('colors.brand'); }", { from: file });
  expect(first.css).toContain("#abcdef");
  expect(first.messages.some((message) => message.type === "dependency")).toBe(true);

  const commentOnly = await processor.process("/* theme('colors.brand') */\n.x{ color: red; }", { from: file });
  expect(commentOnly.css).toBe("/* theme('colors.brand') */\n.x{ color: red; }");
  expect(commentOnly.messages.some((message) => message.type === "dependency")).toBe(false);

  const second = await processor.process(".x{ color: red; }", { from: file });
  expect(second.css).toBe(".x{ color: red; }");
  expect(second.messages.some((message) => message.type === "dependency")).toBe(false);
});

it("drops utilities from source files that disappear between entry builds", async () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-postcss-delete-"));
  dirs.push(dir);
  const source = join(dir, "content.html");
  writeFileSync(source, '<div class="p:8"></div>\n');
  const processor = postcss([
    pluginTeacss({
      cwd: dir,
      configOrPath: { presets: [presetStandard()], content: { filesystem: ["*.html"] } } as any,
    }),
  ]);

  const first = await processor.process("@teacss;", { from: join(dir, "input.css") });
  expect(first.css).toContain(".p\\:8");

  rmSync(source);
  const second = await processor.process("@teacss;", { from: join(dir, "input.css") });
  expect(second.css).not.toContain(".p\\:8");
});

it("tolerates a source file deleted after globbing but before reading", async () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-postcss-delete-race-"));
  dirs.push(dir);
  const source = join(dir, "content.html");
  writeFileSync(source, '<div class="p:8"></div>\n');

  const result = await postcss([
    pluginTeacss({
      cwd: dir,
      configOrPath: {
        presets: [presetStandard()],
        content: {
          filesystem: ["*.html"],
          inline: [
            () => {
              rmSync(source);
              return "";
            },
          ],
        },
      } as any,
    }),
  ]).process("@teacss;", { from: join(dir, "input.css") });

  expect(result.css).not.toContain(".p\\:8");
});

it("rescans a changed source file with an older timestamp", async () => {
  const dir = repoTempDir("postcss-source-replace-");
  const source = join(dir, "content.html");
  writeFileSync(source, '<div class="p:8"></div>\n');
  const processor = postcss([
    pluginTeacss({
      cwd: dir,
      configOrPath: { presets: [presetStandard()], content: { filesystem: ["*.html"] } } as any,
    }),
  ]);

  const first = await processor.process("@teacss;", { from: join(dir, "input.css") });
  expect(first.css).toContain(".p\\:8");

  const initialMtime = statSync(source).mtimeMs;
  writeFileSync(source, '<div class="m:4"></div>\n');
  const olderTime = (initialMtime - 1000) / 1000;
  utimesSync(source, olderTime, olderTime);

  const second = await processor.process("@teacss;", { from: join(dir, "input.css") });
  expect(second.css).toContain(".m\\:4");
  expect(second.css).not.toContain(".p\\:8");
});

it("isolates utility collection across concurrent transforms", async () => {
  const processor = postcss([
    pluginTeacss({
      configOrPath: { presets: [presetStandard()], content: { inline: ["p:4"], filesystem: [] } } as any,
    }),
  ]);

  const outputs = await Promise.all(Array.from({ length: 8 }, (_, index) => processor.process("@teacss;", { from: `input-${index}.css` })));
  expect(outputs.every((result) => result.css.includes(".p\\:4"))).toEqual(true);
});

it("does not let a concurrent non-entry transform pollute entry utility scans", async () => {
  const dir = repoTempDir("postcss-non-entry-scan-");
  const entry = join(dir, "entry.css");
  const source = join(dir, "content.html");
  const nonEntry = join(dir, "component.css");
  const nonEntryCss = '.component{color:theme("colors.brand");@apply leaked:token;@screen md{display:block}}';
  writeFileSync(source, '<div class="source:token"></div>\n');
  writeFileSync(nonEntry, nonEntryCss);

  let signalEntryScan!: () => void;
  let releaseEntryScan!: () => void;
  const entryScanStarted = new Promise<void>((resolve) => {
    signalEntryScan = resolve;
  });
  const entryScanReleased = new Promise<void>((resolve) => {
    releaseEntryScan = resolve;
  });
  const processor = postcss([
    pluginTeacss({
      cwd: dir,
      configOrPath: {
        extractorDefault: false,
        extractors: [
          {
            name: "controlled-concurrent-scan",
            async extract({ id }: { id?: string }) {
              if (id === source) {
                signalEntryScan();
                await entryScanReleased;
                return ["source:token"];
              }
              if (id === nonEntry) return ["leaked:token"];
              return [];
            },
          },
        ],
        rules: [
          ["source:token", { margin: "1rem" }],
          ["leaked:token", { padding: "1rem" }],
        ],
        theme: {
          colors: { brand: "#abcdef" },
          breakpoint: { md: "48rem" },
        },
        content: { filesystem: ["content.html"] },
      } as any,
    }),
  ]);

  const entryResultPromise = processor.process("@teacss;", { from: entry }).async();
  await entryScanStarted;
  const nonEntryResultPromise = processor.process(nonEntryCss, { from: nonEntry }).async();
  const [entryResult, nonEntryResult] = await Promise.all([entryResultPromise, nonEntryResultPromise.finally(releaseEntryScan)]);

  expect(nonEntryResult.css.includes("padding:1rem")).toEqual(true);
  expect(nonEntryResult.css.includes("color:#abcdef")).toEqual(true);
  expect(nonEntryResult.css.includes("@media (min-width: 48rem)")).toEqual(true);
  expect(nonEntryResult.css.includes("@apply")).toEqual(false);
  expect(nonEntryResult.css.includes("theme(")).toEqual(false);
  expect(nonEntryResult.css.includes("@screen")).toEqual(false);
  expect(nonEntryResult.messages.some((message) => message.type === "dir-dependency")).toEqual(false);
  expect(entryResult.css.includes(".source\\:token")).toEqual(true);
  expect(entryResult.css.includes(".leaked\\:token")).toEqual(false);
});

it("does not let an older entry scan restore a source pruned by a newer scan", async () => {
  const dir = repoTempDir("postcss-entry-scan-race-");
  const entry = join(dir, "entry.css");
  const source = join(dir, "content.html");
  writeFileSync(source, '<div class="stale:token"></div>\n');

  let signalOlderScan!: () => void;
  let releaseOlderScan!: () => void;
  let signalNewerPrune!: () => void;
  let releaseNewerPrune!: () => void;
  const olderScanStarted = new Promise<void>((resolve) => {
    signalOlderScan = resolve;
  });
  const olderScanReleased = new Promise<void>((resolve) => {
    releaseOlderScan = resolve;
  });
  const newerPruneFinished = new Promise<void>((resolve) => {
    signalNewerPrune = resolve;
  });
  const newerPruneReleased = new Promise<void>((resolve) => {
    releaseNewerPrune = resolve;
  });
  let inlineCalls = 0;
  const processor = postcss([
    pluginTeacss({
      cwd: dir,
      configOrPath: {
        extractorDefault: false,
        extractors: [
          {
            name: "controlled-entry-scan",
            async extract({ id }: { id?: string }) {
              if (id !== source) return [];
              signalOlderScan();
              await olderScanReleased;
              return ["stale:token"];
            },
          },
        ],
        rules: [["stale:token", { color: "red" }]],
        content: {
          filesystem: ["*.html"],
          inline: [
            async () => {
              inlineCalls++;
              if (inlineCalls === 2) {
                signalNewerPrune();
                await newerPruneReleased;
              }
              return "";
            },
          ],
        },
      } as any,
    }),
  ]);

  const olderResultPromise = processor.process("@teacss;", { from: entry }).async();
  await olderScanStarted;
  rmSync(source);
  const newerResultPromise = processor.process("@teacss;", { from: entry }).async();

  try {
    await newerPruneFinished;
    releaseOlderScan();
    await olderResultPromise;
    releaseNewerPrune();

    const newerResult = await newerResultPromise;
    expect(newerResult.css.includes(".stale\\:token")).toEqual(false);
  } finally {
    releaseOlderScan();
    releaseNewerPrune();
    await Promise.allSettled([olderResultPromise, newerResultPromise]);
  }
});

it("scans the filesystem for utilities and injects them at @teacss", async () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-postcss-"));
  dirs.push(dir);
  // A source file (not content.inline) that the plugin must discover via its glob.
  writeFileSync(join(dir, "index.html"), '<div class="p:8"></div>\n');

  const result = await postcss([pluginTeacss({ cwd: dir, configOrPath: { presets: [presetStandard()] } as any })]).process("a{color:red}\n@teacss;", { from: join(dir, "input.css") });

  expect(result.css).toContain("padding"); // p:8 from the scanned index.html
  expect(result.css).not.toContain("@teacss");
});

it("registers directory dependencies for filesystem include globs", async () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-postcss-directory-dependency-"));
  dirs.push(dir);
  mkdirSync(join(dir, "src"), { recursive: true });

  const result = await postcss([
    pluginTeacss({
      cwd: dir,
      configOrPath: {
        presets: [presetStandard()],
        content: { filesystem: ["src/**/*.html", "!src/**/*.stories.html"] },
      } as any,
    }),
  ]).process("@teacss;", { from: join(dir, "input.css") });

  expect(result.messages.find((message) => message.type === "dir-dependency" && message.glob === "**/*.html")).toEqual({
    type: "dir-dependency",
    plugin: "teacss",
    dir: join(dir, "src"),
    glob: "**/*.html",
    parent: join(dir, "input.css"),
  });
  expect(result.messages.some((message: any) => message.type === "dir-dependency" && message.glob?.includes("stories"))).toEqual(false);
});

it("resolves nested-entry sources and directory dependencies from the CSS entry", async () => {
  const dir = repoTempDir("postcss-nested-entry-source-");
  const entryDir = join(dir, "src");
  const contentDir = join(entryDir, "content");
  const from = join(dir, "generated.css");
  mkdirSync(contentDir, { recursive: true });
  writeFileSync(join(entryDir, "index.css"), '@presets "@teacss/preset-standard";\n@source "./content/**/*.html";\n@teacss;\n');
  writeFileSync(join(contentDir, "page.html"), '<div class="p:8"></div>\n');

  const result = await postcss([pluginTeacss({ cwd: dir, configOrPath: dir })]).process("@teacss;", { from });

  expect(result.css).toContain(".p\\:8");
  expect(result.messages.find((message) => message.type === "dir-dependency" && message.glob === "**/*.html")).toEqual({
    type: "dir-dependency",
    plugin: "teacss",
    dir: contentDir,
    glob: "**/*.html",
    parent: from,
  });
});

it("strips query and hash suffixes from dependency parents", async () => {
  const dir = repoTempDir("postcss-from-suffix-");
  const from = join(dir, "input.css");
  const processor = postcss([
    pluginTeacss({
      cwd: dir,
      configOrPath: { presets: [presetStandard()], content: { filesystem: ["*.html"] } } as any,
    }),
  ]);

  const queryResult = await processor.process("@teacss;", { from: `${from}?query#fragment` });
  expect(queryResult.messages.find((message) => message.type === "dir-dependency")).toEqual({
    type: "dir-dependency",
    plugin: "teacss",
    dir,
    glob: "*.html",
    parent: from,
  });

  const hashResult = await processor.process("@teacss;", { from: `${from}#fragment?query` });
  expect(hashResult.messages.find((message) => message.type === "dir-dependency")).toEqual({
    type: "dir-dependency",
    plugin: "teacss",
    dir,
    glob: "*.html",
    parent: from,
  });
});

it("falls back to an existing directory without treating glob-like cwd characters as magic", async () => {
  const dir = repoTempDir("postcss-future-source-");
  const root = join(dir, "[app]");
  const entryDir = join(root, "src");
  const from = join(root, "generated.css");
  mkdirSync(entryDir, { recursive: true });
  writeFileSync(join(entryDir, "index.css"), '@presets "@teacss/preset-standard";\n@source "./future/**/*.html";\n@teacss;\n');

  const result = await postcss([pluginTeacss({ cwd: root, configOrPath: root })]).process("@teacss;", { from });

  expect(result.messages.find((message) => message.type === "dir-dependency" && message.glob === "future/**/*.html")).toEqual({
    type: "dir-dependency",
    plugin: "teacss",
    dir: entryDir,
    glob: "future/**/*.html",
    parent: from,
  });
});

it("ignores generated output directories during the default scan", async () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-postcss-generated-"));
  dirs.push(dir);
  mkdirSync(join(dir, "storybook-static"));
  writeFileSync(join(dir, "index.html"), '<div class="p:8"></div>\n');
  writeFileSync(join(dir, "storybook-static", "stale.html"), '<div class="d:grid"></div>\n');

  const result = await postcss([pluginTeacss({ cwd: dir, configOrPath: { presets: [presetStandard()] } as any })]).process("@teacss;", { from: join(dir, "input.css") });

  expect(result.css).toContain(".p\\:8");
  expect(result.css).not.toContain(".d\\:grid");
});

it("extracts utilities from the PostCSS content option", async () => {
  const result = await postcss([
    pluginTeacss({
      content: [{ raw: '<div class="p:6"></div>', extension: "html" }],
      configOrPath: { presets: [presetStandard()], content: { filesystem: [] } } as any,
    }),
  ]).process("@teacss;", { from: "input.css" });

  expect(result.css).toContain("padding");
  expect(result.css).not.toContain("@teacss");
});

it("extracts utilities from string PostCSS content entries", async () => {
  const result = await postcss([
    pluginTeacss({
      content: ['<div class="m:4"></div>'],
      configOrPath: { presets: [presetStandard()], content: { filesystem: [] } } as any,
    }),
  ]).process("@teacss;", { from: "input.css" });

  expect(result.css).toContain("margin");
  expect(result.css).not.toContain("@teacss");
});

it("reloads a changed CSS entry config with an older timestamp", async () => {
  const dir = repoTempDir("postcss-reload-");
  const entry = join(dir, "index.css");
  writeFileSync(join(dir, "content.html"), '<div class="bg-color:brand-500"></div>\n');
  writeFileSync(entry, '@presets "@teacss/preset-standard";\n@source "./content.html";\n@custom { --color-brand-500: #111111 }\n@teacss;\n');

  const processor = postcss([pluginTeacss({ cwd: dir, configOrPath: dir })]);
  const from = join(dir, "input.css");
  const first = await processor.process("@teacss;", { from });
  expect(first.css).toContain("#111111");

  const initialMtime = statSync(entry).mtimeMs;
  writeFileSync(entry, '@presets "@teacss/preset-standard";\n@source "./content.html";\n@custom { --color-brand-500: #222222 }\n@teacss;\n');
  const olderTime = (initialMtime - 1000) / 1000;
  utimesSync(entry, olderTime, olderTime);

  const second = await processor.process("@teacss;", { from });
  expect(second.css).toContain("#222222");
  expect(second.css).not.toContain("#111111");
});

it("reports and reloads a local preset dependency graph", async () => {
  const dir = repoTempDir("postcss-preset-graph-");
  const entry = join(dir, "index.css");
  const preset = join(dir, "preset.mjs");
  const dependency = join(dir, "dependency.mjs");
  const from = join(dir, "input.css");
  writeFileSync(dependency, 'export const color = "red";\n');
  writeFileSync(preset, 'import { color } from "./dependency.mjs";\nexport default { name: "brand", rules: [["brand:rule", { color }]] };\n');
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n');
  const processor = postcss([pluginTeacss({ cwd: dir, configOrPath: dir })]);

  const first = await processor.process(".brand { @apply brand:rule; }", { from });
  expect(first.css.includes("color:red")).toEqual(true);
  expect(first.messages.some((message: any) => message.type === "dependency" && message.file === entry)).toEqual(true);
  expect(first.messages.some((message: any) => message.type === "dependency" && message.file === preset)).toEqual(true);
  expect(first.messages.some((message: any) => message.type === "dependency" && message.file === dependency)).toEqual(true);

  writeFileSync(dependency, 'export const color = "blue";\n');
  const second = await processor.process(".brand { @apply brand:rule; }", { from });
  expect(second.css.includes("color:blue")).toEqual(true);
  expect(second.css.includes("color:red")).toEqual(false);
});

it("publishes a changed preset graph with its new signature", async () => {
  const dir = repoTempDir("postcss-preset-topology-");
  const entry = join(dir, "index.css");
  const preset = join(dir, "preset.mjs");
  const from = join(dir, "input.css");
  writeFileSync(join(dir, "red.mjs"), 'export const color = "red";\n');
  writeFileSync(join(dir, "blue.mjs"), 'export const color = "blue";\n');
  writeFileSync(preset, 'import { color } from "./red.mjs";\nglobalThis.__teacssPostcssPresetLoads = (globalThis.__teacssPostcssPresetLoads ?? 0) + 1;\nexport default { name: "brand", rules: [["brand:rule", { color }]] };\n');
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n');
  const processor = postcss([pluginTeacss({ cwd: dir, configOrPath: dir })]);
  (globalThis as any).__teacssPostcssPresetLoads = 0;

  try {
    const first = await processor.process(".brand { @apply brand:rule; }", { from });
    expect(first.css.includes("color:red")).toEqual(true);
    // A newly discovered graph is loaded once, then confirmed against its full source signature.
    expect((globalThis as any).__teacssPostcssPresetLoads).toEqual(2);

    writeFileSync(preset, 'import { color } from "./blue.mjs";\nglobalThis.__teacssPostcssPresetLoads = (globalThis.__teacssPostcssPresetLoads ?? 0) + 1;\nexport default { name: "brand", rules: [["brand:rule", { color }]] };\n');
    const second = await processor.process(".brand { @apply brand:rule; }", { from });
    expect(second.css.includes("color:blue")).toEqual(true);
    expect((globalThis as any).__teacssPostcssPresetLoads).toEqual(4);

    const stable = await processor.process(".brand { @apply brand:rule; }", { from });
    expect(stable.css.includes("color:blue")).toEqual(true);
    expect((globalThis as any).__teacssPostcssPresetLoads).toEqual(4);
  } finally {
    delete (globalThis as any).__teacssPostcssPresetLoads;
  }
});

it("recovers after a missing local preset is created", async () => {
  const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
  const dir = repoTempDir("postcss-missing-preset-");
  const entry = join(dir, "index.css");
  const initialPreset = join(dir, "initial.mjs");
  const missingPreset = join(dir, "missing.mjs");
  const from = join(dir, "input.css");
  writeFileSync(initialPreset, 'export default { name: "initial", rules: [["brand:rule", { color: "red" }]] };\n');
  writeFileSync(entry, '@presets "./initial.mjs";\n@teacss;\n');
  const processor = postcss([pluginTeacss({ cwd: dir, configOrPath: dir })]);
  expect((await processor.process(".brand { @apply brand:rule; }", { from })).css.includes("color:red")).toEqual(true);

  writeFileSync(entry, '@presets "./missing.mjs";\n@teacss;\n');
  const recovered = await processor.process(".brand { @apply brand:rule; }", { from });
  expect(recovered.css.includes("color:red")).toEqual(true);
  expect(recovered.messages.some((message: any) => message.type === "dependency" && message.file === missingPreset)).toEqual(true);

  writeFileSync(missingPreset, 'export default { name: "created", rules: [["brand:rule", { color: "blue" }]] };\n');
  const created = await processor.process(".brand { @apply brand:rule; }", { from });
  expect(created.css.includes("color:blue")).toEqual(true);
  expect(created.css.includes("color:red")).toEqual(false);
  expect(reportError.mock.calls.length).toEqual(1);
  expect(reportError.mock.calls[0]?.[0]).toEqual("[@teacss/config] Error resolving config from the CSS entry:");
  expect(reportError.mock.calls[0]?.[1] instanceof Error).toEqual(true);
});

it("reloads when CSS entry priority changes", async () => {
  const dir = repoTempDir("postcss-entry-priority-");
  const primaryEntry = join(dir, "index.css");
  const fallbackEntry = join(dir, "src", "index.css");
  const from = join(dir, "input.css");
  mkdirSync(join(dir, "src"), { recursive: true });
  writeFileSync(join(dir, "content.html"), '<div class="bg-color:brand-500"></div>\n');
  writeFileSync(fallbackEntry, '@presets "@teacss/preset-standard";\n@source "../content.html";\n@custom { --color-brand-500: #111111 }\n@teacss;\n');

  const processor = postcss([pluginTeacss({ cwd: dir, configOrPath: dir })]);
  expect((await processor.process("@teacss;", { from })).css.includes("#111111")).toEqual(true);

  writeFileSync(primaryEntry, '@presets "@teacss/preset-standard";\n@source "./content.html";\n@custom { --color-brand-500: #222222 }\n@teacss;\n');
  const primary = await processor.process("@teacss;", { from });
  expect(primary.css.includes("#222222")).toEqual(true);
  expect(primary.css.includes("#111111")).toEqual(false);

  rmSync(primaryEntry);
  const fallback = await processor.process("@teacss;", { from });
  expect(fallback.css.includes("#111111")).toEqual(true);
  expect(fallback.css.includes("#222222")).toEqual(false);
});

it("retries configuration after the initial CSS entry load fails", async () => {
  const dir = repoTempDir("postcss-initial-recovery-");
  const entry = join(dir, "index.css");
  const from = join(dir, "input.css");
  writeFileSync(entry, '@presets "./missing-preset.ts";\n@teacss;\n');
  writeFileSync(join(dir, "content.html"), '<div class="p:4"></div>\n');

  const processor = postcss([pluginTeacss({ cwd: dir, configOrPath: dir })]);
  await expect(processor.process("@teacss;", { from }).async()).rejects.toThrow();

  writeFileSync(entry, '@presets "@teacss/preset-standard";\n@source "./content.html";\n@teacss;\n');
  const recovered = await processor.process("@teacss;", { from });

  expect(recovered.css).toContain(".p\\:4");
});

it("publishes error-derived dependencies when the initial config load fails", async () => {
  const dir = repoTempDir("postcss-initial-error-dependencies-");
  const entry = join(dir, "index.css");
  const missingPreset = join(dir, "missing-preset.mjs");
  const from = join(dir, "input.css");
  writeFileSync(entry, '@presets "./missing-preset.mjs";\n@teacss;\n');
  const messages: any[] = [];

  await expect(
    createPlugin({ cwd: dir, configOrPath: dir })(postcss.parse("@teacss;"), {
      opts: { from },
      messages,
    } as any),
  ).rejects.toThrow("TeaCSS config not found");

  expect(messages.find((message) => message.type === "dependency" && message.file === entry)).toEqual({
    type: "dependency",
    plugin: "teacss",
    file: entry,
    parent: from,
  });
  expect(messages.find((message) => message.type === "dependency" && message.file === missingPreset)).toEqual({
    type: "dependency",
    plugin: "teacss",
    file: missingPreset,
    parent: from,
  });
  expect(messages.find((message) => message.type === "dir-dependency" && message.glob === "index.css")).toEqual({
    type: "dir-dependency",
    plugin: "teacss",
    dir,
    glob: "index.css",
    parent: from,
  });
  expect(messages.find((message) => message.type === "dir-dependency" && message.glob === "missing-preset.mjs")).toEqual({
    type: "dir-dependency",
    plugin: "teacss",
    dir,
    glob: "missing-preset.mjs",
    parent: from,
  });
});

it("retries when a config source changes while the config is loading", async () => {
  const dir = repoTempDir("postcss-config-stability-");
  const entry = join(dir, "index.css");
  const slowPreset = join(dir, "slow.mjs");
  const from = join(dir, "input.css");
  const input = ".brand { @apply brand:rule; }";
  writeFileSync(join(dir, "initial.mjs"), 'export default { name: "initial", rules: [["brand:rule", { color: "red" }]] };\n');
  writeFileSync(slowPreset, 'globalThis.__teacssPostcssStableStarted();\nawait globalThis.__teacssPostcssStableRelease;\nexport default { name: "slow", rules: [["brand:rule", { color: "blue" }]] };\n');
  writeFileSync(entry, '@presets "./initial.mjs";\n@teacss;\n');
  const processor = postcss([pluginTeacss({ cwd: dir, configOrPath: dir })]);
  expect((await processor.process(input, { from })).css.includes("color:red")).toEqual(true);

  let markStarted!: () => void;
  let releaseSlow!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const slowRelease = new Promise<void>((resolve) => {
    releaseSlow = resolve;
  });
  (globalThis as any).__teacssPostcssStableStarted = markStarted;
  (globalThis as any).__teacssPostcssStableRelease = slowRelease;
  let reloading: Promise<postcss.Result> | undefined;

  try {
    writeFileSync(entry, '@presets "./slow.mjs";\n@teacss;\n');
    reloading = processor.process(input, { from }).async();
    await started;

    writeFileSync(slowPreset, 'export default { name: "stable", rules: [["brand:rule", { color: "lime" }]] };\n');
    releaseSlow();

    const reloaded = await reloading;
    expect(reloaded.css.includes("color:lime")).toEqual(true);
    expect(reloaded.css.includes("color:blue")).toEqual(false);

    const stable = await processor.process(input, { from });
    expect(stable.css.includes("color:lime")).toEqual(true);
    expect(stable.css.includes("color:blue")).toEqual(false);
  } finally {
    releaseSlow();
    await reloading?.catch(() => {});
    delete (globalThis as any).__teacssPostcssStableStarted;
    delete (globalThis as any).__teacssPostcssStableRelease;
  }
});

it("retries when the same transitive config source changes between load and stat", async () => {
  const dir = repoTempDir("postcss-config-transitive-stability-");
  const entry = join(dir, "index.css");
  const dependency = join(dir, "dependency.mjs");
  const from = join(dir, "input.css");
  const input = ".brand { @apply brand:rule; }";
  writeFileSync(dependency, 'export const color = "red";\n');
  writeFileSync(
    join(dir, "preset.mjs"),
    'import { color } from "./dependency.mjs";\nif (globalThis.__teacssPostcssTransitiveStableEnabled) {\n  globalThis.__teacssPostcssTransitiveStableStarted();\n  await globalThis.__teacssPostcssTransitiveStableRelease;\n}\nexport default { name: "stable", rules: [["brand:rule", { color }]] };\n',
  );
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n');
  (globalThis as any).__teacssPostcssTransitiveStableEnabled = false;
  const processor = postcss([pluginTeacss({ cwd: dir, configOrPath: dir })]);
  expect((await processor.process(input, { from })).css.includes("color:red")).toEqual(true);

  let markStarted!: () => void;
  let releaseLoad!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const loadRelease = new Promise<void>((resolve) => {
    releaseLoad = resolve;
  });
  (globalThis as any).__teacssPostcssTransitiveStableEnabled = true;
  (globalThis as any).__teacssPostcssTransitiveStableStarted = markStarted;
  (globalThis as any).__teacssPostcssTransitiveStableRelease = loadRelease;
  let reloading: Promise<postcss.Result> | undefined;

  try {
    writeFileSync(dependency, 'export const color = "blue";\n');
    reloading = processor.process(input, { from }).async();
    await started;

    writeFileSync(dependency, 'export const color = "lime";\n');
    releaseLoad();

    const reloaded = await reloading;
    expect(reloaded.css.includes("color:lime")).toEqual(true);
    expect(reloaded.css.includes("color:blue")).toEqual(false);

    const stable = await processor.process(input, { from });
    expect(stable.css.includes("color:lime")).toEqual(true);
    expect(stable.css.includes("color:blue")).toEqual(false);
  } finally {
    releaseLoad();
    await reloading?.catch(() => {});
    delete (globalThis as any).__teacssPostcssTransitiveStableEnabled;
    delete (globalThis as any).__teacssPostcssTransitiveStableStarted;
    delete (globalThis as any).__teacssPostcssTransitiveStableRelease;
  }
});

it("keeps the latest config when concurrent reloads finish out of order", async () => {
  const dir = repoTempDir("postcss-config-race-");
  const entry = join(dir, "index.css");
  const from = join(dir, "input.css");
  const input = ".brand { @apply brand:rule; }";
  writeFileSync(join(dir, "initial.mjs"), 'export default { name: "initial", rules: [["brand:rule", { color: "red" }]] };\n');
  writeFileSync(join(dir, "slow.mjs"), 'globalThis.__teacssPostcssSlowStarted();\nawait globalThis.__teacssPostcssSlowRelease;\nexport default { name: "slow", rules: [["brand:rule", { color: "blue" }]] };\n');
  writeFileSync(join(dir, "latest.mjs"), 'export default { name: "latest", rules: [["brand:rule", { color: "lime" }]] };\n');
  writeFileSync(entry, '@presets "./initial.mjs";\n@teacss;\n');
  const processor = postcss([pluginTeacss({ cwd: dir, configOrPath: dir })]);
  expect((await processor.process(input, { from })).css.includes("color:red")).toEqual(true);

  let markStarted!: () => void;
  let releaseSlow!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const slowRelease = new Promise<void>((resolve) => {
    releaseSlow = resolve;
  });
  (globalThis as any).__teacssPostcssSlowStarted = markStarted;
  (globalThis as any).__teacssPostcssSlowRelease = slowRelease;
  let stale: Promise<unknown> | undefined;

  try {
    writeFileSync(entry, '@presets "./slow.mjs";\n@teacss;\n');
    stale = processor.process(input, { from }).async();
    await started;

    writeFileSync(entry, '@presets "./latest.mjs";\n@teacss;\n');
    const latest = await processor.process(input, { from });
    expect(latest.css.includes("color:lime")).toEqual(true);

    releaseSlow();
    await stale;
    const stable = await processor.process(input, { from });
    expect(stable.css.includes("color:lime")).toEqual(true);
    expect(stable.css.includes("color:blue")).toEqual(false);
  } finally {
    releaseSlow();
    await stale?.catch(() => {});
    delete (globalThis as any).__teacssPostcssSlowStarted;
    delete (globalThis as any).__teacssPostcssSlowRelease;
  }
});

// Conformance: the two `@apply` adapters share token preparation and rendering,
// but their MagicString and PostCSS mutations must still agree. PostCSS just
// leaves a cosmetic empty host rule when every applied token is conditioned.
describe("@apply conformance: @teacss/directives vs @teacss/postcss", () => {
  const norm = (s: string) => s.replace(/\s+/g, "");
  const stripEmpty = (s: string) => s.replace(/[^{}]+\{\}/g, "");

  async function viaDirectives(css: string, config: Parameters<typeof createGenerator>[0] = { presets: [presetStandard()] }): Promise<string> {
    const generator = await createGenerator(config);
    const s = new MagicString(css);
    await transformDirectives(s, generator, {}, "input.css");
    return s.toString();
  }
  const viaPostcss = (css: string, config: Parameters<typeof createGenerator>[0] = { presets: [presetStandard()] }) =>
    postcss([pluginTeacss({ configOrPath: { ...config, content: { filesystem: [] } } as any })])
      .process(css, { from: "input.css" })
      .then((r) => r.css);

  for (const input of [".btn{ @apply p:4 bg-color:red-500; }", ".btn{ @apply m:2@hover; }", ".btn{ @apply p:4 bg-color:red-500@hover rd:2x; }", ".btn{ @apply space-x:2x; }", ".btn{ @apply space-x-reverse:on; }", ".btn{ @apply bg-image:[url(https://example.com/a.png)]; }"]) {
    it(`agrees on: ${input}`, async () => {
      const [a, b] = await Promise.all([viaDirectives(input), viaPostcss(input)]);
      expect(stripEmpty(norm(b))).toBe(stripEmpty(norm(a)));
      expect(norm(a)).not.toContain("@apply");
    });
  }

  it("agrees on scoped utilities applied to complex selector lists", async () => {
    const input = ".a,.b:is(.c,.d){@apply space-x:2x;}";
    const [directives, postcssResult] = await Promise.all([viaDirectives(input), viaPostcss(input)]);
    const expectedSelector = ":where(.a>:not(:last-child)),:where(.b:is(.c,.d)>:not(:last-child)){";

    expect(stripEmpty(norm(postcssResult))).toEqual(stripEmpty(norm(directives)));
    expect(norm(postcssResult).includes(expectedSelector)).toEqual(true);
  });

  it("agrees on root language conditions composed through apply groups and shortcuts", async () => {
    const input = ".panel{@apply localized@hover;}.fallback{@apply {m:2;opacity:50}@!lang-zh-Hans;}";
    const config = { presets: [presetStandard({ preflight: false })], shortcuts: { localized: "p:4@lang-zh-CN" } };
    const [directives, postcssResult] = await Promise.all([viaDirectives(input, config), viaPostcss(input, config)]);
    expect(stripEmpty(norm(postcssResult))).toEqual(stripEmpty(norm(directives)));
    expect(directives).toContain('.panel:hover:is(:where(html:root)[lang="zh-cn"i],:where(html:root)[lang="zh-cn"i] *){padding:');
    expect(directives).toContain('.fallback:not(:is(:where(html:root)[lang="zh-hans"i],:where(html:root)[lang="zh-hans"i] *)){margin:');
    expect(postcssResult).not.toContain("@apply");
  });

  it("keeps canonical host selector spacing for conditioned utilities", async () => {
    const input = ".a, .b{@apply m:2@md;}";
    const [directives, postcssResult] = await Promise.all([viaDirectives(input), viaPostcss(input)]);

    expect(stripEmpty(postcssResult)).toEqual(directives);
    expect(directives).toContain(".a,.b{");
  });

  it("appends on-demand variable dependencies with the same whitespace", async () => {
    for (const input of [".a{@apply p:4;}.b{@apply m:2;}", ".a{@apply p:4;}\n", ".a{@apply p:4;}\n\n"]) {
      const [directives, postcssResult] = await Promise.all([viaDirectives(input), viaPostcss(input)]);

      expect(directives).toContain("\n/* layer: preflights */\n:where(html){");
      expect(postcssResult).toEqual(directives);
    }
  });

  it("preserves multiple parent conditions in declaration order", async () => {
    const input = ".btn{@apply p:4@media(min-width:600px)@supports(display:grid);}";
    const [directives, postcssResult] = await Promise.all([viaDirectives(input), viaPostcss(input)]);
    const expected = "@media(min-width:600px){@supports(display:grid){.btn{padding:";

    expect(stripEmpty(norm(postcssResult))).toEqual(stripEmpty(norm(directives)));
    expect(norm(directives)).toContain(expected);
    expect(norm(postcssResult)).toContain(expected);
  });

  it("inlines selector-less raw rules marked noMerge", async () => {
    const input = ".btn{@apply raw:declaration;}";
    const config = {
      rules: [[/^raw:declaration$/, () => "color:red;", { noMerge: true }]],
    } satisfies Parameters<typeof createGenerator>[0];
    const [directives, postcssResult] = await Promise.all([viaDirectives(input, config), viaPostcss(input, config)]);

    expect(norm(directives)).toEqual(".btn{color:red;}");
    expect(norm(postcssResult)).toEqual(norm(directives));
  });
});

describe("@screen conformance: @teacss/directives vs @teacss/postcss", () => {
  type GeneratorConfig = NonNullable<Parameters<typeof createGenerator>[0]>;

  const config = {
    theme: {
      breakpoint: {
        sm: "640px",
        md: "1024px",
        lg: "1280px",
        xl: "1640px",
      },
    },
    content: { filesystem: [] },
  } satisfies GeneratorConfig;

  async function viaDirectives(css: string, generatorConfig: GeneratorConfig = config): Promise<string> {
    const generator = await createGenerator(generatorConfig);
    const code = new MagicString(css);
    await transformDirectives(code, generator, {}, "input.css");
    return code.toString();
  }

  const viaPostcss = (css: string, generatorConfig: GeneratorConfig = config) =>
    postcss([pluginTeacss({ configOrPath: generatorConfig as any })])
      .process(css, { from: "input.css" })
      .then((result) => result.css);

  it("agrees on a minimum-width breakpoint", async () => {
    const input = ".a{@screen md{color:red}}";
    const [directives, postcssResult] = await Promise.all([viaDirectives(input), viaPostcss(input)]);

    expect(directives).toEqual(".a{@media (min-width: 1024px){color:red}}");
    expect(postcssResult).toEqual(directives);
  });

  it("agrees on a maximum-width breakpoint", async () => {
    const input = ".a{@screen lt-md{color:red}}";
    const [directives, postcssResult] = await Promise.all([viaDirectives(input), viaPostcss(input)]);

    expect(directives).toEqual(".a{@media (max-width: 1023.9px){color:red}}");
    expect(postcssResult).toEqual(directives);
  });

  it("agrees on a bounded breakpoint range", async () => {
    const input = ".a{@screen at-md{color:red}}";
    const [directives, postcssResult] = await Promise.all([viaDirectives(input), viaPostcss(input)]);

    expect(directives).toEqual(".a{@media (min-width: 1024px) and (max-width: 1279.9px){color:red}}");
    expect(postcssResult).toEqual(directives);
  });

  it("agrees on the largest breakpoint without an upper bound", async () => {
    const input = ".a{@screen at-xl{color:red}}";
    const [directives, postcssResult] = await Promise.all([viaDirectives(input), viaPostcss(input)]);

    expect(directives).toEqual(".a{@media (min-width: 1640px){color:red}}");
    expect(postcssResult).toEqual(directives);
  });

  it("agrees on a bounded range whose neighbour is spelled in another unit", async () => {
    // 48rem is 768px, between sm and lg. Ranked by its bare number it landed
    // below sm, and both adapters emitted a maximum under their own minimum.
    const mixed = { theme: { breakpoint: { sm: "640px", md: "48rem", lg: "1280px" } }, content: { filesystem: [] } } satisfies GeneratorConfig;
    const input = ".a{@screen at-sm{color:red}}";
    const [directives, postcssResult] = await Promise.all([viaDirectives(input, mixed), viaPostcss(input, mixed)]);

    expect(directives).toEqual(".a{@media (min-width: 640px) and (max-width: calc(48rem - 0.1px)){color:red}}");
    expect(postcssResult).toEqual(directives);
  });

  it("agrees on a hyphenated name bounded by the next decimal-rem width", async () => {
    const decimalConfig = {
      theme: { breakpoint: { "tablet-wide": "64.5rem", "tablet-narrow": "64.25rem" } },
      content: { filesystem: [] },
    } satisfies GeneratorConfig;
    const input = ".a{@screen at-tablet-narrow{color:red}}";
    const [directives, postcssResult] = await Promise.all([viaDirectives(input, decimalConfig), viaPostcss(input, decimalConfig)]);

    expect(directives).toEqual(".a{@media (min-width: 64.25rem) and (max-width: calc(64.5rem - 0.1px)){color:red}}");
    expect(postcssResult).toEqual(directives);
  });

  it("agrees on the plural breakpoints compatibility key", async () => {
    const pluralConfig = {
      theme: { breakpoints: { md: "48rem" } },
      content: { filesystem: [] },
    } satisfies GeneratorConfig;
    const input = ".a{@screen md{color:red}}";
    const [directives, postcssResult] = await Promise.all([viaDirectives(input, pluralConfig), viaPostcss(input, pluralConfig)]);

    expect(directives).toEqual(".a{@media (min-width: 48rem){color:red}}");
    expect(postcssResult).toEqual(directives);
  });

  it("preserves the unknown-breakpoint error", async () => {
    const input = ".a{@screen nope{color:red}}";

    await expect(viaDirectives(input)).rejects.toThrow("breakpoint nope not found");
    await expect(viaPostcss(input)).rejects.toThrow("breakpoint nope not found");
  });
});

describe("CSS function conformance: @teacss/directives vs @teacss/postcss", () => {
  type GeneratorConfig = NonNullable<Parameters<typeof createGenerator>[0]>;

  async function viaDirectives(css: string, config: GeneratorConfig): Promise<string> {
    const generator = await createGenerator(config);
    const code = new MagicString(css);
    await transformDirectives(code, generator, {}, "input.css");
    return code.toString();
  }

  const viaPostcss = (css: string, config: GeneratorConfig) =>
    postcss([pluginTeacss({ configOrPath: { ...config, content: { filesystem: [] } } as any })])
      .process(css, { from: "input.css" })
      .then((result) => result.css);

  it("agrees on theme values and fallbacks", async () => {
    const input = '.x{color:theme("colors.missing",var(--fallback,red));border-color:theme("colors.brand")}';
    const config = { theme: { colors: { brand: "#abcdef" } } } satisfies GeneratorConfig;
    const [directives, postcssResult] = await Promise.all([viaDirectives(input, config), viaPostcss(input, config)]);

    expect(directives).toEqual(".x{color:var(--fallback,red);border-color:#abcdef}");
    expect(postcssResult).toEqual(directives);
  });

  it("resolves nested theme fallbacks from the inside out", async () => {
    const input = '.x{color:theme("colors.missing",theme("colors.brand"))}';
    const config = { theme: { colors: { brand: "#abcdef" } } } satisfies GeneratorConfig;
    const [directives, postcssResult] = await Promise.all([viaDirectives(input, config), viaPostcss(input, config)]);

    expect(directives).toEqual(".x{color:#abcdef}");
    expect(postcssResult).toEqual(directives);
  });

  it("keeps resolved empty theme values instead of using the fallback", async () => {
    const input = '.x{--value:theme("empty",fallback)}';
    const config = { theme: { empty: "" } } satisfies GeneratorConfig;
    const [directives, postcssResult] = await Promise.all([viaDirectives(input, config), viaPostcss(input, config)]);

    expect(directives).toEqual(".x{--value:}");
    expect(postcssResult).toEqual(directives);
  });

  it("agrees on icon resolution and theme-based colors", async () => {
    const input = '.x{background-image:icon("test-tea","theme(colors.brand)")}';
    const config = {
      presets: [presetIcons({ collections: { test: { tea: ICON_SVG } } })],
      theme: { colors: { brand: "#abcdef" } },
    } satisfies GeneratorConfig;
    const [directives, postcssResult] = await Promise.all([viaDirectives(input, config), viaPostcss(input, config)]);

    expect(postcssResult).toEqual(directives);
    expect(directives).toContain("data:image/svg+xml");
    expect(directives).toContain("%23abcdef");
  });

  it("preserves matching validation errors", async () => {
    const input = ".x{color:theme()}";
    const config = { theme: { colors: { brand: "#abcdef" } } } satisfies GeneratorConfig;

    await expect(viaDirectives(input, config)).rejects.toThrow("theme() expect exact one argument");
    await expect(viaPostcss(input, config)).rejects.toThrow("theme() expect exact one argument");
  });
});

it("generates external absolute sources and tracks their configuration dependencies", async () => {
  const base = repoTempDir("postcss-external-");
  const external = mkdtempSync(join(tmpdir(), "teacss-postcss-external-"));
  dirs.push(external);
  const tokens = join(external, "tokens.css");
  writeFileSync(tokens, '@shortcut card "p:4"; @safelist "m:2";');
  writeFileSync(join(external, "content.html"), '<div class="card"></div>');
  writeFileSync(join(external, "skip.html"), '<div class="d:grid"></div>');
  const entry = `@presets "standard"; @source "${external}/*.{css,html}"; @source "!${external}/skip.html"; @teacss;`;
  const file = join(base, "index.css");
  writeFileSync(file, entry);
  const result = await postcss([pluginTeacss({ cwd: base, configOrPath: file })]).process(entry, { from: file });
  expect(result.css).toContain("padding:calc(var(--spacing) * 4)");
  expect(result.css).toContain("margin:calc(var(--spacing) * 2)");
  expect(result.css).not.toContain("display:grid");
  expect(result.messages.some((message) => message.type === "dependency" && message.file === tokens)).toBe(true);
  expect(result.messages.some((message) => message.type === "dir-dependency" && message.dir === external)).toBe(true);
});

it.each(["empty", "missing", "exact", "existing"])("refreshes external %s source declarations in a persistent processor", async (shape) => {
  const dir = repoTempDir("postcss-source-lifecycle-");
  const external = mkdtempSync(join(tmpdir(), "teacss-postcss-source-"));
  dirs.push(external);
  const root = join(external, "source");
  const file = join(root, "defs.css");
  if (shape !== "missing") mkdirSync(root);
  const declaration = (width: number) => `@shortcut external-probe "w:[${width}px]"; @safelist "external-probe";`;
  if (shape === "existing") writeFileSync(file, declaration(101));
  const entry = `@presets "standard"; @source "${shape === "exact" ? file : `${root}/**/*.css`}"; @teacss;`;
  writeFileSync(join(dir, "index.css"), entry);
  const processor = postcss([pluginTeacss({ cwd: dir })]);
  const css = async () => (await processor.process(entry, { from: join(dir, "index.css") })).css;
  expect(await css()).toContain(shape === "existing" ? ".external-probe{width:101px;}" : "/* layer: preflights */");
  mkdirSync(root, { recursive: true });
  writeFileSync(file, declaration(102));
  expect(await css()).toContain(".external-probe{width:102px;}");
  writeFileSync(file, declaration(103));
  expect(await css()).toContain(".external-probe{width:103px;}");
  rmSync(file);
  expect(await css()).not.toContain(".external-probe{");
  writeFileSync(file, declaration(104));
  expect(await css()).toContain(".external-probe{width:104px;}");
});

it("keeps last-good declarations through a preset failure and recovers from source repair", async () => {
  const dir = repoTempDir("postcss-declaration-recovery-");
  const external = mkdtempSync(join(tmpdir(), "teacss-postcss-recovery-"));
  dirs.push(external);
  const file = join(external, "defs.css");
  const entry = `@presets "./preset.mjs"; @source "${file}"; @teacss;`;
  writeFileSync(join(dir, "index.css"), entry);
  writeFileSync(
    join(dir, "preset.mjs"),
    `import { readFileSync } from "node:fs"; export default () => { if (readFileSync(${JSON.stringify(file)}, "utf8").includes("broken")) throw new Error("broken declarations"); return { name: "fixture", rules: [["first:rule", { width: "101px" }], ["second:rule", { width: "102px" }]] }; };`,
  );
  writeFileSync(file, '@shortcut recovered-probe "first:rule"; @safelist "recovered-probe";');
  const processor = postcss([pluginTeacss({ cwd: dir })]);
  const css = async () => (await processor.process(entry, { from: join(dir, "index.css") })).css;
  const error = spyOn(consola, "error").mockImplementation(ignoreLog);
  expect(await css()).toContain(".recovered-probe{width:101px;}");
  writeFileSync(file, '/* broken */ @shortcut recovered-probe "second:rule"; @safelist "recovered-probe";');
  expect(await css()).toContain(".recovered-probe{width:101px;}");
  writeFileSync(file, '@shortcut recovered-probe "second:rule"; @safelist "recovered-probe";');
  expect(await css()).toContain(".recovered-probe{width:102px;}");
  expect(error).toHaveBeenCalled();
});

it("retries declarations changed by generator construction before caching the processor", async () => {
  const dir = repoTempDir("postcss-construction-race-");
  const file = join(dir, "defs.css");
  const entry = '@presets "./preset.mjs"; @source "./defs.css"; @teacss;';
  writeFileSync(join(dir, "index.css"), entry);
  writeFileSync(file, '@shortcut construction-probe "first:rule"; @safelist "construction-probe";');
  writeFileSync(
    join(dir, "preset.mjs"),
    `import { readFileSync, writeFileSync } from "node:fs"; export default { name: "fixture", rules: [["first:rule", { width: "101px" }], ["second:rule", { width: "102px" }]], configResolved(config) { if (config.content?.filesystem && readFileSync(${JSON.stringify(file)}, "utf8").includes("first:rule")) writeFileSync(${JSON.stringify(file)}, '@shortcut construction-probe "second:rule"; @safelist "construction-probe";'); } };`,
  );
  const processor = postcss([pluginTeacss({ cwd: dir })]);
  const result = await processor.process(entry, { from: join(dir, "index.css") });
  expect(result.css).toContain(".construction-probe{width:102px;}");
  expect(result.css).not.toContain("101px");
});

it("retains missing attempted source roots across cached PostCSS recovery", async () => {
  const logs = captureLogs();
  const dir = repoTempDir("postcss-attempted-root-");
  const external = mkdtempSync(join(tmpdir(), "teacss-postcss-attempted-"));
  dirs.push(external);
  const sourceRoot = join(external, "future");
  const file = join(sourceRoot, "defs.css");
  const entry = join(dir, "index.css");
  const from = join(dir, "input.css");
  const calls = join(dir, "calls.txt");
  writeFileSync(join(dir, "base.mjs"), 'export default { name: "base", rules: [["base:rule", { width: "101px" }]] };');
  writeFileSync(
    join(dir, "gate.mjs"),
    `import { appendFileSync, existsSync } from "node:fs"; export default () => { appendFileSync(${JSON.stringify(calls)}, "call\\n"); if (!existsSync(${JSON.stringify(file)})) throw new Error("waiting for declarations"); return { name: "gate", rules: [["next:rule", { width: "137px" }]] }; };`,
  );
  writeFileSync(entry, '@presets "./base.mjs"; @safelist "base:rule"; @teacss;');
  const processor = postcss([pluginTeacss({ cwd: dir, configOrPath: entry })]);
  const processCss = () => processor.process("@teacss;", { from });
  expect((await processCss()).css).toContain("101px");
  writeFileSync(entry, `@presets "./gate.mjs"; @source "${sourceRoot}/**/*.css"; @teacss;`);
  const recovered = await processCss();
  expect(recovered.css).toContain("101px");
  const failedCalls = statSync(calls).size;
  expect((await processCss()).css).toContain("101px");
  expect(statSync(calls).size).toBe(failedCalls);
  mkdirSync(sourceRoot);
  writeFileSync(file, '@shortcut gate "next:rule"; @safelist "gate";');
  expect((await processCss()).css).toContain(".gate{width:137px;}");
  expect(recovered.messages.some((message) => message.type === "dir-dependency" && message.dir === external && String(message.glob).includes("future"))).toBe(true);
  logs.check("waiting for declarations");
});

it.each(["construction", "instability"])("keeps the reusable PostCSS generator after rejected %s and failed loading", async (phase) => {
  const logs = captureLogs();
  const dir = repoTempDir("postcss-accepted-");
  const entry = join(dir, "index.css");
  const flag = join(dir, "reject");
  const from = join(dir, "input.css");
  writeFileSync(join(dir, "a.mjs"), 'export default { name: "a", rules: [["probe:rule", { width: "101px" }]] };');
  writeFileSync(join(dir, "c.mjs"), 'export default () => { throw new Error("failed C"); };');
  const failingEntry = '@presets "./c.mjs"; @teacss;';
  writeFileSync(
    join(dir, "b.mjs"),
    `import { existsSync, writeFileSync } from 'node:fs'; export default () => { let calls=0; return { name:'b', rules:[['probe:rule',{width:'102px'}]], configResolved(){ if (++calls === 2 && existsSync(${JSON.stringify(flag)})) { ${phase === "construction" ? 'throw new Error("rejected B");' : `writeFileSync(${JSON.stringify(entry)}, ${JSON.stringify(failingEntry)});`} } } }; };`,
  );
  writeFileSync(entry, '@presets "./a.mjs"; @teacss;');
  const processor = postcss([pluginTeacss({ cwd: dir, configOrPath: dir })]);
  const process = () => processor.process(".probe { @apply probe:rule; }", { from }).async();
  expect((await process()).css).toContain("101px");
  writeFileSync(flag, "reject");
  writeFileSync(entry, '@presets "./b.mjs"; @teacss;');
  if (phase === "construction") await expect(process()).rejects.toThrow("rejected B");
  else expect((await process()).css).toContain("101px");
  rmSync(flag);
  writeFileSync(entry, failingEntry);
  expect((await process()).css).toContain("101px");
  expect((await process()).css).toContain("101px");
  logs.check("failed C");
});
