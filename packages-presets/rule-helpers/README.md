# @teacss/rule-helpers

编写 TeaCSS 预设规则的辅助工具集。这是一层与框架无关的「值处理 / 规则编写」基础库,
被 [`@teacss/preset-standard`](../preset-standard) 以及构建集成
(`@teacss/directives`、`@teacss/postcss`)共用。

```ts
import { createValueHandler, parseCssColor, transformThemeFn } from "@teacss/rule-helpers";
```

下面按模块列出全部导出方法。

---

## 颜色解析(colors)

CSS 颜色值的解析、归一化与序列化。

### 类型

| 类型 | 说明 |
| --- | --- |
| `CSSColorValue` | `{ type: string; components: (string \| number)[]; alpha: string \| number \| undefined }` —— 解析后的结构化颜色。`type` 如 `rgb`/`hsl`/`oklch`,`components` 为各分量,`alpha` 为透明度。 |
| `RGBAColorValue` | `[r, g, b, a?]` 数字元组。 |
| `ParsedColorValue` | 调色板词条的完整解析结果:`{ color?; opacity; name; no; cssColor; alpha }`(色名、档位 `no`、结构化 `cssColor` 等)。 |

### 常量

| 常量 | 说明 |
| --- | --- |
| `cssNamedColors: ReadonlySet<string>` | 全部 CSS 具名颜色(如 `red`、`rebeccapurple`),用于判断一个标识符是否为颜色。 |
| `cssColorFunctions: string[]` | 支持的颜色函数名:`hsl/hsla/hwb/lab/lch/oklab/oklch/rgb/rgba`。 |
| `rectangularColorSpace: string[]` | 直角颜色空间列表(`srgb`、`display-p3`、`oklab`、`xyz` 等)。 |
| `polarColorSpace: string[]` | 极坐标颜色空间列表(`hsl`、`hwb`、`lch`、`oklch`)。 |
| `hueInterpolationMethods: string[]` | 色相插值方法(`shorter`/`longer`/`increasing`/`decreasing`)。 |
| `alphaPlaceholders: string[]` | 透明度占位符(`%alpha`、`<alpha-value>`)。 |
| `alphaPlaceholdersRE: RegExp` | 匹配上述占位符的正则。 |

### 方法

| 方法 | 签名 | 说明 |
| --- | --- | --- |
| `isInterpolatedMethod` | `(type?: string) => boolean` | 判断给定字符串是否为合法的色相插值方法。 |
| `hex2rgba` | `(hex?: string) => RGBAColorValue \| undefined` | 把 `#rgb`/`#rgba`/`#rrggbb`/`#rrggbbaa` 转成 RGBA 元组;非法返回 `undefined`。 |
| `parseCssColor` | `(str?: string) => CSSColorValue \| undefined` | 把任意 CSS 颜色字符串(具名 / hex / 函数式)解析为 `CSSColorValue`;无法解析返回 `undefined`。 |
| `colorOpacityToString` | `(color: CSSColorValue) => string \| number` | 从结构化颜色中取出透明度的字符串形式。 |
| `colorToString` | `(color: CSSColorValue \| string, alphaOverride?: string \| number) => string` | 把结构化颜色(或字符串)序列化回 CSS,可用 `alphaOverride` 覆盖透明度。 |

---

## 字符串 / 括号解析(utilities)

用于解析原子类语法中的括号段与分隔段。

| 方法 | 签名 | 说明 |
| --- | --- | --- |
| `getBracket` | `(str, open, close) => [matched, rest, before] \| undefined` | 从 `str` 起始处提取一段配对括号。返回 `[括号内整段, 括号之后的剩余, 括号之前的部分]`;不配对返回 `undefined`。 |
| `getStringComponent` | `(str, open, close, separators) => [head, rest] \| undefined` | 在尊重括号嵌套的前提下,按 `separators` 切出第一段。返回 `[第一段, 剩余]`。 |
| `getStringComponents` | `(str, separators, limit?, open="(", close=")") => string[] \| undefined` | 反复调用 `getStringComponent`,把字符串切成多段数组;可用 `limit` 限制段数。 |

---

## CSS 函数解析(directive / icon)

解析样式源码里的 `theme()`、`icon()` 与 `@screen` 断点,供 `@teacss/directives`、
`@teacss/postcss` 复用。

| 导出 | 签名 | 说明 |
| --- | --- | --- |
| `themeFnRE` | `RegExp` | 匹配 `theme(...)` 调用的全局正则。 |
| `hasThemeFn` | `(str: string) => boolean` | 快速判断字符串中是否包含 `theme()`。 |
| `transformThemeFn` | `(code, theme, throwOnMissing=true) => string` | 把 `code` 中所有 `theme(path)` 替换成主题里对应的值;`throwOnMissing` 为 `true` 时缺失即抛错,否则保留原样。 |
| `transformThemeString` | `(code, theme, throwOnMissing=true) => string \| undefined` | 解析单个 `theme()` 参数(如 `colors.red-06/50`,支持 `/alpha`),返回最终值;缺失时按 `throwOnMissing` 抛错或返回 `undefined`。 |
| `calcMaxWidthBySize` | `(size: string) => string` | 由断点尺寸算出 `max-width`(对 `px` 减 `0.1px`,其余用 `calc(... - 0.1px)`),供 `@screen` 的 `lt`/`at` 区间使用。 |
| `iconFnRE` | `RegExp` | 匹配 `icon(...)` 调用的全局正则。 |
| `hasIconFn` | `(str: string) => boolean` | 快速判断字符串中是否包含 `icon()`。 |

---

## 规则值处理器(handlers)

把多个「取值函数」组合成可链式调用的处理器,用于规则里按优先级尝试解析一个值。

| 导出 | 签名 | 说明 |
| --- | --- | --- |
| `ValueHandlerCallback<T>` | `(str: string, theme?: T) => string \| number \| undefined` | 单个取值函数类型:能解析则返回值,否则返回 `undefined`。 |
| `ValueHandler<K, T>` | 类型 | 处理器类型:既是可调用函数,也带有各处理器的链式属性。 |
| `createValueHandler` | `(handlers: Record<K, ValueHandlerCallback<T>>) => ValueHandler<K, T>` | 由一组命名处理器创建链式处理器。用法:`h.bracket.cssvar.rem(value)` —— 依次尝试 `bracket`→`cssvar`→`rem`,返回第一个非空结果。 |

---

## @property 注册(properties)

| 方法 | 签名 | 说明 |
| --- | --- | --- |
| `defineProperty` | `(property, { syntax?, inherits?, initialValue? }) => CSSValueInput` | 生成一条 `@property` 注册声明(用于可叠加/可动画的自定义属性),指定 `syntax`、是否 `inherits`、初始值。 |

---

## 伪类 / 伪元素变体(pseudo)

伪类、伪元素及其函数式形态的词表与变体工厂。

### 词表常量

| 常量 | 说明 |
| --- | --- |
| `PseudoClasses` / `PseudoClassesKeys` | 伪类名 → 选择器映射(如 `hover` → `:hover`)及其键列表。 |
| `PseudoClassesColon` / `PseudoClassesColonKeys` | 需要双冒号的伪元素映射(如 `backdrop` → `::backdrop`)及其键列表。 |
| `PseudoClassFunctions` / `PseudoClassFunctionsStr` | 函数式伪类列表 `["not","is","where","has"]` 及其 `\|` 连接串。 |
| `PseudoClassesMulti` / `PseudoClassesMultiStr` | 一对多的伪元素(如 `selection` → `::selection` 等)及其键串。 |
| `PseudoClassesStr` / `PseudoClassesColonStr` | 上述词表排序后用 `\|` 连接的字符串(供构造正则)。 |
| `PseudoClassesAndElementsStr` / `PseudoClassesAndElementsColonStr` | 伪类+伪元素合并后的连接串。 |
| `excludedPseudo` | 不参与某些处理的伪元素列表(如各 `::-webkit-scrollbar*`)。 |

### 类型

| 类型 | 说明 |
| --- | --- |
| `PseudoVariantOptions` | `{ attributifyPseudo?: boolean; prefix?: string \| string[] }` —— 标签式伪类用 `[group=""]` 还是 `.group`,以及前缀。 |
| `PseudoVariantUtilities<Theme>` | 变体工厂所需的工具集:`{ getBracket; h; variantGetBracket }`。 |

### 工厂方法(均返回 `VariantObject` 供预设注册)

| 方法 | 签名 | 说明 |
| --- | --- | --- |
| `createPseudoClassesAndElements` | `(utils) => VariantObject[]` | 生成全部基础伪类 / 伪元素变体(`hover`、`focus`、`before` 等)。 |
| `createPseudoClassFunctions` | `(utils) => VariantObject` | 生成函数式伪类变体(`not()`/`is()`/`where()`/`has()`)。 |
| `createTaggedPseudoClasses` | `(options, utils) => VariantObject[]` | 生成带标签的关系型伪类变体(`group-*`、`peer-*`、`parent-*`、`previous-*`)。 |
| `createTaggedPseudoClassMatcher` | `(tag, parent, combinator, utils) => VariantObject` | 单个标签式伪类变体的底层构造器(被 `createTaggedPseudoClasses` 调用)。 |
| `createPartClasses` | `() => VariantObject` | 生成 `part-[...]` → `::part(...)` 变体。 |

---

## 变体匹配器(variants)

构造通用变体与解析变体参数的底层工具。

| 方法 | 签名 | 说明 |
| --- | --- | --- |
| `variantMatcher` | `(name, handler, options?) => VariantObject` | 按名字前缀匹配的变体工厂:命中后用 `handler` 改写 `VariantHandlerContext`(可传单个或数组)。 |
| `variantParentMatcher` | `(name, parent) => VariantObject` | 生成把规则包进某个 at-rule/父选择器(`parent`)的变体。 |
| `variantGetBracket` | `(prefix, matcher, separators) => [match, rest, sep] \| undefined` | 从 `prefix` 后提取一段方括号内容,返回 `[括号段, 剩余, 命中的分隔符]`。 |
| `variantGetParameter` | `(prefix, matcher, separators) => [body, rest, label] \| undefined` | 解析变体参数(支持 `prefix[...]` 与 `/label` 标签),返回 `[主体, 剩余, 标签]`。 |

---

## 常量(constants)

| 常量 | 说明 |
| --- | --- |
| `globalKeywords` | CSS 全局关键字:`["inherit", "initial", "revert", "revert-layer", "unset"]`(规则可统一接受这些值)。 |
