/**
 * Bundled language-server entry.
 *
 * Importing `@teacss/language-server/server` runs the server (it creates the LSP
 * connection and starts listening on import). tsdown inlines the whole server —
 * `@teacss/core`, `@teacss/preset-standard`, `@teacss/shared`,
 * `@teacss/autocomplete`, and `vscode-languageserver` — into `dist/server.js`, so
 * the packaged extension is self-contained and needs nothing installed in the
 * user's project.
 */
import "@teacss/language-server/server";
