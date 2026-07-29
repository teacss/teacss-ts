# `font-variant-emoji`

Chooses text, emoji, or Unicode-default presentation for emoji-capable code points. TeaCSS exposes it through the font-variant-emoji: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-variant-emoji:` | named forms `normal`, `text`, `emoji`, `unicode`; variable `$name` (e.g. `$emoji`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-variant-emoji:normal`, `font-variant-emoji:$emoji`, `font-variant-emoji:text` |
