# 角色 CSS 输出基线与简化模板

日期：2026-09-28。服务于[0.6.2 提案](../proposals/v0.6.2-role-color-schemes.md)
与[角色规格](../specs/v0.6.2.1-role-color-schemes.md)，不代表运行时已经实现。

## 1. 列表既是候选范围，也是生成清单

```css
@primary "gray,red,blue";
@neutral "sage,slate";
@focused "blue";
@success "jade,green";
```

完整模式下，这四行需要8组独立角色映射。每个 `(角色,色板)` 只声明对应角色档位引用，模式
改变该处物理色值，多个角色复用物理色值。不是12种多角色组合，也不是“每个模式
再复制8组”。完整输出每组12档；按需输出可裁掉无引用角色/档位，被引用角色的
全部候选映射必须可用。

移除 `theme.rolePalettes` 简化的是公开配置和合并优先级。编译器仍需 CSS 列表的
内部解析结果；单独删除配置字段不会自动减小 CSS。体积优化主要来自分开模式色值、
默认别名、显式角色映射及非颜色基础值，并按引用闭包裁剪按需产物。

## 2. 当前实现的实测基线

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

当前普通选择器形式的动态失效辅助规则共36条、2,682字节；两种模式均有这些规则。
仅主题 preflight 的非颜色声明共230项、8,856字节；去重后115项、4,428字节。
这里的重复来自基础与模式声明体，分开非颜色基础值可消除这部分重复。辅助规则
另有浏览器兼容职责，不能因占比高直接删除。以上均为现有产物，不是新设计收益。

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

## 3. 固定两层 scope，避免复制角色映射

普通变量引用会在声明点求值，继承已计算结果；因此父级 primary=blue、子级只改
mode 时，必须在子级重绑角色引用。只写属性选择器、让祖先角色值一路继承会得到
父模式的 blue。[CSS Variables 求值规则](https://www.w3.org/TR/css-variables-1/#using-variables)

推荐模板由两层作用域组成：外层在同名角色标记处截断，保留最近选择；内层的根
是需要重绑颜色的声明点。只在内层 `:where(:scope)` 声明该角色变量，显式角色映射
排在默认映射之后。这样实际声明的作用域接近度为0，更近的 mode 默认作用域不会
覆盖它。嵌套 scope 的接近度由最内层决定，而非叠加外层距离。
[CSS Cascade 的 scope nesting](https://www.w3.org/TR/css-cascade-6/#scope-nesting)

这让每个候选保持一组映射，不需要新增选择状态槽、`!important`、额外 layers 或
role×mode 组合。模板骨架与声明点要求见[角色 spec](../specs/v0.6.2.1-role-color-schemes.md#42-分离选择作用域与颜色声明点)。
物理色值只在根、mode 边界及额外声明点提供；普通角色标记重绑角色、semantic
及其已知派生链。链中的中间变量即使不以 `--color-` 开头也要重绑；物理→物理别名
仍在物理声明点求值，避免在角色点重发后抹掉继承的覆盖。具体边界由角色 spec §4.3 定义。

### 设计原型验证

临时原型使用同样的固定模板、一个900档、若干不同 RGB 色值，在真实浏览器读取
computed style；不是 TeaCSS 生成器实现，也不用于预测完整输出的缩减比例。

| 环境 | 原始 CSS | LightningCSS 1.33.0 优化后 |
| --- | --- | --- |
| Chrome 153.0.0.0 | 17/17 | 17/17 |

断言覆盖父级选 blue、子级改 dark，focused 默认跟 neutral 与显式 focused 继承，
同轴空值重置、后代重选，普通 CSS 单档覆盖跨同模式角色点继承，spacing/radius
继承，以及连续切换角色/模式、删除属性、移动节点。原型未添加失效辅助规则，
但这不能证明 Firefox 可以删除它们，也未覆盖所有模式别名、全局覆盖或 layers。

## 4. 实施验收

- 同 fixture 对比原始、优化和 gzip，分别列出模式、角色、别名及辅助规则数量。
- 增加重复列表不改变输出；增添一个候选仅增一组映射和必要物理值/动态依赖。
- 增添模式不复制显式角色映射；改变源码中的 DOM 属性不扩大或缩小合法候选。
- 保留完整模式基础变量可用性；按需裁剪以引用闭包为准，不能仅看当前 DOM 选择。
- 在 Chromium、Firefox、WebKit 验证完整动态矩阵、优化产物与 layers 开/关。
  这次 Chrome 原型不能替代实现验收；新实现的字节数和减幅待实际生成后记录。
