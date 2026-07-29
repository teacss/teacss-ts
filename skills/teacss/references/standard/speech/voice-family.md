# `voice-family`

Controls voice family, one part of CSS Speech aural rendering and speech synthesis. TeaCSS exposes it through the voice-family: token prefix.

Standard category: [speech](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `voice-family:` | named forms `preserve`, `male`, `female`, `neutral`; arbitrary CSS `[value]` (e.g. `[announcer]`, `[announcer,_old_male]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `voice-family:preserve`, `voice-family:[announcer]`, `voice-family:male` |

## Notes

- Tier: `advanced`
- Browser gate: CSS Speech support varies widely by browser and assistive technology.
