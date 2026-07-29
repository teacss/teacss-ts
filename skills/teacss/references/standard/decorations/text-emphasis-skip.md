# `text-emphasis-skip`

Controls which characters are skipped when drawing text emphasis marks. TeaCSS exposes it through the text-emphasis-skip: token prefix.

Standard category: [decorations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-emphasis-skip:` | named forms `spaces`, `punctuation`, `symbols`, `narrow`; arbitrary CSS `[value]` (e.g. `[spaces_punctuation]`); variable `$name` (e.g. `$skip`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-emphasis-skip:spaces`, `text-emphasis-skip:[spaces_punctuation]`, `text-emphasis-skip:$skip` |

## Notes

- Tier: `experimental`
- Browser gate: text-emphasis-skip is a draft property with limited browser support.
