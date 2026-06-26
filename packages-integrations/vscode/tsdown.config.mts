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
    deps: { neverBundle: ["vscode"] },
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
    // `jiti` (the TS-config loader, pulled in via unconfig) lazy-requires its own
    // `dist/babel.cjs` by a relative path that breaks once inlined. Keep it
    // external and copy the real, dependency-free package into dist/node_modules
    // (see scripts/copy-jiti.mjs) so the forked server resolves it normally.
    deps: { neverBundle: ["vscode", "jiti"] },
    // The server entry is a side-effect-only import; the language-server package
    // declares `sideEffects: false`, so tree-shaking would drop it. Keep it off —
    // this is an application bundle, not a library. (The @custom diagnostics avoid
    // pulling css-tree by deep-importing `@teacss/directives/diagnose`.)
    treeshake: false,
    sourcemap: false,
    clean: false,
    dts: false,
    fixedExtension: false,
    outExtensions: () => ({ js: ".mjs" }),
  },
]);
