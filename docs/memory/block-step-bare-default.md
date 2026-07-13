# Block step uses a bare default

Bare `block-step` emits `block-step: 1lh`. This is the TeaCSS project default, not the CSS initial value: the shorthand's initial size component is `none`. The `lh` unit follows the element's computed line height, so the project default enables rhythmic sizing without fixing the step to a root-relative or absolute length.

TeaCSS keeps the four explicit longhands: `block-step-size:`, `block-step-insert:`, `block-step-align:`, and `block-step-round:`. They compose with the bare primitive and can override its individual components. No value-bearing `block-step:*` utility is provided.

For an intent-focused migration that deliberately preserves the other components already present in the cascade, move only the authored component to its matching longhand:

- `block-step:none` becomes `block-step-size:none`.
- `block-step:6` becomes `block-step-size:6`.
- `block-step:padding-box` becomes `block-step-insert:padding-box`.
- `block-step:start` becomes `block-step-align:start`.
- `block-step:nearest` becomes `block-step-round:nearest`.
- `block-step:[24px_padding-box_start_nearest]` becomes `block-step-size:24px block-step-insert:padding-box block-step-align:start block-step-round:nearest`.

The single-longhand forms above are not cascade-equivalent to the old shorthand. A CSS shorthand resets omitted components to their initial values. Preserve that exact behavior by expanding all four longhands; the component initials are size `none`, insert `margin-box`, align `auto`, and round `up`:

```txt
block-step:none          -> block-step-size:none block-step-insert:margin-box block-step-align:auto block-step-round:up
block-step:6             -> block-step-size:6 block-step-insert:margin-box block-step-align:auto block-step-round:up
block-step:padding-box   -> block-step-size:none block-step-insert:padding-box block-step-align:auto block-step-round:up
block-step:start         -> block-step-size:none block-step-insert:margin-box block-step-align:start block-step-round:up
block-step:nearest       -> block-step-size:none block-step-insert:margin-box block-step-align:auto block-step-round:nearest
```

CSS-wide shorthand values (`inherit`, `initial`, `revert`, `revert-layer`, and `unset`) migrate exactly by assigning the same keyword to all four longhands. An old `block-step:$step` token has no direct exact migration because one variable contains the complete shorthand grammar; refactor it into component variables or apply that shorthand outside TeaCSS.
