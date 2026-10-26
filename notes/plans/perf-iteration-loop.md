# 性能迭代循环：0.9.0 基准、文章与持续优化

所有者 2026-10-24 的要求：0.9.0 发布后，由 teacss-vs-tailwindcss 做两组对比，结果全面、公平、有说服力，并整理成容易阅读的文章；
测试中发现的优化点通知对应仓库修改；把「发现 → 修改 → 验证」的循环与流程定下来，持续提升性能。

本计划只定三个会话之间的分工与流程。测法、统计规则与公平性措施以基准仓库为准
（teacss-vs-tailwindcss 的 v01 至 v03 提案与计划），这里不重复。

## 1. 产出

| 产出 | 负责 | 内容 |
| --- | --- | --- |
| A. 第三份正式报告 | teacss-vs-tailwindcss | 对象：npm 0.9.0（`@teacss/engine` 0.9.0）、Tailwind 当前版本；五个组（引擎、Vite、PostCSS、Rsbuild、Bun）加 dev 层级与增量场景；审计文件 |
| B. 文章一：TeaCSS 的 TS 引擎与 Rust 引擎 | teacss-vs-tailwindcss | 同一版本 0.9.0，`engine: "ts"` 对 `engine: "rust"`：墙钟、CPU、内存、增量、dev、冷启动、安装体积、产物逐字节相同的证明；「Rust 的价值」与「Rust 的价格」 |
| C. 文章二：TeaCSS（Rust 引擎）与 Tailwind CSS | teacss-vs-tailwindcss | 两种语料（自有配对语料与 Tailwind 一侧的社区语料）、两套配置（开箱与推荐生产）、产出量与每 KB 耗时；写明 Tailwind 赢的场景 |
| D. 优化卡片 | 发现者写，归属仓库改 | 见 §3 |

文章面向不读代码的读者：先给结论与一张总表，再给方法、每项数字的范围与运行次数、已知限制，最后附复现命令。
每个数字能追到报告里的原始记录。

## 2. 公平性底线（文章发布前逐条核对）

- 每个对象做同样的工作并校验产物（哈希或逐类校验）；错误计数为零。
- 双方都按生产方式运行：发布版、生产配置、相同运行时版本；Tailwind 用它文档推荐的写法，另附开箱默认。
- 交替运行，每格至少 5 次，报中位数与范围；差距小于波动时写「无可测差异」。
- 负载门槛：一分钟负载持续两分钟低于 2.4 才开始计时；报告记录全程负载。
- 写出对 TeaCSS 不利的结果，例如 Tailwind 在某场景更快、Rust 引擎的安装体积与冷启动代价。
- 语料与配对表的覆盖率写进文章；第二台机器（Linux x64）的交叉验证若未跑，写明是限制。

## 3. 优化循环

```
基准发现 → 优化卡片 → 归属仓库修改与验收 → 合并到 master → 未发布通道复测 → 所有者定版本并发布 → 下一轮正式报告
```

1. **发现**：基准会话在正式轮之外做剖析（CPU profile、钩子计时），不在计时轮里开剖析器。
2. **卡片**：发给归属会话，一张卡一件事，包含：场景与规模、当前数字（中位数、范围、次数）、剖析证据与热点源码位置、
   预计收益的上限（按热点占比算）、验收条件（目标数字与「产物逐字节不变」）。
   归属：引擎内部（Rust 代码、NAPI、facade）→ teacss-rs；集成插件、runtime、PostCSS、Rsbuild、Bun、Vite → teacss-ts。
3. **修改**：归属会话按自己仓库的流程修改，`verify` 通过后合并到 master，并把前后数字记进自己的计划。
   teacss-ts 这边每张卡一个 PR，记入 `notes/plans/rust-engine-integrations.md` 的 §4 或新的计划行。
4. **复测**：基准会话用「未发布通道」复测：从归属仓库 master 打包的 tarball 或本地链接，结果标为未发布，不进正式报告。
5. **发布**：版本号与发布由所有者决定。所有者不在时，修改只合并不发布，积累到所有者回来后一起定版本。
6. **下一轮**：发布后基准跑新一轮正式报告，与上一份同协议对比。

## 4. 共用机器的规则

三个会话在同一台 12 核 Mac 上，`verify` 与发布会让负载升到 15–70，足以让正式轮无法开始。

- 正式轮计时期间（约 1.5 小时），teacss-ts 与 teacss-rs 不跑 `verify`、测试、构建与发布；基准会话在开始与结束时各发一条消息。
- 正式轮之外，修改按需进行；基准的等待脚本会自动等负载降下来。
- 一个会话一次只跑一个重任务；并行 subagent 只用于读代码与写文档。
- 别的会话或项目的进程不由本流程停止，除非所有者要求。

## 5. 任务

- [x] P0 发布 TeaCSS 0.9.0（npm 20 个包与 Marketplace，`@teacss/engine` 0.9.0），见 #925、#926。
- [x] P1 基准会话：对象切到 0.9.0，校验哈希，跑正式轮，产出报告 A。
  - Acceptance：五个组与 dev 层级全部通过校验，错误为零；审计文件生成。
- [x] P2 基准会话：写文章 B 与 C，按 §2 逐条核对。
  - Acceptance：每个结论都有报告里的原始记录支撑；不利结果与限制写明。
- [x] P3 基准会话：剖析热点，发出优化卡片（§3 第 2 步的格式）。
- [ ] P4 teacss-ts：处理归属本仓库的卡片，每张一个 PR，`verify` 通过后合并；数字记入计划。
  - 2026-10-24 收到 4 张（基准编号 T1–T4，本计划记为 B1–B4，见基准仓库 `notes/knowledge/optimization-cards-2026-10-24.md`）。结果见 §6。
  - [x] B1 dev 的 lightningcss 变换：所有者批准后 #933 合并，复测通过但未达 ≤ 70 ms（§6）。
  - [x] B2 dev 的 20 ms 防抖：实测不改（§6）。
  - [x] B3 字体 URL 改写：#929 合并。
  - [x] B4 consola 导入：实测收益不足，不合并（§6）。
- [ ] P5 基准会话：未发布通道复测已合并的修改，回报给归属会话。
  - [ ] B5 待复测（#938）。
  - B3、B1 已复测（§6）。
- [x] P6 所有者：定下一个版本号并发布（0.9.1，#935、#936）；基准跑下一轮正式报告。

## 6. 记录

| 日期 | 事件 | 证据 |
| --- | --- | --- |
| 2026-10-24 | 0.9.0 发布：npm 20 个包从 `a1e3689a` 发布，integrity 与 `release.json` 一致，`latest` 为 0.9.0；`@teacss/core` 依赖 `@teacss/engine` 0.9.0；Marketplace 由同一次发布上传。发布后约 4 分钟内 `rule-helpers-0.9.0.tgz` 曾返回 404（CDN 传播），02:17 起 20 个 tarball 全部可下载，sha512 与 `release.json` 一致 | #925、#926 |
| 2026-10-24 | 基准 #34 修正计时：构建样本改为在构建工具返回时结束，不再包含子进程退出前对产物的哈希、gzip 与计数（20000 × 300 下 TeaCSS 约 52 ms、Tailwind 约 148 ms，原计时偏向 TeaCSS）。03:56 那一轮作废，04:13 重跑，第三份正式报告与文章 B、C 在基准仓库 master（9f8e4c6） | 基准 #33、#34 |
| 2026-10-24 | 本地复现基准的 dev +10（`dev10.mjs`，20000 × 300，Rust 引擎，每格 10 轮）：96.8 ms（92.2–105.2），与正式的 100.4 相符。一次保存的时间线：+3 ms 入口 `main.js` 重新抽取触发第一次失效，+11 至 +16 ms 新模块触发第二次，再过 20 ms 防抖后重载，重载到新样式表送达约 69 ms | scratchpad `dev10.mjs` |
| 2026-10-24 | B2 不改：防抖改为 0 后 dev +10 变慢，112–114 ms 对 96–98 ms（交替各 3 次）。两次触发相隔 11–16 ms，20 ms 窗口把它们合成一次重新生成；去掉窗口就生成两次。更小的窗口合不住这两次触发，收益上限约 5 ms，且依赖浏览器请求的间隔 | 同上 |
| 2026-10-24 | B1 待所有者决定：各 2 次 × 10 轮，默认（lightningcss 变换）95.4 ms；只改 PostCSS 112 ms（字体 `url()` 让大表走 PostCSS 完整解析）；PostCSS 且大表不含 `url()` 76–78 ms；lightningcss 且不含 `url()` 97 ms。可得约 18 ms（卡片估 30），需要两处同时改：dev 不再默认 lightningcss 变换（用户自己的 CSS 在 dev 与构建走不同变换器），字体 `@font-face` 移出生成的大表。这改变插件「默认走 lightningcss」的设计，不在所有者不在时做 | 同上 |
| 2026-10-24 | B3 #929：`urlTokens` 用正则跳到下一个注释、引号或 `url(`，已校验的字体按摘要复用（同摘要不同内容仍拒绝，新增测试）。1.25 MB 表：热态 4.0 → 0.8 ms，首次 8.3 → 1.6 ms；新进程 Vite `build()` rs 20000 × 300 为 242.6 → 229.5 ms（交替各 10 次，范围 239.5–254.1 与 225.8–234.5），达到卡片的 ≥ 10 ms；同进程重复构建无差异（原耗时主要是冷 JIT）。产物不变 | #929；scratchpad `assets-cost.mjs`、`build1.mjs`、`b3-fresh.txt` |
| 2026-10-24 | B4 不合并：Vite 构建路径上只有本仓库的 core 与 config 导入 consola（解析钩子确认）；单独导入 15 ms。改为记录时才加载后，新进程 1000 × 3 的导入加构建 163.1 → 160.2 ms（交替各 12 次，范围重叠），低于卡片的 8 ms。分支 `perf/lazy-consola` 留作参考 | scratchpad `b4-fresh.txt` |
| 2026-10-24 | 顺带：依赖审计出现 GHSA-mrhx-c7xc-m3w5（zod < 4.6.6，高危），`verify` 因此失败；`bun.lock` 的 zod 4.5.4 → 4.6.6 | #928 |
| 2026-10-24 | B3 未发布通道复测（基准会话，05:40–05:51）：已发布 0.9.0 对本仓库 master `4797acce`，交替 3 轮，每通道每格 30 次新进程构建。Rust 引擎 20000 × 300 的 Vite 构建 482.2（IQR 6.4）→ 468.7 ms（IQR 7.5），−13.5 ms，p = 8e-11，Cliff's δ 0.98，达到卡片的 ≥ 10 ms；20000 × 3 为 −10.5 ms；1000 × 300 与 1000 × 3 的 −4.6、−3.9 ms 不可测。TS 引擎四格 −19.1、−14.4、−12.2、−11.6 ms，均可测。各格哈希不变 | 基准会话的未发布通道记录 |
| 2026-10-24 | B1 #933（所有者确认）：`lightningcss` 选项未设置时，lightningcss 变换只用于构建，dev 保留 Vite 的 PostCSS；`build.cssMinify` 不变；显式 `lightningcss: true` 或选项对象让 dev 也用 lightningcss。dev 样式表的字体地址写作 `URL(...)`，Vite 的 `cssUrlRE` 只认小写，无 PostCSS 配置、无 `@import` 时整张表跳过 PostCSS。dev 下作者 CSS 的缓动修复仍由输出钩子完成（PostCSS 路径写成 `clamp(0,calc(-1),1)`）。本地 dev +10（Rust 引擎，20000 × 300，交替 3 次 × 15 轮）98.0 / 98.4 / 101.3 → 77.4 / 76.5 / 75.1 ms。剩下的主要是生成样式表上的缓动守卫，每次保存 5.2 ms；旧默认在 dev 也对这张表运行它，保留。升级说明写在升级指南「0.9.0 之后（未发布）」 | #933 |
| 2026-10-24 | B1 未发布通道复测（基准会话）：master `9f76c490` 对已发布 0.9.0，每格 30 次新进程，交替 3 轮；Tailwind 的 dev 轮次 322.6 → 324.7 ms 不变，机器稳定。dev +10 20000 × 300：Rust 引擎 102.8 → 77.7 ms（−25.1，Cliff's δ 0.92），TS 引擎 256.0 → 237.4 ms；dev +100 Rust 103.8 → 78.6 ms；1000 个类时 −3 至 −4 ms，在噪声内。构建哈希各格不变；Rust 20000 × 300 构建扣除基线漂移后约 −21 ms（含 B3 的 −13.5）。五个组的链接校验通过。结论：接受，未达 ≤ 70 ms | 基准会话的未发布通道记录 |
| 2026-10-24 | 依赖审计新增四项：undici 覆盖 7.29.1 → 7.30.1、8.10.2 → 8.12.2（GHSA-4qv8-2p9j-2685、GHSA-f72v-6w45-q472、GHSA-xjj6-f33q-929c）；`@azure/msal-node` GHSA-xcx6-jx8p-x3h5 只在 7.1.0 修复，而 `@azure/identity`（至 4.14.0）要求 ^6，按精确路径放行（vsce 的 Entra ID 登录与 unstorage 的 Azure 驱动，均为开发依赖）。`@azure/identity` 接受 msal-node 7 后删除放行 | #932 |
| 2026-10-24 | 所有者决定下一版为 0.9.1：等 teacss-rs 发布下一个 `@teacss/engine`（R2 已合并、R1 不需要、F13.11 进行中；引擎发布需所有者在 teacss-rs 会话里批准），本仓库固定该版本后发布 0.9.1，npm 与 Marketplace | — |
| 2026-10-24 | 0.9.1 发布：`@teacss/engine` 0.9.1（R2、F13.11，产物与 0.9.0 相同）加 B1 #933、B3 #929；npm 20 个包从 `044921a1` 发布，20 个 tarball 下载后 sha512 与 `release.json` 一致，`latest` 为 0.9.1；Marketplace 由同一次发布上传。发布前：`verify`、`check:engine-equivalence` 8/8、Rust 引擎 core/runtime/config 1 911 / 0、facade 热态 14.4 ms、四格构建哈希不变 | #935、#936 |
| 2026-10-24 | 0.9.1 正式轮（基准 #39，master `c0b18eb`，13:05 结束）：20000 × 300 下 dev +10 Rust 引擎 100.4 → 70.1 ms（B1 加引擎 R2，达到卡片的 ≤ 70），TS 引擎 260.6 → 227.8 ms；Rust 引擎 Vite 构建 491.6 → 479.7 ms。产物与 0.9.0 逐字节相同，ts 与 rs 3 510 对全部一致。对 Tailwind：102 胜、8 负（1000 个类的构建，差 6–25 ms）、7 项无可测差异。文章：基准仓库 `docs/articles/teacss-0.9.1.md` | 基准 #39 |
| 2026-10-24 | B5 #938（自提卡片，来自 0.9.1 轮 1000 个类的 8 个败项，差 6–25 ms）：1000 × 3 新进程 Vite 构建的 CPU profile（3 次，100 µs 采样）显示最大固定项是模块编译约 45 ms，其余 Vite 16、引擎 facade 12、core 11、consola 10、preset-standard 8。新增 `@teacss/runtime/internal/compile-cache` 的 `enableNodeCompileCache()`（包装 npm 在用的 `module.enableCompileCache()`，幂等、守卫、Bun 下 no-op、`NODE_DISABLE_COMPILE_CACHE=1` 退出，缓存在 tmpdir），vite、rsbuild、bun、cli 入口模块顶层各调一次；postcss 在 shim 的动态导入之前调，覆盖其整张实现图。实测（1000 × 3，Rust 引擎，交替 3 次，先导入 vite）：构建期 99–112 → 86–96 ms；插件导入时间不变，因为 ESM 在求值前编译完整张静态图，那约 6 ms 要用户设 `NODE_COMPILE_CACHE` 或把入口改成懒加载结构（设计级，待所有者决定）。哈希不变。修正（同日）：`vite` 与 `rsbuild` 的可执行文件本就对整个进程启用该缓存（Vite 还在 10 秒后手动刷盘），所以 B5 对这两个 CLI 的用户是 no-op；真实受益方是不启用它的宿主：`astro`（以编程方式调 Vite）、webpack/Next 里的 PostCSS 加载器、编程调用 `build()` 的方（含基准的 harness）与本仓库 CLI 的懒加载。#940 补上了与 Vite 相同的延时刷盘，长驻 dev server 的缓存才会落盘。基准暂挂 B5 的测量，等所有者定协议：(a) 所有 Node 被测对象都开缓存（等同 CLI 现实，B5 在 Vite/Rsbuild 组应几乎消失）或 (b) 全部关闭；−10 ms 在协议定前不算基准结果 | #938、#940；scratchpad `prof1000`、`prof-agg.cjs`、`build2.mjs` |
| 2026-10-25 | 0.9.2 发布：默认改用 Rust 引擎（`@teacss/engine` 0.9.3，`defaultMode: "auto"`）。npm 20 个包从 `42e6cbc7` 发布，20 个 tarball 下载后 sha512 与 `release.json` 一致，`latest` 为 0.9.2；Marketplace 0.9.2。发布前默认路径（不设 `TEACSS_ENGINE`）：`verify` 12 761 / 0；8 个示例与 TS 逐字节相同且创建了 Rust 生成器；文档站跑 Rust；`check:browser` 三个浏览器通过。一致性修复：teacss-rs #483–#496，teacss-ts #941–#948 | #947、#948、本记录 |
| 2026-10-25 | B6 #950（所有者决定合并）：`@teacss/vite` 入口在第一次钩子调用时才加载实现。实测：`vite`、`rsbuild`、`astro` 三个命令行都会自行启用编译缓存（astro 7.3.5 在 `bin/astro.mjs` 第 9 行；先前只查了 dist，误判为不启用），astro-basic `astro build` 674 对 675 ms（交替各 8 次）；不设 `NODE_COMPILE_CACHE` 的程序化调用在 1000 × 3 约 −4 ms（插件导入 14.9 → 1.0 ms，构建 91.3 → 100.5 ms，总计 166.8 → 162.9 ms，交替各 10 次，范围重叠）。基准不单独测 0.9.3；v04 的 Astro 组也体现不出 B5/B6 | #950 |
| 2026-10-25 | 0.9.3 发布：npm 20 个包从 `7c8e44c7` 发布，20 个 tarball 下载后 sha512 与 `release.json` 一致，`latest` 为 0.9.3；`@teacss/core` 依赖 `@teacss/engine` 0.9.3；Marketplace 0.9.3 | #951、本记录 |
| 2026-10-25 | 基准报 0.9.3 TS 引擎 dev 慢 33 %，查明是计时脚本的 envMode 偏差：`@teacss/vite` 创建 context 时按 `NODE_ENV` 定 envMode；基准先建插件再起服务器，B6 之前拿到 `build`，B6 把创建推迟到钩子里，拿到 Vite 设好的 `development`。真实 `vite dev` 用户一直是 `dev`（Vite 在加载 vite.config 之前设 `NODE_ENV`）。先设 `NODE_ENV=development`，B6 前后都是 ~305 ms；基准在已发布 0.9.1 上复现（244.7 → 312.6 ms），规范修订 6 按命令行设置 `NODE_ENV`，并更正了 0.9.3 报告与此前四份审计 | 基准 #42 |
| 2026-10-25 | #953：`details` 开启时（`dev` 默认），每次生成按工具类逐个克隆规则、shortcut、variant 交给预检；改为每批只克隆一次（与主题快照相同，仍与生成器和其他批次隔离）。本地探针 dev +10（TS，20000 × 300，`dev`）314–320 → 277–288 ms；基准未发布通道（修订 6，每格 30 次，交替 3 轮）dev +10 295.3 → 262.6 ms（−32.6，δ 0.72），dev +100 −33.8；Rust、构建与 Tailwind 对照无可测差异，哈希不变 | #953 |
| 2026-10-25 | 基准提到 TS 引擎层热态内存 652 MB（0.9.1 轮）→ 792 MB（0.9.3 轮）。用已发布的 0.9.1、0.9.2、0.9.3 各自独立安装、同一调用形态（配置 `engine: "ts"`，3 次生成 20000 × 300）交替测：不强制 GC 430–434 MB，强制 GC 后 422–426 MB，三版无差别；配置写 `engine: "ts"` 时两版都不加载原生引擎。判断为两轮计时脚本之间的差异，未归因到 TeaCSS | 本记录 |
| 2026-10-25 | 两项负结果，已回退。S1 懒加载 consola：单独 import 约 14 ms，但低负载 12 轮交替 1000 × 3 构建无差别（Bun 91.2→90.8 ms，Vite 170.5→174.5 ms）。延迟创建跳过区 MagicString：剖析确认每次 1000 × 300 Vite 构建少约 3 ms 主线程 CPU，墙钟不变（139.2→139.1 ms）。逐模块 JS 与 Rolldown 原生工作并行，不在关键路径上；串行开销在 `configResolved`（约 41 ms）和 `buildEnd`（约 12 ms） | 本记录 |
| 2026-10-26 | P15 T1（#958）：`generateSources` 改用引擎的 `extractFilesUnion` 一次取回有序 token 并集，有文件读失败时回到逐文件路径。300 个文件 CSS 逐字节相同，每次约省 0.3 ms。P15 剖析：逐模块簿记合计约 1 ms，原生提取 4.56 ms，napi 单次调用约 0.2 µs，teacss-rs 撤回 F15.06 与 T2。`@teacss/engine` 固定到 0.9.4，`extractFilesUnion` 改为必需 | #958、本记录 |
| 2026-10-26 | 0.9.4 发布：npm 20 个包从 `c2537b96` 发布，20 个 tarball 下载后 sha512 与 `release.json` 一致，`latest` 为 0.9.4；`@teacss/core` 依赖 `@teacss/engine` 0.9.4；Marketplace 0.9.4。新装 `teacss@0.9.4` 用 CLI 构建，Rust 与 TS 输出逐字节相同 | #959、#960、本记录 |
| 2026-10-26 | 循环关闭。#964 后 teacss-ts 只剩 TS 引擎，1000 × 300 Vite 构建约 197 ms（Rust 时约 133 ms），差距在 `buildEnd` 的一次生成；最大的一块是配置变更深检查约 22 ms。所有者决定停止 teacss-ts 的性能迭代，S2–S5 不再做，数字记在 [知识库](../knowledge/ts-engine-build-profile.md) | 本记录 |
