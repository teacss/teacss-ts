# TeaCSS extension demo

Open this folder in the Extension Development Host (F5 from
`packages-integrations/vscode`, or `code --extensionDevelopmentPath=… demo`).
Every TeaCSS token here is a real `preset-standard` utility, so it highlights,
hovers outside CSS files, and completes.

## Test checklist

Open these files:

- `ColorCases.tsx` — all TSX / `className` / `cn(...)` color cases.
- `index.html` — the same token shapes in plain HTML `class=""`.
- `color-cases.css` — `@custom` variables and `@apply` in CSS.
- `Component.tsx` and `App.vue` — smaller smoke checks for TSX and Vue.

### Token syntax highlighting (dark / Monokai palette)

| Category | Example | Expected |
| --- | --- | --- |
| property | `bg-color`, `text-color`, `p` | `#AFCEF6` soft blue |
| value | `red-500`, `4`, `center`, `#3b82f6`, `calc(...)` | `#D2A3FF` balanced orchid |
| bare utility (`class`) | `flex`, `grid`, `hidden` | `#BFA3E6` soft orchid |
| separator (`operator`) | `:` | `#F390B3` pink |
| condition marker | `@` | `#F390B3` pink |
| important / negation | `!` in `p:4!`, `@!disabled` | `#DFAE5E` gold |
| variable sigil | `$` in `p:$space-4` | `#9A93B8` muted violet |
| selector combinator symbol | `>`, `_`, `+`, `~`, `.` after `@` | `#BDBDC2` soft gray |
| arbitrary brackets | `[`, `]`, `_` inside arbitrary values | `#C5B698` tan |
| group delimiters | `{`, `;`, `}` | `#A1A1A7` gray |
| condition body | `hover`, `md`, `media(...)`, `::before`, `li`, `svg` | `#67C7C9` teal |
| `@custom` variable marker | `--` | `#9A93B8` muted violet |
| `@custom` variable name | `color-brand-500`, `spacing` | `#AFCEF6` soft blue |

### Language features

- **Hover** any class outside CSS files → generated CSS (with rem→px).
- **No hover card in CSS**: hover `@apply bg-color:red-500` in `color-cases.css`.
- **Color swatch** before color classes (`bg-color:red-500`, `bg-color:#3b82f6`, `fill-color:current`) when `teacss.colorPreview` is enabled.
- **Completion**: inside `class="…"` type `bg-color:` → suggestions (color items show swatches).
- **References**: right-click `flex` → Find All References (it appears in several files/places).
- **Host language colors**: in `ColorCases.tsx`, `cn`, `expanded`, `disabled`, and `&&` should keep the theme's normal TSX colors; only TeaCSS class tokens are recolored.
- **Languages**: confirm all of the above work in `.html`, `.tsx` (`className`), `.vue` (`class`), and `.css`.

### Commands

- `TeaCSS: Reload` — reload config.
- `TeaCSS: Restart Language Server`.
