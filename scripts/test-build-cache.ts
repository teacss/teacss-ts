import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const sourceExtensions = new Set([".cts", ".json", ".mts", ".ts", ".tsx"]);
const skippedDirectories = new Set([".tmp", "dist", "node_modules"]);

interface EnsureFreshBuildOptions {
  command: string[];
  cwd: string;
  inputs: string[];
  output: string;
  missingMessage: string;
}

function newestInputMtimeMs(path: string): number {
  if (!existsSync(path)) return 0;

  const stat = statSync(path);
  if (!stat.isDirectory()) return sourceExtensions.has(extname(path)) ? stat.mtimeMs : 0;

  // Count source files only: tests create and remove `.tmp` inside `src`, which
  // bumps the directory mtime and would rebuild (and clean) a dist another test reads.
  let newest = 0;
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    if (entry.isDirectory() && skippedDirectories.has(entry.name)) continue;
    newest = Math.max(newest, newestInputMtimeMs(join(path, entry.name)));
  }
  return newest;
}

export function ensureFreshBuild({ command, cwd, inputs, output, missingMessage }: EnsureFreshBuildOptions) {
  const outputMtimeMs = existsSync(output) ? statSync(output).mtimeMs : 0;
  const needsBuild = !outputMtimeMs || inputs.some((input) => newestInputMtimeMs(input) > outputMtimeMs);
  if (!needsBuild) return;

  const result = spawnSync(command[0], command.slice(1), { cwd, stdio: "inherit" });
  if (result.status !== 0 || !existsSync(output)) throw new Error(missingMessage);
}
