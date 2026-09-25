# Classes：固定语义下的性能规律

本文提炼当前固定 classes 实现可复用的设计规律。API 与合并行为以
[v0 当前合同](../proposals/v00-teacss.md#runtime-classes) 为准；升级步骤见
[迁移指南](../guides/upgrading-classes-fixed-engine.md)。第 7 节记录提交
`5bed18c9` 的正式产物与完整 Bun / Node 验收，报告状态为 `passed`；
这些测量早于 icon 按 prefix 统一合并与语言条件大小写归一，收益范围和实测
限制一并保留。

## 1. 将固定判定移到构建期

`property:value` 已提供清晰的声明边界。Standard 和所有 `icon:value` 的合并
分类都依赖 prefix，不验证 CSS 值、图标名称形状或图标是否存在。
因此，可以在构建期枚举有限词汇，编译成数字 descriptor 和有向删除表。

规则知识保留在私有作者模块与编译器中，classes 消费确定性生成的数据。
Icons 的名称语法只服务于 CSS 生成。生成检查确保合并策略与产物同步，
浏览器不携带 preset 工厂、CSS 生成器、外部 merger 协议或配置编译器。

**可复用规律：**当默认绑定和判定输入已经固定，优先编译判定结果，减少运行时
分支与对象分配。移除扩展接口属于独立的 API 决策，性能收益仍须测量。

## 2. 编译有向删除关系，保留序列语义

当前合并是有效 pair 删除判定的 OR。固定 E/I 表分别表达同重要性下的晚项
删除早项，以及 important 对 ordinary 的删除；正反扫描执行这些关系。
重复出现的状态只需展开一次邻接行，运行时不计算 atom 集合的交集或包含关系。

两条边界决定了算法是否等价：

- pair 阶段被删除的项仍贡献其删除关系；不能看到删除标记就跳过它。
- filter、backdrop-filter、shadow、scrollbar-color 的序列 finalizer 先执行，
  被它删除的项退出 pair 扫描；跨 family 的删除边仍须保留。

这些关系描述**单个 token 的覆盖能力**，不会累积多个窄属性去删除宽属性。
成本取决于输入长度、token 数与实际访问的邻接边数，不能将任意规则图都描述为
固定成本。条件按有序字符串序列隔离；`lang-` / `!lang-` 的语言部分忽略
ASCII 大小写，其他条件的大小写、顺序与重复项仍然保留。产出保留获胜原文。

## 3. 按重复的工作分层缓存

| 层 | 复用内容 | 必须保留的边界 |
| --- | --- | --- |
| 字符串参数 tuple | 完全相同的 1–4 个字符串参数及结果 | 按内容、位置、arity 判等，在 join 前查询 |
| 整串结果 | 归一化输入对应的最终输出 | 数组、对象、模板仍在每次调用执行应有的读取 |
| Token descriptor | 不随调用变化的解析与分类结果 | 不缓存 occurrence 位置、删除状态或可变对象身份 |

每层均限制 entry 数和字符串 payload；超大项绕过缓存。缓存未命中、淘汰及
多调用点交替也有成本，扩大容量不能替代内核优化。私有缓存开关用于消融测量，
不进入公共 API。

持久缓存必须考虑字符串的实际存储归属：短 slice 可能继续持有很大的父字符串。
当前实现先复制 raw 的 UTF-16 存储，再分类并用该副本作为缓存键，保留孤立
surrogate。payload 预算不是 JS 堆的精确上限，仍需用 GC 后的持续 churn
测量检查引用是否释放。

共享 scratch 只保留数字删除位和 epoch 标记，不持有输入、token 对象或结果。
大输入与重入使用临时数字空间，epoch 回绕清空标记。这使输入对象的生命周期
留在单次调用中，无须靠清空共享对象槽位维持释放约束。

## 4. 预解析片段，统一执行最终合并

Recipe 在定义时保存原始 base、variant、compound 片段，并预解析安全片段；
运行时按原顺序选择片段，加上 caller 后合并一次。静态解析结果随 recipe
生命周期释放，不建立全局强引用 registry。

当前合并不满足一般结合律。预先删除 base 的冲突项可能丢失后续复合属性判定
所需的信息，因此只能复用解析结果，不能复用提前合并后的 survivor 字符串。

词法边界同样重要：含组、括号、引号、转义或注释起始符的片段，整体回退到
原始串解析。空静态片段可能让 caller 数组成为首参数，此时保留共享 cn 的
模板识别及 own `.raw` 读取，不能先归一化数组再假定入口语义相同。

## 5. 用真实消费产物验证精简

`@teacss/classes` 是运行时所有者，`teacss` 直接重导出同一函数对象。Recipe
注册表随实际 classes 模块实例隔离；facade 数量不决定继承身份。

判断代码是否缩小，要同时计算手写运行时、规则作者模块、生成器、生成表及
所有可达依赖。将代码移到其他包或删除仅存在于类型层的内容，不等于减少浏览器
加载量。表压缩也会引入解码与初始化成本，需一并测量。

消费 bundle 必须从发布 exports 构建并隔离源码 aliases，同时检查 `cn` 单独
导入时能否移除 recipe。Minified raw 和 gzip 分别报告，不能由一个推断另一个。
完整方法、冻结语料、隔离基线及报告口径见
[benchmark README](../../packages-engine/classes/bench/README.md)。

## 6. 从 shadcn-ui/cn 借鉴机制，保留 TeaCSS 合同

参考源码固定在 `cn` 0.4.0 的提交
[`ee3ac80f786a28b3cd4a8d2ed61bce2df4176f59`](https://github.com/shadcn-ui/cn/tree/ee3ac80f786a28b3cd4a8d2ed61bce2df4176f59)：

- [默认入口](https://github.com/shadcn-ui/cn/blob/ee3ac80f786a28b3cd4a8d2ed61bce2df4176f59/packages/cn/src/index.ts#L1)
  和[冲突表编译器](https://github.com/shadcn-ui/cn/blob/ee3ac80f786a28b3cd4a8d2ed61bce2df4176f59/packages/cn/src/compiler.ts#L724)
  展示了预编译数据与运行时分离的方式。
- [参数缓存](https://github.com/shadcn-ui/cn/blob/ee3ac80f786a28b3cd4a8d2ed61bce2df4176f59/packages/cn/src/engine.ts#L1210)
  启发在字符串拼接之前复用重复调用；其负载和收益不能直接作为 TeaCSS 的数据。
- 上游仍有[配置入口](https://github.com/shadcn-ui/cn/blob/ee3ac80f786a28b3cd4a8d2ed61bce2df4176f59/packages/cn/src/config.ts#L63)。
  TeaCSS 删除外部 merger 接入是自身的范围选择。

TeaCSS 保留原始条件序列、important 跨普通项覆盖及 pair 已删除项的贡献，
不能直接替换为上游的判定循环。未知声明只按同 prefix 合并，裸名称保留
keyword 身份；所有 `icon:value` 按 prefix 合并，shortcut 内容不在 classes
展开。除语言条件的 ASCII 大小写外，不推断条件等价；联合覆盖及应用扫描
裁剪也不属于当前实现，后续覆盖研究见
[Coverage and composition](classes-coverage-principles.md)。

## 7. 正式验收数据

### 记录范围与复现

来源为 `output/classes-fixed-acceptance.json` 与
`output/classes-fixed-release-equivalence.json`，状态分别为 `passed` 和
`equivalent`。完整 JSON 保留各轮时间、重试、源码与产物哈希。
`output/` 不入库；复现这些数值需检出 `5bed18c9`，再运行以下命令。
方法见 [benchmark README](../../packages-engine/classes/bench/README.md)：

```sh
bun run bench:classes --check-equivalence --runtimes bun,node --modes default,all-off,tuple-off,result-off,descriptor-off --json output/classes-fixed-release-equivalence.json
bun run bench:classes --runtimes bun,node --modes default,all-off,tuple-off,result-off,descriptor-off --json output/classes-fixed-acceptance.json
```

- 固定基线：`39a1d8d2cc8fec9971051a3fd06924d72f29d1e6` 的统一 Standard + Icons 入口。
- 环境：Apple M2 Max，Darwin 24.6.0，Bun / bundler 1.4.2，Node v24.9.0。
- 被测实现：`5bed18c9abf9092d0230966beddcd98550127aab`；corpus v1，种子 `0x5eed1234`。
  本节所有体积、代码行数、性能和哈希均指该提交，不包含后续 icon 合并简化。
- 消费 bundle 从发布 exports 构建，隔离源码 alias，统一 browser / ESM、minify、
  无 sourcemap；gzip level 9。私有消融 adapter 执行同一生产内核。

等价报告在 Bun / Node × 五种缓存模式中，各完成 2,624,400 次有限描述符配对
比较，总计 **26,244,000 次**，另各比较 5,015 个输入、序列与 recipe 输出。
它证明冻结语料下与基线的输出一致，不是任意输入或浏览器 CSS 等价性的证明。
两份报告的全部运行时产物哈希一致，基线和被测实现锁文件哈希也分别一致：

- 基线 `bun.lock`：`07e5218c42cd2e735e00120a713522828640b3579700d3c809f9f4c0ad9d4d48`
- 被测实现 `bun.lock`：`7c15124eb058ac6d5c7bc3c6dd826c3fc81098d19a6b4a23cd9730624b223561`

被测提交的公开产物 SHA-256 为：

- `cn`：`24224273e81cd6db1839fb030577a1eaf20fd9f52531d749e0f0b23006a96e67`
- `cn + recipe`：`73d7cbc7d0061966a87970440801384b467c619a074bf0fcccb06ecca07b8da3`

### 体积与对称代码计量

| 消费入口 | 基线 raw / gzip（字节） | 被测实现 raw / gzip（字节） | raw / gzip 减少 |
| --- | ---: | ---: | ---: |
| `cn` | 42,216 / 13,740 | 23,044 / 8,138 | 45.4% / 40.8% |
| `cn + recipe` | 53,168 / 17,182 | 33,547 / 11,675 | 36.9% / 32.1% |

| 源码范围 | 基线非空行 / 字节 | 被测实现非空行 / 字节 |
| --- | ---: | ---: |
| Runtime + types（含 facade） | 1,900 / 102,975 | 1,402 / 75,941 |
| Rules / 纯语法 | 1,010 / 49,130 | 841 / 41,836 |
| Generator / 编译器 | 0 / 0 | 241 / 12,445 |
| 手写合计 | 2,910 / 152,105 | 2,484 / 130,222 |
| Generated（另计） | 0 / 0 | 44 / 10,850 |

计数范围由跟踪 manifest 固定；非空行包含注释，不等于纯执行语句数。
Runtime + types 中可独立识别的类型声明行是 498 → 326，未单独估算类型字节。
手写合计减少 14.6% 行、14.4% 字节；新增生成代码仍单列，测试、类型 fixture
和 benchmark 也在报告中分列，不用它们的删除抵扣运行时代码。

### 性能与缓存消融

倍数为基线耗时 / 被测实现耗时，大于 1 表示被测实现更快。冷矩阵取 12 个场景的配对
比值等权几何平均；每场景有五组独立新旧进程、5,000 次预热和九轮测量，
每轮至少 20,000 次且 50 ms。噪声超过 10% 或时长不足时，重测该场景完整
五组，保留前次数据并采用最近完整组，不挑最快样本。最慢收敛的场景用了
九套完整配对尝试，全部历史仍在报告中。

| 模式 | Bun 冷矩阵 | Node 冷矩阵 |
| --- | ---: | ---: |
| `default` | 4.441× | 4.975× |
| `all-off` | 2.441× | 2.932× |
| `tuple-off` | 5.000× | 6.003× |
| `result-off` | 4.982× | 5.586× |
| `descriptor-off` | 2.114× | 2.690× |

默认模式的稳定 2 / 4 字符串场景为 Bun 6.810–25.915×、Node 13.574–191.038×；
四个 recipe 场景为 Bun 1.511–2.558×、Node 1.447–1.794×。这些范围只描述
本机冻结负载，不能用缓存命中倍数代表一般调用。
默认模式的全新 token 场景为 Bun 0.970×、Node 0.943×，耗时分别约增加
3.1% 和 6.1%；没有重复 token 时，缓存查询、复制和写入仍有成本。
两种 runtime × 五种模式 × 28 个场景共 280 行均满足采样约束，最大噪声
9.903%。默认 / 全关闭模式没有触发“退化超过 10% 且超过 20 ns/op”的行；
速度、退化、体积与手写代码行数门槛均通过。

单层关闭属于消融，与旧版默认缓存比较；全关闭才与旧版 `cache: false` 比较。
例如 Bun `result-off` 的部分输入和 recipe 场景变慢，最低为 0.265×。
这说明不同缓存保护不同负载，不能将冷矩阵提升概括为所有输入都加速。

### 启动与 GC 堆观察

启动值取默认模式各场景最近完整 attempt，每个 runtime 的每侧各有 140 个
独立进程，列中位数及范围。导入为 runner 的动态导入时间，首次调用固定为
`cn("p:1", "p:2")`；
不包含进程启动，也不是应用首屏时间。

| Runtime | 观察项 | 基线 | 被测实现 |
| --- | --- | ---: | ---: |
| Bun | 导入 ms，中位数［范围］ | 3.271［2.985–4.412］ | 2.349［2.055–2.881］ |
| Bun | 首次 `cn` μs，中位数［范围］ | 745.792［680.750–1,026.292］ | 503.084［470.084–681.250］ |
| Node | 导入 ms，中位数［范围］ | 5.748［5.354–14.431］ | 2.085［1.936–2.485］ |
| Node | 首次 `cn` μs，中位数［范围］ | 711.417［639.250–1,712.292］ | 492.667［434.250–749.083］ |

内存阶段每个 runtime 的每侧仅一个独立进程，以下是显式 GC 后的 `heapUsed` 字节。
每个填充 / churn 周期输入 16,384 次，最后加入 128 个来自 250,000 空格父串的
短 token；它检查持续保留，不能度量峰值或证明精确缓存预算。

| Runtime | 阶段 | 基线 | 被测实现 |
| --- | --- | ---: | ---: |
| Bun | 加载和首次调用后 | 1,099,861 | 808,300 |
| Bun | 首次填充后 | 2,416,738 | 3,507,102 |
| Bun | 四轮 churn 范围 | 2,447,581–2,487,099 | 3,476,430–3,597,014 |
| Bun | 长父串 / 短 token 压力后 | 34,480,337 | 2,219,842 |
| Node | 加载和首次调用后 | 4,507,632 | 4,182,448 |
| Node | 首次填充后 | 5,701,656 | 6,719,800 |
| Node | 四轮 churn 范围 | 5,694,424–5,759,176 | 6,672,840–6,714,864 |
| Node | 长父串 / 短 token 压力后 | 37,672,696 | 5,690,488 |

被测实现的 churn 堆占用更高，而长父串压力后的保留量更低；不能据此宣称
所有负载都减少内存。启动和堆数据是本机诊断观察，不能外推到其他引擎版本、
设备或应用，也不能用一次 GC 采样证明长期内存上限。
