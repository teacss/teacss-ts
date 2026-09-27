# Official commons — square shortcuts

状态：**待实现**。已确认 `square-*` 提供等值宽高组合，Classes 在宽、高均被覆盖时删除整个 square token，包括由两个独立声明共同完成的覆盖。本文记录未来契约；当前行为仍见 [v0 契约](../proposals/v00-teacss.md)。

## 1. 名称与输出

Official 的 commons 分组注册 `square-1x` 至 `square-9x` 九个静态 shortcuts。`square-6x` 展开为 `w:6x h:6x`，其余档位同理，复用 Standard 的现有尺寸解析与主题档位。

这些名字属于 Official；使用物理 `width` / `height` 表达几何尺寸，只设置相等的首选宽高，不附加 display、居中、圆角、aspect-ratio 或 flex-shrink。最终盒子仍受 min/max、Flex 和盒模型约束。

首批范围为上述九个名字，不泛化匹配所有 `square-*` 字符串，也不增加数字、百分比、auto、screen 或任意值形式。条件与重要性沿用现有语法，例如 `square-6x!@md`。Standard 继续不拥有 shortcuts。

## 2. Classes 按宽高累计覆盖

Classes 为上述固定名称登记 `width`、`height` 两项效果；`w:` 只登记 width，`h:` 只登记 height。在**相同有序条件**内分别为宽、高选择胜者：

1. important 声明优先于普通声明，不受输入位置影响。
2. 重要性相同时，后出现的声明获胜。
3. token 至少有一项效果获胜才保留；两项都被覆盖的 square 整体删除。覆盖可以来自一个后续 square，也可以来自各自有效的 `w:`、`h:`。

结果必须等价于对原始序列逐维选择胜者。实现可以在现有两两合并后检查该条件桶中唯一存活的 square：从仍有效的 `w/h` 收集覆盖，两维齐全才删除 square；两两合并本身不足以完成累计覆盖。保留项保持原有拼写和顺序，不把部分被覆盖的 square 改写成剩余的 `w:` 或 `h:`。

下表的输入表示一次 `cn` 调用的完整 class 序列：

| 输入 | 必须输出 |
| --- | --- |
| `square-4x square-6x` | `square-6x` |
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

这是对固定 square 尺寸组的序列规则。其他组合属性保留现行行为，例如 `p:1 p-x:2 p-y:3` 仍保留三者。`min-w/max-w/min-h/max-h` 是约束，不算 width/height 覆盖；`inline-size/block-size` 与物理尺寸保持独立，不假设书写模式。未登记的裸名称和应用 shortcuts 继续使用现有身份规则，`square:4x` 也不与 `square-4x` 共用身份。

Classes 继续不校验 utility 值，不尝试修复无效值。recipe 与直接 `cn` 使用同一规则；保留原始 fragments 到最终一次合并，沿用现有嵌套合并不保证等价的边界。

## 3. CSS 与合并结果一致

删除 token 的判断和保留 token 的 CSS 必须一起验收。只修改 Classes 的返回字符串不构成实现完成。

部分覆盖时，保留的 square 仍输出两个尺寸。相同条件与重要性下，`square-4x h:10` 的高度、`square-4x! h:10!` 的高度都必须由 `h:10` 决定，宽度仍由 square 决定；宽度单独覆盖同理。

为此，square 与 `w/h` 使用相同的 CSS 层，并保证 square 的尺寸声明稳定先于直接 `w/h` 声明输出。仅设置 shortcut 的 `layer` 元数据不充分，实际排序也必须满足上述要求。该层级选择不改变 Official 对 shortcut 的所有权。

验证默认输出及开启 CSS layers 的输出，覆盖普通声明、important、条件和生产优化。不能依赖 HTML class 文本顺序决定级联，也不能将这些输出规则扩展为任意自定义层级的保证。未经过 `cn` 的多个 square 不承诺按 class 文本顺序取最后一个。

## 4. 实现成本取舍

2026-09-28 的临时运行时原型比较了“保留三者”和“累计删除 square”两种方案。后者复用相同的名称识别和冲突表，仅增加 21 行运行时逻辑（两个维度 ID 与 19 行清理），保留原有双 token 快路径。12 种尺寸/重要性 token 的长度 0 至 5 全枚举，共 271,453 项与独立逐维胜者模型比对通过；另有 6 项条件等边界断言通过，合计 271,459 项。

这说明累计删除可限制在一个很小的后处理步骤，采用该结果更符合“宽高都已覆盖”的意图。21 行不是正式实现的总 diff：两种方案共同需要的 Official 登记、固定描述、CSS 层级及排序，以及新增测试均另计。原型未验证性能或浏览器级联，正式实施仍需以下验收。

## 5. 实现与验收

- Official 登记九个 shortcuts，更新 commons 文档、补全和 Storybook；逐档验证输出及主题定制。
- 固定 Classes 策略登记这组官方名称与尺寸效果，增加按维度累计覆盖的序列处理；保留 Standard 私有策略与 Official 名称的归属边界。运行时只消费必要的固定描述，不加载生成器或整个 Official preset。
- 对第 2 节表格写独立、明确的结果断言；补充重要性四种组合、条件顺序、语言标签、重复项、未知近似名称、分组和 recipe 路径。不能只测试两两输入，也不能从待测实现生成期望结果。
- 核对既有 pair 基线和非 square 多 token 行为未变化；新增序列验收独立记录。更新生成策略、清单、包体积与 Classes 性能检查，记录实测结果。
- 用生成 CSS 断言及浏览器 computed styles 验证第 3 节，特别是只覆盖高度、两个方向均覆盖和 important 的部分覆盖；覆盖 CSS layers 开关与优化输出。
- 功能实现后更新 [Classes README](../../packages-engine/classes/README.md)、[当前契约](../proposals/v00-teacss.md) 和自包含 Skills，准确说明固定 Official square 组是累计覆盖规则的适用范围。
- 提交实现前运行相关检查和 `bun run verify`。本文中的验收要求不代表代码已实现或检查已通过。
