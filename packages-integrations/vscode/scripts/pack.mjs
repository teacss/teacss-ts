// Package the VS Code extension.
//
// The workspace package name is the scoped `@teacss/vscode`, but VS Code / vsce
// require the unscoped marketplace name. Build in place, then package an isolated
// staging copy so interruption can never leave the tracked manifest rewritten.
//
// We also build ourselves and drop `vscode:prepublish`: vsce runs that hook via
// `npm run …`, which breaks in this bun workspace.
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createExtensionStage } from "./pack-stage.mjs";

const pkgDir = dirname(dirname(fileURLToPath(import.meta.url)));
const workspaceRoot = join(pkgDir, "..", "..");

execFileSync("bun", ["run", "build"], { cwd: pkgDir, stdio: "inherit" });
const stage = createExtensionStage(pkgDir, workspaceRoot);
try {
  execFileSync("bunx", ["@vscode/vsce", "package", "--no-dependencies", "--out", join(pkgDir, "teacss.vsix")], { cwd: stage, stdio: "inherit" });
} finally {
  rmSync(stage, { recursive: true, force: true });
}
