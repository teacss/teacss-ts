# `baseline-source`

Chooses whether baseline alignment uses the first or last baseline set. TeaCSS exposes it through the baseline-source: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `baseline-source:` | named forms `auto`, `first`, `last`; arbitrary CSS `[value]` (e.g. `[first]`); variable `$name` (e.g. `$baselineSource`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `baseline-source:auto`, `baseline-source:[first]`, `baseline-source:$baselineSource` |
