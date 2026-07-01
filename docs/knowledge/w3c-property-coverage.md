# W3C Property Coverage

本文件是 TeaCSS 对 W3C CSS property 的知识库快照,用于讨论 Storybook 与 `presetStandard` 的覆盖边界。矩阵按 W3C spec/module 分组;历史/遗留风险项保留在原所属 module 中,用 `×` 和备注说明不提供理由。

来源:

- W3C property 列表来自 [`stories/_shared/w3cCssPropertyLinks.generated.ts`](../../stories/_shared/w3cCssPropertyLinks.generated.ts),由 `https://www.w3.org/Style/CSS/all-properties.en.json` 生成。`W3C 状态` 使用同一份 W3C property index 中被选中条目的 `status` 字段。
- TeaCSS 覆盖状态以 `packages-presets/preset-standard/src/rules` 为主:从规则静态项、动态规则 `autocomplete` 样例、`rules/*.test.ts` 断言 token 生成 CSS,提取实际 emitted CSS declaration property,并补入规则代码明确实现的 W3C property 概念(例如 `line-clamp` 的兼容输出、`transition` 的 longhand 组合输出)。Storybook vocab 只作为辅助参考,不能作为覆盖上限。
- `FPWD`/`ED` 证据门槛参考 MDN Web Docs、Can I Use、Chrome Platform Status 等公开实现/生态信号;没有足够证据时默认不进入 `presetStandard`。

统计时间:2026-07-01。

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
- `TeaCSS` 列出现 `×` 表示 TeaCSS 已经明确不提供。当前包括已定下不新增规则的 unsupported W3C shorthand、已经决定不提供的历史/遗留风险项,以及未通过 FPWD 证据门槛的旧草案命名项。
- `TeaCSS` 列为空表示还没有最终决策;当前快照已经把所有 property 补成了 `✓`、`待提供` 或 `×`。
- `W3C 状态` 是 W3C property index 的阶段码,例如 `REC`、`CR`、`CRD`、`WD`、`FPWD`、`ED`、`NOTE`;它不随 TeaCSS 是否已提供而改变。
- `备注` 列在 `✓` 行保留当前可用于学习或实现该 W3C property 的最直接 TeaCSS utility 前缀,并补充保留/复核/删除降级建议。如果同一 property 还能被方向/组合工具间接输出,总属性行只记录最直接入口,方向/子属性入口放在对应 W3C property 行。若已有重命名 spec,备注同时写当前名称和目标名称。`待提供` 行写明建议名称和建议提供理由;`×` 行写明不提供理由。

## 总览

| 分类 | 数量 | 说明 |
|---|---:|---|
| W3C property 总数 | 724 | 来自 generated W3C property map |
| TeaCSS 已提供 | 378 | 表格中以 `✓` 标记;备注列同时给出保留、复核或删除降级建议 |
| TeaCSS 待提供 | 263 | 表格中以 `待提供` 标记,来自 `WD`/`CRD`/`CR`/`REC` 中剔除历史/遗留风险和 fixed unsupported shorthand 后的未提供项,以及已通过证据门槛的 `FPWD`/`ED` 项 |
| TeaCSS 明确不提供 | 83 | 表格中以 `×` 标记,包括 unsupported W3C shorthand、历史/遗留风险项和未通过证据门槛的 `FPWD`/`ED`/`NOTE` 项 |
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
| 已提供且建议保留 | 373 | 当前删除收益低于学习价值和迁移成本 |
| 已提供但建议复核 | 4 | 兼容输出、既有 shorthand 或复合工具间接输出,删除前需确认替代 |
| 已提供可考虑删除或降级 | 1 | 当前是 `zoom`,如需压缩 `presetStandard` 可优先评估 |
| shorthand 固定不新增 | 19 | 当前明确不新增 TeaCSS 规则 |
| 历史/遗留风险 | 21 | 已明确不进入 `presetStandard` |
| FPWD/ED 证据门槛通过 | 19 | 有实现/生态证据且适合教学,建议进入 `待提供` |
| FPWD/ED/NOTE 证据门槛未通过 | 43 | 旧命名、占位项、NOTE、实现证据弱或与现有 public utility 冲突 |
| 冷门/专项待提供 | 60 | 已决定需要提供,但实现批次可按专项场景和教学价值排序 |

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

### css-anchor-position-1 (5/10)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`align-self`](https://www.w3.org/TR/css-anchor-position-1/#propdef-align-self) | ✓ | WD | `align-self:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |
| [`anchor-name`](https://www.w3.org/TR/css-anchor-position-1/#propdef-anchor-name) | ✓ | WD | `anchor-name:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |
| [`anchor-scope`](https://www.w3.org/TR/css-anchor-position-1/#propdef-anchor-scope) | 待提供 | WD | 建议名称: `anchor-scope:`; 建议提供: Anchor Positioning 是现代浮层定位能力,可与现有 `anchor-*` / `position-*` 规则成组教学。 |
| [`justify-self`](https://www.w3.org/TR/css-anchor-position-1/#propdef-justify-self) | ✓ | WD | `justify-self:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |
| [`position-anchor`](https://www.w3.org/TR/css-anchor-position-1/#propdef-position-anchor) | ✓ | WD | `position-anchor:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |
| [`position-area`](https://www.w3.org/TR/css-anchor-position-1/#propdef-position-area) | ✓ | WD | `position-area:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |
| [`position-try`](https://www.w3.org/TR/css-anchor-position-1/#propdef-position-try) | × | WD | 不提供: shorthand 固定不新增;由 `position-try-fallbacks:` 和 `position-try-order:` 承接。 |
| [`position-try-fallbacks`](https://www.w3.org/TR/css-anchor-position-1/#propdef-position-try-fallbacks) | 待提供 | WD | 建议名称: `position-try-fallbacks:`; 建议提供: Anchor Positioning 是现代浮层定位能力,可与现有 `anchor-*` / `position-*` 规则成组教学。 |
| [`position-try-order`](https://www.w3.org/TR/css-anchor-position-1/#propdef-position-try-order) | 待提供 | WD | 建议名称: `position-try-order:`; 建议提供: Anchor Positioning 是现代浮层定位能力,可与现有 `anchor-*` / `position-*` 规则成组教学。 |
| [`position-visibility`](https://www.w3.org/TR/css-anchor-position-1/#propdef-position-visibility) | 待提供 | WD | 建议名称: `position-vis:`; 建议提供: Anchor Positioning 是现代浮层定位能力,可与现有 `anchor-*` / `position-*` 规则成组教学。 |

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

### css-backgrounds-4 (8/18)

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
| [`background-position-x`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-position-x) | 待提供 | FPWD | 建议名称: `bg-position-x:`; 建议提供: 物理轴背景位置已有 MDN/生态证据,适合作为 `bg-position-x:`。 |
| [`background-position-y`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-position-y) | 待提供 | FPWD | 建议名称: `bg-position-y:`; 建议提供: 物理轴背景位置已有 MDN/生态证据,适合作为 `bg-position-y:`。 |
| [`background-repeat`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-repeat) | ✓ | FPWD | `bg-repeat:`; 建议保留: 背景 longhand 是 CSS 入门核心能力,与 Storybook 学习目标高度一致。 |
| [`background-repeat-block`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-repeat-block) | × | FPWD | 不提供: 逻辑轴背景 repeat 证据不足;`bg-repeat:` 已覆盖可教学的 repeat 语义。 |
| [`background-repeat-inline`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-repeat-inline) | × | FPWD | 不提供: 逻辑轴背景 repeat 证据不足;`bg-repeat:` 已覆盖可教学的 repeat 语义。 |
| [`background-repeat-x`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-repeat-x) | × | FPWD | 不提供: 独立 longhand 仍实验;使用已支持的 `bg-repeat:x` / `bg-repeat:repeat-x`。 |
| [`background-repeat-y`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-repeat-y) | × | FPWD | 不提供: 独立 longhand 仍实验;使用已支持的 `bg-repeat:y` / `bg-repeat:repeat-y`。 |
| [`background-size`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-size) | ✓ | FPWD | `bg-size:`; 建议保留: 背景 longhand 是 CSS 入门核心能力,与 Storybook 学习目标高度一致。 |
| [`background-tbd`](https://www.w3.org/TR/css-backgrounds-4/#propdef-background-tbd) | × | FPWD | 不提供: W3C 草案占位项,不是稳定可教学 property。 |

### css-borders-4 (60/120)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`border`](https://www.w3.org/TR/css-borders-4/#propdef-border) | ✓ | WD | `border:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-block`](https://www.w3.org/TR/css-borders-4/#propdef-border-block) | ✓ | WD | `border-y:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-block-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-clip) | 待提供 | WD | 建议名称: `border-y-clip:`; 建议提供: border clipping 属于 Borders Level 4 长属性,可低优先级成组补齐。 |
| [`border-block-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-color) | ✓ | WD | `border-y-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-block-end`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-end) | ✓ | WD | `border-be:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-block-end-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-end-clip) | 待提供 | WD | 建议名称: `border-be-clip:`; 建议提供: border clipping 属于 Borders Level 4 长属性,可低优先级成组补齐。 |
| [`border-block-end-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-end-color) | ✓ | WD | `border-be-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-block-end-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-end-radius) | 待提供 | WD | 建议名称: `rounded-be:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`border-block-end-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-end-style) | ✓ | WD | `border-be-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-block-end-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-end-width) | ✓ | WD | `border-be-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-block-start`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-start) | ✓ | WD | `border-bs:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-block-start-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-start-clip) | 待提供 | WD | 建议名称: `border-bs-clip:`; 建议提供: border clipping 属于 Borders Level 4 长属性,可低优先级成组补齐。 |
| [`border-block-start-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-start-color) | ✓ | WD | `border-bs-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-block-start-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-start-radius) | 待提供 | WD | 建议名称: `rounded-bs:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`border-block-start-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-start-style) | ✓ | WD | `border-bs-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-block-start-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-start-width) | ✓ | WD | `border-bs-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-block-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-style) | ✓ | WD | `border-y-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-block-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-block-width) | ✓ | WD | `border-y-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-bottom`](https://www.w3.org/TR/css-borders-4/#propdef-border-bottom) | ✓ | WD | `border-b:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-bottom-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-clip) | 待提供 | WD | 建议名称: `border-b-clip:`; 建议提供: border clipping 属于 Borders Level 4 长属性,可低优先级成组补齐。 |
| [`border-bottom-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-color) | ✓ | WD | `border-b-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-bottom-left-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-left-radius) | ✓ | WD | `rounded-bl:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-bottom-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-radius) | 待提供 | WD | 建议名称: `rounded-b:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`border-bottom-right-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-right-radius) | ✓ | WD | `rounded-br:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-bottom-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-style) | ✓ | WD | `border-b-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-bottom-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-width) | ✓ | WD | `border-b-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-clip) | 待提供 | WD | 建议名称: `border-clip:`; 建议提供: border clipping 属于 Borders Level 4 长属性,可低优先级成组补齐。 |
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
| [`border-inline-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-clip) | 待提供 | WD | 建议名称: `border-x-clip:`; 建议提供: border clipping 属于 Borders Level 4 长属性,可低优先级成组补齐。 |
| [`border-inline-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-color) | ✓ | WD | `border-x-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline-end`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end) | ✓ | WD | `border-ie:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-inline-end-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end-clip) | 待提供 | WD | 建议名称: `border-ie-clip:`; 建议提供: border clipping 属于 Borders Level 4 长属性,可低优先级成组补齐。 |
| [`border-inline-end-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end-color) | ✓ | WD | `border-ie-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline-end-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end-radius) | 待提供 | WD | 建议名称: `rounded-ie:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`border-inline-end-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end-style) | ✓ | WD | `border-ie-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline-end-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end-width) | ✓ | WD | `border-ie-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline-start`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start) | ✓ | WD | `border-is:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-inline-start-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start-clip) | 待提供 | WD | 建议名称: `border-is-clip:`; 建议提供: border clipping 属于 Borders Level 4 长属性,可低优先级成组补齐。 |
| [`border-inline-start-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start-color) | ✓ | WD | `border-is-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline-start-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start-radius) | 待提供 | WD | 建议名称: `rounded-is:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`border-inline-start-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start-style) | ✓ | WD | `border-is-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline-start-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start-width) | ✓ | WD | `border-is-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-style) | ✓ | WD | `border-x-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-inline-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-inline-width) | ✓ | WD | `border-x-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-left`](https://www.w3.org/TR/css-borders-4/#propdef-border-left) | ✓ | WD | `border-l:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-left-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-left-clip) | 待提供 | WD | 建议名称: `border-l-clip:`; 建议提供: border clipping 属于 Borders Level 4 长属性,可低优先级成组补齐。 |
| [`border-left-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-left-color) | ✓ | WD | `border-l-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-left-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-left-radius) | 待提供 | WD | 建议名称: `rounded-l:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`border-left-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-left-style) | ✓ | WD | `border-l-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-left-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-left-width) | ✓ | WD | `border-l-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-limit`](https://www.w3.org/TR/css-borders-4/#propdef-border-limit) | 待提供 | WD | 建议名称: `border-limit:`; 建议提供: Borders Level 4 视觉属性,与现有 border 体系成组,可低优先级实现。 |
| [`border-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-radius) | ✓ | WD | `rounded:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-right`](https://www.w3.org/TR/css-borders-4/#propdef-border-right) | ✓ | WD | `border-r:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-right-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-right-clip) | 待提供 | WD | 建议名称: `border-r-clip:`; 建议提供: border clipping 属于 Borders Level 4 长属性,可低优先级成组补齐。 |
| [`border-right-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-right-color) | ✓ | WD | `border-r-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-right-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-right-radius) | 待提供 | WD | 建议名称: `rounded-r:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`border-right-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-right-style) | ✓ | WD | `border-r-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-right-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-right-width) | ✓ | WD | `border-r-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-shape`](https://www.w3.org/TR/css-borders-4/#propdef-border-shape) | 待提供 | WD | 建议名称: `border-shape:`; 建议提供: Borders Level 4 视觉属性,与现有 border 体系成组,可低优先级实现。 |
| [`border-start-end-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-start-end-radius) | ✓ | WD | `rounded-bs-ie:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-start-start-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-start-start-radius) | ✓ | WD | `rounded-bs-is:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-style) | ✓ | WD | `border-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-top`](https://www.w3.org/TR/css-borders-4/#propdef-border-top) | ✓ | WD | `border-t:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`border-top-clip`](https://www.w3.org/TR/css-borders-4/#propdef-border-top-clip) | 待提供 | WD | 建议名称: `border-t-clip:`; 建议提供: border clipping 属于 Borders Level 4 长属性,可低优先级成组补齐。 |
| [`border-top-color`](https://www.w3.org/TR/css-borders-4/#propdef-border-top-color) | ✓ | WD | `border-t-color:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-top-left-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-top-left-radius) | ✓ | WD | `rounded-tl:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-top-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-top-radius) | 待提供 | WD | 建议名称: `rounded-t:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`border-top-right-radius`](https://www.w3.org/TR/css-borders-4/#propdef-border-top-right-radius) | ✓ | WD | `rounded-tr:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-top-style`](https://www.w3.org/TR/css-borders-4/#propdef-border-top-style) | ✓ | WD | `border-t-style:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-top-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-top-width) | ✓ | WD | `border-t-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`border-width`](https://www.w3.org/TR/css-borders-4/#propdef-border-width) | ✓ | WD | `border-width:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`box-shadow`](https://www.w3.org/TR/css-borders-4/#propdef-box-shadow) | ✓ | WD | `box-shadow:`; 建议保留: border/rounded/outline 基础视觉能力,当前规则体系已稳定。 |
| [`box-shadow-blur`](https://www.w3.org/TR/css-borders-4/#propdef-box-shadow-blur) | 待提供 | WD | 建议名称: `box-shadow-blur:`; 建议提供: `box-shadow` longhand 有助于拆解阴影模型,可与现有 shadow 规则成组补齐。 |
| [`box-shadow-color`](https://www.w3.org/TR/css-borders-4/#propdef-box-shadow-color) | 待提供 | WD | 建议名称: `box-shadow-color:`; 建议提供: `box-shadow` longhand 有助于拆解阴影模型,可与现有 shadow 规则成组补齐。 |
| [`box-shadow-offset`](https://www.w3.org/TR/css-borders-4/#propdef-box-shadow-offset) | 待提供 | WD | 建议名称: `box-shadow-offset:`; 建议提供: `box-shadow` longhand 有助于拆解阴影模型,可与现有 shadow 规则成组补齐。 |
| [`box-shadow-position`](https://www.w3.org/TR/css-borders-4/#propdef-box-shadow-position) | 待提供 | WD | 建议名称: `box-shadow-position:`; 建议提供: `box-shadow` longhand 有助于拆解阴影模型,可与现有 shadow 规则成组补齐。 |
| [`box-shadow-spread`](https://www.w3.org/TR/css-borders-4/#propdef-box-shadow-spread) | 待提供 | WD | 建议名称: `box-shadow-spread:`; 建议提供: `box-shadow` longhand 有助于拆解阴影模型,可与现有 shadow 规则成组补齐。 |
| [`corner`](https://www.w3.org/TR/css-borders-4/#propdef-corner) | 待提供 | WD | 建议名称: `corner:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-block-end`](https://www.w3.org/TR/css-borders-4/#propdef-corner-block-end) | 待提供 | WD | 建议名称: `corner-be:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-block-end-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-block-end-shape) | 待提供 | WD | 建议名称: `corner-be-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-block-start`](https://www.w3.org/TR/css-borders-4/#propdef-corner-block-start) | 待提供 | WD | 建议名称: `corner-bs:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-block-start-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-block-start-shape) | 待提供 | WD | 建议名称: `corner-bs-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-bottom`](https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom) | 待提供 | WD | 建议名称: `corner-b:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-bottom-left`](https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom-left) | 待提供 | WD | 建议名称: `corner-bl:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-bottom-left-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom-left-shape) | 待提供 | WD | 建议名称: `corner-bl-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-bottom-right`](https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom-right) | 待提供 | WD | 建议名称: `corner-br:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-bottom-right-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom-right-shape) | 待提供 | WD | 建议名称: `corner-br-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-bottom-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom-shape) | 待提供 | WD | 建议名称: `corner-b-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-end-end`](https://www.w3.org/TR/css-borders-4/#propdef-corner-end-end) | 待提供 | WD | 建议名称: `corner-be-ie:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-end-end-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-end-end-shape) | 待提供 | WD | 建议名称: `corner-be-ie-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-end-start`](https://www.w3.org/TR/css-borders-4/#propdef-corner-end-start) | 待提供 | WD | 建议名称: `corner-be-is:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-end-start-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-end-start-shape) | 待提供 | WD | 建议名称: `corner-be-is-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-inline-end`](https://www.w3.org/TR/css-borders-4/#propdef-corner-inline-end) | 待提供 | WD | 建议名称: `corner-ie:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-inline-end-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-inline-end-shape) | 待提供 | WD | 建议名称: `corner-ie-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-inline-start`](https://www.w3.org/TR/css-borders-4/#propdef-corner-inline-start) | 待提供 | WD | 建议名称: `corner-is:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-inline-start-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-inline-start-shape) | 待提供 | WD | 建议名称: `corner-is-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-left`](https://www.w3.org/TR/css-borders-4/#propdef-corner-left) | 待提供 | WD | 建议名称: `corner-l:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-left-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-left-shape) | 待提供 | WD | 建议名称: `corner-l-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-right`](https://www.w3.org/TR/css-borders-4/#propdef-corner-right) | 待提供 | WD | 建议名称: `corner-r:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-right-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-right-shape) | 待提供 | WD | 建议名称: `corner-r-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-shape) | 待提供 | WD | 建议名称: `corner-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-start-end`](https://www.w3.org/TR/css-borders-4/#propdef-corner-start-end) | 待提供 | WD | 建议名称: `corner-bs-ie:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-start-end-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-start-end-shape) | 待提供 | WD | 建议名称: `corner-bs-ie-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-start-start`](https://www.w3.org/TR/css-borders-4/#propdef-corner-start-start) | 待提供 | WD | 建议名称: `corner-bs-is:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-start-start-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-start-start-shape) | 待提供 | WD | 建议名称: `corner-bs-is-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-top`](https://www.w3.org/TR/css-borders-4/#propdef-corner-top) | 待提供 | WD | 建议名称: `corner-t:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-top-left`](https://www.w3.org/TR/css-borders-4/#propdef-corner-top-left) | 待提供 | WD | 建议名称: `corner-tl:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-top-left-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-top-left-shape) | 待提供 | WD | 建议名称: `corner-tl-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-top-right`](https://www.w3.org/TR/css-borders-4/#propdef-corner-top-right) | 待提供 | WD | 建议名称: `corner-tr:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-top-right-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-top-right-shape) | 待提供 | WD | 建议名称: `corner-tr-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |
| [`corner-top-shape`](https://www.w3.org/TR/css-borders-4/#propdef-corner-top-shape) | 待提供 | WD | 建议名称: `corner-t-shape:`; 建议提供: corner/radius 扩展与现有 `rounded*` 规则相关,适合成组补齐。 |

### css-box-4 (10/11)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`margin`](https://www.w3.org/TR/css-box-4/#propdef-margin) | ✓ | WD | `m:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`margin-bottom`](https://www.w3.org/TR/css-box-4/#propdef-margin-bottom) | ✓ | WD | `mb:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`margin-left`](https://www.w3.org/TR/css-box-4/#propdef-margin-left) | ✓ | WD | `ml:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`margin-right`](https://www.w3.org/TR/css-box-4/#propdef-margin-right) | ✓ | WD | `mr:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`margin-top`](https://www.w3.org/TR/css-box-4/#propdef-margin-top) | ✓ | WD | `mt:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`margin-trim`](https://www.w3.org/TR/css-box-4/#propdef-margin-trim) | 待提供 | WD | 建议名称: `margin-trim:`; 建议提供: Margin trimming 是布局边界常见需求,与 spacing 和版面教学关联高。 |
| [`padding`](https://www.w3.org/TR/css-box-4/#propdef-padding) | ✓ | WD | `p:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`padding-bottom`](https://www.w3.org/TR/css-box-4/#propdef-padding-bottom) | ✓ | WD | `pb:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`padding-left`](https://www.w3.org/TR/css-box-4/#propdef-padding-left) | ✓ | WD | `pl:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`padding-right`](https://www.w3.org/TR/css-box-4/#propdef-padding-right) | ✓ | WD | `pr:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`padding-top`](https://www.w3.org/TR/css-box-4/#propdef-padding-top) | ✓ | WD | `pt:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |

### css-break-4 (4/7)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`box-decoration-break`](https://www.w3.org/TR/css-break-4/#propdef-box-decoration-break) | ✓ | FPWD | `box-decoration:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`break-after`](https://www.w3.org/TR/css-break-4/#propdef-break-after) | ✓ | FPWD | `break-after:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`break-before`](https://www.w3.org/TR/css-break-4/#propdef-break-before) | ✓ | FPWD | `break-before:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`break-inside`](https://www.w3.org/TR/css-break-4/#propdef-break-inside) | ✓ | FPWD | `break-inside:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`margin-break`](https://www.w3.org/TR/css-break-4/#propdef-margin-break) | × | FPWD | 不提供: 分页边距控制实现证据弱,新手教学价值低。 |
| [`orphans`](https://www.w3.org/TR/css-break-4/#propdef-orphans) | 待提供 | FPWD | 建议名称: `orphans:`; 建议提供: 排版/分页概念稳定,值模型简单,适合与 `widows` 成对教学。 |
| [`widows`](https://www.w3.org/TR/css-break-4/#propdef-widows) | 待提供 | FPWD | 建议名称: `widows:`; 建议提供: 排版/分页概念稳定,值模型简单,适合与 `orphans` 成对教学。 |

### css-cascade-5 (0/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`all`](https://www.w3.org/TR/css-cascade-5/#propdef-all) | 待提供 | CR | 建议名称: `all:`; 建议提供: `all` 能教学 cascade 重置和全局关键字,适合补一个显式规则。 |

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

### css-color-hdr-1 (0/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`dynamic-range-limit`](https://www.w3.org/TR/css-color-hdr-1/#propdef-dynamic-range-limit) | 待提供 | WD | 建议名称: `dynamic-range-limit:`; 建议提供: HDR 色彩控制属于新显示能力,先低优先级纳入以便文档覆盖完整。 |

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

### css-content-3 (2/6)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`bookmark-label`](https://www.w3.org/TR/css-content-3/#propdef-bookmark-label) | 待提供 | WD | 建议名称: `bookmark-label:`; 建议提供: Generated Content / paged media 属性属于 W3C WD,适合低优先级专项教学。 |
| [`bookmark-level`](https://www.w3.org/TR/css-content-3/#propdef-bookmark-level) | 待提供 | WD | 建议名称: `bookmark-level:`; 建议提供: Generated Content / paged media 属性属于 W3C WD,适合低优先级专项教学。 |
| [`bookmark-state`](https://www.w3.org/TR/css-content-3/#propdef-bookmark-state) | 待提供 | WD | 建议名称: `bookmark-state:`; 建议提供: Generated Content / paged media 属性属于 W3C WD,适合低优先级专项教学。 |
| [`content`](https://www.w3.org/TR/css-content-3/#propdef-content) | ✓ | WD | `content:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`quotes`](https://www.w3.org/TR/css-content-3/#propdef-quotes) | ✓ | WD | `quotes:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`string-set`](https://www.w3.org/TR/css-content-3/#propdef-string-set) | 待提供 | WD | 建议名称: `string-set:`; 建议提供: Generated Content / paged media 属性属于 W3C WD,适合低优先级专项教学。 |

### css-display-3 (3/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`display`](https://www.w3.org/TR/css-display-3/#propdef-display) | ✓ | CRD | `display:`; 建议保留: 已提供且属于 CRD 覆盖项,当前没有删除收益高于迁移成本的证据。 |
| [`order`](https://www.w3.org/TR/css-display-3/#propdef-order) | ✓ | CRD | `order:`; 建议保留: 已提供且属于 CRD 覆盖项,当前没有删除收益高于迁移成本的证据。 |
| [`visibility`](https://www.w3.org/TR/css-display-3/#propdef-visibility) | ✓ | CRD | `vis:`; 建议保留: 已提供且属于 CRD 覆盖项,当前没有删除收益高于迁移成本的证据。 |

### css-display-4 (0/2)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`reading-flow`](https://www.w3.org/TR/css-display-4/#propdef-reading-flow) | 待提供 | WD | 建议名称: `reading-flow:`; 建议提供: reading order 属性服务无障碍阅读顺序,与 display/layout 教学相关。 |
| [`reading-order`](https://www.w3.org/TR/css-display-4/#propdef-reading-order) | 待提供 | WD | 建议名称: `reading-order:`; 建议提供: reading order 属性服务无障碍阅读顺序,与 display/layout 教学相关。 |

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

### css-fonts-4 (15/26)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`font`](https://www.w3.org/TR/css-fonts-4/#propdef-font) | × | WD | 不提供: shorthand 固定不新增;由字体 longhand 项承接或单独评审。 |
| [`font-family`](https://www.w3.org/TR/css-fonts-4/#propdef-font-family) | ✓ | WD | `font-family:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-feature-settings`](https://www.w3.org/TR/css-fonts-4/#propdef-font-feature-settings) | ✓ | WD | `font-feature:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-kerning`](https://www.w3.org/TR/css-fonts-4/#propdef-font-kerning) | ✓ | WD | `font-kerning:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-language-override`](https://www.w3.org/TR/css-fonts-4/#propdef-font-language-override) | 待提供 | WD | 建议名称: `font-language-override:`; 建议提供: 字体渲染与可变字体相关 longhand,与现有 font 规则成组补齐。 |
| [`font-optical-sizing`](https://www.w3.org/TR/css-fonts-4/#propdef-font-optical-sizing) | ✓ | WD | `font-optical-sizing:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-palette`](https://www.w3.org/TR/css-fonts-4/#propdef-font-palette) | 待提供 | WD | 建议名称: `font-palette:`; 建议提供: 字体渲染与可变字体相关 longhand,与现有 font 规则成组补齐。 |
| [`font-size`](https://www.w3.org/TR/css-fonts-4/#propdef-font-size) | ✓ | WD | `font-size:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-size-adjust`](https://www.w3.org/TR/css-fonts-4/#propdef-font-size-adjust) | ✓ | WD | `font-size-adjust:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-style`](https://www.w3.org/TR/css-fonts-4/#propdef-font-style) | ✓ | WD | `font-style:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-synthesis`](https://www.w3.org/TR/css-fonts-4/#propdef-font-synthesis) | × | WD | 不提供: W3C 明确定义为 shorthand,按固定决策不新增并建议后续从 `presetStandard` 移除;由 `font-synthesis-weight:`、`font-synthesis-style:`、`font-synthesis-small-caps:`、`font-synthesis-position:` 承接。 |
| [`font-synthesis-position`](https://www.w3.org/TR/css-fonts-4/#propdef-font-synthesis-position) | 待提供 | WD | 建议名称: `font-synthesis-position:`; 建议提供: 字体渲染与可变字体相关 longhand,与现有 font 规则成组补齐。 |
| [`font-synthesis-small-caps`](https://www.w3.org/TR/css-fonts-4/#propdef-font-synthesis-small-caps) | 待提供 | WD | 建议名称: `font-synthesis-small-caps:`; 建议提供: 字体渲染与可变字体相关 longhand,与现有 font 规则成组补齐。 |
| [`font-synthesis-style`](https://www.w3.org/TR/css-fonts-4/#propdef-font-synthesis-style) | 待提供 | WD | 建议名称: `font-synthesis-style:`; 建议提供: 字体渲染与可变字体相关 longhand,与现有 font 规则成组补齐。 |
| [`font-synthesis-weight`](https://www.w3.org/TR/css-fonts-4/#propdef-font-synthesis-weight) | 待提供 | WD | 建议名称: `font-synthesis-weight:`; 建议提供: 字体渲染与可变字体相关 longhand,与现有 font 规则成组补齐。 |
| [`font-variant`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variant) | × | WD | 不提供: shorthand 固定不新增;由 `font-variant-*` longhand 项承接或单独评审。 |
| [`font-variant-alternates`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-alternates) | ✓ | WD | `font-variant-alternates:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-variant-caps`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-caps) | ✓ | WD | `font-variant-caps:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-variant-east-asian`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-east-asian) | ✓ | WD | `font-variant-east-asian:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-variant-emoji`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-emoji) | 待提供 | WD | 建议名称: `font-variant-emoji:`; 建议提供: 字体渲染与可变字体相关 longhand,与现有 font 规则成组补齐。 |
| [`font-variant-ligatures`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-ligatures) | ✓ | WD | `font-variant-ligatures:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-variant-numeric`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-numeric) | ✓ | WD | `font-variant-numeric:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-variant-position`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-position) | ✓ | WD | `font-variant-position:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-variation-settings`](https://www.w3.org/TR/css-fonts-4/#propdef-font-variation-settings) | ✓ | WD | `font-variation:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-weight`](https://www.w3.org/TR/css-fonts-4/#propdef-font-weight) | ✓ | WD | `font-weight:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`font-width`](https://www.w3.org/TR/css-fonts-4/#propdef-font-width) | 待提供 | WD | 建议名称: `font-width:`; 建议提供: 字体渲染与可变字体相关 longhand,与现有 font 规则成组补齐。 |

### css-forms-1 (1/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`field-sizing`](https://drafts.csswg.org/css-forms-1/#propdef-field-sizing) | ✓ | ED | `field-sizing:`; 建议保留: 虽为 ED,但表单自适应尺寸教学清晰且规则低成本。 |
| [`input-security`](https://drafts.csswg.org/css-forms-1/#propdef-input-security) | × | ED | 不提供: 标准名仍在编辑草案,实际生态主要是非标准 `-webkit-text-security`。 |
| [`slider-orientation`](https://www.w3.org/TR/css-forms-1/#propdef-slider-orientation) | × | FPWD | 不提供: 表单控件专项属性,实现与教学证据不足。 |

### css-gaps-1 (3/45)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`column-gap`](https://www.w3.org/TR/css-gaps-1/#propdef-column-gap) | ✓ | WD | `gap-x:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |
| [`column-rule`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule) | × | WD | 不提供: shorthand 固定不新增;由 `column-rule-*` longhand 项单独评审。 |
| [`column-rule-break`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-break) | 待提供 | WD | 建议名称: `column-rule-break:`; 建议提供: column rule longhand 可教学列间分隔线,与 gap/columns 规则成组。 |
| [`column-rule-color`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-color) | 待提供 | WD | 建议名称: `column-rule-color:`; 建议提供: column rule longhand 可教学列间分隔线,与 gap/columns 规则成组。 |
| [`column-rule-inset`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset) | 待提供 | WD | 建议名称: `column-rule-inset:`; 建议提供: column rule longhand 可教学列间分隔线,与 gap/columns 规则成组。 |
| [`column-rule-inset-cap`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-cap) | 待提供 | WD | 建议名称: `column-rule-inset-cap:`; 建议提供: column rule longhand 可教学列间分隔线,与 gap/columns 规则成组。 |
| [`column-rule-inset-cap-end`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-cap-end) | 待提供 | WD | 建议名称: `column-rule-inset-cap-end:`; 建议提供: column rule longhand 可教学列间分隔线,与 gap/columns 规则成组。 |
| [`column-rule-inset-cap-start`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-cap-start) | 待提供 | WD | 建议名称: `column-rule-inset-cap-start:`; 建议提供: column rule longhand 可教学列间分隔线,与 gap/columns 规则成组。 |
| [`column-rule-inset-end`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-end) | 待提供 | WD | 建议名称: `column-rule-inset-end:`; 建议提供: column rule longhand 可教学列间分隔线,与 gap/columns 规则成组。 |
| [`column-rule-inset-junction`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-junction) | 待提供 | WD | 建议名称: `column-rule-inset-junction:`; 建议提供: column rule longhand 可教学列间分隔线,与 gap/columns 规则成组。 |
| [`column-rule-inset-junction-end`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-junction-end) | 待提供 | WD | 建议名称: `column-rule-inset-junction-end:`; 建议提供: column rule longhand 可教学列间分隔线,与 gap/columns 规则成组。 |
| [`column-rule-inset-junction-start`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-junction-start) | 待提供 | WD | 建议名称: `column-rule-inset-junction-start:`; 建议提供: column rule longhand 可教学列间分隔线,与 gap/columns 规则成组。 |
| [`column-rule-inset-start`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-start) | 待提供 | WD | 建议名称: `column-rule-inset-start:`; 建议提供: column rule longhand 可教学列间分隔线,与 gap/columns 规则成组。 |
| [`column-rule-style`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-style) | 待提供 | WD | 建议名称: `column-rule-style:`; 建议提供: column rule longhand 可教学列间分隔线,与 gap/columns 规则成组。 |
| [`column-rule-visibility-items`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-visibility-items) | 待提供 | WD | 建议名称: `column-rule-visibility-items:`; 建议提供: column rule longhand 可教学列间分隔线,与 gap/columns 规则成组。 |
| [`column-rule-width`](https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-width) | 待提供 | WD | 建议名称: `column-rule-width:`; 建议提供: column rule longhand 可教学列间分隔线,与 gap/columns 规则成组。 |
| [`gap`](https://www.w3.org/TR/css-gaps-1/#propdef-gap) | ✓ | WD | `gap:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`row-gap`](https://www.w3.org/TR/css-gaps-1/#propdef-row-gap) | ✓ | WD | `gap-y:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |
| [`row-rule`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule) | × | WD | 不提供: shorthand 固定不新增;由 `row-rule-*` longhand 项单独评审。 |
| [`row-rule-break`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-break) | 待提供 | WD | 建议名称: `row-rule-break:`; 建议提供: row rule longhand 可教学行间分隔线,与 gap 规则成组。 |
| [`row-rule-color`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-color) | 待提供 | WD | 建议名称: `row-rule-color:`; 建议提供: row rule longhand 可教学行间分隔线,与 gap 规则成组。 |
| [`row-rule-inset`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset) | 待提供 | WD | 建议名称: `row-rule-inset:`; 建议提供: row rule longhand 可教学行间分隔线,与 gap 规则成组。 |
| [`row-rule-inset-cap`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-cap) | 待提供 | WD | 建议名称: `row-rule-inset-cap:`; 建议提供: row rule longhand 可教学行间分隔线,与 gap 规则成组。 |
| [`row-rule-inset-cap-end`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-cap-end) | 待提供 | WD | 建议名称: `row-rule-inset-cap-end:`; 建议提供: row rule longhand 可教学行间分隔线,与 gap 规则成组。 |
| [`row-rule-inset-cap-start`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-cap-start) | 待提供 | WD | 建议名称: `row-rule-inset-cap-start:`; 建议提供: row rule longhand 可教学行间分隔线,与 gap 规则成组。 |
| [`row-rule-inset-end`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-end) | 待提供 | WD | 建议名称: `row-rule-inset-end:`; 建议提供: row rule longhand 可教学行间分隔线,与 gap 规则成组。 |
| [`row-rule-inset-junction`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-junction) | 待提供 | WD | 建议名称: `row-rule-inset-junction:`; 建议提供: row rule longhand 可教学行间分隔线,与 gap 规则成组。 |
| [`row-rule-inset-junction-end`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-junction-end) | 待提供 | WD | 建议名称: `row-rule-inset-junction-end:`; 建议提供: row rule longhand 可教学行间分隔线,与 gap 规则成组。 |
| [`row-rule-inset-junction-start`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-junction-start) | 待提供 | WD | 建议名称: `row-rule-inset-junction-start:`; 建议提供: row rule longhand 可教学行间分隔线,与 gap 规则成组。 |
| [`row-rule-inset-start`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-start) | 待提供 | WD | 建议名称: `row-rule-inset-start:`; 建议提供: row rule longhand 可教学行间分隔线,与 gap 规则成组。 |
| [`row-rule-style`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-style) | 待提供 | WD | 建议名称: `row-rule-style:`; 建议提供: row rule longhand 可教学行间分隔线,与 gap 规则成组。 |
| [`row-rule-visibility-items`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-visibility-items) | 待提供 | WD | 建议名称: `row-rule-visibility-items:`; 建议提供: row rule longhand 可教学行间分隔线,与 gap 规则成组。 |
| [`row-rule-width`](https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-width) | 待提供 | WD | 建议名称: `row-rule-width:`; 建议提供: row rule longhand 可教学行间分隔线,与 gap 规则成组。 |
| [`rule`](https://www.w3.org/TR/css-gaps-1/#propdef-rule) | × | WD | 不提供: shorthand 固定不新增;由 `rule-*` longhand 项单独评审。 |
| [`rule-break`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-break) | 待提供 | WD | 建议名称: `rule-break:`; 建议提供: rule longhand 可统一讲解行/列分隔线模型,实现优先级可低于常用布局。 |
| [`rule-color`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-color) | 待提供 | WD | 建议名称: `rule-color:`; 建议提供: rule longhand 可统一讲解行/列分隔线模型,实现优先级可低于常用布局。 |
| [`rule-inset`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-inset) | 待提供 | WD | 建议名称: `rule-inset:`; 建议提供: rule longhand 可统一讲解行/列分隔线模型,实现优先级可低于常用布局。 |
| [`rule-inset-cap`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-inset-cap) | 待提供 | WD | 建议名称: `rule-inset-cap:`; 建议提供: rule longhand 可统一讲解行/列分隔线模型,实现优先级可低于常用布局。 |
| [`rule-inset-end`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-inset-end) | 待提供 | WD | 建议名称: `rule-inset-end:`; 建议提供: rule longhand 可统一讲解行/列分隔线模型,实现优先级可低于常用布局。 |
| [`rule-inset-junction`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-inset-junction) | 待提供 | WD | 建议名称: `rule-inset-junction:`; 建议提供: rule longhand 可统一讲解行/列分隔线模型,实现优先级可低于常用布局。 |
| [`rule-inset-start`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-inset-start) | 待提供 | WD | 建议名称: `rule-inset-start:`; 建议提供: rule longhand 可统一讲解行/列分隔线模型,实现优先级可低于常用布局。 |
| [`rule-overlap`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-overlap) | 待提供 | WD | 建议名称: `rule-overlap:`; 建议提供: rule longhand 可统一讲解行/列分隔线模型,实现优先级可低于常用布局。 |
| [`rule-style`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-style) | 待提供 | WD | 建议名称: `rule-style:`; 建议提供: rule longhand 可统一讲解行/列分隔线模型,实现优先级可低于常用布局。 |
| [`rule-visibility-items`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-visibility-items) | 待提供 | WD | 建议名称: `rule-visibility-items:`; 建议提供: rule longhand 可统一讲解行/列分隔线模型,实现优先级可低于常用布局。 |
| [`rule-width`](https://www.w3.org/TR/css-gaps-1/#propdef-rule-width) | 待提供 | WD | 建议名称: `rule-width:`; 建议提供: rule longhand 可统一讲解行/列分隔线模型,实现优先级可低于常用布局。 |

### css-gcpm-3 (0/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`footnote-display`](https://www.w3.org/TR/css-gcpm-3/#propdef-footnote-display) | 待提供 | WD | 建议名称: `footnote-display:`; 建议提供: GCPM 是分页/出版专项 WD,适合低优先级覆盖以保持 W3C 学习完整性。 |
| [`footnote-policy`](https://www.w3.org/TR/css-gcpm-3/#propdef-footnote-policy) | 待提供 | WD | 建议名称: `footnote-policy:`; 建议提供: GCPM 是分页/出版专项 WD,适合低优先级覆盖以保持 W3C 学习完整性。 |
| [`running`](https://www.w3.org/TR/css-gcpm-3/#propdef-running) | 待提供 | WD | 建议名称: `running:`; 建议提供: GCPM 是分页/出版专项 WD,适合低优先级覆盖以保持 W3C 学习完整性。 |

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

### css-grid-3 (0/7)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`flow-tolerance`](https://www.w3.org/TR/css-grid-3/#propdef-flow-tolerance) | 待提供 | WD | 建议名称: `flow-tolerance:`; 建议提供: Grid Level 3 item-flow 系列属于新网格流能力,适合草案跟进批次。 |
| [`item-cross`](https://www.w3.org/TR/css-grid-3/#propdef-item-cross) | 待提供 | WD | 建议名称: `item-cross:`; 建议提供: Grid Level 3 item-flow 系列属于新网格流能力,适合草案跟进批次。 |
| [`item-direction`](https://www.w3.org/TR/css-grid-3/#propdef-item-direction) | 待提供 | WD | 建议名称: `item-direction:`; 建议提供: Grid Level 3 item-flow 系列属于新网格流能力,适合草案跟进批次。 |
| [`item-flow`](https://www.w3.org/TR/css-grid-3/#propdef-item-flow) | 待提供 | WD | 建议名称: `item-flow:`; 建议提供: Grid Level 3 item-flow 系列属于新网格流能力,适合草案跟进批次。 |
| [`item-pack`](https://www.w3.org/TR/css-grid-3/#propdef-item-pack) | 待提供 | WD | 建议名称: `item-pack:`; 建议提供: Grid Level 3 item-flow 系列属于新网格流能力,适合草案跟进批次。 |
| [`item-track`](https://www.w3.org/TR/css-grid-3/#propdef-item-track) | 待提供 | WD | 建议名称: `item-track:`; 建议提供: Grid Level 3 item-flow 系列属于新网格流能力,适合草案跟进批次。 |
| [`item-wrap`](https://www.w3.org/TR/css-grid-3/#propdef-item-wrap) | 待提供 | WD | 建议名称: `item-wrap:`; 建议提供: Grid Level 3 item-flow 系列属于新网格流能力,适合草案跟进批次。 |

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

### css-images-4 (1/2)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`image-resolution`](https://www.w3.org/TR/css-images-4/#propdef-image-resolution) | 待提供 | WD | 建议名称: `image-resolution:`; 建议提供: image-resolution 是图片渲染控制 longhand,与 image rendering 教学相关。 |
| [`object-fit`](https://www.w3.org/TR/css-images-4/#propdef-object-fit) | ✓ | WD | `object-fit:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |

### css-inline-3 (3/14)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`alignment-baseline`](https://www.w3.org/TR/css-inline-3/#propdef-alignment-baseline) | 待提供 | WD | 建议名称: `alignment-baseline:`; 建议提供: Inline layout 属性解释基线、首字和 text-box,适合排版专项 Story。 |
| [`baseline-shift`](https://www.w3.org/TR/css-inline-3/#propdef-baseline-shift) | 待提供 | WD | 建议名称: `baseline-shift:`; 建议提供: Inline layout 属性解释基线、首字和 text-box,适合排版专项 Story。 |
| [`baseline-source`](https://www.w3.org/TR/css-inline-3/#propdef-baseline-source) | 待提供 | WD | 建议名称: `baseline-source:`; 建议提供: Inline layout 属性解释基线、首字和 text-box,适合排版专项 Story。 |
| [`dominant-baseline`](https://www.w3.org/TR/css-inline-3/#propdef-dominant-baseline) | 待提供 | WD | 建议名称: `dominant-baseline:`; 建议提供: Inline layout 属性解释基线、首字和 text-box,适合排版专项 Story。 |
| [`initial-letter`](https://www.w3.org/TR/css-inline-3/#propdef-initial-letter) | ✓ | WD | `initial-letter:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`initial-letter-align`](https://www.w3.org/TR/css-inline-3/#propdef-initial-letter-align) | 待提供 | WD | 建议名称: `initial-letter-align:`; 建议提供: Inline layout 属性解释基线、首字和 text-box,适合排版专项 Story。 |
| [`initial-letter-wrap`](https://www.w3.org/TR/css-inline-3/#propdef-initial-letter-wrap) | 待提供 | WD | 建议名称: `initial-letter-wrap:`; 建议提供: Inline layout 属性解释基线、首字和 text-box,适合排版专项 Story。 |
| [`inline-sizing`](https://www.w3.org/TR/css-inline-3/#propdef-inline-sizing) | 待提供 | WD | 建议名称: `inline-sizing:`; 建议提供: Inline layout 属性解释基线、首字和 text-box,适合排版专项 Story。 |
| [`line-fit-edge`](https://www.w3.org/TR/css-inline-3/#propdef-line-fit-edge) | 待提供 | WD | 建议名称: `line-fit-edge:`; 建议提供: Inline layout 属性解释基线、首字和 text-box,适合排版专项 Story。 |
| [`line-height`](https://www.w3.org/TR/css-inline-3/#propdef-line-height) | ✓ | WD | `line-height:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-box`](https://www.w3.org/TR/css-inline-3/#propdef-text-box) | 待提供 | WD | 建议名称: `text-box:`; 建议提供: Inline layout 属性解释基线、首字和 text-box,适合排版专项 Story。 |
| [`text-box-edge`](https://www.w3.org/TR/css-inline-3/#propdef-text-box-edge) | 待提供 | WD | 建议名称: `text-box-edge:`; 建议提供: Inline layout 属性解释基线、首字和 text-box,适合排版专项 Story。 |
| [`text-box-trim`](https://www.w3.org/TR/css-inline-3/#propdef-text-box-trim) | 待提供 | WD | 建议名称: `text-box-trim:`; 建议提供: Inline layout 属性解释基线、首字和 text-box,适合排版专项 Story。 |
| [`vertical-align`](https://www.w3.org/TR/css-inline-3/#propdef-vertical-align) | ✓ | WD | `vertical-align:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |

### css-line-grid-1 (0/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`box-snap`](https://www.w3.org/TR/css-line-grid-1/#propdef-box-snap) | 待提供 | WD | 建议名称: `box-snap:`; 建议提供: Line grid 是版式网格专项能力,低优先级补齐可帮助理解行盒对齐。 |
| [`line-grid`](https://www.w3.org/TR/css-line-grid-1/#propdef-line-grid) | 待提供 | WD | 建议名称: `line-grid:`; 建议提供: Line grid 是版式网格专项能力,低优先级补齐可帮助理解行盒对齐。 |
| [`line-snap`](https://www.w3.org/TR/css-line-grid-1/#propdef-line-snap) | 待提供 | WD | 建议名称: `line-snap:`; 建议提供: Line grid 是版式网格专项能力,低优先级补齐可帮助理解行盒对齐。 |

### css-lists-3 (6/8)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`counter-increment`](https://www.w3.org/TR/css-lists-3/#propdef-counter-increment) | ✓ | WD | `counter-increment:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`counter-reset`](https://www.w3.org/TR/css-lists-3/#propdef-counter-reset) | ✓ | WD | `counter-reset:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`counter-set`](https://www.w3.org/TR/css-lists-3/#propdef-counter-set) | ✓ | WD | `counter-set:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`list-style`](https://www.w3.org/TR/css-lists-3/#propdef-list-style) | × | WD | 不提供: shorthand 固定不新增;由 `list-style-image`、`list-style-position`、`list-style-type` 承接。 |
| [`list-style-image`](https://www.w3.org/TR/css-lists-3/#propdef-list-style-image) | ✓ | WD | `list-style-image:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`list-style-position`](https://www.w3.org/TR/css-lists-3/#propdef-list-style-position) | ✓ | WD | `list-style-position:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`list-style-type`](https://www.w3.org/TR/css-lists-3/#propdef-list-style-type) | ✓ | WD | `list-style-type:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`marker-side`](https://www.w3.org/TR/css-lists-3/#propdef-marker-side) | 待提供 | WD | 建议名称: `marker-side:`; 建议提供: marker-side 与列表标记位置相关,可与 list/counter 规则成组。 |

### css-logical-1 (21/25)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`block-size`](https://www.w3.org/TR/css-logical-1/#propdef-block-size) | ✓ | WD | `block-size:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`inline-size`](https://www.w3.org/TR/css-logical-1/#propdef-inline-size) | ✓ | WD | `inline-size:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`inset`](https://www.w3.org/TR/css-logical-1/#propdef-inset) | ✓ | WD | `inset:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`inset-block`](https://www.w3.org/TR/css-logical-1/#propdef-inset-block) | 待提供 | WD | 建议名称: `inset-block:`; 建议提供: logical inset 直接对应书写模式方向,与 `start:` / `end:` 规则成组。 |
| [`inset-block-end`](https://www.w3.org/TR/css-logical-1/#propdef-inset-block-end) | 待提供 | WD | 建议名称: `inset-block-end:`; 建议提供: logical inset 直接对应书写模式方向,与 `start:` / `end:` 规则成组。 |
| [`inset-block-start`](https://www.w3.org/TR/css-logical-1/#propdef-inset-block-start) | 待提供 | WD | 建议名称: `inset-block-start:`; 建议提供: logical inset 直接对应书写模式方向,与 `start:` / `end:` 规则成组。 |
| [`inset-inline`](https://www.w3.org/TR/css-logical-1/#propdef-inset-inline) | 待提供 | WD | 建议名称: `inset-inline:`; 建议提供: logical inset 直接对应书写模式方向,与 `start:` / `end:` 规则成组。 |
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

### css-multicol-2 (2/7)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`column-count`](https://www.w3.org/TR/css-multicol-2/#propdef-column-count) | 待提供 | FPWD | 建议名称: `column-count:`; 建议提供: 多列布局基础 longhand,MDN 标为 widely available。 |
| [`column-fill`](https://www.w3.org/TR/css-multicol-2/#propdef-column-fill) | 待提供 | FPWD | 建议名称: `column-fill:`; 建议提供: 多列布局基础 longhand,可与 `columns:` 分开教学。 |
| [`column-height`](https://drafts.csswg.org/css-multicol-2/#propdef-column-height) | × | ED | 不提供: 编辑草案中的新多列控制,实现证据不足。 |
| [`column-span`](https://www.w3.org/TR/css-multicol-2/#propdef-column-span) | ✓ | FPWD | `column-span:`; 建议保留: 版面、分页或内容控制属性,虽偏专项但已有规则可用于教学。 |
| [`column-width`](https://www.w3.org/TR/css-multicol-2/#propdef-column-width) | 待提供 | FPWD | 建议名称: `column-width:`; 建议提供: 多列布局基础 longhand,MDN 标为 widely available。 |
| [`column-wrap`](https://drafts.csswg.org/css-multicol-2/#propdef-column-wrap) | × | ED | 不提供: 编辑草案中的新多列控制,实现证据不足。 |
| [`columns`](https://www.w3.org/TR/css-multicol-2/#propdef-columns) | ✓ | FPWD | `columns:`; 建议复核: W3C shorthand 已提供;在 `column-count:` / `column-width:` 补齐前建议保留,补齐后可再决定是否弃用 shorthand。 |

### css-nav-1 (0/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`spatial-navigation-action`](https://www.w3.org/TR/css-nav-1/#propdef-spatial-navigation-action) | 待提供 | WD | 建议名称: `spatial-navigation-action:`; 建议提供: Spatial Navigation 属于键盘/遥控导航能力,适合无障碍交互专项低优先级覆盖。 |
| [`spatial-navigation-contain`](https://www.w3.org/TR/css-nav-1/#propdef-spatial-navigation-contain) | 待提供 | WD | 建议名称: `spatial-navigation-contain:`; 建议提供: Spatial Navigation 属于键盘/遥控导航能力,适合无障碍交互专项低优先级覆盖。 |
| [`spatial-navigation-function`](https://www.w3.org/TR/css-nav-1/#propdef-spatial-navigation-function) | 待提供 | WD | 建议名称: `spatial-navigation-function:`; 建议提供: Spatial Navigation 属于键盘/遥控导航能力,适合无障碍交互专项低优先级覆盖。 |

### css-overflow-3 (6/8)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`overflow`](https://www.w3.org/TR/css-overflow-3/#propdef-overflow) | ✓ | WD | `overflow:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`overflow-block`](https://www.w3.org/TR/css-overflow-3/#propdef-overflow-block) | 待提供 | WD | 建议名称: `overflow-block:`; 建议提供: logical overflow 轴能补全横纵/书写模式教学,与现有 overflow 规则一致。 |
| [`overflow-clip-margin`](https://www.w3.org/TR/css-overflow-3/#propdef-overflow-clip-margin) | ✓ | WD | `overflow-clip-margin:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`overflow-inline`](https://www.w3.org/TR/css-overflow-3/#propdef-overflow-inline) | 待提供 | WD | 建议名称: `overflow-inline:`; 建议提供: logical overflow 轴能补全横纵/书写模式教学,与现有 overflow 规则一致。 |
| [`overflow-x`](https://www.w3.org/TR/css-overflow-3/#propdef-overflow-x) | ✓ | WD | `overflow-x:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`overflow-y`](https://www.w3.org/TR/css-overflow-3/#propdef-overflow-y) | ✓ | WD | `overflow-y:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scroll-behavior`](https://www.w3.org/TR/css-overflow-3/#propdef-scroll-behavior) | ✓ | WD | `scroll-behavior:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`scrollbar-gutter`](https://www.w3.org/TR/css-overflow-3/#propdef-scrollbar-gutter) | ✓ | WD | `scrollbar-gutter:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |

### css-overflow-4 (2/15)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`-webkit-line-clamp`](https://www.w3.org/TR/css-overflow-4/#propdef--webkit-line-clamp) | ✓ | WD | `line-clamp:`; 建议复核: 仅作为 `line-clamp:` 的兼容输出保留;不建议暴露独立入口。 |
| [`block-ellipsis`](https://www.w3.org/TR/css-overflow-4/#propdef-block-ellipsis) | 待提供 | WD | 建议名称: `block-ellipsis:`; 建议提供: overflow continuation/ellipsis 能补充多行裁剪与延续模型,适合专项 Story。 |
| [`continue`](https://www.w3.org/TR/css-overflow-4/#propdef-continue) | 待提供 | WD | 建议名称: `continue:`; 建议提供: overflow continuation/ellipsis 能补充多行裁剪与延续模型,适合专项 Story。 |
| [`line-clamp`](https://www.w3.org/TR/css-overflow-4/#propdef-line-clamp) | ✓ | WD | `line-clamp:`; 建议保留: 多行截断是高频 UI 能力,兼容输出由同一规则处理。 |
| [`max-lines`](https://www.w3.org/TR/css-overflow-4/#propdef-max-lines) | 待提供 | WD | 建议名称: `max-lines:`; 建议提供: overflow continuation/ellipsis 能补充多行裁剪与延续模型,适合专项 Story。 |
| [`overflow-clip-margin-block`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-block) | 待提供 | WD | 建议名称: `overflow-clip-my:`; 建议提供: overflow clip margin logical/side longhand 沿用 margin 的 `m` 族缩写,与现有 `overflow-clip-margin:` 成组。 |
| [`overflow-clip-margin-block-end`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-block-end) | 待提供 | WD | 建议名称: `overflow-clip-mbe:`; 建议提供: overflow clip margin logical/side longhand 沿用 margin 的 `m` 族缩写,与现有 `overflow-clip-margin:` 成组。 |
| [`overflow-clip-margin-block-start`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-block-start) | 待提供 | WD | 建议名称: `overflow-clip-mbs:`; 建议提供: overflow clip margin logical/side longhand 沿用 margin 的 `m` 族缩写,与现有 `overflow-clip-margin:` 成组。 |
| [`overflow-clip-margin-bottom`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-bottom) | 待提供 | WD | 建议名称: `overflow-clip-mb:`; 建议提供: overflow clip margin logical/side longhand 沿用 margin 的 `m` 族缩写,与现有 `overflow-clip-margin:` 成组。 |
| [`overflow-clip-margin-inline`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-inline) | 待提供 | WD | 建议名称: `overflow-clip-mx:`; 建议提供: overflow clip margin logical/side longhand 沿用 margin 的 `m` 族缩写,与现有 `overflow-clip-margin:` 成组。 |
| [`overflow-clip-margin-inline-end`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-inline-end) | 待提供 | WD | 建议名称: `overflow-clip-mie:`; 建议提供: overflow clip margin logical/side longhand 沿用 margin 的 `m` 族缩写,与现有 `overflow-clip-margin:` 成组。 |
| [`overflow-clip-margin-inline-start`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-inline-start) | 待提供 | WD | 建议名称: `overflow-clip-mis:`; 建议提供: overflow clip margin logical/side longhand 沿用 margin 的 `m` 族缩写,与现有 `overflow-clip-margin:` 成组。 |
| [`overflow-clip-margin-left`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-left) | 待提供 | WD | 建议名称: `overflow-clip-ml:`; 建议提供: overflow clip margin logical/side longhand 沿用 margin 的 `m` 族缩写,与现有 `overflow-clip-margin:` 成组。 |
| [`overflow-clip-margin-right`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-right) | 待提供 | WD | 建议名称: `overflow-clip-mr:`; 建议提供: overflow clip margin logical/side longhand 沿用 margin 的 `m` 族缩写,与现有 `overflow-clip-margin:` 成组。 |
| [`overflow-clip-margin-top`](https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-top) | 待提供 | WD | 建议名称: `overflow-clip-mt:`; 建议提供: overflow clip margin logical/side longhand 沿用 margin 的 `m` 族缩写,与现有 `overflow-clip-margin:` 成组。 |

### css-overflow-5 (0/2)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`scroll-marker-group`](https://www.w3.org/TR/css-overflow-5/#propdef-scroll-marker-group) | 待提供 | FPWD | 建议名称: `scroll-marker-group:`; 建议提供: CSS carousel/scroll marker 已有 MDN 与 Can I Use 实验数据,适合教学。 |
| [`scroll-target-group`](https://drafts.csswg.org/css-overflow-5/#propdef-scroll-target-group) | 待提供 | ED | 建议名称: `scroll-target-group:`; 建议提供: 虽为 ED,但已有 MDN/平台实验证据,与 `scroll-marker-group` 成组教学。 |

### css-overscroll-1 (3/5)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`overscroll-behavior`](https://www.w3.org/TR/css-overscroll-1/#propdef-overscroll-behavior) | ✓ | FPWD | `overscroll-behavior:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`overscroll-behavior-block`](https://www.w3.org/TR/css-overscroll-1/#propdef-overscroll-behavior-block) | 待提供 | FPWD | 建议名称: `overscroll-behavior-block:`; 建议提供: 逻辑轴 overscroll longhand,与现有 x/y 轴规则一致。 |
| [`overscroll-behavior-inline`](https://www.w3.org/TR/css-overscroll-1/#propdef-overscroll-behavior-inline) | 待提供 | FPWD | 建议名称: `overscroll-behavior-inline:`; 建议提供: 逻辑轴 overscroll longhand,与现有 x/y 轴规则一致。 |
| [`overscroll-behavior-x`](https://www.w3.org/TR/css-overscroll-1/#propdef-overscroll-behavior-x) | ✓ | FPWD | `overscroll-behavior-x:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |
| [`overscroll-behavior-y`](https://www.w3.org/TR/css-overscroll-1/#propdef-overscroll-behavior-y) | ✓ | FPWD | `overscroll-behavior-y:`; 建议保留: 滚动、裁剪和滚动条是常见 UI 行为,现有覆盖值得保留。 |

### css-page-3 (0/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`page`](https://www.w3.org/TR/css-page-3/#propdef-page) | 待提供 | WD | 建议名称: `page:`; 建议提供: `page` 是分页媒体命名入口,低优先级但有助于 print/paged media 教学。 |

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

### css-position-4 (0/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`overlay`](https://www.w3.org/TR/css-position-4/#propdef-overlay) | 待提供 | WD | 建议名称: `overlay:`; 建议提供: `overlay` 属于 top layer/定位相关控制,可与现代弹层能力一起评审实现。 |

### css-regions-1 (0/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`flow-from`](https://www.w3.org/TR/css-regions-1/#propdef-flow-from) | × | WD | 不提供: CSS Regions 历史/遗留风险,互操作与教学价值不足。 |
| [`flow-into`](https://www.w3.org/TR/css-regions-1/#propdef-flow-into) | × | WD | 不提供: CSS Regions 历史/遗留风险,互操作与教学价值不足。 |
| [`region-fragment`](https://www.w3.org/TR/css-regions-1/#propdef-region-fragment) | × | WD | 不提供: CSS Regions 历史/遗留风险,互操作与教学价值不足。 |

### css-rhythm-1 (0/6)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`block-step`](https://www.w3.org/TR/css-rhythm-1/#propdef-block-step) | 待提供 | WD | 建议名称: `block-step:`; 建议提供: Rhythm 属性用于垂直节奏排版,低优先级但适合排版学习完整性。 |
| [`block-step-align`](https://www.w3.org/TR/css-rhythm-1/#propdef-block-step-align) | 待提供 | WD | 建议名称: `block-step-align:`; 建议提供: Rhythm 属性用于垂直节奏排版,低优先级但适合排版学习完整性。 |
| [`block-step-insert`](https://www.w3.org/TR/css-rhythm-1/#propdef-block-step-insert) | 待提供 | WD | 建议名称: `block-step-insert:`; 建议提供: Rhythm 属性用于垂直节奏排版,低优先级但适合排版学习完整性。 |
| [`block-step-round`](https://www.w3.org/TR/css-rhythm-1/#propdef-block-step-round) | 待提供 | WD | 建议名称: `block-step-round:`; 建议提供: Rhythm 属性用于垂直节奏排版,低优先级但适合排版学习完整性。 |
| [`block-step-size`](https://www.w3.org/TR/css-rhythm-1/#propdef-block-step-size) | 待提供 | WD | 建议名称: `block-step-size:`; 建议提供: Rhythm 属性用于垂直节奏排版,低优先级但适合排版学习完整性。 |
| [`line-height-step`](https://www.w3.org/TR/css-rhythm-1/#propdef-line-height-step) | 待提供 | WD | 建议名称: `line-height-step:`; 建议提供: Rhythm 属性用于垂直节奏排版,低优先级但适合排版学习完整性。 |

### css-round-display-1 (0/2)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`border-boundary`](https://www.w3.org/TR/css-round-display-1/#propdef-border-boundary) | 待提供 | WD | 建议名称: `border-boundary:`; 建议提供: Round Display 属性面向圆形屏幕专项,低优先级覆盖即可。 |
| [`shape-inside`](https://www.w3.org/TR/css-round-display-1/#propdef-shape-inside) | 待提供 | WD | 建议名称: `shape-inside:`; 建议提供: Round Display 属性面向圆形屏幕专项,低优先级覆盖即可。 |

### css-ruby-1 (0/4)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`ruby-align`](https://www.w3.org/TR/css-ruby-1/#propdef-ruby-align) | 待提供 | WD | 建议名称: `ruby-align:`; 建议提供: Ruby 排版是东亚文字基础能力,适合 typography 专项 Story。 |
| [`ruby-merge`](https://www.w3.org/TR/css-ruby-1/#propdef-ruby-merge) | 待提供 | WD | 建议名称: `ruby-merge:`; 建议提供: Ruby 排版是东亚文字基础能力,适合 typography 专项 Story。 |
| [`ruby-overhang`](https://www.w3.org/TR/css-ruby-1/#propdef-ruby-overhang) | 待提供 | WD | 建议名称: `ruby-overhang:`; 建议提供: Ruby 排版是东亚文字基础能力,适合 typography 专项 Story。 |
| [`ruby-position`](https://www.w3.org/TR/css-ruby-1/#propdef-ruby-position) | 待提供 | WD | 建议名称: `ruby-position:`; 建议提供: Ruby 排版是东亚文字基础能力,适合 typography 专项 Story。 |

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

### css-scroll-snap-2 (0/2)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`scroll-initial-target`](https://drafts.csswg.org/css-scroll-snap-2/#propdef-scroll-initial-target) | 待提供 | ED | 建议名称: `scroll-initial-target:`; 建议提供: 虽为 ED,但已有 MDN/Chrome 平台证据,适合 scroll snap 初始目标教学。 |
| [`scroll-start-target`](https://www.w3.org/TR/css-scroll-snap-2/#propdef-scroll-start-target) | 待提供 | FPWD | 建议名称: `scroll-start-target:`; 建议提供: 与 `scroll-initial-target` 同一学习主题,可成组实现。 |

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

### css-sizing-4 (6/8)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`aspect-ratio`](https://www.w3.org/TR/css-sizing-4/#propdef-aspect-ratio) | ✓ | WD | `aspect-ratio:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`contain-intrinsic-block-size`](https://www.w3.org/TR/css-sizing-4/#propdef-contain-intrinsic-block-size) | ✓ | WD | `contain-intrinsic-block-size:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`contain-intrinsic-height`](https://www.w3.org/TR/css-sizing-4/#propdef-contain-intrinsic-height) | ✓ | WD | `contain-intrinsic-height:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`contain-intrinsic-inline-size`](https://www.w3.org/TR/css-sizing-4/#propdef-contain-intrinsic-inline-size) | ✓ | WD | `contain-intrinsic-inline-size:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`contain-intrinsic-size`](https://www.w3.org/TR/css-sizing-4/#propdef-contain-intrinsic-size) | ✓ | WD | `contain-intrinsic-size:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`contain-intrinsic-width`](https://www.w3.org/TR/css-sizing-4/#propdef-contain-intrinsic-width) | ✓ | WD | `contain-intrinsic-width:`; 建议保留: 盒模型、尺寸和定位基础属性,删除会降低新手学习完整性。 |
| [`frame-sizing`](https://drafts.csswg.org/css-sizing-4/#propdef-frame-sizing) | × | ED | 不提供: 编辑草案属性,实现和教学证据不足。 |
| [`min-intrinsic-sizing`](https://www.w3.org/TR/css-sizing-4/#propdef-min-intrinsic-sizing) | 待提供 | WD | 建议名称: `min-intrinsic-sizing:`; 建议提供: intrinsic sizing 控制有助于解释自动尺寸,与 sizing 规则成组。 |

### css-speech-1 (0/19)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`cue`](https://www.w3.org/TR/css-speech-1/#propdef-cue) | 待提供 | CRD | 建议名称: `cue:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`cue-after`](https://www.w3.org/TR/css-speech-1/#propdef-cue-after) | 待提供 | CRD | 建议名称: `cue-after:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`cue-before`](https://www.w3.org/TR/css-speech-1/#propdef-cue-before) | 待提供 | CRD | 建议名称: `cue-before:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`pause`](https://www.w3.org/TR/css-speech-1/#propdef-pause) | 待提供 | CRD | 建议名称: `pause:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`pause-after`](https://www.w3.org/TR/css-speech-1/#propdef-pause-after) | 待提供 | CRD | 建议名称: `pause-after:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`pause-before`](https://www.w3.org/TR/css-speech-1/#propdef-pause-before) | 待提供 | CRD | 建议名称: `pause-before:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`rest`](https://www.w3.org/TR/css-speech-1/#propdef-rest) | 待提供 | CRD | 建议名称: `rest:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`rest-after`](https://www.w3.org/TR/css-speech-1/#propdef-rest-after) | 待提供 | CRD | 建议名称: `rest-after:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`rest-before`](https://www.w3.org/TR/css-speech-1/#propdef-rest-before) | 待提供 | CRD | 建议名称: `rest-before:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`speak`](https://www.w3.org/TR/css-speech-1/#propdef-speak) | 待提供 | CRD | 建议名称: `speak:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`speak-as`](https://www.w3.org/TR/css-speech-1/#propdef-speak-as) | 待提供 | CRD | 建议名称: `speak-as:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`voice-balance`](https://www.w3.org/TR/css-speech-1/#propdef-voice-balance) | 待提供 | CRD | 建议名称: `voice-balance:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`voice-duration`](https://www.w3.org/TR/css-speech-1/#propdef-voice-duration) | 待提供 | CRD | 建议名称: `voice-duration:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`voice-family`](https://www.w3.org/TR/css-speech-1/#propdef-voice-family) | 待提供 | CRD | 建议名称: `voice-family:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`voice-pitch`](https://www.w3.org/TR/css-speech-1/#propdef-voice-pitch) | 待提供 | CRD | 建议名称: `voice-pitch:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`voice-range`](https://www.w3.org/TR/css-speech-1/#propdef-voice-range) | 待提供 | CRD | 建议名称: `voice-range:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`voice-rate`](https://www.w3.org/TR/css-speech-1/#propdef-voice-rate) | 待提供 | CRD | 建议名称: `voice-rate:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`voice-stress`](https://www.w3.org/TR/css-speech-1/#propdef-voice-stress) | 待提供 | CRD | 建议名称: `voice-stress:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |
| [`voice-volume`](https://www.w3.org/TR/css-speech-1/#propdef-voice-volume) | 待提供 | CRD | 建议名称: `voice-volume:`; 建议提供: CSS Speech 是无障碍/语音媒体 WD,与已剔除 CSS2 aural 不同,可低优先级专项提供。 |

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

### css-text-4 (19/34)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`hanging-punctuation`](https://www.w3.org/TR/css-text-4/#propdef-hanging-punctuation) | ✓ | WD | `hanging-punctuation:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`hyphenate-character`](https://www.w3.org/TR/css-text-4/#propdef-hyphenate-character) | ✓ | WD | `hyphenate-character:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`hyphenate-limit-chars`](https://www.w3.org/TR/css-text-4/#propdef-hyphenate-limit-chars) | 待提供 | WD | 建议名称: `hyphenate-limit-chars:`; 建议提供: Text Level 4 排版 longhand,适合和现有 text/white-space/hyphenation 规则成组。 |
| [`hyphenate-limit-last`](https://www.w3.org/TR/css-text-4/#propdef-hyphenate-limit-last) | 待提供 | WD | 建议名称: `hyphenate-limit-last:`; 建议提供: Text Level 4 排版 longhand,适合和现有 text/white-space/hyphenation 规则成组。 |
| [`hyphenate-limit-lines`](https://www.w3.org/TR/css-text-4/#propdef-hyphenate-limit-lines) | 待提供 | WD | 建议名称: `hyphenate-limit-lines:`; 建议提供: Text Level 4 排版 longhand,适合和现有 text/white-space/hyphenation 规则成组。 |
| [`hyphenate-limit-zone`](https://www.w3.org/TR/css-text-4/#propdef-hyphenate-limit-zone) | 待提供 | WD | 建议名称: `hyphenate-limit-zone:`; 建议提供: Text Level 4 排版 longhand,适合和现有 text/white-space/hyphenation 规则成组。 |
| [`hyphens`](https://www.w3.org/TR/css-text-4/#propdef-hyphens) | ✓ | WD | `hyphens:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`letter-spacing`](https://www.w3.org/TR/css-text-4/#propdef-letter-spacing) | ✓ | WD | `letter-spacing:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`line-break`](https://www.w3.org/TR/css-text-4/#propdef-line-break) | ✓ | WD | `line-break:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`line-padding`](https://www.w3.org/TR/css-text-4/#propdef-line-padding) | 待提供 | WD | 建议名称: `line-padding:`; 建议提供: Text Level 4 排版 longhand,适合和现有 text/white-space/hyphenation 规则成组。 |
| [`overflow-wrap`](https://www.w3.org/TR/css-text-4/#propdef-overflow-wrap) | ✓ | WD | `overflow-wrap:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`tab-size`](https://www.w3.org/TR/css-text-4/#propdef-tab-size) | ✓ | WD | `tab-size:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-align`](https://www.w3.org/TR/css-text-4/#propdef-text-align) | ✓ | WD | `text-align:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-align-all`](https://www.w3.org/TR/css-text-4/#propdef-text-align-all) | 待提供 | WD | 建议名称: `text-align-all:`; 建议提供: Text Level 4 排版 longhand,适合和现有 text/white-space/hyphenation 规则成组。 |
| [`text-align-last`](https://www.w3.org/TR/css-text-4/#propdef-text-align-last) | ✓ | WD | `text-align-last:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-autospace`](https://www.w3.org/TR/css-text-4/#propdef-text-autospace) | 待提供 | WD | 建议名称: `text-autospace:`; 建议提供: Text Level 4 排版 longhand,适合和现有 text/white-space/hyphenation 规则成组。 |
| [`text-group-align`](https://www.w3.org/TR/css-text-4/#propdef-text-group-align) | 待提供 | WD | 建议名称: `text-group-align:`; 建议提供: Text Level 4 排版 longhand,适合和现有 text/white-space/hyphenation 规则成组。 |
| [`text-indent`](https://www.w3.org/TR/css-text-4/#propdef-text-indent) | ✓ | WD | `text-indent:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-justify`](https://www.w3.org/TR/css-text-4/#propdef-text-justify) | ✓ | WD | `text-justify:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-spacing`](https://www.w3.org/TR/css-text-4/#propdef-text-spacing) | 待提供 | WD | 建议名称: `text-spacing:`; 建议提供: Text Level 4 排版 longhand,适合和现有 text/white-space/hyphenation 规则成组。 |
| [`text-spacing-trim`](https://www.w3.org/TR/css-text-4/#propdef-text-spacing-trim) | 待提供 | WD | 建议名称: `text-spacing-trim:`; 建议提供: Text Level 4 排版 longhand,适合和现有 text/white-space/hyphenation 规则成组。 |
| [`text-transform`](https://www.w3.org/TR/css-text-4/#propdef-text-transform) | ✓ | WD | `text-transform:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-wrap`](https://www.w3.org/TR/css-text-4/#propdef-text-wrap) | ✓ | WD | `text-wrap:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-wrap-mode`](https://www.w3.org/TR/css-text-4/#propdef-text-wrap-mode) | ✓ | WD | `text-wrap-mode:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-wrap-style`](https://www.w3.org/TR/css-text-4/#propdef-text-wrap-style) | ✓ | WD | `text-wrap-style:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`white-space`](https://www.w3.org/TR/css-text-4/#propdef-white-space) | ✓ | WD | `white-space:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`white-space-collapse`](https://www.w3.org/TR/css-text-4/#propdef-white-space-collapse) | ✓ | WD | `white-space-collapse:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`white-space-trim`](https://www.w3.org/TR/css-text-4/#propdef-white-space-trim) | 待提供 | WD | 建议名称: `white-space-trim:`; 建议提供: Text Level 4 排版 longhand,适合和现有 text/white-space/hyphenation 规则成组。 |
| [`word-break`](https://www.w3.org/TR/css-text-4/#propdef-word-break) | ✓ | WD | `word-break:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`word-space-transform`](https://www.w3.org/TR/css-text-4/#propdef-word-space-transform) | 待提供 | WD | 建议名称: `word-space-transform:`; 建议提供: Text Level 4 排版 longhand,适合和现有 text/white-space/hyphenation 规则成组。 |
| [`word-spacing`](https://www.w3.org/TR/css-text-4/#propdef-word-spacing) | ✓ | WD | `word-spacing:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`wrap-after`](https://www.w3.org/TR/css-text-4/#propdef-wrap-after) | 待提供 | WD | 建议名称: `wrap-after:`; 建议提供: Text Level 4 排版 longhand,适合和现有 text/white-space/hyphenation 规则成组。 |
| [`wrap-before`](https://www.w3.org/TR/css-text-4/#propdef-wrap-before) | 待提供 | WD | 建议名称: `wrap-before:`; 建议提供: Text Level 4 排版 longhand,适合和现有 text/white-space/hyphenation 规则成组。 |
| [`wrap-inside`](https://www.w3.org/TR/css-text-4/#propdef-wrap-inside) | 待提供 | WD | 建议名称: `wrap-inside:`; 建议提供: Text Level 4 排版 longhand,适合和现有 text/white-space/hyphenation 规则成组。 |

### css-text-decor-3 (8/10)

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
| [`text-underline-position`](https://www.w3.org/TR/css-text-decor-3/#propdef-text-underline-position) | 待提供 | CRD | 建议名称: `text-underline-position:`; 建议提供: underline position 是常用文本装饰 longhand,与 underline/decoration 规则成组。 |

### css-text-decor-4 (3/10)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`text-decoration-inset`](https://drafts.csswg.org/css-text-decor-4/#propdef-text-decoration-inset) | 待提供 | ED | 建议名称: `text-decoration-inset:`; 建议提供: 已有 Chrome 平台信号,可与 text-decoration longhand 组一起教学。 |
| [`text-decoration-skip`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip) | 待提供 | WD | 建议名称: `text-decoration-skip:`; 建议提供: Text Decoration Level 4 skip/inset longhand 可补充下划线避让教学,低优先级实现。 |
| [`text-decoration-skip-box`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip-box) | 待提供 | WD | 建议名称: `text-decoration-skip-box:`; 建议提供: Text Decoration Level 4 skip/inset longhand 可补充下划线避让教学,低优先级实现。 |
| [`text-decoration-skip-ink`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip-ink) | ✓ | WD | `text-decoration-skip-ink:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-decoration-skip-inset`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip-inset) | 待提供 | WD | 建议名称: `text-decoration-skip-inset:`; 建议提供: Text Decoration Level 4 skip/inset longhand 可补充下划线避让教学,低优先级实现。 |
| [`text-decoration-skip-self`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip-self) | 待提供 | WD | 建议名称: `text-decoration-skip-self:`; 建议提供: Text Decoration Level 4 skip/inset longhand 可补充下划线避让教学,低优先级实现。 |
| [`text-decoration-skip-spaces`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip-spaces) | 待提供 | WD | 建议名称: `text-decoration-skip-spaces:`; 建议提供: Text Decoration Level 4 skip/inset longhand 可补充下划线避让教学,低优先级实现。 |
| [`text-decoration-thickness`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-thickness) | ✓ | WD | `decoration-thickness:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-emphasis-skip`](https://www.w3.org/TR/css-text-decor-4/#propdef-text-emphasis-skip) | 待提供 | WD | 建议名称: `text-emphasis-skip:`; 建议提供: Text Decoration Level 4 skip/inset longhand 可补充下划线避让教学,低优先级实现。 |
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

### css-ui-4 (5/16)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`accent-color`](https://www.w3.org/TR/css-ui-4/#propdef-accent-color) | ✓ | WD | `accent-color:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`appearance`](https://www.w3.org/TR/css-ui-4/#propdef-appearance) | ✓ | WD | `appearance:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`caret`](https://www.w3.org/TR/css-ui-4/#propdef-caret) | × | WD | 不提供: shorthand 固定不新增;由 `caret-color`、`caret-shape`、`caret-animation` 承接或单独评审。 |
| [`caret-animation`](https://www.w3.org/TR/css-ui-4/#propdef-caret-animation) | 待提供 | WD | 建议名称: `caret-animation:`; 建议提供: UI 交互属性与光标、焦点、导航相关,适合 interactivity 专项批次。 |
| [`caret-shape`](https://www.w3.org/TR/css-ui-4/#propdef-caret-shape) | ✓ | WD | `caret-shape:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`interactivity`](https://www.w3.org/TR/css-ui-4/#propdef-interactivity) | 待提供 | WD | 建议名称: `interactivity:`; 建议提供: UI 交互属性与光标、焦点、导航相关,适合 interactivity 专项批次。 |
| [`interest-delay`](https://www.w3.org/TR/css-ui-4/#propdef-interest-delay) | 待提供 | WD | 建议名称: `interest-delay:`; 建议提供: UI 交互属性与光标、焦点、导航相关,适合 interactivity 专项批次。 |
| [`interest-delay-end`](https://www.w3.org/TR/css-ui-4/#propdef-interest-delay-end) | 待提供 | WD | 建议名称: `interest-delay-end:`; 建议提供: UI 交互属性与光标、焦点、导航相关,适合 interactivity 专项批次。 |
| [`interest-delay-start`](https://www.w3.org/TR/css-ui-4/#propdef-interest-delay-start) | 待提供 | WD | 建议名称: `interest-delay-start:`; 建议提供: UI 交互属性与光标、焦点、导航相关,适合 interactivity 专项批次。 |
| [`nav-down`](https://www.w3.org/TR/css-ui-4/#propdef-nav-down) | 待提供 | WD | 建议名称: `nav-down:`; 建议提供: UI 交互属性与光标、焦点、导航相关,适合 interactivity 专项批次。 |
| [`nav-left`](https://www.w3.org/TR/css-ui-4/#propdef-nav-left) | 待提供 | WD | 建议名称: `nav-left:`; 建议提供: UI 交互属性与光标、焦点、导航相关,适合 interactivity 专项批次。 |
| [`nav-right`](https://www.w3.org/TR/css-ui-4/#propdef-nav-right) | 待提供 | WD | 建议名称: `nav-right:`; 建议提供: UI 交互属性与光标、焦点、导航相关,适合 interactivity 专项批次。 |
| [`nav-up`](https://www.w3.org/TR/css-ui-4/#propdef-nav-up) | 待提供 | WD | 建议名称: `nav-up:`; 建议提供: UI 交互属性与光标、焦点、导航相关,适合 interactivity 专项批次。 |
| [`pointer-events`](https://www.w3.org/TR/css-ui-4/#propdef-pointer-events) | ✓ | WD | `pointer-events:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`user-select`](https://www.w3.org/TR/css-ui-4/#propdef-user-select) | ✓ | WD | `user-select:`; 建议保留: 浏览器 UI、可访问性或渲染控制基础属性,保留价值高。 |
| [`window-drag`](https://drafts.csswg.org/css-ui-4/#propdef-window-drag) | 待提供 | ED | 建议名称: `window-drag:`; 建议提供: 桌面 WebView / PWA / app shell 标题栏拖拽有实际场景,可作为 interactivity 专项低优先级补齐。 |

### css-values-5 (0/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`interpolate-size`](https://www.w3.org/TR/css-values-5/#propdef-interpolate-size) | 待提供 | WD | 建议名称: `interpolate-size:`; 建议提供: `interpolate-size` 已有生态关注,能教学 auto 尺寸动画过渡。 |

### css-variables-1 (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`--*`](https://www.w3.org/TR/css-variables-1/#propdef-) | ✓ | CR | `$name:`; 建议保留: 现代 CSS 架构能力或布局基础能力,与 TeaCSS 可预测语法契合。 |

### css-view-transitions-1 (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`view-transition-name`](https://www.w3.org/TR/css-view-transitions-1/#propdef-view-transition-name) | ✓ | CRD | `view-transition-name:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |

### css-view-transitions-2 (0/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`view-transition-class`](https://www.w3.org/TR/css-view-transitions-2/#propdef-view-transition-class) | 待提供 | WD | 建议名称: `view-transition-class:`; 建议提供: View Transitions L2 与现有 `view-transition-name:` 成组,适合现代页面过渡教学。 |
| [`view-transition-group`](https://www.w3.org/TR/css-view-transitions-2/#propdef-view-transition-group) | 待提供 | WD | 建议名称: `view-transition-group:`; 建议提供: View Transitions L2 与现有 `view-transition-name:` 成组,适合现代页面过渡教学。 |
| [`view-transition-scope`](https://drafts.csswg.org/css-view-transitions-2/#propdef-view-transition-scope) | 待提供 | ED | 建议名称: `view-transition-scope:`; 建议提供: View Transitions L2 已有生态/Can I Use 信号,与现有 view-transition 规则成组。 |

### css-viewport (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`zoom`](https://drafts.csswg.org/css-viewport/#propdef-zoom) | ✓ | ED | `zoom:`; 可考虑删除或降级: ED 且历史兼容意味强;如要压缩 `presetStandard`,可优先评估是否移到兼容专项。 |

### css-will-change-1 (1/1)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`will-change`](https://www.w3.org/TR/css-will-change-1/#propdef-will-change) | ✓ | CRD | `will-change:`; 建议保留: 已提供且属于 CRD 覆盖项,当前没有删除收益高于迁移成本的证据。 |

### css-writing-modes-3 (4/6)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`direction`](https://www.w3.org/TR/css-writing-modes-3/#propdef-direction) | ✓ | REC | `direction:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`glyph-orientation-vertical`](https://www.w3.org/TR/css-writing-modes-3/#propdef-glyph-orientation-vertical) | × | REC | 不提供: SVG/CSS 历史遗留;使用 `writing-mode:` 或 `text-orientation:`。 |
| [`text-combine-upright`](https://www.w3.org/TR/css-writing-modes-3/#propdef-text-combine-upright) | ✓ | REC | `text-combine-upright:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`text-orientation`](https://www.w3.org/TR/css-writing-modes-3/#propdef-text-orientation) | ✓ | REC | `text-orientation:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |
| [`unicode-bidi`](https://www.w3.org/TR/css-writing-modes-3/#propdef-unicode-bidi) | 待提供 | REC | 建议名称: `unicode-bidi:`; 建议提供: `unicode-bidi` 是双向文本基础属性,与 writing-mode/direction 成组。 |
| [`writing-mode`](https://www.w3.org/TR/css-writing-modes-3/#propdef-writing-mode) | ✓ | REC | `writing-mode:`; 建议保留: 文字排版和国际化学习价值高,适合 Storybook 教学。 |

### css2 (1/5)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`page-break-after`](https://drafts.csswg.org/css2/#propdef-page-break-after) | × | ED | 不提供: 分页遗留属性;使用 `break-after:`。 |
| [`page-break-before`](https://drafts.csswg.org/css2/#propdef-page-break-before) | × | ED | 不提供: 分页遗留属性;使用 `break-before:`。 |
| [`page-break-inside`](https://drafts.csswg.org/css2/#propdef-page-break-inside) | × | ED | 不提供: 分页遗留属性;使用 `break-inside:`。 |
| [`property-name`](https://drafts.csswg.org/css2/#propdef-property-name) | × | ED | 不提供: W3C index 占位/历史条目,非实际可教学 CSS property。 |
| [`z-index`](https://drafts.csswg.org/css2/#propdef-z-index) | ✓ | ED | `z:`; 建议保留: 经典层叠属性;ED 来源只是索引指向 CSS2 draft,不建议删除。 |

### css3-exclusions (0/2)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`wrap-flow`](https://www.w3.org/TR/css3-exclusions/#propdef-wrap-flow) | 待提供 | WD | 建议名称: `wrap-flow:`; 建议提供: Exclusions wrap 属性是布局专项 WD,低优先级但可保留学习入口。 |
| [`wrap-through`](https://www.w3.org/TR/css3-exclusions/#propdef-wrap-through) | 待提供 | WD | 建议名称: `wrap-through:`; 建议提供: Exclusions wrap 属性是布局专项 WD,低优先级但可保留学习入口。 |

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

### filter-effects-1 (1/5)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`color-interpolation-filters`](https://www.w3.org/TR/filter-effects-1/#propdef-color-interpolation-filters) | 待提供 | WD | 建议名称: `color-interpolation-filters:`; 建议提供: SVG/filter 色彩属性可补全 filter effects 学习面,适合视觉专项批次。 |
| [`filter`](https://www.w3.org/TR/filter-effects-1/#propdef-filter) | ✓ | WD | `filter:`; 建议保留: 视觉效果属性已成组实现,能支撑完整 CSS 学习路径。 |
| [`flood-color`](https://www.w3.org/TR/filter-effects-1/#propdef-flood-color) | 待提供 | WD | 建议名称: `flood-color:`; 建议提供: SVG/filter 色彩属性可补全 filter effects 学习面,适合视觉专项批次。 |
| [`flood-opacity`](https://www.w3.org/TR/filter-effects-1/#propdef-flood-opacity) | 待提供 | WD | 建议名称: `flood-opacity:`; 建议提供: SVG/filter 色彩属性可补全 filter effects 学习面,适合视觉专项批次。 |
| [`lighting-color`](https://www.w3.org/TR/filter-effects-1/#propdef-lighting-color) | 待提供 | WD | 建议名称: `lighting-color:`; 建议提供: SVG/filter 色彩属性可补全 filter effects 学习面,适合视觉专项批次。 |

### motion-1 (5/6)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`offset`](https://www.w3.org/TR/motion-1/#propdef-offset) | × | WD | 不提供: shorthand 固定不新增;由 `offset-*` longhand 项承接。 |
| [`offset-anchor`](https://www.w3.org/TR/motion-1/#propdef-offset-anchor) | ✓ | WD | `offset-anchor:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`offset-distance`](https://www.w3.org/TR/motion-1/#propdef-offset-distance) | ✓ | WD | `offset-distance:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`offset-path`](https://www.w3.org/TR/motion-1/#propdef-offset-path) | ✓ | WD | `offset-path:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`offset-position`](https://www.w3.org/TR/motion-1/#propdef-offset-position) | ✓ | WD | `offset-position:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`offset-rotate`](https://www.w3.org/TR/motion-1/#propdef-offset-rotate) | ✓ | WD | `offset-rotate:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |

### scroll-animations-1 (10/11)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`animation-range`](https://www.w3.org/TR/scroll-animations-1/#propdef-animation-range) | ✓ | WD | `animation-range:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`animation-range-end`](https://www.w3.org/TR/scroll-animations-1/#propdef-animation-range-end) | ✓ | WD | `animation-range-end:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`animation-range-start`](https://www.w3.org/TR/scroll-animations-1/#propdef-animation-range-start) | ✓ | WD | `animation-range-start:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`scroll-timeline`](https://www.w3.org/TR/scroll-animations-1/#propdef-scroll-timeline) | ✓ | WD | `scroll-timeline:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`scroll-timeline-axis`](https://www.w3.org/TR/scroll-animations-1/#propdef-scroll-timeline-axis) | ✓ | WD | `scroll-timeline-axis:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`scroll-timeline-name`](https://www.w3.org/TR/scroll-animations-1/#propdef-scroll-timeline-name) | ✓ | WD | `scroll-timeline-name:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`timeline-scope`](https://www.w3.org/TR/scroll-animations-1/#propdef-timeline-scope) | 待提供 | WD | 建议名称: `timeline-scope:`; 建议提供: `timeline-scope` 与 scroll/view timeline 成组,便于讲解命名时间线作用域。 |
| [`view-timeline`](https://www.w3.org/TR/scroll-animations-1/#propdef-view-timeline) | ✓ | WD | `view-timeline:`; 建议保留: 虽是已存在 shorthand/组合入口,但使用面和教学价值高;删除会带来明显迁移成本。 |
| [`view-timeline-axis`](https://www.w3.org/TR/scroll-animations-1/#propdef-view-timeline-axis) | ✓ | WD | `view-timeline-axis:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`view-timeline-inset`](https://www.w3.org/TR/scroll-animations-1/#propdef-view-timeline-inset) | ✓ | WD | `view-timeline-inset:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |
| [`view-timeline-name`](https://www.w3.org/TR/scroll-animations-1/#propdef-view-timeline-name) | ✓ | WD | `view-timeline-name:`; 建议保留: 动效和变换学习价值高,且已按属性拆分维护。 |

### svg-markers (0/8)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`marker`](https://www.w3.org/TR/svg-markers/#MarkerProperty) | × | FPWD | 不提供: shorthand 固定不新增;由 `marker-start`、`marker-mid`、`marker-end` 承接。 |
| [`marker-end`](https://www.w3.org/TR/svg-markers/#MarkerEndProperty) | 待提供 | FPWD | 建议名称: `marker-end:`; 建议提供: SVG marker start/mid/end 是基础 marker 定位入口,比 knockout/pattern 更稳定可教。 |
| [`marker-knockout-left`](https://www.w3.org/TR/svg-markers/#MarkerKnockoutLeftProperty) | × | FPWD | 不提供: SVG marker knockout 专项能力,浏览器/教学证据不足。 |
| [`marker-knockout-right`](https://www.w3.org/TR/svg-markers/#MarkerKnockoutRightProperty) | × | FPWD | 不提供: SVG marker knockout 专项能力,浏览器/教学证据不足。 |
| [`marker-mid`](https://www.w3.org/TR/svg-markers/#MarkerMidProperty) | 待提供 | FPWD | 建议名称: `marker-mid:`; 建议提供: SVG marker start/mid/end 是基础 marker 定位入口,比 knockout/pattern 更稳定可教。 |
| [`marker-pattern`](https://www.w3.org/TR/svg-markers/#MarkerPatternProperty) | × | FPWD | 不提供: SVG marker pattern 专项能力,浏览器/教学证据不足。 |
| [`marker-segment`](https://www.w3.org/TR/svg-markers/#MarkerSegmentProperty) | × | FPWD | 不提供: SVG marker segment 专项能力,浏览器/教学证据不足。 |
| [`marker-start`](https://www.w3.org/TR/svg-markers/#MarkerStartProperty) | 待提供 | FPWD | 建议名称: `marker-start:`; 建议提供: SVG marker start/mid/end 是基础 marker 定位入口,比 knockout/pattern 更稳定可教。 |

### svg-strokes (0/3)

| W3C property | TeaCSS | W3C 状态 | 备注 |
|---|:---:|:---:|---|
| [`stroke-alignment`](https://www.w3.org/TR/svg-strokes/#StrokeAlignmentProperty) | × | FPWD | 不提供: 旧 FPWD 命名,新草案对应 `stroke-align`;未通过证据门槛。 |
| [`stroke-dashadjust`](https://www.w3.org/TR/svg-strokes/#StrokeDashadjustProperty) | × | FPWD | 不提供: 旧 FPWD 命名,新草案对应 `stroke-dash-justify`;未通过证据门槛。 |
| [`stroke-dashcorner`](https://www.w3.org/TR/svg-strokes/#StrokeDashcornerProperty) | × | FPWD | 不提供: 旧 FPWD 命名,新草案对应 `stroke-dash-corner`;未通过证据门槛。 |
