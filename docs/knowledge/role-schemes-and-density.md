# 角色配色与页面密度：Radix 参考与 TeaCSS 边界

研究日期：2026-09-28。适用范围：0.6.2 方案与实现规格，不代表已发布行为。
Radix Themes 源码固定于 `1faff10ac26ae17f09944d418c6949b93fc6b566`。

## 可借鉴的设计

Radix 通过公开 CSS tokens 供组件消费，Theme 将颜色、外观、圆角与 scaling
作为可分别选择的配置。组件因此可以保持相同结构与样式表达，随所在区域改变外观。
依据：[Theme API](https://www.radix-ui.com/themes/docs/components/theme)、
[颜色 tokens](https://www.radix-ui.com/themes/docs/theme/color)。

TeaCSS 保留七角色作为组件颜色语言，通过 `data-css-<role>` 选择配色，
通过 `data-css-spacing` 独立选择距离标尺，不恢复 `data-css-theme`。
一个角色入口的方案能够同时设置其他角色，是 **TeaCSS 的扩展设计**，
不能归因于 Radix 已提供七角色跨角色方案能力。

## 明确保留的差异

| 方面 | Radix Themes | TeaCSS 0.6.2 |
| --- | --- | --- |
| 嵌套配置 | 未提供字段从最近父 Theme 继承 | 颜色保留本地 → html → 默认；spacing 使用最近祖先继承 |
| 密度 | scaling 同时影响间距、字号和行高 | 只改变 spacing 标尺及实际消费它的值 |
| 配色关系 | accent 可自动匹配 gray | 由方案明确声明 neutral 等目标角色 |
| 运行环境 | Theme 使用 React context | CSS 配置与 DOM 属性，不引入 React 依赖 |

Radix 的父级继承见 [Nesting](https://www.radix-ui.com/themes/docs/components/theme#nesting)
及 [固定版本 Theme 实现](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/components/theme.tsx#L119-L146)。
其倍率范围见 [Spacing](https://www.radix-ui.com/themes/docs/theme/spacing)，
自动中性色匹配见 [固定版本匹配函数](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/helpers/get-matching-gray-color.ts)。

TeaCSS 的间距选择不会直接缩放字体、圆角、阴影、断点或动画；应用显式引用
spacing 建立的依赖仍按声明求值。固定长度、百分比及 container 标尺不自动缩放。
这使品牌、模式和距离能够独立组合，也避免将间距选择解释为全页面缩放。

## 配置与运行时选择是两个阶段

CSS 方案名使用引号，与既有列表指令保持一致。新方案采用独立块指令，
避免占用 `@custom <mode>` 的字面模式名空间。

同名配置方案沿用 `mergeThemes` 按叶路径深合并；现有 `$reset` 与 `extendTheme`
行为保持不变，不为方案新增 Core 合并规则。合并后的最终配置必须通过完整性校验。

DOM 运行时，同一来源入口选择新方案时，完整替换该来源旧方案的输出。
例如根 primary 方案同时提供 success，本地 primary 改为仅设置自身的物理色板后，
根 primary 带出的 success 不再参与该区域；它应由其余有效来源或默认值决定。

## 倍率必须从独立基线计算

Radix 的九档距离以固定基值乘倍率，仍保留 4、8、12、16、24、32、40、48、64
的非线性比例。见 [固定版本 space tokens](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/styles/tokens/space.css)
与 [scaling tokens](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/styles/tokens/scaling.css)。

TeaCSS 方案使用正有限 `scale`，从全局完整基线生成标尺，再应用 `values`
的最终绝对覆盖。数值基础单位、命名档位及自定义键均保留原义；不能把 `5x`
重新解释为基础单位的五倍。每个方案从同一基线独立展开，嵌套方案不累乘。

基线必须有独立依赖图。例如自定义键引用 `--spacing-4x` 时，不能先缩放其依赖，
又对依赖计算后的结果重复施加倍率。`values` 的覆盖也不能反过来污染基线。
内层未覆盖的键恢复其方案对应基线结果，不残留外层方案的自定义值。

## CSS 计算时机与双轴重绑定

自定义属性中的 `var()` 在声明元素计算后继承。若根候选在 html 上将
`var(--color-blue-900)` 计算为根 light 的值，局部 dark 区域便无法重新取色。
方案的有效颜色引用必须在目标颜色区域重新声明，使用该区域的最终模式；
focused 的默认关系也必须绑定该区域最终解析出的 neutral。

非颜色变量不能简单地全部移到 html。`--font-size-custom` 若依赖 spacing，
只在 html 声明会冻结根距离；阴影变量若依赖角色颜色，也需随颜色区域重算。
实现应按传递依赖区分基础值与派生值：

- 颜色边界重绑定依赖颜色的派生变量，不重置独立 spacing 值。
- spacing 边界重绑定依赖 spacing 的派生变量，不重置独立颜色选择。
- 同时依赖两个轴的变量，在任一对应边界重新计算。
- `preflightBase`、`preflightRoot`、变量前缀及按需输出使用一致的依赖规则。

这些规则需要浏览器计算值测试，覆盖动态属性、模式切换、嵌套、节点移动与优化输出。
配置静态校验不能替代对继承计算时机的验证。

## Portal 与实际 DOM

TeaCSS 区域依据实际 DOM。移动到 portal 容器的内容继承目标容器的颜色和间距；
应用需要保留来源选择时，必须在目标位置明确提供相应属性。
不承诺根据组件树自动搬运上下文，也不因此增加 React context 或运行时依赖。
Radix Portal 的职责同样是将子树渲染到另一处 DOM；参见
[官方 Portal 文档](https://www.radix-ui.com/themes/docs/components/portal) 和
[固定版本导出](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/components/portal.tsx)。
