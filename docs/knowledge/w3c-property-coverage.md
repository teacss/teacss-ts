# W3C Property Coverage

本文件是 TeaCSS 对 W3C CSS property 的知识库快照,用于讨论 Storybook 与 `presetStandard` 的覆盖边界。矩阵按 W3C spec/module 分组;历史/遗留风险项保留在原所属 module 中,用 `×` 和备注说明不提供理由。

来源:

- W3C property 列表来自 [`stories/_shared/w3cCssPropertyLinks.generated.ts`](../../stories/_shared/w3cCssPropertyLinks.generated.ts),由 `https://www.w3.org/Style/CSS/all-properties.en.json` 生成。`W3C 状态` 使用同一份 W3C property index 中被选中条目的 `status` 字段。
- TeaCSS 覆盖状态以 `packages-presets/preset-standard/src/rules` 为主:从规则静态项、动态规则 `autocomplete` 样例、`rules/*.test.ts` 断言 token 生成 CSS,提取实际 emitted CSS declaration property,并补入规则代码明确实现的 W3C property 概念(例如 `line-clamp` 的兼容输出、`transition` 的 longhand 组合输出)。Storybook vocab 只作为辅助参考,不能作为覆盖上限。
- `FPWD`/`ED` 证据门槛参考 MDN Web Docs、Can I Use、Chrome Platform Status 等公开实现/生态信号;没有足够证据时默认不进入 `presetStandard`。

统计时间:2026-07-02。

<style>
table {
  min-width: 100%;
  table-layout: fixed;
}

th:first-child,
td:first-child {
  width: 22rem;
  min-width: 22rem;
}

th:nth-child(2),
td:nth-child(2),
th:nth-child(3),
td:nth-child(3) {
  width: 5rem;
  min-width: 5rem;
  text-align: center;
}

th:last-child,
td:last-child {
  overflow-wrap: anywhere;
}
</style>

## 阅读方式

- `TeaCSS` 列出现 `✓` 表示 `presetStandard` 当前已经提供该 W3C property 的规则支持或明确等价实现。
- `TeaCSS` 列出现 `待提供` 表示 TeaCSS 已经决定需要提供,但当前 `presetStandard` 还没有对应规则支持。
- `TeaCSS` 列出现 `×` 表示 TeaCSS 已经明确不提供。当前包括已定下不新增规则的 unsupported W3C shorthand、已经决定不提供的历史/遗留风险项、W3C 正文明确标为不应实现的草案项,以及未通过 FPWD 证据门槛的旧草案命名项。
- `TeaCSS` 列为空表示还没有最终决策;当前快照已经把所有 property 补成了 `✓`、`待提供` 或 `×`。
- `W3C 状态` 是 W3C property index 的阶段码,例如 `REC`、`CR`、`CRD`、`WD`、`FPWD`、`ED`、`NOTE`;它不随 TeaCSS 是否已提供而改变。
- `备注` 列在 `✓` 行保留当前可用于学习或实现该 W3C property 的最直接 TeaCSS utility 前缀,并补充保留/复核/删除降级建议。如果同一 property 还能被方向/组合工具间接输出,总属性行只记录最直接入口,方向/子属性入口放在对应 W3C property 行。若已有重命名 spec,备注同时写当前名称和目标名称。`待提供` 行写明建议名称和建议提供理由;`×` 行写明不提供理由。

## 总览

| 分类 | 数量 | 说明 |
|---|---:|---|
| W3C property 总数 | 724 | 来自 generated W3C property map |
| TeaCSS 已提供 | 607 | 表格中以 `✓` 标记;备注列同时给出保留、复核或删除降级建议 |
| TeaCSS 待提供 | 0 | 表格中以 `待提供` 标记,来自 `WD`/`CRD`/`CR`/`REC` 中剔除历史/遗留风险、fixed unsupported shorthand 和 W3C not-ready 草案项后的未提供项,以及已通过证据门槛的 `FPWD`/`ED` 项 |
| TeaCSS 明确不提供 | 117 | 表格中以 `×` 标记,包括 unsupported W3C shorthand、历史/遗留风险项、W3C 正文明确标为不应实现的草案项和未通过证据门槛的 `FPWD`/`ED`/`NOTE` 项 |
| 待决策 | 0 | 当前所有 property 都已有初步建议;如不同意某项,再按项调整 |

## W3C 状态统计

`W3C 状态` 只表示该 property 当前来自哪一种 W3C/CSSWG 文档阶段。它不是浏览器支持矩阵,也不是 TeaCSS 是否应该提供的最终结论。当前 TeaCSS 决策是:`WD`/`CRD`/`CR`/`REC` 中剔除 `历史/遗留风险` 和 fixed unsupported shorthand 后,未提供项都需要提供;`FPWD` 和 `ED` 进入证据门槛评审,满足生态采用、浏览器实现、语法稳定、教学价值,且不违反 TeaCSS longhand 优先时也可以提供。

| W3C 状态 | 数量 | 阶段含义 | TeaCSS 判断建议 |
|---|---:|---|---|
| `REC` | 30 | Recommendation, W3C 已正式背书的标准阶段。 | 应提供;实现前核对兼容性和教学价值。 |
| `CR` | 36 | Candidate Recommendation, 已经过较多审查,主要等待实现反馈和互操作验证。 | 应提供;重点核对互操作风险。 |
| `CRD` | 87 | Candidate Recommendation Draft, 在候选推荐基础上整合更新供继续审查。 | 应提供;关注浏览器实现和变更风险。 |
| `WD` | 470 | Working Draft, 工作草案,内容仍可能调整。CSS 里很多常用能力也会长期停在 WD。 | 应提供;按稳定性、兼容性、教学价值排批次。 |
| `FPWD` | 83 | First Public Working Draft, 第一次公开工作草案。 | 证据门槛提供;看生态、浏览器、稳定性、教学价值。 |
| `ED` | 16 | Editor's Draft, 编辑草案或草案源中的最新编辑版本,不代表正式发布阶段。 | 默认不进;有清晰实现/生态证据才例外。 |
| `NOTE` | 2 | W3C Note, 信息性文档,通常不是标准化推荐轨道。 | 默认不提供;有实现和教学价值再评审。 |

## 决策摘要

矩阵最后一列现在改为 `备注`: `✓` 行记录最直接的可用 utility 前缀和保留/复核/删除降级建议,`待提供` 行记录建议名称和建议理由,`×` 行记录不提供理由。下面保留当前决策辅助统计,用于解释哪些未提供项被剔除、哪些需要在实现批次里继续排序。

| 决策类别 | 数量 | 说明 |
|---|---:|---|
| 已提供 | 607 | 当前已有最直接 utility 或已记录兼容/复核/降级备注 |
| 待提供 | 0 | 已决定需要提供,但实现批次仍需按稳定性、生态和教学价值排序 |
| shorthand 固定不新增 | 41 | 当前明确不新增 TeaCSS 规则 |
| 历史/遗留风险 | 21 | 已明确不进入 `presetStandard` |
| FPWD/ED/NOTE 证据门槛未通过或其它不提供 | 55 | 旧命名、占位项、NOTE、W3C not-ready 草案项、实现证据弱、与现有 public utility 冲突或其它不提供理由 |

## W3C 标准矩阵

每个 section 按 W3C spec/module 分组;TeaCSS 决策只体现在 `TeaCSS` 和 `备注` 两列,不改变属性所属的 W3C module。

### 2011 (0/12)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`azimuth`](https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-azimuth) | × | REC | 不提供: CSS2 aural 历史/遗留风险,不进入 `presetStandard`。 |
| [`elevation`](https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-elevation) | × | REC | 不提供: CSS2 aural 历史/遗留风险,不进入 `presetStandard`。 |
| [`pitch`](https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-pitch) | × | REC | 不提供: CSS2 aural 历史/遗留风险,不进入 `presetStandard`。 |
| [`pitch-range`](https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-pitch-range) | × | REC | 不提供: CSS2 aural 历史/遗留风险,不进入 `presetStandard`。 |
| [`play-during`](https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-play-during) | × | REC | 不提供: CSS2 aural 历史/遗留风险,不进入 `presetStandard`。 |
| [`richness`](https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-richness) | × | REC | 不提供: CSS2 aural 历史/遗留风险,不进入 `presetStandard`。 |
| [`speak-header`](https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-speak-header) | × | REC | 不提供: CSS2 aural 历史/遗留风险,不进入 `presetStandard`。 |
| [`speak-numeral`](https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-speak-numeral) | × | REC | 不提供: CSS2 aural 历史/遗留风险,不进入 `presetStandard`。 |
| [`speak-punctuation`](https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-speak-punctuation) | × | REC | 不提供: CSS2 aural 历史/遗留风险,不进入 `presetStandard`。 |
| [`speech-rate`](https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-speech-rate) | × | REC | 不提供: CSS2 aural 历史/遗留风险,不进入 `presetStandard`。 |
| [`stress`](https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-stress) | × | REC | 不提供: CSS2 aural 历史/遗留风险,不进入 `presetStandard`。 |
| [`volume`](https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-volume) | × | REC | 不提供: CSS2 aural 历史/遗留风险,不进入 `presetStandard`。 |

### compositing-1 (3/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`background-blend-mode`](https://www.w3.org/TR/compositing-1/#propdef-background-blend-mode) | ✓ | CRD | `bg-blend-mode:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`isolation`](https://www.w3.org/TR/compositing-1/#propdef-isolation) | ✓ | CRD | `isolation:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`mix-blend-mode`](https://www.w3.org/TR/compositing-1/#propdef-mix-blend-mode) | ✓ | CRD | `mix-blend-mode:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |

### css-align-3 (7/7)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`align-content`](https://www.w3.org/TR/css-align-3/#propdef-align-content) | ✓ | WD | `align-content:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`align-items`](https://www.w3.org/TR/css-align-3/#propdef-align-items) | ✓ | WD | `align-items:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`justify-content`](https://www.w3.org/TR/css-align-3/#propdef-justify-content) | ✓ | WD | `justify-content:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`justify-items`](https://www.w3.org/TR/css-align-3/#propdef-justify-items) | ✓ | WD | `justify-items:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`place-content`](https://www.w3.org/TR/css-align-3/#propdef-place-content) | ✓ | WD | `place-content:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`place-items`](https://www.w3.org/TR/css-align-3/#propdef-place-items) | ✓ | WD | `place-items:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`place-self`](https://www.w3.org/TR/css-align-3/#propdef-place-self) | ✓ | WD | `place-self:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |

### css-anchor-position-1 (9/10)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`align-self`](https://www.w3.org/TR/css-anchor-position-1/#propdef-align-self) | ✓ | WD | `align-self:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |
| [`anchor-name`](https://www.w3.org/TR/css-anchor-position-1/#propdef-anchor-name) | ✓ | WD | `anchor-name:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |
| [`anchor-scope`](https://www.w3.org/TR/css-anchor-position-1/#propdef-anchor-scope) | ✓ | WD | `anchor-scope:`; Anchor Positioning 成组补齐,含 `none`/`all`/dashed-ident/任意列表/变量/全局关键字。 |
| [`justify-self`](https://www.w3.org/TR/css-anchor-position-1/#propdef-justify-self) | ✓ | WD | `justify-self:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |
| [`position-anchor`](https://www.w3.org/TR/css-anchor-position-1/#propdef-position-anchor) | ✓ | WD | `position-anchor:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |
| [`position-area`](https://www.w3.org/TR/css-anchor-position-1/#propdef-position-area) | ✓ | WD | `position-area:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |
| [`position-try`](https://www.w3.org/TR/css-anchor-position-1/#propdef-position-try) | × | WD | 不提供: shorthand 固定不新增;由 `position-try-fallbacks:` 和 `position-try-order:` 承接。 |
| [`position-try-fallbacks`](https://www.w3.org/TR/css-anchor-position-1/#propdef-position-try-fallbacks) | ✓ | WD | `position-try-fallbacks:`; 支持 try-tactic、position-area 单值、dashed-ident、任意列表、变量和全局关键字。 |
| [`position-try-order`](https://www.w3.org/TR/css-anchor-position-1/#propdef-position-try-order) | ✓ | WD | `position-try-order:`; 支持 `normal` / `most-*` 枚举、变量和全局关键字。 |
| [`position-visibility`](https://www.w3.org/TR/css-anchor-position-1/#propdef-position-visibility) | ✓ | WD | `position-vis:`; 映射 `position-visibility`,支持枚举、组合任意值、变量和全局关键字。 |

### css-animations-1 (8/8)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`animation`](https://www.w3.org/TR/css-animations-1/#propdef-animation) | ✓ | WD | `animation:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`animation-delay`](https://www.w3.org/TR/css-animations-1/#propdef-animation-delay) | ✓ | WD | `animation-delay:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`animation-direction`](https://www.w3.org/TR/css-animations-1/#propdef-animation-direction) | ✓ | WD | `animation-direction:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`animation-fill-mode`](https://www.w3.org/TR/css-animations-1/#propdef-animation-fill-mode) | ✓ | WD | `animation-fill:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`animation-iteration-count`](https://www.w3.org/TR/css-animations-1/#propdef-animation-iteration-count) | ✓ | WD | `animation-iteration:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`animation-name`](https://www.w3.org/TR/css-animations-1/#propdef-animation-name) | ✓ | WD | `animation-name:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`animation-play-state`](https://www.w3.org/TR/css-animations-1/#propdef-animation-play-state) | ✓ | WD | `animation-play:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`animation-timing-function`](https://www.w3.org/TR/css-animations-1/#propdef-animation-timing-function) | ✓ | WD | `animation-timing:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |

### css-animations-2 (3/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`animation-composition`](https://www.w3.org/TR/css-animations-2/#propdef-animation-composition) | ✓ | WD | `animation-composition:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`animation-duration`](https://www.w3.org/TR/css-animations-2/#propdef-animation-duration) | ✓ | WD | `animation-duration:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`animation-timeline`](https://www.w3.org/TR/css-animations-2/#propdef-animation-timeline) | ✓ | WD | `animation-timeline:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |

### css-backgrounds-4 (10/18)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`background`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background) | × | FPWD | 不提供: shorthand 固定不新增;由背景 longhand 项承接。 |
| [`background-attachment`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-attachment) | ✓ | FPWD | `bg-attachment:`; 建议保留: 背景 longhand 是 CSS 入门核心能力,与 Storybook 学习目标高度一致。 |
| [`background-clip`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-clip) | ✓ | FPWD | `bg-clip:`; 建议保留: 背景 longhand 是 CSS 入门核心能力,与 Storybook 学习目标高度一致。 |
| [`background-color`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-color) | ✓ | FPWD | `bg-color:`; 建议保留: 背景 longhand 是 CSS 入门核心能力,与 Storybook 学习目标高度一致。 |
| [`background-image`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-image) | ✓ | FPWD | `bg-image:`; 建议保留: 背景 longhand 是 CSS 入门核心能力,与 Storybook 学习目标高度一致。 |
| [`background-origin`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-origin) | ✓ | FPWD | `bg-origin:`; 建议保留: 背景 longhand 是 CSS 入门核心能力,与 Storybook 学习目标高度一致。 |
| [`background-position`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-position) | ✓ | FPWD | `bg-position:`; 建议保留: 背景 longhand 是 CSS 入门核心能力,与 Storybook 学习目标高度一致。 |
| [`background-position-block`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-position-block) | × | FPWD | 不提供: 逻辑轴背景位置仍偏实验;先用 `bg-position:` 教学和实现。 |
| [`background-position-inline`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-position-inline) | × | FPWD | 不提供: 逻辑轴背景位置仍偏实验;先用 `bg-position:` 教学和实现。 |
| [`background-position-x`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-position-x) | ✓ | FPWD | `bg-position-x:`; 物理水平轴 longhand,支持有限关键字、任意值、变量和全局关键字。 |
| [`background-position-y`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-position-y) | ✓ | FPWD | `bg-position-y:`; 物理垂直轴 longhand,支持有限关键字、任意值、变量和全局关键字。 |
| [`background-repeat`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-repeat) | ✓ | FPWD | `bg-repeat:`; 建议保留: 背景 longhand 是 CSS 入门核心能力,与 Storybook 学习目标高度一致。 |
| [`background-repeat-block`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-repeat-block) | × | FPWD | 不提供: 逻辑轴背景 repeat 证据不足;`bg-repeat:` 已覆盖可教学的 repeat 语义。 |
| [`background-repeat-inline`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-repeat-inline) | × | FPWD | 不提供: 逻辑轴背景 repeat 证据不足;`bg-repeat:` 已覆盖可教学的 repeat 语义。 |
| [`background-repeat-x`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-repeat-x) | × | FPWD | 不提供: 独立 longhand 仍实验;使用已支持的 `bg-repeat:x` / `bg-repeat:repeat-x`。 |
| [`background-repeat-y`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-repeat-y) | × | FPWD | 不提供: 独立 longhand 仍实验;使用已支持的 `bg-repeat:y` / `bg-repeat:repeat-y`。 |
| [`background-size`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-size) | ✓ | FPWD | `bg-size:`; 建议保留: 背景 longhand 是 CSS 入门核心能力,与 Storybook 学习目标高度一致。 |
| [`background-tbd`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-tbd) | × | FPWD | 不提供: W3C 草案占位项,不是稳定可教学 property。 |

### css-borders-4 (0/120)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`border`](https://www.w3.org/TR/css-borders-4/#propdef-border) | ✓ | WD | `border:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-block`](https://www.w3.org/TR/css-borders-4/#propdef-border-block) | ✓ | WD | `border-y:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-block-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-clip) | × | WD | 不提供: CSS Borders 4 partial borders 章节明确标为 Not Ready For Implementation,要求实现前联系 CSSWG;暂不发布公共语法。 |
| [`border-block-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-color) | ✓ | WD | `border-y-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-block-end`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-end) | ✓ | WD | `border-be:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-block-end-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-end-clip) | × | WD | 不提供: CSS Borders 4 partial borders 章节明确标为 Not Ready For Implementation,要求实现前联系 CSSWG;暂不发布公共语法。 |
| [`border-block-end-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-end-color) | ✓ | WD | `border-be-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-block-end-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-end-radius) | ✓ | WD | `border-block-end-radius:`; CSS Borders 4 侧边 radius 简写,直接输出真实 property,支持两角值、slash 语法、`$var` 和全局关键字;`rounded-be:` 保持角 longhand helper 语义。 |
| [`border-block-end-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-end-style) | ✓ | WD | `border-be-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-block-end-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-end-width) | ✓ | WD | `border-be-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-block-start`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-start) | ✓ | WD | `border-bs:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-block-start-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-start-clip) | × | WD | 不提供: CSS Borders 4 partial borders 章节明确标为 Not Ready For Implementation,要求实现前联系 CSSWG;暂不发布公共语法。 |
| [`border-block-start-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-start-color) | ✓ | WD | `border-bs-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-block-start-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-start-radius) | ✓ | WD | `border-block-start-radius:`; CSS Borders 4 侧边 radius 简写,直接输出真实 property,支持两角值、slash 语法、`$var` 和全局关键字;`rounded-bs:` 保持角 longhand helper 语义。 |
| [`border-block-start-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-start-style) | ✓ | WD | `border-bs-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-block-start-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-start-width) | ✓ | WD | `border-bs-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-block-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-style) | ✓ | WD | `border-y-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-block-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-width) | ✓ | WD | `border-y-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-bottom`](https://www.w3.org/TR/css-borders-4/#propdef-border-bottom) | ✓ | WD | `border-b:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-bottom-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-clip) | × | WD | 不提供: CSS Borders 4 partial borders 章节明确标为 Not Ready For Implementation,要求实现前联系 CSSWG;暂不发布公共语法。 |
| [`border-bottom-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-color) | ✓ | WD | `border-b-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-bottom-left-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-left-radius) | ✓ | WD | `rounded-bl:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-bottom-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-radius) | ✓ | WD | `border-bottom-radius:`; CSS Borders 4 侧边 radius 简写,直接输出真实 property,支持两角值、slash 语法、`$var` 和全局关键字;`rounded-b:` 保持角 longhand helper 语义。 |
| [`border-bottom-right-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-right-radius) | ✓ | WD | `rounded-br:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-bottom-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-style) | ✓ | WD | `border-b-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-bottom-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-width) | ✓ | WD | `border-b-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-clip) | × | WD | 不提供: CSS Borders 4 partial borders 章节明确标为 Not Ready For Implementation,要求实现前联系 CSSWG;暂不发布公共语法。 |
| [`border-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-color) | ✓ | WD | `border-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-end-end-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-end-end-radius) | ✓ | WD | `rounded-be-ie:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-end-start-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-end-start-radius) | ✓ | WD | `rounded-be-is:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-image`](https://www.w3.org/TR/css-borders-4/#propdef-border-image) | ✓ | WD | `border-image:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-image-outset`](https://www.w3.org/TR/css-borders-4/#propdef-border-image-outset) | ✓ | WD | `border-image-outset:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-image-repeat`](https://www.w3.org/TR/css-borders-4/#propdef-border-image-repeat) | ✓ | WD | `border-repeat:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-image-slice`](https://www.w3.org/TR/css-borders-4/#propdef-border-image-slice) | ✓ | WD | `border-image-slice:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-image-source`](https://www.w3.org/TR/css-borders-4/#propdef-border-image-source) | ✓ | WD | `border-image-source:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-image-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-image-width) | ✓ | WD | `border-image-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline) | ✓ | WD | `border-x:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-inline-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-clip) | × | WD | 不提供: CSS Borders 4 partial borders 章节明确标为 Not Ready For Implementation,要求实现前联系 CSSWG;暂不发布公共语法。 |
| [`border-inline-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-color) | ✓ | WD | `border-x-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline-end`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end) | ✓ | WD | `border-ie:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-inline-end-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end-clip) | × | WD | 不提供: CSS Borders 4 partial borders 章节明确标为 Not Ready For Implementation,要求实现前联系 CSSWG;暂不发布公共语法。 |
| [`border-inline-end-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end-color) | ✓ | WD | `border-ie-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline-end-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end-radius) | ✓ | WD | `border-inline-end-radius:`; CSS Borders 4 侧边 radius 简写,直接输出真实 property,支持两角值、slash 语法、`$var` 和全局关键字;`rounded-ie:` 保持角 longhand helper 语义。 |
| [`border-inline-end-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end-style) | ✓ | WD | `border-ie-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline-end-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end-width) | ✓ | WD | `border-ie-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline-start`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start) | ✓ | WD | `border-is:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-inline-start-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start-clip) | × | WD | 不提供: CSS Borders 4 partial borders 章节明确标为 Not Ready For Implementation,要求实现前联系 CSSWG;暂不发布公共语法。 |
| [`border-inline-start-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start-color) | ✓ | WD | `border-is-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline-start-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start-radius) | ✓ | WD | `border-inline-start-radius:`; CSS Borders 4 侧边 radius 简写,直接输出真实 property,支持两角值、slash 语法、`$var` 和全局关键字;`rounded-is:` 保持角 longhand helper 语义。 |
| [`border-inline-start-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start-style) | ✓ | WD | `border-is-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline-start-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start-width) | ✓ | WD | `border-is-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-style) | ✓ | WD | `border-x-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-width) | ✓ | WD | `border-x-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-left`](https://www.w3.org/TR/css-borders-4/#propdef-border-left) | ✓ | WD | `border-l:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-left-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-left-clip) | × | WD | 不提供: CSS Borders 4 partial borders 章节明确标为 Not Ready For Implementation,要求实现前联系 CSSWG;暂不发布公共语法。 |
| [`border-left-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-left-color) | ✓ | WD | `border-l-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-left-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-left-radius) | ✓ | WD | `border-left-radius:`; CSS Borders 4 侧边 radius 简写,直接输出真实 property,支持两角值、slash 语法、`$var` 和全局关键字;`rounded-l:` 保持角 longhand helper 语义。 |
| [`border-left-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-left-style) | ✓ | WD | `border-l-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-left-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-left-width) | ✓ | WD | `border-l-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-limit`](https://www.w3.org/TR/css-borders-4/#propdef-border-limit) | × | WD | 不提供: CSS Borders 4 partial borders 章节明确标为 Not Ready For Implementation,要求实现前联系 CSSWG;暂不发布公共语法。 |
| [`border-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-radius) | ✓ | WD | `rounded:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-right`](https://www.w3.org/TR/css-borders-4/#propdef-border-right) | ✓ | WD | `border-r:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-right-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-right-clip) | × | WD | 不提供: CSS Borders 4 partial borders 章节明确标为 Not Ready For Implementation,要求实现前联系 CSSWG;暂不发布公共语法。 |
| [`border-right-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-right-color) | ✓ | WD | `border-r-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-right-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-right-radius) | ✓ | WD | `border-right-radius:`; CSS Borders 4 侧边 radius 简写,直接输出真实 property,支持两角值、slash 语法、`$var` 和全局关键字;`rounded-r:` 保持角 longhand helper 语义。 |
| [`border-right-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-right-style) | ✓ | WD | `border-r-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-right-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-right-width) | ✓ | WD | `border-r-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-shape`](https://www.w3.org/TR/css-borders-4/#propdef-border-shape) | ✓ | WD | `border-shape:`; 直接输出 CSS Borders 4 border path property,支持 `none`、`[…]` basic-shape/双路径值、`$var` 和全局关键字;非 `none` 时按规范绘制时忽略 `border-radius`/`corner-shape`。 |
| [`border-start-end-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-start-end-radius) | ✓ | WD | `rounded-bs-ie:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-start-start-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-start-start-radius) | ✓ | WD | `rounded-bs-is:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-style) | ✓ | WD | `border-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-top`](https://www.w3.org/TR/css-borders-4/#propdef-border-top) | ✓ | WD | `border-t:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-top-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-top-clip) | × | WD | 不提供: CSS Borders 4 partial borders 章节明确标为 Not Ready For Implementation,要求实现前联系 CSSWG;暂不发布公共语法。 |
| [`border-top-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-top-color) | ✓ | WD | `border-t-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-top-left-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-top-left-radius) | ✓ | WD | `rounded-tl:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-top-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-top-radius) | ✓ | WD | `border-top-radius:`; CSS Borders 4 侧边 radius 简写,直接输出真实 property,支持两角值、slash 语法、`$var` 和全局关键字;`rounded-t:` 保持角 longhand helper 语义。 |
| [`border-top-right-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-top-right-radius) | ✓ | WD | `rounded-tr:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-top-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-top-style) | ✓ | WD | `border-t-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-top-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-top-width) | ✓ | WD | `border-t-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-width) | ✓ | WD | `border-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`box-shadow`](https://www.w3.org/TR/css-borders-4/#propdef-box-shadow) | ✓ | WD | `box-shadow:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`box-shadow-blur`](https://www.w3.org/TR/css-borders-4/#propdef-box-shadow-blur) | ✓ | WD | `box-shadow-blur:`; CSS Borders 4 shadow longhand,支持裸数字→px、任意逗号列表、`$var` 和 CSS-wide keywords;负的裸 blur 不输出。 |
| [`box-shadow-color`](https://www.w3.org/TR/css-borders-4/#propdef-box-shadow-color) | ✓ | WD | `box-shadow-color:`; 真实 CSS longhand,区别于 TeaCSS 组合层色变量 `shadow-color:`。 |
| [`box-shadow-offset`](https://www.w3.org/TR/css-borders-4/#propdef-box-shadow-offset) | ✓ | WD | `box-shadow-offset:`; 支持 `none`、裸数字→px、负 offset、任意逗号列表、`$var` 和 CSS-wide keywords。 |
| [`box-shadow-position`](https://www.w3.org/TR/css-borders-4/#propdef-box-shadow-position) | ✓ | WD | `box-shadow-position:`; 支持 `outset`/`inset`、任意逗号列表、`$var` 和 CSS-wide keywords。 |
| [`box-shadow-spread`](https://www.w3.org/TR/css-borders-4/#propdef-box-shadow-spread) | ✓ | WD | `box-shadow-spread:`; 支持裸数字→px、负 spread、任意逗号列表、`$var` 和 CSS-wide keywords。 |
| [`corner`](https://www.w3.org/TR/css-borders-4/#propdef-corner) | ✓ | WD | `corner:`; CSS Borders 4 radius+shape 总简写,支持 radius scale/`none`/`full`、shape 关键字、`superellipse()`、`[…]` 多值、`$var` 和全局关键字。 |
| [`corner-block-end`](https://www.w3.org/TR/css-borders-4/#propdef-corner-block-end) | ✓ | WD | `corner-block-end:`; 直接输出逻辑侧边 radius+shape 简写,支持两角/多值 `[…]`、shape 关键字、theme radius、`$var` 和全局关键字。 |
| [`corner-block-end-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-block-end-shape) | ✓ | WD | `corner-block-end-shape:`; 直接输出逻辑侧边 corner-shape 简写,支持 W3C shape 关键字、`superellipse()`、`[…]` 两值、`$var` 和全局关键字。 |
| [`corner-block-start`](https://www.w3.org/TR/css-borders-4/#propdef-corner-block-start) | ✓ | WD | `corner-block-start:`; 直接输出逻辑侧边 radius+shape 简写,支持两角/多值 `[…]`、shape 关键字、theme radius、`$var` 和全局关键字。 |
| [`corner-block-start-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-block-start-shape) | ✓ | WD | `corner-block-start-shape:`; 直接输出逻辑侧边 corner-shape 简写,支持 W3C shape 关键字、`superellipse()`、`[…]` 两值、`$var` 和全局关键字。 |
| [`corner-bottom`](https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom) | ✓ | WD | `corner-bottom:`; 直接输出物理侧边 radius+shape 简写,支持两角/多值 `[…]`、shape 关键字、theme radius、`$var` 和全局关键字。 |
| [`corner-bottom-left`](https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom-left) | ✓ | WD | `corner-bottom-left:`; 直接输出单角 radius+shape 简写,支持 theme radius、shape 关键字、`superellipse()`、`[…]` radius+shape、`$var` 和全局关键字。 |
| [`corner-bottom-left-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom-left-shape) | ✓ | WD | `corner-bottom-left-shape:`; 直接输出单角 corner-shape longhand,支持 W3C shape 关键字、`superellipse()`、`$var` 和全局关键字。 |
| [`corner-bottom-right`](https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom-right) | ✓ | WD | `corner-bottom-right:`; 直接输出单角 radius+shape 简写,支持 theme radius、shape 关键字、`superellipse()`、`[…]` radius+shape、`$var` 和全局关键字。 |
| [`corner-bottom-right-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom-right-shape) | ✓ | WD | `corner-bottom-right-shape:`; 直接输出单角 corner-shape longhand,支持 W3C shape 关键字、`superellipse()`、`$var` 和全局关键字。 |
| [`corner-bottom-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom-shape) | ✓ | WD | `corner-bottom-shape:`; 直接输出物理侧边 corner-shape 简写,支持 W3C shape 关键字、`superellipse()`、`[…]` 两值、`$var` 和全局关键字。 |
| [`corner-end-end`](https://www.w3.org/TR/css-borders-4/#propdef-corner-end-end) | ✓ | WD | `corner-end-end:`; 直接输出逻辑单角 radius+shape 简写,支持 theme radius、shape 关键字、`superellipse()`、`[…]` radius+shape、`$var` 和全局关键字。 |
| [`corner-end-end-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-end-end-shape) | ✓ | WD | `corner-end-end-shape:`; 直接输出逻辑单角 corner-shape longhand,支持 W3C shape 关键字、`superellipse()`、`$var` 和全局关键字。 |
| [`corner-end-start`](https://www.w3.org/TR/css-borders-4/#propdef-corner-end-start) | ✓ | WD | `corner-end-start:`; 直接输出逻辑单角 radius+shape 简写,支持 theme radius、shape 关键字、`superellipse()`、`[…]` radius+shape、`$var` 和全局关键字。 |
| [`corner-end-start-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-end-start-shape) | ✓ | WD | `corner-end-start-shape:`; 直接输出逻辑单角 corner-shape longhand,支持 W3C shape 关键字、`superellipse()`、`$var` 和全局关键字。 |
| [`corner-inline-end`](https://www.w3.org/TR/css-borders-4/#propdef-corner-inline-end) | ✓ | WD | `corner-inline-end:`; 直接输出逻辑侧边 radius+shape 简写,支持两角/多值 `[…]`、shape 关键字、theme radius、`$var` 和全局关键字。 |
| [`corner-inline-end-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-inline-end-shape) | ✓ | WD | `corner-inline-end-shape:`; 直接输出逻辑侧边 corner-shape 简写,支持 W3C shape 关键字、`superellipse()`、`[…]` 两值、`$var` 和全局关键字。 |
| [`corner-inline-start`](https://www.w3.org/TR/css-borders-4/#propdef-corner-inline-start) | ✓ | WD | `corner-inline-start:`; 直接输出逻辑侧边 radius+shape 简写,支持两角/多值 `[…]`、shape 关键字、theme radius、`$var` 和全局关键字。 |
| [`corner-inline-start-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-inline-start-shape) | ✓ | WD | `corner-inline-start-shape:`; 直接输出逻辑侧边 corner-shape 简写,支持 W3C shape 关键字、`superellipse()`、`[…]` 两值、`$var` 和全局关键字。 |
| [`corner-left`](https://www.w3.org/TR/css-borders-4/#propdef-corner-left) | ✓ | WD | `corner-left:`; 直接输出物理侧边 radius+shape 简写,支持两角/多值 `[…]`、shape 关键字、theme radius、`$var` 和全局关键字。 |
| [`corner-left-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-left-shape) | ✓ | WD | `corner-left-shape:`; 直接输出物理侧边 corner-shape 简写,支持 W3C shape 关键字、`superellipse()`、`[…]` 两值、`$var` 和全局关键字。 |
| [`corner-right`](https://www.w3.org/TR/css-borders-4/#propdef-corner-right) | ✓ | WD | `corner-right:`; 直接输出物理侧边 radius+shape 简写,支持两角/多值 `[…]`、shape 关键字、theme radius、`$var` 和全局关键字。 |
| [`corner-right-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-right-shape) | ✓ | WD | `corner-right-shape:`; 直接输出物理侧边 corner-shape 简写,支持 W3C shape 关键字、`superellipse()`、`[…]` 两值、`$var` 和全局关键字。 |
| [`corner-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-shape) | ✓ | WD | `corner-shape:`; CSS Borders 4 总 corner-shape 简写,支持 `round`/`scoop`/`bevel`/`notch`/`square`/`squircle`、`superellipse()`、`[…]` 多值、`$var` 和全局关键字。 |
| [`corner-start-end`](https://www.w3.org/TR/css-borders-4/#propdef-corner-start-end) | ✓ | WD | `corner-start-end:`; 直接输出逻辑单角 radius+shape 简写,支持 theme radius、shape 关键字、`superellipse()`、`[…]` radius+shape、`$var` 和全局关键字。 |
| [`corner-start-end-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-start-end-shape) | ✓ | WD | `corner-start-end-shape:`; 直接输出逻辑单角 corner-shape longhand,支持 W3C shape 关键字、`superellipse()`、`$var` 和全局关键字。 |
| [`corner-start-start`](https://www.w3.org/TR/css-borders-4/#propdef-corner-start-start) | ✓ | WD | `corner-start-start:`; 直接输出逻辑单角 radius+shape 简写,支持 theme radius、shape 关键字、`superellipse()`、`[…]` radius+shape、`$var` 和全局关键字。 |
| [`corner-start-start-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-start-start-shape) | ✓ | WD | `corner-start-start-shape:`; 直接输出逻辑单角 corner-shape longhand,支持 W3C shape 关键字、`superellipse()`、`$var` 和全局关键字。 |
| [`corner-top`](https://www.w3.org/TR/css-borders-4/#propdef-corner-top) | ✓ | WD | `corner-top:`; 直接输出物理侧边 radius+shape 简写,支持两角/多值 `[…]`、shape 关键字、theme radius、`$var` 和全局关键字。 |
| [`corner-top-left`](https://www.w3.org/TR/css-borders-4/#propdef-corner-top-left) | ✓ | WD | `corner-top-left:`; 直接输出单角 radius+shape 简写,支持 theme radius、shape 关键字、`superellipse()`、`[…]` radius+shape、`$var` 和全局关键字。 |
| [`corner-top-left-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-top-left-shape) | ✓ | WD | `corner-top-left-shape:`; 直接输出单角 corner-shape longhand,支持 W3C shape 关键字、`superellipse()`、`$var` 和全局关键字。 |
| [`corner-top-right`](https://www.w3.org/TR/css-borders-4/#propdef-corner-top-right) | ✓ | WD | `corner-top-right:`; 直接输出单角 radius+shape 简写,支持 theme radius、shape 关键字、`superellipse()`、`[…]` radius+shape、`$var` 和全局关键字。 |
| [`corner-top-right-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-top-right-shape) | ✓ | WD | `corner-top-right-shape:`; 直接输出单角 corner-shape longhand,支持 W3C shape 关键字、`superellipse()`、`$var` 和全局关键字。 |
| [`corner-top-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-top-shape) | ✓ | WD | `corner-top-shape:`; 直接输出物理侧边 corner-shape 简写,支持 W3C shape 关键字、`superellipse()`、`[…]` 两值、`$var` 和全局关键字。 |

### css-box-4 (11/11)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`margin`](https://www.w3.org/TR/css-box-4/#propdef-margin) | ✓ | WD | `m:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`margin-bottom`](https://www.w3.org/TR/css-box-4/#propdef-margin-bottom) | ✓ | WD | `mb:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`margin-left`](https://www.w3.org/TR/css-box-4/#propdef-margin-left) | ✓ | WD | `ml:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`margin-right`](https://www.w3.org/TR/css-box-4/#propdef-margin-right) | ✓ | WD | `mr:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`margin-top`](https://www.w3.org/TR/css-box-4/#propdef-margin-top) | ✓ | WD | `mt:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`margin-trim`](https://www.w3.org/TR/css-box-4/#propdef-margin-trim) | ✓ | WD | `margin-trim:`; 建议保留: Margin trimming 是布局边界常见需求,与 spacing 和版面教学关联高。 |
| [`padding`](https://www.w3.org/TR/css-box-4/#propdef-padding) | ✓ | WD | `p:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`padding-bottom`](https://www.w3.org/TR/css-box-4/#propdef-padding-bottom) | ✓ | WD | `pb:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`padding-left`](https://www.w3.org/TR/css-box-4/#propdef-padding-left) | ✓ | WD | `pl:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`padding-right`](https://www.w3.org/TR/css-box-4/#propdef-padding-right) | ✓ | WD | `pr:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`padding-top`](https://www.w3.org/TR/css-box-4/#propdef-padding-top) | ✓ | WD | `pt:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |

### css-break-4 (6/7)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`box-decoration-break`](https://www.w3.org/TR/css-break-4/#propdef-box-decoration-break) | ✓ | FPWD | `box-decoration:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`break-after`](https://www.w3.org/TR/css-break-4/#propdef-break-after) | ✓ | FPWD | `break-after:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`break-before`](https://www.w3.org/TR/css-break-4/#propdef-break-before) | ✓ | FPWD | `break-before:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`break-inside`](https://www.w3.org/TR/css-break-4/#propdef-break-inside) | ✓ | FPWD | `break-inside:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`margin-break`](https://www.w3.org/TR/css-break-4/#propdef-margin-break) | × | FPWD | 不提供: 分页边距控制实现证据弱,新手教学价值低。 |
| [`orphans`](https://www.w3.org/TR/css-break-4/#propdef-orphans) | ✓ | FPWD | `orphans:`; 建议保留: 排版/分页概念稳定,值模型简单,适合与 `widows` 成对教学。 |
| [`widows`](https://www.w3.org/TR/css-break-4/#propdef-widows) | ✓ | FPWD | `widows:`; 建议保留: 排版/分页概念稳定,值模型简单,适合与 `orphans` 成对教学。 |

### css-cascade-5 (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`all`](https://www.w3.org/TR/css-cascade-5/#propdef-all) | ✓ | CR | `all:`; 建议保留: `all` 能教学 cascade 重置和全局关键字,适合补一个显式规则。 |

### css-color-4 (2/2)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`color`](https://www.w3.org/TR/css-color-4/#propdef-color) | ✓ | CRD | `text-color:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`opacity`](https://www.w3.org/TR/css-color-4/#propdef-opacity) | ✓ | CRD | `opacity:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |

### css-color-adjust-1 (3/4)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`color-adjust`](https://www.w3.org/TR/css-color-adjust-1/#propdef-color-adjust) | × | CR | 不提供: 历史别名;使用 `print-color-adjust:`、`forced-color-adjust:`、`color-scheme:`。 |
| [`color-scheme`](https://www.w3.org/TR/css-color-adjust-1/#propdef-color-scheme) | ✓ | CR | `color-scheme:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`forced-color-adjust`](https://www.w3.org/TR/css-color-adjust-1/#propdef-forced-color-adjust) | ✓ | CR | `forced-color-adjust:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`print-color-adjust`](https://www.w3.org/TR/css-color-adjust-1/#propdef-print-color-adjust) | ✓ | CR | `print-color-adjust:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |

### css-color-hdr-1 (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`dynamic-range-limit`](https://www.w3.org/TR/css-color-hdr-1/#propdef-dynamic-range-limit) | ✓ | WD | `dynamic-range-limit:`; 建议保留: HDR 色彩控制属于新显示能力,覆盖 `standard`/`no-limit`/`constrained` 和 bracketed `dynamic-range-limit-mix()`。 |

### css-conditional-5 (2/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`container`](https://www.w3.org/TR/css-conditional-5/#propdef-container) | × | WD | 不提供: shorthand 固定不新增;由 `container-name` 和 `container-type` 承接。 |
| [`container-name`](https://www.w3.org/TR/css-conditional-5/#propdef-container-name) | ✓ | WD | `container-name:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |
| [`container-type`](https://www.w3.org/TR/css-conditional-5/#propdef-container-type) | ✓ | WD | `container-type:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |

### css-contain-1 (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`contain`](https://www.w3.org/TR/css-contain-1/#propdef-contain) | ✓ | REC | `contain:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |

### css-contain-2 (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`content-visibility`](https://www.w3.org/TR/css-contain-2/#propdef-content-visibility) | ✓ | WD | `content-vis:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |

### css-content-3 (6/6)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`bookmark-label`](https://www.w3.org/TR/css-content-3/#propdef-bookmark-label) | ✓ | WD | `bookmark-label:`; Generated Content / paged media 书签标签 longhand,支持 content-list 任意值、变量和全局关键字。 |
| [`bookmark-level`](https://www.w3.org/TR/css-content-3/#propdef-bookmark-level) | ✓ | WD | `bookmark-level:`; Generated Content / paged media 书签层级 longhand,支持 `none`、正整数、变量和全局关键字。 |
| [`bookmark-state`](https://www.w3.org/TR/css-content-3/#propdef-bookmark-state) | ✓ | WD | `bookmark-state:`; Generated Content / paged media 书签展开状态 longhand,支持 `open`/`closed`、变量和全局关键字。 |
| [`content`](https://www.w3.org/TR/css-content-3/#propdef-content) | ✓ | WD | `content:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`quotes`](https://www.w3.org/TR/css-content-3/#propdef-quotes) | ✓ | WD | `quotes:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`string-set`](https://www.w3.org/TR/css-content-3/#propdef-string-set) | ✓ | WD | `string-set:`; Generated Content named strings,支持 `none`、bracketed content-list、变量和全局关键字。 |

### css-display-3 (3/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`display`](https://www.w3.org/TR/css-display-3/#propdef-display) | ✓ | CRD | `display:`; 建议保留: 已提供且属于 CRD 覆盖项,当前没有删除收益高于迁移成本的证据。 |
| [`order`](https://www.w3.org/TR/css-display-3/#propdef-order) | ✓ | CRD | `order:`; 建议保留: 已提供且属于 CRD 覆盖项,当前没有删除收益高于迁移成本的证据。 |
| [`visibility`](https://www.w3.org/TR/css-display-3/#propdef-visibility) | ✓ | CRD | `vis:`; 建议保留: 已提供且属于 CRD 覆盖项,当前没有删除收益高于迁移成本的证据。 |

### css-display-4 (2/2)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`reading-flow`](https://www.w3.org/TR/css-display-4/#propdef-reading-flow) | ✓ | WD | `reading-flow:`; 建议保留: reading order 属性服务无障碍阅读顺序,与 display/layout 教学相关。 |
| [`reading-order`](https://www.w3.org/TR/css-display-4/#propdef-reading-order) | ✓ | WD | `reading-order:`; 建议保留: reading order 属性服务无障碍阅读顺序,与 display/layout 教学相关。 |

### css-flexbox-1 (6/7)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`flex`](https://www.w3.org/TR/css-flexbox-1/#propdef-flex) | ✓ | CRD | `flex:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`flex-basis`](https://www.w3.org/TR/css-flexbox-1/#propdef-flex-basis) | ✓ | CRD | `flex-basis:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`flex-direction`](https://www.w3.org/TR/css-flexbox-1/#propdef-flex-direction) | ✓ | CRD | `flex-direction:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`flex-flow`](https://www.w3.org/TR/css-flexbox-1/#propdef-flex-flow) | × | CRD | 不提供: shorthand 固定不新增;由 `flex-direction` 和 `flex-wrap` 承接。 |
| [`flex-grow`](https://www.w3.org/TR/css-flexbox-1/#propdef-flex-grow) | ✓ | CRD | `flex-grow:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`flex-shrink`](https://www.w3.org/TR/css-flexbox-1/#propdef-flex-shrink) | ✓ | CRD | `flex-shrink:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`flex-wrap`](https://www.w3.org/TR/css-flexbox-1/#propdef-flex-wrap) | ✓ | CRD | `flex-wrap:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |

### css-fonts-3 (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`font-stretch`](https://www.w3.org/TR/css-fonts-3/#propdef-font-stretch) | ✓ | REC | `font-stretch:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |

### css-fonts-4 (23/26)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`font`](https://www.w3.org/TR/css-fonts-4/#propdef-font) | × | WD | 不提供: shorthand 固定不新增;由字体 longhand 项承接或单独评审。 |
| [`font-family`](https://www.w3.org/TR/css-fonts-4/#propdef-font-family) | ✓ | WD | `font-family:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-feature-settings`](https://www.w3.org/TR/css-fonts-4/#propdef-font-feature-settings) | ✓ | WD | `font-feature:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-kerning`](https://www.w3.org/TR/css-fonts-4/#propdef-font-kerning) | ✓ | WD | `font-kerning:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-language-override`](https://www.w3.org/TR/css-fonts-4/#propdef-font-language-override) | ✓ | WD | `font-language-override:`; 建议保留: 字体渲染与可变字体相关 longhand,与现有 font 规则成组补齐。 |
| [`font-optical-sizing`](https://www.w3.org/TR/css-fonts-4/#propdef-font-optical-sizing) | ✓ | WD | `font-optical-sizing:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-palette`](https://www.w3.org/TR/css-fonts-4/#propdef-font-palette) | ✓ | WD | `font-palette:`; 建议保留: 字体渲染与可变字体相关 longhand,与现有 font 规则成组补齐。 |
| [`font-size`](https://www.w3.org/TR/css-fonts-4/#propdef-font-size) | ✓ | WD | `font-size:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-size-adjust`](https://www.w3.org/TR/css-fonts-4/#propdef-font-size-adjust) | ✓ | WD | `font-size-adjust:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-style`](https://www.w3.org/TR/css-fonts-4/#propdef-font-style) | ✓ | WD | `font-style:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-synthesis`](https://www.w3.org/TR/css-fonts-4/#propdef-font-synthesis) | × | WD | 不提供: W3C 明确定义为 shorthand,按固定决策不新增并建议后续从 `presetStandard` 移除;由 `font-synthesis-weight:`、`font-synthesis-style:`、`font-synthesis-small-caps:`、`font-synthesis-position:` 承接。 |
| [`font-synthesis-position`](https://www.w3.org/TR/css-fonts-4/#propdef-font-synthesis-position) | ✓ | WD | `font-synthesis-position:`; 建议保留: 字体渲染与可变字体相关 longhand,与现有 font 规则成组补齐。 |
| [`font-synthesis-small-caps`](https://www.w3.org/TR/css-fonts-4/#propdef-font-synthesis-small-caps) | ✓ | WD | `font-synthesis-small-caps:`; 建议保留: 字体渲染与可变字体相关 longhand,与现有 font 规则成组补齐。 |
| [`font-synthesis-style`](https://www.w3.org/TR/css-fonts-4/#propdef-font-synthesis-style) | ✓ | WD | `font-synthesis-style:`; 建议保留: 字体渲染与可变字体相关 longhand,与现有 font 规则成组补齐。 |
| [`font-synthesis-weight`](https://www.w3.org/TR/css-fonts-4/#propdef-font-synthesis-weight) | ✓ | WD | `font-synthesis-weight:`; 建议保留: 字体渲染与可变字体相关 longhand,与现有 font 规则成组补齐。 |
| [`font-variant`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variant) | × | WD | 不提供: shorthand 固定不新增;由 `font-variant-*` longhand 项承接或单独评审。 |
| [`font-variant-alternates`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-alternates) | ✓ | WD | `font-variant-alternates:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-variant-caps`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-caps) | ✓ | WD | `font-variant-caps:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-variant-east-asian`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-east-asian) | ✓ | WD | `font-variant-east-asian:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-variant-emoji`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-emoji) | ✓ | WD | `font-variant-emoji:`; 建议保留: 字体渲染与可变字体相关 longhand,与现有 font 规则成组补齐。 |
| [`font-variant-ligatures`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-ligatures) | ✓ | WD | `font-variant-ligatures:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-variant-numeric`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-numeric) | ✓ | WD | `font-variant-numeric:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-variant-position`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-position) | ✓ | WD | `font-variant-position:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-variation-settings`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variation-settings) | ✓ | WD | `font-variation:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-weight`](https://www.w3.org/TR/css-fonts-4/#propdef-font-weight) | ✓ | WD | `font-weight:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-width`](https://www.w3.org/TR/css-fonts-4/#propdef-font-width) | ✓ | WD | `font-width:`; 建议保留: 字体渲染与可变字体相关 longhand,与现有 font 规则成组补齐。 |

### css-forms-1 (1/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`field-sizing`](https://drafts.csswg.org/css-forms-1/#propdef-field-sizing) | ✓ | ED | `field-sizing:`; 建议保留: 虽为 ED,但表单自适应尺寸教学清晰且规则低成本。 |
| [`input-security`](https://drafts.csswg.org/css-forms-1/#propdef-input-security) | × | ED | 不提供: 标准名仍在编辑草案,实际生态主要是非标准 `-webkit-text-security`。 |
| [`slider-orientation`](https://www.w3.org/TR/css-forms-1/#propdef-slider-orientation) | × | FPWD | 不提供: 表单控件专项属性,实现与教学证据不足。 |

### css-gaps-1 (22/45)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`column-gap`](https://www.w3.org/TR/css-gaps-1/#propdef-column-gap) | ✓ | WD | `gap-x:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |
| [`column-rule`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule) | × | WD | 不提供: shorthand 固定不新增;由 `column-rule-*` longhand 项单独评审。 |
| [`column-rule-break`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-break) | ✓ | WD | `column-rule-break:`; CSS Gaps decoration break longhand,支持 `normal`/`none`/`intersection`、变量和全局关键字。 |
| [`column-rule-color`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-color) | ✓ | WD | `column-rule-color:`; column-direction gap decoration color list,复用 color grammar,复杂 list/repeat 用 `[…]`。 |
| [`column-rule-inset`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset) | × | WD | 不提供: W3C shorthand;由 endpoint longhand `column-rule-inset-(cap|junction)-(start|end):` 表达。 |
| [`column-rule-inset-cap`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-cap) | × | WD | 不提供: W3C shorthand,展开到 `column-rule-inset-cap-start`/`column-rule-inset-cap-end`。 |
| [`column-rule-inset-cap-end`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-cap-end) | ✓ | WD | `column-rule-inset-cap-end:`; column gap decoration cap endpoint longhand,支持 spacing、length/percentage、`overlap-join`、变量和全局关键字。 |
| [`column-rule-inset-cap-start`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-cap-start) | ✓ | WD | `column-rule-inset-cap-start:`; column gap decoration cap endpoint longhand,支持 spacing、length/percentage、`overlap-join`、变量和全局关键字。 |
| [`column-rule-inset-end`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-end) | × | WD | 不提供: W3C shorthand,展开到 cap/junction 的 `*-end` endpoint longhand。 |
| [`column-rule-inset-junction`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-junction) | × | WD | 不提供: W3C shorthand,展开到 `column-rule-inset-junction-start`/`column-rule-inset-junction-end`。 |
| [`column-rule-inset-junction-end`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-junction-end) | ✓ | WD | `column-rule-inset-junction-end:`; column gap decoration junction endpoint longhand,支持 spacing、length/percentage、`overlap-join`、变量和全局关键字。 |
| [`column-rule-inset-junction-start`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-junction-start) | ✓ | WD | `column-rule-inset-junction-start:`; column gap decoration junction endpoint longhand,支持 spacing、length/percentage、`overlap-join`、变量和全局关键字。 |
| [`column-rule-inset-start`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-start) | × | WD | 不提供: W3C shorthand,展开到 cap/junction 的 `*-start` endpoint longhand。 |
| [`column-rule-style`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-style) | ✓ | WD | `column-rule-style:`; column-direction gap decoration style list,支持 border-style 关键字、变量、全局和 `[…]` list/repeat。 |
| [`column-rule-visibility-items`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-visibility-items) | ✓ | WD | `column-rule-visibility-items:`; item-based column decoration visibility longhand,支持 `all`/`around`/`between`/`normal`、变量和全局关键字。 |
| [`column-rule-width`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-width) | ✓ | WD | `column-rule-width:`; column-direction gap decoration width list,支持 `thin`/`medium`/`thick`、px 数值、变量、全局和 `[…]` list/repeat。 |
| [`gap`](https://www.w3.org/TR/css-gaps-1/#propdef-gap) | ✓ | WD | `gap:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`row-gap`](https://www.w3.org/TR/css-gaps-1/#propdef-row-gap) | ✓ | WD | `gap-y:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |
| [`row-rule`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule) | × | WD | 不提供: shorthand 固定不新增;由 `row-rule-*` longhand 项单独评审。 |
| [`row-rule-break`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-break) | ✓ | WD | `row-rule-break:`; CSS Gaps decoration break longhand,支持 `normal`/`none`/`intersection`、变量和全局关键字。 |
| [`row-rule-color`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-color) | ✓ | WD | `row-rule-color:`; row-direction gap decoration color list,复用 color grammar,复杂 list/repeat 用 `[…]`。 |
| [`row-rule-inset`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset) | × | WD | 不提供: W3C shorthand;由 endpoint longhand `row-rule-inset-(cap|junction)-(start|end):` 表达。 |
| [`row-rule-inset-cap`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-cap) | × | WD | 不提供: W3C shorthand,展开到 `row-rule-inset-cap-start`/`row-rule-inset-cap-end`。 |
| [`row-rule-inset-cap-end`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-cap-end) | ✓ | WD | `row-rule-inset-cap-end:`; row gap decoration cap endpoint longhand,支持 spacing、length/percentage、`overlap-join`、变量和全局关键字。 |
| [`row-rule-inset-cap-start`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-cap-start) | ✓ | WD | `row-rule-inset-cap-start:`; row gap decoration cap endpoint longhand,支持 spacing、length/percentage、`overlap-join`、变量和全局关键字。 |
| [`row-rule-inset-end`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-end) | × | WD | 不提供: W3C shorthand,展开到 cap/junction 的 `*-end` endpoint longhand。 |
| [`row-rule-inset-junction`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-junction) | × | WD | 不提供: W3C shorthand,展开到 `row-rule-inset-junction-start`/`row-rule-inset-junction-end`。 |
| [`row-rule-inset-junction-end`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-junction-end) | ✓ | WD | `row-rule-inset-junction-end:`; row gap decoration junction endpoint longhand,支持 spacing、length/percentage、`overlap-join`、变量和全局关键字。 |
| [`row-rule-inset-junction-start`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-junction-start) | ✓ | WD | `row-rule-inset-junction-start:`; row gap decoration junction endpoint longhand,支持 spacing、length/percentage、`overlap-join`、变量和全局关键字。 |
| [`row-rule-inset-start`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-start) | × | WD | 不提供: W3C shorthand,展开到 cap/junction 的 `*-start` endpoint longhand。 |
| [`row-rule-style`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-style) | ✓ | WD | `row-rule-style:`; row-direction gap decoration style list,支持 border-style 关键字、变量、全局和 `[…]` list/repeat。 |
| [`row-rule-visibility-items`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-visibility-items) | ✓ | WD | `row-rule-visibility-items:`; item-based row decoration visibility longhand,支持 `all`/`around`/`between`/`normal`、变量和全局关键字。 |
| [`row-rule-width`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-width) | ✓ | WD | `row-rule-width:`; row-direction gap decoration width list,支持 `thin`/`medium`/`thick`、px 数值、变量、全局和 `[…]` list/repeat。 |
| [`rule`](https://www.w3.org/TR/css-gaps-1/#propdef-rule) | × | WD | 不提供: shorthand 固定不新增;由 `rule-*` longhand 项单独评审。 |
| [`rule-break`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-break) | × | WD | 不提供: W3C shorthand,展开到 `column-rule-break` 和 `row-rule-break`。 |
| [`rule-color`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-color) | × | WD | 不提供: W3C shorthand,展开到 `column-rule-color` 和 `row-rule-color`。 |
| [`rule-inset`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-inset) | × | WD | 不提供: W3C shorthand,展开到 column/row rule inset shorthands及其 endpoint longhand。 |
| [`rule-inset-cap`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-inset-cap) | × | WD | 不提供: W3C shorthand,展开到 column/row cap inset shorthands。 |
| [`rule-inset-end`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-inset-end) | × | WD | 不提供: W3C shorthand,展开到 column/row `*-end` endpoint longhand。 |
| [`rule-inset-junction`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-inset-junction) | × | WD | 不提供: W3C shorthand,展开到 column/row junction inset shorthands。 |
| [`rule-inset-start`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-inset-start) | × | WD | 不提供: W3C shorthand,展开到 column/row `*-start` endpoint longhand。 |
| [`rule-overlap`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-overlap) | ✓ | WD | `rule-overlap:`; gap decoration intersection paint order longhand,支持 `row-over-column`/`column-over-row`、变量和全局关键字。 |
| [`rule-style`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-style) | × | WD | 不提供: W3C shorthand,展开到 `column-rule-style` 和 `row-rule-style`。 |
| [`rule-visibility-items`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-visibility-items) | × | WD | 不提供: W3C shorthand,展开到 `column-rule-visibility-items` 和 `row-rule-visibility-items`。 |
| [`rule-width`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-width) | × | WD | 不提供: W3C shorthand,展开到 `column-rule-width` 和 `row-rule-width`。 |

### css-gcpm-3 (3/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`footnote-display`](https://www.w3.org/TR/css-gcpm-3/#propdef-footnote-display) | ✓ | WD | `footnote-display:`; GCPM footnote 布局 longhand,支持 `block`/`inline`/`compact`、变量和全局关键字。 |
| [`footnote-policy`](https://www.w3.org/TR/css-gcpm-3/#propdef-footnote-policy) | ✓ | WD | `footnote-policy:`; GCPM footnote keep policy,支持 `auto`/`line`/`block`、变量和全局关键字。 |
| [`running`](https://www.w3.org/TR/css-gcpm-3/#propdef-running) | ✓ | WD | `running:`; GCPM running element 来源名,支持 `none`、custom-ident、变量和全局关键字。 |

### css-grid-2 (13/15)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`grid`](https://www.w3.org/TR/css-grid-2/#propdef-grid) | × | CRD | 不提供: shorthand 固定不新增;由 grid placement/template longhand 项承接。 |
| [`grid-area`](https://www.w3.org/TR/css-grid-2/#propdef-grid-area) | ✓ | CRD | `grid-area:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`grid-auto-columns`](https://www.w3.org/TR/css-grid-2/#propdef-grid-auto-columns) | ✓ | CRD | `grid-auto-columns:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`grid-auto-flow`](https://www.w3.org/TR/css-grid-2/#propdef-grid-auto-flow) | ✓ | CRD | `grid-auto-flow:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`grid-auto-rows`](https://www.w3.org/TR/css-grid-2/#propdef-grid-auto-rows) | ✓ | CRD | `grid-auto-rows:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`grid-column`](https://www.w3.org/TR/css-grid-2/#propdef-grid-column) | ✓ | CRD | `grid-column:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`grid-column-end`](https://www.w3.org/TR/css-grid-2/#propdef-grid-column-end) | ✓ | CRD | `grid-column-end:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`grid-column-start`](https://www.w3.org/TR/css-grid-2/#propdef-grid-column-start) | ✓ | CRD | `grid-column-start:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`grid-row`](https://www.w3.org/TR/css-grid-2/#propdef-grid-row) | ✓ | CRD | `grid-row:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`grid-row-end`](https://www.w3.org/TR/css-grid-2/#propdef-grid-row-end) | ✓ | CRD | `grid-row-end:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`grid-row-start`](https://www.w3.org/TR/css-grid-2/#propdef-grid-row-start) | ✓ | CRD | `grid-row-start:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`grid-template`](https://www.w3.org/TR/css-grid-2/#propdef-grid-template) | × | CRD | 不提供: shorthand 固定不新增;由 `grid-template-areas`、`grid-template-columns`、`grid-template-rows` 承接。 |
| [`grid-template-areas`](https://www.w3.org/TR/css-grid-2/#propdef-grid-template-areas) | ✓ | CRD | `grid-template-areas:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`grid-template-columns`](https://www.w3.org/TR/css-grid-2/#propdef-grid-template-columns) | ✓ | CRD | `grid-columns:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |
| [`grid-template-rows`](https://www.w3.org/TR/css-grid-2/#propdef-grid-template-rows) | ✓ | CRD | `grid-rows:`; 建议保留: 现代布局核心属性,应作为 `presetStandard` 基础覆盖。 |

### css-grid-3 (6/7)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`flow-tolerance`](https://www.w3.org/TR/css-grid-3/#propdef-flow-tolerance) | ✓ | WD | `flow-tolerance:`; 支持 `normal`、`infinite`、长度/百分比任意值、变量和全局关键字。 |
| [`item-cross`](https://www.w3.org/TR/css-grid-3/#propdef-item-cross) | ✓ | WD | `item-cross:`; 与 `item-wrap:` 同一草案语法,支持 wrapping/cross-axis 关键词、组合任意值、变量和全局关键字;合并时与 `item-wrap:` 互斥。 |
| [`item-direction`](https://www.w3.org/TR/css-grid-3/#propdef-item-direction) | ✓ | WD | `item-direction:`; flow-oriented 草案名称,支持 `auto`、row/column/reverse 关键词、变量和全局关键字;合并时与 `item-track:` 互斥。 |
| [`item-flow`](https://www.w3.org/TR/css-grid-3/#propdef-item-flow) | × | WD | 不提供: W3C shorthand 固定不新增;由 `item-direction:`/`item-track:`、`item-wrap:`/`item-cross:`、`item-pack:` 和 `flow-tolerance:` 承接。 |
| [`item-pack`](https://www.w3.org/TR/css-grid-3/#propdef-item-pack) | ✓ | WD | `item-pack:`; 支持 `normal`、`dense`、`balance`、`dense-balance`(映射 `dense balance`)、任意组合值、变量和全局关键字。 |
| [`item-track`](https://www.w3.org/TR/css-grid-3/#propdef-item-track) | ✓ | WD | `item-track:`; track-oriented 草案名称,支持与 `item-direction:` 相同的轴关键词、变量和全局关键字;合并时与 `item-direction:` 互斥。 |
| [`item-wrap`](https://www.w3.org/TR/css-grid-3/#propdef-item-wrap) | ✓ | WD | `item-wrap:`; 支持 `auto`、`nowrap`、`wrap`、`normal`、`reverse`、`wrap-reverse`、组合任意值、变量和全局关键字;合并时与 `item-cross:` 互斥。 |

### css-image-animation-1 (0/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`image-animation`](https://www.w3.org/TR/css-image-animation-1/#propdef-image-animation) | × | FPWD | 不提供: 动态图片播放控制较冷门,浏览器/生态证据不足。 |

### css-images-3 (3/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`image-orientation`](https://www.w3.org/TR/css-images-3/#propdef-image-orientation) | ✓ | CRD | `image-orientation:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`image-rendering`](https://www.w3.org/TR/css-images-3/#propdef-image-rendering) | ✓ | CRD | `image-rendering:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`object-position`](https://www.w3.org/TR/css-images-3/#propdef-object-position) | ✓ | CRD | `object-position:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |

### css-images-4 (2/2)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`image-resolution`](https://www.w3.org/TR/css-images-4/#propdef-image-resolution) | ✓ | WD | `image-resolution:`; 支持 `from-image`、常见 `<resolution>`、带 `snap` 的 bracket 组合值、变量和全局关键字。 |
| [`object-fit`](https://www.w3.org/TR/css-images-4/#propdef-object-fit) | ✓ | WD | `object-fit:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |

### css-inline-3 (13/14)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`alignment-baseline`](https://www.w3.org/TR/css-inline-3/#propdef-alignment-baseline) | ✓ | WD | `alignment-baseline:`; 建议保留: Inline layout baseline longhand 已成组实现,适合排版专项 Story。 |
| [`baseline-shift`](https://www.w3.org/TR/css-inline-3/#propdef-baseline-shift) | ✓ | WD | `baseline-shift:`; 建议保留: Inline layout baseline longhand 已成组实现,适合排版专项 Story。 |
| [`baseline-source`](https://www.w3.org/TR/css-inline-3/#propdef-baseline-source) | ✓ | WD | `baseline-source:`; 建议保留: Inline layout baseline longhand 已成组实现,适合排版专项 Story。 |
| [`dominant-baseline`](https://www.w3.org/TR/css-inline-3/#propdef-dominant-baseline) | ✓ | WD | `dominant-baseline:`; 建议保留: Inline layout baseline longhand 已成组实现,适合排版专项 Story。 |
| [`initial-letter`](https://www.w3.org/TR/css-inline-3/#propdef-initial-letter) | ✓ | WD | `initial-letter:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`initial-letter-align`](https://www.w3.org/TR/css-inline-3/#propdef-initial-letter-align) | ✓ | WD | `initial-letter-align:`; 建议保留: Initial letter metric longhand 已成组实现,适合排版专项 Story。 |
| [`initial-letter-wrap`](https://www.w3.org/TR/css-inline-3/#propdef-initial-letter-wrap) | ✓ | WD | `initial-letter-wrap:`; 建议保留: W3C 标记 at-risk,但作为 longhand 已成组实现,适合排版专项 Story。 |
| [`inline-sizing`](https://www.w3.org/TR/css-inline-3/#propdef-inline-sizing) | ✓ | WD | `inline-sizing:`; 建议保留: Inline layout text-edge longhand 已成组实现,适合排版专项 Story。 |
| [`line-fit-edge`](https://www.w3.org/TR/css-inline-3/#propdef-line-fit-edge) | ✓ | WD | `line-fit-edge:`; 建议保留: Inline layout text-edge longhand 已成组实现,适合排版专项 Story。 |
| [`line-height`](https://www.w3.org/TR/css-inline-3/#propdef-line-height) | ✓ | WD | `line-height:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-box`](https://www.w3.org/TR/css-inline-3/#propdef-text-box) | × | WD | 不提供: W3C 定义为 `text-box-trim` + `text-box-edge` shorthand;按 v00.52 边界固定不新增 shorthand,由 `text-box-trim:` 和 `text-box-edge:` 承接。 |
| [`text-box-edge`](https://www.w3.org/TR/css-inline-3/#propdef-text-box-edge) | ✓ | WD | `text-box-edge:`; 建议保留: Inline layout text-edge longhand 已成组实现,适合排版专项 Story。 |
| [`text-box-trim`](https://www.w3.org/TR/css-inline-3/#propdef-text-box-trim) | ✓ | WD | `text-box-trim:`; 建议保留: Inline layout text-edge longhand 已成组实现,适合排版专项 Story。 |
| [`vertical-align`](https://www.w3.org/TR/css-inline-3/#propdef-vertical-align) | ✓ | WD | `vertical-align:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |

### css-line-grid-1 (3/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`box-snap`](https://www.w3.org/TR/css-line-grid-1/#propdef-box-snap) | ✓ | WD | `box-snap:`; 支持 `none`、`block-start`、`block-end`、`center`、`first-baseline`、`last-baseline`、任意值、变量和全局关键字。 |
| [`line-grid`](https://www.w3.org/TR/css-line-grid-1/#propdef-line-grid) | ✓ | WD | `line-grid:`; 支持 `match-parent`、`create`、任意值、变量和全局关键字。 |
| [`line-snap`](https://www.w3.org/TR/css-line-grid-1/#propdef-line-snap) | ✓ | WD | `line-snap:`; 支持 `none`、`baseline`、`contain`、任意值、变量和全局关键字。 |

### css-lists-3 (7/8)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`counter-increment`](https://www.w3.org/TR/css-lists-3/#propdef-counter-increment) | ✓ | WD | `counter-increment:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`counter-reset`](https://www.w3.org/TR/css-lists-3/#propdef-counter-reset) | ✓ | WD | `counter-reset:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`counter-set`](https://www.w3.org/TR/css-lists-3/#propdef-counter-set) | ✓ | WD | `counter-set:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`list-style`](https://www.w3.org/TR/css-lists-3/#propdef-list-style) | × | WD | 不提供: shorthand 固定不新增;由 `list-style-image`、`list-style-position`、`list-style-type` 承接。 |
| [`list-style-image`](https://www.w3.org/TR/css-lists-3/#propdef-list-style-image) | ✓ | WD | `list-style-image:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`list-style-position`](https://www.w3.org/TR/css-lists-3/#propdef-list-style-position) | ✓ | WD | `list-style-position:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`list-style-type`](https://www.w3.org/TR/css-lists-3/#propdef-list-style-type) | ✓ | WD | `list-style-type:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`marker-side`](https://www.w3.org/TR/css-lists-3/#propdef-marker-side) | ✓ | WD | `list-marker-side:` → `marker-side`; 避免与既有 `marker-*` 标记伪元素/位置 token 族混淆,支持 `match-self`、`match-parent`、任意值、变量和全局关键字。 |

### css-logical-1 (25/25)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`block-size`](https://www.w3.org/TR/css-logical-1/#propdef-block-size) | ✓ | WD | `block-size:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`inline-size`](https://www.w3.org/TR/css-logical-1/#propdef-inline-size) | ✓ | WD | `inline-size:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`inset`](https://www.w3.org/TR/css-logical-1/#propdef-inset) | ✓ | WD | `inset:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`inset-block`](https://www.w3.org/TR/css-logical-1/#propdef-inset-block) | ✓ | WD | `inset-block:`; 逻辑轴定位,取值解析与 `inset:`/`top:` 一致。 |
| [`inset-block-end`](https://www.w3.org/TR/css-logical-1/#propdef-inset-block-end) | ✓ | WD | `inset-block-end:`; 逻辑块轴结束边,取值解析与定位边一致。 |
| [`inset-block-start`](https://www.w3.org/TR/css-logical-1/#propdef-inset-block-start) | ✓ | WD | `inset-block-start:`; 逻辑块轴起始边,取值解析与定位边一致。 |
| [`inset-inline`](https://www.w3.org/TR/css-logical-1/#propdef-inset-inline) | ✓ | WD | `inset-inline:`; 逻辑行轴定位,取值解析与 `inset:`/`start:` 一致。 |
| [`inset-inline-end`](https://www.w3.org/TR/css-logical-1/#propdef-inset-inline-end) | ✓ | WD | `end:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`inset-inline-start`](https://www.w3.org/TR/css-logical-1/#propdef-inset-inline-start) | ✓ | WD | `start:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`margin-block`](https://www.w3.org/TR/css-logical-1/#propdef-margin-block) | ✓ | WD | `my:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`margin-block-end`](https://www.w3.org/TR/css-logical-1/#propdef-margin-block-end) | ✓ | WD | `mbe:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`margin-block-start`](https://www.w3.org/TR/css-logical-1/#propdef-margin-block-start) | ✓ | WD | `mbs:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`margin-inline`](https://www.w3.org/TR/css-logical-1/#propdef-margin-inline) | ✓ | WD | `mx:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`margin-inline-end`](https://www.w3.org/TR/css-logical-1/#propdef-margin-inline-end) | ✓ | WD | `mie:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`margin-inline-start`](https://www.w3.org/TR/css-logical-1/#propdef-margin-inline-start) | ✓ | WD | `mis:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`max-block-size`](https://www.w3.org/TR/css-logical-1/#propdef-max-block-size) | ✓ | WD | `max-block-size:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`max-inline-size`](https://www.w3.org/TR/css-logical-1/#propdef-max-inline-size) | ✓ | WD | `max-inline-size:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`min-block-size`](https://www.w3.org/TR/css-logical-1/#propdef-min-block-size) | ✓ | WD | `min-block-size:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`min-inline-size`](https://www.w3.org/TR/css-logical-1/#propdef-min-inline-size) | ✓ | WD | `min-inline-size:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`padding-block`](https://www.w3.org/TR/css-logical-1/#propdef-padding-block) | ✓ | WD | `py:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`padding-block-end`](https://www.w3.org/TR/css-logical-1/#propdef-padding-block-end) | ✓ | WD | `pbe:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`padding-block-start`](https://www.w3.org/TR/css-logical-1/#propdef-padding-block-start) | ✓ | WD | `pbs:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`padding-inline`](https://www.w3.org/TR/css-logical-1/#propdef-padding-inline) | ✓ | WD | `px:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`padding-inline-end`](https://www.w3.org/TR/css-logical-1/#propdef-padding-inline-end) | ✓ | WD | `pie:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`padding-inline-start`](https://www.w3.org/TR/css-logical-1/#propdef-padding-inline-start) | ✓ | WD | `pis:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |

### css-masking-1 (18/20)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`clip`](https://www.w3.org/TR/css-masking-1/#propdef-clip) | ✓ | CRD | `sr:`; 建议复核: 当前由 `sr:` 视觉隐藏复合工具间接输出;保留有无障碍价值,但不建议扩展为独立 `clip:` 规则。 |
| [`clip-path`](https://www.w3.org/TR/css-masking-1/#propdef-clip-path) | ✓ | CRD | `clip-path:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`clip-rule`](https://www.w3.org/TR/css-masking-1/#propdef-clip-rule) | ✓ | CRD | `clip-rule:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`mask`](https://www.w3.org/TR/css-masking-1/#propdef-mask) | × | CRD | 不提供: shorthand 固定不新增;由 `mask-*` longhand 项承接。 |
| [`mask-border`](https://www.w3.org/TR/css-masking-1/#propdef-mask-border) | × | CRD | 不提供: shorthand 固定不新增;由 `mask-border-*` longhand 项承接。 |
| [`mask-border-mode`](https://www.w3.org/TR/css-masking-1/#propdef-mask-border-mode) | ✓ | CRD | `mask-border-mode:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`mask-border-outset`](https://www.w3.org/TR/css-masking-1/#propdef-mask-border-outset) | ✓ | CRD | `mask-border-outset:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`mask-border-repeat`](https://www.w3.org/TR/css-masking-1/#propdef-mask-border-repeat) | ✓ | CRD | `mask-border-repeat:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`mask-border-slice`](https://www.w3.org/TR/css-masking-1/#propdef-mask-border-slice) | ✓ | CRD | `mask-border-slice:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`mask-border-source`](https://www.w3.org/TR/css-masking-1/#propdef-mask-border-source) | ✓ | CRD | `mask-border-source:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`mask-border-width`](https://www.w3.org/TR/css-masking-1/#propdef-mask-border-width) | ✓ | CRD | `mask-border-width:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`mask-clip`](https://www.w3.org/TR/css-masking-1/#propdef-mask-clip) | ✓ | CRD | `mask-clip:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`mask-composite`](https://www.w3.org/TR/css-masking-1/#propdef-mask-composite) | ✓ | CRD | `mask-composite:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`mask-image`](https://www.w3.org/TR/css-masking-1/#propdef-mask-image) | ✓ | CRD | `mask-image:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`mask-mode`](https://www.w3.org/TR/css-masking-1/#propdef-mask-mode) | ✓ | CRD | `mask-mode:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`mask-origin`](https://www.w3.org/TR/css-masking-1/#propdef-mask-origin) | ✓ | CRD | `mask-origin:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`mask-position`](https://www.w3.org/TR/css-masking-1/#propdef-mask-position) | ✓ | CRD | `mask-position:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`mask-repeat`](https://www.w3.org/TR/css-masking-1/#propdef-mask-repeat) | ✓ | CRD | `mask-repeat:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`mask-size`](https://www.w3.org/TR/css-masking-1/#propdef-mask-size) | ✓ | CRD | `mask-size:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`mask-type`](https://www.w3.org/TR/css-masking-1/#propdef-mask-type) | ✓ | CRD | `mask-type:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |

### css-multicol-2 (5/7)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`column-count`](https://www.w3.org/TR/css-multicol-2/#propdef-column-count) | ✓ | FPWD | `column-count:`; 建议保留: 多列布局基础 longhand,MDN 标为 widely available。 |
| [`column-fill`](https://www.w3.org/TR/css-multicol-2/#propdef-column-fill) | ✓ | FPWD | `column-fill:`; 建议保留: 多列布局基础 longhand,可与 `columns:` 分开教学。 |
| [`column-height`](https://drafts.csswg.org/css-multicol-2/#propdef-column-height) | × | ED | 不提供: 编辑草案中的新多列控制,实现证据不足。 |
| [`column-span`](https://www.w3.org/TR/css-multicol-2/#propdef-column-span) | ✓ | FPWD | `column-span:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`column-width`](https://www.w3.org/TR/css-multicol-2/#propdef-column-width) | ✓ | FPWD | `column-width:`; 建议保留: 多列布局基础 longhand,MDN 标为 widely available。 |
| [`column-wrap`](https://drafts.csswg.org/css-multicol-2/#propdef-column-wrap) | × | ED | 不提供: 编辑草案中的新多列控制,实现证据不足。 |
| [`columns`](https://www.w3.org/TR/css-multicol-2/#propdef-columns) | ✓ | FPWD | `columns:`; 建议复核: W3C shorthand 已提供;在 `column-count:` / `column-width:` 补齐前建议保留,补齐后可再决定是否弃用 shorthand。 |

### css-nav-1 (3/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`spatial-navigation-action`](https://www.w3.org/TR/css-nav-1/#propdef-spatial-navigation-action) | ✓ | WD | `spatial-navigation-action:`; 支持 `auto`/`focus`/`scroll`、变量和全局关键字。 |
| [`spatial-navigation-contain`](https://www.w3.org/TR/css-nav-1/#propdef-spatial-navigation-contain) | ✓ | WD | `spatial-navigation-contain:`; 支持 `auto`/`contain`、变量和全局关键字。 |
| [`spatial-navigation-function`](https://www.w3.org/TR/css-nav-1/#propdef-spatial-navigation-function) | ✓ | WD | `spatial-navigation-function:`; 支持 `normal`/`grid`、变量和全局关键字。 |

### css-overflow-3 (8/8)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`overflow`](https://www.w3.org/TR/css-overflow-3/#propdef-overflow) | ✓ | WD | `overflow:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`overflow-block`](https://www.w3.org/TR/css-overflow-3/#propdef-overflow-block) | ✓ | WD | `overflow-block:`; 逻辑块轴 overflow,值集与 `overflow:` 一致。 |
| [`overflow-clip-margin`](https://www.w3.org/TR/css-overflow-3/#propdef-overflow-clip-margin) | ✓ | WD | `overflow-clip-margin:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`overflow-inline`](https://www.w3.org/TR/css-overflow-3/#propdef-overflow-inline) | ✓ | WD | `overflow-inline:`; 逻辑行轴 overflow,值集与 `overflow:` 一致。 |
| [`overflow-x`](https://www.w3.org/TR/css-overflow-3/#propdef-overflow-x) | ✓ | WD | `overflow-x:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`overflow-y`](https://www.w3.org/TR/css-overflow-3/#propdef-overflow-y) | ✓ | WD | `overflow-y:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-behavior`](https://www.w3.org/TR/css-overflow-3/#propdef-scroll-behavior) | ✓ | WD | `scroll-behavior:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scrollbar-gutter`](https://www.w3.org/TR/css-overflow-3/#propdef-scrollbar-gutter) | ✓ | WD | `scrollbar-gutter:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |

### css-overflow-4 (15/15)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`-webkit-line-clamp`](https://www.w3.org/TR/css-overflow-4/#propdef--webkit-line-clamp) | ✓ | WD | `line-clamp:`; 建议复核: 仅作为 `line-clamp:` 的兼容输出保留;不建议暴露独立入口。 |
| [`block-ellipsis`](https://www.w3.org/TR/css-overflow-4/#propdef-block-ellipsis) | ✓ | WD | `block-ellipsis:`; 支持 `no-ellipsis`/`auto`、quoted 任意值、变量和全局关键字。 |
| [`continue`](https://www.w3.org/TR/css-overflow-4/#propdef-continue) | ✓ | WD | `continue:`; 支持 `auto`/`discard`/`collapse`、变量和全局关键字。 |
| [`line-clamp`](https://www.w3.org/TR/css-overflow-4/#propdef-line-clamp) | ✓ | WD | `line-clamp:`; 建议保留: 多行截断是高频 UI 能力,兼容输出由同一规则处理。 |
| [`max-lines`](https://www.w3.org/TR/css-overflow-4/#propdef-max-lines) | ✓ | WD | `max-lines:`; 支持 `none`、正整数、变量和全局关键字。 |
| [`overflow-clip-margin-block`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-block) | ✓ | WD | `overflow-clip-my:`; 方向族与现有 `overflow-clip-margin:` 同值解析。 |
| [`overflow-clip-margin-block-end`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-block-end) | ✓ | WD | `overflow-clip-mbe:`; 方向族与现有 `overflow-clip-margin:` 同值解析。 |
| [`overflow-clip-margin-block-start`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-block-start) | ✓ | WD | `overflow-clip-mbs:`; 方向族与现有 `overflow-clip-margin:` 同值解析。 |
| [`overflow-clip-margin-bottom`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-bottom) | ✓ | WD | `overflow-clip-mb:`; 方向族与现有 `overflow-clip-margin:` 同值解析。 |
| [`overflow-clip-margin-inline`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-inline) | ✓ | WD | `overflow-clip-mx:`; 方向族与现有 `overflow-clip-margin:` 同值解析。 |
| [`overflow-clip-margin-inline-end`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-inline-end) | ✓ | WD | `overflow-clip-mie:`; 方向族与现有 `overflow-clip-margin:` 同值解析。 |
| [`overflow-clip-margin-inline-start`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-inline-start) | ✓ | WD | `overflow-clip-mis:`; 方向族与现有 `overflow-clip-margin:` 同值解析。 |
| [`overflow-clip-margin-left`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-left) | ✓ | WD | `overflow-clip-ml:`; 方向族与现有 `overflow-clip-margin:` 同值解析。 |
| [`overflow-clip-margin-right`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-right) | ✓ | WD | `overflow-clip-mr:`; 方向族与现有 `overflow-clip-margin:` 同值解析。 |
| [`overflow-clip-margin-top`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-top) | ✓ | WD | `overflow-clip-mt:`; 方向族与现有 `overflow-clip-margin:` 同值解析。 |

### css-overflow-5 (2/2)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`scroll-marker-group`](https://www.w3.org/TR/css-overflow-5/#propdef-scroll-marker-group) | ✓ | FPWD | `scroll-marker-group:`; 支持 `none`/`before`/`after`/`links`/`tabs`、组合任意值、变量和全局关键字。 |
| [`scroll-target-group`](https://drafts.csswg.org/css-overflow-5/#propdef-scroll-target-group) | ✓ | ED | `scroll-target-group:`; 支持 `auto`/`none`、变量和全局关键字。 |

### css-overscroll-1 (5/5)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`overscroll-behavior`](https://www.w3.org/TR/css-overscroll-1/#propdef-overscroll-behavior) | ✓ | FPWD | `overscroll-behavior:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`overscroll-behavior-block`](https://www.w3.org/TR/css-overscroll-1/#propdef-overscroll-behavior-block) | ✓ | FPWD | `overscroll-behavior-block:`; 值集与现有 overscroll 规则一致。 |
| [`overscroll-behavior-inline`](https://www.w3.org/TR/css-overscroll-1/#propdef-overscroll-behavior-inline) | ✓ | FPWD | `overscroll-behavior-inline:`; 值集与现有 overscroll 规则一致。 |
| [`overscroll-behavior-x`](https://www.w3.org/TR/css-overscroll-1/#propdef-overscroll-behavior-x) | ✓ | FPWD | `overscroll-behavior-x:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`overscroll-behavior-y`](https://www.w3.org/TR/css-overscroll-1/#propdef-overscroll-behavior-y) | ✓ | FPWD | `overscroll-behavior-y:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |

### css-page-3 (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`page`](https://www.w3.org/TR/css-page-3/#propdef-page) | ✓ | WD | `page:`; CSS Paged Media 命名页入口,支持 `auto`、简单 `<custom-ident>`、任意值、变量和全局关键字。 |

### css-page-floats-3 (2/5)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`clear`](https://www.w3.org/TR/css-page-floats-3/#propdef-clear) | ✓ | FPWD | `clear:`; 建议保留: CSS 基础布局概念;W3C index 指向 FPWD 不影响教学价值。 |
| [`float`](https://www.w3.org/TR/css-page-floats-3/#propdef-float) | ✓ | FPWD | `float:`; 建议保留: CSS 基础布局概念;W3C index 指向 FPWD 不影响教学价值。 |
| [`float-defer`](https://www.w3.org/TR/css-page-floats-3/#propdef-float-defer) | × | FPWD | 不提供: page-floats 专项属性,浏览器/教学证据不足。 |
| [`float-offset`](https://www.w3.org/TR/css-page-floats-3/#propdef-float-offset) | × | FPWD | 不提供: page-floats 专项属性,浏览器/教学证据不足。 |
| [`float-reference`](https://www.w3.org/TR/css-page-floats-3/#propdef-float-reference) | × | FPWD | 不提供: page-floats 专项属性,浏览器/教学证据不足。 |

### css-position-3 (5/5)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`bottom`](https://www.w3.org/TR/css-position-3/#propdef-bottom) | ✓ | WD | `bottom:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`left`](https://www.w3.org/TR/css-position-3/#propdef-left) | ✓ | WD | `left:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`position`](https://www.w3.org/TR/css-position-3/#propdef-position) | ✓ | WD | `position:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`right`](https://www.w3.org/TR/css-position-3/#propdef-right) | ✓ | WD | `right:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`top`](https://www.w3.org/TR/css-position-3/#propdef-top) | ✓ | WD | `top:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |

### css-position-4 (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`overlay`](https://www.w3.org/TR/css-position-4/#propdef-overlay) | ✓ | WD | `overlay:`; 支持 `auto`/`none`、变量和全局关键字。 |

### css-regions-1 (0/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`flow-from`](https://www.w3.org/TR/css-regions-1/#propdef-flow-from) | × | WD | 不提供: CSS Regions 历史/遗留风险,互操作与教学价值不足。 |
| [`flow-into`](https://www.w3.org/TR/css-regions-1/#propdef-flow-into) | × | WD | 不提供: CSS Regions 历史/遗留风险,互操作与教学价值不足。 |
| [`region-fragment`](https://www.w3.org/TR/css-regions-1/#propdef-region-fragment) | × | WD | 不提供: CSS Regions 历史/遗留风险,互操作与教学价值不足。 |

### css-rhythm-1 (6/6)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`block-step`](https://www.w3.org/TR/css-rhythm-1/#propdef-block-step) | ✓ | WD | `block-step:`; 支持单项 size/insert/align/round 值、bracket 组合 shorthand、变量和全局关键字。 |
| [`block-step-align`](https://www.w3.org/TR/css-rhythm-1/#propdef-block-step-align) | ✓ | WD | `block-step-align:`; 支持 `auto`/`center`/`start`/`end`、变量和全局关键字。 |
| [`block-step-insert`](https://www.w3.org/TR/css-rhythm-1/#propdef-block-step-insert) | ✓ | WD | `block-step-insert:`; 支持 `margin-box`/`padding-box`/`content-box`、变量和全局关键字。 |
| [`block-step-round`](https://www.w3.org/TR/css-rhythm-1/#propdef-block-step-round) | ✓ | WD | `block-step-round:`; 支持 `up`/`down`/`nearest`、变量和全局关键字。 |
| [`block-step-size`](https://www.w3.org/TR/css-rhythm-1/#propdef-block-step-size) | ✓ | WD | `block-step-size:`; 支持 `none`、非负长度、变量、bracket 任意值和全局关键字。 |
| [`line-height-step`](https://www.w3.org/TR/css-rhythm-1/#propdef-line-height-step) | ✓ | WD | `line-height-step:`; 支持非负长度、变量、bracket 任意值和全局关键字。 |

### css-round-display-1 (2/2)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`border-boundary`](https://www.w3.org/TR/css-round-display-1/#propdef-border-boundary) | ✓ | WD | `border-boundary:`; 支持 `none`/`parent`/`display`、变量、bracket 任意值和全局关键字。 |
| [`shape-inside`](https://www.w3.org/TR/css-round-display-1/#propdef-shape-inside) | ✓ | WD | `shape-inside:`; 支持 `auto`/`outside-shape`/`display`、shape-box、bracket 基础形状/图片、变量和全局关键字。 |

### css-ruby-1 (4/4)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`ruby-align`](https://www.w3.org/TR/css-ruby-1/#propdef-ruby-align) | ✓ | WD | `ruby-align:`; 支持枚举、变量和全局关键字。 |
| [`ruby-merge`](https://www.w3.org/TR/css-ruby-1/#propdef-ruby-merge) | ✓ | WD | `ruby-merge:`; 支持枚举、变量和全局关键字。 |
| [`ruby-overhang`](https://www.w3.org/TR/css-ruby-1/#propdef-ruby-overhang) | ✓ | WD | `ruby-overhang:`; 支持枚举、变量和全局关键字。 |
| [`ruby-position`](https://www.w3.org/TR/css-ruby-1/#propdef-ruby-position) | ✓ | WD | `ruby-position:`; 支持枚举、组合任意值、变量和全局关键字。 |

### css-scroll-anchoring-1 (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`overflow-anchor`](https://www.w3.org/TR/css-scroll-anchoring-1/#propdef-overflow-anchor) | ✓ | WD | `overflow-anchor:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |

### css-scroll-snap-1 (25/25)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`scroll-margin`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin) | ✓ | CR | `scroll-m:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`scroll-margin-block`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-block) | ✓ | CR | `scroll-my:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-margin-block-end`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-block-end) | ✓ | CR | `scroll-mbe:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-margin-block-start`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-block-start) | ✓ | CR | `scroll-mbs:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-margin-bottom`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-bottom) | ✓ | CR | `scroll-mb:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-margin-inline`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-inline) | ✓ | CR | `scroll-mx:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-margin-inline-end`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-inline-end) | ✓ | CR | `scroll-mie:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-margin-inline-start`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-inline-start) | ✓ | CR | `scroll-mis:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-margin-left`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-left) | ✓ | CR | `scroll-ml:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-margin-right`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-right) | ✓ | CR | `scroll-mr:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-margin-top`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-top) | ✓ | CR | `scroll-mt:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-padding`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding) | ✓ | CR | `scroll-p:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`scroll-padding-block`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-block) | ✓ | CR | `scroll-py:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-padding-block-end`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-block-end) | ✓ | CR | `scroll-pbe:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-padding-block-start`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-block-start) | ✓ | CR | `scroll-pbs:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-padding-bottom`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-bottom) | ✓ | CR | `scroll-pb:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-padding-inline`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-inline) | ✓ | CR | `scroll-px:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-padding-inline-end`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-inline-end) | ✓ | CR | `scroll-pie:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-padding-inline-start`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-inline-start) | ✓ | CR | `scroll-pis:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-padding-left`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-left) | ✓ | CR | `scroll-pl:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-padding-right`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-right) | ✓ | CR | `scroll-pr:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-padding-top`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-top) | ✓ | CR | `scroll-pt:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-snap-align`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-snap-align) | ✓ | CR | `snap-align:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-snap-stop`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-snap-stop) | ✓ | CR | `snap-stop:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-snap-type`](https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-snap-type) | ✓ | CR | `snap-type:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |

### css-scroll-snap-2 (2/2)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`scroll-initial-target`](https://drafts.csswg.org/css-scroll-snap-2/#propdef-scroll-initial-target) | ✓ | ED | `scroll-initial-target:`; 支持 `none`/`nearest`、变量和全局关键字。 |
| [`scroll-start-target`](https://www.w3.org/TR/css-scroll-snap-2/#propdef-scroll-start-target) | ✓ | FPWD | `scroll-start-target:`; 支持 `none`/`auto`、变量和全局关键字。 |

### css-scrollbars-1 (2/2)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`scrollbar-color`](https://www.w3.org/TR/css-scrollbars-1/#propdef-scrollbar-color) | ✓ | CR | `scrollbar-color:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scrollbar-width`](https://www.w3.org/TR/css-scrollbars-1/#propdef-scrollbar-width) | ✓ | CR | `scrollbar-width:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |

### css-shapes-1 (3/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`shape-image-threshold`](https://www.w3.org/TR/css-shapes-1/#propdef-shape-image-threshold) | ✓ | CRD | `shape-image-threshold:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`shape-margin`](https://www.w3.org/TR/css-shapes-1/#propdef-shape-margin) | ✓ | CRD | `shape-margin:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`shape-outside`](https://www.w3.org/TR/css-shapes-1/#propdef-shape-outside) | ✓ | CRD | `shape-outside:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |

### css-sizing-3 (6/6)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`height`](https://www.w3.org/TR/css-sizing-3/#propdef-height) | ✓ | WD | `h:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`max-height`](https://www.w3.org/TR/css-sizing-3/#propdef-max-height) | ✓ | WD | `max-h:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`max-width`](https://www.w3.org/TR/css-sizing-3/#propdef-max-width) | ✓ | WD | `max-w:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`min-height`](https://www.w3.org/TR/css-sizing-3/#propdef-min-height) | ✓ | WD | `min-h:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`min-width`](https://www.w3.org/TR/css-sizing-3/#propdef-min-width) | ✓ | WD | `min-w:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`width`](https://www.w3.org/TR/css-sizing-3/#propdef-width) | ✓ | WD | `w:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |

### css-sizing-4 (7/8)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`aspect-ratio`](https://www.w3.org/TR/css-sizing-4/#propdef-aspect-ratio) | ✓ | WD | `aspect-ratio:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`contain-intrinsic-block-size`](https://www.w3.org/TR/css-sizing-4/#propdef-contain-intrinsic-block-size) | ✓ | WD | `contain-intrinsic-block-size:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`contain-intrinsic-height`](https://www.w3.org/TR/css-sizing-4/#propdef-contain-intrinsic-height) | ✓ | WD | `contain-intrinsic-height:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`contain-intrinsic-inline-size`](https://www.w3.org/TR/css-sizing-4/#propdef-contain-intrinsic-inline-size) | ✓ | WD | `contain-intrinsic-inline-size:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`contain-intrinsic-size`](https://www.w3.org/TR/css-sizing-4/#propdef-contain-intrinsic-size) | ✓ | WD | `contain-intrinsic-size:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`contain-intrinsic-width`](https://www.w3.org/TR/css-sizing-4/#propdef-contain-intrinsic-width) | ✓ | WD | `contain-intrinsic-width:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`frame-sizing`](https://drafts.csswg.org/css-sizing-4/#propdef-frame-sizing) | × | ED | 不提供: 编辑草案属性,实现和教学证据不足。 |
| [`min-intrinsic-sizing`](https://www.w3.org/TR/css-sizing-4/#propdef-min-intrinsic-sizing) | ✓ | WD | `min-intrinsic-sizing:`; 支持枚举、组合任意值、变量和全局关键字。 |

### css-speech-1 (19/19)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`cue`](https://www.w3.org/TR/css-speech-1/#propdef-cue) | ✓ | CRD | `cue:`; 建议保留: CSS Speech aural cue shorthand,与 longhand 同批提供便于学习 aural box model。 |
| [`cue-after`](https://www.w3.org/TR/css-speech-1/#propdef-cue-after) | ✓ | CRD | `cue-after:`; 建议保留: CSS Speech cue longhand。 |
| [`cue-before`](https://www.w3.org/TR/css-speech-1/#propdef-cue-before) | ✓ | CRD | `cue-before:`; 建议保留: CSS Speech cue longhand。 |
| [`pause`](https://www.w3.org/TR/css-speech-1/#propdef-pause) | ✓ | CRD | `pause:`; 建议保留: CSS Speech aural pause shorthand,与 longhand 同批提供便于学习 aural box model。 |
| [`pause-after`](https://www.w3.org/TR/css-speech-1/#propdef-pause-after) | ✓ | CRD | `pause-after:`; 建议保留: CSS Speech pause longhand。 |
| [`pause-before`](https://www.w3.org/TR/css-speech-1/#propdef-pause-before) | ✓ | CRD | `pause-before:`; 建议保留: CSS Speech pause longhand。 |
| [`rest`](https://www.w3.org/TR/css-speech-1/#propdef-rest) | ✓ | CRD | `rest:`; 建议保留: CSS Speech aural rest shorthand,与 longhand 同批提供便于学习 aural box model。 |
| [`rest-after`](https://www.w3.org/TR/css-speech-1/#propdef-rest-after) | ✓ | CRD | `rest-after:`; 建议保留: CSS Speech rest longhand。 |
| [`rest-before`](https://www.w3.org/TR/css-speech-1/#propdef-rest-before) | ✓ | CRD | `rest-before:`; 建议保留: CSS Speech rest longhand。 |
| [`speak`](https://www.w3.org/TR/css-speech-1/#propdef-speak) | ✓ | CRD | `speak:`; 建议保留: CSS Speech speech-tree participation control。 |
| [`speak-as`](https://www.w3.org/TR/css-speech-1/#propdef-speak-as) | ✓ | CRD | `speak-as:`; 建议保留: CSS Speech pronunciation mode control。 |
| [`voice-balance`](https://www.w3.org/TR/css-speech-1/#propdef-voice-balance) | ✓ | CRD | `voice-balance:`; 建议保留: 已按 CSS Speech 1 CRD 提供,at-risk 状态不阻塞已决策覆盖。 |
| [`voice-duration`](https://www.w3.org/TR/css-speech-1/#propdef-voice-duration) | ✓ | CRD | `voice-duration:`; 建议保留: 已按 CSS Speech 1 CRD 提供,at-risk 状态不阻塞已决策覆盖。 |
| [`voice-family`](https://www.w3.org/TR/css-speech-1/#propdef-voice-family) | ✓ | CRD | `voice-family:`; 建议保留: CSS Speech generic voice 和 named voice family 入口。 |
| [`voice-pitch`](https://www.w3.org/TR/css-speech-1/#propdef-voice-pitch) | ✓ | CRD | `voice-pitch:`; 建议保留: 已按 CSS Speech 1 CRD 提供,at-risk 状态不阻塞已决策覆盖。 |
| [`voice-range`](https://www.w3.org/TR/css-speech-1/#propdef-voice-range) | ✓ | CRD | `voice-range:`; 建议保留: 已按 CSS Speech 1 CRD 提供,at-risk 状态不阻塞已决策覆盖。 |
| [`voice-rate`](https://www.w3.org/TR/css-speech-1/#propdef-voice-rate) | ✓ | CRD | `voice-rate:`; 建议保留: CSS Speech synthesis rate control。 |
| [`voice-stress`](https://www.w3.org/TR/css-speech-1/#propdef-voice-stress) | ✓ | CRD | `voice-stress:`; 建议保留: 已按 CSS Speech 1 CRD 提供,at-risk 状态不阻塞已决策覆盖。 |
| [`voice-volume`](https://www.w3.org/TR/css-speech-1/#propdef-voice-volume) | ✓ | CRD | `voice-volume:`; 建议保留: CSS Speech synthesis volume control。 |

### css-tables-3 (5/5)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`border-collapse`](https://www.w3.org/TR/css-tables-3/#propdef-border-collapse) | ✓ | WD | `border-collapse:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`border-spacing`](https://www.w3.org/TR/css-tables-3/#propdef-border-spacing) | ✓ | WD | `border-spacing:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`caption-side`](https://www.w3.org/TR/css-tables-3/#propdef-caption-side) | ✓ | WD | `caption-side:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`empty-cells`](https://www.w3.org/TR/css-tables-3/#propdef-empty-cells) | ✓ | WD | `cells-empty:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`table-layout`](https://www.w3.org/TR/css-tables-3/#propdef-table-layout) | ✓ | WD | `table-layout:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |

### css-template-3 (0/2)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`chains`](https://www.w3.org/TR/css-template-3/#chains0) | × | NOTE | 不提供: W3C Note 信息性条目,不是推荐轨道 property。 |
| [`flow`](https://www.w3.org/TR/css-template-3/#flow0) | × | NOTE | 不提供: W3C Note 信息性条目,不是推荐轨道 property。 |

### css-text-4 (34/34)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`hanging-punctuation`](https://www.w3.org/TR/css-text-4/#propdef-hanging-punctuation) | ✓ | WD | `hanging-punctuation:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`hyphenate-character`](https://www.w3.org/TR/css-text-4/#propdef-hyphenate-character) | ✓ | WD | `hyphenate-character:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`hyphenate-limit-chars`](https://www.w3.org/TR/css-text-4/#propdef-hyphenate-limit-chars) | ✓ | WD | `hyphenate-limit-chars:`; 支持 `auto`、正整数、组合任意值、变量和全局关键字。 |
| [`hyphenate-limit-last`](https://www.w3.org/TR/css-text-4/#propdef-hyphenate-limit-last) | ✓ | WD | `hyphenate-limit-last:`; 支持枚举、变量和全局关键字。 |
| [`hyphenate-limit-lines`](https://www.w3.org/TR/css-text-4/#propdef-hyphenate-limit-lines) | ✓ | WD | `hyphenate-limit-lines:`; 支持 `no-limit`、正整数、变量和全局关键字。 |
| [`hyphenate-limit-zone`](https://www.w3.org/TR/css-text-4/#propdef-hyphenate-limit-zone) | ✓ | WD | `hyphenate-limit-zone:`; 支持长度/百分比、变量和全局关键字。 |
| [`hyphens`](https://www.w3.org/TR/css-text-4/#propdef-hyphens) | ✓ | WD | `hyphens:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`letter-spacing`](https://www.w3.org/TR/css-text-4/#propdef-letter-spacing) | ✓ | WD | `letter-spacing:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`line-break`](https://www.w3.org/TR/css-text-4/#propdef-line-break) | ✓ | WD | `line-break:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`line-padding`](https://www.w3.org/TR/css-text-4/#propdef-line-padding) | ✓ | WD | `line-padding:`; 支持长度、变量和全局关键字。 |
| [`overflow-wrap`](https://www.w3.org/TR/css-text-4/#propdef-overflow-wrap) | ✓ | WD | `overflow-wrap:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`tab-size`](https://www.w3.org/TR/css-text-4/#propdef-tab-size) | ✓ | WD | `tab-size:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-align`](https://www.w3.org/TR/css-text-4/#propdef-text-align) | ✓ | WD | `text-align:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-align-all`](https://www.w3.org/TR/css-text-4/#propdef-text-align-all) | ✓ | WD | `text-align-all:`; 支持枚举、任意值、变量和全局关键字。 |
| [`text-align-last`](https://www.w3.org/TR/css-text-4/#propdef-text-align-last) | ✓ | WD | `text-align-last:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-autospace`](https://www.w3.org/TR/css-text-4/#propdef-text-autospace) | ✓ | WD | `text-autospace:`; 支持枚举、组合任意值、变量和全局关键字。 |
| [`text-group-align`](https://www.w3.org/TR/css-text-4/#propdef-text-group-align) | ✓ | WD | `text-group-align:`; 支持枚举、任意值、变量和全局关键字。 |
| [`text-indent`](https://www.w3.org/TR/css-text-4/#propdef-text-indent) | ✓ | WD | `text-indent:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-justify`](https://www.w3.org/TR/css-text-4/#propdef-text-justify) | ✓ | WD | `text-justify:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-spacing`](https://www.w3.org/TR/css-text-4/#propdef-text-spacing) | ✓ | WD | `text-spacing:`; 支持枚举、组合任意值、变量和全局关键字。 |
| [`text-spacing-trim`](https://www.w3.org/TR/css-text-4/#propdef-text-spacing-trim) | ✓ | WD | `text-spacing-trim:`; 支持枚举、任意值、变量和全局关键字。 |
| [`text-transform`](https://www.w3.org/TR/css-text-4/#propdef-text-transform) | ✓ | WD | `text-transform:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-wrap`](https://www.w3.org/TR/css-text-4/#propdef-text-wrap) | ✓ | WD | `text-wrap:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-wrap-mode`](https://www.w3.org/TR/css-text-4/#propdef-text-wrap-mode) | ✓ | WD | `text-wrap-mode:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-wrap-style`](https://www.w3.org/TR/css-text-4/#propdef-text-wrap-style) | ✓ | WD | `text-wrap-style:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`white-space`](https://www.w3.org/TR/css-text-4/#propdef-white-space) | ✓ | WD | `white-space:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`white-space-collapse`](https://www.w3.org/TR/css-text-4/#propdef-white-space-collapse) | ✓ | WD | `white-space-collapse:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`white-space-trim`](https://www.w3.org/TR/css-text-4/#propdef-white-space-trim) | ✓ | WD | `white-space-trim:`; 支持枚举、组合任意值、变量和全局关键字。 |
| [`word-break`](https://www.w3.org/TR/css-text-4/#propdef-word-break) | ✓ | WD | `word-break:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`word-space-transform`](https://www.w3.org/TR/css-text-4/#propdef-word-space-transform) | ✓ | WD | `word-space-transform:`; 支持枚举、组合任意值、变量和全局关键字。 |
| [`word-spacing`](https://www.w3.org/TR/css-text-4/#propdef-word-spacing) | ✓ | WD | `word-spacing:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`wrap-after`](https://www.w3.org/TR/css-text-4/#propdef-wrap-after) | ✓ | WD | `wrap-after:`; 支持枚举、任意值、变量和全局关键字。 |
| [`wrap-before`](https://www.w3.org/TR/css-text-4/#propdef-wrap-before) | ✓ | WD | `wrap-before:`; 支持枚举、任意值、变量和全局关键字。 |
| [`wrap-inside`](https://www.w3.org/TR/css-text-4/#propdef-wrap-inside) | ✓ | WD | `wrap-inside:`; 支持枚举、任意值、变量和全局关键字。 |

### css-text-decor-3 (9/10)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`text-decoration`](https://www.w3.org/TR/css-text-decor-3/#propdef-text-decoration) | × | CRD | 不提供: shorthand 固定不新增;由 text-decoration longhand 项承接或单独评审。 |
| [`text-decoration-color`](https://www.w3.org/TR/css-text-decor-3/#propdef-text-decoration-color) | ✓ | CRD | `decoration-color:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-decoration-line`](https://www.w3.org/TR/css-text-decor-3/#propdef-text-decoration-line) | ✓ | CRD | `decoration-line:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-decoration-style`](https://www.w3.org/TR/css-text-decor-3/#propdef-text-decoration-style) | ✓ | CRD | `decoration-style:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-emphasis`](https://www.w3.org/TR/css-text-decor-3/#propdef-text-emphasis) | ✓ | CRD | `text-emphasis:`; 建议复核: 已提供 shorthand 且 CJK 排版价值明确;若严格削减 shorthand,需先确认 longhand 能覆盖学习场景。 |
| [`text-emphasis-color`](https://www.w3.org/TR/css-text-decor-3/#propdef-text-emphasis-color) | ✓ | CRD | 当前 `emphasis-color:`; 建议改名为 `text-emphasis-color:`; 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-emphasis-position`](https://www.w3.org/TR/css-text-decor-3/#propdef-text-emphasis-position) | ✓ | CRD | 当前 `emphasis-position:`; 建议改名为 `text-emphasis-position:`; 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-emphasis-style`](https://www.w3.org/TR/css-text-decor-3/#propdef-text-emphasis-style) | ✓ | CRD | 当前 `emphasis-style:`; 建议改名为 `text-emphasis-style:`; 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-shadow`](https://www.w3.org/TR/css-text-decor-3/#propdef-text-shadow) | ✓ | CRD | `text-shadow:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-underline-position`](https://www.w3.org/TR/css-text-decor-3/#propdef-text-underline-position) | ✓ | CRD | `text-underline-position:`; 支持枚举、组合任意值、变量和全局关键字。 |

### css-text-decor-4 (10/10)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`text-decoration-inset`](https://drafts.csswg.org/css-text-decor-4/#propdef-text-decoration-inset) | ✓ | ED | `text-decoration-inset:`; 支持 `auto`、长度、变量和全局关键字。 |
| [`text-decoration-skip`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip) | ✓ | WD | `text-decoration-skip:`; 支持枚举、变量和全局关键字。 |
| [`text-decoration-skip-box`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip-box) | ✓ | WD | `text-decoration-skip-box:`; 支持枚举、变量和全局关键字。 |
| [`text-decoration-skip-ink`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip-ink) | ✓ | WD | `text-decoration-skip-ink:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-decoration-skip-inset`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip-inset) | ✓ | WD | `text-decoration-skip-inset:`; 支持枚举、变量和全局关键字。 |
| [`text-decoration-skip-self`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip-self) | ✓ | WD | `text-decoration-skip-self:`; 支持枚举、组合任意值、变量和全局关键字。 |
| [`text-decoration-skip-spaces`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip-spaces) | ✓ | WD | `text-decoration-skip-spaces:`; 支持枚举、组合任意值、变量和全局关键字。 |
| [`text-decoration-thickness`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-thickness) | ✓ | WD | `decoration-thickness:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-emphasis-skip`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-emphasis-skip) | ✓ | WD | `text-emphasis-skip:`; 支持枚举、组合任意值、变量和全局关键字。 |
| [`text-underline-offset`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-underline-offset) | ✓ | WD | `underline-offset:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |

### css-transforms-1 (3/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`transform`](https://www.w3.org/TR/css-transforms-1/#propdef-transform) | ✓ | CR | `transform:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`transform-box`](https://www.w3.org/TR/css-transforms-1/#propdef-transform-box) | ✓ | CR | `transform-box:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`transform-origin`](https://www.w3.org/TR/css-transforms-1/#propdef-transform-origin) | ✓ | CR | `transform-origin:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |

### css-transforms-2 (7/7)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`backface-visibility`](https://www.w3.org/TR/css-transforms-2/#propdef-backface-visibility) | ✓ | WD | `backface-vis:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`perspective`](https://www.w3.org/TR/css-transforms-2/#propdef-perspective) | ✓ | WD | `perspective:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`perspective-origin`](https://www.w3.org/TR/css-transforms-2/#propdef-perspective-origin) | ✓ | WD | `perspective-origin:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`rotate`](https://www.w3.org/TR/css-transforms-2/#propdef-rotate) | ✓ | WD | `rotate:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`scale`](https://www.w3.org/TR/css-transforms-2/#propdef-scale) | ✓ | WD | `scale:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`transform-style`](https://www.w3.org/TR/css-transforms-2/#propdef-transform-style) | ✓ | WD | `transform-style:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`translate`](https://www.w3.org/TR/css-transforms-2/#propdef-translate) | ✓ | WD | `translate:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |

### css-transitions-1 (5/5)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`transition`](https://www.w3.org/TR/css-transitions-1/#propdef-transition) | ✓ | WD | `transition`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`transition-delay`](https://www.w3.org/TR/css-transitions-1/#propdef-transition-delay) | ✓ | WD | `transition-delay:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`transition-duration`](https://www.w3.org/TR/css-transitions-1/#propdef-transition-duration) | ✓ | WD | `transition-duration:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`transition-property`](https://www.w3.org/TR/css-transitions-1/#propdef-transition-property) | ✓ | WD | `transition-property:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`transition-timing-function`](https://www.w3.org/TR/css-transitions-1/#propdef-transition-timing-function) | ✓ | WD | `transition-timing:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |

### css-transitions-2 (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`transition-behavior`](https://www.w3.org/TR/css-transitions-2/#propdef-transition-behavior) | ✓ | WD | `transition-behavior:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |

### css-ui-3 (10/10)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`box-sizing`](https://www.w3.org/TR/css-ui-3/#propdef-box-sizing) | ✓ | REC | `box-sizing:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`caret-color`](https://www.w3.org/TR/css-ui-3/#propdef-caret-color) | ✓ | REC | `caret-color:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`cursor`](https://www.w3.org/TR/css-ui-3/#propdef-cursor) | ✓ | REC | `cursor:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`outline`](https://www.w3.org/TR/css-ui-3/#propdef-outline) | ✓ | REC | `outline:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`outline-color`](https://www.w3.org/TR/css-ui-3/#propdef-outline-color) | ✓ | REC | `outline-color:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`outline-offset`](https://www.w3.org/TR/css-ui-3/#propdef-outline-offset) | ✓ | REC | `outline-offset:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`outline-style`](https://www.w3.org/TR/css-ui-3/#propdef-outline-style) | ✓ | REC | `outline-style:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`outline-width`](https://www.w3.org/TR/css-ui-3/#propdef-outline-width) | ✓ | REC | `outline-width:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`resize`](https://www.w3.org/TR/css-ui-3/#propdef-resize) | ✓ | REC | `resize:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`text-overflow`](https://www.w3.org/TR/css-ui-3/#propdef-text-overflow) | ✓ | REC | `text-overflow:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |

### css-ui-4 (15/16)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`accent-color`](https://www.w3.org/TR/css-ui-4/#propdef-accent-color) | ✓ | WD | `accent-color:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`appearance`](https://www.w3.org/TR/css-ui-4/#propdef-appearance) | ✓ | WD | `appearance:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`caret`](https://www.w3.org/TR/css-ui-4/#propdef-caret) | × | WD | 不提供: shorthand 固定不新增;由 `caret-color`、`caret-shape`、`caret-animation` 承接或单独评审。 |
| [`caret-animation`](https://www.w3.org/TR/css-ui-4/#propdef-caret-animation) | ✓ | WD | `caret-animation:`; 支持 `auto`/`manual`、变量和全局关键字。 |
| [`caret-shape`](https://www.w3.org/TR/css-ui-4/#propdef-caret-shape) | ✓ | WD | `caret-shape:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`interactivity`](https://www.w3.org/TR/css-ui-4/#propdef-interactivity) | ✓ | WD | `interactivity:`; 支持 `auto`/`inert`、变量和全局关键字。 |
| [`interest-delay`](https://www.w3.org/TR/css-ui-4/#propdef-interest-delay) | ✓ | WD | `interest-delay:`; 支持 `normal`、时间、组合任意值、变量和全局关键字。 |
| [`interest-delay-end`](https://www.w3.org/TR/css-ui-4/#propdef-interest-delay-end) | ✓ | WD | `interest-delay-end:`; 支持 `normal`、时间、变量和全局关键字。 |
| [`interest-delay-start`](https://www.w3.org/TR/css-ui-4/#propdef-interest-delay-start) | ✓ | WD | `interest-delay-start:`; 支持 `normal`、时间、变量和全局关键字。 |
| [`nav-down`](https://www.w3.org/TR/css-ui-4/#propdef-nav-down) | ✓ | WD | `nav-down:`; 支持 `auto`、任意目标表达式、变量和全局关键字。 |
| [`nav-left`](https://www.w3.org/TR/css-ui-4/#propdef-nav-left) | ✓ | WD | `nav-left:`; 支持 `auto`、任意目标表达式、变量和全局关键字。 |
| [`nav-right`](https://www.w3.org/TR/css-ui-4/#propdef-nav-right) | ✓ | WD | `nav-right:`; 支持 `auto`、任意目标表达式、变量和全局关键字。 |
| [`nav-up`](https://www.w3.org/TR/css-ui-4/#propdef-nav-up) | ✓ | WD | `nav-up:`; 支持 `auto`、任意目标表达式、变量和全局关键字。 |
| [`pointer-events`](https://www.w3.org/TR/css-ui-4/#propdef-pointer-events) | ✓ | WD | `pointer-events:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`user-select`](https://www.w3.org/TR/css-ui-4/#propdef-user-select) | ✓ | WD | `user-select:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`window-drag`](https://drafts.csswg.org/css-ui-4/#propdef-window-drag) | ✓ | ED | `window-drag:`; 支持 `none`/`move`、变量和全局关键字。 |

### css-values-5 (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`interpolate-size`](https://www.w3.org/TR/css-values-5/#propdef-interpolate-size) | ✓ | WD | `interpolate-size:`; 支持 `numeric-only`/`allow-keywords`、变量和全局关键字。 |

### css-variables-1 (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`--*`](https://www.w3.org/TR/css-variables-1/#propdef-) | ✓ | CR | `$name:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |

### css-view-transitions-1 (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`view-transition-name`](https://www.w3.org/TR/css-view-transitions-1/#propdef-view-transition-name) | ✓ | CRD | `view-transition-name:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |

### css-view-transitions-2 (3/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`view-transition-class`](https://www.w3.org/TR/css-view-transitions-2/#propdef-view-transition-class) | ✓ | WD | `view-transition-class:`; 支持 `none`、自定义 ident、任意列表、变量和全局关键字。 |
| [`view-transition-group`](https://www.w3.org/TR/css-view-transitions-2/#propdef-view-transition-group) | ✓ | WD | `view-transition-group:`; 支持枚举、自定义 ident、变量和全局关键字。 |
| [`view-transition-scope`](https://drafts.csswg.org/css-view-transitions-2/#propdef-view-transition-scope) | ✓ | ED | `view-transition-scope:`; 支持 `none`/`all`、变量和全局关键字。 |

### css-viewport (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`zoom`](https://drafts.csswg.org/css-viewport/#propdef-zoom) | ✓ | ED | `zoom:`; 可考虑删除或降级: ED 且历史兼容意味强;如要压缩 `presetStandard`,可优先评估是否移到兼容专项。 |

### css-will-change-1 (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`will-change`](https://www.w3.org/TR/css-will-change-1/#propdef-will-change) | ✓ | CRD | `will-change:`; 建议保留: 已提供且属于 CRD 覆盖项,当前没有删除收益高于迁移成本的证据。 |

### css-writing-modes-3 (5/6)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`direction`](https://www.w3.org/TR/css-writing-modes-3/#propdef-direction) | ✓ | REC | `direction:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`glyph-orientation-vertical`](https://www.w3.org/TR/css-writing-modes-3/#propdef-glyph-orientation-vertical) | × | REC | 不提供: SVG/CSS 历史遗留;使用 `writing-mode:` 或 `text-orientation:`。 |
| [`text-combine-upright`](https://www.w3.org/TR/css-writing-modes-3/#propdef-text-combine-upright) | ✓ | REC | `text-combine-upright:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-orientation`](https://www.w3.org/TR/css-writing-modes-3/#propdef-text-orientation) | ✓ | REC | `text-orientation:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`unicode-bidi`](https://www.w3.org/TR/css-writing-modes-3/#propdef-unicode-bidi) | ✓ | REC | `unicode-bidi:`; 支持枚举、变量和全局关键字。 |
| [`writing-mode`](https://www.w3.org/TR/css-writing-modes-3/#propdef-writing-mode) | ✓ | REC | `writing-mode:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |

### css2 (1/5)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`page-break-after`](https://drafts.csswg.org/css2/#propdef-page-break-after) | × | ED | 不提供: 分页遗留属性;使用 `break-after:`。 |
| [`page-break-before`](https://drafts.csswg.org/css2/#propdef-page-break-before) | × | ED | 不提供: 分页遗留属性;使用 `break-before:`。 |
| [`page-break-inside`](https://drafts.csswg.org/css2/#propdef-page-break-inside) | × | ED | 不提供: 分页遗留属性;使用 `break-inside:`。 |
| [`property-name`](https://drafts.csswg.org/css2/#propdef-property-name) | × | ED | 不提供: W3C index 占位/历史条目,非实际可教学 CSS property。 |
| [`z-index`](https://drafts.csswg.org/css2/#propdef-z-index) | ✓ | ED | `z:`; 建议保留: 经典层叠属性;ED 来源只是索引指向 CSS2 draft,不建议删除。 |

### css3-exclusions (2/2)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`wrap-flow`](https://www.w3.org/TR/css3-exclusions/#propdef-wrap-flow) | ✓ | WD | `wrap-flow:`; 支持 `auto`/`both`/`start`/`end`/`minimum`/`maximum`/`clear`、变量、bracket 任意值和全局关键字。 |
| [`wrap-through`](https://www.w3.org/TR/css3-exclusions/#propdef-wrap-through) | ✓ | WD | `wrap-through:`; 支持 `wrap`/`none`、变量、bracket 任意值和全局关键字。 |

### fill-stroke-3 (11/28)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`fill`](https://www.w3.org/TR/fill-stroke-3/#propdef-fill) | ✓ | FPWD | `fill-color:`; 建议保留: SVG 基础 paint 属性;`fill-color:` 已是稳定 public utility,不建议删除。 |
| [`fill-break`](https://www.w3.org/TR/fill-stroke-3/#propdef-fill-break) | × | FPWD | 不提供: Fill/Stroke 新草案分层控制,浏览器证据不足。 |
| [`fill-color`](https://www.w3.org/TR/fill-stroke-3/#propdef-fill-color) | × | FPWD | 不提供: 与现有 `fill-color:` public utility 冲突;现有 utility 覆盖稳定 CSS `fill`。 |
| [`fill-image`](https://www.w3.org/TR/fill-stroke-3/#propdef-fill-image) | × | FPWD | 不提供: Fill/Stroke 新草案 paint layer longhand,浏览器证据不足。 |
| [`fill-opacity`](https://www.w3.org/TR/fill-stroke-3/#propdef-fill-opacity) | ✓ | FPWD | `fill-opacity:`; 建议保留: SVG paint/stroke 基础属性,学习价值明确,删除收益低。 |
| [`fill-origin`](https://www.w3.org/TR/fill-stroke-3/#propdef-fill-origin) | × | FPWD | 不提供: Fill/Stroke 新草案 paint layer longhand,浏览器证据不足。 |
| [`fill-position`](https://www.w3.org/TR/fill-stroke-3/#propdef-fill-position) | × | FPWD | 不提供: Fill/Stroke 新草案 paint layer longhand,浏览器证据不足。 |
| [`fill-repeat`](https://www.w3.org/TR/fill-stroke-3/#propdef-fill-repeat) | × | FPWD | 不提供: Fill/Stroke 新草案 paint layer longhand,浏览器证据不足。 |
| [`fill-rule`](https://www.w3.org/TR/fill-stroke-3/#propdef-fill-rule) | ✓ | FPWD | `fill-rule:`; 建议保留: SVG paint/stroke 基础属性,学习价值明确,删除收益低。 |
| [`fill-size`](https://www.w3.org/TR/fill-stroke-3/#propdef-fill-size) | × | FPWD | 不提供: Fill/Stroke 新草案 paint layer longhand,浏览器证据不足。 |
| [`stroke`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke) | ✓ | FPWD | `stroke-color:`; 建议保留: SVG 基础 paint 属性;使用 `stroke-color:` 命名可避免把颜色值误写成宽度。 |
| [`stroke-align`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-align) | × | FPWD | 不提供: stroke alignment 仍无现代浏览器支持证据,不适合默认 preset。 |
| [`stroke-break`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-break) | × | FPWD | 不提供: Fill/Stroke 新草案分层控制,浏览器证据不足。 |
| [`stroke-color`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-color) | × | FPWD | 不提供: 与现有 `stroke-color:` public utility 冲突;现有 utility 覆盖稳定 CSS `stroke`。 |
| [`stroke-dash-corner`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-dash-corner) | × | FPWD | 不提供: dash corner 新草案属性,浏览器证据不足。 |
| [`stroke-dash-justify`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-dash-justify) | × | FPWD | 不提供: dash adjust 新草案属性,浏览器证据不足。 |
| [`stroke-dasharray`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-dasharray) | ✓ | FPWD | `stroke-dasharray:`; 建议保留: SVG paint/stroke 基础属性,学习价值明确,删除收益低。 |
| [`stroke-dashoffset`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-dashoffset) | ✓ | FPWD | `stroke-dashoffset:`; 建议保留: SVG paint/stroke 基础属性,学习价值明确,删除收益低。 |
| [`stroke-image`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-image) | × | FPWD | 不提供: Fill/Stroke 新草案 paint layer longhand,浏览器证据不足。 |
| [`stroke-linecap`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-linecap) | ✓ | FPWD | `stroke-linecap:`; 建议保留: SVG paint/stroke 基础属性,学习价值明确,删除收益低。 |
| [`stroke-linejoin`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-linejoin) | ✓ | FPWD | `stroke-linejoin:`; 建议保留: SVG paint/stroke 基础属性,学习价值明确,删除收益低。 |
| [`stroke-miterlimit`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-miterlimit) | ✓ | FPWD | `stroke-miterlimit:`; 建议保留: SVG paint/stroke 基础属性,学习价值明确,删除收益低。 |
| [`stroke-opacity`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-opacity) | ✓ | FPWD | `stroke-opacity:`; 建议保留: SVG paint/stroke 基础属性,学习价值明确,删除收益低。 |
| [`stroke-origin`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-origin) | × | FPWD | 不提供: Fill/Stroke 新草案 paint layer longhand,浏览器证据不足。 |
| [`stroke-position`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-position) | × | FPWD | 不提供: Fill/Stroke 新草案 paint layer longhand,浏览器证据不足。 |
| [`stroke-repeat`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-repeat) | × | FPWD | 不提供: Fill/Stroke 新草案 paint layer longhand,浏览器证据不足。 |
| [`stroke-size`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-size) | × | FPWD | 不提供: Fill/Stroke 新草案 paint layer longhand,浏览器证据不足。 |
| [`stroke-width`](https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-width) | ✓ | FPWD | `stroke-width:`; 建议保留: SVG paint/stroke 基础属性,学习价值明确,删除收益低。 |

### filter-effects-1 (5/5)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`color-interpolation-filters`](https://www.w3.org/TR/filter-effects-1/#propdef-color-interpolation-filters) | ✓ | WD | `color-interpolation-filters:`; 建议保留: SVG/filter 色彩属性已成组实现,补全 filter effects 学习面。 |
| [`filter`](https://www.w3.org/TR/filter-effects-1/#propdef-filter) | ✓ | WD | `filter:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`flood-color`](https://www.w3.org/TR/filter-effects-1/#propdef-flood-color) | ✓ | WD | `flood-color:`; 建议保留: SVG/filter 色彩属性已成组实现,补全 filter effects 学习面。 |
| [`flood-opacity`](https://www.w3.org/TR/filter-effects-1/#propdef-flood-opacity) | ✓ | WD | `flood-opacity:`; 建议保留: SVG/filter alpha 属性已成组实现,补全 filter effects 学习面。 |
| [`lighting-color`](https://www.w3.org/TR/filter-effects-1/#propdef-lighting-color) | ✓ | WD | `lighting-color:`; 建议保留: SVG/filter 光源颜色属性已成组实现,补全 filter effects 学习面。 |

### motion-1 (5/6)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`offset`](https://www.w3.org/TR/motion-1/#propdef-offset) | × | WD | 不提供: shorthand 固定不新增;由 `offset-*` longhand 项承接。 |
| [`offset-anchor`](https://www.w3.org/TR/motion-1/#propdef-offset-anchor) | ✓ | WD | `offset-anchor:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`offset-distance`](https://www.w3.org/TR/motion-1/#propdef-offset-distance) | ✓ | WD | `offset-distance:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`offset-path`](https://www.w3.org/TR/motion-1/#propdef-offset-path) | ✓ | WD | `offset-path:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`offset-position`](https://www.w3.org/TR/motion-1/#propdef-offset-position) | ✓ | WD | `offset-position:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`offset-rotate`](https://www.w3.org/TR/motion-1/#propdef-offset-rotate) | ✓ | WD | `offset-rotate:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |

### scroll-animations-1 (11/11)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`animation-range`](https://www.w3.org/TR/scroll-animations-1/#propdef-animation-range) | ✓ | WD | `animation-range:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`animation-range-end`](https://www.w3.org/TR/scroll-animations-1/#propdef-animation-range-end) | ✓ | WD | `animation-range-end:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`animation-range-start`](https://www.w3.org/TR/scroll-animations-1/#propdef-animation-range-start) | ✓ | WD | `animation-range-start:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`scroll-timeline`](https://www.w3.org/TR/scroll-animations-1/#propdef-scroll-timeline) | ✓ | WD | `scroll-timeline:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`scroll-timeline-axis`](https://www.w3.org/TR/scroll-animations-1/#propdef-scroll-timeline-axis) | ✓ | WD | `scroll-timeline-axis:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`scroll-timeline-name`](https://www.w3.org/TR/scroll-animations-1/#propdef-scroll-timeline-name) | ✓ | WD | `scroll-timeline-name:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`timeline-scope`](https://www.w3.org/TR/scroll-animations-1/#propdef-timeline-scope) | ✓ | WD | `timeline-scope:`; 支持 `none`、dashed-ident 列表、变量、bracket 任意值和全局关键字。 |
| [`view-timeline`](https://www.w3.org/TR/scroll-animations-1/#propdef-view-timeline) | ✓ | WD | `view-timeline:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`view-timeline-axis`](https://www.w3.org/TR/scroll-animations-1/#propdef-view-timeline-axis) | ✓ | WD | `view-timeline-axis:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`view-timeline-inset`](https://www.w3.org/TR/scroll-animations-1/#propdef-view-timeline-inset) | ✓ | WD | `view-timeline-inset:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`view-timeline-name`](https://www.w3.org/TR/scroll-animations-1/#propdef-view-timeline-name) | ✓ | WD | `view-timeline-name:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |

### svg-markers (3/8)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`marker`](https://www.w3.org/TR/svg-markers/#MarkerProperty) | × | FPWD | 不提供: shorthand 固定不新增;由 `marker-start`、`marker-mid`、`marker-end` 承接。 |
| [`marker-end`](https://www.w3.org/TR/svg-markers/#MarkerEndProperty) | ✓ | FPWD | `svg-marker-end:` → `marker-end`; 建议保留: SVG vertex marker longhand,支持 `none`、`url(...)`、任意值、变量和全局关键字。 |
| [`marker-knockout-left`](https://www.w3.org/TR/svg-markers/#MarkerKnockoutLeftProperty) | × | FPWD | 不提供: SVG marker knockout 专项能力,浏览器/教学证据不足。 |
| [`marker-knockout-right`](https://www.w3.org/TR/svg-markers/#MarkerKnockoutRightProperty) | × | FPWD | 不提供: SVG marker knockout 专项能力,浏览器/教学证据不足。 |
| [`marker-mid`](https://www.w3.org/TR/svg-markers/#MarkerMidProperty) | ✓ | FPWD | `svg-marker-mid:` → `marker-mid`; 建议保留: SVG vertex marker longhand,支持 `none`、`url(...)`、任意值、变量和全局关键字。 |
| [`marker-pattern`](https://www.w3.org/TR/svg-markers/#MarkerPatternProperty) | × | FPWD | 不提供: SVG marker pattern 专项能力,浏览器/教学证据不足。 |
| [`marker-segment`](https://www.w3.org/TR/svg-markers/#MarkerSegmentProperty) | × | FPWD | 不提供: SVG marker segment 专项能力,浏览器/教学证据不足。 |
| [`marker-start`](https://www.w3.org/TR/svg-markers/#MarkerStartProperty) | ✓ | FPWD | `svg-marker-start:` → `marker-start`; 建议保留: SVG vertex marker longhand,支持 `none`、`url(...)`、任意值、变量和全局关键字。 |

### svg-strokes (0/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`stroke-alignment`](https://www.w3.org/TR/svg-strokes/#StrokeAlignmentProperty) | × | FPWD | 不提供: 旧 FPWD 命名,新草案对应 `stroke-align`;未通过证据门槛。 |
| [`stroke-dashadjust`](https://www.w3.org/TR/svg-strokes/#StrokeDashadjustProperty) | × | FPWD | 不提供: 旧 FPWD 命名,新草案对应 `stroke-dash-justify`;未通过证据门槛。 |
| [`stroke-dashcorner`](https://www.w3.org/TR/svg-strokes/#StrokeDashcornerProperty) | × | FPWD | 不提供: 旧 FPWD 命名,新草案对应 `stroke-dash-corner`;未通过证据门槛。 |
