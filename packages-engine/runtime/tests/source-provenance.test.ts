import { expect, it, spyOn } from "bun:test";
import fsDefault, { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sourceDeclarationIntentsOf, sourceDeclarationStateOf } from "@teacss/config/internal/source-scan";
import type { Rule } from "@teacss/core";
import { createDeclarationWatcher } from "../../../packages-integrations/vite/src/source-watcher";
import { captureLogs } from "../../../scripts/test-logs";
import { applyTransformerPipeline, createContext } from "../src/index";

it.each(["after", "during"])("keeps active declaration recovery routes when they change %s a failed preparation", async (timing) => {
  const root = mkdtempSync(join(tmpdir(), "teacss-provenance-"));
  const entry = join(root, "index.css");
  const first = join(root, "first.css");
  const next = join(root, "next.css");
  writeFileSync(first, '@shortcut active "base:rule"; @safelist "active";');
  writeFileSync(next, '@shortcut next "next:rule"; @safelist "next";');
  writeFileSync(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [["base:rule", { width: "101px" }], ["next:rule", { width: "102px" }]] };');
  writeFileSync(entry, '@presets "./preset.mjs"; @source "./first.css"; @teacss;');
  let state: ReturnType<typeof sourceDeclarationStateOf>;
  const ctx = createContext(entry, {}, (result) => {
    state = sourceDeclarationStateOf(result);
  });
  await ctx.ready;
  let recovered = false;
  const watcher = createDeclarationWatcher(
    () => state,
    async () => {
      await ctx.reloadConfig();
      watcher.resolved();
      recovered = true;
    },
    () => {},
  );
  try {
    watcher.resolved();
    await Bun.sleep(80);
    expect((await ctx.generator.generate(new Set())).css).toContain("101px");
    const prepare = ctx.generator.prepareConfig.bind(ctx.generator);
    ctx.generator.prepareConfig = async () => {
      if (timing === "during") writeFileSync(first, '@shortcut active "base:rule"; @safelist "active base:rule";');
      throw new Error("preparation failed");
    };
    writeFileSync(entry, '@presets "./preset.mjs"; @source "./next.css"; @teacss;');
    await expect(ctx.reloadConfig()).rejects.toThrow("preparation failed");
    expect((await ctx.generator.generate(new Set())).css).toContain("101px");
    ctx.generator.prepareConfig = prepare;
    watcher.resolved();
    if (timing === "after") {
      await Bun.sleep(80);
      writeFileSync(first, '@shortcut active "base:rule"; @safelist "active base:rule";');
    }
    for (let poll = 0; poll < 50 && !recovered; poll++) await Bun.sleep(20);
    expect(recovered).toBe(true);
    expect((await ctx.generator.generate(new Set())).css).toContain("102px");
    expect(sourceDeclarationIntentsOf(state).map((intent) => intent.patterns)).toEqual([["./next.css"]]);
  } finally {
    await watcher.close();
    rmSync(root, { recursive: true, force: true });
  }
});

it.each(["staging", "commit", "cleanup", "superseded"])("preserves declaration publication at the %s boundary", async (phase) => {
  const root = mkdtempSync(join(tmpdir(), "teacss-provenance-boundary-"));
  const entry = join(root, "index.css");
  const rules = 'rules: [["base:rule", { width: "101px" }], ["next:rule", { width: "102px" }]]';
  writeFileSync(join(root, "first.css"), '@shortcut active "base:rule"; @safelist "active";');
  writeFileSync(join(root, "next.css"), '@shortcut next "next:rule"; @safelist "next";');
  writeFileSync(join(root, "preset.mjs"), `export default { name: "fixture", ${rules}, transformers: [{name:"old",transform(){},onModuleRemoved(){throw new Error("post-commit cleanup failure");}}] };`);
  writeFileSync(join(root, "next.mjs"), `export default { name: "next", ${rules}${phase === "staging" ? ', extractors: [{name:"broken",extract(){throw new Error("staging failed");}}]' : ""} };`);
  writeFileSync(entry, '@presets "./preset.mjs"; @source "./first.css"; @teacss;');
  let state: ReturnType<typeof sourceDeclarationStateOf>;
  let callbacks = 0;
  const ctx = createContext(entry, {}, (result) => {
    state = sourceDeclarationStateOf(result);
    callbacks++;
  });
  const report = spyOn(console, "error").mockImplementation(() => {});
  try {
    await ctx.ready;
    await applyTransformerPipeline(ctx, "base:rule", "app.tsx");
    await ctx.extract("base:rule", "app.tsx");
    const before = callbacks;
    if (phase === "commit") ctx.generator.commitConfig = () => false;
    writeFileSync(entry, '@presets "./next.mjs"; @source "./next.css"; @teacss;');
    if (phase === "superseded") {
      const prepare = ctx.generator.prepareConfig.bind(ctx.generator);
      let release!: () => void;
      let entered!: () => void;
      const gate = new Promise<void>((done) => {
        release = done;
      });
      const started = new Promise<void>((done) => {
        entered = done;
      });
      let held = false;
      ctx.generator.prepareConfig = async (...args) => {
        const prepared = await prepare(...args);
        if (!held) {
          held = true;
          entered();
          await gate;
        }
        return prepared;
      };
      const pending = ctx.reloadConfig();
      await started;
      writeFileSync(entry, '@presets "./next.mjs"; @source "./first.css"; @teacss;');
      const current = ctx.reloadConfig();
      release();
      await Promise.all([pending, current]);
      expect(state?.consumed?.patterns).toEqual(["./first.css"]);
      expect(callbacks).toBe(before + 2);
    } else {
      if (phase === "staging") await expect(ctx.reloadConfig()).rejects.toThrow("staging failed");
      else await ctx.reloadConfig();
      expect(callbacks).toBe(before + 1);
      expect(sourceDeclarationStateOf(ctx)).toBe(state);
      expect(state?.consumed?.patterns).toEqual([phase === "cleanup" ? "./next.css" : "./first.css"]);
      expect(state?.attempted?.patterns).toEqual(["./next.css"]);
      expect((await ctx.generator.generate(new Set())).css).toContain(phase === "cleanup" ? "102px" : "101px");
      if (phase === "cleanup") expect(report).toHaveBeenCalled();
    }
  } finally {
    report.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
});

it.each(["preparation", "staging", "commit", "cleanup", "callback"])("recovers the generator accepted at the %s boundary after the next load fails", async (phase) => {
  const logs = captureLogs();
  const root = mkdtempSync(join(tmpdir(), "teacss-accepted-"));
  const entry = join(root, "index.css");
  const source = join(root, "defs.css");
  const declaration = (n: number) => `@shortcut probe "w:[${n}px]"; @safelist "probe";`;
  const rules: Rule[] = [
    ["w:[101px]", { width: "101px" }],
    ["w:[102px]", { width: "102px" }],
  ];
  writeFileSync(source, declaration(101));
  writeFileSync(entry, '@source "./defs.css"; @teacss;');
  writeFileSync(join(root, "broken.mjs"), 'export default () => { throw new Error("failed C"); };');
  let callbacks = 0;
  let rejectStaging = false;
  const ctx = createContext(
    entry,
    {
      presets: [
        {
          name: "fixture",
          rules: [...rules],
          extractors: [
            {
              name: "fixture",
              extract() {
                if (rejectStaging) throw new Error("rejected B");
                return ["probe"];
              },
            },
          ],
          transformers: [
            {
              name: "fixture",
              transform() {},
              onModuleRemoved() {
                if (phase === "cleanup") throw new Error("cleanup");
              },
            },
          ],
        },
      ],
    },
    (result) => {
      callbacks++;
      if (phase === "callback" && callbacks === 2) result.config = { ...result.config, shortcuts: { probe: "w:[101px]" } };
    },
  );
  const report = spyOn(console, "error").mockImplementation(() => {});
  try {
    await ctx.ready;
    await applyTransformerPipeline(ctx, "probe", "app.tsx");
    await ctx.extract("probe", "app.tsx");
    const prepare = ctx.generator.prepareConfig.bind(ctx.generator);
    const commit = ctx.generator.commitConfig.bind(ctx.generator);
    writeFileSync(source, declaration(102));
    if (phase === "preparation")
      ctx.generator.prepareConfig = async () => {
        throw new Error("rejected B");
      };
    if (phase === "staging") rejectStaging = true;
    if (phase === "commit") ctx.generator.commitConfig = () => false;
    if (phase === "preparation" || phase === "staging") await expect(ctx.reloadConfig()).rejects.toThrow("rejected B");
    else await ctx.reloadConfig();
    expect(callbacks).toBe(2);
    expect(sourceDeclarationStateOf(ctx)?.consumed?.members[0].contents).toContain(phase === "cleanup" || phase === "callback" ? "102px" : "101px");
    ctx.generator.prepareConfig = prepare;
    ctx.generator.commitConfig = commit;
    rejectStaging = false;
    writeFileSync(entry, '@presets "./broken.mjs"; @source "./defs.css"; @teacss;');
    await ctx.reloadConfig();
    expect(callbacks).toBe(3);
    expect((await ctx.generator.generate(new Set())).css).toContain(phase === "cleanup" ? "102px" : "101px");
    logs.check("failed C");
  } finally {
    report.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
});

it("publishes only the current failed request and clears obsolete intent before parsing", async () => {
  const logs = captureLogs();
  const fs = fsDefault;
  const scanner = await import("../../config/src/source-scan-impl");
  const root = mkdtempSync(join(tmpdir(), "teacss-context-failure-"));
  const entry = join(root, "index.css");
  writeFileSync(entry, '@source "./old.css"; @teacss;');
  let release!: () => void;
  let entered!: () => void;
  const started = new Promise<void>((done) => {
    entered = done;
  });
  const blocked = new Promise<never>((_done, reject) => {
    release = () => reject("shared cause");
  });
  const scan = scanner.observeSourceFiles;
  const intercepted = spyOn(scanner, "observeSourceFiles").mockImplementation((patterns, ...args) => {
    if (patterns.includes("./old.css")) {
      entered();
      return blocked;
    }
    return scan(patterns, ...args);
  });
  let callbacks = 0;
  const ctx = createContext(entry, {}, () => {
    callbacks++;
  });
  const initial = Promise.allSettled([ctx.ready]);
  try {
    await started;
    writeFileSync(entry, '@source "./new.css"; @teacss;');
    const current = ctx.reloadConfig();
    release();
    expect((await initial)[0]).toEqual({ status: "rejected", reason: "shared cause" });
    await current;
    expect(callbacks).toBe(1);
    const consumed = sourceDeclarationStateOf(ctx)?.consumed;
    expect(consumed?.patterns).toEqual(["./new.css"]);
    const read = fs.readFileSync;
    const denied = spyOn(fs, "readFileSync").mockImplementation(((...args: Parameters<typeof fs.readFileSync>) => {
      if (args[0] === entry) throw "shared cause";
      return read(...args);
    }) as typeof fs.readFileSync);
    try {
      await ctx.reloadConfig();
      expect(sourceDeclarationStateOf(ctx)).toMatchObject({ consumed, attempted: undefined, recovered: true });
    } finally {
      denied.mockRestore();
    }
    logs.check("shared cause");
  } finally {
    release();
    await initial;
    intercepted.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
});

it("keeps initial failed declaration state separate between contexts with the same cause", async () => {
  const scanner = await import("../../config/src/source-scan-impl");
  const root = mkdtempSync(join(tmpdir(), "teacss-context-isolation-"));
  const intercepted = spyOn(scanner, "observeSourceFiles").mockResolvedValue({ status: "failed", cause: null, routes: [] });
  const entries = ["first", "second"].map((name) => {
    const entry = join(root, `${name}.css`);
    writeFileSync(entry, `@source "./${name}/**/*.css"; @teacss;`);
    return entry;
  });
  let callbacks = 0;
  try {
    const contexts = entries.map((entry) =>
      createContext(entry, {}, () => {
        callbacks++;
      }),
    );
    expect(await Promise.allSettled(contexts.map((ctx) => ctx.ready))).toEqual([
      { status: "rejected", reason: null },
      { status: "rejected", reason: null },
    ]);
    expect(callbacks).toBe(0);
    for (const [index, name] of ["first", "second"].entries()) {
      expect(sourceDeclarationStateOf(contexts[index])).toMatchObject({ consumed: undefined, recovered: false, attempted: { status: "failed", operation: "enumerate", cause: null, patterns: [`./${name}/**/*.css`] } });
    }
  } finally {
    intercepted.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
});
