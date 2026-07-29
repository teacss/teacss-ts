# `letter-spacing`

Adds or removes space between text glyphs. TeaCSS exposes it through the letter-spacing: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `letter-spacing:` | theme scale `1x…9x`; named forms `normal`; numbers such as `1`; lengths such as `0.1em`, `2px`, `-0.05em`; arbitrary CSS `[value]` (e.g. `[0.1em]`); variable `$name` (e.g. `$letterSpacing`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `letter-spacing:1x`, `letter-spacing:[0.1em]`, `letter-spacing:$letterSpacing` |
