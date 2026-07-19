import { defineConfig } from "tsdown";

// Two outputs, emitted side by side so the .vsix is self-contained:
// - the extension client, CommonJS because the VS Code host loads it with require()
// - the language server, a self-contained ESM application run as its own process
//
// Only `vscode` is external because the host provides it. The server output
// bundles its runtime dependencies for a self-contained extension package.
export default defineConfig([
  {
    entry: { extension: "src/extension.ts" },
    format: ["cjs"],
    platform: "node",
    deps: { neverBundle: ["vscode"], onlyBundle: false },
    sourcemap: true,
    clean: false,
    dts: false,
    fixedExtension: false,
    outExtensions: () => ({ js: ".js" }),
  },
  {
    entry: { server: "src/server.ts" },
    format: ["esm"],
    platform: "node",
    // Keep only the host-provided `vscode` module external.
    deps: { neverBundle: ["vscode"], onlyBundle: false },
    // The server entry is a side-effect-only import; the language-server package
    // declares `sideEffects: false`, so tree-shaking would drop it. Keep it off —
    // this is an application bundle, not a library.
    treeshake: false,
    sourcemap: false,
    clean: false,
    dts: false,
    fixedExtension: false,
    outExtensions: () => ({ js: ".mjs" }),
  },
]);
