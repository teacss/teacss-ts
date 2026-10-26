---
source-spec: none
target-version: unreleased
status: in-progress
---

# Rust 引擎下集成构建提速实施计划

计划日期：2026-10-22。起因是基准仓库的第二份正式报告（[PR #26](https://github.com/teacss/teacss-vs-tailwindcss/pull/26)）
与 dev 剖析（[PR #22](https://github.com/teacss/teacss-vs-tailwindcss/pull/22)）：引擎本体已经不是瓶颈，
所有者问 Rust 引擎下 Vite、Rsbuild、Bun 这些集成还能做什么。本计划只回答这个问题。
没有新的用户可见行为，所以不立提案和规格。目标是三件事：找出 Rust 引擎下集成层仍在 JS 里花的时间并逐项去掉；
每一步的 CSS 输出逐字节不变（例外须所有者批准并记录，先例是 #895）；不改公开签名，不加运行时依赖。

## 1. 规划时基线

版本：`master` 为 `d01a30dc`（npm 0.9.0-alpha.3，发布记录 `c79c490b`），`@teacss/engine` 0.9.0-alpha.3，
Vite 8.3.4，`@rsbuild/core` ^2.2.3，Bun 1.4.3，Node 24.14.1，M2 Max。除注明外，数字是本机 2026-10-22 的实测，
语料为基准仓库的生成器（种子 20261021，20 000 utility × 300 文件），同一进程内多次取中位数；单次测量有 ±20% 的噪声。

正式报告（#26，npm 发布包，Node 24.14.1，9 180 样本，20000 × 300）：

| 档 | teacss-rs | teacss-ts | Tailwind v4 |
| --- | --- | --- | --- |
| Vite 构建 | 721 ms | 1 204 | 1 037 |
| dev +10 | 168 ms | 256 | 323 |
| PostCSS 构建 | 897 ms | 1 394 | 1 106 |

本仓库 `vite build()` 内钩子计时（scratchpad 的 `hook-timing.mjs`，3 次中位数，ms）：

| 被测 | `build()` | `buildEnd` | `transform`（300 模块） | `generateBundle` |
| --- | --- | --- | --- | --- |
| rs 20000 × 300 | 296 | 199 | 43 | 15 |
| ts 20000 × 300 | 662 | 557 | 42 | 16 |
| rs 1000 × 300 | 68 | 16 | 15 | 3 |
| ts 1000 × 300 | 119 | 55 | 13 | 3 |

引擎直接调用，不经 facade（scratchpad 的 `cold-split.mjs`、`facade-cost.mjs`，新进程，20 010 token）：

| 项 | ms |
| --- | --- |
| 导入原生包 | 7–20 |
| `new Engine()` + `loadProject`（standard 预设） | 4–9 |
| `extractFiles`（300 文件，含读文件） | 8–9 |
| `updateModule` × 300 | 20–21 |
| `generate`，不要 `extendedInfo`：首次 / 之后 | 85–89 / 9.5–11.5 |
| 同上，`extendedInfo: true` | 60（`matchedInfo` 20 000 条） |
| 同进程第二个 `Engine` 实例的首次 `generate` | 91 |
| facade `generator.generate(Set, { minify: false })`：首次 / 之后 | 161–171 / 78 |

三条路径的输出都是 1 254 288 字节；`extractFiles` 与 `updateModule` 得到的 token 集相同（20 010）。

从这些数字得到的结论：

1. **facade 每次 `generate` 都向引擎要 `extendedInfo`。** `dist/facade/generator.js` 的注释写明
   "Payloads are always requested: the cache stores them even when the caller did not ask"。20 000 条
   `matchedInfo` 跨 NAPI 序列化约 50 ms，facade 自己的整理约 18 ms，引擎本体 10 ms。这是 Rust 引擎下每次构建、
   每次 dev 变更都付的最大一笔，位于 `@teacss/engine` 包（teacss-rs 仓库）。
2. **每个实例的首次 `generate` 多付约 80 ms**，同进程第二个实例也一样，所以是实例的一次性建表（推断），不是 JIT。引擎侧的事。
3. **抽取与指令转换在 Rust 引擎下已经是原生的。** facade 的 `applyExtractors` 直接调 `extract`/`updateModule`
   （teacss-rs 规格 v02.9 §3.2，来源列 E）；`@teacss/directives` 检测到引擎实例后调 `transformStylesheet`
   （`packages-integrations/directives/src/transform.ts:29-31`）；compile-class 由 facade 的 transformer 委托
   `transformSource`（v02.2 §3）。Vite `transform` 钩子的 43 ms 里约 20 ms 是 300 次 `updateModule`，
   其余是 JS 侧流水线与记账（相减推断）。这两项不是可做的事。

导入（热缓存，`import-time.mjs`）：vite 69 ms；我们这一摞约 90 ms，其中 `@teacss/directives` 32、css-tree 18、
`@teacss/preset-standard` 17、core 与 runtime 13、`@teacss/engine` 4。`@teacss/vite` 与 Rsbuild 的缓动 loader
都静态导入 `@teacss/directives/internal/easing`，它导入 css-tree。

缓动守卫（`easing-parse-cost.mjs`，1 168 723 字节的成品表）：没有 `cubic-bezier` 时 `prepareEasingStylesheet`
5.5 ms，只跑正则；多一条字面量 `cubic-bezier(.4, 0, .2, 1)` 后 44 ms，css-tree 整表解析，而且没有任何改动。
`prepareEasingOutput` 只改 x 坐标是单个数学函数调用的 Bézier（`rule-helpers/src/internal/easing.ts` 的
`clampCoordinate`），字面量永远不会被改。Vite dev 下 `teacss:easing-source` 对 `/__tea.css` 每次变更都跑这一步；
Rsbuild 的缓动 loader 对每个 CSS 模块（含生成的入口）也跑。基准语料没有 Bézier，所以报告里看不见；
用了 `transition` 一类工具的项目每次都付。

Rsbuild：生产模式下插件自己的 `optimize()` 先在 JS 里跑一遍 lightningcss（外加 `prepareEasingStylesheet` 与
`all: var()` 保护的两次正则），然后 Rspack 自己的 lightningcss loader 与 CSS minimizer 再处理一遍
（`plugin.ts:356` 的注释）。dev 模式已跳过 `optimize`。Rsbuild 与 Bun 在语料上的构建没有基线，T0 补。

数据形状：token 集是 `Set<string>`，引擎侧 `allTokens()` 按首次出现顺序给 `string[]`；
`extractFiles` 返回 `ExtractFileResult { path; tokens; error }`；`generate` 的输入是
`{ kind: "tokens" | "code" | "all" }`；缓动预检查的输入是原始样式表字符串。

必须保持不变的输出（与上一计划 §5 相同，另加 dev 产物）：

| 格 | engine（字节） | build（字节） |
| --- | --- | --- |
| 1000 × 300 | `37a16a2985625e479fcc67ccafac29bf67b3b733f595ff55d6163b65560a1cba`（91 861） | `ee274f23b219ccd88189f8a1ef22f467bfcab7cdcb6982f5d701ae15c81ef007`（103 444） |
| 20000 × 300 | `bb7144323869bf7659c3dd3cd67de4f732c261a1c6487807c02e71b5ef8c38c0`（1 075 927） | `f4ea28cee21dd814b47a9b414d3dff968bdcbc228ffa83f1ca063c4f0dea96d4`（1 083 694） |

dev 产物 20000 × 300：1 256 582 字节，sha256 前缀 `f331621ed7b8`。teacss-ts 与 teacss-rs 逐字节相同，同一组哈希约束两者。

## 2. 验证方式

每个任务都用同一套检查，顺序固定：

1. `bun run verify`。
2. Vite 计时：scratchpad 的 `hook-timing.mjs`（两种引擎交替 3 次取中位数）。需要墙钟时用基准仓库的 link 协议，
   同[上一计划 §2](vite-build-pipeline.md#2-验证方式)。
3. Rsbuild 与 Bun 计时：T0 建的一次性脚本，用同一语料在进程内调用 `createRsbuild().build()` 与 `Bun.build()`，
   生产模式，两种引擎各 3 次取中位数，并记录产物 sha256。
4. 输出不变：§1 的哈希；`bun run check:engine-equivalence`（8 个示例两种引擎逐字节）；涉及缓动的任务再跑
   `node scripts/check-authored-easing-browser.mjs`（16 条路径 × 3 浏览器，每条 21 项）。
5. 不同即任务失败，不论快了多少。唯一例外是所有者批准并在 §4 记录的无害差异（#895 的先例）。

## 3. 任务

顺序：C1 先送出，它的周期最长且不占本仓库的手；T0 之后 T1、T2、T3 互不相关，改不同的文件，可以并行；T5 不依赖 C1；T4 最后。

剩余顺序（2026-10-22 更新）：T5 现在做 → C1 发布后升级引擎并验收 → 所有者定版本号并发布 → T4。所有者也可以选择先发布不等 C1，那样 T4 分两轮：发布后一轮，C1 落地后再一轮。

- [x] C1 teacss-rs：facade 的 `generate` 只在调用方要求时请求 `extendedInfo`
  - 归属：`@teacss/engine` 的 facade（teacss-rs `src/facade/generator.ts`，规格 v02.9 §3.6）。teacss-ts 不改代码；
    本计划只把证据与验收送到 teacss-rs 会话，由所有者决定。
  - Depends on：无。
  - 证据：§1 的引擎直接调用表。
  - Acceptance：20 010 token 热态 `generator.generate(Set, { minify: false })` ≤ 20 ms（引擎 10 ms 加整理）；
    输出逐字节不变；对拍零差异。`cache`、`parentOrders`、`getCachedEquivalentTokens` 的语义由 teacss-rs 定，
    例如只在 `extendedInfo` 为真时记录，或按需记录。
  - 顺带告知（不是请求）：每个实例首次 `generate` 多付约 80 ms。
  - 预期（推断）：Vite `build()` rs 20000 × 300 从 296 降到约 230 ms；dev +10 rs 从 168 降到约 100 ms。
    每次 dev 变更的全量再生成降到约 10 ms 之后，基准报告建议的「只生成新增 token」不再需要。
  - 落地：teacss-rs 发布新引擎版本后，本仓库升级 catalog 的精确版本，重跑 §2 并记入 §4。
  - 状态（2026-10-22）：teacss-rs 已接受，为其 P13 的 F13.10，计划随 0.9.0-alpha.4 发布。设计：facade 只在调用方要求时
    请求 `extendedInfo`；`cache` 中已匹配的 token 先存待解析标记，首次读取时经 `engine.parseToken` 解析，语义不变。
    同一版本还把 `matched` 合并为一个字符串跨 NAPI、facade 请求 `css: false`，引擎本体的 10 ms 也会下降。
    验收由本仓库做：20 010 token 热态 ≤ 20 ms、产物逐字节相同、dev-link 1 879 pass / 23 fail 不变。
  - 升级步骤：catalog 与 `packages-engine/core/package.json` 改精确版本；`bun.lock` 手工改 engine 主包与 8 个平台包
    （integrity 取自 registry，不用 `bun install` 重算，见上一计划的做法）；`bun run verify`、`check:engine-equivalence`、
    `TEACSS_ENGINE=rust bun test packages-engine/core packages-engine/runtime packages-engine/config`（应为 1 879 / 23）、
    `facade-cost.mjs` 与 `hook-timing.mjs` 复测；记入 §4。
  - 状态（2026-10-23）：随 `@teacss/engine` 0.9.0-alpha.4 发布（npm `next`），本仓库已升级并验收，见 §4 的 C1 行。

- [x] T5 rsbuild：入口配置未变时复用生成器（dev 每次源码改动不再新建 Engine）
  - 来源：回答 teacss-rs 时读代码发现，未实测。`plugin.ts:440` 在入口 CSS 带配置（`@presets`、`@source`、`@custom` 等，
    即常规写法）时，每次入口 transform 都调用 `resolveEntryGenerator` → `createGenerator`，Rust 引擎下就是新建一个 Engine
    并付一次冷编译（§1：20 010 token 首次 generate 约 85 ms）。扫描到的源文件登记为入口的依赖，所以 `rsbuild dev`
    里每改一次源码都会重跑入口 transform。Vite、Bun 每个插件上下文一个生成器，只在配置变化时重建，不受影响。
  - Depends on：无（不等 C1；C1 只降热态，不降冷编译）。
  - 先测：dev 模式下对语料改一个源文件，记录入口 transform 耗时与新建 Engine 次数（数 `createGenerator` 调用或
    `ENGINE_STATS`），两种引擎各 5 次。确认每次改动确实新建 Engine，再动代码。
  - 做法：按 entry id 与环境缓存上一次的 `EntryGeneratorSnapshot`，键为入口 CSS 文本、`entryBase` 与 `entryFile`，
    外加 `resolveEntryConfig` 读过的配置源文件（`state.sources`）的内容或 mtime。键相同则复用生成器，只重新扫描与生成；
    键不同照旧新建。失败恢复路径（`lastEntryGenerators`）与 `applyGenerators` 共享保持不变。改动只在插件内部，
    不改公开签名；缓存键的选择若需要改 `resolveEntryGenerator` 的返回形状，先过 architect。
  - Acceptance：源码改动时不再新建生成器（测试里 spy `createGenerator`，第二次 transform 调用次数为 0）；入口 CSS、
    `@import` 的配置文件或本地预设改动时仍新建（各一个用例）；语料 dev 每次改动的入口 transform rs 20000 × 300
    至少少掉一次冷编译（约 80 ms，以先测为准）；产物逐字节不变；Rsbuild 现有 watch 与恢复用例（`index.test.ts`
    里 F8.11 与 "keeps the last good" 系列）全部通过。
  - Scope：`packages-integrations/rsbuild/src/plugin.ts` 与 `index.test.ts`。

- [x] T0 teacss-ts：Rsbuild 与 Bun 的语料基线
  - Depends on：无。
  - Acceptance：20000 × 300 与 1000 × 300、两种引擎、生产模式的 `build()` 进程内中位数与产物 sha256 记入 §4；
    Rsbuild 另记 `optimize()` 单独耗时，以及读文件加抽取的耗时（T2、T3 的目标值来源）。
  - Verify：§2 第 3 条的脚本。
  - Scope：scratchpad 脚本，不进仓库。

- [x] T1 directives：缓动守卫只在可能改动时解析，css-tree 按需加载
  - Depends on：无。
  - 做法：`needsEasingEdits` 改为「存在转义拼写的函数名，或某个 `cubic-bezier(` 的实参列表里出现数学函数调用
    （与 `prepareEasingOutput` 同一张 `mathFunctions` 表）」才为真。扫描跳过注释与字符串；拿不准时解析，
    宁可多解析不可少解析。`visitEasingEdits` 里的 css-tree 改成需要时才 `import()`；`prepareEasingCss` 与
    `prepareEasingStylesheet` 若因此要从同步改成异步，先过 architect。它们在 `internal/` 路径下，
    调用方只有 `@teacss/vite`、Rsbuild 的缓动 loader 和 Rsbuild 的 `optimize`。
  - Acceptance：§1 的 1.17 MB 表加一条字面量 Bézier，`prepareEasingStylesheet` ≤ 6 ms 且输出不变；
    x 坐标为 `calc()` 的 Bézier 仍被守卫。新增单元测试覆盖四种情况：字面量跳过解析、`calc()` 守卫、
    转义拼写回退到解析、字符串里的假阳性仍解析。`check-authored-easing-browser` 16 × 3 全过。
    没有 Bézier 的项目冷启动少 css-tree 的 18 ms。
  - Scope：`packages-integrations/directives/src/internal/easing.ts` 及其测试。Vite、Rsbuild 不改。

- [x] T2 rsbuild：Rspack 原生 lightningcss 会处理入口时，跳过插件自己的 `optimize`
  - Depends on：T0。
  - 先用 prototype 回答两个问题：跳过后 `all: var(...)` 声明在 Rspack 的 loader 与 minimizer 下是否仍被保留
    （插件的 `protectVariableAllDeclarations` 就是为它存在）；`errorRecovery: true` 会跳过的畸形规则，
    原生路径下是报错还是丢弃。用语料与 `examples/react-rsbuild`，两种引擎对比产物。
  - 决策规则：逐字节相同则做；只有可证明无害的差异（如 #895 的重复前缀）则所有者批准后做并记录；其它情况不做，记录原因。
  - 条件：`tools.lightningcssLoader !== false` 且生产模式会压缩（`resolveMinify`）。用户显式传 `optimize` 时照旧。
  - Acceptance：条件满足时 `optimize()` 不被调用（测试里 spy）；产物按决策规则；T0 的 rs 20000 × 300
    至少降 T0 记录的 `optimize()` 耗时；dev 行为不变。
  - Scope：`packages-integrations/rsbuild/src/plugin.ts`、`index.test.ts`、`easing-build.test.ts`。

- [x] T3 runtime：`generateSources` 在 Rust 引擎下一次 `extractFiles`
  - Depends on：T0。
  - 做法：调用方只给路径时（Rsbuild 的 `makeReadSources`、Bun 的 `readSourceFile`、directives 的 `generateEntry`、CLI），
    检测 `generator[Symbol.for("@teacss/engine/instance")]`，有则一次 `engine.extractFiles(paths)` 代替
    N 次 JS 读文件加 N 次 `applyExtractors`。`error` 非空的文件按现在 `readSourceFile` 的规则处理：ENOENT 视为空，
    其它抛出。TS 引擎与传入内容的调用方保持原路径。这改变 `generateSources` 读源码的内部约定（谁读文件），实现前过 architect。
  - Acceptance：语料 20 010 token 与 8 个示例的 token 集与现路径相同；`check:engine-equivalence` 通过；
    T0 的 rs 20000 × 300 读文件加抽取 ≤ 15 ms（现路径以 T0 实测为准，§1 的 `updateModule` × 300 已是 20 ms）；
    Rsbuild 与 Bun 的 watch 用例不变。
  - Scope：`packages-engine/runtime/src/generation.ts` 及其测试；调用方只在签名需要时才改。

- [ ] T4 收口：复测、记录、发布后通知
  - Depends on：T1、T2、T3、T5；C1 若已发布则一并。发布与版本号由所有者决定。
  - 步骤：§2 全套在 master 上重跑（Vite `hook-timing.mjs`、`rsbuild-build.mjs`、`bun-build.mjs`、`facade-cost.mjs`，
    两种引擎）并记入 §4；`notes/knowledge/vite-build-css-minify.md` 补 facade `extendedInfo` 与缓动守卫的结论，
    或另开 knowledge 页并登记 `notes/knowledge/index.md`；所有者给出版本号后按维护指南发布（预发布版只发 npm）；
    发布后通知 teacss-vs-tailwindcss 用发布包做正式运行，并把 Rsbuild、Bun、PostCSS 档也纳入对比。
  - Acceptance：§4 有 master 上的全套复测行；验收表每行都有实测值；正式报告的哈希与 §1 一致，ts 与 rs 逐字节相同；
    计划状态改为 done 并更新 `notes/plans/index.md`。

### 不做与推迟

每条都有 §1 的测量依据。

- 异步 `generate` 与打包重叠：原生热态只有 10 ms，没有可重叠之物；首次的 80 ms 属引擎侧。不提。
- 引擎直接出压缩产物：lightningcss 负责 `cssTarget` 前缀，它一次 22 ms；引擎自带 minify 9 ms，但产物不同
  （1 234 231 字节，lightningcss 后 1 083 694）。不做。
- 持久化构建缓存（`programKey` 加 token 哈希）：C1 之后命中只省首次 generate 约 85 ms 加压缩 22 ms，
  且只对输入未变的重复构建有效。推迟到 T4 之后由所有者决定。
- 去掉 `@teacss/preset-standard` 的 JS 导入（17 ms）：facade 从预设对象上的 symbol 得到 `PresetSpec`（v02.9 §4），
  按名字走原生预设是引擎与配置契约的变化。不在本计划。
- Vite 抽取改批量：Vite 的 transform 模型就是逐模块，43 ms 里 NAPI 只占 20 ms。不做。

## 4. 记录

| 任务 | 日期 | 结果 | 证据 |
| --- | --- | --- | --- |
| T0（Rsbuild） | 2026-10-22 | 进程内 `createRsbuild().build()`，生产模式，`@rsbuild/core` 2.1.13，插件默认与 `optimize: false` 交替各 9 次（1000 × 300 各 5 次），负载 7–10（12 核，系统的 syspolicyd 与 Xprotect 在扫描，无法停）。20000 × 300：rs 默认 391 ms（去掉首次冷启动后 384–428）、`optimize: false` 370（361–397）；ts 807（771–837）、792（771–814）。1000 × 300：rs 87 / 84，ts 120 / 118。两种模式、两种引擎的产物逐字节相同：20000 × 300 为 1 088 883 字节（sha256 `d3046721f45d…`），1000 × 300 为 108 633 字节（`012d7826104d…`）。插件自己的 `optimize()` 在同一张 1 254 291 字节的未优化表上：24 ms（1000 × 300 为 3–4 ms）。`examples/react-rsbuild` 用自己的配置构建，两种模式、两种引擎产物相同（9 686 字节，`8db12d5757b8…`）。原型回答了 §3 T2 的两个问题：`all: var(--x)` 在两种模式下都被 Rspack 的原生 lightningcss 丢掉（插件的保护对最终产物从未起过作用），畸形规则两种模式处理相同。 | scratchpad 的 `rsbuild-build.mjs`、`rsbuild-example.mjs`、`rsbuild-allvar.mjs`，结果 `rsbuild-t0.jsonl` |
| T2 | 2026-10-22 | 生产模式下，`tools.lightningcssLoader !== false`、会压缩（`resolveMinify`）且没传 `targets` 时，插件不再跑自己的 `optimize()`；显式 `optimize` 照旧。去掉的是 T0 实测的 24 ms 那一遍。改后同样 9 次交替：rs 20000 × 300 默认 361 ms（350–584，负载 12–16）、`optimize: false` 367，两者已是同一条路径；ts 782 / 790。产物与 T0 完全相同（`d3046721f45d…`）。T0 的交替对照（默认 391 对 370）是公平的前后数，跨轮次的绝对值受负载影响。prototype 回答：原生 loader 与 minimizer 都带 `errorRecovery: true`（`@rsbuild/core` 2.1.13 与 2.2.3 的 `getLightningCSSLoaderOptions`），`all: var()` 与畸形规则两种路径结果相同。新增 5 个单元测试：默认生产构建不调用 lightningcss 且输出与 dev 相同；原生 loader 关闭、不压缩、显式 `optimize`、传 `targets` 四种情况仍各调用一次。`verify`、`check:engine-equivalence`（8 个示例）、`check-authored-easing-browser`（16 × 3，每条 21/21）通过。 | 本行所在 PR；`rsbuild-t2.jsonl` |
| T1 | 2026-10-22 | `needsEasingEdits` 只在可能改写时返回真：Bézier 实参里调用数学函数（与 `prepareEasingOutput` 同一张表）、函数名用转义拼写、或实参里有注释、字符串、反斜杠、未闭合，扫描无法定界时一律解析。字面量曲线不再触发解析。css-tree 改为需要解析时才用 `createRequire` 加载（只有这个模块在 Vite 插件启动时加载它，已用解析钩子确认）。1.17 MB 表加一条字面量 Bézier：44 → 5 ms（各 3 次），不改动；easing 模块冷导入 37 → 5 ms，Vite 插件整体冷导入 119–137 → 84–86 ms。现有「字面量 Bézier 需要解析」的断言改为相反，新增字面量跳过、`var()` 回退里的数学函数、`-webkit-calc` 不算数学函数、三种无法定界回退解析的用例。`verify`、`check-authored-easing-browser`（16 × 3，每条 21/21）、`check:engine-equivalence`（8 个示例）通过；Vite 两格哈希 `ee274f23…`、`f4ea28ce…` 与 Rsbuild `d3046721…` 不变。语料没有 Bézier，所以这一项不改变基准语料的构建时间，只省冷导入。 | 本行所在 PR；scratchpad 的 `easing-parse-cost.mjs` |
| T0（Bun） | 2026-10-22 | 进程内 `Bun.build`（Bun 1.4.3，`minify: true`），两种引擎各 5 次，负载 6–9。20000 × 300：rs 构建 186 ms（181–191），其中生成入口的 `onLoad`（扫描、读文件、抽取、生成、字体重写）146 ms（142–155）；ts 432 / 391。1000 × 300：rs 33 / 16，ts 64 / 40。产物：20000 × 300 为 1 074 839 字节（sha256 `8e71d78fd77a…`），1000 × 300 为 102 068 字节（`94c9248b2ba8…`），两种引擎相同。 | scratchpad 的 `bun-build.mjs`，结果 `bun-t0.jsonl` |
| T3 | 2026-10-22 | `generateSources` 的 `sources` 改为可选：调用方只给路径时由 runtime 读文件，Rust 引擎且默认抽取器未被替换时一次 `engine.extractFiles(paths)`，否则按原来的 `readSourceFile` 规则逐个读；读失败的文件回落到 `readSourceFile`（ENOENT 视为空，其它抛出）。Rsbuild、Bun、directives 的调用方不再自己读文件，`readSources` 回调保留名字，返回值的 `sources` 变为可选。设计记录在 scratchpad 的 `t3-architect.md`（备选：另开 `generateFiles` 入口，会改公开回调的名字，放弃）。改后同样条件：Bun rs 20000 × 300 构建 176 ms（173–179）、入口 `onLoad` 138（138–141），比 T0 少 8 ms，超出两轮各自的波动范围；Rsbuild rs 20000 × 300 默认 352（333–353），比 T2 后的 361 少 9 ms，在噪声内；ts 两边不变（路径未动）。限制因素：300 个文件的抽取从 300 次 JS 读文件加 300 次 NAPI 调用（§1 实测 20 ms）变成一次原生调用（8–9 ms，含读文件）。产物与 T0 完全相同（`8e71d78fd77a…`、`d3046721f45d…`）。新增 4 个 runtime 单元测试：原生一次调用、`E_IO` 回落（含缺失与不可读）、默认抽取器被替换时仍走 JS、TS 引擎下文件路径与内联内容产物相同。`verify`、`check:engine-equivalence`（8 个示例）通过。 | 本行所在 PR；`bun-t3.jsonl`、`rsbuild-t3.jsonl` |
| T5 | 2026-10-22 | 先测确认：Rsbuild 开发模式进程内 `build({ watch: true })`，入口 `@presets "standard"; @source "./**/*.js"; @teacss;`，改 `src/gen-000.js` 5 次，两种引擎每次改动都新建 1 个生成器（`ENGINE_STATS` 计数），入口 transform rs 约 185 ms、ts 约 600 ms。改法：`lastEntryGenerators` 的记录多存入口文本与配置输入签名（`state.sources` 每个文件的 mtime、ctime、size、ino，加 `probeSourceDeclarations` 对 `@source` 声明的签名）；入口 id、文本、签名都相同就复用上一次的生成器，只重新扫描与生成。解析期间被改过的文件（mtime 或 ctime 不早于解析开始）让这次结果不进入复用；入口只靠普通 `@import` 回落到发现的配置时不复用。`resolveEntryGenerator` 的内部返回值多一个 `declarations`。失败恢复与 `applyGenerators` 共享不变。改前改后交替各 3 轮 × 5 次改动（每格 15 次），负载 23–29（12 核，无法停）：rs 入口 transform 196 ms（180–422）→ 116 ms（100–248），每次改动新建生成器 1 → 0，整次重建 369 → 294 ms；ts 696（585–1047）→ 260（236–363）。rs 少掉的 80 ms 与 §1 的首次 generate 冷编译（85–89 ms）相符；改后剩下的主要是 facade 热态 generate（§1 实测 78 ms，C1 处理）。dev 产物改前改后、两种引擎都是 1 174 873 字节（sha256 `a74db839c478…`），生产构建仍为 `d3046721f45d…`。新增 2 个测试：只改扫描源码时第二次 transform 调用 `createGenerator` 0 次；入口文本、`@import` 的配置文件、本地预设、`@source` 下新增带 `@safelist` 的 `.css` 四种改动各新建一次，且新建后再跑一次复用。两个测试在旧代码上都以 Expected 1 / Received 2 失败；去掉签名里的声明探测或文件 stat，各有一个用例失败。`verify`（12 736 pass）、`check:engine-equivalence`（8 个示例）通过。 | 本行所在 PR；scratchpad 的 `rsbuild-dev-t5.mjs`，结果 `t5-before.jsonl`、`t5-ab.jsonl` |
| C1 | 2026-10-23 | 升级到 `@teacss/engine` 0.9.0-alpha.4（catalog 与 `packages-engine/core` 的精确版本，`bun.lock` 手工改主包与 8 个平台包，integrity 取自 registry）。facade 只在 `extendedInfo` 为真时向引擎请求它，且请求 `css: false`。`facade-cost.mjs` 20 010 token，3 次各取 5 次热态中位数：facade `generate(Set, { minify: false })` 15.4–16.4 ms（原 78，目标 ≤ 20），首次 55.8–56.6；引擎直接调用不带 `extendedInfo` 5.2–6.0 ms、带 55–56 ms；产物 1 254 288 字节，与改前相同。`hook-timing.mjs` 各 5 次：Vite `build()` rs 20000 × 300 为 288 ms（`buildEnd` 193），没有达到 ≤ 230 的预期；ts 681。推断（未拆分实测）：生产构建只调用一次 `generate`，走的是冷路径（首次约 56 ms，加上实例冷编译），C1 降的是热态，所以对 dev 的每次变更有效，对一次性构建影响小。四格哈希 `ee274f23…`、`f4ea28ce…` 不变。`verify`、`check:engine-equivalence`（8 个示例）通过；`TEACSS_ENGINE=rust` 跑 core、runtime、config 为 1 910 pass / 0 fail（23 个用例已在 #912 固定到 ts）。负载 9–18。 | 本行所在 PR；scratchpad 的 `facade-cost.mjs`、`hook-timing.mjs`，结果 `hook-a4.json` |

验收：

| 标准 | 目标 |
| --- | --- |
| rs 20000 × 300 的 Vite `build()` 进程内 | C1 落地后 ≤ 230 ms（现 296）。本仓库的 T1–T3 对该语料的 Vite 构建没有影响。实测：288，未达到，见 §4 的 C1 行 |
| 任何含字面量 Bézier 的项目，守卫一次 | ≤ 6 ms（原 44 ms，1.17 MB）。实测：5 ms |
| rs 20000 × 300 的 Rsbuild 生产构建 | T2 后 ≤ 370 ms（T0：默认 391，`optimize: false` 370，`optimize()` 本身 24）；T3 再减抽取差。实测：T2 后 361，T3 后 352 |
| rs 20000 × 300 的 Bun 构建 | 入口 `onLoad` 比 T0 的 146 ms 少抽取差（约 10 ms）。实测：138 ms |
| 所有输出 | 逐字节不变；T2 的例外须批准并记录 |
