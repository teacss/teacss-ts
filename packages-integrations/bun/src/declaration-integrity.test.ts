import { expect, it, spyOn } from "bun:test";
import { AsyncLocalStorage } from "node:async_hooks";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { watchTeacssBuild } from "./index";

it.each(["missing", "exact", "existing", "during-build"])(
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
    const local = fs.mkdtempSync(join(tmpdir(), "teacss-bun-integrity-"));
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
    let holdBuild = false;
    const enteredBuild = Promise.withResolvers<void>();
    const releaseBuild = Promise.withResolvers<void>();
    try {
      await scope.run(true, async () => {
        fs.writeFileSync(join(local, "entry.ts"), 'import "virtual:teacss.css";');
        const session = await watchTeacssBuild(
          { root: local, entrypoints: [join(local, "entry.ts")] },
          {
            configOrPath: entry,
            debounce: 10,
            async onBuild() {
              if (holdBuild) {
                holdBuild = false;
                enteredBuild.resolve();
                await releaseBuild.promise;
              }
            },
          },
        );
        close = () => session.dispose();
        const readCss = async () => (await Promise.all((session.result?.outputs ?? []).filter((output) => output.path.endsWith(".css")).map((output) => output.text()))).join("\n");
        const waitCss = async (width?: number) => {
          let css = "";
          for (let poll = 0; poll < 150; poll++) {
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
        const idleBuild = session.version;
        await Bun.sleep(1100);
        expect(fs.readFileSync(calls, "utf8")).toBe(idleLoads);
        expect(session.version).toBe(idleBuild);
        fs.mkdirSync(sourceRoot, { recursive: true });
        holdBuild = shape === "during-build";
        fs.writeFileSync(file, declaration("next"));
        await waitCss(102);
        if (shape === "during-build") await enteredBuild.promise;
        fs.writeFileSync(file, declaration("first"));
        if (shape === "during-build") {
          await Bun.sleep(650);
          releaseBuild.resolve();
        }
        await waitCss(101);
        fs.rmSync(file);
        await waitCss();
        expect(suppressed).toBeGreaterThan(0);
      });
    } finally {
      releaseBuild.resolve();
      await close?.();
      intercepted.mockRestore();
      fs.rmSync(local, { recursive: true, force: true });
      fs.rmSync(external, { recursive: true, force: true });
    }
  },
  15000,
);
