# `animation-name`

Controls animation name, one part of how CSS animations run over time.

See [animation composition](../composition.md#animation) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `animation-name:` | named form `none`; [Standard theme names](animation.md#standard-theme-animation-names); a custom animation identifier; arbitrary name lists `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `animation-name:none`, `animation-name:custom-animation`, `animation-name:[slide-in,_fade-out]` |
