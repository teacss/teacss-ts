# `inline-sizing`

Chooses whether an inline box keeps normal text metrics or stretches to its line box. TeaCSS exposes it through the inline-sizing: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `inline-sizing:` | named forms `normal`, `stretch`; arbitrary CSS `[value]` (e.g. `[stretch]`); variable `$name` (e.g. `$inlineSizing`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `inline-sizing:normal`, `inline-sizing:[stretch]`, `inline-sizing:$inlineSizing` |
