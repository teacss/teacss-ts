# 从 TeaCSS 0.6.9 升级到 0.7.1

TeaCSS 0.7.0 已发布到 npm 和 VS Code Marketplace。将使用中的 TeaCSS 包统一到 `0.7.0`，
迁移下列类名后重新生成 CSS。本版还新增 `box-shadow:none` 原生重置。

从更早版本升级时，先按 [0.6 升级指南](upgrading-to-0-6.md) 升到 0.6.9。
从 0.6.9 升级时，先完成下方“Alignment 前缀改为缩写”，再处理 0.7.1 的两项变化。

## 从 0.7.0 升级到 0.7.1

将使用中的 TeaCSS 包统一到 `0.7.1` 并重新生成 CSS。

- 内置的 Boxicons Brands 图标集改名为 `logo`：`icon:brands-github` 改为
  `icon:logo-github`。旧名称不再识别，也没有别名；替换 HTML、`@apply`、recipe 和
  safelist 中的 `icon:brands-*`。
- `lime` 改用 Yiplex 品牌青柠：`800` 为 `#BAC836`（深色模式 `#C6D43B`），`850`
  为按下态，`900/950` 为橄榄与苔墨文字。类名不变，颜色变化后请检查使用 `lime`
  的界面；`800/850` 仍是亮色实色，需要深色文字。

## Alignment 前缀改为缩写

Standard 的九个 Alignment utility 只保留三字母前缀。旧前缀直接失效：不再生成 CSS、
不出现在补全中，也没有别名或自动转换。生成的 CSS 属性、值和级联顺序不变。

| 0.6.9 | 0.7.0 | CSS 属性 |
| --- | --- | --- |
| `justify-content:` | `juc:` | `justify-content` |
| `justify-items:` | `jui:` | `justify-items` |
| `justify-self:` | `jus:` | `justify-self` |
| `align-content:` | `alc:` | `align-content` |
| `align-items:` | `ali:` | `align-items` |
| `align-self:` | `als:` | `align-self` |
| `place-content:` | `plc:` | `place-content` |
| `place-items:` | `pli:` | `place-items` |
| `place-self:` | `pls:` | `place-self` |

```html
<!-- 0.6.9 -->
<div class="d:flex justify-content:space-between align-items:center@md">...</div>
<!-- 0.7.0 -->
<div class="d:flex juc:space-between ali:center@md">...</div>
```

值、任意值、变量、`!`、条件后缀和分组写法都不变，例如 `ali:last`、`plc:[center_space-between]`、
`{juc:center;ali:center}@hover`。

需要替换的位置包括 HTML / JSX 类名、`@apply`、`cn` / `recipe` 的默认值、变体与调用方类名、
safelist、shortcut 定义、测试中的类名和生成 CSS 的选择器期望。不要替换普通 CSS 声明、
`style` 对象键、CSSOM 或 computed-style 读取中的属性名，它们仍是完整的 CSS 属性。

替换后检查：

1. 用 `rg -n '(justify|align|place)-(content|items|self):\S'` 查找残留类名；冒号后紧跟值的
   通常是 utility，带空格的是 CSS 声明，压缩 CSS 需逐条判断。
2. 开启 `unmatched: "warn"` 重新构建；旧前缀不保证得到迁移提示，以扫描结果为准。
3. 检查 `cn` / `recipe` 结果：`pli` / `plc` / `pls` 仍覆盖对应的两个单轴前缀，
   未替换的旧字符串会作为未知声明保留下来。
