# `border`

Controls border, one part of the border drawn around the element. TeaCSS exposes it through several token prefixes, including the border:, border-x:, and border-y: forms.

Standard category: [borders](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `border:`, `border-x:`, `border-y:`, `border-a:`, `border-c:`, `border-t:`, `border-r:`, `border-b:`, `border-l:`, `border-s:`, `border-e:`, `border-u:`, `border-n:` | arbitrary CSS `[value]` (e.g. `[1px_solid_red]`); variable `$name` (e.g. `$border`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `border:[1px_solid_red]`, `border:$border`, `border-x:[1px_solid_red]` |

## Notes

- Rule kind: `shorthand`
