# `animation-play-state`

Controls animation play state, one part of how CSS animations run over time.

See [animation composition](../composition.md#animation) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `animation-play:` | named forms `paused`, `running`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `animation-play:paused`, `animation-play:[running,_paused]`, `animation-play:$playState` |
