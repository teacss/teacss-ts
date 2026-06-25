# TeaCSS extension demo

Open this folder in the Extension Development Host (F5 from `packages/vscode`, or
`code --extensionDevelopmentPath=… demo`). Every class here is a real
`preset-standard` utility, so it highlights, hovers, and completes.

## Test checklist

Open `index.html`, `Component.tsx`, and `App.vue` and verify:

### Token syntax highlighting (colors are theme-independent)

| Category | Example | Expected |
| --- | --- | --- |
| property | `bg`, `text`, `p` | blue |
| bare utility (`class`) | `flex`, `grid`, `hidden` | cyan |
| named value (`keyword`) | `center`, `bold`, `relative` | purple |
| number | `4`, `-4`, `16px` | orange |
| color value (`enumMember`) | `red-500`, `blue-400`, `#3b82f6` | green + swatch |
| arbitrary (`string`) | `[calc(100%-1rem)]` | lime |
| `:` / `!` (`operator`) | separator / important | gray / red |
| pseudo-class | `@hover`, `@focus`, `@disabled` | pink |
| breakpoint (`query`) | `@md`, `@lg`, `@max-md` | light purple |
| pseudo-element | `@::before`, `@::placeholder` | pink |
| selector/combinator | `@>li`, `@_svg`, `@[&:hover]` | pink |

### Language features

- **Hover** any class → generated CSS (with rem→px).
- **Color swatch** before color classes (`bg:red-500`, `bg:#3b82f6`, `fill:current`).
- **Completion**: inside `class="…"` type `bg:` → suggestions (color items show swatches).
- **References**: right-click `flex` → Find All References (it appears in several files/places).
- **Languages**: confirm all of the above work in `.html`, `.tsx` (`className`), and `.vue` (`class`).

### Commands

- `TeaCSS: Reload` — reload config.
- `TeaCSS: Restart Language Server`.
