# @teacss/language-server

**LSP server for TeaCSS editor features.**

## Purpose

The server wraps `@teacss/language-service` as a Language Server Protocol host.
Its standalone `server` entry can run over stdio, while the bundled VS Code
host runs the same server over Node IPC.

Use this package when an editor client needs a standalone TeaCSS Language
Server Protocol process or when an editor adapter needs the exported capability
registrars. It owns LSP transport, workspace settings, document synchronization,
and config watchers; `@teacss/language-service` owns the transport-neutral
feature calculations, while `@teacss/vscode` supplies the ready-made VS Code
host.

## Usage

```sh
teacss-language-server --stdio
```

It provides completion, hover previews, color support, workspace-wide
references, diagnostics, Quick Fixes, canonical class-value edits, and
token-level semantic highlighting. Editor adapters can request class edits
through `teacss/normalizeClasses`; the resolved edits preserve unknown classes.

Settings live under the `teacss` namespace, including `teacss.syntaxHighlight`,
`teacss.colorPreview`, and `teacss.autocomplete.maxItems`.
Settings are normalized at the server boundary. Incremental updates preserve
omitted values, including sibling fields under `autocomplete`. Completion
limits are whole numbers from `0` through `10,000`, rem preview ratios must be
finite positive numbers, and malformed types or unsupported enums safely
retain the current setting. Finite completion limits are floored and clamped
to the documented range.

The server watches active entry and preset sources directly. Before any entry
exists, a broad CSS fallback supports discovery without reloading for unrelated
stylesheets. Once configured, root-scoped entry-topology watchers and exact
targets from nested `package.json#teacss.entry` declarations keep nearest-entry
resolution live without retaining the broad CSS subscription. Nested-manifest
scans and entry-topology reload filtering skip `node_modules`, `dist`, `.temp`,
`.cache`, and `.git`; active config sources remain watched even there.
Workspace-folder additions and removals update active roots without restarting
the server. Config reloads and root changes republish diagnostics for open
documents. Unrelated settings do not refresh semantic tokens.

## Status

Pre-1.0. Used by the TeaCSS VS Code extension.
