# `voice-volume`

Controls voice volume, one part of CSS Speech aural rendering and speech synthesis.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `voice-volume:` | named forms `silent`, `x-soft`, `soft`, `medium`, `loud`, `x-loud`, `-6dB`, `+3dB`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `voice-volume:silent`, `voice-volume:[soft_-3dB]`, `voice-volume:-6dB` |

## Notes

- Tier: `advanced`
- Browser gate: CSS Speech support varies widely by browser and assistive technology.
