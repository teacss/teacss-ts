// Package the VS Code extension.
//
// The workspace package name is the scoped `@teacss/vscode`, but VS Code / vsce
// require the unscoped marketplace name. Build in place, then package an isolated
// staging copy so interruption can never leave the tracked manifest rewritten.
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createExtensionStage } from "./pack-stage.mjs";

const pkgDir = dirname(dirname(fileURLToPath(import.meta.url)));
const workspaceRoot = join(pkgDir, "..", "..");
const vsceCliPath = join(pkgDir, "node_modules", "@vscode", "vsce", "vsce");

execFileSync("bun", ["run", "build"], { cwd: pkgDir, stdio: "inherit" });
const stage = createExtensionStage(pkgDir, workspaceRoot);
const outputPath = join(pkgDir, "teacss.vsix");
try {
  rmSync(outputPath, { force: true });
  execFileSync(process.execPath, [vsceCliPath, "package", "--no-dependencies", "--allow-missing-repository", "--out", outputPath], {
    cwd: stage,
    stdio: "inherit",
  });
} finally {
  rmSync(stage, { recursive: true, force: true });
}
