// rsbuild plugin: generate TeaCSS utility CSS and optimize it with lightningcss —
// the postcss-free path. Replaces the `@teacss` directive in a CSS entry with the
// utilities used across the scanned content, then runs lightningcss (minify +
// vendor-prefix via `targets`). No PostCSS in the chain.
//
// Reuses the same engine pieces the PostCSS plugin uses:
//   @teacss/config  → load teacss.config.ts
//   @teacss/core    → createGenerator + generate(fileText) (token extraction is
//                     built into generate) + getLayers()
//   tinyglobby      → scan content files
//
// POC scope: scans + generates once per CSS-entry transform (fine for `build`).
// Live HMR on new classes in dev is out of scope (the PostCSS plugin's watcher
// handles that); add a watcher here before shipping as a real plugin.
import { readFile } from "node:fs/promises";
import process from "node:process";

// lightningcss encodes a browser version as major<<16 | minor<<8. Older targets =
// more vendor prefixing. Default ≈ "last few years" to exercise the autoprefixer.
const v = (maj, min = 0) => (maj << 16) | (min << 8);
const DEFAULT_TARGETS = { safari: v(14), chrome: v(90), firefox: v(88), edge: v(90) };

export function pluginTeacss({ cwd = process.cwd(), configPath, targets = DEFAULT_TARGETS, minify = true } = {}) {
  return {
    name: "teacss-lightningcss",
    setup(api) {
      api.transform({ test: /index\.css$/ }, async ({ code }) => {
        if (!code.includes("@teacss")) return code;

        // Dynamic-import the engine here (not at module top): the rsbuild config is
        // loaded via jiti/CJS, which can't resolve these workspace ESM packages —
        // but the transform runs under the real runtime, where they resolve fine.
        const [{ createRecoveryConfigLoader }, { createGenerator }, { defaultFilesystemGlobs }, { transform }, { glob }] = await Promise.all([import("@teacss/config"), import("@teacss/core"), import("@teacss/runtime"), import("lightningcss"), import("tinyglobby")]);

        // 1. load config + build generator
        const loadConfig = createRecoveryConfigLoader();
        const { config } = await loadConfig(cwd, configPath);
        const generator = await createGenerator(config);

        // 2. scan content — generate(fileText) extracts the utilities each file uses
        const globs = generator.config.content?.filesystem ?? defaultFilesystemGlobs;
        const files = await glob(globs, {
          cwd,
          absolute: true,
          ignore: ["**/node_modules/**", "**/dist/**", "**/build/**", "**/storybook-static/**"],
        });
        const classes = new Set();
        for (const file of files) {
          try {
            const { matched } = await generator.generate(await readFile(file, "utf8"), { id: file });
            for (const c of matched) classes.add(c);
          } catch {}
        }

        // 3. final generate over the union → all layers (preflight vars + utilities); replace `@teacss`
        const result = await generator.generate(classes);
        const generated = result.getLayers() || "";
        const replaced = code.replace(/@teacss;?/g, generated);

        // 4. optimize with lightningcss (minify + vendor prefixing) — no PostCSS.
        // errorRecovery: skip any single malformed generated rule instead of hard-failing the build.
        const out = transform({ filename: "index.css", code: Buffer.from(replaced), minify, errorRecovery: true, targets });
        const warn = out.warnings?.length ? `, ${out.warnings.length} skipped` : "";
        api.logger.info(`teacss-lightningcss: ${files.length} files scanned, ${classes.size} utilities → ${(out.code.length / 1024).toFixed(1)}KB${warn}`);
        return { code: out.code.toString() };
      });
    },
  };
}
