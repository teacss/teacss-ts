# Linear gradient direction uses `g-to`

Status: accepted and implemented

## Context

Linear gradient direction previously had two public component names: `g-to:*` for side/corner directions and `g-angle:*` for angle directions. Both wrote the same internal linear-direction state.

## Decision

`g-to:*`, `bg-g-to:*`, and `border-g-to:*` are the only linear-direction components. Each accepts either a side/corner value such as `right`, a unit-bearing angle such as `45deg`, or a CSS variable such as `$direction`. A direction variable contains the complete linear-direction fragment, for example `to right` or `45deg`. The separate `g-angle:*` component is removed without a compatibility alias. Indexed stop fields such as `g-5-angle:*` remain because they represent conic stop positions, not linear direction.

## Consequences

- One public component name owns each linear-direction state.
- Direction keywords and angle values at the same scope use normal later-token-wins merging.
- Internal variables such as `--T-g-linear` and scoped variants remain unchanged.
- Runtime rules, autocomplete, generated vocabulary, Storybook, docs, and editor examples expose only `g-to:*` for linear direction.

## Alternatives considered

- Keep `g-to:*` and `g-angle:*`: rejected because two names owned the same state.
- Keep `g-angle:*` as an alias: rejected because compatibility aliases reduce vocabulary predictability.
