# @teacss/language-server

LSP server for TeaCSS editor features. It wraps `@teacss/language-service` and
speaks over stdio.

```sh
teacss-language-server --stdio
```

## Features

- Completion for TeaCSS utilities.
- Hover previews with generated CSS.
- Color swatches and color presentations.
- References and matched-token annotations.
- Semantic tokens for token-level syntax highlighting.
- Config reload and matched-count custom requests.

Semantic tokens are preset-aware. Values, breakpoints, pseudo-classes, selectors,
and color utilities are classified from the resolved TeaCSS config rather than a
hard-coded list.

## Settings

Settings are read from the `teacss` namespace. Common keys:

- `teacss.syntaxHighlight`
- `teacss.colorPreview`
- `teacss.remToPxPreview`
- `teacss.strictAnnotationMatch`
- `teacss.autocomplete.matchType`
- `teacss.autocomplete.strict`
- `teacss.autocomplete.maxItems`

Custom requests use the `teacss/*` namespace, including `teacss/reloadConfig`,
`teacss/getMatchedCount`, and `teacss/getMatchedPositions`.
