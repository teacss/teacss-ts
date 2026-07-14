# Explicit values and canonical spellings

Status: accepted and implemented. This decision supersedes the bare `block-step` default recorded in `block-step-bare-default.md`.

TeaCSS keeps one predictable public spelling for each standard-preset rule. Convenience aliases that merely shorten a CSS keyword are not retained. Use `box-sizing:border-box`, `position:relative`, `border-collapse:collapse`, `float:inline-start`, `justify-content:space-between`, `transform-box:fill-box`, `transform-style:preserve-3d`, `order:0`, `list-style-type:decimal-leading-zero`, `grid-columns:*`, and `grid-rows:*`.

Value keywords also keep their CSS spelling. Use `bg-origin:border-box`, `bg-clip:content-box`, `bg-repeat:repeat-x`, `mask-origin:fill-box`, `mask-clip:no-clip`, `mask-repeat:no-repeat`, `mask-mode:match-source`, `overflow-wrap:break-word`, `word-break:break-all`, `word-break:keep-all`, and `text-transform:none`. The former shortened values and bare position/table spellings are removed without aliases.

Multi-keyword values use their complete CSS form. Use `scrollbar-gutter:[stable_both-edges]`; `scrollbar-gutter:both-edges` is not provided because it hides the required `stable` keyword.

Complete shorthands must carry an explicit value. Bare `border`, directional `border-*`, `outline`, `rule`, and `block-step` utilities are not provided. Use explicit longhands, a complete bracket value such as `border:[1px_solid_red]` or `block-step:[24px_padding-box_start_nearest]`, or a value-side CSS variable such as `outline:$value`.

Mask edge stops use only indexed, typed fields such as `mask-t-1-color:*` and `mask-t-9-position:*`. Position visibility uses singular `anchor-valid` and `anchor-visible` components. The former short, bare, plural, and hidden compatibility spellings are removed without aliases.

Arbitrary values and CSS variables remain grammar-level escape hatches. Generated references omit an escape example when it emits exactly the same CSS as an already listed first-class token, so the escape grammar does not appear as a parallel core choice.

`line-clamp:none` is not provided because the clamp utility is a multi-declaration WebKit recipe and a single token cannot safely restore every prior display and overflow state. Remove the active `line-clamp:*` recipe token when clamping is no longer wanted.
