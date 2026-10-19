# Classes：覆盖规则与性能设计

目的：为下一版 Classes 寻找更简单、可验证的覆盖规则。本文保留当前实现的约束与
可复用规律；“候选方向”尚未实现，也不是公共 API。现有用法见
[当前合同](../proposals/v00-teacss.md#runtime-classes)与
[Classes README](../../packages-engine/classes/README.md)。

## 当前边界

`cn` 表达作者追加样式时的覆盖意图。它不验证值、不生成 CSS、不读取 DOM，也不保证
合并前后的浏览器渲染等价。例如 `cn("p:4", "p:invalid")` 得到 `"p:invalid"`；
类名输入顺序与生成 CSS 的规则顺序是不同的概念。

| 约束 | 当前行为 |
| --- | --- |
| 比较范围 | 只比较相同的有序条件序列；完整 `lang-` / `!lang-` 标签忽略 ASCII 大小写，其余条件不重排、不推断等价。 |
| 优先级 | 同重要性采用后项覆盖；important 只覆盖自身涉及的效果，不扩大范围。 |
| 基础覆盖规则 | 一条 token 完全覆盖另一条才可删除；多个窄属性不联合删除宽属性，也不拆出残余 token。复合属性另有固定规则。 |
| 复合属性 | 私有固定规则处理组合、重置和源切换；不能仅按最终 CSS 属性名判冲突。 |
| 编号排版 | `label-Nx`、`prose-Nx`、`heading-Nx`（N=1…9）及 `-mono` 变体 共用一个固定 keyword 互斥组；同条件内 important 优先，否则后项胜出，跨族也覆盖。 |
| 未知内容 | 未知声明按 prefix 合并；编号排版组以外的裸名称以独立 keyword 身份比较。shortcut 内容不展开、不推断跨 prefix 冲突。 |
| Icons | 所有 `icon:value` 按 prefix 合并，不验证值或图标存在性；同条件、同重要性最后一个生效。 |
| 输出 | 保留存活 token 的原文及相对顺序。固定 Standard + Icons 规则与编号排版组不接受外部 merger。 |

编号排版组的识别不依赖启用 Official，CSS 仍由相应 preset 生成。`cn` 与 recipe 的
默认、variant、compound、调用方覆盖共用这条规则。原子 `font-size:`、`letter-spacing:`、
`line-height:` 在编号类之前或之后都保留，即使三项全部出现也不删除编号类；最终覆盖由
CSS 层、条件和重要性决定。该组只包含 54 个精确裸名称，不包含 `article` 等其他裸名称、
其他档位或冒号声明。

当前流水线是：输入归一化 → 分组展开与解析 → 固定分类 → 序列处理 → 成对删除 → 输出。
Standard 的私有规则编译为同重要性和 important 两类有向删除表；filter、backdrop-filter、
shadow、scrollbar-color 另有序列处理。**成对删除的项仍贡献删除关系；被序列处理移除的项
则退出后续比较。** 跳过所有已删除项会改变行为。

## 可复用的覆盖规律

### 1. 先确定效果的范围，再比较覆盖

范围至少要区分条件、目标元素和效果通道。`space-x` 作用于子元素，普通 margin 作用于
自身；二者都涉及间距不代表可以互相删除。物理方向与逻辑方向也不能直接等同，
`p-s` 不一定指左侧。缺少 direction / writing-mode 信息时，保留无法证明覆盖的项。

删除要求完整替换，包括隐式重置。例如 `border` 的覆盖范围包含五个 `border-image-*`
属性。现有冲突 atom 还含物理/逻辑别名，不能把这些 atom 当成彼此独立的 CSS 写入并直接求并集。

### 2. 优先级属于具体效果

`cn("p-x:2", "p:4")` 得到 `"p:4"`，逆序保留两者；
`cn("p:2", "p-x:4!")` 也保留两者。覆盖有方向，局部 important 不删除其他方向的效果。

若目标包含渲染等价，还要记录实际声明的 layer、importance 和默认值来源。
例如 `border-g:linear` 在 primitive 层提供默认 slice，显式 slice 写入应保持自己的优先级。
不能给整个 token 一个统一排名便假定所有声明都相同。

### 3. 组合与重置需要保留事件顺序

`blur`、`brightness` 写入不同输入变量，共同构成 filter；只按 `filter` 属性合并会丢失
有效输入。反过来，仅看变量又会漏掉 `filter:none` 的整体替换。
分析模型需要区分普通写入、组合输入与读取、激活、重置、源切换。

同名 token 在不同位置是不同事件。重置项即使最终不输出，也可能影响前后的组件项；
不能在序列分析前去重。各复合 family 的规则也不完全相同，不能因语法相似就统一重置逻辑。

### 4. 局部合并的字符串不能代替原始 token 流

当前合并不满足一般结合律，两种分段方式都可能丢失信息：

```ts
cn("filter:none!", "brightness:50", "blur:2!");
// "brightness:50 blur:2!"
cn(cn("filter:none!", "brightness:50"), "blur:2!");
// "blur:2!"

cn("blur:2", "filter:none", "brightness:50");
// "brightness:50"
cn("blur:2", cn("filter:none", "brightness:50"));
// "blur:2 brightness:50"
```

中间字符串已丢掉可能再次有效的输入或重置事件，后续调用无法恢复。
因此保留 defaults、variant、compound、caller 的原始片段，最终统一合并；recipe 的继承
已经这样处理。若将来确实需要增量组合，应保留结构化状态或原始事件直到输出，
或明确修改语义；不能承诺只靠存活字符串实现任意分段等价。

## 当前实现可复用的性能做法

- **构建期编译固定知识。** 运行时读取数字 descriptor 与有向表，不加载 preset 工厂、
  CSS 生成器或配置编译器。成本取决于输入长度、token 数和访问的边数，不能笼统承诺固定成本。
- **缓存重复工作。** 字符串参数 tuple 在拼接前查询，整串缓存复用结果，descriptor 缓存
  复用解析。均限制条目数与 payload；超大项绕过缓存，不按可变对象身份缓存 getter 结果。
- **控制持久引用。** 缓存短 token 时分离其字符串存储，避免保留巨大父串；共享 scratch
  只留数字状态，大输入与重入使用临时空间。payload 预算不等于 JS 堆上限。
- **预解析而不提前删项。** recipe 复用安全静态片段的解析结果；括号、引号、转义、注释等
  可能影响拼接词法的片段回退到完整解析。片段随 recipe 释放，不建立全局强引用注册表。
- **测量实际消费产物。** 同时计入手写代码、生成表、生成器与可达依赖；从发布 exports
  构建 bundle，分别检查 `cn` 与 `cn + recipe`、raw/gzip、启动和持续内存。
  用全新 token、稳定输入、混合调用点、recipe 和缓存消融区分收益，不能用命中场景代表一般调用。

性能方法与命令统一见 [benchmark README](../../packages-engine/classes/bench/README.md)。
知识库不保存旧版本跑分作为当前性能结论。

## 候选方向：先建立参考解释器，再优化

下一版可研究“每个效果的存活写入者”，以减少不断增加的成对例外。只对范围明确、相互独立、
没有残留读取或重置义务的写入，才考虑联合覆盖：

```text
effects(t) ⊆ union(effects(u)；u 在同一范围内存活且优先级高于 t)
```

这不是现行删除规则，也不能直接套用到全部复合属性。需要先解决：

1. 保留 occurrence 顺序，将 token 分为范围、实际效果、优先级与 family 操作；明确无效值策略。
2. 先解释重置、激活与组合依赖，再计算独立效果的存活写入者；整条 token 无贡献后才删除。
3. 每次删除保留有效依据。覆盖者后来消失时，重算关联效果或证明替代链仍完整；
   不能假定当前复合规则具有传递性，也不能靠已删除项暗中记住重置。
4. 尽可能复用规则作者的轻量描述生成元数据；不能只从 CSS 属性键推导目标、别名和默认优先级。
5. 最后按原顺序输出原文。语义、兼容边界与值验证范围明确后，再编译与优化。

### 下一份 spec 的验证要求

| 问题 | 必须提供的证据 |
| --- | --- |
| 覆盖是否完整 | 宽/窄正反顺序、局部 important、多个窄写入、简写隐式重置。 |
| 范围是否独立 | 有序条件、语言大小写、子元素/自身、方向与 writing-mode。 |
| 组合是否正确 | 独立输入共存、raw 属性切换、重复重置在不同位置、各 family 的差异。 |
| 未知内容是否稳定 | 无效值、未知 prefix、裸名称、所有 icon 值、未展开的 shortcuts。 |
| 能否安全组合 | 保留上面两个局部合并反例；按实际承诺分别验证幂等性和分段等价，重复调用确定性不能替代它们。 |
| 优化是否等价 | 参考解释器与生成表/全部缓存模式对比；recipe 片段顺序、getter、异常与模块身份保持一致。 |

作者顺序有意义，无须要求交换律。旧输出测试用于界定兼容范围；若声称渲染等价，需独立的
生成 CSS 与浏览器证据。现有审计通过不等于已证明新覆盖模型正确。

## 实现入口

- [合并与解析](../../packages-engine/classes/src/merge.ts)、[recipe 片段](../../packages-engine/classes/src/recipe.ts)。
- [Standard 覆盖规则](../../packages-presets/preset-standard/src/merge-policy.ts)、[表编译器](../../scripts/lib/merge-policy.ts)。
- [合并行为测试](../../packages-presets/preset-standard/src/merge.test.ts)、[输入与缓存测试](../../packages-engine/classes/src/merge.test.ts)。
