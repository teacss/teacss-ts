# 角色配色与间距缩放：Radix 参考与 TeaCSS 边界

研究日期：2026-09-28。适用范围：0.6.2 方案与实现规格，不代表已发布行为。
Radix Themes 源码固定于 `1faff10ac26ae17f09944d418c6949b93fc6b566`。

## 可借鉴的设计

Radix 通过公开 CSS tokens 供组件消费，Theme 将颜色、外观、圆角与 scaling
作为可分别选择的配置。组件因此可以保持相同结构与样式表达，随所在区域改变外观。
依据：[Theme API](https://www.radix-ui.com/themes/docs/components/theme)、
[颜色 tokens](https://www.radix-ui.com/themes/docs/theme/color)。

TeaCSS 保留七角色作为组件颜色语言，使用 `data-css-<role>` 选择角色配色方案；
间距通过原生 `--scaling` 变量控制，无需注册密度选项。一个角色入口同时设置
其他角色是 TeaCSS 的扩展，不归因于 Radix 已提供七角色跨写能力。

## 明确保留的差异

| 方面 | Radix Themes | TeaCSS 0.6.2 |
| --- | --- | --- |
| 嵌套配置 | 未提供字段从最近父 Theme 继承 | 颜色保留本地 → html → 默认；间距原生继承 |
| 缩放 | scaling 同时影响间距、字号和行高 | `--scaling` 只用于默认间距及实际消费者 |
| 配色关系 | accent 可自动匹配 gray | 由方案明确声明 neutral 等目标角色 |
| 运行环境 | Theme 使用 React context | CSS 配置与 DOM 属性，不引入 React 依赖 |

Radix 的父级继承见 [Nesting](https://www.radix-ui.com/themes/docs/components/theme#nesting)
及 [固定版本 Theme 实现](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/components/theme.tsx#L119-L146)。
缩放范围见 [Spacing](https://www.radix-ui.com/themes/docs/theme/spacing)，
自动中性色匹配见 [固定版本匹配函数](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/helpers/get-matching-gray-color.ts)。

## 配置与运行时选择是两个阶段

CSS 方案名使用引号，与既有列表指令保持一致。新方案采用独立块指令，
避免占用 `@custom <mode>` 的字面模式名空间。

同名配置方案沿用 `mergeThemes` 按叶路径深合并；现有 `$reset` 与 `extendTheme`
行为保持不变，不为方案新增 Core 合并规则。合并后的最终配置必须通过完整性校验。

DOM 运行时，同一来源入口选择新方案时，完整替换该来源旧方案的输出。
例如根 primary 方案同时提供 success，本地 primary 改为仅设置自身的物理色板后，
根 primary 带出的 success 不再参与该区域；它应由其余有效来源或默认值决定。

## 每个默认档位使用原基值乘倍率

Radix 九档间距以固定基值乘倍率，保留 4、8、12、16、24、32、40、48、64 的比例。
见 [space tokens](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/styles/tokens/space.css)
及 [scaling tokens](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/styles/tokens/scaling.css)。

TeaCSS 同样保留各档原基值：`--spacing` 默认是 `calc(0.25rem * var(--scaling))`，
`--spacing-5x` 默认是 `calc(1.5rem * var(--scaling))`。倍率默认1，命名比例不变，
每个默认值只乘一次，公开变量及 utility 原来的变量引用保持可用。

应用自定义仍是最终 CSS 值，不再统一包一层倍率；想参与缩放时明确写表达式。
这避免私有基线图、自动转换用户表达式以及重复缩放，也无需新的密度配置字段。

## 声明点决定局部缩放是否重新求值

自定义属性中的 `var()` 在声明元素计算后继承。页面根改变 `--scaling` 可以直接
更新根上的默认间距；普通后代只改倍率，不会重新计算已经继承的间距值。
因此 0.6.2 固定为页面级优先，局部复用既有 `preflightRoot` 额外声明点。
额外声明点重发 spacing 表达式，不重置倍率，也不成为颜色区域。

颜色候选引用物理色板时仍需在最终颜色区域绑定，以使用本地模式的色值。
颜色边界不重新发送独立 spacing、字体或圆角，防止抹去继承的应用覆盖。
已有 shadow 消费处模板继续处理局部引用；应用任意派生变量遵守原生 CSS 求值，
本版不提供普遍的变量重绑定系统。

## Portal 与实际 DOM

TeaCSS 区域依据实际 DOM。Portal 内容继承目标容器的颜色和已计算间距；要在
目标重新计算间距，应用使用明确的声明点及倍率。不根据组件树自动搬运上下文。
Radix Portal 参见 [官方文档](https://www.radix-ui.com/themes/docs/components/portal)
及 [固定版本导出](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/components/portal.tsx)。
