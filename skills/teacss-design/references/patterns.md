# Patterns

Complete blueprints for the surfaces that appear in almost every product.
Each one applies the principles together — role-based color, concentric
radius, the five interaction states, named transitions, and a focus ring.
Adapt the family, radius, and rhythm to the project; keep the structure.

## Button

Variants belong in a recipe so the states are written once:

```ts
import { recipe, type ClassProp, type VariantProps } from "teacss";

export const button = recipe({
  className: [
    "inline-centered gap:2 rd:4x font-weight:5x text-wrap:nowrap",
    "transition-property:[background-color,_border-color,_color,_scale]",
    "transition-duration:150 transition-timing:smooth",
    "outline-width:2@focus-visible outline-offset:2 outline-color:iris-800",
    "scale:96@active",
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

An icon-only button keeps the same recipe plus a square box and an accessible
name in markup: `w:9 h:9 p:0` with `min-w:11@pointer-coarse min-h:11@pointer-coarse`.

## Field

The wrapper owns the border so focus and error states have one home:

```html
<div class="vstack gap:1">
  <label class="font-size:2x font-weight:5x text-color:gray-950" for="email">Email</label>
  <input
    id="email"
    class="reset-input peer w:full h:9 p-x:3 rd:4x font-size:3x
           bg-color:gray-150 text-color:gray-950
           border-width:1 border-color:gray-600
           border-color:gray-700@hover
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

Focus changes the border color *and* adds a ring that costs no layout. A text
input always matches `@focus-visible`, so one condition covers pointer and
keyboard users. `reset-input` does not remove the browser outline — if you
remove it elsewhere, this ring is what has to replace it. Keep the input at
`font-size:3x` so iOS does not zoom on focus.

## Card

Concentric radius, one elevation level, and one hover change:

```html
<article class="vstack gap:4 p:4 rd:8x bg-color:gray-150
                border-width:1 border-color:gray-500
                shadow:2x shadow:3x@hover
                transition-property:shadow transition-duration:150">
  <header class="vstack gap:1">
    <h3 class="font-size:4x line-height:4x font-weight:6x text-color:gray-950">Title</h3>
    <p class="font-size:2x line-height:2x text-color:gray-900">Supporting line</p>
  </header>
  <p class="font-size:3x line-height:3x max-w:[65ch]">Body copy.</p>
  <footer class="hstack gap:2 justify-content:end">
    <button class="rd:4x p-x:3 h:8">Cancel</button>
  </footer>
</article>
```

The numbers are concentric on purpose: an `rd:4x` (8px) control inside `p:4`
(16px) padding wants `rd:8x` (24px) on the card. An interactive card (the
whole surface is a link or button) adds `cursor:pointer` and the same focus
ring as a button. Nested cards are almost always a grouping mistake — use a
divider or spacing instead.

## Dialog

Scrim, centered surface, contained scrolling, and a reduced-motion answer:

```html
<div class="pos:fixed i:0 z-index:50 centered p:4 bg-color:black/50">
  <div
    role="dialog"
    class="vstack gap:5x w:full max-w:3c max-h:[85dvh] overflow-y:auto overscroll-behavior:contain
           p:5x rd:9x bg-color:gray-150 shadow:5x
           animation:fade-in-up animation-duration:200 animation-timing:decelerate
           animation:none@motion-reduce"
  >
    <h2 class="font-size:6x line-height:6x letter-spacing:6x font-weight:6x">Delete project</h2>
    <p class="font-size:3x line-height:3x text-color:gray-900">This cannot be undone.</p>
    <div class="hstack gap:2 justify-content:end">...</div>
  </div>
</div>
```

The dialog's `rd:9x` (32px) against `p:5x` (24px) padding keeps `rd:4x` (8px)
controls concentric in the corners. Content behind the dialog takes
`interactivity:inert`.

## Menu and list rows

The container owns spacing and dividers; the row owns its states:

```html
<div class="vstack p:1 rd:5x bg-color:gray-150 shadow:4x border-width:1 border-color:gray-500">
  <button class="hstack gap:2 w:full p-x:3 h:9 rd:4x text-align:start
                 bg-color:gray-200@hover bg-color:gray-300@aria-selected
                 outline-width:2@focus-visible outline-offset:[-2px]
                 transition-property:colors transition-duration:75">
    <span class="flex-grow:1 truncate min-w:0">Rename</span>
    <span class="font-size:1x text-color:gray-900 flex-shrink:0">⌘R</span>
  </button>
</div>
```

The row radius (`rd:4x`, 8px) plus the container's `p:1` (4px) matches the
container's `rd:5x` (12px). A negative outline offset keeps the focus ring
inside the clipped menu.

## Table

```html
<table class="w:full font-size:2x">
  <thead class="pos:sticky i-u:0 bg-color:gray-150 z-index:10">
    <tr class="text-align:start text-color:gray-900">
      <th class="p-y:2 p-x:3 font-weight:5x">Name</th>
      <th class="p-y:2 p-x:3 font-weight:5x text-align:end">Amount</th>
    </tr>
  </thead>
  <tbody class="divide-y divide-color:gray-500">
    <tr class="bg-color:gray-200@hover transition-property:colors transition-duration:75">
      <td class="p-y:2 p-x:3 truncate max-w:[32ch]">Invoice</td>
      <td class="p-y:2 p-x:3 text-align:end font-variant-numeric:tabular-nums">1,240.00</td>
    </tr>
  </tbody>
</table>
```

Numeric columns are right-aligned and tabular; text columns truncate with a
maximum measure. Dense tables shrink spacing before they shrink type.

## Badge and status

```html
<span class="inline-centered gap:1 h:6 p-x:2 rd:full font-size:1x font-weight:5x
             bg-color:green-200 text-color:green-950 border-width:1 border-color:green-500">
  Active
</span>
```

Pair the color with the word — the word is what carries the meaning.

## Empty state

```html
<div class="vstack gap:4 centered p:8x text-align:center">
  <div class="centered w:9x h:9x rd:full bg-color:gray-200 text-color:gray-900">...</div>
  <div class="vstack gap:1">
    <p class="font-size:4x line-height:4x font-weight:6x">No projects yet</p>
    <p class="font-size:2x line-height:2x text-color:gray-900 max-w:[42ch] text-wrap:pretty">
      Projects hold your documents and share settings with your team.
    </p>
  </div>
  <button class="h:9 p-x:4 rd:4x bg-color:iris-800 text-color:white">New project</button>
</div>
```

An empty state names what is missing, explains what the thing is for, and
offers the action that fills it. Loading is different from empty: use
`skeleton` placeholders shaped like the real content, and reserve the empty
state for a confirmed absence.

## Extracting the repetition

When a fragment appears on several components, declare it once in the CSS
entry and write the bare name:

```css
@shortcut card-surface "bg-color:gray-150 border-width:1 border-color:gray-500 rd:6x shadow:2x";
@shortcut focus-ring "outline-width:2@focus-visible outline-offset:2 outline-color:iris-800";
```

Conditions attach to the whole shortcut (`card-surface@md`). Use a shortcut
for a shared static fragment, a recipe for a component's typed variants, and
plain utilities for one-off work.
