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
    minify: true,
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
    plugins: [
      {
        name: "bundle-jiti-transformer",
        resolveId(source, importer) {
          // Jiti's default entry requires babel.cjs relative to its installed
          // package. The static entry includes that transformer in the VSIX.
          if (source === "jiti") return this.resolve("jiti/static", importer, { skipSelf: true });
        },
      },
      {
        name: "preserve-language-server-entry",
        async resolveId(source, importer) {
          if (source !== "@teacss/language-server/server") return;
          const resolved = await this.resolve(source, importer, { skipSelf: true });
          return resolved ? { ...resolved, moduleSideEffects: true } : undefined;
        },
      },
    ],
    // The package marks its server entry as side-effectful, so the application
    // can remove unused library code without dropping server startup. Preserve
    // the flag explicitly while the workspace resolver normalizes that import.
    treeshake: true,
    minify: true,
    sourcemap: false,
    clean: false,
    dts: false,
    fixedExtension: false,
    outExtensions: () => ({ js: ".mjs" }),
  },
]);
