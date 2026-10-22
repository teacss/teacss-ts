import { describe, expect, it, spyOn } from "bun:test";
import { spawnSync } from "node:child_process";
import { chmod, mkdir, mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { mergeRsbuildConfig, type RsbuildConfig } from "@rsbuild/core";
import * as core from "@teacss/core";
import { presetOfficial } from "@teacss/preset-official";
import { presetStandard } from "@teacss/preset-standard";
import { consola } from "consola";
import * as lightningcss from "lightningcss";
import { generate, generateEntryCss, optimize, pluginTeacss, resolveMinify, transformCss } from "./plugin";

const CONFIG = { config: { presets: [presetStandard()] } };
const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });

/** Capture the single `api.transform` handler so it can be invoked directly. */
function harness(plugin: ReturnType<typeof pluginTeacss>, addDependency: (file: string) => void = () => {}, addMissingDependency: (file: string) => void = () => {}, addContextDependency: (directory: string) => void = () => {}, environmentConfig: Record<string, unknown> = { mode: "development", output: {} }) {
  let handler!: (d: { code: string; resourcePath: string; environment: any; addDependency: (file: string) => void; addMissingDependency: (file: string) => void; addContextDependency: (directory: string) => void }) => Promise<string | { code: string }>;
  let transformTest: RegExp | RegExp[] | undefined;
  let beforeCompile: ((context: { environment: { name: string } }) => void | Promise<void>) | undefined;
  plugin.setup({
    modifyRsbuildConfig() {},
    modifyBundlerChain() {},
    modifyRspackConfig() {},
    transform: (options: { test?: RegExp | RegExp[] }, fn: typeof handler) => {
      transformTest = options.test;
      handler = fn;
    },
    onBeforeEnvironmentCompile: (fn: typeof beforeCompile) => (beforeCompile = fn),
    logger: { warn() {}, info() {} },
  } as any);
  const matchesTransform = (resourcePath: string) => {
    const tests = Array.isArray(transformTest) ? transformTest : transformTest ? [transformTest] : [];
    return tests.some((test) => {
      test.lastIndex = 0;
      const matched = test.test(resourcePath);
      test.lastIndex = 0;
      return matched;
    });
  };
  const run = (code: string, resourcePath: string, environmentName = "web") => {
    if (!matchesTransform(resourcePath)) return Promise.resolve(code);
    return handler({ code, resourcePath, environment: { name: environmentName, config: environmentConfig }, addDependency, addMissingDependency, addContextDependency });
  };
  run.beforeCompile = async (environmentName = "web") => {
    await beforeCompile?.({ environment: { name: environmentName } });
  };
  return run;
}
const text = (r: string | { code: string }) => (typeof r === "string" ? r : r.code);

it("exports only the plugin and the entry compiler", async () => {
  expect(Object.keys(await import("./index")).sort()).toEqual(["generateEntryCss", "makeReadSources", "pluginTeacss"]);
});

describe("@teacss/rsbuild plugin @apply transform", () => {
  it("resolves focused entry configuration and requires explicit Standard", async () => {
    const run = harness(pluginTeacss({ config: { presets: [presetStandard({ preflight: "on-demand" })] }, contents: ["outline-color:focused-900@focus-visible"], optimize: false }));
    await expect(run('@custom focused "blue"; @teacss;', "/proj/index.css")).rejects.toThrow("12 steps");
    const out = text(await run('@presets "standard"; @custom focused "blue"; @teacss;', join(import.meta.dir, "index.css")));
    expect(out).not.toContain("@custom");
    expect(out).toContain("--color-focused-900:var(--color-blue-900)");
    expect(out).not.toContain("--color-focused-900:var(--color-neutral-900)");
  });

  it("keeps on-demand apply dependencies in entry and later CSS modules", async () => {
    const run = harness(pluginTeacss({ config: { presets: [presetStandard({ preflight: "on-demand" })] }, contents: ['<div class="panel" />'], optimize: false }));
    const entry = text(await run("@teacss; .panel{ @apply p:4; }", "/proj/index.css"));
    expect(entry.includes("--spacing:0.25rem")).toEqual(true);
    expect(entry.includes(".p\\:4")).toEqual(false);

    const module = text(await run(".panel{ @apply bg-color:red-500; }", "/proj/panel.css"));
    expect(module.includes("--color-red-500:")).toEqual(true);
    expect(module.includes(".bg-color\\:red-500")).toEqual(false);
    const updated = text(await run(".panel{ @apply p:2; }", "/proj/panel.css"));
    expect(updated.includes("--spacing:0.25rem")).toEqual(true);
    expect(updated.includes("--color-red-500:")).toEqual(false);
  });

  it("inlines @apply in a non-entry .css that merely mentions @teacss in a comment", async () => {
    const run = harness(pluginTeacss(CONFIG));
    // The substring `@teacss` in a comment must NOT mark this as the entry.
    const out = text(await run("/* see @teacss docs */\n.btn{ @apply p:4; }", "/proj/src/button.css"));
    expect(out).toContain("padding:");
    expect(out).not.toContain("@apply");
  });

  it("splices the entry (index.css with a real @teacss directive)", async () => {
    const run = harness(pluginTeacss({ ...CONFIG, contents: ['<div class="p:4" />'] }));
    const out = text(await run("@teacss;", "/proj/index.css"));
    expect(out).not.toContain("@teacss;");
    expect(out).toContain("padding"); // generated utility spliced in
  });

  it("honors a safelist-only entry with an inline programmatic preset", async () => {
    const run = harness(pluginTeacss({ ...CONFIG, contents: [] }));
    const out = text(await run('@safelist "p:4";\n@teacss;', "/proj/index.css"));

    expect(out.includes(".p\\:4")).toEqual(true);
    expect(out.includes("@safelist")).toEqual(false);
  });

  it("keeps a custom non-CSS entry test reachable when @apply is enabled", async () => {
    const run = harness(pluginTeacss({ ...CONFIG, contents: ['<div class="p:4" />'], test: /main\.pcss$/ }));
    const out = text(await run("@teacss;", "/proj/main.pcss"));

    expect(out.includes("@teacss")).toEqual(false);
    expect(out.includes("padding")).toEqual(true);
  });

  it("does not treat strings, nested rules, or similarly named at-rules as the entry", async () => {
    const run = harness(pluginTeacss(CONFIG));
    const input = `.example { content: "@teacss;"; }\n@media (width > 40rem) { @teacss; }\n@teacss-other;`;
    expect(text(await run(input, "/proj/index.css"))).toEqual(input);
  });

  it("ignores config-directive text in comments when choosing the entry path", async () => {
    const run = harness(pluginTeacss({ ...CONFIG, contents: ['<div class="p:4" />'] }));
    const out = text(await run('/* @presets "missing"; */\n@teacss;', "/proj/index.css"));
    expect(out).toContain("padding");
    expect(out).toContain('/* @presets "missing"; */');
  });

  it("handles stateful entry and apply filters consistently across files", async () => {
    const runEntry = harness(pluginTeacss({ ...CONFIG, contents: ['<div class="p:4" />'], test: /index\.css$/g }));
    expect(text(await runEntry("@teacss;", "/a/index.css"))).toContain("padding");
    expect(text(await runEntry("@teacss;", "/b/index.css"))).toContain("padding");

    const runApply = harness(pluginTeacss({ ...CONFIG, apply: { test: /\.css$/g } }));
    expect(text(await runApply(".a{ @apply p:4; }", "/a.css"))).toContain("padding");
    expect(text(await runApply(".b{ @apply p:4; }", "/b.css"))).toContain("padding");
  });

  it("does not resolve TeaCSS config for ordinary non-entry CSS", async () => {
    let presetResolutions = 0;
    const run = harness(
      pluginTeacss({
        config: {
          presets: [
            () => {
              presetResolutions++;
              return presetStandard();
            },
          ],
        },
      }),
    );
    const css = ".button{color:red}";

    expect(text(await run(css, "/proj/button.css"))).toEqual(css);
    expect(presetResolutions).toEqual(0);
  });

  it("registers every official preset alias as a watch dependency", async () => {
    for (const [alias, packageName] of [
      ["standard", "@teacss/preset-standard"],
      ["icons", "@teacss/preset-icons"],
      ["official", "@teacss/preset-official"],
    ] as const) {
      const dependencies: string[] = [];
      const root = await mkdtemp(join(tmpdir(), `teacss-rsbuild-${alias}-facade-`));
      const facadeDirectory = join(root, "node_modules/teacss");
      const presetDirectory = join(facadeDirectory, "node_modules", packageName);
      const presetEntry = join(presetDirectory, "index.mjs");

      try {
        await mkdir(presetDirectory, { recursive: true });
        await writeFile(join(facadeDirectory, "package.json"), JSON.stringify({ name: "teacss", exports: { "./package.json": "./package.json" } }));
        await writeFile(join(presetDirectory, "package.json"), JSON.stringify({ name: packageName, type: "module", exports: "./index.mjs" }));
        await writeFile(presetEntry, `export default { name: "nested-${alias}" };\n`);
        const run = harness(pluginTeacss(), (file) => dependencies.push(file));

        await run(`@presets "${alias}";\n@teacss;`, join(root, "index.css"));

        const resolvedPresetEntry = await realpath(presetEntry);
        expect(dependencies.includes(presetEntry) || dependencies.includes(resolvedPresetEntry)).toEqual(true);

        dependencies.length = 0;
        await writeFile(join(root, "shared.css"), `@presets "${alias}";`);
        await run('@import "./shared.css";\n@teacss;', join(root, "index.css"));
        expect(dependencies.includes(presetEntry) || dependencies.includes(resolvedPresetEntry)).toEqual(true);
      } finally {
        await rm(root, { recursive: true, force: true });
      }
    }
  });

  it("registers a stable context dependency for @source include globs", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-source-context-"));
    const entryDirectory = join(root, "[app]");
    const sourceDirectory = join(entryDirectory, "content");
    await mkdir(sourceDirectory, { recursive: true });
    await writeFile(join(entryDirectory, "preset.mjs"), 'export default { name: "source-context" };\n');
    const contexts: string[] = [];
    const run = harness(
      pluginTeacss(),
      () => {},
      () => {},
      (directory) => contexts.push(directory),
    );

    try {
      await run('@presets "./preset.mjs";\n@source "./content/**/*.html";\n@source "!./content/**/*.stories.html";\n@teacss;', join(entryDirectory, "index.css"));

      expect(contexts.includes(sourceDirectory)).toEqual(true);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("honors an explicit @source inside a default-ignored directory", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-explicit-ignored-source-"));
    const sourceDirectory = join(root, "node_modules", "fixture");
    await mkdir(sourceDirectory, { recursive: true });
    await writeFile(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [["p:4", { padding: "1rem" }]] };\n');
    await writeFile(join(sourceDirectory, "content.html"), '<div class="p:4"></div>\n');
    const run = harness(pluginTeacss());

    try {
      const output = text(await run('@presets "./preset.mjs";\n@source "./node_modules/fixture/**/*.html";\n@teacss;\n', join(root, "index.css")));
      const runWithIgnore = harness(pluginTeacss({ ignore: ["**/node_modules/**"] }));
      const ignoredOutput = text(await runWithIgnore('@presets "./preset.mjs";\n@source "./node_modules/fixture/**/*.html";\n@teacss;\n', join(root, "index.css")));

      expect(output.includes(".p\\:4")).toEqual(true);
      expect(ignoredOutput.includes(".p\\:4")).toEqual(false);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("scans and watches imported source globs with their exclusions", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-imported-sources-"));
    const styles = join(root, "styles");
    const content = join(styles, "content");
    const dependencies: string[] = [];
    const contexts: string[] = [];
    try {
      await mkdir(content, { recursive: true });
      await writeFile(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [["test:included", { color: "red" }], ["test:excluded", { color: "blue" }]] };');
      await writeFile(join(styles, "sources.css"), '@source "./content/**/*.html";\n@source "!./content/**/*.draft.html";');
      await writeFile(join(content, "page.html"), '<div class="test:included"></div>');
      await writeFile(join(content, "page.draft.html"), '<div class="test:excluded"></div>');
      const run = harness(
        pluginTeacss(),
        (file) => dependencies.push(file),
        () => {},
        (directory) => contexts.push(directory),
      );
      const output = text(await run('@presets "./preset.mjs";\n@import "./styles/sources.css";\n@teacss;', join(root, "index.css")));

      expect(output.includes(".test\\:included{")).toEqual(true);
      expect(output.includes(".test\\:excluded{")).toEqual(false);
      expect(dependencies.includes(join(content, "page.html"))).toEqual(true);
      expect(contexts.includes(content)).toEqual(true);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("uses inline contents for an entry that declares its own preset", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-entry-contents-"));
    try {
      await writeFile(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [["inline:token", { color: "red" }], ["disk:token", { color: "blue" }]] };');
      await writeFile(join(root, "page.html"), '<div class="disk:token"></div>');
      const run = harness(pluginTeacss({ contents: ['<div class="inline:token"></div>'] }));
      const output = text(await run('@presets "./preset.mjs";\n@source "./*.html";\n@teacss;', join(root, "index.css")));

      expect(output.includes(".inline\\:token{")).toEqual(true);
      expect(output.includes(".disk\\:token{")).toEqual(false);
      const empty = harness(pluginTeacss({ contents: [] }));
      expect(text(await empty('@presets "./preset.mjs";\n@source "./*.html";\n@teacss;', join(root, "index.css"))).includes(".disk\\:token{")).toEqual(false);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("uses implicit discovery when an entry has a preset but no source directive", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-entry-default-sources-"));
    const contexts: string[] = [];
    try {
      await mkdir(join(root, "dist"));
      await writeFile(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [["page:token", { color: "red" }], ["output:token", { color: "blue" }]] };');
      await writeFile(join(root, "page.html"), '<div class="page:token"></div>');
      await writeFile(join(root, "dist", "output.html"), '<div class="output:token"></div>');
      const run = harness(
        pluginTeacss(),
        () => {},
        () => {},
        (directory) => contexts.push(directory),
      );
      const output = text(await run('@presets "./preset.mjs";\n@teacss;', join(root, "index.css")));

      expect(output.includes(".page\\:token{")).toEqual(true);
      expect(output.includes(".output\\:token{")).toEqual(false);
      expect(contexts.includes(root)).toEqual(true);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("resolves an import-only entry from transform input and shares it with apply", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-import-only-entry-"));
    try {
      await writeFile(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [["imported:token", { color: "red" }]] };');
      await writeFile(join(root, "config.css"), '@presets "./preset.mjs";\n@source "./*.html";');
      await writeFile(join(root, "page.html"), '<div class="imported:token"></div>');
      const run = harness(pluginTeacss({ ...CONFIG, cwd: root }));
      const output = text(await run('@import "./config.css";\n.example { @apply imported:token; }\n@teacss;', join(root, "index.css")));

      expect(output.includes(".imported\\:token{")).toEqual(true);
      expect(output.includes(".example { color:red; }")).toEqual(true);
      expect(text(await run(".other { @apply imported:token; }", join(root, "other.css")))).toEqual(".other { color:red; }");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("preserves programmatic config for ordinary imports and imported safelists", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-import-fallback-"));
    try {
      await writeFile(join(root, "plain.css"), ".plain { color: red }");
      await writeFile(join(root, "safelist.css"), '@safelist "p:4";');
      const run = harness(pluginTeacss({ ...CONFIG, contents: ['<div class="m:2"></div>'] }));
      const plain = text(await run('@import "./plain.css";\n@teacss;', join(root, "index.css")));
      const safelist = text(await run('@import "./safelist.css";\n@teacss;', join(root, "index.css")));

      expect(plain.includes(".m\\:2{")).toEqual(true);
      expect(safelist.includes(".m\\:2{")).toEqual(true);
      expect(safelist.includes(".p\\:4{")).toEqual(true);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("registers and reloads a local preset dependency graph", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-preset-graph-"));
    const entry = join(root, "index.css");
    const preset = join(root, "preset.mjs");
    const dependency = join(root, "dependency.mjs");
    await writeFile(dependency, 'export const color = "red";\n');
    await writeFile(preset, 'import { color } from "./dependency.mjs";\nexport default { name: "brand", rules: [["brand:rule", { color }]] };\n');
    const entryCss = '@presets "./preset.mjs";\n.brand { @apply brand:rule; }\n@teacss;';
    await writeFile(entry, entryCss);
    const dependencies: string[] = [];
    const run = harness(pluginTeacss(), (file) => dependencies.push(file));

    try {
      const first = text(await run(entryCss, entry));
      expect(first.includes("color:red")).toEqual(true);
      expect(dependencies.includes(await realpath(preset))).toEqual(true);
      expect(dependencies.includes(await realpath(dependency))).toEqual(true);

      await writeFile(dependency, 'export const color = "blue";\n');
      await run.beforeCompile();
      const second = text(await run(entryCss, entry));
      expect(second.includes("color:blue")).toEqual(true);
      expect(second.includes("color:red")).toEqual(false);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  describe("entry generator reuse", () => {
    const entryCss = '@presets "./preset.mjs";\n@import "./config.css";\n@source "./src/*";\n@teacss;';
    // Config inputs written within the resolution's clock tick are not trusted for reuse.
    const settle = () => Bun.sleep(10);

    async function fixture() {
      const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-entry-reuse-"));
      await mkdir(join(root, "src"));
      await writeFile(join(root, "preset.mjs"), 'export default { name: "brand", rules: [["a:rule", { color: "red" }], ["b:rule", { color: "blue" }], ["c:rule", { color: "green" }]] };\n');
      await writeFile(join(root, "config.css"), '@safelist "a:rule";\n');
      await writeFile(join(root, "src", "page.html"), "<div></div>");
      await writeFile(join(root, "index.css"), entryCss);
      await settle();
      return root;
    }

    it("reuses the generator when only scanned sources change", async () => {
      const root = await fixture();
      const createGenerator = spyOn(core, "createGenerator");
      try {
        const run = harness(pluginTeacss());
        const first = text(await run(entryCss, join(root, "index.css")));
        expect(first.includes(".a\\:rule{")).toEqual(true);
        expect(first.includes(".b\\:rule{")).toEqual(false);
        expect(createGenerator.mock.calls.length).toEqual(1);

        await writeFile(join(root, "src", "page.html"), '<div class="b:rule"></div>');
        await run.beforeCompile();
        const second = text(await run(entryCss, join(root, "index.css")));
        expect(second.includes(".b\\:rule{color:blue;}")).toEqual(true);
        expect(createGenerator.mock.calls.length).toEqual(1);
      } finally {
        createGenerator.mockRestore();
        await rm(root, { recursive: true, force: true });
      }
    });

    it("rebuilds the generator when the entry, an imported config, a local preset, or a sourced declaration changes", async () => {
      const root = await fixture();
      const createGenerator = spyOn(core, "createGenerator");
      const run = harness(pluginTeacss());
      const entry = join(root, "index.css");
      const transform = async (code: string) => {
        const before = createGenerator.mock.calls.length;
        const css = text(await run(code, entry));
        await run.beforeCompile();
        expect(text(await run(code, entry))).toEqual(css);
        return { css, created: createGenerator.mock.calls.length - before };
      };
      try {
        expect((await transform(entryCss)).created).toEqual(1);

        const editedEntry = `${entryCss}\n@safelist "b:rule";`;
        const entryEdit = await transform(editedEntry);
        expect(entryEdit.created).toEqual(1);
        expect(entryEdit.css.includes(".b\\:rule{color:blue;}")).toEqual(true);

        await writeFile(join(root, "config.css"), '@safelist "c:rule";\n');
        await settle();
        const importEdit = await transform(editedEntry);
        expect(importEdit.created).toEqual(1);
        expect(importEdit.css.includes(".c\\:rule{color:green;}")).toEqual(true);
        expect(importEdit.css.includes(".a\\:rule{")).toEqual(false);

        await writeFile(join(root, "preset.mjs"), 'export default { name: "brand", rules: [["a:rule", { color: "red" }], ["b:rule", { color: "navy" }], ["c:rule", { color: "green" }]] };\n');
        await settle();
        const presetEdit = await transform(editedEntry);
        expect(presetEdit.created).toEqual(1);
        expect(presetEdit.css.includes(".b\\:rule{color:navy;}")).toEqual(true);

        await writeFile(join(root, "src", "extra.css"), '@safelist "a:rule";\n');
        await settle();
        const declarationEdit = await transform(editedEntry);
        expect(declarationEdit.created).toEqual(1);
        expect(declarationEdit.css.includes(".a\\:rule{color:red;}")).toEqual(true);
      } finally {
        createGenerator.mockRestore();
        await rm(root, { recursive: true, force: true });
      }
    });
  });

  it("keeps the last good package preset while its built entry is replaced", () => {
    const moduleUrl = pathToFileURL(join(import.meta.dir, "../dist/index.js")).href;
    const script = `
      import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
      import { tmpdir } from "node:os";
      import { join } from "node:path";
      import { pluginTeacss } from ${JSON.stringify(moduleUrl)};

      const root = mkdtempSync(join(tmpdir(), "teacss-rsbuild-package-recovery-"));
      const entry = join(root, "index.css");
      const presetDirectory = join(root, "node_modules", "@fixture", "preset");
      const presetDist = join(presetDirectory, "dist");
      const presetEntry = join(presetDist, "index.mjs");
      const changedPresetDirectory = join(root, "node_modules", "@fixture", "changed");
      const entryCss = '@presets "@fixture/preset";\\n.brand { @apply brand:rule; }\\n@teacss;';
      const changedEntryCss = '@presets "@fixture/changed";\\n.brand { @apply brand:rule; }\\n@teacss;';
      const dependencies = [];
      const missingDependencies = [];
      let transform;
      let beforeCompile;

      try {
        mkdirSync(presetDist, { recursive: true });
        writeFileSync(join(presetDirectory, "package.json"), JSON.stringify({ name: "@fixture/preset", type: "module", exports: "./dist/index.mjs" }));
        writeFileSync(presetEntry, 'export default { name: "brand", rules: [["brand:rule", { color: "red" }]] };\\n');
        mkdirSync(changedPresetDirectory, { recursive: true });
        writeFileSync(join(changedPresetDirectory, "package.json"), JSON.stringify({ name: "@fixture/changed", type: "module", exports: "./dist/index.mjs" }));
        writeFileSync(entry, entryCss);
        const resolvedPresetEntry = realpathSync(presetEntry);

        pluginTeacss().setup({
          modifyRsbuildConfig() {},
          modifyBundlerChain() {},
          modifyRspackConfig() {},
          transform(_options, handler) {
            transform = handler;
          },
          onBeforeEnvironmentCompile(handler) {
            beforeCompile = handler;
          },
          logger: { info() {}, warn() {} },
        });
        const run = (code = entryCss) =>
          transform({
            code,
            resourcePath: entry,
            environment: { name: "web", config: { mode: "development", output: {} } },
            addDependency: (file) => dependencies.push(file),
            addMissingDependency: (file) => missingDependencies.push(file),
            addContextDependency() {},
          });
        const css = (result) => (typeof result === "string" ? result : result.code);

        const first = css(await run());
        await beforeCompile({ environment: { name: "web" } });
        let changedPresetRejected = false;
        try {
          await run(changedEntryCss);
        } catch {
          changedPresetRejected = true;
        }
        rmSync(presetDist, { recursive: true, force: true });
        await beforeCompile({ environment: { name: "web" } });
        const recovered = css(await run());
        mkdirSync(presetDist, { recursive: true });
        writeFileSync(presetEntry, 'export default { name: "brand-rebuilt", rules: [["brand:rule", { color: "blue" }]] };\\n');
        await beforeCompile({ environment: { name: "web" } });
        const rebuilt = css(await run());

        console.log(
          JSON.stringify({
            changedPresetRejected,
            firstRed: first.includes("color:red"),
            initiallyWatched: dependencies.includes(presetEntry) || dependencies.includes(resolvedPresetEntry),
            missingWatched: missingDependencies.includes(presetEntry) || missingDependencies.includes(resolvedPresetEntry),
            rebuiltBlue: rebuilt.includes("color:blue"),
            rebuiltRed: rebuilt.includes("color:red"),
            recoveredRed: recovered.includes("color:red"),
          }),
        );
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    `;
    // The opt-in engine stats line is a diagnostic, not a child failure.
    const { TEACSS_ENGINE_STATS: _stats, ...env } = process.env;
    const result = spawnSync("node", ["--no-warnings", "--experimental-strip-types", "--input-type=module", "--eval", script], { encoding: "utf8", env });

    // Under TEACSS_ENGINE=rust the child reports the preset's rules fallback once; it is not a failure.
    const stderr = result.stderr.replace(/^\[warn\] \[teacss\] engine: falling back to the TypeScript engine \([^)]*\)\n/gm, "");
    expect({ status: result.status, stderr }).toEqual({ status: 0, stderr: "" });
    expect(JSON.parse(result.stdout.trim())).toEqual({
      changedPresetRejected: true,
      firstRed: true,
      initiallyWatched: true,
      missingWatched: true,
      rebuiltBlue: true,
      rebuiltRed: false,
      recoveredRed: true,
    });
  });

  it("keeps the last good in-memory entry and watches a missing transitive dependency", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-entry-recovery-"));
    const entry = join(root, "index.css");
    const preset = join(root, "preset.mjs");
    const dependency = join(root, "dependency.mjs");
    const missing = join(await realpath(root), "missing.mjs");
    const entryCss = '@presets "./preset.mjs";\n.brand { @apply brand:rule; }\n@teacss;';
    await writeFile(dependency, 'export const color = "red";\n');
    await writeFile(preset, 'import { color } from "./dependency.mjs";\nexport default { name: "brand", rules: [["brand:rule", { color }]] };\n');
    await writeFile(entry, entryCss);
    const dependencies: string[] = [];
    const missingDependencies: string[] = [];
    const run = harness(
      pluginTeacss(),
      (file) => dependencies.push(file),
      (file) => missingDependencies.push(file),
    );

    try {
      const first = text(await run(entryCss, entry));
      expect(first.includes("color:red")).toEqual(true);

      await writeFile(dependency, 'export { color } from "./missing.mjs";\n');
      await run.beforeCompile();
      const recovered = text(await run(entryCss, entry));
      expect(recovered.includes("color:red")).toEqual(true);
      expect(missingDependencies.includes(missing)).toEqual(true);
      expect(dependencies.includes(missing)).toEqual(false);

      await writeFile(missing, 'export const color = "blue";\n');
      await run.beforeCompile();
      const created = text(await run(entryCss, entry));
      expect(created.includes("color:blue")).toEqual(true);
      expect(created.includes("color:red")).toEqual(false);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("watches a missing transitive dependency when the first in-memory entry fails", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-entry-first-failure-"));
    const entry = join(root, "index.css");
    const preset = join(root, "preset.mjs");
    const missing = join(await realpath(root), "missing.mjs");
    const entryCss = '@presets "./preset.mjs";\n@teacss;';
    await writeFile(preset, 'import { color } from "./missing.mjs";\nexport default { name: "brand", rules: [["brand:rule", { color }]] };\n');
    await writeFile(entry, entryCss);
    const dependencies: string[] = [];
    const missingDependencies: string[] = [];
    const run = harness(
      pluginTeacss(),
      (file) => dependencies.push(file),
      (file) => missingDependencies.push(file),
    );
    let rejected = false;

    try {
      await run(entryCss, entry);
    } catch {
      rejected = true;
    } finally {
      await rm(root, { recursive: true, force: true });
    }

    expect(rejected).toEqual(true);
    expect(missingDependencies.includes(missing)).toEqual(true);
    expect(dependencies.includes(missing)).toEqual(false);
  });

  it("registers an existing preset resolution directory as a context dependency", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-entry-directory-"));
    const entry = join(root, "index.css");
    const preset = join(root, "preset.mjs");
    const dependencyDirectory = join(root, "dependency");
    const entryCss = '@presets "./preset.mjs";\n@teacss;';
    await mkdir(dependencyDirectory);
    const resolvedDependencyDirectory = await realpath(dependencyDirectory);
    await writeFile(preset, 'import { color } from "./dependency";\nexport default { name: "brand", rules: [["brand:rule", { color }]] };\n');
    await writeFile(entry, entryCss);
    const dependencies: string[] = [];
    const missingDependencies: string[] = [];
    const contextDependencies: string[] = [];
    const run = harness(
      pluginTeacss(),
      (file) => dependencies.push(file),
      (file) => missingDependencies.push(file),
      (directory) => contextDependencies.push(directory),
    );
    let rejected = false;

    try {
      await run(entryCss, entry);
    } catch {
      rejected = true;
    } finally {
      await rm(root, { recursive: true, force: true });
    }

    expect(rejected).toEqual(true);
    expect(contextDependencies.includes(resolvedDependencyDirectory)).toEqual(true);
    expect(dependencies.includes(resolvedDependencyDirectory)).toEqual(false);
    expect(missingDependencies.includes(resolvedDependencyDirectory)).toEqual(false);
  });

  it("evaluates an inline entry preset once per transform", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-preset-once-"));
    const entry = join(root, "index.css");
    const preset = join(root, "preset.mjs");
    const entryCss = '@presets "./preset.mjs";\n.brand { @apply brand:rule; }\n@teacss;';
    await writeFile(preset, 'globalThis.__teacssRsbuildPresetLoads = (globalThis.__teacssRsbuildPresetLoads ?? 0) + 1;\nexport default { name: "brand", rules: [["brand:rule", { color: "red" }]] };\n');
    await writeFile(entry, entryCss);
    (globalThis as any).__teacssRsbuildPresetLoads = 0;

    try {
      const run = harness(pluginTeacss());
      const output = text(await run(entryCss, entry));

      expect(output.includes("color:red")).toEqual(true);
      expect((globalThis as any).__teacssRsbuildPresetLoads).toEqual(1);
    } finally {
      delete (globalThis as any).__teacssRsbuildPresetLoads;
      await rm(root, { recursive: true, force: true });
    }
  });

  it("registers the CSS entry as a dependency of non-entry @apply transforms", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-apply-config-"));
    const entry = join(root, "index.css");
    const dependency = join(root, "dependency.mjs");
    await writeFile(dependency, 'export const color = "red";\n');
    await writeFile(join(root, "preset.mjs"), 'import { color } from "./dependency.mjs";\nexport default { name: "brand", rules: [["brand:rule", { color }]] };\n');
    await writeFile(entry, '@presets "./preset.mjs";\n@teacss;\n');
    const dependencies: string[] = [];
    const run = harness(pluginTeacss({ cwd: root, configPath: entry }), (file) => dependencies.push(file));

    try {
      const output = text(await run(".brand { @apply brand:rule; }", join(root, "brand.css")));

      expect(output.includes("color:red")).toEqual(true);
      expect(dependencies.includes(entry)).toEqual(true);
      expect(dependencies.includes(await realpath(join(root, "preset.mjs")))).toEqual(true);
      expect(dependencies.includes(await realpath(dependency))).toEqual(true);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("watches a missing preset when the first non-entry @apply config load fails", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-apply-first-failure-"));
    const entry = join(root, "index.css");
    const missing = join(root, "missing.mjs");
    await writeFile(entry, '@presets "./missing.mjs";\n@teacss;\n');
    const dependencies: string[] = [];
    const missingDependencies: string[] = [];
    const run = harness(
      pluginTeacss({ cwd: root, configPath: entry }),
      (file) => dependencies.push(file),
      (file) => missingDependencies.push(file),
    );
    let rejected = false;

    try {
      try {
        await run(".brand { @apply brand:rule; }", join(root, "brand.css"));
      } catch {
        rejected = true;
      }

      expect(rejected).toEqual(true);
      expect(dependencies.includes(entry)).toEqual(true);
      expect(missingDependencies.includes(missing)).toEqual(true);

      await writeFile(missing, 'export default { name: "created", rules: [["brand:rule", { color: "blue" }]] };\n');
      await run.beforeCompile();
      const created = text(await run(".brand { @apply brand:rule; }", join(root, "brand.css")));

      expect(created.includes("color:blue")).toEqual(true);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("reloads file-backed @apply config when an environment recompiles", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-apply-reload-"));
    const entry = join(root, "index.css");
    await writeFile(join(root, "red.mjs"), 'export default { name: "red", rules: [["brand:rule", { color: "red" }]] };\n');
    await writeFile(join(root, "blue.mjs"), 'export default { name: "blue", rules: [["brand:rule", { color: "blue" }]] };\n');
    await writeFile(entry, '@presets "./red.mjs";\n@teacss;\n');
    const run = harness(pluginTeacss({ cwd: root, configPath: entry }));

    try {
      const first = text(await run(".brand { @apply brand:rule; }", join(root, "brand.css")));
      expect(first.includes("color:red")).toEqual(true);

      await writeFile(entry, '@presets "./blue.mjs";\n@teacss;\n');
      await run.beforeCompile();
      const second = text(await run(".brand { @apply brand:rule; }", join(root, "brand.css")));

      expect(second.includes("color:blue")).toEqual(true);
      expect(second.includes("color:red")).toEqual(false);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("keeps the last good file config and watches a missing transitive dependency", async () => {
    const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-apply-recovery-"));
    const entry = join(root, "index.css");
    const preset = join(root, "preset.mjs");
    const dependency = join(root, "dependency.mjs");
    const missing = join(await realpath(root), "missing.mjs");
    await writeFile(dependency, 'export const color = "red";\n');
    await writeFile(preset, 'import { color } from "./dependency.mjs";\nexport default { name: "brand", rules: [["brand:rule", { color }]] };\n');
    await writeFile(entry, '@presets "./preset.mjs";\n@teacss;\n');
    const dependencies: string[] = [];
    const missingDependencies: string[] = [];
    const run = harness(
      pluginTeacss({ cwd: root, configPath: entry }),
      (file) => dependencies.push(file),
      (file) => missingDependencies.push(file),
    );

    try {
      const first = text(await run(".brand { @apply brand:rule; }", join(root, "brand.css")));
      expect(first.includes("color:red")).toEqual(true);

      await writeFile(dependency, 'export { color } from "./missing.mjs";\n');
      await run.beforeCompile();
      const recovered = text(await run(".brand { @apply brand:rule; }", join(root, "brand.css")));
      expect(recovered.includes("color:red")).toEqual(true);
      expect(missingDependencies.includes(missing)).toEqual(true);
      expect(dependencies.includes(missing)).toEqual(false);

      await writeFile(missing, 'export const color = "blue";\n');
      await run.beforeCompile();
      const created = text(await run(".brand { @apply brand:rule; }", join(root, "brand.css")));
      expect(created.includes("color:blue")).toEqual(true);
      expect(created.includes("color:red")).toEqual(false);
      expect(reportError.mock.calls.length).toEqual(1);
      expect(reportError.mock.calls[0]?.[0]).toEqual("[@teacss/config] Error resolving config from the CSS entry:");
      expect(reportError.mock.calls[0]?.[1]).toBeTruthy();
    } finally {
      reportError.mockRestore();
      await rm(root, { recursive: true, force: true });
    }
  });

  it("resolves entry @apply against the current in-memory entry config", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-entry-"));
    const entry = join(root, "index.css");
    await writeFile(join(root, "old.mjs"), 'export default { name: "old", rules: [["old:rule", { color: "red" }]] };\n');
    await writeFile(join(root, "fresh.mjs"), 'export default { name: "fresh", rules: [["fresh:rule", { color: "lime" }]] };\n');
    await writeFile(entry, '@presets "./old.mjs";\n@teacss;\n');

    try {
      const run = harness(pluginTeacss({ cwd: root, configPath: entry }));
      const out = text(await run('@presets "./fresh.mjs";\n.fixture { @apply fresh:rule; }\n@teacss;', entry));
      expect(out).toContain("color:lime");
      expect(out).not.toContain("@apply");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("isolates @apply generators between Rsbuild environments", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-environments-"));
    const webRoot = join(root, "web");
    const nodeRoot = join(root, "node");
    await mkdir(webRoot);
    await mkdir(nodeRoot);
    await writeFile(join(webRoot, "preset.mjs"), 'export default { name: "web", rules: [["brand:rule", { color: "red" }]] };\n');
    await writeFile(join(nodeRoot, "preset.mjs"), 'export default { name: "node", rules: [["brand:rule", { color: "blue" }]] };\n');
    const run = harness(pluginTeacss());

    try {
      await run('@presets "./preset.mjs";\n@teacss;', join(webRoot, "index.css"), "web");
      await run('@presets "./preset.mjs";\n@teacss;', join(nodeRoot, "index.css"), "node");

      const web = text(await run(".web { @apply brand:rule; }", join(webRoot, "style.css"), "web"));
      const node = text(await run(".node { @apply brand:rule; }", join(nodeRoot, "style.css"), "node"));

      expect(web.includes("color:red")).toEqual(true);
      expect(web.includes("color:blue")).toEqual(false);
      expect(node.includes("color:blue")).toEqual(true);
      expect(node.includes("color:red")).toEqual(false);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("isolates @apply generators when one plugin instance is set up twice", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-setups-"));
    const firstRoot = join(root, "first");
    const secondRoot = join(root, "second");
    await mkdir(firstRoot);
    await mkdir(secondRoot);
    await writeFile(join(firstRoot, "preset.mjs"), 'export default { name: "first", rules: [["brand:rule", { color: "red" }]] };\n');
    await writeFile(join(secondRoot, "preset.mjs"), 'export default { name: "second", rules: [["brand:rule", { color: "blue" }]] };\n');
    const plugin = pluginTeacss();
    const runFirst = harness(plugin);
    const runSecond = harness(plugin);

    try {
      await runFirst('@presets "./preset.mjs";\n@teacss;', join(firstRoot, "index.css"));
      await runSecond('@presets "./preset.mjs";\n@teacss;', join(secondRoot, "index.css"));

      const first = text(await runFirst(".first { @apply brand:rule; }", join(firstRoot, "style.css")));
      const second = text(await runSecond(".second { @apply brand:rule; }", join(secondRoot, "style.css")));

      expect(first.includes("color:red")).toEqual(true);
      expect(first.includes("color:blue")).toEqual(false);
      expect(second.includes("color:blue")).toEqual(true);
      expect(second.includes("color:red")).toEqual(false);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});

describe("@teacss/rsbuild transformCss (@apply in .css)", () => {
  it("inlines @apply tokens into the rule's declarations", async () => {
    const out = await transformCss(".btn{ @apply p:4 bg-color:red-500; }", CONFIG);
    expect(out).toContain("padding:");
    expect(out).toContain("background-color:");
    expect(out).not.toContain("@apply");
  });

  it("emits a host-scoped rule for a conditioned @apply token", async () => {
    const out = await transformCss(".btn{ @apply p:4@hover; }", CONFIG);
    expect(out).toContain(".btn:hover{");
    expect(out).toContain("padding:");
    expect(out).not.toContain("@apply");
  });

  it("rewrites @screen and resolves theme() in the same pass", async () => {
    const screen = await transformCss(".a{ @screen md { color: red; } }", CONFIG);
    expect(screen).toContain("@media (min-width: 1024px)");
    const theme = await transformCss(".x{ color: theme('colors.red.500'); }", CONFIG);
    expect(theme).not.toContain("theme(");
  });

  it("fast-bails: CSS without @apply/@screen/theme()/icon() is byte-identical", async () => {
    const css = ".x{ color: red; margin: 0; }";
    expect(await transformCss(css, CONFIG)).toBe(css);
  });

  it("fast-bails before resolving config for ordinary CSS", async () => {
    let presetResolutions = 0;
    const css = ".x{color:red}";
    const options = {
      config: {
        presets: [
          () => {
            presetResolutions++;
            return presetStandard();
          },
        ],
      },
    };

    expect(await transformCss(css, options)).toEqual(css);
    expect(presetResolutions).toEqual(0);
  });
});

describe("@teacss/rsbuild generate", () => {
  it("extracts + generates the utilities used in inline content (no PostCSS)", async () => {
    const { css, utilities, files } = await generate({
      config: { presets: [presetStandard()] },
      contents: [`<div class="p:4 bg-color:red-500 d:flex"></div>`],
    });
    expect(utilities).toBeGreaterThan(0);
    expect(css).toContain(".p\\:4");
    expect(css).toContain(".bg-color\\:red-500");
    expect(css).toContain("--spacing"); // preflight theme var emitted alongside
    expect(files).toEqual([]); // inline content scans no files
  });

  it("only emits utilities that appear in content", async () => {
    const { css } = await generate({
      config: { presets: [presetStandard()] },
      contents: [`<div class="d:flex"></div>`],
    });
    expect(css).toContain(".d\\:flex");
    expect(css).not.toContain(".d\\:grid{");
  });

  it("passes scanned file ids to custom extractors", async () => {
    const { css } = await generate({
      cwd: import.meta.dir,
      config: {
        content: { filesystem: ["__fixtures__/source.tea"] },
        extractors: [
          {
            name: "id-extractor",
            extract({ id }) {
              return id?.endsWith("source.tea") ? ["source:matched"] : [];
            },
          },
        ],
        rules: [["source:matched", { color: "red" }]],
      },
    });

    expect(css.includes(".source\\:matched")).toEqual(true);
  });

  it("resolves @source globs from a nested CSS entry directory", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-nested-entry-"));
    const entryDirectory = join(root, "config");
    const sourceDirectory = join(entryDirectory, "src");
    await mkdir(sourceDirectory, { recursive: true });
    await writeFile(join(entryDirectory, "preset.mjs"), 'export default { name: "fixture", rules: [["p:4", { padding: "1rem" }]] };\n');
    await writeFile(join(entryDirectory, "index.css"), '@presets "./preset.mjs";\n@source "./src/**/*.html";\n@teacss;\n');
    await writeFile(join(sourceDirectory, "content.html"), '<div class="p:4"></div>\n');

    try {
      const result = await generate({ cwd: root, configPath: join("config", "index.css") });

      expect(result.files).toEqual([join(sourceDirectory, "content.html")]);
      expect(result.css.includes(".p\\:4")).toEqual(true);
      expect(result.utilities).toEqual(1);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("scans an explicit @source inside a default-ignored directory", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-generate-explicit-ignored-"));
    const sourceDirectory = join(root, "node_modules", "fixture");
    const source = join(sourceDirectory, "content.html");
    await mkdir(sourceDirectory, { recursive: true });
    await writeFile(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [["p:4", { padding: "1rem" }]] };\n');
    await writeFile(join(root, "index.css"), '@presets "./preset.mjs";\n@source "./node_modules/fixture/**/*.html";\n@teacss;\n');
    await writeFile(source, '<div class="p:4"></div>\n');

    try {
      const result = await generate({ cwd: root, configPath: "index.css" });
      const ignored = await generate({ cwd: root, configPath: "index.css", ignore: ["**/node_modules/**"] });

      expect(result.files).toEqual([source]);
      expect(result.css.includes(".p\\:4")).toEqual(true);
      expect(result.utilities).toEqual(1);
      expect(ignored.files).toEqual([]);
      expect(ignored.utilities).toEqual(0);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("reports unreadable scanned files instead of treating them as empty", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-read-"));
    const source = join(root, "blocked.tea");
    await writeFile(source, '<div class="p:4" />\n');
    await chmod(source, 0);

    try {
      await expect(
        generate({
          cwd: root,
          config: { content: { filesystem: ["blocked.tea"] }, presets: [presetStandard()] },
        }),
      ).rejects.toThrow();
    } finally {
      await chmod(source, 0o600);
      await rm(root, { recursive: true, force: true });
    }
  });
});

describe("@teacss/rsbuild generateEntryCss (entry-driven)", () => {
  const here = import.meta.dir;
  const PRESET = "@teacss/preset-standard";

  it("parses the entry, registers @custom, generates, and splices back", async () => {
    const entry = `@presets "${PRESET}";\n@source "./x/**";\n@custom { --color-brand-500: #0f766e; }\n@teacss;`;
    const readSources = async () => ({ files: ["/abs/a.tsx"], sources: [`<div class="bg-color:brand-500 p:4"></div>`] });
    const { css, files, matched } = await generateEntryCss(entry, { base: here, readSources });

    expect(matched).toBeGreaterThan(0);
    expect(css).toContain("var(--color-brand-500)"); // @custom-registered color resolves
    expect(css).toContain(".p\\:4");
    expect(css).not.toContain("@presets"); // directives stripped
    expect(css).not.toContain("@source");
    expect(css).not.toContain("@custom");
    expect(css).not.toContain("@teacss");
    expect(files).toEqual(["/abs/a.tsx"]); // scanned files surfaced for watch
  });

  it("surfaces unregistered @custom vars for a build-time warning", async () => {
    const entry = `@presets "${PRESET}";\n@custom { --color-brand-500: #0f766e; --totally-random: 1; }\n@teacss;`;
    const { unknown } = await generateEntryCss(entry, { base: here, contents: [] });
    expect(unknown).toEqual(["--totally-random"]); // valid one registers, unknown one reported
  });
});

describe("@teacss/rsbuild optimize", () => {
  it.each([false, true])("preserves authored calculated easing ranges with minify=%s", async (minify) => {
    const authored = ".math{animation-timing-function:cubic-bezier(calc(-1),-2,calc(2),3)}.literal{transition-timing-function:cubic-bezier(-1,-2,2,3)}.tokens{--curve:cubic-bezier(calc(-1),-2,calc(2),3)}";
    const { css, skipped } = await optimize(authored, { minify });
    const compact = css.replace(/\s/g, "");
    expect(compact).toContain("animation-timing-function:cubic-bezier(0,-2,1,3)");
    expect(compact).toContain("transition-timing-function:cubic-bezier(-1,-2,2,3)");
    expect(compact).toContain("--curve:cubic-bezier(calc(-1),-2,calc(2),3)");
    expect(skipped).toBe(0);
    expect((await optimize(css, { minify })).css).toBe(css);
  });

  it("preserves easing feature queries while guarding their declarations", async () => {
    const curve = "cubic-bezier(calc(-1),-2,calc(2),3)";
    const { css } = await optimize(`@import "a.css" supports(animation-timing-function:${curve});@supports (animation-timing-function:${curve}){.a{animation-timing-function:${curve}}}`);
    expect(css).toContain(`supports(animation-timing-function:${curve})`);
    expect(css).toContain(`@supports (animation-timing-function:${curve})`);
    expect(css).toContain(".a{animation-timing-function:cubic-bezier(0,-2,1,3)}");
  });

  it("preserves toggle direction instead of approximating it with language", async () => {
    const generated = await generate({ config: { presets: [presetStandard(), presetOfficial()] }, contents: ["toggle"] });
    const { css, skipped } = await optimize(generated.css);

    expect(css.includes(":dir(rtl)")).toEqual(true);
    expect(css.includes(":lang(")).toEqual(false);
    expect(skipped).toEqual(0);
  });

  it("minifies", async () => {
    const { css } = await optimize(".a {\n  color: red;\n}\n", { targets: { safari: 11 << 16 } });
    expect(css).not.toContain("\n");
    expect(css).toContain("color:red");
  });

  it("adds vendor prefixes from a browserslist (the autoprefixing PostCSS never did)", async () => {
    const { css } = await optimize(".a{user-select:none}", { browserslist: ["safari 11", "chrome 50"] });
    expect(css).toContain("-webkit-user-select");
  });

  it("skips a malformed rule instead of throwing (errorRecovery)", async () => {
    const { css, skipped } = await optimize(".ok{color:red}.bad{width:var(--a b)}", {});
    expect(css).toContain(".ok");
    expect(skipped).toBeGreaterThan(0);
  });

  it("preserves a variable-backed all declaration", async () => {
    const { css, skipped } = await optimize(".reset{all:var(--reset)}", {});
    expect(css).toContain("all:var(--reset)");
    expect(skipped).toEqual(0);
  });

  it("preserves standard position-try rules", async () => {
    const { css, skipped } = await optimize("@position-try --shift { left: auto; right: 12px; }", {});
    expect(css).toContain("@position-try --shift");
    expect(css).toContain("right:12px");
    expect(skipped).toEqual(0);
  });
});

describe("@teacss/rsbuild direction preservation", () => {
  it("keeps native direction matching through the host CSS loader and minimizer", () => {
    let configure: ((config: RsbuildConfig, utils: { mergeRsbuildConfig: typeof mergeRsbuildConfig }) => RsbuildConfig) | undefined;
    pluginTeacss().setup({
      modifyRsbuildConfig: (fn: typeof configure) => (configure = fn),
      modifyBundlerChain() {},
      modifyRspackConfig() {},
      onBeforeEnvironmentCompile() {},
      transform() {},
    } as any);
    const config = configure?.({ tools: { lightningcssLoader: { exclude: { vendorPrefixes: true } } } }, { mergeRsbuildConfig });

    expect(config?.tools?.lightningcssLoader).toEqual({ exclude: { dirSelector: true, vendorPrefixes: true } });
    expect(configure?.({ tools: { lightningcssLoader: false } }, { mergeRsbuildConfig }).tools?.lightningcssLoader).toEqual(false);
  });
});

describe("@teacss/rsbuild production optimize", () => {
  const entry = "@teacss;";
  const plugin = (options: Parameters<typeof pluginTeacss>[0] = {}) => pluginTeacss({ config: { presets: [presetStandard({ preflight: "on-demand" })] }, contents: ['<div class="p:4" />'], ...options });
  const production = (config: Record<string, unknown> = {}) => ({ mode: "production", output: {}, ...config });

  it("leaves a default production build to Rspack's lightningcss loader and minimizer", async () => {
    const transform = spyOn(lightningcss, "transform");
    try {
      const native = text(await harness(plugin(), undefined, undefined, undefined, production())(entry, "/app/index.css"));
      const dev = text(await harness(plugin())(entry, "/app/index.css"));
      expect(transform).not.toHaveBeenCalled();
      expect(native).toBe(dev);
      expect(native).toContain(".p\\:4");
    } finally {
      transform.mockRestore();
    }
  });

  it.each([
    ["the native loader is off", {}, production({ tools: { lightningcssLoader: false } })],
    ["minify is off", {}, production({ output: { minify: false } })],
    ["optimize is set", { optimize: true }, production()],
    ["targets are set", { targets: { chrome: 90 << 16 } }, production()],
  ])("still runs its own pass when %s", async (_case, options, config) => {
    const transform = spyOn(lightningcss, "transform");
    try {
      const out = text(await harness(plugin(options), undefined, undefined, undefined, config)(entry, "/app/index.css"));
      expect(transform).toHaveBeenCalledTimes(1);
      expect(out).toContain(".p\\:4");
    } finally {
      transform.mockRestore();
    }
  });
});

describe("@teacss/rsbuild resolveMinify", () => {
  it("defaults to minify in prod only", () => {
    expect(resolveMinify(undefined, true)).toBe(true);
    expect(resolveMinify(undefined, false)).toBe(false);
  });
  it("respects an explicit boolean", () => {
    expect(resolveMinify(false, true)).toBe(false);
    expect(resolveMinify(true, false)).toBe(false); // boolean true still gated on prod
  });
  it("respects the object form's css field", () => {
    expect(resolveMinify({ css: false }, true)).toBe(false);
    expect(resolveMinify({ css: "always" }, false)).toBe(true);
  });
});

it("both filesystem readers generate external absolute sources and preserve directory expansion", async () => {
  const external = await mkdtemp(join(tmpdir(), "teacss-rsbuild-external-"));
  try {
    await mkdir(join(external, "content"));
    const source = join(external, "content", "page.html");
    const tokens = join(external, "tokens.css");
    await writeFile(source, '<div class="p:4"></div>');
    await writeFile(tokens, '@safelist "m:2";');
    const result = await generate({ cwd: import.meta.dir, config: { presets: [presetStandard()], content: { filesystem: [join(external, "content")] } } });
    expect(result.files).toEqual([source]);
    expect(result.css).toContain("padding:calc(var(--spacing) * 4)");
    const { makeReadSources } = await import("./index");
    const generated = await generateEntryCss(`@presets "standard"; @source "${external}/content"; @source "${tokens}"; @teacss;`, { base: import.meta.dir, readSources: makeReadSources(import.meta.dir) });
    expect(generated.files).toContain(source);
    expect(generated.files).toContain(tokens);
    expect(generated.css).toContain("padding:calc(var(--spacing) * 4)");
    expect(generated.css).toContain("margin:calc(var(--spacing) * 2)");
  } finally {
    await rm(external, { recursive: true, force: true });
  }
});
