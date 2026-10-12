import { expect, it, spyOn } from "bun:test";
import { AsyncLocalStorage } from "node:async_hooks";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "./index";

it.each(["missing", "exact", "existing"])(
  "repairs %s declarations when native callbacks are dropped",
  async (shape) => {
    const scope = new AsyncLocalStorage<boolean>();
    const watch = fs.watch;
    let suppressed = 0;
    const intercepted = spyOn(fs, "watch").mockImplementation(((directory: string, options: fs.WatchOptions, emit: (event: string, filename: string | Buffer | null) => void) => {
      const owned = scope.getStore();
      return watch(directory, options, (event, filename) => {
        if (owned) suppressed++;
        else emit(event, filename);
      });
    }) as typeof fs.watch);
    const local = fs.mkdtempSync(join(tmpdir(), "teacss-cli-integrity-"));
    const external = fs.mkdtempSync(join(tmpdir(), "teacss-integrity-source-"));
    const sourceRoot = join(external, "nested", "sources");
    const file = join(sourceRoot, "defs.css");
    const entry = join(local, "index.css");
    const declaration = (rule: string) => `@shortcut probe "${rule}:rule"; @safelist "probe";`;
    if (shape !== "missing") fs.mkdirSync(sourceRoot, { recursive: true });
    if (shape === "existing") fs.writeFileSync(file, declaration("first"));
    fs.writeFileSync(entry, `@presets "./preset.mjs"; @source "${shape === "exact" ? file : `${sourceRoot}/**/*.css`}"; @teacss;`);
    const calls = join(external, "loads.txt");
    fs.writeFileSync(join(local, "preset.mjs"), `import { appendFileSync } from "node:fs"; export default () => { appendFileSync(${JSON.stringify(calls)}, "."); return { name: "fixture", rules: [["first:rule", { width: "101px" }], ["next:rule", { width: "102px" }]] }; };`);
    let close: (() => Promise<void>) | undefined;
    try {
      await scope.run(true, async () => {
        fs.writeFileSync(join(local, "page.html"), "");
        const output = join(local, "tea.css");
        const session = await build({ cwd: local, patterns: ["page.html"], outFile: output, preflights: false, watch: true });
        close = () => session.dispose();
        const readCss = async () => (fs.existsSync(output) ? fs.readFileSync(output, "utf8") : "");
        const waitCss = async (width?: number) => {
          let css = "";
          for (let poll = 0; poll < 100; poll++) {
            css = await readCss();
            if (width === undefined ? !css.includes(".probe") : css.includes(`${width}px`)) break;
            await Bun.sleep(20);
          }
          expect(css.includes(".probe")).toBe(width !== undefined);
          if (width !== undefined) expect(css).toContain(`${width}px`);
        };
        await waitCss(shape === "existing" ? 101 : undefined);
        await Bun.sleep(650);
        const idleLoads = fs.readFileSync(calls, "utf8");
        const idleBuild = fs.statSync(output).mtimeMs;
        await Bun.sleep(1100);
        expect(fs.readFileSync(calls, "utf8")).toBe(idleLoads);
        expect(fs.statSync(output).mtimeMs).toBe(idleBuild);
        fs.mkdirSync(sourceRoot, { recursive: true });
        fs.writeFileSync(file, declaration("next"));
        await waitCss(102);
        fs.writeFileSync(file, declaration("first"));
        await waitCss(101);
        fs.rmSync(file);
        await waitCss();
        expect(suppressed).toBeGreaterThan(0);
      });
    } finally {
      await close?.();
      intercepted.mockRestore();
      fs.rmSync(local, { recursive: true, force: true });
      fs.rmSync(external, { recursive: true, force: true });
    }
  },
  15000,
);
