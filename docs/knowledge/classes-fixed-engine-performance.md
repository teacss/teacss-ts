# Classes：固定规则内核的性能与精简方案

状态：研究依据；落地方案已整理为
[固定规则内核 spec](../specs/v00.70-classes-fixed-engine.md)，尚未修改生产实现。
API、算法和验收细节以该 spec 为准。
依据：TeaCSS 0.6.0，提交 `2582613a`；审查日期 2026-09-25。
当前行为以 [v0 现状](../proposals/v00-teacss.md#runtime-classes) 为准，
覆盖与组合的语义限制见 [Coverage and composition](classes-coverage-principles.md)。

## 建议

**把 classes 收敛为 TeaCSS 固定语义的运行时：内置编译好的 Standard / Icons
合并规则，取消任意外部 merger hooks，以小型专用逻辑处理复合属性。**
同时给重复字符串参数增加短路径，让 recipe 复用已解析的原始片段。

这有三个独立收益来源：

1. 重复调用直接复用结果，省掉输入归一化、拼接和合并。
2. 未命中结果缓存时，用数字规则和固定判定减少解析、分配及两两比较。
3. 删除通用扩展协议、动态组合及其校验代码，减少维护和发布体积。

不能把“删除插件”单独视为大幅提速的保证。构造时的配置校验不会在每次调用
重复执行；缓存命中、冷合并、首次初始化和包体积必须分别测量。

第一阶段保留当前内置合并结果。联合覆盖、条件等价化等语义改进另行讨论，
避免用减少功能或改变输出换取不等价的性能数字。

## 从 shadcn-ui/cn 借鉴什么

参考版本为 `cn` 0.4.0，提交
[`ee3ac80f`](https://github.com/shadcn-ui/cn/tree/ee3ac80f786a28b3cd4a8d2ed61bce2df4176f59)。
下述事实来自该版本源码；上游的速度宣传不是 TeaCSS 的测量结果。

| 机制 | 对 TeaCSS 的启发 | 限制 |
| --- | --- | --- |
| 默认入口直接绑定预编译表 | 默认 classes 无须动态拼装 preset hooks | 上游仍保留 `cn/config`，不能据此认定必须删除所有定制 API |
| 重复字符串参数缓存 | 在 join 和结果缓存之前返回 | 上游“30×”对应稳定多参数负载，不代表每次冷合并 |
| 整串缓存与 token 元数据缓存分开 | 整串变化但 token 重复时，仍可复用解析结果 | 必须计入容量、内存、淘汰和真正全新 token 的成本 |
| 数字组、冲突邻接表和复用的工作数组 | 少创建对象、字符串 atom、Set 和嵌套索引 | 大型 trie、预测器、通用配置编译器会增加源码 |
| 构建期裁剪规则表 | 项目很大时可进一步缩小携带的词汇 | 动态类名与下游组件传入的类名可能不可见，首版应携带完整规则 |

源码依据：[默认入口](https://github.com/shadcn-ui/cn/blob/ee3ac80f786a28b3cd4a8d2ed61bce2df4176f59/packages/cn/src/index.ts#L1)、
[配置入口](https://github.com/shadcn-ui/cn/blob/ee3ac80f786a28b3cd4a8d2ed61bce2df4176f59/packages/cn/src/config.ts#L63)、
[参数缓存](https://github.com/shadcn-ui/cn/blob/ee3ac80f786a28b3cd4a8d2ed61bce2df4176f59/packages/cn/src/engine.ts#L1210)、
[编译冲突表](https://github.com/shadcn-ui/cn/blob/ee3ac80f786a28b3cd4a8d2ed61bce2df4176f59/packages/cn/src/compiler.ts#L724)、
[构建裁剪的适用范围](https://github.com/shadcn-ui/cn/blob/ee3ac80f786a28b3cd4a8d2ed61bce2df4176f59/docs/build-setup.md#L1)。

需要特别区分体积口径：上游文档自报默认包压缩前 minified 为 26.2 KB，
低于 `clsx + tailwind-merge` 的 27.4 KB；gzip 却是 10.5 KB 对 8.6 KB。
完整移植该引擎并不保证代码和传输体积都更小。
见 [上游体积说明](https://github.com/shadcn-ui/cn/blob/ee3ac80f786a28b3cd4a8d2ed61bce2df4176f59/docs/how-it-works.md#L74)。

TeaCSS 不应照搬其全部语义：上游会规范化部分 modifier 顺序，并跳过已删除
token 的覆盖声明；TeaCSS 保留条件的原始顺序、大小写，且 pair 阶段已删除的
occurrence 仍参与后续判定。上游还把 important 分开处理；TeaCSS 允许重要的
完整覆盖删除普通 token。参见 [上游判定循环](https://github.com/shadcn-ui/cn/blob/ee3ac80f786a28b3cd4a8d2ed61bce2df4176f59/packages/cn/src/engine.ts#L935)。

## 当前成本在哪里

默认 `teacss` 已固定使用 Standard 和 Icons，却仍通过通用 `createMerger`
完成绑定。默认 1,500 项结果 LRU 在 `toClassString` 之后查询：即使命中，
仍要处理参数、读取数组/对象并拼出输入字符串，再 delete/set 更新 LRU。

未命中时，当前流程是：

```text
归一化输入 → 展开组 → 分词 → 解析 token view
→ 调用 group / resolveFamily → 构造 occurrence
→ finalizer 及结果校验 → pair 扫描或索引 → 拼出结果
```

每次调用只在本次运行内缓存 token view。动态 group 结果要重新规范化 atom，
finalizer 输入要复制或筛选，小于 16 个 token 的一般路径使用两两比较。
现有代码也有同前缀/单 atom 的线性路径和较大输入的候选索引，不能描述成
“所有输入都必然 O(n²)”。

**TeaCSS 比 Tailwind 更适合按 property 直接查表。** `property:value` 已消除
大部分词法歧义。当前 Standard 的分类与 pair 策略只读取 prefix、keyword、
importance；gradient / mask 的动态分类也来自 prefix 的形状。Icons 额外判断
值是否符合规范形状，但不查询图标是否真实存在。无需把 CSS 生成器或完整的
值合法性验证带入合并器。

依据：[输入及缓存](../../packages-engine/classes/src/merge.ts)、
[Standard 策略](../../packages-presets/preset-standard/src/merge.ts)、
[Icons 分类](../../packages-presets/preset-icons/src/merge.ts)、
[默认绑定](../../packages-integrations/teacss/src/index.ts)。

## 建议的内核结构

### 1. 固定规则，保留清晰的知识来源

规则的编写依据仍归 Standard / Icons 所有；仓库构建阶段将它们编译为引擎
直接携带的不可变数据。浏览器不加载 preset 工厂、规则生成器或通用配置编译器。
生成数据纳入一致性检查，避免再维护一份手写映射，也避免 classes 与 preset
之间出现运行时循环依赖。

每个声明 prefix 对应一个紧凑 descriptor：数字组、完整覆盖关系、复合 family
和操作类别。大量普通属性共享相同判定。gradient / mask 的有限前缀形状可
生成或以小型分类器处理；不枚举任意 CSS 值，也不要求所有 prefix 都是合法规则。

未知声明继续按 prefix 合并；裸名称继续使用独立的 keyword 身份。
非规范 icon 保持 opaque 行为。应用 shortcut 仍保留原名称，不在运行时展开为
它的 CSS 内容。`data-css-*` 与 `lang` 是 DOM 上下文，不需要新增合并 family。

### 2. 普通覆盖使用预编译关系，避免运行时集合求交

定义 `C(a, b)`：一个 a occurrence 的 footprint **单独**完整覆盖 b。
将这个有方向的关系编译成稀疏组表，合并时查询“已出现哪个组可以删除当前组”。
不要把整套 CSS 属性塞进一个 32-bit mask，也不要默认生成庞大的 N×N 稠密表。

对没有专用 pair override 的固定规则，当前 `precise` 判定可改写为：

| 当前 token | 删除条件 |
| --- | --- |
| 普通 | 任意位置存在完整覆盖它的重要 token，或更晚存在完整覆盖它的普通 token |
| 重要 | 更晚存在完整覆盖它的重要 token |

实现可先按原始条件序列收集 important 组，再反向扫描同等重要性的后续组。
即使一个 token 在 pair 阶段被判删除，也登记它的组；finalizer 已删除的 token
则绝不登记。这样判定是各个 pair 删除决定的 OR，与当前普通路径一致。
opaque 另按完整 raw 保留最后一次出现；同静态 prefix 的特殊等价也必须保留。

这是**单个组完整覆盖**的表，不是将多个窄 token 的 atom 做 union。
当前不支持联合覆盖；把 `p-x` / `p-y` 等累加后删除 `p`，还涉及物理与逻辑方向
的映射，必须在独立语义方案中证明。

目标复杂度为扫描次数乘以查询的覆盖边数；是否接近线性取决于表的稀疏度和
每组查询方式，不能对任意规则图承诺无条件 O(n)。

### 3. 复合属性使用固定操作，保留跨 family 的覆盖

filter、backdrop-filter、shadow、scrollbar-color 需要保留当前序列 finalizer。
transform、独立变换、border-spacing、gradient、mask、image 还有不同的 pair
规则。以少量内部操作类别替代外部回调，但每类分别建立兼容用例。

例如以下现行结果必须继续区分：

```ts
cn("filter:none!", "brightness:50", "blur:2!");
// "brightness:50 blur:2!"
cn("transform:none!", "rotate-x:30", "skew-x:4!");
// "skew-x:4!"
```

普通属性与专用 family 不能被完全隔离。`border` 覆盖 `border-image` 的重置
字段，所以 `cn("border-image:none", "border:1")` 仍须只剩 `border:1`。
专用逻辑只接管需要特殊判定的边，其余边继续使用共同的默认覆盖关系。

### 4. 缓存分层，复用描述，不缓存可变对象的身份

- **参数入口：**先尝试小型字符串参数缓存。数组、对象、getter、模板参数仍按
  原语义读取。不能因对象引用相同而忽略其内部变化，也不能省掉应执行的 getter。
- **整串结果：**保留有界缓存。是否替换严格 LRU、调整准入策略，要单独测 churn
  和内存；只扩大容量不等于改进合并算法。
- **解析/分类：**在固定规则下跨调用复用 token 描述，prefix descriptor 与
  raw token 描述分开。缓存原始条件键，不将 `@lang-zh-HK` 规范化为小写。
- **工作状态：**数字 id、少量数组、按需 family 状态，减少每次构建 atom Set、
  occurrence 对象及嵌套 Map。未知 token、长字符串和 epoch 回绕需要有界处理。

不要一次引入上游完整预测器和多层准入系统。每增加一层缓存，都同时报告命中、
未命中、交替调用、内存和新增代码的代价。

### 5. recipe 预解析原始片段，保留最后一次合并

固定默认 recipe 可以把静态 base / variant / compound
片段预解析为内置引擎的 token 描述；运行时选择片段，附上 caller 输入后一次
判定，省掉中间字符串的拼接和重新解析。

**不能先把 base 合并成 survivor 字符串。** 当前合并不满足任意嵌套等价，提前
丢掉 reset/barrier 会改变后续结果。预编译保留原始 occurrence 顺序与重复事件，
而不是提前删除冲突。延续现有扩展、局部 resolver 和共享 reciper 身份约束；
内部表示无需新增公开的“合并状态”API。

预解析还需要词法边界保护：当前片段可以跨边界组成一个组。例如 base 为
`{p:1;`、选中的 variant 为 `p:2}@hover`，整体合并返回 `p:2@hover`。
只有能证明语法边界完整的片段才能独立预解析；遇到未闭合的组、literal 或
无法证明安全的拼接，仍使用原始串整体 join、展开和解析。

## 取消外部 merger 接入意味着什么

这是一项公开 API 的破坏性调整，尚未批准。建议让默认入口只服务 TeaCSS
固定词汇，外部自定义规则不再参与其跨 prefix 语义合并。

| 当前能力 | 建议方向 |
| --- | --- |
| `cn`、`recipe`、ClassValue、VariantProps、ClassProp、omitAttributes | 保留日常使用方式 |
| `createMerger({ conflicts, overlap, plugins })` | 主引擎移除；不再承担任意 hooks、symmetric 和外部冲突表 |
| `tokens/group/finalize/resolveFamily/resolve`、插件名和协议错误 | 随扩展协议删除；保留必要的输入处理保障 |
| `pluginStandard`、`pluginIcon`、`createStandardMerger` 等 merge 子路径 | 迁移到固定内部规则；发布前明确导出移除范围 |
| `createReciper({ merge })` | 移除任意 merge 注入；固定 recipe 仍保留扩展功能与实例归属 |
| Core 的自定义 rules、presets、`@shortcut` | CSS 生成功能不随之删除；未知声明只有默认同 prefix 合并，shortcut 无跨名称覆盖 |

删除 MergerPlugin hooks 与删除 `createReciper({ merge })` 是两项独立决定。
后者接受任意合并函数，并不依赖插件协议。本稿倾向一起收敛；若确有消费者，
也可单独保留通用 reciper，让它继续将原始 fragments 交给传入函数，默认
recipe 则采用固定 descriptor 路径。

Standard-only、Icons-only 的 `cn` 当前与统一入口行为不同。本稿倾向取消这些
独立运行时入口；不能直接转发到统一 `cn` 后声称结果完全兼容。第一阶段的
输出兼容目标针对保留的统一入口，移除的入口须在迁移清单中逐项声明。

“保留旧通用引擎为独立兼容包”能降低迁移成本，但会继续维护两套实现，不能算作
仓库代码已经精简。若项目确认不需要第三方 merger，建议正式移除；若有实际
消费者需要它，独立兼容入口是迁移选项，必须单独统计体积与维护成本。

## 本轮测量

### 方法与适用范围

Apple M2 Max，Bun 1.4.2。运行两次独立进程，每次 5,000 次预热、9 轮各
20,000 次调用；每轮交替场景执行顺序，以输出长度和首字符累加到 sink。
计时前校验各优化在测试输入上与原合并器的结果一致。以下报告两次进程各自的
中位数范围，不挑最快一轮。未测 V8、浏览器、首次加载或内存占用。

调用实验绑定当前 Standard，未加载 Icons。稳定参数的公共 base 为：

```txt
d:inline-flex p:2 gap:2 text-color:white bg-color:blue-500
```

- 1 参数：base。
- 2 参数：base、`p:4 bg-color:red-500`。
- 4 参数：base、`p-x:4`、`p-y:6@hover`、`text-color:black@dark`。
- 交替语料：`[base, "p:<i> probe:<i>"]`，分别生成 32、4,096、32,768 组；
  xorshift32 种子 `0x5eed1234`，Fisher–Yates 洗牌后循环。`probe` 刻意测试未知
  prefix 的保留策略；输入在计时外创建，不宣称每个值都能生成有效 CSS。
- recipe：base 加 `tone` 的 normal/danger 背景色变体，重复选 danger；不含多
  element、compound 或 extension，不能代表全部 recipe 使用方式。

本地实验脚本及原始 JSON 位于忽略目录 `output/classes-performance-discussion/`：
`probe.ts`、`probe-results-1.json`、`probe-results-2.json`、`bundle-sizes.ts`。
它们是本次工作区的研究产物，不随本知识文档发布；正式 spec 应将代表性基准
固化到仓库的 bench 中。现有 `bun run bench:merger` 仅测 500–4,000 个重复
`p:*` 且关闭结果缓存，不能复现下表；现有 recipe bench 使用 join-only merger，
也不能作为默认 `teacss.recipe` 的完整性能数据。

### A. 入口缓存：少量代码能明显改善重复参数

实验在原合并器外包一层缓存：只接受全 string 参数，逐项严格比较与上一组是否
相等，相等就返回上次结果，其余调用原合并器。没有改合并规则。
数组、对象、模板全部走原路径。这个实验只覆盖正常返回；正式实现须在内部
合并成功后更新缓存，避免异常后留下错误的命中状态。

| 场景 | 当前 ns/op | 末次字符串参数缓存 ns/op | 观察 |
| --- | ---: | ---: | --- |
| 稳定 1 参数 | 114.3–120.7 | 37.4–41.4 | 约 2.9–3.1× |
| 稳定 2 参数 | 233.1–239.7 | 37.9–38.8 | 约 6.0–6.3× |
| 稳定 4 参数 | 354.6–370.0 | 47.2–48.1 | 约 7.4–7.8× |
| 32 组交替，结果缓存命中 | 233.3–261.5 | 265.5–284.8 | 慢约 9–14% |
| 4,096 组，超出结果缓存容量 | 3,820.4–3,871.5 | 3,800.9–3,812.8 | 基本无收益 |
| 简单 recipe + Standard | 338.6–344.2 | 130.2–130.4 | 约 2.6× |

结论：值得优先做一个小型入口短路径，但单个全局“上次调用”缓存容易在多个
组件交替时失效。是否使用小型多条目参数缓存、为固定 recipe 绑定局部缓存，
需要继续在真实调用序列和内存预算下比较。

### B. 跨调用解析缓存：有收益，尚不构成完整冷路径突破

实验复制原合并器，仅将 run-local token view 缓存改为跨调用的 16,384 项
有界缓存，达到上限后清空；Standard hooks、occurrence 分配、finalizer、pair
策略继续执行。

| 整串结果缓存未命中负载 | 当前 ns/op | token view 缓存 ns/op | 观察 |
| --- | ---: | ---: | --- |
| 4,096 组，token 工作集可驻留 | 3,820.4–3,871.5 | 2,950.5–3,019.9 | 约 1.28–1.29× |
| 32,768 组，变化 token 超出容量 | 3,900.8–3,946.1 | 3,285.6–3,339.0 | 约 1.18–1.19× |

第二组仍重复 base token，不是每个 token 都全新的冷负载；16,384 项容量
也增加内存。这只证明解析复用的局部价值，尚未测 descriptor 缓存或固定数字
内核。外部 hooks 可能观察或修改 view，此改法不能作为任意现有插件的兼容补丁。

### C. 直接删除 hooks：收益有限，复合语义会丢失

用 `createMerger({ conflicts: pluginStandard.conflicts, cache: false })`
替代完整 Standard plugin，并只比较已校验相同输出的普通子集：

| 无结果缓存的输入 | 完整 Standard ns/op | 仅静态 conflicts ns/op |
| --- | ---: | ---: |
| `p:1 p-x:2 p-y:3 p:4 p-l:5` 加 `p:6` | 2,392.5–2,458.1 | 1,841.3–1,878.3 |
| hover/focus/组合条件/语言条件的 padding | 2,128.1–2,188.2 | 1,668.5–1,688.8 |

这里只快约 1.3×，而且同时省掉了 hooks 对应的工作，不能将全部差额归因于
函数调用开销。它没有保留 filter、transform 等完整语义，不能作为替代实现。
完整内核需要把这些工作改写成更直接的固定判定。

一个实际反例：`filter:none! brightness:50 blur:2!` 当前返回
`brightness:50 blur:2!`，仅静态表却返回 `filter:none! blur:2!`。
只保留静态 conflicts 会留下本该替换的整体属性，并丢掉需要恢复的 component。

### D. 体积：同时计算合并器、规则与 recipe

使用 Bun 1.4.2 的 browser / ESM / minify 打包，仅导出相应 API，gzip 使用
默认设置。入口来自当前源码，其引用的 workspace 包使用本轮已构建的 dist。
数字是独立消费 bundle，不能把各行相加；不是 npm tarball 大小。

| 消费入口 | minified bytes | gzip bytes |
| --- | ---: | ---: |
| `createMerger` | 20,104 | 7,004 |
| `createReciper` | 12,432 | 4,387 |
| `@teacss/classes` 全导出 | 31,508 | 10,620 |
| 统一 `cn`，含 Standard / Icons | 43,447 | 13,936 |
| 统一 `recipe` | 54,695 | 17,507 |
| 统一 `cn + recipe` | 54,704 | 17,521 |

`cn + recipe` 比单独 `cn` 多约 11.3 KB minified / 3.6 KB gzip。
删 merger hooks 不会顺带消掉 variant、compound、extension 与类型配套的
recipe 实现。当前 merge.ts、Standard merge.ts、recipe.ts 分别为
1,084、1,116、978 行；TypeScript 类型本来就不进入运行时，删类型不能直接
算成 bundle 收益，把 Standard 文件搬入 classes 也不会自动缩小总量。

**本轮已验证局部提速可行，尚未实现或证明完整固定内核同时满足冷路径性能和
整体体积目标。** 因此应将下一步投入放在固定 descriptor / 覆盖判定的原型，
不要继续只在现有通用协议外叠加缓存。

## 下一份 spec 的验收边界

1. **兼容：**现有内置输出、未知 prefix、opaque、importance、原始条件顺序、
   组展开、模板和 ClassValue 行为均有对照；删除的扩展 API 单列为明确变更。
2. **语义：**先以简单参考实现逐条证明判定，再做优化；覆盖 tests、vocabulary
   audit、复合序列和 recipe 原始片段的反例。浏览器只用于有渲染等价声明的场景。
3. **性能：**稳定 1/2/4 参数、多个调用点交替、结果缓存溢出、重复 token 的新串、
   完全新 token、groups、条件、复合属性、真实 recipe 分别测量。各层缓存要能
   独立关闭；不能把整串 cache miss 叫作所有缓存都冷。
4. **体积：**对同一 bundler 配置报告 `cn` 消费入口和 `cn + recipe` 的 raw/gzip、
   首次初始化及稳态内存；手写源代码、生成表和迁移兼容代码分别计量。
5. **目标：**可讨论以典型多参数调用至少 3×、结果缓存未命中的代表负载至少 2×、
   相同功能消费入口的 minified 和 gzip 都减少 30% 为立项标准。它们是目标，
   尚不是固定内核已经达到的结果；不能只通过缓存命中的倍数宣布全部完成。

优先顺序：建立有效负载 → 固定 descriptor 和普通覆盖路径 → 专用 family
逐一迁移 → 缓存消融 → recipe 预解析 → 复查公开 API 与包边界。
项目级裁剪和新的联合覆盖语义留到这些基线成立之后。
