# Block step uses a bare default

Status: superseded by [Explicit values and canonical spellings](explicit-values-and-canonical-spellings.md). The text below records the earlier decision and is no longer the current public contract.

Bare `block-step` emits `block-step: 1lh`. This is the TeaCSS project default, not the CSS initial value: the shorthand's initial size component is `none`. The `lh` unit follows the element's computed line height, so the project default enables rhythmic sizing without fixing the step to a root-relative or absolute length.

TeaCSS also supports complete shorthand values through predictable escape hatches:

- `block-step:[24px_padding-box_start_nearest]` emits `block-step: 24px padding-box start nearest`.
- `block-step:$value` emits `block-step: var(--value)`.
- CSS-wide values such as `block-step:inherit` are accepted.

TeaCSS keeps the four explicit longhands: `block-step-size:`, `block-step-insert:`, `block-step-align:`, and `block-step-round:`. Use them when one component needs to cascade independently. A later complete `block-step:` shorthand supersedes earlier component longhands; a later longhand overrides only that component.

Direct component values such as `block-step:6`, `block-step:padding-box`, or `block-step:nearest` remain unsupported. Use the matching longhand for a single component, or put the complete CSS shorthand grammar in `[…]` or a CSS variable.
