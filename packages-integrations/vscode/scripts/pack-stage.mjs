import { copyFileSync, cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, relative, sep } from "node:path";

const MARKETPLACE_NAME = "teacss";

export function createExtensionStage(extensionDir, workspaceRoot) {
  const stage = mkdtempSync(join(tmpdir(), "teacss-vscode-package-"));
  cpSync(extensionDir, stage, {
    recursive: true,
    filter(source) {
      const path = relative(extensionDir, source);
      if (!path) return true;
      const rootEntry = path.split(sep)[0];
      return rootEntry !== "node_modules" && rootEntry !== ".vscode" && basename(source) !== ".DS_Store" && !source.endsWith(".vsix");
    },
  });

  const manifestPath = join(stage, "package.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  manifest.name = MARKETPLACE_NAME;
  delete manifest.scripts?.["vscode:prepublish"];
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  copyFileSync(join(workspaceRoot, "LICENSE"), join(stage, "LICENSE"));

  return stage;
}
