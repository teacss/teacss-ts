# Generated gradients exclude mask

Status: accepted and implemented

## Decision

The generated gradient family supports background and border surfaces only. `mask-g:*` type selectors, `mask-g-*` component overrides, and `mask-g-<index>-*` stop overrides are not provided.

All mask gradients belong to the masking family:

- `mask-linear`, `mask-radial`, and `mask-conic` provide one fixed slot per type and compose with `mask-composite:intersect`.
- Typed structured stops use `1/5/9`.
- `mask-linear:[…]`, `mask-radial:[…]`, and `mask-conic:[…]` provide complete single-slot arguments when more stops or custom grammar are needed.
- Directional edge masks remain in the same masking source family.

## Consequences

- `gradients.ts` has one shared `g-*` state layer and two surface override layers: `bg-g-*` and `border-g-*`.
- There is no generated mask surface, no `--T-g-mask-*` state, and no `mask-gradient` Storybook page.
- Global `g-*` state does not configure typed mask gradients.
- Removed `mask-g:*` usage must migrate to the corresponding typed mask family; generated indexes outside `1/5/9` migrate through a complete `mask-*:[…]` argument list.
