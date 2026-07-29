# Standard: transforms

This category contains 23 focused property references. Open only the property needed for the current task.

## Composition

`translate:`, `rotate:`, and `scale:` use the CSS individual transform properties and can coexist with `transform:[…]`. CSS applies them in translate → rotate → scale order before the authored `transform` function list. `transform:none` clears only that list; it does not clear the individual translate, rotate, or scale properties.

`translate-x:`, `translate-y:`, and `translate-z:` compose into one `translate` declaration; scale-axis utilities compose similarly into `scale`. `rotate-x:`, `rotate-y:`, `rotate-z:`, `skew:`, `skew-x:`, and `skew-y:` compose through TeaCSS's fixed transform-function chain. Use `transform:[…]` when function order must be authored exactly.

Transforms change painting without changing normal layout flow. `zoom:` is the exception: it changes the layout footprint, unlike `scale:`.

For visible 3D depth, put `perspective:` on an ancestor of the transformed child. Use `transform-style:preserve-3d` on a group whose descendants retain separate z positions. `translate-z:` accepts lengths, not percentages or `full`; `scale-z:` becomes observable only when descendants occupy different z depths.

`transform-origin:` changes the element's pivot, `perspective-origin:` changes the perspective container's vanishing point, and `transform-box:` chooses the reference box used by origins and percentage transforms.

Examples: `translate-x:4 translate-y:-2 rotate:12 scale:110` or `transform:[translateX(6px)_rotate(12deg)_scale(1.1)]`. For 3D, use `perspective:300` on the parent, `transform-style:preserve-3d rotate-y:45` on the group, and `translate-z:[28px]` on the child.

| Property | Tier | Kind |
| --- | --- | --- |
| [`transform`](transform.md) | `stable` | `direct` |
| [`transform-origin`](transform-origin.md) | `stable` | `direct` |
| [`transform-box`](transform-box.md) | `stable` | `direct` |
| [`transform-style`](transform-style.md) | `stable` | `direct` |
| [`translate`](translate.md) | `stable` | `mixed` |
| [`translate-x`](translate-x.md) | `advanced` | `composer` |
| [`translate-y`](translate-y.md) | `advanced` | `composer` |
| [`translate-z`](translate-z.md) | `advanced` | `composer` |
| [`scale`](scale.md) | `stable` | `mixed` |
| [`scale-x`](scale-x.md) | `advanced` | `composer` |
| [`scale-y`](scale-y.md) | `advanced` | `composer` |
| [`scale-z`](scale-z.md) | `advanced` | `composer` |
| [`rotate`](rotate.md) | `stable` | `direct` |
| [`rotate-x`](rotate-x.md) | `advanced` | `composer` |
| [`rotate-y`](rotate-y.md) | `advanced` | `composer` |
| [`rotate-z`](rotate-z.md) | `advanced` | `composer` |
| [`skew`](skew.md) | `stable` | `composer` |
| [`skew-x`](skew-x.md) | `advanced` | `composer` |
| [`skew-y`](skew-y.md) | `advanced` | `composer` |
| [`perspective`](perspective.md) | `stable` | `direct` |
| [`perspective-origin`](perspective-origin.md) | `stable` | `direct` |
| [`backface-visibility`](backface-visibility.md) | `stable` | `direct` |
| [`zoom`](zoom.md) | `stable` | `direct` |

[Back to the Standard property index](../index.md).
