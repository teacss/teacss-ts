# `text-spacing-trim`

Controls trimming around punctuation and spacing at the edges of text runs. TeaCSS exposes it through the text-spacing-trim: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-spacing-trim:` | named forms `space-all`, `normal`, `space-first`, `trim-start`, `trim-both`, `trim-all`, `auto`; arbitrary CSS `[value]` (e.g. `[trim-start]`); variable `$name` (e.g. `$spacingTrim`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-spacing-trim:space-all`, `text-spacing-trim:[trim-start]`, `text-spacing-trim:$spacingTrim` |
