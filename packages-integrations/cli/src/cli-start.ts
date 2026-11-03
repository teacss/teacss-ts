import process from "node:process";
import { cac } from "cac";
import { green } from "colorette";
import { resolve } from "pathe";
import { version } from "../package.json";
import { PrettyError } from "./errors";
import { build, checkProject } from "./index";
import type { CliOptions } from "./types";

export async function startCli(cwd = process.cwd(), argv = process.argv, options: CliOptions = {}) {
  const cli = cac("teacss-cli");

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
    .option("-c, --config [path]", "CSS entry file or project root")
    .option("--check", "Explain the resolved project without generating CSS", { default: false })
    .option("-w, --watch", "Watch for file changes")
    .option("--rewrite", "Update source files with transformed utilities", { default: false })
    .option("--preflights", "Include preflight CSS (disable with --no-preflights)", { default: true })
    .option("-m, --minify", "Minify generated CSS", { default: false })
    .option("--debug", "Enable debug mode", { default: false })
    .option("--split-css [mode]", `CSS source output mode: ${green("true")}, ${green("false")}, ${green("multi")}, or ${green("single")}`, { default: true })
    .option("--preset <preset>", `Use an explicit standalone preset when no CSS entry exists. Available: ${green("standard")}.`)
    .option("--unmatched [mode]", `Opt-in unmatched-token reporting: ${green("warn")}, ${green("error")} (fail the build), or ${green("off")} (default).`, { default: "off" })
    .action(async (patterns: Array<string>, flags) => {
      Object.assign(options, {
        cwd,
        ...flags,
      });

      if (String(options.splitCss) === "true") options.splitCss = true;
      if (String(options.splitCss) === "false") options.splitCss = false;
      if (options.splitCss !== undefined && options.splitCss !== true && options.splitCss !== false && options.splitCss !== "multi" && options.splitCss !== "single") {
        throw new PrettyError(`Invalid --split-css mode "${String(options.splitCss)}". Expected true, false, multi, or single.`);
      }
      if (options.unmatched !== undefined && options.unmatched !== "warn" && options.unmatched !== "error" && options.unmatched !== "off") {
        throw new PrettyError(`Invalid --unmatched mode "${String(options.unmatched)}". Expected warn, error, or off.`);
      }

      if (options.config !== undefined && typeof options.config !== "string") {
        throw new PrettyError("--config needs a CSS entry file or project root. Pass one path, e.g. --config src/index.css.");
      }

      if (patterns) options.patterns = patterns;

      if (options.check) await checkProject(options);
      else await build(options);
    });

  cli.help();
  cli.version(version);

  // Parse CLI args without running the command to
  // handle command errors globally
  cli.parse(argv, { run: false });
  await cli.runMatchedCommand();
}
