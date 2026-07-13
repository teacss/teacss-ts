# Generated mask gradients use fixed family layers

Status: accepted and implemented in v00.60.

`mask-g-linear`, `mask-g-radial`, and `mask-g-conic` share one fixed `linear → radial → conic` mask-image stack. Each activator writes only its family variable (`--T-g-mask-linear`, `--T-g-mask-radial`, or `--T-g-mask-conic`), inactive slots use an opaque neutral gradient, and the three slots intersect through `mask-composite:intersect`.

Family-local components and stops use `mask-g-linear-*`, `mask-g-radial-*`, and `mask-g-conic-*`. Their value fallback order is family → mask surface → shared → default. Linear/radial stops expose color and position; conic stops expose color and angle; indexes are `1…9` and a family-local `none` disables one stop.

Different mask families coexist. Repeating generated mask gradients are not provided. Background and border generated gradients remain single-layer and last-token-wins.

The additive activators use the same bare family keys as their scoped components: `mask-g-linear`, `mask-g-radial`, and `mask-g-conic`. The colon forms `mask-g:linear`, `mask-g:radial`, and `mask-g:conic` remain single-layer type selectors that share one merge key, so the later type wins. These are separate behaviors, not aliases.

The duplicate typed families are removed without aliases. Use `mask-image:[…]` when a full custom CSS mask image is required. Directional `mask-t/r/b/l/x/y-*` edge masks remain a separate feature within the gradients group.
