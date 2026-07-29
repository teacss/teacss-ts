# `interpolate-size`

Controls whether intrinsic size keywords can participate in CSS interpolation and transitions. TeaCSS exposes it through the interpolate-size: token prefix.

Standard category: [containments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `interpolate-size:` | named forms `numeric-only`, `allow-keywords` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `interpolate-size:numeric-only`, `interpolate-size:allow-keywords` |
