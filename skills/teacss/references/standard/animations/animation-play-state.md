# `animation-play-state`

Controls animation play state, one part of how CSS animations run over time.

See [animations composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `animation-play:` | named forms `paused`, `running`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `animation-play:paused`, `animation-play:[running,_paused]`, `animation-play:$playState` |
