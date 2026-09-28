# 角色组合、颜色覆盖与间距缩放：Radix 参考

研究日期：2026-09-28。适用范围：0.6.2 提案与规格，不代表已发布行为。
Radix Themes 源码固定于 `1faff10ac26ae17f09944d418c6949b93fc6b566`。

## 独立选择与最近祖先继承

Radix 通过公开 CSS tokens 供组件消费，嵌套 Theme 未指定的字段从父 Theme 继承。
TeaCSS 0.6.2 用七个独立角色属性组合色板；同一元素可只设置 primary 和 success，
其余角色继续继承。子层修改一个角色不改写其他角色，也不使 mode 回到 html。

依据：[Theme API](https://www.radix-ui.com/themes/docs/components/theme)、
[Nesting](https://www.radix-ui.com/themes/docs/components/theme#nesting)、
[固定版本 Theme 实现](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/components/theme.tsx#L119-L146)。

| 方面 | Radix Themes | TeaCSS 0.6.2 |
| --- | --- | --- |
| 选择组合 | Theme 的独立字段 | 七个 `data-css-<role>` 与独立 mode |
| 嵌套继承 | 未提供字段沿最近父 Theme 继承 | 每个角色、mode 分别沿最近祖先继承 |
| 配色关系 | accent 可自动匹配 gray | 属性独立；默认 focused 跟随最终 neutral |
| 缩放 | scaling 影响间距、字号与行高 | `--scaling` 只用于默认 spacing 及实际消费者 |
| 运行环境 | Theme 使用 React context | 基于 DOM 与 CSS，无 React 或观察器依赖 |

配色参考：[颜色 tokens](https://www.radix-ui.com/themes/docs/theme/color)、
[自动中性色匹配函数](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/helpers/get-matching-gray-color.ts)。

## 色板身份与色值分开

角色属性只能选择库提供并已启用的物理色板名称。`@primary "red,blue";` 等 CSS
列表同时定义允许范围与生成的角色映射，是唯一公开入口；移除 `theme.rolePalettes`。
编译器保留内部解析数据供生成、校验与补全共享，不注册自定义方案或跨角色映射。

颜色变量仍可覆盖：`--color-red-900` 改变 red 的某个档位，不会改变其内置身份，
也不会产生新的可选名称。既有全局颜色配置及普通颜色 utility 继续保留；即便它们
定义了新色名，也不能把新名字当作角色属性值。内置身份必须从库内目录判定，不能
从用户扩展后的主题键推断。

## 继承选择身份，再按本地模式求值

CSS 自定义属性在声明点求值后继承。父层 primary=blue，子层 mode=dark，子层
要继承 blue 这个选择并读取 dark blue，不能直接使用父层已经计算的 light blue。
因此每个角色有独立选择作用域，同名属性才截断；颜色声明点根据最近选择和模式
重新绑定引用。mode 作用域也独立，其他角色标记不会改变它。

focused 的默认关系同样在最终声明点绑定；祖先显式 focused=blue 则保持独立。
空/未知选择仅恢复该项的默认身份，删除属性才恢复祖先选择。
颜色区域不能重置独立间距。上述规则需要动态浏览器验证，不能只检查静态 CSS。
固定两层 scope 的候选模板与现有产物测量见[角色 CSS 输出记录](role-css-output.md)。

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

角色引用物理色板时仍需在最终颜色声明点绑定，以使用最近继承的选择与本地模式色值。
颜色边界不重新发送独立 spacing、字体或圆角，防止抹去继承的应用覆盖。
已有 shadow 消费处模板继续处理局部引用；应用任意派生变量遵守原生 CSS 求值，
本版不提供普遍的变量重绑定系统。

## Portal 与实际 DOM

TeaCSS 区域依据实际 DOM。Portal 内容继承目标容器的颜色和已计算间距；要在
目标重新计算间距，应用使用明确的声明点及倍率。不根据组件树自动搬运上下文。
Radix Portal 参见 [官方文档](https://www.radix-ui.com/themes/docs/components/portal)
及 [固定版本导出](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/components/portal.tsx)。
