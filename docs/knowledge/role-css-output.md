# 角色 CSS 输出基线与根选择模板

日期：2026-09-28。服务于[0.6.2 提案](../proposals/v0.6.2-role-color-schemes.md)
与[角色规格](../specs/v0.6.2.1-role-color-schemes.md)。根选择实现与浏览器验收见
[实施记录](v0.6.2-implementation.md)；下方旧区域数据保留作历史对比。
模板中的模式属性与默认映射已同步为 0.6.4；历史测量仍对应当时的原始产物。

## 1. 列表既是候选范围，也是生成清单

```css
@primary "gray,red,blue";
@neutral "sage,slate";
@focused "blue";
@success "jade,green";
```

七个角色、mode 及其别名只在 html 生效，子元素上的这些标记不参与配色。
完整模式下，这四行需要8组独立角色映射。每个 `(角色,色板)` 只声明对应角色档位
引用，多个角色复用根上的物理色值；不展开角色组合，也不按 mode 复制映射。
完整输出每组12档；按需输出可裁掉无引用角色/档位，被引用角色的全部候选仍可切换。

移除 `theme.rolePalettes` 简化的是公开配置和合并优先级。编译器仍需 CSS 列表的
内部解析结果；单独删除配置字段不会自动减小 CSS。体积优化来自只在根选择、共享
基础值、模式差异和独立角色映射，并按引用闭包裁剪按需产物；不再为局部配色生成
作用域或浏览器失效辅助规则。

## 2. 旧区域实现的历史基线

基线提交：`d7d72059`，Bun 1.4.2。默认 Standard、8个候选、无自定义 mode/alias/preflightRoot，
输入5个 tokens：

```text
text-color:primary-900 bg-color:neutral-100 outline-color:focused-700 text-color:success-900 p:4
```

`generator.generate(..., { minify: true })` 的结果记作原始产物；再经过
LightningCSS 1.33.0 的 `minify: true`，不指定额外 targets；gzip 使用 level 9。
下表包含 reset、主题、动态依赖和 utilities，不是只有角色映射的体积。

| preflight | 原始 UTF-8 字节 | 优化后字节 | 优化后 gzip 字节 | scope 数 |
| --- | ---: | ---: | ---: | ---: |
| `true` | 63,077 | 61,079 | 11,368 | 10 |
| `"on-demand"` | 12,831 | 12,301 | 2,059 | 10 |

该历史实现的普通选择器动态失效辅助规则共36条、2,682字节；两种模式均有这些规则。
仅主题 preflight 的非颜色声明共230项、8,856字节；去重后115项、4,428字节。
这里的重复来自基础与模式声明体。辅助规则用于旧区域作用域的浏览器兼容；新版
改用普通根选择器后不再沿用它们。以上仅是旧产物测量，不能当作新设计的体积或收益。

### 复现主要体积数字

在基线提交的仓库根目录临时保存并用 Bun 执行以下脚本。旧 `rolePalettes` 只用于
还原历史实现的测量；0.6.2 改用 CSS 列表解析相同候选，保留其余测量条件。

```ts
import { createGenerator } from "./packages-engine/core/src/index.ts";
import { presetStandard } from "./packages-presets/preset-standard/src/index.ts";
import { contextDependencyCSS } from "./packages-presets/preset-standard/src/context-dependencies.ts";
import { transform } from "./packages-presets/preset-standard/node_modules/lightningcss/node/index.js";
import { gzipSync } from "node:zlib";

const rolePalettes = {
  primary: ["gray", "red", "blue"], neutral: ["sage", "slate"],
  focused: ["blue"], success: ["jade", "green"],
};
const tokens = ["text-color:primary-900", "bg-color:neutral-100",
  "outline-color:focused-700", "text-color:success-900", "p:4"];
for (const preflight of [true, "on-demand"] as const) {
  const generator = await createGenerator({
    presets: [presetStandard({ preflight })], theme: { rolePalettes },
  });
  const { css } = await generator.generate(tokens, { minify: true });
  const optimized = transform({ filename: "colors.css", code: Buffer.from(css), minify: true }).code;
  const helpers = contextDependencyCSS({}, generator.config.theme);
  console.log({ preflight, raw: Buffer.byteLength(css), optimized: optimized.length,
    gzip: gzipSync(optimized, { level: 9 }).length,
    scopes: (css.match(/@scope\b/g) ?? []).length,
    helperBytes: Buffer.byteLength(helpers), helperRules: (helpers.match(/\{/g) ?? []).length });
}
```

## 3. 0.6.2 根选择实现的测量

2026-09-28，Bun 1.4.2、LightningCSS 1.33.0，保持上方8候选、5 tokens、
优化选项及 gzip level 9 相同；候选通过 CSS 入口列表传递。

| preflight | 原始 UTF-8 字节 | 优化后字节 | 优化后 gzip 字节 | scope / 失效辅助规则 |
| --- | ---: | ---: | ---: | ---: |
| `true` | 47,913 | 46,410 | 10,743 | 0 / 0 |
| `"on-demand"` | 4,981 | 4,575 | 1,511 | 0 / 0 |

原始输出分别减少约24.0%和61.2%；优化后 gzip 分别减少约5.5%和26.6%。
完整模式保留物理色板；主要变化是基础表只声明一次、mode 仅声明差异、角色映射
每个候选只输出一次，删除区域和失效辅助规则。按需模式同时只保留消费变量的
正向依赖闭包。这是该固定样例的测量，不是所有应用的压缩比例。

复现新版：将上方历史脚本的旧配置替换为 `resolveEntryConfig()` 解析本页列表，
通过 `{ ...config, presets: [presetStandard({ preflight }), ...config.presets] }`
保留内部候选快照；删除历史 `contextDependencyCSS` 调用。其余 tokens 与测量方式保持不变。

## 4. 根选择与普通 CSS 层叠

所有选择都在 html 上，物理色值、角色引用和应用已知变量在同一点求值，后代继承
已计算结果。无需追踪最近角色、嵌套 mode 或颜色反向派生重绑范围。
[CSS Variables 求值规则](https://www.w3.org/TR/css-variables-1/#using-variables)

基础值、非默认 mode 差异、显式角色映射依次输出，选择器均为零特异性：

```css
/* 只展示部分变量；基础表包含其余需要的色值、别名和非颜色标尺。 */
:where(html) {
  --color-blue-900: #175aab;
  --color-primary-900: var(--color-ink-900);
  --color-neutral-900: var(--color-gray-900);
  --color-focused-900: var(--color-neutral-900);
}

:where(html[data-css-appearance="dark"]) {
  --color-blue-900: #b4c7ff;
  /* 只声明相对基础表改变的值。 */
}

:where(html[data-css-primary="blue"]) {
  --color-primary-900: var(--color-blue-900);
  /* 其余所需档位以相同方式引用。 */
}
```

角色选择排在 mode 默认映射之后；不同角色不写同一组变量，不需要组合优先级。
focused 默认引用最终 neutral，显式 focused 选择覆盖这层默认关系。根角色属性为空、
未知或未启用时不匹配候选规则，使用当前 mode 下的默认映射。mode 的 canonical 属性与别名
优先级仍由根选择器表达；非默认 mode 只输出有效图相对基础图的差异。

根不再继承祖先模式，切换属性后旧 mode 规则失配，自然回到基础值；无需为嵌套
mode 重复完整图。`defaultMode` 命名基础图，同名 mode patch 不生效。保留正向
引用图用于候选校验与按需闭包，不增加通用 CSS 求值器或角色状态变量。

`@dark` / `@light` 也改为匹配 html 状态的普通条件选择器，覆盖根自身及后代最终
目标，伪元素使用宿主。颜色与条件不生成 `@scope` 或对应动态失效辅助规则。

### 显式额外声明点

`preflightRoot` 继续主动重申全局定义，不成为局部配色入口。配置了 `.app` 等额外
声明点时，同一组声明追加根状态限定的普通后代选择器：

```css
:where(html[data-css-primary="blue"], html[data-css-primary="blue"] .app) {
  --color-primary-900: var(--color-blue-900);
}
```

基础变量在这些点重申，mode 仍只覆盖差异，角色继续引用根所选色板。统一基础表
包含所有有效 mode 的颜色键：base 缺失的键只在基础表补一次 `initial`，使额外点
不会继承中间元素对模式独有变量的残留覆盖。没有此类自定义键时无需补这些声明。
这些点不读取局部角色/mode 标记，也不需要角色与 mode 的选择器组合。

普通 CSS 覆盖仍按层叠生效；普通子节点修改物理变量不会自动重算根上的角色别名。
显式额外声明点会重新求值该处完整定义，应用的 CSS 表达式不会被编译器解析成
额外的依赖重绑规则。

## 4. 实施验收

- 同 fixture 对比原始、优化和 gzip，分别列出基础表、模式差异和角色映射数量。
- 增加重复列表不改变输出；增添一个候选仅增一组映射及按需所需物理值。
- 增添模式不复制显式角色映射；改变源码中的 DOM 属性不扩大或缩小合法候选。
- 保留完整模式基础变量可用性；按需裁剪以引用闭包为准，不能仅看当前 DOM 选择。
- 在 Chromium、Firefox、WebKit 检查根角色/mode/alias 的切换、删除和冲突；后代同名
  标记不产生局部配色。验证 focused、普通覆盖、额外声明点、条件最终目标及优化产物。
- layers 开/关、完整/按需/禁用 preflight 均需验证；新版不保留颜色 scope 或失效
  辅助变量。新实现的字节数和减幅待实际生成后记录，不复用旧嵌套方案的原型结果。
