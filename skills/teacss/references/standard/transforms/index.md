# Standard: transforms

This category contains 23 focused property references. Stable, direct rules are the default; the Notes column shows exceptions.

| Property | Public forms | Notes |
| --- | --- | --- |
| [`transform`](transform.md) | `transform:` | — |
| [`transform-origin`](transform-origin.md) | `transform-origin:` | — |
| [`transform-box`](transform-box.md) | `transform-box:` | — |
| [`transform-style`](transform-style.md) | `transform-style:` | — |
| [`translate`](translate.md) | `translate:` | `mixed` |
| [`translate-x`](translate-x.md) | `translate-x:` | `advanced`, `composer` |
| [`translate-y`](translate-y.md) | `translate-y:` | `advanced`, `composer` |
| [`translate-z`](translate-z.md) | `translate-z:` | `advanced`, `composer` |
| [`scale`](scale.md) | `scale:` | `mixed` |
| [`scale-x`](scale-x.md) | `scale-x:` | `advanced`, `composer` |
| [`scale-y`](scale-y.md) | `scale-y:` | `advanced`, `composer` |
| [`scale-z`](scale-z.md) | `scale-z:` | `advanced`, `composer` |
| [`rotate`](rotate.md) | `rotate:` | — |
| [`rotate-x`](rotate-x.md) | `rotate-x:` | `advanced`, `composer` |
| [`rotate-y`](rotate-y.md) | `rotate-y:` | `advanced`, `composer` |
| [`rotate-z`](rotate-z.md) | `rotate-z:` | `advanced`, `composer` |
| [`skew`](skew.md) | `skew:` | `composer` |
| [`skew-x`](skew-x.md) | `skew-x:` | `advanced`, `composer` |
| [`skew-y`](skew-y.md) | `skew-y:` | `advanced`, `composer` |
| [`perspective`](perspective.md) | `perspective:` | — |
| [`perspective-origin`](perspective-origin.md) | `perspective-origin:` | — |
| [`backface-visibility`](backface-visibility.md) | `backface-vis:` | — |
| [`zoom`](zoom.md) | `zoom:` | — |

## Composition

`translate:`, `rotate:`, and `scale:` use the CSS individual transform properties and can coexist with `transform:[…]`. CSS applies them in translate → rotate → scale order before the authored `transform` function list. `transform:none` clears only that list; it does not clear the individual translate, rotate, or scale properties.

`translate-x:`, `translate-y:`, and `translate-z:` compose into one `translate` declaration; scale-axis utilities compose similarly into `scale`. `rotate-x:`, `rotate-y:`, `rotate-z:`, `skew:`, `skew-x:`, and `skew-y:` compose through TeaCSS's fixed transform-function chain. Use `transform:[…]` when function order must be authored exactly.

Transforms change painting without changing normal layout flow. `zoom:` is the exception: it changes the layout footprint, unlike `scale:`.

For visible 3D depth, put `perspective:` on an ancestor of the transformed child. Use `transform-style:preserve-3d` on a group whose descendants retain separate z positions. `translate-z:` accepts lengths, not percentages or `full`; `scale-z:` becomes observable only when descendants occupy different z depths.

`transform-origin:` changes the element's pivot, `perspective-origin:` changes the perspective container's vanishing point, and `transform-box:` chooses the reference box used by origins and percentage transforms.

Examples: `translate-x:4 translate-y:-2 rotate:12 scale:110` or `transform:[translateX(6px)_rotate(12deg)_scale(1.1)]`. For 3D, use `perspective:300` on the parent, `transform-style:preserve-3d rotate-y:45` on the group, and `translate-z:[28px]` on the child.

[Back to the Standard property index](../index.md).
