# Vite 构建里样式表的压缩与预处理开销（2026-10-21）

[Vite 构建管线提速计划](../plans/vite-build-pipeline.md) T4 的调查结论。问题来自基准仓库的
[构建剖析](../../../teacss-vs-tailwindcss/docs/knowledge/teacss-vite-build-profile-2026-10-21.md)：
`buildEnd` 里 lightningcss 自耗时 326 ms，同样的工作 Tailwind 的插件只用 197 ms，而 Tailwind 的样式表还大一倍多。
本文回答三件事：慢在哪里，要不要改 `targets`，以及是否值得把样式表交给 Vite 自己的资源管线压缩。

## 结论

1. **压缩本身不慢，`targets` 也不是原因。** 插件在 `finalizeBuildCss` 里的 lightningcss 压缩，在 20000 × 300 的成品表上
   只要约 22 ms。去掉 `targets` 是 19 ms，用 Tailwind 的参数是 37 ms。三者输出大小只差几十字节，
   说明 Vite 默认的 `cssTarget` 没有触发大量前缀或降级。**不改 `targets`。**
2. **慢的是压缩之前的 `preprocessCSS`。** `finalizeBuildCss` 先把生成的样式表交给 Vite 的 `preprocessCSS`（关掉压缩），
   再自己压缩。`transformer` 为 lightningcss 时，这一步走 Vite 的 lightningcss 编译路径：带依赖分析和 `@import` 解析的打包调用，
   还要在 JS 里替换依赖占位。对同一张 1.17 MB 的表，它要约 410–440 ms，
   在同一进程里连续调用时随堆增长升到 0.6–1.2 s。剖析记在 lightningcss 名下的 326 ms，与这里两次原生调用
   （约 55 + 22 ms）对不上。剖析把 lightningcss 的样本沿调用栈归到最近的 `@teacss` 调用者，
   所以推测预处理里的打包回调和 JS 侧工作也算了进去；这一点没有单独核实。
3. **下一步值得做的是去掉这次预处理，而不是调压缩参数。** 两条路，都需要单独的提案或规格：
   - **小改动：** `transformer` 为 lightningcss、开启压缩、入口没有需要 Vite 解析的 `@import` 和相对 `url()` 时，
     跳过 `preprocessCSS`，只做一次带 `targets` 的压缩。这一次调用已经包含降级。要先确认用户的 `css.lightningcss` 选项
     （`drafts`、`nonStandard`、`include`、`exclude`）在单次调用里得到同样的结果，并用等价校验证明输出逐字节不变。
     预期省约 400 ms，这只是估算。
   - **大改动：** 把样式表在 Vite 渲染之前交给它的资源管线，由 Vite 统一预处理和压缩，并去掉占位符替换。
     这要重新安排 `augmentChunkHash` 与 `generateBundle` 的时序，最多省下整个预处理与压缩，是单独的提案。

## 测量

在 teacss-ts `e10f79e6`（T1–T3 合入后）的本地构建上测量。Node 24.14.1，M2 Max。lightningcss 1.33.0，
Tailwind 自带 1.32.0。Vite 8.3.4 的解析配置：`css.transformer = "lightningcss"`，
`build.cssTarget = ["chrome111", "edge111", "firefox114", "safari16.4", "ios16.4"]`。

输入：用基准仓库的语料生成器（种子 20261021，20000 utility × 300 文件，与 `bench run` 的项目相同）构建一次，
`build.cssMinify: false`。这时 `finalizeBuildCss` 返回的就是压缩前的表，共 1 168 723 字节。

lightningcss `transform`，同一输入各跑 6 次，丢掉第 1 次，取其余 5 次的中位数：

| 参数 | 中位数 (ms) | 5 次 (ms) | 输出字节 |
| --- | --- | --- | --- |
| 插件现状：`minify: true`，`targets` 由 `convertCssTarget(cssTarget)` 得到 | 22 | 19 19 22 23 25 | 1 083 716 |
| 同上，去掉 `targets` | 19 | 18 19 19 20 20 | 1 083 643 |
| Tailwind 的参数：`minify`、`drafts.customMedia`、`include: Nesting \| MediaQueries`、`exclude: LogicalProperties \| DirSelector \| LightDark`、Safari 16.4 / Firefox 128 / Chrome 111、`errorRecovery` | 37 | 26 27 37 37 72 | 1 083 728 |
| 不压缩，Vite `cssTarget`（近似预处理里的 lightningcss 原生部分） | 55 | 39 53 55 57 95 | 1 168 757 |

`vite.preprocessCSS(css, filename, { ...config, build: { ...build, cssMinify: false } })`，同一输入连续 5 次（ms）：
442、413、633、1 151、1 228。

## 参数来源

- 插件：`packages-integrations/vite/src/index.ts` 的 `finalizeBuildCss`，先 `preprocessCSS`，再
  `transform({ ...config.css.lightningcss, minify: true, targets: convertCssTarget(config.build.cssTarget) })`。
- Tailwind：`@tailwindcss/node` 4.3.3 的 `optimize`，即上表第三行的参数。

## 后续

小改动一条已实施（2026-10-21）：没有 `@import` 时跳过 `preprocessCSS`。输出只少了一条重复的前缀声明，
20000 × 300 的 `build()` 再省约 400 ms。结果见[计划 §5](../plans/vite-build-pipeline.md#5-后续去掉-preprocesscss2026-10-21所有者要求)。

2026-10-22：上表的“插件现状”一行是不带 visitor 测的，而插件实际传入的 `config.css.lightningcss` 带着 TeaCSS 的
缓动修复 visitor（`createEasingImportVisitor`）。它注册了 Rule 和 Declaration 回调，lightningcss 因此把每个节点序列化到 JS，
在约 1.2 MB 的表上要 360–380 ms。基准仓库的 dev 剖析先发现了这一点。现在最终压缩只传用户自己的 visitor；dev 下编译 TeaCSS 自己的样式表时，
如果它没有 `@import`，也跳过修复。20000 × 300（Node 24.14.1，各 5 次中位数）：dev 样式表转换 ts 420 → 45 ms、rs 410 → 44 ms；
`vite build()` ts 1 133 → 746 ms、rs 694 → 286 ms。dev 产物和构建产物都逐字节不变。

2026-10-22：Rust 引擎下剩余的耗时（facade `extendedInfo`、缓动守卫、Rsbuild 与 Bun）见
[Rust 引擎下集成层的耗时分布](rust-engine-integration-costs.md)。
