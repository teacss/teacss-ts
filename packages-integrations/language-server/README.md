# @teacss/language-server

**LSP server for TeaCSS editor features.**

The server wraps `@teacss/language-service` and speaks over stdio.

## Usage

```sh
teacss-language-server --stdio
```

It provides completion, hover previews, color support, references, diagnostics,
and token-level semantic highlighting.

Settings live under the `teacss` namespace, including `teacss.syntaxHighlight`,
`teacss.colorPreview`, and `teacss.autocomplete.maxItems`.

The server watches active entry and preset sources directly. Its broad CSS
fallback discovers new entries without reloading configuration for unrelated
stylesheet changes, and unrelated settings do not refresh semantic tokens.

## Status

Pre-1.0. Used by the TeaCSS VS Code extension.
