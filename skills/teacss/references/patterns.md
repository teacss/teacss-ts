# Component Patterns

TeaCSS implementation blueprints applying [the design translation](design.md):
role-based color, concentric radius, five interaction states, named transitions,
visible focus.
Use them after the owning skill or project conventions choose the direction.
Adapt family, radius, and rhythm to the project; keep the structure.

## Button

```ts
import { recipe, type ClassProp, type VariantProps } from "teacss";

export const button = recipe({
  className: [
    "d:inline-flex align-items:center justify-content:center gap:2 rd:4x font-weight:5x text-wrap:nowrap",
    "transition-property:[background-color,_border-color,_color,_scale]",
    "transition-duration:150 transition-timing:smooth",
    "outline-width:2@focus-visible outline-offset:2 outline-color:iris-800",
    "scale:96@active opacity:60@disabled cursor:not-allowed@disabled",
  ].join(" "),
  variants: {
    tone: {
      solid: "bg-color:iris-800 bg-color:iris-850@hover text-color:white",
      subtle: "bg-color:gray-200 bg-color:gray-300@hover text-color:gray-950",
      ghost: "bg-color:transparent bg-color:gray-200@hover text-color:gray-950",
      danger: "bg-color:red-800 bg-color:red-850@hover text-color:white",
    },
    size: {
      sm: "h:8 p-x:3 font-size:2x",
      md: "h:9 p-x:4 font-size:2x",
      lg: "h:11 p-x:5 font-size:3x",
    },
  },
  defaultVariants: { tone: "solid", size: "md" },
});

export type ButtonProps = VariantProps<typeof button> & ClassProp;
```

Icon-only: same recipe with `w:9 h:9 p:0`,
`min-w:11@pointer-coarse min-h:11@pointer-coarse`, and a name in markup.

## Field

```html
<div class="d:flex flex-direction:column gap:1">
  <label class="font-size:2x font-weight:5x" for="email">Email</label>
  <input
    id="email"
    class="peer w:100% h:9 p-x:3 rd:4x font-size:3x
           bg-color:gray-150 text-color:gray-950
           border-width:1 border-color:gray-600 border-color:gray-700@hover
           border-color:iris-800@focus-visible
           shadow-outline-width:2@focus-visible shadow-outline-color:iris-800/30
           border-color:red-500@user-invalid
           text-color:gray-900@::placeholder
           transition-property:colors transition-duration:150"
  />
  <p class="font-size:1x text-color:gray-900 text-color:red-950@peer-user-invalid">
    We only use this for sign-in.
  </p>
</div>
```

A text input always matches `@focus-visible`, so one condition covers pointer
and keyboard. If application CSS removes the browser outline, this ring must
replace it.

## Card

```html
<article class="d:flex flex-direction:column gap:4 p:4 rd:8x bg-color:gray-150
                border-width:1 border-color:gray-500
                shadow:2x shadow:3x@hover
                transition-property:shadow transition-duration:150">
  <h3 class="font-size:4x line-height:4x font-weight:6x">Title</h3>
  <p class="font-size:3x line-height:3x max-w:[65ch]">Body copy.</p>
  <footer class="d:flex flex-direction:row align-items:center gap:2 justify-content:end">
    <button class="rd:4x p-x:3 h:8">Cancel</button>
  </footer>
</article>
```

Concentric: an `rd:4x` (8px) control inside `p:4` (16px) wants `rd:8x` (24px).
A card that is itself a link adds `cursor:pointer` and the button's focus
ring. Nested cards are usually a grouping mistake — use a divider or spacing.

## Dialog

```html
<div class="pos:fixed i:0 z-index:50 d:flex align-items:center justify-content:center p:4 bg-color:black/50">
  <div
    role="dialog"
    class="d:flex flex-direction:column gap:5x w:100% max-w:3c max-h:[85dvh]
           overflow-y:auto overscroll-behavior:contain
           p:5x rd:9x bg-color:gray-150 shadow:5x
           animation:fade-in-up animation-duration:200
           animation-timing:decelerate animation:none@motion-reduce"
  >
    <h2 class="font-size:6x line-height:6x letter-spacing:6x font-weight:6x">
      Delete project
    </h2>
    <p class="font-size:3x line-height:3x text-color:gray-900">This cannot be undone.</p>
    <div class="d:flex flex-direction:row align-items:center gap:2 justify-content:end">...</div>
  </div>
</div>
```

`rd:9x` (32px) against `p:5x` (24px) keeps `rd:4x` controls concentric.
Content behind the dialog takes `interactivity:inert`.

## Menu

```html
<div class="d:flex flex-direction:column p:1 rd:5x bg-color:gray-150 shadow:4x border-width:1 border-color:gray-500">
  <button class="d:flex flex-direction:row align-items:center gap:2 w:100% p-x:3 h:9 rd:4x text-align:start
                 bg-color:gray-200@hover bg-color:gray-300@aria-selected
                 outline-width:2@focus-visible outline-offset:[-2px]
                 transition-property:colors transition-duration:75">
    <span class="flex-grow:1 overflow:hidden text-overflow:ellipsis white-space:nowrap min-w:0">Rename</span>
    <span class="font-size:1x text-color:gray-900 flex-shrink:0">⌘R</span>
  </button>
</div>
```

The row's `rd:4x` (8px) plus the container's `p:1` (4px) matches its `rd:5x`
(12px). The negative outline offset keeps the ring inside the clipped menu.

## Table

```html
<table class="w:100% font-size:2x">
  <thead class="pos:sticky i-u:0 bg-color:gray-150 z-index:10">
    <tr class="text-color:gray-900">
      <th class="p-y:2 p-x:3 font-weight:5x text-align:start">Name</th>
      <th class="p-y:2 p-x:3 font-weight:5x text-align:end">Amount</th>
    </tr>
  </thead>
  <tbody class="divide-y divide-color:gray-500">
    <tr class="bg-color:gray-200@hover transition-property:colors transition-duration:75">
      <td class="p-y:2 p-x:3 overflow:hidden text-overflow:ellipsis white-space:nowrap max-w:[32ch]">Invoice</td>
      <td class="p-y:2 p-x:3 text-align:end font-variant-numeric:tabular-nums">1,240.00</td>
    </tr>
  </tbody>
</table>
```

Numeric columns align right and use tabular figures; text columns truncate at
a measure. Dense tables shrink spacing before type.

## Status and empty states

```html
<span class="d:inline-flex align-items:center justify-content:center gap:1 h:6 p-x:2 rd:9999px font-size:1x font-weight:5x
             bg-color:green-200 text-color:green-950">
  Active
</span>
```

The word carries the meaning; the color reinforces it. An empty state
(`d:flex flex-direction:column align-items:center justify-content:center gap:4 p:8x text-align:center`, explanation capped at
`max-w:[42ch] text-wrap:pretty`) names what is missing, says what it is for,
and offers the action. Loading is not empty — use application-owned
placeholders shaped like the real content.
