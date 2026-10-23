import { expect, it } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

it("preserves large staging and cleanup error lists under Node", async () => {
  const directory = mkdtempSync(join(tmpdir(), "teacss-runtime-large-errors-"));
  try {
    // Compile current source to a real module so dependencies can use import.meta.url.
    const build = await Bun.build({
      entrypoints: [fileURLToPath(new URL("../src/index.ts", import.meta.url))],
      outdir: directory,
      naming: "runtime.mjs",
      target: "node",
      minify: true,
    });
    expect(build.success).toEqual(true);
    // Run outside the repository so context discovery cannot load its CSS entry.
    const child = Bun.spawn(["node", "--input-type=module"], {
      cwd: directory,
      stdin: new Blob([
        `
        import { createContext, applyTransformerPipeline } from ${JSON.stringify(pathToFileURL(build.outputs[0].path).href)};
        try {
          const count = 140000;
          const failure = new Error("task failed");
          const lastFailure = new Error("last task failed");
          let failing = false;
          const ctx = createContext({ transformers: [{
            name: "tasks", idFilter: () => true,
            transform(code, id, context) {
              if (!failing) return;
              const task = Promise.reject(failure);
              for (let index = 0; index < count; index++) context.tasks.push(task);
              context.tasks.push(Promise.reject(lastFailure));
            },
          }] });
          await ctx.ready;
          await applyTransformerPipeline(ctx, "source", "app.tsx");
          const previous = ctx.generator.config;
          failing = true;
          let stagingError;
          try { await ctx.reloadConfig(); } catch (error) { stagingError = error; }

          const cleanup = createContext();
          await cleanup.ready;
          await cleanup.extract("module-token", "app.tsx");
          const cleanupFailure = new Error("cleanup failed");
          let cleanupCalls = 0;
          cleanup.generator.config.transformers = Array(count).fill({
            name: "cleanup", transform() {},
            onModuleRemoved() { cleanupCalls++; throw cleanupFailure; },
          });
          let cleanupError;
          const report = console.error;
          try {
            console.error = (_label, error) => { cleanupError = error; };
            await cleanup.reloadConfig();
          } finally { console.error = report; }

          console.log(JSON.stringify({
            stagingCount: stagingError?.errors?.length,
            stagingOrder: stagingError?.errors?.[0] === failure && stagingError?.errors?.at(-1) === lastFailure,
            preservedConfig: ctx.generator.config === previous,
            cleanupCalls,
            cleanupCount: cleanupError?.errors?.length,
            cleanupIdentity: cleanupError?.errors?.[0] === cleanupFailure && cleanupError?.errors?.at(-1) === cleanupFailure,
            module: cleanup.modules.get("app.tsx"),
          }));
        } catch (error) {
          console.error(error.name + ": " + error.message);
          process.exitCode = 1;
        }
        `,
      ]),
      stdout: "pipe",
      env: { ...process.env, TEACSS_ENGINE: "ts" },
      stderr: "pipe",
    });
    const [output, errors, exitCode] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited]);

    expect(errors).toEqual("");
    expect(exitCode).toEqual(0);
    expect(JSON.parse(output)).toEqual({
      stagingCount: 140001,
      stagingOrder: true,
      preservedConfig: true,
      cleanupCalls: 140000,
      cleanupCount: 140000,
      cleanupIdentity: true,
      module: "module-token",
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
