# Rust 引擎下集成层的耗时分布（2026-10-22）

[Rust 引擎集成构建提速计划](../plans/rust-engine-integrations.md) 的结论。问题是：引擎本体已经不是瓶颈之后，
Vite、Rsbuild、Bun 这些集成在 Rust 引擎下还把时间花在哪里，哪些能去掉，哪些不值得做。
数字都来自计划 §1 与 §4：M2 Max，Node 24.14.1，Bun 1.4.3，Vite 8.3.4，`@teacss/engine` 0.9.0-alpha.3，
基准仓库的语料生成器（种子 20261021，20 000 utility × 300 文件，20 010 个 token），同一进程内多次取中位数。
单次测量有 ±20% 的噪声。

## 结论

1. **最大的一笔在 facade，不在引擎。** 20 010 token 热态下，facade 的 `generator.generate(Set, { minify: false })`
   要 78 ms，引擎本体只占约 10 ms（直接调用 `generate`，之后各次 9.5–11.5 ms）。其余 68 ms 来自 facade
   每次 `generate` 都向引擎要 `extendedInfo`：20 000 条 `matchedInfo` 跨 NAPI 序列化约 50 ms，facade 自己的整理约 18 ms。
   这是 Rust 引擎下每次构建、每次 dev 变更都付的钱，代码在 `@teacss/engine`（teacss-rs 仓库）。
   已作为 C1 交给 teacss-rs，对方接受为 P13 的 F13.10，计划随 0.9.0-alpha.4 发布：facade 只在调用方要求时请求
   `extendedInfo`。验收由本仓库做，热态目标 ≤ 20 ms，产物逐字节相同。计划推断落地后 Vite `build()`
   rs 20000 × 300 从 296 ms 降到约 230 ms，dev +10 从 168 ms 降到约 100 ms。
2. **每个引擎实例的首次 `generate` 多付约 80 ms。** 直接调用时首次 85–89 ms，之后约 10 ms；同进程里第二个
   `Engine` 实例的首次仍要 91 ms，所以不是 JIT 预热。teacss-rs 的解释：冷编译每个 token 约 4.5 µs，
   片段缓存属于实例，不跨实例共享。集成侧因此应当复用生成器，不要为同一配置反复新建实例。
3. **抽取与指令转换在 Rust 引擎下已经是原生的。** facade 的 `applyExtractors` 直接调用引擎的
   `extract`/`updateModule`；`@teacss/directives` 检测到引擎实例后调用 `transformStylesheet`
   （`packages-integrations/directives/src/transform.ts`）；compile-class 由 facade 的 transformer 委托给
   `transformSource`。Vite `transform` 钩子 300 个模块共 43 ms，其中约 20 ms 是 300 次 `updateModule`，
   其余是 JS 侧流水线与记账（相减推断）。这里没有可以再搬到原生的东西。

## 规划时基线

本仓库 `vite build()` 内钩子计时，3 次中位数（ms）：

| 被测 | `build()` | `buildEnd` | `transform`（300 模块） | `generateBundle` |
| --- | --- | --- | --- | --- |
| rs 20000 × 300 | 296 | 199 | 43 | 15 |
| ts 20000 × 300 | 662 | 557 | 42 | 16 |

引擎直接调用，不经 facade，新进程，20 010 token（ms）：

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

三条路径的输出都是 1 254 288 字节。

## 本仓库做的三处修复

每一处的产物都逐字节不变。

| 任务 | 改动 | 实测效果 |
| --- | --- | --- |
| T1（[#904](https://github.com/teacss/teacss-ts/pull/904)） | 缓动守卫 `needsEasingEdits` 只在 Bézier 实参里有数学函数调用、函数名转义拼写，或扫描无法定界时才解析；css-tree 改为需要解析时才加载 | 1.17 MB 表加一条字面量 Bézier：守卫 44 → 5 ms；easing 模块冷导入 37 → 5 ms；Vite 插件整体冷导入 119–137 → 84–86 ms。语料没有 Bézier，基准构建时间不变，只省冷导入 |
| T2（[#902](https://github.com/teacss/teacss-ts/pull/902)） | Rsbuild 生产模式下，Rspack 原生 lightningcss loader 开着、会压缩、没传 `targets` 时，插件跳过自己的 `optimize()` | 去掉的是 24 ms 那一遍。T0 交替对照：默认 391 ms 对 `optimize: false` 370 ms；改后 rs 20000 × 300 为 361 ms。`all: var(...)` 本来就被 Rspack 的原生 lightningcss 丢掉，插件的保护对最终产物从未起过作用 |
| T3（[#903](https://github.com/teacss/teacss-ts/pull/903)） | `generateSources` 在只给路径、Rust 引擎且默认抽取器未被替换时，用一次 `engine.extractFiles(paths)` 代替逐个读文件加抽取 | 300 次 JS 读文件加 300 次 NAPI 调用（20 ms）变成一次原生调用（8–9 ms，含读文件）。Bun rs 20000 × 300：构建 186 → 176 ms，入口 `onLoad` 146 → 138 ms；Rsbuild 361 → 352 ms，在噪声内 |

T1–T3 对语料的 Vite 构建时间没有影响；Vite 剩下的大头是第 1 条结论里的 facade 开销。

## 排除的方向

| 方向 | 不做的原因 |
| --- | --- |
| 异步 `generate`，与打包重叠 | 原生热态只有 10 ms，没有可重叠之物；首次的 80 ms 属于引擎侧 |
| 引擎直接出压缩产物 | 引擎自带 minify 9 ms，但产物不同（1 234 231 字节，lightningcss 后是 1 083 694）；lightningcss 负责 `cssTarget` 前缀，一次也只要 22 ms |
| 持久化构建缓存（`programKey` 加 token 哈希） | C1 之后命中只省首次 generate 约 85 ms 加压缩 22 ms，且只对输入未变的重复构建有效。推迟，由所有者决定 |
| 去掉 `@teacss/preset-standard` 的 JS 导入（17 ms） | facade 从预设对象上的 symbol 取 `PresetSpec`；改成按名字走原生预设是引擎与配置契约的变化，不属于集成层 |
| Vite 抽取改批量 | Vite 的 transform 模型就是逐模块，43 ms 里 NAPI 只占 20 ms |

## 测量陷阱

- **Bun 插件遇到未知配置键会悄悄换回 TS 引擎。** `pluginTeacss(configOrPath, defaults)` 把 `defaults` 原样交给
  `createGenerator`。传入 `{ cwd }` 这类引擎不认识的键时，facade 返回 `unknown-key`，核心退回 TypeScript 引擎。
  `TEACSS_ENGINE=auto` 下只打印一行 info：`[teacss] engine: falling back to the TypeScript engine (unknown-key at cwd)`；
  `TEACSS_ENGINE=rust` 下是 warn，只有再设 `TEACSS_ENGINE_STRICT=1` 才抛错。测出的「rs」数字可能其实是 TS 引擎。
  测 Rust 引擎时设 `TEACSS_ENGINE_STATS=1`，进程退出时会打印 `rust=` / `ts=` 计数和各类回退次数，或者加
  `TEACSS_ENGINE_STRICT=1` 让回退直接失败。
- **zsh 不会把 `$var` 按空格拆成多个参数。** 在 zsh 里写 `cmd $ARGS`，`ARGS="--a --b"` 只会作为一个参数传进去，
  和 bash 不同。脚本循环里拼参数时用数组，或者 `${=ARGS}`，否则测的可能不是你以为的那组选项。

## Vite 构建里的多个生成器（2026-10-22）

问题：[PostCSS 插件诊断](postcss-plugin-cost.md) 记下 Vite 插件每次 Rust 构建 `rust=3`，而 `packages-engine/runtime/src/context.ts:211`
只有一处 `createGenerator`。如果多出的 `Engine` 会 `generate`，每个要多付约 80 ms 冷编译。本节只诊断，没有改产品代码。

测量方法：本仓库 master `fa8d6cf5` 的构建产物，`@teacss/engine` 0.9.0-alpha.3，Node 24.14.1，Vite 8.3.4，12 核 M2 Max。
临时改了本工作树 `node_modules` 里 facade 的 `dist/facade/generator.js`，让两处 `new Engine()`（`:660` `prepareConfig`、
`:773` `createGenerator`）经过探针：记录构造栈、构造加 `loadProject` 耗时、每次 `generate` 的耗时与所在钩子、`updateModule`
次数、是否 `dispose`。测完已还原。语料同上（种子 20261021，1000 × 300 与 20000 × 300），`pluginTeacss(undefined, { engine })`，
每格 3 轮，ts 与 rust 交替，另分「`mkdtemp` 原路径」和「`realpath` 后的路径」两种根目录。
机器上同时有别的会话在跑 Rust 编译和 Bun 测试，`uptime` 负载从 19 涨到 267（12 核），构建墙钟和 `generate` 绝对值不可信，
下面只用实例数量、调用次数和量级。两种引擎、两种根目录的 CSS 各格逐字节一致（1 000 × 300 为 103 444 字节，
20 000 × 300 为 1 083 694 字节）。

**结论：每次 Vite 构建只建 2 个 `Engine`，没有第 3 个；多出的那个从不 `generate`，不付冷编译。**
本仓库插件 12 次 Rust 构建、npm 上 0.9.0-alpha.3 的 `@teacss/vite` 8 次、原样的 `hook-timing` 脚本单次构建，
`TEACSS_ENGINE_STATS` 的每构建增量都是 `rust=2`。引擎统计挂在 `globalThis` 上、按进程累计，
PostCSS 那次测量把 Vite 插件与 PostCSS 插件放在同一进程交替构建，`2 + 1 = 3` 能解释那个数字（推断，没有复现原脚本）。

| 实例 | 创建位置 | 何时创建 | 构造 + `loadProject` | `generate` | 去向 |
| --- | --- | --- | --- | --- | --- |
| #0 | `context.ts:211` `createGenerator({}, defaults)`，facade `generator.js:773` | `pluginTeacss()` 调用时，配置还没加载 | 中位 0.2 ms，范围 0.2–4.5 ms（12 次） | 0 次，`updateModule` 0 次 | 第一次 `commitConfig`（`context.ts:394`）时 `dispose` |
| #1 | `context.ts:517` `generator.prepareConfig(result.config)`，facade `generator.js:660` | 第一次未被取代的 `runReload`，在 `configResolved` 的 `updateRoot`（`vite/src/index.ts:685`）里 | 1 000：中位 4 ms；20 000：3.8–99.8 ms（负载噪声） | 每次构建 1 次，在 `buildEnd` | 构建用的就是它 |

TS 引擎下同样是两个生成器：`context.ts:211` 的空配置 TS 生成器和 `prepareConfig` 的候选，统计计 `ts=1`，因为 TS 的
`prepareConfig` 不经过 `createGenerator`。单独在新进程里计时 `createGenerator({}, { engine })`（5 轮交替）：

| 引擎 | 首次（含 facade 与原生包加载） | 之后 | 空集合 `generate` |
| --- | --- | --- | --- |
| ts | 0.95–18 ms | 0.04–0.08 ms | 0.55–1.3 ms |
| rust | 9.1–37 ms | 0.17–1.0 ms | 0.79–2.2 ms |

首次的大头是 facade 与原生绑定的导入，不是 `Engine` 本身；去掉 #0 时这笔导入会移到 #1 上，不会消失。

### 候选修复（按实测收益排序，都没有实现）

| 排名 | 修复 | 预期收益 |
| --- | --- | --- |
| 1 | `createContext` 不在 `context.ts:211` 先用空配置建生成器，第一次 `runReload` 直接用加载到的配置 `createGenerator`，之后的重载才走 `prepareConfig`/`commitConfig` | 每次构建少一个 `Engine`：热态约 0.2 ms，冷态最多约 4.5 ms；不省 `generate`。统计变成 `rust=1`，与 PostCSS 插件一致。改动跨 `getConfig`、`ready` 等读 `generator` 的入口，需要先过 architect |
| 2 | `updateRoot` 比较前把根目录做 `realpath`（或 Vite 侧传入规范化后的根） | 根目录经过符号链接时（macOS 的 `/var` → `/private/var`），`process.cwd()` 与 `config.root` 字面不同，会多排一次重载。被取代的那次在 `prepareConfig` 之前就退出，不建 `Engine`，只多一次 `loadConfig`。没有单独测，推测不到 1 ms |

两条都远小于本页第 1 条结论里 facade `extendedInfo` 的 68 ms；Vite 构建这条线上不值得为它们单开任务，适合在顺手改
`createContext` 时一并处理。

### 排除的来源

| 怀疑对象 | 结论与证据 |
| --- | --- |
| 指令转换器（`createLazyDirectivesTransformer`） | 不建 Rust 生成器。`directives/src/apply-preflights.ts:41` 的 `createGenerator` 固定 `{ engine: "ts" }`，且语料没有触发它；Rust 下指令走引擎实例的 `transformStylesheet` |
| inspector、`teacss:api` 插件 | `packages-integrations/vite/src` 里没有别的 `createGenerator` 或 `createContext`；探针的构造栈只出现上表两处 |
| `setConfig` 重放 | facade 的 `setConfig` 走 `prepareConfig`，探针会记到；构建期间没有出现第三次 `prepareConfig` |
| `runReload` 的不稳定重试（`continue` 再 `prepareConfig`） | 构建里 `configResolved` 等 `updateRoot` 完成后才开始 `transform`，暂存期间模块快照不变，没有触发 |
| 根目录不一致导致的第二次重载建 `Engine` | 两种根目录都是 2 个实例。第一次重载在 `await _generator` 和 `loadConfig` 之后检查版本，此时已被 `updateRoot` 取代 |

方法：临时在 facade 的两处 `new Engine()` 加探针，记录调用栈、构建与 `loadProject` 耗时、每次 `generate`，测完已还原。

## 只对 TS 引擎成立的 23 条测试（2026-10-23）

teacss-rs 用 dev-link 在 `TEACSS_ENGINE=rust` 下跑 core、runtime、config 时，有 23 条测试失败，名单与 teacss-rs v02.9 §11.1
（现已并入其 `docs/architecture.md` §10）逐条相同。它们测的都是 TS 生成器的内部行为，不是默认用户会遇到的差异。
所有者决定（2026-10-23）：这些测试固定用 TS 引擎；在 Rust 引擎下写入 `generator.cache` 或配置数组不受支持。

| 类别 | 条数 | 文件 | 固定方式 |
| --- | --- | --- | --- |
| 子进程测试环境 | 2 | `core/tests/large-shortcuts.test.ts`、`runtime/tests/large-errors.test.ts` | 子进程 `env` 设 `TEACSS_ENGINE: "ts"`：打包后的子进程继承了 `rust` 却解析不到链接的引擎包 |
| 同步工具成员（设计如此） | 5 | `core/tests/shortcuts.test.ts`（外部展开列表、原地改名、静态改动态匹配） | `createGenerator(config, { engine: "ts" })`：Rust 后端在 materialize 前同步调用 `makeContext` 会得到 `E_TS_REQUIRED` |
| 写入 TS 内部状态 | 16 | `core/src/generator.test.ts` ×10、`core/tests/result-copy-ownership.test.ts` ×4、`core/tests/hook-array-ownership.test.ts` ×2 | 同上：测试往 `generator.cache` 写元组或改配置数组后再生成，Rust 后端忽略这些写入 |

显式 `engine: "ts"` 优先于 `TEACSS_ENGINE`（#883），所以这些测试在任何环境变量下都走 TS。固定后同一命令为 1 906 pass / 0 fail。
