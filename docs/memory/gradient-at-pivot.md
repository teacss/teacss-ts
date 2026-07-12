# Generated gradient centers use `g-at` and `g-pivot`

Status: accepted and implemented

## Context

Generated radial and conic gradients previously shared `g-at:*` and one internal center-position state. This made a shared radial gradient and shared conic gradient on different surfaces unable to express different centers without surface overrides.

## Decision

`g-at:*` configures only the radial center and emits a complete `at ...` fragment. `g-pivot:*` configures only the conic center and also emits a complete `at ...` fragment. They use separate shared and surface-scoped internal variables, so they can coexist. Surface overrides are `bg-g-at:*` / `bg-g-pivot:*`, `border-g-at:*` / `border-g-pivot:*`, and `mask-g-at:*` / `mask-g-pivot:*`.

## Consequences

- Radial and conic center positions no longer conflict.
- Conic gradient assembly reads pivot state; radial assembly continues to read at state.
- `g-at:*` and `g-pivot:*` each merge only with their own component at the same scope.
- The old conic use of `g-at:*` is removed without a compatibility alias.
- Typed mask gradient components remain unchanged.
