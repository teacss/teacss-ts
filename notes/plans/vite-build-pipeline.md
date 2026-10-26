---
source-spec: none
target-version: 0.9.0-alpha.2
status: done
---

# Vite 构建管线提速实施计划

计划日期：2026-10-21。依据是基准仓库 teacss-vs-tailwindcss 的
[构建剖析](../../../teacss-vs-tailwindcss/docs/knowledge/teacss-vite-build-profile-2026-10-21.md)
与其「建议的改法」一节；没有新的用户可见行为，所以不立提案和规格。目标是三件事：
teacss-ts 的 Vite 构建不再随文件数增长；`@teacss/vite` 不再对成品样式表做多余的完整解析；
每一步的 CSS 输出逐字节不变。

## 1. 规划时基线

- `master` 为 `7184f266`（0.9.0-alpha.1 发布提交）。被测版本 `@teacss/core`、`@teacss/vite`、
  `@teacss/preset-standard` 0.9.0-alpha.1，引擎 `@teacss/engine` 0.8.5-alpha.4，Vite 8.3.4。
- 实测（基准仓库第一次正式运行 2026-10-21，M2 Max，Node 26.7.0，每格 30 样本中位数，20 000 utility × 300 文件）：
  teacss-ts 构建 3 750 ms，teacss-rs 1 748 ms，Tailwind v4 819 ms，无 CSS 引擎的基线 258 ms。
- 钩子计时（同一格，`vite build()` 内，中位数）：

  | 被测 | `build()` | `buildEnd` | `transform`（305 次） | `generateBundle` |
  | --- | --- | --- | --- | --- |
  | teacss-rs | 1 510 | 1 252 | 42 | 118 |
  | teacss-ts | 3 655 | 1 682 | 1 730 | 119 |

- `buildEnd` 里 teacss-rs 的自耗时：lightningcss 压缩 326 ms；css-tree 解析两处，easing 211 ms、
  内联字体 167 ms；引擎 JS 外观层 189 ms；GC 185 ms。
- teacss-ts 的 `transform` 每模块固定约 5.6 ms，与类名数无关：`commitConfig` 后
  `_preparedConfigMutable` 保持 `true`，`applyExtractorsCurrent` 每模块前后各调一次
  `ensureRuleIndexesCurrent(true)`，深比对整份配置快照与全部规则（`generator.ts:965`
  `isMutableValueCurrent`、`:1052` `isRuleSnapshotCurrent`、`:2046` `applyExtractorsCurrent`）。
- easing 预检查 `/bezier|\\/i`（`packages-integrations/directives/src/internal/easing.ts:24`）
  被转义选择器的反斜杠命中：该语料成品 CSS 里 `bezier` 0 次，反斜杠 67 340 个。
- 内联字体：`collectBundledAssets`（`buildEnd`）与 `rewriteBundledAssets`（`generateBundle`）
  各以 `parseCustomProperty: true` 解析整张表一次，只为找 `url(data:font/woff2;teacss=v1-…)`。
- 必须保持不变的输出（基准记录 `results/2026-10-21T09-19-14-mac.json` 里 teacss-ts 的 sha256）：

  | 格 | engine（字节） | build（字节） |
  | --- | --- | --- |
  | 1000 × 300 | `37a16a2985625e479fcc67ccafac29bf67b3b733f595ff55d6163b65560a1cba`（91 861） | `e5e33af4c284f7210732ee67b96412d91c3d6dbe80488ef459ca8103bcdefe25`（103 476） |
  | 20000 × 300 | `bb7144323869bf7659c3dd3cd67de4f732c261a1c6487807c02e71b5ef8c38c0`（1 075 927） | `b773d2be83fe159be9f7a6cc8c5dc2776abb0dd34811d9a6df8cad9c179da75c`（1 083 726） |

  teacss-rs 的输出与 teacss-ts 逐字节相同，所以同一组哈希也约束 teacss-rs。本检出的
  `packages-engine/core/node_modules/@teacss/engine` 已装 0.8.5-alpha.4，链接后 teacss-rs 也能测。

## 2. 验证方式

每个任务都用同一套检查，顺序固定：

1. `bun run verify`（本仓库全部测试、类型、构建）。
2. 用基准仓库对本地构建计时。在 `../teacss-vs-tailwindcss` 里：
   `bun run bench:link status`，然后 `bun run bench:link link --ts ../teacss-ts`，
   `bun run bench:verify --utilities 5000 --files 30 --subjects vite-baseline,teacss-ts`，
   `bun run bench --utilities 1000,20000 --files 300 --samples 10 --subjects vite-baseline,teacss-ts --allow-busy --out /tmp/bench-<task>`，
   然后 `bun run bench:report /tmp/bench-<task>/<文件>.json --out /tmp/bench-<task>`，最后
   `bun run bench:link unlink`。`bench:link link` 此前只跑过 `status`，第一次用若失败，先修它再继续，
   并在本计划 §4 记录。报告首行会标「Local build」，这是预期的，这些数字只作任务内的前后对照。
3. 输出不变：记录 JSON 里 teacss-ts 与 teacss-rs 每个样本的 `cssSha256` 与 §1 的基线相同，且 `bench:verify` 的强等价通过。不同即任务失败，不论快了多少。
4. 本仓库 `bun run check:engine-equivalence`（Rust 引擎对照）若本机装有可用引擎则跑；没有就记录跳过。

## 3. 任务

- [x] T1 vite：easing 预检查只看声明值
  - Depends on：无
  - 改动：`packages-integrations/directives/src/internal/easing.ts`。把 `visitEasingEdits` 的预检查
    从 `/bezier|\\/i` 改成只对需要改写的值生效的判断；把判断抽成可测的 `needsEasingEdits(css)`。
    若转义的 easing 名确实需要反斜杠判断，只匹配声明值里的形式，不匹配选择器。
  - 测试（先写，看它失败）：`easing.test.ts` 新增用例：只含转义选择器（`.p\:4{padding:1px}`）的
    CSS 返回 `false`；含 `cubic-bezier(` 与含转义 easing 名的声明返回 `true`；现有改写用例全部保持。
  - Acceptance：20000 × 300 的 teacss-ts `buildEnd` 比基线少约 200 ms；输出 sha256 不变。
  - Verify：§2 全部。

- [x] T2 core：配置提交后不再按模块做强制快照比对
  - Depends on：无（与 T1 不同包，可并行，但先合 T1 再合 T2 方便对照）
  - 改动：`packages-engine/core/src/generator.ts`。三种做法任选，按下面顺序评估：
    1. `commitConfig` 完成后，若提交的配置来自静态入口（没有 getter，`_preparedCacheReliable` 为真），
       把 `_preparedConfigMutable` 置回 `false`，之后走已有的 `_ruleObservation` 路径。
    2. 保留可变模式，但 `applyExtractorsCurrent` 只在一次生成批次开始时做一次强制比对。
    3. 配置写入递增修订号，修订号不变就跳过深比对。
    先用 `how` 把 `_preparedConfigMutable`、`_ruleObservation`、`setConfig` 三者的关系理清，
    再选；选了 1 要证明 `setConfig` 加 getter 的用例仍走可变模式。
  - 测试（先写，看它失败）：core 新增用例：以 Vite 插件同样的路径（`prepareConfig` + `commitConfig`）
    加载配置后，对 300 个模块调用 `applyExtractors`，`isRuleSnapshotCurrent` 的调用次数不随模块数增长
    （用 spy 或计数器）；现有 `setConfig` 热更新用例（含 getter 变化）全部保持。
  - Acceptance：1000 × 300 的 teacss-ts `transform` 从约 1 700 ms 降到 100 ms 以内；
    20000 × 300 构建中位数降到 2 100 ms 以内；输出 sha256 不变。
  - Verify：§2 全部，另加 `bun test packages-engine/core`。

- [x] T3 runtime + vite：内联字体不靠解析整张表
  - Depends on：T1（同一处 `buildEnd`，避免冲突）
  - 改动：`packages-engine/runtime/src/internal/bundled-assets.ts` 与
    `packages-integrations/vite/src/index.ts`。生成器写入字体数据 URL 的地方记录摘要与字节；
    `collectBundledAssets` 改为按 teacss 自己的固定格式扫描字符串，不再 css-tree 解析；
    `buildEnd` 与 `generateBundle` 共用一次扫描结果。URL 格式由 `BRAND` 正则定义，保持不变。
  - 测试（先写，看它失败）：`bundled-assets.test.ts`：同一份含两处相同字体与一处不同字体的 CSS，
    新旧实现返回相同的 occurrences；损坏的 base64 仍抛同样的错误；不含标记的 CSS 不做任何扫描。
  - Acceptance：20000 × 300 的 teacss-rs `buildEnd` 再少约 150 ms（本地有引擎时）；输出 sha256 不变。
  - Verify：§2 全部。

- [x] T4 vite：lightningcss 压缩为什么比 Tailwind 慢（只调查，产出决定）
  - Depends on：T1、T3
  - 做法：在同一张 20000 × 300 的成品表上，分别用插件当前的 `transform` 参数、去掉 `targets`、
    与 `@tailwindcss/vite` 的参数各跑 5 次计时；看 `convertCssTarget(config.build.cssTarget)`
    是否触发前缀与降级。
  - Acceptance：一页结论写入 `notes/knowledge/`：慢在哪里，是否要改 `targets`，
    以及是否值得把 CSS 交给 Vite 自己的资源管线压缩（那是单独的提案）。
  - Verify：结论附计时表与参数。

- [x] T5 收尾
  - Depends on：T1–T4
  - 做法：基准仓库 `bun run bench:link unlink` 后确认 `status` 回到锁文件版本；本计划 §4 填齐；
    `notes/plans/index.md` 状态更新；每个任务一个 PR，按 AGENTS.md 的流程提交。
  - Acceptance：发布 0.9.0-alpha.2 后，基准仓库更新版本重跑全矩阵，作为第二份报告（那是基准仓库的工作）。

## 4. 记录

基准链接：`bench:link link --ts ../teacss-ts` 第一次运行即成功，无需修改 `scripts/link-local.ts`。
钩子计时用 scratchpad 里的一次性脚本，按剖析文档的方法复现（同语料、同项目、每个钩子包计时，交替 3 次取中位数）。
本节和 §5 的数字都在本机 Node 24.14.1 上测得（钩子计时和 `bench run` 墙钟都是），与 §1 的正式运行（Node 26.7.0）差一个 Node 版本；
下一次正式报告按 `.node-version` 跑 24.14.1，可与本节直接比较。

| 任务 | 日期 | 结果 | 证据 |
| --- | --- | --- | --- |
| T1 | 2026-10-21 | 20000 × 300：ts `buildEnd` 1 610 → 1 497、`build()` 3 723 → 3 631；rs `buildEnd` 1 197 → 1 059、`build()` 1 396 → 1 263。`transform` 不变（ts 1 924 → 1 941）。少约 110–140 ms，低于估计的 200 ms。哈希与 §1 全部相同。 | [#890](https://github.com/teacss/teacss-ts/pull/890)；钩子计时为 `vite build()` 内 3 次中位数；`bench run` 10 样本墙钟本轮整体偏高（`vite-baseline` 258 → 288），只作哈希核对 |
| T2 | 2026-10-21 | 选做法 2 的变体：抽取只读 `extractors`，`applyExtractorsCurrent` 改走非强制路径，生成时照旧强制比对，可变模式不动（做法 1 会给调用方持有的规则数组套代理，做法 3 需要拦截普通对象写入）。ts `transform` 1000 × 300：1 935 → 18；`build()` 1000 × 300：2 257 → 283，20000 × 300：3 631 → 1 814。`bench run` 墙钟 ts 20000 × 300：4 359 → 2 321（含启动，基线本轮 291）。哈希全部相同。 | [#891](https://github.com/teacss/teacss-ts/pull/891)；计数测试 600 → <10 次深比对；`setConfig` getter 与原地改规则用例改前改后都通过 |
| T3 | 2026-10-21 | `collectBundledAssets` 改为扫描 `url(` 记号（跳过注释与字符串），与 css-tree 结果逐项相同；1 MB 表约 7 ms，所以 `buildEnd` 与 `generateBundle` 各扫一次即可，没有再共用结果。20000 × 300：ts `buildEnd` 1 537 → 1 452、`generateBundle` 113 → 15、`build()` 1 814 → 1 561；rs `buildEnd` 1 138 → 1 006、`build()` 1 383 → 1 110。`bench run` 墙钟 ts 20000 × 300：2 321 → 2 147（基线本轮 285）。哈希全部相同。 | [#892](https://github.com/teacss/teacss-ts/pull/892)；无用的 `context` 参数删除，css-tree 移到 runtime 的 devDependencies |
| T4 | 2026-10-21 | 只调查。压缩本身约 22 ms（去掉 `targets` 19 ms，Tailwind 参数 37 ms，输出只差几十字节），不改 `targets`。耗时在压缩前的 `preprocessCSS`：同一张 1.17 MB 表约 410–440 ms，连续调用升到 1.2 s。下一步是跳过这次预处理或交给 Vite 资源管线，各需单独的提案。 | [结论](../knowledge/vite-build-css-minify.md)；[#893](https://github.com/teacss/teacss-ts/pull/893) |
| T5 | 2026-10-21 | master `87f40e33`（T1–T4 合入）。`build()` 内 3 次中位数：ts 1000 × 300 `transform` 14、`build()` 274；ts 20000 × 300 `build()` 1 600（基线 3 723）；rs 20000 × 300 `build()` 1 155（基线 1 396）。`bench run` 10 样本墙钟两轮：ts 20000 × 300 为 2 269（负载 12–14，`vite-baseline` 306）与 2 113（负载约 4，`vite-baseline` 285）；ts 1000 × 300 为 759 与 707（基线 2 547）；rs 20000 × 300 为 1 666 与 1 599（基线 1 915）。两轮哈希全部与 §1 相同，`bench:verify` 通过。`bench:link unlink` 后 `status` 回到锁文件的 0.9.0-alpha.1。 | 本行所在 PR |

验收：

| 标准 | 结果 |
| --- | --- |
| 1000 × 300 的 ts `transform` 低于 100 ms | 达成：14 ms（基线 1 857） |
| 20000 × 300 的 ts 构建中位数低于 2 100 ms | `vite build()` 内达成：1 600 ms。`bench run` 墙钟（含 Node 启动与导入）未达成：两轮 2 113 与 2 269 ms，较好的一轮仍高 13 ms；同轮无 CSS 基线 285 ms，计划制定时为 258 ms |
| 所有输出哈希与基线相同 | 达成：每个任务与最终两轮的 teacss-ts、teacss-rs 样本全部相同 |

墙钟这一项差的 13 ms 落在本轮基线的漂移之内，但标准不降低。剩下最大的一块是压缩前的
`preprocessCSS`（约 0.4 s，见 [T4 结论](../knowledge/vite-build-css-minify.md)），去掉它需要单独的提案。

## 5. 后续：去掉 `preprocessCSS`（2026-10-21，所有者要求）

T4 指出剩余的大头是压缩前的 `preprocessCSS`。`transformer` 为 lightningcss 时，这一步对生成的样式表只做一件不可替代的事：内联 `@import`。
现在 `finalizeBuildCss` 在「lightningcss transformer、lightningcss 压缩、样式表里没有 `@import`」时跳过它，直接做那一次带
`targets` 的压缩；postcss、esbuild 压缩、不压缩和含 `@import` 的情况保持原样。

输出变化：少了一条重复的 `-webkit-text-decoration:inherit;`（32 字节）。lightningcss 每处理一遍都会给 reset 里 `:where(a)`
已有的前缀再补一份，两遍时有三份，一遍时两份；把相邻重复声明合并后，新旧输出完全相同，ts 与 rs 仍然逐字节一致。
构建层基线哈希因此更新，引擎层不变：

| 格 | build（字节） |
| --- | --- |
| 1000 × 300 | `ee274f23b219ccd88189f8a1ef22f467bfcab7cdcb6982f5d701ae15c81ef007`（103 444） |
| 20000 × 300 | `f4ea28cee21dd814b47a9b414d3dff968bdcbc228ffa83f1ca063c4f0dea96d4`（1 083 694） |

结果（`vite build()` 内 3 次中位数，前 → 后）：ts 20000 × 300 1 438 → 1 039 ms，rs 1 019 → 626 ms；ts 1000 × 300 354 → 157 ms。
`bench run` 10 样本墙钟（同轮 `vite-baseline` 285 ms）：ts 20000 × 300 1 680 ms，低于 2 100 ms 的目标；rs 1 171 ms；ts 1000 × 300 632 ms。
`bench:verify`、`check:engine-equivalence`、`check:browser` 与 `bun run verify` 全部通过。
