---
source-proposal: v02-official-background-patterns
source-spec: v02.1-background-pattern-geometry
status: completed
---

# Official 背景图案实施计划

计划日期：2026-10-06。唯一行为依据为已接受的
[实施规格](../specs/v02.1-background-pattern-geometry.md)，方向见
[提案](../proposals/v02-official-background-patterns.md)。本文只记录执行顺序、依赖和完成证据，
不重复定义图案 CSS 或扩大已接受范围。T0–T7 已完成，验收与发布证据记录在末节。

交付包含：12 项 Official 图案、完整名称的两条颜色输入、Storybook 三组图案展示与四根目录默认展开，
以及 Aster 11 项同名图案加 letter-grid 的迁移和真实包消费验证。
发布仍使用独立发布流程；用户已在实施验收后授权发布 TeaCSS 0.6.7 并完成 T7。

## 1. 当前基线与前置条件

- TeaCSS 工作分支为 `docs/official-background-patterns-20261006`，HEAD 为 `33f826bc4578`。
  已接受规格和索引仍在工作区；实施前保留并纳入本任务，不能重置这些文件。
- 实施前 `bun run audit:dependencies` 被 nx、smol-toml、source-map-js 的三条公告阻断。
  这是提交/合并门槛，不妨碍编写功能和执行可独立运行的 focused checks。
  本次已单独更新补丁依赖并通过审计，来源与结果见 T0 完成记录，无新增豁免。
- Astrosim HEAD 为 `13df2e2fc7e5`，当前分支 `codex/aster-target-prefix` 有未提交的 registry 变更，
  包含 producer/protocol、测试及规格。迁移前重新检查；不直接在这些共享路径叠加本任务。
  使用隔离分支/checkout 验证 Pattern 迁移，registry 验收变更在现有工作稳定后整合。
- 新目录中的文件与命令按规格 §6–7 使用；落地时以实际主线状态复核路径和计数。

## 2. 任务顺序与通过条件

### T0：建立可复现基线

- [x] 记录两仓库 commit、工作区变更、Bun/浏览器版本和审计结果；保留现有文件。
- [x] 确认两颜色变量及 12 项清单按已接受规格实现，不再增加接口分支。
- [x] 为依赖审计阻断记录独立修复来源与通过证据；开始功能开发不等待该项，提交前必须解决。

依赖：无。通过条件：基线与任务文件边界可复查，Astrosim 并行 registry 工作得到隔离。
验证：`git status`、`git rev-parse HEAD`、`bun run audit:dependencies`。
已通过的临时 Core/LightningCSS probe 是设计依据，不算 T1 已完成。

### T1：实现 Official 图案与真实生成测试

- [x] 先以 graph-paper、dot-grid、checkerboard-grid 建立真实 preset 的行为测试，
  验证完整叶子、尺寸、单色/双色输入和条件覆盖；测试先失败，再加入定义。
- [x] 在 `commons/background-pattern.ts` 补齐全部 12 项，由 `commons/index.ts` 注册。
- [x] 完成独立期望清单及 CSS AST 检查，覆盖空引用、单项、全集、排除名称与宿主属性边界。
- [x] 完成 full/on-demand/false × layers × 实际 LightningCSS 优化的 144 份结果检查，
  以及颜色 fallback、继承、角色依赖和 cn/recipe 独立身份检查。

依赖：T0。通过条件：新增专项测试通过，全部 12 项真实注册，不丢失任何叶子。
验证：`bun test packages-presets/preset-official/tests/background-pattern.test.ts`。
这一任务通过后才释放依赖真实图案输出的集成及消费验收。

### T2：完成扫描、CSS 入口与 @apply 集成

- [x] 扩展已有 runtime、directives 测试，覆盖 HTML、静态 recipe、include marker、条件类名和局部颜色。
- [x] 验证 `@apply` 输出完整 image/size，并在 on-demand 模式保留主副墨色角色依赖。
- [x] 通过 `build:docs` 构建 preset 后，用 `generateEntry.test.ts` 验证真实 CSS 入口。
- [x] 核对 Official 仍打包到原入口，普通 HTML 消费不需要 Classes。

依赖：T1 已整合且专项验证通过。通过条件：源扫描与构建入口产生相同几何，无额外包出口。
验证：规格 §7.2 的 runtime/directives focused commands 和构建后入口测试。

### T3：实现 Storybook 展示与一级导航

- [x] 将 `.storybook/manager.ts` 的 `collapsedRoots` 改为 `[]`，扩展现有 manager 检查。
- [x] 新增 background-pattern story，按网格/棋盘 3、线条 6、点/颗粒 3 分组，
  使用统一响应尺寸及 `specimenRow(..., { stacked: false })`。
- [x] 复用 globals、Specimen/CodePanel 与 SiteFrame，显示完整类名和周期，保留真实可复制代码。
- [x] 添加双色、24px、断点恢复、关闭图案及正文/链接场景；窄屏自动换行，代码局部滚动。
- [x] 新增有实际生成断言的 story 测试，核对复制片段与完整静态 token。

依赖：导航部分可在 T0 后独立推进；图案页的最终生成验收依赖 T1/T2。
通过条件：四个根目录在完整加载时默认展开，12 项可比较并随原生配色工具栏变化。
验证：manager/story focused tests、结构审计及 T5 的真实 manager/preview 联合检查。
本任务的浏览器结果只在实际页面完成检查后记录，不能以配置字符串测试代替。

### T4：集成守卫、浏览器矩阵与使用文档

- [x] 在 T1/T3 都整合后，由同一负责人更新 `guardrails.test.ts` 的名称、受限准入例外、文件及 story 计数。
- [x] 新增 background-pattern browser fixture，接入现有 Official runner，读取非空结果并断言通过。
- [x] 补齐重要性、不同属性集合、断点往返、透明/非法颜色、尺度方向和宿主交互用例。
- [x] 同步 Official README、根 README、Skill 与升级/展示说明；执行生成检查，避免平行元数据。

依赖：T1、T2、T3。浏览器 fixture 可提前按规格编写，完成判定必须使用已整合的真实 preset。
通过条件：三引擎 12 输出模式通过；文档示例可生成且 published Skill 自包含。
验证：Official focused tests、Skill references test、`check:generated`、`check:browser`。

### T5：完成 TeaCSS 与 Storybook 验收并交付

- [x] 串行执行 `docs:build`、`verify`；完整门槛通过后执行最终浏览器矩阵。
- [x] 在开发站点和静态产物检查首页与图案深链接：四根目录打开、搜索/键盘正常，
  globals 切换保留非当前根目录手动折叠，完整刷新恢复默认。
- [x] 在 320/768/1280px 与 light/dark 检查图案对比、代码展开/复制、独立 preview、焦点和可读性。
- [x] 测量空引用、单项、全集和完整 Aster recipe 输入的 CSS raw/gzip 与包输出，记录工具链和输入。
- [x] 功能验证通过后更新当前契约，明确 TeaCSS 能力已实现、消费者迁移及发布的实际状态。
- [x] 审查最终差异与独立需求核对，修复状态说明、预算及追加相位的集成断言。
- Git 交付复用 [PR #843](https://github.com/teacss/teacss-ts/pull/843)：完整门槛通过后
  提交、合并并推送 master；实际 commit 和合并状态记录在 PR，后续真实发布消费已在 T7 完成。

依赖：T4，以及依赖审计独立修复已整合并验证。通过条件：完整 `verify` 与全部验收通过。
验证：规格 §7 的完整门槛与真实页面场景。不得并行运行共享 dist 的构建/打包检查。

### T6：隔离验证 Aster 迁移

- [x] 用明确的 TeaCSS commit/build/tarball，在隔离消费者 checkout 接入 12 个可迁移 variants。
- [x] 按规格 §5 保留原 oklab 比例、letter 变量及 24px 尺寸，比较迁移前后的实际绘制。
- [x] 验证默认/非法 variant、调用方覆盖、slot、hidden；四个本地 Pattern 与 20 个 Gradient 做回归。
- [x] 先 build 刷新 Aster registry，再执行 registry focused tests；保存 dist/registry 扫描证据。

依赖：T1/T2/T4 的能力与浏览器验证已通过、构建产物可复现；可在 T5 完整交付准备阶段并行做隔离验证。
通过条件：12 项旧/新对照通过，消费者配色和行为没有未解释的变化。
验证：Aster Pattern/Gradient focused tests、registry tests 与同环境浏览器对照。
工作区覆盖只证明隔离开发接入，不能据此宣称发布包可用。

### T7：真实依赖、registry 与发布消费收尾

- [x] TeaCSS 实际发布包可用后，同步 Astrosim 精确依赖、peers、CLI 模板、accept 固定版本及 lockfile。
- [x] 在稳定的 registry 基线上整合验收修改：npm/Bun 提取项目逐项检查 12 个图案的 computed image/size/双色和 letter 覆盖。
- [x] 同步 Aster README 并生成 Skill，运行完整 `verify`、`accept` 和包含 Pattern story 的 smoke。
- [x] 记录真实 tarball 摘要、包版本、registry 和 CLI 新项目结果；通过后提交、合并和推送消费者仓库。
- [x] 两仓库与真实消费验收全部完成后，将规格标记 done；发布按照各仓库独立流程记录。

依赖：T5、T6、真实 TeaCSS 发布包及 Astrosim registry 并行工作已整合。
通过条件：源、dist、registry、独立 npm/Bun 和 CLI 模板均通过；缺失新图案时消费验收会失败。
验证：规格 §7 的 Astrosim 完整命令；实际发布须依既有发布授权与流程执行。

## 3. 并行分工与共享文件

| 负责人 | 独占编辑范围 | 可以开始的条件 |
| --- | --- | --- |
| 图案实现 | 新 commons 定义、commons 聚合、图案专项测试 | T0 |
| Storybook | manager、manager 测试、新 story 和 story 测试 | T0；实际图案验收等待 T1/T2 |
| 浏览器验证 | 新 fixture、Official browser runner | 规格已确认；运行验收等待 T1 |
| 集成与收尾 | runtime/directives、guardrails、文档/Skill、生成结果、依赖交付 | 按 T2/T4/T5 顺序整合 |

guardrails、包 manifest/lockfile、共享 README/Skill/生成文件由单一集成者编辑。
worker 报告完成不能解除下游依赖；必须先整合实际文件并通过对应 focused checks。
`build:docs`、`docs:build`、`verify` 共享产物，采用单一构建队列。
Astrosim registry 工作未稳定前，只准备隔离迁移，不改现有未提交的 registry 路径。

## 4. 完成记录

每个任务通过后再勾选，附实际 commit、命令/运行场景、结果及失败记录。
TeaCSS、Storybook、Aster 隔离迁移、真实包消费和发布分别报告状态。
规格在 T7 完成后标记 done；临时 probe 或文档检查不作为功能完成依据。

### 2026-10-06：T0 基线与审计修复

TeaCSS `33f826bc4578`、Astrosim `13df2e2fc7e5`；Bun 1.4.2、Playwright 1.63.0。
保留 TeaCSS 已接受规格及 Astrosim registry 工作区。Aster 隔离工作树为
`../astrosim-official-background-patterns`，分支 `codex/official-background-patterns`。
Nx / `@nx/js` 升级 23.2.1，现有 smol-toml override 升级 1.9.0，
source-map-js lockfile 升级 1.2.2；补丁来源见 maintaining guide。
`bun run audit:dependencies` 通过，无新增豁免。


### 2026-10-06：T1–T5 TeaCSS 与 Storybook 验收

12 个独立 shortcut 已注册；无新包出口、Classes 分组、公共别名或 Standard 语法。
真实生成专项先以缺失注册失败，再通过 144 份输出结果与 AST 检查；扫描、CSS 入口、
`@apply`、on-demand 依赖和更新后移除覆盖均通过。Storybook 共 119 个 stories，
Official 共 70 个；新增图案页为 `official-commons--background-pattern`。

`bun run docs:build`、`bun run check:generated`、`bun run verify` 均通过。
全量测试为 11,900 pass、0 fail、32,118 assertions（408 files）。
`bun run check:browser` 通过 Chromium 153.0.8010.12、Firefox 155.0、WebKit 26.6：
每引擎主题 71 routes / 8,864 assertions、spacing 12 / 8,652、regressions 4 / 52、
Official 48 / 12,033。图案各引擎 192 组像素对照，共 576 组，最大差值全部为 0。
WebKit 不支持的 forced-color-adjust 能力在报告中明确记录，焦点和系统轮廓仍独立验收。

开发站点与静态产物均实测：首页、图案深链接、四根目录默认展开，原生搜索及键盘导航；
手动折叠非当前根目录在 globals 更新后保留，刷新后恢复默认。
独立 preview 的 light/dark × 320/768/1280px 六场景均无横向溢出；
主色/中性色独立切换、代码展开/复制、真实 Tab 焦点通过。
代码复制结果为完整 JSX 元素。当前契约只说明源码实现状态，保留发布 0.6.6 的边界。

初轮检查修复了 story 的 preset 类型、浏览器 fixture 的空数组类型、runner 格式及旧 story 计数；
全部重新验证通过，没有放宽扫描、图案宿主边界或审计门槛。
独立需求审查覆盖基线 `f834436d14fb`、提案 commit `33f826bc4578` 与本次全部任务差异；
追加相位另经只读复核，问题均已修复，剩余限制为未发布的 T7。
独立需求审查拒绝提高 Skill 总预算；压缩重复说明，保留 100,000 bytes 原门槛，
各文件/入口/属性参考预算不变，保留完整图案契约、迁移和自包含示例。
最终 primary 总量为 99,952 bytes；Skill entry 3,098、presets 13,696、upgrading 4,175 bytes，
21 项 Skill checks / 102 assertions 通过，没有把内容移出预算范围。

CSS 观察值使用 Bun 1.4.2、当前 Core/Standard/Official 构建、`preflight: false`、无 CSS layers；
输入分别为空、graph-paper 一个名称、12 个名称。gzip 使用 `node:zlib.gzipSync` 默认参数。
这些是测量记录，不替代现有打包门槛：

| 输入 | CSS raw bytes | gzip bytes |
| --- | ---: | ---: |
| 空引用 | 0 | 20（空 gzip 容器） |
| graph-paper | 362 | 185 |
| 全部 12 项 | 3,495 | 573 |
| 完整 Official JS bundle | 79,667 | 16,307 |
| 完整 Aster 16 variants，迁移前 | 10,263 | 1,690 |
| 完整 Aster 16 variants，居中相位迁移后 | 8,793 | 1,656 |

Aster 输入取 `13df2e2fc7e5` 的真实 recipe 输出及本次迁移输出，在同一 TeaCSS 构建与默认配色
生成，raw 减少 1,470 bytes（14.32%），gzip 减少 34 bytes（2.01%）。

### 2026-10-06：T6 Aster 隔离迁移

隔离 checkout 为 `/Users/billgo/Codehub/teasim/astrosim-official-background-patterns`，
分支 `codex/official-background-patterns`，起点 `13df2e2fc7e5`。
原 Astrosim 并行 registry 工作后续已合并至 `ed7f6f46`；本任务没有覆盖其工作区。
11 项同名图案与 letter-grid→graph-paper 24px 已迁移，原颜色混合比例及 letter 变量保留；
四项本地 Pattern 和 20 项 Gradient 不变，manifest/lockfile 也没有本地依赖替换。

使用 TeaCSS 本次源码构建的 `@teacss/preset-official` 0.6.6 **本地快照** tarball（37,362 bytes，含下述居中相位修订），
SHA-256 为 `3074da981c0fdcea9e3b524bd9128d25dae2184f00f057c11f93a4ed937c865f`。
该版本字段只是打包时的工作区版本，不能据此宣称已发布 0.6.6 包含图案。
Pattern/Gradient focused tests 33 pass / 570 assertions，构建后的 registry focused tests
109 pass / 803 assertions；类型检查与 Astro check 通过。
源/dist/registry 页面各 44 项 computed 对照通过；checkerboard-grid/graph-paper/letter-grid
按用户要求对照独立居中相位参考，其余 13 项保留旧基线。独立 npm/Bun 项目没有工作区源码链接，
安装本地 TeaCSS 与 Aster/Astra 包后，分别构建 dist 和 registry 页面，总 176 项对照通过。
移除 Official 图案 CSS 的反向检查明确失败，证明消费门槛检测缺失图案。
新相位完整消费者检查阶段通过：4,993 tests / 195,744 assertions / 0 failures，
源码、本地 dist/registry 和独立 npm/Bun 页面共 308 项 computed 对照通过。
执行原 check→build→typecheck→audit→docs:bundle→test 阶段；两个 frozen install 后
只恢复同一 SHA 的 Official 本地快照，manifest/lock 未改。
这证明隔离快照接入，不能称为针对已发布 0.6.6 的 `bun run verify`；真实发布包门槛留在 T7。

T6 验收时 T7 尚未完成：已发布 TeaCSS 0.6.6 不包含图案，必须通过独立发布流程提供实际新包，
再同步稳定 Astrosim 的精确版本、模板、peers、验收版本与 lockfile，完成真实发布消费。
当时规格维持 accepted，计划维持 in-progress；后续真实发布结果见下节。


### 2026-10-06：用户追加的展示与相位修订

Logo 缩为 112px 宽、最多 24px 高；保留原生明暗图片，版本来自根 package.json，
显示为 v0.6.6，按追加要求放在 Logo 右侧并垂直居中，没有手写版本副本或新增依赖。
开发服务已重启；开发/静态页面均确认
Logo 和版本标签，独立浏览器实测明暗切换、Tab 焦点及 320px 侧栏无溢出。

用户要求 graph-paper 及其他有外沿整条线的图案避开外框：两种正交网格的 1px 线移到
瓦片 50% 起，line-grid 的横线移到 24px 周期的 12–13px。
144 份生成结果先出现 36 项相位期望失败，实现后专项 166 pass / 907 assertions。
新相位 Official 三引擎均 48 routes / 12,129 assertions，仍有 576 组零差值绘制对照；
额外 144 组边缘样本确认原边框、相邻留白及准确 1px 笔画，含 graph-paper 20/24px。
WebKit 黑色通道出现 1 级舍入，沿用既有像素对照的 2 级通道容差；采样位置和线宽判定未放宽。
开发和静态 preview 的 light/dark × 320/768/1280px 共 12 场景均生成全部图案且无横向溢出。
追加修订后的全量验证发现两项 directives/CSS-entry 断言仍期望旧线条相位；
已改为完整新渐变期望，保留尺寸、角色依赖和选择器检查，重新执行 focused/full 门槛。
Aster 三项网格采用同一新相位；旧基线未修改，未加位置补偿，其他 13 项 Pattern 及 20 项 Gradient 不变。


### 2026-10-06：TeaCSS 0.6.7 实际发布

用户授权发布 0.6.7 并完成 T7。版本准备经 [PR #844](https://github.com/teacss/teacss-ts/pull/844)
合并，发布固定在 `386f5813c658c7aec06cd331ce56ac0c06783cab`；23 个 versioned manifests、
22 条 Bun workspace 版本、当前恢复 runbook 与 Skill 均一致，历史快照和版本测试 fixture 保留。
提交前与发布流程内分别运行完整 `bun run verify`，均为 11,901 pass / 32,129 assertions / 0 failures。
`bun run release` 原样执行 frozen install、构建/打包门槛及完整三引擎浏览器检查，退出 0。
Official 每引擎 48 routes / 12,129 assertions，包括全部 12 图案的真实绘制与强制配色恢复。

20 个公共 npm 包均已发布 0.6.7，版本、latest 标签及 registry SHA-512 与保存的 tarball 完全一致。
VSCE 成功上传 `yiqilaitech.teacss` 0.6.7，Marketplace 公共 gallery API 确认最新版本为 0.6.7。
初次普通查询受 300 秒旧 CDN 缓存影响；未重发、重打包或覆盖版本，刷新后的真实 npm 安装通过。
独立 npm 项目安装正式 `teacss` 与 `@teacss/classes` 0.6.7，按文档 CLI 命令生成
24px 图案与主墨色 CSS，并验证 `cn`/`recipe` 覆盖。发布 tag `v0.6.7` 指向同一固定 commit。

不可变发布记录在 `.cache/releases/0.6.7-386f5813c658-XZuVsk/release.json`，包含 20 个 tarball、
VSIX、lock 与通用 browser report 的完整性；另保存 Official 三引擎报告、npm/Marketplace
验证结果和发布日志。完整副本归档到 `/Users/billgo/Codehub/teacss/releases/0.6.7-386f5813c658-XZuVsk`，
防止工作区 cache 清理遗失证据。此目录为实际上传文件，不是恢复时重新构建的替代包。

`docs:build` 成功并重启开发服务。开发和静态站点实际确认 `TeaCSS v0.6.7` Logo 标签，
版本位于 Logo 右侧、flex 中央对齐、间距 8px；320px 打开导航与 1280px 页面均无横向溢出，
四根目录默认展开，静态 preview 生成全部 12 图案。Aster 的真实消费与 Git 交付在 T7 记录中另行判定。


### 2026-10-06：T7 真实发布包消费与 Aster 交付完成

Astrosim 在稳定主线 `91081e2923c18d48f7f2f2e7171a85652c3a4188` 上整合迁移，
保留并行 registry、许可证及 0.4.0 发布记录。源提交
`af95234c369ca877498af803c091f08063c43443` 经
[Astrosim PR #6](https://github.com/teasim/astrosim/pull/6) 合并，实际 master 合并 commit 为
`0f829a5ecb956fc4bc856b92471b58a2c5ca72de`，已推送 origin/master。
精确依赖、peers、CLI 模板、accept 固定版本、示例、README、生成 Skill 与 lockfile 已同步。
13 个实际 TeaCSS 依赖均来自 registry 的 0.6.7，下载 URL 和 SHA-512 与 TeaCSS 原发布记录一致，
没有源码链接、本地 TeaCSS 快照或依赖覆盖。

最终同一提交树的 `bun run verify` 退出 0：4,995 pass / 195,758 assertions / 0 failures（322 files）。
`bun run accept -- --keep` 完整通过，覆盖实际打包导出、共享 Classes、recipe/类型、Node CLI
新建与已有项目、Astra-only、明暗两标签页、Shiki、源码缺失及恢复、路由/搜索、Cloudflare Pages、
Garfish 和 production-only 消费。独立 npm 与 Bun 项目各验收全部 32 个 registry families，
包含全部 16 项 Pattern 及 6 个覆盖场景的 light/dark computed 样式。
源、dist、registry、npm-dist、npm-registry、Bun-dist、Bun-registry 七路径各 44 项，
共 308 项 computed 对照通过；缺失 Official 图案的反向检查明确失败。
`SMOKE_SCOPE=components SMOKE_STORIES=all bun run smoke` 为 113/113 stories，
Pattern story 实测 25 slots / 2 scripts，无页面错误或错误 MIME。

两处验收修正保留了原门槛：新增页面通过 Astro 适配器注入 CSS，移除重复的显式入口导入；
producer 测试保留历史 0.6.6 fixture，使更新到 0.6.7 仍实际覆盖 metadata 刷新。
固定 16 variants、同一 TeaCSS 0.6.7 工具链、无 preflight/layers 的 CSS 复测为
10,263 → 8,793 raw bytes、1,690 → 1,656 gzip bytes，与 T6 测量一致。

T7 证据归档在
`/Users/billgo/Codehub/teasim/releases/background-pattern-consumer-0.6.7-af95234c369c`，
包含验证/accept/smoke 日志、七路径报告、TeaCSS provenance、锁文件摘要和本地消费者包。
源补丁 SHA-256 为 `698211f0e26c79cadad5bf27d520ad0bdf269197416319f777e3182b54a2f389`，
Bun lock SHA-256 为 `856cf254cc995107150a29adc0708cc49069adcddc76d514370c362e88f484a4`。
归档中的三个 Teasim 0.4.0 tarball 是本次源码构建的未发布候选，不能等同已发布 npm 0.4.0。
本次授权发布 TeaCSS；Aster 源码迁移与真实 TeaCSS 消费验收已完成，新的 Teasim npm 发布仍按其独立流程处理。
