# Component Patterns

Copyable Standard-only examples; adapt tokens and give each instance unique IDs.
Supply native semantics, handlers, and any widget keyboard behavior. For styling
choices, see [design decisions](design.md); for ready-made structures, see
[Official shortcuts](presets.md).

## Multilingual content

For a few translated labels or sections, write `d:none!@!lang-zh` directly;
no shortcut declaration is needed. Hide each translation outside its language
and keep its original display when selected. The important display prevents
ordinary component/state styles from revealing an inactive translation.

```html
<html lang="zh-CN">
  <body>
    <button type="button">
      <span lang="zh" class="d:none!@!lang-zh">保存</span>
      <span lang="zh-CN" class="d:none!@!lang-zh-CN">保存</span>
      <span lang="zh-Hans" class="d:none!@!lang-zh-Hans">保存</span>
      <span lang="en" class="d:none!@!lang-en">Save</span>
      <span lang="ja" class="d:none!@!lang-ja">保存する</span>
    </button>
  </body>
</html>
```

Keep the button and its handlers once; switch its text. Give each span its
corresponding `lang` to make the text's language clear when reading the markup.
These attributes label the text; TeaCSS conditions still read only root `html`.
Use `ja` for Japanese. See [root language](conditions.md#root-language) for matching.

Set an initial supported root language before rendering. Match external locale
values without ASCII case differences, keep the configured spelling, and use
`zh` as the application's default for unsupported values:

```js
const supportedLanguages = ["zh", "zh-CN", "zh-Hans", "en", "ja"];

function setLanguage(value) {
  const key = (value ?? "").trim().replace(/[A-Z]/g, letter => letter.toLowerCase());
  document.documentElement.lang = supportedLanguages.find(tag => tag.toLowerCase() === key) ?? "zh";
}

setLanguage("zh-cn"); // Selects zh-CN using the configured spelling.
setLanguage("zh-Hans"); // Selects only zh-Hans.
```

This spelling choice and default belong to the application. TeaCSS matches the
complete tag: `zh`, `zh-CN`, and `zh-Hans` do not activate one another. Keep
hyphenated subtags when selecting a language.
SSR must output the resolved root language and hydrate with the same choice.

- Provide every supported translation. Missing/unsupported root language hides
  all these alternatives; CSS does not fall back when an individual translation
  is missing.
- Use one language-specific hiding token per alternative. Combining
  `d:none!@!lang-zh d:none!@!lang-en` hides the element in every language.
- Keep other important display declarations off these alternatives. Adjust
  language-specific layout with ordinary conditions such as `p-x:6@lang-en`.
- Keep inputs and stateful components once. Translate attributes such as
  `placeholder`/`aria-label`, page titles, and formatted values in the application.
  For large content, render the selected translation from a dictionary and use
  language conditions for styling.

## Button

```ts
import { recipe, type ClassProp, type VariantProps } from "teacss";

export const button = recipe({
  defaults: [
    "d:inline-flex align-items:center justify-content:center gap:2 rd:4x font-weight:5x text-wrap:nowrap",
    "transition-property:colors transition-duration:150 transition-timing:smooth",
    "transition-property:none@motion-reduce",
    "outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:2 outline-color:iris-800",
    "opacity:60@disabled cursor:not-allowed@disabled",
  ].join(" "),
  variants: {
    tone: {
      solid: "bg-color:iris-800 bg-color:iris-850@hover text-color:white",
      subtle: "bg-color:neutral-200 bg-color:neutral-300@hover text-color:neutral-950",
      ghost: "bg-color:transparent bg-color:neutral-200@hover text-color:neutral-950",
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

For an icon-only button, add `w:9 h:9 p:0`,
`min-w:11@pointer-coarse min-h:11@pointer-coarse`, and an accessible name.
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
    class="w:100% h:9 p-x:3 rd:4x font-size:3x
           bg-color:neutral-150 text-color:neutral-950
           border-width:1 border-color:neutral-600 border-color:neutral-700@hover
           border-color:iris-800@focus-visible
           shadow-outline-width:2@focus-visible shadow-outline-color:iris-800/30
           border-color:red-500@user-invalid
           text-color:neutral-900@::placeholder
           transition-property:colors transition-duration:150"
  />
  <p id="email-hint" class="font-size:1x text-color:neutral-900 text-color:red-950@peer-user-invalid">
    We only use this for sign-in.
  </p>
</div>
```

Keep the native outline alongside the shadow. Add explanatory validation text
and associate it with the field when invalid.

## Card

```html
<article class="d:flex flex-direction:column gap:4 p:4 rd:8x bg-color:neutral-150
                border-width:1 border-color:neutral-500
                shadow:2x">
  <h3 class="font-size:4x line-height:4x font-weight:6x">Title</h3>
  <p class="font-size:3x line-height:3x max-w:[65ch]">Body copy.</p>
  <footer class="d:flex flex-direction:row align-items:center gap:2 justify-content:end">
    <button type="button" class="rd:4x p-x:3 h:8">Cancel</button>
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
               p:5x rd:9x bg-color:neutral-150 shadow:5x bg-color:black/50@::backdrop">
  <div class="d:flex flex-direction:column gap:5x">
    <h2 id="delete-title" class="font-size:6x line-height:6x letter-spacing:6x font-weight:6x">
      Delete project
    </h2>
    <p id="delete-description" class="font-size:3x line-height:3x text-color:neutral-900">This cannot be undone.</p>
    <form method="dialog" class="d:flex justify-content:end">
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
<div class="d:flex flex-direction:column p:1 rd:5x bg-color:neutral-150 shadow:4x border-width:1 border-color:neutral-500">
  <button type="button" class="d:flex flex-direction:row align-items:center gap:2 w:100% p-x:3 h:9 rd:4x text-align:start
                 bg-color:neutral-200@hover
                 outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:[-2px] outline-color:iris-800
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
<table class="w:100% font-size:2x">
  <thead class="pos:sticky i-u:0 bg-color:neutral-150 z-index:10">
    <tr class="text-color:neutral-900">
      <th class="p-y:2 p-x:3 font-weight:5x text-align:start">Name</th>
      <th class="p-y:2 p-x:3 font-weight:5x text-align:end">Amount</th>
    </tr>
  </thead>
  <tbody class="divide-y-width:1 divide-color:neutral-500">
    <tr class="bg-color:neutral-200@hover transition-property:colors transition-duration:75">
      <td class="p-y:2 p-x:3 overflow:hidden text-overflow:ellipsis white-space:nowrap max-w:[32ch]">Invoice</td>
      <td class="p-y:2 p-x:3 text-align:end font-variant-numeric:tabular-nums">1,240.00</td>
    </tr>
  </tbody>
</table>
```

Align numbers with tabular figures and end alignment. In dense tables, reduce
spacing before type size.

## Status and empty states

```html
<span class="d:inline-flex align-items:center justify-content:center gap:1 h:6 p-x:2 rd:9999px font-size:1x font-weight:5x
             bg-color:green-200 text-color:green-950">
  Active
</span>
```

Keep the status word visible. For an empty state, use
`d:flex flex-direction:column align-items:center justify-content:center gap:4 p:8x text-align:center`
and constrain explanatory text with `max-w:[42ch] text-wrap:pretty`. Name what
is missing and offer an action. Loading placeholders should resemble the content
being loaded.
