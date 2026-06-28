import { promises as fs } from "node:fs";
import process from "node:process";
import { sortClassesInSource } from "@teacss/biome";
import { cyan, dim, green, yellow } from "colorette";
import { consola } from "consola";
import { relative } from "pathe";
import { glob } from "tinyglobby";
import { version } from "../package.json";
import { PrettyError } from "./errors";
import { initializeConfig } from "./index";
import type { CliOptions } from "./types";

export interface SortOptions extends CliOptions {
  /** Rewrite files in place. When false, report what would change and exit non-zero. */
  write?: boolean;
}

/**
 * Sort the TeaCSS classes in every `class` / `className` literal of the matched
 * source files into stylesheet (cascade) order, using the project's generator
 * so the order matches its build.
 */
export async function sort(options: SortOptions) {
  options.cwd ??= process.cwd();

  if (!options.patterns?.length) {
    throw new PrettyError(`No glob patterns provided. Pass them directly, e.g. ${cyan('teacss sort "src/**/*.tsx"')}.`);
  }

  const { ctx } = await initializeConfig(options);

  // Class sorting targets source files — generated/authored CSS is left alone.
  const files = (await glob(options.patterns, { cwd: options.cwd, absolute: true, expandDirectories: false })).filter((f) => !f.endsWith(".css")).sort();

  consola.log(green(`TeaCSS v${version}`));
  if (!files.length) {
    consola.warn("No files matched the provided patterns.");
    return;
  }

  const changed: string[] = [];
  await Promise.all(
    files.map(async (file) => {
      const code = await fs.readFile(file, "utf-8");
      const sorted = await sortClassesInSource(code, ctx.generator);
      if (sorted === code) return;
      changed.push(file);
      if (options.write) await fs.writeFile(file, sorted, "utf-8");
    }),
  );
  changed.sort();

  const rel = (f: string) => cyan(relative(process.cwd(), f));
  const plural = (n: number) => (n > 1 ? "s" : "");

  if (!changed.length) {
    consola.success(`All ${files.length} file${plural(files.length)} already sorted.`);
    return;
  }

  if (options.write) {
    consola.success(`Sorted classes in ${green(String(changed.length))} file${plural(changed.length)}.`);
    for (const f of changed) consola.log(`  ${dim("sorted")} ${rel(f)}`);
    return;
  }

  consola.warn(`${yellow(String(changed.length))} file${plural(changed.length)} would be reordered — run with ${cyan("--write")} to apply:`);
  for (const f of changed) consola.log(`  ${rel(f)}`);
  // Check mode: signal pending changes so it can gate CI / pre-commit.
  process.exitCode = 1;
}
