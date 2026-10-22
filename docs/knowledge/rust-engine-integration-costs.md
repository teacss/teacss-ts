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
