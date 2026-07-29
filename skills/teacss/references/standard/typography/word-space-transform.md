# `word-space-transform`

Controls whether word-separating spaces transform into spaces, ideographic spaces, or phrase-aware spacing. TeaCSS exposes it through the word-space-transform: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `word-space-transform:` | named forms `none`, `space`, `ideographic-space`, `auto-phrase`; arbitrary CSS `[value]` (e.g. `[ideographic-space_auto-phrase]`); variable `$name` (e.g. `$wordSpaceTransform`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `word-space-transform:none`, `word-space-transform:[ideographic-space_auto-phrase]`, `word-space-transform:$wordSpaceTransform` |
