---
status: done
---

# TeaCSS 0.6.1 — Standard 尺寸组合

目标版本：**0.6.1**。状态：**已实现并随 0.6.x 发布**。本文是 [0.6.1 提案](../proposals/v0.6.1-standard-logical-axes.md) 中尺寸组合的实施契约；已发布行为仍见 [v0 契约](../proposals/v00-teacss.md)。

Standard sizing 新增六组普通声明规则：物理尺寸使用 `dimensions:`、`min-dimensions:`、`max-dimensions:`，逻辑尺寸使用 `size:`、`min-size:`、`max-size:`。每组将同一输入分别交给对应的两个单轴规则解析；Classes 在同组两项效果均被覆盖时删除整个组合 token，包括两个独立声明共同完成的覆盖。

## 1. 值与输出

| 声明前缀 | 取值交集 | 输出的 CSS 属性 | Size kind |
| --- | --- | --- | --- |
| `dimensions:` | `w:` 与 `h:` | `width`、`height` | `preferred` |
| `min-dimensions:` | `min-w:` 与 `min-h:` | `min-width`、`min-height` | `minimum` |
| `max-dimensions:` | `max-w:` 与 `max-h:` | `max-width`、`max-height` | `maximum` |
| `size:` | `inline-size:` 与 `block-size:` | `inline-size`、`block-size` | `preferred` |
| `min-size:` | `min-inline-size:` 与 `min-block-size:` | `min-inline-size`、`min-block-size` | `minimum` |
| `max-size:` | `max-inline-size:` 与 `max-block-size:` | `max-inline-size`、`max-block-size` | `maximum` |

六组分别复用 [Standard sizing](../../packages-presets/preset-standard/src/rules/sizing.ts) 中对应 kind、同一主题和解析上下文的取值交集。固定档位、字面值、变量和任意值使用同一解析路径；值原样传入两轴，不创建另一套尺度或值语法。

| 声明示例 | 对应的单轴声明 |
| --- | --- |
| `dimensions:6x` | `w:6x h:6x` |
| `dimensions:1c` | `w:1c h:1c` |
| `dimensions:4` / `dimensions:0.5` | `w:4 h:4` / `w:0.5 h:0.5` |
| `dimensions:24px` | `w:24px h:24px` |
| `dimensions:1/2` / `dimensions:50%` | `w:1/2 h:1/2` / `w:50% h:50%` |
| `dimensions:$a` | `w:$a h:$a` |
| `dimensions:$a\|2rem` | `w:$a\|2rem h:$a\|2rem` |
| `dimensions:[calc(100%_-_2rem)]` | `w:[calc(100%_-_2rem)] h:[calc(100%_-_2rem)]` |
| `dimensions:screen` | `w:screen h:screen` |
| `min-dimensions:auto` | `min-w:auto min-h:auto` |
| `min-dimensions:$a` | `min-w:$a min-h:$a` |
| `max-dimensions:none` | `max-w:none max-h:none` |
| `max-dimensions:[24px]` | `max-w:[24px] max-h:[24px]` |
| `size:6x` | `inline-size:6x block-size:6x` |
| `size:1c` / `size:$a` | `inline-size:1c block-size:1c` / `inline-size:$a block-size:$a` |
| `size:[calc(100%_-_2rem)]` | `inline-size:[calc(100%_-_2rem)] block-size:[calc(100%_-_2rem)]` |
| `size:screen` | `inline-size:screen block-size:screen` |
| `min-size:auto` | `min-inline-size:auto min-block-size:auto` |
| `max-size:none` | `max-inline-size:none max-block-size:none` |

表格是示例，完整范围由各组两轴共同支持的主题键、长度、数字、分数、百分比、关键字、CSS-wide 值、变量及任意值能力定义。三个 kind 的关键字差异必须保留：

| 输入值 | `dimensions:` / `size:` | `min-dimensions:` / `min-size:` | `max-dimensions:` / `max-size:` |
| --- | --- | --- | --- |
| `auto` / `[auto]` | 接受 | 接受 | 拒绝 |
| `none` / `[none]` | 拒绝 | 拒绝 | 接受 |

此表针对普通关键字及括号中的直接关键字。变量路径继续透传：`$a|auto`、`$a|none` 在六组中均沿用现有接受行为，不因 fallback 文本而套用上表，也不静态推断变量最终值。其他任意值仍按原解析器处理。

沿用各轴原有解析：物理三组的 `screen` 在宽方向输出 `100vw`、高方向输出 `100vh`；逻辑三组的 `screen` 在 inline 方向输出 `100vi`、block 方向输出 `100vb`。逻辑 `screen` 不能借用物理单位或按横排书写模式展开；显式单位保持原有含义，例如 `size:dvh` 的两项值都为 `100dvh`。变量 fallback 不额外换算，例如 `$a|4` 仍为 `var(--a, 4)`。任意值继续遵守单值预算及现有验证边界，拒绝空括号、明确负值和多分量输入；变量及任意值的接受不等于保证其最终 CSS 在浏览器中有效。

每条组合规则先解析两轴，双方均接受才一次返回完整 `CSSEntries`；任一轴拒绝时整条规则不输出，不残留单轴声明。输出直接使用上表的两个 CSS 属性；应用自定义同名前缀不自动扩大 Standard 的取值交集。

`dimensions:` 系列使用物理尺寸，`size:` 系列使用随书写模式映射的逻辑尺寸。文本流布局优先使用逻辑系列，固定几何方向使用物理系列。两个基础组设置首选尺寸，min/max 组设置对应约束；不附加 display、居中、圆角、aspect-ratio 或 flex-shrink。同一输入可能得到不同计算尺寸：百分比按各轴的参考尺寸计算，内容尺寸、`screen` 和变量也可能不同。最终盒子还受 min/max、Flex 和盒模型约束。

条件与重要性沿用普通声明语法，例如 `dimensions:$a!@md`、`min-size:4x@hover`，作用于该条规则输出的两个属性。括号内部的冒号、函数及转义由现有 Core 结构解析保留。

## 2. Classes 按同组两轴累计覆盖

Classes 分别登记六组独立效果：

| 组合前缀 | 单轴前缀 | 效果集合 |
| --- | --- | --- |
| `dimensions` | `w`、`h` | `width`、`height` |
| `min-dimensions` | `min-w`、`min-h` | `min-width`、`min-height` |
| `max-dimensions` | `max-w`、`max-h` | `max-width`、`max-height` |
| `size` | `inline-size`、`block-size` | `inline-size`、`block-size` |
| `min-size` | `min-inline-size`、`min-block-size` | `min-inline-size`、`min-block-size` |
| `max-size` | `max-inline-size`、`max-block-size` | `max-inline-size`、`max-block-size` |

只按 Core 解析所得的准确声明前缀识别这六组，不解析主题或校验值。在**相同有序条件、同一组**内，分别为两个效果选择胜者：

1. important 声明优先于普通声明，不受输入位置影响。
2. 重要性相同时，后出现的声明获胜。
3. token 至少有一项效果获胜才保留；组合 token 的两项效果都被覆盖时整体删除。覆盖可以来自另一条同组组合声明，也可以来自同组两个单轴声明。

结果必须等价于对原始序列逐项选择胜者。实现可以复用现有两两合并，再分别检查每个条件桶中六组各自唯一存活的组合 token：从对应的有效单轴声明收集覆盖，两项齐全才删除组合。保留项保持原有拼写和顺序，不把部分被覆盖的组合改写为单轴 token。

下表的输入表示一次 `cn` 调用的完整 class 序列：

| 输入 | 必须输出 |
| --- | --- |
| `dimensions:4x dimensions:6x` | `dimensions:6x` |
| `dimensions:1c dimensions:$a` | `dimensions:$a` |
| `dimensions:$a dimensions:[24px]` | `dimensions:[24px]` |
| `dimensions:[calc(100%_-_2rem)] w:8 h:10` | `w:8 h:10` |
| `w:8 h:10 dimensions:4x` | `dimensions:4x` |
| `dimensions:4x w:8` | `dimensions:4x w:8` |
| `dimensions:4x h:10` | `dimensions:4x h:10` |
| `dimensions:4x w:8 h:10` | `w:8 h:10` |
| `dimensions:4x h:10 w:8` | `h:10 w:8` |
| `dimensions:4x w:8 d:flex h:10` | `w:8 d:flex h:10` |
| `dimensions:4x w:8 dimensions:6x h:10` | `dimensions:6x h:10` |
| `dimensions:4x! w:8 h:10` | `dimensions:4x!` |
| `dimensions:4x! w:8! h:10!` | `w:8! h:10!` |
| `dimensions:4x! w:8 h:10!` | `dimensions:4x! h:10!` |
| `w:8! dimensions:4x h:10` | `w:8! h:10` |
| `dimensions:4x w:8@md h:10@md` | `dimensions:4x w:8@md h:10@md` |
| `dimensions:$a!@md w:8!@md h:10!@md` | `w:8!@md h:10!@md` |
| `dimensions:4x w:8@md h:10` | `dimensions:4x w:8@md h:10` |
| `min-dimensions:4x min-w:8 min-h:10` | `min-w:8 min-h:10` |
| `min-w:8 min-h:10 min-dimensions:auto` | `min-dimensions:auto` |
| `min-dimensions:4x! min-w:8 min-h:10!` | `min-dimensions:4x! min-h:10!` |
| `max-dimensions:4x max-w:8 max-h:10` | `max-w:8 max-h:10` |
| `max-w:8 max-h:10 max-dimensions:none` | `max-dimensions:none` |
| `max-w:8! max-dimensions:4x max-h:10` | `max-w:8! max-h:10` |
| `min-dimensions:8x dimensions:6x max-dimensions:4x` | `min-dimensions:8x dimensions:6x max-dimensions:4x` |
| `min-dimensions:4x w:8 h:10` | `min-dimensions:4x w:8 h:10` |
| `size:4x size:6x` | `size:6x` |
| `size:$a inline-size:8` | `size:$a inline-size:8` |
| `size:4x inline-size:8 block-size:10` | `inline-size:8 block-size:10` |
| `inline-size:8 block-size:10 size:4x` | `size:4x` |
| `size:4x! inline-size:8 block-size:10!` | `size:4x! block-size:10!` |
| `inline-size:8! size:4x block-size:10` | `inline-size:8! block-size:10` |
| `size:$a!@md inline-size:8!@md block-size:10!@md` | `inline-size:8!@md block-size:10!@md` |
| `min-size:4x min-inline-size:8 min-block-size:10` | `min-inline-size:8 min-block-size:10` |
| `min-inline-size:8 min-block-size:10 min-size:auto` | `min-size:auto` |
| `max-size:4x max-inline-size:8 max-block-size:10` | `max-inline-size:8 max-block-size:10` |
| `max-inline-size:8 max-block-size:10 max-size:none` | `max-size:none` |
| `min-size:8x size:6x max-size:4x` | `min-size:8x size:6x max-size:4x` |
| `dimensions:4x size:6x` | `dimensions:4x size:6x` |
| `dimensions:4x inline-size:8 block-size:10` | `dimensions:4x inline-size:8 block-size:10` |
| `size:4x w:8 h:10` | `size:4x w:8 h:10` |
| `size:4x inline-size:8 h:10` | `size:4x inline-size:8 h:10` |

六组使用相同的重要性、条件、部分覆盖和累计覆盖规则，表中的基础组场景也须逐组验收。较早的 important 声明可以参与累计覆盖；不能只检查组合 token 后面的声明。条件身份继续使用 Classes 现有规则，包括有序组合和完整语言标签的大小写归一化。

六个效果集合独立：首选、最小、最大尺寸互不覆盖，物理与逻辑尺寸也不能互删。不能用 `w/h` 删除最小或最大尺寸，不能把 `inline-size/block-size` 当作物理宽高，也不比较数值大小或推测约束是否已冗余。即使在某个书写模式下映射到同一物理轴，Classes 仍保留跨组声明，交由 CSS 级联和布局处理。其他组合属性保留现行行为，例如 `p:1 p-x:2 p-y:3` 仍保留三者。

Classes 不校验值，包括空值和非法关键字；它们仍按声明前缀参与同组覆盖。因此 `cn("dimensions:4x", "dimensions:")` 输出 `"dimensions:"`，`cn("max-dimensions:4x", "max-dimensions:auto")` 输出 `"max-dimensions:auto"`，即使生成器不接受后者。六个前缀对应的裸名称均与声明形式保持独立 keyword 身份，例如 `dimensions`、`size`、`min-size`。其他声明前缀不因包含 dimensions 或 size 字样而进入这六组。

recipe 与直接 `cn` 使用同一规则；保留原始 fragments 到最终一次合并，沿用现有嵌套合并不保证等价的边界。固定值和动态值只影响对应组的相同效果，累计覆盖不依赖具体值。

## 3. CSS 与合并结果一致

六组都是 Standard 普通规则，输出到 `utilities` 层。每组组合声明稳定先于对应单轴声明输出，同条件下保持相同特异性；排序不能依赖类名的字母顺序或 HTML class 文本顺序。

部分覆盖时，保留的组合仍输出两个属性。`dimensions:4x h:10` 与 `dimensions:4x! h:10!` 的高度都由对应的 `h:` 决定，宽度仍由组合决定；`size:4x block-size:10` 与 `size:4x! block-size:10!` 的 block 尺寸同理由 `block-size:` 决定，inline 尺寸仍由组合决定。各自最小、最大尺寸组及仅覆盖另一轴的情况同理。两个单轴声明完成累计覆盖后，删除组合不得改变它们原本应有的 CSS 效果。

验证默认输出及开启 CSS layers 的输出，覆盖普通声明、important、条件和生产优化。物理与逻辑尺寸显式混用时，记录并验证确定的生成顺序及实际级联结果；不承诺 class 文本顺序决定跨组胜者。只修改 Classes 返回字符串不构成实现完成。未经过 `cn` 的多条同组组合声明继续遵循生成器的确定性排序，不承诺按 class 文本顺序取最后一条，也不把默认层级保证扩大到任意应用自定义层级。

## 4. 实现约束

- **Standard 直接生成。** 在 [sizing.ts](../../packages-presets/preset-standard/src/rules/sizing.ts) 内复用现有物理、逻辑单轴的值解析和三个 size kind，包括逻辑 `screen` 的 `vi/vb` 分支；分别取得两轴结果后一次返回 `CSSEntries`。这是普通 `property:value` 规则，不引入 shortcut 或叶子展开路径。
- **固定策略。** 在 [Standard 私有合并策略](../../packages-presets/preset-standard/src/merge-policy.ts) 登记六组准确前缀和独立效果，再生成 Classes 描述与清单。运行时只消费固定描述，不加载生成器或主题，不枚举动态值。
- **扫描与结构解析。** 复用现有冒号声明及 [源码扫描](../../packages-engine/core/src/extractors/split.ts) 路径，无需为本特性增加 Core 语法。回归 `dimensions:[var(--a,'x')]`、`size:[calc(1px_/*;*/+_2px)]` 等完整 token 的直接生成与 HTML/JSX 源码扫描一致性，以及括号内冒号、`@`、函数和转义。
- **规则补全。** 六组分别提供 autocomplete 元数据，复用对应两轴共同接受的值及主题键。`max-dimensions:`、`max-size:` 不推荐 `auto`，其余四组不推荐 `none`。扫描仍要求完整 token，运行时拼接的 class 使用既有 safelist 机制。
- **有限累计覆盖。** 六组复用同一种逐项覆盖语义，保持现有条件分桶及其他属性合并行为。实现方式可使用两两合并后的窄范围清理；成本及性能以正式六组实现实测，不用历史单组原型代替验收。

## 5. 验收

- 六组分别以 `assertRule` 验证输出和拒绝边界，并与对应单轴规则对照。覆盖命名档位、容器尺度、自定义主题键、数字、单位、分数、百分比、关键字、CSS-wide 值、变量及 fallback、任意值、`!` 和条件；明确断言 `auto/none` 及括号形式的组间差异，并保留 `$a|auto`、`$a|none` 的变量透传行为。
- 负向覆盖空值、空括号、明确负值、多分量和未被双方共同接受的输入，确认整条规则拒绝且不残留单轴 CSS。不要扩大或收紧现有尺寸解析器的任意值出口。
- 六组均覆盖扫描、分组、safelist、`@apply`、条件、补全和诊断；比较第 4 节复杂任意值的直接生成与 HTML/JSX 扫描结果，回归宿主 JS 数组及计算属性。
- 对第 2 节结果写明确断言，并将部分覆盖、两轴覆盖、插入无关项、先后顺序和重要性四种组合推广至六组。覆盖有序条件、语言标签、重复项、固定/动态值、无效值与空值胜者、裸 keyword 独立身份、分组和 recipe 路径；不能从待测实现生成期望结果。
- 验证六个组互不删除，不按值大小折叠约束，不因书写模式将物理与逻辑尺寸合并；核对既有 pair 基线和其他属性多 token 行为。重新生成合并策略及清单，记录包体积与 Classes 性能检查结果。
- 用生成 CSS 断言与浏览器 computed styles 验证第 3 节，覆盖每组仅第一轴、仅第二轴、两轴同时覆盖和 important 的部分覆盖，以及 CSS layers 开关与优化输出。逻辑三组覆盖 LTR、RTL、`vertical-rl`、`vertical-lr`、嵌套书写模式和方向；分别断言物理 `screen` 的 `vw/vh` 与逻辑 `screen` 的 `vi/vb`，并检查物理/逻辑显式混用的级联。
- 同步 Standard 词汇、属性参考、补全、Storybook、[Classes README](../../packages-engine/classes/README.md) 和自包含 Skills。只在实现后更新 [当前契约](../proposals/v00-teacss.md)，说明六组累计覆盖边界与实际尺寸由浏览器布局确定。
- 提交实现前运行相关检查和 `bun run verify`。本文中的验收要求不代表代码已实现或检查已通过。
