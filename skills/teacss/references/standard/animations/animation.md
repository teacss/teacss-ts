# `animation`

Controls animation, one part of how CSS animations run over time. TeaCSS exposes it through the animation: token prefix.

Standard category: [animations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `animation:` | documented names (104); `bounce` name group (12; e.g. `bounce`, `bounce-alt`, `bounce-in`); `light` name group (4; e.g. `light-speed-in-left`, `light-speed-in-right`, `light-speed-out-left`); `flip` name group (5; e.g. `flip`, `flip-in-x`, `flip-in-y`); `rotate` name group (10; e.g. `rotate-in`, `rotate-in-down-left`, `rotate-in-down-right`); `zoom` name group (10; e.g. `zoom-in`, `zoom-in-down`, `zoom-in-left`); `slide` name group (8; e.g. `slide-in-down`, `slide-in-left`, `slide-in-right`); `fade` name group (26; e.g. `fade-in`, `fade-in-down`, `fade-in-down-big`); `back` name group (8; e.g. `back-in-up`, `back-in-down`, `back-in-right`); `none`, `spin`, `ping`, `pulse`, `flash`, `pulse-alt`, `rubber-band`, `shake-x`, `shake-y`, `head-shake`, `swing`, `tada` (21 other documented names); arbitrary CSS `[value]` (e.g. `[fade-in_1s_ease-in]`); variable `$name` (e.g. `$animation`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `animation:none`, `animation:[fade-in_1s_ease-in]`, `animation:$animation` |

## Notes

- Rule kind: `shorthand`
