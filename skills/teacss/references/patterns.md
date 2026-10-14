# Component Patterns

Copyable Standard-only examples; adapt tokens and give each instance unique IDs.
Supply native semantics, handlers, and any widget keyboard behavior. For styling
choices, see [design decisions](design.md); for ready-made structures, see
[Official shortcuts](presets.md).

## Multilingual content

For a few labels or sections, hide each translation outside its language with
one direct condition. No shortcut is needed:

```html
<html lang="zh-CN">
  <body>
    <button type="button">
      <span lang="zh" class="d:none!@!lang-zh">保存</span>
      <span lang="zh-CN" class="d:none!@!lang-zh-CN">保存</span>
      <span lang="en" class="d:none!@!lang-en">Save</span>
      <span lang="ja" class="d:none!@!lang-ja">保存する</span>
    </button>
  </body>
</html>
```

Only the `zh-CN` span is shown here. Its local `lang` labels the text for markup
readability and accessibility; conditions read only root `<html lang>`. Use `ja`
for Japanese. Tags match independently and ignore ASCII case; see
[matching rules](conditions.md#root-language).

Resolve unsupported languages in application code before rendering. This example
chooses `zh` as its own fallback, preserving conventional tag spelling:

```js
const supportedLanguages = ["zh", "zh-CN", "en", "ja"];
const resolveLanguage = value => supportedLanguages.find(
  tag => tag.toLowerCase() === String(value ?? "").trim().toLowerCase(),
) ?? "zh";

document.documentElement.lang = resolveLanguage("zh-cn"); // zh-CN
```

- SSR and hydration must use the same resolved root language. Supply every
  supported translation; missing/unsupported root language hides all alternatives.
- Selected text keeps its original display. `!` prevents ordinary component/state
  styles from revealing inactive text; avoid other important display declarations.
- Use exactly one hiding guard per alternative. Combining `@!lang-zh` and
  `@!lang-en` hiding tokens hides the element in every language.
- Keep controls, handlers, and state once. Translate attributes (`placeholder`,
  `aria-label`), titles and formatted values in application code. For large content,
  render the chosen dictionary entry; use language conditions for styling.

## Button

```ts
import { recipe, type ClassProp, type VariantProps } from "@teacss/classes";

export const button = recipe({
  defaults: [
    "d:inline-flex ali:center juc:center gap:2 rd:2x font-weight:5x text-wrap:nowrap",
    "transition-property:colors transition-duration:150 transition-timing:smooth",
    "transition-property:none@motion-reduce",
    "outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:2 outline-color:focused-900",
    "opacity:60@disabled cursor:not-allowed@disabled",
  ].join(" "),
  variants: {
    tone: {
      primary: "bg-color:primary-800 bg-color:primary-850@hover text-color:primary-000",
      subtle: "bg-color:neutral-200 bg-color:neutral-300@hover text-color:neutral-950",
      ghost: "bg-color:transparent bg-color:neutral-200@hover text-color:neutral-950",
      danger: "bg-color:failure-900 bg-color:failure-950@hover text-color:neutral-100",
    },
    size: {
      compact: "min-block-size:6 p-block:0 p-inline:2 font-size:2x line-height:2x",
      md: "min-block-size:8 p-block:1 p-inline:3 font-size:2x line-height:2x",
      touch: "min-block-size:9 p-block:1 p-inline:3 font-size:3x line-height:3x",
    },
  },
  defaultVariants: { tone: "primary", size: "md" },
});

export type ButtonProps = VariantProps<typeof button> & ClassProp;
```

For an icon-only button, add `w:9 h:9 min-block-size:9 p:0`,
`min-w:11@pointer-coarse min-h:11@pointer-coarse`, and an accessible name.
The minimum replaces the size variant's floor; setting height alone cannot lower it.
Use `<button type="button">` for actions or `type="submit"` for form submission.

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
    class="w:100% min-block-size:9 p-block:1 p-inline:3 rd:2x font-size:3x
           bg-color:neutral-150 text-color:neutral-950
           border-width:1 border-color:neutral-600 border-color:neutral-700@hover
           border-color:focused-900@focus-visible
           shadow-outline-width:2@focus-visible shadow-outline-color:focused-900/30
           border-color:failure-900@user-invalid
           text-color:neutral-900@::placeholder
           transition-property:colors transition-duration:150"
  />
  <p id="email-hint" class="font-size:1x text-color:neutral-900 text-color:failure-900@peer-user-invalid">
    We only use this for sign-in.
  </p>
</div>
```

Keep the native outline alongside the shadow. Add explanatory validation text
and associate it with the field when invalid.

## Card

```html
<article class="d:flex flex-direction:column gap:4 p:4 rd:4x bg-color:neutral-150
                border-width:1 border-color:neutral-500
                shadow:2x">
  <h3 class="font-size:4x line-height:4x font-weight:6x">Title</h3>
  <p class="font-size:3x line-height:3x max-w:[65ch]">Body copy.</p>
  <footer class="d:flex flex-direction:row ali:center gap:2 juc:end">
    <button type="button" class="rd:2x p-inline:3 p-block:1 min-block-size:8">Cancel</button>
  </footer>
</article>
```

The radii account for the inset; see [surfaces](design.md#surfaces). For a
navigable card, use a link that excludes buttons and other interactive controls.

## Dialog

```html
<dialog id="delete-dialog" aria-labelledby="delete-title" aria-describedby="delete-description"
        class="m:auto w:[calc(100%_-_2rem)] max-w:3c max-h:[85dvh]
               overflow-y:auto overscroll-behavior:contain
               p:6 rd:4x bg-color:neutral-150 shadow:5x bg-color:neutral-950/50@::backdrop">
  <div class="d:flex flex-direction:column gap:5x">
    <h2 id="delete-title" class="font-size:6x line-height:6x letter-spacing:6x font-weight:6x">
      Delete project
    </h2>
    <p id="delete-description" class="font-size:3x line-height:3x text-color:neutral-900">This cannot be undone.</p>
    <form method="dialog" class="d:flex juc:end">
      <button autofocus value="cancel">Cancel</button>
    </form>
  </div>
</dialog>
```

Open with `showModal()`. Keep layout classes on the inner wrapper to preserve
the closed dialog's display behavior. Verify Escape, focus containment, and
focus return. This example focuses Cancel; wire the destructive action separately.

## Menu

```html
<div class="d:flex flex-direction:column p:1 rd:4x bg-color:neutral-100 shadow:4x border-width:1 border-color:neutral-500">
  <button type="button" class="d:flex flex-direction:row ali:center gap:2 w:100% p-inline:3 p-block:1 min-block-size:8 rd:2x text-align:start
                 bg-color:neutral-200@hover
                 outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:[-2px] outline-color:focused-900
                 transition-property:colors transition-duration:75 transition-property:none@motion-reduce">
    <span class="flex-grow:1 overflow:hidden text-overflow:ellipsis white-space:nowrap min-w:0">Rename</span>
    <span class="font-size:1x text-color:neutral-900 flex-shrink:0">⌘R</span>
  </button>
</div>
```

The inset outline keeps focus inside the row. Add `role="menu"` only with
menu-item semantics, arrow navigation, dismissal, and focus return. Display
`⌘R` only if the application implements that shortcut.

## Table

```html
<table class="w:100% font-size:2x line-height:2x">
  <thead class="pos:sticky i-u:0 bg-color:neutral-150 z-index:10">
    <tr class="text-caption text-color:neutral-900">
      <th class="p-y:1.5 p-x:3 font-weight:5x text-align:start">Name</th>
      <th class="p-y:1.5 p-x:3 font-weight:5x text-align:end">Amount</th>
    </tr>
  </thead>
  <tbody class="divide-y-width:1 divide-color:neutral-500">
    <tr class="bg-color:neutral-300@hover bg-color:primary-200@aria-selected bg-color:primary-300@aria-selected@hover
               transition-property:colors transition-duration:75">
      <td class="p-y:1.5 p-x:3 overflow:hidden text-overflow:ellipsis white-space:nowrap max-w:[32ch]">Invoice</td>
      <td class="p-y:1.5 p-x:3 text-align:end font-variant-numeric:tabular-nums">1,240.00</td>
    </tr>
  </tbody>
</table>
```

Rows are 32px: 20px leading plus 6px block padding. Cells holding a 24px compact
control use `p-y:1`. Align numbers with tabular figures and end alignment; with
Official enabled, `table table-row table-numeric` supplies the same geometry.

## Report

This dictionary is an example. Its meanings and target palettes belong to the
application, not to TeaCSS or a component library. Share one dictionary between
the report and the workbench:

```css
@presets "standard,icons,official";
@custom office "indigo";
@custom retail "teal";
@custom residential "gold";
@custom industrial "plum";
@custom other "brown";
@custom occupancy "sky";
@custom up "teal";
@custom down "plum";
@custom focused "primary";
@teacss;
```

```html
<article class="d:grid gap:6 max-w:5c m-x:auto p:6 bg-color:neutral-100 text-color:neutral-950">
  <header>
    <h1 class="heading-5x font-weight:6x">Portfolio report</h1>
    <div class="prose-hans"><p>Summary and judgement with their supporting figures.</p></div>
  </header>
  <section class="d:grid gap:3 border-u-width:1 border-color:neutral-500 p-u:6">
    <h2 class="heading-3x">Key figures</h2>
    <p class="heading-6x font-variant-numeric:tabular-nums">92%</p>
    <p class="text-color:up-900">+2 percentage points</p>
    <table class="table"><tbody class="table-body"><tr class="table-row">
      <th scope="row">Office</th><td class="table-numeric">26,300</td>
      <td><span class="badge bg-color:warning-200 text-color:warning-950">Renewal due</span></td>
    </tr></tbody></table>
    <figure class="d:grid gap:2 rd:4x">
      <figcaption>Office · 26,300 m²</figcaption>
      <span class="h:3 bg-color:office-900"></span>
      <span class="h:3 bg-color:occupancy-700"></span>
    </figure>
  </section>
</article>
```

Keep tables outside prose. Every chart series needs its name and value directly
on the chart; legend order follows the shared dictionary. Keep status words visible.
Report uses the same global mode/font and 32px rows, with no primary, controls,
compact, mode-conditioned colors, shadow or surface shortcuts. Its shell has no
radius; table/chart frames may use `rd:4x`. Printing/export is a separate design.

## Status and empty states

```html
<span class="d:inline-flex ali:center juc:center gap:1 h:6 p-x:2 rd:9999px font-size:1x font-weight:5x
             bg-color:success-200 text-color:success-950">
  Active
</span>
```

Keep the status word visible. For an empty state, use
`d:flex flex-direction:column ali:center juc:center gap:4 p:8x text-align:center`
and constrain explanatory text with `max-w:[42ch] text-wrap:pretty`. Name what
is missing and offer an action. Loading placeholders should resemble the content
being loaded.
