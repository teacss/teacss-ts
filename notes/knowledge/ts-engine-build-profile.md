# TS 引擎下 Vite 构建的耗时分布（2026-10-26）

#964 让 teacss-ts 只剩 TypeScript 引擎之后，对同一个 1000 utility × 300 文件的 Vite 生产构建取了一次剖析。
所有者随后决定停止 teacss-ts 的性能迭代（性能由 teacss-rs 的同名集成负责），这里留下数字，供以后重新开始时参考。

测法：M2 Max，Node 24.14.1，Vite 8.3.4，`NODE_ENV=production`，`.cache/perf-probes/build1.mjs` 的单进程 `build()`，
负载低于 4 时连续 7 次；钩子耗时是 3 次插桩构建的结果；CPU 剖析是 6 次非压缩 dist、100 µs 采样的包含时间。
输出哈希 `ee274f23b219`，与 Rust 引擎下逐字节相同。

## 总量

| 项 | TS 引擎 | Rust 引擎（0.9.4，同一项目） |
| --- | --- | --- |
| `build()` 中位数 | 约 197 ms | 约 133 ms |
| `configResolved`（加载配置、预设、创建生成器） | 46 ms | 41.5 ms |
| `buildEnd`（生成整份 CSS） | 75 ms | 12.3 ms |
| 逐模块 `transform`（305 次） | 14.5 ms | 14.3 ms |

差距几乎全在 `buildEnd` 的一次生成上。逐模块的 JS 与 Rolldown 的原生工作并行，省下来也不缩短墙钟
（见 [性能迭代循环](../plans/perf-iteration-loop.md) 记录里的两项负结果）。

## 生成里最大的一块：配置变更检查

`@teacss/core` 为 `prepareConfig` 得到的配置保留规则的深快照，在提交和每次生成前逐条比较，
发现用户改了 `config.rules` 时重建索引。一次构建里：

| 位置 | 包含时间 |
| --- | --- |
| `prepareConfig` 里 `captureRuleSnapshot` | 6.6 ms |
| `commitConfig` 里 `ensureRuleIndexesCurrent(true)` | 6.2 ms |
| 生成开头的 `ensureRuleIndexesCurrent` | 8.9 ms |

合计约 22 ms，占构建的 11%，dev 每次重新生成还要再付一次检查。耗时主要在 `isMutableValueCurrent` 逐个属性读描述符和值的
递归遍历（自身 5.3 ms，递归 5.5 ms），RegExp 相关检查不到 1 ms。准备好的配置（运行时总走这条路）特意不用
`_ruleObservation` 的观察捷径，而是做深比较，这来自 2026-07 至 09 的加固（92a69d09、82c920e9、ef0d8d4f），所有权测试依赖它。
要省下这 22 ms，需要重新设计配置变更的检测方式，不是局部改写；只做语义不变的微调估计省 2–3 ms。

## 其余候选（都没有做）

- 字体 data URL 的正则（`bundled-assets.ts` 的 `BRAND`）：约 1.9 ms，换成前缀检查会让损坏的 base64 由跳过变成报错。
- Vite 转换钩子加静态 `filter`、`@teacss/bun` 懒加载指令：各 5 ms 以内，属于逐模块或冷启动路径。
