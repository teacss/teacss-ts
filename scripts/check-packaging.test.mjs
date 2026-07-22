import { expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const gatePath = resolve("scripts/check-packaging.mjs");
const license = readFileSync("LICENSE", "utf8");

function writePackage(root, group, directory, manifest, files) {
  const packageRoot = join(root, group, directory);
  mkdirSync(join(packageRoot, "dist"), { recursive: true });
  writeFileSync(join(packageRoot, "LICENSE"), license);
  writeFileSync(join(packageRoot, "package.json"), `${JSON.stringify({ version: "0.3.0", license: "MIT", files: ["dist", "LICENSE"], ...manifest }, null, 2)}\n`);
  for (const [file, source] of Object.entries(files)) writeFileSync(join(packageRoot, "dist", file), source);
}

it("rejects native references hidden behind non-browser merge export conditions", () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-packaging-gate-"));

  try {
    writeFileSync(join(root, "LICENSE"), license);
    writePackage(
      root,
      "packages-engine",
      "merge",
      {
        name: "@teacss/merge",
        type: "module",
        exports: {
          ".": {
            browser: "./dist/index.js",
            node: "./dist/node.js",
            "node-addons": "./dist/direct.node",
            require: "./dist/require.cjs",
            workerd: "./dist/host.js",
            default: "./dist/index.js",
          },
        },
        optionalDependencies: { "@teacss/addon": "0.3.0" },
      },
      {
        "direct.node": "native binary fixture",
        "host.js": 'import "node:module"; export const createMerger = () => () => "";\n',
        "index.js": 'export const createMerger = () => () => "";\n',
        "node.js": 'import "@teacss/addon"; export const createMerger = () => () => "";\n',
        "require.cjs": 'require("./binding.node"); module.exports.createMerger = () => () => "";\n',
      },
    );
    writePackage(root, "packages-presets", "preset-standard", { name: "@teacss/preset-standard", type: "module", exports: { "./merge": "./dist/merge.js" } }, { "merge.js": 'export const cn = () => "";\n' });
    writePackage(root, "packages-presets", "preset-icons", { name: "@teacss/preset-icons", type: "module", exports: { "./merge": "./dist/merge.js" } }, { "merge.js": 'export const cn = () => "";\n' });
    writePackage(root, "packages-integrations", "teacss", { name: "teacss", type: "module", exports: { ".": "./dist/index.js" } }, { "index.js": 'export const cn = () => "";\n' });

    const result = spawnSync(process.execPath, [gatePath], { cwd: root, encoding: "utf8" });
    const output = `${result.stdout}${result.stderr}`;

    expect({
      addon: output.includes('reaches forbidden native addon reference "@teacss/addon"'),
      binary: output.includes('reaches forbidden native addon reference "./binding.node"'),
      directBinary: output.includes('runtime export "." reaches forbidden native target "./dist/direct.node"'),
      dependency: output.includes('declares forbidden runtime dependency "@teacss/addon"'),
      builtin: output.includes('reaches browser-unsafe host import "node:module"'),
      status: result.status,
    }).toEqual({ addon: true, binary: true, builtin: true, dependency: true, directBinary: true, status: 1 });
  } finally {
    rmSync(root, { force: true, recursive: true });
  }
});
