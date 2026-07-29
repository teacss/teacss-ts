# `field-sizing`

Controls whether form controls keep a fixed size or grow to fit their contents. TeaCSS exposes it through the field-sizing: token prefix.

Standard category: [adjustments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `field-sizing:` | named forms `fixed`, `content`; arbitrary CSS `[value]` (e.g. `[content]`); variable `$name` (e.g. `$fieldSizing`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `field-sizing:fixed`, `field-sizing:[content]`, `field-sizing:$fieldSizing` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Forms Level 1 field sizing has limited browser support.
