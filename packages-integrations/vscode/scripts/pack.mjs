// Package the VS Code extension.
//
// The workspace package name is the scoped `@teacss/vscode` (consistent with the
// other `@teacss/*` packages), but VS Code / `@vscode/vsce` reject scoped
// extension names. So — same pattern as `@unocss/vscode` → published `unocss` —
// temporarily rewrite the manifest to the unscoped marketplace name (`teacss`,
// giving the extension id `yiqilaitech.teacss`) for the `vsce package` run, then
// restore the scoped name.
//
// We also build ourselves and drop `vscode:prepublish`: vsce runs that hook via
// `npm run …`, which breaks in this bun workspace.
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MARKETPLACE_NAME = "teacss";
const pkgDir = dirname(dirname(fileURLToPath(import.meta.url)));
const manifest = join(pkgDir, "package.json");
const original = readFileSync(manifest, "utf8");

try {
  execSync("bun run build", { cwd: pkgDir, stdio: "inherit" });

  const pkg = JSON.parse(original);
  pkg.name = MARKETPLACE_NAME;
  delete pkg.scripts["vscode:prepublish"];
  writeFileSync(manifest, `${JSON.stringify(pkg, null, 2)}\n`);

  execSync("bunx @vscode/vsce package --no-dependencies --out teacss.vsix", { cwd: pkgDir, stdio: "inherit" });
} finally {
  // Always restore the original (scoped-name) manifest, even if packaging fails.
  writeFileSync(manifest, original);
}
