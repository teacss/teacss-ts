import { defineConfig } from "tsdown";

// Two outputs, emitted side by side so the .vsix is self-contained:
// - the extension client, CommonJS because the VS Code host loads it with require()
// - the language server, a fully-bundled ESM module run as its own forked process
//
// Only `vscode` is external (provided by the host). The server bundle inlines the
// whole @teacss/language-server stack, so nothing needs installing in the project.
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
    // Only `vscode` is external (provided by the host). Config now resolves from
    // the CSS entry, so the server bundle has no unconfig/jiti and no css-tree —
    // nothing with lazy-required data files that break once inlined.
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
