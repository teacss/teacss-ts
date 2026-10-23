---
source: user-request-2026-10-08
status: done
priority: P1
target-version: 0.7.0
release: published-0.7.0
---

# Standard Alignment：唯一缩写语法与 0.7.0 迁移

来源：2026-10-08 用户在本任务中确认九个 Alignment 缩写，并明确要求
「提供了缩写就不保留全写，TeaCSS 只有一种写法」；随后要求完整 spec，
完成后升级到 `0.7.0`，暂不发布，以便继续调整其他部分。

`accepted` 表示上述需求已确认，不表示代码已实现。编写时仓库基线为
`6ae54635`，根版本为 `0.6.9`；当前行为见 [v0 契约](../proposals/v00-teacss.md)。
本次文档交付先记录规格；**“完成后升版”指迁移实现并通过针对性检查后统一升至
0.7.0，再以该版本完成本地消费与最终验收；不在仅提交 spec 时提前升版或宣称迁移完成。**

## 1. 目标与范围

将 Standard alignments 的九个公共 utility 前缀统一为三字母缩写，减少布局代码长度，
每个属性只注册一种写法。缩写是正式名称，不是别名、shortcut 或可选兼容模式。

范围包括 Standard 规则、Classes 合并、Official 内部消费、工具链与编辑器元数据、
全部受影响示例和 Storybook 页面、生成数据、测试、文档、发布 Skill、配套消费端迁移，
以及实现完成后的工作区版本同步。

本规格不调整 Alignment 的值域、CSS 语义、逻辑轴、默认布局或浏览器能力，
也不扩展为其他 Standard 分类的缩写改造。后续新增的 0.7.0 需求另写规格或明确修订本规格；
本项完成不表示 0.7.0 的最终发布范围已经冻结。

## 2. 唯一命名契约

组合规律为 `ju / al / pl` 加 `c / i / s`，分别对应
justify / align / place 与 content / items / self。

| 移除的 utility 前缀 | 唯一新前缀 | 生成的 CSS 属性 |
| --- | --- | --- |
| `justify-content` | `juc` | `justify-content` |
| `justify-items` | `jui` | `justify-items` |
| `justify-self` | `jus` | `justify-self` |
| `align-content` | `alc` | `align-content` |
| `align-items` | `ali` | `align-items` |
| `align-self` | `als` | `align-self` |
| `place-content` | `plc` | `place-content` |
| `place-items` | `pli` | `place-items` |
| `place-self` | `pls` | `place-self` |

九项必须一起切换。旧前缀直接从 Standard matcher、补全和可用词汇元数据移除，
不设置弃用期、开关、备用分支、自动归一化或运行时旧名转译。
现有已拒绝的中间缩写也不恢复；不同时增加第二组简写。

以下是目标版本的唯一 utility 写法：

```html
<div class="d:flex juc:space-between ali:center">...</div>
<div class="d:grid pli:center">...</div>
<div class="als:start@md">...</div>
```

“只有一种写法”约束内置的属性前缀，不取消现有的字面值、任意值、变量或条件表达能力。
普通手写 CSS、React `style` 对象以及第三方 CSS 不受这次 utility 命名迁移限制。

## 3. 解析、值与 CSS 输出

### 3.1 沿用既有语法

继续使用 `(property:value)[!](@condition)*`。九个缩写都需要冒号和值；
裸 `ali` 不成为 Standard shortcut。重要性、条件顺序、分组、变量与任意值语法沿用 Core。

下列形式分别覆盖常用值、既有值映射、变量、任意值和条件：

```txt
juc:space-between
ali:safe-center
ali:last
als:$alignment
plc:[center_space-between]
ali:center!@hover@md
{juc:center;ali:center}@hover
```

这些例子的值必须由原对应属性的解析器处理。`ali:last` 保留原有的 `last baseline`
映射；不能借“值使用 CSS 拼写”删除已经支持的值。也不能把九个属性合并成共同值集，
导致原本不合法的值在其他前缀下变为合法。例如 `juc:baseline`、`juc:between`
继续不匹配。任意值、变量回退、全局关键字的合法与拒绝边界均保持原样。

### 3.2 仅改变类名，不改变 CSS 属性

```txt
ali:center  →  .ali\:center{align-items:center;}
juc:space-between  →  .juc\:space-between{justify-content:space-between;}
plc:[center_space-between]  →  place-content:center space-between;
```

对相同有效输入，替换前后的声明、条件、important、层归属和 specificity 等价；
选择器采用新类名。保留现有规则优先级与生成顺序语义，不能因词根变短改变冲突时的效果。
特别保留 place 声明在相应 align / justify 单属性声明之前的既有级联顺序，
并覆盖命名值、任意值、变量、全局值、important 与条件形式，不能只验证 `cn` 的字符串结果。
不要把 CSS 声明写成 `ali:center`，也不要把 CSS 属性、CSSOM 访问、computed-style 读数、
W3C 链接或原生 style 对象键当成旧 utility 一并替换。

`makeGlobalRules` 默认用前缀作为输出属性，实施时必须显式绑定正确的 CSS property；
动态值规则同样使用完整 CSS 属性。现有以 CSS 属性命名的常量与公共 TypeScript 导出
（如 `alignItemsValues`）继续表达其原有含义，本规格不引入导出重命名。

### 3.3 旧名与错误输入

在仅加载内置 Standard 的生成器中，九个旧前缀的普通值、全局值、任意值、变量、important
和条件形式均不得生成 utility CSS，也不得进入 matched 结果。既有无效值和非法语法
沿用现有拒绝行为，不通过转译旧名使其变为有效输入。
全局值的移除包含 `inherit`、`initial`、`unset`、`revert`、`revert-layer` 五项，
不能遗漏独立静态注册路径。

诊断继续遵循项目的 known / near-known / unrelated 分类及 `unmatched` 配置。
不为这次改名偷偷引入“任意未知类都报错”的新策略，也不承诺所有旧名称都会自动收到迁移诊断。
受控源码由迁移清单和旧 token 审计发现遗漏，升级说明提供明确映射。

## 4. Classes 合并契约

九个新前缀必须进入 Standard 的固定冲突策略。直接属性仍对应原有 CSS atom，
三个 place 前缀继续同时覆盖两项：

| 前缀 | CSS atoms |
| --- | --- |
| `plc` | `align-content`、`justify-content` |
| `pli` | `align-items`、`justify-items` |
| `pls` | `align-self`、`justify-self` |

六个单属性前缀分别绑定上表中的相应完整 CSS atom。
不能将旧策略的键机械改短后继续让 `sameAtom` 推断为 `ali`、`juc` 等不同 atom，
否则会破坏 place 与单属性的覆盖关系。生成的 Classes 策略必须从修改后的源策略重建。

以下是必须保留的行为，content / items / self 三组均需有直接断言：

```ts
cn("ali:center", "ali:start") === "ali:start";
cn("plc:center", "alc:start") === "plc:center alc:start";
cn("alc:start", "plc:center") === "plc:center";
cn("juc:start", "plc:center") === "plc:center";
cn("pli:center", "ali:start") === "pli:center ali:start";
cn("ali:start", "pli:center") === "pli:center";
cn("als:start", "pls:center") === "pls:center";
cn("plc:center!", "alc:start") === "plc:center!";
cn("plc:center@hover", "alc:start") === "plc:center@hover alc:start";
cn("plc:center@hover", "alc:start@hover") === "plc:center@hover alc:start@hover";
```

同时验证相反的单属性方向、相反重要性、不同条件及 `recipe` 的默认值 / variant /
调用方覆盖。保留互不覆盖的轴，不能把全部九项归为一个互斥组。

`cn` 不是 CSS 校验器。移除旧前缀的内置识别后，旧字符串按既有未知声明策略处理：
同前缀、同条件域仍按重要性和出现顺序合并；不增加迁移专用改写 / 删除，
不借兼容冲突组参与新旧前缀之间的 Alignment 覆盖。例如以下是未知声明边界测试，
不是支持旧 utility 的示例：

```ts
cn("align-items:center", "align-items:start") === "align-items:start";
cn("align-items:center", "ali:start") === "align-items:center ali:start";
```

因此 `cn` 输出中仍可能出现调用方传入的旧字符串；是否匹配 CSS 要由生成器验收。

历史 merge 基线与哈希保留其原版本含义。需要与新实现比较时，使用仅用于测试的
九项迁移映射解释预期差异；不能刷新历史基线来掩盖覆盖语义回归，也不能把测试映射带入运行时。

## 5. 迁移边界与文件责任

实施前在当前 HEAD 上形成实际受影响文件清单，按字符串用途分类处理。
迁移 utility 输入、正向示例和可接受词根；保留规范 CSS 属性与历史证据的语义。
当前规范中的旧 utility 用法仅保留在简明升级映射和明确的拒绝测试里。

| 所属范围 | 必须处理的内容与主要入口 |
| --- | --- |
| Standard | `packages-presets/preset-standard/src/rules/alignments.ts`、对应直接规则测试、`src/merge-policy.ts` 及其测试；检查静态匹配与动态值两条路径 |
| Classes | `packages-engine/classes/src/generated/` 的策略和 manifest、`cn` / `recipe` 测试；由 `gen:merge` 重建，移除旧前缀注册 |
| Official | `packages-presets/preset-official/src/` 的 commons、components 及测试中展开到 Standard 的 utility；Official 自身公共结构类名保持原样 |
| 配置与扫描 | Core、directives、runtime、CLI 和各 adapter 的调用点、`@apply`、safelist、shortcut、分组和扫描样例；不在 Core 添加 Alignment 专用语法分支 |
| 编辑器与工具 | autocomplete、language-service、language-server、VS Code、inspector 的分类 / 补全 / CSS 展示及测试；新前缀来自词汇源，旧前缀不再作为受支持候选 |
| Storybook 元数据 | `stories/standard/_vocab/categories.ts` 及生成表；CSS property/page key 与新 token prefix 分离；同步 learning choices、规则分片、候选、覆盖清单 |
| Storybook 示例与外壳 | `stories/` 全目录、`.storybook/`、`packages-integrations/storybooks/src/` 中的实际类名；包含非 Alignment 页面和 `specimen-code.ts` 的 utility 分类正则 |
| W3C 对照 | `stories/concepts/w3cPropertyCoverage.data.ts` 的语法示例及“与 W3C 同名”说明改为新前缀事实；标准属性、链接和 direct-rule 分类保留，不标为 alias |
| 文档与 Skill | README、相关包 README、使用指南、当前示例和 `skills/teacss/`；生成属性参考与索引、独立升级说明、补全和语法源保持一致 |
| 集成消费样例 | `examples/`、基准、浏览器 fixture、构建 / 打包 / 发布脚本中的源码样例与当前期望输出 |
| 配套仓库 | 按 [AGENTS](../../AGENTS.md) 清点受维护的 Astrosim / Teasim 消费端；记录实际仓库位置与 HEAD、直接类名、recipe、模板、生成资料、文档及测试，再完成对应迁移 |

配套仓库使用本地构建的 0.7.0 包或既有本地消费验证方式；不能为了安装尚未发布的
版本先执行发布。仓库不可用或未验证时，交付记录必须写明缺口，不宣称跨仓迁移完成。
未知的第三方应用不作“已全部迁移”的承诺，通过发布 Skill 的自包含升级指南提供迁移路径。

## 6. Storybook 与编辑体验

### 6.1 导航与词汇各自表达正确含义

继续使用现有 `standard/alignments` 下九个 CSS 属性页面、CSF 导出和 story ID；
例如 `standard-alignments--align-items` 仍指向同一个最小导航叶子。
每页用 `ali → align-items` 这样的说明展示“唯一类名前缀 → CSS 属性”，
不为缩写新增平行叶子，不将旧全写呈现为另一种可输入语法。

词汇表的 `property`、页面名称、章节锚点、CSS 说明和 W3C 链接保留完整属性名。
`prefixes`、class token、前缀能力元数据、Usage code、参考值按钮、复制内容和可应用示例
统一使用新前缀。展示全名作为 CSS 说明不属于语法兼容。

### 6.2 示例和学习状态

- 检查按 `${property}:` 拼装类名或标签的路径，改用明确的新前缀来源；
  特别覆盖 `AlignmentsDemo.tsx` 和通用 learning 定义。
- Args、Controls、场景参数和分享 URL 中与前缀无关的值保留原语义。
  若某参数直接保存完整 token，则更新其候选；过期值依现有非法参数恢复规则处理，
  不增加旧 token 转译。URL 中保留 CSS 属性型 story ID 不算兼容别名。
- Try it、More examples、Token reference、生成 CSS、computed-style 测量及 Copy
  必须对应同一有效新 token。测量继续读取完整 CSS 属性。
- 保留代码默认收起、显式展开、页签状态、Reset 和 Share 行为。
  检查 code serializer 的布局剥离逻辑仍识别新前缀，避免迁移后漏掉消费代码或暴露多余外壳。

编辑器输入新前缀时，补全展示新 utility 及对应完整 CSS 属性说明；hover / inspection
返回真实 CSS。完整旧前缀不作为 Standard 可用补全项；正常 CSS 编辑中的完整属性名不受影响。

## 7. 0.7.0 与发布暂停

1. 这次变更按破坏性命名迁移记录，目标为 `0.7.0`，不挤入 0.6.x 补丁版本。
2. 实现与源码迁移完成、针对性检查通过后，依 [版本流程](../guides/maintaining.md#releases)
   将根和所有已有版本字段的工作区 manifest 同步为 `0.7.0`，包含 npm 包与 VS Code
   扩展；按需更新锁文件、同版本消费校验和版本显示。保留内部 `workspace:*` 关系，
   不顺带升级无关依赖或改动版本流程。随后构建该版本的本地候选包，完成配套消费验收
   和最终 `verify`；以最终 0.7.0 源码 / 产物通过验收作为完成条件。
3. 版本号是待发布的开发版本。用户可能继续增加调整，迁移完成、提交 master、推送源码
   或 spec 标记 done 都不构成发布授权。版本升到 0.7.0 后继续标注 **未发布**。
4. 本次及随后按本 spec 实施时，不执行 npm / Bun publish、Marketplace 上传、
   非 dry-run 的 release 命令，不创建表示已发布的 tag / GitHub Release，不修改远端 dist-tag。
   本地构建、打包与测试允许；dry-run 不是本规格完成的必要条件。
5. [v0 契约](../proposals/v00-teacss.md) 的已发布版本保持事实准确。发布前，
   新行为、完成状态和验证证据记录在本 spec / 实施记录；更新到源码中的使用文档和 Skill
   必须注明 0.7.0 要求及尚未发布状态，不指引用户从注册表安装不存在的版本。
6. 待用户另行明确要求发布时，再复核整个 0.7.0 的最终范围并按当时完整发布流程执行。

## 8. 实施顺序

| 步骤 | 可审查交付 | 验证出口 |
| --- | --- | --- |
| 1. 清点与基线 | 区分 utility、CSS property、页面 ID、历史 fixture；记录 TeaCSS 和配套仓库实际 HEAD | 九项映射及所有生成源、消费范围有明确归属 |
| 2. 规则与合并 | 九个 matcher、显式 CSS property、atom 映射、直接生成与合并断言 | 新名正确、旧名不匹配、place 双属性关系及条件 / important 不回归 |
| 3. 消费与工具 | Official、工具链、所有当前源码示例、配套消费端、补全与生成数据同步迁移 | 现有集成 / 编辑器 / 打包和生成检查通过，无遗漏的受支持旧前缀 |
| 4. Storybook 与文档 | 保留导航标识，页面和全部外壳改用新 token；升级指南和自包含 Skill 完成 | 新类名的真实效果、复制与参考一致；旧 URL 正常打开 |
| 5. 升版与最终验收 | 针对性检查通过后统一为 0.7.0，构建本地候选包，再做跨包 / 配套消费验收，标注未发布 | 完成下表全部适用项，最终 `bun run verify` 通过 |
| 6. 源码交付 | 检查差异、提交、按仓库规则推送 master；记录证据与剩余 0.7.0 范围 | 版本与源码一致，未执行任何发布动作 |

生成文件从各自源重建，沿用 `gen:merge`、`gen:vocab`、`gen:syntax`、`gen:skill`、
`gen:learning`、`gen:storybook-icons`、`gen:storybook-coverage`，最后执行 `check:generated`。
按依赖顺序运行已有命令，不手改生成物来满足检查，不新建另一套词汇或合并生成体系。

## 9. 验收矩阵

以下用例是需求验收，不表示当前已通过。规则测试遵循仓库要求，使用直接
`assertRule`、`assertMerge` 或 `assertMatched` 断言，不用实现本身计算期望结果。

| ID | 场景 | 必须观察到的结果 |
| --- | --- | --- |
| A01 | 九个新前缀逐一生成普通值 | 匹配且输出各自完整 CSS 属性；selector 为新类名，没有错误的短名 CSS 声明 |
| A02 | 九个旧前缀的普通值、全局值、任意值、变量、条件与 important | Standard 不匹配、不生成对应 utility CSS；补全 / 注册词汇无旧前缀；中间旧缩写仍被拒绝 |
| A03 | 各属性当前枚举值、全局值、变量、任意值与既有非法值 | 相对 0.6.9 仅前缀变化，值域与映射一致；例如 safe-center / last 的映射和 baseline 的属性差异保留 |
| A04 | suffix conditions、important、分组、`@apply`、shortcut 与 safelist | 与原语法机制一致，条件 / 层 / specificity 正确；无 Alignment 专用 parser 或旧名回退 |
| A05 | 三组 place 与对应单属性，顺序、重要性及条件组合 | 第 4 节的覆盖关系成立；`cn` / `recipe` 只合并应该覆盖的部分，未知旧类不被转译或校验性删除 |
| A06 | Official、CLI / adapter 构建、打包与消费样例 | 内部生成 CSS 和实际布局语义保留，全部当前 utility 调用改为新前缀，本地消费不依赖未发布的注册表版本 |
| A07 | autocomplete / language-service / VS Code / inspector | 新前缀可补全、hover / inspection 为完整 CSS；旧前缀不被宣布受支持；正常 CSS 属性编辑有效 |
| A08 | 词汇、语法、合并、Skill、learning 生成物与旧 token 扫描 | `check:generated` 通过；旧 token 只在明确升级 / 拒绝语境或冻结历史证据中出现，未作运行时输入登记 |
| A09 | 九个既有 Alignment 页面及其他受影响 Storybook 页面 | 导航基线不变；DOM 类名、示例标签、Usage code、Copy、参考值与实际 CSS 一致；属性说明 / 测量继续用完整 CSS 名 |
| A10 | 在 flex / grid 中检查对齐与分布，含 RTL、竖排及可观察的条件状态 | Chromium、Firefox、WebKit 中的代表性 computed style 与几何等价；保留浏览器原有能力限制，不以类名存在证明效果 |
| A11 | 配套 Astrosim / Teasim 当前调用点与本地 TeaCSS 0.7.0 消费 | 清单有真实仓库 / HEAD、迁移及检查结果；缺失仓库或验证时明确标记未完成，不能声称跨仓完成 |
| A12 | 升版、最终检查与源码交付 | 已有版本字段统一为 0.7.0，锁文件 / 打包一致；完整 verify 通过；记录提交；未发布 npm / Marketplace / Release 或发布 tag |

优先复用 `alignments.test.ts`、merge-policy / Classes 测试、
`packages-presets/preset-standard/tests/rule-cascade.test.ts`、`tests/rules-browser.ts`、
`scripts/preset-autocomplete.test.mjs`、`scripts/vocab-merge-audit.test.mjs`、
`scripts/gen-vocab.test.mjs`、语言服务测试及既有浏览器 fixture。
文档执行链接与索引检查，Skill 执行自包含检查。
Storybook 构建与开发 / 静态检查按 [gallery guide](../guides/storybook-gallery.md) 执行；
共享 Storybook 外壳的类名也会迁移，不能只检查九页截图。

`docs:build` 与最终 `verify` 按 [maintaining](../guides/maintaining.md) 顺序运行，
避免构建产物互相覆盖。浏览器证据与最终源码哈希对应，旧 acceptance 不能原样沿用。
不为本次前缀更名凭空设定性能预算；保持现有打包预算、测试与审计门槛。

## 10. 完成状态与开放事项

- 当前状态（2026-10-08）：TeaCSS 侧已实施并于 `f139b50b` 发布 0.7.0（npm 20 个包与 Marketplace）。
  配套 astro（`7043c872`）与 react（`4c78fe2`）已基于已发布包完成升级并通过各自检查，A11 完成；
  website 由用户自行处理，不计入 A11。执行与证据见[实施计划](https://github.com/teacss/teacss-ts/blob/6480c88e5269eeeabd91368c4b233d87010f5bbb/docs/plans/standard-alignment-shorthands.md)。
- 实施记录应包括修改范围、生成检查、浏览器与消费验证、版本同步结果、最终提交，
  以及明确的未发布状态。全部验收完成后才将本 spec 标为 `done`。
- 九项名称、单一语法、直接移除旧名、0.7.0 目标及暂停发布均已明确，无需重复确认。
- 其他 0.7.0 调整的具体内容和最终发布时间尚未确定，不影响本项规格成立。
  配套仓库位置和实施时的 HEAD 由清点步骤确认，不在本 spec 中虚构路径或完成证据。
