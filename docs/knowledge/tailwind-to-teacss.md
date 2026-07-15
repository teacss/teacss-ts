# Tailwind v4 → TeaCSS 对照表

把 Tailwind v4 的工具类逐族映射到 TeaCSS 写法(核心语言总览见 `../proposals/v00-teacss.md`,完整词汇见 `vocabulary.md`)。

## 约定

- **声明**:Tailwind 的 `prop-value` → TeaCSS `prop:value`;标准属性值使用显式前缀，例如 `relative` → `position:relative`。
- **`<n>`**:间距/尺寸 scale,`p-4` → `p:4`(`4 = 1rem`,由 rule 启用 scale)。
- **颜色**:TeaCSS 用 12 档语义编号 **`100…950`**(含半档 `150`/`850`)。号段与 Tailwind 的 `50–950` 大致对齐,常见值同号直译:`bg-red-500` → `bg-color:red-500`。但底层是另一条 ramp(不是 Tailwind 同一条曲线,且无 `50`、多 `150`/`850`),颜色值会有差异。透明度 `/n`:`bg-red-500/50` → `bg-color:red-500/50`。
- **任意值**:`[...]` → `:[...]`(`w-[50%]` → `w:[50%]`,空格用 `_`)。
- **负值**:`-mt-4` → `m-t:-4`。
- **important**:`!p-4` / `p-4!` → `p:4!`。
- **变体/状态**:Tailwind 前缀改为 TeaCSS 后缀；状态通常直接迁移，断点和颜色模式须按末节的实际条件值迁移。
- 短前缀（如 `p` / `m` / `w` / `d`）和完整属性前缀都由 preset 定义；下表只采用当前 standard preset 已实现的写法。

---

## Layout

| Tailwind | TeaCSS |
| --- | --- |
| `aspect-square` / `aspect-video` / `aspect-[16/9]` | `aspect-ratio:square` / `aspect-ratio:video` / `aspect-ratio:16/9` |
| `columns-3` / `columns-[10rem]` | `columns:3` / `columns:[10rem]` |
| `break-after-page` / `break-before-column` / `break-inside-avoid` | `break-after:page` / `break-before:column` / `break-inside:avoid` |
| `box-border` / `box-content` | `box-sizing:border-box` / `box-sizing:content-box` |
| `block` `inline` `inline-block` `flex` `inline-flex` `grid` `inline-grid` `contents` `table` `hidden` `flow-root` | `d:block` `d:inline` `d:inline-block` `d:flex` `d:inline-flex` `d:grid` `d:inline-grid` `d:contents` `d:table` `d:none` `d:flow-root` |
| `float-left` / `float-right` / `float-none` | `float:left` / `float:right` / `float:none` |
| `clear-both` | `clear:both` |
| `isolate` / `isolation-auto` | `isolation:isolate` / `isolation:auto` |
| `object-cover` / `object-center` / `object-[50%_50%]` | `object-fit:cover` / `object-position:center` / `object-position:[50%_50%]` |
| `overflow-auto` / `overflow-x-hidden` / `overflow-clip` | `overflow:auto` / `overflow-x:hidden` / `overflow:clip` |
| `overscroll-contain` | `overscroll:contain` |
| `static` `fixed` `absolute` `relative` `sticky` | `position:static` `position:fixed` `position:absolute` `position:relative` `position:sticky` |
| `top-0` `inset-x-4` `-bottom-2` `left-1/2` | `i-t:0` `i-a:4` `i-b:-2` `i-l:1/2` |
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
| `order-1` / `order-first` / `order-last` | `order:1` / `order:-9999` / `order:9999` |
| `grid-cols-3` / `grid-cols-[1fr_2fr]` | `grid-columns:3` / `grid-columns:[1fr_2fr]` |
| `col-span-2` / `col-start-1` / `col-end-3` / `col-auto` | `grid-column-span:2` / `grid-column-start:1` / `grid-column-end:3` / `grid-column:auto` |
| `grid-rows-4` / `row-span-2` | `grid-rows:4` / `grid-row-span:2` |
| `grid-flow-row-dense` | `grid-auto-flow:row-dense` |
| `auto-cols-fr` / `auto-rows-min` | `grid-auto-columns:fr` / `grid-auto-rows:min` |
| `gap-4` / `gap-x-2` / `gap-y-6` | `gap:4` / `gap-column:2` / `gap-row:6` |
| `justify-center` `justify-between` `justify-items-start` `justify-self-end` | `justify-content:center` `justify-content:space-between` `justify-items:start` `justify-self:end` |
| `items-center` `content-center` `self-start` | `align-items:center` `align-content:center` `align-self:start` |
| `place-content-center` `place-items-center` `place-self-center` | `place-content:center` `place-items:center` `place-self:center` |

## Spacing

| Tailwind | TeaCSS |
| --- | --- |
| `p-4` `px-4` `py-2` `pt-1` `ps-3` `pe-3` | `p:4` `p-a:4` `p-c:2` `p-t:1` `p-s:3` `p-e:3` |
| `m-4` `mx-auto` `-mt-2` `ms-4` | `m:4` `m-a:auto` `m-t:-2` `m-s:4` |
| `space-x-4` / `space-y-2` / `-space-x-2` | `space-a:4` / `space-c:2` / `space-a:-2`（rule 作用于 `:where(.token > :not(:last-child))`） |
| `inset-4` `inset-inline-4` `inset-block-2` `start-3` `end-3` | `i:4` `i-a:4` `i-c:2` `i-s:3` `i-e:3` |

TeaCSS 的 `x` / `y` 表示 physical x / y pair:`p-x:` / `m-x:` / `i-x:` 写 left + right,`p-y:` / `m-y:` / `i-y:` 写 top + bottom。逻辑 axis 使用 `a` / `c`:inline / block,例如 `p-a:`、`m-c:`、`i-a:`、`space-c:`。逻辑 edge 使用 `s` / `e` / `u` / `n`:inline-start、inline-end、block-start、block-end,例如 `p-s:`、`m-e:`、`i-u:`、`i-n:`。物理方向使用 `t/r/b/l`,例如 `p-t:`、`m-l:`、`i-t:`、`i-r:`。Inset 的 physical edge 必须使用 `i-t:` / `i-r:` / `i-b:` / `i-l:`,不支持直接 `top:` / `right:` / `bottom:` / `left:` token。

TeaCSS spacing 的 family + edge token 一律带 hyphen:`p-t:`、`p-r:`、`m-b:`、`m-l:`。不要把 Tailwind 的 `pt-*` / `mt-*` 迁成旧 TeaCSS compact 形态 `pt:` / `mt:`。

## Sizing

| Tailwind | TeaCSS |
| --- | --- |
| `w-4` `w-full` `w-1/2` `w-screen` `w-[50vw]` | `w:4` `w:full` `w:1/2` `w:screen` `w:[50vw]` |
| `min-w-0` `max-w-md` `max-w-prose` | `min-w:0` `max-w:3c` `max-w:[65ch]`（其中 `max-w:3c` 在默认主题中是 28rem） |
| `h-4` `h-full` `h-dvh` | `h:4` `h:full` `h:dvh` |
| `min-h-screen` `max-h-96` | `min-h:screen` `max-h:96` |
| `size-4` `size-full` | `w:4 h:4` `w:full h:full` |

## Typography

| Tailwind | TeaCSS |
| --- | --- |
| `font-sans` `font-mono` `font-[Inter]` | `font-family:sans` `font-family:mono` `font-family:[Inter]` |
| `text-sm` `text-lg` `text-[15px]` | `font-size:2x line-height:2x` `font-size:4x line-height:5x` `font-size:[15px]`；前两组显式保留 Tailwind 的字号与行高 |
| `font-bold` `font-medium` `font-[550]` | `font-weight:bold` `font-weight:5x` `font-weight:[550]` |
| `italic` / `not-italic` | `font-style:italic` / `font-style:normal` |
| `antialiased` / `subpixel-antialiased` | `font-smoothing:antialiased` / `font-smoothing:subpixel-antialiased` |
| `tracking-wide` / `tracking-[.1em]` | `letter-spacing:[.025em]` / `letter-spacing:[.1em]` |
| `leading-tight` / `leading-[1.4]` | `line-height:[1.25]` / `line-height:[1.4]` |
| `line-clamp-3` / `line-clamp-none` | `line-clamp:3` / remove the active line-clamp recipe token |
| `text-left` `text-center` `text-justify` | `text-align:left` `text-align:center` `text-align:justify` |
| `text-red-500` `text-[#333]` | `text-color:red-500` `text-color:[#333]` |
| `underline` `line-through` `no-underline` `overline` | `decoration-line:underline` `decoration-line:strikeline` `decoration-line:none` `decoration-line:overline` |
| `decoration-red-500` / `decoration-2` / `decoration-wavy` | `decoration-color:red-500` / `decoration-thickness:2` / `decoration-style:wavy` |
| `underline-offset-4` | `underline-offset:4` |
| `uppercase` `lowercase` `capitalize` `normal-case` | `text-transform:uppercase` `text-transform:lowercase` `text-transform:capitalize` `text-transform:none` |
| `truncate` / `text-ellipsis` / `text-clip` | `text-overflow:truncate`(多声明) / `text-overflow:ellipsis` / `text-overflow:clip` |
| `text-wrap` `text-nowrap` `text-balance` `text-pretty` | `text-wrap:wrap` `text-wrap:nowrap` `text-wrap:balance` `text-wrap:pretty` |
| `indent-4` | `text-indent:4` |
| `align-middle` / `align-[4px]` | `vertical-align:middle` / `vertical-align:[4px]` |
| `whitespace-nowrap` `whitespace-pre` | `white-space:nowrap` `white-space:pre` |
| `break-words` `break-all` `break-keep` | `overflow-wrap:break-word` `word-break:break-all` `word-break:keep-all` |
| `wrap-anywhere` `wrap-break-word`(v4.1) | `overflow-wrap:anywhere` `overflow-wrap:break-word` |
| `hyphens-auto` | `hyphens:auto` |
| `content-['x']` / `content-none` | `content:['x']` / `content:none` |
| `list-disc` `list-inside` `list-image-[url(...)]` | `list-style-type:disc` `list-style-position:inside` `list-style-image:[url(...)]` |

## Backgrounds

| Tailwind | TeaCSS |
| --- | --- |
| `bg-red-500` `bg-[#fff]` `bg-red-500/40` | `bg-color:red-500` `bg-color:[#fff]` `bg-color:red-500/40` |
| `bg-transparent` `bg-current` `bg-white` | `bg-color:transparent` `bg-color:current` `bg-color:white`(裸名 = CSS 原值) |
| `bg-fixed` `bg-local` `bg-scroll` | `bg-attachment:fixed` `bg-attachment:local` `bg-attachment:scroll` |
| `bg-clip-text` `bg-clip-border` | `bg-clip:text` `bg-clip:border-box` |
| `bg-center` `bg-[center_top]` | `bg-position:center` `bg-position:[center_top]` |
| `bg-no-repeat` `bg-repeat-x` | `bg-repeat:no-repeat` `bg-repeat:repeat-x` |
| `bg-cover` `bg-contain` `bg-[length:200px]` | `bg-size:cover` `bg-size:contain` `bg-size:[200px]` |
| `bg-[url(/x.png)]` | `bg-image:[url(/x.png)]` |
| `bg-linear-to-r` / `bg-linear-45` / `bg-radial` / `bg-conic` | `bg-g:linear g-to:right` / `bg-g:linear g-angle:45deg` / `bg-g:radial` / `bg-g:conic` |
| `from-blue-500` `via-purple-500 via-50%` `to-red-500` | `g-1-color:blue-500` `g-5-color:purple-500 g-5-position:50%` `g-9-color:red-500`（conic stop 使用 `g-5-angle:50%`；只有 via position、没有 via color 时不要添加 TeaCSS 中间 stop） |

## Borders

| Tailwind | TeaCSS |
| --- | --- |
| `rounded` `rounded-md` `rounded-t-lg` `rounded-[6px]` | `radius:2x` / `radius:3x` / `radius-t:4x` / `radius:[6px]`；TeaCSS 没有同名裸 alias |
| `border` `border-2` `border-x` `border-[3px]` | `border-width:1 border-style:solid` / `border-width:2 border-style:solid` / `border-a-width:1 border-a-style:solid` / `border-width:[3px] border-style:solid` |
| `border-red-500` `border-[#333]` | `border-color:red-500` `border-color:[#333]` |
| `border-solid` `border-dashed` `border-none` | `border-style:solid` `border-style:dashed` `border-style:none` |
| `outline` `outline-2` `outline-hidden` | `outline-width:1 outline-style:solid` / `outline-width:2 outline-style:solid` / `outline-style:none outline:[2px_solid_transparent]@forced-colors outline-offset:2@forced-colors` |
| `outline-red-500` `outline-offset-2` `outline-dashed` | `outline-color:red-500` `outline-offset:2` `outline-style:dashed` |
| `divide-x` `divide-y-2` `divide-red-500` `divide-dashed` | TeaCSS 最接近的是 `divide-x` `divide-y-width:2` `divide-color:red-500` `divide-style:dashed`，但 width rule 会给非末子项的两个 physical 边都加边框，不等同于 Tailwind 的 logical 单边 + reverse 变量 |

## Effects

| Tailwind | TeaCSS |
| --- | --- |
| `shadow-sm` `shadow-md` `shadow-none` `shadow-[0_6px_18px_#0003]` | `shadow:[0_1px_3px_0_var(--T-shadow-color,_rgb(0_0_0/0.1)),_0_1px_2px_-1px_var(--T-shadow-color,_rgb(0_0_0/0.1))]` / `shadow:[0_4px_6px_-1px_var(--T-shadow-color,_rgb(0_0_0/0.1)),_0_2px_4px_-2px_var(--T-shadow-color,_rgb(0_0_0/0.1))]` / `shadow:none` / `shadow:[0_6px_18px_#0003]`；<code>shadow:</code> 会写入 TeaCSS 组合后的标准 <code>box-shadow</code> 声明，前两项保留 shadow color hook，仍可与下一行的颜色 token 组合；TeaCSS theme scale 与 Tailwind 分层值不一一对应 |
| `shadow-red-500/50` (彩色阴影) | `shadow-color:red-500/50` |
| `inset-shadow-sm` | `inset-shadow:[inset_0_2px_4px_rgb(0_0_0/0.05)]`（TeaCSS theme scale没有同值项） |
| `ring` `ring-2` `ring-red-500` | `shadow-outline-width:1` `shadow-outline-width:2` `shadow-outline-color:red-500` |
| `ring ring-inset` / `ring-2 ring-inset` / `ring-red-500 ring-inset` | `inset-shadow-outline-width:1` / `inset-shadow-outline-width:2` / `inset-shadow-outline-width:1 inset-shadow-outline-color:red-500`；TeaCSS 不提供 shadow-outline 裸默认值，Tailwind inset ring 组合需明确写出内侧 shadow-outline 宽度 |
| `text-shadow-sm`(v4.1) / `text-shadow-red-500`(彩色) | `text-shadow:3x` / `text-shadow-color:red-500` |
| `opacity-50` `opacity-[.67]` | `opacity:50` `opacity:[.67]` |
| `mix-blend-multiply` `bg-blend-overlay` | `mix-blend-mode:multiply` `bg-blend-mode:overlay` |
| `mask-[url(mask.svg)]`(v4.1) | `mask-image:[url(mask.svg)]`；其他 mask longhand 也使用完整属性前缀 |

## Filters & Backdrop

| Tailwind | TeaCSS |
| --- | --- |
| `blur-xs` `blur-sm` `blur-[2px]` | `blur:1x` `blur:2x` `blur:[2px]`（→ filter，rule 协调） |
| `brightness-50` `contrast-125` `saturate-150` | `brightness:50` `contrast:125` `saturate:150` |
| `grayscale` `invert` `sepia` `hue-rotate-90` | `grayscale` `invert` `sepia` `hue-rotate:90` |
| `drop-shadow-md` | `drop-shadow:3x` |
| `backdrop-blur-sm` `backdrop-brightness-50` | `backdrop-blur:2x` `backdrop-brightness:50` |

## Tables

| Tailwind | TeaCSS |
| --- | --- |
| `border-collapse` / `border-separate` | `border-collapse:collapse` / `border-collapse:separate` |
| `border-spacing-2` | `border-spacing:2` |
| `table-auto` / `table-fixed` | `table-layout:auto` / `table-layout:fixed` |
| `caption-top` | `caption-side:top` |

## Transitions & Animation

| Tailwind | TeaCSS |
| --- | --- |
| `transition` `transition-colors` `transition-none` | 最接近的是 `transition:full transition-timing:smooth` / `transition:colors transition-timing:smooth` / `transition:none`；前两项的 property 集合仍比 Tailwind v4 少，严格迁移需用如 `transition-property:[color,_background-color]` 的完整列表 |
| `duration-200` `duration-[120ms]` | `transition-duration:200` `transition-duration:[120ms]` |
| `ease-in-out` `ease-[cubic-bezier(.2,0,.1,1)]` | `transition-timing:smooth` `transition-timing:[cubic-bezier(.2,0,.1,1)]` |
| `delay-150` | `transition-delay:150` |
| `animate-spin` `animate-pulse` `animate-none` `animate-[spin_1s_linear_infinite]` | `animation:spin animation-timing:linear` `animation:pulse` `animation:none` `animation:[spin_1s_linear_infinite]`；TeaCSS pulse 会在 0% / 100% 显式恢复 opacity:1，底层 opacity 非 1 时与 Tailwind 有差异 |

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
| `backface-hidden` `transform-3d` | `backface-vis:hidden` `transform-style:preserve-3d` |

## Interactivity

| Tailwind | TeaCSS |
| --- | --- |
| `accent-red-500` `caret-blue-500` | `accent-color:red-500` `caret-color:blue-500` |
| `appearance-none` | `appearance:none` |
| `scheme-dark` | `color-scheme:dark` |
| `cursor-pointer` `cursor-[grab]` | `cursor:pointer` `cursor:[grab]` |
| `field-sizing-content` | `field-sizing:content` |
| `pointer-events-none` | `pointer-events:none` |
| `resize` `resize-none` `resize-y` | `resize:both` `resize:none` `resize:vertical` |
| `scroll-auto` `scroll-smooth` | `scroll:auto` `scroll:smooth` |
| `scroll-m-4` `scroll-p-2` | `scroll-m:4` `scroll-p:2` |
| `snap-x snap-mandatory` / `snap-center` / `snap-always` | `scroll-snap-type:x-mandatory` / `scroll-snap-align:center` / `scroll-snap-stop:always`；只迁移第一个轴向 utility 时应使用 `scroll-snap-type:x-proximity` |
| `touch-pan-x` `touch-none` | `touch-action:pan-x` `touch-action:none` |
| `select-none` `select-text` | `user-select:none` `user-select:text` |
| `will-change-transform` | `will-change:transform` |

## SVG

| Tailwind | TeaCSS |
| --- | --- |
| `fill-red-500` `fill-none` | 仅在 solid-color 且无其他 paint component 时，`fill-color:red-500` 是行为近似；none paint 无精确等价。仅需透明颜色、且不需要移除 image component 或改变 painted hit-testing 时，可用 `fill-color:transparent` |
| `stroke-blue-500` `stroke-2` | 仅在 solid-color 且无其他 paint component 时，`stroke-color:blue-500` 近似颜色行为；宽度使用 `stroke-width:2` |

## Accessibility

| Tailwind | TeaCSS |
| --- | --- |
| `sr-only` / `not-sr-only` | 行为近似为 `sr:only` / `sr:visible`（可 `sr:visible@focus`）；TeaCSS 使用 legacy clip 机制，Tailwind v4 使用 clip-path，声明并非逐项相同 |
| `forced-color-adjust-auto` | `forced-color-adjust:auto` |

---

## Variants / 条件(状态 & 响应式)

Tailwind 前缀 `xxx:` → TeaCSS **后缀 `@xxx`**;多个**重复 `@`**(恒 AND);否定用前缀 `!`。**规范顺序 selector-first**:目标/元素选择器(`@_svg` `@>li` `@.cls` `@::`)→ 状态/关系(`@hover` `@group-hover`)→ 媒体/环境(`@md` `@dark`)。

| Tailwind | TeaCSS |
| --- | --- |
| `hover:` | `@hover@media(hover:hover)` |
| `focus:` `focus-visible:` `active:` `visited:` `target:` | `@focus` `@focus-visible` `@active` `@visited` `@target` |
| `first:` `last:` `odd:` `even:` `only:` `empty:` | `@first` `@last` `@odd` `@even` `@only` `@empty` |
| `nth-3:` `nth-[2n+1]:` | `@nth-[3]` `@nth-[2n+1]` |
| `disabled:` `checked:` `required:` `invalid:` `read-only:` `indeterminate:` | `@disabled` `@checked` `@required` `@invalid` `@read-only` `@indeterminate` |
| `open:` `inert:` | `@open` `@inert` |
| `before:` `after:` `placeholder:` `selection:` `marker:` `file:` `backdrop:` | `@::before` `@::after` `@::placeholder` `@::selection` `@::marker` `@::file-selector-button` `@::backdrop` |
| `first-letter:` `first-line:` | `@::first-letter` `@::first-line` |
| `*:`(直接子) `**:`(后代) | `@>*` `@_*` |
| `[&_p]:` `[&>svg]:` `[&.is-open]:` | `@[_p]` / `@_p`、`@[>svg]` / `@>svg`、`@.is-open` |
| `group-hover:` `group-hover/name:` | `@group-hover@media(hover:hover)` `@group-hover/name@media(hover:hover)` |
| `group-has-[a]:` | `@group-has-[a]` |
| `peer-checked:` `peer-focus/name:` | `@peer-checked` `@peer-focus/name` |
| `in-focus:`(隐式父态) | `@in-focus` |
| `has-[a]:` `not-[.muted]:` | `@[:has(a)]` `@![.muted]` |
| `not-hover:` | `@!hover` 只近似 selector 分支；Tailwind 还生成 media-not-hover 下的无 selector 分支，没有单个 TeaCSS 短 condition 可完整替代 |
| `aria-checked:` `aria-[sort=asc]:` | `@aria-checked` `@aria-[sort=asc]` |
| `data-active:` `data-[state=open]:` | `@data-active` `@data-[state=open]` |
| `rtl:` `ltr:` | `@rtl` `@ltr` |
| 默认 `dark:` / 自定义 class `dark:` | `@media(prefers-color-scheme:dark)` / `@dark`（后者选择 dark class ancestor；`@light` 同理） |
| `motion-reduce:` `motion-safe:` `contrast-more:` `forced-colors:` `inverted-colors:` | `@motion-reduce` `@motion-safe` `@contrast-more` `@forced-colors` `@inverted-colors` |
| `pointer-coarse:` `pointer-fine:` `any-pointer-coarse:` | `@pointer-coarse` `@pointer-fine` `@any-pointer-coarse` |
| `portrait:` `landscape:` `print:` `noscript:` `starting:` | `@portrait` `@landscape` `@print` `@noscript` `@starting` |
| `sm:` `md:` `lg:` `xl:` `2xl:` | `@min-[640px]` `@min-[768px]` `@min-[1024px]` `@min-[1280px]` `@min-[1536px]`（精确保留 Tailwind 默认断点） |
| `max-sm:` `max-md:` | `@media(width<640px)` `@media(width<768px)` |
| `min-[600px]:` `max-[960px]:` | `@min-[600px]` `@media(width<960px)` |
| `@sm:`(容器) `@max-md:` `@md/name:` | `@container-sm` `@container(width<28rem)` `@container-md/name` |
| `@min-[475px]:`(容器) | `@container-min-[475px]` |
| `supports-[display:grid]:` `[@media(width>=600px)]:` | `@supports(display:grid)` `@media(width>=600px)` |
| 叠加 `dark:md:hover:`（默认 dark 模式） | `@hover@min-[768px]@media(prefers-color-scheme:dark)@media(hover:hover)` |

这些 condition 是 TeaCSS 的直接 selector / at-rule 语义，不会自动复制 Tailwind 的所有展开规则：

- TeaCSS 的 hover condition 本身没有 Tailwind 的 hover-capability guard，所以上表已显式叠加 `@media(hover:hover)`；只有明确不需要该 guard 时才省略。
- Tailwind 的 `open:` 同时覆盖 `[open]`、`:popover-open` 和 `:open`，`inert:` 也覆盖 inert 后代；TeaCSS 的短 condition 只匹配其直接 selector 语义。严格迁移时使用 arbitrary selector 明确写出目标。
- Tailwind 的 `before:` / `after:` 会补 content，`selection:` / `marker:` 还会展开到后代（marker 另含 WebKit details marker）；TeaCSS pseudo-element condition 只作用当前目标，所需 content 和后代 selector 必须显式补齐。
- TeaCSS `@rtl` / `@ltr` 只匹配 `[dir]` ancestor；Tailwind 还会考虑元素自身及 `:dir()` 的 computed direction。依赖这两种情况时应改用 arbitrary selector。
- group / peer condition 的 selector 覆盖面与 specificity 也不保证和 Tailwind 逐字相同；依赖嵌套命名 group、复杂 peer 关系或精确 cascade 时，应检查生成 CSS 后再迁移。

**对应示例**:
```txt
Tailwind:  md:hover:bg-red-500/50
TeaCSS:    bg-color:red-500/50@hover@min-[768px]@media(hover:hover)

Tailwind:  dark:lg:grid-cols-4
TeaCSS:    grid-columns:4@min-[1024px]@media(prefers-color-scheme:dark)

Tailwind:  group-hover:[&_svg]:rotate-90
TeaCSS:    rotate:90@_svg@group-hover@media(hover:hover)  # selector-first:目标 @_svg 在前
```

---

## 说明

- 颜色色阶:TeaCSS `100…950`(12 档,含半档 `150`/`850`)号段与 Tailwind `50–950` 相近但非同一 ramp,迁移时按号段对应,色值以 preset 调色板为准。
- 凡 Tailwind 用"自定义属性协调"的族(渐变 `from/via/to`、`ring`、`shadow` 叠加、`filter`/`backdrop`、`transform`),TeaCSS 都靠 **rule** 实现(token 写法已给出),输出多声明 / 协调变量;语法层无障碍。
- prefix、scale 和 `/` 是否解析分数均由 preset rule 决定；本表只记录当前 standard preset 的真实行为，不应从 Tailwind 名称猜测 TeaCSS alias。
- 核心语言总览见 `../proposals/v00-teacss.md`;完整已实现词汇见 `vocabulary.md`。
