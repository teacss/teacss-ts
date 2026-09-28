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

## 一个基础单位控制默认距离

Radix 九档间距以固定基值乘倍率，保留 4、8、12、16、24、32、40、48、64 的比例。
见 [space tokens](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/styles/tokens/space.css)
及 [scaling tokens](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/styles/tokens/scaling.css)。

TeaCSS 按用户确认的链路进一步收敛：`--scaling → --spacing → 所有默认距离`。
只有基础单位定义 `calc(0.25rem * var(--scaling, 1))`；默认命名档位从 `--spacing`
派生，倍数为 `1,2,3,4,6,8,10,12,16`。原比例和公开变量不变，倍率只应用一次。
直接覆盖根 `--spacing` 也会改变默认命名档位。

现有 `$scaling:0.5@sm` 负责输出变量与媒体条件，不增加规则或配置。把 class 放在
html，根上的 spacing 在断点变化时重新计算，后代同步继承。未设置倍率时 fallback
为1，因此连 `--scaling: 1` 的默认声明都不需要生成。

应用的固定间距覆盖仍为最终值；自定义比例可引用 `--spacing`。不自动包装任意
用户值，不新增局部缩放注册、倍率专用 preflight 分支或通用派生变量求值系统。
普通子元素只改倍率不会重算祖先已经求值的 spacing；已有扩展点按通用语义工作。
颜色边界不重新发送独立 spacing、字体或圆角，防止抹去继承的应用覆盖。

## Portal 与实际 DOM

TeaCSS 区域依据实际 DOM。Portal 内容继承目标容器的颜色和已计算间距，不根据
组件树自动搬运上下文。
Radix Portal 参见 [官方文档](https://www.radix-ui.com/themes/docs/components/portal)
及 [固定版本导出](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/components/portal.tsx)。
