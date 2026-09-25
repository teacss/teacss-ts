# Component Patterns

TeaCSS implementation blueprints applying [the design translation](design.md).
These use Standard only, not the optional [Official catalogue](presets.md).
Adapt tokens to the project and use unique IDs per instance. CSS does not supply
event handlers or an ARIA widget's keyboard model.

## Button

```ts
import { recipe, type ClassProp, type VariantProps } from "teacss";

export const button = recipe({
  className: [
    "d:inline-flex align-items:center justify-content:center gap:2 rd:4x font-weight:5x text-wrap:nowrap",
    "transition-property:colors transition-duration:150 transition-timing:smooth",
    "transition-property:none@motion-reduce",
    "outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:2 outline-color:iris-800",
    "opacity:60@disabled cursor:not-allowed@disabled",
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
Render an action as `<button type="button">`; use `type="submit"` for form
submission. The recipe supplies classes, not the native element or its handler.

## Field

```html
<div class="d:flex flex-direction:column gap:1">
  <label class="font-size:2x font-weight:5x" for="email">Email</label>
  <input
    id="email"
    name="email"
    type="email"
    autocomplete="email"
    aria-describedby="email-hint"
    data-css-peer
    class="w:100% h:9 p-x:3 rd:4x font-size:3x
           bg-color:gray-150 text-color:gray-950
           border-width:1 border-color:gray-600 border-color:gray-700@hover
           border-color:iris-800@focus-visible
           shadow-outline-width:2@focus-visible shadow-outline-color:iris-800/30
           border-color:red-500@user-invalid
           text-color:gray-900@::placeholder
           transition-property:colors transition-duration:150"
  />
  <p id="email-hint" class="font-size:1x text-color:gray-900 text-color:red-950@peer-user-invalid">
    We only use this for sign-in.
  </p>
</div>
```

Preserve the native outline; the shadow is additional emphasis. Invalid colors
do not explain an error: provide validation text and associate it with the field.

## Card

```html
<article class="d:flex flex-direction:column gap:4 p:4 rd:8x bg-color:gray-150
                border-width:1 border-color:gray-500
                shadow:2x">
  <h3 class="font-size:4x line-height:4x font-weight:6x">Title</h3>
  <p class="font-size:3x line-height:3x max-w:[65ch]">Body copy.</p>
  <footer class="d:flex flex-direction:row align-items:center gap:2 justify-content:end">
    <button type="button" class="rd:4x p-x:3 h:8">Cancel</button>
  </footer>
</article>
```

At default theme values, an `rd:4x` (8px) control inside `p:4` (16px) matches
`rd:8x` (24px). Use a real link for a navigable card; never nest the Cancel
button or other interactive controls inside that link.

## Dialog

```html
<dialog id="delete-dialog" aria-labelledby="delete-title" aria-describedby="delete-description"
        class="m:auto w:[calc(100%_-_2rem)] max-w:3c max-h:[85dvh]
               overflow-y:auto overscroll-behavior:contain
               p:5x rd:9x bg-color:gray-150 shadow:5x bg-color:black/50@::backdrop">
  <div class="d:flex flex-direction:column gap:5x">
    <h2 id="delete-title" class="font-size:6x line-height:6x letter-spacing:6x font-weight:6x">
      Delete project
    </h2>
    <p id="delete-description" class="font-size:3x line-height:3x text-color:gray-900">This cannot be undone.</p>
    <form method="dialog" class="d:flex justify-content:end">
      <button autofocus value="cancel">Cancel</button>
    </form>
  </div>
</dialog>
```

Open this native dialog with `showModal()` from the application's trigger
handler, not by styling it visible. Keep layout classes on the inner wrapper
so they do not override the closed dialog's display. Verify Escape, Tab
containment and return focus. Wire the destructive action separately; this
example only demonstrates cancellation and initial focus on the safer action.

## Menu

```html
<div class="d:flex flex-direction:column p:1 rd:5x bg-color:gray-150 shadow:4x border-width:1 border-color:gray-500">
  <button type="button" class="d:flex flex-direction:row align-items:center gap:2 w:100% p-x:3 h:9 rd:4x text-align:start
                 bg-color:gray-200@hover
                 outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:[-2px] outline-color:iris-800
                 transition-property:colors transition-duration:75 transition-property:none@motion-reduce">
    <span class="flex-grow:1 overflow:hidden text-overflow:ellipsis white-space:nowrap min-w:0">Rename</span>
    <span class="font-size:1x text-color:gray-900 flex-shrink:0">⌘R</span>
  </button>
</div>
```

The row's `rd:4x` (8px) plus the container's `p:1` (4px) matches its `rd:5x`
(12px). The negative outline offset keeps the ring inside the clipped menu.
This is a visual action-list specimen. Add `role="menu"` only when implementing
the corresponding menu items, arrow navigation, dismissal and focus return.
Display a keyboard shortcut only if the application implements it.

## Table

```html
<table class="w:100% font-size:2x">
  <thead class="pos:sticky i-u:0 bg-color:gray-150 z-index:10">
    <tr class="text-color:gray-900">
      <th class="p-y:2 p-x:3 font-weight:5x text-align:start">Name</th>
      <th class="p-y:2 p-x:3 font-weight:5x text-align:end">Amount</th>
    </tr>
  </thead>
  <tbody class="divide-y-width:1 divide-color:gray-500">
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
