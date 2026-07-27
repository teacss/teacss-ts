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
Settings are normalized at the server boundary. Incremental updates preserve
omitted values, including sibling fields under `autocomplete`. Completion
limits are whole numbers from `0` through `10,000`, rem preview ratios must be
finite positive numbers, and malformed types or unsupported enums safely
retain the current setting. Finite completion limits are floored and clamped
to the documented range.

The server watches active entry and preset sources directly. Its broad CSS
fallback discovers new entries without reloading configuration for unrelated
stylesheet changes, and unrelated settings do not refresh semantic tokens.

## Status

Pre-1.0. Used by the TeaCSS VS Code extension.
