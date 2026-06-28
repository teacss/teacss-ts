import process from "node:process";
import { cac } from "cac";
import { green } from "colorette";
import { resolve } from "pathe";
import { version } from "../package.json";
import { build } from "./index";
import { sort } from "./sort";
import type { CliOptions } from "./types";

export async function startCli(cwd = process.cwd(), argv = process.argv, options: CliOptions = {}) {
  const cli = cac("teacss");

  cli
    .command("[...patterns]", "Glob patterns", {
      ignoreOptionDefaultValue: true,
    })
    .option("-o, --out-file <file>", "Output file", {
      default: resolve(cwd, "tea.css"),
    })
    .option("--stdout", "Output to STDOUT", {
      default: false,
    })
    .option("-c, --config [file]", "Config file")
    .option("-w, --watch", "Watch for file changes")
    .option("--rewrite", "Update source files with transformed utilities", { default: false })
    .option("--write-transformed", "Update source files with transformed utilities (deprecated, use --rewrite)", { default: false })
    .option("--preflights", "Enable preflights", { default: true })
    .option("-m, --minify", "Minify generated CSS", { default: false })
    .option("--debug", "Enable debug mode", { default: false })
    .option("--split-css [mode]", `Whether to output CSS files scanned from patterns to outFile. Options: ${green("true")}, ${green("false")}, ${green("multi")}, ${green("single")}`, { default: true })
    .option("--preset [default-preset]", `Use the ${green("standard")} preset as a fallback when the config supplies none.`, { default: "standard" })
    .action(async (patterns: Array<string>, flags) => {
      Object.assign(options, {
        cwd,
        ...flags,
      });

      if (String(options.splitCss) === "true") options.splitCss = true;
      if (String(options.splitCss) === "false") options.splitCss = false;

      if (patterns) options.patterns = patterns;

      await build(options);
    });

  cli
    .command("sort [...patterns]", "Sort TeaCSS class names in source files into stylesheet order")
    .option("--write", "Rewrite files in place (default: check only, exits non-zero if any would change)", { default: false })
    .option("-c, --config [file]", "Config file")
    .option("--preset [default-preset]", `Use the ${green("standard")} preset as a fallback when the config supplies none.`, { default: "standard" })
    .action(async (patterns: Array<string>, flags) => {
      await sort({ cwd, ...flags, patterns });
    });

  cli.help();
  cli.version(version);

  // Parse CLI args without running the command to
  // handle command errors globally
  cli.parse(argv, { run: false });
  await cli.runMatchedCommand();
}
