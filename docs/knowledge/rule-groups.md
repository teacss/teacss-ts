# Rule 分组结构

本文件记录 `presetStandard` rules、Storybook 画廊和词汇文档的目标分组结构。当前源码和生成词汇仍可能暂时保留旧分组;迁移时以这里的 group 名和 rule 归属为准。

分组参考 W3C CSS spec/module,但不机械照搬 W3C module 名。W3C module 负责定义 property 语义;TeaCSS group 负责让人和 LLM 更快判断“这个 rule 应该在哪里”。当前 W3C property 覆盖状态以 Storybook 的 `concept/coverage` 页面和 `stories/concept/w3cPropertyCoverage.ts` 为准。

## 阅读方式

- 下面用目录树表达,方便快速扫视。
- 结构只有两层:第一层是 group,第二层是具体 rules。
- Group ID 默认使用复数或族名,例如 `bases/`、`borders/`、`filters/`;已经是 `-ing` 的保持不变,例如 `spacing/`、`sizing/`、`masking/`。
- 每个顶层目录都是 canonical group ID,例如 `spacing/`、`borders/`、`scrollbars/`。
- 目录下的条目是该 group 拥有的具体 rules,并对齐 Storybook / vocabulary 的 property page;`bases/reset` 是唯一例外,它同时承载 cascade-wide `all:*` 规则,不再生成独立 `all` page。
- 目录树列语义 rule / property page;方向变体和纯 value alias 不重复列,但有独立行为的裸 shortcut 或 at-rule helper 需要列出,例如 `border`、`outline`、`ring`、`text-truncate`、`screen-reader`、`keyframes`。
- 行尾 `# W3C:` 标出主要参考的 CSS spec/module。
- `bases/` 是唯一特殊 group:它包含 `condition`、`responsive`、`reset` 这类基础能力,不全是普通 CSS property matcher。
- Public utility 前缀、class 语法、输出 CSS、merge 语义不因分组迁移而改变。

## 排序原则

- 常用优先:新手高频会找的 box、layout、text、paint 基础能力靠前,低频出版、语音、HDR、空间导航等能力靠后。
- 依赖优先:先放会影响后续理解的基础概念,例如 `layouts` 先于 `flexbox` / `grids`,layout 先于 `overflows` / `scrolling`,`transforms` 先于 `transitions` / `animations`。
- 相邻相关:经常一起学习或一起使用的 group 靠近,例如 `borders` / `outlines` / `shadows`,以及 `overflows` / `scrolling` / `scrollbars`。
- 家族内也按学习顺序排:先常用 shorthand/核心 longhand,再方向/轴向变体,最后实验性或专业属性。
- 前缀优先:同一明确功能前缀的 rules 尽量放在同一 group 或相邻位置,例如 `text-decoration-*`、`block-step-*`、`backdrop-*`;`min-*` / `max-*` 这类通用修饰前缀优先跟随它修饰的功能族。
- 语义例外:当前缀相同但功能边界更强时,优先按语义归属,例如 `text-overflow` 归 `overflows/`,`text-shadow` 归 `shadows/`,`line-height` / `line-height-step` 归 `typography/`,`border-collapse` 归 `tables/`。
- W3C module 决定语义参考和归属解释,但不单独决定排序;排序首先服务新手学习和 LLM 预测。

## 目录树

```txt
bases/  # W3C: CSS Custom Properties, Selectors, CSS Conditional Rules, Media Queries, CSS Containment, CSS Cascading and Inheritance
  variable
  condition
  responsive
  reset

spacing/  # W3C: CSS Box Model, CSS Logical Properties
  padding
  margin
  space

sizing/  # W3C: CSS Sizing, CSS Box Sizing, CSS Values and Units
  width
  height
  min-width
  max-width
  min-height
  max-height
  inline-size
  block-size
  min-inline-size
  max-inline-size
  min-block-size
  max-block-size
  square
  min-square
  max-square
  min-intrinsic-sizing
  interpolate-size

layouts/  # W3C: CSS Display, CSS Box Model, CSS Positioned Layout, CSS2 Visual Formatting
  display
  visibility
  position
  box-sizing
  float
  clear
  inset
  z-index
  overlay

anchors/  # W3C: CSS Anchor Positioning
  anchor-name
  anchor-scope
  position-anchor
  position-area
  position-visibility
  position-try-fallbacks
  position-try-order

flexbox/  # W3C: CSS Flexible Box Layout
  flex
  flex-direction
  flex-wrap
  flex-basis
  flex-grow
  flex-shrink
  order

grids/  # W3C: CSS Grid Layout
  grid-columns
  grid-rows
  grid-auto-flow
  grid-auto-columns
  grid-auto-rows
  grid-area
  grid-template-areas
  grid-column
  grid-column-span
  grid-column-start
  grid-column-end
  grid-row
  grid-row-span
  grid-row-start
  grid-row-end
  item-direction
  item-track
  item-wrap
  item-cross
  item-pack
  flow-tolerance

alignments/  # W3C: CSS Box Alignment
  justify-content
  justify-items
  justify-self
  align-content
  align-items
  align-self
  place-content
  place-items
  place-self

gutters/  # W3C: CSS Box Alignment, CSS Gaps
  gap
  column-rule-break
  column-rule-color
  column-rule-style
  column-rule-width
  column-rule-inset-cap-start
  column-rule-inset-cap-end
  column-rule-inset-junction-start
  column-rule-inset-junction-end
  column-rule-visibility-items
  row-rule-break
  row-rule-color
  row-rule-style
  row-rule-width
  row-rule-inset-cap-start
  row-rule-inset-cap-end
  row-rule-inset-junction-start
  row-rule-inset-junction-end
  row-rule-visibility-items
  rule-overlap

containments/  # W3C: CSS Containment, CSS Conditional Rules
  contain
  content-visibility
  container-type
  container-name
  contain-intrinsic-size
  contain-intrinsic-width
  contain-intrinsic-height
  contain-intrinsic-block-size
  contain-intrinsic-inline-size

tables/  # W3C: CSS Tables
  table-layout
  border-collapse
  border-spacing
  caption-side
  empty-cells

publishing/  # W3C: CSS Multi-column Layout, CSS Fragmentation, CSS Paged Media, CSS Generated Content for Paged Media
  columns
  column-count
  column-width
  column-fill
  column-span
  break-before
  break-after
  break-inside
  box-decoration-break
  margin-trim
  page
  orphans
  widows
  running
  bookmark-level
  bookmark-label
  bookmark-state
  footnote-display
  footnote-policy

wrapping/  # W3C: CSS Shapes, CSS Exclusions
  shape-outside
  shape-inside
  shape-margin
  shape-image-threshold
  border-boundary
  wrap-flow
  wrap-through

overflows/  # W3C: CSS Overflow
  overflow
  overflow-anchor
  overflow-clip-margin
  text-overflow
  text-truncate
  block-ellipsis
  line-clamp
  max-lines
  continue

scrolling/  # W3C: CSS Overflow, CSS Overscroll Behavior, CSS Scroll Snap, CSS Scroll-driven Animations
  scroll-behavior
  overscroll-behavior
  scroll-margin
  scroll-padding
  scroll-snap-type
  scroll-snap-align
  scroll-snap-stop
  scroll-marker-group
  scroll-target-group
  scroll-start-target
  scroll-initial-target
  scroll-timeline
  scroll-timeline-name
  scroll-timeline-axis
  view-timeline
  view-timeline-name
  view-timeline-axis
  view-timeline-inset
  timeline-scope

scrollbars/  # W3C: CSS Scrollbars
  scrollbar-width
  scrollbar-color
  scrollbar-thumb
  scrollbar-track
  scrollbar-gutter

fonts/  # W3C: CSS Fonts
  font-family
  font-size
  font-size-adjust
  font-weight
  font-style
  font-stretch
  font-width
  font-smoothing
  font-kerning
  font-optical-sizing
  font-feature-settings
  font-variation-settings
  font-variant-numeric
  font-variant-caps
  font-variant-ligatures
  font-variant-east-asian
  font-variant-alternates
  font-variant-position
  font-variant-emoji
  font-synthesis
  font-synthesis-weight
  font-synthesis-style
  font-synthesis-small-caps
  font-synthesis-position
  font-language-override
  font-palette

typography/  # W3C: CSS Text, CSS Inline Layout, CSS Rhythmic Sizing, CSS Writing Modes, CSS Ruby
  text-align
  text-align-last
  text-align-all
  text-group-align
  text-justify
  text-indent
  line-height
  initial-letter
  initial-letter-align
  initial-letter-wrap
  text-box-trim
  text-box-edge
  text-wrap
  text-wrap-mode
  text-wrap-style
  white-space
  white-space-collapse
  white-space-trim
  wrap-before
  wrap-after
  wrap-inside
  line-break
  overflow-wrap
  word-break
  text-color
  text-transform
  text-autospace
  text-spacing
  text-spacing-trim
  letter-spacing
  word-spacing
  word-space-transform
  tab-size
  hanging-punctuation
  hyphens
  hyphenate-character
  hyphenate-limit-zone
  hyphenate-limit-chars
  hyphenate-limit-lines
  hyphenate-limit-last
  vertical-align
  line-grid
  line-snap
  line-fit-edge
  line-padding
  line-height-step
  box-snap
  baseline-source
  baseline-shift
  dominant-baseline
  alignment-baseline
  block-step
  block-step-size
  block-step-insert
  block-step-align
  block-step-round
  inline-sizing
  writing-mode
  direction
  unicode-bidi
  text-orientation
  text-combine-upright
  ruby-position
  ruby-align
  ruby-merge
  ruby-overhang

decorations/  # W3C: CSS Text Decoration, CSS Fill and Stroke
  text-decoration-line
  text-decoration-color
  text-decoration-style
  text-decoration-thickness
  text-decoration-inset
  text-decoration-skip
  text-decoration-skip-ink
  text-decoration-skip-box
  text-decoration-skip-inset
  text-decoration-skip-self
  text-decoration-skip-spaces
  text-underline-offset
  text-underline-position
  text-emphasis
  text-emphasis-style
  text-emphasis-color
  text-emphasis-position
  text-emphasis-skip
  text-stroke
  text-stroke-width
  text-stroke-color

contents/  # W3C: CSS Generated Content, CSS Lists and Counters
  content
  quotes
  string-set
  list-style-type
  list-style-position
  list-style-image
  marker-side
  counter-increment
  counter-reset
  counter-set

speech/  # W3C: CSS Speech
  speak
  speak-as
  voice-family
  voice-rate
  voice-pitch
  voice-range
  voice-volume
  voice-stress
  voice-balance
  voice-duration
  pause
  pause-before
  pause-after
  rest
  rest-before
  rest-after
  cue
  cue-before
  cue-after

backgrounds/  # W3C: CSS Backgrounds and Borders
  background-color
  background-image
  background-position
  background-position-x
  background-position-y
  background-size
  background-repeat
  background-attachment
  background-origin
  background-clip
  bg-linear
  bg-radial
  bg-conic
  bg-from
  bg-via
  bg-to

borders/  # W3C: CSS Backgrounds and Borders, CSS Borders
  border
  border-width
  border-style
  border-color
  border-shape
  border-image
  border-image-source
  border-image-slice
  border-image-width
  border-image-outset
  border-repeat
  border-linear
  border-radial
  border-conic
  border-from
  border-via
  border-to
  border-radius
  corner
  corner-shape

outlines/  # W3C: CSS Basic User Interface
  outline
  outline-width
  outline-style
  outline-color
  outline-offset

dividers/  # W3C: CSS Borders, TeaCSS gap-decoration vocabulary
  divide-width
  divide-style
  divide-color

shadows/  # W3C: CSS Borders, CSS Text Decoration, CSS Basic User Interface, TeaCSS focus-ring vocabulary
  shadow-color
  box-shadow
  box-shadow-color
  box-shadow-offset
  box-shadow-blur
  box-shadow-spread
  box-shadow-position
  inset-shadow
  inset-shadow-color
  ring
  ring-width
  ring-color
  ring-offset
  ring-offset-color
  inset-ring
  inset-ring-width
  inset-ring-color
  text-shadow
  text-shadow-color

graphics/  # W3C: CSS Sizing, CSS Images, CSS Replaced Content, CSS Will Change, CSS Color HDR, SVG rendering properties
  aspect-ratio
  object-fit
  object-position
  image-orientation
  will-change
  dynamic-range-limit
  text-rendering
  image-rendering
  image-resolution

svgs/  # W3C: SVG, CSS Fill and Stroke
  fill-color
  fill-opacity
  fill-rule
  stroke-color
  stroke-width
  stroke-opacity
  stroke-dasharray
  stroke-dashoffset
  stroke-linecap
  stroke-linejoin
  stroke-miterlimit
  clip-rule
  paint-order
  marker-start
  marker-mid
  marker-end

filters/  # W3C: Filter Effects
  blur
  brightness
  contrast
  grayscale
  invert
  saturate
  sepia
  hue-rotate
  drop-shadow
  filter
  backdrop-blur
  backdrop-brightness
  backdrop-contrast
  backdrop-grayscale
  backdrop-invert
  backdrop-saturate
  backdrop-sepia
  backdrop-hue-rotate
  backdrop-opacity
  backdrop-filter

compositing/  # W3C: Compositing and Blending, CSS Color
  opacity
  mix-blend-mode
  background-blend-mode
  isolation
  color-interpolation-filters
  flood-color
  flood-opacity
  lighting-color

masking/  # W3C: CSS Masking
  clip-path
  mask-image
  mask-position
  mask-size
  mask-repeat
  mask-origin
  mask-clip
  mask-mode
  mask-composite
  mask-type
  mask-border-source
  mask-border-slice
  mask-border-width
  mask-border-outset
  mask-border-repeat
  mask-border-mode
  mask-linear
  mask-radial
  mask-conic
  mask-edges

transforms/  # W3C: CSS Transforms
  transform
  transform-origin
  transform-box
  transform-style
  translate
  translate-x
  translate-y
  translate-z
  scale
  scale-x
  scale-y
  scale-z
  rotate
  rotate-x
  rotate-y
  rotate-z
  skew
  skew-x
  skew-y
  perspective
  perspective-origin
  backface-visibility
  zoom

motions/  # W3C: Motion Path
  offset-path
  offset-distance
  offset-rotate
  offset-anchor
  offset-position

transitions/  # W3C: CSS Transitions, CSS View Transitions
  transition
  transition-property
  transition-duration
  transition-timing-function
  transition-delay
  transition-behavior
  view-transition-name
  view-transition-class
  view-transition-group
  view-transition-scope

animations/  # W3C: CSS Animations
  animation
  keyframes
  animation-name
  animation-duration
  animation-timing-function
  animation-delay
  animation-iteration-count
  animation-direction
  animation-fill-mode
  animation-play-state
  animation-composition
  animation-timeline
  animation-range
  animation-range-start
  animation-range-end

adjustments/  # W3C: CSS Basic User Interface, Pointer Events, CSS Color Adjustment, CSS Color
  cursor
  pointer-events
  user-select
  user-drag
  touch-action
  resize
  interactivity
  interest-delay
  interest-delay-start
  interest-delay-end
  window-drag
  appearance
  field-sizing
  accent-color
  caret-color
  caret-shape
  caret-animation
  color-scheme
  forced-color-adjust
  print-color-adjust

navigations/  # W3C: CSS Display, CSS Spatial Navigation, TeaCSS navigation helpers
  screen-reader
  reading-flow
  reading-order
  nav-up
  nav-right
  nav-down
  nav-left
  spatial-navigation-contain
  spatial-navigation-action
  spatial-navigation-function

```

## Bases 说明

`bases/` 是文档和学习入口,不是源码层普通 rule 文件夹。实现仍保持管线边界:

```txt
parse -> condition resolution -> normalization -> rule matching -> generation -> tooling
```

- `variable`:变量定义规则、值侧 `$name` 引用、fallback 语法、theme custom property 示例。
- `condition`:pseudo states、data/aria、group/peer/in relational conditions、arbitrary selector、显式 `@media(...)` / `@supports(...)` / `@container(...)`、mode、media feature、direction、negation。
- `responsive`:viewport breakpoints `xs` / `sm` / `md` / `lg` / `xl`、`max-*`、`min-[...]`、`max-[...]`、区间条件组合、`container-*` queries。
- `reset`:项目自定义 reset 规则入口;现有 cascade-wide `all:*` 在 Storybook / vocabulary 中并入 `reset` 页,不单独生成 `all` 页。

## 当前分组迁移

| 当前 area | 目标 group |
|---|---|
| `variable` | `bases/variable` |
| `positioning` | `layouts`, `anchors`, `navigations` |
| `layout` | `publishing`, `bases/reset`, `wrapping`, `graphics`, `overflows`, `sizing` |
| `typography` | `typography` |
| `text` | `typography`, `decorations` |
| `gaps` | `gutters` |
| `counters` | `contents`, `publishing` |
| `backgrounds` | `backgrounds` |
| `borders` | `borders`, `outlines`, `dividers` |
| `shadows` | `shadows` |
| `filters` | `filters` |
| `compositing` | `compositing` |
| `transforms` | `transforms`, `motions` |
| `rendering` | `graphics`, `transitions` |
| `scrolling` | `scrolling`, `scrollbars` |
| `interactivity` | `adjustments`, `navigations`, `graphics` |
| `a11y` | `navigations`, `adjustments` |
