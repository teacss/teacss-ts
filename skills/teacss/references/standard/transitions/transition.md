# `transition`

Controls transition, one part of how property changes animate between states. TeaCSS exposes it through the transition: token prefix.

Standard category: [transitions](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `transition:` | named forms `full`, `none`, `all`, `colors`, `opacity`, `shadow`, `transform`; arbitrary CSS `[value]` (e.g. `[opacity_200ms_ease]`); variable `$name` (e.g. `$transition`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `transition:full`, `transition:[opacity_200ms_ease]`, `transition:$transition` |

## Notes

- Rule kind: `shorthand`
