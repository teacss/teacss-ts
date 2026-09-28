# 根级角色选择、颜色覆盖与间距缩放：Radix 参考

研究日期：2026-09-28。适用范围：0.6.2 提案与规格，不代表已发布行为。
Radix Themes 源码固定于 `1faff10ac26ae17f09944d418c6949b93fc6b566`。

## 独立选择与根级配置

Radix 通过公开 CSS tokens 供组件消费，嵌套 Theme 未指定的字段从父 Theme 继承。
TeaCSS 0.6.2 采用独立角色与公开变量，将七个角色、`data-css-scheme` 模式属性
及其别名全部限定在 html。根可组合 primary、success 等属性，未指定角色使用配置默认值；
子元素继承已计算颜色，不能通过角色或模式属性建立局部配色。

依据：[Theme API](https://www.radix-ui.com/themes/docs/components/theme)、
[Nesting](https://www.radix-ui.com/themes/docs/components/theme#nesting)、
[固定版本 Theme 实现](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/components/theme.tsx#L119-L146)。

| 方面 | Radix Themes | TeaCSS 0.6.2 |
| --- | --- | --- |
| 选择组合 | Theme 的独立字段 | html 上七个 `data-css-<role>` 与独立 mode |
| 嵌套能力 | 未提供字段沿最近父 Theme 继承 | 选择只在 html 生效，后代继承颜色值 |
| 配色关系 | accent 可自动匹配 gray | 属性独立；默认 focused 跟随最终 neutral |
| 缩放 | scaling 影响间距、字号与行高 | `--scaling` 只用于默认 spacing 及实际消费者 |
| 运行环境 | Theme 使用 React context | 普通根选择器和 CSS 变量，无 React 或观察器依赖 |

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

## 在同一根元素求值，后代继承结果

根上的物理色值、默认别名和显式角色映射由普通 CSS 层叠决定，再由浏览器求值。
基础表只提供一次，非默认 mode 声明相对基础表的差异，每个角色候选只生成一组映射。
不需要最近祖先算法、颜色作用域、动态失效辅助规则或颜色派生链的反向重绑算法。
引用图只服务现有候选校验与按需输出。

focused 默认引用根上最终 neutral；根显式选择 focused 时使用该色板。角色值为空、
未知或未启用时使用该角色的配置默认映射；删除属性同样恢复默认。子元素上的角色、
mode 和别名均不影响结果。

`preflightRoot` 保留主动重申全局定义的职责，读取 html 当前选择，不成为局部主题
入口。普通 CSS 的局部变量覆盖遵循声明点求值，不自动重算根上已计算的别名。
普通根选择器模板、额外声明点及历史产物测量见[角色 CSS 输出记录](role-css-output.md)。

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
子元素上的颜色标记不构成声明点，不重发 spacing、字体或圆角等变量。

## Portal 与实际 DOM

TeaCSS 的配色由 html 选择。Portal 内容按实际 DOM 继承目标位置的变量和已计算
间距，不根据组件树建立或搬运局部配色上下文。
Radix Portal 参见 [官方文档](https://www.radix-ui.com/themes/docs/components/portal)
及 [固定版本导出](https://github.com/radix-ui/themes/blob/1faff10ac26ae17f09944d418c6949b93fc6b566/packages/radix-ui-themes/src/components/portal.tsx)。
