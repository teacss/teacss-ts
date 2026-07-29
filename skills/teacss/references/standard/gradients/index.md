# Standard: gradients

This category contains 4 focused property references. Open only the property needed for the current task.

## How gradient composers combine

A gradient activator selects the generated output; component and stop utilities configure it. Shared `g-*` state can feed background, border, and mask gradients on the same element. Narrower scopes override only their target:

`g-*` → `{bg|border|mask}-g-*` → `mask-g-{linear|radial|conic}-*`

Stops use indexes `1` through `9`; there is no index `0`. Their default positions are `0%`, `20%` through `80%`, and `100%`. Linear and radial gradients read `position`, while conic gradients read `angle`. `N:none` disables that stop only in its current scope.

Linear gradients use `to` or `angle`; radial gradients use `shape` and `at`; conic gradients use `from` and `pivot`. All types can use `in` and indexed colors. Variable values for `to`, `from`, `at`, `pivot`, and `in` must contain the complete CSS fragment, for example `g-to:$to|[to_right]`.

`bg-g:*` and `border-g:*` support linear, radial, conic, and their repeating forms. A border gradient also needs a visible border width and style.

## Mask composition

`mask-g:<type>` creates one mask layer. Its types share one source, so a later type replaces an earlier one.

The bare `mask-g-linear`, `mask-g-radial`, and `mask-g-conic` utilities are additive activators. Any combination may be enabled; output order is always linear → radial → conic, and the layers are combined with `mask-composite:intersect`. Component and stop utilities configure a family but do not activate it.

A later complete `mask-image:[…]` replaces the generated mask source, and an explicit `mask-composite:*` replaces the generated composite value under normal merge rules.

## Edge masks

`mask-edges` is the name of this feature group, not a utility. Edge masks use:

`mask-{t|r|b|l|x|y}-{1|9}-{color|position}:value`

`1` is the interior/start stop and `9` is the named-edge/end stop. There are no middle indexes or `from`/`to` aliases. `x` mirrors a field to left and right; `y` mirrors it to top and bottom. Combined edge layers are emitted in left → right → bottom → top order and intersected.

Edge masks and generated mask-gradient activators both own the mask source and composite. Within one `cn()` scope, the later family replaces the earlier one.

| Property | Tier | Kind |
| --- | --- | --- |
| [`background-gradient`](background-gradient.md) | `stable` | `composer` |
| [`border-gradient`](border-gradient.md) | `stable` | `composer` |
| [`mask-gradient`](mask-gradient.md) | `stable` | `composer` |
| [`mask-edges`](mask-edges.md) | `stable` | `composer` |

[Back to the Standard property index](../index.md).
