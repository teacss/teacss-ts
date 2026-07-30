# Standard: animations

This category contains 13 focused property references. Stable, direct rules are the default; the Notes column shows exceptions.

| Property | Public forms | Notes |
| --- | --- | --- |
| [`animation`](animation.md) | `animation:` | `shorthand` |
| [`animation-name`](animation-name.md) | `animation-name:` | — |
| [`animation-duration`](animation-duration.md) | `animation-duration:` | — |
| [`animation-timing-function`](animation-timing-function.md) | `animation-timing:` | — |
| [`animation-delay`](animation-delay.md) | `animation-delay:` | — |
| [`animation-iteration-count`](animation-iteration-count.md) | `animation-iteration:` | — |
| [`animation-direction`](animation-direction.md) | `animation-direction:` | — |
| [`animation-fill-mode`](animation-fill-mode.md) | `animation-fill:` | — |
| [`animation-play-state`](animation-play-state.md) | `animation-play:` | — |
| [`animation-composition`](animation-composition.md) | `animation-composition:` | — |
| [`animation-timeline`](animation-timeline.md) | `animation-timeline:` | — |
| [`animation-range-start`](animation-range-start.md) | `animation-range-start:` | — |
| [`animation-range-end`](animation-range-end.md) | `animation-range-end:` | — |

## Resource ownership

`animation:<name>` is a theme-resource shorthand. It reads `theme.animation.keyframes`, combines the matching duration, timing, iteration, and extra properties, defaults duration to `1s` when none is configured, and emits that top-level `@keyframes` resource only when the name is used. Conditions and `!` affect the element declaration, not the generated keyframes.

`animation:[…]` and `animation:$value` are literal shorthands: they do not expand a theme resource or generate keyframes. `animation-name:<name>` likewise only references an existing `@keyframes`; define raw keyframes at stylesheet top level or also use `animation:<name>` to materialize a theme resource. There is no public `keyframes:<name>` utility. Explicit animation longhands can override the matching part of a theme shorthand.

Example: `animation:fade-in animation-duration:300 animation-fill:both animation-play:paused!@motion-reduce`.

[Back to the Standard property index](../index.md).
