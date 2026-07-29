# `voice-duration`

Controls voice duration, one part of CSS Speech aural rendering and speech synthesis. TeaCSS exposes it through the voice-duration: token prefix.

Standard category: [speech](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `voice-duration:` | named forms `auto`; numbers such as `500`; times such as `1.25s` | variable `$name` / `$name\|fallback`, CSS-wide keywords | `voice-duration:auto`, `voice-duration:500`, `voice-duration:1.25s` |

## Notes

- Tier: `advanced`
- Browser gate: CSS Speech support varies widely by browser and assistive technology.
