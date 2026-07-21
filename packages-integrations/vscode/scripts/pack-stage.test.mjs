import { expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createExtensionStage } from "./pack-stage.mjs";

it("creates an isolated marketplace manifest without changing the workspace package", () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-vscode-pack-test-"));
  const extension = join(root, "extension");
  const manifest = JSON.stringify({ name: "@teacss/vscode", scripts: { "vscode:prepublish": "bun run build" } }, null, 2);

  mkdirSync(join(extension, "dist"), { recursive: true });
  writeFileSync(join(extension, "package.json"), `${manifest}\n`);
  writeFileSync(join(extension, "dist", "extension.js"), "module.exports = {};\n");
  writeFileSync(join(root, "LICENSE"), "license\n");

  const stage = createExtensionStage(extension, root);
  try {
    expect(readFileSync(join(extension, "package.json"), "utf8")).toEqual(`${manifest}\n`);
    expect(JSON.parse(readFileSync(join(stage, "package.json"), "utf8"))).toEqual({ name: "teacss", scripts: {} });
    expect(readFileSync(join(stage, "LICENSE"), "utf8")).toEqual("license\n");
    expect(readFileSync(join(stage, "dist", "extension.js"), "utf8")).toEqual("module.exports = {};\n");
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(stage, { recursive: true, force: true });
  }
});
