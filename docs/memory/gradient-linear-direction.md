# Linear gradient direction uses `g-to` and `g-angle`

Status: accepted and implemented

## Context

Linear gradient direction previously used `g-to:*` for both side/corner directions and angle values. Both forms wrote the same internal linear-direction state, but `g-to:45deg` omitted the `to` keyword implied by its component name.

## Decision

`g-to:*` accepts only side/corner values such as `right` and emits a complete fragment such as `to right`. `g-angle:*` accepts only angle values such as `45deg` and emits the angle directly. Both write the same internal linear-direction state, including `bg-`, `border-`, and `mask-` surface overrides. Variables use domain-specific complete fragments, for example `g-to:$to|[to_right]` and `g-angle:$angle|45deg`. Indexed stop fields such as `g-5-angle:*` remain separate because they represent conic stop positions, not linear direction.

## Consequences

- Component names expose the side/corner and angle value domains directly.
- `g-to:*` and `g-angle:*` conflict at the same scope and use normal later-token-wins merging.
- Internal variables such as `--T-g-linear` and scoped variants remain unchanged.
- Runtime rules, autocomplete, generated vocabulary, Storybook, docs, and editor examples expose both components.
- The old `g-to:<angle>` spelling is removed without a compatibility alias.

## Alternatives considered

- Keep one `g-to:*` component for both domains: rejected because the component name does not predict angle output.
- Keep `g-to:<angle>` as an alias: rejected because multiple public spellings reduce vocabulary predictability.
