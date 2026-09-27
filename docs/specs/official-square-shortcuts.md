# Official commons — square shortcuts

状态：**待实现**。已确认 `square-<value>` 将同一输入分别应用于 `w:<value>`、`h:<value>`，支持两者取值交集中的静态值和动态值。Classes 在宽、高均被覆盖时删除整个 square token，包括由两个独立声明共同完成的覆盖。本文记录未来契约；当前行为仍见 [v0 契约](../proposals/v00-teacss.md)。

## 1. 名称与输出

Official 的 commons 分组注册参数化 shortcut 家族 `square-<value>`。后缀原样传给 Standard 的 `w:` 和 `h:`；合法取值为相同主题和解析上下文中两者接受集合的交集。固定档位、字面值与变量、任意值共用这一展开规则，不维护九个名字的白名单或另一套尺寸解析器。

| Shortcut 示例 | 展开 |
| --- | --- |
| `square-6x` | `w:6x h:6x` |
| `square-1c` | `w:1c h:1c` |
| `square-4` / `square-0.5` | `w:4 h:4` / `w:0.5 h:0.5` |
| `square-24px` | `w:24px h:24px` |
| `square-1/2` / `square-50%` | `w:1/2 h:1/2` / `w:50% h:50%` |
| `square-$a` | `w:$a h:$a` |
| `square-$a\|2rem` | `w:$a\|2rem h:$a\|2rem` |
| `square-[24px]` | `w:[24px] h:[24px]` |
| `square-[calc(100%_-_2rem)]` | `w:[calc(100%_-_2rem)] h:[calc(100%_-_2rem)]` |
| `square-auto` / `square-screen` | `w:auto h:auto` / `w:screen h:screen` |

表格是示例，完整范围随 `w/h` 共同支持的主题键、长度、数字、分数、百分比、关键字、CSS-wide 值、变量及任意值能力定义。保留各轴原有解析：`screen` 分别输出 `100vw` 和 `100vh`；变量 fallback 不额外换算，例如 `$a|4` 仍为 `var(--a, 4)`。不要因名称为 square 而额外过滤双方接受的值。

这些名字属于 Official；使用物理 `width` / `height` 设置两个首选尺寸，不附加 display、居中、圆角、aspect-ratio 或 flex-shrink。固定长度通常形成等宽高；百分比按各轴的参考尺寸计算，`auto`、内容尺寸、`screen` 及变量也可能得到不同宽高，最终盒子还受 min/max、Flex 和盒模型约束。此家族承诺相同输入的两轴组合，不承诺强制 1:1 的最终几何形状。

任一轴拒绝该值时，整个 shortcut 不输出尺寸声明，不能只生成宽或高。交集以 Standard 的尺寸规则为准，应用自定义同名前缀不自动扩大该家族的取值范围。沿用现有负值、空值、多值及任意值验证边界；`square-[]` 是空任意值，应拒绝，实际任意值使用 `square-[24px]` 等完整写法。合法性指 Standard 接受该输入，不额外保证任意 CSS、变量值在浏览器中的有效性。

条件与重要性沿用现有语法，例如 `square-$a!@md`，作用于整个宽高组合；先用 Core 解析外层标记，再提取后缀，保留括号内部的冒号、函数及转义。动态值支持通过动态 shortcut 匹配实现；扫描仍要求完整可识别 token，运行时拼接的 class 使用既有 safelist 机制。Standard 继续不拥有 shortcuts。

## 2. Classes 按宽高累计覆盖

Classes 为 square 家族登记 `width`、`height` 两项效果；`w:` 只登记 width，`h:` 只登记 height。使用 Core 解析结果识别 keyword、`square-` 前缀及非空后缀，不解析主题或校验 CSS 值。在**相同有序条件**内分别为宽、高选择胜者：

1. important 声明优先于普通声明，不受输入位置影响。
2. 重要性相同时，后出现的声明获胜。
3. token 至少有一项效果获胜才保留；两项都被覆盖的 square 整体删除。覆盖可以来自一个后续 square，也可以来自各自有效的 `w:`、`h:`。

结果必须等价于对原始序列逐维选择胜者。实现可以在现有两两合并后检查该条件桶中唯一存活的 square：从仍有效的 `w/h` 收集覆盖，两维齐全才删除 square；两两合并本身不足以完成累计覆盖。保留项保持原有拼写和顺序，不把部分被覆盖的 square 改写成剩余的 `w:` 或 `h:`。

下表的输入表示一次 `cn` 调用的完整 class 序列：

| 输入 | 必须输出 |
| --- | --- |
| `square-4x square-6x` | `square-6x` |
| `square-1c square-$a` | `square-$a` |
| `square-$a square-[24px]` | `square-[24px]` |
| `square-[calc(100%_-_2rem)] w:8 h:10` | `w:8 h:10` |
| `square-$a!@md w:8!@md h:10!@md` | `w:8!@md h:10!@md` |
| `w:8 h:10 square-4x` | `square-4x` |
| `square-4x w:8` | `square-4x w:8` |
| `square-4x h:10` | `square-4x h:10` |
| `square-4x w:8 h:10` | `w:8 h:10` |
| `square-4x h:10 w:8` | `h:10 w:8` |
| `square-4x w:8 d:flex h:10` | `w:8 d:flex h:10` |
| `square-4x w:8 square-6x h:10` | `square-6x h:10` |
| `square-4x! w:8 h:10` | `square-4x!` |
| `square-4x! w:8! h:10!` | `w:8! h:10!` |
| `square-4x! w:8 h:10!` | `square-4x! h:10!` |
| `w:8! square-4x h:10` | `w:8! h:10` |
| `square-4x w:8@md h:10@md` | `square-4x w:8@md h:10@md` |
| `square-4x@md w:8@md h:10@md` | `w:8@md h:10@md` |
| `square-4x w:8@md h:10` | `square-4x w:8@md h:10` |

较早的 important 声明也可参与累计覆盖，如表中的 `w:8! square-4x h:10`；只收集 square 后面的 token 不足以实现此规则。不同条件的覆盖不得累计，条件身份继续使用 Classes 现有规则，包括有序组合和完整语言标签的大小写归一化。

这是对 square 尺寸家族的序列规则。其他组合属性保留现行行为，例如 `p:1 p-x:2 p-y:3` 仍保留三者。`min-w/max-w/min-h/max-h` 是约束，不算 width/height 覆盖；`inline-size/block-size` 与物理尺寸保持独立，不假设书写模式。`square-` 的空后缀、裸名称 `square` 和声明形式 `square:4x` 均保持独立身份。

`square-` 非空后缀命名空间由这组官方尺寸组合占用，包括尚不被当前主题接受的输入。因此 `cn("square-4x", "square-invalid")` 输出 `"square-invalid"`，与 `cn("w:4", "w:invalid")` 一样不修复无效胜者；`square-card` 也归入此组，应用不能用它定义具有独立合并身份的结构类。其他裸名称和应用 shortcuts 继续使用现有身份规则。

recipe 与直接 `cn` 使用同一规则；保留原始 fragments 到最终一次合并，沿用现有嵌套合并不保证等价的边界。固定和动态值都只影响同一组宽高效果，累计覆盖不依赖具体后缀。

## 3. CSS 与合并结果一致

删除 token 的判断和保留 token 的 CSS 必须一起验收。只修改 Classes 的返回字符串不构成实现完成。

部分覆盖时，保留的 square 仍输出两个尺寸。相同条件与重要性下，`square-4x h:10` 的高度、`square-4x! h:10!` 的高度都必须由 `h:10` 决定，宽度仍由 square 决定；宽度单独覆盖同理。

为此，square 与 `w/h` 使用相同的 CSS 层，并保证 square 的尺寸声明稳定先于直接 `w/h` 声明输出。仅设置 shortcut 的 `layer` 元数据不充分，实际排序也必须满足上述要求。该层级选择不改变 Official 对 shortcut 的所有权。

验证默认输出及开启 CSS layers 的输出，覆盖普通声明、important、条件和生产优化。不能依赖 HTML class 文本顺序决定级联，也不能将这些输出规则扩展为任意自定义层级的保证。未经过 `cn` 的多个 square 不承诺按 class 文本顺序取最后一个。

## 4. 实现成本取舍

2026-09-28 的临时运行时原型比较了“保留三者”和“累计删除 square”两种方案。后者复用相同的名称识别和冲突表，仅增加 21 行运行时逻辑（两个维度 ID 与 19 行清理），保留原有双 token 快路径。12 种尺寸/重要性 token 的长度 0 至 5 全枚举，共 271,453 项与独立逐维胜者模型比对通过；另有 6 项条件等边界断言通过，合计 271,459 项。

这说明累计删除可限制在一个很小的后处理步骤，采用该结果更符合“宽高都已覆盖”的意图。该次枚举使用静态 square 样本，测量的是累计清理本身；扩大后缀范围复用同一清理逻辑。21 行不是正式实现的总 diff：两种方案共同需要的 Official 动态匹配、固定冲突描述、CSS 层级及排序，以及新增测试均另计。原型未验证性能或浏览器级联，正式实施仍需以下验收。

动态生成原型已确认容器尺度、变量及 fallback、普通 calc 任意值、数字、百分比、auto、screen 与外层 `!` / 条件可以复用现有展开管线。但 [Core 的 shortcut 展开](../../packages-engine/core/src/generator.ts) 逐条解析叶子，不保证整组原子拒绝；实现须落实交集校验，不能将一条成功的自定义 `w:` 当成整个 square 成功。当前 [Standard sizing](../../packages-presets/preset-standard/src/rules/sizing.ts) 的两轴共用 `resolveSize`，应复用该尺寸语义。

还需补齐扫描保护：[split extractor](../../packages-engine/core/src/extractors/split.ts) 目前可以扫描普通 `square-[calc(100%_-_2rem)]`，但任意值包含引号或分号时与 `w:[…]` 不对等。原型中 `square-[var(--a,'x')]` 和 `square-[calc(1px_/*;*/+_2px)]` 直接 token 生成成功，HTML 扫描生成失败。应通过通用的附着任意值识别机制处理该边界，保留宿主 JS 数组和计算属性的识别，不在 Core 硬编码 square 名称。补全也需 shortcut 元数据，不能期待从展开后的 `w/h` 自动推导。

## 5. 实现与验收

- Official 登记动态 square 家族，更新 commons 文档、补全和 Storybook。对共同取值范围补充直接 CSS 断言和与 `w/h` 的一致性检查，覆盖命名档位、容器尺度、自定义主题键、数字、单位、分数、百分比、关键字、CSS-wide 值、变量及 fallback、任意值和条件。负向覆盖空后缀、空括号、明确负值、无效多值及不被双方共同接受的值，确认不残留单轴声明。
- 动态 shortcut 的补全复用 `w/h` 共同有效的条目及主题键；扫描、safelist、`@apply`、`!` 与条件路径识别完整 `square-$a`、`square-[calc(100%_-_2rem)]` 等 token。对第 4 节含引号、分号的任意值比较直接生成与 HTML/JSX 源码扫描结果，并回归宿主 JS 数组及计算属性。括号内 `:`、`@`、嵌套函数和转义沿用 Core 的结构解析，不能使用简单字符切分破坏值。
- 固定 Classes 策略登记 square 家族与尺寸效果，增加按维度累计覆盖的序列处理；保留 Standard 私有策略与 Official 名称的归属边界。运行时只消费必要的固定描述，不加载生成器或整个 Official preset，也不枚举全部动态值。
- 对第 2 节表格写独立、明确的结果断言；补充重要性四种组合、条件顺序、语言标签、重复项、动态值间及固定/动态值间覆盖、无效后缀胜者、空后缀独立身份、分组和 recipe 路径。不能只测试两两输入，也不能从待测实现生成期望结果。
- 核对既有 pair 基线和非 square 多 token 行为未变化；新增序列验收独立记录。更新生成策略、清单、包体积与 Classes 性能检查，记录实测结果。
- 用生成 CSS 断言及浏览器 computed styles 验证第 3 节，特别是只覆盖高度、两个方向均覆盖和 important 的部分覆盖；覆盖 CSS layers 开关与优化输出。
- 功能实现后更新 [Classes README](../../packages-engine/classes/README.md)、[当前契约](../proposals/v00-teacss.md) 和自包含 Skills，准确说明 Official square 家族是累计覆盖规则的适用范围，以及同一输入未必产生相同计算尺寸。
- 提交实现前运行相关检查和 `bun run verify`。本文中的验收要求不代表代码已实现或检查已通过。
