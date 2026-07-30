# TeaCSS for VS Code

**Editor support for TeaCSS projects.**

## Purpose

The extension bundles the TeaCSS language server and engine, so projects do not
need local editor dependencies. It keeps non-TeaCSS workspaces lightweight:
the language client and server load only after the extension detects a TeaCSS
entry or an explicit `teacss.root`.

Install this extension when using TeaCSS in VS Code and you want project-aware
completion, previews, navigation, diagnostics, and token highlighting. It owns
VS Code activation, settings, commands, and presentation; the bundled
`@teacss/language-server` handles LSP transport and
`@teacss/language-service` computes editor results. It does not generate the
application stylesheet, so the project still needs its build integration.

## Features

- Completion and hover previews.
- Optional source and completion color swatches and color presentations.
- References and matched-token annotations.
- Token-level syntax highlighting for TeaCSS class parts.
- Config reload and language-server restart commands.

Projects need a TeaCSS CSS entry, usually `index.css` or `src/index.css`:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

The extension also follows regular files named by `package.json#teacss.entry`,
including an entry created after the workspace opens. Workspace folders added
or removed after startup update the language server without a restart.
`TeaCSS: Restart Language Server` starts the server explicitly when automatic
discovery is not applicable.

Color previews are opt-in. Set `teacss.colorPreview: true` to show swatches for
color utilities in source documents and completion suggestions. The default
`false` keeps both uncolored and avoids completion candidate color resolution.
`teacss.root` accepts a directory string or an array of directory strings.
`teacss.remToPxRatio` must be positive, and
`teacss.autocomplete.maxItems` is limited to a whole number from `0` through
`10,000`.

## Development

```sh
bun run --filter @teacss/vscode build
code --extensionDevelopmentPath=packages-integrations/vscode packages-integrations/vscode/demo
```

Disable built-in token coloring with `teacss.syntaxHighlight: false`.

`bun run --filter @teacss/vscode package` builds the extension and packages an
isolated staging copy. Workspace releases keep its version aligned with the
fixed TeaCSS package version while the extension remains private on npm.

## Status

Pre-1.0. The extension only colors ranges confirmed by the language server.
