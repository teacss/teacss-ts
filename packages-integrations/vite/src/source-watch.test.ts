import { expect, it, spyOn } from "bun:test";
import * as nativeFs from "node:fs";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build, createServer } from "vite";
import { captureLogs } from "../../../scripts/test-logs";
import { pluginTeacss } from "./index";

// Bun's CSS bundler merges equal rules, so `.probe` may sit inside a selector list.
const probeDeclares = (css: string, property: "padding" | "margin") => new RegExp(String.raw`\.probe(?![\w-])[^{}]*\{[^}]*\b${property}\b`).test(css);

for (const mode of ["dev", "build"] as const) {
  it.each(["existing", "empty", "missing", "exact", "symlink", "symlink-exact", "nested", "nested-empty", "file-alias"])(
    `updates %s external source declarations through native Vite ${mode} watch`,
    async (shape) => {
      const local = mkdtempSync(join(tmpdir(), "teacss-vite-source-"));
      const fileAlias = shape === "file-alias";
      const nested = shape.startsWith("nested");
      const linked = nested || shape.startsWith("symlink");
      const external = realpathSync(mkdtempSync(join(tmpdir(), "teacss-vite-external-")));
      const sourceRoot = join(external, "sources");
      const physicalParent = mkdtempSync(join(tmpdir(), "teacss-vite-symlink-target-"));
      const physicalRoot = linked || fileAlias ? join(physicalParent, "target") : sourceRoot;
      const alias = fileAlias ? join(sourceRoot, "defs.css") : nested ? join(sourceRoot, "nested", "alias") : sourceRoot;
      const file = fileAlias ? join(physicalRoot, "defs.css") : join(alias, "defs.css");
      const out = join(local, "dist");
      const declarations = (rule: string) => `@shortcut external-probe "${rule}:rule"; @safelist "external-probe";`;
      if (shape !== "missing") mkdirSync(physicalRoot);
      if (nested) mkdirSync(join(sourceRoot, "nested"), { recursive: true });
      if (fileAlias) {
        mkdirSync(sourceRoot);
        symlinkSync(file, alias);
      }
      if (linked) symlinkSync(physicalRoot, alias);
      if (shape === "existing" || fileAlias || (linked && shape !== "nested-empty")) writeFileSync(file, declarations("first"));
      writeFileSync(join(local, "preset.mjs"), 'export default { name: "fixture", rules: [["first:rule", { width: "101px" }], ["next:rule", { width: "102px" }], ["loaded:rule", { height: "201px" }], ["unloaded:rule", { height: "999px" }]] };');
      writeFileSync(join(local, "sources.css"), `@source "${shape.endsWith("exact") ? file : `${sourceRoot}/**/*`}"; @source "!${sourceRoot}/ignored.css";`);
      writeFileSync(join(local, "index.css"), '@presets "./preset.mjs"; @import "./sources.css"; @teacss;');
      writeFileSync(join(local, "index.html"), '<script type="module" src="/main.js"></script>');
      writeFileSync(join(local, "main.js"), '// @teacss-include\nimport "virtual:teacss.css"; console.log("loaded:rule");');
      const plugins = pluginTeacss(join(local, "index.css"));
      let readCss: () => Promise<string>;
      let close: () => Promise<void>;
      let watchError: unknown;
      let completed = 0;
      if (mode === "dev") {
        const server = await createServer({ root: local, configFile: false, logLevel: "silent", plugins, server: { middlewareMode: true } });
        await server.transformRequest("/main.js");
        readCss = async () => (await server.transformRequest("/__tea.css"))?.code ?? "";
        close = () => server.close();
      } else {
        const result = await build({ root: local, configFile: false, logLevel: "silent", plugins, build: { outDir: out, watch: {}, minify: false, manifest: true } });
        if (!("on" in result)) throw new Error("Expected a Vite build watcher");
        result.on("event", (event) => {
          if (event.code === "ERROR") watchError = event.error;
          if (event.code === "END") completed++;
        });
        readCss = async () => {
          if (!completed) return "";
          try {
            const manifest = JSON.parse(readFileSync(join(out, ".vite", "manifest.json"), "utf8"));
            return manifest["index.html"].css.map((file: string) => readFileSync(join(out, file), "utf8")).join("\n");
          } catch {
            return "";
          }
        };
        close = () => result.close();
      }
      const waitCss = async (width?: number) => {
        let css = "";
        for (let poll = 0; poll < 400; poll++) {
          if (watchError) throw watchError;
          css = await readCss();
          if (css.includes("201px") && (width === undefined ? !css.includes("external-probe") : css.includes("external-probe") && css.includes(`${width}px`))) break;
          await Bun.sleep(20);
        }
        expect(css).toContain("201px");
        expect(css.includes("external-probe")).toBe(width !== undefined);
        if (width !== undefined) expect(css).toContain(`${width}px`);
        expect(css).not.toContain("999px");
      };
      try {
        await waitCss(shape === "existing" || fileAlias || (linked && shape !== "nested-empty") ? 101 : undefined);
        mkdirSync(sourceRoot, { recursive: true });
        writeFileSync(join(sourceRoot, "ignored.css"), '@shortcut ignored "unloaded:rule"; @safelist "ignored";');
        writeFileSync(join(sourceRoot, "unloaded.js"), '// @teacss-include\nconsole.log("unloaded:rule");');
        writeFileSync(file, declarations("next"));
        await waitCss(102);
        writeFileSync(file, declarations("first"));
        await waitCss(101);
        rmSync(file);
        await waitCss();
        writeFileSync(file, declarations("next"));
        await waitCss(102);
        rmSync(physicalRoot, { recursive: true });
        await waitCss();
        mkdirSync(physicalRoot);
        writeFileSync(file, declarations("first"));
        await waitCss(101);
        if (linked || fileAlias) {
          const replacement = join(physicalParent, "replacement");
          mkdirSync(replacement);
          writeFileSync(join(replacement, "defs.css"), declarations("next"));
          rmSync(alias);
          symlinkSync(fileAlias ? join(replacement, "defs.css") : replacement, alias);
          await waitCss(102);
          writeFileSync(join(physicalRoot, "defs.css"), declarations("first"));
          await waitCss(102);
        }
      } finally {
        await close();
        rmSync(local, { recursive: true, force: true });
        rmSync(physicalParent, { recursive: true, force: true });
        rmSync(external, { recursive: true, force: true });
      }
    },
    65000,
  );
}

it.each(["factory", "staging", "permanent factory failure"])(
  "settles declarations created during a failed Vite %s reload",
  async (phase) => {
    const logs = captureLogs();
    const local = mkdtempSync(join(tmpdir(), "teacss-vite-recovery-race-"));
    const external = mkdtempSync(join(tmpdir(), "teacss-vite-recovery-external-"));
    const file = join(external, "defs.css");
    const entry = join(local, "index.css");
    const attemptsRoot = mkdtempSync(join(tmpdir(), "teacss-attempt-count-"));
    const calls = join(attemptsRoot, "attempts.txt");
    const permanent = phase === "permanent factory failure";
    const rules = '[["base:rule", { width: "101px" }], ["next:rule", { width: "137px" }]]';
    writeFileSync(join(local, "base.mjs"), `export default { name: "base", rules: ${rules} };`);
    const mutate = `if (!existsSync(${JSON.stringify(file)})) { writeFileSync(${JSON.stringify(file)}, '@shortcut gate "next:rule"; @safelist "gate";'); await new Promise(resolve => setTimeout(resolve, 300)); throw new Error("injected reload failure"); }`;
    writeFileSync(
      join(local, "next.mjs"),
      `import { appendFileSync, existsSync, writeFileSync } from "node:fs"; export default ${permanent || phase === "factory" ? `async () => { appendFileSync(${JSON.stringify(calls)}, "."); await new Promise(resolve => setTimeout(resolve, 100)); ${mutate} ${permanent ? 'throw new Error("permanent failure");' : ""} return { name: "next", rules: ${rules} }; }` : `{ name: "next", rules: ${rules}, async configResolved(config) { if (config.content?.filesystem?.length) { ${mutate} } } }`};`,
    );
    writeFileSync(entry, '@presets "./base.mjs"; @safelist "base:rule"; @teacss;');
    writeFileSync(join(local, "main.js"), '// @teacss-include\nimport "virtual:teacss.css";');
    const server = await createServer({ root: local, configFile: false, logLevel: "silent", plugins: pluginTeacss(entry), server: { middlewareMode: true } });
    try {
      await server.transformRequest("/main.js");
      expect((await server.transformRequest("/__tea.css"))?.code).toContain("101px");
      writeFileSync(entry, `@presets "./next.mjs"; @source "${external}/**/*.css"; @teacss;`);
      let css = "";
      for (let poll = 0; poll < 150; poll++) {
        try {
          css = (await server.transformRequest("/__tea.css"))?.code ?? "";
        } catch {}
        if (permanent) {
          try {
            if (readFileSync(calls, "utf8").length >= 2) break;
          } catch {}
        } else if (css.includes("137px")) break;
        await Bun.sleep(20);
      }
      if (permanent) {
        expect(readFileSync(calls, "utf8").length).toBeGreaterThanOrEqual(2);
        await Bun.sleep(500);
        const settled = readFileSync(calls, "utf8").length;
        await Bun.sleep(300);
        expect(readFileSync(calls, "utf8").length).toBe(settled);
        expect(css).not.toContain("137px");
      } else {
        expect(css).toContain("137px");
        expect(css).toContain(".gate");
      }
      // A staging failure is not reported through consola.
      logs.check(...(phase === "staging" ? [] : permanent ? ["injected reload failure", "permanent failure"] : ["injected reload failure"]));
    } finally {
      await server.close();
      rmSync(attemptsRoot, { recursive: true, force: true });
      rmSync(local, { recursive: true, force: true });
      rmSync(external, { recursive: true, force: true });
    }
  },
  10000,
);

it.each(["dev", "build"] as const)(
  "replaces an errored native Vite %s declaration watcher before observing a future nested member",
  async (mode) => {
    const local = nativeFs.realpathSync(nativeFs.mkdtempSync(join(tmpdir(), "teacss-native-error-")));
    const external = nativeFs.realpathSync(nativeFs.mkdtempSync(join(tmpdir(), "teacss-native-error-source-")));
    nativeFs.mkdirSync(join(external, "nested"));
    nativeFs.mkdirSync(join(external, "unseen"));
    const entry = join(local, "index.css");
    const entryText = `@presets "./preset.mjs"; @source "${external}/**/*.css"; @safelist "control:rule"; @teacss;`;
    nativeFs.writeFileSync(entry, entryText);
    nativeFs.writeFileSync(join(external, "nested", "defs.css"), '@shortcut original "first:rule"; @safelist "original";');
    nativeFs.writeFileSync(join(local, "preset.mjs"), 'export default { name: "fixture", rules: [["first:rule", { width: "101px" }], ["future:rule", { width: "103px" }], ["control:rule", { height: "201px" }]] };');
    const handles: nativeFs.FSWatcher[] = [];
    const closed = new Set<nativeFs.FSWatcher>();
    const watch = nativeFs.watch;
    const intercepted = spyOn(nativeFs, "watch").mockImplementation(((...args: Parameters<typeof nativeFs.watch>) => {
      const handle = watch(...args);
      const options: unknown = args[1];
      if (String(args[0]) === external && typeof options === "object" && options !== null && "recursive" in options && options.recursive) {
        handles.push(handle);
        handle.on("close", () => closed.add(handle));
      }
      return handle;
    }) as typeof nativeFs.watch);
    let close: (() => Promise<void>) | undefined;
    try {
      nativeFs.writeFileSync(join(local, "index.html"), '<script type="module" src="/main.js"></script>');
      nativeFs.writeFileSync(join(local, "main.js"), 'import "virtual:teacss.css";');
      let readCss: () => Promise<string>;
      if (mode === "dev") {
        const server = await createServer({ root: local, configFile: false, logLevel: "silent", plugins: pluginTeacss(entry), server: { middlewareMode: true } });
        close = () => server.close();
        await server.transformRequest("/main.js");
        readCss = async () => (await server.transformRequest("/__tea.css"))?.code ?? "";
      } else {
        const out = join(local, "dist");
        const watcher = await build({ root: local, configFile: false, logLevel: "silent", plugins: pluginTeacss(entry), build: { outDir: out, watch: {}, manifest: true } });
        if (!("on" in watcher)) throw new Error("Expected Vite watcher");
        close = () => watcher.close();
        readCss = async () => {
          try {
            const manifest = JSON.parse(nativeFs.readFileSync(join(out, ".vite", "manifest.json"), "utf8"));
            return manifest["index.html"].css.map((file: string) => nativeFs.readFileSync(join(out, file), "utf8")).join("\n");
          } catch {
            return "";
          }
        };
      }
      let css = "";
      for (let poll = 0; poll < 150; poll++) {
        css = await readCss();
        if (css.includes("101px") && css.includes("201px")) break;
        await Bun.sleep(20);
      }
      expect(css).toContain("101px");
      expect(css).toContain("201px");
      expect(handles).toHaveLength(1);
      const failure = Object.assign(new Error("controlled native watcher fault"), { code: "EIO" });
      handles[0].emit("error", failure);
      for (let poll = 0; poll < 150 && handles.length < 2; poll++) await Bun.sleep(20);
      expect(closed.has(handles[0])).toBe(true);
      expect(handles).toHaveLength(2);
      nativeFs.writeFileSync(join(external, "unseen", "future.css"), '@shortcut future "future:rule"; @safelist "future";');
      for (let poll = 0; poll < 150; poll++) {
        css = await readCss();
        if (css.includes("103px")) break;
        await Bun.sleep(20);
      }
      expect(css).toContain("101px");
      expect(css).toContain("103px");
      expect(css).toContain("201px");
      expect(nativeFs.readFileSync(entry, "utf8")).toBe(entryText);
    } finally {
      await close?.();
      intercepted.mockRestore();
      nativeFs.rmSync(local, { recursive: true, force: true });
      nativeFs.rmSync(external, { recursive: true, force: true });
    }
  },
  15000,
);

it("reloads a Standard-only declaration file", async () => {
  // `@presets "standard"` resolves from the entry, so the fixture lives inside the workspace.
  mkdirSync(join(import.meta.dir, ".tmp"), { recursive: true });
  const local = mkdtempSync(join(import.meta.dir, ".tmp", "standard-decl-"));
  const defs = join(local, "defs");
  mkdirSync(defs);
  writeFileSync(join(defs, "a.css"), '@shortcut probe "p:4"; @safelist "probe";');
  writeFileSync(join(local, "index.css"), '@presets "standard"; @source "./defs/**/*.css"; @teacss;');
  writeFileSync(join(local, "index.html"), '<script type="module" src="/main.js"></script>');
  writeFileSync(join(local, "main.js"), 'import "virtual:teacss.css";');
  const server = await createServer({ root: local, configFile: false, logLevel: "silent", plugins: pluginTeacss(join(local, "index.css")), server: { middlewareMode: true } });
  const readCss = async () => (await server.transformRequest("/__tea.css"))?.code ?? "";
  const waitProbe = async (property: "padding" | "margin", absent: "padding" | "margin") => {
    let css = "";
    for (let poll = 0; poll < 400; poll++) {
      css = await readCss();
      if (probeDeclares(css, property) && !probeDeclares(css, absent)) break;
      await Bun.sleep(20);
    }
    expect(probeDeclares(css, property)).toBe(true);
    expect(probeDeclares(css, absent)).toBe(false);
  };
  try {
    await server.transformRequest("/main.js");
    await waitProbe("padding", "margin");
    writeFileSync(join(defs, "a.css"), '@shortcut probe "m:2"; @safelist "probe";');
    await waitProbe("margin", "padding");
  } finally {
    await server.close();
    rmSync(local, { recursive: true, force: true });
  }
}, 65000);

const WIDTH_PRESET = 'export default { name: "fixture", rules: [[/^w:(\\d+)$/, ([, width]) => ({ width: width + "px" })]] };';

it.each([
  ["inside the root", "./later/deep/theme.css", "proj/later/deep/theme.css"],
  ["outside the root", "../shared/theme.css", "shared/theme.css"],
  ["in a directory outside the root that does not exist yet", "../later/deep/theme.css", "later/deep/theme.css"],
])(
  "reloads when a missing @import %s appears",
  async (_place, specifier, written) => {
    const workspace = realpathSync(mkdtempSync(join(tmpdir(), "teacss-vite-missing-import-")));
    const root = join(workspace, "proj");
    mkdirSync(root);
    mkdirSync(join(workspace, "shared"));
    writeFileSync(join(root, "preset.mjs"), WIDTH_PRESET);
    writeFileSync(join(root, "index.css"), `@presets "./preset.mjs"; @import "${specifier}"; @teacss;`);
    writeFileSync(join(root, "main.js"), 'import "virtual:teacss.css";');
    const server = await createServer({ root, configFile: false, logLevel: "silent", plugins: pluginTeacss(), server: { middlewareMode: true }, optimizeDeps: { noDiscovery: true } });
    try {
      await server.transformRequest("/main.js");
      const css = async () => (await server.transformRequest("/__tea.css"))?.code ?? "";
      expect(await css()).not.toContain("19px");
      await Bun.sleep(100);
      const file = join(workspace, written);
      mkdirSync(join(file, ".."), { recursive: true });
      for (let attempt = 0; attempt < 50 && !(await css()).includes("19px"); attempt++) {
        writeFileSync(file, `@safelist "w:19"; /* ${attempt} */`);
        await Bun.sleep(100);
      }
      expect(await css()).toContain("19px");
    } finally {
      await server.close();
      rmSync(workspace, { recursive: true, force: true });
    }
  },
  15000,
);
