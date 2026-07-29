# Standard: animations

This category contains 13 focused property references. Open only the property needed for the current task.

## Resource ownership

`animation:<name>` is a theme-resource shorthand. It reads `theme.animation.keyframes`, combines the matching duration, timing, iteration, and extra properties, defaults duration to `1s` when none is configured, and emits that top-level `@keyframes` resource only when the name is used. Conditions and `!` affect the element declaration, not the generated keyframes.

`animation:[…]` and `animation:$value` are literal shorthands: they do not expand a theme resource or generate keyframes. `animation-name:<name>` likewise only references an existing `@keyframes`; define raw keyframes at stylesheet top level or also use `animation:<name>` to materialize a theme resource. There is no public `keyframes:<name>` utility. Explicit animation longhands can override the matching part of a theme shorthand.

Example: `animation:fade-in animation-duration:300 animation-fill:both animation-play:paused!@motion-reduce`.

| Property | Tier | Kind |
| --- | --- | --- |
| [`animation`](animation.md) | `stable` | `shorthand` |
| [`animation-name`](animation-name.md) | `stable` | `direct` |
| [`animation-duration`](animation-duration.md) | `stable` | `direct` |
| [`animation-timing-function`](animation-timing-function.md) | `stable` | `direct` |
| [`animation-delay`](animation-delay.md) | `stable` | `direct` |
| [`animation-iteration-count`](animation-iteration-count.md) | `stable` | `direct` |
| [`animation-direction`](animation-direction.md) | `stable` | `direct` |
| [`animation-fill-mode`](animation-fill-mode.md) | `stable` | `direct` |
| [`animation-play-state`](animation-play-state.md) | `stable` | `direct` |
| [`animation-composition`](animation-composition.md) | `stable` | `direct` |
| [`animation-timeline`](animation-timeline.md) | `stable` | `direct` |
| [`animation-range-start`](animation-range-start.md) | `stable` | `direct` |
| [`animation-range-end`](animation-range-end.md) | `stable` | `direct` |

[Back to the Standard property index](../index.md).
