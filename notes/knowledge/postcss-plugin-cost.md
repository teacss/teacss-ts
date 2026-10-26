# PostCSS 插件比 Vite 插件慢在哪里（2026-10-22）

问题来自 npm 0.9.0-alpha.3 的第二次官方基准（teacss-vs-tailwindcss PR #26，20 000 utility × 300 文件，都经 Vite 构建）：
我们的 PostCSS 插件比 Vite 插件多花约 176 ms（rs 897 对 721 ms），Tailwind 两者只差 69 ms。本页是诊断，没有改产品代码。

测量环境：M2 Max（12 核），Node 24.14.1，Vite 8.3.4，`@teacss/engine` 0.9.0-alpha.3，本仓库 master `72a9a09d` 的构建产物。
语料与接线照搬基准的 `postcss` 变体：`corpusProject(generateCorpus({ seed: 20261021, utilities: 20000, files: 300 }), "teacss")`，
模块加 `// @teacss-include` 头，入口 `@presets "standard"; @source "./src/**/*.js"; @teacss;`，
`css.postcss.plugins: [pluginTeacss({ cwd })]`，`TEACSS_ENGINE` 选引擎。Vite 插件与 PostCSS 插件在同一进程、同一脚本里构建，
两种引擎各一侧，先预热一轮不计，再 7 轮交替顺序，共做两遍。插件内部各步用计时器包住（插件构建产物的计时副本，不改源码），
Vite 自己的 `vite:css` 钩子也计时。机器上同时有别的会话在跑 Rust 测试，`uptime` 负载在两遍中分别是 55 → 41 和 38 → 30，
所以单次数字噪声大，下面只用中位数和范围。`TEACSS_ENGINE_STATS=1` 显示每次 PostCSS 构建 `rust=1 ts=0`，没有回退。
两种引擎、两个插件的产物各自逐字节一致（PostCSS 1 083 685 字节，Vite 1 083 694 字节；差的 9 字节是 4 条 `@font-face` 的 `url()` 引号和末尾换行）。

## 结论

1. **主因：插件对每个源文件做一次完整的 `generate`，只为拿 `matched`。** `src/esm.ts:441-445` 对 301 个文件
   逐个调用 `generator.generate(source.content, { id, preflights: false, safelist: false })`，生成的 CSS 直接丢掉；
   `esm.ts:459` 再对合并后的 20 000 个 token 生成一次。Rust 引擎下每次 facade `generate` 都要抽取、编译并渲染这批 token，
   还总是请求 `extendedInfo` 并整理负载（`@teacss/engine` `dist/facade/generator.js:420-426`）。这 301 次调用合计 293 ms
   （7 轮中位数，范围 226–336），加上最后一次 94 ms，生成相关一共约 400 ms。Vite 插件做同样的事只用抽取（`transform` 41 ms）
   加一次生成（`buildEnd` 191 ms），共约 232 ms。这 176 ms 是本机 264 ms 总差距的主体。
2. **次因：`materializeFonts` 对输出里的每条声明各跑一次 `writeBundledAssets`。** `esm.ts:137-149` 遍历替换后整张表的
   5 445 条声明，每条新建一个 `MagicString` 并扫描字体标记，构建内实测 26–29 ms。真正要改写的只有 Standard 预设
   4 条 `@font-face` 的内嵌字体，其余 5 000 多次扫描都是空跑。
3. **把生成结果解析成 PostCSS 树要 32–41 ms**（`esm.ts:74-80` 的 `replaceRuleWithCss`）。这是 PostCSS 模型的固有成本：
   插件必须把 1.25 MB 的生成结果交成节点。其中 `walkDecls` 改 `source` 只占约 4 ms。

## 实测分解

`vite build()` 内计时，7 轮中位数，单位 ms，括号里是范围。两遍分别记为 A（负载 55 → 41）和 B（负载 38 → 30）。

| 项 | A：PostCSS rs | B：PostCSS rs | B：PostCSS ts |
| --- | --- | --- | --- |
| `build()` 总计 | 588（480–935） | 568（464–688） | 1 187（959–1 648） |
| `vite:css` `transform`（含插件） | 532 | 521 | 1 110 |
| 插件总计（运行 1 次） | 514 | 506 | 1 079 |
| 配置加载与建生成器（`createGenerator` 1 次） | 28（其中 4.6） | 22（其中 4.6） | 39（其中 15） |
| `scanSourceFiles` | 3 | 4 | 2 |
| 逐文件读取 + `generate` × 301（墙钟） | 296（242–629） | 314（238–357） | 433（366–693） |
| 最后一次 `generate`（20 000 token） | 100 | 94 | 335 |
| `replaceRuleWithCss`（解析生成结果） | 41 | 37 | 32 |
| `materializeFonts` | 28 | 29 | 26 |
| Vite 的 PostCSS 外壳（`transform` 减插件） | 18 | 15 | 31 |
| `vite:css-post` `renderChunk`（lightningcss 压缩） | 21 | 22 | 21 |

同一进程里 Vite 插件的对照：

| 项 | A：Vite rs | B：Vite rs | B：Vite ts |
| --- | --- | --- | --- |
| `build()` 总计 | 367（312–716） | 304（286–349） | 747（654–910） |
| `transform`（305 次，抽取） | 41 | 41 | 41 |
| `buildEnd`（生成） | 210 | 191 | 612 |
| `generateBundle`（压缩与收尾） | 17 | 15 | 15 |

B 遍 rs 的差距是 568 − 304 = 264 ms。按上表逐项相减：生成多 176 ms（408 对 232），解析 37 ms，`materializeFonts` 29 ms，
Vite 的 PostCSS 外壳 15 ms，压缩多约 7 ms，合计约 264 ms，与总差一致。A 遍同样相减得 236 ms，总差 221 ms，在噪声内。
本机的绝对差距比基准报告的 176 ms 大，原因未查明（负载、Vite 侧计时方式不同都可能），但各项比例在两遍里一致。

## 候选修复（均未实现，按预期收益排序）

1. **扫描只做抽取，不做逐文件生成。** 无增量缓存时直接用 `generateSources(generator, files)`：Rust 引擎下它走一次
   `engine.extractFiles`（#903），再生成一次。用一次性原型脚本在新建生成器上对照（7 轮交替，两侧产物 sha 与 token 数相同）：
   rs 从 376 ms（343–475）降到 188 ms（179–199），省约 190 ms；另一遍 407 → 194 ms，省约 213 ms。ts 从 873 ms（843–1 010）
   降到 692 ms（642–841），省约 180 ms。按 B 遍推算（未实测），PostCSS rs 构建从 568 ms 降到约 380 ms，
   仍比 Vite 插件多约 75 ms，即解析、字体改写与 Vite 外壳三项。要保留 watch 下的逐文件缓存
   （`fileMap` / `fileClassMap`），可以对变化的文件改用抽取（`applyExtractors` 或 `extractFiles` 子集）代替 `generate`，
   缓存内容从 `matched` 换成 token 集合。
2. **`materializeFonts` 只改写带字体标记的声明，或先对整张表找一次标记。** 构建内这一步 26–29 ms；同一张 1.25 MB 表上
   逐条声明改写 39 ms（26–121，含写 4 个字体文件），整表扫描一次 `rewriteBundledAssets` 5 ms（5–9，不含写文件）。
   预期省约 20–25 ms（推断，写 4 个文件的耗时没有单独测）。
3. **去掉 `replaceRuleWithCss` 里给每条声明设 `source` 的遍历。** 只有约 4 ms，而且关系到 PostCSS source map 与
   报错定位，收益太小，不建议单独做。解析本身（约 35 ms）在 PostCSS 模型里绕不开。

## 排除的方向

| 怀疑 | 证据 |
| --- | --- |
| 每次构建建了多个生成器或 `Engine` | 引擎统计每次 PostCSS 构建 `rust=1`；`createGenerator` 计数 1，耗时 4.6 ms |
| 悄悄回退到 TS 引擎 | `TEACSS_ENGINE_STATS=1` 下 `fallbacks` 为空；插件用 `{ engine: "auto" }` 加 `TEACSS_ENGINE`，没有未知选项 |
| 插件对同一构建跑多次 | `vite:css` `transform` 只调用 1 次；插件入口计数 1，且是带 `@teacss` 的目标文件 |
| 插件自己跑缓动守卫或 lightningcss | 插件不导入 `@teacss/directives/internal/easing`，也不调用 lightningcss；压缩只有 Vite 的 `renderChunk` 一次，21–22 ms，与 Vite 插件的 `generateBundle` 15–17 ms 相当 |
| Vite 的 PostCSS 管线反复解析大表 | `transform` 减插件只剩 15–18 ms（rs），即 Vite 外壳的一次处理；输出只经过一次压缩 |
| 文件扫描慢 | `scanSourceFiles` 2–4 ms |
| 读文件慢 | 逐文件读取包含在 296–314 ms 的循环墙钟里；对照里 `generateSources` 连读文件带抽取带生成才 188 ms，说明大头是 301 次 `generate` |

## 顺带发现

- 当时在同一进程里交替跑 Vite 与 PostCSS 构建，引擎统计显示 `rust=3`。后续单独追查：Vite 插件每次构建只建 2 个 Engine，
  多出的一个是 `context.ts:211` 的空配置生成器，从不 `generate`，不付冷编译；3 = Vite 的 2 + PostCSS 的 1（推断）。
  见 [Rust 引擎下集成层的耗时分布](rust-engine-integration-costs.md#vite-构建里的多个生成器2026-10-22)。

## 后续（2026-10-22）

已实施前两项修复：逐文件扫描改为只抽取 token（`generator.applyExtractors`，保留逐文件签名缓存），
字体重写只处理带 `;teacss=v1-` 标记的声明。同一 harness 交替 5 次、两轮，产物哈希不变（`2d2760d1d831…`）。
较安静的第二轮：rs 516 → 327 ms，ts 1 013 → 809 ms；第一轮负载 17–30，rs 825 → 390 ms、ts 1 386 → 888 ms。
rs 下 PostCSS 构建（327 ms）已与 Vite 插件（333 ms）持平。
