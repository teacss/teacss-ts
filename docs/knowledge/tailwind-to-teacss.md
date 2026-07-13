# Tailwind v4 → TeaCSS 对照表

把 Tailwind v4 的工具类逐族映射到 TeaCSS 写法(核心语言总览见 `../proposals/v00-teacss.md`,完整词汇见 `vocabulary.md`)。

## 约定

- **声明**:Tailwind 的 `prop-value` → TeaCSS `prop:value`;少量独立关键字(如 `relative`/`italic`)两边同名。
- **`<n>`**:间距/尺寸 scale,`p-4` → `p:4`(`4 = 1rem`,由 rule 启用 scale)。
- **颜色**:TeaCSS 用 12 档语义编号 **`100…950`**(含半档 `150`/`850`)。号段与 Tailwind 的 `50–950` 大致对齐,常见值同号直译:`bg-red-500` → `bg-color:red-500`。但底层是另一条 ramp(不是 Tailwind 同一条曲线,且无 `50`、多 `150`/`850`),颜色值会有差异。透明度 `/n`:`bg-red-500/50` → `bg-color:red-500/50`。
- **任意值**:`[...]` → `:[...]`(`w-[50%]` → `w:[50%]`,空格用 `_`)。
- **负值**:`-mt-4` → `m-t:-4`。
- **important**:`!p-4` / `p-4!` → `p:4!`。
- **变体/状态**:`hover:` `md:` `dark:` → 后缀 `@hover` `@md` `@dark`(见末节)。
- 别名(`p`/`bg`/`c`/`r`…)由 preset 定义;下表采用常用约定。

---

## Layout

| Tailwind | TeaCSS |
| --- | --- |
| `aspect-square` / `aspect-video` / `aspect-[16/9]` | `aspect-ratio:square` / `aspect-ratio:video` / `aspect-ratio:16/9` |
| `columns-3` / `columns-[10rem]` | `columns:3` / `columns:[10rem]` |
| `break-after-page` / `break-before-*` / `break-inside-avoid` | `break-after:page` / `break-before:*` / `break-inside:avoid` |
| `box-border` / `box-content` | `box-sizing:border` / `box-sizing:content`(或裸关键字 `border-box` / `content-box`) |
| `block` `inline` `inline-block` `flex` `inline-flex` `grid` `inline-grid` `contents` `table` `hidden` `flow-root` | `d:block` `d:inline` `d:inline-block` `d:flex` `d:inline-flex` `d:grid` `d:inline-grid` `d:contents` `d:table` `d:none` `d:flow-root` |
| `float-left` / `float-right` / `float-none` | `float:left` / `float:right` / `float:none` |
| `clear-both` | `clear:both` |
| `isolate` / `isolation-auto` | `isolate` / `isolation:auto` |
| `object-cover` / `object-center` / `object-[...]` | `object:cover` / `object:center` / `object:[...]` |
| `overflow-auto` / `overflow-x-hidden` / `overflow-clip` | `overflow:auto` / `overflow-x:hidden` / `overflow:clip` |
| `overscroll-contain` | `overscroll:contain` |
| `static` `fixed` `absolute` `relative` `sticky` | 同名关键字 |
| `top-0` `inset-x-4` `-bottom-2` `left-1/2` | `i-t:0` `i-l:4 i-r:4` `i-b:-2` `i-l:1/2` |
| `visible` / `invisible` / `collapse` | `vis:visible` / `vis:hidden` / `vis:collapse` |
| `z-10` / `z-auto` / `z-[100]` | `z-index:10` / `z-index:auto` / `z-index:100` |

## Flexbox & Grid

| Tailwind | TeaCSS |
| --- | --- |
| `basis-1/2` / `basis-64` | `flex-basis:1/2` / `flex-basis:64` |
| `flex-row` `flex-col` `flex-row-reverse` | `flex-direction:row` `flex-direction:column` `flex-direction:row-reverse` |
| `flex-wrap` / `flex-nowrap` / `flex-wrap-reverse` | `flex-wrap:wrap` / `flex-wrap:nowrap` / `flex-wrap:wrap-reverse` |
| `flex-1` / `flex-auto` / `flex-none` / `flex-[2_2_0%]` | `flex:1` / `flex:auto` / `flex:none` / `flex:[2_2_0%]` |
| `grow` / `grow-0` / `shrink` / `shrink-0` | `flex-grow:1` / `flex-grow:0` / `flex-shrink:1` / `flex-shrink:0` |
| `order-1` / `order-first` / `order-last` | `order:1` / `order:first` / `order:last` |
| `grid-cols-3` / `grid-cols-[1fr_2fr]` | `grid-columns:3` / `grid-columns:[1fr_2fr]` |
| `col-span-2` / `col-start-1` / `col-end-3` / `col-auto` | `col-span:2` / `col-start:1` / `col-end:3` / `col:auto` |
| `grid-rows-4` / `row-span-2` | `grid-rows:4` / `row-span:2` |
| `grid-flow-row-dense` | `grid-flow:row-dense` |
| `auto-cols-fr` / `auto-rows-min` | `grid-auto-columns:fr` / `grid-auto-rows:min` |
| `gap-4` / `gap-x-2` / `gap-y-6` | `gap:4` / `gap-column:2` / `gap-row:6` |
| `justify-center` `justify-between` `justify-items-start` `justify-self-end` | `justify-content:center` `justify-content:between` `justify-items:start` `justify-self:end` |
| `items-center` `content-center` `self-start` | `align-items:center` `align-content:center` `align-self:start` |
| `place-content-center` `place-items-center` `place-self-center` | `place-content:center` `place-items:center` `place-self:center` |

## Spacing

| Tailwind | TeaCSS |
| --- | --- |
| `p-4` `px-4` `py-2` `pt-1` `ps-3` `pe-3` | `p:4` `p-x:4` `p-y:2` `p-t:1` `p-s:3` `p-e:3` |
| `m-4` `mx-auto` `-mt-2` `ms-4` | `m:4` `m-x:auto` `m-t:-2` `m-s:4` |
| `space-x-4` / `space-y-2` / `-space-x-2` | `space-x:4` / `space-y:2` / `space-x:-2`(rule 输出 `& > * + *`) |
| `inset-4` `inset-inline-4` `inset-block-2` `start-3` `end-3` | `i:4` `i-a:4` `i-c:2` `i-s:3` `i-e:3` |

TeaCSS 的 `x` / `y` 表示 physical x / y pair:`p-x:` / `m-x:` / `i-x:` 写 left + right,`p-y:` / `m-y:` / `i-y:` 写 top + bottom。逻辑 axis 使用 `a` / `c`:inline / block,例如 `p-a:`、`m-c:`、`i-a:`、`space-c:`。逻辑 edge 使用 `s` / `e` / `u` / `n`:inline-start、inline-end、block-start、block-end,例如 `p-s:`、`m-e:`、`i-u:`、`i-n:`。物理方向使用 `t/r/b/l`,例如 `p-t:`、`m-l:`、`i-t:`、`i-r:`。Inset 的 physical edge 必须使用 `i-t:` / `i-r:` / `i-b:` / `i-l:`,不支持直接 `top:` / `right:` / `bottom:` / `left:` token。

TeaCSS spacing 的 family + edge token 一律带 hyphen:`p-t:`、`p-r:`、`m-b:`、`m-l:`。不要把 Tailwind 的 `pt-*` / `mt-*` 迁成旧 TeaCSS compact 形态 `pt:` / `mt:`。

## Sizing

| Tailwind | TeaCSS |
| --- | --- |
| `w-4` `w-full` `w-1/2` `w-screen` `w-[50vw]` | `w:4` `w:full` `w:1/2` `w:screen` `w:[50vw]` |
| `min-w-0` `max-w-md` `max-w-prose` | `min-w:0` `max-w:md` `max-w:prose` |
| `h-4` `h-full` `h-dvh` | `h:4` `h:full` `h:dvh` |
| `min-h-screen` `max-h-96` | `min-h:screen` `max-h:96` |
| `size-4` `size-full` | `w:4 h:4` `w:full h:full` |

## Typography

| Tailwind | TeaCSS |
| --- | --- |
| `font-sans` `font-mono` `font-[Inter]` | `font-family:sans` `font-family:mono` `font-family:[Inter]` |
| `text-sm` `text-lg` `text-[15px]` | `text:sm` `text:lg` `text:[15px]`(font-size + line-height) |
| `font-bold` `font-medium` `font-[550]` | `font-weight:bold` `font-weight:5x` `font-weight:[550]` |
| `italic` / `not-italic` | `italic` / `not-italic` |
| `antialiased` / `subpixel-antialiased` | 同名关键字 |
| `tracking-wide` / `tracking-[.1em]` | `letter-spacing:[.025em]` / `letter-spacing:[.1em]` |
| `leading-tight` / `leading-[1.4]` | `line-height:[1.25]` / `line-height:[1.4]` |
| `line-clamp-3` / `line-clamp-none` | `line-clamp:3` / `line-clamp:none` |
| `text-left` `text-center` `text-justify` | `text-left` `text-center` `text-justify`(关键字) |
| `text-red-500` `text-[#333]` | `text-color:red-500` `text-color:[#333]` |
| `underline` `line-through` `no-underline` `overline` | `decoration-line:underline` `decoration-line:strikeline` `decoration-line:none` `decoration-line:overline` |
| `decoration-red-500` / `decoration-2` / `decoration-wavy` | `decoration-color:red-500` / `decoration-thickness:2` / `decoration-style:wavy` |
| `underline-offset-4` | `underline-offset:4` |
| `uppercase` `lowercase` `capitalize` `normal-case` | 同名关键字 |
| `truncate` / `text-ellipsis` / `text-clip` | `truncate`(关键字,多声明) / `text-ellipsis` / `text-clip` |
| `text-wrap` `text-nowrap` `text-balance` `text-pretty` | 同名关键字 |
| `indent-4` | `indent:4` |
| `align-middle` / `align-[4px]` | `align:middle` / `align:[4px]` |
| `whitespace-nowrap` `whitespace-pre` | `whitespace:nowrap` `whitespace:pre` |
| `break-words` `break-all` `break-keep` | `break-words` `break-all` `break-keep` |
| `wrap-anywhere` `wrap-break-word`(v4.1) | 同名关键字 |
| `hyphens-auto` | `hyphens:auto` |
| `content-['x']` / `content-none` | `content:['x']` / `content:none` |
| `list-disc` `list-inside` `list-image-[url(...)]` | `list-style-type:disc` `list-style-position:inside` `list-style-image:[url(...)]` |

## Backgrounds

| Tailwind | TeaCSS |
| --- | --- |
| `bg-red-500` `bg-[#fff]` `bg-red-500/40` | `bg-color:red-500` `bg-color:[#fff]` `bg-color:red-500/40` |
| `bg-transparent` `bg-current` `bg-white` | `bg-color:transparent` `bg-color:current` `bg-color:white`(裸名 = CSS 原值) |
| `bg-fixed` `bg-local` `bg-scroll` | `bg-attach:fixed` …(或关键字) |
| `bg-clip-text` `bg-clip-border` | `bg-clip:text` `bg-clip:border` |
| `bg-center` `bg-[center_top]` | `bg-position:center` `bg-position:[center_top]` |
| `bg-no-repeat` `bg-repeat-x` | `bg-repeat:no-repeat` `bg-repeat:repeat-x` |
| `bg-cover` `bg-contain` `bg-[length:200px]` | `bg-size:cover` `bg-size:contain` `bg-size:[200px]` |
| `bg-[url(/x.png)]` | `bg-image:[url(/x.png)]` |
| `bg-linear-to-r` / `bg-linear-45` / `bg-radial` / `bg-conic` | `bg-g:linear g-to:right` / `bg-g:linear g-angle:45deg` / `bg-g:radial` / `bg-g:conic` |
| `from-blue-500` `via-50%` `to-red-500` | `g-1-color:blue-500` `g-5-color:<color>` / `g-5-position:50%` `g-9-color:red-500` (for conic stops use `g-5-angle:50%`; endpoints default to `0%` / `100%`) |

## Borders

| Tailwind | TeaCSS |
| --- | --- |
| `rounded` `rounded-md` `rounded-t-lg` `rounded-[6px]` | no `rounded` alias; use `radius:3x` / `radius-t:4x` / `radius:[6px]` |
| `border` `border-2` `border-x` `border-[3px]` | `border` `border-width:2` `border-x` `border:[3px]` |
| `border-red-500` `border-[#333]` | `border-color:red-500` `border:[#333]` |
| `border-solid` `border-dashed` `border-none` | `border-style:solid` `border-style:dashed` `border-style:none` |
| `outline` `outline-2` `outline-hidden` | `outline` `outline-width:2` `outline-style:none` |
| `outline-red-500` `outline-offset-2` `outline-dashed` | `outline-color:red-500` `outline-offset:2` `outline-style:dashed` |
| `divide-x` `divide-y-2` `divide-red-500` `divide-dashed` | `divide-x` `divide-y-width:2` `divide-color:red-500` `divide-style:dashed`(rule 输出子选择器) |

## Effects

| Tailwind | TeaCSS |
| --- | --- |
| `shadow` `shadow-md` `shadow-none` `shadow-[...]` | `box-shadow:1x` `box-shadow:2x` `box-shadow:none` `box-shadow:[...]` |
| `shadow-red-500/50` (彩色阴影) | `shadow-color:red-500/50` |
| `inset-shadow-sm` / `ring` `ring-2` `ring-red-500` `ring-inset` | `inset-shadow:1x` / `ring` `ring-width:2` `ring-color:red-500` `inset-ring`(rule 协调变量) |
| `text-shadow-sm`(v4.1) / `text-shadow-red-500`(彩色) | `text-shadow:1x` / `text-shadow-color:red-500` |
| `opacity-50` `opacity-[.67]` | `opacity:50` `opacity:[.67]` |
| `mix-blend-multiply` `bg-blend-overlay` | `mix-blend-mode:multiply` `bg-blend-mode:overlay` |
| `mask-...`(v4.1) | `mask-*:...`(rule) |

## Filters & Backdrop

| Tailwind | TeaCSS |
| --- | --- |
| `blur` `blur-sm` `blur-[2px]` | `blur:2x` `blur:1x` `blur:[2px]`(→ filter,rule 协调) |
| `brightness-50` `contrast-125` `saturate-150` | `brightness:50` `contrast:125` `saturate:150` |
| `grayscale` `invert` `sepia` `hue-rotate-90` | `grayscale` `invert` `sepia` `hue-rotate:90` |
| `drop-shadow-md` | `drop-shadow:2x` |
| `backdrop-blur-sm` `backdrop-brightness-50` | `backdrop-blur:1x` `backdrop-brightness:50` |

## Tables

| Tailwind | TeaCSS |
| --- | --- |
| `border-collapse` / `border-separate` | `border-collapse` / `border-separate` |
| `border-spacing-2` | `border-spacing:2` |
| `table-auto` / `table-fixed` | `table:auto` / `table:fixed` |
| `caption-top` | `caption:top` |

## Transitions & Animation

| Tailwind | TeaCSS |
| --- | --- |
| `transition` `transition-colors` `transition-none` | `transition` `transition:colors` `transition:none` |
| `duration-200` `duration-[120ms]` | `transition-duration:200` `transition-duration:[120ms]` |
| `ease-in-out` `ease-[...]` | `transition-timing:ease-in-out` `transition-timing:[...]` |
| `delay-150` | `transition-delay:150` |
| `animate-spin` `animate-pulse` `animate-none` `animate-[...]` | `animation:spin` `animation:pulse` `animation:none`(裸名按需发 `@keyframes`)· `animation:[...]`(raw,逐字) |

## Transforms

| Tailwind | TeaCSS |
| --- | --- |
| `scale-110` `scale-x-50` `scale-[1.7]` | `scale:110` `scale-x:50` `scale:[1.7]`(rule 协调 transform 变量) |
| `rotate-45` `-rotate-12` | `rotate:45` `rotate:-12` |
| `translate-x-4` `-translate-y-1/2` | `translate-x:4` `translate-y:-1/2` |
| `skew-x-6` | `skew-x:6` |
| `transform-gpu` `transform-none` | `transform:[translateZ(0)]`(仅单独使用时近似;无可组合专用别名) `transform:none` |
| `origin-center` `origin-top-left` | `transform-origin:center` `transform-origin:top-left` |
| `perspective-near` `perspective-[800px]` | `perspective:300` `perspective:[800px]` |
| `backface-hidden` `transform-3d` | `backface-vis:hidden` `transform-style:3d` |

## Interactivity

| Tailwind | TeaCSS |
| --- | --- |
| `accent-red-500` `caret-blue-500` | `accent-color:red-500` `caret-color:blue-500` |
| `appearance-none` | `appearance:none` |
| `color-scheme-dark`(若有) / `scheme-*` | `color-scheme:dark` |
| `cursor-pointer` `cursor-[grab]` | `cursor:pointer` `cursor:[grab]` |
| `field-sizing-content` | `field-sizing:content` |
| `pointer-events-none` | `pointer-events:none` |
| `resize` `resize-none` `resize-y` | `resize` `resize:none` `resize:vertical` |
| `scroll-auto` `scroll-smooth` | `scroll:auto` `scroll:smooth` |
| `scroll-m-4` `scroll-p-2` | `scroll-m:4` `scroll-p:2` |
| `snap-x` `snap-mandatory` `snap-center` `snap-always` | `scroll-snap-type:x-mandatory` `scroll-snap-align:center` `scroll-snap-stop:always` |
| `touch-pan-x` `touch-none` | `touch:pan-x` `touch:none` |
| `select-none` `select-text` | `select:none` `select:text` |
| `will-change-transform` | `will-change:transform` |

## SVG

| Tailwind | TeaCSS |
| --- | --- |
| `fill-red-500` `fill-none` | `fill-color:red-500`; `fill-none` 无精确等价。仅需透明颜色、且不需要移除 `fill-image` 或改变 painted hit-testing 时，可用 `fill-color:transparent` |
| `stroke-blue-500` `stroke-2` | `stroke-color:blue-500` `stroke-width:2` |

## Accessibility

| Tailwind | TeaCSS |
| --- | --- |
| `sr-only` / `not-sr-only` | `sr-only` / `not-sr-only`(关键字,rule 输出机制块;可 `sr-only@focus`) |
| `forced-color-adjust-auto` | `forced-color-adjust:auto` |

---

## Variants / 条件(状态 & 响应式)

Tailwind 前缀 `xxx:` → TeaCSS **后缀 `@xxx`**;多个**重复 `@`**(恒 AND);否定用前缀 `!`。**规范顺序 selector-first**:目标/元素选择器(`@_svg` `@>li` `@.cls` `@::`)→ 状态/关系(`@hover` `@group-hover`)→ 媒体/环境(`@md` `@dark`)。

| Tailwind | TeaCSS |
| --- | --- |
| `hover:` `focus:` `focus-visible:` `active:` `visited:` `target:` | `@hover` `@focus` `@focus-visible` `@active` `@visited` `@target` |
| `first:` `last:` `odd:` `even:` `only:` `empty:` | `@first` `@last` `@odd` `@even` `@only` `@empty` |
| `nth-3:` `nth-[2n+1]:` | `@nth-[3]` `@nth-[2n+1]` |
| `disabled:` `checked:` `required:` `invalid:` `read-only:` `indeterminate:` | `@disabled` `@checked` `@required` `@invalid` `@read-only` `@indeterminate` |
| `open:` `inert:` | `@open` `@inert` |
| `before:` `after:` `placeholder:` `selection:` `marker:` `file:` `backdrop:` | `@::before` `@::after` `@::placeholder` `@::selection` `@::marker` `@::file-selector-button` `@::backdrop` |
| `first-letter:` `first-line:` | `@::first-letter` `@::first-line` |
| `*:`(直接子) `**:`(后代) | `@>*` `@_*` |
| `[&_p]:` `[&>svg]:` `[&.is-open]:` | `@[_p]` / `@_p`、`@[>svg]` / `@>svg`、`@.is-open` |
| `group-hover:` `group-hover/name:` `group-has-[...]:` | `@group-hover` `@group-hover/name` `@group-has-[...]` |
| `peer-checked:` `peer-focus/name:` | `@peer-checked` `@peer-focus/name` |
| `in-focus:`(隐式父态) | `@in-focus` |
| `has-[...]:` `not-hover:` `not-[...]:` | `@has-[...]` `@!hover` `@![...]` |
| `aria-checked:` `aria-[sort=asc]:` | `@aria-checked` `@aria-[sort=asc]` |
| `data-active:` `data-[state=open]:` | `@data-active` `@data-[state=open]` |
| `rtl:` `ltr:` | `@rtl` `@ltr` |
| `dark:` (+ v4 自定义) | `@dark`(`@light` 同理) |
| `motion-reduce:` `motion-safe:` `contrast-more:` `forced-colors:` `inverted-colors:` | `@motion-reduce` `@motion-safe` `@contrast-more` `@forced-colors` `@inverted-colors` |
| `pointer-coarse:` `pointer-fine:` `any-pointer-*:` | `@pointer-coarse` `@pointer-fine` `@any-pointer-*` |
| `portrait:` `landscape:` `print:` `noscript:` `starting:` | `@portrait` `@landscape` `@print` `@noscript` `@starting` |
| `sm:` `md:` `lg:` `xl:` `2xl:` | `@xs` `@sm` `@md` `@lg` `@xl`(断点名/值来自 `theme.breakpoint`,非 Tailwind 同值) |
| `max-sm:` `max-md:` | `@max-sm` `@max-md` |
| `min-[600px]:` `max-[960px]:` | `@min-[600px]` `@max-[960px]` |
| `@sm:`(容器) `@max-md:` `@md/name:` | `@container-sm` `@container-max-md` `@container-sm/name` |
| `@min-[475px]:`(容器) | `@container-min-[475px]` |
| `supports-[display:grid]:` `[@media(...)]:` | `@supports(display:grid)` `@media(...)` |
| 叠加 `dark:md:hover:` | `@dark@md@hover`(顺序无关) |

**对应示例**:
```txt
Tailwind:  md:hover:bg-red-500/50
TeaCSS:    bg-color:red-500/50@hover@md

Tailwind:  dark:lg:grid-cols-4
TeaCSS:    grid-columns:4@lg@dark

Tailwind:  group-hover:[&_svg]:rotate-90
TeaCSS:    rotate:90@_svg@group-hover          # selector-first:目标 @_svg 在前
```

---

## 说明

- 颜色色阶:TeaCSS `100…950`(12 档,含半档 `150`/`850`)号段与 Tailwind `50–950` 相近但非同一 ramp,迁移时按号段对应,色值以 preset 调色板为准。
- 凡 Tailwind 用"自定义属性协调"的族(渐变 `from/via/to`、`ring`、`shadow` 叠加、`filter`/`backdrop`、`transform`),TeaCSS 都靠 **rule** 实现(token 写法已给出),输出多声明 / 协调变量;语法层无障碍。
- 别名(`p`/`bg`/`c`/`r`/`text`/`font`…)与是否启用 scale、`/` 是否解析分数,均由 preset 的 rule 决定;本表用常用约定。
- 核心语言总览见 `../proposals/v00-teacss.md`;完整已实现词汇见 `vocabulary.md`。
