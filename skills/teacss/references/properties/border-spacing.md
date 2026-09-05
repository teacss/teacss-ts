# `border-spacing`

Controls border spacing, one part of the border drawn around the element.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `border-spacing:` | theme scale `1x…9x`; spacing numbers such as `0`, `1`, `2`; one or two lengths; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `border-spacing:2`, `border-spacing:[3px_5px]`, `border-spacing:$spacing` |
| `border-spacing-x:`, `border-spacing-y:` | theme scale `1x…9x`; spacing numbers such as `0`, `1`, `2`; one length; arbitrary `[value]`; variable `$name` / `$name\|fallback` | `border-spacing-x:1x`, `border-spacing-y:[3px]`, `border-spacing-x:$spacing` |

## Composition

- A root `$variable` or bracketed whole `var()` / `env()` value owns the complete shorthand and is emitted directly, so the runtime value may contain either one or two lengths.
- An x/y variable is one scalar component. TeaCSS combines it with the other axis through the border-spacing composition variables.
- Internal axis variables do not inherit. An unspecified axis falls back to zero, so a nested table does not reuse an ancestor's axis state.
