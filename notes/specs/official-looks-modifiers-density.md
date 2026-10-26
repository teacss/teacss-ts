---
source: v08-official-looks-modifiers-density
status: done
priority: P1
target-version: 0.8.0
---

# Official 外观、修饰符与密度契约

来源：[提案 v08](../proposals/v08-official-looks-modifiers-density.md)，全部决定于 2026-10-09 确认。
本规格把提案写成可验证的契约，依赖 [v07 规格](official-state-looks.md) 先实现（四个基础外观、
`look-*` 纪律测试、基线夹具机制）。目标版本由用户决定；删除 19 个公开名字是破坏性变更。
编写时基线 `37e8634d`，根版本 0.7.2。

## 1. 三条规则

### 1.1 外观

- 外观只含该状态下发生变化的声明；过渡留在基础上（v07 §2.2）。
- 外观允许三类条件：守卫 `@motion-reduce` `@motion-safe` `@forced-colors`；目标，即伪元素
  （`@::before`）、子部件（`@>svg`、`@[:where(&)_svg]`）、特异性锚点（`@[.card&]`）；不允许任何
  伪类状态、属性选择器或关系条件。v07 的纪律测试据此放宽。
- 两层：跨组件的 `look-*` 公共件；组件自己的状态 `组件--状态` 修饰符。两者都由使用方条件化，
  组件内部用 `组件--状态@原生触发器` 组合原生行为。

### 1.2 跨元素触发器

| 触发器所在 | 使用方写法 | 例 |
| --- | --- | --- |
| 祖先 data / ARIA | `@in-data-*`、`@in-aria-[…]` | `collapse-content--open@in-data-open` |
| 祖先原生 `[open]` | 任意选择器 `@[[open]_&]` | `collapse-content--open@[[open]_>_&]` |
| 标记祖先 | `@group-<state>` | `opacity:100@group-aria-[checked=true]` |
| 标记兄弟 | `@peer-<state>` | `opacity:100@peer-data-checked` |
| 子元素 | `@[&:has(>…)]` | `look-dimmed@[&:has(>input:disabled)]` |

原型（2026-10-09）：`@in-data-open`、`@group-aria-[checked=true]`、`@peer-data-checked` 均生成预期选择器；
`@in-open` 不匹配，因为 `open` 是主体别名而非关系状态。Official 不预置任何跨元素选择器。

### 1.3 修饰符

- 修饰符只描述形状：方向、位置、密度之外的尺寸、模式、部件结构。不含颜色角色，不含状态触发器。
- 保留须满足至少一条：目标到子部件或兄弟；含 RTL 或条件；绑定 3 条以上耦合几何；属于位置家族
  （`indicator-item--*`、`tooltip-content--*`、`popover-content--*`、`sheet--*`、`carousel-control--start/--end`
  整体保留）。
- 密度不是修饰符，是上下文（§5）。

## 2. 外观与删除名

### 2.1 新增 `look-*`

| 名字 | 精确展开 | 替代 |
| --- | --- | --- |
| `look-ring` | `outline-style:auto outline-width:2 outline-offset:2` | `focus-ring` |
| `look-ring-flat` | `outline-style:auto outline-width:2 outline-offset:0` | `focus-ring--flat` |
| `look-ring-inset` | `outline-style:auto outline-width:2 outline-offset:-2` | `focus-ring--inset` |
| `look-ring-shadow` | `outline-style:none shadow-outline-width:2 shadow-outline-offset:1 outline-width:2@forced-colors outline-style:solid@forced-colors outline-offset:1@forced-colors outline-color:[Highlight]@forced-colors` | `focus-shadow`、`focus-shadow-within` |
| `look-ring-shadow-flat` | 同上，两个 offset 为 0 | `focus-shadow-flat` |
| `look-shown` | `vis:visible opacity:100 pointer-events:auto` | tooltip、toast 的显示态 |
| `look-offscreen-block-start` | `translate-y:-100%` | sheet 方向 |
| `look-offscreen-block-end` | `translate-y:100%` | sheet 方向 |
| `look-offscreen-inline-start` | `translate-x:-100% translate-x:100%@[&:where(:dir(rtl))]` | sheet 方向 |
| `look-offscreen-inline-end` | `translate-x:100% translate-x:-100%@[&:where(:dir(rtl))]` | sheet 方向 |

使用方：`look-ring@focus-visible`、`look-ring-shadow@focus-within`、
`look-ring@[&:has(>:is(input,textarea,select):focus-visible)]`（替代 `focus-proxy`）。

### 2.2 新增组件级状态外观

| 名字 | 精确展开 | 组件内原生组合 |
| --- | --- | --- |
| `checkbox--checked` | `::after` 的 `opacity:100` 与选中 clip-path | `checkbox--checked@[&:is(:checked,[aria-checked=true])]` |
| `checkbox--mixed` | `::after` 的 `opacity:100 rotate:0 translate:[0_-35%]` 与 mixed clip-path | `@[&:is(:indeterminate,[aria-checked=mixed])]` |
| `radio--checked` | `scale:100@::before` | `@[&:is(:checked,[aria-checked=true])]` |
| `toggle--checked` | `::before` 的两条 translate（含 RTL） | `@[&:is(:checked,[aria-checked=true],:has(>input:checked))]` |
| `collapse--open` | `grid-rows:[max-content_1fr]` | `@open` |
| `collapse-content--open` | `vis:visible p-b:4` | `@[[open]_>_&]` |
| `collapse-icon--open` | `rotate:180` | `@[.collapse[open]_>_.collapse-title_>_&]` |
| `collapse-chevron--open` / `tree-chevron--open` | 现有 rotate 值 | `@[details[open]_>_summary&]` 等现有选择器 |
| `breadcrumb-link--current` | `decoration-line:none font-weight:5x` | 无；使用方写 `@aria-[current=page]` |
| `dock-item--current` | dock-item 现有 `aria-[current=page]` 下的声明 | 无；使用方写 `@aria-[current=page]` |
| `dropzone--active` | `border-style:solid` | 无；使用方写 `@data-dragover` |
| `filter-choice--collapsed` | `opacity:0 scale:0 w:0 border-width:0 m-e:0 p-x:0` | `filter` 与 `filter-reset` 各自现有选择器 |
| `rating--active`（名字待实现时定） | `opacity:100` 不够两条声明，不立名；`rating` 内保留原生组合 | 保留 |

`collapse`、`collapse-content`、`collapse-icon` 的 `data-open` 一套删除，使用方写 `@in-data-open` /
`collapse--open@data-open`。`swap-on/off` 的原生兄弟选择器改为由 `swap--active` 组合。

### 2.3 删除预置触发器（不新增名字）

| 名字 | 删除的 token | 使用方替代 |
| --- | --- | --- |
| `menu-indicator` | `opacity:100@[:where(.menu-action[aria-checked=true])_>_&]` | `opacity:100@group-aria-[checked=true]` 或任意选择器 |
| `choice-marker` | `opacity:100@[:where([aria-current=true])_>_&]` | 同上 |
| `checkbox-indicator` / `-mixed` | `opacity:100@peer-checked`、`d:none@peer-indeterminate`、`opacity:100@peer-indeterminate` | `@peer-checked`、`@peer-data-checked` |
| `avatar-image` / `avatar-fallback` | `d:none@data-avatar-hidden` | `hidden` 属性或自己的条件 |
| `otp-slot` | `z-index:1@data-active` | `z-index:1@data-active` |
| `breadcrumb-link` | `decoration-line:underline@hover` | 使用方 |
| `toggle`、`dropzone` | `opacity:64@[&:has(>input:disabled)]`、`cursor:not-allowed@[…]` | `look-dimmed@[&:has(>input:disabled)]` |
| `modal`、`sheet` | `d:none`、`d:grid@open` / `d:flex@open` | 原生样本写 `d:none d:grid@open` |

### 2.4 删除公开名字

`focus-ring` `focus-ring--flat` `focus-ring--inset` `focus-shadow` `focus-shadow-flat` `focus-shadow-within`
`focus-proxy` `btn--compact` `input--compact` `input-shell--compact` `select--compact` `tab--compact`
`pagination-link--compact` `carousel-control--top` `carousel-control--bottom` `toast--top` `toast--middle`
`toast--bottom`，共 19 个（含 v07 的 3 个为 22 个）。不保留别名；纪律测试断言不在注册表。

`toast--*` 的替代写法进升级指南：`i-t:[max(1rem,env(safe-area-inset-top))] i-b:auto` 等三行。
`carousel-control--top/--bottom` 替代：`i-x:0 m-x:auto i-t:-12` / `i-b:-12`。

## 3. 动效编排

| 名字 | 改为 |
| --- | --- |
| `transition-overlay`（新增，transition 家族） | `transition:[opacity_150ms_ease-out,translate_150ms_ease-out,display_150ms_allow-discrete,overlay_150ms_allow-discrete] transition:none@motion-reduce` |
| `modal--motion` | `look-faded-down transition-overlay opacity:100@open translate:none@open look-faded-down@open@starting transition-duration:200@open transition:none@[[hidden]]` |
| `sheet-motion` | `look-faded transition-overlay opacity:100@open look-faded@open@starting transition-duration:200@open transition:none@[[hidden]]` |
| `sheet--block-start` 等八个 | 位移改为 `look-offscreen-*`、`translate:none@open`（原 `translate-y:0@open`）、`look-offscreen-*@open@starting`；物理四个由对应逻辑外观组合；边框、inset、安全区不变 |
| `toast-motion` | `vis:hidden look-faded-down pointer-events:none transition:[opacity_150ms_ease-out,translate_150ms_ease-out,visibility_150ms_ease-out] transition:none@motion-reduce`；显示与进场由使用方写 `look-shown@data-open look-faded-down@data-starting-style` 等 |
| `tooltip-content--motion` | `vis:hidden look-faded pointer-events:none transition:[opacity_150ms_ease-out,visibility_150ms_ease-out] transition:none@motion-reduce`；显示由使用方写 `look-shown@open` 或 `look-shown@data-open` |

`transition-duration:200@open` 保留：进 200 出 150 的不对称是有意的设计。
`translate-y:0@open` 改为 `translate:none@open` 时计算值相同，由浏览器实测确认。

## 4. 修饰符处置

- 删除：§2.4 的五个小修饰符与六个 `--compact`。
- 保留其余 74 个。`focus-ring--flat/--inset` 随焦点外观处理。
- 新增纪律测试 `scripts/official-modifier-discipline.test.mjs`：名字含 `--` 且不是 §2.2 状态外观的条目，
  不含颜色角色 token，不含伪类状态或属性选择器触发器（目标与守卫除外）；体内全部为根元素普通 utility
  且不超过 3 个的，必须在允许清单（位置家族成员）里。

## 5. `compact` 上下文

### 5.1 变量

Official 内部自定义属性，前缀 `--teacss-official-control-`：`size`、`p-inline`、`p-block`、`font-size`、
`line-height`、`gap`。控件基础读变量并带默认值：

| 组件 | 改写 |
| --- | --- |
| `control-base`、`field-base`、`input-shell` | `min-block-size:[var(…-size,calc(var(--spacing)*9))]@!sm`、`min-block-size:[var(…-size,calc(var(--spacing)*8))]@sm`、`p-inline:[var(…-p-inline,calc(var(--spacing)*3))]`、`p-block:[var(…-p-block,calc(var(--spacing)*1))]`、`font-size:[var(…-font-size,var(--font-size-3x))]`、`line-height:[var(…-line-height,var(--line-height-3x))]`、`gap:[var(…-gap,calc(var(--spacing)*2))]` |
| `input-shell` 的 `.input-affix` 内距与负边距 | 读 `p-inline` 变量 |
| `select` | `p-s` 读 `p-inline` 变量，其余同上 |
| `tab` | 同上，加 `min-w` 读 `size` 变量 |
| `pagination-link` | `h`、`min-w` 读 `size` 变量；`p-x` 读 `p-inline` 变量（紧凑时 8px，原 6px，归一） |

原型（2026-10-09）：带默认值的 `var()` 任意值在 `@!sm` / `@sm` 两条声明里都正确生成。

### 5.2 类

`compact`，Official commons，体为对象：`size: calc(var(--spacing) * 6)`、`p-inline: calc(var(--spacing) * 2)`、
`p-block: 0px`、`font-size: var(--font-size-2x)`、`line-height: var(--line-height-2x)`、
`gap: calc(var(--spacing) * 1.5)`。原型已生成 `.compact{--teacss-official-control-size:…}`。

- 设在容器上，后代控件全部 24px；设在控件上只它变；两种位置计算值相同。
- 紧凑区域内恢复默认：普通 utility `min-h:8` 等直接覆盖。
- 非 portal 的子层（下拉面板直接渲染在表格内）会继承紧凑，这是预期行为，文档写明。
- 窄屏下紧凑仍为 24px。

### 5.3 数值不变

默认档 32、窄屏 36、紧凑 24；内距、字号、行高与现有 `--compact` 相同，仅 `pagination-link` 水平内距归一。

## 6. 源码去重（不新增公开名）

- 六个 `reset-*` 的 `inherit` 声明收成私有数组。
- `rd:2x border-width:1` 等控件形状不抽名，v06 圆角契约已固定值；留作记录。
- 密度相关的重复由 §5 消除。

## 7. 守门

- **外观纪律测试**：v07 的测试放宽为守卫加目标放行；覆盖 `look-*` 与 §2.2 的 `组件--状态` 名单。
- **修饰符纪律测试**：§4。
- **删除名断言**：§2.4 的 19 个与 v07 的 3 个不在 `shortcuts` 中。
- **字节等价夹具**：对不涉及变量的改动，基线 `37e8634d` 生成的 CSS 作为夹具，改后逐名相同：
  `checkbox` `radio` `toggle` `rating` `collapse` `collapse-content` `collapse-icon` `collapse-chevron`
  `tree-chevron` `swap-on` `swap-off` `filter` `filter-reset` `modal--motion` `modal--backdrop-motion`
  `sheet-motion` 八个 `sheet--*`（位移改 `translate:none` 的差异单独白名单并浏览器实测）。
- **浏览器实测**：`check:official-browser` 新增一轮：六类控件在 1280 与 375 宽度下默认 32 / 36、
  `compact` 容器内 24、`compact` 直接加在控件上 24；`modal` 原生样本加 `d:none d:grid@open` 后开合行为不变；
  `toast`、`tooltip` 原生样本加 `look-shown@…` 后显示隐藏与现在相同。
- 既有门禁：`bun run verify`、`check:browser`、`check:official-browser` 通过。

## 8. 文档、Storybook 与 Skill

- preset README：commons 清单与各组件行同步；`--compact` 段落改为 `compact` 上下文。
- Storybook：`stories/concepts/density/DensityPage.tsx` 与测试改用 `compact`；`btn`、`field`、
  `tabs`、`pagination`、`select` 的 `--compact` 样本改为 `compact`；`accessibility` 页改为外观；
  `modal`、`sheet`、`toast`、`tooltip`、`collapse`、`checkbox`、`radio`、`toggle` 样本按新写法；
  场景键与 `acceptance.json`、`check-storybook-sections.mjs`、`officialLearning.test.tsx` 同步；
  重新生成 `rules.generated` 与 `coverage.generated.json`。
- Skill：`presets.md` Official 节写三条规则、`look-*` 清单、`compact`、跨元素触发器表；
  `standard.md:77` 的控件三档改为 `compact`；`upgrading.md` 的 `--compact` 行改写。预算 150,000 / 18,000。
- `notes/guides/upgrading-to-0-7.md`：新版本节，含 §2.4 全部替代写法与 §2.3 的触发器迁移。
- v06 提案与规格是已发布记录，不改；spec 索引注明密度档位的实现方式由本规格取代。

## 9. 验收矩阵

| ID | 场景 | 结果 |
| --- | --- | --- |
| M01 | §2.1 十个外观单独生成 | CSS 与展开一致；守卫与 RTL 目标嵌套正确 |
| M02 | §2.2 状态外观加原生组合 | 组件 CSS 与基线夹具相同（`sheet--*` 的 `translate:none` 差异白名单） |
| M03 | §2.3、§2.4 | 删除 token 不再出现；19 个名字不在注册表 |
| M04 | §1.2 五种跨元素写法 | 生成预期选择器 |
| M05 | 纪律测试 | 外观加伪类、修饰符加颜色或触发器、小修饰符未入白名单，均失败 |
| M06 | `compact` | 三档高度三引擎实测 32 / 36 / 24；容器与控件两种位置相同 |
| M07 | 原生样本 | modal、sheet、toast、tooltip、collapse 加新写法后行为与现在相同 |
| M08 | 文档 | README、Skill 预算、升级指南、Storybook 登记全部通过 |
| M09 | 门禁 | `bun run verify` 退出码 0；`check:browser`、`check:official-browser` 通过 |

## 10. 完成状态与开放事项

- 2026-10-09：已实现，未发布，版本待定。`bun run verify` 通过（12,142 测试）；`bun run check:browser`
  三引擎通过（Official 77 路由、12,661 断言，其中新增 16 个密度路由；Chromium 153.0.8010.12、Firefox 155.0、
  WebKit 26.6），既有检查数不变。字节夹具 `tests/fixtures/shortcut-baseline.json`（基线 `d7d18031`）由
  `tests/baseline.test.ts` 逐名比较，删除、改变、新增三张清单各自注明规格条目。
- 与本规格的偏差，均为实现时按证据调整：
  - `modal`、`sheet` 保留 `d:grid` / `d:flex`，只用 `d:none@[dialog&:not([open])]` 隐藏关闭的原生 dialog，
    而不是把显示切换整个移给使用方：框架 `div` 不再被藏住，原生 dialog 也不需要额外 token。
  - `toggle`、`dropzone`、`input-shell` 的 `:has(>input:disabled)` 保留为组件内原生组合，改写为 `look-dimmed`。
  - `toast` 新增组件外观 `toast--shown`（含 `translate:none`），因为 `look-shown` 不能带 `translate`，
    否则会破坏 tooltip 定位。tooltip 保留原生 `@open` 组合，删除 `[data-open]` 一份。
  - sheet 的 `translate-*:0@open` 未改为 `translate:none@open`，保持逐字节；物理 `right` / `left` 保留不镜像的
    原始 translate，逻辑 inline 两向由 `look-offscreen-inline-*` 组合（RTL 起始规则选择器顺序变化，匹配与特异性相同）。
  - `avatar` 根上的 `img[data-avatar-hidden]` 规则也删除，`data-avatar-hidden` 整体移除，改用原生 `hidden`。
  - `swap-on/off` 未改：它由兄弟原生 input 驱动，`swap--active` 已是无触发器路径，没有重复数值可去。
  - `rating` 与 `pagination-link` 之外未新增 `rating--active`；`breadcrumb-link--current`、`dock-item--current` 按规格不在组件内组合。
  - 修饰符纪律测试按可执行的规则实现：禁止颜色角色；禁止 v08 交给使用方的运行时状态属性
    （`data-open`、`data-state` 等），保留 `data-prefix`、`data-filter-mode` 这类配置与内容属性；
    小修饰符须属于位置家族。组件对原生状态的组合（如 `sheet--*` 的 `@open`）是允许的。
  - `compact` 只把 `btn` 的 gap 交给密度变量；`input-shell`、`tab` 的 gap 与旧紧凑形态一致保持字面值。
  - 密度浏览器检查只在开启 preflight 的路由上量高度：不开 preflight 时原生 input 沿用 UA 度量，
    v08 前后都是 46px（375 宽），与本次改动无关。
- 开放：`pagination-link` 紧凑内距已归一为 8px；`toast` 安全区值是否进 Standard 命名值；`@in-[attr]`。
- 开放：`pagination-link` 紧凑内距归一；`toast` 安全区值是否进 Standard 命名值；
  Standard 是否新增 `@in-[attr]`，等消费端证据。
