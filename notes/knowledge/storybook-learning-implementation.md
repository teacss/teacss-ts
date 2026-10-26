# Storybook 页内学习实施与验收

2026-10-23 在 TeaCSS 品牌文案清理后重新验收：开发版与静态版均通过 Chromium、Firefox、
WebKit 检查，每个环境 / 引擎组合覆盖 544 个叶子、829 个场景及 10 项共享交互。
上下文、栏目、视觉细节、导航与独立间距消费示例检查通过；Chrome 原生 200% 缩放检查了
padding 和 field 的换行、宽度、交互与键盘焦点，完成后恢复 100%。当前覆盖清单的
544 个叶子均为 verified，证据绑定源码哈希
`a147855fa4e7727141a2174cd9844e4b88492106e4612caf97dea229585c10f2`。
[上一轮验收快照](https://github.com/teacss/teacss-ts/blob/6bd9ea8ea0f1a114adfcce721c82fd7a1df0890e/.storybook/acceptance.json)
保留原始出处；`historicalEvidence` 中的旧性能与缩放记录不用于接受当前源码。

本文保留首次实施与后续 Try it 完善的历史记录。下文的版本、页面数量、测试数量和性能测量
均属于当次交付；当前验收状态以 [acceptance.json](../../.storybook/acceptance.json) 和
[coverage.generated.json](../../.storybook/coverage.generated.json) 为准。

首次实施对应 [v03 提案](../proposals/v03-storybook-in-page-learning.md)及
[v03.1–v03.5 specs](../specs/index.md)，当时使用 Storybook 10.6.1，保持 TeaCSS 0.6.8 的公共契约。

## 交付内容

侧边栏仍为 Concepts、Standard、Official、Icons；全部 541 个原有叶子的 ID、type、title、name
与提交 `2be12ba3` 的新鲜索引一致。场景与参数放在页内，`padding` 仍是最小导航颗粒度；没有新增 Docs 或场景叶子。

Standard 先展示 Try it，再呈现可复制的使用代码、真实生成 CSS、原有示例、概览与延迟展开的完整参考。
页内控件、原生 Controls、Code 使用同一份规范化 Args；分享恢复有限合法状态，Reset 恢复页面默认并保留 globals。
参考选择保持详情，即使搜索筛掉所选项；只有明确支持的候选提供 Apply to example。
逻辑边固定为 s/e/u/n，padding / margin 实测；flex、condition、responsive、animation-duration 具有各自的真实上下文。

其余 Standard 页面按属性上下文适配，保留完整原有参考。生成器验证 1661 个有限候选，规则分为 37 个分类资源。
Concepts 保留指南，Classes 提供双向参数；palette 的复制状态跟随实际 Clipboard promise。
Official 保留 70 个叶子与完整变体，273 个页内场景复用真实 specimen。Icons 保留五集合及 5765 个可见名称和 alias，
所选图标使用实际 Core / preset 生成的 CSS，资源分为 92 个按需请求的分片；加载失败可重试。

## 证据入口与复现

持久证据在 [acceptance.json](../../.storybook/acceptance.json)，完整逐叶子清单在
[coverage.generated.json](../../.storybook/coverage.generated.json)。证据记录 source SHA-256；
相关源码变化会使清单回退为 adapted，不能沿用旧结果宣称 verified。
基线存于 [navigation-baseline.json](../../.storybook/navigation-baseline.json)。

开发环境使用 `http://localhost:3110`；静态构建使用 `http://localhost:3111`；未终止用户已有的 3000 / 3002 服务。
三引擎分别逐一打开全部 541 个叶子与 752 个场景，并执行七组共享深度交互检查。
另有导航 UI、上下文与其他栏目的专用检查；它们验证实际 computed style、尺寸、Animation timing、原生状态及最小消费文档。

以下命令保留原始验收记录。当前验收流程见[图库指南](../guides/storybook-gallery.md#in-page-integration-gate)，finalizer 需要本轮开始时间和原生缩放凭据路径。

```sh
bun run docs:build
bun run check:storybook-browser http://localhost:3110
bun run check:storybook-browser http://localhost:3111
node scripts/check-storybook-navigation-ui.mjs http://localhost:3110
node scripts/check-storybook-navigation-ui.mjs http://localhost:3111
bun run scripts/check-storybook-contextual.mjs http://localhost:3110 dev chromium,firefox,webkit
bun run scripts/check-storybook-contextual.mjs http://localhost:3111 static chromium,firefox,webkit
node scripts/check-storybook-sections.mjs http://localhost:3110 .cache/browser-checks/sections-dev.json
node scripts/check-storybook-sections.mjs http://localhost:3111 .cache/browser-checks/sections-static.json
node scripts/check-storybook-polish.mjs http://localhost:3110
node scripts/check-storybook-polish.mjs http://localhost:3111
bun run scripts/check-storybook-spacing-consumers.mjs
node scripts/finalize-storybook-evidence.mjs
bun run gen:storybook-coverage
bun run check:generated
bun run verify
```

脚本需要服务器与仓库锁定的 Playwright 浏览器，缺失或断言失败均退出失败。
静态构建与 verify 顺序执行；普通 verify 不隐式下载或启动浏览器。
CLI 的具体参数以脚本文件为准。临时完整报告在 `.cache/browser-checks/`，汇总后持久化到 acceptance.json。

| 规格验收 | 证据 |
| --- | --- |
| F01–F08 | 导航基线、共享深度检查、原生 Controls / Code、SSR 测试、生成检查与 padding 消费文档 |
| P01–P08 | padding / margin 场景、逻辑边实测、持久参考详情、Apply、分享 / Reset、延迟参考与真实 CSS 审计 |
| CTX-01–CTX-10 | contextual 开发 / 静态各三引擎，371 次断言；包含条件归属、语言、断点、容器、动画及五个最小消费文档 |
| SEC-01–SEC-11 | sections 开发 / 静态各三引擎，各 201 次断言；覆盖 Classes、palette、btn 九场景、五集合及 CSS / Clipboard 失败重试 |
| I01–I10 | 完整清单、导航 UI、所有上述报告、性能记录、维护文档、构建、verify 与 master 提交推送 |

三引擎的具体版本、断言、参数与支持分支见 acceptance.json。浏览器未实现的原生能力明确显示支持限制，
不能以类名存在代替效果成立。Chrome 在 macOS 通过原生 Cmd+= 达到真实 200% 缩放，AX 确认 Zoom: 200%；
检查 padding、btn、lucide 的换行、选择、代码和页面宽度后恢复 100%，并关闭测试标签。

## 性能取舍

与 `2be12ba3` 的归档源码使用相同依赖、开发模式和浏览器，独立缓存避免 manager 资源串用。
各三次全新浏览器 context；同机、顺序导航，操作系统及网络缓存未清空，不据此宣称整体提速。

| 操作中位数 | 改造前 | 改造后 |
| --- | --- | --- |
| 首个 CSS 已生效的 padding 示例 | 472.66 ms | 342.98 ms |
| font-family 长参考展开 | 92.47 ms | 79.59 ms |
| 图标首个可用预览 | 288.16 ms | 540.39 ms |
| 新图标第二次选择 | 无对应操作 | 264.09 ms |

图标首开增加约 252 ms：新页面会请求真实 CSS 分片并完成所选图标详情，旧测量只等待目录 glyph。
这是本次新增能力的具体成本，测量终点也更严格；保留按需加载、缓存成功结果和仅注入当前图标 CSS，
不通过预载全集隐藏成本。启动日志单次报告 manager / preview 就绪：改造前 523 / 343 ms，改造后 421 / 188 ms；
这是服务就绪时间，与首个可用页面不同，不作为稳定提速结论。全部原始样本保留于持久证据。

## 验证与交付

`docs:build`、导航 / 结构 / 学习 / 生成审计、开发 / 静态三引擎检查与 `bun run verify` 全部通过。
最终 verify 包含 11,945 个测试、37,753 次断言，0 失败；lint、类型、构建、打包与示例检查同时通过。
共享深度检查在最终代码高度测量修复后再次通过，覆盖初次生成样式到达后的展开代码可读高度。
本轮交付为 master 源码与 Storybook 静态产物；不执行 npm 或 Marketplace 发布。

## Try it 细节完善

根据 padding 页的浏览器批注，统一共享活动的控件、预览、结果与代码层级：
Reset / Share 移至标题操作区；参数保留清晰标签和原生选择语义；预览直接显示当前类名。
padding 使用斜纹区分间距与内容，baseline 保持相同 border-box 宽度；结果仅显示当前
物理 / 逻辑规则相关的实测属性，s/e/u/n 映射保持原契约。

代码区域合并为带 Copy 的单一工具栏，提供明确选中态、箭头 / Home / End 操作和真实
tabpanel；代码内容默认收起，由工具栏 View code / Hide code 展开与收起；切换页签保留
展开状态，收起时仍可 Copy。长属性分行、代码软换行与局部滚动保留完整消费内容。分享失败提供可全选的
只读链接，成功只在 Clipboard promise 完成后显示。

`check-storybook-polish.mjs` 在开发 / 静态三引擎中验证当前类名、实测值、代码页签键盘
操作、复制失败重试、Reset、逻辑边 / RTL / writing-mode，以及五个代表页在 320 / 390px
下的深色 blue 配色布局。重复 Reset 会重新绑定测量目标；主题属性实际写入后重新测量，
避免显示重置前或切换配色前的读数。320px 下代码复制失败的恢复提示和按钮也保持可见。
全量页面、原有上下文 / 栏目检查与最小消费文档同步复测；最后的读数和工具栏修复由
专用 polish 检查在开发 / 静态各三引擎复验。开发环境 Firefox 首轮发生一次资源请求
NetworkError，完整重跑 541 页和七组共享检查通过；首次失败与重跑记录一并保留在证据中。
本轮另以 Chrome 原生 200% 检查 padding 标题、参数及模块宽度，随后恢复 100% 并关闭测试标签。
私有样式位于 `.storybook/learning.css`，没有新增导航叶子或 TeaCSS 公共规则。
